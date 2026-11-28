"""Generate local prototype VO and exact caption timings from the screenplay.
Requires Python, edge-tts and imageio-ffmpeg; no credentials or paid API.
Run: python scripts/generate-dialogue.py --output /tmp/salinlahi-voice-revised
The source JSON contains the exact text supplied by the screenplay. F05/F06 are silent.
"""
import argparse, asyncio, hashlib, json, re, subprocess, wave
from pathlib import Path
import edge_tts
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "Docs/Dialogue_2026-11-29.json"
SAMPLE_RATE = 24000
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
GLOSS = {
    "F01": ("My last farewell.", "Ang huli kong pamamaalam."),
    "F04": ("Farewell, dear ones— to die is to rest.", "Paalam, mga minamahal— ang mamatay ay pamamahinga."),
    "F07": ("", "(May laman ito sa loob.)"),
}
VOICES = {"en": "en-PH-JamesNeural", "tl": "fil-PH-AngeloNeural"}

def wrap(text):
    if len(text) <= 52:
        return text
    words = text.split()
    candidates = []
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        if max(len(a), len(b)) <= 52:
            candidates.append((abs(len(a)-len(b)), a+"\n"+b))
    return min(candidates)[1] if candidates else None

def split_cards(text):
    text = text.strip()
    if wrap(text) is not None:
        return [text]
    # Prefer a sentence boundary; otherwise split into near-balanced short cards.
    words = text.split()
    positions = []
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        if wrap(a) is not None:
            penalty = 0 if re.search(r"[.!?…]$", a) else 40 if re.search(r"[,;:]$", a) else 100
            positions.append((penalty+abs(len(a)-len(b)), a, b))
    if not positions:
        raise ValueError("Cannot wrap caption: "+text)
    _, a, b = min(positions)
    return [a]+split_cards(b)

def plan(source):
    manifest={}
    for n, lang in enumerate(("en","tl")):
        manifest[lang]={}
        for cue, line in source.items():
            if cue in ("F05","F06"):
                continue
            parts=[p.strip() for p in line[n].split("‖")]
            cards=[]
            for i, part in enumerate(parts):
                special=i==len(parts)-1 and cue in GLOSS
                if special:
                    gloss=GLOSS[cue][n]
                    text=part+("\n"+gloss if gloss else "")
                    assert max(map(len,text.splitlines()))<=52
                    voice="es-ES-AlvaroNeural" if cue in ("F01","F04") else VOICES["en"]
                    cards.append(dict(speech=part,text=text,voice=voice,whisper=cue=="F07"))
                else:
                    for chunk in split_cards(part):
                        cards.append(dict(speech=chunk,text=wrap(chunk),voice=VOICES[lang],whisper=False))
            manifest[lang][cue]=cards
    return manifest

async def generate(out):
    source=json.loads(SOURCE.read_text())["dialogue"]
    manifest=plan(source)
    cache=out/"segments"; cache.mkdir(parents=True,exist_ok=True)
    gate=asyncio.Semaphore(4)
    async def segment(card):
        key=hashlib.sha256(json.dumps([card["voice"],card["speech"],card["whisper"]],ensure_ascii=False).encode()).hexdigest()[:20]
        path=cache/(key+".mp3")
        async with gate:
            if path.exists() and path.stat().st_size>1000:
                return path
            for attempt in range(3):
                try:
                    tmp=path.with_suffix(".part")
                    await asyncio.wait_for(edge_tts.Communicate(card["speech"],card["voice"],
                        rate="-9%" if card["whisper"] else "-5%",
                        volume="-18%" if card["whisper"] else "+0%").save(str(tmp)),timeout=25)
                    if tmp.stat().st_size<1000:
                        raise ValueError("Empty segment")
                    tmp.replace(path)
                    print("Generated",card["voice"],card["speech"][:45],flush=True)
                    return path
                except Exception:
                    if attempt==2: raise
                    await asyncio.sleep(1+attempt)
    # Deduplicate shared Spanish and whispered English segments.
    jobs={}
    for lang,cues in manifest.items():
        for cue,cards in cues.items():
            if cue=="F08": continue
            for card in cards:
                key=(card["voice"],card["speech"],card["whisper"])
                if key not in jobs:
                    jobs[key]=asyncio.create_task(segment(card))
    await asyncio.gather(*jobs.values())
    timings={}
    for lang,cues in manifest.items():
        folder=out/lang; folder.mkdir(exist_ok=True)
        timings[lang]={}
        for cue,cards in cues.items():
            target=folder/(cue+".mp3")
            if cue=="F08":
                # Identical unchanged relative's line; preserve the existing actor.
                import shutil
                shutil.copy2(ROOT/"public/voice"/lang/"F08.mp3",target)
                timings[lang][cue]=[dict(start=0,text=cards[0]["text"])]
                continue
            pcm=bytearray()
            timings[lang][cue]=[]
            for card in cards:
                key=(card["voice"],card["speech"],card["whisper"])
                path=jobs[key].result()
                raw=subprocess.check_output([FFMPEG,"-v","error","-i",str(path),"-f","s16le","-ar",str(SAMPLE_RATE),"-ac","1","-"])
                assert len(raw)>1000
                timings[lang][cue].append(dict(start=round(len(pcm)/(2*SAMPLE_RATE),3),text=card["text"]))
                pcm.extend(raw)
                # Keep each caption available for at least three seconds.
                samples=max(int(3.12*SAMPLE_RATE),len(raw)//2+int(.10*SAMPLE_RATE))
                pcm.extend(b"\x00\x00"*(samples-len(raw)//2))
            subprocess.run([FFMPEG,"-v","error","-y","-f","s16le","-ar",str(SAMPLE_RATE),"-ac","1","-i","-","-c:a","libmp3lame","-b:a","96k",str(target)],input=pcm,check=True)
            print("Ready",lang,cue,len(cards),"cards",round(len(pcm)/(2*SAMPLE_RATE),2),"seconds",flush=True)
    (out/"caption-cards.json").write_text(json.dumps(timings,ensure_ascii=False,indent=2)+"\n")
    print("COMPLETE",sum(len(x) for x in timings.values()),"recordings",flush=True)

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--output",type=Path,required=True)
    asyncio.run(generate(p.parse_args().output))

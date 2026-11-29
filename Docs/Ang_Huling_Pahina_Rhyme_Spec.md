# Ang Huling Pahina — The Rhyme That Answers

**Decision:** Project lead requested this design be documented and committed on 30 November 2026 (Asia/Manila), following independent Claude Opus 5.5 High consultation and discussion. Selected direction for prototyping, not a claim of implemented or historically verified content. Final Spanish edition, localizations, voice and usability require review. This specification supersedes the conflicting finale proposals in the older clue handoff and screenplay only for the clue-to-poem mechanic. The two-memory framing and historical stove handoff remain.

## 1. Player experience and purpose

The poem is the objective; Talaang Aklat is a journal and usable fragment inventory; the memories are the source of the discoveries. No quiz, scoring, arbitrary chronological sorting, five-line dawn-stanza sorting, distractor text or required note-taking. The player learns why Rizal wanted a better life for others, how he depended on friends, and why he chose to return despite danger. His life mattered; death is not presented as a goal. The game connects those ideas with genuine verses through a theatrical reconstruction, not a claim that specific events caused the verses.

Keep the two memories (Berlin and Hong Kong) playable in either order, with Fort Santiago on 29 December 1896 as hub. Use the current build's physical exploration, clue examinations, match transitions, historical choices and reversible what-if paths. In the current browser baseline, Berlin also has an explicitly imagined brazier/fire sequence with automatic rewind; preserve this unless independently revised. Hong Kong's letters stay sealed. The alcohol stove is cold and separate from the lit oil lamp.

## 2. First-person flow

1. Start at the Fort Santiago desk. A nearly finished untitled Spanish manuscript has four visible half-line gaps in stanzas 1 and 4 and a separate unwritten final line. Hold to inspect it. The notebook lies beside the poem. Rizal's opening makes the family visit and unfinished task clear without using the later title as his own.
2. Hold the Noli proof or the sealed Governor-General envelope to enter either memory. Existing evidence discovery is physical: lift covers, inspect readable evidence and choose an action.
3. **Berlin:** lift the manuscript's top sheet, examine the reconstructed printer's estimate / Viola loan, learn why the book could not reach readers without help (B03). This grants B1. Accept Viola's help through the printer's tray (B05); this grants B2. The drawer or brazier what-if does not grant B2. Restore the historical path manually or through the existing automatic fire rewind as appropriate.
4. **Hong Kong:** hear/read the letter context (H01), lift and inspect the clinic ledger to understand his existing practice and life (H02), then inspect the two sealed letters for family and Filipinos (H03). The ledger evidence grants H1 once actually presented. Entrust the letters to Dr. Marques's bag (H05), after the relevant evidence is examined, to grant H2. Ringing the bell is an imagined decision; undo it via the existing ledger action before committing.
5. On return to Fort Santiago, the notebook opens to the relevant memory, parchment settles and new half-line strips write themselves with a subtle, brief fresh-ink edge glow (around 1.6 s per line; no forced camera if impractical). The optional journal still records discoveries and player notes, separately from the strips. No blocking reward pop-up in the memory. Show only newly earned strips. A partial return may ink the evidence strip but cannot ink the historical-choice strip. Revisit to finish; either memory order works. The notebook and manuscript remain available for placements between visits.
6. Inspect the poem (readable desk-close-up or equivalent accessible overlay). Pick up an unlocked strip and physically drag it toward a gap, or hold-to-pick then hold/activate-to-place using the existing focus controls. Original Spanish is on the strip; a plain-English or Filipino gloss sits beneath it in the notebook. First placement teaches the rhyme rule with a short natural voice line and spoken example. Hover or focus a gap to preview its partner word followed by the held strip's ending; subtitles underline the matching sounds. A correct placement settles paper, transfers ink into the manuscript and plays the completed Spanish line; the strip curls away while its journal gloss remains. Wrong placements slide back without alarms or penalties. The player controls all four placements.
7. When both historical memory choices are committed and all four strips placed, the final-line writing action becomes available. Preserve the final writing, physical fold, inspect/open stove, conceal, close lid, guarded visit, handoff and untimed Record. The family handoff clue is discovered only after handing off; it cannot gate the poem. The stove hollow can be inspected before or after memories. Keep Record, complete poem and the historical/staging explanation accessible at the end.

## 3. Exact candidate poem data

Opus checked the Spanish Wikisource transcription, not the manuscript facsimile. Project Gutenberg was unavailable to the advisor during its check. The following is a working transcription with modern accent/punctuation normalization where shown; select and lock a single edition before recording/ship. Preserve original verse text; the working translations below are our explanatory glosses, not historical quotations. The original manuscript was untitled and has no known gaps corresponding to our game.

**Stanza 1 (Hong Kong):** lines 4 and 5 have their latter halves missing.

> Adiós, Patria adorada, región del sol querida,\
> Perla del Mar de Oriente, nuestro perdido Edén!\
> A darte voy alegre la triste mustia vida,\
> Y fuera más brillante [H1: más fresca, más florida,]\
> También por ti la diera, [H2: la diera por tu bien.]

**Stanza 4 (Berlin):**

> Mis sueños cuando apenas muchacho adolescente,\
> Mis sueños cuando joven ya lleno de vigor,\
> Fueron el verte un día, joya del mar de oriente\
> Secos los negros ojos, [B1: alta la tersa frente,]\
> Sin ceño, sin arrugas, [B2: sin manchas de rubor.]

| Fragment ID | Unlock / meaning | Target / rhyme anchor | Candidate Spanish | Simple English gloss | Filipino working gloss |
| --- | --- | --- | --- | --- | --- |
| H1 | Clinic ledger inspection (H02): a good life he could continue | S1L4 / vida | más fresca, más florida, | fresher, more in bloom | mas sariwa, mas namumukadkad |
| H2 | Sealed letters examined (H03) + historical bag commit (H05); he returned for others, despite danger | S1L5 / Edén | la diera por tu bien. | I'd give it for your good | iaalay para sa iyong ikabubuti |
| B1 | Estimate examined (B03): a book intended to reach readers; a country able to stand proud | S4L4 / oriente | alta la tersa frente, | your smooth brow held high | nakataas ang makinis na noo |
| B2 | Historical tray commit (B05): he accepted help; the dream of a country free from shame | S4L5 / vigor | sin manchas de rubor. | without a trace of shame | walang bahid ng hiya |

The stanza's end-word rhyme pattern is ABAAB. Line 4 rhymes with line 3 (and line 1), line 5 with line 2. Distinct Spanish rhyme families /ida/, /en/, /ente/, /or/ give unique targets: vida/florida, Edén/bien, oriente/frente, vigor/rubor. A child need not know Spanish, memorize the pattern, or translate the rhyme. Hearing the stressed ending and seeing a textual underline are redundant clues; do not rely on color, hearing, or a translated rhyme alone. The remaining first half of the line supplies additional continuity (más, la diera, sin). Validate by stable fragment ID against its fixed destination; no scoring. Keep the anchor visible and offer a read-aloud control; pair clips and text on try-on. Playtest how well non-Spanish speakers distinguish oriente/frente and Edén/bien; do not assume phonetic intuition. Show translated context and a simple explanation of why the thought matters, not a test question.

## 4. Voice and emotional payoff

Draft voice, not historical quotations; use simple speech and concise captions. Do not replace the currently synchronized recordings until dialogue is approved. Prefer one brief reflection on return and one small in-context connection per acquired fragment, no lecture.

- Berlin: “I couldn't afford to print my book. Máximo helped me. Because of him, people could finally read what I had to say.” Then: “I dreamed of a country where Filipinos could hold their heads high.”
- Hong Kong: “I had a good life here. My family was safe. I had patients who needed me. But back home, people were being punished because of me. I couldn't just stay here and let that happen.”
- First poem placement: “Listen to the ends of the lines. They rhyme.”
- Correct placement: briefly reveal the contextual gloss in the chosen language, connect it to the memory, and speak the authentic completed line in Spanish. Example for H2: “I wanted them to be safe, even if I was not.” This is an interpretive draft, not a literal translation. Keep it separate from the verse. No celebratory effect around death, no invented first-person historical quote presented as authentic.
- End: preserve the existing family exchange and quiet payoff; the poem is carried onward. The historical Record credits the people who helped preserve his words.

The rhyme solves placement; it does not prove historical comprehension. The discoveries and decisions must carry the meaning, and the notebook should make the connection apparent. No forced mini-lecture after every placement. Test whether a player can explain one memory-to-verse connection afterward, rather than merely matching sounds. Preserve the 2-line caption convention where possible; verify Filipino VO, English naturalness and Spanish pronunciation before recording.

## 5. State and feedback contract

Use stable IDs independent of translation. Derive availability from committed gameplay events or persist grants idempotently; use a single canonical state owner. Separate discovered facts, unlocked fragment IDs, placed fragment IDs, what-if state and optional personal notes. Store per-visit state; restart resets story/poem but does not silently discard independently stored player notes. On reloading an older save, derive eligible fragments from completed evidence/actions; never strand a player with a historical choice completed and no fragment. If already past the handoff, preserve completion rather than force a retroactive puzzle. Skip-dialogue must not imply the player read an unshown fact: allow a readable/replayable evidence path and guarantee no softlock. Pause/close/cancel a placement safely; incorrect release returns the strip to its source without losing availability. Save only completed grant/placement transitions. Notebook open pauses unrelated progression, restores focus/camera, and does not consume an incomplete scene hold.

Three-step optional recovery: (1) read/underline the partner word and strip ending; (2) make the relevant anchor and gap visibly/aurally distinct with a gesture or outline; (3) nudge the strip toward its correct destination but let the player make the final action. No automatic success on a timer, no red X, no score/try count shown. Muted/deaf users get visible sound group markers or text emphasis; keyboard/hold placement mirrors dragging; sufficient target size, reduced-motion alternative, and readable translated context. A handoff/Record unlock is not a prerequisite for any fragment.

Acceptance: all four correct placements and both historical choices are required for writing. Both memory orders, partial leave/revisit, both what-if paths (including Berlin fire), duplicate grants, repeated placement attempts, pause/resume, language switch, muted/captions, keyboard and pointer, reload mid-memory/after each placement, restart, legacy save and post-handoff Record must be tested. A player must be able to recover with no history knowledge and no penalty.

## 6. Prototype and validation

First prototype only the two stanzas and four strips (paper or existing TypeScript UI fixture); record 8 ending words, 4 complete Spanish lines and brief instruction/reflection cues after edition and pronunciation review. Test with at least five novices, ideally including younger/non-gamer participants as appropriate with permission. Target at least 4/5 placing all pieces by their second try per piece without human guidance, 3/5 explaining one memory connection in their own words, and median <= 20 seconds per fragment. Measure completion of the full story and compare against the previous build. The five-minute target is not a countdown. Opus estimates 5:15–5:30 with about 45 seconds extra; tighten existing silence/intro rather than automatically solve. Actual timings are unverified. First validate this interaction separately, then integrate with the browser and port the approved version to Unity.

## 7. Historical and production verification

- Original poem: [Spanish Wikisource transcription](https://es.wikisource.org/wiki/Mi_%C3%BAltimo_adi%C3%B3s); [Project Gutenberg #18600](https://www.gutenberg.org/ebooks/18600). Verify against facsimile or a reliable critical edition; lock spelling, punctuation and capitalization, including the final line. Both rhyme and half-line breaks should be checked with a Spanish reader.
- [National Museum of the Philippines, Máximo Viola](https://rizal.nationalmuseum.gov.ph/scholar/maximo-viola/): documented loan and printing. The estimate and private reaction are reconstructed. Do not imply personal pride is an independently documented emotion or that this event generated a poem line.
- [Epistolario rizalino, vol. III](https://www.cervantesvirtual.com/s3/BVMC_OBRAS/9ba/d25/afa/bed/46f/ebf/4b7/7ef/a68/3db/c2/mimes/9bad25af-abed-46fe-bf4b-77efa683dbc2.pdf), letters 550–551 (20 June 1892), pp. 346–348 according to repository README; [21 June letter to the Governor-General](https://ambethocampo.com/21-june-1892/). Distinguish these documents; do not open the sealed letters. Verify original phrasing/page numbers and clinic ledger staging before shipping.
- [Intramuros Administration](https://intramuros.gov.ph/mnr/) and [National Parks Development Committee](https://npdc.gov.ph/light-and-sound-complex/): family visit and stove, accounts differ on recipient. Keep relative unnamed. Exact composition time uncertain.
- Historical record disclosure: “The poem's text is Rizal's. We hid four half-lines so you could find them. The links between the memories and verses are our interpretation; the notebook, dialogue and reconstructed objects are dramatizations.” The physical ink strips are a representation of remembrance, not authentic pasted scraps. The Spanish verse is authentic only after edition review.
- Source consultation: Agent Hub task `task-20261129-165336-d366814b` (Claude Opus 5.5 High); project discussion selected rhyme, retained animation and physical placement, strengthened historic meaning and simple VO. Independent Neon XHigh review requested before implementation. See [legacy handoff](Clue_Collection_Developer_Handoff.md) and [screenplay](Salinlahi_Production_Screenplay.md) for surrounding interactions. Current upstream baseline at writing: d188eaa (29 November browser fire update).

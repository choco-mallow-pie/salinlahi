import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import ts from 'typescript';

const source = JSON.parse(await readFile(new URL('../Docs/Dialogue_2026-11-29.json', import.meta.url), 'utf8')).dialogue;
const compile = source => ts.transpileModule(source, {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const load = async source => import('data:text/javascript;base64,' + Buffer.from(compile(source)).toString('base64'));
const dialogueSource = await readFile(new URL('../src/dialogue.ts',import.meta.url),'utf8');
const { dialogue } = await load(dialogueSource.replace("import { bi } from './history';","const bi = (en,tl) => [en,tl];"));
const { captionCards, voiceCardAt, nextCaptionCard } = await load(await readFile(new URL('../src/voice.ts',import.meta.url),'utf8'));
const main = await readFile(new URL('../src/main.ts',import.meta.url),'utf8');
const spoken = Object.fromEntries(Object.entries(source).filter(([id])=>!['F05','F06'].includes(id)));
assert.deepEqual(dialogue,spoken);
const normalize=s=>s.replace(/\s+/g,' ').trim();
const gloss={
  F01:['My last farewell.','Ang huli kong pamamaalam.'],
  F04:['Farewell, dear ones— to die is to rest.','Paalam, mga minamahal— ang mamatay ay pamamahinga.'],
  F07:['','(May laman ito sa loob.)'],
};
for (const [n,lang] of ['en','tl'].entries()) {
  assert.deepEqual(Object.keys(captionCards[lang]).sort(),Object.keys(spoken).sort());
  for (const [cue,cards] of Object.entries(captionCards[lang])) {
    assert.equal(cards[0].start,0);
    let text=cards.map(c=>c.text).join(' ');
    const translation=gloss[cue]?.[n];
    if(translation) {
      assert.ok(text.endsWith('\n'+translation));
      text=text.slice(0,-translation.length-1);
    }
    assert.equal(normalize(text),normalize(source[cue][n].replace(/‖/g,' ')),lang+'/'+cue);
    for (const [i,card] of cards.entries()) {
      assert.ok(card.text.split('\n').length<=2);
      assert.ok(card.text.split('\n').every(s=>s.length<=52));
      if(i) assert.ok(card.start-cards[i-1].start>=3);
      assert.equal(voiceCardAt(cards,card.start),i);
    }
    assert.ok((await stat(new URL('../public/voice/'+lang+'/'+cue+'.mp3',import.meta.url))).size>1000);
  }
  for (const id of ['F05','F06']) {
    await assert.rejects(stat(new URL('../public/voice/'+lang+'/'+id+'.mp3',import.meta.url)),{code:'ENOENT'});
  }
  assert.equal(captionCards[lang].F01.length,3);
}
assert.doesNotMatch(main,/\b(?:once|say)\(['"]F0[56]['"]/);
assert.equal(nextCaptionCard(3,-1,0,2,true),0);
assert.equal(nextCaptionCard(3,0,2.99,2,true),0);
assert.equal(nextCaptionCard(3,0,3,2,false),1);
assert.equal(nextCaptionCard(3,1,3,0,true),2);
assert.equal(nextCaptionCard(3,2,100,2,true),2);
assert.equal(nextCaptionCard(3,0,9,0,false),0);
assert.match(main,/heard\('F01'\) && !currentCue && !sentryHeard/);
console.log('Dialogue matches the exact source, 38 recordings present, silent cues removed, bilingual caption cards and sequential timing passed.');

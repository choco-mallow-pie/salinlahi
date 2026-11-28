import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const parse = async file => ts.createSourceFile(file, await readFile(new URL('../src/' + file, import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true);
const find = (tree, name) => tree.statements.find(n => ts.isFunctionDeclaration(n) && n.name?.text === name);
const compile = source => ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
const ui = await parse('ui.ts');
const title = new Function('sun', 'icon', compile(find(ui, 'title').getText(ui)) + ';return title;')(() => '', () => '');
const pause = new Function(compile(find(ui, 'pauseMenu').getText(ui)) + ';return pauseMenu;')();
for (const lang of ['en', 'tl']) {
  for (const ready of [true, false]) {
    for (const hasSave of [true, false]) {
      const html = title({ lang, ready, hasSave });
      const newGame = html.match(/<button[^>]+data-action="new-game"[^>]*>/)?.[0];
      const resume = html.match(/<button[^>]+data-action="begin"[^>]*>/)?.[0];
      assert.ok(newGame && resume);
      assert.equal(newGame.includes('disabled'), !ready);
      assert.equal(resume.includes('disabled'), !ready || !hasSave);
      assert.match(html, /data-action="settings"/);
      assert.doesNotMatch(html, /data-hold="pen"/);
    }
  }
  const html = pause({ state:'TitleScreen', lang, holdSeconds:.8, speed:1, muted:false, captions:true });
  for (const name of ['lang','mute','captions','start-over','pause']) assert.ok(html.includes('data-action="' + name + '"'));
  assert.match(html, lang === 'en' ? /Back to main menu/ : /Bumalik sa menu/);
}
const main = await parse('main.ts');
const action = find(main, 'action');
const branch = action.body.statements.find(n => ts.isIfStatement(n) && n.expression.getText(main) === "name === 'new-game'");
assert.ok(branch);
const execute = new Function('name','state','paused','ready','saved','visit','window','tr','fresh','updateArt','begin',
  compile(branch.getText(main).replace(/return;/g, 'return {saved, visit};')) + ';return {saved,visit};');
for (const scenario of [
  { state:'TitleScreen', paused:false, ready:true, hasSave:false, accept:true, begins:1, confirms:0 },
  { state:'TitleScreen', paused:false, ready:true, hasSave:true, accept:false, begins:0, confirms:1 },
  { state:'TitleScreen', paused:false, ready:true, hasSave:true, accept:true, begins:1, confirms:1 },
  { state:'TitleScreen', paused:true, ready:true, hasSave:true, accept:true, begins:0, confirms:0 },
  { state:'TitleScreen', paused:false, ready:false, hasSave:true, accept:true, begins:0, confirms:0 },
  { state:'MemoryDiorama', paused:false, ready:true, hasSave:true, accept:true, begins:0, confirms:0 },
]) {
  const old = { room:2, step:2 }, fresh = { room:0, step:0, penRest:false };
  let begins=0, confirms=0, art=0;
  const result = execute('new-game',scenario.state,scenario.paused,scenario.ready,scenario.hasSave?old:null,old,
    { confirm:()=>{confirms++; return scenario.accept;} },a=>a,()=>fresh,()=>{art++;},()=>{begins++;});
  assert.equal(begins,scenario.begins);
  assert.equal(confirms,scenario.confirms);
  assert.equal(art,begins);
  assert.equal(result.visit,begins?fresh:old);
  if (begins) assert.equal(result.saved,null);
}
assert.match(find(main,'candidates').getText(main),/if \(state === 'TitleScreen'\) return \[\];/);
assert.match(action.getText(main),/if \(name === 'begin' && saved\) \{\s*begin\(true\);/);
console.log('Title menu: fresh start, existing-save confirmation, disabled/loading states, continue, bilingual settings, no pen gate passed.');

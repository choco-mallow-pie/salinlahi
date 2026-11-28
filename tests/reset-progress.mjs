import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/ui.ts', import.meta.url), 'utf8');
const tree = ts.createSourceFile('main.ts', main, ts.ScriptTarget.Latest, true);
const action = tree.statements.find(n => ts.isFunctionDeclaration(n) && n.name?.text === 'action');
assert.ok(action?.body);
const branch = action.body.statements[0];
assert.ok(ts.isIfStatement(branch));
assert.equal(branch.expression.getText(tree), "name === 'start-over'");
const keyDecl = tree.statements.flatMap(n => ts.isVariableStatement(n) ? [...n.declarationList.declarations] : [])
  .find(n => n.name.getText(tree) === 'saveKey');
assert.ok(keyDecl);
const saveKey = keyDecl.initializer.text;
const branchSource = ts.transpileModule(branch.getText(tree), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
const run = new Function('name', 'paused', 'window', 'localStorage', 'saveKey', 'tr', branchSource);
for (const scenario of [
  { paused: true, confirm: true, fail: false, removed: true, reload: 1, alert: 0, prompts: 1 },
  { paused: true, confirm: false, fail: false, removed: false, reload: 0, alert: 0, prompts: 1 },
  { paused: false, confirm: true, fail: false, removed: false, reload: 0, alert: 0, prompts: 0 },
  { paused: true, confirm: true, fail: true, removed: false, reload: 0, alert: 1, prompts: 1 },
]) {
  const entries = new Map([[saveKey, 'saved visit'], ['salinlahi.preferences', 'preferences'], ['unrelated', 'other']]);
  let reload = 0, alert = 0, prompts = 0;
  run('start-over', scenario.paused, {
    confirm: () => { prompts++; return scenario.confirm; },
    alert: () => { alert++; },
    location: { reload: () => { reload++; } }
  }, {
    removeItem: key => {
      if (scenario.fail) throw new Error('Storage denied');
      entries.delete(key);
    }
  }, saveKey, a => a);
  assert.equal(!entries.has(saveKey), scenario.removed);
  assert.equal(entries.get('salinlahi.preferences'), 'preferences');
  assert.equal(entries.get('unrelated'), 'other');
  assert.equal(reload, scenario.reload);
  assert.equal(alert, scenario.alert);
  assert.equal(prompts, scenario.prompts);
}
const uiTree = ts.createSourceFile('ui.ts', ui, ts.ScriptTarget.Latest, true);
const pause = uiTree.statements.find(n => ts.isFunctionDeclaration(n) && n.name?.text === 'pauseMenu');
assert.ok(pause);
const fn = new Function(ts.transpileModule(pause.getText(uiTree), {
  compilerOptions: { target: ts.ScriptTarget.ES2022 }
}).outputText + '; return pauseMenu;')();
for (const lang of ['en','tl']) {
  const html = fn({lang, holdSeconds:.8, speed:1, ready:true, hasSave:true});
  assert.match(html, /data-action="start-over"/);
  assert.match(html, lang === 'en' ? /Clear progress and start over/ : /Burahin ang progreso at magsimula muli/);
}
console.log('Reset action: confirmation, cancellation, storage error, preferences preservation and bilingual pause menu passed.');

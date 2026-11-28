import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const src = await readFile(new URL('../src/hold-skip.ts', import.meta.url), 'utf8');
const js = ts.transpileModule(src, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
const { EscapeSkipHold, SKIP_HOLD_MS } = await import(
  'data:text/javascript;base64,' + Buffer.from(js).toString('base64')
);

assert.equal(SKIP_HOLD_MS, 800);
const s = new EscapeSkipHold();
assert.equal(s.release(100), 'none');
s.press(1000);
s.press(1450);
assert.equal(s.progress(1400), .5, 'key repeats must not reset hold');
assert.equal(s.consume(1799), false);
assert.equal(s.release(1799), 'tap', 'short Escape must retain existing function');
assert.equal(s.active, false);
s.press(2000);
assert.equal(s.consume(2799), false);
assert.equal(s.consume(2800), true, '800ms hold must skip');
assert.equal(s.consume(2900), false, 'holding must not skip multiple times');
assert.equal(s.release(2900), 'skip', 'keyup after skip must not trigger pause');
s.press(3000);
assert.equal(s.release(3800), 'skip', 'a frame stall cannot prevent a valid hold');
s.press(3900);
s.cancel();
assert.equal(s.release(9999), 'none', 'focus/visibility loss must cancel');
console.log('PASS: Escape tap/hold separation, repeat suppression, 800ms threshold, frame-stall and blur cancellation');

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../src/preview-quality.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
}).outputText;
const { selectQuality, PreviewCadence, FULL_QUALITY, LITE_QUALITY } = await import(
  'data:text/javascript;base64,' + Buffer.from(compiled).toString('base64')
);
assert.equal(selectQuality('', true), LITE_QUALITY);
assert.equal(selectQuality('', false), FULL_QUALITY);
assert.equal(selectQuality('?qa=1', true), FULL_QUALITY);
assert.equal(selectQuality('?quality=full', true), FULL_QUALITY);
assert.equal(selectQuality('?qa=1&quality=lite', true), LITE_QUALITY);
assert.equal(selectQuality('?quality=lite', false), LITE_QUALITY);
assert.equal(LITE_QUALITY.maxRenderEdge, 1280);
assert.equal(LITE_QUALITY.keyShadowSize, 512);
assert.equal(FULL_QUALITY.maxRenderEdge, 1600);
for (const hz of [60, 120, 144]) {
  for (const fps of [30, 10]) {
    const clock = new PreviewCadence();
    let count = 0;
    for (let i = 0; i < hz * 10; i++) if (clock.shouldFrame(i * 1000 / hz, fps)) count++;
    assert.ok(Math.abs(count - fps * 10) <= 1, `Cadence at ${hz}Hz / ${fps}fps: ${count}`);
    console.log(`${hz}Hz / ${fps}fps: ${count} frames in 10 simulated seconds`);
  }
}
const clock = new PreviewCadence();
assert.equal(clock.shouldFrame(0, 30), true);
assert.equal(clock.shouldFrame(10, 30), false);
assert.equal(clock.shouldFrame(20, 10), true);
assert.equal(clock.shouldFrame(30, 10), false);
assert.equal(clock.shouldFrame(40, 0), true);
assert.equal(clock.shouldFrame(41, 0), true);
console.log('Preview profiles and cadence checks passed.');

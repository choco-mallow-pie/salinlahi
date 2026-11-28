import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ server: { host: '127.0.0.1', port: 5188, strictPort: true }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.setDefaultTimeout(12000);
try {
  await page.goto('http://127.0.0.1:5188/tests/notebook-fixture.html');
  await page.locator('#journal-trigger').waitFor({ state: 'visible' });
  const hudBounds = await page.locator('#journal-trigger').boundingBox();
  assert(hudBounds && hudBounds.x < 95 && hudBounds.y < 170,
    'Notebook shortcut must stay at the top-left of the playable HUD');
  await page.keyboard.press('KeyF');
  await page.locator('#journal-title').waitFor({ state: 'visible' });
  assert.equal(await page.locator('#journal-title').textContent(), 'Talaang Aklat');
  const paper = await page.locator('.journal-paper').boundingBox();
  assert(paper && paper.width > 1100 && paper.height > 650,
    'The new folio must use most of the desktop screen');
  const surface = await page.locator('.journal-paper').evaluate(
    el => getComputedStyle(el).backgroundImage);
  assert(surface.includes('journal-paper.webp'), 'Textured aged paper must be rendered');
  const bodySize = await page.locator('.journal-entry p').first().evaluate(
    el => parseFloat(getComputedStyle(el).fontSize));
  assert(bodySize >= 18, 'Journal body must be comfortably legible at desktop resolution');
  assert.match(await page.locator('.journal-footer').innerText(), /1\s*\/\s*3/);
  assert.equal(await page.locator('.journal-entry.is-undiscovered').count(), 2);
  await page.locator('#journal-section-berlin').click();
  assert.match(await page.locator('.journal-footer').innerText(), /0\s*\/\s*3/);
  await page.locator('#journal-section-hongKong').hover();
  const shadow = await page.locator('#journal-section-hongKong').evaluate(el => getComputedStyle(el).textShadow);
  assert(shadow && shadow !== 'none', 'Hover must illuminate interactive ink');
  await page.evaluate(() => {
    const v = window.__journal.model;
    v.notebookProgress.berlin.visited = true;
    v.notebookProgress.berlin.phase = 3;
    window.__journal.refresh();
  });
  assert.match(await page.locator('.journal-footer').innerText(), /3\s*\/\s*3/);
  assert.match(await page.locator('.journal-reflection').innerText(), /not a historical quotation/i);
  await page.screenshot({ path: 'artifacts/playtest/talaang-aklat.png' });
  await page.setViewportSize({ width: 980, height: 650 });
  await page.screenshot({ path: 'artifacts/playtest/talaang-aklat-review.jpg', type: 'jpeg', quality: 55 });
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.journal-paper').count(), 0);
  await page.evaluate(() => {
    window.__journal.model.lang = 'tl';
    window.__journal.refresh();
  });
  await page.locator('#journal-trigger').click();
  assert.match(await page.locator('.journal-leaf-intro').innerText(), /Lilitaw ang mga tala/);
  await page.setViewportSize({ width: 390, height: 844 });
  const rect = await page.locator('.journal-paper').boundingBox();
  assert(rect && rect.x >= -1 && rect.y >= -1 && rect.width <= 390);
  const mobileSize = await page.locator('.journal-entry p').first().evaluate(
    el => parseFloat(getComputedStyle(el).fontSize));
  assert(mobileSize >= 17, 'Journal body must remain legible on a small display');
  await page.screenshot({ path: 'artifacts/playtest/talaang-aklat-mobile.png' });
  assert.deepEqual(errors, []);
  console.log('PASS: journal HUD, F, Escape, tabs, golden hover, discovery states, reflections, Filipino, and mobile layout.');
} finally {
  await browser.close();
  await server.close();
}

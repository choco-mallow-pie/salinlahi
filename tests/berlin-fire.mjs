import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({
  server: { host: '127.0.0.1', port: 5190, strictPort: true },
  logLevel: 'error',
});
await server.listen();
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 800, height: 600 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.setDefaultTimeout(30000);
try {
  await page.goto('http://127.0.0.1:5190/tests/berlin-world-fixture.html');
  await page.waitForFunction(() => !!window.__berlin, { timeout: 25000 });
  const baseline = await page.evaluate(() => window.__berlin.snapshot());
  assert.equal(baseline.roomFlame, 1, 'Berlin must include a real flame');
  assert.equal(baseline.brazier, 'Berlin manuscript fire');
  assert.equal(baseline.brazierParent, 'Berlin');
  assert(baseline.manuscriptVisible && !baseline.ashVisible);

  const burned = await page.evaluate(() => window.__berlin.state(2, true, true, 2));
  assert(!burned.manuscriptVisible && burned.ashVisible,
    'The hypothetical fire must consume the manuscript and show ash');
  assert(burned.manuscript[0] < -.7,
    'The manuscript must move physically toward the brazier before disappearing');
  const restored = await page.evaluate(() => window.__berlin.state(2, false, false, 2));
  assert(restored.manuscriptVisible && !restored.ashVisible,
    'Undo must restore the pages and extinguish the extra burn state');
  const drawer = await page.evaluate(() => window.__berlin.state(2, true, false, 2));
  assert(drawer.manuscriptVisible && drawer.manuscript[2] > .45,
    'The existing drawer what-if must visibly stow the pages');
  const printed = await page.evaluate(() => window.__berlin.state(3, false, false, 2));
  assert(printed.manuscriptVisible && !printed.ashVisible,
    'The historical printing route must remain intact');
  assert.deepEqual(errors, []);
  console.log('PASS: Berlin brazier, lit flame, char/ash aftermath, reversible fire, drawer animation and press outcome');
} finally {
  await browser.close();
  await server.close();
}

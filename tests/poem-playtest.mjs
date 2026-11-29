import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = process.env.GAME_URL ? null : await createServer({
  logLevel: 'error', server: { host: '127.0.0.1', port: 5191, strictPort: true },
});
const url = new URL(process.env.GAME_URL || 'http://127.0.0.1:5191/');
url.searchParams.set('qa', '1');
url.searchParams.set('quality', 'lite');
let browser;
const ids = ['brow', 'bloom'];

async function play(order, keyboard) {
  const context = await browser.newContext({ viewport: { width: 960, height: 640 }, deviceScaleFactor: 0.5, reducedMotion: 'reduce' });
  const page = await context.newPage();
  // Keep the actual transitions and holds while shortening their wall-clock waits.
  await page.addInitScript(() => {
    const now = performance.now.bind(performance);
    const origin = now();
    const pace = time => origin + (time - origin) * 5;
    performance.now = () => pace(now());
    const requestFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = callback => requestFrame(time => callback(pace(time)));
  });
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  const button = name => page.locator('[data-action="' + name + '"]').first();
  const marker = key => page.locator('[data-marker="' + key + '"]');
  const strip = id => page.locator('#poem-pick-' + id);
  const gap = id => page.locator('#poem-gap-' + id);
  const snap = () => page.evaluate(() => window.__salinlahi.snapshot());
  const wait = (test, arg) => page.waitForFunction(test, arg, { polling: 75, timeout: 25000 });
  const room = state => wait(state => window.__salinlahi?.snapshot().state === state, state);
  const skip = async () => {
    if (!(await snap()).canSkipDialogue) return;
    await page.keyboard.down('Escape');
    try {
      await wait(() => !window.__salinlahi.snapshot().canSkipDialogue);
    } finally {
      await page.keyboard.up('Escape');
    }
  };
  const seated = async () => {
    await page.keyboard.press('KeyG');
    await wait(() => !window.__salinlahi.snapshot().standing && !window.__salinlahi.snapshot().locked);
  };
  const lower = async () => {
    await skip();
    if ((await snap()).evidence) await button('lower').click();
  };
  async function hold(key) {
    const control = marker(key);
    await wait(() => !window.__salinlahi.snapshot().entryReady);
    await skip();
    if (/^(commit|hesitate|burn)/.test(key)) {
      const cue = key.endsWith('0') ? 'B04' : 'H04';
      await control.focus();
      await wait(cue => {
        const s = window.__salinlahi.snapshot();
        return s.cue === cue || s.visit.heard.includes(cue);
      }, cue);
      await skip();
    }
    if (key !== 'poem') {
      await wait(key => window.__salinlahi.snapshot().aims.some(aim => aim.key === key), key);
      // Exercise the live target handler without depending on camera motion in headless WebGL.
      await page.evaluate(key => window.__THREE_GAME_TEST_HOOKS__.applyTarget(key), key);
      return;
    }
    await control.waitFor({ state: 'visible' });
    if (keyboard) await control.focus();
    else {
      const box = await control.boundingBox();
      assert(box, 'Missing manuscript marker');
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    }
    await wait(key => window.__salinlahi.snapshot().focus === key, key);
    if (keyboard) await page.keyboard.down('Space');
    else await page.mouse.down();
    try {
      await wait(() => window.__salinlahi.snapshot().notebookOpen);
    } finally {
      if (keyboard) await page.keyboard.up('Space');
      else await page.mouse.up();
    }
  }
  async function place(source, destination) {
    if (keyboard) {
      await strip(source).focus();
      await page.keyboard.press('Enter');
      await gap(destination).focus();
      await page.keyboard.press('Space');
    } else {
      await strip(source).click();
      await gap(destination).click();
    }
  }
  async function resume() {
    await page.reload();
    await room('TitleScreen');
    await button('begin').click();
    await room('HubExploration');
    await seated();
  }

  try {
    await page.goto(url.href);
    await room('TitleScreen');
    console.log('PASS title and WebGL ready', order);
    await button('new-game').click();
    await room('HubExploration');
    await seated();
    await skip();
    await hold('poem');
    console.log('PASS live desk manuscript opens', order, keyboard ? 'keyboard' : 'pointer');
    assert.equal(await page.locator('.poem-strip').count(), 0);
    assert.equal(await marker('write').count(), 0);
    await page.keyboard.press('Escape');
    for (const [position, i] of order.entries()) {
      await hold('hub' + i);
      await room('MemoryDiorama');
      await hold('cover' + i);
      await hold('clue' + i);
      await lower();
      assert.equal((await snap()).visit.poemInk.length, position);
      if (i === 0 && !keyboard) {
        await hold('burn0');
        await wait(() => window.__salinlahi.snapshot().visit.memories[0].burned);
        await wait(() => window.__salinlahi.snapshot().berlinEchoElapsed === null);
        const berlin = (await snap()).visit.memories[0];
        assert(berlin.fireSeen && !berlin.burned && !berlin.echoed);
      }
      if (i === 1 && keyboard) {
        await hold('hesitate1');
        assert((await snap()).visit.memories[1].echoed);
        assert.equal(await marker('commit1').count(), 0);
        await hold('undo1');
      }
      await hold('commit' + i);
      await skip();
      await room('HubExploration');
      const cue = i === 0 ? 'R01' : 'R02';
      assert.equal((await snap()).cue, cue);
      await page.locator('#subtitle:not([hidden])').waitFor();
      assert.match(await page.locator('#subtitle').innerText(), i === 0 ? /almost gave up/ : /wasn’t the only one/);
      await skip();
      assert.deepEqual((await snap()).visit.poemInk, order.slice(0, position + 1).map(i => ids[i]));
      console.log('PASS earned ink and reflection', i === 0 ? 'Berlin' : 'Hong Kong', cue);
    }
    await hold('poem');
    assert.equal(await page.locator('.poem-strip').count(), 2);
    const [first, second] = order.map(i => ids[i]);
    await place(first, second);
    assert.match(await page.locator('.poem-status').innerText(), /back in the notebook/);
    assert.deepEqual((await snap()).visit.poemPlaced, []);
    await place(first, first);
    assert.equal(await page.locator('.poem-rhyme').count(), 1);
    assert.deepEqual((await snap()).visit.poemPlaced, [first]);
    await resume();
    assert.equal(await marker('write').count(), 0);
    await hold('poem');
    assert.equal(await page.locator('.poem-rhyme').count(), 1);
    assert.equal(await page.locator('.poem-strip').count(), 1);
    if (keyboard) {
      await page.keyboard.press('Escape');
      await page.keyboard.press('KeyL');
      await hold('poem');
      assert.match(await page.locator('.poem-leaf h2').innerText(), /manuskrito/);
      assert.match(await strip(second).innerText(), second === 'brow' ? /makinis na noo/ : /namumukadkad/);
    }
    await place(second, second);
    assert.equal(await page.locator('.poem-rhyme').count(), 2);
    await page.keyboard.press('Escape');
    await hold('write');
    assert.equal((await snap()).visit.step, 1);
    await lower();
    await hold('fold');
    await wait(() => !window.__salinlahi.snapshot().motion);
    await hold('stove');
    await hold('hollow');
    await lower();
    await hold('tuck');
    await wait(() => !window.__salinlahi.snapshot().motion);
    await hold('closeLid');
    await hold('family');
    await room('FamilyVisit');
    await skip();
    await wait(() => window.__salinlahi.snapshot().visit.step === 5);
    assert.equal((await snap()).voice.errors, 0);
    assert.deepEqual(errors, []);
    console.log('PASS live title-to-handoff', order.map(i => i ? 'Hong Kong' : 'Berlin').join(' → '), keyboard ? '(keyboard + Filipino)' : '(pointer + fire rewind)');

    const old = (await snap()).visit;
    delete old.poemInk;
    delete old.poemPlaced;
    await page.evaluate(visit => localStorage.setItem('salinlahi.visit.2', JSON.stringify(visit)), old);
    await page.reload();
    await room('TitleScreen');
    const restored = (await snap()).visit;
    assert.equal(restored.step, 5);
    assert.deepEqual(restored.poemPlaced, ids);
    delete old.notebookReady;
    await page.evaluate(visit => {
      localStorage.setItem('salinlahi.visit.2', JSON.stringify({ ...visit, step: 0, hollow: false, record: false }));
    }, old);
    await page.reload();
    await room('TitleScreen');
    assert.deepEqual((await snap()).visit.poemInk, ids);
    assert.deepEqual((await snap()).visit.poemPlaced, []);
    console.log('PASS legacy completed and pre-finale save migration');
  } catch (error) {
    const status = await snap().catch(() => null);
    console.error(order, status && {
      state: status.state, room: status.room, phase: status.visit.memories.map(memory => memory.phase),
      ink: status.visit.poemInk, placed: status.visit.poemPlaced, step: status.visit.step,
      cue: status.cue, markers: status.markers.map(marker => marker.key),
    });
    throw error;
  } finally {
    await context.close().catch(() => {});

  }
}

try {
  await server?.listen();
  browser = await chromium.launch({ args: [
    '--enable-unsafe-swiftshader', '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
  ] });
  if (process.argv.includes('--hong-kong-first')) await play([1, 0], true);
  else if (process.argv.includes('--berlin-first')) await play([0, 1], false);
  else {
    await play([0, 1], false);
    await play([1, 0], true);
  }
} finally {
  await browser?.close();
  await server?.close();
}

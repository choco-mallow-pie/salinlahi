import assert from 'node:assert/strict';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';

const url = process.env.GAME_URL || 'http://127.0.0.1:5173/';
const output =
  process.env.QA_DIR ||
  (process.argv.includes('--explore') ? 'artifacts/three-scenes/revisit' : 'artifacts/three-scenes');
const paced = process.argv.includes('--paced');
const explore = process.argv.includes('--explore');
const browser = await chromium.launch({
  channel:
    process.env.CHROME_CHANNEL ||
    (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined),
  headless: true,
  args: [
    '--autoplay-policy=document-user-activation-required',
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows',
    '--disable-renderer-backgrounding',
  ],
});
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(20000);
mkdirSync(output, { recursive: true });
const errors = [],
  shots = [],
  elapsed = {};
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
});
const snap = () => page.evaluate(() => window.__salinlahi.snapshot());
const waitFor = (fn, arg) => page.waitForFunction(fn, arg, { timeout: 45000, polling: 65 });
const state = (name) => waitFor((s) => window.__salinlahi?.snapshot().state === s, name);
const button = (name) => page.locator('[data-action="' + name + '"]');
const marker = (key) => page.locator('[data-marker="' + key + '"]');
const nap = (ms) => page.waitForTimeout(ms);
const visit = async () => (await snap()).visit;
const noVoice = () => waitFor(() => !window.__salinlahi.snapshot().cue);
const look = async (seconds) => {
  if (paced && seconds) await nap(seconds * 1000);
};
const markTime = (name) => {
  elapsed[name] = Math.round((Date.now() - startTime) / 1000);
};
let startTime = 0;
async function shot(name) {
  if (explore && !name.endsWith('-what-if')) return;
  const png = await page.screenshot({ path: path.join(output, name + '.png') });
  const image = PNG.sync.read(png),
    l = [];
  for (let y = Math.floor(image.height * 0.22); y < image.height * 0.8; y += 7)
    for (let x = Math.floor(image.width * 0.12); x < image.width * 0.88; x += 7) {
      const i = (y * image.width + x) * 4;
      l.push(0.2126 * image.data[i] + 0.7152 * image.data[i + 1] + 0.0722 * image.data[i + 2]);
    }
  l.sort((a, b) => a - b);
  assert(
    l[Math.floor(l.length * 0.98)] - l[Math.floor(l.length * 0.02)] > 21,
    'blank or flat scene: ' + name
  );
  const s = await snap();
  shots.push({
    name,
    state: s.state,
    room: s.room,
    frame: s.draw,
    averageFps: +s.fps.toFixed(1),
    lowLuma: +l[Math.floor(l.length * 0.02)].toFixed(1),
    highLuma: +l[Math.floor(l.length * 0.98)].toFixed(1),
  });
}
async function hold(key, opts = {}) {
  const control = opts.proxy ? page.locator('[data-hold="' + key + '"]').first() : marker(key);
  await control.waitFor({ state: 'visible', timeout: 45000 });
  await waitFor(() => {
    const s = window.__salinlahi.snapshot();
    return !s.entryReady && !s.speakingFirst && !s.paused;
  });
  // A destination starts the hesitation cue on gaze, before a hold can start.
  if (opts.keyboard) await control.focus();
  else await control.hover();
  await nap(160);
  if (key.startsWith('commit') || key.startsWith('hesitate')) {
    if (!(await visit()).heard.includes(key.endsWith('0') ? 'B04' : 'H04')) {
      await waitFor(
        (k) => window.__salinlahi.snapshot().visit.heard.includes(k),
        key.endsWith('0') ? 'B04' : 'H04'
      );
    }
  }
  await waitFor(() => !window.__salinlahi.snapshot().speakingFirst);
  if (opts.physical) {
    const a = (await snap()).aims.find((x) => x.key === key);
    assert(a);
    let found = false;
    for (const [dx, dy] of [
      [-30, 0],
      [30, 2],
      [-43, 4],
      [43, 4],
      [0, 19],
      [0, -16],
      [-20, 14],
      [20, -12],
      [-54, 15],
      [54, -14],
    ]) {
      const x = a.x + dx,
        y = a.y + dy;
      if ((await page.evaluate(([px, py]) => document.elementFromPoint(px, py)?.id, [x, y])) !== 'world')
        continue;
      await page.mouse.move(x, y);
      await nap(100);
      if ((await snap()).focus === key) {
        found = true;
        break;
      }
    }
    assert(found, 'physical mesh could not be reached outside its marker: ' + key);
  }
  if (opts.keyboard) await page.keyboard.down('Space');
  else await page.mouse.down();
  try {
    await page.waitForFunction((k) => window.__salinlahi.snapshot().held === k, key, {
      timeout: 4500,
      polling: 40,
    });
    await page
      .waitForFunction((k) => window.__salinlahi.snapshot().held !== k, key, { timeout: 8000, polling: 75 })
      .catch(async (error) => {
        const s = await snap();
        console.error(
          'Hold deadline',
          key,
          s.time,
          s.age,
          s.frameStep,
          s.focus,
          s.held,
          s.cue,
          s.paused,
          s.frozen,
          s.motion,
          await page.evaluate(() => document.hidden)
        );
        throw error;
      });
  } finally {
    if (opts.keyboard) await page.keyboard.up('Space');
    else await page.mouse.up();
  }
  console.log('hold', key, Math.round((Date.now() - startTime) / 1000));
}
async function enter(i) {
  await hold('hub' + i);
  await state('MemoryDiorama');
  assert.equal((await snap()).room, i + 1);
}
async function back(i) {
  await hold('return' + i);
  await state('HubExploration');
}
async function lower() {
  if ((await snap()).evidence) await button('lower').click();
}
async function restoreVisit() {
  await page.reload();
  await waitFor(() => !!window.__salinlahi);
  await button('begin').click();
  assert.equal((await snap()).standing, true);
  await page.keyboard.press('KeyG');
  await waitFor(() => !window.__salinlahi.snapshot().standing && !window.__salinlahi.snapshot().locked);
}
try {
  await page.goto(url + (url.includes('?') ? '&' : '?') + 'qa=1');
  await waitFor(() => !!window.__salinlahi);
  startTime = Date.now();
  await shot('title');
  assert.equal(await marker('pen').count(), 0);
  assert.equal(await button('begin').isDisabled(), true);
  await button('new-game').click();
  startTime = Date.now();
  await state('HubExploration');
  assert.equal((await snap()).standing, true);
  await waitFor(() => window.__salinlahi.snapshot().voice.playing);
  assert.equal((await snap()).cue, 'F01');
  if (explore) {
    await page.keyboard.press('KeyP');
    const pausedAt = (await snap()).voice.elapsed;
    await page.locator('#hold-duration').selectOption('0.5');
    await nap(600);
    assert(Math.abs(pausedAt - (await snap()).voice.elapsed) < 0.1);
    await page.keyboard.press('Escape');
    assert.equal((await snap()).holdSeconds, 0.5);
    if (!(await snap()).locked) await button('lock').click();
    await waitFor(() => window.__salinlahi.snapshot().standing && window.__salinlahi.snapshot().locked);
    await nap(350);
    const before = (await snap()).walk;
    await page.keyboard.down('KeyA');
    await nap(400);
    await page.keyboard.up('KeyA');
    assert.notDeepEqual((await snap()).walk, before);
  }
  await page.keyboard.press('KeyG');
  await waitFor(() => !window.__salinlahi.snapshot().standing && !window.__salinlahi.snapshot().locked);
  await waitFor(() => !window.__salinlahi.snapshot().firstArrival);
  await look(7);
  await shot('fort-afternoon');
  const order = explore ? [1, 0] : [0, 1];
  for (let n = 0; n < order.length; n++) {
    const i = order[n],
      place = i === 0 ? 'berlin' : 'hong-kong';
    await enter(i);
    await look(3);
    await noVoice();
    await shot(place);
    assert.equal(await marker('clue' + i).count(), 0);
    assert.equal(await marker('commit' + i).count(), 0);
    await look(4);
    await hold('cover' + i, { physical: !explore && i === 0 });
    assert.equal((await visit()).memories[i].phase, 1);
    assert.equal(await marker('commit' + i).count(), 0);
    if (explore && n === 0) {
      await back(i);
      await enter(i);
      assert.equal((await visit()).memories[i].phase, 1);
    }
    await noVoice();
    await look(5);
    await hold('clue' + i);
    await nap(900);
    await shot(i ? 'hong-kong-letters' : 'berlin-loan');
    if (explore && i === 1) {
      await page.keyboard.press('KeyL');
      assert.equal((await snap()).lang, 'tl');
      assert.match(await page.locator('.evidence-leaf h2').innerText(), /liham/);
      await page.keyboard.press('KeyC');
      assert.equal((await snap()).captions, false);
      await page.keyboard.press('KeyM');
      assert.equal((await snap()).muted, true);
      await page.keyboard.press('KeyM');
      await page.keyboard.press('KeyC');
      await page.keyboard.press('KeyL');
    }
    await noVoice();
    await lower();
    await look(4);
    if (explore) {
      await hold('hesitate' + i);
      assert((await visit()).memories[i].echoed);
      assert.equal(await marker('commit' + i).count(), 0);
      await nap(850);
      await shot(place + '-what-if');
      if (n === 0) {
        await restoreVisit();
        await state('MemoryDiorama');
      }
      await back(i);
      await enter(i);
      assert((await visit()).memories[i].echoed);
      await hold('undo' + i);
      assert(!(await visit()).memories[i].echoed);
    }
    await hold('commit' + i, { keyboard: i === 0 });
    assert.equal((await visit()).memories[i].phase, 3);
    await state('HubExploration');
    markTime(place + 'Complete');
    if (n === 0 && !explore) {
      await look(5);
      await marker('stove').click();
      assert.equal((await visit()).lidOpen, false);
      await hold('stove');
      assert.equal((await visit()).hollow, false);
      await look(3);
      await hold('hollow');
      assert((await visit()).hollow);
      await noVoice();
      await lower();
      await look(4);
    }
  }
  await look(3);
  await noVoice();
  await hold('compose');
  await waitFor(() => window.__salinlahi.snapshot().poemOpen);
  for (const id of ['h1', 'h2', 'b1', 'b2']) {
    await page.locator('[data-poem-strip="' + id + '"]').click();
    await page.locator('[data-poem-gap="' + id + '"]').click();
  }
  assert.equal((await visit()).poemPlaced.length, 4);
  await page.locator('#journal-close').click();
  await hold('write');
  assert.equal((await visit()).step, 1);
  await noVoice();
  await lower();
  await look(2);
  await hold('fold');
  await noVoice();
  await shot('folded-farewell');
  assert.equal((await visit()).step, 2);
  if (explore) {
    assert.equal((await visit()).hollow, false, 'the poem can be folded before finding the hollow');
    await enter(0);
    await hold('clue0');
    await noVoice();
    await lower();
    await back(0);
    assert.equal((await visit()).step, 2);
    await hold('stove');
    await hold('hollow');
    await noVoice();
    await lower();
  }
  await look(3);
  await hold('tuck');
  await noVoice();
  assert.equal((await visit()).step, 3);
  assert.equal(await marker('family').count(), 0);
  await look(2);
  await hold('closeLid');
  await look(2);
  await hold('family');
  await state('FamilyVisit');
  markTime('handoff');
  await nap(750);
  await shot('family-visit');
  await waitFor(() => window.__salinlahi.snapshot().visit.step === 5);
  assert.equal(await marker('notebook').count(), 0);
  await nap(8500);
  await shot('after-the-visit');
  await marker('notebook').waitFor({ state: 'visible', timeout: 45000 });
  markTime('notebookOffered');
  await hold('notebook');
  await state('EducationalSummary');
  await shot('historical-record');
  assert.equal((await visit()).page, 0);
  assert.equal((await visit()).heard.length, 18);
  for (let i = 1; i < 8; i++) {
    await hold('bookRight', { proxy: true, keyboard: i % 2 === 0 });
    assert.equal((await visit()).page, i);
  }
  await hold('bookLeft', { proxy: true });
  assert.equal((await visit()).page, 6);
  await hold('bookClose', { proxy: true });
  await state('HubExploration');
  await enter(1);
  await nap(2400);
  assert.equal((await snap()).cue, null);
  await back(1);
  await hold('restart');
  assert.equal((await visit()).step, 5);
  await hold('restart');
  await state('TitleScreen');
  assert.deepEqual(
    (await visit()).memories.map((m) => m.phase),
    [0, 0]
  );
  const s = await snap();
  assert.equal(s.voice.errors, 0);
  assert.deepEqual(errors, []);
  const recordings = await page.evaluate(async () => {
    const decoder = new OfflineAudioContext(1, 1, 24000);
    const list = [];
    for (const language of ['en', 'tl']) {
      for (const [prefix, count] of [
        ['F', 8],
        ['B', 5],
        ['H', 5],
      ]) {
        for (let i = 1; i <= count; i++) {
          const cue = prefix + '0' + i;
          const response = await fetch(new URL('voice/' + language + '/' + cue + '.mp3', document.baseURI));
          if (!response.ok) throw Error('Missing voice ' + language + '/' + cue);
          const bytes = await response.arrayBuffer();
          const decoded = await decoder.decodeAudioData(bytes);
          const samples = decoded.getChannelData(0);
          let power = 0;
          for (let n = 0; n < samples.length; n += 8) power += samples[n] * samples[n];
          list.push({
            language,
            cue,
            duration: +decoded.duration.toFixed(2),
            rms: +Math.sqrt((power * 8) / samples.length).toFixed(4),
          });
        }
      }
    }
    return list;
  });
  assert.equal(recordings.length, 36);
  assert(
    recordings.every((r) => r.duration > 0.35 && r.rms > 0.002),
    'empty or silent voice clip'
  );
  const result = { paced, explore, elapsed, shots, errors, voiceErrors: s.voice.errors, recordings };
  writeFileSync(path.join(output, 'playthrough.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ paced, elapsed, captures: shots.length, errors }));
} catch (error) {
  const diagnostic = await snap().catch(() => null);
  console.error(
    JSON.stringify({
      state: diagnostic?.state,
      room: diagnostic?.room,
      visit: diagnostic?.visit,
      held: diagnostic?.held,
      focus: diagnostic?.focus,
      markers: diagnostic?.markers,
      errors,
    })
  );
  throw error;
} finally {
  await browser.close();
}

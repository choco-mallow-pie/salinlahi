import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const url = new URL('../prototypes/meaning/index.html', import.meta.url);
const browser = await chromium.launch();
const memorySteps = {
  berlin: ['Lift the top manuscript sheet', 'Read the printer’s estimate'],
  hongkong: ['Lift the clinic ledger', 'Read the patient list', 'Examine the two sealed letters'],
};
const commits = { berlin: 'Lay the proof in the printer’s tray', hongkong: 'Entrust the letters to Dr. Marques’s bag' };
const endings = ['Write the final line', 'Fold the manuscript', 'Open the cold stove', 'Slip the folded poem inside', 'Close the lid', 'Pass the stove to your family'];

async function play(order, mobile) {
  const context = await browser.newContext({
    offline: true,
    ...(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }
      : { viewport: { width: 1440, height: 900 } }),
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  page.on('request', request => {
    if (!request.url().startsWith('file:')) errors.push(request.url());
  });
  const button = name => page.getByRole('button', { name, exact: true });
  const click = name => button(name).click();
  const view = name => page.locator(`main [data-view="${name}"]`).first().click();
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('salinlahi-meaning-b-v1')));
  const strip = id => page.locator(`.fragment[data-id="${id}"]`);
  const gap = id => page.locator(`.gap[data-id="${id}"]`);

  await page.goto(url.href);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('h1').innerText(), 'Ang Huling\nPahina');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), mobile ? 390 : 1440);
  if (mobile) await click('Sound on');

  for (const id of order) {
    await view(id);
    assert.equal(await button(commits[id]).count(), 0);
    for (const step of memorySteps[id]) {
      await click(step);
      if (step === memorySteps[id][1]) {
        await page.reload();
        assert.equal((await save()).view, id);
        assert.equal((await save())[id].stage, 2);
      }
    }
    if (id === order[0]) {
      await view('fort');
      await view('poem');
      assert.equal(await strip(id).count(), 0);
      assert.ok(await page.getByText('Evidence', { exact: false }).isVisible());
      await click('Fort desk');
      await view(id);
      assert.equal(await button(commits[id]).count(), 1);
    }
    const alternatives = id === 'berlin'
      ? [['Put the proof in the drawer', 'Take the proof out again'], ['Try the brazier', 'Rewind to the unburned proof']]
      : [['Ring for the next patient', 'Lift the ledger to rewind']];
    for (const [choice, rewind] of alternatives) {
      await click(choice);
      await page.reload();
      assert.ok(await page.getByRole('heading', { name: 'What if?' }).isVisible());
      assert.equal((await save())[id].ink, false);
      await click(rewind);
    }
    await click(commits[id]);
    if (id === order[1]) await page.reload();
    await click('Return and write in the notebook');
    assert.equal((await save())[id].ink, true);
    if (mobile) {
      assert.equal(await page.locator('audio').evaluate(el => el.paused), true);
      assert.ok(await page.locator('#caption').isVisible());
    } else {
      await page.waitForFunction(() => {
        const audio = document.querySelector('audio');
        return !audio.paused && audio.currentTime > 0.1 && audio.duration > 5;
      });
      assert.match(await page.locator('audio').getAttribute('src'), id === 'berlin' ? /R01\.mp3$/ : /R02\.mp3$/);
      await page.locator('audio').evaluate(el => { el.currentTime = el.duration - 0.5; });
      await page.waitForFunction(() => {
        const clip = document.querySelector('audio').dataset.clip;
        return document.querySelector('#caption').textContent === (clip === 'R01'
          ? 'They don’t have to remember my name.'
          : 'I hope that when people remember me, they remember those who suffered, too.');
      });
    }
  }

  await view('poem');
  const freshInk = await page.locator('.ink-note.fresh').evaluateAll(notes => notes.map(note => {
    const style = getComputedStyle(note);
    return [style.opacity, style.animationName];
  }));
  assert.deepEqual(freshInk, [['1', mobile ? 'none' : 'ink-arrives']]);
  await gap(order[0]).click();
  assert.match(await page.locator('.feedback').innerText(), /Pick up a strip/);
  if (mobile) {
    await strip(order[0]).tap();
    await gap(order[1]).tap();
  } else {
    await strip(order[0]).dragTo(gap(order[1]));
  }
  assert.match(await page.locator('.feedback').innerText(), /returns to the notebook/);
  assert.equal(await page.locator('.gap').count(), 2);
  assert.equal((await save())[order[0]].placed, false);
  await page.reload();
  assert.equal(await page.locator('.fragment').count(), 2);

  if (mobile) {
    await strip(order[0]).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    assert.equal(await strip(order[0]).getAttribute('aria-pressed'), 'false');
    await page.keyboard.press('Enter');
    await gap(order[0]).focus();
    await page.keyboard.press('Space');
  } else {
    await strip(order[0]).dragTo(gap(order[0]));
  }
  assert.equal((await save())[order[0]].placed, true);
  assert.equal(await button('Write the final line').count(), 0);
  await page.reload();
  assert.equal(await page.locator('.rhyme').count(), 1);
  await strip(order[1]).click();
  await gap(order[1]).click();
  assert.equal(await page.locator('.rhyme').count(), 2);

  for (const [index, action] of endings.entries()) {
    await click(action);
    assert.equal((await save()).final, index + 1);
    if (index === 3) await page.reload();
  }
  await page.reload();
  assert.ok(await page.getByRole('heading', { name: 'In their keeping' }).isVisible());
  assert.ok(await page.getByText('There is something inside.', { exact: false }).isVisible());
  const [fullPoem] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: /Read the complete Spanish poem/ }).click(),
  ]);
  await fullPoem.waitForLoadState();
  assert.match(await fullPoem.locator('body').innerText(), /José Rizal, 1896[\s\S]*morir es descansar/);
  await fullPoem.close();
  await click('Read the historical Record →');
  assert.ok(await page.getByRole('link', { name: /Spanish poem transcription/ }).isVisible());
  if (mobile) {
    await click('Restart afternoon');
    await click('Keep playing');
    assert.equal((await save()).final, 6);
    await click('Restart afternoon');
    await click('Restart');
    await page.reload();
    assert.equal((await save()).final, 0);
    assert.equal((await save()).muted, true);
  }
  assert.deepEqual(errors, []);
  console.log(`${order.join(' → ')} · ${mobile ? '390px touch + keyboard, muted, reduced motion, reset' : 'desktop, drag/drop, both audio clips and timed captions'} · passed`);
  await context.close();
}

try {
  await play(['berlin', 'hongkong'], false);
  await play(['hongkong', 'berlin'], true);
  const page = await browser.newPage();
  await page.goto(url.href);
  await page.evaluate(() => localStorage.setItem('salinlahi-meaning-b-v1', '{broken'));
  await page.reload();
  assert.equal(await page.locator('main [data-view="berlin"]').count(), 1);
  console.log(`Damaged save recovery · passed · ${fileURLToPath(url)}`);
} finally {
  await browser.close();
}

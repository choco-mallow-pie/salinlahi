import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server=await createServer({server:{host:'127.0.0.1',port:5197,strictPort:true},logLevel:'error'});
await server.listen();
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1280,height:720}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
try{
  await page.goto('http://127.0.0.1:5197/tests/berlin-echo-ui-fixture.html');
  await page.waitForFunction(()=>!!window.__echoQa);
  const beats=await page.evaluate(()=>{
    const b=window.__echoQa.beats;
    return {
      burning:b.berlinEchoBeat(0),
      lost:b.berlinEchoBeat(2.5),
      rewind:b.berlinEchoBeat(b.BERLIN_ECHO_REWIND_AT),
      atVoice:b.BERLIN_ECHO_VOICE_AT,
      end:b.BERLIN_ECHO_END_AT
    };
  });
  assert.equal(beats.burning,'burning');
  assert.equal(beats.lost,'loss');
  assert.equal(beats.rewind,'rewinding');
  assert(beats.atVoice<beats.end);
  await page.evaluate(()=>window.__echoQa.show('burning'));
  await page.locator('#berlin-echo').waitFor({state:'visible'});
  assert.match(await page.locator('#berlin-echo').innerText(),/WHAT IF\?/);
  await page.evaluate(()=>window.__echoQa.show('loss'));
  assert.match(await page.locator('.berlin-echo-message').innerText(),/never have their stories read/);
  await page.evaluate(()=>window.__echoQa.show('rewinding'));
  assert.match(await page.locator('.berlin-echo-message').innerText(),/There is still a choice/);
  await page.evaluate(()=>window.__echoQa.show('recovered'));
  assert.match(await page.locator('.berlin-echo-message').innerText(),/Hold the printer/);
  const size=await page.locator('.berlin-echo-message').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  assert(size>=20,'Consequences must be readable');
  await page.waitForTimeout(1300);
  assert.equal(await page.locator('#berlin-echo').isVisible(),true,'Recovery instructions persist');
  await page.evaluate(()=>window.__echoQa.show('loss','tl'));
  assert.match(await page.locator('#berlin-echo').innerText(),/NAGLAHO ANG MGA SALITA/);
  await page.evaluate(()=>window.__echoQa.show('recovered','tl'));
  assert.match(await page.locator('#berlin-echo').innerText(),/Diinan ang bandeha/);
  await page.setViewportSize({width:390,height:844});
  const bounds=await page.locator('.berlin-echo-sheet').boundingBox();
  assert(bounds && bounds.x>=0 && bounds.x+bounds.width<=390);
  await page.evaluate(()=>window.__echoQa.show(null));
  assert.equal(await page.locator('#berlin-echo').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('PASS: time beats, readable consequence, English/Filipino, persistent recovery prompt, mobile width and hide');
}finally{await browser.close();await server.close();}

import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({server:{host:'127.0.0.1',port:5198,strictPort:true},logLevel:'error'});
await server.listen();
const browser = await chromium.launch({
  headless:true,
  args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required']
});
const page=await browser.newPage({viewport:{width:1080,height:680}});
page.setDefaultTimeout(45000);
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const snap=()=>page.evaluate(()=>window.__salinlahi.snapshot());
try{
  await page.addInitScript(()=>{
    localStorage.setItem('salinlahi.visit.2',JSON.stringify({
      memories:[
        {phase:2,visited:true,echoed:false,burned:false,fireSeen:false},
        {phase:0,visited:false,echoed:false}
      ],
      lidOpen:false,hollow:false,step:0,room:1,penRest:true,record:false,
      page:0,notebookReady:false,returnAfter:null,
      heard:['B01','B02','B03','B04']
    }));
    localStorage.setItem('salinlahi.preferences',JSON.stringify({lang:'en',captions:true,muted:false,holdSeconds:.8}));
  });
  await page.goto('http://127.0.0.1:5198/?qa=1&quality=lite',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!window.__salinlahi,{timeout:50000});
  await page.locator('#begin').click();
  await page.waitForFunction(()=>window.__salinlahi.snapshot().state==='MemoryDiorama');
  await page.waitForTimeout(2700);
  const before=await snap();
  assert.equal(before.visit.memories[0].phase,2);
  assert(before.aims.some(a=>a.key==='burn0'),'Burn marker should be reachable');
  console.log('Berlin resumed, burn and historical choices present');
  await page.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.applyTarget('burn0'));
  await page.waitForFunction(()=>window.__salinlahi.snapshot().berlinEchoBeat==='burning',{timeout:9000});
  let now=await snap();
  assert.equal(now.visit.memories[0].burned,true);
  assert.equal(now.visit.memories[0].echoed,true);
  assert(!now.aims.some(a=>a.key==='commit0'),'Choices should lock during consequences');
  await page.waitForFunction(()=>window.__salinlahi.snapshot().berlinEchoBeat==='loss',{timeout:10000});
  await page.waitForFunction(()=>window.__salinlahi.snapshot().cue==='B06'||window.__salinlahi.snapshot().visit.heard.includes('B06'),{timeout:12000});
  assert.match(await page.locator('#berlin-echo').innerText(),/THE WORDS ARE GONE/);
  console.log('Rizal speaks B06 as the what-if consequence becomes visible');
  await page.waitForFunction(()=>window.__salinlahi.snapshot().berlinEchoBeat==='recovered',{timeout:25000});
  now=await snap();
  assert.equal(now.visit.memories[0].burned,false);
  assert.equal(now.visit.memories[0].echoed,false);
  assert.equal(now.visit.memories[0].fireSeen,true);
  assert(now.aims.some(a=>a.key==='commit0'),'Printer tray is actionable after rewind');
  assert(!now.aims.some(a=>a.key==='burn0'),'Fire cannot trap player in repetition');
  assert.match(await page.locator('#berlin-echo').innerText(),/Hold the printer/);
  await page.waitForTimeout(1400);
  assert.equal(await page.locator('#berlin-echo').isVisible(),true,'Recovery prompt must persist');
  console.log('Auto-rewind restored the pages and persists the printer instruction');
  await page.evaluate(()=>window.__THREE_GAME_TEST_HOOKS__.applyTarget('commit0'));
  await page.waitForFunction(()=>window.__salinlahi.snapshot().visit.memories[0].phase===3,{timeout:9000});
  assert.equal(await page.locator('#berlin-echo').isVisible(),false);
  console.log('PASS: real 3D Berlin burn, Rizal B06 voice, consequence overlay, auto rewind, persistent guidance, printable outcome');
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  await server.close();
}

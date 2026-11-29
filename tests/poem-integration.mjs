import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const url=(process.env.GAME_URL||'http://127.0.0.1:5174/')+'?qa=1&quality=lite';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
const newPage=async (seed)=>{
 const p=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.push(e.message));
 if(seed)await p.addInitScript(v=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('salinlahi.visit.2',JSON.stringify(v));localStorage.setItem('salinlahi.preferences',JSON.stringify({muted:true,captions:false,holdSeconds:0.5}));sessionStorage.setItem('seeded','1')}},seed);
 await p.goto(url);await p.waitForFunction(()=>!!window.__salinlahi,{},{timeout:90000});return p;
};
const snap=p=>p.evaluate(()=>window.__salinlahi.snapshot());
const wait=(p,fn,arg)=>p.waitForFunction(fn,arg,{timeout:60000,polling:100});
const action=(p,id)=>id==='notebook-toggle'?p.locator('#journal-close').click():p.locator('[data-action="'+id+'"]').first().click();
const target=(p,k)=>p.evaluate(k=>window.__THREE_GAME_TEST_HOOKS__.applyTarget(k),k);
const seed=(phases,placed=[])=>({memories:phases.map(phase=>({phase,echoed:false,visited:phase>0,burned:false,fireSeen:false})),lidOpen:false,hollow:false,step:0,room:0,penRest:true,record:false,page:0,notebookReady:false,returnAfter:null,heard:['F01','F02','B01','B02','B03','B04','B05','H01','H02','H03','H04','H05','R01','R02'],poemPlaced:placed,poemSeen:[]});
try {
 // Actual runtime: save after only one memory, with the actual 3D Fort scene.
 for(const order of [[3,0],[0,3]]){
  const p=await newPage(seed(order));await action(p,'begin');
  await wait(p,()=>window.__salinlahi.snapshot().state==='HubExploration');
  await wait(p,()=>window.__salinlahi.snapshot().aims.some(a=>a.key==='compose'));
  await target(p,'compose');await wait(p,()=>window.__salinlahi.snapshot().poemOpen);
  const ids=order[0]===3?['b1','b2']:['h1','h2'];const wrong=order[0]===3?'h1':'b1';
  assert.equal(await p.locator('[data-poem-strip]').count(),2);
  await p.locator('[data-poem-strip="'+ids[0]+'"]').click();await p.locator('[data-poem-gap="'+wrong+'"]').click();
  assert.equal((await snap(p)).visit.poemPlaced.length,0);
  await action(p,'poem-hint');assert.match(await p.locator('.poem-feedback').innerText(),/IDA/);
  await p.locator('[data-poem-gap="'+ids[0]+'"]').click();
  assert((await snap(p)).visit.poemPlaced.includes(ids[0]));
  await p.locator('[data-poem-strip="'+ids[1]+'"]').focus();await p.keyboard.press('Enter');await p.locator('[data-poem-gap="'+ids[1]+'"]').focus();await p.keyboard.press('Enter');
  assert.equal((await snap(p)).visit.poemPlaced.length,2);
  await action(p,'notebook-toggle');await wait(p,()=>!window.__salinlahi.snapshot().poemOpen);
  assert(!(await snap(p)).aims.some(a=>a.key==='write'));await p.reload();await wait(p,()=>!!window.__salinlahi);await action(p,'begin');await wait(p,()=>window.__salinlahi.snapshot().aims.some(a=>a.key==='compose'));
  assert.equal((await snap(p)).visit.poemPlaced.length,2);
  console.log('PASS partial memory '+ids.join(',')+' actual Fort, wrong placement, hint, keyboard, write lock, reload');await p.close();
 }
 const p=await newPage(seed([3,3]));await action(p,'begin');await wait(p,()=>window.__salinlahi.snapshot().aims.some(a=>a.key==='compose'));await target(p,'compose');
 await wait(p,()=>window.__salinlahi.snapshot().poemOpen);
 if(process.env.QA_SHOT)await p.screenshot({path:process.env.QA_SHOT});
 for(const id of ['h1','h2','b1','b2']){await p.locator('[data-poem-strip="'+id+'"]').click();await p.locator('[data-poem-gap="'+id+'"]').click()}
 assert.equal((await snap(p)).visit.poemPlaced.length,4);await action(p,'notebook-toggle');await wait(p,()=>window.__salinlahi.snapshot().aims.some(a=>a.key==='write'));await target(p,'write');assert.equal((await snap(p)).visit.step,1);console.log('PASS both memories, all four placements, original final-line action');
 await p.close();assert.deepEqual(errors,[]);console.log('PASS no browser errors');
}finally{await browser.close()}

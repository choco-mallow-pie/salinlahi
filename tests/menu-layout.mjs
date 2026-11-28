// Isolated DOM/CSS layout check against a recorded Fort backdrop; not a live WebGL playtest.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
const output = process.env.MENU_QA_DIR;
if (output) mkdirSync(output, { recursive: true });
const server=await createServer({configFile:false, logLevel:'error', server:{host:'127.0.0.1',port:0}});
let browser;
try {
 await server.listen();
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/menu-review',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><body style="background:#423c32 url(/artifacts/three-scenes/title.png) center/cover no-repeat"><main id="ui"></main></body></html>'}));
 await page.goto(server.resolvedUrls.local[0]+'menu-review');
 await page.evaluate(async()=>{
  const {GameUI}=await import('/src/ui.ts');
  const state={state:'TitleScreen',lang:'en',muted:false,captions:true,hasSave:false,standing:false,studyingStove:false,locked:false,speed:1,place:'',heading:'',objective:'',hint:'',evidenceTitle:'',evidenceText:'',evidenceSource:'',page:0,paused:false,holdSeconds:.8,notebookReady:false,ready:true};
  window.actions=[];
  const ui=new GameUI(document.querySelector('#ui'),(name,value)=>{
   window.actions.push([name,value]);
   if(name==='settings'||name==='pause')state.paused=!state.paused;
   if(name==='mute')state.muted=!state.muted;
   if(name==='captions')state.captions=!state.captions;
   if(name==='lang')state.lang=state.lang==='en'?'tl':'en';
   if(name==='holdTime')state.holdSeconds=Number(value);
   ui.render(state);
  });
  window.menuState=state;
  window.renderMenu=()=>ui.render(state);
  ui.render(state);
  await document.fonts.ready;
 });
 for(const [width,height] of [[1440,900],[1280,720],[390,844],[568,320]]) {
   await page.setViewportSize({width,height});
   const bounds=await page.evaluate(()=>{
     const m=document.querySelector('.main-menu');
     const controls=[...document.querySelectorAll('.menu-choice')].map(b=>{const r=b.getBoundingClientRect();return [r.x,r.right,r.width,r.height]});
     return {width:m.clientWidth,scrollWidth:m.scrollWidth,controls};
   });
   assert.ok(bounds.scrollWidth<=bounds.width+1,JSON.stringify(bounds));
   for(const [x,right,w,h] of bounds.controls) assert.ok(x>=0&&right<=width+1&&w>100&&h>=44);
   console.log(width+'x'+height+' menu layout OK');
 }
 await page.setViewportSize({width:1280,height:720});
 if (output) await page.screenshot({path:path.join(output,'menu-layout.jpg'),type:'jpeg',quality:85});
 assert.equal(await page.locator('#begin').isDisabled(),true);
 await page.locator('#menu-settings').click();
 await page.locator('.pause-page [data-action="mute"]').click();
 assert.equal(await page.locator('.pause-page [data-action="mute"]').getAttribute('aria-pressed'),'false');
 await page.locator('.pause-page [data-action="lang"]').click();
 assert.match(await page.locator('#pause-title').textContent(),/Mga Setting/);
 await page.locator('#hold-duration').selectOption('0.5');
 assert.equal(await page.locator('#hold-duration').inputValue(),'0.5');
 if (output) await page.screenshot({path:path.join(output,'settings-layout.jpg'),type:'jpeg',quality:85});
 await page.locator('#resume-pause').click();
 await page.evaluate(()=>{window.menuState.hasSave=true;window.renderMenu()});
 assert.equal(await page.locator('#begin').isEnabled(),true);
 assert.deepEqual(errors,[]);
 console.log('Actual UI markup and controls rendered successfully; live WebGL is not part of this isolated layout test.');
} finally {await browser?.close();await server.close()}

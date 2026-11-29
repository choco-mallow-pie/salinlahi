import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url), {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+'/'))throw Error();const file=(await stat(p)).isDirectory()?resolve(p,'index.html'):p;res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(await readFile(file))}catch{res.writeHead(404);res.end('not found')}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/prototypes/rhyme/index.html';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const errors=[];
try{
for(const order of [['berlin','hk'],['hk','berlin']]){
 const context=await browser.newContext({viewport:{width:order[0]==='hk'?390:1360,height:900},reducedMotion:'reduce'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url);const act=id=>p.locator('[data-action="'+id+'"]').first().click();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('salinlahi.prototype.rhyme.v1')));
 await act('begin');await act('mute');await act('desk');assert(await p.locator('[data-action="write"]').isDisabled());await act('fort');
 for(let i=0;i<2;i++){
  let m=order[i],ids=m==='hk'?['h1','h2']:['b1','b2'];await act('go-'+m);await act('evidence-0');await act('evidence-1');
  await act('whatif');assert.equal((await state())[m].choice,'whatif');assert(!(await state()).unlocked.includes(ids[1]));
  await act('return');await act('desk');assert(await p.locator('[data-strip="'+ids[0]+'"]').count()===1);assert(await p.locator('[data-strip="'+ids[1]+'"]').count()===0);
  await act('fort');await act('go-'+m);await act('undo');await act('commit');await act('return');await act('desk');
  assert(await p.locator('[data-strip="'+ids[1]+'"]').count()===1);
  if(i===0){
   const wrong=m==='hk'?'b1':'h1';
   await p.locator('[data-strip="'+ids[0]+'"]').click();await p.locator('[data-gap="'+wrong+'"]').click();
   assert.equal((await state()).placed.length,0);assert((await p.locator('#feedback').innerText()).includes('Try another place'));
   await act('hint');assert((await p.locator('[data-gap="'+ids[0]+'"]').innerText()).includes(m==='hk'?'IDA':'ENTE'));
   await p.keyboard.press('Escape');assert.equal(await p.locator('[data-strip="'+ids[0]+'"]').getAttribute('aria-pressed'),'false');
   await p.reload();assert((await state()).unlocked.includes(ids[0]));assert((await state()).unlocked.includes(ids[1]));
  }
  const strip=p.locator('[data-strip="'+ids[0]+'"]'),gap=p.locator('[data-gap="'+ids[0]+'"]');
  if(order[0]==='berlin'&&i===0){await strip.dragTo(gap)}else{await strip.focus();await p.keyboard.press('Enter');await gap.focus();await p.keyboard.press('Enter')}
  assert((await state()).placed.includes(ids[0]));
  await p.locator('[data-strip="'+ids[1]+'"]').click();await p.locator('[data-gap="'+ids[1]+'"]').click();assert((await state()).placed.includes(ids[1]));
  if(i===0){assert(await p.locator('[data-action="write"]').isDisabled());await act('fort')}
 }
 assert(await p.locator('[data-action="write"]').isEnabled());await p.reload();assert.equal((await state()).placed.length,4);
 if(process.env.SHOT&&order[0]==='berlin')await p.screenshot({path:process.env.SHOT,fullPage:true});
 await act('write');await act('fold');await act('open-stove');await act('hide');await p.reload();assert.equal((await state()).final,4);await act('close-stove');await act('handoff');await act('record');assert.equal((await state()).scene,'record');assert((await p.getByText('Original text and interpretation').count())===1);
 p.on('dialog',d=>d.accept());await act('reset');assert.equal((await state()).scene,'intro');assert.equal((await state()).unlocked.length,0);
 console.log('PASS '+order.join(' → ')+': partial return, both reversible what-ifs, wrong placement, hint/cancel, reload, keyboard, finale, record, reset');await context.close()
}
assert.deepEqual(errors,[]);console.log('PASS no uncaught browser errors');
}finally{await browser.close();server.close()}

// Exercise the actual DOM/CSS and camera rig without a slow software-WebGL warmup.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import * as THREE from 'three';
import ts from 'typescript';

const cameraSource = await readFile(new URL('../src/camera.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(cameraSource, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText.replace(/from ['"]three['"]/, 'from ' + JSON.stringify(import.meta.resolve('three')));
const { CameraRig } = await import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
const vec = (x,y,z) => new THREE.Vector3(x,y,z);
const art = {
  anchors: { seat:vec(0,1.94,3),seatLook:vec(.18,1.04,-.4) },
  rooms: [ {position:vec(0,0,0)}, {position:vec(12,0,0)}, {position:vec(24,0,0)} ],
  bounds: {minX:-3.82,maxX:3.82,minZ:-3.17,maxZ:3.16},
  colliders: [{x:.69,z:-.04,w:3.08,d:1.42}],
};
const camera = new THREE.PerspectiveCamera(48,16/9,.04,40);
const rig = new CameraRig(camera,art,()=>{});
for (const room of [0,1,2]) {
  rig.spawnStanding(room);
  rig.update('foot',0,room,null,true);
  assert.equal(camera.position.y,1.65);
  assert.ok(Math.abs(camera.position.x-art.rooms[room].position.x)<.2);
  assert.ok(camera.position.z>1.5&&camera.position.z<3);
  const before = camera.position.clone();
  const direction = camera.getWorldDirection(new THREE.Vector3());
  assert.ok(direction.z<-.9 && direction.y<0);
  rig.keys.add('KeyW');
  rig.update('foot',.1,room,null);
  assert.ok(camera.position.z<before.z);
  assert.ok(Number.isFinite(camera.quaternion.w));
  console.log('Standing spawn and walking passed in room',room);
}
const main = await readFile(new URL('../src/main.ts',import.meta.url),'utf8');
assert.match(main,/standing = true;\s*rig\.spawnStanding\(visit\.room\)/);
assert.match(main,/if \(capture && foot\(\)\) lock\(\)/);
assert.match(main,/if \(age >= 5 && age - dt < 5\) ui\.hideLocation\(\)/);
assert.match(main,/KeyH'\) action\('guidance'\)/);
assert.match(main,/KeyR'\) action\('listen'\)/);

const server = await createServer({configFile:false,logLevel:'error',server:{host:'127.0.0.1',port:0}});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/hud-review',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html><body style="background:#494137 url(/artifacts/three-scenes/fort-afternoon.png) center/cover no-repeat"><main id="ui"></main></body></html>'}));
  await page.goto(server.resolvedUrls.local[0]+'hud-review');
  await page.evaluate(async()=>{
    const {GameUI}=await import('/src/ui.ts');
    window.hudState={state:'HubExploration',lang:'en',muted:false,captions:true,hasSave:true,standing:true,walkingMode:true,canChangeMode:true,canReplay:true,showLocation:false,studyingStove:false,locked:true,speed:1,place:'Fort Santiago\n29 December 1896',heading:'Fort Santiago',objective:'Inspect the room.',hint:'',evidenceTitle:'',evidenceText:'',evidenceSource:'',page:0,paused:false,holdSeconds:.8,notebookReady:false,ready:true};
    window.hudActions=[];
    window.hudUI=new GameUI(document.querySelector('#ui'),(name)=>window.hudActions.push(name));
    window.renderHUD=()=>window.hudUI.render(window.hudState);
    window.renderHUD();
    await document.fonts.ready;
  });
  assert.equal(await page.locator('.chapter-intro,.play-footer,.mode-tools,.exhibit-tools').count(),0);
  assert.equal(await page.locator('#reticle').count(),1);
  assert.equal(await page.locator('#pause').count(),0);
  assert.equal(await page.locator('#marker-tip').isVisible(),false);
  assert.equal(await page.locator('#subtitle').isVisible(),false);
  await page.evaluate(()=>window.hudUI.markers([{key:'hub0',x:660,y:354,label:'Examine the proof',detail:'Hold to enter',subtle:false,pulse:false}],'hub0','hub0',.5));
  assert.equal(await page.locator('#ui').getAttribute('data-holding'),'true');
  assert.equal(await page.locator('#marker-tip strong').innerText(),'Examine the proof');
  assert.equal(await page.locator('#marker-tip small').innerText(),'Hold E / mouse');
  assert.equal(await page.locator('[data-marker="hub0"]').getAttribute('tabindex'),'-1');
  assert.equal(await page.locator('[data-marker="hub0"]').evaluate(e=>getComputedStyle(e).opacity),'0');
  const ring=await page.locator('#reticle').evaluate(e=>getComputedStyle(e,'::after').backgroundImage);
  assert.match(ring,/180deg/);
  const tip=await page.locator('#marker-tip').boundingBox();
  assert.ok(Math.abs(tip.x+tip.width/2-640)<2);
  if(process.env.HUD_QA_DIR)await page.screenshot({path:process.env.HUD_QA_DIR+'/hud-focused.jpg',type:'jpeg',quality:75});
  await page.evaluate(()=>window.hudUI.markers([],null,null,0));
  assert.equal(await page.locator('#marker-tip').isVisible(),false);
  assert.equal(await page.locator('#ui').getAttribute('data-holding'),'false');
  await page.evaluate(()=>{window.hudState.showLocation=true;window.renderHUD();});
  assert.equal(await page.locator('.location-tag').isVisible(),true);
  await page.evaluate(()=>window.hudUI.hideLocation());
  assert.equal(await page.locator('.location-tag').isVisible(),false);
  await page.evaluate(()=>window.hudUI.caption('Rizal','A quiet line of dialogue.'));
  assert.equal(await page.locator('#subtitle').isVisible(),true);
  await page.evaluate(()=>window.hudUI.caption('',''));
  assert.equal(await page.locator('#subtitle').isVisible(),false);
  await page.evaluate(()=>{window.hudState.locked=false;window.renderHUD()});
  assert.equal(await page.locator('[data-action="lock"]').isVisible(),true);
  assert.equal(await page.locator('#pause').isVisible(),true);
  await page.locator('[data-action="lock"]').click();
  assert.deepEqual(await page.evaluate(()=>window.hudActions),['lock']);
  await page.evaluate(()=>{window.hudState.paused=true;window.renderHUD()});
  for (const action of ['mode','guidance','listen','start-over']) assert.equal(await page.locator('.pause-page [data-action="'+action+'"]').isVisible(),true);
  await page.evaluate(()=>{Object.assign(window.hudState,{paused:false,standing:false,evidenceTitle:'A letter',evidenceText:'The evidence',evidenceSource:'Hong Kong'});window.renderHUD()});
  assert.equal(await page.locator('[data-action="lower"]').isVisible(),true);
  assert.equal(await page.locator('#reticle').count(),0);
  await page.evaluate(()=>{Object.assign(window.hudState,{evidenceTitle:'',studyingStove:true});window.renderHUD()});
  assert.equal(await page.locator('[data-action="wide"]').isVisible(),true);
  await page.evaluate(()=>{Object.assign(window.hudState,{studyingStove:false,notebookReady:true});window.renderHUD()});
  assert.equal(await page.locator('[data-hold="notebook"]').isVisible(),true);
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.locator('[data-hold="notebook"]').isVisible(),true);
  assert.deepEqual(errors,[]);
  console.log('Immersive HUD: reticle/progress, contextual prompts, location expiry, subtitles, capture fallback, settings, evidence and notebook passed.');
} finally {await browser?.close();await server.close();}

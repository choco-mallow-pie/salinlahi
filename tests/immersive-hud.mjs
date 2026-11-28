// Exercise the actual DOM/CSS and camera rig without a slow software-WebGL warmup.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import * as THREE from 'three';
import ts from 'typescript';

const compile = source => ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText.replace(/from ['"]three['"]/, 'from ' + JSON.stringify(import.meta.resolve('three')));
const asModule = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const matchSource = await readFile(new URL('../src/match-view.ts', import.meta.url), 'utf8');
const matchModule = asModule(compile(matchSource));
const cameraSource = await readFile(new URL('../src/camera.ts', import.meta.url), 'utf8');
const compiled = compile(cameraSource).replace(/from ['"]\.\/match-view['"]/, 'from ' + JSON.stringify(matchModule));
const { CameraRig } = await import(asModule(compiled));
const { matchView, safeMatchArrival, walkable } = await import(matchModule);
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
// Four directions, multiple noncanonical viewing angles. Validate that the
// same points on a cloned prop project to the same pixels before/after.
const sourceProps = [new THREE.Group(), new THREE.Group()];
const targetProps = [new THREE.Group(), new THREE.Group()];
const geometry = new THREE.BoxGeometry(.38,.012,.48);
const material = new THREE.MeshBasicMaterial();
for(let i=0;i<2;i++){
  sourceProps[i].position.set(i?1.31:-.43,.982,i?.32:.1);
  sourceProps[i].rotation.y=i?.12:-.17;
  targetProps[i].position.set(art.rooms[i+1].position.x+(i?-.7:-.55),1.01,-.43);
  targetProps[i].rotation.y=i?-.12:.14;
  sourceProps[i].scale.setScalar(i?1.18:1.13);
  targetProps[i].scale.copy(sourceProps[i].scale);
  sourceProps[i].add(new THREE.Mesh(geometry,material));
  targetProps[i].add(new THREE.Mesh(geometry,material));
}
let checked=0;
for(let id=0;id<2;id++) for(const entering of [true,false]){
  const source=entering?sourceProps[id]:targetProps[id], target=entering?targetProps[id]:sourceProps[id];
  const room=entering?id+1:0;
  for(const standing of [true,false]) for(const offset of [-.32,.27]){
    camera.position.copy(source.position).add(new THREE.Vector3(offset,standing?.65:1.02,1.82));
    camera.lookAt(source.position.clone().add(new THREE.Vector3(.035,0,-.02)));
    camera.fov=standing?54:46;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    const points=[new THREE.Vector3(-.16,0,-.22),new THREE.Vector3(.16,0,.22),new THREE.Vector3(.02,0,.04)];
    const before=points.map(p=>source.localToWorld(p.clone()).project(camera));
    const match=matchView(camera,source,target);
    assert.ok(match.start.eye.distanceTo(camera.position)<1e-9);
    assert.ok(match.start.rotation.angleTo(camera.quaternion)<1e-7);
    camera.position.copy(match.arrival.eye);camera.quaternion.copy(match.arrival.rotation);
    camera.fov=match.arrival.fov;camera.updateMatrixWorld(true);
    for(let j=0;j<points.length;j++) assert.ok(before[j].distanceTo(target.localToWorld(points[j].clone()).project(camera))<1e-8);
    const rotation=camera.quaternion.clone(), eye=camera.position.clone(), fov=camera.fov;
    rig.adoptMatchView(room,standing);
    for(let frame=0;frame<30;frame++) rig.update(standing?'foot':room?'memory':'seat',1/30,room,null);
    assert.ok(camera.position.distanceTo(eye)<1e-8,'post-match camera position');
    assert.ok(camera.quaternion.angleTo(rotation)<1e-7,'post-match camera rotation');
    assert.equal(camera.fov,fov,'post-match FOV');
    checked++;
  }
}
const invalid={eye:new THREE.Vector3(art.rooms[2].position.x-9,1.65,-9),rotation:new THREE.Quaternion().setFromEuler(new THREE.Euler(-.6,.5,0)),fov:54};
const rotation=invalid.rotation.clone();
assert.equal(safeMatchArrival(invalid,art,2),true);
assert.ok(walkable(art,2,invalid.eye.x,invalid.eye.z));
assert.ok(invalid.rotation.angleTo(rotation)<1e-7);
assert.equal(invalid.fov,54);
console.log(checked+' exact camera transfers, both perspectives, no drift after release; unsafe landing keeps rotation and FOV.');
const main = await readFile(new URL('../src/main.ts',import.meta.url),'utf8');
assert.match(main,/standing = true;\s*rig\.spawnStanding\(visit\.room\)/);
assert.match(main,/if \(capture && foot\(\)\) lock\(\)/);
assert.match(main,/age >= 5 && age - dt < 5.*ui\.hideLocation\(\)/);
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

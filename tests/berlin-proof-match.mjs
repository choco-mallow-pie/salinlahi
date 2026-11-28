// Regression for a first-time Berlin entry approached on foot, using the
// actual scene meshes and collision geometry instead of a preset wide shot.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server=await createServer({configFile:false,logLevel:'error',server:{host:'127.0.0.1',port:0}});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/proof-match-test',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Proof geometry regression</title>'}));
  await page.goto(server.resolvedUrls.local[0]+'proof-match-test');
  const result=await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js');
    const {buildWorld}=await import('/src/world.ts');
    const {matchView,safeMatchArrival,walkable}=await import('/src/match-view.ts');
    const {CameraRig}=await import('/src/camera.ts');
    const scene=new T.Scene(), world=buildWorld(scene);
    const camera=new T.PerspectiveCamera(54,1280/720,.035,40);
    const rig=new CameraRig(camera,world,()=>{});
    const home=world.hub[0], twin=world.twins[0];
    const angles=[];
    function points(root){
      root.updateWorldMatrix(true,true);
      const samples=[];
      root.traverse(obj=>{
        if(!obj.isMesh)return;
        const p=obj.geometry.getAttribute('position');
        for(let i=0;i<p.count;i+=Math.max(1,Math.floor(p.count/50))){
          const v=obj.localToWorld(new T.Vector3().fromBufferAttribute(p,i)).project(camera);
          samples.push([v.x,v.y]);
        }
      });
      return samples;
    }
    const pose=(shot)=>{camera.position.copy(shot.eye);camera.quaternion.copy(shot.rotation);camera.fov=shot.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)};
    const error=(before,after)=>Math.max(...before.map(([x,y],i)=>Math.hypot((x-after[i][0])*640,(y-after[i][1])*360)));
    const oldPosition=new T.Vector3(-.55,1.01,-.43), oldRotation=new T.Euler(0,.14,0);
    let oldUnsafe=0;
    for(const visited of [false,true]){
      world.setMemory(0,0,false,visited);
      world.tick(3);
      for(const x of [-1.2,-.9,-.6,-.43,-.15,.2,.6])
        for(const z of [.87,.94,1.06,1.25,1.55,1.95,2.35]){
          if(!walkable(world,0,x,z))continue;
          camera.position.set(x,1.65,z);
          camera.lookAt(home.getWorldPosition(new T.Vector3()));camera.updateMatrixWorld(true);
          const before=points(home);
          const mapped=matchView(camera,home,twin);
          if(!visited){
            const savedPosition=twin.position.clone(),savedRotation=twin.rotation.clone();
            twin.position.copy(oldPosition);twin.rotation.copy(oldRotation);
            const old=matchView(camera,home,twin);
            // Original desk collision extended to z=1.13.
            const lx=old.arrival.eye.x-500, lz=old.arrival.eye.z;
            if(!walkable(world,1,old.arrival.eye.x,lz)||(Math.abs(lx)<1.645&&lz>-.985&&lz<1.13))oldUnsafe++;
            twin.position.copy(savedPosition);twin.rotation.copy(savedRotation);twin.updateWorldMatrix(true,true);
          }
          const adjusted=safeMatchArrival(mapped.arrival,world,1);
          pose(mapped.arrival);
          const projected=points(twin);
          const beforeRelease=camera.position.clone(), rotation=camera.quaternion.clone(), fov=camera.fov;
          world.setMemory(0,0,false,true); // same first-entry release as main.ts
          rig.adoptMatchView(1,true);
          for(let i=0;i<5;i++)rig.update('foot',1/30,1,null);
          const releaseDrift=error(projected,points(twin));
          angles.push({visited,x,z,adjusted,drift:error(before,projected),releaseDrift,
            cameraDrift:beforeRelease.distanceTo(camera.position),rotationDrift:rotation.angleTo(camera.quaternion),fovDrift:Math.abs(fov-camera.fov)});
          world.setMemory(0,0,false,visited);
        }
    }
    world.setMemory(0,3,false,true);world.tick(3);
    const completed=twin.position.toArray();
    world.setMemory(0,0,false,false);world.tick(3);
    const reset=twin.position.toArray();
    return {cases:angles.length,oldUnsafe,adjusted:angles.filter(a=>a.adjusted),maxDrift:Math.max(...angles.map(a=>a.drift)),maxReleaseDrift:Math.max(...angles.map(a=>a.releaseDrift)),maxCameraDrift:Math.max(...angles.map(a=>a.cameraDrift)),maxRotationDrift:Math.max(...angles.map(a=>a.rotationDrift)),maxFovDrift:Math.max(...angles.map(a=>a.fovDrift)),completed,reset};
  });
  assert.deepEqual(errors,[]);
  assert.ok(result.cases>=90&&result.oldUnsafe>=10,JSON.stringify(result));
  assert.deepEqual(result.adjusted,[]);
  assert.ok(result.maxDrift<.02&&result.maxReleaseDrift<.02,JSON.stringify(result));
  assert.ok(result.maxCameraDrift<1e-8&&result.maxRotationDrift<1e-7&&result.maxFovDrift===0);
  assert.ok(Math.abs(result.completed[0]-.86)<1e-6&&Math.abs(result.completed[2]-.151)<1e-6);
  assert.ok(Math.abs(result.reset[0]+1.045)<1e-6&&Math.abs(result.reset[2]-.24)<1e-6);
  console.log(JSON.stringify(result,null,2));
}finally{await browser?.close();await server.close()}


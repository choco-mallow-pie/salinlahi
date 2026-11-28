// Run the actual GLSL memory pass on small captured room images and exercise
// Stage's real transition controller in a lightweight WebGL fixture.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import path from 'node:path';

const output=process.env.MEMORY_QA_DIR;
if(output)mkdirSync(output,{recursive:true});
const server=await createServer({configFile:false,logLevel:'error',server:{host:'127.0.0.1',port:0}});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.route('**/memory-look-test',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0;background:#171917;color:#e7d6b5;font:14px Arial}canvas{display:block;width:480px;height:270px}.row{display:flex}.panel{position:relative}.panel span{position:absolute;bottom:8px;left:8px;background:#131510db;padding:6px}</style><main id="review"></main>'}));
  await page.goto(server.resolvedUrls.local[0]+'memory-look-test');
  const result=await page.evaluate(async()=>{
    const T=await import('/node_modules/three/build/three.module.js');
    const {memoryPass}=await import('/src/parchment.ts');
    const {Stage}=await import('/src/stage.ts');
    const {MATCH_TIMING,matchView}=await import('/src/match-view.ts');
    // Use Three from Vite for every constructor to avoid separate class instances.
    const {EffectComposer}=await import('/node_modules/three/examples/jsm/postprocessing/EffectComposer.js');
    const {RenderPass}=await import('/node_modules/three/examples/jsm/postprocessing/RenderPass.js');
    const w=480,h=270;
    const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
    renderer.setSize(w,h,false);
    renderer.setPixelRatio(1);
    renderer.toneMapping=T.NoToneMapping;
    const pass=memoryPass();
    const rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType});
    const composer=new EffectComposer(renderer,rt);
    composer.addPass(pass);
    pass.uniforms.texel.value.set(1/w,1/h);
    pass.uniforms.aspect.value=w/h;
    // ShaderPass samples its input buffer; fill the buffer from actual
    // prior game capture textures, with no second tone mapping.
    const sourceScene=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
    ortho.position.z=1;
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial());
    sourceScene.add(quad);
    function pixels(){
      const gl=renderer.getContext(), buf=new Uint8Array(w*h*4);
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf);return buf;
    }
    function renderPhoto(room,clock=0,reduced=false,detail=1){
      pass.uniforms.memoryRoom.value=room;
      pass.uniforms.dreamClock.value=clock;
      pass.uniforms.reduced.value=reduced;
      pass.uniforms.dreamDetail.value=detail;
      renderer.setRenderTarget(composer.readBuffer);
      renderer.render(sourceScene,ortho);
      renderer.setRenderTarget(null);
      composer.render();
      return pixels();
    }
    function panel(row,label){
      const node=document.createElement('div');node.className='panel';
      const image=document.createElement('canvas');image.width=w;image.height=h;
      image.getContext('2d').drawImage(renderer.domElement,0,0,w,h);
      const title=document.createElement('span');title.textContent=label;
      node.append(image,title);row.append(node);
    }
    const grades=[];
    for(const [name,room] of [['berlin',1],['hong-kong',2]]){
      const tex=await new T.TextureLoader().loadAsync('/artifacts/three-scenes/'+name+'.png');
      tex.colorSpace=T.SRGBColorSpace;
      quad.material.map=tex;quad.material.needsUpdate=true;
      const row=document.createElement('div');row.className='row';document.querySelector('#review').append(row);
      const a=renderPhoto(0);panel(row,name+' / original capture');
      const b=renderPhoto(room);panel(row,name+' / liquid memory');
      let diff=0,satA=0,satB=0,min=255,max=0;
      for(let i=0;i<a.length;i+=4){
        diff+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
        satA+=Math.max(a[i],a[i+1],a[i+2])-Math.min(a[i],a[i+1],a[i+2]);
        satB+=Math.max(b[i],b[i+1],b[i+2])-Math.min(b[i],b[i+1],b[i+2]);
        const l=.2126*b[i]+.7152*b[i+1]+.0722*b[i+2];min=Math.min(min,l);max=Math.max(max,l);
      }
      const c=renderPhoto(0);let restoreError=0;
      for(let i=0;i<a.length;i++)restoreError=Math.max(restoreError,Math.abs(a[i]-c[i]));
      function delta(a,b,region=()=>true){
        let sum=0,n=0;
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const r=Math.hypot((x+.5)/w*2-1,(y+.5)/h*2-1);
          if(!region(r))continue;
          for(let k=0;k<3;k++){const i=4*(y*w+x)+k;sum+=Math.abs(a[i]-b[i]);n++;}
        }
        return sum/n;
      }
      const driftRow=document.createElement('div');driftRow.className='row';document.querySelector('#review').append(driftRow);
      const breath=renderPhoto(room,1.23);panel(driftRow,name+' / 1.23 seconds');
      renderPhoto(room,3.4);panel(driftRow,name+' / 3.4 seconds');
      const reducedA=renderPhoto(room,0,true),reducedB=renderPhoto(room,2,true);
      const presentLater=renderPhoto(0,3);
      const liteA=renderPhoto(room,0,false,.55),liteB=renderPhoto(room,1.23,false,.55);
      grades.push({name,meanRgbChange:diff/(w*h*3),chromaRatio:satB/satA,lumaRange:max-min,restoreError,
        rimMotion:delta(b,breath,r=>r>.82&&r<1.25),centreMotion:delta(b,breath,r=>r<.25),
        reducedMotion:delta(reducedA,reducedB),presentMotion:delta(a,presentLater),
        liteRimMotion:delta(liteA,liteB,r=>r>.82&&r<1.25)});
      tex.dispose();
    }
    const flat=new T.DataTexture(new Uint8Array([160,160,160,255]),1,1);
    flat.colorSpace=T.SRGBColorSpace;flat.needsUpdate=true;
    quad.material.map=flat;quad.material.needsUpdate=true;
    const maskFrame=renderPhoto(1,0);
    const asymmetry=[];
    // The warped mask must vary strongly around an equal-radius ring.
    for(let i=0;i<48;i++){
      const a=i*Math.PI*2/48,x=Math.round((.5+.43*Math.cos(a))*w),y=Math.round((.5+.43*Math.sin(a))*h);
      const j=4*(y*w+x);asymmetry.push((maskFrame[j]+maskFrame[j+1]+maskFrame[j+2])/3);
    }
    const angularRange=Math.max(...asymmetry)-Math.min(...asymmetry);
    flat.dispose();
    composer.dispose();
    pass.dispose();

    // Actual Stage methods, real render targets, deliberately simple room art:
    // this isolates camera capture/release and shader errors from scene warmup.
    const scene=new T.Scene();
    const groups=[0,1,2].map(i=>{const g=new T.Group();g.position.x=i*500;scene.add(g);return g});
    const hub=[],twins=[];
    for(let i=0;i<2;i++){
      const make=(g,x,z,yaw)=>{
        const prop=new T.Group();prop.position.set(x,1,z);prop.rotation.y=yaw;
        const paper=new T.Mesh(new T.BoxGeometry(.4,.016,.5),new T.MeshBasicMaterial({color:0xe8c99a}));
        paper.layers.enable(8+i);prop.add(paper);g.add(prop);return prop;
      };
      hub.push(make(groups[0],i?1.31:-.43,.32,i?.12:-.17));
      twins.push(make(groups[i+1],i?-.7:-.55,-.43,i?-.12:.14));
    }
    const colours=[0x705341,0x536573,0x527d70];
    for(let i=0;i<3;i++){
      const wall=new T.Mesh(new T.BoxGeometry(6,3,.1),new T.MeshBasicMaterial({color:colours[i]}));
      wall.position.set(0,1.5,-1.9);groups[i].add(wall);
      const desk=new T.Mesh(new T.BoxGeometry(3,.15,1.59),new T.MeshBasicMaterial({color:0x483320}));
      desk.position.set(0,.9,0);groups[i].add(desk);
    }
    const camera=new T.PerspectiveCamera(54,w/h,.035,40);
    const realPass=memoryPass(), roomPass=new RenderPass(scene,camera);
    const realComposer=new EffectComposer(renderer,new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType}));
    realComposer.addPass(roomPass);realPass.needsSwap=false;realComposer.addPass(realPass);
    const outgoing=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType});
    const matte=new T.WebGLRenderTarget(w,h,{depthBuffer:false});
    const roomColour=new T.Color();
    const stage=Object.assign(Object.create(Stage.prototype),{
      renderer,scene,camera,composer:realComposer,roomPass,pass:realPass,outgoing,matte,
      paperGrip:new T.Group(),matteMaterial:new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}),
      black:new T.Color(0),roomColour,room:0,match:null,
      world:{rooms:groups,hub,twins,bounds:{minX:-3.82,maxX:3.82,minZ:-3.17,maxZ:3.16},colliders:[{x:.69,z:-.04,w:3.08,d:1.42}]},
      applyRoom(room){
        this.room=room;groups.forEach((g,i)=>g.visible=i===room);
        roomColour.setHex(colours[room]);scene.background=roomColour;
        realPass.uniforms.memoryRoom.value=room;
      }
    });
    realPass.uniforms.outgoing.value=outgoing.texture;
    realPass.uniforms.silhouette.value=matte.texture;
    realPass.uniforms.texel.value.set(1/w,1/h);
    realPass.uniforms.aspect.value=w/h;
    const transitions=[];
    for(let id=0;id<2;id++)for(const entering of [true,false]){
      const from=entering?0:id+1,to=entering?id+1:0;
      const source=entering?hub[id]:twins[id],target=entering?twins[id]:hub[id];
      stage.setRoom(from);
      camera.position.copy(source.getWorldPosition(new T.Vector3())).add(new T.Vector3(.19,.65,1.93));
      camera.lookAt(source.getWorldPosition(new T.Vector3()));camera.updateMatrixWorld(true);
      const expected=matchView(camera,source,target);
      realComposer.render();const initial=pixels();
      stage.startMatch(id,entering,false,true);
      const startMoved=expected.start.eye.distanceTo(camera.position);
      stage.updateMatch(0);realComposer.render();const first=pixels();
      let firstError=0;for(let i=0;i<first.length;i++)firstError+=Math.abs(first[i]-initial[i]);
      const arrival=camera.position.clone(),rotation=camera.quaternion.clone(),fov=camera.fov;
      const end=entering?MATCH_TIMING.enterEnd:MATCH_TIMING.returnEnd;
      stage.updateMatch((MATCH_TIMING.meltStart+end)/2);realComposer.render();
      const mix=stage.matchMix;
      const sourceStyle=realPass.uniforms.sourceMemoryRoom.value,targetStyle=realPass.uniforms.memoryRoom.value;
      const released=stage.updateMatch(end+MATCH_TIMING.settle+.001);realComposer.render();
      transitions.push({id,entering,startMoved,firstMeanError:firstError/first.length,
        positionError:arrival.distanceTo(camera.position),rotationError:rotation.angleTo(camera.quaternion),
        fovError:Math.abs(fov-camera.fov),mix,sourceStyle,targetStyle,released,adjusted:stage.matchAdjusted});
    }
    realComposer.dispose();realPass.dispose();renderer.dispose();
    return {grades,transitions,angularRange};
  });
  assert.deepEqual(errors,[]);
  assert.ok(result.angularRange>80,JSON.stringify(result));
  for(const g of result.grades){
    assert.ok(g.meanRgbChange>4 && g.chromaRatio<.95 && g.lumaRange>55,JSON.stringify(g));
    assert.equal(g.restoreError,0);
    assert.ok(g.rimMotion>8 && g.rimMotion<28 && g.liteRimMotion>8 && g.liteRimMotion<28,JSON.stringify(g));
    assert.equal(g.centreMotion,0);
    assert.equal(g.reducedMotion,0);
    assert.equal(g.presentMotion,0);
  }
  for(const t of result.transitions){
    assert.ok(t.startMoved<1e-8&&t.firstMeanError<1.5,JSON.stringify(t));
    assert.ok(t.positionError<1e-8&&t.rotationError<1e-7&&t.fovError===0);
    assert.ok(Math.abs(t.mix-.5)<1e-8&&t.released);
    assert.equal(t.sourceStyle,t.entering?0:t.id+1);
    assert.equal(t.targetStyle,t.entering?t.id+1:0);
  }
  if(output)await page.screenshot({path:path.join(output,'memory-comparison.jpg'),type:'jpeg',quality:88});
  console.log(JSON.stringify(result,null,2));
}finally{await browser?.close();await server.close()}

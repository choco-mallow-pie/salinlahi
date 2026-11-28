// Run with node tests/match-render.mjs. Pass --json <file> to keep the measurements.
import assert from 'node:assert/strict';
import { existsSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, logLevel: 'error', server: { host: '127.0.0.1', port: 0 } });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || (existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined)
  });
  const page = await browser.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/match-test', route => route.fulfill({
    contentType: 'text/html', body: '<style>*{margin:0}canvas{display:block}</style><canvas></canvas>'
  }));
  await page.goto(server.resolvedUrls.local[0] + 'match-test');

  const measurements = await page.evaluate(async () => {
    const { Stage } = await import('/src/stage.ts');
    const { CameraRig } = await import('/src/camera.ts');
    const { MATCH_TIMING, matchView } = await import('/src/match-view.ts');
    const stage = new Stage(document.querySelector('canvas'));
    const rig = new CameraRig(stage.camera, stage.world, () => {});
    const { camera, renderer, world } = stage;
    rig.update('seat', 0, 0, null, true);
    await stage.warmup();
    world.setFort(0, false, true);
    world.tick(3);
    const width = stage.canvas.width, height = stage.canvas.height;

    function projection(root) {
      const point = camera.position.clone(), sample = [];
      const direction = camera.getWorldDirection(point.clone());
      direction.applyQuaternion(root.getWorldQuaternion(camera.quaternion.clone()).invert());
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      root.traverseVisible(node => {
        if (!node.isMesh) return;
        const positions = node.geometry.getAttribute('position');
        const stride = Math.max(1, Math.floor(positions.count / 121));
        for (let i = 0; i < positions.count; i++) {
          node.localToWorld(point.fromBufferAttribute(positions, i)).project(camera);
          minX = Math.min(minX, point.x);
          maxX = Math.max(maxX, point.x);
          minY = Math.min(minY, point.y);
          maxY = Math.max(maxY, point.y);
          if (i % stride === 0 || i === positions.count - 1) sample.push([point.x, point.y]);
        }
      });
      return { width: (maxX - minX) / 2, height: (maxY - minY) / 2,
        elevation: Math.asin(-direction.y) * 180 / Math.PI, sample };
    }

    function photograph(time) {
      stage.updateMatch(time);
      stage.draw(time);
      const gl = renderer.getContext();
      const pixels = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      return pixels;
    }

    function comparePictures(start, early, halfway, end) {
      const mask = new Uint8Array(width * height * 4);
      renderer.readRenderTargetPixels(stage.matte, 0, 0, width, height, mask);
      const anchor = stage.pass.uniforms.anchor.value;
      let heroPixels = 0, error = 0, changed = 0, departing = 0, arriving = 0;
      let earlyChanges = 0, closeToContact = 0;
      const masked = (x, y) => mask[4 * (width * y + x)] > 128;
      for (let y = 3; y < height - 3; y++) {
        for (let x = 3; x < width - 3; x++) {
          const i = 4 * (width * y + x);
          let difference = 0, toOld = 0, toNew = 0, earlyDifference = 0, mixError = 0;
          for (let c = i; c < i + 3; c++) {
            difference += Math.abs(start[c] - end[c]);
            toOld += Math.abs(halfway[c] - start[c]);
            toNew += Math.abs(halfway[c] - end[c]);
            earlyDifference += Math.abs(early[c] - start[c]);
            mixError += Math.abs(halfway[c] - (start[c] + end[c]) / 2);
          }
          if (masked(x,y) && masked(x-2,y) && masked(x+2,y) && masked(x,y-2) && masked(x,y+2)) {
            heroPixels++;
            error += mixError;
          } else if (difference > 40) {
            changed++;
            if (toOld < 20) departing++;
            if (toNew < 20) arriving++;
            if (earlyDifference > 33) {
              earlyChanges++;
              if (Math.hypot(x - anchor.x * width, y - anchor.y * height) < .43 * height) closeToContact++;
            }
          }
        }
      }
      const area = width * height;
      return { heroPixels, meanHeroRelightRgbError: error/(3*heroPixels), changedRoomShare: changed/area,
        departingMidpointShare: departing/area, arrivingMidpointShare: arriving/area,
        earlyRoomChangeNearContact: closeToContact/earlyChanges };
    }

    const passes = [];
    function aim(root, standing = true, x = .19) {
      root.updateWorldMatrix(true,true);
      const point = root.getWorldPosition(camera.position.clone());
      camera.position.copy(point).add(point.clone().set(x, standing ? .65 : 1.02, 1.93));
      camera.lookAt(point);
      camera.fov = standing ? 54 : 46;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
    }
    for (const id of [0, 1]) {
      for (const entering of [true, false]) {
        const fromRoom = entering ? 0 : id + 1, toRoom = entering ? id + 1 : 0;
        stage.setRoom(fromRoom);
        world.setMemory(id, entering ? 0 : 3, false, true);
        world.tick(3);
        if (!entering) stage.setAfternoon([true, id === 1], 0, false);
        const source = (entering ? world.hub : world.twins)[id];
        const target = (entering ? world.twins : world.hub)[id];
        aim(source);
        const expected = matchView(camera,source,target);
        const from = projection(source);
        stage.startMatch(id, entering, false, true);
        const startPositionError = camera.position.distanceTo(expected.start.eye);
        const startRotationError = camera.quaternion.angleTo(expected.start.rotation);
        const meltEnds = entering ? MATCH_TIMING.enterEnd : MATCH_TIMING.returnEnd;
        const completeAt = meltEnds + MATCH_TIMING.settle;
        const start = photograph(MATCH_TIMING.meltStart);
        const premeltMix = stage.matchMix;
        const early = photograph(MATCH_TIMING.meltStart + .15 * (meltEnds - MATCH_TIMING.meltStart));
        const to = projection(target);
        const arrivalPosition = camera.position.clone(), arrivalRotation = camera.quaternion.clone(), arrivalFov = camera.fov;
        const halfway = photograph((MATCH_TIMING.meltStart + meltEnds) / 2);
        const end = photograph(meltEnds + .001);
        const photo = comparePictures(start, early, halfway, end);
        const maximumDriftPx = Math.max(...from.sample.map(([x,y], i) =>
          Math.hypot((x-to.sample[i][0])*width/2, (y-to.sample[i][1])*height/2)));
        const earlyRelease = stage.updateMatch(completeAt-.001);
        const released = stage.updateMatch(completeAt+.001);
        rig.adoptMatchView(toRoom,true);
        for(let i=0;i<20;i++)rig.update('foot',1/30,toRoom,null);
        passes.push({
          name: (id ? 'hong-kong' : 'berlin') + (entering ? '-in' : '-out'),
          startPositionError,startRotationError,maximumDriftPx,
          arrivalPositionError:camera.position.distanceTo(arrivalPosition),
          arrivalRotationError:camera.quaternion.angleTo(arrivalRotation),fovError:Math.abs(camera.fov-arrivalFov),
          measuredScreenWidth:from.width,measuredScreenHeight:from.height,...photo,premeltMix,
          meltStarts:MATCH_TIMING.meltStart,meltEnds,completeAt,earlyRelease,released,adjusted:stage.matchAdjusted
        });
      }
    }

    function standingMotion() {
      stage.setRoom(0);
      rig.reset();
      rig.update('seat', 0, 0, null, true);
      const before = camera.quaternion.clone();
      rig.standFromCamera(0);
      rig.update('foot', .016, 0, null, true);
      const stand = before.angleTo(camera.quaternion), firstX = camera.position.x;
      rig.keys.add('KeyD');
      rig.update('foot', .05, 0, null, true);
      rig.keys.clear();
      const lateralFromChair = camera.position.x - firstX;
      rig.look(24, -10, true);
      rig.update('foot', .016, 0, null, true);
      const ordinary = before.angleTo(camera.quaternion);
      before.copy(camera.quaternion);
      rig.look(882, -590, true);
      rig.update('foot', .016, 0, null, true);
      const warp = before.angleTo(camera.quaternion);
      return {stand,ordinary,warp,lateralFromChair};
    }
    const standing = standingMotion();

    stage.setRoom(0);
    aim(world.hub[1],false);
    const reducedSource = camera.position.clone();
    stage.startMatch(1,true,true);
    const reducedTravel = camera.position.distanceTo(reducedSource);
    stage.updateMatch((MATCH_TIMING.meltStart+MATCH_TIMING.enterEnd)/2);
    const reducedMix = stage.matchMix;
    const reducedReleased = stage.updateMatch(MATCH_TIMING.enterEnd+MATCH_TIMING.settle+.001);
    const seatedPosition=camera.position.clone(),seatedRotation=camera.quaternion.clone(),seatedFov=camera.fov;
    rig.adoptMatchView(2,false);
    for(let i=0;i<20;i++)rig.update('memory',1/30,2,null);
    standing.seatedReleaseError=camera.position.distanceTo(seatedPosition)+camera.quaternion.angleTo(seatedRotation)+Math.abs(camera.fov-seatedFov);

    stage.setRoom(0);
    aim(world.hub[1]);
    stage.startMatch(1,true,false,true);
    stage.updateMatch(.65);
    const resizeEye=camera.position.clone(),resizeRotation=camera.quaternion.clone(),resizeFov=camera.fov;
    window.resizeLockedShot = () => {
      stage.resize();
      stage.updateMatch(.85);
      return {positionError:camera.position.distanceTo(resizeEye),rotationError:camera.quaternion.angleTo(resizeRotation),
        fovError:Math.abs(camera.fov-resizeFov),mask:[stage.matte.width,stage.matte.height]};
    };
    return { passes, standing, reducedTravel, reducedMix, reducedReleased };
  });

  for (const p of measurements.passes) {
    assert.ok(p.startPositionError<1e-8 && p.startRotationError<1e-7, p.name+' source view');
    assert.ok(!p.adjusted && p.maximumDriftPx<.02, p.name+' exact projected geometry');
    assert.ok(p.arrivalPositionError<1e-8 && p.arrivalRotationError<1e-7 && p.fovError===0, p.name+' no release drift');
    assert.ok(p.heroPixels>100 && p.meanHeroRelightRgbError<2, p.name+' hero movement or distorted light');
    assert.ok(p.departingMidpointShare>.005 && p.arrivingMidpointShare>.005, p.name+' visible room change');
    assert.ok(p.premeltMix===0 && !p.earlyRelease && p.released, p.name+' timing');
  }
  const foot = measurements.standing;
  assert.ok(foot.stand<1e-5 && foot.warp<1e-5 && foot.ordinary>.01 && foot.ordinary<.04, 'look calibration');
  assert.ok(foot.lateralFromChair>.06, 'must be able to step sideways immediately after standing');
  assert.ok(foot.seatedReleaseError<1e-7,'seated view after release');
  assert.ok(measurements.reducedTravel===0 && Math.abs(measurements.reducedMix-.5)<.001 && measurements.reducedReleased,'reduced motion');
  await page.setViewportSize({ width:650,height:850 });
  measurements.resize=await page.evaluate(()=>window.resizeLockedShot());
  assert.deepEqual(measurements.resize.mask,[650,850]);
  assert.ok(measurements.resize.positionError<1e-8 && measurements.resize.rotationError<1e-7 && measurements.resize.fovError===0,'resize does not reframe');
  assert.deepEqual(errors, []);
  const json = JSON.stringify({ browser:browser.version(), ...measurements }, null, 2);
  const flag = process.argv.indexOf('--json');
  if (flag >= 0) writeFileSync(process.argv[flag+1],json+'\n');
  console.log(json);
} finally {
  await browser?.close();
  await server.close();
}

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
    for (const id of [0, 1]) {
      for (const entering of [true, false]) {
        world.setMemory(id, entering ? 0 : 3, false, true);
        world.tick(3); // The signed Berlin proof must finish sliding into its tray.
        if (!entering) stage.setAfternoon([true, id === 1], 0, false);
        stage.startMatch(id, entering, false);
        stage.updateMatch(1.2 - 1e-8);
        const from = projection((entering ? world.hub : world.twins)[id]);
        stage.updateMatch(1.5);
        const premeltMix = stage.matchMix;
        const meltEnds = entering ? 3.6 : 3.2, completeAt = entering ? 4.8 : 4.4;
        const start = photograph(2), early = photograph(2 + .15 * (meltEnds - 2));
        const halfway = photograph((2 + meltEnds) / 2);
        const to = projection((entering ? world.twins : world.hub)[id]);
        const end = photograph(meltEnds + .001);
        const photo = comparePictures(start, early, halfway, end);
        const maximumDriftPx = Math.max(...from.sample.map(([x,y], i) =>
          Math.hypot((x-to.sample[i][0])*width/2, (y-to.sample[i][1])*height/2)));
        const earlyRelease = stage.updateMatch(completeAt-.001);
        const released = stage.updateMatch(completeAt+.001);
        passes.push({
          name: (id ? 'hong-kong' : 'berlin') + (entering ? '-in' : '-out'), lockElevationDegrees: from.elevation,
          measuredScreenWidth: from.width, measuredScreenHeight: from.height, verticesCompared: from.sample.length,
          maximumDriftPx, ...photo, premeltMix, meltStarts: 2, meltEnds, completeAt, earlyRelease, released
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
      const warp = before.angleTo(camera.quaternion), home = camera.position.clone();
      stage.startMatch(0, true, false, true);
      stage.updateMatch(4.81);
      rig.standFromCamera(1);
      rig.keys.add('KeyW');
      for (let i = 0; i < 110; i++) rig.update('foot', .02, 1, null, true);
      rig.keys.clear();
      const memoryY = camera.position.y, memoryNearZ = camera.position.z;
      stage.startMatch(0, false, false, true);
      stage.updateMatch(4.41);
      rig.standFromCamera(0);
      rig.update('foot', .016, 0, null, true);
      return { stand, ordinary, warp, lateralFromChair, memoryY, memoryNearZ,
        returnPositionError: camera.position.distanceTo(home), returnAngularError: camera.quaternion.angleTo(before) };
    }

    const standing = standingMotion();
    rig.update('seat', 0, 0, null, true);
    stage.startMatch(1, true, true);
    const atRest = camera.position.clone();
    stage.updateMatch(1);
    const reducedTravel = camera.position.distanceTo(atRest);
    stage.updateMatch(2.8);
    const reducedMix = stage.matchMix, reducedReleased = stage.updateMatch(4.801);
    stage.setRoom(0);
    rig.update('seat', 0, 0, null, true);
    stage.startMatch(1, true, false);
    stage.updateMatch(2.35);
    window.resizeLockedShot = () => {
      stage.resize();
      stage.updateMatch(2.65);
      return { heroWidth: projection(world.twins[1]).width, mask: [stage.matte.width,stage.matte.height] };
    };
    return { passes, standing, reducedTravel, reducedMix, reducedReleased };
  });

  for (const p of measurements.passes) {
    assert.ok(Math.abs(p.lockElevationDegrees-40) < .001, p.name+' lock angle');
    const fillError = p.name.startsWith('berlin') ? p.measuredScreenHeight-.4 : p.measuredScreenWidth-.3;
    assert.ok(Math.abs(fillError)<.001 && p.maximumDriftPx<.02, p.name+' projected geometry');
    assert.ok(p.heroPixels>1900 && p.meanHeroRelightRgbError<1.8, p.name+' hero movement or distorted light');
    assert.ok(p.departingMidpointShare>.015 && p.arrivingMidpointShare>.015, p.name+' missing visible room');
    assert.ok(p.earlyRoomChangeNearContact>.69, p.name+' melt origin');
    assert.ok(p.premeltMix===0 && !p.earlyRelease && p.released, p.name+' timing');
  }
  const foot = measurements.standing;
  assert.ok(foot.stand<1e-5 && foot.warp<1e-5 && foot.ordinary>.01 && foot.ordinary<.04, 'look calibration');
  assert.ok(foot.lateralFromChair>.06, 'must be able to step sideways immediately after standing');
  assert.ok(foot.memoryY===1.65 && foot.memoryNearZ>=1.13 && foot.memoryNearZ<1.18, 'memory desk collision');
  assert.ok(foot.returnPositionError<1e-5 && foot.returnAngularError<1e-5, 'standing return pose');
  assert.ok(measurements.reducedTravel===0 && Math.abs(measurements.reducedMix-.5)<.001 && measurements.reducedReleased, 'reduced motion');
  await page.setViewportSize({ width:650, height:850 });
  measurements.resize = await page.evaluate(() => window.resizeLockedShot());
  assert.deepEqual(measurements.resize.mask, [650,850]);
  assert.ok(Math.abs(measurements.resize.heroWidth-.3)<.001, 'resized envelope');
  assert.deepEqual(errors, []);
  const json = JSON.stringify({ browser:browser.version(), ...measurements }, null, 2);
  const flag = process.argv.indexOf('--json');
  if (flag >= 0) writeFileSync(process.argv[flag+1],json+'\n');
  console.log(json);
} finally {
  await browser?.close();
  await server.close();
}

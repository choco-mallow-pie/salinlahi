import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { fittedFov, memoryView } from './camera';
import { buildWorld } from './world';
import { print } from './art-print';
import { memoryPass } from './parchment';
import { FULL_QUALITY, type RenderProfile } from './preview-quality';

const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const tmpContact = v3();
const up = v3(0, 1, 0);
const { clamp, smoothstep } = T.MathUtils;
const moods = [
  { bg: 0x5e5244, sky: 0xe4e7d9, floor: 0x8f7562, key: 0xffdbb1, rim: 0xffba72,
    fog: .024, fill: 1.04, keyPower: 15, sunPower: 91, tint: [1.014, 1, .975] },
  { bg: 0x536573, sky: 0xd4e0f0, floor: 0x786e68, key: 0xd5e4ed, rim: 0xc0d9ef,
    fog: .043, fill: 1.03, keyPower: 13, sunPower: 71, tint: [.965, .998, 1.031] },
  { bg: 0x819b97, sky: 0xd7e5dc, floor: 0x7b7662, key: 0xcddecc, rim: 0xc7dfcf,
    fog: .033, fill: 1.09, keyPower: 13, sunPower: 69, tint: [.973, 1.015, .997] }
];

function windowLight(pattern: 'bars' | 'sash' | 'slats' | 'door') {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  if (pattern !== 'door') {
    ctx.fillStyle = pattern === 'bars' ? '#585858' : '#868686';
    if (pattern === 'sash') {
      ctx.fillRect(62, 0, 4, 128);
      ctx.fillRect(0, 69, 128, 4);
    } else {
      for (let i = 0; i < 128; i += 27) {
        if (pattern === 'bars') ctx.fillRect(i, 0, 4, 128);
        else ctx.fillRect(0, i, 128, 6);
      }
    }
  }
  return new T.CanvasTexture(canvas);
}

function reflection() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const c = canvas.getContext('2d')!,
    g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#ded2b9');
  g.addColorStop(0.35, '#a7ada8');
  g.addColorStop(0.52, '#35352f');
  g.addColorStop(1, '#352d27');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 128);
  for (const [x, y, w, h, color] of [
    [32, 32, 13, 48, '#fde0ac'],
    [155, 25, 31, 47, '#d7ebfb'],
    [82, 36, 32, 4, '#ffe0a0']
  ] as const) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.mapping = T.EquirectangularReflectionMapping;
  return tex;
}

function glow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const c = canvas.getContext('2d')!,
    g = c.createRadialGradient(64, 64, 0, 64, 64, 63);
  g.addColorStop(0, 'rgba(255,239,177,1)');
  g.addColorStop(0.08, 'rgba(255,197,111,.60)');
  g.addColorStop(0.24, 'rgba(255,154,65,.21)');
  g.addColorStop(0.64, 'rgba(249,130,63,.05)');
  g.addColorStop(1, 'rgba(240,110,55,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}

function sunShaft() {
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = -2.66 + i * .16;
    const j = i * 4;
    const beam = -.48 + i * .16;
    positions.push(a,2.38,-3.24,a+.108,2.38,-3.24,beam+.11,0,0,beam,0,0);
    uvs.push(0, 1, 1, 1, 1, 0, 0, 0);
    indices.push(j, j + 1, j + 2, j, j + 2, j + 3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { target: { value: v3() }, spread: { value: 1 } },
    vertexShader: `uniform vec3 target;uniform float spread;varying vec2 p;
      void main(){p=uv;vec3 point=position;if(uv.y<.5)point=target+vec3(point.x*spread,.02,0.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);}`,
    fragmentShader:
      'varying vec2 p;void main(){float w=pow(max(0.,sin(3.14159*p.x)),1.2)*smoothstep(0.,.29,p.y)*(.3+.65*p.y)*(1.-smoothstep(.88,1.,p.y));gl_FragColor=vec4(1.,.66,.33,w*.085);}'
  });
  const shafts = new T.Mesh(geo, mat);
  shafts.frustumCulled = false;
  return shafts;
}

function dust() {
  const count = 120;
  const particles = new Float32Array(count * 3);
  let seed = 9842;
  const next = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < count; i++) {
    particles[3 * i] = (next() - 0.5) * 5.8;
    particles[3 * i + 1] = next() * 2.9;
    particles[3 * i + 2] = (next() - .5) * 4.2;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(particles, 3));
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { clock: { value: 0 }, resolution: { value: 720 } },
    vertexShader: `uniform float clock,resolution; varying float alpha;
      void main() {
        vec3 p=position; float seed=dot(p,vec3(4.19,9.8,10.3));
        p.x+=sin(clock*.12+seed)*.14; p.y+=sin(clock*.20+seed)*.11;
        alpha=.075+.045*sin(seed+clock*.33);
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((1.3+.65*sin(seed))*resolution/650./max(.8,-mv.z*.4),1.,4.);
      }`,
    fragmentShader: `varying float alpha;
      void main() {
        float edge=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.91,.78,.57,edge*alpha);
      }`
  });
  return new T.Points(geo, material);
}

function foldingLetter() {
  const geometry = new T.PlaneGeometry(.339, .488, 16, 20);
  geometry.rotateX(-Math.PI / 2);
  const mat = print('farewell').clone() as T.MeshStandardMaterial;
  mat.side = T.FrontSide;
  const mesh = new T.Mesh(geometry, mat);
  const back = mat.clone();
  back.side = T.BackSide;
  back.map = mat.map!.clone();
  back.map.repeat.x = -1;
  back.map.offset.x = 1;
  const verso = new T.Mesh(geometry,back);
  verso.frustumCulled = false;
  mesh.add(verso);
  mesh.castShadow = true;
  mesh.visible = false;
  mesh.frustumCulled = false;
  const original = new Float32Array(geometry.getAttribute('position').array);
  let previous = -1;
  return {
    mesh,
    bend(t: number) {
      if (t === previous) return;
      previous = t;
      const pos = geometry.getAttribute('position') as T.BufferAttribute;
      const across = smoothstep(t, 0, 0.57) * Math.PI * 0.986,
        over = smoothstep(t, 0.46, 1) * Math.PI * 0.98;
      for (let i = 0; i < pos.count; i++) {
        let x = original[i * 3],
          z = original[i * 3 + 2],
          y = 0.0015 * Math.cos(z * 16);
        if (z < 0) {
          y += -z * Math.sin(across);
          z *= Math.cos(across);
        }
        if (x > 0) {
          const old = y;
          y = old * Math.cos(over) + x * Math.sin(over) + 0.002;
          x = x * Math.cos(over) - old * Math.sin(over);
        }
        pos.setXYZ(i, x, y, z);
      }
      pos.needsUpdate = true;
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
    }
  };
}

type Shot = { eye: T.Vector3; rotation: T.Quaternion; fov: number };
type Match = {
  fromRoom: number;
  toRoom: number;
  source: T.Object3D;
  target: T.Object3D;
  local: Shot;
  contact: T.Vector3;
  start: Shot;
  locked: Shot;
  arrival: Shot;
  wide: Shot;
  reduced: boolean;
  captured: boolean;
  layer: number;
};

function framed(eye: T.Vector3, at: T.Vector3, fov: number): Shot {
  return { eye, rotation: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(eye, at, up)), fov };
}

// Measure the real geometry in the prop's coordinates. The same local camera works
// when the printer has moved the proof into the tray or the facsimile sits askew.
function measureLock(root: T.Object3D, proof: boolean, aspect: number) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const matrix = new T.Matrix4(), bounds = new T.Box3();
  const points: T.Vector3[] = [];
  root.traverseVisible(node => {
    if (!(node instanceof T.Mesh)) return;
    const pos = node.geometry.getAttribute('position');
    matrix.multiplyMatrices(inverse, node.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      const point = v3().fromBufferAttribute(pos, i).applyMatrix4(matrix);
      bounds.expandByPoint(point);
      points.push(point);
    }
  });
  const center = bounds.getCenter(v3());
  const contact = v3(center.x, bounds.min.y, T.MathUtils.lerp(center.z, bounds.max.z, .97));
  const radians = T.MathUtils.degToRad(40);
  const direction = v3(0, Math.sin(radians), Math.cos(radians));
  const axis = proof ? v3(0, direction.z, -direction.y) : v3(1, 0, 0);
  const projected = points.map(p => {
    p.sub(center);
    return [p.dot(axis), p.dot(direction)] as const;
  });
  const fov = 60;
  const span = 2 * Math.tan(T.MathUtils.degToRad(fov / 2)) * (proof ? 1 : aspect);
  const fraction = proof ? .4 : .3;
  let near = 0, far = bounds.getSize(v3()).length() * Math.max(9, 5 / aspect);
  for (let i = 0; i < 18; i++) {
    const distance = (near + far) / 2;
    let min = Infinity, max = -Infinity;
    for (const [axis, depth] of projected) {
      const coordinate = axis / Math.max(.001, distance - depth);
      min = Math.min(min, coordinate);
      max = Math.max(max, coordinate);
    }
    if (max - min > span * fraction) near = distance;
    else far = distance;
  }
  return { local: framed(center.clone().addScaledVector(direction, (near + far) / 2), center, fov), contact };
}

function inWorld(local: Shot, prop: T.Object3D, shot: Shot) {
  prop.updateWorldMatrix(true, false);
  shot.eye.copy(local.eye).applyMatrix4(prop.matrixWorld);
  prop.getWorldQuaternion(shot.rotation).multiply(local.rotation);
  shot.fov = local.fov;
}

export class Stage {
  readonly scene = new T.Scene();
  readonly camera = new T.PerspectiveCamera(48, 1, .035, 40);
  readonly renderer: T.WebGLRenderer;
  readonly world: ReturnType<typeof buildWorld>;
  readonly composer: EffectComposer;
  private roomPass = new RenderPass(this.scene, this.camera);
  readonly pass = memoryPass();
  readonly letter = foldingLetter();
  room = 0;
  cold = 0;
  matchProgress = 0;
  matchMix = 0;

  private hemi = new T.HemisphereLight();
  private broad = new T.SpotLight(0xffddb3, 20, 16, .91, .8, 2);
  private edge = new T.SpotLight(0xffbc83, 65, 17, .82, .58, 2);
  private source = new T.PointLight(0xffb667, 1.8, 6, 2);
  private fog = new T.FogExp2(0x5e5244, .024);
  private roomColour = new T.Color();
  private shafts = sunShaft();
  private daylight = [windowLight('bars'), windowLight('sash'), windowLight('slats'), windowLight('door')];
  private afternoon = 0;
  private unfinished = 0;
  private altered = [false, false];
  private courtyard = new Set<T.MeshBasicMaterial>();
  private glowMap = glow();
  private halos: T.Sprite[] = [];
  private flameHome: T.Vector3[] = [];
  private activeFlame = -1;
  private air = dust();
  private paperOrigin = v3();
  private paperGrip: T.Object3D;
  private heldAmount = 0;
  private delivering = false;
  private heldRotation = new T.Quaternion();
  private raisedAngle = new T.Quaternion().setFromEuler(new T.Euler(1.04, -.12, -.20));
  private flatAngle = new T.Quaternion().setFromAxisAngle(up,.08);
  private heldPoint = v3();
  private pickupPoint = v3();
  private pickupAngle = new T.Euler();
  private pickupScale = 1;
  private artBox = new T.Box3();
  private recalcShadowsUntil = 0;
  private lastShadow = -10;

  // Only the locked outgoing view lives in a second full-size colour buffer.
  private outgoing = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
  private matte = new T.WebGLRenderTarget(1, 1, { type: T.UnsignedByteType, depthBuffer: false });
  private matteMaterial = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, fog: false, toneMapped: false });
  private black = new T.Color(0);
  private match: Match | null = null;
  private returnView: Shot | null = null;
  private leftStanding = false;

  constructor(readonly canvas: HTMLCanvasElement, readonly quality: RenderProfile = FULL_QUALITY) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: quality.antialias, alpha: false, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.info.autoReset = false;
    this.scene.environment = reflection();
    this.scene.environmentIntensity = .36;
    this.scene.fog = this.fog;
    this.scene.background = this.roomColour;
    this.world = buildWorld(this.scene);
    this.world.rooms[0].traverse(node => {
      if (node instanceof T.Mesh && node.material.name === 'Intramuros daylight') this.courtyard.add(node.material);
    });
    this.paperGrip = this.world.rooms[0].getObjectByName('left carrying hand')!.clone(true);
    this.paperGrip.name = 'Left hand holding folded paper';
    this.paperGrip.visible = false;
    this.world.rooms[0].add(this.shafts, this.letter.mesh, this.paperGrip);
    this.scene.add(this.hemi, this.broad, this.broad.target, this.edge, this.edge.target, this.source, this.air);
    this.edge.castShadow = true;
    this.edge.shadow.mapSize.set(quality.keyShadowSize, quality.keyShadowSize);
    this.edge.shadow.bias = -.00045;
    this.edge.shadow.normalBias = .014;
    this.edge.shadow.camera.near = .2;
    this.edge.shadow.camera.far = 17;
    this.source.castShadow = true;
    this.source.shadow.mapSize.set(quality.lampShadowSize, quality.lampShadowSize);
    this.source.shadow.bias = -.0012;
    this.source.shadow.normalBias = .015;
    this.source.shadow.camera.near = .08;
    this.source.shadow.camera.far = 7;

    this.scene.updateMatrixWorld(true);
    for (const { room, mesh } of this.world.flames) {
      this.flameHome.push(mesh.scale.clone());
      const halo = new T.Sprite(new T.SpriteMaterial({
        map: this.glowMap, transparent: true, depthWrite: false,
        blending: T.AdditiveBlending, color: 0xffd99f
      }));
      this.world.rooms[room].add(halo);
      halo.position.copy(this.world.rooms[room].worldToLocal(this.artBox.setFromObject(mesh).getCenter(v3())));
      halo.scale.setScalar(.43);
      this.halos.push(halo);
    }
    this.world.hub.forEach((root, i) => {
      for (const twin of [root, this.world.twins[i]]) twin.traverse(n => n.layers.enable(8 + i));
    });
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(this.roomPass);
    // The final pass writes to the canvas. Keep the live render in the same
    // composer buffer so that a locked room can be photographed once.
    this.pass.needsSwap = false;
    this.composer.addPass(this.pass);
    this.pass.uniforms.outgoing.value = this.outgoing.texture;
    this.pass.uniforms.silhouette.value = this.matte.texture;
    this.setRoom(0);
    this.resize();
  }

  resize() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
    const dpr = Math.min(devicePixelRatio, this.quality.maxPixelRatio, this.quality.maxRenderEdge / Math.max(w, h));
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    this.outgoing.setSize(Math.max(1, Math.floor(w * dpr)), Math.max(1, Math.floor(h * dpr)));
    this.matte.setSize(this.outgoing.width, this.outgoing.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.pass.uniforms.aspect.value = w / h;
    this.pass.uniforms.texel.value.set(1 / this.outgoing.width, 1 / this.outgoing.height);
    this.air.material.uniforms.resolution.value = h * dpr;
    if (this.match) {
      const m = this.match;
      const framing = measureLock(m.source, m.layer === 8, w / h);
      m.local = framing.local;
      m.contact.copy(framing.contact);
      if (m.captured && this.pass.uniforms.melt.value >= 0) this.capture(m);
    }
  }

  setRoom(room: number) {
    this.match = null;
    this.matchMix = 0;
    this.matchProgress = 0;
    this.roomPass.enabled = true;
    this.pass.uniforms.melt.value = -1;
    this.pass.uniforms.focus.value = 0;
    this.applyRoom(room);
  }

  setAfternoon(done: readonly boolean[], step: number, closed: boolean) {
    const numberDone = Number(!!done[0]) + Number(!!done[1]);
    const sealed = step >= 4 || (closed && step >= 3);
    const light = step >= 5 ? 5 : sealed ? 4 : step >= 2 ? 3 : numberDone;
    const remaining = done[0] ? 1 : 0;
    if (light === this.afternoon && remaining === this.unfinished) return;
    this.afternoon = light;
    this.unfinished = remaining;
    if (this.room === 0) this.applyRoom(0);
  }

  setMemoryLight(id: number, whatIf: boolean) {
    if (this.altered[id] === whatIf) return;
    this.altered[id] = whatIf;
    if (this.room === id + 1) this.applyRoom(this.room);
  }

  private fortLight() {
    const light = this.afternoon;
    // The sun's footprint moves on decisions. Project the window bars onto the
    // physical surfaces, including paper curls and the cylindrical stove.
    this.edge.position.set(-2.72, 3.14, -2.08);
    this.edge.target.position.set(.48, 1.00, .16);
    this.edge.angle = .32;
    if (light === 1) {
      this.world.hub[this.unfinished].getWorldPosition(this.edge.target.position);
      this.edge.angle = .133;
    } else if (light === 2) {
      this.world.paper.getWorldPosition(this.edge.target.position);
      this.edge.angle = .15;
    } else if (light === 3) {
      this.edge.target.position.copy(this.world.anchors.stove).y -= .13;
      this.edge.angle = .141;
    } else if (light === 4) {
      this.edge.position.copy(this.world.anchors.arch).add(tmpContact.set(0, -.05, .18));
      this.edge.target.position.copy(this.world.anchors.stove).y -= .14;
      this.edge.angle = .48;
    }
    this.edge.map = this.daylight[light === 4 ? 3 : 0];
    this.edge.color.setHex(light === 4 ? 0xffe3b1 : 0xffc17f);
    this.edge.penumbra = light === 4 ? .45 : .24;
    this.edge.intensity = light >= 5 ? 0 : light === 4 ? 105 : light === 1 ? 205 : 165;
    this.shafts.visible = light < 4;
    this.shafts.material.uniforms.target.value.copy(this.edge.target.position);
    this.shafts.material.uniforms.spread.value = light === 0 ? 2.1 : .74;
    this.hemi.color.setHex(0xd4dce1);
    this.hemi.groundColor.setHex(0x746b64);
    this.hemi.intensity = light >= 5 ? .22 : light === 4 ? .38 : .72;
    this.broad.position.copy(this.source.position).add(tmpContact.set(.08, light === 5 ? .63 : .32, .12));
    this.broad.target.position.set(.62, .99, light === 5 ? -.47 : .21);
    this.broad.color.setHex(0xffbd7d);
    this.broad.angle = light === 5 ? .75 : 1.13;
    this.broad.intensity = light === 5 ? 14 : 1.5;
    this.scene.environmentIntensity = light >= 5 ? .13 : .30;
    for (const view of this.courtyard) view.color.setHex(light === 5 ? 0x302d2a : light === 4 ? 0xb19c82 : 0xffe3ac);
  }

  private applyRoom(room: number) {
    this.room = room;
    const x = this.world.rooms[room].position.x;
    const mood = moods[room];
    this.world.rooms.forEach((root, i) => { root.visible = i === room; });
    this.roomColour.setHex(mood.bg);
    this.fog.color.copy(this.roomColour);
    this.fog.density = mood.fog;
    this.hemi.color.setHex(mood.sky);
    this.hemi.groundColor.setHex(mood.floor);
    this.hemi.intensity = mood.fill;
    this.broad.color.setHex(mood.key);
    this.edge.color.setHex(mood.rim);
    this.broad.position.set(x + (room === 0 ? 2.4 : 1.05), room === 0 ? 2.85 : 3.5, room === 0 ? .93 : 2.05);
    this.broad.target.position.set(x + .2, .93, -.14);
    this.broad.intensity = mood.keyPower;
    this.broad.angle = room === 0 ? 1.04 : .96;
    this.edge.position.set(x + (room === 0 ? -2.65 : -1.66), room === 0 ? 2.60 : 3.5, room === 0 ? -3.93 : -1.91);
    this.edge.target.position.set(x + (room === 0 ? -.95 : .1), room === 0 ? .07 : .96, room === 0 ? .54 : .08);
    this.edge.intensity = mood.sunPower;
    this.activeFlame = this.world.flames.findIndex(f => f.room === room);
    if (this.activeFlame >= 0) {
      this.halos[this.activeFlame].getWorldPosition(this.source.position);
      this.source.position.add(tmpContact.set(0, .07, .035));
    }
    this.source.intensity = this.activeFlame < 0 ? 0 : room === 0 ? this.afternoon === 5 ? .88 : 1.25 : 1.15;
    if (!room) this.fortLight();
    else {
      const berlin = room === 1;
      this.edge.map = this.daylight[room];
      this.edge.angle = .78;
      this.edge.penumbra = .46;
      this.edge.position.set(x + (berlin ? -1.7 : 1.70), 2.93, -1.65);
      this.edge.target.position.set(x, .92, .24);
      this.scene.environmentIntensity = .35;
      if (this.altered[room - 1]) {
        this.hemi.color.setHex(berlin ? 0xaabddb : 0xabbea8);
        this.edge.color.setHex(berlin ? 0xb3c7e1 : 0xb7d3b4);
        this.hemi.intensity *= berlin ? .51 : .85;
        this.broad.intensity *= berlin ? .44 : .77;
        this.edge.intensity *= berlin ? .28 : .43;
      }
    }
    this.air.position.x = x;
    this.pass.uniforms.tint.value.fromArray(mood.tint);
    this.cold = 0;
    this.renderer.shadowMap.needsUpdate = true;
  }

  async warmup() {
    this.world.rooms.forEach(r => { r.visible = true; });
    await this.renderer.compileAsync(this.scene, this.camera);
    const small = new T.WebGLRenderTarget(48, 32, { type: T.HalfFloatType });
    const cam = new T.PerspectiveCamera(52, 1.5, .04, 40);
    this.renderer.setRenderTarget(small);
    for (let room = 0; room < this.world.rooms.length; room++) {
      this.applyRoom(room);
      const x = this.world.rooms[room].position.x;
      cam.position.set(x, 2, 2.8);
      cam.lookAt(x, 1.06, 0);
      this.renderer.render(this.scene, cam);
    }
    this.applyRoom(0);
    this.scene.overrideMaterial = this.matteMaterial;
    cam.layers.set(8);
    cam.position.copy(this.world.anchors.seat);
    cam.lookAt(this.world.anchors.seatLook);
    this.renderer.render(this.scene, cam);
    this.scene.overrideMaterial = null;
    this.renderer.setRenderTarget(null);
    small.dispose();
    this.renderer.initRenderTarget(this.outgoing);
    this.renderer.initRenderTarget(this.matte);
    this.setRoom(0);
  }

  invalidateShadows() {
    this.renderer.shadowMap.needsUpdate = true;
    this.recalcShadowsUntil = performance.now() / 1000 + 1.3;
  }

  startMatch(id: number, entering: boolean, reducedMotion: boolean, standing = false) {
    this.paperGrip.visible = false;
    const home = this.world.hub[id], twin = this.world.twins[id];
    const trigger = entering ? home : twin, destination = entering ? twin : home;
    const fromRoom = entering ? 0 : id + 1, toRoom = entering ? id + 1 : 0;
    const start = { eye: this.camera.position.clone(), rotation: this.camera.quaternion.clone(), fov: this.camera.fov };
    if (entering) {
      this.returnView = start;
      this.leftStanding = standing;
    }
    const { local, contact } = measureLock(trigger, id === 0, this.camera.aspect);
    const locked = { eye: v3(), rotation: new T.Quaternion(), fov: local.fov };
    const arrival = { eye: v3(), rotation: new T.Quaternion(), fov: local.fov };
    inWorld(local, trigger, locked);
    inWorld(local, destination, arrival);
    let wide: Shot;
    if (entering) {
      const eye = v3(), at = v3();
      memoryView(this.world.rooms[toRoom].position.x, eye, at, standing);
      wide = framed(eye, at, standing ? 54 : fittedFov(40, this.camera.aspect, 1.38));
    } else {
      const a = this.world.anchors;
      if (this.returnView && this.leftStanding === standing) wide = this.returnView;
      else {
        const eye = a.seat.clone();
        if (standing) eye.y = 1.65;
        wide = framed(eye, a.seatLook, standing ? 54 : fittedFov(48, this.camera.aspect, 1.49));
      }
    }
    this.match = { fromRoom, toRoom, source: trigger, target: destination, local, contact, start, locked, arrival, wide,
      reduced: reducedMotion, captured: false, layer: 8 + id };
    this.matchProgress = 0;
    this.matchMix = 0;
    this.pass.uniforms.melt.value = -1;
    this.pass.uniforms.focus.value = 0;
    this.pass.uniforms.relight.value = 0;
    this.pass.uniforms.reduced.value = reducedMotion;
  }

  private pose(a: Shot, b: Shot, k: number) {
    this.camera.position.lerpVectors(a.eye, b.eye, k);
    this.camera.quaternion.slerpQuaternions(a.rotation, b.rotation, k);
    const fov = T.MathUtils.lerp(a.fov, b.fov, k);
    if (this.camera.fov !== fov) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.updateMatrixWorld(true);
  }

  private capture(m: Match) {
    if (this.room !== m.fromRoom) this.applyRoom(m.fromRoom);
    inWorld(m.local, m.source, m.locked);
    inWorld(m.local, m.target, m.arrival);
    this.pose(m.locked, m.locked, 1);
    const anchor = m.contact.clone().applyMatrix4(m.source.matrixWorld).project(this.camera);
    this.pass.uniforms.anchor.value.set(.5 + anchor.x * .5, .5 + anchor.y * .5);
    this.pass.uniforms.sourceTint.value.copy(this.pass.uniforms.tint.value);

    const oldTarget = this.renderer.getRenderTarget();
    const oldLayers = this.camera.layers.mask;
    this.renderer.setRenderTarget(this.outgoing);
    this.renderer.render(this.scene, this.camera);
    this.camera.layers.set(m.layer);
    this.scene.overrideMaterial = this.matteMaterial;
    this.scene.background = this.black;
    this.renderer.setRenderTarget(this.matte);
    this.renderer.render(this.scene, this.camera);
    this.scene.background = this.roomColour;
    this.scene.overrideMaterial = null;
    this.camera.layers.mask = oldLayers;
    this.applyRoom(m.toRoom);
    this.pose(m.arrival, m.arrival, 1);
    this.renderer.setRenderTarget(this.composer.readBuffer);
    this.renderer.render(this.scene, this.camera);
    this.renderer.setRenderTarget(oldTarget);
    this.roomPass.enabled = false;
    m.captured = true;
  }

  updateMatch(elapsed: number) {
    const m = this.match;
    if (!m) return true;
    const lockTime = 1.2, meltStart = 2;
    const meltEnd = m.toRoom ? 3.6 : 3.2;
    const releaseStart = meltEnd + .3;
    const end = releaseStart + .9;
    this.matchProgress = clamp(elapsed / end, 0, 1);
    if (elapsed < lockTime) {
      inWorld(m.local, m.source, m.locked);
      this.pose(m.start, m.locked, m.reduced ? 0 : T.MathUtils.smootherstep(elapsed, 0, lockTime));
      return false;
    }
    if (!m.captured) this.capture(m);
    this.matchMix = clamp((elapsed - meltStart) / (meltEnd - meltStart), 0, 1);
    this.pass.uniforms.relight.value = smoothstep(this.matchMix, 0, 1);
    this.pass.uniforms.focus.value = m.reduced ? 0 : smoothstep(elapsed, lockTime, 1.5) * (1 - smoothstep(elapsed, releaseStart, end));
    if (elapsed < releaseStart) {
      this.pass.uniforms.melt.value = this.matchMix;
      return false;
    }
    this.pass.uniforms.melt.value = -1;
    this.roomPass.enabled = true;
    const k = m.reduced ? 1 : T.MathUtils.smootherstep(elapsed, releaseStart, end);
    this.pose(m.arrival, m.wide, k);
    const contact = tmpContact.copy(m.contact).applyMatrix4(m.target.matrixWorld).project(this.camera);
    this.pass.uniforms.anchor.value.set(.5 + contact.x * .5, .5 + contact.y * .5);
    if (elapsed < end) return false;
    this.match = null;
    return true;
  }

  fold(progress: number) {
    const sheet = this.letter.mesh;
    sheet.visible = true;
    this.world.paper.visible = false;
    this.artBox.setFromObject(this.world.paper).getCenter(sheet.position);
    sheet.position.y += 0.022;
    this.paperOrigin.copy(sheet.position);
    sheet.rotation.set(0, 0.08, 0);
    sheet.scale.setScalar(1);
    this.letter.bend(progress);
    this.heldAmount = smoothstep(progress, .76, 1);
    this.delivering = false;
  }

  private handOnPaper() {
    const sheet = this.letter.mesh;
    this.paperGrip.visible = sheet.visible;
    this.paperGrip.quaternion.copy(sheet.quaternion);
    this.paperGrip.scale.copy(sheet.scale);
    this.paperGrip.position.copy(sheet.position).add(tmpContact.set(-.007,-.05,.11)
      .multiplyScalar(sheet.scale.x).applyQuaternion(sheet.quaternion));
  }

  private carryFold() {
    const sheet = this.letter.mesh;
    if (this.room || this.match || !sheet.visible) {
      this.paperGrip.visible = false;
      return;
    }
    if (this.delivering) { this.handOnPaper(); return; }
    if (!this.heldAmount) { this.paperGrip.visible = false; return; }
    const halfHeight = .68 * Math.tan(T.MathUtils.degToRad(this.camera.fov / 2));
    const halfWidth = halfHeight * this.camera.aspect;
    const scale = Math.min(.72, 2.3 * halfWidth);
    this.heldPoint.set(-halfWidth*.56, -halfHeight*.64, -.68)
      .applyQuaternion(this.camera.quaternion).add(this.camera.position);
    this.heldRotation.copy(this.camera.quaternion).multiply(this.raisedAngle);
    this.heldPoint.add(tmpContact.set(.084,0,-.121).multiplyScalar(scale).applyQuaternion(this.heldRotation));
    sheet.position.lerpVectors(this.paperOrigin,this.heldPoint,this.heldAmount);
    sheet.quaternion.slerpQuaternions(this.flatAngle,this.heldRotation,this.heldAmount);
    sheet.scale.setScalar(T.MathUtils.lerp(1,scale,this.heldAmount));
    this.handOnPaper();
  }

  bringLetter(t: number) {
    this.heldAmount = 0;
    this.delivering = true;
    const k = smoothstep(t, 0, 1),
      sheet = this.letter.mesh,
      s = this.world.anchors.stove;
    sheet.position.copy(this.paperOrigin).lerp(tmpContact.set(s.x - 0.19, s.y - 0.195, s.z + 0.16), k);
    sheet.position.y += 0.085 * Math.sin(Math.PI * k);
    sheet.scale.setScalar(1 - 0.27 * k);
    sheet.rotation.set(0.025 * k, 0.08 - 0.63 * k, -0.024 * k);
  }

  pickUpLetter() {
    this.heldAmount = 0;
    this.delivering = true;
    this.pickupPoint.copy(this.letter.mesh.position);
    this.pickupAngle.copy(this.letter.mesh.rotation);
    this.pickupScale = this.letter.mesh.scale.x;
  }

  tuck(t: number) {
    const k = smoothstep(t, 0, 1),
      sheet = this.letter.mesh,
      s = this.world.anchors.stove;
    sheet.visible = t < 0.98;
    this.delivering = sheet.visible;
    sheet.position.copy(this.pickupPoint).lerp(tmpContact.set(s.x + 0.06, s.y - 0.12, s.z - 0.08), k);
    sheet.position.y += 0.36 * Math.sin(Math.PI * k);
    sheet.scale.setScalar(T.MathUtils.lerp(this.pickupScale, 0.73, k));
    sheet.rotation.set(
      T.MathUtils.lerp(this.pickupAngle.x, 0.76, k),
      T.MathUtils.lerp(this.pickupAngle.y, 0.21, k),
      T.MathUtils.lerp(this.pickupAngle.z, -0.05, k)
    );
  }

  draw(time: number) {
    this.carryFold();
    this.pass.uniforms.cold.value = clamp(this.cold, 0, 1);
    this.air.material.uniforms.clock.value = time;
    if (this.activeFlame >= 0) {
      const flicker = 1 + .030 * Math.sin(9.3 * time) + .018 * Math.sin(19.1 * time + .53);
      const flame = this.world.flames[this.activeFlame].mesh;
      const rest = this.flameHome[this.activeFlame];
      flame.scale.set(rest.x / flicker, rest.y * flicker, rest.z);
      this.source.intensity = (this.room === 0 ? this.afternoon === 5 ? .88 : 1.25 : 1.15) * flicker;
      this.halos[this.activeFlame].material.opacity = .52 * flicker;
    }
    const now = performance.now() / 1000;
    if (now < this.recalcShadowsUntil && now - this.lastShadow > this.quality.shadowRefreshSeconds) {
      this.renderer.shadowMap.needsUpdate = true;
      this.lastShadow = now;
    }
    this.renderer.info.reset();
    this.composer.render();
  }
}

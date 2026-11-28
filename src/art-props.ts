import * as T from 'three';
import {
  bake,
  block,
  face,
  group,
  lathe,
  loop,
  mesh,
  oval,
  rod,
  surfaceGeometry,
  tube,
} from './art-geometry';
import { canvas, mat, seeded, texture, type Role } from './art-materials';
import { featherMaterial, print, type Print } from './art-print';

const PI = Math.PI;
const paints = new Map<string, T.MeshStandardMaterial>();
function paint(color: string, metalness = 0) {
  if (!paints.has(color))
    paints.set(
      color,
      new T.MeshStandardMaterial({
        map: mat('paper').map,
        color,
        metalness,
        roughness: 0.64,
        bumpMap: mat('paper').bumpMap,
        bumpScale: 0.001,
      })
    );
  return paints.get(color)!;
}

export function sheet(
  parent: T.Object3D,
  kind: Print,
  w: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
  curl = 0.012
) {
  const geo = surfaceGeometry(22, 22, (u, v) => {
    const seedX = Math.sin(v * 57.3) + 0.37 * Math.sin(v * 132 + 2.2);
    const seedZ = Math.sin(u * 82.1 + 0.6) + 0.64 * Math.sin(u * 163 + 0.8);
    const xx = (u - 0.5) * w + (u === 0 || u === 1 ? seedX * 0.0028 : 0);
    const zz = (v - 0.5) * d + (v === 0 || v === 1 ? seedZ * 0.0031 : 0);
    const fold = Math.max(0, u * 1.27 + (1 - v) * 0.74 - 1.56) * 2.7;
    return [xx, curl * (Math.pow(fold, 2) + 0.12 * (1 + Math.sin(u * 4.9 + v * 4.6)) + 0.18 * u * u), zz];
  });
  const object = mesh(parent, geo, print(kind), x, y, z);
  object.castShadow = false;
  return object;
}

export function pageStack(
  parent: T.Object3D,
  w: number,
  d: number,
  x = 0,
  y = 0,
  z = 0,
  kind: Print = 'blank',
  height = 0.035
) {
  const root = group(parent, x, y, z);
  block(root, w * 0.996, height, d * 0.995, paperEdge(), 0, height / 2, 0, 0.003);
  sheet(root, kind, w, d, 0, height + 0.002, 0, 0.017);
  return root;
}

let pageEdges: T.MeshStandardMaterial;
function paperEdge() {
  if (!pageEdges) {
    const c = canvas(256, 96),
      rand = seeded(71);
    c.fillStyle = '#cfb88e';
    c.fillRect(0, 0, 256, 96);
    for (let i = 0; i < 39; i++) {
      const y = rand() * 96;
      c.strokeStyle = i % 3 === 0 ? 'rgba(246,228,188,.71)' : 'rgba(94,74,47,.46)';
      c.lineWidth = 0.65 + rand() * 0.6;
      c.beginPath();
      c.moveTo(0, y);
      c.quadraticCurveTo(115, y + rand() * 1.5, 256, y + rand() * 0.8);
      c.stroke();
    }
    pageEdges = new T.MeshStandardMaterial({ map: texture(c.canvas), roughness: 0.96 });
  }
  return pageEdges;
}

function spineVolume(parent: T.Object3D, w: number, d: number, h: number, name: Role = 'green') {
  const leather = mat(name);
  block(parent, w, h * 0.72, d, mat('paper'), 0, h * 0.49, 0, 0.009);
  block(parent, w * 1.015, h * 0.14, d * 1.024, leather, 0, h * 0.09, 0, 0.01);
  block(parent, w * 1.015, h * 0.14, d * 1.024, leather, 0, h * 0.91, 0, 0.01);
  const spine = oval(parent, h * 0.52, h * 0.52, d * 0.511, leather, -w * 0.493, h * 0.5, 0);
  // The rounded spine has square fore-edges and four raised sewing stations.
  spine.scale.x = h * 0.44;
  block(parent, h * 0.46, h * 0.98, d * 1.02, leather, -w * 0.49, h * 0.51, 0, 0.012);
  for (const mark of [-0.42, -0.25, 0.24, 0.41]) {
    block(parent, h * 0.53, h * 1.01, 0.01, mat('gilt'), -w * 0.49, h * 0.51, d * mark, 0.002);
  }
}
export function book(parent: T.Object3D, w = 0.52, d = 0.66, h = 0.09, role: Role = 'green', cover = true) {
  const root = group(parent);
  spineVolume(root, w, d, h, role);
  if (cover) face(root, w * 0.91, d * 0.91, print('fables'), w * 0.013, h * 0.989, 0);
  return root;
}
function bookLeaf(parent: T.Object3D, side: number, printPage: boolean) {
  // Remap halves of one illustrated spread, then camber them toward the gutter.
  const geo = surfaceGeometry(34, 14, (u, v) => {
    const along = side < 0 ? 1 - u : u;
    const x = (side < 0 ? u - 1 : u) * 0.48;
    const crown = Math.sin(along * PI) * 0.039;
    const leading = 0.008 * Math.sin(v * 32 + along) * along ** 15;
    return [x, 0.064 + (1 - along) * 0.025 + crown + leading, (v - 0.5) * 0.605];
  });
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + (side < 0 ? 0 : 1)) * 0.5);
  return mesh(parent, geo, printPage ? print('fable-open') : mat('paper'));
}
export function openFable(parent: T.Object3D) {
  const root = group(parent);
  for (const side of [-1, 1]) {
    block(root, 0.488, 0.021, 0.637, mat('green'), side * 0.247, 0.012, 0, 0.009);
    block(root, 0.477, 0.039, 0.604, mat('paper'), side * 0.24, 0.041, 0, 0.006);
  }
  bookLeaf(root, -1, true);
  const action = group(root);
  action.name = 'action';
  bookLeaf(action, 1, true);
  const bookmark = block(root, 0.027, 0.003, 0.22, mat('oxblood'), 0.1, 0.026, 0.285);
  bookmark.rotation.y = -0.08;
  return root;
}

export function inkBottle(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const root = group(parent, x, y, z);
  const ink = paint('#29453c', 0.3);
  const square = lathe(
    root,
    [
      [0.054, 0],
      [0.08, 0.009],
      [0.093, 0.023],
      [0.094, 0.116],
      [0.078, 0.139],
      [0.052, 0.145],
      [0.047, 0.172],
      [0.054, 0.176],
      [0.053, 0.189],
      [0.037, 0.191],
      [0.034, 0.172],
    ],
    ink,
    0,
    0,
    0,
    8
  );
  square.rotation.y = PI / 8;
  loop(root, 0.049, 0.003, mat('pewter'), 0, 0.179, 0);
  const label = mesh(root, new T.PlaneGeometry(0.103, 0.063), print('ink'), 0, 0.085, 0.088);
  label.castShadow = false;
  bake(root);
  return root;
}

export function quill(parent: T.Object3D, size = 1) {
  const root = group(parent);
  const random = seeded(82),
    nicks = new Array(77).fill(0).map(() => random());
  const geo = surfaceGeometry(8, 75, (u, v) => {
    const envelope = Math.pow(Math.sin(PI * v), 0.67) * (0.76 + 0.3 * v);
    const nick = nicks[Math.round(v * 75)] > 0.82 ? 0.67 : 1;
    const edginess = (Math.abs(u - 0.5) * 2) ** 4;
    const width = (u < 0.5 ? 0.188 : 0.157) * envelope * (1 - edginess * (1 - nick));
    const shaft = 0.055 * Math.sin(v * 2.7) + v * v * 0.08;
    return [
      shaft + (u - 0.5) * width,
      0.18 + v * 0.43 + 0.045 * Math.abs(u - 0.5) * envelope,
      -0.105 * v * v + 0.035 * Math.sin(u * PI) * envelope + (u - 0.5) * 0.043,
    ];
  });
  mesh(root, geo, featherMaterial());
  tube(
    root,
    [
      [0, 0, 0],
      [-0.006, 0.12, 0],
      [0.018, 0.26, -0.005],
      [0.063, 0.4, -0.025],
      [0.102, 0.49, -0.051],
      [0.105, 0.609, -0.105],
    ],
    0.0036,
    mat('linen'),
    21
  );
  rod(root, [0, 0.011, 0], [-0.006, 0.15, 0], 0.005, mat('linen'), 8, 0.01);
  rod(root, [0, 0, 0], [0, 0.03, 0], 0.006, mat('iron'), 6, 0.0005);
  root.scale.setScalar(size);
  return root;
}
export function manuscript(parent: T.Object3D) {
  const root = group(parent);
  const under = book(root, 0.48, 0.56, 0.054, 'oxblood', false);
  under.position.set(0.045, 0.002, 0.02);
  under.rotation.y = 0.2;
  const stack = pageStack(root, 0.42, 0.53, 0.042, 0.061, 0.014, 'noli', 0.028);
  stack.rotation.y = 0.11;
  inkBottle(root, -0.22, 0, -0.143);
  const pen = quill(root, 1.07);
  pen.position.set(-0.222, 0.162, -0.145);
  pen.rotation.z = -0.33;
  pen.rotation.x = -0.075;
  return root;
}

function pencil(parent: T.Object3D) {
  const root = group(parent);
  rod(root, [-0.19, 0, 0], [0.18, 0, 0], 0.013, paint('#b53526'), 6);
  rod(root, [0.18, 0, 0], [0.223, 0, 0], 0.0028, mat('teak'), 6, 0.013);
  rod(root, [0.218, 0, 0], [0.233, 0, 0], 0.0006, paint('#843424'), 6, 0.0048);
  rod(root, [-0.197, 0, 0], [-0.18, 0, 0], 0.013, paint('#79402a'), 6);
  return root;
}
export function cutPages(parent: T.Object3D) {
  const root = group(parent);
  const folio = book(root, 0.65, 0.73, 0.048, 'oxblood', false);
  folio.rotation.y = 0.075;
  const draft = pageStack(root, 0.57, 0.68, -0.017, 0.055, -0.005, 'salome', 0.05);
  draft.rotation.y = -0.09;
  const action = group(root, 0.065, 0.119, 0.041);
  action.name = 'action';
  action.rotation.y = -0.61;
  pencil(action);
  return root;
}

export function slate(parent: T.Object3D, propped = false) {
  const root = group(parent);
  const frame = group(root, 0, propped ? 0.052 : 0.033, propped ? 0.126 : 0);
  frame.rotation.x = propped ? 0.91 : 0.062;
  // Pivot about the lower lip so a leaning slate touches its surface.
  const board = group(frame, 0, 0, propped ? -0.227 : 0);
  const w = propped ? 0.58 : 0.76,
    d = propped ? 0.43 : 0.55;
  block(board, w, 0.041, d, mat('ebony'), 0, 0, 0, 0.014);
  const iw = w - 0.08,
    id = d - 0.075;
  face(board, iw, id, print('slate'), 0, 0.0215, 0);
  for (const side of [-1, 1]) {
    block(board, w, 0.043, 0.032, mat('teak'), 0, 0.023, side * (d / 2 - 0.018), 0.008);
    block(board, 0.036, 0.043, d - 0.063, mat('teak'), side * (w / 2 - 0.021), 0.023, 0, 0.008);
    for (const z of [-1, 1])
      oval(board, 0.006, 0.002, 0.006, mat('brass'), side * (w / 2 - 0.022), 0.047, z * (d / 2 - 0.02));
  }
  const action = group(root, propped ? 0.12 : 0.03, propped ? 0.029 : 0.07, propped ? 0.19 : 0.173);
  action.name = 'action';
  for (const [cx, cz, ang, len] of [
    [-0.047, 0, -0.18, 0.25],
    [0.09, 0.035, 0.3, 0.123],
  ]) {
    const chalk = group(action, cx, 0.001, cz);
    chalk.rotation.y = ang;
    rod(chalk, [-len / 2, 0, 0], [len / 2, 0, 0], 0.012, mat('linen'), 9, 0.0137);
  }
  if (propped) {
    const stop = block(root, w * 0.66, 0.047, 0.075, mat('walnut'), 0, 0.025, 0.166, 0.008);
    stop.rotation.y = 0.017;
  }
  return root;
}

export function letter(parent: T.Object3D, address: 'letter' | 'family-seal' | 'public-seal' = 'letter') {
  const root = group(parent);
  const back = pageStack(root, 0.41, 0.272, 0, 0, 0.005, 'blank', 0.017);
  back.rotation.y = -0.09;
  sheet(root, address, 0.422, 0.28, 0, 0.023, 0, 0.008);
  const wax = lathe(
    root,
    [
      [0.001, 0],
      [0.048, 0.002],
      [0.046, 0.011],
      [0.041, 0.015],
      [0.036, 0.018],
      [0.001, 0.018],
    ],
    mat('oxblood'),
    0.012,
    0.023,
    0.044,
    22
  );
  wax.scale.z = 0.81;
  loop(root, 0.03, 0.0023, paint('#9b5d43'), 0.012, 0.0415, 0.044).scale.z = 0.8;
  const c = canvas(96);
  c.clearRect(0, 0, 96, 96);
  c.font = 'italic 53px Georgia';
  c.textAlign = 'center';
  c.fillStyle = '#c18c68';
  c.fillText('R', 48, 65);
  const seal = new T.MeshBasicMaterial({ map: texture(c.canvas), transparent: true, depthWrite: false });
  face(root, 0.037, 0.037, seal, 0.012, 0.0426, 0.044);
  return root;
}

export function dipPen(parent: T.Object3D) {
  const root = group(parent);
  const axis: number[][] = [
    [-0.2, 0, 0],
    [-0.177, 0, 0],
    [-0.095, 0, 0],
    [0.08, 0, 0],
    [0.155, 0, 0],
    [0.18, 0, 0],
    [0.223, 0, 0],
  ];
  const radius = [0.002, 0.011, 0.014, 0.009, 0.012, 0.01, 0.0007];
  for (let i = 0; i < axis.length - 1; i++)
    rod(
      root,
      axis[i],
      axis[i + 1],
      radius[i + 1],
      i === 5 ? mat('pewter') : i === 4 ? mat('brass') : mat('ebony'),
      12,
      radius[i]
    );
  rod(root, [0.185, 0.009, 0], [0.22, 0.002, 0], 0.0009, mat('iron'), 5);
  const nib = oval(root, 0.021, 0.0022, 0.009, mat('pewter'), 0.19, 0.002, 0);
  nib.rotation.z = -0.03;
  return root;
}
export function farewell(parent: T.Object3D) {
  const root = group(parent);
  const envelope = letter(root);
  envelope.position.set(0.012, 0.003, -0.07);
  envelope.scale.setScalar(1.16);
  envelope.rotation.y = 0.13;
  const note = pageStack(root, 0.6, 0.39, -0.045, 0.045, 0.06, 'note', 0.008);
  note.rotation.y = -0.12;
  const action = group(root, 0.045, 0.068, 0.155);
  action.rotation.y = -0.3;
  action.name = 'action';
  dipPen(action);
  inkBottle(root, -0.25, 0.001, -0.21);
  return root;
}

export function compass(parent: T.Object3D) {
  const root = group(parent),
    brass = mat('brass'),
    gilt = mat('gilt');
  const chart = pageStack(root, 0.58, 0.62, -0.03, 0, -0.012, 'escape', 0.018);
  chart.rotation.y = 0.1;
  const caseBody = group(root, -0.035, 0.032, 0.047);
  lathe(
    caseBody,
    [
      [0, 0],
      [0.182, 0],
      [0.204, 0.017],
      [0.203, 0.057],
      [0.209, 0.075],
      [0.2, 0.084],
      [0.182, 0.084],
      [0.178, 0.063],
    ],
    brass
  );
  loop(caseBody, 0.194, 0.007, gilt, 0, 0.081, 0);
  const dial = mesh(caseBody, new T.CircleGeometry(0.179, 64), print('compass'), 0, 0.069, 0);
  dial.rotation.x = -PI / 2;
  const action = group(caseBody, 0, 0.079, 0);
  action.name = 'action';
  action.rotation.y = 0.68;
  for (const dir of [-1, 1]) {
    const geo = surfaceGeometry(1, 7, (u, v) => [
      (u - 0.5) * 0.032 * (1 - v),
      0.005 + (1 - Math.abs(u - 0.5) * 2) * 0.003,
      dir * v * 0.142,
    ]);
    const m = dir < 0 ? paint('#994635') : mat('pewter');
    m.side = T.DoubleSide;
    mesh(action, geo, m);
  }
  oval(action, 0.012, 0.01, 0.012, gilt, 0, 0.007, 0);
  const lid = group(caseBody, 0, 0.06, -0.195);
  lid.rotation.x = 1.12;
  const lidDisk = lathe(
    lid,
    [
      [0, 0],
      [0.186, 0.002],
      [0.2, 0.008],
      [0.204, 0.017],
      [0.197, 0.022],
      [0.183, 0.022],
      [0.163, 0.014],
      [0.001, 0.013],
    ],
    brass,
    0,
    0,
    -0.193
  );
  lidDisk.scale.set(1, 1, 1);
  loop(lid, 0.161, 0.0035, gilt, 0, 0.018, -0.193);
  loop(lid, 0.14, 0.002, mat('ebony'), 0, 0.017, -0.193);
  loop(caseBody, 0.051, 0.008, brass, 0.0, 0.032, 0.24);
  rod(caseBody, [-0.061, 0.058, -0.193], [0.061, 0.058, -0.193], 0.016, mat('gilt'), 14);
  return root;
}

// The flame sits millimeters from the glass. A direct inverse-square light
// there saturates even a transparent physical surface; keep the silhouette
// and the long soft room reflections in a thin-sheet Fresnel shader instead.
const glass = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  vertexShader: `varying vec3 N;varying vec3 V;varying float h;
    void main(){vec4 mv=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=-mv.xyz;h=position.y;
    gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `varying vec3 N;varying vec3 V;varying float h;
    void main(){vec3 n=normalize(N);vec3 v=normalize(V);float rim=pow(1.-abs(dot(n,v)),1.75);
      float strip=pow(max(dot(reflect(-v,n),normalize(vec3(-.45,.29,.85))),0.),28.);
      float smoke=smoothstep(.49,.68,h);float a=.022+rim*.37+strip*.13+smoke*.028;
      vec3 reflection=mix(vec3(.13,.14,.13),vec3(.87,.81,.65),min(1.,rim*.92+strip*.46));
      gl_FragColor=vec4(reflection,a);}`,
});
glass.name = 'Wavy lamp chimney';
const glassGlint = new T.MeshBasicMaterial({
  color: 0xe7ddb3,
  transparent: true,
  opacity: 0.3,
  depthWrite: false,
});
const fireOuter = new T.MeshBasicMaterial({ color: new T.Color(2.6, 0.58, 0.066), toneMapped: false });
const fireCore = new T.MeshBasicMaterial({ color: new T.Color(3.1, 2.07, 0.71), toneMapped: false });
let flameHalo: T.SpriteMaterial;
export function flame(parent: T.Object3D, x: number, y: number, z: number) {
  const root = group(parent, x, y, z);
  root.name = 'flame';
  const main = lathe(
    root,
    [
      [0.002, 0],
      [0.016, 0.013],
      [0.022, 0.028],
      [0.016, 0.054],
      [0.011, 0.079],
      [0.003, 0.115],
      [0, 0.123],
    ],
    fireOuter,
    0,
    0,
    0,
    16
  );
  const pos = main.geometry.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i);
    pos.setX(i, pos.getX(i) + h * h * 0.54);
  }
  lathe(
    root,
    [
      [0, 0.002],
      [0.011, 0.008],
      [0.012, 0.02],
      [0.007, 0.039],
      [0, 0.062],
    ],
    fireCore,
    0,
    0,
    0.011,
    14
  );
  if (!flameHalo) {
    const c = canvas(96),
      grad = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    grad.addColorStop(0, 'rgba(255,222,143,.86)');
    grad.addColorStop(0.12, 'rgba(255,184,81,.52)');
    grad.addColorStop(0.38, 'rgba(248,138,42,.18)');
    grad.addColorStop(1, 'rgba(248,105,32,0)');
    c.fillStyle = grad;
    c.fillRect(0, 0, 96, 96);
    flameHalo = new T.SpriteMaterial({
      map: texture(c.canvas),
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    });
  }
  const halo = new T.Sprite(flameHalo);
  halo.scale.set(0.34, 0.43, 1);
  halo.position.y = 0.051;
  root.add(halo);
  return root;
}

export function readingLamp(parent: T.Object3D, calamba: boolean) {
  const root = group(parent),
    brass = mat('brass'),
    gilt = mat('gilt');
  if (calamba) {
    // Coconut oil in the open reservoir of a household lamp, as in Rizal's
    // recollection. The projecting wick rest and ring foot are visible in profile.
    const glaze = paint('#7e5132', 0.12);
    lathe(
      root,
      [
        [0, 0.002],
        [0.117, 0.002],
        [0.139, 0.012],
        [0.142, 0.023],
        [0.118, 0.034],
        [0.078, 0.052],
        [0.067, 0.081],
        [0.084, 0.098],
        [0.121, 0.113],
        [0.173, 0.142],
        [0.206, 0.174],
        [0.214, 0.192],
        [0.213, 0.209],
        [0.205, 0.218],
        [0.197, 0.207],
        [0.193, 0.192],
        [0.158, 0.16],
        [0.106, 0.139],
        [0.052, 0.129],
        [0.002, 0.128],
      ],
      glaze,
      0,
      0,
      0,
      44
    );
    loop(root, 0.137, 0.0038, brass, 0, 0.021, 0);
    loop(root, 0.21, 0.0037, gilt, 0, 0.205, 0);
    const oil = new T.MeshPhysicalMaterial({
      color: 0x625426,
      roughness: 0.23,
      metalness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.2,
    });
    const surface = mesh(root, new T.CircleGeometry(0.197, 50), oil, 0, 0.202, 0);
    surface.rotation.x = -PI / 2;
    for (const r of [0.025, 0.047]) loop(root, r, 0.0014, mat('brass'), -0.072, 0.204, 0.038).scale.z = 0.72;
    const float = lathe(
      root,
      [
        [0.001, 0.001],
        [0.041, 0.001],
        [0.045, 0.004],
        [0.04, 0.008],
        [0.01, 0.011],
        [0.001, 0.011],
      ],
      brass,
      -0.072,
      0.202,
      0.038
    );
    float.scale.z = 0.83;
    tube(
      root,
      [
        [-0.071, 0.206, 0.038],
        [-0.065, 0.22, 0.037],
        [-0.058, 0.238, 0.035],
      ],
      0.007,
      mat('linen'),
      6
    );
    oval(root, 0.006, 0.009, 0.008, mat('ebony'), -0.059, 0.237, 0.035);
    const fire = flame(root, -0.059, 0.237, 0.035);
    fire.scale.setScalar(0.85);
    root.traverse((n) => (n.castShadow = false));
    return { root, fire };
  }
  // A modest chamber lamp with the wick exposed above its perforated burner.
  // A folded leaf can actually touch the flame here.
  const enamel = paint('#405859', 0.34);
  lathe(
    root,
    [
      [0, 0],
      [0.127, 0],
      [0.17, 0.008],
      [0.181, 0.018],
      [0.181, 0.032],
      [0.169, 0.043],
      [0.135, 0.047],
      [0.096, 0.061],
      [0.09, 0.076],
      [0.111, 0.085],
      [0.128, 0.099],
      [0.138, 0.128],
      [0.133, 0.164],
      [0.116, 0.185],
      [0.078, 0.203],
      [0.058, 0.206],
    ],
    enamel
  );
  loop(root, 0.177, 0.004, brass, 0, 0.03, 0);
  loop(root, 0.13, 0.003, mat('pewter'), 0, 0.154, 0);
  tube(
    root,
    [
      [-0.114, 0.106, -0.009],
      [-0.175, 0.142, -0.013],
      [-0.219, 0.153, -0.018],
      [-0.248, 0.124, -0.019],
      [-0.246, 0.083, -0.022],
      [-0.21, 0.056, -0.022],
      [-0.157, 0.044, -0.015],
    ],
    0.013,
    enamel,
    24
  );
  lathe(
    root,
    [
      [0.062, 0.191],
      [0.073, 0.197],
      [0.073, 0.211],
      [0.062, 0.216],
      [0.061, 0.226],
      [0.073, 0.231],
      [0.07, 0.242],
      [0.048, 0.252],
      [0.027, 0.262],
      [0.021, 0.267],
    ],
    brass,
    0,
    0,
    0,
    36
  );
  loop(root, 0.071, 0.0025, gilt, 0, 0.235, 0);
  for (let i = 0; i < 18; i++) {
    const a = (i * PI) / 9;
    const slit = oval(
      root,
      0.0044,
      0.008,
      0.0021,
      mat('iron'),
      0.063 * Math.sin(a),
      0.24,
      0.063 * Math.cos(a)
    );
    slit.rotation.y = a;
  }
  rod(root, [0.044, 0.219, 0.004], [0.096, 0.219, 0.004], 0.0045, brass, 9);
  const turn = loop(root, 0.015, 0.003, mat('pewter'), 0.099, 0.219, 0.004);
  turn.rotation.set(0, PI / 2, 0);
  block(root, 0.028, 0.014, 0.013, mat('ebony'), 0, 0.267, 0, 0.003);
  const fire = flame(root, 0, 0.272, 0);
  fire.scale.set(1.06, 1.18, 1.06);
  root.traverse((n) => (n.castShadow = false));
  return { root, fire };
}

export function oilLamp(parent: T.Object3D) {
  const root = group(parent),
    brass = mat('brass'),
    gilt = mat('gilt');
  lathe(
    root,
    [
      [0, 0],
      [0.132, 0],
      [0.149, 0.009],
      [0.152, 0.019],
      [0.148, 0.027],
      [0.113, 0.032],
      [0.103, 0.045],
      [0.068, 0.058],
      [0.052, 0.081],
      [0.052, 0.103],
      [0.073, 0.117],
      [0.09, 0.129],
      [0.132, 0.145],
      [0.151, 0.173],
      [0.149, 0.193],
      [0.137, 0.218],
      [0.11, 0.239],
      [0.063, 0.249],
      [0.057, 0.264],
      [0.07, 0.271],
      [0.069, 0.283],
      [0.048, 0.288],
      [0.043, 0.3],
    ],
    brass
  );
  for (const [r, y, t] of [
    [0.148, 0.02, 0.003],
    [0.108, 0.041, 0.003],
    [0.06, 0.084, 0.003],
    [0.147, 0.172, 0.003],
    [0.14, 0.205, 0.003],
    [0.066, 0.274, 0.004],
  ]) {
    loop(root, r, t, gilt, 0, y, 0);
  }
  for (let i = 0; i < 30; i++) {
    const a = (i * 2 * PI) / 30;
    const petal = oval(root, 0.0025, 0.018, 0.0025, gilt, Math.sin(a) * 0.139, 0.197, Math.cos(a) * 0.139);
    petal.rotation.z = Math.cos(a) * 0.62;
    petal.rotation.x = -Math.sin(a) * 0.62;
  }
  lathe(
    root,
    [
      [0.043, 0.272],
      [0.056, 0.284],
      [0.066, 0.291],
      [0.066, 0.302],
      [0.058, 0.312],
      [0.039, 0.321],
      [0.024, 0.321],
    ],
    mat('iron'),
    0,
    0,
    0,
    32
  );
  for (let i = 0; i < 16; i++) {
    const a = (i * 2 * PI) / 16;
    const cap = block(
      root,
      0.011,
      0.024,
      0.006,
      gilt,
      Math.sin(a) * 0.057,
      0.309,
      Math.cos(a) * 0.057,
      0.002
    );
    cap.rotation.y = a;
  }
  block(root, 0.026, 0.015, 0.012, mat('ebony'), 0, 0.326, 0, 0.003);
  lathe(
    root,
    [
      [0.054, 0.298],
      [0.074, 0.319],
      [0.084, 0.37],
      [0.085, 0.418],
      [0.068, 0.461],
      [0.05, 0.505],
      [0.046, 0.577],
      [0.05, 0.653],
      [0.056, 0.676],
      [0.058, 0.68],
    ],
    glass,
    0,
    0,
    0,
    44
  );
  loop(root, 0.056, 0.0028, glassGlint, 0, 0.68, 0);
  tube(
    root,
    [
      [-0.056, 0.327, 0.045],
      [-0.075, 0.366, 0.039],
      [-0.071, 0.41, 0.046],
      [-0.051, 0.458, 0.045],
      [-0.035, 0.52, 0.038],
      [-0.033, 0.618, 0.032],
    ],
    0.0018,
    glassGlint,
    19
  );
  tube(
    root,
    [
      [0.051, 0.331, 0.049],
      [0.066, 0.377, 0.052],
      [0.063, 0.417, 0.047],
      [0.048, 0.45, 0.048],
    ],
    0.0011,
    glassGlint,
    12
  );
  rod(root, [0.04, 0.277, 0.017], [0.093, 0.277, 0.02], 0.006, brass);
  const key = loop(root, 0.021, 0.004, gilt, 0.098, 0.277, 0.02);
  key.rotation.set(0, PI / 2, 0);
  const fire = flame(root, 0, 0.33, 0);
  root.traverse((n) => {
    n.castShadow = false;
  });
  return { root, fire };
}

export function snuffer(parent: T.Object3D, handle = true) {
  const action = group(parent);
  action.name = 'action';
  if (handle) {
    lathe(
      action,
      [
        [0.076, 0],
        [0.081, 0.009],
        [0.079, 0.015],
        [0.065, 0.023],
        [0.031, 0.105],
        [0.02, 0.127],
        [0.011, 0.13],
        [0, 0.132],
      ],
      mat('brass')
    );
    loop(action, 0.077, 0.004, mat('gilt'), 0, 0.011, 0);
    tube(
      action,
      [
        [0.007, 0.119, 0],
        [0.048, 0.148, 0],
        [0.128, 0.12, 0],
        [0.24, 0.075, 0],
        [0.423, 0.04, 0],
      ],
      0.007,
      mat('brass'),
      20
    );
    rod(action, [0.297, 0.063, 0], [0.452, 0.034, 0], 0.012, mat('walnut'), 14, 0.017);
    oval(action, 0.015, 0.015, 0.012, mat('gilt'), 0.46, 0.034, 0);
  } else {
    lathe(
      action,
      [
        [0.069, 0],
        [0.074, 0.006],
        [0.073, 0.014],
        [0.063, 0.019],
        [0.051, 0.065],
        [0.021, 0.09],
        [0.012, 0.095],
        [0.001, 0.095],
      ],
      mat('brass')
    );
    loop(action, 0.07, 0.003, mat('gilt'), 0, 0.009, 0);
    oval(action, 0.014, 0.012, 0.014, mat('ebony'), 0, 0.103, 0);
  }
  return action;
}

export function stoveProp(parent: T.Object3D) {
  const root = group(parent),
    brass = mat('brass'),
    trim = mat('gilt'),
    iron = mat('iron');
  lathe(
    root,
    [
      [0.001, 0.006],
      [0.132, 0.006],
      [0.147, 0.012],
      [0.153, 0.025],
      [0.152, 0.045],
      [0.14, 0.055],
      [0.146, 0.076],
      [0.151, 0.101],
      [0.156, 0.166],
      [0.153, 0.207],
      [0.163, 0.216],
      [0.165, 0.23],
      [0.161, 0.238],
      [0.135, 0.24],
      [0.13, 0.23],
      [0.129, 0.139],
      [0.112, 0.107],
      [0.001, 0.105],
    ],
    brass,
    0,
    0,
    0,
    48
  );
  for (const [r, y, t] of [
    [0.149, 0.027, 0.004],
    [0.145, 0.071, 0.003],
    [0.153, 0.119, 0.002],
    [0.155, 0.174, 0.002],
    [0.159, 0.216, 0.004],
    [0.162, 0.234, 0.003],
  ])
    loop(root, r, t, trim, 0, y, 0);
  // The inner well is open to the camera. Darkening its floor gives the
  // player's folded leaf a visible recess below the brass lip.
  const hollow = group(root);
  hollow.name = 'inner well';
  const innerIron = iron.clone();
  innerIron.side = T.DoubleSide;
  lathe(
    hollow,
    [
      [0, 0.109],
      [0.108, 0.109],
      [0.12, 0.118],
      [0.125, 0.15],
      [0.124, 0.173],
    ],
    innerIron,
    0,
    0,
    0,
    40
  );
  loop(hollow, 0.088, 0.0022, brass, 0, 0.111, 0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3 + 0.5) * 2 * PI,
      support = group(root, 0.162 * Math.sin(a), 0.216, 0.162 * Math.cos(a));
    support.rotation.y = a;
    block(support, 0.027, 0.059, 0.014, iron, 0, 0.027, 0.002, 0.003);
    block(support, 0.029, 0.012, 0.034, iron, 0, 0.052, -0.005, 0.003);
  }
  for (let i = 0; i < 28; i++) {
    const a = (i * PI) / 14;
    const slot = oval(root, 0.0063, 0.0135, 0.0019, iron, 0.154 * Math.sin(a), 0.195, 0.154 * Math.cos(a));
    slot.rotation.y = a;
  }
  const plate = surfaceGeometry(12, 2, (u, v) => {
    const a = (u - 0.5) * 0.75;
    return [0.159 * Math.sin(a), 0.144 - v * 0.05, 0.159 * Math.cos(a)];
  });
  mesh(root, plate, print('stove'));
  for (const side of [-1, 1]) {
    tube(
      root,
      [
        [side * 0.142, 0.152, 0],
        [side * 0.186, 0.146, 0],
        [side * 0.2, 0.128, 0],
        [side * 0.194, 0.099, 0],
        [side * 0.152, 0.1, 0],
      ],
      0.008,
      brass,
      14
    );
    for (const dz of [-0.074, 0.074]) oval(root, 0.012, 0.01, 0.011, trim, side * 0.132, 0.066, dz);
  }
  const lid = group(root, 0, 0.241, -0.143);
  lid.name = 'hinged lid';
  const top = lathe(
    lid,
    [
      [0, 0],
      [0.132, 0],
      [0.145, 0.006],
      [0.148, 0.014],
      [0.144, 0.019],
      [0.127, 0.017],
      [0.086, 0.024],
      [0.042, 0.032],
      [0.001, 0.034],
    ],
    brass,
    0.0,
    0,
    0.143,
    44
  );
  top.rotation.y = 0.01;
  loop(lid, 0.118, 0.0028, trim, 0, 0.02, 0.143);
  oval(lid, 0.022, 0.013, 0.022, mat('ebony'), 0, 0.041, 0.143);
  rod(root, [-0.045, 0.241, -0.143], [0.045, 0.241, -0.143], 0.011, trim, 12);
  return root;
}

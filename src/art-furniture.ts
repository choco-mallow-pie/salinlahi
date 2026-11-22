import * as T from 'three';
import { block, face, group, lathe, loop, mesh, oval, rod, surfaceGeometry, tube } from './art-geometry';
import { canvas, mat, seeded, texture, type Role } from './art-materials';
import { book } from './art-props';
import { courtyardWindow } from './art-print';

const PI = Math.PI;
let contactMat: T.MeshBasicMaterial;
export function groundContact(parent: T.Object3D, x: number, y: number, z: number, w: number, d: number) {
  if (!contactMat) {
    const c = canvas(96),
      g = c.createRadialGradient(48, 48, 2, 48, 48, 48);
    g.addColorStop(0, 'rgba(26,15,10,.56)');
    g.addColorStop(0.46, 'rgba(25,16,10,.38)');
    g.addColorStop(0.82, 'rgba(25,17,12,.08)');
    g.addColorStop(1, 'rgba(22,14,10,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
    contactMat = new T.MeshBasicMaterial({ map: texture(c.canvas), transparent: true, depthWrite: false });
  }
  const shadow = face(parent, w, d, contactMat, x, y, z);
  shadow.receiveShadow = false;
  shadow.renderOrder = 1;
}
function woodAlong(item: T.Mesh) {
  const uv = item.geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    uv.setXY(i, uv.getY(i), u);
  }
  return item;
}
function plankGrain(item: T.Mesh, u0: number, v0: number) {
  // A plank keeps the same grain scale on its face and thin fore-edge.
  // Normalized box UVs would squeeze an entire timber sample into 5 cm.
  item.geometry = item.geometry.clone();
  const p = item.geometry.getAttribute('position'),
    n = item.geometry.getAttribute('normal'),
    uv = item.geometry.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const end = Math.abs(n.getX(i)) > 0.7,
      top = Math.abs(n.getY(i)) > 0.7;
    uv.setXY(i, (end ? z : x) / 1.34 + u0, (top ? z : y) / 0.64 + v0);
  }
}
function turnedLeg(parent: T.Object3D, x: number, z: number, h: number, role: Role) {
  const profile = [
    [0.02, 0],
    [0.04, 0.008],
    [0.043, 0.026],
    [0.037, 0.045],
    [0.031, 0.052],
    [0.031, 0.067],
    [0.04, 0.075],
    [0.033, 0.09],
    [0.03, 0.105],
    [0.036, 0.157],
    [0.049, 0.238],
    [0.047, 0.282],
    [0.04, 0.308],
    [0.051, 0.325],
    [0.054, 0.339],
    [0.047, 0.349],
    [0.045, 0.367],
    [0.055, 0.38],
    [0.052, 0.397],
    [0.047, 0.402],
    [0.044, 0.439],
    [0.056, 0.454],
    [0.056, 0.474],
    [0.049, 0.492],
    [0.049, 0.54],
  ];
  const item = woodAlong(lathe(parent, profile, mat(role), x, 0, z, 18));
  item.scale.y = h / 0.54;
}
function bail(parent: T.Object3D, x: number, y: number, z: number, size = 1) {
  const root = group(parent, x, y, z);
  root.scale.setScalar(size);
  block(root, 0.154, 0.069, 0.01, mat('brass'), 0, 0, 0, 0.019);
  for (const s of [-1, 1]) {
    oval(root, 0.02, 0.019, 0.008, mat('gilt'), s * 0.056, -0.001, 0.009);
    oval(root, 0.006, 0.006, 0.009, mat('iron'), s * 0.056, 0, 0.012);
  }
  tube(
    root,
    [
      [-0.054, 0, 0.015],
      [-0.066, -0.023, 0.035],
      [-0.052, -0.048, 0.045],
      [0, -0.06, 0.047],
      [0.052, -0.048, 0.045],
      [0.066, -0.023, 0.035],
      [0.054, 0, 0.015],
    ],
    0.006,
    mat('brass'),
    21
  );
  return root;
}
function timberTop(parent: T.Object3D, w: number, d: number, h: number, role: Role, n = 5) {
  const spacing = d / n;
  block(parent, w - 0.025, 0.041, d - 0.028, mat('ebony'), 0, h - 0.051, 0, 0.01);
  for (let k = 0; k < n; k++) {
    const plank = block(
      parent,
      w - (k % 2) * 0.003,
      0.052,
      spacing - 0.002,
      mat(role),
      0,
      h - 0.026,
      (k + 0.5 - n / 2) * spacing,
      0.0055
    );
    plankGrain(plank, k * 0.447 + 0.075, k * 0.274 + 0.094);
  }
  for (const s of [-1, 1]) {
    block(parent, w + 0.002, 0.026, 0.025, mat(role), 0, h - 0.048, s * (d / 2 - 0.007), 0.0065);
    block(parent, 0.032, 0.059, d + 0.006, mat(role), s * (w / 2 - 0.014), h - 0.031, 0, 0.007);
  }
}
export function writingTable(
  parent: T.Object3D,
  w: number,
  d: number,
  h: number,
  variant: 'cell' | 'home' | 'prison' | 'berlin' | 'dapitan'
) {
  const root = group(parent);
  if (variant === 'dapitan') {
    const reed = mat('teak'),
      joint = mat('walnut'),
      rope = mat('rope');
    const strips = 15;
    for (let i = 0; i < strips; i++) {
      const z = ((i + 0.5 - strips / 2) * d) / strips;
      const board = block(root, w - 0.008, 0.064, d / strips - 0.004, reed, 0, h - 0.03, z, 0.014);
      plankGrain(board, i * 0.317 + 0.09, i * 0.27);
      board.rotation.z = Math.sin(i * 14) * 0.0009;
      for (const x of [-w * 0.34 + (i % 3) * 0.035, w * 0.24 + (i % 2) * 0.052])
        block(root, 0.009, 0.002, (d / strips) * 0.96, joint, x, h + 0.002, z, 0.0005);
    }
    for (const x of [-w * 0.407, w * 0.407])
      for (const z of [-d * 0.36, d * 0.36]) {
        const tip = [x, h - 0.066, z],
          foot = [x * 1.036, 0.005, z * 1.045];
        rod(root, foot, tip, 0.041, reed, 14, 0.048);
        for (const f of [0.2, 0.6, 0.86])
          loop(
            root,
            0.046,
            0.004,
            joint,
            x * (1 + 0.036 * (1 - f)),
            f * (h - 0.062),
            z * (1 + 0.045 * (1 - f))
          );
        for (let i = 0; i < 4; i++) loop(root, 0.053, 0.0045, rope, x, h - 0.122 + i * 0.009, z);
      }
    for (const z of [-d * 0.36, d * 0.36])
      rod(root, [-w * 0.47, h - 0.108, z], [w * 0.47, h - 0.108, z], 0.045, reed, 14);
    for (const x of [-w * 0.407, w * 0.407])
      rod(root, [x, h - 0.101, -d * 0.47], [x, h - 0.101, d * 0.47], 0.047, reed, 14);
    rod(root, [-w * 0.408, h * 0.28, -d * 0.35], [w * 0.408, h * 0.28, -d * 0.35], 0.032, reed, 13);
    return root;
  }
  const role = variant === 'berlin' ? 'teak' : 'walnut';
  timberTop(root, w, d, h, role);
  const lx = w * 0.427,
    lz = d * 0.371;
  if (variant === 'berlin') {
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = block(
          root,
          0.09,
          0.91,
          0.1,
          mat('walnut'),
          sx * lx * 0.92,
          h * 0.484,
          sz * lz * 0.78,
          0.007
        );
        leg.rotation.x = sz * 0.25;
        leg.rotation.z = -sx * 0.055;
      }
      block(root, 0.11, 0.085, d * 0.9, mat('walnut'), sx * lx * 0.895, h - 0.116, 0, 0.008);
      block(root, 0.096, 0.062, d * 0.73, mat('teak'), sx * lx * 0.96, 0.24, 0, 0.006);
    }
    block(root, w * 0.86, 0.071, 0.078, mat('walnut'), 0, 0.255, 0, 0.007);
    for (const z of [-1, 1])
      block(root, w * 0.9, 0.117, 0.041, mat('teak'), 0, h - 0.116, z * d * 0.4, 0.008);
    return root;
  }
  for (const x of [-lx, lx])
    for (const z of [-lz, lz]) {
      turnedLeg(root, x, z, h * 0.64, role);
      block(root, 0.113, h * 0.38, 0.111, mat(role), x, h * 0.798, z, 0.009);
      for (const yy of [h * 0.638, h * 0.665]) block(root, 0.115, 0.013, 0.113, mat(role), x, yy, z, 0.004);
    }
  for (const x of [-lx, lx]) block(root, 0.069, 0.165, 2 * lz, mat(role), x, h - 0.15, 0, 0.008);
  for (const z of [-lz, lz]) block(root, 2 * lx, 0.181, 0.057, mat(role), 0, h - 0.155, z, 0.006);
  if (variant === 'cell' || variant === 'prison') {
    const n = w > 2.6 ? 3 : 2;
    const length = (2 * lx) / n;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * length;
      block(root, length - 0.073, 0.139, 0.023, mat('teak'), x, h - 0.153, lz + 0.03, 0.01);
      block(root, length - 0.101, 0.114, 0.013, mat(role), x, h - 0.151, lz + 0.046, 0.006);
      bail(root, x, h - 0.145, lz + 0.057);
    }
  } else {
    block(root, w * 0.8, 0.04, 0.044, mat('walnut'), 0, 0.291, -lz, 0.006);
  }
  return root;
}

let woven: T.MeshStandardMaterial;
export function runner(
  parent: T.Object3D,
  w: number,
  d: number,
  x: number,
  y: number,
  z: number,
  role: 'woven' | 'blotter'
) {
  if (role === 'blotter') {
    block(parent, w, 0.011, d, mat('leather'), x, y + 0.007, z, 0.011);
    block(parent, w - 0.021, 0.005, d - 0.021, mat('ebony'), x, y + 0.014, z, 0.008);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const corner = new T.Shape();
        corner.moveTo(0, 0);
        corner.lineTo(0.079, 0);
        corner.lineTo(0, 0.073);
        corner.closePath();
        const piece = mesh(
          parent,
          new T.ShapeGeometry(corner),
          mat('brass'),
          x - a * w * 0.5,
          y + 0.017,
          z + b * d * 0.5
        );
        piece.rotation.x = -PI / 2;
        piece.rotation.z =
          a === 1 && b === 1 ? 0 : a === -1 && b === 1 ? PI / 2 : a === -1 && b === -1 ? PI : -PI / 2;
      }
    return;
  }
  if (!woven) {
    const c = canvas(512, 256);
    c.fillStyle = '#ac9973';
    c.fillRect(0, 0, 512, 256);
    const r = seeded(42);
    for (let i = 0; i < 256; i += 2) {
      c.fillStyle = i % 4 ? '#b4a27f' : '#a9946d';
      c.fillRect(0, i, 512, 1);
    }
    for (let i = 0; i < 512; i += 3) {
      c.fillStyle = r() > 0.5 ? 'rgba(69,45,28,.16)' : 'rgba(237,213,165,.21)';
      c.fillRect(i, 0, 1, 256);
    }
    for (const x of [13, 59, 445, 491]) {
      c.fillStyle = '#694338';
      c.fillRect(x, 0, 4, 256);
      c.fillStyle = '#d2bd8e';
      c.fillRect(x + 6, 0, 3, 256);
    }
    for (const x of [39, 472]) {
      for (let y = -10; y < 275; y += 22) {
        c.fillStyle = '#6d4a3b';
        c.beginPath();
        c.moveTo(x - 12, y);
        c.lineTo(x, y - 11);
        c.lineTo(x + 12, y);
        c.lineTo(x, y + 11);
        c.closePath();
        c.fill();
        c.fillStyle = '#b49b69';
        c.fillRect(x - 2, y - 2, 4, 4);
      }
    }
    woven = new T.MeshStandardMaterial({
      map: texture(c.canvas),
      bumpMap: mat('linen').bumpMap,
      bumpScale: 0.004,
      roughness: 0.98,
      side: T.DoubleSide,
    });
  }
  const geo = surfaceGeometry(20, 48, (u, v) => {
    const end = Math.max(0, (v - 0.88) / 0.12);
    return [
      (u - 0.5) * w,
      -0.15 * end ** 1.8 + 0.0035 * Math.sin(u * 12 + v * 5),
      (Math.min(v, 0.88) - 0.48) * d + end * 0.036,
    ];
  });
  mesh(parent, geo, woven, x, y, z);
  for (let i = 0; i < 43; i++) {
    const xx = x + (0.025 + i / 45 - 0.5) * w;
    tube(
      parent,
      [
        [xx, y - 0.135, z + 0.4 * d + 0.031],
        [xx + 0.001, y - 0.157, z + 0.4 * d + 0.04],
        [xx + 0.003 * Math.sin(i), y - 0.177 - (i % 3) * 0.004, z + 0.4 * d + 0.037],
      ],
      0.0022,
      mat('rope'),
      4
    );
  }
}

export function trunk(parent: T.Object3D) {
  const root = group(parent),
    w = 1.13,
    d = 0.65,
    h = 0.59;
  block(root, w, 0.42, d, mat('walnut'), 0, 0.26, 0, 0.035);
  for (let i = 0; i < 4; i++)
    block(root, w - 0.016, 0.081, d + 0.006, mat(i % 3 ? 'teak' : 'walnut'), 0, 0.111 + i * 0.092, 0, 0.008);
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      block(
        root,
        0.064,
        0.42,
        0.057,
        mat('iron'),
        x * (w * 0.5 - 0.023),
        0.259,
        z * (d * 0.5 - 0.018),
        0.006
      );
  // Low cambered lid with flat crest for the reading book.
  const lid = surfaceGeometry(20, 20, (u, v) => {
    const t = v * 2 - 1;
    return [(u - 0.5) * (w + 0.02), h + 0.069 * (1 - Math.pow(Math.abs(t), 2.9)), (t * (d + 0.018)) / 2];
  });
  mesh(root, lid, mat('leather'));
  block(root, w + 0.018, 0.145, d + 0.024, mat('leather'), 0, 0.521, 0, 0.024);
  for (const z of [-1, 1])
    block(root, w + 0.02, 0.023, 0.025, mat('brass'), 0, 0.472, z * (d * 0.5 + 0.007), 0.003);
  for (const s of [-1, 1]) {
    const x = s * w * 0.305;
    const strap = surfaceGeometry(2, 20, (u, v) => {
      const t = v * 2 - 1;
      return [x + (u - 0.5) * 0.049, h + 0.069 * (1 - Math.abs(t) ** 2.9) + 0.004, (t * (d + 0.021)) / 2];
    });
    mesh(root, strap, mat('iron'));
    for (const z of [-1, 1]) {
      block(root, 0.048, 0.47, 0.013, mat('iron'), x, 0.337, z * (d * 0.5 + 0.012), 0.003);
      for (const y of [0.15, 0.29, 0.5])
        oval(root, 0.008, 0.008, 0.005, mat('gilt'), x, y, z * (d * 0.5 + 0.019));
    }
  }
  block(root, 0.126, 0.129, 0.026, mat('brass'), 0, 0.444, d * 0.5 + 0.018, 0.015);
  oval(root, 0.011, 0.02, 0.006, mat('iron'), 0, 0.438, d * 0.5 + 0.033);
  for (const s of [-1, 1]) {
    bail(root, s * w * 0.5, 0.3, 0, 0.63).rotation.y = (s * PI) / 2;
  }
  for (const s of [-1, 1])
    for (const z of [-1, 1])
      block(root, 0.13, 0.058, 0.1, mat('ebony'), w * 0.42 * s, 0.033, d * 0.36 * z, 0.008);
  return root;
}

function blanketGeo(length: number, depth: number, left: number, right: number, front: number, drop = 0.235) {
  return surfaceGeometry(length > 0.1 ? 45 : 2, 33, (u, v) => {
    const xx = (u - 0.5) * length + left,
      zz = (v - 0.5) * depth + front;
    const over = Math.max(0, (v - right) / (1 - right));
    const across = xx + 0.99;
    const bunch =
      Math.sin(across * 25 + Math.sin(v * 5) * 1.8) * 0.015 +
      Math.cos(across * 13 - v * 10) * 0.01 +
      Math.sin(v * 23 + across * 4) * 0.006;
    return [
      xx + over * 0.009 * Math.sin(v * 13),
      bunch * (0.5 + over * 0.5) - over * drop,
      zz - over * (1 - right) * depth + over * 0.031 * Math.cos(across * 20),
    ];
  });
}
export function cot(parent: T.Object3D) {
  const root = group(parent),
    w = 2.13,
    d = 0.86,
    top = 0.54;
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const xx = x * (w * 0.5 - 0.04),
        zz = z * (d * 0.5 - 0.032);
      turnedLeg(root, xx, zz, 0.377, 'ebony');
      const length = x === 1 ? 0.66 : 0.46;
      lathe(
        root,
        [
          [0.03, 0],
          [0.044, 0.016],
          [0.04, 0.04],
          [0.033, length - 0.115],
          [0.043, length - 0.1],
          [0.032, length - 0.085],
          [0.027, length - 0.064],
          [0.043, length - 0.045],
          [0.044, length - 0.024],
          [0.034, length - 0.012],
          [0, length],
        ],
        mat('walnut'),
        xx,
        0.345,
        zz,
        18
      );
    }
  for (const z of [-1, 1])
    block(root, w - 0.07, 0.085, 0.047, mat('walnut'), 0, 0.437, z * (d * 0.5 - 0.029), 0.008);
  for (const x of [-1, 1])
    block(root, 0.052, 0.093, d - 0.035, mat('walnut'), x * (w * 0.5 - 0.025), 0.435, 0, 0.007);
  for (let i = 0; i < 11; i++)
    block(root, 0.06, 0.018, d - 0.08, mat('teak'), (i - 5) * 0.19, 0.438, 0, 0.004);
  block(root, w - 0.13, 0.109, d - 0.079, mat('linen'), 0, top - 0.05, 0, 0.046);
  const head = group(root, w * 0.345, top + 0.038, -0.027);
  head.rotation.y = -0.055;
  head.rotation.z = -0.052;
  block(head, 0.404, 0.066, 0.53, mat('linen'), 0, 0.008, 0, 0.029);
  const cushion = surfaceGeometry(24, 29, (u, v) => {
    const ax = Math.abs(2 * u - 1),
      az = Math.abs(2 * v - 1);
    const xx = (u - 0.5) * 0.408 * (1 - 0.071 * az ** 5),
      zz = (v - 0.5) * 0.54 * (1 - 0.12 * ax ** 5);
    return [xx, 0.033 + 0.075 * (1 - ax ** 2.4) * (1 - az ** 2.9) + 0.003 * Math.cos(v * 36) * ax ** 5, zz];
  });
  mesh(head, cushion, mat('linen'));
  mesh(root, blanketGeo(1.29, d * 1.16, -0.33, 0.79, 0.034), mat('blueCloth'), 0, top + 0.04, 0);
  for (const x of [-0.85, -0.81, 0.2, 0.237]) {
    const stripe = blanketGeo(0.016, d * 1.16, x, 0.79, 0.034);
    mesh(root, stripe, mat('linen'), 0, top + 0.0417, 0);
  }
  for (const side of [-1, 1]) {
    rod(
      root,
      [side * (w * 0.5 - 0.04), side === 1 ? 0.81 : 0.66, -d * 0.46],
      [side * (w * 0.5 - 0.04), side === 1 ? 0.81 : 0.66, d * 0.46],
      0.019,
      mat('teak')
    );
  }
  const headX = w * 0.5 - 0.04;
  for (const a of [-0.27, -0.137, 0, 0.137, 0.27]) {
    const high = 0.815 + 0.06 * (1 - (a / 0.42) ** 2);
    lathe(
      root,
      [
        [0.012, 0],
        [0.016, 0.023],
        [0.012, 0.052],
        [0.011, 0.08],
        [0.016, 0.1],
        [0.012, 0.122],
        [0.014, high - 0.626],
      ],
      mat('walnut'),
      headX,
      0.627,
      a,
      12
    );
  }
  tube(
    root,
    [
      [headX, 0.825, -0.397],
      [headX, 0.854, -0.24],
      [headX, 0.878, 0],
      [headX, 0.853, 0.24],
      [headX, 0.825, 0.397],
    ],
    0.021,
    mat('walnut'),
    18
  );
  return root;
}

function wallPanel(
  parent: T.Object3D,
  w: number,
  h: number,
  x: number,
  z: number,
  yaw: number,
  arch = false
) {
  const shape = new T.Shape();
  shape.moveTo(-w / 2, 0);
  if (arch) {
    const cx = 2.22,
      r = 0.74,
      sy = 1.71;
    shape.lineTo(cx - r, 0);
    shape.lineTo(cx - r, sy);
    shape.absarc(cx, sy, r, PI, 0, true);
    shape.lineTo(cx + r, 0);
  }
  shape.lineTo(w / 2, 0);
  shape.lineTo(w / 2, h);
  shape.lineTo(-w / 2, h);
  shape.closePath();
  if (arch) {
    const window = new T.Path();
    window.moveTo(-2.53, 1.65);
    window.lineTo(-2.53, 2.52);
    window.lineTo(-1.37, 2.52);
    window.lineTo(-1.37, 1.65);
    window.closePath();
    shape.holes.push(window);
  }
  const geo = new T.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false, curveSegments: 32 });
  const uv = geo.getAttribute('uv'),
    p = geo.getAttribute('position'),
    n = geo.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      c = p.getZ(i);
    uv.setXY(
      i,
      Math.abs(n.getX(i)) > 0.6 ? c / 2.5 : a / 3.72,
      Math.abs(n.getY(i)) > 0.6 ? c / 2.7 : b / 2.85
    );
  }
  const solid = mesh(parent, geo, mat('wall'), x, 0, z);
  solid.rotation.y = yaw;
}
function archTrim(parent: T.Object3D) {
  const cx = 2.22,
    sy = 1.71,
    r = 0.74,
    z = -3.322,
    stone = mat('block'),
    iron = mat('iron');
  const cols = 15,
    rng = seeded(75);
  for (let i = 0; i < cols; i++) {
    const angle = (i * PI) / cols + 0.006,
      next = ((i + 1) * PI) / cols - 0.006;
    const key = i === (cols - 1) / 2,
      outer = r + (key ? 0.31 : 0.24) + rng() * 0.026;
    const sh = new T.Shape();
    sh.moveTo(r * Math.cos(angle), r * Math.sin(angle));
    sh.absarc(0, 0, r, angle, next, false);
    sh.lineTo(outer * Math.cos(next), outer * Math.sin(next));
    sh.absarc(0, 0, outer, next, angle, true);
    sh.closePath();
    const geo = new T.ExtrudeGeometry(sh, {
      depth: key ? 0.122 : 0.088,
      bevelEnabled: true,
      bevelSegments: 1,
      steps: 1,
      bevelSize: 0.009,
      bevelThickness: 0.009,
      curveSegments: 8,
    });
    const uv = geo.getAttribute('uv');
    const phase = rng();
    for (let n = 0; n < uv.count; n++)
      uv.setXY(n, uv.getX(n) * 1.67 + phase, uv.getY(n) * 1.7 + phase * 0.25);
    mesh(parent, geo, stone, cx, sy, z - 0.093);
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++) {
      const h = sy / 7,
        w = 0.234 + rng() * 0.054;
      block(
        parent,
        w,
        h - 0.009,
        0.215 + rng() * 0.035,
        stone,
        cx + side * (r + w * 0.5),
        h * (k + 0.5),
        z - 0.08,
        0.01
      );
    }
    block(parent, 0.327, 0.092, 0.29, stone, cx + side * (r + 0.12), sy - 0.016, z - 0.066, 0.012);
  }
  // Recess the ironwork from the voussoirs. Riveted straps and the bolt
  // keep the door readable in silhouette against the courtyard.
  const gateZ = z - 0.17;
  const hinge = group(parent, cx - 0.71, 0, gateZ);
  const gate = group(hinge, -hinge.position.x, 0, -gateZ);
  for (let i = 0; i < 8; i++) {
    const x = cx + (i - 3.5) * 0.17;
    block(gate, 0.167, 1.39, 0.059, mat('walnut'), x, 0.7, gateZ - 0.026, 0.004);
    const height = sy + Math.sqrt(r * r - (x - cx) * (x - cx)) - 2.064;
    block(gate, 0.167, height, 0.059, mat('walnut'), x, 2.064 + height * 0.5, gateZ - 0.026, 0.003);
  }
  for (const side of [-1, 1]) {
    block(gate, 0.28, 0.68, 0.06, mat('walnut'), cx + side * 0.547, 1.724, gateZ - 0.026, 0.005);
    block(gate, 0.044, 0.69, 0.067, iron, cx + side * 0.413, 1.724, gateZ + 0.016, 0.003);
  }
  for (const y of [1.392, 2.057]) block(gate, 0.86, 0.05, 0.065, iron, cx, y, gateZ + 0.016, 0.004);
  for (const s of [-1, 1])
    rod(gate, [cx + s * 0.699, 0.027, gateZ], [cx + s * 0.699, sy + 0.11, gateZ], 0.026, iron, 12);
  for (let i = -4; i <= 4; i++) {
    const dx = i * 0.148,
      high = sy + Math.sqrt(r * r - dx * dx) - 0.04;
    rod(gate, [cx + dx, 0.037, gateZ], [cx + dx, high, gateZ], 0.0145, iron, 10);
    for (const yy of [0.4, 1.24, 1.72]) {
      oval(gate, 0.022, 0.014, 0.012, iron, cx + dx, yy, gateZ + 0.018);
    }
  }
  for (const y of [0.058, 0.4, 1.24, 1.72])
    block(gate, 1.406, 0.039, 0.037, iron, cx, y, gateZ + 0.012, 0.005);
  const curvePoints: number[][] = [];
  for (let k = 0; k <= 22; k++) {
    const a = (k * PI) / 22;
    curvePoints.push([cx + 0.708 * Math.cos(a), sy + 0.708 * Math.sin(a), gateZ]);
  }
  tube(gate, curvePoints, 0.02, iron, 36);
  const doorPlate = block(gate, 0.14, 0.187, 0.038, mat('iron'), cx + 0.604, 1.02, gateZ + 0.031, 0.009);
  doorPlate.rotation.z = 0.02;
  block(gate, 0.235, 0.017, 0.048, mat('pewter'), cx + 0.62, 1.055, gateZ + 0.055, 0.004);
  const pull = loop(gate, 0.045, 0.006, mat('brass'), cx + 0.58, 0.989, gateZ + 0.06);
  pull.rotation.x = 0;
  for (let i = 0; i < 2; i++)
    block(parent, 1.51 - i * 0.04, 0.066, 0.35, stone, cx, 0.018 - i * 0.031, -3.414 - i * 0.32, 0.016);
  const view = mesh(parent, new T.PlaneGeometry(3.5, 3.8), courtyardWindow(), cx, 1.57, -5.17);
  view.castShadow = view.receiveShadow = false;
  for (const s of [-1, 1]) wallPanel(parent, 1.71, 2.77, cx + s * 1.04, -4.37, s < 0 ? PI / 2 : -PI / 2);
  return hinge;
}
function pitcher(parent: T.Object3D, x: number, y: number, z: number, scale: number) {
  const root = group(parent, x, y, z);
  root.scale.setScalar(scale);
  const pottery = mat('leather');
  lathe(
    root,
    [
      [0, 0],
      [0.08, 0.001],
      [0.093, 0.014],
      [0.111, 0.073],
      [0.12, 0.139],
      [0.112, 0.182],
      [0.082, 0.224],
      [0.053, 0.245],
      [0.054, 0.29],
      [0.068, 0.298],
      [0.068, 0.308],
      [0.058, 0.314],
      [0.048, 0.305],
      [0.046, 0.284],
    ],
    pottery
  );
  tube(
    root,
    [
      [0.051, 0.276, 0],
      [0.121, 0.288, 0],
      [0.162, 0.253, 0],
      [0.16, 0.211, 0],
      [0.134, 0.178, 0],
      [0.108, 0.169, 0],
    ],
    0.013,
    pottery,
    18
  );
  loop(root, 0.059, 0.003, mat('rope'), 0, 0.285, 0);
  return root;
}
function wallDetails(parent: T.Object3D) {
  // A peg rail and linen hang near the bed. The long folds add human scale
  // to the plainwashed back wall without turning the cell into a furnished room.
  const x = -3.03,
    y = 1.95,
    z = -3.31;
  block(parent, 0.86, 0.083, 0.058, mat('ebony'), x, y, z, 0.012);
  for (const s of [-0.33, -0.11, 0.11, 0.33]) {
    rod(parent, [x + s, y, z + 0.012], [x + s, y + 0.034, z + 0.104], 0.013, mat('teak'));
    oval(parent, 0.021, 0.02, 0.018, mat('walnut'), x + s, y + 0.034, z + 0.108);
  }
  const cloth = surfaceGeometry(30, 32, (u, v) => {
    const width = 0.16 + v * 0.19;
    return [
      x + 0.085 + (u - 0.5) * width + Math.sin(v * 5) * 0.026,
      y + 0.045 - v * 0.64 + Math.cos(u * 16) * 0.018 * v,
      z + 0.111 + Math.sin(u * 24 + v * 2) * (0.012 + 0.024 * v) + 0.025 * Math.sin(v * PI),
    ];
  });
  const m = mat('linen').clone();
  m.side = T.DoubleSide;
  mesh(parent, cloth, m);
  block(parent, 0.82, 0.047, 0.2, mat('walnut'), 0.4, 1.91, -3.255, 0.008);
  for (const sx of [0.13, 0.67])
    tube(
      parent,
      [
        [sx, 1.88, -3.18],
        [sx, 1.84, -3.23],
        [sx, 1.76, -3.31],
      ],
      0.015,
      mat('iron'),
      7
    );
  const small = book(parent, 0.24, 0.15, 0.029, 'green', false);
  small.position.set(0.3, 1.936, -3.22);
  small.rotation.y = 0.055;
  const other = book(parent, 0.21, 0.15, 0.033, 'oxblood', false);
  other.position.set(0.31, 1.966, -3.23);
  other.rotation.y = -0.06;
  pitcher(parent, 0.64, 1.936, -3.23, 0.54);
  const stain = canvas(384, 320),
    r = seeded(1872);
  for (let i = 0; i < 970; i++) {
    const xx = 192 + (r() + r() + r() - 1.5) * 100,
      yy = 45 + r() ** 1.7 * 196 + (xx - 160) * 0.14;
    const length = 5 + r() ** 3 * 77;
    const wash = stain.createLinearGradient(0, yy, 0, yy + length);
    wash.addColorStop(0, 'rgba(75,68,51,.033)');
    wash.addColorStop(1, 'rgba(88,75,49,0)');
    stain.fillStyle = wash;
    stain.fillRect(xx, yy, 1 + r() * 9, length);
  }
  for (let s = 0; s < 7; s++) {
    let x = r() * 270 + 60,
      y = r() * 115;
    stain.strokeStyle = 'rgba(70,66,57,.36)';
    stain.lineWidth = 0.6 + r() * 0.5;
    stain.beginPath();
    stain.moveTo(x, y);
    for (let i = 0; i < 10; i++) {
      x += (r() - 0.49) * 13;
      y += 3 + r() * 8;
      stain.lineTo(x, y);
    }
    stain.stroke();
  }
  const marks = new T.MeshBasicMaterial({
    map: texture(stain.canvas),
    transparent: true,
    depthWrite: false,
    color: 0xd8cdb2,
  });
  for (const [xx, yy, sx, sy] of [
    [-0.91, 2.63, 1.43, 1.91],
    [2.0, 2.75, 1.9, 1.82],
    [3.27, 1.14, 1.4, 1.58],
  ]) {
    const patch = mesh(parent, new T.PlaneGeometry(sx, sy), marks, xx, yy, -3.357);
    patch.castShadow = patch.receiveShadow = false;
  }
}
export function cellShell(parent: T.Object3D) {
  wallPanel(parent, 8.2, 3.79, 0, -3.605, 0, true);
  wallPanel(parent, 8.2, 3.79, 0, 3.605, PI);
  wallPanel(parent, 7.24, 3.79, -4.265, 0, PI / 2);
  wallPanel(parent, 7.24, 3.79, 4.265, 0, -PI / 2);
  timberTop(parent, 8.4, 7.5, 0, 'walnut', 27);
  const winX = -1.95,
    winY = 2.085;
  for (const side of [-1, 1]) {
    block(parent, 0.144, 1.04, 0.3, mat('block'), winX + side * 0.645, winY, -3.43, 0.014);
    block(parent, 1.42, 0.11, 0.37, mat('block'), winX, winY + side * 0.495, -3.4, 0.013);
  }
  for (let i = -2; i <= 2; i++)
    rod(parent, [winX + i * 0.215, 1.65, -3.55], [winX + i * 0.215, 2.52, -3.55], 0.014, mat('iron'));
  block(parent, 1.17, 0.028, 0.033, mat('iron'), winX, 2.096, -3.55, 0.004);
  const daylight = mesh(parent, new T.PlaneGeometry(2.18, 1.64), courtyardWindow(), winX, 2.09, -4.1);
  const glimpse = daylight.geometry.getAttribute('uv');
  for (let k = 0; k < glimpse.count; k++)
    glimpse.setXY(k, 0.38 + 0.6 * glimpse.getX(k), 0.32 + 0.63 * glimpse.getY(k));
  daylight.castShadow = daylight.receiveShadow = false;
  const ceil = block(parent, 8.3, 0.17, 7.1, mat('wall'), 0, 3.8, 0);
  ceil.castShadow = false;
  for (const z of [-2.38, -0.78, 0.82, 2.41])
    block(parent, 8.25, 0.173, 0.153, mat('ebony'), 0, 3.64, z, 0.016);
  for (const x of [-3.99, 3.99])
    for (let k = 0; k < 10; k++) {
      block(parent, 0.086, 0.23, 0.678, mat('block'), x, 0.112, -3.1 + k * 0.69, 0.013);
    }
  for (let row = 0; row < 5; row++) {
    for (const [start, end] of [
      [-4.08, 1.29],
      [3.17, 4.08],
    ]) {
      let x = start,
        k = 0;
      while (x < end - 0.015) {
        const w = Math.min(
          end - x,
          k === 0 && row % 2 === 1 ? 0.39 : 0.708 + 0.037 * Math.sin(k * 7 + row * 5)
        );
        block(parent, w - 0.009, 0.23, 0.073, mat('block'), x + w / 2, 0.117 + row * 0.235, -3.342, 0.007);
        x += w;
        k++;
      }
    }
  }
  const gate = archTrim(parent);
  wallDetails(parent);
  const bed = cot(parent);
  bed.position.set(-1.73, 0.007, -2.7);
  bed.rotation.y = -0.045;
  groundContact(parent, -1.73, 0.002, -2.66, 2.52, 1.12);
  return gate;
}

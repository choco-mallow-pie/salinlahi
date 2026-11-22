import * as T from 'three';
import { block, face, group, lathe, loop, mesh, oval, rod, surfaceGeometry, tube } from './art-geometry';
import { canvas, mat, seeded, texture } from './art-materials';
import { book, inkBottle } from './art-props';
import { print } from './art-print';

// Archive plates sit beyond the window. The sill, glazing bars, shutters and
// furniture are in the room, so the view has parallax during the camera move.
function windowWall(parent: T.Group, harbour: boolean) {
  const width = harbour ? 1.95 : 1.82,
    left = harbour ? 0.26 : -0.17;
  const bottom = 1.02,
    height = 1.46,
    z = -1.94,
    y = bottom + height / 2;
  const wash = canvas(256),
    random = seeded(harbour ? 92 : 87);
  wash.fillStyle = harbour ? '#b3ad92' : '#92918a';
  wash.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    wash.fillStyle = i % 3 ? 'rgba(241,226,188,.037)' : 'rgba(66,64,51,.038)';
    wash.fillRect(random() * 256, random() * 256, 2 + random() * 8, 1 + random() * 15);
  }
  if (!harbour)
    for (let x = 8; x < 256; x += 16) {
      wash.fillStyle = 'rgba(59,72,71,.115)';
      wash.fillRect(x, 0, 1.4, 256);
      wash.fillStyle = 'rgba(214,196,162,.13)';
      wash.fillRect(x + 3, 0, 2.5, 256);
    }
  const paper = texture(wash.canvas, true, true);
  paper.repeat.set(3, 2);
  const plaster = new T.MeshStandardMaterial({
    map: paper,
    roughness: 0.96,
    bumpMap: mat('paper').bumpMap,
    bumpScale: 0.001,
  });
  const joinery = mat(harbour ? 'teak' : 'ebony').clone();
  if (harbour) joinery.color.setHex(0x829783);
  const boundaries = [-3.5, left - width / 2, left + width / 2, 3.5];
  for (const i of [0, 2]) {
    const w = boundaries[i + 1] - boundaries[i];
    block(parent, w, 3.15, 0.14, plaster, boundaries[i] + w / 2, 1.575, z);
  }
  block(parent, width, bottom, 0.14, plaster, left, bottom / 2, z);
  block(parent, width, 3.15 - height - bottom, 0.14, plaster, left, (3.15 + bottom + height) / 2, z);
  for (const side of [-1, 1]) {
    block(parent, 0.12, height + 0.15, 0.17, joinery, left + (side * width) / 2, y, z + 0.067, 0.011);
    block(parent, 0.14, 3.1, 4.55, plaster, side * 3.48, 1.55, z + 2.25);
  }
  for (const yy of [bottom, bottom + height])
    block(parent, width + 0.23, 0.09, 0.23, joinery, left, yy, z + 0.074, 0.008);
  block(parent, width + 0.32, 0.047, 0.35, mat('teak'), left, bottom - 0.05, z + 0.1, 0.008);
  const tex = new T.TextureLoader().load(
    import.meta.env.BASE_URL + 'scenery/' + (harbour ? 'harbour.webp' : 'berlin.webp')
  );
  tex.colorSpace = T.SRGBColorSpace;
  const outside = new T.MeshBasicMaterial({
    map: tex,
    color: harbour ? 0xb6d0c5 : 0xa2b6c5,
    toneMapped: false,
    fog: false,
  });
  const view = mesh(parent, new T.PlaneGeometry(width * 1.64, height * 1.52), outside, left, y, z - 0.67);
  view.castShadow = view.receiveShadow = false;
  const weather = canvas(384, 256);
  const weatherInk = seeded(harbour ? 326 : 87);
  for (let i = 0; i < (harbour ? 215 : 950); i++) {
    const x = weatherInk() * 384,
      y = weatherInk() * 256;
    if (!harbour && Math.min(x, 384 - x) / 384 + Math.min(y, 256 - y) / 256 > 0.24 * weatherInk()) continue;
    weather.strokeStyle = harbour ? 'rgba(204,222,215,.24)' : 'rgba(231,238,235,.65)';
    weather.beginPath();
    weather.moveTo(x, y);
    weather.lineTo(x - (harbour ? 1.8 : 3) * weatherInk(), y + 1 + weatherInk() * (harbour ? 13 : 5));
    weather.stroke();
  }
  const condensation = new T.MeshBasicMaterial({
    map: texture(weather.canvas),
    transparent: true,
    depthWrite: false,
  });
  const streaks = mesh(parent, new T.PlaneGeometry(width, height), condensation, left, y, z + 0.031);
  streaks.castShadow = streaks.receiveShadow = false;
  block(parent, 6.97, 0.085, 4.65, mat(harbour ? 'teak' : 'floor'), 0, -0.043, 0);
  if (harbour) {
    for (const side of [-1, 1]) {
      const shutter = group(parent, left + (side * width) / 2, y, z + 0.15);
      shutter.rotation.y = side * 0.5;
      const sw = 0.48;
      for (const edge of [0, 1]) block(shutter, 0.043, height + 0.03, 0.046, joinery, side * sw * edge, 0, 0);
      for (const yy of [-height / 2, 0, height / 2])
        block(shutter, sw, 0.058, 0.05, joinery, (side * sw) / 2, yy, 0);
      for (let j = 0; j < 17; j++) {
        const slat = block(
          shutter,
          sw - 0.035,
          0.016,
          0.095,
          joinery,
          (side * sw) / 2,
          j * 0.077 - 0.62,
          0.018
        );
        slat.rotation.x = -0.61;
      }
    }
    for (const yy of [0.29, 0.59]) block(parent, 6.9, 0.035, 0.052, mat('teak'), 0, yy, z + 0.096);
    return;
  }
  for (const dx of [-0.31, 0.31]) block(parent, 0.039, height, 0.06, joinery, left + dx, y, z + 0.06);
  block(parent, width, 0.036, 0.065, joinery, left, y + 0.13, z + 0.061);
  const pane = new T.MeshBasicMaterial({
    color: 0x809cab,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
  });
  const glass = mesh(parent, new T.PlaneGeometry(width, height), pane, left, y, z + 0.016);
  glass.castShadow = glass.receiveShadow = false;
  block(parent, 6.9, 0.69, 0.025, mat('walnut'), 0, 0.345, z + 0.085);
  for (let i = 0; i < 19; i++)
    block(parent, 0.035, 0.61, 0.036, mat('ebony'), -3.34 + i * 0.37, 0.34, z + 0.11);
  block(parent, 6.94, 0.052, 0.067, mat('teak'), 0, 0.7, z + 0.11, 0.004);
}

export function berlinInterior(room: T.Group) {
  windowWall(room, false);
  const chair = group(room, 1.65, 0, -1.02);
  chair.rotation.y = -0.3;
  const walnut = mat('walnut');
  block(chair, 0.54, 0.053, 0.49, walnut, 0, 0.52, 0, 0.016);
  for (const side of [-1, 1]) {
    rod(chair, [side * 0.22, 0, 0.195], [side * 0.205, 0.52, 0.174], 0.024, walnut);
    rod(chair, [side * 0.22, 0, -0.207], [side * 0.208, 1.17, -0.214], 0.025, walnut);
  }
  block(chair, 0.46, 0.165, 0.044, walnut, 0, 1.1, -0.217, 0.012);
  const visitorsThings = group(chair);
  visitorsThings.name = 'Máximo’s hat and gloves';
  const felt = mat('ebony');
  const hatHook = group(visitorsThings, 0.203, 1.068, -0.143);
  hatHook.rotation.x = 0.87;
  hatHook.rotation.z = -0.21;
  const hat = lathe(
    hatHook,
    [
      [0, 0],
      [0.2, 0],
      [0.201, 0.012],
      [0.139, 0.018],
      [0.13, 0.083],
      [0.115, 0.119],
      [0.073, 0.12],
      [0.035, 0.112],
      [0, 0.112],
    ],
    felt
  );
  hat.scale.z = 0.82;
  loop(hatHook, 0.133, 0.007, mat('leather'), 0, 0.036, 0).scale.z = 0.82;
  for (const side of [-1, 1]) {
    const glove = group(visitorsThings, side * 0.052, 1.145, -0.17);
    glove.rotation.set(-1.16, 0, side * 0.22);
    oval(glove, 0.046, 0.012, 0.063, mat('leather'), 0, 0, 0);
    for (let i = 0; i < 4; i++)
      oval(glove, 0.012, 0.01, 0.05 - Math.abs(i - 1.5) * 0.008, mat('leather'), i * 0.02 - 0.03, 0, 0.068);
    oval(glove, 0.013, 0.012, 0.039, mat('leather'), -0.048, 0.002, 0.032).rotation.y = -0.45;
  }
  const door = group(room, 1.73, 0, -1.835);
  block(door, 0.97, 2.4, 0.075, walnut, 0, 1.2, 0, 0.012);
  for (const xx of [-0.195, 0.195])
    for (const [y, h] of [
      [0.55, 0.76],
      [1.65, 1.01],
    ]) {
      block(door, 0.345, h, 0.047, mat('teak'), xx, y, 0.042, 0.009);
      block(door, 0.291, h - 0.052, 0.024, walnut, xx, y, 0.074, 0.006);
    }
  block(door, 0.058, 0.16, 0.025, mat('brass'), -0.371, 1.024, 0.074, 0.006);
  oval(door, 0.026, 0.026, 0.026, mat('brass'), -0.371, 1.033, 0.102);
  block(room, 0.91, 0.043, 0.23, mat('walnut'), -1.84, 1.42, -1.73, 0.006);
  for (let i = 0; i < 5; i++) {
    const size = 0.27 + (i % 3) * 0.03;
    const volume = book(room, size, 0.19, 0.045, i % 2 ? 'green' : 'oxblood', false);
    volume.position.set(-2.14 + i * 0.053, 1.423 + size / 2, -1.72);
    volume.rotation.z = Math.PI / 2 - (i === 4 ? 0.15 : 0);
  }
  const pot = inkBottle(room, -1.52, 1.445, -1.71);
  pot.scale.setScalar(0.78);
  return visitorsThings;
}

export function clinicInterior(room: T.Group) {
  windowWall(room, true);
  const door = group(room, -1.71, 0, -1.827);
  block(door, 0.97, 2.42, 0.055, mat('walnut'), 0, 1.21, 0, 0.014);
  block(door, 0.78, 1.43, 0.012, mat('paper'), 0, 1.574, 0.033);
  const shadow = group(door, -0.035, 1.096, 0.049);
  shadow.name = 'Patient behind the glass';
  const silhouette = new T.MeshStandardMaterial({ color: 0x51645c, roughness: 1 });
  oval(shadow, 0.087, 0.109, 0.008, silhouette, 0.002, 0.42, 0);
  oval(shadow, 0.16, 0.227, 0.01, silhouette, -0.022, 0.141, 0);
  oval(shadow, 0.114, 0.085, 0.008, silhouette, 0.036, -0.029, 0);
  oval(shadow, 0.021, 0.018, 0.005, silhouette, 0.081, 0.419, 0.002);
  const frosted = new T.MeshBasicMaterial({
    color: 0xb6cac0,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  mesh(door, new T.PlaneGeometry(0.77, 1.43), frosted, 0, 1.574, 0.065);
  block(door, 0.84, 0.055, 0.055, mat('teak'), 0, 1.033, 0.078, 0.004);
  block(door, 0.03, 1.43, 0.055, mat('teak'), -0.135, 1.574, 0.077, 0.003);
  const handle = group(door, 0.37, 0.872, 0.094);
  rod(handle, [0, 0, 0], [-0.089, 0, 0.01], 0.011, mat('brass'));
  block(door, 0.055, 0.131, 0.019, mat('brass'), 0.37, 0.858, 0.052, 0.006);
  const clock = group(room, -0.986, 1.86, -1.78);
  block(clock, 0.291, 0.411, 0.106, mat('walnut'), 0, -0.113, 0, 0.023);
  oval(clock, 0.194, 0.195, 0.064, mat('walnut'), 0, 0.056, 0.007);
  const dial = canvas(192);
  dial.fillStyle = '#dedac9';
  dial.beginPath();
  dial.arc(96, 96, 90, 0, 2 * Math.PI);
  dial.fill();
  dial.textAlign = 'center';
  dial.textBaseline = 'middle';
  dial.font = 'bold 18px Georgia';
  dial.fillStyle = '#3b392f';
  for (let j = 1; j <= 12; j++) {
    const angle = (j * Math.PI) / 6;
    dial.fillText(String(j), 96 + Math.sin(angle) * 72, 96 - Math.cos(angle) * 72);
  }
  dial.lineWidth = 5;
  dial.strokeStyle = '#393D35';
  dial.beginPath();
  dial.moveTo(64, 74);
  dial.lineTo(96, 96);
  dial.lineTo(144, 87);
  dial.stroke();
  mesh(
    clock,
    new T.PlaneGeometry(0.341, 0.341),
    new T.MeshStandardMaterial({ map: texture(dial.canvas), transparent: true, roughness: 0.86 }),
    0,
    0.056,
    0.076
  );
  rod(clock, [0, -0.107, 0.067], [0, -0.246, 0.067], 0.004, mat('brass'));
  oval(clock, 0.033, 0.037, 0.007, mat('brass'), 0, -0.247, 0.067);
  block(room, 0.68, 0.87, 0.032, mat('teak'), 1.57, 1.8, -1.835, 0.012);
  const chart = mesh(room, new T.PlaneGeometry(0.625, 0.79), print('eyes'), 1.57, 1.8, -1.814);
  chart.castShadow = false;
  tube(
    room,
    [
      [1.3, 2.23, -1.846],
      [1.57, 2.35, -1.846],
      [1.84, 2.23, -1.846],
    ],
    0.0045,
    mat('rope'),
    5
  );
  block(room, 1.27, 0.055, 0.31, mat('walnut'), 1.75, 1.07, -1.72, 0.008);
  for (const [i, h] of [0.15, 0.19, 0.18, 0.235, 0.16].entries()) {
    const x = 1.28 + i * 0.18;
    lathe(
      room,
      [
        [0, 0],
        [0.052, 0],
        [0.058, 0.018],
        [0.057, h * 0.68],
        [0.028, h * 0.81],
        [0.022, h],
        [0, h],
      ],
      mat(i % 2 ? 'green' : 'leather'),
      x,
      1.1,
      -1.68,
      20
    );
    block(room, 0.063, h * 0.36, 0.003, mat('paper'), x, 1.1 + h * 0.46, -1.623);
    lathe(
      room,
      [
        [0, 0],
        [0.027, 0],
        [0.028, 0.026],
        [0, 0.027],
      ],
      mat('ebony'),
      x,
      1.1 + h,
      -1.68,
      16
    );
  }
  return { shadow, handle };
}

export function waitingFamily(parent: T.Group) {
  // A figure against the courtyard light. The outstretched hands establish the
  // recipient without selecting a particular sister from conflicting accounts.
  const person = group(parent, -2.22, 0, -3.71);
  const dress = mat('blueCloth'),
    shawl = mat('linen');
  const skin = new T.MeshStandardMaterial({ color: 0xa36c4b, roughness: 0.86 });
  const skirt = surfaceGeometry(46, 18, (u, v) => {
    const a = u * Math.PI * 2,
      fullness = 0.16 + 0.17 * v,
      folds = 1 + (0.015 + 0.04 * v) * Math.cos(a * 14 + 0.65 * v);
    return [Math.sin(a) * fullness * folds, 1.06 - v * 0.99, Math.cos(a) * fullness * 0.76 * folds];
  });
  const fabric = dress.clone();
  fabric.side = T.DoubleSide;
  mesh(person, skirt, fabric);
  oval(person, 0.169, 0.267, 0.114, dress, 0, 1.23, 0);
  oval(person, 0.061, 0.076, 0.06, skin, 0, 1.484, 0.004);
  const head = group(person, 0, 1.598, 0);
  head.rotation.set(0.13, -0.33, -0.035);
  const hair = new T.MeshStandardMaterial({ color: 0x211a16, roughness: 0.87 });
  const lip = new T.MeshStandardMaterial({ color: 0x814c3c, roughness: 0.85 });
  oval(head, 0.092, 0.124, 0.09, skin, 0, 0, 0.009);
  oval(head, 0.069, 0.066, 0.071, skin, 0, -0.055, 0.023);
  oval(head, 0.018, 0.032, 0.017, skin, 0, -0.014, 0.097);
  oval(head, 0.022, 0.009, 0.016, skin, 0, -0.032, 0.104);
  oval(head, 0.023, 0.004, 0.006, lip, 0, -0.06, 0.09);
  for (const side of [-1, 1]) {
    oval(head, 0.015, 0.03, 0.015, skin, side * 0.087, -0.016, 0.001);
    const brow = oval(head, 0.023, 0.0034, 0.005, hair, side * 0.039, 0.022, 0.089);
    brow.rotation.z = side * -0.12;
    const lash = oval(head, 0.019, 0.0024, 0.0035, hair, side * 0.04, 0.008, 0.09);
    lash.rotation.z = side * 0.08;
    const part = oval(head, 0.052, 0.093, 0.071, hair, side * 0.052, 0.042, -0.014);
    part.rotation.z = side * 0.26;
  }
  oval(head, 0.094, 0.102, 0.084, hair, 0, 0.036, -0.022);
  oval(head, 0.071, 0.061, 0.062, hair, 0.015, -0.015, -0.101);
  const shawlCloth = surfaceGeometry(30, 12, (u, v) => {
    const a = (u - 0.5) * Math.PI * 1.56,
      width = 0.203 * (1 - v * 0.34);
    return [
      Math.sin(a) * width,
      1.434 - 0.03 * Math.cos(a) - v * (0.19 + 0.145 * Math.max(0, Math.cos(a))),
      0.009 + Math.cos(a) * (0.14 - v * 0.035) + Math.sin(u * 45) * 0.003 * v,
    ];
  });
  const lace = shawl.clone();
  lace.side = T.DoubleSide;
  lace.color.setHex(0xd9c4a0);
  mesh(person, shawlCloth, lace);
  const trim = mat('rope');
  for (const side of [-1, 1]) {
    tube(
      person,
      [
        [side * 0.149, 1.439, 0.039],
        [side * 0.101, 1.374, 0.119],
        [0.003, 1.282, 0.143],
      ],
      0.0045,
      trim,
      9
    );
  }
  for (const sign of [-1, 1]) {
    const shoulder = group(person, sign * 0.148, 1.37, 0.002);
    shoulder.name = sign < 0 ? 'left receiving arm' : 'right receiving arm';
    const arm = group(shoulder, -shoulder.position.x, -shoulder.position.y, -shoulder.position.z);
    const sleeve = surfaceGeometry(24, 20, (u, v) => {
      const angle = u * Math.PI * 2;
      const elbow = Math.sin(v * Math.PI);
      const radius = (0.056 + 0.02 * elbow - v * 0.018) * (1 + 0.09 * Math.sin(angle * 8 + v * 2));
      return [
        sign * (0.148 + 0.047 * elbow + v * 0.029) + radius * Math.cos(angle),
        1.37 - v * 0.237 - 0.082 * elbow + radius * 0.7 * Math.sin(angle),
        0.002 + 0.282 * v + radius * 0.46 * Math.sin(angle),
      ];
    });
    mesh(arm, sleeve, lace);
    const cuff = oval(arm, 0.043, 0.034, 0.026, lace, sign * 0.177, 1.135, 0.283);
    cuff.rotation.x = 0.21;
    for (const d of [0, 0.012])
      tube(
        arm,
        [
          [sign * 0.14, 1.15, 0.277 + d],
          [sign * 0.169, 1.159, 0.278 + d],
          [sign * 0.207, 1.142, 0.276 + d],
        ],
        0.0032,
        trim,
        9
      );
    const palm = oval(arm, 0.032, 0.04, 0.057, skin, sign * 0.171, 1.13, 0.332);
    palm.rotation.z = sign * 0.28;
    for (let k = 0; k < 4; k++) {
      const y = 1.104 + k * 0.012,
        length = k === 1 || k === 2 ? 0.011 : 0;
      tube(
        arm,
        [
          [sign * 0.178, y, 0.345],
          [sign * 0.187, y - 0.009, 0.367],
          [sign * 0.174, y - 0.009, 0.389 + length],
          [sign * 0.152, y - 0.003, 0.39 + length],
        ],
        k === 0 ? 0.0068 : 0.0077,
        skin,
        8
      );
    }
    tube(
      arm,
      [
        [sign * 0.171, 1.143, 0.319],
        [sign * 0.178, 1.166, 0.34],
        [sign * 0.165, 1.17, 0.362],
        [sign * 0.149, 1.162, 0.371],
      ],
      0.01,
      skin,
      9
    );
  }
  return person;
}

export function carryingHands(parent: T.Group) {
  const hands = group(parent);
  const skin = new T.MeshStandardMaterial({ color: 0x98664d, roughness: 0.91 });
  const linen = mat('linen'),
    jacket = mat('blueCloth').clone();
  jacket.color.setHex(0x5f655b);
  for (const side of [-1, 1]) {
    const hand = group(hands);
    hand.name = side < 0 ? 'left carrying hand' : 'right carrying hand';
    rod(hand, [side * 0.48, -0.28, 0.75], [side * 0.225, -0.038, 0.243], 0.058, jacket, 18, 0.095);
    const cuff = rod(
      hand,
      [side * 0.236, -0.044, 0.257],
      [side * 0.205, -0.018, 0.208],
      0.052,
      linen,
      22,
      0.061
    );
    cuff.receiveShadow = true;
    rod(hand, [side * 0.212, -0.027, 0.216], [side * 0.151, 0.012, 0.137], 0.032, skin, 16, 0.039);
    const palm = oval(hand, 0.049, 0.024, 0.069, skin, side * 0.139, 0.019, 0.096);
    palm.rotation.z = side * -0.33;
    for (let i = 0; i < 4; i++) {
      const z = 0.1 - i * 0.022,
        y = 0.016 + i * 0.0008;
      tube(
        hand,
        [
          [side * 0.145, y, z],
          [side * 0.127, y - 0.006, z - 0.021],
          [side * 0.108, y + 0.002, z - 0.036],
          [side * 0.105, y + 0.018, z - 0.038],
        ],
        0.0085,
        skin,
        9
      );
    }
    tube(
      hand,
      [
        [side * 0.166, 0.018, 0.124],
        [side * 0.164, 0.045, 0.116],
        [side * 0.154, 0.066, 0.102],
        [side * 0.135, 0.072, 0.086],
      ],
      0.012,
      skin,
      9
    );
  }
  return hands;
}

export function printerTray(parent: T.Group) {
  const tray = group(parent);
  block(tray, 0.65, 0.021, 0.56, mat('walnut'), 0, 0.012, 0, 0.007);
  for (const side of [-1, 1]) block(tray, 0.031, 0.077, 0.56, mat('teak'), side * 0.311, 0.045, 0, 0.005);
  block(tray, 0.64, 0.081, 0.029, mat('teak'), 0, 0.046, -0.266, 0.005);
  for (const x of [-0.205, 0.205]) block(tray, 0.202, 0.032, 0.026, mat('teak'), x, 0.028, 0.266, 0.005);
  face(tray, 0.59, 0.5, mat('oxblood'), 0, 0.024, 0);
  const label = face(tray, 0.201, 0.062, print('tray-label'), 0, 0.036, 0.205);
  label.rotation.z = -0.015;
  return tray;
}

export function dispatchCase(parent: T.Group) {
  const c = group(parent);
  const leather = mat('leather');
  block(c, 0.61, 0.07, 0.45, leather, 0, 0.037, 0, 0.023);
  block(c, 0.56, 0.011, 0.395, mat('green'), 0, 0.076, 0, 0.01);
  const gusset = surfaceGeometry(40, 8, (u, v) => {
    const angle = u * 2 * Math.PI,
      cos = Math.cos(angle),
      sin = Math.sin(angle);
    const pleat = 1 + 0.036 * Math.sin(v * Math.PI * 3);
    return [
      Math.sign(cos) * Math.abs(cos) ** 0.3 * (0.287 - 0.012 * v) * pleat,
      0.051 + 0.104 * v,
      Math.sign(sin) * Math.abs(sin) ** 0.3 * (0.211 - 0.022 * v) * pleat,
    ];
  });
  const lining = leather.clone();
  lining.side = T.DoubleSide;
  mesh(c, gusset, lining);
  const flap = group(c, 0, 0.075, -0.212);
  flap.name = 'dispatch flap';
  block(flap, 0.6, 0.024, 0.419, leather, 0, 0, 0.201, 0.011);
  block(flap, 0.065, 0.016, 0.16, leather, 0, 0.02, 0.381, 0.005);
  block(flap, 0.077, 0.016, 0.046, mat('brass'), 0, 0.032, 0.411, 0.004);
  const tag = group(c, -0.152, 0.107, 0.239);
  tag.rotation.x = 0.72;
  tag.rotation.z = -0.07;
  block(tag, 0.229, 0.009, 0.081, mat('brass'), 0, 0, 0, 0.007);
  face(tag, 0.214, 0.066, print('marques'), 0, 0.005, 0);
  loop(c, 0.025, 0.003, mat('brass'), -0.245, 0.112, 0.215).rotation.x = 0.4;
  // The inside of an open letter case faces the player's hand. Give it a
  // document pocket, an expanding gusset and an attached carrying handle.
  block(flap, 0.517, 0.017, 0.152, mat('walnut'), 0, -0.018, 0.104, 0.006);
  for (const side of [-1, 1]) {
    block(c, 0.065, 0.034, 0.052, mat('brass'), side * 0.231, 0.042, 0.228, 0.007);
    block(flap, 0.029, 0.005, 0.321, mat('rope'), side * 0.272, -0.015, 0.174, 0.003);
    oval(flap, 0.011, 0.005, 0.011, mat('brass'), side * 0.235, -0.029, 0.148);
  }
  tube(
    c,
    [
      [-0.124, 0.047, 0.225],
      [-0.113, 0.047, 0.269],
      [-0.078, 0.043, 0.289],
      [0.077, 0.043, 0.289],
      [0.113, 0.047, 0.269],
      [0.124, 0.047, 0.225],
    ],
    0.015,
    leather,
    16
  );
  for (const s of [-1, 1]) block(c, 0.025, 0.045, 0.44, leather, s * 0.291, 0.089, 0, 0.006);
  flap.rotation.x = -1.51;
  return c;
}

export function handBell(parent: T.Group) {
  const bell = group(parent);
  const brass = mat('brass');
  lathe(
    bell,
    [
      [0, 0.021],
      [0.079, 0.009],
      [0.099, 0.003],
      [0.109, 0.007],
      [0.108, 0.015],
      [0.089, 0.027],
      [0.07, 0.05],
      [0.055, 0.086],
      [0.044, 0.119],
      [0.029, 0.137],
      [0, 0.143],
    ],
    brass
  );
  loop(bell, 0.105, 0.0032, mat('gilt'), 0, 0.012, 0);
  loop(bell, 0.059, 0.0023, mat('gilt'), 0, 0.078, 0);
  lathe(
    bell,
    [
      [0, 0.133],
      [0.032, 0.136],
      [0.029, 0.154],
      [0.017, 0.165],
      [0.016, 0.177],
      [0.024, 0.211],
      [0.022, 0.243],
      [0.034, 0.259],
      [0.031, 0.275],
      [0.013, 0.283],
      [0, 0.282],
    ],
    mat('walnut')
  );
  oval(bell, 0.019, 0.024, 0.019, mat('iron'), 0, 0.023, 0);
  return bell;
}

export function supper(parent: T.Group, covered: boolean) {
  const root = group(parent),
    tin = mat('pewter');
  lathe(
    root,
    [
      [0, 0.006],
      [0.121, 0.006],
      [0.161, 0.011],
      [0.198, 0.033],
      [0.203, 0.039],
      [0.199, 0.043],
      [0.161, 0.027],
      [0.117, 0.016],
      [0, 0.016],
    ],
    tin
  );
  if (covered) {
    lathe(
      root,
      [
        [0, 0.041],
        [0.19, 0.041],
        [0.177, 0.054],
        [0.136, 0.086],
        [0.077, 0.106],
        [0, 0.111],
      ],
      tin
    );
    oval(root, 0.025, 0.018, 0.025, mat('ebony'), 0, 0.118, 0);
    const spoon = group(root, 0.238, 0.014, 0.024);
    spoon.rotation.y = 0.21;
    oval(spoon, 0.027, 0.009, 0.043, tin, 0, 0, -0.106);
    rod(spoon, [0, 0, -0.084], [0.003, 0.004, 0.094], 0.0065, tin);
    oval(spoon, 0.014, 0.003, 0.027, tin, 0.003, 0.004, 0.107);
  } else {
    const bread = oval(root, 0.123, 0.054, 0.076, mat('rope'), 0.004, 0.058, -0.006);
    bread.rotation.y = 0.22;
    const cup = group(root, -0.229, 0, -0.03);
    lathe(
      cup,
      [
        [0, 0],
        [0.038, 0],
        [0.056, 0.12],
        [0.059, 0.128],
        [0.052, 0.127],
        [0.034, 0.016],
        [0, 0.016],
      ],
      mat('linen')
    );
    const handle = loop(cup, 0.031, 0.005, mat('linen'), -0.059, 0.077, 0);
    handle.rotation.x = 0;
    handle.scale.x = 0.73;
  }
  return root;
}

export function deskNotebook(parent: T.Group) {
  const book = group(parent),
    spine = group(book, -0.154, 0.036, 0);
  const left = group(spine),
    right = group(book),
    cover = group(book);
  const w = 0.314,
    d = 0.439;
  block(book, w, 0.029, d, mat('paper'), 0, 0.019, 0, 0.0025);
  block(cover, w + 0.019, 0.009, d + 0.018, mat('oxblood'), 0, 0.006, 0, 0.003);
  // The cover protrudes below both leaves and can be held without catching a page.
  block(cover, 0.174, 0.011, 0.067, mat('oxblood'), 0.078, 0.007, 0.235, 0.004);
  block(spine, w + 0.009, 0.011, d + 0.016, mat('oxblood'), 0.154, 0.002, 0, 0.004);
  face(spine, 0.194, 0.195, print('notebook'), 0.154, 0.009, -0.066);
  const leftFace = face(left, w, d, print('blank'), 0.154, -0.005, 0);
  leftFace.rotation.x = Math.PI / 2;
  leftFace.rotation.z = Math.PI;
  const rightFace = face(right, w, d, print('blank'), 0, 0.0345, 0);
  const tie = group(book);
  block(tie, 0.031, 0.0035, d + 0.015, mat('linen'), 0.103, 0.048, 0, 0.001);
  for (const side of [-1, 1]) {
    const looped = loop(tie, 0.033, 0.003, mat('linen'), 0.103 + side * 0.025, 0.052, 0.043);
    looped.scale.z = 0.52;
    looped.rotation.z = side * -0.27;
  }
  const page = canvas(512, 672);
  const leaf = new T.MeshStandardMaterial({ map: texture(page.canvas), roughness: 0.94, side: T.DoubleSide });
  rightFace.material = leaf;
  let previous = '';
  function inscribe(index: number, title: string, body: string, source: string) {
    const content = [index, title, body, source].join('\n');
    if (content === previous) return;
    previous = content;
    // The reconstruction uses a loose title proof. The historical first-edition
    // cover can be consulted here, across from the Berlin record.
    leftFace.material = print(index === 0 ? 'noli' : 'blank');
    page.fillStyle = '#e9d9b9';
    page.fillRect(0, 0, 512, 672);
    page.fillStyle = '#514132';
    page.strokeStyle = '#ad9878';
    page.strokeRect(27.5, 29.5, 457, 613);
    const paragraph = (text: string, y: number, font: string, leading: number) => {
      page.font = font;
      let row = '';
      for (const word of text.split(/\s+/)) {
        const next = row ? row + ' ' + word : word;
        if (row && page.measureText(next).width > 411) {
          page.fillText(row, 50, y);
          y += leading;
          row = word;
        } else row = next;
      }
      page.fillText(row, 50, y);
      return y + leading;
    };
    let y = paragraph(title, 93, 'bold 28px Georgia', 36) + 33;
    y = paragraph(body, y, '25px Georgia', 36) + 30;
    paragraph(source, y, 'italic 19px Georgia', 27);
    page.font = '18px Georgia';
    page.fillText(String(index + 1), 248, 617);
    leaf.map!.needsUpdate = true;
  }
  inscribe(0, 'Cuaderno', '', '');
  return { book, spine, tie, left, right, cover, inscribe };
}

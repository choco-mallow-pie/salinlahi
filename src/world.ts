import * as T from 'three';
import { bake, block, face, group, lathe, loop, oval, rod, tube, vec } from './art-geometry';
import { cellShell, groundContact, runner, trunk, writingTable } from './art-furniture';
import { mat } from './art-materials';
import { print, poemDraft } from './art-print';
import type { FragmentId } from './poem';
import { book, dipPen, flame, inkBottle, letter, oilLamp, pageStack, sheet, stoveProp } from './art-props';
import {
  berlinInterior,
  carryingHands,
  clinicInterior,
  deskNotebook,
  dispatchCase,
  handBell,
  printerTray,
  supper,
  waitingFamily,
} from './art-rooms';

export type WorldArt = {
  rooms: T.Group[];
  hub: T.Group[];
  twins: T.Group[];
  covers: T.Group[];
  clues: T.Group[];
  choices: T.Group[][];
  brazier: T.Group;
  pen: T.Group;
  notebook: T.Group;
  bookLeaves: [T.Group, T.Group, T.Group];
  lamp: T.Group;
  lid: T.Object3D;
  paper: T.Group;
  stove: T.Group;
  hollow: T.Group;
  family: T.Group;
  flames: { room: number; mesh: T.Object3D }[];
  anchors: {
    center: T.Vector3;
    arch: T.Vector3;
    receive: T.Vector3;
    desk: T.Vector3;
    stove: T.Vector3;
    seat: T.Vector3;
    seatLook: T.Vector3;
    title: T.Vector3;
    titleLook: T.Vector3;
  };
  colliders: { x: number; z: number; w: number; d: number }[];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  setMemory(id: number, phase: number, whatIf: boolean, visited?: boolean, burned?: boolean): void;
  setFort(step: number, lidOpen: boolean, penRest?: boolean, recordPage?: number): void;
  setPoemDraft(placed: readonly FragmentId[], step: number): void;
  inscribeRecord(page: number, heading: string, body: string, source: string): void;
  gesture(action: 'lamp' | 'hollow' | 'page'): void;
  tick(dt: number): void;
};

// Place the Berlin proof the same distance from the accessible desk edges
// as its Fort Santiago counterpart. This preserves close standing views.
const berlinProofRest = { x: -1.045, y: 1.01, z: .24, yaw: -.17 };

function titleProof(parent: T.Group) {
  const root = group(parent);
  const page = sheet(root, 'title-proof', 0.367, 0.494, 0, 0.004, 0, 0.009);
  const pos = page.geometry.getAttribute('position');
  for (let j = 0; j < pos.count; j++) {
    const curl = Math.max(0, (pos.getX(j) / 0.367 + pos.getZ(j) / 0.494 - 0.59) * 2.46);
    pos.setY(j, pos.getY(j) + curl * curl * 0.045);
    pos.setZ(j, pos.getZ(j) - curl * curl * 0.018);
  }
  page.geometry.computeVertexNormals();
  page.castShadow = true;
  page.name = 'Title-page proof';
  return root;
}

function woodDrawer(parent: T.Group) {
  const drawer = group(parent);
  const wood = mat('walnut');
  block(drawer, 0.58, 0.214, 0.49, wood, 0, 0.109, 0, 0.012);
  block(drawer, 0.61, 0.023, 0.51, mat('teak'), 0, 0.219, 0, 0.007);
  const movable = group(drawer, 0, 0.002, 0.245);
  movable.name = 'drawer front';
  block(movable, 0.535, 0.031, 0.396, wood, 0, 0.045, -0.184, 0.002);
  block(movable, 0.539, 0.151, 0.022, mat('teak'), 0, 0.111, 0.009, 0.009);
  for (const s of [-1, 1]) {
    block(movable, 0.016, 0.086, 0.368, mat('teak'), s * 0.253, 0.083, -0.174);
    oval(movable, 0.014, 0.012, 0.008, mat('brass'), s * 0.038, 0.121, 0.025);
  }
  const pull = loop(movable, 0.043, 0.0055, mat('brass'), 0, 0.107, 0.035);
  pull.rotation.x = 0.22;
  pull.scale.z = 0.57;
  return { drawer, movable };
}

function clinicBookings(parent: T.Group) {
  const root = group(parent);
  const pad = pageStack(root, 0.4, 0.29, 0.025, 0.004, 0.092, 'appointment', 0.036);
  pad.rotation.y = -0.045;
  const caseBody = block(root, 0.4, 0.042, 0.165, mat('leather'), -0.015, 0.024, -0.128, 0.017);
  caseBody.rotation.y = 0.08;
  const glasses = group(root, -0.01, 0.063, -0.12);
  glasses.rotation.y = -0.13;
  const lens = new T.MeshStandardMaterial({
    color: 0xa5bab1,
    metalness: 0.32,
    roughness: 0.19,
    transparent: true,
    opacity: 0.39,
    depthWrite: false,
  });
  for (const side of [-1, 1]) {
    loop(glasses, 0.057, 0.0039, mat('brass'), side * 0.075, 0.004);
    oval(glasses, 0.054, 0.002, 0.054, lens, side * 0.075, 0.004);
    rod(glasses, [side * 0.13, 0.005, 0], [side * 0.151, 0.009, 0.105], 0.003, mat('brass'), 8);
  }
  rod(glasses, [-0.021, 0.005, 0.001], [0.021, 0.005, 0.001], 0.004, mat('brass'), 8);
  return { root, pad };
}

function writingHands(parent: T.Group) {
  const hands = group(parent),
    skin = new T.MeshStandardMaterial({ color: 0x9d6950, roughness: 0.87 });
  for (const side of [-1, 1]) {
    const arm = group(hands, side < 0 ? 0.255 : 0.813, side < 0 ? 1.035 : 1.118, 0.415);
    const cuff = mat('linen');
    const sleeve = mat('blueCloth');
    rod(arm, [side * 0.61, -0.28, 0.98], [side * 0.155, -0.055, 0.28], 0.072, sleeve, 18, 0.106);
    rod(arm, [side * 0.159, -0.058, 0.288], [side * 0.04, 0, 0.104], 0.058, sleeve, 18, 0.073);
    for (const [dx, dy, dz] of [
      [0.069, -0.005, 0.151],
      [0.144, -0.049, 0.262],
    ]) {
      const crease = oval(arm, 0.061, 0.041, 0.018, sleeve, side * dx, dy, dz);
      crease.rotation.set(-0.48, side * 0.44, side * 0.21);
    }
    rod(arm, [side * 0.066, -0.015, 0.145], [side * 0.029, 0.005, 0.083], 0.047, cuff, 18, 0.059);
    const palm = oval(arm, 0.055, 0.025, 0.074, skin, 0, 0, 0.037);
    palm.rotation.z = side * -0.23;
    for (let n = 0; n < 4; n++) {
      const x = (n - 1.5) * 0.025,
        grip = side > 0 ? 0.027 : 0;
      tube(
        arm,
        [
          [x, 0, -0.006],
          [x - side * 0.009, 0.005 + grip, -0.052],
          [x - side * 0.017, -0.002 + grip * 0.4, -0.094 + Math.abs(n - 1.5) * 0.009],
          [x - side * 0.024, -0.009 - grip * 0.4, -0.098 + Math.abs(n - 1.5) * 0.009],
        ],
        0.0095,
        skin,
        8
      );
    }
    tube(
      arm,
      [
        [-side * 0.033, 0.007, 0.052],
        [-side * 0.058, 0.025, 0.018],
        [-side * 0.059, 0.012, -0.033],
      ],
      0.013,
      skin
    );
  }
  return hands;
}

export function buildWorld(scene: T.Scene): WorldArt {
  const rooms = ['Fort Santiago, Manila', 'Berlin', 'Hong Kong'].map((name, i) => {
    const room = group(scene, i * 500, 0, 0);
    room.name = name;
    room.visible = i === 0;
    return room;
  });
  const [fort, berlin, hongKong] = rooms;
  const gate = cellShell(fort);
  const chest = trunk(fort);
  chest.position.set(-1.81, 0.012, -0.17);
  chest.rotation.y = 0.093;
  groundContact(fort, -1.8, 0.003, -0.16, 1.45, 0.89);
  const desk = writingTable(fort, 3.08, 1.42, 0.98, 'cell');
  desk.position.set(0.69, 0, -0.04);
  groundContact(fort, 0.69, 0.001, -0.04, 3.5, 1.83);
  runner(fort, 0.94, 0.63, 0.55, 0.981, 0.245, 'blotter');

  const hub = [titleProof(fort), letter(fort)];
  hub[0].name = 'The Berlin proof';
  hub[0].position.set(-0.43, 0.982, 0.1);
  hub[0].rotation.y = -0.17;
  hub[0].scale.setScalar(1.13);
  hub[1].name = 'The sealed envelope';
  hub[1].position.set(1.31, 0.982, 0.32);
  hub[1].rotation.y = 0.12;
  hub[1].scale.setScalar(1.18);
  const ink = inkBottle(fort, 0.99, 0.982, -0.05);
  ink.scale.setScalar(0.82);
  const pen = dipPen(fort);
  pen.name = 'Steel-nib pen';
  const rest = group(fort, 0.992, 0.983, 0.151);
  rest.rotation.y = 1.1;
  block(rest, 0.172, 0.014, 0.081, mat('walnut'), 0, 0.009, 0, 0.007);
  for (const side of [-1, 1]) {
    rod(rest, [side * 0.058, 0.015, -0.031], [side * 0.058, 0.035, -0.015], 0.004, mat('brass'));
    rod(rest, [side * 0.058, 0.035, 0.016], [side * 0.058, 0.015, 0.032], 0.004, mat('brass'));
  }
  const hands = writingHands(fort);
  const record = deskNotebook(fort);
  record.book.position.set(0.58, 0.986, -0.48);
  record.book.name = 'Tied notebook';
  bake(hub[1]);

  const lamp = oilLamp(fort);
  lamp.root.position.set(-0.63, 0.982, -0.48);
  lamp.root.name = 'Lit oil lamp';
  lamp.root.scale.setScalar(1.06);
  const stove = stoveProp(fort);
  const stoveStart = vec(1.96, 0.982, -0.15);
  stove.name = 'Alcohol stove';
  stove.position.copy(stoveStart);
  stove.rotation.y = -0.12;
  const lid = stove.getObjectByName('hinged lid')!;
  const hollow = stove.getObjectByName('inner well') as T.Group;
  const plate = supper(fort, true);
  plate.position.set(1.64, 0.983, -0.49);
  plate.rotation.y = -0.05;
  groundContact(fort, 1.96, 0.982, -0.15, 0.44, 0.43);
  const stoveRing = mat('linen').clone();
  stoveRing.color.setHex(0xb6a486);
  loop(fort, 0.151, 0.005, stoveRing, stoveStart.x, 0.983, stoveStart.z);
  const folded = block(stove, 0.12, 0.009, 0.089, mat('paper'), 0.004, 0.123, 0.007, 0.002);
  folded.rotation.set(0.08, 0.27, 0.045);
  const paper = group(fort, 0.52, 1.002, 0.31);
  paper.name = 'The untitled farewell';
  paper.rotation.y = 0.08;
  const draft = sheet(paper, 'unfinished', 0.339, 0.488, 0, 0.001, 0, 0.005);
  const writing = sheet(paper, 'farewell', 0.339, 0.488, 0, 0.0023, 0, 0.005);
  // Reveal the completed sheet in the same direction as the nib. The earlier
  // lines on the draft and the completed texture occupy precisely the same place.
  const triangles = writing.geometry.index!,
    columns: number[] = [];
  for (let x = 0; x < 22; x++)
    for (let z = 0; z < 22; z++)
      for (let k = 0; k < 6; k++) columns.push(triangles.getX((z * 22 + x) * 6 + k));
  writing.geometry.setIndex(columns);
  const family = waitingFamily(fort);
  family.name = 'The family at the doorway';
  const receivingArms = ['left receiving arm', 'right receiving arm'].map((n) => family.getObjectByName(n)!);
  const carrying = carryingHands(fort);
  const carryingPalms = carrying.children.slice();

  bake(gate);
  receivingArms.forEach((o) => bake(o));
  carryingPalms.forEach((o) => bake(o));
  bake(family, receivingArms);
  bake(lid);
  bake(hollow);
  bake(stove, [lid, hollow, folded]);
  bake(lamp.root, [lamp.fire]);
  bake(pen);
  hands.children.forEach((hand) => bake(hand));
  bake(record.spine, [record.left]);
  bake(record.tie);
  bake(record.book, [record.spine, record.right, record.cover, record.tie]);
  bake(fort, [...hub, paper, pen, hands, record.book, stove, family, carrying, gate, lamp.root]);

  const twins = hub.map((o, i) => {
    const twin = o.clone(true);
    rooms[i + 1].add(twin);
    twin.scale.copy(o.scale);
    twin.position.set(i === 0 ? berlinProofRest.x : -0.7, i === 0 ? berlinProofRest.y : 1.006, i === 0 ? berlinProofRest.z : -0.43);
    twin.rotation.y = i === 0 ? berlinProofRest.yaw : -0.12;
    return twin;
  });

  // Berlin's raised type tray and Hong Kong's open shutters read before the captions.
  const guests = berlinInterior(berlin);
  const { shadow: patient, handle: clinicHandle } = clinicInterior(hongKong);
  writingTable(berlin, 2.91, 1.59, 1, 'berlin');
  writingTable(hongKong, 2.91, 1.59, 1, 'home');
  block(berlin, 2.66, 0.006, 1.43, mat('green'), 0, 1.003, 0, 0.003);
  const meal = supper(berlin, false);
  meal.position.set(0.86, 1.009, -0.51);
  meal.scale.setScalar(0.86);
  runner(hongKong, 1.61, 1.04, -0.12, 1.001, 0.16, 'blotter');
  // Berlin's choice now has a physically present, lit brazier.
  // Burning the Noli is an explicitly hypothetical path, not historical fact.
  const brazier = group(berlin, -0.97, 1.009, -0.51);
  brazier.name = 'Berlin manuscript fire';
  const castIron = mat('iron');
  for (const side of [-1, 1]) {
    rod(brazier, [side * .137, .01, -.12], [side * .175, .115, -.139], .012, castIron, 8);
    rod(brazier, [side * .137, .01, .12], [side * .175, .115, .139], .012, castIron, 8);
  }
  lathe(brazier, [[.07,.025],[.17,.036],[.207,.085],[.215,.127],[.205,.142]],
    castIron, 0, 0, 0, 24);
  loop(brazier, .209, .011, mat('brass'), 0, .137, 0);
  const embers = new T.MeshStandardMaterial({
    color: 0x9d3d18, emissive: 0xdf4f09, emissiveIntensity: .76,
    roughness: .99, metalness: 0,
  });
  const charcoal = new T.MeshStandardMaterial({ color: 0x211e1a, roughness: 1 });
  for (let i = 0; i < 18; i++) {
    const a = i * 2.39996, r = .045 + (i % 5) * .022;
    const coal = oval(brazier, .033 + (i % 3) * .005, .018,
      .028 + (i % 4) * .004, i % 3 ? charcoal : embers,
      Math.cos(a) * r, .113 + (i % 3) * .009, Math.sin(a) * r);
    coal.rotation.y = a;
  }
  const brazierFire = flame(brazier, 0, .138, 0);
  brazierFire.scale.setScalar(1.12);
  // A second flame only intensifies when the imagined burning is chosen.
  const blaze = flame(brazier, -.044, .145, .026);
  blaze.scale.setScalar(0.0001);
  const ash = group(brazier, 0, .152, 0);
  ash.name = 'Charred imagined manuscript';
  const charred = new T.MeshStandardMaterial({
    color: 0x2c241e, roughness: 1, side: T.DoubleSide,
  });
  for (let i = 0; i < 7; i++) {
    const fleck = block(ash, .046 + (i % 3) * .027, .004, .083 - (i % 3) * .014,
      charred, Math.sin(i * 2.4) * .104, .006 * (i % 3), Math.cos(i * 2.4) * .076);
    fleck.rotation.y = i * .82;
  }
  ash.visible = false;
  bake(ash);
  // Sparks are only part of the imagined fire, not a transition-screen effect.
  const sparks = group(brazier);
  sparks.name = 'Burning paper sparks';
  const sparkInk = new T.MeshBasicMaterial({ color: 0xffb86c, toneMapped: false });
  const motes: T.Mesh[] = [];
  for (let i = 0; i < 11; i++) {
    const mote = oval(sparks, .007, .009, .007, sparkInk, 0, 0, 0);
    mote.castShadow = mote.receiveShadow = false;
    motes.push(mote);
  }
  bake(brazier, [brazierFire, blaze, ash, sparks]);
  const flames = [{ room: 0, mesh: lamp.fire }, { room: 1, mesh: brazierFire }];
  const manuscript = pageStack(berlin, 0.481, 0.49, 0.025, 1.008, 0.125, 'galley', 0.073);
  manuscript.name = 'The handwritten manuscript';
  for (const side of [-1, 1])
    tube(
      manuscript,
      [
        [side * 0.11, 0.001, 0.238],
        [side * 0.162, 0.002, 0.287],
        [side * 0.225, 0.002, 0.277],
        [side * 0.25, 0.001, 0.32],
      ],
      0.0045,
      mat('oxblood'),
      12
    );
  const proof = group(berlin);
  const loosePage = sheet(proof, 'galley', 0.505, 0.526, 0, 0.001, 0, 0.008);
  proof.name = 'Loose top sheet of the manuscript';
  const loan = group(berlin, 0, 1.085, 0.13);
  loan.name = 'Viola’s printer’s loan';
  pageStack(loan, 0.323, 0.167, 0, 0, 0, 'loan', 0.0025);
  const { drawer, movable: drawerFront } = woodDrawer(berlin);
  drawer.name = 'Manuscript drawer';
  drawer.position.set(0.37, 0.789, 0.634);
  drawer.scale.set(1.04, 0.89, 0.88);
  const edges = block(drawerFront, 0.451, 0.028, 0.06, mat('paper'), 0, 0.192, 0.01, 0.002);
  const curled = twins[0].getObjectByName('Title-page proof') as T.Mesh;
  const homeProof = hub[0].getObjectByName('Title-page proof') as T.Mesh;
  const tray = printerTray(berlin);
  tray.name = 'Printer’s tray';
  tray.position.set(0.86, 1.004, 0.15);
  tray.rotation.y = -0.06;
  tray.scale.z = 1.23;

  const ledger = group(hongKong);
  block(ledger, 0.575, 0.011, 0.55, mat('green'), 0, 0.005, 0, 0.004);
  block(ledger, 0.552, 0.036, 0.53, mat('paper'), 0, 0.027, 0, 0.005);
  face(ledger, 0.532, 0.504, print('appointment'), 0, 0.0456, 0);
  const ledgerHinge = group(ledger, -0.282, 0.049, 0);
  block(ledgerHinge, 0.575, 0.012, 0.552, mat('green'), 0.282, 0, 0, 0.004);
  face(ledgerHinge, 0.506, 0.488, print('ledger'), 0.283, 0.0066, 0);
  const inside = face(ledgerHinge, 0.549, 0.523, print('appointment'), 0.282, -0.0066, 0);
  inside.rotation.x = Math.PI / 2;
  ledger.name = 'Clinic ledger';
  ledger.position.set(0, 1.064, 0.125);
  const packet = group(hongKong, 0, 1.003, 0.13);
  packet.name = 'Two sealed letters';
  const privateLetter = letter(packet, 'family-seal');
  const publicLetter = letter(packet, 'public-seal');
  for (const envelope of [privateLetter, publicLetter]) {
    envelope.scale.setScalar(0.88);
    bake(envelope);
  }
  const { root: trialLenses } = clinicBookings(hongKong);
  trialLenses.name = 'Trial lenses';
  trialLenses.position.set(1.05, 1.007, -0.52);
  trialLenses.scale.setScalar(0.76);
  trialLenses.rotation.y = -0.1;
  const bell = handBell(hongKong);
  bell.name = 'Brass handbell';
  const lunch = group(hongKong, -1.14, 1.005, -0.28);
  const tin = block(lunch, 0.285, 0.128, 0.19, mat('linen'), 0, 0.066, 0, 0.035);
  tin.rotation.y = 0.075;
  for (const side of [-1, 1])
    tube(
      lunch,
      [
        [side * 0.118, 0.131, -0.063],
        [side * 0.068, 0.141, -0.017],
        [0, 0.151, 0.008],
        [side * 0.042, 0.167, 0.029],
        [side * 0.047, 0.157, 0.007],
      ],
      0.008,
      mat('rope'),
      12
    );
  const linen = group(packet);
  for (const [w, d] of [
    [0.033, 0.231],
    [0.367, 0.025],
  ])
    block(linen, w, 0.003, d, mat('linen'), 0, 0.039, 0, 0.001);
  const dispatch = dispatchCase(hongKong);
  dispatch.name = 'Dr. Marques’s bag';
  dispatch.position.set(0.992, 1.005, 0.18);
  dispatch.rotation.y = -0.055;
  const dispatchFlap = dispatch.getObjectByName('dispatch flap')!;

  const covers = [proof, ledger],
    clues = [loan, packet],
    choices = [
      [drawer, tray],
      [bell, dispatch],
    ];
  for (const o of [manuscript, loan, tray, ledgerHinge, bell, dispatchFlap, guests, patient, clinicHandle])
    bake(o);
  bake(drawerFront, [edges]);
  bake(drawer, [drawerFront]);
  bake(ledger, [ledgerHinge]);
  bake(dispatch, [dispatchFlap]);
  for (const [i, room] of [berlin, hongKong].entries()) {
    for (const [x, z, w, d] of [
      [0, 0.12, 0.66, 0.61],
      [-0.95, 0.19, 0.67, 0.54],
      [0.95, 0.14, 0.67, 0.55],
    ])
      groundContact(room, x, 1.001, z, w, d);
    bake(room, [
      twins[i],
      covers[i],
      clues[i],
      ...choices[i],
      ...(i === 0 ? [guests, manuscript, brazier] : [patient, clinicHandle]),
    ]);
  }

  const phases = [0, 0],
    alternatives = [false, false];
  let burnedWhatIf = false, burning = 0, emberTime = 0;
  const lifts = [0, 0],
    reads = [0, 0],
    deliveries = [0, 0],
    retreats = [0, 0];
  let fortStep = 0,
    fortOpen = false,
    penAtRest = false,
    recordPage = -1;
  let open = 0,
    arrival = 0,
    handoff = 0,
    departed = 0,
    restAmount = 0,
    bookOpen = 0;
  let writingBeat = 0,
    warmth = 0,
    examine = 0,
    touchPage = 0;
  const approach = (value: number, target: boolean, amount: number) =>
    target ? Math.min(1, value + amount) : Math.max(0, value - amount);
  const ease = (t: number) => t * t * (3 - 2 * t);
  const arc = (t: number) => Math.sin(Math.PI * t);
  const recipient = vec(1.92, 1.034, -0.845);
  const penStroke = new T.Vector3();
  function tick(dt: number) {
    for (let i = 0; i < 2; i++) {
      lifts[i] = approach(lifts[i], phases[i] >= 1, dt * 1.35);
      reads[i] = approach(reads[i], phases[i] >= 2, dt * 1.45);
      deliveries[i] = approach(deliveries[i], phases[i] >= 3, dt * 0.94);
      retreats[i] = approach(retreats[i], alternatives[i], dt * 1.08);
    }
    burning = approach(burning, burnedWhatIf, dt * .73);
    emberTime += dt;
    const lift = ease(lifts[0]),
      read = ease(reads[0]),
      sent = ease(deliveries[0]),
      burn = ease(burning),
      stow = ease(retreats[0]) * (1 - burn);
    manuscript.position.set(
      0.025 + 0.344 * stow - 0.995 * burn,
      1.008 - 0.105 * stow + 0.105 * arc(stow) + 0.135 * burn + 0.17 * arc(burn),
      0.125 + 0.494 * stow - 0.62 * burn
    );
    manuscript.scale.set(1 - .88 * burn, (1 - 0.44 * stow) * (1 - .94 * burn), 1 - .85 * burn);
    manuscript.visible = burn < .985;
    proof.visible = burn < .81;
    ash.visible = burn > .81;
    blaze.scale.setScalar(burn > .02 ? .8 + 1.7 * Math.sin(burn * Math.PI * .72) : .0001);
    motes.forEach((mote, i) => {
      const flight = (emberTime * .58 + i * .173) % 1;
      const visible = burn > .11 && flight < .91;
      mote.visible = visible;
      mote.position.set(
        Math.sin(i * 9.12 + flight * 4.7) * (.022 + .13 * flight),
        .17 + .58 * flight,
        Math.cos(i * 7.15 + flight * 4) * (.026 + .12 * flight)
      );
      const a = visible ? Math.sin(Math.PI * flight) * Math.min(1, burn * 2) : 0;
      mote.scale.set(.006 * a, .010 * a, .006 * a);
    });
    proof.position.set(
      0.025 - 0.496 * lift + 0.846 * stow,
      1.108 - 0.096 * lift - 0.1 * stow + 0.2 * arc(lift) + 0.12 * arc(stow),
      0.125 + 0.067 * lift + 0.422 * stow
    );
    proof.rotation.set(0.53 * arc(lift), -0.08 - 0.105 * lift + 0.17 * stow, 0.06 * arc(lift));
    loosePage.material = lift > 0.81 ? print('blank') : print('galley');
    loan.visible = phases[0] > 0 && burning < .82;
    loan.position.set(
      0.022 - 0.262 * read + 1.045 * sent,
      1.091 - 0.076 * read + 0.22 * arc(read) + 0.036 * sent + 0.21 * arc(sent),
      0.125 + 0.428 * read - 0.285 * sent
    );
    loan.rotation.set(0.7 * arc(read), -0.06 + 0.12 * read - 0.13 * sent, 0);
    twins[0].position.set(
      T.MathUtils.lerp(berlinProofRest.x, .86, sent),
      T.MathUtils.lerp(berlinProofRest.y, 1.039, sent) + .186 * arc(sent),
      T.MathUtils.lerp(berlinProofRest.z, .151, sent)
    );
    twins[0].rotation.set(.12 * arc(sent), berlinProofRest.yaw * (1 - sent), -.03 * arc(sent));
    tray.rotation.y = -0.06 * (1 - sent);
    drawerFront.position.z = 0.289 - 0.039 * stow + 0.226 * arc(stow);
    edges.visible = stow > 0.6;
    guests.visible = stow < 0.71 && burn < .75;

    const lifted = ease(lifts[1]),
      studied = ease(reads[1]),
      entrusted = ease(deliveries[1]),
      alternate = ease(retreats[1]);
    const aloft = lifted * (1 - alternate);
    ledger.position.set(0.03 + 0.36 * aloft, 1.087 - 0.064 * aloft + 0.19 * arc(aloft), 0.125 - 0.54 * aloft);
    ledger.rotation.set(0.15 * arc(aloft), -0.045 + 0.12 * aloft * (1 - entrusted), -0.07 * arc(aloft));
    ledgerHinge.rotation.z = (Math.PI - 0.035) * lifted * (1 - entrusted);
    packet.visible = phases[1] > 0 && alternate < 0.978;
    const spread = (0.41 * lifted + 0.59 * studied) * (1 - entrusted) * (1 - alternate);
    privateLetter.position.set(-0.049 - 0.118 * spread, 0.001, -0.017 - 0.052 * spread);
    privateLetter.rotation.y = 0.06 + 0.11 * spread;
    publicLetter.position.set(0.049 + 0.128 * spread, 0.029, 0.015 + 0.064 * spread);
    publicLetter.rotation.y = -0.055 - 0.13 * spread;
    packet.position.set(
      -0.039 * studied * (1 - alternate) + 1.033 * entrusted,
      1.02 + 0.2 * arc(studied) * (1 - entrusted) + 0.185 * arc(entrusted) + 0.074 * entrusted,
      0.126 + 0.13 * studied * (1 - alternate) - 0.089 * entrusted
    );
    packet.rotation.set(0.64 * arc(studied), 0.06 * studied - 0.105 * entrusted, 0);
    linen.visible = entrusted > 0.27;
    linen.position.y = 0.029;
    dispatchFlap.position.y = 0.075 + 0.093 * entrusted;
    const buckle = T.MathUtils.smoothstep(entrusted, 0.65, 1);
    dispatchFlap.rotation.x = -1.51 + 1.52 * buckle;
    bell.position.set(
      0.627 - 0.538 * alternate,
      1.022 + 0.123 * alternate + 0.196 * arc(alternate),
      0.46 - 0.291 * alternate
    );
    bell.rotation.set(
      0.35 * arc(alternate),
      0.08,
      -0.59 * arc(alternate) * Math.cos(alternate * Math.PI * 4)
    );
    patient.position.y = 1.096 + 0.3 * alternate;
    patient.scale.y = 1 + 0.2 * alternate;
    clinicHandle.rotation.z = 0.49 * alternate;

    open = approach(open, fortOpen && fortStep < 4, dt * 1.35);
    const waiting = (fortStep === 3 && !fortOpen) || fortStep === 4;
    arrival = approach(arrival, waiting, dt * 0.8);
    handoff = approach(handoff, fortStep >= 4, dt * 0.6);
    departed = approach(departed, fortStep >= 5, dt * 0.96);
    restAmount = approach(restAmount, penAtRest, dt * 1.42);
    bookOpen = approach(bookOpen, recordPage >= 0, dt * 1.36);
    warmth = Math.max(0, warmth - dt * 0.7);
    examine = Math.max(0, examine - dt * 0.57);
    touchPage = Math.max(0, touchPage - dt * 0.82);
    writingBeat = Math.max(0, writingBeat - (dt >= 2.5 ? 1 : dt * 0.21));
    const age = 1 - writingBeat;
    const inscription = T.MathUtils.smoothstep(age, 0.28, 0.82);
    writing.geometry.setDrawRange(0, Math.ceil(inscription * 22) * 22 * 6);
    const scribble = writingBeat ? arc(1 - writingBeat) : 0;
    const move = Math.max(0, ease(restAmount) - T.MathUtils.smoothstep(scribble, 0.06, 0.25));
    pen.position.set(
      0.752 + 0.24 * move + 0.115 * (1 - writingBeat) * scribble,
      1.108 - 0.084 * move + 0.061 * arc(move),
      0.321 - 0.17 * move + 0.073 * scribble
    );
    pen.rotation.set(
      0,
      2.87 - 1.77 * move,
      -0.408 * (1 - move) + 0.043 * scribble * Math.sin(writingBeat * 65)
    );
    if (writingBeat > 0) {
      const toInk = arc(T.MathUtils.smoothstep(age, 0, 0.26));
      const toLine = T.MathUtils.smoothstep(age, 0.15, 0.3) * (1 - T.MathUtils.smoothstep(age, 0.82, 0.98));
      pen.position.lerp(penStroke.set(1.124, 1.212, -0.008), toInk);
      pen.position.lerp(
        penStroke.set(0.595 + 0.238 * inscription, 1.098, 0.579 + 0.004 * Math.sin(age * 95)),
        toLine
      );
      pen.rotation.y = T.MathUtils.lerp(pen.rotation.y, 2.88, toLine);
      pen.rotation.z = T.MathUtils.lerp(pen.rotation.z, -0.42 + 0.025 * Math.sin(age * 96), toLine);
    }
    hands.visible = move < 0.997 || warmth > 0 || touchPage > 0;
    hands.position.set(0, -0.055 * move, 0.45 * move);
    const warm = arc(warmth);
    hands.children[0].position.set(0.255 - 0.82 * warm, 1.035 + 0.19 * warm, 0.415 - 0.79 * warm);
    if (writingBeat > 0)
      hands.children[1].position.set(pen.position.x + 0.061, pen.position.y + 0.01, pen.position.z + 0.095);
    else hands.children[1].position.set(0.813, 1.118, 0.415);
    hands.children[1].visible = move < 0.997 || touchPage > 0;
    hands.children[0].visible = move < 0.997 || warmth > 0;
    paper.rotation.x = -0.019 * arc(touchPage);
    record.spine.rotation.z = (Math.PI - 0.028) * ease(bookOpen);
    record.tie.visible = bookOpen < 0.15;
    record.left.visible = bookOpen > 0.6;
    record.right.visible = bookOpen > 0.2;
    const taken = ease(open),
      gone = ease(departed),
      carried = ease(handoff);
    lid.position.set(0.035 * taken, 0.241 - 0.183 * taken + 0.16 * arc(taken), -0.143 + 0.654 * taken);
    lid.rotation.x = -Math.PI * taken;
    lid.rotation.z = fortStep === 0 && !fortOpen ? 0.039 : 0;
    folded.visible = fortStep >= 3;
    gate.rotation.y = 1.13 * ease(arrival);
    family.visible = waiting || (fortStep === 5 && departed < 1);
    stove.visible = departed < 1;
    const atDesk = T.MathUtils.smoothstep(arrival, 0.2, 1);
    family.position.set(
      2.22 - 0.3 * atDesk,
      0.018 * arc(atDesk) * Math.sin(atDesk * 22),
      -3.84 + 2.61 * atDesk
    );
    family.rotation.y = fortStep === 5 ? -1.19 * gone : 0.08 * (1 - atDesk);
    stove.position.lerpVectors(stoveStart, recipient, carried);
    stove.position.y += 0.3 * Math.sin(Math.PI * carried);
    stove.position.z -= 2.61 * gone;
    stove.position.x += 0.3 * gone;
    if (fortStep >= 5) {
      stove.position.x = family.position.x + 0.385 * Math.sin(family.rotation.y);
      stove.position.z = family.position.z + 0.385 * Math.cos(family.rotation.y);
    }
    stove.rotation.x = 0.23 * arc(examine);
    stove.rotation.y = -0.12 + 0.38 * carried + (fortStep === 5 ? family.rotation.y : 0);
    stove.rotation.z = 0.055 * Math.sin(Math.PI * carried) + 0.16 * arc(examine);
    stove.scale.setScalar(1 - 0.13 * carried);
    const release = T.MathUtils.smoothstep(handoff, 0.78, 1);
    carrying.visible = fortStep === 4 && handoff < 1;
    carrying.position.copy(stove.position);
    carrying.quaternion.copy(stove.quaternion);
    carrying.scale.copy(stove.scale);
    const reach = T.MathUtils.smoothstep(handoff, 0, 0.2);
    carryingPalms.forEach((hand, i) => {
      const side = i === 0 ? -1 : 1;
      hand.position.set(
        side * ((1 - reach) * 0.07 + release * 0.24),
        -(1 - reach) * 0.15 - release * 0.27,
        (1 - reach) * 0.18 + 0.6 * release
      );
      hand.rotation.z = side * release * 0.25;
    });
    receivingArms.forEach((arm, i) => {
      arm.rotation.y = (i === 0 ? -1 : 1) * (1 - release) * 0.18;
      arm.rotation.x = 0.08 * (1 - release);
    });
  }

  function setMemory(id: number, phase: number, whatIf: boolean, visited = phase > 0, burned = false) {
    phases[id] = phase;
    if (id === 0) burnedWhatIf = whatIf && phase === 2 && burned;
    alternatives[id] = whatIf && phase === 2;
    if (id === 0) {
      homeProof.material = print(phase === 3 ? 'proof-signed' : visited ? 'title-proof' : 'proof-back');
      curled.material = print(phase === 3 ? 'proof-signed' : 'title-proof');
    }
    // The proof remains at the same yaw before and after its first visit.
    // Its material can change while the room is hidden; its alignment cannot.
    hub[id].rotation.y = id === 0 ? berlinProofRest.yaw : visited ? 0 : 0.12;
    if (!visited && phase === 0) lifts[id] = reads[id] = deliveries[id] = retreats[id] = 0;
    tick(0);
  }
  function setFort(step: number, lidOpen: boolean, penRest = true, page = -1) {
    if (step === 1 && fortStep === 0) writingBeat = 1;
    fortStep = step;
    fortOpen = lidOpen;
    penAtRest = penRest;
    recordPage = page;
    writing.visible = step >= 1;
    paper.visible = step < 2;
    if (!penRest && step === 0) open = arrival = handoff = departed = restAmount = bookOpen = writingBeat = 0;
    tick(0);
  }
  function gesture(action: 'lamp' | 'hollow' | 'page') {
    if (action === 'lamp') warmth = 1;
    else if (action === 'hollow') examine = 1;
    else touchPage = 1;
  }
  setMemory(0, 0, false);
  setMemory(1, 0, false);
  setFort(0, false, false);
  scene.updateMatrixWorld(true);
  return {
    rooms,
    hub,
    twins,
    covers,
    clues,
    choices,
    brazier,
    pen,
    notebook: record.book,
    bookLeaves: [record.left, record.right, record.cover],
    lid,
    lamp: lamp.root,
    inscribeRecord: record.inscribe,
    gesture,
    paper,
    stove,
    hollow,
    family,
    flames,
    setFort,
    setPoemDraft(placed, step) { draft.material = step === 0 && placed.length < 4 ? poemDraft(placed) : print('unfinished'); },
    setMemory,
    tick,
    anchors: {
      center: vec(0.15, 1.12, -0.32),
      arch: vec(2.22, 2, -3.35),
      receive: recipient,
      desk: vec(0.52, 1.002, 0.31),
      stove: vec(1.96, 1.222, -0.15),
      seat: vec(0.0, 1.94, 3),
      seatLook: vec(0.18, 1.04, -0.4),
      title: vec(0.03, 1.73, 2.73),
      titleLook: vec(-0.37, 1.3, -0.49),
    },
    colliders: [
      { x: 0.69, z: -0.04, w: 3.08, d: 1.42 },
      { x: -1.81, z: -0.17, w: 1.15, d: 0.68 },
      { x: -1.73, z: -2.7, w: 2.18, d: 0.96 },
    ],
    bounds: { minX: -3.82, maxX: 3.82, minZ: -3.17, maxZ: 3.16 },
  };
}

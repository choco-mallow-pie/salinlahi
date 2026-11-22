import * as T from 'three';

export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function canvas(width: number, height = width) {
  const element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  return element.getContext('2d')!;
}

export function texture(c: HTMLCanvasElement, color = true, tile = false) {
  const map = new T.CanvasTexture(c);
  if (color) map.colorSpace = T.SRGBColorSpace;
  if (tile) map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

// Interpolated, periodic fields keep adjacent masonry and timber modules seamless.
function field(random: () => number, cols: number, rows: number) {
  const values = new Float32Array(cols * rows).map(() => random());
  return (u: number, v: number) => {
    const x = (u - Math.floor(u)) * cols,
      y = (v - Math.floor(v)) * rows;
    const i = Math.floor(x),
      j = Math.floor(y);
    let a = x - i,
      b = y - j;
    a *= a * (3 - 2 * a);
    b *= b * (3 - 2 * b);
    const row = j * cols,
      next = ((j + 1) % rows) * cols,
      ix = (i + 1) % cols;
    return (
      (values[row + i] * (1 - a) + values[row + ix] * a) * (1 - b) +
      (values[next + i] * (1 - a) + values[next + ix] * a) * b
    );
  };
}

type Grain =
  | 'wood'
  | 'wall'
  | 'stone'
  | 'floor'
  | 'brass'
  | 'iron'
  | 'cloth'
  | 'leather'
  | 'paper'
  | 'chalkboard';
const cache = new Map<string, T.MeshStandardMaterial>();
const sat = (v: number) => Math.max(0, Math.min(1, v));

function surface(kind: Grain, seed: number, base: number[], hi: number[], size: number) {
  const random = seeded(seed),
    index = field(random, 7, 7),
    medium = field(random, 23, 17);
  const grain = field(random, 78, 78),
    streak = field(random, 44, 6);
  const fibres = field(random, 4, 55),
    fineFibre = field(random, 12, 139);
  const verdigris = [62, 96, 79];
  const color = canvas(size),
    relief = canvas(size);
  const albedo = color.createImageData(size, size),
    packed = relief.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size,
        a = index(u, v),
        b = medium(u, v),
        c = grain(u, v);
      const jitter = random() - 0.5;
      let tone = 0.45,
        h = 0.55,
        r = 0.87,
        patina = 0;
      if (kind === 'wall' || kind === 'floor') {
        const floor = kind === 'floor';
        const yy = v * (floor ? 4 : 8) + (b - 0.5) * (floor ? 0.025 : 0.075) + (c - 0.5) * 0.026;
        const row = Math.floor(yy);
        const xx = u * (floor ? 3 : 5) + (Math.abs(row) % 2) * 0.5 + (a - 0.5) * 0.065 + (c - 0.5) * 0.035;
        const fx = xx - Math.floor(xx),
          fy = yy - Math.floor(yy);
        const distance = Math.min(Math.min(fx, 1 - fx) * 1.52, fy, 1 - fy);
        const ridge = sat((distance - 0.006) / (floor ? 0.035 : 0.07));
        const variation = Math.sin((Math.floor(xx) + 7) * 24.65 + row * 117.23) * 0.065;
        const granite =
          0.53 + (a - 0.5) * 0.23 + (b - 0.5) * 0.19 + (c - 0.5) * 0.22 + jitter * 0.15 + variation;
        if (floor) {
          tone = 0.28 * (1 - ridge) + granite * ridge;
          h = 0.3 + ridge * 0.3 + (c - 0.5) * 0.13 + jitter * 0.07;
          r = 0.75 + b * 0.18 - a * 0.13;
        } else {
          // Exposed tuff courses interrupt large irregular islands of limewash.
          const plaster = sat((a * 0.63 + b * 0.27 + c * 0.1 - 0.3) * 9);
          const edge = 1 - Math.min(1, Math.abs(plaster - 0.5) * 2);
          const damp = sat((0.45 - a) * 3.4) * streak(u, v) * 0.14;
          tone =
            (0.3 * (1 - ridge) + granite * ridge) * (1 - plaster) +
            (0.64 + (a - 0.5) * 0.22 + (b - 0.5) * 0.15 + (c - 0.5) * 0.14 + jitter * 0.09) * plaster -
            edge * 0.045 -
            damp;
          h =
            (0.26 + ridge * 0.25) * (1 - plaster) +
            (0.64 + b * 0.07) * plaster +
            (c - 0.5) * 0.085 +
            jitter * 0.07;
        }
      } else if (kind === 'wood') {
        const knotX = u - 0.34,
          knotY = (v - 0.63) * 2.2;
        const knot = Math.exp(-(knotX * knotX * 16 + knotY * knotY * 80));
        const bend =
          0.046 * Math.sin(u * 6.283 + v * 6.28) +
          (a - 0.5) * 0.04 +
          knot * 0.083 +
          0.007 * Math.sin(u * 12.56 + v * 12.56);
        const sweep = v + bend;
        const phase = sweep * 27 + (a - 0.5) * 1.1;
        const vein = Math.pow(0.5 + 0.5 * Math.cos(phase * 6.283), 9);
        const ray = fibres(u, sweep),
          micro = fineFibre(u, sweep);
        const pore = sat((0.44 - ray) * 3) * (0.4 + micro * 0.6);
        tone =
          0.52 +
          (a - 0.5) * 0.23 +
          (b - 0.5) * 0.14 +
          (ray - 0.5) * 0.17 +
          (micro - 0.5) * 0.095 -
          vein * 0.081 -
          pore * 0.091 +
          jitter * 0.055;
        h = 0.52 + (ray - 0.5) * 0.066 - vein * 0.035 - pore * 0.051 + jitter * 0.035;
        r = 0.72 + (b - 0.5) * 0.2 + vein * 0.052;
      } else if (kind === 'stone') {
        tone = 0.5 + (a - 0.5) * 0.24 + (b - 0.5) * 0.32 + (c - 0.5) * 0.4 + jitter * 0.27;
        const pit = c < 0.255 && a < 0.62 ? 0.2 : 0;
        h = 0.53 + (b - 0.5) * 0.19 + (c - 0.5) * 0.37 + jitter * 0.23 - pit;
        tone -= pit;
      } else if (kind === 'brass' || kind === 'iron') {
        const lines = Math.sin(v * 6.283 * 110 + (a - 0.5) * 0.6);
        tone = 0.53 + (a - 0.5) * 0.28 + (b - 0.5) * 0.28 + (c - 0.5) * 0.16 + jitter * 0.09 + lines * 0.022;
        h = 0.5 + (b - 0.5) * 0.075 + jitter * 0.1 + lines * 0.027;
        r = 0.64 + (b - 0.5) * 0.27 + (c - 0.5) * 0.13;
        patina = kind === 'brass' ? sat((0.38 - (a * 0.6 + b * 0.4)) * 4) * 0.55 : 0;
      } else if (kind === 'cloth') {
        const warp = Math.sin((u * 6.283 * size) / 4),
          weft = Math.sin((v * 6.283 * size) / 4);
        const weave = ((x >> 1) + (y >> 1)) % 2 ? warp : weft;
        tone = 0.53 + (a - 0.5) * 0.19 + (b - 0.5) * 0.15 + weave * 0.105 + jitter * 0.08;
        h = 0.5 + weave * 0.18 + jitter * 0.055;
      } else if (kind === 'paper') {
        tone = 0.62 + (a - 0.5) * 0.22 + (b - 0.5) * 0.08 + (c - 0.5) * 0.1 + jitter * 0.08;
        h = 0.5 + (b - 0.5) * 0.13 + jitter * 0.19;
      } else if (kind === 'chalkboard') {
        tone = 0.37 + (a - 0.5) * 0.28 + b * 0.13 + Math.sin((u + v * 0.2) * 36) * 0.025 + jitter * 0.16;
        h = 0.46 + (c - 0.5) * 0.13 + jitter * 0.14;
      } else {
        tone = 0.49 + (a - 0.5) * 0.18 + (b - 0.5) * 0.15 + (c - 0.5) * 0.28 + jitter * 0.18;
        h = 0.5 + (c - 0.5) * 0.3 + jitter * 0.19;
      }
      const i = 4 * (y * size + x);
      for (let ch = 0; ch < 3; ch++) {
        const value = base[ch] + (hi[ch] - base[ch]) * sat(tone);
        albedo.data[i + ch] = value * (1 - patina) + verdigris[ch] * patina;
      }
      albedo.data[i + 3] = 255;
      packed.data[i] = 255 * sat(h);
      packed.data[i + 1] = 255 * sat(r);
      packed.data[i + 2] = 235;
      packed.data[i + 3] = 255;
    }
  }
  color.putImageData(albedo, 0, 0);
  relief.putImageData(packed, 0, 0);
  if (kind === 'wood') {
    for (let k = 0; k < 140; k++) {
      const x = random() * size,
        y = random() * size,
        l = (0.01 + random() ** 3 * 0.17) * size;
      color.lineWidth = random() * 0.85 + 0.22;
      color.strokeStyle = random() < 0.45 ? 'rgba(244,197,127,.21)' : 'rgba(36,22,14,.18)';
      color.beginPath();
      color.moveTo(x, y);
      color.lineTo(x + l, y + (random() - 0.5) * 1.8);
      color.stroke();
    }
  }
  const detail = texture(relief.canvas, false, true);
  return { map: texture(color.canvas, true, true), bumpMap: detail, roughnessMap: detail };
}

const roles = {
  walnut: ['wood', 21, [29, 23, 18], [143, 107, 76], 0.0025, 0],
  teak: ['wood', 51, [49, 38, 27], [175, 140, 99], 0.0025, 0],
  ebony: ['wood', 82, [19, 17, 15], [80, 61, 44], 0.0022, 0],
  wall: ['wall', 128, [97, 98, 86], [202, 193, 175], 0.011, 0],
  block: ['stone', 92, [84, 84, 77], [182, 175, 151], 0.024, 0],
  floor: ['floor', 34, [44, 50, 48], [153, 153, 137], 0.027, 0],
  brass: ['brass', 52, [66, 50, 28], [215, 177, 111], 0.0015, 0.66],
  gilt: ['brass', 91, [134, 89, 35], [253, 214, 139], 0.0015, 0.52],
  pewter: ['iron', 37, [62, 66, 64], [177, 177, 156], 0.004, 0.5],
  iron: ['iron', 12, [24, 23, 21], [81, 78, 70], 0.008, 0.5],
  rope: ['cloth', 31, [96, 65, 34], [193, 154, 98], 0.012, 0],
  linen: ['cloth', 27, [121, 109, 83], [236, 222, 184], 0.01, 0],
  blueCloth: ['cloth', 73, [31, 45, 44], [127, 145, 127], 0.01, 0],
  leather: ['leather', 15, [48, 24, 15], [140, 78, 43], 0.009, 0],
  green: ['leather', 65, [24, 44, 35], [84, 112, 79], 0.007, 0],
  oxblood: ['leather', 14, [59, 24, 21], [136, 68, 54], 0.007, 0],
  paper: ['paper', 50, [149, 111, 65], [247, 229, 187], 0.003, 0],
  slate: ['chalkboard', 17, [30, 47, 43], [93, 115, 102], 0.004, 0],
} as const;

export type Role = keyof typeof roles;
export function mat(name: Role) {
  const old = cache.get(name);
  if (old) return old;
  const [kind, seed, dark, light, bumpScale, metalness] = roles[name];
  const size = name === 'wall' ? 768 : name === 'floor' || name === 'walnut' || name === 'teak' ? 512 : 256;
  const maps = surface(kind, seed, [...dark], [...light], size);
  const shared: Partial<Record<Role, Role>> = {
    gilt: 'brass',
    pewter: 'iron',
    ebony: 'walnut',
    green: 'leather',
    oxblood: 'leather',
    blueCloth: 'linen',
    rope: 'linen',
  };
  if (shared[name]) {
    maps.bumpMap.dispose();
    const relief = mat(shared[name]!).bumpMap!;
    maps.bumpMap = relief as T.CanvasTexture;
    maps.roughnessMap = maps.bumpMap;
  }
  const material = new T.MeshStandardMaterial({ ...maps, metalness, roughness: 1, bumpScale });
  material.name = name;
  cache.set(name, material);
  return material;
}

export function inkMaterial(c: CanvasRenderingContext2D, side: T.Side = T.FrontSide) {
  return new T.MeshStandardMaterial({
    map: texture(c.canvas),
    roughness: 0.88,
    side,
    bumpMap: mat('paper').bumpMap,
    bumpScale: 0.0015,
  });
}

import * as T from 'three';
import { fragments, verses, type FragmentId } from './poem';
import { canvas, inkMaterial, seeded, texture } from './art-materials';

type C = CanvasRenderingContext2D;
const inks = new Map<string, T.Material>();
const serif = 'Georgia, "Times New Roman", serif';
const script = '"Segoe Script", "Lucida Handwriting", Georgia, cursive';

function fibre(c: C, dark = false) {
  const { width: w, height: h } = c.canvas,
    r = seeded(673);
  const grad = c.createRadialGradient(w * 0.45, h * 0.43, 10, w * 0.48, h * 0.5, w * 0.87);
  grad.addColorStop(0, dark ? '#486052' : '#ead8b5');
  grad.addColorStop(0.6, dark ? '#344d42' : '#dfc99f');
  grad.addColorStop(1, dark ? '#23382f' : '#b18c5d');
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h * 0.035; i++) {
    c.fillStyle = i % 3 === 0 ? 'rgba(255,244,206,.14)' : 'rgba(59,42,22,.095)';
    c.fillRect(r() * w, r() * h, r() * 1.5 + 0.45, r() * 2.3 + 0.45);
  }
  for (let i = 0; i < 24; i++) {
    const x = r() * w,
      y = r() * h,
      rad = (0.015 + r() * 0.08) * w;
    const bleed = c.createRadialGradient(x, y, 0, x, y, rad);
    bleed.addColorStop(0, 'rgba(104,70,38,.085)');
    bleed.addColorStop(1, 'rgba(70,42,23,0)');
    c.fillStyle = bleed;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}

function line(c: C, x: number, y: number, x1: number, y1: number, color: string, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x1, y1);
  c.stroke();
}
function label(
  c: C,
  word: string,
  x: number,
  y: number,
  size: number,
  font = serif,
  weight = '',
  align: CanvasTextAlign = 'center'
) {
  c.font = weight + ' ' + size + 'px ' + font;
  c.textAlign = align;
  c.fillText(word, x, y);
}
function diamond(c: C, x: number, y: number, r: number) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.lineTo(x + r * 0.7, y);
  c.lineTo(x, y + r);
  c.lineTo(x - r * 0.7, y);
  c.closePath();
  c.fill();
}
function surround(c: C, color: string, pad: number) {
  const w = c.canvas.width,
    h = c.canvas.height;
  c.strokeStyle = color;
  c.lineWidth = 2.2;
  c.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  c.lineWidth = 0.8;
  c.strokeRect(pad + 5, pad + 5, w - pad * 2 - 10, h - pad * 2 - 10);
  c.fillStyle = color;
  for (const x of [pad + 10, w - pad - 10]) for (const y of [pad + 10, h - pad - 10]) diamond(c, x, y, 5);
}

// A copperplate-style reconstruction of a moth, built up from mirrored
// silhouette, veins, eyespots and crosshatching. Used as the book's frontispiece.
export function moth(c: C, x: number, y: number, scale: number, ink = '#504231', paper = '#c7ad84') {
  const r = seeded(195);
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.beginPath();
    c.moveTo(2, 4);
    c.bezierCurveTo(27, -16, 52, -43, 94, -44);
    c.bezierCurveTo(87, -23, 83, -10, 72, 0);
    c.quadraticCurveTo(69, 6, 56, 7);
    c.bezierCurveTo(69, 16, 72, 24, 66, 36);
    c.quadraticCurveTo(55, 34, 50, 38);
    c.quadraticCurveTo(42, 39, 37, 34);
    c.bezierCurveTo(26, 31, 15, 22, 4, 13);
    c.closePath();
    c.fillStyle = paper;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 2.2;
    c.stroke();
    c.save();
    c.clip();
    for (let k = 0; k < 52; k++) {
      const t = k / 51;
      c.strokeStyle = ink;
      c.globalAlpha = 0.23 + r() * 0.22;
      c.lineWidth = 0.45 + r() * 0.5;
      c.beginPath();
      c.moveTo(3, 5);
      c.quadraticCurveTo(35, -8 + t * 22, 96, -45 + t * 58);
      c.stroke();
      c.beginPath();
      c.moveTo(7, 9);
      c.quadraticCurveTo(30, 21 + t * 8, 71, 9 + t * 44);
      c.stroke();
    }
    c.globalAlpha = 1;
    for (let k = 0; k < 15; k++) {
      c.beginPath();
      c.moveTo(24 + k * 3.7, -50);
      c.bezierCurveTo(39 + k * 3, -27, 41 + k * 2, -14, 32 + k * 3, 2);
      c.strokeStyle = ink;
      c.globalAlpha = k % 4 === 0 ? 0.6 : 0.2;
      c.lineWidth = k % 4 === 0 ? 1.5 : 0.65;
      c.stroke();
    }
    c.globalAlpha = 1;
    for (const [a, b, rx, ry] of [
      [68, -21, 5.5, 3.7],
      [51, 21, 6.4, 4.7],
    ]) {
      c.beginPath();
      c.ellipse(a, b, rx, ry, -0.42, 0, Math.PI * 2);
      c.fillStyle = ink;
      c.fill();
      c.beginPath();
      c.ellipse(a + 1, b - 1, rx * 0.55, ry * 0.48, -0.42, 0, Math.PI * 2);
      c.fillStyle = paper;
      c.fill();
    }
    c.restore();
    c.strokeStyle = ink;
    c.globalAlpha = 1;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(0, -4);
    c.bezierCurveTo(2, -15, 11, -16, 14, -24);
    c.stroke();
    c.restore();
  }
  c.fillStyle = ink;
  c.beginPath();
  c.ellipse(0, 8, 4, 14, -0.02, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(0, -4, 5, 6.2, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

// The line work suggests an occupied page without inventing a quotation
// from the lost classroom copy or from the historical manuscript.
function writingMarks(c: C, x: number, y: number, width: number, px: number, seed: number) {
  const random = seeded(seed);
  let n = 0;
  while (n < width - 12) {
    const word = Math.min(width - n, px * (2 + random() * 4.1));
    c.strokeStyle = 'rgba(69,52,38,.72)';
    c.lineWidth = px * 0.097;
    c.beginPath();
    c.moveTo(x + n, y);
    for (let t = 0; t < word - 1; t += px * 0.4) {
      const asc = (random() < 0.23 ? 0.73 : 0.32) * px;
      c.bezierCurveTo(
        x + n + t + px * 0.12,
        y - asc,
        x + n + t + px * 0.43,
        y - asc,
        x + n + t + px * 0.28,
        y - px * 0.04
      );
      c.quadraticCurveTo(x + n + t + px * 0.29, y + px * 0.23, x + n + t + px * 0.43, y);
    }
    c.stroke();
    n += word + px * (0.53 + random() * 0.45);
  }
}
function manuscriptLines(
  c: C,
  lines: string[],
  x: number,
  y: number,
  step: number,
  size: number,
  align: CanvasTextAlign = 'left'
) {
  lines.forEach((text, i) => label(c, text, x + (i % 3) * 1.1, y + i * step, size, script, 'italic', align));
}

const slipText = [
  ['Mis sueños cuando apenas', 'muchacho adolescente,', 'mis sueños cuando joven'],
  ['Yo muero cuando veo', 'que el cielo se colora', 'y al fin anuncia el día'],
  ['Aroma, luz, colores,', 'rumor, canto, gemido,', 'Constante repitiendo'],
  ['Adiós, padres y hermanos,', 'trozos del alma mía,', 'Amigos de la infancia'],
];

export type Print =
  | 'fables'
  | 'fable-open'
  | 'noli'
  | 'salome'
  | 'letter'
  | 'family-seal'
  | 'public-seal'
  | 'loan'
  | 'galley'
  | 'title-proof'
  | 'proof-back'
  | 'proof-signed'
  | 'marques'
  | 'tray-label'
  | 'notebook'
  | 'ledger'
  | 'appointment'
  | 'eyes'
  | 'farewell'
  | 'unfinished'
  | 'note'
  | 'escape'
  | 'slate'
  | 'compass'
  | 'blank'
  | 'stove'
  | 'ink'
  | 'slip0'
  | 'slip1'
  | 'slip2'
  | 'slip3';
export function print(kind: Print) {
  const old = inks.get(kind);
  if (old) return old;
  const wide =
    kind === 'fable-open' ||
    kind === 'slate' ||
    kind === 'stove' ||
    kind === 'ink' ||
    kind.startsWith('slip') ||
    ['letter', 'family-seal', 'public-seal', 'loan', 'appointment', 'marques', 'tray-label'].includes(kind) ||
    kind === 'note';
  const c = canvas(512, wide ? 330 : kind === 'compass' ? 512 : 640);
  const w = c.canvas.width,
    h = c.canvas.height;
  fibre(c, kind === 'fables' || kind === 'slate' || kind === 'ledger');
  c.fillStyle = '#45352a';
  if (kind === 'fables') {
    surround(c, '#c1a15f', 22);
    surround(c, '#96774a', 39);
    c.fillStyle = '#e0c483';
    label(c, 'EL AMIGO', w / 2, 115, 43, serif);
    label(c, 'DE LOS NIÑOS', w / 2, 160, 28, serif);
    line(c, 144, 192, 368, 192, '#bda065', 1.4);
    moth(c, 256, 324, 1.86, '#d5b978', '#52604a');
    c.fillStyle = '#dbbc7c';
    diamond(c, w / 2, 455, 8);
    label(c, 'LECTURAS', w / 2, 520, 19, serif);
  } else if (kind === 'fable-open') {
    line(c, 256, 0, 256, h, 'rgba(79,53,34,.42)', 3.5);
    c.fillStyle = '#5c4937';
    label(c, 'EL AMIGO DE LOS NIÑOS', 130, 38, 11);
    label(c, 'La mariposa', 130, 80, 24, serif, 'italic');
    line(c, 62, 95, 196, 95, '#8d7754');
    for (let i = 0; i < 10; i++)
      writingMarks(c, 34, 121 + i * 14, 184 - (i % 4 === 3 ? 24 : 0), 7.8, 1005 + i * 79);
    label(c, '—  24  —', 131, 297, 9);
    c.strokeStyle = '#887458';
    c.lineWidth = 0.8;
    c.strokeRect(278, 38, 210, 244);
    moth(c, 382, 153, 0.98);
    label(c, 'Lámina IV', 382, 245, 12, serif, 'italic');
    label(c, '—  25  —', 382, 297, 9);
  } else if (kind === 'noli') {
    surround(c, '#937c59', 18);
    c.fillStyle = '#46382a';
    label(c, 'NOLI', 256, 165, 78);
    label(c, 'ME TÁNGERE', 256, 230, 44);
    line(c, 105, 274, 408, 274, '#796447', 1.5);
    diamond(c, 256, 274, 6);
    label(c, 'Novela filipina', 256, 338, 31, script, 'italic');
    label(c, 'José Rizal', 256, 469, 45, script, 'italic');
    label(c, 'MANUSCRITO', 256, 567, 14);
  } else if (kind === 'salome') {
    c.fillStyle = '#433325';
    label(c, 'Elías y Salomé', 253, 94, 43, script, 'italic');
    line(c, 99, 122, 399, 119, '#63513c', 1.5);
    for (let i = 0; i < 14; i++)
      writingMarks(c, 53, 169 + i * 27, 392 - (i % 5 === 4 ? 62 : 0), 15.5, 1063 + i * 79);
    c.strokeStyle = '#9b422e';
    c.lineWidth = 3.7;
    c.beginPath();
    c.moveTo(445, 130);
    c.quadraticCurveTo(418, 297, 82, 526);
    c.stroke();
    label(c, 'J. R.', 421, 586, 28, script, 'italic');
  } else if (kind === 'title-proof' || kind === 'proof-signed' || kind === 'proof-back') {
    c.save();
    if (kind === 'proof-back') {
      c.translate(w, 0);
      c.scale(-1, 1);
      c.globalAlpha = 0.34;
    }
    label(c, 'J. RIZAL', w / 2, 82, 25);
    label(c, 'NOLI ME TÁNGERE.', w / 2, 227, 45, serif, 'bold');
    label(c, '(NOVELA TAGALA.)', w / 2, 290, 23);
    line(c, 212, 347, 300, 347, '#74634f', 1.5);
    label(c, 'BERLIN.', w / 2, 540, 22);
    label(c, 'Berliner Buchdruckerei-Actien-Gesellschaft.', w / 2, 570, 17);
    c.restore();
    if (kind === 'proof-signed') {
      c.fillStyle = '#615b50';
      label(c, 'J. R.', 429, 419, 41, script, 'italic');
      line(c, 395, 430, 458, 410, '#615b50', 2.8);
    }
  } else if (kind === 'galley') {
    label(c, 'Capítulo primero', w / 2, 65, 34, script, 'italic');
    label(c, 'Una reunión', w / 2, 106, 27, script, 'italic');
    for (let i = 0; i < 18; i++) writingMarks(c, 48, 153 + i * 24, i % 6 === 5 ? 265 : 400, 14, 37 + i * 11);
  } else if (kind === 'loan') {
    surround(c, '#847451', 14);
    c.fillStyle = '#2d251d';
    label(c, 'KOSTEN-ANSCHLAG', w / 2, 67, 23);
    line(c, 130, 84, 382, 84, '#987e56', 1);
    label(c, '2.000 ejemplares', w / 2, 171, 46, serif, 'bold');
    c.fillStyle = '#484338';
    label(c, 'Viola — préstamo', w / 2, 265, 48, script, 'italic');
  } else if (kind === 'marques') {
    c.fillStyle = '#bb9b5b';
    c.fillRect(0, 0, w, h);
    surround(c, '#635032', 16);
    c.fillStyle = '#2f291d';
    label(c, 'L. P. Marques', w / 2, 195, 62, serif, 'italic');
  } else if (kind === 'tray-label') {
    surround(c, '#78664d', 20);
    label(c, 'Zur Druckerei', w / 2, 199, 62, script, 'italic');
  } else if (kind === 'notebook') {
    surround(c, '#695c46', 25);
    label(c, 'Cuaderno', w / 2, 264, 65, script, 'italic');
    label(c, 'J. Rizal', w / 2, 390, 36, script, 'italic');
  } else if (kind === 'ledger') {
    surround(c, '#b79960', 27);
    c.fillStyle = '#e1cb91';
    label(c, 'CONSULTAS', w / 2, 238, 49);
    diamond(c, w / 2, 281, 7);
    label(c, 'J. RIZAL', w / 2, 331, 27);
    label(c, 'HONG KONG', w / 2, 519, 18);
  } else if (kind === 'appointment') {
    label(c, 'Consultas del día', w / 2, 58, 31, script, 'italic');
    for (let i = 0; i < 5; i++) {
      const y = 94 + 42 * i;
      line(c, 48, y + 10, 461, y + 10, '#ab9978', 1);
      label(c, 8 + i + '.00', 66, y, 16, script);
      if (i < 3) writingMarks(c, 132, y, 244 - i * 31, 16, 67 + i * 49);
    }
  } else if (kind === 'eyes') {
    for (const [i, row] of ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P'].entries())
      label(c, row, w / 2, 125 + i * 74, 110 / (1 + i * 0.47), 'Georgia', 'bold');
    line(c, 137, 538, 375, 538, '#973e32', 6);
  } else if (kind === 'farewell' || kind === 'unfinished') {
    const reverse = [
      'Y cuando en noche oscura se envuelva el cementerio,',
      'y solos sólo muertos queden velando allí,',
      'no turbes su reposo, no turbes el misterio,',
      'tal vez acordes oigas de cítara o salterio,',
      'soy yo, querida Patria, yo que te canto a ti.',
      'Y cuando ya mi tumba de todos olvidada',
      'no tenga cruz ni piedra que marquen su lugar,',
      'deja que la are el hombre, la esparza con la azada,',
      'y mis cenizas, antes que vuelvan a la nada,',
      'el polvo de tu alfombra que vayan a formar.',
      'Entonces nada importa me pongas en olvido,',
      'tu atmósfera, tu espacio, tus valles cruzaré,',
      'vibrante y limpia nota seré para tu oído,',
      'aroma, luz, colores, rumor, canto, gemido,',
      'constante repitiendo la esencia de mi fe.',
      'Mi patria idolatrada, dolor de mis dolores,',
      'querida Filipinas, oye el postrer adiós.',
      'Ahí te dejo todo, mis padres, mis amores.',
      'Voy donde no hay esclavos, verdugos ni opresores,',
      'donde la fe no mata, donde el que reina es Dios.',
      'Adiós, padres y hermanos, trozos del alma mía,',
      'amigos de la infancia en el perdido hogar,',
      'dad gracias que descanso del fatigoso día;',
      'adiós, dulce extranjera, mi amiga, mi alegría,',
    ];
    if (kind === 'farewell') reverse.push('¡Adiós, queridos seres, morir es descansar!');
    c.fillStyle = '#4e4032';
    for (let j = 0; j < reverse.length; j++)
      label(c, reverse[j], 27, 40 + j * 22.1 + Math.floor(j / 5) * 9, 17.5, script, 'italic', 'left');
  } else if (kind === 'letter' || kind === 'family-seal' || kind === 'public-seal') {
    const flap = '#9c7a52';
    line(c, 0, 0, w * 0.52, h * 0.68, flap, 2);
    line(c, w, 0.8, w * 0.52, h * 0.68, flap, 2);
    line(c, 0, h, w * 0.34, h * 0.47, '#baa082', 1.4);
    line(c, w, h, w * 0.68, h * 0.47, '#baa082', 1.4);
    c.fillStyle = '#4c382a';
    if (kind === 'letter') {
      label(c, 'Al Gobernador General', w * 0.5, h * 0.24, 35, script, 'italic');
      label(c, 'Hong Kong · 21 junio 1892', w * 0.48, h * 0.87, 22, script, 'italic');
    } else {
      label(
        c,
        kind === 'public-seal' ? 'A los filipinos' : 'A mi familia',
        w * 0.51,
        85,
        44,
        script,
        'italic'
      );
      label(c, 'Publíquense estas cartas', w * 0.5, h * 0.82, 21, serif, 'italic');
      label(c, 'después de mi muerte.', w * 0.5, h * 0.92, 21, serif, 'italic');
    }
  } else if (kind === 'note' || kind.startsWith('slip')) {
    c.fillStyle = '#493a2b';
    const lines =
      kind === 'note'
        ? ['Adiós, Patria adorada,', 'región del sol querida,', 'Perla del mar de oriente…']
        : slipText[Number(kind.slice(-1))];
    manuscriptLines(c, lines, 42, 100, 57, 31);
    if (kind === 'note') label(c, 'J. R.', 419, 289, 31, script, 'italic');
  } else if (kind === 'escape') {
    c.fillStyle = '#564532';
    label(c, 'Dapitan', 257, 95, 38, script, 'italic');
    // Coastal passing lines, jetty and rhumb marks of a pocket route sketch.
    c.strokeStyle = '#827755';
    c.lineWidth = 2.1;
    c.beginPath();
    c.moveTo(55, 173);
    for (let i = 0; i < 30; i++)
      c.lineTo(139 + Math.sin(i * 0.32) * 32 + Math.sin(i * 0.97) * 14, 155 + i * 12);
    c.stroke();
    c.setLineDash([7, 6]);
    c.beginPath();
    c.moveTo(148, 441);
    c.bezierCurveTo(302, 338, 282, 226, 431, 167);
    c.stroke();
    c.setLineDash([]);
    label(c, 'Mar de Mindanao', 298, 370, 18, serif, 'italic');
    label(c, 'N', 414, 120, 19);
    line(c, 414, 129, 414, 167, '#716044');
    label(c, 'Costa del norte', 256, 549, 22, script, 'italic');
  } else if (kind === 'slate') {
    const rand = seeded(45);
    c.fillStyle = 'rgba(42,55,52,.63)';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 135; i++) {
      line(c, rand() * w, rand() * h, rand() * w, rand() * h, 'rgba(232,227,194,.035)', 0.6 + rand() * 2);
    }
    c.fillStyle = '#d6d4b8';
    label(c, 'A   B   C', 60, 91, 49, script, '', 'left');
    line(c, 60, 112, 275, 108, 'rgba(216,208,176,.62)', 2.2);
    label(c, '2 + 3 = 5', 68, 182, 33, script, '', 'left');
    label(c, '4 + 4 = 8', 70, 239, 31, script, '', 'left');
    c.strokeStyle = '#c9cbb5';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(342, 225);
    c.lineTo(430, 111);
    c.lineTo(432, 225);
    c.closePath();
    c.stroke();
    line(c, 416, 225, 416, 209, '#b8c3ad', 2);
    line(c, 416, 209, 432, 209, '#b8c3ad', 2);
    label(c, 'a', 393, 249, 20, script);
    label(c, 'b', 453, 175, 22, script);
  } else if (kind === 'compass') {
    c.fillStyle = '#464634';
    const cx = 256,
      cy = 256,
      R = 231;
    for (let i = 0; i < 120; i++) {
      const a = (i * Math.PI) / 60;
      const r = R - (i % 10 === 0 ? 27 : i % 5 === 0 ? 19 : 9);
      line(
        c,
        cx + Math.sin(a) * r,
        cy - Math.cos(a) * r,
        cx + Math.sin(a) * R,
        cy - Math.cos(a) * R,
        '#514931',
        i % 5 === 0 ? 2.4 : 1.15
      );
    }
    for (const r of [185, 216, 234]) {
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.strokeStyle = '#655b43';
      c.lineWidth = 1.6;
      c.stroke();
    }
    for (let k = 0; k < 8; k++) {
      c.save();
      c.translate(cx, cy);
      c.rotate((k * Math.PI) / 4);
      c.beginPath();
      c.moveTo(0, -(k % 2 ? 100 : 138));
      c.lineTo(-17, 0);
      c.lineTo(0, 14);
      c.fillStyle = '#475447';
      c.fill();
      c.beginPath();
      c.moveTo(0, -(k % 2 ? 100 : 138));
      c.lineTo(17, 0);
      c.lineTo(0, 14);
      c.fillStyle = '#a8946c';
      c.fill();
      c.restore();
    }
    ['N', 'E', 'S', 'O'].forEach((s, i) => {
      const a = (i * Math.PI) / 2;
      c.fillStyle = '#3c4134';
      label(c, s, cx + Math.sin(a) * 158, cy - Math.cos(a) * 158 + 12, 34);
    });
  } else if (kind === 'stove') {
    c.fillStyle = '#594025';
    surround(c, '#7f613c', 14);
    label(c, 'COCINILLA', 256, 166, 58);
    label(c, 'DE ALCOHOL', 256, 234, 27);
  } else if (kind === 'ink') {
    c.fillStyle = '#4c402d';
    surround(c, '#796442', 18);
    label(c, 'TINTA', 256, 188, 78);
  }
  const m = inkMaterial(c, T.DoubleSide);
  m.name = 'Printed ' + kind;
  if (kind === 'noli') {
    const fallback = m.map;
    // Rizal's cover is the one image players carry unchanged between two rooms.
    new T.TextureLoader().load(import.meta.env.BASE_URL + 'scenery/noli-cover.jpg', (engraving) => {
      engraving.colorSpace = T.SRGBColorSpace;
      engraving.anisotropy = 4;
      m.map = engraving;
      m.color.setRGB(1.12, 0.97, 0.73);
      m.needsUpdate = true;
      fallback?.dispose();
    });
  }
  inks.set(kind, m);
  return m;
}

export function featherMaterial() {
  const old = inks.get('feather');
  if (old) return old;
  const c = canvas(192, 512),
    r = seeded(53);
  const color = c.createLinearGradient(0, 0, 192, 0);
  color.addColorStop(0, '#8e7960');
  color.addColorStop(0.08, '#c6b79a');
  color.addColorStop(0.46, '#f0e6c8');
  color.addColorStop(0.51, '#aa9778');
  color.addColorStop(0.72, '#d3c3a3');
  color.addColorStop(1, '#a18e71');
  c.fillStyle = color;
  c.fillRect(0, 0, 192, 512);
  for (let i = 0; i < 275; i++) {
    const y = i * 2;
    const xs = i % 2 === 0 ? 0 : 192;
    c.strokeStyle = i % 5 === 0 ? 'rgba(255,241,206,.60)' : 'rgba(75,57,41,.38)';
    c.lineWidth = 0.5 + r() * 0.85;
    c.beginPath();
    c.moveTo(95, y);
    c.quadraticCurveTo((95 + xs) / 2, y - 9 - r() * 5, xs, y - 27 - r() * 18);
    c.stroke();
  }
  const m = inkMaterial(c, T.DoubleSide);
  m.name = 'Goose quill vanes';
  inks.set('feather', m);
  return m;
}

let courtyard: T.MeshBasicMaterial;
export function courtyardWindow() {
  if (courtyard) return courtyard;
  // Period view of the Intramuros parapet from Calle Nueva (1899, Library of Congress).
  const map = new T.TextureLoader().load(import.meta.env.BASE_URL + 'scenery/intramuros.webp');
  map.colorSpace = T.SRGBColorSpace;
  courtyard = new T.MeshBasicMaterial({
    name: 'Intramuros daylight',
    map,
    color: 0xffe3ac,
    fog: false,
    toneMapped: false,
  });
  return courtyard;
}

// Front-side working excerpts: only the four designated half-lines are blank.
// The completed back side is revealed before the original final-line writing.
const poemDraftCache = new Map<string, T.Material>();
export function poemDraft(placed: readonly FragmentId[]) {
  const key = fragments.map(f => placed.includes(f.id) ? '1' : '0').join('');
  const cached = poemDraftCache.get(key);
  if (cached) return cached;
  const c = canvas(512, 640);
  fibre(c);
  c.fillStyle = '#4e4032';
  let y = 58;
  for (const st of verses) {
    for (let i = 0; i < st.lines.length; i++) {
      const f = fragments.find(f => f.stanza === st.n && f.line === i);
      const full = st.lines[i] + (f ? placed.includes(f.id) ? ' ' + f.text : ' __________________' : '');
      label(c, full, 26, y, 17.5, script, 'italic', 'left');
      y += 40;
    }
    y += 32;
  }
  const material = inkMaterial(c, T.DoubleSide);
  material.name = 'Working farewell front ' + key;
  poemDraftCache.set(key, material);
  return material;
}

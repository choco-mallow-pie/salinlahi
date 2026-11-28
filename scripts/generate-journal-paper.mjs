import { PNG } from 'pngjs';
import { mkdirSync, createWriteStream, writeFileSync, unlinkSync, statSync } from 'node:fs';
import { chromium } from 'playwright';
import { resolve } from 'node:path';

// Reproducible, offline-made parchment: long-fibre variation, subtle watermarks,
// foxing and uneven ageing. No external images or runtime texture generation.
const width = 1120, height = 820;
const png = new PNG({ width, height, filterType: 4 });
const fract = x => x - Math.floor(x);
const rnd = (x, y, salt = 0) => fract(Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453);
const fade = x => x * x * (3 - 2 * x);
function noise(x, y, salt) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const u = fade(x - ix), v = fade(y - iy);
  const a = rnd(ix, iy, salt), b = rnd(ix + 1, iy, salt);
  const c = rnd(ix, iy + 1, salt), d = rnd(ix + 1, iy + 1, salt);
  return (a + (b-a)*u)*(1-v) + (c + (d-c)*u)*v;
}
for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
  const u = x / width, v = y / height;
  const fine = rnd(x, y, 9) - .5;
  const large = noise(u*6.2, v*4.8, 1) - .5;
  const water = noise(u*18, v*14, 2) - .5;
  const weave = noise(u*75, v*47, 3) - .5;
  const grain = (large * 25 + water * 11 + weave * 7 + fine * 9);
  const edge = Math.max(0, 1 - Math.min(x, y, width-1-x, height-1-y)/68);
  const rough = .55 + .45 * noise(u*13.4, v*10.1, 4);
  const age = edge*rough*15;
  // These nearly invisible grain lines are paper fibres, not ruled notebook lines.
  const fibre = (Math.sin(x*0.72 + y*0.075) + Math.sin(x*1.31 - y*.08))*.38;
  const idx = (y*width+x)*4;
  png.data[idx] = Math.max(0,Math.min(255,235 + grain - age + fibre));
  png.data[idx+1] = Math.max(0,Math.min(255,222 + grain*.92 - age*1.13 + fibre));
  png.data[idx+2] = Math.max(0,Math.min(255,194 + grain*.80 - age*1.33 + fibre));
  png.data[idx+3] = 255;
}
let seed=0x18961230;
const random=()=>{ seed^=seed<<13; seed^=seed>>>17; seed^=seed<<5; return (seed>>>0)/4294967296; };
const darken=(x,y,alpha)=>{
  if (x<0||x>=width||y<0||y>=height) return;
  const j=(y*width+x)*4;
  png.data[j]=Math.max(0,png.data[j]-alpha*.9);
  png.data[j+1]=Math.max(0,png.data[j+1]-alpha*1.2);
  png.data[j+2]=Math.max(0,png.data[j+2]-alpha*1.6);
};
// Foxing: delicate scattered rusty-brown blooms with soft edges.
for(let i=0;i<290;i++) {
  const cx=Math.floor(random()*width), cy=Math.floor(random()*height);
  const rx=1.6+random()*10, ry=rx*(.65+random()*.7);
  const level=3+random()*18;
  for(let dy=-Math.ceil(2.2*ry);dy<=Math.ceil(2.2*ry);dy++) {
    for(let dx=-Math.ceil(2.2*rx);dx<=Math.ceil(2.2*rx);dx++) {
      const r2=dx*dx/(rx*rx)+dy*dy/(ry*ry);
      if(r2>5) continue;
      darken(cx+dx,cy+dy,level*Math.exp(-r2*1.45));
    }
  }
}
// Occasional thin unaligned fibres show at close inspection.
for(let i=0;i<1900;i++){
  const cx=Math.floor(random()*width),cy=Math.floor(random()*height);
  const run=3+Math.floor(random()*19), rise=(random()-.5)*.3;
  const opacity=1+random()*4;
  for(let step=0;step<run;step++) darken(cx+step, cy+Math.round(rise*step),opacity);
}
mkdirSync('public/textures',{recursive:true});
await new Promise((resolve,reject)=>{
  const file=createWriteStream('public/textures/journal-paper.png');
  png.pack().pipe(file);
  file.on('finish',resolve);
  file.on('error',reject);
});
// Ship a compact WebP; use PNG only as an intermediate texture.
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.goto('file://' + resolve('public/textures/journal-paper.png'));
  const encoded = await page.evaluate(async () => {
    const img = document.querySelector('img');
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    return canvas.toDataURL('image/webp', .87).split(',')[1];
  });
  writeFileSync('public/textures/journal-paper.webp', Buffer.from(encoded, 'base64'));
} finally {
  await browser.close();
}
unlinkSync('public/textures/journal-paper.png');
console.log('Generated aged paper texture', width, height,
  statSync('public/textures/journal-paper.webp').size, 'bytes');

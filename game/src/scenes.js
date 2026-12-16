// Scene definitions for Kartu Pos Kembar: eight Indonesian postcard
// scenes, each a layered background painter plus a list of placed
// objects. Objects carrying a label are differences: their alt block
// drives the right panel's altered render and the click target.

import { makeRng, rngHelpers } from './rng.js';

export const SCENE_W = 600;
export const SCENE_H = 600;

// --- shared background helpers ------------------------------------------

function sky(ctx, top, bottom, h = 600) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, h);
}

function hillBand(ctx, y, amp, color, seed) {
  const r = rngHelpers(makeRng(seed));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  ctx.lineTo(0, y);
  for (let x = 0; x <= 600; x += 30) ctx.lineTo(x, y + Math.sin(x / 70 + seed) * amp + r.range(-4, 4));
  ctx.lineTo(600, 600);
  ctx.closePath();
  ctx.fill();
}

function scatterDots(ctx, r, n, x0, y0, x1, y1, colors, rMin, rMax) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = r.pick(colors);
    ctx.beginPath();
    ctx.arc(r.range(x0, x1), r.range(y0, y1), r.range(rMin, rMax), 0, Math.PI * 2);
    ctx.fill();
  }
}

function grassBlades(ctx, r, n, y0, y1, colors) {
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = r.range(4, 596);
    const y = r.range(y0, y1);
    ctx.strokeStyle = r.pick(colors);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + r.range(-4, 4), y - r.range(7, 15));
    ctx.stroke();
  }
}

function waveStrokes(ctx, r, n, y0, y1, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = r.range(10, 560);
    const y = r.range(y0, y1);
    const w = r.range(14, 34);
    ctx.beginPath();
    ctx.arc(x, y, w / 2, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
}

function foregroundCorners(ctx, color, seed) {
  const r = rngHelpers(makeRng(seed));
  ctx.fillStyle = color;
  for (const cx of [0, 600]) {
    ctx.beginPath();
    ctx.ellipse(cx, 600, 130, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc(cx + r.range(-110, 110), 600 - r.range(0, 46), r.range(5, 12), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(300, 300, 260, 300, 300, 470);
  g.addColorStop(0, 'rgba(20,16,40,0)');
  g.addColorStop(1, 'rgba(20,16,40,0.20)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, 600);
}

function postcardFrame(ctx) {
  ctx.strokeStyle = 'rgba(255,252,240,0.9)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 590, 590);
  ctx.strokeStyle = 'rgba(90,60,30,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 576, 576);
}

// --- background painters (one per scene) ---------------------------------

function bgSawah(ctx, seed) {
  const r = rngHelpers(makeRng(seed));
  sky(ctx, '#8fd3f4', '#eaf7d8');
  hillBand(ctx, 240, 16, '#8fbf6a', seed + 1);
  const rows = ['#a8d97c', '#93c965', '#b7e28c', '#86bd5c', '#a3d473'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = rows[i];
    ctx.fillRect(0, 262 + i * 68, 600, 68);
    ctx.fillStyle = 'rgba(70,110,50,0.35)';
    ctx.fillRect(0, 262 + i * 68, 600, 5);
  }
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = 'rgba(120,190,230,0.35)';
    ctx.fillRect(0, 286 + i * 68, 600, 12);
  }
  grassBlades(ctx, r, 240, 280, 590, ['#5da34a', '#6fb657', '#4c8a3e']);
  scatterDots(ctx, r, 90, 0, 270, 600, 595, ['#fff3a6', '#ffffff', '#ffd94d'], 1.4, 2.8);
  foregroundCorners(ctx, '#4c8a3e', seed + 2);
  vignette(ctx);
}

function bgPasar(ctx, seed) {
  const r = rngHelpers(makeRng(seed));
  sky(ctx, '#a5dcf7', '#fef3c8', 300);
  ctx.fillStyle = '#57b6d9';
  ctx.fillRect(0, 280, 600, 320);
  ctx.fillStyle = '#7cc7e3';
  ctx.fillRect(0, 280, 600, 26);
  hillBand(ctx, 268, 10, '#6aae5f', seed + 3);
  ctx.fillStyle = '#57b6d9';
  ctx.fillRect(0, 300, 600, 300);
  waveStrokes(ctx, r, 150, 315, 585, 'rgba(255,255,255,0.55)');
  waveStrokes(ctx, r, 90, 330, 590, 'rgba(30,110,160,0.35)');
  scatterDots(ctx, r, 70, 0, 320, 600, 590, ['#8fd97c', '#a8e29a'], 3, 6);
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = '#ff9fb6';
    ctx.beginPath();
    ctx.arc(r.range(10, 590), r.range(330, 585), 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  foregroundCorners(ctx, '#3f8fb5', seed + 4);
  vignette(ctx);
}

function bgBengkel(ctx, seed) {
  const r = rngHelpers(makeRng(seed));
  sky(ctx, '#f2d5a7', '#e8b98a', 420);
  ctx.fillStyle = '#c98d5f';
  ctx.fillRect(0, 420, 600, 180);
  ctx.strokeStyle = 'rgba(120,75,40,0.4)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 600; x += 50) { ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x - 20, 600); ctx.stroke(); }
  for (let y = 448; y <= 600; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(150,100,60,0.35)';
  for (let y = 40; y < 420; y += 38) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke(); }
  for (let x = 30; x < 600; x += 76) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 420); ctx.stroke(); }
  scatterDots(ctx, r, 130, 0, 20, 600, 590, ['rgba(120,75,40,0.16)', 'rgba(255,240,210,0.35)'], 1.5, 3.4);
  // Pegboard holes and hanging tool silhouettes along the back wall.
  ctx.fillStyle = 'rgba(90,55,25,0.5)';
  for (let y = 56; y < 150; y += 18) {
    for (let x = 24; x < 600; x += 24) ctx.fillRect(x, y, 4, 4);
  }
  ctx.strokeStyle = 'rgba(70,45,20,0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const tx = 44 + i * 62;
    ctx.beginPath();
    ctx.moveTo(tx, 168);
    ctx.lineTo(tx + 10, 196);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx, 164, 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  scatterDots(ctx, r, 90, 0, 430, 600, 590, ['rgba(80,50,25,0.22)', '#e8c9a0'], 1.4, 2.8);
  ctx.fillStyle = '#a86f42';
  ctx.fillRect(0, 408, 600, 14);
  foregroundCorners(ctx, '#9c6a3e', seed + 5);
  vignette(ctx);
}

function bgDapur(ctx, seed) {
  const r = rngHelpers(makeRng(seed));
  sky(ctx, '#fdeeda', '#f7d9b0', 430);
  ctx.fillStyle = '#d9a066';
  ctx.fillRect(0, 430, 600, 170);
  ctx.strokeStyle = 'rgba(150,95,50,0.45)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 600; x += 60) { ctx.beginPath(); ctx.moveTo(x, 430); ctx.lineTo(x - 16, 600); ctx.stroke(); }
  for (let y = 462; y <= 600; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let y = 24; y < 300; y += 34) {
    for (let x = 16; x < 600; x += 46) ctx.fillRect(x, y, 36, 24);
  }
  ctx.strokeStyle = 'rgba(180,130,80,0.5)';
  for (let y = 24; y < 300; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(600, y); ctx.stroke(); }
  scatterDots(ctx, r, 110, 0, 300, 600, 590, ['rgba(150,95,50,0.18)', '#fff3d6'], 1.4, 3);
  // Tile grout dots, hanging utensils and a checked cloth band.
  ctx.fillStyle = 'rgba(180,130,80,0.45)';
  for (let y = 36; y < 290; y += 34) {
    for (let x = 30; x < 600; x += 46) ctx.fillRect(x, y, 5, 5);
  }
  ctx.strokeStyle = 'rgba(120,75,40,0.6)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 8; i++) {
    const ux = 60 + i * 66;
    ctx.beginPath();
    ctx.moveTo(ux, 312);
    ctx.lineTo(ux, 340);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ux, 348, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let x = 0; x < 600; x += 30) {
    ctx.fillStyle = (x / 30) % 2 ? '#e2483d' : '#fff7e0';
    ctx.fillRect(x, 396, 30, 10);
  }
  scatterDots(ctx, r, 70, 0, 440, 600, 590, ['rgba(150,95,50,0.2)', '#ffe9c4'], 1.4, 2.8);
  ctx.fillStyle = '#b07a3f';
  ctx.fillRect(0, 418, 600, 14);
  foregroundCorners(ctx, '#b07a3f', seed + 6);
  vignette(ctx);
}

function bgDermaga(ctx, seed) {
  const r = rngHelpers(makeRng(seed));
  sky(ctx, '#5b4a8a', '#ff9e64', 330);
  ctx.fillStyle = '#ffcf87';
  ctx.beginPath();
  ctx.arc(150, 300, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d5a80';
  ctx.fillRect(0, 320, 600, 280);
  ctx.fillStyle = 'rgba(255,180,100,0.4)';
  ctx.fillRect(105, 320, 90, 280);
  waveStrokes(ctx, r, 130, 340, 585, 'rgba(255,210,160,0.5)');
  waveStrokes(ctx, r, 80, 350, 590, 'rgba(20,40,80,0.4)');
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(0, 380, 600, 26);
  for (let x = 8; x < 600; x += 44) ctx.fillRect(x, 380, 8, 90);
  ctx.strokeStyle = 'rgba(40,24,12,0.5)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 600; x += 60) { ctx.beginPath(); ctx.moveTo(x, 380); ctx.lineTo(x, 406); ctx.stroke(); }
  scatterDots(ctx, r, 60, 0, 20, 600, 200, ['#ffffff', '#ffe9a3'], 1, 2.2);
  // Extra dusk stars, pier planks and rope coils.
  scatterDots(ctx, r, 90, 0, 16, 600, 240, ['#ffffff', '#ffd9e8', '#ffe9a3'], 0.9, 2);
  ctx.strokeStyle = 'rgba(30,18,8,0.45)';
  ctx.lineWidth = 2;
  for (let x = 20; x < 600; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 382);
    ctx.lineTo(x + 8, 404);
    ctx.stroke();
  }
  for (const rx of [120, 300, 470]) {
    ctx.strokeStyle = 'rgba(240,220,180,0.7)';
    ctx.beginPath();
    ctx.arc(rx, 448, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rx, 448, 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  waveStrokes(ctx, r, 60, 360, 580, 'rgba(255,180,120,0.35)');
  foregroundCorners(ctx, '#2c4468', seed + 7);
  vignette(ctx);
}

function bgFestival(ctx, seed) {
  const r = rngHelpers(makeRng(seed));
  sky(ctx, '#7ec8f7', '#eafbf0');
  hillBand(ctx, 330, 14, '#8fcf6e', seed + 8);
  ctx.fillStyle = '#a8dc82';
  ctx.fillRect(0, 400, 600, 200);
  grassBlades(ctx, r, 260, 380, 595, ['#5da34a', '#74bd5c', '#4c8a3e']);
  scatterDots(ctx, r, 120, 0, 400, 600, 595, ['#ffffff', '#ffd94d', '#ff9fb6'], 1.6, 3);
  scatterDots(ctx, r, 50, 0, 40, 600, 300, ['rgba(255,255,255,0.5)'], 1.2, 2.4);
  ctx.fillStyle = '#f2d492';
  ctx.beginPath();
  ctx.ellipse(300, 540, 200, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  foregroundCorners(ctx, '#4c8a3e', seed + 9);
  vignette(ctx);
}

function bgSalju(ctx, seed) {
  const r = rngHelpers(makeRng(seed));
  sky(ctx, '#9db8dd', '#eef4fb');
  hillBand(ctx, 300, 16, '#dbe9f7', seed + 10);
  ctx.fillStyle = '#f4f9ff';
  ctx.fillRect(0, 380, 600, 220);
  scatterDots(ctx, r, 220, 0, 10, 600, 590, ['#ffffff', '#eaf2fd'], 1.4, 3.2);
  scatterDots(ctx, r, 70, 0, 400, 600, 590, ['#cfe0f2', '#ffffff'], 2, 4);
  ctx.fillStyle = '#d7e6f7';
  ctx.beginPath();
  ctx.ellipse(300, 520, 230, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  foregroundCorners(ctx, '#cfe0f2', seed + 11);
  vignette(ctx);
}

function bgPantai(ctx, seed) {
  const r = rngHelpers(makeRng(seed));
  sky(ctx, '#6fc3f7', '#e8fbff', 320);
  ctx.fillStyle = '#3fb6c9';
  ctx.fillRect(0, 290, 600, 130);
  ctx.fillStyle = '#7ad3de';
  ctx.fillRect(0, 290, 600, 20);
  waveStrokes(ctx, r, 110, 305, 405, 'rgba(255,255,255,0.65)');
  ctx.fillStyle = '#fbe3a1';
  ctx.fillRect(0, 420, 600, 180);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(0, 420, 600, 16);
  scatterDots(ctx, r, 170, 0, 435, 600, 595, ['#f2d492', '#e8c97e', '#fff7d6'], 1.4, 3);
  scatterDots(ctx, r, 40, 0, 440, 600, 590, ['#ffb6c9', '#ffffff'], 1.6, 2.8);
  foregroundCorners(ctx, '#eecf8a', seed + 12);
  vignette(ctx);
}

const BACKGROUNDS = {
  sawah: bgSawah, pasar: bgPasar, bengkel: bgBengkel, dapur: bgDapur,
  dermaga: bgDermaga, festival: bgFestival, salju: bgSalju, pantai: bgPantai,
};

export function paintBackground(ctx, scene) {
  BACKGROUNDS[scene.bg](ctx, scene.seed);
  postcardFrame(ctx);
}

// --- the eight scenes -----------------------------------------------------
// Object fields: type, x, y, r (click radius), paint params, and for
// differences: label + kind + alt (the right-panel change).

export const SCENES = [
  {
    name: 'Pagi di Sawah', sub: 'Rice terraces at dawn', time: 150, seed: 1101, bg: 'sawah',
    objects: [
      { type: 'sun', x: 92, y: 84, r: 52, color: '#ffd94d', label: 'Sun colour', kind: 'colour', alt: { color: '#ff9e4d' } },
      { type: 'cloud', x: 300, y: 72, r: 52, color: '#ffffff' },
      { type: 'cloud', x: 482, y: 112, r: 52, color: '#ffffff', label: 'Cloud vanished', kind: 'removed', alt: { removed: true } },
      { type: 'birds', x: 205, y: 148, r: 58, color: '#33414f', count: 3, label: 'More birds', kind: 'count', alt: { count: 5 } },
      { type: 'sign', x: 118, y: 306, r: 54, color: '#b07a3f', text: 'SAWAH', label: 'Sign text', kind: 'text', alt: { text: 'LADANG' } },
      { type: 'tree', x: 502, y: 262, r: 58, color: '#4c9a4c', count: 3 },
      { type: 'house', x: 378, y: 330, r: 62, color: '#c9553e', wall: '#f6e3c1', count: 2 },
      { type: 'flowers', x: 84, y: 472, r: 56, color: '#ff8fab', count: 8, label: 'Fewer flowers', kind: 'count', alt: { count: 4 } },
      { type: 'lamp', x: 252, y: 424, r: 46, color: '#e2483d' },
      { type: 'bush', x: 538, y: 438, r: 48, color: '#5da34a' },
      { type: 'rock', x: 182, y: 528, r: 42, color: '#9aa5ad' },
      { type: 'birds', x: 430, y: 478, r: 44, color: '#33414f', count: 1 },
    ],
  },
  {
    name: 'Pasar Apung', sub: 'Floating market boats', time: 180, seed: 2202, bg: 'pasar',
    objects: [
      { type: 'sign', x: 300, y: 118, r: 56, color: '#2e7d6b', text: 'PASAR', label: 'Sign text', kind: 'text', alt: { text: 'SUNGAI' } },
      { type: 'cloud', x: 140, y: 76, r: 52, color: '#ffffff' },
      { type: 'birds', x: 452, y: 86, r: 56, color: '#33414f', count: 2, label: 'More birds', kind: 'count', alt: { count: 4 } },
      { type: 'tree', x: 62, y: 208, r: 58, color: '#4c9a4c', style: 'palm', count: 3, label: 'Palm grew', kind: 'resized', alt: { scale: 1.3 } },
      { type: 'lamp', x: 452, y: 188, r: 44, color: '#ffb340', onlyRight: true, label: 'Lantern appeared', kind: 'added', alt: {} },
      { type: 'umbrella', x: 522, y: 248, r: 56, color: '#e2483d', pattern: 'stripes', label: 'Umbrella pattern', kind: 'pattern', alt: { pattern: 'dots' } },
      { type: 'boat', x: 128, y: 368, r: 64, color: '#c9553e', sail: '#fff7e0' },
      { type: 'umbrella', x: 152, y: 282, r: 50, color: '#e2483d', label: 'Boat umbrella colour', kind: 'colour', alt: { color: '#4f9fd8' } },
      { type: 'basket', x: 80, y: 324, r: 40, count: 6, label: 'Fewer fruit', kind: 'count', alt: { count: 3 } },
      { type: 'boat', x: 332, y: 408, r: 64, color: '#2e7d6b', sail: '#ffe9a3' },
      { type: 'boat', x: 504, y: 352, r: 64, color: '#7a4b26', sail: '#ffd9e8' },
      { type: 'jars', x: 252, y: 486, r: 56, count: 4 },
      { type: 'flowers', x: 410, y: 512, r: 52, color: '#ff9fb6', count: 6 },
    ],
  },
  {
    name: 'Bengkel Sepeda', sub: 'Bicycle workshop', time: 210, seed: 3303, bg: 'bengkel',
    objects: [
      { type: 'sign', x: 300, y: 88, r: 58, color: '#33414f', text: 'BENGKEL', label: 'Sign text', kind: 'text', alt: { text: 'SERVICE' } },
      { type: 'sign', x: 204, y: 184, r: 48, color: '#e2483d', text: 'OLI', label: 'Poster text', kind: 'text', alt: { text: 'BAN' } },
      { type: 'wheel', x: 96, y: 182, r: 40, label: 'Wheel vanished', kind: 'removed', alt: { removed: true } },
      { type: 'window', x: 396, y: 186, r: 56, color: '#e2483d', pattern: 'plain' },
      { type: 'lamp', x: 512, y: 110, r: 44, color: '#ffb340', label: 'Lamp colour', kind: 'colour', alt: { color: '#4f9fd8' } },
      { type: 'clock', x: 520, y: 212, r: 40, color: '#e2483d', hour: 9, minute: 5, label: 'Clock time', kind: 'text', alt: { hour: 4, minute: 35 } },
      { type: 'jars', x: 84, y: 308, r: 56, count: 5, label: 'Fewer cans', kind: 'count', alt: { count: 3 } },
      { type: 'bicycle', x: 202, y: 388, r: 66, color: '#e2483d', label: 'Bicycle colour', kind: 'colour', alt: { color: '#3fae6a' } },
      { type: 'bicycle', x: 434, y: 398, r: 66, color: '#4f9fd8' },
      { type: 'toolbox', x: 318, y: 486, r: 52, color: '#e2483d' },
      { type: 'helmet', x: 142, y: 478, r: 44, color: '#ffd94d', label: 'Helmet shrank', kind: 'resized', alt: { scale: 0.72 } },
      { type: 'cat', x: 506, y: 488, r: 46, color: '#ff9e4d', onlyRight: true, label: 'Cat appeared', kind: 'added', alt: {} },
      { type: 'flowers', x: 62, y: 506, r: 48, color: '#ff8fab', count: 5 },
    ],
  },
  {
    name: 'Dapur Nenek', sub: "Grandma's kitchen", time: 210, seed: 4404, bg: 'dapur',
    objects: [
      { type: 'window', x: 118, y: 142, r: 58, color: '#e2483d', pattern: 'stripes' },
      { type: 'jars', x: 300, y: 162, r: 60, count: 4, label: 'Fewer jars', kind: 'count', alt: { count: 2 } },
      { type: 'clock', x: 484, y: 110, r: 40, color: '#2e7d6b', hour: 7, minute: 20, label: 'Clock time', kind: 'text', alt: { hour: 11, minute: 45 } },
      { type: 'lamp', x: 300, y: 76, r: 44, color: '#ffb340', label: 'Lamp colour', kind: 'colour', alt: { color: '#b07ac7' } },
      { type: 'sign', x: 456, y: 226, r: 54, color: '#b07a3f', text: 'DAPUR', label: 'Sign text', kind: 'text', alt: { text: 'MASAK' } },
      { type: 'flowers', x: 158, y: 266, r: 52, color: '#ff8fab', count: 7, label: 'Fewer flowers', kind: 'count', alt: { count: 4 } },
      { type: 'pot', x: 202, y: 366, r: 52, color: '#4f9fd8', label: 'Pot colour', kind: 'colour', alt: { color: '#e2483d' } },
      { type: 'kettle', x: 344, y: 356, r: 48, color: '#9aa5ad', label: 'Kettle vanished', kind: 'removed', alt: { removed: true } },
      { type: 'basket', x: 436, y: 386, r: 50, count: 7, label: 'Fewer fruit', kind: 'count', alt: { count: 4 } },
      { type: 'cat', x: 92, y: 476, r: 48, color: '#ff9e4d', label: 'Cat colour', kind: 'colour', alt: { color: '#8a94a3' } },
      { type: 'jars', x: 262, y: 438, r: 48, count: 1, onlyRight: true, label: 'Mug appeared', kind: 'added', alt: {} },
      { type: 'chair', x: 524, y: 436, r: 50, color: '#b07a3f', label: 'Chair grew', kind: 'resized', alt: { scale: 1.28 } },
      { type: 'window', x: 524, y: 142, r: 52, color: '#2e7d6b', pattern: 'plain' },
    ],
  },
  {
    name: 'Dermaga Senja', sub: 'Sunset pier and lighthouse', time: 240, seed: 5505, bg: 'dermaga',
    objects: [
      { type: 'sun', x: 150, y: 196, r: 56, color: '#ffb340', color2: '#ffd9a0', label: 'Sun shrank', kind: 'resized', alt: { scale: 0.74 } },
      { type: 'sign', x: 330, y: 138, r: 58, color: '#33414f', text: 'DERMAGA', label: 'Sign text', kind: 'text', alt: { text: 'PELABUHAN' } },
      { type: 'birds', x: 302, y: 84, r: 56, color: '#2c2440', count: 3, label: 'More birds', kind: 'count', alt: { count: 5 } },
      { type: 'cloud', x: 458, y: 78, r: 52, color: '#ffb6c9', label: 'Cloud colour', kind: 'colour', alt: { color: '#9b7ed9' } },
      { type: 'lighthouse', x: 504, y: 230, r: 62, color: '#e2483d', pattern: 'stripes', label: 'Lighthouse pattern', kind: 'pattern', alt: { pattern: 'dots' } },
      { type: 'bunting', x: 198, y: 244, r: 62, count: 6, label: 'Fewer flags', kind: 'count', alt: { count: 4 } },
      { type: 'lamp', x: 88, y: 326, r: 44, color: '#ffb340', label: 'Lamp vanished', kind: 'removed', alt: { removed: true } },
      { type: 'lamp', x: 262, y: 326, r: 44, color: '#ffb340' },
      { type: 'cat', x: 424, y: 344, r: 44, color: '#33414f', label: 'Cat vanished', kind: 'removed', alt: { removed: true } },
      { type: 'boat', x: 182, y: 428, r: 64, color: '#c9553e', sail: '#fff7e0', label: 'Boat colour', kind: 'colour', alt: { color: '#2e7d6b' } },
      { type: 'boat', x: 384, y: 468, r: 64, color: '#33414f', sail: '#ffe9a3', label: 'Sail colour', kind: 'colour', alt: { sail: '#ff9fb6' } },
      { type: 'umbrella', x: 62, y: 452, r: 52, color: '#b07ac7', pattern: 'dots', label: 'Umbrella pattern', kind: 'pattern', alt: { pattern: 'stripes' } },
      { type: 'bucket', x: 474, y: 488, r: 42, color: '#4f9fd8', onlyRight: true, label: 'Bucket appeared', kind: 'added', alt: {} },
      { type: 'shells', x: 128, y: 528, r: 54, count: 6, label: 'Fewer shells', kind: 'count', alt: { count: 3 } },
      { type: 'rock', x: 542, y: 508, r: 42, color: '#5a6b7a' },
    ],
  },
  {
    name: 'Festival Layangan', sub: 'Kite festival field', time: 270, seed: 6606, bg: 'festival',
    objects: [
      { type: 'cloud', x: 148, y: 62, r: 50, color: '#ffffff' },
      { type: 'cloud', x: 482, y: 62, r: 50, color: '#ffffff', label: 'Cloud vanished', kind: 'removed', alt: { removed: true } },
      { type: 'kite', x: 122, y: 126, r: 50, color: '#e2483d', color2: '#ffd94d', label: 'Kite colour', kind: 'colour', alt: { color: '#4f9fd8' } },
      { type: 'kite', x: 302, y: 86, r: 50, color: '#3fae6a', color2: '#fff7e0', pattern: 'plain', label: 'Kite pattern', kind: 'pattern', alt: { pattern: 'dots' } },
      { type: 'kite', x: 472, y: 144, r: 50, color: '#b07ac7', color2: '#ffd94d', label: 'Kite vanished', kind: 'removed', alt: { removed: true } },
      { type: 'kite', x: 204, y: 224, r: 50, color: '#ff9e4d', color2: '#4f9fd8', label: 'Kite shrank', kind: 'resized', alt: { scale: 0.72 } },
      { type: 'kite', x: 524, y: 266, r: 50, color: '#e2483d', color2: '#7ac74f', onlyRight: true, label: 'Kite appeared', kind: 'added', alt: {} },
      { type: 'birds', x: 382, y: 184, r: 54, color: '#33414f', count: 2, label: 'More birds', kind: 'count', alt: { count: 4 } },
      { type: 'balloon', x: 82, y: 304, r: 44, color: '#e2483d', label: 'Balloon colour', kind: 'colour', alt: { color: '#ffd94d' } },
      { type: 'sign', x: 302, y: 306, r: 58, color: '#2e7d6b', text: 'FESTIVAL', label: 'Sign text', kind: 'text', alt: { text: 'LAYANGAN' } },
      { type: 'bunting', x: 302, y: 368, r: 62, count: 7, label: 'Fewer flags', kind: 'count', alt: { count: 5 } },
      { type: 'tree', x: 62, y: 428, r: 56, color: '#4c9a4c', count: 3 },
      { type: 'tree', x: 540, y: 436, r: 56, color: '#4c9a4c', count: 5, label: 'Fewer fruit', kind: 'count', alt: { count: 2 } },
      { type: 'basket', x: 182, y: 478, r: 50, count: 6, label: 'Fewer picnic fruit', kind: 'count', alt: { count: 3 } },
      { type: 'umbrella', x: 402, y: 466, r: 54, color: '#ff9e4d', pattern: 'stripes', label: 'Umbrella pattern', kind: 'pattern', alt: { pattern: 'dots' } },
      { type: 'flowers', x: 92, y: 528, r: 52, color: '#ff8fab', count: 8, label: 'Fewer flowers', kind: 'count', alt: { count: 5 } },
      { type: 'cat', x: 504, y: 528, r: 44, color: '#ff9e4d', label: 'Cat colour', kind: 'colour', alt: { color: '#33414f' } },
    ],
  },
  {
    name: 'Kampung Salju', sub: 'Snowy village', time: 300, seed: 7707, bg: 'salju',
    objects: [
      { type: 'sun', x: 502, y: 82, r: 50, color: '#f2e3b3', color2: '#fff7e0', label: 'Moon shrank', kind: 'resized', alt: { scale: 0.72 } },
      { type: 'birds', x: 152, y: 92, r: 54, color: '#33414f', count: 3, label: 'More birds', kind: 'count', alt: { count: 5 } },
      { type: 'cloud', x: 302, y: 72, r: 52, color: '#ffffff', label: 'Cloud colour', kind: 'colour', alt: { color: '#b9cbe4' } },
      { type: 'sign', x: 342, y: 126, r: 54, color: '#4a6b8a', text: 'SALJU', label: 'Sign text', kind: 'text', alt: { text: 'DINGIN' } },
      { type: 'tree', x: 62, y: 206, r: 54, color: '#2e6b4f', style: 'pine', pattern: 'plain', label: 'Pine snow', kind: 'pattern', alt: { pattern: 'snow' } },
      { type: 'tree', x: 222, y: 186, r: 54, color: '#2e6b4f', style: 'pine', label: 'Pine grew', kind: 'resized', alt: { scale: 1.3 } },
      { type: 'tree', x: 432, y: 196, r: 54, color: '#2e6b4f', style: 'pine', label: 'Pine vanished', kind: 'removed', alt: { removed: true } },
      { type: 'house', x: 122, y: 306, r: 64, color: '#c9553e', wall: '#f6e3c1', pattern: 'snowcap', count: 2, label: 'Roof colour', kind: 'colour', alt: { color: '#4a6b8a' } },
      { type: 'house', x: 322, y: 286, r: 64, color: '#2e7d6b', wall: '#fdf0d5', pattern: 'snowcap', count: 3, label: 'Chimney smoke', kind: 'count', alt: { count: 1 } },
      { type: 'wreath', x: 322, y: 330, r: 28, color: '#e2483d', label: 'Wreath colour', kind: 'colour', alt: { color: '#ffd94d' } },
      { type: 'house', x: 502, y: 316, r: 64, color: '#7a4b26', wall: '#f6e3c1', pattern: 'snowcap', window: '#bfe6f5', count: 2, label: 'Lit window', kind: 'colour', alt: { window: '#ffd94d' } },
      { type: 'flowers', x: 382, y: 246, r: 48, color: '#ffffff', count: 7, label: 'Fewer sparkles', kind: 'count', alt: { count: 4 } },
      { type: 'snowman', x: 182, y: 448, r: 52, color: '#e2483d', label: 'Scarf colour', kind: 'colour', alt: { color: '#4f9fd8' } },
      { type: 'lamp', x: 282, y: 386, r: 44, color: '#ffb340', label: 'Lamp colour', kind: 'colour', alt: { color: '#b07ac7' } },
      { type: 'lamp', x: 522, y: 406, r: 44, color: '#ffb340' },
      { type: 'basket', x: 92, y: 508, r: 48, count: 6, label: 'Fewer logs', kind: 'count', alt: { count: 3 } },
      { type: 'cat', x: 382, y: 508, r: 44, color: '#33414f', label: 'Cat colour', kind: 'colour', alt: { color: '#ff9e4d' } },
      { type: 'snowman', x: 464, y: 468, r: 52, color: '#3fae6a', onlyRight: true, label: 'Snowman appeared', kind: 'added', alt: {} },
    ],
  },
  {
    name: 'Pantai Cerah', sub: 'Bright beach', time: 330, seed: 8808, bg: 'pantai',
    objects: [
      { type: 'sun', x: 92, y: 82, r: 54, color: '#ffd94d', label: 'Sun colour', kind: 'colour', alt: { color: '#ff9e4d' } },
      { type: 'cloud', x: 282, y: 72, r: 52, color: '#ffffff', label: 'Cloud shrank', kind: 'resized', alt: { scale: 0.7 } },
      { type: 'cloud', x: 482, y: 102, r: 52, color: '#ffffff', label: 'Cloud vanished', kind: 'removed', alt: { removed: true } },
      { type: 'birds', x: 382, y: 92, r: 56, color: '#33414f', count: 3, label: 'More birds', kind: 'count', alt: { count: 5 } },
      { type: 'sign', x: 202, y: 142, r: 56, color: '#2e7d6b', text: 'PANTAI', label: 'Sign text', kind: 'text', alt: { text: 'LAUT' } },
      { type: 'kite', x: 182, y: 196, r: 48, color: '#e2483d', color2: '#ffd94d', onlyRight: true, label: 'Kite appeared', kind: 'added', alt: {} },
      { type: 'tree', x: 62, y: 224, r: 56, color: '#3fae6a', style: 'palm', count: 4, label: 'Fewer coconuts', kind: 'count', alt: { count: 2 } },
      { type: 'boat', x: 302, y: 246, r: 62, color: '#c9553e', sail: '#fff7e0', label: 'Sail colour', kind: 'colour', alt: { sail: '#ffd94d' } },
      { type: 'tree', x: 542, y: 246, r: 56, color: '#3fae6a', style: 'palm', count: 3, label: 'Palm grew', kind: 'resized', alt: { scale: 1.28 } },
      { type: 'umbrella', x: 132, y: 326, r: 56, color: '#e2483d', pattern: 'stripes', label: 'Umbrella pattern', kind: 'pattern', alt: { pattern: 'dots' } },
      { type: 'umbrella', x: 432, y: 306, r: 56, color: '#4f9fd8', label: 'Umbrella colour', kind: 'colour', alt: { color: '#3fae6a' } },
      { type: 'basket', x: 342, y: 436, r: 50, count: 7, label: 'Fewer coconuts', kind: 'count', alt: { count: 4 } },
      { type: 'sign', x: 482, y: 436, r: 54, color: '#e2483d', text: 'ES TEH', label: 'Drink sign text', kind: 'text', alt: { text: 'ES JERUK' } },
      { type: 'bucket', x: 112, y: 466, r: 44, color: '#ffd94d', label: 'Bucket colour', kind: 'colour', alt: { color: '#e2483d' } },
      { type: 'ball', x: 262, y: 506, r: 44, color: '#e2483d', pattern: 'stripes', label: 'Ball pattern', kind: 'pattern', alt: { pattern: 'dots' } },
      { type: 'crab', x: 424, y: 526, r: 44, color: '#ff7a59', label: 'Crab vanished', kind: 'removed', alt: { removed: true } },
      { type: 'board', x: 542, y: 436, r: 50, color: '#4f9fd8', label: 'Board colour', kind: 'colour', alt: { color: '#ff9e4d' } },
      { type: 'shells', x: 502, y: 528, r: 54, count: 7, label: 'Fewer shells', kind: 'count', alt: { count: 4 } },
      { type: 'flowers', x: 72, y: 544, r: 50, color: '#ff8fab', count: 8, label: 'Fewer flowers', kind: 'count', alt: { count: 5 } },
      { type: 'rock', x: 162, y: 544, r: 42, color: '#9aa5ad' },
    ],
  },
];

// Differences of one scene: objects with a label, in scene order.
export function sceneDifferences(scene) {
  return scene.objects.filter((o) => o.label).map((o, i) => ({
    id: i,
    x: o.x,
    y: o.y,
    r: o.r,
    label: o.label,
    kind: o.kind,
    obj: o,
  }));
}

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + sceneDifferences(s).length, 0);

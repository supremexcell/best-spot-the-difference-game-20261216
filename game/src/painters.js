// Object painters for Kartu Pos Kembar. Each painter draws one postcard
// object centred on (o.x, o.y) in 600x600 scene space. The effective
// params p carry the difference alterations (colour, scale, text,
// count, pattern), so one painter serves both panels.

import { groundShadow, roundRectPath } from './rng.js';

function disc(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ring(ctx, x, y, r, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function box(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// --- sky objects -------------------------------------------------------

function paintSun(ctx, o, p) {
  const r = 34 * p.scale;
  ctx.save();
  ctx.translate(o.x, o.y);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15,
      Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5, p.color, 5);
  }
  disc(ctx, 0, 0, r, p.color);
  disc(ctx, 0, 0, r * 0.78, p.color2 || '#ffe9a3');
  disc(ctx, -r * 0.3, -r * 0.1, 3.5, '#7a4b12');
  disc(ctx, r * 0.3, -r * 0.1, 3.5, '#7a4b12');
  ctx.strokeStyle = '#7a4b12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, r * 0.12, r * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

function paintCloud(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  disc(ctx, -34, 6, 22, p.color);
  disc(ctx, 0, -6, 30, p.color);
  disc(ctx, 36, 6, 24, p.color);
  box(ctx, -52, 2, 104, 18, p.color);
  disc(ctx, -12, -14, 12, 'rgba(255,255,255,0.55)');
  ctx.restore();
}

function paintBirds(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  const spots = [[-46, 4], [-16, -12], [16, 2], [46, -14], [2, 16], [-62, -16]];
  for (let i = 0; i < p.count && i < spots.length; i++) {
    const [bx, by] = spots[i];
    ctx.beginPath();
    ctx.arc(bx - 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx + 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();
}

// --- signs and text ----------------------------------------------------

function paintSign(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  box(ctx, -4, 6, 8, 46, '#7a5230');
  box(ctx, -52, -26, 104, 40, p.color);
  ctx.strokeStyle = '#5d3d20';
  ctx.lineWidth = 3;
  ctx.strokeRect(-52, -26, 104, 40);
  disc(ctx, -44, -18, 2.6, '#3d2812');
  disc(ctx, 44, -18, 2.6, '#3d2812');
  ctx.fillStyle = '#fff7e0';
  ctx.font = `bold ${p.text.length > 7 ? 15 : 19}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(p.text, 0, -5);
  ctx.restore();
}

// --- plants ------------------------------------------------------------

function paintTree(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 52, 42, 9);
  if (p.style === 'pine') {
    box(ctx, -5, 18, 10, 36, '#6b4423');
    tri(ctx, -40, 26, 40, 26, 0, -34, p.color);
    tri(ctx, -32, 2, 32, 2, 0, -52, p.color);
    tri(ctx, -24, -20, 24, -20, 0, -66, p.color);
    if (p.pattern === 'snow') {
      disc(ctx, -14, -8, 5, '#ffffff');
      disc(ctx, 12, 8, 5, '#ffffff');
      disc(ctx, 0, -44, 5, '#ffffff');
      disc(ctx, -20, 16, 4, '#ffffff');
    }
  } else if (p.style === 'palm') {
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 54);
    ctx.quadraticCurveTo(10, 0, 22, -42);
    ctx.stroke();
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.05 + i * 0.19);
      ctx.beginPath();
      ctx.moveTo(22, -42);
      ctx.quadraticCurveTo(22 + Math.cos(a) * 34, -42 - Math.sin(a) * 26 - 8,
        22 + Math.cos(a) * 58, -42 - Math.sin(a) * 20 + 16);
      ctx.stroke();
    }
    const nuts = [[14, -34], [28, -32], [21, -26], [34, -38], [10, -42]];
    for (let i = 0; i < Math.min(p.count, nuts.length); i++) disc(ctx, nuts[i][0], nuts[i][1], 6, '#6b4423');
  } else {
    box(ctx, -6, 8, 12, 46, '#7a5230');
    line(ctx, -4, 16, -26, -6, '#7a5230', 6);
    line(ctx, 4, 14, 28, -8, '#7a5230', 6);
    disc(ctx, -26, -18, 26, p.color);
    disc(ctx, 26, -20, 27, p.color);
    disc(ctx, 0, -36, 32, p.color);
    disc(ctx, -10, -42, 10, 'rgba(255,255,255,0.28)');
    const fruits = [[-24, -14], [8, -30], [26, -12], [-4, -8], [16, -44], [-34, -30]];
    for (let i = 0; i < Math.min(p.count, fruits.length); i++) disc(ctx, fruits[i][0], fruits[i][1], 5, '#e2483d');
  }
  ctx.restore();
}

function paintFlowerPatch(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  const spots = [[-44, 8], [-26, -4], [-8, 10], [10, -6], [28, 8], [44, -2], [-34, 18], [20, 18], [0, -14], [38, 16]];
  for (let i = 0; i < p.count && i < spots.length; i++) {
    const [fx, fy] = spots[i];
    line(ctx, fx, fy + 12, fx, fy, '#3e7d3a', 2.6);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      disc(ctx, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4, p.color);
    }
    disc(ctx, fx, fy, 3, '#ffd94d');
  }
  ctx.restore();
}

function paintBush(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 20, 44, 8);
  disc(ctx, -24, 4, 22, p.color);
  disc(ctx, 4, -6, 27, p.color);
  disc(ctx, 28, 6, 20, p.color);
  disc(ctx, -6, -14, 9, 'rgba(255,255,255,0.25)');
  disc(ctx, -18, 0, 3.4, '#ff8fab');
  disc(ctx, 14, -8, 3.4, '#ff8fab');
  disc(ctx, 26, 8, 3.4, '#ffd94d');
  ctx.restore();
}

function paintRock(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 16, 36, 7);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(-34, 14);
  ctx.lineTo(-22, -12);
  ctx.lineTo(2, -20);
  ctx.lineTo(26, -8);
  ctx.lineTo(34, 14);
  ctx.closePath();
  ctx.fill();
  tri(ctx, -22, -12, 2, -20, 0, 2, 'rgba(255,255,255,0.22)');
  line(ctx, -8, -4, 10, 8, 'rgba(0,0,0,0.18)', 2.4);
  ctx.restore();
}

// --- buildings and boats ----------------------------------------------

function paintHouse(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 56, 62, 10);
  box(ctx, -46, -6, 92, 60, p.wall || '#f6e3c1');
  ctx.strokeStyle = 'rgba(90,60,30,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-46, -6, 92, 60);
  tri(ctx, -56, -4, 56, -4, 0, -46, p.color);
  line(ctx, -56, -4, 56, -4, 'rgba(0,0,0,0.15)', 3);
  box(ctx, 24, -44, 12, 22, '#9a6a44');
  if (p.count > 0) {
    for (let i = 0; i < p.count; i++) disc(ctx, 30 + i * 3, -54 - i * 11, 6 + i * 1.6, 'rgba(255,255,255,0.75)');
  }
  box(ctx, -10, 14, 20, 40, '#7a4b26');
  disc(ctx, 5, 34, 2.4, '#ffd94d');
  box(ctx, -36, 8, 18, 18, p.window || '#bfe6f5');
  box(ctx, 18, 8, 18, 18, p.window || '#bfe6f5');
  line(ctx, -27, 8, -27, 26, '#7a4b26', 2);
  line(ctx, 27, 8, 27, 26, '#7a4b26', 2);
  if (p.pattern === 'snowcap') {
    tri(ctx, -30, -24, 30, -24, 0, -46, '#ffffff');
    box(ctx, -56, -8, 112, 5, '#ffffff');
  }
  ctx.restore();
}

function paintBoat(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(-58, 6);
  ctx.lineTo(58, 6);
  ctx.lineTo(40, 30);
  ctx.lineTo(-38, 30);
  ctx.closePath();
  ctx.fill();
  box(ctx, -58, 0, 116, 8, '#7a4b26');
  line(ctx, 0, 2, 0, -58, '#7a4b26', 4);
  tri(ctx, 3, -56, 3, -6, 42, -6, p.sail || '#fff7e0');
  tri(ctx, -3, -50, -3, -6, -30, -6, p.sail2 || '#ffd9a0');
  disc(ctx, -20, 16, 4, '#fff7e0');
  disc(ctx, 2, 16, 4, '#fff7e0');
  disc(ctx, 24, 16, 4, '#fff7e0');
  ctx.restore();
}

function paintLighthouse(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 84, 44, 8);
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath();
  ctx.moveTo(-20, 82);
  ctx.lineTo(-13, -30);
  ctx.lineTo(13, -30);
  ctx.lineTo(20, 82);
  ctx.closePath();
  ctx.fill();
  if (p.pattern === 'stripes') {
    box(ctx, -18, 40, 36, 14, p.color);
    box(ctx, -16, 4, 32, 14, p.color);
    box(ctx, -15, -28, 30, 10, p.color);
  } else {
    disc(ctx, 0, 46, 8, p.color);
    disc(ctx, -6, 12, 7, p.color);
    disc(ctx, 6, -16, 6, p.color);
  }
  box(ctx, -12, -52, 24, 22, '#33414f');
  disc(ctx, 0, -41, 7, '#ffe27a');
  tri(ctx, -16, -52, 16, -52, 0, -70, p.color);
  box(ctx, -7, 58, 14, 24, '#33414f');
  box(ctx, -6, 18, 12, 14, '#bfe6f5');
  ctx.restore();
}

// --- market and kitchen props ------------------------------------------

function paintUmbrella(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 4, 52, 40, 7);
  line(ctx, 0, 50, 0, -6, '#7a4b26', 4.4);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(0, -4, 54, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  if (p.pattern === 'stripes') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -4, 54, Math.PI, 0);
    ctx.closePath();
    ctx.clip();
    box(ctx, -36, -58, 14, 54, '#fff7e0');
    box(ctx, -6, -58, 14, 54, '#fff7e0');
    box(ctx, 24, -58, 14, 54, '#fff7e0');
    ctx.restore();
  } else if (p.pattern === 'dots') {
    disc(ctx, -28, -26, 6, '#fff7e0');
    disc(ctx, 0, -38, 6, '#fff7e0');
    disc(ctx, 28, -26, 6, '#fff7e0');
    disc(ctx, -12, -16, 5, '#fff7e0');
    disc(ctx, 14, -16, 5, '#fff7e0');
  }
  for (let i = 0; i < 5; i++) disc(ctx, -44 + i * 22, -4, 4, p.color);
  ctx.restore();
}

function paintBasket(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 24, 38, 7);
  const fruits = [[-24, -8], [-8, -14], [8, -12], [24, -8], [-16, -20], [2, -22], [16, -20], [0, -6]];
  const cols = ['#e2483d', '#ffb340', '#7ac74f', '#ffd94d'];
  for (let i = 0; i < Math.min(p.count, fruits.length); i++) {
    disc(ctx, fruits[i][0], fruits[i][1], 8, cols[i % cols.length]);
    disc(ctx, fruits[i][0] - 2, fruits[i][1] - 3, 2.4, 'rgba(255,255,255,0.5)');
  }
  ctx.fillStyle = '#b07a3f';
  ctx.beginPath();
  ctx.moveTo(-36, -4);
  ctx.lineTo(36, -4);
  ctx.lineTo(28, 22);
  ctx.lineTo(-28, 22);
  ctx.closePath();
  ctx.fill();
  line(ctx, -33, 4, 33, 4, '#8a5c28', 3);
  line(ctx, -30, 12, 30, 12, '#8a5c28', 3);
  line(ctx, -16, -3, -13, 21, '#8a5c28', 2.4);
  line(ctx, 0, -3, 0, 21, '#8a5c28', 2.4);
  line(ctx, 16, -3, 13, 21, '#8a5c28', 2.4);
  ctx.restore();
}

function paintLamp(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  line(ctx, 0, 56, 0, -18, '#33414f', 5);
  box(ctx, -12, 52, 24, 6, '#33414f');
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(-18, -16);
  ctx.lineTo(18, -16);
  ctx.lineTo(11, -34);
  ctx.lineTo(-11, -34);
  ctx.closePath();
  ctx.fill();
  disc(ctx, 0, -14, 7, '#ffe27a');
  disc(ctx, 0, -14, 14, 'rgba(255,226,122,0.28)');
  ctx.restore();
}

function paintJarRow(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  box(ctx, -58, 16, 116, 7, '#8a5c28');
  const cols = ['#e2483d', '#ffb340', '#4f9fd8', '#7ac74f', '#b07ac7', '#ffd94d'];
  for (let i = 0; i < p.count; i++) {
    const jx = -46 + i * 23;
    box(ctx, jx, -16, 17, 32, cols[i % cols.length]);
    box(ctx, jx - 1, -21, 19, 6, '#5d3d20');
    box(ctx, jx + 3, -8, 4, 16, 'rgba(255,255,255,0.45)');
  }
  ctx.restore();
}

function paintPot(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 30, 40, 7);
  box(ctx, -34, -12, 68, 38, p.color);
  box(ctx, -38, -18, 76, 8, '#33414f');
  disc(ctx, 0, -24, 6, '#33414f');
  line(ctx, -34, 2, -44, 2, '#33414f', 4);
  line(ctx, 34, 2, 44, 2, '#33414f', 4);
  box(ctx, -26, -6, 8, 24, 'rgba(255,255,255,0.3)');
  ctx.restore();
}

function paintKettle(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 26, 34, 6);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(-26, 24);
  ctx.lineTo(-20, -8);
  ctx.lineTo(20, -8);
  ctx.lineTo(26, 24);
  ctx.closePath();
  ctx.fill();
  tri(ctx, 20, -2, 38, -14, 24, 8, p.color);
  ctx.strokeStyle = '#33414f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -10, 16, Math.PI, 0);
  ctx.stroke();
  disc(ctx, 0, -12, 4.4, '#33414f');
  box(ctx, -16, -2, 6, 18, 'rgba(255,255,255,0.35)');
  ctx.restore();
}

function paintClock(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  disc(ctx, 0, 0, 30, '#fff7e0');
  ring(ctx, 0, 0, 30, p.color, 5);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, Math.cos(a) * 23, Math.sin(a) * 23, 1.8, '#33414f');
  }
  const hourA = (p.hour / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (p.minute / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 0, 0, Math.cos(hourA) * 14, Math.sin(hourA) * 14, '#33414f', 4);
  line(ctx, 0, 0, Math.cos(minA) * 20, Math.sin(minA) * 20, '#33414f', 3);
  disc(ctx, 0, 0, 3.4, '#e2483d');
  ctx.restore();
}

function paintWindow(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  box(ctx, -42, -46, 84, 92, '#7a4b26');
  box(ctx, -35, -39, 70, 78, '#bfe6f5');
  disc(ctx, 16, -22, 9, '#ffd94d');
  disc(ctx, -14, -26, 8, '#ffffff');
  disc(ctx, -4, -28, 10, '#ffffff');
  tri(ctx, -35, 39, -6, 6, 16, 39, '#7ac74f');
  tri(ctx, -2, 39, 22, 12, 35, 39, '#5da34a');
  line(ctx, 0, -39, 0, 39, '#7a4b26', 4);
  line(ctx, -35, 0, 35, 0, '#7a4b26', 4);
  if (p.pattern === 'stripes') {
    box(ctx, -35, -39, 10, 78, p.color);
    box(ctx, 25, -39, 10, 78, p.color);
  } else {
    box(ctx, -35, -39, 70, 10, p.color);
  }
  ctx.restore();
}

function paintChair(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 44, 34, 6);
  box(ctx, -22, -38, 8, 44, p.color);
  box(ctx, 14, -38, 8, 44, p.color);
  box(ctx, -22, -38, 44, 8, p.color);
  box(ctx, -22, -18, 44, 7, p.color);
  box(ctx, -26, 4, 52, 9, p.color);
  box(ctx, -22, 13, 7, 30, '#7a4b26');
  box(ctx, 15, 13, 7, 30, '#7a4b26');
  ctx.restore();
}

function paintCat(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 30, 34, 6);
  ctx.strokeStyle = p.color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(20, 22);
  ctx.quadraticCurveTo(44, 10, 38, -12);
  ctx.stroke();
  disc(ctx, 0, 12, 20, p.color);
  disc(ctx, -6, -12, 15, p.color);
  tri(ctx, -19, -20, -15, -34, -6, -24, p.color);
  tri(ctx, 2, -25, 8, -36, 10, -20, p.color);
  disc(ctx, -11, -13, 2.2, '#22303c');
  disc(ctx, 1, -13, 2.2, '#22303c');
  disc(ctx, -5, -7, 2, '#e2483d');
  line(ctx, -18, -6, -26, -8, '#22303c', 1.6);
  line(ctx, 8, -6, 16, -8, '#22303c', 1.6);
  ctx.restore();
}

// --- workshop props ------------------------------------------------------

function paintBicycle(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 42, 62, 7);
  ring(ctx, -38, 18, 22, '#22303c', 4.4);
  ring(ctx, 38, 18, 22, '#22303c', 4.4);
  for (const wx of [-38, 38]) {
    line(ctx, wx - 20, 18, wx + 20, 18, '#8fa3b3', 1.8);
    line(ctx, wx, -2, wx, 38, '#8fa3b3', 1.8);
    disc(ctx, wx, 18, 3.4, '#22303c');
  }
  line(ctx, -38, 18, -8, -12, p.color, 4.6);
  line(ctx, -8, -12, 30, -10, p.color, 4.6);
  line(ctx, 30, -10, 38, 18, p.color, 4.6);
  line(ctx, -8, -12, 4, 18, p.color, 4.6);
  line(ctx, 4, 18, -38, 18, p.color, 4.6);
  line(ctx, -8, -12, -12, -22, '#22303c', 3.6);
  box(ctx, -22, -26, 20, 5, '#7a4b26');
  line(ctx, 30, -10, 34, -22, '#22303c', 3.6);
  line(ctx, 26, -22, 42, -22, '#22303c', 3.6);
  disc(ctx, 4, 18, 5, '#22303c');
  ctx.restore();
}

function paintWheel(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  ring(ctx, 0, 0, 30, '#22303c', 8);
  ring(ctx, 0, 0, 20, '#8fa3b3', 3);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    line(ctx, 0, 0, Math.cos(a) * 20, Math.sin(a) * 20, '#8fa3b3', 2.2);
  }
  disc(ctx, 0, 0, 5, '#22303c');
  ctx.restore();
}

function paintToolbox(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 26, 44, 6);
  box(ctx, -42, -8, 84, 32, p.color);
  box(ctx, -42, -8, 84, 9, 'rgba(0,0,0,0.18)');
  ctx.strokeStyle = '#33414f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.lineTo(-16, -20);
  ctx.lineTo(16, -20);
  ctx.lineTo(16, -8);
  ctx.stroke();
  box(ctx, -6, 2, 12, 10, '#ffd94d');
  if (p.pattern === 'dots') {
    disc(ctx, -26, 10, 4, '#fff7e0');
    disc(ctx, 26, 10, 4, '#fff7e0');
  }
  ctx.restore();
}

function paintHelmet(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 22, 38, 6);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(0, 8, 32, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  box(ctx, -36, 6, 72, 7, '#33414f');
  box(ctx, -6, -24, 12, 30, 'rgba(255,255,255,0.4)');
  ctx.restore();
}

// --- festival, snow and beach props --------------------------------------

function paintKite(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  tri(ctx, 0, -34, 24, 0, 0, 0, p.color);
  tri(ctx, 0, -34, -24, 0, 0, 0, p.color2 || '#ffd94d');
  tri(ctx, 0, 38, 24, 0, 0, 0, p.color2 || '#ffd94d');
  tri(ctx, 0, 38, -24, 0, 0, 0, p.color);
  if (p.pattern === 'dots') {
    disc(ctx, 0, -14, 5, '#fff7e0');
    disc(ctx, 0, 14, 5, '#fff7e0');
  }
  ctx.strokeStyle = '#33414f';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 38);
  ctx.quadraticCurveTo(-12, 58, 4, 76);
  ctx.stroke();
  tri(ctx, -6, 52, 6, 52, 0, 60, '#e2483d');
  tri(ctx, -4, 66, 8, 66, 2, 74, '#4f9fd8');
  ctx.restore();
}

function paintBalloon(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  ctx.strokeStyle = '#33414f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 26);
  ctx.quadraticCurveTo(-8, 44, 2, 62);
  ctx.stroke();
  disc(ctx, 0, 0, 26, p.color);
  disc(ctx, -9, -10, 7, 'rgba(255,255,255,0.45)');
  tri(ctx, -5, 24, 5, 24, 0, 32, p.color);
  ctx.restore();
}

function paintBunting(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.strokeStyle = '#33414f';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-70, -14);
  ctx.quadraticCurveTo(0, 14, 70, -14);
  ctx.stroke();
  const cols = ['#e2483d', '#ffb340', '#ffd94d', '#7ac74f', '#4f9fd8', '#b07ac7'];
  for (let i = 0; i < p.count; i++) {
    const t = p.count === 1 ? 0.5 : i / (p.count - 1);
    const fx = -64 + t * 128;
    const fy = -12 + Math.sin(t * Math.PI) * 16;
    tri(ctx, fx - 9, fy, fx + 9, fy, fx, fy + 20, cols[i % cols.length]);
  }
  ctx.restore();
}

function paintSnowman(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 46, 40, 7);
  disc(ctx, 0, 26, 24, '#ffffff');
  disc(ctx, 0, -6, 17, '#ffffff');
  disc(ctx, -6, -10, 2.2, '#22303c');
  disc(ctx, 6, -10, 2.2, '#22303c');
  tri(ctx, 0, -6, 0, -2, 14, -4, '#ff8c42');
  box(ctx, -14, -28, 28, 6, '#33414f');
  box(ctx, -9, -40, 18, 13, '#33414f');
  box(ctx, -15, 4, 30, 7, p.color);
  box(ctx, 8, 10, 8, 16, p.color);
  disc(ctx, 0, 20, 2.6, '#22303c');
  disc(ctx, 0, 30, 2.6, '#22303c');
  line(ctx, -20, 16, -38, 2, '#7a4b26', 3.4);
  line(ctx, 20, 16, 38, 0, '#7a4b26', 3.4);
  ctx.restore();
}

function paintWreath(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ring(ctx, 0, 0, 20, '#3e7d3a', 9);
  disc(ctx, -14, -14, 4, p.color);
  disc(ctx, 14, -12, 4, p.color);
  disc(ctx, 0, 19, 4, p.color);
  disc(ctx, -19, 6, 3.4, '#ffd94d');
  disc(ctx, 19, 8, 3.4, '#ffd94d');
  tri(ctx, -7, 22, 7, 22, 0, 32, p.color);
  ctx.restore();
}

function paintBucket(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 28, 34, 6);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(-26, -14);
  ctx.lineTo(26, -14);
  ctx.lineTo(20, 26);
  ctx.lineTo(-20, 26);
  ctx.closePath();
  ctx.fill();
  box(ctx, -28, -19, 56, 7, '#33414f');
  line(ctx, -18, 2, 18, 2, 'rgba(255,255,255,0.4)', 3);
  ctx.strokeStyle = '#33414f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -16, 20, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

function paintShells(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  const spots = [[-40, 6], [-18, -4], [4, 8], [26, -2], [44, 8], [-28, 16], [16, 16], [0, -12]];
  for (let i = 0; i < p.count && i < spots.length; i++) {
    const [sx, sy] = spots[i];
    if (i % 2 === 0) {
      ctx.fillStyle = '#ffb340';
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k / 5) * Math.PI * 2;
        const a2 = a + Math.PI / 5;
        ctx.lineTo(sx + Math.cos(a) * 10, sy + Math.sin(a) * 10);
        ctx.lineTo(sx + Math.cos(a2) * 4.4, sy + Math.sin(a2) * 4.4);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#ffd9e8';
      ctx.beginPath();
      ctx.arc(sx, sy, 8, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      line(ctx, sx - 5, sy, sx, sy - 7, '#e58bb1', 1.6);
      line(ctx, sx + 5, sy, sx, sy - 7, '#e58bb1', 1.6);
    }
  }
  ctx.restore();
}

function paintBall(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 26, 30, 5);
  disc(ctx, 0, 0, 26, '#fff7e0');
  if (p.pattern === 'stripes') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.clip();
    box(ctx, -26, -26, 13, 52, p.color);
    box(ctx, 0, -26, 13, 52, p.color);
    ctx.restore();
  } else {
    disc(ctx, -9, -6, 7, p.color);
    disc(ctx, 10, 8, 6, p.color);
    disc(ctx, 4, -14, 5, p.color);
  }
  ring(ctx, 0, 0, 26, 'rgba(51,65,79,0.35)', 2);
  ctx.restore();
}

function paintBoard(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.rotate(0.22);
  groundShadow(ctx, 0, 52, 30, 6);
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  box(ctx, -4, -46, 8, 92, '#fff7e0');
  disc(ctx, 0, -22, 6, '#ffd94d');
  ctx.restore();
}

function paintCrab(ctx, o, p) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(p.scale, p.scale);
  groundShadow(ctx, 0, 18, 34, 5);
  disc(ctx, 0, 2, 17, p.color);
  disc(ctx, -24, -8, 8, p.color);
  disc(ctx, 24, -8, 8, p.color);
  line(ctx, -14, 8, -28, 16, p.color, 3.4);
  line(ctx, 14, 8, 28, 16, p.color, 3.4);
  line(ctx, -16, 2, -30, 6, p.color, 3);
  line(ctx, 16, 2, 30, 6, p.color, 3);
  disc(ctx, -6, -8, 2.6, '#22303c');
  disc(ctx, 6, -8, 2.6, '#22303c');
  ctx.restore();
}

const PAINTERS = {
  sun: paintSun, cloud: paintCloud, birds: paintBirds, sign: paintSign,
  tree: paintTree, flowers: paintFlowerPatch, bush: paintBush, rock: paintRock,
  house: paintHouse, boat: paintBoat, lighthouse: paintLighthouse,
  umbrella: paintUmbrella, basket: paintBasket, lamp: paintLamp,
  jars: paintJarRow, pot: paintPot, kettle: paintKettle, clock: paintClock,
  window: paintWindow, chair: paintChair, cat: paintCat,
  bicycle: paintBicycle, wheel: paintWheel, toolbox: paintToolbox,
  helmet: paintHelmet, kite: paintKite, balloon: paintBalloon,
  bunting: paintBunting, snowman: paintSnowman, wreath: paintWreath,
  bucket: paintBucket, shells: paintShells, ball: paintBall,
  board: paintBoard, crab: paintCrab,
};

// Effective params for one object on one panel: base values, overridden
// by the object's alt block on the right (altered) panel.
export function effectiveParams(obj, altered) {
  const p = {
    color: obj.color || '#e2483d',
    color2: obj.color2,
    sail: obj.sail,
    sail2: obj.sail2,
    wall: obj.wall,
    window: obj.window,
    scale: obj.scale || 1,
    text: obj.text || '',
    count: obj.count ?? 3,
    pattern: obj.pattern || 'plain',
    style: obj.style || 'round',
    hour: obj.hour ?? 10,
    minute: obj.minute ?? 10,
  };
  if (altered && obj.alt) Object.assign(p, obj.alt);
  return p;
}

// Draw one object unless this panel's variant hides it.
export function drawObject(ctx, obj, altered) {
  if (altered && obj.alt && obj.alt.removed) return;
  if (!altered && obj.onlyRight) return;
  const painter = PAINTERS[obj.type];
  if (painter) painter(ctx, obj, effectiveParams(obj, altered));
}

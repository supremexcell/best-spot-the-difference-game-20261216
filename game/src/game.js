// Kartu Pos Kembar game state, rendering and input. Two postcard
// panels per level: the left is the original scene, the right carries
// the differences. Click either panel to mark a difference on both.

import { SCENES, sceneDifferences, paintBackground, TOTAL_DIFFERENCES } from './scenes.js';
import { drawObject } from './painters.js';
import { countingContext, roundRectPath } from './rng.js';
import { Juice, reducedMotion } from './juice.js';
import { Bleeper } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

const PANEL_L = { x: 24, y: 118, w: 432, h: 432 };
const PANEL_R = { x: 472, y: 118, w: 432, h: 432 };
const LIST_BOX = { x: 920, y: 118, w: 336, h: 432 };
const PANEL_SCALE = PANEL_L.w / 600;

const INK = '#22303c';
const PAPER = '#fffaf0';
const GREEN = '#2eb85c';
const RED = '#e2483d';
const GOLD = '#ffb340';

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function gradeFor(accuracy, timeFrac) {
  if (accuracy >= 95 && timeFrac > 0.2) return 'S';
  if (accuracy >= 85) return 'A';
  if (accuracy >= 70) return 'B';
  return 'C';
}

function starsFor(accuracy) {
  if (accuracy >= 90) return 3;
  if (accuracy >= 75) return 2;
  return 1;
}

export class Game {
  constructor(canvas, statusEl) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.statusEl = statusEl;
    this.juice = new Juice();
    this.audio = new Bleeper();
    this.state = 'title';
    this.levelIndex = 0;
    this.unlocked = 1;
    this.stars = new Array(SCENES.length).fill(0);
    this.loadProgress();
    this.sceneCache = new Map();
    this.primitiveCounts = [];
    this.mouse = { x: -999, y: -999, panel: -1 };
    this.magnifier = false;
    this.time = 0;
    this.lastTs = 0;
    this.prepareScene(7); // cover scene for the title demo pair
    this.announce('Kartu Pos Kembar. Press PLAY or choose a postcard.');
  }

  // --- progress -----------------------------------------------------------

  loadProgress() {
    try {
      const raw = localStorage.getItem('kartu-pos-kembar');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Number.isInteger(data.unlocked)) this.unlocked = Math.min(SCENES.length, Math.max(1, data.unlocked));
      if (Array.isArray(data.stars)) this.stars = data.stars.slice(0, SCENES.length).map((n) => n | 0);
    } catch { /* storage unavailable: progress stays in memory */ }
  }

  saveProgress() {
    try {
      localStorage.setItem('kartu-pos-kembar', JSON.stringify({ unlocked: this.unlocked, stars: this.stars }));
    } catch { /* ignore */ }
  }

  announce(text) {
    if (this.statusEl) this.statusEl.textContent = text;
  }

  // --- scene rendering ------------------------------------------------------

  renderScenePanel(scene, altered) {
    const c = document.createElement('canvas');
    c.width = 600;
    c.height = 600;
    const counter = { n: 0 };
    const ctx = countingContext(c.getContext('2d'), counter);
    paintBackground(ctx, scene);
    for (const obj of scene.objects) drawObject(ctx, obj, altered);
    return { canvas: c, primitives: counter.n };
  }

  prepareScene(index) {
    if (!this.sceneCache.has(index)) {
      const scene = SCENES[index];
      const left = this.renderScenePanel(scene, false);
      const right = this.renderScenePanel(scene, true);
      this.sceneCache.set(index, { left: left.canvas, right: right.canvas });
      this.primitiveCounts[index] = left.primitives;
      console.log(`[KartuPosKembar] scene "${scene.name}" primitives: ${left.primitives}`);
    }
    return this.sceneCache.get(index);
  }

  // --- level flow -------------------------------------------------------------

  startLevel(index) {
    this.levelIndex = index;
    const scene = SCENES[index];
    this.panels = this.prepareScene(index);
    this.diffs = sceneDifferences(scene).map((d) => ({ ...d, found: false }));
    this.foundCount = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.hits = 0;
    this.misses = 0;
    this.hintsLeft = 3;
    this.hintTarget = null;
    this.hintT = 0;
    this.wrongMarks = [];
    this.timeLeft = scene.time;
    this.timeBonus = 0;
    this.magnifier = false;
    this.state = 'playing';
    this.juice.clearConfetti();
    this.announce(`${scene.name}: find ${this.diffs.length} differences.`);
  }

  accuracy() {
    const total = this.hits + this.misses;
    return total === 0 ? 100 : Math.round((this.hits / total) * 100);
  }

  multiplier() {
    return Math.min(4, 1 + Math.floor(Math.max(0, this.streak - 1) / 3));
  }

  completeLevel() {
    const scene = SCENES[this.levelIndex];
    this.timeBonus = Math.floor(this.timeLeft) * 5;
    this.score += this.timeBonus;
    this.lastGrade = gradeFor(this.accuracy(), this.timeLeft / scene.time);
    this.lastStars = starsFor(this.accuracy());
    this.stars[this.levelIndex] = Math.max(this.stars[this.levelIndex], this.lastStars);
    this.unlocked = Math.min(SCENES.length, Math.max(this.unlocked, this.levelIndex + 2));
    this.saveProgress();
    this.audio.complete();
    this.juice.launchConfetti(VIEW_W, VIEW_H);
    if (this.levelIndex === SCENES.length - 1) {
      this.state = 'win';
      this.announce(`All ${TOTAL_DIFFERENCES} differences found!`);
    } else {
      this.state = 'complete';
      this.announce(`Postcard complete! Grade ${this.lastGrade}.`);
    }
  }

  timeUp() {
    this.state = 'timeup';
    this.audio.timeUp();
    this.announce('Time is up. Try the postcard again.');
  }

  toTitle() {
    this.state = 'title';
    this.juice.clearConfetti();
    this.prepareScene(7);
    this.announce('Kartu Pos Kembar. Press PLAY or choose a postcard.');
  }

  // --- gameplay actions ---------------------------------------------------------

  useHint() {
    if (this.state !== 'playing' || this.hintsLeft <= 0) return;
    const open = this.diffs.filter((d) => !d.found);
    if (open.length === 0) return;
    this.hintsLeft -= 1;
    this.hintTarget = open[Math.floor(Math.random() * open.length)];
    this.hintT = 0;
    this.audio.hint();
    this.announce(`Hint: look near "${this.hintTarget.label}". ${this.hintsLeft} hints left.`);
  }

  panelAt(x, y) {
    for (const [i, p] of [PANEL_L, PANEL_R].entries()) {
      if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) return i;
    }
    return -1;
  }

  scenePoint(panel, x, y) {
    const p = panel === 0 ? PANEL_L : PANEL_R;
    return { sx: ((x - p.x) / p.w) * 600, sy: ((y - p.y) / p.h) * 600 };
  }

  panelPoint(panel, sx, sy) {
    const p = panel === 0 ? PANEL_L : PANEL_R;
    return { x: p.x + sx * PANEL_SCALE, y: p.y + sy * PANEL_SCALE };
  }

  clickPanel(panel, x, y) {
    const { sx, sy } = this.scenePoint(panel, x, y);
    let best = null;
    let bestDist = Infinity;
    for (const d of this.diffs) {
      if (d.found) continue;
      const dist = Math.hypot(sx - d.x, sy - d.y);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    }
    if (best) {
      best.found = true;
      this.foundCount += 1;
      this.hits += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const points = 100 * this.multiplier();
      this.score += points;
      if (this.hintTarget === best) this.hintTarget = null;
      const at = this.panelPoint(panel, best.x, best.y);
      this.juice.celebrate(at.x, at.y, `+${points}`);
      this.audio.found(this.streak);
      this.announce(`Found: ${best.label}. ${this.diffs.length - this.foundCount} to go.`);
      if (this.foundCount === this.diffs.length) this.completeLevel();
    } else {
      this.misses += 1;
      this.streak = 0;
      this.score = Math.max(0, this.score - 10);
      this.wrongMarks.push({ panel, sx, sy, t: 0 });
      this.juice.penalise(x, y);
      this.audio.wrong();
      this.announce('Not a difference. Minus 10 points.');
    }
  }

  // --- buttons -------------------------------------------------------------------

  buttons() {
    const list = [];
    if (this.state === 'title') {
      list.push({ id: 'play', x: 540, y: 292, w: 200, h: 54, label: 'PLAY' });
      SCENES.forEach((scene, i) => {
        const cx = 70 + (i % 4) * 292;
        const cy = 392 + Math.floor(i / 4) * 168;
        list.push({ id: `level-${i}`, x: cx, y: cy, w: 262, h: 148, label: scene.name, level: i });
      });
    } else if (this.state === 'playing') {
      list.push(
        { id: 'hint', x: 24, y: 574, w: 196, h: 48, label: `HINT (H)  x${this.hintsLeft}` },
        { id: 'zoom', x: 234, y: 574, w: 226, h: 48, label: this.magnifier ? 'LENS ON (Z)' : 'LENS (Z)' },
        { id: 'restart', x: 474, y: 574, w: 196, h: 48, label: 'RESTART (R)' },
        { id: 'sound', x: 684, y: 574, w: 196, h: 48, label: this.audio.muted ? 'SOUND OFF (M)' : 'SOUND ON (M)' },
        { id: 'menu', x: 894, y: 574, w: 166, h: 48, label: 'MENU (ESC)' },
      );
    } else if (this.state === 'complete') {
      list.push(
        { id: 'next', x: 470, y: 512, w: 160, h: 52, label: 'NEXT' },
        { id: 'menu', x: 650, y: 512, w: 160, h: 52, label: 'MENU' },
      );
    } else if (this.state === 'timeup') {
      list.push(
        { id: 'retry', x: 470, y: 512, w: 160, h: 52, label: 'RETRY' },
        { id: 'menu', x: 650, y: 512, w: 160, h: 52, label: 'MENU' },
      );
    } else if (this.state === 'win') {
      list.push({ id: 'menu', x: 560, y: 560, w: 160, h: 52, label: 'MENU' });
    }
    return list;
  }

  pressButton(id) {
    this.audio.click();
    if (id === 'play') this.startLevel(Math.min(this.unlocked - 1, SCENES.length - 1));
    else if (id.startsWith('level-')) {
      const i = Number(id.slice(6));
      if (i < this.unlocked) this.startLevel(i);
    } else if (id === 'hint') this.useHint();
    else if (id === 'zoom') this.magnifier = !this.magnifier;
    else if (id === 'restart' || id === 'retry') this.startLevel(this.levelIndex);
    else if (id === 'sound') this.audio.muted = !this.audio.muted;
    else if (id === 'next') this.startLevel(Math.min(this.levelIndex + 1, SCENES.length - 1));
    else if (id === 'menu') this.toTitle();
  }

  // --- input ------------------------------------------------------------------------

  onClick(x, y) {
    for (const b of this.buttons()) {
      if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
        this.pressButton(b.id);
        return;
      }
    }
    if (this.state === 'playing') {
      const panel = this.panelAt(x, y);
      if (panel >= 0) this.clickPanel(panel, x, y);
    }
  }

  onMove(x, y) {
    this.mouse.x = x;
    this.mouse.y = y;
    this.mouse.panel = this.panelAt(x, y);
  }

  onKey(key) {
    const k = key.toLowerCase();
    if (k >= '1' && k <= '8') {
      const i = Number(k) - 1;
      if (i < this.unlocked) this.startLevel(i);
      return;
    }
    if (k === 'h') this.useHint();
    else if (k === 'z' && this.state === 'playing') this.magnifier = !this.magnifier;
    else if (k === 'r' && (this.state === 'playing' || this.state === 'timeup')) this.startLevel(this.levelIndex);
    else if (k === 'm') this.audio.muted = !this.audio.muted;
    else if (k === 'escape') this.toTitle();
    else if (k === 'enter') {
      if (this.state === 'title') this.pressButton('play');
      else if (this.state === 'complete') this.pressButton('next');
      else if (this.state === 'timeup') this.pressButton('retry');
      else if (this.state === 'win') this.pressButton('menu');
    }
  }

  // --- update -------------------------------------------------------------------------

  frame(ts) {
    const dt = Math.min(0.05, this.lastTs ? (ts - this.lastTs) / 1000 : 0.016);
    this.lastTs = ts;
    this.time += dt;
    if (this.state === 'playing') {
      this.timeLeft -= dt;
      if (this.hintTarget) {
        this.hintT += dt;
        if (this.hintT > 2.6) this.hintTarget = null;
      }
      this.wrongMarks = this.wrongMarks.filter((m) => (m.t += dt) < 0.55);
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.timeUp(); }
    }
    this.juice.update(dt, VIEW_W, VIEW_H);
    this.draw();
  }

  // --- drawing ---------------------------------------------------------------------------

  draw() {
    const ctx = this.ctx;
    const shake = this.juice.shakeOffset();
    ctx.save();
    ctx.translate(shake.x, shake.y);
    ctx.fillStyle = '#2b3a4a';
    ctx.fillRect(-20, -20, VIEW_W + 40, VIEW_H + 40);
    if (this.state === 'title') this.drawTitle(ctx);
    else {
      this.drawPlayfield(ctx);
      if (this.state === 'complete') this.drawComplete(ctx);
      else if (this.state === 'timeup') this.drawTimeUp(ctx);
      else if (this.state === 'win') this.drawWin(ctx);
    }
    this.juice.draw(ctx);
    ctx.restore();
  }

  drawPanel(ctx, panel, image, label) {
    ctx.fillStyle = PAPER;
    roundRectPath(ctx, panel.x - 7, panel.y - 7, panel.w + 14, panel.h + 14, 14);
    ctx.fill();
    ctx.drawImage(image, panel.x, panel.y, panel.w, panel.h);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, panel.x, panel.y - 14);
  }

  drawFoundMarkers(ctx) {
    for (const d of this.diffs) {
      if (!d.found) continue;
      for (const panel of [0, 1]) {
        const at = this.panelPoint(panel, d.x, d.y);
        const r = Math.max(19, d.r * PANEL_SCALE * 0.82);
        ctx.strokeStyle = 'rgba(255,252,240,0.95)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = GREEN;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = GREEN;
        ctx.beginPath();
        ctx.arc(at.x + r * 0.74, at.y - r * 0.74, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(at.x + r * 0.74 - 5, at.y - r * 0.74);
        ctx.lineTo(at.x + r * 0.74 - 1.4, at.y - r * 0.74 + 4);
        ctx.lineTo(at.x + r * 0.74 + 5.4, at.y - r * 0.74 - 4);
        ctx.stroke();
      }
    }
  }

  drawHintRing(ctx) {
    if (!this.hintTarget) return;
    const pulse = reducedMotion ? 0.5 : (Math.sin(this.time * 9) + 1) / 2;
    for (const panel of [0, 1]) {
      const at = this.panelPoint(panel, this.hintTarget.x, this.hintTarget.y);
      ctx.strokeStyle = `rgba(255,176,64,${0.55 + pulse * 0.45})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(at.x, at.y, 26 + pulse * 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,252,240,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(at.x, at.y, 20 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  drawWrongMarks(ctx) {
    for (const m of this.wrongMarks) {
      const at = this.panelPoint(m.panel, m.sx, m.sy);
      const alpha = 1 - m.t / 0.55;
      ctx.strokeStyle = `rgba(226,72,61,${alpha})`;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(at.x - 11, at.y - 11);
      ctx.lineTo(at.x + 11, at.y + 11);
      ctx.moveTo(at.x + 11, at.y - 11);
      ctx.lineTo(at.x - 11, at.y + 11);
      ctx.stroke();
    }
  }

  drawMagnifier(ctx) {
    if (!this.magnifier || this.mouse.panel < 0) return;
    const { sx, sy } = this.scenePoint(this.mouse.panel, this.mouse.x, this.mouse.y);
    const lensR = 80;
    const zoom = 2.2;
    for (const panel of [0, 1]) {
      const at = this.panelPoint(panel, sx, sy);
      const img = panel === 0 ? this.panels.left : this.panels.right;
      ctx.save();
      ctx.beginPath();
      ctx.arc(at.x, at.y, lensR, 0, Math.PI * 2);
      ctx.clip();
      const srcW = (lensR * 2) / (PANEL_SCALE * zoom);
      ctx.drawImage(img, sx - srcW / 2, sy - srcW / 2, srcW, srcW,
        at.x - lensR, at.y - lensR, lensR * 2, lensR * 2);
      ctx.restore();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(at.x, at.y, lensR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(34,48,60,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(at.x - 7, at.y);
      ctx.lineTo(at.x + 7, at.y);
      ctx.moveTo(at.x, at.y - 7);
      ctx.lineTo(at.x, at.y + 7);
      ctx.stroke();
    }
  }

  drawHud(ctx) {
    const scene = SCENES[this.levelIndex];
    ctx.textAlign = 'left';
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('KARTU POS KEMBAR', 24, 40);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText(`${this.levelIndex + 1}. ${scene.name} — ${scene.sub}`, 24, 66);
    // Big counter pill, readable at thumbnail size.
    const toGo = this.diffs.length - this.foundCount;
    ctx.fillStyle = '#ffd94d';
    roundRectPath(ctx, 400, 14, 480, 52, 26);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 27px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.foundCount} OF ${this.diffs.length} FOUND · ${toGo} TO GO`, 640, 49);
    // Score / accuracy / combo pills.
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillStyle = PAPER;
    roundRectPath(ctx, 902, 14, 112, 34, 17);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(`SCORE ${this.score}`, 958, 37);
    ctx.fillStyle = PAPER;
    roundRectPath(ctx, 1022, 14, 104, 34, 17);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(`ACC ${this.accuracy()}%`, 1074, 37);
    if (this.streak >= 2) {
      ctx.fillStyle = this.streak >= 3 ? '#ff9e4d' : '#ffd9a0';
      roundRectPath(ctx, 1134, 14, 122, 34, 17);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.fillText(`COMBO x${this.multiplier()}`, 1201, 37);
      if (this.streak >= 3) this.drawFlame(ctx, 1146, 31);
    }
    // Countdown with draining bar; red + pulse under 10 seconds.
    const frac = Math.max(0, this.timeLeft / scene.time);
    const danger = this.timeLeft < 10 && this.state === 'playing';
    const pulse = danger && !reducedMotion ? 1 + Math.sin(this.time * 12) * 0.12 : 1;
    ctx.fillStyle = 'rgba(255,250,240,0.25)';
    roundRectPath(ctx, 902, 56, 354, 16, 8);
    ctx.fill();
    ctx.fillStyle = danger ? RED : GREEN;
    if (frac > 0) {
      roundRectPath(ctx, 902, 56, Math.max(14, 354 * frac), 16, 8);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(1079, 92);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = danger ? '#ff8a7a' : PAPER;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`TIME ${fmtTime(this.timeLeft)}`, 0, 0);
    ctx.restore();
    // Album progress lives in the bottom strip; the HUD stays clean.
  }

  drawFlame(ctx, x, y) {
    ctx.fillStyle = '#e2483d';
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.quadraticCurveTo(x + 7, y - 1, x + 4, y + 5);
    ctx.quadraticCurveTo(x, y + 9, x - 4, y + 5);
    ctx.quadraticCurveTo(x - 7, y - 1, x, y - 9);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x, y + 3, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawChecklist(ctx) {
    ctx.fillStyle = PAPER;
    roundRectPath(ctx, LIST_BOX.x, LIST_BOX.y, LIST_BOX.w, LIST_BOX.h, 12);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('DIFFERENCES', LIST_BOX.x + 16, LIST_BOX.y + 28);
    const rowH = Math.min(24, (LIST_BOX.h - 122) / this.diffs.length);
    const rowFont = rowH < 20 ? 13 : 14;
    this.diffs.forEach((d, i) => {
      const y = LIST_BOX.y + 44 + i * rowH;
      if (d.found) {
        ctx.fillStyle = '#e3f6e8';
        ctx.fillRect(LIST_BOX.x + 10, y - 3, LIST_BOX.w - 20, rowH - 2);
        ctx.strokeStyle = GREEN;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(LIST_BOX.x + 18, y + rowH / 2 - 2);
        ctx.lineTo(LIST_BOX.x + 23, y + rowH / 2 + 3);
        ctx.lineTo(LIST_BOX.x + 31, y + rowH / 2 - 6);
        ctx.stroke();
        ctx.fillStyle = '#1d7a3a';
        ctx.font = `bold ${rowFont}px Georgia, serif`;
        ctx.fillText(d.label, LIST_BOX.x + 40, y + rowH / 2 + 4);
      } else {
        ctx.fillStyle = '#8a94a3';
        ctx.font = `bold ${rowFont}px Georgia, serif`;
        ctx.fillText('?', LIST_BOX.x + 21, y + rowH / 2 + 4);
        ctx.font = `${rowFont}px Georgia, serif`;
        ctx.fillText('Hidden difference', LIST_BOX.x + 40, y + rowH / 2 + 4);
      }
    });
    // Checklist footer: progress bar, hints and accuracy fill the card.
    const footY = LIST_BOX.y + LIST_BOX.h - 64;
    ctx.fillStyle = INK;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('PROGRESS', LIST_BOX.x + 16, footY);
    ctx.fillStyle = '#e8dfc8';
    roundRectPath(ctx, LIST_BOX.x + 16, footY + 8, LIST_BOX.w - 32, 14, 7);
    ctx.fill();
    ctx.fillStyle = GREEN;
    const frac = this.diffs.length ? this.foundCount / this.diffs.length : 0;
    if (frac > 0) {
      roundRectPath(ctx, LIST_BOX.x + 16, footY + 8, Math.max(14, (LIST_BOX.w - 32) * frac), 14, 7);
      ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.font = '14px Georgia, serif';
    ctx.fillText(`Hints left: ${this.hintsLeft}   Accuracy: ${this.accuracy()}%   Streak: ${this.streak}`, LIST_BOX.x + 16, footY + 44);
  }

  drawButtons(ctx) {
    for (const b of this.buttons()) {
      if (b.id.startsWith('level-')) continue;
      const active = (b.id === 'zoom' && this.magnifier) || b.id === 'play' || b.id === 'next';
      ctx.fillStyle = active ? GOLD : PAPER;
      roundRectPath(ctx, b.x, b.y, b.w, b.h, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(34,48,60,0.35)';
      ctx.lineWidth = 2;
      roundRectPath(ctx, b.x, b.y, b.w, b.h, 12);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 6);
    }
  }

  drawPlayfield(ctx) {
    this.drawHud(ctx);
    this.drawPanel(ctx, PANEL_L, this.panels.left, 'ORIGINAL POSTCARD');
    this.drawPanel(ctx, PANEL_R, this.panels.right, 'TWIN POSTCARD');
    this.drawFoundMarkers(ctx);
    this.drawHintRing(ctx);
    this.drawWrongMarks(ctx);
    this.drawMagnifier(ctx);
    this.drawChecklist(ctx);
    this.drawButtons(ctx);
    ctx.fillStyle = '#cfe0f2';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click a difference on either postcard. Keys: 1-8 postcards · H hint · Z lens · R restart · M sound · Esc menu', 24, 652);
    ctx.fillText(`Hints left: ${this.hintsLeft}    Streak: ${this.streak}    Best streak: ${this.bestStreak}    Wrong clicks cost 10 points.`, 24, 678);
    ctx.fillText('Fair but sneaky: similar colours, small counts in busy corners, one or two real hiders per late postcard.', 24, 704);
    this.drawAlbumStrip(ctx);
  }

  // Bottom strip: the eight-postcard album with stars earned so far.
  drawAlbumStrip(ctx) {
    ctx.fillStyle = '#ffd9a0';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('POSTCARD ALBUM', 24, 736);
    SCENES.forEach((scene, i) => {
      const x = 24 + i * 155;
      const locked = i >= this.unlocked;
      ctx.fillStyle = locked ? '#42566b' : (i === this.levelIndex ? GOLD : PAPER);
      roundRectPath(ctx, x, 744, 146, 44, 9);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText(`${i + 1}. ${scene.name}`, x + 9, 762);
      ctx.font = '11px Georgia, serif';
      ctx.fillText(locked ? 'Locked' : `${sceneDifferences(scene).length} diffs · ${'★'.repeat(this.stars[i])}${'☆'.repeat(3 - this.stars[i])}`, x + 9, 779);
    });
  }

  drawStars(ctx, cx, cy, count, size = 16) {
    for (let i = 0; i < 3; i++) {
      const x = cx + (i - 1) * (size * 2.4);
      ctx.fillStyle = i < count ? GOLD : 'rgba(255,250,240,0.3)';
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k / 5) * Math.PI * 2;
        const a2 = a + Math.PI / 5;
        ctx.lineTo(x + Math.cos(a) * size, cy + Math.sin(a) * size);
        ctx.lineTo(x + Math.cos(a2) * size * 0.45, cy + Math.sin(a2) * size * 0.45);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  drawTitle(ctx) {
    const demo = this.prepareScene(7);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KARTU POS KEMBAR', 640, 66);
    ctx.font = '19px Georgia, serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText('Twin Postcards — spot every difference between the two pictures', 640, 96);
    // Demo pair of the cover scene.
    const dw = 300;
    ctx.drawImage(demo.left, 300, 118, dw, dw * 0.52);
    ctx.drawImage(demo.right, 680, 118, dw, dw * 0.52);
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 4;
    ctx.strokeRect(300, 118, dw, dw * 0.52);
    ctx.strokeRect(680, 118, dw, dw * 0.52);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('19 differences hide in this beach postcard', 640, 282);
    this.drawButtons(ctx);
    // Level cards.
    for (const b of this.buttons()) {
      if (!b.id.startsWith('level-')) continue;
      const scene = SCENES[b.level];
      const locked = b.level >= this.unlocked;
      ctx.fillStyle = locked ? '#42566b' : PAPER;
      roundRectPath(ctx, b.x, b.y, b.w, b.h, 12);
      ctx.fill();
      ctx.fillStyle = locked ? '#cfe0f2' : INK;
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${b.level + 1}. ${scene.name}`, b.x + 16, b.y + 34);
      ctx.font = '14px Georgia, serif';
      ctx.fillText(scene.sub, b.x + 16, b.y + 58);
      ctx.fillText(`${sceneDifferences(scene).length} differences · ${fmtTime(scene.time)}`, b.x + 16, b.y + 80);
      if (locked) {
        ctx.fillStyle = GOLD;
        ctx.fillRect(b.x + b.w - 52, b.y + 96, 30, 24);
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(b.x + b.w - 37, b.y + 96, 10, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(b.x + b.w - 37, b.y + 108, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cfe0f2';
        ctx.font = '13px Georgia, serif';
        ctx.fillText('Finish the postcard before to unlock', b.x + 16, b.y + 122);
      } else {
        this.drawStars(ctx, b.x + 58, b.y + 114, this.stars[b.level], 11);
      }
    }
    ctx.fillStyle = '#cfe0f2';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Mouse + keyboard · H hint · Z magnifier · R restart · M sound · Esc menu · Enter confirm', 640, 762);
  }

  drawOverlayCard(ctx, title, lines) {
    ctx.fillStyle = 'rgba(20,28,40,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PAPER;
    roundRectPath(ctx, 390, 190, 500, 300, 18);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 640, 248);
    ctx.font = '18px Georgia, serif';
    lines.forEach((line, i) => ctx.fillText(line, 640, 292 + i * 30));
  }

  drawGradeBadge(ctx, cx, cy, grade) {
    ctx.fillStyle = grade === 'S' ? GOLD : '#4f9fd8';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(grade, cx, cy + 13);
  }

  drawComplete(ctx) {
    this.juice.drawConfetti(ctx);
    const scene = SCENES[this.levelIndex];
    this.drawOverlayCard(ctx, 'POSTCARD COMPLETE!', [
      `${scene.name} — all ${this.diffs.length} differences found`,
      `Accuracy ${this.accuracy()}% · Best streak ${this.bestStreak}`,
      `Time bonus +${this.timeBonus} · Score ${this.score}`,
    ]);
    this.drawGradeBadge(ctx, 640, 412, this.lastGrade);
    this.drawStars(ctx, 640, 466, this.lastStars, 15);
    this.drawButtons(ctx);
  }

  drawTimeUp(ctx) {
    this.drawOverlayCard(ctx, 'TIME UP!', [
      `${SCENES[this.levelIndex].name} — ${this.foundCount} of ${this.diffs.length} found`,
      `Accuracy ${this.accuracy()}% · Score ${this.score}`,
      'The postcards are still there. Try again!',
    ]);
    this.drawButtons(ctx);
  }

  // Win overlay over the finished cover postcard: confetti, grade
  // badge and stars, with the completed checklist still visible.
  drawWin(ctx) {
    this.juice.drawConfetti(ctx);
    ctx.fillStyle = 'rgba(20,28,40,0.78)';
    roundRectPath(ctx, 372, 236, 536, 296, 18);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    roundRectPath(ctx, 372, 236, 536, 296, 18);
    ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('YOU WIN!', 640, 302);
    ctx.fillStyle = PAPER;
    ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText(`All ${TOTAL_DIFFERENCES} differences found!`, 640, 342);
    ctx.font = '18px Georgia, serif';
    const totalStars = this.stars.reduce((a, b) => a + b, 0);
    ctx.fillText(`Every postcard solved · ${totalStars} of ${SCENES.length * 3} stars`, 640, 374);
    this.drawGradeBadge(ctx, 640, 428, this.lastGrade || 'S');
    this.drawStars(ctx, 640, 488, 3, 15);
    this.drawButtons(ctx);
  }

  // --- playtest hook (read-only state for scripted verification) -------------------

  playtestState() {
    return {
      state: this.state,
      levelIndex: this.levelIndex,
      unlocked: this.unlocked,
      foundCount: this.foundCount || 0,
      total: this.diffs ? this.diffs.length : 0,
      diffs: (this.diffs || []).map((d) => ({ x: d.x, y: d.y, r: d.r, found: d.found, label: d.label })),
      panels: [PANEL_L, PANEL_R],
      buttons: this.buttons(),
      timeLeft: this.timeLeft,
      hintsLeft: this.hintsLeft,
      score: this.score,
      accuracy: this.diffs ? this.accuracy() : 100,
      streak: this.streak || 0,
      magnifier: this.magnifier,
      hintActive: Boolean(this.hintTarget),
      primitiveCounts: this.primitiveCounts.slice(),
      totalDifferences: TOTAL_DIFFERENCES,
      muted: this.audio.muted,
    };
  }
}

// Hand-rolled juice for Kartu Pos Kembar: particle bursts, expanding
// rings, floating score text, trauma-decay shake and confetti. Juice
// only reads events; it never changes gameplay state.

export const reducedMotion = typeof matchMedia === 'function'
  && matchMedia('(prefers-reduced-motion: reduce)').matches;

const PARTICLE_COLORS = ['#ffd94d', '#7ac74f', '#4f9fd8', '#ff8fab', '#ffffff'];

export class Juice {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.floaters = [];
    this.confetti = [];
    this.trauma = 0;
    this.time = 0;
  }

  // Green burst + expanding ring + floating text at a found difference.
  celebrate(x, y, text) {
    this.rings.push({ x, y, t: 0 });
    this.floaters.push({ x, y: y - 18, t: 0, text, color: '#1d7a3a' });
    if (reducedMotion) return;
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
      const sp = 60 + Math.random() * 140;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        t: 0, life: 0.55 + Math.random() * 0.4,
        color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
        size: 2.4 + Math.random() * 3,
      });
    }
  }

  // Red floater for a wrong click; shake comes from trauma.
  penalise(x, y) {
    this.floaters.push({ x, y: y - 14, t: 0, text: '-10', color: '#c0392b' });
    if (!reducedMotion) this.trauma = Math.min(1, this.trauma + 0.55);
  }

  // Confetti rain plus two side cannons for complete/win screens.
  launchConfetti(width, height) {
    this.confetti = [];
    const n = reducedMotion ? 60 : 170;
    for (let i = 0; i < n; i++) {
      this.confetti.push({
        x: Math.random() * width, y: -20 - Math.random() * height * 0.5,
        vx: (Math.random() - 0.5) * 30, vy: 60 + Math.random() * 110,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 6,
        w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
        color: PARTICLE_COLORS[i % PARTICLE_COLORS.length], t: 0,
      });
    }
    if (reducedMotion) return;
    for (const side of [0, 1]) {
      for (let i = 0; i < 42; i++) {
        this.confetti.push({
          x: side ? width - 6 : 6, y: height * 0.82,
          vx: (side ? -1 : 1) * (160 + Math.random() * 240),
          vy: -(260 + Math.random() * 240),
          rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 9,
          w: 6 + Math.random() * 6, h: 4 + Math.random() * 5,
          color: PARTICLE_COLORS[(i + side * 2) % PARTICLE_COLORS.length], t: 0,
        });
      }
    }
  }

  clearConfetti() {
    this.confetti = [];
  }

  // Current shake offset from trauma (squared, decays at 1.8/s).
  shakeOffset() {
    if (reducedMotion || this.trauma <= 0.01) return { x: 0, y: 0 };
    const m = this.trauma * this.trauma * 14;
    return {
      x: Math.sin(this.time * 71) * m,
      y: Math.cos(this.time * 83) * m * 0.7,
    };
  }

  update(dt, width, height) {
    this.time += dt;
    this.trauma = Math.max(0, this.trauma - dt * 1.8);
    this.particles = this.particles.filter((p) => {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      return p.t < p.life;
    });
    this.rings = this.rings.filter((r) => (r.t += dt) < 0.55);
    this.floaters = this.floaters.filter((f) => (f.t += dt) < 0.95);
    for (const c of this.confetti) {
      c.t += dt;
      c.vy += (reducedMotion ? 26 : 190) * dt;
      c.vx *= 0.995;
      c.x += c.vx * dt + Math.sin(this.time * 3 + c.rot) * 14 * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;
      if (c.y > height + 24 && c.vy > 0) {
        c.y = -16;
        c.x = Math.random() * width;
        c.vy = 60 + Math.random() * 100;
      }
    }
  }

  draw(ctx) {
    for (const r of this.rings) {
      const k = r.t / 0.55;
      ctx.strokeStyle = `rgba(46,184,92,${(1 - k) * 0.9})`;
      ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 10 + k * 46, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const p of this.particles) {
      ctx.globalAlpha = 1 - p.t / p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 21px Georgia, serif';
    ctx.textAlign = 'center';
    for (const f of this.floaters) {
      const k = f.t / 0.95;
      ctx.globalAlpha = 1 - k * k;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255,252,240,0.9)';
      const y = f.y - k * 34;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, y);
    }
    ctx.globalAlpha = 1;
  }

  drawConfetti(ctx) {
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }
}

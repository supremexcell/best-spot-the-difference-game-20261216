// Tiny WebAudio bleeps for Kartu Pos Kembar. No audio files: every
// sound is a short oscillator envelope, created lazily on first use
// so the page stays silent until the player interacts.

export class Bleeper {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      return true;
    } catch {
      return false;
    }
  }

  tone(freq, dur, type = 'sine', gain = 0.12, delay = 0) {
    if (this.muted || !this.ensure()) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  found(streak) {
    const base = 620 + Math.min(streak, 8) * 40;
    this.tone(base, 0.12, 'triangle', 0.14);
    this.tone(base * 1.5, 0.16, 'triangle', 0.1, 0.05);
  }

  wrong() {
    this.tone(160, 0.18, 'sawtooth', 0.07);
    this.tone(120, 0.2, 'sawtooth', 0.06, 0.04);
  }

  hint() {
    this.tone(880, 0.1, 'sine', 0.1);
    this.tone(1174, 0.14, 'sine', 0.09, 0.07);
  }

  click() {
    this.tone(520, 0.06, 'triangle', 0.08);
  }

  complete() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, i * 0.09));
  }

  timeUp() {
    [392, 330, 262].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.11, i * 0.12));
  }
}

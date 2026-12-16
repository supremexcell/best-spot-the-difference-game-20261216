// Seeded randomness and canvas primitive counting for Kartu Pos Kembar.
// Every scene render uses a fixed seed, so both postcard panels are
// byte-for-byte deterministic across runs and machines.

// Mulberry32: tiny deterministic PRNG, good enough for decoration scatter.
export function makeRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Convenience helpers bound to one rng stream.
export function rngHelpers(rng) {
  return {
    range: (lo, hi) => lo + rng() * (hi - lo),
    int: (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(rng() * arr.length)],
    chance: (p) => rng() < p,
  };
}

// The draw calls that count as one canvas primitive for the density log.
const COUNTED = new Set(['fill', 'fillRect', 'stroke', 'strokeRect', 'fillText', 'strokeText']);

// Wrap a 2d context so each counted draw call bumps counter.n. Painters
// receive the wrapped context and never know the difference.
export function countingContext(ctx, counter) {
  return new Proxy(ctx, {
    get(target, prop) {
      const value = target[prop];
      if (typeof value === 'function') {
        if (COUNTED.has(prop)) {
          return (...args) => { counter.n += 1; return value.apply(target, args); };
        }
        return value.bind(target);
      }
      return value;
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });
}

// Soft drop shadow ellipse used to ground objects on the scene floor.
export function groundShadow(ctx, x, y, rx, ry, alpha = 0.18) {
  ctx.save();
  ctx.fillStyle = `rgba(30,25,40,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Rounded rectangle path (no fill/stroke — the caller decides).
export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

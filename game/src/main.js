// Boot for Kartu Pos Kembar: size the canvas to the window while
// keeping the 1280x800 logical view, wire mouse and keyboard, and run
// the frame loop. Playtest scripts read window.__KPK for state.

import { Game, VIEW_W, VIEW_H } from './game.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const game = new Game(canvas, status);
window.__KPK = game;

// Map a client-space mouse event into logical 1280x800 coordinates.
function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = toLogical(event);
  game.onMove(p.x, p.y);
});

canvas.addEventListener('click', (event) => {
  const p = toLogical(event);
  game.onMove(p.x, p.y);
  game.onClick(p.x, p.y);
});

canvas.addEventListener('touchstart', (event) => {
  const touch = event.changedTouches[0];
  if (!touch) return;
  const p = toLogical(touch);
  game.onMove(p.x, p.y);
  game.onClick(p.x, p.y);
  event.preventDefault();
}, { passive: false });

window.addEventListener('keydown', (event) => {
  game.onKey(event.key);
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
});

function loop(ts) {
  game.frame(ts);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

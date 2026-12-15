// input.js — mouse clicks on panels/buttons, keyboard shortcuts.
import { SIDE } from './world.js';

export function bindInput(canvas, handlers) {
  const toCanvas = (ev) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * canvas.width,
      y: ((ev.clientY - r.top) / r.height) * canvas.height,
    };
  };
  canvas.addEventListener('pointerdown', (ev) => {
    const { x, y } = toCanvas(ev);
    handlers.onClick(x, y);
  });
  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === 'h') handlers.onHint();
    else if (k === 'n' || k === 'enter' || k === ' ') handlers.onNext();
    else if (k >= '1' && k <= '6') handlers.onScene(Number(k) - 1);
  });
}

// Side-panel button hit zones, shared with render.js layout numbers.
export function sideButtonAt(x, y) {
  const hintY = SIDE.y + 16 + 54 + 34 + 2 * 40 + 4 + 56;
  if (x >= SIDE.x + 14 && x <= SIDE.x + 190 && y >= hintY && y <= hintY + 50) return 'hint';
  if (x >= SIDE.x + 202 && x <= SIDE.x + 294 && y >= hintY && y <= hintY + 50) return 'zoom';
  const albumY = hintY + 58 + 24 + 22;
  for (let i = 0; i < 6; i++) {
    const by = albumY + i * 38;
    if (x >= SIDE.x + 14 && x <= SIDE.x + SIDE.w - 14 && y >= by && y <= by + 33)
      return `scene-${i}`;
  }
  if (x >= 954 && x <= 1262 && y >= 696 && y <= 784) return 'next';
  return null;
}

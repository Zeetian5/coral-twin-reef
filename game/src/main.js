// main.js — boot the reef, run the clock, wire clicks to rules + sound.
import { newGame, clickAt, useHint, nextScene, loadScene, tick } from './world.js';
import { render } from './render.js';
import { bindInput, sideButtonAt } from './input.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const state = newGame(params.get('seed') || undefined);
let last = performance.now();

function onClick(x, y) {
  const btn = sideButtonAt(x, y);
  if (btn === 'hint') return onHint();
  if (btn === 'next') return onNext();
  if (btn === 'zoom') { state.zoom = !state.zoom; canvas.style.transform = state.zoom ? 'scale(1.25)' : ''; return; }
  if (btn && btn.startsWith('scene-')) { loadScene(state, Number(btn.slice(6))); return; }
  if (state.mode !== 'play') return onNext();
  const result = clickAt(state, x, y, performance.now());
  if (result === 'found') { sfx.find(state.streak); if (state.mode === 'win') sfx.win(); }
  if (result === 'wrong') { sfx.wrong(); if (state.mode === 'lose') sfx.lose(); }
}
function onHint() { if (useHint(state, performance.now())) sfx.hint(); }
function onNext() { nextScene(state); }

bindInput(canvas, { onClick, onHint, onNext, onScene: (i) => loadScene(state, i) });

function frame(now) {
  tick(state, Math.min(0.05, (now - last) / 1000));
  last = now;
  render(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

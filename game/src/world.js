// world.js — game state and rules: click a difference, hearts, hints, score.
import { SCENES, generateScene } from './scenes.js';
import { dailySeed } from './random.js';

export const PANELS = {
  left: { x: 18, y: 118, w: 452, h: 566 },
  right: { x: 486, y: 118, w: 452, h: 566 },
};
export const SIDE = { x: 954, y: 118, w: 308, h: 566 };

export function newGame(seed = dailySeed()) {
  const state = {
    seed, sceneIdx: 0, found: new Set(), hearts: 3, score: 0, streak: 0,
    bestStreak: 0, hints: 3, hintId: null, hintUntil: 0, timeLeft: 180,
    elapsed: 0, mode: 'play', zoom: false, shake: 0, flash: null,
    album: {}, message: 'Find 12 differences — click either reef!',
    lastFindAt: 0,
  };
  loadScene(state, 0, seed);
  return state;
}

export function loadScene(state, idx, seed = state.seed) {
  state.sceneIdx = idx;
  const gen = generateScene(idx, seed);
  state.scene = gen.scene; state.props = gen.props; state.diffs = gen.diffs;
  state.found = new Set(); state.hearts = 3; state.streak = 0;
  state.hints = 3; state.hintId = null; state.timeLeft = 180; state.elapsed = 0;
  state.mode = 'play'; state.flash = null;
  state.message = `Find ${gen.diffs.length} differences — click either reef!`;
  return state;
}

export const remaining = (s) => s.diffs.length - s.found.size;

// Click in canvas pixels. Returns 'found' | 'wrong' | 'ignore'.
export function clickAt(state, px, py, now = 0) {
  if (state.mode !== 'play') return 'ignore';
  for (const panel of [PANELS.left, PANELS.right]) {
    if (px < panel.x || px > panel.x + panel.w || py < panel.y || py > panel.y + panel.h) continue;
    const nx = (px - panel.x) / panel.w, ny = (py - panel.y) / panel.h;
    let best = null, bestD = 1e9;
    for (const d of state.diffs) {
      if (state.found.has(d.id)) continue;
      const dist = Math.hypot(d.x - nx, (d.y - ny) * (panel.h / panel.w));
      if (dist < bestD) { bestD = dist; best = d; }
    }
    if (best && bestD <= Math.max(0.075, best.r)) {
      state.found.add(best.id);
      state.streak++; state.bestStreak = Math.max(state.bestStreak, state.streak);
      const gained = 100 + state.streak * 15;
      state.score += gained;
      state.flash = { id: best.id, at: now, gained };
      state.lastFindAt = now;
      if (state.hintId === best.id) state.hintId = null;
      state.message = remaining(state) === 0
        ? 'Reef complete!' : `Found it! +${gained} — ${remaining(state)} to go`;
      if (remaining(state) === 0) finishScene(state, true);
      return 'found';
    }
    state.hearts--; state.streak = 0; state.shake = now;
    state.score = Math.max(0, state.score - 40);
    state.message = state.hearts > 0
      ? `Not a difference — ${state.hearts} heart${state.hearts > 1 ? 's' : ''} left`
      : 'Out of hearts!';
    if (state.hearts <= 0) finishScene(state, false);
    return 'wrong';
  }
  return 'ignore';
}

export function useHint(state, now = 0) {
  if (state.mode !== 'play' || state.hints <= 0) return false;
  const open = state.diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return false;
  state.hints--;
  state.score = Math.max(0, state.score - 60);
  state.hintId = open[0].id;
  state.hintUntil = now + 2600;
  state.message = 'Hint: watch the pulsing ring…';
  return true;
}

export function finishScene(state, won) {
  state.mode = won ? 'win' : 'lose';
  const stars = !won ? 0 : state.hearts >= 3 && state.hints >= 2 ? 3
    : state.hearts >= 2 ? 2 : 1;
  state.stars = stars;
  if (won) {
    state.score += state.timeLeft * 2 + state.hearts * 150;
    const prev = state.album[state.scene.id] || 0;
    state.album[state.scene.id] = Math.max(prev, stars);
  }
}

export function tick(state, dt) {
  if (state.mode !== 'play') return;
  state.elapsed += dt;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  if (state.timeLeft <= 0) { state.message = 'Time up!'; finishScene(state, false); }
}

export function nextScene(state) {
  return loadScene(state, (state.sceneIdx + 1) % SCENES.length);
}

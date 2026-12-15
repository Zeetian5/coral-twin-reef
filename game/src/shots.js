// shots.js — staged screenshot scenes: mid-hunt, night, wreck hint, win.
import { loadScene, finishScene } from './world.js';

export function stageShot(state, name) {
  if (name === 'cover') {
    loadScene(state, 0, 'shot-cover');
    [0, 2, 4, 6, 9].forEach((i) => state.found.add(i));
    state.score = 840; state.streak = 3; state.bestStreak = 3;
    state.timeLeft = 142; state.elapsed = 38; state.hearts = 3; state.hints = 3;
    state.message = 'Found it! +145 — 7 to go';
    state.album = { reef: 2, pool: 3 };
  } else if (name === 'night') {
    loadScene(state, 4, 'shot-night');
    [1, 3, 5, 8].forEach((i) => state.found.add(i));
    state.score = 1240; state.streak = 2; state.bestStreak = 4;
    state.timeLeft = 118; state.elapsed = 62; state.hearts = 2; state.hints = 2;
    state.message = 'Lantern fish glow — 8 differences hide in the dark';
    state.album = { reef: 3, kelp: 2, pool: 3 };
  } else if (name === 'wreck') {
    loadScene(state, 2, 'shot-wreck');
    [0, 3, 7].forEach((i) => state.found.add(i));
    state.score = 1610; state.streak = 1; state.bestStreak = 5;
    state.timeLeft = 96; state.elapsed = 84; state.hearts = 3; state.hints = 2;
    state.hintId = state.diffs.find((d) => !state.found.has(d.id)).id;
    state.hintUntil = 1e12;
    state.message = 'Hint: watch the pulsing ring…';
    state.album = { reef: 3, kelp: 2, pool: 3, night: 1 };
  } else if (name === 'win') {
    loadScene(state, 5, 'shot-win');
    state.diffs.forEach((d) => state.found.add(d.id));
    state.score = 2380; state.bestStreak = 7; state.elapsed = 104;
    state.timeLeft = 76; state.hearts = 3; state.hints = 2;
    state.album = { reef: 3, kelp: 2, wreck: 2, pool: 3, night: 1 };
    finishScene(state, true);
  }
  return state;
}
export const SHOT_NAMES = ['cover', 'night', 'wreck', 'win'];

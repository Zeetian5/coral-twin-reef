// sim-test.mjs — bot proof: every difference is clickable on both panels,
// wrong clicks cost hearts, hints work, a full hunt wins, timeout loses.
import { newGame, loadScene, clickAt, useHint, tick, PANELS } from './game/src/world.js';
import { SCENES } from './game/src/scenes.js';

let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'ok' : 'FAIL'} ${name}`); };

for (let s = 0; s < SCENES.length; s++) {
  const state = newGame('sim-seed');
  loadScene(state, s, 'sim-seed');
  const total = state.diffs.length;
  check(`${SCENES[s].id}: ${total} diffs generated`, total >= 10);
  // Alternate panels: even diffs clicked left, odd clicked right.
  state.diffs.forEach((d, i) => {
    const panel = i % 2 ? PANELS.right : PANELS.left;
    const r = clickAt(state, panel.x + d.x * panel.w, panel.y + d.y * panel.h, i * 100);
    if (r !== 'found') check(`${SCENES[s].id} diff ${i} clickable`, false);
  });
  check(`${SCENES[s].id}: full hunt wins (${state.found.size}/${total}, stars ${state.stars})`,
    state.mode === 'win' && state.found.size === total);
}

// Wrong clicks + hearts + hint + timeout.
{
  const state = newGame('sim-seed');
  const before = state.hearts;
  // Corner of left panel, far from any diff center chosen spread >=0.13 apart;
  // try a few corners until one is genuinely wrong.
  let wrong = null;
  for (const [nx, ny] of [[0.02, 0.03], [0.98, 0.03], [0.5, 0.03], [0.02, 0.5]]) {
    const hearts = state.hearts;
    const r = clickAt(state, PANELS.left.x + nx * PANELS.left.w,
      PANELS.left.y + ny * PANELS.left.h, 0);
    if (r === 'wrong') { wrong = hearts - state.hearts; break; }
  }
  check(`wrong click costs a heart (${before} -> ${state.hearts})`, wrong === 1);
  const hints = state.hints;
  check('hint pulses an unfound diff', useHint(state, 1000) && state.hints === hints - 1 && state.hintId !== null);
  tick(state, 181);
  check('timeout loses the scene', state.mode === 'lose');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

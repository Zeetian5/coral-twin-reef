// scenes.js — six reef scenes, prop generation, and the 12 hidden differences.
// A scene is a list of props in panel space (0..1 x, 0..1 y). The right
// panel draws the same props with 12 mutations applied; a difference is
// fair when both versions are visible objects, never a pixel hunt.
import { makeRng, pick, range, shuffle } from './random.js';

export const SCENES = [
  { id: 'reef', name: 'Coral Twin Reef', sub: 'the home reef', diff: 12,
    sky: ['#7fe7ff', '#1b9fd8', '#0b5f9e'], sand: '#f7d98b', rock: '#7a5c8f',
    corals: ['#ff5d8f', '#ff8c42', '#ffd23f', '#c86bfa', '#ff4d6d'],
    fish: ['#ffd23f', '#ff8c42', '#4dd8ff', '#ff5d8f', '#7CFC9a'], glow: 0, kelp: 5, wreck: 0 },
  { id: 'kelp', name: 'Kelp Cathedral', sub: 'tall green light', diff: 12,
    sky: ['#b8ffd9', '#2fbf8f', '#0a6e5c'], sand: '#e8d28a', rock: '#4e7a5a',
    corals: ['#ffb703', '#fb8500', '#90e06a', '#ff70a6', '#ffd60a'],
    fish: ['#ffe45e', '#ff9770', '#70d6ff', '#ff70a6', '#caffbf'], glow: 0, kelp: 16, wreck: 0 },
  { id: 'wreck', name: 'The Gilded Wreck', sub: 'treasure below', diff: 12,
    sky: ['#a8e6ff', '#3a86c8', '#123f6e'], sand: '#eed49a', rock: '#5d4a72',
    corals: ['#ff6b9d', '#ffa62b', '#ffe74c', '#9b5de5', '#f15bb5'],
    fish: ['#fee440', '#f15bb5', '#00bbf9', '#00f5d4', '#ff9770'], glow: 0, kelp: 4, wreck: 1 },
  { id: 'pool', name: 'Tide Pool Twins', sub: 'sun-warmed shallows', diff: 10,
    sky: ['#fff3b0', '#6ee7d8', '#1a9e9e'], sand: '#ffe8a3', rock: '#9c6644',
    corals: ['#ff7096', '#ff9770', '#ffd670', '#e07a5f', '#81b29a'],
    fish: ['#ffd670', '#ff7096', '#70d6ff', '#caffbf', '#ff9770'], glow: 0, kelp: 3, wreck: 0 },
  { id: 'night', name: 'Night Reef Glow', sub: 'lanterns awake', diff: 12,
    sky: ['#2b3a8f', '#16235e', '#070d33'], sand: '#8f86c9', rock: '#3d348b',
    corals: ['#ff70a6', '#ffd670', '#70d6ff', '#c77dff', '#80ffdb'],
    fish: ['#ffe45e', '#ff70a6', '#70d6ff', '#80ffdb', '#ffd670'], glow: 1, kelp: 6, wreck: 0 },
  { id: 'cove', name: 'Turtle Cove', sub: 'slow giants pass', diff: 12,
    sky: ['#c8f7ff', '#38b6d8', '#0e6ba8'], sand: '#f9e29c', rock: '#6a8f5f',
    corals: ['#ff8fab', '#ffb703', '#fb8500', '#90e06a', '#ff5d8f'],
    fish: ['#ffd23f', '#4dd8ff', '#ff8c42', '#7cfc9a', '#ff5d8f'], glow: 0, kelp: 8, wreck: 0 },
];

const FISH_KINDS = ['tang', 'clown', 'angel', 'puffer', 'seahorse'];

export function generateScene(sceneIdx, seed) {
  const scene = SCENES[sceneIdx];
  const rng = makeRng(`${seed}-${scene.id}`);
  const props = [];
  const add = (type, x, y, s, extra = {}) =>
    props.push({ id: props.length, type, x, y, s, flip: rng() < 0.5 ? -1 : 1,
      color: pick(rng, scene.corals), fishColor: pick(rng, scene.fish),
      kind: pick(rng, FISH_KINDS), stripes: 2 + Math.floor(rng() * 3),
      n: 3 + Math.floor(rng() * 4), rot: range(rng, -0.4, 0.4), ...extra });

  // Backdrop life first (drawn first), heroes last. Stratified placement:
  // every zone of the panel gets life — no empty blue expanses.
  for (let i = 0; i < 64; i++) add('bubble', range(rng, 0.02, 0.98), range(rng, 0.03, 0.85), range(rng, 0.007, 0.02));
  for (let i = 0; i < 26; i++) add('plankton', range(rng, 0.03, 0.97), range(rng, 0.04, 0.8), range(rng, 0.02, 0.045));
  // Distant silhouette schools (depth layer, never a difference)
  for (let school = 0; school < 3; school++) {
    const cx = range(rng, 0.12, 0.8), cy = range(rng, 0.08, 0.4), dir = rng() < 0.5 ? -1 : 1;
    for (let i = 0; i < 7; i++)
      add('silhouette', cx + (i % 4) * 0.05 * dir + range(rng, -0.008, 0.008),
        cy + Math.floor(i / 4) * 0.055 + range(rng, -0.01, 0.01),
        range(rng, 0.022, 0.034), { flip: dir, bg: true });
  }
  // Kelp forests: scene count + tall framing stands at both edges
  for (let i = 0; i < scene.kelp + 7; i++)
    add('kelp', 0.04 + (i / (scene.kelp + 6)) * 0.92 + range(rng, -0.02, 0.02), 0.995, range(rng, 0.2, 0.42));
  add('kelp', 0.025, 1.0, 0.52, { bg: true });
  add('kelp', 0.975, 1.0, 0.48, { bg: true });
  // Reef floor: coral towers, sponges, sea fans, anemones — two rows deep
  for (let i = 0; i < 15; i++)
    add('coral', 0.04 + (i / 14) * 0.92 + range(rng, -0.015, 0.015),
      range(rng, 0.8, 0.97), range(rng, 0.06, 0.115));
  for (let i = 0; i < 7; i++) add('sponge', range(rng, 0.05, 0.95), range(rng, 0.9, 0.985), range(rng, 0.045, 0.075));
  for (let i = 0; i < 6; i++) add('seafan', range(rng, 0.05, 0.95), range(rng, 0.9, 0.98), range(rng, 0.05, 0.085));
  for (let i = 0; i < 10; i++) add('anemone', range(rng, 0.04, 0.96), range(rng, 0.82, 0.97), range(rng, 0.04, 0.07));
  for (let i = 0; i < 11; i++) add('star', range(rng, 0.03, 0.97), range(rng, 0.84, 0.98), range(rng, 0.028, 0.05));
  for (let i = 0; i < 10; i++) add('shell', range(rng, 0.03, 0.97), range(rng, 0.86, 0.985), range(rng, 0.028, 0.045));
  for (let i = 0; i < 8; i++) add('urchin', range(rng, 0.04, 0.96), range(rng, 0.85, 0.98), range(rng, 0.022, 0.04));
  // Fish schools: five arcs across upper/mid water
  for (let school = 0; school < 5; school++) {
    const cx = 0.12 + school * 0.18 + range(rng, -0.04, 0.04);
    const cy = range(rng, 0.1, 0.5), col = pick(rng, scene.fish);
    for (let i = 0; i < 7; i++)
      add('fish', cx + (i % 4) * 0.05 + range(rng, -0.01, 0.01),
        cy + Math.floor(i / 4) * 0.065 + range(rng, -0.012, 0.012),
        range(rng, 0.032, 0.047), { fishColor: col, kind: 'tang' });
  }
  // Solo fish on a jittered grid so upper/mid/lower water all carry life
  for (let gx = 0; gx < 5; gx++) for (let gy = 0; gy < 4; gy++)
    add('fish', 0.1 + gx * 0.2 + range(rng, -0.045, 0.045),
      0.1 + gy * 0.19 + range(rng, -0.04, 0.04), range(rng, 0.045, 0.075));
  // Heroes, bigger
  add('turtle', range(rng, 0.6, 0.8), range(rng, 0.18, 0.32), 0.13);
  add('turtle', range(rng, 0.12, 0.3), range(rng, 0.62, 0.72), 0.07, { bg: true });
  add('ray', range(rng, 0.14, 0.32), range(rng, 0.52, 0.66), 0.105);
  add('diver', range(rng, 0.2, 0.3), range(rng, 0.22, 0.36), 0.115);
  add('chest', range(rng, 0.68, 0.85), 0.93, 0.085);
  add('crab', range(rng, 0.3, 0.48), 0.95, 0.052);
  add('octopus', range(rng, 0.52, 0.66), 0.86, 0.062);
  for (let i = 0; i < 3; i++)
    add('jelly', range(rng, 0.08, 0.92), range(rng, 0.1, 0.34), range(rng, 0.045, 0.065));
  for (let i = 0; i < 3; i++)
    add('fish', range(rng, 0.08, 0.92), range(rng, 0.55, 0.8), range(rng, 0.05, 0.065), { kind: 'seahorse' });
  if (scene.glow) for (let i = 0; i < 12; i++)
    add('lantern', range(rng, 0.05, 0.95), range(rng, 0.12, 0.78), range(rng, 0.032, 0.05));

  // Choose differences: spread across the panel, one per prop, visible kinds.
  const candidates = props.filter((p) => !p.bg &&
    ['fish', 'coral', 'star', 'shell', 'anemone', 'turtle', 'chest', 'crab', 'jelly', 'urchin', 'lantern', 'octopus', 'sponge', 'seafan'].includes(p.type));
  const shuffled = shuffle(rng, candidates);
  const chosen = [];
  for (const p of shuffled) {
    if (chosen.length >= scene.diff) break;
    if (chosen.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 0.13)) continue;
    chosen.push(p);
  }
  const kinds = ['recolor', 'missing', 'resize', 'flip', 'stripes', 'recolor',
    'missing', 'resize', 'extra-star', 'recolor', 'flip', 'stripes'];
  const diffs = chosen.map((p, i) => {
    let kind = kinds[i % kinds.length];
    if (kind === 'stripes' && p.type !== 'fish') kind = 'recolor';
    if (kind === 'missing' && ['turtle', 'chest'].includes(p.type)) kind = 'recolor';
    return { id: i, propId: p.id, kind, x: p.x, y: p.y, r: Math.max(0.055, p.s * 0.95),
      altColor: pick(rng, [...scene.corals, ...scene.fish].filter((c) => c !== p.color && c !== p.fishColor)) };
  });
  return { scene, props, diffs };
}

// The right panel's version of a prop, or null when the difference removed it.
export function mutatedProp(prop, diff) {
  if (!diff) return prop;
  const p = { ...prop };
  if (diff.kind === 'missing') return null;
  if (diff.kind === 'recolor') { p.color = diff.altColor; p.fishColor = diff.altColor; }
  if (diff.kind === 'resize') p.s = prop.s * 1.55;
  if (diff.kind === 'flip') p.flip = -prop.flip;
  if (diff.kind === 'stripes') p.stripes = prop.stripes + 2;
  return p;
}

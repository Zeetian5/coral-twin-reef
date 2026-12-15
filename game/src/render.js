// render.js — banner, twin reef panels, found rings, dense side panel.
import { PANELS, SIDE, remaining } from './world.js';
import { SCENES, mutatedProp } from './scenes.js';
import { drawProp, shade } from './art.js';

const W = 1280, H = 800;
const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function plate(ctx, x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
}
function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

function drawBackdrop(ctx, state, panel) {
  const sc = state.scene;
  ctx.save();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.clip();
  const g = ctx.createLinearGradient(0, panel.y, 0, panel.y + panel.h);
  g.addColorStop(0, sc.sky[0]); g.addColorStop(0.55, sc.sky[1]); g.addColorStop(1, sc.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  // Surface light band + caustic shimmer (identical on both panels)
  const surf = ctx.createLinearGradient(0, panel.y, 0, panel.y + panel.h * 0.16);
  surf.addColorStop(0, sc.glow ? 'rgba(140,170,255,0.35)' : 'rgba(255,255,235,0.55)');
  surf.addColorStop(1, 'rgba(255,255,235,0)');
  ctx.fillStyle = surf; ctx.fillRect(panel.x, panel.y, panel.w, panel.h * 0.16);
  ctx.strokeStyle = sc.glow ? 'rgba(170,200,255,0.5)' : 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(panel.x + panel.w * (0.06 + i * 0.11), panel.y + 6 + (i % 3) * 7,
      panel.w * 0.045, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  // God rays, two strengths
  for (const [alpha, off, wid] of [[0.2, 0.08, 34], [0.11, 0.19, 58]]) {
    ctx.fillStyle = sc.glow ? `rgba(160,190,255,${alpha * 0.6})` : `rgba(255,255,220,${alpha})`;
    for (let i = 0; i < 5; i++) {
      const rx = panel.x + panel.w * (off + i * 0.22);
      ctx.beginPath();
      ctx.moveTo(rx, panel.y); ctx.lineTo(rx + wid, panel.y);
      ctx.lineTo(rx + wid + 86, panel.y + panel.h * 0.85);
      ctx.lineTo(rx + 24, panel.y + panel.h * 0.85);
      ctx.closePath(); ctx.fill();
    }
  }
  // Far reef ridge + side cliffs + rock arch (depth layers, same both panels)
  ctx.fillStyle = shade(sc.sky[2], 1.06);
  ctx.beginPath(); ctx.moveTo(panel.x, panel.y + panel.h * 0.8);
  for (let i = 0; i <= 10; i++)
    ctx.lineTo(panel.x + (panel.w / 10) * i,
      panel.y + panel.h * (0.8 - 0.13 * Math.abs(Math.sin(i * 1.7 + 2))));
  ctx.lineTo(panel.x + panel.w, panel.y + panel.h);
  ctx.lineTo(panel.x, panel.y + panel.h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(sc.sky[2], 0.78);
  for (const sideSign of [0, 1]) {
    const bx = panel.x + (sideSign ? panel.w : 0), dir = sideSign ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(bx, panel.y + panel.h * 0.34);
    ctx.quadraticCurveTo(bx + dir * panel.w * 0.13, panel.y + panel.h * 0.52,
      bx + dir * panel.w * 0.07, panel.y + panel.h * 0.72);
    ctx.quadraticCurveTo(bx + dir * panel.w * 0.16, panel.y + panel.h * 0.88,
      bx + dir * panel.w * 0.1, panel.y + panel.h);
    ctx.lineTo(bx, panel.y + panel.h); ctx.closePath(); ctx.fill();
    // Coral bumps on the cliff face
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = shade(sc.corals[i % sc.corals.length], 0.72);
      ctx.beginPath();
      ctx.arc(bx + dir * panel.w * (0.035 + 0.02 * Math.sin(i * 2.2)),
        panel.y + panel.h * (0.46 + i * 0.09), 7 + (i % 3) * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shade(sc.sky[2], 0.78);
    }
  }
  // Rock arch upper right
  ctx.strokeStyle = shade(sc.sky[2], 0.85);
  ctx.lineWidth = panel.w * 0.045; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(panel.x + panel.w * 0.8, panel.y + panel.h * 0.34, panel.w * 0.17,
    Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = shade(sc.corals[0], 0.8);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1.12 + i * 0.19);
    ctx.beginPath();
    ctx.arc(panel.x + panel.w * 0.8 + Math.cos(a) * panel.w * 0.17,
      panel.y + panel.h * 0.34 + Math.sin(a) * panel.w * 0.17, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (sc.wreck) drawWreck(ctx, panel);
  // Sand floor with ripples and rocks
  ctx.fillStyle = sc.sand;
  ctx.beginPath(); ctx.moveTo(panel.x, panel.y + panel.h * 0.9);
  for (let i = 0; i <= 10; i++)
    ctx.quadraticCurveTo(panel.x + panel.w * (i / 10 + 0.05),
      panel.y + panel.h * (0.9 - 0.022 * Math.sin(i * 2.1)),
      panel.x + panel.w * ((i + 1) / 10), panel.y + panel.h * 0.9);
  ctx.lineTo(panel.x + panel.w, panel.y + panel.h);
  ctx.lineTo(panel.x, panel.y + panel.h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(180,140,60,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(panel.x + panel.w * (0.12 + i * 0.16), panel.y + panel.h * 0.955,
      panel.w * 0.055, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }
  ctx.fillStyle = sc.rock;
  for (const [rx, rw] of [[0.02, 0.2], [0.4, 0.16], [0.78, 0.24]]) {
    ctx.beginPath();
    ctx.ellipse(panel.x + panel.w * (rx + rw / 2), panel.y + panel.h * 0.93,
      panel.w * rw / 2, panel.h * 0.045, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = shade(sc.rock, 1.3);
    ctx.beginPath();
    ctx.ellipse(panel.x + panel.w * (rx + rw * 0.36), panel.y + panel.h * 0.912,
      panel.w * rw * 0.24, panel.h * 0.02, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sc.rock;
  }
  // Sand dressing: pebbles, coin glints, shell flecks (same both panels)
  for (let i = 0; i < 42; i++) {
    const px = panel.x + panel.w * ((i * 0.618) % 1);
    const py = panel.y + panel.h * (0.915 + ((i * 0.37) % 0.075));
    ctx.fillStyle = i % 7 === 0 ? '#ffd23f' : (i % 3 ? 'rgba(160,120,70,0.55)' : 'rgba(255,255,255,0.7)');
    ctx.beginPath();
    ctx.ellipse(px, py, 3 + (i % 4), 2 + (i % 3), i, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawWreck(ctx, panel) {
  const x = panel.x + panel.w * 0.08, y = panel.y + panel.h * 0.8, w = panel.w * 0.84;
  ctx.save(); ctx.translate(x + w / 2, y); ctx.rotate(-0.06);
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w * 0.36, panel.h * 0.1);
  ctx.lineTo(-w * 0.34, panel.h * 0.1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#795548'; ctx.fillRect(-w / 2, -panel.h * 0.035, w, panel.h * 0.04);
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-w * 0.18, 0); ctx.lineTo(-w * 0.24, -panel.h * 0.34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w * 0.22, 0); ctx.lineTo(w * 0.3, -panel.h * 0.26); ctx.stroke();
  ctx.fillStyle = 'rgba(255,248,225,0.92)';
  ctx.beginPath();
  ctx.moveTo(-w * 0.235, -panel.h * 0.33); ctx.lineTo(-w * 0.02, -panel.h * 0.3);
  ctx.lineTo(-w * 0.2, -panel.h * 0.12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-w * 0.3 + i * w * 0.2, panel.h * 0.045, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPanel(ctx, state, panel, side, now) {
  drawBackdrop(ctx, state, panel);
  ctx.save();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.clip();
  const diffByProp = new Map(state.diffs.map((d) => [d.propId, d]));
  for (const prop of state.props) {
    const diff = diffByProp.get(prop.id);
    const shown = side === 'right' ? mutatedProp(prop, diff) : prop;
    if (shown) drawProp(ctx, shown, panel);
    if (side === 'right' && diff && diff.kind === 'extra-star') {
      drawProp(ctx, { ...prop, type: 'star', x: prop.x + 0.075, y: prop.y + 0.045,
        s: 0.034, color: '#ffd23f' }, panel);
    }
  }
  // Vignette for depth, under the found rings
  const vg = ctx.createRadialGradient(
    panel.x + panel.w / 2, panel.y + panel.h / 2, panel.w * 0.4,
    panel.x + panel.w / 2, panel.y + panel.h / 2, panel.w * 0.88);
  vg.addColorStop(0, 'rgba(0,20,40,0)');
  vg.addColorStop(1, 'rgba(0,20,40,0.3)');
  ctx.fillStyle = vg; ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
  // Found rings on both panels
  for (const d of state.diffs) {
    if (!state.found.has(d.id)) continue;
    const cx = panel.x + d.x * panel.w, cy = panel.y + d.y * panel.h;
    const r = Math.max(26, d.r * panel.w);
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#06d6a0';
    ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.72, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.72 - 6, cy - r * 0.72);
    ctx.lineTo(cx + r * 0.72 - 1.5, cy - r * 0.72 + 5);
    ctx.lineTo(cx + r * 0.72 + 7, cy - r * 0.72 - 5);
    ctx.stroke();
  }
  // Hint pulse
  if (state.hintId !== null && now < state.hintUntil) {
    const d = state.diffs[state.hintId];
    const cx = panel.x + d.x * panel.w, cy = panel.y + d.y * panel.h;
    const pulse = 44 + 14 * Math.sin(now / 160);
    ctx.strokeStyle = 'rgba(255,80,200,0.95)'; ctx.lineWidth = 5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(cx, cy, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 16);
  ctx.strokeStyle = '#0b3b5e'; ctx.lineWidth = 4; ctx.stroke();
  // Panel label chip
  const label = side === 'left' ? '◀ ORIGINAL' : 'TWIN ▶';
  plate(ctx, panel.x + 12, panel.y + 12, 128, 34, 'rgba(6,40,66,0.82)');
  text(ctx, label, panel.x + 76, panel.y + 30, 17, '#aef3ff', 'center');
}

function drawBanner(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 104);
  g.addColorStop(0, '#083b5e'); g.addColorStop(1, '#0a5f7e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 104);
  // Bunting
  const cols = ['#ff5d8f', '#ffd23f', '#06d6a0', '#4dd8ff', '#ff8c42', '#c86bfa'];
  for (let i = 0; i < 32; i++) {
    ctx.fillStyle = cols[i % cols.length];
    const x = i * 41;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 20, 24);
    ctx.closePath(); ctx.fill();
  }
  text(ctx, 'CORAL TWIN REEF', 24, 56, 44, '#ffffff');
  text(ctx, 'SPOT 12 DIFFERENCES · 6 REEFS · DAILY SEED', 26, 88, 16, '#ffd23f');
  // Big counter plate
  plate(ctx, 560, 34, 378, 58, '#fff7e0', '#ffd23f');
  text(ctx, `FOUND ${state.found.size}/${state.diffs.length}`, 582, 64, 34, '#083b5e');
  text(ctx, `${remaining(state)} LEFT`, 916, 64, 34, '#e63946', 'right');
  const mm = String(Math.floor(state.timeLeft / 60));
  const ss = String(Math.floor(state.timeLeft % 60)).padStart(2, '0');
  plate(ctx, 954, 34, 308, 58, state.timeLeft < 30 ? '#e63946' : '#0e7c9e', '#aef3ff');
  text(ctx, `⏱ ${mm}:${ss}`, 974, 64, 32, '#ffffff');
  text(ctx, `${state.score} pts`, 1242, 64, 26, '#ffd23f', 'right');
}

function drawSide(ctx, state) {
  plate(ctx, SIDE.x, SIDE.y, SIDE.w, SIDE.h, '#fff7e0', '#0b3b5e');
  let y = SIDE.y + 16;
  text(ctx, state.scene.name.toUpperCase(), SIDE.x + 16, y + 14, 23, '#083b5e');
  text(ctx, state.scene.sub, SIDE.x + 16, y + 40, 15, '#5a7a8c', 'left', 'normal');
  y += 54;
  // Remaining pips
  text(ctx, 'DIFFERENCES', SIDE.x + 16, y + 10, 15, '#e63946');
  for (let i = 0; i < state.diffs.length; i++) {
    const px = SIDE.x + 24 + (i % 6) * 45, py = y + 34 + Math.floor(i / 6) * 40;
    ctx.fillStyle = i < state.found.size ? '#06d6a0' : '#d8e6ee';
    ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0b3b5e'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, i < state.found.size ? '✓' : '?', px, py + 1, 19,
      i < state.found.size ? '#fff' : '#7a99ad', 'center');
  }
  y += 34 + Math.ceil(state.diffs.length / 6) * 40 + 4;
  // Hearts + streak
  plate(ctx, SIDE.x + 14, y, SIDE.w - 28, 48, '#ffe3ec');
  text(ctx, 'HEARTS', SIDE.x + 28, y + 25, 15, '#b23a5e');
  for (let i = 0; i < 3; i++)
    text(ctx, i < state.hearts ? '♥' : '♡', SIDE.x + 122 + i * 34, y + 25, 30,
      i < state.hearts ? '#e63946' : '#c9a7b4', 'center');
  text(ctx, `streak ×${state.streak}`, SIDE.x + SIDE.w - 24, y + 25, 16, '#083b5e', 'right');
  y += 56;
  // Hint + zoom buttons
  plate(ctx, SIDE.x + 14, y, 176, 50, state.hints > 0 ? '#ffd23f' : '#d8e6ee', '#0b3b5e');
  text(ctx, `💡 HINT ×${state.hints}`, SIDE.x + 102, y + 26, 21, '#083b5e', 'center');
  plate(ctx, SIDE.x + 202, y, 92, 50, '#aef3ff', '#0b3b5e');
  text(ctx, '🔍 ZOOM', SIDE.x + 248, y + 26, 17, '#083b5e', 'center');
  y += 58;
  text(ctx, 'hint −60 pts · wrong −40 pts', SIDE.x + 16, y + 8, 14, '#5a7a8c', 'left', 'normal');
  y += 24;
  // Scene select
  text(ctx, 'REEF ALBUM — click to dive', SIDE.x + 16, y + 10, 15, '#e63946');
  y += 22;
  SCENES.forEach((sc, i) => {
    const by = y + i * 38;
    const active = i === state.sceneIdx;
    plate(ctx, SIDE.x + 14, by, SIDE.w - 28, 33,
      active ? '#0e7c9e' : '#eaf6fb', active ? '#ffd23f' : '#bcd9e8');
    const grad = ctx.createLinearGradient(SIDE.x + 22, by, SIDE.x + 74, by);
    grad.addColorStop(0, sc.sky[0]); grad.addColorStop(1, sc.sky[2]);
    rr(ctx, SIDE.x + 22, by + 5, 52, 23, 7); ctx.fillStyle = grad; ctx.fill();
    text(ctx, sc.name, SIDE.x + 86, by + 17, 17, active ? '#fff' : '#083b5e');
    const stars = state.album[sc.id] || 0;
    text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars),
      SIDE.x + SIDE.w - 26, by + 17, 17, '#ffb703', 'right');
  });
  y += SCENES.length * 38 + 2;
  text(ctx, `seed ${state.seed}`, SIDE.x + 16, y + 8, 13, '#8aa5b5', 'left', 'normal');
}

function drawBottom(ctx, state) {
  plate(ctx, 18, 696, 920, 88, '#083b5e');
  text(ctx, state.message, 40, 728, 25, '#ffffff');
  text(ctx, 'Click either reef to mark · H hint · N next reef · 1–6 dive · wrong clicks cost a heart',
    40, 760, 16, '#aef3ff', 'left', 'normal');
  plate(ctx, 954, 696, 308, 88, '#06d6a0', '#083b5e');
  text(ctx, state.mode === 'play' ? 'NEXT REEF ▶' : 'DIVE AGAIN ▶',
    1108, 732, 27, '#06382a', 'center');
  text(ctx, `best streak ×${state.bestStreak}`, 1108, 762, 15, '#06382a', 'center', 'normal');
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(4,32,52,0.55)'; ctx.fillRect(0, 104, W, H - 104);
  plate(ctx, 330, 190, 620, 420, '#fff7e0', '#ffd23f');
  text(ctx, state.mode === 'win' ? 'REEF COMPLETE!' : 'THE TWIN WINS…',
    640, 248, 46, '#083b5e', 'center');
  text(ctx, state.scene.name, 640, 292, 22, '#5a7a8c', 'center', 'normal');
  for (let i = 0; i < 3; i++)
    text(ctx, i < (state.stars || 0) ? '★' : '☆', 560 + i * 80, 356, 72,
      i < (state.stars || 0) ? '#ffb703' : '#d8c9a8', 'center');
  const mm = Math.floor(state.elapsed / 60), ss = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
  text(ctx, `found ${state.found.size}/${state.diffs.length} · time ${mm}:${ss} · hearts ${state.hearts}`,
    640, 424, 22, '#083b5e', 'center');
  text(ctx, `score ${state.score} pts · best streak ×${state.bestStreak}`,
    640, 460, 22, '#e63946', 'center');
  // Album row
  SCENES.forEach((sc, i) => {
    const x = 392 + i * 84;
    const grad = ctx.createLinearGradient(x, 500, x, 552);
    grad.addColorStop(0, sc.sky[0]); grad.addColorStop(1, sc.sky[2]);
    rr(ctx, x, 500, 72, 52, 10); ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = i === state.sceneIdx ? '#ffd23f' : '#0b3b5e';
    ctx.lineWidth = 3; ctx.stroke();
    text(ctx, '★'.repeat(state.album[sc.id] || 0) || '·', x + 36, 572, 18, '#ffb703', 'center');
  });
}

export function render(ctx, state, now = 0) {
  ctx.fillStyle = '#062a44'; ctx.fillRect(0, 0, W, H);
  const shaking = now - state.shake < 320 && state.shake > 0;
  ctx.save();
  if (shaking) ctx.translate(Math.sin(now / 28) * 5, 0);
  drawBanner(ctx, state);
  drawPanel(ctx, state, PANELS.left, 'left', now);
  drawPanel(ctx, state, PANELS.right, 'right', now);
  drawSide(ctx, state);
  drawBottom(ctx, state);
  if (state.mode !== 'play') drawWin(ctx, state);
  ctx.restore();
}

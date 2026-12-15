// art.js — every reef creature and prop, drawn as itself with canvas paths.
// Props live in panel space; drawProp maps them into a panel rectangle.
const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill();
}
function circle(ctx, x, y, r, color) { ellipse(ctx, x, y, r, r, color); }
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f), g = Math.min(255, ((n >> 8) & 255) * f),
    b = Math.min(255, (n & 255) * f);
  return `rgb(${r|0},${g|0},${b|0})`;
}

function drawFish(ctx, p, x, y, s) {
  const c = p.fishColor, f = p.flip;
  ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
  if (p.kind === 'seahorse') {
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.7);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.2, s * 0.1, s * 0.35);
    ctx.quadraticCurveTo(-s * 0.3, s * 0.8, s * 0.25, s * 0.95); ctx.stroke();
    circle(ctx, s * 0.12, -s * 0.78, s * 0.3, c);
    ctx.fillStyle = shade(c, 0.75);
    ctx.fillRect(s * 0.3, -s * 0.88, s * 0.42, s * 0.18);
    tri(ctx, -s * 0.1, -s * 0.1, -s * 0.55, -s * 0.45, -s * 0.5, s * 0.25, shade(c, 1.25));
    circle(ctx, s * 0.2, -s * 0.85, s * 0.09, '#123');
  } else if (p.kind === 'puffer') {
    circle(ctx, 0, 0, s * 0.72, c);
    ctx.strokeStyle = shade(c, 0.8); ctx.lineWidth = s * 0.09;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.68, Math.sin(a) * s * 0.68);
      ctx.lineTo(Math.cos(a) * s * 0.92, Math.sin(a) * s * 0.92); ctx.stroke();
    }
    circle(ctx, s * 0.34, -s * 0.18, s * 0.13, '#fff');
    circle(ctx, s * 0.38, -s * 0.18, s * 0.07, '#123');
    ellipse(ctx, s * 0.62, s * 0.22, s * 0.16, s * 0.1, shade(c, 0.7));
  } else {
    const tall = p.kind === 'angel' ? 0.8 : 0.54;
    // Forked tail with fin rays
    ctx.fillStyle = shade(c, 0.78);
    ctx.beginPath();
    ctx.moveTo(-s * 0.68, 0);
    ctx.quadraticCurveTo(-s * 1.3, -s * tall * 1.15, -s * 1.18, -s * tall * 0.35);
    ctx.quadraticCurveTo(-s * 1.02, 0, -s * 1.18, s * tall * 0.35);
    ctx.quadraticCurveTo(-s * 1.3, s * tall * 1.15, -s * 0.68, 0);
    ctx.fill();
    ctx.strokeStyle = shade(c, 0.55); ctx.lineWidth = s * 0.045;
    for (const fy of [-0.6, -0.25, 0.25, 0.6]) {
      ctx.beginPath(); ctx.moveTo(-s * 0.72, 0);
      ctx.lineTo(-s * 1.16, fy * s * tall); ctx.stroke();
    }
    // Gradient body: lit back, pale belly
    const bg = ctx.createLinearGradient(0, -s * tall, 0, s * tall);
    bg.addColorStop(0, shade(c, 1.28)); bg.addColorStop(0.55, c);
    bg.addColorStop(1, shade(c, 1.45));
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.88, s * tall, 0, 0, TAU); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.88, s * tall, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = p.kind === 'clown' ? '#ffffff' : shade(c, 0.6);
    for (let i = 0; i < p.stripes; i++)
      ctx.fillRect(-s * 0.48 + i * s * 0.34, -s * tall, s * 0.16, s * tall * 2);
    // Scale arcs
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = s * 0.04;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-s * 0.35 + i * s * 0.3 + (r % 2) * s * 0.14,
        -s * tall * 0.45 + r * s * tall * 0.45, s * 0.17, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    // Back highlight
    ellipse(ctx, -s * 0.05, -s * tall * 0.62, s * 0.55, s * tall * 0.3, 'rgba(255,255,255,0.35)');
    ctx.restore();
    // Dorsal + pectoral fins
    tri(ctx, -s * 0.1, -s * tall * 0.82, s * 0.28, -s * (tall + 0.44), s * 0.44, -s * tall * 0.55, shade(c, 0.85));
    ellipse(ctx, s * 0.08, s * tall * 0.42, s * 0.3, s * 0.14, shade(c, 0.72), 0.7);
    // Gill curve + mouth + eye with glint
    ctx.strokeStyle = shade(c, 0.55); ctx.lineWidth = s * 0.06;
    ctx.beginPath(); ctx.arc(s * 0.34, 0, s * tall * 0.72, -0.9, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.8, s * 0.12, s * 0.13, 0.4, 2.4); ctx.stroke();
    circle(ctx, s * 0.54, -s * 0.16, s * 0.155, '#fff');
    circle(ctx, s * 0.58, -s * 0.16, s * 0.085, '#123');
    circle(ctx, s * 0.61, -s * 0.21, s * 0.035, '#fff');
  }
  ctx.restore();
}

function drawCoral(ctx, p, x, y, s) {
  const c = p.color;
  ctx.strokeStyle = c; ctx.lineCap = 'round';
  const branch = (bx, by, len, ang, w, depth) => {
    if (depth === 0 || len < 2) { circle(ctx, bx, by, w * 0.9, shade(c, 1.3)); return; }
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    branch(ex, ey, len * 0.72, ang - 0.5, w * 0.72, depth - 1);
    branch(ex, ey, len * 0.72, ang + 0.45, w * 0.72, depth - 1);
  };
  branch(x, y, s * 0.75, -Math.PI / 2 + p.rot, s * 0.2, 3);
  ellipse(ctx, x, y + s * 0.05, s * 0.5, s * 0.16, shade(c, 0.7));
}

function drawAnemone(ctx, p, x, y, s) {
  ellipse(ctx, x, y, s * 0.75, s * 0.4, shade(p.color, 0.75));
  ctx.strokeStyle = p.color; ctx.lineCap = 'round'; ctx.lineWidth = s * 0.16;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.1);
    ctx.quadraticCurveTo(x + Math.cos(a) * s * 0.7, y - s * 0.55,
      x + Math.cos(a) * s * 0.95, y - s * (0.55 + 0.3 * Math.sin(i * 2.3)));
    ctx.stroke();
    circle(ctx, x + Math.cos(a) * s * 0.95, y - s * (0.55 + 0.3 * Math.sin(i * 2.3)), s * 0.13, shade(p.color, 1.35));
  }
}

function drawStar(ctx, p, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot);
  ctx.fillStyle = p.color; ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? s * 0.45 : s, a = (i / 10) * TAU - Math.PI / 2;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill();
  circle(ctx, 0, 0, s * 0.22, shade(p.color, 1.3));
  ctx.restore();
}

function drawShell(ctx, p, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    ellipse(ctx, Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.3, s * 0.42, s * 0.62,
      i % 2 ? p.color : shade(p.color, 1.25), a + Math.PI / 2);
  }
  ellipse(ctx, 0, s * 0.25, s * 0.8, s * 0.35, shade(p.color, 0.8));
  ctx.restore();
}

function drawTurtle(ctx, p, x, y, s) {
  const f = p.flip;
  ctx.save(); ctx.translate(x, y); ctx.scale(f, 1);
  // Rear + front flippers with spots
  for (const [fx, fy, rot] of [[-0.78, 0.44, 0.65], [0.58, 0.52, -0.55], [-0.55, -0.5, -0.7]]) {
    ellipse(ctx, s * fx, s * fy, s * 0.46, s * 0.19, '#3f9e63', rot);
    circle(ctx, s * (fx - 0.12), s * (fy + 0.05), s * 0.07, '#2e7d4f');
    circle(ctx, s * (fx + 0.14), s * (fy - 0.04), s * 0.055, '#2e7d4f');
  }
  // Shell: rim, dome gradient, scute pattern
  ellipse(ctx, 0, s * 0.06, s * 1.02, s * 0.64, '#256b42');
  const sg = ctx.createRadialGradient(-s * 0.25, -s * 0.35, s * 0.15, 0, 0, s * 1.05);
  sg.addColorStop(0, '#7ed492'); sg.addColorStop(0.6, '#43a866'); sg.addColorStop(1, '#2e7d4f');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.ellipse(0, -s * 0.04, s * 0.94, s * 0.58, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(23,77,45,0.85)'; ctx.lineWidth = s * 0.055;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.ellipse(i * s * 0.44, -s * 0.06, s * 0.25, s * 0.34, 0, 0, TAU); ctx.stroke();
    circle(ctx, i * s * 0.44, -s * 0.06, s * 0.09, 'rgba(255,240,180,0.55)');
  }
  ctx.beginPath(); ctx.ellipse(0, -s * 0.06, s * 0.94, s * 0.58, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.14);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * s * 0.72, -s * 0.06 - Math.sin(a) * s * 0.44);
    ctx.lineTo(Math.cos(a) * s * 0.94, -s * 0.06 - Math.sin(a) * s * 0.58);
    ctx.stroke();
  }
  ellipse(ctx, -s * 0.3, -s * 0.38, s * 0.42, s * 0.15, 'rgba(255,255,255,0.4)', -0.25);
  // Neck + head with spots, eye glint, smile
  ellipse(ctx, s * 0.98, -s * 0.1, s * 0.3, s * 0.2, '#57b877', -0.3);
  circle(ctx, s * 1.24, -s * 0.2, s * 0.31, '#7cc98f');
  circle(ctx, s * 1.14, -s * 0.38, s * 0.07, '#43a866');
  circle(ctx, s * 1.34, -s * 0.02, s * 0.06, '#43a866');
  circle(ctx, s * 1.33, -s * 0.27, s * 0.085, '#fff');
  circle(ctx, s * 1.36, -s * 0.27, s * 0.05, '#123');
  circle(ctx, s * 1.38, -s * 0.3, s * 0.02, '#fff');
  ctx.strokeStyle = '#256b42'; ctx.lineWidth = s * 0.045;
  ctx.beginPath(); ctx.arc(s * 1.38, -s * 0.1, s * 0.11, 0.3, 1.7); ctx.stroke();
  ctx.restore();
}

function drawDiver(ctx, p, x, y, s) {
  const f = p.flip;
  ctx.save(); ctx.translate(x, y); ctx.scale(f, 1); ctx.rotate(0.32);
  // Legs with knee bend + striped fins
  ctx.strokeStyle = '#16324f'; ctx.lineCap = 'round'; ctx.lineWidth = s * 0.3;
  ctx.beginPath(); ctx.moveTo(-s * 0.15, s * 0.08);
  ctx.quadraticCurveTo(-s * 0.62, s * 0.3, -s * 1.02, s * 0.3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.06);
  ctx.quadraticCurveTo(-s * 0.6, -s * 0.3, -s * 0.98, -s * 0.34); ctx.stroke();
  for (const [fx, fy, c1] of [[-1.02, 0.3, '#ffd23f'], [-0.98, -0.34, '#ffb703']]) {
    tri(ctx, s * fx, s * fy, s * (fx - 0.58), s * (fy + 0.3), s * (fx - 0.5), s * (fy - 0.18), c1);
    ctx.strokeStyle = '#e07b00'; ctx.lineWidth = s * 0.06;
    ctx.beginPath(); ctx.moveTo(s * (fx - 0.12), s * (fy + 0.02));
    ctx.lineTo(s * (fx - 0.5), s * (fy + 0.1)); ctx.stroke();
  }
  // Tank with valve, bands, highlight (behind torso)
  ellipse(ctx, s * 0.02, -s * 0.42, s * 0.62, s * 0.21, '#9fb4c4');
  ellipse(ctx, s * 0.02, -s * 0.5, s * 0.5, s * 0.1, '#d7e5ee');
  ctx.fillStyle = '#5a7186';
  ctx.fillRect(-s * 0.34, -s * 0.62, s * 0.13, s * 0.42);
  ctx.fillRect(s * 0.24, -s * 0.62, s * 0.13, s * 0.42);
  circle(ctx, s * 0.68, -s * 0.44, s * 0.1, '#ffd23f');
  // Torso wetsuit with stripe + belt + BCD
  const tg = ctx.createLinearGradient(0, -s * 0.35, 0, s * 0.35);
  tg.addColorStop(0, '#ff5964'); tg.addColorStop(1, '#c9184a');
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.ellipse(s * 0.28, 0, s * 0.74, s * 0.35, 0, 0, TAU); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(s * 0.28, 0, s * 0.74, s * 0.35, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(-s * 0.5, -s * 0.09, s * 1.6, s * 0.13);
  ctx.fillStyle = '#16324f'; ctx.fillRect(-s * 0.28, -s * 0.4, s * 0.16, s * 0.8);
  ctx.restore();
  circle(ctx, s * 0.62, s * 0.3, s * 0.09, '#ffd23f'); // gauge
  // Arms reaching, glove
  ctx.strokeStyle = '#e63946'; ctx.lineWidth = s * 0.24;
  ctx.beginPath(); ctx.moveTo(s * 0.6, s * 0.18);
  ctx.quadraticCurveTo(s * 0.95, s * 0.42, s * 1.22, s * 0.58); ctx.stroke();
  ctx.strokeStyle = '#c9184a';
  ctx.beginPath(); ctx.moveTo(s * 0.55, -s * 0.05);
  ctx.quadraticCurveTo(s * 0.9, s * 0.12, s * 1.08, s * 0.34); ctx.stroke();
  circle(ctx, s * 1.26, s * 0.6, s * 0.13, '#16324f');
  // Head, hood, mask + strap, regulator + hose, bubble trail
  circle(ctx, s * 1.08, -s * 0.14, s * 0.35, '#f2c29b');
  ctx.fillStyle = '#16324f';
  ctx.beginPath(); ctx.arc(s * 1.02, -s * 0.2, s * 0.36, Math.PI * 0.75, Math.PI * 1.95); ctx.fill();
  ctx.strokeStyle = '#0b2239'; ctx.lineWidth = s * 0.11;
  ctx.beginPath(); ctx.moveTo(s * 0.78, -s * 0.26); ctx.lineTo(s * 1.34, -s * 0.2); ctx.stroke();
  ellipse(ctx, s * 1.16, -s * 0.18, s * 0.27, s * 0.19, '#123a5c');
  ellipse(ctx, s * 1.2, -s * 0.18, s * 0.19, s * 0.12, '#7fe7ff');
  circle(ctx, s * 1.14, -s * 0.24, s * 0.05, '#fff');
  circle(ctx, s * 1.3, s * 0.08, s * 0.11, '#333');
  ctx.strokeStyle = '#333'; ctx.lineWidth = s * 0.07;
  ctx.beginPath(); ctx.moveTo(s * 1.26, s * 0.06);
  ctx.quadraticCurveTo(s * 0.95, -s * 0.32, s * 0.68, -s * 0.42); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
  for (const [bx, by, br] of [[1.42, -0.28, 0.09], [1.56, -0.55, 0.12], [1.48, -0.85, 0.15], [1.66, -1.12, 0.11]]) {
    ctx.beginPath(); ctx.arc(s * bx, s * by, s * br, 0, TAU); ctx.stroke();
    circle(ctx, s * bx - s * br * 0.35, s * by - s * br * 0.35, s * br * 0.3, 'rgba(255,255,255,0.9)');
  }
  ctx.restore();
}

function drawChest(ctx, p, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 0, s * 0.55, s * 1.05, s * 0.22, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-s, -s * 0.15, s * 2, s * 0.75);
  ctx.fillStyle = '#a06a35';
  ctx.beginPath(); ctx.arc(0, -s * 0.15, s, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#6e451f';
  ctx.fillRect(-s, -s * 0.2, s * 2, s * 0.14);
  ctx.fillRect(-s * 0.62, -s * 1.05, s * 0.2, s * 1.65);
  ctx.fillRect(s * 0.42, -s * 1.05, s * 0.2, s * 1.65);
  for (let i = 0; i < 7; i++)
    circle(ctx, -s * 0.7 + i * s * 0.23, -s * 0.28 - (i % 2) * s * 0.14, s * 0.15, '#ffd23f');
  circle(ctx, 0, s * 0.05, s * 0.24, '#ffd23f');
  circle(ctx, 0, s * 0.05, s * 0.11, '#8a5a2b');
  ctx.restore();
}

function drawCrab(ctx, p, x, y, s) {
  ctx.strokeStyle = '#e63946'; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round';
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x + d * s * 0.5, y + s * 0.1);
    ctx.lineTo(x + d * s * (1 + i * 0.18), y + s * (0.45 + i * 0.14)); ctx.stroke();
  }
  ellipse(ctx, x, y, s * 0.85, s * 0.55, '#ef476f');
  ellipse(ctx, x, y - s * 0.12, s * 0.6, s * 0.36, '#ff7096');
  for (const d of [-1, 1]) {
    circle(ctx, x + d * s * 1.05, y - s * 0.55, s * 0.38, '#e63946');
    tri(ctx, x + d * s * 1.05, y - s * 0.9, x + d * s * 1.45, y - s * 1.15, x + d * s * 1.3, y - s * 0.55, '#ef476f');
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = s * 0.12;
    ctx.beginPath(); ctx.moveTo(x + d * s * 0.25, y - s * 0.45);
    ctx.lineTo(x + d * s * 0.32, y - s * 0.85); ctx.stroke();
    circle(ctx, x + d * s * 0.32, y - s * 0.9, s * 0.14, '#fff');
    circle(ctx, x + d * s * 0.32, y - s * 0.9, s * 0.07, '#123');
  }
}

function drawJelly(ctx, p, x, y, s) {
  const c = p.color;
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(x, y, s * 0.8, Math.PI, 0);
  ctx.quadraticCurveTo(x + s * 0.4, y + s * 0.3, x, y + s * 0.18);
  ctx.quadraticCurveTo(x - s * 0.4, y + s * 0.3, x - s * 0.8, y);
  ctx.fill();
  ellipse(ctx, x - s * 0.25, y - s * 0.42, s * 0.3, s * 0.18, shade(c, 1.4));
  ctx.fillStyle = shade(c, 0.75);
  ctx.beginPath(); ctx.arc(x, y - s * 0.05, s * 0.42, Math.PI, 0); ctx.fill();
  for (const [sx, sy] of [[-0.45, -0.3], [0.1, -0.55], [0.48, -0.22], [-0.05, -0.28]])
    circle(ctx, x + s * sx, y + s * sy, s * 0.09, 'rgba(255,255,255,0.65)');
  ctx.strokeStyle = shade(c, 1.2); ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * s * 0.3, y + s * 0.15);
    ctx.bezierCurveTo(x + i * s * 0.3 - s * 0.25, y + s * 0.7,
      x + i * s * 0.3 + s * 0.25, y + s * 1.05, x + i * s * 0.3, y + s * 1.45);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawRay(ctx, p, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(p.flip, 1);
  ctx.fillStyle = '#5a7bb8';
  ctx.beginPath();
  ctx.moveTo(s * 1.15, 0);
  ctx.quadraticCurveTo(s * 0.2, -s * 0.95, -s * 0.95, -s * 0.25);
  ctx.quadraticCurveTo(-s * 0.35, 0, -s * 0.95, s * 0.3);
  ctx.quadraticCurveTo(s * 0.2, s * 0.8, s * 1.15, 0);
  ctx.fill();
  ellipse(ctx, s * 0.25, s * 0.08, s * 0.55, s * 0.3, '#8fb0dd');
  for (const [sx, sy, sr] of [[-0.3, -0.3, 0.09], [0.15, -0.45, 0.07], [0.5, -0.2, 0.06], [-0.55, 0.05, 0.07], [0.05, 0.32, 0.06]])
    circle(ctx, s * sx, s * sy, s * sr, 'rgba(255,255,255,0.6)');
  ctx.strokeStyle = '#5a7bb8'; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-s * 0.9, s * 0.05);
  ctx.quadraticCurveTo(-s * 1.6, s * 0.35, -s * 2.1, s * 0.1); ctx.stroke();
  circle(ctx, s * 0.82, -s * 0.14, s * 0.09, '#123');
  ctx.restore();
}

function drawOctopus(ctx, p, x, y, s) {
  const c = p.color;
  ctx.strokeStyle = shade(c, 0.85); ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const tx = x + (i - 2.5) * s * 0.3;
    ctx.lineWidth = s * 0.2;
    ctx.beginPath(); ctx.moveTo(tx, y + s * 0.35);
    ctx.bezierCurveTo(tx - s * 0.3, y + s * 0.8, tx + s * 0.35, y + s * 1.0,
      tx + (i % 2 ? s * 0.42 : -s * 0.42), y + s * 1.18);
    ctx.stroke();
    circle(ctx, tx + (i % 2 ? s * 0.42 : -s * 0.42), y + s * 1.18, s * 0.1, shade(c, 1.25));
  }
  const og = ctx.createRadialGradient(x - s * 0.3, y - s * 0.5, s * 0.15, x, y, s * 1.05);
  og.addColorStop(0, shade(c, 1.4)); og.addColorStop(1, shade(c, 0.8));
  ctx.fillStyle = og;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.78, y + s * 0.42);
  ctx.quadraticCurveTo(x - s * 0.85, y - s * 0.85, x, y - s * 0.95);
  ctx.quadraticCurveTo(x + s * 0.85, y - s * 0.85, x + s * 0.78, y + s * 0.42);
  ctx.quadraticCurveTo(x, y + s * 0.62, x - s * 0.78, y + s * 0.42);
  ctx.fill();
  for (const [sx, sy, sr] of [[-0.42, -0.55, 0.13], [0.3, -0.68, 0.1], [0.52, -0.25, 0.08], [-0.15, -0.3, 0.07]])
    circle(ctx, x + s * sx, y + s * sy, s * sr, 'rgba(255,255,255,0.45)');
  for (const d of [-1, 1]) {
    circle(ctx, x + d * s * 0.34, y - s * 0.08, s * 0.17, '#fff');
    circle(ctx, x + d * s * 0.34, y - s * 0.08, s * 0.095, '#123');
    circle(ctx, x + d * s * 0.38, y - s * 0.14, s * 0.035, '#fff');
    circle(ctx, x + d * s * 0.58, y + s * 0.18, s * 0.12, 'rgba(255,120,160,0.55)');
  }
  ctx.strokeStyle = shade(c, 0.55); ctx.lineWidth = s * 0.06;
  ctx.beginPath(); ctx.arc(x, y + s * 0.12, s * 0.16, 0.25, Math.PI - 0.25); ctx.stroke();
}

function drawSponge(ctx, p, x, y, s) {
  const c = p.color;
  for (const [ox, h, w] of [[-0.42, 0.95, 0.34], [0.05, 1.35, 0.42], [0.48, 0.8, 0.3]]) {
    const g = ctx.createLinearGradient(x + s * (ox - w), y, x + s * (ox + w), y);
    g.addColorStop(0, shade(c, 0.7)); g.addColorStop(0.5, shade(c, 1.25)); g.addColorStop(1, shade(c, 0.75));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + s * (ox - w), y);
    ctx.quadraticCurveTo(x + s * (ox - w * 0.8), y - s * h, x + s * ox, y - s * h);
    ctx.quadraticCurveTo(x + s * (ox + w * 0.8), y - s * h, x + s * (ox + w), y);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, x + s * ox, y - s * h, s * w * 0.72, s * 0.13, shade(c, 0.5));
    ellipse(ctx, x + s * ox, y - s * h, s * w * 0.45, s * 0.08, '#2b1a3d');
    for (let i = 0; i < 4; i++)
      circle(ctx, x + s * (ox + (i % 2 ? 0.12 : -0.12)), y - s * h * (0.3 + i * 0.16), s * 0.05, 'rgba(0,0,0,0.25)');
  }
}

function drawSeafan(ctx, p, x, y, s) {
  const c = p.color;
  ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot * 0.5);
  ctx.strokeStyle = c; ctx.lineCap = 'round';
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8 - 0.5) * 1.7;
    ctx.lineWidth = s * 0.055;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.75,
      Math.cos(a) * s * 1.05, Math.sin(a) * s * 1.25);
    ctx.stroke();
  }
  ctx.strokeStyle = shade(c, 1.3);
  for (const rr2 of [0.38, 0.62, 0.86, 1.08]) {
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.arc(0, s * 0.18, s * rr2, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  }
  ellipse(ctx, 0, s * 0.04, s * 0.34, s * 0.12, shade(c, 0.65));
  ctx.restore();
}

function drawPlankton(ctx, p, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + p.rot * 5;
    circle(ctx, x + Math.cos(a) * s * (0.4 + (i % 3) * 0.35),
      y + Math.sin(a) * s * (0.4 + (i % 2) * 0.4), s * 0.09, 'rgba(255,255,255,0.5)');
  }
}

function drawSilhouette(ctx, p, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(p.flip, 1);
  ctx.fillStyle = 'rgba(8,48,86,0.34)';
  tri(ctx, -s * 0.7, 0, -s * 1.25, -s * 0.5, -s * 1.25, s * 0.5, 'rgba(8,48,86,0.34)');
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.88, s * 0.5, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

export function drawProp(ctx, p, panel) {
  const x = panel.x + p.x * panel.w;
  const y = panel.y + p.y * panel.h;
  const s = p.s * panel.w;
  switch (p.type) {
    case 'bubble':
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.stroke();
      circle(ctx, x - s * 0.35, y - s * 0.35, s * 0.28, 'rgba(255,255,255,0.85)');
      break;
    case 'kelp': {
      ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) {
        const bx = x + i * s * 0.2, sway = p.rot * s + i * s * 0.06;
        const hgt = s * (0.82 + 0.14 * Math.abs(Math.sin(i * 1.9 + p.rot * 4)));
        ctx.strokeStyle = i % 2 ? '#177a52' : '#1e9e6a';
        ctx.lineWidth = s * 0.085;
        ctx.beginPath(); ctx.moveTo(bx, y);
        ctx.bezierCurveTo(bx - s * 0.3, y - hgt * 0.4,
          bx + s * 0.3, y - hgt * 0.72, bx + sway, y - hgt);
        ctx.stroke();
        // Leaves alternating up the stem + bulb floats
        for (let j = 0; j < 4; j++) {
          const t = 0.22 + j * 0.2, d = j % 2 ? 1 : -1;
          const lx = bx + Math.sin(t * 5 + i) * s * 0.14 + sway * t;
          ellipse(ctx, lx + d * s * 0.17, y - hgt * t, s * 0.09, s * 0.26,
            j % 2 ? '#2fbf8f' : '#57d9a3', d * 0.65);
        }
        circle(ctx, bx + sway * 0.55, y - hgt * 0.58, s * 0.075, '#ffd23f');
      }
      ellipse(ctx, x, y + s * 0.02, s * 0.5, s * 0.1, 'rgba(10,70,50,0.5)');
      break;
    }
    case 'coral': drawCoral(ctx, p, x, y, s); break;
    case 'anemone': drawAnemone(ctx, p, x, y, s); break;
    case 'star': drawStar(ctx, p, x, y, s); break;
    case 'shell': drawShell(ctx, p, x, y, s); break;
    case 'urchin': {
      ctx.strokeStyle = '#33224d'; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * s * 1.25, y + Math.sin(a) * s * 1.25); ctx.stroke();
      }
      circle(ctx, x, y, s * 0.62, '#4a306d');
      break;
    }
    case 'fish': drawFish(ctx, p, x, y, s); break;
    case 'turtle': drawTurtle(ctx, p, x, y, s); break;
    case 'diver': drawDiver(ctx, p, x, y, s); break;
    case 'chest': drawChest(ctx, p, x, y, s); break;
    case 'crab': drawCrab(ctx, p, x, y, s); break;
    case 'jelly': drawJelly(ctx, p, x, y, s); break;
    case 'ray': drawRay(ctx, p, x, y, s); break;
    case 'octopus': drawOctopus(ctx, p, x, y, s); break;
    case 'sponge': drawSponge(ctx, p, x, y, s); break;
    case 'seafan': drawSeafan(ctx, p, x, y, s); break;
    case 'plankton': drawPlankton(ctx, p, x, y, s); break;
    case 'silhouette': drawSilhouette(ctx, p, x, y, s); break;
    case 'lantern': {
      const g = ctx.createRadialGradient(x, y, 0, x, y, s * 2.6);
      g.addColorStop(0, 'rgba(255,230,150,0.85)');
      g.addColorStop(1, 'rgba(255,230,150,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, s * 2.6, 0, TAU); ctx.fill();
      drawFish(ctx, { ...p, kind: 'tang' }, x, y, s);
      break;
    }
  }
}

export { shade, circle, ellipse, tri };

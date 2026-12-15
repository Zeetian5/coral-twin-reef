// audio.js — tiny WebAudio bleeps: find chime, wrong thud, win arpeggio.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', gain = 0.12) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur);
}
export const sfx = {
  find(streak = 0) { tone(660 + streak * 40, 0, 0.16); tone(990 + streak * 40, 0.07, 0.2); },
  wrong() { tone(160, 0, 0.22, 'triangle', 0.16); },
  hint() { tone(880, 0, 0.14); tone(1174, 0.1, 0.18); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.14, 0.3, 'triangle')); },
};

// Tiny WebAudio synth: every sound is generated, no audio files, nothing loads.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(); const g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination); osc.start(t); osc.stop(t + dur + 0.02);
}
export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.08); },
  dial() { tone(1180, 0.045, 'square', 0.045); tone(880, 0.05, 'square', 0.03, null, 0.03); },
  keypad(n) { tone(520 + n * 60, 0.09, 'sine', 0.1); },
  denied() { tone(196, 0.18, 'sawtooth', 0.07); tone(185, 0.22, 'sawtooth', 0.07, null, 0.14); },
  unlock() { tone(784, 0.14, 'triangle', 0.12); tone(1047, 0.2, 'triangle', 0.12, null, 0.1); tone(1568, 0.3, 'sine', 0.09, null, 0.2); },
  drawer() { tone(140, 0.35, 'sawtooth', 0.035, 90); },
  crank() { for (let i = 0; i < 6; i++) tone(340 + i * 90, 0.07, 'square', 0.05, null, i * 0.11); },
  chime() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.5, 'sine', 0.1, null, i * 0.16)); },
  meow() { tone(620, 0.28, 'sine', 0.1, 880); tone(880, 0.3, 'sine', 0.09, 520, 0.24); },
  door() { tone(110, 0.9, 'sawtooth', 0.04, 220); tone(523, 0.6, 'triangle', 0.08, null, 0.5); tone(784, 0.8, 'triangle', 0.08, null, 0.72); },
  paper() { tone(1800, 0.05, 'triangle', 0.03, 900); },
};

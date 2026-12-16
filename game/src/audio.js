// audio.js — tiny WebAudio chimes, synthesised live: no audio files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export function playFound(combo = 0) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.16, "sine", 0.14);
  tone(base * 1.5, 0.09, 0.22, "sine", 0.12);
}

export function playWrong() {
  tone(180, 0, 0.2, "triangle", 0.1);
  tone(140, 0.1, 0.24, "triangle", 0.09);
}

export function playHint() {
  tone(990, 0, 0.14, "sine", 0.08);
  tone(1320, 0.12, 0.18, "sine", 0.07);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.32, "sine", 0.13));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.34, "triangle", 0.11));
}

export function playTick() {
  tone(1150, 0, 0.06, "square", 0.035);
}

// Synthesised sound effects only: no audio files, no network. A tiny WebAudio
// helper — every effect is a few oscillators and a gain envelope. The context is
// created on the first user gesture, so a silent page load stays silent.

let context = null;
let muted = false;

function ac() {
  if (context === null) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ctx = ac();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const audio = {
  /** Call from any user gesture so the context is allowed to start. */
  unlock() { ac(); },
  toggleMute() { muted = !muted; return muted; },
  click() { tone(660, 0.07, 'triangle', 0.10); },
  step() { tone(180, 0.05, 'sine', 0.04); },
  pickup() { tone(523, 0.10, 'triangle', 0.12); tone(784, 0.14, 'triangle', 0.12, 0.08); },
  talk() { tone(440, 0.09, 'sine', 0.08); tone(554, 0.09, 'sine', 0.08, 0.07); },
  fail() { tone(160, 0.18, 'sawtooth', 0.06, 0, 110); },
  solve() { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.10); tone(784, 0.22, 'triangle', 0.14, 0.20); },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.13, i * 0.13));
    tone(1319, 0.5, 'sine', 0.08, 0.55);
  },
  gull() { tone(880, 0.08, 'square', 0.05, 0, 1320); tone(1100, 0.07, 'square', 0.04, 0.09, 700); },
};

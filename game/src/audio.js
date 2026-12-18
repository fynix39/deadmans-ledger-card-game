// DEADMAN'S LEDGER — tiny WebAudio synth: card snaps, chip clinks, the house
// cut's low bell. No audio files; everything is oscillators and noise.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch { /* audio is garnish, never a crash */ }
}
export const sfx = {
  card: () => { tone(900, 0.07, 'triangle', 0.08, -500); },
  trump: () => { tone(660, 0.16, 'triangle', 0.12); setTimeout(() => tone(990, 0.2, 'triangle', 0.12), 70); },
  trickWin: () => { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.1), i * 80)); },
  trickLose: () => tone(220, 0.3, 'sawtooth', 0.06, -90),
  houseCut: () => { tone(98, 0.9, 'sine', 0.22); tone(147, 0.9, 'sine', 0.14); },
  chips: () => { [1568, 2093, 2637].forEach((f, i) => setTimeout(() => tone(f, 0.09, 'square', 0.04), i * 55)); },
  relic: () => { [392, 523, 659, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'sine', 0.1), i * 90)); },
  death: () => tone(392, 1.4, 'sine', 0.16, -300),
};

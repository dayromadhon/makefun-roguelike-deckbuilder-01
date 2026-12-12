// audio.js — WebAudio-synthesized sound effects and a soft ambient wash.
// Everything is generated in code; no audio files, no network.
let ctx = null, muted = false, ambientNodes = null;
export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  startAmbient();
}
export function toggleMute() { muted = !muted; if (ctx) muted ? ctx.suspend() : ctx.resume(); return muted; }
export const isMuted = () => muted;
function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.12, freq = 900) {
  if (!ctx || muted) return;
  const t = ctx.currentTime, len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(ctx.destination); src.start(t);
}
export const sfx = {
  card: () => { noise(0.14, 0.1, 1600); tone(520, 0.12, 'triangle', 0.08, 760); },
  hit: () => { noise(0.18, 0.2, 420); tone(150, 0.2, 'square', 0.1, 70); },
  block: () => { tone(300, 0.16, 'triangle', 0.14, 210); noise(0.1, 0.07, 2400); },
  coin: () => { tone(1180, 0.1, 'sine', 0.12); tone(1560, 0.16, 'sine', 0.12, null, 0.07); },
  hurt: () => tone(220, 0.25, 'sawtooth', 0.1, 110),
  power: () => { tone(392, 0.3, 'triangle', 0.12); tone(587, 0.36, 'triangle', 0.12, null, 0.1); },
  click: () => tone(700, 0.06, 'triangle', 0.07),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.15, null, i * 0.14)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, null, i * 0.18)),
};
function startAmbient() {
  if (!ctx || ambientNodes) return;
  const g = ctx.createGain(); g.gain.value = 0.028; g.connect(ctx.destination);
  const oscs = [110, 164.8, 220].map(f => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(); return o;
  });
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 0.07; lg.gain.value = 0.014;
  lfo.connect(lg).connect(g.gain); lfo.start();
  ambientNodes = { g, oscs, lfo };
}

// Procedural WebAudio: soft forest chimes, card whooshes, hits and a
// fanfare — synthesized live, zero audio files, mutable with M.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + dur);
  } catch { /* audio is decoration; never break the game */ }
}
export const sfx = {
  card: () => tone(620, 0.14, 'triangle', 0.1, 240),
  hit: () => tone(160, 0.18, 'sawtooth', 0.12, -80),
  block: () => tone(320, 0.16, 'square', 0.07, -60),
  network: () => { tone(880, 0.22, 'sine', 0.1, 220); tone(1320, 0.3, 'sine', 0.06, 110); },
  sever: () => tone(420, 0.35, 'sawtooth', 0.12, -300),
  hurt: () => tone(110, 0.25, 'sawtooth', 0.14, -40),
  coin: () => { tone(1180, 0.1, 'square', 0.06); setTimeout(() => tone(1560, 0.16, 'square', 0.06), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.12), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.12), i * 160)),
  turn: () => tone(494, 0.16, 'triangle', 0.08, 60),
};

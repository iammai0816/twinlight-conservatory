// Synthesized sound for Twinlight Conservatory: no audio files, just WebAudio tones.
// A soft music-box arpeggio under the hunt, a chime that climbs with your streak,
// and a low thud for a wrong tap.

let ctx = null;
let master = null;
let musicTimer = null;
let step = 0;
let muted = false;

const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
const MELODY = [0, 2, 4, 3, 5, 4, 2, 1, 0, 2, 3, 4, 2, 1, 0, -1];

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, at, dur, type, vol) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

export function unlockAudio() {
  if (ensure() && ctx.state === 'suspended') ctx.resume();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

export function startMusic() {
  if (!ensure() || musicTimer) return;
  const tick = () => {
    if (!muted && ctx.state === 'running') {
      const note = MELODY[step % MELODY.length];
      if (note >= 0) tone(SCALE[note] / 2, ctx.currentTime, 1.4, 'sine', 0.055);
      if (step % 4 === 0) tone(130.81, ctx.currentTime, 2.2, 'triangle', 0.045);
      step += 1;
    }
    musicTimer = setTimeout(tick, 620);
  };
  tick();
}

export function stopMusic() {
  if (musicTimer) clearTimeout(musicTimer);
  musicTimer = null;
}

export function playFind(streak) {
  if (!ensure()) return;
  const base = SCALE[Math.min(streak, SCALE.length - 1)];
  const t = ctx.currentTime;
  tone(base, t, 0.5, 'sine', 0.16);
  tone(base * 1.5, t + 0.07, 0.55, 'sine', 0.13);
  tone(base * 2, t + 0.14, 0.7, 'triangle', 0.1);
}

export function playWrong() {
  if (!ensure()) return;
  const t = ctx.currentTime;
  tone(164.81, t, 0.28, 'square', 0.05);
  tone(155.56, t + 0.09, 0.34, 'square', 0.05);
}

export function playHint() {
  if (!ensure()) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 5; i++) tone(1318.5 + i * 220, t + i * 0.06, 0.4, 'sine', 0.07);
}

export function playTick() {
  if (!ensure()) return;
  tone(987.77, ctx.currentTime, 0.12, 'sine', 0.07);
}

export function playClear() {
  if (!ensure()) return;
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, t + i * 0.11, 0.9, 'triangle', 0.14));
}

export function playFail() {
  if (!ensure()) return;
  const t = ctx.currentTime;
  [392, 329.63, 261.63].forEach((f, i) => tone(f, t + i * 0.18, 0.7, 'triangle', 0.12));
}

export function playClick() {
  if (!ensure()) return;
  tone(783.99, ctx.currentTime, 0.14, 'sine', 0.08);
}

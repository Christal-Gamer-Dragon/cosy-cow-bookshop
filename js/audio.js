// Tiny, soft sounds made on the fly. Off unless the player switches sound on.
let ctx = null;
export const sound = { on: false };

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', vol = 0.08, glideTo = null) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + start;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export function play(name) {
  if (!sound.on) return;
  try {
    if (name === 'coin') { tone(988, 0, 0.12, 'triangle', 0.05); tone(1319, 0.07, 0.18, 'triangle', 0.05); }
    else if (name === 'pat') { tone(784, 0, 0.15, 'sine', 0.06); tone(1047, 0.08, 0.2, 'sine', 0.05); }
    else if (name === 'moo') { tone(190, 0, 0.55, 'sawtooth', 0.035, 150); tone(380, 0, 0.5, 'sine', 0.02, 300); }
    else if (name === 'bell') { tone(1568, 0, 0.6, 'sine', 0.05); tone(2093, 0.02, 0.5, 'sine', 0.03); }
    else if (name === 'yay') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.05)); }
    else if (name === 'tune') { [659, 784, 880, 784, 659, 587, 659, 784].forEach((f, i) => tone(f, i * 0.16, 0.2, 'triangle', 0.04)); }
    else if (name === 'tap') { tone(660, 0, 0.06, 'sine', 0.04); }
  } catch { /* sound is optional */ }
}

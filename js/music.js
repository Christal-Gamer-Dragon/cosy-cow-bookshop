// Background music, made on the fly in the browser: original, dreamy electronic loops
// (soft pads, a warm bass, a little arpeggio and a gentle beat). No recordings, so there
// is nothing to license or download. Off unless the player switches it on.

export const TRACKS = [
  { name: 'Pastel Midnight', bpm: 96, root: 57, prog: [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9], [-7, -3, 0, 3]], arp: [0, 2, 1, 3, 2, 1, 3, 2], swing: 0.06 },
  { name: 'Milk Moon', bpm: 88, root: 53, prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [2, 5, 9, 12]], arp: [0, 1, 2, 3, 2, 1, 0, 2], swing: 0.04 },
  { name: 'Strawberry Static', bpm: 104, root: 55, prog: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], arp: [3, 2, 0, 2, 3, 1, 0, 1], swing: 0.08 },
  { name: 'Sleepy Neon', bpm: 92, root: 50, prog: [[0, 3, 7, 10], [-2, 2, 5, 9], [-4, 0, 3, 7], [-5, -1, 2, 5]], arp: [0, 3, 1, 2, 0, 3, 2, 1], swing: 0.05 },
];

const state = { on: false, vol: 0.5, track: 0, ctx: null, master: null, filter: null, timer: null, step: 0, next: 0, noise: null };

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

function ac() {
  if (!state.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    state.ctx = new AC();
  }
  return state.ctx;
}

function build() {
  const c = ac();
  if (!c || state.master) return;
  state.master = c.createGain();
  state.master.gain.value = 0;
  // A soft low-pass over everything gives the hazy, late-night feel.
  state.filter = c.createBiquadFilter();
  state.filter.type = 'lowpass';
  state.filter.frequency.value = 2600;
  state.filter.Q.value = 0.4;
  // A little echo.
  const delay = c.createDelay(1);
  delay.delayTime.value = 0.32;
  const fb = c.createGain(); fb.gain.value = 0.28;
  const wet = c.createGain(); wet.gain.value = 0.22;
  state.filter.connect(state.master);
  state.filter.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(state.master);
  state.master.connect(c.destination);
  // Noise for hats and the vinyl-ish hiss.
  const buf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  state.noise = buf;
}

function voice(type, freq, t, dur, vol, { attack = 0.01, cutoff = null, detune = 0 } = {}) {
  const c = state.ctx;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  let out = o;
  if (cutoff) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = cutoff;
    o.connect(f); out = f;
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.setTargetAtTime(0.0001, t + Math.max(attack, dur * 0.6), dur * 0.35);
  out.connect(g).connect(state.filter);
  o.start(t);
  o.stop(t + dur + 0.6);
}

function kick(t) {
  const c = state.ctx;
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(45, t + 0.18);
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g).connect(state.filter);
  o.start(t); o.stop(t + 0.35);
}

function hat(t, vol = 0.05, len = 0.05) {
  const c = state.ctx;
  const s = c.createBufferSource();
  s.buffer = state.noise;
  const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(state.filter);
  s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
}

function clap(t) {
  const c = state.ctx;
  const s = c.createBufferSource();
  s.buffer = state.noise;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.8;
  const g = c.createGain();
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  s.connect(f).connect(g).connect(state.filter);
  s.start(t, Math.random() * 0.5); s.stop(t + 0.2);
}

// One 16th-note step. 16 steps a bar, a chord every bar, a 4-bar loop with a breather every 8 bars.
function schedule(step, t) {
  const tr = TRACKS[state.track];
  const s16 = 60 / tr.bpm / 4;
  const bar = Math.floor(step / 16);
  const pos = step % 16;
  const chord = tr.prog[bar % tr.prog.length];
  const section = Math.floor(bar / 8) % 4; // 0 intro-ish, 1 full, 2 full, 3 soft
  const beat = section === 1 || section === 2;
  if (pos === 0) {
    // Pad: two detuned saws per note, slow attack.
    chord.forEach((n) => {
      voice('sawtooth', midi(tr.root + n), t, s16 * 16, 0.018, { attack: 0.6, cutoff: 900, detune: -7 });
      voice('sawtooth', midi(tr.root + n), t, s16 * 16, 0.018, { attack: 0.6, cutoff: 900, detune: 7 });
    });
  }
  // Bass on the off-beats for a gentle bounce.
  if (pos % 4 === 2 || (beat && pos === 0)) voice('triangle', midi(tr.root - 24 + chord[0]), t, s16 * 1.6, 0.16, { attack: 0.01, cutoff: 500 });
  // Arpeggio pluck in eighths.
  if (pos % 2 === 0 && section !== 0) {
    const n = chord[tr.arp[(pos / 2) % tr.arp.length] % chord.length] + 12;
    voice('square', midi(tr.root + n), t + (pos % 4 === 2 ? tr.swing * s16 * 4 : 0), s16 * 1.4, 0.022, { attack: 0.005, cutoff: 2200 });
  }
  // A soft bell melody note now and then.
  if (pos === 6 && bar % 2 === 1) voice('sine', midi(tr.root + 24 + chord[(bar >> 1) % chord.length]), t, s16 * 6, 0.05, { attack: 0.02 });
  if (beat) {
    if (pos % 4 === 0) kick(t);
    if (pos === 4 || pos === 12) clap(t);
    if (pos % 2 === 1) hat(t + tr.swing * s16 * 2, 0.035);
  } else if (section === 3 && pos % 8 === 4) hat(t, 0.025, 0.12);
}

function tick() {
  const c = state.ctx;
  const tr = TRACKS[state.track];
  const s16 = 60 / tr.bpm / 4;
  while (state.next < c.currentTime + 0.25) {
    schedule(state.step, state.next);
    state.step += 1;
    state.next += s16;
  }
}

function applyVol(ramp = 0.6) {
  if (!state.master) return;
  const c = state.ctx;
  const target = state.on ? state.vol * 0.55 : 0;
  state.master.gain.cancelScheduledValues(c.currentTime);
  state.master.gain.setValueAtTime(state.master.gain.value, c.currentTime);
  state.master.gain.linearRampToValueAtTime(target, c.currentTime + ramp);
}

function startLoop() {
  const c = ac();
  if (!c) return;
  if (c.state === 'suspended') c.resume();
  build();
  if (!state.timer) {
    state.step = 0;
    state.next = c.currentTime + 0.1;
    state.timer = setInterval(tick, 60);
  }
  applyVol(1.2);
}

function stopLoop() {
  applyVol(0.5);
  clearInterval(state.timer);
  state.timer = null;
}

export const music = {
  get on() { return state.on; },
  get vol() { return state.vol; },
  get track() { return state.track; },
  // Called once at start-up with the saved settings. Browsers only allow sound after a tap,
  // so if music was on, it starts with the player's first tap.
  init({ on = false, vol = 0.5, track = 0 } = {}) {
    state.on = on; state.vol = vol; state.track = track % TRACKS.length;
    if (on) {
      const kick = () => { if (state.on) startLoop(); };
      window.addEventListener('pointerdown', kick, { once: true });
    }
  },
  setOn(v) { state.on = v; if (v) startLoop(); else stopLoop(); },
  setVol(v) { state.vol = v; applyVol(0.15); },
  setTrack(i) { state.track = (i + TRACKS.length) % TRACKS.length; state.step = 0; if (state.ctx) state.next = state.ctx.currentTime + 0.1; },
  // Pause while the app is in the background, so it never plays from a locked phone.
  pause() { if (state.ctx && state.ctx.state === 'running') state.ctx.suspend(); },
  resume() { if (state.on && state.ctx) state.ctx.resume(); },
};

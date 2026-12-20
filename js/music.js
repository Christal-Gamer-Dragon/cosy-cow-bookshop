// Background music, made on the fly in the browser: original, dreamy electronic loops
// (soft pads, a warm bass, a little arpeggio and a gentle beat). No recordings, so there
// is nothing to license or download. Off unless the player switches it on.

export const TRACKS = [
  { name: 'Pastel Midnight', bpm: 96, root: 57, prog: [[0, 3, 7, 10], [-4, 0, 3, 7], [-2, 2, 5, 9], [-7, -3, 0, 3]], arp: [0, 2, 1, 3, 2, 1, 3, 2], swing: 0.06 },
  { name: 'Milk Moon', bpm: 88, root: 53, prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [2, 5, 9, 12]], arp: [0, 1, 2, 3, 2, 1, 0, 2], swing: 0.04 },
  { name: 'Strawberry Static', bpm: 104, root: 55, prog: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], arp: [3, 2, 0, 2, 3, 1, 0, 1], swing: 0.08 },
  { name: 'Sleepy Neon', bpm: 92, root: 50, prog: [[0, 3, 7, 10], [-2, 2, 5, 9], [-4, 0, 3, 7], [-5, -1, 2, 5]], arp: [0, 3, 1, 2, 0, 3, 2, 1], swing: 0.05 },
  // Gentle place tunes: no drums, a music-box lead. With "Music changes with each place" on, each part of town plays its own.
  { name: 'Bookshop Lullaby', bpm: 78, root: 60, soft: true, lead: 'triangle', places: ['shop'], prog: [[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], arp: [0, 1, 2, 3, 2, 1, 2, 3], swing: 0.03 },
  { name: 'Petal Waltz', bpm: 84, root: 62, soft: true, lead: 'sine', places: ['flowers', 'patio'], prog: [[0, 4, 7, 9], [5, 9, 12, 14], [2, 5, 9, 12], [-5, -1, 2, 7]], arp: [0, 2, 3, 2, 1, 2, 3, 1], swing: 0.02 },
  { name: 'Puppy Parade', bpm: 100, root: 60, soft: true, lead: 'square', places: ['pets', 'park'], prog: [[0, 4, 7, 12], [5, 9, 12, 16], [7, 11, 14, 17], [0, 4, 7, 12]], arp: [0, 2, 1, 3, 0, 2, 1, 3], swing: 0.07 },
  { name: 'Attic Starlight', bpm: 70, root: 57, soft: true, lead: 'sine', places: ['apt'], prog: [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -3, 0, 3], [-2, 2, 5, 9]], arp: [3, 2, 1, 0, 1, 2, 3, 2], swing: 0.02 },
  { name: 'Town Square Stroll', bpm: 92, root: 58, soft: true, lead: 'triangle', places: ['town'], prog: [[0, 4, 7, 11], [2, 5, 9, 12], [-1, 2, 5, 9], [-3, 0, 4, 7]], arp: [0, 1, 2, 1, 3, 2, 1, 2], swing: 0.05 },
  { name: 'Seaside Breeze', bpm: 82, root: 55, soft: true, lead: 'sine', places: ['bay', 'hotel'], prog: [[0, 4, 7, 11], [5, 9, 12, 16], [-3, 0, 4, 7], [2, 5, 9, 12]], arp: [0, 2, 1, 3, 2, 3, 1, 2], swing: 0.04 },
  { name: 'Teacup Chatter', bpm: 88, root: 59, soft: true, lead: 'triangle', places: ['cafe'], prog: [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]], arp: [0, 1, 3, 2, 1, 0, 2, 3], swing: 0.06 },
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
  if (pos % 2 === 0 && (section !== 0 || tr.soft)) {
    const n = chord[tr.arp[(pos / 2) % tr.arp.length] % chord.length] + 12;
    const lead = tr.lead || 'square';
    voice(lead, midi(tr.root + n), t + (pos % 4 === 2 ? tr.swing * s16 * 4 : 0), s16 * (tr.soft ? 2.4 : 1.4), lead === 'square' ? 0.018 : 0.04, { attack: 0.005, cutoff: 2200 });
  }
  // A soft bell melody note now and then.
  if (pos === 6 && bar % 2 === 1) voice('sine', midi(tr.root + 24 + chord[(bar >> 1) % chord.length]), t, s16 * 6, 0.05, { attack: 0.02 });
  if (tr.soft) { if (pos % 8 === 4 && section !== 3) hat(t, 0.018, 0.08); return; }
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

function applyVolTo(target, ramp) {
  if (!state.master) return;
  const c = state.ctx;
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

// ---------- ambience: rain, café chatter, a crackling fire, waves, birds and crickets ----------
// Made from the same noise and little tones, under its own volume. Off unless switched on.
const amb = { on: false, vol: 0.5, gain: null, layers: {}, want: new Set(), timer: null };
function ambBuild() {
  const c = ac(); if (!c) return false;
  build();
  if (!amb.gain) { amb.gain = c.createGain(); amb.gain.gain.value = 0; amb.gain.connect(c.destination); }
  return true;
}
function noiseLoop(filters, vol) {
  const c = state.ctx; const src = c.createBufferSource(); src.buffer = state.noise; src.loop = true;
  let node = src; for (const f of filters) { node.connect(f); node = f; }
  const g = c.createGain(); g.gain.value = 0; node.connect(g).connect(amb.gain);
  src.start(0, Math.random()); g.gain.setTargetAtTime(vol, c.currentTime, 1.2);
  return { stop: () => { g.gain.setTargetAtTime(0, c.currentTime, 0.8); setTimeout(() => { try { src.stop(); } catch { /* gone */ } }, 4000); }, g };
}
const bq = (type, f, q = 0.7) => { const n = state.ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
function blip(type, f0, f1, t, dur, vol, filt = null) {
  const c = state.ctx; const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let n = o; if (filt) { o.connect(filt); n = filt; }
  n.connect(g).connect(amb.gain); o.start(t); o.stop(t + dur + 0.05);
}
function burst(t, dur, vol, f, type = 'bandpass', q = 1) {
  const c = state.ctx; const s2 = c.createBufferSource(); s2.buffer = state.noise; const g = c.createGain(); const fl = bq(type, f, q);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s2.connect(fl).connect(g).connect(amb.gain); s2.start(t, Math.random() * 0.8); s2.stop(t + dur + 0.02);
}
const LOOPS = {
  rain: () => noiseLoop([bq('highpass', 400), bq('lowpass', 2600)], 0.16),
  wind: () => { const l = noiseLoop([bq('bandpass', 380, 0.6)], 0.12); const lfo = state.ctx.createOscillator(); const d = state.ctx.createGain(); lfo.frequency.value = 0.08; d.gain.value = 0.07; lfo.connect(d).connect(l.g.gain); lfo.start(); const st0 = l.stop; l.stop = () => { st0(); setTimeout(() => lfo.stop(), 4000); }; return l; },
  waves: () => { const l = noiseLoop([bq('lowpass', 650)], 0.16); const lfo = state.ctx.createOscillator(); const d = state.ctx.createGain(); lfo.frequency.value = 0.11; d.gain.value = 0.13; lfo.connect(d).connect(l.g.gain); lfo.start(); const st0 = l.stop; l.stop = () => { st0(); setTimeout(() => lfo.stop(), 4000); }; return l; },
  room: () => noiseLoop([bq('lowpass', 260)], 0.07),
};
// Little sounds sprinkled over time: [chance per 100 ms, play].
const SPRINKLES = {
  drips: [0.12, (t) => blip('sine', 1400 + Math.random() * 1600, 700, t, 0.07, 0.025)],
  crackle: [0.5, (t) => { burst(t, 0.012 + Math.random() * 0.02, 0.12 + Math.random() * 0.2, 1800 + Math.random() * 2500, 'highpass'); if (Math.random() < 0.05) burst(t, 0.25, 0.05, 300, 'lowpass'); }],
  birds: [0.035, (t) => { const f = 2600 + Math.random() * 1600; const n = 1 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) blip('sine', f, f * (Math.random() < 0.5 ? 1.25 : 0.8), t + i * 0.11, 0.08, 0.022); }],
  crickets: [0.06, (t) => { for (let i = 0; i < 4; i++) blip('sine', 4300, null, t + i * 0.045, 0.025, 0.012); }],
  chatter: [0.22, (t) => { const f = 160 + Math.random() * 180; blip('sawtooth', f, f * (0.85 + Math.random() * 0.3), t, 0.09 + Math.random() * 0.12, 0.018, bq('bandpass', 700 + Math.random() * 900, 3)); if (Math.random() < 0.015) [0, 0.08, 0.16].forEach((d) => blip('triangle', 2400, 2300, t + d, 0.05, 0.012)); }],
  pages: [0.008, (t) => { burst(t, 0.18, 0.05, 3200, 'bandpass', 0.6); burst(t + 0.12, 0.14, 0.035, 2400, 'bandpass', 0.6); }],
  gulls: [0.006, (t) => { blip('triangle', 1500, 900, t, 0.32, 0.02, bq('bandpass', 1200, 2)); blip('triangle', 1450, 950, t + 0.38, 0.26, 0.016, bq('bandpass', 1200, 2)); }],
};
function ambTick() {
  const c = state.ctx; if (!c || !amb.on) return;
  for (const k of amb.want) { const sp = SPRINKLES[k]; if (sp && Math.random() < sp[0]) { try { sp[1](c.currentTime + Math.random() * 0.1); } catch { /* optional */ } } }
}
function ambApply() {
  if (!amb.on || !ambBuild()) return;
  const c = state.ctx; if (c.state === 'suspended') c.resume();
  for (const k of Object.keys(LOOPS)) {
    const has = !!amb.layers[k]; const want = amb.want.has(k);
    if (want && !has) amb.layers[k] = LOOPS[k]();
    else if (!want && has) { amb.layers[k].stop(); delete amb.layers[k]; }
  }
  amb.gain.gain.setTargetAtTime(amb.vol * 0.9, c.currentTime, 0.5);
  if (!amb.timer) amb.timer = setInterval(ambTick, 100);
}
function ambStop() {
  if (amb.gain && state.ctx) amb.gain.gain.setTargetAtTime(0, state.ctx.currentTime, 0.4);
  clearInterval(amb.timer); amb.timer = null;
  setTimeout(() => { if (!amb.on) { for (const k of Object.keys(amb.layers)) amb.layers[k].stop(); amb.layers = {}; } }, 1500);
}
export const ambience = {
  get on() { return amb.on; },
  init({ on = false, vol = 0.5 } = {}) {
    amb.on = on; amb.vol = vol;
    if (on) window.addEventListener('pointerdown', () => { if (amb.on) ambApply(); }, { once: true });
  },
  setOn(v) { amb.on = v; if (v) ambApply(); else ambStop(); },
  setVol(v) { amb.vol = v; if (amb.gain && state.ctx) amb.gain.gain.setTargetAtTime(v * 0.9, state.ctx.currentTime, 0.1); },
  // Which sounds to play now, e.g. ['rain', 'pages', 'room'].
  set(list) { const next = new Set(list); const same = next.size === amb.want.size && [...next].every((k) => amb.want.has(k)); amb.want = next; if (!same && amb.on && state.ctx && state.ctx.state === 'running') ambApply(); },
  get layers() { return [...amb.want]; },
};

// The track for a place, when music follows you around town.
export const placeTrack = (place) => { const i = TRACKS.findIndex((t) => (t.places || []).includes(place)); return i; };
let follow = false; let homeTrack = 0;

export const music = {
  get on() { return state.on; },
  get vol() { return state.vol; },
  get track() { return state.track; },
  // Called once at start-up with the saved settings. Browsers only allow sound after a tap,
  // so if music was on, it starts with the player's first tap.
  init({ on = false, vol = 0.5, track = 0, follow: fl = false } = {}) {
    state.on = on; state.vol = vol; state.track = track % TRACKS.length; homeTrack = state.track; follow = !!fl;
    if (on) {
      const kick = () => { if (state.on) startLoop(); };
      window.addEventListener('pointerdown', kick, { once: true });
    }
  },
  setOn(v) { state.on = v; if (v) startLoop(); else stopLoop(); },
  setVol(v) { state.vol = v; applyVol(0.15); },
  setTrack(i) { state.track = (i + TRACKS.length) % TRACKS.length; homeTrack = state.track; state.step = 0; if (state.ctx) state.next = state.ctx.currentTime + 0.1; },
  // With follow on, each place plays its own tune, fading across when you move.
  setFollow(v) { follow = !!v; homeTrack = state.track; },
  get follow() { return follow; },
  setPlace(place) {
    if (!follow) return;
    const i = placeTrack(place); const want = i >= 0 ? i : homeTrack;
    if (want === state.track) return;
    if (!state.on || !state.ctx || !state.master) { state.track = want; state.step = 0; return; }
    applyVolTo(0, 0.7);
    setTimeout(() => { state.track = want; state.step = 0; state.next = state.ctx.currentTime + 0.1; applyVol(1.2); }, 750);
  },
  // Pause while the app is in the background, so it never plays from a locked phone.
  pause() { if (state.ctx && state.ctx.state === 'running') state.ctx.suspend(); },
  resume() { if ((state.on || amb.on) && state.ctx) state.ctx.resume(); },
};

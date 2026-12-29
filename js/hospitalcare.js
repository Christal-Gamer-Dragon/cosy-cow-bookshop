// The deeper treatments at Buttercup Hospital: mixing a syrup from its recipe, sticking on plasters, keeping a
// foot bath just warm enough, netting runaway butterflies, humming a tune, reading the eye chart, following a
// firefly, lining up a bone on the X-ray, finding a squeak, and the last check that all is well.
// Each one gets the exam room's helpers from hospital.js and calls done(score) when it is finished, where score
// runs from 0 to 1. Nothing can go wrong for the patient: being wobbly only lowers the score.
import { burstAt, toast } from './ui.js?v=202612290234';
import { play, note } from './audio.js?v=202612290234';
import { CALF_NAMES, FINDS, INGREDIENTS, PLASTERS, GAUGES, CATCHES, toolOf } from './hospitaldata.js?v=202612290234';
import { toolSVG, findSVG, ingredientSVG, ingredientAt, plasterAt, plasterSVG, runawayAt, BUCKET, blanketSVG, star, boneAt, chartSVG, heart } from './hospitalart.js?v=202612290234';

const O = '#6b4a3f';
const rnd = (n) => Math.floor(Math.random() * n);
const shuffle = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Runs fn(dt in ms) every frame for as long as the step is on screen.
function frames(live, fn) { let last = 0; const go = (t) => { if (!live()) return; const dt = last ? Math.min(50, t - last) : 0; last = t; fn(dt, t); requestAnimationFrame(go); }; requestAnimationFrame(go); }

// Where the plasters go, in the cow's box.
export const PLASTER_AT = { bees: [[24, 58], [76, 60], [42, 84]], prickle: [[36, 82], [34, 93], [64, 82], [66, 93]], sunny: [[50, 55], [25, 65], [75, 65]], acorn: [[58, 14], [42, 20]] };

// How she has to be tilted and turned: the bones, with where they go and where they start.
const BONES = [{ k: 'top', x: 100, y: 48, at: [48, 128], r: 1 }, { k: 'low', x: 100, y: 88, at: [152, 44], r: 2 }, { k: 'knob', x: 100, y: 113, at: [44, 62], r: 0 }, { k: 'toe', x: 100, y: 135, at: [152, 112], r: 3 }];

export const CARE = {
  // Follow the recipe, then stir until the syrup turns the right colour.
  mix({ a, st, panel, cow, done, live, ask, stage, strokes, meter, fill, point }) {
    const [name, colour] = a.syrup; const need = Object.entries(a.mix); const got = Object.fromEntries(need.map(([k]) => [k, 0])); let score = 1;
    const shelf = shuffle([...need.map(([k]) => k), ...shuffle(Object.keys(INGREDIENTS).filter((k) => !a.mix[k])).slice(0, 6 - need.length)]);
    const bowl = (inside) => `<g transform="translate(100 132)"><ellipse cx="0" cy="-22" rx="42" ry="11" fill="#fff" stroke="${O}" stroke-width="2.4"/><clipPath id="hspBowl"><ellipse cx="0" cy="-21" rx="38" ry="8.6"/></clipPath><g clip-path="url(#hspBowl)"><rect x="-40" y="-32" width="80" height="24" fill="#fff8e8"/>${inside}</g><g id="hspIn"></g><path d="M-42 -22 Q-40 14 -16 18 H16 Q40 14 42 -22 Q0 -4 -42 -22Z" fill="#a9d3f3" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>${heart(0, 5, 13, '#fff')}</g>`;
    st.innerHTML = `${stage(cow(), { front: bowl(`<rect id="hspMix" x="-40" y="-32" width="80" height="24" fill="${colour}" opacity="0"/><path id="hspSwirl" d="M-26 -21 q13 -8 26 0 t26 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0"/>`) })}<div class="hsp-recipe" id="hspRecipe"></div>`;
    const card = () => { st.querySelector('#hspRecipe').innerHTML = `<b>${name}</b>${need.map(([k, n]) => `<span class="${got[k] >= n ? 'ok' : ''}">${ingredientSVG(k)}${got[k] >= n ? '✓' : `${got[k]}/${n}`}</span>`).join('')}`; };
    panel.innerHTML = `<div class="hsp-picks">${shelf.map((k) => `<button data-g="${k}">${ingredientSVG(k)}<b>${INGREDIENTS[k]}</b></button>`).join('')}</div>`; card(); let n = 0;
    panel.onclick = (e) => {
      const b = e.target.closest('[data-g]'); if (!b || !live()) return; const k = b.dataset.g;
      if (!a.mix[k] || got[k] >= a.mix[k]) { score = Math.max(0.3, score - 0.25); play('tap'); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); toast(a.mix[k] ? `That's plenty of ${INGREDIENTS[k].toLowerCase()}!` : `No ${INGREDIENTS[k].toLowerCase()} in this recipe.`, 1300); return; }
      got[k] += 1; n += 1; play('pop'); card(); const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'hsp-drop'); g.innerHTML = ingredientAt(k, -34 + ((n * 23) % 50), -36 + (n % 2) * 4, 19); st.querySelector('#hspIn').appendChild(g);
      if (need.every(([q, m]) => got[q] >= m)) { panel.onclick = null; setTimeout(() => live() && stir(), 500); }
    };
    const stir = () => {
      ask('Now stir! Go round and round the bowl until it is smooth.'); st.querySelector('#hspRecipe').remove(); panel.innerHTML = meter('Stirred'); fill(0);
      const inn = st.querySelector('#hspIn'); const bits = inn.innerHTML; inn.innerHTML = `<g id="hspBits">${bits}</g><g id="hspSpoon"><path d="M0 0 L18 -52" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 0 L18 -52" stroke="#e9c08a" stroke-width="3.6" stroke-linecap="round"/></g>`;
      let far = 0; let rung = 0; const spoon = (r) => st.querySelector('#hspSpoon').setAttribute('transform', `translate(${Math.cos(r) * 24} ${-21 + Math.sin(r) * 5})`); spoon(0);
      strokes(st, (x, y, dx, dy) => {
        if (!live() || Math.hypot(x - 50, y - 81) > 55) return; far += Math.min(30, Math.hypot(dx, dy)); spoon(Math.atan2((y - 81) * 2, x - 50)); const u = far / 460; const turn = far / 18;
        fill(u); st.querySelector('#hspMix').setAttribute('opacity', Math.min(1, u * 1.1)); st.querySelector('#hspSwirl').setAttribute('opacity', 0.8); st.querySelector('#hspSwirl').setAttribute('transform', `translate(${Math.sin(turn) * 8} 0)`); st.querySelector('#hspBits').setAttribute('opacity', Math.max(0, 1 - u * 1.4));
        if (Math.floor(turn / 6.28) > rung) { rung += 1; play('page'); } if (u >= 1) { burstAt(point(50, 78), 'sparkle', 10); done(score, `Fresh ${name.toLowerCase()}!`); }
      });
    };
  },
  // Pick a pattern, put a plaster on each sore spot and smooth it down.
  plaster({ p, a, st, panel, cow, done, live, stage, inside, strokes, point }) {
    const at = PLASTER_AT[a.id]; const on = at.map(() => null); let kind = PLASTERS[0]; let left = at.length;
    st.innerHTML = stage(cow(), { front: inside('<g id="hspPl"></g>') });
    const draw = () => { st.querySelector('#hspPl').innerHTML = at.map(([x, y], i) => { const o = on[i]; return o ? `<g opacity="${o.s >= 1 ? 1 : 0.75}">${plasterAt(o.k, x, y - (1 - o.s) * 3, i, 1 + (1 - o.s) * 0.35)}</g>` : `<g class="hsp-ring"><circle cx="${x}" cy="${y}" r="7" fill="#ff9a9a" fill-opacity=".6" stroke="#e0475a" stroke-width="1.8" stroke-dasharray="3 3"/></g>`; }).join(''); };
    const shelf = () => { panel.innerHTML = `<div class="hsp-cast"><div>${PLASTERS.map((k) => `<button data-p="${k}" class="wide ${k === kind ? 'on' : ''}" aria-label="${k} plaster">${plasterSVG(k)}</button>`).join('')}</div></div><p class="hsp-small" id="hspPn">${left} sore spot${left === 1 ? '' : 's'} to cover</p>`; };
    panel.onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; kind = b.dataset.p; play('tap'); shelf(); }; let cur = -1;
    strokes(st, (x, y, dx, dy, down) => {
      if (!live()) return; if (down) { let best = 15; cur = -1; at.forEach(([sx, sy], i) => { const d = Math.hypot(x - sx, y - sy); if (d < best && !(on[i] && on[i].s >= 1)) { best = d; cur = i; } }); if (cur >= 0 && !on[cur]) { on[cur] = { k: kind, s: 0 }; play('page'); draw(); } return; }
      if (cur < 0 || Math.hypot(x - at[cur][0], y - at[cur][1]) > 20) return; const o = on[cur]; if (o.s >= 1) return; o.s = Math.min(1, o.s + Math.hypot(dx, dy) / 34);
      if (o.s >= 1) { left -= 1; play('pop'); burstAt(point(...at[cur]), 'heart', 4); shelf(); } draw(); if (!left) { p.pl = on.map((q) => q.k); done(1, 'All stuck down!'); }
    }); shelf(); draw();
  },
  // Hold to warm (or cool, or dry), let go to ease off, and stay in the green.
  gauge({ a, st, panel, cow, done, live, stage, meter, fill }) {
    const g = GAUGES[a.gauge]; const TOP = 26; const H = 92; let v = 0; let goal = 55; let move = 0; let on = false; let ok = 0; let out = 0; let began = false; const NEED = 5200; const HALF = 13; const y = (n) => TOP + H - (n / 100) * H;
    const prop = { tub: `<g transform="translate(100 134)"><path d="M-40 -16 H40 L34 12 Q0 18 -34 12Z" fill="#a9d3f3" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-40 -16 q10 -6 20 0 t20 0 t20 0 t20 0" fill="#dff4ff" stroke="${O}" stroke-width="2"/>${heart(0, 0, 12, '#fff')}</g><g id="hspPuff" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M66 112 q-6 -8 0 -16 t0 -16 M134 112 q6 -8 0 -16 t0 -16"/></g>`,
      steam: `<g transform="translate(100 134)"><path d="M-26 -14 H26 Q24 12 0 12 Q-24 12 -26 -14Z" fill="#ffd36e" stroke="${O}" stroke-width="2.4"/><ellipse cx="0" cy="-14" rx="26" ry="6" fill="#dff4ff" stroke="${O}" stroke-width="2.2"/></g><g id="hspPuff" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M86 114 q-7 -8 0 -16 t0 -16 M100 112 q-7 -8 0 -16 t0 -16 M114 114 q-7 -8 0 -16 t0 -16"/></g>`,
      fan: `<g transform="translate(40 108)"><path d="M0 14 V32 M-12 33 H12" stroke="${O}" stroke-width="5" stroke-linecap="round"/><circle r="19" fill="#eef8ff" stroke="${O}" stroke-width="2.4"/><g id="hspFan">${[0, 120, 240].map((r) => `<path d="M0 0 q-9 -14 0 -16 q10 3 0 16Z" fill="#9fdcc4" stroke="${O}" stroke-width="1.6" transform="rotate(${r})"/>`).join('')}</g><circle r="4" fill="#ffd36e" stroke="${O}" stroke-width="1.6"/></g><g id="hspPuff" fill="none" stroke="#7fc2f0" stroke-width="3" stroke-linecap="round"><path d="M64 98 q8 -5 16 0 M64 108 q8 -5 16 0 M64 118 q8 -5 16 0"/></g>`,
      dryer: `<g transform="translate(141 118) rotate(-6) scale(.78)"><path d="M4 6 L10 30 H20 L16 4Z" fill="#c6a8f0" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-20 -7 L-2 -11 H14 Q25 -9 25 0 Q25 9 14 11 H-2 L-20 7Z" fill="#ff9fb8" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" r="5" fill="#ffd3df" stroke="${O}" stroke-width="1.6"/></g><g id="hspPuff" fill="none" stroke="#ff9a5e" stroke-width="3" stroke-linecap="round"><path d="M124 114 q-4 -5 -9 0 M124 121 q-4 -5 -9 0 M124 128 q-4 -5 -9 0"/></g>` }[g.prop];
    st.innerHTML = stage(cow(), { front: `${prop}<g><rect x="162" y="${TOP - 8}" width="17" height="${H + 24}" rx="8.5" fill="#fff" stroke="${O}" stroke-width="2.4"/><rect id="hspZone" x="164" width="13" height="${(H * HALF * 2) / 100}" rx="4" fill="#8fdca5"/><rect id="hspMerc" x="168" width="5" rx="2.5" fill="${g.colour}"/><path id="hspNeedle" d="M158 0 l-9 -5 v10Z" fill="${g.colour}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/></g>` });
    panel.innerHTML = `${meter(g.bar)}<button class="pill go hsp-big" id="hspHeat">${g.button}</button>`; fill(0); const b = panel.querySelector('#hspHeat'); const puff = st.querySelector('#hspPuff'); let spin = 0;
    b.onpointerdown = (e) => { e.preventDefault(); on = true; began = true; try { b.setPointerCapture(e.pointerId); } catch { /* fine without */ } }; b.onpointerup = b.onpointercancel = () => { on = false; }; b.oncontextmenu = (e) => e.preventDefault();
    frames(live, (dt) => {
      v = clamp(v + dt * (on ? 0.036 : -0.026), 0, 100); move += dt; goal = 56 + Math.sin(move / 2600) * 20; const good = Math.abs(v - goal) <= HALF; if (good) ok += dt; else if (began && ok > 0) out += dt;
      st.querySelector('#hspZone').setAttribute('y', y(goal + HALF)); const m = st.querySelector('#hspMerc'); m.setAttribute('y', y(v)); m.setAttribute('height', TOP + H + 8 - y(v)); st.querySelector('#hspNeedle').setAttribute('transform', `translate(0 ${y(v)})`);
      puff.setAttribute('opacity', (v / 100).toFixed(2)); const fan = st.querySelector('#hspFan'); if (fan) { spin += dt * v * 0.012; fan.setAttribute('transform', `rotate(${spin})`); } b.classList.toggle('inzone', good); fill(ok / NEED);
      if (ok >= NEED) done(out < 2500 ? 1 : out < 6000 ? 0.75 : 0.45, g.say);
    });
  },
  // Net everything that got away.
  catch({ a, st, panel, cow, done, live, stage, inside, strokes, point }) {
    const c = CATCHES[a.catch]; const N = 8; const net = `<path d="M7 7 L24 26" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M7 7 L24 26" stroke="#ffb86b" stroke-width="3" stroke-linecap="round"/><path d="M-9 3 Q-2 20 8 6" fill="#fff" fill-opacity=".7" stroke="${O}" stroke-width="1.4"/><circle r="10" fill="#fff" fill-opacity=".35" stroke="${O}" stroke-width="2.4"/>`;
    const them = Array.from({ length: N }, (_, i) => ({ x: 50 + Math.cos(i * 2.4) * (24 + (i % 3) * 13), y: 44 + Math.sin(i * 2.4) * (26 + (i % 3) * 9), a: i * 1.7, s: 0.7 + (i % 4) * 0.16, got: false }));
    st.innerHTML = stage(cow(), { front: inside(`<g id="hspThem">${them.map((_, i) => `<g>${runawayAt(a.catch, i)}</g>`).join('')}</g><g id="hspNet" transform="translate(94 92)">${net}</g>`) });
    panel.innerHTML = `<div class="hsp-jarrow">${Array.from({ length: N }, () => '<i></i>').join('')}</div><p class="hsp-small">${c.name} caught: <b id="hspN">0</b> of ${N}</p>`; const els = [...st.querySelectorAll('#hspThem > g')]; let got = 0;
    frames(live, (dt, t) => them.forEach((q, i) => { if (q.got) return; q.px = clamp(q.x + Math.sin(t / 900 * q.s + q.a) * 13, -28, 128); q.py = clamp(q.y + Math.cos(t / 700 * q.s + q.a * 2) * 10, -18, 104); els[i].setAttribute('transform', `translate(${q.px.toFixed(1)} ${q.py.toFixed(1)})`); }));
    strokes(st, (x, y) => {
      if (!live()) return; st.querySelector('#hspNet').setAttribute('transform', `translate(${x} ${y})`);
      them.forEach((q, i) => { if (q.got || q.px === undefined || Math.hypot(x - q.px, y - q.py) > 12) return; q.got = true; els[i].innerHTML = ''; burstAt(point(q.px, q.py), 'sparkle', 5); play('pop'); const slot = panel.querySelectorAll('.hsp-jarrow i')[got]; slot.innerHTML = `<svg viewBox="-9 -9 18 18">${runawayAt(a.catch, i)}</svg>`; got += 1; panel.querySelector('#hspN').textContent = got; });
      if (got >= N) done(1, c.say);
    });
  },
  // Hum the tune back to her. It grows by a note each time.
  tune({ a, st, panel, cow, done, live, ask, stage, inside }) {
    const PADS = [['#ffb3c7', 523], ['#ffe08a', 659], ['#a9d3f3', 784], ['#bfe8d6', 1047]]; const song = Array.from({ length: 5 }, () => rnd(4)); for (let i = 2; i < 5; i++) if (song[i] === song[i - 1] && song[i] === song[i - 2]) song[i] = (song[i] + 1) % 4;
    let len = 3; let at = 0; let turn = false; let score = 1; st.innerHTML = stage(cow(), { front: inside('<g id="hspNote"></g>') });
    panel.innerHTML = `<div class="hsp-pads">${PADS.map(([c], i) => `<button data-n="${i}" style="background:${c}" aria-label="Note ${i + 1}">Moo</button>`).join('')}</div><p class="hsp-small" id="hspPn"></p>`; const pads = [...panel.querySelectorAll('[data-n]')]; const word = (t) => { panel.querySelector('#hspPn').textContent = t; };
    const sing = (n) => { note(PADS[n][1] / 2, 0.32); const b = pads[n]; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 300); st.querySelector('#hspNote').innerHTML = `<g class="hsp-popout"><g transform="translate(${70 + n * 6} ${50 - n * 8})">${runawayAt('notes', n)}</g></g>`; const body = st.querySelector('.hsp-cow'); body.classList.remove('hsp-wig'); void body.getBoundingClientRect(); body.classList.add('hsp-wig'); };
    const show = () => { turn = false; at = 0; ask(a.tune || 'Listen to the tune, then tap the notes back in the same order.'); word('Listen…'); panel.querySelector('.hsp-pads').classList.add('wait'); song.slice(0, len).forEach((n, i) => setTimeout(() => live() && sing(n), 600 + i * 520)); setTimeout(() => { if (!live()) return; turn = true; panel.querySelector('.hsp-pads').classList.remove('wait'); word(`Your turn! ${len} notes`); }, 700 + len * 520); };
    panel.onpointerdown = (e) => {
      const b = e.target.closest('[data-n]'); if (!b || !turn || !live()) return; const n = +b.dataset.n; sing(n);
      if (n !== song[at]) { score = Math.max(0.4, score - 0.25); turn = false; word('Oops! Listen once more.'); setTimeout(() => live() && show(), 900); return; }
      at += 1; if (at < len) { word(`${len - at} to go`); return; } turn = false; play('chime'); len += 1; if (len > 5) setTimeout(() => done(score, 'Mooooo! Beautiful!'), 350); else { word('Lovely! One more note…'); setTimeout(() => live() && show(), 900); }
    }; show();
  },
  // The eye chart gets smaller and smaller, and she needs a little help.
  chart({ st, panel, cow, done, live, stage }) {
    const KINDS = ['heart', 'star', 'moon', 'flower', 'apple', 'fish']; const list = shuffle(KINDS).slice(0, 4); let i = 0; let score = 1;
    const show = () => {
      const k = list[i]; st.innerHTML = `${stage(cow())}<div class="hsp-chart"><svg viewBox="0 0 100 100"><g style="filter:grayscale(1) blur(${[3, 3, 2.8, 2.6][i]}px)"><svg x="${50 - [38, 30, 24, 19][i]}" y="${50 - [38, 30, 24, 19][i]}" width="${[76, 60, 48, 38][i]}" height="${[76, 60, 48, 38][i]}" viewBox="0 0 48 48">${chartSVG(k, true)}</svg></g></svg><b>Row ${i + 1} of 4</b></div>`;
      const opts = shuffle([k, ...shuffle(KINDS.filter((x) => x !== k)).slice(0, 3)]); panel.innerHTML = `<div class="hsp-picks four">${opts.map((x) => `<button data-o="${x}">${chartSVG(x)}<b>${x[0].toUpperCase() + x.slice(1)}</b></button>`).join('')}</div>`;
    };
    panel.onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b || !live() || b.classList.contains('no')) return; if (b.dataset.o !== list[i]) { b.classList.add('no'); score = Math.max(0.4, score - 0.2); play('moo'); toast('"Hmm… I don\'t think so."', 1200); return; } play('chime'); i += 1; if (i < 4) show(); else done(score, 'So that is what that was!'); }; show();
  },
  // Keep a finger on the firefly while her eyes follow it.
  follow({ st, panel, cow, done, live, stage, inside, strokes, meter, fill }) {
    st.innerHTML = stage(cow(), { front: inside(`<path d="M50 38 C70 4 124 14 118 40 S70 72 50 38 S-24 14 -18 40 S30 72 50 38" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="2 6" stroke-linecap="round"/><g id="hspBug"><circle r="15" fill="#fff3a0" opacity=".55"/><circle id="hspHalo" r="12" fill="none" stroke="#f2a93c" stroke-width="2.4" stroke-dasharray="5 4"/><path d="M-1 -2 C-10 -12 -12 1 -1 0 M1 -2 C10 -12 12 1 1 0" fill="#e4f6ff" stroke="${O}" stroke-width="1.2"/><ellipse rx="3.6" ry="5.4" fill="#ffd36e" stroke="${O}" stroke-width="1.5"/><circle cy="-6" r="2.8" fill="${O}"/></g>`) });
    panel.innerHTML = meter('Eyes following'); fill(0); const path = st.querySelector('.hsp-front path'); const L = path.getTotalLength(); const bug = st.querySelector('#hspBug'); const head = st.querySelector('.hsp-cow'); let far = 0; let ok = 0; let lost = 0; let f = null;
    strokes(st, (x, y) => { f = [x, y]; }, () => { f = null; });
    frames(live, (dt) => { const q = path.getPointAtLength(far % L); const near = !!f && Math.hypot(f[0] - q.x, f[1] - q.y) < 17; if (near) { ok += dt; far += dt * 0.042; } else if (ok) lost += dt; bug.setAttribute('transform', `translate(${q.x} ${q.y})`); st.querySelector('#hspHalo').setAttribute('stroke', near ? '#6cc48b' : '#f2a93c'); head.style.transform = `rotate(${((q.x - 50) * 0.06).toFixed(2)}deg)`; fill(ok / 7000); if (ok >= 7000) done(lost < 2500 ? 1 : lost < 6000 ? 0.75 : 0.5, 'Eyes all in order!'); });
  },
  // A little puzzle on the X-ray: tap to turn a piece, drag it to its place.
  set({ st, panel, done, live, svgPoint, meter, fill }) {
    const bits = BONES.map((b) => ({ ...b, px: b.at[0], py: b.at[1], in: false }));
    st.innerHTML = `<svg class="hsp-scene" viewBox="16 4 168 160" preserveAspectRatio="xMidYMid meet"><rect x="-300" y="-200" width="800" height="600" fill="#2f3a66"/><path d="${Array.from({ length: 24 }, (_, i) => `M-300 ${-100 + i * 16} H500 M${-100 + i * 16} -200 V400`).join(' ')}" stroke="#3d4a7e" stroke-width="1"/><path d="M78 -60 V108 Q66 116 64 152 Q100 164 136 152 Q134 116 122 108 V-60Z" fill="#54639c" opacity=".55"/>
      <g fill="none" stroke="#9fb8dc" stroke-width="1.6" stroke-dasharray="4 3">${BONES.map((b) => boneAt(b.k, b.x, b.y, 0, true)).join('')}</g><g id="hspBones"></g></svg>`; panel.innerHTML = `${meter('Bone lined up')}<p class="hsp-small">Tap a piece to turn it. Drag it to its outline.</p>`;
    const draw = () => { st.querySelector('#hspBones').innerHTML = bits.map((b) => `<g class="${b.in ? '' : 'hsp-bone'}">${boneAt(b.k, b.px, b.py, b.r * 90)}</g>`).join(''); fill(bits.filter((b) => b.in).length / bits.length); }; let h = null; let from = null; let moved = 0; let id = null;
    const fits = (b) => { if (b.r % 4 || Math.hypot(b.px - b.x, b.py - b.y) > 11) return; b.px = b.x; b.py = b.y; b.in = true; play('chime'); };
    st.onpointerdown = (e) => { if (id !== null || !live()) return; const [x, y] = svgPoint(e); let best = 24; h = null; bits.forEach((b) => { const d = Math.hypot(x - b.px, y - b.py); if (!b.in && d < best) { best = d; h = b; } }); if (!h) return; id = e.pointerId; try { st.setPointerCapture(id); } catch { /* fine without */ } from = [x - h.px, y - h.py, x, y]; moved = 0; };
    st.onpointermove = (e) => { if (e.pointerId !== id || !h) return; const [x, y] = svgPoint(e); moved = Math.max(moved, Math.hypot(x - from[2], y - from[3])); if (moved > 4) { h.px = clamp(x - from[0], 26, 174); h.py = clamp(y - from[1], 14, 154); draw(); } };
    st.onpointerup = st.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; if (!h || !live()) return; if (moved <= 4) { h.r = (h.r + 1) % 4; play('tap'); } fits(h); if (!h.in && h.r % 4 && Math.hypot(h.px - h.x, h.py - h.y) < 11) toast('Right place! Tap it to turn it round.', 1400); h = null; draw(); if (bits.every((b) => b.in)) done(1, 'Click! All lined up.'); }; draw();
  },
  // Slide the stethoscope about: the closer it is, the louder it gets. Hold still to be sure.
  find({ a, st, panel, cow, done, live, stage, inside, strokes, meter, fill, point }) {
    const [gx, gy] = [36 + rnd(29), 78 + rnd(17)]; let f = null; let sure = 0; let beat = 0; const loud = { flies: 'Flutter', calf: 'Heartbeat' }[a.id] || 'Squeak';
    st.innerHTML = stage(cow(), { front: inside(`<g id="hspSt" transform="translate(88 40)"><path d="M0 0 Q24 -20 30 -80" fill="none" stroke="${O}" stroke-width="6"/><path d="M0 0 Q24 -20 30 -80" fill="none" stroke="#a9a0f0" stroke-width="3"/><g id="hspWaves" fill="none" stroke="#ff7d9c" stroke-width="2"></g><circle r="8.5" fill="#e9eef5" stroke="${O}" stroke-width="2.2"/><circle r="4" fill="#ff9fb8" stroke="${O}" stroke-width="1.4"/></g>`) });
    panel.innerHTML = `${meter(`${loud} loudness`)}<p class="hsp-small" id="hspPn">Slide the stethoscope over her tummy</p>`; fill(0);
    strokes(st, (x, y) => { f = [x, y]; st.querySelector('#hspSt').setAttribute('transform', `translate(${x} ${y})`); }, () => { f = null; });
    frames(live, (dt) => {
      const d = f ? Math.hypot(f[0] - gx, f[1] - gy) : 99; const l = clamp(1 - (d - 5) / 45, 0, 1); fill(l); st.querySelector('#hspWaves').innerHTML = [0.3, 0.6, 0.85].map((m, i) => (l > m ? `<circle r="${13 + i * 5}" opacity="${0.9 - i * 0.2}"/>` : '')).join(''); beat -= dt; if (f && beat <= 0) { note(300 + l * 700, 0.07, 0.02 + l * 0.05); beat = 620 - l * 470; }
      sure = d < 7.5 ? sure + dt : 0; panel.querySelector('#hspPn').textContent = sure ? 'There! Hold still…' : l > 0.7 ? 'So close!' : l > 0.35 ? 'Getting louder…' : 'Slide the stethoscope over her tummy';
      if (sure > 800) { burstAt(point(gx, gy), 'star', 8); done(1, 'Found it!'); }
    });
  },
  // Try the tools again: everything should be back to normal.
  recheck({ a, st, panel, cow, done, live, stage, inside }) {
    const list = Object.keys(a.find).length ? Object.keys(a.find) : ['temp', 'steth']; let i = 0; let busy = false; const tick = () => { panel.innerHTML = `<div class="hsp-check">${list.map((t, n) => `<span class="${n < i ? 'ok' : ''}">${toolSVG(t)}<b>${n < i ? `${FINDS[t].ok} ✓` : toolOf(t).name}</b></span>`).join('')}</div>`; };
    const ring = () => { const [x, y] = toolOf(list[i]).at; st.innerHTML = stage(cow('happy'), { front: inside(`<g data-hit="1" class="hsp-ring"><circle cx="${x}" cy="${y}" r="17" fill="transparent"/><circle cx="${x}" cy="${y}" r="11" fill="#fff6a8" fill-opacity=".5" stroke="#f2a93c" stroke-width="2.6" stroke-dasharray="5 4"/></g><svg x="${x - 10}" y="${y - 10}" width="20" height="20" viewBox="0 0 48 48" pointer-events="none">${toolSVG(list[i]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`) }); tick(); };
    st.onclick = (e) => {
      if (busy || !live() || !e.target.closest('[data-hit]')) return; busy = true; const t = list[i]; const el = document.createElement('div'); el.className = `hsp-window ${t === 'lens' ? 'round' : ''}`; el.innerHTML = `${findSVG(t, 'ok')}<b>${FINDS[t].ok}</b>`; st.appendChild(el); play('chime');
      setTimeout(() => { if (!live()) return; el.remove(); busy = false; i += 1; if (i < list.length) ring(); else { tick(); st.querySelector('.hsp-front').innerHTML = ''; done(1, 'All better!'); } }, 1100);
    }; ring();
  },
  // A few good tugs, and off it comes: a bucket, or a very wobbly tooth.
  pull({ a, st, panel, cow, done, live, stage, inside, strokes, meter, fill }) {
    const big = a.id === 'bucket'; const N = 5; let n = 0; let up = 0; let got = false;
    const tooth = (d) => `<path d="M34 73 Q50 90 66 73Z" fill="#8a3d52" stroke="${O}" stroke-width="2"/><g transform="translate(50 ${76 + d}) rotate(${d})"><path d="M-7 -4 h14 v11 q-7 6 -14 0Z" fill="#fffbe6" stroke="${O}" stroke-width="1.8"/><path d="M-3 1 h.1 M3 1 h.1" stroke="${O}" stroke-width="2" stroke-linecap="round"/></g>`;
    st.innerHTML = stage(cow(), { front: inside('<g id="hspPull"></g>') }); panel.innerHTML = meter(big ? 'Nearly off' : 'Nearly out'); fill(0); const body = st.querySelector('.hsp-cow');
    const draw = () => { st.querySelector('#hspPull').innerHTML = big ? BUCKET(n * 2 + up * 0.5) : tooth(n + up * 0.4); body.style.transform = big ? `scaleY(${1 + up * 0.0016})` : `rotate(${(up * 0.12).toFixed(1)}deg)`; }; draw(); let x0 = 0; let y0 = 0;
    strokes(st, (x, y, dx, dy, down) => {
      if (!live() || got) return; if (down) { x0 = x; y0 = y; return; } up = clamp(big ? y0 - y : Math.hypot(x - x0, y - y0), 0, 34);
      if (up > 28) { n += 1; up = 0; x0 = x; y0 = y; fill(n / N); play('pop'); if (n >= N) { got = true; body.style.transform = ''; st.querySelector('#hspPull').innerHTML = `<g class="hsp-off">${big ? BUCKET(30) : tooth(8)}</g>`; play('yay'); done(1, big ? 'POP! Daylight!' : 'Out it comes! Look!'); return; } } draw();
    }, () => { up = 0; if (!got && live()) draw(); });
  },
  // Close up: brush every tooth, top and bottom.
  teeth({ p, st, panel, done, live, strokes, meter, fill, cowCols }) {
    const T = [...[-52, -26, 0, 26, 52].map((x) => ({ x: 100 + x, y: 62 + Math.abs(x) * 0.06, h: 30 })), ...[-39, -13, 13, 39].map((x) => ({ x: 100 + x, y: 112 - Math.abs(x) * 0.12, h: 26 }))].map((t) => ({ ...t, left: 1 })); const [base, spot] = cowCols(p);
    st.innerHTML = `<svg class="hsp-scene" viewBox="16 4 168 160" preserveAspectRatio="xMidYMid meet"><rect x="-300" y="-200" width="800" height="600" fill="${base}"/><path d="M-60 -90 H52 Q66 -40 30 -24 Q8 -14 -60 -30Z M260 176 Q190 150 160 178 Q146 200 160 260 H260Z" fill="${spot}" stroke="${O}" stroke-width="2"/><ellipse cx="100" cy="6" rx="66" ry="30" fill="#ffd0dc" stroke="${O}" stroke-width="3"/><ellipse cx="76" cy="8" rx="8" ry="11" fill="#e0709a"/><ellipse cx="124" cy="8" rx="8" ry="11" fill="#e0709a"/>
      <path d="M26 54 Q100 34 174 54 Q178 150 100 154 Q22 150 26 54Z" fill="#8a3d52" stroke="${O}" stroke-width="3.4"/><ellipse cx="100" cy="138" rx="42" ry="14" fill="#ff9fb8"/><g>${T.map((t, i) => `<g data-tooth="${i}"><rect x="${t.x - 12}" y="${t.y - 15}" width="24" height="${t.h}" rx="8" fill="#fff" stroke="${O}" stroke-width="2.2"/><g class="goo"><path d="M${t.x - 9} ${t.y - 9} q9 -6 18 0 v8 q-5 6 -9 0 q-4 7 -9 1Z" fill="#ffe08a"/><circle cx="${t.x + 4}" cy="${t.y + 7}" r="3" fill="#ffd36e"/></g></g>`).join('')}</g>
      <g id="hspFoam"></g><g id="hspBrush" transform="translate(150 130)"><path d="M6 4 L48 44" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M6 4 L48 44" stroke="#8fd3c0" stroke-width="6.6" stroke-linecap="round"/><g transform="rotate(44)"><rect x="-15" y="-6" width="28" height="9" rx="3" fill="#8fd3c0" stroke="${O}" stroke-width="2"/><path d="M-12 -6 v-8 M-6 -6 v-8 M0 -6 v-8 M6 -6 v-8" stroke="#fff" stroke-width="4"/><path d="M-14 -7 v-8 h23 v8" fill="none" stroke="${O}" stroke-width="1.5"/></g></g></svg>`;
    panel.innerHTML = meter('Sparkly teeth'); fill(0); const sc = st.querySelector('.hsp-scene'); let foam = 0;
    strokes(st, (cx, cy, dx, dy) => {
      if (!live()) return; const x = cx + 50; const y = cy + 30; st.querySelector('#hspBrush').setAttribute('transform', `translate(${x} ${y})`); const go = Math.hypot(dx, dy); if (!go) return;
      T.forEach((t, i) => { if (t.left <= 0 || Math.abs(x - t.x) > 17 || Math.abs(y - t.y) > 21) return; t.left = Math.max(0, t.left - go * 0.026); const el = st.querySelector(`[data-tooth="${i}"]`); el.querySelector('.goo').style.opacity = t.left; if (!t.left) { play('pop'); el.insertAdjacentHTML('beforeend', star(t.x + 5, t.y - 7, 5, '#ffd36e', 1)); } });
      if ((foam += go) > 12) { foam = 0; const f = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); f.setAttribute('cx', x + rnd(16) - 8); f.setAttribute('cy', y + rnd(16) - 8); f.setAttribute('r', 3 + rnd(4)); f.setAttribute('class', 'hsp-foam'); sc.querySelector('#hspFoam').appendChild(f); setTimeout(() => f.remove(), 900); }
      const n = T.reduce((q, t) => q + t.left, 0) / T.length; fill(1 - n); if (n <= 0) done(1, 'What a smile!');
    });
  },
  // The dropper slides from side to side. Four drops, two for each eye.
  drops({ st, panel, cow, done, live, stage, inside }) {
    const N = 4; const got = [0, 0]; const scores = []; let x = 50; let t0 = 0; let fall = null;
    st.innerHTML = stage(cow(), { front: inside(`<g id="hspEyes"></g><g id="hspDrop" opacity="0"><path d="M0 -6 q-6 8 0 11 q6 -3 0 -11Z" fill="#9fd8f0" stroke="${O}" stroke-width="1.3"/></g><g id="hspPip"><path d="M-6 -30 q0 -10 6 -10 q6 0 6 10 v4 h-12Z" fill="#ff7d9c" stroke="${O}" stroke-width="1.8"/><path d="M-4 -26 h8 v16 l-4 9 l-4 -9Z" fill="#dff4ff" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-3 -17 h6 v7 l-3 7 l-3 -7Z" fill="#9fd8f0"/></g>`) });
    panel.innerHTML = `<button class="pill go hsp-big" id="hspNow">Drop!</button><div class="hsp-dots">${'<i></i>'.repeat(N)}</div>`;
    const eyes = () => { st.querySelector('#hspEyes').innerHTML = [35, 65].map((ex, i) => (got[i] < 2 ? `<circle cx="${ex}" cy="53" r="13" fill="none" stroke="#f2a93c" stroke-width="2" stroke-dasharray="4 4"/>` : star(ex + 9, 43, 4.4))).join(''); }; eyes();
    frames(live, (dt) => { if (fall) { fall.y += dt * 0.11; st.querySelector('#hspDrop').setAttribute('transform', `translate(${fall.x} ${fall.y})`); if (fall.y >= 50) { st.querySelector('#hspDrop').setAttribute('opacity', 0); land(); } return; } t0 += dt; x = 50 + Math.sin(t0 / 850) * 36; st.querySelector('#hspPip').setAttribute('transform', `translate(${x.toFixed(1)} 22)`); });
    const land = () => { const i = fall.x < 50 ? 0 : 1; const off = Math.abs(fall.x - (i ? 65 : 35)); fall = null; if (off > 13 || got[i] >= 2) { play('tap'); toast(off > 13 ? 'Drip! Missed. She giggles.' : 'That eye has had its two drops.', 1200); scores.push(0.4); return; } got[i] += 1; const sc = off < 7 ? 1 : 0.8; scores.push(sc); panel.querySelectorAll('.hsp-dots i')[got[0] + got[1] - 1].className = sc === 1 ? 'a' : 'b'; play('chime'); eyes(); if (got[0] + got[1] === N) done(scores.reduce((q, v) => q + v, 0) / scores.length > 0.9 ? 1 : 0.7, 'Blink, blink. Lovely!'); };
    panel.querySelector('#hspNow').onpointerdown = (e) => { e.preventDefault(); if (fall || !live()) return; fall = { x, y: 24 }; st.querySelector('#hspDrop').setAttribute('opacity', 1); play('tap'); };
  },
  // A new calf! Tap the blanket until she peeps out, then choose her name.
  bundle({ p, st, panel, done, live, cow, stage, calfPic, ask, svgPoint }) {
    let n = 0; const names = shuffle(CALF_NAMES).slice(0, 4); st.innerHTML = stage(cow('happy'), { front: `<g id="hspWrap" transform="translate(100 124)">${blanketSVG()}</g>` });
    panel.innerHTML = '<div class="hsp-dots"><i></i><i></i><i></i><i></i></div><p class="hsp-small">Tap the blanket</p>'; const w = st.querySelector('#hspWrap');
    st.onclick = (e) => {
      if (!live() || n >= 4) return; const [x, y] = svgPoint(e); if (Math.hypot(x - 100, y - 124) > 42) return; panel.querySelectorAll('.hsp-dots i')[n].className = 'a'; n += 1; play('pat'); w.innerHTML = `<g class="hsp-wig">${n >= 2 ? `<g transform="translate(0 ${-10 - n * 4})">${calfPic(p.cow, -20, -30, 40)}</g>` : ''}${blanketSVG()}</g>`; if (n < 4) return;
      play('yay'); burstAt(st, 'heart', 14); w.innerHTML = `<g class="hsp-popout2">${calfPic(p.cow, -29, -46, 58)}</g>`; ask('A brand new calf! What shall we call this little one?');
      panel.innerHTML = `<div class="hsp-names">${names.map((k) => `<button data-c="${k}">${k}</button>`).join('')}</div>`;
      panel.onclick = (ev) => { const b = ev.target.closest('[data-c]'); if (!b || !live()) return; p.calf = b.dataset.c; done(1, `Hello, ${p.calf}!`); };
    };
  },
  // Hold to feed, but let go when a burp is coming and pat it out.
  bottle({ p, st, panel, done, live, stage, calfPic, meter, fill }) {
    let on = false; let ml = 0; let slip = 0; let burp = 0; let pats = 0; const at = [0.28, 0.62]; let grace = 0;
    st.innerHTML = stage('', { front: `<g id="hspCalf">${calfPic(p.cow, 56, 46, 84)}</g><g id="hspBottle" transform="translate(150 96)"></g><g id="hspOh"></g>` });
    panel.innerHTML = `${meter(`${p.calf || 'Baby'}'s bottle`)}<button class="pill go hsp-big" id="hspFeed">Hold to feed</button>`; fill(0); const b = panel.querySelector('#hspFeed'); const calf = st.querySelector('#hspCalf');
    const bottle = (u, near) => { st.querySelector('#hspBottle').setAttribute('transform', near ? 'translate(118 104) rotate(-62)' : 'translate(156 104) rotate(-24)'); st.querySelector('#hspBottle').innerHTML = `<path d="M-5 -18 q0 -9 5 -9 q5 0 5 9Z" fill="#ffc98a" stroke="${O}" stroke-width="2"/><rect x="-9" y="-19" width="18" height="6" rx="2.4" fill="#ff9fb8" stroke="${O}" stroke-width="2"/><rect x="-10" y="-13" width="20" height="36" rx="7" fill="#eef9ff" stroke="${O}" stroke-width="2.2"/><rect x="-7.4" y="${-8 + u * 28}" width="14.8" height="${Math.max(0, 28 - u * 28)}" rx="4" fill="#fff" stroke="#d9c7bb" stroke-width="1"/>${heart(0, 8, 8, '#ff7d9c')}`; }; bottle(0, false);
    b.onpointerdown = (e) => { e.preventDefault(); if (!live()) return; if (burp) { pats += 1; play('pat'); calf.classList.remove('hsp-wig'); void calf.getBoundingClientRect(); calf.classList.add('hsp-wig'); if (pats >= 3) { burp = 0; pats = 0; at.shift(); play('pop'); toast('"Burp!" Excuse me.', 1100); st.querySelector('#hspOh').innerHTML = ''; b.textContent = 'Hold to feed'; b.classList.remove('inzone'); } return; } on = true; try { b.setPointerCapture(e.pointerId); } catch { /* fine without */ } };
    b.onpointerup = b.onpointercancel = () => { on = false; }; b.oncontextmenu = (e) => e.preventDefault();
    frames(live, (dt) => {
      if (burp) { grace += dt; if (on && grace > 900) slip += dt; } else if (on) { ml += dt / 6500; if (at.length && ml >= at[0]) { burp = 1; grace = 0; pats = 0; st.querySelector('#hspOh').innerHTML = `<g class="hsp-ring"><circle cx="134" cy="44" r="13" fill="#fff" stroke="${O}" stroke-width="2.4"/><path d="M134 37 v9 M134 51 v.1" stroke="#e0475a" stroke-width="4" stroke-linecap="round"/></g>`; b.textContent = 'Let go, then tap to pat'; b.classList.add('inzone'); } }
      bottle(ml, on && !burp); fill(ml); if (ml >= 1) done(slip < 600 ? 1 : 0.75, 'All full and sleepy.');
    });
  },
  // From the ambulance to the exam room: steer the trolley round the things in the hallway.
  trolley({ p, st, panel, done, live, smallCow, strokes, meter, fill }) {
    const X = [58, 100, 142]; let lane = 1; let x = 100; let far = 0; let bumps = 0; let hearts = 0; let soft = 0; const LONG = 15; // rows of things to pass
    const rows = Array.from({ length: LONG }, (_, i) => { const l = shuffle([0, 1, 2]); return { y: 260 + i * 74, bad: i % 4 === 3 ? [l[0], l[1]] : [l[0]], good: l[2], k: rnd(4), hit: false, got: false }; }); const END = 260 + LONG * 74;
    const thing = (k) => [`<path d="M-11 -4 H11 L8 14 H-8Z" fill="#ffb48a" stroke="${O}" stroke-width="2"/><circle cx="-6" cy="-10" r="8" fill="#8fcf98" stroke="${O}" stroke-width="1.8"/><circle cx="7" cy="-11" r="9" fill="#a5dcae" stroke="${O}" stroke-width="1.8"/>`, `<path d="M-12 -6 H12 L9 13 H-9Z" fill="#8fc9f0" stroke="${O}" stroke-width="2"/><ellipse cy="-6" rx="12" ry="4" fill="#dff4ff" stroke="${O}" stroke-width="1.8"/><path d="M4 -6 L16 -26" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`, `<ellipse cy="4" rx="13" ry="9" fill="#ffe08a" stroke="${O}" stroke-width="2"/><circle cx="8" cy="-7" r="7.6" fill="#ffe08a" stroke="${O}" stroke-width="2"/><path d="M15 -7 l7 2 l-7 3Z" fill="#ff9a5e" stroke="${O}" stroke-width="1.4"/><circle cx="9" cy="-9" r="1.4" fill="${O}"/>`, `<rect x="-13" y="-12" width="26" height="24" rx="3" fill="#e3b47c" stroke="${O}" stroke-width="2"/><path d="M-13 -3 H13 M0 -12 V-3" stroke="${O}" stroke-width="1.6"/>`][k];
    st.innerHTML = `<svg class="hsp-scene" viewBox="16 4 168 160" preserveAspectRatio="xMidYMid meet"><rect x="-300" y="-300" width="800" height="800" fill="#cdebdc"/><rect x="34" y="-300" width="132" height="800" fill="#fdf3e6" stroke="${O}" stroke-width="3"/><g id="hspTiles"></g><g id="hspRows"></g><g id="hspTrol"><rect x="-17" y="-25" width="34" height="52" rx="8" fill="#e9eef5" stroke="${O}" stroke-width="2.4"/><rect x="-14" y="-22" width="28" height="46" rx="6" fill="#fff"/>${smallCow(p.cow, -15, -29, 30)}<path d="M-14 -1 h28 v19 q0 6 -6 6 h-16 q-6 0 -6 -6Z" fill="#ff9fb8" stroke="${O}" stroke-width="1.8"/>${heart(0, 12, 10, '#fff')}</g></svg>`;
    panel.innerHTML = `${meter('To the exam room')}<div class="hsp-lr"><button class="pill" data-d="-1" aria-label="Left">◀ Left</button><button class="pill" data-d="1" aria-label="Right">Right ▶</button></div>`; fill(0); const go = (d) => { lane = clamp(lane + d, 0, 2); play('tap'); };
    panel.onpointerdown = (e) => { const b = e.target.closest('[data-d]'); if (b && live()) { e.preventDefault(); go(+b.dataset.d); } }; strokes(st, (cx) => { if (!live()) return; let best = 99; X.forEach((q, i) => { const d = Math.abs(cx + 50 - q); if (d < best) { best = d; lane = i; } }); });
    const TY = 118; const trol = st.querySelector('#hspTrol'); const rowsEl = st.querySelector('#hspRows'); const tiles = st.querySelector('#hspTiles');
    rowsEl.innerHTML = rows.map((r) => `<g>${r.bad.map((l, i) => `<g transform="translate(${X[l]} 0)">${thing((r.k + i) % 4)}</g>`).join('')}<g class="good" transform="translate(${X[r.good]} 0)">${heart(0, 0, 14, '#ff7d9c', O)}</g></g>`).join(''); const els = [...rowsEl.children];
    frames(live, (dt, t) => {
      soft = Math.max(0, soft - dt); far += dt * (soft ? 0.05 : 0.115); x += (X[lane] - x) * Math.min(1, dt / 70); trol.setAttribute('transform', `translate(${x.toFixed(1)} ${TY + Math.sin(t / 90) * 0.8}) rotate(${((X[lane] - x) * 0.35 + (soft ? Math.sin(t / 40) * 6 : 0)).toFixed(1)})`);
      tiles.innerHTML = Array.from({ length: 9 }, (_, i) => `<path d="M36 ${((far + i * 40) % 360) - 100} H164" stroke="#ecd9c0" stroke-width="2"/>`).join('');
      rows.forEach((r, i) => { const y = TY - r.y + far; els[i].setAttribute('transform', `translate(0 ${y.toFixed(1)})`); if (Math.abs(y - TY) < 27) { r.bad.forEach((l) => { if (!r.hit && Math.abs(x - X[l]) < 22) { r.hit = true; bumps += 1; soft = 700; play('moo'); } }); if (!r.got && Math.abs(x - X[r.good]) < 20) { r.got = true; hearts += 1; els[i].querySelector('.good').innerHTML = ''; play('pop'); } } });
      fill(far / END); if (far >= END) done(bumps <= 1 ? 1 : bumps <= 4 ? 0.75 : 0.5, bumps ? 'Made it! Phew.' : 'The smoothest ride ever!', { hearts });
    });
  },
};

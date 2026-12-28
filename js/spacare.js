// The hands-on treatments at the Clover spa, one function for each. Each gets the treatment room's helpers from
// spa.js (see treat() there) and calls done(score, what she says) when it is finished, where score runs from 0
// to 1. Nothing can go wrong for the guest: being hurried or wobbly only lowers the score.
// w is what has been done to her so far (her mask, bath, polish, hairdo...), which is saved with the guest.
import { burstAt, toast } from './ui.js?v=202612280637';
import { play, note } from './audio.js?v=202612280637';
import { HERBS, MASKS, BOMBS, BATHS, POLISH, POLISH_NAMES, GEMS, HAIR, HAT_NAMES, STREAKS } from './spadata.js?v=202612280637';
import { O, st, flower, star, clover, lotus, duck, flame, scene, onCow, FX, FY, FS, wrapTowel, headband, FACE_HOLES, slice, maskSVG, bombSVG, bombAt, cowBack, knotAt, stoneAt, bathTop, hoovesBig, toePath, POLISHED, TOES, TOE_Y, gemAt, gemSVG, polishSVG, hairSVG, hatSVG, herbSVG, herbAt } from './spaart.js?v=202612280637';

const rnd = (n) => Math.floor(Math.random() * n);
const shuffle = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const toCow = (x, y) => [(x - FX) / FS, (y - FY) / FS];
const toStage = (x, y) => [FX + x * FS, FY + y * FS];
const big = 'class="pill go hsp-big"';
const pads = (list, cls = '') => `<div class="spa-row ${cls}">${list}</div>`;

// ---------- painting something on, or wiping it off ----------
// Places to cover, in the cow's own box.
const inEl = (x, y, [cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const grid = (step, ok) => { const l = []; for (let y = 6; y < 108; y += step) for (let x = 6; x < 96; x += step) { const q = x + ((y / step) % 2 < 1 ? step / 2 : 0); if (ok(q, y)) l.push([q, y]); } return l; };
const EYES = [[35, 53, 9.5, 10.5], [65, 53, 9.5, 10.5]];
const FACE = grid(6.6, (x, y) => inEl(x, y, [50, 56, 30, 20]) && y > 38 && !EYES.some((e) => inEl(x, y, e)) && !inEl(x, y, [50, 67, 10, 7]));
const BODY = grid(8.4, (x, y) => (inEl(x, y, [50, 48, 33, 29]) || inEl(x, y, [50, 88, 21, 14])) && !EYES.some((e) => inEl(x, y, e)) && !inEl(x, y, [50, 67, 9, 6]));
const TOP = grid(7, (x, y) => inEl(x, y, [50, 34, 34, 20]) && y < 42);
let holes = 0;
// Blobs over the cells, with a darker edge. on: which are showing.
function blobs(cells, r, c, d, on = 1, cut = false) {
  holes += 1; const id = `spaCut${holes}`; const dots = (rr, fill, k) => `<g fill="${fill}" class="spa-blobs" data-k="${k}">${cells.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr + (i % 3) * 0.5}" opacity="${on}"/>`).join('')}</g>`;
  return `${cut ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="150"><rect x="-20" y="-20" width="140" height="150" fill="#fff"/><path d="${FACE_HOLES}" fill="#000"/></mask>` : ''}<g ${cut ? `mask="url(#${id})"` : ''}>${dots(r + 1.3, d, 0)}${dots(r, c, 1)}</g>`;
}
// Follow a finger until every cell is covered (add) or clear.
function cover({ cells, r, add, bar, tool, onHit = () => {}, onEnd, need = 0.94, conv = toCow }, { st: el, panel, strokes, meter, fill, live, frontOf }) {
  const left = cells.map(() => 1); let n = cells.length; const all = n; const rings = [...el.querySelectorAll('.spa-blobs')].map((g) => [...g.children]);
  panel.insertAdjacentHTML('beforeend', meter(bar)); fill(0); frontOf().insertAdjacentHTML('beforeend', `<g id="spaTool" pointer-events="none" transform="translate(158 214)">${tool}</g>`); let over = false; let tick = 0;
  strokes((x, y) => {
    if (over || !live()) return; el.querySelector('#spaTool').setAttribute('transform', `translate(${x} ${y})`); const [cx, cy] = conv(x, y); let hit = 0;
    cells.forEach(([a, b], i) => { if (!left[i] || Math.hypot(cx - a, cy - b) > r) return; left[i] = 0; n -= 1; hit += 1; rings.forEach((g) => g[i].setAttribute('opacity', add ? 1 : 0)); });
    if (!hit) return; onHit(x, y); tick += hit; if (tick > 7) { tick = 0; play(add ? 'page' : 'pop'); } fill((1 - n / all) / need);
    if (1 - n / all >= need) { over = true; rings.forEach((g) => g.forEach((c) => c.setAttribute('opacity', add ? 1 : 0))); onEnd(); }
  });
}
const TOOL = {
  brush: (c) => `<path d="M4 -4 L34 -38" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M6 -6 L34 -38" stroke="#e3b47c" stroke-width="5.5" stroke-linecap="round"/><path d="M-11 9 Q-12 -4 0 -9 L8 -1 Q4 12 -11 9Z" fill="${c}" ${st(2)}/>`,
  towel: `<path d="M-19 -12 Q0 -19 19 -12 L17 13 Q0 19 -17 13Z" fill="#fff" ${st(2.2)}/><path d="M-18 4 Q0 10 18 4" fill="none" stroke="#ffb3cf" stroke-width="4"/>`,
  sponge: `<rect x="-18" y="-12" width="36" height="24" rx="10" fill="#ffd95e" ${st(2.2)}/><circle cx="-8" cy="-3" r="2.6" fill="#eab13c"/><circle cx="5" cy="4" r="3" fill="#eab13c"/><circle cx="8" cy="-5" r="2" fill="#eab13c"/>`,
  mud: `<path d="M4 -4 L34 -38" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M6 -6 L34 -38" stroke="#e3b47c" stroke-width="5.5" stroke-linecap="round"/><path d="M-16 -4 Q-14 -13 2 -12 Q13 -8 10 2 Q2 13 -9 11 Q-17 7 -16 -4Z" fill="#8d6248" ${st(2.2)}/>`,
  shower: `<path d="M6 -14 L34 -44" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M6 -14 L34 -44" stroke="#cfe0ec" stroke-width="6.5" stroke-linecap="round"/><path d="M-15 -8 L9 -24 L17 -10 Q4 4 -9 4Z" fill="#e4eef5" ${st(2.2)}/><g stroke="#7fc8ec" stroke-width="3" stroke-linecap="round" class="spa-spray"><path d="M-12 7 l-4 12 M-3 7 l-2 14 M6 3 l1 13"/></g>`,
};
const washed = (w) => (w.on === 'mud' ? ['#a87a5c', '#7d5741'] : w.on === 'foam' ? ['#ffffff', '#cfe6f2'] : ['#c9ecfa', '#8fcbe6']);

export const CARE = {
  // ---------- facials ----------
  mask(k) {
    const { st: el, panel, w, cow, set, live, done, ask } = k; w.mask = w.mask || '';
    const start = () => {
      const m = MASKS[w.mask]; ask('Brush it on all over. Mind her eyes!'); panel.innerHTML = ''; set(cow('sleepy', headband() + blobs(FACE, 6, m.c, m.d, 0, true)));
      cover({ cells: FACE, r: 9, add: true, bar: 'Mask on', tool: TOOL.brush(m.c), onEnd: () => done(1, 'Ooh, that tickles!') }, k);
    };
    set(cow('sleepy', headband())); panel.innerHTML = `<div class="hsp-picks four">${Object.entries(MASKS).map(([id, m]) => `<button data-m="${id}">${maskSVG(id)}<b>${m.name}</b></button>`).join('')}</div>`;
    panel.onclick = (e) => { const b = e.target.closest('[data-m]'); if (!b || !live()) return; panel.onclick = null; w.mask = b.dataset.m; play('pop'); start(); };
  },
  cuc(k) {
    const { st: el, panel, w, cow, set, frontOf, strokes, live, done, point } = k; const m = MASKS[w.mask] || MASKS.clay; const eyes = [toStage(35, 53), toStage(65, 53)]; const put = [null, null]; const sc = []; let held = null;
    set(cow('sleepy', headband() + blobs(FACE, 6, m.c, m.d, 1, true)), `<g transform="translate(100 226)"><path d="M-46 -10 H46 Q42 16 0 16 Q-42 16 -46 -10Z" fill="#fff" ${st(2.4)}/><ellipse cy="-10" rx="46" ry="9" fill="#e3f6ec" ${st(2.2)}/></g><g id="spaCuc"></g>`);
    panel.innerHTML = '<p class="hsp-small" id="spaPn">Two slices to go</p>'; const slices = [{ x: 78, y: 212 }, { x: 124, y: 212 }];
    const draw = () => { el.querySelector('#spaCuc').innerHTML = slices.map((s, i) => `<g class="${s.on ? 'hsp-drop2' : ''}">${slice(s.x, s.y, 20 + (held === i ? 2 : 0))}</g>`).join(''); };
    strokes((x, y, dx, dy, down) => {
      if (!live()) return; if (down) { held = slices.findIndex((s) => !s.on && Math.hypot(x - s.x, y - s.y) < 30); if (held < 0) held = null; draw(); return; } if (held === null) return; slices[held].x = x; slices[held].y = y; draw();
    }, () => {
      if (held === null || !live()) return; const s = slices[held]; const e = eyes.findIndex(([ex, ey], i) => !put[i] && Math.hypot(s.x - ex, s.y - ey) < 26);
      if (e < 0) { s.x = held ? 124 : 78; s.y = 212; held = null; draw(); play('tap'); return; }
      const off = Math.hypot(s.x - eyes[e][0], s.y - eyes[e][1]); put[e] = 1; s.on = 1; if (off < 9) [s.x, s.y] = eyes[e]; sc.push(off < 9 ? 1 : off < 16 ? 0.8 : 0.55); held = null; draw(); play('pat'); burstAt(point(...eyes[e]), 'sparkle', 6);
      if (sc.length < 2) { panel.querySelector('#spaPn').textContent = 'One more slice'; return; }
      panel.innerHTML = '<p class="hsp-small">Shhh… let it soak in.</p>'; frontOf().insertAdjacentHTML('beforeend', `<g class="hsp-zz" font-family="Cherry Bomb One, sans-serif" fill="#8a7bc0"><text x="160" y="80" font-size="24">z</text><text x="174" y="62" font-size="17">z</text></g>`);
      setTimeout(() => done((sc[0] + sc[1]) / 2, 'Cool and lovely…'), 1500);
    }); draw();
  },
  wipe(k) {
    const { panel, w, cow, set, done, point } = k; const m = MASKS[w.mask] || MASKS.clay; panel.innerHTML = ''; let n = 0;
    set(cow('happy', headband() + `<g class="hsp-tw">${[[24, 46], [76, 46], [30, 72], [71, 71]].map(([x, y]) => star(x, y, 3.4, '#fff3a8', 0.7)).join('')}</g>` + blobs(FACE, 6, m.c, m.d, 1, true)));
    cover({ cells: FACE, r: 9, add: false, bar: 'All clean', tool: TOOL.towel, onHit: (x, y) => { n += 1; if (n % 6 === 0) burstAt(point(x, y), 'sparkle', 3); }, onEnd: () => { w.glow = 1; done(1, 'Look at me shine!'); } }, k);
  },

  // ---------- baths ----------
  tub(k) {
    const { st: el, panel, w, moo, set, live, done, frames, ask, guest } = k; const kind = w.want || (w.want = guest.season === 'snowy' ? 'hot' : Object.keys(BATHS)[rnd(3)]); const { goal, say } = BATHS[kind]; ask(`"${say}"`);
    let hot = 0; let cold = 0; let tap = ''; let over = false; const cool = 0.05; const temp = () => (hot + cold ? (hot * 0.95 + cold * cool) / (hot + cold) : 0.5);
    set(bathTop(moo('normal'), '#c9edf8', 0.02), `<g transform="translate(176 58)"><path d="M0 40 V6 Q0 -8 -13 -8 Q-24 -8 -24 4 V10" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M0 40 V6 Q0 -8 -13 -8 Q-24 -8 -24 4 V10" fill="none" stroke="#ffd95e" stroke-width="7.5" stroke-linecap="round"/><path id="spaJet" d="M-24 18 V60" stroke="#8fd3ee" stroke-width="9" stroke-linecap="round" opacity="0"/></g>`);
    panel.innerHTML = `<div class="spa-temp"><span>Cool</span><div><i style="left:${(goal - 0.08) * 100}%;width:16%"></i><b id="spaT"></b></div><span>Hot</span></div>${k.meter('Bath full')}<div class="hsp-lr"><button class="pill spa-cold" data-tap="cold">Hold for cold</button><button class="pill spa-hot" data-tap="hot">Hold for hot</button></div>`; k.fill(0);
    panel.querySelectorAll('[data-tap]').forEach((b) => { b.onpointerdown = (e) => { e.preventDefault(); tap = b.dataset.tap; try { b.setPointerCapture(e.pointerId); } catch { /* fine without */ } b.classList.add('down'); }; b.onpointerup = b.onpointercancel = () => { b.classList.remove('down'); tap = ''; }; b.oncontextmenu = (e) => e.preventDefault(); });
    frames((dt) => {
      if (over) return; if (tap === 'hot') hot += dt; else if (tap === 'cold') cold += dt; const full = Math.min(1, (hot + cold) / 5600); const t = temp(); const jet = el.querySelector('#spaJet'); jet.setAttribute('opacity', tap ? 0.9 : 0); jet.setAttribute('stroke', tap === 'hot' ? '#ffb0a0' : '#8fd3ee');
      panel.querySelector('#spaT').style.left = `${t * 100}%`; panel.querySelector('#spaT').classList.toggle('ok', Math.abs(t - goal) <= 0.08); k.fill(full); const water = el.querySelector('#spaWater'); const s = 0.1 + Math.sqrt(full) * 0.9; water.setAttribute('transform', `translate(100 150) scale(${s.toFixed(3)}) translate(-100 -150)`); water.setAttribute('fill', t > 0.62 ? '#d6eef3' : t > 0.42 ? '#c9edf8' : '#b5e2f7');
      if (full >= 1) { over = true; tap = ''; jet.setAttribute('opacity', 0); const off = Math.abs(t - goal); done(off <= 0.08 ? 1 : off <= 0.16 ? 0.75 : 0.45, off <= 0.08 ? 'Exactly right. In I go!' : t > goal ? 'Ooh, a bit toasty!' : 'Brr! Refreshing!'); }
    });
  },
  bomb(k) {
    const { st: el, panel, w, moo, set, strokes, live, done, ask, meter, fill } = k; let far = 0; let go = false;
    set(bathTop(moo('normal'))); panel.innerHTML = `<div class="spa-five">${Object.entries(BOMBS).map(([id, b]) => `<button data-b="${id}">${bombSVG(id)}<b>${b.name}</b></button>`).join('')}</div>`;
    panel.onclick = (e) => {
      const b = e.target.closest('[data-b]'); if (!b || go || !live()) return; go = true; w.bomb = b.dataset.b; const q = BOMBS[w.bomb]; play('pop'); ask('Plop! Now swirl the water, round and round.'); panel.innerHTML = meter('Fizzing'); fill(0);
      const extra = { rose: (x, y, i) => `<path d="M0 -7 C7 -5 7 5 0 8 C-7 5 -7 -5 0 -7Z" transform="translate(${x} ${y}) rotate(${i * 50})" fill="#ff8fb1" ${st(1.2)}/>`, sea: (x, y) => star(x, y, 6, '#fff', 1), sun: (x, y) => flower(x, y, 8, '#fff', '#ffb93c', 1), moon: (x, y) => star(x, y, 5, '#fff3a8', 1), clover: (x, y) => clover(x, y, 14) }[w.bomb];
      el.querySelector('#spaIn').innerHTML = `<circle id="spaDye" cx="100" cy="150" r="14" fill="${q.c}"/><g id="spaSw" fill="none" stroke="${q.d}" stroke-width="5" stroke-linecap="round" opacity=".6"><path d="M100 150 q14 -12 22 4 q2 24 -24 24 q-32 -4 -28 -34 q10 -34 44 -26 q36 12 30 48"/></g><g id="spaBits" opacity="0">${[[56, 128], [144, 124], [62, 176], [146, 172], [100, 128], [88, 184], [120, 152]].map(([x, y], i) => extra(x, y, i)).join('')}</g><g id="spaB">${bombAt(w.bomb, 100, 150, 20)}</g>`;
      strokes((x, y, dx, dy) => {
        if (!live() || y < 86) return; far += Math.min(24, Math.hypot(dx, dy)); const u = Math.min(1, far / 900); fill(u); el.querySelector('#spaDye').setAttribute('r', 14 + u * 110); el.querySelector('#spaSw').setAttribute('transform', `rotate(${far * 0.6} 100 150)`); el.querySelector('#spaB').setAttribute('opacity', Math.max(0, 1 - u * 1.8)); el.querySelector('#spaBits').setAttribute('opacity', u);
        if (Math.random() < 0.05) { play('pop'); burstAt(k.point(x, y), 'sparkle', 3); } if (u >= 1) done(1, `Mmm, ${q.name.toLowerCase()}!`);
      });
    };
  },
  duck(k) {
    const { st: el, panel, w, moo, set, strokes, live, done, point } = k; const q = BOMBS[w.bomb] || BOMBS.sea; const cells = []; for (let y = 112; y < 192; y += 13) for (let x = 40; x < 166; x += 13) cells.push([x + ((y / 13) % 2 < 1 ? 6 : 0), y]); const ducks = shuffle([[56, 130], [144, 132], [60, 178], [100, 142], [146, 174], [100, 178]]).slice(0, 3).map(([x, y]) => ({ x, y, got: 0 })); let got = 0;
    set(bathTop(moo('happy'), q.c)); el.querySelector('#spaIn').innerHTML = `<g>${ducks.map((d, i) => `<g data-d="${i}">${duck(d.x, d.y, 27)}</g>`).join('')}</g><g id="spaFoam">${cells.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${11 + (i % 3) * 1.6}" fill="#fff" stroke="#cfe3ee" stroke-width="1.6"/>`).join('')}</g>`;
    panel.innerHTML = `<div class="hsp-jarrow">${'<i></i>'.repeat(3)}</div><p class="hsp-small">Ducks found: <b id="spaPn">0</b> of 3</p>`; const foam = [...el.querySelectorAll('#spaFoam circle')]; const clear = new Set();
    strokes((x, y) => {
      if (!live()) return; let hit = false; cells.forEach(([a, b], i) => { if (clear.has(i) || Math.hypot(x - a, y - b) > 15) return; clear.add(i); foam[i].style.transition = 'opacity .25s'; foam[i].setAttribute('opacity', 0); hit = true; }); if (hit && Math.random() < 0.3) play('pop');
      ducks.forEach((d) => { if (d.got || Math.hypot(x - d.x, y - d.y) > 22 || cells.some(([a, b], i) => !clear.has(i) && Math.hypot(a - d.x, b - d.y) < 9)) return; d.got = 1; const slot = panel.querySelectorAll('.hsp-jarrow i')[got]; slot.innerHTML = `<svg viewBox="0 0 30 30">${duck(14, 16, 26)}</svg>`; got += 1; panel.querySelector('#spaPn').textContent = got; note(880, 0.12); note(1175, 0.16); burstAt(point(d.x, d.y), 'star', 7); if (got === 3) done(1, 'Quack! All here!'); });
    });
  },
  foam(k) {
    const { panel, w, cow, set, done } = k; panel.innerHTML = ''; const cells = k.ritual.id === 'mane' ? TOP : BODY; w.on = 'foam'; w.cells = k.ritual.id === 'mane' ? 'top' : 'body';
    set(cow('happy', blobs(cells, cells === TOP ? 7 : 7.6, '#ffffff', '#cfe6f2', 0, true))); cover({ cells, r: 11, add: true, bar: 'Bubbly', tool: TOOL.sponge, onEnd: () => done(1, 'I have a bubble beard!') }, k);
  },
  mud(k) {
    const { panel, w, cow, set, done } = k; panel.innerHTML = ''; w.on = 'mud'; w.cells = 'body';
    set(cow('happy', blobs(BODY, 7.6, '#a87a5c', '#7d5741', 0, true))); cover({ cells: BODY, r: 11, add: true, bar: 'Muddy', tool: TOOL.mud, onEnd: () => done(1, 'Squelch! Wonderful!') }, k);
  },
  hose(k) {
    const { panel, w, cow, set, done } = k; panel.innerHTML = ''; const cells = w.cells === 'top' ? TOP : BODY; const [c, d] = washed(w); const was = w.on;
    if (!was) k.ask('Time for a cool splash! Rinse off every drop.');
    set(cow('happy', was ? blobs(cells, cells === TOP ? 7 : 7.6, c, d, 1, true) : blobs(cells, 2.2, c, d, 1, true))); cover({ cells, r: 11, add: false, bar: was === 'mud' ? 'Mud off' : 'Rinsed', tool: TOOL.shower, onEnd: () => { w.on = ''; done(1, was === 'mud' ? 'So soft underneath!' : 'Fresh as a daisy!'); } }, k);
  },

  // ---------- hooves ----------
  file(k) {
    const { st: el, panel, guest, set, frontOf, strokes, live, done, meter, fill, point } = k; const spot = guest.cow.spot || '#ffc4d8'; const p = [0, 0, 0, 0]; let ok = 0;
    const toe = (i) => `<path d="${toePath(1 - p[i])}" fill="${spot}" ${st(2.4)}/>${p[i] >= 1 ? star(5, -14, 6, '#fff3a8', 1) : ''}`; set(hoovesBig(guest.cow, [0, 1, 2, 3].map(toe)));
    frontOf().insertAdjacentHTML('beforeend', `<g id="spaTool" pointer-events="none" transform="translate(150 222)"><rect x="-32" y="-7" width="64" height="14" rx="7" fill="#ffb3cf" ${st(2.2)}/><path d="M-24 -2 H24 M-24 2 H24" stroke="#fff" stroke-width="1.8" stroke-dasharray="2 4"/></g>`); panel.innerHTML = meter('Smooth'); fill(0);
    strokes((x, y, dx) => {
      if (!live()) return; el.querySelector('#spaTool').setAttribute('transform', `translate(${x} ${y})`); if (y < 150 || y > 214) return; const i = TOES.reduce((b, t, n) => (Math.abs(x - t) < Math.abs(x - TOES[b]) ? n : b), 0); if (Math.abs(x - TOES[i]) > 24 || p[i] >= 1) return;
      p[i] = Math.min(1, p[i] + Math.abs(dx) / 190); el.querySelector(`[data-toe="${i}"]`).innerHTML = toe(i); fill((p[0] + p[1] + p[2] + p[3]) / 4); if (Math.random() < 0.08) play('page');
      if (p[i] >= 1) { ok += 1; play('chime'); burstAt(point(TOES[i], TOE_Y + 30), 'sparkle', 7); if (ok === 4) done(1, 'Smooth as a pebble!'); }
    });
  },
  polish(k) {
    const { st: el, panel, w, guest, set, frontOf, strokes, live, done, ask, point } = k; const spot = guest.cow.spot || '#ffc4d8'; const want = w.wantC || (w.wantC = Object.keys(POLISH)[rnd(8)]); ask(`"I would love some ${POLISH_NAMES[want]}. Surprise me with the rest!"`);
    let c = want === 'pink' ? 'blue' : 'pink'; const at = [0, 1, 2, 3].map(() => ({ c: '', n: 0 })); const cid = 'spaToe'; const toe = (i) => { const t = at[i]; return `<path d="${POLISHED}" fill="${spot}"/><clipPath id="${cid}${i}"><path d="${POLISHED}"/></clipPath><g clip-path="url(#${cid}${i})"><rect x="-18" y="${-34}" width="36" height="${70 * t.n}" fill="${POLISH[t.c] || 'none'}"/></g>${t.n >= 1 ? '<path d="M-8 -20 Q-10 0 -8 14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>' : ''}<path d="${POLISHED}" fill="none" ${st(2.4)}/>`; };
    set(hoovesBig(guest.cow, [0, 1, 2, 3].map(toe))); frontOf().insertAdjacentHTML('beforeend', '<g id="spaTool" pointer-events="none" transform="translate(160 222)"></g>'); const tool = () => { el.querySelector('#spaTool').innerHTML = `<path d="M2 -4 L24 -34" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M10 -14 L24 -34" stroke="#5c4c55" stroke-width="7" stroke-linecap="round"/><path d="M-8 7 Q-8 -6 1 -8 L7 -2 Q4 8 -8 7Z" fill="${POLISH[c]}" ${st(1.9)}/>`; };
    const shelf = () => { const full = at.every((t) => t.n >= 1); panel.innerHTML = `${pads(Object.keys(POLISH).map((x) => `<button data-c="${x}" class="${x === c ? 'on' : ''}" aria-label="${POLISH_NAMES[x]}">${polishSVG(x)}</button>`).join(''), 'eight')}<button ${big} id="spaOk" ${full ? '' : 'disabled'}>${full ? 'All done!' : 'Paint all four'}</button>`; };
    panel.onclick = (e) => { const b = e.target.closest('button'); if (!b || !live()) return; if (b.dataset.c) { c = b.dataset.c; play('tap'); tool(); shelf(); } else if (b.id === 'spaOk') { w.nails = at.map((t) => t.c); const hit = w.nails.includes(want); done(hit ? 1 : 0.6, hit ? `${POLISH_NAMES[want][0].toUpperCase()}${POLISH_NAMES[want].slice(1)}! You remembered!` : 'Very pretty!'); } };
    strokes((x, y, dx, dy) => {
      if (!live()) return; el.querySelector('#spaTool').setAttribute('transform', `translate(${x} ${y})`); const i = TOES.findIndex((t) => Math.abs(x - t) < 16); if (i < 0 || y < 112 || y > 194) return; const t = at[i]; if (t.c === c && t.n >= 1) return; if (t.c !== c) { t.c = c; t.n = 0; }
      t.n = Math.min(1, t.n + Math.hypot(dx, dy) / 95); el.querySelector(`[data-toe="${i}"]`).innerHTML = toe(i); if (t.n >= 1) { play('pop'); burstAt(point(TOES[i], TOE_Y), 'sparkle', 5); if (at.every((q) => q.n >= 1)) shelf(); }
    }); tool(); shelf();
  },
  gems(k) {
    const { st: el, panel, w, guest, set, live, done, ask, pointOf } = k; const want = w.wantG || (w.wantG = Object.keys(GEMS)[rnd(5)]); ask(`"Ooh, could I have some ${GEMS[want]} on mine?" Tap to stick them on.`); let g = 'heart'; const on = w.gems || (w.gems = []); const nails = w.nails || ['pink', 'pink', 'pink', 'pink'];
    set(hoovesBig(guest.cow, nails.map((c) => `<path d="${POLISHED}" fill="${POLISH[c]}" ${st(2.4)}/><path d="M-8 -20 Q-10 0 -8 14" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`)), '<g id="spaGems"></g>');
    const draw = () => { el.querySelector('#spaGems').innerHTML = on.map(([q, x, y]) => gemAt(q, x, y, 14)).join(''); panel.innerHTML = `${pads(`${Object.keys(GEMS).map((x) => `<button data-g="${x}" class="${x === g ? 'on' : ''}" aria-label="${GEMS[x]}">${gemSVG(x)}</button>`).join('')}<button data-undo="1" aria-label="Take the last one off">↶</button>`, 'six')}<button ${big} id="spaOk" ${on.length < 4 ? 'disabled' : ''}>${on.length < 4 ? `${4 - on.length} more to stick` : 'All done!'}</button>`; };
    el.onpointerdown = (e) => { if (!live()) return; const [x, y] = pointOf(e); const i = TOES.findIndex((t) => Math.abs(x - t) < 17); if (i < 0 || y < 114 || y > 190) return; if (on.length >= 16) { toast('Any more and she will not be able to lift them!', 1600); return; } on.push([g, Math.round(x), Math.round(y)]); play('pop'); draw(); };
    panel.onclick = (e) => { const b = e.target.closest('button'); if (!b || !live()) return; if (b.dataset.g) g = b.dataset.g; else if (b.dataset.undo) on.pop(); else if (on.length >= 4) { const hit = on.some(([q]) => q === want); done(hit ? 1 : 0.6, hit ? 'Bling bling!' : 'So sparkly!'); return; } play('tap'); draw(); }; draw();
  },

  // ---------- manes ----------
  comb(k) {
    const { st: el, panel, guest, set, frontOf, strokes, live, done, meter, fill, point } = k; const c = guest.cow.spot || '#ffc4d8'; const X = [44, 72, 100, 128, 156]; const p = X.map(() => 0); let tug = 0; let told = 0; let ok = 0;
    const lock = (i) => { const a = (1 - p[i]) * 11; let d = `M${X[i]} 70`; for (let n = 0; n < 9; n++) d += ` q${n % 2 ? -a : a} 8 0 16`; const kn = p[i] < 1 ? `<path d="M${X[i] - 7} ${120 + (i % 2) * 34} q7 -12 13 0 q-1 11 -11 6 q-7 -8 4 -12" fill="none" stroke="${O}" stroke-width="2.4" opacity="${(1 - p[i]).toFixed(2)}"/>` : ''; return `<path d="${d}" fill="none" stroke="${O}" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="22.5" stroke-linecap="round" stroke-linejoin="round"/>${p[i] >= 1 ? `<path d="M${X[i] - 5} 84 V190" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>` : ''}${kn}`; };
    set(`<g>${[-1, 1].map((d) => `<ellipse cx="${100 + d * 82}" cy="66" rx="26" ry="13" transform="rotate(${d * 12} ${100 + d * 82} 66)" fill="${guest.cow.base || '#fff'}" ${st(2.6)}/><path d="M${100 + d * 42} 26 Q${100 + d * 56} 8 ${100 + d * 46} -8 Q${100 + d * 28} 4 ${100 + d * 28} 20Z" fill="#fff4d6" ${st(2.4)}/>`).join('')}<path d="M34 190 Q100 172 166 190 L178 300 H22Z" fill="#bfe8d6" ${st(2.6)}/>${X.map((_, i) => `<g data-l="${i}">${lock(i)}</g>`).join('')}<path d="M26 84 Q22 20 100 16 Q178 20 174 84 Q160 74 146 84 Q132 72 114 84 Q100 72 86 84 Q70 72 54 84 Q40 74 26 84Z" fill="${c}" ${st(2.6)}/><path d="M56 38 q18 -12 40 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></g>`);
    frontOf().insertAdjacentHTML('beforeend', `<g id="spaTool" pointer-events="none" transform="translate(160 40)"><path d="M-20 -8 H20 V0 H-20Z" fill="#ffd36e" ${st(2.2)}/>${[-16, -10, -4, 2, 8, 14].map((x) => `<path d="M${x} 0 V15" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M${x} 0 V14" stroke="#ffd36e" stroke-width="2.2" stroke-linecap="round"/>`).join('')}</g>`); panel.innerHTML = `${meter('Silky')}<p class="hsp-small" id="spaPn">Top to bottom, nice and slowly</p>`; fill(0); let t0 = 0;
    strokes((x, y, dx, dy, down) => {
      const now = performance.now(); const ms = Math.max(8, now - t0); t0 = now; if (!live()) return; el.querySelector('#spaTool').setAttribute('transform', `translate(${x} ${y})`); if (down || dy <= 0 || y < 66 || y > 212) return; const i = X.findIndex((q) => Math.abs(x - q) < 15); if (i < 0 || p[i] >= 1) return;
      const fast = dy / ms > 0.75; if (fast) { tug += dy; if (now - told > 1400) { told = now; play('moo'); toast('"Ouch! Slowly, please."', 1100); } } p[i] = Math.min(1, p[i] + (dy / 230) * (fast ? 0.35 : 1)); el.querySelector(`[data-l="${i}"]`).innerHTML = lock(i); fill(p.reduce((a, b) => a + b, 0) / 5);
      if (p[i] >= 1) { ok += 1; play('chime'); burstAt(point(X[i], 180), 'sparkle', 6); if (ok === 5) done(tug < 160 ? 1 : tug < 420 ? 0.75 : 0.5, 'It swishes!'); }
    });
  },
  style(k) {
    const { st: el, panel, w, guest, set, cow, live, done, ask } = k; const need = w.wantS || (w.wantS = [Object.keys(HAIR)[rnd(4)], Object.keys(HAT_NAMES)[rnd(6)]]); const say = { curls: 'bouncy curls', buns: 'two little buns', braids: 'braids', waves: 'long wavy hair' }[need[0]]; const hat = { bow: 'a big bow', crown: 'a daisy crown', clover: 'a lucky clover', tiara: 'a tiara', shell: 'a seashell', pearls: 'pearls' }[need[1]];
    ask(`"Could I have ${say}, with ${hat}? You choose the colours!"`); w.hair = w.hair || ''; w.streak = w.streak || 'own'; w.hat = w.hat || ''; let tab = 'hair';
    const draw = () => {
      set(cow('happy')); const list = tab === 'hair' ? Object.keys(HAIR).map((x) => `<button data-v="${x}" class="${x === w.hair ? 'on' : ''}">${hairSVG(x, guest.cow.spot)}<b>${HAIR[x]}</b></button>`) : tab === 'streak' ? Object.keys(STREAKS).map((x) => `<button data-v="${x}" class="${x === w.streak ? 'on' : ''}" aria-label="${x}"><i style="background:${STREAKS[x] || guest.cow.spot}"></i><b>${{ own: 'Natural', pink: 'Pink', blue: 'Blue', mint: 'Mint', purple: 'Purple', gold: 'Gold' }[x]}</b></button>`) : Object.keys(HAT_NAMES).map((x) => `<button data-v="${x}" class="${x === w.hat ? 'on' : ''}">${hatSVG(x)}<b>${HAT_NAMES[x]}</b></button>`);
      const ready = w.hair && w.hat; panel.innerHTML = `<div class="spa-tabs">${[['hair', 'Style'], ['streak', 'Colour'], ['hat', 'Finishing touch']].map(([id, n]) => `<button data-tab="${id}" class="${id === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div class="spa-style n${list.length}">${list.join('')}</div><button ${big} id="spaOk" ${ready ? '' : 'disabled'}>${ready ? 'Ta-da!' : w.hair ? 'Add a finishing touch' : 'Pick a style'}</button>`;
    };
    panel.onclick = (e) => { const b = e.target.closest('button'); if (!b || !live()) return; if (b.dataset.tab) tab = b.dataset.tab; else if (b.dataset.v) { w[tab] = b.dataset.v; } else if (b.id === 'spaOk' && w.hair && w.hat) { const hit = (w.hair === need[0] ? 1 : 0) + (w.hat === need[1] ? 1 : 0); done([0.4, 0.7, 1][hit], hit === 2 ? 'Oh my! I love it!' : 'Ooh, that is different!'); return; } play('tap'); draw(); }; draw();
  },

  // ---------- on the massage table ----------
  knots(k) {
    const { st: el, panel, guest, set, frontOf, strokes, live, done, meter, fill, point } = k; const at = shuffle([[66, 112], [134, 114], [100, 104], [56, 146], [144, 148], [100, 140], [76, 170], [124, 172]]).slice(0, 5); const left = at.map(() => 1); let n = 5; let rough = 0; let good = 0; let t0 = 0; let v = 0; let sum = 0;
    set(cowBack(guest.cow), `<g id="spaKn">${at.map(([x, y]) => `<g>${knotAt(x, y, 1)}</g>`).join('')}</g>`); const els = [...el.querySelectorAll('#spaKn > g')]; frontOf().insertAdjacentHTML('beforeend', `<g id="spaTool" pointer-events="none" transform="translate(100 222)"><path d="M-15 16 V-4 Q-15 -17 0 -17 Q15 -17 15 -4 V16 Q0 24 -15 16Z" fill="#fffaf5" ${st(2.4)}/><path d="M-15 -4 Q-15 -17 0 -17 Q15 -17 15 -4 Q0 2 -15 -4Z" fill="#bba4ea" ${st(2.4)}/><path d="M0 -16 V-2" ${st(2)}/></g>`);
    panel.innerHTML = `<div class="spa-press"><span>Too light</span><span>Just right</span><span>Too fast</span><b id="spaV"></b></div>${meter('Knots melted')}`; fill(0);
    k.frames((dt) => { v *= Math.pow(0.9945, dt); panel.querySelector('#spaV').style.left = `${clamp(v / 0.42, 0, 1) * 100}%`; });
    strokes((x, y, dx, dy, down) => {
      const now = performance.now(); const ms = Math.max(8, now - t0); t0 = now; if (!live()) return; el.querySelector('#spaTool').setAttribute('transform', `translate(${x} ${y})`); if (down) return; const go = Math.hypot(dx, dy); v = v * 0.86 + Math.min(1, go / ms) * 0.14; const i = at.findIndex(([a, b], j) => left[j] > 0 && Math.hypot(x - a, y - b) < 22); if (i < 0) return;
      const fast = v > 0.28; if (fast) rough += go; else good += go; left[i] = Math.max(0, left[i] - (go / 190) * (fast ? 0.4 : 1)); els[i].innerHTML = left[i] ? knotAt(...at[i], left[i]) : ''; sum = left.reduce((a, b) => a + b, 0); fill(1 - sum / 5);
      if (!left[i]) { n -= 1; play('pat'); burstAt(point(...at[i]), 'heart', 6); if (!n) { const r = rough / (rough + good); done(r < 0.3 ? 1 : r < 0.6 ? 0.75 : 0.5, 'I am a puddle…'); } }
    });
  },
  stones(k) {
    const { st: el, panel, guest, set, strokes, live, done, point } = k; const R = [9, 12.5, 16, 20, 24]; const spots = [[100, 104], [62, 126], [138, 128], [84, 158], [134, 164]]; const order = shuffle([0, 1, 2, 3, 4]); const tray = shuffle([0, 1, 2, 3, 4]).map((r, i) => ({ r, hx: [22, 56, 96, 140, 180][i], hy: 226 })); let x0 = 0; tray.forEach((t) => { t.hx = x0 + R[t.r]; x0 += R[t.r] * 2 + 7; }); const pad = (200 - x0 + 7) / 2; tray.forEach((t) => { t.hx += pad; t.x = t.hx; t.y = t.hy; }); let held = null; let bad = 0; let n = 0;
    set(cowBack(guest.cow), `<g>${spots.map(([x, y], i) => stoneAt(x, y, R[order[i]], true)).join('')}</g><path d="M4 216 H196 L190 246 H10Z" fill="#c98f5f" ${st(2.4)}/><g id="spaSt"></g>`); panel.innerHTML = '<p class="hsp-small" id="spaPn">Five warm stones, five outlines</p>';
    const draw = () => { el.querySelector('#spaSt').innerHTML = tray.map((t) => `<g>${stoneAt(t.x, t.y, R[t.r])}${t.on ? `<path d="M${t.x - 5} ${t.y - R[t.r] * 0.8} q-4 -6 0 -11 M${t.x + 5} ${t.y - R[t.r] * 0.8} q-4 -6 0 -11" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" class="hsp-float"/>` : ''}</g>`).join(''); };
    strokes((x, y, dx, dy, down) => { if (!live()) return; if (down) { let best = 30; held = null; tray.forEach((t) => { const d = Math.hypot(x - t.x, y - t.y); if (!t.on && d < best) { best = d; held = t; } }); return; } if (!held) return; held.x = x; held.y = y; draw(); }, () => {
      if (!held || !live()) return; const t = held; held = null; const i = spots.reduce((b, [x, y], j) => (!tray.some((q) => q.on === j + 1) && Math.hypot(t.x - x, t.y - y) < (b < 0 ? 26 : Math.hypot(t.x - spots[b][0], t.y - spots[b][1])) ? j : b), -1);
      if (i >= 0 && order[i] === t.r) { [t.x, t.y] = spots[i]; t.on = i + 1; n += 1; play('pat'); burstAt(point(t.x, t.y), 'heart', 5); panel.querySelector('#spaPn').textContent = n < 5 ? `${5 - n} to go` : 'Lovely and warm'; if (n === 5) done(bad === 0 ? 1 : bad < 3 ? 0.8 : 0.55, 'So warm… so heavy…'); } else { if (i >= 0) { bad += 1; toast('That one does not quite fit.', 1000); } t.x = t.hx; t.y = t.hy; play('tap'); } draw();
    }); draw();
  },

  // ---------- warm things ----------
  steam(k) {
    const { st: el, panel, set, cow, frames, live, done, meter, fill } = k; let v = 30; let move = 0; let ok = 0; let out = 0; let went = false; const NEED = 8000; const HALF = 15; const T = 40; const H = 130; const y = (n) => T + H - (n / 100) * H;
    set(cow('happy', wrapTowel()), `<g transform="translate(34 208)"><path d="M-28 -8 H28 L22 32 H-22Z" fill="#7c5a4a" ${st(2.4)}/>${[[-18, -9, 9], [-4, -12, 10], [11, -10, 10], [21, -7, 7], [-10, -19, 8], [6, -20, 8]].map(([a, b, r]) => stoneAt(a, b, r)).join('')}</g><g id="spaPuff" fill="#fff">${[[34, 170, 13], [54, 142, 17], [22, 128, 14], [78, 108, 18], [120, 92, 16], [150, 130, 15], [40, 88, 15], [100, 60, 18]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}"/>`).join('')}</g><g><rect x="177" y="${T - 8}" width="17" height="${H + 16}" rx="8.5" fill="#fff" ${st(2.4)}/><rect id="spaZone" x="179" width="13" height="${(H * HALF) / 50}" rx="4" fill="#8fdca5"/><path id="spaNd" d="M172 0 l-10 -6 v12Z" fill="#ff8a6a" ${st(1.8)}/><rect id="spaMe" x="183" width="5" rx="2.5" fill="#ff8a6a"/></g><g id="spaLad" transform="translate(120 196)"><path d="M14 0 L58 -16" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M14 0 L58 -16" stroke="#e3b47c" stroke-width="4" stroke-linecap="round"/><path d="M-16 -8 H16 Q14 12 0 12 Q-14 12 -16 -8Z" fill="#e3b47c" ${st(2.2)}/><ellipse cy="-8" rx="16" ry="4.5" fill="#8fd3ee" ${st(1.8)}/></g>`);
    panel.innerHTML = `${meter('Toasted')}<button ${big} id="spaTap">Ladle some water</button>`; fill(0); const lad = el.querySelector('#spaLad'); const b = panel.querySelector('#spaTap');
    const pour = (e) => { e.preventDefault(); if (!live()) return; went = true; v = Math.min(100, v + 15); play('pat'); lad.style.transition = 'transform .16s'; lad.setAttribute('transform', 'translate(62 184) rotate(-38)'); setTimeout(() => lad.setAttribute('transform', 'translate(120 196)'), 230); }; b.onpointerdown = pour;
    frames((dt) => { if (went) move += dt; v = clamp(v - dt * 0.0165, 0, 100); const goal = 58 + Math.sin(move / 3000) * 17; const good = Math.abs(v - goal) <= HALF; if (went) { if (good) ok += dt; else out += dt; } el.querySelector('#spaZone').setAttribute('y', y(goal + HALF)); el.querySelector('#spaNd').setAttribute('transform', `translate(0 ${y(v)})`); const m = el.querySelector('#spaMe'); m.setAttribute('y', y(v)); m.setAttribute('height', T + H + 4 - y(v)); el.querySelector('#spaPuff').setAttribute('opacity', (v / 135).toFixed(2)); b.classList.toggle('inzone', good); fill(ok / NEED); if (ok >= NEED) done(out < 3200 ? 1 : out < 7500 ? 0.75 : 0.5, 'Aaah. Toasty!'); });
  },
  tea(k) {
    const { st: el, panel, w, set, moo, live, done, ask, frames, ritual } = k; const main = ritual.herbs ? ritual.herbs[0] : 'daisy'; const rec = w.rec || (w.rec = shuffle([[main, 2], [shuffle(Object.keys(HERBS).filter((h) => h !== main))[0], 1 + rnd(2)]])); const got = {}; let sc = 1; let steep = 0; let lifted = false; let brew = false; const goal = 0.45 + Math.random() * 0.35; const mix = (t) => `hsl(${(86 - t * 58).toFixed(0)} ${(52 + t * 18).toFixed(0)}% ${(84 - t * 40).toFixed(0)}%)`;
    set(`<path d="M132 130 L126 200 M168 130 L174 200" ${st(6)}/><ellipse cx="150" cy="130" rx="32" ry="8" fill="#ffb3cf" ${st(2.4)}/><svg x="104" y="28" width="92" height="103" viewBox="0 0 100 112">${moo('normal').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><rect x="-300" y="196" width="800" height="300" fill="#e3b47c" ${st(2.6)}/><path d="M-300 204 H500" stroke="#f3cfa0" stroke-width="5"/><path d="M34 118 Q8 116 12 140 Q16 162 40 164" fill="none" stroke="${O}" stroke-width="12"/><path d="M34 118 Q8 116 12 140 Q16 162 40 164" fill="none" stroke="#e4f3f7" stroke-width="6.5"/><path d="M118 142 Q136 138 142 112 L150 114 Q148 156 116 166Z" fill="#e4f3f7" ${st(2.4)}/><clipPath id="spaPot"><path d="M32 112 H120 Q130 152 112 196 H40 Q22 152 32 112Z"/></clipPath><path d="M32 112 H120 Q130 152 112 196 H40 Q22 152 32 112Z" fill="#fff" fill-opacity=".85"/><g clip-path="url(#spaPot)"><rect id="spaBrew" x="10" y="128" width="130" height="80" fill="${mix(0)}"/><g id="spaLeaf"></g></g><path d="M32 112 H120 Q130 152 112 196 H40 Q22 152 32 112Z" fill="none" ${st(2.8)}/><path d="M42 124 Q38 152 46 180" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/><g id="spaLid"><path d="M28 112 Q32 94 76 92 Q120 94 124 112Z" fill="#bfe8d6" ${st(2.4)}/><circle cx="76" cy="88" r="7" fill="#ffb3cf" ${st(2.2)}/></g>`);
    el.insertAdjacentHTML('beforeend', `<div class="hsp-recipe"><b>Her tea</b>${rec.map(([h, n]) => `<span data-r="${h}">${herbSVG(h)} ${n} × ${HERBS[h]}</span>`).join('')}</div>`); panel.innerHTML = `${pads(Object.keys(HERBS).map((h) => `<button data-h="${h}">${herbSVG(h)}<b>${HERBS[h]}</b></button>`).join(''), 'herbs')}`; const leaves = [];
    panel.onclick = (e) => {
      const b = e.target.closest('button'); if (!b || !live()) return; if (b.id === 'spaLift') { if (lifted) return; lifted = true; const off = Math.abs(steep - goal); const s2 = off < 0.07 ? 1 : off < 0.14 ? 0.8 : 0.5; done((sc + s2) / 2, off < 0.07 ? 'The perfect cup!' : steep > goal ? 'Nice and strong!' : 'Light and dainty!'); return; } const h = b.dataset.h; if (!h || brew) return; const r = rec.find(([x]) => x === h);
      if (!r || (got[h] || 0) >= r[1]) { sc = Math.max(0.4, sc - 0.25); play('tap'); toast(r ? 'That is enough of that one.' : 'That is not on her card.', 1100); return; } got[h] = (got[h] || 0) + 1; leaves.push([h, 44 + leaves.length * 17, 138 + (leaves.length % 2) * 16]); el.querySelector('#spaLeaf').innerHTML = leaves.map(([x, a, c]) => `<g class="hsp-float">${herbAt(x, a, c, 24)}</g>`).join(''); play('pop'); if (got[h] >= r[1]) el.querySelector(`[data-r="${h}"]`).classList.add('ok');
      if (rec.every(([x, n]) => got[x] >= n)) { brew = true; ask('Let it brew. Lift the herbs out when the tea matches the colour on the button.'); panel.innerHTML = `<div class="spa-match"><i style="background:${mix(goal)}"></i><span>Stop at this colour</span><i id="spaNow"></i></div><button ${big} id="spaLift">Lift them out!</button>`; }
    };
    frames((dt) => { if (!brew || lifted) return; steep = Math.min(1.1, steep + dt / 8200); el.querySelector('#spaBrew').setAttribute('fill', mix(steep)); panel.querySelector('#spaNow').style.background = mix(steep); });
  },
  candle(k) {
    const { st: el, panel, set, strokes, live, done, frontOf } = k; const hs = shuffle([26, 42, 58, 76, 94, 112]); const X = [24, 54, 84, 114, 144, 174]; const cols = ['#fff6e8', '#ffd3df', '#d8f3e4', '#e4d8fb', '#fff0b8', '#d6ecfb']; let bad = 0; const lit = []; const sorted = hs.slice().sort((a, b) => a - b); let miss = -1;
    set(`<rect x="-300" y="-300" width="800" height="900" fill="#3b2f55" opacity=".5" id="spaDim"/><rect x="-300" y="200" width="800" height="300" fill="#c98f5f" ${st(2.6)}/><g id="spaCa"></g>`); panel.innerHTML = `<div class="hsp-jarrow">${'<i></i>'.repeat(6)}</div><p class="hsp-small">Touch the flame to each wick</p>`;
    const draw = () => { el.querySelector('#spaCa').innerHTML = hs.map((h, i) => `<g>${lit.includes(i) ? `<circle cx="${X[i]}" cy="${190 - h}" r="24" fill="#ffd36e" opacity=".4"/>` : ''}<rect x="${X[i] - 12}" y="${204 - h}" width="24" height="${h}" rx="5" fill="${cols[i]}" ${st(2.2)}/><path d="M${X[i] - 11} ${212 - h} q5 9 8 1 q4 13 8 0 q3 5 6 0" fill="none" stroke="#fff" stroke-width="3"/><path d="M${X[i]} ${204 - h} v-8" ${st(2.4)}/>${lit.includes(i) ? flame(X[i], 197 - h, 1.5) : ''}</g>`).join(''); el.querySelector('#spaDim').setAttribute('opacity', 0.5 - lit.length * 0.07); };
    frontOf().insertAdjacentHTML('beforeend', `<g id="spaTool" pointer-events="none" transform="translate(100 60)"><path d="M0 4 L22 44" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 4 L22 44" stroke="#f3d9ae" stroke-width="3.5" stroke-linecap="round"/>${flame(0, 6, 1.3)}</g>`);
    strokes((x, y) => { if (!live()) return; el.querySelector('#spaTool').setAttribute('transform', `translate(${x} ${y})`); const i = X.findIndex((q, n) => Math.abs(x - q) < 11 && Math.abs(y - (194 - hs[n])) < 13); if (i < 0) { miss = -1; return; } if (lit.includes(i) || miss === i) return; if (hs[i] === sorted[lit.length]) { lit.push(i); note(440 + lit.length * 90, 0.4); panel.querySelectorAll('.hsp-jarrow i')[lit.length - 1].innerHTML = `<svg viewBox="-9 -18 18 20">${flame(0, 0, 1)}</svg>`; draw(); if (lit.length === 6) done(bad === 0 ? 1 : bad < 3 ? 0.8 : 0.55, 'How pretty…'); } else { miss = i; bad += 1; play('tap'); toast('There is a smaller one still.', 1000); } }); draw();
  },

  // ---------- sound and stretching ----------
  bowls(k) {
    const { st: el, panel, set, cow, frames, live, done, pointOf, point, ask } = k; const X = [38, 100, 162]; const Y = 204; const F = [523, 659, 784]; const N = 12; const fall = Array.from({ length: N }, (_, i) => ({ l: rnd(3), t: 1500 + i * 1050, s: 0 })); for (let i = 2; i < N; i++) if (fall[i].l === fall[i - 1].l && fall[i].l === fall[i - 2].l) fall[i].l = (fall[i].l + 1) % 3; let t = 0; let hits = 0; let gone = 0; const DROP = 2600; ask('Tap a bowl just as a petal lands in it.');
    set(`<g opacity=".96">${cow('sleepy', wrapTowel('#e4d8fb'))}</g>`, `<g id="spaBw">${X.map((x, i) => `<g data-w="${i}"><circle cx="${x}" cy="${Y}" r="34" fill="transparent"/><ellipse class="spa-ring" cx="${x}" cy="${Y}" rx="30" ry="10" fill="none" stroke="#fff3a8" stroke-width="4" opacity="0"/><path d="M${x - 28} ${Y} H${x + 28} Q${x + 24} ${Y + 32} ${x} ${Y + 32} Q${x - 24} ${Y + 32} ${x - 28} ${Y}Z" fill="${['#ffd36e', '#ffc09a', '#c9b5f5'][i]}" ${st(2.4)}/><ellipse cx="${x}" cy="${Y}" rx="28" ry="8" fill="${['#e0a83c', '#e08f62', '#9a7fdc'][i]}" ${st(2.2)}/>${lotus(x, Y + 19, 13, '#fff')}</g>`).join('')}</g><g id="spaPt"></g>`);
    panel.innerHTML = `<div class="spa-petals">${'<i></i>'.repeat(N)}</div><p class="hsp-small" id="spaPn">Listen… here they come</p>`; const dots = panel.querySelectorAll('.spa-petals i');
    const end = (q, s) => { q.s = s; dots[gone].className = s === 1 ? 'a' : 'c'; gone += 1; if (gone === N) setTimeout(() => done(hits >= 10 ? 1 : hits >= 7 ? 0.8 : 0.5, 'Ommmmoooo…'), 500); };
    el.onpointerdown = (e) => { if (!live()) return; const [x, y] = pointOf(e); if (y < 150) return; const l = X.findIndex((q) => Math.abs(x - q) < 32); if (l < 0) return; note(F[l] / 2, 1.1, 0.09); const ring = el.querySelectorAll('.spa-ring')[l]; ring.classList.remove('go'); void ring.getBoundingClientRect(); ring.classList.add('go'); const q = fall.find((p) => !p.s && p.l === l && Math.abs(t - p.t - DROP) < 330); if (q) { hits += 1; note(F[l], 0.8); burstAt(point(X[l], Y), 'sparkle', 6); panel.querySelector('#spaPn').textContent = Math.abs(t - q.t - DROP) < 130 ? 'Perfect!' : 'Lovely!'; end(q, 1); } };
    frames((dt) => { t += dt; let g = ''; fall.forEach((q, i) => { if (q.s || t < q.t) return; const u = (t - q.t) / DROP; if (t - q.t - DROP > 330) { end(q, 2); return; } const y = -12 + u * (Y + 12); g += `<path d="M0 -10 C10 -8 10 7 0 11 C-10 7 -10 -8 0 -10Z" transform="translate(${(X[q.l] + Math.sin(t / 420 + i) * 7 * (1 - Math.min(1, u))).toFixed(1)} ${Math.min(Y + 2, y).toFixed(1)}) rotate(${(Math.sin(t / 500 + i) * 40).toFixed(0)})" fill="${['#ffb3cf', '#ff8fb1', '#ffd3e2'][i % 3]}" ${st(1.8)}/>`; }); el.querySelector('#spaPt').innerHTML = g; });
  },
  stretch(k) {
    const { st: el, panel, set, cow, frames, strokes, live, done, meter, fill } = k; let t = 0; let ok = 0; let out = 0; let me = 0.2; let want = 0.2; let began = false; const NEED = 8500; const Y = (u) => 176 - u * 128;
    set(`<g id="spaSun"><circle r="20" fill="#ffd95e" ${st(2.4)}/><path d="M-6 -2 q3 -3 5 0 M2 -2 q3 -3 5 0 M-4 5 q5 4 9 0" fill="none" ${st(1.8)}/></g><path d="M-300 176 q20 -8 40 0 ${'t40 0 '.repeat(20)}V400 H-300Z" fill="#7fcbe8" ${st(2)}/><path d="M-300 206 H500 V500 H-300Z" fill="#e3b98a" ${st(2.4)}/><path d="M20 226 H180 L190 246 H10Z" fill="#c6a8f0" ${st(2.4)}/><g id="spaBend">${cow('happy')}</g>`, `<g id="spaHd"><circle r="13" fill="#fff" fill-opacity=".9" ${st(2.4)}/><path d="M0 -7 l-4 5 h8Z M0 7 l-4 -5 h8Z" fill="${O}"/></g>`);
    panel.innerHTML = `${meter('Stretched')}<p class="hsp-small" id="spaPn">Slide the arrow up and down with the sun</p>`; fill(0); strokes((x, y) => { began = true; me = clamp((176 - y) / 128, 0, 1); });
    frames((dt) => { if (began) t += dt; want = 0.5 - Math.cos(t / 1500) * 0.42; const near = Math.abs(me - want) < 0.17; if (began) { if (near) ok += dt; else out += dt; } el.querySelector('#spaSun').setAttribute('transform', `translate(176 ${Y(want)})`); el.querySelector('#spaHd').setAttribute('transform', `translate(24 ${Y(me)})`); el.querySelector('#spaHd circle').setAttribute('fill', near ? '#bff0cb' : '#fff'); const sy = 0.72 + me * 0.36; el.querySelector('#spaBend').setAttribute('transform', `translate(100 232) scale(${(1.12 - me * 0.18).toFixed(3)} ${sy.toFixed(3)}) translate(-100 -232)`); panel.querySelector('#spaPn').textContent = !began ? 'Slide the arrow up and down with the sun' : near ? (me > 0.5 ? 'Breathe in…' : 'And out…') : me < want ? 'Up a little' : 'Down a little'; fill(ok / NEED); if (ok >= NEED) done(out < 3500 ? 1 : out < 8000 ? 0.75 : 0.5, 'I am so long now!'); });
  },
  balance(k) {
    const { st: el, panel, set, cow, frames, live, done, meter, fill } = k; let a = 4; let v = 0; let ok = 0; let falls = 0; let went = false; let gust = 0; const NEED = 11000;
    set(`<circle cx="164" cy="46" r="20" fill="#ffd95e" ${st(2.4)}/><path d="M-300 176 q20 -8 40 0 ${'t40 0 '.repeat(20)}V400 H-300Z" fill="#7fcbe8" ${st(2)}/><path d="M-300 206 H500 V500 H-300Z" fill="#e3b98a" ${st(2.4)}/><path d="M20 226 H180 L190 246 H10Z" fill="#c6a8f0" ${st(2.4)}/><g id="spaTilt">${cow('happy')}</g><g id="spaBird"></g>`);
    panel.innerHTML = `${meter('Balanced')}<div class="hsp-lr"><button class="pill" data-l="-1">◀ Lean left</button><button class="pill" data-l="1">Lean right ▶</button></div>`; fill(0); panel.querySelectorAll('[data-l]').forEach((b) => { b.onpointerdown = (e) => { e.preventDefault(); if (!live()) return; went = true; v += +b.dataset.l * 0.021; play('tap'); }; });
    frames((dt, t) => { if (went) { gust = Math.sin(t / 1300) * 0.000011 + Math.sin(t / 470) * 0.000006; v += (a * 0.0000018 + gust) * dt; v *= Math.pow(0.9993, dt); a += v * dt; ok += Math.abs(a) < 13 ? dt : dt * 0.3; if (Math.abs(a) > 26) { a = 0; v = 0; falls += 1; play('moo'); toast('Whoopsie! Up we get.', 1100); } } else a = Math.sin(t / 500) * 4; el.querySelector('#spaTilt').setAttribute('transform', `rotate(${a.toFixed(2)} 100 232)`); fill(ok / NEED); if (ok >= NEED) done(falls === 0 ? 1 : falls < 3 ? 0.75 : 0.5, 'Steady as a tree!'); });
  },
};

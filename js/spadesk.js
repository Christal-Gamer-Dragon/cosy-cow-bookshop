// The cards you run the Clover spa from: the lounge, rooms and the garden pieces, the herb garden, the laundry,
// the team, the lotus rating, and the guest book with the menu, your own ritual and the album of makeovers.
import { G, save, changed } from './game.js?v=202612281838';
import { esc, money, ico, toast, confetti, burstAt, openModal, closeModal } from './ui.js?v=202612281838';
import { play } from './audio.js?v=202612281838';
import { hotelSeason, HS } from './hotelseason.js?v=202612281838';
import { HERBS, GROW_MINS, PICK, HERB_MAX, POT_COST, TOWELS, SCENTS, SOUNDS, LIGHTS, STEPS, RITUALS, ritualOf, LOTUS_AT, LOTUS_NAMES, SIG_WORDS, SIG_LVL, LOUNGE_WISHES, POOLS, ROOMS, DECOR, STAFF, SKILL_AT, TRAIN } from './spadata.js?v=202612281838';
import { svg, st, O, herbSVG, treatSVG, moodSVG, lotus, stoneAt, polishSVG, hairSVG, duck, flower, star } from './spaart.js?v=202612281838';
import * as sim from './spasim.js?v=202612281838';

let K = null; // what spa.js lends us
export const setDesk = (k) => { K = k; };
const X = '<div class="btns"><button class="pill" id="spaX">Close</button></div>';
const owned = '<span class="secret-tag">Yours ✓</span>';
const buyBtn = (key, c, s) => `<button class="buy" data-buy="${key}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>`;
const gauge = (n, c = '#8fd3a5') => `<span class="hsp-bar"><i style="width:${Math.max(0, Math.min(100, n))}%;background:${c}"></i></span>`;
function show(html) { const m = openModal(html); const x = m.querySelector('#spaX'); if (x) x.onclick = closeModal; return m; }
const again = (m, fn) => { const y = m.scrollTop; fn(); m.scrollTop = y; };
const spent = (c) => { G.state.money -= c; save(); changed('money'); K.redraw(); };
const row = (pic, name, sub, btn, cls = '') => `<div class="row ${cls}"><div class="hsp-rowpic ${pic.includes('cw ') ? 'moo' : ''}">${pic}</div><div class="grow"><div class="name">${name}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${btn}</div>`;
export const lotusRow = (n) => `<span class="hsp-rate" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map((i) => { const f = n >= i ? 1 : n >= i - 0.5 ? 0.5 : 0; return `<svg viewBox="0 0 48 40">${lotus(24, 24, 40, '#fff', 2)}${f ? `<svg width="${f * 48}" height="40" viewBox="0 0 ${f * 48} 40">${lotus(24, 24, 40, '#ff9fc0', 2)}</svg>` : ''}</svg>`; }).join('')}</span>`;

// ---------- the lounge ----------
export function loungeCard() {
  const h = K.sp();
  const m = show(`<h2>The lounge</h2>${h.wait.map((p, i) => { const f = h.files[p.cow]; const c = K.cowOf(p.cow); const wish = p.wish && !p.got; return `<div class="spa-guest"><div class="hsp-face">${K.cowPic(p.cow, 'normal')}</div><div class="grow"><b>${esc(c.name)}</b><small>${p.hotel ? 'From the Seaview hotel' : f ? `Visit ${f.n + 1}` : 'New here'}</small><p>"${esc(wish ? `Could I have ${LOUNGE_WISHES[p.wish][1]} while I wait?` : p.r ? 'I am ready when you are!' : p.say)}"</p></div><div class="spa-gbtn">${wish ? `<button class="pill small" data-wish="${i}">Bring it</button>` : ''}<button class="pill small go" data-see="${i}">${p.r ? 'Carry on' : 'Welcome her'}</button></div></div>`; }).join('')}
    <p class="hint" style="text-align:center">Bringing a guest what she asks for first pays 10% more.${K.paidLeft() ? ` ${K.paidLeft()} paid guest${K.paidLeft() === 1 ? '' : 's'} left today.` : ' Paid visits are done for today. Tips still count!'}</p>${X}`);
  m.onclick = (e) => { const a = e.target.closest('[data-wish]'); const b = e.target.closest('[data-see]'); if (a) wishCard(h.wait[+a.dataset.wish]); else if (b) { closeModal(); play('pop'); K.welcome(h.wait[+b.dataset.see]); } };
}
export function wishCard(p) {
  const c = K.cowOf(p.cow); const [, say] = LOUNGE_WISHES[p.wish]; const keys = Object.keys(LOUNGE_WISHES).filter((k) => k !== p.wish).sort(() => Math.random() - 0.5).slice(0, 3); const opts = [p.wish, ...keys].sort(() => Math.random() - 0.5);
  const m = show(`<h2>While she waits</h2><div class="hsp-hello">${K.cowPic(p.cow, 'normal')}</div><p style="text-align:center"><b>${esc(c.name)}:</b> "Could I have ${esc(say)}, please?"</p><div class="hsp-picks four">${opts.map((k) => `<button data-w="${k}">${treatSVG(k)}<b>${LOUNGE_WISHES[k][0]}</b></button>`).join('')}</div><div class="btns"><button class="pill" id="spaX">Close</button></div>`);
  m.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { if (p.got) return; if (b.dataset.w !== p.wish) { b.classList.add('no'); play('tap'); return; } p.got = 1; save(); play('pat'); burstAt(b, 'heart', 8); closeModal(); K.redraw(); toast('"How kind!" She is feeling cosy already.', 1800); }; });
}

// ---------- rooms ----------
const mirror = `<circle cx="24" cy="20" r="14" fill="#e3f6fd" ${st(2.4)}/><path d="M16 17 q2 -6 8 -7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M24 34 V42 M15 43 H33" ${st(3)}/>`;
const ROOM_PIC = {
  face: svg(mirror), bath: svg(`<path d="M5 24 H43 Q43 42 32 42 H16 Q5 42 5 24Z" fill="#fff" ${st(2.4)}/>${duck(26, 14, 22)}<path d="M4 24 H44" ${st(4)}/>`), hoof: polishSVG('pink'), knead: svg(stoneAt(24, 36, 15) + stoneAt(24, 23, 11) + stoneAt(24, 13, 7)), teabar: treatSVG('tea'), mane: hairSVG('curls'), read: treatSVG('book'),
  sauna: svg(`<path d="M8 28 H40 L36 44 H12Z" fill="#7c5a4a" ${st(2.2)}/>${stoneAt(16, 27, 7)}${stoneAt(32, 27, 7)}${stoneAt(24, 24, 7)}<path d="M17 16 q-5 -6 0 -12 M29 16 q-5 -6 0 -12" fill="none" ${st(2.4)}/>`), mud: svg(`<path d="M6 24 Q12 12 22 18 Q32 10 42 24Z" fill="#8d6248" ${st(2.2)}/><path d="M4 24 H44 L39 43 H9Z" fill="#c98f5f" ${st(2.4)}/>`),
  shop: svg(`<path d="M10 16 H38 L41 43 H7Z" fill="#ffc9dc" ${st(2.4)}/><path d="M17 20 V12 Q17 5 24 5 Q31 5 31 12 V20" fill="none" ${st(2.4)}/>${lotus(24, 30, 18, '#fff')}`), sound: svg(`<path d="M6 20 H42 Q38 40 24 40 Q10 40 6 20Z" fill="#ffd36e" ${st(2.4)}/><ellipse cx="24" cy="20" rx="18" ry="5" fill="#e0a83c" ${st(2.2)}/>${star(37, 9, 5)}`), yoga: svg(`<circle cx="24" cy="16" r="10" fill="#ffd95e" ${st(2.2)}/><path d="M4 26 q7 -4 14 0 t14 0 t12 0 V38 H4Z" fill="#7fcbe8" ${st(2)}/><path d="M6 40 H42 V45 H6Z" fill="#c6a8f0" ${st(2)}/>`),
};
const DECOR_PIC = {
  lanterns: svg(`<ellipse cx="24" cy="24" rx="14" ry="15" fill="#ffb3c7" ${st(2.4)}/><path d="M16 9 H32 M16 39 H32 M24 39 V46 M24 3 V9 M18 11 Q12 24 18 37 M30 11 Q36 24 30 37" fill="none" ${st(2)}/>`), bamboo: svg([12, 24, 36].map((x, i) => `<path d="M${x} 45 V${8 - (i % 2) * 5}" stroke="${O}" stroke-width="9"/><path d="M${x} 44 V${9 - (i % 2) * 5}" stroke="#9fd08a" stroke-width="5"/><path d="M${x - 4} ${20 + i * 4} h8 M${x - 4} ${34 - i * 2} h8" ${st(1.6)}/>`).join('')),
  chimes: svg(`<path d="M8 12 H40 M24 3 V12" ${st(3)}/>${[13, 20, 28, 35].map((x, i) => `<path d="M${x} 14 V${32 + (i % 2) * 9}" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${x} 15 V${31 + (i % 2) * 9}" stroke="#ffd36e" stroke-width="3" stroke-linecap="round"/>`).join('')}`), koi: svg(`<ellipse cx="24" cy="24" rx="21" ry="19" fill="#8fd3ea" ${st(2.2)}/><path d="M9 25 Q20 12 32 22 L40 15 V33 L32 27 Q20 36 9 25Z" fill="#ff9a5e" ${st(2)}/><circle cx="15" cy="23" r="1.8" fill="${O}"/>`),
  statue: svg(`<path d="M13 12 Q8 4 15 3 M35 12 Q40 4 33 3" fill="none" ${st(2.4)}/><ellipse cx="24" cy="20" rx="16" ry="13" fill="#d8d3dc" ${st(2.4)}/><path d="M14 19 q3 3 6 0 M28 19 q3 3 6 0" fill="none" ${st(2)}/><path d="M8 34 H40 V44 H8Z" fill="#cbc5d2" ${st(2.4)}/>${flower(35, 9, 6, '#ffc4d8')}`), fall: svg(`<path d="M5 44 V12 Q14 3 24 6 Q36 3 43 12 V44Z" fill="#c9c3cf" ${st(2.4)}/><path d="M16 9 H32 V44 H16Z" fill="#bfe9f7" ${st(1.8)}/><path d="M21 14 V40 M27 12 V36" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
};
export function roomsCard(at = -1) {
  const s = G.state; const h = K.sp(s); const list = ROOMS.filter((r) => at < 0 || !h.rooms[r.id]);
  const m = show(`<h2>Rooms</h2>${at < 0 ? '<div class="btns"><button class="pill go" id="spaMove">Move and paint rooms</button></div>' : '<p style="text-align:center">What shall we open here?</p>'}${list.map((r) => row(ROOM_PIC[r.id], esc(r.name), esc(h.rooms[r.id] ? r.short : r.what), h.rooms[r.id] ? owned : buyBtn(`room:${r.id}`, r.cost, s))).join('')}
    ${at < 0 ? `<h3 class="hsp-h">Hot spring garden <small>Each one makes the spa calmer</small></h3>${DECOR.map((d) => row(DECOR_PIC[d.id], esc(d.name), '', h.decor[d.id] ? owned : buyBtn(`decor:${d.id}`, d.cost, s))).join('')}` : ''}${X}`);
  const mv = m.querySelector('#spaMove'); if (mv) mv.onclick = () => { play('pop'); K.startMove(); };
  m.querySelectorAll('[data-buy]').forEach((b) => { b.onclick = () => {
    const [t, id] = b.dataset.buy.split(':'); const r = (t === 'room' ? ROOMS : DECOR).find((x) => x.id === id); const box = t === 'room' ? h.rooms : h.decor; if (box[id] || s.money < r.cost) return; box[id] = Date.now(); if (t === 'room') sim.place(h, id, at); spent(r.cost); play('yay'); confetti(50);
    if (at >= 0) closeModal(); else again(m, roomsCard); const fresh = RITUALS.filter((q) => q.room === id && !q.season && q.lvl <= K.level(h)); toast(t === 'room' ? `The <b>${esc(r.name.toLowerCase())}</b> is open!${fresh.length ? ` New on the menu: ${esc(fresh.map((q) => q.name).join(' and '))}.` : ''}` : `<b>${esc(r.name)}</b>. Aaah, so peaceful.`, 3000);
  }; });
}
export function poolCard(n) {
  const s = G.state; const h = K.sp(s); const p = POOLS[n]; const need = h.spots.length / 2;
  const m = show(`<h2>${p.name}</h2><p style="text-align:center">This corner of the garden is waiting for a hot spring. Room for two more guests to soak after their rituals, each with a thank-you.</p>${n > need ? `<p class="hint" style="text-align:center">Dig the ${POOLS[need].name} first.</p>` : ''}<div class="btns bay-btns"><button class="pill go" id="spaDig" ${n > need || s.money < p.cost ? 'disabled' : ''}>Dig it for ${ico('coin')} ${money(p.cost)}</button><button class="pill" id="spaX">Close</button></div>`);
  m.querySelector('#spaDig').onclick = () => { if (s.money < p.cost || h.spots.length / 2 !== n) return; h.spots.push(null, null); closeModal(); spent(p.cost); play('yay'); confetti(60); toast(`The <b>${p.name}</b> is bubbling away!`, 2600); };
}

// ---------- the herb garden and the laundry ----------
export function gardenCard() {
  const s = G.state; const h = K.sp(s); const now = Date.now(); const c = POT_COST[h.pots.length];
  const m = show(`<h2>Herb garden</h2><p style="text-align:center">Each ritual uses two kinds of herb. A pot takes ${GROW_MINS} minutes and gives ${PICK}.</p><div class="spa-herbs">${Object.keys(HERBS).map((k) => `<div class="${h.herbs[k] ? '' : 'out'}">${herbSVG(k)}<b>${HERBS[k]}</b><small>${h.herbs[k]}/${HERB_MAX}</small></div>`).join('')}</div>
    ${h.pots.some((p) => sim.ripe(p, now) && h.herbs[p.k] < 12) ? '<div class="btns"><button class="pill go" id="spaPickAll">Pick everything that is ready</button></div>' : ''}<h3 class="hsp-h">Pots <small>Tap a herb to plant it instead</small></h3>
    ${h.pots.map((p, i) => { const g = sim.grown(p, now); return `<div class="spa-pot"><div class="spa-pottop"><b>Pot ${i + 1}: ${HERBS[p.k]}</b><small>${g >= 1 ? 'Ready!' : `${Math.ceil((1 - g) * GROW_MINS)} min`}</small></div>${gauge(g * 100)}<div class="spa-seeds">${Object.keys(HERBS).map((k) => `<button data-seed="${i}:${k}" class="${k === p.k ? 'on' : ''}" aria-label="Plant ${HERBS[k]}">${herbSVG(k)}</button>`).join('')}</div></div>`; }).join('')}
    ${c ? row(svg(`<path d="M8 18 H40 L34 44 H14Z" fill="#ffb48a" ${st(2.4)}/><path d="M24 14 V4 M19 9 h10" ${st(3)}/>`), 'Another pot', 'Grow more at once', buyBtn('pot:1', c, s)) : ''}<p class="hint" style="text-align:center">Run out, and we send to the market for it. That costs 10% of the guest's thank-you.${h.staff.sage ? ' Sage picks whatever is ready.' : ''}</p>${X}`);
  m.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.id === 'spaPickAll') { let n = 0; h.pots.forEach((p) => { if (sim.ripe(p) && h.herbs[p.k] < HERB_MAX) n += sim.pickPot(h, p); }); save(); play(n ? 'chime' : 'tap'); K.redraw(); again(m, gardenCard); toast(n ? `Picked <b>${n}</b> herbs. They smell wonderful!` : 'The baskets are already full of those.', 1800); return; }
    if (b.dataset.seed) { const [i, k] = b.dataset.seed.split(':'); const p = h.pots[+i]; if (p.k === k) return; if (sim.ripe(p)) sim.pickPot(h, p); p.k = k; p.t = Date.now(); save(); play('pop'); K.redraw(); again(m, gardenCard); return; }
    if (b.dataset.buy) { if (s.money < c || !c) return; const k = Object.keys(HERBS).find((x) => !h.pots.some((p) => p.k === x)) || 'rose'; h.pots.push({ k, t: Date.now() }); spent(c); play('yay'); again(m, gardenCard); }
  };
}
export function laundryCard() {
  const h = K.sp(); const w = h.tow; const mins = Math.max(1, Math.ceil((w.end - Date.now()) / 60000));
  const m = show(`<h2>The laundry</h2><div class="spa-wash">${svg(`<rect x="6" y="3" width="36" height="42" rx="6" fill="#fff" ${st(2.4)}/><circle cx="24" cy="27" r="12" fill="#bfe3f7" ${st(2.4)}/>${w.wash ? `<g class="spa-spin"><path d="M16 26 q8 -8 16 0 q-3 9 -8 9 q-6 0 -8 -9Z" fill="#ffc9dc" ${st(1.4)}/></g>` : ''}<path d="M11 9 h10" ${st(2.4)}/><circle cx="35" cy="9" r="2.6" fill="${w.wash ? '#6cc48b' : '#ffd36e'}" ${st(1.4)}/>`)}</div>
    <div class="spa-towels"><span><b>${w.clean}</b>fluffy</span><span><b>${w.wash}</b>in the wash</span><span><b>${w.used}</b>in the basket</span></div>
    <div class="btns"><button class="pill go" id="spaWash" ${w.wash || !w.used ? 'disabled' : ''}>${w.wash ? `Spinning, about ${mins} min left` : w.used ? 'Wash the towels' : 'Nothing to wash'}</button></div><p class="hint" style="text-align:center">There are ${TOWELS} towels, and every paid guest needs one. Without it she drip-dries, and pays 5% less.${h.staff.suds ? ' Suds keeps the washing going for you.' : ''}</p>${X}`);
  m.querySelector('#spaWash').onclick = () => { if (!sim.startWash(h)) return; save(); play('pop'); K.redraw(); laundryCard(); };
}

// ---------- the team ----------
const SOAK_GAP = 2 * 3600000;
export function teamCard() {
  const s = G.state; const h = K.sp(s); const today = new Date().toDateString();
  const m = show(`<h2>The team</h2>${STAFF.map((x) => {
    const c = h.staff[x.id] && h.crew[x.id]; if (!c) return row(K.staffSVG(x.id), `${esc(x.name)} <small>${esc(x.job)}</small>`, esc(x.what), buyBtn(x.id, x.cost, s));
    const l = sim.skillOf(h, x.id); const tired = c.e < sim.TIRED; const ready = Date.now() - (c.so || 0) >= SOAK_GAP && c.e < 95;
    return `<div class="hsp-crew"><div class="hsp-crewtop"><div class="hsp-rowpic moo">${K.staffSVG(x.id, c.nap || tired ? 'sleepy' : 'happy')}</div><div class="grow"><div class="name">${esc(x.name)} <small>${esc(x.job)}</small></div><div class="hsp-mood ${c.nap ? 'off' : ''}">${c.nap ? 'Having a nap' : tired ? 'Tired, and going slowly' : 'Humming a little tune'}</div></div></div>
      <div class="hsp-two"><span>Energy</span>${gauge(c.e, tired ? '#ff9a8a' : '#8fd3a5')}<b>${Math.round(c.e)}%</b><span>Skill</span>${gauge(l >= 5 ? 100 : ((c.x - SKILL_AT[l - 1]) / (SKILL_AT[l] - SKILL_AT[l - 1])) * 100, '#c6a8f0')}<b>${l}/5</b></div><p class="sub">${esc(x.skill)}</p>
      <div class="hsp-shift"><button data-soak="${x.id}" ${ready ? '' : 'disabled'}>A soak of her own</button>${l < 5 ? `<button data-train="${x.id}" ${c.tr !== today && s.money >= TRAIN.cost ? '' : 'disabled'}>${c.tr === today ? 'Trained today' : `Train ${money(TRAIN.cost)}`}</button>` : ''}</div></div>`;
  }).join('')}<p class="hint" style="text-align:center">Everybody naps when they are worn out. A soak perks them up by 30%, every two hours.${h.staff.willow ? `<br>Willow has pampered ${h.wilN || 0} guests on her own.` : ''}</p>${X}`);
  m.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.buy) { const x = STAFF.find((q) => q.id === d.buy); K.tick(); if (h.staff[x.id] || s.money < x.cost) return; h.staff[x.id] = Date.now(); sim.simState(h); spent(x.cost); play('yay'); confetti(50); again(m, teamCard); toast(`<b>${esc(x.name)}</b> has joined the team!`, 2600); } else if (d.soak) { const c = h.crew[d.soak]; c.e = Math.min(100, c.e + 30); c.so = Date.now(); if (c.e >= 40) c.nap = 0; play('pat'); burstAt(b, 'heart', 7); save(); K.redraw(); again(m, teamCard); } else if (d.train) { const c = h.crew[d.train]; if (s.money < TRAIN.cost || c.tr === today) return; const was = sim.skillOf(h, d.train); c.x += TRAIN.hours; c.tr = today; spent(TRAIN.cost); play('chime'); again(m, teamCard); const l = sim.skillOf(h, d.train); if (l > was) toast(`${esc(STAFF.find((q) => q.id === d.train).name)} is now skill level ${l}!`, 2200); }
  };
}

// ---------- the rating ----------
export function ratingCard() {
  const h = K.sp(); const r = sim.rating(h); const L = K.levelInfo(h.xp); const extra = sim.ratingGuests(h); const pay = Math.round((sim.ratingPay(h) - 1) * 100);
  const line = (n, v, tip) => `<div class="hsp-rateline"><b>${n}</b>${gauge(v, v < 40 ? '#ff9a8a' : v < 70 ? '#ffd36e' : '#8fd3a5')}<small>${tip}</small></div>`; const next = RITUALS.filter((q) => !q.season && q.lvl === L.l + 1);
  show(`<h2>How calm is it?</h2><div class="hsp-bigrate">${lotusRow(r.stars)}</div><p style="text-align:center"><b>Guests pay ${Math.abs(pay)}% ${pay >= 0 ? 'more' : 'less'}</b>${extra ? `, and ${extra} extra paid guests come each day` : ''}.<br>${r.stars < 4 ? 'Reach 4 lotuses for 2 more paid guests a day.' : r.stars < 5 ? 'Reach 5 lotuses for 4 more paid guests a day.' : 'The calmest spa by the whole sea!'}</p>
    ${line('Happy guests', r.parts.happy, 'Steady hooves and the right ritual')}${line('Calm', r.parts.calm, 'More rooms and garden pieces')}${line('Fluffy towels', r.parts.towels, 'Keep the washing going')}${line('Herb garden', r.parts.garden, 'At least 4 of every herb')}${line('Team', r.parts.team, 'A soak now and then')}
    <h3 class="hsp-h">Spa level ${L.l} <small>${L.need ? `${L.have}/${L.need}` : 'The very top!'}</small></h3>${gauge(L.need ? (L.have / L.need) * 100 : 100, '#ff9fb8')}${next.length ? `<p class="hint" style="text-align:center">Next level: ${esc(next.map((q) => q.name).join(' and '))}</p>` : ''}<p class="hint" style="text-align:center">${h.done} guests pampered so far.</p>${X}`);
}

// ---------- the guest book ----------
export function bookCard(tab = 'menu') {
  const h = K.sp(); const tabs = `<div class="spa-tabs">${[['menu', 'Menu'], ['guests', 'Guests'], ['looks', 'Makeovers']].map(([id, n]) => `<button data-t="${id}" class="${id === tab ? 'on' : ''}">${n}</button>`).join('')}</div>`; let body = '';
  if (tab === 'menu') {
    const lv = K.level(h); body = `<div class="spa-sig">${h.sig ? `<b>${esc(h.sig.n)}</b><small>${esc(h.sig.do.map((k) => STEPS[k].name).join(', '))}</small>` : `<b>Your own ritual</b><small>${lv >= SIG_LVL ? 'Pick a name and three or four treatments, and offer it to guests who want a surprise.' : `Reach spa level ${SIG_LVL} to put one of your own on the menu.`}</small>`}${lv >= SIG_LVL ? `<button class="pill small go" id="spaSig">${h.sig ? 'Change it' : 'Create it'}</button>` : ''}</div>
      <div class="spa-menu">${RITUALS.map((r) => { const n = h.menu[r.id] || 0; const l = sim.lotusOf(h, r.id); const ok = K.offers(h, r); const why = r.season && r.season !== hotelSeason() ? `Only in ${HS[r.season].name.toLowerCase()}` : r.lvl > lv ? `Spa level ${r.lvl}` : [r.room, r.also].filter((x) => x && !h.rooms[x]).map((x) => `Needs the ${ROOMS.find((q) => q.id === x).name.toLowerCase()}`)[0]; return `<div class="${ok ? '' : 'lock'}" style="--c:${r.c}"><b>${esc(r.name)}</b><small>${esc(r.do.map((k) => STEPS[k].name).join(', '))}</small><em>${ok ? `<svg viewBox="0 0 72 26">${[0, 1, 2].map((i) => lotus(12 + i * 24, 15, 20, i < l ? ['#e0a06a', '#cfd6e2', '#ffd44f'][l - 1] : '#fff')).join('')}</svg>${l < 3 ? `${n}/${LOTUS_AT[l]} for ${LOTUS_NAMES[l].toLowerCase()}` : 'Golden!'}` : esc(why || '')}</em></div>`; }).join('')}</div><p class="hint" style="text-align:center">Each lotus makes that ritual pay 5% more.</p>`;
  } else if (tab === 'guests') {
    const ids = Object.keys(h.files).sort((a, b) => h.files[b].n - h.files[a].n); body = ids.length ? ids.map((id) => { const f = h.files[id]; const v = sim.favsOf(id); return `<div class="spa-guest"><div class="hsp-face">${K.cowPic(id, 'happy', f.look)}</div><div class="grow"><b>${esc(K.cowOf(id).name)}</b><small>${f.n} visit${f.n === 1 ? '' : 's'}, last for ${esc((ritualOf(f.log[0].r) || { name: 'your own ritual' }).name.toLowerCase())}</small><div class="spa-usual">${moodSVG('scent', v.scent)}${moodSVG('sound', v.sound)}${moodSVG('light', v.light)}<span>${SCENTS[v.scent].name}, ${SOUNDS[v.sound].name.toLowerCase()}, ${LIGHTS[v.light].name.toLowerCase()}</span></div></div></div>`; }).join('') : '<p style="text-align:center">No guests yet. Welcome somebody in from the lounge!</p>';
  } else body = h.cards.length ? `<div class="hsp-pages">${h.cards.map((c) => `<div>${K.cowPic(c.cow, 'happy', c.look)}<b>${esc(K.cowOf(c.cow).name)}</b><small>"${esc(c.say)}"</small></div>`).join('')}</div>` : '<p style="text-align:center">Every guest leaves you a picture of her new look when she goes home.</p>';
  const m = show(`<h2>Guest book</h2>${tabs}${body}${X}`); m.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { play('tap'); bookCard(b.dataset.t); }; }); const g = m.querySelector('#spaSig'); if (g) g.onclick = () => { play('pop'); sigCard(); };
}
// Your own ritual: a name in two halves, and three or four of the treatments you can already do.
export function sigCard(d) {
  const h = K.sp(); const q = d || { a: h.sig ? h.sig.a : 0, b: h.sig ? h.sig.b : 0, do: h.sig ? h.sig.do.slice() : [] }; const known = [...new Set(RITUALS.filter((r) => K.offers(h, r)).flatMap((r) => r.do))]; const name = `${SIG_WORDS[0][q.a]} ${SIG_WORDS[1][q.b]}`;
  // Some treatments only make sense after another one.
  const NEEDS = { cuc: 'mask', wipe: 'mask', gems: 'polish', duck: 'bomb' }; const lack = q.do.filter((k, i) => NEEDS[k] && !q.do.slice(0, i).includes(NEEDS[k])); const messy = (q.do.includes('mask') && !q.do.includes('wipe')) || (['mud', 'foam'].some((k) => q.do.includes(k)) && q.do.lastIndexOf('hose') < Math.max(q.do.indexOf('mud'), q.do.indexOf('foam')));
  const msg = lack.length ? `${STEPS[lack[0]].name} has to come after ${STEPS[NEEDS[lack[0]]].name.toLowerCase()}.` : messy ? (q.do.includes('mask') && !q.do.includes('wipe') ? 'Add Reveal the glow, or she will go home in her mask!' : 'Add Rinse at the end, or she will go home all messy!') : q.do.length < 3 ? `Pick ${3 - q.do.length} more` : 'That sounds heavenly.'; const ok = !lack.length && !messy && q.do.length >= 3;
  const m = show(`<h2>Your own ritual</h2><div class="spa-signame"><button data-n="a" aria-label="Change the first word">↻</button><b>${name}</b><button data-n="b" aria-label="Change the second word">↻</button></div><ol class="spa-sigdo">${[0, 1, 2, 3].map((i) => `<li class="${q.do[i] ? '' : 'un'}">${q.do[i] ? `<button data-off="${i}">${STEPS[q.do[i]].name} ✕</button>` : i === 3 ? 'One more, if you like' : 'Pick a treatment'}</li>`).join('')}</ol><p style="text-align:center"><b>${msg}</b></p><div class="spa-chips">${known.filter((k) => !q.do.includes(k)).map((k) => `<button data-add="${k}" ${q.do.length >= 4 ? 'disabled' : ''}>${STEPS[k].name}</button>`).join('')}</div>
    <div class="btns"><button class="pill go" id="spaSave" ${ok ? '' : 'disabled'}>Put it on the menu</button><button class="pill" id="spaBack">Back</button></div><p class="hint" style="text-align:center">Offer it to guests who say "surprise me". It pays 25% more.</p>`);
  m.onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const t = b.dataset; if (t.n) q[t.n] = (q[t.n] + 1) % SIG_WORDS[0].length; else if (t.off) q.do.splice(+t.off, 1); else if (t.add) q.do.push(t.add); else if (b.id === 'spaBack') { bookCard(); return; } else if (b.id === 'spaSave') { h.sig = { a: q.a, b: q.b, n: name, do: q.do.slice() }; save(); play('yay'); confetti(40); bookCard(); toast(`<b>${esc(name)}</b> is on the menu!`, 2400); return; } play('tap'); again(m, () => sigCard(q)); };
}

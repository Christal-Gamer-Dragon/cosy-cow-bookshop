// The cards you run Buttercup Hospital from: the waiting room with its triage tags, rooms and beds, the team and
// their shifts, supplies, the star rating, the nursery, and the records (patients' files, the notebook, cards).
import { G, save, changed } from './game.js?v=202612280637';
import { esc, money, ico, toast, confetti, burstAt, openModal, closeModal } from './ui.js?v=202612280637';
import { play } from './audio.js?v=202612280637';
import { hotelSeason, HS } from './hotelseason.js?v=202612280637';
import { FINDS, AILMENTS, ailOf, COMFORTS, ROOMS, HALLS, BED_COST, STAFF, SHIFTS, SKILL_AT, TRAIN, SUPPLIES, CRATE, VAN_MINS, LOOKS, TAGS, CALF_CARES, CALF_GAP } from './hospitaldata.js?v=202612280637';
import { toolSVG, lookSVG, comfortSVG, plasterSVG, stickerSVG, flower, heart, star, badge } from './hospitalart.js?v=202612280637';
import * as sim from './hospitalsim.js?v=202612280637';

let K = null; // what hospital.js lends us
export const setDesk = (k) => { K = k; };
export const CARD_COLS = ['#ffd3df', '#d6ecfb', '#fff0b8', '#d8f3e4', '#e8daf9', '#ffe1cc'];
const O = '#6b4a3f';
const X = '<div class="btns"><button class="pill" id="hspX">Close</button></div>';
const owned = '<span class="secret-tag">Yours ✓</span>';
const buyBtn = (key, c, s) => `<button class="buy" data-buy="${key}" ${s.money < c ? 'disabled' : ''}>${ico('coin')} ${money(c)}</button>`;
const mini = (inner) => `<svg viewBox="0 0 48 48">${inner}</svg>`;
const gauge = (n, c = '#8fd3a5') => `<span class="hsp-bar"><i style="width:${Math.max(0, Math.min(100, n))}%;background:${c}"></i></span>`;
function show(html) { const m = openModal(html); const x = m.querySelector('#hspX'); if (x) x.onclick = closeModal; return m; }
const spent = (c) => { G.state.money -= c; save(); changed('money'); K.redraw(); };

// ---------- the waiting room ----------
export function triageCard() {
  const h = K.ho(); const rows = h.wait.map((p, i) => {
    const chips = (p.v || [0, 0, 0]).map((n, k) => `<span class="v${n}">${LOOKS[k][n]}</span>`).join(''); const right = p.tag === K.urgency(p);
    return `<div class="hsp-tri ${p.tag === undefined ? '' : `t${p.tag}`}"><div class="hsp-face">${K.cowPic(p.cow, 'normal', lookSVG(p.a))}</div><div class="grow"><b>${esc(K.cowOf(p.cow).name)}</b>${h.files[p.cow] ? `<small>Visit ${h.files[p.cow].n + 1}</small>` : '<small>New here</small>'}<div class="hsp-looks">${chips}</div></div>
      ${p.ok ? '' : `<div class="hsp-tags">${TAGS.map((t, n) => `<button data-tag="${i}:${n}" class="t${n} ${p.tag === n ? 'on' : ''}">${t}</button>`).join('')}</div>`}${p.tag !== undefined || p.ok ? `<div class="hsp-triend"><small>${p.ok ? 'Her care plan is ready' : right ? 'Just right!' : 'Hmm, look at her chips again'}</small><button class="pill small go" data-see="${i}">${p.ok ? 'Carry on' : 'See her'}</button></div>` : ''}</div>`;
  }).join('');
  const m = show(`<h2>Waiting room</h2>${h.amb ? '<button class="pill go hsp-ambnote" id="hspAmb">🚑 The ambulance is outside! Go now</button>' : ''}<p class="hsp-rule"><span class="t2">Any red: First</span><span class="t1">Any yellow: Soon</span><span class="t0">All green: Can wait</span></p>${rows}<p class="hint" style="text-align:center">Tag a cow, then see the most urgent one first. The right tag and the right order pay 10% more.</p>${X}`);
  m.onclick = (e) => {
    const t = e.target.closest('[data-tag]'); const g = e.target.closest('[data-see]'); if (e.target.closest('#hspAmb')) { closeModal(); K.ambulance(); return; }
    if (t) { const [i, n] = t.dataset.tag.split(':').map(Number); const p = h.wait[i]; if (!p) return; p.tag = n; save(); play(n === K.urgency(p) ? 'chime' : 'tap'); const y = m.scrollTop; K.redraw(); triageCard(); m.scrollTop = y; } else if (g) { const p = h.wait[+g.dataset.see]; closeModal(); play('pop'); K.exam(p); }
  };
}

// ---------- rooms and beds ----------
const ROOM_PIC = () => ({ xray: toolSVG('xray'), rest: comfortSVG('cocoa'), pharm: comfortSVG('bottle'), play: comfortSVG('teddy'), eye: toolSVG('light'), roof: `<svg viewBox="0 0 24 24">${flower(12, 12, 10, '#ff9fb8')}</svg>`, er: mini(badge(24, 26, 40)), mat: mini(`<path d="M6 22 H42 V34 Q42 42 34 42 H14 Q6 42 6 34Z" fill="#ffd3df" stroke="${O}" stroke-width="2.4"/><path d="M15 23 v18 M24 23 v19 M33 23 v18" stroke="#fff" stroke-width="3"/>${heart(24, 13, 13, '#ff7d9c', O)}`), dent: mini(`<path d="M10 11 q14 -9 28 0 q5 10 -2 20 q-3 12 -7 0 q-5 -5 -10 0 q-4 12 -7 0 q-7 -10 -2 -20Z" fill="#fff" stroke="${O}" stroke-width="2.4"/>${star(33, 13, 5)}`), fish: mini(`<path d="M5 25 Q16 9 32 21 L43 12 V37 L32 28 Q16 41 5 25Z" fill="#ff9a5e" stroke="${O}" stroke-width="2.2"/><circle cx="14" cy="23" r="2.4" fill="${O}"/>`), snack: comfortSVG('cookie'), read: comfortSVG('book'), green: mini(`<path d="M24 26 C8 24 6 10 10 5 C20 8 24 16 24 26 C24 14 32 4 40 6 C42 18 34 26 24 26Z" fill="#8fcf98" stroke="${O}" stroke-width="2.2"/><path d="M13 26 H35 L32 43 H16Z" fill="#ffb48a" stroke="${O}" stroke-width="2.2"/>`) });
export function roomsCard(at = -1) {
  const s = G.state; const h = K.ho(s); const bc = BED_COST[h.beds.length]; const pic = ROOM_PIC(); const room = sim.floorsOf(h) < sim.MAX_FLOORS || h.grid.includes('');
  const row = (id, name, sub, btn) => `<div class="row"><div class="hsp-rowpic">${pic[id] || comfortSVG('blanket')}</div><div class="grow"><div class="name">${name}</div><div class="sub">${esc(sub)}</div></div>${btn}</div>`;
  const m = show(`<h2>Rooms and beds</h2>${at < 0 ? '<div class="btns"><button class="pill go" id="hspMove">Move things around</button></div>' : '<p style="text-align:center">What shall we build here?</p>'}
    ${at < 0 ? row('bed', `Ward beds <small>${h.beds.length}/6</small>`, 'One more patient tucked in at a time, each with a thank-you.', bc ? buyBtn('bed:1', bc, s) : owned) : ''}
    ${ROOMS.filter((r) => at < 0 || (!h.rooms[r.id] && r.id !== 'roof')).map((r) => row(r.id, esc(r.name), h.rooms[r.id] ? r.short : r.what, h.rooms[r.id] ? owned : buyBtn(`room:${r.id}`, r.cost, s))).join('')}
    <h3 class="hsp-h">Hallways <small>Each one makes it cosier</small></h3>${HALLS.map((r) => row(r.id, r.name, h.grid.includes(r.id) ? 'In your hospital. Move it wherever you like.' : 'Something nice to walk past.', h.grid.includes(r.id) ? owned : room ? buyBtn(`hall:${r.id}`, r.cost, s) : '')).join('')}${X}`);
  const mv = m.querySelector('#hspMove'); if (mv) mv.onclick = () => { play('pop'); K.startMove(); };
  m.querySelectorAll('[data-buy]').forEach((el) => { el.onclick = () => {
    const [t, id] = el.dataset.buy.split(':'); K.tick(); let c; let say;
    if (t === 'bed') { c = BED_COST[h.beds.length]; if (!c || s.money < c) return; h.beds.push(null); sim.simState(h); say = 'A cosy new bed is in the ward!'; } else {
      const r = [...ROOMS, ...HALLS].find((x) => x.id === id); if (h.rooms[id] || h.grid.includes(id) || s.money < r.cost) return; c = r.cost; if (t === 'room') h.rooms[id] = Date.now(); if (id !== 'roof') sim.place(h, id, at); say = t === 'room' ? `The <b>${esc(r.name)}</b> is open!` : `The <b>${esc(r.name.toLowerCase())}</b> looks lovely!`;
    }
    spent(c); play('yay'); confetti(50); if (at >= 0) closeModal(); else { const y = m.scrollTop; roomsCard(); m.scrollTop = y; } toast(say, 2600);
  }; });
}

// ---------- the team ----------
const COCOA_GAP = 2 * 3600000;
export function teamCard() {
  const s = G.state; const h = K.ho(s);
  const m = show(`<h2>The team</h2>${STAFF.map((x) => {
    const c = h.staff[x.id] && h.crew[x.id]; if (!c) return `<div class="row"><div class="hsp-rowpic moo">${K.staffSVG(x.id)}</div><div class="grow"><div class="name">${esc(x.name)} <small>${esc(x.job)}</small></div><div class="sub">${esc(x.what)}</div></div>${buyBtn(`staff:${x.id}`, x.cost, s)}</div>`;
    const l = sim.skillOf(h, x.id); const on = sim.working(h, x.id); const tired = c.e < sim.TIRED; const trained = c.tr === new Date().toDateString(); const cocoa = Date.now() - (c.co || 0) >= COCOA_GAP;
    return `<div class="hsp-crew"><div class="hsp-crewtop"><div class="hsp-rowpic moo">${K.staffSVG(x.id, on && !tired ? 'happy' : 'sleepy')}</div><div class="grow"><div class="name">${esc(x.name)} <small>${esc(x.job)}</small></div><div class="hsp-mood ${on ? '' : 'off'}">${c.nap ? 'Worn out and napping' : on ? (tired ? 'Tired, and working slowly' : 'On shift') : 'Resting until the next shift'}</div></div></div>
      <div class="hsp-two"><span>Energy</span>${gauge(c.e, tired ? '#ff9a8a' : '#8fd3a5')}<b>${Math.round(c.e)}%</b><span>Skill</span>${gauge(l >= 5 ? 100 : ((c.x - SKILL_AT[l - 1]) / (SKILL_AT[l] - SKILL_AT[l - 1])) * 100, '#c6a8f0')}<b>${l}/5</b></div><p class="sub">${esc(x.skill)}</p>
      <div class="hsp-shift">${Object.entries(SHIFTS).map(([k, n]) => `<button data-shift="${x.id}:${k}" class="${c.s === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="hsp-shift"><button data-cocoa="${x.id}" ${cocoa && c.e < 95 ? '' : 'disabled'}>☕ Cocoa break</button>${l < 5 ? `<button data-train="${x.id}" ${!trained && s.money >= TRAIN.cost ? '' : 'disabled'}>${trained ? 'Trained today' : `📚 Train ${money(TRAIN.cost)}`}</button>` : ''}</div></div>`;
  }).join('')}<p class="hint" style="text-align:center">Day shift is 6 am to 6 pm, night shift 6 pm to 6 am. Everybody rests when they are off. Working both wears them out.${h.staff.barley ? `<br>Dr Barley has seen ${h.docSeen || 0} patients on his own.` : ''}</p>${X}`);
  m.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; const y = m.scrollTop; const again = () => { save(); K.redraw(); teamCard(); m.scrollTop = y; };
    if (d.buy) { const x = STAFF.find((q) => q.id === d.buy.split(':')[1]); K.tick(); if (h.staff[x.id] || s.money < x.cost) return; h.staff[x.id] = Date.now(); sim.simState(h); spent(x.cost); play('yay'); confetti(50); again(); toast(`<b>${esc(x.name)}</b> has joined the team!`, 2600); } else if (d.shift) { const [id, k] = d.shift.split(':'); K.tick(); h.crew[id].s = k; play('tap'); again(); } else if (d.cocoa) { const c = h.crew[d.cocoa]; c.e = Math.min(100, c.e + 30); c.co = Date.now(); if (c.e >= 30) c.nap = 0; play('pat'); burstAt(b, 'heart', 7); again(); } else if (d.train) { const c = h.crew[d.train]; if (s.money < TRAIN.cost) return; const was = sim.skillOf(h, d.train); c.x += TRAIN.hours; c.tr = new Date().toDateString(); spent(TRAIN.cost); play('chime'); again(); const l = sim.skillOf(h, d.train); if (l > was) toast(`${esc(STAFF.find((q) => q.id === d.train).name)} is now skill level ${l}!`, 2200); }
  };
}

// ---------- supplies ----------
const SUP_PIC = () => ({ syrup: mini(`<path d="M18 5 H30 V13 Q38 17 38 25 V43 H10 V25 Q10 17 18 13Z" fill="#c3a0f0" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><rect x="16" y="3" width="16" height="7" rx="2" fill="#e3b47c" stroke="${O}" stroke-width="2"/><rect x="14" y="25" width="20" height="12" rx="2" fill="#fff" stroke="${O}" stroke-width="1.6"/>`), cream: mini(`<rect x="8" y="16" width="32" height="26" rx="6" fill="#bfe8d6" stroke="${O}" stroke-width="2.4"/><rect x="6" y="8" width="36" height="10" rx="4" fill="#fff" stroke="${O}" stroke-width="2.4"/>${heart(24, 29, 13, '#fff')}`), bandage: mini(`<rect x="8" y="12" width="32" height="28" rx="7" fill="#fff" stroke="${O}" stroke-width="2.4"/><ellipse cx="24" cy="14" rx="16" ry="7" fill="#fbf1e6" stroke="${O}" stroke-width="2.4"/><ellipse cx="24" cy="14" rx="6" ry="2.6" fill="#e3c9b0" stroke="${O}" stroke-width="1.6"/>`), plaster: plasterSVG('hearts'), comfort: comfortSVG('icepack') });
export function suppliesCard() {
  const s = G.state; const h = K.ho(s); const cost = K.crateCost(s); const cap = sim.shelf(h); const pic = SUP_PIC();
  const m = show(`<h2>Supplies</h2><p style="text-align:center">A crate of ${CRATE} costs ${money(cost)}. The van takes about ${VAN_MINS} minutes.</p>${Object.entries(SUPPLIES).map(([k, n]) => { const c = sim.coming(h, k); return `<div class="row"><div class="hsp-rowpic">${pic[k]}</div><div class="grow"><div class="name">${n} <small>${h.sup[k]}/${cap}</small></div>${gauge((h.sup[k] / cap) * 100, h.sup[k] <= 2 ? '#ff9a8a' : '#8fd3a5')}${c ? `<div class="sub">${c * CRATE} more on the van</div>` : h.sup[k] <= 2 ? '<div class="sub"><b>Running low</b></div>' : ''}</div><button class="buy" data-k="${k}" ${sim.canOrder(h, k) && s.money >= cost ? '' : 'disabled'}>${sim.canOrder(h, k) ? 'Order' : 'Full'}</button></div>`; }).join('')}
    ${h.staff.fern ? `<div class="btns"><button class="pill ${h.auto ? 'go' : ''}" id="hspAuto">${h.auto ? '✓ Fern orders when things run low' : 'Ask Fern to order for me'}</button></div>` : '<p class="hint" style="text-align:center">Hire Fern, and she can do the ordering.</p>'}<p class="hint" style="text-align:center">If something runs out, we borrow it from next door for 10% of that patient's thank-you.</p>${X}`);
  m.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { if (s.money < cost || !sim.canOrder(h, b.dataset.k)) return; const y = m.scrollTop; sim.order(h, b.dataset.k); play('pop'); spent(cost); suppliesCard(); m.scrollTop = y; }; });
  const a = m.querySelector('#hspAuto'); if (a) a.onclick = () => { h.auto = h.auto ? 0 : 1; play('tap'); save(); suppliesCard(); };
}

// ---------- the star rating ----------
export function ratingCard() {
  const h = K.ho(); const r = sim.rating(h); const L = K.levelInfo(h.xp); const extra = sim.ratingPatients(h); const pay = Math.round((sim.ratingPay(h) - 1) * 100);
  const line = (n, v, tip) => `<div class="hsp-rateline"><b>${n}</b>${gauge(v, v < 40 ? '#ff9a8a' : v < 70 ? '#ffd36e' : '#8fd3a5')}<small>${tip}</small></div>`;
  show(`<h2>Hospital rating</h2><div class="hsp-bigrate">${K.starRow(r.stars)}</div><p style="text-align:center"><b>${pay >= 0 ? `Patients pay ${pay}% more` : `Patients pay ${-pay}% less`}</b>${extra ? `, and ${extra} extra paid patients come each day` : ''}.<br>${r.stars < 4 ? 'Reach 4 stars for 2 more paid patients a day.' : r.stars < 5 ? 'Reach 5 stars for 4 more a day.' : 'The best hospital in the bay!'}</p>
    ${line('Happy patients', r.parts.happy, 'Good care, and the most urgent cow first')}${line('Clean and tidy', r.parts.clean, h.mess.length ? `${h.mess.length} thing${h.mess.length === 1 ? '' : 's'} to tidy: tap ${h.mess.length === 1 ? 'it' : 'them'} in the hospital` : 'Spotless!')}${line('Rested team', r.parts.team, 'Shifts, cocoa and a break room')}${line('Cosy building', r.parts.cosy, 'More rooms and hallway pieces')}${line('Full shelves', r.parts.stock, 'Keep at least five of everything')}
    <p class="hint" style="text-align:center">Hospital level ${L.l}${L.need ? `: ${L.need - L.have} more points to level ${L.l + 1}` : ', the top level!'}. ${h.healed} patient${h.healed === 1 ? '' : 's'} cured, ${h.stars3} with perfect care.</p>${X}`);
}

// ---------- the nursery ----------
const CARES = [['feed', 'Warm bottle', 'water', 'Slurp, slurp!'], ['rock', 'Rock to sleep', 'blanket', 'What a big yawn!'], ['play', 'Peekaboo', 'teddy', 'Giggles!']];
export function nurseryCard() {
  const h = K.ho(); const now = Date.now();
  const m = show(`<h2>The nursery</h2>${h.calves.length ? h.calves.map((c, i) => { const ready = K.calfReady(c, now); const w = Math.max(1, Math.ceil((c.last + CALF_GAP * 60000 - now) / 60000)); const [, name, pic] = CARES[c.c % 3]; return `<div class="hsp-calf"><div class="hsp-calfpic">${K.calfPic(c.mum, ready ? 'happy' : 'sleepy')}</div><div class="grow"><div class="name">${esc(c.n)}</div><div class="sub">${esc(K.cowOf(c.mum).name)}'s calf</div><div class="hsp-dots">${[0, 1, 2].map((n) => `<i class="${n < c.c ? 'a' : ''}"></i>`).join('')}</div></div>${ready ? `<button class="hsp-care" data-i="${i}">${comfortSVG(pic)}<b>${name}</b></button>` : `<small>Napping for ${w} more minute${w === 1 ? '' : 's'}</small>`}</div>`; }).join('') : '<p style="text-align:center">The cribs are empty just now. Look out for a mum with two heartbeats in the waiting room.</p>'}
    <p class="hint" style="text-align:center">After three visits a calf is ready to go home with mum. ${h.born} ${h.born === 1 ? 'calf' : 'calves'} welcomed so far.</p>${X}`);
  m.querySelectorAll('.hsp-care').forEach((b) => { b.onclick = () => {
    const c = h.calves[+b.dataset.i]; if (!c || !K.calfReady(c)) return; const say = CARES[c.c % 3][3]; c.c += 1; c.last = Date.now(); G.state.hearts += 1; play('pat'); burstAt(b, 'heart', 9);
    if (c.c >= CALF_CARES) { h.calves.splice(+b.dataset.i, 1); G.state.hearts += 5; play('yay'); confetti(60); toast(`<b>${esc(c.n)}</b> is off home with ${esc(K.cowOf(c.mum).name)}! +6 hearts`, 3000); } else toast(`${say} +1 heart`, 1500);
    save(); changed('hearts'); K.redraw(); nurseryCard();
  }; });
}

// ---------- records: files, the notebook and thank-you cards ----------
const FILE_WHEN = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
export function recordsCard(tab = 'files') {
  const h = K.ho(); const tabs = `<div class="hsp-shift hsp-tabs">${[['files', 'Patients'], ['book', 'Notebook'], ['cards', 'Cards']].map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>`; let body;
  if (tab === 'files') { const l = Object.entries(h.files).sort((a, b) => b[1].log[0].t - a[1].log[0].t); body = l.length ? `<div class="hsp-pages">${l.map(([id, f]) => `<button data-cow="${id}">${K.cowPic(id, 'happy')}<b>${esc(K.cowOf(id).name)}</b><small>${f.n} visit${f.n === 1 ? '' : 's'}</small></button>`).join('')}</div>` : '<p style="text-align:center">Every cow you look after gets her own file here.</p>'; } else if (tab === 'book') body = notebook(h); else body = h.cards.length ? `<div class="hsp-cards">${h.cards.map((c) => cardHTML(c)).join('')}</div>` : '<p style="text-align:center">No cards yet. Every patient leaves one when she goes home.</p>';
  const m = show(`<h2>Records</h2>${tabs}${body}${X}`); m.onclick = (e) => { const t = e.target.closest('[data-tab]'); const c = e.target.closest('[data-cow]'); if (t) { play('tap'); recordsCard(t.dataset.tab); } else if (c) { play('tap'); fileCard(c.dataset.cow, true); } };
}
export function fileCard(id, back = false) {
  const h = K.ho(); const f = h.files[id]; if (!f) return; const fav = sim.favOf(id);
  const m = show(`<h2>${esc(K.cowOf(id).name)}</h2><div class="hsp-hello">${K.cowPic(id, 'happy')}</div><div class="hsp-fav">${comfortSVG(fav)}<span>Likes best: <b>${COMFORTS[fav]}</b><br><small>Give it to her for an extra heart.</small></span></div>
    <h3 class="hsp-h">Visits <small>${f.n} so far</small></h3>${f.log.map((v) => `<div class="hsp-visit"><span>${FILE_WHEN(v.t)}</span><b>${esc(ailOf(v.a).name)}</b><i>${'★'.repeat(v.s)}</i></div>`).join('')}<div class="btns"><button class="pill" id="hspX">${back ? 'Back' : 'Close'}</button></div>`);
  if (back) m.querySelector('#hspX').onclick = () => recordsCard('files');
}
function notebook(h) {
  const L = K.levelInfo(h.xp); const met = AILMENTS.filter((a) => h.book[a.id]).length;
  return `<div class="hsp-pages">${AILMENTS.map((a) => { const b = h.book[a.id]; const why = a.season && a.season !== hotelSeason() ? `${HS[a.season].name} only` : a.back ? 'A cow who comes back' : a.lvl > L.l ? `Level ${a.lvl}` : a.room && !h.rooms[a.room] ? `Needs: ${ROOMS.find((r) => r.id === a.room).name}` : 'Could turn up any time'; return b ? `<div>${K.cowPic('strawberry', 'normal', lookSVG(a.id))}<b>${esc(a.name)}</b><small>${Object.entries(a.find).map(([t, f]) => esc(FINDS[t][f])).join(', ') || 'All just right'}</small><em>Cured ${b.n}${b.s3 ? ` · ${b.s3} perfect` : ''}</em></div>` : `<div class="un"><span>?</span><b>Not met yet</b><small>${esc(why)}</small></div>`; }).join('')}</div><p class="hint" style="text-align:center">${met} of ${AILMENTS.length} met. Each new one gives 5 hearts, and meeting all of the all-year ones gives 100 more.</p>`;
}
export function cardHTML(c, big) { const a = ailOf(c.a); return `<div class="hsp-card ${big ? 'big' : ''}" style="background:${CARD_COLS[(c.a.length + c.cow.length) % 6]}"><i>${stickerSVG(c.k)}</i><p>Dear Doctor,<br>${esc(a.thanks)}</p><small>Love, ${esc(K.cowOf(c.cow).name)}</small></div>`; }

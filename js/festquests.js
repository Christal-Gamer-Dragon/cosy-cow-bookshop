// Festivals all over town. While a festival (or a weekend fair) is on:
//  - Festival quests: five little goals from all over town (sell books, pat cows, sell flowers, serve
//    tea, take a festival photo…). Each gives tokens and hearts; finish all five for the festival finale
//    (fireworks or a lantern parade over town), bonus hearts and a festival outfit for your cow.
//  - Festival decorations in every place: a garland and drifting snow, petals or bats in the shops, the
//    apartment, the garden, the park, Buttercup Bay and on the town map.
import { G, save, changed } from './game.js?v=202612202115';
import { festivalNow, festKey, festivalDaysLeft, giveTokens, festState } from './festcal.js?v=202612202115';
import { esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612202115';
import { play } from './audio.js?v=202612202115';
import { giveWear, wearOf, wearSVG, myCowSVG } from './mycow.js?v=202612202115';
import { overBox } from './weather.js?v=202612202115';

const O = '#6b4a3f';
const tot = (s) => s.totals || {};
// Everything a quest can count. open(s) says whether that part of town is open yet.
const COUNTERS = {
  books: { n: (s) => tot(s).sales || 0, open: () => true, text: (k) => `Sell ${k} books in the bookshop`, icon: '📚', big: 120, small: 50 },
  pats: { n: (s) => tot(s).pats || 0, open: () => true, text: (k) => `Pat ${k} cows`, icon: '🤍', big: 30, small: 12 },
  photo: { n: (s) => (s.snaps && s.snaps.fest) || 0, open: () => true, text: (k) => `Take ${k === 1 ? 'a festival photo' : `${k} festival photos`} (📷 in a place)`, icon: '📷', big: 2, small: 1 },
  cows: { n: (s) => tot(s).cows || 0, open: () => true, text: (k) => `Welcome ${k} customers into the bookshop`, icon: '🐮', big: 100, small: 40 },
  recs: { n: (s) => tot(s).recs || 0, open: () => true, text: (k) => `Help ${k} Curious Cows find a book`, icon: '🔎', big: 5, small: 2 },
  flowers: { n: (s) => (s.fshop && s.fshop.sold) || 0, open: (s) => (s.fshop.sold || 0) > 0, text: (k) => `Sell ${k} flowers at the Flower Shop`, icon: '🌷', big: 25, small: 10 },
  harvest: { n: (s) => (s.garden && s.garden.harvested) || 0, open: (s) => (s.garden.harvested || 0) > 0, text: (k) => `Pick ${k} flowers in the garden`, icon: '🌱', big: 12, small: 5 },
  pets: { n: (s) => ((s.pshop && s.pshop.rescued) || 0) + ((s.pshop && s.pshop.adopted) || 0), open: (s) => !!(s.pshop && s.pshop.opened), text: (k) => `Rescue or rehome ${k} pets`, icon: '🐾', big: 3, small: 1 },
  tea: { n: (s) => (s.tea && s.tea.served) || 0, open: (s) => !!(s.tea && s.tea.built), text: (k) => `Serve ${k} drinks at the tea house`, icon: '🍵', big: 15, small: 6 },
  knit: { n: (s) => (s.yarn && s.yarn.done) || 0, open: (s) => !!(s.yarn && s.yarn.open), text: (k) => `Knit ${k} orders at the Woolly Nook`, icon: '🧶', big: 5, small: 2 },
  baskets: { n: (s) => (s.market && s.market.done) || 0, open: (s) => !!(s.market && s.market.open), text: (k) => `Pack ${k} market baskets`, icon: '🧺', big: 5, small: 2 },
  dishes: { n: (s) => (s.resto && s.resto.served) || 0, open: (s) => (s.resto && s.resto.served) > 0, text: (k) => `Serve ${k} dishes at your restaurant`, icon: '🍽️', big: 10, small: 4 },
  stays: { n: (s) => (s.bay && s.bay.hotel && s.bay.hotel.stays) || 0, open: (s) => !!(s.bay && s.bay.hotel), text: (k) => `Welcome ${k} hotel guests at the Seaview`, icon: '🏨', big: 6, small: 3 },
};
// The outfit piece each festival gives at its finale (weekend fairs share the party hat).
const FEST_WEAR = { winter: 'earmuffs', spooky: 'witch', blossom: 'blossom', summer: 'sailor', sweetheart: 'heartband', summerfair: 'sunflower', harvest: 'acorn' };
const wearFor = (f) => FEST_WEAR[f.id] || (f.weekend ? 'party' : null);
const FINALE_HEARTS = 50; const FAIR_FINALE_HEARTS = 25;

function seeded(key) { let h = 7; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return () => { h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; }; }
// This festival's quest list, made the first time you look (counting starts then).
export function quests(s = G.state, f = festivalNow()) {
  if (!f) return null;
  const st = festState(s); const key = festKey(f);
  if (!st.q || st.q.key !== key) {
    const r = seeded(key);
    const extra = Object.keys(COUNTERS).filter((k) => !['books', 'pats', 'photo'].includes(k) && COUNTERS[k].open(s)).sort(() => r() - 0.5).slice(0, 2);
    const ids = ['books', 'pats', ...extra, 'photo'];
    for (const fb of ['recs', 'cows']) if (ids.length < 5) ids.splice(ids.length - 1, 0, fb);
    st.q = { key, list: ids.slice(0, 5).map((id) => ({ id, goal: f.weekend ? COUNTERS[id].small : COUNTERS[id].big, from: COUNTERS[id].n(s), done: 0 })), finale: 0 };
    save();
  }
  return st.q;
}
export const questProg = (s, q) => Math.min(q.goal, Math.max(0, COUNTERS[q.id].n(s) - q.from));
const reward = (f) => ({ tokens: f.weekend ? 6 : 10, hearts: f.weekend ? 5 : 10 });
// How many quests are finished and not yet claimed (or the finale is waiting).
export function questsReady(s = G.state) {
  const f = festivalNow(); if (!f || !s.settings.tourDone) return 0;
  const Q = quests(s, f);
  const n = Q.list.filter((q) => !q.done && questProg(s, q) >= q.goal).length;
  return n + (Q.list.every((q) => q.done) && !Q.finale ? 1 : 0);
}
let lastReady = 0;
export function checkQuests() {
  const n = questsReady();
  if (n > lastReady) { const f = festivalNow(); toast(`${f.token} A festival quest is done! Claim it in the festival stall (tap the festival bar).`, 3600); }
  lastReady = n;
}
function claim(i) {
  const s = G.state; const f = festivalNow(); if (!f) return;
  const Q = quests(s, f); const q = Q.list[i];
  if (!q || q.done || questProg(s, q) < q.goal) return;
  const r = reward(f); q.done = Date.now();
  giveTokens(s, r.tokens); s.hearts += r.hearts;
  play('yay'); confetti(30); save(); changed('hearts');
  toast(`${f.token} Quest done! +${r.tokens} ${esc(f.tokenName)} and +${r.hearts} ${ico('heart')}`, 3000);
}
function claimFinale(back) {
  const s = G.state; const f = festivalNow(); if (!f) return;
  const Q = quests(s, f); if (!Q.list.every((q) => q.done) || Q.finale) return;
  Q.finale = Date.now();
  const hearts = f.weekend ? FAIR_FINALE_HEARTS : FINALE_HEARTS; s.hearts += hearts;
  const wid = wearFor(f); const newWear = wid && giveWear(wid, s, true);
  const st = festState(s); st.finales = (st.finales || 0) + 1; st.trophies = st.trophies || {}; st.trophies[f.id] = (st.trophies[f.id] || 0) + 1;
  save(); changed('hearts');
  finaleShow(f, () => {
    const w = newWear ? wearOf(wid) : null;
    const m = openModal(`<h2>${f.token} What a festival!</h2><div class="fq-finale-cow">${myCowSVG('happy', w ? { on: { ...(s.me.on || {}), [w.slot]: wid } } : {})}</div>
      <p style="text-align:center">You finished every quest of the <b>${esc(f.name)}</b>. +${hearts} ${ico('heart')}${w ? ` and a festival piece for your cow: <b>${esc(w.name)}</b>` : ''}.</p>
      <p class="hint" style="text-align:center">It goes on your festival trophy shelf in the Collection book.</p>
      <div class="btns"><button class="pill go" id="fqOk">Hooray!</button></div>`);
    m.querySelector('#fqOk').onclick = back;
  });
}
// The finale: fireworks (or a lantern parade at the Lantern Night Fair) over the whole screen.
function finaleShow(f, done) {
  closeModal(); play('tune');
  const lantern = f.id === 'lantern' || f.id === 'harvest';
  const wrap = document.createElement('div'); wrap.className = 'fq-show' + (lantern ? ' lanterns' : '');
  const cols = ['#ff8fb1', '#ffd86b', '#9fd8c4', '#a9c8f5', '#c6a8f0', '#ffb48a'];
  wrap.innerHTML = `<div class="fq-sky"></div>${lantern
    ? Array.from({ length: 18 }, (_, i) => `<span class="fq-lan" style="left:${(i * 23 + 5) % 96}%;animation-delay:${(i * 0.37).toFixed(2)}s;animation-duration:${(6 + (i % 4)).toFixed(1)}s;--c:${cols[i % cols.length]}"></span>`).join('')
    : Array.from({ length: 10 }, (_, i) => `<span class="fq-fw" style="left:${(i * 31 + 12) % 86 + 4}%;top:${(i * 17 + 8) % 40 + 8}%;animation-delay:${(i * 0.45).toFixed(2)}s;--c:${cols[i % cols.length]}">${Array.from({ length: 12 }, (_, j) => `<i style="--a:${j * 30}deg"></i>`).join('')}</span>`).join('')}
    <div class="fq-title">${f.token} ${esc(f.name)} finale! ${f.token}</div><button class="pill go fq-skip">Lovely!</button>`;
  document.body.appendChild(wrap);
  for (let i = 0; i < 5; i++) setTimeout(() => play('pop'), 500 + i * 450);
  let gone = false;
  const end = () => { if (gone) return; gone = true; wrap.remove(); done(); };
  wrap.querySelector('.fq-skip').onclick = end;
  setTimeout(end, 6500);
}

// The quests, as a block for the festival stall.
export function questBlock(back) {
  const s = G.state; const f = festivalNow(); if (!f || !s.settings.tourDone) return { html: '', bind: () => {} };
  const Q = quests(s, f); const r = reward(f); const doneN = Q.list.filter((q) => q.done).length;
  const wid = wearFor(f); const w = wid ? wearOf(wid) : null;
  const html = `<div class="swatch-head">Festival quests <small>${doneN} of ${Q.list.length}</small></div>
    <div class="fq-list">${Q.list.map((q, i) => { const c = COUNTERS[q.id]; const p = questProg(s, q); const full = p >= q.goal;
      return `<div class="fq-row ${q.done ? 'done' : full ? 'ready' : ''}"><span class="fq-ico">${c.icon}</span><span class="grow"><b>${esc(c.text(q.goal))}</b><i class="proj-bar"><span style="width:${Math.round((100 * p) / q.goal)}%"></span></i><small>${p} of ${q.goal} · ${f.token} ${r.tokens} + ${ico('heart')} ${r.hearts}</small></span>${q.done ? '<span class="fq-tick">✓</span>' : `<button class="buy pink" data-fq="${i}" ${full ? '' : 'disabled'}>Claim</button>`}</div>`; }).join('')}</div>
    <div class="fq-prize ${Q.finale ? 'done' : ''}">${w ? wearSVG(wid, 44) : '🎆'}<span class="grow"><b>Festival finale</b><small>${Q.finale ? 'Done! What a show ✓' : `Finish all five: ${f.id === 'lantern' ? 'a lantern parade' : 'fireworks over town'}, ${ico('heart')} ${f.weekend ? FAIR_FINALE_HEARTS : FINALE_HEARTS}${w ? ` and the ${esc(w.name.toLowerCase())} for your cow` : ''}`}</small></span>${Q.finale ? '' : `<button class="buy pink" id="fqFinale" ${doneN === Q.list.length ? '' : 'disabled'}>Finale!</button>`}</div>`;
  const bind = (m, reopen) => {
    m.querySelectorAll('[data-fq]').forEach((b) => { b.onclick = () => { claim(+b.dataset.fq); reopen(); }; });
    const fb = m.querySelector('#fqFinale'); if (fb) fb.onclick = () => claimFinale(reopen);
  };
  return { html, bind };
}
export function openQuests(back = null) {
  const f = festivalNow();
  const goBack = () => (back ? back() : closeModal());
  if (!f) {
    const m = openModal(`<h2>🎉 Festivals</h2><p style="text-align:center">No festival is on today. Weekend fairs come every Friday to Sunday, and the big festivals follow the calendar.</p><div class="btns"><button class="pill" id="fqB">Back</button></div>`);
    m.querySelector('#fqB').onclick = goBack; return;
  }
  const qb = questBlock(back);
  const m = openModal(`<h2>${f.token} ${esc(f.name)}</h2><p class="small" style="text-align:center">${festivalDaysLeft(f)} days left. ${esc(f.blurb)}</p>${qb.html}<div class="btns"><button class="pill" id="fqB">${back ? 'Back' : 'Close'}</button></div>`);
  qb.bind(m, () => openQuests(back));
  m.querySelector('#fqB').onclick = goBack;
}

// ---------- decorations all over town ----------
const GARLAND = {
  winter: (w) => `<path d="M0 4 Q${w / 4} 22 ${w / 2} 6 Q${w * 0.75} 22 ${w} 4" stroke="#5a8f5a" stroke-width="2" fill="none"/>${Array.from({ length: 14 }, (_, i) => { const x = (i + 0.5) * (w / 14); const y = 5 + 14 * Math.abs(Math.sin((x / w) * Math.PI * 2)); return `<ellipse cx="${x}" cy="${y + 6}" rx="3.4" ry="4.6" fill="${['#ff8fb1', '#ffd86b', '#9fd8c4', '#a9c8f5'][i % 4]}" stroke="${O}" stroke-width="1.2" class="fg-bulb" style="animation-delay:${(i % 4) * 0.4}s"/>`; }).join('')}`,
  sweetheart: (w) => `<path d="M0 4 Q${w / 2} 22 ${w} 4" stroke="#e0709a" stroke-width="1.6" fill="none"/>${Array.from({ length: 11 }, (_, i) => { const x = (i + 0.5) * (w / 11); const y = 4 + 16 * Math.sin((x / w) * Math.PI); return `<path transform="translate(${x} ${y + 6})" d="M0 5 C-8 -1 -4 -8 0 -3 C4 -8 8 -1 0 5Z" fill="${i % 2 ? '#ff8fb1' : '#fff'}" stroke="${O}" stroke-width="1.1"/>`; }).join('')}`,
  blossom: (w) => `<path d="M0 4 Q${w / 2} 18 ${w} 4" stroke="${O}" stroke-width="1.3" fill="none"/>${Array.from({ length: 7 }, (_, i) => { const x = (i + 0.5) * (w / 7); const y = 4 + 12 * Math.sin((x / w) * Math.PI); return `<path d="M${x} ${y} v3" stroke="${O}" stroke-width="1.1"/><ellipse cx="${x}" cy="${y + 12}" rx="7" ry="8.5" fill="${['#ffd6e5', '#fff3b0', '#d6ecff'][i % 3]}" stroke="${O}" stroke-width="1.3"/>`; }).join('')}`,
  summer: (w) => `<path d="M0 4 Q${w / 2} 20 ${w} 4" stroke="${O}" stroke-width="1.4" fill="none"/>${Array.from({ length: 12 }, (_, i) => { const x = (i + 0.5) * (w / 12); const y = 4 + 14 * Math.sin((x / w) * Math.PI); return `<path d="M${x - 6} ${y} L${x + 6} ${y} L${x} ${y + 12}Z" fill="${i % 2 ? '#7fc4e0' : '#fff'}" stroke="${O}" stroke-width="1.2"/>`; }).join('')}`,
  spooky: (w) => `<path d="M0 4 Q${w / 2} 20 ${w} 4" stroke="${O}" stroke-width="1.4" fill="none"/>${Array.from({ length: 10 }, (_, i) => { const x = (i + 0.5) * (w / 10); const y = 4 + 14 * Math.sin((x / w) * Math.PI); return i % 2 ? `<path transform="translate(${x} ${y + 7})" d="M0 0 Q-5 -6 -12 -2 Q-8 0 -9 4 Q-5 2 -3 5 Q0 2 0 0 Q0 2 3 5 Q5 2 9 4 Q8 0 12 -2 Q5 -6 0 0Z" fill="#3d2f4a" stroke="${O}" stroke-width=".8"/>` : `<ellipse cx="${x}" cy="${y + 8}" rx="7" ry="5.6" fill="#ff9f43" stroke="${O}" stroke-width="1.2"/><path d="M${x} ${y + 2} v-3" stroke="#6cbf5c" stroke-width="2"/>`; }).join('')}`,
  lantern: (w) => GARLAND.blossom(w).replace(/#ffd6e5/g, '#ff8f6b').replace(/#d6ecff/g, '#ff8fb1').replace(/#fff3b0/g, '#ffd86b'),
  harvest: (w) => `<path d="M0 4 Q${w / 2} 18 ${w} 4" stroke="#8a5a3a" stroke-width="1.6" fill="none"/>${Array.from({ length: 12 }, (_, i) => { const x = (i + 0.5) * (w / 12); const y = 4 + 12 * Math.sin((x / w) * Math.PI); return i % 3 === 1 ? `<ellipse cx="${x}" cy="${y + 7}" rx="6" ry="4.6" fill="#ff9f43" stroke="${O}" stroke-width="1.1"/>` : `<path transform="translate(${x} ${y + 3}) rotate(${i * 40})" d="M0 0 C6 2 8 8 0 12 C-8 8 -6 2 0 0Z" fill="${['#e8a83a', '#d9643a', '#c9a227'][i % 3]}" stroke="${O}" stroke-width="1"/>`; }).join('')}`,
};
const fairGarland = (cols) => (w) => `<path d="M0 4 Q${w / 2} 20 ${w} 4" stroke="${O}" stroke-width="1.4" fill="none"/>${Array.from({ length: 12 }, (_, i) => { const x = (i + 0.5) * (w / 12); const y = 4 + 14 * Math.sin((x / w) * Math.PI); return `<path d="M${x - 6} ${y} L${x + 6} ${y} L${x} ${y + 12}Z" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width="1.2"/>`; }).join('')}`;
const garlandFor = (f) => GARLAND[f.id] || fairGarland(f.id === 'bakeoff' ? ['#ffb3c7', '#fff'] : f.id === 'toyfair' ? ['#6f8ff0', '#ffd86b', '#ff8fb1', '#8fcf98'] : f.id === 'summerfair' ? ['#e0475a', '#ffd86b', '#fff'] : ['#ff8fb1', '#ffd86b', '#9fd8c4', '#c6a8f0']);
const garlandSVG = (f) => `<svg viewBox="0 0 300 34" preserveAspectRatio="none" aria-hidden="true">${garlandFor(f)(300)}</svg>`;
const drift = (f) => Array.from({ length: 7 }, (_, i) => `<span style="left:${(i * 14 + 6) % 100}%;animation-delay:${(i * 1.9) % 9}s;animation-duration:${10 + (i % 4) * 2}s;font-size:${10 + (i % 3) * 3}px">${f.fx}</span>`).join('');
// The bookshop already has its own festival snow (festivals.js); the rest of town gets it here.
const PLACES = ['#fscene', '#pscene', '#roomStage', '#patio', '#parkView .pk-scene', '#parkView .park', '.bay-wrap > .fest-box'];
export function festDecor() {
  const f = festivalNow();
  const bay = document.querySelector('.bay-wrap #bayScroll'); if (bay && f) overBox(bay, 'fest-box');
  const want = f ? f.id : '';
  document.body.classList.toggle('fest-on', !!f);
  for (const q of PLACES) {
    const el = document.querySelector(q); if (!el) continue;
    let d = el.querySelector(':scope > .fest-deco');
    if (!want) { if (d) d.remove(); continue; }
    if (d && d.dataset.f === want) continue;
    if (!d) { d = document.createElement('div'); d.className = 'fest-deco'; d.setAttribute('aria-hidden', 'true'); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.appendChild(d); }
    d.dataset.f = want;
    d.innerHTML = `<div class="fest-garland">${garlandSVG(f)}</div><div class="fest-fx">${drift(f)}</div>`;
  }
  // The town map: a garland across the top and the festival's own sky.
  const map = document.querySelector('#modal .town-svg');
  if (map && want && !map.querySelector('.fq-mapfx')) {
    const vb = (map.getAttribute('viewBox') || '0 0 360 990').split(/\s+/).map(Number);
    const [x0, y0, w, h] = vb;
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'fq-mapfx'); g.setAttribute('pointer-events', 'none');
    const n = Math.max(1, Math.round(w / 300));
    g.innerHTML = Array.from({ length: n }, (_, i) => `<g transform="translate(${x0 + (i * w) / n} ${y0}) scale(${w / n / 300} 1.4)">${garlandFor(f)(300)}</g>`).join('')
      + Array.from({ length: Math.round(w / 40) }, (_, i) => `<text x="${x0 + ((i * 97) % w)}" y="${y0 + 60 + ((i * 173) % (h - 80))}" font-size="12" opacity=".75" class="fq-mapfly" style="animation-delay:${(i % 7) * 0.8}s">${f.fx}</text>`).join('');
    map.appendChild(g);
  }
}
// What the festival stall says about the town-wide decorations.
export const festNote = () => { const f = festivalNow(); return f ? `${f.fx} The whole town is decorated for the ${esc(f.name)}: the shops, your home, the garden, the park, the bay and the town map.` : ''; };
export const finales = (s = G.state) => (s.fest && s.fest.trophies) || {};

// The Cow book: a page for every cow you have met, with their favourite book and favourite toy.
// Each page has four stamps: meeting them, giving them their favourite book, giving them their
// favourite toy from the Toy Shelf, and becoming friends (regulars: Friendly; rare visitors: a
// second visit). Every new stamp leaves hearts, a full page leaves more, and filling the whole book
// brings milestone gifts, ending with the Cow Collector rosette: books sell 3% more, for good.
import { G, save, changed, E } from './game.js?v=202612111707';
import { COWS, RARE_COWS, BOOKS, SHELVES } from './data.js?v=202612111707';
import { cowSVG, bookCoverSVG } from './art.js?v=202612111707';
import { esc, money, ico, openModal, closeModal, confetti } from './ui.js?v=202612111707';
import { play } from './audio.js?v=202612111707';
import { isRegular } from './friends.js?v=202612111707';
import { toyOf, toySVG, toyStoreOpen, toyUnlocked, toyCount, takeToy } from './toystore.js?v=202612111707';

export const STAMP_HEARTS = 5;
export const PAGE_HEARTS = 25;
export const COLLECTOR_BONUS = 0.03;
// Each cow's favourite book and toy.
export const FAVS = {
  strawberry: ['hungry', 'teddy'], cocoa: ['hound', 'blocks'], eevee: ['moon', 'rocket'], banana: ['jokes', 'ball'],
  peach: ['pride', 'plush'], blueberry: ['lord', 'house'], matcha: ['clover', 'duck'], katrina: ['terrifying', 'jack'],
  weewoo: ['moostery', 'train'], toybox: ['tea', 'top'],
  highland: ['wind', 'teddy'], cloud: ['poems', 'kite'], bee: ['clover', 'duck'], marigold: ['heifers', 'plush'],
  golden: ['cheese', 'rocket'], pig: ['milk', 'ball'], penguin: ['mooby', 'train'],
};
const STAMPS = [
  { id: 'met', icon: '👋', name: 'Met' },
  { id: 'book', icon: '📖', name: 'Favourite book' },
  { id: 'toy', icon: '🧸', name: 'Favourite toy' },
  { id: 'friend', icon: '💕', name: 'Friends' },
];
export const PAGES = [...COWS, ...RARE_COWS].filter((c) => FAVS[c.id]);
export const TOTAL = PAGES.length * STAMPS.length;
// Milestones for stamps in the whole book. coins: minutes of bookshop takings while you play.
export const MILESTONES = [
  { at: 10, hearts: 50, text: '50 hearts' },
  { at: 25, mins: 60, text: 'an hour of bookshop takings' },
  { at: 40, hearts: 100, text: '100 hearts' },
  { at: 55, mins: 120, text: 'two hours of bookshop takings' },
  { at: TOTAL, collector: true, hearts: 150, text: 'the Cow Collector rosette: books sell 3% more, for good' },
];

const cb = (s = G.state) => s.cowbook || (s.cowbook = { stamps: {}, miles: {}, done: false });
const met = (s, id) => (s.cowsMet[id] || 0) > 0;
const lvl = (s, id) => ((s.friends || {})[id] || { lvl: 0 }).lvl;
export const bookCost = (s = G.state) => Math.max(500, Math.round(E.activeMoneyPerMinute(s) * 10 / 100) * 100);
export const has = (s, cow, st) => !!cb(s).stamps[`${cow}:${st}`];
export const stampCount = (s = G.state) => Object.keys(cb(s).stamps).length;
// Stamps that happen by themselves: meeting a cow, and becoming friends.
function earnedAuto(s, c, st) {
  if (st === 'met') return met(s, c.id);
  if (st === 'friend') return isRegular(c.id) ? lvl(s, c.id) >= 1 : (s.cowsMet[c.id] || 0) >= 2;
  return false;
}
export const friendText = (c) => (isRegular(c.id) ? 'Become Friendly (pats and books)' : 'Visits the shop twice');
// Stamps waiting to be pressed into the book (you get them next time you open it).
export const newStamps = (s = G.state) => PAGES.reduce((a, c) => a + STAMPS.filter((st) => !has(s, c.id, st.id) && earnedAuto(s, c, st.id)).length, 0);
export const cowBookWants = (s = G.state) => newStamps(s) > 0;
const pageFull = (s, id) => STAMPS.every((st) => has(s, id, st.id));

// Press a stamp, with its hearts, the page bonus and any milestone it reaches.
function press(s, c, st, msgs) {
  const k = cb(s); k.stamps[`${c.id}:${st}`] = Date.now();
  let hearts = STAMP_HEARTS;
  if (pageFull(s, c.id)) { hearts += PAGE_HEARTS; msgs.push(`📔 <b>${esc(c.name)}'s page is complete!</b> +${PAGE_HEARTS} ${ico('heart')}`); }
  s.hearts += hearts;
  const n = stampCount(s);
  for (const m of MILESTONES) {
    if (n < m.at || k.miles[m.at]) continue;
    k.miles[m.at] = Date.now();
    if (m.hearts) s.hearts += m.hearts;
    if (m.mins) { const coins = Math.round(E.activeMoneyPerMinute(s) * m.mins); s.money += coins; s.totals.earned += coins; changed('money'); }
    if (m.collector) k.done = true;
    msgs.push(`🎉 <b>${m.at} stamps!</b> You got ${esc(m.text)}.`);
  }
  return hearts;
}
function pressAuto(s) {
  const msgs = []; let got = 0;
  for (const c of PAGES) for (const st of STAMPS) if (!has(s, c.id, st.id) && earnedAuto(s, c, st.id)) { press(s, c, st.id, msgs); got += 1; }
  return { got, msgs };
}

// ---------- the book ----------
const shelfName = (c) => (SHELVES.find((x) => x.id === c.fav) || {}).name;
function stampRow(s, c) {
  return `<div class="cb-stamps">${STAMPS.map((st) => { const on = has(s, c.id, st.id); return `<span class="cb-stamp ${on ? 'on' : ''}"><i>${on ? st.icon : ''}</i><small>${st.name}</small></span>`; }).join('')}</div>`;
}

export function openCowBook(page = -1, fresh = null) {
  const s = G.state;
  const auto = fresh || pressAuto(s);
  if (auto.got) { play('yay'); confetti(40); save(); changed('hearts'); }
  if (page >= 0) { openPage(page, auto); return; }
  const n = stampCount(s); const k = cb(s);
  const next = MILESTONES.find((m) => !k.miles[m.at]);
  const m = openModal(`<h2>📔 The Cow book</h2>
    ${auto.got ? `<div class="cb-news">✨ ${auto.got} new stamp${auto.got === 1 ? '' : 's'}! +${auto.got * STAMP_HEARTS} ${ico('heart')}${auto.msgs.length ? `<br>${auto.msgs.join('<br>')}` : ''}</div>` : ''}
    <p class="hint" style="text-align:center">A page for every cow you meet. Give them their favourite book and toy, and make friends, to fill in the stamps.</p>
    <div class="cb-prog"><b>${n}/${TOTAL} stamps</b><i class="fr-bar"><span style="width:${Math.round((100 * n) / TOTAL)}%"></span></i><small>${next ? `Next gift at ${next.at}: ${esc(next.text)}` : '🏵️ Cow Collector! Books sell 3% more.'}</small></div>
    <div class="cb-index">${PAGES.map((c, i) => { const m2 = met(s, c.id); const got = STAMPS.filter((st) => has(s, c.id, st.id)).length; return `<button class="cb-cow ${m2 ? '' : 'unmet'} ${got === STAMPS.length ? 'full' : ''}" data-cbpage="${i}" ${m2 ? '' : 'disabled'}>${m2 ? cowSVG(c) : '<span class="mystery-q">?</span>'}<b>${m2 ? esc(c.name.replace(' Cow', '')) : '???'}</b><small>${'●'.repeat(got)}${'○'.repeat(STAMPS.length - got)}</small></button>`; }).join('')}</div>
    <div class="swatch-head">Gifts for filling the book</div>
    <div class="cb-miles">${MILESTONES.map((x) => `<span class="${k.miles[x.at] ? 'got' : ''}">${k.miles[x.at] ? '✓' : '○'} <b>${x.at}</b> ${esc(x.text)}</span>`).join('')}</div>
    <div class="btns"><button class="pill" id="cbClose">Close</button></div>`);
  m.querySelector('#cbClose').onclick = closeModal;
  m.querySelectorAll('[data-cbpage]').forEach((b) => { b.onclick = () => openPage(+b.dataset.cbpage, { got: 0, msgs: [] }); });
}

function openPage(i, auto, note = '') {
  const s = G.state; const c = PAGES[i]; if (!c) return openCowBook();
  const [bookId, toyId] = FAVS[c.id];
  const book = BOOKS.find((b) => b.id === bookId); const toy = toyOf(toyId);
  const cost = bookCost(s);
  const gotBook = has(s, c.id, 'book'); const gotToy = has(s, c.id, 'toy');
  const toyOpen = toyStoreOpen(s); const nToy = toyCount(s, toyId);
  const prev = (() => { for (let j = i - 1; j >= 0; j--) if (met(s, PAGES[j].id)) return j; return -1; })();
  const nextP = (() => { for (let j = i + 1; j < PAGES.length; j++) if (met(s, PAGES[j].id)) return j; return -1; })();
  const toyLine = gotToy ? 'They play with it every day.'
    : !toyOpen ? 'The Toy Shelf makes toys once it is open.'
    : nToy ? `You have ${nToy} at the Toy Shelf.`
    : toyUnlocked(s, toy) ? `Make one at the Toy Shelf, then come back.` : `Tinker can make these after ${toy.sold} toys are sold.`;
  const m = openModal(`<h2>📔 ${esc(c.name)}</h2>
    ${note ? `<div class="cb-news">${note}</div>` : ''}
    <div class="cb-page ${pageFull(s, c.id) ? 'full' : ''}"><div class="cb-art">${cowSVG(c, pageFull(s, c.id) ? 'happy' : 'normal')}</div>
      <p class="small">${esc(c.blurb)}</p>
      <p class="small">Visits: <b>${s.cowsMet[c.id] || 0}</b>${c.fav ? ` · Favourite shelf: <b>${esc(shelfName(c))}</b>` : ''}</p>
      ${stampRow(s, c)}</div>
    <div class="bc-book">${bookCoverSVG(book)}<div class="grow"><small>Favourite book</small><b>${esc(book.title)}</b><span>${gotBook ? 'A signed copy sits by their bed.' : 'Give them a copy to keep.'}</span></div>${gotBook ? '<span class="cb-done">✓</span>' : `<button class="buy" id="cbBook" ${s.money < cost ? 'disabled' : ''}>${ico('coin')} ${money(cost)}</button>`}</div>
    <div class="bc-book">${toySVG(toyId, 'toy-art cb-toy')}<div class="grow"><small>Favourite toy</small><b>${esc(toy.name)}</b><span>${esc(toyLine)}</span></div>${gotToy ? '<span class="cb-done">✓</span>' : `<button class="buy" id="cbToy" ${nToy ? '' : 'disabled'}>Give one</button>`}</div>
    ${has(s, c.id, 'friend') ? '' : `<p class="hint" style="text-align:center">💕 Friends stamp: ${esc(friendText(c))}.</p>`}
    <div class="btns"><button class="pill" id="cbPrev" ${prev < 0 ? 'disabled' : ''}>‹</button><button class="pill" id="cbIndex">All cows</button><button class="pill" id="cbNext" ${nextP < 0 ? 'disabled' : ''}>›</button></div>`);
  m.querySelector('#cbIndex').onclick = () => openCowBook(-1, { got: 0, msgs: [] });
  m.querySelector('#cbPrev').onclick = () => { if (prev >= 0) openPage(prev, auto); };
  m.querySelector('#cbNext').onclick = () => { if (nextP >= 0) openPage(nextP, auto); };
  const done = (st, what) => {
    const msgs = []; const h = press(G.state, c, st, msgs);
    play('yay'); confetti(30); save(); changed('hearts'); changed('money');
    openPage(i, auto, `${what} +${h} ${ico('heart')}${msgs.length ? `<br>${msgs.join('<br>')}` : ''}`);
  };
  const bb = m.querySelector('#cbBook');
  if (bb) bb.onclick = () => { const s2 = G.state; const k = bookCost(s2); if (has(s2, c.id, 'book') || s2.money < k) return; s2.money -= k; done('book', `📖 ${esc(c.name)} hugged <b>${esc(book.title)}</b>!`); };
  const tb = m.querySelector('#cbToy');
  if (tb) tb.onclick = () => { const s2 = G.state; if (has(s2, c.id, 'toy') || !takeToy(s2, toyId)) return; done('toy', `🧸 ${esc(c.name)} loves the ${esc(toy.name.toLowerCase())}!`); };
}

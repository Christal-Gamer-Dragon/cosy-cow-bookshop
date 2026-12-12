// The Collection book: a page for each thing you collect around town (flowers grown, new looks,
// homes lived in, festival pieces and cow friends). Fill a page to claim its hearts; fill every
// page for a bonus. Everything here is counted from what the save already holds, so existing
// progress counts straight away.
import { G, save, changed } from './game.js?v=202612121832';
import { COWS, FURNITURE } from './data.js?v=202612121832';
import { SEEDS, flowerSVG } from './garden.js?v=202612121832';
import { HOMES } from './homes.js?v=202612121832';
import { LOOKS, PLACE_NAMES } from './looks.js?v=202612121832';
import { LETTERS, GIFT_LVL } from './friends.js?v=202612121832';
import { cowSVG, furnitureSVG } from './art.js?v=202612121832';
import { esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612121832';
import { play } from './audio.js?v=202612121832';

const BONUS = 200;
const col = (s) => s.collections || (s.collections = { claimed: {} });
const ownedLooks = (s) => (s.looks && s.looks.owned) || {};

// Each page: what counts, how many fill it, and the hearts it gives.
export const PAGES = [
  { id: 'flowers', icon: '🌸', name: 'Flower garden', goal: 12, hearts: 100, how: 'Grow different kinds of flowers on the patio.',
    items: (s) => SEEDS.filter((x) => x.rarity !== 'mythic').map((x) => ({ name: x.name, have: ((s.garden.grown || {})[x.id] || 0) > 0, art: () => flowerSVG(x.id) })) },
  { id: 'looks', icon: '🎨', name: 'Shop and town looks', goal: 8, hearts: 80, how: 'Give places around town a new look (🎨 in a place, or 🎨 Looks on the map).',
    items: (s) => Object.keys(PLACE_NAMES).map((p) => { const n = (ownedLooks(s)[p] || []).length; return { name: PLACE_NAMES[p], have: n > 0, note: n ? `${n} of ${LOOKS.length - 1}` : '' }; }) },
  { id: 'homes', icon: '🏡', name: 'Homes lived in', goal: HOMES.length, hearts: 150, how: 'Move to a bigger home from the apartment\'s Home tab.',
    items: (s) => HOMES.map((h) => ({ name: h.name, have: h.id === 'studio' || !!((s.apartment.homes || {})[h.id]), emoji: h.icon })) },
  { id: 'fest', icon: '🎪', name: 'Festival pieces', goal: 12, hearts: 120, how: 'Buy pieces at festival stalls and weekend fairs with festival tokens.',
    items: (s) => FURNITURE.filter((f) => f.fest).map((f) => ({ name: f.name, have: (s.apartment.owned[f.id] || 0) > 0, art: () => furnitureSVG(f.id, COWS) })) },
  { id: 'friends', icon: '💌', name: 'Cow friends', goal: Object.keys(LETTERS).length, hearts: 150, how: 'Pat regular cows and sell them books until you are Close friends.',
    items: (s) => Object.keys(LETTERS).map((id) => { const c = COWS.find((x) => x.id === id); return { name: c ? c.name : id, have: (((s.friends || {})[id] || {}).lvl || 0) >= GIFT_LVL, art: () => cowSVG(c, 'happy') }; }) },
];

export function pageCount(s, p) { return Math.min(p.goal, p.items(s).filter((x) => x.have).length); }
export const pageFull = (s, p) => pageCount(s, p) >= p.goal;
export const claimed = (s, id) => !!col(s).claimed[id];
// How many pages are full and not yet claimed (for the dot on the map button).
export const collectReady = (s = G.state) => PAGES.filter((p) => pageFull(s, p) && !claimed(s, p.id)).length + (allClaimed(s) && !claimed(s, 'all') ? 1 : 0);
const allClaimed = (s) => PAGES.every((p) => claimed(s, p.id));

function claim(id) {
  const s = G.state; const c = col(s);
  if (id === 'all') { if (!allClaimed(s) || c.claimed.all) return; c.claimed.all = Date.now(); s.hearts += BONUS; confetti(160); toast(`📖 <b>The whole Collection book is full!</b> +${BONUS} ${ico('heart')}`, 4200); }
  else {
    const p = PAGES.find((x) => x.id === id);
    if (!p || !pageFull(s, p) || c.claimed[id]) return;
    c.claimed[id] = Date.now(); s.hearts += p.hearts; confetti(60);
    toast(`📖 <b>${esc(p.name)}</b> page complete! +${p.hearts} ${ico('heart')}`, 3200);
  }
  play('yay'); save(); changed('hearts');
}

export function openCollections(back, page = null) {
  const s = G.state;
  if (page) { openPage(back, page); return; }
  const done = PAGES.filter((p) => claimed(s, p.id)).length;
  const m = openModal(`<h2>📖 Collection book</h2>
    <p class="small" style="text-align:center">A page for everything you collect around town. Fill a page to claim its hearts. ${done} of ${PAGES.length} pages done.</p>
    <div class="col-list">${PAGES.map((p) => { const n = pageCount(s, p); const full = n >= p.goal; const got = claimed(s, p.id);
      return `<button class="col-row ${got ? 'done' : full ? 'ready' : ''}" data-cpage="${p.id}"><span class="col-ico">${p.icon}</span><span class="grow"><b>${esc(p.name)}</b><i class="proj-bar"><span style="width:${Math.round((100 * n) / p.goal)}%"></span></i><small>${n} of ${p.goal}${got ? ' · claimed ✓' : full ? ' · ready to claim!' : ` · ${ico('heart')} ${p.hearts}`}</small></span><span class="col-go">›</span></button>`; }).join('')}</div>
    ${allClaimed(s) ? (claimed(s, 'all') ? '<p class="hint" style="text-align:center">Every page is full. You are a true collector! ✨</p>' : `<div class="btns"><button class="pill go" id="colAll">Claim the full-book bonus: ${ico('heart')} ${BONUS}</button></div>`) : `<p class="hint" style="text-align:center">Fill every page for a bonus of ${BONUS} hearts.</p>`}
    <div class="btns"><button class="pill" id="colBack">${back ? 'Back' : 'Close'}</button></div>`);
  m.querySelector('#colBack').onclick = () => (back ? back() : closeModal());
  const a = m.querySelector('#colAll'); if (a) a.onclick = () => { claim('all'); openCollections(back); };
  m.querySelectorAll('[data-cpage]').forEach((b) => { b.onclick = () => openPage(back, b.dataset.cpage); });
}

function openPage(back, id) {
  const s = G.state; const p = PAGES.find((x) => x.id === id); if (!p) return;
  const items = p.items(s); const n = pageCount(s, p); const full = n >= p.goal; const got = claimed(s, p.id);
  const m = openModal(`<h2>${p.icon} ${esc(p.name)}</h2>
    <p class="small" style="text-align:center">${esc(p.how)} Fill ${p.goal} to finish the page.</p>
    <i class="proj-bar"><span style="width:${Math.round((100 * n) / p.goal)}%"></span></i><p class="small" style="text-align:center">${n} of ${p.goal}</p>
    <div class="col-grid">${items.map((x) => `<div class="col-cell ${x.have ? 'have' : ''}"><span class="col-art">${x.have ? (x.art ? x.art() : `<span class="col-emoji">${x.emoji || '✓'}</span>`) : '<span class="col-emoji">?</span>'}</span><small>${x.have ? esc(x.name) : x.art ? '???' : esc(x.name)}${x.note ? `<br>${esc(x.note)}` : ''}</small></div>`).join('')}</div>
    <div class="btns">${got ? '<span class="secret-tag" style="margin:auto">Page claimed ✓</span>' : `<button class="pill go" id="colClaim" ${full ? '' : 'disabled'}>${full ? 'Claim' : 'Fill the page to claim'} ${ico('heart')} ${p.hearts}</button>`}</div>
    <div class="btns"><button class="pill" id="colBack">Back</button></div>`);
  m.querySelector('#colBack').onclick = () => openCollections(back);
  const c = m.querySelector('#colClaim'); if (c) c.onclick = () => { claim(p.id); openPage(back, id); };
}

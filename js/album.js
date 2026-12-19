// The Sticker album: a book of collectable stickers, one for every crop, flower, fish, diner dish, cow
// friend and special occasion in town. Each thing you grow, catch, cook, meet or fill for the first
// time gives its sticker. New stickers wait in a little tray on their page until you tap them to stick
// them in. When every spot on a page is filled, claim the page's reward: hearts and coins.
// (The older Sticker Book in Settings is for achievements. This album is about collecting.)
import { G, save, changed, earn, E } from './game.js?v=202612190615';
import { COWS } from './data.js?v=202612190615';
import { cowSVG } from './art.js?v=202612190615';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612190615';
import { play } from './audio.js?v=202612190615';
import { CROPS, HONEY, produceSVG } from './crops.js?v=202612190615';
import { SEEDS, flowerSVG } from './garden.js?v=202612190615';
import { FISH } from './fishdata.js?v=202612190615';
import { RECIPES, pieSVG } from './ovens.js?v=202612190615';
import { OCCASIONS } from './flowershop.js?v=202612190615';

export const PAGE_MAX = 12;
const has = (o, id) => !!(o && o[id]);
// Each section: the things in it, whether one is found, its art, and a hint for a missing one.
const SECTIONS = [
  { id: 'produce', icon: '🥕', name: 'Garden produce', bg: '#e9f7dc', items: () => [...CROPS, HONEY],
    found: (s, it) => (it.id === 'honey' ? ((s.bees && s.bees.made) || 0) > 0 : ((s.market && s.market.grown) || {})[it.id] > 0),
    art: (it) => produceSVG(it.id), hint: (it) => (it.id === 'honey' ? 'Collect honey from a beehive' : it.season ? `Grow it in ${it.season}` : 'Grow it in the garden') },
  { id: 'flowers', icon: '🌷', name: 'Garden flowers', bg: '#ffeef5', items: () => SEEDS.filter((x) => !x.mutant && !x.season),
    found: (s, it) => has(s.garden && s.garden.grown, it.id), art: (it) => flowerSVG(it.id), hint: () => 'Grow it in the garden' },
  { id: 'seasonal', icon: '🍂', name: 'Seasonal flowers', bg: '#fff3df', items: () => SEEDS.filter((x) => !x.mutant && x.season),
    found: (s, it) => has(s.garden && s.garden.grown, it.id), art: (it) => flowerSVG(it.id), hint: (it) => `Grow it in ${it.season}` },
  { id: 'rare', icon: '🌈', name: 'Rare colours', bg: '#f1ecff', items: () => SEEDS.filter((x) => x.mutant),
    found: (s, it) => has(s.garden && s.garden.grown, it.id), art: (it) => flowerSVG(it.id), hint: () => 'Cross-pollinate in the garden' },
  { id: 'fish', icon: '🐟', name: 'Pond fish', bg: '#e3f3ff', items: () => FISH,
    found: (s, it) => has(s.fish && s.fish.seen, it.id), art: (it) => produceSVG(it.id), hint: () => 'Catch it at the park pond' },
  { id: 'bakes', icon: '🥧', name: 'Diner dishes', bg: '#fff1e2', items: () => RECIPES.filter((r) => !r.fish && !r.honey),
    found: (s, it) => has(s.resto && s.resto.book, it.id), art: (it) => pieSVG(it.id), hint: () => 'Cook it at your diner' },
  { id: 'pond', icon: '🍯', name: 'Pond and honey dishes', bg: '#fff8d8', items: () => RECIPES.filter((r) => r.fish || r.honey),
    found: (s, it) => has(s.resto && s.resto.book, it.id), art: (it) => pieSVG(it.id), hint: (it) => (it.honey ? 'Cook it with honey from your hives' : 'Cook it with a fish from the pond') },
  { id: 'cows', icon: '🐮', name: 'Cow friends', bg: '#fdf0e6', items: () => COWS,
    found: (s, it) => ((s.cowsMet || {})[it.id] || 0) > 0, art: (it) => cowSVG(it), hint: () => 'Meet her in the bookshop' },
  { id: 'occasions', icon: '💌', name: 'Special occasions', bg: '#ffeaf0', items: () => OCCASIONS,
    found: (s, it) => has(s.fshop && s.fshop.occGot, it.id), art: (it) => occasionArt(it), hint: (it) => `Fill a ${it.name.toLowerCase()} bouquet at the Flower Shop` },
];
function occasionArt(o) {
  return `<svg viewBox="0 0 40 40"><rect x="6" y="9" width="28" height="22" rx="3" fill="#fff6f8" stroke="#6b4a3f" stroke-width="1.8"/><path d="M6 11 L20 22 L34 11" fill="none" stroke="#6b4a3f" stroke-width="1.6" stroke-linejoin="round"/><text x="20" y="29" font-size="11" text-anchor="middle">${o.icon}</text></svg>`;
}

// Split a section into pages of at most PAGE_MAX, as even as can be (14 becomes 7 and 7).
function chunk(list) {
  const n = Math.max(1, Math.ceil(list.length / PAGE_MAX)); const size = Math.ceil(list.length / n);
  return Array.from({ length: n }, (_, k) => list.slice(k * size, (k + 1) * size)).filter((x) => x.length);
}
export function albumPages() {
  const out = [];
  for (const sec of SECTIONS) {
    const parts = chunk(sec.items());
    parts.forEach((items, k) => out.push({ id: `${sec.id}-${k + 1}`, sec, items, title: parts.length > 1 ? `${sec.name} ${k + 1}` : sec.name }));
  }
  return out;
}
export function album(s = G.state) {
  if (!s.album || typeof s.album !== 'object') s.album = {};
  const a = s.album; a.stuck = a.stuck || {}; a.claimed = a.claimed || {};
  return a;
}
const key = (sec, it) => `${sec.id}:${it.id}`;
export const isStuck = (s, sec, it) => !!album(s).stuck[key(sec, it)];
export const isFound = (s, sec, it) => !!sec.found(s, it);
// Found but not stuck in yet: waiting in the page's tray.
export const toStick = (s, pg) => pg.items.filter((it) => isFound(s, pg.sec, it) && !isStuck(s, pg.sec, it));
export const pageFull = (s, pg) => pg.items.every((it) => isStuck(s, pg.sec, it));
export const canClaim = (s, pg) => pageFull(s, pg) && !album(s).claimed[pg.id];
export const pageHearts = (pg) => 10 + 2 * pg.items.length;
export const pageCoins = (s) => Math.max(200, Math.round(E.activeMoneyPerMinute(s) * 5 / 10) * 10);
export function albumCounts(s = G.state) {
  const pages = albumPages(); let total = 0; let stuck = 0; let fresh = 0; let rewards = 0;
  for (const pg of pages) { total += pg.items.length; stuck += pg.items.filter((it) => isStuck(s, pg.sec, it)).length; fresh += toStick(s, pg).length; if (canClaim(s, pg)) rewards += 1; }
  return { total, stuck, fresh, rewards, pages: pages.length };
}

export function stick(pageId, itemId, s = G.state) {
  const pg = albumPages().find((p) => p.id === pageId); if (!pg) return false;
  const it = pg.items.find((x) => x.id === itemId);
  if (!it || !isFound(s, pg.sec, it) || isStuck(s, pg.sec, it)) return false;
  album(s).stuck[key(pg.sec, it)] = Date.now();
  save(); changed('album');
  return true;
}
export function stickAll(pageId, s = G.state) {
  const pg = albumPages().find((p) => p.id === pageId); if (!pg) return 0;
  const list = toStick(s, pg);
  for (const it of list) album(s).stuck[key(pg.sec, it)] = Date.now();
  if (list.length) { save(); changed('album'); }
  return list.length;
}
export function claimPage(pageId, s = G.state) {
  const pg = albumPages().find((p) => p.id === pageId);
  if (!pg || !canClaim(s, pg)) return null;
  const hearts = pageHearts(pg); const coins = pageCoins(s);
  album(s).claimed[pg.id] = Date.now();
  s.hearts += hearts; earn(coins);
  save(); changed('hearts'); changed('money'); changed('album');
  return { hearts, coins };
}

// ---------- the book ----------
let at = 0; let just = null;
const stickerHTML = (pg, it, cls = '') => `<span class="alb-st ${cls}" style="--bg:${pg.sec.bg}">${pg.sec.art(it)}</span>`;
const nameOf = (it) => it.name || it.id;
// Opens on the given page, or on the first page with stickers to stick or a reward to claim.
export function openAlbum(pageId = null, onClose = null) {
  const s = G.state; const pages = albumPages();
  const i = pageId ? pages.findIndex((p) => p.id === pageId) : pages.findIndex((p) => toStick(s, p).length || canClaim(s, p));
  if (i >= 0) at = i;
  draw(onClose);
}
function draw(onClose) {
  const s = G.state; const pages = albumPages();
  at = Math.max(0, Math.min(pages.length - 1, at));
  const pg = pages[at]; const c = albumCounts(s); const tray = toStick(s, pg);
  const dots = pages.map((p, i) => `<button class="alb-dot ${i === at ? 'on' : ''} ${toStick(s, p).length || canClaim(s, p) ? 'new' : ''} ${album(s).claimed[p.id] ? 'done' : ''}" data-albpage="${i}" aria-label="${esc(p.title)}">${p.sec.icon}</button>`).join('');
  const slot = (it) => {
    if (isStuck(s, pg.sec, it)) return `<div class="alb-slot stuck ${just === it.id ? 'just' : ''}">${stickerHTML(pg, it)}<small>${esc(nameOf(it))}</small></div>`;
    if (isFound(s, pg.sec, it)) return `<div class="alb-slot waiting"><span class="alb-q">!</span><small>${esc(nameOf(it))}</small></div>`;
    return `<div class="alb-slot"><span class="alb-q">?</span><small>${esc(pg.sec.hint(it))}</small></div>`;
  };
  const got = pg.items.filter((it) => isStuck(s, pg.sec, it)).length;
  const claimed = !!album(s).claimed[pg.id];
  const m = openModal(`<h2>📒 Sticker album</h2>
    <p class="small" style="text-align:center">${c.stuck} of ${c.total} stickers stuck in${c.fresh ? ` · <b>${c.fresh} waiting to stick</b>` : ''}</p>
    <div class="alb-dots">${dots}</div>
    <div class="alb-page" style="--bg:${pg.sec.bg}">
      <div class="alb-head"><button class="alb-nav" data-albnav="-1" ${at ? '' : 'disabled'} aria-label="Previous page">◀</button><div><b>${pg.sec.icon} ${esc(pg.title)}</b><small>${got}/${pg.items.length} · page ${at + 1} of ${pages.length}</small></div><button class="alb-nav" data-albnav="1" ${at < pages.length - 1 ? '' : 'disabled'} aria-label="Next page">▶</button></div>
      ${tray.length ? `<div class="alb-tray"><span>✨ ${tray.length} new sticker${tray.length === 1 ? '' : 's'}! Tap to stick ${tray.length === 1 ? 'it' : 'them'} in.</span><div class="alb-peel">${tray.map((it) => `<button class="alb-new" data-stick="${it.id}" aria-label="Stick ${esc(nameOf(it))}">${stickerHTML(pg, it, 'peel')}</button>`).join('')}</div>${tray.length > 1 ? '<button class="pill small" data-stickall="1">Stick them all</button>' : ''}</div>` : ''}
      <div class="alb-grid">${pg.items.map(slot).join('')}</div>
      ${claimed ? '<div class="alb-ribbon">⭐ Page complete! ⭐</div>' : pageFull(s, pg) ? `<div class="btns"><button class="pill go alb-claim" data-albclaim="1">🎁 Page complete! Claim ${pageHearts(pg)} ${ico('heart')} and ${money(pageCoins(s))}</button></div>` : `<p class="hint alb-reward">Fill every spot on this page for ${pageHearts(pg)} ${ico('heart')} and coins.</p>`}
    </div>
    <div class="btns"><button class="pill" id="albClose">Close</button></div>`);
  just = null;
  m.querySelector('#albClose').onclick = () => { closeModal(); if (onClose) onClose(); };
  m.querySelectorAll('[data-albpage]').forEach((b) => { b.onclick = () => { at = +b.dataset.albpage; draw(onClose); }; });
  m.querySelectorAll('[data-albnav]').forEach((b) => { b.onclick = () => { at += +b.dataset.albnav; draw(onClose); }; });
  m.querySelectorAll('[data-stick]').forEach((b) => { b.onclick = () => { if (stick(pg.id, b.dataset.stick)) { play('pat'); just = b.dataset.stick; } draw(onClose); }; });
  const all = m.querySelector('[data-stickall]');
  if (all) all.onclick = () => { if (stickAll(pg.id)) play('yay'); draw(onClose); };
  const cl = m.querySelector('[data-albclaim]');
  if (cl) cl.onclick = () => { const r = claimPage(pg.id); if (r) { play('yay'); confetti(80); toast(`🎁 Page complete! +${r.hearts} ${ico('heart')} and +${money(r.coins)}.`, 3600); } draw(onClose); };
}
// For the Cowlection button.
export function albumButtonHTML(s = G.state) {
  const c = albumCounts(s); const n = c.fresh + c.rewards;
  return `<button class="pill go cb-open alb-open" data-album="1">📒 Sticker album · ${c.stuck}/${c.total}${n ? ` · <b>${c.fresh ? `${c.fresh} to stick` : `${c.rewards} reward${c.rewards === 1 ? '' : 's'}`}!</b>` : ''}</button>`;
}

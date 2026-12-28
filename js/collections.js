// The Collection book: a page for each thing you collect around town (flowers grown, new looks,
// homes lived in, festival pieces and cow friends). Fill a page to claim its hearts; fill every
// page for a bonus. Everything here is counted from what the save already holds, so existing
// progress counts straight away.
import { G, save, changed } from './game.js?v=202612281921';
import { COWS, FURNITURE } from './data.js?v=202612281921';
import { SEEDS, flowerSVG } from './garden.js?v=202612281921';
import { HOMES } from './homes.js?v=202612281921';
import { LOOKS, PLACE_NAMES } from './looks.js?v=202612281921';
import { LETTERS, GIFT_LVL } from './friends.js?v=202612281921';
import { cowSVG, furnitureSVG } from './art.js?v=202612281921';
import { esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612281921';
import { play } from './audio.js?v=202612281921';
import { STICKERS } from './stickers.js?v=202612281921';
import { FISH, FINDS } from './fishdata.js?v=202612281921';
import { DECOR } from './bay.js?v=202612281921';
import { PLUSHIES, PLUSH_ART } from './spirits.js?v=202612281921';
import { AWARDS } from './hotelsim.js?v=202612281921';
import { ITEMS as EXHIBITS } from './museumdata.js?v=202612281921';
import { itemPic } from './museumart.js?v=202612281921';
import { SPECIES, SHELLS } from './aquadata.js?v=202612281921';
import { animalSVG, turtleSVG } from './aquaart.js?v=202612281921';
import { FILMS } from './cinedata.js?v=202612281921';
import { posterPic } from './cineart.js?v=202612281921';
import { CHAPTERS, FOLK } from './story.js?v=202612281921';
import { WEAR, me, wearSVG, giveWear } from './mycow.js?v=202612281921';
import { ALL_FESTIVALS } from './festcal.js?v=202612281921';

const BONUS = 200;
// Prizes for filling pages: a piece for your cow at 5, 10 and 15 pages, and a golden crown for the lot.
export const MILESTONES = [{ n: 5, wear: 'lei', hearts: 40 }, { n: 10, wear: 'camera', hearts: 80 }, { n: 15, wear: 'balloon', hearts: 120 }];
const PHOTO_PLACES = [['shop', 'The bookshop', '📚'], ['flowers', 'Flower Shop', '🌷'], ['pets', 'Pet Shop', '🐾'], ['apt', 'Your home', '🏡'], ['patio', 'The garden', '🌱'], ['park', 'The park', '🌳'], ['bay', 'Buttercup Bay', '🏖️'], ['hotel', 'The Seaview', '🏨']];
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
  { id: 'stickers', icon: '📒', name: 'Sticker book', goal: 30, hearts: 120, how: 'Earn stickers for big moments around town (see the Sticker Book in Settings).',
    items: (s) => STICKERS.map((x) => ({ name: x.name, have: !!(s.stickers || {})[x.id], emoji: '⭐' })) },
  { id: 'fish', icon: '🎣', name: 'Pond log', goal: FISH.length + 3, hearts: 100, how: 'Go fishing at the park pond. Some fish only bite at night or in the rain.',
    items: (s) => { const f = s.fish || {}; return [...FISH.map((x) => ({ name: x.name, have: !!(f.seen || {})[x.id], emoji: '🐟' })), ...FINDS.map((x) => ({ name: x.name.replace(/^an? /, ''), have: !!(f.finds || {})[x.id], emoji: '🫧' }))]; } },
  { id: 'souvenirs', icon: '🎐', name: 'Bay souvenirs', goal: 6, hearts: 120, how: 'Buy things for the town at Bay Souvenirs in Buttercup Bay\'s mini mall.',
    items: (s) => DECOR.map((d) => ({ name: d.name, have: !!(((s.bay || {}).decor) || {})[d.id], emoji: '🎐' })) },
  { id: 'plushies', icon: '🧸', name: 'Spirit plushies', goal: Math.min(6, PLUSHIES.length), hearts: 100, how: 'Adopt little spirits; each one sends you its plushie.',
    items: (s) => PLUSHIES.map((x) => ({ name: x.name, have: (s.apartment.owned[x.id] || 0) > 0, art: () => PLUSH_ART[x.id]() })) },
  { id: 'awards', icon: '🏆', name: 'Hotel awards', goal: 8, hearts: 150, how: 'Claim awards in the Seaview hotel\'s office.',
    items: (s) => { const aw = (((s.bay || {}).hotel) || {}).awards || {}; return AWARDS.map((a) => ({ name: a.name, have: !!aw[a.id], emoji: a.icon })); } },
  { id: 'story', icon: '📖', name: 'Story chapters', goal: 10, hearts: 150, how: 'Read the story of your cow and the town (✨ Cosy corner › Story).',
    items: (s) => CHAPTERS.map((c, i) => ({ name: `${i + 1}. ${c.title}`, have: !!(((s.story || {}).read) || {})[c.id], emoji: '📖' })) },
  { id: 'folk', icon: '🏘️', name: 'Townsfolk stories', goal: 6, hearts: 120, how: 'Read all three parts of a townsfolk story.',
    items: (s) => FOLK.map((f) => ({ name: f.name, have: [0, 1, 2].every((i) => (((s.story || {}).read) || {})[`${f.id}:${i}`]), emoji: '💬' })) },
  { id: 'wardrobe', icon: '👗', name: 'Wardrobe', goal: 20, hearts: 120, how: 'Collect pieces for your cow from the Moo-tique, the story, festivals and this book.',
    items: (s) => WEAR.map((w) => ({ name: w.name, have: !!me(s).own[w.id], art: () => wearSVG(w.id, 44) })) },
  { id: 'photos', icon: '📷', name: 'Photo spots', goal: 6, hearts: 80, how: 'Take a photo in each place: tap 📷 in its corner.',
    items: (s) => PHOTO_PLACES.map(([id, name, emoji]) => ({ name, have: !!(((s.snaps || {}).places) || {})[id], emoji })) },
  { id: 'museum', icon: '🏛️', name: 'Museum exhibits', goal: 40, hearts: 200, how: 'Put your finds on show in the town museum.',
    items: (s) => EXHIBITS.map((x) => ({ name: x.name, have: !!(((s.museum || {}).on) || {})[x.key], art: () => itemPic(x) })) },
  { id: 'fishbook', icon: '🐠', name: 'Aquarium fish book', goal: 16, hearts: 150, how: 'Raise animals from eggs at the aquarium, and walk turtles back to the sea.',
    items: (s) => { const a = ((s.bay || {}).aqua) || {}; return [...SPECIES.map((x) => ({ name: x.name, have: !!(a.log || {})[x.id], art: () => animalSVG(x.id) })), ...SHELLS.map((x) => ({ name: `${x.name} the turtle`, have: !!(a.turtles || {})[x.id], art: () => turtleSVG(x.id) }))]; } },
  { id: 'golden', icon: '🎬', name: 'Golden Moos', goal: 8, hearts: 150, how: 'Hold premieres at the Starlight cinema and win a Golden Moo for each film.',
    items: (s) => FILMS.map((f) => ({ name: f.name, have: !!((((s.bay || {}).cine) || {}).prem || {})[f.id], art: () => posterPic(f.id) })) },
  { id: 'trophies', icon: '🎆', name: 'Festival finales', goal: 4, hearts: 150, how: 'Finish every festival quest during a festival or weekend fair.',
    items: (s) => ALL_FESTIVALS.map((f) => ({ name: f.name, have: !!(((s.fest || {}).trophies) || {})[f.id], emoji: f.token })) },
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
  // Milestone prizes for your cow.
  const done = PAGES.filter((p) => c.claimed[p.id]).length;
  for (const ms of MILESTONES) if (done >= ms.n && !c.claimed[`ms${ms.n}`]) { c.claimed[`ms${ms.n}`] = Date.now(); s.hearts += ms.hearts; giveWear(ms.wear, s); setTimeout(() => toast(`📖 <b>${ms.n} pages done!</b> +${ms.hearts} ${ico('heart')} and a new piece for your cow.`, 4000), 3400); }
  if (id === 'all') giveWear('crown', s);
  play('yay'); save(); changed('hearts');
}

export function openCollections(back, page = null) {
  const s = G.state;
  if (page) { openPage(back, page); return; }
  const done = PAGES.filter((p) => claimed(s, p.id)).length;
  play('page');
  const m = openModal(`<h2>📖 Collection book</h2>
    <p class="small" style="text-align:center">A page for everything you collect around town. Fill a page to claim its hearts. ${done} of ${PAGES.length} pages done.</p>
    <div class="col-miles">${MILESTONES.map((ms) => `<div class="col-mile ${done >= ms.n ? 'got' : ''}">${wearSVG(ms.wear, 34)}<small>${done >= ms.n ? '✓' : `${ms.n} pages`}</small></div>`).join('')}<div class="col-mile ${claimed(s, 'all') ? 'got' : ''}">${wearSVG('crown', 34)}<small>${claimed(s, 'all') ? '✓' : 'All pages'}</small></div></div>
    <div class="col-list">${PAGES.map((p) => { const n = pageCount(s, p); const full = n >= p.goal; const got = claimed(s, p.id);
      return `<button class="col-row ${got ? 'done' : full ? 'ready' : ''}" data-cpage="${p.id}"><span class="col-ico">${p.icon}</span><span class="grow"><b>${esc(p.name)}</b><i class="proj-bar"><span style="width:${Math.round((100 * n) / p.goal)}%"></span></i><small>${n} of ${p.goal}${got ? ' · claimed ✓' : full ? ' · ready to claim!' : ` · ${ico('heart')} ${p.hearts}`}</small></span><span class="col-go">›</span></button>`; }).join('')}</div>
    ${allClaimed(s) ? (claimed(s, 'all') ? '<p class="hint" style="text-align:center">Every page is full. You are a true collector! ✨</p>' : `<div class="btns"><button class="pill go" id="colAll">Claim the full-book bonus: ${ico('heart')} ${BONUS}</button></div>`) : `<p class="hint" style="text-align:center">Fill every page for a bonus of ${BONUS} hearts.</p>`}
    <div class="btns"><button class="pill" id="colBack">${back ? 'Back' : 'Close'}</button></div>`);
  m.querySelector('#colBack').onclick = () => (back ? back() : closeModal());
  const a = m.querySelector('#colAll'); if (a) a.onclick = () => { claim('all'); openCollections(back); };
  m.querySelectorAll('[data-cpage]').forEach((b) => { b.onclick = () => openPage(back, b.dataset.cpage); });
}

function openPage(back, id) {
  play('page');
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

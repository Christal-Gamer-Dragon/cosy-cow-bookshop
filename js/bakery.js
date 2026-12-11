// Butter & Bun Bakery: Butterbun bakes a new menu every morning. Four bakes from a rotation of 16,
// each a power-up for one of the places you run. Each bake can be bought once a day, for coins
// that grow with your shop, so bakes stay a treat.
import { G, save, changed, dayKey, E } from './game.js?v=202612111550';
import { cowSVG } from './art.js?v=202612111550';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612111550';
import { play } from './audio.js?v=202612111550';
import { growMs, growth, SEEDS, plantableNow } from './garden.js?v=202612111550';
import { addBasket } from './park.js?v=202612111550';
import { tickPetShop } from './petshop.js?v=202612111550';
import { teaOpen } from './teahouse.js?v=202612111550';
import { knitOpen } from './knitshop.js?v=202612111550';
import { festivalNow, giveTokens } from './festcal.js?v=202612111550';
import { ovensUnlocked, ovensOpen, ovensWant, bakeryTabs, bindBakeryTabs, openOvens } from './ovens.js?v=202612111550';

const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const BAKER = { id: 'butterbun', name: 'Butterbun', base: '#fffaf3', spot: '#e8b878', snout: '#ffd0c0', acc: '' };
const H = 3600000;
const buff = (key, ms) => () => { const s = G.state; s.buffs = s.buffs || {}; s.buffs[key] = Math.max(Date.now(), s.buffs[key] || 0) + ms; };

// Pastry art, in the game's outlined pastel style.
const P = {
  turnover: `<path d="M8 44 Q8 16 40 14 Q54 14 52 26 Z" fill="#f2cf8b" ${st()}/><path d="M8 44 L52 26 Q50 42 30 46 Q16 48 8 44Z" fill="#e8b878" ${st()}/><path d="M20 30 l4 -3 M28 26 l4 -3 M36 22 l4 -3" stroke="#c98a4a" stroke-width="2" stroke-linecap="round"/><circle cx="14" cy="42" r="3" fill="#ff5c6c" ${st(1.1)}/><circle cx="20" cy="20" r="1.4" fill="#fff"/><circle cx="30" cy="34" r="1.4" fill="#fff"/>`,
  bun: `<ellipse cx="30" cy="46" rx="22" ry="6" fill="#fff" ${st(1.6)}/><path d="M10 40 Q8 20 30 18 Q52 20 50 40Z" fill="#e8b878" ${st()}/><path d="M30 24 q10 2 8 10 q-3 6 -9 3 q-4 -3 0 -6 q3 -1 3 2" stroke="#a86a3a" stroke-width="2.6" fill="none"/>`,
  bread: `<path d="M8 44 V30 Q8 14 30 14 Q52 14 52 30 V44Z" fill="#ffd6e2" ${st()}/><path d="M16 22 q4 -4 8 0 M28 20 q4 -4 8 0 M38 24 q4 -4 8 0" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M30 40 C20 32 22 24 30 29 C38 24 40 32 30 40Z" fill="#ff8fb1"/>`,
  moon: `<circle cx="30" cy="32" r="18" fill="#8a5a3a" ${st()}/><path d="M14 30 Q30 38 46 30" stroke="#fff3d6" stroke-width="4" fill="none"/><path d="M38 18 A8 8 0 1 0 44 28 A6 6 0 1 1 38 18Z" fill="#fff3b0" ${st(1.2)}/>`,
  cookie: `<circle cx="30" cy="32" r="18" fill="#f2cf8b" ${st()}/>${[[22, 26], [36, 24], [30, 36], [20, 38], [40, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#7a5240"/>`).join('')}`,
  macaron: `${[[18, 40, '#ffc9dc'], [42, 40, '#c6a8f0'], [30, 26, '#ffd86b']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y - 4}" rx="11" ry="5" fill="${c}" ${st(1.8)}/><rect x="${x - 10}" y="${y - 4}" width="20" height="4" fill="#fff" ${st(1.2)}/><ellipse cx="${x}" cy="${y + 2}" rx="11" ry="5" fill="${c}" ${st(1.8)}/>`).join('')}`,
  shortbread: `${[[14, 30], [30, 24], [46, 30]].map(([x, y]) => `<rect x="${x - 9}" y="${y}" width="18" height="18" rx="3" fill="#fbe3a8" ${st(1.8)}/><circle cx="${x}" cy="${y + 9}" r="3" fill="#c6a8f0"/>`).join('')}`,
  tart: `<path d="M8 36 Q8 48 30 48 Q52 48 52 36Z" fill="#e8b878" ${st()}/><ellipse cx="30" cy="36" rx="22" ry="7" fill="#fff6c8" ${st(1.8)}/>${[[22, 35], [38, 35], [30, 32]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="1.8" ry="3" transform="rotate(${a}) translate(0 -3)" fill="#fff"/>`).join('')}<circle r="1.6" fill="#ffd86b"/></g>`).join('')}`,
  pup: `<path d="M14 36 L18 54 H42 L46 36Z" fill="#a9c8f5" ${st()}/><path d="M12 36 Q12 18 30 18 Q48 18 48 36Z" fill="#fff4d6" ${st()}/><circle cx="24" cy="28" r="2" fill="${O}"/><circle cx="36" cy="28" r="2" fill="${O}"/><ellipse cx="30" cy="32" rx="3" ry="2" fill="${O}"/><path d="M14 24 Q8 18 12 12 Q18 16 18 22Z M46 24 Q52 18 48 12 Q42 16 42 22Z" fill="#c9a27a" ${st(1.6)}/>`,
  fish: `<path d="M10 32 Q24 16 40 32 Q24 48 10 32Z" fill="#ffb86b" ${st()}/><path d="M40 32 L52 22 V42Z" fill="#ffb86b" ${st()}/><circle cx="20" cy="30" r="2" fill="${O}"/><path d="M26 26 q4 6 0 12" stroke="#fff" stroke-width="2" fill="none"/>`,
  eclair: `<rect x="8" y="26" width="44" height="16" rx="8" fill="#f2cf8b" ${st()}/><path d="M10 30 Q30 22 50 30 Q50 34 30 34 Q10 34 10 30Z" fill="#8a5a3a"/><path d="M28 28 C24 24 24 30 28 32 C32 30 32 24 28 28Z" fill="#ff8fb1"/>`,
  honey: `<path d="M10 46 Q8 26 30 24 Q52 26 50 46Z" fill="#ffd36e" ${st()}/><path d="M14 34 H46 M12 40 H48" stroke="#e8a83a" stroke-width="2"/><g transform="translate(38 18)"><ellipse rx="7" ry="5" fill="#ffd86b" ${st(1.4)}/><path d="M-2 -5 V5 M2 -5 V5" stroke="${O}" stroke-width="1.6"/></g>`,
  jelly: `<path d="M14 48 Q12 24 30 22 Q48 24 46 48Z" fill="#a9d8f0" ${st()}/><path d="M18 30 q4 -4 8 0" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M30 8 Q22 18 30 22 Q38 18 30 8Z" fill="#7fc6ea" ${st(1.4)}/>`,
  scone: `<path d="M10 46 L16 24 Q30 16 44 24 L50 46Z" fill="#e8c18a" ${st()}/><ellipse cx="30" cy="22" rx="12" ry="4" fill="#fff" ${st(1.4)}/><circle cx="30" cy="18" r="4" fill="#e0475a" ${st(1.2)}/>`,
  roll: `<ellipse cx="22" cy="36" rx="14" ry="11" fill="#f2cf8b" ${st()}/><ellipse cx="40" cy="38" rx="13" ry="10" fill="#e8b878" ${st()}/><path d="M16 32 q6 -4 12 0 M34 34 q6 -4 12 0" stroke="#fff" stroke-width="2" fill="none"/>`,
  earlgrey: `<path d="M8 40 H52 L48 46 H12Z" fill="#fff" ${st(1.6)}/>${[[18, 32], [30, 28], [42, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#e8d1b0" ${st(1.6)}/><circle cx="${x}" cy="${y}" r="3" fill="#c6a8f0"/>`).join('')}`,
  knot: `<path d="M14 40 Q6 28 18 20 Q30 14 34 26 Q38 38 26 42 Q16 44 18 32 Q20 24 30 24 Q46 24 46 36 Q46 46 34 46" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M14 40 Q6 28 18 20 Q30 14 34 26 Q38 38 26 42 Q16 44 18 32 Q20 24 30 24 Q46 24 46 36 Q46 46 34 46" fill="none" stroke="#a8704a" stroke-width="7" stroke-linecap="round"/>${[[18, 22], [34, 28], [24, 40], [44, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`).join('')}`,
  ginger: `<circle cx="30" cy="18" r="8" fill="#c97a4a" ${st()}/><path d="M22 26 H38 L44 34 L38 36 L40 50 H32 L30 42 L28 50 H20 L22 36 L16 34Z" fill="#c97a4a" ${st()}/><path d="M24 30 H36" stroke="#fff" stroke-width="1.8" stroke-dasharray="2 2"/><circle cx="27" cy="17" r="1.2" fill="#fff"/><circle cx="33" cy="17" r="1.2" fill="#fff"/>`,
};
export const pastrySVG = (id) => `<svg viewBox="0 0 60 60"><ellipse cx="30" cy="52" rx="20" ry="4" fill="rgba(107,74,63,.14)"/>${P[id] || P.bun}</svg>`;

const has = {
  shop: () => true,
  flowers: (s) => (s.fshop.sold || 0) > 0 || (s.fshop.slots || []).some(Boolean) || Object.values(s.garden.inv || {}).some((n) => n > 0),
  pets: (s) => !!s.pshop.opened,
  patio: () => true,
  park: (s) => !!(s.park && s.park.pets && s.park.pets.length),
  tea: (s) => teaOpen(s),
  yarn: (s) => knitOpen(s),
  market: (s) => !!(s.market && s.market.open),
  fest: () => !!festivalNow(),
};
const PLACE = { shop: '📚 Bookshop', flowers: '🌷 Flower Shop', pets: '🐾 Pet Shop', patio: '🌱 Patio', park: '🌳 Park', tea: '🍵 Tea house', yarn: '🧶 Woolly Nook', market: '🧺 Farmers Market', fest: '🎉 Festival' };

// mins = price in minutes of your active bookshop earnings, so bakes grow with your shop.
// cap = the most a bake ever costs, for bakes that hand out things with a fixed coin value
// (seeds, pet treats), so they never cost far more than buying the same things in town.
export const BAKES = [
  { id: 'swirl', art: 'bun', name: 'Cinnamon swirls', place: 'shop', mins: 8, what: 'Every bookshop sale +15% for 2 hours.', use: buff('shopSales', 2 * H) },
  { id: 'milkbread', art: 'bread', name: 'Strawberry milk bread', place: 'shop', mins: 4, what: 'Pats give +1 extra heart for 30 minutes.', use: buff('patHeart', H / 2) },
  { id: 'moonpie', art: 'moon', name: 'Moon pie', place: 'shop', mins: 3, what: 'A Curious Cow comes in right away.', use: () => { const c = G.state.curious; if (!c.waiting) c.nextIn = 1; } },
  { id: 'butter', art: 'cookie', name: 'Butter cookies', place: 'shop', mins: 5, what: 'An hour of away sales goes straight into the Milk Churn.', use: () => E.fillChurn(G.state, 3600) },
  { id: 'macaron', art: 'macaron', name: 'Rose macarons', place: 'flowers', mins: 3, what: 'Flower Shop customers come twice as fast for 1 hour.', use: buff('flowerFast', H) },
  { id: 'shortbread', art: 'shortbread', name: 'Lavender shortbread', place: 'flowers', mins: 3, what: 'Flowers sell for 20% more for 2 hours.', use: buff('flowerPrice', 2 * H) },
  { id: 'daisytart', art: 'tart', name: 'Daisy custard tarts', place: 'flowers', mins: 2, cap: 250, what: 'Three random seeds for your patio, from any you can plant right now.', use: randomSeeds(3) },
  { id: 'pupcake', art: 'pup', name: 'Pup-cake box', place: 'pets', mins: 2, cap: 300, what: '3 Party pupcakes for your pets (+6 hearts each).', use: () => { const t = G.state.pet.treats; t.pupcake = (t.pupcake || 0) + 3; } },
  { id: 'fishpuff', art: 'fish', name: 'Fishy cream puffs', place: 'pets', mins: 3, what: 'A stray turns up at the Pet Shop door right now.', use: () => { const p = G.state.pshop; if (!p.stray) { p.nextStray = 0; p.strays = Math.max(0, (p.strays || 0) - 1); tickPetShop(); } } },
  { id: 'eclair', art: 'eclair', name: 'Adoption éclairs', place: 'pets', mins: 4, what: 'Cows are much more likely to adopt for 4 hours.', use: buff('adopt', 4 * H) },
  { id: 'honeybun', art: 'honey', name: 'Honey bee buns', place: 'patio', mins: 3, what: 'Every growing pot jumps a quarter of the way to bloom.', use: () => { for (const sl of G.state.patio.slots) if (sl && sl.seed && growth(sl) < 1) sl.planted -= growMs(sl) * 0.25; } },
  { id: 'jelly', art: 'jelly', name: 'Raindrop jellies', place: 'patio', mins: 2, what: 'Waters every pot in the garden.', use: () => { for (const sl of G.state.patio.slots) if (sl && sl.seed) sl.watered = true; } },
  { id: 'scone', art: 'scone', name: 'Picnic scones', place: 'park', mins: 3, what: '12 hearts straight into the park toy basket.', use: () => addBasket(12) },
  { id: 'duckroll', art: 'roll', name: 'Duck bread rolls', place: 'park', mins: 2, what: 'The ducks are delighted: +10 hearts for you.', use: () => { G.state.hearts += 10; } },
  { id: 'earlgrey', art: 'earlgrey', name: 'Earl Grey biscuits', place: 'tea', mins: 6, what: 'Tea house customers come twice as fast for 2 hours.', use: buff('teaFast', 2 * H) },
  { id: 'turnover', art: 'turnover', name: 'Apple turnovers', place: 'market', mins: 6, what: 'Farmers Market cows buy from your crates twice as fast for 2 hours.', use: buff('marketFast', 2 * H) },
  { id: 'cocoaknot', art: 'knot', name: 'Cocoa knots', place: 'yarn', mins: 6, what: 'The Woolly Nook knitting circle knits twice as fast for 2 hours.', use: buff('knitFast', 2 * H) },
  { id: 'gingerbread', art: 'ginger', name: 'Festival gingerbread', place: 'fest', mins: 4, what: '10 festival tokens.', use: () => giveTokens(G.state, 10) },
];

// Random seeds from the ones you could plant today (no mutants, nothing still locked).
// Returns a note for the toast so you can see what you got.
function randomSeeds(n) {
  return () => {
    const s = G.state; const g = s.garden;
    const pool = SEEDS.filter((sd) => plantableNow(s, sd));
    if (!pool.length) return '';
    const got = [];
    for (let i = 0; i < n; i++) { const sd = pool[Math.floor(Math.random() * pool.length)]; g.seeds[sd.id] = (g.seeds[sd.id] || 0) + 1; got.push(sd.name); }
    return `You got ${got.join(', ')}.`;
  };
}

export const bakePrice = (s, b) => Math.min(b.cap || Infinity, Math.max(150, Math.round(E.activeMoneyPerMinute(s) * b.mins / 10) * 10));

// Four bakes each morning, chosen with a seed from the date, from places you run, spread over places.
function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
export function todaysBakes(s = G.state) {
  const rnd = seeded('bakery-' + dayKey());
  const pool = BAKES.filter((b) => has[b.place](s)).map((b) => ({ b, r: rnd() })).sort((x, y) => x.r - y.r).map((x) => x.b);
  const out = []; const used = new Set();
  for (const b of pool) if (out.length < 4 && !used.has(b.place)) { out.push(b); used.add(b.place); }
  for (const b of pool) if (out.length < 4 && !out.includes(b)) out.push(b);
  return out;
}
const bakeryDay = (s) => { if (!s.bakery || s.bakery.day !== dayKey()) s.bakery = { day: dayKey(), bought: [], total: (s.bakery && s.bakery.total) || 0 }; return s.bakery; };
export const bakesLeft = (s = G.state) => { const bk = bakeryDay(s); return todaysBakes(s).filter((b) => !bk.bought.includes(b.id)).length; };

function hoursLeft() { const n = new Date(); const end = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); return Math.max(1, Math.ceil((end - n) / H)); }
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');

function scene(menu) {
  const cow = inner(cowSVG(BAKER, 'happy'));
  return `<div class="bk-scene"><svg viewBox="0 0 360 200" aria-hidden="true">
    <rect width="360" height="200" fill="#fff3d6"/><rect width="360" height="20" fill="#ffb86b"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 30} 20 h30 v8 q-15 8 -30 0Z" fill="${i % 2 ? '#fff' : '#ffb86b'}" ${st(1.4)}/>`).join('')}
    <rect y="140" width="360" height="60" fill="#e3b47c"/><path d="M0 140 H360" ${st(2.4)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 48} 140 V200" stroke="#c48b55" stroke-width="2"/>`).join('')}
    <rect x="20" y="40" width="110" height="64" rx="8" fill="#cfe9f7" ${st(2.4)}/><path d="M75 40 V104 M20 72 H130" ${st(1.6)}/>
    <rect x="170" y="38" width="160" height="40" rx="8" fill="#5a3e36" ${st()}/><text x="250" y="57" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="14" fill="#fff" text-anchor="middle">Today's bakes</text><text x="250" y="72" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="10" fill="#ffd6e2" text-anchor="middle">fresh every morning</text>
    <rect x="150" y="92" width="200" height="60" rx="8" fill="#fff" ${st(2.4)}/><rect x="156" y="98" width="188" height="36" rx="5" fill="#eaf6ff" ${st(1.6)}/>
    ${menu.map((b, i) => `<svg x="${160 + i * 46}" y="96" width="42" height="40" viewBox="0 0 60 60">${P[b.art]}</svg>`).join('')}
    <svg x="12" y="62" width="110" height="124" viewBox="0 0 100 112">${cow}
      <path d="M34 22 Q26 8 38 6 Q42 -4 50 2 Q58 -4 62 6 Q74 8 66 22Z" fill="#fff" ${st(2.4)}/><rect x="34" y="18" width="32" height="8" rx="3" fill="#fff" ${st(2.2)}/>
      <path d="M36 74 H64 L66 100 Q50 104 34 100Z" fill="#ffd6e5" ${st()}/><path d="M50 82 C44 77 42 84 50 90 C58 84 56 77 50 82Z" fill="#ff8fb1"/></svg>
    <rect x="96" y="160" width="60" height="15" rx="7" fill="#fff" ${st(1.6)}/><text x="126" y="171" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="9.5" fill="${O}" text-anchor="middle">Butterbun</text>
  </svg></div>`;
}

// From the map: the ovens tab when something is waiting there and today's treats are bought.
export function openBakeryFromMap() {
  const s = G.state;
  if (ovensOpen(s) && ovensWant(s) && !bakesLeft(s)) openOvens(); else openBakery();
}

export function openBakery() {
  const s = G.state; const bk = bakeryDay(s); const menu = todaysBakes(s);
  const tabs = ovensUnlocked(s) || ovensOpen(s);
  const m = openModal(`<h2>🥐 Butter & Bun Bakery</h2>${tabs ? bakeryTabs('menu') : ''}<p class="small" style="text-align:center">Butterbun bakes a new menu every morning. Each treat powers up one of the places you run.</p>
    ${scene(menu)}
    ${menu.map((b) => { const got = bk.bought.includes(b.id); const p = bakePrice(s, b); return `<div class="row bk-row"><div class="thumb">${pastrySVG(b.art)}</div><div class="grow"><div class="name">${esc(b.name)}</div><div class="sub"><span class="bk-tag">${PLACE[b.place]}</span> ${esc(b.what)}</div></div>
      ${got ? '<span class="secret-tag">Bought ✓</span>' : `<button class="buy" data-bake="${b.id}" data-cost="${p}" ${s.money < p ? 'disabled' : ''}>${ico('coin')} ${money(p)}</button>`}</div>`; }).join('')}
    <p class="hint" style="text-align:center">${BAKES.length} bakes in the rotation. Fresh menu in ${hoursLeft()} hour${hoursLeft() === 1 ? '' : 's'}.</p>
    <div class="btns"><button class="pill" id="bkClose">Close</button></div>`);
  m.querySelector('#bkClose').onclick = closeModal;
  if (tabs) bindBakeryTabs(m);
  m.querySelectorAll('[data-bake]').forEach((btn) => { btn.onclick = () => {
    const b = BAKES.find((x) => x.id === btn.dataset.bake); const p = bakePrice(s, b);
    if (bk.bought.includes(b.id) || s.money < p) return;
    s.money -= p; bk.bought.push(b.id); bk.total = (bk.total || 0) + 1;
    const note = b.use();
    play('yay'); confetti(18);
    save(); changed('money'); changed('hearts'); changed('patio'); changed('pshop'); changed('park'); changed('fshop');
    openBakery();
    toast(`Yum! <b>${esc(b.name)}</b>: ${esc(typeof note === 'string' && note ? note : b.what)}`, 3600);
  }; });
}

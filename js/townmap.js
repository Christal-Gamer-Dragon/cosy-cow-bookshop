// A little town map: every place on one page, with a dot where something is ready.
import { G, E, save, dayKey } from './game.js?v=202612200220';
import { $, money, ico, openModal, closeModal, toast, confetti, fillIcons } from './ui.js?v=202612200220';
import { play } from './audio.js?v=202612200220';
import { readyBlooms } from './patio.js?v=202612200220';
import { tillCap } from './flowershop.js?v=202612200220';
import { UNLOCK_AT, flowersSold } from './petshop.js?v=202612200220';
import { basketHearts } from './park.js?v=202612200220';
import { myPets, feedsLeft } from './petlife.js?v=202612200220';
import { totalPlaysLeft } from './minigames.js?v=202612200220';
import { showcase, showcaseNew } from './store.js?v=202612200220';
import { teaOpen, potFull, tickTea } from './teahouse.js?v=202612200220';
import { canClaim } from './calendar.js?v=202612200220';
import { bakesLeft, BAKER } from './bakery.js?v=202612200220';
import { PURL, knitOpen, knitUnlocked, basketFull, ordersWaiting, tickKnit, KNIT_OPEN_COST } from './knitshop.js?v=202612200220';
import { BRAMBLE, marketOpen, marketUnlocked, marketWants, tinCoins, listsWaiting, tickMarket, MARKET_OPEN_COST } from './market.js?v=202612200220';
import { DRIVER as DOT, vanOpen, vanUnlocked, vanWants, vanAway, vanBack, VAN_COST, VAN_ART, routeOf as vanRoute } from './van.js?v=202612200220';
import { cowBookWants, newStamps, stampCount, TOTAL as CB_TOTAL } from './cowbook.js?v=202612200220';
import { seasonOf, SEASON_INFO } from './seasonal.js?v=202612200220';
import { newSeason, openSeasonCard } from './seasons.js?v=202612200220';
import { clubOpen, clubUnlocked, clubWants, meetingOn as clubNight, daysToClub, CLUB_COST } from './bookclub.js?v=202612200220';
import { ovensOpen, ovensWant, tinCoins as breadCoins, ordersWaiting as cartOrders, idleOvens, canBakeAny, tickOvens } from './ovens.js?v=202612200220';
import { restoOpen, tipCoins, rs as restoState } from './restaurant.js?v=202612200220';
import { TINKER, toyStoreOpen, toysWant, wishesWaiting, jarCoins, jarFull, tickToys } from './toystore.js?v=202612200220';
import { PROJECTS, activeProject, projectsOpen, isBuilt, progress, openProjects } from './town.js?v=202612200220';
import { startPhoto, townPhoto } from './photo.js?v=202612200220';
import { openCollections, collectReady } from './collections.js?v=202612200220';
import { mapSkyFX, skyNow, openSkyCard, isRainy } from './sky.js?v=202612200220';
import { pondReady, castsLeft } from './fish.js?v=202612200220';
import { checkMail, mailWants, lettersWaiting, deliverable, unreadLetters } from './requests.js?v=202612200220';
import { bayPlace, bayShows, KEEPERS } from './bay.js?v=202612200220';
import { checklistInfo, claimChecklist, HALF_HEARTS } from './daily.js?v=202612200220';
import { LOOKS, LOOK_HEARTS, PLACE_NAMES, lookOf, ownsLook, pickLook, recolor, recolorPlace as K, setPlace, curPlace, reopenPlace } from './looks.js?v=202612200220';

import { cowSVG } from './art.js?v=202612200220';
import { COWS } from './data.js?v=202612200220';
import { me, myCowSVG } from './mycow.js?v=202612200220';

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// The mailbox: cow letters asking for things (requests.js).
function mailRow(s) {
  checkMail(s);
  const n = lettersWaiting(s); const d = deliverable(s); const u = unreadLetters(s);
  return { id: 'mail', icon: '📮', name: 'Mailbox', ready: mailWants(s), text: d ? `${plural(d, 'letter')} you can answer now` : u ? `${plural(u, 'new letter')} from cows in town` : n ? `${plural(n, 'letter')} waiting` : 'New letters every morning' };
}
// Each place: what is happening there, and whether it wants you (ready = a dot on the map).
export function places() {
  const s = G.state;
  tickTea(); tickKnit(); tickMarket(); tickToys(); tickOvens();
  const c = s.churn;
  const capFrac = Math.min(1, c.secs / E.churnCap(s));
  const blooms = readyBlooms();
  const f = s.fshop; const till = f.till || 0;
  const p = s.pshop;
  const pets = myPets();
  const feeds = pets.length ? feedsLeft() : 0;
  const basket = s.park && s.park.pets && s.park.pets.length ? basketHearts() : 0;
  const games = totalPlaysLeft();
  return [
    { id: 'shop', icon: '📚', name: 'Bookshop', ready: capFrac >= 0.999 || s.curious.waiting,
      text: s.curious.waiting ? 'A Curious Cow is waiting' : capFrac >= 0.999 ? `Milk Churn is full: ${money(c.money)}` : c.money >= 1 ? `${money(c.money)} in the churn` : 'Cows are browsing' },
    ...(toyStoreOpen(s) ? [{ id: 'toys', icon: '🧸', name: 'Toy shelf', ready: toysWant(s),
      text: jarFull(s) ? 'The piggy bank is full' : wishesWaiting(s) ? `${plural(wishesWaiting(s), 'cow')} wishing for toys` : `${money(jarCoins(s))} in the piggy bank` }] : []),
    { id: 'games', icon: '🎮', name: 'Games corner', ready: games > 0, quiet: true, text: games ? `${plural(games, 'daily game')} left` : 'All played today' },
    { id: 'patio', icon: '🌱', name: 'Garden', ready: blooms > 0, text: blooms ? `${plural(blooms, 'flower')} ready to pick` : 'Flowers are growing' },
    { id: 'flowers', icon: '🌷', name: 'Flower Shop', ready: till >= tillCap(s) || (!f.slots.some(Boolean) && (Object.values(s.garden.inv).some((n) => n > 0) || f.bqInv.length > 0)),
      text: !f.slots.some(Boolean) ? 'The stands are empty' : till >= tillCap(s) ? 'The register is full' : till >= 1 ? `${money(till)} in the register` : 'Open and selling' },
    { id: 'pets', icon: '🐾', name: 'Pet Shop', locked: !p.unlocked, ready: p.unlocked && (!p.opened || !!p.stray),
      text: !p.unlocked ? `Sell ${Math.max(0, UNLOCK_AT - flowersSold(s))} more flowers to open` : !p.opened ? 'Ready to open!' : p.stray ? 'A stray is at the door' : plural(p.pets.length, 'pet') + ' looked after' },
    { id: 'apt', icon: '🏠', name: 'Apartment', ready: feeds > 0, text: feeds ? 'Your pets would love a treat' : 'Home sweet home' },
    mailRow(s),
    { id: 'bakery', icon: '🥐', name: 'Bakery', ready: !(s.bakery && s.bakery.day === dayKey() && s.bakery.bought.length), text: 'Fresh bakes today' },
    ...(ovensOpen(s) ? [{ id: 'cart', icon: '🥧', name: 'Pastry cart', ready: ovensWant(s),
      text: cartOrders(s) ? `${plural(cartOrders(s), 'order')} at the cart` : idleOvens(s) && canBakeAny(s) ? `${plural(idleOvens(s), 'oven')} free to bake` : `${money(breadCoins(s))} in the bread tin` }] : []),
    ...(clubOpen(s) || clubUnlocked(s) ? [{ id: 'club', icon: '📖', name: 'Book club', ready: clubWants(s),
      text: !clubOpen(s) ? (s.money >= CLUB_COST ? 'Your regulars want to start one!' : `Start it for ${money(CLUB_COST)}`) : clubNight(s) ? 'Club night! The cows are waiting' : daysToClub() === 1 ? 'Club night is tomorrow' : daysToClub() === 7 ? 'See you next Friday' : `Next club night in ${daysToClub()} days` }] : []),
    ...(vanOpen(s) || vanUnlocked(s) ? [{ id: 'van', icon: '🚐', name: 'Library van', ready: vanWants(s),
      text: !vanOpen(s) ? (s.money >= VAN_COST ? 'Dot wants to drive your books around town!' : `Buy the van for ${money(VAN_COST)}`) : vanBack(s) ? `Dot is back from ${vanRoute(s.van.trip.route).name}` : vanAway(s) ? `Driving to ${vanRoute(s.van.trip.route).name}` : 'Loaded and ready to drive' }] : []),
    { id: 'cowbook', icon: '📔', name: 'Cow book', ready: cowBookWants(s), text: newStamps(s) ? `${plural(newStamps(s), 'new stamp')} to collect` : `${stampCount(s)}/${CB_TOTAL} stamps` },
    { id: 'store', icon: '🛋️', name: 'Home Store', ready: showcaseNew() && !(s.store && s.store.seen === dayKey()), text: `Today: ${showcase().name} collection` },
    ...(restoOpen(s) ? [{ id: 'resto', icon: '🍽️', name: 'Restaurant', ready: tipCoins(s) > 0 || !!restoState(s).cooking,
      text: restoState(s).cooking ? 'A dish is waiting in the kitchen' : tipCoins(s) > 0 ? `${money(tipCoins(s))} in the tip jar` : 'Cook, then serve the cows' }] : []),
    ...(teaOpen(s) ? [{ id: 'tea', icon: '🍵', name: 'Tea house', ready: potFull(s) || !s.tea.menu.length, text: potFull(s) ? 'The teapot is full' : `${money(s.tea.pot || 0)} in the teapot` }] : []),
    ...(knitUnlocked(s) || knitOpen(s) ? [{ id: 'yarn', icon: '🧶', name: 'Woolly Nook', ready: (!knitOpen(s) && s.money >= KNIT_OPEN_COST) || basketFull(s) || ordersWaiting(s) > 0,
      text: !knitOpen(s) ? (s.money >= KNIT_OPEN_COST ? 'Ready for its grand opening!' : `Grand opening: ${money(KNIT_OPEN_COST)}`) : basketFull(s) ? 'The yarn basket is full' : ordersWaiting(s) ? `${plural(ordersWaiting(s), 'custom order')} on the board` : `${money(s.yarn.basket || 0)} in the yarn basket` }] : []),
    ...(marketUnlocked(s) || marketOpen(s) ? [{ id: 'market', icon: '🧺', name: 'Farmers Market', ready: (!marketOpen(s) && s.money >= MARKET_OPEN_COST) || marketWants(s),
      text: !marketOpen(s) ? (s.money >= MARKET_OPEN_COST ? 'Ready for its grand opening!' : `Grand opening: ${money(MARKET_OPEN_COST)}`) : listsWaiting(s) ? `${plural(listsWaiting(s), 'shopping list')} waiting` : `${money(tinCoins(s))} in the cash tin` }] : []),
    ...(bayPlace(s) ? [bayPlace(s)] : []),
    { id: 'park', icon: '🌳', name: 'Park', ready: basket > 0, text: basket ? `${basket} hearts in the toy basket` : s.park.pets.length ? `${plural(s.park.pets.length, 'pet')} playing` : 'Bring a pet to play' },
  ];
}

// The games corner has its own bell, so it doesn't light the map button.
export const anyReady = () => places().some((x) => x.ready && !x.locked && !x.quiet);

// ---------- the illustrated map ----------
const O = '#6b4a3f';
const st = (w = 2.2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// The town follows the real seasons: grass, trees and a little weather drawn over the map.
let SEA = 'summer';
const LOOK = {
  spring: { grass: '#d8f2c8', blade: '#ade095', park: '#c4eab0', tree: '#9ad67a', tree2: '#ffc9dc' },
  summer: { grass: '#d4f0c4', blade: '#a9d88f', park: '#bfe8a8', tree: '#8fd16f', tree2: '#ffc9dc' },
  fall: { grass: '#e9ecc0', blade: '#d2c98a', park: '#dfe5ac', tree: '#ffb04a', tree2: '#f2805a' },
  winter: { grass: '#eef5fc', blade: '#d3e3f2', park: '#e4eef8', tree: '#cfe3d4', tree2: '#e3d6ef' },
};
const treeCol = (c) => (c === '#8fd16f' ? LOOK[SEA].tree : c === '#ffc9dc' ? LOOK[SEA].tree2 : c);
const tree = (x, y, sc = 1, c = '#8fd16f') => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-3" y="0" width="6" height="14" fill="#b4835a" ${st(1.6)}/><circle cx="0" cy="-6" r="13" fill="${treeCol(c)}" ${st(2)}/>${SEA === 'winter' ? '<path d="M-11 -12 Q-6 -20 0 -19 Q7 -20 11 -12 Q5 -15 0 -13 Q-5 -15 -11 -12Z" fill="#fff"/>' : SEA === 'spring' && c === '#8fd16f' ? '<circle cx="-5" cy="-10" r="2.2" fill="#ffc9dc"/><circle cx="5" cy="-4" r="2.2" fill="#fff0f6"/><circle cx="-2" cy="0" r="2" fill="#ffc9dc"/>' : SEA === 'fall' && c === '#8fd16f' ? '<circle cx="5" cy="-9" r="3" fill="#f2805a"/><circle cx="-4" cy="-2" r="2.6" fill="#ffd36e"/>' : ''}<circle cx="-5" cy="-9" r="2.5" fill="#fff" opacity=".5"/></g>`;
// Little seasonal touches drawn over the whole map (fixed spots, so it doesn't jump about).
function seasonFX() {
  const k = Math.ceil(MAP_W / 360); const spots = Array.from({ length: 34 * k }, (_, i) => [((i * 97 + 31) % (MAP_W - 16)) + 8, ((i * 211 + 57) % (MAP_H - 20)) + 10, i]);
  if (SEA === 'winter') return `<g opacity=".9" pointer-events="none">${spots.map(([x, y, i]) => `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3) * 0.7}" fill="#fff" stroke="#c9dcef" stroke-width=".5"/>`).join('')}</g>`;
  if (SEA === 'fall') return `<g pointer-events="none">${spots.slice(0, 22 * k).map(([x, y, i]) => `<path d="M${x} ${y} q3 -4 6 0 q-3 4 -6 0Z" fill="${['#ffb04a', '#f2805a', '#ffd36e'][i % 3]}" stroke="${O}" stroke-width=".6" transform="rotate(${(i * 47) % 360} ${x + 3} ${y})"/>`).join('')}</g>`;
  if (SEA === 'spring') return `<g pointer-events="none">${spots.slice(0, 24 * k).map(([x, y, i]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="1.3" fill="${i % 2 ? '#ffc9dc' : '#fff0f6'}" stroke="#f7a8c4" stroke-width=".5" transform="rotate(${(i * 53) % 360} ${x} ${y})"/>`).join('')}</g>`;
  return `<g pointer-events="none">${spots.slice(0, 6 * k).map(([x, y, i]) => `<g transform="translate(${x} ${y})"><path d="M0 0 q-5 -6 -6 0 q1 5 6 0 q5 -6 6 0 q-1 5 -6 0Z" fill="${['#ffd36e', '#c6a8f0', '#a9c8f5'][i % 3]}" stroke="${O}" stroke-width=".6"/></g>`).join('')}</g>`;
}
// Each building has its own shape, drawn in the game's soft outlined style.
const shadow = (w, h) => `<ellipse cx="${w / 2}" cy="${h + 2}" rx="${w * 0.56}" ry="4.5" fill="rgba(107,74,63,.16)"/>`;
let clipN = 0;
// Rows of scalloped roof tiles, clipped to the roof's outline.
function tiles(d, fill, line, r = 5) {
  const id = `tmc${++clipN}`; let rows = '';
  for (let y = -4; y < 80; y += r * 1.5) { let p = `M-10 ${y}`; for (let x = -10 + ((y / (r * 1.5)) % 2 ? r : 0); x < 120; x += r * 2) p += ` a${r} ${r} 0 0 0 ${r * 2} 0`; rows += `<path d="${p}" fill="none" stroke="${line}" stroke-width="1.3" opacity=".55"/>`; }
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${rows}</g><path d="${d}" fill="none" ${st()}/>`;
}
const pane = (x, y, w, h, fill = '#cfe9f7', arch = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${arch ? w / 2 : 2.5}" fill="${fill}" ${st(1.6)}/><path d="M${x + w / 2} ${y + (arch ? w / 2 : 1)} V${y + h} M${x} ${y + h * 0.55} H${x + w}" stroke="#fff" stroke-width="1.4" opacity=".9"/>`;
const shutters = (x, y, w, h, c) => `<rect x="${x - 6}" y="${y}" width="5" height="${h}" rx="1.5" fill="${c}" ${st(1.2)}/><rect x="${x + w + 1}" y="${y}" width="5" height="${h}" rx="1.5" fill="${c}" ${st(1.2)}/>`;
const flowerBox = (x, y, w, cols = ['#ff8fb1', '#ffd86b', '#c6a8f0']) => `<rect x="${x}" y="${y}" width="${w}" height="5" rx="2" fill="#b4835a" ${st(1.3)}/>${Array.from({ length: Math.max(2, Math.floor(w / 5)) }, (_, i) => `<circle cx="${x + 2.5 + i * 5}" cy="${y - 1.5}" r="2.4" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width=".9"/>`).join('')}`;
const smoke = (x, y) => `<g opacity=".75"><circle cx="${x}" cy="${y}" r="3.5" fill="#fff"/><circle cx="${x + 4}" cy="${y - 7}" r="4.5" fill="#fff"/><circle cx="${x + 1}" cy="${y - 15}" r="5.5" fill="#fff"/></g>`;
const awning = (x, y, w, c, n = 6) => { const aw = w / n; return Array.from({ length: n }, (_, i) => `<path d="M${x + i * aw} ${y} h${aw} v7 a${aw / 2} ${aw / 2.4} 0 0 1 -${aw} 0Z" fill="${i % 2 ? '#fff' : c}" ${st(1.3)}/>`).join(''); };
const lamp = (x, y) => `<path d="M${x} ${y} v-5 h5" ${st(1.3)} fill="none"/><path d="M${x + 2} ${y - 5} h6 l-1 6 h-4Z" fill="#ffe9a8" ${st(1.2)}/>`;
// The little pastry cart beside the tea house.
const MAILBOX = (flag) => `<g><ellipse cx="12" cy="44" rx="11" ry="2.6" fill="rgba(107,74,63,.16)"/><path d="M12 44 V24" stroke="#b4835a" stroke-width="3.4"/><path d="M0 14 Q0 2 12 2 Q24 2 24 14 V26 H0Z" fill="#ff8fa8" ${st(1.6)}/><path d="M0 14 H24" stroke="${O}" stroke-width="1.2" opacity=".5"/><rect x="5" y="16" width="14" height="3" rx="1.5" fill="#fff" ${st(1)}/>${flag ? `<path d="M24 8 V-4 h9 v6 h-9" fill="#ffd36e" ${st(1.4)}/><rect x="2" y="-2" width="12" height="8" rx="1" fill="#fff" ${st(1)} transform="rotate(-12 8 2)"/>` : `<path d="M24 14 h7 v-5 h-4" fill="none" ${st(1.4)}/>`}</g>`;
const CART = () => `<g><ellipse cx="20" cy="40" rx="20" ry="3" fill="rgba(107,74,63,.16)"/><path d="M4 12 H36" stroke="#b4835a" stroke-width="2.4"/>${[0, 1, 2, 3].map((i) => `<path d="M${4 + i * 8} 8 h8 v4 a4 3 0 0 1 -8 0Z" fill="${i % 2 ? '#fff' : '#ffb86b'}" ${st(1)}/>`).join('')}<rect x="3" y="5" width="34" height="4" rx="2" fill="#e8a865" ${st(1.2)}/><path d="M7 12 V24 M33 12 V24" stroke="#b4835a" stroke-width="2"/><rect x="2" y="22" width="36" height="13" rx="3" fill="#fff6e8" ${st(1.6)}/><circle cx="12" cy="28" r="3" fill="#e8a865" stroke="${O}" stroke-width=".9"/><circle cx="20" cy="27" r="3" fill="#ffb3c7" stroke="${O}" stroke-width=".9"/><circle cx="28" cy="28" r="3" fill="#6f8ff0" stroke="${O}" stroke-width=".9"/><circle cx="9" cy="37" r="3.4" fill="#fff" ${st(1.2)}/><circle cx="31" cy="37" r="3.4" fill="#fff" ${st(1.2)}/></g>`;
// A little chalkboard sign for the book club.
const CLUB_SIGN = () => `<g><ellipse cx="12" cy="27" rx="13" ry="2.5" fill="rgba(107,74,63,.16)"/><path d="M3 27 L8 2 M21 27 L16 2" stroke="#b4835a" stroke-width="2.4" stroke-linecap="round"/><rect x="1" y="3" width="22" height="17" rx="2.5" fill="#4a5a52" ${st(1.4)}/><path d="M6 10 q3 -2 6 0 q3 -2 6 0 v6 q-3 -2 -6 0 q-3 -2 -6 0Z" fill="#fff" stroke="#fff" stroke-width=".6"/><path d="M12 10 V16" stroke="#4a5a52" stroke-width=".8"/></g>`;
const B = {
  // Two-storey storybook cottage: the bookshop below, the apartment's round window in the roof.
  shop: () => { const w = 96, h = 128; let g = `<g>${shadow(w, h)}<rect x="68" y="8" width="13" height="30" rx="2" fill="#e8a0a0" ${st()}/><rect x="66" y="5" width="17" height="6" rx="2" fill="#d98585" ${st(1.6)}/>${smoke(74, 0)}`;
    g += `<rect x="5" y="48" width="86" height="80" rx="4" fill="#ffe9ef" ${st()}/>`;
    g += tiles('M-6 54 L22 20 Q48 0 74 20 L102 54 Z', '#f48fb1', '#c95f86');
    g += `<circle cx="48" cy="32" r="11" fill="#fff3b0" ${st(1.8)}/><path d="M48 21 V43 M37 32 H59" stroke="${O}" stroke-width="1.4"/>`;
    g += pane(16, 60, 16, 16, '#fff3b0') + shutters(16, 60, 16, 16, '#9fd8c4') + pane(64, 60, 16, 16, '#fff3b0') + shutters(64, 60, 16, 16, '#9fd8c4') + flowerBox(14, 78, 20) + flowerBox(62, 78, 20);
    g += awning(2, 86, 92, '#f48fb1', 8);
    g += `<rect x="10" y="98" width="26" height="22" rx="3" fill="#fff6e8" ${st(1.6)}/>${['#f48fb1', '#9fd8c4', '#ffd36e', '#c6a8f0', '#a9c8f5'].map((c, i) => `<rect x="${12.5 + i * 4.4}" y="${106 - (i % 2) * 3}" width="3.6" height="${12 + (i % 2) * 3}" fill="${c}" stroke="${O}" stroke-width=".8"/>`).join('')}`;
    g += `<rect x="60" y="98" width="26" height="22" rx="3" fill="#fff6e8" ${st(1.6)}/>${['#ffd36e', '#f48fb1', '#a9c8f5', '#9fd8c4', '#ff9f80'].map((c, i) => `<rect x="${62.5 + i * 4.4}" y="${105 + (i % 2) * 2}" width="3.6" height="${13 - (i % 2) * 2}" fill="${c}" stroke="${O}" stroke-width=".8"/>`).join('')}`;
    g += `<path d="M39 128 V108 a9 9 0 0 1 18 0 V128Z" fill="#ff8fb1" ${st(1.8)}/><circle cx="53" cy="118" r="1.4" fill="${O}"/>`;
    g += `<path d="M91 70 h8" ${st(1.6)}/><path d="M93 70 v4 M98 70 v4" ${st(1.1)}/><rect x="89" y="74" width="13" height="11" rx="2" fill="#ffd36e" ${st(1.4)}/><path d="M95.5 75 v9" stroke="${O}" stroke-width="1"/>`;
    return g + '</g>'; },
  // Round bun-roofed bakery with a croissant on top and a window full of buns.
  bakery: () => { const w = 74, h = 82; let g = `<g>${shadow(w, h)}<rect x="52" y="2" width="10" height="20" rx="2" fill="#e3ad74" ${st(1.8)}/>${smoke(57, -3)}`;
    g += `<rect x="4" y="34" width="66" height="48" rx="4" fill="#fff3d6" ${st()}/><path d="M4 50 H70 M22 34 V50 M52 34 V50" stroke="#c99a6b" stroke-width="2"/>`;
    g += `<path d="M-3 38 Q-3 8 37 6 Q77 8 77 38 Z" fill="#e8a865" ${st()}/><path d="M-1 36 q5 5 9 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0 q4 5 7 0" fill="#fffaf0" ${st(1.4)}/>`;
    g += [[18, 20], [30, 14], [44, 14], [56, 22], [36, 25], [24, 28], [50, 29]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="1.1" fill="#fff6dc" transform="rotate(${x % 3 ? 25 : -25} ${x} ${y})"/>`).join('');
    g += `<text x="37" y="25" font-size="14" text-anchor="middle">🥐</text>`;
    g += awning(6, 50, 34, '#ffb86b', 4) + `<rect x="9" y="58" width="28" height="18" rx="9" fill="#fff6e8" ${st(1.6)}/>${[14, 21, 28, 35].map((x, i) => `<circle cx="${x - 1}" cy="72" r="3.2" fill="${['#e8a865', '#f7c98b', '#e8a865', '#ffb3c7'][i]}" stroke="${O}" stroke-width=".9"/>`).join('')}`;
    g += `<path d="M46 82 V62 a9 9 0 0 1 18 0 V82Z" fill="#ffd36e" ${st(1.8)}/><circle cx="60" cy="72" r="1.3" fill="${O}"/>`;
    return g + '</g>'; },
  // A little glasshouse full of blooms.
  flowers: () => { const w = 70, h = 80; let g = `<g>${shadow(w, h)}`;
    g += `<path d="M4 80 V30 L35 6 L66 30 V80Z" fill="#dff5f0" ${st()}/>`;
    g += [[14, 50, '#8fd16f'], [24, 44, '#6cbf5c'], [46, 46, '#8fd16f'], [56, 52, '#6cbf5c']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${c}" opacity=".85"/>`).join('');
    g += [[12, 42, '#ff8fb1'], [22, 36, '#ffd86b'], [48, 38, '#c6a8f0'], [58, 46, '#ff8fb1'], [30, 30, '#ff9f80']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}" stroke="${O}" stroke-width=".9"/>`).join('');
    g += `<path d="M4 30 L35 6 L66 30 M19.5 18 V80 M35 6 V58 M50.5 18 V80 M4 46 H66" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M4 80 V30 L35 6 L66 30 V80Z" fill="none" ${st()}/><path d="M0 32 L35 4 L70 32" fill="none" stroke="#8fcf98" stroke-width="4" stroke-linecap="round"/><path d="M0 32 L35 4 L70 32" fill="none" ${st(1.4)}/>`;
    g += `<rect x="2" y="62" width="66" height="18" rx="3" fill="#f3c9a8" ${st(1.8)}/><path d="M2 71 H68 M18 62 V71 M36 62 V71 M52 62 V71 M10 71 V80 M28 71 V80 M44 71 V80 M60 71 V80" stroke="#d99a75" stroke-width="1.2"/>`;
    g += `<path d="M26 80 V56 h18 V80Z" fill="#cfeee6" ${st(1.8)}/><path d="M35 56 V80" stroke="#fff" stroke-width="1.6"/>`;
    g += `<text x="35" y="24" font-size="11" text-anchor="middle">🌷</text>`;
    g += `<path d="M-2 80 l2 -8 h8 l2 8Z" fill="#e3ad74" ${st(1.2)}/><circle cx="4" cy="69" r="3.6" fill="#ff8fb1" ${st(1)}/><path d="M60 80 l2 -8 h8 l2 8Z" fill="#e3ad74" ${st(1.2)}/><circle cx="66" cy="69" r="3.6" fill="#ffd86b" ${st(1)}/>`;
    return g + '</g>'; },
  // A doghouse-shaped pet shop with a bone sign and a paw-print window.
  pets: (locked) => { const w = 66, h = 82; let g = `<g>${shadow(w, h)}`;
    g += `<rect x="5" y="36" width="56" height="46" rx="4" fill="#eef3ff" ${st()}/>${[44, 52, 60, 68, 76].map((y) => `<path d="M6 ${y} H60" stroke="#c9d6f2" stroke-width="1.3"/>`).join('')}`;
    g += tiles('M-5 42 L33 6 L71 42 Z', '#a9c8f5', '#6f93cf', 4.5);
    g += `<circle cx="33" cy="28" r="7" fill="#fff" ${st(1.6)}/><text x="33" y="31.5" font-size="8" text-anchor="middle">${locked ? '🔒' : '🐾'}</text>`;
    g += `<g transform="translate(33 50)"><rect x="-17" y="-4" width="34" height="8" rx="4" fill="#fffaf0" ${st(1.4)}/><circle cx="-17" cy="-3.5" r="3.6" fill="#fffaf0" ${st(1.4)}/><circle cx="-17" cy="3.5" r="3.6" fill="#fffaf0" ${st(1.4)}/><circle cx="17" cy="-3.5" r="3.6" fill="#fffaf0" ${st(1.4)}/><circle cx="17" cy="3.5" r="3.6" fill="#fffaf0" ${st(1.4)}/><rect x="-16" y="-3" width="32" height="6" fill="#fffaf0"/><text x="0" y="2.8" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="6.5" fill="${O}" text-anchor="middle">PETS</text></g>`;
    g += `<path d="M22 82 V68 a11 11 0 0 1 22 0 V82Z" fill="#c6a8f0" ${st(1.8)}/>${pane(8, 62, 11, 12)}${pane(47, 62, 11, 12)}`;
    g += `<path d="M58 82 h10 l-1.5 -4 h-7Z" fill="#ff8fb1" ${st(1.2)}/><circle cx="61" cy="77" r="1.5" fill="#b4835a"/><circle cx="64.5" cy="77" r="1.5" fill="#b4835a"/>`;
    return g + '</g>'; },
  // The Hay Loft: a pastel barn with hay peeking out of the loft door.
  store: () => { const w = 92, h = 84; let g = `<g>${shadow(w, h)}`;
    g += `<rect x="6" y="34" width="80" height="50" rx="3" fill="#f6b8b0" ${st()}/>${[16, 26, 36, 56, 66, 76].map((x) => `<path d="M${x} 36 V83" stroke="#e39a92" stroke-width="1.3"/>`).join('')}`;
    g += `<path d="M-2 40 L10 16 L46 2 L82 16 L94 40Z" fill="#d97f86" ${st()}/><path d="M6 40 L16 20 L46 8 L76 20 L86 40" fill="none" stroke="#fff" stroke-width="2.2"/>`;
    g += `<rect x="37" y="14" width="18" height="16" rx="2" fill="#7a5243" ${st(1.6)}/><path d="M37 30 l3 -5 l3 5 l3 -6 l3 6 l3 -5 l3 5" fill="#ffd86b" ${st(1)}/><path d="M46 14 V8" ${st(1.4)}/><circle cx="46" cy="7" r="2" fill="#fff" ${st(1.2)}/>`;
    g += `<rect x="30" y="50" width="32" height="34" fill="#fffaf0" ${st(1.8)}/><path d="M30 50 L46 84 M62 50 L46 84 M30 84 L46 50 M62 84 L46 50" stroke="#e39a92" stroke-width="1.6"/><path d="M46 50 V84" ${st(1.6)}/><rect x="30" y="50" width="32" height="34" fill="none" ${st(1.8)}/>`;
    g += `<rect x="10" y="50" width="16" height="15" rx="2" fill="#fff3b0" ${st(1.6)}/><path d="M13 62 h10 v-3 h-10Z M14 59 v-2 h8 v2" fill="#c6a8f0" stroke="${O}" stroke-width=".9"/><rect x="66" y="50" width="16" height="15" rx="2" fill="#fff3b0" ${st(1.6)}/><path d="M74 52 l-3 4 h6Z" fill="#ffd36e" stroke="${O}" stroke-width=".9"/><path d="M74 56 V63" stroke="${O}" stroke-width="1"/>`;
    g += `<rect x="26" y="38" width="40" height="9" rx="3" fill="#fffaf0" ${st(1.4)}/><text x="46" y="45" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="7" fill="#c95f86" text-anchor="middle">HAY LOFT</text>`;
    g += `<path d="M-2 84 q0 -8 8 -8 q8 0 8 8Z" fill="#ffd86b" ${st(1.3)}/><path d="M2 80 l2 -3 M7 79 l1 -3" stroke="#e3ad74" stroke-width="1"/>`;
    return g + '</g>'; },
  // A tea house with sweeping eaves, paper lanterns and a round moon door.
  tea: () => { const w = 92, h = 80; let g = `<g>${shadow(w, h)}`;
    g += `<rect x="10" y="32" width="72" height="48" rx="3" fill="#f6fbef" ${st()}/><path d="M10 40 H82" stroke="#b9d9ad" stroke-width="1.4"/>`;
    g += tiles('M-8 30 Q4 32 12 24 L46 4 L80 24 Q88 32 100 30 L88 38 H4 Z', '#6fa86a', '#3f7a45', 4.5);
    g += `<rect x="32" y="2" width="28" height="6" rx="3" fill="#ffd36e" ${st(1.3)}/>`;
    g += `<circle cx="46" cy="64" r="15" fill="#ffd6e5" ${st(1.8)}/><path d="M31 80 H61" ${st(1.8)}/><path d="M46 49 V80" stroke="#fff" stroke-width="1.6"/><path d="M33 50 q13 8 26 0" stroke="#9fd8c4" stroke-width="4" fill="none"/>`;
    g += `<rect x="14" y="46" width="14" height="18" rx="2" fill="#fffaf0" ${st(1.5)}/><path d="M21 46 V64 M14 55 H28" stroke="#c9a77d" stroke-width="1.2"/><rect x="64" y="46" width="14" height="18" rx="2" fill="#fffaf0" ${st(1.5)}/><path d="M71 46 V64 M64 55 H78" stroke="#c9a77d" stroke-width="1.2"/>`;
    g += [8, 84].map((x) => `<path d="M${x} 38 v4" ${st(1.1)}/><ellipse cx="${x}" cy="47" rx="4.5" ry="5.5" fill="#ff9fb8" ${st(1.3)}/><path d="M${x - 4.5} 47 h9" stroke="#fff" stroke-width="1"/>`).join('');
    g += `<text x="46" y="28" font-size="11" text-anchor="middle">🍵</text>`;
    return g + '</g>'; },
  // The Woolly Nook: a crooked little cottage with a lilac roof, a giant ball of yarn on top and scarves in the window.
  yarn: (locked) => { const w = 88, h = 82; let g = `<g>${shadow(w, h)}`;
    g += `<rect x="8" y="36" width="72" height="46" rx="4" fill="#fff6fb" ${st()}/>${[48, 60, 72].map((y) => `<path d="M9 ${y} q8 -3 16 0 t16 0 t16 0 t16 0 t6 0" stroke="#f3d6e6" stroke-width="1.4" fill="none"/>`).join('')}`;
    g += tiles('M-4 40 Q2 38 8 30 L44 8 L80 30 Q86 38 92 40 Z', '#c6a8f0', '#8f6fc9', 4.5);
    g += `<g transform="translate(44 6)"><circle r="10" fill="#ff9fbf" ${st(1.8)}/><path d="M-8 -3 Q0 3 8 -6 M-9 3 Q0 9 9 1 M-4 -9 Q-7 0 -2 9" stroke="rgba(107,74,63,.4)" stroke-width="1.3" fill="none"/><path d="M-14 -14 L6 6 M14 -14 L-6 6" stroke="#b4835a" stroke-width="2.4" stroke-linecap="round"/><circle cx="-14" cy="-14" r="2.2" fill="#ffd86b" ${st(1)}/><circle cx="14" cy="-14" r="2.2" fill="#ffd86b" ${st(1)}/></g>`;
    g += `<rect x="12" y="48" width="26" height="20" rx="3" fill="#fff3b0" ${st(1.6)}/>${['#ff9fbf', '#9fdcc4', '#a9c8f5'].map((c, i) => `<path d="M${16 + i * 7} 50 v12 l2 3 l2 -3 v-12" fill="${c}" stroke="${O}" stroke-width=".9"/>`).join('')}${flowerBox(11, 68, 28, ['#c6a8f0', '#ff9fbf', '#fff'])}`;
    g += `<path d="M52 82 V62 a10 10 0 0 1 20 0 V82Z" fill="#9fdcc4" ${st(1.8)}/><circle cx="68" cy="72" r="1.3" fill="${O}"/><circle cx="62" cy="60" r="4" fill="#fff" ${st(1.2)}/><text x="62" y="62.5" font-size="5.5" text-anchor="middle">${locked ? '🔒' : '🧶'}</text>`;
    g += `<path d="M80 82 q6 -2 6 -7" stroke="#ff9fbf" stroke-width="1.6" fill="none"/><circle cx="86" cy="73" r="4" fill="#ff9fbf" ${st(1.2)}/>`;
    return g + '</g>'; },
  // The Farmers Market: an open wooden stall with a green striped awning and crates of produce.
  market: (locked) => { const w = 120, h = 86; let g = `<g>${shadow(w, h)}`;
    g += `<path d="M12 30 V86 M108 30 V86" stroke="#b4835a" stroke-width="5"/><path d="M12 30 V86 M108 30 V86" ${st(1.2)}/>`;
    g += `<rect x="4" y="14" width="112" height="9" rx="3" fill="#b4835a" ${st(1.8)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${4 + i * 14} 23 h14 v8 a7 4.5 0 0 1 -14 0Z" fill="${i % 2 ? '#fff' : '#8fd16f'}" ${st(1.3)}/>`).join('')}`;
    g += `<circle cx="60" cy="10" r="10" fill="#fff6e8" ${st(1.8)}/><text x="60" y="14.5" font-size="11" text-anchor="middle">${locked ? '🔒' : '🥕'}</text>`;
    g += `<rect x="10" y="60" width="100" height="26" rx="3" fill="#e3b47c" ${st()}/><path d="M10 70 H110 M43 60 V86 M77 60 V86" stroke="#c99a6b" stroke-width="1.6"/>`;
    g += [[18, '#ff9a3c'], [26, '#ff9a3c'], [34, '#ff9a3c'], [52, '#ff5c5c'], [60, '#ff5c5c'], [68, '#ff5c5c'], [86, '#8fd16f'], [94, '#b8e68f'], [102, '#8fd16f']].map(([x, c], i) => `<circle cx="${x}" cy="${57 - (i % 3 === 1 ? 2 : 0)}" r="4.6" fill="${c}" stroke="${O}" stroke-width="1.1"/>`).join('');
    g += `<g transform="translate(38 40)"><rect width="44" height="12" rx="3" fill="#fff6e8" ${st(1.4)}/><text x="22" y="9" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="7.5" fill="#6cbf5c" text-anchor="middle">FRESH</text></g>`;
    g += `<ellipse cx="0" cy="80" rx="9" ry="7" fill="#ff9f43" ${st(1.4)}/><path d="M0 73 Q-4 80 0 87 Q4 80 0 73" stroke="#e07a1f" stroke-width="1" fill="none"/><path d="M0 73 q1 -3 3 -4" stroke="#6b8a3f" stroke-width="1.6"/>`;
    g += `<rect x="112" y="68" width="16" height="18" rx="2" fill="#4a5a4f" ${st(1.3)}/><path d="M115 74 h10 M115 79 h7" stroke="#fff" stroke-width="1.2"/>`;
    return g + '</g>'; },
  // A little columned library with steps and a book on the pediment.
  library: () => { const w = 92, h = 84; let g = `<g>${shadow(w, h)}`;
    g += `<rect x="8" y="34" width="76" height="40" fill="#f6f0ff" ${st()}/>`;
    g += `<path d="M0 34 L46 6 L92 34Z" fill="#c6b4ee" ${st()}/><path d="M12 30 L46 10 L80 30Z" fill="#e6dcff" ${st(1.3)}/><rect x="-2" y="32" width="96" height="6" rx="2" fill="#e6dcff" ${st(1.6)}/>`;
    g += `<g transform="translate(46 23)"><path d="M-9 -4 q4.5 -3 9 0 q4.5 -3 9 0 v9 q-4.5 -3 -9 0 q-4.5 -3 -9 0Z" fill="#fff" ${st(1.2)}/><path d="M0 -4 V5" stroke="${O}" stroke-width="1"/></g>`;
    g += [14, 30, 56, 72].map((x) => `<rect x="${x}" y="38" width="7" height="36" fill="#fffaf0" ${st(1.4)}/><path d="M${x + 2.3} 41 V71 M${x + 4.6} 41 V71" stroke="#e1d6f3" stroke-width=".9"/>`).join('');
    g += `<path d="M38 74 V54 a8 8 0 0 1 16 0 V74Z" fill="#a9c8f5" ${st(1.8)}/>`;
    g += `<rect x="4" y="74" width="84" height="5" rx="1.5" fill="#efe6dc" ${st(1.4)}/><rect x="0" y="79" width="92" height="5" rx="1.5" fill="#e6d8c8" ${st(1.4)}/>`;
    return g + '</g>'; },
  clock: () => `<g><ellipse cx="34" cy="98" rx="30" ry="4.5" fill="rgba(107,74,63,.16)"/><rect x="14" y="30" width="40" height="68" rx="3" fill="#f3e2c6" ${st()}/>${[44, 56, 68, 80].map((y) => `<path d="M15 ${y} H53" stroke="#e0c9a6" stroke-width="1.2"/>`).join('')}${tiles('M8 32 L34 0 L60 32 Z', '#9d88d8', '#6c57ad', 4)}<path d="M34 0 V-6" ${st(1.4)}/><path d="M34 -6 l6 2 -6 2" fill="#ff8fb1" ${st(1)}/><circle cx="34" cy="46" r="12" fill="#fff" ${st(1.8)}/>${[0, 90, 180, 270].map((a) => `<circle cx="${34 + 9 * Math.sin(a * Math.PI / 180)}" cy="${46 - 9 * Math.cos(a * Math.PI / 180)}" r="1" fill="${O}"/>`).join('')}<path d="M34 46 V38 M34 46 L40 49" ${st(1.6)}/>${pane(28, 62, 12, 10, '#fff3b0', true)}<path d="M26 98 V84 a8 8 0 0 1 16 0 V98Z" fill="#ffd36e" ${st(1.6)}/></g>`,
  // The grand buildings on Grand Avenue.
  theatre: () => { const w = 92, h = 84; let g = `<g>${shadow(w, h)}`;
    g += `<rect x="6" y="30" width="80" height="54" rx="3" fill="#fff6e8" ${st()}/>`;
    g += tiles('M2 32 Q46 -6 90 32 Z', '#ff8fb1', '#c95f86', 4.5);
    g += `<path d="M46 0 l2.2 4.6 5 .6 -3.7 3.4 1 4.9 -4.5 -2.5 -4.5 2.5 1 -4.9 -3.7 -3.4 5 -.6Z" fill="#ffd36e" ${st(1.2)}/>`;
    g += `<rect x="20" y="35" width="52" height="12" rx="3" fill="#c95f86" ${st(1.6)}/><text x="46" y="44" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="7.5" fill="#fff" text-anchor="middle">TONIGHT</text>`;
    g += [24, 32, 40, 48, 56, 64].map((x) => `<circle cx="${x + 2}" cy="35" r="1.4" fill="#fff3b0"/><circle cx="${x + 2}" cy="47" r="1.4" fill="#fff3b0"/>`).join('');
    g += `${pane(12, 52, 12, 16, '#fff3b0', true)}${pane(68, 52, 12, 16, '#fff3b0', true)}`;
    g += `<path d="M32 84 V64 a14 14 0 0 1 28 0 V84Z" fill="#c0392b" ${st(1.8)}/><path d="M46 50 V84" stroke="#8e2a20" stroke-width="1.4"/><path d="M33 62 q6.5 9 13 0 q6.5 9 13 0" fill="none" stroke="#ffd36e" stroke-width="2"/>`;
    g += `<rect x="26" y="82" width="40" height="4" rx="1.5" fill="#efe6dc" ${st(1.2)}/>`;
    return g + '</g>'; },
  // The restaurant once it opens: a little retro diner with a neon sign, a steaming cup, booth windows and a checked step.
  diner: () => { const w = 92, h = 84; let g = `<g>${shadow(w, h)}`;
    g += `<rect x="4" y="28" width="84" height="56" rx="9" fill="#fff6e8" ${st()}/>`;
    g += `<rect x="4" y="62" width="84" height="22" rx="0" fill="#9fdcc4"/><path d="M4 62 V76 Q4 84 13 84 H79 Q88 84 88 76 V62" fill="none" ${st()}/>`;
    g += `<rect x="3" y="58" width="86" height="5" rx="2" fill="#e4ecf2" ${st(1.4)}/><path d="M8 60.5 H84" stroke="#fff" stroke-width="1.2"/>`;
    g += `<path d="M0 32 Q0 22 10 22 H82 Q92 22 92 32 V34 H0Z" fill="#ff8fb1" ${st()}/>`;
    g += [10, 22, 34, 46, 58, 70, 82].map((x) => `<circle cx="${x}" cy="28" r="1.8" fill="#fff3b0" stroke="${O}" stroke-width=".8"/>`).join('');
    g += `<rect x="16" y="2" width="52" height="17" rx="8.5" fill="#fffdf9" ${st(1.8)}/><text x="42" y="14.6" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="10.5" fill="#e0709a" text-anchor="middle" letter-spacing=".6">DINER</text>`;
    g += `<path d="M28 19 V22 M56 19 V22" ${st(1.4)}/>`;
    g += `<g transform="translate(78 6)"><path d="M-7 4 H7 L5 14 Q0 16.5 -5 14Z" fill="#fff" ${st(1.4)}/><path d="M7 6.5 q4 0 3.4 3.4 q-.6 2.6 -4.2 2" fill="none" ${st(1.2)}/><ellipse cx="0" cy="4.4" rx="6.4" ry="1.6" fill="#a8693f" stroke="${O}" stroke-width="1"/><path d="M-2.5 1 q-2 -3 0 -6 M2.5 1 q2 -3 0 -6" stroke="#cdbfb6" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>`;
    const win = (x) => `<rect x="${x}" y="37" width="23" height="19" rx="4" fill="#d9f1fb" ${st(1.6)}/><path d="M${x + 3} 55 V48 Q${x + 3} 45 ${x + 6} 45 H${x + 8} V55" fill="#ff9fbf" stroke="${O}" stroke-width="1"/><path d="M${x + 20} 55 V48 Q${x + 20} 45 ${x + 17} 45 H${x + 15} V55" fill="#ff9fbf" stroke="${O}" stroke-width="1"/><rect x="${x + 8.5}" y="49" width="6" height="2" fill="#fff" stroke="${O}" stroke-width=".8"/><path d="M${x + 11.5} 51 V55" stroke="${O}" stroke-width=".8"/><path d="M${x + 3} 40 l4 -2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`;
    g += win(8) + win(35);
    g += `<rect x="63" y="38" width="20" height="46" rx="4" fill="#ffd2df" ${st(1.8)}/><circle cx="73" cy="50" r="5.5" fill="#d9f1fb" ${st(1.4)}/><path d="M66 66 H80" stroke="#e0709a" stroke-width="1.6"/><circle cx="80" cy="70" r="1.3" fill="${O}"/>`;
    g += Array.from({ length: 7 }, (_, i) => `<rect x="${8 + i * 7}" y="64.5" width="3.5" height="3.5" fill="${i % 2 ? '#fff' : '#ff8fb1'}" stroke="${O}" stroke-width=".6"/><rect x="${11.5 + i * 7}" y="68" width="3.5" height="3.5" fill="${i % 2 ? '#ff8fb1' : '#fff'}" stroke="${O}" stroke-width=".6"/>`).join('');
    g += `<g transform="translate(4 72)"><path d="M0 12 L4 0 H14 L18 12" fill="none" ${st(1.4)}/><rect x="3" y="0" width="12" height="9" rx="1.5" fill="#4a5a4f" ${st(1.2)}/><path d="M5 3.5 h8 M5 6 h5" stroke="#fff" stroke-width="1"/></g>`;
    return g + '</g>'; },
  bookwing: () => { const w = 92, h = 84; let g = `<g>${shadow(w, h)}`;
    g += `<rect x="6" y="32" width="80" height="52" rx="4" fill="#ffe3ec" ${st()}/>`;
    g += tiles('M0 34 L14 14 H78 L92 34 Z', '#9d7bd8', '#6c57ad', 4.5);
    g += `<rect x="24" y="4" width="44" height="12" rx="4" fill="#fffaf0" ${st(1.4)}/><text x="46" y="12.8" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="7" fill="#c95f86" text-anchor="middle">NEW WING</text>`;
    g += awning(6, 34, 80, '#ff8fb1', 8);
    g += `<circle cx="28" cy="62" r="13" fill="#fff3b0" ${st(1.8)}/>`;
    g += [[19, 56, '#ff8fa3'], [23, 54, '#6ecbf5'], [27, 57, '#ffd166'], [31, 55, '#b5e48c'], [35, 58, '#c6a8f0']].map(([x, y, c]) => `<rect x="${x - 1.5}" y="${y}" width="3.6" height="${68 - y}" fill="${c}" stroke="${O}" stroke-width=".8"/>`).join('');
    g += `<path d="M17 68 H39" ${st(1.4)}/>`;
    g += `<path d="M56 84 V64 a9 9 0 0 1 18 0 V84Z" fill="#a9c8f5" ${st(1.8)}/><circle cx="70" cy="75" r="1.3" fill="${O}"/>`;
    g += flowerBox(14, 78, 28);
    return g + '</g>'; },
  glasshouse: () => { const w = 92, h = 84; let g = `<g>${shadow(w, h)}`;
    g += `<path d="M8 76 V44 Q8 10 46 8 Q84 10 84 44 V76Z" fill="#d9f2fb" ${st()}/>`;
    g += [[20, 66, 9, '#8fd16f'], [36, 60, 11, '#6fbf5c'], [58, 63, 10, '#8fd16f'], [74, 68, 7, '#a8dc8c']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st(1.3)}/>`).join('');
    g += [[18, 60, '#ff8fb1'], [38, 54, '#ffd36e'], [56, 58, '#ff8fb1'], [74, 64, '#c6a8f0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/>`).join('');
    g += `<path d="M46 8 V76 M27 12 Q19 40 21 76 M65 12 Q73 40 71 76 M8 46 H84 M11 28 Q46 18 81 28" stroke="#fff" stroke-width="2.6" fill="none"/>`;
    g += `<path d="M8 76 V44 Q8 10 46 8 Q84 10 84 44 V76Z" fill="none" ${st()}/><circle cx="46" cy="5" r="3.5" fill="#ffd36e" ${st(1.2)}/>`;
    g += `<path d="M38 76 V60 a8 8 0 0 1 16 0 V76Z" fill="#dff3e4" ${st(1.6)}/>`;
    g += `<rect x="2" y="76" width="88" height="8" rx="2" fill="#e6d8c8" ${st(1.6)}/>`;
    return g + '</g>'; },
  wheel: () => { const w = 100, h = 90; let g = `<g>${shadow(w, h)}`;
    g += `<path d="M28 88 L50 42 L72 88" fill="none" stroke="#b4835a" stroke-width="5" stroke-linecap="round"/><path d="M28 88 L50 42 L72 88" fill="none" ${st(1.1)}/>`;
    g += Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M50 40 L${(50 + 34 * Math.cos(a)).toFixed(1)} ${(40 + 34 * Math.sin(a)).toFixed(1)}" stroke="#fff" stroke-width="2.4"/>`; }).join('');
    g += `<circle cx="50" cy="40" r="34" fill="none" stroke="#fff" stroke-width="5"/><circle cx="50" cy="40" r="36.5" fill="none" ${st(1.3)}/><circle cx="50" cy="40" r="31.5" fill="none" ${st(1.1)}/>`;
    g += Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + Math.PI / 8; const x = 50 + 36 * Math.cos(a); const y = 40 + 36 * Math.sin(a); return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} v3" ${st(1)}/><rect x="${(x - 5.5).toFixed(1)}" y="${(y + 3).toFixed(1)}" width="11" height="8" rx="3" fill="${['#ff8fb1', '#ffd36e', '#9fdcc4', '#a9c8f5'][i % 4]}" ${st(1.2)}/>`; }).join('');
    g += `<circle cx="50" cy="40" r="5" fill="#ffd36e" ${st(1.4)}/>`;
    g += `<rect x="20" y="86" width="60" height="5" rx="2" fill="#e3b47c" ${st(1.4)}/>`;
    return g + '</g>'; },
  hall: () => { const w = 110, h = 90; let g = `<g>${shadow(w, h)}`;
    g += tiles('M30 26 Q30 -4 55 -6 Q80 -4 80 26 Z', '#ffd36e', '#e0a93c', 4);
    g += `<path d="M55 -6 V-16" ${st(1.4)}/><path d="M55 -16 l8 2.5 -8 2.5" fill="#ff8fb1" ${st(1)}/>`;
    g += `<rect x="8" y="42" width="94" height="38" fill="#fffaf0" ${st()}/>`;
    g += `<path d="M2 44 L55 22 L108 44Z" fill="#f3e2c6" ${st()}/><path d="M18 40 L55 26 L92 40Z" fill="#fff6e8" ${st(1.2)}/><circle cx="55" cy="35" r="3" fill="#ffd36e" ${st(1)}/>`;
    g += [14, 28, 76, 90].map((x) => `<rect x="${x}" y="46" width="7" height="34" fill="#fff" ${st(1.4)}/><path d="M${x + 2.3} 49 V77 M${x + 4.6} 49 V77" stroke="#efe6dc" stroke-width=".9"/>`).join('');
    g += `<path d="M45 80 V60 a10 10 0 0 1 20 0 V80Z" fill="#a9c8f5" ${st(1.8)}/>`;
    g += `<rect x="4" y="80" width="102" height="5" rx="1.5" fill="#efe6dc" ${st(1.4)}/><rect x="0" y="85" width="110" height="5" rx="1.5" fill="#e6d8c8" ${st(1.4)}/>`;
    g += `<rect x="96" y="66" width="14" height="14" rx="2" fill="#ffd36e" ${st(1.3)}/><text x="103" y="64" font-size="12" text-anchor="middle">🐄</text>`;
    return g + '</g>'; },
};
// One building on its own, for the how-to-play guide.
export const buildingSVG = (id) => `<svg viewBox="${id === 'shop' ? '-10 -24 118 160' : '-12 -26 118 116'}" xmlns="http://www.w3.org/2000/svg">${B[id]()}</svg>`;
const at = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`;
function scaffold(x, y, w, h, frac) {
  let g = `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="6" fill="#fff" opacity=".4" stroke="${O}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  for (let i = 0; i <= 3; i++) g += `<path d="M${(i * w) / 3} 0 V${h}" stroke="#c48b55" stroke-width="3"/>`;
  for (let j = 1; j < 3; j++) g += `<path d="M0 ${(j * h) / 3} H${w}" stroke="#c48b55" stroke-width="3"/>`;
  g += `<rect x="6" y="${h - 9}" width="${w - 12}" height="6" rx="3" fill="#fff" ${st(1.2)}/><rect x="6" y="${h - 9}" width="${(w - 12) * frac}" height="6" rx="3" fill="#f48fb1"/>`;
  return g + `<text x="${w / 2}" y="${h / 2}" font-size="16" text-anchor="middle">🚧</text></g>`;
}
const lot = (x, y, w, h) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" rx="10" fill="${SEA === 'summer' ? '#c4e6a8' : LOOK[SEA].park}" stroke="${O}" stroke-width="1.4" stroke-dasharray="4 4"/><text x="${w / 2}" y="${h / 2 + 5}" font-size="13" text-anchor="middle" opacity=".7">🌱</text></g>`;
const ART = {
  fountain: (x, y) => `<g transform="translate(${x + 46} ${y + 34})"><ellipse cx="0" cy="14" rx="40" ry="13" fill="#cfe9f7" ${st()}/><ellipse cx="0" cy="12" rx="28" ry="7" fill="#a9d8f0"/><rect x="-5" y="-12" width="10" height="26" fill="#e8e0f0" ${st(1.8)}/><ellipse cx="0" cy="-12" rx="15" ry="5" fill="#cfe9f7" ${st(1.8)}/><path d="M0 -16 q-10 -14 -16 0 M0 -16 q10 -14 16 0" stroke="#7fc6ea" stroke-width="2.4" fill="none"/><text x="26" y="4" font-size="12">🦆</text></g>`,
  tea: (x, y) => at(x, y, B.tea()),
  library: (x, y) => at(x, y, B.library()),
  bandstand: (x, y) => at(x, y, `<ellipse cx="31" cy="49" rx="33" ry="4" fill="rgba(107,74,63,.16)"/>${tiles('M-2 20 Q31 -6 64 20 Z', '#ff8fb1', '#c95f86', 4)}<circle cx="31" cy="4" r="3" fill="#ffd36e" ${st(1.2)}/>${[6, 20, 42, 56].map((px) => `<rect x="${px - 2}" y="20" width="4" height="22" fill="#fff" ${st(1.3)}/>`).join('')}<path d="M4 22 q7 6 14 0 q7 6 13 0 q7 6 13 0 q7 6 14 0" fill="none" stroke="#ffd36e" stroke-width="2"/><rect x="-2" y="40" width="66" height="8" rx="3" fill="#e3b47c" ${st(1.8)}/><text x="31" y="36" font-size="10" text-anchor="middle">🎶</text>`),
  clock: (x, y) => at(x, y, B.clock()),
  theatre: (x, y) => at(x, y, B.theatre()),
  bookwing: (x, y) => at(x, y, restoOpen(G.state) ? B.diner() : B.bookwing()),
  glasshouse: (x, y) => at(x, y, B.glasshouse()),
  wheel: (x, y) => at(x, y, B.wheel()),
  hall: (x, y) => at(x, y, B.hall()),
};
const label = (x, y, t, ready) => `<g transform="translate(${x} ${y})"><rect x="${-t.length * 3.5 - 8}" y="-10" width="${t.length * 7 + 16}" height="20" rx="10" fill="#fffdf9" ${st(2)}/><text x="0" y="5" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="12" fill="#e0709a" text-anchor="middle">${t}</text>${ready ? `<circle cx="${t.length * 3.5 + 6}" cy="-9" r="6" fill="#f48fb1" ${st(1.8)}/>` : ''}</g>`;

const shortName = (p) => { const n = p.name.replace('Park ', '').replace(' square', '').replace('Botanical ', ''); return n[0].toUpperCase() + n.slice(1); };
// Little street furniture to make the town feel lived in.
const bench = (x, y) => `<g transform="translate(${x} ${y})" pointer-events="none"><ellipse cx="18" cy="20" rx="19" ry="2.6" fill="rgba(107,74,63,.14)"/><rect x="0" y="0" width="36" height="6" rx="2" fill="#e3ad74" ${st(1.3)}/><rect x="0" y="9" width="36" height="5" rx="2" fill="#e8b985" ${st(1.3)}/><path d="M4 14 V20 M32 14 V20" ${st(1.6)}/></g>`;
const bed = (x, y, cols = ['#ff8fb1', '#ffd86b', '#c6a8f0', '#fff']) => `<g transform="translate(${x} ${y})" pointer-events="none"><ellipse cx="22" cy="8" rx="24" ry="8" fill="#9ad67a" ${st(1.4)}/>${Array.from({ length: 7 }, (_, i) => `<circle cx="${6 + i * 5.4}" cy="${i % 2 ? 4 : 8}" r="2.6" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width=".8"/>`).join('')}</g>`;
const cottage = (x, y, wall, roof, sc = 1) => `<g transform="translate(${x} ${y}) scale(${sc})" pointer-events="none"><ellipse cx="20" cy="49" rx="24" ry="3.5" fill="rgba(107,74,63,.14)"/><rect x="0" y="18" width="40" height="30" rx="2" fill="${wall}" ${st(1.6)}/><path d="M-5 21 L20 0 L45 21Z" fill="${roof}" ${st(1.6)}/><rect x="25" y="2" width="6" height="11" fill="${roof}" ${st(1.2)}/><rect x="16" y="32" width="9" height="16" rx="4" fill="#b4835a" ${st(1.2)}/><rect x="4" y="25" width="8" height="8" rx="1.5" fill="#cfe9f7" ${st(1.1)}/><rect x="29" y="25" width="8" height="8" rx="1.5" fill="#cfe9f7" ${st(1.1)}/></g>`;
const fence = (x, y, len) => `<g pointer-events="none"><path d="M${x} ${y + 3} H${x + len} M${x} ${y + 7} H${x + len}" stroke="${O}" stroke-width="3.6" opacity=".55"/><path d="M${x} ${y + 3} H${x + len} M${x} ${y + 7} H${x + len}" stroke="#fff" stroke-width="2"/>${Array.from({ length: Math.floor(len / 8) + 1 }, (_, i) => `<path d="M${x + i * 8 - 2} ${y + 10} V${y} L${x + i * 8} ${y - 3} L${x + i * 8 + 2} ${y} V${y + 10}Z" fill="#fff" stroke="${O}" stroke-width=".9"/>`).join('')}</g>`;
const grove = (x, y, n = 5, sc = 0.85) => Array.from({ length: n }, (_, i) => [y + ((i * 23) % 40) - 6, i]).sort((a, b) => a[0] - b[0]).map(([ty, i]) => tree(x + ((i * 37) % 70) - 10, ty, sc * (0.8 + (i % 3) * 0.12), i % 3 === 1 ? '#ffc9dc' : '#8fd16f')).join('');
const reeds = (x, y) => `<g pointer-events="none" stroke="#6cbf5c" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M${x} ${y} q-2 -9 -5 -12 M${x + 3} ${y} q0 -10 1 -14 M${x + 6} ${y} q2 -8 5 -11"/><ellipse cx="${x + 4}" cy="${y - 14}" rx="1.6" ry="3.4" fill="#b4835a" stroke="none"/></g>`;
const bunting = (x1, y1, x2, y2, n = 9, sag = 14) => { let g = `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" fill="none" stroke="${O}" stroke-width="1.1"/>`; for (let i = 1; i < n; i++) { const t = i / n; const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2; const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag * 2) + t * t * y2; g += `<path d="M${(x - 4).toFixed(1)} ${y.toFixed(1)} h8 l-4 8Z" fill="${['#ff8fb1', '#ffd36e', '#9fdcc4', '#a9c8f5', '#c6a8f0'][i % 5]}" stroke="${O}" stroke-width=".8"/>`; } return `<g pointer-events="none">${g}</g>`; };
const post = (x, y) => `<g pointer-events="none"><path d="M${x} ${y} V${y - 16}" stroke="${O}" stroke-width="2"/><rect x="${x - 4}" y="${y - 24}" width="8" height="9" rx="2.5" fill="#fffaf0" stroke="${O}" stroke-width="1.4"/></g>`;
const roadName = (x, y, t, rot = 0) => `<text x="${x}" y="${y}" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="9" fill="${O}" opacity=".45" text-anchor="middle" letter-spacing="1"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''} pointer-events="none">${t}</text>`;
// One big drawn town to pan around, like the bay: the park and its pond up in the corner, the bookshop on
// Main Street, a cobbled square with the fountain, the market lane, a river with a bridge, the cow
// pasture on the hill, and Grand Avenue across the river by the railway.
const MAP_W = 1500;
const MAP_H = 640;
const MAIN_Y = 400;

// A drawn cow placed on the map: x, y is where her feet touch the ground, h is her height.
function mapCow(svg, x, y, h) {
  const w = h * 100 / 112;
  return svg.replace(/^<svg/, `<svg x="${(x - w / 2).toFixed(1)}" y="${(y - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" overflow="visible"`);
}
// Who walks Main Street today: your own cow, the shopkeepers whose places are open, then your regulars.
function walkerCast(s, R) {
  const keep = [];
  if (me(s).made) keep.push({ me: true });
  if (R.bakery) keep.push(BAKER);
  if (R.store) keep.push(KEEPERS.home);
  if (toyStoreOpen(s)) keep.push(TINKER);
  if (knitOpen(s)) keep.push(PURL);
  if (marketOpen(s)) keep.push(BRAMBLE);
  if (vanOpen(s)) keep.push(DOT);
  const open = new Set(E.unlockedShelves(s).map((sh) => sh.id));
  const regs = COWS.filter((c) => open.has(c.shelf));
  for (const c of (regs.length ? regs : COWS.slice(0, 2))) { if (keep.length >= 8) break; keep.push(c); }
  return keep.slice(0, 8);
}
const WALK_LANES = [[50, 300], [250, 220], [470, -260], [640, 240], [860, -220], [1020, 220], [1220, -260], [1420, -300]];
function townWalkers(s, R) {
  return walkerCast(s, R).map((c, i) => {
    const [x, d] = WALK_LANES[i]; const h = i % 2 ? 34 : 38;
    const y = MAIN_Y + (i % 2 ? 6 : 14);
    const art = c.me ? myCowSVG('happy') : cowSVG(c, i % 3 === 1 ? 'happy' : 'normal');
    return `<g class="bay-walk" style="--dist:${d}px;animation-duration:${20 + i * 3}s" pointer-events="none"><g class="tm-stroll" style="animation-delay:-${(i * 0.37).toFixed(2)}s"><title>${c.me ? 'You' : c.name}</title>${mapCow(art, x, y, h)}</g></g>`;
  }).join('');
}
// A few of your regulars grazing up in the pasture.
function pastureCows(s) {
  const open = new Set(E.unlockedShelves(s).map((sh) => sh.id));
  const regs = COWS.filter((c) => open.has(c.shelf));
  const pick = (regs.length >= 3 ? regs.slice(-3) : COWS.slice(0, 3));
  return `<g pointer-events="none">${[[446, 196, 30, 'sleepy'], [526, 176, 26, 'normal'], [570, 212, 28, 'happy']].map(([x, y, h, m], i) => mapCow(cowSVG(pick[i], m), x, y, h)).join('')}</g>`;
}
const RIVER = 'M1066 -10 C1030 90 1110 190 1074 300 C1050 380 1090 430 1096 500 C1102 560 1080 600 1110 660';
// Street lamps along the streets, lit after dark (sky.js), and drawn as plain posts by day.
const LAMPS = [[18, 386], [330, 386], [690, 386], [1010, 386], [1134, 386], [1440, 386], [440, 432], [860, 432], [1256, 200], [1256, 60], [720, 190], [1000, 190]];
// Where each place sits on the map, filled in as it is drawn (for search's "show me").
const POS = {};
function mapSVG(list) {
  const s = G.state; const R = Object.fromEntries(list.map((x) => [x.id, x]));
  const act = activeProject(s); const open = projectsOpen(s);
  const tap = (id, inner) => `<g class="tm-spot" data-go="${id}" role="button" tabindex="0" aria-label="${(R[id] && R[id].name) || id}">${inner}</g>`;
  const spot = (p, x, y, w, h, lx, ly) => {
    POS[p.id] = [lx, ly - h / 2];
    if (isBuilt(p.id) && p.id === 'library' && R.club) return tap('club', K(p.id, ART[p.id](x, y)) + label(lx, ly, shortName(p), R.club.ready));
    if (isBuilt(p.id) && p.id === 'bookwing') { POS.resto = POS.bookwing; return tap('resto', K(p.id, ART[p.id](x, y)) + label(lx, ly, 'Restaurant', !!(R.resto && R.resto.ready))); }
    if (isBuilt(p.id) && p.id === 'glasshouse') return tap('glasshouse', K(p.id, ART[p.id](x, y)) + label(lx, ly, shortName(p), false));
    if (isBuilt(p.id)) return tap(p.id === 'tea' ? 'tea' : 'projects', K(p.id, ART[p.id](x, y)) + label(lx, ly, p.id === 'tea' ? 'Tea house' : shortName(p), p.id === 'tea' && R.tea && R.tea.ready));
    if (open && act === p) return tap('projects', scaffold(x, y, w, h, progress(p)) + label(lx, ly, `${shortName(p)} ${Math.floor(progress(p) * 100)}%`, false));
    return tap('projects', lot(x, y, w, h));
  };
  const P = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
  SEA = seasonOf(); const L = LOOK[SEA];
  const water = SEA === 'winter' ? '#cfe6f5' : '#a9d8f0';
  const road = '#f3e2c6';
  let g = `<defs><pattern id="tmGrass" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${L.grass}"/><path d="M4 8 l2 -4 l2 4 M16 20 l2 -4 l2 4" stroke="${L.blade}" stroke-width="1.4" fill="none"/></pattern>
    <pattern id="tmCobble" width="20" height="14" patternUnits="userSpaceOnUse"><rect width="20" height="14" fill="#f1e7da"/><rect x="1" y="1" width="8" height="5" rx="2" fill="#e8d9c6"/><rect x="11" y="1" width="8" height="5" rx="2" fill="#ebdfcf"/><rect x="-4" y="8" width="8" height="5" rx="2" fill="#ebdfcf"/><rect x="6" y="8" width="8" height="5" rx="2" fill="#e8d9c6"/><rect x="16" y="8" width="8" height="5" rx="2" fill="#e8d9c6"/></pattern></defs>
    <rect width="${MAP_W}" height="${MAP_H}" fill="url(#tmGrass)"/>`;
  // The hills behind town, with the cow pasture on top.
  g += `<path d="M330 236 C360 150 430 110 500 130 C560 60 650 70 700 140 C720 170 716 210 700 236Z" fill="${L.park}" stroke="${O}" stroke-width="1.6" stroke-opacity=".35"/><path d="M380 236 C420 170 500 160 560 186 C610 150 670 170 690 236Z" fill="${L.blade}" opacity=".35"/>`;
  g += fence(396, 214, 280) + cottage(600, 116, '#fff', '#e8796f', 1.15) + pastureCows(s);
  // The river, winding down past the square and under the bridge.
  g += `<path d="${RIVER}" stroke="${O}" stroke-width="50" fill="none" opacity=".55"/><path d="${RIVER}" stroke="${water}" stroke-width="46" fill="none"/><path d="${RIVER}" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="6 18" opacity=".8"/>`;
  g += `<g transform="translate(1094 236)" pointer-events="none"><ellipse rx="7" ry="4.5" fill="#fff" ${st(1.4)}/><circle cx="5" cy="-4" r="3.4" fill="#fff" ${st(1.4)}/><path d="M8 -4 l4 1 -4 1.5Z" fill="#ff9f43"/></g>`;
  g += `<g transform="translate(1088 560)" pointer-events="none"><path d="M-14 0 H14 L9 7 H-9Z" fill="#e3ad74" ${st(1.3)}/><path d="M0 0 V-18 L11 -4Z" fill="#fff" ${st(1.2)}/></g>`;
  // The streets: Main Street right across town, a lane up to the park, the lane down to the cottages, and Grand Avenue.
  g += `<path d="M330 386 C320 330 340 290 300 252" stroke="${road}" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M760 ${MAIN_Y} C770 470 720 520 740 650" stroke="${road}" stroke-width="18" fill="none"/>`;
  g += `<path d="M1270 -10 V${MAIN_Y}" stroke="${road}" stroke-width="26"/><path d="M1257 -10 V${MAIN_Y - 14} M1283 -10 V${MAIN_Y - 14}" stroke="${O}" stroke-width="1.1" opacity=".18"/>`;
  g += `<path d="M-10 ${MAIN_Y} H${MAP_W + 10}" stroke="${road}" stroke-width="32"/><path d="M-10 ${MAIN_Y - 16} H${MAP_W + 10} M-10 ${MAIN_Y + 16} H${MAP_W + 10}" stroke="${O}" stroke-width="1.1" opacity=".18"/><path d="M0 ${MAIN_Y} H${MAP_W}" stroke="#fff" stroke-width="2.4" stroke-dasharray="8 8"/>`;
  // The bridge over the river.
  g += `<g pointer-events="none"><rect x="1040" y="${MAIN_Y - 22}" width="96" height="6" rx="3" fill="#e3ad74" ${st(1.3)}/><rect x="1040" y="${MAIN_Y + 16}" width="96" height="6" rx="3" fill="#e3ad74" ${st(1.3)}/>${[1046, 1066, 1088, 1110, 1130].map((x) => `<rect x="${x - 2}" y="${MAIN_Y - 28}" width="4" height="10" rx="1.5" fill="#e3ad74" stroke="${O}" stroke-width="1"/>`).join('')}</g>`;
  g += roadName(160, MAIN_Y + 3, 'MAIN STREET') + roadName(900, MAIN_Y + 3, 'MAIN STREET') + roadName(1270, 300, 'GRAND AVENUE', -90);
  // The railway down the east side, for the train to Buttercup Bay.
  g += `<g pointer-events="none"><path d="M1478 -10 V${MAP_H + 10}" stroke="#b4835a" stroke-width="16" stroke-dasharray="3 7"/><path d="M1472 -10 V${MAP_H + 10} M1484 -10 V${MAP_H + 10}" stroke="#9a8c84" stroke-width="2.2"/></g>`;

  // 🌳 The park, with its pond and the bandstand.
  g += tap('park', `<path d="M24 40 C40 14 140 10 210 20 C290 26 330 50 326 120 C322 190 300 246 220 250 C130 254 40 246 26 190 C14 140 14 70 24 40Z" fill="${L.park}" ${st(2.2)}/><g transform="translate(130 170)"><ellipse rx="66" ry="28" fill="${water}" ${st()}/><g transform="translate(20 -8)"><ellipse rx="7" ry="4.5" fill="#fff" ${st(1.4)}/><circle cx="5" cy="-4" r="3.4" fill="#fff" ${st(1.4)}/><path d="M8 -4 l4 1 -4 1.5Z" fill="#ff9f43"/></g><g transform="translate(-22 5)"><ellipse rx="6" ry="4" fill="#fff" ${st(1.3)}/><circle cx="-4" cy="-3.5" r="3" fill="#fff" ${st(1.3)}/><path d="M-7 -3.5 l-3.5 1 3.5 1.3Z" fill="#ff9f43"/></g></g>${tree(52, 82, 1.1)}${tree(290, 196, 1, '#ffc9dc')}${tree(250, 228, 0.8)}${tree(46, 226, 0.85, '#ffc9dc')}${s.park.pets.length ? '<text x="200" y="130" font-size="16">🐶</text><text x="226" y="200" font-size="14">🐱</text>' : ''}${label(92, 40, 'Park', R.park.ready)}`);
  POS.park = [130, 160];
  g += spot(P.bandstand, 182, 54, 62, 48, 213, 120);
  g += bench(70, 116) + bed(214, 152);

  // The west end of Main Street: the Flower Shop, the garden and the Pet Shop.
  g += tap('flowers', at(30, 272, K('flowers', B.flowers())) + label(65, 366, 'Flowers', R.flowers.ready)); POS.flowers = [65, 320];
  g += tap('patio', `<g transform="translate(118 302)"><rect width="90" height="46" rx="8" fill="#e8d1b0" ${st()}/>${[0, 1, 2, 3].map((i) => { const px = 12 + i * 22; return `<path d="M${px - 7} 30 h14 l-2 12 h-10Z" fill="#e3ad74" ${st(1.4)}/><path d="M${px} 30 V18" stroke="#6cbf5c" stroke-width="2"/><circle cx="${px}" cy="15" r="5" fill="${['#ff8fb1', '#ffd86b', '#c6a8f0', '#ff8fb1'][i]}" ${st(1.2)}/>`; }).join('')}${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 9.5}" y="-8" width="5" height="12" rx="2" fill="#fff" ${st(1.2)}/>`).join('')}</g>${label(163, 366, 'Garden', R.patio.ready)}`); POS.patio = [163, 326];
  g += tap('pets', `<g ${R.pets.locked ? 'opacity=".55"' : ''}>${at(232, 270, K('pets', B.pets(R.pets.locked)))}</g>${label(265, 366, 'Pet Shop', R.pets.ready)}`); POS.pets = [265, 320];

  // The bookshop on Main Street, with the Library annex and the Home Store either side.
  g += spot(P.library, 350, 268, 92, 84, 396, 366); POS.club = POS.library;
  g += tap('shop', at(458, 224, K('shop', B.shop())) + label(506, 366, 'Bookshop', R.shop.ready || (R.toys && R.toys.ready))); POS.shop = POS.toys = [506, 300];
  g += tap('apt', `<g transform="translate(506 273)"><rect x="-32" y="-8" width="64" height="16" rx="8" fill="#fff" ${st(1.4)}/><text x="0" y="4" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="9.5" fill="${O}" text-anchor="middle">⌂ Apartment</text>${R.apt.ready ? `<circle cx="32" cy="-7" r="5" fill="#f48fb1" ${st(1.6)}/>` : ''}</g>`); POS.apt = [506, 270];
  g += tap('store', at(574, 268, K('store', B.store())) + label(620, 366, 'Home Store', R.store.ready)); POS.store = [620, 320];

  // The town square: cobbles, bunting, the fountain in the middle, the tea house, the mailbox and the clock tower.
  g += `<path d="M690 200 C700 160 760 146 850 146 C950 146 1010 160 1016 210 C1022 270 1016 360 1000 384 H700 C688 340 684 250 690 200Z" fill="url(#tmCobble)" stroke="${O}" stroke-width="1.6" stroke-opacity=".45"/>`;
  g += bunting(706, 176, 850, 166) + bunting(850, 166, 1004, 176);
  g += spot(P.tea, 704, 190, 92, 80, 750, 284);
  g += spot(P.clock, 918, 156, 68, 100, 952, 270);
  g += tap('mail', `<g transform="translate(724 304)">${MAILBOX(R.mail && lettersWaiting(s) > 0)}</g>` + (R.mail && R.mail.ready ? `<circle cx="748" cy="306" r="5" fill="#ff5c8a" ${st(1.4)}/>` : '')); POS.mail = [736, 326];
  g += spot(P.fountain, 806, 268, 92, 66, 852, 366);
  g += bench(946, 316) + bench(790, 214) + bed(860, 210, ['#ffd86b', '#fff', '#ff8fb1']);

  // Across the street: the book club's chalkboard, Dot's van, and the cottages down the lane.
  if (R.club) g += tap('club', `<g transform="translate(384 426)">${CLUB_SIGN()}</g>` + (R.club.ready ? `<circle cx="408" cy="428" r="5" fill="#ff5c8a" ${st(1.4)}/>` : '')); POS.club = POS.club || [396, 440];
  if (R.van) g += tap('van', (vanOpen(s) && vanAway(s) ? `<g transform="translate(560 426)"><rect x="0" y="0" width="52" height="28" rx="5" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/><path d="M26 26 V6" stroke="#b4835a" stroke-width="2.4"/><rect x="9" y="2" width="34" height="11" rx="3" fill="#fffdf9" ${st(1.2)}/><text x="26" y="10.5" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="6.5" fill="${O}" text-anchor="middle">Back soon</text></g>` : `<g transform="translate(548 420) scale(.6)" ${vanOpen(s) ? '' : 'opacity=".55"'}>${K('van', VAN_ART())}</g>`) + (R.van.ready ? `<circle cx="618" cy="426" r="5" fill="#ff5c8a" ${st(1.4)}/>` : ''));
  POS.van = [584, 446];
  g += bench(470, 432) + bed(640, 470) + cottage(470, 500, '#fff6e8', '#9d7bd8') + cottage(560, 540, '#e9f6ff', '#f48fb1', 0.9) + cottage(810, 470, '#fff1f6', '#7fc6ea') + cottage(860, 560, '#fffbe6', '#ffb04a', 0.9) + cottage(660, 560, '#f2fff0', '#e8796f', 0.85) + cottage(940, 490, '#f6efff', '#9fdcc4', 0.95);
  g += fence(410, 604, 120) + fence(780, 622, 190);
  g += tree(420, 520, 0.9) + tree(640, 520, 1, '#ffc9dc') + tree(720, 470, 0.8) + tree(1000, 470, 0.9, '#ffc9dc') + tree(980, 600, 1) + tree(380, 600, 0.85, '#ffc9dc') + tree(560, 620, 0.8);

  // Market Row, down the west end: the bakery, the Woolly Nook and the Farmers Market, under bunting.
  const knitLocked = !R.yarn; const marketLocked = !R.market;
  g += bunting(20, 440, 360, 440, 18, 8);
  g += tap('bakery', at(26, 452, K('bakery', B.bakery())) + label(63, 548, 'Bakery', R.bakery.ready)); POS.bakery = [63, 500];
  if (R.cart) g += tap('cart', `<g transform="translate(104 500) scale(.85)">${K('cart', CART())}</g>` + (R.cart.ready ? `<circle cx="136" cy="504" r="5" fill="#ff5c8a" ${st(1.4)}/>` : ''));
  g += tap('yarn', `<g ${knitLocked ? 'opacity=".55"' : ''}>${at(124, 452, K('yarn', B.yarn(knitLocked)))}</g>${label(168, 548, 'Woolly Nook', R.yarn && R.yarn.ready)}`); POS.yarn = [168, 500];
  g += tap('market', `<g ${marketLocked ? 'opacity=".55"' : ''}>${at(232, 448, K('market', B.market(marketLocked)))}</g>${label(292, 548, 'Market', R.market && R.market.ready)}`); POS.market = [292, 500];
  g += tree(30, 600, 0.9) + tree(120, 610, 0.8, '#ffc9dc') + tree(220, 600, 1) + tree(320, 612, 0.8) + bed(60, 582) + bed(250, 584, ['#ffd86b', '#fff', '#c6a8f0']);

  // Across the river: Grand Avenue and its grand buildings, worth millions each.
  g += spot(P.theatre, 1146, 120, 92, 84, 1192, 216);
  g += spot(P.bookwing, 1146, 268, 92, 84, 1192, 366);
  g += spot(P.hall, 1300, 100, 110, 90, 1355, 204);
  g += spot(P.wheel, 1306, 262, 100, 90, 1356, 366);
  g += spot(P.glasshouse, 1160, 450, 92, 84, 1206, 548);
  // The railway signpost to Buttercup Bay, by the tracks.
  if (R.bay) g += tap('bay', `<g transform="translate(1380 448)"><path d="M18 60 V8" stroke="#b4835a" stroke-width="3.4" stroke-linecap="round"/><path d="M0 4 H34 L42 13 L34 22 H0Z" fill="#9fd8f0" ${st(1.6)}/><text x="19" y="17" font-size="11" text-anchor="middle">🚂</text><path d="M4 30 H38 L42 36 L38 42 H4Z" fill="#fff6e8" ${st(1.4)}/><text x="22" y="39.5" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="7" fill="${O}" text-anchor="middle">BAY</text></g>` + (R.bay.ready ? `<circle cx="1422" cy="450" r="5" fill="#ff5c8a" ${st(1.4)}/>` : ''));
  POS.bay = [1402, 480];
  g += tree(1420, 30, 0.9) + tree(1440, 230, 0.8, '#ffc9dc') + tree(1300, 610, 1) + tree(1420, 600, 0.9, '#ffc9dc') + tree(1180, 610, 0.85) + bench(1310, 430) + bed(1290, 576) + bed(1146, 236, ['#ffd86b', '#fff', '#ff8fb1']);

  // Little groves of trees around the edges of town, and reeds along the river.
  g += grove(740, 40, 6) + grove(890, 36, 5) + tree(360, 40, 0.9, '#ffc9dc') + tree(1000, 120, 0.7) + grove(1170, 26, 4, 0.75) + grove(1380, 590, 3, 0.8) + grove(10, 590, 3, 0.8);
  g += reeds(1028, 150) + reeds(1104, 120) + reeds(1040, 340) + reeds(1118, 470) + reeds(1060, 600) + reeds(110, 200) + reeds(190, 196);
  // Lamp posts by day (the glow comes on after dark).
  g += LAMPS.map(([x, y]) => post(x, y)).join('');
  // The town's own cows strolling along Main Street: your cow, the shopkeepers you've met and your regulars.
  g += townWalkers(s, R);
  g += seasonFX();
  g += mapSkyFX(Date.now(), MAP_W, MAP_H, LAMPS);
  return `<svg class="town-svg sea-${SEA}" viewBox="0 0 ${MAP_W} ${MAP_H}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

// Places with something waiting to collect, for the Today tab under the daily checklist.
// (Daily goals such as the gift and fishing live in the checklist itself, in daily.js.)
export function todayList() {
  const s = G.state; const list = places(); const P = Object.fromEntries(list.map((x) => [x.id, x]));
  const rows = [];
  const add = (id, icon, name, ready, text) => rows.push({ id, icon, name, ready: !!ready, text });
  const bl = bakesLeft(s); add('bakery', '🥐', 'Bakery', P.bakery.ready, P.bakery.ready ? `${plural(bl, 'fresh bake')} today` : bl ? `${plural(bl, 'bake')} left today` : 'All bought today');
  add('store', '🛋️', 'Home Store', P.store.ready, P.store.ready ? `New: ${showcase().name}` : `Seen today: ${showcase().name}`);
  add('games', '🎮', 'Games corner', P.games.ready, P.games.text);
  for (const id of ['mail', 'shop', 'toys', 'patio', 'flowers', 'pets', 'apt', 'club', 'van', 'cowbook', 'tea', 'cart', 'yarn', 'market', 'resto', 'park', 'bay']) { const x = P[id]; if (x && !x.locked) add(id, x.icon, x.name, x.ready, x.text); }
  const act = activeProject(s);
  if (projectsOpen(s) && act) add('projects', '🏗️', act.name, false, `${Math.floor(progress(act) * 100)}% built`);
  return rows.sort((a, b) => b.ready - a.ready); // things waiting for you first
}
// The number on the Today tab: goals still to do, plus a bonus waiting to be claimed.
export const todayCount = () => { const c = checklistInfo(); return c.of - c.done + (c.canHalf || c.canAll ? 1 : 0); };

// The Today tab: the daily checklist with its bonuses, then everything waiting around town.
function todayHTML() {
  const c = checklistInfo(); const pct = c.of ? Math.round((c.done / c.of) * 100) : 0;
  const claim = c.canAll ? `<button class="pill go" id="ckAll">Claim the full list: +${c.allHearts + (c.half ? 0 : HALF_HEARTS)} ${ico('heart')}</button>`
    : c.canHalf ? `<button class="pill go" id="ckHalf">Halfway there! Claim +${HALF_HEARTS} ${ico('heart')}</button>`
    : c.all ? `<small class="ck-note">All done today! See you tomorrow.</small>`
    : `<small class="ck-note">${c.half ? `Finish the list for +${c.allHearts} ${ico('heart')}` : `Do ${c.halfAt} for +${HALF_HEARTS} ${ico('heart')}, all ${c.of} for +${c.allHearts} more`}</small>`;
  const goal = (g) => `<button class="today-row ck-row ${g.done ? 'done' : 'ready'}" data-go="${g.go}"><span class="today-ico">${g.icon}</span><span class="today-txt"><b>${g.name}</b><small>${g.text}</small>${g.of > 1 && !g.done ? `<span class="ck-mini"><i style="width:${Math.round((g.n / g.of) * 100)}%"></i></span>` : ''}</span><span class="today-go">${g.done ? '✓' : 'Go'}</span></button>`;
  const todo = c.goals.filter((g) => !g.done); const done = c.goals.filter((g) => g.done);
  const waiting = todayList().filter((r) => r.ready);
  const calm = todayList().filter((r) => !r.ready);
  return `<div class="ck-card"><div class="ck-head"><b>📋 Today's checklist</b><span>${c.done}/${c.of}${c.streak ? ` · 🔥 ${c.streak} day${c.streak === 1 ? '' : 's'} in a row` : ''}</span></div>
      <div class="ck-bar"><i style="width:${pct}%"></i><em style="left:${Math.round((c.halfAt / Math.max(1, c.of)) * 100)}%"></em></div>${claim}</div>
    <div class="today-list">${todo.map(goal).join('')}${done.map(goal).join('')}</div>
    ${waiting.length ? `<div class="swatch-head">Ready to collect</div><div class="today-list">${waiting.map((r) => `<button class="today-row ready" data-go="${r.id}"><span class="today-ico">${r.icon}</span><span class="today-txt"><b>${r.name}</b><small>${r.text}</small></span><span class="today-go">Go</span></button>`).join('')}</div>` : ''}
    <details class="ck-more"><summary>Everywhere else in town</summary><div class="today-list">${calm.map((r) => `<button class="today-row calm" data-go="${r.id}"><span class="today-ico">${r.icon}</span><span class="today-txt"><b>${r.name}</b><small>${r.text}</small></span></button>`).join('')}</div></details>`;
}

// The map remembers where you were looking while the game is open (it starts on the bookshop).
let mapCx = 506; let mapCy = MAP_H / 2;
// What search looks through: every place, plus the town buildings by name, with a few extra words.
const WORDS = { tea: 'drinks coffee cafe', bakery: 'bread cakes bakes', market: 'farmers veggies fruit produce crops', resto: 'diner food cook kitchen bistro', mail: 'letters post mailbox', patio: 'garden plants seeds grow', flowers: 'bouquet florist', apt: 'home apartment furniture upstairs', shop: 'books bookshop churn', toys: 'toy shelf tinker', store: 'furniture home store hay loft', pets: 'pet shop adopt strays', park: 'pond fishing ducks', club: 'book club library', van: 'library van dot', yarn: 'knitting woolly nook', bay: 'train buttercup bay seaside hotel', games: 'games corner play', cowbook: 'cow book stamps', glasshouse: 'glasshouse greenhouse botanical' };
function searchList(list) {
  const out = list.filter((x) => !(x.locked && x.id !== 'pets')).map((x) => ({ ...x }));
  const have = new Set(out.map((x) => x.id));
  for (const p of PROJECTS) {
    if (!isBuilt(p.id)) continue;
    const id = p.id === 'library' ? (have.has('club') ? null : 'projects') : p.id === 'bookwing' ? null : p.id === 'glasshouse' ? 'glasshouse' : p.id === 'tea' ? null : 'projects';
    if (!id) continue;
    out.push({ id, pos: p.id, icon: p.icon, name: p.name, text: p.perk, ready: false });
  }
  return out;
}
function searchHTML(list, q) {
  const t = q.trim().toLowerCase();
  const hits = searchList(list).filter((x) => `${x.name} ${WORDS[x.id] || ''}`.toLowerCase().includes(t));
  if (!hits.length) return `<p class="small tm-none">No place called "${q.replace(/[<>&"]/g, '')}" yet.</p>`;
  return `<div class="today-list tm-results">${hits.map((x) => `<div class="today-row ${x.ready ? 'ready' : 'calm'} tm-hit"><button class="tm-hit-go" data-go="${x.id}"><span class="today-ico">${x.icon}</span><span class="today-txt"><b>${x.name}</b><small>${x.text}</small></span></button>${POS[x.pos || x.id] ? `<button class="tm-pin" data-pin="${x.pos || x.id}" aria-label="Show ${x.name} on the map">📍</button>` : ''}</div>`).join('')}</div>`;
}

export function openMap(go, view = 'map') {
  setPlace(null);
  // A new season: show what changed first, then the map.
  if (newSeason()) { openSeasonCard(() => openMap(go, view)); return; }
  play('pat');
  const list = places();
  const n = todayCount();
  const body = view === 'today'
    ? todayHTML()
    : `<div class="tm-bar"><label class="tm-search"><span>🔍</span><input type="search" id="mapFind" placeholder="Find a place" autocomplete="off" enterkeyhint="search"></label><button class="sea-pill" id="mapSeason" title="${SEASON_INFO[seasonOf()].name} in town">${SEASON_INFO[seasonOf()].icon}</button><button class="sea-pill" id="mapSky" title="${skyNow().name}">${skyNow().icon}</button></div>
      <div class="tm-stage" id="mapStage"></div>`;
  const m = openModal(`<h2>${view === 'today' ? 'Today' : 'Around town'}</h2>
    <div class="seg"><button class="seg-btn ${view === 'map' ? 'on' : ''}" data-view="map">🗺️ Map</button><button class="seg-btn ${view === 'today' ? 'on' : ''}" data-view="today">📋 Today${n ? ` <i class="seg-n">${n}</i>` : ''}</button></div>
    ${body}
    <div class="map-tools">${bayShows(G.state) ? `<button class="map-tool ${list.some((x) => x.id === 'bay' && x.ready) ? 'ready' : ''}" id="mapBay"><i>🚂</i>Bay</button>` : ''}<button class="map-tool" id="mapProjects"><i>🏗️</i>Projects</button><button class="map-tool" id="mapLooks"><i>🎨</i>Looks</button><button class="map-tool ${collectReady() ? 'ready' : ''}" id="mapCollect"><i>📖</i>Book</button>${view === 'map' ? '<button class="map-tool" id="mapPhoto"><i>📷</i>Photo</button>' : ''}</div>
    <div class="btns"><button class="pill" id="mapClose">Close</button></div>`, { onClose: () => $('#modal').classList.remove('town-modal', 'town-map-mode') });
  m.classList.add('town-modal');
  m.classList.toggle('town-map-mode', view === 'map');
  const visit = (id) => { closeModal(); go(id); };
  m.querySelector('#mapClose').onclick = closeModal;
  m.querySelector('#mapProjects').onclick = () => { closeModal(); openProjects(); };
  const by = m.querySelector('#mapBay'); if (by) by.onclick = () => { closeModal(); go('bay'); };
  m.querySelector('#mapLooks').onclick = () => openLooksList(() => openMap(go, view));
  m.querySelector('#mapCollect').onclick = () => openCollections(() => openMap(go, view));
  const ph = m.querySelector('#mapPhoto'); if (ph) ph.onclick = () => townPhoto(mapSVG(list));
  const sp = m.querySelector('#mapSeason'); if (sp) sp.onclick = () => openSeasonCard(() => openMap(go, view));
  const sk = m.querySelector('#mapSky'); if (sk) sk.onclick = () => openSkyCard(() => openMap(go, view));
  const claimed = (which) => { const h = claimChecklist(which); if (!h) return; play('yay'); confetti(which === 'all' ? 120 : 50); toast(which === 'all' ? `📋 The whole list is done! +${h} ${ico('heart')}` : `📋 Halfway through today's list! +${h} ${ico('heart')}`, 3600); openMap(go, 'today'); };
  const ca = m.querySelector('#ckAll'); if (ca) ca.onclick = () => claimed('all');
  const ch = m.querySelector('#ckHalf'); if (ch) ch.onclick = () => claimed('half');
  m.querySelectorAll('[data-view]').forEach((b) => { b.onclick = () => { if (b.dataset.view !== view) openMap(go, b.dataset.view); }; });
  if (view !== 'map') { m.querySelectorAll('[data-go]').forEach((b) => { b.addEventListener('click', () => visit(b.dataset.go)); }); return; }

  // ---- the map (one big town to pan around), or search results ----
  const stage = m.querySelector('#mapStage');
  const pan = () => stage.querySelector('#townPan');
  const scale = () => { const p = pan(); const svg = p && p.querySelector('svg'); return svg ? svg.clientHeight / MAP_H : 1; };
  const lookAt = (cx, cy, smooth = false) => { const p = pan(); if (!p) return; const k = scale(); p.scrollTo({ left: Math.max(0, cx * k - p.clientWidth / 2), top: Math.max(0, cy * k - p.clientHeight / 2), behavior: smooth ? 'smooth' : 'auto' }); };
  const remember = () => { const p = pan(); if (!p) return; const k = scale(); mapCx = (p.scrollLeft + p.clientWidth / 2) / k; mapCy = (p.scrollTop + p.clientHeight / 2) / k; };
  const draw = (mode, opts = {}) => {
    stage.className = `tm-stage tm-mode-${mode}`;
    stage.innerHTML = mode === 'search' ? searchHTML(list, opts.q || '') : `<div class="town-pan" id="townPan">${mapSVG(list)}</div><p class="tm-hint">Drag to explore. Tap a place to visit.</p>`;
    fillIcons(stage);
    stage.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => visit(b.dataset.go)));
    stage.querySelectorAll('[data-pin]').forEach((b) => b.addEventListener('click', () => { const [x, y] = POS[b.dataset.pin]; m.querySelector('#mapFind').value = ''; mapCx = x; mapCy = y; draw('map', { ping: [x, y] }); }));
    if (mode === 'map') {
      lookAt(mapCx, mapCy);
      pan().addEventListener('scroll', remember, { passive: true });
      if (opts.ping) { const svg = pan().querySelector('svg'); svg.insertAdjacentHTML('beforeend', `<g pointer-events="none"><circle class="tm-ping" cx="${opts.ping[0]}" cy="${opts.ping[1]}" r="40" fill="none" stroke="#f48fb1" stroke-width="5"/></g>`); }
    }
  };
  draw('map');
  const find = m.querySelector('#mapFind');
  find.addEventListener('input', () => { if (find.value.trim()) draw('search', { q: find.value }); else draw('map'); });
}

export function renderMapDot() {
  const r = anyReady();
  const b = $('#mapBtn'); if (b) b.classList.toggle('ready', r);
  document.querySelectorAll('[data-town]').forEach((x) => x.classList.toggle('ready', r));
}

// ---------- looks ----------
// A little toy shelf stands in for the Toy shelf, which lives inside the bookshop.
const TOYS = () => `<g>${shadow(84, 70)}<rect x="4" y="8" width="76" height="62" rx="6" fill="#e3b47c" ${st()}/><rect x="10" y="14" width="64" height="24" rx="3" fill="#fff6e8" ${st(1.4)}/><rect x="10" y="42" width="64" height="22" rx="3" fill="#fff6e8" ${st(1.4)}/><rect x="16" y="24" width="12" height="12" rx="2" fill="#ff8fb1" ${st(1.2)}/><rect x="30" y="26" width="10" height="10" rx="2" fill="#ffd36e" ${st(1.2)}/><circle cx="56" cy="29" r="7" fill="#6f8ff0" ${st(1.2)}/><path d="M49 29 h14" stroke="#fff" stroke-width="2"/><circle cx="24" cy="54" r="7" fill="#c6a8f0" ${st(1.2)}/><circle cx="20" cy="49" r="3" fill="#c6a8f0" ${st(1)}/><circle cx="28" cy="49" r="3" fill="#c6a8f0" ${st(1)}/><rect x="42" y="50" width="22" height="12" rx="3" fill="#8fcf98" ${st(1.2)}/><circle cx="47" cy="62" r="3" fill="#fff" ${st(1)}/><circle cx="59" cy="62" r="3" fill="#fff" ${st(1)}/><path d="M18 8 V2 h48 v6" fill="#ffb3c7" ${st(1.4)}/></g>`;
const PLACE_ART = {
  fountain: () => ART.fountain(0, 0), bandstand: () => ART.bandstand(0, 0), cart: () => `<g transform="translate(18 10) scale(1.6)">${CART()}</g>`,
  van: () => `<g transform="translate(-8 8) scale(.85)">${VAN_ART()}</g>`, toys: TOYS,
};
const artOf = (place) => (PLACE_ART[place] || B[place])();
const boxOf = (place) => (place === 'shop' ? '-10 -24 118 160' : place === 'hall' || place === 'wheel' ? '-12 -26 132 122' : '-12 -26 118 116');
export const placeSVG = (place, look) => `<svg viewBox="${boxOf(place)}" xmlns="http://www.w3.org/2000/svg">${recolor(artOf(place), look)}</svg>`;

// The places you have so far: shops that are open and town buildings that are built.
export function lookPlaces() {
  const s = G.state; const P = Object.fromEntries(places().map((x) => [x.id, x]));
  const has = (id) => P[id] && !P[id].locked;
  const out = ['shop'];
  if (has('toys')) out.push('toys');
  out.push('bakery');
  if (has('cart')) out.push('cart');
  out.push('flowers');
  if (s.pshop.unlocked) out.push('pets');
  out.push('store');
  if (has('van')) out.push('van');
  for (const p of PROJECTS) if (isBuilt(p.id)) out.push(p.id);
  if (has('yarn')) out.push('yarn');
  if (has('market')) out.push('market');
  return out.filter((id) => PLACE_NAMES[id]);
}

// Every place in one list, each showing its current look. Tap one to change it.
export function openLooksList(back) {
  setPlace(null);
  const s = G.state;
  const m = openModal(`<div class="look-picker"><h2>🎨 Looks</h2><p class="small" style="text-align:center">Give each place its own colours. Classic is free, and every other look costs <b>${ico('heart')} ${LOOK_HEARTS}</b> once per place. Switch between looks you own any time.</p>
    <div class="look-grid">${lookPlaces().map((id) => `<button class="look-card" data-lp="${id}"><span class="look-art">${placeSVG(id, lookOf(s, id))}</span><b>${PLACE_NAMES[id]}</b><small>${LOOKS.find((l) => l.id === lookOf(s, id)).name}</small></button>`).join('')}</div>
    <div class="btns"><button class="pill" id="lkBack">Back</button></div></div>`);
  m.querySelector('#lkBack').onclick = () => (back ? back() : closeModal());
  m.querySelectorAll('[data-lp]').forEach((b) => { b.onclick = () => openLookPicker(b.dataset.lp, () => openLooksList(back)); });
}

// One place: every look side by side, with what it costs.
export function openLookPicker(place, back) {
  const s = G.state; const now = lookOf(s, place);
  const m = openModal(`<div class="look-picker"><h2>🎨 ${PLACE_NAMES[place]} looks</h2><p class="small" style="text-align:center">Changes how it looks on the town map and the colours of its screen. Looks you own stay yours.</p>
    <div class="look-grid">${LOOKS.map((l) => { const own = ownsLook(s, place, l.id); const on = now === l.id;
      return `<button class="look-card ${on ? 'sel' : ''}" data-look="${l.id}" ${!own && s.hearts < LOOK_HEARTS ? 'disabled' : ''}><span class="look-art mlook-${l.id}">${placeSVG(place, l.id)}</span><b>${l.icon} ${l.name}</b><small>${on ? 'Showing now' : own ? 'Owned, free to use' : `${ico('heart')} ${LOOK_HEARTS}`}</small></button>`; }).join('')}</div>
    <div class="btns"><button class="pill" id="lkBack">Back</button></div></div>`);
  m.querySelector('#lkBack').onclick = () => (back ? back() : closeModal());
  m.querySelectorAll('[data-look]').forEach((b) => { b.onclick = () => {
    const id = b.dataset.look; if (id === now) return;
    const r = pickLook(place, id);
    if (!r) { toast(`You need ${LOOK_HEARTS} hearts for a new look.`); return; }
    play('yay'); save();
    toast(`${r === 'bought' ? 'New look! ' : ''}The ${PLACE_NAMES[place]} is now <b>${LOOKS.find((l) => l.id === id).name}</b>.`);
    openLookPicker(place, back);
  }; });
}

// Popups for a place get its look's frame and a 🎨 button (the router says which place is open).
export function decorateModal(m) {
  m.className = m.className.replace(/\b(placed|mlook-\w+)\b/g, '').replace(/\s+/g, ' ').trim();
  const place = curPlace();
  if (!place || m.querySelector('.look-picker')) return;
  m.classList.add('placed', `mlook-${lookOf(G.state, place)}`);
  const b = document.createElement('button');
  b.className = 'look-btn'; b.type = 'button'; b.setAttribute('aria-label', `Change the ${PLACE_NAMES[place]} look`); b.textContent = '🎨';
  b.onclick = (e) => { e.stopPropagation(); openLookPicker(place, reopenPlace); };
  m.prepend(b);
}

// The bookshop, Flower Shop and Pet Shop scenes: tint their frame and keep a 🎨 button in the corner.
const photoBtn = () => {
  const b = document.createElement('button');
  b.className = 'look-btn scene-look photo-btn'; b.type = 'button'; b.setAttribute('aria-label', 'Photo mode'); b.textContent = '📷';
  b.onclick = (e) => { e.stopPropagation(); startPhoto(); };
  return b;
};
export function paintScenes() {
  const s = G.state;
  const room = document.querySelector('#room'); if (room && !room.querySelector('.photo-btn')) room.appendChild(photoBtn());
  for (const [id, sel] of [['shop', '#scene'], ['flowers', '#fscene'], ['pets', '#pscene']]) {
    const el = document.querySelector(sel); if (!el) continue;
    el.className = el.className.replace(/\bslook-\w+/g, '').trim();
    el.classList.add(`slook-${lookOf(s, id)}`);
    if (!el.querySelector('.photo-btn')) el.appendChild(photoBtn());
    if (!el.querySelector('.look-btn')) {
      const b = document.createElement('button');
      b.className = 'look-btn scene-look'; b.type = 'button'; b.setAttribute('aria-label', `Change the ${PLACE_NAMES[id]} look`); b.textContent = '🎨';
      b.onclick = (e) => { e.stopPropagation(); setPlace(null); openLookPicker(id, closeModal); };
      el.appendChild(b);
    }
  }
}

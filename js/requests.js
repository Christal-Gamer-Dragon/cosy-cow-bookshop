// Cow letters: the mailbox beside the tea house. A couple of letters arrive each morning from cows in town,
// each asking for something you can grow, catch or cook: flowers, fruit and veggies, a fish, or a dish from
// your restaurant. Tap Deliver once you have it, for coins, hearts and friendship with that cow, and now
// and then a thank-you gift for your apartment. A letter waits 3 days, and you can turn one down for a
// different one a few times a day.
import { G, save, changed, earn, E, dayKey } from './game.js?v=202612192216';
import { COWS, FURNITURE } from './data.js?v=202612192216';
import { cowSVG } from './art.js?v=202612192216';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612192216';
import { play } from './audio.js?v=202612192216';
import { SEEDS, flowerSVG, seedUnlocked } from './garden.js?v=202612192216';
import { CROPS, cropOf, cropWord, cropUnlocked, produceSVG } from './crops.js?v=202612192216';
import { marketPrice } from './market.js?v=202612192216';
import { RECIPES, recipeOf, recipeOpen, pastryWord, pieSVG } from './ovens.js?v=202612192216';
import { restoOpen, rs, dishKnown, plateValue } from './restaurant.js?v=202612192216';
import { FISH, pondSVG } from './fishdata.js?v=202612192216';
import { fs as fishState, pondReady } from './fish.js?v=202612192216';
import { friendClub, isRegular } from './friends.js?v=202612192216';

export const PER_DAY = 2;
export const MAX_WAITING = 4;
export const WAIT_DAYS = 3;
export const SWAPS = 3;
export const GIFT_CHANCE = 0.2;
export const FRIEND_PTS = 12;
const DAY = 86400000;

export function mb(s = G.state) {
  const m = s.mail && typeof s.mail === 'object' ? s.mail : (s.mail = {});
  if (!Array.isArray(m.letters)) m.letters = [];
  m.done = m.done || 0; m.next = m.next || 1;
  if (m.swapDay !== dayKey()) { m.swapDay = dayKey(); m.swaps = 0; }
  return m;
}

// ---------- what a cow can ask for ----------
// Only things you can already make: flowers you have grown, produce you can grow, fish you have caught,
// and dishes in your recipe book.
const rnd = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (rand, a) => a[Math.floor(rand() * a.length) % a.length];
function options(s) {
  const out = [];
  const grown = (s.garden && s.garden.grown) || {};
  for (const sd of SEEDS) if (!sd.crop && grown[sd.id] && seedUnlocked(s, sd) && !(sd.unlock && sd.unlock.mutant)) out.push({ kind: 'flower', id: sd.id, w: 3 });
  if (s.market && s.market.open) for (const c of CROPS) if (cropUnlocked(s, c) && (grown[c.id] || (s.market.inv || {})[c.id])) out.push({ kind: 'crop', id: c.id, w: 2 });
  if (pondReady(s)) for (const f of FISH) if (fishState(s).seen[f.id]) out.push({ kind: 'fish', id: f.id, w: 1 });
  if (restoOpen(s)) for (const r of RECIPES) if (dishKnown(s, r.id) && recipeOpen(s, r)) out.push({ kind: 'dish', id: r.id, w: 1 });
  // Daisies are always fine, so even a brand new town gets letters.
  if (!out.length) out.push({ kind: 'flower', id: 'daisy', w: 1 });
  return out;
}
const amountFor = (o, rand) => {
  if (o.kind === 'flower') { const sd = SEEDS.find((x) => x.id === o.id); return sd.rarity === 'common' ? rnd(rand, 3, 5) : sd.rarity === 'uncommon' ? rnd(rand, 2, 3) : rnd(rand, 1, 2); }
  if (o.kind === 'crop') return rnd(rand, 3, 6);
  if (o.kind === 'fish') return rnd(rand, 1, 3);
  return rnd(rand, 1, 2);
};
const WHY = {
  flower: ['for a date tonight', 'to cheer up my grandma', 'for my reading nook', 'to say sorry to my sister', 'for the table at my birthday tea', 'because my vase looks lonely'],
  crop: ['for a big pot of soup', 'for a picnic by the pond', 'to make jam with my cousins', 'for my little brother\'s lunchbox', 'for a cooking contest'],
  fish: ['for a seaside supper', 'because my cat has been asking very politely', 'for a fish fry with friends', 'to try a new recipe'],
  dish: ['for book club snacks', 'because I am too sleepy to cook', 'for a cosy night in', 'to surprise my best friend', 'for a rainy day picnic'],
};
export function itemName(w) {
  if (w.kind === 'flower') { const sd = SEEDS.find((x) => x.id === w.id); return `${w.n} × ${sd ? sd.name : w.id}`; }
  if (w.kind === 'dish') return pastryWord(recipeOf(w.id), w.n);
  return cropWord(cropOf(w.id), w.n);
}
export const itemArt = (w) => (w.kind === 'flower' ? flowerSVG(w.id) : w.kind === 'dish' ? pieSVG(w.id) : w.kind === 'fish' ? pondSVG(w.id) : produceSVG(w.id));

// How many you have of what a letter asks for. Dishes come from the restaurant's pass (any stars).
export function haveFor(s, w) {
  if (w.kind === 'flower') return (s.garden && s.garden.inv && s.garden.inv[w.id]) || 0;
  if (w.kind === 'crop') return (s.market && s.market.inv && s.market.inv[w.id]) || 0;
  if (w.kind === 'fish') return fishState(s).inv[w.id] || 0;
  if (w.kind === 'dish') return restoOpen(s) ? rs(s).pass.filter((p) => p.id === w.id).length : 0;
  return 0;
}
const canDeliver = (s, L) => haveFor(s, L.want) >= L.want.n;
// Worth about twice what the things would sell for, so a letter is always worth answering.
export function rewardFor(s, w) {
  const each = w.kind === 'flower' ? E.flowerValue(s, SEEDS.find((x) => x.id === w.id))
    : w.kind === 'crop' ? marketPrice(s, w.id)
      : w.kind === 'dish' ? plateValue(s, w.id, 1)
        : cropOf(w.id).value * E.shopScale(s) * 1.4;
  return { coins: Math.max(20, Math.round(each * w.n * 2)), hearts: Math.min(12, 4 + 2 * w.n) };
}

function cowsFor(s, not = []) {
  const met = COWS.filter((c) => !c.draw && isRegular(c.id) && (s.cowsMet[c.id] || 0) > 0 && !not.includes(c.id));
  const any = COWS.filter((c) => !c.draw && isRegular(c.id) && !not.includes(c.id));
  return met.length ? met : any.length ? any : COWS.filter((c) => !c.draw);
}
export function writeLetter(s = G.state, rand = Math.random, now = Date.now(), not = []) {
  const m = mb(s);
  const busy = m.letters.map((l) => l.cow).concat(not);
  const cow = pick(rand, cowsFor(s, busy));
  const opts = options(s); const bag = opts.flatMap((o) => Array.from({ length: o.w }, () => o));
  const o = pick(rand, bag);
  const want = { kind: o.kind, id: o.id, n: amountFor(o, rand) };
  const L = { id: m.next++, cow: cow.id, want, why: pick(rand, WHY[o.kind]), at: now, until: now + WAIT_DAYS * DAY, gift: rand() < GIFT_CHANCE, read: false };
  m.letters.push(L);
  return L;
}
// New letters each morning, and old ones fade away after 3 days.
export function checkMail(s = G.state, now = Date.now(), rand = Math.random) {
  const m = mb(s);
  const before = m.letters.length;
  m.letters = m.letters.filter((l) => l.until > now);
  let added = 0;
  if (m.day !== dayKey()) {
    m.day = dayKey();
    for (let k = 0; k < PER_DAY && m.letters.length < MAX_WAITING; k++) { writeLetter(s, rand, now); added += 1; }
  }
  if (added || m.letters.length !== before) { save(); changed('mail'); }
  return added;
}
export const lettersWaiting = (s = G.state) => mb(s).letters.length;
export const unreadLetters = (s = G.state) => mb(s).letters.filter((l) => !l.read).length;
export const deliverable = (s = G.state) => mb(s).letters.filter((l) => canDeliver(s, l)).length;
export const mailWants = (s = G.state) => unreadLetters(s) > 0 || deliverable(s) > 0;

// ---------- answering ----------
const GIFTS = () => FURNITURE.filter((f) => f.set && f.hearts >= 20 && f.hearts <= 80 && !f.once && !f.secret && !f.keepsake && !f.starter && !f.town && !f.flower && !f.designer && !f.petPrize);
export function deliver(id, s = G.state, rand = Math.random) {
  const m = mb(s); const L = m.letters.find((l) => l.id === id);
  if (!L || !canDeliver(s, L)) return null;
  const w = L.want;
  if (w.kind === 'flower') s.garden.inv[w.id] -= w.n;
  else if (w.kind === 'crop') s.market.inv[w.id] -= w.n;
  else if (w.kind === 'fish') fishState(s).inv[w.id] -= w.n;
  else if (w.kind === 'dish') { const r = rs(s); for (let k = 0; k < w.n; k++) { const i = r.pass.findIndex((p) => p.id === w.id); if (i >= 0) r.pass.splice(i, 1); } }
  const rw = rewardFor(s, w);
  earn(rw.coins); s.hearts += rw.hearts;
  let gift = null;
  if (L.gift) { const g = pick(rand, GIFTS()); if (g) { gift = g; s.apartment.owned[g.id] = (s.apartment.owned[g.id] || 0) + 1; } }
  m.letters = m.letters.filter((l) => l !== L);
  m.done += 1;
  friendClub(L.cow, FRIEND_PTS);
  save(); changed('money'); changed('hearts'); changed('mail'); changed('patio'); changed('market'); changed('resto'); if (gift) changed('apartment');
  return { cow: L.cow, ...rw, gift: gift && gift.id, giftName: gift && gift.name };
}
// Turn a letter down: a different cow writes with a different ask.
export function swapLetter(id, s = G.state, rand = Math.random, now = Date.now()) {
  const m = mb(s); const L = m.letters.find((l) => l.id === id);
  if (!L || m.swaps >= SWAPS) return null;
  m.letters = m.letters.filter((l) => l !== L);
  m.swaps += 1;
  const N = writeLetter(s, rand, now, [L.cow]);
  save(); changed('mail');
  return N;
}

// ---------- the mailbox screen ----------
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];
const first = (c) => c.name.replace(/ Cow$/, '');
function letterHTML(s, L, now) {
  const c = cowOf(L.cow); const w = L.want; const have = haveFor(s, w); const ok = have >= w.n; const rw = rewardFor(s, w);
  const days = Math.max(1, Math.ceil((L.until - now) / DAY));
  const where = w.kind === 'flower' ? 'from your garden' : w.kind === 'crop' ? 'from your market basket' : w.kind === 'fish' ? 'from your cool box' : 'from your restaurant';
  return `<div class="ml-letter ${ok ? 'ok' : ''}">
    <div class="ml-head"><div class="ml-cow">${cowSVG(c, ok ? 'happy' : 'normal')}</div><div class="ml-from"><b>From ${esc(c.name)}</b><small>Waits ${days} more day${days === 1 ? '' : 's'}${L.read ? '' : ' · <em>New</em>'}</small></div></div>
    <p class="ml-text">Dear friend, could you bring me <b>${esc(itemName(w))}</b> ${esc(L.why)}? Thank you so much! Love, ${esc(first(c))}</p>
    <div class="ml-want"><span class="ml-item">${itemArt(w)}</span><span class="ml-have ${ok ? 'ok' : ''}">${Math.min(have, 999)}/${w.n} ${esc(where)}</span></div>
    <div class="ml-reward">${money(rw.coins)} · +${rw.hearts} ${ico('heart')}${isRegular(L.cow) ? ' · friendship' : ''}${L.gift ? ' · 🎁 a gift' : ''}</div>
    <div class="ml-btns"><button class="pill ${ok ? 'go' : ''}" data-deliver="${L.id}" ${ok ? '' : 'disabled'}>📦 Deliver</button><button class="pill small" data-swap="${L.id}" ${mb(s).swaps >= SWAPS ? 'disabled' : ''}>Not this one</button></div>
  </div>`;
}
function mailHTML(s, now = Date.now()) {
  const m = mb(s);
  const list = m.letters.slice().sort((a, b) => canDeliver(s, b) - canDeliver(s, a) || a.at - b.at);
  return `<h2>📮 Mailbox</h2>
    <p class="small rs-center">Cows in town write when they need something. ${m.done ? `You've answered ${m.done} letter${m.done === 1 ? '' : 's'}.` : 'Deliver what they ask for to make friends.'}</p>
    ${list.length ? list.map((L) => letterHTML(s, L, now)).join('') : '<div class="fs-emptybox"><div class="fs-empty-emoji">📭</div><b>No letters right now.</b><p>New ones arrive every morning.</p></div>'}
    <p class="hint">New letters come every morning. Each waits ${WAIT_DAYS} days. You can turn down ${SWAPS} a day for different ones${m.swaps ? ` (${Math.max(0, SWAPS - m.swaps)} left today)` : ''}.</p>
    <div class="btns"><button class="pill" id="mlClose">Close</button></div>`;
}
export function openMail() {
  const s = G.state; checkMail(s);
  const m = openModal(mailHTML(s));
  mb(s).letters.forEach((l) => { l.read = true; }); save(); changed('mail');
  const redraw = () => { const mm = openModal(mailHTML(G.state)); bind(mm); };
  const bind = (mm) => {
    mm.querySelector('#mlClose').onclick = closeModal;
    mm.querySelectorAll('[data-deliver]').forEach((b) => { b.onclick = () => {
      const r = deliver(+b.dataset.deliver); if (!r) return;
      play('yay'); confetti();
      toast(`💌 ${esc(cowOf(r.cow).name)} says thank you! +${money(r.coins)} and +${r.hearts} ${ico('heart')}${r.giftName ? `, and a thank-you gift for your apartment: <b>${esc(r.giftName)}</b> (in Storage)` : ''}.`, 5200);
      redraw();
    }; });
    mm.querySelectorAll('[data-swap]').forEach((b) => { b.onclick = () => { if (swapLetter(+b.dataset.swap)) { play('tap'); redraw(); mb(G.state).letters.forEach((l) => { l.read = true; }); save(); } }; });
  };
  bind(m);
}

// Dress-up guests: when the costumed highland cows (costumes.js) visit, and what they give.
// Their cards are in the Cowlection (cowlection.js).
// They drop by the bookshop, the tea house, the diner and the Seaview hotel. The first pat (or drink,
// plate or happy hotel stay) makes friends, and each new friend leaves a costume piece for your own cow.
import { G, save, changed } from './game.js?v=202612290234';
import { DRESSUP, dressupOf, COSTUME_WEAR } from './costumes.js?v=202612290234';
import { giveWear, wearOf } from './mycow.js?v=202612290234';
import { esc, ico, toast, confetti } from './ui.js?v=202612290234';
import { play } from './audio.js?v=202612290234';

export { DRESSUP, dressupOf };
export const SHOP_CHANCE = 0.08;   // per bookshop customer: one about every 4 or 5 minutes
export const TABLE_CHANCE = 0.15;  // per seat at the tea house and the diner
export const HOTEL_CHANCE = 0.15;  // per hotel guest
export const PAT_HEARTS = 1;       // extra hearts with every bookshop pat
export const GOALS = [{ n: 5, hearts: 50 }, { n: 9, hearts: 100 }, { n: DRESSUP.length, hearts: 200 }];

export const ds = (s = G.state) => { const d = s.dressup && typeof s.dressup === 'object' ? s.dressup : (s.dressup = {}); d.friends = d.friends || {}; d.goals = d.goals || {}; return d; };
export const isFriend = (id, s = G.state) => !!ds(s).friends[id];
export const friendCount = (s = G.state) => DRESSUP.filter((c) => isFriend(c.id, s)).length;
export const gift = (id) => (COSTUME_WEAR.find((w) => w.how.guest === id) || {}).id;
export const sayOf = (c) => c.say[Math.floor(Math.random() * c.say.length)];

// Who comes next: guests you haven't made friends with are three times as likely, and Jingle loves December.
export function pickDressup(not = [], rand = Math.random) {
  const bag = [];
  for (const c of DRESSUP) {
    if (not.includes(c.id)) continue;
    const w = (isFriend(c.id) ? 1 : 3) * (c.id === 'dg-jingle' && new Date().getMonth() === 11 ? 3 : 1);
    for (let i = 0; i < w; i++) bag.push(c);
  }
  return bag.length ? bag[Math.floor(rand() * bag.length)] : null;
}
// A bookshop customer in costume, or null. The very first one turns up quickly, so nobody misses them.
export function shopDressup() {
  const any = DRESSUP.some((c) => G.state.cowsMet[c.id]);
  return Math.random() < (any ? SHOP_CHANCE : 0.5) ? pickDressup() : null;
}
export const tableDressup = (seated = []) => (Math.random() < TABLE_CHANCE ? pickDressup(seated) : null);

// Make friends. Returns true the first time, with the costume piece and any goal reached.
export function befriend(id, s = G.state) {
  const c = dressupOf(id); const d = ds(s);
  if (!c || d.friends[id]) return false;
  d.friends[id] = Date.now();
  if (!s.cowsMet[id]) s.cowsMet[id] = 1;
  const w = gift(id); giveWear(w, s, true);
  const n = friendCount(s); let extra = '';
  for (const g of GOALS) if (n >= g.n && !d.goals[g.n]) { d.goals[g.n] = Date.now(); s.hearts += g.hearts; extra += `<br>🎭 <b>${g.n} dress-up friends!</b> +${g.hearts} ${ico('heart')}`; }
  play('yay'); if (extra) confetti(50);
  save(); changed('hearts'); changed('mycow');
  toast(`🎭 <b>${esc(c.name)}</b> is your friend now, and left your cow a gift: <b>${esc(wearOf(w).name)}</b>! Find it in ✨ Cosy corner › My cow.${extra}`, 5200);
  return true;
}

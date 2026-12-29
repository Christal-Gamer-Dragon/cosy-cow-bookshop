// Dress-up guests: when the costumed highland cows (costumes.js) visit, what they give, and their page.
// They drop by the bookshop, the tea house, the diner and the Seaview hotel. The first pat (or drink,
// plate or happy hotel stay) makes friends, and each new friend leaves a costume piece for your own cow.
import { G, save, changed } from './game.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { SHELVES } from './data.js?v=202612290040';
import { DRESSUP, dressupOf, COSTUME_WEAR } from './costumes.js?v=202612290040';
import { giveWear, wearSVG, wearOf } from './mycow.js?v=202612290040';
import { esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';

export { DRESSUP, dressupOf };
export const SHOP_CHANCE = 0.08;   // per bookshop customer: one about every 4 or 5 minutes
export const TABLE_CHANCE = 0.15;  // per seat at the tea house and the diner
export const HOTEL_CHANCE = 0.15;  // per hotel guest
export const PAT_HEARTS = 1;       // extra hearts with every bookshop pat
export const GOALS = [{ n: 5, hearts: 50 }, { n: 9, hearts: 100 }, { n: DRESSUP.length, hearts: 200 }];

const ds = (s = G.state) => { const d = s.dressup && typeof s.dressup === 'object' ? s.dressup : (s.dressup = {}); d.friends = d.friends || {}; d.goals = d.goals || {}; return d; };
export const isFriend = (id, s = G.state) => !!ds(s).friends[id];
export const friendCount = (s = G.state) => DRESSUP.filter((c) => isFriend(c.id, s)).length;
const gift = (id) => (COSTUME_WEAR.find((w) => w.how.guest === id) || {}).id;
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

// ---------- the page ----------
export const dressupButtonHTML = (s = G.state) => `<button class="pill go cb-open" data-dressup="1">🎭 Dress-up guests · ${friendCount(s)}/${DRESSUP.length}</button>`;
export function openDressup(back = null) {
  const s = G.state; const n = friendCount(s); const d = ds(s);
  const m = openModal(`<h2>🎭 Dress-up guests</h2>
    <p class="hint" style="text-align:center">These fluffy cows love a costume. Look for them in the bookshop, the tea house, the restaurant and the Seaview hotel. Pat or serve one to make friends, and it leaves your own cow something to wear.</p>
    <div class="cb-prog"><b>${n}/${DRESSUP.length} friends</b><i class="fr-bar"><span style="width:${Math.round((100 * n) / DRESSUP.length)}%"></span></i><small>${GOALS.map((g) => `${d.goals[g.n] ? '✓' : '○'} ${g.n} friends: ${g.hearts} ${ico('heart')}`).join(' · ')}</small></div>
    <div class="cow-grid">${DRESSUP.map((c) => { const met = s.cowsMet[c.id] || 0; const f = isFriend(c.id, s); const w = gift(c.id);
      return `<button class="cow-card dg-card ${met ? '' : 'unmet'} ${f ? 'friend' : ''}" data-dg="${c.id}" ${met ? '' : 'disabled'}>${cowSVG(c)}<span class="name">${met ? esc(c.name) : '???'}</span><span class="sub">${met ? esc(c.role) : 'Not met yet'}</span><span class="dg-gift">${f ? wearSVG(w, 26) : '🎁'}</span></button>`; }).join('')}</div>
    <div class="btns"><button class="pill" id="dgBack">${back ? 'Back' : 'Close'}</button></div>`);
  m.querySelector('#dgBack').onclick = () => (back ? back() : closeModal());
  m.querySelectorAll('[data-dg]').forEach((b) => { b.onclick = () => openGuest(b.dataset.dg, back); });
}
function openGuest(id, back) {
  const s = G.state; const c = dressupOf(id); const f = isFriend(id, s); const w = gift(id);
  const shelf = SHELVES.find((x) => x.id === c.fav); play('pat');
  const m = openModal(`<h2>${esc(c.name)}</h2><div class="hero dg-hero">${cowSVG(c, 'happy')}</div>
    <p style="text-align:center"><i>"${esc(sayOf(c))}"</i></p>
    <p class="small" style="text-align:center"><b>${esc(c.role)}</b>. ${esc(c.blurb)}</p>
    <p class="small" style="text-align:center">Visits: <b>${s.cowsMet[id] || 0}</b> · Favourite shelf: <b>${esc(shelf.name)}</b></p>
    <div class="dg-row">${f ? `${wearSVG(w, 48)}<span>Gave your cow the <b>${esc(wearOf(w).name)}</b>.</span>` : '<span>🎁 Pat this guest in the bookshop to make friends and get a gift.</span>'}</div>
    <div class="btns"><button class="pill" id="dgAll">All guests</button></div>`);
  m.querySelector('#dgAll').onclick = () => openDressup(back);
}

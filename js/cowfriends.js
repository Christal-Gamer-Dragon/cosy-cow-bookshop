// Cow friends: one place to see how close you are with each townsfolk cow, and cows coming over to
// your home. Friendship itself lives in friends.js (pats, favourite shelf sales, cow letters). This adds:
//  - a Cow friends screen: every regular cow with her level, what she likes, her letters and an invite;
//  - a favourite diner dish for each cow (serving it counts double for friendship);
//  - home visits: each day one Close friend drops by your home, and you can invite one Pal or closer
//    over. Tap a visitor to chat. The first chat of her visit, she gives you a present: hearts, and
//    from Close friends sometimes a piece of furniture for Storage.
import { G, save, changed, dayKey } from './game.js?v=202612290234';
import { COWS, FURNITURE, SHELVES } from './data.js?v=202612290234';
import { cowSVG, furnitureSVG } from './art.js?v=202612290234';
import { esc, ico, openModal, closeModal, toast, confetti, burstAt } from './ui.js?v=202612290234';
import { play } from './audio.js?v=202612290234';
import { LEVELS, MAX_LVL, GIFT_LVL, isRegular, friendClub, openLetters } from './friends.js?v=202612290234';
import { homeOf, fxOf, aptWidth } from './homes.js?v=202612290234';
import { fxValue } from './homeart.js?v=202612290234';
import { RECIPES } from './ovens.js?v=202612290234';

export const INVITE_LVL = 2;   // Pals and up can be invited over
export const DROP_LVL = GIFT_LVL; // Close friends and up drop by on their own
export const VISIT_PTS = 5;    // friendship for having her over
export const DINER_PTS = 2;    // friendship for serving her at the diner
export const DINER_FAV_PTS = 4; // ... or for serving her favourite dish
export const FAV_ORDER = 0.5;  // how often she orders her favourite, when you can cook it
const GIFT_HEARTS = [0, 1, 2, 3, 5]; // by level
const GIFT_FURN = [0, 0, 0, 0.25, 0.4]; // chance of a furniture present, by level

// Each cow's favourite dish at the diner, and the little present she brings when she visits.
export const LIKES = {
  strawberry: { dish: 'strawtart', brings: 'a jar of strawberry jam', hi: ['I brought jam! I may have tasted it a few times on the way.', 'Your home smells like books and sunshine.', 'Can we read a picture book together? I will do the voices.'] },
  cocoa: { dish: 'carrotcake', brings: 'a tin of cookies (most of them)', hi: ['I am investigating your home. So far: very cosy. Case open.', 'I counted the cookies before I came. I will not say how many there were before.', 'Every good detective needs a comfy chair. This one will do nicely.'] },
  eevee: { dish: 'melonpuff', brings: 'a glow in the dark star', hi: ['I made a wish on the way over. It came true. I am here!', 'Your ceiling needs stars. I will stick one up for you.', 'Do you think the stars can see your window? I think they can.'] },
  banana: { dish: 'cornbread', brings: 'a joke book with all the best ones folded down', hi: ['Why did the cow cross the road? To visit you, obviously!', 'I tripped on your doormat. It was on purpose. For comedy.', 'I have a new silly story. It has a duck in it. Ducks are always funny.'] },
  peach: { dish: 'cobbler', brings: 'a little posy of pink flowers', hi: ['What a dreamy home. It feels like the last chapter of a love story.', 'I brought flowers. Every home needs flowers, and every friend too.', 'Shall we sit and talk about the books that made us cry? Good tears only.'] },
  blueberry: { dish: 'muffin', brings: 'a map of a made up kingdom', hi: ['Your home would make an excellent castle. I have checked for dragons.', 'I drew you a map. Your home is the castle, obviously.', 'Every quest needs a place to rest. This is mine today.'] },
  matcha: { dish: 'rolls', brings: 'a little pot of mint', hi: ['Ahh. Calm, quiet and cosy. May I stay for a cup of tea?', 'I brought you mint. Be careful, it takes over everything. Like friendship.', 'I could nap right here. I might nap right here.'] },
  katrina: { dish: 'pumpkinpie', brings: 'a silver thread from her spider friend', hi: ['My spider friend came too. He says your corners are lovely.', 'A cosy home is the best place for a spooky story. Shall I tell one?', 'Do not worry, I knocked. Three times. At midnight. It is a habit.'] },
  weewoo: { dish: 'pasty', brings: 'a tiny first aid kit for books', hi: ['WEE-WOO! Visit alert! Everything here is safe and cosy. Mission done!', 'I checked your home for emergencies. The only one is that I need a snack.', 'Every hero needs a day off. I am spending mine with you.'] },
  toybox: { dish: 'applepie', brings: 'her second squeakiest toy', hi: ['Squeak! I brought a toy. It wanted to see your home too.', 'Your home has the best spots for a block fort.', 'Can my toys have a tea party here? They will be very polite.'] },
};
const REGULARS = Object.keys(LIKES);
export const favDish = (id) => (LIKES[id] || {}).dish || null;
const cowOf = (id) => COWS.find((c) => c.id === id);
const first = (c) => c.name.replace(/ Cow$/, '');
export const dishName = (id) => { const r = RECIPES.find((x) => x.id === id); return r ? r.name : id; };
const shelfName = (id) => { const sh = SHELVES.find((x) => x.id === id); return sh ? sh.name : 'Toy'; };
const fdata = (id) => (G.state.friends || {})[id] || { pts: 0, lvl: 0 };
const met = (s, id) => (s.cowsMet || {})[id] > 0;

// ---------- the diner ----------
// Serving a regular counts toward your friendship, double for her favourite dish.
export function dinerFriend(cow, dish) {
  if (!isRegular(cow)) return null;
  const fav = favDish(cow) === dish;
  friendClub(cow, fav ? DINER_FAV_PTS : DINER_PTS);
  return { fav, name: first(cowOf(cow)) };
}
// Which dish a regular orders: her favourite about half the time, if it is on your menu.
export function pickDish(cow, menuIds, fallback) {
  const fav = favDish(cow);
  return fav && menuIds.includes(fav) && Math.random() < FAV_ORDER ? fav : fallback;
}

// ---------- home visits ----------
function visits(s = G.state) {
  const today = dayKey();
  if (!s.visits || s.visits.day !== today) {
    s.visits = { day: today, list: [], invited: false };
    // One Close friend (or closer) drops by on her own each day.
    const close = REGULARS.filter((id) => met(s, id) && fdata(id).lvl >= DROP_LVL);
    if (close.length) s.visits.list.push({ cow: close[Math.floor(Math.random() * close.length)], kind: 'drop', opened: false });
  }
  return s.visits;
}
export const visitorsToday = (s = G.state) => visits(s).list.filter((v) => !v.gone);
export const isVisiting = (id, s = G.state) => visitorsToday(s).some((v) => v.cow === id);
export const canInvite = (id, s = G.state) => isRegular(id) && met(s, id) && fdata(id).lvl >= INVITE_LVL && !visits(s).invited && !isVisiting(id, s);

export function invite(id) {
  const s = G.state;
  if (!canInvite(id, s)) return false;
  const v = visits(s); v.invited = true; v.list.push({ cow: id, kind: 'invite', opened: false });
  save(); changed('apartment');
  return true;
}

// What she says about your home: something she notices first, else one of her own lines.
function homeLine(s, c) {
  const h = homeOf(s); const fx = fxOf(s, h.id); const on = (k) => fxValue(h.id, fx, k);
  const name = first(c);
  const lines = [];
  if (on('fire')) lines.push(`${name} warms her hooves by the fire. "This is the best seat in town."`);
  if (on('table')) lines.push(`"Is that dinner on the table? I did not come for the food. I came a little bit for the food."`);
  if (on('cat')) lines.push(`"Your cat said hello! I said moo back. I think we are friends now."`);
  if (on('night')) lines.push(`"Ooh, evening lights. Perfect for a story before bed."`);
  if (on('curtains')) lines.push(`"Curtains closed, blankets out. This is the cosiest place in the meadow."`);
  if (on('chandelier')) lines.push(`"Your chandelier is sparkling! I feel like a princess cow."`);
  if (h.w > 1) lines.push(`"Your ${h.name.toLowerCase()} is so lovely. Can I see every room?"`);
  return lines;
}
// Present from her visit. Hearts by level, and from Close friends sometimes a piece of furniture.
function giftFurniture(s) {
  const a = s.apartment;
  const list = FURNITURE.filter((f) => !f.starter && !f.exclusive && !f.secret && !f.once && !f.friendGift && !f.spirit && !f.rareCow && !f.fair && !(a.owned[f.id] > 0));
  return list.length ? list[Math.floor(Math.random() * list.length)] : null;
}
export function openGift(v, rnd = Math.random) {
  const s = G.state; const f = fdata(v.cow);
  const hearts = GIFT_HEARTS[f.lvl] || 1;
  let furn = null;
  if (rnd() < (GIFT_FURN[f.lvl] || 0)) { furn = giftFurniture(s); if (furn) s.apartment.owned[furn.id] = (s.apartment.owned[furn.id] || 0) + 1; }
  s.hearts += hearts;
  v.opened = true;
  friendClub(v.cow, VISIT_PTS);
  save(); changed('hearts'); if (furn) changed('apartment');
  return { hearts, furn };
}

export function openVisitor(cow, after) {
  const s = G.state; const v = visitorsToday(s).find((x) => x.cow === cow); const c = cowOf(cow);
  if (!v || !c) return;
  const L = LIKES[cow]; const f = fdata(cow);
  let gift = null;
  if (!v.opened) gift = openGift(v);
  const pool = [...homeLine(s, c), ...L.hi.map((t) => `"${t}"`)];
  const say = gift ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
  play(gift ? 'yay' : 'pat');
  const m = openModal(`<div class="hero">${cowSVG(c, 'happy')}</div>
    <h2>${esc(first(c))} ${v.kind === 'invite' ? 'came over' : 'dropped by'}!</h2>
    <p class="cv-say">${esc(say)}</p>
    ${gift ? `<div class="cv-gift"><span class="cv-box">🎁</span><div><b>She brought you ${esc(L.brings)}.</b><br>+${gift.hearts} ${ico('heart')} and +${VISIT_PTS} friendship${gift.furn ? `, and a <b>${esc(gift.furn.name)}</b> for your home (in Storage)` : ''}.</div>${gift.furn ? `<div class="cv-furn">${furnitureSVG(gift.furn.id, COWS)}</div>` : ''}</div>`
      : `<p class="hint" style="text-align:center">${esc(first(c))} is hanging out at your place today. ${LEVELS[f.lvl].name}.</p>`}
    <div class="btns"><button class="pill go" id="cvOk">${gift ? 'Thank you!' : 'Lovely'}</button><button class="pill" id="cvBye">Say bye</button></div>`);
  if (gift) { burstAt(m.querySelector('.cv-box'), 'mix', 14); if (gift.furn) confetti(30); }
  m.querySelector('#cvOk').onclick = () => { closeModal(); if (after) after(); };
  m.querySelector('#cvBye').onclick = () => { v.gone = true; save(); closeModal(); toast(`${esc(first(c))} waves goodbye. "See you soon!"`, 2400); if (after) after(); };
  if (after) after();
}

// The visiting cows, standing in your home. Drawn into the room on top of the furniture's floor.
const SPOTS = [[30, 90], [62, 92]];
export function renderVisitors(box, after) {
  const s = G.state; const aw = aptWidth(s);
  visitorsToday(s).slice(0, 2).forEach((v, i) => {
    const c = cowOf(v.cow); if (!c) return;
    const [x, y] = SPOTS[i];
    const el = document.createElement('div');
    el.className = 'cow-visitor' + (v.opened ? '' : ' has-gift');
    el.dataset.visitor = v.cow;
    el.style.left = (x / aw) + '%'; el.style.top = y + '%'; el.style.width = (15 / aw) + '%';
    el.style.zIndex = String(20 + Math.round(y * 2));
    el.innerHTML = `<span class="cv-tag">${esc(first(c))}</span>${v.opened ? '<span class="cv-bub">💬</span>' : '<span class="cv-bub gift">🎁</span>'}<div class="cv-bob">${cowSVG(c, 'happy')}</div>`;
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => { e.stopPropagation(); openVisitor(v.cow, after); });
    box.appendChild(el);
  });
}

// ---------- the Cow friends screen ----------
const hearts = (lvl) => `${'♥'.repeat(lvl)}${'♡'.repeat(MAX_LVL - lvl)}`;
function pct(f) {
  const next = LEVELS[f.lvl + 1];
  return next ? Math.round((100 * (f.pts - LEVELS[f.lvl].at)) / (next.at - LEVELS[f.lvl].at)) : 100;
}
export function friendsList(s = G.state) {
  return REGULARS.map((id) => ({ id, c: cowOf(id), f: fdata(id), met: met(s, id) })).filter((x) => x.c)
    .sort((a, b) => (b.met - a.met) || (b.f.pts - a.f.pts));
}
function cardHTML(s, { id, c, f, met: m }) {
  if (!m) return `<div class="cf-card unmet"><div class="cf-pic">${cowSVG(c)}</div><div class="cf-info"><b>???</b><div class="sub">Comes when ${esc(shelfName(c.shelf))} opens</div></div></div>`;
  const next = LEVELS[f.lvl + 1]; const here = isVisiting(id, s);
  const inv = here ? '<span class="cf-here">🏡 At your home today</span>'
    : f.lvl < INVITE_LVL ? `<span class="cf-lock">Invite over at ${LEVELS[INVITE_LVL].name}</span>`
    : visits(s).invited ? '<span class="cf-lock">One invite a day</span>'
    : `<button class="buy" data-invite="${id}">🏡 Invite over</button>`;
  return `<div class="cf-card ${here ? 'here' : ''}"><div class="cf-pic">${cowSVG(c, f.lvl >= 2 ? 'happy' : undefined)}</div>
    <div class="cf-info"><div class="cf-name"><b>${esc(first(c))}</b> <span class="cf-lvl">${hearts(f.lvl)} ${LEVELS[f.lvl].name}</span></div>
    <i class="fr-bar cf-bar"><span style="width:${pct(f)}%"></span></i>
    <div class="cf-next">${next ? `${next.at - f.pts} more to ${next.name}` : 'Best friends forever'}</div>
    <div class="cf-likes">📚 ${esc(shelfName(c.fav))} · 🍽️ ${esc(dishName(favDish(id)))}</div>
    <div class="cf-acts">${f.lvl ? `<button class="buy fr-read ${f.unread ? 'new' : ''}" data-letters="${id}">💌 Letters${f.unread ? ' (new)' : ''}</button>` : ''}${inv}</div></div></div>`;
}
export function openCowFriends(after) {
  const s = G.state;
  const list = friendsList(s);
  const close = list.filter((x) => x.met && x.f.lvl >= DROP_LVL).length;
  const m = openModal(`<h2>💞 Cow friends</h2>
    <p class="hint">Grow a friendship by patting her, selling her books from her favourite shelf, sending what she asks for in cow letters, serving her favourite dish at the diner and having her over. ${close ? `Your ${close} close friend${close === 1 ? '' : 's'} drop by your home too.` : `At ${LEVELS[DROP_LVL].name} she starts dropping by your home with presents.`}</p>
    <div class="cf-list">${list.map((x) => cardHTML(s, x)).join('')}</div>
    <div class="btns"><button class="pill go" id="cfClose">Done</button></div>`);
  m.classList.add('cf-modal');
  m.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'cfClose') { closeModal(); if (after) after(); return; }
    if (b.dataset.letters) { openLetters(b.dataset.letters); return; }
    if (b.dataset.invite) {
      const c = cowOf(b.dataset.invite);
      if (invite(b.dataset.invite)) { play('yay'); toast(`🏡 ${esc(first(c))} is on her way over! Find her in your home.`, 3200); closeModal(); if (after) after(); }
    }
  });
}

// The little card at the top of the Home tab in your apartment.
export function friendsCardHTML(s = G.state) {
  const list = friendsList(s).filter((x) => x.met);
  if (!list.length) return '';
  const vis = visitorsToday(s);
  const who = vis.map((v) => first(cowOf(v.cow)));
  const faces = list.slice(0, 5).map((x) => `<span class="cfc-face ${isVisiting(x.id, s) ? 'here' : ''}">${cowSVG(x.c, 'happy')}</span>`).join('');
  return `<button class="cf-entry" data-cowfriends="1"><span class="cfc-faces">${faces}</span><span class="cfc-text"><b>💞 Cow friends</b><small>${who.length ? `${esc(who.join(' and '))} ${who.length > 1 ? 'are' : 'is'} at your home today` : canInviteAny(s) ? 'Invite a friend over today' : 'See how close you are with every cow'}</small></span></button>`;
}
const canInviteAny = (s) => REGULARS.some((id) => canInvite(id, s));

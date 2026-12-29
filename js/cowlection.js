// The Cowlection tab: everyone you have met and everything you have found, one section at a time.
// A summary card and three book buttons sit on top, then a row of section buttons that stays put while
// you scroll. Cards are short (picture, name, hearts); tap one for its whole story.
import { G, E } from './game.js?v=202612290234';
import { COWS, CURIOUS, RARE_COWS, SHELVES } from './data.js?v=202612290234';
import { NIGHT_COWS } from './sky.js?v=202612290234';
import { TIERS, RARE_PRIZES, KEEPSAKES } from './rarecows.js?v=202612290234';
import { rareTip } from './rarefx.js?v=202612290234';
import { DRESSUP, GOALS, isFriend, friendCount, sayOf, gift, ds } from './dressup.js?v=202612290234';
import { wearSVG, wearOf } from './mycow.js?v=202612290234';
import { FLOWER_COWS, FRIEND_NAMES, FRIEND_AT, friendLvl } from './flowershop.js?v=202612290234';
import { SEEDS, SEASONS, BOOK_SECTIONS, BOOK_BLURBS, RARITY, bookSeen, colourOf, flowerSVG } from './garden.js?v=202612290234';
import { galleryList } from './petshop.js?v=202612290234';
import { petSVG } from './pets.js?v=202612290234';
import { REGULARS, REGULAR_CARD_AT, cupSVG } from './minigames.js?v=202612290234';
import { isRegular, friendInfo, openLetters, MAX_LVL } from './friends.js?v=202612290234';
import { openCowFriends, canInvite, invite, favDish, dishName } from './cowfriends.js?v=202612290234';
import { openCowBook, newStamps, stampCount, TOTAL, PAGES } from './cowbook.js?v=202612290234';
import { openAlbum, albumCounts } from './album.js?v=202612290234';
import { cowSVG } from './art.js?v=202612290234';
import { esc, money, moneyExact, ico, openModal, closeModal, toast } from './ui.js?v=202612290234';
import { play } from './audio.js?v=202612290234';

let section = 'cows';
let toTop = false; // just switched section: start it from its first card

const short = (c) => c.name.replace(/ Cow$/, '');
const shelfOf = (id) => (SHELVES.find((x) => x.id === id) || { name: 'the Toy Shelf' }).name;
const met = (s, id) => (s.cowsMet || {})[id] || 0;
const times = (n, one, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;
const pc = (n, of) => (of ? Math.round((100 * n) / of) : 0);
const bar = (p) => `<i class="fr-bar"><span style="width:${p}%"></span></i>`;
const heartRow = (n, max) => `<span class="cwl-hearts" aria-label="${n} of ${max} hearts">${'♥'.repeat(n)}<i>${'♥'.repeat(max - n)}</i></span>`;

// ---------- what is in each section ----------
// Every item: id, got, name, art, tint (the colour behind the picture), line (a few words under the name),
// and more() for its popup: { say, text, facts: [[label, value]], extra, btns }.
function cowItems(s) {
  return COWS.map((c) => {
    const n = met(s, c.id); const f = isRegular(c.id) ? friendInfo(c.id) : null;
    return { id: c.id, got: n > 0, name: short(c), full: c.name, art: cowSVG(c), happy: () => cowSVG(c, 'happy'), tint: c.spot,
      line: n ? (f ? heartRow(f.lvl, MAX_LVL) : times(n, 'visit')) : `Opens with ${esc(shelfOf(c.shelf))}`,
      mail: n && f ? f.unread : 0,
      more: () => ({ text: esc(c.blurb),
        extra: f ? `<div class="cwl-friend"><b>${heartRow(f.lvl, MAX_LVL)} ${f.name}</b>${bar(f.pct)}<small>${f.next ? `${f.left} more friendship to ${f.next}` : 'Best friends forever'}</small></div>` : '',
        facts: [['Visits', n.toLocaleString()], ['Favourite shelf', esc(shelfOf(c.fav))], ...(favDish(c.id) ? [['Favourite dish', esc(dishName(favDish(c.id)))]] : [])],
        btns: `${f && f.lvl ? `<button class="pill ${f.unread ? 'go' : ''}" data-cwlletters="${c.id}">💌 Letters${f.unread ? ' (new)' : ''}</button>` : ''}${PAGES.some((x) => x.id === c.id) ? `<button class="pill" data-cwlpage="${c.id}">📔 Her page</button>` : ''}${canInvite(c.id, s) ? `<button class="pill" data-cwlinvite="${c.id}">🏡 Invite over</button>` : ''}` }) };
  });
}
function nightItems(s) {
  return NIGHT_COWS.map((c) => { const n = met(s, c.id);
    return { id: c.id, got: n > 0, name: short(c), full: c.name, art: cowSVG(c), happy: () => cowSVG(c, 'happy'), tint: c.spot, line: n ? times(n, 'visit') : 'Visits after 8 pm',
      hint: 'A night visitor. Keep the shop open after 8 pm and she may stop by.',
      more: () => ({ text: esc(c.blurb), facts: [['Visits', n.toLocaleString()], ['Favourite shelf', esc(shelfOf(c.fav))], ['Comes by', 'After 8 pm']] }) }; });
}
function curiousItem(s) {
  const n = s.totals.recs;
  return { id: 'curious', got: true, name: 'Curious', full: CURIOUS.name, art: cowSVG(CURIOUS), happy: () => cowSVG(CURIOUS, 'happy'), tint: CURIOUS.spot, line: times(n, 'book pick'),
    more: () => ({ text: 'Never quite sure what to read next. Follow her clues and find the perfect book.', facts: [['Books recommended', n.toLocaleString()], ['Perfect picks', s.totals.perfect.toLocaleString()]] }) };
}
function dressItems(s) {
  return DRESSUP.map((c) => {
    const n = met(s, c.id); const f = isFriend(c.id, s); const w = gift(c.id);
    return { id: c.id, got: n > 0, name: c.name, full: c.name, art: cowSVG(c), happy: () => cowSVG(c, 'happy'), tint: '#f7b6cc', big: true,
      line: n ? esc(c.role) : 'Not met yet', corner: f ? wearSVG(w, 26) : '', cls: f ? 'friend' : '',
      hint: 'A guest in costume. Look in the bookshop, the tea house, the restaurant and the Seaview hotel.',
      more: () => ({ say: esc(sayOf(c)), text: `<b>${esc(c.role)}</b>. ${esc(c.blurb)}`, facts: [['Visits', n.toLocaleString()], ['Favourite shelf', esc(shelfOf(c.fav))]],
        extra: `<div class="dg-row">${f ? `${wearSVG(w, 48)}<span>Gave your cow the <b>${esc(wearOf(w).name)}</b>.</span>` : '<span>🎁 Pat this guest in the bookshop to make friends and get a gift.</span>'}</div>` }) };
  });
}
function rareItems(s) {
  return RARE_COWS.map((r) => {
    const n = met(s, r.id); const p = (s.rarePats || {})[r.id] || 0; const t = TIERS[r.tier] || TIERS.rare; const ultra = r.tier === 'ultra';
    const prize = RARE_PRIZES[r.id]; const kp = KEEPSAKES.find((k) => k.keepsake === r.id);
    const hasPrize = prize && (prize.kind === 'wall' ? s.apartment.ownedWalls : s.apartment.ownedFloors).includes(prize.id);
    const hasKp = kp && s.apartment.owned[kp.id];
    const prizes = ultra ? [[n > 0, r.id === 'pig' ? 'Cosy cottage set, pet pig and hay bed' : 'Snow crystal set', 'A secret present']]
      : [[hasPrize, prize && prize.name, 'Mystery prize'], [hasKp, kp && kp.name, 'Mystery keepsake']];
    return { id: r.id, got: n > 0, name: short(r), full: r.name, art: ultra && !n ? '' : cowSVG(r), happy: () => cowSVG(r, 'happy'), tint: t.color, cls: `tier-${r.tier}`,
      badge: `<span class="tier-badge t-${r.tier}">${t.label}</span>`,
      line: n ? times(n, 'visit') : `1 in ${r.odds} cows`,
      hint: `${ultra ? 'A secret visitor' : `A ${t.label.toLowerCase()} visitor`}, about 1 in ${r.odds} customers. Keep your shop open!`,
      more: () => ({ text: esc(r.blurb), facts: [['Visits', n.toLocaleString()], ['Pats', p.toLocaleString()], ['How rare', `1 in ${r.odds} customers`], ['Extra tip', moneyExact(rareTip(r.id))], ['Every pat', `+${t.patHearts} ${ico('heart')}`]],
        extra: `<div class="cwl-prizes">${prizes.map(([ok, name, secret]) => `<span class="${ok ? 'got' : ''}">${ok ? `✓ ${esc(name)}` : `○ ${secret}`}</span>`).join('')}</div>`,
        btns: PAGES.some((x) => x.id === r.id) ? `<button class="pill" data-cwlpage="${r.id}">📔 Cow book page</button>` : '' }) };
  });
}
function flowerCowItems(s) {
  return FLOWER_COWS.map((c) => {
    const n = s.fshop.met[c.id] || 0; const l = friendLvl(s, c.id); const next = FRIEND_AT[l];
    const favs = c.favs.map((id) => esc(SEEDS.find((x) => x.id === id).name)).join(' or ');
    return { id: c.id, got: n > 0, name: c.name, full: c.name, art: cowSVG(c), happy: () => cowSVG(c, 'happy'), tint: c.spot, line: n ? heartRow(l, FRIEND_AT.length) : 'Not met yet',
      hint: `She loves ${favs}. Put some on display in the Flower Shop.`,
      more: () => ({ text: esc(c.blurb), extra: `<div class="cwl-friend"><b>${heartRow(l, FRIEND_AT.length)} ${FRIEND_NAMES[l]}</b><small>${next ? `${times(next - n, 'more visit')} to ${FRIEND_NAMES[l + 1]}` : 'Best friends forever'}</small></div>`,
        facts: [['Visits', n.toLocaleString()], ['Loves', favs]] }) };
  });
}
function cafeItems(s) {
  const regs = (s.games.cafe && s.games.cafe.regulars) || {};
  return REGULARS.map((r) => {
    const c = COWS.find((x) => x.id === r.cow); const n = regs[r.cow] || 0; const cup = cupSVG(['espresso', 'milk'], r.art);
    return { id: r.cow, got: n >= REGULAR_CARD_AT, name: short(c), full: c.name, art: cowSVG(c), happy: () => cowSVG(c, 'happy'), tint: '#d9a77a', corner: cup,
      line: n >= REGULAR_CARD_AT ? times(n, 'drink') : `${n}/${REGULAR_CARD_AT} drinks`,
      hint: `Serve this cow her favourite drink in Coffee Rush ${REGULAR_CARD_AT} times. ${n} so far.`,
      more: () => ({ text: 'A café regular! She always asks for her favourite.', facts: [['Favourite drinks served', n.toLocaleString()]] }) };
  });
}
function flowerItems(s) {
  return SEEDS.filter((x) => BOOK_SECTIONS.some(([r]) => r === x.rarity)).map((x) => {
    const got = bookSeen(s, x.id); const n = (s.garden.grown || {})[x.id] || 0;
    return { id: x.id, got, page: x.rarity, name: x.name, full: x.name, art: got ? flowerSVG(x.id) : '', happy: () => flowerSVG(x.id), tint: RARITY[x.rarity] || '#9fd8a8', line: '',
      hint: x.colour ? `Grow ${esc(SEEDS.find((y) => y.id === colourOf(x.id).base).name)} next to ${colourOf(x.id).hint}.` : x.mutant ? 'Made by cross-pollination: grow different flowers side by side.' : x.season ? `A ${SEASONS[x.season].name.toLowerCase()} flower.` : 'Not grown yet. Look for its seeds in the Flower Shop.',
      more: () => ({ text: BOOK_BLURBS[x.id] || '', facts: [['Page', BOOK_SECTIONS.find(([r]) => r === x.rarity)[1]], ['Grown', n.toLocaleString()], ...(x.season ? [['Season', SEASONS[x.season].name]] : [])] }) };
  });
}
function petItems(s) {
  return galleryList(s).map(({ pet, n, hint, reward }) => ({ id: pet.id, got: n > 0, name: pet.name, full: pet.name, art: petSVG(pet), happy: () => petSVG(pet), tint: pet.kind === 'rare' ? '#f4d77a' : '#a9d8f0',
    badge: pet.kind === 'rare' ? '<span class="tier-badge t-rare">Rare</span>' : '', line: n ? `${n.toLocaleString()} adopted` : pet.kind === 'rare' ? 'Rare arrival' : esc(hint), hint: esc(hint),
    more: () => ({ text: 'Found a loving home through your Pet Shop.', facts: [['Adopted', n.toLocaleString()]], extra: reward ? `<div class="cwl-prizes"><span class="${reward.got ? 'got' : ''}">${reward.got ? `✓ ${esc(reward.name)}` : '○ Thank-you gift'}</span></div>` : '' }) }));
}

const SECTIONS = [
  { id: 'cows', icon: '🐮', name: 'Shop cows', items: (s) => [...cowItems(s), curiousItem(s), ...nightItems(s)] },
  { id: 'dress', icon: '🎭', name: 'Dress-up', items: dressItems },
  { id: 'rare', icon: '✨', name: 'Rare', items: rareItems },
  { id: 'flowercows', icon: '🌷', name: 'Flower Shop', items: flowerCowItems },
  { id: 'cafe', icon: '☕', name: 'Café', items: cafeItems },
  { id: 'flowers', icon: '🌸', name: 'Flowers', items: flowerItems },
  { id: 'pets', icon: '🐾', name: 'Pets', items: petItems, open: (s) => s.pshop.unlocked },
  { id: 'stats', icon: '🧾', name: 'Stats' },
];
const HERD = ['cows', 'dress', 'rare', 'flowercows']; // the sections that are cows to meet (café cards are the same cows again)
const openSections = (s) => SECTIONS.filter((x) => !x.open || x.open(s));
const countOf = (items) => { const l = items.filter((x) => x.id !== 'curious'); return [l.filter((x) => x.got).length, l.length]; };

// ---------- the panel ----------
function cardHTML(sec, it) {
  const label = it.got ? it.full : 'Not found yet';
  return `<button class="cwl-card ${it.got ? '' : 'unmet'} ${it.cls || ''}" data-cwl="${sec}:${it.id}" style="--tint:${it.tint}" aria-label="${esc(label)}${it.mail ? ', new letter' : ''}">${it.mail ? '<span class="cwl-mail">💌</span>' : ''}
    <span class="cwl-pic ${it.big ? 'big' : ''}">${it.art || '<b class="mystery-q">?</b>'}${it.corner ? `<span class="cwl-corner">${it.corner}</span>` : ''}</span>${it.badge || ''}
    <span class="cwl-name">${it.got ? esc(it.name) : '???'}</span>${it.line ? `<span class="cwl-line">${it.line}</span>` : ''}</button>`;
}
const head = (title, n, of) => `<div class="cwl-head"><b>${title}</b><span>${n}/${of}</span></div>`;
const grid = (sec, items, cls = '') => `<div class="cwl-grid ${cls}">${items.map((it) => cardHTML(sec, it)).join('')}</div>`;

function sectionHTML(s, id, items) {
  const [n, of] = countOf(items);
  if (id === 'cows') {
    const night = new Set(NIGHT_COWS.map((c) => c.id)); const day = items.filter((x) => !night.has(x.id)); const late = items.filter((x) => night.has(x.id));
    return `${head('Bookshop cows', ...countOf(day))}${grid(id, day)}${head('Night visitors', ...countOf(late))}<p class="hint">They only come by after 8 pm, when the lanterns are lit.</p>${grid(id, late)}`;
  }
  if (id === 'dress') {
    const d = ds(s); const f = friendCount(s);
    return `${head('Dress-up guests', n, of)}<p class="hint">Fluffy cows in costume. Pat or serve one to make friends, and it leaves your own cow something to wear.</p>
      <div class="cwl-goals">${GOALS.map((g) => `<span class="${d.goals[g.n] ? 'got' : ''}">${d.goals[g.n] ? '✓ ' : ''}${Math.min(f, g.n)}/${g.n} friends <b>+${g.hearts} ${ico('heart')}</b></span>`).join('')}</div>${grid(id, items)}`;
  }
  if (id === 'rare') return `${head('Rare visitors', n, of)}<p class="hint">Pat them for bonus hearts and prizes.</p>${grid(id, items)}`;
  if (id === 'flowercows') return `${head('Flower Shop customers', n, of)}<p class="hint">Put her favourite flower on display and she tips extra.</p>${grid(id, items)}`;
  if (id === 'cafe') return `${head('Café regulars', n, of)}<p class="hint">Serve a cow her favourite drink in Coffee Rush ${REGULAR_CARD_AT} times to earn her card.</p>${grid(id, items)}`;
  if (id === 'pets') return `${head('Pet gallery', n, of)}<p class="hint">Every kind of pet that found a home through your Pet Shop. Each new kind brings 5 hearts.</p>${grid(id, items)}`;
  if (id === 'flowers') {
    const b = s.garden.book || {};
    return `<p class="hint">Fill a page for 20 hearts and a Mystery seed packet, and the whole book for a special prize.${b.all ? ' <b>Book complete!</b>' : ''}</p>${BOOK_SECTIONS.map(([r, name]) => { const l = items.filter((x) => x.page === r); const [a, z] = countOf(l); return `${head(`${name}${b[r] ? ' ✓' : ''}`, a, z)}${grid(id, l, 'four')}`; }).join('')}`;
  }
  return '';
}
function statsHTML(s) {
  const star = E.starInfo(s.reviewPoints); const t = s.totals;
  const p = star.next ? pc(s.reviewPoints - star.cur.points, star.next.points - star.cur.points) : 100;
  return `<div class="cwl-sum"><b>⭐ ${star.stars} star shop</b>${bar(p)}<small>${star.next ? `${Math.ceil(star.next.points - s.reviewPoints).toLocaleString()} review points to ${star.next.stars} stars` : 'Top rating!'}</small></div>
    <div class="cwl-stats">${[['Books sold', t.sales.toLocaleString()], ['Cows served', t.cows.toLocaleString()], ['Pats given', t.pats.toLocaleString()], ['Perfect picks', t.perfect.toLocaleString()], ['Review points', Math.floor(s.reviewPoints).toLocaleString()], ['Total earned', money(t.earned)]].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
}

const tile = (attr, icon, name, line, news) => `<button class="cwl-tile" ${attr}><span class="cwl-ico">${icon}</span><b>${name}</b><small>${line}</small>${news ? `<i class="cwl-new">${news}</i>` : ''}</button>`;
export function cowlectionHTML() {
  const s = G.state; const secs = openSections(s);
  if (!secs.some((x) => x.id === section)) section = 'cows';
  const lists = Object.fromEntries(secs.filter((x) => x.items).map((x) => [x.id, x.items(s)]));
  const herd = HERD.map((id) => countOf(lists[id])); const got = herd.reduce((a, x) => a + x[0], 0); const all = herd.reduce((a, x) => a + x[1], 0);
  const al = albumCounts(s); const mail = lists.cows.filter((x) => x.mail);
  const chips = secs.map((x) => { const c = lists[x.id] && countOf(lists[x.id]); return `<button class="pill ${x.id === section ? 'on' : ''}" data-cwlsec="${x.id}" aria-pressed="${x.id === section}">${x.icon} ${x.name}${c ? ` <small>${c[0]}/${c[1]}</small>` : ''}</button>`; }).join('');
  return `<div class="cwl-top"><div class="cwl-sum"><b>${got === all ? 'You met every cow in town!' : `${got} of ${all} cows met`}</b>${bar(pc(got, all))}</div>
    <div class="cwl-tiles">${tile('data-cowbook="1"', '📔', 'Cow book', `${stampCount(s)}/${TOTAL} stamps`, newStamps(s))}${tile('data-cowfriends="1"', '💞', 'Friends', 'Invite and chat', 0)}${tile('data-album="1"', '📒', 'Stickers', `${al.stuck}/${al.total} stuck in`, al.fresh + al.rewards)}</div>
    ${mail.length ? `<button class="cwl-letters" data-cwlread="${mail[0].id}">💌 <span><b>${times(mail.length, 'friend')} wrote to you</b><small>Tap to read ${esc(mail[0].name)}'s letter</small></span><i>›</i></button>` : ''}</div>
    <div class="seed-cats cwl-secs">${chips}</div><div class="cwl-body">${section === 'stats' ? statsHTML(s) : sectionHTML(s, section, lists[section])}</div>`;
}
// After drawing: keep the picked section button in view, and start a newly picked section from its top.
export function afterCowlection(panel) {
  const row = panel.querySelector('.cwl-secs'); const on = row.querySelector('.on');
  row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2);
  const top = panel.querySelector('.cwl-top');
  // The whole page scrolls (not the panel): if the buttons are pinned, slide back to where this section begins.
  if (toTop) { toTop = false; const past = top.getBoundingClientRect().bottom + 6 - (parseFloat(getComputedStyle(row).top) || 0); if (past < 0) window.scrollBy(0, past); }
}

// ---------- one card, up close ----------
function openCard(sec, id, redraw) {
  const s = G.state; const items = SECTIONS.find((x) => x.id === sec).items(s);
  const i = items.findIndex((x) => x.id === id); const it = items[i]; if (!it) return;
  const d = it.got ? it.more() : { text: it.hint || it.line, facts: [] };
  const step = (k) => { for (let j = i + k; j >= 0 && j < items.length; j += k) if (items[j].got) return items[j].id; return null; };
  const prev = step(-1); const next = step(1);
  play('pat');
  const m = openModal(`<div class="cwl-pop ${it.got ? '' : 'unmet'}" style="--tint:${it.tint}"><div class="cwl-stage">${it.got ? it.happy() : it.art || '<b class="mystery-q">?</b>'}</div>
    <h2>${it.got ? esc(it.full) : '???'}</h2>${it.badge || ''}
    ${d.say ? `<p><i>"${d.say}"</i></p>` : ''}${d.text ? `<p>${d.text}</p>` : ''}${d.extra || ''}
    ${d.facts.length ? `<div class="cwl-facts">${d.facts.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>` : ''}
    ${d.btns ? `<div class="btns">${d.btns}</div>` : ''}
    <div class="btns cwl-nav"><button class="pill" data-cwlgo="${prev || ''}" ${prev ? '' : 'disabled'} aria-label="Previous">‹</button><button class="pill go" data-cwlclose="1">Close</button><button class="pill" data-cwlgo="${next || ''}" ${next ? '' : 'disabled'} aria-label="Next">›</button></div></div>`);
  m.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.cwlclose) closeModal();
    else if (b.dataset.cwlgo) openCard(sec, b.dataset.cwlgo, redraw);
    else if (b.dataset.cwlletters) { openLetters(b.dataset.cwlletters); redraw(); }
    else if (b.dataset.cwlpage) { openCowBook(PAGES.findIndex((x) => x.id === b.dataset.cwlpage)); redraw(); }
    else if (b.dataset.cwlinvite && invite(b.dataset.cwlinvite)) { play('yay'); closeModal(); toast(`🏡 ${esc(it.name)} is on her way over! Find her in your home.`, 3200); }
  };
}

// Taps in the panel. Returns true if the tap was for the Cowlection.
export function cowlectionClick(e, redraw) {
  const b = e.target.closest('button'); if (!b) return false; const d = b.dataset;
  if (d.cwl) { const at = d.cwl.indexOf(':'); openCard(d.cwl.slice(0, at), d.cwl.slice(at + 1), redraw); }
  else if (d.cwlsec) { section = d.cwlsec; toTop = true; redraw(); }
  else if (d.cwlread) { openLetters(d.cwlread); redraw(); }
  else if (d.cowbook) { openCowBook(); redraw(); }
  else if (d.cowfriends) openCowFriends(redraw);
  else if (d.album) openAlbum(null, redraw);
  else return false;
  return true;
}

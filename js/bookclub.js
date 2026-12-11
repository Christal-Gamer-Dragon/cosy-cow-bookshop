// Book club nights: once a few regulars know the shop, start a book club. Every Friday evening the
// club meets (the cows happily wait through the weekend, until Sunday night). Each week there is a
// club book; the regulars who come take turns reading it aloud with you, then leave hearts, grow
// friendship and bring a rare edition for the shop's rare shelf. Every rare edition makes books
// sell for 1% more, for good. Pastries from the cart make it a cosier night: more hearts and a
// chance of a second rare edition. With the Library annex built, the club meets there, with two
// more seats around the rug.
import { G, save, changed, E } from './game.js?v=202612111717';
import { COWS, BOOKS } from './data.js?v=202612111717';
import { cowSVG, bookCoverSVG } from './art.js?v=202612111717';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612111717';
import { play } from './audio.js?v=202612111717';
import { isRegular, friendClub, LEVELS } from './friends.js?v=202612111717';
import { ovensOpen } from './ovens.js?v=202612111717';

export const CLUB_COST = 25000;
export const CLUB_SHELVES = 4;     // shelves open before the club can start
export const CLUB_MET = 3;         // regulars met before the club can start
export const EDITION_BONUS = 0.01; // each rare edition: books sell 1% more
const DAY = 86400000;

// Each week's club book, and the shelf it belongs to (a cow whose favourite shelf it is loves it).
const CLUB_BOOKS = [
  ['hungry', 'picture'], ['jokes', 'silly'], ['hound', 'mystery'], ['pride', 'romance'], ['gone', 'history'],
  ['lord', 'fantasy'], ['mooby', 'sea'], ['secret', 'nature'], ['knit', 'crafts'], ['udders', 'drama'],
  ['terrifying', 'spooky'], ['tea', 'picture'], ['moostery', 'mystery'], ['beefing', 'silly'], ['gatsbeef', 'romance'],
  ['alice', 'fantasy'], ['cheese', 'sea'], ['clover', 'nature'], ['heifers', 'history'], ['milk', 'picture'],
];

// The rare editions cows bring for the rare shelf.
export const EDITIONS = [
  { id: 'lord-signed', book: 'lord', name: 'Signed first edition', what: 'Signed with a hoofprint by the author.' },
  { id: 'alice-popup', book: 'alice', name: 'Pop-up edition', what: 'The teapots really pop up.' },
  { id: 'hungry-sniff', book: 'hungry', name: 'Scratch and sniff edition', what: 'Every page smells of apples and pears.' },
  { id: 'terrifying-glow', book: 'terrifying', name: 'Glow in the dark edition', what: 'Spooky, but it makes a lovely night light.' },
  { id: 'pride-velvet', book: 'pride', name: 'Velvet cover edition', what: 'Soft pink velvet with a ribbon bookmark.' },
  { id: 'butter-grandma', book: 'butter', name: "Grandma Moo's own copy", what: 'Covered in little notes and one butter smudge.' },
  { id: 'mooby-sailor', book: 'mooby', name: "Sailor's waterproof edition", what: 'Survived three storms and a very big splash.' },
  { id: 'moon-silver', book: 'moon', name: 'Moonlight edition', what: 'Silver stars that twinkle when you tilt it.' },
  { id: 'poems-painted', book: 'poems', name: 'Hand painted edition', what: 'Each poem has a tiny painting beside it.' },
  { id: 'hound-clues', book: 'hound', name: "Detective's notebook edition", what: 'Someone pencilled in clues. Most of them are wrong.' },
  { id: 'clover-pressed', book: 'clover', name: 'Pressed flower edition', what: 'A real four leaf clover between the pages.' },
  { id: 'jokes-pocket', book: 'jokes', name: 'Tiny pocket edition', what: 'Small enough to fit in a hoof. The jokes are just as big.' },
];
export const editionCount = (s = G.state) => EDITIONS.filter((x) => s.club && s.club.rare && s.club.rare[x.id]).length;

// What each regular says while reading: [loves this kind of book, enjoys it anyway].
const LINES = {
  strawberry: ['This page has SO much pink in it. I am reading it twice.', 'I like the part with the picnic. I would bring strawberries.'],
  cocoa: ['I know who did it. It was definitely the cookie jar. Wait, keep reading.', 'I guessed the ending already. I am probably wrong. I love it.'],
  eevee: ['There is a star hiding on this page. I found it first!', 'I made a little wish for the characters. I hope it works.'],
  banana: ['Hee hee! I have to read this bit again in a funny voice.', 'This would be even sillier with a banana in it. Still very good.'],
  peach: ['Oh my heart. They finally held hooves. I need a moment.', 'Not much kissing yet, but I have hope.'],
  blueberry: ['A dragon could live in a story like this. I can feel it.', 'No dragons so far. Maybe on the next page. Maybe.'],
  matcha: ['I can almost smell the meadow. What a calm, lovely chapter.', 'I read this with my eyes closed for a moment. Very restful.'],
  katrina: ['Ooh, goosebumps. My spider friend is hiding under my ear.', 'Not spooky at all, but I like the shadows in the pictures.'],
  weewoo: ['WEE-WOO! Somebody has to rescue that character, quickly, next page!', 'Everyone is safe so far. I am keeping watch anyway.'],
  toybox: ['Squeak! My toys are listening too. They love this one.', 'I am building this story out of blocks when I get home.'],
};

const cl = (s = G.state) => s.club || (s.club = { open: false, openedAt: 0, first: false, last: '', meetings: 0, rare: {}, hearts: 0, read: {} });
export const clubOpen = (s = G.state) => !!(s.club && s.club.open);
const metRegulars = (s) => COWS.filter((c) => isRegular(c.id) && (s.cowsMet[c.id] || 0) > 0);
export const clubUnlocked = (s = G.state) => E.unlockedShelves(s).length >= CLUB_SHELVES && metRegulars(s).length >= CLUB_MET;
export const inLibrary = (s = G.state) => E.built(s, 'library');
export const seats = (s = G.state) => 4 + (inLibrary(s) ? 2 : 0);

// Club weekend: Friday, Saturday and Sunday. Its key is the date of that Friday.
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const clubDay = (now = Date.now()) => [5, 6, 0].includes(new Date(now).getDay());
function fridayKey(now = Date.now()) {
  const d = new Date(now); const wd = d.getDay();
  const back = wd === 5 ? 0 : wd === 6 ? 1 : wd === 0 ? 2 : -(5 - wd); // weekdays look ahead to this Friday
  return keyOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() - back, 12));
}
// Days until the next Friday club night (a full week once this weekend's meeting is done).
export function daysToClub(now = Date.now()) { return (5 - new Date(now).getDay() + 7) % 7 || 7; }
const hash = (str) => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return h; };
function rng(seed) { let x = hash(seed) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

export function clubBook(now = Date.now()) {
  const [id, shelf] = CLUB_BOOKS[hash(`club${fridayKey(now)}`) % CLUB_BOOKS.length];
  return { book: BOOKS.find((b) => b.id === id), shelf };
}
// The meeting is on: the very first one any time, then once per club weekend.
export const meetingOn = (s = G.state, now = Date.now()) => clubOpen(s) && (cl(s).first || (clubDay(now) && cl(s).last !== fridayKey(now)));
export const clubWants = (s = G.state) => (!clubOpen(s) && clubUnlocked(s) && s.money >= CLUB_COST) || meetingOn(s);

// Who comes this week: the regulars you have met, closer friends first, the same cows all weekend.
export function attendees(s = G.state, now = Date.now()) {
  const r = rng(`seats${fridayKey(now)}${cl(s).meetings}`);
  const pts = (id) => ((s.friends || {})[id] || { pts: 0 }).pts;
  return metRegulars(s).map((c) => ({ c, w: Math.log(2 + pts(c.id)) + r() * 2.5 })).sort((a, b) => b.w - a.w).slice(0, seats(s)).map((x) => x.c);
}
const lvlOf = (s, id) => ((s.friends || {})[id] || { lvl: 0 }).lvl;
export const pastriesIn = (s = G.state) => (ovensOpen(s) ? Object.values(s.ovens.case || {}).reduce((a, n) => a + n, 0) : 0);
function takePastries(s, n) {
  const c = s.ovens.case;
  for (const id of Object.keys(c).sort((a, b) => c[b] - c[a])) { while (n > 0 && c[id] > 0) { c[id] -= 1; n -= 1; } if (!c[id]) delete c[id]; }
}

// ---------- pictures ----------
const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
const cover = (b, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.3}" viewBox="0 0 40 52">${inner(bookCoverSVG(b))}</svg>`;
// The reading circle: a round rug, cushions, a lamp, the club book in the middle and the cows around it.
function circleSVG(s, cows, opts = {}) {
  const lib = inLibrary(s); const { book } = clubBook();
  const n = cows.length; const W = 360; const H = 200;
  const spots = cows.map((c, i) => { const t = n === 1 ? 0.5 : i / (n - 1); return { c, x: 26 + t * (W - 112), y: 62 + Math.abs(t - 0.5) * -34 + (i % 2 ? 6 : 0) }; });
  const wall = lib ? '#efe8fb' : '#fff3e2';
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" fill="${wall}"/>
    ${lib ? [40, 120, 240, 320].map((x) => `<rect x="${x - 6}" y="0" width="12" height="120" fill="#fff" ${st(1.6)}/>`).join('') : `<g>${[0, 1, 2].map((r) => `<rect x="${250}" y="${14 + r * 30}" width="94" height="26" fill="#d9a066" ${st(1.4)}/>${[0, 1, 2, 3, 4, 5, 6].map((k) => `<rect x="${254 + k * 12}" y="${17 + r * 30}" width="9" height="22" rx="1.5" fill="${['#f7a8c4', '#ffd36e', '#9fd8a8', '#a9c8f5', '#c6a8f0', '#ff9e7a', '#8fdccf'][(k + r) % 7]}" ${st(1)}/>`).join('')}`).join('')}</g>`}
    <g transform="translate(26 22)"><path d="M0 0 h20 l-4 14 h-12Z" fill="#ffe9a8" ${st(1.4)}/><path d="M10 14 V80" stroke="${O}" stroke-width="2"/><ellipse cx="10" cy="82" rx="10" ry="3" fill="#b4835a" ${st(1.2)}/><circle cx="10" cy="22" r="26" fill="#fff3b0" opacity=".35"/></g>
    <path d="M0 130 H${W}" ${st(2)}/><rect y="130" width="${W}" height="70" fill="${lib ? '#d9c8b0' : '#e3b47c'}"/>
    <ellipse cx="${W / 2}" cy="160" rx="150" ry="30" fill="#ffc9dc" ${st(2)}/><ellipse cx="${W / 2}" cy="160" rx="118" ry="21" fill="#ffe3ec" ${st(1.4)}/><ellipse cx="${W / 2}" cy="160" rx="80" ry="13" fill="#ffc9dc" ${st(1.2)}/>
    ${spots.map((p) => `<ellipse cx="${p.x + 43}" cy="${p.y + 92}" rx="30" ry="9" fill="${['#a9c8f5', '#ffd36e', '#c6a8f0', '#9fd8a8'][COWS.indexOf(p.c) % 4]}" ${st(1.6)}/>`).join('')}
    ${spots.map((p, i) => `<g class="bc-cow${opts.speak === i ? ' on' : ''}"><svg x="${p.x}" y="${p.y}" width="86" height="96" viewBox="0 0 100 112">${inner(cowSVG(p.c, opts.speak === i || opts.happy ? 'happy' : 'normal'))}</svg></g>`).join('')}
    <g transform="translate(${W / 2 - 18} 146) rotate(-74 16 20)">${cover(book, 0, 0, 32)}</g>
    ${opts.pastries ? `<g transform="translate(${W / 2 + 34} 150)"><ellipse cx="14" cy="8" rx="18" ry="6" fill="#fff" ${st(1.4)}/><circle cx="6" cy="3" r="4.5" fill="#e8a865" ${st(1)}/><circle cx="15" cy="1" r="4.5" fill="#ffb3c7" ${st(1)}/><circle cx="23" cy="4" r="4.5" fill="#6f8ff0" ${st(1)}/></g>` : ''}</svg>`;
}

// ---------- the club card ----------
function openingCard(s) {
  const ok = clubUnlocked(s); const met = metRegulars(s).length;
  const cows = COWS.filter((c) => isRegular(c.id)).slice(0, 4);
  const m = openModal(`<h2>📖 Book club nights</h2>
    <div class="kn-scene bc-scene locked">${circleSVG(s, cows, { happy: true })}</div>
    <p style="text-align:center">Your regulars want to start a <b>book club</b>! Every Friday evening they gather on a big round rug to read the club book together.</p>
    <ul class="kn-pitch"><li>📅 Club night is every Friday. Missed it? The cows wait until Sunday night.</li><li>💕 Read the week's book aloud with them for hearts and lots of friendship.</li><li>✨ Each meeting, a cow brings a rare edition for your rare shelf. Every one makes books sell 1% more, for good.</li><li>🥧 Serve pastries from the cart for an even cosier night.</li></ul>
    ${ok ? '' : `<p class="hint" style="text-align:center">🔒 The book club starts once ${CLUB_SHELVES} shelves are open and you have met ${CLUB_MET} regular cows (${met}/${CLUB_MET} so far).</p>`}
    <div class="btns">${ok ? `<button class="pill go" id="bcOpen" ${s.money < CLUB_COST ? 'disabled' : ''}>Start it for ${ico('coin')} ${money(CLUB_COST)}</button>` : ''}<button class="pill" id="bcClose">Close</button></div>`);
  m.querySelector('#bcClose').onclick = closeModal;
  const b = m.querySelector('#bcOpen');
  if (b) b.onclick = () => {
    const s2 = G.state; if (s2.money < CLUB_COST || !clubUnlocked(s2) || clubOpen(s2)) return;
    s2.money -= CLUB_COST; const c = cl(s2); c.open = true; c.openedAt = Date.now(); c.first = true;
    play('yay'); confetti(80); save(); changed('money'); changed('all');
    openClub();
    toast('📖 <b>The book club has started!</b> The cows are too excited to wait for Friday, so the first meeting is tonight.', 4200);
  };
}

export function openClub() {
  const s = G.state;
  if (!clubOpen(s)) { openingCard(s); return; }
  const c = cl(s); const on = meetingOn(s); const cows = attendees(s); const { book, shelf } = clubBook();
  const fans = cows.filter((x) => x.fav === shelf);
  const have = pastriesIn(s); const need = cows.length;
  const days = daysToClub();
  const where = inLibrary(s) ? 'in the Library annex' : 'in the reading corner';
  const when = on ? (c.first ? `Your first meeting is tonight, ${where}!` : `Club night is on! The cows are waiting ${where}.`)
    : `Next club night: ${days === 1 ? 'tomorrow' : days === 7 ? 'next Friday' : `Friday, in ${days} days`}.`;
  const m = openModal(`<h2>📖 Book club</h2>
    <div class="kn-scene bc-scene">${circleSVG(s, on ? cows : [])}</div>
    <p style="text-align:center"><b>${esc(when)}</b></p>
    <div class="bc-book">${bookCoverSVG(book)}<div class="grow"><small>${on ? "Tonight's book" : 'Next book'}</small><b>${esc(book.title)}</b><span>${esc(book.blurb)}</span>${fans.length && on ? `<em>💕 ${fans.map((x) => esc(x.name)).join(' and ')} ${fans.length === 1 ? 'loves' : 'love'} this kind of book!</em>` : ''}</div></div>
    ${on ? `<div class="bc-who">${cows.map((x) => `<span>${esc(x.name.replace(' Cow', ''))}</span>`).join('')}</div>
      ${ovensOpen(s) ? `<label class="bc-treat ${have < need ? 'off' : ''}"><input type="checkbox" id="bcTreat" ${have >= need ? 'checked' : 'disabled'}> 🥧 Serve pastries from the cart (${need} needed, ${have} in the case)</label>` : ''}
      <div class="btns"><button class="pill go" id="bcRead">Start reading</button></div>` : `<p class="hint" style="text-align:center">${s.club.meetings ? `You have held ${s.club.meetings} meeting${s.club.meetings === 1 ? '' : 's'}.` : ''} The cows bring their favourite cushions every Friday.</p>`}
    <div class="swatch-head">✨ Rare shelf <small>${editionCount(s)}/${EDITIONS.length}</small></div>
    <p class="hint">Books sell for ${Math.round(editionCount(s) * EDITION_BONUS * 100)}% more thanks to your rare editions.</p>
    <div class="bc-rare">${EDITIONS.map((x) => { const got = c.rare[x.id]; const b = BOOKS.find((y) => y.id === x.book); return `<div class="bc-ed ${got ? 'got' : ''}" title="${got ? esc(`${b.title}: ${x.name}`) : 'Not found yet'}">${got ? bookCoverSVG(b) : '<span>?</span>'}<small>${got ? esc(x.name) : '???'}</small></div>`; }).join('')}</div>
    ${inLibrary(s) ? '' : '<p class="hint" style="text-align:center">🏛️ Build the Library annex and the club moves there, with room for 2 more cows.</p>'}
    <div class="btns"><button class="pill" id="bcClose">Close</button></div>`);
  m.querySelector('#bcClose').onclick = closeModal;
  const r = m.querySelector('#bcRead');
  if (r) r.onclick = () => { const t = m.querySelector('#bcTreat'); readPage(0, { cows, treat: !!(t && t.checked && pastriesIn(G.state) >= cows.length) }); };
}

// ---------- reading together ----------
function lineFor(cow, shelf, book) {
  const L = LINES[cow.id]; if (!L) return `What a lovely page of ${book.title}.`;
  return cow.fav === shelf ? L[0] : L[1];
}
function readPage(i, run) {
  const s = G.state; if (!meetingOn(s)) { openClub(); return; }
  const { book, shelf } = clubBook();
  const who = run.cows[i];
  play('pat');
  const m = openModal(`<h2>📖 ${esc(book.title)}</h2>
    <div class="kn-scene bc-scene">${circleSVG(s, run.cows, { speak: i, pastries: run.treat })}</div>
    <div class="bc-say"><b>${esc(who.name)}</b><p>${esc(lineFor(who, shelf, book))}</p></div>
    <div class="bc-pages">${Array.from({ length: run.cows.length }, (_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="btns"><button class="pill go" id="bcNext">${i < run.cows.length - 1 ? 'Turn the page' : 'Close the book'}</button></div>`);
  m.querySelector('#bcNext').onclick = () => { if (i < run.cows.length - 1) readPage(i + 1, run); else finish(run); };
}

function finish(run) {
  const s = G.state; if (!meetingOn(s)) { openClub(); return; }
  const c = cl(s); const { book, shelf } = clubBook();
  const treat = run.treat && pastriesIn(s) >= run.cows.length;
  if (treat) takePastries(s, run.cows.length);
  let hearts = 0;
  for (const cow of run.cows) {
    hearts += Math.round((4 + 2 * lvlOf(s, cow.id)) * (treat ? 1.5 : 1));
    friendClub(cow.id, (cow.fav === shelf ? 16 : 8) + (treat ? 4 : 0));
  }
  // Rare editions: one each meeting, a second for pastries (half the time) or two best friends.
  const left = EDITIONS.filter((x) => !c.rare[x.id]);
  const bests = run.cows.filter((x) => lvlOf(s, x.id) >= LEVELS.length - 1).length;
  const r = rng(`ed${fridayKey()}${c.meetings}`);
  let n = 1 + ((treat && r() < 0.5) || bests >= 2 ? 1 : 0);
  const got = [];
  while (n-- > 0 && left.length) got.push(left.splice(Math.floor(r() * left.length), 1)[0]);
  got.forEach((x) => { c.rare[x.id] = Date.now(); });
  if (!got.length) hearts += 25; // the rare shelf is full: the cows leave extra hearts instead
  s.hearts += hearts; c.hearts = (c.hearts || 0) + hearts;
  c.meetings += 1; c.read[book.id] = (c.read[book.id] || 0) + 1;
  if (c.first) c.first = false; else c.last = fridayKey();
  if (clubDay()) c.last = fridayKey(); // the first meeting on a club weekend counts for that weekend too
  play('yay'); confetti(60); save(); changed('hearts'); changed('money');
  const bookOf = (x) => BOOKS.find((y) => y.id === x.book);
  const m = openModal(`<h2>📖 What a lovely night!</h2>
    <div class="kn-scene bc-scene">${circleSVG(s, run.cows, { happy: true, pastries: treat })}</div>
    <p style="text-align:center">You finished <b>${esc(book.title)}</b> together. The cows left you <b>+${hearts} ${ico('heart')}</b>${treat ? ' and loved the pastries' : ''}.</p>
    ${got.length ? `<div class="swatch-head">✨ A rare edition for the rare shelf${got.length > 1 ? ' (two tonight!)' : ''}</div>${got.map((x) => `<div class="bc-book bc-new">${bookCoverSVG(bookOf(x))}<div class="grow"><small>${esc(x.name)}</small><b>${esc(bookOf(x).title)}</b><span>${esc(x.what)}</span></div></div>`).join('')}
      <p class="hint" style="text-align:center">Books now sell for ${Math.round(editionCount(s) * EDITION_BONUS * 100)}% more.</p>` : '<p class="hint" style="text-align:center">Your rare shelf is full, so the cows left extra hearts instead.</p>'}
    <p class="hint" style="text-align:center">See you next Friday!</p>
    <div class="btns"><button class="pill go" id="bcDone">Goodnight, cows</button></div>`);
  m.querySelector('#bcDone').onclick = () => { closeModal(); };
}

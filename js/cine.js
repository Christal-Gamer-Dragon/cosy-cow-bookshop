// The Starlight cinema in Mall Square: pick films the queue would like, focus the projector, make popcorn and
// drinks, decorate up to three screens, and hold a premiere with a red carpet every day.
import { G, save, changed, earn, dayKey } from './game.js?v=202612290040';
import { COWS } from './data.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { esc, money, ico, toast, confetti, burstAt, openModal, closeModal } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { friendClub, isRegular } from './friends.js?v=202612290040';
import { bs, lvlOf, bldRate, bldStarPay } from './bay.js?v=202612290040';
import { openBayGame, playsLeft } from './baygames.js?v=202612290040';
import { O, st, svg, word, plaque, rnd, pick, shuffle, clamp, plural, makeShell, drag, frames, hold, levelInfo, levelBar, tab, fitView } from './simshell.js?v=202612290040';
import { GENRES, FILMS, filmOf, SCREENS, FLAVOURS, DRINKS, SNACK_EVERY, SNACK_MAX, SNACK_PAID, PARTS, STYLES, styleOf, GOWNS, HEADS, EXTRAS, GUESTS, TEAM, MAX_LEVEL, xpFor, LEVEL_HEARTS } from './cinedata.js?v=202612290040';
import { filmArt, filmPic, posterPic, genreArt, genreSVG, popcorn, popcornSVG, cup, drinkSVG, machine, puff, star, wallArt, curtainArt, lightArt, seatArt, gown, headwear, extra, trophy, trophySVG, clapper, curtainIcon } from './cineart.js?v=202612290040';

const MIN = 60000; const sh = makeShell('cnw');
const cowOf = (id) => COWS.find((c) => c.id === id) || COWS[0];
const inner = (c, mood = 'happy') => cowSVG(c, mood).replace(/^<svg[^>]*>|<\/svg>\s*$/g, '');
const cowAt = (c, x, y, w, more = '', mood = 'happy') => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.12}" viewBox="0 0 100 112" overflow="visible">${inner(c, mood)}${more}</svg>`;
const bubble = (x, y, art, c = '#fff', w = 13) => `<g class="hsp-bub"><path d="M${x - w} ${y - 27} h${w * 2} q7 0 7 7 v12 q0 7 -7 7 h${-(w - 3)} l-3 6 l-3 -6 h${-(w - 3)} q-7 0 -7 -7 v-12 q0 -7 7 -7Z" fill="${c}" ${st(1.6)}/>${art}</g>`;
const small = (art, x, y, w, vb = '0 0 48 48') => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="${vb}">${art}</svg>`;

// ---------- state: s.bay.cine ----------
export function cn(s = G.state) {
  const b = bs(s); const a = b.cine || (b.cine = {}); const now = Date.now();
  a.xp = a.xp || 0; a.films = a.films || {}; a.shown = a.shown || {}; a.staff = a.staff || {}; a.own = a.own || {}; a.orders = a.orders || []; a.till = a.till || 0; a.shows = a.shows || 0; a.prem = a.prem || {}; a.snacks = a.snacks || 0;
  for (const f of FILMS) if (!f.cost) a.films[f.id] = a.films[f.id] || 1;
  if (!a.screens) a.screens = [newScreen()];
  if (!a.crowd) a.crowd = newCrowd(); a.orderAt = a.orderAt || now;
  if (!a.day || a.day.key !== dayKey()) a.day = { key: dayKey(), snacks: 0, prem: 0, seen: {}, shows: 0 };
  return a;
}
const newScreen = () => ({ curtain: 'red', seat: 'red', wall: 'cream', light: 'wall', film: null, start: 0, end: 0, full: 0, sharp: 0 });
// Three groups in the queue, each hoping for a kind of film.
function newCrowd() { const g = shuffle(Object.keys(GENRES)).slice(0, 3); const c = shuffle(COWS.filter((x) => !x.rare)); return g.map((k, i) => ({ g: k, cow: c[i].id })); }
const info = (a) => levelInfo(a.xp, xpFor, MAX_LEVEL);
// Film licences are half price when you have the poster from Find your seat.
const hasPoster = (s, id) => !!(((s.bay || {}).games || {}).films || {})[id];
const filmCost = (s, f) => (hasPoster(s, f.id) ? f.cost / 2 : f.cost);
const decorOwned = (a) => Object.keys(a.own).length;
const partOwned = (a, part, id) => !styleOf(part, id)[3] || !!a.own[`${part}:${id}`];
// How full the house gets: the crowd's wishes, how often it was shown today, how sharp the picture is.
export function seatsFor(a, f, sharp = 0) { const likes = a.crowd.filter((c) => f.g.includes(c.g)).length; return clamp(40 + likes * 25 + (sharp ? 10 : 0) - Math.min(20, (a.day.seen[f.id] || 0) * 5), 25, 100); }
const showPay = (s, a, f, full) => bldRate(s, 'cinema') * 0.45 * f.mins * (full / 100) * (1 + decorOwned(a) * 0.02) * (a.staff.dot ? 1.25 : 1);

export function tickCine(s = G.state, now = Date.now()) {
  if (!lvlOf(s, 'cinema')) return; const a = cn(s);
  for (const sc of a.screens) {
    if (!sc.film) continue; const f = filmOf(sc.film); if (!f) { sc.film = null; continue; } if (sc.start > now) { sc.start = now; sc.end = now + f.mins * MIN; }
    if (now < sc.end) continue;
    a.till += showPay(s, a, f, sc.full); a.shows++; a.day.shows++;
    if (a.staff.reel) { // Reel starts it again, for up to twelve hours, to a slightly smaller house.
      const len = f.mins * MIN; const over = now - sc.end; const full = Math.max(35, Math.min(sc.full, 70)); const n = Math.min(Math.floor((12 * 60 * MIN) / len), Math.floor(over / len)); a.till += showPay(s, a, f, full) * n; a.shows += n; a.day.shows += n; sc.full = full; sc.start = now - (over % len); sc.end = sc.start + len;
    } else { sc.film = null; sc.last = f.id; }
  }
  while (a.orders.length < SNACK_MAX && now >= a.orderAt) { a.orders.push(newOrder(a)); a.orderAt = Math.max(a.orderAt + SNACK_EVERY * MIN, now - SNACK_EVERY * MIN * SNACK_MAX); }
  if (a.orders.length >= SNACK_MAX && a.orderAt < now) a.orderAt = now + SNACK_EVERY * MIN;
}
function newOrder(a) { const busy = a.orders.map((o) => o.cow); const L = info(a).l; const fl = Object.keys(FLAVOURS).slice(0, L >= 2 ? 4 : 3); return { cow: pick(COWS.filter((c) => !c.rare && !busy.includes(c.id))).id, f: pick(fl), d: pick(Object.keys(DRINKS)), line: 0.55 + rnd(4) * 0.1 }; }
export function cineNeeds(s = G.state) { if (!lvlOf(s, 'cinema')) return 0; tickCine(s); const a = cn(s); return a.screens.filter((x) => !x.film).length + a.orders.length + (a.day.prem ? 0 : 1); }
export const snacksToday = (s = G.state) => cn(s).day.snacks;
export const filmsShown = (s = G.state) => (((s.bay || {}).cine) || {}).shown || {};
export const premieres = (s = G.state) => (((s.bay || {}).cine) || {}).prem || {};
function addXP(n) {
  const s = G.state; const a = cn(s); const was = info(a).l; a.xp += n; const l = info(a).l;
  if (l > was) { s.hearts += LEVEL_HEARTS * (l - was); changed('hearts'); confetti(60); const n2 = SCREENS.find((x) => x.lvl > was && x.lvl <= l); setTimeout(() => toast(`<b>Cinema level ${l}!</b> +${LEVEL_HEARTS * (l - was)} ${ico('heart')}${n2 ? ` You can now build <b>${n2.name.toLowerCase()}</b>.` : ''}`, 3800), 500); }
}
function pay(coins, hearts, xp) { const s = G.state; coins = Math.round(coins / 100) * 100; if (coins) earn(coins); s.hearts += hearts; addXP(xp); save(); changed('money'); changed('hearts'); sh.purse(); return coins; }

// ---------- the building ----------
const W = 360; const RH = 170; const TOP = 158;
function roomSVG(sc, i, y, now, a) {
  const f = sc.film && filmOf(sc.film); const w = 336; const sx = 88; const sw = 160; const shh = 91; const part = f ? clamp((now - sc.start) / (sc.end - sc.start), 0, 1) : 0; const heads = f ? Math.round((sc.full / 100) * 7) : 0;
  let g = `<g data-screen="${i}" role="button" tabindex="0" aria-label="${SCREENS[i].name}${f ? `, showing ${esc(f.name)}` : ', nothing on'}"><svg x="12" y="${y}" width="${w}" height="${RH - 10}" viewBox="0 0 ${w} ${RH - 10}">${wallArt(sc.wall, w, 126)}<rect y="124" width="${w}" height="40" fill="#c98f7a"/><path d="M0 124 H${w}" ${st(1.6)}/>
    <rect x="${sx - 5}" y="17" width="${sw + 10}" height="${shh + 10}" rx="6" fill="#5a4a52" ${st(2)}/><svg x="${sx}" y="22" width="${sw}" height="${shh}" viewBox="0 0 120 68" preserveAspectRatio="none">${f ? filmArt(f.id) : '<rect width="120" height="68" fill="#fdfaf5"/>'}</svg>
    <svg x="40" y="4" width="256" height="122" viewBox="0 0 256 122">${curtainArt(sc.curtain, 256, 122, f ? 1 : 0.62)}</svg>${lightArt(sc.light, w)}
    ${f ? `<path class="cnm-beam" d="M${w / 2} 172 L${sx} 22 H${sx + sw}Z" fill="#fff" opacity=".12"/>` : `<g class="hsp-bub"><rect x="108" y="50" width="120" height="30" rx="15" fill="#fff3b0" ${st(2)}/>${word(168, 70, 'Choose a film', 13.5)}</g>`}`;
  for (let k = 0; k < 7; k++) { const x = 42 + k * 42; const c = COWS[(k * 7 + i * 5 + (a.shows % 11)) % COWS.length]; if ((k * 3 + i) % 7 < heads) g += `<g class="cnm-head" style="animation-delay:-${k * 0.4}s"><path d="M${x - 15} 120 q-8 -3 -8 3 q4 5 10 1 M${x + 15} 120 q8 -3 8 3 q-4 5 -10 1" fill="${c.spot || '#c9a07f'}" ${st(1.5)}/><circle cx="${x}" cy="122" r="14" fill="${c.base || '#fffaf5'}" ${st(1.6)}/><path d="M${x} 108 q13 2 13 15 q-9 -1 -13 -15Z" fill="${c.spot || '#c9a07f'}"/><path d="M${x - 8} 110 q-4 -7 0 -8 q4 3 4 6 M${x + 8} 110 q4 -7 0 -8 q-4 3 -4 6" fill="#ffe9c0" ${st(1.3)}/></g>`; g += seatArt(sc.seat, x, 132); }
  g += `</svg><rect x="12" y="${y}" width="${w}" height="${RH - 10}" rx="12" fill="none" ${st(3)}/>${plaque(180, y - 7, SCREENS[i].name)}`;
  if (f) g += `<rect x="110" y="${y + 143}" width="140" height="12" rx="6" fill="#fff" ${st(1.6)}/><rect x="112" y="${y + 145}" width="${136 * part}" height="8" rx="4" fill="#c6a8f0"/>`;
  return g + '</g>';
}
function houseSVG(s, a, now) {
  const L = info(a).l; const next = SCREENS[a.screens.length]; const rows = a.screens.length; const hour = new Date().getHours(); const night = hour >= 19 || hour < 6; const nextY = TOP + rows * RH; const barY = nextY + (next ? 78 : 0); const carpetY = barY + 176; const H = carpetY + 150;
  let g = `<linearGradient id="cnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#3a3570' : '#cdbcf0'}"/><stop offset="1" stop-color="${night ? '#a585c9' : '#ffe3d6'}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#cnSky)"/>${[[24, 34], [60, 16], [118, 26], [250, 14], [306, 34], [340, 66], [16, 80]].map(([x, y], i) => `<g class="hsp-tw" style="animation-delay:-${i * 0.4}s">${star(x, y, 4, '#fff3b0')}</g>`).join('')}
    <path d="M96 60 L60 0 M264 60 L306 0" stroke="#fff3b0" stroke-width="16" opacity=".35" stroke-linecap="round"/><path d="M44 150 V96 H78 V72 H112 V54 H248 V72 H282 V96 H316 V150Z" fill="#ffd9b8" ${st(3)}/><path d="M60 150 V108 M94 150 V84 M266 150 V84 M300 150 V108" stroke="#f0b98e" stroke-width="5"/>
    ${star(180, 34, 25, '#ffe08a', 2.8)}${star(180, 34, 12, '#fff6d6')}<rect x="34" y="92" width="292" height="50" rx="12" fill="#a86a8f" ${st(3)}/><rect x="44" y="101" width="272" height="32" rx="6" fill="#fffdf4" ${st(1.8)}/><text x="180" y="125" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="22" fill="#a0567f" text-anchor="middle">Starlight Cinema</text>${Array.from({ length: 19 }, (_, i) => `<circle class="hsp-tw" style="animation-delay:-${(i % 3) * 0.6}s" cx="${45 + i * 15}" cy="96.5" r="2.4" fill="#ffe08a"/><circle class="hsp-tw" style="animation-delay:-${((i + 1) % 3) * 0.6}s" cx="${45 + i * 15}" cy="137.5" r="2.4" fill="#ffe08a"/>`).join('')}
    <rect x="4" y="${TOP - 14}" width="352" height="${carpetY - TOP + 14}" rx="8" fill="#fff3ea" ${st(3)}/>`;
  a.screens.forEach((sc, i) => { g += roomSVG(sc, i, TOP + i * RH, now, a); });
  if (next) g += `<g data-build="1" role="button" tabindex="0" aria-label="Build ${next.name}"><rect x="14" y="${nextY}" width="332" height="66" rx="12" fill="#f3ebfb" stroke="${O}" stroke-width="2" stroke-dasharray="7 6"/><circle cx="66" cy="${nextY + 33}" r="17" fill="#d9c8f5" ${st(2)}/><path d="M66 ${nextY + 25} v16 M58 ${nextY + 33} h16" ${st(3.2)}/>${word(196, nextY + 30, `Build ${next.name.toLowerCase()}`, 15)}${word(196, nextY + 48, L >= next.lvl ? money(next.cost) : `Opens at level ${next.lvl}`, 12.5, '#8a5aa8')}</g>`;
  // The lobby: the snack bar, the poster wall and the queue board.
  const y = barY; g += `<rect x="6" y="${y}" width="348" height="${carpetY - y - 2}" fill="#ffe2ea"/><path d="M6 ${y} H354" ${st(2.4)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${20 + i * 29} ${y + 2} V${y + 128}" stroke="#fbd0dc" stroke-width="11"/>`).join('')}<rect x="6" y="${y + 130}" width="348" height="44" fill="#b9777f"/><path d="M6 ${y + 130} H354" ${st(1.8)}/>${[40, 110, 180, 250, 320].map((x) => star(x, y + 160, 8, '#d79aa0')).join('')}${plaque(180, y + 5, 'Lobby')}
    <g data-queue="1" role="button" tabindex="0" aria-label="What the queue would like to see"><rect x="226" y="${y + 24}" width="118" height="54" rx="8" fill="#fffdf4" ${st(2.2)}/>${word(285, y + 38, 'The queue wants', 10.5)}${a.crowd.map((c, i) => small(genreArt(c.g), 236 + i * 34, y + 43, 28)).join('')}</g>
    <path d="M20 ${y + 38} L30 ${y + 20} H122 L132 ${y + 38}Z" fill="#ff9fb8" ${st(2.2)}/>${[0, 1, 2, 3].map((i) => `<path d="M${26 + i * 28} ${y + 38} a7 6 0 0 0 14 0 M${40 + i * 28} ${y + 38} a7 6 0 0 0 14 0" fill="${i % 2 ? '#fff' : '#ff9fb8'}" ${st(1.6)}/>`).join('')}<path d="M26 ${y + 40} V${y + 100} M126 ${y + 40} V${y + 100}" ${st(3)}/>${cowAt(a.staff.kernel ? { ...TEAM[1], id: 'cnm-kernel' } : cowOf('mocha'), 38, y + 48, 50)}<g data-snack="0" role="button" tabindex="0" aria-label="The snack bar"><svg x="82" y="${y + 50}" width="42" height="46" viewBox="12 10 76 88">${popcorn(1, 'butter')}</svg><rect x="16" y="${y + 94}" width="120" height="42" rx="5" fill="#fff" ${st(2.4)}/><path d="M30 ${y + 96} v38 M54 ${y + 96} v38 M78 ${y + 96} v38 M102 ${y + 96} v38 M124 ${y + 96} v38" stroke="#ff9fb8" stroke-width="9"/><rect x="12" y="${y + 90}" width="128" height="9" rx="4" fill="#e3b47c" ${st(2)}/></g>`;
  a.orders.forEach((o, i) => { const x = 146 + i * 50; g += `<g data-snack="${i}" role="button" tabindex="0" aria-label="${esc(cowOf(o.cow).name)} would like a snack"><rect x="${x}" y="${y + 80}" width="48" height="84" fill="transparent"/>${cowAt(cowOf(o.cow), x, y + 108, 47, '', 'normal')}${bubble(x + 24, y + 108, `<svg x="${x + 13}" y="${y + 82}" width="21" height="22" viewBox="12 10 76 88">${popcorn(1, o.f)}</svg>`)}</g>`; });
  // The red carpet.
  const c = carpetY; const done = a.day.prem; g += `<rect y="${c}" width="${W}" height="150" fill="#b8b3cf"/><path d="M0 ${c} H${W}" ${st(2.6)}/><g data-prem="1" role="button" tabindex="0" aria-label="The premiere"><path d="M146 ${c} H214 L262 ${c + 150} H98Z" fill="#e8606f" ${st(2.4)}/><path d="M152 ${c} L110 ${c + 150} M208 ${c} L250 ${c + 150}" stroke="#ffd98a" stroke-width="3"/>${[0, 1, 2].map((i) => { const yy = c + 18 + i * 44; const d = i * 14; return `<path d="M${128 - d} ${yy} v24 M${232 + d} ${yy} v24" ${st(5)}/><path d="M${128 - d} ${yy} v24 M${232 + d} ${yy} v24" stroke="#ffd36e" stroke-width="2.4"/><circle cx="${128 - d}" cy="${yy - 3}" r="5" fill="#ffd36e" ${st(1.6)}/><circle cx="${232 + d}" cy="${yy - 3}" r="5" fill="#ffd36e" ${st(1.6)}/>${i < 2 ? `<path d="M${128 - d} ${yy + 3} q-16 26 -14 44 M${232 + d} ${yy + 3} q16 26 14 44" fill="none" stroke="#8a4a8f" stroke-width="4"/>` : ''}`; }).join('')}
    ${cowAt(GUESTS[(+a.day.key.replace(/\D/g, '')) % GUESTS.length], 144, c + 34, 72, gown('gold') + extra('pearls') + headwear('tiara'))}${done ? `<svg x="216" y="${c + 12}" width="36" height="46" viewBox="0 0 48 62">${trophy()}</svg>` : bubble(180, c + 40, word(180, c + 30, 'Premiere!', 13, '#a0567f'), '#fff3b0', 32)}</g>${[[18, 52, 'cocoa'], [62, 82, 'daisy'], [276, 82, 'matcha'], [316, 50, 'cherry']].map(([x, yy, id]) => cowAt(cowOf(id), x - 6, c + yy - 20, 46)).join('')}`;
  return `<svg class="hsp-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

// ---------- the first page ----------
let sig = ''; let homeAt = 0;
export function openCine(leave) {
  const s = G.state; if (!lvlOf(s, 'cinema') || !sh.open(leave, () => { tickCine(); drawHouse(); })) return; tickCine(s); homeAt = 0; home(); const a = cn(s); if (!a.seen) { a.seen = 1; save(); hello(); }
}
export const closeCine = () => sh.close();
function hello() {
  const m = openModal(`<h2>Welcome to the Starlight!</h2><div class="cnm-hello">${filmPic('moo')}</div><ol class="hsp-how"><li><i>${clapper}</i><span><b>Choose the films.</b> Look at what the queue would like, and fill the seats.</span></li><li><i>${popcornSVG('butter')}</i><span><b>Make the snacks.</b> Pop the corn, add the flavour, pour the drink.</span></li><li><i>${curtainIcon}</i><span><b>Decorate the screens.</b> Curtains, seats, walls and lights.</span></li><li><i>${trophySVG()}</i><span><b>Hold a premiere every day.</b> Dress the star and catch every pose.</span></li></ol><div class="btns"><button class="pill go" id="cnGo">Roll the film!</button></div>`); m.querySelector('#cnGo').onclick = closeModal;
}
function home() {
  sig = ''; const body = sh.page('Cinema', '‹ Bay', () => sh.close(), 'home');
  body.innerHTML = '<div class="hsp-stat"><button class="hsp-lvl" id="cnLvl"></button><button class="hsp-jar" id="cnTill"></button></div><div class="hsp-house" id="cnHouse"></div><nav class="hsp-nav five" id="cnNav"></nav>';
  sh.$('#cnNav').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; play('tap'); ({ films: filmsCard, decor: () => decorPage(0), prem: premPage, team: teamCard, game: () => openBayGame('cinema') })[b.dataset.tab](); };
  sh.$('#cnLvl').onclick = () => { play('tap'); infoCard(); };
  sh.$('#cnTill').onclick = () => { const a = cn(); const n = Math.floor(a.till); if (n < 1) { toast('Tickets are paid for when a film ends.'); return; } a.till = 0; earn(n); play('coin'); burstAt(sh.$('#cnTill'), 'star', 8); save(); changed('money'); sh.purse(); sig = ''; drawHouse(); toast(`${ico('coin')} <b>${money(n)}</b> from the ticket till!`); };
  const H = sh.$('#cnHouse'); H.onscroll = () => { homeAt = H.scrollTop; };
  H.onclick = (e) => { const el = e.target.closest('[data-screen], [data-build], [data-snack], [data-queue], [data-prem]'); if (!el) return; const d = el.dataset; play('tap'); if (d.screen) screenTap(+d.screen); else if (d.build) buildCard(); else if (d.snack) snackPage(+d.snack); else if (d.queue) queueCard(); else premPage(); };
  drawHouse(); H.scrollTop = homeAt;
}
function drawHouse() {
  const H = sh.$('#cnHouse'); if (!H) return; const s = G.state; const a = cn(s); const now = Date.now(); const L = info(a);
  sh.$('#cnTill').innerHTML = `${ico('coin')}<span><b>${money(a.till)}</b><small>Ticket till</small></span>`; sh.$('#cnTill').classList.toggle('full', a.till > 0);
  const k = JSON.stringify([L, a.screens.map((x) => [x.film, x.full, x.curtain, x.seat, x.wall, x.light, x.film ? Math.floor((now - x.start) / 15000) : 0]), a.orders.map((o) => o.cow), a.crowd, a.day.prem, a.staff, playsLeft('cinema')]); if (k === sig) return; sig = k;
  const top = H.scrollTop; H.innerHTML = houseSVG(s, a, now); H.scrollTop = top; const idle = a.screens.filter((x) => !x.film).length;
  sh.$('#cnLvl').innerHTML = levelBar(L, `${plural(a.shows, 'showing')} so far`);
  sh.$('#cnNav').innerHTML = tab('films', clapper, 'Films', idle) + tab('decor', curtainIcon, 'Decorate') + tab('prem', trophySVG(), 'Premiere', a.day.prem ? 0 : 1) + tab('team', cowSVG({ ...TEAM[0], id: 'cnm-reel' }, 'happy'), 'Team') + tab('game', popcornSVG('butter'), 'Seats', playsLeft('cinema'));
}
const goHome = () => { play('tap'); save(); home(); };
function buildCard() {
  const s = G.state; const a = cn(s); const n = SCREENS[a.screens.length]; if (!n) return; const ok = info(a).l >= n.lvl;
  const m = openModal(`<h2>${n.name}</h2><p style="text-align:center">${ok ? 'Another room, with its own curtain, seats and walls to decorate. It can show a different film at the same time.' : `You can build this at <b>level ${n.lvl}</b>. Showing films, serving snacks and premieres all help you level up.`}</p><div class="btns sim-stack">${ok ? `<button class="pill go" id="cnYes" ${s.money < n.cost ? 'disabled' : ''}>Build it for ${ico('coin')} ${money(n.cost)}</button>` : ''}<button class="pill" id="cnNo">Not now</button></div>`); m.querySelector('#cnNo').onclick = closeModal;
  const b = m.querySelector('#cnYes'); if (b) b.onclick = () => { if (s.money < n.cost || SCREENS[a.screens.length] !== n) return; s.money -= n.cost; a.screens.push({ ...newScreen(), curtain: ['red', 'night', 'mint'].find((c) => partOwned(a, 'curtain', c)) }); closeModal(); play('yay'); confetti(80); pay(0, 5, 10); sig = ''; drawHouse(); toast(`<b>${n.name}</b> is ready! What will you show first?`); };
}

// ---------- choosing a film ----------
function screenTap(i) {
  const a = cn(); const sc = a.screens[i]; if (!sc.film) { choosePage(i); return; } const f = filmOf(sc.film); const mins = Math.max(1, Math.ceil((sc.end - Date.now()) / MIN));
  const m = openModal(`<h2>${esc(f.name)}</h2><div class="cnm-hello">${filmPic(f.id)}</div><p style="text-align:center">${esc(f.line)}</p><p style="text-align:center"><b>${sc.full}% full.</b> It ends in about ${plural(mins, 'minute')}${a.staff.reel ? ', and then Reel starts it again' : ''}.</p><div class="btns"><button class="pill go" id="cnOk">Shh, let's watch</button>${a.staff.reel ? '<button class="pill" id="cnSwap">Pick another film</button>' : ''}<button class="pill" id="cnDeco">Decorate this screen</button></div>`);
  m.querySelector('#cnOk').onclick = closeModal; m.querySelector('#cnDeco').onclick = () => { closeModal(); decorPage(i); }; const w = m.querySelector('#cnSwap'); if (w) w.onclick = () => { closeModal(); choosePage(i); };
}
const crowdRow = (a) => `<div class="cnm-crowd">${a.crowd.map((c) => `<div><div class="hsp-face">${cowSVG(cowOf(c.cow), 'normal')}</div><i>${genreSVG(c.g)}</i><small>${GENRES[c.g].name}</small></div>`).join('')}</div>`;
function queueCard() { const a = cn(); const m = openModal(`<h2>The queue would like…</h2>${crowdRow(a)}<p style="text-align:center">Each film is two kinds at once. Pick one that suits as many of them as you can. A film they have seen today sells a few less seats.</p><div class="btns"><button class="pill" id="cnNo">Got it</button></div>`); m.querySelector('#cnNo').onclick = closeModal; }
function choosePage(i) {
  const s = G.state; const a = cn(s); const body = sh.page('Pick a film', '‹ Cinema', goHome); const mine = FILMS.filter((f) => a.films[f.id]);
  body.innerHTML = `<p class="hsp-ask">The queue would like…</p>${crowdRow(a)}<div class="cnm-list">${mine.map((f) => `<button data-f="${f.id}">${filmPic(f.id)}<b>${esc(f.name)}</b><span class="cnm-tags">${f.g.map(genreSVG).join('')}<em>${f.mins} min</em></span>${a.shown[f.id] ? '' : '<u>New!</u>'}</button>`).join('')}</div><button class="pill" id="cnMore">Get more films</button>`;
  body.querySelector('#cnMore').onclick = () => { play('tap'); filmsCard(() => choosePage(i)); }; body.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { play('tap'); focusPage(i, b.dataset.f); }; });
}
// Turn the lens until the picture is sharp, then roll.
function focusPage(i, id) {
  const s = G.state; const a = cn(s); const sc = a.screens[i]; const f = filmOf(id); const body = sh.page('Focus the picture', '‹ Films', () => choosePage(i)); body.classList.add('fit'); const goal = 0.2 + Math.random() * 0.6; let v = goal > 0.5 ? 0 : 1; let done = false;
  body.innerHTML = `<p class="hsp-ask">Slide the lens until the film is nice and sharp.</p><div class="hsp-stage cnm-focus"><div class="cnm-blur">${svg(filmArt(id), '0 0 120 68')}</div><svg class="cnm-frame" viewBox="0 0 340 200" preserveAspectRatio="none">${curtainArt(sc.curtain, 340, 200, 1)}</svg><div class="cnm-chairs">${[0, 1, 2, 3, 4].map(() => svg(seatArt(sc.seat, 20, 8), '0 0 40 36')).join('')}</div></div><div class="hsp-panel"><div class="cnm-lens" id="cnLens"><i></i></div><button class="pill go hsp-big" id="cnRoll">Roll the film!</button></div>`;
  const lens = body.querySelector('#cnLens'); const blur = body.querySelector('.cnm-blur'); const set = (n) => { v = clamp(n, 0, 1); lens.firstChild.style.left = `${v * 100}%`; blur.style.filter = `blur(${Math.max(0, Math.abs(v - goal) * 26 - 0.5).toFixed(1)}px)`; }; set(v);
  const at = (e) => { const r = lens.getBoundingClientRect(); set((e.clientX - r.left) / r.width); }; lens.onpointerdown = (e) => { if (done) return; try { lens.setPointerCapture(e.pointerId); } catch { /* fine without */ } at(e); lens.onpointermove = at; }; lens.onpointerup = lens.onpointercancel = () => { lens.onpointermove = null; };
  body.querySelector('#cnRoll').onclick = () => {
    if (done) return; done = true; tickCine(s); const sharp = Math.abs(v - goal) < 0.045; const now = Date.now(); const full = seatsFor(a, f, sharp); const first = !a.shown[id]; const likes = a.crowd.filter((c) => f.g.includes(c.g));
    Object.assign(sc, { film: id, start: now, end: now + f.mins * MIN, full }); a.shown[id] = (a.shown[id] || 0) + 1; a.day.seen[id] = (a.day.seen[id] || 0) + 1; for (const c of likes) if (isRegular(c.cow)) friendClub(c.cow, 3); a.crowd = newCrowd(); pay(0, (first ? 4 : 0) + (likes.length ? 1 : 0), (first ? 8 : 3) + likes.length * 3); set(goal); play('yay'); burstAt(blur, 'star', 12);
    body.querySelector('.hsp-ask').innerHTML = `<b>${full}% of the seats are taken!</b> ${likes.length > 1 ? 'Just what the queue wanted.' : likes.length ? 'Someone in the queue is very happy.' : 'They wanted something else, but they came anyway.'}${sharp ? ' And so sharp!' : ''}`;
    body.querySelector('.hsp-panel').innerHTML = `<p class="hsp-small">${esc(f.name)} runs for ${f.mins} minutes, and brings in about ${ico('coin')} <b>${money(showPay(s, a, f, full))}</b>.${first ? ` First showing: +4 ${ico('heart')}` : ''}</p><button class="pill go hsp-big" id="cnBack">Lights down!</button>`; body.querySelector('#cnBack').onclick = goHome;
  };
}
function filmsCard(back) {
  const s = G.state; const a = cn(s); const then = typeof back === 'function' ? back : null;
  const m = openModal(`<h2>Film library</h2><p style="text-align:center">${FILMS.filter((f) => a.films[f.id]).length} of ${FILMS.length} films. A poster from Find your seat halves the price.</p><div class="cnm-list">${FILMS.map((f) => `<div class="${a.films[f.id] ? '' : 'un'}">${filmPic(f.id)}<b>${esc(f.name)}</b><span class="cnm-tags">${f.g.map(genreSVG).join('')}<em>${f.mins} min</em></span>${a.films[f.id] ? `<small>${a.shown[f.id] ? `Shown ${plural(a.shown[f.id], 'time')}` : 'Not shown yet'}</small>` : `<button class="buy" data-buy="${f.id}" ${s.money < filmCost(s, f) ? 'disabled' : ''}>${ico('coin')} ${money(filmCost(s, f))}</button>`}</div>`).join('')}</div><div class="btns"><button class="pill" id="cnNo">Close</button></div>`);
  m.querySelector('#cnNo').onclick = () => { closeModal(); if (then) then(); };
  m.querySelectorAll('[data-buy]').forEach((b) => { b.onclick = () => { const f = filmOf(b.dataset.buy); const cost = filmCost(s, f); if (a.films[f.id] || s.money < cost) return; s.money -= cost; a.films[f.id] = Date.now(); play('yay'); pay(0, 3, 5); const at = m.querySelector('.modal') ? m.querySelector('.modal').scrollTop : 0; filmsCard(then); const box = document.querySelector('.modal-wrap:not(.hidden) .modal'); if (box) box.scrollTop = at; toast(`The reel for <b>${esc(f.name)}</b> is here!`); }; });
}

// ---------- the snack bar: pop, flavour, pour ----------
function snackPage(i) {
  const s = G.state; const a = cn(s); const o = a.orders[i]; if (!o) { const mins = Math.max(1, Math.ceil((a.orderAt - Date.now()) / MIN)); toast(`No one is waiting. The next hungry cow comes in about ${plural(mins, 'minute')}.`); return; }
  const cow = cowOf(o.cow); const paid = a.day.snacks < SNACK_PAID; const marks = []; const NAMES = ['Pop', 'Flavour', 'Drink'];
  const frame = (at, ask) => { const body = sh.page('Snack bar', '‹ Cinema', goHome); body.classList.add('fit'); body.innerHTML = `<div class="hsp-steps">${NAMES.map((n, k) => `<span class="${k < at ? 'done' : k === at ? 'on' : ''}">${k < at ? '✓' : n}</span>`).join('')}</div><div class="cnm-ticket"><div class="hsp-face">${cowSVG(cow, 'normal')}</div><span>${popcornSVG(o.f)}${esc(FLAVOURS[o.f].name)}</span><span>${drinkSVG(o.d)}${esc(DRINKS[o.d].name)}</span></div><p class="hsp-ask">${ask}</p><div class="hsp-stage aq-stage" id="cnStage"></div><div class="hsp-panel" id="cnPanel"></div>`; return body; };
  pop();
  function pop() {
    const body = frame(0, 'Hold the button to heat the corn. Let go while the bar is green!'); const stage = body.querySelector('#cnStage'); stage.innerHTML = `<svg class="aq-big" viewBox="0 0 340 232" preserveAspectRatio="xMidYMid slice"><rect y="-400" width="340" height="1100" fill="#ffe2ea"/><rect y="222" width="340" height="500" fill="#e3b47c"/><path d="M0 222 H340" ${st(3)}/>${machine('<g id="cnPop"></g>')}</svg>`; fitView(stage.firstChild, 232); const layer = stage.querySelector('#cnPop');
    body.querySelector('#cnPanel').innerHTML = '<div class="spa-temp"><span>Cold</span><div class="aq-temp"><b></b><i id="cnDot"></i></div><span>Toasty</span></div><button class="pill go hsp-big" id="cnHold">Hold to pop</button>'; let heat = 0; let on = false; let over = false; let n = 0; let acc = 0; const btn = body.querySelector('#cnHold'); const fly = [];
    const finish = (g) => { over = true; marks.push(g); play('chime'); burstAt(stage, g ? 'heart' : 'star', 6); toast(g ? 'Perfectly fluffy!' : 'A little crunchy, but still yummy.', 1300); setTimeout(() => { if (stage.isConnected) flavour(); }, 1100); };
    hold(btn, () => { on = true; }, () => { on = false; if (over) return; if (heat > 0.6 && heat < 0.86) finish(1); else if (heat >= 0.86) finish(a.staff.kernel ? 1 : 0); });
    frames(stage, (dt) => {
      if (!over) heat = clamp(heat + (on ? 0.27 : -0.1) * dt, 0, 1); const d = body.querySelector('#cnDot'); if (d) d.style.left = `${heat * 100}%`; btn.classList.toggle('inzone', heat > 0.6 && heat < 0.86);
      if (on && heat > 0.22 && n < 46) { acc += dt * (4 + heat * 14); while (acc > 1 && n < 46) { acc--; const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.innerHTML = puff(0, 0, '#fff8e2', n); layer.appendChild(el); fly.push({ el, x: 150 + Math.random() * 40, y: 52, vx: (Math.random() - 0.5) * 130, vy: -60 - Math.random() * 50, fl: 163 - Math.floor(n / 15) * 9 - Math.random() * 5 }); n++; if (n % 3 === 0) play('tap'); } }
      for (const p of fly) { if (p.on) continue; p.vy += 260 * dt; p.x = clamp(p.x + p.vx * dt, 82, 258); p.y += p.vy * dt; if (p.y > p.fl) { p.y = p.fl; p.on = 1; } p.el.setAttribute('transform', `translate(${p.x} ${p.y}) scale(1.5)`); }
      if (on && heat >= 1 && !over) { on = false; finish(a.staff.kernel ? 1 : 0); } return true;
    });
  }
  function flavour() {
    const body = frame(1, `Add the ${FLAVOURS[o.f].name.toLowerCase()}, then shake the box!`); let got = ''; let slip = 0; let shakes = 0; const stage = body.querySelector('#cnStage'); const draw = () => { stage.innerHTML = `<svg class="cnm-box" viewBox="0 0 100 100">${popcorn(1, shakes > 4 ? got : '')}${got && shakes <= 4 ? `<g opacity="${0.25 + shakes * 0.15}">${popcorn(1, got, 'top')}</g>` : ''}</svg>`; }; draw(); stage.classList.add('cnm-snackbg');
    body.querySelector('#cnPanel').innerHTML = `<div class="hsp-picks four">${Object.keys(FLAVOURS).map((k) => `<button data-k="${k}"><svg viewBox="0 0 48 48"><path d="M12 18 H36 L39 42 Q24 46 9 42Z" fill="${k === 'rainbow' ? '#c6a8f0' : FLAVOURS[k].c}" ${st(2.4)}/><path d="M13 18 Q14 7 24 7 Q34 7 35 18Z" fill="#e8edf5" ${st(2.4)}/><circle cx="20" cy="13" r="1.3" fill="${O}"/><circle cx="24" cy="12" r="1.3" fill="${O}"/><circle cx="28" cy="13" r="1.3" fill="${O}"/>${star(24, 31, 7, '#fff', 1.3)}</svg><b>${FLAVOURS[k].name}</b></button>`).join('')}</div><button class="pill go hsp-big" id="cnShake" disabled>Shake!</button>`;
    const sb = body.querySelector('#cnShake'); body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { if (got) return; if (b.dataset.k !== o.f) { slip++; b.classList.add('no'); play('tap'); toast('Check the order at the top!', 1200); return; } got = o.f; b.classList.add('yes'); play('pop'); sb.disabled = false; draw(); }; });
    sb.onclick = () => { if (!got || shakes > 4) return; shakes++; play('pop'); draw(); const el = stage.firstChild; el.style.animation = 'none'; void el.getBoundingClientRect(); el.style.animation = 'cnmShake .3s'; sb.textContent = shakes > 4 ? 'Done!' : `Shake! ${5 - shakes}`; if (shakes > 4) { marks.push(slip ? 0 : 1); play('chime'); burstAt(stage, 'star', 8); setTimeout(() => { if (stage.isConnected) pour(); }, 900); } };
  }
  function pour() {
    const body = frame(2, `Pick the ${DRINKS[o.d].name.toLowerCase()}, then hold to fill the cup up to the pink line.`); let got = ''; let slip = 0; let fill = 0; let on = false; let over = false; const stage = body.querySelector('#cnStage'); stage.classList.add('cnm-snackbg'); const draw = () => { stage.innerHTML = `<svg class="cnm-box" viewBox="0 0 100 100"><path d="M34 -40 H66 V8 H34Z" fill="#d7dbe6" ${st(2.6)}/><path d="M42 8 h16 v6 h-16Z" fill="#8d8499" ${st(2)}/>${on ? `<path d="M50 14 V${88 - 58 * fill}" stroke="${DRINKS[o.d].c}" stroke-width="7"/>` : ''}${cup(o.d, fill, o.line)}</svg>`; }; draw();
    const pick2 = () => { body.querySelector('#cnPanel').innerHTML = '<button class="pill go hsp-big" id="cnPour">Hold to pour</button>'; hold(body.querySelector('#cnPour'), () => { on = true; }, () => { on = false; draw(); if (!over && fill > 0.15) end(); }); };
    body.querySelector('#cnPanel').innerHTML = `<div class="hsp-picks four">${Object.keys(DRINKS).map((k) => `<button data-k="${k}">${drinkSVG(k)}<b>${DRINKS[k].name}</b></button>`).join('')}</div>`; body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { if (got) return; if (b.dataset.k !== o.d) { slip++; b.classList.add('no'); play('tap'); toast('Check the order at the top!', 1200); return; } got = o.d; b.classList.add('yes'); play('pop'); setTimeout(() => { if (stage.isConnected) pick2(); }, 300); }; });
    frames(body, (dt) => { if (on && !over) { fill = Math.min(1, fill + 0.36 * dt); draw(); if (fill >= 1) { on = false; end(); } } return !over; });
    function end() { over = true; marks.push(!slip && Math.abs(fill - o.line) < 0.07 ? 1 : 0); setTimeout(() => { if (stage.isConnected) serve(); }, 500); }
  }
  function serve() {
    const good = marks.reduce((n, x) => n + x, 0); a.orders.splice(a.orders.indexOf(o), 1); a.snacks++; let c = 0; let h = 0; if (paid) { a.day.snacks++; h = 1 + (good === 3 ? 1 : 0); c = pay(bldStarPay(s, 'cinema') * (0.6 + good * 0.3) * (a.staff.kernel ? 1.25 : 1), h, 4 + good * 2); } if (isRegular(o.cow)) friendClub(o.cow, 2 + good); save();
    const body = sh.page('Enjoy the film!', '‹ Cinema', goHome); body.innerHTML = `<div class="hsp-stage res cnm-serve"><div class="hsp-cowbig">${cowSVG(cow, 'happy')}</div><div class="cnm-tray">${popcornSVG(o.f)}${drinkSVG(o.d)}</div></div><div class="cnm-marks">${NAMES.map((n, k) => `<span class="${marks[k] ? 'on' : ''}">${svg(star(24, 25, 20, marks[k] ? '#ffd36e' : '#f0e6de', 2))}${n}</span>`).join('')}</div><p class="hsp-ask"><b>${esc(cow.name)}:</b> "${good === 3 ? 'Oh, this is the best popcorn I have ever had!' : good ? 'Yum! Thank you so much.' : 'It is a bit wonky, and I love it.'}"</p>${paid ? `<div class="van-haul"><span>${ico('coin')} <b>+${money(c)}</b></span><span>${ico('heart')} <b>+${h}</b></span></div>` : `<p class="hsp-small">You have earned all of today's snack money. This one was just for kindness.</p>`}<div class="hsp-btns">${a.orders.length ? '<button class="pill go" id="cnNext">Next, please!</button>' : ''}<button class="pill" id="cnHome">Cinema</button></div>`;
    play('yay'); if (good === 3) confetti(40); body.querySelector('#cnHome').onclick = goHome; const nx = body.querySelector('#cnNext'); if (nx) nx.onclick = () => { play('tap'); snackPage(0); };
  }
}

// ---------- decorating ----------
function decorPage(i, part = 'curtain') {
  const s = G.state; const a = cn(s); const sc = a.screens[i]; const body = sh.page('Decorate', '‹ Cinema', goHome); const now = Date.now();
  const thumb = (id) => ({ curtain: `<svg viewBox="0 0 80 56">${curtainArt(id, 80, 56)}</svg>`, seat: `<svg viewBox="0 0 80 56">${seatArt(id, 40, 14, 1.4)}</svg>`, wall: `<svg viewBox="0 0 80 56">${wallArt(id, 80, 56)}</svg>`, light: `<svg viewBox="0 0 80 56"><rect width="80" height="56" fill="#6b5f9c"/><g transform="translate(0 8)">${lightArt(id, 80)}</g></svg>` })[part];
  body.innerHTML = `${a.screens.length > 1 ? `<div class="cnm-tabs">${a.screens.map((_, k) => `<button data-s="${k}" class="${k === i ? 'on' : ''}">${SCREENS[k].name}</button>`).join('')}</div>` : ''}<div class="hsp-stage cnm-room"><svg viewBox="8 -10 344 176">${roomSVG({ ...sc, film: sc.film || 'moo', start: sc.film ? sc.start : now, end: sc.film ? sc.end : now + MIN, full: 80 }, i, 0, now, a)}</svg></div><div class="cnm-tabs">${Object.keys(PARTS).map((p) => `<button data-p="${p}" class="${p === part ? 'on' : ''}">${PARTS[p]}</button>`).join('')}</div><div class="hsp-picks">${STYLES[part].map(([id, name, , cost]) => { const own = partOwned(a, part, id); return `<button data-id="${id}" class="${sc[part] === id ? 'yes' : ''}" ${!own && s.money < cost ? 'disabled' : ''}>${thumb(id)}<b>${name}</b><em>${sc[part] === id ? 'Up now' : own ? 'Yours' : money(cost)}</em></button>`; }).join('')}</div><p class="hsp-small">Every style you own makes each showing earn 2% more: +${decorOwned(a) * 2}% so far.</p>`;
  body.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { play('tap'); decorPage(+b.dataset.s, part); }; }); body.querySelectorAll('[data-p]').forEach((b) => { b.onclick = () => { play('tap'); decorPage(i, b.dataset.p); }; });
  body.querySelectorAll('[data-id]').forEach((b) => { b.onclick = () => { const x = styleOf(part, b.dataset.id); if (!partOwned(a, part, x[0])) { if (s.money < x[3]) return; s.money -= x[3]; a.own[`${part}:${x[0]}`] = 1; play('yay'); pay(0, 1, 5); } else play('pop'); sc[part] = x[0]; save(); decorPage(i, part); }; });
}

// ---------- the premiere ----------
function premPage() {
  const s = G.state; const a = cn(s); const body = sh.page('The premiere', '‹ Cinema', goHome); const mine = FILMS.filter((f) => a.films[f.id]); const fresh = mine.filter((f) => !a.prem[f.id]);
  body.innerHTML = `<div class="cnm-shelf">${FILMS.filter((f) => a.prem[f.id]).map((f) => `<div>${posterPic(f.id)}<i>${trophySVG()}</i></div>`).join('') || `<div class="cnm-none">${trophySVG()}<span>Your Golden Moos will stand here.</span></div>`}</div><p class="hsp-ask">${a.day.prem ? 'Today\'s premiere was wonderful. You can play again just for fun, or come back tomorrow for the next one.' : 'Which film gets the red carpet today?'} ${Object.keys(a.prem).length} of ${FILMS.length} films have had their big night.</p><div class="cnm-list">${[...fresh, ...mine.filter((f) => a.prem[f.id])].map((f) => `<button data-f="${f.id}">${filmPic(f.id)}<b>${esc(f.name)}</b>${a.prem[f.id] ? '<small>Has its Golden Moo</small>' : '<small>First premiere</small>'}</button>`).join('')}</div>`;
  body.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { play('tap'); dressPage(b.dataset.f); }; });
}
const GOWN_SAY = { rose: 'pink and shiny, like a rose', midnight: 'dark blue, like the sky at bedtime', gold: 'so golden that they need sunglasses', mint: 'cool and green, like mint ice cream', white: 'as white as a fluffy cloud' };
const HEAD_SAY = { tiara: 'something a princess would wear on my head', flowers: 'flowers in my hair', bow: 'a great big bow on top', beret: 'a hat, like a painter' };
const EXTRA_SAY = { boa: 'something feathery', pearls: 'little white beads from the sea', bowtie: 'a very smart tie', star: 'one small star' };
function dressPage(id) {
  const g = pick(GUESTS); const want = { gown: pick(Object.keys(GOWNS)), head: pick(Object.keys(HEADS)), extra: pick(Object.keys(EXTRAS)) }; const on = {}; const body = sh.page(g.name, '‹ Premiere', premPage); body.classList.add('fit');
  body.innerHTML = `<div class="cnm-say">"I would like to wear a gown that is <b>${GOWN_SAY[want.gown]}</b>, with <b>${HEAD_SAY[want.head]}</b>, and <b>${EXTRA_SAY[want.extra]}</b>."</div><div class="hsp-stage cnm-dress"><div id="cnStar"></div></div><div class="cnm-ward" id="cnWard"></div><button class="pill go hsp-big" id="cnReady" disabled>Ready for the red carpet!</button>`;
  const wear = () => (on.gown ? gown(on.gown) : '') + (on.extra ? extra(on.extra) : '') + (on.head ? headwear(on.head) : ''); const draw = () => { body.querySelector('#cnStar').innerHTML = cowSVG(g, 'happy').replace(/<\/svg>\s*$/, `${wear()}</svg>`); body.querySelector('#cnReady').disabled = !(on.gown && on.head && on.extra); body.querySelectorAll('[data-w]').forEach((b) => b.classList.toggle('yes', on[b.dataset.w] === b.dataset.k)); };
  const row = (w, l, vb, art) => `<div>${l.map((k) => `<button data-w="${w}" data-k="${k}" aria-label="${w === 'gown' ? GOWNS[k][0] : w === 'head' ? HEADS[k] : EXTRAS[k]}"><svg viewBox="${vb}">${art(k)}</svg></button>`).join('')}</div>`;
  body.querySelector('#cnWard').innerHTML = row('gown', Object.keys(GOWNS), '16 76 68 42', gown) + row('head', Object.keys(HEADS), '20 -2 60 36', headwear) + row('extra', Object.keys(EXTRAS), '20 70 62 34', extra);
  body.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { on[b.dataset.w] = b.dataset.k; play('pop'); draw(); }; }); draw();
  body.querySelector('#cnReady').onclick = () => { const right = ['gown', 'head', 'extra'].filter((k) => on[k] === want[k]).length; play('chime'); carpetPage(id, g, wear(), right); };
}
// The walk: when the star stops and strikes a pose, press the shutter.
function carpetPage(id, g, wear, right) {
  const body = sh.page('Red carpet', '‹ Premiere', premPage); body.classList.add('fit'); const N = 6; let n = 0; let got = 0; let posing = false; let took = false; const fans = shuffle(COWS.filter((c) => !c.rare)).slice(0, 4);
  body.innerHTML = `<p class="hsp-ask">Press the camera every time ${esc(g.name.split(' ')[0])} stops to pose!</p><div class="hsp-stage aq-stage" id="cnStage"><svg class="aq-big" viewBox="0 0 340 300" preserveAspectRatio="xMidYMid slice"><rect y="-400" width="340" height="1100" fill="#4b4486"/>${[[30, 20], [90, 44], [150, 14], [230, 36], [300, 18], [60, -40], [200, -60], [310, -50], [120, -100]].map(([x, y], i) => `<g class="hsp-tw" style="animation-delay:-${i * 0.3}s">${star(x, y, 4)}</g>`).join('')}<path d="M20 -400 L120 230 M320 -400 L220 230" stroke="#fff3b0" stroke-width="40" opacity=".14"/><rect y="196" width="340" height="500" fill="#b8b3cf"/><path d="M0 196 H340" ${st(3)}/><path d="M-10 216 H350 V292 H-10Z" fill="#e8606f" ${st(3)}/><path d="M-10 223 H350 M-10 285 H350" stroke="#ffd98a" stroke-width="3"/><g id="cnFans">${fans.map((c, i) => cowAt(c, 12 + i * 84, 142, 58)).join('')}</g><path d="M0 206 Q42 220 85 206 T170 206 T255 206 T340 206" fill="none" stroke="#8a4a8f" stroke-width="5"/>${[0, 85, 170, 255, 340].map((x) => `<path d="M${x} 200 v26" ${st(6)}/><path d="M${x} 200 v26" stroke="#ffd36e" stroke-width="3"/><circle cx="${x}" cy="196" r="6" fill="#ffd36e" ${st(2)}/>`).join('')}<g id="cnStar"></g><rect id="cnFlash" y="-400" width="340" height="1100" fill="#fff" opacity="0"/></svg></div><div class="hsp-panel"><div class="cnm-album">${Array.from({ length: N }, () => '<i></i>').join('')}</div><button class="pill go hsp-big" id="cnSnap">Snap!</button></div>`;
  const q = (x) => body.querySelector(x); const S = q('.aq-big'); fitView(S, 300, 0.75); const starG = q('#cnStar'); const art = `<svg x="-56" y="-118" width="112" height="126" viewBox="0 0 100 112" overflow="visible">${inner(g)}${wear}</svg>`; starG.innerHTML = art; let x = -60; let t = 0; let stop = 40 + rnd(50); let wait = 0; let dir = 1; let over = false;
  frames(starG, (dt) => {
    if (over) return false; t += dt;
    if (posing) { wait -= dt; starG.setAttribute('transform', `translate(${x} 262) scale(${dir * 1.08} 1.08) rotate(-4)`); if (wait <= 0) { posing = false; q('#cnSnap').classList.remove('inzone'); starG.querySelector('.cnm-pose')?.remove(); if (!took) mark(false); if (n >= N) { over = true; setTimeout(end, 700); return false; } const room = dir > 0 ? 300 - x : x - 40; if (room < 60) dir = -dir; const far = dir > 0 ? 300 - x : x - 40; stop = x + dir * (45 + Math.random() * Math.max(1, far - 45)); } } else { x += dir * (92 + n * 10) * dt; starG.setAttribute('transform', `translate(${x} ${262 - Math.abs(Math.sin(t * 9)) * 5}) scale(${dir} 1) rotate(${Math.sin(t * 9) * 3})`); if ((dir > 0 && x >= stop) || (dir < 0 && x <= stop)) { posing = true; took = false; wait = Math.max(0.75, 1.15 - n * 0.06); q('#cnSnap').classList.add('inzone'); play('chime'); starG.insertAdjacentHTML('beforeend', `<g class="cnm-pose">${star(-52, -104, 11, '#ffe08a', 2)}${star(54, -92, 8, '#ffe08a', 2)}${star(58, -40, 7, '#ffe08a', 2)}</g>`); } } return true;
  });
  function mark(ok) { const el = body.querySelectorAll('.cnm-album i')[n]; n++; if (ok) { got++; el.innerHTML = cowSVG(g, 'happy').replace(/<\/svg>\s*$/, `${wear}</svg>`); el.classList.add('on'); } else el.classList.add('off'); }
  q('#cnSnap').onpointerdown = (e) => { e.preventDefault(); if (over) return; const f = q('#cnFlash'); f.classList.remove('go'); void f.getBoundingClientRect(); f.classList.add('go'); if (posing && !took) { took = true; play('yay'); burstAt(q('#cnStage'), 'star', 6); mark(true); } else { play('tap'); } };
  function end() {
    if (!S.isConnected) return; const s = G.state; const a = cn(s); const f = filmOf(id); const pts = got + right; const paid = !a.day.prem; const win = pts >= 6; const firstWin = win && !a.prem[id]; if (win) a.prem[id] = Math.max(a.prem[id] || 0, pts); let c = 0; let h = 0; if (paid) { a.day.prem = 1; h = 6 + Math.round(pts * 0.7) + (firstWin ? 6 : 0); c = pay(bldStarPay(s, 'cinema') * (2 + pts * 0.6), h, 15 + pts); } else if (firstWin) { h = 6; pay(0, 6, 5); } save();
    const b2 = sh.page('And the Golden Moo goes to…', '‹ Cinema', goHome); b2.innerHTML = `<div class="hsp-stage res cnm-award"><div class="hsp-cowbig">${cowSVG(g, 'happy').replace(/<\/svg>\s*$/, `${wear}</svg>`)}</div>${win ? `<div class="cnm-tro">${trophySVG()}</div>` : ''}<div class="cnm-pp">${posterPic(id)}</div></div><p class="hsp-ask"><b>${win ? `${esc(f.name)}!` : 'Everyone clapped and clapped.'}</b> ${got} of ${N} photos, ${right} of 3 of the star's wishes.${win ? '' : ' Six points or more wins the Golden Moo.'}</p>${paid || firstWin ? `<div class="van-haul">${c ? `<span>${ico('coin')} <b>+${money(c)}</b></span>` : ''}<span>${ico('heart')} <b>+${h}</b></span></div>` : '<p class="hsp-small">That one was just for fun. The next paid premiere is tomorrow.</p>'}<div class="hsp-btns"><button class="pill go" id="cnHome">What a night!</button></div>`; play('yay'); confetti(win ? 90 : 40); b2.querySelector('#cnHome').onclick = goHome;
  }
}

// ---------- cards ----------
function infoCard() {
  const s = G.state; const a = cn(s); const L = info(a); const n = SCREENS[a.screens.length]; const m = openModal(`<h2>Cinema level ${L.l}</h2><ul class="kn-pitch"><li>${plural(a.shows, 'showing')}, ${plural(a.snacks, 'snack')} served, ${plural(Object.keys(a.prem).length, 'Golden Moo')} won.</li><li>Films that suit the queue sell the most seats. A sharp picture sells a few more.</li><li>Your styles make each showing earn ${decorOwned(a) * 2}% more.</li><li>${a.staff.reel ? 'Reel keeps the films running for up to 12 hours while you are away.' : 'Each film plays to the end while you are away. Reel, on the Team page, can keep them running.'}</li><li>${SNACK_PAID - a.day.snacks > 0 ? `${plural(SNACK_PAID - a.day.snacks, 'more snack order')} will pay today.` : 'All of today\'s snack money is earned.'}</li>${n ? `<li>Next: <b>${n.name.toLowerCase()}</b>${L.l < n.lvl ? ` at level ${n.lvl}` : ', ready to build'}.</li>` : ''}</ul><div class="btns"><button class="pill" id="cnNo">Close</button></div>`); m.querySelector('#cnNo').onclick = closeModal;
}
function teamCard() {
  const s = G.state; const a = cn(s); const m = openModal(`<h2>The team</h2>${TEAM.map((t) => `<div class="row"><div class="hsp-rowpic moo">${cowSVG({ ...t, id: `cnm-${t.id}` }, 'happy')}</div><div class="grow"><div class="name">${t.name} <small>${t.job}</small></div><div class="sub">${t.what}</div></div>${a.staff[t.id] ? '<span class="secret-tag">On the team</span>' : `<button class="buy" data-h="${t.id}" ${s.money < t.cost ? 'disabled' : ''}>${ico('coin')} ${money(t.cost)}</button>`}</div>`).join('')}<div class="btns"><button class="pill" id="cnNo">Close</button></div>`); m.querySelector('#cnNo').onclick = closeModal;
  m.querySelectorAll('[data-h]').forEach((b) => { b.onclick = () => { const t = TEAM.find((x) => x.id === b.dataset.h); if (a.staff[t.id] || s.money < t.cost) return; tickCine(s); s.money -= t.cost; a.staff[t.id] = Date.now(); play('yay'); save(); changed('money'); sh.purse(); sig = ''; drawHouse(); teamCard(); toast(`<b>${t.name}</b> has joined the team!`); }; });
}

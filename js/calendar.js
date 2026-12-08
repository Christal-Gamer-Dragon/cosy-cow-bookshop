// Daily gift calendar: open the game on any day to claim the next gift. Days don't have to be in a row.
// Every few days there's an exclusive piece of wall art or furniture you can only get here.
import { G, save, changed, earn, dayKey, E } from './game.js?v=202612081839';
import { FURNITURE } from './data.js?v=202612081839';
import { ICONS } from './art.js?v=202612081839';
import { F2 } from './furniture2.js?v=202612081839';
import { heart } from './cowstyles.js?v=202612081839';
import { $, money, ico, esc, openModal, closeModal, confetti, toast } from './ui.js?v=202612081839';
import { play } from './audio.js?v=202612081839';

const OUT = '#6b4a3f';
const st = (w = 2.2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round"`;
const frame = (inner, w = 60, h = 50, color = '#e8b45a') => `<svg viewBox="0 0 ${w + 10} ${h + 10}">
  <rect x="2" y="2" width="${w + 6}" height="${h + 6}" rx="5" fill="${color}" ${st(2.4)}/>
  <rect x="7" y="7" width="${w - 4}" height="${h - 4}" rx="2" fill="#fffaf0" ${st(1.6)}/>
  <g transform="translate(7 7)">${inner}</g></svg>`;

// The exclusive gifts. They use set 'calendar', so they never show in the furniture shop.
export const CAL_ITEMS = [
  { id: 'cal-moonmeadow', name: 'Moon over the meadow (painting)', kind: 'wall', w: 16,
    svg: () => frame(`<rect width="56" height="46" fill="#3b4a8a"/><path d="M0 34 Q14 26 28 32 Q42 38 56 30 V46 H0Z" fill="#7cbf6a"/><circle cx="40" cy="12" r="7" fill="#fff3b0"/>${[[10, 8], [22, 14], [50, 22], [6, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#fff"/>`).join('')}<g transform="translate(14 30) scale(.5)"><ellipse cx="10" cy="8" rx="12" ry="7" fill="#fff" ${st(2)}/><circle cx="4" cy="6" r="3" fill="${OUT}"/></g>`) },
  { id: 'cal-cloudchair', name: 'Cloud armchair', kind: 'floor', w: 20,
    svg: () => `<svg viewBox="0 0 90 70"><path d="M14 58 V64 M76 58 V64" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>
      <path d="M10 40 C2 40 2 26 12 26 C12 12 30 8 36 18 C42 6 62 8 62 20 C72 14 86 22 80 34 C90 38 88 56 76 56 H14 C2 56 2 42 10 40Z" fill="#eef7ff" ${st(2.4)}/>
      <path d="M20 44 H70" stroke="#cfe3f8" stroke-width="4" stroke-linecap="round"/>${heart(45, 32, 10, '#ffc9d9', OUT)}</svg>` },
  { id: 'cal-cowportrait', name: 'Fancy cow portrait', kind: 'wall', w: 13,
    svg: () => frame(`<rect width="46" height="56" fill="#f6d3a4"/><ellipse cx="23" cy="60" rx="18" ry="14" fill="#5b3580"/><ellipse cx="23" cy="26" rx="14" ry="13" fill="#fff" ${st(1.6)}/><ellipse cx="15" cy="22" rx="4" ry="5" fill="${OUT}"/><circle cx="18" cy="26" r="1.6" fill="${OUT}"/><circle cx="28" cy="26" r="1.6" fill="${OUT}"/><ellipse cx="23" cy="33" rx="6" ry="4" fill="#ffc9d9" ${st(1.2)}/><path d="M12 14 L10 8 L16 12 M34 14 L36 8 L30 12" fill="#fff4d6" ${st(1.2)}/><circle cx="23" cy="46" r="2.4" fill="#fff3b0" ${st(1)}/>`, 46, 56, '#c9a24a') },
  { id: 'cal-bookcart', name: 'Rolling book cart', kind: 'floor', w: 16,
    svg: () => `<svg viewBox="0 0 70 70"><rect x="8" y="18" width="54" height="34" rx="4" fill="#ffc9d9" ${st(2.4)}/><path d="M8 34 H62" ${st(2)}/>
      ${[['#9fd8c4', 12], ['#ffd86b', 20], ['#b9a3ec', 27], ['#ff8fb1', 34], ['#a9c8f5', 44], ['#9fd8c4', 51]].map(([c, x], i) => `<rect x="${x}" y="${i < 4 ? 20 : 22}" width="6" height="${i < 4 ? 13 : 11}" rx="1" fill="${c}" ${st(1.2)}/>`).join('')}
      ${[['#ffd86b', 12], ['#ff8fb1', 19], ['#9fd8c4', 40], ['#b9a3ec', 47]].map(([c, x]) => `<rect x="${x}" y="37" width="6" height="13" rx="1" fill="${c}" ${st(1.2)}/>`).join('')}
      <path d="M62 22 Q70 22 68 12" stroke="${OUT}" stroke-width="2.4" fill="none"/><circle cx="16" cy="58" r="5" fill="#fff" ${st(2)}/><circle cx="54" cy="58" r="5" fill="#fff" ${st(2)}/></svg>` },
  { id: 'cal-sunflowers', name: 'Sunflowers in a milk jug (painting)', kind: 'wall', w: 14,
    svg: () => frame(`<rect width="50" height="50" fill="#bfe3f0"/><rect y="38" width="50" height="12" fill="#e3ad74"/><path d="M18 40 H32 L31 28 Q36 24 32 22 H18 Q14 24 19 28Z" fill="#fff" ${st(1.4)}/><rect x="18" y="31" width="14" height="4" fill="#9fd8c4"/>${[[16, 14], [26, 10], [34, 16]].map(([x, y]) => `<path d="M${x} ${y + 6} L25 24" stroke="#6cbf5c" stroke-width="1.6"/><g transform="translate(${x} ${y})">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse rx="1.8" ry="3.6" transform="rotate(${a}) translate(0 -4)" fill="#ffd36e"/>`).join('')}<circle r="2.6" fill="#8a5a3a"/></g>`).join('')}`, 50, 50, '#9fd8c4') },
  { id: 'cal-plushcow', name: 'Giant cow plushie', kind: 'floor', w: 18,
    svg: () => `<svg viewBox="0 0 80 80"><ellipse cx="40" cy="74" rx="30" ry="4" fill="rgba(107,74,63,.18)"/><ellipse cx="40" cy="56" rx="26" ry="18" fill="#fff" ${st(2.4)}/><ellipse cx="28" cy="54" rx="6" ry="5" fill="${OUT}"/><ellipse cx="54" cy="60" rx="5" ry="4" fill="${OUT}"/>
      <ellipse cx="40" cy="30" rx="20" ry="17" fill="#fff" ${st(2.4)}/><path d="M22 18 L16 8 L28 14 M58 18 L64 8 L52 14" fill="#fff4d6" ${st(1.8)}/><ellipse cx="30" cy="24" rx="5" ry="6" fill="${OUT}"/>
      <circle cx="33" cy="30" r="2.2" fill="${OUT}"/><circle cx="47" cy="30" r="2.2" fill="${OUT}"/><ellipse cx="40" cy="39" rx="9" ry="6" fill="#ffc9d9" ${st(1.6)}/><circle cx="37" cy="39" r="1.2" fill="#c96a84"/><circle cx="43" cy="39" r="1.2" fill="#c96a84"/>
      <path d="M28 66 Q40 72 52 66" stroke="#ff8fb1" stroke-width="3" fill="none" stroke-dasharray="2 3"/>${heart(40, 56, 10, '#ff8fb1')}</svg>` },
  { id: 'cal-garland', name: 'Paper heart garland', kind: 'wall', w: 30,
    svg: () => `<svg viewBox="0 0 140 36"><path d="M4 6 Q70 34 136 6" stroke="${OUT}" stroke-width="1.8" fill="none"/>${[[14, 12, '#ff8fb1'], [32, 18, '#ffd86b'], [50, 22, '#9fd8c4'], [70, 24, '#b9a3ec'], [90, 22, '#ff8fb1'], [108, 18, '#ffd86b'], [126, 12, '#9fd8c4']].map(([x, y, c]) => heart(x, y + 4, 12, c, OUT)).join('')}</svg>` },
  { id: 'cal-teacart', name: 'Tea party trolley', kind: 'floor', w: 18,
    svg: () => `<svg viewBox="0 0 80 70"><rect x="8" y="30" width="64" height="6" rx="3" fill="#ffd6e2" ${st(2)}/><rect x="8" y="50" width="64" height="6" rx="3" fill="#ffd6e2" ${st(2)}/><path d="M12 36 V58 M68 36 V58" ${st(2.4)}/><circle cx="14" cy="64" r="4" fill="#fff" ${st(1.8)}/><circle cx="66" cy="64" r="4" fill="#fff" ${st(1.8)}/>
      <path d="M18 30 Q18 18 28 18 Q38 18 38 30Z" fill="#fff" ${st(1.8)}/><path d="M38 22 Q44 22 42 28" stroke="${OUT}" stroke-width="1.6" fill="none"/><path d="M18 22 L12 18" stroke="${OUT}" stroke-width="1.8"/>${heart(28, 25, 6, '#ff8fb1')}
      <path d="M46 30 L48 22 H62 L64 30Z" fill="#fff6e6" ${st(1.6)}/><path d="M46 22 Q55 14 64 22" fill="#ffc9d9" ${st(1.6)}/><circle cx="55" cy="15" r="2.4" fill="#ff5c7a" ${st(1)}/>
      <ellipse cx="28" cy="48" rx="9" ry="2.4" fill="#fff" ${st(1.4)}/><ellipse cx="52" cy="48" rx="9" ry="2.4" fill="#fff" ${st(1.4)}/></svg>` },
  // Added later: five more login-only pieces.
  { id: 'cal-milklamp', name: 'Milk bottle lamp', kind: 'floor', w: 10,
    svg: () => `<svg viewBox="0 0 40 90"><ellipse cx="20" cy="86" rx="12" ry="3" fill="rgba(107,74,63,.18)"/><path d="M20 40 V82" stroke="${OUT}" stroke-width="3"/><ellipse cx="20" cy="83" rx="9" ry="3" fill="#ffc9d9" ${st(2)}/>
      <circle cx="20" cy="22" r="17" fill="rgba(255,243,176,.45)"/><path d="M13 10 H27 V14 Q32 18 32 26 V40 Q32 44 28 44 H12 Q8 44 8 40 V26 Q8 18 13 14Z" fill="#fffdf6" ${st(2.2)}/>
      <rect x="12" y="6" width="16" height="5" rx="2" fill="#ff8fb1" ${st(1.6)}/><path d="M8 30 H32 V36 H8Z" fill="#a9c8f5"/><path d="M8 30 H32 M8 36 H32" ${st(1.2)}/><ellipse cx="15" cy="26" rx="2" ry="4" fill="#fff8cc"/>${heart(20, 40, 5, '#ff8fb1')}</svg>` },
  { id: 'cal-cowclock', name: 'Cow face wall clock', kind: 'wall', w: 11,
    svg: () => `<svg viewBox="0 0 60 60"><path d="M12 16 L6 6 L18 11 M48 16 L54 6 L42 11" fill="#fff4d6" ${st(2)}/><ellipse cx="9" cy="24" rx="7" ry="4" fill="#ffc9d9" ${st(2)}/><ellipse cx="51" cy="24" rx="7" ry="4" fill="#ffc9d9" ${st(2)}/>
      <circle cx="30" cy="32" r="22" fill="#fff" ${st(2.4)}/><path d="M14 20 Q20 12 28 14 Q26 24 16 26Z" fill="${OUT}"/><circle cx="44" cy="40" r="4" fill="${OUT}"/>
      ${[0, 90, 180, 270].map((a) => `<circle cx="${(30 + 17 * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(32 - 17 * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="1.8" fill="#ff8fb1"/>`).join('')}
      <path d="M30 32 V20 M30 32 L38 36" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/><circle cx="30" cy="32" r="2" fill="${OUT}"/></svg>` },
  { id: 'cal-daisyrug', name: 'Daisy rug', kind: 'rug', w: 26,
    svg: () => `<svg viewBox="0 0 120 40"><g transform="translate(60 20) scale(1 .42)">${Array.from({ length: 10 }, (_, i) => `<ellipse rx="13" ry="26" transform="rotate(${i * 36}) translate(0 -28)" fill="#fff" ${st(2.6)}/>`).join('')}<circle r="22" fill="#ffd36e" ${st(2.6)}/>${heart(0, 2, 16, '#ff8fb1')}</g></svg>` },
  { id: 'cal-beanbag', name: 'Strawberry milk beanbag', kind: 'floor', w: 17,
    svg: () => `<svg viewBox="0 0 80 64"><ellipse cx="40" cy="60" rx="32" ry="4" fill="rgba(107,74,63,.18)"/><path d="M8 54 C2 30 22 12 40 14 C60 12 80 30 72 54 Q40 64 8 54Z" fill="#ffc9d9" ${st(2.4)}/>
      <path d="M20 40 Q40 30 60 40" stroke="#ff9fbd" stroke-width="4" fill="none" stroke-linecap="round"/>${[[22, 26], [50, 22], [62, 44], [30, 50]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="2.4" fill="#fff" ${st(1)}/>`).join('')}
      <g transform="translate(46 32) rotate(-14)"><rect width="18" height="13" rx="1.5" fill="#9fd8c4" ${st(1.6)}/><path d="M9 0 V13" ${st(1.2)}/></g></svg>` },
  { id: 'cal-planthanger', name: 'Hanging heart planter', kind: 'wall', w: 10,
    svg: () => `<svg viewBox="0 0 44 80"><path d="M22 2 L8 44 M22 2 L36 44 M22 2 V44" stroke="#c9a27a" stroke-width="1.6"/><circle cx="22" cy="3" r="2.6" fill="none" stroke="${OUT}" stroke-width="1.6"/>
      ${[16, 26].map((y) => `<path d="M${22 - (y - 2) * 0.33} ${y} Q22 ${y + 4} ${22 + (y - 2) * 0.33} ${y}" stroke="#c9a27a" stroke-width="1.4" fill="none"/>`).join('')}
      <path d="M8 44 Q4 56 10 64 Q22 74 34 64 Q40 56 36 44Z" fill="#ffd6e2" ${st(2.2)}/>${heart(22, 58, 9, '#ff8fb1')}
      <path d="M12 44 Q6 30 14 26 M22 44 Q20 28 24 22 M32 44 Q40 32 34 26" stroke="#6cbf5c" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${[[13, 30], [23, 26], [34, 30], [9, 38], [36, 38]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="2" fill="#8fd16f" ${st(1)}/>`).join('')}<path d="M10 66 Q6 74 8 78 M34 66 Q38 72 36 78" stroke="#6cbf5c" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>` },
];
for (const it of CAL_ITEMS) {
  if (!FURNITURE.find((f) => f.id === it.id)) FURNITURE.push({ id: it.id, name: it.name, set: 'calendar', kind: it.kind, hearts: 0, w: it.w, exclusive: true });
}
export const CAL_ART = Object.fromEntries(CAL_ITEMS.map((x) => [x.id, x.svg]));
for (const it of CAL_ITEMS) F2[it.id] = it.svg;

// 28 gifts, then it starts again (with hearts instead of exclusives you already have).
// 13 exclusives: 4 in the first week, then 3 in each week after. The numbers point into CAL_ITEMS.
const ITEM_DAYS = { 2: 8, 4: 0, 6: 9, 7: 1, 9: 10, 11: 2, 14: 3, 16: 11, 18: 4, 21: 5, 23: 12, 25: 6, 28: 7 };
export function giftFor(n) { // n is 1..28
  if (ITEM_DAYS[n] != null) return { item: CAL_ITEMS[ITEM_DAYS[n]].id };
  if (n % 3 === 0) return { minutes: 10 + n }; // coins: this many minutes of shop sales
  return { hearts: 7 + Math.floor(n / 2) };
}

function cal() {
  const s = G.state;
  if (!s.calendar) s.calendar = { claimed: 0, lastDay: '' };
  return s.calendar;
}
export const canClaim = () => cal().lastDay !== dayKey();

function giftIcon(g) {
  if (g.item) return CAL_ART[g.item]();
  if (g.hearts) return `<span class="gift-ico">${ICONS.heart}</span>`;
  return `<span class="gift-ico">${ICONS.coin}</span>`;
}
function giftLabel(g) {
  if (g.item) return 'Exclusive!';
  if (g.hearts) return `${g.hearts} hearts`;
  return `${g.minutes} min sales`;
}

export function openCalendar(onDone) {
  const c = cal();
  const today = canClaim();
  const cycle = Math.floor(c.claimed / 28);
  const pos = c.claimed % 28; // gifts already claimed in this round
  const cells = Array.from({ length: 28 }, (_, i) => {
    const n = i + 1;
    const g = giftFor(n);
    const done = n <= pos;
    const next = today && n === pos + 1;
    return `<div class="cal-day ${done ? 'done' : ''} ${next ? 'next' : ''} ${g.item ? 'special' : ''}"><b>${n}</b>${giftIcon(g)}<small>${done ? 'Got it' : giftLabel(g)}</small></div>`;
  }).join('');
  const nextG = giftFor(pos + 1);
  openModal(`<h2>Daily gifts</h2>
    <p class="hint" style="text-align:center">Open the shop on any day to claim the next gift. Days don't need to be in a row. Exclusive art and furniture only come from here!${cycle ? ` Round ${cycle + 1}.` : ''}</p>
    <div class="cal-grid">${cells}</div>
    <div class="btns">${today ? `<button class="pill go" id="calClaim">Claim day ${pos + 1}: ${esc(nextG.item ? CAL_ITEMS.find((x) => x.id === nextG.item).name : giftLabel(nextG))}</button>` : '<button class="pill" id="calClose">See you tomorrow!</button>'}</div>`, { onClose: onDone });
  $('#modal').classList.add('wide');
  const nx = document.querySelector('.cal-day.next');
  if (nx) nx.scrollIntoView({ block: 'center' });
  if ($('#calClose')) $('#calClose').onclick = () => closeModal();
  if ($('#calClaim')) $('#calClaim').onclick = () => {
    const s = G.state;
    const g = giftFor(pos + 1);
    let msg;
    if (g.item) {
      const has = (s.apartment.owned[g.item] || 0) > 0;
      if (has && cycle > 0) { s.hearts += 30; msg = 'You already have this one, so here are 30 hearts instead!'; }
      else { s.apartment.owned[g.item] = (s.apartment.owned[g.item] || 0) + 1; msg = `${CAL_ITEMS.find((x) => x.id === g.item).name} is waiting in your apartment Storage!`; }
      confetti(50);
    } else if (g.hearts) { s.hearts += g.hearts; msg = `+${g.hearts} hearts!`; }
    else { const amt = Math.round(E.activeMoneyPerMinute(s) * g.minutes); earn(amt); msg = `+${money(amt)}!`; }
    c.claimed += 1;
    c.lastDay = dayKey();
    play('yay');
    save();
    changed('all');
    closeModal();
    toast(msg, 3500);
  };
}

// Town-wide festivals: a banner under the top bar, festival tokens from every corner of town,
// a festival stall with a limited furniture set, and a little weather of petals, snow or bats in the shop.
import { G, save, changed, dayKey, earn, E } from './game.js?v=202612200119';
import { FURNITURE, SETS } from './data.js?v=202612200119';
import { F2 } from './furniture2.js?v=202612200119';
import { heart } from './cowstyles.js?v=202612200119';
import { $, esc, openModal, closeModal, toast, confetti, money } from './ui.js?v=202612200119';
import { play } from './audio.js?v=202612200119';
import { ALL_FESTIVALS, festivalNow, festivalDaysLeft, festState, festKey, giveTokens } from './festcal.js?v=202612200119';
import { questBlock, festNote } from './festquests.js?v=202612200119';

const OUT = '#6b4a3f';
const st = (w = 2.2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const star = (x, y, r, c = '#ffd86b') => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z" fill="${c}" ${st(1.2)}/>`;
const PRICES = [15, 25, 35, 50, 30, 40];
// Weekend fairs last three days, so their pieces cost less.
const FAIR_PRICES = [10, 15, 20, 30];

// Pieces per festival: [id, name, kind, width, svg]. Priced in order from PRICES.
const ITEMS = {
  winter: [
    ['fw-lights', 'Starry fairy lights', 'wall', 30, () => `<svg viewBox="0 0 120 30"><path d="M2 6 Q30 22 60 8 Q90 22 118 6" stroke="#5a8f5a" stroke-width="2" fill="none"/>${[[14, 12], [32, 17], [50, 12], [70, 12], [88, 17], [106, 12]].map(([x, y], i) => `<path d="M${x} ${y} v4" stroke="${OUT}" stroke-width="1.4"/><ellipse cx="${x}" cy="${y + 8}" rx="3.6" ry="5" fill="${['#ff8fb1', '#ffd86b', '#9fd8c4', '#a9c8f5'][i % 4]}" ${st(1.4)}/>`).join('')}</svg>`],
    ['fw-wreath', 'Holly book wreath', 'wall', 14, () => `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="20" fill="none" stroke="#5aa05a" stroke-width="11"/><circle cx="30" cy="30" r="20" fill="none" stroke="${OUT}" stroke-width="1.4" stroke-dasharray="3 4"/>${[[14, 22], [44, 18], [46, 42], [18, 44], [30, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#e0475a" ${st(1.2)}/>`).join('')}<rect x="22" y="44" width="16" height="10" rx="1.5" fill="#ffc9d9" ${st(1.6)}/><path d="M30 44 V54" ${st(1.2)}/><path d="M30 46 q-8 -6 -10 0 q4 3 10 0 q8 -6 10 0 q-4 3 -10 0Z" fill="#e0475a" ${st(1.2)}/></svg>`],
    ['fw-booktree', 'Stacked-book tree', 'floor', 16, () => `<svg viewBox="0 0 70 90">${shadow(35, 86, 20)}${[['#9fd8c4', 70, 40], ['#ff8fb1', 60, 34], ['#ffd86b', 50, 28], ['#a9c8f5', 40, 22], ['#9fd8c4', 30, 16], ['#ff8fb1', 20, 10]].map(([c, y, w]) => `<rect x="${35 - w / 2}" y="${y}" width="${w}" height="10" rx="2" fill="${c}" ${st(1.8)}/><path d="M${35 - w / 2 + 3} ${y + 5} H${35 + w / 2 - 3}" stroke="#fff" stroke-width="1.2" opacity=".7"/>`).join('')}<rect x="29" y="80" width="12" height="6" rx="1" fill="#b4835a" ${st(1.6)}/>${star(35, 13, 8)}</svg>`],
    ['fw-snowcow', 'Snow cow with scarf', 'floor', 16, () => `<svg viewBox="0 0 70 90">${shadow(35, 86, 22)}<ellipse cx="35" cy="66" rx="22" ry="19" fill="#fff" ${st(2.2)}/><ellipse cx="35" cy="34" rx="17" ry="15" fill="#fff" ${st(2.2)}/><path d="M20 24 L14 14 L24 20 M50 24 L56 14 L46 20" fill="#fff4d6" ${st(1.6)}/><circle cx="29" cy="32" r="2" fill="${OUT}"/><circle cx="41" cy="32" r="2" fill="${OUT}"/><ellipse cx="35" cy="41" rx="7" ry="4.5" fill="#ffc9d9" ${st(1.4)}/><path d="M18 50 Q35 58 52 50 L52 55 Q35 63 18 55Z" fill="#e0475a" ${st(1.6)}/><path d="M46 54 l4 14 l6 -2 l-4 -13" fill="#e0475a" ${st(1.4)}/><ellipse cx="27" cy="64" rx="5" ry="4" fill="#cfe3f8"/><circle cx="35" cy="70" r="1.8" fill="${OUT}"/><circle cx="35" cy="78" r="1.8" fill="${OUT}"/></svg>`],
    ['fw-cocoa', 'Hot cocoa cart', 'floor', 20, () => `<svg viewBox="0 0 90 90">${shadow(45, 86, 34)}<path d="M14 20 Q45 2 76 20Z" fill="#ff8fb1" ${st(2)}/><path d="M14 20 Q22 26 30 20 Q38 26 45 20 Q52 26 60 20 Q68 26 76 20" fill="#fff" ${st(1.6)}/><path d="M18 22 V44 M72 22 V44" ${st(2)}/><rect x="10" y="44" width="70" height="30" rx="6" fill="#b4835a" ${st(2.2)}/><path d="M10 54 H80" stroke="#fff" stroke-width="3" opacity=".6"/><circle cx="24" cy="78" r="6" fill="#fff" ${st(2)}/><circle cx="66" cy="78" r="6" fill="#fff" ${st(2)}/>${[[28, '#fff'], [45, '#ffc9d9'], [62, '#cfe3f8']].map(([x, c]) => `<path d="M${x - 6} 32 H${x + 6} L${x + 5} 44 H${x - 5}Z" fill="${c}" ${st(1.4)}/><ellipse cx="${x}" cy="32" rx="6" ry="1.8" fill="#7a5240"/><path d="M${x - 2} 28 q-2 -4 0 -7 M${x + 2} 28 q2 -4 0 -7" stroke="#c9b8a8" stroke-width="1.3" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="45" cy="31" r="2.2" fill="#fff" ${st(.8)}/><text x="45" y="68" font-family="Cherry Bomb One, sans-serif" font-size="9" fill="#fff" text-anchor="middle">COCOA</text></svg>`],
    ['fw-globe', 'Giant snow globe', 'floor', 14, () => `<svg viewBox="0 0 70 90">${shadow(35, 86, 22)}<path d="M14 70 H56 L60 84 H10Z" fill="#c9a27a" ${st(2.2)}/><path d="M14 76 H56" stroke="#e0475a" stroke-width="3"/><circle cx="35" cy="42" r="27" fill="#e6f4ff" ${st(2.4)}/><path d="M12 54 Q35 46 58 54 Q55 66 35 69 Q15 66 12 54Z" fill="#fff" ${st(1.4)}/><path d="M26 54 V42 L35 34 L44 42 V54Z" fill="#ffc9d9" ${st(1.6)}/><path d="M23 43 L35 31 L47 43" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M23 43 L35 31 L47 43" fill="none" ${st(1.4)}/><rect x="32" y="46" width="6" height="8" rx="1" fill="#b4835a" ${st(1.2)}/><rect x="39" y="42" width="4" height="4" fill="#ffd86b" ${st(1)}/><path d="M50 52 l-4 -12 l8 0Z" fill="#5aa05a" ${st(1.2)}/>${[[20, 26], [46, 22], [30, 18], [54, 36], [16, 40], [40, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" stroke="#a9c8f5" stroke-width=".8"/>`).join('')}<path d="M18 30 Q22 20 30 17" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/></svg>`],
  ],
  spooky: [
    ['fsp-bats', 'Paper bat bunting', 'wall', 30, () => `<svg viewBox="0 0 120 30"><path d="M2 4 Q60 22 118 4" stroke="${OUT}" stroke-width="1.6" fill="none"/>${[18, 42, 66, 90, 108].map((x, i) => { const y = 4 + 18 * Math.sin((x / 120) * Math.PI) * 0.8; return `<path transform="translate(${x} ${y + 6})" d="M0 0 Q-5 -6 -12 -2 Q-8 0 -9 4 Q-5 2 -3 5 Q0 2 0 0 Q0 2 3 5 Q5 2 9 4 Q8 0 12 -2 Q5 -6 0 0Z" fill="${i % 2 ? '#5b3580' : '#2f2236'}" ${st(1)}/>`; }).join('')}</svg>`],
    ['fsp-pumpkins', 'Pumpkin pile', 'floor', 16, () => `<svg viewBox="0 0 80 70">${shadow(40, 66, 30)}<ellipse cx="26" cy="52" rx="18" ry="13" fill="#ff9f43" ${st(2)}/><path d="M26 39 V65 M16 42 Q12 52 16 62 M36 42 Q40 52 36 62" ${st(1.4)} fill="none"/><ellipse cx="54" cy="54" rx="15" ry="11" fill="#ffb86b" ${st(2)}/><path d="M54 43 V65 M46 46 Q43 54 46 62 M62 46 Q65 54 62 62" ${st(1.4)} fill="none"/><ellipse cx="40" cy="32" rx="13" ry="10" fill="#ff8a3d" ${st(2)}/><path d="M40 22 V42" ${st(1.2)}/><path d="M34 31 l3 -3 l3 3Z M41 31 l3 -3 l3 3Z" fill="${OUT}"/><path d="M34 36 Q40 40 46 36" ${st(1.4)} fill="none"/><path d="M40 22 q0 -6 4 -8" stroke="#6cbf5c" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`],
    ['fsp-ghostlamp', 'Friendly ghost lamp', 'floor', 12, () => `<svg viewBox="0 0 50 90">${shadow(25, 86, 14)}<rect x="22" y="56" width="6" height="26" fill="#c9b8e8" ${st(1.6)}/><ellipse cx="25" cy="84" rx="12" ry="4" fill="#9d88d8" ${st(1.6)}/><path d="M8 56 Q6 14 25 12 Q44 14 42 56 Q38 50 34 56 Q30 50 25 56 Q20 50 16 56 Q12 50 8 56Z" fill="#fffbe8" ${st(2)}/><circle cx="19" cy="32" r="2.4" fill="${OUT}"/><circle cx="31" cy="32" r="2.4" fill="${OUT}"/><ellipse cx="25" cy="40" rx="3" ry="2.4" fill="#ff8fb1"/><ellipse cx="14" cy="38" rx="3" ry="1.8" fill="#ffc9d9"/><ellipse cx="36" cy="38" rx="3" ry="1.8" fill="#ffc9d9"/></svg>`],
    ['fsp-cauldron', 'Candy cauldron', 'floor', 14, () => `<svg viewBox="0 0 70 70">${shadow(35, 66, 24)}<path d="M10 30 H60 Q62 58 35 62 Q8 58 10 30Z" fill="#3d3d5c" ${st(2.2)}/><ellipse cx="35" cy="30" rx="26" ry="6" fill="#5b3580" ${st(2)}/>${[[24, 26, '#ff8fb1'], [34, 24, '#ffd86b'], [44, 26, '#9fd8c4'], [30, 20, '#ff9f43'], [40, 19, '#c6a8f0']].map(([x, y, c]) => `<g transform="translate(${x} ${y}) rotate(20)"><path d="M-6 0 L-9 -3 L-9 3Z M6 0 L9 -3 L9 3Z" fill="${c}" ${st(1)}/><ellipse rx="5" ry="3.4" fill="${c}" ${st(1.2)}/></g>`).join('')}<path d="M16 62 l-3 5 M54 62 l3 5" ${st(2.2)}/></svg>`],
  ],
  sweetheart: [
    ['fv-garland', 'Love-letter garland', 'wall', 30, () => `<svg viewBox="0 0 120 30"><path d="M2 4 Q60 20 118 4" stroke="#e0709a" stroke-width="1.6" fill="none"/>${[16, 40, 64, 88, 110].map((x) => { const y = 4 + 14 * Math.sin((x / 120) * Math.PI) * 0.8; return `<g transform="translate(${x - 8} ${y + 2})"><rect width="16" height="11" rx="1.5" fill="#fff" ${st(1.2)}/><path d="M0 0 L8 6 L16 0" fill="none" ${st(1.1)}/>${heart(8, 7, 5, '#ff8fb1')}</g>`; }).join('')}</svg>`],
    ['fv-loveseat', 'Heart loveseat', 'floor', 24, () => `<svg viewBox="0 0 100 70">${shadow(50, 66, 38)}<path d="M50 30 C40 6 8 6 10 32 L12 46 H88 L90 32 C92 6 60 6 50 30Z" fill="#ff8fb1" ${st(2.2)}/><rect x="8" y="42" width="84" height="16" rx="7" fill="#ffc9d9" ${st(2.2)}/><path d="M50 42 V58" ${st(1.4)}/><path d="M16 58 V64 M84 58 V64" ${st(3)}/>${heart(30, 26, 7, '#fff')}${heart(70, 26, 7, '#fff')}</svg>`],
    ['fv-cake', 'Heart cake stand', 'floor', 10, () => `<svg viewBox="0 0 50 70">${shadow(25, 66, 14)}<path d="M25 46 V62 M14 64 H36" ${st(2.4)}/><ellipse cx="25" cy="46" rx="18" ry="4" fill="#fff" ${st(1.8)}/><path d="M25 44 C14 36 6 26 12 18 C17 12 23 16 25 20 C27 16 33 12 38 18 C44 26 36 36 25 44Z" fill="#ff8fb1" ${st(2)}/><path d="M12 24 Q25 30 38 24" stroke="#fff" stroke-width="2.4" fill="none" stroke-dasharray="3 3"/><circle cx="25" cy="14" r="3" fill="#e0475a" ${st(1.2)}/></svg>`],
    ['fv-mailbox', 'Valentine mailbox', 'floor', 12, () => `<svg viewBox="0 0 50 90">${shadow(25, 86, 12)}<rect x="22" y="44" width="6" height="40" fill="#c9a27a" ${st(1.6)}/><path d="M6 44 V24 Q6 12 25 12 Q44 12 44 24 V44Z" fill="#ffc9d9" ${st(2.2)}/><rect x="16" y="24" width="18" height="4" rx="2" fill="${OUT}"/><path d="M44 22 H50 V12 H44" fill="#ff8fb1" ${st(1.6)}/>${heart(25, 36, 8, '#ff5c7a')}</svg>`],
  ],
  blossom: [
    ['fb-lanterns', 'Paper blossom lanterns', 'wall', 30, () => `<svg viewBox="0 0 120 34"><path d="M2 4 Q60 16 118 4" stroke="${OUT}" stroke-width="1.4" fill="none"/>${[20, 60, 100].map((x, i) => `<path d="M${x} 9 v4" ${st(1.2)}/><ellipse cx="${x}" cy="22" rx="9" ry="10" fill="${['#ffd6e5', '#fff3b0', '#d6ecff'][i]}" ${st(1.6)}/><path d="M${x - 9} 22 H${x + 9} M${x} 12 V32" stroke="${OUT}" stroke-width="1" opacity=".5"/><rect x="${x - 4}" y="11" width="8" height="3" fill="${OUT}"/>`).join('')}${[40, 80].map((x) => `<g transform="translate(${x} 12)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="2" ry="3" transform="rotate(${a}) translate(0 -3)" fill="#ffb3c9"/>`).join('')}<circle r="1.4" fill="#ffd86b"/></g>`).join('')}</svg>`],
    ['fb-tree', 'Cherry blossom tree', 'floor', 20, () => `<svg viewBox="0 0 80 100">${shadow(40, 96, 18)}<path d="M28 80 H52 L48 94 H32Z" fill="#e3ad74" ${st(2)}/><path d="M40 80 V50 M40 62 L28 46 M40 56 L54 42" stroke="#8a5a3a" stroke-width="5" stroke-linecap="round"/>${[[40, 28, 18], [22, 38, 13], [58, 36, 14], [30, 20, 12], [52, 20, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc9dc" ${st(1.8)}/>`).join('')}${[[34, 26], [46, 32], [24, 40], [58, 34], [40, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}</svg>`],
    ['fb-bench', 'Petal picnic bench', 'floor', 24, () => `<svg viewBox="0 0 100 60">${shadow(50, 56, 40)}<rect x="10" y="12" width="80" height="12" rx="4" fill="#b4835a" ${st(2)}/><rect x="6" y="30" width="88" height="10" rx="4" fill="#c9a46b" ${st(2)}/><path d="M16 40 V54 M84 40 V54 M20 24 V30 M80 24 V30" ${st(3)}/>${[[26, 33], [44, 35], [64, 32], [78, 36], [36, 16], [70, 18]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.6" fill="#ffb3c9" transform="rotate(30 ${x} ${y})"/>`).join('')}</svg>`],
    ['fb-kite', 'Blossom kite', 'wall', 12, () => `<svg viewBox="0 0 50 70"><path d="M25 4 L44 26 L25 48 L6 26Z" fill="#ffc9dc" ${st(2)}/><path d="M25 4 V48 M6 26 H44" ${st(1.2)}/><path d="M25 48 q-6 6 0 10 q6 4 0 10" stroke="${OUT}" stroke-width="1.4" fill="none"/>${[[25, 55], [25, 64]].map(([x, y]) => `<path d="M${x - 4} ${y} l4 -2 l4 2 l-4 2Z" fill="#ff8fb1"/>`).join('')}<g transform="translate(25 26)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="2.4" ry="3.6" transform="rotate(${a}) translate(0 -3.6)" fill="#fff"/>`).join('')}<circle r="1.8" fill="#ffd86b"/></g></svg>`],
  ],
  summer: [
    ['fs-shells', 'Seashell wall art', 'wall', 14, () => `<svg viewBox="0 0 60 50"><rect x="2" y="2" width="56" height="46" rx="5" fill="#bfe3f0" ${st(2.2)}/><path d="M2 36 Q30 28 58 36 V48 H2Z" fill="#f2e2b8"/><g transform="translate(20 26)"><path d="M0 8 L-10 -4 Q0 -12 10 -4Z" fill="#ffc9d9" ${st(1.4)}/><path d="M0 8 L-5 -7 M0 8 V-8 M0 8 L5 -7" ${st(1)}/></g><path d="M38 22 q8 -6 10 4 q-4 6 -10 2 q-2 -4 2 -4" fill="#fff3b0" ${st(1.4)}/><circle cx="46" cy="38" r="2" fill="#fff"/></svg>`],
    ['fs-umbrella', 'Striped beach umbrella', 'floor', 20, () => `<svg viewBox="0 0 80 100">${shadow(40, 96, 22)}<path d="M40 30 V94" ${st(2.6)}/><path d="M6 34 Q40 -4 74 34Z" fill="#fff" ${st(2.2)}/><path d="M6 34 Q16 6 30 8 Q24 20 22 34Z M40 4 Q48 14 50 34 H58 Q56 12 40 4Z" fill="#ff8fb1" ${st(1.4)}/><path d="M6 34 Q14 30 22 34 Q30 30 40 34 Q50 30 58 34 Q66 30 74 34" fill="none" ${st(1.6)}/><path d="M18 94 H62" ${st(2)}/></svg>`],
    ['fs-icecart', 'Ice cream cart', 'floor', 22, () => `<svg viewBox="0 0 90 80">${shadow(45, 76, 34)}<rect x="12" y="36" width="62" height="30" rx="6" fill="#d6f3ec" ${st(2.2)}/><path d="M12 46 H74" stroke="#ff8fb1" stroke-width="4"/><circle cx="24" cy="70" r="6" fill="#fff" ${st(2)}/><circle cx="62" cy="70" r="6" fill="#fff" ${st(2)}/><path d="M74 44 H84 V40" ${st(2.4)} fill="none"/><path d="M16 36 V16 M70 36 V16" ${st(2)}/><path d="M10 18 Q43 0 76 18Z" fill="#ffd86b" ${st(2)}/>${[[30, '#ffc9d9'], [43, '#c6a8f0'], [56, '#9fd8c4']].map(([x, c]) => `<path d="M${x - 4} 30 L${x} 38 L${x + 4} 30Z" fill="#e3ad74" ${st(1.2)}/><circle cx="${x}" cy="28" r="5" fill="${c}" ${st(1.4)}/>`).join('')}</svg>`],
    ['fs-duckfloat', 'Duck pool float', 'floor', 16, () => `<svg viewBox="0 0 80 60">${shadow(40, 56, 30)}<ellipse cx="40" cy="42" rx="32" ry="12" fill="#ffd86b" ${st(2.2)}/><ellipse cx="40" cy="40" rx="18" ry="5" fill="#cfe9f7" ${st(1.6)}/><path d="M60 38 Q58 14 66 12 Q76 12 74 24 Q72 30 66 34" fill="#ffd86b" ${st(2)}/><circle cx="68" cy="19" r="1.8" fill="${OUT}"/><path d="M73 22 l7 1 l-6 3Z" fill="#ff9f43" ${st(1.2)}/></svg>`],
  ],
  summerfair: [
    ['fsf-pennants', 'Fair pennant string', 'wall', 30, () => `<svg viewBox="0 0 120 30"><path d="M2 4 Q60 20 118 4" stroke="${OUT}" stroke-width="1.6" fill="none"/>${[14, 34, 54, 74, 94, 110].map((x, i) => { const y = 4 + 13 * Math.sin((x / 120) * Math.PI); return `<path d="M${x - 7} ${y} L${x + 7} ${y} L${x} ${y + 13}Z" fill="${['#e0475a', '#ffd86b', '#fff'][i % 3]}" ${st(1.4)}/>`; }).join('')}</svg>`],
    ['fsf-wheel', 'Mini big wheel', 'floor', 20, () => `<svg viewBox="0 0 80 90">${shadow(40, 86, 26)}<path d="M40 40 L22 84 M40 40 L58 84" ${st(3)}/><circle cx="40" cy="40" r="30" fill="none" ${st(2.4)}/><circle cx="40" cy="40" r="5" fill="#ffd86b" ${st(1.6)}/>${Array.from({ length: 8 }, (_, i) => { const a = (Math.PI / 4) * i; const x = 40 + 30 * Math.cos(a); const y = 40 + 30 * Math.sin(a); return `<path d="M40 40 L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${OUT}" stroke-width="1.4"/><rect x="${(x - 5).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="10" height="8" rx="2" fill="${['#ff8fb1', '#a9c8f5', '#ffd86b', '#9fd8c4'][i % 4]}" ${st(1.2)}/>`; }).join('')}</svg>`],
    ['fsf-toffee', 'Toffee apple stand', 'floor', 16, () => `<svg viewBox="0 0 70 80">${shadow(35, 76, 26)}<rect x="8" y="40" width="54" height="32" rx="4" fill="#ffd6e5" ${st(2)}/><path d="M8 50 H62" stroke="#e0475a" stroke-width="3"/>${[18, 35, 52].map((x) => `<path d="M${x} 38 V24" stroke="#c9a27a" stroke-width="2"/><circle cx="${x}" cy="32" r="7" fill="#c0392b" ${st(1.6)}/><path d="M${x - 4} 29 q2 -3 5 -2" stroke="#fff" stroke-width="1.4" fill="none"/>`).join('')}</svg>`],
    ['fsf-booktent', 'Book tent', 'floor', 22, () => `<svg viewBox="0 0 90 80">${shadow(45, 76, 36)}<path d="M8 72 L45 10 L82 72Z" fill="#fff6e8" ${st(2.2)}/><path d="M45 10 L30 72 M45 10 L60 72" stroke="#e0475a" stroke-width="5"/><path d="M8 72 L45 10 L82 72Z" fill="none" ${st(2.2)}/><path d="M36 72 Q45 46 54 72Z" fill="#6b4a3f" opacity=".7"/><path d="M45 10 V2 l8 3 -8 3" fill="#ffd86b" ${st(1.2)}/></svg>`],
  ],
  harvest: [
    ['fh-garland', 'Autumn leaf garland', 'wall', 30, () => `<svg viewBox="0 0 120 30"><path d="M2 4 Q60 20 118 4" stroke="#8a5a3a" stroke-width="1.6" fill="none"/>${[12, 30, 48, 66, 84, 102].map((x, i) => { const y = 4 + 13 * Math.sin((x / 120) * Math.PI); return `<path transform="translate(${x} ${y + 2}) rotate(${i * 50})" d="M0 0 C6 2 8 8 0 12 C-8 8 -6 2 0 0Z" fill="${['#e8a83a', '#d9643a', '#c9a227'][i % 3]}" ${st(1)}/>`; }).join('')}</svg>`],
    ['fh-lantern', 'Pumpkin lantern', 'floor', 12, () => `<svg viewBox="0 0 50 60">${shadow(25, 56, 16)}<ellipse cx="25" cy="38" rx="18" ry="15" fill="#ff9f43" ${st(2)}/><path d="M25 23 V53 M14 26 Q10 38 14 50 M36 26 Q40 38 36 50" ${st(1.3)} fill="none"/><path d="M25 23 q0 -6 5 -8" stroke="#6cbf5c" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="25" cy="38" r="20" fill="#fff3b0" opacity=".25"/></svg>`],
    ['fh-pie', 'Harvest pie table', 'floor', 20, () => `<svg viewBox="0 0 80 70">${shadow(40, 66, 30)}<rect x="8" y="34" width="64" height="8" rx="2" fill="#c99a6b" ${st(2)}/><path d="M14 42 V64 M66 42 V64" ${st(3)}/><ellipse cx="40" cy="30" rx="20" ry="6" fill="#e3ad74" ${st(1.8)}/><path d="M24 28 L56 28 M28 24 L52 34 M52 24 L28 34" stroke="#c98a4a" stroke-width="1.6"/></svg>`],
    ['fh-moon', 'Harvest moon window', 'wall', 14, () => `<svg viewBox="0 0 60 60"><rect x="4" y="4" width="52" height="52" rx="26" fill="#3b3f72" ${st(2.4)}/><circle cx="30" cy="28" r="13" fill="#ffd36e" ${st(1.4)}/><path d="M4 44 Q30 36 56 44 L56 52 Q30 62 4 52Z" fill="#5a8f5a"/><path d="M30 4 V56 M4 30 H56" stroke="${OUT}" stroke-width="1.6"/></svg>`],
  ],
  // ---------- weekend fairs ----------
  flowershow: [
    ['wf-bunting', 'Flower show bunting', 'wall', 30, () => `<svg viewBox="0 0 120 30"><path d="M2 4 Q60 20 118 4" stroke="${OUT}" stroke-width="1.6" fill="none"/>${[14, 34, 54, 74, 94, 110].map((x, i) => { const y = 4 + 13 * Math.sin((x / 120) * Math.PI); return `<path d="M${x - 7} ${y} L${x + 7} ${y} L${x} ${y + 13}Z" fill="${['#ff8fb1', '#ffd86b', '#9fd8c4', '#c6a8f0'][i % 4]}" ${st(1.4)}/>`; }).join('')}</svg>`],
    ['wf-rosette', 'Best in show rosette', 'wall', 12, () => `<svg viewBox="0 0 50 70"><path d="M18 34 L12 66 L20 60 L25 68 L25 36Z M32 34 L38 66 L30 60 L25 68 L25 36Z" fill="#6f8ff0" ${st(1.6)}/>${Array.from({ length: 12 }, (_, i) => { const a = (Math.PI / 6) * i; return `<circle cx="${25 + 15 * Math.cos(a)}" cy="${24 + 15 * Math.sin(a)}" r="6" fill="#ffd86b" ${st(1.2)}/>`; }).join('')}<circle cx="25" cy="24" r="12" fill="#fff6e8" ${st(1.8)}/><text x="25" y="29" font-family="sans-serif" font-weight="800" font-size="13" fill="${OUT}" text-anchor="middle">1</text></svg>`],
    ['wf-stand', 'Prize flower stand', 'floor', 18, () => `<svg viewBox="0 0 80 90">${shadow(40, 86, 28)}<rect x="10" y="56" width="60" height="28" rx="4" fill="#b4835a" ${st(2)}/><path d="M10 66 H70" stroke="${OUT}" stroke-width="1.2"/>${[22, 40, 58].map((x, i) => `<path d="M${x - 8} 40 h16 l-3 16 h-10Z" fill="#e3ad74" ${st(1.6)}/><path d="M${x} 40 V26" stroke="#6cbf5c" stroke-width="2.4"/>${[[-6, 0], [6, 0], [0, -6], [0, 6]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${22 + dy}" r="5" fill="${['#ff8fb1', '#ffd86b', '#c6a8f0'][i]}" ${st(1)}/>`).join('')}<circle cx="${x}" cy="22" r="3.5" fill="#fff6e8" ${st(1)}/>`).join('')}</svg>`],
    ['wf-wheelbarrow', 'Blooming wheelbarrow', 'floor', 20, () => `<svg viewBox="0 0 90 70">${shadow(45, 66, 34)}<path d="M64 40 L86 30" stroke="#b4835a" stroke-width="4" stroke-linecap="round"/><path d="M8 30 H66 L58 52 H18Z" fill="#ff8fb1" ${st(2.2)}/>${[16, 28, 40, 52, 62].map((x, i) => `<circle cx="${x}" cy="${26 - (i % 2) * 6}" r="7" fill="${['#ffd86b', '#fff', '#c6a8f0', '#ff8fb1', '#9fd8c4'][i]}" ${st(1.4)}/>`).join('')}<circle cx="30" cy="56" r="9" fill="#fff6e8" ${st(2)}/><circle cx="30" cy="56" r="3" fill="${OUT}"/></svg>`],
  ],
  bakeoff: [
    ['wb-bunting', 'Bake-off bunting', 'wall', 30, () => `<svg viewBox="0 0 120 30"><path d="M2 4 Q60 20 118 4" stroke="${OUT}" stroke-width="1.6" fill="none"/>${[14, 34, 54, 74, 94, 110].map((x, i) => { const y = 4 + 13 * Math.sin((x / 120) * Math.PI); return `<path d="M${x - 7} ${y} L${x + 7} ${y} L${x} ${y + 13}Z" fill="${i % 2 ? '#fff' : '#ffb3c7'}" ${st(1.4)}/><circle cx="${x}" cy="${y + 5}" r="1.6" fill="#e0709a"/>`; }).join('')}</svg>`],
    ['wb-cakestand', 'Three-tier cake', 'floor', 14, () => `<svg viewBox="0 0 60 90">${shadow(30, 86, 22)}<rect x="8" y="62" width="44" height="20" rx="4" fill="#fff6e8" ${st(2)}/><rect x="14" y="42" width="32" height="20" rx="4" fill="#ffc9dc" ${st(2)}/><rect x="20" y="24" width="20" height="18" rx="4" fill="#fff6e8" ${st(2)}/><path d="M8 68 q5 5 11 0 q5 5 11 0 q5 5 11 0 q5 5 11 0 M14 48 q4 4 8 0 q4 4 8 0 q4 4 8 0 q4 4 8 0" fill="none" stroke="#e0709a" stroke-width="2"/><circle cx="30" cy="18" r="5" fill="#e0475a" ${st(1.4)}/><path d="M30 13 q2 -5 6 -6" stroke="#5aa05a" stroke-width="1.6" fill="none"/></svg>`],
    ['wb-mixer', 'Pink stand mixer', 'floor', 12, () => `<svg viewBox="0 0 60 80">${shadow(30, 76, 20)}<rect x="10" y="64" width="40" height="10" rx="3" fill="#ff8fb1" ${st(2)}/><path d="M38 64 V22 Q38 12 28 12 H14 Q8 12 8 20 V30 Q8 36 16 36 H38" fill="#ff8fb1" ${st(2)}/><path d="M16 44 H44 L40 62 H20Z" fill="#e8e0f0" ${st(1.8)}/><path d="M24 36 V48" ${st(1.6)}/><circle cx="14" cy="22" r="2" fill="#fff"/></svg>`],
    ['wb-sign', 'Bake-off chalkboard', 'floor', 14, () => `<svg viewBox="0 0 60 90">${shadow(30, 86, 20)}<path d="M14 84 L22 20 M46 84 L38 20" stroke="#b4835a" stroke-width="3" stroke-linecap="round"/><rect x="6" y="14" width="48" height="40" rx="4" fill="#3d4a3d" ${st(2.2)}/><text x="30" y="30" font-family="sans-serif" font-weight="800" font-size="8" fill="#fff" text-anchor="middle">BAKE</text><text x="30" y="42" font-family="sans-serif" font-weight="800" font-size="8" fill="#ffb3c7" text-anchor="middle">OFF!</text><circle cx="15" cy="48" r="2.5" fill="#ffd86b"/><circle cx="45" cy="48" r="2.5" fill="#ffd86b"/></svg>`],
  ],
  toyfair: [
    ['wt-balloons', 'Fair balloon bunch', 'floor', 12, () => `<svg viewBox="0 0 60 100">${shadow(30, 96, 10)}${[[18, 22, '#ff8fb1'], [40, 18, '#6f8ff0'], [30, 36, '#ffd86b'], [14, 44, '#8fcf98'], [44, 42, '#c6a8f0']].map(([x, y, c]) => `<path d="M${x} ${y + 12} Q${(x + 30) / 2} ${(y + 92) / 2} 30 92" stroke="${OUT}" stroke-width="1" fill="none"/><ellipse cx="${x}" cy="${y}" rx="10" ry="12" fill="${c}" ${st(1.6)}/><path d="M${x - 4} ${y - 5} q2 -3 5 -3" stroke="#fff" stroke-width="2" fill="none"/>`).join('')}<rect x="24" y="88" width="12" height="8" rx="2" fill="#b4835a" ${st(1.4)}/></svg>`],
    ['wt-carousel', 'Tiny carousel', 'floor', 20, () => `<svg viewBox="0 0 80 90">${shadow(40, 86, 32)}<path d="M8 30 L40 8 L72 30Z" fill="#ff8fb1" ${st(2.2)}/><path d="M8 30 q8 6 16 0 q8 6 16 0 q8 6 16 0 q8 6 16 0" fill="#fff" ${st(1.6)}/><circle cx="40" cy="7" r="3" fill="#ffd86b" ${st(1.2)}/><path d="M22 34 V70 M40 34 V70 M58 34 V70" stroke="#ffd86b" stroke-width="2.4"/><ellipse cx="40" cy="74" rx="34" ry="9" fill="#fff6e8" ${st(2.2)}/>${[22, 40, 58].map((x, i) => `<ellipse cx="${x}" cy="${54 - (i % 2) * 6}" rx="7" ry="5" fill="${['#fff', '#c6a8f0', '#9fd8c4'][i]}" ${st(1.4)}/><circle cx="${x + 6}" cy="${50 - (i % 2) * 6}" r="3" fill="${['#fff', '#c6a8f0', '#9fd8c4'][i]}" ${st(1.2)}/>`).join('')}</svg>`],
    ['wt-windup', 'Wind-up cow toy', 'floor', 10, () => `<svg viewBox="0 0 50 50">${shadow(25, 46, 16)}<ellipse cx="24" cy="30" rx="16" ry="11" fill="#fff" ${st(2)}/><circle cx="18" cy="28" r="3" fill="${OUT}"/><circle cx="29" cy="33" r="2.5" fill="${OUT}"/><ellipse cx="38" cy="22" rx="8" ry="7" fill="#fff" ${st(1.8)}/><ellipse cx="43" cy="25" rx="4" ry="3" fill="#ffc9dc" ${st(1.2)}/><path d="M12 40 v5 M20 40 v5 M28 40 v5 M34 40 v5" ${st(2)}/><path d="M8 26 h-5 M3 22 v8 M0 22 h6 M0 30 h6" stroke="#ffd86b" stroke-width="2.4" stroke-linecap="round"/></svg>`],
    ['wt-pennants', 'Toy fair pennants', 'wall', 30, () => `<svg viewBox="0 0 120 30"><path d="M2 4 Q60 20 118 4" stroke="${OUT}" stroke-width="1.6" fill="none"/>${[14, 34, 54, 74, 94, 110].map((x, i) => { const y = 4 + 13 * Math.sin((x / 120) * Math.PI); return `<path d="M${x - 7} ${y} L${x + 7} ${y} L${x} ${y + 13}Z" fill="${['#6f8ff0', '#ffd86b', '#ff8fb1', '#8fcf98'][i % 4]}" ${st(1.4)}/><circle cx="${x}" cy="${y + 4}" r="1.8" fill="#fff"/>`; }).join('')}</svg>`],
  ],
  lantern: [
    ['wl-string', 'Paper lantern string', 'wall', 30, () => `<svg viewBox="0 0 120 34"><path d="M2 4 Q60 16 118 4" stroke="${OUT}" stroke-width="1.4" fill="none"/>${[16, 40, 64, 88, 108].map((x, i) => { const y = 4 + 10 * Math.sin((x / 120) * Math.PI); return `<path d="M${x} ${y} v3" ${st(1.2)}/><ellipse cx="${x}" cy="${y + 12}" rx="7" ry="9" fill="${['#ff8f6b', '#ffd86b', '#ff8fb1'][i % 3]}" ${st(1.4)}/><path d="M${x - 7} ${y + 12} h14" stroke="${OUT}" stroke-width=".8"/><rect x="${x - 3}" y="${y + 20}" width="6" height="2" fill="${OUT}"/>`; }).join('')}</svg>`],
    ['wl-floorlamp', 'Big paper lantern', 'floor', 12, () => `<svg viewBox="0 0 50 90">${shadow(25, 86, 14)}<path d="M25 86 V20" stroke="#b4835a" stroke-width="2.4"/><path d="M14 84 H36" ${st(2.4)}/><ellipse cx="25" cy="34" rx="16" ry="20" fill="#ffd86b" ${st(2)}/><path d="M9 28 Q25 32 41 28 M9 40 Q25 44 41 40" stroke="#e8a865" stroke-width="1.4" fill="none"/><rect x="18" y="12" width="14" height="4" rx="1.5" fill="#e0475a" ${st(1.2)}/><rect x="18" y="52" width="14" height="4" rx="1.5" fill="#e0475a" ${st(1.2)}/><ellipse cx="25" cy="34" rx="7" ry="10" fill="#fff6c2" opacity=".7"/></svg>`],
    ['wl-cocoa', 'Lantern cocoa stand', 'floor', 20, () => `<svg viewBox="0 0 80 80">${shadow(40, 76, 30)}<rect x="10" y="40" width="60" height="32" rx="4" fill="#b4835a" ${st(2)}/><path d="M6 24 H74 L68 34 H12Z" fill="#3b4a8c" ${st(2)}/><path d="M14 34 V40 M66 34 V40" ${st(1.8)}/>${[24, 40, 56].map((x) => `<rect x="${x - 6}" y="28" width="12" height="13" rx="2" fill="#fff6e8" ${st(1.4)}/><path d="M${x - 3} 24 q2 -4 0 -8 M${x + 3} 24 q2 -4 0 -8" stroke="#c9b8e8" stroke-width="1.4" fill="none"/>`).join('')}<circle cx="16" cy="18" r="4" fill="#ffd86b" ${st(1.2)}/><circle cx="64" cy="18" r="4" fill="#ff8f6b" ${st(1.2)}/></svg>`],
    ['wl-stars', 'Starry night window', 'wall', 14, () => `<svg viewBox="0 0 60 60"><rect x="4" y="4" width="52" height="52" rx="26" fill="#2c3770" ${st(2.4)}/>${[[18, 20, 3], [38, 16, 2.4], [30, 32, 3.6], [16, 40, 2], [44, 38, 2.6]].map(([x, y, r]) => star(x, y, r)).join('')}<circle cx="42" cy="24" r="6" fill="#fff6c2"/><circle cx="45" cy="22" r="5" fill="#2c3770"/><path d="M30 4 V56 M4 30 H56" stroke="${OUT}" stroke-width="1.6"/></svg>`],
  ],
};

// Register the pieces as furniture (they live in their own festival set in the furniture shop,
// which appears once you buy your first piece).
for (const fest of ALL_FESTIVALS) {
  const setId = `fest-${fest.id}`;
  if (!SETS.find((x) => x.id === setId)) SETS.push({ id: setId, name: `${fest.name} set`, secret: true });
  ITEMS[fest.id].forEach(([id, name, kind, w, svg], i) => {
    if (!FURNITURE.find((f) => f.id === id)) FURNITURE.push({ id, name, set: setId, kind, hearts: 0, w, secret: true, fest: fest.id, tokens: (fest.weekend ? FAIR_PRICES : PRICES)[i] });
    F2[id] = svg;
  });
}
export const festTag = (f) => { const fest = ALL_FESTIVALS.find((x) => x.id === f.fest); return fest ? `${fest.token} ${fest.name}` : ''; };

function myTokens(fest) {
  const s = G.state; const stt = festState(s);
  if (stt.key !== festKey(fest)) Object.assign(stt, { key: festKey(fest), tokens: 0, earned: 0 });
  return stt;
}

// ---------- banner and weather ----------
export function renderFest() {
  const fest = festivalNow();
  const bar = $('#festBar');
  if (!bar) return;
  document.body.dataset.fest = fest ? fest.id : '';
  bar.classList.toggle('hidden', !fest);
  renderFx(fest);
  if (!fest) return;
  const s = G.state; const stt = myTokens(fest);
  // A little gift on each day of the festival.
  if (stt.dayGift !== dayKey() && s.settings.tourDone) {
    stt.dayGift = dayKey(); giveTokens(s, 5); save();
    setTimeout(() => toast(`${fest.token} The <b>${esc(fest.name)}</b> is on! Here are <b>5 ${esc(fest.tokenName)}</b> to spend at the festival stall.`, 4200), 2500);
  }
  const days = festivalDaysLeft(fest);
  const html = `<span class="fb-tok">${fest.token}</span><b>${esc(fest.name)}</b><span class="fb-count">${stt.tokens} ${fest.token}</span><span class="fb-days">${days} day${days === 1 ? '' : 's'} left</span><span class="fb-go">›</span>`;
  if (bar.dataset.html !== html) {
    if (bar.dataset.html && +bar.dataset.tokens < stt.tokens) { bar.classList.remove('bump'); void bar.offsetWidth; bar.classList.add('bump'); }
    bar.innerHTML = html; bar.dataset.html = html; bar.dataset.tokens = stt.tokens;
  }
}

function renderFx(fest) {
  const scene = $('#scene'); if (!scene) return;
  let fx = $('#festFx');
  const want = fest ? fest.fx : '';
  if (!want) { if (fx) fx.remove(); return; }
  if (fx && fx.dataset.fx === want) return;
  if (!fx) { fx = document.createElement('div'); fx.id = 'festFx'; fx.className = 'fest-fx'; fx.setAttribute('aria-hidden', 'true'); scene.appendChild(fx); }
  fx.dataset.fx = want;
  fx.innerHTML = Array.from({ length: 9 }, (_, i) => `<span style="left:${(i * 11 + 4) % 100}%;animation-delay:${(i * 1.7) % 9}s;animation-duration:${9 + (i % 4) * 2}s;font-size:${10 + (i % 3) * 3}px">${want}</span>`).join('');
}

// ---------- the festival stall ----------
export function openStall() {
  const fest = festivalNow(); if (!fest) return;
  const s = G.state; const stt = myTokens(fest);
  const items = FURNITURE.filter((f) => f.fest === fest.id);
  const owned = (f) => (s.apartment.owned[f.id] || 0) > 0;
  const all = items.every(owned);
  const rate = swapRate(s);
  const qb = questBlock();
  const m = openModal(`<h2>${fest.token} ${esc(fest.name)}</h2>
    <p style="text-align:center">${esc(fest.blurb)}</p>
    <div class="away-total"><div class="lbl">Your ${esc(fest.tokenName)}</div><div class="amt">${fest.token} ${stt.tokens}</div><div class="sub">${festivalDaysLeft(fest)} days left</div></div>
    ${qb.html}
    <p class="hint" style="text-align:center">${festNote()}</p>
    <div class="swatch-head">The festival stall</div>
    <div class="fest-grid">${items.map((f) => `<div class="fest-item ${owned(f) ? 'owned' : ''}"><div class="fest-art">${F2[f.id]()}</div><b>${esc(f.name)}</b>
      ${owned(f) ? '<span class="secret-tag">Owned ✓</span>' : `<button class="buy pink" data-fbuy="${f.id}" ${stt.tokens < f.tokens ? 'disabled' : ''}>${fest.token} ${f.tokens}</button>`}</div>`).join('')}</div>
    <p class="small" style="text-align:center">${all ? 'You have the whole set! Place every piece in your apartment for the set bonus.' : `Pieces go to your apartment Storage. Collect all ${items.length} and place them for a set bonus.`}</p>
    <div class="swatch-head">Trade ${esc(fest.tokenName)} for coins</div>
    <div class="row fest-swap"><div class="grow"><div class="name">${fest.token} 1 = ${money(rate)}</div><div class="sub">Spare ${esc(fest.tokenName)} melt away when the festival ends, so trade any extras for coins.</div></div></div>
    <div class="fest-swap-btns">${[1, 10].map((n) => `<button class="pill" data-fswap="${n}" ${stt.tokens < n ? 'disabled' : ''}>Trade ${n}<small>${money(rate * n)}</small></button>`).join('')}<button class="buy pink" data-fswap="${stt.tokens}" ${stt.tokens < 1 ? 'disabled' : ''}>Trade all ${stt.tokens}<small>${money(rate * stt.tokens)}</small></button></div>
    <div class="swatch-head">How to earn ${esc(fest.tokenName)}</div>
    <ul class="fest-how"><li>📚 Some bookshop sales, and every Milk Churn collect</li><li>🌱 Every flower you pick on the patio</li><li>🌷 Some Flower Shop sales</li><li>🐾 Every Pet Shop adoption</li><li>🎁 A gift of 5 each day of the festival</li></ul>
    <div class="btns"><button class="pill" id="festClose">Close</button></div>`);
  m.querySelector('#festClose').onclick = closeModal;
  qb.bind(m, () => { renderFest(); openStall(); });
  m.querySelectorAll('[data-fbuy]').forEach((b) => { b.onclick = () => buyFest(b.dataset.fbuy); });
  m.querySelectorAll('[data-fswap]').forEach((b) => { b.onclick = () => swapTokens(+b.dataset.fswap); });
}

// Spare tokens trade for coins: about 20 seconds of your active bookshop earnings each
// (Festival gingerbread sells 10 for 4 minutes' worth), never less than $20.
export const swapRate = (s) => Math.max(20, Math.round(E.activeMoneyPerMinute(s) * 0.3));
function swapTokens(n) {
  const fest = festivalNow(); if (!fest) return;
  const s = G.state; const stt = myTokens(fest);
  n = Math.floor(n);
  if (!(n > 0) || stt.tokens < n) return;
  const coins = swapRate(s) * n;
  stt.tokens -= n;
  earn(coins);
  play('coin');
  save(); changed('money'); renderFest();
  openStall();
  toast(`Traded ${n} ${fest.token} for <b>${money(coins)}</b>!`, 2600);
}

function buyFest(id) {
  const fest = festivalNow(); if (!fest) return;
  const s = G.state; const stt = myTokens(fest);
  const f = FURNITURE.find((x) => x.id === id);
  if (!f || stt.tokens < f.tokens || s.apartment.owned[id] > 0) return;
  stt.tokens -= f.tokens;
  s.apartment.owned[id] = 1;
  s.secrets = s.secrets || {}; s.secrets[f.set] = s.secrets[f.set] || Date.now();
  play('yay'); confetti(30);
  save(); changed('apartment'); renderFest();
  openStall();
  toast(`<b>${esc(f.name)}</b> is in your apartment Storage!`, 3000);
}

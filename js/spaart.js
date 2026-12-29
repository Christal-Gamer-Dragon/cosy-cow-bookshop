// Drawings for the Clover spa: herbs, treats, the light in each room, a cow's back on the massage table, the
// bath from above, big hooves, hairdos and robes. Everything is drawn round the same soft brown outline.
import { O, st, heart, flower, star, cowAt } from './hospitalart.js?v=202612290040';
import { MASKS, BOMBS, POLISH, STREAKS } from './spadata.js?v=202612290040';

export { O, st, heart, flower, star, cowAt };
export const svg = (inner, vb = '0 0 48 48') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
export const clover = (x, y, s, c = '#7cc97a') => `<g transform="translate(${x} ${y}) scale(${s / 24})"><path d="M1 3 Q2 10 7 13" fill="none" ${st(2)}/>${[45, 135, 225, 315].map((r) => `<path d="M0 0 C-9 -3 -8 -12 -2.5 -11 Q0 -10.5 0 -8.5 Q0 -10.5 2.5 -11 C8 -12 9 -3 0 0Z" transform="rotate(${r})" fill="${c}" ${st(1.7)}/>`).join('')}</g>`;
export const lotus = (x, y, s, c = '#ffb3cf', w = 1.8) => `<g transform="translate(${x} ${y}) scale(${s / 40})" fill="${c}" ${st(w * 40 / s / 1.4)}><path d="M0 12 C-22 14 -24 2 -21 -4 C-12 -4 -4 4 0 12Z M0 12 C22 14 24 2 21 -4 C12 -4 4 4 0 12Z"/><path d="M0 12 C-15 8 -16 -8 -11 -13 C-4 -9 0 0 0 12Z M0 12 C15 8 16 -8 11 -13 C4 -9 0 0 0 12Z"/><path d="M0 12 C-8 4 -8 -12 0 -19 C8 -12 8 4 0 12Z"/></g>`;
export const gem = (x, y, s, c = '#9fe3f5') => `<g transform="translate(${x} ${y}) scale(${s / 20})"><path d="M-6 -7 H6 L10 -1 L0 10 L-10 -1Z" fill="${c}" ${st(2)}/><path d="M-10 -1 H10 M-4 -1 L0 9 L4 -1 L0 -7Z" fill="#fff" fill-opacity=".55" ${st(1)}/></g>`;
export const duck = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s / 30})"><path d="M-14 4 Q-13 -3 -5 -2 Q-7 -14 3 -14 Q12 -13 10 -3 Q16 0 13 6 Q10 12 -1 12 Q-13 12 -14 4Z" fill="#ffd94f" ${st(2.2)}/><path d="M10 -8 l8 3 l-8 3.500Z" fill="#ff9a4d" ${st(1.8)}/><circle cx="5" cy="-8" r="1.7" fill="${O}"/><path d="M-7 4 q4 5 9 1" fill="none" ${st(1.8)}/></g>`;

// ---------- herbs ----------
const HERB = {
  mint: `<path d="M24 45 V18" ${st(2.4)}/><path d="M24 29 C10 30 6 19 8 12 C19 11 25 19 24 29Z M24 38 C38 39 43 29 41 21 C29 21 23 28 24 38Z M24 20 C17 14 19 6 24 3 C29 6 31 14 24 20Z" fill="#83d6ab" ${st()}/><path d="M12 16 L21 26 M37 25 L27 35 M24 8 V16" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  cucumber: `<path d="M8 33 Q5 25 14 19 L29 8 Q37 3 42 10 Q46 17 39 23 L23 36 Q14 42 8 33Z" fill="#7cc97a" ${st()}/><path d="M15 25 L33 11 M19 32 L38 17" stroke="#a9e3a4" stroke-width="2.6" stroke-linecap="round"/><circle cx="14" cy="34" r="9.5" fill="#e9f8d8" ${st()}/><path d="M14 28.5 v.1 M9.5 32 v.1 M18.5 32 v.1 M11.5 37.5 v.1 M16.5 37.5 v.1" stroke="#9fce86" stroke-width="3" stroke-linecap="round"/>`,
  lavender: [[14, 8, -10], [24, 3, 0], [34, 8, 10]].map(([x, y, r]) => `<g transform="rotate(${r} 24 44)"><path d="M${x} 45 V20" stroke="#7fb77a" stroke-width="2.6"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="${x - 3}" cy="${y + 4 + i * 5}" rx="3.6" ry="3" fill="#b79be8" ${st(1.2)}/><ellipse cx="${x + 3}" cy="${y + 4 + i * 5}" rx="3.6" ry="3" fill="#cdb8f5" ${st(1.2)}/>`).join('')}<ellipse cx="${x}" cy="${y}" rx="3" ry="3.4" fill="#cdb8f5" ${st(1.2)}/></g>`).join(''),
  rose: `<path d="M24 46 V27" ${st(2.6)}/><path d="M24 40 C15 41 11 36 12 31 C19 30 24 34 24 40Z M24 43 C32 43 36 39 36 34 C29 33 24 37 24 43Z" fill="#8fcf98" ${st(1.7)}/><circle cx="24" cy="17" r="13.5" fill="#ff8fb1" ${st()}/><path d="M24 10 q7 0 6 7 q-1 6 -8 5 q-5 -1 -4 -6 q2 -4 6 -2 q3 2 0 5 M12 20 q5 9 15 9 M36 14 q1 8 -6 13" fill="none" stroke="#c9486f" stroke-width="2" stroke-linecap="round"/>`,
  daisy: `<path d="M17 45 Q18 32 17 22 M31 46 Q31 38 33 30" ${st(2.4)} fill="none"/><path d="M17 38 q-9 0 -10 -7 q8 0 10 7Z" fill="#8fcf98" ${st(1.5)}/>${flower(17, 15, 14, '#fff', '#ffd36e', 1.7)}${flower(34, 26, 10, '#fff', '#ffd36e', 1.5)}`,
  aloe: `<path d="M24 38 C10 32 5 20 6 9 C15 14 22 24 24 38 C16 24 19 8 24 2 C29 8 32 24 24 38 C26 24 33 14 42 9 C43 20 38 32 24 38Z" fill="#8ad3a8" ${st()}/><path d="M12 18 l3 3 M36 18 l-3 3 M24 10 v5 M17 27 l2 3 M31 27 l-2 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M15 35 H33 L30 46 H18Z" fill="#ffb48a" ${st()}/>`,
};
export const herbSVG = (k) => svg(HERB[k]);
export const herbAt = (k, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 48 48" overflow="visible">${HERB[k]}</svg>`;

// ---------- things to bring a guest ----------
const cup = (c, inside) => `<path d="M35 22 q9 0 8 7 q-1 7 -10 7" fill="none" ${st(3)}/><path d="M8 18 H36 V31 Q36 41 26 41 H18 Q8 41 8 31Z" fill="${c}" ${st()}/><ellipse cx="22" cy="18" rx="14" ry="4.6" fill="${inside}" ${st()}/><path d="M17 10 q-3 -3 0 -7 M26 10 q-3 -3 0 -7" stroke="#c9b3a6" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const TREAT = {
  tea: `${cup('#bfe8d6', '#d9b45e')}${clover(22, 31, 13)}`,
  slippers: [[2, 8], [20, 14]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M3 22 Q0 6 12 5 Q23 4 24 16 Q25 26 14 26 Q4 27 3 22Z" fill="#ffc9dc" ${st()}/><path d="M4 13 Q13 7 24 14 L24 19 Q13 13 3 19Z" fill="#fff" ${st(1.6)}/>${heart(14, 20.5, 7, '#ff7d9c')}</g>`).join(''),
  book: `<path d="M24 13 C18 8 10 8 5 10 V38 C10 36 18 36 24 41 C30 36 38 36 43 38 V10 C38 8 30 8 24 13Z" fill="#fffaf0" ${st()}/><path d="M24 13 V41" ${st(1.6)}/><path d="M10 17 q5 -1 9 1 M10 23 q5 -1 9 1 M29 24 q5 -2 9 -1" stroke="#cbb3a6" stroke-width="1.8" stroke-linecap="round" fill="none"/>${heart(34, 17, 8, '#ff7d9c')}`,
  cookie: `<circle cx="24" cy="25" r="17" fill="#e8b877" ${st()}/>${[[17, 19], [28, 17], [33, 27], [22, 30], [15, 28], [28, 36]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.2" fill="#fff1d2" ${st(1.1)}/>`).join('')}`,
  water: `<path d="M12 10 H36 L33 42 H15Z" fill="#f3fbff" ${st()}/><path d="M13.4 20 H34.6 L32.6 40.5 H15.400Z" fill="#c4ebf5"/><circle cx="24" cy="29" r="7" fill="#ffe25e" ${st(1.5)}/><path d="M24 23.5 v11 M18.5 29 h11" stroke="#fff" stroke-width="1.5"/><path d="M12 10 H36 L33 42 H15Z" fill="none" ${st()}/><path d="M29 14 L34 3" stroke="#7cc97a" stroke-width="3" stroke-linecap="round"/>`,
  duck: duck(23, 26, 40),
  towel: `<rect x="6" y="27" width="36" height="14" rx="7" fill="#fff" ${st()}/><path d="M36 30 q-7 4 0 8" fill="none" ${st(1.6)}/><rect x="9" y="13" width="30" height="14" rx="7" fill="#ffc9dc" ${st()}/><path d="M33 16 q-7 4 0 8" fill="none" ${st(1.6)}/>${flower(17, 11, 7, '#fff', '#ffd36e', 1.2)}`,
  juice: `<path d="M12 16 H36 L32 40 Q24 44 16 40Z" fill="#ff8fb1" ${st()}/><path d="M12.5 19 H35.5 L35 23 Q24 27 13 23Z" fill="#ffc4d6"/><path d="M27 18 L31 4" ${st(2)}/><path d="M18 9 Q29 -2 41 9 Q36 7 33 9 Q30 7 26 9 Q22 7 18 9Z" fill="#ffd36e" ${st(1.7)}/><circle cx="12" cy="16" r="5" fill="#ee5766" ${st(1.6)}/>`,
  petals: [[14, 14, -30, '#ff9fc0'], [32, 12, 40, '#ffc4d8'], [24, 28, 5, '#ff7da5'], [11, 34, 60, '#ffc4d8'], [37, 34, -40, '#ff9fc0']].map(([x, y, r, c]) => `<path d="M0 -8 C8 -6 8 6 0 9 C-8 6 -8 -6 0 -8Z" transform="translate(${x} ${y}) rotate(${r})" fill="${c}" ${st(1.7)}/>`).join(''),
};
export const treatSVG = (k) => svg(TREAT[k]);
export const treatAt = (k, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 48 48">${TREAT[k]}</svg>`;

// ---------- the mood: what to pick from ----------
const vial = (c, k) => `<path d="M17 6 H31 V14 Q40 19 40 29 Q40 44 24 44 Q8 44 8 29 Q8 19 17 14Z" fill="#fff" ${st()}/><path d="M9.5 27 q7 -4 14.5 0 t14.5 0 Q39 42.5 24 42.5 Q9 42.5 9.5 27Z" fill="${c}"/><rect x="15" y="2" width="18" height="7" rx="2.5" fill="#e3b47c" ${st(1.7)}/>${k}`;
const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="spa-flame" d="M0 0 Q-5 -4 -3 -9 Q-1 -11 0 -16 Q5 -10 4 -5 Q4 -1 0 0Z" fill="#ffb03c" stroke="#e0862e" stroke-width="1.2"/><path d="M0 -1 q-2 -3 0 -6 q3 3 0 6Z" fill="#fff3b0"/></g>`;
const MOODS = {
  'scent.lavender': vial('#c6adf0', herbAt('lavender', 15, 20, 18)), 'scent.rose': vial('#ffb3c9', herbAt('rose', 15, 20, 18)), 'scent.mint': vial('#a5e6c6', herbAt('mint', 15, 20, 18)),
  'scent.citrus': vial('#ffd08a', `<circle cx="24" cy="30" r="8" fill="#ffa53c" ${st(1.5)}/><path d="M24 24 v12 M18.8 27 l10.4 6 M18.8 33 l10.4 -6" stroke="#ffe3b5" stroke-width="1.5"/>`),
  'sound.waves': `<path d="M4 30 Q8 8 25 9 Q37 11 36 21 Q29 15 24 21 Q21 28 31 32 H44 V42 H4Z" fill="#7fcbe8" ${st()}/><path d="M12 27 Q15 15 25 15 M7 36 q6 -4 12 0 t12 0 t12 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  'sound.birds': `<path d="M8 30 Q9 14 24 14 Q31 7 38 14 L45 17 L38 20 Q38 36 22 37 Q14 37 8 30Z" fill="#8fc9f0" ${st()}/><path d="M8 30 L2 24 M17 25 q7 -6 12 1 q-5 7 -12 -1Z" fill="#c4e4fa" ${st(1.8)}/><circle cx="33" cy="16" r="1.9" fill="${O}"/><path d="M20 37 v6 M27 36 v7" ${st(2)}/>`,
  'sound.harp': `<path d="M12 42 Q8 10 14 6 Q22 10 28 9 Q38 8 40 16 Q40 30 18 42Z" fill="#fff6dc" ${st(4.6)}/><path d="M12 42 Q8 10 14 6 Q22 10 28 9 Q38 8 40 16 Q40 30 18 42Z" fill="none" stroke="#ffc94f" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 10 V38 M23 12 V35 M28 12 V31 M33 12 V26" stroke="#c79a3a" stroke-width="1.5"/>`,
  'sound.rain': `<path d="M12 26 Q3 25 5 17 Q8 11 14 13 Q17 4 27 6 Q34 8 34 14 Q44 13 43 21 Q42 26 35 26Z" fill="#dfeaf5" ${st()}/>${[[14, 32], [24, 35], [34, 32], [19, 42], [30, 43]].map(([x, y]) => `<path d="M${x} ${y - 4} q-4 6 0 7 q4 -1 0 -7Z" fill="#7fc2f0" ${st(1.2)}/>`).join('')}`,
  'light.candle': `<rect x="6" y="26" width="13" height="18" rx="3" fill="#fff6e8" ${st()}/><rect x="18" y="18" width="14" height="26" rx="3" fill="#ffe3ec" ${st()}/><rect x="31" y="30" width="12" height="14" rx="3" fill="#fff6e8" ${st()}/>${flame(12.5, 25, 0.9)}${flame(25, 17, 1)}${flame(37, 29, 0.8)}`,
  'light.stars': `<rect x="4" y="4" width="40" height="40" rx="12" fill="#3b4479" ${st()}/><path d="M29 12 A12 12 0 1 0 36 29 A10 10 0 0 1 29 12Z" fill="#ffe9a8" ${st(1.5)}/>${star(13, 14, 4, '#fff', 0.8)}${star(37, 13, 3, '#fff', 0.8)}${star(12, 34, 3, '#fff', 0.8)}`,
  'light.sun': `${Array.from({ length: 8 }, (_, i) => `<path d="M24 4 V10" stroke="#f0a93c" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 45} 24 24)"/>`).join('')}<circle cx="24" cy="24" r="11" fill="#ffd95e" ${st()}/><path d="M20 23 q1 -2 2.5 0 M26 23 q1 -2 2.5 0 M21 27 q3 3 6 0" fill="none" ${st(1.5)}/>`,
  'light.sunset': `<clipPath id="spaSet"><circle cx="24" cy="24" r="19"/></clipPath><g clip-path="url(#spaSet)"><rect width="48" height="48" fill="#ffb3b8"/><rect y="14" width="48" height="12" fill="#ffcfae"/><circle cx="24" cy="28" r="10" fill="#ff8a70"/><rect y="29" width="48" height="20" fill="#b69be0"/><path d="M14 34 h20 M18 39 h12" stroke="#ffcfae" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="24" cy="24" r="19" fill="none" ${st()}/>`,
};
export const moodSVG = (row, k) => svg(MOODS[`${row}.${k}`]);

// ---------- the treatment room ----------
const LIGHT = {
  candle: { wall: '#fbe6cb', tile: '#f4d6b0', floor: '#dcae84', trim: '#fff6e8', win: ['#6a5a8c', '#4d4474'] }, stars: { wall: '#454e88', tile: '#525c9b', floor: '#363e70', trim: '#7d87c4', win: ['#232a57', '#2f3870'] },
  sun: { wall: '#fff7da', tile: '#fcecb6', floor: '#eccb96', trim: '#fff', win: ['#bfe8fa', '#a8dc8f'] }, sunset: { wall: '#ffe0dc', tile: '#fccbcb', floor: '#d9a3b8', trim: '#fff3ee', win: ['#ffb7a8', '#a88ad0'] },
};
const WISP = { lavender: '#c9b2f5', rose: '#ffabc6', mint: '#9be0c0', citrus: '#ffc87d' };
// The room as she likes it. mood: { scent, sound, light }.
export function roomBack(mood = {}, wood = false) {
  const l = LIGHT[mood.light] || LIGHT.sun; const night = mood.light === 'stars'; const wisp = WISP[mood.scent] || '#ffffff';
  let g = `<rect x="-300" y="-300" width="800" height="900" fill="${wood ? '#e2b27e' : l.wall}"/>`;
  if (wood) g += Array.from({ length: 16 }, (_, i) => `<path d="M-300 ${-90 + i * 19} H500" stroke="#b98552" stroke-width="1.5"/>`).join('') + `<rect x="-300" y="-300" width="800" height="900" fill="${l.wall}" opacity=".28"/>`;
  else g += `<g fill="none" stroke="${l.tile}" stroke-width="2.4">${Array.from({ length: 9 }, (_, r) => Array.from({ length: 17 }, (_, i) => `<path d="M${-70 + i * 22 + (r % 2) * 11} ${-60 + r * 24} q11 19 22 0"/>`).join('')).join('')}</g>`;
  g += `<rect x="-300" y="176" width="800" height="400" fill="${l.floor}"/><path d="M-300 173 H500" stroke="${l.trim}" stroke-width="8"/><path d="M-300 178 H500" stroke="${O}" stroke-width="1.2" opacity=".5"/>`;
  // A round window, and a shelf with towels and candles.
  g += `<clipPath id="spaWin"><circle cx="25" cy="20" r="21"/></clipPath><g clip-path="url(#spaWin)"><rect x="0" y="-6" width="50" height="52" fill="${l.win[0]}"/><path d="M0 28 q12 -9 25 0 t25 0 V50 H0Z" fill="${l.win[1]}"/>${night || mood.light === 'candle' ? `<circle cx="33" cy="12" r="6" fill="#ffe9a8"/>${star(15, 10, 2.6, '#fff', 0.5)}${star(24, 20, 2, '#fff', 0.5)}` : mood.light === 'sunset' ? '<circle cx="25" cy="27" r="9" fill="#ff7f63"/><path d="M0 28 q12 -9 25 0 t25 0 V50 H0Z" fill="#a88ad0" opacity=".85"/>' : '<circle cx="35" cy="11" r="6" fill="#ffd95e"/>'}</g><circle cx="25" cy="20" r="21" fill="none" stroke="${O}" stroke-width="7"/><circle cx="25" cy="20" r="21" fill="none" stroke="#fff" stroke-width="3.4"/>`;
  g += `<path d="M150 36 H204" stroke="${O}" stroke-width="5" stroke-linecap="round"/><rect x="152" y="23" width="21" height="6" rx="3" fill="#ffc9dc" ${st(1.3)}/><rect x="152" y="29" width="21" height="6" rx="3" fill="#fff" ${st(1.3)}/><rect x="178" y="22" width="8" height="12" rx="2" fill="#fff6e8" ${st(1.3)}/><rect x="189" y="17" width="8" height="17" rx="2" fill="#ffe3ec" ${st(1.3)}/>${mood.light === 'candle' || night ? `<circle cx="188" cy="12" r="26" fill="#ffd36e" opacity=".25"/>${flame(182, 21, 0.6)}${flame(193, 16, 0.7)}` : ''}`;
  if (night) g += [[-20, 10], [70, 4], [110, 18], [140, -14], [84, -24], [8, -30], [60, 30], [214, 60], [-16, 70]].map(([x, y], i) => `<g class="hsp-tw" style="animation-delay:${-i * 0.4}s">${star(x, y, 3, '#fff3b8', 0.4)}</g>`).join('');
  if (mood.light === 'sun') g += '<path d="M10 38 L40 38 L150 300 L20 300Z" fill="#fff6b8" opacity=".35"/>';
  if (mood.scent) g += `<g class="hsp-float" fill="none" stroke="${wisp}" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M6 168 q-9 -14 0 -28 t0 -28 M196 168 q9 -14 0 -28 t0 -28"/></g>`;
  return g;
}
export const scene = (inner, back) => `<svg class="hsp-scene spa-scene" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid meet">${back}${inner}</svg>`;

// ---------- the cow, big, from the front ----------
// Her own box is 100 x 112. This puts it in the middle of the stage at 1.9 times the size.
export const FX = 5; export const FY = 28; export const FS = 1.9;
export const onCow = (inner, cls = '') => `<g transform="translate(${FX} ${FY}) scale(${FS})" class="${cls}">${inner}</g>`;
export const wrapTowel = (c = '#fff') => `<path d="M30 84 Q50 90 70 84 Q74 92 71 101 Q50 107 29 101 Q26 92 30 84Z" fill="${c}" ${st(1.8)}/><path d="M31 88 Q50 94 69 88" fill="none" stroke="#ffc9dc" stroke-width="2"/>${clover(60, 95, 9)}`;
export const headband = (c = '#ffc9dc') => `<path d="M17 41 Q22 20 50 19 Q78 20 83 41 L77 45 Q72 29 50 29 Q28 29 23 45Z" fill="${c}" ${st(1.8)}/><path d="M27 31 q4 -4 8 -5 M42 24 q8 -1.5 16 0 M66 27 q4 2 7 5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M50 22 q-14 -13 -15 -1 q0 9 15 3 q15 6 15 -3 q-1 -12 -15 1Z" fill="${c}" ${st(1.8)}/><circle cx="50" cy="23" r="3.6" fill="#fff" ${st(1.5)}/>`;
export const robe = (c) => `<path d="M31 79 Q25 90 27 102 Q38 107 50 106 Q62 107 73 102 Q75 90 69 79 Q60 82 50 92 Q40 82 31 79Z" fill="${c}" ${st(1.8)}/><path d="M50 92 V106 M34 80 Q41 85 50 95 Q59 85 66 80" fill="none" ${st(1.5)}/><path d="M28 95 Q50 101 72 95" fill="none" stroke="#fff" stroke-width="3.2"/><path d="M28 95 Q50 101 72 95" fill="none" ${st(0.8)}/>${clover(63, 89, 8)}`;
export const FACE_HOLES = 'M35 41 a11 12 0 1 0 .1 0Z M65 41 a11 12 0 1 0 .1 0Z M50 58.5 a11.5 8.5 0 1 0 .1 0Z';
export const slice = (x, y, r = 10) => `<g transform="translate(${x} ${y}) scale(${r / 10})"><circle r="10" fill="#6dbb6b" ${st(1.4)}/><circle r="8" fill="#e6f7d0"/><circle r="4.6" fill="#d2efb8"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-3.6" rx=".9" ry="1.7" fill="#fff" stroke="#a5cf8b" stroke-width=".5" transform="rotate(${a})"/>`).join('')}</g>`;
export const maskSVG = (k) => svg(`<path d="M6 20 H42 L38 40 Q24 46 10 40Z" fill="#fff" ${st()}/><ellipse cx="24" cy="20" rx="18" ry="6.5" fill="${MASKS[k].c}" ${st()}/><path d="M13 20 q6 -4 11 0 t10 -1" fill="none" stroke="${MASKS[k].d}" stroke-width="2" stroke-linecap="round"/><path d="M29 18 L41 3" stroke="${O}" stroke-width="5.5" stroke-linecap="round"/><path d="M30 17 L41 3" stroke="#e3b47c" stroke-width="2.6" stroke-linecap="round"/>`);
export const bombAt = (k, x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 18})"><circle r="18" fill="${BOMBS[k].c}" ${st()}/><path d="M-18 1 Q0 9 18 1" fill="none" stroke="${BOMBS[k].d}" stroke-width="2.4"/>${{ rose: flower(-2, -5, 8, '#ff7da5', '#fff', 1), sea: star(-2, -6, 6, '#fff', 1), sun: '<circle cx="-2" cy="-6" r="5" fill="#ffb93c"/>', moon: '<path d="M2 -13 a7 7 0 1 0 4 10 a6 6 0 0 1 -4 -10Z" fill="#fff"/>', clover: clover(-1, -5, 14) }[k]}${[[-9, 9], [2, 12], [10, 8]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.5" fill="#fff"/>`).join('')}</g>`;
export const bombSVG = (k) => svg(bombAt(k, 24, 24, 20));

// ---------- lying on the massage table, from behind ----------
const blob = (cx, cy, rx, ry, c) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
export function cowBack(cow) {
  const base = cow.base || '#fff'; const spot = cow.spot || '#ffc4d8';
  return `<rect x="8" y="40" width="184" height="190" rx="30" fill="#e3b47c" ${st(2.6)}/><rect x="16" y="46" width="168" height="178" rx="26" fill="#fffaf3" ${st(2)}/>
    <g>${[[-1, 62], [1, 138]].map(([d, x]) => `<g transform="rotate(${d * 24} ${x} 56)"><ellipse cx="${x + d * 16}" cy="58" rx="22" ry="11" fill="${base}" ${st(2.4)}/><ellipse cx="${x + d * 18}" cy="58" rx="13" ry="6" fill="${cow.snout || '#ffd0dc'}"/></g><path d="M${100 + d * 24} 30 Q${100 + d * 34} 18 ${100 + d * 28} 6 Q${100 + d * 14} 14 ${100 + d * 14} 28Z" fill="#fff4d6" ${st(2.4)}/>`).join('')}</g>
    <clipPath id="spaBk"><path d="M100 84 C150 84 172 112 168 160 C166 196 150 214 100 214 C50 214 34 196 32 160 C28 112 50 84 100 84Z"/></clipPath>
    <ellipse cx="38" cy="126" rx="14" ry="26" transform="rotate(24 38 126)" fill="${base}" ${st(2.4)}/><ellipse cx="162" cy="126" rx="14" ry="26" transform="rotate(-24 162 126)" fill="${base}" ${st(2.4)}/>
    <path d="M100 84 C150 84 172 112 168 160 C166 196 150 214 100 214 C50 214 34 196 32 160 C28 112 50 84 100 84Z" fill="${base}" ${st(2.6)}/><g clip-path="url(#spaBk)">${blob(52, 110, 26, 18, spot)}${blob(150, 152, 24, 28, spot)}${blob(92, 186, 22, 16, spot)}</g>
    <ellipse cx="100" cy="58" rx="42" ry="37" fill="${base}" ${st(2.6)}/><path d="M62 44 Q70 21 100 21 Q130 21 138 44 Q134 66 122 58 Q116 74 104 62 Q94 78 86 62 Q74 70 62 44Z" fill="${spot}" ${st(2.2)}/>
    <path d="M100 84 C150 84 172 112 168 160 C166 196 150 214 100 214 C50 214 34 196 32 160 C28 112 50 84 100 84Z" fill="none" ${st(2.6)}/>
    <path d="M22 188 Q100 176 178 188 V218 Q100 234 22 218Z" fill="#c4ecd9" ${st(2.4)}/><path d="M23 195 Q100 183 177 195" fill="none" stroke="#fff" stroke-width="4"/>${clover(100, 208, 20, '#8fd39a')}`;
}
export const knotAt = (x, y, left) => `<g transform="translate(${x} ${y}) scale(${0.45 + left * 0.55})" opacity="${0.25 + left * 0.75}"><circle r="15" fill="#ff8fa3" opacity=".35"/><path d="M0 0 q4 -4 6 1 q0 7 -7 6 q-8 -2 -6 -9 q3 -8 12 -6 q8 3 7 11" fill="none" stroke="#d9536f" stroke-width="3" stroke-linecap="round"/></g>`;
export const stoneAt = (x, y, r, ghost = false) => (ghost ? `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.72}" fill="#fff" fill-opacity=".55" stroke="${O}" stroke-width="1.8" stroke-dasharray="4 3.5"/>` : `<g transform="translate(${x} ${y})"><ellipse rx="${r}" ry="${r * 0.72}" fill="#75707f" ${st(2.2)}/><path d="M${-r * 0.55} ${-r * 0.22} q${r * 0.3} ${-r * 0.28} ${r * 0.7} ${-r * 0.2}" stroke="#aaa5b5" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`);

// ---------- the bath, from above ----------
export const TUB = 'M100 74 C158 74 172 100 172 146 C172 206 150 226 100 226 C50 226 28 206 28 146 C28 100 42 74 100 74Z';
const headOnly = (cow, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 0.8}" viewBox="0 0 100 80">${cow.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
export { headOnly };
export function bathTop(cow, water = '#c9edf8', full = 1, toe = '#d9a0b4') {
  return `<path d="M100 60 C172 60 188 92 188 146 C188 220 160 240 100 240 C40 240 12 220 12 146 C12 92 28 60 100 60Z" fill="#fff" ${st(2.8)}/><path d="${TUB}" fill="#e9f1f6" ${st(1.8)}/><clipPath id="spaTub"><path d="${TUB}"/></clipPath>
    <g clip-path="url(#spaTub)"><path id="spaWater" d="${TUB}" fill="${water}" transform="translate(100 150) scale(${full}) translate(-100 -150)" ${st(1.2)}/></g><g id="spaIn" clip-path="url(#spaTub)"></g>
    ${[78, 122].map((x) => `<g><path d="M${x - 13} 226 V206 Q${x - 13} 194 ${x} 194 Q${x + 13} 194 ${x + 13} 206 V226" fill="#fffaf5" ${st(2.2)}/><path d="M${x - 13} 206 Q${x - 13} 194 ${x} 194 Q${x + 13} 194 ${x + 13} 206 Q${x} 211 ${x - 13} 206Z" fill="${toe}" ${st(2.2)}/><path d="M${x} 195 v11" ${st(1.8)}/></g>`).join('')}
    <path d="M100 224 C120 224 140 222 152 214 L162 228 Q140 240 100 240 Q60 240 38 228 L48 214 C60 222 80 224 100 224Z" fill="#fff" ${st(2.2)}/>${headOnly(cow, 42, -2, 116)}<path d="M52 89 Q100 101 148 89 Q152 99 146 103 Q100 113 54 103 Q48 99 52 89Z" fill="#c4ecd9" ${st(2)}/>`;
}

// ---------- hooves, close up ----------
export const TOES = [48, 80, 120, 152]; export const TOE_Y = 150;
export const toePath = (rough = 0) => { const b = 34; const j = (n) => (rough * n).toFixed(1); return `M-15 -26 Q-16 14 -13 ${b - 6} L-9 ${b - 2 - +j(7)} L-5 ${b + +j(5)} L-1 ${b + 1 - +j(8)} L4 ${b + 1 + +j(4)} L8 ${b - 1 - +j(7)} L13 ${b - 6} Q16 14 15 -26 Q0 -34 -15 -26Z`; };
export const POLISHED = 'M-15 -26 Q-16 14 -13 28 Q0 40 13 28 Q16 14 15 -26 Q0 -34 -15 -26Z';
export function hoovesBig(cow, toes) {
  const base = cow.base || '#fff'; const spot = cow.spot || '#ffc4d8';
  return `<ellipse cx="100" cy="190" rx="96" ry="26" fill="#ffc9dc" ${st(2.6)}/><path d="M14 180 Q100 160 186 180" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>${[[64, 0], [136, 1]].map(([x, n]) => `<g><path d="M${x - 36} 128 Q${x - 30} 60 ${x - 26} -200 H${x + 26} Q${x + 30} 60 ${x + 36} 128Z" fill="${base}" ${st(2.8)}/><path d="${n ? `M${x + 28} 20 q-24 8 -18 30 q8 16 22 8Z` : `M${x - 27} 52 q22 -2 22 16 q-4 18 -26 14Z`}" fill="${spot}"/><path d="M${x - 37} 124 q9 9 18 0 q9 9 19 0 q9 9 19 0 q9 9 18 0" fill="${base}" ${st(2.4)}/></g>`).join('')}
    <path d="M-300 -300 H500 V30 Q400 50 200 40 Q100 52 0 40 Q-200 50 -300 30Z" fill="#c4ecd9" ${st(2.6)}/><path d="M-300 22 Q-200 42 0 32 Q100 44 200 32 Q400 42 500 22" fill="none" stroke="#fff" stroke-width="5"/>${clover(100, 14, 26, '#8fd39a')}
    ${toes.map((t, i) => `<g data-toe="${i}" transform="translate(${TOES[i]} ${TOE_Y})">${t}</g>`).join('')}`;
}
export const gemAt = (k, x, y, s) => ({ heart: heart(x, y, s * 1.15, '#ff5c86', '#fff'), star: star(x, y, s * 0.62, '#ffd94f', 1), flower: flower(x, y, s * 0.6, '#fff', '#ffc94f', 0.9), clover: clover(x, y, s, '#7ad07a'), gem: gem(x, y, s * 0.9) })[k];
export const gemSVG = (k) => svg(gemAt(k, 12, 12, 18), '0 0 24 24');
export const polishSVG = (k) => svg(`<rect x="17" y="2" width="14" height="19" rx="3" fill="#5c4c55" ${st()}/><rect x="9" y="20" width="30" height="25" rx="8" fill="${POLISH[k]}" ${st()}/><path d="M15 27 v9" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".85"/>`);

// ---------- manes ----------
// back goes behind her, front goes on top. c is her own colour, s a streak or null.
export function hairdo(kind, c, s) {
  const q = s || c; const w = st(1.7); const curl = (x, y, r, k) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${k}" ${w}/><path d="M${-r * 0.4} ${r * 0.1} q0 ${-r * 0.6} ${r * 0.5} ${-r * 0.4} q${r * 0.4} ${r * 0.5} ${-r * 0.1} ${r * 0.6}" fill="none" ${st(1.2)}/></g>`;
  if (kind === 'curls') return { back: [[14, 44], [86, 44], [13, 56], [87, 56], [17, 68], [83, 68]].map(([x, y], i) => curl(x, y, 8, i % 4 < 2 ? c : q)).join(''), front: [[23, 33, 8], [33, 23, 9], [46, 18, 9.5], [60, 19, 9.5], [72, 26, 8.5], [79, 36, 7]].map(([x, y, r], i) => curl(x, y, r, i % 2 ? q : c)).join('') };
  if (kind === 'buns') return { back: [23, 77].map((x) => `<circle cx="${x}" cy="13" r="13" fill="${c}" ${w}/><path d="M${x - 8} 16 q8 -14 16 -3 M${x - 5} 20 q9 -2 9 -10" fill="none" stroke="${q === c ? O : q}" stroke-width="${q === c ? 1.2 : 3}" stroke-linecap="round"/>`).join(''), front: `<path d="M27 37 Q26 19 50 18 Q74 19 73 37 Q68 27 57 27 Q52 36 47 27 Q33 26 27 37Z" fill="${c}" ${w}/><path d="M50 19 v9" stroke="${q}" stroke-width="4"/><ellipse cx="29" cy="22" rx="7" ry="3.2" transform="rotate(-42 29 22)" fill="#ff7da5" ${st(1.3)}/><ellipse cx="71" cy="22" rx="7" ry="3.2" transform="rotate(42 71 22)" fill="#ff7da5" ${st(1.3)}/>` };
  if (kind === 'braids') return { back: '', front: `<path d="M25 40 Q24 19 50 18 Q76 19 75 40 Q66 26 50 23 Q34 26 25 40Z" fill="${c}" ${w}/>${[[-1, 20], [1, 80]].map(([d, x]) => [0, 1, 2, 3, 4].map((i) => `<ellipse cx="${x + d * (i < 3 ? 0 : -1)}" cy="${43 + i * 9}" rx="7.4" ry="6.2" transform="rotate(${(i % 2 ? 24 : -24)} ${x} ${43 + i * 9})" fill="${i % 2 ? q : c}" ${w}/>`).join('') + `<path d="M${x} 85 l-6 9 q6 4 12 0Z" fill="${c}" ${w}/><ellipse cx="${x}" cy="85" rx="5.4" ry="2.8" fill="#ff7da5" ${st(1.2)}/>`).join('')}` };
  return { back: `<path d="M22 24 Q2 34 8 54 Q0 68 9 80 Q4 92 14 98 Q26 96 28 80 H72 Q74 96 86 98 Q96 92 91 80 Q100 68 92 54 Q98 34 78 24Z" fill="${c}" ${w}/><path d="M12 50 Q8 66 14 78 Q12 88 17 93 M88 50 Q92 66 86 78 Q88 88 83 93" fill="none" stroke="${q === c ? O : q}" stroke-width="${q === c ? 1.2 : 5}" stroke-linecap="round" ${q === c ? 'opacity=".5"' : ''}/>`, front: `<path d="M50 18 Q22 17 18 48 Q26 34 41 34 Q50 30 50 24 Q51 31 62 34 Q74 34 82 48 Q78 17 50 18Z" fill="${c}" ${w}/><path d="M46 22 Q30 25 24 36" fill="none" stroke="${q === c ? '#fff' : q}" stroke-width="3" stroke-linecap="round" opacity=".8"/>` };
}
export const hatAt = (k) => ({
  bow: `<path d="M50 17 q-19 -17 -21 -1 q1 13 21 5 q20 8 21 -5 q-2 -16 -21 1Z" fill="#ff7da5" ${st(1.8)}/><circle cx="50" cy="18.5" r="4.6" fill="#ffc4d6" ${st(1.6)}/><path d="M36 13 q4 0 8 4 M64 13 q-4 0 -8 4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  crown: [[24, 31], [32, 22], [43, 17], [56, 17], [67, 22], [76, 31]].map(([x, y], i) => flower(x, y, 7.5, i % 2 ? '#ffc4d8' : '#fff', '#ffc94f', 1.2)).join(''),
  clover: `<path d="M23 31 Q50 8 77 31" fill="none" stroke="${O}" stroke-width="5"/><path d="M23 31 Q50 8 77 31" fill="none" stroke="#a5e3b4" stroke-width="2.6"/>${clover(66, 19, 22)}`,
  tiara: `<path d="M27 27 L24 9 L37 17 L50 1 L63 17 L76 9 L73 27 Q50 18 27 27Z" fill="#ffd95e" ${st(1.8)}/>${heart(50, 15, 8, '#ff7da5', O)}<circle cx="24" cy="8" r="2.6" fill="#9fe3f5" ${st(1.2)}/><circle cx="76" cy="8" r="2.6" fill="#9fe3f5" ${st(1.2)}/>`,
  shell: `<g transform="translate(69 21) rotate(18)"><path d="M0 11 L-12 -2 Q-12 -12 -4 -10 Q0 -16 4 -10 Q12 -12 12 -2Z" fill="#ffc9a8" ${st(1.7)}/><path d="M0 10 V-11 M0 10 L-7 -8 M0 10 L7 -8" fill="none" ${st(1.1)}/></g><circle cx="54" cy="17" r="3" fill="#fff" ${st(1.2)}/><circle cx="83" cy="33" r="3" fill="#fff" ${st(1.2)}/>`,
  pearls: Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.1 + i * 0.1); return `<circle cx="${(50 + Math.cos(a) * 30).toFixed(1)}" cy="${(41 + Math.sin(a) * 24).toFixed(1)}" r="3.5" fill="#fffaf5" ${st(1.3)}/>`; }).join('') + gem(50, 17, 13, '#ffb3cf'),
})[k];
const mini = (cow, h, hat, c, s) => { const d = h ? hairdo(h, c, s) : { back: '', front: '' }; return svg(`${d.back}<ellipse cx="50" cy="48" rx="33" ry="29" fill="#fffaf5" ${st(2.4)}/><path d="M30 52 q5 5 10 0 M60 52 q5 5 10 0" fill="none" ${st(2.6)}/><ellipse cx="50" cy="65" rx="10" ry="6.5" fill="#ffc9d9" ${st(2)}/>${d.front}${hat ? hatAt(hat) : ''}`, '-4 -8 108 104'); };
export const hairSVG = (h, c) => mini(null, h, '', c || '#e3a7bd', null);
export const hatSVG = (k) => svg(hatAt(k), '16 -4 70 44');

// Everything she has had done so far, as layers for the big cow: behind her, and on top.
export function worn(cow, w, { dress = '' } = {}) {
  const c = cow.spot || '#ffc4d8'; const h = w.hair ? hairdo(w.hair, c, STREAKS[w.streak] || null) : { back: '', front: '' };
  const toes = w.nails ? [[33.5, 0], [41, 1], [59, 2], [66.5, 3]].map(([x, i]) => `<ellipse cx="${x}" cy="105" rx="3.4" ry="2.7" fill="${POLISH[w.nails[i]] || '#fff'}" ${st(0.8)}/>`).join('') : '';
  return { back: h.back, front: `${dress}${toes}${h.front}${w.hat ? hatAt(w.hat) : ''}` };
}
export { flame };

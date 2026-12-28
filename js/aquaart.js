// Drawings for the aquarium: every animal, the foods, tank decor, the otters and the rescue turtles.
import { O, st, svg } from './simshell.js?v=202612281921';
import { speciesOf, shellOf, OTTERS } from './aquadata.js?v=202612281921';

const eye = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${O}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.38}" fill="#fff"/>`;
const blush = (x, y, r = 2.6) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="#ff8fa8" opacity=".6"/>`;
const smile = (x, y, w = 3) => `<path d="M${x - w} ${y} q${w} ${w} ${w * 2} 0" fill="none" ${st(1.3)}/>`;
let clip = 0;
function fish(body, fin, pat, { rx = 19, ry = 12, tail = 'M43 25 Q52 13 57 14 Q54 25 57 36 Q52 37 43 25Z' } = {}) {
  const id = `aqc${++clip}`; const cx = 26;
  const P = {
    stripes: `<rect x="18" y="0" width="5.500" height="50" fill="#fff" stroke="${O}" stroke-width=".9"/><rect x="31" y="0" width="5" height="50" fill="#fff" stroke="${O}" stroke-width=".9"/>`,
    bands: '<rect x="19" y="0" width="4" height="50" fill="#ffb347"/><rect x="29" y="0" width="4" height="50" fill="#ffb347"/><rect x="38" y="0" width="4" height="50" fill="#ffb347"/>',
    spots: [[24, 19, 2.6], [33, 21, 2.3], [28, 29, 2.6], [37, 28, 2], [21, 31, 1.7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join(''),
    flake: `<g transform="translate(31 25)" stroke="#6fb3e0" stroke-width="1.7" stroke-linecap="round">${[0, 60, 120].map((a) => `<path d="M0 -6 V6 M-2 -5 L0 -3 L2 -5 M-2 5 L0 3 L2 5" fill="none" transform="rotate(${a})"/>`).join('')}</g>`,
  }[pat] || '';
  return `<g class="aqm-tail"><path d="${tail}" fill="${fin}" ${st(1.9)}/></g><path d="M20 ${26 - ry} Q27 ${15 - ry} 37 ${27 - ry}Z" fill="${fin}" ${st(1.7)}/><path d="M24 ${24 + ry} Q29 ${33 + ry} 35 ${23 + ry}Z" fill="${fin}" ${st(1.7)}/>
    <clipPath id="${id}"><ellipse cx="${cx}" cy="25" rx="${rx}" ry="${ry}"/></clipPath><ellipse cx="${cx}" cy="25" rx="${rx}" ry="${ry}" fill="${body}"/><g clip-path="url(#${id})">${P}<path d="M6 ${22 - ry * 0.35} Q20 ${13.5 - ry * 0.35} 44 ${22 - ry * 0.3} V0 H6Z" fill="#fff" opacity=".28"/></g><ellipse cx="${cx}" cy="25" rx="${rx}" ry="${ry}" fill="none" ${st(2)}/>
    <path d="M29 26 q6 0 7 5 q-6 1 -7 -5Z" fill="${fin}" ${st(1.3)}/>${eye(14.5, 23, 2.9)}${blush(17, 29)}${smile(9.6, 27.5, 1.8)}`;
}
const ART = {
  fish: (b, f, p) => fish(b, f, p), tall: (b, f, p) => `<path d="M20 12 Q28 -6 44 -1 Q36 7 36 14Z M22 38 Q29 54 44 50 Q36 42 35 36Z" fill="${f}" ${st(1.8)}/>${fish(b, f, p, { rx: 17, ry: 16 })}`,
  slim: (b, f, p) => fish(b, f, p, { rx: 20, ry: 8 }), round: (b, f, p) => `${[-60, -30, 0, 30, 60, 120, 150, 180, 210, 240].map((a) => `<path d="M-2.500 -17 L0 -22 L2.500 -17Z" transform="translate(26 25) rotate(${a})" fill="${b}" ${st(1.3)}/>`).join('')}${fish(b, f, p, { rx: 18, ry: 17 })}`,
  betta: (b, f, p) => `<path d="M22 14 Q30 -4 46 2 Q40 8 38 18Z M22 35 Q30 54 46 49 Q39 42 37 32Z" fill="${f}" ${st(1.8)}/>${fish(b, f, p, { ry: 10, tail: 'M42 25 Q48 4 62 5 Q58 12 63 18 Q58 25 63 32 Q58 38 62 46 Q48 46 42 25Z' })}`,
  seahorse: (b, f) => `<path d="M27 8 Q40 6 41 17 Q48 26 40 35 Q34 40 36 45 Q38 50 32 50 Q26 49 28 41 Q22 34 25 26 Q26 21 24 20 L11 22 Q8 20 11 17 L21 13 Q23 9 27 8Z" fill="${b}" ${st(2)}/><path d="M28 8 L30 2 L33 6 L37 2 L38 9Z" fill="${f}" ${st(1.6)}/><path d="M41 22 q9 1 8 10 q-6 0 -9 -3Z" fill="${f}" ${st(1.6)}/><path d="M28 28 q5 2 11 0 M28 34 q5 2 9 0" stroke="#fff" stroke-width="1.8" fill="none" opacity=".8"/>${eye(26, 14, 2.6)}${blush(27, 19.500, 2.2)}`,
  crab: (b, f) => `<path d="M20 34 Q18 12 34 8 Q54 10 50 28 Q48 38 36 38Z" fill="${f}" ${st(2)}/><path d="M34 8 Q28 20 38 26 Q46 26 43 18 Q38 14 36 20" fill="none" ${st(1.7)}/><path d="M12 42 l-4 5 M20 44 l-2 5 M30 44 l2 5 M38 42 l4 5" ${st(2.2)}/><ellipse cx="22" cy="36" rx="15" ry="9.5" fill="${b}" ${st(2)}/><path d="M9 32 q-7 -3 -5 -11 q3 1 4 4 q2 -3 5 -3 q1 7 -4 10Z" fill="${b}" ${st(1.7)}/><path d="M16 27 v-6 M25 27 v-6" ${st(1.6)}/>${eye(16, 20, 2.6)}${eye(25, 20, 2.6)}${smile(20, 36, 3)}${blush(12, 36)}${blush(29, 36)}`,
  shark: (b, f) => `<g class="aqm-tail"><path d="M46 25 Q54 14 60 9 Q57 24 60 34 Q52 32 46 25Z" fill="${b}" ${st(1.9)}/></g><path d="M24 14 Q31 1 37 3 Q34 10 37 17Z" fill="${b}" ${st(1.8)}/><path d="M4 26 Q14 12 30 13 Q42 14 50 25 Q42 36 28 36 Q12 36 4 26Z" fill="${b}" ${st(2)}/><path d="M6 28 Q18 33 46 27 Q40 35 28 35.500 Q13 35 6 28Z" fill="#fff" opacity=".8"/><path d="M24 34 q3 9 11 10 q0 -7 -4 -11Z" fill="${b}" ${st(1.7)}/>${[[24, 18], [31, 19], [38, 21], [28, 23], [35, 25]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.200" ry="1.600" fill="${f}"/>`).join('')}${eye(14, 22, 2.8)}${blush(17, 27)}${smile(9.500, 28.500, 2.4)}`,
  jelly: (b, f) => `<g class="aqm-arms" fill="none" stroke-linecap="round"><path d="M17 26 q-5 6 0 11 t-1 11 M25 27 q5 6 0 12 t1 12 M34 27 q-5 6 0 11 t-1 12 M42 26 q5 6 0 11 t1 10" stroke="${O}" stroke-width="4.600"/><path d="M17 26 q-5 6 0 11 t-1 11 M25 27 q5 6 0 12 t1 12 M34 27 q-5 6 0 11 t-1 12 M42 26 q5 6 0 11 t1 10" stroke="${f}" stroke-width="2.200"/></g><path d="M9 25 Q9 4 30 4 Q51 4 51 25 Q46 31 40.500 26 Q35.500 31 30 26 Q24.500 31 19.500 26 Q14 31 9 25Z" fill="${b}" fill-opacity=".94" ${st(2)}/><path d="M15 16 Q18 9 26 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>${eye(24, 18, 2.6)}${eye(36, 18, 2.6)}${smile(30, 20.500, 2.6)}${blush(20, 22)}${blush(40, 22)}`,
  bunny: (b, f) => `<path d="M7 38 Q5 22 24 20 Q46 16 54 32 Q58 42 46 43 H14 Q8 43 7 38Z" fill="${b}" ${st(2)}/><path d="M12 24 Q6 8 12 6 Q18 8 18 22Z M22 21 Q22 5 28 6 Q33 10 28 22Z" fill="${b}" ${st(1.8)}/><path d="M12.500 18 q-2 -6 0 -9 M26 17 q0 -5 2 -8" stroke="${f}" stroke-width="2.200" fill="none"/>${[[34, 25], [42, 29], [34, 34], [48, 34], [27, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.700" fill="${f}"/>`).join('')}<path d="M46 24 q-1 -9 5 -10 q-1 5 3 6 q-4 2 -3 6" fill="#ffd9b0" ${st(1.5)}/>${eye(14, 31, 2.6)}${eye(23, 31, 2.6)}${smile(18.500, 34, 2)}${blush(10.500, 35)}${blush(26.500, 35)}`,
  turtle: (b, f) => `<path d="M20 33 q-8 6 -11 13 q8 1 14 -8Z M40 34 q5 8 12 8 q1 -6 -7 -12Z M46 24 l9 1 l-6 6Z" fill="${b}" ${st(1.8)}/><path d="M16 34 Q14 11 33 11 Q50 12 49 32 Q32 40 16 34Z" fill="${f}" ${st(2)}/><path d="M27 17 L36 15 L41 23 L35 30 L26 29 L23 22Z" fill="#fff" fill-opacity=".35" ${st(1.3)}/><ellipse cx="11" cy="25" rx="9.500" ry="8.500" fill="${b}" ${st(2)}/>${eye(8, 23, 2.6)}${blush(11.500, 28)}${smile(5.500, 27.500, 1.8)}`,
  octopus: (b, f) => `<path d="M11 30 q-7 6 -6 14 q5 2 6 -3 M20 34 q-3 8 0 14 q5 0 4 -6 M31 35 q0 8 4 13 q5 -2 2 -7 M41 32 q6 4 6 12 q6 0 5 -6 q-1 -6 -6 -10" fill="${b}" ${st(1.9)}/><path d="M12 12 Q2 2 2 12 Q3 19 11 20Z M46 12 Q57 2 57 12 Q56 19 48 20Z" fill="${f}" ${st(1.8)}/><path d="M8 24 Q8 3 29 3 Q51 3 51 24 Q50 38 29 37 Q9 37 8 24Z" fill="${b}" ${st(2)}/><path d="M15 13 Q19 7 26 7" stroke="#fff" stroke-width="2.800" fill="none" stroke-linecap="round" opacity=".7"/>${eye(21, 22, 3.2)}${eye(37, 22, 3.2)}${smile(29, 25, 3)}${blush(15, 27, 3.2)}${blush(43, 27, 3.2)}`,
  angler: (b, f) => `<path d="M22 11 Q16 -5 7 3" fill="none" ${st(2)}/><circle cx="7" cy="6" r="8" fill="${f}" opacity=".45" class="hsp-glow"/><circle cx="7" cy="6" r="4" fill="${f}" ${st(1.5)}/>${fish(b, '#8f93cf', 'plain', { rx: 19, ry: 14 })}<path d="M7 29 Q11 35 18 33" fill="none" ${st(1.5)}/><path d="M10 31.500 l1.500 -3 l1.500 3.600Z" fill="#fff" ${st(.8)}/>`,
  ray: (b, f) => `<path d="M42 27 Q54 28 62 38" fill="none" ${st(2.6)}/><path d="M6 25 Q16 21 24 5 Q30 1 33 9 Q37 20 45 26 Q38 33 34 43 Q31 50 24 46 Q16 31 6 25Z" fill="${b}" ${st(2)}/>${[[28, 13], [35, 23], [28, 38], [25, 26], [32, 31]].map(([x, y]) => `<path d="M${x} ${y - 2.600} l.8 1.800 1.800 .8 -1.800 .8 -.8 1.800 -.8 -1.800 -1.800 -.8 1.800 -.8Z" fill="${f}"/>`).join('')}${eye(15.500, 21.500, 2.3)}${eye(15.500, 29, 2.3)}<path d="M9.500 23.800 q1.500 1.500 0 3" fill="none" ${st(1.2)}/>`,
  penguin: (b, f) => `<path d="M19 45 h9 l-2 4 h-9Z M33 45 h9 l2 4 h-9Z" fill="${f}" ${st(1.6)}/><path d="M14 28 Q5 32 6 40 Q12 39 16 35Z M46 28 Q55 32 54 40 Q48 39 44 35Z" fill="${b}" ${st(1.7)}/><path d="M13 32 Q9 4 30 3 Q51 4 47 32 Q47 47 30 47 Q13 47 13 32Z" fill="${b}" ${st(2)}/><path d="M18 33 Q15 13 24 13 Q30 13 30 18 Q30 13 36 13 Q45 13 42 33 Q41 44 30 44 Q19 44 18 33Z" fill="#fff"/>${eye(24, 21, 2.8)}${eye(36, 21, 2.8)}<path d="M26.500 24 h7 l-3.500 4.500Z" fill="${f}" ${st(1.3)}/>${blush(20.500, 26)}${blush(39.500, 26)}`,
  seal: (b, f) => `<path d="M44 34 Q53 25 58 27 Q55 33 59 38 Q52 41 44 38Z" fill="${b}" ${st(1.8)}/><path d="M5 30 Q3 10 21 10 Q32 11 36 20 Q50 24 50 36 Q48 43 30 43 H14 Q6 42 5 30Z" fill="${b}" ${st(2)}/><path d="M24 40 q-3 7 5 8 q5 -1 4 -8Z" fill="${b}" ${st(1.7)}/>${eye(13, 23, 3.2)}${eye(26, 23, 3.2)}<ellipse cx="19.500" cy="28" rx="3" ry="2.200" fill="${O}"/><path d="M19.500 30 q-3 4 -6 1 M19.500 30 q3 4 6 1" fill="none" ${st(1.3)}/><path d="M8 29 l-6 -1 M8 32 l-6 2 M31 29 l6 -1 M31 32 l6 2" ${st(.9)}/>${blush(9, 28)}${blush(30, 28)}<path d="M38 28 q6 2 7 7" stroke="${f}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  narwhal: (b, f) => `<path d="M12 16 L1 1 L17 11Z" fill="${f}" ${st(1.7)}/><path d="M10 13 l4 -3 M6.500 8.500 l3 -2.500" ${st(1)}/><g class="aqm-tail"><path d="M48 26 Q51 14 59 12 Q58 19 62 23 Q56 30 48 30Z" fill="${b}" ${st(1.9)}/></g><path d="M5 28 Q5 10 25 11 Q44 12 52 26 Q46 41 25 41 Q6 41 5 28Z" fill="${b}" ${st(2)}/><path d="M8 33 Q26 40 47 31 Q40 40.500 25 40.500 Q12 40 8 33Z" fill="#fff" opacity=".85"/><path d="M25 38 q0 9 9 10 q2 -7 -2 -11Z" fill="${b}" ${st(1.7)}/>${eye(15, 26, 2.9)}${blush(18, 31)}${smile(9.500, 31, 2.2)}<circle cx="32" cy="18" r="1.500" fill="#fff"/><circle cx="37" cy="21" r="1.200" fill="#fff"/><circle cx="28" cy="16" r="1" fill="#fff"/>`,
};
export const animal = (id) => { const s = speciesOf(id); const [k, ...a] = s.art; return ART[k](...a); };
export const animalSVG = (id) => svg(animal(id), '-3 -7 68 62', 'aqm-pic');
const EGG = (c) => `<path d="M30 6 Q46 10 46 30 Q45 46 30 46 Q15 46 14 30 Q14 10 30 6Z" fill="#fffaf0" ${st(2)}/><circle cx="24" cy="22" r="4" fill="${c}"/><circle cx="36" cy="28" r="5" fill="${c}"/><circle cx="25" cy="37" r="3.500" fill="${c}"/>`;
export const eggSVG = (id) => svg(EGG(speciesOf(id).art[1]), '6 0 48 50');
// An animal in a tank, size s, swimming d units to the left and back.
export function swimmer(a, x, y, s, d, i, now, mins) {
  const age = Math.min(1, (now - a.t) / (mins * 60000)); const sp = speciesOf(a.k); const still = sp.art[0] === 'crab' || sp.art[0] === 'bunny';
  if (age < 0.12) return `<svg x="${x - s * 0.3}" y="${y - s * 0.2}" width="${s * 0.5}" height="${s * 0.5}" viewBox="6 0 48 50" class="hsp-wigg">${EGG(sp.art[1])}</svg>`;
  const k = s * (0.5 + 0.5 * age); const bob = sp.art[0] === 'jelly' ? 'aqm-drift' : 'aqm-bob';
  return `<g class="aqm-swim" style="--d:${still ? -d * 0.4 : -d}px;animation-duration:${(still ? 26 : 11) + (i * 3.700) % 7}s;animation-delay:-${(i * 5.300) % 12}s"><g class="${still ? '' : bob}" style="animation-delay:-${(i * 1.100) % 3}s"><svg x="${(x - k / 2).toFixed(1)}" y="${(y - k * 0.45).toFixed(1)}" width="${k.toFixed(1)}" height="${(k * 0.92).toFixed(1)}" viewBox="-3 -7 68 62" overflow="visible">${animal(a.k)}</svg></g></g>`;
}

// ---------- food ----------
const FOOD = {
  flakes: `<path d="M12 14 H36 V40 Q24 45 12 40Z" fill="#ffb86b" ${st()}/><ellipse cx="24" cy="14" rx="12" ry="4" fill="#fff3d6" ${st()}/><path d="M17 27 Q24 21 30 27 Q24 33 17 27Z M30 27 l5 -4 v8Z" fill="#fff" ${st(1.3)}/><path d="M18 6 l3 2 M26 3 l1 4 M33 6 l-3 3" stroke="#ff8f43" stroke-width="3" stroke-linecap="round"/>`,
  greens: `<path d="M24 44 Q10 40 12 28 Q4 22 12 16 Q12 6 22 9 Q30 2 35 11 Q45 14 38 23 Q42 34 32 36 Q30 43 24 44Z" fill="#8fd38a" ${st()}/><path d="M24 42 Q22 26 25 13 M23 30 L16 24 M24 24 L32 18 M23 35 L31 30" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  plankton: `<path d="M14 5 H34 V14 L40 38 Q40 44 34 44 H14 Q8 44 8 38 L14 14Z" fill="#eafaf5" ${st()}/><path d="M12.500 22 H35.500 L39 38 Q39 43 34 43 H14 Q9 43 9 38Z" fill="#a9ead6"/>${[[18, 28], [27, 32], [33, 38], [16, 37], [24, 39], [30, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="#fff" ${st(1)}/>`).join('')}<path d="M14 5 H34" ${st(3.4)}/>`,
  shrimp: `<path d="M36 12 Q44 26 34 36 Q22 46 10 36 L15 31 Q24 35 28 27 Q31 20 25 16 Q24 8 36 12Z" fill="#ffa9b8" ${st()}/><path d="M36 20 L29 23 M36 29 L28 27 M28 38 L24 31" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><path d="M10 36 L3 32 L6 42 Z" fill="#ff8fa3" ${st(1.7)}/><path d="M33 12 Q26 2 14 5 M34 12 Q32 4 24 1" fill="none" ${st(1.4)}/>${eye(33, 16, 2)}`,
};
export const foodSVG = (k) => svg(FOOD[k]);
const SNACK = {
  fish: `<g transform="translate(-4 -1)">${fish('#a9c8f5', '#7fa3d9', 'plain')}</g>`,
  clam: `<path d="M8 28 Q10 8 29 8 Q48 8 50 28 Q29 22 8 28Z" fill="#ffd6e5" ${st()}/><path d="M29 9 V23 M19 11 L22 24 M39 11 L36 24" stroke="#f29ab8" stroke-width="2"/><path d="M8 28 Q12 46 29 46 Q46 46 50 28 Q29 36 8 28Z" fill="#ffc0d6" ${st()}/><circle cx="29" cy="30" r="4" fill="#fff" ${st(1.3)}/>`,
  crab: `<path d="M16 34 l-7 5 M18 38 l-5 7 M42 34 l7 5 M40 38 l5 7" ${st(2.4)}/><ellipse cx="29" cy="30" rx="17" ry="12" fill="#ff9a80" ${st()}/><path d="M13 24 q-9 -5 -5 -14 q4 1 5 5 q3 -4 6 -3 q0 9 -6 12Z M45 24 q9 -5 5 -14 q-4 1 -5 5 q-3 -4 -6 -3 q0 9 6 12Z" fill="#ff9a80" ${st(1.8)}/>${eye(23, 27, 2.6)}${eye(35, 27, 2.6)}${smile(29, 31, 3)}`,
  urchin: `${Array.from({ length: 14 }, (_, i) => `<path d="M29 28 L${(29 + Math.cos(i * 0.449) * 23).toFixed(1)} ${(28 + Math.sin(i * 0.449) * 20).toFixed(1)}" ${st(3)}/>`).join('')}<circle cx="29" cy="28" r="13" fill="#9d7bd8" ${st()}/>${eye(25, 27, 2.4)}${eye(33, 27, 2.4)}${smile(29, 30, 2)}`,
};
export const snackArt = (k) => SNACK[k];
export const snackSVG = (k) => svg(SNACK[k], '2 0 54 52');

// ---------- what stands at the bottom of a tank ----------
const DEC = {
  none: `<path d="M0 30 Q4 12 18 14 Q26 4 36 14 Q50 14 50 30Z" fill="#b7b0c0" ${st(1.8)}/><path d="M12 20 q5 -4 9 0 M30 18 q5 -2 8 2" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`,
  castle: `<path d="M4 30 V8 h5 v4 h4 v-4 h5 v8 h14 V8 h5 v4 h4 v-4 h5 V30Z" fill="#f5dca0" ${st(1.8)}/><path d="M20 30 V24 q5 -6 10 0 V30Z" fill="#8a6a4a" ${st(1.4)}/><path d="M25 16 V2 l9 4 l-9 4" fill="#ff8fb1" ${st(1.4)}/>`,
  chest: `<path d="M6 30 V16 H44 V30Z" fill="#b4835a" ${st(1.8)}/><path d="M8 16 Q8 2 25 2 Q42 2 42 12 L44 16Z" fill="#c99a6b" ${st(1.8)}/><path d="M10 17 q4 -6 8 -1 q4 -6 8 0 q4 -5 8 0 q4 -4 7 1Z" fill="#ffd94f" ${st(1.3)}/><rect x="21" y="18" width="8" height="7" rx="2" fill="#ffd36e" ${st(1.3)}/>`,
  books: `<rect x="4" y="22" width="34" height="8" rx="2" fill="#ff9fb8" ${st(1.6)}/><rect x="9" y="14" width="32" height="8" rx="2" fill="#8fc9f0" ${st(1.6)}/><rect x="6" y="6" width="30" height="8" rx="2" fill="#ffd36e" ${st(1.6)}/><path d="M8 28 H34 M13 20 H37 M10 12 H32" stroke="#fff" stroke-width="1.600"/><path d="M42 30 V6 q8 -3 8 3 V30Z" fill="#9fdcc4" ${st(1.6)}/>`,
  ship: `<path d="M2 16 L46 10 L48 22 Q44 30 34 30 H14 Q4 28 2 16Z" fill="#a87652" ${st(1.8)}/><path d="M5 21 L47 16" ${st(1.1)}/><circle cx="18" cy="22" r="2.600" fill="#cfe9f7" ${st(1.2)}/><circle cx="30" cy="21" r="2.600" fill="#cfe9f7" ${st(1.2)}/><path d="M24 13 L20 -12" ${st(2.4)}/><path d="M20 -11 Q38 -8 34 6 L23 8Z" fill="#fff6e8" ${st(1.5)}/>`,
  arch: `<path d="M2 30 Q0 -4 25 -4 Q50 -4 48 30 H37 Q38 8 25 8 Q12 8 13 30Z" fill="#d3c6f5" ${st(1.8)}/><path d="M27 -1 a5 5 0 1 0 3 8 a4 4 0 0 1 -3 -8Z" fill="#fff3b0" ${st(1)}/><path d="M7 20 q0 -10 5 -16" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round" opacity=".7"/>`,
};
export const decorArt = (id) => DEC[id] || DEC.none;
export const decorSVG = (id) => svg(decorArt(id), '-2 -14 54 48');

// ---------- otters ----------
// Floating on her back, 100 x 74. mood: 'float', 'ask' or 'yum'.
export function otter(id, mood = 'float', holding = '') {
  const c = OTTERS.find((o) => o.id === id).c; const cream = '#fdeedd';
  return `<path d="M80 52 Q98 44 97 32 Q88 36 74 44Z" fill="${c}" ${st(2)}/><path d="M18 52 Q20 34 50 36 Q82 34 86 50 Q80 66 50 66 Q22 66 18 52Z" fill="${c}" ${st(2.2)}/><ellipse cx="55" cy="49" rx="23" ry="11" fill="${cream}"/><path d="M76 40 q2 -9 9 -8 q4 6 -3 13Z M84 47 q6 -7 11 -4 q1 7 -8 11Z" fill="${c}" ${st(1.8)}/>
    <circle cx="13" cy="15" r="5" fill="${c}" ${st(1.9)}/><circle cx="40" cy="12" r="5" fill="${c}" ${st(1.9)}/><path d="M5 32 Q4 8 27 7 Q49 8 48 31 Q46 51 27 51 Q7 51 5 32Z" fill="${c}" ${st(2.2)}/><path d="M12 34 Q14 25 27 26 Q41 25 42 34 Q41 48 27 48 Q13 48 12 34Z" fill="${cream}"/>
    ${mood === 'yum' ? `<path d="M13 24 q4 -5 8 0 M33 24 q4 -5 8 0" fill="none" ${st(2.2)}/>` : `${eye(17, 23, 3.4)}${eye(37, 23, 3.4)}`}<ellipse cx="27" cy="30" rx="4.600" ry="3.200" fill="${O}"/>${mood === 'yum' ? `<path d="M20 35 Q27 46 34 35Z" fill="#ff8fa3" ${st(1.6)}/>` : `<path d="M27 33 q-4 6 -8 2 M27 33 q4 6 8 2" fill="none" ${st(1.6)}/>`}<path d="M11 34 l-8 -1 M11 38 l-7 3 M43 34 l8 -1 M43 38 l7 3" ${st(1)}/>${blush(11, 31, 3.4)}${blush(43, 31, 3.4)}
    <path d="M46 44 q6 -9 12 -4 q1 6 -8 9Z M66 42 q-6 -6 -10 0 q2 6 9 6Z" fill="${c}" ${st(1.8)}/>${holding ? `<svg x="46" y="20" width="24" height="23" viewBox="2 0 54 52">${SNACK[holding]}</svg>` : ''}`;
}

// ---------- rescue turtles ----------
// A turtle seen from above, 200 x 170, for the hands-on care.
export function turtleTop(shell, { green = 0, mood = 'sad', cold = false } = {}) {
  const s = shellOf(shell); const skin = cold ? '#a9cfc9' : '#a8dba0';
  const plate = (d) => `<path d="${d}" fill="${s.d}" fill-opacity=".45" ${st(2.4)}/>`;
  return `<g class="aqm-flap"><path d="M62 62 Q34 28 14 44 Q14 66 54 84Z M138 62 Q166 28 186 44 Q186 66 146 84Z" fill="${skin}" ${st(3)}/></g><path d="M64 128 Q44 140 46 156 Q64 158 82 140Z M136 128 Q156 140 154 156 Q136 158 118 140Z" fill="${skin}" ${st(3)}/><path d="M94 150 L100 166 L106 150Z" fill="${skin}" ${st(2.6)}/>
    <path d="M76 34 Q74 2 100 2 Q126 2 124 34 Q122 50 100 50 Q78 50 76 34Z" fill="${skin}" ${st(3)}/>${mood === 'happy' ? `<path d="M84 24 q4 -6 9 0 M107 24 q4 -6 9 0" fill="none" ${st(2.8)}/>` : `${eye(89, 24, 4.4)}${eye(111, 24, 4.4)}`}${blush(84, 32, 4)}${blush(116, 32, 4)}<path d="${mood === 'sad' ? 'M95 36 q5 -5 10 0' : 'M94 33 q6 7 12 0'}" fill="none" ${st(2.4)}/>
    <path d="M100 42 Q152 44 152 96 Q150 148 100 152 Q50 148 48 96 Q48 44 100 42Z" fill="${s.c}" ${st(3.4)}/>${plate('M100 62 L122 74 V98 L100 110 L78 98 V74Z')}<path d="M100 62 V43 M122 74 L141 62 M122 98 L148 114 M100 110 V151 M78 98 L52 114 M78 74 L59 62" ${st(2.4)}/><path d="M64 72 Q70 58 84 52" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>${green ? `<path d="M100 42 Q152 44 152 96 Q150 148 100 152 Q50 148 48 96 Q48 44 100 42Z" fill="#6fae62" opacity="${green}"/>` : ''}`;
}
// Swimming in the pool or crossing the sand, seen from the side (60 x 50).
export const turtleSide = (shell) => ART.turtle('#a8dba0', shellOf(shell).c);
export const turtleSVG = (shell) => svg(turtleSide(shell), '-1 4 60 46');

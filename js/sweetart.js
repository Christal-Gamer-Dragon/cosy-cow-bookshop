// Drawings for Sprinkle & Stack (sweetshop.js): plates, cake layers, scoops, sandwiches and toppings,
// drawn so every piece sits on the one before it. Food stands on y = 0 and grows upwards (minus y).
import { KINDS, piece, ofCat, idOf } from './sweetdata.js?v=202612281921';
import { SEASON_TOPS, SEASON_SIDES, SEASON_SPRINKLES, SEASON_RIMS, SEASON_SHAPES } from './sweetseason.js?v=202612281921';

const O = '#6b4a3f';
const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const f1 = (n) => +n.toFixed(1);
const RB = ['#ff8fa3', '#ffc071', '#ffe57a', '#9fdc9a', '#8fc9f0', '#c3a8f0'];
let uid = 0;
// Shared shading. It lives once in the café screen, and every drawing points to it.
export const SWEET_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <linearGradient id="swSh" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".22" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#6b3b2a" stop-opacity=".26"/></linearGradient>
  <radialGradient id="swBall" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#6b3b2a" stop-opacity=".25"/></radialGradient>
  <radialGradient id="swTop" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs></svg>`;

const ell = (y, rx, ry, fill, w = 2) => `<ellipse cx="0" cy="${f1(y)}" rx="${rx}" ry="${ry}" fill="${fill}" ${w ? st(w) : ''}/>`;
const tube = (yb, h, rx, ry) => `M${-rx} ${f1(yb - h)} V${f1(yb)} A${rx} ${ry} 0 0 0 ${rx} ${f1(yb)} V${f1(yb - h)} A${rx} ${ry} 0 0 1 ${-rx} ${f1(yb - h)}Z`;
const cyl = (yb, h, rx, ry, side, top) => `<path d="${tube(yb, h, rx, ry)}" fill="${side}" ${st()}/><path d="${tube(yb, h, rx, ry)}" fill="url(#swSh)"/>${ell(yb - h, rx, ry, top)}${ell(yb - h, rx - 3, ry - 1.5, 'url(#swTop)', 0)}`;
// A row of soft drips from x0 to x1 along a curve.
const lobes = (x0, x1, n, yf, lens) => { let p = ''; for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n; const b = x0 + ((x1 - x0) * (i + 1)) / n; const L = lens[i % lens.length]; p += `C${f1(a)} ${f1(yf(a) + L)} ${f1(b)} ${f1(yf(b) + L)} ${f1(b)} ${f1(yf(b))} `; } return p; };
const front = (rx, ry, x) => ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
// Steady "random" numbers, so a drawing always comes out the same.
const seq = (n) => { let h = (n * 2654435761 + 97) >>> 0; return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = (h + 0x9e3779b9) >>> 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }; };
const heartP = (x, y, s) => `M${f1(x)} ${f1(y + 3.4 * s)} C${f1(x - 5 * s)} ${f1(y)} ${f1(x - 3.4 * s)} ${f1(y - 4 * s)} ${f1(x)} ${f1(y - 1.4 * s)} C${f1(x + 3.4 * s)} ${f1(y - 4 * s)} ${f1(x + 5 * s)} ${f1(y)} ${f1(x)} ${f1(y + 3.4 * s)}Z`;
const starP = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const q = i % 2 ? r * 0.48 : r; return `${i ? 'L' : 'M'}${f1(x + q * Math.cos(a))} ${f1(y + q * Math.sin(a))}`; }).join('') + 'Z';
const daisy = (x, y, r, c = '#fff', w = 0.9) => `${Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3; return `<circle cx="${f1(x + r * Math.cos(a))}" cy="${f1(y + r * 0.85 * Math.sin(a))}" r="${f1(r * 0.62)}" fill="${c}" ${st(w)}/>`; }).join('')}<circle cx="${x}" cy="${y}" r="${f1(r * 0.55)}" fill="#ffd36e" ${st(w)}/>`;

// ---------- plates ----------
const ring = (n, rx, ry, fn, off = 0) => Array.from({ length: n }, (_, i) => { const a = off + (i * 2 * Math.PI) / n; return [a, f1(rx * Math.cos(a)), f1(ry * Math.sin(a)), i]; }).sort((a, b) => a[2] - b[2]).map(([a, x, y, i]) => fn(x, y, i, a)).join('');
export function plateArt(id, flat0 = false) {
  const p = piece(id); if (!p) return '';
  const { c, c2 } = p; const dark = id === 'p-stars';
  const flat = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} ${(s * (flat0 ? 0.41 : 0.6)).toFixed(2)})">`;
  const thick = flat0 ? 3 : 7; let g = ell(flat0 ? 6 : 16, 142, flat0 ? 38 : 36, 'rgba(70,40,25,.22)', 0);
  if (id === 'p-board') {
    return `${g}<path d="M-138 0 Q-138 -34 -96 -34 H96 Q138 -34 138 0 Q138 34 96 34 H-96 Q-138 34 -138 0Z" transform="translate(0 ${thick + 2})" fill="${c2}" ${st()}/><path d="M-138 0 Q-138 -34 -96 -34 H96 Q138 -34 138 0 Q138 34 96 34 H-96 Q-138 34 -138 0Z" fill="${c}" ${st()}/><path d="M-120 -12 Q-40 -20 40 -12 T122 -14 M-128 6 Q-50 0 30 8 T128 6 M-108 22 Q-20 16 60 24 T112 20" fill="none" stroke="${c2}" stroke-width="2" opacity=".7"/><ellipse cx="116" cy="0" rx="8" ry="5" fill="#8d5f36" ${st(1.4)}/>`;
  }
  if (id === 'p-stand' && !flat0) g = `${ell(56, 62, 13, 'rgba(70,40,25,.22)', 0)}<path d="M-16 20 Q-8 38 -46 50 Q0 64 46 50 Q8 38 16 20Z" fill="${c2}" ${st()}/><path d="M-16 20 Q-8 38 -46 50 Q0 64 46 50 Q8 38 16 20Z" fill="url(#swSh)"/>`;
  if (id === 'p-shell') {
    const edge = (dy) => `M${Array.from({ length: 15 }, (_, i) => { const a = (i * 2 * Math.PI) / 14; const b = a + Math.PI / 14; const pt = (t, k) => `${f1(k * 134 * Math.cos(t))} ${f1(k * 37 * Math.sin(t) + dy)}`; return i ? `Q${pt(a - Math.PI / 14, 1.13)} ${pt(a, 1)}` : pt(a, 1); }).join(' ')}Z`;
    g += `<path d="${edge(thick + 1)}" fill="${c2}" ${st()}/><path d="${edge(0)}" fill="${c}" ${st()}/>${ring(14, 130, 36, (x, y) => `<path d="M${f1(x * 0.7)} ${f1(y * 0.7)} L${f1(x * 0.94)} ${f1(y * 0.94)}" stroke="${c2}" stroke-width="2.4" stroke-linecap="round"/>`)}`;
  } else {
    g += `${ell(thick, 140, 38, dark ? '#393464' : c2 === '#fff' || c2 === '#7a5a4e' ? '#d9cdc4' : c2)}${ell(0, 140, 38, c)}`;
    if (SEASON_RIMS[id]) g += ring(SEASON_RIMS[id].n, 118, 31.5, (x, y, i) => `${flat(x, y, 1)}${SEASON_RIMS[id].art(i)}</g>`);
    if (id === 'p-cream') g += ell(0, 131, 34.5, 'none', 0).replace('/>', ` stroke="${c2}" stroke-width="2.4"/>`);
    if (id === 'p-ging') g += ring(26, 118, 31.5, (x, y, i) => (i % 2 ? '' : `<ellipse cx="${x}" cy="${y}" rx="13" ry="5.6" fill="${c2}" opacity=".75"/>`));
    if (id === 'p-daisy') g += ring(12, 118, 31.5, (x, y) => `${flat(x, y, 1.05)}${daisy(0, 0, 7, '#fff', 1)}</g>`);
    if (id === 'p-cow') g += ring(9, 119, 31.5, (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="${[17, 10, 14][i % 3]}" ry="${[4.6, 3.4, 5][i % 3]}" fill="${c2}"/>`);
    if (id === 'p-dots') g += ring(18, 118, 31.5, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="4" fill="#fff"/>`);
    if (id === 'p-berry') g += ring(10, 118, 31, (x, y, i) => (i % 2 ? `${flat(x, y, 1)}<path d="M-9 0 Q0 -9 9 0 Q0 7 -9 0Z" fill="#8fd07a" ${st(1)}/></g>` : `${flat(x, y, 1.1)}<path d="M0 10 C-12 2 -9 -8 0 -7 C9 -8 12 2 0 10Z" fill="${c2}" ${st(1.2)}/><path d="M-6 -7 L0 -3 L6 -7 L0 -11Z" fill="#7cc576"/></g>`));
    if (id === 'p-rain') g += RB.slice(0, 5).map((q, i) => ell(0, f1(136 - i * 6), f1(36.4 - i * 1.7), 'none', 0).replace('/>', ` stroke="${q}" stroke-width="5"/>`)).join('');
    if (id === 'p-stand') g += `${ring(24, 135, 36.5, (x, y) => `${flat(x, y, 1)}<ellipse rx="3.6" ry="5" fill="#fff" ${st(1)}/></g>`)}`;
    if (id === 'p-stars') g += ring(16, 119, 31.5, (x, y, i) => (i % 2 ? `<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>` : `${flat(x, y, 1)}<path d="${starP(0, 0, 9)}" fill="${c2}"/></g>`));
    if (id === 'p-gold') g += `${ell(0, 134, 35.6, 'none', 0).replace('/>', ` stroke="${c2}" stroke-width="5"/>`)}${ring(20, 116, 31, (x, y) => `${flat(x, y, 1)}<circle r="7" fill="none" stroke="${c2}" stroke-width="2.4"/><circle r="2" fill="${c2}"/></g>`)}`;
  }
  g += `${ell(1.5, 99, 25, dark ? '#5d5798' : '#fff', 0).replace('/>', ` opacity=".55" stroke="${dark ? '#8d86cc' : 'rgba(107,74,63,.35)'}" stroke-width="1.6"/>`)}<path d="M-122 -10 Q-104 -26 -66 -31" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
  return g;
}

// ---------- toppings you can drag: each stands on (0, 0) ----------
const S = {
  't-straw': () => `<path d="M0 0 C-15 -8 -15 -26 0 -25 C15 -26 15 -8 0 0Z" fill="#f2506c" ${st()}/><path d="M-10 -24 L-3 -20 L0 -25 L3 -20 L10 -24 L4 -29 H-4Z" fill="#7cc576" ${st(1.5)}/>${[[-5, -14], [4, -16], [0, -8], [-1, -19]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1" ry="1.6" fill="#ffe9a8"/>`).join('')}<path d="M-9 -17 q0 -4 3 -5" stroke="#fff" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`,
  't-cherry': () => `<path d="M1 -16 Q3 -32 13 -36" fill="none" ${st(2)}/><path d="M8 -34 Q16 -42 22 -34 Q15 -29 8 -34Z" fill="#7cc576" ${st(1.4)}/><circle cx="0" cy="-10" r="10" fill="#d93a55" ${st()}/><circle cx="0" cy="-10" r="9" fill="url(#swBall)"/>`,
  't-blue': () => [[-8, -7], [8, -7], [0, -16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.6" fill="#6f7fd0" ${st(1.7)}/><circle cx="${x}" cy="${y}" r="7" fill="url(#swBall)"/><path d="${starP(x + 1, y - 2, 3)}" fill="#4d5aa6"/>`).join(''),
  't-cream': () => `<path d="M-15 -3 Q-19 -12 -9 -13 Q-12 -21 -3 -21 Q-3 -28 4 -31 Q3 -25 7 -22 Q12 -19 8 -13 Q19 -12 15 -3 Q0 4 -15 -3Z" fill="#fffdf6" ${st()}/><path d="M-9 -12 Q0 -7 8 -13 M-4 -20 Q1 -17 6 -21" fill="none" stroke="#dfd0bb" stroke-width="1.8" stroke-linecap="round"/>`,
  't-mint': () => `<path d="M0 0 Q-18 -4 -17 -20 Q-1 -18 0 0Z" fill="#7cc576" ${st(1.7)}/><path d="M0 0 Q18 -6 15 -24 Q-1 -20 0 0Z" fill="#98d884" ${st(1.7)}/><path d="M-2 -3 L-12 -15 M2 -4 L10 -18" stroke="#4f9550" stroke-width="1.3"/>`,
  't-mallow': () => [[-9, 0, '#fff', -8], [8, 0, '#ffc4d6', 6], [0, -10, '#fff', 3]].map(([x, y, c, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-7 -10 V-2 Q0 3 7 -2 V-10Z" fill="${c}" ${st(1.6)}/><ellipse cx="0" cy="-10" rx="7" ry="3" fill="${c}" ${st(1.6)}/></g>`).join(''),
  't-orange': () => `<path d="M-18 -4 A18 18 0 0 1 18 -4Z" transform="rotate(-12 0 -4)" fill="#ff9a3c" ${st()}/><path d="M-14 -5 A14 14 0 0 1 14 -5Z" transform="rotate(-12 0 -4)" fill="#ffd489"/><path d="M0 -5 L0 -18 M0 -5 L-11 -11 M0 -5 L10 -14" stroke="#ff9a3c" stroke-width="1.8"/>`,
  't-cookie': () => `<circle cx="0" cy="-15" r="15" fill="#e3ae6c" ${st()}/><circle cx="0" cy="-15" r="14" fill="url(#swBall)"/>${[[-6, -20], [5, -22], [7, -11], [-4, -9], [0, -16]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="2.2" fill="#6f4632"/>`).join('')}`,
  't-mac': () => `<path d="M-15 -4 Q-15 0 0 1 Q15 0 15 -4 V-7 H-15Z" fill="#c9b2f0" ${st(1.7)}/><path d="M-14 -7 Q0 -4 14 -7 V-11 Q0 -8 -14 -11Z" fill="#fff6e2" ${st(1.4)}/><path d="M-15 -11 Q-15 -23 0 -23 Q15 -23 15 -11 Q0 -7 -15 -11Z" fill="#c9b2f0" ${st(1.7)}/><path d="M-9 -16 Q-7 -20 -2 -20" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".8"/>`,
  't-daisy': () => daisy(0, -12, 8.5, '#fff', 1.6),
  't-kiss': () => `<path d="M-13 -2 Q-16 -10 -8 -13 Q-9 -20 -3 -22 Q-1 -27 1 -30 Q2 -25 4 -21 Q10 -18 8 -13 Q16 -10 13 -2 Q0 3 -13 -2Z" fill="#ffd6e4" ${st(1.8)}/><path d="M-8 -12 Q0 -8 8 -13 M-3 -21 Q1 -19 4 -21" fill="none" stroke="#f09bb8" stroke-width="1.8" stroke-linecap="round"/>`,
  't-rose': () => `<path d="M-15 -4 Q-20 -10 -13 -13 M15 -4 Q20 -10 13 -13" fill="#8fcf84" ${st(1.4)}/><circle cx="0" cy="-12" r="13" fill="#ff9fbb" ${st()}/><path d="M-12 -10 Q-4 -2 6 -4 Q13 -8 11 -15 M-8 -16 Q-8 -8 0 -8 Q7 -9 7 -15 Q5 -21 -2 -19 Q-5 -16 -1 -14 Q3 -13 3 -16" fill="none" stroke="#dd6088" stroke-width="1.8" stroke-linecap="round"/>`,
  't-shell': () => `<path d="M0 0 C-20 -6 -20 -26 0 -27 C20 -26 20 -6 0 0Z" fill="#ffd2c2" ${st()}/><path d="M0 -1 V-26 M-2 -2 Q-12 -12 -9 -23 M2 -2 Q12 -12 9 -23" fill="none" stroke="#e59a86" stroke-width="1.7"/><path d="M-6 0 H6 L4 -4 H-4Z" fill="#ffb9a6" ${st(1.4)}/>`,
  't-gem': () => `<path d="M0 0 L-14 -15 L-8 -24 H8 L14 -15Z" fill="#9fd8f5" ${st()}/><path d="M-14 -15 H14 M-5 -15 L0 0 L5 -15 L0 -24Z" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M15 -27 v6 M12 -24 h6" stroke="#ffd36e" stroke-width="2" stroke-linecap="round"/>`,
  'e-candle': () => `<rect x="-4" y="-32" width="8" height="34" rx="2" fill="#fff" ${st(1.7)}/><path d="M-4 -26 L4 -31 M-4 -17 L4 -22 M-4 -8 L4 -13" stroke="#ff8fb1" stroke-width="3"/><path d="M0 -32 V-36" ${st(1.4)}/><path class="sw-flame" d="M0 -35 C-6 -40 -3 -46 0 -50 C3 -46 6 -40 0 -35Z" fill="#ffd04a" ${st(1.5)}/>`,
  'e-wafer': () => `<g transform="rotate(14)"><rect x="-6" y="-48" width="12" height="50" rx="5" fill="#edbb78" ${st(1.8)}/><path d="M-6 -40 L6 -46 M-6 -28 L6 -34 M-6 -16 L6 -22 M-6 -4 L6 -10" stroke="#a8693a" stroke-width="2.4"/><ellipse cx="0" cy="-47" rx="5" ry="2" fill="#74482f"/></g>`,
  'e-umb': () => `<g transform="rotate(10)"><path d="M0 2 V-34" stroke="#b87f48" stroke-width="2.6"/><path d="M-22 -30 Q-14 -50 0 -51 Q14 -50 22 -30 Q15 -34 11 -30 Q5 -34 0 -30 Q-5 -34 -11 -30 Q-15 -34 -22 -30Z" fill="#ff8fb1" ${st(1.8)}/><path d="M-11 -30 Q-9 -46 0 -51 Q9 -46 11 -30 Q5 -34 0 -30 Q-5 -34 -11 -30Z" fill="#ffe9a8" ${st(1.3)}/></g>`,
  'e-choc': () => `<g transform="rotate(-10)"><rect x="-10" y="-38" width="20" height="40" rx="2" fill="#74482f" ${st(1.8)}/><path d="M0 -38 V2 M-10 -25 H10 M-10 -12 H10" stroke="#4d2e1e" stroke-width="1.8"/><path d="M-7 -35 h4 M3 -35 h4" stroke="#b98565" stroke-width="2" stroke-linecap="round"/></g>`,
  'e-flag': () => `<path d="M0 2 V-46" stroke="#b87f48" stroke-width="2.8" stroke-linecap="round"/><path d="M1 -46 L26 -38 L1 -28Z" fill="#8fd3c0" ${st(1.7)}/><path d="${heartP(9, -37.5, 1)}" fill="#fff"/>`,
  'e-heart': () => `<path d="M0 2 V-22" stroke="#b87f48" stroke-width="2.6" stroke-linecap="round"/><path d="${heartP(0, -33, 4)}" fill="#ff6f91" ${st(1.8)}/><path d="M-9 -38 q1 -5 5 -5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>`,
  'e-cow': () => `<path d="M-13 -2 Q-17 -20 0 -21 Q17 -20 13 -2 Q0 3 -13 -2Z" fill="#fff" ${st(1.8)}/><path d="M6 -19 Q16 -15 13 -5 Q5 -8 6 -19Z" fill="#7a5a4e"/><ellipse cx="-17" cy="-32" rx="6" ry="3.4" transform="rotate(20 -17 -32)" fill="#fff" ${st(1.4)}/><ellipse cx="17" cy="-32" rx="6" ry="3.4" transform="rotate(-20 17 -32)" fill="#7a5a4e" ${st(1.4)}/><circle cx="0" cy="-29" r="13.5" fill="#fff" ${st(1.8)}/><path d="M3 -42 Q14 -39 13 -28 Q4 -29 3 -42Z" fill="#7a5a4e"/><ellipse cx="0" cy="-23" rx="8.5" ry="5.4" fill="#ffc4d6" ${st(1.4)}/><circle cx="-5" cy="-31" r="1.7" fill="${O}"/><circle cx="5.4" cy="-31" r="1.7" fill="${O}"/><path d="M-3 -24 v1 M3 -24 v1" ${st(1.6)}/>`,
  'e-bunt': () => `<path d="M-34 2 V-34 M34 2 V-34" stroke="#b87f48" stroke-width="2.8" stroke-linecap="round"/><path d="M-34 -34 Q0 -18 34 -34" fill="none" ${st(1.5)}/>${[-26, -13, 0, 13, 26].map((x, i) => { const y = -26 - (x * x) / 145; return `<path d="M${x - 5.5} ${f1(y)} h11 l-5.5 11Z" fill="${RB[i]}" ${st(1.2)}/>`; }).join('')}`,
  'e-spark': () => `<path d="M0 2 V-34" stroke="#9a8f8a" stroke-width="2.4" stroke-linecap="round"/><g class="sw-spark">${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; const r = i % 2 ? 9 : 16; return `<path d="M${f1(3 * Math.cos(a))} ${f1(-38 + 3 * Math.sin(a))} L${f1(r * Math.cos(a))} ${f1(-38 + r * Math.sin(a))}" stroke="${i % 2 ? '#ffb347' : '#ffd84a'}" stroke-width="2.6" stroke-linecap="round"/>`; }).join('')}<circle cx="0" cy="-38" r="4" fill="#fff" stroke="#ffb347" stroke-width="1.6"/></g>`,
  'x-olive': () => `<path d="M0 4 V-44" stroke="#c99a5a" stroke-width="2.6" stroke-linecap="round"/>${[-14, -29].map((y) => `<ellipse cx="0" cy="${y}" rx="8.5" ry="7" fill="#8fae4c" ${st(1.7)}/><circle cx="4" cy="${y}" r="2.4" fill="#e8483c"/><path d="M-5 ${y - 2} q1 -3 4 -3" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>`).join('')}<circle cx="0" cy="-45" r="3" fill="#ff8fb1" ${st(1.3)}/>`,
  'x-flag': () => `<path d="M0 4 V-48" stroke="#c99a5a" stroke-width="2.6" stroke-linecap="round"/><path d="M1 -48 H30 L25 -39 L30 -30 H1Z" fill="#fff" ${st(1.7)}/><path d="M4 -47 q8 0 6 6 q-6 3 -7 -1Z M16 -31 q0 -8 7 -7 q3 5 2 7Z" fill="#7a5a4e"/>`,
  'x-crisp': () => [[-12, -5, -18], [11, -5, 16], [0, -13, 4], [-3, -2, -4]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-13 0 Q-9 -10 0 -8 Q10 -11 13 -1 Q5 5 0 3 Q-8 6 -13 0Z" fill="#ffd97c" ${st(1.6)}/><path d="M-7 -2 Q0 -5 7 -2" stroke="#e0a53c" stroke-width="1.6" fill="none"/></g>`).join(''),
  'x-cherry': () => [[-9, -8], [9, -7], [0, -18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#f0604f" ${st(1.7)}/><circle cx="${x}" cy="${y}" r="8" fill="url(#swBall)"/><path d="M${x - 4} ${y - 8} l4 2 l4 -2" fill="none" stroke="#5fa854" stroke-width="2.4" stroke-linecap="round"/>`).join(''),
  'x-pickle': () => `<g transform="rotate(-14)"><rect x="-21" y="-14" width="42" height="15" rx="7.5" fill="#8fbf5a" ${st(1.8)}/>${[[-12, -9], [-3, -4], [6, -10], [14, -5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#5f8f38"/>`).join('')}<path d="M-14 -11 H4" stroke="#cbe6a0" stroke-width="2" stroke-linecap="round"/></g>`,
  'x-chips': () => `${[-13, -7, -1, 5, 11].map((x, i) => `<rect x="${x - 3}" y="${-46 + (i % 2) * 6}" width="6.5" height="26" rx="1.5" transform="rotate(${x * 0.8} ${x} -24)" fill="#ffd97c" ${st(1.4)}/>`).join('')}<path d="M-18 -27 Q0 -20 18 -27 L10 0 Q0 4 -10 0Z" fill="#fff" ${st(1.8)}/><path d="M-10 -24 L-6 1 M0 -23 V2 M10 -24 L6 1" stroke="#ff8f8f" stroke-width="3"/>`,
  'x-soup': () => `<path d="M-22 -20 Q-20 2 0 2 Q20 2 22 -20Z" fill="#bfe2f8" ${st()}/><path d="M22 -16 q12 0 7 9 q-4 5 -11 3" fill="none" ${st(2.4)}/><ellipse cx="0" cy="-20" rx="22" ry="7" fill="#fff" ${st()}/><ellipse cx="0" cy="-19.5" rx="18" ry="5" fill="#f0774f"/><path d="M-8 -20 Q0 -23 6 -19" stroke="#fff3df" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M-6 -31 q-4 -5 0 -10 M6 -31 q-4 -5 0 -10" stroke="#d8c8bf" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  'x-basil': () => `<path d="M0 0 Q-20 0 -21 -15 Q-5 -17 0 0Z" fill="#6db56a" ${st(1.7)}/><path d="M0 0 Q20 -2 20 -17 Q4 -17 0 0Z" fill="#6db56a" ${st(1.7)}/><path d="M0 -2 Q-13 -16 1 -30 Q13 -15 0 -2Z" fill="#8bcc7c" ${st(1.7)}/><path d="M0 -4 V-23 M-3 -3 L-14 -11 M3 -4 L14 -12" stroke="#3b7b45" stroke-width="1.4" stroke-linecap="round"/>`,
  'x-lime': () => `<path d="M-19 -13 Q0 -21 19 -13 Q14 3 0 3 Q-14 3 -19 -13Z" fill="#7dba3f" ${st(1.8)}/><path d="M-19 -13 Q0 -21 19 -13 Q12 -5 0 -5 Q-12 -5 -19 -13Z" fill="#e6f7b4" ${st(1.4)}/><path d="M-9 -9 L-5 -15 M0 -7 V-16 M9 -9 L5 -15" stroke="#a5d65c" stroke-width="2"/>`,
  'x-dip': () => `<path d="M-21 -13 Q-18 3 0 3 Q18 3 21 -13Z" fill="#a9d3f3" ${st()}/><ellipse cx="0" cy="-13" rx="21" ry="8" fill="#fff" ${st()}/><ellipse cx="0" cy="-12.5" rx="17" ry="5.6" fill="#fffaf0" ${st(1.2)}/><path d="M-7 -13 q4 -3 8 0 M4 -10 h3 M-10 -11 h2" stroke="#6db56a" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  'x-guac': () => `<path d="M-21 -13 Q-18 3 0 3 Q18 3 21 -13Z" fill="#7a6a62" ${st()}/><path d="M-13 2 l-3 5 M13 2 l3 5" ${st(3)}/><ellipse cx="0" cy="-13" rx="21" ry="8" fill="#94847b" ${st()}/><path d="M-17 -13 Q-10 -23 0 -19 Q11 -24 17 -13 Q0 -5 -17 -13Z" fill="#b5d46a" ${st(1.5)}/><circle cx="-5" cy="-15" r="1.8" fill="#e8483c"/><circle cx="6" cy="-15" r="1.8" fill="#e8483c"/>`,
  'x-chilli': () => `<path d="M-14 -20 Q-16 0 16 0 Q6 -5 2 -21 Q-6 -27 -14 -20Z" fill="#e8483c" ${st(1.8)}/><path d="M-15 -19 Q-6 -29 3 -20 Q-5 -17 -15 -19Z" fill="#7cc576" ${st(1.5)}/><path d="M-7 -24 Q-8 -31 -3 -34" ${st(2.6)} fill="none"/><path d="M-9 -14 Q-6 -6 0 -4" stroke="#fff" stroke-width="2.2" fill="none" opacity=".6" stroke-linecap="round"/>`,
  'x-daisy': () => daisy(0, -11, 8, '#fff', 1.6),
  ...SEASON_TOPS,
};
const SIDES = new Set(['x-dip', 'x-guac', 'x-lime', 'x-crisp', 'x-cherry', 'x-pickle', 'x-chips', 'x-soup', ...SEASON_SIDES]); // these start beside the food

// ---------- sprinkles ----------
function bit(id, x, y, i, r) {
  const a = Math.floor(r() * 180);
  if (SEASON_SPRINKLES[id]) return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a - 90})">${SEASON_SPRINKLES[id](i)}</g>`;
  if (id === 'k-rain') return `<path d="M-3.4 0 H3.4" transform="translate(${f1(x)} ${f1(y)}) rotate(${a})" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M-3.4 0 H3.4" transform="translate(${f1(x)} ${f1(y)}) rotate(${a})" stroke="${RB[i % 6]}" stroke-width="3.2" stroke-linecap="round"/>`;
  if (id === 'k-choc') return `<path d="M-5 0 q2.5 -5 5 0 t5 0" transform="translate(${f1(x)} ${f1(y)}) rotate(${a})" fill="none" stroke="${i % 3 ? '#5d3826' : '#a06a4c'}" stroke-width="2.6" stroke-linecap="round"/>`;
  if (id === 'k-pearl') return `<circle cx="${f1(x)}" cy="${f1(y)}" r="3.1" fill="${i % 3 ? '#fff' : '#ffd9e6'}" stroke="#b79a8c" stroke-width="1"/><circle cx="${f1(x - 1)}" cy="${f1(y - 1)}" r="1" fill="#fff"/>`;
  if (id === 'k-heart') return `<path d="${heartP(x, y, 1.05)}" fill="${['#ff7fa3', '#ffd0de', '#fff'][i % 3]}" ${st(0.9)}/>`;
  if (id === 'k-nut') return `<path d="M-3.6 1 L-1 -3 L3.4 -1.6 L2 2.6Z" transform="translate(${f1(x)} ${f1(y)}) rotate(${a})" fill="${i % 2 ? '#d9a463' : '#c08a48'}" ${st(0.9)}/>`;
  if (id === 'k-star') return `<path d="${starP(x, y, 4.6)}" fill="${i % 3 ? '#ffd45c' : '#fff1b8'}" ${st(0.9)}/>`;
  return `<path d="M-5 0 Q0 -6 5 0 Q0 4 -5 0Z" transform="translate(${f1(x)} ${f1(y)}) rotate(${a})" fill="${i % 2 ? '#ffa9bf' : '#ffd0dc'}" ${st(0.9)}/>`;
}
// Scatter n bits over an oval, skipping spots the test turns down.
function scatter(id, n, cx, cy, rx, ry, ok = () => true) {
  if (SEASON_SPRINKLES[id]) n = Math.round(n * 0.62); // these are bigger, so fewer of them
  const r = seq(id.length * 7 + id.charCodeAt(2)); let g = ''; let i = 0; let tries = 0;
  while (i < n && tries++ < n * 6) { const q = Math.sqrt((i + 0.6) / n); const a = i * 2.39996 + r() * 0.5; const x = cx + rx * q * Math.cos(a); const y = cy + ry * q * Math.sin(a); if (ok(x, y)) g += bit(id, x, y, i, r); i++; }
  return g;
}
const starry = (id, pts) => (id === 'd-star' ? pts.map(([x, y], i) => `<path d="${starP(x, y, i % 2 ? 2.6 : 3.8)}" fill="#ffe9a8"/>`).join('') : '');

// ---------- cakes ----------
const CR = 92; const CY = 23; const NA = 8; const NB = 34; const NC = 64; // the cut-out slice runs from NA to NC, meeting at NB
function cakeArt(d) {
  const L = d.l.map(idOf).map(piece).filter((p) => p.cat === 'sponge' || p.cat === 'fill'); const coat = ofCat(d, 'coat')[0]; const drip = ofCat(d, 'drip')[0]; const spr = ofCat(d, 'sprinkle')[0];
  if (!L.length) return { g: '', top: 0 };
  let y = 0; const lay = L.map((p) => { const h = p.cat === 'sponge' ? 32 : 9; const o = { p, y0: y, y1: y - h }; y -= h; return o; });
  let g = ''; let top = y; const id = `swc${++uid}`;
  const crumbs = (p, y0, x0, x1, n) => { const r = seq(n + y0); return Array.from({ length: n }, () => { const x = x0 + r() * (x1 - x0); return `<circle cx="${f1(x)}" cy="${f1(y0 - 6 - r() * 20 + front(CR, CY, x))}" r="1.5" fill="${p.c2}" opacity=".75"/>`; }).join(''); };
  if (!coat) {
    lay.forEach(({ p, y0, y1 }) => {
      if (p.cat === 'sponge') {
        g += cyl(y0, 32, CR, CY, p.c, p.c);
        if (p.id === 's-rain') g += RB.map((c, i) => `<path d="M${-CR + 1} ${y0 - 29 + i * 5.2} A${CR} ${CY} 0 0 0 ${CR - 1} ${y0 - 29 + i * 5.2}" fill="none" stroke="${c}" stroke-width="5.4"/>`).join('') + `<path d="${tube(y0, 32, CR, CY)}" fill="none" ${st()}/>${ell(y1, CR, CY, p.c)}`;
        else g += crumbs(p, y0, -84, 84, 14);
        g += `<path d="M${-CR + 1} ${y1 + 3} A${CR} ${CY} 0 0 0 ${CR - 1} ${y1 + 3}" fill="none" stroke="${p.c2}" stroke-width="4" opacity=".55"/>`;
      } else {
        const yf = (x) => y0 + front(CR + 3, CY + 2, x);
        g += `<path d="M${-CR - 3} ${y0} V${y1} A${CR + 3} ${CY + 1} 0 0 1 ${CR + 3} ${y1} V${y0} ${lobes(CR + 3, -CR - 3, 11, yf, [5, 9, 4, 11, 6])}Z" fill="${p.c}" ${st()}/>${ell(y1, CR + 2, CY + 1, p.c, 1.6)}${ell(y1, CR - 2, CY - 1, 'url(#swTop)', 0)}`;
        if (p.id === 'f-berry') g += [-70, -44, -14, 18, 46, 72].map((x, i) => `<circle cx="${x}" cy="${f1(yf(x) - 5)}" r="5" fill="${i % 2 ? '#6f7fd0' : '#e8506c'}" ${st(1.3)}/>`).join('');
      }
    });
  } else {
    // Iced all over, with a slice cut out so the layers show.
    top -= 5; const Y = (x) => front(CR, CY, x); const cb = 0; const H = top;
    const cut = `M${NA} ${f1(H + Y(NA))} L${NB} ${H + cb} L${NC} ${f1(H + Y(NC))} V${f1(Y(NC) + 14)} H${NA}Z`;
    const face = (xa, xb, oa, ob, y0, y1, c, w = 0.8) => `<path d="M${xa} ${f1(y0 + oa)} L${xb} ${f1(y0 + ob)} L${xb} ${f1(y1 + ob)} L${xa} ${f1(y1 + oa)}Z" fill="${c}" ${st(w)}/>`;
    const both = (y0, y1, c) => face(NA, NB, Y(NA), cb, y0, y1, c) + face(NB, NC, cb, Y(NC), y0, y1, c);
    lay.forEach(({ p, y0, y1 }) => { if (p.id === 's-rain') RB.forEach((c, i) => { g += both(y1 + (32 / 6) * (6 - i), y1 + (32 / 6) * (5 - i), c); }); else { g += both(y0, y1, p.c); if (p.cat === 'sponge') g += [[NA + 6, 10], [NA + 16, 20], [NB + 8, 9], [NB + 20, 19], [NB + 12, 25]].map(([x, u]) => `<circle cx="${x}" cy="${f1(y0 - u + (x < NB ? Y(NA) * (NB - x) / (NB - NA) : Y(NC) * (x - NB) / (NC - NB)))}" r="1.5" fill="${p.c2}"/>`).join(''); } });
    g += both(H + 5, H, coat.c);
    g += `<path d="M${NB} ${H + cb} L${NC} ${f1(H + Y(NC))} V${f1(Y(NC))} L${NB} ${cb}Z" fill="#6b3b2a" opacity=".14"/>`;
    const fillC = coat.id === 'c-ombre' ? `url(#${id}g)` : coat.c;
    g += `<defs><clipPath id="${id}"><path clip-rule="evenodd" d="M-140 ${H - 80} H140 V60 H-140Z ${cut}"/></clipPath>${coat.id === 'c-ombre' ? `<linearGradient id="${id}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#ffc79a"/><stop offset="1" stop-color="#ff9fb6"/></linearGradient>` : ''}</defs>`;
    const pipe = (yy, r, n) => ring(n, CR + 1, CY + 1, (x, ry) => (ry < -4 ? '' : `<circle cx="${x}" cy="${f1(yy + ry)}" r="${r}" fill="${coat.c}" ${st(1.3)}/><path d="M${f1(x - r * 0.5)} ${f1(yy + ry - r * 0.3)} q${f1(r * 0.4)} ${-f1(r * 0.6)} ${r} ${-f1(r * 0.2)}" stroke="#fff" stroke-width="1.5" fill="none" opacity=".7"/>`), 0.08);
    let c = `<path d="${tube(0, -H, CR, CY)}" fill="${fillC}" ${st()}/><path d="${tube(0, -H, CR, CY)}" fill="url(#swSh)"/>${[0.3, 0.62].map((u) => `<path d="M${-CR + 6} ${f1(H * u)} A${CR} ${CY} 0 0 0 ${CR - 6} ${f1(H * u)}" fill="none" stroke="${coat.c2}" stroke-width="1.6" opacity=".55" stroke-dasharray="26 9"/>`).join('')}${ell(H, CR, CY, coat.id === 'c-ombre' ? '#fff0b8' : coat.c)}${ell(H, CR - 3, CY - 2, 'url(#swTop)', 0)}`;
    if (drip) c += cakeDrip(H, drip);
    c += pipe(-3, 7.5, 30);
    g += `<g clip-path="url(#${id})">${c}</g><path d="M${NA} ${f1(Y(NA))} V${f1(H + Y(NA))} L${NB} ${H + cb} L${NC} ${f1(H + Y(NC))} V${f1(Y(NC))}" fill="none" ${st(2)}/>`;
  }
  if (drip && !coat) g += cakeDrip(top, drip);
  if (spr) g += scatter(spr.id, 34, 0, top, CR - 9, CY - 5, (x, yy) => !coat || x < NA - 4 || x > NC + 2 || yy < top - 4);
  return { g, top, rx: CR, ry: CY };
}
const cakeDrip = (H, p) => { const yf = (x) => H + front(CR + 1, CY + 1, x); return `<path d="M${-CR - 1} ${H} A${CR + 1} ${CY + 1} 0 0 1 ${CR + 1} ${H} ${lobes(CR + 1, -CR - 1, 12, yf, [16, 30, 12, 36, 20, 26, 10])}Z" fill="${p.c}" ${st()}/>${ell(H, CR - 6, CY - 4, 'url(#swTop)', 0)}<path d="M-74 ${H + 15} q14 8 30 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>${starry(p.id, [[-60, H + 4], [-30, H - 10], [0, H + 12], [36, H - 8], [70, H + 3], [-44, H + 26], [-10, H + 34], [76, H + 22]])}`; };

// ---------- cupcakes ----------
function caseArt(p, h = 62) {
  const top = 55; const bot = 40; let g = `<path d="M${-top} ${-h} L${-bot} 2 Q0 14 ${bot} 2 L${top} ${-h} Q0 ${-h + 18} ${-top} ${-h}Z" fill="${p.c}" ${st()}/>`;
  const n = 11; const X = (i, w) => -w + (2 * w * i) / n; const bow = (x, w, k) => k * (1 - (x / w) ** 2);
  for (let i = 0; i < n; i++) {
    if (p.id === 'w-blue' || p.id === 'w-gold') { if (i % 2) g += `<path d="M${f1(X(i, top))} ${f1(-h + bow(X(i, top), top, 9))} L${f1(X(i, bot))} ${f1(2 + bow(X(i, bot), bot, 6))} L${f1(X(i + 1, bot))} ${f1(2 + bow(X(i + 1, bot), bot, 6))} L${f1(X(i + 1, top))} ${f1(-h + bow(X(i + 1, top), top, 9))}Z" fill="${p.c2}" opacity="${p.id === 'w-gold' ? 0.6 : 0.85}"/>`; }
    if (i) g += `<path d="M${f1(X(i, top))} ${f1(-h + bow(X(i, top), top, 9))} L${f1(X(i, bot))} ${f1(2 + bow(X(i, bot), bot, 6))}" stroke="${O}" stroke-width="1.1" opacity=".35"/>`;
  }
  if (p.id === 'w-dots') g += [[-34, -40], [-12, -32], [12, -34], [34, -42], [-24, -18], [0, -12], [23, -17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#fff"/>`).join('');
  if (p.id === 'w-cow') g += '<path d="M-44 -44 q14 -8 20 4 q-2 12 -14 8 q-8 -4 -6 -12Z M6 -30 q14 -8 20 4 q0 12 -14 10 q-10 -4 -6 -14Z M-18 -14 q10 -4 12 4 q-4 8 -10 5Z M32 -44 q8 -3 12 -2 l-4 12 q-9 0 -8 -10Z" fill="#7a5a4e"/>';
  return `${g}<path d="M${-top} ${-h} L${-bot} 2 Q0 14 ${bot} 2 L${top} ${-h} Q0 ${-h + 18} ${-top} ${-h}Z" fill="url(#swSh)"/><path d="M${-top} ${-h} L${-bot} 2 Q0 14 ${bot} 2 L${top} ${-h}" fill="none" ${st()}/>`;
}
const TIER = [[62, 34], [47, 30], [31, 26]];
function swirl(p, yb, i, last) {
  const [w, h] = TIER[i]; const y = yb - h;
  let g = `<path d="M${-w + 6} ${yb + 7} C${-w - 12} ${yb - 2} ${-w - 4} ${y + 4} ${f1(-w * 0.62)} ${y + 2} Q0 ${y - 9} ${f1(w * 0.62)} ${y + 2} C${w + 4} ${y + 4} ${w + 12} ${yb - 2} ${w - 6} ${yb + 7} Q0 ${yb + 19} ${-w + 6} ${yb + 7}Z" fill="${p.c}" ${st()}/><path d="M${-w + 6} ${yb + 7} C${-w - 12} ${yb - 2} ${-w - 4} ${y + 4} ${f1(-w * 0.62)} ${y + 2} Q0 ${y - 9} ${f1(w * 0.62)} ${y + 2} C${w + 4} ${y + 4} ${w + 12} ${yb - 2} ${w - 6} ${yb + 7} Q0 ${yb + 19} ${-w + 6} ${yb + 7}Z" fill="url(#swSh)"/>`;
  g += [-0.62, -0.2, 0.22, 0.6].map((k) => `<path d="M${f1(w * k - 7)} ${f1(yb + 9 - Math.abs(k) * 4)} Q${f1(w * k - 2)} ${f1(yb - h * 0.4)} ${f1(w * k + 12)} ${f1(y + 5)}" fill="none" stroke="${p.c2}" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>`).join('');
  if (last) g += `<path d="M${f1(-w * 0.45)} ${y + 3} Q${f1(-w * 0.35)} ${y - 13} -2 ${y - 18} Q4 ${y - 21} 3 ${y - 27} Q14 ${y - 19} ${f1(w * 0.36)} ${y - 8} Q${f1(w * 0.5)} ${y - 2} ${f1(w * 0.45)} ${y + 3} Q0 ${y + 10} ${f1(-w * 0.45)} ${y + 3}Z" fill="${p.c}" ${st()}/><path d="M${f1(-w * 0.28)} ${y + 1} Q0 ${y - 3} ${f1(w * 0.2)} ${y - 11}" stroke="${p.c2}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/>`;
  return g;
}
function cupArt(d) {
  const cs = ofCat(d, 'case')[0]; const cup = ofCat(d, 'cup')[0]; const fr = ofCat(d, 'frost'); const drip = ofCat(d, 'drip')[0]; const spr = ofCat(d, 'sprinkle')[0];
  if (!cs) return { g: '', top: 0 };
  let g = ''; let top = -62;
  if (cup) { g += `<path d="M-54 -58 C-64 -82 -34 -88 0 -88 C34 -88 64 -82 54 -58 Q0 -38 -54 -58Z" fill="${cup.c}" ${st()}/><path d="M-54 -58 C-64 -82 -34 -88 0 -88 C34 -88 64 -82 54 -58 Q0 -38 -54 -58Z" fill="url(#swBall)"/>${[[-36, -66], [-14, -58], [12, -60], [34, -68], [-24, -78], [22, -78], [0, -72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${cup.c2}"/>`).join('')}`; top = -86; } else g += `<ellipse cx="0" cy="-62" rx="55" ry="9" fill="${cs.c2 === '#fff' ? '#e9dfd6' : cs.c2}" ${st()}/>`;
  g += caseArt(cs);
  let yb = -76;
  fr.forEach((p, i) => { g += swirl(p, yb, i, i === fr.length - 1); yb -= TIER[i][1] - 3; });
  if (fr.length) {
    const i = fr.length - 1; const [w, h] = TIER[i]; const base = yb + TIER[i][1] - 3; const y = base - h; top = y - 22;
    if (drip) { const yf = (x) => y + 3 + 7 * (1 - (x / w) ** 2); g += `<path d="M${f1(-w * 0.86)} ${y + 5} Q${f1(-w * 0.42)} ${y - 13} -3 ${y - 19} Q3 ${y - 22} 3 ${y - 28} Q14 ${y - 20} ${f1(w * 0.42)} ${y - 9} Q${f1(w * 0.7)} ${y - 3} ${f1(w * 0.86)} ${y + 5} ${lobes(w * 0.86, -w * 0.86, 6, (x) => yf(x) - 2, [12, 24, 14, 28, 11, 18])}Z" fill="${drip.c}" ${st()}/><path d="M${f1(-w * 0.45)} ${y - 1} Q${f1(-w * 0.2)} ${y - 11} 0 ${y - 13}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>${starry(drip.id, [[-w * 0.5, y + 3], [0, y - 4], [w * 0.4, y + 2], [w * 0.1, y + 14]])}`; }
    if (spr) { const all = -76 - y; g += scatter(spr.id, 14 + 9 * fr.length, 0, -76 - all / 2, 50, all / 2 + 5, (x, yy) => Math.abs(x) < 56 - ((-72 - yy) / (all + 16)) * 40); }
  }
  return { g, top, rx: 30, ry: 10, cup: true, n: fr.length };
}

// ---------- ice cream ----------
function scoopArt(p, x, y, r, drip) {
  const skirt = lobes(x + r * 1.02, x - r * 1.02, 6, () => y + r * 0.42, [r * 0.42, r * 0.3, r * 0.46]);
  const ball = `M${f1(x - r * 1.02)} ${f1(y + r * 0.42)} C${f1(x - r * 1.12)} ${f1(y - r * 0.4)} ${f1(x - r * 0.62)} ${f1(y - r)} ${f1(x)} ${f1(y - r)} C${f1(x + r * 0.62)} ${f1(y - r)} ${f1(x + r * 1.12)} ${f1(y - r * 0.4)} ${f1(x + r * 1.02)} ${f1(y + r * 0.42)} ${skirt}Z`;
  const rnd = seq(p.id.charCodeAt(2) * 31 + 5); let bits = '';
  const chips = { 'i-van': ['#a8854e', 12, 1.1], 'i-straw': ['#e8728f', 9, 2.6], 'i-choc': ['#74482f', 7, 2], 'i-mint': ['#6f4632', 10, 2.4], 'i-cookie': ['#5d4a44', 11, 2.8], 'i-mango': ['#ffe0a0', 6, 2.6], 'i-pist': ['#7f9a4a', 9, 2], 'i-cane': ['#e8506c', 11, 2.8], 'i-rhub': ['#f07f9b', 9, 3], 'i-sun': ['#ff9a3c', 7, 2.4], 'i-tapp': ['#c8483c', 9, 2.8] }[p.id];
  if (chips) for (let i = 0; i < chips[1]; i++) { const a = i * 2.4; const q = r * 0.86 * Math.sqrt((i + 0.5) / chips[1]); bits += `<ellipse cx="${f1(x + q * Math.cos(a))}" cy="${f1(y - r * 0.12 + q * 0.85 * Math.sin(a))}" rx="${f1(chips[2] * (0.8 + rnd() * 0.5))}" ry="${chips[2] * 0.8}" transform="rotate(${Math.floor(rnd() * 90)} ${f1(x + q * Math.cos(a))} ${f1(y - r * 0.12 + q * 0.85 * Math.sin(a))})" fill="${chips[0]}"/>`; }
  if (p.id === 'i-blue') bits = `<path d="M${x - r * 0.8} ${y} q${r * 0.4} ${-r * 0.5} ${r * 0.8} 0 t${r * 0.7} ${-r * 0.1} M${x - r * 0.5} ${y - r * 0.6} q${r * 0.4} ${r * 0.4} ${r} ${r * 0.05}" fill="none" stroke="${p.c2}" stroke-width="4" stroke-linecap="round"/>`;
  if (p.id === 'i-candy') bits = `<path d="M${x - r * 0.9} ${y + r * 0.1} Q${x} ${y - r * 0.5} ${x + r * 0.95} ${y + r * 0.1} Q${x + r * 0.5} ${y - r * 0.8} ${x} ${y - r * 0.8} Q${x - r * 0.6} ${y - r * 0.8} ${x - r * 0.9} ${y + r * 0.1}Z" fill="${p.c2}" opacity=".85"/>`;
  let g = `<path d="${ball}" fill="${p.c}" ${st()}/>${bits}<path d="${ball}" fill="url(#swBall)"/>`;
  if (drip) g += `<path d="M${f1(x - r * 0.93)} ${f1(y - r * 0.24)} C${f1(x - r * 0.8)} ${f1(y - r * 0.8)} ${f1(x - r * 0.45)} ${f1(y - r * 1.07)} ${f1(x)} ${f1(y - r * 1.07)} C${f1(x + r * 0.45)} ${f1(y - r * 1.07)} ${f1(x + r * 0.8)} ${f1(y - r * 0.8)} ${f1(x + r * 0.93)} ${f1(y - r * 0.24)} ${lobes(x + r * 0.93, x - r * 0.93, 6, (q) => y - r * 0.24 + r * 0.16 * (1 - ((q - x) / r) ** 2), [r * 0.3, r * 0.75, r * 0.4, r * 0.85, r * 0.35, r * 0.6])}Z" fill="${drip.c}" ${st(1.8)}/><path d="M${f1(x - r * 0.55)} ${f1(y - r * 0.62)} Q${f1(x - r * 0.35)} ${f1(y - r * 0.88)} ${f1(x - r * 0.05)} ${f1(y - r * 0.9)}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>${starry(drip.id, [[x - r * 0.4, y - r * 0.4], [x + r * 0.2, y - r * 0.65], [x + r * 0.55, y - r * 0.25], [x, y - r * 0.12]])}`;
  return g;
}
// Each base: art behind the scoops, art in front, and where the scoops sit.
const PILE = (y, w) => [[[0, y]], [[-w, y], [w, y]], [[-w, y], [w, y], [0, y - 38]], [[-w, y], [w, y], [0, y - 38], [0, y - 82]]];
const waffle = (x0, y0, x1, y1, n) => { let g = ''; for (let i = 0; i <= n; i++) { const t = i / n; g += `<path d="M${f1(x0 + (x1 - x0) * t)} ${y0} L${f1(x0 + (x1 - x0) * t - 26)} ${y1} M${f1(x0 + (x1 - x0) * t)} ${y0} L${f1(x0 + (x1 - x0) * t + 26)} ${y1}"/>`; } return g; };
function vessel(p) {
  if (p.id === 'n-cone' || p.id === 'n-choc') {
    const cid = `swc${++uid}`; const cone = 'M-33 -108 Q0 -98 33 -108 L7 -10 H-7Z';
    return { r: 37, tall: true, back: '', spots: (n) => Array.from({ length: n }, (_, i) => [0, -124 - i * 47]), front: `<defs><clipPath id="${cid}"><path d="${cone}"/></clipPath></defs><path d="${cone}" fill="${p.c}" ${st()}/><g clip-path="url(#${cid})" stroke="#c88d48" stroke-width="2.4" fill="none">${waffle(-48, -112, 48, 0, 7)}</g><path d="${cone}" fill="url(#swSh)"/><path d="M-37 -112 Q0 -99 37 -112 L35 -98 Q0 -85 -35 -98Z" fill="${p.id === 'n-choc' ? '#74482f' : '#e0a55e'}" ${st()}/>${p.id === 'n-choc' ? [-22, -8, 8, 22].map((x, i) => `<path d="M-3 0 H3" transform="translate(${x} ${-97 - Math.abs(x) * 0.12}) rotate(${i * 47})" stroke="${RB[i]}" stroke-width="3" stroke-linecap="round"/>`).join('') : ''}<path d="${tube(4, 34, 40, 10)}" fill="#dca56a" ${st()}/><path d="${tube(4, 34, 40, 10)}" fill="url(#swSh)"/><ellipse cx="0" cy="-30" rx="40" ry="10" fill="#edc08a" ${st()}/><path d="M-17 -29 A17 5 0 0 0 17 -29 L13 -44 H-13Z" fill="${p.c}"/><path d="M-13.5 -40 L-17 -29 A17 5 0 0 0 17 -29 L13.5 -40" fill="none" ${st(1.8)}/><path d="${heartP(0, -9, 2)}" fill="#ff8fb1" ${st(1.2)}/>` };
  }
  if (p.id === 'n-glass') return { r: 33, spots: (n) => PILE(-104, 25)[n - 1], back: '<path d="M-60 -98 Q0 -116 60 -98 L16 -26 H-16Z" fill="#dff1fb" opacity=".8"/>', front: `<path d="M-62 -100 Q0 -80 62 -100 C58 -58 30 -40 10 -32 L8 -12 Q34 -8 36 2 Q0 12 -36 2 Q-34 -8 -8 -12 L-10 -32 C-30 -40 -58 -58 -62 -100Z" fill="#cfe9f7" fill-opacity=".62" ${st()}/><path d="M-50 -84 C-46 -66 -34 -52 -20 -45" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M-62 -100 Q0 -80 62 -100" fill="none" stroke="#fff" stroke-width="2"/>` };
  if (p.id === 'n-bowl') return { r: 35, spots: (n) => PILE(-62, 29)[n - 1], back: '<ellipse cx="0" cy="-52" rx="72" ry="14" fill="#f3a7bf" stroke="#6b4a3f" stroke-width="2"/>', front: `<path d="M-72 -52 A72 14 0 0 0 72 -52 C70 -16 40 -2 26 0 Q0 8 -26 0 C-40 -2 -70 -16 -72 -52Z" fill="${p.c}" ${st()}/><path d="M-72 -52 A72 14 0 0 0 72 -52 C70 -16 40 -2 26 0 Q0 8 -26 0 C-40 -2 -70 -16 -72 -52Z" fill="url(#swSh)"/>${[-44, -15, 15, 44].map((x) => `<path d="${heartP(x, -24 - Math.abs(x) * 0.12, 1.7)}" fill="#fff"/>`).join('')}` };
  if (p.id === 'n-wbowl') { const cid = `swc${++uid}`; const b = `M-74 -58 ${lobes(-74, 74, 7, (x) => -58 + 14 * (1 - (x / 74) ** 2), [-10])} C66 -20 42 -2 26 0 Q0 8 -26 0 C-42 -2 -66 -20 -74 -58Z`; return { r: 35, spots: (n) => PILE(-66, 29)[n - 1], back: '<ellipse cx="0" cy="-56" rx="72" ry="14" fill="#d59b54" stroke="#6b4a3f" stroke-width="2"/>', front: `<defs><clipPath id="${cid}"><path d="${b}"/></clipPath></defs><path d="${b}" fill="${p.c}" ${st()}/><g clip-path="url(#${cid})" stroke="#c88d48" stroke-width="2.6" fill="none">${waffle(-80, -70, 80, 10, 9)}</g><path d="${b}" fill="url(#swSh)"/>` }; }
  // banana boat: a long glass dish, a banana either side and the scoops in a row
  return { r: 30, spots: (n) => [[[0, -44]], [[-26, -44], [26, -44]], [[-50, -42], [50, -42], [0, -46]], [[-50, -42], [50, -42], [0, -46], [0, -90]]][n - 1], back: `<path d="M-104 -40 Q-60 -62 0 -58 Q60 -62 104 -40 Q60 -30 0 -30 Q-60 -30 -104 -40Z" fill="#ffe57a" ${st()}/>`, front: `<path d="M-106 -40 Q-52 -14 0 -14 Q52 -14 106 -40 Q92 -22 60 -14 Q0 -2 -60 -14 Q-92 -22 -106 -40Z" fill="#ffe57a" ${st()}/><path d="M-96 -34 Q-46 -13 0 -12 Q46 -13 96 -34" fill="none" stroke="#e9c95a" stroke-width="2.4"/><path d="M-106 -30 Q0 6 106 -30 Q90 0 40 4 Q0 9 -40 4 Q-90 0 -106 -30Z" fill="#cfe9f7" fill-opacity=".75" ${st()}/><path d="M-84 -14 Q-64 -4 -40 -2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>` };
}
function iceArt(d) {
  const base = ofCat(d, 'cone')[0]; const sc = ofCat(d, 'scoop'); const drip = ofCat(d, 'drip')[0]; const spr = ofCat(d, 'sprinkle')[0];
  if (!base) return { g: '', top: 0 };
  const v = vessel(base); const at = sc.length ? v.spots(sc.length) : []; let g = v.back; let top = { 'n-cone': -108, 'n-choc': -108, 'n-glass': -100 }[base.id] || -58;
  const isTop = ([x, y]) => !at.some(([a, b]) => b < y - 10 && Math.abs(a - x) < 12) && !(v.tall && y > at[at.length - 1][1]);
  sc.forEach((p, i) => { g += scoopArt(p, at[i][0], at[i][1], v.r, drip && isTop(at[i]) ? drip : null); });
  if (spr) at.filter(isTop).forEach(([x, y]) => { g += scatter(spr.id, 13, x, y - v.r * 0.4, v.r * 0.74, v.r * 0.48); });
  g += v.front;
  if (at.length) top = Math.min(...at.map((q) => q[1])) - v.r + 7;
  return { g, top, rx: v.r, ry: 10, scoops: at, r: v.r };
}

// ---------- sandwiches ----------
const BW = 100; const BY = 25;
const seeds = (list, c = '#fff6dc') => list.map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.2" transform="rotate(${a} ${x} ${y})" fill="${c}" ${st(0.9)}/>`).join('');
function breadBase(p) {
  if (p.id === 'b-crois') return { h: 18, g: `<path d="M-116 -6 Q-104 -30 -60 -32 H60 Q104 -30 116 -6 Q96 18 40 20 H-40 Q-96 18 -116 -6Z" fill="${p.c}" ${st()}/><path d="M-116 -6 Q-104 -30 -60 -32 H60 Q104 -30 116 -6 Q96 18 40 20 H-40 Q-96 18 -116 -6Z" fill="url(#swSh)"/><path d="M-72 14 Q-80 2 -76 -8 M-28 20 Q-34 8 -30 -4 M28 20 Q34 8 30 -4 M72 14 Q80 2 76 -8" fill="none" stroke="${p.c2}" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="-18" rx="92" ry="17" fill="#ffe2ac" ${st(1.6)}/>` };
  const crumb = { 'b-white': '#fff6e2', 'b-brown': '#ecc99a', 'b-rose': '#f7bfce', 'b-pretz': '#f3d5a8' }[p.id] || '#ffe8bd';
  const h = 18; return { h, g: `${cyl(0, h, BW, BY, p.id === 'b-white' ? '#e8b878' : p.c, p.c2)}${ell(-h, BW - 5, BY - 2.5, crumb, 0)}${ell(-h, BW - 8, BY - 4, 'url(#swTop)', 0)}${p.id === 'b-bagel' ? `<ellipse cx="0" cy="${-h}" rx="24" ry="6" fill="#c89250" ${st(1.4)}/>` : ''}` };
}
function breadLid(p, y) {
  const at = (g) => `<g transform="translate(0 ${f1(y)})">${g}</g>`;
  if (p.id === 'b-crois') return { h: 50, g: at(`<path d="M-118 4 C-116 -26 -84 -52 -46 -56 Q0 -66 46 -56 C84 -52 116 -26 118 4 Q104 18 86 10 Q60 26 30 20 Q0 28 -30 20 Q-60 26 -86 10 Q-104 18 -118 4Z" fill="${p.c}" ${st()}/><path d="M-118 4 C-116 -26 -84 -52 -46 -56 Q0 -66 46 -56 C84 -52 116 -26 118 4 Q104 18 86 10 Q60 26 30 20 Q0 28 -30 20 Q-60 26 -86 10 Q-104 18 -118 4Z" fill="url(#swBall)"/><path d="M-86 10 Q-92 -20 -66 -48 M-30 20 Q-44 -20 -26 -59 M30 20 Q44 -20 26 -59 M86 10 Q92 -20 66 -48" fill="none" stroke="${p.c2}" stroke-width="4" stroke-linecap="round"/>`) };
  if (p.id === 'b-white' || p.id === 'b-brown') return { h: 21, g: at(`${cyl(0, 21, BW + 1, BY, p.id === 'b-white' ? '#e8b878' : p.c, p.id === 'b-white' ? '#e2ab68' : '#b98552')}${p.id === 'b-white' ? `${ell(-21, BW - 6, BY - 3, '#f2cb8d', 0)}<path d="M-56 -24 Q-30 -32 0 -30 M-30 -14 Q10 -8 46 -14" stroke="#fff1d2" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>` : seeds([[-60, -22, 20], [-34, -30, -30], [-14, -18, 60], [12, -31, 10], [30, -14, -20], [54, -25, 40], [70, -17, 0], [-44, -11, 0]], '#ffeec4')}`) };
  const H = 46; const dome = `M${-BW - 2} -2 C${-BW - 4} ${-H + 4} -58 ${-H - 8} 0 ${-H - 8} C58 ${-H - 8} ${BW + 4} ${-H + 4} ${BW + 2} -2 A${BW + 2} ${BY} 0 0 1 ${-BW - 2} -2Z`;
  let x = '';
  if (p.id === 'b-bun' || p.id === 'b-rose') x = seeds([[-50, -28, -30], [-24, -42, -10], [6, -47, 20], [34, -39, 10], [56, -25, 40], [-10, -28, 60], [22, -24, -30], [-66, -12, 0], [-34, -14, 30], [4, -10, 0], [44, -9, 20]]);
  if (p.id === 'b-bagel') x = `<ellipse cx="0" cy="-42" rx="27" ry="9" fill="#a8692c" ${st()}/><path d="M-24 -40 A27 9 0 0 0 24 -40" fill="none" stroke="#f2c68a" stroke-width="3"/>${seeds([[-58, -24, -30], [-42, -36, 0], [48, -36, 20], [62, -20, 40], [-20, -18, 30], [16, -16, -20], [40, -20, 60], [-44, -10, 0]], '#4d3a32')}`;
  if (p.id === 'b-pretz') x = `<path d="M-26 -44 L26 -16 M26 -44 L-26 -16" stroke="#e8c08c" stroke-width="7" stroke-linecap="round"/>${[[-54, -26], [-38, -38], [40, -38], [56, -24], [0, -48], [-46, -10], [48, -8], [0, -8]].map(([a, b]) => `<rect x="${a}" y="${b}" width="5" height="5" rx="1" fill="#fff" ${st(0.8)}/>`).join('')}`;
  return { h: H, g: at(`<path d="${dome}" fill="${p.c}" ${st()}/><path d="${dome}" fill="url(#swBall)"/>${x}`) };
}
// One thing in a sandwich, lying on height y. Returns its drawing and how much it raises the stack.
function layerArt(p, y) {
  const F = (x, rx = 96, ry = 23) => y + front(rx, ry, x); const sl = (list, fn) => list.map(([x, yy, i]) => fn(x, yy, i)).join('');
  const spots = (n, rx, ry) => Array.from({ length: n }, (_, i) => { const a = Math.PI * 2 * (i / n) + 0.3; return [f1(rx * Math.cos(a)), f1(y - 4 + ry * Math.sin(a)), i]; }).sort((a, b) => a[1] - b[1]);
  const disc = (x, yy, r, c, inside, h = 6) => `<g transform="translate(${x} ${yy})"><path d="M${-r} ${-h} V0 A${r} ${f1(r * 0.34)} 0 0 0 ${r} 0 V${-h}Z" fill="${c}" ${st(1.7)}/><ellipse cx="0" cy="${-h}" rx="${r}" ry="${f1(r * 0.34)}" fill="${c}" ${st(1.7)}/>${inside}</g>`;
  if (p.cat === 'spread') return { h: 6, g: `<path d="M-92 ${y - 5} A92 23 0 0 1 92 ${y - 5} ${lobes(92, -92, 9, (x) => y - 5 + front(92, 23, x), [8, 20, 7, 14, 26, 9])}Z" fill="${p.c}" ${st()}/><path d="M-66 ${y - 6} Q-30 ${y - 18} 6 ${y - 8} T66 ${y - 8}" fill="none" stroke="${p.c2}" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M-70 ${y + 10} q8 5 16 7" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6" fill="none"/>` };
  if (p.id === 'g-let' || p.id === 'g-purp') { const w = (o, l) => `M${-106 + o} ${y - 4} A${104 - o} 26 0 0 1 ${106 - o} ${y - 4} ${lobes(106 - o, -106 + o, 12, (x) => y - 4 + front(107, 25, x), l)}Z`; return { h: 11, g: `<path d="${w(0, [14, 22, 12, 19])}" fill="${p.c}" ${st()}/><path d="${w(12, [6, 10, 5])}" transform="translate(0 -6)" fill="${p.id === 'g-let' ? '#bfe89a' : '#d9b8ec'}" stroke="${p.c2}" stroke-width="1.8"/>${[-70, -40, -8, 24, 56].map((x) => `<path d="M${x} ${f1(F(x) + 8)} q4 -8 12 -12" stroke="${p.c2}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join('')}` }; }
  if (p.cat === 'green') { const n = p.id === 'g-cress' ? 26 : 15; const r = seq(n + 3); let g = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2; const x = 86 * Math.cos(a) * (0.94 + r() * 0.12); const yy = y - 3 + 22 * Math.sin(a); const t = Math.atan2(Math.sin(a) * 0.55, Math.cos(a)) * 57.3; g += `<g transform="translate(${f1(x)} ${f1(yy)}) rotate(${f1(t)})">${p.id === 'g-cress' ? `<path d="M-10 0 H6" stroke="#dff2c0" stroke-width="3"/><circle cx="9" cy="-3.4" r="4.2" fill="${p.c}" ${st(1.1)}/><circle cx="9" cy="3.4" r="4.2" fill="${p.c}" ${st(1.1)}/>` : p.id === 'g-rock' ? `<path d="M-14 0 Q-6 -10 0 -4 Q6 -12 12 -4 Q24 -5 26 0 Q24 5 12 4 Q6 12 0 4 Q-6 10 -14 0Z" fill="${i % 2 ? p.c : '#86c46a'}" ${st(1.5)}/><path d="M-10 0 H20" stroke="${p.c2}" stroke-width="1.5"/>` : `<path d="M-14 0 Q2 -15 25 0 Q2 15 -14 0Z" fill="${i % 2 ? p.c : '#6db56a'}" ${st(1.5)}/><path d="M-10 0 H19" stroke="${p.c2}" stroke-width="1.6"/>`}</g>`; } return { h: 9, g: `<ellipse cx="0" cy="${y - 4}" rx="84" ry="20" fill="${p.c}"/>${g}` }; }
  if (p.id === 'l-cheese') return { h: 8, g: `<path d="M-108 ${y - 4} L-14 ${y - 29} L108 ${y - 9} L62 ${y + 14} L30 ${y + 36} L4 ${y + 20} L-46 ${y + 17} L-64 ${y + 26} L-78 ${y + 9}Z" fill="${p.c}" ${st()}/><path d="M-104 ${y - 6} L-14 ${y - 29} L104 ${y - 10} L18 ${y + 13}Z" fill="#ffdc7e"/>${[[-56, 9], [-20, 15], [28, 20], [60, 5]].map(([x, o]) => `<ellipse cx="${x}" cy="${y + o}" rx="4.6" ry="3.2" fill="${p.c2}"/>`).join('')}` };
  if (p.id === 'l-tom') return { h: 10, g: sl(spots(6, 58, 13), (x, yy) => disc(x, yy, 36, p.c, `<ellipse cx="0" cy="-6" rx="29" ry="9.5" fill="#ff8d7b"/>${[-15, 0, 15].map((q) => `<ellipse cx="${q}" cy="-6" rx="5.6" ry="4" fill="#ffd9a8"/>`).join('')}`)) };
  if (p.id === 'l-cuc') return { h: 8, g: sl(spots(8, 66, 15), (x, yy) => disc(x, yy, 27, '#6bb35c', `<ellipse cx="0" cy="-5" rx="23" ry="7.4" fill="#e0f4c0"/><path d="M-9 -5 h2 M-2 -8 h2 M7 -5 h2 M-2 -2 h2" stroke="#a6cf7a" stroke-width="2.6" stroke-linecap="round"/>`, 5)) };
  if (p.id === 'l-moz') return { h: 11, g: sl(spots(5, 56, 12), (x, yy) => disc(x, yy, 40, p.c, '<path d="M-22 -9 Q-4 -15 14 -11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>', 8)) };
  if (p.id === 'l-berry') return { h: 9, g: sl(spots(8, 66, 15), (x, yy) => `<g transform="translate(${x} ${yy})"><path d="M-22 -4 Q-14 -14 0 -12 Q18 -12 24 -2 Q10 12 -4 10 Q-20 8 -22 -4Z" fill="${p.c}" ${st(1.7)}/><path d="M-12 -2 Q-6 -8 2 -6 Q10 -6 13 -1 Q4 6 -3 5 Q-10 4 -12 -2Z" fill="${p.c2}"/></g>`) };
  if (p.id === 'l-egg') return { h: 12, g: `<path d="M-98 ${y - 2} C-108 ${y - 24} -52 ${y - 34} -12 ${y - 28} C40 ${y - 38} 104 ${y - 24} 98 ${y - 2} C102 ${y + 16} 70 ${y + 16} 56 ${y + 20} C40 ${y + 40} 20 ${y + 22} 0 ${y + 24} C-24 ${y + 26} -34 ${y + 38} -50 ${y + 22} C-72 ${y + 20} -96 ${y + 14} -98 ${y - 2}Z" fill="${p.c}" ${st()}/><path d="M-80 ${y + 8} Q-40 ${y + 18} 0 ${y + 15}" stroke="#eadfca" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-32 ${y + 2} C-32 ${y - 26} 40 ${y - 26} 40 ${y + 2} C40 ${y + 15} -32 ${y + 15} -32 ${y + 2}Z" fill="${p.c2}" ${st(1.7)}/><path d="M-20 ${y - 5} Q-14 ${y - 14} 0 ${y - 15}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>` };
  if (p.id === 'l-avo') return { h: 9, g: sl(spots(9, 66, 15), (x, yy) => `<g transform="translate(${x} ${yy}) rotate(${f1(x * 0.12)})"><path d="M-25 -2 Q-18 -15 4 -13 Q26 -11 26 0 Q16 13 -4 11 Q-22 10 -25 -2Z" fill="${p.c2}" ${st(1.7)}/><path d="M-20 -3 Q-13 -11 4 -10 Q20 -8 21 -1 Q12 7 -4 6 Q-17 5 -20 -3Z" fill="${p.c}"/><path d="M-10 -4 Q2 -8 12 -3" stroke="#f4f6c4" stroke-width="3" fill="none" stroke-linecap="round"/></g>`) };
  if (p.id === 'l-pep') return { h: 9, g: sl(spots(10, 64, 14), (x, yy, i) => `<path d="M${x - 26} ${yy - 3} q13 -13 26 -4 t26 -1" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M${x - 26} ${yy - 3} q13 -13 26 -4 t26 -1" fill="none" stroke="${['#f58a3c', '#e8552f', '#ffcf4a'][i % 3]}" stroke-width="9.4" stroke-linecap="round"/>`) };
  if (p.id === 'l-mush') return { h: 12, g: sl(spots(8, 66, 14), (x, yy) => `<g transform="translate(${x} ${yy})"><path d="M-6 -4 L-7 10 Q0 14 7 10 L6 -4Z" fill="#fbf1e2" ${st(1.6)}/><path d="M-22 -2 C-22 -22 22 -22 22 -2 Q0 5 -22 -2Z" fill="${p.c}" ${st(1.7)}/><path d="M-14 -3 Q0 1 14 -3" stroke="${p.c2}" stroke-width="3" fill="none"/></g>`) };
  return { h: 20, g: sl(spots(7, 66, 13), (x, yy, i) => `<circle cx="${x}" cy="${yy - 6}" r="18" fill="${p.c}" ${st(1.8)}/><circle cx="${x}" cy="${yy - 6}" r="17" fill="url(#swBall)"/>${[[-7, -10], [4, -14], [8, -2], [-3, 2]].map(([a, b]) => `<circle cx="${x + a}" cy="${f1(yy + b)}" r="2" fill="${i % 2 ? p.c2 : '#7fa04a'}"/>`).join('')}`) };
}
function sandArt(d, done) {
  const br = ofCat(d, 'bread')[0]; if (!br) return { g: '', top: 0 };
  const base = breadBase(br); let g = base.g; let y = -base.h; const L = d.l.map(idOf).map(piece).filter((p) => ['layer', 'green', 'spread'].includes(p.cat));
  L.forEach((p) => { const a = layerArt(p, y); g += a.g; y -= a.h; });
  if (!L.length) return { g, top: y, rx: 80, ry: 18 };
  const lid = breadLid(br, y - (done ? 2 : 30)); const flat = br.id === 'b-white' || br.id === 'b-brown';
  if (!done) g += `<ellipse cx="0" cy="${y - 2}" rx="78" ry="16" fill="#6b3b2a" opacity=".13"/>`;
  g += `<g class="${done ? '' : 'sw-lid'}">${lid.g}</g>`;
  return { g, top: y - (done ? 2 : 30) - lid.h - (flat ? 0 : 4), rx: 60, ry: flat ? 16 : 8 };
}

// ---------- flat food, seen from above: pizzas and cookies ----------
// Outlines are lists of points, so toppings and sprinkles can check they are inside.
const TAU = Math.PI * 2;
const bump = (t, at, w) => { let q = Math.abs(t - at) % TAU; if (q > Math.PI) q = TAU - q; return Math.exp(-((q / w) ** 2)); };
const polar = (fn) => Array.from({ length: 96 }, (_, i) => { const t = (i / 96) * TAU; const r = fn(t); return [r * Math.cos(t), r * Math.sin(t)]; });
const OUT = {
  ...SEASON_SHAPES,
  round: () => polar(() => 1),
  heart: () => Array.from({ length: 96 }, (_, i) => { const t = (i / 96) * TAU; return [(16 * Math.sin(t) ** 3) / 15.5, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2.5) / 14.5]; }),
  star: () => polar((t) => 0.84 + 0.24 * Math.cos(5 * (t + Math.PI / 2)) + 0.03 * Math.cos(10 * (t + Math.PI / 2))),
  flower: () => polar((t) => 0.9 + 0.13 * Math.cos(6 * t)),
  cow: () => polar((t) => 0.8 + 0.4 * (bump(t, -0.32, 0.19) + bump(t, Math.PI + 0.32, 0.19)) + 0.36 * (bump(t, -1.12, 0.1) + bump(t, Math.PI + 1.12, 0.1)) + 0.08 * bump(t, Math.PI / 2, 0.7)),
  bear: () => polar((t) => 0.82 + 0.4 * (bump(t, -0.86, 0.23) ** 0.6 + bump(t, Math.PI + 0.86, 0.23) ** 0.6)),
  book: () => { const top = (x) => -0.86 + 0.2 * Math.exp(-((x / 0.2) ** 2)) + 0.06 * Math.abs(x); const xs = Array.from({ length: 41 }, (_, i) => -1.08 + i * 0.054); return [...xs.map((x) => [x, top(x)]), ...xs.slice().reverse().map((x) => [x, top(x) + 1.56])]; },
};
const outline = (id, rx, ry) => OUT[id]().map(([x, y]) => [x * rx, y * ry]);
const pathOf = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`;
const inside = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i]; const [e, f] = pts[j]; if (b > y !== f > y && x < ((e - a) * (y - b)) / (f - b) + a) c = !c; } return c; };

const PRX = 108; const PRY = 78;
// One bit of a pizza topping at (0, 0).
function topBit(p, i) {
  switch (p.id) {
    case 'o-tom': return `<ellipse rx="10.5" ry="8.6" fill="${p.c}" ${st(1.6)}/><ellipse rx="7.4" ry="5.8" fill="${p.c2}"/><path d="M-3 -1 v2 M3 -1 v2 M0 2 v1.6" stroke="#ffe9a8" stroke-width="2" stroke-linecap="round"/>`;
    case 'o-mush': return `<path d="M-3.6 1 L-4 9 Q0 11 4 9 L3.6 1Z" fill="#fffaf0" ${st(1.4)}/><path d="M-11 2 C-11 -11 11 -11 11 2 Q6 4 3.6 1 H-3.6 Q-6 4 -11 2Z" fill="${p.c}" ${st(1.6)}/><path d="M-7 0 Q0 -5 7 0" stroke="${p.c2}" stroke-width="1.8" fill="none"/>`;
    case 'o-pep': return `<path d="M-9 -3 Q-6 -10 0 -7 Q7 -11 10 -3 Q13 4 5 7 Q0 10 -5 7 Q-12 4 -9 -3Z" fill="none" stroke="${O}" stroke-width="6.4"/><path d="M-9 -3 Q-6 -10 0 -7 Q7 -11 10 -3 Q13 4 5 7 Q0 10 -5 7 Q-12 4 -9 -3Z" fill="none" stroke="${i % 3 === 1 ? p.c2 : i % 3 ? '#ef5f4c' : p.c}" stroke-width="3.6"/>`;
    case 'o-olive': return `<ellipse rx="8" ry="6.6" fill="${p.c}" ${st(1.4)}/><ellipse rx="3" ry="2.4" fill="#f5d98a"/><path d="M-5 -3 q2 -2 4 -2" stroke="${p.c2}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    case 'o-basil': return `<g transform="rotate(${(i * 67) % 360})"><path d="M-13 0 Q0 -11 13 0 Q0 11 -13 0Z" fill="${p.c}" ${st(1.5)}/><path d="M-10 0 H9 M-3 0 l4 -4 M-3 0 l4 4" stroke="${p.c2}" stroke-width="1.3"/></g>`;
    case 'o-corn': return [[-5, -2], [4, -4], [0, 4], [8, 3]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="3.4" fill="${p.c}" ${st(1.2)}/>`).join('');
    case 'o-pine': return `<g transform="rotate(${(i * 53) % 360})"><path d="M-9 6 L-5 -7 H5 L9 6 Q0 10 -9 6Z" fill="${p.c}" ${st(1.6)}/><path d="M-3 -5 L-5 6 M3 -5 L5 6" stroke="${p.c2}" stroke-width="1.6"/></g>`;
    case 'o-onion': return `<g transform="rotate(${(i * 71) % 360})" fill="none"><path d="M-11 4 Q0 -12 11 4" ${st(5.6)}/><path d="M-11 4 Q0 -12 11 4" stroke="${p.c2}" stroke-width="3.4"/><path d="M-10 4 Q0 -9 10 4" stroke="#fbeefd" stroke-width="1.6"/></g>`;
    case 'o-art': return `<path d="M-3 2 L-4 10 H4 L3 2Z" fill="#c5e29a" ${st(1.4)}/><path d="M-10 3 Q-15 -4 -8 -7 Q-5 -14 1 -11 Q9 -13 10 -5 Q14 1 8 4 Q0 7 -10 3Z" fill="${p.c}" ${st(1.6)}/><circle cx="-4" cy="-4" r="1.6" fill="${p.c2}"/><circle cx="4" cy="-5" r="1.6" fill="${p.c2}"/><circle cx="1" cy="1" r="1.6" fill="${p.c2}"/>`;
    case 'o-egg': return `<path d="M-13 0 Q-13 -10 -2 -9 Q9 -12 13 -2 Q14 8 4 9 Q-10 11 -13 0Z" fill="${p.c}" ${st(1.5)}/><circle cx="0" cy="-1" r="4.8" fill="${p.c2}" ${st(1.1)}/>`;
    case 'o-chil': return `<ellipse rx="6.6" ry="5.4" fill="${p.c}" ${st(1.4)}/><ellipse rx="3.4" ry="2.6" fill="${p.c2}"/>`;
    default: return daisy(0, 0, 6, ['#c9a5f0', '#ffb3cb', '#fff'][i % 3], 1.1);
  }
}
function pizzaArt(d, done) {
  const cr = ofCat(d, 'crust')[0]; const sauce = ofCat(d, 'psauce')[0]; const ch = ofCat(d, 'pcheese')[0]; const tops = ofCat(d, 'ptop');
  if (!cr) return { g: '', top: 0 };
  const sh = cr.id === 'z-heart' ? 'heart' : 'round'; const k = sh === 'heart' ? 1.04 : 1; const at = (u) => outline(sh, PRX * k * u, PRY * k * u); const P0 = pathOf(at(1)); const lift = sh === 'heart' ? ' translate(0 -2)' : '';
  let g = `<g transform="${lift.trim()}"><path d="${P0}" transform="translate(0 9)" fill="${cr.c2}" ${st()}/><path d="${P0}" fill="${cr.c}" ${st()}/><path d="${P0}" fill="url(#swBall)"/>`;
  g += at(0.94).filter((_, i) => i % 9 === 4).map(([x, y], i) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${5 + (i % 3) * 2}" ry="3" fill="${cr.c2}" opacity=".5"/>`).join('');
  if (cr.id === 'z-stuff') g += at(0.95).filter((_, i) => i % 6 === 2).map(([x, y]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="5" fill="#ffd970" ${st(1.3)}/>`).join('');
  if (cr.id === 'z-char') g += at(0.94).filter((_, i) => i % 8 === 0).map(([x, y], i) => `<path d="${starP(x, y, i % 2 ? 3 : 5)}" fill="#ffe9a8"/>`).join('');
  if (cr.id === 'z-whole') g += at(0.94).filter((_, i) => i % 5 === 0).map(([x, y]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2.4" ry="1.5" fill="#fbe5bf"/>`).join('');
  const base = `<path d="${pathOf(at(0.86))}" fill="${sauce ? sauce.c : '#f9e2b4'}" ${st(1.6)}/>`; g += base;
  if (sauce) g += `<path d="${pathOf(at(0.8))}" fill="none" stroke="${sauce.c2}" stroke-width="2.6" stroke-dasharray="30 16" stroke-linecap="round" opacity=".6"/>`;
  if (ch) {
    if (ch.id === 'm-blobs') g += [[-46, -18, 24], [10, -34, 21], [52, -6, 23], [-8, 8, 25], [-50, 26, 19], [36, 34, 20], [-10, 46, 14]].filter(([x, y]) => inside(at(0.8), x, y)).map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.72)}" fill="${ch.c}" stroke="${ch.c2}" stroke-width="2.4"/><path d="M${f1(x - r * 0.5)} ${y - 4} q${f1(r * 0.4)} -6 ${f1(r * 0.8)} -2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('');
    else {
      const pts = at(0.79).map(([x, y], i) => { const q = 1 + 0.035 * Math.sin(i * 1.05) + 0.025 * Math.sin(i * 0.53); return [x * q, y * q]; });
      g += `<path d="${pathOf(pts)}" fill="${ch.c}" stroke="${ch.c2}" stroke-width="2.6"/>`;
      if (ch.id === 'm-rain') g += RB.map((c, i) => `<path d="${pathOf(at(0.72 - i * 0.115))}" fill="${c}" opacity=".62"/>`).join('');
      else g += [[-52, -8, 9], [-20, -36, 7], [22, -22, 10], [56, 10, 8], [-30, 24, 11], [14, 30, 8], [-4, -4, 6], [44, -34, 6], [-60, 16, 5]].filter(([x, y]) => inside(at(0.72), x, y)).map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 0.66)}" fill="${ch.c2}" opacity=".6"/>`).join('') + '<path d="M-62 -26 Q-40 -46 -8 -50" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>';
    }
  }
  if (done) g += [0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 4 + 0.39; const e = (s) => { let u = 0.99; while (!inside(at(1), s * PRX * u * Math.cos(a), s * PRY * u * Math.sin(a)) && u > 0.3) u -= 0.03; return `${f1(s * PRX * u * Math.cos(a))} ${f1(s * PRY * u * Math.sin(a))}`; }; return `<path d="M${e(1)} L${e(-1)}" stroke="#8a5a34" stroke-width="2" opacity=".55"/>`; }).join('');
  // Every handful shares one sunflower pattern, so the toppings mix without piling up.
  const all = []; const n = tops.length; const zone = at(0.76); const pts = []; const M = [0, 11, 19, 27, 34][n];
  for (let i = 0; i < M; i++) { const q = i + 0.6; const a = q * 2.39996; const r = Math.sqrt(q / M) * 0.77; const x = r * PRX * Math.cos(a); const y = r * PRY * Math.sin(a) + (sh === 'heart' ? -6 : 0); if (inside(zone, x, y)) pts.push([x, y]); }
  // Each spot takes the topping whose nearest twin is furthest away, sharing the spots out evenly.
  const used = tops.map(() => 0); const quota = Math.ceil(pts.length / Math.max(1, n));
  pts.forEach(([x, y], i) => { let best = -1; let far = -1; for (let j = 0; j < n; j++) { if (used[j] >= quota) continue; const q = Math.min(999 + ((j * 7 + i) % 5), ...all.filter((o) => o[4] === j).map((o) => Math.hypot(o[0] - x, o[1] - y))); if (q > far) { far = q; best = j; } } if (best >= 0) { used[best]++; all.push([x, y, tops[best], i, best]); } });
  all.sort((a, b) => a[1] - b[1]).forEach(([x, y, p, i]) => { g += `<g transform="translate(${f1(x)} ${f1(y)})"><ellipse cy="3" rx="10" ry="6" fill="#5a3322" opacity=".14"/>${topBit(p, i)}</g>`; });
  return { g: `${g}</g>`, top: 0 };
}
const CKX = 96; const CKY = 82;
function cookieArt(d) {
  const sh = ofCat(d, 'shape')[0]; if (!sh) return { g: '', top: 0 };
  const dough = ofCat(d, 'dough')[0]; const ice = ofCat(d, 'glaze')[0]; const pip = ofCat(d, 'pipe')[0]; const spr = ofCat(d, 'sprinkle')[0];
  const id = sh.id.slice(2); const at = (u) => outline(id, CKX * u, CKY * u); const c = dough || { c: '#f8e7c6', c2: '#dcc191' }; const P0 = pathOf(at(1));
  let g = `<path d="${P0}" transform="translate(0 9)" fill="${c.c2}" ${st()}/><path d="${P0}" fill="${c.c}" ${st()}/><path d="${P0}" fill="url(#swBall)"/>`;
  if (!dough) return { g: `${g}<path d="${pathOf(at(0.88))}" fill="none" stroke="#c9a56c" stroke-width="2.4" stroke-dasharray="7 6"/>`, top: 0 };
  g += `<path d="${pathOf(at(0.93))}" fill="none" stroke="${c.c2}" stroke-width="3" opacity=".45"/>`;
  if (dough.id === 'a-chip' || dough.id === 'a-choc') g += Array.from({ length: 22 }, (_, i) => { const a = i * 2.39996; const r = Math.sqrt((i + 0.5) / 22) * 0.92; return [r * CKX * Math.cos(a), r * CKY * Math.sin(a), i]; }).filter(([x, y]) => inside(at(0.93), x, y)).map(([x, y, i]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${5 + (i % 3)}" ry="4.4" transform="rotate(${i * 40} ${f1(x)} ${f1(y)})" fill="${dough.id === 'a-chip' ? '#6f4632' : '#4d2e1e'}"/><circle cx="${f1(x - 1.5)}" cy="${f1(y - 1.5)}" r="1.2" fill="#fff" opacity=".4"/>`).join('');
  const zone = at(0.83);
  if (ice) {
    const p = pathOf(at(0.85)); const cid = `swc${++uid}`;
    g += `<path d="${p}" fill="${ice.c}" ${st(1.8)}/>`;
    if (pip) g += `<clipPath id="${cid}"><path d="${pathOf(at(0.84))}"/></clipPath><g clip-path="url(#${cid})">${pipeArt(pip, id)}</g>`;
    g += `<path d="${pathOf(at(0.8))}" fill="none" stroke="${ice.c2}" stroke-width="2.4" opacity=".7"/>`;
    if (pip && pip.id === 'v-lace') g += at(0.8).filter((_, i) => i % 4 === 0).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="#fff" ${st(1)}/>`).join('');
    g += `<path d="${pathOf(at(0.85))}" fill="url(#swTop)"/>`;
  }
  if (spr) g += scatter(spr.id, 46, 0, 0, CKX * 0.9, CKY * 0.9, (x, y) => inside(zone, x, y));
  return { g, top: 0 };
}
function pipeArt(p, shape) {
  const grid = (sx, sy, fn) => { let g = ''; for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) g += fn(i * sx + (j % 2 ? sx / 2 : 0), j * sy, i + j); return g; };
  if (p.id === 'v-dots') return grid(30, 22, (x, y) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="5.6" fill="#fff" stroke="rgba(107,74,63,.35)" stroke-width="1.2"/>`);
  if (p.id === 'v-strip') return Array.from({ length: 11 }, (_, i) => `<path d="M${-150 + i * 28} 100 L${-90 + i * 28} -100" stroke="${i % 2 ? '#ff7fa3' : '#fff'}" stroke-width="10" stroke-linecap="round"/>`).join('');
  if (p.id === 'v-heart') return grid(34, 26, (x, y, n) => `<path d="${heartP(x, y, 1.9)}" fill="${n % 2 ? '#fff' : '#ff6f91'}" ${st(1.1)}/>`);
  if (p.id === 'v-zig') return [-54, -27, 0, 27, 54].map((y, j) => `<path d="M-110 ${y} ${Array.from({ length: 12 }, (_, i) => `l10 ${i % 2 ? 12 : -12} l10 ${i % 2 ? -12 : 12}`).join(' ')}" fill="none" stroke="${j % 2 ? '#fff' : p.c}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
  if (p.id === 'v-cow') return '<path d="M-80 -40 q26 -26 44 0 q6 26 -20 28 q-30 0 -24 -28Z M10 -70 q34 -10 46 14 q0 24 -24 22 q-30 -8 -22 -36Z M-34 14 q24 -14 36 6 q2 24 -20 24 q-26 -4 -16 -30Z M40 8 q28 -8 40 12 q-4 26 -26 22 q-24 -8 -14 -34Z M-78 44 q12 -12 24 0 q0 16 -16 14Z" fill="#7a5a4e"/>';
  if (p.id === 'v-ging') return `${Array.from({ length: 8 }, (_, i) => `<path d="M${-105 + i * 30} -100 V100" stroke="${p.c2}" stroke-width="15" opacity=".55"/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<path d="M-120 ${-84 + i * 28} H120" stroke="${p.c2}" stroke-width="14" opacity=".55"/>`).join('')}`;
  if (p.id === 'v-lace') return `${[0.6, 0.38].map((u) => `<path d="${pathOf(outline(shape, CKX * u, CKY * u))}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="1 8" stroke-linecap="round"/><path d="${pathOf(outline(shape, CKX * (u - 0.09), CKY * (u - 0.09)))}" fill="none" stroke="#fff" stroke-width="2.4"/>`).join('')}`;
  // a happy face, with a snout on the cow and the teddy
  const snout = shape === 'cow' || shape === 'bear';
  return `${snout ? `<ellipse cx="0" cy="24" rx="${shape === 'cow' ? 40 : 28}" ry="21" fill="${shape === 'cow' ? '#ffc4d6' : '#fff3df'}" ${st(1.8)}/>${shape === 'cow' ? `<path d="M-13 19 v4 M13 19 v4" ${st(4)}/><path d="M-8 32 Q0 38 8 32" fill="none" ${st(2.6)}/>` : `<ellipse cx="0" cy="17" rx="7" ry="5" fill="${O}"/><path d="M0 22 V28 M-9 30 Q0 38 9 30" fill="none" ${st(2.6)}/>`}` : `<path d="M-15 14 Q0 32 15 14" fill="none" ${st(4)}/>`}<ellipse cx="-27" cy="-8" rx="6" ry="7.5" fill="${O}"/><ellipse cx="27" cy="-8" rx="6" ry="7.5" fill="${O}"/><circle cx="-25" cy="-11" r="2.2" fill="#fff"/><circle cx="29" cy="-11" r="2.2" fill="#fff"/><ellipse cx="-45" cy="8" rx="9" ry="5.5" fill="#ff8fb1" opacity=".75"/><ellipse cx="45" cy="8" rx="9" ry="5.5" fill="#ff8fb1" opacity=".75"/>`;
}

// ---------- tacos: a folded shell standing on the plate, with the fillings peeping out ----------
const TX = 106; const TY = 84;
const domeP = (rx, ry) => `M${-rx} -2 A${rx} ${ry} 0 0 1 ${rx} -2 Q${rx - 4} 12 ${rx - 22} 12 H${-rx + 22} Q${-rx + 4} 12 ${-rx} -2Z`;
const arc = (n, r, a0 = 3) => Array.from({ length: n }, (_, i) => { const a = ((a0 + ((180 - 2 * a0) * i) / (n - 1)) * Math.PI) / 180; return [-(TX - 3 + r * 0.55) * Math.cos(a), -(TY - 4 + r) * Math.sin(a) - 1, 90 - (a * 180) / Math.PI, i]; });
function tacoFill(p, r) {
  const put = (n, fn, jit = 0) => arc(n, r).map(([x, y, a, i]) => `<g transform="translate(${f1(x)} ${f1(y - (i % 2) * jit)}) rotate(${f1(-a)})">${fn(i)}</g>`).join('');
  const back = `<path d="${domeP(TX - 2 + r * 0.55, TY - 3 + r)}" fill="${p.c}" opacity=".9"/>`;
  switch (p.id) {
    case 'tf-let': case 'tf-cab': return back + put(26, (i) => `<path d="M-9 6 Q-12 -9 -3 -${9 + (i % 3) * 3} Q1 -15 5 -8 Q13 -8 9 6Z" fill="${i % 2 ? p.c : p.id === 'tf-let' ? '#bfe89a' : '#d9b8ec'}" ${st(1.4)}/><path d="M0 5 Q-1 -3 1 -8" stroke="${p.c2}" stroke-width="1.4" fill="none"/>`, 3);
    case 'tf-chee': return back + put(34, (i) => `<path d="M-1 7 L${(i % 5) * 3 - 6} -${8 + (i % 3) * 4}" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M-1 7 L${(i % 5) * 3 - 6} -${8 + (i % 3) * 4}" stroke="${i % 2 ? p.c : '#ffdc7e'}" stroke-width="3.6" stroke-linecap="round"/>`);
    case 'tf-bean': return back + put(20, (i) => `<ellipse cx="0" cy="-3" rx="9" ry="6.6" transform="rotate(${(i * 47) % 90 - 45})" fill="${i % 3 ? p.c : '#5a3a34'}" ${st(1.5)}/><path d="M-4 -6 q3 -2 6 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".5" stroke-linecap="round"/>`, 6);
    case 'tf-corn': return back + put(26, (i) => `<rect x="-6" y="-9" width="12" height="11" rx="4.6" fill="${i % 3 ? p.c : '#ffe78a'}" ${st(1.4)}/>`, 7);
    case 'tf-tom': case 'tf-mango': return back + put(20, (i) => `<rect x="-8" y="-11" width="16" height="14" rx="3" transform="rotate(${(i * 31) % 50 - 25})" fill="${p.c}" ${st(1.6)}/><path d="M-4 -7 h5" stroke="${p.id === 'tf-tom' ? p.c2 : '#ffe3a6'}" stroke-width="3" stroke-linecap="round"/>`, 6);
    case 'tf-rice': return back + put(40, (i) => `<ellipse cx="0" cy="-3" rx="6" ry="3.2" transform="rotate(${(i * 67) % 180})" fill="${i % 3 ? p.c : '#ffd7a8'}" ${st(1.1)}/>`, 7);
    case 'tf-avo': return back + put(11, () => `<path d="M-13 6 Q-17 -14 0 -17 Q17 -14 13 6Z" fill="${p.c2}" ${st(1.6)}/><path d="M-9 6 Q-12 -10 0 -12.5 Q12 -10 9 6Z" fill="${p.c}"/>`);
    case 'tf-pep': return back + put(15, (i) => `<path d="M-6 8 Q-10 -6 ${(i % 3) * 5 - 4} -14" stroke="${O}" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M-6 8 Q-10 -6 ${(i % 3) * 5 - 4} -14" stroke="${[p.c, '#e8483c', p.c2][i % 3]}" stroke-width="7.6" stroke-linecap="round" fill="none"/>`);
    default: return back + put(12, () => `<path d="M-14 5 Q-19 -6 -10 -9 Q-8 -17 1 -14 Q11 -17 12 -8 Q19 -3 13 5Z" fill="${p.c}" ${st(1.7)}/><path d="M-7 -5 q3 -4 6 -1 M3 -3 q4 -4 6 0" stroke="${p.c2}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  }
}
function tacoArt(d) {
  const sh = ofCat(d, 'shell')[0]; if (!sh) return { g: '', top: 0 };
  const F = ofCat(d, 'tfill'); const sal = ofCat(d, 'salsa')[0]; const dust = ofCat(d, 'dust')[0]; const step = 13; const R = F.length * step;
  let g = `<path d="${domeP(TX + (F.length ? R * 0.5 : 5), TY + (F.length ? R + 1 : 13))}" fill="${sh.c2}" ${st()}/>`; const last = (F.length - 1) * step + 5;
  // The newest filling is furthest up, so draw from the top down and let the shell cover the rest.
  F.slice().reverse().forEach((p, i) => { g += tacoFill(p, (F.length - 1 - i) * step + 5); });
  if (sal) { const pts = arc(17, last + 6, 24); const path = `M${pts.map(([x, y], i) => `${f1(x)} ${f1(y + (i % 2 ? 11 : -7))}`).join(' L')}`; g += `<path d="${path}" fill="none" ${st(10)}/><path d="${path}" fill="none" stroke="${sal.c}" stroke-width="6.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${path}" transform="translate(-1 -1.5)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".5"/>`; }
  if (dust) { const r = seq(dust.id.length + dust.id.charCodeAt(4)); g += arc(30, last + 2, 18).map(([x, y], i) => dustBit(dust, x + r() * 6 - 3, y + r() * 20 - 12, i)).join(''); }
  const cid = `swc${++uid}`; const f = domeP(TX, TY);
  g += `<clipPath id="${cid}"><path d="${f}"/></clipPath><path d="${f}" fill="${sh.c}" ${st()}/><g clip-path="url(#${cid})">`;
  if (sh.id === 'ta-waf') g += `<g stroke="${sh.c2}" stroke-width="3.4" fill="none">${waffle(-120, -90, 120, 16, 11)}</g>`;
  else if (sh.id === 'ta-soft') g += [[-60, -30, 13], [-20, -56, 10], [30, -28, 15], [66, -34, 9], [-34, -10, 8], [6, -8, 7]].map(([x, y, q]) => `<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${f1(q * 0.65)}" fill="${sh.c2}" opacity=".6"/>`).join('');
  else g += Array.from({ length: 34 }, (_, i) => { const a = i * 2.39996; const q = Math.sqrt((i + 0.5) / 34); return `<circle cx="${f1(q * 100 * Math.cos(a))}" cy="${f1(-34 + q * 48 * Math.sin(a))}" r="${1.4 + (i % 3) * 0.7}" fill="${sh.c2}" opacity=".75"/>`; }).join('');
  g += `</g><path d="${f}" fill="url(#swBall)"/><path d="M-90 -24 Q-74 -60 -34 -72" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>`;
  return { g, top: F.length ? -(TY + last + 8) : -TY - 13, rx: 60, ry: 10 };
}
function dustBit(p, x, y, i) {
  const t = `translate(${f1(x)} ${f1(y)}) rotate(${(i * 57) % 360})`;
  if (p.id === 'du-herb') return `<g transform="${t}"><path d="M0 5 V0" stroke="${p.c2}" stroke-width="1.6"/><path d="M0 1 Q-8 0 -5 -5 Q-2 -9 0 -5 Q3 -9 5 -5 Q8 0 0 1Z" fill="${p.c}" ${st(1)}/></g>`;
  if (p.id === 'du-onion') return `<g transform="${t}" fill="none"><path d="M-7 3 Q0 -7 7 3" ${st(5)}/><path d="M-7 3 Q0 -7 7 3" stroke="${p.c}" stroke-width="2.8"/></g>`;
  if (p.id === 'du-chee') return `<path d="M-5 2 L-3 -4 L3 -4 L6 1 L1 5Z" transform="${t}" fill="${p.c}" ${st(1.1)}/>`;
  if (p.id === 'du-chil') return `<path d="M-3 1 L0 -3 L3 1 L0 3Z" transform="${t}" fill="${i % 3 ? p.c : p.c2}" ${st(0.8)}/>`;
  return `<path d="M-5 0 Q0 -6 5 0 Q0 4 -5 0Z" transform="${t}" fill="${[p.c, p.c2, '#ffb3cb'][i % 3]}" ${st(0.9)}/>`;
}

// ---------- the whole dish ----------
export function foodArt(d, done = false) { if (d.k === 'pizza') return pizzaArt(d, done); if (d.k === 'cookie') return cookieArt(d); if (d.k === 'taco') return tacoArt(d); return d.k === 'cake' ? cakeArt(d) : d.k === 'cupcake' ? cupArt(d) : d.k === 'ice' ? iceArt(d) : sandArt(d, done); }
// Where a new topping lands: the first empty spot on the top (or beside the food for side dishes).
export function spotFor(d, id) {
  const free = d.l.filter((x) => typeof x === 'object');
  const A = foodArt(d, false);
  let S0;
  if (KINDS[d.k].flat) S0 = (SIDES.has(id) ? [[-112, 56], [112, 56], [-122, -22], [122, -22], [0, 92], [-70, 84], [70, 84]] : [[0, 12], [-38, 0], [38, 0], [-20, 36], [22, 38], [0, -22], [-52, 30], [52, 30], [-30, -26], [32, -26], [0, 54], [-60, -6]]).map(([x, y]) => ({ x, y }));
  else if (SIDES.has(id)) S0 = [[-112, 24], [112, 24], [-84, 36], [84, 36], [0, 40], [-124, 4], [124, 4]].map(([x, y]) => ({ x, y, b: 1 }));
  else if (d.k === 'taco') S0 = [[0, 12], [-38, 20], [38, 20], [-66, 40], [66, 40], [-20, 10], [20, 10], [-52, 28], [52, 28], [-80, 58], [80, 58], [0, 26]];
  else if (d.k === 'cake') S0 = [[-44, 3], [-8, -9], [40, -9], [-72, 2], [-22, 13], [76, 2], [-40, -10], [16, -14], [-60, 12], [62, -10], [-4, 4], [-80, -5]];
  else if (d.k === 'cupcake') S0 = [[0, 4], [-22, 30], [24, 32], [2, 42], [-36, 56], [38, 58], [-12, 64], [16, 66], [-26, 82], [30, 84], [0, 90], [-44, 78]];
  else if (d.k === 'ice') { const t = A.scoops.slice().sort((a, b) => a[1] - b[1]); S0 = [[0, 2], [-17, 11], [18, 12], [0, 20], ...t.slice(1).flatMap(([x, y]) => [[x + Math.sign(x) * 8, y - A.r - A.top + 12], [x + Math.sign(x) * 20, y - A.top - 8]]), [-24, 30], [24, 32], [0, 34], [-10, 26], [12, 28]]; } else S0 = [[0, 0], [-40, 3], [40, 3], [-20, -4], [20, -4], [-58, 6], [58, 6], [0, 10], [-32, 12], [32, 12], [-12, 6], [14, 4]];
  S0 = S0.map((q) => (Array.isArray(q) ? { x: q[0], y: q[1] } : q));
  const taken = (q) => free.some((f) => !!f.b === !!q.b && Math.abs(f.x - q.x) < 9 && Math.abs(f.y - q.y) < 7);
  return S0.find((q) => !taken(q)) || S0[free.length % S0.length];
}
const PX = 180; const PY = 266; const FY = 172;
export const STAGE = { w: 360, h: 336 };
export function dishScale(d, done) { const A = foodArt(d, done); if (KINDS[d.k].flat) return { A, s: 1.08 }; let hi = A.top; d.l.forEach((x) => { if (typeof x === 'object') hi = Math.min(hi, (x.b ? 0 : A.top) + x.y - 50); }); return { A, s: Math.min(d.k === 'cupcake' ? 1.3 : 1.12, 246 / Math.max(120, -hi)) }; }
// The plate with everything on it. live: toppings carry data-d so they can be dragged.
export function dishSVG(d, { done = false, live = false, cls = '' } = {}) {
  const { A, s } = dishScale(d, done);
  const flat = !!KINDS[d.k].flat; const cy = flat ? FY : PY;
  const bits = d.l.map((x, i) => ({ x, i })).filter(({ x }) => typeof x === 'object' && S[x.i]).map(({ x, i }) => ({ x: x.x, y: x.y + (x.b ? 0 : A.top), id: x.i, i })).sort((a, b) => a.y - b.y);
  return `<svg class="${cls}" viewBox="0 0 ${STAGE.w} ${STAGE.h}" data-top="${f1(A.top)}" data-s="${f1(s * 100) / 100}" data-cy="${cy}">
    ${d.p ? `<g transform="translate(${PX} ${cy})${flat ? ' scale(1.1 2.7)' : ''}">${plateArt(d.p, flat)}</g>` : ''}
    <g class="sw-food" transform="translate(${PX} ${cy}) scale(${s.toFixed(3)})">${d.l.length && !flat ? `<ellipse cx="0" cy="6" rx="${{ cake: 100, cupcake: 50, ice: 54, sand: 106, taco: 100 }[d.k]}" ry="${{ cake: 26, cupcake: 13, ice: 14, sand: 27, taco: 17 }[d.k]}" fill="#5a3322" opacity=".16"/>` : ''}${A.g}${bits.map((b) => `<g ${live ? `class="sw-bit" data-d="${b.i}"` : ''} transform="translate(${f1(b.x)} ${f1(b.y)})">${live ? '<circle cx="0" cy="-14" r="20" fill="transparent"/>' : ''}${S[b.id]()}</g>`).join('')}</g></svg>`;
}
// From a point on the stage to the food's own coordinates.
export const toFood = (x, y, s, cy = PY) => [(x - PX) / s, (y - cy) / s];

// A little picture of one piece for the picker.
export function pieceSVG(id) {
  const p = piece(id); const box = (vb, g) => `<svg viewBox="${vb}">${g}</svg>`;
  switch (p.cat) {
    case 'plate': return id === 'p-stand' ? box('-150 -96 300 210', `<g transform="scale(1 1.5)">${plateArt(id)}</g>`) : box('-150 -112 300 240', `<g transform="scale(1 ${id === 'p-board' ? 2 : 2.5})">${plateArt(id)}</g>`);
    case 'sponge': return box('-104 -74 208 110', cakeArt({ k: 'cake', l: [id] }).g);
    case 'fill': return box('-104 -80 208 120', cakeArt({ k: 'cake', l: ['s-van', id] }).g);
    case 'coat': return box('-104 -92 208 128', cakeArt({ k: 'cake', l: ['s-van', 'f-cream', 's-van', id] }).g);
    case 'case': return box('-66 -78 132 92', `<ellipse cx="0" cy="-62" rx="55" ry="9" fill="${p.c2 === '#fff' ? '#e9dfd6' : p.c2}" ${st()}/>${caseArt(p)}`);
    case 'cup': return box('-66 -96 132 60', `<path d="M-54 -58 C-64 -82 -34 -88 0 -88 C34 -88 64 -82 54 -58 Q0 -38 -54 -58Z" fill="${p.c}" ${st()}/><path d="M-54 -58 C-64 -82 -34 -88 0 -88 C34 -88 64 -82 54 -58 Q0 -38 -54 -58Z" fill="url(#swBall)"/>${[[-36, -66], [-14, -58], [12, -60], [34, -68], [-24, -78], [22, -78], [0, -72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${p.c2}"/>`).join('')}`);
    case 'frost': return box('-78 -72 156 98', swirl(p, 0, 0, true));
    case 'cone': { const v = vessel(p); return box(v.tall ? '-60 -124 120 142' : id === 'n-glass' ? '-70 -114 140 132' : '-112 -76 224 100', v.back + v.front); }
    case 'scoop': return box('-46 -44 92 84', scoopArt(p, 0, 0, 36, null));
    case 'drip': return box('-60 -46 120 92', `<path d="M-50 -8 C-54 -34 -20 -40 0 -36 C24 -42 54 -34 50 -8 ${lobes(50, -50, 6, (x) => -8 + 8 * (1 - (x / 50) ** 2), [26, 52, 30, 60, 24, 40])}Z" fill="${p.c}" ${st(2.4)}/><path d="M-36 -14 Q-30 -28 -8 -28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>${starry(id, [[-24, -4], [4, -16], [26, -8], [0, 10], [-30, 10]])}`);
    case 'sprinkle': return box('-34 -26 68 52', scatter(id, 24, 0, 0, 28, 20));
    case 'bread': { const b = breadBase(p); const l = breadLid(p, -b.h - 16); return box('-124 -104 248 136', b.g + l.g); }
    case 'crust': return box('-114 -86 228 180', pizzaArt({ k: 'pizza', l: [id] }).g);
    case 'psauce': return box('-114 -86 228 180', pizzaArt({ k: 'pizza', l: ['z-class', id] }).g);
    case 'pcheese': return box('-114 -86 228 180', pizzaArt({ k: 'pizza', l: ['z-class', 'y-tom', id] }).g);
    case 'ptop': return box('-34 -26 68 54', [[-16, -9], [15, -10], [0, 10], [-23, 14], [23, 13]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${topBit(p, i)}</g>`).join(''));
    case 'shape': return box('-114 -92 228 190', cookieArt({ k: 'cookie', l: [id, 'a-van'] }).g);
    case 'dough': return box('-114 -92 228 190', cookieArt({ k: 'cookie', l: ['q-round', id] }).g);
    case 'glaze': return box('-114 -92 228 190', cookieArt({ k: 'cookie', l: ['q-round', 'a-van', id] }).g);
    case 'pipe': return box('-114 -92 228 190', cookieArt({ k: 'cookie', l: ['q-round', 'a-van', ['v-dots', 'v-cow', 'v-ging'].includes(id) ? (id === 'v-dots' ? 'j-pink' : 'j-white') : 'j-blue', id] }).g);
    case 'shell': return box('-116 -106 232 126', tacoArt({ k: 'taco', l: [id] }).g);
    case 'tfill': return box('-122 -112 244 134', tacoFill(p, 8));
    case 'salsa': return box('-60 -46 120 92', `<path d="M-50 -8 C-54 -34 -20 -40 0 -36 C24 -42 54 -34 50 -8 ${lobes(50, -50, 6, (x) => -8 + 8 * (1 - (x / 50) ** 2), [26, 52, 30, 60, 24, 40])}Z" fill="${p.c}" ${st(2.4)}/><path d="M-36 -14 Q-30 -28 -8 -28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`);
    case 'dust': { const r = seq(9); return box('-34 -26 68 52', Array.from({ length: 20 }, (_, i) => { const q = Math.sqrt((i + 0.6) / 20); return dustBit(p, 27 * q * Math.cos(i * 2.4) + r() * 3, 19 * q * Math.sin(i * 2.4) + r() * 3, i); }).join('')); }
    case 'layer': case 'green': case 'spread': return box('-116 -50 232 100', layerArt(p, 0).g);
    default: return box(id === 'e-bunt' ? '-40 -46 80 56' : p.season ? '-30 -59 60 66' : '-28 -54 56 60', S[id]());
  }
}

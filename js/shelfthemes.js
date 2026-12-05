// A different look for each bookshelf: its own back panel and a little prop beside the books.
import { shelfBooksSVG } from './art.js?v=202612051630';
import { heart } from './cowstyles.js?v=202612051630';

const OUT = '#6b4a3f';
const st = (w = 1.6) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// Single quotes are escaped too, so the result is safe inside a style="..." attribute.
const svgUrl = (inner, w, h) => `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${inner}</svg>`).replace(/'/g, '%27')}')`;

// Props sit at the right of the shelf, in the 100 x 60 shelf drawing (books stop at x 70).
export const SHELF_THEMES = {
  picture: { name: 'Crayon corner', bg: `${svgUrl("<circle cx='4' cy='4' r='2' fill='%23fff' fill-opacity='.5'/>".replace(/%23/g, '#'), 12, 12)}, #f6b5cc`,
    prop: `<g transform="translate(74 30)"><rect x="0" y="6" width="18" height="18" rx="2" fill="#ffd36e" ${st()}/><text x="9" y="20" font-size="12" font-weight="800" text-anchor="middle" fill="${OUT}" font-family="sans-serif">A</text><rect x="4" y="-8" width="5" height="14" rx="1" fill="#6fb8e8" ${st(1.2)} transform="rotate(-14 6 0)"/><path d="M4 -8 L6.5 -13 L9 -8Z" fill="#6fb8e8" ${st(1.2)} transform="rotate(-14 6 0)"/></g>` },
  silly: { name: 'Bubble stripes', bg: 'repeating-linear-gradient(90deg, #ffe48a 0 8px, #fff1b8 8px 16px)',
    prop: `<g transform="translate(76 34)"><ellipse cx="10" cy="15" rx="10" ry="6" fill="#ffd84a" ${st()}/><circle cx="14" cy="5" r="6" fill="#ffd84a" ${st()}/><path d="M19 5 L25 6 L19 8Z" fill="#ff9e5e" ${st(1.2)}/><circle cx="15" cy="3.5" r="1.2" fill="${OUT}"/></g>` },
  mystery: { name: 'Midnight detective', bg: 'linear-gradient(#55508f, #3f3a70)',
    prop: `<g transform="translate(74 30)"><circle cx="10" cy="10" r="8" fill="#cfe8ff" fill-opacity=".7" ${st(2)}/><path d="M16 16 L23 23" ${st(3.4)}/><path d="M6 7 Q8 4 11 4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>` },
  romance: { name: 'Love letters', bg: `${svgUrl(heart(8, 8, 7, '#fff', '').replace(/"/g, "'"), 16, 16)}, #ffc2d4`,
    prop: `<g transform="translate(76 22)"><path d="M10 10 V26" stroke="#5fae5f" stroke-width="2"/><circle cx="10" cy="8" r="6" fill="#ff5c7a" ${st()}/><path d="M7 8 Q10 4 13 8" stroke="#c9264a" stroke-width="1.2" fill="none"/><path d="M4 24 H16 L14 34 H6Z" fill="#fff" ${st()}/></g>` },
  history: { name: 'Old parchment', bg: 'linear-gradient(#f3dfb4, #e6c992)',
    prop: `<g transform="translate(75 28)"><path d="M3 2 H17 M3 28 H17" ${st(2.6)}/><path d="M5 2 Q10 15 5 28 M15 2 Q10 15 15 28" fill="none" ${st()}/><path d="M6 4 H14 L10 13Z M10 17 L5 26 H15Z" fill="#ffd36e"/></g>` },
  fantasy: { name: 'Starry wizard', bg: `${svgUrl("<path d='M6 2 L7 5 L10 6 L7 7 L6 10 L5 7 L2 6 L5 5Z' fill='#fff7c0'/>", 18, 18)}, #a98fdd`,
    prop: `<g transform="translate(75 28)"><circle cx="10" cy="10" r="9" fill="#d6c8ff" ${st()}/><path d="M5 9 Q7 5 11 5" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M3 20 H17 L15 26 H5Z" fill="#c9a24a" ${st()}/></g>` },
  sea: { name: 'Seaside waves', bg: `${svgUrl("<path d='M0 8 Q5 3 10 8 T20 8' stroke='#fff' stroke-opacity='.55' stroke-width='2' fill='none'/>", 20, 12)}, #8fd3ea`,
    prop: `<g transform="translate(73 34)"><path d="M12 22 L2 12 Q2 2 12 2 Q22 2 22 12Z" fill="#ffc9b5" ${st()}/><path d="M12 22 L6 5 M12 22 L12 3 M12 22 L18 5" stroke="${OUT}" stroke-width="1.1"/><rect x="8" y="20" width="8" height="4" rx="1.5" fill="#ffc9b5" ${st(1.2)}/></g>` },
  nature: { name: 'Fern leaves', bg: `${svgUrl("<path d='M2 14 Q8 2 14 2 Q12 10 2 14Z' fill='#fff' fill-opacity='.4'/>", 18, 18)}, #a9d98f`,
    prop: `<g transform="translate(74 24)"><path d="M11 22 Q4 12 2 4 M11 22 Q12 8 11 0 M11 22 Q18 12 22 6" stroke="#4f9a4f" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M4 22 H18 L16 34 H6Z" fill="#e8956a" ${st()}/></g>` },
  crafts: { name: 'Paint splats', bg: `${svgUrl("<circle cx='6' cy='8' r='4' fill='#ff8fb1' fill-opacity='.6'/><circle cx='26' cy='20' r='3' fill='#6ecbf5' fill-opacity='.6'/><circle cx='14' cy='28' r='3.4' fill='#b5e48c' fill-opacity='.7'/>", 34, 34)}, #fff3c4`,
    prop: `<g transform="translate(73 32)"><path d="M12 2 C22 2 26 10 22 16 C20 19 16 16 14 19 C12 23 4 22 2 16 C0 8 4 2 12 2Z" fill="#f3d6a8" ${st()}/><circle cx="8" cy="8" r="2.4" fill="#ff5c7a"/><circle cx="14" cy="6" r="2.4" fill="#ffd36e"/><circle cx="19" cy="10" r="2.4" fill="#6ecbf5"/><circle cx="7" cy="15" r="2.4" fill="#8fd16f"/></g>` },
  drama: { name: 'Velvet curtains', bg: 'linear-gradient(90deg, #b3263b 0 12%, #4a2038 12% 88%, #b3263b 88%)',
    prop: `<g transform="translate(74 30)"><path d="M2 2 H20 V12 Q20 24 11 24 Q2 24 2 12Z" fill="#ffd36e" ${st()}/><path d="M6 9 Q8 7 10 9 M12 9 Q14 7 16 9" ${st(1.4)} fill="none"/><path d="M6 15 Q11 20 16 15" ${st(1.4)} fill="none"/></g>` },
  spooky: { name: 'Cobweb nook', bg: `${svgUrl("<path d='M0 0 L22 0 M0 0 L0 22 M0 0 L18 18 M0 0 L22 10 M0 0 L10 22 M0 8 Q5 5 8 0 M0 15 Q10 10 15 0' stroke='#fff' stroke-opacity='.35' stroke-width='1' fill='none'/>", 60, 60)} no-repeat, #4b3d6e`,
    prop: `<g transform="translate(74 34)"><ellipse cx="11" cy="14" rx="11" ry="9" fill="#ff9f43" ${st()}/><path d="M11 5 Q12 1 15 1" stroke="#5fae5f" stroke-width="2" fill="none"/><path d="M5 11 L8 13 L5 14Z M17 11 L14 13 L17 14Z" fill="${OUT}"/><path d="M6 17 Q11 21 16 17" ${st(1.4)} fill="none"/></g>` },
};

export function themedShelfSVG(sh, seed) {
  const t = SHELF_THEMES[sh.id];
  const books = shelfBooksSVG(sh.colors, seed, t ? 70 : 92);
  return t ? books.replace('</svg>', t.prop + '</svg>') : books;
}
export const shelfBg = (id) => (SHELF_THEMES[id] ? SHELF_THEMES[id].bg : '');

// Prop choices still being picked. Each draws in the same 100 x 60 shelf space as the props above.
const block = (x, y, s, c, letter) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="1.6" fill="${c}" ${st(1.4)}/><rect x="${x + 2}" y="${y + 2}" width="${s - 4}" height="${s - 4}" rx="1" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/><text x="${x + s / 2}" y="${y + s * 0.74}" font-size="${s * 0.62}" font-weight="900" text-anchor="middle" fill="${OUT}" font-family="Arial Rounded MT Bold, Arial, sans-serif">${letter}</text>`;
export const PROP_OPTIONS = {
  picture: [
    ['Block stack', `${block(72, 41, 13, '#ff8fb1', 'A')}${block(85, 41, 13, '#6fb8e8', 'B')}<g transform="rotate(-8 85 34)">${block(78, 28, 13, '#ffd36e', 'C')}</g>`],
  ],
  romance: [
    ['Love letter', `<g transform="translate(72 34) rotate(-8 12 10)"><rect x="0" y="2" width="24" height="17" rx="2" fill="#fff" ${st()}/><path d="M0 3 L12 12 L24 3" fill="none" ${st(1.4)}/>${heart(12, 13, 9, '#ff5c7a', OUT)}</g>`],
    ['Chocolate box', `<g transform="translate(72 30)"><path d="M13 24 C3 17 -1 10 3 5 C6 1 11 2 13 6 C15 2 20 1 23 5 C27 10 23 17 13 24Z" fill="#e0325a" ${st()}/><path d="M13 21 C6 16 4 11 6 8 C8 5 11 6 13 9 C15 6 18 5 20 8 C22 11 20 16 13 21Z" fill="#8a5a3a"/><circle cx="10" cy="11" r="1.6" fill="#ffc9d9"/><circle cx="16" cy="11" r="1.6" fill="#fff3b0"/><circle cx="13" cy="15" r="1.6" fill="#ffc9d9"/><path d="M8 0 Q13 4 18 0" stroke="#ff8fb1" stroke-width="2" fill="none"/></g>`],
    ['Teacups for two', `<g transform="translate(71 36)"><path d="M1 6 H11 V12 Q11 16 6 16 Q1 16 1 12Z" fill="#fff" ${st(1.3)}/><path d="M11 8 Q14 8 13 11 Q12 13 11 12" fill="none" ${st(1.1)}/><path d="M14 9 H24 V15 Q24 19 19 19 Q14 19 14 15Z" fill="#ffc9d9" ${st(1.3)}/><path d="M24 11 Q27 11 26 14 Q25 16 24 15" fill="none" ${st(1.1)}/>${heart(12.5, -1, 8, '#ff8fb1', OUT)}<path d="M6 4 Q4 2 6 0 M19 7 Q17 5 19 3" stroke="#c9a27a" stroke-width="1" fill="none"/></g>`],
    ['Heart balloon', `<g transform="translate(73 18)"><path d="M12 22 C3 15 0 9 3 4 C6 0 10 1 12 5 C14 1 18 0 21 4 C24 9 21 15 12 22Z" fill="#ff5c7a" ${st()}/><path d="M7 6 Q8 4 10 5" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M12 22 Q9 28 13 32 Q16 36 12 40" stroke="${OUT}" stroke-width="1" fill="none"/><rect x="6" y="32" width="12" height="4" rx="1" fill="#fff3b0" ${st(1.1)}/></g>`],
  ],
  sea: [
    ['Mer-cow', `<g transform="translate(70 22)"><path d="M14 22 Q24 26 22 32 Q20 36 26 36 L28 32 L30 37 Q22 40 16 36 Q8 31 10 24Z" fill="#6fd1c4" ${st(1.3)}/><path d="M13 26 Q16 27 18 26 M14 29 Q17 30 19 29" stroke="#3f9a8e" stroke-width="1" fill="none"/><ellipse cx="12" cy="18" rx="6" ry="6" fill="#fff" ${st(1.3)}/><ellipse cx="12" cy="10" rx="7.5" ry="6.5" fill="#fff" ${st(1.3)}/><path d="M5 7 L2 4 L6 5 M19 7 L22 4 L18 5" fill="#fff4d6" ${st(1)}/><ellipse cx="8" cy="9" rx="2" ry="2.4" fill="#f7a8c4"/><circle cx="10" cy="10" r=".9" fill="${OUT}"/><circle cx="14" cy="10" r=".9" fill="${OUT}"/><ellipse cx="12" cy="13.5" rx="3.4" ry="2.2" fill="#ffc9d9" ${st(1)}/><path d="M16 4 Q18 1 21 3 Q19 6 16 4Z" fill="#ffc9b5" ${st(.9)}/><circle cx="10" cy="19" r="1.4" fill="#f7a8c4"/></g>`],
    ['Little mermaid', `<g transform="translate(70 20)"><path d="M6 6 Q4 18 8 24 L5 26 Q9 8 12 4Z" fill="#ff8fb1"/><path d="M18 6 Q20 18 16 24 L19 26 Q15 8 12 4Z" fill="#ff8fb1"/><path d="M8 20 Q12 18 16 20 L16 26 Q12 28 8 26Z" fill="#ffd9c2" ${st(1.2)}/><path d="M8 26 Q12 28 16 26 Q22 30 20 35 Q18 38 24 38 L26 34 L28 39 Q20 42 14 38 Q8 33 8 26Z" fill="#9fb8f5" ${st(1.3)}/><path d="M9 21 Q10.5 19 12 21 Q13.5 19 15 21 L15 23 L9 23Z" fill="#b9a3ec" ${st(.9)}/><circle cx="12" cy="12" r="6.5" fill="#ffd9c2" ${st(1.3)}/><path d="M5.5 11 Q6 4 12 4 Q18 4 18.5 11 Q16 7 12 7.5 Q8 7 5.5 11Z" fill="#ff8fb1" ${st(1.1)}/><path d="M9 13 Q10 12 11 13 M13 13 Q14 12 15 13" stroke="${OUT}" stroke-width="1" fill="none"/><circle cx="8.5" cy="15" r="1.2" fill="#ffb3c7"/><circle cx="15.5" cy="15" r="1.2" fill="#ffb3c7"/><path d="M15 5 Q17 2 19 4 Q18 7 15 5Z" fill="#fff3b0" ${st(.8)}/></g>`],
  ],
  nature: [
    ['Tulips', `<g transform="translate(73 18)"><path d="M6 14 Q8 26 11 30 M12 10 V30 M19 15 Q16 26 13 30" stroke="#5fae5f" stroke-width="1.8" fill="none"/><path d="M5 30 Q4 24 9 25" fill="#8fd16f" ${st(1)}/><path d="M19 30 Q21 23 15 25" fill="#8fd16f" ${st(1)}/>${[[6, 12, '#ff6f8a'], [12, 7, '#ffd36e'], [19, 13, '#b9a3ec']].map(([x, y, c]) => `<path d="M${x - 4} ${y - 4} L${x - 2} ${y - 1} L${x} ${y - 5} L${x + 2} ${y - 1} L${x + 4} ${y - 4} Q${x + 4} ${y + 4} ${x} ${y + 4} Q${x - 4} ${y + 4} ${x - 4} ${y - 4}Z" fill="${c}" ${st(1.1)}/>`).join('')}<path d="M3 29 H21 L19 38 H5Z" fill="#9fd8c4" ${st()}/></g>`],
  ],
  spooky: [
    ['Pumpkin', null],
    ['Little ghost', `<g transform="translate(73 26)"><path d="M3 26 V12 Q3 2 12 2 Q21 2 21 12 V26 L18 23 L15 26 L12 23 L9 26 L6 23Z" fill="#fff" ${st()}/><ellipse cx="9" cy="12" rx="1.6" ry="2.2" fill="${OUT}"/><ellipse cx="15" cy="12" rx="1.6" ry="2.2" fill="${OUT}"/><ellipse cx="12" cy="17" rx="2" ry="1.4" fill="#ffb3c7"/><circle cx="7" cy="15.5" r="1.3" fill="#ffc9d9"/><circle cx="17" cy="15.5" r="1.3" fill="#ffc9d9"/></g>`],
    ['Candle and bat', `<g transform="translate(73 20)"><rect x="7" y="18" width="10" height="16" rx="1.5" fill="#f3ecff" ${st()}/><path d="M7 20 Q9 24 10 20 Q12 26 14 20 Q15 23 17 20" fill="#f3ecff" ${st(1)}/><path d="M12 18 V15" ${st(1.2)}/><path d="M12 9 Q15 13 12 15 Q9 13 12 9Z" fill="#ffd36e" stroke="#ff9e5e" stroke-width="1"/><rect x="4" y="33" width="16" height="4" rx="2" fill="#c9a24a" ${st(1.1)}/><g transform="translate(14 0)"><path d="M0 5 Q3 1 6 4 Q9 1 12 5 Q9 4 8 7 Q6 6 4 7 Q3 4 0 5Z" fill="#4b3d6e" ${st(1)}/><circle cx="5" cy="4.5" r=".6" fill="#fff"/><circle cx="7" cy="4.5" r=".6" fill="#fff"/></g></g>`],
    ['Potion bottle', `<g transform="translate(73 22)"><rect x="9" y="2" width="6" height="5" rx="1" fill="#c9a27a" ${st(1.1)}/><path d="M9 7 H15 V12 Q22 15 22 24 Q22 34 12 34 Q2 34 2 24 Q2 15 9 12Z" fill="#e6dcff" ${st()}/><path d="M3.5 22 Q12 19 20.5 22 Q21 33 12 33 Q3 33 3.5 22Z" fill="#a46be0"/><circle cx="9" cy="27" r="1.6" fill="#fff" fill-opacity=".8"/><circle cx="14" cy="24" r="1" fill="#fff" fill-opacity=".8"/><path d="M6 15 Q5 18 6 20" stroke="#fff" stroke-width="1.4" fill="none"/></g>`],
  ],
};

// Crystal's picks. Sea Adventures keeps the shell until a mermaid is chosen.
const PICKED = { picture: 'Block stack', romance: 'Love letter', nature: 'Tulips', spooky: 'Little ghost' };
for (const [id, name] of Object.entries(PICKED)) {
  const o = PROP_OPTIONS[id].find(([n]) => n === name);
  if (o && o[1]) SHELF_THEMES[id].prop = o[1];
}

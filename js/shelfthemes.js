// A different look for each bookshelf: its own back panel and a little prop beside the books.
import { shelfBooksSVG } from './art.js?v=202612051624';
import { heart } from './cowstyles.js?v=202612051624';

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

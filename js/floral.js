// Floral home items: a bedroom set, a flower pet and its bed. They unlock through Flower Shop stickers
// (each item names the sticker in `flower`), then cost hearts like any other furniture.
import { townLookOpen } from './townlooks.js?v=202612111719';
const OUT = '#6b4a3f';
const st = (w = 2.2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.5" fill="rgba(107,74,63,.16)"/>`;
const daisy = (x, y, r, c = '#fff', mid = '#ffd86b') => `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="${r * 0.45}" ry="${r * 0.8}" transform="rotate(${a}) translate(0 -${r * 0.75})" fill="${c}" ${st(1.1)}/>`).join('')}<circle r="${r * 0.45}" fill="${mid}" ${st(1)}/></g>`;

export const FLORAL = [
  { id: 'fl-bed', name: 'Blossom bed', set: 'floral', kind: 'floor', hearts: 90, w: 34, flower: 'fs500', unlockText: 'Petal pusher sticker (sell 500 flowers)' },
  { id: 'fl-rug', name: 'Petal rug', set: 'floral', kind: 'rug', hearts: 35, w: 30, flower: 'fs25', unlockText: 'Budding florist sticker (sell 25 flowers)' },
  { id: 'fl-nightstand', name: 'Daisy nightstand', set: 'floral', kind: 'floor', hearts: 40, w: 11, flower: 'fs25', unlockText: 'Budding florist sticker (sell 25 flowers)' },
];
export const SETS_FLORAL = [{ id: 'floral', name: 'Floral bedroom set' }];
export const FL_PET_BED = { id: 'petbed-flower', name: 'Daisy cushion pet bed', set: null, group: 'petbeds', kind: 'floor', hearts: 40, w: 15, flower: 'ffav100', unlockText: 'Meadow matchmaker sticker (100 favourite flowers sold)' };
// Wallpaper and floor for the set (added to the apartment lists in data.js).
export const FL_WALL = { id: 'fl-wildflower', name: 'Wildflower wallpaper', hearts: 40, flower: 'fe25k', unlockText: 'Blooming business sticker (earn $25,000 from flowers)' };
export const FL_FLOOR = { id: 'fl-petalwood', name: 'Petal parquet', hearts: 40, flower: 'fe25k', unlockText: 'Blooming business sticker (earn $25,000 from flowers)' };
// Flower pets: a new pet kind that opens with the Flower friends sticker (meet all 8 flower customers).
export const FLOWER_PET_STICKER = 'fcust';
export const FLOWER_PETS = [
  { id: 'fp-rose', name: 'Rosebud sprite', base: '#fff3f6', petal: '#ff9fbd', mid: '#ffd86b' },
  { id: 'fp-lilac', name: 'Lilac sprite', base: '#f8f3ff', petal: '#c6b3f0', mid: '#fff3b0' },
  { id: 'fp-sunny', name: 'Sunny sprite', base: '#fffbea', petal: '#ffd36e', mid: '#a8743a' },
];

// Locked until its sticker is earned.
export const floralOpen = (s, it) => (!it.town || townLookOpen(s, it.town)) && (!it.flower || !!(s.stickers && s.stickers[it.flower])) && (!it.designer || ((s.games && s.games.design && s.games.design.stars) || 0) >= it.designer);

export function flowerPetSVG(p, { mood = 'happy' } = {}) {
  const eyes = mood === 'sleepy'
    ? `<path d="M40 66 q4 3 8 0 M56 66 q4 3 8 0" stroke="${OUT}" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : `<circle cx="44" cy="65" r="3.4" fill="${OUT}"/><circle cx="60" cy="65" r="3.4" fill="${OUT}"/><circle cx="45" cy="63.8" r="1.1" fill="#fff"/><circle cx="61" cy="63.8" r="1.1" fill="#fff"/>`;
  return `<svg viewBox="0 0 100 112" aria-hidden="true">${shadow(52, 107, 28)}
    <path d="M78 92 Q92 84 90 70 Q82 76 78 84Z" fill="#8fd16f" ${st(1.8)}/>
    <g transform="translate(52 70)">${Array.from({ length: 10 }, (_, k) => `<ellipse rx="9" ry="15" transform="rotate(${k * 36}) translate(0 -26)" fill="${p.petal}" ${st(1.6)}/>`).join('')}</g>
    <ellipse cx="52" cy="78" rx="27" ry="25" fill="${p.base}" ${st(2.2)}/>
    <ellipse cx="40" cy="102" rx="7" ry="4" fill="${p.base}" ${st(1.8)}/><ellipse cx="64" cy="102" rx="7" ry="4" fill="${p.base}" ${st(1.8)}/>
    ${eyes}<path d="M48 72 Q52 76 56 72" stroke="${OUT}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="38" cy="73" rx="4" ry="2.4" fill="#ff8fb1" opacity=".5"/><ellipse cx="66" cy="73" rx="4" ry="2.4" fill="#ff8fb1" opacity=".5"/>
    ${daisy(52, 40, 7, '#fff', p.mid)}<path d="M52 47 V52" stroke="#6cbf5c" stroke-width="2.4"/></svg>`;
}

export const FL_ART = {
  'fl-bed': () => `<svg viewBox="0 0 140 110">${shadow(70, 104, 60)}
    <g transform="translate(70 46)">${Array.from({ length: 12 }, (_, k) => `<ellipse rx="11" ry="24" transform="rotate(${k * 30}) translate(0 -22)" fill="${k % 2 ? '#ffc9d9' : '#ffb3c7'}" ${st(1.8)}/>`).join('')}<circle r="20" fill="#ffe9a8" ${st(2)}/></g>
    <rect x="14" y="66" width="112" height="24" rx="9" fill="#fffaf2" ${st()}/>
    <path d="M14 76 Q70 70 126 76 V94 Q70 100 14 94Z" fill="#dff3e6" ${st(2)}/>
    ${[[36, 84], [58, 88], [80, 84], [102, 88]].map(([x, y]) => daisy(x, y, 4)).join('')}
    <rect x="16" y="94" width="8" height="10" rx="2" fill="#c98a5a" ${st(1.6)}/><rect x="116" y="94" width="8" height="10" rx="2" fill="#c98a5a" ${st(1.6)}/>
    <rect x="26" y="60" width="22" height="13" rx="6" fill="#fff" ${st(1.8)}/><rect x="92" y="60" width="22" height="13" rx="6" fill="#fff" ${st(1.8)}/></svg>`,
  'fl-rug': () => `<svg viewBox="0 0 120 50"><g transform="translate(60 25) scale(1 .42)">${Array.from({ length: 14 }, (_, k) => `<ellipse rx="12" ry="22" transform="rotate(${k * 25.7}) translate(0 -38)" fill="${k % 2 ? '#ffc9d9' : '#fff'}" ${st(2.4)}/>`).join('')}<circle r="40" fill="#ffe9a8" ${st(3)}/><circle r="26" fill="#ffd86b" opacity=".6"/></g></svg>`,
  'fl-nightstand': () => `<svg viewBox="0 0 44 74">${shadow(22, 70, 18)}
    <rect x="6" y="36" width="32" height="32" rx="4" fill="#fff6ec" ${st()}/><rect x="10" y="42" width="24" height="10" rx="2" fill="#ffe1ec" ${st(1.6)}/><circle cx="22" cy="47" r="1.8" fill="${OUT}"/>
    ${daisy(22, 60, 4)}<path d="M8 68 v4 M36 68 v4" ${st(2)}/>
    <path d="M17 22 H27 L26 36 H18Z" fill="#dff3f7" ${st(1.6)}/>${daisy(18, 14, 4, '#ff9fbd')}${daisy(27, 10, 4.5)}<path d="M18 18 L21 26 M27 15 L23 26" stroke="#6cbf5c" stroke-width="1.6"/></svg>`,
  'petbed-flower': () => `<svg viewBox="0 0 80 50">${shadow(40, 46, 34)}<g transform="translate(40 30) scale(1 .5)">${Array.from({ length: 10 }, (_, k) => `<ellipse rx="10" ry="18" transform="rotate(${k * 36}) translate(0 -26)" fill="#fff" ${st(2.6)}/>`).join('')}<circle r="26" fill="#ffd86b" ${st(3)}/><circle r="16" fill="#ffe9a8"/></g></svg>`,
};

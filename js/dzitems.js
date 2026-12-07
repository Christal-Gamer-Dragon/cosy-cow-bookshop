// Room Designer prizes: home items and a wall/floor set unlocked by total Room Designer stars.
const OUT = '#6b4a3f';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const DZ_ITEMS = [
  { id: 'dz-easel', name: "Designer's sketch easel", set: null, kind: 'floor', hearts: 0, w: 12, once: true, designer: 30, unlockText: 'Earn 30 Room Designer stars' },
  { id: 'dz-trophy', name: 'Golden design award lamp', set: null, kind: 'floor', hearts: 0, w: 10, once: true, designer: 60, unlockText: 'Earn 60 Room Designer stars' },
];
DZ_ITEMS.push(
  { id: 'toy-chest', name: 'Rainbow toy chest', set: null, kind: 'floor', hearts: 0, w: 16, once: true, hideUntil: 'toyshelf' },
  { id: 'toy-horse', name: 'Rocking horse', set: null, kind: 'floor', hearts: 0, w: 15, once: true, hideUntil: 'toyshelf' },
);
export const TOY_WALL = { id: 'toy-blocks', name: 'Toy block wallpaper', hearts: 0, dzprize: true };
export const TOY_FLOOR = { id: 'toy-playmat', name: 'Playmat floor', hearts: 0, dzprize: true };
export const DZ_WALL = { id: 'dz-blueprint', name: 'Blueprint grid', hearts: 0, designer: 45, unlockText: 'Earn 45 Room Designer stars' };
export const DZ_FLOOR = { id: 'dz-herring', name: 'Designer herringbone', hearts: 0, designer: 45, unlockText: 'Earn 45 Room Designer stars' };
export const DZ_ART = {
  'toy-chest': () => `<svg viewBox="0 0 60 50"><ellipse cx="30" cy="47" rx="26" ry="3" fill="rgba(107,74,63,.16)"/><rect x="5" y="18" width="50" height="27" rx="4" fill="#ff9eb8" ${st()}/><path d="M5 27 H55" ${st(1.6)}/><rect x="5" y="8" width="50" height="12" rx="5" fill="#8fc8f0" ${st()}/><rect x="25" y="16" width="10" height="7" rx="2" fill="#f6cf55" ${st(1.6)}/><circle cx="14" cy="36" r="4" fill="#f6cf55" ${st(1.4)}/><rect x="24" y="32" width="8" height="8" fill="#9fe3c4" ${st(1.4)}/><path d="M42 40 l4 -8 4 8Z" fill="#c9b2f0" ${st(1.4)}/></svg>`,
  'toy-horse': () => `<svg viewBox="0 0 60 56"><ellipse cx="30" cy="53" rx="24" ry="3" fill="rgba(107,74,63,.16)"/><path d="M6 46 Q30 58 54 46" fill="none" stroke="#c98a5a" stroke-width="4" stroke-linecap="round"/><path d="M16 46 L20 32 M44 46 L40 32" ${st(2.4)}/><path d="M14 32 Q14 22 26 22 H40 Q46 22 46 30 V34 H14Z" fill="#fff3d6" ${st()}/><path d="M38 24 L44 8 Q52 6 54 14 L48 26Z" fill="#fff3d6" ${st()}/><path d="M44 8 Q40 14 42 22" fill="none" stroke="#ff8fb1" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="13" r="1.4" fill="#6b4a3f"/><rect x="22" y="24" width="12" height="8" rx="2" fill="#8fc8f0" ${st(1.4)}/><path d="M14 30 Q6 28 8 38" fill="none" stroke="#ff8fb1" stroke-width="3" stroke-linecap="round"/></svg>`,
  'dz-easel': () => `<svg viewBox="0 0 50 80"><ellipse cx="25" cy="77" rx="18" ry="3" fill="rgba(107,74,63,.16)"/><path d="M14 76 L22 10 M36 76 L28 10 M25 40 V78" ${st(2.6)}/>
    <rect x="8" y="14" width="34" height="28" rx="2" fill="#fff" ${st()}/><path d="M12 36 h8 v-8 h8 v-6 h10" stroke="#6fb8e8" stroke-width="1.6" fill="none"/><rect x="14" y="30" width="6" height="6" fill="#ffc9d9"/><path d="M30 18 l6 4" stroke="#ff8fb1" stroke-width="1.6"/>
    <rect x="10" y="42" width="30" height="4" rx="1" fill="#c98a5a" ${st(1.6)}/><path d="M33 40 l6 -10" stroke="#ffd86b" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  'dz-trophy': () => `<svg viewBox="0 0 44 90"><ellipse cx="22" cy="87" rx="14" ry="3" fill="rgba(107,74,63,.16)"/><ellipse cx="22" cy="22" rx="20" ry="16" fill="#fff6c8" opacity=".5"/>
    <path d="M10 10 H34 Q34 32 22 34 Q10 32 10 10Z" fill="#f2c94c" ${st()}/><path d="M10 14 Q2 14 4 22 Q6 26 12 24 M34 14 Q42 14 40 22 Q38 26 32 24" fill="none" ${st(1.8)}/>
    <path d="M22 16 l2 4 4.4 .6 -3.2 3 .8 4.4 -4 -2.1 -4 2.1 .8 -4.4 -3.2 -3 4.4 -.6Z" fill="#fff8d6"/><path d="M22 34 V78" ${st(2.4)}/><rect x="12" y="78" width="20" height="7" rx="2" fill="#c98a5a" ${st(1.8)}/></svg>`,
};

// Client thank-you gifts: rare recoloured versions of home items, hidden until a client gives one.
export const DZ_GIFTS = [
  ['mabel', 'milk-bookcase', "Mabel's lavender bookcase", 250], ['mabel', 'cow-bed', "Mabel's quilted cow bed", 300],
  ['pip', 'peach-armchair', "Pip's mint peach chair", 120], ['pip', 'strawberry-rug', "Pip's blueberry rug", 220],
  ['bruno', 'cloud-bed', "Bruno's sunset cloud bed", 160], ['bruno', 'leaf-garland', "Bruno's autumn garland", 300],
  ['clementine', 'pineapple-plant', "Clementine's golden pineapple", 30], ['clementine', 'muffin-table', "Clementine's tangerine table", 170],
  ['barnaby', 'snowglobe-shelf', "Barnaby's ruby globe shelf", 150], ['barnaby', 'window-round', "Barnaby's reading window", 200],
  ['rosalind', 'rb-arch', "Rosalind's pastel arch", 60], ['rosalind', 'fr-tree', "Rosalind's blossom tree", 280],
  ['juniper', 'gd-lamp', "Juniper's rose lamp", 250], ['juniper', 'ct-teatable', "Juniper's plum tea table", 220],
  ['nova', 'nebula-rug', "Nova's aurora rug", 120], ['nova', 'window-stargazer', "Nova's comet window", 180],
  ['duchess', 'kp-cloud', "The Duchess's royal lamp", 230], ['duchess', 'rb-rug', "The Duchess's velvet rug", 90],
].map(([gift, base, name, hue], i) => ({ id: `dzg-${gift}-${i % 2 + 1}`, gift, base, name, hue }));
export function giftItems(FURN) {
  return DZ_GIFTS.map((g) => { const b = FURN.find((f) => f.id === g.base) || {}; return { id: g.id, name: g.name, set: null, kind: b.kind || 'floor', w: b.w || 16, tags: b.tags, hearts: 0, once: true, hideUntil: 'dzgift', gift: g.gift }; });
}
export function giftArt(furnitureSVG) {
  for (const g of DZ_GIFTS) DZ_ART[g.id] = () => furnitureSVG(g.base).replace(/(<svg[^>]*>)/, `$1<defs><filter id="f-${g.id}"><feColorMatrix type="hueRotate" values="${g.hue}"/></filter></defs><g filter="url(#f-${g.id})">`).replace(/<\/svg>\s*$/, '</g></svg>');
}
// Style collection rewards: a wallpaper and floor per style, hidden until the page is complete.
export const DZ_STYLES = ['cosy', 'floral', 'fruity', 'cute', 'dreamy', 'fancy', 'starry', 'spooky'];
const cap = (x) => x[0].toUpperCase() + x.slice(1);
export const DZ_SWALLS = DZ_STYLES.map((s) => ({ id: 'dzw-' + s, name: cap(s) + ' studio wallpaper', hearts: 0, dzprize: true }));
export const DZ_SFLOORS = DZ_STYLES.map((s) => ({ id: 'dzf-' + s, name: cap(s) + ' studio floor', hearts: 0, dzprize: true }));

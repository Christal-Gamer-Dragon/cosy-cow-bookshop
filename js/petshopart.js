// Pet Shop art: bunnies, hamsters and little birds (the rarer rescues), and the kennels for each
// shop theme. Original art in the game's own outlined, pastel plush style.
const OUT = '#6b4a3f';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const RABBITS = [
  { id: 'bun-cream', name: 'Cream bunny', base: '#fff6ea', light: '#ffffff', ear: '#ffc9d9' },
  { id: 'bun-lop', name: 'Lop-eared bunny', base: '#d9b48f', light: '#fff1e0', ear: '#f2c9b0', lop: true },
  { id: 'bun-dutch', name: 'Dutch bunny', base: '#3d3537', light: '#ffffff', ear: '#e8a9bd', dutch: true },
  { id: 'bun-grey', name: 'Dove grey bunny', base: '#b9bcc6', light: '#f1f2f6', ear: '#f2c3d2', lop: true },
];
export const HAMSTERS = [
  { id: 'ham-golden', name: 'Golden hamster', base: '#f2b866', light: '#fff6e6' },
  { id: 'ham-snow', name: 'Snowball hamster', base: '#ffffff', light: '#fff4f7' },
  { id: 'ham-panda', name: 'Panda hamster', base: '#3d3537', light: '#ffffff', patch: true },
];
export const BIRDS = [
  { id: 'bird-blue', name: 'Blue budgie', base: '#8fc8f0', light: '#fff9d6', wing: '#5f9fd6', beak: '#f2c24a' },
  { id: 'bird-green', name: 'Green budgie', base: '#9fdc7a', light: '#fff4a8', wing: '#6fb45a', beak: '#f2c24a' },
  { id: 'bird-cockatiel', name: 'Cockatiel', base: '#f4f1ea', light: '#ffe58a', wing: '#c9c3b8', beak: '#e8a98a', crest: true },
];

// ---------- kennels ----------
// Each theme has its own kennel colours. A kennel sits on the floor and a pet sits in front of it.
export const KENNEL_LOOKS = {
  cottage: { roof: '#c98a5a', body: '#f3d3a8', trim: '#e87a8f', door: '#7a5240', deco: 'gingham' },
  meadow: { roof: '#8fd16f', body: '#fffbe8', trim: '#ffd36e', door: '#6fa85a', deco: 'sunflower' },
  cloud: { roof: '#a9c8f5', body: '#f3f8ff', trim: '#ffffff', door: '#7fa6e6', deco: 'star' },
  moon: { roof: '#5b4a8a', body: '#8a76c4', trim: '#f4d77a', door: '#2e2547', deco: 'moon' },
  cowprint: { roof: '#ff8fb1', body: '#ffffff', trim: '#3d3537', door: '#ffc9d9', deco: 'spots' },
  goth: { roof: '#2a2328', body: '#6b2f45', trim: '#c9a7d8', door: '#1a1418', deco: 'bat' },
  seaside: { roof: '#4fa3c9', body: '#fdf6e3', trim: '#ff8a7a', door: '#2f7fa3', deco: 'shell' },
  berry: { roof: '#e8505b', body: '#fff3ec', trim: '#7fbf6a', door: '#b83a48', deco: 'berry' },
};
export function kennelSVG(theme = 'cottage', style = 'house') {
  if (style !== 'house' && KENNEL_STYLES[style]) return KENNEL_STYLES[style](KENNEL_LOOKS[theme] || KENNEL_LOOKS.cottage);
  const k = KENNEL_LOOKS[theme] || KENNEL_LOOKS.cottage;
  const deco = {
    gingham: `<path d="M14 32 H46 M14 38 H46 M20 28 V46 M40 28 V46" stroke="#fff" stroke-width="2" opacity=".55"/>`,
    sunflower: `<g transform="translate(48 26)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-4" rx="2.2" ry="3.4" fill="#ffd36e" stroke="${OUT}" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="2.6" fill="#a8744a" stroke="${OUT}" stroke-width=".8"/></g>`,
    star: `<path d="M48 20 l1.6 3.2 3.4.5 -2.5 2.4 .6 3.4 -3.1 -1.6 -3.1 1.6 .6 -3.4 -2.5 -2.4 3.4 -.5Z" fill="#ffe28a" stroke="${OUT}" stroke-width=".9"/>`,
    moon: `<path d="M50 18 a6 6 0 1 0 4 10 a5 5 0 1 1 -4 -10Z" fill="#f4d77a" stroke="${OUT}" stroke-width=".9"/>`,
    bat: `<path d="M48 22 q-4 -6 -10 -3 q4 1 4 4 q-3 -1 -5 1 q4 0 5 3 q2 -3 6 -2 q4 -1 6 2 q1 -3 5 -3 q-2 -2 -5 -1 q0 -3 4 -4 q-6 -3 -10 3Z" fill="#2a2328" stroke="${OUT}" stroke-width=".8"/>`,
    shell: `<g transform="translate(48 24)"><path d="M0 6 L-6 -2 Q0 -8 6 -2Z" fill="#ffc9b8" stroke="${OUT}" stroke-width=".9"/><path d="M0 6 L-3 -4 M0 6 L0 -5 M0 6 L3 -4" stroke="${OUT}" stroke-width=".6"/></g>`,
    berry: `<g transform="translate(48 26)"><path d="M0 6 Q-6 0 -4 -3 Q0 -5 4 -3 Q6 0 0 6Z" fill="#e8505b" stroke="${OUT}" stroke-width=".9"/><path d="M-3 -3 l3 -3 l3 3" fill="#7fbf6a" stroke="${OUT}" stroke-width=".7"/><circle cx="-1.5" cy="0" r=".6" fill="#ffe28a"/><circle cx="1.6" cy="2" r=".6" fill="#ffe28a"/></g>`,
    spots: `<ellipse cx="17" cy="34" rx="4" ry="3" fill="#3d3537"/><ellipse cx="44" cy="40" rx="3.4" ry="2.6" fill="#3d3537"/><ellipse cx="40" cy="30" rx="2.4" ry="2" fill="#3d3537"/>`,
  }[k.deco] || '';
  return `<svg viewBox="0 0 60 52" class="ps-kennel-art"><ellipse cx="30" cy="50" rx="26" ry="2.4" fill="rgba(90,61,51,.16)"/>
    <rect x="10" y="22" width="40" height="27" rx="3" fill="${k.body}" ${st(2)}/>${deco}
    <path d="M4 25 Q4 22 7 20 L27 5 Q30 3 33 5 L53 20 Q56 22 56 25Z" fill="${k.roof}" ${st(2.2)}/><path d="M12 19 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0" stroke="rgba(255,255,255,.45)" stroke-width="1.6" fill="none"/>
    <path d="M8 25 H52" stroke="${k.trim}" stroke-width="2.4" stroke-linecap="round"/><path d="M30 17 c-2 -3 -6 -1 -4 2 l4 4 l4 -4 c2 -3 -2 -5 -4 -2Z" fill="${k.trim}" ${st(1)}/>
    <path d="M20 49 V38 Q30 26 40 38 V49Z" fill="${k.door}" ${st(1.8)}/><ellipse cx="30" cy="48" rx="9" ry="2.4" fill="rgba(255,255,255,.35)"/>${bowl(51, 45, k.trim)}</svg>`;
}

// Other kennel styles. k is the theme's kennel colours. All of them sit on the floor with a
// food bowl, so the room reads as a real rescue kennel.
const bowl = (x, y, c) => `<path d="M${x - 6} ${y} Q${x - 6} ${y + 4} ${x} ${y + 4} Q${x + 6} ${y + 4} ${x + 6} ${y}Z" fill="${c}" ${st(1.4)}/><ellipse cx="${x}" cy="${y}" rx="6" ry="1.6" fill="#c98a5a" ${st(1)}/>`;
const nameCard = (x, y, k) => `<rect x="${x - 8}" y="${y}" width="16" height="9" rx="1.6" fill="#fffaf2" ${st(1.2)}/><path d="M${x - 5} ${y + 3.4} h10 M${x - 5} ${y + 6} h6" stroke="${k.roof}" stroke-width="1.2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="1.6" fill="${k.trim}" ${st(.8)}/>`;
export const KENNEL_STYLES = {
  // A rescue kennel run: a sturdy frame with bars, a name card and a comfy blanket inside.
  kennel: (k) => `<svg viewBox="0 0 60 52" class="ps-kennel-art"><ellipse cx="30" cy="50" rx="27" ry="2.4" fill="rgba(90,61,51,.16)"/>
    <rect x="4" y="8" width="52" height="41" rx="3" fill="${k.door}" opacity=".35" ${st(2.2)}/><path d="M8 40 Q30 34 52 40 V47 H8Z" fill="${k.body}" ${st(1.4)}/>
    ${[11, 18, 25, 32, 39, 46, 53].map((x) => `<path d="M${x} 10 V47" stroke="#d8d4d0" stroke-width="2.2"/><path d="M${x} 10 V47" stroke="${OUT}" stroke-width=".6" opacity=".5"/>`).join('')}
    <rect x="4" y="8" width="52" height="41" rx="3" fill="none" stroke="${k.roof}" stroke-width="4"/><rect x="4" y="8" width="52" height="41" rx="3" fill="none" ${st(1.6)}/>
    <path d="M2 8 H58" stroke="${k.roof}" stroke-width="5" stroke-linecap="round"/>${nameCard(30, 2, k)}${bowl(50, 45, k.trim)}</svg>`,
  // A wooden hutch on little legs, with a mesh window and fresh hay: perfect for bunnies.
  hutch: (k) => `<svg viewBox="0 0 60 52" class="ps-kennel-art"><ellipse cx="30" cy="50" rx="26" ry="2.4" fill="rgba(90,61,51,.16)"/>
    <path d="M10 42 V50 M50 42 V50" ${st(2.4)}/><rect x="6" y="16" width="48" height="28" rx="2" fill="${k.body}" ${st(2.2)}/>
    <rect x="10" y="20" width="24" height="20" rx="1.6" fill="#fffaf2" ${st(1.6)}/><path d="M10 25 H34 M10 30 H34 M10 35 H34 M15 20 V40 M20 20 V40 M25 20 V40 M30 20 V40" stroke="#b9b4b0" stroke-width=".9"/>
    <rect x="37" y="20" width="13" height="20" rx="1.6" fill="${k.door}" ${st(1.6)}/><circle cx="47" cy="30" r="1.2" fill="#ffd36e"/>
    <path d="M12 40 q3 -4 6 0 q3 -5 6 0 q3 -4 6 0" stroke="#e8c45a" stroke-width="2" fill="none"/>
    <path d="M2 18 L30 4 L58 18 Z" fill="${k.roof}" ${st(2.2)}/><path d="M10 14 H50" stroke="rgba(255,255,255,.45)" stroke-width="1.6"/></svg>`,
  // A soft travel crate with a mesh door and a handle, a blanket peeking out.
  crate: (k) => `<svg viewBox="0 0 60 52" class="ps-kennel-art"><ellipse cx="30" cy="50" rx="26" ry="2.4" fill="rgba(90,61,51,.16)"/>
    <path d="M22 10 Q30 2 38 10" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 10 Q30 2 38 10" stroke="${k.trim}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <rect x="5" y="10" width="50" height="38" rx="9" fill="${k.roof}" ${st(2.2)}/><rect x="11" y="16" width="38" height="28" rx="6" fill="${k.door}" opacity=".5" ${st(1.6)}/>
    <path d="M17 16 V44 M23 16 V44 M29 16 V44 M35 16 V44 M41 16 V44 M11 23 H49 M11 30 H49 M11 37 H49" stroke="#fff" stroke-width="1" opacity=".75"/>
    <path d="M13 44 Q30 36 47 44" fill="${k.body}" ${st(1.2)}/><circle cx="45" cy="30" r="2" fill="#d8d4d0" ${st(1)}/>${bowl(54, 45, k.trim)}</svg>`,
};

// ---------- room layouts ----------
// Pet shop furniture on the walls and floor, tinted with the theme's colours.
// Each returns positioned HTML for the #psFurn layer.
const at = (x, y, w, svg, z = 3) => `<div class="ps-furn" style="left:${x}%;top:${y}%;width:${w}%;z-index:${z}">${svg}</div>`;
const pawDecal = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(.55)" opacity=".35"><ellipse cx="0" cy="5" rx="7" ry="6" fill="${c}"/>${[[-8, -3], [-3, -9], [3, -9], [8, -3]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="${c}"/>`).join('')}</g>`;
const pawTrail = (k) => at(0, 0, 100, `<svg viewBox="0 0 200 130">${[[20, 40, -20], [34, 30, -10], [150, 30, 15], [166, 42, 25], [100, 52, 0]].map(([x, y, r]) => pawDecal(x, y, r, k.roof)).join('')}</svg>`, 1);
const foodBag = (x, y, c, label) => `<path d="M${x} ${y + 26} V${y + 4} L${x + 3} ${y} H${x + 15} L${x + 18} ${y + 4} V${y + 26}Z" fill="${c}" ${st(1.6)}/><rect x="${x + 3}" y="${y + 9}" width="12" height="10" rx="2" fill="#fffaf2" ${st(1)}/><text x="${x + 9}" y="${y + 16.4}" font-size="6" text-anchor="middle" fill="${OUT}">${label}</text>`;
// A round rug under the kennels, with a scalloped edge and paw prints, so the pets have a cosy patch of floor.
const RUGS = {
  // A round rug with a dotted edge.
  round: (k) => `<svg viewBox="0 0 200 64"><ellipse cx="100" cy="35" rx="97" ry="27" fill="rgba(107,74,63,.12)"/>
    <ellipse cx="100" cy="32" rx="97" ry="27" fill="${k.body}" ${st(2)}/>
    <ellipse cx="100" cy="32" rx="88" ry="22" fill="none" stroke="${k.trim}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>
    <ellipse cx="100" cy="32" rx="74" ry="16" fill="${k.trim}" opacity=".22"/>
    ${[[52, 30, -20], [100, 34, 0], [148, 30, 20]].map(([x, y, r]) => pawDecal(x, y, r, k.roof)).join('')}</svg>`,
  // A striped runner with tassels, like a shop floor mat.
  runner: (k) => `<svg viewBox="0 0 200 64"><rect x="10" y="10" width="180" height="48" rx="6" fill="rgba(107,74,63,.12)"/>
    <rect x="10" y="6" width="180" height="48" rx="6" fill="#fffaf2" ${st(2)}/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${18 + i * 19.6}" y="10" width="9.8" height="40" fill="${i % 2 ? k.trim : k.roof}" opacity=".45"/>`).join('')}
    <rect x="16" y="12" width="168" height="36" rx="4" fill="none" stroke="${k.roof}" stroke-width="2"/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M${4} ${10 + i * 4.6} h6 M${190} ${10 + i * 4.6} h6" stroke="${k.trim}" stroke-width="1.6" stroke-linecap="round"/>`).join('')}</svg>`,
  // A big heart rug for the rescue corner.
  heart: (k) => `<svg viewBox="0 0 200 64"><path d="M100 62 C60 50 22 42 22 22 C22 8 40 2 56 6 C72 10 88 14 100 22 C112 14 128 10 144 6 C160 2 178 8 178 22 C178 42 140 50 100 62Z" fill="rgba(107,74,63,.12)" transform="translate(0 3)"/>
    <path d="M100 62 C60 50 22 42 22 22 C22 8 40 2 56 6 C72 10 88 14 100 22 C112 14 128 10 144 6 C160 2 178 8 178 22 C178 42 140 50 100 62Z" fill="#ffd6e2" ${st(2)}/>
    <path d="M100 54 C66 44 34 38 34 23 C34 14 46 10 58 13 C74 17 88 21 100 29 C112 21 126 17 142 13 C154 10 166 14 166 23 C166 38 134 44 100 54Z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>
    ${[[64, 26, -14], [100, 38, 0], [136, 26, 14]].map(([x, y, r]) => pawDecal(x, y, r, k.trim)).join('')}</svg>`,
  // A blue pond-shaped rug with little waves and a fish.
  waves: (k) => `<svg viewBox="0 0 200 64"><ellipse cx="100" cy="35" rx="97" ry="27" fill="rgba(107,74,63,.12)"/>
    <path d="M6 32 Q10 8 60 6 Q100 2 140 6 Q192 10 194 32 Q192 56 140 58 Q100 62 60 58 Q8 56 6 32Z" fill="#cfeefe" ${st(2)}/>
    ${[[30, 22], [70, 16], [120, 20], [160, 26], [44, 42], [96, 46], [146, 44]].map(([x, y]) => `<path d="M${x - 9} ${y} q4.5 -4 9 0 q4.5 -4 9 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('')}
    <path d="M92 30 q8 -7 16 0 q-8 7 -16 0Z M108 30 l6 -4 v8Z" fill="#ffa24a" ${st(1)}/><circle cx="96" cy="29" r="1" fill="${OUT}"/></svg>`,
  // A fluffy bath mat with bubbles.
  bathmat: (k) => `<svg viewBox="0 0 200 64"><rect x="14" y="10" width="172" height="48" rx="22" fill="rgba(107,74,63,.12)"/>
    <rect x="14" y="6" width="172" height="48" rx="22" fill="#fffaf2" ${st(2)}/>
    <rect x="22" y="12" width="156" height="36" rx="16" fill="none" stroke="${k.trim}" stroke-width="2.4" stroke-dasharray="5 4"/>
    ${[[50, 24, 5], [62, 34, 3.4], [140, 22, 4.4], [152, 34, 6], [100, 30, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfeefe" ${st(1)}/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .25}" fill="#fff"/>`).join('')}</svg>`,
};
const kennelRug = (k, kind = 'round') => at(4, 73, 72, RUGS[kind](k), 1);
// A band of trim along the lower wall, so each layout has its own look behind the kennels.
// It stops short of the door so the door stays in front.
const wallBand = (inner) => `<div class="ps-furn" style="left:0;top:47.6%;width:78.5%;height:18.4%;z-index:0"><svg viewBox="0 0 200 36" preserveAspectRatio="none" style="width:100%;height:100%">${inner}</svg></div>`;
const BANDS = {
  tiles: (k) => `<rect width="200" height="36" fill="#f4fbff" opacity=".85"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 10} 0 V36" stroke="#cfe3ee" stroke-width="1"/>`).join('')}${[9, 18, 27].map((y) => `<path d="M0 ${y} H200" stroke="#cfe3ee" stroke-width="1"/>`).join('')}<path d="M0 1 H200" stroke="${k.trim}" stroke-width="2.4"/>`,
  waves: (k) => `<rect width="200" height="36" fill="#a9dcf2" opacity=".9"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 20 - 10} 6 q5 -5 10 0 q5 5 10 0" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M${i * 20} 20 q5 -5 10 0 q5 5 10 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>`).join('')}`,
  paws: (k) => `<rect y="3" width="200" height="11" fill="${k.trim}" opacity=".7"/><path d="M0 3 H200 M0 14 H200" stroke="#fff" stroke-width="1.2" opacity=".8"/>${Array.from({ length: 12 }, (_, i) => `<g transform="translate(${8 + i * 16.6} 9) scale(.32)" fill="#fff"><ellipse cx="0" cy="4" rx="7" ry="6"/><circle cx="-8" cy="-4" r="3"/><circle cx="-3" cy="-9" r="3"/><circle cx="3" cy="-9" r="3"/><circle cx="8" cy="-4" r="3"/></g>`).join('')}`,
  crates: (k) => `<rect width="200" height="36" fill="#e9c99a" opacity=".45"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 20} 0 V36" stroke="#c99566" stroke-width="1.2" opacity=".6"/>`).join('')}<path d="M0 1 H200 M0 35 H200" stroke="#c99566" stroke-width="2" opacity=".6"/>`,
};
const floating = (pts) => at(0, 0, 100, `<svg viewBox="0 0 200 130">${pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".7" stroke="#9fd0ea" stroke-width=".8"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .22}" fill="#cfeefe"/>`).join('')}</svg>`, 2);
// A little arched window with tied-back curtains and a pot plant on the sill.
const shopWindow = (k) => `<svg viewBox="0 0 64 84"><path d="M10 74 V30 Q10 8 32 8 Q54 8 54 30 V74Z" fill="#d8efff" ${st(2.2)}/>
    <path d="M14 70 V31 Q14 13 32 13 Q50 13 50 31 V70Z" fill="#bfe3f7"/><path d="M18 56 q8 -8 16 0 q6 -6 14 0" fill="#fff" opacity=".85"/>
    <path d="M32 9 V73 M11 42 H53" stroke="${k.body}" stroke-width="3"/><path d="M32 9 V73 M11 42 H53" ${st(1)}/>
    <path d="M4 6 Q8 40 4 70 Q14 54 16 40 Q14 20 18 6Z" fill="${k.trim}" ${st(1.6)}/><path d="M60 6 Q56 40 60 70 Q50 54 48 40 Q50 20 46 6Z" fill="${k.trim}" ${st(1.6)}/>
    <path d="M2 4 H62" stroke="${k.roof}" stroke-width="4" stroke-linecap="round"/><path d="M2 4 H62" ${st(1)}/>
    <rect x="6" y="72" width="52" height="6" rx="2" fill="${k.roof}" ${st(1.6)}/>
    <path d="M38 72 L40 62 H50 L52 72Z" fill="#e8a27a" ${st(1.2)}/><path d="M45 62 q-6 -8 -2 -14 M45 62 q2 -10 8 -12 M45 62 q-2 -6 -8 -6" stroke="#6cbf5c" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <circle cx="43" cy="48" r="2.4" fill="#ff8fb1" ${st(.8)}/><circle cx="53" cy="50" r="2.2" fill="#ffd36e" ${st(.8)}/></svg>`;
// A pot plant hanging from the ceiling on a little rope.
const hangingPlant = (k) => `<svg viewBox="0 0 30 64"><path d="M15 0 V30 M15 30 L6 40 M15 30 L24 40" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M5 40 H25 L22 52 H8Z" fill="${k.trim}" ${st(1.6)}/><path d="M6 44 H24" stroke="#fff" stroke-width="1.4" opacity=".6"/>
    <path d="M9 41 q-6 8 -4 18 M13 41 q-2 10 0 20 M18 41 q2 8 -1 14 M22 41 q6 6 4 16" stroke="#6cbf5c" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${[[5, 54], [13, 58], [17, 52], [25, 54], [10, 48]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="1.6" fill="#8fd16f" ${st(.6)}/>`).join('')}</svg>`;
// A plain wall shelf. The theme's little ornaments sit on top of it.
const wallShelf = (k) => `<svg viewBox="0 0 100 12"><rect x="2" y="2" width="96" height="5" rx="2" fill="${k.roof}" ${st(1.6)}/><path d="M14 7 L18 11 M86 7 L82 11" ${st(1.6)}/></svg>`;
// Two little framed pictures: a cat and a dog.
const portraits = (k) => `<svg viewBox="0 0 100 44">${[[6, -4, '#ffe3ee', 'cat'], [56, 3, '#dff3e6', 'dog']].map(([x, r, bg, kind]) => `<g transform="rotate(${r} ${x + 19} 22)"><path d="M${x + 19} 0 L${x + 8} 8 M${x + 19} 0 L${x + 30} 8" ${st(1)}/><rect x="${x}" y="8" width="38" height="32" rx="3" fill="${k.roof}" ${st(1.8)}/><rect x="${x + 5}" y="13" width="28" height="22" rx="1.6" fill="${bg}"/>
    ${kind === 'cat' ? `<path d="M${x + 11} 32 Q${x + 11} 20 ${x + 19} 20 Q${x + 27} 20 ${x + 27} 32Z M${x + 12} 23 l2 -6 4 4 M${x + 26} 23 l-2 -6 -4 4" fill="#f2a64a" ${st(1)}/>` : `<path d="M${x + 11} 32 Q${x + 11} 20 ${x + 19} 20 Q${x + 27} 20 ${x + 27} 32Z" fill="#d9b48f" ${st(1)}/><path d="M${x + 12} 22 q-3 6 0 9 M${x + 26} 22 q3 6 0 9" stroke="#a98466" stroke-width="3" stroke-linecap="round"/>`}
    <circle cx="${x + 16.5}" cy="26" r=".9" fill="${OUT}"/><circle cx="${x + 21.5}" cy="26" r=".9" fill="${OUT}"/></g>`).join('')}<path d="M48 18 c-2 -3 -6 -1 -4 2 l4 4 l4 -4 c2 -3 -2 -5 -4 -2Z" fill="${k.trim}" ${st(.8)}/></svg>`;
// A tall leafy plant in a pot, for the floor by the door.
const floorPlant = (k) => `<svg viewBox="0 0 40 60"><ellipse cx="20" cy="57" rx="14" ry="2.4" fill="rgba(107,74,63,.16)"/><path d="M8 40 H32 L29 57 H11Z" fill="${k.trim}" ${st(1.8)}/><path d="M7 40 H33" ${st(2.2)}/>
    ${[[20, 40, 20, 4, 0], [20, 40, 8, 12, -30], [20, 40, 32, 10, 30], [20, 40, 12, 24, -14], [20, 40, 29, 22, 16]].map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 - 6} ${(y1 + y2) / 2} ${x2} ${y2} Q${(x1 + x2) / 2 + 6} ${(y1 + y2) / 2} ${x1} ${y1}Z" fill="#8fd16f" ${st(1.2)}/>`).join('')}</svg>`;
// A shelf of toys: a ball, a squeaky bone, a toy mouse and a feather wand.
const toyShelf = (k) => `<svg viewBox="0 0 130 30"><rect x="2" y="22" width="126" height="5" rx="2" fill="${k.roof}" ${st(1.6)}/>
    <circle cx="14" cy="14" r="8" fill="#ff8fa3" ${st(1.4)}/><path d="M7 11 Q14 16 21 11 M7 17 Q14 12 21 17" stroke="#fff" stroke-width="1.4" fill="none"/>
    <path d="M30 16 h18" stroke="#fffaf2" stroke-width="5" stroke-linecap="round"/><g fill="#fffaf2" ${st(1.2)}><circle cx="29" cy="13" r="3"/><circle cx="29" cy="19" r="3"/><circle cx="49" cy="13" r="3"/><circle cx="49" cy="19" r="3"/></g>
    <path d="M58 22 Q58 10 70 12 Q78 14 78 22Z" fill="#c9cdd3" ${st(1.2)}/><circle cx="62" cy="12" r="3" fill="#ffc9d9" ${st(1)}/><path d="M78 21 q8 -2 10 -10" stroke="${OUT}" stroke-width="1" fill="none"/>
    <path d="M98 22 L112 2" stroke="#c98a5a" stroke-width="2"/><path d="M112 2 q8 2 6 10 q-6 -2 -6 -10Z" fill="#8fc8f0" ${st(1)}/><path d="M112 2 q-2 8 4 12" stroke="#ffd36e" stroke-width="2" fill="none"/>
    <rect x="118" y="12" width="9" height="10" rx="2" fill="${k.trim}" ${st(1)}/></svg>`;
// A pile of food sacks by the door.
const sackPile = (k) => `<svg viewBox="0 0 50 44">${foodBag(2, 16, '#9fdc8a', '🦴')}${foodBag(26, 16, '#ffd36e', '🐟')}<g transform="translate(14 -2)">${foodBag(0, 0, '#8fc8f0', '🥕')}</g></svg>`;
// A heart wreath that says Home.
const homeWreath = (k) => `<svg viewBox="0 0 50 46"><path d="M25 3 V8" ${st(1)}/><path d="M25 42 C10 32 4 26 4 18 C4 10 10 7 16 8 C20 9 23 11 25 14 C27 11 30 9 34 8 C40 7 46 10 46 18 C46 26 40 32 25 42Z" fill="none" stroke="#8fd16f" stroke-width="5"/>
    ${[[8, 16], [14, 30], [36, 30], [42, 16], [25, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#ff8fb1" ${st(.8)}/>`).join('')}<rect x="13" y="20" width="24" height="9" rx="3" fill="#fffaf2" ${st(1)}/><text x="25" y="27" font-size="6.4" text-anchor="middle" fill="${OUT}" font-family="Cherry Bomb One, cursive">Home</text></svg>`;
// A perch stand with a little bird, for the floor.
const perchStand = (k) => `<svg viewBox="0 0 40 60"><ellipse cx="20" cy="58" rx="12" ry="2" fill="rgba(107,74,63,.16)"/><path d="M20 58 V14 M8 58 H32 M6 14 H34" stroke="${k.roof}" stroke-width="3" stroke-linecap="round"/><path d="M20 58 V14 M8 58 H32 M6 14 H34" ${st(.8)} fill="none"/>
    <path d="M10 14 q-2 -12 6 -12 q8 0 6 8 l-2 4Z" fill="#ffe27a" ${st(1.2)}/><path d="M22 8 l4 1 -4 2Z" fill="#ffa24a"/><circle cx="17" cy="6" r=".9" fill="${OUT}"/><path d="M8 10 l-5 3" stroke="#f2c24a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M28 14 v6 h4 v-6" fill="#c98a5a" ${st(.8)}/></svg>`;
// A round goldfish bowl.
const fishBowl = `<svg viewBox="0 0 40 34"><path d="M8 6 H32 Q40 18 32 30 H8 Q0 18 8 6Z" fill="#cfeefe" opacity=".85" ${st(1.6)}/><path d="M6 12 H34" stroke="#fff" stroke-width="1.4"/><path d="M16 20 q5 -5 10 0 q-5 5 -10 0Z M26 20 l4 -3 v6Z" fill="#ffa24a" ${st(.8)}/><path d="M8 28 q6 -6 12 -2 q6 -6 12 2" fill="#f3d3a8"/></svg>`;
// A round mirror ringed with little bulbs.
const vanityMirror = (k) => `<svg viewBox="0 0 50 54"><path d="M25 0 V6" ${st(1)}/><circle cx="25" cy="28" r="22" fill="${k.roof}" ${st(2)}/><circle cx="25" cy="28" r="16" fill="#e6f4fb" ${st(1.4)}/><path d="M16 22 l8 -8 M18 30 l12 -12" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
    ${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<circle cx="${25 + 19 * Math.cos(a)}" cy="${28 + 19 * Math.sin(a)}" r="2.2" fill="#fff6c4" ${st(.8)}/>`; }).join('')}</svg>`;
export const ROOM_LAYOUTS = {
  classic: (k) => pawTrail(k) + kennelRug(k, 'round') + at(5, 17, 21, shopWindow(k)) + at(67, 0, 8, hangingPlant(k)) + at(38, 27.5, 24, wallShelf(k)) + at(36, 33, 28, portraits(k)) + at(82, 68, 12, floorPlant(k), 4),
  // Pet supplies: a pegboard of leashes and collars, a shelf of pet food and bowls.
  supplies: (k) => pawTrail(k) + wallBand(BANDS.crates(k)) + kennelRug(k, 'runner') + at(33, 17, 34, toyShelf(k)) + at(82, 75, 13, sackPile(k), 4) + at(3, 20, 25, `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="88" rx="4" fill="#e9c99a" ${st(2.2)}/>
      ${Array.from({ length: 30 }, (_, i) => `<circle cx="${14 + (i % 6) * 14}" cy="${14 + Math.floor(i / 6) * 16}" r="1.4" fill="#b98a5a"/>`).join('')}
      ${[['#ff8fb1', 18], ['#8fc8f0', 44], ['#9fdc8a', 70]].map(([c, x]) => `<path d="M${x} 14 Q${x - 8} 40 ${x} 58 Q${x + 6} 66 ${x + 2} 74" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="14" r="2.4" fill="#fff" ${st(1)}/><path d="M${x - 2} 74 h8 v6 h-8Z" fill="#d8d4d0" ${st(1)}/>`).join('')}
      ${[[22, 84, '#ffd36e'], [50, 84, '#ff8fa3'], [78, 84, k.roof]].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="5" fill="none" stroke="${c}" stroke-width="3.4"/><circle cx="${x}" cy="${y + 5}" r="2.4" fill="#ffd36e" ${st(.8)}/>`).join('')}</svg>`)
    + at(32, 30, 36, `<svg viewBox="0 0 150 56"><rect x="2" y="44" width="146" height="7" rx="2" fill="${k.roof}" ${st(2)}/>
      ${foodBag(8, 17, '#ffd36e', '🐟')}${foodBag(30, 17, '#9fdc8a', '🦴')}${foodBag(52, 17, '#8fc8f0', '🥕')}
      <path d="M82 36 Q82 44 94 44 Q106 44 106 36Z" fill="#ff8fa3" ${st(1.6)}/><ellipse cx="94" cy="36" rx="12" ry="3" fill="#fff" ${st(1.2)}/>
      <path d="M112 38 Q112 44 122 44 Q132 44 132 38Z" fill="#8fc8f0" ${st(1.6)}/><ellipse cx="122" cy="38" rx="10" ry="2.6" fill="#c98a5a" ${st(1)}/>
      <path d="M134 44 L140 24 L146 44" fill="${k.trim}" ${st(1.4)}/><circle cx="140" cy="22" r="3" fill="#ff8fb1" ${st(1)}/></svg>`),
  // Rescue centre: an "Adopt me" chalkboard of pet photos, a garland of paw bunting and a toy basket.
  rescue: (k) => pawTrail(k) + wallBand(BANDS.paws(k)) + kennelRug(k, 'heart') + at(44, 30, 13, homeWreath(k)) + at(67, 0, 8, hangingPlant(k)) + at(3, 19, 25, `<svg viewBox="0 0 100 96"><rect x="4" y="4" width="92" height="88" rx="5" fill="#c98a5a" ${st(2.2)}/><rect x="10" y="10" width="80" height="76" rx="3" fill="#3f4a44"/>
      <text x="50" y="26" font-size="12" text-anchor="middle" fill="#fff" font-family="Cherry Bomb One, cursive">Adopt me!</text>
      ${[[28, 50, -6, '#ffd6e2'], [56, 46, 4, '#dff3e6'], [36, 74, 5, '#fff1c4'], [68, 72, -4, '#e6e0ff']].map(([x, y, r, c]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-11" y="-11" width="22" height="24" rx="1.4" fill="#fff"/><rect x="-8" y="-8" width="16" height="14" fill="${c}"/><path d="M-5 4 q5 -8 10 0Z" fill="#c98a5a"/><circle cx="-3" cy="-1" r="1.4" fill="${OUT}"/><circle cx="3" cy="-1" r="1.4" fill="${OUT}"/><circle cx="0" cy="-11" r="2" fill="#ff8fb1"/></g>`).join('')}
      <path d="M78 90 h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`)
    + at(30, 21, 42, `<svg viewBox="0 0 200 34"><path d="M2 4 Q100 26 198 4" stroke="${OUT}" stroke-width="1.6" fill="none"/>${Array.from({ length: 8 }, (_, i) => { const x = 18 + i * 23.5; const y = 4 + 22 * Math.sin(Math.PI * x / 200) * .9; return `<path d="M${x - 9} ${y} H${x + 9} V${y + 10} L${x} ${y + 16} L${x - 9} ${y + 10}Z" fill="${['#ffd6e2', '#fff1c4', '#dff3e6', '#e6e0ff'][i % 4]}" ${st(1.2)}/>${pawDecal(x, y + 8, 0, k.roof).replace('opacity=".35"', 'opacity=".9"').replace('scale(.55)', 'scale(.42)')}`; }).join('')}</svg>`)
    + at(83, 79, 12, `<svg viewBox="0 0 50 40"><path d="M4 16 H46 L42 38 H8Z" fill="#e3b77a" ${st(2)}/><path d="M6 22 H44 M7 28 H43 M8 34 H42 M14 16 L16 38 M25 16 V38 M36 16 L34 38" stroke="#c99566" stroke-width="1.2"/>
      <circle cx="16" cy="12" r="6" fill="#ff8fa3" ${st(1.4)}/><path d="M26 14 L30 2 L34 14Z" fill="#8fc8f0" ${st(1.4)}/><path d="M36 14 q4 -10 8 0" stroke="#ffd36e" stroke-width="3" fill="none"/></svg>`, 4),
  // Aquarium and aviary: a fish tank on a stand, a hanging birdcage and a hamster wheel.
  aquarium: (k) => pawTrail(k) + wallBand(BANDS.waves(k)) + floating([[64, 22, 2.4], [70, 14, 1.6], [126, 50, 2], [132, 40, 3], [20, 26, 1.8]]) + kennelRug(k, 'waves') + at(57, 26, 9, fishBowl) + at(83, 67, 11, perchStand(k), 4) + at(3, 30, 25, `<svg viewBox="0 0 100 84"><rect x="6" y="56" width="88" height="26" rx="3" fill="${k.roof}" ${st(2)}/><rect x="8" y="4" width="84" height="52" rx="4" fill="#bfe6f7" ${st(2.2)}/>
      <path d="M10 14 H90" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M12 54 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 18 0" fill="#f3d3a8"/>
      <path d="M22 54 q-4 -16 2 -28 M26 54 q4 -12 0 -22 M76 54 q-2 -14 4 -24" stroke="#6cbf5c" stroke-width="2.4" fill="none"/>
      <path d="M44 26 q8 -8 16 0 q-8 8 -16 0Z M60 26 l6 -5 v10Z" fill="#ffa24a" ${st(1.2)}/><circle cx="48" cy="25" r="1.2" fill="${OUT}"/>
      <path d="M62 40 q6 -6 12 0 q-6 6 -12 0Z M74 40 l5 -4 v8Z" fill="#ff8fb1" ${st(1.2)}/>${[[38, 18, 2], [36, 10, 1.4], [70, 14, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="1"/>`).join('')}</svg>`)
    + at(38, 14, 16, `<svg viewBox="0 0 60 80"><path d="M30 0 V12" ${st(1.4)}/><path d="M8 72 V36 Q8 12 30 12 Q52 12 52 36 V72Z" fill="#fffaf2" opacity=".6" ${st(2)}/>
      <path d="M15 72 V30 M22 72 V20 M30 72 V12 M38 72 V20 M45 72 V30" stroke="${k.trim}" stroke-width="1.6"/><rect x="4" y="70" width="52" height="7" rx="2" fill="${k.roof}" ${st(1.8)}/>
      <path d="M14 52 H46" ${st(1.6)}/><path d="M26 48 q4 -10 10 -4 q4 4 -2 8 h-6Z" fill="#8fc8f0" ${st(1.2)}/><path d="M36 46 l4 1 -4 1Z" fill="#ffd36e"/><circle cx="32" cy="44" r=".9" fill="${OUT}"/></svg>`)
    + at(56, 36, 14, `<svg viewBox="0 0 60 50"><rect x="2" y="40" width="56" height="7" rx="2" fill="${k.roof}" ${st(1.8)}/><rect x="6" y="10" width="48" height="30" rx="3" fill="#fffaf2" opacity=".55" ${st(1.8)}/>
      <path d="M12 10 V40 M18 10 V40 M24 10 V40 M30 10 V40 M36 10 V40 M42 10 V40 M48 10 V40" stroke="#b9b4b0" stroke-width=".8"/>
      <circle cx="40" cy="27" r="10" fill="none" stroke="${k.trim}" stroke-width="2.4"/><path d="M40 17 V37 M30 27 H50" stroke="${k.trim}" stroke-width="1"/><path d="M12 38 q3 -4 6 0 q3 -4 6 0" stroke="#e8c45a" stroke-width="2" fill="none"/></svg>`),
  // Grooming corner: a clawfoot tub full of bubbles, a towel rack and a shelf of shampoos and brushes.
  grooming: (k) => pawTrail(k) + wallBand(BANDS.tiles(k)) + floating([[26, 30, 2.6], [36, 22, 1.8], [76, 18, 2.2], [140, 46, 2], [150, 36, 3]]) + kennelRug(k, 'bathmat') + at(7, 15, 15, vanityMirror(k)) + at(3, 42, 24, `<svg viewBox="0 0 100 70"><path d="M14 58 L10 68 M86 58 L90 68" ${st(2.6)}/><path d="M6 30 H94 Q94 60 66 60 H34 Q6 60 6 30Z" fill="#fffaf2" ${st(2.4)}/>
      <path d="M4 30 H96" stroke="${k.roof}" stroke-width="5" stroke-linecap="round"/><path d="M84 30 V12 Q84 6 78 6 H72" ${st(2)} fill="none"/><path d="M70 6 h4 v4 h-4Z" fill="#d8d4d0" ${st(1)}/>
      ${[[24, 26, 9], [38, 22, 11], [54, 24, 10], [68, 27, 8], [16, 30, 6], [46, 14, 5], [62, 12, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${st(1.4)}/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .25}" fill="#cfeefe"/>`).join('')}
      <path d="M34 44 Q50 50 66 44" stroke="${k.trim}" stroke-width="2.4" fill="none"/></svg>`)
    + at(34, 30, 32, `<svg viewBox="0 0 130 50"><rect x="2" y="38" width="126" height="7" rx="2" fill="${k.roof}" ${st(2)}/>
      ${[[12, '#ff8fb1'], [28, '#8fc8f0'], [44, '#9fdc8a']].map(([x, c]) => `<rect x="${x - 6}" y="18" width="12" height="20" rx="4" fill="${c}" ${st(1.6)}/><rect x="${x - 3}" y="12" width="6" height="6" rx="1" fill="#fff" ${st(1.2)}/><circle cx="${x}" cy="28" r="2.4" fill="#fff"/>`).join('')}
      <rect x="58" y="24" width="24" height="8" rx="3" fill="#c98a5a" ${st(1.4)}/><path d="M60 24 V16 M64 24 V16 M68 24 V16 M72 24 V16 M76 24 V16 M80 24 V16" stroke="${OUT}" stroke-width="1.2"/>
      <path d="M92 38 V8 H124 V38" fill="none" ${st(1.6)}/><path d="M96 8 H120 V30 Q108 36 96 30Z" fill="${k.trim}" ${st(1.6)}/><path d="M96 14 H120 M96 20 H120" stroke="#fff" stroke-width="1.6"/></svg>`)
    + at(83, 80, 12, `<svg viewBox="0 0 50 40"><ellipse cx="25" cy="36" rx="22" ry="3" fill="rgba(107,74,63,.16)"/><rect x="6" y="18" width="38" height="16" rx="5" fill="#fffaf2" ${st(2)}/><path d="M6 24 H44" stroke="${k.roof}" stroke-width="3"/><rect x="10" y="10" width="30" height="8" rx="3" fill="${k.trim}" ${st(1.6)}/></svg>`, 4),
};

// A paw print, for teasers and the arrow.
export const PAW = `<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.5" rx="5" ry="4.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.6"/><circle cx="5.6" cy="10" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="9.6" cy="6" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="14.4" cy="6" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="18.4" cy="10" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/></svg>`;

// The paw-print rug (apartment decor, a Pet Gallery sticker prize).
export const PAW_RUG = `<svg viewBox="0 0 120 40"><ellipse cx="60" cy="21" rx="57" ry="18" fill="rgba(107,74,63,.14)"/><ellipse cx="60" cy="19" rx="57" ry="18" fill="#ffe3ee" ${st(2.4)}/><ellipse cx="60" cy="19" rx="49" ry="13.5" fill="none" stroke="#ff9fbd" stroke-width="2" stroke-dasharray="4 4"/>
  ${[[34, 21, -14], [60, 17, 0], [86, 21, 14]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1 .62)"><ellipse cx="0" cy="5" rx="7" ry="6" fill="#c98a5a" ${st(1.4)}/>${[[-8, -3], [-3, -9], [3, -9], [8, -3]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="#c98a5a" ${st(1.2)}/>`).join('')}</g>`).join('')}</svg>`;

// ---------- rare arrivals ----------
// Pets found nowhere else in the game. They turn up at the Pet Shop door only now and then.
export const RARES = [
  { id: 'rare-hedgehog', name: 'Hedgehog', art: 'hedgehog', base: '#c9a27a', light: '#fff1e0', blurb: 'Rolls into a ball when surprised. Unrolls for apple slices.' },
  { id: 'rare-fox', name: 'Fox kit', art: 'fox', base: '#f2924a', light: '#fff8ef', blurb: 'Tiptoes everywhere. Steals one sock a day, never a pair.' },
  { id: 'rare-duckling', name: 'Duckling', art: 'duck', base: '#ffe27a', light: '#fff6c4', blurb: 'Follows whoever it saw first. Today, that was the mop.' },
  { id: 'rare-tortoise', name: 'Tortoise', art: 'tortoise', base: '#9fcf7a', light: '#e8d3a8', blurb: 'In no hurry at all. Arrived three days ago, finished arriving today.' },
  { id: 'rare-guinea', name: 'Guinea pig', art: 'guinea', base: '#f6c98e', light: '#ffffff', blurb: 'Wheeks loudly at the sound of a lettuce bag.' },
  { id: 'rare-lamb', name: 'Little lamb', art: 'lamb', base: '#fffaf2', light: '#3d3537', blurb: 'Bounces on all four legs at once when happy. Which is always.' },
];

// ---------- the chibi body ----------
// The same proportions as the cats and dogs: a big round head, sparkly eyes, a small body and tiny paws.
let cuid = 0;
const LINE = '#5a3d33';
const ln = (w = 2) => `stroke="${LINE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
function chibi(o, mood = 'happy') {
  const id = `psc${++cuid}`;
  const hx = o.hrx || 30; const hy = o.hry || 25;
  const iris = o.iris || '#6b4430';
  const eye = (x) => `<ellipse cx="${x}" cy="39" rx="7" ry="8.2" fill="#24191a"/><ellipse cx="${x}" cy="40.6" rx="5.6" ry="6.2" fill="url(#${id}i)"/><ellipse cx="${x}" cy="39.6" rx="3" ry="3.8" fill="#24191a"/>
    <ellipse cx="${x + 2.4}" cy="35.6" rx="2.8" ry="2.6" fill="#fff"/><circle cx="${x - 2.6}" cy="43" r="1.3" fill="#fff"/><circle cx="${x + 3.4}" cy="42.4" r=".7" fill="#fff" opacity=".9"/>`;
  const eyes = mood === 'sleepy' || mood === 'sleep'
    ? `<path d="M22 40 Q28 44 34 40 M46 40 Q52 44 58 40" stroke="${o.line || LINE}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : `<defs><radialGradient id="${id}i" cx="50%" cy="80%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${iris}"/><stop offset="1" stop-color="#24191a"/></radialGradient></defs>${eye(28)}${eye(52)}`;
  const nose = o.nose ?? `<path d="M38.4 46 Q40 45.4 41.6 46 L40 47.6Z" fill="#ff8fab"/>`;
  const mouth = o.mouth ?? `<path d="M36.6 48.6 Q38.3 51 40 48.8 Q41.7 51 43.4 48.6" stroke="${o.line || LINE}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  const blush = `<ellipse cx="18.5" cy="48" rx="5" ry="3" fill="#ff8fb5" opacity=".5"/><ellipse cx="61.5" cy="48" rx="5" ry="3" fill="#ff8fb5" opacity=".5"/>
    <path d="M16 47.6 l1.4 -1.4 M19 47.6 l1.4 -1.4 M60 47.6 l1.4 -1.4 M63 47.6 l1.4 -1.4" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".8"/>`;
  const pawC = o.paw || o.body || o.base;
  const paws = o.feet ?? `<ellipse cx="33.5" cy="79.5" rx="5" ry="3.6" fill="${pawC}" ${ln(1.7)}/><ellipse cx="46.5" cy="79.5" rx="5" ry="3.6" fill="${pawC}" ${ln(1.7)}/>
    <path d="M32 80 V78.4 M35 80 V78.4 M45 80 V78.4 M48 80 V78.4" stroke="#c9b2a6" stroke-width="1" stroke-linecap="round"/>`;
  const body = o.bodySVG ?? `<defs><clipPath id="${id}b"><ellipse cx="40" cy="68" rx="14" ry="12.5"/></clipPath></defs>
    <ellipse cx="40" cy="68" rx="14" ry="12.5" fill="${o.body || o.base}"/><g clip-path="url(#${id}b)">${o.bodyMarks || ''}<ellipse cx="40" cy="72" rx="7" ry="7.5" fill="${o.belly || o.light}"/></g><ellipse cx="40" cy="68" rx="14" ry="12.5" fill="none" ${ln(2)}/>`;
  const head = `<defs><clipPath id="${id}h"><ellipse cx="40" cy="36" rx="${hx}" ry="${hy}"/></clipPath></defs><ellipse cx="40" cy="36" rx="${hx}" ry="${hy}" fill="${o.base}"/>
    <g clip-path="url(#${id}h)">${o.headMarks || ''}${o.muzzle ?? `<ellipse cx="36.4" cy="48.6" rx="4.6" ry="3.6" fill="${o.light}"/><ellipse cx="43.6" cy="48.6" rx="4.6" ry="3.6" fill="${o.light}"/>`}</g><ellipse cx="40" cy="36" rx="${hx}" ry="${hy}" fill="none" ${ln(2.2)}/>`;
  return `<svg viewBox="0 0 80 86"><ellipse cx="40" cy="82.5" rx="${o.shadow || 18}" ry="3" fill="rgba(90,61,51,.16)"/>${o.back || ''}${o.tail || ''}${body}${paws}${o.ears || ''}${head}${o.front || ''}${eyes}${nose}${mouth}${blush}${o.top || ''}</svg>`;
}

// ---------- bunnies, hamsters, birds ----------
export function rabbitSVG(p, { mood = 'happy' } = {}) {
  const ears = p.lop
    ? `<path d="M14 22 Q0 26 4 48 Q8 56 16 50 Q16 34 24 24Z" fill="${p.base}" ${ln(2)}/><path d="M66 22 Q80 26 76 48 Q72 56 64 50 Q64 34 56 24Z" fill="${p.base}" ${ln(2)}/>
       <path d="M12 30 Q7 38 9 46" stroke="${p.ear}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M68 30 Q73 38 71 46" stroke="${p.ear}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    : `<path d="M25 16 Q17 0 25 2 Q34 3 35 14Z" fill="${p.base}" ${ln(2)}/><path d="M55 16 Q63 0 55 2 Q46 3 45 14Z" fill="${p.base}" ${ln(2)}/>
       <path d="M27 14 Q24 7 27 6" stroke="${p.ear}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M53 14 Q56 7 53 6" stroke="${p.ear}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const marks = p.dutch ? `<path d="M30 12 Q40 8 50 12 L46 30 Q52 48 72 52 V70 H8 V52 Q28 48 34 30Z" fill="${p.light}"/>` : '';
  return chibi({ base: p.base, light: p.light, body: p.dutch ? p.base : p.base, belly: p.light, paw: p.light, iris: '#a0607a', ears, headMarks: marks,
    tail: `<circle cx="57" cy="72" r="6.5" fill="${p.light}" ${ln(1.8)}/>`, line: p.dutch ? '#f6ece2' : LINE }, mood);
}
export function hamsterSVG(p, { mood = 'happy' } = {}) {
  const earC = p.patch ? '#3d3537' : p.base;
  const ears = `<circle cx="16" cy="16" r="7" fill="${earC}" ${ln(2)}/><circle cx="64" cy="16" r="7" fill="${earC}" ${ln(2)}/><circle cx="16" cy="16" r="3.4" fill="#ffbfd2"/><circle cx="64" cy="16" r="3.4" fill="#ffbfd2"/>`;
  const marks = (p.patch ? `<ellipse cx="27" cy="38" rx="9" ry="10" fill="#3d3537" transform="rotate(20 27 38)"/><ellipse cx="53" cy="38" rx="9" ry="10" fill="#3d3537" transform="rotate(-20 53 38)"/>` : '')
    + `<ellipse cx="40" cy="56" rx="24" ry="12" fill="${p.light}"/>`;
  return chibi({ base: p.patch ? '#ffffff' : p.base, light: p.light, body: p.patch ? '#ffffff' : p.base, paw: '#ffd6e0', iris: '#6b4430', ears, headMarks: marks, hrx: 31, hry: 26, muzzle: '',
    front: `<ellipse cx="17" cy="50" rx="7" ry="6" fill="${p.light}" opacity=".9"/><ellipse cx="63" cy="50" rx="7" ry="6" fill="${p.light}" opacity=".9"/>` }, mood);
}
export function birdSVG(p, { mood = 'happy' } = {}) {
  const crest = p.crest ? `<path d="M38 13 Q30 -4 42 0 Q38 6 46 4 Q40 10 44 14Z" fill="#ffe58a" ${ln(1.6)}/>` : `<path d="M38 12 Q40 4 44 8 Q42 10 42 13Z" fill="${p.base}" ${ln(1.4)}/>`;
  const cheeks = p.crest ? `<circle cx="19" cy="46" r="6" fill="#ffab8a"/><circle cx="61" cy="46" r="6" fill="#ffab8a"/>` : '';
  const marks = `<path d="M10 20 Q40 4 70 20 V8 H10Z" fill="${p.light}" opacity="${p.crest ? 0 : .9}"/><ellipse cx="40" cy="54" rx="16" ry="9" fill="${p.light}" opacity=".9"/>${cheeks}`;
  return chibi({ base: p.base, light: p.light, body: p.base, belly: p.light, iris: '#3a2a22', headMarks: marks, muzzle: '', ears: crest,
    nose: `<path d="M35.5 45 Q40 42.5 44.5 45 Q42 50 40 50.5 Q38 50 35.5 45Z" fill="${p.beak}" ${ln(1.4)}/>`, mouth: '',
    back: `<path d="M27 66 Q14 70 18 80 Q26 76 30 70Z M53 66 Q66 70 62 80 Q54 76 50 70Z" fill="${p.wing}" ${ln(1.6)}/>`,
    tail: `<path d="M48 76 L60 84 L52 84Z" fill="${p.wing}" ${ln(1.4)}/>`,
    feet: `<path d="M34 80 l-3 3 M34 80 v3.4 M34 80 l3 3 M46 80 l-3 3 M46 80 v3.4 M46 80 l3 3" stroke="#e8a98a" stroke-width="2" stroke-linecap="round"/>` }, mood);
}

// ---------- rare arrivals (drawn in the same chibi style) ----------
export function rareSVG(p, { mood = 'happy' } = {}) {
  if (p.art === 'hedgehog') {
    // Soft, scalloped quills: a fluffy brown crown, not pointy.
    const quill = (r, n, c, w) => Array.from({ length: n }, (_, k) => { const a = Math.PI * (0.95 + (k * 1.1) / (n - 1)); return `<circle cx="${(40 + Math.cos(a) * r * 1.15).toFixed(1)}" cy="${(38 + Math.sin(a) * r).toFixed(1)}" r="${w}" fill="${c}" ${ln(1.6)}/>`; }).join('');
    const spikes = quill(29, 11, '#a87e58', 7.5) + quill(25, 9, '#c49a70', 6);
    return chibi({ base: '#f6e2c8', light: '#fff6ea', body: '#b8906a', belly: '#f6e2c8', paw: '#f6e2c8', iris: '#5a3d33', back: spikes,
      headMarks: `<path d="M8 30 Q20 10 40 8 Q60 10 72 30 Q60 20 52 24 Q46 14 40 22 Q34 14 28 24 Q20 20 8 30Z" fill="#b8906a"/>`,
      ears: `<circle cx="17" cy="22" r="6" fill="#f6e2c8" ${ln(1.8)}/><circle cx="63" cy="22" r="6" fill="#f6e2c8" ${ln(1.8)}/><circle cx="17" cy="22" r="3" fill="#ffbfd2"/><circle cx="63" cy="22" r="3" fill="#ffbfd2"/>`,
      nose: `<ellipse cx="40" cy="46.6" rx="3.2" ry="2.4" fill="#2a1f1c"/><ellipse cx="39.2" cy="45.9" rx="1" ry=".6" fill="#fff" opacity=".7"/>`, shadow: 22 }, mood);
  }
  if (p.art === 'fox') {
    return chibi({ base: '#f5a05a', light: '#fff8ef', body: '#f5a05a', belly: '#fff8ef', paw: '#6b4a3f', iris: '#c9782a',
      ears: `<path d="M12 30 L10 0 L36 14Z" fill="#f5a05a" ${ln(2)}/><path d="M68 30 L70 0 L44 14Z" fill="#f5a05a" ${ln(2)}/><path d="M13 9 L11 1 L19 5Z M67 9 L69 1 L61 5Z" fill="#5a3d33"/><path d="M15 24 L14 8 L29 15Z M65 24 L66 8 L51 15Z" fill="#fff1e6"/>`,
      headMarks: `<path d="M6 40 Q22 34 40 50 Q58 34 74 40 V66 H6Z" fill="#fff8ef"/>`, muzzle: '',
      nose: `<ellipse cx="40" cy="46.6" rx="3" ry="2.2" fill="#2a1f1c"/><ellipse cx="39.2" cy="45.9" rx=".9" ry=".5" fill="#fff" opacity=".7"/>`,
      tail: `<path d="M50 74 Q76 80 74 56 Q72 44 64 50 Q66 64 52 64Z" fill="#f5a05a" ${ln(2)}/><path d="M66 50 Q72 44 74 56 Q72 60 68 58 Q68 52 66 50Z" fill="#fff8ef" ${ln(1.4)}/>` }, mood);
  }
  if (p.art === 'duck') {
    return chibi({ base: '#ffe27a', light: '#fff6c4', body: '#ffe27a', belly: '#fff6c4', iris: '#5a3d33', muzzle: '',
      ears: `<path d="M36 13 Q34 2 42 2 Q40 6 46 6 Q42 9 44 13Z" fill="#ffe27a" ${ln(1.6)}/>`,
      nose: `<path d="M32 45.5 Q40 41.5 48 45.5 Q46 51.5 40 52 Q34 51.5 32 45.5Z" fill="#ffa24a" ${ln(1.6)}/><path d="M34 47 Q40 49 46 47" stroke="#e0782a" stroke-width="1.2" fill="none"/>`, mouth: '',
      back: `<ellipse cx="25" cy="68" rx="6" ry="8" fill="#ffd35a" ${ln(1.6)} transform="rotate(30 25 68)"/><ellipse cx="55" cy="68" rx="6" ry="8" fill="#ffd35a" ${ln(1.6)} transform="rotate(-30 55 68)"/>`,
      feet: `<path d="M28 82 L33 77 L38 82Z M42 82 L47 77 L52 82Z" fill="#ffa24a" ${ln(1.4)}/>` }, mood);
  }
  if (p.art === 'tortoise') {
    const shell = `<path d="M14 78 Q12 52 40 50 Q68 52 66 78Z" fill="#d9a46a" ${ln(2.2)}/><path d="M14 78 H66" stroke="${LINE}" stroke-width="2"/>
      <path d="M33 56 L40 53 L47 56 L46 64 H34Z" fill="#c98a4a" ${ln(1.4)}/><path d="M22 66 L33 64 L34 74 L21 76Z M58 66 L47 64 L46 74 L59 76Z" fill="#c98a4a" ${ln(1.4)}/>
      <path d="M16 78 Q40 82 64 78" stroke="#f3d3a8" stroke-width="3" fill="none"/>`;
    return chibi({ base: '#b5e39a', light: '#e9f7d8', iris: '#5a3d33', bodySVG: shell, shadow: 26,
      feet: `<ellipse cx="22" cy="80" rx="6" ry="3.6" fill="#b5e39a" ${ln(1.6)}/><ellipse cx="58" cy="80" rx="6" ry="3.6" fill="#b5e39a" ${ln(1.6)}/>`,
      headMarks: `<circle cx="30" cy="18" r="3" fill="#9fd07f"/><circle cx="50" cy="16" r="2.4" fill="#9fd07f"/><circle cx="58" cy="24" r="2" fill="#9fd07f"/>`, muzzle: '',
      nose: `<path d="M38 46 h0.1 M42 46 h0.1" stroke="#5a3d33" stroke-width="1.6" stroke-linecap="round"/>`,
      top: `<path d="M30 10 Q40 2 50 10" stroke="#ffd6e2" stroke-width="0" fill="none"/>` }, mood);
  }
  if (p.art === 'guinea') {
    return chibi({ base: '#fffaf4', light: '#ffffff', body: '#f6c98e', belly: '#fffaf4', paw: '#ffd6e0', iris: '#5a3d33', hrx: 31, hry: 26,
      headMarks: `<path d="M8 20 Q24 6 36 16 Q34 34 22 44 Q10 44 8 34Z" fill="#8a5a3a"/><path d="M72 18 Q56 6 44 16 Q46 34 58 44 Q70 44 72 34Z" fill="#f6b96e"/><path d="M36 10 Q40 22 40 30 Q40 22 44 10Z" fill="#fffaf4"/>`,
      ears: `<path d="M14 18 Q6 10 12 6 Q20 6 22 14Z" fill="#f2a9b8" ${ln(1.8)}/><path d="M66 18 Q74 10 68 6 Q60 6 58 14Z" fill="#f2a9b8" ${ln(1.8)}/>`,
      bodyMarks: `<ellipse cx="30" cy="62" rx="9" ry="8" fill="#8a5a3a"/>`, shadow: 22 }, mood);
  }
  // little lamb
  const puffs = (pts, c) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${ln(1.6)}/>`).join('');
  return chibi({ base: '#f8ebdc', light: '#fffaf2', paw: '#8a7a76', iris: '#7a5a4a', muzzle: `<ellipse cx="40" cy="49" rx="9" ry="6" fill="#fffaf2"/>`,
    bodySVG: `${puffs([[29, 64, 8], [40, 60, 9], [51, 64, 8], [33, 73, 8], [47, 73, 8]], '#ffffff')}<ellipse cx="40" cy="68" rx="12" ry="9" fill="#ffffff"/>`,
    ears: `<ellipse cx="9" cy="34" rx="10" ry="5" fill="#f8ebdc" ${ln(1.8)} transform="rotate(18 9 34)"/><ellipse cx="71" cy="34" rx="10" ry="5" fill="#f8ebdc" ${ln(1.8)} transform="rotate(-18 71 34)"/><ellipse cx="10" cy="34" rx="6" ry="2.4" fill="#ffbfd2" transform="rotate(18 10 34)"/><ellipse cx="70" cy="34" rx="6" ry="2.4" fill="#ffbfd2" transform="rotate(-18 70 34)"/>`,
    top: puffs([[28, 15, 7], [36, 11, 8], [45, 11, 8], [53, 15, 7], [40, 16, 6]], '#ffffff'),
    feet: `<rect x="29" y="76" width="7" height="7" rx="2.4" fill="#8a7a76" ${ln(1.4)}/><rect x="44" y="76" width="7" height="7" rx="2.4" fill="#8a7a76" ${ln(1.4)}/>` }, mood);
}

// ---------- thank-you rewards for rare adoptions ----------
// The first time each rare arrival finds a home, its new family sends a gift for your apartment.
export const RARE_REWARDS = {
  'rare-hedgehog': { kind: 'furniture', id: 'ps-hedgehog-hut', name: 'Hedgehog hideaway' },
  'rare-fox': { kind: 'wall', id: 'ps-foxfern', name: 'Fox and fern wallpaper' },
  'rare-duckling': { kind: 'floor', id: 'ps-duckpond', name: 'Duck pond tiles' },
  'rare-tortoise': { kind: 'furniture', id: 'ps-shell-lamp', name: 'Shell night-light' },
  'rare-guinea': { kind: 'wall', id: 'ps-clover', name: 'Carrot and clover wallpaper' },
  'rare-lamb': { kind: 'furniture', id: 'ps-lamb-rocker', name: 'Rocking lamb' },
};
export const REWARD_FURNITURE = [
  { id: 'ps-hedgehog-hut', name: 'Hedgehog hideaway', kind: 'floor', w: 14 },
  { id: 'ps-shell-lamp', name: 'Shell night-light', kind: 'floor', w: 10 },
  { id: 'ps-lamb-rocker', name: 'Rocking lamb', kind: 'floor', w: 14 },
];
export const REWARD_ART = {
  'ps-hedgehog-hut': () => `<svg viewBox="0 0 80 70"><ellipse cx="40" cy="66" rx="32" ry="3.4" fill="rgba(107,74,63,.16)"/>
    <path d="M12 64 V40 H68 V64Z" fill="#fff6ea" ${st(2.4)}/><path d="M30 64 V50 Q40 40 50 50 V64Z" fill="#8a5a3a" ${st(2)}/><ellipse cx="40" cy="64" rx="9" ry="2" fill="#6b4a3f" opacity=".3"/>
    <path d="M4 42 Q6 10 40 8 Q74 10 76 42 Q40 50 4 42Z" fill="#ff8fa3" ${st(2.6)}/>${[[22, 26, 5], [42, 18, 4], [58, 30, 5], [32, 36, 3], [64, 22, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}
    <circle cx="22" cy="52" r="5" fill="#cfeefe" ${st(1.8)}/><circle cx="58" cy="52" r="5" fill="#cfeefe" ${st(1.8)}/><path d="M56 64 q6 -10 12 0" fill="#8fd16f" ${st(1.4)}/></svg>`,
  'ps-shell-lamp': () => `<svg viewBox="0 0 50 70"><ellipse cx="25" cy="67" rx="18" ry="2.6" fill="rgba(107,74,63,.16)"/><ellipse cx="25" cy="38" rx="22" ry="18" fill="#fff3a6" opacity=".45"/>
    <path d="M6 64 Q4 34 25 30 Q46 34 44 64Z" fill="#ffe2a8" ${st(2.2)}/><path d="M18 36 L25 33 L32 36 L31 46 H19Z M10 50 L19 47 L19 58 L9 60Z M40 50 L31 47 L31 58 L41 60Z" fill="#f4c97a" ${st(1.4)}/>
    <path d="M6 64 H44" ${st(2)}/><circle cx="42" cy="40" r="7" fill="#b5e39a" ${st(1.8)}/><circle cx="40" cy="39" r="1.3" fill="#3d3537"/><circle cx="45" cy="39" r="1.3" fill="#3d3537"/><path d="M41 43 q1.5 1 3 0" stroke="#3d3537" stroke-width="1" fill="none"/></svg>`,
  'ps-lamb-rocker': () => `<svg viewBox="0 0 80 70"><ellipse cx="40" cy="67" rx="32" ry="2.6" fill="rgba(107,74,63,.16)"/>
    <path d="M6 56 Q40 72 74 56" stroke="${OUT}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M6 56 Q40 72 74 56" stroke="#ffb3c7" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M24 46 L20 60 M34 48 L32 62 M48 48 L50 62 M58 46 L62 60" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/><path d="M24 46 L20 60 M34 48 L32 62 M48 48 L50 62 M58 46 L62 60" stroke="#c98a5a" stroke-width="2.6" stroke-linecap="round"/>
    ${[[24, 38, 9], [34, 33, 10], [46, 33, 10], [56, 38, 9], [40, 42, 10], [28, 44, 7], [52, 44, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${st(2)}/>`).join('')}
    <ellipse cx="40" cy="39" rx="17" ry="8" fill="#fff"/><path d="M52 36 Q56 42 60 36" stroke="#ff8fb1" stroke-width="2.4" fill="none"/>
    <ellipse cx="62" cy="22" rx="11" ry="10" fill="#f8ebdc" ${st(2)}/><ellipse cx="51" cy="20" rx="6" ry="3" fill="#f8ebdc" ${st(1.6)} transform="rotate(20 51 20)"/><ellipse cx="73" cy="20" rx="6" ry="3" fill="#f8ebdc" ${st(1.6)} transform="rotate(-20 73 20)"/>
    ${[[56, 13, 4], [62, 11, 4.4], [68, 13, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${st(1.4)}/>`).join('')}
    <circle cx="58" cy="23" r="1.8" fill="#24191a"/><circle cx="66" cy="23" r="1.8" fill="#24191a"/><circle cx="58.6" cy="22.4" r=".6" fill="#fff"/><circle cx="66.6" cy="22.4" r=".6" fill="#fff"/>
    <path d="M60 27 Q62 29 64 27" stroke="${OUT}" stroke-width="1.2" fill="none"/><ellipse cx="55" cy="27" rx="2.4" ry="1.4" fill="#ff8fb5" opacity=".55"/><ellipse cx="69" cy="27" rx="2.4" ry="1.4" fill="#ff8fb5" opacity=".55"/>
    <circle cx="16" cy="34" r="5" fill="#fff" ${st(1.6)}/></svg>`,
};

// The checkout counter: a register, a jar of bone biscuits, a bell and a "Checkout" sign.
export function deskSVG(k) {
  return `<svg viewBox="0 0 120 80"><rect x="3" y="30" width="114" height="48" rx="6" fill="${k.body}" ${st(2.4)}/><rect x="0" y="24" width="120" height="10" rx="4" fill="${k.roof}" ${st(2.2)}/>
    <rect x="12" y="42" width="54" height="14" rx="4" fill="#fffaf2" ${st(1.6)}/><text x="39" y="52.4" font-size="9" text-anchor="middle" fill="${OUT}" font-family="Cherry Bomb One, cursive">Checkout</text>
    <path d="M70 24 L74 6 H104 L108 24Z" fill="#ffd6e2" ${st(2)}/><rect x="78" y="10" width="22" height="8" rx="2" fill="#dff3e6" ${st(1.2)}/><text x="89" y="16.4" font-size="6.4" text-anchor="middle" fill="${OUT}">♥ $</text>
    <rect x="96" y="0" width="10" height="8" rx="2" fill="#fff" ${st(1.2)}/>
    <rect x="34" y="8" width="20" height="16" rx="5" fill="#fff" opacity=".7" ${st(1.6)}/><rect x="36" y="4" width="16" height="5" rx="2" fill="${k.trim}" ${st(1.2)}/>
    ${[[40, 16], [47, 14], [44, 20]].map(([x, y]) => `<path d="M${x - 3} ${y} h6" stroke="#e8c79a" stroke-width="3" stroke-linecap="round"/>`).join('')}
    <path d="M14 24 q6 -10 12 0Z" fill="#ffd36e" ${st(1.4)}/><circle cx="20" cy="13.6" r="1.8" fill="#ffd36e" ${st(1)}/></svg>`;
}

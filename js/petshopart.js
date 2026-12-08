// Pet Shop art: bunnies, hamsters and little birds (the rarer rescues), and the kennels for each
// shop theme. Original art in the game's own outlined, pastel plush style.
const OUT = '#6b4a3f';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (rx = 20) => `<ellipse cx="40" cy="82.5" rx="${rx}" ry="3" fill="rgba(90,61,51,.16)"/>`;
const blush = (y = 50) => `<ellipse cx="25" cy="${y}" rx="4" ry="2.4" fill="#ff8fb1" opacity=".55"/><ellipse cx="55" cy="${y}" rx="4" ry="2.4" fill="#ff8fb1" opacity=".55"/>`;
const eyes = (y, mood, dx = 10) => (mood === 'sleep' || mood === 'sleepy'
  ? `<path d="M${40 - dx - 4} ${y} q4 3 8 0 M${40 + dx - 4} ${y} q4 3 8 0" stroke="${OUT}" stroke-width="2" fill="none"/>`
  : `<circle cx="${40 - dx}" cy="${y}" r="3.6" fill="#2a1f1c"/><circle cx="${40 + dx}" cy="${y}" r="3.6" fill="#2a1f1c"/><circle cx="${41.3 - dx}" cy="${y - 1.4}" r="1.3" fill="#fff"/><circle cx="${41.3 + dx}" cy="${y - 1.4}" r="1.3" fill="#fff"/>`);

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

export function rabbitSVG(p, { mood = 'happy' } = {}) {
  const ears = p.lop
    ? `<path d="M22 30 Q8 34 10 56 Q14 60 20 54 Q20 40 28 34Z" fill="${p.base}" ${st(1.8)}/><path d="M58 30 Q72 34 70 56 Q66 60 60 54 Q60 40 52 34Z" fill="${p.base}" ${st(1.8)}/>
       <path d="M20 37 Q13 42 14 52" stroke="${p.ear}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M60 37 Q67 42 66 52" stroke="${p.ear}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<path d="M30 28 Q22 2 30 2 Q38 4 37 27Z" fill="${p.base}" ${st(1.8)}/><path d="M50 28 Q58 2 50 2 Q42 4 43 27Z" fill="${p.base}" ${st(1.8)}/>
       <path d="M31 24 Q27 8 31 7" stroke="${p.ear}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M49 24 Q53 8 49 7" stroke="${p.ear}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  const dutch = p.dutch ? `<path d="M27 46 Q40 30 53 46 Q52 60 40 60 Q28 60 27 46Z" fill="${p.light}"/>` : '';
  return `<svg viewBox="0 0 80 86">${shadow(22)}
    <circle cx="62" cy="70" r="6" fill="${p.light}" ${st(1.6)}/>
    <ellipse cx="40" cy="68" rx="20" ry="14" fill="${p.base}" ${st(2)}/><ellipse cx="40" cy="71" rx="11" ry="8" fill="${p.light}"/>
    <ellipse cx="28" cy="79" rx="7" ry="4" fill="${p.light}" ${st(1.6)}/><ellipse cx="52" cy="79" rx="7" ry="4" fill="${p.light}" ${st(1.6)}/>
    ${ears}<ellipse cx="40" cy="44" rx="21" ry="17" fill="${p.base}" ${st(2)}/>${dutch}
    ${eyes(43, mood, 9)}<path d="M38 49 L42 49 L40 51.4Z" fill="#ff8fb1" ${st(1)}/><path d="M36 53 Q40 56 40 52 Q40 56 44 53" stroke="${OUT}" stroke-width="1.5" fill="none"/>${blush(51)}</svg>`;
}

export function hamsterSVG(p, { mood = 'happy' } = {}) {
  const patch = p.patch ? `<ellipse cx="30" cy="46" rx="7" ry="6" fill="#3d3537"/><ellipse cx="50" cy="46" rx="7" ry="6" fill="#3d3537"/>` : '';
  const body = p.patch ? '#ffffff' : p.base;
  const eyeCol = p.patch ? '#fff' : '#2a1f1c';
  const e = mood === 'sleep' || mood === 'sleepy' ? eyes(46, 'sleep', 10)
    : `<circle cx="30" cy="46" r="3.4" fill="#2a1f1c"/><circle cx="50" cy="46" r="3.4" fill="#2a1f1c"/><circle cx="31.2" cy="44.8" r="1.2" fill="${eyeCol}"/><circle cx="51.2" cy="44.8" r="1.2" fill="${eyeCol}"/>`;
  return `<svg viewBox="0 0 80 86">${shadow(24)}
    <circle cx="22" cy="30" r="7" fill="${p.patch ? '#3d3537' : p.base}" ${st(1.8)}/><circle cx="58" cy="30" r="7" fill="${p.patch ? '#3d3537' : p.base}" ${st(1.8)}/>
    <circle cx="22" cy="30" r="3.4" fill="#ffc9d9"/><circle cx="58" cy="30" r="3.4" fill="#ffc9d9"/>
    <path d="M14 62 Q12 30 40 28 Q68 30 66 62 Q66 81 40 81 Q14 81 14 62Z" fill="${body}" ${st(2)}/>
    <path d="M24 60 Q40 48 56 60 Q56 78 40 78 Q24 78 24 60Z" fill="${p.light}"/>${patch}
    <ellipse cx="33" cy="64" rx="4" ry="3" fill="${body}" ${st(1.4)}/><ellipse cx="47" cy="64" rx="4" ry="3" fill="${body}" ${st(1.4)}/>
    <ellipse cx="40" cy="61" rx="4" ry="3.6" fill="#ffe28a" ${st(1.2)}/>
    ${e}<path d="M38.4 52 L41.6 52 L40 54Z" fill="#ff8fb1" ${st(1)}/><path d="M37 56 Q40 58 40 55 Q40 58 43 56" stroke="${OUT}" stroke-width="1.4" fill="none"/>${blush(54)}</svg>`;
}

export function birdSVG(p, { mood = 'happy' } = {}) {
  const crest = p.crest ? `<path d="M40 18 Q36 4 44 6 Q40 12 46 10 Q42 16 44 20Z" fill="${p.light}" ${st(1.6)}/><circle cx="27" cy="46" r="5" fill="#ffab8a" opacity=".8"/><circle cx="53" cy="46" r="5" fill="#ffab8a" opacity=".8"/>` : '';
  return `<svg viewBox="0 0 80 86">${shadow(16)}
    <path d="M34 78 L32 84 M46 78 L48 84" stroke="#e8a98a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M52 66 L66 80 L56 80Z" fill="${p.wing}" ${st(1.6)}/>
    ${crest}<path d="M18 52 Q16 20 40 20 Q64 20 62 52 Q62 78 40 78 Q18 78 18 52Z" fill="${p.base}" ${st(2)}/>
    <path d="M24 40 Q40 26 56 40 Q56 30 40 26 Q24 30 24 40Z" fill="${p.light}" opacity="${p.crest ? 1 : 0}"/>
    <path d="M28 58 Q40 50 52 58 Q50 74 40 74 Q30 74 28 58Z" fill="${p.light}"/>
    <path d="M18 52 Q10 62 20 70 Q26 64 24 54Z" fill="${p.wing}" ${st(1.6)}/><path d="M62 52 Q70 62 60 70 Q54 64 56 54Z" fill="${p.wing}" ${st(1.6)}/>
    ${eyes(42, mood, 9)}<path d="M36 46 Q40 44 44 46 L40 52Z" fill="${p.beak}" ${st(1.4)}/>${p.crest ? '' : blush(49)}</svg>`;
}

// ---------- kennels ----------
// Each theme has its own kennel colours. A kennel sits on the floor and a pet sits in front of it.
export const KENNEL_LOOKS = {
  cottage: { roof: '#c98a5a', body: '#f3d3a8', trim: '#e87a8f', door: '#7a5240', deco: 'gingham' },
  meadow: { roof: '#8fd16f', body: '#fffbe8', trim: '#ffd36e', door: '#6fa85a', deco: 'sunflower' },
  cloud: { roof: '#a9c8f5', body: '#f3f8ff', trim: '#ffffff', door: '#7fa6e6', deco: 'star' },
  moon: { roof: '#5b4a8a', body: '#8a76c4', trim: '#f4d77a', door: '#2e2547', deco: 'moon' },
  cowprint: { roof: '#ff8fb1', body: '#ffffff', trim: '#3d3537', door: '#ffc9d9', deco: 'spots' },
};
export function kennelSVG(theme = 'cottage') {
  const k = KENNEL_LOOKS[theme] || KENNEL_LOOKS.cottage;
  const deco = {
    gingham: `<path d="M14 32 H46 M14 38 H46 M20 28 V46 M40 28 V46" stroke="#fff" stroke-width="2" opacity=".55"/>`,
    sunflower: `<g transform="translate(48 26)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-4" rx="2.2" ry="3.4" fill="#ffd36e" stroke="${OUT}" stroke-width=".8" transform="rotate(${a})"/>`).join('')}<circle r="2.6" fill="#a8744a" stroke="${OUT}" stroke-width=".8"/></g>`,
    star: `<path d="M48 20 l1.6 3.2 3.4.5 -2.5 2.4 .6 3.4 -3.1 -1.6 -3.1 1.6 .6 -3.4 -2.5 -2.4 3.4 -.5Z" fill="#ffe28a" stroke="${OUT}" stroke-width=".9"/>`,
    moon: `<path d="M50 18 a6 6 0 1 0 4 10 a5 5 0 1 1 -4 -10Z" fill="#f4d77a" stroke="${OUT}" stroke-width=".9"/>`,
    spots: `<ellipse cx="17" cy="34" rx="4" ry="3" fill="#3d3537"/><ellipse cx="44" cy="40" rx="3.4" ry="2.6" fill="#3d3537"/><ellipse cx="40" cy="30" rx="2.4" ry="2" fill="#3d3537"/>`,
  }[k.deco] || '';
  return `<svg viewBox="0 0 60 52" class="ps-kennel-art"><ellipse cx="30" cy="50" rx="26" ry="2.4" fill="rgba(90,61,51,.16)"/>
    <rect x="10" y="22" width="40" height="27" rx="3" fill="${k.body}" ${st(2)}/>${deco}
    <path d="M4 25 L30 4 L56 25" fill="${k.roof}" ${st(2.2)}/><path d="M8 25 H52" stroke="${k.trim}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M20 49 V38 Q30 26 40 38 V49Z" fill="${k.door}" ${st(1.8)}/></svg>`;
}

// A paw print, for teasers and the arrow.
export const PAW = `<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.5" rx="5" ry="4.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.6"/><circle cx="5.6" cy="10" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="9.6" cy="6" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="14.4" cy="6" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="18.4" cy="10" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/></svg>`;

// The paw-print rug (apartment decor, a Pet Gallery sticker prize).
export const PAW_RUG = `<svg viewBox="0 0 120 40"><ellipse cx="60" cy="21" rx="57" ry="18" fill="rgba(107,74,63,.14)"/><ellipse cx="60" cy="19" rx="57" ry="18" fill="#ffe3ee" ${st(2.4)}/><ellipse cx="60" cy="19" rx="49" ry="13.5" fill="none" stroke="#ff9fbd" stroke-width="2" stroke-dasharray="4 4"/>
  ${[[34, 21, -14], [60, 17, 0], [86, 21, 14]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1 .62)"><ellipse cx="0" cy="5" rx="7" ry="6" fill="#c98a5a" ${st(1.4)}/>${[[-8, -3], [-3, -9], [3, -9], [8, -3]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="#c98a5a" ${st(1.2)}/>`).join('')}</g>`).join('')}</svg>`;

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

export function rareSVG(p, { mood = 'happy' } = {}) {
  const e = (y, dx = 9) => eyes(y, mood, dx);
  const sh = shadow(20);
  if (p.art === 'hedgehog') {
    const spikes = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.05 + i * 0.09); const x = 40 + Math.cos(a) * 28; const y = 56 + Math.sin(a) * 26; const x2 = 40 + Math.cos(a) * 36; const y2 = 56 + Math.sin(a) * 33; return `<path d="M${(x - 4).toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${(x + 4).toFixed(1)} ${(y + 2).toFixed(1)}Z" fill="#8a6a4a" ${st(1.4)}/>`; }).join('');
    return `<svg viewBox="0 0 80 86">${sh}${spikes}<ellipse cx="40" cy="58" rx="28" ry="24" fill="#a8825a" ${st(2)}/>
      <path d="M22 66 Q22 44 40 44 Q58 44 58 66 Q58 80 40 80 Q22 80 22 66Z" fill="${p.light}" ${st(1.8)}/>
      <ellipse cx="30" cy="80" rx="5" ry="3" fill="${p.light}" ${st(1.4)}/><ellipse cx="50" cy="80" rx="5" ry="3" fill="${p.light}" ${st(1.4)}/>
      ${e(58, 8)}<ellipse cx="40" cy="66" rx="3" ry="2.4" fill="#3d3537"/><path d="M37 70 Q40 72 43 70" stroke="${OUT}" stroke-width="1.4" fill="none"/>${blush(65)}</svg>`;
  }
  if (p.art === 'fox') {
    return `<svg viewBox="0 0 80 86">${sh}<path d="M56 74 Q78 72 74 52 Q70 46 66 54 Q66 66 54 66Z" fill="${p.base}" ${st(1.8)}/><path d="M70 52 Q76 56 73 62 Q68 58 70 52Z" fill="#fff"/>
      <ellipse cx="40" cy="68" rx="18" ry="13" fill="${p.base}" ${st(2)}/><ellipse cx="40" cy="71" rx="9" ry="8" fill="${p.light}"/>
      <ellipse cx="30" cy="80" rx="5" ry="3" fill="#5a3d33" ${st(1.2)}/><ellipse cx="50" cy="80" rx="5" ry="3" fill="#5a3d33" ${st(1.2)}/>
      <path d="M20 34 L16 10 L34 24Z" fill="${p.base}" ${st(1.8)}/><path d="M60 34 L64 10 L46 24Z" fill="${p.base}" ${st(1.8)}/><path d="M21 28 L19 15 L29 24Z M59 28 L61 15 L51 24Z" fill="#5a3d33"/>
      <ellipse cx="40" cy="42" rx="23" ry="18" fill="${p.base}" ${st(2)}/><path d="M18 46 Q28 40 40 52 Q52 40 62 46 Q58 60 40 60 Q22 60 18 46Z" fill="${p.light}"/>
      ${e(41, 10)}<ellipse cx="40" cy="50" rx="3" ry="2.2" fill="#3d3537"/><path d="M37 54 Q40 56 43 54" stroke="${OUT}" stroke-width="1.4" fill="none"/>${blush(50)}</svg>`;
  }
  if (p.art === 'duck') {
    return `<svg viewBox="0 0 80 86">${shadow(18)}<path d="M32 80 l-4 3 h8Z M48 80 l-4 3 h8Z" fill="#f29a4a" ${st(1.2)}/>
      <ellipse cx="42" cy="64" rx="22" ry="16" fill="${p.base}" ${st(2)}/><path d="M56 56 Q66 50 64 62Z" fill="${p.base}" ${st(1.6)}/><path d="M34 62 Q42 70 52 62" stroke="#f2c24a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="38" cy="38" r="18" fill="${p.base}" ${st(2)}/><path d="M36 20 Q38 12 44 16 Q40 18 41 21" fill="${p.base}" ${st(1.4)}/>
      ${e(36, 8)}<path d="M30 45 Q38 40 46 45 Q38 52 30 45Z" fill="#f29a4a" ${st(1.5)}/>${blush(43)}</svg>`;
  }
  if (p.art === 'tortoise') {
    return `<svg viewBox="0 0 80 86">${shadow(26)}<ellipse cx="20" cy="76" rx="6" ry="4" fill="#9fcf7a" ${st(1.4)}/><ellipse cx="60" cy="76" rx="6" ry="4" fill="#9fcf7a" ${st(1.4)}/>
      <path d="M8 70 Q10 36 40 34 Q70 36 72 70Z" fill="#c98a5a" ${st(2.2)}/><path d="M10 70 H70" stroke="${OUT}" stroke-width="2.2"/>
      <path d="M30 40 L40 48 L50 40 M40 48 V68 M20 56 L30 52 L40 58 L50 52 L60 56" stroke="#8a5a3a" stroke-width="1.8" fill="none"/><path d="M14 70 Q40 74 66 70" stroke="${p.light}" stroke-width="3"/>
      <circle cx="68" cy="50" r="13" fill="${p.base}" ${st(2)}/>
      <g transform="translate(28 12)">${e(36, 5)}</g><path d="M66 56 Q69 58 72 56" stroke="${OUT}" stroke-width="1.4" fill="none"/><ellipse cx="62" cy="54" rx="2.4" ry="1.6" fill="#ff8fb1" opacity=".55"/><ellipse cx="76" cy="54" rx="2.2" ry="1.6" fill="#ff8fb1" opacity=".55"/></svg>`;
  }
  if (p.art === 'guinea') {
    return `<svg viewBox="0 0 80 86">${shadow(26)}<path d="M12 64 Q10 38 40 36 Q70 38 68 64 Q68 82 40 82 Q12 82 12 64Z" fill="${p.light}" ${st(2)}/>
      <path d="M40 36 Q70 38 68 64 Q68 82 46 82 Q56 60 40 36Z" fill="${p.base}"/><path d="M12 64 Q10 46 26 40 Q30 58 22 80 Q12 76 12 64Z" fill="#8a5a3a" opacity=".85"/>
      <path d="M12 64 Q10 38 40 36 Q70 38 68 64 Q68 82 40 82 Q12 82 12 64Z" fill="none" ${st(2)}/>
      <path d="M22 40 Q16 32 24 30 Q28 34 28 38Z M58 40 Q64 32 56 30 Q52 34 52 38Z" fill="#f2a9b8" ${st(1.4)}/>
      ${e(54, 10)}<ellipse cx="40" cy="62" rx="2.6" ry="2" fill="#ff8fb1"/><path d="M37 66 Q40 68 43 66" stroke="${OUT}" stroke-width="1.4" fill="none"/>${blush(62)}</svg>`;
  }
  // lamb
  const puff = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${p.base}" ${st(1.6)}/>`;
  return `<svg viewBox="0 0 80 86">${sh}<path d="M28 74 V82 M52 74 V82" stroke="${p.light}" stroke-width="5" stroke-linecap="round"/>
    ${[[24, 62, 10], [36, 56, 11], [50, 56, 11], [60, 64, 9], [42, 70, 12], [28, 70, 9]].map(([a, b, c]) => puff(a, b, c)).join('')}
    <ellipse cx="18" cy="38" rx="9" ry="4.4" fill="#f4e6d6" ${st(1.6)} transform="rotate(20 18 38)"/><ellipse cx="62" cy="38" rx="9" ry="4.4" fill="#f4e6d6" ${st(1.6)} transform="rotate(-20 62 38)"/>
    <ellipse cx="40" cy="42" rx="17" ry="16" fill="#f4e6d6" ${st(2)}/>${[[32, 26, 6], [40, 23, 7], [48, 26, 6]].map(([a, b, c]) => puff(a, b, c)).join('')}
    ${e(42, 8)}<path d="M38 50 L42 50 L40 52Z" fill="#ff8fb1"/><path d="M37 54 Q40 56 43 54" stroke="${OUT}" stroke-width="1.4" fill="none"/>${blush(50)}</svg>`;
}

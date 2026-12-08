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

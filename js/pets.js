// Apartment pets: one adoptable chibi dog or cat that wanders the apartment.
const OUT = '#5a3d33';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const PETS = [
  { id: 'beagle', name: 'Beagle', kind: 'dog', ears: 'flop', base: '#d9984f', light: '#fffaf2', earC: '#7a4a2a', marks: ['blaze', 'saddle'], dark: '#7a4a2a', eye: '#3a2a24' },
  { id: 'shiba-red', name: 'Red Shiba', kind: 'dog', ears: 'prick', base: '#e7a052', light: '#fff6e8', marks: ['urajiro'], eye: '#3a2a24' },
  { id: 'shiba-black', name: 'Black and tan Shiba', kind: 'dog', ears: 'prick', base: '#4a3b3a', light: '#fff6e8', marks: ['urajiro', 'brows'], dark: '#d9984f', eye: '#3a2a24' },
  { id: 'shiba-cream', name: 'Cream Shiba', kind: 'dog', ears: 'prick', base: '#fbf3e6', light: '#ffffff', earC: '#f3e2c8', marks: [], eye: '#3a2a24' },
  { id: 'sheepdog', name: 'Sheepdog', kind: 'dog', ears: 'flop', base: '#3f3a3c', light: '#ffffff', earC: '#3f3a3c', marks: ['blaze', 'whitebody'], eye: '#3a2a24' },
  { id: 'cat-silver', name: 'Silver tabby', kind: 'cat', base: '#c9cdd3', light: '#fbfbfc', marks: ['tabby'], dark: '#7d838c', eye: '#7fc58a' },
  { id: 'cat-brown', name: 'Brown tabby', kind: 'cat', base: '#a98466', light: '#f6ece2', marks: ['tabby'], dark: '#6b4c38', eye: '#6fb2d9' },
  { id: 'cat-orange', name: 'Orange tabby', kind: 'cat', base: '#f2a64a', light: '#fff4e4', marks: ['tabby'], dark: '#d47a2a', eye: '#e2b13c' },
  { id: 'cat-golden', name: 'Golden shaded', kind: 'cat', base: '#f6cf7e', light: '#fffaf0', marks: [], eye: '#8bcf7e' },
  { id: 'cat-calico', name: 'Calico', kind: 'cat', base: '#fffaf4', light: '#ffffff', marks: ['calico'], eye: '#d9a43a' },
  { id: 'cat-panda', name: 'Panda cat', kind: 'cat', base: '#fbfbfb', light: '#ffffff', earC: '#3a3436', marks: ['panda'], eye: '#b67ad9' },
  { id: 'cat-siamese', name: 'Siamese', kind: 'cat', base: '#f1e4d2', light: '#fbf4ea', earC: '#6a5246', marks: ['point'], dark: '#6a5246', eye: '#6fb2e6' },
  { id: 'cat-cow', name: 'Cow cat', kind: 'cat', base: '#ffffff', light: '#ffffff', earC: '#3a3436', marks: ['cow'], eye: '#7fc58a' },
  { id: 'cat-tortie', name: 'Tortoiseshell', kind: 'cat', base: '#4a3631', light: '#6a4a3a', marks: ['tortie'], eye: '#d9a43a' },
  { id: 'cat-black', name: 'Black cat', kind: 'cat', base: '#3a3436', light: '#4a4446', marks: [], eye: '#f2c24a' },
  { id: 'cat-white', name: 'White cat', kind: 'cat', base: '#ffffff', light: '#ffffff', earC: '#ffffff', marks: [], eye: '#6fb2e6' },
  { id: 'cat-blue', name: 'Blue cat', kind: 'cat', base: '#9aa3b5', light: '#eef0f5', marks: ['mitts'], eye: '#e2b13c' },
];

let uid = 0;
const DARKS = new Set(['#3a3436', '#4a3631', '#4a3b3a', '#3f3a3c']);
export function petSVG(p, { mood = 'happy' } = {}) {
  const id = `pet${++uid}`;
  const dog = p.kind === 'dog';
  const earC = p.earC || p.base;
  const m = new Set(p.marks);
  const darkFace = DARKS.has(p.base) && !m.has('tortie') ? true : m.has('tortie');
  const line = darkFace ? '#f6ece2' : OUT;
  // Old-coordinate marks are scaled onto the bigger chibi head and smaller body.
  const HEAD = 'matrix(1.2 0 0 1.19 -8 -4.46)';
  const BODY = 'matrix(.82 0 0 .8 7.2 16.8)';
  const tailC = m.has('point') || m.has('panda') ? p.dark || earC : p.id === 'beagle' ? p.light : p.base;
  const tail = dog
    ? `<path d="M51 70 Q64 68 63 56" fill="none" stroke="${OUT}" stroke-width="8.4" stroke-linecap="round"/><path d="M51 70 Q64 68 63 56" fill="none" stroke="${tailC}" stroke-width="5" stroke-linecap="round"/>${p.id.startsWith('shiba') ? `<circle cx="62" cy="58" r="4.4" fill="${p.light}" ${st(1.6)}/>` : ''}`
    : `<path d="M51 75 Q67 76 66 62 Q65 55 59 57" fill="none" stroke="${OUT}" stroke-width="8" stroke-linecap="round"/><path d="M51 75 Q67 76 66 62 Q65 55 59 57" fill="none" stroke="${tailC}" stroke-width="4.6" stroke-linecap="round"/>${m.has('tabby') ? `<path d="M63 70 l3 -2 M65 63 l4 0" stroke="${p.dark}" stroke-width="1.8"/>` : ''}`;
  let bodyMarks = '';
  if (m.has('saddle')) bodyMarks += `<path d="M22 56 Q40 46 58 56 V64 Q40 58 22 64Z" fill="${p.dark}"/>`;
  if (m.has('whitebody')) bodyMarks += `<rect x="18" y="44" width="44" height="44" fill="${p.light}"/><path d="M20 56 Q28 52 30 60 Q24 64 20 62Z" fill="${p.base}"/>`;
  if (m.has('tabby')) bodyMarks += `<path d="M24 58 q4 2 6 0 M23 66 q4 2 6 0 M56 58 q-4 2 -6 0 M57 66 q-4 2 -6 0" stroke="${p.dark}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  if (m.has('calico')) bodyMarks += `<ellipse cx="26" cy="60" rx="8" ry="7" fill="#f0a14a"/><ellipse cx="55" cy="68" rx="7" ry="8" fill="#3a3436"/>`;
  if (m.has('cow')) bodyMarks += `<ellipse cx="54" cy="58" rx="8" ry="6" fill="#3a3436"/><ellipse cx="27" cy="72" rx="6" ry="5" fill="#3a3436"/>`;
  if (m.has('panda')) bodyMarks += `<path d="M18 54 Q40 66 62 54 V40 H18Z" fill="#3a3436"/>`;
  if (m.has('tortie')) bodyMarks += `<ellipse cx="28" cy="58" rx="6" ry="4" fill="#c9783c"/><ellipse cx="52" cy="70" rx="5" ry="4" fill="#d98a48"/><ellipse cx="44" cy="54" rx="4" ry="3" fill="#b8693a"/>`;
  const belly = darkFace ? '' : `<ellipse cx="40" cy="72" rx="7" ry="7.5" fill="${p.light}"/>`;
  const pawC = m.has('point') ? p.dark : m.has('panda') ? '#3a3436' : m.has('saddle') || m.has('whitebody') || m.has('mitts') || m.has('urajiro') ? p.light : p.base;
  const body = `<defs><clipPath id="${id}b"><ellipse cx="40" cy="68" rx="14" ry="12.5"/></clipPath><clipPath id="${id}h"><ellipse cx="40" cy="36" rx="30" ry="25"/></clipPath></defs>
    <ellipse cx="40" cy="68" rx="14" ry="12.5" fill="${p.base}"/><g clip-path="url(#${id}b)"><g transform="${BODY}">${bodyMarks}</g>${belly}</g><ellipse cx="40" cy="68" rx="14" ry="12.5" fill="none" ${st(2)}/>
    <ellipse cx="33.5" cy="79.5" rx="5" ry="3.6" fill="${pawC}" ${st(1.7)}/><ellipse cx="46.5" cy="79.5" rx="5" ry="3.6" fill="${pawC}" ${st(1.7)}/>
    <path d="M32 80 V78.4 M35 80 V78.4 M45 80 V78.4 M48 80 V78.4" stroke="${pawC === '#3a3436' || DARKS.has(pawC) ? '#8a7f82' : '#c9b2a6'}" stroke-width="1" stroke-linecap="round"/>`;
  let ears;
  if (dog && p.ears === 'flop') {
    ears = `<path d="M17 18 Q2 18 4 40 Q6 54 17 47 Q22 34 26 20Z" fill="${earC}" ${st(2)}/><path d="M63 18 Q78 18 76 40 Q74 54 63 47 Q58 34 54 20Z" fill="${earC}" ${st(2)}/>`;
  } else {
    const inner = dog ? p.light : '#ffbfd2';
    const op = DARKS.has(earC) || DARKS.has(p.base) ? 0.65 : 0.95;
    ears = `<path d="M13 30 Q8 4 19 5 Q28 7 37 14Z" fill="${earC}" ${st(2)}/><path d="M67 30 Q72 4 61 5 Q52 7 43 14Z" fill="${earC}" ${st(2)}/>
      <path d="M17 23 Q15 11 21 11 Q27 12 31 15.5Z" fill="${inner}" opacity="${op}"/><path d="M63 23 Q65 11 59 11 Q53 12 49 15.5Z" fill="${inner}" opacity="${op}"/>`;
  }
  let headMarks = '';
  if (m.has('blaze')) headMarks += `<path d="M37 10 Q40 8 43 10 L42.5 26 Q40 28 37.5 26Z" fill="${p.light}"/>`;
  if (m.has('urajiro')) headMarks += `<ellipse cx="27" cy="43" rx="9" ry="8" fill="${p.light}"/><ellipse cx="53" cy="43" rx="9" ry="8" fill="${p.light}"/>`;
  if (m.has('brows')) headMarks += `<ellipse cx="31" cy="24" rx="3" ry="2" fill="${p.dark}"/><ellipse cx="49" cy="24" rx="3" ry="2" fill="${p.dark}"/>`;
  if (m.has('tabby')) headMarks += `<path d="M36.5 13 l1 6 M40 12 v7 M43.5 13 l-1 6 M14 33 h6 M14 38 h5 M66 33 h-6 M66 38 h-5" stroke="${p.dark}" stroke-width="2" stroke-linecap="round"/>`;
  if (m.has('calico')) headMarks += `<path d="M12 20 Q28 8 37 22 Q30 32 12 32Z" fill="#f0a14a"/><path d="M68 16 Q52 8 46 18 Q54 27 68 27Z" fill="#3a3436"/>`;
  if (m.has('cow')) headMarks += `<path d="M12 12 Q34 6 39 21 Q35 27 30 27 Q18 26 12 22Z" fill="#3a3436"/><ellipse cx="59" cy="44" rx="4.5" ry="3.6" fill="#3a3436"/>`;
  if (m.has('panda')) headMarks += `<ellipse cx="30" cy="35" rx="7" ry="8" fill="#3a3436" transform="rotate(25 30 35)"/><ellipse cx="50" cy="35" rx="7" ry="8" fill="#3a3436" transform="rotate(-25 50 35)"/>`;
  if (m.has('point')) headMarks += `<ellipse cx="40" cy="39" rx="13" ry="11.5" fill="${p.dark}" opacity=".8"/>`;
  if (m.has('tortie')) headMarks += `<path d="M14 24 Q24 16 32 25 Q26 33 14 31Z" fill="#c9783c"/><ellipse cx="55" cy="45" rx="6" ry="4" fill="#d98a48"/><ellipse cx="49" cy="16" rx="4" ry="3" fill="#b8693a"/>`;
  const muzzle = dog
    ? `<ellipse cx="40" cy="48.5" rx="9" ry="6.6" fill="${p.light}"/>`
    : darkFace || m.has('point') ? '' : `<ellipse cx="36.4" cy="48.6" rx="4.6" ry="3.6" fill="${p.light}"/><ellipse cx="43.6" cy="48.6" rx="4.6" ry="3.6" fill="${p.light}"/>`;
  const head = `<ellipse cx="40" cy="36" rx="30" ry="25" fill="${p.base}"/><g clip-path="url(#${id}h)"><g transform="${HEAD}">${headMarks}</g>${muzzle}</g><ellipse cx="40" cy="36" rx="30" ry="25" fill="none" ${st(2.2)}/>`;
  const irisC = dog ? '#6b4430' : p.eye;
  const eye = (x) => `<ellipse cx="${x}" cy="39" rx="7" ry="8.2" fill="#24191a"/>
    <ellipse cx="${x}" cy="40.6" rx="5.6" ry="6.2" fill="url(#${id}i)"/><ellipse cx="${x}" cy="39.6" rx="3" ry="3.8" fill="#24191a"/>
    <ellipse cx="${x + 2.4}" cy="35.6" rx="2.8" ry="2.6" fill="#fff"/><circle cx="${x - 2.6}" cy="43" r="1.3" fill="#fff"/><circle cx="${x + 3.4}" cy="42.4" r=".7" fill="#fff" opacity=".9"/>`;
  const eyes = mood === 'sleepy'
    ? `<path d="M22 40 Q28 44 34 40 M46 40 Q52 44 58 40" stroke="${line}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : `<defs><radialGradient id="${id}i" cx="50%" cy="80%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${irisC}"/><stop offset="1" stop-color="#24191a"/></radialGradient></defs>${eye(28)}${eye(52)}`;
  const nose = dog ? `<ellipse cx="40" cy="46.4" rx="2.8" ry="2" fill="#2a1f1c"/><ellipse cx="39.2" cy="45.8" rx=".9" ry=".5" fill="#fff" opacity=".7"/>` : `<path d="M38.4 46 Q40 45.4 41.6 46 L40 47.6Z" fill="#ff8fab"/>`;
  const mouth = `<path d="M36.6 48.6 Q38.3 51 40 48.8 Q41.7 51 43.4 48.6" stroke="${dog ? '#2a1f1c' : line}" stroke-width="1.3" fill="none" stroke-linecap="round"/>${dog ? `<path d="M38.6 50.2 Q40 54 41.4 50.2Z" fill="#ff8fab" ${st(0.8)}/>` : ''}`;
  const whisk = dog ? '' : `<path d="M14 45 L7 44 M14 48 L8 50 M66 45 L73 44 M66 48 L72 50" stroke="${darkFace ? '#d8cfd2' : '#b09a90'}" stroke-width="1" stroke-linecap="round"/>`;
  const blush = `<ellipse cx="18.5" cy="48" rx="5" ry="3" fill="#ff8fb5" opacity=".5"/><ellipse cx="61.5" cy="48" rx="5" ry="3" fill="#ff8fb5" opacity=".5"/>
    <path d="M16 47.6 l1.4 -1.4 M19 47.6 l1.4 -1.4 M60 47.6 l1.4 -1.4 M63 47.6 l1.4 -1.4" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".8"/>`;
  const flop = dog && p.ears === 'flop';
  return `<svg viewBox="0 0 80 86"><ellipse cx="40" cy="82.5" rx="18" ry="3" fill="rgba(90,61,51,.16)"/>${tail}${body}${flop ? '' : ears}${head}${flop ? ears : ''}${eyes}${nose}${mouth}${whisk}${blush}</svg>`;
}

export const SNACKS = [
  { id: 'biscuit', name: 'Bone biscuit', coins: 40, for: 'dog' },
  { id: 'fishy', name: 'Fishy treat', coins: 40, for: 'cat' },
  { id: 'milk', name: 'Strawberry milk', coins: 60, for: 'any' },
];

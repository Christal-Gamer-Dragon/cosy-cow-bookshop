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
export function petSVG(p, { mood = 'happy' } = {}) {
  const id = `pet${++uid}`;
  const dog = p.kind === 'dog';
  const earC = p.earC || p.base;
  const m = new Set(p.marks);
  const eyeDark = dog || p.base === '#3a3436' ? '#f6ece2' : OUT;
  const headClip = `<clipPath id="${id}h"><ellipse cx="40" cy="34" rx="25" ry="21"/></clipPath>`;
  const bodyClip = `<clipPath id="${id}b"><ellipse cx="40" cy="64" rx="17" ry="15"/></clipPath>`;
  // Tail
  const tail = dog
    ? `<path d="M54 66 Q68 60 66 46" fill="none" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/><path d="M54 66 Q68 60 66 46" fill="none" stroke="${p.id === 'beagle' ? p.light : p.id.startsWith('shiba') ? p.base : p.base}" stroke-width="5.4" stroke-linecap="round"/>${p.id.startsWith('shiba') ? `<circle cx="64" cy="50" r="5" fill="${p.light}" ${st(1.6)}/>` : ''}`
    : `<path d="M54 70 Q72 68 70 52 Q69 44 62 46" fill="none" stroke="${OUT}" stroke-width="8.6" stroke-linecap="round"/><path d="M54 70 Q72 68 70 52 Q69 44 62 46" fill="none" stroke="${m.has('point') || m.has('panda') ? p.dark || earC : p.base}" stroke-width="5" stroke-linecap="round"/>${m.has('tabby') ? `<path d="M66 62 l4 -2 M69 54 l4 0" stroke="${p.dark}" stroke-width="2"/>` : ''}`;
  // Body with marks
  let bodyMarks = '';
  if (m.has('saddle')) bodyMarks += `<path d="M22 56 Q40 46 58 56 V64 Q40 58 22 64Z" fill="${p.dark}"/>`;
  if (m.has('whitebody')) bodyMarks += `<rect x="20" y="48" width="40" height="40" fill="${p.light}"/><path d="M20 56 Q28 52 30 60 Q24 64 20 62Z" fill="${p.base}"/>`;
  if (m.has('tabby')) bodyMarks += `<path d="M24 58 q4 2 6 0 M23 66 q4 2 6 0 M56 58 q-4 2 -6 0 M57 66 q-4 2 -6 0" stroke="${p.dark}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  if (m.has('calico')) bodyMarks += `<ellipse cx="26" cy="60" rx="8" ry="7" fill="#f0a14a"/><ellipse cx="55" cy="68" rx="7" ry="8" fill="#3a3436"/>`;
  if (m.has('cow')) bodyMarks += `<ellipse cx="54" cy="58" rx="8" ry="6" fill="#3a3436"/><ellipse cx="27" cy="72" rx="6" ry="5" fill="#3a3436"/>`;
  if (m.has('panda')) bodyMarks += `<path d="M18 54 Q40 66 62 54 V50 H18Z" fill="#3a3436"/>`;
  if (m.has('tortie')) bodyMarks += `<ellipse cx="28" cy="58" rx="6" ry="4" fill="#c9783c"/><ellipse cx="52" cy="70" rx="5" ry="4" fill="#d98a48"/><ellipse cx="44" cy="54" rx="4" ry="3" fill="#b8693a"/>`;
  const belly = m.has('tortie') || p.base === '#3a3436' ? '' : `<ellipse cx="40" cy="68" rx="9" ry="10" fill="${p.light}"/>`;
  const pawC = m.has('point') ? p.dark : m.has('panda') ? '#3a3436' : m.has('saddle') || m.has('whitebody') ? p.light : m.has('mitts') ? p.light : m.has('urajiro') ? p.light : p.base;
  const body = `<ellipse cx="40" cy="64" rx="17" ry="15" fill="${p.base}"/><g clip-path="url(#${id}b)">${bodyMarks}${belly}</g><ellipse cx="40" cy="64" rx="17" ry="15" fill="none" ${st(2.2)}/>
    <ellipse cx="32" cy="78" rx="6" ry="4.4" fill="${pawC}" ${st(1.8)}/><ellipse cx="48" cy="78" rx="6" ry="4.4" fill="${pawC}" ${st(1.8)}/>`;
  // Ears
  let ears;
  if (dog && p.ears === 'flop') {
    ears = `<path d="M20 20 Q8 22 8 40 Q9 50 17 46 Q22 36 24 24Z" fill="${earC}" ${st(2.2)}/><path d="M60 20 Q72 22 72 40 Q71 50 63 46 Q58 36 56 24Z" fill="${earC}" ${st(2.2)}/>`;
  } else {
    const inner = dog ? p.light : '#ffc2d4';
    ears = `<path d="M20 24 L16 4 L34 16Z" fill="${earC}" ${st(2.2)}/><path d="M60 24 L64 4 L46 16Z" fill="${earC}" ${st(2.2)}/>
      <path d="M21 19 L19 9 L29 16Z" fill="${inner}" opacity="${earC === '#3a3436' || p.base === '#3a3436' ? 0.7 : 0.9}"/><path d="M59 19 L61 9 L51 16Z" fill="${inner}" opacity="${earC === '#3a3436' || p.base === '#3a3436' ? 0.7 : 0.9}"/>`;
  }
  // Head marks
  let headMarks = '';
  if (m.has('blaze')) headMarks += `<path d="M36 12 Q40 10 44 12 L43 30 Q40 32 37 30Z" fill="${p.light}"/>`;
  if (m.has('urajiro')) headMarks += `<ellipse cx="28" cy="42" rx="9" ry="8" fill="${p.light}"/><ellipse cx="52" cy="42" rx="9" ry="8" fill="${p.light}"/>`;
  if (m.has('brows')) headMarks += `<ellipse cx="31" cy="25" rx="3" ry="2" fill="${p.dark}"/><ellipse cx="49" cy="25" rx="3" ry="2" fill="${p.dark}"/>`;
  if (m.has('tabby')) headMarks += `<path d="M36 14 l1 7 M40 13 v8 M44 14 l-1 7 M15 32 h6 M15 37 h5 M65 32 h-6 M65 37 h-5" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round"/>`;
  if (m.has('calico')) headMarks += `<path d="M14 20 Q30 10 38 22 Q30 32 14 32Z" fill="#f0a14a"/><path d="M66 18 Q52 10 46 20 Q54 28 66 28Z" fill="#3a3436"/>`;
  if (m.has('cow')) headMarks += `<path d="M14 14 Q34 8 40 22 Q36 30 30 30 Q18 28 14 24Z" fill="#3a3436"/><ellipse cx="58" cy="44" rx="5" ry="4" fill="#3a3436"/>`;
  if (m.has('panda')) headMarks += `<ellipse cx="30" cy="34" rx="7" ry="8" fill="#3a3436" transform="rotate(20 30 34)"/><ellipse cx="50" cy="34" rx="7" ry="8" fill="#3a3436" transform="rotate(-20 50 34)"/>`;
  if (m.has('point')) headMarks += `<ellipse cx="40" cy="38" rx="13" ry="12" fill="${p.dark}" opacity=".85"/>`;
  if (m.has('tortie')) headMarks += `<path d="M16 26 Q24 18 32 26 Q26 34 16 32Z" fill="#c9783c"/><ellipse cx="54" cy="44" rx="6" ry="4" fill="#d98a48"/><ellipse cx="48" cy="18" rx="4" ry="3" fill="#b8693a"/>`;
  const muzzle = dog
    ? `<ellipse cx="40" cy="42" rx="10" ry="7.5" fill="${p.light}"/>`
    : m.has('point') || p.base === '#3a3436' || m.has('tortie') ? '' : `<ellipse cx="36" cy="42" rx="5" ry="4" fill="${p.light}"/><ellipse cx="44" cy="42" rx="5" ry="4" fill="${p.light}"/>`;
  const head = `<ellipse cx="40" cy="34" rx="25" ry="21" fill="${p.base}"/><g clip-path="url(#${id}h)">${headMarks}${muzzle}</g><ellipse cx="40" cy="34" rx="25" ry="21" fill="none" ${st(2.4)}/>`;
  // Face
  const ring = dog ? '' : `<circle cx="30" cy="34" r="5.4" fill="${p.eye}"/><circle cx="50" cy="34" r="5.4" fill="${p.eye}"/>`;
  const pupil = dog ? 5 : 3.4;
  const eyes = mood === 'sleepy'
    ? `<path d="M25 35 Q30 38 35 35 M45 35 Q50 38 55 35" stroke="${eyeDark === OUT ? OUT : '#f6ece2'}" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : `${ring}<circle cx="30" cy="34" r="${pupil}" fill="#2a1f1c" ${dog ? '' : `stroke="${OUT}" stroke-width="1"`}/><circle cx="50" cy="34" r="${pupil}" fill="#2a1f1c"/>
       <circle cx="31.8" cy="31.6" r="1.8" fill="#fff"/><circle cx="51.8" cy="31.6" r="1.8" fill="#fff"/><circle cx="28.6" cy="36" r=".9" fill="#fff"/><circle cx="48.6" cy="36" r=".9" fill="#fff"/>`;
  const nose = dog
    ? `<ellipse cx="40" cy="40" rx="3.4" ry="2.4" fill="#2a1f1c"/><path d="M40 42.4 V44 M36 45 Q40 48 44 45" stroke="#2a1f1c" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
    : `<path d="M38 40 H42 L40 42Z" fill="#ff8fab"/><path d="M40 42 V43.4 M37 44 Q40 46 43 44" stroke="${p.base === '#3a3436' || m.has('point') || m.has('tortie') ? '#f6ece2' : OUT}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  const whisk = dog ? '' : `<path d="M26 42 H16 M26 45 L17 48 M54 42 H64 M54 45 L63 48" stroke="${p.base === '#3a3436' || m.has('tortie') ? '#d8cfd2' : '#b09a90'}" stroke-width="1" stroke-linecap="round"/>`;
  const blush = `<ellipse cx="23" cy="42" rx="3.6" ry="2.2" fill="#ff9fc0" opacity=".55"/><ellipse cx="57" cy="42" rx="3.6" ry="2.2" fill="#ff9fc0" opacity=".55"/>`;
  return `<svg viewBox="0 0 80 86"><defs>${headClip}${bodyClip}</defs><ellipse cx="40" cy="82" rx="22" ry="3.6" fill="rgba(90,61,51,.16)"/>${tail}${body}${dog && p.ears === 'flop' ? '' : ears}${head}${dog && p.ears === 'flop' ? ears : ''}${eyes}${nose}${whisk}${blush}</svg>`;
}

export const SNACKS = [
  { id: 'biscuit', name: 'Bone biscuit', coins: 40, for: 'dog' },
  { id: 'fishy', name: 'Fishy treat', coins: 40, for: 'cat' },
  { id: 'milk', name: 'Strawberry milk', coins: 60, for: 'any' },
];

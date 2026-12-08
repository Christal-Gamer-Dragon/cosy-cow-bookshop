// Apartment pets: one dog, one cat and one axolotl can be adopted and wander the apartment.
import { DOGS, DOG_FALLBACK, dogSVG } from './dogs.js?v=202612081651';
import { AXOLOTLS, axolotlSVG } from './axolotl.js?v=202612081651';
import { AMBULANCES, ambulanceSVG } from './rescue.js?v=202612081651';
import { PIGS, pigPetSVG, HAY_BED, HAY_BED_ART } from './ultra.js?v=202612081651';
import { FLOWER_PETS, flowerPetSVG, FL_PET_BED } from './floral.js?v=202612081651';
import { RABBITS, HAMSTERS, BIRDS, RARES, rabbitSVG, hamsterSVG, birdSVG, rareSVG } from './petshopart.js?v=202612081651';
const OUT = '#5a3d33';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// Old pet ids that were replaced, mapped to the closest current pet.
export const PET_FALLBACK = { ...DOG_FALLBACK };

export const PETS = [
  ...DOGS,
  { id: 'cat-silver', name: 'Silver tabby', kind: 'cat', base: '#c9cdd3', light: '#fbfbfc', marks: ['tabby'], dark: '#7d838c', eye: '#7fc58a' },
  { id: 'cat-brown', name: 'Brown tabby', kind: 'cat', base: '#a98466', light: '#f6ece2', marks: ['tabby'], dark: '#6b4c38', eye: '#6fb2d9' },
  { id: 'cat-orange', name: 'Orange tabby', kind: 'cat', base: '#f2a64a', light: '#fff4e4', marks: ['tabby'], dark: '#d47a2a', eye: '#e2b13c' },
  { id: 'cat-golden', name: 'Golden shaded', kind: 'cat', base: '#f6cf7e', light: '#fffaf0', marks: [], eye: '#8bcf7e' },
  { id: 'cat-calico', name: 'Calico', kind: 'cat', base: '#fffaf4', light: '#ffffff', marks: ['calico'], eye: '#d9a43a' },
  { id: 'cat-panda', name: 'Panda cat', kind: 'cat', base: '#fbfbfb', light: '#ffffff', earC: '#3a3436', marks: ['panda'], eye: '#b67ad9' },
  { id: 'cat-siamese', name: 'Siamese', kind: 'cat', base: '#f1e4d2', light: '#fbf4ea', earC: '#6a5246', marks: ['point'], dark: '#6a5246', eye: '#6fb2e6' },
  { id: 'cat-cow', name: 'Cow cat', kind: 'cat', base: '#ffffff', light: '#ffffff', earC: '#3a3436', marks: ['cow'], eye: '#7fc58a' },
  { id: 'cat-tortie', name: 'Tortoiseshell', kind: 'cat', base: '#4a3631', light: '#6a4a3a', marks: ['tortie'], eye: '#d9a43a' },
  { id: 'cat-tuxedo', name: 'Tuxedo cat', kind: 'cat', base: '#2f2a2c', light: '#ffffff', marks: ['tuxedo'], eye: '#cfd25a' },
  { id: 'cat-black', name: 'Black cat', kind: 'cat', base: '#3a3436', light: '#4a4446', marks: [], eye: '#f2c24a' },
  { id: 'cat-white', name: 'White cat', kind: 'cat', base: '#ffffff', light: '#ffffff', earC: '#ffffff', marks: [], eye: '#6fb2e6' },
  { id: 'cat-blue', name: 'Blue cat', kind: 'cat', base: '#9aa3b5', light: '#eef0f5', marks: ['mitts'], eye: '#e2b13c' },
  ...AXOLOTLS.map((a) => ({ ...a, kind: 'axolotl' })),
  ...AMBULANCES.map((a) => ({ ...a, kind: 'ambulance' })),
  ...PIGS.map((a) => ({ ...a, kind: 'pig' })),
  ...FLOWER_PETS.map((a) => ({ ...a, kind: 'flower' })),
  // Rarer rescues from the Pet Shop (its Care corner upgrade lets them in).
  ...RABBITS.map((a) => ({ ...a, kind: 'rabbit' })),
  ...HAMSTERS.map((a) => ({ ...a, kind: 'hamster' })),
  ...BIRDS.map((a) => ({ ...a, kind: 'bird' })),
  // Rare arrivals: only ever found at the Pet Shop door.
  ...RARES.map((a) => ({ ...a, kind: 'rare' })),
];

let uid = 0;
const DARKS = new Set(['#2f2a2c', '#3a3436', '#4a3631', '#4a3b3a', '#3f3a3c']);
export function petSVG(p, { mood = 'happy' } = {}) {
  if (p.kind === 'dog') return dogSVG(p, { mood });
  if (p.kind === 'axolotl') return axolotlSVG(p, { mood });
  if (p.kind === 'ambulance') return ambulanceSVG(p, { mood });
  if (p.kind === 'pig') return pigPetSVG(p, { mood });
  if (p.kind === 'flower') return flowerPetSVG(p, { mood });
  if (p.kind === 'rabbit') return rabbitSVG(p, { mood });
  if (p.kind === 'hamster') return hamsterSVG(p, { mood });
  if (p.kind === 'bird') return birdSVG(p, { mood });
  if (p.kind === 'rare') return rareSVG(p, { mood });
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
  if (m.has('tuxedo')) bodyMarks += `<path d="M26 48 H54 L48 62 Q43 74 40 80 Q37 74 32 62Z" fill="#fff"/>`;
  if (m.has('tortie')) bodyMarks += `<ellipse cx="28" cy="58" rx="6" ry="4" fill="#c9783c"/><ellipse cx="52" cy="70" rx="5" ry="4" fill="#d98a48"/><ellipse cx="44" cy="54" rx="4" ry="3" fill="#b8693a"/>`;
  const belly = darkFace ? '' : `<ellipse cx="40" cy="72" rx="7" ry="7.5" fill="${p.light}"/>`;
  const pawC = m.has('point') ? p.dark : m.has('panda') ? '#3a3436' : m.has('saddle') || m.has('whitebody') || m.has('tuxedo') || m.has('mitts') || m.has('urajiro') ? p.light : p.base;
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
  if (m.has('tuxedo')) headMarks += `<path d="M24 56 Q40 46 56 56 Z" fill="#fff"/><ellipse cx="41.5" cy="45.6" rx="2.6" ry="2" fill="#fff"/>`;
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

// ---------- treats (bought with coins, up to 3 feeds a day) ----------
export const TREATS = [
  { id: 'bone-biscuit', name: 'Bone biscuit', coins: 40, hearts: 2 },
  { id: 'fish-cracker', name: 'Fishy cracker', coins: 40, hearts: 2 },
  { id: 'berry-milk', name: 'Strawberry milk', coins: 60, hearts: 3 },
  { id: 'honey-cookie', name: 'Honey paw cookie', coins: 90, hearts: 4 },
  { id: 'pupcake', name: 'Party pupcake', coins: 150, hearts: 6 },
  { id: 'lifesaver', name: 'Lifesaver Candy', coins: 75, hearts: 3 },
];
const T = '#6b4a3f';
const ts = (w = 2) => `stroke="${T}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const TREAT_ART = {
  lifesaver: () => `<svg viewBox="0 0 48 40"><circle cx="24" cy="21" r="14" fill="#fff" ${ts()}/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M24 21 L${(24 + 14 * Math.cos(k * Math.PI / 3)).toFixed(1)} ${(21 + 14 * Math.sin(k * Math.PI / 3)).toFixed(1)} A14 14 0 0 1 ${(24 + 14 * Math.cos((k + 0.5) * Math.PI / 3)).toFixed(1)} ${(21 + 14 * Math.sin((k + 0.5) * Math.PI / 3)).toFixed(1)}Z" fill="#ff5c7a"/>`).join('')}<circle cx="24" cy="21" r="14" fill="none" ${ts()}/><circle cx="24" cy="21" r="5.5" fill="#fff8f0" ${ts(1.8)}/><path d="M15 12 q3 -3 7 -3.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
  'bone-biscuit': () => `<svg viewBox="0 0 48 40"><path d="M10 14 a6 6 0 1 1 8 -4 H30 a6 6 0 1 1 8 4 a6 6 0 1 1 -8 8 H18 a6 6 0 1 1 -8 -8Z" transform="translate(0 6)" fill="#f2c27e" ${ts()}/><circle cx="20" cy="22" r="1.4" fill="#c98b56"/><circle cx="28" cy="20" r="1.4" fill="#c98b56"/><path d="M22 26 Q24 28 26 26" stroke="${T}" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`,
  'fish-cracker': () => `<svg viewBox="0 0 48 40"><path d="M6 20 Q18 6 32 14 L42 8 L40 20 L42 32 L32 26 Q18 34 6 20Z" fill="#ffb35c" ${ts()}/><circle cx="14" cy="18" r="2" fill="${T}"/><path d="M20 14 Q23 20 20 26 M25 15 Q28 20 25 25" stroke="#e08a3a" stroke-width="1.6" fill="none"/><ellipse cx="11" cy="23" rx="2.4" ry="1.4" fill="#ff8fab" opacity=".6"/></svg>`,
  'berry-milk': () => `<svg viewBox="0 0 48 40"><path d="M16 8 H32 V12 L35 18 V36 H13 V18 L16 12Z" fill="#ffd6e2" ${ts()}/><path d="M13 22 H35" stroke="#fff" stroke-width="2.4"/><path d="M22 28 a3 3 0 0 1 4 -3 a3 3 0 0 1 2 5 l-3 3 l-3 -3Z" fill="#ff6b8b"/><path d="M28 8 L32 1" stroke="#8fd3ff" stroke-width="3" stroke-linecap="round"/><rect x="16" y="6" width="16" height="4" rx="1.5" fill="#ff8fb1" ${ts(1.6)}/></svg>`,
  'honey-cookie': () => `<svg viewBox="0 0 48 40"><circle cx="24" cy="22" r="15" fill="#e8b86a" ${ts()}/><circle cx="24" cy="22" r="11" fill="#f2c983"/><ellipse cx="24" cy="26" rx="5" ry="4" fill="#a8743a"/><circle cx="17.5" cy="19" r="2.4" fill="#a8743a"/><circle cx="21.5" cy="15.5" r="2.4" fill="#a8743a"/><circle cx="26.5" cy="15.5" r="2.4" fill="#a8743a"/><circle cx="30.5" cy="19" r="2.4" fill="#a8743a"/><path d="M34 9 Q38 6 40 10 Q42 14 38 15" fill="#ffd34e" ${ts(1.4)}/></svg>`,
  pupcake: () => `<svg viewBox="0 0 48 40"><path d="M12 22 H36 L33 37 H15Z" fill="#8fd3ff" ${ts()}/><path d="M18 22 L19 37 M24 22 V37 M30 22 L29 37" stroke="#5fb4e6" stroke-width="1.4"/><path d="M10 23 Q8 14 16 12 Q18 4 26 6 Q34 6 34 13 Q41 15 38 23Z" fill="#fff0f5" ${ts()}/><circle cx="24" cy="5" r="3.4" fill="#ff6b8b" ${ts(1.4)}/><path d="M15 17 l2 -1 M22 12 l1 2 M30 16 l2 1 M27 19 l-1 2 M19 20 l2 0" stroke="#ff8fb1" stroke-width="1.8" stroke-linecap="round"/><path d="M20 30 a2 2 0 0 1 4 0 a2 2 0 0 1 4 0 q0 3 -4 5 q-4 -2 -4 -5Z" fill="#fff" opacity=".8"/></svg>`,
};
export const treatSVG = (id) => (TREAT_ART[id] || TREAT_ART['bone-biscuit'])();

// ---------- pet beds (furniture, bought with hearts) ----------
export const PET_BEDS = [
  { id: 'petbed-donut', name: 'Donut cushion pet bed', set: null, group: 'petbeds', kind: 'floor', hearts: 25, w: 15 },
  { id: 'petbed-strawberry', name: 'Strawberry pet bed', set: null, group: 'petbeds', kind: 'floor', hearts: 30, w: 15 },
  { id: 'petbed-box', name: 'Cosy box pet bed', set: null, group: 'petbeds', kind: 'floor', hearts: 15, w: 15 },
  { id: 'petbed-cloud', name: 'Cloud pet bed', set: null, group: 'petbeds', kind: 'floor', hearts: 35, w: 16 },
  { id: 'petbed-teacup', name: 'Teacup pet bed', set: null, group: 'petbeds', kind: 'floor', hearts: 40, w: 15 },
  { id: 'petbed-bowl', name: 'Bubble bowl axolotl bed', set: null, group: 'petbeds', kind: 'floor', hearts: 35, w: 15 },
  { id: 'petbed-stretcher', name: 'ER stretcher pet bed', set: null, group: 'petbeds', kind: 'floor', hearts: 45, w: 17 },
  { id: 'petbed-gothic', name: 'Gothic bat-wing pet bed', set: null, group: 'petbeds', kind: 'floor', hearts: 45, w: 17 },
];
const sh = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3" fill="rgba(107,74,63,.16)"/>`;
PET_BEDS.push(HAY_BED, FL_PET_BED);
export const PET_BED_ART = {
  ...HAY_BED_ART,
  'petbed-bowl': () => `<svg viewBox="0 0 80 60">${sh(40, 56, 30)}<path d="M10 30 Q10 54 40 54 Q70 54 70 30 Z" fill="#cdeeff" fill-opacity=".85" ${st(2)}/><path d="M12 36 Q40 42 68 36" stroke="#7cc8f0" stroke-width="2" fill="none"/>
    <ellipse cx="40" cy="30" rx="30" ry="6" fill="#eaf8ff" ${st(2)}/><path d="M24 50 Q22 44 26 42 M30 52 Q30 46 33 44" stroke="#7cc47a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="44" cy="50" rx="7" ry="2.4" fill="#f2d9b0" ${st(1)}/>${[[50, 22, 2.4], [56, 14, 1.8], [46, 10, 1.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".7" stroke="#7cc8f0" stroke-width="1"/>`).join('')}
    <path d="M18 34 Q20 46 28 50" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/></svg>`,
  // Comfy between emergency calls: a little stretcher with a blanket, pillow and heart monitor.
  'petbed-stretcher': () => `<svg viewBox="0 0 90 58">${sh(45, 54, 36)}
    <path d="M14 40 L10 52 M76 40 L80 52 M30 40 L28 52 M60 40 L62 52" ${st(2)}/><circle cx="10" cy="53" r="2.6" fill="#9aa3b5" ${st(1.2)}/><circle cx="80" cy="53" r="2.6" fill="#9aa3b5" ${st(1.2)}/>
    <rect x="8" y="34" width="74" height="8" rx="3" fill="#cfd6e2" ${st(2)}/><rect x="10" y="26" width="70" height="10" rx="4" fill="#fff" ${st(2)}/>
    <path d="M30 26 Q52 22 78 26 V36 H30Z" fill="#ffc9d9" ${st(1.8)}/><path d="M42 26 V36 M54 25 V36 M66 25 V36" stroke="#ff9fbd" stroke-width="1.4"/>
    <rect x="12" y="20" width="18" height="10" rx="5" fill="#fff" ${st(1.8)}/><path d="M52 31 h4 v-3 h3 v3 h4 v3 h-4 v3 h-3 v-3 h-4Z" fill="#ff5c7a"/>
    <rect x="70" y="2" width="18" height="14" rx="3" fill="#3d4a5c" ${st(1.6)}/><path d="M72 10 h4 l2 -4 l2 7 l2 -3 h4" stroke="#8fe0a0" stroke-width="1.4" fill="none"/><path d="M79 16 V26" ${st(1.6)}/></svg>`,
  'petbed-gothic': () => `<svg viewBox="0 0 90 58">${sh(45, 54, 36)}
    <path d="M14 30 Q2 22 2 10 Q8 16 12 13 Q12 20 18 18 Q16 24 22 26Z M76 30 Q88 22 88 10 Q82 16 78 13 Q78 20 72 18 Q74 24 68 26Z" fill="#2e2236" ${ts(1.8)}/>
    <path d="M10 30 Q10 52 45 52 Q80 52 80 30 Q62 38 45 38 Q28 38 10 30Z" fill="#4a2a66" ${ts(2.4)}/>
    <ellipse cx="45" cy="30" rx="35" ry="10" fill="#6b3f8f" ${ts(2)}/><ellipse cx="45" cy="31" rx="27" ry="6.4" fill="#8f5fb8"/>
    <path d="M14 40 Q20 44 26 40 Q32 44 38 40 Q44 44 50 40 Q56 44 62 40 Q68 44 76 40" stroke="#e8d3ff" stroke-width="1.6" fill="none" stroke-dasharray="2 2"/>
    <path d="M32 30 a3 3 0 0 1 5 -1.4 a3 3 0 0 1 5 1.4 q0 3 -5 6 q-5 -3 -5 -6Z" fill="#ff8fb5" opacity=".9" transform="translate(5 -3)"/>
    <path d="M60 14 A6 6 0 1 0 64 24 A4.6 4.6 0 1 1 60 14Z" fill="#fff3b0" ${ts(1.2)}/>
    <circle cx="45" cy="47" r="2.6" fill="#ffd36e" ${ts(1)}/></svg>`,
  'petbed-donut': () => `<svg viewBox="0 0 80 48">${sh(40, 44, 34)}<ellipse cx="40" cy="30" rx="36" ry="14" fill="#e8b86a" ${ts(2.4)}/>
    <path d="M6 28 Q8 16 40 15 Q72 16 74 28 Q70 22 62 26 Q56 20 48 25 Q40 19 32 25 Q24 20 18 26 Q10 22 6 28Z" fill="#ff9fc0" ${ts(2)}/>
    <ellipse cx="40" cy="27" rx="20" ry="6.4" fill="#f6dcc0" ${ts(1.8)}/>${[[14, 21, '#fff'], [22, 18, '#8fd3ff'], [58, 18, '#ffe08f'], [66, 21, '#9cd3a8'], [30, 17, '#ffe08f'], [50, 17, '#fff']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="5" height="2" rx="1" fill="${c}" transform="rotate(${x % 3 ? 30 : -30} ${x} ${y})"/>`).join('')}</svg>`,
  'petbed-strawberry': () => `<svg viewBox="0 0 80 54">${sh(40, 50, 32)}<path d="M8 22 Q6 46 40 48 Q74 46 72 22 Q56 30 40 30 Q24 30 8 22Z" fill="#ff6b6b" ${ts(2.4)}/>
    <ellipse cx="40" cy="22" rx="32" ry="9" fill="#fff4ec" ${ts(2)}/><ellipse cx="40" cy="23" rx="24" ry="5.6" fill="#ffd6e2"/>
    ${[[18, 36], [30, 41], [44, 42], [58, 37], [24, 31], [52, 32], [64, 30]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.2" ry="1.8" fill="#ffe08f"/>`).join('')}
    <path d="M30 14 Q34 4 40 10 Q46 4 50 14 Q44 12 40 16 Q36 12 30 14Z" fill="#7cc36a" ${ts(1.6)}/></svg>`,
  'petbed-box': () => `<svg viewBox="0 0 80 54">${sh(40, 50, 32)}<path d="M10 20 L2 10 L24 12Z M70 20 L78 10 L56 12Z" fill="#d9a46a" ${ts(2)}/><rect x="10" y="18" width="60" height="30" rx="3" fill="#e8b97e" ${ts(2.4)}/>
    <path d="M14 22 Q24 14 40 18 Q56 14 66 22 Q56 26 40 24 Q24 26 14 22Z" fill="url(#pbx)" ${ts(1.6)}/><defs><pattern id="pbx" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="4" height="8" fill="#9cd3a8" opacity=".6"/><rect width="8" height="4" fill="#9cd3a8" opacity=".6"/></pattern></defs>
    <path d="M28 34 a3 3 0 0 1 5 -2 a3 3 0 0 1 5 2 q0 4 -5 6 q-5 -2 -5 -6Z" fill="#ff8fb1"/><path d="M46 32 H58 M46 37 H54" stroke="#c98b56" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  'petbed-cloud': () => `<svg viewBox="0 0 84 52">${sh(42, 48, 34)}<path d="M10 40 C0 40 2 26 12 26 C12 14 28 12 32 20 C36 8 54 8 56 20 C62 12 78 16 74 28 C84 30 82 44 72 44 H14 C10 44 8 42 10 40Z" fill="#fff" ${ts(2.4)}/>
    <ellipse cx="42" cy="33" rx="22" ry="6" fill="#e6eefc" ${ts(1.6)}/><path d="M66 10 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2Z" fill="#ffe08f" ${ts(1)}/><circle cx="20" cy="34" r="2.6" fill="#ffd6e2"/><circle cx="64" cy="36" r="2.6" fill="#ffd6e2"/></svg>`,
  'petbed-teacup': () => `<svg viewBox="0 0 84 56">${sh(40, 52, 34)}<ellipse cx="40" cy="48" rx="34" ry="6" fill="#fff" ${ts(2)}/>
    <path d="M70 22 Q84 22 82 32 Q80 40 66 38" fill="none" stroke="${T}" stroke-width="7" stroke-linecap="round"/><path d="M70 22 Q84 22 82 32 Q80 40 66 38" fill="none" stroke="#bfe3ff" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M8 20 Q8 46 40 47 Q72 46 72 20Z" fill="#bfe3ff" ${ts(2.4)}/><ellipse cx="40" cy="20" rx="32" ry="8" fill="#fff8ee" ${ts(2)}/><ellipse cx="40" cy="21" rx="24" ry="4.6" fill="#ffd6e2"/>
    ${[[20, 34], [40, 38], [58, 33]].map(([x, y]) => `<path d="M${x} ${y} a2 2 0 0 1 3 -1 a2 2 0 0 1 3 1 q0 3 -3 4 q-3 -1 -3 -4Z" fill="#ff8fb1"/>`).join('')}</svg>`,
};

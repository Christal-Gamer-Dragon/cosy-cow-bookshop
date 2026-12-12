// What lives in the park pond: fish to cook in the restaurant kitchen, and odd finds that turn up on the line.
// Plain data and art only (no imports), so the crop helpers can treat fish like produce for recipes.
const O = '#6b4a3f';
const st = (w = 1.8) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// zone: how wide the green part of the reel bar is (a share of the bar). weight: how often it bites.
// night: only bites after dark. rain: bites more on rainy days.
export const FISH = [
  { id: 'minnow', kind: 'fish', name: 'Silver minnows', one: 'minnow', many: 'minnows', value: 30, zone: 0.34, weight: 30 },
  { id: 'perch', kind: 'fish', name: 'Sunny perch', one: 'perch', many: 'perch', value: 55, zone: 0.28, weight: 24 },
  { id: 'catfish', kind: 'fish', name: 'Whiskery catfish', one: 'catfish', many: 'catfish', value: 110, zone: 0.22, weight: 12, rain: true },
  { id: 'trout', kind: 'fish', name: 'Rainbow trout', one: 'trout', many: 'trout', value: 90, zone: 0.22, weight: 14 },
  { id: 'carp', kind: 'fish', name: 'Golden carp', one: 'golden carp', many: 'golden carp', value: 160, zone: 0.15, weight: 5 },
  { id: 'moonfish', kind: 'fish', name: 'Moonfish', one: 'moonfish', many: 'moonfish', value: 240, zone: 0.14, weight: 8, night: true },
];
export const fishOf = (id) => FISH.find((f) => f.id === id);

// Odd finds: a little treat on the spot, and a page in your pond log.
export const FINDS = [
  { id: 'boot', name: 'an old boot', hearts: 4, line: 'A frog had moved into it. You leave it a nice rock instead.' },
  { id: 'shell', name: 'a pretty shell', hearts: 3, line: 'Pink inside, like a tiny sunrise.' },
  { id: 'book', name: 'a soggy book', hearts: 8, line: 'It dries out by the bookshop radiator. A first edition, too!' },
  { id: 'bottle', name: 'a message in a bottle', coins: 0.5, line: 'A cow upstream wants a pen pal, and tucked in a coin for the stamp.' },
  { id: 'coin', name: 'an old gold coin', coins: 1, line: 'Shiny! The ducks pretend they were not looking at it.' },
];
export const findOf = (id) => FINDS.find((f) => f.id === id);

const fishShape = (body, fin, belly, extra = '') => `<path d="M30 20 L38 12 Q36 20 38 28Z" fill="${fin}" ${st()}/><path d="M4 20 Q12 8 24 10 Q32 12 31 20 Q32 28 24 30 Q12 32 4 20Z" fill="${body}" ${st()}/><path d="M8 22 Q16 28 27 25" stroke="${belly}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M17 10 Q20 5 24 10" fill="${fin}" ${st(1.4)}/>${extra}<circle cx="11" cy="17" r="2.2" fill="${O}"/><circle cx="11.6" cy="16.4" r=".8" fill="#fff"/>`;
export const FISH_ART = {
  minnow: fishShape('#d9e4ee', '#b9c9d8', '#fff', '<path d="M14 19 H28" stroke="#9fb3c6" stroke-width="1.4"/>'),
  perch: fishShape('#ffd86b', '#ffb04a', '#fff3c4', '<path d="M16 12 V27 M21 11 V28" stroke="#e8a83a" stroke-width="1.6"/>'),
  catfish: fishShape('#b9a48c', '#8f7a63', '#e8dccb', '<path d="M5 21 Q1 24 2 28 M6 22 Q4 27 6 30" stroke="' + O + '" stroke-width="1.2" fill="none"/>'),
  trout: fishShape('#c8e3c0', '#9cc98f', '#fff', '<path d="M8 19 Q18 16 29 19" stroke="#ff8fb1" stroke-width="2.6" fill="none"/><circle cx="18" cy="14" r="1" fill="' + O + '"/><circle cx="23" cy="15" r="1" fill="' + O + '"/>'),
  carp: fishShape('#ffc43d', '#ff9f43', '#fff1b8', '<path d="M14 14 q2 2 4 0 q2 2 4 0 M14 18 q2 2 4 0 q2 2 4 0" stroke="#e88f1a" stroke-width="1.1" fill="none"/>'),
  moonfish: fishShape('#c9c6f5', '#9d97e6', '#fff', '<path d="M22 14 a4 4 0 1 0 3 6 a3 3 0 1 1 -3 -6Z" fill="#fff6b8" stroke="' + O + '" stroke-width="1"/>'),
};
export const FIND_ART = {
  boot: `<path d="M12 6 H24 V22 Q34 22 35 30 V34 H8 V22Z" fill="#a37a5a" ${st()}/><path d="M8 30 H35" ${st(1.4)}/><circle cx="20" cy="12" r="1.2" fill="${O}"/><circle cx="20" cy="17" r="1.2" fill="${O}"/><ellipse cx="30" cy="22" rx="4" ry="3" fill="#8fd16f" ${st(1.2)}/><circle cx="29" cy="21" r=".8" fill="${O}"/>`,
  shell: `<path d="M20 34 L6 16 Q20 2 34 16Z" fill="#ffd6e5" ${st()}/><path d="M20 34 L13 12 M20 34 V8 M20 34 L27 12" stroke="#f7a8c4" stroke-width="1.6"/>`,
  book: `<rect x="7" y="9" width="26" height="24" rx="2" fill="#7fb8e8" ${st()} transform="rotate(-8 20 21)"/><path d="M10 31 q4 3 8 0 q4 3 8 0" stroke="#5aa0d8" stroke-width="1.6" fill="none"/><path d="M28 6 q1 3 0 5 q-1 -2 0 -5Z" fill="#a9d8f0" ${st(1)}/>`,
  bottle: `<rect x="15" y="4" width="10" height="6" rx="1.5" fill="#c49a6c" ${st(1.4)}/><path d="M15 10 H25 Q31 16 31 22 V32 Q31 35 28 35 H12 Q9 35 9 32 V22 Q9 16 15 10Z" fill="#bfe8d6" ${st()}/><rect x="13" y="20" width="14" height="9" rx="1" fill="#fff6e0" ${st(1.1)}/>`,
  coin: `<circle cx="20" cy="20" r="13" fill="#ffd34a" ${st()}/><circle cx="20" cy="20" r="9" fill="none" stroke="#e8a83a" stroke-width="1.6"/><path d="M17 15 h5 a3 3 0 0 1 0 6 h-4 a3 3 0 0 0 0 6 h5" stroke="${O}" stroke-width="1.6" fill="none"/>`,
};
export const pondSVG = (id) => `<svg viewBox="0 0 40 40" class="produce">${FISH_ART[id] || FIND_ART[id] || ''}</svg>`;

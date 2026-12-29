// Your own cow: the shopkeeper of The Dairy Tale. Pick her name and colours, then dress her up with
// hats, glasses, scarves and things to hold. Pieces come from the Moo-tique (for hearts), from story
// chapters, festival quests and the Collection book. She stands behind the bookshop counter, stars in
// the story, and pops into your photos.
import { G, save, changed } from './game.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { COSTUME_WEAR, costumePiece } from './costumes.js?v=202612290040';

const O = '#6b4a3f';
const st = (w = 1.6) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const star = (x, y, r, c = '#ffd86b', w = 1.1) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z" fill="${c}" ${st(w)}/>`;
const hrt = (x, y, s, c) => { const h = s / 2; return `<path d="M${x} ${y + h * 0.9} C${x - h * 1.9} ${y - h * 0.2} ${x - h * 0.9} ${y - h * 1.5} ${x} ${y - h * 0.5} C${x + h * 0.9} ${y - h * 1.5} ${x + h * 1.9} ${y - h * 0.2} ${x} ${y + h * 0.9}Z" fill="${c}" ${st(1.1)}/>`; };

// ---------- colours ----------
export const COATS = [
  { id: 'milk', name: 'Milk', c: '#ffffff' }, { id: 'cream', name: 'Cream', c: '#fff4dc' }, { id: 'blush', name: 'Blush', c: '#ffe6ee' },
  { id: 'lilac', name: 'Lilac', c: '#efe6ff' }, { id: 'mint', name: 'Mint', c: '#e4f7ee' }, { id: 'cocoa', name: 'Cocoa', c: '#c99a76' }, { id: 'night', name: 'Midnight', c: '#3b4672' },
];
export const SPOTS = [
  { id: 'brown', name: 'Brown', c: '#7a5240' }, { id: 'black', name: 'Black', c: '#4a3a3a' }, { id: 'pink', name: 'Pink', c: '#f7a8c4' }, { id: 'lilac', name: 'Lilac', c: '#b9a3ec' },
  { id: 'sky', name: 'Sky', c: '#8fb8ef' }, { id: 'mint', name: 'Mint', c: '#8fd1b0' }, { id: 'butter', name: 'Butter', c: '#ffd36e' }, { id: 'peach', name: 'Peach', c: '#ffb48a' },
];
export const SNOUTS = [{ id: 'pink', name: 'Pink', c: '#ffc9d9' }, { id: 'peach', name: 'Peach', c: '#ffcfb8' }, { id: 'lilac', name: 'Lilac', c: '#e9d2f5' }, { id: 'rose', name: 'Rose', c: '#ff9fbd' }];
const pick = (list, id) => list.find((x) => x.id === id) || list[0];

// ---------- the wardrobe ----------
// how: { shop: hearts } | { guest: dress-up guest id } | { story: chapter id } | { fest: festival id } | { col: page milestone } | { start: true }
export const SLOTS = [['head', 'Hats'], ['face', 'Glasses'], ['neck', 'Neck'], ['held', 'To hold']];
export const WEAR = [
  // hats
  { id: 'bow', name: 'Pink hair bow', slot: 'head', how: { start: true } },
  { id: 'strawhat', name: 'Straw sun hat', slot: 'head', how: { shop: 60 } },
  { id: 'beret', name: 'Artist\'s beret', slot: 'head', how: { shop: 80 } },
  { id: 'bunny', name: 'Bunny ears', slot: 'head', how: { shop: 100 } },
  { id: 'chef', name: 'Chef\'s hat', slot: 'head', how: { shop: 120 } },
  { id: 'flowercrown', name: 'Daisy crown', slot: 'head', how: { story: 'c3' } },
  { id: 'gradcap', name: 'Bookworm cap', slot: 'head', how: { story: 'c10' } },
  { id: 'towel', name: 'Spa towel turban', slot: 'head', how: { story: 'c12' } },
  { id: 'crown', name: 'Golden crown', slot: 'head', how: { col: 'all' } },
  { id: 'earmuffs', name: 'Snowflake earmuffs', slot: 'head', how: { fest: 'winter' } },
  { id: 'witch', name: 'Starry witch hat', slot: 'head', how: { fest: 'spooky' } },
  { id: 'blossom', name: 'Blossom hair clip', slot: 'head', how: { fest: 'blossom' } },
  { id: 'sailor', name: 'Sailor cap', slot: 'head', how: { fest: 'summer' } },
  { id: 'heartband', name: 'Heart headband', slot: 'head', how: { fest: 'sweetheart' } },
  { id: 'party', name: 'Party hat', slot: 'head', how: { fest: 'fair' } },
  { id: 'sunflower', name: 'Sunflower hat', slot: 'head', how: { fest: 'summerfair' } },
  { id: 'acorn', name: 'Acorn cap', slot: 'head', how: { fest: 'harvest' } },
  // glasses
  { id: 'round', name: 'Round reading glasses', slot: 'face', how: { shop: 50 } },
  { id: 'hearts', name: 'Heart sunglasses', slot: 'face', how: { shop: 90 } },
  { id: 'starry', name: 'Star stickers', slot: 'face', how: { shop: 40 } },
  { id: 'monocle', name: 'Detective monocle', slot: 'face', how: { story: 'c6' } },
  { id: 'snorkel', name: 'Snorkel and mask', slot: 'face', how: { story: 'c13' } },
  // neck
  { id: 'ribbon', name: 'Ribbon bow tie', slot: 'neck', how: { start: true } },
  { id: 'scarf', name: 'Stripy scarf', slot: 'neck', how: { shop: 70 } },
  { id: 'bell', name: 'Cow bell', slot: 'neck', how: { shop: 60 } },
  { id: 'pearls', name: 'Pearl necklace', slot: 'neck', how: { shop: 150 } },
  { id: 'apron', name: 'Bookshop apron', slot: 'neck', how: { story: 'c2' } },
  { id: 'cape', name: 'Story cape', slot: 'neck', how: { story: 'c8' } },
  { id: 'stethoscope', name: 'Little stethoscope', slot: 'neck', how: { story: 'c11' } },
  { id: 'lei', name: 'Flower lei', slot: 'neck', how: { col: 5 } },
  // to hold
  { id: 'book', name: 'Favourite book', slot: 'held', how: { start: true } },
  { id: 'cocoa', name: 'Mug of cocoa', slot: 'held', how: { shop: 50 } },
  { id: 'umbrella', name: 'Polka dot umbrella', slot: 'held', how: { shop: 80 } },
  { id: 'bouquet', name: 'Little bouquet', slot: 'held', how: { shop: 70 } },
  { id: 'teacup', name: 'Teacup', slot: 'held', how: { shop: 60 } },
  { id: 'lantern', name: 'Paper lantern', slot: 'held', how: { story: 'c5' } },
  { id: 'popcorn', name: 'Box of popcorn', slot: 'held', how: { story: 'c14' } },
  { id: 'quill', name: 'Granny\'s golden pen', slot: 'held', how: { story: 'c18' } },
  { id: 'camera', name: 'Little camera', slot: 'held', how: { col: 10 } },
  { id: 'balloon', name: 'Heart balloon', slot: 'held', how: { col: 15 } },
  // gifts from the dress-up guests
  ...COSTUME_WEAR,
];
export const wearOf = (id) => WEAR.find((w) => w.id === id);

export function me(s = G.state) {
  if (!s.me || typeof s.me !== 'object') s.me = {};
  const m = s.me;
  if (!m.coat) Object.assign(m, { name: '', coat: 'milk', spot: 'brown', snout: 'pink', made: false });
  m.own = m.own || {}; m.on = m.on || {}; m.waved = m.waved || '';
  for (const w of WEAR) if (w.how.start) m.own[w.id] = m.own[w.id] || 1;
  if (!m.dressed) { m.on = { head: 'bow', neck: 'ribbon', held: 'book' }; m.dressed = 1; }
  return m;
}
export const myName = (s = G.state) => (me(s).name || 'You');
export const owns = (id, s = G.state) => !!me(s).own[id];
// Give a piece (from a story chapter, festival or collection). Returns true if it is new.
export function giveWear(id, s = G.state, quiet = false) {
  const m = me(s); const w = wearOf(id);
  if (!w || m.own[id]) return false;
  m.own[id] = Date.now(); save();
  if (!quiet) setTimeout(() => toast(`👗 A new piece for your cow: <b>${esc(w.name)}</b>! Dress up in ✨ Cosy corner › My cow.`, 4200), 600);
  return true;
}
const howText = (w) => {
  const h = w.how;
  if (h.shop) return `${ico('heart')} ${h.shop}`;
  if (h.guest) return '🎭 Dress-up guest';
  if (h.story) return '📖 Story';
  if (h.fest) return h.fest === 'fair' ? '🎪 Weekend fair quests' : '🎉 Festival quests';
  if (h.col) return h.col === 'all' ? '📖 Full Collection book' : `📖 ${h.col} collection pages`;
  return 'Starter';
};

// ---------- drawing ----------
// Where each kind of piece sits on each cow look (the cow picture is 100 x 112).
const AT = {
  sweet: { head: [50, 19, 1.2], face: [50, 53, 1], neck: [50, 77, 1.25], held: [80, 90, 1] },
  mochi: { head: [50, 22, 1.2], face: [50, 50, 1], neck: [50, 74, 1.3], held: [82, 88, 1] },
  mochiplush: { head: [50, 22, 1.2], face: [50, 47, 0.9], neck: [50, 74, 1.3], held: [80, 88, 1] },
  classic: { head: [50, 23, 1.15], face: [50, 46, 0.85], neck: [50, 72, 1.25], held: [80, 90, 1] },
};
export function pieceArt(id) {
  switch (id) {
    // ---- head (bottom edge at y = 0) ----
    case 'bow': return `<g transform="translate(14 -2) rotate(12)"><path d="M0 0 C-6 -9 -15 -7 -14 0 C-15 7 -6 9 0 0Z M0 0 C6 -9 15 -7 14 0 C15 7 6 9 0 0Z" fill="#ff8fb1" ${st()}/><circle r="3.2" fill="#e8739a" ${st(1.3)}/></g>`;
    case 'strawhat': return `<ellipse cx="0" cy="-3" rx="27" ry="6" fill="#f2d48a" ${st()}/><path d="M-13 -4 Q-14 -18 0 -19 Q14 -18 13 -4Z" fill="#f2d48a" ${st()}/><path d="M-13 -7 Q0 -3 13 -7 L13 -10 Q0 -6 -13 -10Z" fill="#ff8fb1" ${st(1.2)}/><path d="M-20 -3 h4 M-8 -1 h4 M6 -1 h4 M16 -3 h4" stroke="#d9b25e" stroke-width="1.2"/>`;
    case 'beret': return `<path d="M-17 -2 Q-22 -14 -4 -17 Q18 -19 19 -7 Q17 -1 -17 -2Z" fill="#e0475a" ${st()}/><path d="M-1 -17 q1 -5 4 -6" ${st(2)}/><path d="M-12 -9 Q0 -14 12 -11" stroke="#fff" stroke-width="1.4" fill="none" opacity=".5"/>`;
    case 'bunny': return `<path d="M-14 2 Q-17 -20 -11 -30 Q-5 -20 -6 0Z" fill="#fff" ${st()}/><path d="M-12 -2 Q-13 -18 -11 -24 Q-8 -17 -8 -2Z" fill="#ffc9d9"/><path d="M14 2 Q17 -20 11 -30 Q5 -20 6 0Z" fill="#fff" ${st()}/><path d="M12 -2 Q13 -18 11 -24 Q8 -17 8 -2Z" fill="#ffc9d9"/><path d="M-16 2 Q0 -6 16 2" stroke="#ff8fb1" stroke-width="3" fill="none"/>`;
    case 'chef': return `<rect x="-11" y="-9" width="22" height="9" rx="2" fill="#fff" ${st()}/><path d="M-11 -9 C-20 -10 -19 -24 -10 -22 C-9 -31 4 -32 5 -24 C13 -28 20 -18 11 -9Z" fill="#fff" ${st()}/><path d="M-4 -9 v-6 M4 -9 v-6" stroke="#e8dcd0" stroke-width="1.2"/>`;
    case 'flowercrown': return `<path d="M-17 0 Q0 -6 17 0" stroke="#8fd16f" stroke-width="3" fill="none" stroke-linecap="round"/>${[[-14, -2], [-5, -5], [5, -5], [14, -2]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="1.8" ry="3.4" transform="rotate(${a}) translate(0 -3)" fill="#fff" stroke="${O}" stroke-width=".9"/>`).join('')}<circle r="2" fill="#ffd86b" stroke="${O}" stroke-width=".9"/></g>`).join('')}`;
    case 'gradcap': return `<path d="M-11 -4 Q0 1 11 -4 V-11 H-11Z" fill="#4a4a7a" ${st()}/><path d="M-22 -12 L0 -20 L22 -12 L0 -5Z" fill="#5a5a9a" ${st()}/><path d="M0 -12 Q12 -10 15 -2" stroke="#ffd86b" stroke-width="1.6" fill="none"/><circle cx="15" cy="0" r="2.6" fill="#ffd86b" ${st(1)}/>`;
    case 'crown': return `<path d="M-14 0 L-16 -16 L-8 -8 L0 -19 L8 -8 L16 -16 L14 0Z" fill="#ffd86b" ${st()}/><circle cx="0" cy="-5" r="2.4" fill="#ff8fb1" ${st(1)}/><circle cx="-8" cy="-4" r="1.8" fill="#9fd8c4" ${st(1)}/><circle cx="8" cy="-4" r="1.8" fill="#a9c8f5" ${st(1)}/><path d="M-10 -12 l2 2" stroke="#fff" stroke-width="1.4"/>`;
    case 'earmuffs': return `<path d="M-19 4 Q-20 -22 0 -22 Q20 -22 19 4" stroke="#a9c8f5" stroke-width="3.4" fill="none"/><path d="M-19 4 Q-20 -22 0 -22 Q20 -22 19 4" stroke="${O}" stroke-width="1" fill="none" opacity=".5"/>${[-20, 20].map((x) => `<circle cx="${x}" cy="4" r="8" fill="#fff" ${st()}/>${star(x, 4, 4.5, '#a9c8f5', 0.9)}`).join('')}`;
    case 'witch': return `<ellipse cx="0" cy="-3" rx="24" ry="5" fill="#5b3580" ${st()}/><path d="M-12 -5 Q-6 -20 2 -32 Q8 -36 14 -30 Q8 -28 8 -20 L12 -5Z" fill="#5b3580" ${st()}/><path d="M-11 -9 Q0 -6 11 -9 L11 -12 Q0 -9 -11 -12Z" fill="#ffd86b" ${st(1)}/>${star(-2, -20, 3.4)}${star(6, -14, 2.2, '#fff6c2', 0.8)}`;
    case 'blossom': return `<g transform="translate(14 -4)"><path d="M-10 4 Q-4 -2 4 2" stroke="#8a5a3a" stroke-width="2" fill="none"/>${[[0, 0, '#ffc9dc'], [-8, 4, '#fff']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="2.6" ry="4" transform="rotate(${a}) translate(0 -3.6)" fill="${c}" stroke="${O}" stroke-width="1"/>`).join('')}<circle r="1.8" fill="#ff8fb1"/></g>`).join('')}</g>`;
    case 'sailor': return `<path d="M-15 0 Q-16 -14 0 -14 Q16 -14 15 0Z" fill="#fff" ${st()}/><rect x="-17" y="-4" width="34" height="5" rx="2" fill="#5b7fd6" ${st(1.3)}/><path d="M-6 -2 h12" stroke="#fff" stroke-width="1"/><circle cx="0" cy="-10" r="2.4" fill="#e0475a" ${st(1)}/>`;
    case 'heartband': return `<path d="M-17 2 Q-18 -16 0 -17 Q18 -16 17 2" stroke="#ff8fb1" stroke-width="3" fill="none"/>${[-10, 10].map((x) => `<path d="M${x} -14 V-22" ${st(1.2)}/>${hrt(x, -25, 9, '#ff5c7a')}`).join('')}`;
    case 'party': return `<path d="M-9 0 L0 -26 L9 0Z" fill="#a9c8f5" ${st()}/><path d="M-6 -8 L4 -10 M-3 -16 L3 -17" stroke="#ff8fb1" stroke-width="2.4"/><circle cx="0" cy="-27" r="3.4" fill="#ffd86b" ${st(1.2)}/><path d="M-10 0 Q0 3 10 0" ${st(1.2)} fill="none"/>`;
    case 'sunflower': return `<ellipse cx="0" cy="-3" rx="25" ry="5.4" fill="#f2d48a" ${st()}/><path d="M-12 -4 Q-13 -16 0 -17 Q13 -16 12 -4Z" fill="#f2d48a" ${st()}/><g transform="translate(9 -10)">${Array.from({ length: 10 }, (_, i) => `<ellipse rx="2" ry="4.4" transform="rotate(${i * 36}) translate(0 -5)" fill="#ffd93b" stroke="${O}" stroke-width=".9"/>`).join('')}<circle r="3.6" fill="#8a5a3a" stroke="${O}" stroke-width="1"/></g>`;
    case 'acorn': return `<path d="M-14 0 Q-15 -14 0 -15 Q15 -14 14 0 Q0 -4 -14 0Z" fill="#b4835a" ${st()}/><path d="M-11 -5 l4 -5 M-4 -6 l3 -6 M4 -6 l3 -6 M10 -5 l2 -5" stroke="#8a5a3a" stroke-width="1.3"/><path d="M0 -15 q2 -6 6 -6" stroke="#8a5a3a" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="9" cy="-19" rx="4" ry="2" fill="#8fc46c" ${st(1)} transform="rotate(-20 9 -19)"/>`;
    // ---- face (centred between the eyes) ----
    case 'round': return `<circle cx="-15" cy="0" r="8" fill="rgba(255,255,255,.35)" ${st(2.2)}/><circle cx="15" cy="0" r="8" fill="rgba(255,255,255,.35)" ${st(2.2)}/><path d="M-7 -1 Q0 -4 7 -1" ${st(2)} fill="none"/>`;
    case 'hearts': return `${hrt(-15, 0, 18, '#ff5c7a')}${hrt(15, 0, 18, '#ff5c7a')}<path d="M-7 -2 Q0 -5 7 -2" ${st(2)} fill="none"/><path d="M-19 -3 q2 -2 4 -1 M11 -3 q2 -2 4 -1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    case 'starry': return `${star(-22, 10, 4, '#ffd86b', 1)}${star(23, 9, 3.4, '#ff8fb1', 1)}${star(-27, 3, 2, '#a9c8f5', 0.8)}`;
    case 'towel': return `<path d="M-20 4 Q-26 -20 -4 -25 Q14 -32 20 -16 Q24 -4 20 4 Q0 -5 -20 4Z" fill="#fff" ${st()}/><path d="M-20 4 Q0 -6 20 4 L19 -3 Q0 -12 -19 -3Z" fill="#ffc9dc" ${st(1.4)}/><path d="M-12 -7 Q-8 -20 6 -26 M2 -9 Q10 -14 15 -23" stroke="#e3d5dc" stroke-width="1.8" fill="none"/><path d="M8 -27 q10 -6 13 1 q1 7 -8 7" fill="#fff" ${st(1.6)}/>`;
    case 'snorkel': return `<path d="M-25 -9 H25 Q28 -9 28 -5 V3 Q28 10 20 10 H7 Q3 10 0 6 Q-3 10 -7 10 H-20 Q-28 10 -28 3 V-5 Q-28 -9 -25 -9Z" fill="#ff9f6b" ${st()}/><path d="M-22 -5 H22 Q24 -5 24 -2 V2 Q24 6 19 6 H8 Q4 6 0 2 Q-4 6 -8 6 H-19 Q-24 6 -24 2 V-2 Q-24 -5 -22 -5Z" fill="#bfeaf8" fill-opacity=".55" ${st(1.3)}/><path d="M-19 -2 h7 M10 -2 h5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M28 0 Q35 0 34 -12 V-26" stroke="${O}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M28 0 Q35 0 34 -12 V-26" stroke="#ffd36e" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'stethoscope': return `<path d="M-13 -5 Q-12 10 0 11 Q12 10 13 -5 M0 11 V18" stroke="${O}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M-13 -5 Q-12 10 0 11 Q12 10 13 -5 M0 11 V18" stroke="#8fc9f0" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="0" cy="22" r="6" fill="#e8edf5" ${st(1.6)}/><path d="M0 25.5 c-5 -3.5 -3 -7 0 -4.5 c3 -2.5 5 1 0 4.5Z" fill="#ff7d9c"/>`;
    case 'popcorn': return `${[[-7, -10], [0, -13], [7, -10], [-3, -7], [4, -7]].map(([x, y]) => `<path d="M${x - 5} ${y} q0 -5 4 -4 q3 -4 5 0 q4 1 2 5 q-2 4 -6 2 q-5 1 -5 -3Z" fill="#fff3c4" ${st(1.2)}/>`).join('')}<path d="M-11 -5 L-8 15 H8 L11 -5Z" fill="#fff" ${st(1.8)}/><path d="M-6.5 -4 L-5 14 H-1.5 L-2 -4Z M6.5 -4 L5 14 H1.5 L2 -4Z" fill="#ff8f9f"/>`;
    case 'quill': return `<path d="M-5 16 Q-1 6 2 -2" ${st(2)}/><path d="M-2 5 Q-8 -14 4 -28 Q12 -34 12 -26 Q14 -8 2 4 Q-1 8 -2 5Z" fill="#ffd36e" ${st()}/><path d="M0 3 Q4 -12 9 -25 M1 -4 L-3 -10 M4 -11 L0 -17 M4 -8 L10 -13" fill="none" ${st(1.1)}/>`;
    case 'monocle': return `<circle cx="15" cy="0" r="8" fill="rgba(255,255,255,.35)" stroke="#d9a63a" stroke-width="2.4"/><circle cx="15" cy="0" r="8" fill="none" ${st(1)}/><path d="M22 4 Q26 14 22 24" stroke="#d9a63a" stroke-width="1.2" fill="none"/>`;
    // ---- neck (centred on the neck) ----
    case 'ribbon': return `<path d="M0 0 L-11 -6 Q-13 0 -11 6Z M0 0 L11 -6 Q13 0 11 6Z" fill="#ff8fb1" ${st()}/><rect x="-3.2" y="-3.4" width="6.4" height="6.8" rx="2" fill="#e8739a" ${st(1.3)}/>`;
    case 'scarf': return `<path d="M-17 -4 Q0 4 17 -4 L17 3 Q0 11 -17 3Z" fill="#9fd8c4" ${st()}/><path d="M-9 -1 v8 M0 1 v8 M9 -1 v8" stroke="#ff8fb1" stroke-width="2.4"/><path d="M7 4 L10 18 L17 17 L13 3Z" fill="#9fd8c4" ${st()}/><path d="M10 10 l6 -1" stroke="#ff8fb1" stroke-width="2.4"/>`;
    case 'bell': return `<path d="M-16 -3 Q0 5 16 -3" stroke="#e0475a" stroke-width="4" fill="none"/><path d="M-16 -3 Q0 5 16 -3" ${st(1)} fill="none" opacity=".5"/><path d="M-6 3 Q-6 -2 0 -2 Q6 -2 6 3 L8 12 H-8Z" fill="#ffd86b" ${st()}/><circle cx="0" cy="13" r="2" fill="${O}"/><path d="M-3 3 v6" stroke="#fff" stroke-width="1.4" opacity=".7"/>`;
    case 'pearls': return `${Array.from({ length: 9 }, (_, i) => { const t = (i - 4) / 4; return `<circle cx="${t * 15}" cy="${3 - Math.abs(t) * 5 + 4}" r="2.6" fill="#fff" ${st(1)}/>`; }).join('')}${hrt(0, 12, 7, '#ff8fb1')}`;
    case 'apron': return `<path d="M-15 -2 Q0 4 15 -2" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M-12 2 H12 L14 30 Q0 34 -14 30Z" fill="#fff6e8" ${st()}/><path d="M-12 2 H12 L12.4 8 H-12.4Z" fill="#ff8fb1" ${st(1.2)}/><rect x="-6" y="14" width="12" height="9" rx="2" fill="#ffd6e5" ${st(1.2)}/><path d="M-3 18 h6" stroke="${O}" stroke-width="1.2"/>`;
    case 'cape': return `<path d="M-16 -4 Q0 4 16 -4 L22 30 Q0 22 -22 30Z" fill="#9d7bd8" ${st()} opacity=".95"/><path d="M-16 -4 Q0 4 16 -4" stroke="#ffd86b" stroke-width="3" fill="none"/>${star(-10, 16, 3, '#ffd86b', .9)}${star(11, 12, 2.4, '#fff6c2', .8)}${star(2, 22, 2, '#ffd86b', .8)}<circle cx="0" cy="1" r="3" fill="#ffd86b" ${st(1)}/>`;
    case 'lei': return `${Array.from({ length: 9 }, (_, i) => { const t = (i - 4) / 4; const c = ['#ff8fb1', '#ffd86b', '#fff', '#c6a8f0'][i % 4]; return `<g transform="translate(${t * 16} ${6 - Math.abs(t) * 6})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="1.8" ry="3" transform="rotate(${a}) translate(0 -2.4)" fill="${c}" stroke="${O}" stroke-width=".8"/>`).join('')}</g>`; }).join('')}`;
    // ---- held (centred on the hoof, low on the right) ----
    case 'book': return `<g transform="rotate(-8)"><rect x="-8" y="-10" width="16" height="20" rx="2" fill="#a9c8f5" ${st(2)}/><path d="M-4 -5 H4 M-4 0 H4" stroke="#fff" stroke-width="1.6"/>${hrt(0, 5, 5, '#ff8fb1')}</g>`;
    case 'cocoa': return `<path d="M-7 -8 H7 L6 8 Q0 10 -6 8Z" fill="#ffc9d9" ${st()}/><path d="M7 -4 q6 0 5 5 q-1 4 -6 3" ${st(1.6)} fill="none"/><ellipse cx="0" cy="-8" rx="7" ry="2" fill="#7a5240" ${st(1)}/><circle cx="-2" cy="-9" r="2" fill="#fff" ${st(.8)}/><circle cx="2" cy="-10" r="1.8" fill="#fff" ${st(.8)}/><path d="M-3 -13 q-2 -4 0 -7 M3 -13 q2 -4 0 -7" stroke="#c9b8a8" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    case 'umbrella': return `<path d="M0 -6 V18 Q0 22 4 21" ${st(2)} fill="none"/><path d="M-20 -6 Q0 -36 20 -6 Q15 -10 10 -6 Q5 -10 0 -6 Q-5 -10 -10 -6 Q-15 -10 -20 -6Z" fill="#ff8fb1" ${st()}/>${[[-10, -16], [2, -22], [11, -13], [-3, -12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('')}<path d="M0 -27 v-4" ${st(1.6)}/>`;
    case 'bouquet': return `<path d="M-6 2 L0 18 L6 2Z" fill="#fff6e8" ${st()}/><path d="M-3 9 L3 12" stroke="#ff8fb1" stroke-width="2"/>${[[-6, -3, '#ff8fb1'], [5, -4, '#ffd86b'], [0, -9, '#c6a8f0'], [-1, 0, '#fff']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="2.2" ry="3.4" transform="rotate(${a}) translate(0 -2.8)" fill="${c}" stroke="${O}" stroke-width=".9"/>`).join('')}<circle r="1.5" fill="#ffd86b"/></g>`).join('')}`;
    case 'teacup': return `<ellipse cx="0" cy="8" rx="11" ry="3" fill="#fff" ${st(1.4)}/><path d="M-8 -4 H8 Q8 7 0 7 Q-8 7 -8 -4Z" fill="#fff" ${st()}/><path d="M8 -2 q5 0 4 4 q-1 3 -5 2" ${st(1.4)} fill="none"/><ellipse cx="0" cy="-4" rx="8" ry="2" fill="#c9e6a8" ${st(1)}/>${hrt(0, 1.5, 4.5, '#ff8fb1')}`;
    case 'lantern': return `<path d="M0 -22 V-14" ${st(1.6)}/><rect x="-5" y="-15" width="10" height="3" rx="1" fill="#e0475a" ${st(1)}/><ellipse cx="0" cy="-2" rx="9" ry="11" fill="#ffd36e" ${st()}/><path d="M-9 -2 H9 M-8 -7 H8 M-8 3 H8" stroke="#e8a83a" stroke-width="1"/><rect x="-5" y="8" width="10" height="3" rx="1" fill="#e0475a" ${st(1)}/><circle cx="0" cy="-2" r="13" fill="#fff3b0" opacity=".35"/>`;
    case 'camera': return `<rect x="-11" y="-7" width="22" height="15" rx="3" fill="#ffc9d9" ${st()}/><rect x="-5" y="-10" width="8" height="4" rx="1" fill="#ff8fb1" ${st(1.2)}/><circle cx="0" cy="0.5" r="5" fill="#a9c8f5" ${st(1.4)}/><circle cx="-1.4" cy="-1" r="1.4" fill="#fff"/><circle cx="7" cy="-3.5" r="1.2" fill="#ffd86b"/>`;
    case 'balloon': return `<path d="M0 10 Q-4 -2 2 -12" stroke="${O}" stroke-width="1" fill="none"/><g transform="translate(4 -26)">${hrt(0, 0, 22, '#ff8fb1')}<path d="M-5 -6 q2 -2 4 -1" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`;
    default: return costumePiece(id);
  }
}
const SLOT_VIEW = { head: '-30 -36 60 44', face: '-30 -14 60 30', neck: '-24 -10 48 44', held: '-24 -38 48 62' };
const PIECE_VIEW = { 'dg-cape': '-30 -8 60 42', 'dg-phones': '-33 -18 66 48' };
export const wearSVG = (id, size = 46) => { const w = wearOf(id); return w ? `<svg viewBox="${PIECE_VIEW[id] || SLOT_VIEW[w.slot]}" width="${size}" class="mc-piece" aria-hidden="true">${pieceArt(id)}</svg>` : ''; };

// The cow object for the art, in your colours.
export function myCowKind(m = me()) {
  return { id: 'me', name: m.name || 'You', base: pick(COATS, m.coat).c, spot: pick(SPOTS, m.spot).c, snout: pick(SNOUTS, m.snout).c, acc: '' };
}
// Your cow, dressed. on = { head, face, neck, held } overrides what she is wearing (for previews).
export function myCowSVG(mood = 'happy', { m = me(), on = null } = {}) {
  const style = (G.state && G.state.settings.cowStyle) || 'sweet';
  const at = AT[style] || AT.sweet; const wear = on || m.on || {};
  const layer = (slot) => (wear[slot] && wearOf(wear[slot]) ? `<g class="mc-on mc-${slot}" transform="translate(${at[slot][0]} ${at[slot][1]}) scale(${at[slot][2]})">${pieceArt(wear[slot])}</g>` : '');
  const svg = cowSVG(myCowKind(m), mood);
  // The cape goes behind her; everything else on top.
  const caped = wear.neck === 'cape' || wear.neck === 'dg-cape';
  const back = caped ? layer('neck') : '';
  const front = (caped ? '' : layer('neck')) + layer('face') + layer('head') + layer('held');
  let out = svg.replace(/<\/svg>\s*$/, `${front}</svg>`);
  if (back) out = out.replace(/(<ellipse cx="50" cy="10[0-9]"[^>]*\/>)/, `$1${back}`);
  return out;
}

// ---------- actions ----------
export function buyWear(id, s = G.state) {
  const w = wearOf(id); const m = me(s);
  if (!w || !w.how.shop || m.own[id] || s.hearts < w.how.shop) return false;
  s.hearts -= w.how.shop; m.own[id] = Date.now();
  play('yay'); save(); changed('hearts');
  return true;
}
export function putOn(id, s = G.state) {
  const w = wearOf(id); const m = me(s);
  if (!w || !m.own[id]) return false;
  if (m.on[w.slot] === id) delete m.on[w.slot]; else m.on[w.slot] = id;
  play('pat'); save(); changed('mycow');
  return true;
}
// Once a day, a wave from your cow behind the counter leaves a heart.
export function waveHello(s = G.state) {
  const m = me(s); const d = new Date().toDateString();
  if (m.waved === d) return 0;
  m.waved = d; s.hearts += 2; save(); changed('hearts');
  return 2;
}

// ---------- the wardrobe screen ----------
let tab = 'head'; let mode = 'wear';
export function openMyCow(back = null) {
  const s = G.state; const m = me(s);
  const ownedN = WEAR.filter((w) => m.own[w.id]).length;
  const list = WEAR.filter((w) => w.slot === tab);
  const swatches = (list2, key) => `<div class="mc-swatches">${list2.map((c) => `<button class="mc-sw ${m[key] === c.id ? 'on' : ''}" data-col="${key}:${c.id}" style="background:${c.c}" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button>`).join('')}</div>`;
  const body = mode === 'look'
    ? `<label class="mc-name"><span>Her name</span><input id="mcName" maxlength="16" placeholder="Your cow's name" value="${esc(m.name)}"></label>
       <div class="swatch-head">Coat</div>${swatches(COATS, 'coat')}
       <div class="swatch-head">Spots</div>${swatches(SPOTS, 'spot')}
       <div class="swatch-head">Snout</div>${swatches(SNOUTS, 'snout')}
       <p class="hint" style="text-align:center">Her shape follows the cow look in Settings, like every cow in town.</p>`
    : `<div class="mc-tabs">${SLOTS.map(([k, n]) => `<button class="mc-tab ${tab === k ? 'on' : ''}" data-mtab="${k}">${n}</button>`).join('')}</div>
       <div class="mc-grid">${list.map((w) => { const have = !!m.own[w.id]; const on = m.on[w.slot] === w.id; const canBuy = !have && w.how.shop && s.hearts >= w.how.shop;
         return `<button class="mc-cell ${have ? 'have' : 'locked'} ${on ? 'on' : ''}" data-wear="${w.id}">${have || w.how.shop ? wearSVG(w.id, 48) : '<span class="mc-q">?</span>'}<small>${esc(w.name)}</small><i>${on ? 'Wearing ✓' : have ? 'Tap to wear' : canBuy ? `Buy ${ico('heart')} ${w.how.shop}` : howText(w)}</i></button>`; }).join('')}</div>`;
  const md = openModal(`<h2>👗 ${m.name ? esc(m.name) : 'My cow'}</h2>
    <div class="mc-stage"><div class="mc-cow">${myCowSVG('happy')}</div><div class="mc-stage-note">${ownedN} of ${WEAR.length} pieces</div></div>
    <div class="mc-modes"><button class="pill small ${mode === 'wear' ? 'go' : ''}" data-mode="wear">👒 Wardrobe</button><button class="pill small ${mode === 'look' ? 'go' : ''}" data-mode="look">🎨 Name & colours</button></div>
    ${body}
    <p class="hint" style="text-align:center">Buy pieces at the Moo-tique for hearts, or earn them from story chapters, festival quests, dress-up guests and the Collection book. She wears her outfit behind the bookshop counter, in the story and in your photos.</p>
    <div class="btns"><button class="pill" id="mcBack">${back ? 'Back' : 'Done'}</button></div>`);
  md.querySelector('#mcBack').onclick = () => { if (!m.made) { m.made = true; save(); } back ? back() : closeModal(); };
  md.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => { mode = b.dataset.mode; openMyCow(back); }; });
  md.querySelectorAll('[data-mtab]').forEach((b) => { b.onclick = () => { tab = b.dataset.mtab; openMyCow(back); }; });
  md.querySelectorAll('[data-col]').forEach((b) => { b.onclick = () => { const [k, v] = b.dataset.col.split(':'); m[k] = v; m.made = true; play('tap'); save(); changed('mycow'); openMyCow(back); }; });
  const nm = md.querySelector('#mcName');
  if (nm) nm.onchange = () => { m.name = nm.value.trim().slice(0, 16); m.made = true; save(); changed('mycow'); md.querySelector('h2').textContent = `👗 ${m.name || 'My cow'}`; };
  md.querySelectorAll('[data-wear]').forEach((b) => {
    b.onclick = () => {
      const w = wearOf(b.dataset.wear);
      if (m.own[w.id]) { putOn(w.id); openMyCow(back); return; }
      if (w.how.shop) {
        if (s.hearts < w.how.shop) { toast(`You need ${w.how.shop} hearts for the ${esc(w.name.toLowerCase())}.`); return; }
        if (buyWear(w.id)) { putOn(w.id); confetti(30); toast(`👗 You bought the <b>${esc(w.name)}</b>!`); openMyCow(back); }
        return;
      }
      toast(`${esc(w.name)}: ${w.how.guest ? 'make friends with a dress-up guest to get it.' : w.how.story ? 'read more of the story to earn it.' : w.how.fest ? 'finish the festival quests to earn it.' : 'fill more pages of the Collection book to earn it.'}`, 3200);
    };
  });
}

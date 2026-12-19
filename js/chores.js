// Garden chores: now and then a growing pot needs a hand while you're in the garden.
// Shoo a bug, pull a weed or catch the drifting petals. Each chore gives a heart and a little growth,
// and a pot with two chores done is a tidy pot: +1 flower (or crop) at harvest.
// Chores are never a punishment: leave them and nothing goes wrong, you just miss the bonus.
import { G, save, changed } from './game.js?v=202612192300';
import { growth, growMs, slotOpen } from './garden.js?v=202612192300';
import { cropOf } from './crops.js?v=202612192300';
import { play } from './audio.js?v=202612192300';

export const CHORES_FOR_BONUS = 2;
export const CHORE_GROW = 0.02;
export const CHORE_HEARTS = 1;
export const CHORE_MAX_SHOWN = 2;
// taps: how many taps the chore takes (a bug hops once before it flies off, a weed takes three tugs, three petals to catch).
export const CHORES = {
  bug: { icon: '🐛', name: 'Shoo the bug', taps: 2, done: 'Shoo! The bug wriggled away' },
  weed: { icon: '🌿', name: 'Pull the weed', taps: 3, done: 'Pop! Weed pulled' },
  petals: { icon: '🌸', name: 'Catch the petals', taps: 3, done: 'Caught every petal' },
};
export const choreKinds = (slot) => (slot && cropOf(slot.seed) ? ['bug', 'weed'] : ['bug', 'weed', 'petals']);
export const needsChore = (s, slot, i) => !!slot && !!slot.seed && !slot.wilt && growth(slot) < 0.97 && !slot.chore && (slot.chores || 0) < CHORES_FOR_BONUS && slotOpen(s, i);
export const tidy = (slot) => !!slot && (slot.chores || 0) >= CHORES_FOR_BONUS;
export const tidyBonus = (slot) => (tidy(slot) ? 1 : 0);

// Put a chore on one of these pots (indices). Returns the pot index, or -1.
export function addChore(ids, kind) {
  const s = G.state;
  const slots = s.patio.slots;
  if (ids.filter((i) => slots[i] && slots[i].chore).length >= CHORE_MAX_SHOWN) return -1;
  const open = ids.filter((i) => needsChore(s, slots[i], i));
  if (!open.length) return -1;
  const i = open[Math.floor(Math.random() * open.length)];
  const kinds = choreKinds(slots[i]);
  slots[i].chore = kind && kinds.includes(kind) ? kind : kinds[Math.floor(Math.random() * kinds.length)];
  slots[i].choreHits = 0;
  save(); changed('patio');
  return i;
}

// One tap on a pot's chore. Returns null, or { kind, hits, need, done, tidy }.
export function choreTap(i) {
  const s = G.state;
  const slot = s.patio.slots[i];
  if (!slot || !slot.chore || !CHORES[slot.chore]) return null;
  const kind = slot.chore; const need = CHORES[kind].taps;
  slot.choreHits = (slot.choreHits || 0) + 1;
  if (slot.choreHits < need) { play('tap'); save(); return { kind, hits: slot.choreHits, need, done: false, tidy: false }; }
  slot.chore = null; slot.choreHits = 0;
  slot.chores = (slot.chores || 0) + 1;
  s.garden.chores = (s.garden.chores || 0) + 1;
  s.hearts += CHORE_HEARTS;
  const g = growth(slot);
  if (g < 1) slot.planted = Date.now() - Math.min(1, g + CHORE_GROW) * growMs(slot);
  play(tidy(slot) ? 'yay' : 'pat');
  save(); changed('patio'); changed('hearts');
  return { kind, hits: need, need, done: true, tidy: tidy(slot) && slot.chores === CHORES_FOR_BONUS };
}

// The little chore art that sits on a pot. Positions are in % of the pot's own box.
export function choreHTML(slot, i) {
  if (!slot || !slot.chore || !CHORES[slot.chore]) return '';
  const c = CHORES[slot.chore]; const hits = slot.choreHits || 0;
  if (slot.chore === 'petals') {
    const spots = [[18, 26], [80, 18], [70, 44]];
    return spots.slice(hits).map(([x, y], k) => `<span class="chore chore-petal" role="button" data-chore="${i}" style="left:${x}%;top:${y}%;animation-delay:${k * 0.4}s" aria-label="${c.name}">🌸</span>`).join('');
  }
  if (slot.chore === 'weed') return `<span class="chore chore-weed tug${hits}" role="button" data-chore="${i}" aria-label="${c.name}">🌿</span>`;
  return `<span class="chore chore-bug hop${hits}" role="button" data-chore="${i}" aria-label="${c.name}">🐛</span>`;
}

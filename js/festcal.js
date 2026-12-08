// Town-wide seasonal festivals: when they run, and festival tokens.
// No imports here, so the shop, garden, Flower Shop and Pet Shop can all hand out tokens.
// Dates follow the real calendar (months are 1-12, both ends included).
export const FESTIVALS = [
  { id: 'sweetheart', name: 'Sweetheart Book Swap', token: '💌', tokenName: 'love letters', from: [2, 7], to: [2, 14], fx: '💗',
    blurb: 'Cows swap their favourite love stories and leave little letters in the books.' },
  { id: 'blossom', name: 'Blossom Reading Week', token: '🌸', tokenName: 'petals', from: [4, 6], to: [4, 20], fx: '🌸',
    blurb: 'Cherry petals drift through the door, and everyone reads outside under the trees.' },
  { id: 'summer', name: 'Seaside Story Picnic', token: '🐚', tokenName: 'shells', from: [7, 1], to: [7, 15], fx: '🫧',
    blurb: 'Sandy hooves, ice cream and sea stories read aloud on picnic blankets.' },
  { id: 'spooky', name: 'Spooky Story Week', token: '🎃', tokenName: 'pumpkins', from: [10, 18], to: [10, 31], fx: '🦇',
    blurb: 'Katrina Cow hosts candlelit readings of the (not very) scary stories.' },
  { id: 'winter', name: 'Winter Reading Festival', token: '❄️', tokenName: 'snowflakes', from: [12, 1], to: [12, 31], fx: '❄️',
    blurb: 'Snow on the windows, cocoa on the counter, and a book for every cow on the street.' },
];

const md = (d) => (d.getMonth() + 1) * 100 + d.getDate();
export function festivalNow(t = Date.now()) {
  const v = md(new Date(t));
  return FESTIVALS.find((f) => v >= f.from[0] * 100 + f.from[1] && v <= f.to[0] * 100 + f.to[1]) || null;
}
export function festivalDaysLeft(f, t = Date.now()) {
  const d = new Date(t);
  const end = new Date(d.getFullYear(), f.to[0] - 1, f.to[1], 23, 59, 59);
  return Math.max(0, Math.ceil((end - d) / 86400000));
}
export function nextFestival(t = Date.now()) {
  const v = md(new Date(t));
  return FESTIVALS.find((f) => f.from[0] * 100 + f.from[1] > v) || FESTIVALS[0];
}

// Tokens belong to one festival in one year, so each year's festival starts fresh.
export const festKey = (f, t = Date.now()) => `${f.id}-${new Date(t).getFullYear()}`;
export function festState(s) {
  if (!s.fest || typeof s.fest !== 'object') s.fest = { key: '', tokens: 0, earned: 0, dayGift: '', total: 0 };
  return s.fest;
}
// Give n tokens (or one token with the given chance). Returns how many were given.
export function giveTokens(s, n = 1, chance = 1) {
  const f = festivalNow();
  if (!f || n <= 0 || Math.random() >= chance) return 0;
  const st = festState(s);
  const key = festKey(f);
  if (st.key !== key) Object.assign(st, { key, tokens: 0, earned: 0 });
  st.tokens += n; st.earned += n; st.total = (st.total || 0) + n;
  return n;
}

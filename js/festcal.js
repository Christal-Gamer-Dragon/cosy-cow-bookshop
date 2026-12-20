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
  { id: 'summerfair', name: 'Summer Fair', token: '🎡', tokenName: 'fair tickets', from: [8, 8], to: [8, 21], fx: '🎈',
    blurb: 'A big wheel, toffee apples and a book tent on the green. Every cow in town comes to the fair.' },
  { id: 'harvest', name: 'Harvest Lantern Festival', token: '🌾', tokenName: 'wheat sheaves', from: [9, 20], to: [10, 3], fx: '🍂',
    blurb: 'Lanterns in the orchard, pies on every windowsill and harvest tales read under the big moon.' },
  { id: 'spooky', name: 'Spooky Story Week', token: '🎃', tokenName: 'pumpkins', from: [10, 18], to: [10, 31], fx: '🦇',
    blurb: 'Katrina Cow hosts candlelit readings of the (not very) scary stories.' },
  { id: 'winter', name: 'Winter Reading Festival', token: '❄️', tokenName: 'snowflakes', from: [12, 1], to: [12, 31], fx: '❄️',
    blurb: 'Snow on the windows, cocoa on the counter, and a book for every cow on the street.' },
];

// Weekend fairs: every Friday, Saturday and Sunday that no big festival is on, a small fair comes
// to town. There are four, taking turns week by week, so each one comes back about once a month.
// Their stall pieces can only be bought while that fair is on.
export const FAIRS = [
  { id: 'flowershow', weekend: true, name: 'Weekend Flower Show', token: '🌼', tokenName: 'daisies', fx: '🌼',
    blurb: 'Cows bring their prettiest pots to the square, and the best bunch wins a rosette.' },
  { id: 'bakeoff', weekend: true, name: 'Weekend Bake-off', token: '🧁', tokenName: 'cupcakes', fx: '🧁',
    blurb: 'Butterbun judges the town bake-off. Everybody wins a cupcake, even the burnt ones.' },
  { id: 'toyfair', weekend: true, name: 'Weekend Toy Fair', token: '🧸', tokenName: 'teddies', fx: '🎈',
    blurb: 'Tinker sets up stalls of wind-up toys, balloons and a very small carousel.' },
  { id: 'lantern', weekend: true, name: 'Lantern Night Fair', token: '🏮', tokenName: 'lanterns', fx: '✨',
    blurb: 'Paper lanterns over the street, stories by candlelight and cocoa until late.' },
];
export const ALL_FESTIVALS = [...FESTIVALS, ...FAIRS];

const md = (d) => (d.getMonth() + 1) * 100 + d.getDate();
const DAY = 86400000;
// The Friday that starts this weekend (local time), or null on Monday to Thursday.
function fairFriday(d) {
  const back = { 5: 0, 6: 1, 0: 2 }[d.getDay()];
  if (back === undefined) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back);
}
export function festivalNow(t = Date.now()) {
  const d = new Date(t); const v = md(d);
  const big = FESTIVALS.find((f) => v >= f.from[0] * 100 + f.from[1] && v <= f.to[0] * 100 + f.to[1]);
  if (big) return big;
  const fri = fairFriday(d); if (!fri) return null;
  const week = Math.floor((fri.getTime() - fri.getTimezoneOffset() * 60000) / DAY / 7);
  return FAIRS[((week % FAIRS.length) + FAIRS.length) % FAIRS.length];
}
export function festivalDaysLeft(f, t = Date.now()) {
  const d = new Date(t);
  if (f.weekend) return { 5: 3, 6: 2, 0: 1 }[d.getDay()] || 0;
  const end = new Date(d.getFullYear(), f.to[0] - 1, f.to[1], 23, 59, 59);
  return Math.max(0, Math.ceil((end - d) / 86400000));
}
export function nextFestival(t = Date.now()) {
  const v = md(new Date(t));
  return FESTIVALS.find((f) => f.from[0] * 100 + f.from[1] > v) || FESTIVALS[0];
}

// Tokens belong to one festival in one year (one weekend for a fair), so each one starts fresh.
export const festKey = (f, t = Date.now()) => {
  if (!f.weekend) return `${f.id}-${new Date(t).getFullYear()}`;
  const fri = fairFriday(new Date(t)) || new Date(t);
  return `${f.id}-${fri.getFullYear()}-${fri.getMonth() + 1}-${fri.getDate()}`;
};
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

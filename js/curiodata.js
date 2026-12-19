// The Curio corner's treasures: pure data, so the economy can read the bonuses without the DOM.
// Twelve one-of-a-kind keepsakes for spare millions. Each gives hearts once and a small lasting
// bonus: books sell a little more (shop) or the whole bay earns a little more (bay).
export const TREASURES = [
  { id: 'bell', name: 'Brass ship\'s bell', icon: '🔔', cost: 2000000, hearts: 25, perk: 'bay', bonus: 0.02, note: 'Rung on the first ferry that ever came into the bay.' },
  { id: 'globe', name: 'Antique globe', icon: '🌍', cost: 3000000, hearts: 30, perk: 'shop', bonus: 0.01, note: 'Spin it and point: that is where your next book is set.' },
  { id: 'musicbox', name: 'Seashell music box', icon: '🎶', cost: 4500000, hearts: 35, perk: 'bay', bonus: 0.02, note: 'Plays a lullaby the sea cows used to hum.' },
  { id: 'quill', name: 'Golden quill', icon: '🪶', cost: 6000000, hearts: 40, perk: 'shop', bonus: 0.01, note: 'Said to have written the very first cow storybook.' },
  { id: 'telescope', name: 'Lighthouse telescope', icon: '🔭', cost: 8000000, hearts: 45, perk: 'bay', bonus: 0.02, note: 'You can see the bookshop from the top of the hill with it.' },
  { id: 'teaset', name: 'Rosebud tea set', icon: '🫖', cost: 10000000, hearts: 50, perk: 'shop', bonus: 0.01, note: 'Six cups, one teapot, and not a single chip.' },
  { id: 'snowglobe', name: 'Starry snow globe', icon: '🔮', cost: 13000000, hearts: 60, perk: 'bay', bonus: 0.02, note: 'Shake it and a tiny Buttercup Bay gets a snow day.' },
  { id: 'firstbook', name: 'First edition storybook', icon: '📕', cost: 16000000, hearts: 70, perk: 'shop', bonus: 0.01, note: '"The Calf Who Read the Stars", signed by the author.' },
  { id: 'clock', name: 'Grandmother clock', icon: '🕰️', cost: 20000000, hearts: 80, perk: 'bay', bonus: 0.02, note: 'Moos softly on the hour, every hour.' },
  { id: 'tiara', name: 'Clover tiara', icon: '👑', cost: 25000000, hearts: 90, perk: 'shop', bonus: 0.01, note: 'Worn by the first Buttercup Bay carnival queen.' },
  { id: 'eggs', name: 'Jewelled egg', icon: '🥚', cost: 32000000, hearts: 100, perk: 'bay', bonus: 0.03, note: 'Opens to show a tiny golden cow inside.' },
  { id: 'moonstone', name: 'Moonstone cow statue', icon: '🌙', cost: 40000000, hearts: 120, perk: 'shop', bonus: 0.02, note: 'Glows faintly on cosy evenings.' },
];
export const CABINET_BONUS = { hearts: 250, shop: 0.03 }; // a full cabinet: hearts once, and books sell 3% more
const got = (s) => (s && s.curio && s.curio.got) || {};
export const treasureCount = (s) => TREASURES.filter((t) => got(s)[t.id]).length;
export const cabinetFull = (s) => treasureCount(s) === TREASURES.length;
// Books sell this much more (added to the decor multiplier).
export const curioShopBonus = (s) => TREASURES.reduce((t, x) => t + (x.perk === 'shop' && got(s)[x.id] ? x.bonus : 0), 0) + (cabinetFull(s) ? CABINET_BONUS.shop : 0);
// The bay earns this much more (added to the bay multiplier).
export const curioBayBonus = (s) => TREASURES.reduce((t, x) => t + (x.perk === 'bay' && got(s)[x.id] ? x.bonus : 0), 0);

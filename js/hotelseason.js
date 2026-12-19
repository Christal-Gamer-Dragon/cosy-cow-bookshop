// Seasons at the Seaview hotel. The hotel follows the real seasons (seasonal.js): each season dresses the
// building, the rooftop, the lobby, the garden and the beach, and brings its own gameplay:
//  - seasonal guests (about 1 in 4) who come for the season, love its seasonal decor and order its treat,
//  - a seasonal room decor you can only buy during that season (rooms keep it for good),
//  - a seasonal room-service treat on the trolley (tips half as much again),
//  - 5 small seasonal jobs a day around the hotel (watering window boxes, sandcastles, leaf piles, snow),
//  - a season postcard: seasonal stays and jobs fill it for hearts, a boost, and a rooftop trophy to keep.
import { seasonOf, seasonKey } from './seasonal.js?v=202612192254';

// For screenshots on a test server only: ?season=winter shows the hotel in that season.
export function hotelSeason() {
  try {
    const host = location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      const q = new URLSearchParams(location.search).get('season');
      if (HS[q]) return q;
    }
  } catch { /* not in a browser */ }
  return seasonOf();
}
export const hotelSeasonKey = () => { const k = seasonKey(); const s = hotelSeason(); return k.startsWith(s) ? k : `${s}-${k.split('-')[1]}`; };

export const HS = {
  spring: {
    name: 'Spring', icon: '🌸', guest: 'Blossom picnicker', gIcon: '🧺',
    why: 'here for the cherry blossom',
    theme: { id: 'blossom', name: 'Cherry blossom', cost: 300000, wall: '#ffeef4', wall2: '#ffd3e2', bed: '#ffb3cf', icon: '🌸', season: 'spring' },
    treat: { id: 'lemonade', name: 'Strawberry lemonade', icon: '🍓' },
    job: { name: 'Water the window boxes', icon: '🌱', done: '🌷', where: 'rooms', say: 'Watered! The window box bursts into tulips.' },
    trophy: { name: 'Cherry blossom tree', icon: '🌸' },
    look: 'Blossom trees in the garden, tulips on the balconies and petals on the breeze.',
  },
  summer: {
    name: 'Summer', icon: '☀️', guest: 'Summer holidaymaker', gIcon: '👒',
    why: 'here for a week at the beach',
    theme: { id: 'sunny', name: 'Sunny seaside', cost: 300000, wall: '#fff6cf', wall2: '#ffe59a', bed: '#7fd0e8', icon: '🏖️', season: 'summer' },
    treat: { id: 'lolly', name: 'Ice lolly', icon: '🍧' },
    job: { name: 'Build sandcastles on the beach', icon: '🪣', done: '🏰', where: 'beach', say: 'A sandcastle! The calves on the beach cheer.' },
    trophy: { name: 'Striped beach hut', icon: '🏖️' },
    look: 'Palm trees, a busy beach, bunting on the roof and the pool full of swimmers.',
  },
  fall: {
    name: 'Fall', icon: '🍂', guest: 'Leaf peeper', gIcon: '🍂',
    why: 'here to see the golden leaves',
    theme: { id: 'maple', name: 'Maple harvest', cost: 300000, wall: '#fbe6cc', wall2: '#f2c79a', bed: '#e8875a', icon: '🍁', season: 'fall' },
    treat: { id: 'pie', name: 'Pumpkin pie', icon: '🥧' },
    job: { name: 'Rake up the leaf piles', icon: '🍂', done: '✨', where: 'garden', say: 'Raked! A cow jumps in the pile before you tidy it away.' },
    trophy: { name: 'Pumpkin stack', icon: '🎃' },
    look: 'Golden maple trees, pumpkins on the roof and crunchy leaves everywhere.',
  },
  winter: {
    name: 'Winter', icon: '❄️', guest: 'Snow holidaymaker', gIcon: '🧣',
    why: 'here for a snowy seaside break',
    theme: { id: 'chalet', name: 'Snowy chalet', cost: 300000, wall: '#eef4fb', wall2: '#d6e4f2', bed: '#e05a6a', icon: '❄️', season: 'winter' },
    treat: { id: 'socks', name: 'Woolly socks', icon: '🧦' },
    job: { name: 'Sweep the snow off the balconies', icon: '❄️', done: '✨', where: 'rooms', say: 'Swept! The balcony is clear and twinkly.' },
    trophy: { name: 'Snowcow', icon: '⛄' },
    look: 'Snow on the roof, the pool frozen into an ice rink, snowy pines and fairy lights.',
  },
};
export const SEASONS = ['spring', 'summer', 'fall', 'winter'];
export const SEASON_THEMES = SEASONS.map((k) => HS[k].theme);
export const SEASON_TREATS = SEASONS.map((k) => HS[k].treat);

export const SEASON_GUEST_CHANCE = 0.25;
export const SEASON_GUEST_MULT = 1.25; // seasonal guests pay a quarter more
export const TREAT_TIP = 1.5; // the seasonal treat tips half as much again
export const JOBS_PER_DAY = 5;
export const JOB_BONUS = 5; // hearts for all 5 jobs in a day
// The season postcard: points from seasonal stays (2 if she got the seasonal decor) and jobs (1 each).
export const POSTCARD = [
  { pts: 20, hearts: 15, text: '15 hearts' },
  { pts: 50, hearts: 30, boost: 0.1, text: '30 hearts, and every stay pays 10% more for the rest of the season' },
  { pts: 100, hearts: 50, trophy: true, text: '50 hearts and the season\'s trophy for the rooftop, to keep for good' },
];
// Where the garden and beach jobs can appear, in % of the front garden picture (left, top).
export const GARDEN_SPOTS = [[14, 26], [30, 12], [50, 25], [69, 10], [86, 24], [40, 4], [60, 30]];
export const BEACH_SPOTS = [[28, 66], [40, 73], [52, 64], [64, 73], [76, 65], [88, 73], [94, 64]];

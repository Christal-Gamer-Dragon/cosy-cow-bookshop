// The real seasons (US calendar on your device), shared by the whole town: which shelf cows want most,
// the seasonal fruit for the garden, the seasonal book Curious Cows ask about, and how the town looks.
// No imports here, so anything (even the economy) can use it.
export const seasonOf = (t = Date.now()) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'fall', 'fall', 'fall', 'winter'][new Date(t).getMonth()];
export const SEASON_INFO = {
  spring: { name: 'Spring', icon: '🌸', from: 'March', shelf: 'nature', crop: 'strawberries', book: 'puddles',
    town: 'Blossom on the trees and petals on the breeze.', want: 'Cows want Nature books for the new blossom.' },
  summer: { name: 'Summer', icon: '☀️', from: 'June', shelf: 'sea', crop: 'peach', book: 'sandcastle',
    town: 'Long sunny days, bright green grass and butterflies.', want: 'Cows want Sea Adventures for the beach.' },
  fall: { name: 'Fall', icon: '🍂', from: 'September', shelf: 'spooky', crop: 'pear', book: 'harvestmoon',
    town: 'Golden and red trees, and crunchy leaves everywhere.', want: 'Cows want Spooky Stories for the dark evenings.' },
  winter: { name: 'Winter', icon: '❄️', from: 'December', shelf: 'fantasy', crop: 'cranberry', book: 'snowday',
    town: 'Snow on the grass and snowflakes in the air.', want: 'Cows want Fantasy for long snowy nights.' },
};
export const SEASON_ORDER = ['spring', 'summer', 'fall', 'winter'];
export const IN_DEMAND = 0.2; // the season's favourite shelf sells for 20% more
export const seasonShelf = (t = Date.now()) => SEASON_INFO[seasonOf(t)].shelf;
// One key per season: January and February belong to the winter that started in December.
export function seasonKey(t = Date.now()) {
  const d = new Date(t); return `${seasonOf(t)}-${d.getMonth() < 2 ? d.getFullYear() - 1 : d.getFullYear()}`;
}

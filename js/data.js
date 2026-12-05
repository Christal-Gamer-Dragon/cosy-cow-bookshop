import { FURNITURE2, SETS2 } from './furniture2.js?v=202612051506';
// All the static game content for The Dairy Tale.

export const SHELVES = [
  { id: 'picture', name: 'Picture Books', price: 8, cost: 0, colors: ['#f7a8c4', '#ffd36e', '#9fd8a8', '#a9c8f5'] },
  { id: 'silly', name: 'Silly Stories', price: 10, cost: 200, colors: ['#ffd36e', '#ff9e7a', '#c6a8f0', '#8fdccf'] },
  { id: 'mystery', name: 'Mysteries', price: 12, cost: 800, colors: ['#7a6fb0', '#4f7ca8', '#a5577a', '#3f8a7e'] },
  { id: 'romance', name: 'Romance', price: 12, cost: 2000, colors: ['#f48fb1', '#ffb3c7', '#e05f8a', '#ffc9de'] },
  { id: 'history', name: 'History', price: 18, cost: 3500, colors: ['#b4835a', '#8a6a4a', '#c9a46b', '#7d8f5a'] },
  { id: 'fantasy', name: 'Fantasy', price: 16, cost: 5000, colors: ['#9d7bd8', '#6fb8e8', '#e7a1e0', '#7bd3c0'] },
  { id: 'sea', name: 'Sea Adventures', price: 14, cost: 7000, colors: ['#4fa3d1', '#7fd0e8', '#2f7fb0', '#f2e2b8'] },
  { id: 'nature', name: 'Nature', price: 20, cost: 9000, colors: ['#7cbf6a', '#a8d68c', '#5a9e5a', '#d9c27a'] },
  { id: 'crafts', name: 'Arts and Crafts', price: 22, cost: 12000, colors: ['#ff8fa3', '#ffd166', '#6ecbf5', '#b5e48c'] },
  { id: 'drama', name: 'Drama', price: 15, cost: 15000, colors: ['#c0392b', '#e8a0a0', '#8e5a9e', '#f0c27b'] },
  { id: 'spooky', name: 'Spooky Stories', price: 13, cost: 18000, colors: ['#ff9f43', '#6c5b7b', '#3d3d5c', '#a3d977'] },
];

export const RESTOCK_MAX = 10;

// Cow kinds. `shelf` is the shelf whose unlock brings this cow.
export const COWS = [
  { id: 'strawberry', name: 'Strawberry Cow', base: '#ffffff', spot: '#f7a8c4', snout: '#ffc9d9', acc: 'strawberry', fav: 'picture', shelf: 'picture',
    blurb: 'Loves picture books with lots of pink in them.' },
  { id: 'cocoa', name: 'Cocoa Cow', base: '#fffaf3', spot: '#7a5240', snout: '#ffcfc0', acc: 'cookie', fav: 'mystery', shelf: 'picture',
    blurb: 'Always guesses the ending. Always wrong.' },
  { id: 'eevee', name: 'Eevee Cow', base: '#f1fff8', spot: '#a9b8f5', snout: '#ffd6e2', acc: 'starclip', fav: 'picture', shelf: 'picture',
    blurb: 'Makes a wish on every star she finds, even the ones in picture books.' },
  { id: 'banana', name: 'Banana Cow', base: '#fffdf2', spot: '#ffd86b', snout: '#ffd7c2', acc: 'banana', fav: 'silly', shelf: 'silly',
    blurb: 'Reads silly stories out loud to anyone nearby.' },
  { id: 'peach', name: 'Peach Cow', base: '#fffaf5', spot: '#ffb48a', snout: '#ffc9b5', acc: 'peach', fav: 'romance', shelf: 'romance',
    blurb: 'Sighs happily at every last chapter.' },
  { id: 'blueberry', name: 'Blueberry Cow', base: '#fbf9ff', spot: '#b9a3ec', snout: '#ffccd8', acc: 'blueberry', fav: 'fantasy', shelf: 'fantasy',
    blurb: 'Believes in dragons, quietly and firmly.' },
  { id: 'matcha', name: 'Matcha Cow', base: '#fbfff8', spot: '#a8d68c', snout: '#ffd1c9', acc: 'leaf', fav: 'nature', shelf: 'nature',
    blurb: 'Smells faintly of green tea and clover.' },
];

// Rare visitors: they turn up now and then and leave a few extra hearts.
export const RARE_COWS = [
  { id: 'highland', name: 'Highland Cow', rare: true, chance: 0.03, hearts: 5,
    blurb: 'Wandered down from the hills in a flower crown. Very fluffy, very polite.' },
  { id: 'cloud', name: 'Cloud Cow', rare: true, chance: 0.025, hearts: 6,
    blurb: 'Floats in on a puff of cloud and leaves a tiny rainbow behind.' },
  { id: 'bee', name: 'Bumble Cow', rare: true, chance: 0.025, hearts: 6,
    blurb: 'Hums while she reads and always smells a little of honey.' },
  { id: 'golden', name: 'Golden Cow', rare: true, chance: 0.008, hearts: 20,
    blurb: 'The rarest visitor of all. Some say she brings good luck to the whole shop.' },
];

export const CURIOUS = { id: 'curious', name: 'Curious Cow', base: '#ffffff', spot: '#9fb8e8', snout: '#ffc9d9', acc: 'glasses' };

export const BOOKS = [
  { id: 'hay', title: 'Fifty Shades of Hay', genre: 'Arts and crafts', cover: '#e9c46a',
    blurb: 'A very fussy cow repaints her barn and spends the whole book agonising over fifty very slightly different shades of hay.' },
  { id: 'moostery', title: 'Moo-stery Machine', genre: 'Mystery', cover: '#7a6fb0',
    blurb: 'Detective Daisy Moo and her gang roll around the county in a rattly old ice-cream van, solving the case of the stolen prize-winning cheddar before the fair.' },
  { id: 'gatsbeef', title: 'The Great Gats-beef', genre: 'Romance', cover: '#f48fb1',
    blurb: 'A mysterious, very rich bull throws the fanciest hay parties in the county, all to catch the eye of the cow across the creek.' },
  { id: 'gone', title: 'Gone with the Cows', genre: 'Historical', cover: '#b4835a',
    blurb: 'A grand old farm, a great storm in 1861, and one very dramatic cow who swears tomorrow is another hay.' },
  { id: 'lord', title: 'Lord of the Cows', genre: 'Fantasy', cover: '#9d7bd8',
    blurb: 'A small, brave calf must carry a magic cowbell across the Misty Meadows and ring it at the top of Mount Moo.' },
  { id: 'mooby', title: 'Moo-by Dick', genre: 'Sea adventure', cover: '#4fa3d1',
    blurb: 'Captain Moo-hab sails the stormy seas chasing a legendary giant white cow who can swim, and who really does not want to be caught.' },
  { id: 'secret', title: 'The Secret Life of Cows', genre: 'Nature', cover: '#7cbf6a',
    blurb: 'A nature diary of what cows really get up to once the farmer goes to bed: midnight book clubs, secret dance parties and very competitive cloud-watching.' },
  { id: 'milk', title: 'If You Give a Cow Some Milk', genre: 'Bedtime', cover: '#a9c8f5',
    blurb: "If you give a cow some milk, she'll want a cookie, then a blanket, then a story, then just one more story..." },
  { id: 'beefing', title: 'Beefing Around', genre: 'Silly', cover: '#ffd36e',
    blurb: 'Two grumpy bulls hold a very serious feud over who has the shinier nose ring, and the whole farm picks sides.' },
  { id: 'udders', title: 'A Tale of Two Udders', genre: 'Drama', cover: '#c0392b',
    blurb: 'It was the best of times, it was the worst of times: twin cows swap fields for a week and learn the grass is not, in fact, greener.' },
  { id: 'terrifying', title: 'Udderly Terrifying', genre: 'Spooky', cover: '#ff9f43',
    blurb: "Every midnight the milk in Old Barn turns to butter, and nobody knows who's churning. Spooky, but never too spooky." },
];

// Each request: what the cow says, the perfect book, and close books.
export const REQUESTS = [
  { text: 'Help me pick colours for my barn!', perfect: 'hay', close: ['secret'] },
  { text: "I'm redecorating and I need ideas.", perfect: 'hay', close: ['secret', 'beefing'] },
  { text: 'I want a puzzle I can solve before the end.', perfect: 'moostery', close: ['terrifying'] },
  { text: 'Something with clues and a twist, please!', perfect: 'moostery', close: ['terrifying', 'gone'] },
  { text: 'Something to make my heart flutter.', perfect: 'gatsbeef', close: ['gone'] },
  { text: 'A love story with fancy parties, please.', perfect: 'gatsbeef', close: ['udders'] },
  { text: 'A big, sweeping story about the olden days.', perfect: 'gone', close: ['gatsbeef'] },
  { text: 'I love history. Make it dramatic!', perfect: 'gone', close: ['udders'] },
  { text: 'An epic quest with magic!', perfect: 'lord', close: ['mooby'] },
  { text: 'Something with a brave little hero.', perfect: 'lord', close: ['milk'] },
  { text: 'Something to read to my calf at bedtime.', perfect: 'milk', close: ['lord'] },
  { text: 'A soft, sleepy story for a rainy night.', perfect: 'milk', close: ['secret'] },
  { text: 'I need a laugh today.', perfect: 'beefing', close: ['milk'] },
  { text: 'Something silly to cheer up my sister.', perfect: 'beefing', close: ['hay'] },
  { text: 'Tell me something true (ish) about cows.', perfect: 'secret', close: ['beefing'] },
  { text: 'I love learning about nature!', perfect: 'secret', close: ['mooby'] },
  { text: 'A swashbuckling adventure on the high seas!', perfect: 'mooby', close: ['lord'] },
  { text: 'Something with boats. Big boats.', perfect: 'mooby', close: ['secret'] },
  { text: 'Lots of family drama, please.', perfect: 'udders', close: ['beefing'] },
  { text: 'Something about twins? I am a twin!', perfect: 'udders', close: ['gone'] },
  { text: 'Something spooky, but not too spooky.', perfect: 'terrifying', close: ['moostery'] },
  { text: "A ghost story I can read with the lights on.", perfect: 'terrifying', close: ['moostery'] },
];

// Upgrades in the first version (Lucky Clover Doormat and Gardening Gloves come with the second update).
export const UPGRADES = [
  { id: 'bell', name: 'Welcome Bell', what: 'A brass bell and a chalkboard sign outside', effect: 'Cows arrive 3% more often', cost: 40, max: 5 },
  { id: 'cushions', name: 'Comfy Cushions', what: 'Floor cushions to linger on', effect: 'Room for 1 more cow in the shop at once', cost: 30, max: 8 },
  { id: 'tip', name: 'Tip Jar', what: 'A jar on the counter', effect: 'Cows tip 3% more', cost: 15, max: 5 },
  { id: 'churn', name: 'Creamier Churn', what: "A friendly helper minds the till while you're away", effect: 'Away sales 8% faster. The churn still holds one day.', cost: 100, max: 5 },
  { id: 'nook', name: 'Reading Nook Chairs', what: 'Armchairs by the window', effect: '3% chance a cow buys a second book', cost: 120, max: 5 },
  { id: 'cocoa', name: 'Hot Cocoa Bar', what: 'A little drinks counter', effect: 'Sales give a heart 3% more often', cost: 250, max: 10 },
  { id: 'storytime', name: 'Storytime Hour', what: 'A weekly reading event', effect: 'Every 10 minutes a little group of cows arrives together', cost: 100, max: 5 },
  { id: 'glasses', name: 'Reading Glasses Rack', what: 'A spinner of cute reading glasses', effect: 'Curious Cows visit more often, rewards +20%', cost: 60, max: 5 },
];
export const UPGRADE_GROWTH = 1.5;

// Star rating: review points needed for each half star from 1 to 5.
export const STAR_STEPS = [
  { stars: 1, points: 0, mult: 1 },
  { stars: 1.5, points: 20, mult: 1.5 },
  { stars: 2, points: 60, mult: 2 },
  { stars: 2.5, points: 120, mult: 2.6 },
  { stars: 3, points: 200, mult: 3.2 },
  { stars: 3.5, points: 400, mult: 3.3 },
  { stars: 4, points: 700, mult: 3.4 },
  { stars: 4.5, points: 1100, mult: 3.5 },
  { stars: 5, points: 1600, mult: 3.6 },
];

// Apartment furniture. kind: 'floor' items stand on the floor, 'wall' items hang on the wall, 'rug' lies flat.
export const FURNITURE = [
  { id: 'mattress', name: 'Old mattress', set: null, kind: 'floor', hearts: 0, w: 30, starter: true },
  { id: 'crate', name: 'Wooden crate', set: null, kind: 'floor', hearts: 0, w: 13, starter: true },
  { id: 'banana-couch', name: 'Banana couch', set: 'banana', kind: 'floor', hearts: 80, w: 34 },
  { id: 'banana-lamp', name: 'Banana lamp', set: 'banana', kind: 'floor', hearts: 40, w: 10 },
  { id: 'banana-rug', name: 'Banana-peel rug', set: 'banana', kind: 'rug', hearts: 30, w: 30 },
  { id: 'apple-chair-red', name: 'Red apple chair', set: 'orchard', kind: 'floor', hearts: 25, w: 15 },
  { id: 'apple-chair-green', name: 'Green apple chair', set: 'orchard', kind: 'floor', hearts: 25, w: 15 },
  { id: 'apple-pillows', name: 'Apple pillows', set: 'orchard', kind: 'floor', hearts: 10, w: 14 },
  { id: 'apple-rug', name: 'Half-apple rug', set: 'orchard', kind: 'rug', hearts: 20, w: 28 },
  { id: 'pear-cabinet', name: 'Pear cabinet', set: 'orchard', kind: 'floor', hearts: 60, w: 16 },
  { id: 'pear-chair', name: 'Pear swivel chair', set: 'orchard', kind: 'floor', hearts: 30, w: 14 },
  { id: 'daisy-pot', name: 'Daisy pot', set: null, kind: 'floor', hearts: 5, w: 9 },
  { id: 'cow-plush', name: 'Cow plushie', set: null, kind: 'floor', hearts: 20, w: 11 },
  { id: 'heart-garland', name: 'Heart garland', set: null, kind: 'wall', hearts: 12, w: 30 },
  { id: 'wall-clock', name: 'Wall clock', set: null, kind: 'wall', hearts: 15, w: 11 },
  { id: 'cow-portrait', name: 'Framed cow portrait', set: null, kind: 'wall', hearts: 50, w: 16 },
  ...FURNITURE2,
];

export const SETS = [
  { id: 'banana', name: 'Banana set' },
  { id: 'orchard', name: 'Apple and pear orchard set' },
  ...SETS2,
];

export const WALLPAPERS = [
  { id: 'cream', name: 'Cream', hearts: 0 },
  { id: 'mint-gingham', name: 'Mint gingham', hearts: 0 },
  { id: 'blush', name: 'Blush pink', hearts: 0 },
  { id: 'mint', name: 'Mint', hearts: 0 },
  { id: 'butter', name: 'Butter yellow', hearts: 0 },
  { id: 'lavender', name: 'Lavender', hearts: 0 },
  { id: 'sky', name: 'Sky blue', hearts: 0 },
  { id: 'orchard', name: 'Orchard trees', hearts: 30 },
  { id: 'strawberry-gingham', name: 'Strawberry gingham', hearts: 20 },
  { id: 'lemon-stripes', name: 'Lemon stripes', hearts: 20 },
  { id: 'watermelon', name: 'Watermelon pink', hearts: 20 },
  { id: 'polka', name: 'Polka dots', hearts: 15 },
  { id: 'katrina-damask', name: 'Katrina bats and moons', hearts: 30 },
  { id: 'katrina-stars', name: 'Katrina midnight stars', hearts: 25 },
  { id: 'katrina-damask-blue', name: 'Katrina bats and moons (blue-black)', hearts: 30 },
  { id: 'katrina-stars-blue', name: 'Katrina midnight stars (blue-black)', hearts: 25 },
];

export const FLOORS = [
  { id: 'honey', name: 'Honey wood', hearts: 0 },
  { id: 'oak', name: 'Light oak', hearts: 0 },
  { id: 'walnut', name: 'Dark walnut', hearts: 0 },
  { id: 'white-tiles', name: 'White tiles', hearts: 0 },
  { id: 'grey-carpet', name: 'Soft grey carpet', hearts: 0 },
  { id: 'mint-checker', name: 'Mint checker tiles', hearts: 20 },
  { id: 'cherry', name: 'Cherry wood planks', hearts: 20 },
  { id: 'pink-checker', name: 'Pink checker', hearts: 20 },
  { id: 'picnic', name: 'Picnic gingham', hearts: 20 },
  { id: 'katrina-checker', name: 'Katrina lilac checker', hearts: 25 },
  { id: 'katrina-ebony', name: 'Katrina ebony planks', hearts: 20 },
  { id: 'katrina-checker-blue', name: 'Katrina ice-blue checker (blue-black)', hearts: 25 },
  { id: 'katrina-ebony-blue', name: 'Katrina inkwood planks (blue-black)', hearts: 20 },
];

// Words for cloud codes. Four of these plus four digits make a code that is hard to guess.
export const CODE_WORDS = [
  'PEACH', 'APPLE', 'PEAR', 'PLUM', 'LEMON', 'MANGO', 'CHERRY', 'BERRY', 'MELON', 'KIWI', 'FIG', 'GRAPE',
  'CLOVER', 'DAISY', 'TULIP', 'POPPY', 'LILY', 'IRIS', 'ROSE', 'FERN', 'MOSS', 'MAPLE', 'WILLOW', 'ACORN',
  'LANTERN', 'CANDLE', 'TEAPOT', 'MUFFIN', 'COOKIE', 'SCONE', 'BISCUIT', 'WAFFLE', 'PUDDING', 'TOFFEE', 'HONEY', 'BUTTER',
  'MEADOW', 'BARN', 'HAYLOFT', 'PASTURE', 'CREEK', 'HILL', 'ORCHARD', 'GARDEN', 'COTTAGE', 'PORCH', 'GATE', 'FENCE',
  'BOOK', 'PAGE', 'STORY', 'POEM', 'QUILL', 'INK', 'SHELF', 'NOOK', 'BELL', 'CHURN', 'BUCKET', 'RIBBON',
  'CLOUD', 'RAINBOW', 'STAR', 'MOON', 'SUNNY', 'BREEZE', 'PUDDLE', 'SNUGGLE', 'COSY', 'MOO', 'CALF', 'HOOF',
];

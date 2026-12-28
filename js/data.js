import { FURNITURE2, SETS2 } from './furniture2.js?v=202612281838';
import { FURNITURE3, SETS3 } from './furniture3.js?v=202612281838';
import { TV_ROOM } from './axolotl.js?v=202612281838';
import { RAINBOW, SETS_RB } from './rainbow.js?v=202612281838';
import { FLORAL, SETS_FLORAL, FL_WALL, FL_FLOOR } from './floral.js?v=202612281838';
import { DZ_ITEMS, DZ_WALL, DZ_FLOOR, TOY_WALL, TOY_FLOOR, giftItems, DZ_SWALLS, DZ_SFLOORS } from './dzitems.js?v=202612281838';
import { applyTags } from './furntags.js?v=202612281838';
import { GOLDEN, SETS_GD } from './golden.js?v=202612281838';
import { TOWN_WALLS, TOWN_FLOORS } from './townlooks.js?v=202612281838';
import { SWEET_DECOR, SETS_SWEET, SWEET_WALLS, SWEET_FLOORS } from './sweetprizes.js?v=202612281838';
import { CAFE_DECOR, SETS_CAFE } from './cafeprizes.js?v=202612281838';
import { KEEPSAKES, SETS_KP } from './rarecows.js?v=202612281838';
import { CLINIC, SETS_CLINIC } from './rescue.js?v=202612281838';
import { FROST, SETS_FROST, COTTAGE, SETS_COTTAGE } from './ultra.js?v=202612281838';
import { STARGAZE, SETS_SG } from './stargaze.js?v=202612281838';
import { HEART_SETS, SETS_HEART } from './heartsets.js?v=202612281838';
import { ROOM_SETS, SETS_ROOM } from './roomsets.js?v=202612281838';
import { BEDS } from './beds.js?v=202612281838';
import { PET_BEDS } from './pets.js?v=202612281838';
import { PEDESTAL, PLUSHIES, SETS_PL } from './spirits.js?v=202612281838';
import { WINDOWS3 } from './windows3.js?v=202612281838';
// All the static game content for The Dairy Tale.

export const SHELVES = [
  { id: 'picture', name: 'Picture Books', price: 8, cost: 0, colors: ['#f7a8c4', '#ffd36e', '#9fd8a8', '#a9c8f5'] },
  { id: 'silly', name: 'Silly Stories', price: 10, cost: 200, colors: ['#ffd36e', '#ff9e7a', '#c6a8f0', '#8fdccf'] },
  { id: 'mystery', name: 'Mysteries', price: 12, cost: 800, colors: ['#7a6fb0', '#4f7ca8', '#a5577a', '#3f8a7e'] },
  { id: 'romance', name: 'Romance', price: 12, cost: 2000, colors: ['#f48fb1', '#ffb3c7', '#e05f8a', '#ffc9de'] },
  { id: 'history', name: 'History', price: 18, cost: 13000, colors: ['#b4835a', '#8a6a4a', '#c9a46b', '#7d8f5a'] },
  { id: 'fantasy', name: 'Fantasy', price: 16, cost: 19000, colors: ['#9d7bd8', '#6fb8e8', '#e7a1e0', '#7bd3c0'] },
  { id: 'sea', name: 'Sea Adventures', price: 14, cost: 26000, colors: ['#4fa3d1', '#7fd0e8', '#2f7fb0', '#f2e2b8'] },
  { id: 'nature', name: 'Nature', price: 20, cost: 34000, colors: ['#7cbf6a', '#a8d68c', '#5a9e5a', '#d9c27a'] },
  { id: 'crafts', name: 'Arts and Crafts', price: 22, cost: 45000, colors: ['#ff8fa3', '#ffd166', '#6ecbf5', '#b5e48c'] },
  { id: 'drama', name: 'Drama', price: 24, cost: 56000, colors: ['#c0392b', '#e8a0a0', '#8e5a9e', '#f0c27b'] },
  { id: 'spooky', name: 'Spooky Stories', price: 26, cost: 67500, colors: ['#ff9f43', '#6c5b7b', '#3d3d5c', '#a3d977'] },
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
  { id: 'katrina', name: 'Katrina Cow', base: '#3b4672', spot: '#8fa8e6', snout: '#ffd6e2', acc: 'spider-dangle', fav: 'spooky', shelf: 'spooky',
    blurb: 'Inky blue and fond of spooky stories. Her spider friend dangles along on a silver thread.' },
  { id: 'weewoo', name: 'Wee-Woo Cow', base: '#ffffff', spot: '#ffb3c7', snout: '#ffd6e2', acc: 'siren', fav: 'mystery', shelf: 'mystery',
    blurb: 'Zooms in with her siren hat flashing. First on the scene whenever a book needs rescuing.' },
  { id: 'toybox', name: 'Toybox Cow', base: '#ffffff', spot: '#8fc8f0', snout: '#ffd0dc', acc: 'starclip', fav: 'picture', shelf: 'toys', blurb: 'Buys a toy with every book. Squeak squeak!' },
];

// Rare visitors: they turn up now and then and leave a few extra hearts.
// tier: 'rare' (about 1 in 125 customers each, roughly once every 45 minutes of play), 'legendary' (1 in 250 to 333)
// or 'ultra' (1 in 500).
export const RARE_COWS = [
  { id: 'highland', name: 'Highland Cow', rare: true, tier: 'rare', chance: 0.008, hearts: 2,
    blurb: 'Wandered down from the hills in a flower crown. Very fluffy, very polite.' },
  { id: 'cloud', name: 'Cloud Cow', rare: true, tier: 'rare', chance: 0.008, hearts: 2,
    blurb: 'Floats in on a puff of cloud and leaves a tiny rainbow behind.' },
  { id: 'bee', name: 'Bumble Cow', rare: true, tier: 'rare', chance: 0.008, hearts: 2,
    blurb: 'Hums while she reads and always smells a little of honey.' },
  { id: 'marigold', name: 'Marigold Cow', rare: true, tier: 'legendary', chance: 0.004, hearts: 5,
    blurb: 'Arrives in a crown of marigolds that never wilt, humming a soft song for someone she misses.' },
  { id: 'golden', name: 'Golden Cow', rare: true, tier: 'legendary', chance: 0.003, hearts: 8,
    blurb: 'The rarest visitor of all. Some say she brings good luck to the whole shop.' },
  // Ultra Rare: about 1 in 500 customers each. Each brings a whole secret furniture set on her first visit.
  { id: 'pig', name: 'Puddle the Pig', rare: true, tier: 'ultra', chance: 0.002, hearts: 10,
    blurb: 'A round, squishy piglet who naps through every story and still somehow knows how they end. She brought you a whole cosy cottage!' },
  { id: 'penguin', name: 'Frosty the Penguin', rare: true, tier: 'ultra', chance: 0.002, hearts: 10,
    blurb: 'Waddles in from the snow in her fluffiest hoodie, sprinkling tiny crystals wherever she goes.' },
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
  { id: 'hitchhiker', title: "The Hitchhiker's Guide to the Pasture", genre: 'Space', cover: '#3f4a8a',
    blurb: 'A cow is beamed up by friendly aliens who only want to know one thing: why is grass green? A silly, starry trip across the galaxy.' },
  { id: 'butter', title: 'Butter Late Than Never', genre: 'Cookbook', cover: '#f2c94c',
    blurb: "Grandma Moo's secret recipes, from never-fail pancakes to the famous triple-cream birthday cake, with a little family story on every page." },
  { id: 'hoof', title: 'Hoof It!', genre: 'Sports', cover: '#4fbf8f',
    blurb: 'The smallest calf in the herd trains all summer for the County Field Day relay, and learns that teamwork beats speed.' },
  { id: 'poems', title: 'Moo-ving Poems', genre: 'Poetry', cover: '#c9a8f0',
    blurb: 'Short, gentle poems about sunrises, rainy barns and best friends, perfect for reading one at a time with a cup of tea.' },
  // New for the Curious Cow redesign (marked NEW until you peek at them).
  { id: 'pride', title: 'Pride and Pasture', genre: 'Romance', cover: '#e88fb8', added: 2,
    blurb: 'Five sisters, one very proud bull, and a whole season of countryside dances where nobody says what they really mean.' },
  { id: 'hungry', title: 'The Very Hungry Heifer', genre: 'Picture book', cover: '#8fd07a', added: 2,
    blurb: 'On Monday she ate one apple. On Tuesday, two pears. By Sunday she has a tummy ache and a lovely new spotty coat.' },
  { id: 'eighty', title: 'Around the World in Eighty Hays', genre: 'Travel', cover: '#5fb7c9', added: 2,
    blurb: 'A fancy cow bets she can float around the whole world in a hot-air balloon before her eighty bales of hay run out.' },
  { id: 'alice', title: 'Alice in Udderland', genre: 'Fantasy', cover: '#b59ce6', added: 2,
    blurb: 'A curious calf falls down a rabbit hole into a topsy-turvy land of talking teapots, grinning cats and very silly rules.' },
  { id: 'hound', title: 'The Hound of the Haystacks', genre: 'Mystery', cover: '#5b6a8f', added: 2,
    blurb: 'Something howls in the haystacks every foggy night. Detective Moolock Holmes and her loyal sheepdog sniff out the truth.' },
  { id: 'heifers', title: 'Little Heifers', genre: 'Family', cover: '#f0a58a', added: 2,
    blurb: 'Four sisters grow up on an old farm long ago, sharing one warm stall, a lot of squabbles and even more love.' },
  { id: 'jurassic', title: 'Jurassic Farm', genre: 'Dinosaurs', cover: '#6fae5b', added: 2,
    blurb: 'Real dinosaur facts, told by a cow who swears the chickens are their great-great-great grandchildren. She is right!' },
  { id: 'wind', title: 'The Wind in the Meadows', genre: 'Friendship', cover: '#9ccf8f', added: 2,
    blurb: 'A cow, a mole, a toad and a badger mess about in boats on the river and always, always make time for picnics.' },
  { id: 'clover', title: 'The Secret Clover Patch', genre: 'Gardening', cover: '#4fbf7a', added: 2,
    blurb: 'A shy calf finds a locked, forgotten garden behind the barn and brings it back to life, one little seed at a time.' },
  { id: 'cheese', title: 'Trea-cheese Island', genre: 'Pirates', cover: '#e0a63a', added: 2,
    blurb: 'An old map, a parrot who only says "moo" and a ship full of pirate cows hunting for a chest of legendary cheese.' },
  { id: 'knit', title: 'Knit One, Moo Two', genre: 'Crafts', cover: '#f2a7c3', added: 2,
    blurb: 'Easy knitting patterns for scarves, tail warmers and bobble hats, in every colour of the rainbow.' },
  { id: 'chairs', title: 'Moo-sical Chairs', genre: 'Music', cover: '#ff9f6e', added: 2,
    blurb: 'The barnyard band has one big show to play and only six chairs for seven very loud musicians. A toe-tapping giggle.' },
  { id: 'moon', title: 'One Small Step for Cow', genre: 'Space history', cover: '#2f3b74', added: 2,
    blurb: 'The true-ish story of the very first cow to jump over the moon, back in the old days of rockets and big dreams.' },
  { id: 'tea', title: 'The Cow Who Came to Tea', genre: 'Bedtime', cover: '#f7c6d9', added: 2,
    blurb: 'A cow knocks on the door at teatime and eats every bun in the house. A sleepy, giggly read for little ones.' },
  // Seasonal books: Curious Cows ask for them in their season (bookreq.js), and they are only on the shelf then.
  { id: 'puddles', title: 'Splish, Splash, Spring!', genre: 'Spring', cover: '#9fe0b8', added: 3, season: 'spring',
    blurb: 'A little calf jumps in every puddle in the meadow, follows the first bumblebees and wakes up to a field full of blossom.' },
  { id: 'sandcastle', title: 'The Great Sand-Cow-Castle', genre: 'Summer', cover: '#ffd36e', added: 3, season: 'summer',
    blurb: 'The whole herd spends one long sunny day at the beach building the biggest sandcastle the coast has ever seen, before the tide comes in.' },
  { id: 'harvestmoon', title: 'Moo-n Over the Harvest', genre: 'Fall', cover: '#e8843c', added: 3, season: 'fall',
    blurb: 'Crunchy leaves, pumpkin lanterns and a big orange moon. The farm stays up late for the harvest supper, and everyone brings a pie.' },
  { id: 'snowday', title: 'Snow Day at Clover Farm', genre: 'Winter', cover: '#a9d4f5', added: 3, season: 'winter',
    blurb: 'Snow falls overnight, school is closed, and the calves build snow cows, go sledging and warm up with cocoa by the fire.' },
  { id: 'jokes', title: 'Holy Cow! 101 Barn Jokes', genre: 'Jokes', cover: '#ffd84a', added: 2,
    blurb: 'What do you call a cow with no legs? Ground beef! One hundred more groan-worthy jokes, each one quick to read.' },
];

// Each request: what the cow says, the perfect book, and close books.
export const REQUESTS = [
  // Each request has a few clues. The perfect book matches all of them; close books match some.
  { text: "My barn is looking tired. I want something that will give me colour ideas, and maybe make me laugh at how picky I am.", perfect: 'hay', close: ['beefing', 'poems'] },
  { text: "I'm painting my bedroom this weekend and I can't choose between twelve shades of beige. Help! Something creative, please.", perfect: 'hay', close: ['butter', 'secret'] },
  { text: "I want a mystery with a gang of friends, clues to follow, and a road trip. No ghosts, please, they scare me.", perfect: 'moostery', close: ['terrifying', 'hitchhiker'] },
  { text: "I love guessing whodunnit before the last page. Something with a missing prize and a big county fair?", perfect: 'moostery', close: ['gone', 'hoof'] },
  { text: "My best friend just fell in love. She'd adore a romance with glamorous parties and someone mysterious across the water.", perfect: 'gatsbeef', close: ['gone', 'udders'] },
  { text: "I want to swoon! Something fancy and dreamy, with lots of dancing and a secret admirer.", perfect: 'gatsbeef', close: ['poems', 'udders'] },
  { text: "Grandpa loves stories from long ago. A big, dramatic one about an old farm and a terrible storm would be perfect.", perfect: 'gone', close: ['gatsbeef', 'butter'] },
  { text: "I'm studying history at school, but I want a story, not a textbook. Something sweeping and set in the 1800s?", perfect: 'gone', close: ['udders', 'mooby'] },
  { text: "My calf wants an adventure with magic, a long journey over mountains, and a small hero who's very brave.", perfect: 'lord', close: ['mooby', 'hoof'] },
  { text: "I want a quest! A magic object, a dangerous trip and friends who never give up.", perfect: 'lord', close: ['hitchhiker', 'mooby'] },
  { text: "It's bedtime and my little one wants a cosy story that goes round and round and ends with a sleepy yawn.", perfect: 'milk', close: ['poems', 'lord'] },
  { text: "Something soft and gentle to read aloud on a rainy night, with cookies and blankets in it.", perfect: 'milk', close: ['poems', 'butter'] },
  { text: "My sister's grumpy today. I need the silliest book you have, maybe two cows arguing over something ridiculous.", perfect: 'beefing', close: ['hitchhiker', 'hay'] },
  { text: "I want to laugh so hard milk comes out of my nose. Silly feuds, the whole farm taking sides, that kind of thing.", perfect: 'beefing', close: ['hay', 'udders'] },
  { text: "I'm curious what cows get up to at night. Something about nature that's true-ish, but fun too.", perfect: 'secret', close: ['hitchhiker', 'beefing'] },
  { text: "I love watching clouds and learning about the outdoors. A nature book with a cheeky sense of humour?", perfect: 'secret', close: ['poems', 'mooby'] },
  { text: "Ahoy! I want stormy seas, a stubborn captain and a chase that goes on and on.", perfect: 'mooby', close: ['lord', 'hitchhiker'] },
  { text: "I've never seen the ocean. Take me on a big sailing adventure with something huge hiding under the waves.", perfect: 'mooby', close: ['secret', 'lord'] },
  { text: "I'm a twin, and I want a story about siblings swapping places and learning something about each other.", perfect: 'udders', close: ['beefing', 'gone'] },
  { text: "Give me drama! Family secrets, a big swap, and a lesson that the grass isn't always greener.", perfect: 'udders', close: ['gatsbeef', 'gone'] },
  { text: "It's nearly Halloween. I want something spooky in an old barn at midnight, but not too scary to sleep after.", perfect: 'terrifying', close: ['moostery', 'secret'] },
  { text: "A ghost story with a mystery in it? Something creepy happening every night and nobody knows who's doing it.", perfect: 'terrifying', close: ['moostery', 'hitchhiker'] },
  { text: "I stare at the stars every night. I'd love a funny story about space, aliens and big silly questions.", perfect: 'hitchhiker', close: ['secret', 'lord'] },
  { text: "Something out of this world! A trip across the galaxy, but nothing too serious, please.", perfect: 'hitchhiker', close: ['mooby', 'beefing'] },
  { text: "It's my mum's birthday and I want to bake her something special. Recipes with family stories would be perfect.", perfect: 'butter', close: ['milk', 'hay'] },
  { text: "I'm hopeless in the kitchen. I need easy pancakes and a cake that never fails, written by someone kind.", perfect: 'butter', close: ['hay', 'poems'] },
  { text: "Field Day is next week and I'm the slowest in my class. Do you have a story about an underdog who doesn't give up?", perfect: 'hoof', close: ['lord', 'udders'] },
  { text: "My team keeps losing. I want something about sport and friendship, where working together wins the day.", perfect: 'hoof', close: ['beefing', 'lord'] },
  { text: "I only have a few minutes each morning with my tea. Something short and gentle I can read a bit at a time?", perfect: 'poems', close: ['milk', 'butter'] },
  { text: "I want words that feel like a warm blanket: sunrises, rain on the barn roof, and best friends.", perfect: 'poems', close: ['milk', 'secret'] },
];

// Shop upgrades. Each one shows up in the shop scene and grows as it levels (see shopprops.js).
// per: what one level adds. fx(level) says what you have at that level, for the "now -> next" line.
// old: the max level before the overhaul, used to move old saves onto the new levels.
export const UPGRADES = [
  { id: 'tip', name: 'Tip Jar', what: 'A jar on the counter that fills with coins', per: 0.06, costs: [150, 550, 1800], max: 3, old: 5,
    fx: (l) => (l ? `Tips +${l * 6}%` : 'No tips yet') },
  { id: 'cushions', name: 'Comfy Cushions', what: 'A new floor cushion for every level', per: 2, costs: [250, 700, 2250, 6000], max: 4, old: 8,
    fx: (l) => `${4 + l * 2} cows can shop at once` },
  { id: 'glasses', name: 'Reading Glasses Rack', what: 'A spinner that fills with colourful glasses', per: 0.15, costs: [350, 1200, 4000], max: 3, old: 5,
    fx: (l) => (l ? `Curious Cows ${l * 15}% sooner, +${l * 30}% rewards` : 'Curious Cows at the normal pace') },
  { id: 'bell', name: 'Welcome Bell', what: 'A brass bell over the door, then a chalkboard sign and flower pots', per: 0.10, costs: [600, 2000, 7250], max: 3, old: 5,
    fx: (l) => (l ? `Cows come ${l * 10}% more often` : 'Cows come at the normal pace') },
  { id: 'nook', name: 'Reading Nook', what: 'A comfy armchair, a reading lamp, then a rug and cushion', per: 0.05, costs: [700, 2500, 7750], max: 3, old: 5,
    fx: (l) => (l ? `${l * 5}% of cows buy 2 books` : 'Cows buy 1 book') },
  { id: 'churn', name: 'Creamier Churn', what: 'A prize ribbon, a milk crate, then sparkles', per: 0.5, costs: [900, 3000, 9500], max: 3, old: 5,
    fx: (l) => (l ? `Away sales +${l * 50}%, churn holds ${12 + l * 4} hours` : 'Churn holds 12 hours of away sales') },
  { id: 'storytime', name: 'Storytime Hour', what: 'A storybook easel, then bunting, then a pile of picture books', per: 1, costs: [1500, 4750, 15000], max: 3, old: 5,
    fx: (l) => (l ? `${2 + l * 2} cows every ${12 - l * 2} min` : 'No storytime yet') },
  { id: 'fireplace', name: 'Cosy Fireplace', what: 'A crackling fireplace, then a garland, then a log basket', per: 0.05, costs: [1800, 6000, 18000], max: 3, old: 10, from: 'cocoa',
    fx: (l) => (l ? `Sales +${l * 5}%, hearts +${l * 8}%` : 'No fireplace yet') },
  { id: 'tvad', name: 'TV advertisement', what: 'A little TV that plays your shop ad, then a bigger screen and an antenna', per: 0.2, costs: [1200, 4000, 12500], max: 3, old: 3,
    fx: (l) => (l ? `Advertise is ready ${l * 20}% sooner` : 'Advertise at the normal pace') },
];
// Prices are set per level (cheapest first) so each one matches how much it helps.
export const UPGRADE_GROWTH = 1;

// Star rating: review points needed for each half star from 1 to 5, then whole super stars up to 10.
export const STAR_STEPS = [
  { stars: 1, points: 0, mult: 1 },
  { stars: 1.5, points: 20, mult: 1.5 },
  { stars: 2, points: 60, mult: 2 },
  { stars: 2.5, points: 120, mult: 2.6 },
  { stars: 3, points: 200, mult: 3.2 },
  { stars: 3.5, points: 400, mult: 3.5 },
  { stars: 4, points: 700, mult: 3.8 },
  { stars: 4.5, points: 1100, mult: 4.1 },
  { stars: 5, points: 1600, mult: 4.5 },
  // Super stars, a long-term goal after 5 stars.
  { stars: 6, points: 2400, mult: 4.7 },
  { stars: 7, points: 3400, mult: 4.9 },
  { stars: 8, points: 4600, mult: 5.1 },
  { stars: 9, points: 6000, mult: 5.3 },
  { stars: 10, points: 8000, mult: 5.5 },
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
  ...FURNITURE3,
  ...STARGAZE,
  ...BEDS,
  ...PET_BEDS,
  PEDESTAL,
  ...WINDOWS3,
  ...RAINBOW,
  ...GOLDEN,
  TV_ROOM,
  ...CAFE_DECOR,
  ...SWEET_DECOR,
  ...KEEPSAKES,
  ...PLUSHIES,
  ...CLINIC,
  ...FROST,
  ...COTTAGE,
  ...FLORAL,
  ...HEART_SETS,
  ...ROOM_SETS,
  ...DZ_ITEMS,
];
applyTags(FURNITURE);
FURNITURE.push(...giftItems(FURNITURE));

export const SETS = [
  { id: 'banana', name: 'Banana set' },
  { id: 'orchard', name: 'Apple and pear orchard set' },
  ...SETS2,
  ...SETS3,
  ...SETS_SG,
  ...SETS_RB,
  ...SETS_GD,
  ...SETS_CAFE,
  ...SETS_SWEET,
  ...SETS_KP,
  ...SETS_PL,
  ...SETS_CLINIC,
  ...SETS_FROST,
  ...SETS_COTTAGE,
  ...SETS_FLORAL,
  ...SETS_HEART,
  ...SETS_ROOM,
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
  { id: 'galaxy', name: 'Dreamy galaxy', hearts: 30 },
  // Book Fair prizes. You can't buy these, you win them by hosting fairs.
  { id: 'fair-bunting', name: 'Book Fair bunting', hearts: 0, fair: 1 },
  { id: 'fair-stars', name: 'Golden fair stars', hearts: 0, fair: 3 },
  // Rare cow prizes. Pat the cow to win her wallpaper.
  { id: 'rc-tartan', name: 'Highland tartan', hearts: 0, rareCow: 'highland' },
  { id: 'ps-foxfern', name: 'Fox and fern', hearts: 0, petPrize: 'rare-fox' },
  { id: 'ps-clover', name: 'Carrot and clover', hearts: 0, petPrize: 'rare-guinea' },
  { id: 'rc-clouds', name: 'Cloud nine', hearts: 0, rareCow: 'cloud' },
  { id: 'rc-marigold', name: 'Marigold garden', hearts: 0, rareCow: 'marigold' },
  // Legendary spirit gifts. Adopt the spirit to get its wallpaper.
  { id: 'sp-moonmilk', name: 'Moonmilk galaxy swirl', hearts: 0, spirit: 'Moonmilk' },
  { id: 'sp-duskwing', name: 'Duskwing twilight', hearts: 0, spirit: 'Duskwing' },
  { id: 'sp-puffscale', name: 'Puffscale dragon scales', hearts: 0, spirit: 'Puffscale' },
  { id: 'sp-marigold', name: 'Marigold candle glow', hearts: 0, spirit: 'Marigold' },
  { id: 'sp-hexie', name: 'Hexie heart tails', hearts: 0, spirit: 'Hexie' },
  FL_WALL,
  DZ_WALL,
  ...DZ_SWALLS,
  TOY_WALL,
  ...SWEET_WALLS,
  // One for each business and town building, unlocked when it opens (townlooks.js).
  ...TOWN_WALLS,
];

export const FLOORS = [
  { id: 'ps-duckpond', name: 'Duck pond tiles', hearts: 0, petPrize: 'rare-duckling' },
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
  { id: 'stardust', name: 'Stardust carpet', hearts: 25 },
  { id: 'fair-ribbon', name: 'Prize ribbon checker', hearts: 0, fair: 2 },
  { id: 'rc-honeycomb', name: 'Honeycomb tiles', hearts: 0, rareCow: 'bee' },
  { id: 'rc-goldleaf', name: 'Gold leaf parquet', hearts: 0, rareCow: 'golden' },
  FL_FLOOR,
  DZ_FLOOR,
  ...DZ_SFLOORS,
  TOY_FLOOR,
  ...SWEET_FLOORS,
  ...TOWN_FLOORS,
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

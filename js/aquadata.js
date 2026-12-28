// The Buttercup Bay aquarium: its tanks, the animals that live in them, foods, otters, turtles, decor and team.
// Plain data only.
// art: how an animal is drawn (aquaart.js). clue: what a visiting cow says when she is looking for it.
export const SPECIES = [
  { id: 'clown', tank: 'reef', name: 'Clownfish', art: ['fish', '#ff9f43', '#ffd36e', 'stripes'], clue: 'Orange, with white stripes, and it lives in an anemone.', fact: 'Every clownfish knows its own anemone and never moves out.' },
  { id: 'tang', tank: 'reef', name: 'Blue tang', art: ['fish', '#6f9ff0', '#ffd36e', 'plain'], clue: 'Bright blue all over, with a sunny yellow tail.', fact: 'It keeps the coral tidy by nibbling the algae off it.' },
  { id: 'angel', tank: 'reef', name: 'Angelfish', art: ['tall', '#fff3b0', '#ffb3c7', 'bands'], clue: 'Tall and thin, with long, fancy fins.', fact: 'It is so flat it can hide behind a single leaf.' },
  { id: 'seahorse', tank: 'reef', name: 'Seahorse', art: ['seahorse', '#ffb48a', '#ffe08a'], clue: 'It swims standing up and holds on with its tail.', fact: 'Seahorse dads carry the babies in a pouch.' },
  { id: 'lemon', tank: 'kelp', name: 'Lemon fish', art: ['fish', '#ffe066', '#ff9f43', 'plain'], clue: 'Yellow from nose to tail, like something for pancakes.', fact: 'A shoal of them looks like sunshine moving about.' },
  { id: 'mint', tank: 'kelp', name: 'Mint minnow', art: ['slim', '#9fdcc4', '#6cbf9a', 'stripes'], clue: 'Small, slim and green, a bit like toothpaste.', fact: 'Minnows sleep in the kelp, all facing the same way.' },
  { id: 'crab', tank: 'kelp', name: 'Hermit crab', art: ['crab', '#ff8f7a', '#e8d3ff'], clue: 'It carries its house around on its back.', fact: 'When it grows, it goes shopping for a bigger shell.' },
  { id: 'shark', tank: 'kelp', name: 'Leopard shark pup', art: ['shark', '#d9c7ae', '#a88f74'], clue: 'Spotty like a leopard, but it has a fin on top.', fact: 'Leopard sharks are shy and would much rather nap.' },
  { id: 'moon', tank: 'jelly', name: 'Moon jelly', art: ['jelly', '#d9e6ff', '#ffc9dc'], clue: 'See-through and round, like the moon in a puddle.', fact: 'It has no brain, no bones and no worries.' },
  { id: 'lantern', tank: 'jelly', name: 'Lantern jelly', art: ['jelly', '#ffd9a0', '#ff9f6b'], clue: 'It glows warm orange, like a paper lantern.', fact: 'It lights up when somebody hums near the glass.' },
  { id: 'berry', tank: 'jelly', name: 'Berry jelly', art: ['jelly', '#d9b8f5', '#9d7bd8'], clue: 'Purple and wobbly, like pudding.', fact: 'Its trailing arms can grow as long as a bookshelf.' },
  { id: 'nudi', tank: 'jelly', name: 'Sea bunny', art: ['bunny', '#fffaf3', '#6b5a78'], clue: 'White and fluffy looking, with two little ears.', fact: 'It is really a sea slug, but nobody minds.' },
  { id: 'puffer', tank: 'lagoon', name: 'Pink puffer', art: ['round', '#ffb3c7', '#ff8fb1', 'spots'], clue: 'Pink and as round as a ball when it is surprised.', fact: 'It puffs up when it hears a sneeze. Bless you!' },
  { id: 'tangerine', tank: 'lagoon', name: 'Tangerine fish', art: ['fish', '#ff9f43', '#ffd36e', 'spots'], clue: 'Orange, but with white dots, not stripes.', fact: 'People mix it up with the clownfish. It is used to it.' },
  { id: 'betta', tank: 'lagoon', name: 'Lilac betta', art: ['betta', '#c6a8f0', '#9d7bd8'], clue: 'Purple, with a tail like a ball gown.', fact: 'It builds little nests out of bubbles.' },
  { id: 'babyturtle', tank: 'lagoon', name: 'Pond turtle', art: ['turtle', '#8fd3a0', '#c9a06a'], clue: 'Green, slow, and wearing a shell.', fact: 'It loves a warm rock and a long think.' },
  { id: 'octopus', tank: 'deep', name: 'Dumbo octopus', art: ['octopus', '#ffb3a0', '#ff8f7a'], clue: 'It flaps its ears to swim, and it has eight arms.', fact: 'It can read eight pages at once, in theory.' },
  { id: 'angler', tank: 'deep', name: 'Lantern fish', art: ['angler', '#6b6fae', '#fff3b0'], clue: 'It carries its own reading lamp.', fact: 'The lamp on its head never needs a new bulb.' },
  { id: 'ray', tank: 'deep', name: 'Starry ray', art: ['ray', '#7fa3d9', '#fff'], clue: 'Flat like a kite, with stars on its back.', fact: 'It flies through the water rather than swimming.' },
  { id: 'golden', tank: 'deep', name: 'Golden fish', art: ['fish', '#ffd36e', '#fff3b0', 'spots'], clue: 'It shines like a coin at the bottom of a well.', fact: 'They say it brings good luck to bookshops.' },
  { id: 'penguin', tank: 'ice', name: 'Little penguin', art: ['penguin', '#4a5583', '#ffb04a'], clue: 'A bird in a dinner jacket.', fact: 'It gives its best friend a pebble as a present.' },
  { id: 'seal', tank: 'ice', name: 'Snow seal pup', art: ['seal', '#f3f1f5', '#c9c3d3'], clue: 'White, fluffy, and shaped like a cushion.', fact: 'It can nap for twenty hours. An inspiration to us all.' },
  { id: 'narwhal', tank: 'ice', name: 'Narwhal calf', art: ['narwhal', '#a9c8f5', '#fff3d6'], clue: 'A small whale with a unicorn horn.', fact: 'The horn is really one very long tooth.' },
  { id: 'icefish', tank: 'ice', name: 'Snowflake fish', art: ['fish', '#e3f3ff', '#a9d8f5', 'flake'], clue: 'Pale and frosty, with a snowflake on its side.', fact: 'No two have the same snowflake.' },
];
export const speciesOf = (id) => SPECIES.find((x) => x.id === id);
export const GROW_MINS = 40;    // from egg to grown up
export const TANK_ROOM = 6;     // animals in one tank

// The tanks, from the top of the building down. loves: the food that suits everyone in it.
export const TANKS = [
  { id: 'reef', name: 'Coral reef', cost: 0, lvl: 1, egg: 60000, loves: 'flakes', hint: 'Reef fish have small mouths. They like something light and crumbly.' },
  { id: 'kelp', name: 'Kelp forest', cost: 1500000, lvl: 2, egg: 90000, loves: 'greens', hint: 'Everyone in the kelp grew up on salad.' },
  { id: 'jelly', name: 'Moonglow jellies', cost: 2500000, lvl: 3, egg: 130000, loves: 'plankton', hint: 'Jellies eat the tiniest things in the sea.' },
  { id: 'lagoon', name: 'Sunny lagoon', cost: 4000000, lvl: 4, egg: 170000, loves: 'greens', hint: 'The lagoon crowd loves a leafy lunch.' },
  { id: 'deep', name: 'Deep blue', cost: 6000000, lvl: 6, egg: 240000, loves: 'shrimp', hint: 'Down deep, only a proper pink supper will do.' },
  { id: 'ice', name: 'Icy cove', cost: 8000000, lvl: 8, egg: 320000, loves: 'shrimp', hint: 'Cold flippers need a hearty seafood dinner.' },
];
export const FOODS = { flakes: { name: 'Flakes', c: '#ffb86b' }, greens: { name: 'Sea greens', c: '#7cc97a' }, plankton: { name: 'Plankton', c: '#c9f0e0' }, shrimp: { name: 'Shrimp', c: '#ff9fb0' } };
export const HUNGRY_HOURS = 12; // a full tank is empty after this long
export const DIRTY_HOURS = 30;

export const DECOR = [
  { id: 'none', name: 'Just rocks', cost: 0 }, { id: 'castle', name: 'Sandcastle', cost: 200000 }, { id: 'chest', name: 'Treasure chest', cost: 350000 },
  { id: 'books', name: 'Sunken library', cost: 500000 }, { id: 'ship', name: 'Little shipwreck', cost: 700000 }, { id: 'arch', name: 'Moon arch', cost: 900000 },
];

export const OTTERS = [{ id: 'pip', name: 'Pip', c: '#b98a62' }, { id: 'clam', name: 'Clementine', c: '#a5765a' }, { id: 'bisc', name: 'Biscuit', c: '#cda177' }];
export const OTTER_FOODS = { fish: 'a fish', clam: 'a clam', crab: 'a crab cake', urchin: 'a sea urchin' };
export const OTTER_PLAYS = 3; export const OTTER_TOSSES = 5;

// Turtles who need help. Each comes with three things to put right.
export const TURTLE_STEPS = {
  net: { name: 'Untangle', how: 'She swam into some string. Drag every strand off her.' },
  barnacle: { name: 'Barnacles', how: 'Tap each barnacle until it pops off.' },
  scrub: { name: 'Shell wash', how: 'Rub the green off her shell with the sponge.' },
  warm: { name: 'Warm up', how: 'Hold the lamp on until she is in the green, then let go.' },
  snack: { name: 'Feed her', how: 'Drag each bit of sea lettuce to her mouth.' },
  plaster: { name: 'Plasters', how: 'Tap every scratch to put a plaster on it.' },
};
export const SHELLS = [
  { id: 'leaf', name: 'Clover', c: '#8fcf98', d: '#5fa870' }, { id: 'honey', name: 'Honey', c: '#ffd36e', d: '#d99a3e' }, { id: 'rose', name: 'Rosie', c: '#ffb3c7', d: '#e8739a' }, { id: 'sky', name: 'Drizzle', c: '#a9d3f5', d: '#6f9fd0' },
  { id: 'toffee', name: 'Toffee', c: '#d9a873', d: '#a8764a' }, { id: 'plum', name: 'Plum', c: '#c6a8f0', d: '#8f6fc9' }, { id: 'coral', name: 'Coral', c: '#ffab8f', d: '#e0765a' }, { id: 'pebble', name: 'Pebble', c: '#cfc9d6', d: '#978fa3' },
  { id: 'mint', name: 'Peppermint', c: '#a9ebd3', d: '#5fbf9f' }, { id: 'star', name: 'Stardust', c: '#5f6bb0', d: '#ffe08a' },
];
export const shellOf = (id) => SHELLS.find((x) => x.id === id) || SHELLS[0];
export const TURTLE_EVERY = 5 * 60; export const REST_MINS = 30; export const TURTLE_HEARTS = 8;

export const TEAM = [
  { id: 'coral', name: 'Coral', job: 'Feeds the tanks', what: 'No tank ever drops below half full, even while you are away.', cost: 3000000, base: '#fff5f0', spot: '#ffab8f', snout: '#ffd0dc', acc: 'bow' },
  { id: 'suds', name: 'Squeegee', job: 'Cleans the glass', what: 'Keeps every tank at least half sparkling.', cost: 3000000, base: '#f3fbff', spot: '#8fc9f0', snout: '#ffd6e2', acc: 'glasses' },
  { id: 'finn', name: 'Finn', job: 'Shows visitors round', what: 'The ticket box earns a quarter more and holds 24 hours.', cost: 5000000, base: '#fffaf0', spot: '#8fd3bd', snout: '#ffcfc0', acc: 'starclip' },
];
export const ASK_EVERY = 25; export const ASK_MAX = 3; // minutes between visitors with a question
export const MAX_LEVEL = 12; export const xpFor = (l) => 30 + l * 22; export const LEVEL_HEARTS = 15;

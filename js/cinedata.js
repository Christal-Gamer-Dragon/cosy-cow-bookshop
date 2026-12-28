// What the Starlight cinema can show, serve and wear. Films with the same id as in "Find your seat" share its posters.
export const GENRES = { adventure: { name: 'an adventure', c: '#7fc6ea' }, funny: { name: 'something funny', c: '#ffd36e' }, spooky: { name: 'something spooky', c: '#c6a8f0' }, love: { name: 'a love story', c: '#ff9fb8' }, music: { name: 'songs and dancing', c: '#9fdcc4' }, mystery: { name: 'a mystery', c: '#d9b48a' } };
export const FILMS = [
  { id: 'moo', name: 'Moo York Story', g: ['love', 'music'], mins: 12, cost: 0, line: 'Two cows, one big city, and a very slow lift.' },
  { id: 'bake', name: 'The Great Barn Bake Off', g: ['funny', 'music'], mins: 10, cost: 0, line: 'The cake is leaning. Everyone is singing anyway.' },
  { id: 'detective', name: 'The Case of the Missing Milk', g: ['mystery', 'funny'], mins: 12, cost: 0, line: 'The trail of drips leads straight to the cat.' },
  { id: 'snow', name: 'Frozen Pasture', g: ['adventure', 'music'], mins: 14, cost: 250000, line: 'A snow cow comes to life and only wants a warm scarf.' },
  { id: 'love', name: 'Love in the Meadow', g: ['love', 'funny'], mins: 12, cost: 300000, line: 'He brought her a daisy. She ate it. It was perfect.' },
  { id: 'pirate', name: 'Pirates of the Dairy Sea', g: ['adventure', 'funny'], mins: 15, cost: 400000, line: 'The treasure was cheese all along.' },
  { id: 'ghost', name: 'The Friendly Ghost Cow', g: ['spooky', 'love'], mins: 12, cost: 450000, line: 'She only says boo because she cannot say moo.' },
  { id: 'dance', name: 'Moo-sical Nights', g: ['music', 'love'], mins: 14, cost: 500000, line: 'Eight hooves, one dance floor.' },
  { id: 'space', name: 'Cows in Space', g: ['adventure', 'mystery'], mins: 15, cost: 600000, line: 'One small step for a cow, over the moon.' },
  { id: 'dino', name: 'Jurassic Pasture', g: ['adventure', 'spooky'], mins: 15, cost: 700000, line: 'He is very big, and he would like some hay.' },
  { id: 'lighthouse', name: 'The Lighthouse Lamp', g: ['mystery', 'spooky'], mins: 14, cost: 800000, line: 'Someone lights the lamp each night. Nobody has the key.' },
  { id: 'train', name: 'The Midnight Milk Train', g: ['mystery', 'adventure'], mins: 15, cost: 900000, line: 'All aboard. Mind the gap, and mind the goose.' },
  { id: 'otter', name: 'Otterly Yours', g: ['love', 'adventure'], mins: 12, cost: 1000000, line: 'They held paws so they would not drift apart.' },
  { id: 'band', name: 'The Loudest Barn', g: ['music', 'spooky'], mins: 14, cost: 1200000, line: 'The barn plays by itself. It takes requests.' },
  { id: 'goose', name: 'A Goose Too Many', g: ['funny', 'spooky'], mins: 10, cost: 1400000, line: 'It began with one goose. It did not end with one goose.' },
  { id: 'granny', name: "Granny Moo's Garden", g: ['love', 'mystery'], mins: 16, cost: 2000000, line: 'A quiet film about seeds, and what they remember.' },
];
export const filmOf = (id) => FILMS.find((f) => f.id === id);
export const SCREENS = [{ name: 'Screen one', cost: 0, lvl: 1 }, { name: 'Screen two', cost: 2500000, lvl: 3 }, { name: 'Screen three', cost: 6000000, lvl: 6 }];

// Snack orders
export const FLAVOURS = { butter: { name: 'Golden butter', c: '#ffe08a' }, straw: { name: 'Strawberry', c: '#ffb3c7' }, caramel: { name: 'Caramel', c: '#e0a868' }, rainbow: { name: 'Rainbow', c: '#c6a8f0' } };
export const DRINKS = { cola: { name: 'Moo cola', c: '#8a5a48' }, lemon: { name: 'Lemonade', c: '#ffe98a' }, berry: { name: 'Berry fizz', c: '#ff8fb1' }, milk: { name: 'Vanilla shake', c: '#fff6e0' } };
export const SNACK_EVERY = 20; export const SNACK_MAX = 4; export const SNACK_PAID = 12; // minutes apart, waiting at once, paid a day

// Decorating a screen: a style for each part. The first of each is free.
export const PARTS = { curtain: 'Curtains', seat: 'Seats', wall: 'Walls', light: 'Lights' };
export const STYLES = {
  curtain: [['red', 'Cherry velvet', '#e8737f', 0], ['night', 'Midnight', '#5a63b0', 200000], ['mint', 'Peppermint', '#8fd3bd', 200000], ['gold', 'Honey gold', '#f2bf4e', 350000], ['blush', 'Blush', '#ffb3c7', 350000], ['violet', 'Violet', '#a78be0', 500000]],
  seat: [['red', 'Cherry', '#e8737f', 0], ['sky', 'Sky', '#8fc9f0', 200000], ['mint', 'Mint', '#8fd3bd', 200000], ['butter', 'Butter', '#ffd98a', 350000], ['pink', 'Marshmallow', '#ffb3c7', 350000], ['lilac', 'Lilac', '#c6a8f0', 500000]],
  wall: [['cream', 'Cream stripes', '#ffeedd', 0], ['stars', 'Starry sky', '#4b5196', 300000], ['garden', 'Flower garden', '#cfeccb', 300000], ['deco', 'Golden fans', '#ffe7ad', 450000], ['sea', 'Under the sea', '#bfe6f5', 450000], ['candy', 'Candy shop', '#ffd6e4', 600000]],
  light: [['wall', 'Wall lamps', '#ffe9a8', 0], ['fairy', 'Fairy lights', '#ffd36e', 250000], ['moons', 'Paper moons', '#fff3b0', 400000], ['lantern', 'Lanterns', '#ff9f6b', 400000]],
};
export const styleOf = (part, id) => STYLES[part].find((x) => x[0] === id) || STYLES[part][0];

// The premiere
export const GOWNS = { rose: ['Rose satin', '#ff8fb1'], midnight: ['Midnight sparkle', '#5a63b0'], gold: ['Golden glitter', '#f2bf4e'], mint: ['Mint silk', '#8fd3bd'], white: ['Cloud white', '#fffdf9'] };
export const HEADS = { tiara: 'Tiara', flowers: 'Flower crown', bow: 'Big bow', beret: 'Beret' };
export const EXTRAS = { boa: 'Feather boa', pearls: 'Pearls', bowtie: 'Bow tie', star: 'Star brooch' };
export const GUESTS = [
  { id: 'gloria', name: 'Gloria Moonbeam', base: '#fffaf5', spot: '#e8b04e', snout: '#ffd0dc', acc: 'none' }, { id: 'audrey', name: 'Audrey Hayburn', base: '#fff8fb', spot: '#7a6a8f', snout: '#ffd0dc', acc: 'none' },
  { id: 'cary', name: 'Cary Graze', base: '#fdf6ee', spot: '#9a7258', snout: '#ffd2c2', acc: 'none' }, { id: 'ella', name: 'Ella Fitzmoorald', base: '#e9c9a8', spot: '#a5765a', snout: '#ffd2c2', acc: 'none' },
  { id: 'marilyn', name: 'Marilyn Moonroe', base: '#fffdf5', spot: '#ffe08a', snout: '#ffc4d4', acc: 'none' }, { id: 'pablo', name: 'Pablo Picowso', base: '#f3fbff', spot: '#7fb8e0', snout: '#ffd6e2', acc: 'none' },
];
export const TEAM = [
  { id: 'reel', name: 'Reel', job: 'Runs the projector', what: 'Films start again by themselves, even while you are away.', cost: 3500000, base: '#f7f2ff', spot: '#9a86d6', snout: '#ffd0dc', acc: 'glasses' },
  { id: 'kernel', name: 'Kernel', job: 'Helps at the snack bar', what: 'The popcorn is always fluffy, and snack orders pay a quarter more.', cost: 3000000, base: '#fffaf0', spot: '#f2bf4e', snout: '#ffcfc0', acc: 'bow' },
  { id: 'dot', name: 'Dot', job: 'Shows cows to their seats', what: 'Every showing sells a quarter more tickets.', cost: 4500000, base: '#fff5f7', spot: '#e8737f', snout: '#ffd0dc', acc: 'starclip' },
];
export const MAX_LEVEL = 12; export const xpFor = (l) => 30 + l * 22; export const LEVEL_HEARTS = 15;

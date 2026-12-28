// Everything on the menu at the Clover spa: the herbs, the mood of a room, the treatments and the rituals they
// make up, the rooms, the team and the pieces for the hot spring garden. No rules and no drawing here.

// ---------- the herb garden under the dome ----------
export const HERBS = { mint: 'Mint', cucumber: 'Cucumber', lavender: 'Lavender', rose: 'Rose', daisy: 'Chamomile', aloe: 'Aloe' };
export const GROW_MINS = 8; export const PICK = 3; export const HERB_MAX = 12;
export const POT_COST = [0, 0, 0, 400000, 800000, 1500000]; // cost of pot number 1, 2, 3...
export const TOWELS = 10; export const WASH_MINS = 3;

// ---------- the mood of the room ----------
// Every cow has her own favourite scent, sound and light. The first time she hints at them. After that it is
// "the usual, please", and they are in the guest book.
export const SCENTS = {
  lavender: { name: 'Lavender', c: '#b79be8', hint: ['something sleepy and purple', 'the smell of a whole purple field'] },
  rose: { name: 'Rose', c: '#ff8fb1', hint: ['a big bunch of flowers', 'something pink and romantic'] },
  mint: { name: 'Mint', c: '#6fcba3', hint: ['something cool and fresh', 'a smell that clears my nose'] },
  citrus: { name: 'Orange', c: '#ffb04d', hint: ['something zingy and fruity', 'the smell of breakfast juice'] },
};
export const SOUNDS = {
  waves: { name: 'Sea waves', hint: ['to feel like I am at the beach', 'something that goes whoosh… whoosh'] },
  birds: { name: 'Birdsong', hint: ['to feel like I am in the woods', 'a little chirping'] },
  harp: { name: 'Harp', hint: ['a gentle lullaby', 'somebody plucking strings'] },
  rain: { name: 'Soft rain', hint: ['pitter-patter on the window', 'a cosy drizzle'] },
};
export const LIGHTS = {
  candle: { name: 'Candles', hint: ['little flickery flames', 'a warm golden flicker'] },
  stars: { name: 'Starlight', hint: ['it nice and dark and twinkly', 'to lie under the night sky'] },
  sun: { name: 'Sunshine', hint: ['the curtains wide open', 'it bright and sunny'] },
  sunset: { name: 'Pink sunset', hint: ['a rosy evening glow', 'everything a bit pink'] },
};

// ---------- treatments: one step of a ritual each ----------
export const STEPS = {
  mask: { name: 'Face mask', how: 'Pick a mask, then brush it all over her face. Mind her eyes!' },
  cuc: { name: 'Cucumber slices', how: 'Drag a cool slice onto each eye. Neatly in the middle!' },
  wipe: { name: 'Reveal the glow', how: 'Wipe the mask away with a warm towel.' },
  tub: { name: 'Run the bath', how: '' },
  bomb: { name: 'Bath bomb', how: 'Which bath bomb shall we drop in?' },
  duck: { name: 'Find the ducks', how: 'Three rubber ducks are lost in the bubbles. Swish the foam away to find them.' },
  file: { name: 'File her hooves', how: 'Rub the file from side to side until every tip is smooth.' },
  polish: { name: 'Hoof polish', how: '' },
  gems: { name: 'Gems and stickers', how: '' },
  comb: { name: 'Comb her mane', how: 'Comb each lock from top to bottom. Slowly, so it does not tug!' },
  foam: { name: 'Lather up', how: 'Scrub until she is bubbly all over.' },
  hose: { name: 'Rinse', how: 'Rinse it all off with the warm shower.' },
  style: { name: 'Style her mane', how: '' },
  knots: { name: 'Massage', how: 'Rub each knot in slow circles until it melts away.' },
  stones: { name: 'Hot stones', how: 'Lay each warm stone on the outline it fits.' },
  tea: { name: 'Blend a tea', how: 'Tap the herbs on the recipe card into the pot.' },
  steam: { name: 'Sauna steam', how: 'Tap to ladle water on the hot stones. Keep the steam in the green.' },
  mud: { name: 'Warm mud', how: 'Squelch! Cover her in lovely warm mud from horns to hooves.' },
  candle: { name: 'Light the candles', how: 'Light the candles from the smallest to the tallest.' },
  bowls: { name: 'Singing bowls', how: 'Tap a bowl just as a petal lands in it.' },
  stretch: { name: 'Sunrise stretch', how: 'Slide your finger up and down so she stretches along with the sun.' },
  balance: { name: 'Tree pose', how: 'She is wobbling! Tap the side she should lean to, and keep her upright.' },
};

// ---------- rituals ----------
// feel: what she says when she comes in. cue: what you notice. herbs: what it uses from the garden.
export const RITUALS = [
  { id: 'glow', name: 'Cucumber glow facial', room: 'face', lvl: 1, c: '#a9dcae', herbs: ['cucumber', 'mint'], do: ['mask', 'cuc', 'wipe'], feel: ['My face feels as dull as a rainy Monday.', 'I stayed up reading, and now look at my eyes!'], cue: ['Tired eyes', 'Dull cheeks'], end: 'I am glowing!' },
  { id: 'bubble', name: 'Bubble dream bath', room: 'bath', lvl: 1, c: '#a9d3f3', herbs: ['lavender', 'mint'], do: ['tub', 'bomb', 'duck'], feel: ['I want to float, and not think about anything.', 'I have been chilly since breakfast. Is there somewhere warm to sink into?'], cue: ['Chilly toes', 'Wants to float'], end: 'I am a fluffy cloud.' },
  { id: 'hoof', name: 'Rainbow hooficure', room: 'hoof', lvl: 1, c: '#ffb3c7', herbs: ['rose', 'aloe'], do: ['file', 'polish', 'gems'], feel: ['Clip-clop, clip-clop, all day long. Look at the state of these!', 'I have a wedding on Sunday and chipped tips.'], cue: ['Scuffed hooves', 'Party soon'], end: 'I shall point at everything!' },
  { id: 'knead', name: 'Clover cloud massage', room: 'knead', lvl: 1, c: '#d3bdf5', herbs: ['lavender', 'aloe'], do: ['knots', 'stones', 'tea'], feel: ['I carried nine library books home. In one go.', 'My shoulders are up by my ears.'], cue: ['Stiff shoulders', 'Knotty back'], end: 'I have turned to custard.' },
  { id: 'mane', name: 'Mane makeover', room: 'mane', lvl: 2, c: '#ffd36e', herbs: ['rose', 'mint'], do: ['comb', 'foam', 'hose', 'style'], feel: ['The sea wind did this. Please do not laugh.', 'I would like to look like somebody new.'], cue: ['Tangled mane', 'Wants a new look'], end: 'Is that really me?' },
  { id: 'sauna', name: 'Forest sauna', room: 'sauna', lvl: 2, c: '#e3b47c', herbs: ['mint', 'daisy'], do: ['steam', 'hose', 'tea'], feel: ['I feel all stuffy, like a closed cupboard.', 'I would love to be toasted, gently, like a crumpet.'], cue: ['Stuffy nose', 'Wants to be toasty'], end: 'Toasted to perfection.' },
  { id: 'mudw', name: 'Happy mud wallow', room: 'mud', lvl: 3, c: '#c99a74', herbs: ['aloe', 'daisy'], do: ['mud', 'steam', 'hose'], feel: ['My coat is scratchy, and I miss puddles.', 'When I was a calf, I was always allowed to get messy.'], cue: ['Scratchy coat', 'Misses puddles'], end: 'Squelch was the best bit.' },
  { id: 'rosy', name: 'Rose petal facial', room: 'face', lvl: 3, c: '#ffb3cf', herbs: ['rose', 'cucumber'], do: ['candle', 'mask', 'cuc', 'wipe'], feel: ['It is my anniversary, and I would like to blush all evening.', 'I want rosy cheeks for my picture.'], cue: ['Wants rosy cheeks', 'Date tonight'], end: 'Rosy as a posy!' },
  { id: 'sound', name: 'Moonbeam sound bath', room: 'sound', lvl: 4, c: '#8d9be0', herbs: ['lavender', 'daisy'], do: ['candle', 'bowls', 'tea'], feel: ['My head is full of buzzing. Bzzz.', 'I counted four hundred sheep last night. I know their names now.'], cue: ['Busy head', 'Cannot sleep'], end: 'So… very… quiet.' },
  { id: 'milk', name: 'Honey milk bath', room: 'bath', lvl: 4, c: '#fff0c4', herbs: ['daisy', 'rose'], do: ['tub', 'bomb', 'foam', 'hose'], feel: ['My coat is as dry as a cracker.', 'I would like to be as soft as a brand new calf.'], cue: ['Dry coat', 'Wants to be soft'], end: 'Feel my elbow. So soft!' },
  { id: 'yoga', name: 'Cow yoga by the sea', room: 'yoga', lvl: 5, c: '#9fdcc4', herbs: ['mint', 'daisy'], do: ['stretch', 'balance', 'tea'], feel: ['I sat on one beanbag all winter, and now I am beanbag shaped.', 'I tried to touch my hooves. I could not find them.'], cue: ['Creaky knees', 'Sat still too long'], end: 'I found my hooves!' },
  { id: 'deep', name: 'Deep sleep ritual', room: 'knead', lvl: 6, c: '#b8a4ea', herbs: ['lavender', 'rose'], do: ['candle', 'knots', 'stones', 'bowls'], feel: ['I yawned so hard I turned my hat inside out.', 'I need a nap that lasts till spring.'], cue: ['Enormous yawns', 'Achy all over'], end: 'Zzz… oh! Five more minutes.' },
  { id: 'polished', name: 'Horn to hoof polish', room: 'mane', also: 'hoof', lvl: 7, c: '#ffc48a', herbs: ['rose', 'aloe'], do: ['comb', 'style', 'file', 'polish'], feel: ['I am in the town parade, on the very front float!', 'My portrait is being painted. All of me!'], cue: ['Big day tomorrow', 'Scruffy top and toe'], end: 'Ready for my parade!' },
  { id: 'royal', name: 'Queen for the day', room: 'face', also: 'mane', lvl: 9, c: '#ffd700', herbs: ['rose', 'lavender'], do: ['mask', 'cuc', 'wipe', 'knots', 'polish', 'style'], feel: ['It is my birthday. I want EVERYTHING.', 'I have won a prize! One whole day of being fussed over.'], cue: ['Birthday badge', 'Wants everything'], end: 'You may call me Your Moojesty.' },
  { id: 'snowy', name: 'Snowflake warm-up', room: 'bath', season: 'winter', lvl: 1, c: '#bfe6fb', herbs: ['mint', 'daisy'], do: ['tub', 'bomb', 'tea'], feel: ['I built a snowcow, and then I became one.', 'There is an icicle on my tail.'], cue: ['Snow on her nose', 'Shivering'], end: 'Defrosted!' },
  { id: 'blossom', name: 'Blossom bath', room: 'bath', season: 'spring', lvl: 1, c: '#ffc4d8', herbs: ['rose', 'mint'], do: ['tub', 'bomb', 'style'], feel: ['The blossom is out, and I want to be out too!', 'I rolled down a hill of petals. I want more petals.'], cue: ['Petals in her fringe', 'Spring in her step'], end: 'I smell like April!' },
  { id: 'aftersun', name: 'After-sun cool down', room: 'face', season: 'summer', lvl: 1, c: '#a5e3c0', herbs: ['aloe', 'cucumber'], do: ['mask', 'cuc', 'wipe', 'tea'], feel: ['I fell asleep on the beach under a very small hat.', 'My nose is as hot as a jam tart.'], cue: ['Rosy nose', 'Sand on her hooves'], end: 'Cool as a cucumber.' },
  { id: 'pumpkin', name: 'Pumpkin spice wallow', room: 'bath', season: 'fall', lvl: 1, c: '#f0a860', herbs: ['daisy', 'aloe'], do: ['mud', 'hose', 'tea'], feel: ['I jumped in every leaf pile between here and home.', 'I would like to smell like a pie, please.'], cue: ['Leaves on her tail', 'Smells of bonfire'], end: 'I smell like a pie!' },
];
export const ritualOf = (id) => RITUALS.find((r) => r.id === id);
// Doing a ritual often earns it a lotus: bronze, silver, then gold. Each one makes it pay 5% more.
export const LOTUS_AT = [3, 10, 25]; export const LOTUS_NAMES = ['Bronze', 'Silver', 'Gold'];

// Your own ritual for the menu: two words and three or four treatments.
export const SIG_WORDS = [['Dreamy', 'Golden', 'Fluffy', 'Moonlit', 'Buttercup', 'Rainbow', 'Whispering', 'Sleepy'], ['Moo-ment', 'Cloud', 'Meadow', 'Hug', 'Holiday', 'Sundae', 'Secret', 'Lullaby']];
export const SIG_LVL = 3; export const SIG_PAY = 1.25;

// ---------- choices inside the treatments ----------
export const MASKS = { clay: { name: 'Minty clay', c: '#b6dcb4', d: '#7fb383' }, berry: { name: 'Strawberry', c: '#ffb1c6', d: '#e07c9b' }, honey: { name: 'Honey oat', c: '#ffdc8c', d: '#dba83f' }, moon: { name: 'Moon mud', c: '#b9b3dd', d: '#8379b8' } };
export const BOMBS = { rose: { name: 'Rose petal', c: '#ffb3cf', d: '#ff7da5' }, sea: { name: 'Sea sparkle', c: '#92d8ee', d: '#4aa9cc' }, sun: { name: 'Sunny honey', c: '#ffe08a', d: '#eab13c' }, moon: { name: 'Moonlight', c: '#c9b5f5', d: '#9a7fdc' }, clover: { name: 'Clover', c: '#b2e6b8', d: '#69bb78' } };
export const BATHS = { cool: { goal: 0.34, say: 'Just a little warm, please. Not too hot!' }, warm: { goal: 0.52, say: 'Nice and warm, like a summer pond.' }, hot: { goal: 0.7, say: 'Toasty! As hot as cocoa, please.' } };
export const POLISH = { pink: '#ff7da5', red: '#ee5766', orange: '#ffa04d', yellow: '#ffd44f', mint: '#6fcfa0', blue: '#69b4ee', purple: '#a98af0', pearl: '#fff4fa' };
export const POLISH_NAMES = { pink: 'pink', red: 'cherry red', orange: 'orange', yellow: 'sunny yellow', mint: 'mint', blue: 'sky blue', purple: 'purple', pearl: 'pearl white' };
export const GEMS = { heart: 'hearts', star: 'stars', flower: 'daisies', clover: 'clovers', gem: 'sparkly gems' };
export const HAIR = { curls: 'Curls', buns: 'Two buns', braids: 'Braids', waves: 'Long waves' };
export const STREAKS = { own: null, pink: '#ff9fc0', blue: '#8fc9f5', mint: '#9fe0c0', purple: '#c4a8f5', gold: '#ffd877' };
export const HATS = { bow: 'a big bow', crown: 'a daisy crown', clover: 'a lucky clover', tiara: 'a tiara', shell: 'a seashell', pearls: 'pearls' };
export const HAT_NAMES = { bow: 'Bow', crown: 'Daisies', clover: 'Clover', tiara: 'Tiara', shell: 'Seashell', pearls: 'Pearls' };
export const ROBES = ['#fff6ee', '#ffc9dc', '#bfe8d6', '#c9dcfb', '#dccbf7', '#ffe6a3'];

// Something to ask for in the lounge before a treatment, and in the hot spring after it.
export const LOUNGE_WISHES = { tea: ['Clover tea', 'a cup of clover tea'], slippers: ['Slippers', 'some fluffy slippers'], book: ['A good book', 'a good book from your shop'], cookie: ['Oat cookie', 'something to nibble'], water: ['Lemon water', 'something cool to sip'] };
export const POOL_WISHES = { duck: ['Rubber duck', 'somebody to float with'], towel: ['Warm towel', 'something fluffy for later'], juice: ['Berry juice', 'a drink with a little umbrella'], petals: ['Rose petals', 'something pretty on the water'] };
export const SOAK_MINS = 10; // pools come with two spots each
export const POOLS = [{ name: 'Clover pool', c: '#9fdfd0' }, { name: 'Rose pool', c: '#ffc0d6', cost: 2000000 }, { name: 'Moon pool', c: '#b7b0ee', cost: 4500000 }];

// ---------- the building ----------
export const ROOMS = [
  { id: 'face', name: 'Facial parlour', cost: 0, short: 'Facials' }, { id: 'bath', name: 'Bath house', cost: 0, short: 'Baths' },
  { id: 'hoof', name: 'Hoof studio', cost: 1500000, what: 'Files, eight shades of polish and tiny gems. Adds the rainbow hooficure.', short: 'Hooficures' },
  { id: 'knead', name: 'Massage room', cost: 2000000, what: 'Warm stones and a very soft table. Adds the clover cloud massage.', short: 'Massages' },
  { id: 'teabar', name: 'Tea bar', cost: 2000000, what: 'Somewhere for the team to put their hooves up. They rest twice as fast.', short: 'The team rests twice as fast' },
  { id: 'mane', name: 'Mane salon', cost: 2500000, what: 'Curls, braids, buns and bows. Adds the mane makeover.', short: 'Mane makeovers' },
  { id: 'read', name: 'Hush library', cost: 3000000, what: 'Books from your shop to read in a robe. Every paid guest leaves an extra heart.', short: 'An extra heart each' },
  { id: 'sauna', name: 'Forest sauna', cost: 3000000, what: 'Pine benches and hot stones. Adds the forest sauna.', short: 'Saunas' },
  { id: 'mud', name: 'Mud room', cost: 3500000, what: 'A big warm puddle, indoors. Adds the happy mud wallow.', short: 'Mud wallows' },
  { id: 'shop', name: 'Lotus boutique', cost: 4000000, what: 'Soaps and candles to take home. Every guest pays 20% more.', short: '20% more pay' },
  { id: 'sound', name: 'Moonbeam room', cost: 4500000, what: 'A dark, twinkly room full of singing bowls. Adds the moonbeam sound bath.', short: 'Sound baths' },
  { id: 'yoga', name: 'Yoga deck', cost: 5000000, what: 'Mats, sea air and wobbly cows. Adds cow yoga by the sea.', short: 'Cow yoga' },
];
export const PAINTS = [null, ['#ffe9ef', '#f8d3dd'], ['#e6f3ff', '#cbe2f6'], ['#e6f7ec', '#cce9d6'], ['#fff5d2', '#f6e3a4'], ['#f1e8ff', '#ddcef5'], ['#ffeadb', '#f8d3ba']];
// Pieces for the hot spring garden. Each makes the whole spa calmer.
export const DECOR = [
  { id: 'lanterns', name: 'Paper lanterns', cost: 400000 }, { id: 'bamboo', name: 'Bamboo grove', cost: 500000 }, { id: 'chimes', name: 'Wind chimes', cost: 600000 },
  { id: 'koi', name: 'Koi stream', cost: 900000 }, { id: 'statue', name: 'Snoozing cow statue', cost: 1200000 }, { id: 'fall', name: 'Little waterfall', cost: 1800000 },
];

// ---------- the team ----------
// Skill grows from 1 to 5 with hours worked. When somebody is worn out she naps until she feels better.
export const STAFF = [
  { id: 'suds', name: 'Suds', job: 'Towel calf', cost: 900000, base: '#f4fbff', spot: '#9ccdf2', snout: '#ffd0dc', acc: 'bow', what: 'Washes, dries and folds the towels, even while you are away.', skill: 'Washes more at once with each skill level.' },
  { id: 'sage', name: 'Sage', job: 'Gardener', cost: 1200000, base: '#fbfff8', spot: '#93c98f', snout: '#ffd1c9', acc: 'leaf', what: 'Picks the herbs as soon as they are ready, even while you are away.', skill: 'Has a chance of picking extra with each skill level.' },
  { id: 'juni', name: 'Juniper', job: 'Host', cost: 1500000, base: '#fffaf3', spot: '#f2b48c', snout: '#ffcfc0', acc: 'flower', what: 'Books in 4 more paid guests every day, and brings the lounge what it asks for.', skill: 'One more paid guest a day for each skill level.' },
  { id: 'marina', name: 'Marina', job: 'Pool keeper', cost: 2200000, base: '#f6fffd', spot: '#7fcfc4', snout: '#ffd0dc', acc: 'starclip', what: 'Looks after the hot springs and waves guests home, even while you are away.', skill: 'Guests she waves home leave 10% more for each skill level.' },
  { id: 'willow', name: 'Willow', job: 'Therapist', cost: 5000000, base: '#fdf9ff', spot: '#bba4ea', snout: '#ffccd8', acc: 'bow', what: 'Pampers a guest every 30 minutes on her own. The money goes in the tip bowl, up to 24 guests\' worth.', skill: 'Pampers guests faster with each skill level.' },
];
export const SKILL_AT = [0, 12, 36, 72, 120]; export const TRAIN = { cost: 400000, hours: 8 };

export const LEVEL_UP_HEARTS = 15; export const MAX_LEVEL = 10;
export const xpFor = (l) => Math.round(50 * Math.pow(l, 1.35)); // XP to go from level l to l + 1

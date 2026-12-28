// Buttercup Hospital's notebook: the tools, what each one can find, every silly ailment and how to make it
// better. Nothing here is scary: it is all hiccups, prickles and glitter. The rules live in hospital.js and
// the drawings in hospitalart.js.

// Tools. at: where on the cow the tool goes, in the cow's own 100 x 112 box.
export const TOOLS = [
  { id: 'temp', name: 'Thermometer', short: 'Temp', at: [50, 71], tip: 'Pop it in her mouth' },
  { id: 'steth', name: 'Stethoscope', short: 'Listen', at: [50, 88], tip: 'Listen to her heart' },
  { id: 'lens', name: 'Magnifier', short: 'Magnify', at: [25, 40], tip: 'Look closely at her coat' },
  { id: 'light', name: 'Little light', short: 'Light', at: [66, 53], tip: 'Peek at her eyes and throat' },
  { id: 'xray', name: 'X-ray', short: 'X-ray', at: [50, 96], tip: 'See right inside', room: 'xray' },
];
export const toolOf = (id) => TOOLS.find((t) => t.id === id);

// What a tool can find. `ok` is a perfectly healthy cow.
export const FINDS = {
  temp: { ok: 'Just right', hot: 'Too warm', cold: 'Chilly' },
  steth: { ok: 'Steady beat', fast: 'Thumpy and fast', squeak: 'It squeaks!', love: 'It goes "mwah"' },
  lens: { ok: 'Smooth coat', daisy: 'Tiny daisies', prickle: 'Prickles', glitter: 'Glitter', knots: 'Knots', rainbow: 'Rainbow spots', pollen: 'Yellow fluff', pink: 'Rosy patches' },
  light: { ok: 'All clear', throat: 'Pink throat', squint: 'Squinty eyes', stars: 'Seeing stars' },
  xray: { ok: 'Nothing odd', crack: 'A little crack', toy: 'A squeaky toy!', flies: 'Butterflies', hearts: 'Lots of hearts' },
};

// Ailments. find: anything not listed is `ok`. do: the treatment, step by step (see STEPS).
// lvl: the hospital level that brings it. room: needs that room first. season: only comes in that season.
export const AILMENTS = [
  { id: 'hiccup', name: 'Trumpet hiccups', lvl: 1, find: { steth: 'squeak' }, do: ['breathe', 'pour'], syrup: ['Honey syrup', '#ffc04d'],
    say: ['Every time I open my mouth… TOOT! Sorry.', 'I hiccuped in the library. Twice. Loudly.'], thanks: 'Not one toot since Tuesday!' },
  { id: 'daisy', name: 'Daisy pox', lvl: 1, find: { lens: 'daisy', temp: 'hot' }, do: ['rub', 'treat'], rub: ['Smooth on the daisy cream', 'cream'], need: 'cool',
    say: ['I feel… bloomy. And rather warm.', 'A bee has been following me all morning.'], thanks: 'The bee was sad, but I feel wonderful.' },
  { id: 'prickle', name: 'Prickly bottom', lvl: 1, find: { lens: 'prickle' }, do: ['pluck', 'rub'], rub: ['Dab on some soothing cream', 'cream'],
    say: ['I sat on something. It was not a cushion.', 'Hedgehogs look a lot like pillows, you know.'], thanks: 'I can sit down again! I am sitting right now!' },
  { id: 'sniffle', name: 'The moo-flu', lvl: 1, find: { temp: 'hot', light: 'throat' }, do: ['pour', 'treat'], syrup: ['Cherry syrup', '#ff7d94'], need: 'cool',
    say: ['By dose is all stuffed ub.', 'Ah… ah… ah-MOOO! Pardon me.'], thanks: 'My nose works! I smelled a flower!' },
  { id: 'frost', name: 'Frosty hooves', lvl: 2, find: { temp: 'cold' }, do: ['treat', 'breathe'], need: 'warm',
    say: ['I paddled in the sea. In my nightie.', 'My hooves are little ice cubes.'], thanks: 'Toasty all the way down to my toes.' },
  { id: 'lostmoo', name: 'Lost her moo', lvl: 2, find: { light: 'throat' }, do: ['pour', 'breathe'], syrup: ['Clover syrup', '#8ed08a'],
    say: ['…! …! (She holds up a sign: NO MOO)', '(whispers) I sang at karaoke. For five hours.'], thanks: 'MOOOOO! Sorry. I am just so happy.' },
  { id: 'glitter', name: 'Glitter itch', lvl: 3, find: { lens: 'glitter' }, do: ['rub', 'pour'], rub: ['Scrub it off with bubbles', 'soap'], syrup: ['Anti-sparkle tonic', '#c3a0f0'],
    say: ['I hugged a birthday card.', 'It gets everywhere. EVERYWHERE.'], thanks: 'I kept one speck, for luck.' },
  { id: 'blur', name: 'Blurry peepers', lvl: 3, find: { light: 'squint' }, do: ['focus', 'treat'], need: 'snack',
    say: ['Good morning! …oh. That is a coat stand.', 'I read all night under the covers. Just one more chapter…'], thanks: 'I read a whole book with my new specs!' },
  { id: 'crack', name: 'Wobbly hoof', lvl: 3, room: 'xray', find: { xray: 'crack' }, do: ['wrap', 'cast'],
    say: ['I tried the diving board at the hotel.', 'I can do a cartwheel. Well, half of one.'], thanks: 'Everybody signed my cast!' },
  { id: 'toy', name: 'Swallowed squeaker', lvl: 4, room: 'xray', find: { steth: 'squeak', xray: 'toy' }, do: ['tickle', 'treat'], need: 'snack',
    say: ['*squeak* I have no idea *squeak* what you mean.', 'It looked just like a radish. *squeak*'], thanks: 'I have the toy on my shelf now. Up high.' },
  { id: 'knots', name: 'Terrible tangles', lvl: 4, find: { lens: 'knots' }, do: ['rub', 'wrap'], rub: ['Brush out the knots', 'brush'],
    say: ['A seagull tried to move in.', 'I was on the carousel for three hours.'], thanks: 'So silky! The gull has found a new home.' },
  { id: 'flies', name: 'Butterfly tummy', lvl: 5, room: 'xray', find: { steth: 'fast', xray: 'flies' }, do: ['breathe', 'treat'], need: 'calm',
    say: ['I have to give a speech tomorrow.', 'My tummy is all fluttery. Is that normal?'], thanks: 'The speech went well! Everyone moo-ed.' },
  { id: 'giggle', name: 'The giggles', lvl: 5, find: { steth: 'fast', temp: 'hot' }, do: ['breathe', 'pour'], syrup: ['Serious syrup', '#8fb8e8'],
    say: ['Hee! It isn\'t f-funny! Hee hee!', 'Somebody said "udder" and I c-can\'t stop!'], thanks: 'I was serious for a whole hour. Then: udder.' },
  { id: 'dizzy', name: 'Starry head', lvl: 6, find: { light: 'stars' }, do: ['wrap', 'breathe'],
    say: ['There are two of you. Both lovely.', 'I bumped into the moon. Or possibly a lamp.'], thanks: 'Only one moon tonight. Much better.' },
  { id: 'rainbow', name: 'Rainbow spots', lvl: 7, find: { lens: 'rainbow', temp: 'cold' }, do: ['rub', 'treat'], rub: ['Blend in the spot cream', 'cream'], need: 'warm',
    say: ['I ate the whole bag. Every colour.', 'I looked at a rainbow for too long.'], thanks: 'I miss them a bit. They were pretty.' },
  { id: 'love', name: 'Lovesick', lvl: 8, find: { steth: 'love' }, do: ['treat', 'breathe'], need: 'calm',
    say: ['*sigh* Have you seen the lighthouse keeper?', 'I wrote a poem. It is forty pages long.'], thanks: 'We are having ice cream on Sunday!' },
  { id: 'bubble', name: 'Bubble burps', lvl: 9, find: { steth: 'squeak', temp: 'cold' }, do: ['tickle', 'pour'], syrup: ['Pop-pop tonic', '#7fd0d8'],
    say: ['I drank my bath. *blorp*', '*blorp* It is rather pretty, though.'], thanks: 'One last bubble came out at tea time. We clapped.' },
  // One for each season.
  { id: 'snowed', name: 'Brain freeze', lvl: 1, season: 'winter', find: { temp: 'cold', light: 'stars' }, do: ['treat', 'wrap'], need: 'warm',
    say: ['Four snow cones. No regrets.', 'I licked an icicle. It licked back.'], thanks: 'Cocoa from now on. With marshmallows.' },
  { id: 'pollen', name: 'Pollen puffs', lvl: 1, season: 'spring', find: { lens: 'pollen', light: 'throat' }, do: ['rub', 'pour'], rub: ['Brush off the fluff', 'brush'], syrup: ['Blossom syrup', '#f7a8c4'],
    say: ['Ah-CHOO! Oh look, more daisies.', 'I rolled down the hill. All of it.'], thanks: 'I can smell the blossom without sneezing it.' },
  { id: 'sunny', name: 'Sunny snoot', lvl: 1, season: 'summer', find: { lens: 'pink', temp: 'hot' }, do: ['rub', 'treat'], rub: ['Smooth on the cucumber cream', 'cream'], need: 'cool',
    say: ['I fell asleep on the beach.', 'My nose is glowing. Ships are waving at it.'], thanks: 'I bought a hat the size of a table.' },
  { id: 'acorn', name: 'Acorn bump', lvl: 1, season: 'fall', find: { light: 'stars', lens: 'pink' }, do: ['treat', 'wrap'], need: 'cool',
    say: ['The tree started it.', 'Bonk! Bonk! Bonk! Three squirrels, one me.'], thanks: 'The squirrels sent a card. It is very small.' },
];
export const ailOf = (id) => AILMENTS.find((a) => a.id === id) || AILMENTS[0];
export const findingOf = (a, tool) => a.find[tool] || 'ok';

// Treatment steps, and what to tell the player.
export const STEPS = {
  rub: { name: 'Clean up', how: (a) => `${a.rub[0]}: rub every spot until it is gone.` },
  pluck: { name: 'Tweezers', how: () => 'Pull each prickle out, nice and gently. Drag it away from her.' },
  pour: { name: 'Medicine', how: (a) => `Hold Pour, then let go when the ${a.syrup[0].toLowerCase()} reaches the dotted line.` },
  breathe: { name: 'Deep breaths', how: () => 'Breathe together. Tap when the pink ring meets the dotted one.' },
  wrap: { name: 'Bandage', how: (a) => (a.id === 'knots' ? 'Swipe side to side to tie a ribbon round her tail.' : 'Swipe side to side to wind the bandage round.') },
  cast: { name: 'Decorate the cast', how: () => 'Pick a colour, then tap the cast to stick on stickers. At least three!' },
  tickle: { name: 'Tickles', how: () => 'Tickle her tummy until it pops out!' },
  focus: { name: 'New glasses', how: () => 'Slide until the picture is nice and sharp, then tap That\'s clear!' },
  treat: { name: 'Comforts', how: (a) => NEEDS[a.need].how },
};
// Comforts: pick the three that suit what she needs.
export const NEEDS = {
  cool: { how: 'She is too warm. Pick the 3 things that will cool her down.', good: ['icepack', 'fan', 'lolly', 'water'] },
  warm: { how: 'She is chilly. Pick the 3 things that will warm her up.', good: ['cocoa', 'blanket', 'bottle', 'socks'] },
  calm: { how: 'She needs to feel calm. Pick the 3 most soothing things.', good: ['book', 'teddy', 'music', 'blanket'] },
  snack: { how: 'She has been so brave and she is hungry. Pick the 3 things to eat or drink.', good: ['soup', 'cookie', 'lolly', 'cocoa'] },
};
export const COMFORTS = { icepack: 'Ice pack', fan: 'Fan', lolly: 'Ice lolly', water: 'Cool water', cocoa: 'Hot cocoa', blanket: 'Blanket', bottle: 'Hot water bottle', socks: 'Woolly socks', book: 'Story book', teddy: 'Teddy', music: 'Music box', soup: 'Soup', cookie: 'Cookie' };
// In bed she may ring for one of these.
export const BED_WISHES = { soup: 'some warm soup', book: 'a bedtime story', teddy: 'a teddy to cuddle', socks: 'some woolly socks', water: 'a glass of water', cookie: 'a cookie' };
export const CAST_COLORS = ['#ffb3c7', '#a9d3f3', '#ffe08a', '#bfe8d6', '#d3bdf5', '#ffffff'];
export const CAST_STICKERS = ['heart', 'star', 'flower', 'moo'];

// The hospital itself.
export const ROOMS = [
  { id: 'xray', name: 'X-ray room', cost: 1500000, what: 'See right inside! Brings four new ailments as you level up.', short: 'New ailments to find' },
  { id: 'pharm', name: 'Potion pantry', cost: 2500000, what: 'Shelves of syrups. Every patient pays 20% more.', short: 'Patients pay 20% more' },
  { id: 'play', name: 'Calf corner', cost: 3000000, what: 'Blocks, a rocking cow and storybooks. Every paid patient leaves an extra heart.', short: 'An extra heart each' },
  { id: 'roof', name: 'Rooftop garden', cost: 4500000, what: 'Fresh sea air for tucked-in patients. They get better twice as fast.', short: 'Better twice as fast' },
];
export const BED_COST = [0, 0, 500000, 1000000, 2000000, 3500000]; // cost of bed number 1, 2, 3...
export const STAFF = [
  { id: 'fern', name: 'Fern', job: 'Receptionist', cost: 1000000, base: '#fbfff8', spot: '#8fcf98', snout: '#ffd1c9', acc: 'leaf', what: 'Books in 4 more paid patients every day.' },
  { id: 'poppy', name: 'Poppy', job: 'Nurse', cost: 1800000, base: '#fff6fb', spot: '#ff9fb8', snout: '#ffd0dc', acc: 'bow', what: 'Answers the bells and waves patients home for you, even while you are away.' },
  { id: 'barley', name: 'Dr Barley', job: 'Doctor', cost: 4000000, base: '#fffaf0', spot: '#d9a873', snout: '#ffcfc0', acc: 'glasses', what: 'Sees a patient every 30 minutes on his own. The money goes in the thank-you jar, up to 12 hours\' worth.' },
];
export const LEVEL_UP_HEARTS = 15;
export const MAX_LEVEL = 10;
export const xpFor = (l) => Math.round(50 * Math.pow(l, 1.35)); // XP to go from level l to l + 1

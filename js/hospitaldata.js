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
  { id: 'hiccup', name: 'Trumpet hiccups', lvl: 1, find: { steth: 'squeak' }, do: ['breathe', 'mix', 'pour', 'catch', 'recheck'], catch: 'notes', mix: { honey: 2, lemon: 1, mint: 1 }, syrup: ['Honey syrup', '#ffc04d'],
    say: ['Every time I open my mouth… TOOT! Sorry.', 'I hiccuped in the library. Twice. Loudly.'], thanks: 'Not one toot since Tuesday!' },
  { id: 'daisy', name: 'Daisy pox', lvl: 1, find: { lens: 'daisy', temp: 'hot' }, do: ['pluck', 'rub', 'gauge', 'treat', 'recheck'], gauge: 'fan', rub: ['Smooth on the daisy cream', 'cream'], need: 'cool',
    say: ['I feel… bloomy. And rather warm.', 'A bee has been following me all morning.'], thanks: 'The bee was sad, but I feel wonderful.' },
  { id: 'prickle', name: 'Prickly bottom', lvl: 1, find: { lens: 'prickle' }, do: ['breathe', 'pluck', 'rub', 'plaster', 'recheck'], rub: ['Dab on some soothing cream', 'cream'],
    say: ['I sat on something. It was not a cushion.', 'Hedgehogs look a lot like pillows, you know.'], thanks: 'I can sit down again! I am sitting right now!' },
  { id: 'sniffle', name: 'The moo-flu', lvl: 1, find: { temp: 'hot', light: 'throat' }, do: ['gauge', 'mix', 'pour', 'treat', 'recheck'], gauge: 'steam', mix: { cherry: 2, honey: 1, mint: 1 }, syrup: ['Cherry syrup', '#ff7d94'], need: 'cool',
    say: ['By dose is all stuffed ub.', 'Ah… ah… ah-MOOO! Pardon me.'], thanks: 'My nose works! I smelled a flower!' },
  { id: 'frost', name: 'Frosty hooves', lvl: 2, find: { temp: 'cold' }, do: ['gauge', 'rub', 'treat', 'breathe', 'recheck'], gauge: 'tub', rub: ['Smooth on the hoof balm', 'balm'], need: 'warm',
    say: ['I paddled in the sea. In my nightie.', 'My hooves are little ice cubes.'], thanks: 'Toasty all the way down to my toes.' },
  { id: 'lostmoo', name: 'Lost her moo', lvl: 2, find: { light: 'throat' }, do: ['mix', 'pour', 'breathe', 'tune', 'recheck'], mix: { clover: 2, honey: 2 }, tune: 'Help her find her moo: listen, then tap the same notes.', syrup: ['Clover syrup', '#8ed08a'],
    say: ['…! …! (She holds up a sign: NO MOO)', '(whispers) I sang at karaoke. For five hours.'], thanks: 'MOOOOO! Sorry. I am just so happy.' },
  { id: 'glitter', name: 'Glitter itch', lvl: 3, find: { lens: 'glitter' }, do: ['rub', 'catch', 'mix', 'pour', 'recheck'], catch: 'glitter', mix: { berry: 2, milk: 1, lemon: 1 }, rub: ['Scrub it off with bubbles', 'soap'], syrup: ['Anti-sparkle tonic', '#c3a0f0'],
    say: ['I hugged a birthday card.', 'It gets everywhere. EVERYWHERE.'], thanks: 'I kept one speck, for luck.' },
  { id: 'blur', name: 'Blurry peepers', lvl: 3, find: { light: 'squint' }, do: ['chart', 'follow', 'focus', 'treat', 'recheck'], need: 'snack',
    say: ['Good morning! …oh. That is a coat stand.', 'I read all night under the covers. Just one more chapter…'], thanks: 'I read a whole book with my new specs!' },
  { id: 'crack', name: 'Wobbly hoof', lvl: 3, room: 'xray', find: { xray: 'crack' }, do: ['treat', 'set', 'wrap', 'gauge', 'cast', 'recheck'], need: 'calm', gauge: 'dryer',
    say: ['I tried the diving board at the hotel.', 'I can do a cartwheel. Well, half of one.'], thanks: 'Everybody signed my cast!' },
  { id: 'toy', name: 'Swallowed squeaker', lvl: 4, room: 'xray', find: { steth: 'squeak', xray: 'toy' }, do: ['find', 'tickle', 'breathe', 'treat', 'recheck'], need: 'snack',
    say: ['*squeak* I have no idea *squeak* what you mean.', 'It looked just like a radish. *squeak*'], thanks: 'I have the toy on my shelf now. Up high.' },
  { id: 'knots', name: 'Terrible tangles', lvl: 4, find: { lens: 'knots' }, do: ['pluck', 'rub', 'wrap', 'treat', 'recheck'], need: 'calm', rub: ['Brush out the knots', 'brush'],
    say: ['A seagull tried to move in.', 'I was on the carousel for three hours.'], thanks: 'So silky! The gull has found a new home.' },
  { id: 'flies', name: 'Butterfly tummy', lvl: 5, room: 'xray', find: { steth: 'fast', xray: 'flies' }, do: ['find', 'breathe', 'catch', 'treat', 'recheck'], catch: 'flies', need: 'calm',
    say: ['I have to give a speech tomorrow.', 'My tummy is all fluttery. Is that normal?'], thanks: 'The speech went well! Everyone moo-ed.' },
  { id: 'giggle', name: 'The giggles', lvl: 5, find: { steth: 'fast', temp: 'hot' }, do: ['breathe', 'mix', 'pour', 'tune', 'recheck'], mix: { milk: 2, mint: 1, berry: 1 }, tune: 'A slow tune settles giggles. Listen, then tap the same notes.', syrup: ['Serious syrup', '#8fb8e8'],
    say: ['Hee! It isn\'t f-funny! Hee hee!', 'Somebody said "udder" and I c-can\'t stop!'], thanks: 'I was serious for a whole hour. Then: udder.' },
  { id: 'dizzy', name: 'Starry head', lvl: 6, find: { light: 'stars' }, do: ['catch', 'follow', 'wrap', 'breathe', 'recheck'], catch: 'stars',
    say: ['There are two of you. Both lovely.', 'I bumped into the moon. Or possibly a lamp.'], thanks: 'Only one moon tonight. Much better.' },
  { id: 'rainbow', name: 'Rainbow spots', lvl: 7, find: { lens: 'rainbow', temp: 'cold' }, do: ['rub', 'mix', 'pour', 'treat', 'recheck'], syrup: ['Vanilla syrup', '#ffe9b8'], mix: { milk: 2, blossom: 1, honey: 1 }, rub: ['Blend in the spot cream', 'cream'], need: 'warm',
    say: ['I ate the whole bag. Every colour.', 'I looked at a rainbow for too long.'], thanks: 'I miss them a bit. They were pretty.' },
  { id: 'love', name: 'Lovesick', lvl: 8, find: { steth: 'love' }, do: ['catch', 'tune', 'treat', 'breathe', 'recheck'], catch: 'hearts', tune: 'Hum her love song: listen, then tap the same notes.', need: 'calm',
    say: ['*sigh* Have you seen the lighthouse keeper?', 'I wrote a poem. It is forty pages long.'], thanks: 'We are having ice cream on Sunday!' },
  { id: 'bubble', name: 'Bubble burps', lvl: 9, find: { steth: 'squeak', temp: 'cold' }, do: ['find', 'tickle', 'catch', 'mix', 'pour', 'recheck'], catch: 'bubbles', mix: { mint: 2, berry: 1, clover: 1 }, syrup: ['Pop-pop tonic', '#7fd0d8'],
    say: ['I drank my bath. *blorp*', '*blorp* It is rather pretty, though.'], thanks: 'One last bubble came out at tea time. We clapped.' },
  // One for each season.
  { id: 'snowed', name: 'Brain freeze', lvl: 1, season: 'winter', find: { temp: 'cold', light: 'stars' }, do: ['gauge', 'follow', 'treat', 'wrap', 'recheck'], gauge: 'tub', need: 'warm',
    say: ['Four snow cones. No regrets.', 'I licked an icicle. It licked back.'], thanks: 'Cocoa from now on. With marshmallows.' },
  { id: 'pollen', name: 'Pollen puffs', lvl: 1, season: 'spring', find: { lens: 'pollen', light: 'throat' }, do: ['rub', 'catch', 'mix', 'pour', 'recheck'], catch: 'pollen', mix: { blossom: 2, honey: 1, lemon: 1 }, rub: ['Brush off the fluff', 'brush'], syrup: ['Blossom syrup', '#f7a8c4'],
    say: ['Ah-CHOO! Oh look, more daisies.', 'I rolled down the hill. All of it.'], thanks: 'I can smell the blossom without sneezing it.' },
  { id: 'sunny', name: 'Sunny snoot', lvl: 1, season: 'summer', find: { lens: 'pink', temp: 'hot' }, do: ['gauge', 'rub', 'plaster', 'treat', 'recheck'], gauge: 'fan', rub: ['Smooth on the cucumber cream', 'cream'], need: 'cool',
    say: ['I fell asleep on the beach.', 'My nose is glowing. Ships are waving at it.'], thanks: 'I bought a hat the size of a table.' },
  { id: 'acorn', name: 'Acorn bump', lvl: 1, season: 'fall', find: { light: 'stars', lens: 'pink' }, do: ['follow', 'treat', 'plaster', 'wrap', 'recheck'], need: 'cool',
    say: ['The tree started it.', 'Bonk! Bonk! Bonk! Three squirrels, one me.'], thanks: 'The squirrels sent a card. It is very small.' },
];
export const ailOf = (id) => AILMENTS.find((a) => a.id === id) || AILMENTS[0];
export const findingOf = (a, tool) => a.find[tool] || 'ok';

// What goes in the syrups. An ailment's `mix` is its recipe: how many of each.
export const INGREDIENTS = { honey: 'Honey', lemon: 'Lemon', mint: 'Mint', cherry: 'Cherry', clover: 'Clover', berry: 'Blueberry', milk: 'Milk', blossom: 'Blossom' };
export const PLASTERS = ['hearts', 'stars', 'stripes', 'spots', 'plain'];
// Holding something in the green: warm water, steam, a fan or the dryer.
export const GAUGES = {
  tub: { name: 'Warm foot bath', how: 'Warm the foot bath. Hold to add hot water, let go to cool it, and stay in the green.', button: 'Hold for hot water', bar: 'Warmed up', colour: '#ff7d86', prop: 'tub', say: 'Ooh, warm toes!' },
  steam: { name: 'Steam bowl', how: 'Unstuff her nose with minty steam. Hold for more steam, let go for less, and stay in the green.', button: 'Hold for steam', bar: 'Nose clearing', colour: '#5bbf9a', prop: 'steam', say: 'I can smell again!' },
  fan: { name: 'Cool breeze', how: 'Cool her down. Hold to speed up the fan, let go to slow it, and stay in the green.', button: 'Hold to fan', bar: 'Cooled down', colour: '#5fb0e8', prop: 'fan', say: 'What a lovely breeze.' },
  dryer: { name: 'Dry the cast', how: 'Dry the cast before you decorate it. Hold for warm air, let go to ease off, and stay in the green.', button: 'Hold for warm air', bar: 'Cast dry', colour: '#ff9a5e', prop: 'dryer', say: 'Dry as a biscuit!' },
};
export const CATCHES = {
  notes: { name: 'Toots', how: 'The last toots are escaping! Catch them all in the net.', say: 'Not a toot left!' }, glitter: { name: 'Sparkles', how: 'Now it is floating about! Net every sparkle before it lands on her again.', say: 'Sparkle-free!' },
  flies: { name: 'Butterflies', how: 'Out they flutter! Catch every butterfly in the net, nice and gently.', say: 'My tummy is so quiet!' }, stars: { name: 'Stars', how: 'Catch the dizzy stars going round her head.', say: 'Only one of you now!' },
  hearts: { name: 'Hearts', how: 'She has hearts everywhere. Catch them so she can keep them safe.', say: 'I will keep them in a jar.' }, bubbles: { name: 'Bubbles', how: 'Bubbles everywhere! Catch them all in the net.', say: 'Pop! All gone.' }, pollen: { name: 'Puffs', how: 'Puffs in the air! Catch them before she sneezes.', say: 'Ah… ah… no sneeze!' },
};
// Cleaning up goes in rounds. Each round: the thing in your hoof, what to tell the player and the bar's name.
export const WASHES = {
  soap: [['soap', 'Scrub it off with bubbles: rub every spot.', 'Scrubbed'], ['shower', 'Rinse off all the bubbles.', 'Rinsed'], ['towel', 'Now pat her dry with the towel.', 'Dried']],
  cream: [['cotton', 'First clean every spot with cotton wool, nice and gently.', 'Cleaned'], ['cream', '', 'Creamed']],
  brush: [['brush', '', 'Brushed'], ['cloth', 'Polish her coat until it shines.', 'Polished']],
  balm: [['towel', 'Rub the ice off her hooves with a warm towel.', 'Thawed'], ['cream', '', 'Balm on']],
};
// Some things have to be picked off by hand.
const PICK = { prickle: ['Tweezers', 'Pull each prickle out, nice and gently. Drag it away from her.'], daisy: ['Pick the daisies', 'Pick the daisies off her, one by one. Drag each one away.'], knots: ['Pick out feathers', 'The seagull left some feathers behind. Drag each one out.'] };

// Treatment steps, and what to tell the player.
export const STEPS = {
  rub: { name: (a) => ({ soap: 'Wash and dry', cream: 'Clean and cream', brush: 'Brush and polish', balm: 'Thaw and balm' })[a.rub[1]], how: (a) => WASHES[a.rub[1]][0][1] || `${a.rub[0]}: rub every spot.` },
  pluck: { name: (a) => PICK[a.id][0], how: (a) => PICK[a.id][1] },
  mix: { name: () => 'Mix the medicine', how: (a) => `Make the ${a.syrup[0].toLowerCase()}. Tap what the recipe asks for.` },
  pour: { name: () => 'Take the medicine', how: (a) => `Hold Pour, then let go when the ${a.syrup[0].toLowerCase()} reaches the dotted line.` },
  breathe: { name: () => 'Deep breaths', how: () => 'Breathe together. Tap when the pink ring meets the dotted one.' },
  wrap: { name: (a) => (a.id === 'knots' ? 'Tail ribbon' : 'Bandage'), how: (a) => (a.id === 'knots' ? 'Swipe side to side to tie a ribbon round her tail.' : 'Swipe side to side to wind the bandage round.') },
  plaster: { name: () => 'Plasters', how: () => 'Pick a plaster, press it on a sore spot and rub it until it sticks.' },
  cast: { name: () => 'Decorate the cast', how: () => 'Pick a colour, then tap the cast to stick on stickers. At least three!' },
  set: { name: () => 'Line up the bone', how: () => 'Put the hoof bone back together, like a jigsaw.' },
  gauge: { name: (a) => GAUGES[a.gauge].name, how: (a) => GAUGES[a.gauge].how },
  catch: { name: (a) => `Catch the ${CATCHES[a.catch].name.toLowerCase()}`, how: (a) => CATCHES[a.catch].how },
  tune: { name: () => 'Hum a tune', how: (a) => a.tune },
  chart: { name: () => 'Eye chart', how: () => 'It is all fuzzy to her! Help her work out what is on the chart.' },
  follow: { name: () => 'Follow the firefly', how: () => 'Hold your finger on the firefly and go along with it, so her eyes can follow.' },
  find: { name: (a) => (a.id === 'flies' ? 'Find the flutter' : 'Find the squeak'), how: (a) => `Slide the stethoscope about. The louder it gets, the closer you are to the ${a.id === 'flies' ? 'flutter' : 'squeak'}.` },
  tickle: { name: () => 'Tickles', how: () => 'Tickle her tummy until it pops out!' },
  focus: { name: () => 'New glasses', how: () => 'Slide until the picture is nice and sharp, then tap That\'s clear!' },
  treat: { name: () => 'Comforts', how: (a) => NEEDS[a.need].how },
  recheck: { name: () => 'Last check', how: () => 'Check her over once more. Tap the glowing spot.' },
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

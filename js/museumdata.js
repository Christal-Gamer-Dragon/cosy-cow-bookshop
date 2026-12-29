// What the town museum can show: seven wings, each filled with things found all over town. An exhibit counts as
// found from what the save already holds, so treasures collected long ago can go on show straight away.
import { FISH, FINDS as POND_FINDS } from './fishdata.js?v=202612290234';
import { TREASURES } from './curiodata.js?v=202612290234';
import { FILMS } from './cinedata.js?v=202612290234';

const POND = {
  minnow: 'A whole shoal of these can fit in one teacup, if they are polite.', perch: 'Stripy and yellow, and always found in the sunniest patch of the pond.', catfish: 'It has whiskers, it comes out in the rain, and it does not purr.', trout: 'Every colour of the rainbow, and a very good jumper.', carp: 'A golden old fish. The ducks say it grants wishes.', moonfish: 'It only comes up at night, and it glows a little.',
  boot: 'Somebody walked home with one wet foot. A frog lived here after that.', shell: 'Pink inside, like a tiny sunrise, and found in the park pond of all places.', book: 'It fell in the water a hundred years ago and still has all its pages.', bottle: 'A cow upstream put a letter inside and hoped for a pen pal.', coin: 'Old, gold and round. The ducks pretended not to look.',
};
const SEA = [
  ['shell', 'Pink seashell', 'Hold it to your ear and you can hear the bay.'], ['starfish', 'Starfish', 'Five arms, and not one elbow.'], ['seaglass', 'Sea glass', 'It was a broken bottle once. The waves rubbed it smooth.'], ['postcard', 'Old postcard', 'It says "Wish you were here", and it took sixty years to arrive.'],
  ['book', 'Lost library book', 'Found on the beach, and very, very overdue.'], ['crab', 'Tiny crab friend', 'Walks sideways, waves with both hands.'], ['bottle', 'Message in a bottle', 'It floated in with the tide and a cork in the top.'], ['coin', 'Pirate coin', 'There is a cow with an eye patch on one side.'],
  ['ticket', 'Golden cinema ticket', 'It lets one cow see one film, forever.'], ['pearl', 'Pearl', 'An oyster worked on this for years.'], ['map', 'Old treasure map', 'X marks the spot. The spot is an ice cream shop now.'], ['horseshoe', 'Golden horseshoe', 'The luckiest thing ever found on the sand.'],
];
const BLOOM = [
  ['peony', 'Peony', 'Round and ruffled, like a ball gown.'], ['blackrose', 'Black rose', 'Dark as a theatre curtain, and very dramatic.'], ['blackrose-blue', 'Midnight blue rose', 'The colour of the sky just after bedtime.'], ['starlily', 'Starlily', 'Its petals point five ways, like something in the night sky.'], ['moonbloom', 'Moonbloom', 'It only opens fully when the moon is looking.'],
  ['riddlebloom', 'Riddlebloom', 'What has petals, a stem and a question? This does.'], ['aurora', 'Aurora orchid', 'It shimmers like the northern lights.'], ['lotus', 'Celestial lotus', 'It floats, it glows, and it hums very quietly.'], ['rainbow', 'Rainbow flower', 'Every petal is a different colour. Two flowers fell in love to make it.'], ['ruby', 'Ruby gem flower', 'Red, sparkly, and hard enough to tap a tune on.'],
];
const SOUV = [
  ['boat', 'Model boat', 'A tiny ship that never gets wet.'], ['shell', 'Spiral shell', 'Round and round and round it goes, all the way to the tip.'], ['bucket', 'Tiny bucket', 'Big enough for one very small sandcastle.'], ['stone', 'Heart pebble', 'The sea made it, and somebody fell in love with it.'], ['globe', 'Lighthouse snow globe', 'Shake it, and it snows on the lighthouse keeper.'], ['postcard', 'Postcard from the top', 'Posted from the highest hill in the bay.'],
  ['crab', 'Crab sticker', 'It has been stuck on, peeled off and stuck on again.'], ['star', 'Dried starfish', 'It came home in a hotel guest\'s hat.'], ['seal', 'Seal plushie', 'Soft, round, and very good at being hugged.'], ['binoculars', 'Little binoculars', 'For looking at birds, and at other cows\' sandwiches.'], ['map', 'Star map', 'It shows the way home, as long as it is dark.'], ['meteor', 'Meteorite crumb', 'It fell from space and landed in a picnic.'],
];
const GRANNY = [
  ['specs', 'Granny\'s reading glasses', 'She looked for these all morning. They were on her head.', 'c15'], ['letter', 'The letter in green ink', 'It has no name at the bottom, only a small drawing of a clover.', 'c15'], ['key', 'The little brass key', 'It opens the drawer that everyone thought was stuck.', 'c16'],
  ['notebook', 'The clover notebook', 'Bedtime stories, written down in the dark so nobody would wake.', 'c16'], ['photo', 'The old photograph', 'A young cow on the bookshop step, holding a pen like a prize.', 'c17'], ['manuscript', 'The very first page', 'It begins: "Once there was a calf who read the stars."', 'c18'],
];
const mk = (wing, list) => list.map(([id, name, note, ch]) => ({ key: `${wing}:${id}`, wing, id, name, note, ch }));
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const WINGS = [
  { id: 'granny', name: "Granny Moo's room", cost: 0, story: 'c15', c: ['#f3e6fb', '#dcc6f0'], how: 'Read the Granny Moo mystery in Story, from chapter 15.', items: mk('granny', GRANNY) },
  { id: 'pond', name: 'Pond and river', cost: 0, c: ['#d9f0f5', '#a8dbe6'], how: 'Go fishing at the park pond.', items: [...FISH.map((f) => ({ key: `pond:${f.id}`, wing: 'pond', id: f.id, name: cap(f.one), note: POND[f.id] })), ...POND_FINDS.map((f) => ({ key: `pond:${f.id}`, wing: 'pond', id: f.id, name: cap(f.name.replace(/^an? /, '')), note: POND[f.id] }))] },
  { id: 'sea', name: 'Seashore', cost: 0, c: ['#fff0cd', '#f7d999'], how: 'Tap the sparkles in Buttercup Bay.', items: mk('sea', SEA) },
  { id: 'bloom', name: 'Rare blooms', cost: 250000, c: ['#e4f5dc', '#bfe3b4'], how: 'Grow rare, legendary and mythic flowers in the garden.', items: mk('bloom', BLOOM) },
  { id: 'souv', name: 'Souvenirs', cost: 500000, c: ['#ffe5ec', '#ffc4d4'], how: 'Send hotel guests on trips from the Seaview\'s excursions desk.', items: mk('souv', SOUV) },
  { id: 'screen', name: 'Stage and screen', cost: 750000, c: ['#ece2fb', '#cdb8f0'], how: 'Fill the house in Find your seat, or hold a premiere at the Starlight cinema.', items: FILMS.map((f) => ({ key: `screen:${f.id}`, wing: 'screen', id: f.id, name: f.name, note: f.line })) },
  { id: 'treas', name: 'Treasures', cost: 1000000, c: ['#ffedd0', '#f5cf8f'], how: 'Buy treasures at the Curio cabinet in Buttercup Bay.', items: TREASURES.map((t) => ({ key: `treas:${t.id}`, wing: 'treas', id: t.id, name: t.name, note: t.note })) },
];
export const ITEMS = WINGS.flatMap((w) => w.items);
export const itemOf = (key) => ITEMS.find((x) => x.key === key);
export const wingOf = (id) => WINGS.find((w) => w.id === id);
// Has this been found anywhere in the game?
export function found(s, x) {
  const b = s.bay || {}; const id = x.id;
  if (x.wing === 'pond') { const f = s.fish || {}; return !!((f.seen || {})[id] || (f.finds || {})[id]); }
  if (x.wing === 'sea') return ((b.journal || {})[id] || 0) > 0;
  if (x.wing === 'bloom') return (((s.garden || {}).grown || {})[id] || 0) > 0;
  if (x.wing === 'souv') return ((((b.hotel || {}).tours || {}).got || {})[id] || 0) > 0;
  if (x.wing === 'treas') return !!(((s.curio || {}).got || {})[id]);
  if (x.wing === 'screen') return !!((((b.games || {}).films || {})[id]) || (((b.cine || {}).prem || {})[id]));
  return !!(((s.story || {}).read || {})[x.ch]);
}
export const MUSEUM_COST = 250000;
export const TOURS_A_DAY = 3; export const TOUR_STOPS = 4;
export const CURATOR = { id: 'mu-thimble', name: 'Thimble', base: '#fffaf2', spot: '#a89ac9', snout: '#ffd0dc', acc: 'glasses' };
export const HELPERS = [
  { id: 'fern', name: 'Fern', job: 'Dusts everything', what: 'New finds go on show with one tap, already dusted.', cost: 1500000, base: '#fdfbf2', spot: '#9ccf93', snout: '#ffd6cf', acc: 'bow' },
  { id: 'otis', name: 'Otis', job: 'Minds the door', what: 'The donation box holds 24 hours instead of 12, and fills a fifth faster.', cost: 3000000, base: '#f7efe6', spot: '#a5765a', snout: '#ffd2c2', acc: 'starclip' },
];

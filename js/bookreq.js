// Curious Cow book requests: every request is built fresh from a book's tags,
// so the wording changes each visit and can't be memorised.
// Cosy requests use friendly clues (with clue chips). Tricky requests use riddles,
// a "no thanks" clue that rules out the look-alikes, hidden blurbs, and pay more.
import { seasonOf } from './seasonal.js?v=202612121642';
import { BOOKS } from './data.js?v=202612121642';

// Each tag: label (clue chip), cosy (phrases that fit "a book with ..."), tricky (riddle lines),
// no (cosy "no thanks" wording) and noTricky (riddle "no thanks" line).
export const TAGS = {
  mystery: { label: 'a mystery', cosy: ['a mystery to solve', 'a proper whodunnit', 'clues to follow'],
    tricky: ['Somebody did something sneaky, and it needs working out.', 'I like guessing the ending before the last page.'],
    no: 'no mysteries', noTricky: "I don't want to have to work anything out, though." },
  friends: { label: 'friends', cosy: ['a gang of good friends', 'best friends sticking together', 'a lovely team of pals'],
    tricky: ['Nobody in it does anything alone.', 'Good pals, and plenty of them.'],
    no: 'nothing about a big gang of friends', noTricky: 'Something about one cow on her own, not a crowd.' },
  travel: { label: 'a trip', cosy: ['a road trip', 'a big journey', 'lots of travelling'],
    tricky: ['Nobody stays at home for long in this one.', 'Pack a bag, we are going places!'],
    no: 'no long trips', noTricky: 'But nobody should have to leave home.' },
  food: { label: 'food', cosy: ['lots of tasty food', 'snacks on every page', 'something yummy'],
    tricky: ['Reading it should make my tummy rumble.', 'There is a snack at the heart of it.'],
    no: 'nothing about food (I am on a diet!)', noTricky: 'And please, no snacks, I am trying to be good.' },
  fair: { label: 'the county fair', cosy: ['a county fair', 'a prize competition'], tricky: ['Somebody is hoping for a blue ribbon.', 'Half the county turns up for this one.'],
    no: 'no fairs or contests', noTricky: 'No prizes or ribbons, please.' },
  romance: { label: 'romance', cosy: ['a love story', 'lots of romance', 'someone falling in love'],
    tricky: ['Hearts flutter in this one.', 'Somebody has a very big crush.'],
    no: 'no soppy romance', noTricky: 'But no kissy-kissy bits, yuck!' },
  party: { label: 'parties', cosy: ['fancy parties', 'lots of dancing', 'a big celebration'],
    tricky: ['Put on your best bonnet, there is music and dancing.', 'Somebody throws a do to remember.'],
    no: 'no big parties', noTricky: 'Nothing too noisy, I am not a party cow.' },
  water: { label: 'water', cosy: ['the sea', 'lots of water', 'a river or the ocean'],
    tricky: ['There is more water than grass in this one.', 'Bring a towel, things get wet.'],
    no: 'nothing near the water', noTricky: 'But I get seasick just looking at waves!' },
  longago: { label: 'long ago', cosy: ['olden days', 'a story set long ago', 'history in it'],
    tricky: ['Set back when Grandma Moo was a tiny calf, or even before.', 'No phones, no tractors, just the olden days.'],
    no: 'nothing old-fashioned', noTricky: 'Something set today, nothing from the olden days.' },
  storm: { label: 'storms', cosy: ['a big storm', 'wild weather'], tricky: ['The weather gets very, very angry.', 'Keep a raincoat handy, and maybe a bucket.'],
    no: 'no storms (they frighten me)', noTricky: 'And clear skies the whole way through, please.' },
  drama: { label: 'drama', cosy: ['lots of drama', 'big feelings', 'family secrets'],
    tricky: ['Someone is always gasping and fainting.', 'Big feelings, big mix-ups.'],
    no: 'no big drama', noTricky: 'But nothing too dramatic, my heart cannot take it.' },
  home: { label: 'home', cosy: ['a farm that feels like home', 'fixing up a home', 'a story about home'],
    tricky: ['Most of it happens close to where she sleeps.', 'It is all about a much-loved home.'],
    no: 'nothing about fixing up homes', noTricky: 'Nothing about houses or barns, I see enough of mine.' },
  magic: { label: 'magic', cosy: ['magic', 'a magical world', 'a bit of enchantment'],
    tricky: ['Some things in it could never happen in our field.', 'There is a sprinkle of something impossible.'],
    no: 'no magic', noTricky: 'Something that could really happen, no wands or spells.' },
  quest: { label: 'a quest', cosy: ['a quest', 'a dangerous journey', 'an epic adventure'],
    tricky: ['Somebody has a very important job to finish, far away.', 'There is a long road and a big goal at the end.'],
    no: 'no big quests', noTricky: 'Nobody needs to save the world this time.' },
  smallhero: { label: 'a little hero', cosy: ['a small, brave hero', 'an underdog who never gives up', 'the littlest calf saving the day'],
    tricky: ['The smallest one turns out to be the bravest.', 'Everyone doubts her, and she proves them wrong.'],
    no: 'no little-underdog stories', noTricky: 'The hero should be big and strong this time.' },
  boats: { label: 'boats', cosy: ['a sailing ship', 'a captain and a boat', 'life on board a ship'],
    tricky: ['Somebody shouts "Ahoy!" a lot.', 'There is a deck to scrub.'],
    no: 'no boats', noTricky: 'But I have had enough of captains and boats!' },
  chase: { label: 'a chase', cosy: ['a big chase', 'a race against time'], tricky: ["Someone in it won't stop chasing something.", 'Hurry, hurry, there is no time to lose!'],
    no: 'no chasing about', noTricky: 'And nobody rushing, I like things slow.' },
  springtime: { label: 'spring', cosy: ['spring puddles and blossom', 'springtime', 'new blossom and buzzing bees'],
    tricky: ['Everything in it is just waking up.', 'Bring your wellies, there are puddles everywhere.'],
    no: 'nothing springy', noTricky: 'Nothing about spring, though, it makes me sneeze.' },
  summertime: { label: 'summer', cosy: ['a sunny summer day', 'the beach in summer', 'summer holidays'],
    tricky: ['Pack the sun cream for this one.', 'The days are long and warm and lazy.'],
    no: 'nothing summery', noTricky: 'Nothing too sunny, I burn easily.' },
  autumn: { label: 'fall', cosy: ['crunchy fall leaves', 'harvest time', 'pumpkins and golden leaves'],
    tricky: ['The leaves are all tumbling down.', 'Everything is orange and gold and crunchy.'],
    no: 'nothing about fall', noTricky: 'And no crunchy leaves, they get stuck in my fur.' },
  wintertime: { label: 'snow', cosy: ['lots of snow', 'a snowy winter day', 'sledging in the snow'],
    tricky: ['Wrap up warm, it is very cold in this one.', 'Everything outside is white and sparkly.'],
    no: 'no snow', noTricky: 'Nothing cold, I like to stay toasty.' },
  nature: { label: 'nature', cosy: ['the great outdoors', 'nature', 'flowers, fields and wildlife'],
    tricky: ['It smells like fresh grass and wildflowers.', 'Mostly outdoors, under a big blue sky.'],
    no: 'nothing about nature', noTricky: 'I have had quite enough of the outdoors, thank you.' },
  night: { label: 'night-time', cosy: ['midnight goings-on', 'things that happen after dark'],
    tricky: ['Most of it happens after the farmer turns out the lights.', 'Bring a lantern.'],
    no: 'nothing at night-time', noTricky: 'And it should all happen in the daytime.' },
  funny: { label: 'funny', cosy: ['lots of giggles', 'something really silly', 'jokes that make me snort'],
    tricky: ['I want milk to come out of my nose from laughing.', 'Make my sides hurt.'],
    no: 'nothing silly', noTricky: 'I am in a serious mood today, no giggling.' },
  true: { label: 'real facts', cosy: ['real facts', 'true things to learn', 'a story that is mostly true'],
    tricky: ['I want to learn something I can tell my friends at lunch.', 'More fact than fairy tale.'],
    no: 'nothing true, all made up please', noTricky: 'Something completely made up, no facts.' },
  little: { label: 'for little ones', cosy: ['something for a tiny calf', 'easy words for little ones'],
    tricky: ['It is for someone who still needs help with big words.', 'Picture-book sized, please.'],
    no: 'nothing babyish', noTricky: 'It is for a grown-up cow, so nothing for babies.' },
  bedtime: { label: 'bedtime', cosy: ['a sleepy bedtime story', 'something to read at bedtime'],
    tricky: ['It should end with a yawn.', 'Perfect for under the blanket, right before lights out.'],
    no: 'nothing sleepy', noTricky: 'Something that keeps me wide awake!' },
  argument: { label: 'a squabble', cosy: ['a silly argument', 'a grumpy feud'], tricky: ['Two of them simply cannot agree.', 'Somebody is in a huff, and so is somebody else.'],
    no: 'no arguing', noTricky: 'Everyone should get along nicely.' },
  siblings: { label: 'sisters', cosy: ['sisters', 'brothers and sisters'], tricky: ['It is about calves who share the same mum.', 'Somebody always borrows somebody else\'s hair ribbon.'],
    no: 'nothing about sisters', noTricky: 'No siblings, I already have five!' },
  spooky: { label: 'spooky', cosy: ['something spooky', 'a ghostly story', 'a few shivers'],
    tricky: ['I want goosebumps on my spots.', 'Leave the lamp on for this one.'],
    no: 'nothing spooky', noTricky: 'And no ghosts, I am a total wimp!' },
  space: { label: 'space', cosy: ['outer space', 'stars and planets', 'rockets'],
    tricky: ['Look up, way up, past the clouds.', 'Gravity is optional.'],
    no: 'nothing in space', noTricky: 'Keep all four hooves on the ground, please.' },
  recipe: { label: 'recipes', cosy: ['recipes', 'cooking tips'], tricky: ['I should be able to cook from it.', 'I want flour on the pages by the end of the week.'],
    no: 'no recipes', noTricky: 'But I cannot cook, so no recipes.' },
  family: { label: 'family', cosy: ['a big family', 'family stories', 'a family that sticks together'],
    tricky: ['Lots of relatives in this one.', 'It is all about who you share a dinner table with.'],
    no: 'nothing about families', noTricky: 'No aunties, uncles or mums in it, please.' },
  sport: { label: 'sport', cosy: ['sport', 'a big race', 'a sports day'], tricky: ['Somebody is training very, very hard.', 'Ready, steady, moo!'],
    no: 'no sport', noTricky: 'No running about, I get puffed out.' },
  short: { label: 'short', cosy: ['short bits I can read one at a time', 'quick little pieces'],
    tricky: ['I only have time for a few pages at once.', 'I want to finish a bit before my tea goes cold.'],
    no: 'nothing short', noTricky: 'I want one long story I can sink into.' },
  gentle: { label: 'gentle', cosy: ['something gentle and calm', 'soft, cosy words'],
    tricky: ['Reading it should feel like a warm blanket.', 'Nothing bad happens, I promise.'],
    no: 'nothing too calm', noTricky: 'I want excitement, not calm!' },
  colour: { label: 'colours', cosy: ['lots of colours', 'colour ideas'], tricky: ['It should be full of colours.', 'I want a whole rainbow in my hooves.'],
    no: 'nothing about colours', noTricky: 'I only like black and white, like my spots.' },
  craft: { label: 'making things', cosy: ['making things by hoof', 'crafty projects'], tricky: ['I want to make something of my own.', 'I should finish it with something to show for it.'],
    no: 'no crafty stuff', noTricky: 'But I am all hooves, so nothing I have to make.' },
  sky: { label: 'flying', cosy: ['flying', 'floating up in the sky'], tricky: ['Somebody leaves the ground on purpose.', 'The clouds get a visitor.'],
    no: 'no flying', noTricky: 'I am scared of heights, so no flying.' },
  tea: { label: 'tea time', cosy: ['a tea party', 'teatime'], tricky: ['Someone puts the kettle on and things get strange.', 'Milk and two sugars, and a slice of cake.'],
    no: 'no tea parties', noTricky: 'I am a cocoa cow, no tea parties.' },
  creatures: { label: 'other animals', cosy: ['animals that are not cows', 'some surprising creatures'],
    tricky: ['Not everyone in it says "moo".', 'There is somebody with a lot more legs, or teeth, than us.'],
    no: 'only cows please', noTricky: 'Only cows in it, please.' },
  garden: { label: 'gardening', cosy: ['a garden', 'growing flowers'], tricky: ['Things grow, slowly, with a bit of help.', 'Bring a watering can and a little patience.'],
    no: 'no gardening', noTricky: 'I have black hooves, not green ones, so no gardening.' },
  treasure: { label: 'treasure', cosy: ['a treasure hunt', 'a treasure map'], tricky: ['X marks the spot.', 'Somebody has a very old, very crumpled map.'],
    no: 'no treasure hunts', noTricky: 'And nobody digging for gold.' },
  music: { label: 'music', cosy: ['music', 'a band'], tricky: ['It should make my tail tap along.', 'I want to hum it afterwards.'],
    no: 'no music', noTricky: 'Quiet, please, no music.' },
  fancy: { label: 'fancy', cosy: ['fancy, glamorous cows', 'lots of sparkle'], tricky: ['Somebody in it is very, very rich.', 'Silk bows and golden bells.'],
    no: 'nothing fancy', noTricky: 'Plain and simple, nobody posh.' },
};

// Each book's tags, and which genre shelf it sits on in the full house list.
export const BOOK_TAGS = {
  hay: ['colour', 'funny', 'home', 'craft'],
  moostery: ['mystery', 'friends', 'travel', 'food', 'fair'],
  gatsbeef: ['romance', 'party', 'water', 'fancy'],
  gone: ['longago', 'storm', 'drama', 'home'],
  lord: ['magic', 'quest', 'smallhero', 'friends'],
  mooby: ['water', 'boats', 'chase', 'storm'],
  secret: ['nature', 'night', 'funny', 'true'],
  milk: ['bedtime', 'food', 'little', 'gentle'],
  beefing: ['funny', 'argument'],
  udders: ['siblings', 'drama', 'home'],
  terrifying: ['spooky', 'night', 'mystery'],
  hitchhiker: ['space', 'funny', 'travel', 'creatures'],
  butter: ['recipe', 'food', 'family'],
  hoof: ['sport', 'smallhero', 'friends'],
  poems: ['short', 'gentle', 'nature'],
  pride: ['romance', 'longago', 'party', 'siblings'],
  hungry: ['little', 'food', 'nature', 'short'],
  eighty: ['travel', 'chase', 'water', 'sky', 'fancy'],
  alice: ['magic', 'tea', 'funny', 'creatures'],
  hound: ['mystery', 'spooky', 'night', 'creatures'],
  heifers: ['family', 'siblings', 'longago', 'home'],
  jurassic: ['creatures', 'true', 'funny'],
  wind: ['friends', 'nature', 'water', 'creatures', 'boats'],
  clover: ['garden', 'nature', 'smallhero'],
  cheese: ['treasure', 'boats', 'water', 'food', 'quest'],
  knit: ['craft', 'colour', 'gentle'],
  chairs: ['music', 'party', 'funny'],
  moon: ['space', 'longago', 'true', 'sky'],
  tea: ['bedtime', 'little', 'tea', 'food'],
  jokes: ['funny', 'short'],
  puddles: ['springtime', 'nature', 'little', 'funny'],
  sandcastle: ['summertime', 'water', 'friends', 'craft'],
  harvestmoon: ['autumn', 'night', 'food', 'home'],
  snowday: ['wintertime', 'friends', 'gentle', 'food'],
};

export const GENRE_SHELVES = [
  { id: 'mystery', name: 'Mystery and spooky', books: ['moostery', 'terrifying', 'hound'] },
  { id: 'adventure', name: 'Magic and adventure', books: ['lord', 'alice', 'mooby', 'eighty', 'cheese', 'hoof'] },
  { id: 'cosy', name: 'Cosy and bedtime', books: ['milk', 'tea', 'hungry', 'poems', 'wind'] },
  { id: 'funny', name: 'Funny', books: ['beefing', 'hitchhiker', 'jokes', 'chairs'] },
  { id: 'heart', name: 'Romance and family', books: ['gatsbeef', 'udders', 'pride', 'heifers'] },
  { id: 'true', name: 'Long ago and true', books: ['gone', 'secret', 'jurassic', 'moon'] },
  { id: 'making', name: 'Making and growing', books: ['hay', 'butter', 'knit', 'clover'] },
  { id: 'seasons', name: 'This season', books: ['puddles', 'sandcastle', 'harvestmoon', 'snowday'] },
];
// Seasonal books are only on the shelves in their season.
export const onShelfNow = (id, t = Date.now()) => { const b = BOOKS.find((x) => x.id === id); return !!b && (!b.season || b.season === seasonOf(t)); };
export const seasonBook = (t = Date.now()) => BOOKS.find((b) => b.season === seasonOf(t));

const OPENERS = [
  'My calf has a sniffly cold and needs cheering up.', "It's my nan's birthday on Sunday.", "I've got a long train ride tomorrow.",
  'Rainy days make me want to curl up with a book.', "It's my turn to pick for book club!", 'I just finished a book and I miss it already.',
  "I'm looking for a present for my best friend.", 'The farmer gave me the whole day off!', 'My little brother says reading is boring.',
  "I've got a mug of cocoa and a free afternoon.", "I'm off camping by the creek this weekend.", 'My grandpa is staying with us this week.',
  "I'm hiding from my chores, shhh.", "It's my first time in a bookshop!", 'My twin and I want to read the same book.',
  'I need something for the long winter evenings.', 'My teacher says I should read more.', "I've been saving my pocket money for this!",
];
const ASKS = [
  (a) => `Have you got a book with ${a}?`, (a) => `I'd love a story with ${a}.`, (a) => `I'm in the mood for ${a}.`,
  (a) => `Could you find me something with ${a}?`, (a) => `Something with ${a} would be perfect.`, (a) => `I'm hoping for ${a}.`,
];
const NO_LINES = [(n) => `Oh, and ${n}, please!`, (n) => `But ${n}, please.`, (n) => `Just ${n}!`];
const TRICKY_INTROS = ['"Hmm, let me think what I\'m after..."', '"I\'ll give you some clues. Ready?"', '"Can you guess what I want?"', '"Let\'s see how clever you are..."'];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const join = (xs) => (xs.length < 2 ? xs[0] : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
export const tagsOf = (id) => BOOK_TAGS[id] || [];
export const bookById = (id) => BOOKS.find((b) => b.id === id);
const has = (id, t) => tagsOf(id).includes(t);
// Books that fit all the clues (and don't have the "no thanks" tag).
const fits = (tags, no) => BOOKS.filter((b) => tags.every((t) => has(b.id, t)) && !(no && has(b.id, no))).map((b) => b.id);

// Choose clue tags that point to only one book.
function chooseClues(target, mode) {
  const own = tagsOf(target);
  const combos = [];
  for (let i = 0; i < own.length; i++) for (let j = i + 1; j < own.length; j++) combos.push([own[i], own[j]]);
  // Seasonal books always give their season as one of the clues.
  const sea = ['springtime', 'summertime', 'autumn', 'wintertime'];
  const order = shuffle(combos).sort((a, b) => b.some((t) => sea.includes(t)) - a.some((t) => sea.includes(t)));
  for (const pair of order) {
    const others = fits(pair).filter((id) => id !== target);
    if (mode === 'tricky') {
      // A "no thanks" tag that every look-alike has and the target doesn't.
      const pool = others.length ? others : BOOKS.map((b) => b.id).filter((id) => id !== target && pair.some((t) => has(id, t)));
      const noTags = Object.keys(TAGS).filter((t) => !has(target, t) && pool.length && (others.length ? others.every((id) => has(id, t)) : pool.some((id) => has(id, t))));
      if (noTags.length) return { tags: pair, no: pick(noTags) };
    } else if (!others.length) {
      // Cosy: sometimes add a "no thanks" for flavour.
      const near = BOOKS.map((b) => b.id).filter((id) => id !== target && pair.some((t) => has(id, t)));
      const noTags = Object.keys(TAGS).filter((t) => !has(target, t) && near.some((id) => has(id, t)));
      return { tags: pair, no: Math.random() < 0.35 && noTags.length ? pick(noTags) : null };
    } else {
      // Two clues match more than one book: a "no thanks" or a third clue sorts it out.
      const noTags = Object.keys(TAGS).filter((t) => !has(target, t) && others.every((id) => has(id, t)));
      if (noTags.length) return { tags: pair, no: pick(noTags) };
      const third = own.find((t) => !pair.includes(t) && fits([...pair, t]).length === 1);
      if (third) return { tags: [...pair, third], no: null };
    }
  }
  // Fallback: all of the book's tags.
  return { tags: own.slice(0, 3), no: null };
}

// Build a new request. mode: 'cosy' or 'tricky'. recent: ids of recent answers to avoid.
export function makeRequest(mode, recent = []) {
  const ids = BOOKS.map((b) => b.id).filter((id) => BOOK_TAGS[id] && onShelfNow(id));
  const fresh = ids.filter((id) => !recent.includes(id));
  // About one Curious Cow in four asks for this season's book.
  const sb = seasonBook();
  const target = sb && !recent.includes(sb.id) && Math.random() < 0.25 ? sb.id : pick(fresh.length ? fresh : ids);
  const { tags, no } = chooseClues(target, mode);
  const req = { mode, target, tags, no, hinted: false, peeks: mode === 'tricky' ? 1 : 0, peeked: [] };
  if (mode === 'tricky') {
    req.intro = pick(TRICKY_INTROS);
    req.lines = tags.map((t) => pick(TAGS[t].tricky));
    if (no) req.lines.push(TAGS[no].noTricky);
  } else {
    const parts = tags.map((t) => pick(TAGS[t].cosy));
    req.text = `${pick(OPENERS)} ${pick(ASKS)(join(parts))}${no ? ' ' + pick(NO_LINES)(TAGS[no].no) : ''}`;
  }
  req.shelf = todaysShelf(req);
  return req;
}

// Six books: the right one, look-alikes, and a few random ones.
function todaysShelf(req) {
  const others = BOOKS.map((b) => b.id).filter((id) => id !== req.target && onShelfNow(id));
  const score = (id) => req.tags.filter((t) => has(id, t)).length + (req.no && has(id, req.no) ? 1.5 : 0);
  const alike = shuffle(others.filter((id) => score(id) > 0)).sort((a, b) => score(b) - score(a));
  const nAlike = req.mode === 'tricky' ? 3 : 2;
  const chosen = alike.slice(0, nAlike);
  const rest = shuffle(others.filter((id) => !chosen.includes(id)));
  return shuffle([req.target, ...chosen, ...rest.slice(0, 5 - chosen.length)]);
}

// 'perfect', 'close' or 'other', plus a little line from the cow.
export function judge(req, id) {
  if (id === req.target) return { quality: 'perfect', line: 'Moo! That is exactly what I wanted!' };
  if (req.no && has(id, req.no)) return { quality: 'other', line: `Oh dear, I did say ${TAGS[req.no].no}! I will give it a try anyway.` };
  const n = req.tags.filter((t) => has(id, t)).length;
  if (n > 0) return { quality: 'close', line: n > 1 ? 'Ooh, that is so close! I will love it.' : 'Ooh, that sounds lovely. Close enough!' };
  return { quality: 'other', line: 'Hmm, not quite what I meant, but I will give it a try!' };
}

// A plain-words hint for Tricky mode: one clue in cosy wording.
export function hintText(req) {
  const t = req.tags[0];
  return `"Oh, I mean ${TAGS[t].cosy[0]}."`;
}

export const clueChips = (req) => [...req.tags.map((t) => ({ text: TAGS[t].label, no: false })), ...(req.no ? [{ text: `not ${TAGS[req.no].label}`, no: true }] : [])];

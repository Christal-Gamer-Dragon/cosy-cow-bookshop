// Story mode: the tale of how your cow came to town and opened The Dairy Tale, in chapters that open
// as the town grows, plus little storylines for the townsfolk (Butterbun, Tinker, Purl, Bramble, Dot and
// Strawberry Cow). Each chapter is a few illustrated pages; reading one gives hearts, and some give
// your cow something new to wear.
import { G, save, changed, E } from './game.js?v=202612200220';
import { COWS } from './data.js?v=202612200220';
import { cowSVG } from './art.js?v=202612200220';
import { BAKER } from './bakery.js?v=202612200220';
import { PURL } from './knitshop.js?v=202612200220';
import { BRAMBLE } from './market.js?v=202612200220';
import { TINKER } from './toystore.js?v=202612200220';
import { DRIVER } from './van.js?v=202612200220';
import { esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612200220';
import { play } from './audio.js?v=202612200220';
import { me, myCowSVG, giveWear, wearOf, wearSVG, openMyCow } from './mycow.js?v=202612200220';

const O = '#6b4a3f';
const cow = (id) => COWS.find((c) => c.id === id);
const PEOPLE = { baker: BAKER, purl: PURL, bramble: BRAMBLE, tinker: TINKER, dot: DRIVER,
  granny: { id: 'granny', name: 'Granny Moo', base: '#fffaf3', spot: '#c9b8a8', snout: '#ffd0c8', acc: 'glasses' } };
const who = (k) => PEOPLE[k] || cow(k);
const shelvesOpen = (s) => E.unlockedShelves(s).length;
const built = (s) => Object.keys((s.town && s.town.built) || {}).length;
const hotelStays = (s) => (s.bay && s.bay.hotel && s.bay.hotel.stays) || 0;
const lvl = (s, id) => ((s.friends || {})[id] || {}).lvl || 0;

// ---------- the main story ----------
// Each page: [speaker, text]. 'me' is your cow, 'narr' is the storyteller. {me} becomes her name.
export const CHAPTERS = [
  { id: 'c1', title: 'A cow comes to town', scene: 'station', open: () => true, hint: '', hearts: 10,
    pages: [['narr', 'The little train puffed into town on a rainy spring morning. Out stepped a cow with one suitcase, one umbrella and a very big dream.'],
      ['granny', 'Oh! You must be my grand-calf! Welcome, {me}. I have kept the old bookshop dusted for you, more or less.'],
      ['me', 'A whole bookshop? With shelves, and a counter, and a little bell on the door?'],
      ['granny', 'One shelf, a counter and a bell that sticks. But the town loves a good story. Make it yours, dear.'],
      ['narr', 'And so The Dairy Tale opened its doors again. First, though, every shopkeeper needs to look the part…']] },
  { id: 'c2', title: 'The first customers', scene: 'shop', open: (s) => shelvesOpen(s) >= 2, hint: 'Open a second bookshelf.', hearts: 15, wear: 'apron',
    pages: [['strawberry', 'Hello? Is the bookshop open? I have been waiting all year for a new picture book!'],
      ['me', 'Open and ready! Picture books on the left, silly stories just arrived.'],
      ['banana', 'Silly stories? Say no more. I shall read them all out loud. Loudly.'],
      ['granny', 'Two shelves already! Here, this was my old apron. It has a pocket for bookmarks and one for biscuits.']] },
  { id: 'c3', title: 'Petals next door', scene: 'flowers', open: (s) => (s.fshop.sold || 0) >= 1, hint: 'Sell a flower in the Flower Shop.', hearts: 15, wear: 'flowercrown',
    pages: [['narr', 'The empty shop next door had been quiet for years. Now there were pots on the step and seeds in the soil.'],
      ['matcha', 'You grew these yourself? They smell like spring and green tea. I will take a bunch for my reading nook.'],
      ['me', 'A book and a flower. That is a perfect afternoon.'],
      ['matcha', 'Then you should have a crown for it. I made it from your first daisies. Do not tell the bees.']] },
  { id: 'c4', title: 'A stray at the door', scene: 'pets', open: (s) => (s.pshop.rescued || 0) + (s.pshop.adopted || 0) >= 1, hint: 'Rescue or rehome a pet at the Pet Shop.', hearts: 25,
    pages: [['narr', 'One rainy evening, a small, soggy someone sat on the Pet Shop step and refused to leave.'],
      ['me', 'Oh, you poor thing! Come in, come in. There is a warm blanket and a biscuit with your name on it.'],
      ['peach', 'Every pet in town deserves a happy ending. Just like in my romance novels, but with more tail wagging.'],
      ['narr', 'Word spread fast. Soon the Pet Shop was the cosiest place on the street, after the bookshop, of course.']] },
  { id: 'c5', title: 'Lanterns in the square', scene: 'square', open: (s) => !!(s.tea && s.tea.built), hint: 'Build the tea house on the town map.', hearts: 25, wear: 'lantern',
    pages: [['narr', 'With the fountain splashing and the tea house open, the town square glowed after dark.'],
      ['cocoa', 'Tea, a mystery novel and a lantern. I already know who did it. (I do not know who did it.)'],
      ['me', 'The whole town is reading together. Granny would love this.'],
      ['granny', 'Granny does love this! Here, take my old paper lantern. Every shopkeeper needs a light for late-night stories.']] },
  { id: 'c6', title: 'The case of the missing bookmark', scene: 'shop', open: (s) => (s.totals.recs || 0) >= 15, hint: 'Help 15 Curious Cows find the right book.', hearts: 30, wear: 'monocle',
    pages: [['cocoa', 'Detective {me}! My lucky bookmark has vanished. It was right here, in chapter eleven!'],
      ['me', 'Hmm. A trail of biscuit crumbs… leading to… the cosy chair.'],
      ['narr', 'Under the cushion: the bookmark, three pencils, a sock and a very guilty-looking cat.'],
      ['cocoa', 'Case closed! You helped so many cows find their books, finding one bookmark was easy. Take my monocle, detective.']] },
  { id: 'c7', title: 'Wool, veg and a very long list', scene: 'market', open: (s) => !!(s.market && s.market.open), hint: 'Open the Farmers Market.', hearts: 40,
    pages: [['bramble', 'Fresh carrots! Sweet peas! Blueberries the size of buttons! Come one, come all!'],
      ['purl', 'And mittens for anyone whose hooves are cold from carrying carrots.'],
      ['me', 'Our little street is a whole market town now.'],
      ['bramble', 'Thanks to you, shopkeeper. You brought the readers, and readers get hungry.']] },
  { id: 'c8', title: 'Grand Avenue', scene: 'avenue', open: (s) => built(s) >= 6, hint: 'Finish the five town projects and the Grand theatre.', hearts: 50, wear: 'cape',
    pages: [['narr', 'The curtain rose on opening night at the Grand theatre. The whole town wore its best ribbons.'],
      ['katrina', 'Darling! Tonight we perform "Udderly Terrifying". I play the ghost. I am very good at being spooky.'],
      ['me', 'From one dusty shelf to a theatre on Grand Avenue. Who would have guessed?'],
      ['granny', 'I would. I always knew. Here, a story cape, for the best storyteller in town.']] },
  { id: 'c9', title: 'A ticket to the sea', scene: 'sea', open: (s) => !!(s.bay && s.bay.open), hint: 'Open the Buttercup Bay branch.', hearts: 60,
    pages: [['narr', 'The train went further this time, past the hills, until the air smelled of salt and ice cream.'],
      ['dot', 'Buttercup Bay! I drive the van there sometimes. Cows read on the beach and get sand in every book.'],
      ['me', 'A second Dairy Tale, by the sea. With a pier! And a carousel!'],
      ['dot', 'And sea stories. So many sea stories. Bring sunglasses.']] },
  { id: 'c10', title: 'The Seaview welcome', scene: 'hotel', open: (s) => hotelStays(s) >= 1, hint: 'Welcome your first guest at the Seaview hotel.', hearts: 80, wear: 'gradcap',
    pages: [['narr', 'The first guest of the Seaview hotel signed the book in the lobby and asked for a room with a view of the sea.'],
      ['blueberry', 'Is there a reading lamp? And maybe a dragon book? I believe in dragons, quietly and firmly.'],
      ['me', 'There is always a book waiting by every bed. That is the Dairy Tale promise.'],
      ['granny', 'A bookshop, a town, a seaside hotel… You have earned your bookworm cap, my dear. The story goes on.']] },
];

// ---------- townsfolk storylines: three parts each ----------
export const FOLK = [
  { id: 'baker', name: 'Butterbun\'s secret recipe', who: 'baker', scene: 'bakery', stat: (s) => (s.bakery && s.bakery.total) || 0, at: [1, 10, 30], unit: 'bakes bought at the bakery',
    parts: [[['baker', 'Shh. Can you keep a secret? My cinnamon swirls have a secret ingredient. It is not cinnamon.'], ['me', 'What is it?'], ['baker', 'Ask me again when you have bought a few more buns.']],
      [['baker', 'The secret ingredient… is a pinch of nutmeg and reading the dough a bedtime story.'], ['me', 'A bedtime story?'], ['baker', 'Happy dough rises higher. Everyone knows that.']],
      [['baker', 'I wrote it all down, every recipe, in a book. Would you sell it in your shop?'], ['me', 'A Butterbun cookbook! It will be a bestseller.'], ['baker', 'Only if the pages smell like cinnamon. I will see to it.']]] },
  { id: 'tinker', name: 'Tinker\'s big invention', who: 'tinker', scene: 'toys', stat: (s) => (s.toys && s.toys.sold) || 0, at: [1, 50, 200], unit: 'toys sold on the Toy Shelf',
    parts: [[['tinker', 'I am building the greatest toy ever made. It has wheels. And wings. And a very small bell.'], ['me', 'What does it do?'], ['tinker', 'I will know when it is finished!']],
      [['tinker', 'It flew! For three seconds. Then it landed in Butterbun\'s flour.'], ['me', 'So it is a flying, flour-dusting… toy?'], ['tinker', 'A snow machine! I meant to do that.']],
      [['tinker', 'Look! The Snowcow 3000. It makes tiny snowflakes over the Toy Shelf for every calf who visits.'], ['me', 'Tinker, it is wonderful.'], ['tinker', 'I know. I am a genius. A small one.']]] },
  { id: 'purl', name: 'Purl\'s knitting circle', who: 'purl', scene: 'yarn', stat: (s) => (s.yarn && s.yarn.knitted) || 0, at: [1, 25, 100], unit: 'pieces knitted at the Woolly Nook',
    parts: [[['purl', 'Every Thursday the knitting circle meets. Nobody has finished a scarf in eleven years.'], ['me', 'Why not?'], ['purl', 'We talk too much. Mostly about books.']],
      [['purl', 'We decided to knit one very long scarf, all together, for the whole town.'], ['me', 'How long?'], ['purl', 'From the bookshop to the fountain. And back.']],
      [['purl', 'It is finished! We wrapped it round the clock tower. Even the pigeons are cosy.'], ['me', 'The town has never looked so snug.'], ['purl', 'Next year: matching mittens for the ducks.']]] },
  { id: 'bramble', name: 'Bramble\'s prize pumpkin', who: 'bramble', scene: 'market', stat: (s) => (s.market && s.market.sold) || 0, at: [1, 50, 200], unit: 'produce sold at the market',
    parts: [[['bramble', 'This year, I will grow the biggest pumpkin the town has ever seen. I can feel it in my hooves.'], ['me', 'How big?'], ['bramble', 'Big enough to read inside.']],
      [['bramble', 'It is the size of a wheelbarrow now. I sing to it every morning.'], ['me', 'What do you sing?'], ['bramble', 'Sea shanties. It seems to like them.']],
      [['bramble', 'First prize! And look: I carved it into a reading nook. Calves can sit inside with a book.'], ['me', 'You really did it!'], ['bramble', 'Told you. Big enough to read inside.']]] },
  { id: 'dot', name: 'Dot\'s long road', who: 'dot', scene: 'road', stat: (s) => (s.van && s.van.trips) || 0, at: [1, 10, 30], unit: 'trips in the library van',
    parts: [[['dot', 'My van and I have driven every road in the county. Well, nearly every road.'], ['me', 'Which one is left?'], ['dot', 'The one over the misty hill. Nobody knows where it goes.']],
      [['dot', 'I drove halfway up the misty hill and found a village of cows who had never seen a library.'], ['me', 'Never?'], ['dot', 'They had one book. A cookbook. They read it as a mystery.']],
      [['dot', 'Now the hill village has a reading club. They send you this: a thank-you card made of pressed clover.'], ['me', 'Every road leads to a story.'], ['dot', 'That is going on the side of my van.']]] },
  { id: 'berry', name: 'Strawberry Cow\'s pen pal', who: 'strawberry', scene: 'shop', stat: (s) => lvl(s, 'strawberry'), at: [1, 3, 5], unit: 'friendship levels with Strawberry Cow',
    parts: [[['strawberry', 'I have a pen pal in a faraway town. She sends me drawings of her bookshop.'], ['me', 'Another bookshop? Is it nice?'], ['strawberry', 'Not as nice as this one. Shh, do not tell her.']],
      [['strawberry', 'My pen pal wants to visit! But she is shy. What if she does not like it here?'], ['me', 'We will make it so cosy she never wants to leave.'], ['strawberry', 'Fairy lights. We need more fairy lights.']],
      [['strawberry', 'She came! She loved it! She bought six picture books and cried at the last page of every one.'], ['me', 'That is the best review we have ever had.'], ['strawberry', 'She wants to be pen pals with you too now. I said only if she writes in pink.']]] },
];

// ---------- state ----------
export function story(s = G.state) {
  if (!s.story || typeof s.story !== 'object') s.story = {};
  const t = s.story; t.read = t.read || {}; t.seen = t.seen || {};
  return t;
}
const folkKey = (f, i) => `${f.id}:${i}`;
export const folkOpen = (s, f, i) => f.stat(s) >= f.at[i];
// Chapters (and townsfolk parts) that are open and not read yet.
export function storyWaiting(s = G.state) {
  const t = story(s); let n = 0;
  CHAPTERS.forEach((c, i) => { if (!t.read[c.id] && c.open(s) && (i === 0 || t.read[CHAPTERS[i - 1].id])) n++; });
  for (const f of FOLK) f.parts.forEach((p, i) => { if (!t.read[folkKey(f, i)] && folkOpen(s, f, i) && (i === 0 || t.read[folkKey(f, i - 1)])) n++; });
  return n;
}
export function nextChapter(s = G.state) {
  const t = story(s);
  return CHAPTERS.find((c) => !t.read[c.id]) || null;
}
// Say once when something new can be read (checked every few seconds).
export function checkStory(s = G.state) {
  const t = story(s); const waiting = [];
  CHAPTERS.forEach((c, i) => { if (!t.read[c.id] && c.open(s) && (i === 0 || t.read[CHAPTERS[i - 1].id])) waiting.push([c.id, `Chapter ${i + 1}: ${c.title}`]); });
  for (const f of FOLK) f.parts.forEach((p, i) => { const k = folkKey(f, i); if (!t.read[k] && folkOpen(s, f, i) && (i === 0 || t.read[folkKey(f, i - 1)])) waiting.push([k, `${f.name}, part ${i + 1}`]); });
  const fresh = waiting.filter(([k]) => !t.seen[k]);
  if (!fresh.length) return;
  for (const [k] of fresh) t.seen[k] = Date.now();
  save();
  if (fresh[0][0] === 'c1') return; // the first chapter opens on its own
  toast(`📖 A new story page is ready: <b>${esc(fresh[0][1])}</b>. Read it in ✨ Cosy corner › Story.`, 4600);
}

// ---------- backdrops ----------
const BG = {
  station: ['#cfe3f5', '#e9f2fa', (g) => `<rect x="0" y="96" width="300" height="54" fill="#d9c8b4"/><path d="M0 104 H300 M0 112 H300" stroke="#a88a6a" stroke-width="3"/>${[20, 60, 100, 140, 180, 220, 260].map((x) => `<rect x="${x}" y="100" width="24" height="16" fill="#8a6a4a" opacity=".5"/>`).join('')}<rect x="186" y="34" width="110" height="62" rx="8" fill="#ff8fb1" stroke="${O}" stroke-width="2.4"/><rect x="198" y="46" width="24" height="20" rx="4" fill="#cfe3f5" stroke="${O}" stroke-width="2"/><rect x="230" y="46" width="24" height="20" rx="4" fill="#cfe3f5" stroke="${O}" stroke-width="2"/><rect x="262" y="46" width="24" height="20" rx="4" fill="#cfe3f5" stroke="${O}" stroke-width="2"/><circle cx="206" cy="98" r="8" fill="#6b4a3f"/><circle cx="276" cy="98" r="8" fill="#6b4a3f"/><path d="M210 34 q-6 -14 6 -18 q10 -8 18 2" fill="#fff" stroke="${O}" stroke-width="1.6" opacity=".9"/>${g.rain}`],
  shop: ['#fde8ef', '#fff6ea', () => `<rect x="0" y="100" width="300" height="50" fill="#f2d3a9"/><path d="M0 100 H300" stroke="${O}" stroke-width="2"/>${[0, 1, 2].map((i) => `<rect x="${20 + i * 86}" y="18" width="76" height="80" rx="4" fill="#c99a6b" stroke="${O}" stroke-width="2"/>${[0, 1, 2].map((r) => `<path d="M${24 + i * 86} ${44 + r * 24} H${92 + i * 86}" stroke="${O}" stroke-width="2"/>${[0, 1, 2, 3, 4, 5, 6].map((b) => `<rect x="${26 + i * 86 + b * 9}" y="${26 + r * 24}" width="7" height="17" rx="1" fill="${['#f7a8c4', '#ffd36e', '#9fd8a8', '#a9c8f5', '#c6a8f0'][(b + r + i) % 5]}"/>`).join('')}`).join('')}`).join('')}<path d="M0 8 Q30 22 60 8 Q90 22 120 8 Q150 22 180 8 Q210 22 240 8 Q270 22 300 8" stroke="#ff8fb1" stroke-width="2" fill="none"/>`],
  flowers: ['#e6f7ea', '#fff8f0', () => `<rect x="0" y="104" width="300" height="46" fill="#cfe8c2"/>${[30, 80, 130, 180, 230, 270].map((x, i) => `<rect x="${x - 12}" y="86" width="24" height="20" rx="3" fill="#e3ad74" stroke="${O}" stroke-width="1.8"/><path d="M${x} 86 V66" stroke="#6cbf5c" stroke-width="2.4"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="4" ry="6.5" transform="translate(${x} 60) rotate(${a}) translate(0 -5)" fill="${['#ff8fb1', '#ffd86b', '#c6a8f0', '#fff', '#ffb48a', '#9fd8c4'][i]}" stroke="${O}" stroke-width="1"/>`).join('')}<circle cx="${x}" cy="60" r="3.4" fill="#ffd86b" stroke="${O}" stroke-width="1"/>`).join('')}`],
  pets: ['#e8f0ff', '#fff6ea', (g) => `<rect x="0" y="100" width="300" height="50" fill="#d8c3a5"/><rect x="40" y="70" width="70" height="34" rx="6" fill="#ffd6e5" stroke="${O}" stroke-width="2"/><path d="M40 80 Q75 60 110 80" fill="none" stroke="${O}" stroke-width="2"/><rect x="190" y="70" width="70" height="34" rx="6" fill="#d6ecff" stroke="${O}" stroke-width="2"/>${[[75, 92], [225, 92]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="8" fill="#fff6e8" stroke="${O}" stroke-width="1.6"/>`).join('')}${g.rain}`],
  square: ['#2c3770', '#5a5a9a', () => `${Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 53 + 11) % 300}" cy="${(i * 29 + 7) % 60 + 6}" r="1.4" fill="#fff8d6"/>`).join('')}<rect x="0" y="100" width="300" height="50" fill="#b9a9c9"/><ellipse cx="150" cy="104" rx="46" ry="10" fill="#cfe3f5" stroke="${O}" stroke-width="2"/><rect x="144" y="74" width="12" height="30" fill="#e8e0f0" stroke="${O}" stroke-width="2"/><path d="M150 74 q-14 -10 -20 6 M150 74 q14 -10 20 6" stroke="#9fd0f0" stroke-width="2.4" fill="none"/><path d="M0 30 Q75 54 150 30 Q225 54 300 30" stroke="${O}" stroke-width="1.4" fill="none"/>${[30, 75, 120, 180, 225, 270].map((x, i) => `<ellipse cx="${x}" cy="${40 + (i % 2) * 4}" rx="7" ry="9" fill="${['#ff8f6b', '#ffd86b', '#ff8fb1'][i % 3]}" stroke="${O}" stroke-width="1.4"/><circle cx="${x}" cy="${42 + (i % 2) * 4}" r="16" fill="#fff3b0" opacity=".18"/>`).join('')}`],
  market: ['#fff3d6', '#fffaf0', () => `<rect x="0" y="100" width="300" height="50" fill="#e8d5b5"/>${[[20, '#ff8fb1'], [110, '#9fd8c4'], [200, '#ffd86b']].map(([x, c]) => `<path d="M${x} 46 H${x + 80} L${x + 86} 60 H${x - 6}Z" fill="${c}" stroke="${O}" stroke-width="2"/><path d="M${x} 60 V100 M${x + 80} 60 V100" stroke="${O}" stroke-width="2.4"/><rect x="${x + 6}" y="80" width="68" height="20" rx="3" fill="#c99a6b" stroke="${O}" stroke-width="2"/>${[0, 1, 2, 3].map((k) => `<circle cx="${x + 16 + k * 16}" cy="78" r="6" fill="${['#ff7f50', '#ffb347', '#9acd32', '#8a7fd6'][k]}" stroke="${O}" stroke-width="1.2"/>`).join('')}`).join('')}`],
  avenue: ['#ffe0e6', '#fff6ea', () => `<rect x="0" y="104" width="300" height="46" fill="#e8d5c5"/><rect x="70" y="30" width="160" height="74" fill="#fff6e8" stroke="${O}" stroke-width="2.4"/><path d="M60 32 L150 6 L240 32Z" fill="#ff8fb1" stroke="${O}" stroke-width="2.4"/>${[90, 120, 150, 180, 210].map((x) => `<rect x="${x - 5}" y="44" width="10" height="60" fill="#fff" stroke="${O}" stroke-width="1.6"/>`).join('')}<path d="M110 104 V76 Q150 56 190 76 V104" fill="#c0392b" stroke="${O}" stroke-width="2"/>${[30, 270].map((x) => `<circle cx="${x}" cy="60" r="18" fill="#9fd8a8" stroke="${O}" stroke-width="2"/><rect x="${x - 3}" y="76" width="6" height="28" fill="#8a5a3a"/>`).join('')}`],
  sea: ['#bfe3f0', '#e8f6fb', () => `<rect x="0" y="80" width="300" height="30" fill="#7fc4e0"/><path d="M0 84 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" stroke="#fff" stroke-width="2" fill="none"/><rect x="0" y="108" width="300" height="42" fill="#f2e2b8"/><rect x="190" y="56" width="90" height="10" fill="#c99a6b" stroke="${O}" stroke-width="2"/>${[200, 230, 260].map((x) => `<path d="M${x} 66 V100" stroke="${O}" stroke-width="3"/>`).join('')}<circle cx="60" cy="30" r="16" fill="#ffe28a" stroke="${O}" stroke-width="2"/><path d="M110 40 q8 -6 16 0 M130 30 q6 -5 12 0" stroke="${O}" stroke-width="1.6" fill="none"/>`],
  hotel: ['#cfe8f5', '#fff6ea', () => `<rect x="0" y="110" width="300" height="40" fill="#f2e2b8"/><rect x="90" y="12" width="120" height="98" rx="4" fill="#fff6e8" stroke="${O}" stroke-width="2.4"/>${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<rect x="${102 + c * 36}" y="${20 + r * 20}" width="24" height="14" rx="2" fill="${(r + c) % 2 ? '#ffd6e5' : '#d6ecff'}" stroke="${O}" stroke-width="1.4"/>`).join('')).join('')}<rect x="132" y="94" width="36" height="16" fill="#c0392b" stroke="${O}" stroke-width="1.6"/><rect x="110" y="2" width="80" height="12" rx="3" fill="#ff8fb1" stroke="${O}" stroke-width="1.8"/><text x="150" y="11" font-size="8" text-anchor="middle" font-family="Cherry Bomb One, sans-serif" fill="#fff">SEAVIEW</text>`],
  bakery: ['#fff1e0', '#fffaf3', () => `<rect x="0" y="100" width="300" height="50" fill="#f2d3a9"/><rect x="20" y="64" width="260" height="36" rx="4" fill="#fff6e8" stroke="${O}" stroke-width="2"/>${[50, 100, 150, 200, 250].map((x, i) => `<ellipse cx="${x}" cy="62" rx="16" ry="9" fill="${['#e8b878', '#ffc9dc', '#d99a5e', '#fff1c4', '#c98a4a'][i]}" stroke="${O}" stroke-width="1.6"/>`).join('')}<path d="M0 10 H300" stroke="#ff8fb1" stroke-width="10" stroke-dasharray="20 20"/>`],
  toys: ['#eef0ff', '#fff6ea', () => `<rect x="0" y="100" width="300" height="50" fill="#e8d5c5"/>${[0, 1, 2].map((r) => `<path d="M30 ${36 + r * 26} H270" stroke="${O}" stroke-width="2.4"/>`).join('')}${[[50, 30, '#ff8fb1'], [100, 30, '#a9c8f5'], [160, 56, '#ffd86b'], [220, 56, '#9fd8c4'], [80, 82, '#c6a8f0'], [200, 82, '#ff8fb1']].map(([x, y, c]) => `<rect x="${x - 10}" y="${y - 16}" width="20" height="16" rx="3" fill="${c}" stroke="${O}" stroke-width="1.6"/>`).join('')}`],
  yarn: ['#f4ecff', '#fff8f4', () => `<rect x="0" y="100" width="300" height="50" fill="#e8d5c5"/>${[40, 90, 140, 190, 240].map((x, i) => `<circle cx="${x}" cy="88" r="13" fill="${['#ff8fb1', '#c6a8f0', '#9fd8c4', '#ffd86b', '#a9c8f5'][i]}" stroke="${O}" stroke-width="1.8"/><path d="M${x - 10} 84 Q${x} 78 ${x + 10} 86 M${x - 11} 92 Q${x} 86 ${x + 11} 94" stroke="${O}" stroke-width="1" fill="none" opacity=".5"/>`).join('')}<path d="M0 30 Q150 60 300 30" stroke="#ff8fb1" stroke-width="3" fill="none"/>`],
  road: ['#d9eefc', '#f3fbff', () => `<path d="M0 150 L120 70 H180 L300 150Z" fill="#c9b8a8"/><path d="M150 76 V150" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/><path d="M0 90 Q60 50 120 72 Q160 40 220 70 Q260 56 300 80 V100 H0Z" fill="#a8d68c" stroke="${O}" stroke-width="1.6"/>${[40, 250].map((x) => `<circle cx="${x}" cy="66" r="14" fill="#8fc46c" stroke="${O}" stroke-width="1.6"/>`).join('')}<path d="M190 40 q20 -10 40 0" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`],
};
function backdrop(scene) {
  const [a, b, draw] = BG[scene] || BG.shop;
  const rain = scene === 'station' || scene === 'pets' ? `<g opacity=".55">${Array.from({ length: 34 }, (_, i) => `<path d="M${(i * 37) % 300} ${(i * 23) % 100} l-3 9" stroke="#7fb8e8" stroke-width="1.4" stroke-linecap="round"/>`).join('')}</g>` : '';
  return `<svg class="st-bg" viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="stg-${scene}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="300" height="150" fill="url(#stg-${scene})"/>${draw({ rain })}</svg>`;
}

// ---------- the reader ----------
const nameOf = (k) => (k === 'me' ? (me().name || 'You') : k === 'narr' ? '' : (who(k) || {}).name || '');
const fill = (t) => t.replace(/\{me\}/g, me().name || 'dear');
function portrait(k, talking) {
  if (k === 'me') return `<div class="st-cow st-me ${talking ? 'talk' : ''}">${myCowSVG('happy')}</div>`;
  const c = who(k); if (!c) return '';
  return `<div class="st-cow st-them ${talking ? 'talk' : ''}">${cowSVG(c, talking ? 'happy' : 'normal')}</div>`;
}
// Read a set of pages. done() runs after the last page.
function readPages({ title, scene, pages }, done, back) {
  let i = 0;
  const other = (pages.find(([k]) => k !== 'me' && k !== 'narr') || [])[0];
  const show = () => {
    const [k, text] = pages[i];
    const md = openModal(`<div class="st-book"><div class="st-stage">${backdrop(scene)}${other ? portrait(other, k === other || k === 'narr') : ''}${portrait('me', k === 'me')}</div>
      <div class="st-text ${k === 'narr' ? 'narr' : ''}">${nameOf(k) ? `<b class="st-who">${esc(nameOf(k))}</b>` : ''}<p>${esc(fill(text))}</p></div>
      <div class="st-foot"><span class="st-title">${esc(title)}</span><span class="st-dots">${pages.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="btns"><button class="pill" id="stBack">${i ? '‹ Back' : 'Close'}</button><button class="pill go" id="stNext">${i < pages.length - 1 ? 'Next ›' : 'The end ✨'}</button></div></div>`);
    md.querySelector('#stBack').onclick = () => { if (i) { i--; play('page'); show(); } else back(); };
    md.querySelector('#stNext').onclick = () => { if (i < pages.length - 1) { i++; play('page'); show(); } else done(); };
  };
  play('page'); show();
}

function finish(key, hearts, wear, back) {
  const s = G.state; const t = story(s);
  if (t.read[key]) { back(); return; }
  t.read[key] = Date.now(); s.hearts += hearts;
  const got = wear && giveWear(wear, s, true);
  save(); changed('hearts'); play('yay'); confetti(50);
  const w = got ? wearOf(wear) : null;
  const md = openModal(`<h2>📖 Chapter complete!</h2>${w ? `<div class="st-gift">${wearSVG(wear, 70)}</div>` : ''}
    <p style="text-align:center">+${hearts} ${ico('heart')}${w ? ` and a new piece for your cow: <b>${esc(w.name)}</b>` : ''}</p>
    ${key === 'c1' && !me(s).made ? '<p class="hint" style="text-align:center">Now give your cow a name and her colours.</p>' : ''}
    <div class="btns">${w || (key === 'c1' && !me(s).made) ? '<button class="pill pink" id="stDress">👗 Dress up</button>' : ''}<button class="pill go" id="stOk">Lovely</button></div>`);
  md.querySelector('#stOk').onclick = back;
  const d = md.querySelector('#stDress'); if (d) d.onclick = () => openMyCow(back);
}

export function openStory(back = null) {
  const s = G.state; const t = story(s);
  const goBack = () => (back ? back() : closeModal());
  const reopen = () => openStory(back);
  const readN = CHAPTERS.filter((c) => t.read[c.id]).length;
  const rows = CHAPTERS.map((c, i) => {
    const prev = i === 0 || t.read[CHAPTERS[i - 1].id]; const open = c.open(s) && prev; const done = !!t.read[c.id];
    return `<button class="st-row ${done ? 'done' : open ? 'ready' : 'locked'}" data-ch="${c.id}" ${open || done ? '' : 'disabled'}><span class="st-num">${i + 1}</span><span class="grow"><b>${open || done ? esc(c.title) : '???'}</b><small>${done ? 'Read ✓ · tap to read again' : open ? `New! +${c.hearts} hearts${c.wear ? ' and something to wear' : ''}` : prev ? esc(c.hint) : 'Read the chapter before first'}</small></span><span class="col-go">${done || open ? '›' : '🔒'}</span></button>`;
  }).join('');
  const folk = FOLK.map((f) => {
    const n = f.parts.filter((_, i) => t.read[folkKey(f, i)]).length;
    const nxt = f.parts.findIndex((_, i) => !t.read[folkKey(f, i)]);
    const can = nxt >= 0 && folkOpen(s, f, nxt);
    const c = who(f.who);
    return `<button class="st-folk ${can ? 'ready' : ''}" data-folk="${f.id}"><span class="st-fcow">${c ? cowSVG(c, 'happy') : ''}</span><span class="grow"><b>${esc(f.name)}</b><small>${n === 3 ? 'All 3 parts read ✓' : can ? `Part ${nxt + 1} is ready!` : `Part ${nxt + 1}: ${f.at[nxt]} ${esc(f.unit)} (${Math.min(f.stat(s), f.at[nxt])} so far)`}</small></span><span class="st-fparts">${[0, 1, 2].map((i) => `<i class="${t.read[folkKey(f, i)] ? 'on' : ''}"></i>`).join('')}</span></button>`;
  }).join('');
  const md = openModal(`<h2>📖 The Dairy Tale</h2>
    <p class="small" style="text-align:center">The story of your cow and the town, a chapter at a time. ${readN} of ${CHAPTERS.length} chapters read.</p>
    <div class="st-list">${rows}</div>
    <div class="swatch-head">Townsfolk stories</div>
    <p class="hint">Each friend in town has a story in three parts that opens as you spend time in their shop.</p>
    <div class="st-list">${folk}</div>
    <div class="btns"><button class="pill" id="stClose">${back ? 'Back' : 'Close'}</button></div>`);
  md.querySelector('#stClose').onclick = goBack;
  md.querySelectorAll('[data-ch]').forEach((b) => {
    b.onclick = () => { const c = CHAPTERS.find((x) => x.id === b.dataset.ch); readPages({ title: c.title, scene: c.scene, pages: c.pages }, () => finish(c.id, c.hearts, c.wear, reopen), reopen); };
  });
  md.querySelectorAll('[data-folk]').forEach((b) => {
    b.onclick = () => {
      const f = FOLK.find((x) => x.id === b.dataset.folk);
      const nxt = f.parts.findIndex((_, i) => !t.read[folkKey(f, i)]);
      let part = nxt;
      if (nxt < 0) part = 2; // all read: read the last part again
      else if (!folkOpen(s, f, nxt)) {
        toast(`${esc(f.name)}: part ${nxt + 1} opens after ${f.at[nxt]} ${esc(f.unit)}.`, 3400);
        if (nxt === 0) return;
        part = nxt - 1;
      }
      readPages({ title: `${f.name} · part ${part + 1}`, scene: f.scene, pages: f.parts[part] }, () => finish(folkKey(f, part), [10, 15, 25][part], null, reopen), reopen);
    };
  });
}
// The first chapter, the first time the story opens by itself.
export function startStory(back = null) {
  const c = CHAPTERS[0];
  const done = back || closeModal;
  readPages({ title: c.title, scene: c.scene, pages: c.pages }, () => finish(c.id, c.hearts, c.wear, () => openMyCow(done)), done);
}

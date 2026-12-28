// Story mode: the tale of how your cow came to town and opened The Dairy Tale, in chapters that open
// as the town grows, plus little storylines for the townsfolk (Butterbun, Tinker, Purl, Bramble, Dot and
// Strawberry Cow). Each chapter is a few illustrated pages; reading one gives hearts, and some give
// your cow something new to wear.
import { G, save, changed, E } from './game.js?v=202612281921';
import { COWS } from './data.js?v=202612281921';
import { cowSVG } from './art.js?v=202612281921';
import { BAKER } from './bakery.js?v=202612281921';
import { PURL } from './knitshop.js?v=202612281921';
import { BRAMBLE } from './market.js?v=202612281921';
import { TINKER } from './toystore.js?v=202612281921';
import { DRIVER } from './van.js?v=202612281921';
import { esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612281921';
import { play } from './audio.js?v=202612281921';
import { CURATOR } from './museumdata.js?v=202612281921';
import { TEAM as AQUA_TEAM } from './aquadata.js?v=202612281921';
import { TEAM as CINE_TEAM } from './cinedata.js?v=202612281921';
import { ART as MUSEUM_THINGS, place } from './museumart.js?v=202612281921';
import { me, myCowSVG, giveWear, wearOf, wearSVG, openMyCow } from './mycow.js?v=202612281921';

const O = '#6b4a3f';
const cow = (id) => COWS.find((c) => c.id === id);
const PEOPLE = { baker: BAKER, purl: PURL, bramble: BRAMBLE, tinker: TINKER, dot: DRIVER, thimble: CURATOR,
  coral: { ...AQUA_TEAM[0], id: 'st-coral' }, reel: { ...CINE_TEAM[0], id: 'st-reel' },
  granny: { id: 'granny', name: 'Granny Moo', base: '#fffaf3', spot: '#c9b8a8', snout: '#ffd0c8', acc: 'glasses' } };
const who = (k) => PEOPLE[k] || cow(k);
const shelvesOpen = (s) => E.unlockedShelves(s).length;
const built = (s) => Object.keys((s.town && s.town.built) || {}).length;
const hotelStays = (s) => (s.bay && s.bay.hotel && s.bay.hotel.stays) || 0;
const lvl = (s, id) => ((s.friends || {})[id] || {}).lvl || 0;

const bayLvl = (s, id) => ((s.bay && s.bay.bld) || {})[id] || 0;
const turtles = (s) => ((s.bay && s.bay.aqua) || {}).freed || 0;
const showings = (s) => ((s.bay && s.bay.cine) || {}).shows || 0;
const goldens = (s) => Object.keys(((s.bay && s.bay.cine) || {}).prem || {}).length;
const onShow = (s) => Object.keys((s.museum && s.museum.on) || {}).length;

// ---------- the main story ----------
// Each page: [speaker, text]. 'me' is your cow, 'narr' is the storyteller. {me} becomes her name.
// A mystery page has a third part: { find, items } hides things in the picture to tap, { ask, right } is a question.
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
  { id: 'c11', title: 'A hospital with a happy ending', scene: 'hospital', open: (s) => bayLvl(s, 'hospital') >= 1, hint: 'Open the hospital in Buttercup Bay.', hearts: 80, wear: 'stethoscope',
    pages: [['narr', 'The first patient at Buttercup Hospital was Banana Cow. She had laughed so hard at a joke book that she got the hiccups.'],
      ['banana', 'It was a really, hic, good joke. Do you want to, hic, hear it?'],
      ['me', 'After your medicine. One glass of water, one blanket, and one very boring book about gravel.'],
      ['banana', 'Gravel comes in many siz… oh. They are gone! You are a genius!'],
      ['granny', 'Every waiting room needs a bookshelf, dear. Stories have been fixing cows for years. Here, a stethoscope of your own.']] },
  { id: 'c12', title: 'Cucumbers and quiet', scene: 'spa', open: (s) => bayLvl(s, 'spa') >= 1, hint: 'Open the Clover spa in Buttercup Bay.', hearts: 80, wear: 'towel',
    pages: [['narr', 'The Clover spa had one rule: no worrying past this point. Even the clock ticked in a whisper.'],
      ['matcha', 'I have not moved for two hours. I may never move again. Could someone turn my page?'],
      ['me', 'Bath-proof books! That is what we need. Stories you can drop in the bubbles.'],
      ['granny', 'I used to read in the bath too. I lost eleven books and one very good pencil that way.'],
      ['me', 'A pencil, Granny? What were you writing in the bath?'],
      ['granny', 'Hm? Oh, shopping lists. Only shopping lists. My, look at the time. Do take a towel, dear.']] },
  { id: 'c13', title: 'The turtle who came back', scene: 'aquarium', open: (s) => turtles(s) >= 1, hint: 'Look after a turtle at the aquarium and walk her back to the sea.', hearts: 100, wear: 'snorkel',
    pages: [['coral', 'Come quick! There is a turtle at the glass. On the outside!'],
      ['me', 'It is the one we patched up. She came all the way back?'],
      ['narr', 'The turtle looked at the tanks. She looked at the otters. Then she put something small on the sand, and swam away.'],
      ['coral', 'A button! A shiny green one, shaped like a clover. Whose is that?'],
      ['me', 'I have seen that button before. I just cannot think where…'],
      ['coral', 'Keep it safe. And take this snorkel. If she comes back, you can go and say hello properly.']] },
  { id: 'c14', title: 'Opening night at the Starlight', scene: 'cinema', open: (s) => goldens(s) >= 1, hint: 'Win a Golden Moo at a Starlight cinema premiere.', hearts: 100, wear: 'popcorn',
    pages: [['reel', 'Lights down. Popcorn ready. And tonight, for one night only, a film nobody has seen in fifty years!'],
      ['me', 'Fifty years? Where did you find it?'],
      ['reel', 'Behind the projector, in a tin with no name on it. Only a little clover, scratched into the lid.'],
      ['narr', 'The screen flickered. A young cow sat on the step of a bookshop, writing. She looked up at the camera, laughed, and hid the page.'],
      ['me', 'That is our step! That is The Dairy Tale! Who is she?'],
      ['reel', 'No idea. But that is a very happy cow. Popcorn? You have gone quite still.']] },
  { id: 'c15', title: 'The letter in green ink', scene: 'museum', open: (s) => !!(s.museum && s.museum.open), hint: 'Open the town museum on the town map.', hearts: 120,
    pages: [['thimble', 'Shopkeeper! While I was dusting the old hall I found a letter. It has no name on it, and I do love a mystery.'],
      ['narr', 'The ink was green. "Dear reader," it said. "If you have found this, look for the stars. They were always in the shop. Love, a friend."'],
      ['find', 'Thimble has put down the letter somewhere on this very tidy desk. Can you find it?', { find: 'granny:letter', items: [['treas:globe', 30, 62], ['souv:postcard', 78, 76], ['treas:clock', 122, 54], ['granny:letter', 168, 80], ['treas:firstbook', 206, 66], ['souv:map', 246, 76]] }],
      ['me', 'No name. But there is a clover at the bottom, just like the button, and the film tin.'],
      ['thimble', 'Three clovers! Then somebody has been leaving a trail. Somebody who loves stories.'],
      ['ask', 'Who in town has been acting a little bit mysterious lately?', { ask: ['Butterbun, about her buns', 'Granny Moo, about a pencil', 'The ducks, about everything'], right: 1, yes: 'Shopping lists in the bath. Hm!', no: 'Maybe. But think about the spa, and somebody losing a pencil…' }],
      ['narr', 'That evening, a pair of reading glasses arrived at the museum in an envelope. "For the collection," said the note. In green ink.']] },
  { id: 'c16', title: 'The drawer that would not open', scene: 'shop', open: (s) => onShow(s) >= 8, hint: 'Put 8 things on show in the museum.', hearts: 120,
    pages: [['cocoa', 'Detective {me}! I heard there is a case, and nobody told me. I brought my own magnifying glass and a sandwich.'],
      ['me', 'The letter says the stars were always in the shop. We have looked everywhere, except the old counter drawer. It has been stuck for years.'],
      ['cocoa', 'Stuck, or locked? There is a great difference. One needs butter. The other needs a key.'],
      ['find', 'There must be a key somewhere on these shelves. Tap it when you see it!', { find: 'granny:key', items: [['treas:teaset', 34, 58], ['souv:boat', 84, 82], ['treas:bell', 120, 56], ['souv:seal', 166, 80], ['granny:key', 206, 54], ['treas:musicbox', 244, 80]] }],
      ['narr', 'Click. The drawer slid open as if it had been waiting. Inside was one green notebook, soft with age, with a clover on the front.'],
      ['cocoa', 'Bedtime stories. Dozens! Here is one about a moon who was afraid of the dark. And look, this one has the ending missing.'],
      ['me', '"The Calf Who Read the Stars." Cocoa, that is the most famous storybook in the world. Nobody ever found out who wrote it.'],
      ['cocoa', 'I already know who did it. And this time, I think I really do.']] },
  { id: 'c17', title: 'The cow on the step', scene: 'attic', open: (s) => onShow(s) >= 16, hint: 'Put 16 things on show in the museum.', hearts: 140,
    pages: [['narr', 'Rain tapped on the attic window. Under a dust sheet, behind the Christmas lights, there was an old hat box.'],
      ['find', 'Something in this attic shows who the writer is. What will you look at?', { find: 'granny:photo', items: [['souv:globe', 36, 78], ['treas:tiara', 80, 60], ['souv:binoculars', 120, 82], ['treas:telescope', 164, 56], ['granny:photo', 206, 80], ['souv:star', 248, 62]] }],
      ['me', 'It is the cow from the film! She is on our step, holding up a pen like a prize. And she is wearing a coat with green buttons. One is missing.'],
      ['thimble', 'I dusted the back. It says: "The day I finished it. Do not tell anyone, they will make a fuss."'],
      ['ask', 'The spots, the smile, and the glasses on her head. Who is the cow on the step?', { ask: ['Katrina, in a costume', 'A film star nobody remembers', 'Granny Moo, when she was young'], right: 2, yes: 'It was Granny. All along, it was Granny!', no: 'Look at the glasses. Who is always looking for glasses that are on her own head?' }],
      ['me', 'She wrote the most loved story in the world, and she never said a word. She only told me the bell sticks.'],
      ['thimble', 'Then I think, shopkeeper, that you had better put the kettle on.']] },
  { id: 'c18', title: 'The calf who read the stars', scene: 'stars', open: (s) => onShow(s) >= 24, hint: 'Put 24 things on show in the museum.', hearts: 200, wear: 'quill',
    pages: [['granny', 'So. You found the drawer. I did wonder if you would. You always were a clever calf.'],
      ['me', 'Granny, why did you never tell anyone? Every calf in the world knows that story by heart!'],
      ['granny', 'Because then they would have looked at me, dear, and I wanted them to look at the book. And then at the sky.'],
      ['granny', 'I wrote it at that counter, one winter, for a very small calf who could not sleep. She liked it best when I said the stars were letters.'],
      ['me', 'I remember that. I remember the stars. Granny… was that me?'],
      ['granny', 'It was always you, {me}. The page with the ending is yours. I was only waiting until you had a shop full of stories to put it in.'],
      ['narr', 'They read it together on the hill, by lantern light. "And the calf looked up," it said, "and found that somebody had written her name."'],
      ['granny', 'There. Now take my pen, please. I believe it is your turn to write one.']] },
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
  { id: 'thimble', name: 'Thimble and the empty case', who: 'thimble', scene: 'museum', stat: (s) => onShow(s), at: [5, 20, 45], unit: 'things on show in the museum',
    parts: [[['thimble', 'Every museum has one empty case. Ours is number seven. I have never found the right thing for it.'], ['me', 'What does it need?'], ['thimble', 'Something the whole town made. I shall know it when I see it.']],
      [['thimble', 'I tried a teapot in case seven. Then a boot. Then, for one afternoon, a duck.'], ['me', 'What did the duck think?'], ['thimble', 'She enjoyed the attention. The visitors enjoyed the duck. It was not right, though.']],
      [['thimble', 'I have done it! Case seven is a visitors\' book. Every cow who comes in writes one line.'], ['me', 'So the whole town made it.'], ['thimble', 'Page one says: "Nice duck." I am very proud.']]] },
  { id: 'coral', name: 'Coral\'s night shift', who: 'coral', scene: 'aquarium', stat: (s) => turtles(s), at: [1, 4, 10], unit: 'turtles walked back to the sea',
    parts: [[['coral', 'Somebody is rearranging the pebbles in the otter cove. Every single night.'], ['me', 'A burglar?'], ['coral', 'A very tidy burglar. Tonight I am staying up to see.']],
      [['coral', 'I fell asleep. But this morning the pebbles spelled the letter H.'], ['me', 'H for what?'], ['coral', 'Pip was sitting next to it, looking extremely innocent.']],
      [['coral', 'It is finished! The otters wrote HELLO. It took them a month. The O is a sea urchin.'], ['me', 'Did you write back?'], ['coral', 'Of course. I wrote FISH? and they all clapped.']]] },
  { id: 'reel', name: 'Reel\'s missing ending', who: 'reel', scene: 'cinema', stat: (s) => showings(s), at: [5, 40, 150], unit: 'films shown at the Starlight',
    parts: [[['reel', 'I have a film with no last minute. The hero opens the door, and then it just stops.'], ['me', 'What was behind the door?'], ['reel', 'I have wondered for nine years. I think about it on buses.']],
      [['reel', 'I asked the audience to draw what was behind the door. I got a cake, a dragon, and forty-one geese.'], ['me', 'Forty-one?'], ['reel', 'One calf drew very fast.']],
      [['reel', 'We filmed our own ending. The door opens, and it is the whole audience, waving.'], ['me', 'Reel, that is perfect.'], ['reel', 'There is one goose. He insisted.']]] },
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
  hospital: ['#ffe8ee', '#fffaf5', () => `<rect y="100" width="300" height="50" fill="#e8dfe6"/><path d="M0 100 H300" stroke="${O}" stroke-width="2"/><rect x="104" y="14" width="92" height="50" rx="6" fill="#dff1fb" stroke="${O}" stroke-width="2.4"/><path d="M150 14 V64 M104 38 H196" stroke="#fff" stroke-width="3"/><path d="M98 10 h16 q2 30 -14 56Z M202 10 h-16 q-2 30 14 56Z" fill="#ffb3c7" stroke="${O}" stroke-width="2"/><rect x="100" y="76" width="100" height="26" rx="6" fill="#fff" stroke="${O}" stroke-width="2.4"/><rect x="100" y="84" width="100" height="18" rx="5" fill="#bfe6d6" stroke="${O}" stroke-width="2"/><rect x="104" y="70" width="28" height="14" rx="6" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="40" cy="36" r="17" fill="#fff" stroke="${O}" stroke-width="2.2"/><path d="M40 26 v20 M30 36 h20" stroke="#ff7d9c" stroke-width="7" stroke-linecap="round"/><path d="M262 100 V30 M250 30 h24" stroke="${O}" stroke-width="3"/><path d="M252 32 h12 v20 q-6 5 -12 0Z" fill="#cdeefb" stroke="${O}" stroke-width="2"/>`],
  spa: ['#e3f5ea', '#fdfaf2', () => `<rect y="100" width="300" height="50" fill="#d8c8ae"/><path d="M0 100 H300" stroke="${O}" stroke-width="2"/>${[14, 30, 268, 284].map((x, i) => `<path d="M${x} 100 V${12 + (i % 2) * 12}" stroke="${O}" stroke-width="9"/><path d="M${x} 100 V${12 + (i % 2) * 12}" stroke="#9ccf93" stroke-width="5.5"/><path d="M${x - 3} 44 h6 M${x - 3} 72 h6" stroke="${O}" stroke-width="1.5"/>`).join('')}<path d="M98 72 H202 Q200 106 176 106 H124 Q100 106 98 72Z" fill="#fff" stroke="${O}" stroke-width="2.6"/>${[104, 120, 138, 154, 170, 188, 198].map((x, i) => `<circle cx="${x}" cy="${68 - (i % 3) * 5}" r="${9 + (i % 2) * 3}" fill="#fff" stroke="${O}" stroke-width="1.6"/>`).join('')}<path d="M130 40 q-6 -8 0 -15 M150 36 q-6 -8 0 -15 M170 40 q-6 -8 0 -15" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><g transform="translate(236 88)"><rect x="-12" y="-6" width="24" height="18" rx="3" fill="#ffc9dc" stroke="${O}" stroke-width="2"/><path d="M0 -6 V-14" stroke="${O}" stroke-width="2"/><path d="M0 -14 q-6 -5 0 -13 q6 8 0 13Z" fill="#ffd36e" stroke="${O}" stroke-width="1.6"/></g>`],
  aquarium: ['#8fd0ec', '#c9effa', () => `<path d="M30 0 L60 104 H96 L80 0Z M150 0 L166 104 H200 L200 0Z" fill="#fff" opacity=".25"/><path d="M0 100 q38 -10 75 0 t75 0 t75 0 t75 0 V150 H0Z" fill="#ffe9bd" stroke="${O}" stroke-width="2"/>${[[112, 32, '#ffb86b', 1], [176, 52, '#ff9fb8', -1], [146, 80, '#ffe08a', 1], [212, 24, '#c6a8f0', -1]].map(([x, y, c, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)"><path d="M12 0 l11 -8 v16Z" fill="${c}" stroke="${O}" stroke-width="2"/><ellipse rx="15" ry="10" fill="${c}" stroke="${O}" stroke-width="2"/><circle cx="-7" cy="-2" r="1.8" fill="${O}"/></g>`).join('')}${[[20, 60], [276, 54], [262, 74]].map(([x, h]) => `<path d="M${x} 104 q-9 -${h / 4} 0 -${h / 2} t0 -${h / 2}" stroke="${O}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M${x} 104 q-9 -${h / 4} 0 -${h / 2} t0 -${h / 2}" stroke="#7fc98a" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('')}${[[128, 60], [134, 46], [196, 74], [90, 20], [232, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" opacity=".7"/>`).join('')}`],
  cinema: ['#5a4a7a', '#a585b9', () => `<path d="M150 -20 L62 22 V84 H238 V22Z" fill="#fff" opacity=".14"/><rect x="72" y="14" width="156" height="72" rx="4" fill="#fdf6e4" stroke="${O}" stroke-width="3"/><path d="M72 66 q40 -12 80 0 t76 -2 V86 H72Z" fill="#e6dcc4"/><rect x="118" y="40" width="50" height="34" fill="#f3e8cf" stroke="#a5907c" stroke-width="2"/><path d="M112 42 L143 24 L174 42Z" fill="#d9c8ac" stroke="#a5907c" stroke-width="2"/><circle cx="192" cy="56" r="9" fill="#fffaf0" stroke="#a5907c" stroke-width="2"/><path d="M183 74 q0 -11 9 -11 q9 0 9 11Z" fill="#fffaf0" stroke="#a5907c" stroke-width="2"/><path d="M0 0 H58 Q52 60 34 104 H0Z M300 0 H242 Q248 60 266 104 H300Z" fill="#e8737f" stroke="${O}" stroke-width="2.6"/><path d="M16 0 V100 M36 0 Q34 50 24 98 M284 0 V100 M264 0 Q266 50 276 98" stroke="${O}" stroke-opacity=".3" stroke-width="2"/><rect y="104" width="300" height="46" fill="#8a5a68"/>${[96, 132, 168, 204].map((x) => `<path d="M${x - 14} 130 V108 q0 -10 14 -10 q14 0 14 10 V130Z" fill="#ff9fb8" stroke="${O}" stroke-width="2"/>`).join('')}`],
  museum: ['#f3eafb', '#fff6ea', () => `<rect y="104" width="300" height="46" fill="#e0cdea"/><path d="M0 104 H300" stroke="${O}" stroke-width="2"/>${[6, 270].map((x) => `<rect x="${x}" y="0" width="24" height="104" fill="#fffaf3" stroke="${O}" stroke-width="2.2"/><path d="M${x + 8} 6 V98 M${x + 16} 6 V98" stroke="#e6d8c8" stroke-width="2"/><rect x="${x - 4}" y="96" width="32" height="9" fill="#efe3d2" stroke="${O}" stroke-width="2"/>`).join('')}${[[88, '#ffe08a'], [136, '#ff9fb8'], [184, '#9fdcc4']].map(([x, c], i) => `<path d="M${x} 74 h32 v28 h-32Z M${x - 4} 68 h40 v7 h-40Z" fill="#fffaf0" stroke="${O}" stroke-width="2"/><path d="M${x + 2} 68 V40 q0 -14 14 -14 q14 0 14 14 V68Z" fill="#e6f5fb" fill-opacity=".8" stroke="${O}" stroke-width="2"/>${[`<path d="M${x + 16} 40 l3.5 8 8.5 1 -6.5 5.5 2 8.5 -7.5 -4.5 -7.5 4.5 2 -8.5 -6.5 -5.5 8.5 -1Z"`, `<path d="M${x + 16} 62 c-14 -9 -9 -20 0 -13 c9 -7 14 4 0 13Z"`, `<path d="M${x + 7} 64 q-2 -16 9 -22 q11 6 9 22Z"`][i]} fill="${c}" stroke="${O}" stroke-width="1.8"/>`).join('')}<path d="M60 0 q90 34 180 0" fill="none" stroke="#c6a8f0" stroke-width="7"/>`],
  attic: ['#8f7f8f', '#d9bfa5', () => `<path d="M0 0 H300 V104 H0Z" fill="#c9a88a"/><path d="M150 -8 L-10 90 V-8Z M150 -8 L310 90 V-8Z" fill="#a5846a" stroke="${O}" stroke-width="2.6"/><circle cx="150" cy="38" r="21" fill="#a9c4dc" stroke="${O}" stroke-width="3"/><path d="M150 17 V59 M129 38 H171" stroke="${O}" stroke-width="2.2"/><path d="M137 28 l-3 8 M160 30 l-3 8 M143 46 l-2 6 M164 48 l-2 6" stroke="#fff" stroke-width="2"/><rect y="104" width="300" height="46" fill="#a5795a"/><path d="M0 104 H300 M0 120 H300 M0 136 H300" stroke="${O}" stroke-width="1.6" opacity=".6"/><path d="M58 84 q46 14 92 0 t92 0" fill="none" stroke="${O}" stroke-width="1.5"/>${[74, 98, 122, 172, 196, 222].map((x, i) => `<circle cx="${x}" cy="${91 - (i % 2) * 3}" r="4" fill="${['#ffd36e', '#ff9fb8', '#9fdcc4'][i % 3]}" stroke="${O}" stroke-width="1.3"/>`).join('')}`],
  stars: ['#2c3570', '#8a78bf', () => `${Array.from({ length: 34 }, (_, i) => { const x = (i * 71 + 13) % 300; const y = (i * 37 + 9) % 84; return i % 4 ? `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff8d6"/>` : `<path class="hsp-tw" style="animation-delay:-${i * 0.2}s" d="M${x} ${y - 5} l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5Z" fill="#fff3b0"/>`; }).join('')}<path d="M118 28 L134 20 L150 30 L166 18 L184 28 L176 46 L150 52 L126 44Z" fill="none" stroke="#fff3b0" stroke-width="1.2" stroke-dasharray="3 3" opacity=".8"/><circle cx="252" cy="26" r="14" fill="#fff3c4"/><path d="M0 104 Q80 74 160 96 T300 92 V150 H0Z" fill="#5f8a78" stroke="${O}" stroke-width="2"/><g transform="translate(150 104)"><path d="M0 -14 V-22" stroke="${O}" stroke-width="2"/><rect x="-8" y="-14" width="16" height="20" rx="3" fill="#ffe08a" stroke="${O}" stroke-width="2"/><circle r="26" cy="-4" fill="#ffe08a" opacity=".25"/></g>`],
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
// The things hidden in a mystery picture (the size of the backdrop).
const hidden = (q) => `<svg class="st-find" viewBox="0 0 300 150" preserveAspectRatio="xMidYMid slice">${q.items.map(([k, x, y]) => `<g data-thing="${k}" role="button" tabindex="0"><rect x="${x - 4}" y="${y - 4}" width="42" height="42" fill="transparent"/>${place(`<svg viewBox="0 0 40 40">${MUSEUM_THINGS[k]}</svg>`, x, y, 34)}</g>`).join('')}</svg>`;
// Read a set of pages. done() runs after the last page.
function readPages({ title, scene, pages }, done, back) {
  let i = 0; const solved = {};
  const cowPage = ([k]) => !['me', 'narr', 'find', 'ask'].includes(k);
  const show = () => {
    const [k, text, q] = pages[i]; const quiz = k === 'find' || k === 'ask'; const open = !quiz || solved[i];
    const other = (pages.slice(0, i + 1).reverse().find(cowPage) || pages.find(cowPage) || [])[0]; // whoever spoke last stays in the picture
    const md = openModal(`<div class="st-book"><div class="st-stage">${backdrop(scene)}${k === 'find' ? hidden(q) : (other ? portrait(other, k === other || k === 'narr') : '') + portrait('me', k === 'me')}</div>
      <div class="st-text ${k === 'narr' || quiz ? 'narr' : ''}">${nameOf(k) ? `<b class="st-who">${esc(nameOf(k))}</b>` : ''}<p>${esc(fill(text))}</p></div>
      ${k === 'ask' ? `<div class="st-ask">${q.ask.map((x, j) => `<button data-ans="${j}" class="${solved[i] && j === q.right ? 'yes' : ''}">${esc(x)}</button>`).join('')}</div>` : ''}
      <div class="st-foot"><span class="st-title">${esc(title)}</span><span class="st-dots">${pages.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="btns"><button class="pill" id="stBack">${i ? '‹ Back' : 'Close'}</button><button class="pill go" id="stNext" ${open ? '' : 'disabled'}>${i < pages.length - 1 ? 'Next ›' : 'The end ✨'}</button></div></div>`);
    const say = md.querySelector('.st-text p'); const next = md.querySelector('#stNext');
    const solve = (el, line) => { solved[i] = 1; el.classList.add('yes'); next.disabled = false; play('chime'); confetti(20); say.textContent = line; };
    md.querySelectorAll('[data-thing]').forEach((g) => { g.onclick = () => { if (solved[i]) return; if (g.dataset.thing === q.find) solve(g, 'There it is! Well spotted.'); else { g.classList.remove('no'); void g.getBoundingClientRect(); g.classList.add('no'); play('tap'); } }; });
    md.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => { if (solved[i]) return; if (+b.dataset.ans === q.right) solve(b, q.yes); else { b.classList.add('no'); play('tap'); say.textContent = q.no; } }; });
    md.querySelector('#stBack').onclick = () => { if (i) { i--; play('page'); show(); } else back(); };
    next.onclick = () => { if (i < pages.length - 1) { i++; play('page'); show(); } else done(); };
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

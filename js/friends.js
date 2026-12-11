// Cow friendships: regular cows grow fond of you as you pat them and sell them books
// (their favourite shelf counts triple). Each new level brings a short letter, some hearts,
// and best friends leave an extra heart every time they buy a book.
import { G, save, changed } from './game.js?v=202612111555';
import { COWS } from './data.js?v=202612111555';
import { cowSVG } from './art.js?v=202612111555';
import { esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612111555';
import { play } from './audio.js?v=202612111555';

export const LEVELS = [
  { at: 0, name: 'New face' },
  { at: 20, name: 'Friendly', hearts: 10 },
  { at: 100, name: 'Pals', hearts: 20 },
  { at: 300, name: 'Close friends', hearts: 30 },
  { at: 700, name: 'Best friends', hearts: 50 },
];
export const MAX_LVL = LEVELS.length - 1;

// One letter for each level, from each regular.
export const LETTERS = {
  strawberry: [
    'Your shop smells like paper and strawberries. I checked, it might just be me. Thank you for the pats!',
    'I read a picture book to my little cousin and did all the voices. She says I am the best reader in the whole meadow. I learned it here.',
    'I pressed a pink clover between the pages of my favourite book, so it would always remember today. I hope you find it one day.',
    'You always save the pinkest books for me. I noticed. Best friends notice. I made you a friendship bracelet out of hair ribbons. Moo!',
  ],
  cocoa: [
    'I am SURE the butler did it. I will let you know next week when I am wrong again.',
    'I brought cookies to share with the other cows. I ate four on the way. There are still some left, probably.',
    'I finally guessed an ending right! It was a cookbook, so it was the cookies. I am counting it.',
    'Every mystery needs a trusty partner. I have decided it is you. Case closed. (Please keep the cookies coming.)',
  ],
  eevee: [
    'I made a wish on the gold star on your door. I will not tell you what it was, but it was about books.',
    'Did you know there are stars in almost every picture book? I count them. Your shop has the most.',
    'Last night I saw a shooting star over the shop roof. I wished that it would always stay open. It will, right?',
    'You are my lucky star. That is not a wish, it is just true. Here, I saved you the brightest sticker I own.',
  ],
  banana: [
    'I read the silliest story out loud on the bus and a duck laughed so hard it fell over. Thank you for the books!',
    'Knock knock. Who is there? Cow. Cow who? No, cows go moo! I have been practising.',
    'I tried to write my own silly story. It is about a banana who becomes a librarian. I think you will like her.',
    'Life is better with silly stories and silly friends. You are both. I mean that in the nicest, most banana way.',
  ],
  peach: [
    'I sighed so happily at the last chapter that a butterfly landed on me. Your romance shelf is magic.',
    'I am reading the same love story for the third time. It still makes me cry. Good tears, peachy tears.',
    'I wrote a little poem about your bookshop. It rhymes "cosy" with "rosy." I think that is very good.',
    'Every story I love, I found here. So in a way, you are part of all my favourite endings. Thank you, dear friend.',
  ],
  blueberry: [
    'I found a dragon in the fantasy aisle. Well, a book about one. But still. I believe in them, quietly and firmly.',
    'If a dragon ever comes to town, I will tell it to visit your shop. Dragons love a good hoard of books.',
    'I drew a map of a kingdom where every cow has a library card. Your shop is the castle.',
    'Some friendships are like the old stories: they just feel meant to be. Ours is one of those. I am sure of it.',
  ],
  matcha: [
    'I read under a clover tree today and fell asleep for an hour. Best nap ever. Book was lovely too.',
    'I planted a little herb garden after reading the nature shelf. The mint is winning. The mint always wins.',
    'I brought you a cup of green tea. It went cold while I was choosing a book. That happens every time.',
    'Calm days, good books and kind friends. That is all a cow needs. I am glad you are one of mine.',
  ],
  katrina: [
    'My spider friend wishes to say hello. He is shy. He waves eight times. That means he likes you.',
    'The spooky shelf gave me goosebumps in the best way. We read it by candlelight and only screamed twice.',
    'On full moon nights, I read on the roof of your shop. Do not worry, I am very good at climbing.',
    'Most cows think I am a little odd. You never did. Here is a silver thread from my spider friend, for luck.',
  ],
  weewoo: [
    'WEE-WOO! Emergency! I needed a new mystery right away and you saved the day. Thank you, hero!',
    'I rescued a book that fell behind the shelf today. It was very brave of me. It was a very short fall.',
    'My siren hat flashes pink when I am happy. It flashes a lot in your shop.',
    'Every good rescuer needs a home base. Yours is mine now. If you ever need help, just say wee-woo.',
  ],
  toybox: [
    'Squeak squeak! I bought a book and a toy, and the toy loves the book too.',
    'I built a fort out of blocks and read inside it all afternoon. Nobody was allowed in except the book.',
    'My toys and I put on a little play of your shop. The toy cow at the counter was very good at patting.',
    'Best friends share their favourite toys. So I am lending you my squeakiest one. Forever. That is how lending works, right?',
  ],
};

const fs = () => G.state.friends || (G.state.friends = {});
const fr = (id) => fs()[id] || (fs()[id] = { pts: 0, lvl: 0 });
export const levelFor = (pts) => LEVELS.reduce((l, x, i) => (pts >= x.at ? i : l), 0);
export const isRegular = (id) => !!LETTERS[id];
export const bestFriend = (id) => isRegular(id) && (fs()[id] || {}).lvl >= MAX_LVL;

function add(id, n) {
  if (!isRegular(id)) return;
  const f = fr(id);
  f.pts += n;
  const lvl = levelFor(f.pts);
  if (lvl > f.lvl) {
    f.lvl = lvl;
    const L = LEVELS[lvl];
    G.state.hearts += L.hearts || 0;
    f.unread = (f.unread || 0) + 1;
    const c = COWS.find((x) => x.id === id);
    play('yay');
    toast(`💌 <b>${esc(c.name)}</b> and you are now <b>${L.name}</b>! She left you a letter and +${L.hearts} ${ico('heart')}. Read it in the Cowlection tab.`, 4800);
    save(); changed('hearts'); changed('upgrades');
  }
}
export const friendPat = (id) => add(id, 2);
// Book club nights: reading together counts for a lot.
export const friendClub = (id, n) => add(id, n);
// A sale: 3 points from their favourite shelf, 1 otherwise. Best friends also leave an extra heart.
export function friendSale(id, shelf) {
  if (!isRegular(id)) return 0;
  const c = COWS.find((x) => x.id === id);
  add(id, c && c.fav === shelf ? 3 : 1);
  if (bestFriend(id)) { G.state.hearts += 1; return 1; }
  return 0;
}

// The little friendship row on each regular cow's Cowlection card.
export function friendRow(id) {
  if (!isRegular(id)) return '';
  const f = fs()[id] || { pts: 0, lvl: 0 };
  const next = LEVELS[f.lvl + 1];
  const pct = next ? Math.round((100 * (f.pts - LEVELS[f.lvl].at)) / (next.at - LEVELS[f.lvl].at)) : 100;
  return `<div class="fr-row"><span class="fr-name">${'♥'.repeat(f.lvl)}${'♡'.repeat(MAX_LVL - f.lvl)} ${LEVELS[f.lvl].name}</span>
    <i class="fr-bar"><span style="width:${pct}%"></span></i>
    ${f.lvl ? `<button class="buy fr-read ${f.unread ? 'new' : ''}" data-letters="${id}">💌 Letters${f.unread ? ' (new)' : ''}</button>` : ''}</div>`;
}

export function openLetters(id) {
  const c = COWS.find((x) => x.id === id); const f = fr(id);
  f.unread = 0; save();
  const list = LETTERS[id].slice(0, f.lvl);
  const m = openModal(`<div class="hero">${cowSVG(c, 'happy')}</div><h2>Letters from ${esc(c.name)}</h2>
    <p class="small" style="text-align:center">${LEVELS[f.lvl].name}${f.lvl >= MAX_LVL ? ': she leaves an extra heart every time she buys a book.' : `. ${LEVELS[f.lvl + 1].at - f.pts} more friendship to become ${LEVELS[f.lvl + 1].name}.`}</p>
    ${list.map((t, i) => `<div class="fr-letter"><b>${LEVELS[i + 1].name}</b><p>${esc(t)}</p><span>Love, ${esc(c.name.replace(' Cow', ''))}</span></div>`).reverse().join('')}
    <p class="hint" style="text-align:center">Pat ${esc(c.name)} and sell her books to grow your friendship. Her favourite shelf counts triple!</p>
    <div class="btns"><button class="pill go" id="frClose">Lovely</button></div>`);
  if (f.lvl >= MAX_LVL) confetti(30);
  m.querySelector('#frClose').onclick = closeModal;
}

// Achievements. Each one gives a sticker for the Sticker Book, plus hearts and review points.
import { G, save, changed, addReview, E } from './game.js?v=202612101255';
import { COWS, RARE_COWS, SHELVES, CURIOUS } from './data.js?v=202612101255';
import { KEEPSAKES } from './rarecows.js?v=202612101255';
import { ICONS, cowSVG, furnitureSVG } from './art.js?v=202612101255';
import { CAKES, cakeSVG, cupSVG, REGULARS, REGULAR_CARD_AT } from './minigames.js?v=202612101255';
import { paperSwatch, PAPERS, giftPerfects } from './giftwrap.js?v=202612101255';
import { CAL_ART } from './calendar.js?v=202612101255';
import { FAIR_ICON } from './shop.js?v=202612101255';
import { $, esc, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612101255';
import { play } from './audio.js?v=202612101255';
import { flowerSVG } from './garden.js?v=202612101255';
import { FLOWER_COWS, CLUE_COW } from './flowershop.js?v=202612101255';
import { PETS, petSVG } from './pets.js?v=202612101255';

const OUT = '#6b4a3f';
// Rare and Legendary cows only (Ultra Rare visitors have their own sticker).
const CL = RARE_COWS.filter((r) => r.tier !== 'ultra');
// Put any svg inside the sticker at a given box.
const emb = (svg, x, y, w, h) => svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const big = (svg) => emb(svg, 10, 10, 40, 40);
const sticker = (bg, inner) => `<svg viewBox="0 0 60 60" class="sticker-svg"><circle cx="30" cy="31" r="28" fill="rgba(107,74,63,.18)"/><circle cx="30" cy="30" r="28" fill="#fff" stroke="${OUT}" stroke-width="1.6"/><circle cx="30" cy="30" r="23.5" fill="${bg}"/>${inner}</svg>`;

const g = (s) => s.games || {};
const GALLERY_KINDS = PETS.filter((x) => ['cat', 'dog', 'rabbit', 'hamster', 'bird', 'rare'].includes(x.kind));
const galleryKinds = (s) => GALLERY_KINDS.filter((x) => s.pshop && s.pshop.gallery && s.pshop.gallery[x.id]).length;
const cl = (s) => (s.fshop && s.fshop.clue) || { right: 0, best: 0, got: [] };
const dz = (s) => (s.games && s.games.design) || { rooms: 0, fives: 0, stars: 0 };
const gd = (s) => s.garden || {};
const fs = (s) => s.fshop || { sold: 0, earned: 0, favs: 0, met: {}, up: {} };
const regularsDone = (s) => { const r = (g(s).cafe && g(s).cafe.regulars) || {}; return REGULARS.filter((x) => (r[x.cow] || 0) >= REGULAR_CARD_AT).length; };
const allShelves = (s) => SHELVES.every((sh) => E.isUnlocked(s, sh.id)) || (s.fairs || 0) > 0;

// 20 stickers. test() says if it is earned; prog() gives [now, goal] for the progress line.
export const STICKERS = [
  { id: 'open', name: 'Grand opening', goal: 'Sell your first book', bg: '#ffe1ec', art: () => big(ICONS.books), prog: (s) => [s.totals.sales, 1], hearts: 5 },
  { id: 'sold1k', name: 'Busy bookshop', goal: 'Sell 1,000 books', bg: '#fff1c4', art: () => big(ICONS.books), prog: (s) => [s.totals.sales, 1000], hearts: 15 },
  { id: 'sold10k', name: 'Famous in town', goal: 'Sell 10,000 books', bg: '#ffd6a8', art: () => big(ICONS.star), prog: (s) => [s.totals.sales, 10000], hearts: 40 },
  { id: 'pats', name: 'Gentle hooves', goal: 'Pat cows 500 times', bg: '#ffe1ec', art: () => big(ICONS.heart), prog: (s) => [s.totals.pats, 500], hearts: 15 },
  { id: 'allcows', name: 'Herd friends', goal: 'Meet every kind of shop cow', bg: '#dff3e6', art: () => emb(cowSVG(COWS[0]), 8, 8, 44, 44), prog: (s) => [COWS.filter((c) => s.cowsMet[c.id]).length, COWS.length], hearts: 25 },
  { id: 'rare', name: 'Lucky day', goal: 'Meet a rare cow', bg: '#e6e0ff', art: () => emb(cowSVG(RARE_COWS.find((r) => r.id === 'cloud') || RARE_COWS[0]), 8, 8, 44, 44), prog: (s) => [RARE_COWS.filter((r) => s.cowsMet[r.id]).length, 1], hearts: 10 },
  { id: 'allrare', name: 'Rare collector', goal: 'Meet every Rare and Legendary cow', bg: '#fff1c4', art: () => emb(cowSVG(RARE_COWS.find((r) => r.id === 'golden') || RARE_COWS[0]), 8, 8, 44, 44), prog: (s) => [CL.filter((r) => s.cowsMet[r.id]).length, CL.length], hearts: 50 },
  { id: 'rarepat', name: 'Gentle with rares', goal: 'Pat a Rare cow', bg: '#e6e0ff', art: () => emb(cowSVG(RARE_COWS.find((r) => r.id === 'bee') || RARE_COWS[0]), 8, 8, 44, 44), prog: (s) => [RARE_COWS.filter((r) => r.tier === 'rare' && (s.rarePats || {})[r.id]).length, 1], hearts: 10 },
  { id: 'legendpat', name: 'Touched a legend', goal: 'Pat a Legendary cow', bg: '#fff1c4', art: () => emb(cowSVG(RARE_COWS.find((r) => r.id === 'marigold') || RARE_COWS[0]), 8, 8, 44, 44), prog: (s) => [RARE_COWS.filter((r) => r.tier === 'legendary' && (s.rarePats || {})[r.id]).length, 1], hearts: 25 },
  { id: 'allrarepat', name: 'Best of friends', goal: 'Pat every Rare and Legendary cow', bg: '#ffe1ec', art: () => emb(cowSVG(RARE_COWS.find((r) => r.id === 'highland') || RARE_COWS[0]), 8, 8, 44, 44), prog: (s) => [CL.filter((r) => (s.rarePats || {})[r.id]).length, CL.length], hearts: 50 },
  { id: 'ultra', name: 'Once in a blue moon', goal: 'Meet an Ultra Rare visitor', bg: '#e6e0ff', art: () => emb(cowSVG(RARE_COWS.find((r) => r.id === 'penguin') || RARE_COWS[0]), 8, 8, 44, 44), prog: (s) => [RARE_COWS.filter((r) => r.tier === 'ultra' && s.cowsMet[r.id]).length, 1], hearts: 50 },
  { id: 'rarefan', name: 'Super fan', goal: 'Pat Rare or Legendary cows 25 times', bg: '#dff3e6', art: () => big(ICONS.heart), prog: (s) => [Object.values(s.rarePats || {}).reduce((a, b) => a + b, 0), 25], hearts: 30 },
  { id: 'keepsakes', name: 'Treasure keeper', goal: 'Collect every rare cow keepsake', bg: '#fff1c4', art: () => emb(furnitureSVG('kp-golden'), 10, 8, 40, 44), prog: (s) => [KEEPSAKES.filter((k) => s.apartment.owned[k.id]).length, KEEPSAKES.length], hearts: 40 },
  { id: 'perfect', name: 'Book matchmaker', goal: 'Give 25 perfect recommendations', bg: '#dceaff', art: () => emb(cowSVG(CURIOUS), 8, 8, 44, 44), prog: (s) => [s.totals.perfect, 25], hearts: 20 },
  { id: 'bookworm', name: 'Bookworm', goal: 'Make 5 perfect Tricky book picks in a row', bg: '#ece4fb', art: () => big(ICONS.books), prog: (s) => [Math.min(5, (s.curious && s.curious.best) || 0), 5], hearts: 25 },
  { id: 'shelves', name: 'Full house', goal: 'Unlock every shelf', bg: '#f3e6d6', art: () => big(ICONS.books), test: allShelves, prog: (s) => [SHELVES.filter((sh) => E.isUnlocked(s, sh.id)).length, SHELVES.length], hearts: 20 },
  { id: 'star5', name: 'Five-star shop', goal: 'Reach 5 stars', bg: '#fff1c4', art: () => big(ICONS.star), prog: (s) => [E.starInfo(s.reviewPoints).stars, 5], hearts: 20 },
  { id: 'star10', name: 'Super star shop', goal: 'Reach 10 stars', bg: '#ffe1ec', art: () => big(ICONS.starSuper), prog: (s) => [E.starInfo(s.reviewPoints).stars, 10], hearts: 80 },
  { id: 'fair', name: 'Fair host', goal: 'Host a Book Fair', bg: '#e0f4ff', art: () => emb(FAIR_ICON, 8, 12, 44, 37), prog: (s) => [s.fairs || 0, 1], hearts: 0 },
  { id: 'decor', name: 'Home sweet home', goal: 'Place 10 pieces of furniture at home', bg: '#ffe9d6', art: () => emb(furnitureSVG('banana-couch', COWS), 9, 12, 42, 36), prog: (s) => [E.placedDecor(s).length, 10], hearts: 15 },
  { id: 'set', name: 'Matching set', goal: 'Complete a furniture set', bg: '#f0ffd6', art: () => emb(furnitureSVG('banana-couch', COWS), 9, 12, 42, 36), prog: (s) => [E.completedSets(s).length, 1], hearts: 15 },
  { id: 'bloom', name: 'Green hooves', goal: 'Harvest 4 flowers in the garden', bg: '#dff3e6', art: () => big(ICONS.flower), prog: (s) => [E.bloomedFlowers(s), 4], hearts: 15 },
  { id: 'moongarden', name: 'Moon gardener', goal: 'Harvest 30 flowers (unlocks Moonbloom seeds)', bg: '#e6e0ff', art: () => big(ICONS.flower), prog: (s) => [(s.garden && s.garden.harvested) || 0, 30], hearts: 20 },
  { id: 'gift10', name: 'Gift wrapper', goal: 'Wrap 10 perfect gifts in Gift Wrap', bg: '#ffe1ec', art: () => big(paperSwatch(PAPERS[3])), prog: (s) => [giftPerfects(s), 10], hearts: 15 },
  { id: 'match10', name: 'Cake fan', goal: 'Beat Cake Match level 10', bg: '#ffe1ec', art: () => big(cakeSVG(CAKES[0])), prog: (s) => [Math.min(10, (g(s).matchLevel || 1) - 1), 10], hearts: 15 },
  { id: 'match30', name: 'Master baker', goal: 'Beat all 30 Cake Match levels', bg: '#fff1c4', art: () => big(cakeSVG(CAKES[6])), test: (s) => ((g(s).matchStars || {})[30] || 0) > 0, prog: (s) => [Object.values(g(s).matchStars || {}).filter((v) => v > 0).length, 30], hearts: 50 },
  { id: 'cafe10', name: 'Barista', goal: 'Reach day 10 in Coffee Rush', bg: '#f3e6d6', art: () => emb(cupSVG(['espresso', 'milk'], 'heart'), 12, 9, 36, 40), prog: (s) => [(g(s).cafe && g(s).cafe.day) || 1, 10], hearts: 15 },
  { id: 'regulars', name: 'Café family', goal: 'Earn every café regular card', bg: '#dff3e6', art: () => emb(cupSVG(['matcha', 'milk'], 'spots'), 12, 9, 36, 40), prog: (s) => [regularsDone(s), REGULARS.length], hearts: 30 },
  { id: 'stack', name: 'Steady hooves', goal: 'Stack 15 books in Book Stack', bg: '#e6e0ff', art: () => big(ICONS.books), prog: (s) => [g(s).stackBest || 0, 15], hearts: 15 },
  { id: 'gift7', name: 'Welcome back', goal: 'Claim 7 daily gifts', bg: '#ffe9d6', art: () => emb(CAL_ART['cal-cloudchair'](), 10, 12, 40, 34), prog: (s) => [(s.calendar && s.calendar.claimed) || 0, 7], hearts: 10 },
  { id: 'gift28', name: 'Every day cosy', goal: 'Claim all 28 daily gifts', bg: '#e6e0ff', art: () => emb(CAL_ART['cal-plushcow'](), 10, 10, 40, 40), prog: (s) => [(s.calendar && s.calendar.claimed) || 0, 28], hearts: 30 },
  // Flower Shop stickers. apt: true ones will also unlock apartment items (Phase 4).
  { id: 'fs1', name: 'First bouquet', goal: 'Sell a flower in the Flower Shop', bg: '#ffe1ec', art: () => big(flowerSVG('daisy')), prog: (s) => [fs(s).sold, 1], hearts: 5 },
  { id: 'fs25', name: 'Budding florist', goal: 'Sell 25 flowers', bg: '#dff3e6', art: () => big(flowerSVG('tulip')), prog: (s) => [fs(s).sold, 25], hearts: 10, apt: true },
  { id: 'fs100', name: 'Flower power', goal: 'Sell 100 flowers (unlocks Buttercup meadow wallpaper)', bg: '#fff1c4', art: () => big(flowerSVG('sunflower')), prog: (s) => [fs(s).sold, 100], hearts: 15 },
  { id: 'fs500', name: 'Petal pusher', goal: 'Sell 500 flowers', bg: '#ffe9d6', art: () => big(flowerSVG('rose')), prog: (s) => [fs(s).sold, 500], hearts: 30, apt: true },
  { id: 'fs2000', name: 'Bloom tycoon', goal: 'Sell 2,000 flowers', bg: '#e6e0ff', art: () => big(flowerSVG('peony')), prog: (s) => [fs(s).sold, 2000], hearts: 60, apt: true },
  { id: 'fe1k', name: 'Pocket posies', goal: 'Earn $1,000 selling flowers', bg: '#fff1c4', art: () => big(ICONS.coin), prog: (s) => [Math.floor(fs(s).earned), 1000], hearts: 10 },
  { id: 'fe25k', name: 'Blooming business', goal: 'Earn $25,000 selling flowers (unlocks Petal mosaic floor)', bg: '#dff3e6', art: () => big(ICONS.coin), prog: (s) => [Math.floor(fs(s).earned), 25000], hearts: 25, apt: true },
  { id: 'fe250k', name: 'Golden petals', goal: 'Earn $250,000 selling flowers', bg: '#ffd6a8', art: () => big(flowerSVG('starlily')), prog: (s) => [Math.floor(fs(s).earned), 250000], hearts: 60 },
  { id: 'fcust', name: 'Flower friends', goal: 'Meet all 8 Flower Shop customers', bg: '#ffe1ec', art: () => emb(cowSVG(FLOWER_COWS[0]), 8, 8, 44, 44), prog: (s) => [FLOWER_COWS.filter((c) => fs(s).met[c.id]).length, FLOWER_COWS.length], hearts: 25, apt: true },
  { id: 'ffav10', name: 'Just what I wanted', goal: 'Sell 10 favourite flowers', bg: '#dceaff', art: () => emb(cowSVG(FLOWER_COWS[3]), 8, 8, 44, 44), prog: (s) => [fs(s).favs, 10], hearts: 10 },
  { id: 'ffav100', name: 'Meadow matchmaker', goal: 'Sell 100 favourite flowers', bg: '#e6e0ff', art: () => emb(cowSVG(FLOWER_COWS[7]), 8, 8, 44, 44), prog: (s) => [fs(s).favs, 100], hearts: 30, apt: true },
  { id: 'fslots', name: 'Full display', goal: 'Have 8 display spots in the Flower Shop', bg: '#f0ffd6', art: () => big(flowerSVG('moonbloom')), prog: (s) => [3 + ((fs(s).up || {}).stands || 0), 8], hearts: 20 },
  { id: 'clue1', name: 'Elementary!', goal: "Solve a Clue Cow riddle", bg: '#f3e6d6', art: () => emb(cowSVG(CLUE_COW), 8, 8, 44, 44), prog: (s) => [cl(s).right, 1], hearts: 10 },
  { id: 'clue10', name: 'Riddle me this', goal: 'Solve 10 Clue Cow riddles', bg: '#e6e0ff', art: () => big(flowerSVG('riddlebloom')), prog: (s) => [cl(s).right, 10], hearts: 25 },
  { id: 'clue50', name: 'Master detective', goal: 'Solve 50 Clue Cow riddles', bg: '#fff1c4', art: () => emb(cowSVG(CLUE_COW), 8, 8, 44, 44), prog: (s) => [cl(s).right, 50], hearts: 60 },
  { id: 'cluestreak', name: 'On a roll', goal: 'Solve 5 riddles in a row on the first try', bg: '#dff3e6', art: () => big(ICONS.star), prog: (s) => [cl(s).best, 5], hearts: 30 },
  { id: 'clueall', name: 'Case closed', goal: "Collect all 4 of Clue Cow's special gifts", bg: '#ffe1ec', art: () => big(ICONS.heart), prog: (s) => [(cl(s).got || []).length, 4], hearts: 40 },
  { id: 'till1', name: 'Ka-ching!', goal: 'Empty the Flower Shop register', bg: '#fff1c4', art: () => big(ICONS.coin), prog: (s) => [fs(s).collects || 0, 1], hearts: 5 },
  { id: 'till100', name: 'Till the cows come home', goal: 'Empty the register 100 times', bg: '#ffd6a8', art: () => big(ICONS.coin), prog: (s) => [fs(s).collects || 0, 100], hearts: 30 },
  { id: 'bq1', name: 'Tied with love', goal: 'Tie your first bouquet', bg: '#ffe1ec', art: () => big(flowerSVG('rose')), prog: (s) => [fs(s).bqMade || 0, 1], hearts: 5 },
  { id: 'bq25', name: 'Bouquet artist', goal: 'Tie 25 bouquets', bg: '#e6e0ff', art: () => big(flowerSVG('peony')), prog: (s) => [fs(s).bqMade || 0, 25], hearts: 25 },
  { id: 'req10', name: 'Just as ordered', goal: 'Fill 10 customer requests', bg: '#dceaff', art: () => emb(cowSVG(FLOWER_COWS[1]), 8, 8, 44, 44), prog: (s) => [fs(s).reqs || 0, 10], hearts: 15 },
  { id: 'bff', name: 'Best friends forever', goal: 'Reach Best friend with a Flower Shop regular', bg: '#ffe1ec', art: () => emb(cowSVG(FLOWER_COWS[0]), 8, 8, 44, 44), prog: (s) => [Math.max(0, ...Object.values(fs(s).met || {})), 100], hearts: 40 },
  { id: 'tend100', name: 'Green thumb', goal: 'Tend growing plants 100 times', bg: '#dff3e6', art: () => big(flowerSVG('tulip')), prog: (s) => [gd(s).tends || 0, 100], hearts: 20 },
  { id: 'weather3', name: 'Rain or shine', goal: 'Harvest on a sunny, a rainy and a breezy day', bg: '#dceaff', art: () => big(flowerSVG('sunflower')), prog: (s) => [Object.keys(gd(s).weathers || {}).length, 3], hearts: 15 },
  { id: 'critter10', name: 'Bee friend', goal: 'Tap 10 garden bees or butterflies', bg: '#fff1c4', art: () => big(flowerSVG('lavender')), prog: (s) => [gd(s).critters || 0, 10], hearts: 15 },
  { id: 'mystery5', name: 'Mystery gardener', goal: 'Open 5 Mystery seed packets', bg: '#e6e0ff', art: () => big(flowerSVG('starlily')), prog: (s) => [gd(s).opened || 0, 5], hearts: 20 },
  { id: 'bookpage', name: 'Page turner', goal: 'Finish a page of the Flower Collection Book', bg: '#ffe9d6', art: () => big(flowerSVG('daisy')), prog: (s) => [Object.keys(gd(s).book || {}).filter((k) => k !== 'all').length, 1], hearts: 15 },
  { id: 'bookall', name: 'Master botanist', goal: 'Complete the whole Flower Collection Book', bg: '#fff1c4', art: () => big(flowerSVG('rainbow')), prog: (s) => [['common', 'uncommon', 'rare', 'legendary', 'mutant'].filter((k) => (gd(s).book || {})[k]).length, 5], hearts: 60 },
  { id: 'colour1', name: 'A splash of colour', goal: 'Discover a rare colour by cross-pollinating', bg: '#ffe1ec', art: () => big(flowerSVG('tulip-purple')), prog: (s) => [gd(s).colours || 0, 1], hearts: 10 },
  { id: 'colour5', name: 'Colour scientist', goal: 'Grow 5 rare colour flowers', bg: '#e6e0ff', art: () => big(flowerSVG('rose-gold')), prog: (s) => [gd(s).colours || 0, 5], hearts: 25 },
  { id: 'seasons4', name: 'Four seasons', goal: 'Grow a flower from spring, summer, fall and winter', bg: '#dff3e6', art: () => big(flowerSVG('poinsettia')), prog: (s) => [['daffodil|cherry', 'marigold|hibiscus', 'aster|mums', 'snowdrop|poinsettia'].filter((g) => g.split('|').some((id) => (gd(s).grown || {})[id])).length, 4], hearts: 40 },
  { id: 'order10', name: 'Florist on call', goal: 'Fill 10 bouquet orders', bg: '#fff1c4', art: () => big(flowerSVG('cherry')), prog: (s) => [fs(s).ordersDone || 0, 10], hearts: 20 },
  { id: 'bqweek', name: 'Talk of the town', goal: 'Tie a Bouquet of the week', bg: '#ffe9d6', art: () => big(flowerSVG('hibiscus')), prog: (s) => [fs(s).weeklies || 0, 1], hearts: 15 },
  { id: 'swap5', name: 'Seed swapper', goal: 'Make 5 seed swaps with your regulars', bg: '#dceaff', art: () => big(flowerSVG('snowdrop')), prog: (s) => [fs(s).swaps || 0, 5], hearts: 15 },
  { id: 'design1', name: 'First makeover', goal: 'Design a room in Room Designer', bg: '#ffe9d6', art: () => emb(furnitureSVG('banana-couch', COWS), 9, 12, 42, 36), prog: (s) => [dz(s).rooms, 1], hearts: 5 },
  { id: 'design5', name: 'Dream room', goal: 'Get 5 stars in Room Designer', bg: '#fff1c4', art: () => big(ICONS.star), prog: (s) => [dz(s).fives, 1], hearts: 15 },
  { id: 'design25', name: 'Interior designer', goal: 'Design 25 rooms', bg: '#dceaff', art: () => emb(furnitureSVG('teacup-chair', COWS), 9, 10, 42, 40), prog: (s) => [dz(s).rooms, 25], hearts: 25 },
  { id: 'design100', name: 'Star decorator', goal: 'Earn 100 stars in Room Designer', bg: '#e6e0ff', art: () => big(ICONS.starSuper), prog: (s) => [dz(s).stars, 100], hearts: 40 },
  { id: 'dzstreak3', name: 'On a roll', goal: 'Get 4+ stars in 3 designs in a row', bg: '#ffe9d6', art: () => big(ICONS.star), prog: (s) => [dz(s).bestStreak || 0, 3], hearts: 10 },
  { id: 'dzclients', name: 'Whole herd', goal: 'Design for all 8 clients', bg: '#dff3e6', art: () => emb(furnitureSVG('banana-couch', COWS), 9, 12, 42, 36), prog: (s) => [Object.keys(dz(s).clients || {}).length, 8], hearts: 20 },
  { id: 'dzport5', name: 'Proud portfolio', goal: 'Save 5 rooms to your portfolio', bg: '#fff1c4', art: () => emb(furnitureSVG('dz-easel', COWS), 9, 10, 42, 40), prog: (s) => [(dz(s).portfolio || []).length, 5], hearts: 20 },
  { id: 'dzvip', name: 'Fit for a duchess', goal: 'Design a room for a VIP', bg: '#e6e0ff', art: () => big(ICONS.starSuper), prog: (s) => [dz(s).vips || 0, 1], hearts: 15 },
  { id: 'dzdaily5', name: 'Daily decorator', goal: 'Finish 5 daily design challenges', bg: '#dceaff', art: () => big(ICONS.star), prog: (s) => [dz(s).dailies || 0, 5], hearts: 15 },
  { id: 'dzbonus10', name: 'Above and beyond', goal: 'Complete 10 bonus objectives', bg: '#ffe1ec', art: () => big(ICONS.star), prog: (s) => [dz(s).bonuses || 0, 10], hearts: 15 },
  { id: 'dz50', name: 'Busy studio', goal: 'Design 50 rooms', bg: '#dff3e6', art: () => emb(furnitureSVG('teacup-chair', COWS), 9, 10, 42, 40), prog: (s) => [dz(s).rooms, 50], hearts: 30 },
  { id: 'dzstars250', name: 'Design legend', goal: 'Earn 250 stars in Room Designer', bg: '#fff1c4', art: () => emb(furnitureSVG('dz-trophy', COWS), 9, 10, 42, 40), prog: (s) => [dz(s).stars, 250], hearts: 50 },
  { id: 'dzminimal', name: 'Minimalist', goal: 'Get 5 stars using 4 or fewer pieces', bg: '#f3f0ea', art: () => big(ICONS.star), prog: (s) => [dz(s).minimal || 0, 1], hearts: 15 },
  { id: 'dztoss100', name: 'Toss master', goal: 'Toss 100 items from the box', bg: '#dff3e6', art: () => big(ICONS.star), prog: (s) => [dz(s).tossed || 0, 100], hearts: 15 },
  { id: 'dzmatchy', name: 'Matchy matchy', goal: 'Design a room where every piece shares a colour', bg: '#ffe1ec', art: () => big(ICONS.star), prog: (s) => [dz(s).matchy || 0, 1], hearts: 15 },
  { id: 'dzgold', name: 'Golden touch', goal: 'Unpack a golden box', bg: '#fff1c4', art: () => big(ICONS.starSuper), prog: (s) => [dz(s).golds || 0, 1], hearts: 15 },
  ...[['mabel', 'Granny Mabel'], ['pip', 'Pip'], ['bruno', 'Sleepy Bruno'], ['clementine', 'Clementine'], ['barnaby', 'Barnaby Bookworm'], ['rosalind', 'Rosalind'], ['juniper', 'Juniper'], ['nova', 'Nova'], ['duchess', 'Duchess Moolinda']].map(([c, n]) => (
    { id: 'dzbff-' + c, name: 'Best friends: ' + n, goal: `Make ${n} very happy 5 times`, bg: '#e6e0ff', art: () => emb(furnitureSVG('dzg-' + c + '-2', COWS), 9, 10, 42, 40), prog: (s) => [(dz(s).happy || {})[c] || 0, 5], hearts: 20 })),
  { id: 'rich', name: 'Cream of the crop', goal: 'Earn $100,000 in total', bg: '#fff1c4', art: () => big(ICONS.coin), prog: (s) => [Math.floor(s.totals.earned), 100000], hearts: 30 },
  // Pet Shop: kinds of pet in the Pet Gallery.
  { id: 'pets5', name: 'Happy tails', goal: 'Find homes for 5 kinds of pet in the Pet Shop', bg: '#ffe9d6', art: () => emb(petSVG(PETS.find((x) => x.id === 'cat-orange')), 10, 8, 40, 44), prog: (s) => [galleryKinds(s), 5], hearts: 15 },
  { id: 'pets15', name: 'Pet whisperer', goal: 'Find homes for 15 kinds of pet (unlocks the Paw-print rug)', bg: '#dff3e6', art: () => emb(petSVG(PETS.find((x) => x.id === 'dog-corgi')), 10, 8, 40, 44), prog: (s) => [galleryKinds(s), 15], hearts: 30 },
  { id: 'petsall', name: 'Every tail wagging', goal: 'Fill the whole Pet Gallery, rare arrivals too', bg: '#fff1c4', art: () => emb(petSVG(PETS.find((x) => x.id === 'bun-lop')), 10, 8, 40, 44), prog: (s) => [galleryKinds(s), GALLERY_KINDS.length], hearts: 60 },
];
const REVIEW_PER_STICKER = 25;

const earned = (st, s) => (st.test ? st.test(s) : (() => { const [a, b] = st.prog(s); return a >= b; })());

// Called every couple of seconds. New stickers are given out quietly in a batch.
export function checkStickers() {
  const s = G.state;
  if (!s || !s.stickers) return;
  const fresh = [];
  for (const st of STICKERS) {
    if (s.stickers[st.id]) continue;
    let ok = false;
    try { ok = earned(st, s); } catch { ok = false; }
    if (ok) { s.stickers[st.id] = Date.now(); s.hearts += st.hearts; fresh.push(st); }
  }
  if (!fresh.length) return;
  addReview(REVIEW_PER_STICKER * fresh.length);
  save();
  changed('hearts');
  play('yay');
  if (fresh.length === 1) toast(`<span class="toast-sticker">${fresh[0].art ? sticker(fresh[0].bg, fresh[0].art()) : ''}</span> New sticker: <b>${esc(fresh[0].name)}</b>! +${fresh[0].hearts} ${ico('heart')}`, 4000);
  else toast(`You earned <b>${fresh.length} new stickers</b>! Open the Sticker Book in Settings.`, 4200);
}

export function stickerCount(s = G.state) { return STICKERS.filter((x) => s.stickers && s.stickers[x.id]).length; }

export function openStickerBook(onClose) {
  const s = G.state;
  const got = stickerCount(s);
  const cells = STICKERS.map((st) => {
    const has = !!s.stickers[st.id];
    let line = '';
    if (!has) { const [a, b] = st.prog(s); line = `<i class="stk-prog"><span style="width:${Math.min(100, Math.round((100 * a) / b))}%"></span></i>`; }
    return `<div class="stk ${has ? 'got' : 'locked'}">${sticker(has ? st.bg : '#eee6dc', st.art())}<b>${esc(st.name)}</b><small>${esc(st.goal)}</small>${st.apt ? '<i class="stk-apt">Unlocks a home item</i>' : ''}${line}</div>`;
  }).join('');
  openModal(`<h2>Sticker Book</h2><p class="hint" style="text-align:center">${got} of ${STICKERS.length} stickers. Each one gives hearts and review points.</p>
    <div class="stk-grid">${cells}</div><div class="btns"><button class="pill" id="stkClose">Close</button></div>`, { onClose });
  $('#modal').classList.add('wide');
  $('#stkClose').onclick = closeModal;
}

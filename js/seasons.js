// The season card: the first time you look around town in a new season, a card shows what changed
// (how the town looks, which books cows want, what grows in the garden) with a small welcome gift.
import { G, save, changed } from './game.js?v=202612121832';
import { SHELVES } from './data.js?v=202612121832';
import { esc, ico, openModal, closeModal, confetti } from './ui.js?v=202612121832';
import { play } from './audio.js?v=202612121832';
import { SEASON_INFO, IN_DEMAND, seasonOf, seasonKey } from './seasonal.js?v=202612121832';
import { seasonBook } from './bookreq.js?v=202612121832';
import { SEEDS } from './garden.js?v=202612121832';
import { cropOf } from './crops.js?v=202612121832';
import { RECIPES } from './ovens.js?v=202612121832';

export const SEASON_HEARTS = 20;
export const SEASON_SEEDS = 3;
const PLAIN = { strawberries: 'strawberries', peach: 'peaches', pear: 'pears', cranberry: 'cranberries' };
const ss = (s = G.state) => s.seasons || (s.seasons = { seen: '', gifts: 0 });
export const newSeason = (s = G.state) => ss(s).seen !== seasonKey();

// What the gift seeds are: the season's fruit once the Farmers Market is open, otherwise its cheaper flower.
function giftSeed(s) {
  const sea = seasonOf();
  if (s.market && s.market.open) return cropOf(SEASON_INFO[sea].crop);
  return SEEDS.filter((x) => x.season === sea && !x.mutant && !x.colour).sort((a, b) => a.price - b.price)[0];
}

export function openSeasonCard(after) {
  const s = G.state; const sea = seasonOf(); const SI = SEASON_INFO[sea];
  const fresh = newSeason(s);
  const shelf = SHELVES.find((x) => x.id === SI.shelf);
  const book = seasonBook();
  const flowers = SEEDS.filter((x) => x.season === sea && !x.mutant && !x.colour).map((x) => x.name);
  const fruit = cropOf(SI.crop);
  const bake = RECIPES.find((r) => r.season === sea);
  const seed = giftSeed(s);
  if (fresh) {
    const k = ss(s); k.seen = seasonKey(); k.gifts = (k.gifts || 0) + 1;
    s.hearts += SEASON_HEARTS;
    if (seed) s.garden.seeds[seed.id] = (s.garden.seeds[seed.id] || 0) + SEASON_SEEDS;
    play('yay'); confetti(50); save(); changed('hearts');
  }
  const ovens = !!(s.town && s.town.built && s.town.built.bookwing && s.market && s.market.open);
  const m = openModal(`<div class="sea-hero sea-${sea}">${SI.icon}</div><h2>${fresh ? `${SI.name} has come to town!` : `${SI.name} in town`}</h2>
    <ul class="kn-pitch sea-list">
      <li>🏡 <b>The town:</b> ${esc(SI.town)}</li>
      <li>📚 <b>Books:</b> ${esc(SI.want.replace(/\.$/, ''))}, so ${esc(shelf.name)} books sell for ${Math.round(IN_DEMAND * 100)}% more.${book ? ` Curious Cows ask for <b>${esc(book.title)}</b>.` : ''}</li>
      <li>🌱 <b>Garden:</b> Seeds for ${esc(flowers.map((x) => x.toLowerCase()).join(' and '))} are in${fruit ? `, and so is this season's fruit, <b>${esc(PLAIN[fruit.id])}</b>${s.market && s.market.open ? '' : ' (once the Farmers Market is open)'}` : ''}. In season they sell for 20% more.</li>
      ${bake && ovens ? `<li>🍽️ <b>Restaurant:</b> you can cook <b>${esc(bake.name.toLowerCase())}</b> from them, once it is in your recipe book.</li>` : ''}
    </ul>
    ${fresh ? `<p style="text-align:center">A ${esc(SI.name.toLowerCase())} welcome gift: <b>+${SEASON_HEARTS} ${ico('heart')}</b>${seed ? ` and <b>${SEASON_SEEDS} free seeds to grow ${esc(PLAIN[seed.id] || seed.name.toLowerCase())}</b>` : ''}.</p>` : '<p class="hint" style="text-align:center">The town changes with the real seasons: spring from March, summer from June, fall from September and winter from December.</p>'}
    <div class="btns"><button class="pill go" id="seaGo">${after ? 'See the town' : 'Lovely'}</button></div>`);
  m.querySelector('#seaGo').onclick = () => { closeModal(); if (after) after(); };
}

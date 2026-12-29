// "While you were away": one cosy letter from the shop cows that covers every corner of town,
// with a single Collect all button, instead of a pop-up and a toast for each place.
import { G, save, changed, collectChurn, E } from './game.js?v=202612290040';
import { COWS, FURNITURE } from './data.js?v=202612290040';
import { cowSVG } from './art.js?v=202612290040';
import { $, esc, money, ico, openModal, closeModal, duration, confetti, toast } from './ui.js?v=202612290040';
import { play } from './audio.js?v=202612290040';
import { collectTill } from './flowershop.js?v=202612290040';
import { readyBlooms } from './patio.js?v=202612290040';
import { basketHearts, takeBasket } from './park.js?v=202612290040';
import { teaOpen, tickTea, collectPot } from './teahouse.js?v=202612290040';
import { knitOpen, tickKnit, collectBasket, ordersWaiting } from './knitshop.js?v=202612290040';
import { marketOpen, tickMarket, collectTin, listsWaiting } from './market.js?v=202612290040';
import { toyStoreOpen, tickToys, collectJar, wishesWaiting } from './toystore.js?v=202612290040';
import { newSeason } from './seasons.js?v=202612290040';
import { SEASON_INFO, seasonOf } from './seasonal.js?v=202612290040';
import { meetingOn as clubNight, clubBook } from './bookclub.js?v=202612290040';
import { vanBack, routeOf as vanRoute } from './van.js?v=202612290040';
import { museumOpen, donations, collectDonations } from './museum.js?v=202612290040';
import { ovensOpen, tickOvens, collectBreadTin, ordersWaiting as cartOrders, idleOvens, canBakeAny } from './ovens.js?v=202612290040';

const names = (list) => (list.length > 2 ? `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}` : list.join(' and '));

function giveGift() {
  const a = G.state.apartment;
  const options = FURNITURE.filter((f) => !f.starter && !f.exclusive && !(a.owned[f.id] > 0));
  const list = options.length ? options : FURNITURE.filter((f) => !f.starter && !f.exclusive);
  const pick = list[Math.floor(Math.random() * list.length)];
  if (!pick) return null;
  a.owned[pick.id] = (a.owned[pick.id] || 0) + 1;
  save();
  return pick;
}

// Everything that happened while the game was closed. extras: { fsAway: { n, money }, psAway: [adoptions] }.
export function awayNews(awaySecs, { fsAway = { n: 0 }, psAway = [] } = {}) {
  const s = G.state;
  const c = s.churn;
  const rows = [];
  const books = Math.floor(c.books);
  if (c.money >= 1 || c.hearts >= 1) {
    const full = c.secs >= E.churnCap(s) - 1;
    rows.push({ icon: '📚', place: 'Bookshop', text: `${books.toLocaleString()} ${books === 1 ? 'cow' : 'cows'} bought books. <b>${money(c.money)}</b>${c.hearts >= 1 ? ` and ${Math.floor(c.hearts)} ${ico('heart')}` : ''} in the Milk Churn.${full ? ` <i>The churn filled up, so it stopped at ${E.churnCapHours(s)} hours.</i>` : ''}` });
  }
  const till = (s.fshop && s.fshop.till) || 0;
  if (fsAway.n || till >= 0.5) {
    rows.push({ icon: '🌷', place: 'Flower Shop', text: `${fsAway.n ? `${fsAway.n} flower sale${fsAway.n === 1 ? '' : 's'}. ` : ''}${till >= 0.5 ? `<b>${money(till)}</b> in the register.` : `+${money(fsAway.money)}`}` });
  }
  const p = s.pshop;
  if (p && p.opened && (psAway.length || p.stray)) {
    const bits = [];
    if (psAway.length) bits.push(`${names(psAway.map((r) => `<b>${esc(r.name)}</b>`))} found ${psAway.length === 1 ? 'a loving home' : 'loving homes'}! +${money(psAway.reduce((a, r) => a + r.gift, 0))}`);
    if (p.stray) bits.push(p.stray.rare ? 'Something <b>rare</b> is waiting by the door.' : 'A little stray is waiting by the door.');
    rows.push({ icon: '🐾', place: 'Pet Shop', text: bits.join(' ') });
  }
  if (teaOpen(s)) { tickTea(); if (s.tea.pot >= 1) rows.push({ icon: '🍵', place: 'Tea house', text: `<b>${money(s.tea.pot)}</b> in the teapot.` }); }
  if (knitOpen(s)) { tickKnit(); const n = ordersWaiting(s); if (s.yarn.basket >= 1 || n) rows.push({ icon: '🧶', place: 'Woolly Nook', text: `${s.yarn.basket >= 1 ? `<b>${money(s.yarn.basket)}</b> in the yarn basket.` : ''}${n ? ` ${n} custom order${n === 1 ? ' is' : 's are'} pinned on the board.` : ''}` }); }
  if (marketOpen(s)) { tickMarket(); const n = listsWaiting(s); const t = s.market.tin || 0; if (t >= 1 || n) rows.push({ icon: '🧺', place: 'Farmers Market', text: `${t >= 1 ? `<b>${money(t)}</b> in the cash tin.` : ''}${n ? ` ${n} shopping list${n === 1 ? ' is' : 's are'} waiting.` : ''}` }); }
  if (toyStoreOpen(s)) { tickToys(); const n = wishesWaiting(s); const j = s.toys.jar || 0; if (j >= 1 || n) rows.push({ icon: '🧸', place: 'Toy shelf', text: `${j >= 1 ? `Tinker sold toys all day: <b>${money(j)}</b> in the piggy bank.` : ''}${n ? ` ${n} cow${n === 1 ? ' is' : 's are'} wishing for a toy.` : ''}` }); }
  if (ovensOpen(s)) { tickOvens(); const n = cartOrders(s); const t = s.ovens.tin || 0; const idle = canBakeAny(s) ? idleOvens(s) : 0; if (t >= 1 || n || idle) rows.push({ icon: '🥧', place: 'Pastry cart', text: `${t >= 1 ? `Tea house cows bought pastries: <b>${money(t)}</b> in the bread tin.` : ''}${n ? ` ${n} order${n === 1 ? ' is' : 's are'} waiting at the cart.` : ''}${idle ? ` ${idle === 1 ? 'An oven is' : `${idle} ovens are`} free to bake.` : ''}` }); }
  const gifts = donations(s); if (gifts >= 1) rows.push({ icon: '🏛️', place: 'Museum', text: `Visitors left <b>${money(gifts)}</b> in the donation box.` });
  if (newSeason(s)) { const SI = SEASON_INFO[seasonOf()]; rows.push({ icon: SI.icon, place: 'Town', text: `<b>${SI.name} has come to town!</b> Open the town map to see what changed, and collect a little welcome gift.` }); }
  if (vanBack(s)) { const t = s.van.trip; rows.push({ icon: '🚐', place: 'Library van', text: `Dot is back from ${esc(vanRoute(t.route).name)} with <b>${money(t.coins)}</b> and ${t.riders.length} cows riding along. Open the van to unload.` }); }
  if (clubNight(s)) rows.push({ icon: '📖', place: 'Book club', text: `Club night! The cows are waiting on the rug to read <b>${esc(clubBook().book.title)}</b>.` });
  const blooms = readyBlooms();
  if (blooms) rows.push({ icon: '🌱', place: 'Patio', text: `${blooms} flower${blooms === 1 ? ' is' : 's are'} ready to pick.` });
  const basket = s.park && s.park.pets && s.park.pets.length ? basketHearts() : 0;
  if (basket) rows.push({ icon: '🧺', place: 'Park', text: `Your pets filled the toy basket with <b>${basket}</b> ${ico('heart')}.` });
  if (s.curious.waiting) rows.push({ icon: '🔍', place: 'Bookshop', text: 'A Curious Cow is waiting by the door for a book recommendation.' });
  const gift = awaySecs >= 7 * 86400 ? giveGift() : null;
  if (gift) rows.push({ icon: '🎁', place: 'Apartment', text: `You were missed! <b>${esc(gift.name)}</b> is waiting in your Storage.` });
  return { rows, total: { money: c.money + till + (teaOpen(s) ? s.tea.pot || 0 : 0) + (knitOpen(s) ? s.yarn.basket || 0 : 0) + (marketOpen(s) ? s.market.tin || 0 : 0) + (toyStoreOpen(s) ? s.toys.jar || 0 : 0) + (ovensOpen(s) ? s.ovens.tin || 0 : 0) + gifts + (vanBack(s) ? s.van.trip.coins : 0), hearts: Math.floor(c.hearts) + basket } };
}

export function welcomeBack(awaySecs, extras) {
  const { rows, total } = awayNews(awaySecs, extras);
  if (!rows.length) return false;
  const signer = COWS[Math.floor(Math.random() * Math.min(COWS.length, 3))];
  const canCollect = total.money >= 1 || total.hearts >= 1;
  const m = openModal(`
    <div class="letter">
      <div class="letter-head"><span class="letter-stamp">${cowSVG(signer, 'happy')}</span>
        <div><div class="letter-title">Welcome back!</div><div class="letter-sub">A note from the shop cows, after ${duration(awaySecs)} away</div></div></div>
      <ul class="letter-rows">${rows.map((r) => `<li><span class="lr-ico" aria-hidden="true">${r.icon}</span><div><b class="lr-place">${r.place}</b><div>${r.text}</div></div></li>`).join('')}</ul>
      ${canCollect ? `<div class="away-total"><div class="lbl">Ready to collect</div><div class="amt">${ico('coin')} ${money(total.money)}</div>${total.hearts ? `<div class="sub">${ico('heart')} ${total.hearts} hearts</div>` : ''}</div>` : ''}
      <p class="letter-sign">Love, ${esc(signer.name)} and everyone in town</p>
    </div>
    <div class="btns">${canCollect ? '<button class="pill go" id="collectAll">Collect all</button>' : '<button class="pill go" id="collectAll">Back to the shop</button>'}</div>`, { dismissable: false });
  m.querySelector('#collectAll').onclick = () => {
    closeModal();
    if (!canCollect) return;
    const got = collectChurn() || { money: 0, hearts: 0 };
    const fromTill = collectTill();
    const fromBasket = takeBasket();
    const fromTea = teaOpen(G.state) ? collectPot() : 0;
    const fromYarn = knitOpen(G.state) ? collectBasket() : 0;
    const fromTin = marketOpen(G.state) ? collectTin() : 0;
    const fromJar = toyStoreOpen(G.state) ? collectJar() : 0;
    const fromBread = ovensOpen(G.state) ? collectBreadTin() : 0;
    const fromGifts = museumOpen(G.state) ? collectDonations() : 0;
    const coins = (got.money || 0) + fromTill + fromTea + fromYarn + fromTin + fromJar + fromBread + fromGifts;
    const hearts = (got.hearts || 0) + fromBasket;
    play('yay'); confetti(40);
    const cs = $('#churnScene');
    if (cs) { cs.classList.remove('gulp'); void cs.offsetWidth; cs.classList.add('gulp'); }
    toast(`Collected <b>${money(coins)}</b>${hearts ? ` and <b>${hearts}</b> ${ico('heart')}` : ''}. Lovely to have you back!`, 3600);
    save(); changed('money'); changed('hearts');
  };
  return true;
}

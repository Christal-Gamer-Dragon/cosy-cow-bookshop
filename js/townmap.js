// A little town map: every place on one page, with a dot where something is ready.
import { G, E } from './game.js?v=202612082229';
import { $, money, openModal, closeModal } from './ui.js?v=202612082229';
import { play } from './audio.js?v=202612082229';
import { readyBlooms } from './patio.js?v=202612082229';
import { tillCap } from './flowershop.js?v=202612082229';
import { UNLOCK_AT, flowersSold } from './petshop.js?v=202612082229';
import { basketHearts } from './park.js?v=202612082229';
import { myPets, feedsLeft } from './petlife.js?v=202612082229';
import { totalPlaysLeft } from './minigames.js?v=202612082229';

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// Each place: what is happening there, and whether it wants you (ready = a dot on the map).
export function places() {
  const s = G.state;
  const c = s.churn;
  const capFrac = Math.min(1, c.secs / E.churnCap(s));
  const blooms = readyBlooms();
  const f = s.fshop; const till = f.till || 0;
  const p = s.pshop;
  const pets = myPets();
  const feeds = pets.length ? feedsLeft() : 0;
  const basket = s.park && s.park.pets && s.park.pets.length ? basketHearts() : 0;
  const games = totalPlaysLeft();
  return [
    { id: 'shop', icon: '📚', name: 'Bookshop', ready: capFrac >= 0.999 || s.curious.waiting,
      text: s.curious.waiting ? 'A Curious Cow is waiting' : capFrac >= 0.999 ? `Milk Churn is full: ${money(c.money)}` : c.money >= 1 ? `${money(c.money)} in the churn` : 'Cows are browsing' },
    { id: 'games', icon: '🎮', name: 'Games corner', ready: games > 0, quiet: true, text: games ? `${plural(games, 'daily game')} left` : 'All played today' },
    { id: 'patio', icon: '🌱', name: 'Back patio', ready: blooms > 0, text: blooms ? `${plural(blooms, 'flower')} ready to pick` : 'Flowers are growing' },
    { id: 'flowers', icon: '🌷', name: 'Flower Shop', ready: till >= tillCap(s) || (!f.slots.some(Boolean) && (Object.values(s.garden.inv).some((n) => n > 0) || f.bqInv.length > 0)),
      text: !f.slots.some(Boolean) ? 'The stands are empty' : till >= tillCap(s) ? 'The register is full' : till >= 1 ? `${money(till)} in the register` : 'Open and selling' },
    { id: 'pets', icon: '🐾', name: 'Pet Shop', locked: !p.unlocked, ready: p.unlocked && (!p.opened || !!p.stray),
      text: !p.unlocked ? `Sell ${Math.max(0, UNLOCK_AT - flowersSold(s))} more flowers to open` : !p.opened ? 'Ready to open!' : p.stray ? 'A stray is at the door' : plural(p.pets.length, 'pet') + ' looked after' },
    { id: 'apt', icon: '🏠', name: 'Apartment', ready: feeds > 0, text: feeds ? 'Your pets would love a treat' : 'Home sweet home' },
    { id: 'park', icon: '🌳', name: 'Park', ready: basket > 0, text: basket ? `${basket} hearts in the toy basket` : s.park.pets.length ? `${plural(s.park.pets.length, 'pet')} playing` : 'Bring a pet to play' },
  ];
}

// The games corner has its own bell, so it doesn't light the map button.
export const anyReady = () => places().some((x) => x.ready && !x.locked && !x.quiet);

export function openMap(go) {
  play('pat');
  const list = places();
  const m = openModal(`<h2>Around town</h2>
    <p class="small" style="text-align:center;margin-top:-4px">Tap a place to go there. A pink dot means something is waiting for you.</p>
    <div class="town-map">${list.map((x) => `<button class="town-place ${x.locked ? 'locked' : ''} ${x.ready && !x.locked ? 'ready' : ''}" data-go="${x.id}">
      <span class="tp-icon" aria-hidden="true">${x.locked ? '🔒' : x.icon}</span><b>${x.name}</b><span class="tp-text">${x.text}</span></button>`).join('')}</div>
    <div class="btns"><button class="pill" id="mapClose">Close</button></div>`);
  m.querySelector('#mapClose').onclick = closeModal;
  m.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => { closeModal(); go(b.dataset.go); }; });
}

export function renderMapDot() {
  const b = $('#mapBtn'); if (b) b.classList.toggle('ready', anyReady());
}

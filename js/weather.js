// Weather and day/night everywhere. The town already has one weather a day (garden.js) and the clock
// for day and night (sky.js). This adds:
//  - what the weather does: rainy days bring more readers into the bookshop (cows come in out of the
//    rain), and snow days bring cocoa orders (tap a cow's ☕ to hand her a mug, for a tip and a heart);
//  - a three-day forecast on the weather card;
//  - the weather and the time of day in the places that didn't show them yet: the apartment (night
//    falls and rain or snow on the windows), Buttercup Bay's map and the Seaview hotel.
import { G, save, changed, E, dayKey } from './game.js?v=202612192339';
import { gardenWeather } from './garden.js?v=202612192339';
import { skyNow } from './sky.js?v=202612192339';
import { money, toast, ico } from './ui.js?v=202612192339';
import { play } from './audio.js?v=202612192339';

const DAY = 86400000;
export const isSnowDay = (t = Date.now()) => { const w = gardenWeather(t); return w.id === 'rainy' && w.sea === 'winter'; };
export const isRainDay = (t = Date.now()) => { const w = gardenWeather(t); return w.id === 'rainy' && w.sea !== 'winter'; };
// Cows come in 25% more often on a rainy day.
export const RAIN_READERS = 1.25;
export const arrivalMult = () => (isRainDay() ? 1 / RAIN_READERS : 1);

export function forecast(days = 3, t = Date.now()) {
  return Array.from({ length: days }, (_, i) => { const w = gardenWeather(t + (i + 1) * DAY); const d = new Date(t + (i + 1) * DAY); return { ...w, day: i === 0 ? 'Tomorrow' : d.toLocaleDateString(undefined, { weekday: 'long' }) }; });
}
// Extra lines for the weather card.
export function weatherLines() {
  const out = [];
  if (isRainDay()) out.push(`<b>☔ Cows come in out of the rain:</b> ${Math.round((RAIN_READERS - 1) * 100)}% more customers in the bookshop today.`);
  if (isSnowDay()) out.push('<b>☕ Snow day cocoa:</b> cows in the bookshop ask for hot cocoa. Tap a ☕ bubble to hand one a mug, for a tip and a heart.');
  const k = skyNow();
  if (k.dp === 'night') out.push('<b>🏡 At home:</b> night falls in your apartment too, and the bay\'s lamps are lit.');
  return out;
}
export function forecastHTML() {
  return `<div class="wx-forecast">${forecast().map((f) => `<div class="wx-day"><small>${f.day}</small><span>${f.icon}</span><b>${f.name}</b></div>`).join('')}</div>`;
}

// ---------- snow day cocoa in the bookshop ----------
const COCOA_HEARTS_DAY = 12;
function cocoaState(s = G.state) {
  if (!s.cocoa || typeof s.cocoa !== 'object') s.cocoa = { day: '', hearts: 0, served: 0 };
  if (s.cocoa.day !== dayKey()) { s.cocoa.day = dayKey(); s.cocoa.hearts = 0; }
  return s.cocoa;
}
let cocoaWait = 12;
export function tickCocoa(dt) {
  if (!isSnowDay()) return;
  cocoaWait -= dt;
  if (cocoaWait > 0) return;
  cocoaWait = 25 + Math.random() * 25;
  const cows = [...document.querySelectorAll('#cows .cow:not(.curious):not(.wants-cocoa):not(.leaving)')];
  if (!cows.length) return;
  const el = cows[Math.floor(Math.random() * cows.length)];
  el.classList.add('wants-cocoa');
  const b = document.createElement('span');
  b.className = 'cocoa-ask'; b.setAttribute('role', 'button'); b.setAttribute('aria-label', 'Hand her a mug of cocoa');
  b.innerHTML = '<span>☕</span>';
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); serveCocoa(el, b); });
  el.appendChild(b);
}
function serveCocoa(el, b) {
  const s = G.state; const c = cocoaState(s);
  const tip = Math.max(5, Math.round(E.activeMoneyPerMinute(s) * 0.4));
  s.money += tip; c.served += 1; s.totals.earned = (s.totals.earned || 0) + tip;
  const heart = c.hearts < COCOA_HEARTS_DAY;
  if (heart) { s.hearts += 1; c.hearts += 1; }
  b.remove(); el.classList.remove('wants-cocoa');
  const pop = document.createElement('span'); pop.className = 'cocoa-pop'; pop.innerHTML = `+${money(tip)}${heart ? ` ${ico('heart')}` : ''}`;
  el.appendChild(pop); setTimeout(() => pop.remove(), 1200);
  play('coin'); save(); changed('money');
  if (c.served === 1) toast('☕ A snow day treat! Cows ask for cocoa on snowy days. Tap the ☕ bubbles for tips and hearts.', 3600);
}
export const cocoaServed = (s = G.state) => (s.cocoa && s.cocoa.served) || 0;

// ---------- weather and night in more places ----------
// One overlay per place: night shade, lamp glows, rain or snow. The body's sky-* classes drive it (sky.js).
const drops = (n, cls) => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="left:${(i * 37 + 11) % 100}%;animation-delay:-${((i * 0.37) % 1.6).toFixed(2)}s;animation-duration:${(0.7 + (i % 5) * 0.12).toFixed(2)}s"></i>`).join('');
const flakes = (n) => Array.from({ length: n }, (_, i) => `<i class="wxf" style="left:${(i * 29 + 7) % 100}%;animation-delay:-${((i * 0.9) % 6).toFixed(2)}s;animation-duration:${(5 + (i % 4)).toFixed(2)}s;--sz:${3 + (i % 3) * 1.5}px"></i>`).join('');
function layer(el, kind) {
  if (!el) return;
  let d = el.querySelector(':scope > .wx-layer');
  if (!d) { d = document.createElement('div'); d.className = `wx-layer wx-${kind}`; d.setAttribute('aria-hidden', 'true'); el.appendChild(d); }
  const k = skyNow(); const sig = `${k.dp}|${k.wx}|${k.sea}`;
  if (d.dataset.sig === sig) return;
  d.dataset.sig = sig;
  const wet = k.wx === 'rainy';
  const snow = wet && k.sea === 'winter';
  const outdoor = kind !== 'indoor';
  d.innerHTML = `<div class="wx-shade"></div>${outdoor && wet ? `<div class="wx-fall">${snow ? flakes(36) : drops(44, 'wxd')}</div>` : ''}${outdoor && k.dp === 'night' && !wet ? `<div class="wx-stars">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 53 + 9) % 96}%;top:${(i * 31 + 5) % 30}%;animation-delay:${(i % 5) * 0.4}s"></i>`).join('')}</div>` : ''}`;
}
// Windows in the apartment show the night sky and the rain or snow.
function windows() {
  const a = G.state.apartment; if (!a) return;
  const k = skyNow(); const sig = `${k.dp}|${k.wx}|${k.sea}`;
  document.querySelectorAll('#roomItems .ritem').forEach((el) => {
    const p = a.placed.find((q) => String(q.uid) === el.dataset.uid);
    if (!p || !String(p.id).startsWith('window-')) return;
    let w = el.querySelector(':scope > .wx-win');
    if (w && w.dataset.sig === sig) return;
    if (!w) { w = document.createElement('div'); w.className = 'wx-win'; w.setAttribute('aria-hidden', 'true'); el.appendChild(w); }
    w.dataset.sig = sig;
    const wet = k.wx === 'rainy'; const snow = wet && k.sea === 'winter';
    w.innerHTML = wet ? (snow ? flakes(10) : drops(12, 'wxd')) : '';
  });
}
// A box laid exactly over a scrolling area (the bay map), so the weather stays put while you scroll.
export function overBox(target, cls) {
  const host = target.parentElement;
  let b = host.querySelector(`:scope > .${cls}`);
  if (!b) { b = document.createElement('div'); b.className = `over-box ${cls}`; b.setAttribute('aria-hidden', 'true'); host.appendChild(b); }
  Object.assign(b.style, { top: `${target.offsetTop}px`, left: `${target.offsetLeft}px`, width: `${target.clientWidth}px`, height: `${target.clientHeight}px` });
  return b;
}
export function weatherEverywhere() {
  layer(document.querySelector('#roomStage'), 'indoor');
  windows();
  const bay = document.querySelector('.bay-wrap #bayScroll');
  if (bay) { const box = overBox(bay, 'wx-box'); layer(box, 'bay'); }
  const hotel = document.querySelector('.sv-wrap');
  if (hotel) layer(hotel, 'hotel');
}

// Day, night and the weather, all over town. The weather is the same one the garden and the park use
// (one a day, from the real date), and the time of day comes from the clock on your phone.
// Rainy days already water the garden for you (game.js rainWater). Here they also show: rain on the shop
// windows and the town map, and the fish bite more (fish.js). After dark, lanterns glow in every shop and
// along the town streets, and a few night cows come to the bookshop who never visit in the day.
import { gardenWeather } from './garden.js?v=202612200119';
import { G } from './game.js?v=202612200119';
import { esc, openModal, closeModal } from './ui.js?v=202612200119';
import { cowSVG } from './art.js?v=202612200119';
import { weatherLines, forecastHTML } from './weather.js?v=202612200119';

// For checking the night look: ?debug&hour=21.
const HOUR_TRY = (() => { try { const q = new URLSearchParams(location.search); return q.has('debug') && q.get('hour') ? +q.get('hour') : null; } catch { return null; } })();
export const dayPart = (t = Date.now()) => { const h = HOUR_TRY != null && Math.abs(t - Date.now()) < 3600000 ? HOUR_TRY : new Date(t).getHours(); return h >= 7 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : h >= 5 && h < 7 ? 'dawn' : 'night'; };
export const isNight = (t = Date.now()) => dayPart(t) === 'night';
// Rain, or snow in winter.
export const isRainy = (t = Date.now()) => gardenWeather(t).id === 'rainy';

export function skyNow(t = Date.now()) {
  const w = gardenWeather(t); const dp = dayPart(t);
  return { dp, wx: w.id, sea: w.sea, wxIcon: w.icon, wxName: w.name, icon: dp === 'night' ? '🌙' : w.icon, name: dp === 'night' ? `${w.name} night` : w.name };
}

// ---------- night visitors ----------
// They come to the bookshop only after dark (8 pm to 5 am), now and then in place of a day cow.
export const NIGHT_COWS = [
  { id: 'moonbeam', name: 'Moonbeam Cow', base: '#eef0ff', spot: '#a7b0ee', snout: '#ffd6e2', acc: 'moonclip', fav: 'fantasy', night: true, blurb: 'Reads fairy tales by moonlight and hums while she browses.' },
  { id: 'nightcap', name: 'Nightcap Cow', base: '#ffffff', spot: '#c9b6f0', snout: '#ffd0dc', acc: 'nightcap', fav: 'picture', night: true, blurb: 'Pops in wearing her pyjamas for one more bedtime story.' },
  { id: 'lantern', name: 'Lantern Cow', base: '#fff8ec', spot: '#d99a4e', snout: '#ffcfc0', acc: 'lantern', fav: 'mystery', night: true, blurb: 'Lights her way with a little lantern and always buys a mystery.' },
  { id: 'starling', name: 'Starling Cow', base: '#3b4672', spot: '#ffd86b', snout: '#ffd6e2', acc: 'comet', fav: 'nature', night: true, blurb: 'Counts the stars on her way over. She is up to four thousand.' },
];
export const NIGHT_CHANCE = 0.35;
export const pickNightCow = (rand = Math.random) => (isNight() && rand() < NIGHT_CHANCE ? NIGHT_COWS[Math.floor(rand() * NIGHT_COWS.length)] : null);

// ---------- the shops: lanterns after dark, rain on the door window ----------
const O = '#6b4a3f';
const LANTERN = `<svg viewBox="0 0 40 70" aria-hidden="true"><path d="M20 0 V14" stroke="${O}" stroke-width="2"/><circle cx="20" cy="38" r="22" class="glow"/><rect x="12" y="13" width="16" height="5" rx="2" fill="#c98a4a" stroke="${O}" stroke-width="2"/><ellipse cx="20" cy="36" rx="13" ry="17" fill="#ffd36e" stroke="${O}" stroke-width="2.2"/><path d="M8 36 H32 M10 28 H30 M10 44 H30" stroke="#e8a83a" stroke-width="1.4"/><rect x="12" y="52" width="16" height="5" rx="2" fill="#c98a4a" stroke="${O}" stroke-width="2"/><path d="M20 57 V64" stroke="#ff8fb1" stroke-width="2.4" stroke-linecap="round"/></svg>`;
function dressScene(sc) {
  if (!sc || sc.querySelector(':scope > .sky-fx')) return;
  const d = document.createElement('div');
  d.className = 'sky-fx'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `<div class="sky-dim"></div><div class="sky-lantern l1">${LANTERN}</div><div class="sky-lantern l2">${LANTERN}</div>`;
  sc.appendChild(d);
  const win = sc.querySelector('.door-window');
  if (win && !win.querySelector('.sky-win')) win.innerHTML = '<div class="sky-win"><i class="moon"></i><i class="st s1"></i><i class="st s2"></i><i class="st s3"></i><i class="drops"></i></div>';
}
let lastSky = '';
export function applySky(t = Date.now()) {
  const k = skyNow(t);
  const sig = `${k.dp}|${k.wx}|${k.sea}`;
  ['#scene', '#fscene', '#pscene'].forEach((q) => dressScene(document.querySelector(q)));
  if (sig === lastSky) return k;
  lastSky = sig;
  const b = document.body;
  for (const dp of ['day', 'dusk', 'dawn', 'night']) b.classList.toggle(`sky-${dp}`, k.dp === dp);
  b.classList.toggle('sky-rain', k.wx === 'rainy' && k.sea !== 'winter');
  b.classList.toggle('sky-snow', k.wx === 'rainy' && k.sea === 'winter');
  return k;
}
let skyTimer = 0;
export function startSky() { applySky(); clearInterval(skyTimer); skyTimer = setInterval(() => applySky(), 60000); }

// ---------- the town map ----------
// Drawn on top of the map: a dark blue wash, stars, the moon and glowing street lanterns at night,
// and rain or extra snow on a rainy day. Fixed spots, so nothing jumps about between redraws.
const STREET_LAMPS = [[30, 286], [110, 300], [250, 304], [330, 292], [60, 446], [300, 444], [160, 600], [40, 592], [320, 594], [92, 724], [268, 726], [180, 850]];
export function mapSkyFX(t = Date.now(), W = 360, H = 990, lamps = STREET_LAMPS) {
  const k = skyNow(t); let g = '';
  const dark = k.dp === 'night' ? 0.34 : k.dp === 'dusk' ? 0.14 : 0;
  if (k.wx === 'rainy' && k.sea !== 'winter') {
    g += `<g pointer-events="none" class="tm-rain">${Array.from({ length: Math.round(70 * W / 360) }, (_, i) => { const x = (i * 83 + 17) % W; const y = (i * 151 + 23) % H; return `<path d="M${x} ${y} l-5 13" stroke="#7fb8e8" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`; }).join('')}</g>`;
    g += `<g pointer-events="none" opacity=".9">${Array.from({ length: Math.ceil(W / 360) }, (_, i) => [[70 + i * 360, 26], [250 + i * 360, 18]]).flat().map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="34" ry="12" fill="#eef3f8" stroke="${O}" stroke-width="1.6"/><circle cx="-12" cy="-7" r="12" fill="#eef3f8" stroke="${O}" stroke-width="1.6"/><circle cx="10" cy="-9" r="14" fill="#eef3f8" stroke="${O}" stroke-width="1.6"/><ellipse rx="33" ry="10" fill="#eef3f8"/></g>`).join('')}</g>`;
  }
  if (k.wx === 'rainy' && k.sea === 'winter') g += `<g pointer-events="none">${Array.from({ length: Math.round(50 * W / 360) }, (_, i) => `<circle cx="${(i * 71 + 40) % W}" cy="${(i * 193 + 61) % H}" r="${1.6 + (i % 3) * 0.8}" fill="#fff" stroke="#c9dcef" stroke-width=".5"/>`).join('')}</g>`;
  if (dark) {
    g += `<defs><radialGradient id="tmGlow"><stop offset="0" stop-color="#fff3b0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffd36e" stop-opacity=".45"/><stop offset="1" stop-color="#ffd36e" stop-opacity="0"/></radialGradient></defs>`;
    g += `<rect width="${W}" height="${H}" fill="#1d2550" opacity="${dark}" pointer-events="none"/>`;
    if (k.dp === 'night') {
      g += `<g pointer-events="none">${Array.from({ length: Math.round(22 * W / 360) }, (_, i) => `<circle class="tm-star" cx="${(i * 97 + 13) % (W - 10) + 5}" cy="${H > 900 ? (i * 37 + 9) % 130 + 6 : (i * 37 + 9) % 24 + 3}" r="${0.9 + (i % 3) * 0.5}" fill="#fff8d6" style="animation-delay:${(i % 5) * 0.4}s"/>`).join('')}`;
      if (k.wx !== 'rainy') g += `<g transform="translate(${W > 360 ? 1060 : 340} ${W > 360 ? 16 : 30})"><circle r="12" fill="#fff6c8" stroke="${O}" stroke-width="1.6"/><circle cx="5" cy="-3" r="10" fill="#1d2550" opacity=".55"/></g>`;
      g += '</g>';
    }
    g += `<g pointer-events="none">${lamps.map(([x, y]) => `<circle cx="${x}" cy="${y - 18}" r="22" fill="url(#tmGlow)"/><path d="M${x} ${y} V${y - 16}" stroke="${O}" stroke-width="2"/><rect x="${x - 4}" y="${y - 24}" width="8" height="9" rx="2.5" fill="#fff3b0" stroke="${O}" stroke-width="1.4"/>`).join('')}</g>`;
  }
  return g;
}

// ---------- the sky card ----------
// What today's weather and the time of day mean around town.
export function skyLines(t = Date.now()) {
  const k = skyNow(t); const w = gardenWeather(t); const out = [];
  out.push(`<b>${w.icon} ${esc(w.name)} today.</b> In the garden: ${esc(w.what.charAt(0).toLowerCase() + w.what.slice(1))}.`);
  if (k.wx === 'rainy') out.push('<b>🎣 The fish are biting:</b> 3 extra casts at the park pond today.');
  if (k.dp === 'night') out.push('<b>🌙 Night time:</b> lanterns are lit all over town, night cows visit the bookshop, and moonfish bite at the park pond.');
  else if (k.dp === 'dusk') out.push('<b>🌆 Evening:</b> the lanterns are coming on. After 8 pm, night cows start to visit the bookshop and moonfish bite at the pond.');
  else out.push('<b>☀️ Daytime.</b> After 8 pm the lanterns light up, night cows visit the bookshop and moonfish bite at the park pond.');
  out.push(...weatherLines());
  return out;
}
export function openSkyCard(back) {
  const k = skyNow();
  const m = openModal(`<h2>${k.icon} ${esc(k.name)}</h2><div class="sky-card">${skyLines().map((l) => `<p>${l}</p>`).join('')}</div>
    <div class="swatch-head">The next few days</div>${forecastHTML()}
    <div class="swatch-head">Night visitors</div><div class="sky-cows">${NIGHT_COWS.map((c) => { const met = (G.state.cowsMet || {})[c.id]; return `<div class="sky-cow ${met ? '' : 'unmet'}">${met ? cowSVG(c, 'happy') : '<b>?</b>'}<small>${met ? esc(c.name) : 'Not met yet'}</small></div>`; }).join('')}</div>
    <div class="btns"><button class="pill" id="skyBack">${back ? 'Back' : 'Close'}</button></div>`);
  m.querySelector('#skyBack').onclick = () => { if (back) back(); else closeModal(); };
}

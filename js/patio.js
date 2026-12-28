// The back patio: sixteen pot spots in two raised beds. Buy a pot, plant a seed, water it, and harvest the
// blooms into the Flower Inventory.
import { G, E, changed, swapSlots, unlockSlot, buyPot, repot, plantSeed, waterPlant, harvest, fertilize, buyGardenUp, buyFert, settleMutations, tend, buyPacket, openMystery, dustPlant, critterArrives, critterTap, rainWater } from './game.js?v=202612280518';
import { addChore, choreTap, choreHTML, CHORES, CHORES_FOR_BONUS, CHORE_HEARTS, tidyBonus, tidy } from './chores.js?v=202612280518';
import { POTS, SEEDS, SLOT_COSTS, BLOOM_REWARD, growth, stageOf, timeLeft, FERTILIZERS, slotSVG, potPreviewSVG, seedPreviewSVG, flowerSVG, seedUnlocked, unlockText, RARITY, GARDEN_UPS, upCost, gardenLvl, fertKey, mutationChance, WEATHER, weatherToday, canTend, tendCooldownMs, tendBoost, PACKETS, gardenWeather, seasonNow, nextSeason, SEASONS, seasonOK, colourChance, COLOURS, bookSeen, GH_FIRST, GH_POTS, GLASS_FIRST, GLASS_POTS, isGlass, isHouse, zoneOf, harvestMult, HOUSE_MULT, glasshouseBuilt, slotOpen, ensureGhSlots, isGh, spotOf, PATIO_SLOTS, offSeason, OFF_SLOW } from './garden.js?v=202612280518';
import { $, esc, money, ico, duration, toast, openModal, closeModal, fillIcons, modalOpen } from './ui.js?v=202612280518';
import { CROPS, cropOf, cropUnlocked, cropSeasonOK, cropSeasonText, cropLockText, cropWord, produceSVG } from './crops.js?v=202612280518';
import { marketPrice, marketOpen } from './market.js?v=202612280518';
import { plantInfo } from './garden.js?v=202612280518';
import { bs, beesOpen, settleBees, hiveCost, buyHive, collectHive, ready as hiveReady, readyAll, nextJarMins, flowerPots, boost, jarsPerHour, hiveSVG, beeSVG, MAX_HIVES, HIVE_JARS, HOURS_PER_JAR } from './bees.js?v=202612280518';
import { RECIPES, pieSVG } from './ovens.js?v=202612280518';

// Four rows of four in two raised beds, with a stepping-stone path between them. Back rows sit a
// little smaller and closer together, so the garden has some depth. Each entry is [x%, y%, size, slot].
const ROWS = [[44, 0.86], [62, 0.93], [83, 1], [99.5, 1.06]];
const POS = PATIO_SLOTS.map((i, k) => { const [y, sc] = ROWS[k >> 2]; return [+(50 + [-36, -12, 12, 36][k % 4] * (0.9 + 0.1 * sc)).toFixed(1), y, sc, i]; });
const GH_LIST = [GH_FIRST, GH_FIRST + 1, GH_FIRST + 2, GH_FIRST + 3];
const GLASS_LIST = Array.from({ length: GLASS_POTS }, (_, k) => GLASS_FIRST + k);
const viewSlots = (v) => (v === 'gh' ? GH_LIST : v === 'glass' ? GLASS_LIST : PATIO_SLOTS);
const spotName = (i) => (isGh(i) ? `G${i - GH_FIRST + 1}` : isGlass(i) ? `B${i - GLASS_FIRST + 1}` : spotOf(i) + 1);
// Inside the Glass greenhouse: four pots on the potting bench (slots 8 to 11).
const GH_POS = [[18, 90], [39, 90], [61, 90], [82, 90]];
// Inside the Botanical glasshouse: six pots, three on the high shelf and three on the bench (slots 20 to 25).
const GLASS_POS = [[25, 60], [50, 60], [75, 60], [25, 92], [50, 92], [75, 92]];
let view = 'garden'; // 'garden', 'gh' (Glass greenhouse) or 'glass' (Botanical glasshouse)
export function setGardenView(v) { view = v; sel = v === 'gh' ? GH_FIRST : v === 'glass' ? GLASS_FIRST : 0; repotOpen = false; }
let sel = 0; let repotOpen = false; let tab = null; let fertOpen = false;
let seedCat = 'can'; let seedPicked = false; // which filter chip is on in the seeds list, and whether you picked it
let plantAll = false; // seeds go into every empty pot you can see, instead of just one
let offAsk = null; // a seed waiting on the first-time out-of-season note
// Grow time for a seed card: 45m, 2h, 2h 12m or 1d 4h.
const growTime = (secs) => { const m = Math.round(secs / 60); if (m < 60) return `${Math.max(1, m)}m`; const h = Math.floor(m / 60); if (h >= 24) { const dd = Math.floor(h / 24); return `${dd}d${h % 24 ? ` ${h % 24}h` : ''}`; } return `${h}h${m % 60 ? ` ${m % 60}m` : ''}`; };
const short = (secs) => secs < 3600 ? `${Math.max(1, Math.round(secs / 60))}m` : `${Math.floor(secs / 3600)}h ${Math.round((secs % 3600) / 60)}m`;
let lastSig = '';

function fenceSVG() {
  let pickets = '';
  for (let x = 2; x < 400; x += 22) pickets += `<path d="M${x} 100 V18 L${x + 7} 6 L${x + 14} 18 V100Z" fill="#fff" stroke="#6b4a3f" stroke-width="2.4" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 400 100" preserveAspectRatio="none">${pickets}<rect x="0" y="34" width="400" height="9" fill="#fff" stroke="#6b4a3f" stroke-width="2"/><rect x="0" y="72" width="400" height="9" fill="#fff" stroke="#6b4a3f" stroke-width="2"/></svg>`;
}

// A string of little flags along the fence, in the shop's pinks, butter yellow and mint.
function buntingSVG() {
  const cols = ['#ff9fbd', '#ffe08a', '#a8e0c4', '#bfdcff'];
  let flags = '';
  for (let i = 0; i < 14; i++) { const x = 6 + i * 28.6; const y = 8 + 10 * Math.sin((i + 0.5) / 14 * Math.PI); flags += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} h18 l-9 ${16}z" fill="${cols[i % 4]}" stroke="#6b4a3f" stroke-width="1.6" stroke-linejoin="round"/>`; }
  return `<svg viewBox="0 0 400 40" preserveAspectRatio="none"><path d="M0 6 Q200 28 400 6" fill="none" stroke="#6b4a3f" stroke-width="1.8"/>${flags}</svg>`;
}

// Show the chance for the selected plant, so upgrades and neighbours are easy to see.
function mutLine(s, i) {
  const m = mutationChance(s, i);
  const slot = s.patio.slots[i]; const col = colourChance(s, i);
  const recipe = COLOURS.find((c) => c.base === (slot && slot.seed));
  const cl = col ? `<br>🎨 Rare colour chance: <b>${Math.round(col.chance * 100)}%</b> (${bookSeen(s, col.id) ? esc(COLOURS.find((c) => c.id === col.id).name) : 'a colour you have not found yet'}!)`
    : recipe ? `<br>🎨 Grow it next to ${esc(recipe.hint)} for a chance at a rare colour.` : '';
  return `${ico('star')} Cross-pollination chance: <b>${(m.chance * 100).toFixed(1)}%</b>${m.chance < m.full ? ` (${(m.full * 100).toFixed(1)}% for 8h+ flowers)` : ''} &middot; ${m.neighbours} mixed neighbour${m.neighbours === 1 ? '' : 's'} &middot; Ruby odds ${Math.round(m.ruby * 100)}%${cl}`;
}

export function renderPatio() {
  const w = gardenWeather();
  const rained = rainWater();
  if (rained) toast(`${w.icon} ${w.sea === 'winter' ? 'The melting snow' : 'The rain'} watered ${rained} plant${rained === 1 ? '' : 's'} for you!`, 3200);
  $('#patioWeather').innerHTML = `${w.icon} <b>${w.name}</b>${(G.state.garden.critterUntil || 0) > Date.now() ? ' · 🐝 +1%' : ''}`;
  $('#patioWeather').title = w.what;
  for (const m of settleMutations()) toast(m.colour ? `🎨 A rare colour! A pot bloomed into <b>${esc(SEEDS.find((x) => x.id === m.id).name)}</b>!` : `Sparkle! A pot cross-pollinated into a <b>${m.id === 'ruby' ? 'Ruby Gem Flower' : 'Rainbow Flower'}</b>!`, 4000);
  const p = G.state.patio;
  $('#patio .patio-fence').innerHTML ||= fenceSVG();
  $('#patio .patio-bunting').innerHTML ||= buntingSVG();
  ensureGhSlots(G.state);
  const hasGh = gardenLvl(G.state, 'glass') >= 1;
  const hasGlass = glasshouseBuilt(G.state);
  if ((view === 'gh' && !hasGh) || (view === 'glass' && !hasGlass)) setGardenView('garden');
  $('#patio').classList.toggle('gh-view', view !== 'garden');
  $('#patio').classList.toggle('glass-view', view === 'glass');
  // Buttons for the other places: the garden, the Glass greenhouse and the Botanical glasshouse.
  let tg = $('#patio').querySelector('.gh-toggles');
  if ((hasGh || hasGlass) && !tg) { tg = document.createElement('div'); tg.className = 'gh-toggles'; $('#patio').appendChild(tg);
    tg.onclick = (e) => { const b = e.target.closest('[data-gview]'); if (!b) return; setGardenView(b.dataset.gview); renderPatio(); renderPatioPanel(); }; }
  const readyIn = (v) => viewSlots(v).some((i) => { const x = p.slots[i]; return x && x.seed && growth(x) >= 1 && slotOpen(G.state, i); }) ? ' <i class="gh-ready">!</i>' : '';
  if (tg) tg.innerHTML = [['garden', '🌼', 'Garden', true], ['gh', '🏡', 'Greenhouse', hasGh], ['glass', '🌿', 'Glasshouse', hasGlass]]
    .filter(([v, , , on]) => on && v !== view).map(([v, i, n]) => `<button class="gh-toggle" data-gview="${v}">${i} <b>${n}</b>${v === 'garden' ? '' : readyIn(v)}</button>`).join('');
  let gi = $('#patio').querySelector('.gh-interior');
  if ((hasGh || hasGlass) && !gi) { gi = document.createElement('div'); gi.className = 'gh-interior'; gi.setAttribute('aria-hidden', 'true'); $('#patio').insertBefore(gi, $('#patioSlots')); }
  if (gi && gi.dataset.v !== view) { gi.dataset.v = view; gi.innerHTML = view === 'glass' ? GLASS_INSIDE : GH_INSIDE; }
  renderPatioFx(w);
  let html = '';
  (view === 'gh' ? GH_POS.map(([x, y], k) => [x, y, 0, GH_FIRST + k]) : view === 'glass' ? GLASS_POS.map(([x, y], k) => [x, y, 0, GLASS_FIRST + k]) : POS).forEach(([x, y, sc, i]) => {
    const slot = p.slots[i];
    const g = growth(slot);
    const locked = !slotOpen(G.state, i);
    const ready = slot && slot.seed && g >= 1;
    html += `<button class="pslot ${i === sel ? 'sel' : ''} ${locked ? 'locked' : ''} ${ready ? 'ready' : ''} ${ready && slot.mut ? 'mut mut-' + slot.mut : ''}" data-slot="${i}" style="left:${x}%;top:${y}%${sc ? `;--sc:${sc}` : ''}">
      ${slotSVG(locked ? null : slot, g)}${locked && spotOf(i) === p.unlocked ? `<span class="lockt">${money(SLOT_COSTS[spotOf(i)])}</span>` : ''}${ready ? '<span class="sparkle">!</span>' : ''}${badge(slot, g, locked)}${locked || ready ? '' : choreHTML(slot, i)}${!locked && !ready && tidy(slot) ? '<span class="tidy-star" aria-hidden="true">🌟</span>' : ''}</button>`;
  });
  if (view === 'garden') html += hivesHTML(G.state);
  $('#patioSlots').innerHTML = html;
  lastSig = sig();
}

// ---------- beehives along the garden fence ----------
const HIVE_POS = [[26, 27], [74, 27], [50, 26]];
function hivesHTML(s) {
  if (!beesOpen(s)) return '';
  settleBees(s);
  const b = bs(s);
  if (!b.hives) return `<button class="hive hive-new" data-hive="new" style="left:${HIVE_POS[0][0]}%;top:${HIVE_POS[0][1]}%" aria-label="Build a beehive">${hiveSVG(0)}<span class="hive-tag">🐝 Build a hive</span></button>`;
  return b.fill.map((f, k) => { const n = Math.floor(f); const [x, y] = HIVE_POS[k];
    return `<button class="hive ${n ? 'has' : ''}" data-hive="${k}" style="left:${x}%;top:${y}%" aria-label="Beehive ${k + 1}, ${n} jar${n === 1 ? '' : 's'} of honey ready">${hiveSVG(n ? 1 : 0)}${beeSVG('b1')}${beeSVG('b2')}${n ? `<span class="hive-tag">🍯 ${n}</span>` : ''}</button>`; }).join('');
}
function onHive(k) {
  const s = G.state;
  if (k === 'new' || !(hiveReady(s, +k) > 0)) { tab = 'bees'; renderPatioPanel(); return; }
  const n = collectHive(+k);
  if (n) toast(`🍯 Collected ${n} jar${n === 1 ? '' : 's'} of honey! You have ${bs(s).jars} on the honey shelf for the diner.`, 3200);
}
function beesTab(s) {
  settleBees(s);
  const b = bs(s); const fp = flowerPots(s); const cost = hiveCost(s);
  const dishes = RECIPES.filter((r) => r.honey);
  const perDay = Math.round(jarsPerHour(s) * 24 * 10) / 10;
  let html = `<div class="bee-head">${beeSVG('big')}<p>Bees make honey all day, even while you are away. They work faster with flowers nearby: you have <b>${fp} flower pot${fp === 1 ? '' : 's'}</b> planted, so honey comes <b>${boost(s).toFixed(1)}x</b> as fast.</p></div>`;
  html += `<div class="bee-shelf"><span class="bee-jar">${produceSVG('honey')}</span><div class="grow"><b>Honey shelf: ${b.jars} jar${b.jars === 1 ? '' : 's'}</b><small>Honey goes into these dishes at your diner:</small><span class="bee-dishes">${dishes.map((r) => `<i title="${esc(r.name)}">${pieSVG(r.id)}<small>${esc(r.name)}</small></i>`).join('')}</span></div></div>`;
  if (b.hives) {
    html += `<div class="swatch-head">🐝 Your hives <small>${b.hives}/${MAX_HIVES}</small></div>`;
    html += b.fill.map((f, k) => { const n = Math.floor(f);
      return `<div class="row bee-row"><div class="thumb">${hiveSVG(n ? 1 : 0)}</div><div class="grow"><div class="name">Hive ${k + 1} <small>${n}/${HIVE_JARS} jars</small></div><div class="sub"><span class="bee-bar"><i style="width:${Math.round((f / HIVE_JARS) * 100)}%"></i></span>${f >= HIVE_JARS ? 'Full! Collect it so the bees can keep going.' : `Next jar in ${nextJarMins(s, k)} min`}</div></div><button class="buy" data-collecthive="${k}" ${n ? '' : 'disabled'}>Collect</button></div>`; }).join('');
    html += `<p class="hint">Each hive makes about ${perDay} jars a day right now, and holds up to ${HIVE_JARS}. Plant more flowers to speed them up (up to 2.5x).</p>`;
    if (readyAll(s) > 1 && b.hives > 1) html += '<div class="btns" style="margin-top:0"><button class="pill go" data-collecthive="all">🍯 Collect every hive</button></div>';
  }
  if (b.hives < MAX_HIVES) html += `<div class="row"><div class="grow"><div class="name">🐝 ${b.hives ? 'Another beehive' : 'Your first beehive'}</div><div class="sub">${b.hives ? 'More hives, more honey.' : 'Comes with a jar of honey already inside.'} About one jar every ${HOURS_PER_JAR} hours, faster near flowers.</div></div><button class="buy" data-buyhive="1" data-cost="${cost}" ${s.money < cost ? 'disabled' : ''}>${ico('coin')} ${money(cost)}</button></div>`;
  return html;
}

function badge(slot, g, locked) {
  if (locked || !slot || !slot.pot) return '';
  if (!slot.seed) return '<i class="pbadge plant">🌱 Plant</i>';
  if (g >= 1) return '<i class="pbadge ready">Ready!</i>';
  if (!slot.watered) return '<i class="pbadge water">💧</i>';
  return `<i class="pbadge">${short(timeLeft(slot))}</i>`;
}

function sig() {
  const s = G.state;
  if (beesOpen(s)) settleBees(s);
  return s.patio.slots.map((x) => (x && x.seed ? stageOf(growth(x)) : '-')).join('') + (beesOpen(s) ? `|${bs(s).hives}:${bs(s).fill.map((f) => Math.floor(f)).join(',')}` : '');
}

export function renderPatioPanel() {
  const s = G.state;
  const p = s.patio;
  const all = p.slots.map((x, i) => [x, i]).filter(([x, i]) => x && x.seed && slotOpen(s, i));
  const nReady = all.filter(([x]) => growth(x) >= 1).length;
  const nWater = all.filter(([x]) => !x.watered && growth(x) < 1).length;
  const nTend = all.filter(([x]) => canTend(s, x)).length;
  const nEmpty = emptyPots(s).length; const nFeed = feedCount(s);
  const T = (id, label) => `<button class="pill" data-tab="${id}">${label}</button>`;
  let html = `<div class="g-dock"><button class="pill ${nReady ? 'go' : ''}" data-all="harvest" ${nReady ? '' : 'disabled'}>✂️ Harvest ${nReady || ''}</button><button class="pill" data-all="water" ${nWater ? '' : 'disabled'}>💧 Water ${nWater || ''}</button><button class="pill" data-all="tend" ${nTend ? '' : 'disabled'}>✋ Tend ${nTend || 'all'}</button></div>
    <div class="g-dock two"><button class="pill" data-plantall="1" ${nEmpty ? '' : 'disabled'}>🌱 Plant all ${nEmpty || ''}</button><button class="pill" data-tab="feed" ${nFeed ? '' : 'disabled'}>🧪 Fertilize all ${nFeed || ''}</button></div>
    <div class="g-tabs">${T('seeds', '🌱 Seeds')}${T('ups', '⭐ Upgrades')}${T('more', '🌸 Flowers')}${beesOpen(s) ? T('bees', `🍯 Hives${readyAll(s) ? ` <i class="gh-ready">${readyAll(s)}</i>` : ''}`) : ''}</div>
    <p class="hint g-tip">Tap a pot to plant, feed or change it. Drag a pot onto another to swap them.</p>`;
  const pp = $('#patioPanel');
  // Only touch the DOM when something changed: rebuilding on every sale swallowed taps on phones.
  if (pp._html !== html) { pp.innerHTML = html; pp._html = html; }
  syncSheet(s);
}

// Seeds, Upgrades, Flowers and each pot open in a popup so the garden stays in view.
function sheetHTML(s) {
  const head = { seeds: '🌱 Seeds', ups: '⭐ Garden upgrades', more: '🌸 Flowers', bees: '🍯 Beehives', feed: '🧪 Fertilize all' }[tab];
  const body = tab === 'seeds' && offAsk ? offNote(offAsk) : tab === 'seeds' ? seedsTab(s) + packetRows(s, 'mystery') : tab === 'ups' ? upsTab(s) : tab === 'more' ? moreTab(s) : tab === 'bees' ? beesTab(s) : tab === 'feed' ? feedTab(s) : potCard(s);
  return `${head ? `<h2>${head}</h2>` : ''}${body}<div class="btns"><button class="pill" data-close="1">Close</button></div>`;
}
function syncSheet(s) {
  const g = document.getElementById('gSheet');
  if (!tab) { if (g) closeModal(); return; }
  if (g) { const h = sheetHTML(s); if (g._html !== h) { g.innerHTML = h; g._html = h; fillIcons(g); } return; }
  if (modalOpen()) return;
  const m = openModal(`<div id="gSheet">${sheetHTML(s)}</div>`, { onClose: () => { tab = null; } });
  m.onclick = onPanel;
}

// The card for the pot you tapped: everything you can do to it, in one place.
function potCard(s) {
  const p = s.patio; const slot = p.slots[sel];
  const n = spotName(sel); const k = spotOf(sel);
  if (!slotOpen(s, sel)) {
    return k >= 0 && k === p.unlocked
      ? `<div class="row"><div class="grow"><div class="name">Spot ${n}</div><div class="sub">Clear this spot for one more pot.</div></div>
         <button class="buy pink" data-unlockslot="${k}" data-cost="${SLOT_COSTS[k]}" ${s.money < SLOT_COSTS[k] ? 'disabled' : ''}>Open ${money(SLOT_COSTS[k])}</button></div>`
      : `<p class="hint"><b>Spot ${n}</b> opens after the spots before it.</p>`;
  }
  if (!slot || !slot.pot) return `<div class="swatch-head">Pick a pot for spot ${n}</div>${potGrid(s, 'pot')}`;
  if (!slot.seed) return `<div class="row"><div class="grow"><div class="name">Spot ${n} is ready to plant</div><div class="sub">Pick seeds and they go straight into this pot.</div></div><button class="buy pink" data-tab="seeds">🌱 Seeds</button></div>${repotRow(s, slot)}`;
  const seed = plantInfo(slot.seed);
  const g = growth(slot);
  const crop = cropOf(slot.seed);
  if (g >= 1 && crop) {
    const n2 = crop.yield + gardenLvl(s, 'bumper') + (slot.fertBoost ? 1 : 0) + tidyBonus(slot);
    return `<div class="row"><div class="grow"><div class="name">${esc(crop.name)} are ripe!</div><div class="sub">Pick ${esc(cropWord(crop, n2))} for your market basket, plus ${BLOOM_REWARD.hearts} hearts.</div></div>
      <button class="buy pink" data-harvest="${sel}">Pick ${ico('heart')} ${BLOOM_REWARD.hearts}</button></div>${repotRow(s, slot)}`;
  }
  if (g >= 1 && slot.wilt) {
    return `<div class="row wilt-row"><div class="grow"><div class="name">🍂 The ${esc(seed.name)} wilted</div><div class="sub">Out-of-season flowers sometimes don't make it. Clear the pot to plant again.</div></div>
      <button class="buy" data-harvest="${sel}">Clear pot</button></div>${repotRow(s, slot)}`;
  }
  if (g >= 1) {
    const n2 = 1 + gardenLvl(s, 'bumper') + (slot.fertBoost ? 1 : 0) + tidyBonus(slot);
    const mz = slot.mut && SEEDS.find((x) => x.id === slot.mut);
    return `<div class="row ${mz ? 'mut-row' : ''}"><div class="grow"><div class="name">${mz ? `Cross-pollinated! A ${esc(mz.name)}!` : `${esc(seed.name)} bloomed!`}</div><div class="sub">Harvest ${n2}${mz ? ` (1 ${esc(mz.name)})` : ''}, plus ${BLOOM_REWARD.hearts} hearts.</div></div>
      <button class="buy pink" data-harvest="${sel}">Harvest ${ico('heart')} ${BLOOM_REWARD.hearts}</button></div>${repotRow(s, slot)}`;
  }
  const ferts = FERTILIZERS.filter((f) => !slot[fertKey(f.id)] && (!crop || f.id === 'speed' || f.id === 'boost'));
  const dustOk = (s.garden.packets.dust || 0) > 0 && !slot.fertDust; const dustPk = PACKETS.find((x) => x.id === 'dust');
  return `<div class="g-card"><div class="g-head"><b>${esc(seed.name)} · spot ${n}</b><small id="growLeft">${crop ? 'Ripe' : 'Blooms'} in ${duration(timeLeft(slot))}</small>${slot.offSeason ? '<small class="seed-off">⏳ Out of season</small>' : ''}</div>
    <div class="growbar"><div style="width:${Math.round(g * 100)}%"></div></div>
    <div class="g-acts"><button class="pill" data-water="${sel}" ${slot.watered ? 'disabled' : ''}>💧 ${slot.rainWatered ? 'Rain-watered' : slot.watered ? 'Watered' : 'Water'}</button>
      <button class="pill" data-tend="${sel}" ${canTend(s, slot) ? '' : 'disabled'}>✋ ${canTend(s, slot) ? `Tend +${Math.round(tendBoost(s) * 100)}%` : `Rest ${short((slot.tended + tendCooldownMs(s) - Date.now()) / 1000)}`}</button>
      <button class="pill ${fertOpen ? 'on' : ''}" data-fertopen="1" ${ferts.length ? '' : 'disabled'}>🧪 ${ferts.length ? 'Fertilize' : 'Fed'}</button>
      ${crop ? '' : !slot.fertDust && !s.garden.packets.dust ? `<button class="pill" data-buypk="dust" ${s.money < dustPk.price ? 'disabled' : ''}>🌈 Dust ${money(dustPk.price)}</button>` : `<button class="pill" data-dust="${sel}" ${dustOk ? '' : 'disabled'}>🌈 ${slot.fertDust ? 'Dusted' : `Dust x${s.garden.packets.dust}`}</button>`}
      <button class="pill" data-repotopen="1">🪴 Change pot</button>
      ${crop ? '' : '<button class="pill" data-tab="more">🎨 Colours</button>'}</div>
    ${fertOpen ? `<div class="g-ferts">${ferts.map((f) => { const have = s.garden.supply[f.id] || 0; return `<button class="pill" data-${have ? 'fert' : 'buyfert'}="${f.id}" ${!have && s.money < f.price ? 'disabled' : ''}>${esc(f.name)} ${have ? `x${have}` : money(f.price)}</button>`; }).join('')}</div>` : ''}
    ${repotOpen ? potGrid(s, 'repot', slot.pot) : ''}
    <div class="chore-line ${tidy(slot) ? 'tidy' : ''}">${tidy(slot) ? `🌟 <b>Tidy pot!</b> +1 ${crop ? 'crop' : 'flower'} at harvest.` : slot.chore ? `${CHORES[slot.chore].icon} <b>${CHORES[slot.chore].name}</b> on this pot! Tap it up there.` : `🧹 Garden chores: <b>${slot.chores || 0} of ${CHORES_FOR_BONUS}</b> done. Bugs, weeds and petals pop up while you're here. Do ${CHORES_FOR_BONUS} for +1 at harvest.`}</div>
    ${crop ? `<div class="mut-line">🧺 Gives ${esc(cropWord(crop, (crop.yield + gardenLvl(s, 'bumper') + (slot.fertBoost ? 1 : 0) + tidyBonus(slot)) * harvestMult(sel)))}${isHouse(sel) ? ' (5 times the harvest under glass)' : ''} for the Farmers Market, worth ${money(marketPrice(s, crop.id))} each there today.</div>` : `<div class="mut-line">${mutLine(s, sel)}</div>`}</div>`;
}
const potGrid = (s, key, skip) => `<div class="cat-grid g-grid">${POTS.filter((pt) => (!pt.book || s.garden.book.all) && pt.id !== skip).map((pt) => `<button class="cat" data-${key}="${pt.id}" data-cost="${pt.price}" ${s.money < pt.price ? 'disabled' : ''}>${potPreviewSVG(pt.id)}${pt.set === 'katrina' ? '<i class="kat-tag">Katrina</i>' : ''}${esc(pt.name)}<br><b>${money(pt.price)}</b></button>`).join('')}</div>`;
const repotRow = (s, slot) => `<div class="row"><div class="grow"><div class="name">🪴 ${esc((POTS.find((x) => x.id === slot.pot) || {}).name || 'Pot')}</div><div class="sub">Swap the pot any time. Your plant stays put.</div></div><button class="buy" data-repotopen="1">${repotOpen ? 'Close' : 'Change pot'}</button></div>${repotOpen ? potGrid(s, 'repot', slot.pot) : ''}`;

// Seeds go into the pot you tapped, or the first empty pot.
function plantTarget(s) {
  const ok = (i) => slotOpen(s, i) && s.patio.slots[i] && s.patio.slots[i].pot && !s.patio.slots[i].seed;
  if (ok(sel)) return sel;
  for (const i of viewSlots(zoneOf(sel))) if (ok(i)) return i;
  return -1;
}
// Every empty pot in the place you are looking at (garden, Greenhouse or Glasshouse).
const emptyPots = (s) => viewSlots(view).filter((i) => { const x = s.patio.slots[i]; return slotOpen(s, i) && x && x.pot && !x.seed; });
// How many pots a seed can fill right now: saved seeds first, then as many as you can pay for.
function plantPlan(s, free, cost) {
  const pots = emptyPots(s).length;
  const n = Math.min(pots, free + (cost > 0 ? Math.floor(s.money / cost) : pots));
  return { n, pots, total: Math.max(0, n - free) * cost };
}
function plantEverywhere(id) {
  const s = G.state; const pots = emptyPots(s);
  const n = pots.filter((i) => plantSeed(i, id)).length;
  if (!n) return;
  tab = null;
  const left = pots.length - n; const off = offSeason(SEEDS.find((x) => x.id === id));
  toast(`🌱 Planted ${esc(plantInfo(id).name)} in ${n} pot${n === 1 ? '' : 's'}!${left ? ` ${left} still empty: not enough coins for more.` : ''}${off ? ' Out of season, so they may take a little longer.' : ''}`, left || off ? 4000 : undefined);
}

// Growing plants you can see that have not had this fertilizer yet. Crops only take Grow-fast and Bloom-boost.
const feedPots = (s, id) => viewSlots(view).filter((i) => { const x = s.patio.slots[i];
  return slotOpen(s, i) && x && x.seed && growth(x) < 1 && !x[fertKey(id)] && (!cropOf(x.seed) || id === 'speed' || id === 'boost'); });
const feedCount = (s) => new Set(FERTILIZERS.flatMap((f) => feedPots(s, f.id))).size;
// Uses your supply first, then buys the rest, as far as your coins go.
function feedPlan(s, f) {
  const pots = feedPots(s, f.id).length; const have = s.garden.supply[f.id] || 0;
  const n = Math.min(pots, have + Math.floor(s.money / f.price));
  return { n, pots, have, total: Math.max(0, n - have) * f.price };
}
function feedTab(s) {
  const rows = FERTILIZERS.map((f) => { const { n, pots, have, total } = feedPlan(s, f);
    const sub = !pots ? 'Nothing here needs it right now.' : n && n < pots ? `Enough for ${n} of ${pots} plants.` : `For ${pots} plant${pots === 1 ? '' : 's'}.`;
    return `<div class="row"><div class="grow"><div class="name">${esc(f.name)} <small>x${have}</small></div><div class="sub">${esc(f.what)}. ${sub}</div></div><button class="buy pink" data-feedall="${f.id}" ${n ? '' : 'disabled'}>${!pots ? 'Done' : `Feed ${n || pots}<br>${n && !total ? 'Free' : money(total || f.price * pots)}`}</button></div>`; }).join('');
  return `<p class="hint">Pick a fertilizer for every growing plant here. Your saved ones are used first, and the price covers the rest.</p>${rows}`;
}
function feedEverywhere(id) {
  const s = G.state; const f = FERTILIZERS.find((x) => x.id === id); const pots = feedPots(s, id);
  const n = pots.filter((i) => ((s.garden.supply[id] || 0) > 0 || buyFert(id)) && fertilize(i, id)).length;
  if (!n) return;
  if (!feedCount(s)) tab = null;
  toast(`🧪 ${esc(f.name)} on ${n} plant${n === 1 ? '' : 's'}!${n < pots.length ? ` Not enough coins for the other ${pots.length - n}.` : ''}`);
}

// One seed row: a small picture, the name and tag, what it sells for, then price and time on the right.
// The whole row is one big button, so a tap anywhere plants it.
function seedCard({ id, tag, name, open, free, cost, secs, sell, note, lock, disabled, plan, cls = '' }) {
  return `<button class="seed-row ${cls} ${open ? '' : 'seed-locked'}" data-seed="${id}" ${open ? `data-cost="${free ? 0 : cost}"` : ''} ${disabled ? 'disabled' : ''}><span class="sr-art">${seedPreviewSVG(id)}</span><span class="sr-mid"><span class="sr-name">${esc(name)}</span><span class="sr-tags">${tag}${note || ''}</span>${open
    ? (sell ? `<small class="sells-for">${sell}</small>` : '')
    : `<small class="seed-lock">${lock}</small>`}</span>${open ? `<span class="sr-side"><b class="seed-chip ${free && !(plan && plan.total) ? 'free' : ''}">${plan ? `${plan.n || plan.pots} for ${plan.n && !plan.total ? 'free' : money(plan.total || cost * plan.pots)}` : free ? `Free x${free}` : money(cost)}</b><span class="seed-chip time">⏱ ${growTime(secs)}</span></span>` : '<span class="sr-side sr-lock">🔒</span>'}</button>`;
}
const OFF_CHIP = '<small class="seed-off">⏳ Out of season</small>';
function offNote(id) {
  const sd = SEEDS.find((x) => x.id === id); const S = SEASONS[sd.season];
  return `<div class="off-note"><div class="off-art">${seedPreviewSVG(id)}</div><h3>${S.icon} ${esc(sd.name)} are out of season</h3>
    <p>${esc(sd.name)} are ${S.name.toLowerCase()} flowers. Planted out of season, they take <b>10% longer</b> to grow, and now and then one <b>wilts</b> instead of blooming (about 1 in 20).</p>
    <p class="small">In ${S.name.toLowerCase()} (from ${S.from}) they grow as normal and sell for +20%.</p>
    <div class="btns"><button class="pill go" data-offok="${id}">🌱 Plant anyway</button><button class="pill" data-offno="1">Not now</button></div></div>`;
}
// The seeds list: filter chips on top (Can plant, Veggies, Fruit, Flowers, Seasonal, All), then one row per seed.
const SEED_CATS = [['can', '✅ Can plant'], ['veg', '🥕 Veggies'], ['fruit', '🍓 Fruit'], ['flower', '🌸 Flowers'], ['season', '🍂 Seasonal'], ['all', 'All']];
function seedEntries(s, t, gs) {
  const out = [];
  if (marketOpen(s)) {
    for (const c of CROPS) {
      const unl = cropUnlocked(s, c); const sea = cropSeasonOK(s, c); const ok = unl && sea; const free = s.garden.seeds[c.id] > 0 ? s.garden.seeds[c.id] : 0; const S = c.season && SEASONS[c.season]; const cost = E.seedCost(s, c);
      const groups = [c.kind === 'fruit' ? 'fruit' : 'veg']; if (S) groups.push('season');
      out.push({ groups, ok, can: t >= 0 && ok && (free || s.money >= cost), card: { id: c.id, cls: 'crop-seed', tag: `<i class="rar-tag" style="background:${S ? RARITY.seasonal : c.kind === 'fruit' ? '#ffb3c4' : '#b8e68f'}">${S ? `${S.icon} ${S.name.toLowerCase()}` : c.kind === 'fruit' ? 'fruit' : 'veggie'}</i>`, name: c.name, open: ok, free, cost, secs: c.hours * 3600 * gs,
        sell: `${c.yield * harvestMult(t)} × ${money(marketPrice(s, c.id))} at market`, note: S && c.season !== seasonNow() ? '<small class="seed-gh">🏡 Greenhouse</small>' : '',
        lock: unl ? `${esc(cropSeasonText(c))}${free ? ` &middot; x${free} saved` : ''}` : `Unlock: ${esc(cropLockText(s, c))}`, disabled: t < 0 || !ok || (s.money < cost && !free) } });
    }
  }
  for (const sd of SEEDS.filter((x) => !x.mutant && !x.season)) {
    const open = seedUnlocked(s, sd); const free = s.garden.seeds[sd.id] > 0 ? s.garden.seeds[sd.id] : 0; const cost = E.seedCost(s, sd);
    out.push({ groups: ['flower'], ok: open, can: t >= 0 && open && (free || s.money >= cost), card: { id: sd.id, tag: rarTag(sd) + (sd.set === 'katrina' ? '<i class="kat-tag">Katrina</i>' : ''), name: sd.name, open, free, cost, secs: sd.hours * 3600 * gs, sell: `Sells for ${money(E.flowerValue(s, sd))}`, lock: `Unlock: ${esc(unlockText(s, sd))}`, disabled: t < 0 || !open || (s.money < cost && !free) } });
  }
  const sea = seasonNow(); const order = ['spring', 'summer', 'fall', 'winter'];
  for (const sd of SEEDS.filter((x) => x.season && !x.mutant).sort((a, b) => (a.season === sea ? -1 : 0) - (b.season === sea ? -1 : 0) || order.indexOf(a.season) - order.indexOf(b.season))) {
    const open = seasonOK(s, sd); const free = s.garden.seeds[sd.id] > 0 ? s.garden.seeds[sd.id] : 0; const S = SEASONS[sd.season]; const off = offSeason(sd); const cost = E.seedCost(s, sd);
    out.push({ groups: ['flower', 'season'], ok: open, can: t >= 0 && open && (free || s.money >= cost), card: { id: sd.id, cls: off ? 'off-season' : 'in-season', tag: `<i class="rar-tag" style="background:${RARITY.seasonal}">${S.icon} ${S.name.toLowerCase()}</i>`, name: sd.name, open, free, cost, secs: sd.hours * 3600 * gs * (off ? OFF_SLOW : 1),
      sell: `Sells for ${money(E.flowerValue(s, sd))}`, note: off ? OFF_CHIP : '<small class="seed-in">✨ In season</small>', lock: `Back in ${S.name.toLowerCase()} (from ${S.from})${free ? ` &middot; x${free} saved` : ''}`, disabled: t < 0 || !open || (s.money < cost && !free) } });
  }
  return out;
}
function seedsTab(s) {
  const t = plantTarget(s);
  const gs = 1 - 0.08 * gardenLvl(s, 'sunny');
  const pots = emptyPots(s).length; const multi = plantAll && pots > 1;
  const toggle = pots > 1 ? `<div class="g-acts seed-mode"><button class="pill ${multi ? '' : 'on'}" data-plantmode="one" aria-pressed="${!multi}">🪴 One pot</button><button class="pill ${multi ? 'on' : ''}" data-plantmode="all" aria-pressed="${multi}">🌱 All ${pots} empty pots</button></div>` : '';
  const head = toggle + (multi ? `<p class="hint">Tap a seed to plant it in <b>all ${pots} empty pots</b>. Prices are for the lot.${isHouse(t) ? ` Under glass, every harvest is <b>${HOUSE_MULT} times</b> bigger.` : ''}</p>` : t < 0 ? '<p class="hint">Every pot is busy. Harvest a bloom or buy a pot to plant more.</p>' : `<p class="hint">Tap a seed to plant it in <b>spot ${spotName(t)}</b>.${isHouse(t) ? ` Under glass, every harvest is <b>${HOUSE_MULT} times</b> bigger.` : ''}</p>`);
  const all = seedEntries(s, t, gs);
  if (multi) for (const e of all) if (e.ok) e.card.plan = plantPlan(s, e.card.free, e.card.cost);
  const pick = (k) => (k === 'all' ? all : k === 'can' ? all.filter((e) => e.can) : all.filter((e) => e.groups.includes(k)));
  if (!SEED_CATS.some(([k]) => k === seedCat)) seedCat = 'can';
  // Until you pick a chip yourself, an empty Can plant list shows everything instead.
  const cat = seedCat === 'can' && !seedPicked && !pick('can').length ? 'all' : seedCat;
  const chips = `<div class="seed-cats">${SEED_CATS.filter(([k]) => k === 'all' || k === 'can' || pick(k).length).map(([k, label]) => `<button class="pill ${cat === k ? 'on' : ''}" data-scat="${k}">${label} <small>${pick(k).length}</small></button>`).join('')}</div>`;
  const list = pick(cat);
  // Ready-to-plant seeds first, locked ones last, so the ones you can tap sit at the top.
  const rows = [...list.filter((e) => e.ok), ...list.filter((e) => !e.ok)].map((e) => seedCard(e.card)).join('');
  const marketHint = marketOpen(s) || !['veg', 'fruit'].includes(cat) ? '' : '<p class="hint">Open the Farmers Market in town (after the Woolly Nook) to grow fruit and veggies.</p>';
  return head + chips + marketHint + (rows ? `<div class="seed-list">${rows}</div>` : `<p class="hint">${cat === 'can' ? 'Nothing you can plant right now.' : 'No seeds here yet.'}</p>`);
}
function upsTab(s) { return `<div class="gup-list">${gupRows(s).join('')}</div><p class="hint">Cross-pollination base: ${(mutationChance({ ...s, patio: { slots: [] } }, 0).full * 100).toFixed(1)}% before neighbours and fertilizers. Sunny patio speeds up new plantings. Lucky clover level 1 unlocks Starlily seeds.</p>`; }
function moreTab(s) {
  const total = Object.values(s.garden.inv).reduce((a, b) => a + b, 0);
  return `<div class="g-acts"><button class="pill" data-inv="1">${ico('flower')} Inventory (${total})</button><button class="pill" data-colours="1">🎨 Rare colours</button></div>${seasonLine(s)}
    ${sel < s.patio.slots.length && s.patio.slots[sel] && s.patio.slots[sel].seed ? `<div class="mut-line">${mutLine(s, sel)}</div>` : ''}`;
}

// Called every second while the patio is open: redraw only when a plant changes stage.
export function tickPatio() {
  critterTick();
  choreTick();
  if (sig() !== lastSig) { renderPatio(); renderPatioPanel(); return; }
  const slot = G.state.patio.slots[sel];
  const el = document.getElementById('growLeft');
  if (el && slot && slot.seed) {
    el.textContent = `${cropOf(slot.seed) ? 'Ripe' : 'Blooms'} in ${duration(timeLeft(slot))}`;
    const bar = document.querySelector('#patioPanel .growbar > div');
    if (bar) bar.style.width = Math.round(growth(slot) * 100) + '%';
  }
}

export function readyBlooms() {
  return G.state.patio.slots.filter((s) => s && s.seed && growth(s) >= 1).length;
}

const rarTag = (sd) => `<i class="rar-tag" style="background:${RARITY[sd.rarity]}">${sd.rarity}</i>`;

// Seed packet rows: buy, then open (mystery) or sprinkle on a growing plant (dust).
function packetRows(s, id, slot) {
  const p = PACKETS.find((x) => x.id === id); const have = s.garden.packets[id] || 0;
  const use = id === 'mystery' ? `<button class="buy pink" data-openpk="1" ${have ? '' : 'disabled'}>Open</button>` : `<button class="buy ${slot.fertDust ? '' : 'pink'}" data-dust="${sel}" ${!have || slot.fertDust ? 'disabled' : ''}>${slot.fertDust ? 'Added' : 'Sprinkle'}</button>`;
  return `<div class="row pk-row"><div class="grow"><div class="name">🎁 ${esc(p.name)} <small>x${have}</small></div><div class="sub">${esc(p.what)}</div></div>
    <button class="buy" data-buypk="${id}" data-cost="${p.price}" ${s.money < p.price ? 'disabled' : ''}>+1 ${money(p.price)}</button>${use}</div>`;
}

// Garden chores: while the garden is open, a growing pot asks for a hand every minute or so.
let choreIn = 15 + Math.random() * 15;
function choreTick() {
  choreIn -= 1;
  if (choreIn > 0) return;
  choreIn = 45 + Math.random() * 45;
  if (addChore(viewSlots(view)) >= 0) renderPatio();
}
const CHORE_TOAST = { bug: 'The bug hopped! One more tap.', weed: 'Tug! Keep pulling.', petals: 'Caught one! Catch the rest.' };
function onChore(i) {
  const r = choreTap(i);
  if (!r) return;
  if (!r.done) { if (r.kind !== 'petals' || r.hits === 1) toast(CHORE_TOAST[r.kind], 1400); return; }
  const slot = G.state.patio.slots[i];
  const crop = slot && slot.seed && cropOf(slot.seed);
  toast(r.tidy ? `🌟 ${CHORES[r.kind].done}! Tidy pot: +1 ${crop ? 'extra crop' : 'extra flower'} at harvest. +${CHORE_HEARTS} ${ico('heart')}`
    : `${CHORES[r.kind].done}! +${CHORE_HEARTS} ${ico('heart')} and a little growth. ${slot && (slot.chores || 0) < CHORES_FOR_BONUS ? `${CHORES_FOR_BONUS - slot.chores} more chore for a tidy pot.` : ''}`, 2600);
}

// Garden critters: while the patio is open, a bee or butterfly drops by now and then.
let critterIn = 60 + Math.random() * 90;
function critterTick() {
  if (document.querySelector('#patio .critter')) return;
  critterIn -= 1;
  if (critterIn > 0) return;
  const sunny = weatherToday() === 'sunny';
  critterIn = (180 + Math.random() * 180) / (1 + 0.2 * gardenLvl(G.state, 'border')) / (sunny ? 2 : 1);
  critterArrives();
  const b = document.createElement('button');
  const bee = Math.random() < (sunny ? 0.8 : 0.5);
  b.className = 'critter ' + (bee ? 'bee' : 'fly');
  b.setAttribute('aria-label', bee ? 'A bee! Tap it' : 'A butterfly! Tap it');
  b.textContent = bee ? '🐝' : '🦋';
  b.style.top = (35 + Math.random() * 35) + '%';
  b.onclick = (e) => { e.stopPropagation(); const c = critterTap(); toast(`${bee ? 'Bzz' : 'Flutter'}! +${money(c)} and +2 ${ico('heart')}. Cross-pollination +1% for 10 minutes.`); b.remove(); renderPatioPanel(); };
  $('#patio').appendChild(b);
  setTimeout(() => b.remove(), 20000);
  renderPatio(); renderPatioPanel();
}

function doHarvest(i) {
  const r = harvest(i);
  if (!r) return;
  if (r.book && r.book.length) setTimeout(() => r.book.forEach((t, k) => setTimeout(() => toast(`📖 ${t}`, 4500), k * 4600)), 2700);
  const nm = (id) => esc(plantInfo(id).name);
  if (r.wilted) { toast(`🍂 Your ${nm(r.id)} wilted. Out-of-season flowers sometimes don't make it. The pot is ready for new seeds.`, 4500); return; }
  if (r.crop) { const c = cropOf(r.id); toast(`🧺 Picked ${esc(cropWord(c, r.n))}${r.sun ? ' (+1 from the sunshine!)' : ''}! They are in your basket for the Farmers Market.`); return; }
  if (r.mut) { toast(`Harvested a <b>${nm(r.mut)}</b>!${r.n > 1 ? ` Plus ${r.n - 1} ${nm(r.id)}.` : ''}`); return; }
  toast(`Harvested! +${r.n} ${nm(r.id)}${r.sun ? ' (+1 from the sunshine!)' : ''}${r.bonus ? ` Lucky! A bonus <b>${nm(r.bonus)}</b> too!` : ''}`);
}

// The Flower Inventory: a count for every flower type. Exported so the shop can open it too.
export function openFlowerInventory(onClose) {
  const inv = G.state.garden.inv;
  const cells = SEEDS.map((sd) => { const c = inv[sd.id] || 0; const seen = c > 0 || seedUnlocked(G.state, sd);
    return `<div class="cat inv-cell ${c ? '' : 'inv-empty'}">${seen ? flowerSVG(sd.id) : '<b class="inv-q">?</b>'}${rarTag(sd)}${seen ? esc(sd.name) : 'Undiscovered'}<br><b class="inv-n">x${c}</b><small>Worth ${money(E.flowerValue(s, sd))} each</small></div>`; }).join('');
  openModal(`<h2>Flower Inventory</h2><p class="hint" style="text-align:center">Every flower you harvest is kept here. Harvested flowers also add 1% to sales (up to 8%).</p>
    <div class="cat-grid inv-grid">${cells}</div><div class="btns"><button class="pill" id="invClose">Close</button></div>`, { onClose });
  $('#modal').classList.add('wide');
  $('#invClose').onclick = closeModal;
}

function gupRows(s) {
  return [`<div class="row"><div class="grow"><div class="name">More plots</div><div class="sub">${s.patio.unlocked} of ${SLOT_COSTS.length} pot spots open</div></div>
    ${s.patio.unlocked >= SLOT_COSTS.length ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-plot="1" ${s.money < SLOT_COSTS[s.patio.unlocked] ? 'disabled' : ''}>${money(SLOT_COSTS[s.patio.unlocked])}</button>`}</div>`]
    .concat(GARDEN_UPS.map((u) => { const l = gardenLvl(s, u.id); const c = upCost(u, l);
      return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>Lv ${l}/${u.max}</small></div><div class="sub">${l ? esc(u.what(l)) : 'Not yet'}${l < u.max ? ` &rarr; ${esc(u.what(l + 1))}` : ''}</div></div>
        ${l >= u.max ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-gup="${u.id}" ${s.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }));
}

// One tap for the whole garden (the pots you can see).
function allAction(kind) {
  const s = G.state;
  let n = 0; let wilted = 0; const got = {};
  for (const i of viewSlots(view)) {
    const sl = s.patio.slots[i]; if (!sl || !sl.seed || !slotOpen(s, i)) continue;
    if (kind === 'harvest') { const r = harvest(i); if (r && r.wilted) wilted += 1; else if (r) { n += 1; got[r.mut || r.id] = (got[r.mut || r.id] || 0) + r.n; } }
    else if (kind === 'water' ? waterPlant(i) : tend(i)) n += 1;
  }
  const wl = wilted ? ` ${wilted} out-of-season flower${wilted === 1 ? '' : 's'} wilted, so ${wilted === 1 ? 'that pot is' : 'those pots are'} empty again.` : '';
  if (!n) { if (wilted) toast(`🍂${wl}`, 4500); return; }
  if (kind === 'harvest') toast(`✂️ Harvested ${n} pot${n === 1 ? '' : 's'}: ${Object.entries(got).map(([id, c]) => `${c} ${esc(cropOf(id) ? cropWord(cropOf(id), c).replace(/^\d+ /, '') : plantInfo(id).name)}`).join(', ')}!${wl}`, wilted ? 4500 : undefined);
  else toast(kind === 'water' ? `💧 Watered ${n} plant${n === 1 ? '' : 's'}!` : `✋ Tended ${n} plant${n === 1 ? '' : 's'}! +${Math.round(tendBoost(s) * 100)}% growth each.`);
}

// Drag a pot onto another pot to swap their spots (both plants and pots move).
let drag = null; let dragged = false;
function bindDrag() {
  const box = $('#patioSlots');
  box.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-slot]'); if (!b) return;
    const i = +b.dataset.slot; const sl = G.state.patio.slots[i];
    if (!sl || !sl.pot || !slotOpen(G.state, i)) return;
    drag = { i, el: b, x: e.clientX, y: e.clientY, on: false }; dragged = false;
  });
  box.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x; const dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 10) return;
    drag.on = true; drag.el.classList.add('dragging'); drag.el.style.translate = `${dx}px ${dy}px`;
    box.querySelectorAll('.drop').forEach((x) => x.classList.remove('drop'));
    const t = document.elementFromPoint(e.clientX, e.clientY); const tb = t && t.closest('[data-slot]');
    if (tb && tb !== drag.el) tb.classList.add('drop');
  });
  const end = (e) => {
    if (!drag) return; const d0 = drag; drag = null;
    d0.el.classList.remove('dragging'); d0.el.style.translate = '';
    box.querySelectorAll('.drop').forEach((x) => x.classList.remove('drop'));
    if (!d0.on) return;
    dragged = true; setTimeout(() => { dragged = false; }, 60);
    d0.el.style.visibility = 'hidden';
    const t = document.elementFromPoint(e.clientX, e.clientY); d0.el.style.visibility = '';
    const tb = t && t.closest('[data-slot]');
    if (tb && swapSlots(d0.i, +tb.dataset.slot)) { sel = +tb.dataset.slot; toast('🔀 Swapped! Neighbours can cross-pollinate when they bloom.'); }
    renderPatio(); renderPatioPanel();
  };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
}

export function bindPatio() {
  bindDrag();
  $('#patioWeather').addEventListener('click', () => { const w = gardenWeather(); toast(`${w.icon} <b>${w.name} today:</b> ${esc(w.what)}.`, 4500); });
  $('#patioSlots').addEventListener('click', (e) => {
    const hv = e.target.closest('[data-hive]');
    if (hv) { onHive(hv.dataset.hive); renderPatio(); renderPatioPanel(); return; }
    const b = e.target.closest('[data-slot]');
    if (!b || dragged) return;
    const ch = e.target.closest('[data-chore]');
    if (ch) { sel = +ch.dataset.chore; onChore(sel); renderPatio(); renderPatioPanel(); return; }
    sel = +b.dataset.slot; tab = 'pot'; fertOpen = false; repotOpen = false;
    const slot = G.state.patio.slots[sel];
    if (slot && slot.seed && growth(slot) >= 1) doHarvest(sel);
    else if (canTend(G.state, slot) && tend(sel)) { const k = sel; setTimeout(() => { const el = document.querySelector(`[data-slot="${k}"]`); if (el) el.classList.add('tended'); }, 0); toast(`💧 Tended! +${Math.round(tendBoost(G.state) * 100)}% growth.`, 1600); }
    renderPatio(); renderPatioPanel();
  });
  $('#patioPanel').addEventListener('click', onPanel);
}

function onPanel(e) {
    if (e.currentTarget.id === 'modal' && !e.target.closest('#gSheet')) return;
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.close) { closeModal(); return; }
    if (d.scat) { seedCat = d.scat; seedPicked = true; renderPatioPanel(); const l = document.querySelector('#gSheet .seed-cats'); if (l) l.scrollIntoView({ block: 'nearest' }); return; }
    if (d.plantall) { plantAll = true; tab = 'seeds'; offAsk = null; renderPatioPanel(); return; }
    if (d.plantmode) { plantAll = d.plantmode === 'all'; renderPatioPanel(); return; }
    if (d.feedall) { feedEverywhere(d.feedall); renderPatio(); renderPatioPanel(); return; }
    if (d.tab) { tab = d.tab; plantAll = false; offAsk = null; renderPatioPanel(); $('#modal').scrollTop = 0; return; }
    if (d.all) { allAction(d.all); renderPatio(); renderPatioPanel(); return; }
    if (d.fertopen) { fertOpen = !fertOpen; repotOpen = false; renderPatioPanel(); return; }
    if (d.plot || d.gup) { if (d.plot ? unlockSlot(G.state.patio.unlocked) : buyGardenUp(d.gup)) toast('Upgraded!'); renderPatio(); renderPatioPanel(); return; }
    if (d.buyhive) { if (buyHive()) toast(bs(G.state).hives === 1 ? '🐝 Your first beehive is up by the fence, with a jar of honey already inside! Tap it to collect.' : '🐝 Another beehive is buzzing by the fence!', 3600); renderPatio(); renderPatioPanel(); return; }
    if (d.collecthive) { const n = collectHive(d.collecthive === 'all' ? null : +d.collecthive); if (n) toast(`🍯 Collected ${n} jar${n === 1 ? '' : 's'} of honey!`); renderPatio(); renderPatioPanel(); return; }
    if (d.inv || d.colours) { tab = null; d.inv ? openFlowerInventory() : openColours(); return; }
    if (d.unlockslot) unlockSlot(+d.unlockslot);
    else if (d.pot) buyPot(sel, d.pot);
    else if (d.repotopen) { repotOpen = !repotOpen; fertOpen = false; changed('patio'); }
    else if (d.repot) { if (repot(sel, d.repot)) repotOpen = false; }
    else if (d.seed && offSeason(SEEDS.find((x) => x.id === d.seed)) && !G.state.garden.offNote) { offAsk = d.seed; renderPatioPanel(); $('#modal').scrollTop = 0; return; }
    else if (d.offno) { offAsk = null; }
    else if (d.seed || d.offok) {
      const id = d.seed || d.offok; if (d.offok) { G.state.garden.offNote = 1; offAsk = null; }
      const t = plantTarget(G.state);
      if (plantAll && emptyPots(G.state).length > 1) plantEverywhere(id);
      else if (t >= 0 && plantSeed(t, id)) { sel = t; tab = 'pot'; toast(offSeason(SEEDS.find((x) => x.id === id)) ? 'Planted out of season. It may take a little longer.' : 'Planted! Check back later to see it grow.'); }
    }
    else if (d.water) waterPlant(+d.water);
    else if (d.buyfert) { if (buyFert(d.buyfert) && fertilize(sel, d.buyfert)) { fertOpen = false; toast(`Bought and used ${FERTILIZERS.find((x) => x.id === d.buyfert).name}!`); } }
    else if (d.tend) tend(+d.tend);
    else if (d.buypk) buyPacket(d.buypk);
    else if (d.dust) { if (dustPlant(+d.dust)) toast('Sprinkled! Cross-pollination +3% for this plant.'); }
    else if (d.openpk) { const sd = openMystery(); if (sd) toast(`The packet held <b>${esc(sd.name)}</b> seeds! Plant them for free.`); }
    else if (d.fert) { if (fertilize(sel, d.fert)) { fertOpen = false; toast(`Fertilized with ${FERTILIZERS.find((x) => x.id === d.fert).name}!`); } }
    else if (d.harvest) doHarvest(+d.harvest);
    renderPatio(); renderPatioPanel();
}

// ---------- seasons, weather and the greenhouse in the garden ----------
function seasonLine(s) {
  const sea = seasonNow(); const S = SEASONS[sea]; const nx = SEASONS[nextSeason(sea)];
  const now = SEEDS.filter((x) => x.season === sea && !x.mutant).map((x) => esc(x.name)).join(' and ');
  return `<div class="season-line sea-${sea}"><span class="season-ico">${S.icon}</span><div><b>${S.name} seeds are in:</b> ${now}. In season they sell for +20%.<br><small>${nx.icon} ${nx.name} seeds arrive in ${nx.from}.${gardenLvl(s, 'glass') ? ' Your Glass greenhouse grows every season all year.' : ' A Glass greenhouse (Garden upgrades) grows them all year.'}</small></div></div>`;
}

const GREENHOUSE = `<svg viewBox="0 0 120 90"><path d="M6 88 V40 L60 8 L114 40 V88Z" fill="rgba(220,245,255,.6)" stroke="#6b4a3f" stroke-width="3" stroke-linejoin="round"/>
  <path d="M6 40 H114 M33 24 V88 M60 8 V88 M87 24 V88 M6 64 H114" stroke="#fff" stroke-width="3"/><path d="M6 40 H114 M60 8 V88" stroke="#6b4a3f" stroke-width="1.4" opacity=".5"/>
  <path d="M46 88 V60 H74 V88" fill="rgba(190,235,250,.7)" stroke="#6b4a3f" stroke-width="2.4"/><circle cx="69" cy="75" r="1.8" fill="#6b4a3f"/>
  <path d="M14 86 q4 -14 8 0 M22 86 q3 -10 6 0 M92 86 q4 -14 8 0 M100 86 q3 -10 6 0" stroke="#6cbf5c" stroke-width="2.4" fill="#8fd16f"/><circle cx="18" cy="74" r="3" fill="#ff8fb1"/><circle cx="96" cy="74" r="3" fill="#e8384f"/><circle cx="104" cy="78" r="2.4" fill="#ffd36e"/>
  <path d="M16 46 L26 42 M90 44 L102 48" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/></svg>`;

// Inside the Botanical glasshouse: tall arched panes, palms and ferns, and a high wooden shelf for the back row of pots.
const GLASS_INSIDE = `<svg viewBox="0 0 400 200" preserveAspectRatio="none"><rect width="400" height="200" fill="#e6f7ef"/>
  ${[0, 80, 160, 240, 320].map((x) => `<path d="M${x + 6} 200 V40 Q${x + 40} 0 ${x + 74} 40 V200" fill="#d4f0ff" stroke="#fff" stroke-width="5"/><path d="M${x + 6} 200 V40 Q${x + 40} 0 ${x + 74} 40 V200" fill="none" stroke="#7fb3a0" stroke-width="1.6"/><path d="M${x + 40} 12 V200 M${x + 6} 96 H${x + 74}" stroke="#fff" stroke-width="3"/><circle cx="${x + 40}" cy="40" r="10" fill="none" stroke="#fff" stroke-width="3"/>`).join('')}
  <path d="M20 30 L44 54 M180 22 L200 42 M330 30 L352 52" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  ${[[30, 1], [370, -1]].map(([x, d]) => `<path d="M${x} 168 V120" stroke="#8a5a3a" stroke-width="5"/>${[-60, -25, 15, 50].map((a) => `<path d="M${x} 120 q${d * 22} ${a / 3 - 14} ${d * 40} ${a / 2}" stroke="#4f9a5c" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}`).join('')}
  ${[120, 280].map((x) => `<path d="M${x} 0 V30" stroke="#6b4a3f" stroke-width="2"/><path d="M${x - 14} 30 H${x + 14} L${x + 10} 48 H${x - 10}Z" fill="#e08a5a" stroke="#6b4a3f" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - 10} 44 q-6 22 -2 36 M${x} 48 q0 20 2 32 M${x + 10} 44 q6 20 2 30" stroke="#6cbf5c" stroke-width="3" fill="none"/>`).join('')}
  <rect x="40" y="168" width="320" height="10" rx="2" fill="#c98a5a" stroke="#6b4a3f" stroke-width="2.4"/><path d="M70 178 L60 200 M330 178 L340 200" stroke="#6b4a3f" stroke-width="4"/></svg>`;

// Inside the greenhouse: glass panes, a shelf of seedlings and hanging pots.
const GH_INSIDE = `<svg viewBox="0 0 400 200" preserveAspectRatio="none"><g stroke="#fff" stroke-width="5" opacity=".95"><path d="M100 0 V200 M200 0 V200 M300 0 V200 M0 70 H400"/></g><g stroke="#9fc7da" stroke-width="1.5" opacity=".7"><path d="M100 0 V200 M200 0 V200 M300 0 V200 M0 70 H400"/></g>
  <path d="M30 20 L60 46 M120 14 L140 32 M240 22 L262 42 M330 12 L356 36" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  ${[60, 200, 340].map((x) => `<path d="M${x} 0 V36" stroke="#6b4a3f" stroke-width="2"/><path d="M${x - 16} 36 H${x + 16} L${x + 12} 58 H${x - 12}Z" fill="#e08a5a" stroke="#6b4a3f" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x - 12} 50 q-6 20 -2 34 M${x - 4} 56 q-2 18 2 30 M${x + 8} 52 q8 16 4 32" stroke="#6cbf5c" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${x - 14}" cy="84" r="4" fill="#8fd16f" stroke="#6b4a3f" stroke-width="1.4"/><circle cx="${x + 12}" cy="84" r="4" fill="#8fd16f" stroke="#6b4a3f" stroke-width="1.4"/>`).join('')}
  <rect x="0" y="150" width="400" height="12" fill="#c98a5a" stroke="#6b4a3f" stroke-width="2.4"/>
  ${[30, 90, 150, 250, 310, 370].map((x, i) => `<path d="M${x - 11} 136 H${x + 11} L${x + 8} 150 H${x - 8}Z" fill="${i % 2 ? '#f0a070' : '#fff'}" stroke="#6b4a3f" stroke-width="2"/><path d="M${x} 136 V124 M${x} 128 q-7 -6 -10 -2 q4 5 10 2 M${x} 126 q7 -6 10 -2 q-4 5 -10 2" stroke="#6cbf5c" stroke-width="2" fill="#8fd16f"/>`).join('')}</svg>`;

function renderPatioFx(w) {
  const el = $('#patio'); el.classList.remove('wx-sunny', 'wx-rainy', 'wx-breezy', 'sea-spring', 'sea-summer', 'sea-fall', 'sea-winter');
  el.classList.add('wx-' + w.id, 'sea-' + w.sea);
  let fx = el.querySelector('.patio-fx');
  if (!fx) { fx = document.createElement('div'); fx.className = 'patio-fx'; fx.setAttribute('aria-hidden', 'true'); el.insertBefore(fx, $('#patioSlots')); }
  const key = w.id + w.sea + gardenLvl(G.state, 'glass');
  if (fx.dataset.key === key) return;
  fx.dataset.key = key;
  let h = gardenLvl(G.state, 'glass') ? `<div class="patio-greenhouse">${GREENHOUSE}</div>` : '';
  if (w.id === 'rainy' && w.sea === 'winter') h += `<div class="patio-snow">${Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 53) % 100}%;animation-delay:${((i * 0.7) % 6).toFixed(1)}s;animation-duration:${5 + (i % 4)}s"></i>`).join('')}</div>`;
  else if (w.id === 'rainy') h += `<div class="patio-rain">${Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${((i * 0.13) % 1).toFixed(2)}s"></i>`).join('')}</div>`;
  if (w.id === 'sunny') h += `<div class="patio-bees">${[[18, 52, 0], [58, 46, 1.6], [80, 58, 3.1]].map(([x, y, d]) => `<i style="left:${x}%;top:${y}%;animation-delay:${d}s">🐝</i>`).join('')}</div>`;
  if (w.id === 'breezy') h += `<div class="patio-wind">${Array.from({ length: 6 }, (_, i) => `<i style="top:${12 + ((i * 41) % 70)}%;animation-delay:${(i * 0.9) % 5}s">${{ fall: '🍂', spring: '🌸', summer: '🍃', winter: '❄️' }[w.sea]}</i>`).join('')}</div>`;
  if (w.sea === 'winter') h += '<div class="patio-frost"></div>';
  fx.innerHTML = h;
}

// The rare colour book: which pairs make which colours.
function openColours() {
  const s = G.state;
  const found = COLOURS.filter((c) => bookSeen(s, c.id)).length;
  const nm = (id) => esc(SEEDS.find((x) => x.id === id).name);
  const cells = COLOURS.map((c) => { const got = bookSeen(s, c.id); const S = c.season && SEASONS[c.season];
    return `<div class="cat inv-cell ${got ? '' : 'inv-empty'}">${got ? flowerSVG(c.id) : '<b class="inv-q">?</b>'}${S ? `<i class="rar-tag" style="background:${RARITY.seasonal}">${S.icon} ${S.name.toLowerCase()}</i>` : ''}${got ? esc(c.name) : 'Undiscovered'}<br><small>${got ? `${nm(c.base)} + ${nm(c.partner)}` : `${nm(c.base)} next to ${esc(c.hint)}`}</small><small>Worth ${money(E.flowerValue(s, c))}</small></div>`; }).join('');
  openModal(`<h2>🎨 Rare colours</h2><p class="hint" style="text-align:center">${found} of ${COLOURS.length} found. When a flower finishes growing with the right partner in the next pot (left, right, above or below), it may bloom in a rare colour. Sunny days, bees, Pollinator mix and the Bee hive all help.</p>
    <div class="cat-grid inv-grid">${cells}</div><div class="btns"><button class="pill" id="colClose">Close</button></div>`);
  $('#modal').classList.add('wide');
  $('#colClose').onclick = closeModal;
}

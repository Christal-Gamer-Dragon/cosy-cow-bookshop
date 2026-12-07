// The back patio: eight pot spots on the grass. Buy a pot, plant a seed, water it, and harvest the
// blooms into the Flower Inventory.
import { G, changed, unlockSlot, buyPot, repot, plantSeed, waterPlant, harvest, fertilize, buyGardenUp, buyFert, settleMutations, tend, buyPacket, openMystery, dustPlant, critterArrives, critterTap } from './game.js?v=202612070136';
import { POTS, SEEDS, SLOT_COSTS, BLOOM_REWARD, growth, stageOf, timeLeft, FERTILIZERS, slotSVG, potPreviewSVG, seedPreviewSVG, flowerSVG, seedUnlocked, RARITY, GARDEN_UPS, upCost, gardenLvl, fertKey, mutationChance, WEATHER, weatherToday, canTend, tendCooldownMs, tendBoost, PACKETS } from './garden.js?v=202612070136';
import { $, esc, money, ico, duration, toast, openModal, closeModal } from './ui.js?v=202612070136';

const POS = [[12, 63], [37, 63], [62, 63], [87, 63], [12, 97], [37, 97], [62, 97], [87, 97]];
let sel = 0; let repotOpen = false;
let lastSig = '';

function fenceSVG() {
  let pickets = '';
  for (let x = 2; x < 400; x += 22) pickets += `<path d="M${x} 100 V18 L${x + 7} 6 L${x + 14} 18 V100Z" fill="#fff" stroke="#6b4a3f" stroke-width="2.4" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 400 100" preserveAspectRatio="none">${pickets}<rect x="0" y="34" width="400" height="9" fill="#fff" stroke="#6b4a3f" stroke-width="2"/><rect x="0" y="72" width="400" height="9" fill="#fff" stroke="#6b4a3f" stroke-width="2"/></svg>`;
}

// Show the chance for the selected plant, so upgrades and neighbours are easy to see.
function mutLine(s, i) {
  const m = mutationChance(s, i);
  return `${ico('star')} Cross-pollination chance: <b>${(m.chance * 100).toFixed(1)}%</b>${m.chance < m.full ? ` (${(m.full * 100).toFixed(1)}% for 8h+ flowers)` : ''} &middot; ${m.neighbours} mixed neighbour${m.neighbours === 1 ? '' : 's'} &middot; Ruby odds ${Math.round(m.ruby * 100)}%`;
}

export function renderPatio() {
  const w = WEATHER[weatherToday()];
  $('#patioWeather').innerHTML = `${w.icon} <b>${w.name}</b>${(G.state.garden.critterUntil || 0) > Date.now() ? ' · 🐝 +1%' : ''}`;
  $('#patioWeather').title = w.what;
  for (const m of settleMutations()) toast(`Sparkle! A pot cross-pollinated into a <b>${m.id === 'ruby' ? 'Ruby Gem Flower' : 'Rainbow Flower'}</b>!`, 4000);
  const p = G.state.patio;
  $('#patio .patio-fence').innerHTML ||= fenceSVG();
  let html = '';
  POS.forEach(([x, y], i) => {
    const slot = p.slots[i];
    const g = growth(slot);
    const locked = i >= p.unlocked;
    const ready = slot && slot.seed && g >= 1;
    html += `<button class="pslot ${i === sel ? 'sel' : ''} ${locked ? 'locked' : ''} ${ready ? 'ready' : ''} ${ready && slot.mut ? 'mut mut-' + slot.mut : ''}" data-slot="${i}" style="left:${x}%;top:${y}%">
      ${slotSVG(locked ? null : slot, g)}${locked ? `<span class="lockt">${i === p.unlocked ? money(SLOT_COSTS[i]) : 'Locked'}</span>` : ''}${ready ? '<span class="sparkle">!</span>' : ''}</button>`;
  });
  $('#patioSlots').innerHTML = html;
  lastSig = sig();
}

function sig() {
  return G.state.patio.slots.map((s) => (s && s.seed ? stageOf(growth(s)) : '-')).join('');
}

export function renderPatioPanel() {
  const s = G.state;
  const p = s.patio;
  const slot = p.slots[sel];
  const n = sel + 1;
  const total = Object.values(s.garden.inv).reduce((a, b) => a + b, 0);
  let html = `<div class="btns garden-btns"><button class="pill" data-inv="1">${ico('flower')} Flower Inventory (${total})</button><button class="pill" data-gups="1">${ico('star')} Garden upgrades</button></div>
    <p class="hint">Tap a spot on the patio. Flowers grow in real time, even when the game is closed. Tap a bloom to harvest it into your Flower Inventory.</p>`;
  if (sel >= p.unlocked) {
    html += sel === p.unlocked
      ? `<div class="row"><div class="grow"><div class="name">Spot ${n}</div><div class="sub">Clear this spot for more pots.</div></div>
         <button class="buy pink" data-unlockslot="${sel}" data-cost="${SLOT_COSTS[sel]}" ${s.money < SLOT_COSTS[sel] ? 'disabled' : ''}>Open ${money(SLOT_COSTS[sel])}</button></div>`
      : `<p class="hint"><b>Spot ${n}</b> opens after the spots before it.</p>`;
  } else if (!slot || !slot.pot) {
    html += `<div class="swatch-head">Pick a pot for spot ${n}</div><div class="cat-grid">${POTS.filter((pt) => !pt.book || s.garden.book.all).map((pt) => `<button class="cat" data-pot="${pt.id}" data-cost="${pt.price}" ${s.money < pt.price ? 'disabled' : ''}>${potPreviewSVG(pt.id)}${pt.set === 'katrina' ? '<i class="kat-tag">Katrina</i>' : ''}${esc(pt.name)}<br><b>${money(pt.price)}</b></button>`).join('')}</div>`;
  } else if (!slot.seed) {
    html += packetRows(s, 'mystery');
    const gs = 1 - 0.08 * gardenLvl(s, 'sunny');
    html += `<div class="swatch-head">Plant something in spot ${n}</div><div class="cat-grid">${SEEDS.filter((sd) => !sd.mutant).map((sd) => { const open = seedUnlocked(s, sd); return `<button class="cat ${open ? '' : 'seed-locked'}" data-seed="${sd.id}" ${open ? `data-cost="${sd.price}"` : ''} ${!open || (s.money < sd.price && !(s.garden.seeds[sd.id] > 0)) ? 'disabled' : ''}>${seedPreviewSVG(sd.id)}${rarTag(sd)}${sd.set === 'katrina' ? '<i class="kat-tag">Katrina</i>' : ''}${esc(sd.name)}<br>${open ? `<b>${s.garden.seeds[sd.id] > 0 ? `Free x${s.garden.seeds[sd.id]}` : money(sd.price)}</b> &middot; ${duration(sd.hours * 3600 * gs)}` : `<small>Unlock: ${esc(sd.unlock.text)}</small>`}</button>`; }).join('')}</div>`;
  } else {
    const seed = SEEDS.find((x) => x.id === slot.seed);
    const g = growth(slot);
    if (g < 1) {
      html += `<div class="row"><div class="grow"><div class="name">${esc(seed.name)}</div>
        <div class="growbar"><div style="width:${Math.round(g * 100)}%"></div></div>
        <div class="sub" id="growLeft">Blooms in ${duration(timeLeft(slot))}</div></div>
        <button class="buy" data-water="${sel}" ${slot.watered ? 'disabled' : ''}>${slot.watered ? 'Watered' : 'Water'}</button></div>
        <p class="hint">Watering once makes it grow 25% faster.</p>
        <div class="row"><div class="grow"><div class="name">💧 Tend</div><div class="sub">Tap the plant on the patio for +${Math.round(tendBoost(s) * 100)}% growth. ${canTend(s, slot) ? '<b>Ready!</b>' : `Rested again in ${duration((slot.tended + tendCooldownMs(s) - Date.now()) / 1000)}`}</div></div>
          <button class="buy pink" data-tend="${sel}" ${canTend(s, slot) ? '' : 'disabled'}>Tend</button></div>
        <div class="mut-line">${mutLine(s, sel)}</div>${packetRows(s, 'dust', slot)}
        <div class="swatch-head">Fertilizers <small>(one of each per plant)</small></div>
        ${FERTILIZERS.map((f) => { const on = slot[fertKey(f.id)]; const have = s.garden.supply[f.id] || 0; return `<div class="row"><div class="grow"><div class="name">${esc(f.name)} <small>x${have}</small></div><div class="sub">${esc(f.what)}</div></div>
          <button class="buy" data-buyfert="${f.id}" data-cost="${f.price}" ${s.money < f.price ? 'disabled' : ''}>+1 ${money(f.price)}</button>
          <button class="buy ${on ? '' : 'pink'}" data-fert="${f.id}" ${on || !have ? 'disabled' : ''}>${on ? 'Added' : 'Use'}</button></div>`; }).join('')}`;
    } else {
      const n2 = 1 + gardenLvl(s, 'bumper') + (slot.fertBoost ? 1 : 0);
      const mz = slot.mut && SEEDS.find((x) => x.id === slot.mut);
      html += `<div class="row ${mz ? 'mut-row' : ''}"><div class="grow"><div class="name">${mz ? `Cross-pollinated! A ${esc(mz.name)}!` : `${esc(seed.name)} bloomed!`}</div><div class="sub">Harvest ${n2}${mz ? ` (1 ${esc(mz.name)})` : ''} into your Flower Inventory, plus ${BLOOM_REWARD.hearts} hearts.</div></div>
        <button class="buy pink" data-harvest="${sel}">Harvest ${ico('heart')} ${BLOOM_REWARD.hearts}</button></div>`;
    }
    html += `<div class="row"><div class="grow"><div class="name">🪴 Pot</div><div class="sub">${esc((POTS.find((x) => x.id === slot.pot) || {}).name || '')}. Swap it any time, your plant stays put.</div></div><button class="buy" data-repotopen="1">${repotOpen ? 'Close' : 'Change pot'}</button></div>`;
    if (repotOpen) html += `<div class="cat-grid">${POTS.filter((pt) => (!pt.book || s.garden.book.all) && pt.id !== slot.pot).map((pt) => `<button class="cat" data-repot="${pt.id}" data-cost="${pt.price}" ${s.money < pt.price ? 'disabled' : ''}>${potPreviewSVG(pt.id)}${esc(pt.name)}<br><b>${money(pt.price)}</b></button>`).join('')}</div>`;
  }
  $('#patioPanel').innerHTML = html;
}

// Called every second while the patio is open: redraw only when a plant changes stage.
export function tickPatio() {
  critterTick();
  if (sig() !== lastSig) { renderPatio(); renderPatioPanel(); return; }
  const slot = G.state.patio.slots[sel];
  const el = document.getElementById('growLeft');
  if (el && slot && slot.seed) {
    el.textContent = `Blooms in ${duration(timeLeft(slot))}`;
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

// Garden critters: while the patio is open, a bee or butterfly drops by now and then.
let critterIn = 60 + Math.random() * 90;
function critterTick() {
  if (document.querySelector('#patio .critter')) return;
  critterIn -= 1;
  if (critterIn > 0) return;
  critterIn = (180 + Math.random() * 180) / (1 + 0.2 * gardenLvl(G.state, 'border'));
  critterArrives();
  const b = document.createElement('button');
  const bee = Math.random() < 0.5;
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
  const nm = (id) => esc(SEEDS.find((x) => x.id === id).name);
  if (r.mut) { toast(`Harvested a <b>${nm(r.mut)}</b>!${r.n > 1 ? ` Plus ${r.n - 1} ${nm(r.id)}.` : ''}`); return; }
  toast(`Harvested! +${r.n} ${nm(r.id)}${r.sun ? ' (+1 from the sunshine!)' : ''}${r.bonus ? ` Lucky! A bonus <b>${nm(r.bonus)}</b> too!` : ''}`);
}

// The Flower Inventory: a count for every flower type. Exported so the shop can open it too.
export function openFlowerInventory(onClose) {
  const inv = G.state.garden.inv;
  const cells = SEEDS.map((sd) => { const c = inv[sd.id] || 0; const seen = c > 0 || seedUnlocked(G.state, sd);
    return `<div class="cat inv-cell ${c ? '' : 'inv-empty'}">${seen ? flowerSVG(sd.id) : '<b class="inv-q">?</b>'}${rarTag(sd)}${seen ? esc(sd.name) : 'Undiscovered'}<br><b class="inv-n">x${c}</b><small>Worth ${money(sd.value)} each</small></div>`; }).join('');
  openModal(`<h2>Flower Inventory</h2><p class="hint" style="text-align:center">Every flower you harvest is kept here. Harvested flowers also add 1% to sales (up to 8%).</p>
    <div class="cat-grid inv-grid">${cells}</div><div class="btns"><button class="pill" id="invClose">Close</button></div>`, { onClose });
  $('#modal').classList.add('wide');
  $('#invClose').onclick = closeModal;
}

function openGardenUps() {
  const s = G.state;
  const rows = [`<div class="row"><div class="grow"><div class="name">More plots</div><div class="sub">${s.patio.unlocked} of ${SLOT_COSTS.length} pot spots open</div></div>
    ${s.patio.unlocked >= SLOT_COSTS.length ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-plot="1" ${s.money < SLOT_COSTS[s.patio.unlocked] ? 'disabled' : ''}>${money(SLOT_COSTS[s.patio.unlocked])}</button>`}</div>`]
    .concat(GARDEN_UPS.map((u) => { const l = gardenLvl(s, u.id); const c = upCost(u, l);
      return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>Lv ${l}/${u.max}</small></div><div class="sub">${l ? esc(u.what(l)) : 'Not yet'}${l < u.max ? ` &rarr; ${esc(u.what(l + 1))}` : ''}</div></div>
        ${l >= u.max ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-gup="${u.id}" ${s.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }));
  openModal(`<h2>Garden upgrades</h2><div class="gup-list">${rows.join('')}</div><p class="hint">Cross-pollination base: ${(mutationChance({ ...s, patio: { slots: [] } }, 0).full * 100).toFixed(1)}% before neighbours and fertilizers. Sunny patio speeds up new plantings. Lucky clover level 1 unlocks Starlily seeds.</p><div class="btns"><button class="pill" id="gupClose">Close</button></div>`);
  $('#gupClose').onclick = closeModal;
  $('#modal .gup-list').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.plot ? unlockSlot(s.patio.unlocked) : buyGardenUp(b.dataset.gup)) { toast('Upgraded!'); openGardenUps(); renderPatio(); renderPatioPanel(); }
  };
}

export function bindPatio() {
  $('#patioWeather').addEventListener('click', () => { const w = WEATHER[weatherToday()]; toast(`${w.icon} <b>${w.name} today:</b> ${esc(w.what)}.`, 4000); });
  $('#patioSlots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-slot]');
    if (!b) return;
    sel = +b.dataset.slot;
    const slot = G.state.patio.slots[sel];
    if (slot && slot.seed && growth(slot) >= 1) doHarvest(sel);
    else if (canTend(G.state, slot) && tend(sel)) { const k = sel; setTimeout(() => { const el = document.querySelector(`[data-slot="${k}"]`); if (el) el.classList.add('tended'); }, 0); toast(`💧 Tended! +${Math.round(tendBoost(G.state) * 100)}% growth.`, 1600); }
    renderPatio(); renderPatioPanel();
  });
  $('#patioPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.inv) { openFlowerInventory(); return; }
    if (d.gups) { openGardenUps(); return; }
    if (d.unlockslot) unlockSlot(+d.unlockslot);
    else if (d.pot) buyPot(sel, d.pot);
    else if (d.repotopen) { repotOpen = !repotOpen; changed('patio'); }
    else if (d.repot) { if (repot(sel, d.repot)) repotOpen = false; }
    else if (d.seed) { if (plantSeed(sel, d.seed)) toast('Planted! Check back later to see it grow.'); }
    else if (d.water) waterPlant(+d.water);
    else if (d.buyfert) buyFert(d.buyfert);
    else if (d.tend) tend(+d.tend);
    else if (d.buypk) buyPacket(d.buypk);
    else if (d.dust) { if (dustPlant(+d.dust)) toast('Sprinkled! Cross-pollination +3% for this plant.'); }
    else if (d.openpk) { const sd = openMystery(); if (sd) toast(`The packet held <b>${esc(sd.name)}</b> seeds! Plant them for free.`); }
    else if (d.fert) { if (fertilize(sel, d.fert)) toast(`Fertilized with ${FERTILIZERS.find((x) => x.id === d.fert).name}!`); }
    else if (d.harvest) doHarvest(+d.harvest);
    renderPatio(); renderPatioPanel();
  });
}

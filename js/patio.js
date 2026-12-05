// The back patio: eight pot spots on the grass. Buy a pot, plant a seed, water it once, and watch it bloom.
import { G, unlockSlot, buyPot, plantSeed, waterPlant, collectBloom, digUp, sellFlowers, fertilize } from './game.js?v=202612052315';
import { POTS, SEEDS, SLOT_COSTS, BLOOM_REWARD, growth, stageOf, timeLeft, sellPrice, SELL_MULT, FERTILIZERS, slotSVG, potPreviewSVG, seedPreviewSVG } from './garden.js?v=202612052315';
import { $, esc, money, ico, duration, toast } from './ui.js?v=202612052315';

const POS = [[12, 63], [37, 63], [62, 63], [87, 63], [12, 97], [37, 97], [62, 97], [87, 97]];
let sel = 0;
let lastSig = '';

function fenceSVG() {
  let pickets = '';
  for (let x = 2; x < 400; x += 22) pickets += `<path d="M${x} 100 V18 L${x + 7} 6 L${x + 14} 18 V100Z" fill="#fff" stroke="#6b4a3f" stroke-width="2.4" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 400 100" preserveAspectRatio="none">${pickets}<rect x="0" y="34" width="400" height="9" fill="#fff" stroke="#6b4a3f" stroke-width="2"/><rect x="0" y="72" width="400" height="9" fill="#fff" stroke="#6b4a3f" stroke-width="2"/></svg>`;
}

export function renderPatio() {
  const p = G.state.patio;
  $('#patio .patio-fence').innerHTML ||= fenceSVG();
  let html = '';
  POS.forEach(([x, y], i) => {
    const slot = p.slots[i];
    const g = growth(slot);
    const locked = i >= p.unlocked;
    const ready = slot && slot.seed && g >= 1 && !slot.rewarded;
    html += `<button class="pslot ${i === sel ? 'sel' : ''} ${locked ? 'locked' : ''} ${ready ? 'ready' : ''}" data-slot="${i}" style="left:${x}%;top:${y}%">
      ${slotSVG(locked ? null : slot, g)}${locked ? `<span class="lockt">${i === p.unlocked ? money(SLOT_COSTS[i]) : 'Locked'}</span>` : ''}${ready ? '<span class="sparkle">!</span>' : ''}</button>`;
  });
  $('#patioSlots').innerHTML = html;
  lastSig = sig();
}

function sig() {
  return G.state.patio.slots.map((s) => (s && s.seed ? stageOf(growth(s)) + (s.rewarded ? 'r' : '') : '-')).join('');
}

export function renderPatioPanel() {
  const s = G.state;
  const p = s.patio;
  const slot = p.slots[sel];
  const n = sel + 1;
  let html = `<p class="hint">Tap a spot on the patio. Flowers grow in real time, even when the game is closed. Grown flowers sell for 3x the seed price, or stay as decor and add 1% to sales.</p>`;
  if (sel >= p.unlocked) {
    html += sel === p.unlocked
      ? `<div class="row"><div class="grow"><div class="name">Spot ${n}</div><div class="sub">Clear this spot for more pots.</div></div>
         <button class="buy pink" data-unlockslot="${sel}" data-cost="${SLOT_COSTS[sel]}" ${s.money < SLOT_COSTS[sel] ? 'disabled' : ''}>Open ${money(SLOT_COSTS[sel])}</button></div>`
      : `<p class="hint"><b>Spot ${n}</b> opens after the spots before it.</p>`;
  } else if (!slot || !slot.pot) {
    html += `<div class="swatch-head">Pick a pot for spot ${n}</div><div class="cat-grid">${POTS.map((pt) => `<button class="cat" data-pot="${pt.id}" data-cost="${pt.price}" ${s.money < pt.price ? 'disabled' : ''}>${potPreviewSVG(pt.id)}${pt.set === 'katrina' ? '<i class="kat-tag">Katrina</i>' : ''}${esc(pt.name)}<br><b>${money(pt.price)}</b></button>`).join('')}</div>`;
  } else if (!slot.seed) {
    html += `<div class="swatch-head">Plant something in spot ${n}</div><div class="cat-grid">${SEEDS.map((sd) => `<button class="cat" data-seed="${sd.id}" data-cost="${sd.price}" ${s.money < sd.price ? 'disabled' : ''}>${seedPreviewSVG(sd.id)}${sd.set === 'katrina' ? '<i class="kat-tag">Katrina</i>' : ''}${esc(sd.name)}<br><b>${money(sd.price)}</b> &middot; ${sd.hours}h</button>`).join('')}</div>`;
  } else {
    const seed = SEEDS.find((x) => x.id === slot.seed);
    const g = growth(slot);
    if (g < 1) {
      html += `<div class="row"><div class="grow"><div class="name">${esc(seed.name)}</div>
        <div class="growbar"><div style="width:${Math.round(g * 100)}%"></div></div>
        <div class="sub" id="growLeft">Blooms in ${duration(timeLeft(slot))}</div></div>
        <button class="buy" data-water="${sel}" ${slot.watered ? 'disabled' : ''}>${slot.watered ? 'Watered' : 'Water'}</button></div>
        <p class="hint">Watering once makes it grow 25% faster.</p>
        ${FERTILIZERS.map((f) => { const on = slot[f.id === 'speed' ? 'fertSpeed' : 'fertBoost']; return `<div class="row"><div class="grow"><div class="name">${esc(f.name)}</div><div class="sub">${esc(f.what)}${f.id === 'boost' ? `: ${money(sellPrice(slot.seed, true))} instead of ${money(sellPrice(slot.seed))}` : ''}</div></div>
          <button class="buy ${on ? '' : 'pink'}" data-fert="${f.id}" data-cost="${f.price}" ${on || s.money < f.price ? 'disabled' : ''}>${on ? 'Added' : money(f.price)}</button></div>`; }).join('')}`;
    } else if (!slot.rewarded) {
      html += `<div class="row"><div class="grow"><div class="name">${esc(seed.name)} bloomed!</div><div class="sub">Collect ${BLOOM_REWARD.hearts} hearts and review points.</div></div>
        <button class="buy pink" data-bloom="${sel}">Collect ${ico('heart')} ${BLOOM_REWARD.hearts}</button></div>`;
    } else {
      html += `<div class="row"><div class="grow"><div class="name">${esc(seed.name)}</div><div class="sub">In full bloom! Sell it for ${slot.fertBoost ? SELL_MULT * 2 : SELL_MULT}x what you paid, or keep it as decor (+1% sales).</div></div>
        <button class="buy pink" data-sell="${sel}">Sell ${money(sellPrice(slot.seed, slot.fertBoost))}</button></div>
        <div class="row"><div class="grow"><div class="sub">Rather plant something new? Clearing the pot gives no money back.</div></div><button class="buy" data-dig="${sel}">Plant again</button></div>`;
    }
  }
  $('#patioPanel').innerHTML = html;
}

// Called every second while the patio is open: redraw only when a plant changes stage.
export function tickPatio() {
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
  return G.state.patio.slots.filter((s) => s && s.seed && !s.rewarded && growth(s) >= 1).length;
}

export function bindPatio() {
  $('#patioSlots').addEventListener('click', (e) => {
    const b = e.target.closest('[data-slot]');
    if (!b) return;
    sel = +b.dataset.slot;
    const slot = G.state.patio.slots[sel];
    if (slot && slot.seed && !slot.rewarded && growth(slot) >= 1) collectBloom(sel);
    renderPatio(); renderPatioPanel();
  });
  $('#patioPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (d.unlockslot) unlockSlot(+d.unlockslot);
    else if (d.pot) buyPot(sel, d.pot);
    else if (d.seed) { if (plantSeed(sel, d.seed)) toast('Planted! Check back later to see it grow.'); }
    else if (d.water) waterPlant(+d.water);
    else if (d.fert) { if (fertilize(sel, d.fert)) toast(d.fert === 'speed' ? 'Fertilized! It will grow twice as fast now.' : 'Fertilized! This one will sell for double.'); }
    else if (d.bloom) collectBloom(+d.bloom);
    else if (d.dig) digUp(+d.dig);
    else if (d.sell) { const got = sellFlowers(+d.sell); if (got) toast(`Sold for ${money(got)}! The pot is ready to plant again.`); }
    renderPatio(); renderPatioPanel();
  });
}

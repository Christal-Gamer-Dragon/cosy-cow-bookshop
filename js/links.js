// Little links between the places in town:
// - one of your pets comes down to keep you company in the bookshop (a different one each day),
// - flowers from the patio or a bouquet from the Flower Shop go in the vase on the bookshop counter.
import { G, save, changed, dayKey, E } from './game.js?v=202612111544';
import { $, esc, money, ico, openModal, closeModal, toast } from './ui.js?v=202612111544';
import { play } from './audio.js?v=202612111544';
import { petSVG } from './pets.js?v=202612111544';
import { myPets } from './petlife.js?v=202612111544';
import { SEEDS, flowerSVG } from './garden.js?v=202612111544';
import { bouquetSVG } from './flowershop.js?v=202612111544';

const OUT = '#6b4a3f';
export const PET_PATS = 10;      // shop-pet pats a day that give hearts
const VASE_BQ = { bonus: 0.10, hours: 24 };
const VASE_STEM = { bonus: 0.05, hours: 12 };
const links = () => G.state.links || (G.state.links = { vase: null, vases: 0, petDay: '', petPats: 0 });

// ---------- shop pet ----------
export function shopPet() {
  const list = myPets().filter((x) => x.p);
  if (!list.length) return null;
  const d = dayKey();
  let h = 0; for (const ch of d) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return list[h % list.length];
}

function patShopPet(el) {
  const x = shopPet(); if (!x) return;
  const l = links();
  if (l.petDay !== dayKey()) { l.petDay = dayKey(); l.petPats = 0; }
  l.petPats += 1;
  el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
  if (l.petPats <= PET_PATS) {
    G.state.hearts += 1; play('pat');
    const f = document.createElement('div'); f.className = 'floater heart'; f.innerHTML = `+1 ${ico('heart')}`;
    f.style.left = el.style.left || '62%'; f.style.bottom = '22%';
    $('#floaters').appendChild(f); setTimeout(() => f.remove(), 1200);
    if (l.petPats === 1) toast(`<b>${esc(x.st.name || x.p.name)}</b> came down to keep you company today. Pets in the shop make every sale <b>${Math.round(E.SHOP_PET_BONUS * 100)}%</b> cosier!`, 3600);
    save(); changed('hearts');
  } else if (l.petPats === PET_PATS + 1) toast(`${esc(x.st.name || x.p.name)} is having a lovely nap now. Come back tomorrow for more pats!`);
}

// ---------- counter vase ----------
const vaseSVG = (inner = '') => `<svg viewBox="0 0 60 80" aria-hidden="true">${inner ? `<g transform="translate(2 -6) scale(.93)">${inner}</g>` : ''}
  <path d="M20 46 H40 Q42 52 46 58 Q50 76 30 76 Q10 76 14 58 Q18 52 20 46Z" fill="#cfe9f7" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M17 60 Q30 66 43 60" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M19 46 H41" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const inner = (svg) => svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');

export function renderLinks() {
  const s = G.state; const scene = $('#scene'); if (!scene) return;
  // Vase: lives in the counter's own box (#counterTop) so it always stands on the counter top.
  let v = $('#shopVase');
  if (!v) { v = document.createElement('button'); v.id = 'shopVase'; v.className = 'shop-vase'; v.onclick = openVase; ($('#counterTop') || scene).appendChild(v); }
  const vase = s.links && s.links.vase; const fresh = E.vaseFresh(s);
  const key = fresh ? `f:${vase.parts.join('+')}` : 'empty';
  if (v.dataset.key !== key) {
    v.dataset.key = key;
    const art = fresh ? (vase.parts.length > 1 ? bouquetSVG(vase.parts) : flowerSVG(vase.parts[0])) : '';
    v.innerHTML = vaseSVG(art ? `<svg x="8" y="0" width="44" height="54" viewBox="${vase.parts.length > 1 ? '0 0 60 46' : '0 6 60 50'}">${inner(art)}</svg>` : '') + (fresh ? '' : '<span class="vase-plus">+</span>');
    v.classList.toggle('empty', !fresh);
    v.setAttribute('aria-label', fresh ? 'Flowers in the counter vase' : 'Empty vase: add flowers to brighten sales');
  }
  // Shop pet
  let pe = $('#shopPet'); const x = shopPet();
  if (!x) { if (pe) pe.remove(); return; }
  if (!pe) { pe = document.createElement('button'); pe.id = 'shopPet'; pe.className = 'shop-pet'; pe.onclick = () => patShopPet(pe); scene.appendChild(pe); }
  if (pe.dataset.key !== x.p.id) {
    pe.dataset.key = x.p.id;
    pe.innerHTML = `${petSVG(x.p, { mood: 'sleepy' })}<span class="shop-pet-bed"></span>`;
    pe.setAttribute('aria-label', `${x.st.name || x.p.name}, your shop pet today. Tap to pat.`);
  }
}

function openVase() {
  const s = G.state; const vase = s.links && s.links.vase;
  if (E.vaseFresh(s)) {
    const hrs = Math.max(1, Math.round((vase.until - Date.now()) / 3600000));
    toast(`Fresh flowers on the counter! Sales are <b>+${Math.round(vase.bonus * 100)}%</b> for about ${hrs} more hour${hrs === 1 ? '' : 's'}.`, 3200);
    return;
  }
  const bqs = (s.fshop && s.fshop.bqInv) || [];
  const stems = SEEDS.filter((sd) => (s.garden.inv[sd.id] || 0) > 0);
  const none = !bqs.length && !stems.length;
  const m = openModal(`<div class="hero">${vaseSVG().replace('0 0 60 80', '4 30 52 50')}</div><h2>The counter vase</h2>
    <p style="text-align:center">Fresh flowers make the bookshop extra cosy. A bouquet adds <b>+${VASE_BQ.bonus * 100}%</b> to every sale for ${VASE_BQ.hours} hours, a single flower <b>+${VASE_STEM.bonus * 100}%</b> for ${VASE_STEM.hours} hours.</p>
    ${none ? '<p class="hint" style="text-align:center">Grow flowers in the garden, or tie a bouquet in the Flower Shop, then bring them here.</p>' : ''}
    ${bqs.length ? `<div class="swatch-head">Your bouquets</div><div class="cat-grid">${bqs.map((p, k) => `<button class="cat fs-inv" data-vbq="${k}">${bouquetSVG(p)}Bouquet<br><b>+${VASE_BQ.bonus * 100}%</b></button>`).join('')}</div>` : ''}
    ${stems.length ? `<div class="swatch-head">Your flowers</div><div class="cat-grid">${stems.map((sd) => `<button class="cat fs-inv" data-vstem="${sd.id}">${flowerSVG(sd.id)}${esc(sd.name)} x${s.garden.inv[sd.id]}<br><b>+${VASE_STEM.bonus * 100}%</b></button>`).join('')}</div>` : ''}
    <div class="btns"><button class="pill" id="vaseClose">${none ? 'OK' : 'Not now'}</button></div>`);
  m.querySelector('#vaseClose').onclick = closeModal;
  m.querySelectorAll('[data-vbq]').forEach((b) => { b.onclick = () => fillVase(s.fshop.bqInv.splice(+b.dataset.vbq, 1)[0], VASE_BQ); });
  m.querySelectorAll('[data-vstem]').forEach((b) => { b.onclick = () => { const id = b.dataset.vstem; if (!(s.garden.inv[id] > 0)) return; s.garden.inv[id] -= 1; fillVase([id], VASE_STEM); }; });
}

function fillVase(parts, kind) {
  if (!parts) return;
  const l = links();
  l.vase = { parts, bonus: kind.bonus, until: Date.now() + kind.hours * 3600000 };
  l.vases = (l.vases || 0) + 1;
  closeModal(); play('yay');
  toast(`Lovely! Every sale is <b>+${kind.bonus * 100}%</b> for the next ${kind.hours} hours. (Now ${money(E.activeMoneyPerMinute(G.state))}/min)`, 3600);
  save(); changed('money'); changed('fshop'); renderLinks();
}

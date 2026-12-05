// The upstairs studio apartment: buy fruity furniture with hearts and arrange it by dragging.
import { G, buyFurniture, placeItem, storeItem, storageCount, buySurface, save, changed, E } from './game.js?v=202612051838';
import { FURNITURE, SETS, WALLPAPERS, FLOORS, COWS } from './data.js?v=202612051838';
import { furnitureSVG } from './art.js?v=202612051838';
import { $, $$, esc, ico, toast, openModal, closeModal, fillIcons } from './ui.js?v=202612051838';

let mode = 'storage';
let selected = null;
let drag = null;

const LIMITS = {
  wall: { y0: 14, y1: 56 },
  floor: { y0: 68, y1: 99 },
  rug: { y0: 70, y1: 93 },
};
const snap = (v) => Math.round(v / 1.5) * 1.5;
const def = (id) => FURNITURE.find((f) => f.id === id);

export function renderRoom() {
  const a = G.state.apartment;
  $('#roomWall').className = 'room-wall wp-' + a.wallpaper;
  $('#roomFloor').className = 'room-floor fl-' + a.floor;
  const box = $('#roomItems');
  box.innerHTML = '';
  for (const p of a.placed) {
    const f = def(p.id);
    if (!f) continue;
    const el = document.createElement('div');
    el.className = 'ritem' + (f.kind === 'rug' ? ' rug' : '') + (p.flip ? ' flip' : '') + (selected === p.uid ? ' selected' : '');
    el.style.left = p.x + '%';
    el.style.top = p.y + '%';
    el.style.width = f.w + '%';
    el.style.zIndex = f.kind === 'rug' ? 5 : f.id.startsWith('window-') ? 6 : f.kind === 'wall' ? 8 : String(20 + Math.round(p.y * 2));
    el.dataset.uid = p.uid;
    el.innerHTML = furnitureSVG(p.id, COWS);
    el.addEventListener('pointerdown', (e) => startDrag(e, p, el));
    box.appendChild(el);
  }
  $('#itemTools').classList.toggle('hidden', !selected || !a.placed.some((p) => p.uid === selected));
}

function startDrag(e, p, el) {
  e.preventDefault();
  e.stopPropagation();
  selected = p.uid;
  $$('.ritem').forEach((x) => x.classList.toggle('selected', x === el));
  $('#itemTools').classList.remove('hidden');
  const rect = $('#room').getBoundingClientRect();
  drag = { p, el, rect, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y, moved: false };
  el.setPointerCapture?.(e.pointerId);
  el.classList.add('dragging');
}

function onMove(e) {
  if (!drag) return;
  const { p, el, rect } = drag;
  const f = def(p.id);
  const dx = ((e.clientX - drag.sx) / rect.width) * 100;
  const dy = ((e.clientY - drag.sy) / rect.height) * 100;
  if (Math.abs(dx) + Math.abs(dy) > 0.8) drag.moved = true;
  const lim = { y0: f.y0 ?? LIMITS[f.kind].y0, y1: f.y1 ?? LIMITS[f.kind].y1 };
  p.x = snap(Math.min(100 - f.w / 2, Math.max(f.w / 2, drag.ox + dx)));
  p.y = snap(Math.min(lim.y1, Math.max(lim.y0, drag.oy + dy)));
  el.style.left = p.x + '%';
  el.style.top = p.y + '%';
  if (f.kind === 'floor') el.style.zIndex = String(20 + Math.round(p.y * 2));
}

function onUp() {
  if (!drag) return;
  drag.el.classList.remove('dragging');
  if (drag.moved) save();
  drag = null;
}

function catalogHTML() {
  const s = G.state;
  const a = s.apartment;
    let html = `<p class="hint">Furniture costs hearts. Bought items go to your Storage, then you drag them into the room. Each placed item adds 1% to shop earnings, and a full set adds 5% more.</p>`;
    const NEW = ['stargazer', 'katrina'];
    const sets = [...SETS].sort((x, y) => NEW.includes(y.id) - NEW.includes(x.id));
    const groups = [...sets.map((st) => ({ id: st.id, name: st.name + (NEW.includes(st.id) ? ' (new!)' : '') })), { id: null, name: 'Little extras' }, { id: 'windows', name: 'Windows', group: true }];
    html += `<div class="chips">${groups.map((g, i) => `<button class="chip-btn" data-jump="cg${i}">${esc(g.name.replace(' (new!)', ''))}</button>`).join('')}</div>`;
    groups.forEach((g, gi) => {
      const items = FURNITURE.filter((f) => (g.group ? f.group === g.id : f.set === g.id && !f.group) && !f.starter);
      const done = g.id && E.completedSets(s).some((x) => x.id === g.id);
      html += `<div class="section-title" id="cg${gi}">${esc(g.name)}${done ? ' (complete!)' : ''}</div>`;
      for (const f of items) {
        const owned = a.owned[f.id] || 0;
        html += `<div class="row cat-item"><div class="thumb">${furnitureSVG(f.id, COWS)}</div>
          <div class="grow"><div class="name">${esc(f.name)}</div><div class="sub">${owned ? `You have ${owned}` : 'Not owned yet'}</div></div>
          <button class="buy pink" data-buy="${f.id}" ${s.hearts < f.hearts ? 'disabled' : ''}>${ico('heart')} ${f.hearts}</button></div>`;
      }
    });
  return html;
}

export function openFurnitureShop() {
  const draw = () => `<div class="shop-head"><h2>Furniture shop</h2><div class="shop-hearts">${ico('heart')} <b>${G.state.hearts}</b></div></div>${catalogHTML()}
    <div class="btns sticky-btns"><button class="pill go" id="shopDone">Done: go to Storage</button></div>`;
  const m = openModal(draw(), { onClose: () => { mode = 'storage'; renderAptPanel(); } });
  m.classList.add('wide');
  m.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.jump) { m.querySelector('#' + b.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (b.id === 'shopDone') { closeModal(); mode = 'storage'; renderAptPanel(); return; }
    if (b.dataset.buy) {
      const f = def(b.dataset.buy);
      if (buyFurniture(f.id)) {
        toast(`${esc(f.name)} is in your Storage.`);
        const top = m.scrollTop;
        m.innerHTML = draw(); fillIcons(m); m.scrollTop = top;
      }
    }
  };
}

export function renderAptPanel() {
  const s = G.state;
  const a = s.apartment;
  $$('[data-apt]').forEach((b) => b.classList.toggle('active', b.dataset.apt === mode));
  let html = '';
  if (mode === 'storage') {
    const inStore = FURNITURE.filter((f) => storageCount(f.id) > 0);
    html += `<p class="hint">Tap an item to put it in the room, then drag it where you like. Tap a placed item to flip it or put it away.</p>`;
    if (!inStore.length) html += `<p class="hint"><b>Storage is empty.</b> Tap Shop to buy something cute.</p>`;
    html += '<div class="cat-grid tray">';
    for (const f of inStore) {
      const n = storageCount(f.id);
      html += `<button class="cat" data-place="${f.id}"><div class="tthumb">${furnitureSVG(f.id, COWS)}</div>${esc(f.name)}${n > 1 ? ` <b>x${n}</b>` : ''}</button>`;
    }
    html += '</div>';
  } else {
    const isWall = mode === 'wallpaper';
    const list = isWall ? WALLPAPERS : FLOORS;
    const owned = isWall ? a.ownedWalls : a.ownedFloors;
    const cur = isWall ? a.wallpaper : a.floor;
    html += `<p class="hint">${isWall ? 'Wallpaper' : 'Floors'}: plain colours are free, patterns cost a few hearts. Tap to try one on.</p><div class="swatches">`;
    for (const it of list) {
      const has = owned.includes(it.id);
      html += `<button class="swatch ${cur === it.id ? 'on' : ''} ${it.fair && !has ? 'locked' : ''}" data-surface="${it.id}">
        <div class="sw ${isWall ? 'wp-' : 'fl-'}${it.id}"></div>
        <div class="lbl">${esc(it.name)}<br>${has ? (cur === it.id ? 'On' : 'Owned') : it.fair ? `Book Fair ${it.fair} prize` : `${ico('heart')} ${it.hearts}`}</div></button>`;
    }
    html += '</div>';
  }
  $('#aptPanel').innerHTML = html;
}

export function bindApartment() {
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  $('#room').addEventListener('pointerdown', (e) => {
    if (e.target.closest('.ritem') || e.target.closest('.item-tools')) return;
    selected = null;
    renderRoom();
  });
  $$('[data-apt]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.apt === 'shop') { openFurnitureShop(); return; }
    mode = b.dataset.apt; renderAptPanel();
  }));
  $('#aptPanel').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.buy) {
      const f = def(b.dataset.buy);
      if (buyFurniture(f.id)) toast(`${esc(f.name)} is in your Storage. Tap Storage to place it.`);
    } else if (b.dataset.place) {
      const f = def(b.dataset.place);
      const y = f.y0 ? 46 : f.kind === 'wall' ? 36 : f.kind === 'rug' ? 84 : 90;
      // Pick the spot along the row that is furthest from things already placed.
      const others = G.state.apartment.placed.filter((q) => (def(q.id) || {}).kind === f.kind);
      let x = 50, best = -1;
      for (const cx of [50, 28, 72, 15, 85, 39, 61]) {
        const gap = Math.min(100, ...others.map((q) => Math.abs(q.x - cx)));
        if (gap > best + 4) { best = gap; x = cx; }
      }
      const item = placeItem(f.id, x, y);
      if (item) { selected = item.uid; renderRoom(); }
    } else if (b.dataset.surface) {
      const kind = mode === 'wallpaper' ? 'wall' : 'floor';
      const it = (kind === 'wall' ? WALLPAPERS : FLOORS).find((x) => x.id === b.dataset.surface);
      if (!buySurface(kind, b.dataset.surface)) toast(it && it.fair ? `Win this by hosting Book Fair ${it.fair}. Look in the shop's Upgrades.` : 'Not enough hearts yet. Pat cows and help Curious Cows to earn more.');
    }
  });
  $('#flipBtn').addEventListener('click', () => {
    const p = G.state.apartment.placed.find((x) => x.uid === selected);
    if (p) { p.flip = !p.flip; save(); renderRoom(); }
  });
  $('#storeBtn').addEventListener('click', () => {
    if (selected) { storeItem(selected); selected = null; }
  });
}

// Photo mode, for real: snap the bookshop, a shop, your apartment, the garden, the park, the bay or the
// Seaview hotel, pick a filter and a frame, pop your own cow into the corner, and the picture goes into
// your photo album. Photos are kept on this device (in the browser's storage, not in the save file, so
// they never make your save or cloud save heavy). Save any photo to your phone from the album.
import { G, save, changed } from './game.js?v=202612272320';
import { esc, openModal, closeModal, toast } from './ui.js?v=202612272320';
import { play } from './audio.js?v=202612272320';
import { festivalNow } from './festcal.js?v=202612272320';
import { myCowSVG, giveWear } from './mycow.js?v=202612272320';

export const FILTERS = [
  { id: 'none', name: 'Natural', css: 'none' },
  { id: 'warm', name: 'Honey', css: 'sepia(.25) saturate(1.2) brightness(1.04)' },
  { id: 'dreamy', name: 'Dreamy', css: 'brightness(1.08) saturate(1.15) hue-rotate(-8deg) contrast(.92)' },
  { id: 'moon', name: 'Moonlight', css: 'brightness(.82) saturate(.8) hue-rotate(18deg) contrast(1.05)' },
  { id: 'film', name: 'Old film', css: 'sepia(.7) contrast(.95) brightness(1.02)' },
];
export const FRAMES = [
  { id: 'none', name: 'No frame' }, { id: 'polaroid', name: 'Polaroid' }, { id: 'hearts', name: 'Hearts' }, { id: 'stars', name: 'Starry' }, { id: 'sprinkle', name: 'Sprinkles' }, { id: 'gingham', name: 'Gingham' }, { id: 'fest', name: 'Festival' },
];
export const PHOTO_MAX = 40;

// ---------- the album, in IndexedDB ----------
let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((res) => { try { const r = indexedDB.open('dairytale-photos', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } });
  return dbp;
}
async function tx(mode, fn) {
  const d = await db(); if (!d) return null;
  return new Promise((res) => { try { const t = d.transaction('photos', mode); const out = fn(t.objectStore('photos')); t.oncomplete = () => res(out && out.result !== undefined ? out.result : true); t.onerror = () => res(null); } catch { res(null); } });
}
export const listPhotos = async () => ((await tx('readonly', (st) => st.getAll())) || []).sort((a, b) => b.t - a.t);
const putPhoto = (p) => tx('readwrite', (st) => st.put(p));
const delPhoto = (id) => tx('readwrite', (st) => st.delete(id));

export function snaps(s = G.state) {
  if (!s.snaps || typeof s.snaps !== 'object') s.snaps = { n: 0, fest: 0, places: {} };
  s.snaps.places = s.snaps.places || {};
  return s.snaps;
}

// ---------- turning a scene into a picture ----------
const PROPS = ['display', 'position', 'top', 'left', 'right', 'bottom', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height',
  'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'box-sizing',
  'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
  'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius',
  'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'background-clip', 'color', 'font-family', 'font-size', 'font-weight', 'font-style',
  'line-height', 'letter-spacing', 'text-align', 'text-transform', 'text-shadow', 'white-space', 'opacity', 'transform', 'transform-origin', 'z-index', 'overflow-x', 'overflow-y',
  'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis', 'align-items', 'align-self', 'justify-content', 'gap', 'row-gap', 'column-gap',
  'grid-template-columns', 'grid-template-rows', 'grid-column-start', 'grid-column-end', 'grid-row-start', 'grid-row-end', 'place-items', 'filter', 'box-shadow', 'visibility',
  'clip-path', 'mix-blend-mode', 'object-fit', 'aspect-ratio', 'vertical-align', 'text-overflow', 'isolation', 'mask-image', '-webkit-mask-image'];
const SVG_PROPS = ['fill', 'stroke', 'stroke-width', 'opacity', 'fill-opacity', 'stroke-opacity', 'display', 'visibility', 'transform', 'transform-origin', 'transform-box', 'filter', 'font-family', 'font-size'];
const SKIP = new Set(['SCRIPT', 'BUTTON-SKIP']);
const styleStr = (cs, props) => props.map((p) => { const v = cs.getPropertyValue(p); return v ? `${p}:${v};` : ''; }).join('');
function pseudo(el, which) {
  const cs = getComputedStyle(el, which);
  const c = cs.getPropertyValue('content');
  if (!c || c === 'none' || c === 'normal') return null;
  const span = document.createElement('span');
  span.setAttribute('style', styleStr(cs, PROPS));
  const txt = c.replace(/^["']|["']$/g, ''); if (txt && !/^(url|counter|attr)\(/.test(c)) span.textContent = txt;
  return span;
}
function cloneStyled(el, isRoot = false) {
  if (el.nodeType === 3) return document.createTextNode(el.textContent);
  if (el.nodeType !== 1 || SKIP.has(el.tagName)) return null;
  if (el.classList && (el.classList.contains('photo-btn') || el.classList.contains('look-btn') || el.classList.contains('cam-ui') || el.classList.contains('cam-frame'))) return null;
  const cs = getComputedStyle(el);
  if (cs.display === 'none') return null;
  const svgNode = el instanceof SVGElement;
  const c = el.cloneNode(false);
  if (c.removeAttribute) { c.removeAttribute('id'); c.removeAttribute('class'); }
  if (svgNode) {
    if (el.tagName.toLowerCase() === 'svg') { const r = el.getBoundingClientRect(); c.setAttribute('style', styleStr(cs, PROPS) + `width:${r.width}px;height:${r.height}px;`); }
    else c.setAttribute('style', styleStr(cs, SVG_PROPS));
    // clipPath and gradient ids must stay so url(#...) still works.
    if (el.id) c.setAttribute('id', el.id);
  } else {
    let st = styleStr(cs, PROPS) + 'animation:none;transition:none;';
    if (isRoot) st += 'margin:0;';
    c.setAttribute('style', st);
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') c.setAttribute('value', el.value);
  }
  if (!svgNode) { const b = pseudo(el, '::before'); if (b) c.appendChild(b); }
  // Scrolled boxes (the apartment, the bay, the hotel) keep where they are scrolled to.
  const scrolled = !svgNode && (el.scrollTop || el.scrollLeft);
  let holder = c;
  if (scrolled) { holder = document.createElement('div'); holder.setAttribute('style', `position:relative;left:${-el.scrollLeft}px;top:${-el.scrollTop}px;width:${el.scrollWidth}px;height:${el.scrollHeight}px;`); c.appendChild(holder); }
  for (const ch of el.childNodes) { const k = cloneStyled(ch); if (k) holder.appendChild(k); }
  if (!svgNode) { const a = pseudo(el, '::after'); if (a) c.appendChild(a); }
  return c;
}
let fontCSS = null;
async function fonts() {
  if (fontCSS != null) return fontCSS;
  const list = [['Cherry Bomb One', 400, 'cherry-bomb-one-latin-400-normal'], ['Sour Gummy', 400, 'sour-gummy-latin-400-normal'], ['Sour Gummy', 600, 'sour-gummy-latin-600-normal'], ['Sour Gummy', 800, 'sour-gummy-latin-800-normal']];
  const parts = await Promise.all(list.map(async ([fam, w, file]) => {
    try { const b = await (await fetch(`fonts/${file}.woff2`)).blob(); const url = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); return `@font-face{font-family:'${fam}';font-weight:${w};src:url(${url}) format('woff2');}`; } catch { return ''; }
  }));
  fontCSS = parts.join('');
  return fontCSS;
}
export const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
// The element as a canvas, at the given scale.
export async function sceneCanvas(el, scale = 2) {
  const r = el.getBoundingClientRect(); const w = Math.round(r.width); const h = Math.round(r.height);
  const clone = cloneStyled(el, true);
  clone.style.position = 'relative'; clone.style.left = '0'; clone.style.top = '0'; clone.style.transform = 'none';
  const css = await fonts();
  const xhtml = new XMLSerializer().serializeToString(clone);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><style>${css}</style></defs><foreignObject x="0" y="0" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;overflow:hidden;position:relative">${xhtml}</div></foreignObject></svg>`;
  const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  // Safari sometimes needs a second draw once everything inside has loaded.
  await new Promise((res) => setTimeout(res, 60));
  const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
  const g = c.getContext('2d'); g.fillStyle = '#fff8ef'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

// ---------- filters and frames, drawn onto the picture ----------
function applyFilter(c, id) {
  if (id === 'none') return c;
  const g = c.getContext('2d'); const d = g.getImageData(0, 0, c.width, c.height); const p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    let r = p[i], gg = p[i + 1], b = p[i + 2];
    if (id === 'warm') { r = r * 1.07 + 6; gg = gg * 1.02 + 2; b = b * 0.9; }
    else if (id === 'dreamy') { r = r * 0.92 + 30; gg = gg * 0.9 + 18; b = b * 0.92 + 30; }
    else if (id === 'moon') { const l = 0.3 * r + 0.59 * gg + 0.11 * b; r = l * 0.55 + r * 0.25; gg = l * 0.6 + gg * 0.25; b = l * 0.75 + b * 0.35 + 18; }
    else if (id === 'film') { const l = 0.3 * r + 0.59 * gg + 0.11 * b; r = l * 1.05 + 20; gg = l * 0.92 + 10; b = l * 0.72; const n = (Math.random() - 0.5) * 14; r += n; gg += n; b += n; }
    p[i] = r > 255 ? 255 : r < 0 ? 0 : r; p[i + 1] = gg > 255 ? 255 : gg < 0 ? 0 : gg; p[i + 2] = b > 255 ? 255 : b < 0 ? 0 : b;
  }
  g.putImageData(d, 0, 0);
  if (id === 'dreamy' || id === 'film' || id === 'moon') {
    const gr = g.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.35, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.75);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, id === 'dreamy' ? 'rgba(255,190,220,.35)' : id === 'moon' ? 'rgba(20,24,70,.45)' : 'rgba(60,35,20,.45)');
    g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
  }
  return c;
}
const heartPath = (g, x, y, s) => { const h = s / 2; g.beginPath(); g.moveTo(x, y + h * 0.9); g.bezierCurveTo(x - h * 1.9, y - h * 0.2, x - h * 0.9, y - h * 1.5, x, y - h * 0.5); g.bezierCurveTo(x + h * 0.9, y - h * 1.5, x + h * 1.9, y - h * 0.2, x, y + h * 0.9); g.closePath(); };
const starPath = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); };
function frameIt(src, frame, caption, scale) {
  const pad = frame === 'none' ? 0 : 14 * scale; const named = frame === 'polaroid' || frame === 'sprinkle' || frame === 'gingham'; const bottom = named ? 46 * scale : frame === 'none' ? 0 : pad;
  const c = document.createElement('canvas'); c.width = src.width + pad * 2; c.height = src.height + pad + bottom;
  const g = c.getContext('2d');
  const bg = { polaroid: '#fffdf8', hearts: '#ffd6e5', stars: '#2f3a6b', fest: '#fff6e8', sprinkle: '#ffd3e2', gingham: '#fff', none: '#fff' }[frame];
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  if (frame === 'sprinkle') {
    const cols = ['#ff6f91', '#ffd45c', '#6cc48b', '#6fb4ea', '#a886e6', '#ffffff']; const step = 17 * scale; g.lineCap = 'round'; let i = 0;
    for (let y = step / 2; y < c.height; y += step) for (let x = step / 2; x < c.width; x += step) { const a = i * 2.4; const px = x + Math.sin(i * 5.1) * 4 * scale; const py = y + Math.cos(i * 3.7) * 4 * scale; const dx = Math.cos(a) * 3 * scale; const dy = Math.sin(a) * 3 * scale; g.strokeStyle = cols[i % 6]; g.lineWidth = 3.4 * scale; g.beginPath(); g.moveTo(px - dx, py - dy); g.lineTo(px + dx, py + dy); g.stroke(); i++; }
  }
  if (frame === 'gingham') { const q = 8 * scale; g.fillStyle = 'rgba(111,180,150,.5)'; for (let x = 0; x < c.width; x += q * 2) g.fillRect(x, 0, q, c.height); for (let y = 0; y < c.height; y += q * 2) g.fillRect(0, y, c.width, q); }
  g.drawImage(src, pad, pad);
  if (frame !== 'none') { g.strokeStyle = '#6b4a3f'; g.lineWidth = 2 * scale; g.strokeRect(pad, pad, src.width, src.height); }
  if (frame === 'hearts') { for (let i = 0; i < 28; i++) { const t = i / 28; const per = 2 * (c.width + c.height); let d = t * per; let x; let y; if (d < c.width) { x = d; y = pad / 2; } else if ((d -= c.width) < c.height) { x = c.width - pad / 2; y = d; } else if ((d -= c.height) < c.width) { x = c.width - d; y = c.height - pad / 2; } else { d -= c.width; x = pad / 2; y = c.height - d; } heartPath(g, x, y, 10 * scale); g.fillStyle = i % 2 ? '#ff8fb1' : '#fff'; g.fill(); g.lineWidth = 1.2 * scale; g.strokeStyle = '#6b4a3f'; g.stroke(); } }
  if (frame === 'stars') { for (let i = 0; i < 26; i++) { const x = (i * 97) % c.width; const y = i % 2 ? pad / 2 : c.height - pad / 2; starPath(g, x, y, (3 + (i % 3) * 1.6) * scale); g.fillStyle = ['#ffd86b', '#fff6c2', '#ffb3c9'][i % 3]; g.fill(); } }
  if (frame === 'fest') { const f = festivalNow(); const cols = ['#ff8fb1', '#ffd86b', '#9fd8c4', '#a9c8f5']; for (let i = 0; i < 16; i++) { const x = (i + 0.5) * (c.width / 16); g.beginPath(); g.moveTo(x - 7 * scale, 2 * scale); g.lineTo(x + 7 * scale, 2 * scale); g.lineTo(x, 13 * scale); g.closePath(); g.fillStyle = cols[i % 4]; g.fill(); g.strokeStyle = '#6b4a3f'; g.lineWidth = scale; g.stroke(); } if (f) { g.font = `${16 * scale}px sans-serif`; g.textAlign = 'right'; g.fillText(f.token, c.width - pad - 4 * scale, c.height - pad - 6 * scale); } }
  if (named) {
    if (frame !== 'polaroid') { // a little label for the words to sit on
      const w = Math.min(c.width - pad * 2, 250 * scale); const y = src.height + pad + 5 * scale;
      g.fillStyle = '#fffdf8'; g.strokeStyle = '#6b4a3f'; g.lineWidth = 2 * scale; g.beginPath(); if (g.roundRect) g.roundRect((c.width - w) / 2, y, w, 38 * scale, 12 * scale); else g.rect((c.width - w) / 2, y, w, 38 * scale); g.fill(); g.stroke();
    }
    g.fillStyle = '#6b4a3f'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${15 * scale}px 'Cherry Bomb One', sans-serif`; g.fillText(caption[0], c.width / 2, src.height + pad + 18 * scale);
    g.font = `600 ${10.5 * scale}px 'Sour Gummy', sans-serif`; g.fillText(caption[1], c.width / 2, src.height + pad + 35 * scale);
  }
  return c;
}
async function addMyCow(c, scale) {
  try {
    const svg = myCowSVG('happy').replace('<svg', `<svg width="${100 * scale}" height="${112 * scale}"`);
    const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.includes('xmlns=') ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')));
    const w = Math.min(c.width * 0.26, 110 * scale); const h = w * 1.12;
    c.getContext('2d').drawImage(img, c.width - w - 6 * scale, c.height - h - 2 * scale, w, h);
  } catch { /* the photo is fine without her */ }
}

const PLACE_NAMES = { shop: 'The bookshop', flowers: 'The Flower Shop', pets: 'The Pet Shop', apt: 'Home sweet home', patio: 'The garden', park: 'The park', bay: 'Buttercup Bay', hotel: 'The Seaview hotel', cafe: 'Sprinkle & Stack' };
const titleOf = (p) => p.name || PLACE_NAMES[p.place] || '';
export async function takePhoto(el, place, { filter = 'none', frame = 'polaroid', withMe = true } = {}) {
  const scale = 2;
  const c = await sceneCanvas(el, scale);
  try { c.getContext('2d').getImageData(0, 0, 1, 1); } catch { throw new Error('tainted'); }
  if (withMe) await addMyCow(c, scale);
  return finishPhoto(c, place, { filter, frame, caption: [PLACE_NAMES[place] || 'The Dairy Tale', 'The Dairy Tale'] });
}
// The filter, the frame and the words under it. caption: [the name, where it was]; the date goes in between.
export function frameUp(c, { filter = 'none', frame = 'polaroid', caption = ['The Dairy Tale', 'The Dairy Tale'] } = {}) {
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return frameIt(applyFilter(c, filter), frame, [caption[0], `${date} · ${caption[1]}`], 2);
}
// Finishes a picture (drawn at twice its size) and puts it in the album. name: what to call it there.
export async function finishPhoto(src, place, { name = '', ...how } = {}) {
  const c = frameUp(src, how);
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.86));
  if (!blob) throw new Error('blob');
  const f = festivalNow();
  const photo = { id: `p${Date.now()}`, t: Date.now(), place, fest: f ? f.id : '', blob, ...(name ? { name } : {}) };
  const all = await listPhotos();
  if (all.length >= PHOTO_MAX) for (const old of all.slice(PHOTO_MAX - 1)) await delPhoto(old.id);
  const ok = await putPhoto(photo);
  const s = G.state; const sn = snaps(s);
  sn.n += 1; sn.places[place] = (sn.places[place] || 0) + 1; if (f) sn.fest += 1;
  if (sn.n === 1) giveWear('camera', s);
  save(); changed('snaps');
  return { photo, saved: !!ok, url: URL.createObjectURL(blob) };
}

// Save to the phone: the share sheet where there is one (Save Image on iPhone), otherwise a download.
export async function savePhoto(photo) {
  const name = `dairy-tale-${new Date(photo.t).toISOString().slice(0, 10)}.jpg`;
  try {
    const file = new File([photo.blob], name, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'The Dairy Tale' }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(photo.blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('📷 Saved the photo!');
}

// ---------- the photo album ----------
let urls = [];
const freeUrls = () => { urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; };
export async function openPhotoAlbum(back = null) {
  const all = await listPhotos(); freeUrls();
  const sn = snaps();
  const goBack = () => { freeUrls(); back ? back() : closeModal(); };
  const m = openModal(`<h2>📷 Photo album</h2>
    <p class="small" style="text-align:center">${all.length ? `${all.length} photo${all.length === 1 ? '' : 's'} (keeps your newest ${PHOTO_MAX}). Tap one to see it big or save it to your phone.` : 'No photos yet! Tap 📷 in the corner of a shop, your home, the garden, the park, the bay or the hotel to take one, or snap a dish you made at Sprinkle &amp; Stack.'}</p>
    <div class="ph-grid">${all.map((p) => { const u = URL.createObjectURL(p.blob); urls.push(u); return `<button class="ph-cell" data-ph="${p.id}"><img src="${u}" alt="${esc(titleOf(p) || 'Photo')}"><small>${esc(titleOf(p))}</small></button>`; }).join('')}</div>
    <p class="hint" style="text-align:center">${sn.n} photo${sn.n === 1 ? '' : 's'} taken in all. Photos live on this device only, so save your favourites to your phone.</p>
    <div class="btns"><button class="pill" id="phBack">${back ? 'Back' : 'Close'}</button></div>`);
  m.querySelector('#phBack').onclick = goBack;
  m.querySelectorAll('[data-ph]').forEach((b) => { b.onclick = () => { const p = all.find((x) => x.id === b.dataset.ph); if (p) viewPhoto(p, () => openPhotoAlbum(back)); }; });
}
export function viewPhoto(p, back, fresh = false) {
  const u = URL.createObjectURL(p.blob); urls.push(u);
  const m = openModal(`<h2>${fresh ? '📸 Snap!' : esc(titleOf(p) || 'Photo')}</h2><div class="ph-big"><img src="${u}" alt="Your photo"></div>
    <p class="small" style="text-align:center">${new Date(p.t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}${fresh ? ' · saved in your photo album' : ''}</p>
    <div class="btns"><button class="pill go" id="phSave">💾 Save to my phone</button>${fresh ? '' : '<button class="pill warn" id="phDel">Delete</button>'}</div>
    <div class="btns"><button class="pill" id="phBack">${fresh ? 'Done' : 'Back'}</button>${fresh ? '<button class="pill" id="phAlbum">📷 Album</button>' : ''}</div>`);
  m.querySelector('#phSave').onclick = () => savePhoto(p);
  m.querySelector('#phBack').onclick = back;
  const d = m.querySelector('#phDel'); if (d) d.onclick = async () => { if (d.dataset.sure) { await delPhoto(p.id); toast('Photo deleted.'); back(); } else { d.dataset.sure = 1; d.textContent = 'Tap again to delete'; } };
  const a = m.querySelector('#phAlbum'); if (a) a.onclick = () => openPhotoAlbum(closeModal);
  play('page');
}

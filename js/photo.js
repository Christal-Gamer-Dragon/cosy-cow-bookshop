// Photo mode: hide the buttons so a shop, the apartment, the garden, the park, the bay or the hotel can be
// snapped into the photo album (snaps.js). The town map can also be saved straight to a picture file.
import { toast } from './ui.js?v=202612202115';
import { play } from './audio.js?v=202612202115';
import { closeModal } from './ui.js?v=202612202115';
import { festivalNow } from './festcal.js?v=202612202115';
import { myCowSVG } from './mycow.js?v=202612202115';
import { FILTERS, FRAMES, takePhoto, viewPhoto, openPhotoAlbum } from './snaps.js?v=202612202115';

let leave = null;
// Which place a scene is, for the photo's caption.
const placeOf = (el) => (!el ? 'shop' : el.id === 'scene' ? 'shop' : el.id === 'fscene' ? 'flowers' : el.id === 'pscene' ? 'pets' : el.id === 'room' ? 'apt' : el.id === 'patio' ? 'patio' : el.closest('#parkView') ? 'park' : el.closest('.bay-wrap') ? 'bay' : el.closest('.sv-wrap') ? 'hotel' : 'shop');
const visibleScene = () => document.querySelector('.view:not(.hidden) > .scene, .view:not(.hidden) > .room');
let cam = { filter: 'none', frame: 'polaroid', me: true };
// Photo mode: the buttons fade away, a little camera bar comes up with filters, frames and your own cow,
// and the shutter saves the picture to your photo album (snaps.js). A phone screenshot works too.
export function startPhoto(target = null) {
  if (document.body.classList.contains('photo-mode')) return;
  const el = target || visibleScene(); if (!el) return;
  const place = placeOf(el);
  play('pat');
  document.body.classList.add('photo-mode');
  el.classList.add('cam-target');
  const frame = document.createElement('div'); frame.className = 'cam-frame'; el.appendChild(frame);
  const ui = document.createElement('div'); ui.className = 'cam-ui';
  const chips = (list, key) => list.map((x) => `<button class="cam-chip ${cam[key] === x.id ? 'on' : ''}" data-${key}="${x.id}">${x.name}</button>`).join('');
  const draw = () => {
    ui.innerHTML = `<div class="cam-row">${chips(FILTERS, 'filter')}</div><div class="cam-row">${chips(FRAMES.filter((f) => f.id !== 'fest' || festivalNow()), 'frame')}<button class="cam-chip ${cam.me ? 'on' : ''}" data-me="1">🐮 Me</button></div>
      <div class="cam-bar"><button class="pill small" data-cam="album">📒 Album</button><button class="cam-shutter" data-cam="snap" aria-label="Take the photo"></button><button class="pill small" data-cam="close">✕ Done</button></div>`;
    el.style.filter = (FILTERS.find((f) => f.id === cam.filter) || FILTERS[0]).css;
    frame.className = `cam-frame f-${cam.frame}`;
    frame.innerHTML = cam.me ? `<div class="cam-me">${myCowSVG('happy')}</div>` : '';
  };
  draw();
  document.body.appendChild(ui);
  const tip = document.createElement('div');
  tip.className = 'photo-tip'; tip.textContent = '📷 Pick a filter and a frame, then tap the big button.';
  document.body.appendChild(tip);
  setTimeout(() => tip.classList.add('gone'), 2600);
  ui.addEventListener('pointerdown', (e) => e.stopPropagation());
  ui.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.filter) { cam.filter = b.dataset.filter; play('tap'); draw(); return; }
    if (b.dataset.frame) { cam.frame = b.dataset.frame; play('tap'); draw(); return; }
    if (b.dataset.me) { cam.me = !cam.me; play('tap'); draw(); return; }
    if (b.dataset.cam === 'close') { endPhoto(); return; }
    if (b.dataset.cam === 'album') { endPhoto(); openPhotoAlbum(); return; }
    if (b.dataset.cam === 'snap') {
      if (ui.dataset.busy) return;
      ui.dataset.busy = 1; play('shutter');
      const flash = document.createElement('div'); flash.className = 'cam-flash'; document.body.appendChild(flash); setTimeout(() => flash.remove(), 600);
      const keep = { ...cam };
      el.style.filter = ''; frame.style.display = 'none'; ui.style.visibility = 'hidden';
      try {
        const r = await takePhoto(el, place, { filter: keep.filter, frame: keep.frame, withMe: keep.me });
        endPhoto();
        viewPhoto(r.photo, closeModal, true);
      } catch (err) {
        endPhoto();
        toast('Could not make the photo on this phone. A screenshot works too!', 3600);
      }
    }
  };
  leave = () => { ui.remove(); frame.remove(); tip.remove(); el.style.filter = ''; el.classList.remove('cam-target'); };
}
export function endPhoto() {
  if (leave) { leave(); leave = null; }
  document.body.classList.remove('photo-mode');
}

// The town map, full screen, with a button to save it as a picture.
export function townPhoto(svg) {
  play('pat');
  const wrap = document.createElement('div');
  wrap.className = 'photo-town';
  wrap.innerHTML = `<div class="photo-town-map">${svg}</div><div class="photo-town-btns"><button class="pill go" id="ptSave">💾 Save picture</button><button class="pill" id="ptClose">Close</button></div>`;
  document.body.appendChild(wrap);
  wrap.querySelector('#ptClose').onclick = () => wrap.remove();
  wrap.querySelector('#ptSave').onclick = () => savePicture(wrap.querySelector('svg'));
}

function savePicture(svgEl) {
  try {
    const vb = (svgEl.getAttribute('viewBox') || '0 0 360 990').split(/\s+/).map(Number);
    const scale = 3; const w = vb[2] * scale; const h = vb[3] * scale;
    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); clone.setAttribute('width', w); clone.setAttribute('height', h);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.fillStyle = '#fff8ef'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      c.toBlob((b) => {
        if (!b) { toast('Could not make the picture. A screenshot works too!'); return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'my-cosy-town.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast('📷 Saved your town picture!');
      }, 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('Could not make the picture. A screenshot works too!'); };
    img.src = url;
  } catch (e) { toast('Could not make the picture. A screenshot works too!'); }
}

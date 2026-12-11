// Photo mode: hide the buttons so a shop, the apartment or the town map can be snapped.
// Shops and the apartment: everything but the scene fades away; take a phone screenshot, then tap
// to come back. The town map can also be saved straight to a picture file.
import { toast } from './ui.js?v=202612112055';
import { play } from './audio.js?v=202612112055';

let leave = null;
export function startPhoto() {
  if (document.body.classList.contains('photo-mode')) return;
  play('pat');
  document.body.classList.add('photo-mode');
  const tip = document.createElement('div');
  tip.className = 'photo-tip'; tip.textContent = '📷 Take a screenshot now. Tap anywhere to come back.';
  document.body.appendChild(tip);
  setTimeout(() => tip.classList.add('gone'), 2600);
  const stop = (e) => { e.preventDefault(); e.stopPropagation(); endPhoto(); };
  // Wait a moment so the tap that opened photo mode does not close it again.
  const t = setTimeout(() => { document.addEventListener('pointerdown', stop, true); document.addEventListener('click', swallow, true); }, 350);
  leave = () => { clearTimeout(t); document.removeEventListener('pointerdown', stop, true); setTimeout(() => document.removeEventListener('click', swallow, true), 400); tip.remove(); };
}
// The click that follows the closing tap should not press anything in the scene.
function swallow(e) { e.preventDefault(); e.stopPropagation(); }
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

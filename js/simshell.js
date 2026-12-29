// The frame shared by the aquarium, the cinema and the museum: a full-screen page with a title bar, a purse and
// a body, plus the small helpers their hands-on steps use. (The hospital and spa came first and have their own.)
import { G, save, changed } from './game.js?v=202612290234';
import { money, ico, modalOpen } from './ui.js?v=202612290234';

export const O = '#6b4a3f';
export const st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const rnd = (n) => Math.floor(Math.random() * n);
export const pick = (l) => l[rnd(l.length)];
export const shuffle = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const svg = (inner, vb = '0 0 48 48', cls = '') => `<svg viewBox="${vb}" ${cls ? `class="${cls}"` : ''} aria-hidden="true">${inner}</svg>`;
export const word = (x, y, t, s = 9, c = O, extra = '') => `<text x="${x}" y="${y}" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="${s}" fill="${c}" text-anchor="middle" ${extra}>${t}</text>`;
export const plaque = (cx, y, t, c = '#fffdf9') => { const w = t.length * 5.6 + 18; return `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="16" rx="8" fill="${c}" ${st(1.4)}/>${word(cx, y + 11.8, t, 10.5)}`; };

// One page. cls: its own css class. tick(): called once a second while the first page is showing.
export function makeShell(cls) {
  const sh = { wrap: null, timer: null, leave: null, mode: 'home' };
  sh.$ = (q) => sh.wrap && sh.wrap.querySelector(q);
  sh.isOpen = () => !!sh.wrap;
  sh.purse = () => { const el = sh.$('.hsp-money'); if (el) el.innerHTML = `${ico('coin')} ${money(G.state.money)}`; };
  sh.open = (leave, tick) => {
    if (sh.wrap) return false;
    sh.leave = leave || null; sh.mode = 'home';
    sh.wrap = document.createElement('div'); sh.wrap.className = `hsp-wrap ${cls}`;
    sh.wrap.innerHTML = '<div class="hsp-top"><button class="pill small" data-back></button><div class="hsp-title"></div><div class="hsp-money"></div></div><div class="hsp-body" data-body></div>';
    document.body.appendChild(sh.wrap);
    sh.timer = setInterval(() => { if (sh.wrap && sh.mode === 'home' && !modalOpen()) tick(); }, 1000);
    return true;
  };
  sh.close = () => {
    if (!sh.wrap) return; clearInterval(sh.timer); sh.wrap.remove(); sh.wrap = null; save(); changed('money');
    const cb = sh.leave; sh.leave = null; if (cb) cb();
  };
  // Start a page: its title, what the back button says and does. Gives back an empty body.
  sh.page = (title, back, onBack, mode = 'page') => {
    sh.mode = mode; sh.$('.hsp-title').textContent = title; const b = sh.$('[data-back]'); b.textContent = back; b.onclick = onBack; sh.purse();
    const old = sh.$('[data-body]'); const body = document.createElement('div'); body.className = 'hsp-body'; body.dataset.body = ''; old.replaceWith(body); return body;
  };
  return sh;
}

// Follow a finger over a drawing, in the drawing's own units: down(x, y), move(x, y, dx, dy), up().
export function drag(svgEl, { down, move, up }) {
  let id = null; let last = null;
  const at = (e) => { const m = svgEl.getScreenCTM(); const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [q.x, q.y]; };
  svgEl.style.touchAction = 'none';
  svgEl.onpointerdown = (e) => { if (id !== null) return; id = e.pointerId; try { svgEl.setPointerCapture(id); } catch { /* fine without */ } last = at(e); if (down) down(last[0], last[1]); };
  svgEl.onpointermove = (e) => { if (e.pointerId !== id) return; const q = at(e); if (move) move(q[0], q[1], q[0] - last[0], q[1] - last[1]); last = q; };
  svgEl.onpointerup = svgEl.onpointercancel = (e) => { if (e.pointerId !== id) return; id = null; if (up) up(); };
}
// Run fn(seconds since the last frame) every frame while el is on the page and fn does not return false.
export function frames(el, fn) {
  let last = 0; const go = (t) => { if (!el.isConnected) return; const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t; if (fn(dt) === false) return; requestAnimationFrame(go); };
  requestAnimationFrame(go);
}
// A button to hold down: down() when pressed, up() when let go.
export function hold(btn, down, up) {
  let on = false; const off = () => { if (on) { on = false; btn.classList.remove('down'); up(); } };
  btn.onpointerdown = (e) => { e.preventDefault(); on = true; btn.classList.add('down'); try { btn.setPointerCapture(e.pointerId); } catch { /* fine without */ } down(); };
  btn.onpointerup = btn.onpointercancel = off; btn.oncontextmenu = (e) => e.preventDefault();
}
// XP levels, shared: each level needs a bit more than the last.
export function levelInfo(xp, xpFor, max) { let l = 1; let left = xp; while (l < max && left >= xpFor(l)) { left -= xpFor(l); l++; } return { l, have: left, need: l < max ? xpFor(l) : 0 }; }
export const levelBar = (L, sub) => `<b>Level ${L.l}</b><span class="hsp-bar"><i style="width:${L.need ? (L.have / L.need) * 100 : 100}%"></i></span><small>${sub}</small>`;
export const tab = (id, icon, name, n = 0) => `<button data-tab="${id}"><i>${icon}</i>${name}${n ? `<em>${n}</em>` : ''}</button>`;

// Drawings 340 wide that fill their stage whatever shape the phone is. fitView centres a drawing baseH tall and
// shows more above and below it; stageH says how tall the stage is, for drawings that can be made to measure.
export const stageH = (stage, least = 230) => Math.max(least, Math.round((340 * stage.clientHeight) / Math.max(1, stage.clientWidth)));
export function fitView(svgEl, baseH, lean = 0.5) { const h = stageH(svgEl.parentNode, baseH); svgEl.setAttribute('viewBox', `0 ${-Math.round((h - baseH) * lean)} 340 ${h}`); }

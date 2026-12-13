// Small shared UI helpers: money formatting, modals, toasts, confetti, icons.
import { ICONS } from './art.js?v=202612131524';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function money(n) {
  n = Math.floor(n + 1e-9);
  return '$' + n.toLocaleString('en-US');
}

export function moneyExact(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export function ico(name) { return `<span class="ico">${ICONS[name] || ''}</span>`; }

export function fillIcons(root = document) {
  $$('[data-icon]', root).forEach((el) => { el.innerHTML = ICONS[el.dataset.icon] || ''; });
}

export function ago(t) {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 90) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} minutes ago`;
  if (s < 86400 * 1.5) return `${Math.round(s / 3600)} hours ago`;
  return `${Math.round(s / 86400)} days ago`;
}

export function duration(secs) {
  if (secs < 3600) { const m = Math.max(1, Math.round(secs / 60)); return `${m} minute${m === 1 ? "" : "s"}`; }
  if (secs < 86400 * 1.5) { const h = Math.round(secs / 3600); return `${h} hour${h === 1 ? '' : 's'}`; }
  const d = Math.round(secs / 86400); return `${d} day${d === 1 ? '' : 's'}`;
}

// ---------- modal ----------
let modalClose = null;
// Places can dress up their popups (looks.js sets this through main.js).
let decorate = null;
let leaveHook = null;
export function onModalOpen(fn, leave) { decorate = fn; leaveHook = leave || null; }
export function openModal(html, { onClose, dismissable = true } = {}) {
  const wrap = $('#modalWrap');
  const m = $('#modal');
  // Every popup shares #modal, so clear any click handler the last popup left behind.
  // (The Furniture shop's handler used to catch the map's "Today" button and redraw the shop.)
  m.onclick = null;
  m.innerHTML = html;
  fillIcons(m);
  if (decorate) decorate(m);
  wrap.classList.remove('hidden');
  modalClose = onClose || null;
  wrap.onclick = (e) => { if (dismissable && e.target === wrap) closeModal(); };
  m.scrollTop = 0;
  return m;
}
export function closeModal() {
  $('#modalWrap').classList.add('hidden');
  $('#modal').innerHTML = '';
  $('#modal').onclick = null;
  if (decorate) { const m = $('#modal'); m.className = m.className.replace(/\b(placed|mlook-\w+)\b/g, '').replace(/\s+/g, ' ').trim(); if (leaveHook) leaveHook(); }
  const cb = modalClose; modalClose = null;
  if (cb) cb();
}
export function modalOpen() { return !$('#modalWrap').classList.contains('hidden'); }

// ---------- toast ----------
// Toasts take turns: a new one waits until the one on screen has had its moment.
let toastTimer = null;
let toastBusy = false;
let toastRaw = '';
const toastQueue = [];
function showToast(text, ms) {
  const t = $('#toast');
  toastRaw = text;
  t.innerHTML = text;
  fillIcons(t);
  t.classList.remove('hidden');
  t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  toastBusy = true;
  clearTimeout(toastTimer);
  // When others are waiting, keep each one up long enough to read, then move on.
  const step = () => {
    if (toastQueue.length) { const [nt, nms] = toastQueue.shift(); showToast(nt, nms); return; }
    t.classList.add('hidden'); toastBusy = false;
  };
  toastTimer = setTimeout(step, toastQueue.length ? Math.min(ms, 2200) : ms);
}
export function toast(text, ms = 2600) {
  if (!toastBusy) { showToast(text, ms); return; }
  if (toastRaw === text || toastQueue.some(([q]) => q === text)) return;
  toastQueue.push([text, ms]);
  if (toastQueue.length > 4) toastQueue.shift();
}

// ---------- confetti and sparkles ----------
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHAPES = {
  heart: (c) => `<svg viewBox="0 0 20 20"><path d="M10 17 C2 11.5 2.5 5 6.5 4.5 C8.3 4.3 9.4 5.4 10 6.6 C10.6 5.4 11.7 4.3 13.5 4.5 C17.5 5 18 11.5 10 17Z" fill="${c}" stroke="#6b4a3f" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
  star: (c) => `<svg viewBox="0 0 20 20"><path d="M10 1.8 L12.4 7 L18 7.6 L13.8 11.4 L15 17 L10 14.2 L5 17 L6.2 11.4 L2 7.6 L7.6 7Z" fill="${c}" stroke="#6b4a3f" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
  sparkle: (c) => `<svg viewBox="0 0 20 20"><path d="M10 1 Q11 9 19 10 Q11 11 10 19 Q9 11 1 10 Q9 9 10 1Z" fill="${c}" stroke="#6b4a3f" stroke-width="1.1" stroke-linejoin="round"/></svg>`,
};
const KIND_COLORS = { heart: ['#ff8fb1', '#ffb3c7', '#f48fb1'], star: ['#ffd36e', '#ffe08a', '#fff4c2'], sparkle: ['#fff', '#ffe08a', '#cfe9f7', '#ffc4d6'] };
export function confetti(n = 60) {
  const box = $('#confetti');
  if (!box || still()) return;
  const colors = ['#f7a8c4', '#ffd36e', '#a8e6cf', '#b9a3ec', '#ff9e7a', '#a9c8f5'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.animationDelay = Math.random() * 0.6 + 's';
    p.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
    // Every fourth piece is a little heart or star instead of a paper square.
    if (i % 4 === 3) { p.className = 'shape'; p.innerHTML = (i % 8 === 3 ? SHAPES.heart : SHAPES.star)(colors[i % colors.length]); }
    else { p.style.background = colors[i % colors.length]; if (i % 3 === 0) p.style.borderRadius = '50%'; }
    box.appendChild(p);
    setTimeout(() => p.remove(), 4000);
  }
}
// A little burst of hearts, stars or sparkles from a point on the screen (x, y in pixels).
export function burst(x, y, kind = 'sparkle', n = 10) {
  const box = $('#confetti');
  if (!box || still()) return;
  const kinds = kind === 'mix' ? ['heart', 'star', 'sparkle'] : [kind];
  for (let i = 0; i < n; i++) {
    const k = kinds[i % kinds.length]; const cols = KIND_COLORS[k];
    const el = document.createElement('span');
    el.className = 'burst';
    el.innerHTML = SHAPES[k](cols[i % cols.length]);
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5; const d = 38 + Math.random() * 46;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    el.style.setProperty('--dx', `${Math.cos(a) * d}px`); el.style.setProperty('--dy', `${Math.sin(a) * d - 18}px`);
    el.style.setProperty('--s', (0.7 + Math.random() * 0.6).toFixed(2));
    el.style.animationDelay = `${Math.random() * 0.12}s`;
    box.appendChild(el);
    setTimeout(() => el.remove(), 1500);
  }
}
// Burst from the middle of an element on screen (or the middle of the screen if it is gone).
export function burstAt(el, kind, n) {
  const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
  const W = typeof innerWidth === 'number' ? innerWidth : 400; const H = typeof innerHeight === 'number' ? innerHeight : 700;
  if (r && (r.width || r.height)) burst(r.left + r.width / 2, r.top + r.height / 2, kind, n);
  else burst(W / 2, H * 0.42, kind, n);
}

export function starsHTML(stars) {
  let h = '';
  const sup = Math.max(0, Math.floor(stars) - 5); // stars 6 to 10 turn the gold stars pink, one by one
  for (let i = 1; i <= 5; i++) {
    if (i <= sup) h += ico('starSuper');
    else if (stars >= i) h += ico('star');
    else if (stars >= i - 0.5) h += ico('starHalf');
    else h += ico('starEmpty');
  }
  return h;
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch { return false; }
}

// While a full-screen game (Book Stack, the other minigames, Room Designer) is open, hold the page
// still. Since the whole page scrolls, a drag or quick tap near the edge could otherwise nudge the
// page underneath and shift the game.
let lockedAt = null;
function syncGameLock() {
  const open = !!document.querySelector('.stack-wrap');
  if (open && lockedAt === null) {
    lockedAt = window.scrollY;
    document.documentElement.classList.add('game-lock');
    document.body.style.top = `-${lockedAt}px`;
  } else if (!open && lockedAt !== null) {
    document.documentElement.classList.remove('game-lock');
    document.body.style.top = '';
    window.scrollTo(0, lockedAt);
    lockedAt = null;
  }
}
new MutationObserver(syncGameLock).observe(document.body, { childList: true });

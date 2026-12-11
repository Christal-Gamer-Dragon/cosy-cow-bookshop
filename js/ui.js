// Small shared UI helpers: money formatting, modals, toasts, confetti, icons.
import { ICONS } from './art.js?v=202612112243';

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
const toastQueue = [];
function showToast(text, ms) {
  const t = $('#toast');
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
  if ($('#toast').innerHTML === text || toastQueue.some(([q]) => q === text)) return;
  toastQueue.push([text, ms]);
  if (toastQueue.length > 4) toastQueue.shift();
}

// ---------- confetti ----------
export function confetti(n = 60) {
  const box = $('#confetti');
  const colors = ['#f7a8c4', '#ffd36e', '#a8e6cf', '#b9a3ec', '#ff9e7a', '#a9c8f5'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 0.6 + 's';
    p.style.animationDuration = 1.8 + Math.random() * 1.4 + 's';
    if (i % 3 === 0) p.style.borderRadius = '50%';
    box.appendChild(p);
    setTimeout(() => p.remove(), 4000);
  }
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

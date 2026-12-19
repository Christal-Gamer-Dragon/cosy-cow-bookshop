// Finishing touches for every screen, without changing what any screen says:
//  - the phone's emoji become the game's own hand-drawn icons (emojiicons.js);
//  - long tips fold to two lines with a little "more" to open them;
//  - a panel slides softly into place when you switch tabs.
import { EMOJI_ICONS, EMOJI_RE } from './emojiicons.js?v=202612191922';

const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'TITLE', 'NOSCRIPT']);
const skipEl = (el) => {
  for (let e = el; e && e !== document.body; e = e.parentElement) {
    if (SKIP.has(e.tagName) || e.namespaceURI === 'http://www.w3.org/2000/svg' || e.isContentEditable || (e.classList && e.classList.contains('no-ico'))) return true;
  }
  return false;
};
const test = (t) => { EMOJI_RE.lastIndex = 0; return EMOJI_RE.test(t); };

function swapText(node) {
  const text = node.nodeValue;
  if (!text || !test(text) || skipEl(node.parentElement)) return;
  const frag = document.createDocumentFragment();
  let last = 0; EMOJI_RE.lastIndex = 0; let m;
  while ((m = EMOJI_RE.exec(text))) {
    if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
    const sp = document.createElement('span');
    sp.className = 'ico emo';
    sp.setAttribute('role', 'img'); sp.setAttribute('aria-label', m[1]);
    sp.innerHTML = EMOJI_ICONS[m[1]];
    frag.appendChild(sp);
    last = m.index + m[0].length;
  }
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  node.parentNode.replaceChild(frag, node);
}
export function swapEmoji(root) {
  if (!root) return;
  if (root.nodeType === 3) { swapText(root); return; }
  if (root.nodeType !== 1 || skipEl(root)) return;
  const w = document.createTreeWalker(root, 4 /* text only */);
  const list = []; let n;
  while ((n = w.nextNode())) if (n.nodeValue && test(n.nodeValue)) list.push(n);
  list.forEach(swapText);
}

// ---------- long tips fold to two lines ----------
const FOLD_AT = 170;
const opened = new Set(); // remembered by their text, so a tip you opened stays open when the panel redraws
const keyOf = (el) => el.textContent.slice(0, 60);
function foldHints(root) {
  if (!root || root.nodeType !== 1) return;
  const hints = root.matches && root.matches('p.hint') ? [root] : [...root.querySelectorAll('p.hint')];
  for (const h of hints) {
    if (h.dataset.fold || h.querySelector('button, a, input, select, b.big')) continue;
    if (h.textContent.length < FOLD_AT) continue;
    h.dataset.fold = '1';
    h.classList.add('fold');
    if (opened.has(keyOf(h))) h.classList.add('open');
  }
}
document.addEventListener('click', (e) => {
  const h = e.target.closest && e.target.closest('p.hint.fold');
  if (!h) return;
  h.classList.toggle('open');
  const k = keyOf(h); if (h.classList.contains('open')) opened.add(k); else opened.delete(k);
});

// ---------- panels slide in when you switch tabs ----------
const TAB_SEL = '.tab, [data-apt], .seg button, .chip-btn, [data-gview], .gh-toggle';
document.addEventListener('click', (e) => {
  const t = e.target.closest && e.target.closest(TAB_SEL);
  if (!t) return;
  requestAnimationFrame(() => {
    const nav = t.closest('.tabs');
    let tgt = t.closest('.panel, .modal');
    if (!tgt && nav) { tgt = nav.nextElementSibling; while (tgt && !tgt.classList.contains('panel')) tgt = tgt.nextElementSibling; }
    if (!tgt) return;
    tgt.classList.remove('slide-in'); void tgt.offsetWidth; tgt.classList.add('slide-in');
  });
}, true);

let started = false;
export function startPolish() {
  if (started || typeof MutationObserver === 'undefined') return;
  started = true;
  swapEmoji(document.body); foldHints(document.body);
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') { swapText(m.target); continue; }
      m.addedNodes.forEach((n) => { if (n.isConnected) { swapEmoji(n); foldHints(n); } });
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}

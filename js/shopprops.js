// Upgrades you buy show up in the shop scene and grow as they level up.
// Each piece belongs to an upgrade and appears from a level. x, y, w are percent of the scene;
// b is roughly where the piece touches the floor, so cows walk in front of or behind it.
const O = '#6b4a3f';
const S = `stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const s1 = `stroke="${O}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"`;
const spark = (x, y, r = 3, c = '#ffd86b') => `<path d="M${x} ${y - r * 1.6} L${x + r * .45} ${y - r * .45} L${x + r * 1.6} ${y} L${x + r * .45} ${y + r * .45} L${x} ${y + r * 1.6} L${x - r * .45} ${y + r * .45} L${x - r * 1.6} ${y} L${x - r * .45} ${y - r * .45}Z" fill="${c}" ${s1}><animate attributeName="opacity" values="1;.3;1" dur="1.8s" repeatCount="indefinite"/></path>`;

// ---------- Welcome Bell ----------
const bell = () => `<svg viewBox="0 0 30 40"><path d="M15 1 V7" ${S}/><path d="M4 30 Q4 10 15 8 Q26 10 26 30 Z" fill="#f2c14e" ${S}/><path d="M8 26 Q8 14 14 12" stroke="#fff" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/><rect x="2" y="29" width="26" height="4" rx="2" fill="#e0a83a" ${S}/><circle cx="15" cy="36" r="3" fill="#e0a83a" ${S}/><path d="M15 4 q-6 -2 -9 2 M15 4 q6 -2 9 2" stroke="#ff8fb1" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const chalkboard = () => `<svg viewBox="0 0 40 52"><path d="M6 50 L12 6 M34 50 L28 6" ${S} fill="none"/><rect x="5" y="4" width="30" height="34" rx="4" fill="#a8774f" ${S}/><rect x="8" y="7" width="24" height="28" rx="2" fill="#3f5a4c" ${s1}/><text x="20" y="17" text-anchor="middle" font-size="6.5" font-weight="800" fill="#fff" font-family="sans-serif">BOOKS</text><text x="20" y="25" text-anchor="middle" font-size="5" fill="#ffd2e2" font-family="sans-serif">&amp; milk</text><path d="M15 29 q2.5 -3 5 0 q2.5 -3 5 0 q-2.5 4 -5 5 q-2.5 -1 -5 -5Z" fill="#ff8fb1"/></svg>`;
const pot = (c) => `<svg viewBox="0 0 26 34"><circle cx="8" cy="9" r="5" fill="${c}" ${s1}/><circle cx="18" cy="7" r="5" fill="#fff3a8" ${s1}/><circle cx="13" cy="13" r="5" fill="${c}" ${s1}/><circle cx="8" cy="9" r="1.6" fill="#fff"/><circle cx="18" cy="7" r="1.6" fill="#f2c14e"/><circle cx="13" cy="13" r="1.6" fill="#fff"/><path d="M6 17 Q13 22 20 17" stroke="#7cc47a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M5 19 H21 L18 33 H8Z" fill="#e58a62" ${S}/><rect x="4" y="18" width="18" height="4" rx="2" fill="#f2a27c" ${s1}/></svg>`;

// ---------- Comfy Cushions ----------
const cushion = (c, d) => `<svg viewBox="0 0 40 26"><ellipse cx="20" cy="22" rx="17" ry="3" fill="#6b4a3f" opacity=".15"/><path d="M4 12 Q2 4 10 4 Q20 1 30 4 Q38 4 36 12 Q38 21 30 21 Q20 24 10 21 Q2 21 4 12Z" fill="${c}" ${S}/><path d="M10 7 Q20 5 30 7" stroke="#fff" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/><circle cx="20" cy="13" r="2.2" fill="${d}" ${s1}/><path d="M20 13 L13 9 M20 13 L27 9 M20 13 L13 18 M20 13 L27 18" stroke="${d}" stroke-width="1.2" opacity=".7"/></svg>`;

// ---------- Tip Jar ----------
const jar = (lv) => {
  const fill = [0, 10, 17, 24][lv];
  const coins = Array.from({ length: lv * 3 }, (_, i) => `<ellipse cx="${10 + (i * 7) % 12}" cy="${42 - Math.floor(i / 2) * 3.4}" rx="3.6" ry="1.8" fill="#f6cf55" ${s1}/>`).join('');
  return `<svg viewBox="0 0 32 48"><rect x="7" y="6" width="18" height="5" rx="2" fill="${lv >= 3 ? '#f2c14e' : '#c9a27e'}" ${S}/><path d="M6 11 H26 Q29 11 29 16 V42 Q29 46 25 46 H7 Q3 46 3 42 V16 Q3 11 6 11Z" fill="#dff3ff" fill-opacity=".75" ${S}/>${coins}<path d="M7 16 V${44 - fill}" stroke="#fff" stroke-width="2" opacity=".8" stroke-linecap="round"/><rect x="8" y="22" width="16" height="9" rx="2" fill="#fff" ${s1}/><text x="16" y="29" text-anchor="middle" font-size="6" font-weight="800" fill="#e06b99" font-family="sans-serif">TIPS</text>${lv >= 3 ? `<path d="M10 9 q-5 -6 -8 -1 q3 4 8 1Z M22 9 q5 -6 8 -1 q-3 4 -8 1Z" fill="#ff8fb1" ${s1}/><circle cx="16" cy="9" r="2.4" fill="#ff8fb1" ${s1}/>${spark(28, 18, 2.4)}` : ''}</svg>`;
};

// ---------- Creamier Churn ----------
const ribbon = () => `<svg viewBox="0 0 30 34"><path d="M10 16 L5 32 L10 29 L13 33 L15 17Z M20 16 L25 32 L20 29 L17 33 L15 17Z" fill="#6fb8e8" ${s1}/><circle cx="15" cy="12" r="10" fill="#f6cf55" ${S}/><circle cx="15" cy="12" r="6.5" fill="#fff6d6" ${s1}/><path d="M15 8 l1.3 2.6 2.9 .4 -2.1 2 .5 2.9 -2.6 -1.4 -2.6 1.4 .5 -2.9 -2.1 -2 2.9 -.4Z" fill="#e0a03a"/></svg>`;
const crate = () => `<svg viewBox="0 0 44 40"><rect x="9" y="4" width="8" height="18" rx="3" fill="#fff" ${s1}/><rect x="10" y="1" width="6" height="4" rx="1.5" fill="#6fb8e8" ${s1}/><rect x="19" y="6" width="8" height="16" rx="3" fill="#fff" ${s1}/><rect x="20" y="3" width="6" height="4" rx="1.5" fill="#ff8fb1" ${s1}/><rect x="29" y="4" width="8" height="18" rx="3" fill="#fff" ${s1}/><rect x="30" y="1" width="6" height="4" rx="1.5" fill="#f6cf55" ${s1}/><rect x="3" y="16" width="38" height="22" rx="3" fill="#c98f5d" ${S}/><path d="M3 25 H41 M14 16 V38 M30 16 V38" stroke="${O}" stroke-width="1.4" opacity=".55"/><rect x="15" y="22" width="14" height="7" rx="2" fill="#fff" ${s1}/><text x="22" y="27.6" text-anchor="middle" font-size="5" font-weight="800" fill="${O}" font-family="sans-serif">MILK</text></svg>`;
const sparkles = () => `<svg viewBox="0 0 40 30">${spark(8, 18, 3.4)}${spark(22, 8, 4.4, '#fff3a8')}${spark(33, 20, 3, '#ffd2e2')}</svg>`;

// ---------- Reading Nook ----------
const chair = (lv) => `<svg viewBox="0 0 56 50"><ellipse cx="28" cy="46" rx="24" ry="3.5" fill="${O}" opacity=".15"/><path d="M11 44 V48 M45 44 V48" ${S}/><path d="M12 28 Q10 4 28 4 Q46 4 44 28Z" fill="#e88fb0" ${S}/><path d="M18 10 Q28 6 38 10" stroke="#fff" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/><path d="M8 28 Q8 22 14 23 H42 Q48 22 48 28 V42 Q48 45 45 45 H11 Q8 45 8 42Z" fill="#f4a9c4" ${S}/><rect x="2" y="24" width="10" height="20" rx="5" fill="#e88fb0" ${S}/><rect x="44" y="24" width="10" height="20" rx="5" fill="#e88fb0" ${S}/><path d="M14 31 Q28 27 42 31" stroke="${O}" stroke-width="1.4" fill="none" opacity=".5"/>${lv >= 3 ? `<rect x="22" y="13" width="13" height="11" rx="4" fill="#fff3a8" ${s1} transform="rotate(-8 28 18)"/><path d="M25 18 q3 -3 6 0" stroke="#e06b99" stroke-width="1.4" fill="none"/><path d="M14 30 L22 27 L30 30 L22 33Z" fill="#6fb8e8" ${s1}/><path d="M22 27 V33" ${s1}/>` : ''}</svg>`;
const lamp = () => `<svg viewBox="0 0 26 70"><path d="M5 22 L9 4 H17 L21 22Z" fill="#fff3a8" ${S}/><path d="M7 22 Q13 26 19 22" fill="none" stroke="#e6b94a" stroke-width="1.6"/><ellipse cx="13" cy="30" rx="12" ry="7" fill="#ffe9a8" opacity=".45"/><path d="M13 22 V64" ${S}/><ellipse cx="13" cy="65" rx="8" ry="3" fill="#b48ae6" ${S}/></svg>`;
const rug = () => `<svg viewBox="0 0 80 22"><ellipse cx="40" cy="11" rx="38" ry="9.5" fill="#b9a3ec" ${S}/><ellipse cx="40" cy="11" rx="29" ry="6.5" fill="#d8c8f6" ${s1}/><ellipse cx="40" cy="11" rx="18" ry="3.6" fill="#fff" opacity=".6"/></svg>`;

// ---------- Cosy Fireplace ----------
const fire = (big) => `<g><path d="M${big ? '14 44 Q10 32 18 24 Q18 30 22 31 Q20 20 28 14 Q28 24 33 26 Q36 22 35 18 Q42 28 38 38 Q36 44 32 44Z' : '17 44 Q14 36 20 30 Q21 35 24 35 Q23 27 28 22 Q29 30 33 31 Q37 37 34 44Z'}" fill="#ff9a4a" ${s1}><animateTransform attributeName="transform" type="scale" values="1 1;1 1.06;1 1" dur="1.2s" repeatCount="indefinite" additive="sum"/></path><path d="M20 44 Q19 37 24 34 Q24 38 27 38 Q28 33 31 31 Q34 38 31 44Z" fill="#ffd86b"/></g>`;
const fireplace = (lv) => `<svg viewBox="0 0 56 64"><ellipse cx="28" cy="61" rx="25" ry="3" fill="${O}" opacity=".15"/><rect x="4" y="12" width="48" height="48" rx="6" fill="#e9a07a" ${S}/><path d="M4 26 H52 M4 40 H52 M16 12 V26 M40 12 V26 M28 26 V40 M12 40 V60 M44 40 V60" stroke="#c97a56" stroke-width="1.4"/><rect x="1" y="7" width="54" height="8" rx="3" fill="#a8774f" ${S}/><path d="M13 60 V36 Q13 24 28 24 Q43 24 43 36 V60Z" fill="#4a3030" ${S}/><rect x="15" y="52" width="26" height="5" rx="2.5" fill="#a8774f" ${s1}/>${fire(lv >= 2)}${lv >= 2 ? `<path d="M3 15 Q10 21 16 15 Q22 21 28 15 Q34 21 40 15 Q46 21 53 15" fill="none" stroke="#7cc47a" stroke-width="3.4" stroke-linecap="round"/><circle cx="10" cy="18" r="1.8" fill="#ff6b8a"/><circle cx="28" cy="18" r="1.8" fill="#f6cf55"/><circle cx="46" cy="18" r="1.8" fill="#6fb8e8"/><path d="M10 1 h6 v6 h-6Z" fill="#fff" ${s1}/><path d="M38 1 q4 -2 8 0 v6 h-8Z" fill="#ff8fb1" ${s1}/>` : ''}</svg>`;
const logs = () => `<svg viewBox="0 0 34 30"><path d="M3 12 H31 L28 28 H6Z" fill="#c98f5d" ${S}/><path d="M5 18 H29 M6 23 H28" stroke="${O}" stroke-width="1.2" opacity=".5"/><rect x="5" y="4" width="22" height="7" rx="3.5" fill="#a8774f" ${s1} transform="rotate(-10 16 7)"/><circle cx="26" cy="5" r="3" fill="#e8c59a" ${s1}/><rect x="9" y="2" width="20" height="7" rx="3.5" fill="#b9875c" ${s1} transform="rotate(12 18 5)"/><circle cx="9" cy="3" r="3" fill="#e8c59a" ${s1}/></svg>`;

// ---------- Storytime Hour ----------
const easel = (lv) => `<svg viewBox="0 0 46 56"><path d="M10 54 L20 4 M36 54 L26 4 M23 30 V54" ${S} fill="none"/><path d="M5 12 H41 V38 H5Z" fill="#fffaf0" ${S}/><path d="M23 12 V38" ${s1}/><path d="M8 16 Q15 14 20 16 M8 20 Q15 18 20 20 M26 16 Q33 14 38 16" stroke="${O}" stroke-width="1" opacity=".5" fill="none"/><circle cx="32" cy="26" r="5" fill="#ffd86b" ${s1}/><path d="M8 32 Q12 24 16 30 Q18 27 20 32Z" fill="#9fd88a" ${s1}/><rect x="3" y="37" width="40" height="4" rx="2" fill="#a8774f" ${s1}/>${lv >= 2 ? `<path d="M2 4 Q23 12 44 4" fill="none" ${s1}/><path d="M7 6 L10 12 L13 7Z" fill="#ff8fb1" ${s1}/><path d="M17 8 L20 14 L23 9Z" fill="#6fb8e8" ${s1}/><path d="M26 9 L29 14 L32 8Z" fill="#f6cf55" ${s1}/><path d="M35 7 L38 12 L41 6Z" fill="#9fd88a" ${s1}/>` : ''}</svg>`;
const bookpile = () => `<svg viewBox="0 0 30 34"><rect x="3" y="24" width="24" height="7" rx="2" fill="#6fb8e8" ${s1}/><rect x="5" y="17" width="20" height="7" rx="2" fill="#ff8fb1" ${s1}/><rect x="4" y="10" width="22" height="7" rx="2" fill="#9fd88a" ${s1}/><path d="M7 20.5 H23 M7 13.5 H23 M6 27.5 H24" stroke="#fff" stroke-width="1.2" opacity=".7"/>${spark(15, 5, 3.4)}</svg>`;

// ---------- Reading Glasses Rack ----------
const GL = ['#ff8fb1', '#6fb8e8', '#f6cf55', '#b48ae6', '#9fd88a', '#ff9a4a'];
const specs = (x, y, c) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="0" r="3.4" fill="#fff" fill-opacity=".7" stroke="${c}" stroke-width="2"/><circle cx="9" cy="0" r="3.4" fill="#fff" fill-opacity=".7" stroke="${c}" stroke-width="2"/><path d="M3.4 0 H5.6" stroke="${c}" stroke-width="2"/></g>`;
const rack = (lv) => {
  const n = lv * 2; const spots = [[7, 12], [19, 12], [7, 24], [19, 24], [7, 36], [19, 36]];
  return `<svg viewBox="0 0 38 72"><ellipse cx="19" cy="69" rx="12" ry="3" fill="#6fb8e8" ${S}/><path d="M19 66 V46" ${S}/><rect x="3" y="4" width="32" height="44" rx="6" fill="#fffaf0" ${S}/><path d="M3 18 H35 M3 30 H35" stroke="${O}" stroke-width="1.2" opacity=".35"/><circle cx="19" cy="2" r="3" fill="#ff8fb1" ${s1}/>${spots.slice(0, n).map(([x, y], i) => specs(x - 1, y, GL[i])).join('')}</svg>`;
};

// ---------- Bakery display case (a Coffee Rush prize, from café day 25) ----------
const bakery = () => `<svg viewBox="0 0 60 50"><ellipse cx="30" cy="47" rx="27" ry="3" fill="${O}" opacity=".15"/>
  <rect x="4" y="30" width="52" height="16" rx="3" fill="#f3b8cf" ${S}/><path d="M4 36 H56" stroke="#fff" stroke-width="2" opacity=".7"/>
  <path d="M8 46 V48 M52 46 V48" ${S}/>
  <path d="M6 30 V10 Q6 6 10 6 H50 Q54 6 54 10 V30Z" fill="#e6f6ff" fill-opacity=".75" ${S}/>
  <path d="M6 19 H54" ${s1}/>
  <path d="M10 17 Q10 12 15 12 Q20 12 20 17Z" fill="#f2c27a" ${s1}/><path d="M12 14 L14 17 M16 13 L17 17" stroke="#c98a3e" stroke-width="1"/>
  <rect x="24" y="12" width="10" height="5" rx="1.5" fill="#ffd6e2" ${s1}/><path d="M24 13.5 H34" stroke="#fff" stroke-width="1.4"/><circle cx="29" cy="11" r="1.6" fill="#ff5c7a"/>
  <path d="M38 17 Q38 11 44 11 Q50 11 50 17Z" fill="#8a5a3a" ${s1}/><path d="M40 13 Q44 15 48 13" stroke="#fff" stroke-width="1.2" fill="none"/>
  ${[11, 19, 27].map((x) => `<circle cx="${x}" cy="26" r="3.2" fill="#f6cf55" ${s1}/><circle cx="${x}" cy="26" r="1.2" fill="#fff3d6"/>`).join('')}
  <path d="M33 28 Q33 22 38 22 Q43 22 43 28Z" fill="#c9b2f0" ${s1}/><path d="M45 28 Q45 23 49.5 23 Q54 23 52 28Z" fill="#9fe3c4" ${s1}/>
  <path d="M9 9 L15 9" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
  <rect x="20" y="1" width="20" height="6" rx="3" fill="#fff" ${s1}/><text x="30" y="5.6" text-anchor="middle" font-size="4.4" font-weight="800" fill="${O}" font-family="sans-serif">BAKERY</text></svg>`;

const tv = (lv = 1) => `<svg viewBox="0 0 40 40"><ellipse cx="20" cy="38" rx="14" ry="2" fill="${O}" opacity=".15"/>${lv >= 3 ? `<path d="M14 6 L20 11 L27 3" fill="none" ${s1}/><circle cx="27" cy="3" r="1.6" fill="#ff8fb1" ${s1}/>` : ''}<rect x="3" y="10" width="34" height="23" rx="5" fill="${lv >= 2 ? '#ffc2d9' : '#c9a27a'}" ${S}/><rect x="7" y="13" width="22" height="17" rx="3" fill="#bfe6ff" ${s1}/><path d="M10 26 q3 -6 6 0 M18 19 h8 M18 23 h6" stroke="#ff6b8a" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="33" cy="16" r="1.6" fill="#fff" ${s1}/><circle cx="33" cy="22" r="1.6" fill="#fff" ${s1}/><path d="M11 33 L9 37 M29 33 L31 37" ${S}/></svg>`;
export const PIECES = [
  { up: 'tvad', lv: 1, x: 76, y: 58, w: 11, b: 70, svg: tv },
  { up: 'nook', lv: 3, x: 47, y: 76, w: 23, b: 70, svg: rug },
  { up: 'bell', lv: 1, x: 74.5, y: 14, w: 6, b: 30, svg: bell },
  { up: 'bell', lv: 2, x: 87.5, y: 57, w: 9, b: 71, svg: chalkboard },
  { up: 'bell', lv: 3, x: 73, y: 50, w: 6, b: 61, svg: pot.bind(null, '#ff8fb1') },
  { up: 'bell', lv: 3, x: 94, y: 50, w: 5, b: 61, svg: pot.bind(null, '#b48ae6') },
  { up: 'fireplace', lv: 1, x: 37, y: 52, w: 14, b: 79, svg: fireplace },
  { up: 'fireplace', lv: 3, x: 50.5, y: 64, w: 7, b: 80, svg: logs },
  { up: 'nook', lv: 1, x: 58, y: 61, w: 14, b: 82, svg: chair },
  { up: 'nook', lv: 2, x: 71, y: 52, w: 5, b: 81, svg: lamp },
  { up: 'glasses', lv: 1, x: 27.5, y: 55, w: 7, b: 79, svg: rack },
  { up: 'churn', lv: 1, x: 30.5, y: 78, w: 6, b: 99, svg: ribbon },
  { up: 'churn', lv: 2, x: 34, y: 86, w: 9, b: 98, svg: crate },
  { up: 'churn', lv: 3, x: 23, y: 69, w: 10, b: 99, svg: sparkles },
  { up: 'cushions', lv: 1, x: 43, y: 84, w: 9, b: 92, svg: cushion.bind(null, '#9fd8c4', '#5aa98a') },
  { up: 'cushions', lv: 2, x: 53, y: 87, w: 9, b: 95, svg: cushion.bind(null, '#ffc2d9', '#e06b99') },
  { up: 'cushions', lv: 3, x: 63, y: 84, w: 9, b: 92, svg: cushion.bind(null, '#fff3a8', '#e0a03a') },
  { up: 'cushions', lv: 4, x: 48, y: 75.5, w: 8, b: 83, svg: cushion.bind(null, '#d8c8f6', '#8a6fd1') },
  { up: 'storytime', lv: 1, x: 72, y: 76, w: 10, b: 99, svg: easel },
  { up: 'storytime', lv: 3, x: 74, y: 89, w: 6, b: 100, svg: bookpile },
  { up: 'tip', lv: 1, x: 19.5, y: 74.5, w: 4.5, b: 74, svg: jar },
  { up: 'bakery', lv: 1, x: 13.5, y: 58.5, w: 13, b: 70, svg: bakery },
];

// Small picture of an upgrade at a level, for its card in the Upgrades panel.
export const PROP_ICON = {
  bell: (l) => (l >= 2 ? chalkboard() : bell()),
  cushions: () => cushion('#ffc2d9', '#e06b99'),
  tip: (l) => jar(Math.max(1, l)),
  churn: (l) => (l >= 2 ? crate() : ribbon()),
  nook: (l) => chair(Math.max(1, l)),
  fireplace: (l) => fireplace(Math.max(1, l)),
  storytime: (l) => easel(Math.max(1, l)),
  glasses: (l) => rack(Math.max(1, l)),
  bakery: () => bakery(),
  tvad: (l) => tv(Math.max(1, l)),
};

// Every piece gets a stable key so a player's own arrangement can be saved.
PIECES.forEach((p, i) => { p.k = `${p.up}${p.lv}${PIECES.slice(0, i).filter((q) => q.up === p.up && q.lv === p.lv).length || ''}`; });

// Draw the pieces for the current upgrade levels into the shop scene.
// pos holds pieces the player has moved: { key: { x, y } }.
export function renderShopProps(levels, host, pos = {}) {
  let box = host.querySelector('.props');
  if (!box) { box = document.createElement('div'); box.className = 'props'; host.insertBefore(box, host.querySelector('.cows')); }
  const key = JSON.stringify([levels, pos]);
  if (box.dataset.key === key) return;
  const before = box.dataset.key ? JSON.parse(box.dataset.key)[0] : null;
  box.dataset.key = key;
  box.innerHTML = PIECES.filter((p) => (levels[p.up] || 0) >= p.lv).map((p) => {
    const lv = levels[p.up] || 0;
    const fresh = before && (before[p.up] || 0) < lv;
    const at = pos[p.k] || p;
    const b = p.b + (at.y - p.y);
    return `<div class="prop${fresh ? ' pop' : ''}" data-prop="${p.k}" style="left:${at.x}%;top:${at.y}%;width:${p.w}%;z-index:${Math.max(1, Math.round(b * 2) - 1)}">${p.svg(lv)}</div>`;
  }).join('');
}

// Arrange mode: drag pieces around the scene. onMove(key, {x, y}) saves a new spot.
export function startArrange(host, pos, onMove) {
  host.classList.add('arranging');
  const box = host.querySelector('.props');
  let drag = null;
  const down = (e) => {
    const el = e.target.closest('.prop'); if (!el) return;
    e.preventDefault();
    const r = host.getBoundingClientRect();
    drag = { el, r, k: el.dataset.prop, sx: e.clientX, sy: e.clientY, x: parseFloat(el.style.left), y: parseFloat(el.style.top), w: parseFloat(el.style.width), h: el.offsetHeight / r.height * 100 };
    el.classList.add('dragging'); el.setPointerCapture?.(e.pointerId);
  };
  const move = (e) => {
    if (!drag) return;
    const { r } = drag;
    drag.nx = Math.max(-1, Math.min(101 - drag.w, drag.x + (e.clientX - drag.sx) / r.width * 100));
    drag.ny = Math.max(4, Math.min(100 - drag.h * 0.6, drag.y + (e.clientY - drag.sy) / r.height * 100));
    drag.el.style.left = drag.nx + '%'; drag.el.style.top = drag.ny + '%';
  };
  const up = () => {
    if (!drag) return;
    drag.el.classList.remove('dragging');
    if (drag.nx != null) onMove(drag.k, { x: +drag.nx.toFixed(1), y: +drag.ny.toFixed(1) });
    drag = null;
  };
  box.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  return () => { host.classList.remove('arranging'); box.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
}

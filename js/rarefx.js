// Rare cow visits: each rare cow brings its own little effect while it's in the shop,
// a burst of magic at the door when it arrives, and a small extra tip at the counter.
const O = '#6b4a3f';
const flower = (c) => `<svg viewBox="0 0 20 20">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="10" cy="5" rx="3.4" ry="4.4" fill="${c}" stroke="${O}" stroke-width="1" transform="rotate(${a} 10 10)"/>`).join('')}<circle cx="10" cy="10" r="2.8" fill="#ffe07a" stroke="${O}" stroke-width="1"/></svg>`;
const bee = `<svg viewBox="0 0 24 20"><ellipse cx="9" cy="5" rx="4.4" ry="3.2" fill="#fff" fill-opacity=".85" stroke="${O}" stroke-width="1"/><ellipse cx="15" cy="5" rx="4.4" ry="3.2" fill="#fff" fill-opacity=".85" stroke="${O}" stroke-width="1"/><ellipse cx="12" cy="12" rx="8" ry="5.6" fill="#ffd34d" stroke="${O}" stroke-width="1.4"/><path d="M10 7 V17 M14 7 V17" stroke="${O}" stroke-width="2"/><circle cx="18" cy="11" r="1" fill="${O}"/></svg>`;
const puff = `<svg viewBox="0 0 30 18"><path d="M6 16 Q0 16 2 10 Q2 5 8 6 Q10 0 16 2 Q22 0 23 6 Q30 6 28 12 Q28 16 22 16Z" fill="#fff" stroke="${O}" stroke-width="1.2"/></svg>`;
const rainbow = `<svg viewBox="0 0 60 30">${['#ff8fa3', '#ffb36b', '#ffe07a', '#9fdc8a', '#7cc8f0', '#b49af0'].map((c, i) => `<path d="M${4 + i * 3} 30 A${26 - i * 3} ${26 - i * 3} 0 0 1 ${56 - i * 3} 30" stroke="${c}" stroke-width="3.2" fill="none"/>`).join('')}</svg>`;
const petal = (c) => `<svg viewBox="0 0 10 14"><path d="M5 0 Q10 6 5 14 Q0 6 5 0Z" fill="${c}" stroke="${O}" stroke-width=".8"/></svg>`;
const star = (c) => `<svg viewBox="0 0 20 20"><path d="M10 0 Q10 10 20 10 Q10 10 10 20 Q10 10 0 10 Q10 10 10 0Z" fill="${c}"/></svg>`;

// Each effect: html that rides along on the cow, and the colours of its arrival burst.
export const RARE_FX = {
  highland: { tip: 1, burst: ['#ff9ec4', '#ffe07a', '#b49af0'],
    html: `<div class="rfx-orbit">${['#ff9ec4', '#b49af0', '#ffe07a'].map((c, i) => `<i style="--i:${i}">${flower(c)}</i>`).join('')}</div>` },
  cloud: { tip: 1.5, burst: ['#ffffff', '#7cc8f0', '#ff8fa3', '#ffe07a'],
    html: `<div class="rfx-rainbow">${rainbow}</div><div class="rfx-trail">${[0, 1, 2].map((i) => `<i style="--i:${i}">${puff}</i>`).join('')}</div>` },
  bee: { tip: 1.5, burst: ['#ffd34d', '#ffffff', '#ffb36b'],
    html: `<div class="rfx-orbit bees">${[0, 1].map((i) => `<i style="--i:${i}">${bee}</i>`).join('')}</div>` },
  marigold: { tip: 3, burst: ['#f59a2a', '#ffc44d', '#e06b99'],
    html: `<div class="rfx-fall">${[0, 1, 2, 3, 4].map((i) => `<i style="--i:${i}">${petal(i % 2 ? '#f59a2a' : '#ffc44d')}</i>`).join('')}</div><div class="rfx-glow marigold"></div>` },
  golden: { tip: 5, burst: ['#ffe07a', '#fff3a6', '#f7c948', '#ffffff'], lucky: true,
    html: `<div class="rfx-beam"></div><div class="rfx-glow golden"></div><div class="rfx-orbit sparks">${[0, 1, 2, 3].map((i) => `<i style="--i:${i}">${star(i % 2 ? '#fff' : '#ffe07a')}</i>`).join('')}</div>` },
};
RARE_FX.pig = { tip: 5, burst: ['#ffc4cf', '#ff8fb1', '#fff3a6', '#ffffff'],
  html: `<div class="rfx-orbit">${[0, 1, 2].map((i) => `<i style="--i:${i}"><svg viewBox="0 0 20 20"><path d="M10 17 C0 10 4 2 10 7 C16 2 20 10 10 17Z" fill="${['#ff8fb1', '#ffc4cf', '#ffd36e'][i]}" stroke="${O}" stroke-width="1"/></svg></i>`).join('')}</div><div class="rfx-glow ultra-pig"></div>` };
RARE_FX.penguin = { tip: 5, burst: ['#ffffff', '#b9dcf7', '#d9ccff', '#8cc4f2'],
  html: `<div class="rfx-fall">${[0, 1, 2, 3, 4].map((i) => `<i style="--i:${i}"><svg viewBox="0 0 20 20" stroke="${i % 2 ? '#8cc4f2' : '#d9ccff'}" stroke-width="2" stroke-linecap="round"><path d="M10 1 V19 M2 5.5 L18 14.5 M2 14.5 L18 5.5"/></svg></i>`).join('')}</div><div class="rfx-glow ultra-penguin"></div>` };
export const rareTip = (id) => (RARE_FX[id] ? RARE_FX[id].tip : 0);

// A ring of sparkles at (x, y)% of the scene, in the cow's colours.
export function arrivalBurst(host, x, y, colors) {
  const b = document.createElement('div');
  b.className = 'rfx-burst';
  b.style.left = x + '%';
  b.style.top = y + '%';
  b.innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}deg;--d:${(i % 3) * 0.06}s">${star(colors[i % colors.length])}</i>`).join('');
  host.appendChild(b);
  setTimeout(() => b.remove(), 1500);
}

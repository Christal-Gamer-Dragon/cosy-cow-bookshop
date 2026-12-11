// Checkout counter designs for the shop. Each is drawn in a 100 x 110 box, sitting on the floor
// in the bottom-left corner of the shop, with the till on top.
import { heart } from './cowstyles.js?v=202612111516';

import { bluify, BLUE } from './midnight.js?v=202612111516';
const OUT = '#6b4a3f';
const st = (w = 2.5) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round"`;

function till(body, screen, accent) {
  return `<g>
    <path d="M30 40 L34 18 H70 L74 40Z" fill="${body}" ${st(2.4)}/>
    <rect x="38" y="21" width="28" height="9" rx="2" fill="${screen}" ${st(1.8)}/>
    <text x="52" y="28.4" text-anchor="middle" font-size="7" font-weight="800" fill="${OUT}" font-family="Sour Gummy, sans-serif">$</text>
    ${[0, 1, 2].map((i) => `<circle cx="${42 + i * 10}" cy="35" r="2.4" fill="${accent}" ${st(1.2)}/>`).join('')}
    <path d="M40 18 V10 H52 V18" fill="#fff" ${st(1.6)}/><path d="M43 13 H49 M43 15.5 H48" stroke="${OUT}" stroke-width="1" opacity=".5"/>
  </g>`;
}

function bell(x) {
  return `<g class="counter-bell" transform="translate(${x} 36)"><path d="M-6 4 Q-6 -5 0 -5 Q6 -5 6 4Z" fill="#ffd86b" ${st(1.6)}/><rect x="-8" y="3" width="16" height="3" rx="1.5" fill="#c9a24a" ${st(1.3)}/><circle cy="-6.5" r="1.6" fill="#ffd86b" ${st(1.2)}/></g>`;
}

export const COUNTERS = {
  basic: {
    name: 'Classic wooden counter',
    price: 0,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet">
      <path d="M30 40 L32 18 H72 L74 40Z" fill="#f48fb1" ${st(2.6)}/>
      <rect x="40" y="22" width="24" height="8" rx="2" fill="#fff" ${st(1.6)}/>
      <rect x="0" y="40" width="100" height="70" rx="8" fill="#d9a066" ${st(2.8)}/>
      <path d="M4 47 H96" stroke="#f0c98f" stroke-width="5" stroke-linecap="round"/>
      <path d="M4 70 H96 M4 90 H96" stroke="#b9824d" stroke-width="2" opacity=".6"/>
      </svg>`,
  },
  cozy: {
    name: 'Cosy gingham counter',
    price: 0,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet"><defs>
      <pattern id="cgg" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#fff"/><rect width="5" height="10" fill="#ff8fb1" opacity=".5"/><rect width="10" height="5" fill="#ff8fb1" opacity=".5"/></pattern></defs>
      ${till('#bfe8d8', '#f4fff9', '#ff8fb1')}${bell(84)}
      <g transform="translate(10 30)"><rect x="0" y="4" width="14" height="6" rx="1.5" fill="#b9a3ec" ${st(1.4)}/><rect x="2" y="-2" width="12" height="6" rx="1.5" fill="#ffd86b" ${st(1.4)}/></g>
      <rect x="0" y="40" width="100" height="12" rx="4" fill="#e3ad74" ${st(2.6)}/><path d="M3 44 H97" stroke="#f6d3a4" stroke-width="3"/>
      <rect x="4" y="52" width="92" height="58" fill="url(#cgg)" ${st(2.6)}/>
      <rect x="4" y="52" width="92" height="7" fill="#ff8fb1" opacity=".6"/>
      <ellipse cx="50" cy="80" rx="20" ry="15" fill="#fff" ${st(2.2)}/>${heart(50, 80, 18, '#ff8fb1', OUT)}
      </svg>`,
  },
  milk: {
    name: 'Cow-print counter',
    price: 1000,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet">
      ${till('#ffc9d9', '#fff', '#9fd8c4')}${bell(84)}
      <g transform="translate(14 22)"><path d="M0 18 V6 L5 0 H11 L16 6 V18Z" fill="#fff" ${st(1.6)}/><rect x="0" y="9" width="16" height="5" fill="#9fd8c4"/><path d="M5 0 L8 -3 L11 0" fill="#fff" ${st(1.3)}/></g>
      <rect x="0" y="40" width="100" height="12" rx="4" fill="#ff8fb1" ${st(2.6)}/><path d="M3 44 H97" stroke="#ffc9d9" stroke-width="3"/>
      <rect x="4" y="52" width="92" height="58" fill="#fff" ${st(2.6)}/>
      <path d="M8 58 C18 54 26 62 22 70 C18 78 8 74 8 66Z M60 60 C70 56 80 62 76 72 C72 80 60 76 58 68Z M30 86 C38 82 46 88 42 96 C38 104 28 100 28 92Z M82 92 C88 88 94 92 92 100 C88 106 80 102 82 96Z" fill="${OUT}"/>
      <ellipse cx="58" cy="94" rx="12" ry="7" fill="#ffc9d9" ${st(1.8)}/><ellipse cx="54" cy="94" rx="1.6" ry="2.2" fill="#c96a84"/><ellipse cx="62" cy="94" rx="1.6" ry="2.2" fill="#c96a84"/>
      </svg>`,
  },
  cake: {
    name: 'Strawberry shortcake counter',
    price: 1500,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet">
      ${till('#fff6e6', '#ffe3ec', '#ff5c7a')}
      ${[[12, 34], [84, 34]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 -6 C-7 -6 -7 3 0 8 C7 3 7 -6 0 -6Z" fill="#ff5c7a" ${st(1.5)}/><path d="M-3 -6 L0 -9 L3 -6Z" fill="#6cc46c"/></g>`).join('')}
      <path d="M0 44 Q0 38 6 38 H94 Q100 38 100 44 V50 Q94 56 88 50 Q82 58 76 50 Q70 56 64 50 Q58 58 52 50 Q46 56 40 50 Q34 58 28 50 Q22 56 16 50 Q10 58 4 50 L0 52Z" fill="#fffaf0" ${st(2.4)}/>
      <rect x="4" y="52" width="92" height="58" fill="#f6d39a" ${st(2.6)}/>
      <rect x="4" y="68" width="92" height="7" fill="#fffaf0"/><rect x="4" y="90" width="92" height="7" fill="#fffaf0"/>
      ${[16, 40, 64, 88].map((x) => `<circle cx="${x}" cy="71.5" r="3.4" fill="#ff5c7a" ${st(1.2)}/>`).join('')}
      ${[28, 52, 76].map((x) => `<circle cx="${x}" cy="93.5" r="3.4" fill="#ff5c7a" ${st(1.2)}/>`).join('')}
      <path d="M4 68 H96 M4 75 H96 M4 90 H96 M4 97 H96" stroke="${OUT}" stroke-width="1.4" opacity=".6"/>
      <rect x="4" y="52" width="92" height="58" fill="none" ${st(2.6)}/>
      </svg>`,
  },
  peach: {
    name: 'Peachy keen counter',
    price: 2000,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet">
      ${till('#ffd1b8', '#fff4ec', '#ff9f7a')}${bell(84)}
      <g transform="translate(14 32)"><circle r="7" fill="#ffb38f" ${st(1.5)}/><path d="M0 -7 Q2 -1 0 6" stroke="#e98a6a" stroke-width="1.2" fill="none"/><path d="M0 -7 C4 -12 9 -10 8 -8 C6 -6 2 -6 0 -7Z" fill="#8fd16f" ${st(1.1)}/></g>
      <rect x="0" y="40" width="100" height="12" rx="4" fill="#ff9f7a" ${st(2.6)}/><path d="M3 44 H97" stroke="#ffd1b8" stroke-width="3"/>
      <rect x="4" y="52" width="92" height="58" fill="#ffe6d6" ${st(2.6)}/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${4 + i * 11.5}" y="52" width="5.75" height="58" fill="#ffd1b8"/>`).join('')}
      <circle cx="50" cy="81" r="15" fill="#ffb38f" ${st(2.2)}/><path d="M50 66 Q55 80 50 96" stroke="#e98a6a" stroke-width="2" fill="none"/>
      <path d="M50 66 C56 58 66 60 64 64 C60 68 54 68 50 66Z" fill="#8fd16f" ${st(1.5)}/>
      <ellipse cx="43" cy="84" rx="3" ry="1.8" fill="#ff7f8f" opacity=".6"/><ellipse cx="57" cy="84" rx="3" ry="1.8" fill="#ff7f8f" opacity=".6"/>
      <circle cx="45" cy="79" r="1.4" fill="${OUT}"/><circle cx="55" cy="79" r="1.4" fill="${OUT}"/><path d="M48 83 Q50 85 52 83" stroke="${OUT}" stroke-width="1.2" fill="none"/>
      <rect x="4" y="52" width="92" height="58" fill="none" ${st(2.6)}/>
      </svg>`,
  },
  blueberry: {
    name: 'Blueberry muffin counter',
    price: 2500,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet">
      ${till('#c9d6ff', '#f2f5ff', '#6f86d6')}
      <g transform="translate(84 30)"><path d="M-8 4 H8 L6 12 H-6Z" fill="#f6d39a" ${st(1.4)}/><path d="M-9 4 Q-9 -6 0 -6 Q9 -6 9 4Z" fill="#f2dcb0" ${st(1.4)}/><circle cx="-3" cy="-1" r="1.8" fill="#4b5ba8"/><circle cx="3" cy="0" r="1.8" fill="#4b5ba8"/><circle cx="0" cy="-4" r="1.6" fill="#4b5ba8"/></g>
      <rect x="0" y="40" width="100" height="12" rx="4" fill="#8fa3ec" ${st(2.6)}/><path d="M3 44 H97" stroke="#c9d6ff" stroke-width="3"/>
      <rect x="4" y="52" width="92" height="58" fill="#eef2ff" ${st(2.6)}/>
      <path d="M4 52 ${Array.from({ length: 9 }, () => 'q5.1 8 10.2 0').join(' ')} V52Z" fill="#c9d6ff" ${st(1.4)}/>
      ${[[18, 74], [36, 90], [64, 72], [82, 92], [50, 100], [22, 98], [78, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5e72c4" ${st(1.4)}/><path d="M${x - 1.6} ${y - 3.4} l1.6 1.2 1.6 -1.2" stroke="#2f3b77" stroke-width="1" fill="none"/>`).join('')}
      ${heart(50, 80, 14, '#ff8fb1', OUT)}
      </svg>`,
  },
  lemon: {
    name: 'Lemon drop counter',
    price: 3000,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet">
      ${till('#fff1a8', '#fffbe0', '#9fd88a')}${bell(84)}
      <g transform="translate(14 32)"><ellipse rx="8" ry="6" fill="#ffe45c" ${st(1.5)}/><path d="M-8 0 l-2.5 0 M8 0 l2.5 0" stroke="${OUT}" stroke-width="1.6" stroke-linecap="round"/></g>
      <rect x="0" y="40" width="100" height="12" rx="4" fill="#ffd84a" ${st(2.6)}/><path d="M3 44 H97" stroke="#fff1a8" stroke-width="3"/>
      <rect x="4" y="52" width="92" height="58" fill="#fffbe0" ${st(2.6)}/>
      ${[[24, 81], [76, 81]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="13" fill="#ffe45c" ${st(2)}/><circle r="10" fill="#fff6b8"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 0 L${(9 * Math.cos((a + 8) * Math.PI / 180)).toFixed(1)} ${(9 * Math.sin((a + 8) * Math.PI / 180)).toFixed(1)} A9 9 0 0 1 ${(9 * Math.cos((a + 52) * Math.PI / 180)).toFixed(1)} ${(9 * Math.sin((a + 52) * Math.PI / 180)).toFixed(1)}Z" fill="#ffe45c" opacity=".8"/>`).join('')}</g>`).join('')}
      ${heart(50, 82, 16, '#9fd88a', OUT)}
      </svg>`,
  },
  watermelon: {
    name: 'Watermelon slice counter',
    price: 4000,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet">
      ${till('#ffb3c2', '#fff0f3', '#5fbf6a')}${bell(84)}
      <g transform="translate(14 34)"><path d="M-9 -4 A9 9 0 0 0 9 -4Z" fill="#ff6f8a" ${st(1.4)}/><path d="M-9 -4 A9 9 0 0 0 9 -4" stroke="#5fbf6a" stroke-width="2" fill="none"/><circle cx="-3" cy="0" r=".9" fill="${OUT}"/><circle cx="3" cy="0" r=".9" fill="${OUT}"/></g>
      <rect x="0" y="40" width="100" height="12" rx="4" fill="#5fbf6a" ${st(2.6)}/><path d="M3 44 H97" stroke="#a8e0a0" stroke-width="3"/>
      <rect x="4" y="52" width="92" height="7" fill="#fff6e6"/>
      <rect x="4" y="59" width="92" height="51" fill="#ff7f97"/>
      ${[[14, 70], [30, 84], [46, 68], [62, 90], [78, 72], [88, 98], [20, 100], [54, 104]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.6" fill="${OUT}"/>`).join('')}
      <rect x="4" y="52" width="92" height="58" fill="none" ${st(2.6)}/><path d="M4 59 H96" stroke="${OUT}" stroke-width="1.4" opacity=".5"/>
      </svg>`,
  },
  katrina: {
    name: 'Katrina velvet counter',
    price: 6000,
    svg: () => `<svg viewBox="0 0 100 110" preserveAspectRatio="xMidYMax meet">
      ${till('#4a2a66', '#e8d3ff', '#b79ad6')}
      <g transform="translate(86 24)"><circle r="9" fill="#fff3b0" opacity=".3"/><rect x="-3" y="0" width="6" height="14" rx="1.5" fill="#f3eaff" ${st(1.4)}/><path d="M0 -8 C-4 -3 -2 0 0 0 C2 0 4 -3 0 -8Z" fill="#ffd86b" ${st(1.1)}/><ellipse cx="0" cy="15" rx="6" ry="2" fill="#2e2236"/></g>
      <path d="M12 38 A6 6 0 1 0 16 30 A4.5 4.5 0 1 1 12 38Z" fill="#fff3b0" ${st(1.2)}/>
      <rect x="0" y="40" width="100" height="12" rx="4" fill="#2e2236" ${st(2.6)}/><path d="M3 44 H97" stroke="#5b3580" stroke-width="3"/>
      <rect x="4" y="52" width="92" height="58" fill="#5b3580" ${st(2.6)}/>
      <path d="M4 52 ${Array.from({ length: 9 }, (_, i) => `q5.1 9 10.2 0`).join(' ')} V52Z" fill="#f3eaff" ${st(1.4)}/>
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${9.1 + i * 10.2}" cy="57" r="1.3" fill="#5b3580"/>`).join('')}
      <path d="M38 84 q6 -7 12 0 q6 -7 12 0 q-6 2 -12 7 q-6 -5 -12 -7Z" fill="#1d1626" ${st(1.4)}/>
      ${[[16, 76], [84, 80], [24, 100], [76, 102]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#e8d3ff"/>`).join('')}
      </svg>`,
  },
};

COUNTERS['katrina-blue'] = { name: COUNTERS.katrina.name + ' (blue-black)', price: COUNTERS.katrina.price, svg: () => bluify(COUNTERS.katrina.svg()) };

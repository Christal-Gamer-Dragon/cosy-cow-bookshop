// Three more windows that match the furniture sets: Stargazer, Cosy cow and Strawberry.
const OUT = '#6b4a3f';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
let wid = 0;

export const WINDOWS3 = [
  { id: 'window-stargazer', name: 'Stargazer moon window', set: null, group: 'windows', kind: 'wall', hearts: 40, w: 26, y0: 32, y1: 60 },
  { id: 'window-cowbarn', name: 'Cosy cow barn window', set: null, group: 'windows', kind: 'wall', hearts: 35, w: 28, y0: 34, y1: 60 },
  { id: 'window-strawberry', name: 'Strawberry patch window', set: null, group: 'windows', kind: 'wall', hearts: 35, w: 26, y0: 32, y1: 60 },
];

const clip = (shape, body) => { const id = 'w3' + (wid++); return `<defs><clipPath id="${id}">${shape}</clipPath></defs><g clip-path="url(#${id})">${body}</g>`; };

export const WIN3_ART = {
  // A dreamy night window: crescent moon, twinkling stars and a gold star frame.
  'window-stargazer': () => {
    const sh = '<path d="M6 96 V42 A34 34 0 0 1 74 42 V96Z"/>';
    const stars = [[18, 30], [30, 56], [58, 62], [20, 76], [50, 22], [64, 44], [36, 80]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.2 : 1.8}" fill="#fff"><animate attributeName="opacity" values="1;.3;1" dur="${2 + i * 0.3}s" repeatCount="indefinite"/></circle>`).join('');
    return `<svg viewBox="0 0 80 100"><defs><linearGradient id="sgw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f6b"/><stop offset=".7" stop-color="#6b5bc4"/><stop offset="1" stop-color="#c7a6f0"/></linearGradient></defs>
      ${clip(sh, `<rect width="80" height="100" fill="url(#sgw)"/><path d="M0 70 Q30 56 80 62" stroke="#fff" stroke-width="10" opacity=".12" fill="none"/>${stars}
        <path d="M50 20 A12 12 0 1 0 60 40 A9 9 0 1 1 50 20Z" fill="#ffe08f"/><path d="M0 92 Q20 84 40 90 Q60 84 80 90 V100 H0Z" fill="#3b3470"/>`)}
      <path d="M6 96 V42 A34 34 0 0 1 74 42 V96Z" fill="none" stroke="#f4c752" stroke-width="5"/><path d="M6 96 V42 A34 34 0 0 1 74 42 V96Z" fill="none" ${st(2)}/>
      <path d="M40 8 V96" stroke="#f4c752" stroke-width="2.6"/><path d="M40 8 V96" ${st(0.8)}/>
      <path d="M40 0 L42.4 5 L48 5.6 L43.8 9 L45 14.4 L40 11.6 L35 14.4 L36.2 9 L32 5.6 L37.6 5Z" fill="#ffe08f" ${st(1.4)}/>
      <rect x="0" y="90" width="80" height="9" rx="3" fill="#8f7fd8" ${st(2.2)}/></svg>`;
  },
  // A barn window with cow-print shutters and a little hay bale outside.
  'window-cowbarn': () => {
    const sh = '<rect x="22" y="10" width="56" height="70" rx="4"/>';
    const shutter = (x) => `<rect x="${x}" y="8" width="20" height="74" rx="3" fill="#fff" ${st(2.2)}/><path d="M${x + 3} 14 Q${x + 10} 10 ${x + 12} 18 Q${x + 8} 24 ${x + 3} 22Z M${x + 10} 48 Q${x + 18} 46 ${x + 17} 54 Q${x + 12} 60 ${x + 8} 55Z M${x + 2} 66 Q${x + 7} 64 ${x + 8} 70 Q${x + 4} 74 ${x + 2} 72Z" fill="#3a3436"/><path d="M${x + 2} 30 L${x + 18} 46 M${x + 18} 30 L${x + 2} 46" stroke="#e8b97e" stroke-width="2.4"/>`;
    return `<svg viewBox="0 0 100 100">
      ${clip(sh, `<rect width="100" height="100" fill="#bfe6ff"/><circle cx="64" cy="26" r="6" fill="#fff3b0"/><path d="M14 70 Q40 52 90 62 V100 H14Z" fill="#b5e09a"/>
        <rect x="52" y="60" width="18" height="12" rx="3" fill="#f2d27a" ${st(1.4)}/><path d="M55 63 h12 M55 67 h12" stroke="#d9b24f" stroke-width="1.2"/>
        <path d="M28 62 q3 -6 6 0 q3 -6 6 0" stroke="#ff8fb1" stroke-width="2" fill="none"/>`)}
      <rect x="22" y="10" width="56" height="70" rx="4" fill="none" stroke="#c9774a" stroke-width="5"/><rect x="22" y="10" width="56" height="70" rx="4" fill="none" ${st(2)}/>
      <path d="M50 10 V80 M22 45 H78" stroke="#c9774a" stroke-width="3"/><path d="M50 10 V80 M22 45 H78" ${st(0.8)}/>
      ${shutter(2)}${shutter(78)}
      <path d="M18 4 L50 -2 L82 4 V10 H18Z" fill="#c9774a" ${st(2)}/><circle cx="50" cy="5" r="3" fill="#ffd36e" ${st(1.2)}/>
      <rect x="16" y="80" width="68" height="9" rx="3" fill="#fffaf2" ${st(2.2)}/></svg>`;
  },
  // A strawberry-shaped window with a leafy top and a berry patch outside.
  'window-strawberry': () => {
    const d = 'M40 98 C14 88 4 62 6 44 C8 26 24 18 40 20 C56 18 72 26 74 44 C76 62 66 88 40 98Z';
    const seeds = [[16, 50], [64, 50], [12, 66], [68, 66], [24, 84], [56, 84], [40, 94]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.4" ry="2.2" fill="#ffe08f"/>`).join('');
    return `<svg viewBox="0 0 80 104">
      ${clip(`<path d="${d}"/>`, `<rect width="80" height="104" fill="#ffe3ec"/><rect width="80" height="70" fill="#cdeeff"/><circle cx="56" cy="36" r="5" fill="#fff3b0"/>
        <path d="M0 74 Q40 60 80 72 V104 H0Z" fill="#9bd48a"/>${[[18, 76], [32, 82], [48, 78], [62, 84], [26, 92], [54, 94]].map(([x, y]) => `<path d="M${x} ${y} q-3 0 -2 4 q1 3 2 3 q1 0 2 -3 q1 -4 -2 -4Z" fill="#ff5c7a"/><path d="M${x - 1.4} ${y} l1.4 -1.4 l1.4 1.4Z" fill="#4fae5a"/>`).join('')}`)}
      <path d="${d}" fill="none" stroke="#ff5c7a" stroke-width="7"/>${seeds}<path d="${d}" fill="none" ${st(2.2)}/>
      <path d="M40 22 V96 M7 56 H73" stroke="#ff5c7a" stroke-width="3"/><path d="M40 22 V96 M7 56 H73" ${st(0.8)}/>
      <path d="M22 22 Q28 8 40 16 Q52 8 58 22 Q50 18 46 24 Q40 16 34 24 Q30 18 22 22Z" fill="#6cc46c" ${st(1.8)}/><path d="M40 16 Q40 6 44 2" ${st(2)} fill="none"/></svg>`;
  },
};

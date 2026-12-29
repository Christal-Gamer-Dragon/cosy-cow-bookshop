// The dress-up guests: thirteen fluffy highland cows in costume. This file holds only who they are
// and how they are drawn, with no imports, so any part of the game can use it. The visits, gifts and
// screens are in dressup.js.
const O = '#6b4a3f';
const st = (w = 1.8) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const star = (x, y, r, c = '#ffd86b', w = 1) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const q = i % 2 ? r * 0.5 : r; return `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z" fill="${c}" ${w ? st(w) : ''}/>`;
const hrt = (x, y, s, c, w = 1.2) => { const h = s / 2; return `<path d="M${x} ${y + h * 0.9} C${x - h * 1.9} ${y - h * 0.2} ${x - h * 0.9} ${y - h * 1.5} ${x} ${y - h * 0.5} C${x + h * 0.9} ${y - h * 1.5} ${x + h * 1.9} ${y - h * 0.2} ${x} ${y + h * 0.9}Z" fill="${c}" ${st(w)}/>`; };

// ---------- costume pieces ----------
// Each guest gives your own cow one of these. They use the same spots as the wardrobe in mycow.js:
// hats stand on y = 0, glasses sit between the eyes, neck pieces on the neck, held things on the hoof.
export function costumePiece(id) {
  switch (id) {
    case 'dg-cape': return `<path d="M-15 -4 Q0 4 15 -4 L25 28 Q12 24 0 29 Q-12 24 -25 28Z" fill="#e0404f" ${st()}/><path d="M-15 6 L-18 24 M15 6 L18 24" stroke="#b52c3d" stroke-width="1.6" stroke-linecap="round"/><path d="M-15 -4 Q0 4 15 -4" stroke="#ffd86b" stroke-width="3" fill="none" stroke-linecap="round"/>${hrt(0, 2, 8, '#ffd86b')}`;
    case 'dg-shield': return `<path d="M-11 -13 Q0 -18 11 -13 V0 Q10 12 0 17 Q-10 12 -11 0Z" fill="#b9c4d4" ${st(2)}/><path d="M-8 -10.5 Q0 -14 8 -10.5 V0 Q7 9 0 13 Q-7 9 -8 0Z" fill="#7f9fdc" ${st(1.1)}/>${hrt(0, -1, 10, '#ffd86b')}`;
    case 'dg-phones': return `<path d="M-23 14 Q-25 -13 0 -13 Q25 -13 23 14" stroke="${O}" stroke-width="7" fill="none"/><path d="M-23 14 Q-25 -13 0 -13 Q25 -13 23 14" stroke="#3a3a4a" stroke-width="4" fill="none"/>${[-24, 24].map((x) => `<rect x="${x - 5.5}" y="8" width="11" height="17" rx="5" fill="#3a3a4a" ${st()}/><circle cx="${x}" cy="16.5" r="2.6" fill="#7fe0b0"/>`).join('')}`;
    case 'dg-santa': return `<path d="M-17 -4 Q-15 -23 4 -25 Q19 -24 24 -8 L20 -5 Q15 -14 10 -13 L17 -3Z" fill="#e0404f" ${st()}/><path d="M-19 -1 Q-20 -8 -13 -7 Q0 -11 13 -7 Q20 -8 19 -1 Q17 3 12 1 Q0 -3 -12 1 Q-17 3 -19 -1Z" fill="#fff" ${st()}/><circle cx="23" cy="-5" r="4.6" fill="#fff" ${st(1.5)}/>`;
    case 'dg-deer': return `<path d="M-18 -3 Q-19 -20 0 -21 Q19 -20 18 -3Z" fill="#c9a07a" ${st()}/><path d="M0 -21 V-4 M-10 -19 Q-7 -10 -8 -4 M10 -19 Q7 -10 8 -4 M-17 -11 Q0 -15 17 -11" stroke="#a87c56" stroke-width="1.3" fill="none"/><path d="M-20 -3 Q0 -9 20 -3 Q18 4 0 1 Q-18 4 -20 -3Z" fill="#b98c64" ${st()}/><path d="M0 -21 L-7 -26 Q-9 -21 -6 -19Z M0 -21 L7 -26 Q9 -21 6 -19Z" fill="#a87c56" ${st(1.3)}/>`;
    case 'dg-trumpet': return `<g transform="rotate(-18)"><path d="M-12 0 H6 Q12 0 16 -7 V9 Q12 2 6 2 H-12Z" fill="#ffd05a" ${st()}/><path d="M-6 2 V6 Q-6 10 -2 10 H3 Q7 10 7 6 V2" fill="none" stroke="${O}" stroke-width="4"/><path d="M-6 2 V6 Q-6 10 -2 10 H3 Q7 10 7 6 V2" fill="none" stroke="#ffd05a" stroke-width="1.8"/><path d="M-4 0 V-5 M0 0 V-5 M4 0 V-5" ${st(2)}/><rect x="-15" y="-2" width="4" height="6" rx="1.5" fill="#fff0b8" ${st(1.3)}/></g>`;
    case 'dg-lolly': return `<path d="M0 -6 V18" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M0 -6 V18" stroke="#fff6e8" stroke-width="2.2" stroke-linecap="round"/>${hrt(0, -13, 21, '#ff5c7a', 2)}<path d="M-6 -17 Q-4 -20 -1.5 -18" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    case 'dg-pan': return `<path d="M0 0 V17" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M0 1 V17" stroke="#8a5a3a" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-10" r="11.5" fill="#59606e" ${st(2)}/><circle cx="0" cy="-10" r="8.5" fill="#747c8c"/><path d="M-6 -11 q0 -5 5 -4 q5 -2 6 3 q2 5 -4 6 q-7 1 -7 -5Z" fill="#fff" ${st(.8)}/><circle cx="0" cy="-10" r="2.6" fill="#ffc83d"/>`;
    case 'dg-palette': return `<path d="M-13 0 Q-13 -12 1 -12 Q14 -11 13 0 Q12 5 7 3 Q3 2 4 7 Q4 11 -2 11 Q-13 10 -13 0Z" fill="#e8bd86" ${st()}/><circle cx="-7" cy="-3" r="2.4" fill="#ff7d9c"/><circle cx="-1" cy="-7.5" r="2.4" fill="#ffd86b"/><circle cx="6" cy="-5" r="2.4" fill="#6fc3a8"/><circle cx="-6" cy="4" r="2.4" fill="#7f9fdc"/><path d="M8 10 L-1 -22" ${st(2.6)}/><path d="M-1 -20 L-4 -28 Q1 -28 2 -22Z" fill="#ff7d9c" ${st(1.2)}/>`;
    case 'dg-horns': return `<path d="M-17 4 Q-18 -11 0 -12 Q18 -11 17 4" stroke="#c22f3f" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-17 -5 Q-22 -13 -16 -23 Q-13 -14 -7 -11Z M17 -5 Q22 -13 16 -23 Q13 -14 7 -11Z" fill="#ff6a70" ${st()}/><path d="M-16 -10 Q-18 -14 -16 -18 M16 -10 Q18 -14 16 -18" stroke="#fff" stroke-width="1.3" fill="none" opacity=".6"/>`;
    case 'dg-pirate': return `<path d="M-25 -2 Q-24 -13 -12 -15 Q-6 -27 0 -27 Q6 -27 12 -15 Q24 -13 25 -2 Q12 -8 0 -6 Q-12 -8 -25 -2Z" fill="#3a3a48" ${st()}/><path d="M-22 -5 Q-20 -11 -10 -13 Q0 -8 10 -13 Q20 -11 22 -5" stroke="#ffd86b" stroke-width="1.4" fill="none"/><path d="M-6 -11 L6 -17 M6 -11 L-6 -17" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="-17.5" r="4.2" fill="#fff"/><rect x="-2.2" y="-15" width="4.4" height="3.4" rx="1" fill="#fff"/><circle cx="-1.5" cy="-17.5" r="1" fill="#3a3a48"/><circle cx="1.5" cy="-17.5" r="1" fill="#3a3a48"/>`;
    case 'dg-shades': return `<path d="M-26 -6 Q-14 -9 -3 -5 Q0 -6 3 -5 Q14 -9 26 -6 Q26 9 14 9 Q4 9 2 -1 H-2 Q-4 9 -14 9 Q-26 9 -26 -6Z" fill="#33333f" ${st()}/><path d="M-20 -3 L-15 4 M-15 -4 L-11 2 M9 -4 L14 3" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>`;
    case 'dg-wizard': return `<path d="M-14 -4 Q-10 -20 -1 -29 Q8 -36 18 -27 Q21 -22 16 -20 Q12 -24 9 -21 Q11 -12 14 -4Z" fill="#7a55c7" ${st()}/><ellipse cx="0" cy="-3" rx="25" ry="5.5" fill="#8a66d6" ${st()}/>${[[-5, -12, 3], [4, -10, 2.6], [1, -19, 3], [8, -26, 2.6]].map(([x, y, r]) => star(x, y, r, '#fff', 0)).join('')}`;
    default: return '';
  }
}
// Wardrobe rows for mycow.js.
export const COSTUME_WEAR = [
  ['dg-cape', 'Hero cape', 'neck', 'dg-super'], ['dg-shield', 'Knight\'s shield', 'held', 'dg-knight'], ['dg-phones', 'DJ headphones', 'head', 'dg-dj'],
  ['dg-santa', 'Jolly red hat', 'head', 'dg-jingle'], ['dg-deer', 'Detective cap', 'head', 'dg-detective'], ['dg-trumpet', 'Golden trumpet', 'held', 'dg-rusty'],
  ['dg-lolly', 'Heart lollipop', 'held', 'dg-valentine'], ['dg-pan', 'Little frying pan', 'held', 'dg-chef'], ['dg-palette', 'Paint palette', 'held', 'dg-artist'],
  ['dg-horns', 'Little red horns', 'head', 'dg-ruby'], ['dg-pirate', 'Pirate hat', 'head', 'dg-pirate'], ['dg-shades', 'Surfer shades', 'face', 'dg-surfer'],
  ['dg-wizard', 'Starry wizard hat', 'head', 'dg-wizard'],
].map(([id, name, slot, guest]) => ({ id, name, slot, how: { guest } }));
const at = (id, x, y, k = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${costumePiece(id)}</g>`;

// ---------- the cow under the costume ----------
const HOLD = [78, 88]; const OTHER = [22, 88];
const TORSO = 'M34 76 Q50 70 66 76 L70 99 Q50 105 30 99Z';
const FEET = (c) => `<rect x="35" y="95" width="13" height="12" rx="5" fill="${c}" ${st(2.2)}/><rect x="52" y="95" width="13" height="12" rx="5" fill="${c}" ${st(2.2)}/>`;
// L: fur, hair, horn, top (sleeves and body), feet, and pieces of art for each layer.
function fluffy(L, mood) {
  const arm = (x1, x2, y2) => `<path d="M${x1} 80 L${x2} ${y2}" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M${x1} 80 L${x2} ${y2}" stroke="${L.top}" stroke-width="6.5" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="4.4" fill="${L.fur}" ${st(1.9)}/>`;
  const eyes = L.shades ? '' : mood === 'happy'
    ? `<path d="M31 57 Q36 50 41 57 M59 57 Q64 50 69 57" fill="none" ${st(3)}/>`
    : mood === 'sleepy' ? `<path d="M31 56 Q36 60 41 56 M59 56 Q64 60 69 56" fill="none" ${st(3)}/>`
      : `<g class="cw-eye"><ellipse cx="36" cy="56" rx="4.8" ry="5.6" fill="#33262a"/><circle cx="37.8" cy="53.8" r="1.7" fill="#fff"/></g><g class="cw-eye"><ellipse cx="64" cy="56" rx="4.8" ry="5.6" fill="#33262a"/><circle cx="65.8" cy="53.8" r="1.7" fill="#fff"/></g>`;
  return `<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse cx="50" cy="108" rx="26" ry="3.5" fill="rgba(107,74,63,.18)"/>
  ${L.back || ''}${FEET(L.feet || L.fur)}
  <path d="${TORSO}" fill="${L.top}" ${st(2.4)}/>${L.outfit || ''}
  ${arm(35, OTHER[0], OTHER[1])}${arm(65, HOLD[0], HOLD[1])}
  <path d="M25 37 C13 35 7 26 11 14 C15 22 21 26 31 28Z" fill="${L.horn}" ${st(2.2)}/><path d="M75 37 C87 35 93 26 89 14 C85 22 79 26 69 28Z" fill="${L.horn}" ${st(2.2)}/>
  <g ${st(2.3)}><ellipse cx="15" cy="49" rx="10.5" ry="5.8" fill="${L.fur}" transform="rotate(-14 15 49)"/><ellipse cx="85" cy="49" rx="10.5" ry="5.8" fill="${L.fur}" transform="rotate(14 85 49)"/></g>
  <ellipse cx="14" cy="49.5" rx="5.5" ry="2.6" fill="${L.snout}" transform="rotate(-14 14 49.5)"/><ellipse cx="86" cy="49.5" rx="5.5" ry="2.6" fill="${L.snout}" transform="rotate(14 86 49.5)"/>
  <path d="M50 26 C71 26 80 37 79 54 C79 70 68 78 50 78 C32 78 21 70 21 54 C20 37 29 26 50 26Z" fill="${L.fur}" ${st(2.5)}/>
  ${eyes}<ellipse cx="28" cy="65" rx="5.5" ry="3.2" fill="#ff7f93" opacity=".45"/><ellipse cx="72" cy="65" rx="5.5" ry="3.2" fill="#ff7f93" opacity=".45"/>
  <path d="M50 60 C60 58 65 62 64 67 C63 73 57 74 50 74 C43 74 37 73 36 67 C35 62 40 58 50 60Z" fill="${L.snout}" ${st(2)}/>
  <circle cx="44.5" cy="65" r="1.6" fill="${O}"/><circle cx="55.5" cy="65" r="1.6" fill="${O}"/><path d="M46.5 69.5 Q50 72 53.5 69.5" fill="none" ${st(1.6)}/>
  <path d="M22 47 C22 31 34 23 51 24 C68 24 78 32 78 47 C74 45 71 42 69 38 C68 45 64 48 59 50 C60 45 59 41 56 37 C54 45 49 49 43 51 C45 45 44 41 42 38 C38 45 32 48 26 50 C27 47 26 45 25 43Z" fill="${L.hair}" ${st(2.2)}/>
  <path d="M35 32 Q32 36 31 40 M50 29 Q50 33 49 38 M64 32 Q66 35 66 38" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".45"/>
  ${L.over || ''}</svg>`;
}
const CREAM = { fur: '#fbeccb', hair: '#f3d9a4', horn: '#e9d2a2', snout: '#fff7ea' };
const GINGER = { fur: '#efa35f', hair: '#dc8641', horn: '#f3e39c', snout: '#ffe9da' };
const RED = { fur: '#ee7f4e', hair: '#dc6335', horn: '#a99a96', snout: '#ffe3d6' };
const buttons = (c, xs = [50]) => xs.map((x) => [84, 90, 96].map((y) => `<circle cx="${x}" cy="${y}" r="1.5" fill="${c}"/>`).join('')).join('');
const LOOKS = {
  'dg-super': { ...CREAM, top: '#e0404f', feet: '#e0404f', back: at('dg-cape', 50, 77, 1.12), outfit: `<path d="M31 94 Q50 100 69 94 L70 99 Q50 105 30 99Z" fill="#4a7fd0" ${st(1.4)}/>${hrt(50, 87, 13, '#ffd86b')}` },
  'dg-knight': { ...CREAM, horn: '#a99a96', top: '#93a0b4', feet: '#7a8699', outfit: `<path d="M33 85 Q50 90 67 85 M31 93 Q50 98 69 93" fill="none" ${st(1.4)}/><circle cx="50" cy="82" r="2.2" fill="#ffd86b" ${st(1)}/>`,
    over: `${at('dg-shield', 80, 89, 0.9)}<path d="M20 92 V66" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M20 92 V66" stroke="#dfe6f0" stroke-width="3" stroke-linecap="round"/><path d="M14 84 H26" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M14 84 H26" stroke="#ffd86b" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M26 41 Q24 21 50 20 Q76 21 74 41 Q62 33 50 34 Q38 33 26 41Z" fill="#b9c4d4" ${st(2.2)}/><path d="M50 20 V34 M33 28 h.1 M41 26 h.1 M59 26 h.1 M67 28 h.1" fill="none" ${st(1.8)}/><path d="M50 21 Q46 10 56 5 Q54 10 61 11 Q60 19 50 21Z" fill="#e0404f" ${st(1.6)}/>` },
  'dg-dj': { ...CREAM, top: '#3fae78', feet: '#3a3a4a', shades: true, outfit: `<path d="M44 73 H56 L57 101 Q50 103 43 101Z" fill="#fff" ${st(1.5)}/>`, over: at('dg-shades', 50, 55, 1) + at('dg-phones', 50, 32, 1.22) },
  'dg-jingle': { ...GINGER, horn: '#a99a96', top: '#e0404f', feet: '#fff', outfit: `<path d="M30 97 Q50 103 70 97 L70 101 Q50 107 30 101Z" fill="#fff" ${st(1.4)}/><path d="M38 77 Q50 84 62 77" stroke="#3fae78" stroke-width="4" fill="none"/>`,
    over: `${at('dg-santa', 50, 35.5, 1.32)}<ellipse cx="79" cy="82" rx="10" ry="4" fill="#fff6e8" ${st(1.8)}/><path d="M69 82 V93 Q79 100 89 93 V82 Q79 90 69 82Z" fill="#e8a24e" ${st(1.8)}/><path d="M70 86 L75 95 L80 88 L85 95 L88 86" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M66 79 L76 82" ${st(2.6)}/>` },
  'dg-detective': { ...GINGER, fur: '#dba071', hair: '#c4834f', top: '#ecd0a0', feet: '#6d4b3d', outfit: `<path d="M41 74 L50 82 L59 74 L64 80 L50 87 L36 80Z" fill="#d9b67e" ${st(1.5)}/><circle cx="50" cy="92" r="1.7" fill="${O}"/><circle cx="50" cy="98" r="1.7" fill="${O}"/>`,
    over: `${at('dg-deer', 50, 37, 1.35)}<path d="M20 90 L15 97" stroke="${O}" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="82" r="8" fill="#d6f1ff" fill-opacity=".85" stroke="#7a5240" stroke-width="3"/><path d="M20 80 q2 -3 5 -3" stroke="#fff" stroke-width="1.8" fill="none"/><rect x="71" y="82" width="13" height="15" rx="1.5" fill="#8a5a3a" ${st(1.6)} transform="rotate(10 78 88)"/>` },
  'dg-rusty': { ...RED, top: '#e0404f', feet: '#4a3f48', outfit: `<path d="M30 93 Q50 99 70 93 L70 99 Q50 105 30 99Z" fill="#4a3f48" ${st(1.3)}/>`, over: at('dg-trumpet', 80, 83, 1.05) },
  'dg-valentine': { ...CREAM, fur: '#ffe4d2', hair: '#ffd2bd', horn: '#fff0d8', top: '#ffe4d2', outfit: `<ellipse cx="50" cy="93" rx="10" ry="8" fill="#fff6ee"/>`,
    over: `<path d="M50 79 L39 73 Q37 79 39 85Z M50 79 L61 73 Q63 79 61 85Z" fill="#e0404f" ${st(1.8)}/><circle cx="50" cy="79" r="3" fill="#c22f3f" ${st(1.3)}/>${at('dg-lolly', 82, 82, 0.95)}${at('dg-lolly', 18, 82, 0.95)}` },
  'dg-chef': { ...GINGER, top: '#fff', feet: '#6d4b3d', outfit: buttons(O, [45, 55]) + `<path d="M40 75 Q50 83 60 75" stroke="#ff8f9f" stroke-width="4" fill="none"/>`,
    over: `<path d="M31 30 C14 28 17 9 32 12 C34 0 52 -1 56 7 C68 1 82 10 76 21 C75 27 72 30 68 30Z" fill="#fff" ${st(2.2)}/><path d="M31 38 V27 Q50 21 69 27 V38 Q50 32 31 38Z" fill="#fff" ${st(2.2)}/><path d="M40 12 q-1 6 2 10 M58 10 q1 6 -1 11" stroke="#e3d9ea" stroke-width="1.8" fill="none"/>${at('dg-pan', 81, 84, 0.95)}<path d="M20 91 V70" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M20 91 V72" stroke="#c98a4a" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="20" cy="68" rx="4.5" ry="6" fill="#c98a4a" ${st(1.6)}/>` },
  'dg-artist': { ...RED, top: '#f7e4cf', feet: '#6d4b3d', outfit: `<circle cx="42" cy="86" r="3" fill="#ffd86b"/><circle cx="56" cy="91" r="3.5" fill="#6fc3a8"/><circle cx="47" cy="96" r="2.2" fill="#ff7d9c"/><circle cx="59" cy="82" r="1.8" fill="#7f9fdc"/>`,
    over: `<path d="M26 34 C15 22 32 9 53 11 C75 11 86 24 76 33 C60 38 40 38 26 34Z" fill="#2f9488" ${st(2.2)}/><path d="M52 11 q0 -5 4 -7" ${st(3)} fill="none"/><path d="M33 22 Q42 16 54 16" stroke="#fff" stroke-width="2" fill="none" opacity=".4" stroke-linecap="round"/>${at('dg-palette', 80, 88, 0.95)}` },
  'dg-ruby': { fur: '#e34b50', hair: '#c9363f', horn: '#ffd9d2', snout: '#ffd9d2', top: '#e34b50', feet: '#b52c3d', outfit: `<ellipse cx="50" cy="93" rx="11" ry="8.5" fill="#f27a78"/>`, over: hrt(66, 30, 11, '#ffd86b') },
  'dg-pirate': { ...CREAM, fur: '#ece6dc', hair: '#d8cdbf', horn: '#c9c2bc', top: '#fff', feet: '#5a4038', outfit: `<path d="M34 76 L43 73 L41 102 L30 99Z M66 76 L57 73 L59 102 L70 99Z" fill="#75839b" ${st(1.6)}/><path d="M42 82 h16 M42 88 h16 M41 94 h18" stroke="#e0404f" stroke-width="2.2"/>`,
    over: `${at('dg-pirate', 50, 39.5, 1.32)}<path d="M57 48 L74 44" ${st(2)}/><path d="M56 50 Q64 47 72 50 Q73 62 64 63 Q55 62 56 50Z" fill="#33333f" ${st(1.6)}/><path d="M80 92 Q92 82 87 64 Q80 76 77 88Z" fill="#e6ecf4" ${st(1.8)}/><path d="M73 88 L84 92" stroke="#d9a63a" stroke-width="3.4" stroke-linecap="round"/>` },
  'dg-surfer': { ...GINGER, fur: '#f8b583', hair: '#ef9a62', top: '#2fa7b0', shades: true, outfit: `<path d="M43 74 L50 83 L57 74" fill="#f8b583" ${st(1.5)}/><path d="M50 83 V102" ${st(1.3)}/>${[[40, 90], [60, 90]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="1.9" ry="2.8" transform="rotate(${a}) translate(0 -2.6)" fill="#ffd86b"/>`).join('')}<circle r="1.7" fill="#e8743a"/></g>`).join('')}`,
    back: `<g transform="rotate(12 86 72)"><path d="M86 36 Q99 56 97 80 Q95 98 86 106 Q77 98 75 80 Q73 56 86 36Z" fill="#fff0a8" ${st(2.2)}/><path d="M86 42 V101" stroke="#f08a4a" stroke-width="3.4"/></g>`, over: at('dg-shades', 50, 55, 1.08) },
  'dg-wizard': { ...CREAM, horn: '#8d7f80', top: '#9a78dc', feet: '#5a4038', outfit: `<path d="M41 86 L38 101 M59 86 L62 101 M50 88 V102" stroke="#7a55c7" stroke-width="1.7" stroke-linecap="round"/>${star(50, 82, 4, '#fff', 1)}`,
    over: `${at('dg-wizard', 50, 39, 1.14)}<g transform="rotate(12 80 87)"><rect x="72" y="78" width="16" height="19" rx="2" fill="#5a4038" ${st(1.9)}/><path d="M75 80 V95" stroke="#c9a07a" stroke-width="1.3"/>${star(81.5, 87, 4, '#ffd86b', .8)}</g><path d="M20 90 L12 70" ${st(2.8)}/>${star(11, 67, 5)}` },
};

// ---------- who they are ----------
// fav: their favourite bookshop shelf. theme: the hotel room they dream of. say: things they tell you.
export const DRESSUP = [
  { id: 'dg-super', name: 'Captain Marvemoo', role: 'Superhero', fav: 'fantasy', theme: 'starry', blurb: 'Rescues lost bookmarks, wobbly shelves and the last slice of cake.', say: ['No overdue book is too overdue for me!', 'My superpower? Reading two books at once.', 'The cape gets caught in every door.'] },
  { id: 'dg-knight', name: 'Sir Clopalot', role: 'Knight', fav: 'history', theme: 'cottage', blurb: 'Swore an oath to protect the history shelf. Clanks a little on the stairs.', say: ['I shall guard this shelf until teatime!', 'Dragons are lovely once you read to them.', 'Pardon the clanking.'] },
  { id: 'dg-dj', name: 'DJ Moozik', role: 'DJ', fav: 'crafts', theme: 'galaxy', blurb: 'Hears a beat in everything, even turning pages. Wears shades indoors, politely.', say: ['Flip, flip, swish. That page has rhythm!', 'This one goes out to the picture books.', 'I play it loud, but I read it quiet.'] },
  { id: 'dg-jingle', name: 'Jingle', role: 'Winter merrymaker', fav: 'picture', theme: 'ginger', blurb: 'Drums a jolly tune all year round, and visits most of all in December.', say: ['Pa-rum-pum-pum-moo!', 'Is it nearly winter? It is always nearly winter.', 'A book is the best shape to wrap.'] },
  { id: 'dg-detective', name: 'Sherlock Hooves', role: 'Detective', fav: 'mystery', theme: 'cottage', blurb: 'Follows every clue, usually to the biscuit tin.', say: ['Aha! Crumbs. The plot thickens.', 'I deduce that you are very kind.', 'It was the butler. It is always the butler.'] },
  { id: 'dg-rusty', name: 'Rusty Toots', role: 'Trumpet player', fav: 'drama', theme: 'jungle', blurb: 'Never goes anywhere without a golden trumpet. Practises, thankfully, outdoors.', say: ['Toot toot! That means hello.', 'Every good story needs a fanfare.', 'I only know one song, but I know it very well.'] },
  { id: 'dg-valentine', name: 'Valentine', role: 'Sweetheart', fav: 'romance', theme: 'rose', blurb: 'Brings two heart lollipops everywhere: one to keep and one to share.', say: ['This one is for you!', 'I cry at the happy endings. And the middles.', 'Everyone in this shop is my favourite.'] },
  { id: 'dg-chef', name: 'Chef Crumpet', role: 'Chef', fav: 'crafts', theme: 'candy', blurb: 'Reads cookbooks like bedtime stories and always wants to know what is for pudding.', say: ['A pinch of salt, a page of prose.', 'Never read a cookbook while hungry.', 'Do you smell butter? I always smell butter.'] },
  { id: 'dg-artist', name: 'Monsieur Moonet', role: 'Painter', fav: 'nature', theme: 'rose', blurb: 'Paints water lilies, hay bales and anyone who sits still for long enough.', say: ['Hold that pose! Perfect.', 'Your shop is the colour of a good morning.', 'Mind my hoof, the paint is still wet.'] },
  { id: 'dg-ruby', name: 'Ruby', role: 'The all-red cow', fav: 'silly', theme: 'candy', blurb: 'Red from horns to hooves. Not dressed up at all, and very proud of it.', say: ['This is not a costume. I woke up like this.', 'Red is not a colour, it is a mood.', 'I match all the best books.'] },
  { id: 'dg-pirate', name: 'Captain Saltlick', role: 'Pirate', fav: 'sea', theme: 'mermaid', blurb: 'Sails the milky seas looking for treasure, and pays for every book.', say: ['Arr, where be the sea stories?', 'X marks the comfy chair!', 'The real treasure was the books we read.'] },
  { id: 'dg-surfer', name: 'Wavy Dave', role: 'Surfer', fav: 'sea', theme: 'beach', blurb: 'Came for the waves at the bay and stayed for the beach reads.', say: ['Totally moo-bular, friend!', 'The tide is out, so I am in.', 'Sand in the pages means it was a good one.'] },
  { id: 'dg-wizard', name: 'Merlin Moo', role: 'Wizard', fav: 'fantasy', theme: 'galaxy', blurb: 'Carries a little book of spells. So far they mostly make tea.', say: ['Abra-ca-dairy!', 'Every book is a spell book if you read it right.', 'I turned a frog into a slightly happier frog.'] },
].map((c) => ({ ...c, dressup: true, draw: (_, mood = 'normal') => fluffy(LOOKS[c.id], mood) }));
export const dressupOf = (id) => DRESSUP.find((c) => c.id === id);

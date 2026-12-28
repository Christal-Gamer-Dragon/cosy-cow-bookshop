// Art for Buttercup Bay, the seaside town where the Bay branch opens: buildings, the mall's
// shop fronts, decor and the explorer's finds, in the game's soft outlined pastel style.
const O = '#6b4a3f';
const st = (w = 2.2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (w, h) => `<ellipse cx="${w / 2}" cy="${h + 2}" rx="${w * 0.55}" ry="5" fill="rgba(107,74,63,.16)"/>`;
const pane = (x, y, w, h, fill = '#cfe9f7', arch = false) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${arch ? w / 2 : 2.5}" fill="${fill}" ${st(1.6)}/><path d="M${x + w / 2} ${y + (arch ? w / 2 : 1)} V${y + h} M${x} ${y + h * 0.55} H${x + w}" stroke="#fff" stroke-width="1.4" opacity=".9"/>`;
const awning = (x, y, w, c, n = 6, c2 = '#fff') => { const aw = w / n; return Array.from({ length: n }, (_, i) => `<path d="M${x + i * aw} ${y} h${aw} v7 a${aw / 2} ${aw / 2.4} 0 0 1 -${aw} 0Z" fill="${i % 2 ? c2 : c}" ${st(1.3)}/>`).join(''); };
const sign = (x, y, w, text, fill = '#fffdf9', ink = '#e0709a', fs = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${fs + 6}" rx="${(fs + 6) / 2}" fill="${fill}" ${st(1.5)}/><text x="${x + w / 2}" y="${y + fs + 1.6}" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="${fs}" fill="${ink}" text-anchor="middle">${text}</text>`;
const door = (x, y, w, h, c) => `<path d="M${x} ${y + h} V${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y + h}Z" fill="${c}" ${st(1.8)}/><circle cx="${x + w - 4}" cy="${y + h * 0.62}" r="1.3" fill="${O}"/>`;
const flowerBox = (x, y, w, cols = ['#ff8fb1', '#ffd86b', '#c6a8f0']) => `<rect x="${x}" y="${y}" width="${w}" height="5" rx="2" fill="#b4835a" ${st(1.3)}/>${Array.from({ length: Math.max(2, Math.floor(w / 5)) }, (_, i) => `<circle cx="${x + 2.5 + i * 5}" cy="${y - 1.5}" r="2.4" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width=".9"/>`).join('')}`;
export const starPath = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`; }).join(' ') + 'Z';

// Each building: w and h are its footprint on the map, draw() is the art in that box.
export const BAY_ART = {
  // The Bay branch: a seaside twin of the bookshop, with a sea-blue roof and a shell on top.
  branch: { w: 104, h: 112, draw: () => { let g = shadow(104, 112);
    g += `<rect x="8" y="44" width="88" height="68" rx="4" fill="#fff0f5" ${st()}/>`;
    g += `<path d="M-2 50 L24 18 Q52 0 80 18 L106 50Z" fill="#8fc9ec" ${st()}/><path d="M10 44 L28 22 Q52 8 76 22 L94 44" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`;
    g += `<path d="M52 4 q-10 0 -12 10 q6 4 12 4 q6 0 12 -4 q-2 -10 -12 -10Z" fill="#ffc9dc" ${st(1.4)}/><path d="M52 4 V18 M46 6 L48 17 M58 6 L56 17" stroke="${O}" stroke-width="1"/>`;
    g += sign(22, 30, 60, 'BAY BRANCH', '#fffdf9', '#4f8fc0', 7.5);
    g += pane(16, 56, 18, 18, '#fff3b0') + pane(70, 56, 18, 18, '#fff3b0') + flowerBox(14, 76, 22) + flowerBox(68, 76, 22);
    g += awning(4, 84, 96, '#8fc9ec', 8);
    g += `<rect x="12" y="96" width="26" height="16" rx="3" fill="#fff6e8" ${st(1.5)}/>${['#f48fb1', '#9fd8c4', '#ffd36e', '#c6a8f0', '#a9c8f5'].map((c, i) => `<rect x="${14.5 + i * 4.4}" y="${101 - (i % 2) * 2}" width="3.6" height="${10 + (i % 2) * 2}" fill="${c}" stroke="${O}" stroke-width=".8"/>`).join('')}`;
    g += `<rect x="66" y="96" width="26" height="16" rx="3" fill="#fff6e8" ${st(1.5)}/>${['#ffd36e', '#f48fb1', '#a9c8f5', '#9fd8c4', '#ff9f80'].map((c, i) => `<rect x="${68.5 + i * 4.4}" y="${100 + (i % 2) * 2}" width="3.6" height="${12 - (i % 2) * 2}" fill="${c}" stroke="${O}" stroke-width=".8"/>`).join('')}`;
    g += door(43, 92, 18, 20, '#ff8fb1');
    return g; } },
  // Sprinkle & Stack: a little café with a giant cupcake for a roof and an ice cream by the door.
  cafe: { w: 104, h: 118, draw: () => { let g = `${shadow(104, 118)}<g transform="translate(7 18) scale(.86)">`;
    g += `<rect x="12" y="62" width="80" height="54" rx="4" fill="#fff6e8" ${st()}/>`;
    g += `<path d="M2 64 L10 44 H94 L102 64Z" fill="#a9d3f3" ${st()}/>${[1, 3, 5].map((i) => `<path d="M${10 + i * 14} 44 L${2 + i * 16.7} 64 h16.7 L${24 + i * 14} 44Z" fill="#fff" stroke="none"/>`).join('')}<path d="M2 64 L10 44 H94 L102 64Z" fill="none" ${st()}/>`;
    g += `<path d="M6 46 C-6 30 12 22 22 24 C18 8 36 4 44 8 C46 -2 58 -4 58 -12 C72 -6 70 4 66 8 C80 6 88 14 82 24 C96 22 108 34 98 46 Q52 54 6 46Z" fill="#ffc0d3" ${st()}/><path d="M22 25 Q50 34 80 24 M44 9 Q56 14 66 8" fill="none" stroke="#f094b1" stroke-width="2.4" stroke-linecap="round"/>`;
    g += [[24, 38, '#8fc9f0'], [40, 20, '#ffe57a'], [56, 40, '#9fdc9a'], [72, 34, '#fff'], [64, 18, '#c3a8f0'], [88, 38, '#ffe57a'], [34, 30, '#fff']].map(([x, y, c], i) => `<path d="M${x} ${y} l${i % 2 ? 5 : 4} ${i % 2 ? 2 : -3}" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x} ${y} l${i % 2 ? 5 : 4} ${i % 2 ? 2 : -3}" stroke="${c}" stroke-width="2.8" stroke-linecap="round"/>`).join('');
    g += `<path d="M58 -15 q3 -9 10 -10" fill="none" ${st(1.4)}/><circle cx="57" cy="-13" r="6.5" fill="#d93a55" ${st(1.6)}/><path d="M54 -16 q1 -2 3 -2" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    g += sign(12, 60, 80, 'SPRINKLE & STACK', '#fffdf9', '#e0709a', 7.6);
    g += pane(18, 80, 26, 20, '#fff3b0') + `<path d="M22 100 h18 M31 92 l-5 8 h10Z" fill="#ff9fbf" ${st(1.2)}/><circle cx="31" cy="90" r="3.6" fill="#fff" ${st(1.1)}/>` + flowerBox(16, 102, 30) + door(52, 86, 19, 30, '#9fdcc4');
    g += `<path d="M79 94 L85.5 115 L92 94Z" fill="#edbb78" ${st(1.5)}/><circle cx="85.5" cy="88" r="8" fill="#bdeed8" ${st(1.6)}/><circle cx="85.5" cy="77" r="6.5" fill="#ffb3c7" ${st(1.6)}/><circle cx="85.5" cy="69.5" r="2.4" fill="#d93a55" ${st(1.1)}/>`;
    return `${g}</g>`; } },
  // The pier carousel: a striped big-top roof with horses on poles.
  carousel: { w: 104, h: 100, draw: () => { let g = shadow(104, 100);
    g += `<ellipse cx="52" cy="92" rx="48" ry="9" fill="#e3b47c" ${st()}/><ellipse cx="52" cy="89" rx="44" ry="6" fill="#fff6e8" ${st(1.4)}/>`;
    g += [14, 33, 52, 71, 90].map((x) => `<path d="M${x} 40 V88" stroke="#ffd36e" stroke-width="3"/><path d="M${x} 40 V88" ${st(1)}/>`).join('');
    g += [[22, 66, '#fff'], [44, 70, '#ffc9dc'], [64, 64, '#c6a8f0'], [84, 70, '#fff']].map(([x, y, c]) => `<g transform="translate(${x} ${y})"><path d="M-8 0 Q-8 -6 0 -6 Q6 -6 8 -10 Q11 -7 9 -3 Q8 4 2 4 H-6 Q-9 4 -8 0Z" fill="${c}" ${st(1.3)}/><path d="M-6 4 v5 M4 4 v5" ${st(1.3)}/></g>`).join('');
    g += `<path d="M2 42 L52 4 L102 42Z" fill="#ff8fb1" ${st()}/>${[0, 1, 2, 3, 4].map((i) => `<path d="M52 4 L${12 + i * 20} 42 L${22 + i * 20} 42Z" fill="#fff" stroke="none"/>`).join('')}<path d="M2 42 L52 4 L102 42Z" fill="none" ${st()}/>`;
    g += `<path d="M2 42 ${Array.from({ length: 10 }, (_, i) => `q5 7 10 0`).join(' ')}" fill="#ffd36e" ${st(1.4)}/>`;
    g += `<path d="M52 4 V-6" ${st(1.4)}/><path d="M52 -6 l9 3 -9 3" fill="#9fdcc4" ${st(1)}/>`;
    return g; } },
  // The mini mall: a wide glass-fronted arcade with flags and a big sign.
  mall: { w: 190, h: 124, draw: () => { let g = shadow(190, 124);
    g += `<rect x="6" y="38" width="178" height="86" rx="6" fill="#fff6fb" ${st()}/>`;
    g += `<path d="M0 42 Q0 30 12 30 H178 Q190 30 190 42Z" fill="#c6a8f0" ${st()}/>`;
    g += `<path d="M60 30 Q60 0 95 -2 Q130 0 130 30Z" fill="#dff3ff" ${st()}/><path d="M95 -2 V30 M76 6 Q72 16 72 30 M114 6 Q118 16 118 30 M62 18 H128" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M60 30 Q60 0 95 -2 Q130 0 130 30Z" fill="none" ${st()}/>`;
    g += `<path d="M95 -2 V-14" ${st(1.4)}/><path d="M95 -14 l10 3.5 -10 3.5" fill="#ff8fb1" ${st(1)}/>`;
    g += sign(48, 40, 94, 'MINI MALL', '#fffdf9', '#9a6fd0', 10);
    const shop = (x, c, c2) => `${awning(x, 62, 34, c, 4, c2)}<rect x="${x + 3}" y="72" width="28" height="22" rx="3" fill="#d9f1fb" ${st(1.5)}/><path d="M${x + 6} 76 l6 -2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
    g += shop(12, '#ff8fb1') + shop(50, '#ffd36e') + shop(106, '#9fdcc4') + shop(144, '#a9c8f5');
    g += `<rect x="86" y="68" width="18" height="56" rx="2" fill="#d9f1fb" ${st(1.8)}/><path d="M95 68 V124" ${st(1.4)}/><rect x="80" y="64" width="30" height="6" rx="2" fill="#c6a8f0" ${st(1.3)}/>`;
    g += `<rect x="10" y="100" width="70" height="6" rx="2" fill="#efe6f8" ${st(1.2)}/><rect x="110" y="100" width="70" height="6" rx="2" fill="#efe6f8" ${st(1.2)}/>`;
    g += [[6, '#ff8fb1'], [184, '#9fdcc4']].map(([x, c]) => `<path d="M${x} 30 V4" ${st(1.4)}/><path d="M${x} 4 l${x < 50 ? 12 : -12} 4 l${x < 50 ? -12 : 12} 4" fill="${c}" ${st(1)}/>`).join('');
    g += `<path d="M2 124 q0 -9 9 -9 q9 0 9 9Z" fill="#8fd16f" ${st(1.3)}/><path d="M170 124 q0 -9 9 -9 q9 0 9 9Z" fill="#8fd16f" ${st(1.3)}/>`;
    return g; } },
  // The Starlight cinema: a marquee with bulbs and a big star on top.
  cinema: { w: 110, h: 112, draw: () => { let g = shadow(110, 112);
    g += `<rect x="8" y="30" width="94" height="82" rx="4" fill="#3f3a6b" ${st()}/>`;
    g += `<path d="${starPath(55, 12, 14)}" fill="#ffd36e" ${st(1.8)}/>`;
    g += `<rect x="2" y="38" width="106" height="22" rx="4" fill="#fff6e8" ${st(1.8)}/><text x="55" y="53" font-family="Sour Gummy, sans-serif" font-weight="800" font-size="9.5" fill="#c95f86" text-anchor="middle">NOW SHOWING</text>`;
    g += Array.from({ length: 13 }, (_, i) => `<circle cx="${7 + i * 8}" cy="38" r="1.8" fill="#fff3b0" stroke="${O}" stroke-width=".7"/><circle cx="${7 + i * 8}" cy="60" r="1.8" fill="#fff3b0" stroke="${O}" stroke-width=".7"/>`).join('');
    g += `<rect x="14" y="68" width="22" height="28" rx="2" fill="#ff8fb1" ${st(1.5)}/><text x="25" y="86" font-size="11" text-anchor="middle">🐮</text><rect x="74" y="68" width="22" height="28" rx="2" fill="#a9c8f5" ${st(1.5)}/><text x="85" y="86" font-size="11" text-anchor="middle">🚀</text>`;
    g += `<path d="M42 112 V80 a13 13 0 0 1 26 0 V112Z" fill="#c0392b" ${st(1.8)}/><path d="M55 67 V112" stroke="#8e2a20" stroke-width="1.4"/>`;
    g += `<rect x="38" y="110" width="34" height="4" rx="1.5" fill="#ff8fb1" ${st(1.1)}/>`;
    return g; } },
  // Buttercup Hospital: a cream cottage hospital with a pink roof, a heart sign and a little ambulance.
  hospital: { w: 130, h: 112, draw: () => { let g = shadow(130, 112);
    const heartP = (x, y, k) => `<path d="M${x} ${y + 8 * k} C${x - 14 * k} ${y - 2 * k} ${x - 7 * k} ${y - 12 * k} ${x} ${y - 4 * k} C${x + 7 * k} ${y - 12 * k} ${x + 14 * k} ${y - 2 * k} ${x} ${y + 8 * k}Z" fill="#ff7d9c" ${st(1.6)}/><path d="M${x} ${y - 3 * k} v${6 * k} M${x - 3 * k} ${y} h${6 * k}" stroke="#fff" stroke-width="${2.2 * k}" stroke-linecap="round"/>`;
    g += `<rect x="6" y="56" width="118" height="56" rx="4" fill="#fff6ec" ${st()}/><path d="M0 60 L10 42 H120 L130 60Z" fill="#ff9fb8" ${st()}/>${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${10 + i * 12.2} 43 l${(i - 4.5) * 2.2} 16" stroke="#fff" stroke-width="1.4" opacity=".55"/>`).join('')}`;
    g += `<rect x="38" y="24" width="54" height="88" rx="4" fill="#fffdf9" ${st()}/><path d="M32 28 L65 2 L98 28Z" fill="#ff8fae" ${st()}/>${heartP(65, 20, 0.8)}`;
    g += sign(33, 34, 64, 'HOSPITAL', '#fffdf9', '#e0709a', 9);
    g += pane(47, 54, 14, 16, '#cfe9f7') + pane(69, 54, 14, 16, '#cfe9f7') + pane(13, 68, 18, 18, '#fff3b0') + pane(99, 68, 18, 18, '#fff3b0') + flowerBox(11, 88, 22) + flowerBox(97, 88, 22);
    g += awning(46, 76, 38, '#ff9fb8', 5) + `<path d="M52 112 V88 h26 V112Z" fill="#d9f1fb" ${st(1.7)}/><path d="M65 88 V112" ${st(1.3)}/><path d="M56 94 l4 -3 M69 94 l4 -3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
    g += `<g transform="translate(92 94)"><path d="M0 14 V2 q0 -2 2 -2 H22 L29 6 q3 1 3 4 V14Z" fill="#fff" ${st(1.4)}/><path d="M21 2 l6 5 h-6Z" fill="#cfe9f7" ${st(0.9)}/><path d="M0 9.5 H32" stroke="#ff9fb8" stroke-width="2.4"/><rect x="13" y="-2.6" width="6" height="3" rx="1.4" fill="#ff5c78" ${st(0.9)}/>${[7, 25].map((x) => `<circle cx="${x}" cy="14.6" r="3.4" fill="#5c4c55" ${st(1.1)}/>`).join('')}</g>`;
    return g; } },
  // The Seaview hotel: three pastel storeys with balconies and a flag.
  hotel: { w: 112, h: 138, draw: () => { let g = shadow(112, 138);
    g += `<rect x="10" y="20" width="92" height="118" rx="4" fill="#ffe9d6" ${st()}/>`;
    g += `<path d="M4 24 Q4 12 16 12 H96 Q108 12 108 24Z" fill="#f2805a" ${st()}/>${sign(28, 2, 56, 'SEAVIEW', '#fffdf9', '#e0709a', 8)}`;
    for (const y of [30, 60, 90]) { g += [18, 46, 74].map((x) => pane(x, y, 20, 18, '#cfe9f7')).join(''); g += `<rect x="14" y="${y + 18}" width="84" height="5" rx="2" fill="#fff" ${st(1.3)}/>${Array.from({ length: 11 }, (_, i) => `<path d="M${18 + i * 7.6} ${y + 18} v5" stroke="${O}" stroke-width=".8"/>`).join('')}`; }
    g += awning(30, 112, 52, '#f2805a', 5) + door(46, 118, 20, 20, '#9fdcc4');
    g += `<path d="M100 12 V-8" ${st(1.4)}/><path d="M100 -8 l12 4 -12 4" fill="#a9c8f5" ${st(1)}/>`;
    g += `<g transform="translate(16 124)"><circle r="7" fill="#8fd16f" ${st(1.3)}/></g><g transform="translate(96 124)"><circle r="7" fill="#8fd16f" ${st(1.3)}/></g>`;
    return g; } },
  // The Clover spa: a round mint dome with steam curling up and a lotus.
  spa: { w: 108, h: 100, draw: () => { let g = shadow(108, 100);
    g += `<rect x="8" y="50" width="92" height="50" rx="5" fill="#f4fff8" ${st()}/>`;
    g += `<path d="M14 52 Q14 10 54 8 Q94 10 94 52Z" fill="#bfe8d6" ${st()}/><path d="M30 18 Q26 34 28 52 M54 8 V52 M78 18 Q82 34 80 52" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`;
    g += `<g transform="translate(54 4)"><path d="M0 0 Q-6 -8 0 -14 Q6 -8 0 0Z M0 0 Q-10 -4 -12 -10 Q-4 -10 0 0Z M0 0 Q10 -4 12 -10 Q4 -10 0 0Z" fill="#ffc9dc" ${st(1.2)}/></g>`;
    g += `<g opacity=".8"><path d="M24 0 q-4 -6 0 -12 q4 -6 0 -12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M86 2 q-4 -6 0 -12 q4 -6 0 -12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    g += sign(26, 54, 56, 'CLOVER SPA', '#fffdf9', '#4fa58a', 7.5);
    g += pane(14, 72, 16, 18, '#e6f6ff', true) + pane(78, 72, 16, 18, '#e6f6ff', true) + door(44, 72, 20, 28, '#ffc9dc');
    g += `<ellipse cx="22" cy="98" rx="12" ry="3" fill="#a9d8f0" ${st(1.1)}/>`;
    return g; } },
  // The aquarium: a blue glass dome with fish swimming inside and a wave sign.
  aquarium: { w: 120, h: 106, draw: () => { let g = shadow(120, 106);
    g += `<path d="M6 106 V60 Q6 6 60 4 Q114 6 114 60 V106Z" fill="#a9dcf5" ${st()}/>`;
    g += `<path d="M6 76 Q30 68 60 76 T114 76 V106 H6Z" fill="#7fc6ea"/>`;
    g += [[30, 44, '#ffb86b', 1], [76, 34, '#ff8fb1', -1], [56, 62, '#ffd36e', 1], [90, 60, '#c6a8f0', -1]].map(([x, y, c, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)"><path d="M-8 0 Q0 -7 8 0 Q0 7 -8 0Z" fill="${c}" ${st(1.1)}/><path d="M8 0 L13 -4 V4Z" fill="${c}" ${st(1.1)}/><circle cx="-3" cy="-1" r="1" fill="${O}"/></g>`).join('');
    g += [[20, 30], [24, 22], [100, 44], [96, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff" opacity=".8"/>`).join('');
    g += `<path d="M20 106 q0 -14 4 -22 M28 106 q0 -10 -3 -16 M96 106 q0 -14 -4 -22" stroke="#6cbf5c" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M60 4 V106 M24 16 Q14 50 16 106 M96 16 Q106 50 104 106" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/>`;
    g += `<path d="M6 106 V60 Q6 6 60 4 Q114 6 114 60 V106Z" fill="none" ${st()}/>`;
    g += sign(30, 84, 60, 'AQUARIUM', '#fffdf9', '#4f8fc0', 8);
    return g; } },
  // The seashell arcade: neon sign, a claw machine in the window and flashing lights.
  arcade: { w: 106, h: 104, draw: () => { let g = shadow(106, 104);
    g += `<rect x="6" y="30" width="94" height="74" rx="5" fill="#ffe3f1" ${st()}/>`;
    g += `<path d="M2 34 Q53 -4 104 34Z" fill="#ff9fbf" ${st()}/><path d="M53 4 q-12 0 -14 12 q7 5 14 5 q7 0 14 -5 q-2 -12 -14 -12Z" fill="#fff6e8" ${st(1.4)}/><path d="M53 4 V21 M46 7 L48 20 M60 7 L58 20" stroke="${O}" stroke-width="1"/>`;
    g += `<rect x="16" y="34" width="74" height="16" rx="8" fill="#3f3a6b" ${st(1.6)}/><text x="53" y="46" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="10" fill="#9ff3ff" text-anchor="middle">ARCADE</text>`;
    g += `<rect x="12" y="58" width="32" height="32" rx="3" fill="#d9f1fb" ${st(1.5)}/><path d="M28 58 V68" ${st(1.2)}/><path d="M23 68 h10 l-2 5 M23 68 l2 5" fill="none" ${st(1.2)}/>${[[18, 84, '#ff8fb1'], [26, 86, '#ffd36e'], [36, 84, '#c6a8f0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" stroke="${O}" stroke-width=".9"/>`).join('')}`;
    g += door(62, 66, 26, 38, '#a9c8f5');
    g += Array.from({ length: 6 }, (_, i) => `<circle class="bay-blink" style="animation-delay:${i * 0.2}s" cx="${18 + i * 14}" cy="54" r="2" fill="${['#ff8fb1', '#ffd36e', '#9ff3ff'][i % 3]}"/>`).join('');
    return g; } },
  // The little station where the train from home pulls in.
  station: { w: 100, h: 92, draw: () => { let g = shadow(100, 92);
    g += `<rect x="8" y="40" width="84" height="52" rx="3" fill="#fff6e8" ${st()}/>`;
    g += `<path d="M0 44 L14 22 H86 L100 44Z" fill="#9d7bd8" ${st()}/>`;
    g += `<rect x="38" y="4" width="24" height="20" rx="3" fill="#fffdf9" ${st(1.6)}/><circle cx="50" cy="14" r="6.5" fill="#fff" ${st(1.3)}/><path d="M50 14 V9.5 M50 14 L53 15.5" ${st(1.2)}/>`;
    g += sign(18, 46, 64, 'BUTTERCUP BAY', '#fffdf9', '#7a5cc0', 7);
    g += pane(16, 64, 16, 16, '#fff3b0') + pane(68, 64, 16, 16, '#fff3b0') + door(40, 64, 20, 28, '#ffd36e');
    return g; } },
};

// The train that brings you to town (drawn at the station).
export const TRAIN = () => `<g><rect x="0" y="12" width="44" height="26" rx="6" fill="#ff8fb1" ${st()}/><rect x="6" y="17" width="12" height="10" rx="2" fill="#dff4ff" ${st(1.4)}/><rect x="24" y="17" width="12" height="10" rx="2" fill="#dff4ff" ${st(1.4)}/><rect x="44" y="4" width="34" height="34" rx="6" fill="#9fdcc4" ${st()}/><rect x="50" y="10" width="14" height="12" rx="2" fill="#dff4ff" ${st(1.4)}/><rect x="66" y="-6" width="8" height="12" rx="2" fill="#6b5a55" ${st(1.4)}/><path d="M78 32 L88 38 H78Z" fill="#ffd36e" ${st(1.2)}/>${[10, 32, 54, 70].map((x) => `<circle cx="${x}" cy="40" r="5.5" fill="#6b5a55" ${st(1.6)}/><circle cx="${x}" cy="40" r="2" fill="#e8e2dc"/>`).join('')}<g class="bay-steam" opacity=".85"><circle cx="70" cy="-12" r="4" fill="#fff"/><circle cx="76" cy="-20" r="5" fill="#fff"/><circle cx="72" cy="-30" r="6" fill="#fff"/></g></g>`;

// Shop fronts inside the mini mall, each in a 120 x 120 box.
const front = (c, c2, name, ink, inside) => `<svg viewBox="0 0 120 120"><rect x="4" y="16" width="112" height="100" rx="8" fill="#fffdf9" ${st(2.4)}/><rect x="4" y="16" width="112" height="22" rx="8" fill="${c}" ${st(2.4)}/><text x="60" y="32" font-family="Cherry Bomb One, Sour Gummy, sans-serif" font-size="11" fill="${ink}" text-anchor="middle">${name}</text>${awning(8, 38, 104, c2, 7)}<rect x="14" y="54" width="92" height="56" rx="5" fill="#eef8ff" ${st(1.8)}/>${inside}</svg>`;
export const MALL_FRONTS = {
  curio: () => front('#e8d1b0', '#b4835a', 'Curio corner', '#6b4a3f', `<rect x="24" y="62" width="34" height="42" rx="3" fill="#fff6e8" ${st(1.5)}/><path d="M24 76 H58 M24 90 H58" ${st(1.2)}/><circle cx="33" cy="71" r="4" fill="#9fd8f0" ${st(1)}/><path d="M44 74 l4 -8 l4 8Z" fill="#ffd36e" ${st(1)}/><rect x="30" y="80" width="8" height="8" rx="2" fill="#ff8fb1" ${st(1)}/><circle cx="49" cy="85" r="4" fill="#c6a8f0" ${st(1)}/><path d="M80 104 V78" ${st(1.6)}/><circle cx="80" cy="72" r="10" fill="#9fd8f0" ${st(1.6)}/><path d="M72 70 q8 -6 16 2" stroke="#8fd16f" stroke-width="2.4" fill="none"/><path d="M74 104 h12" ${st(1.8)}/><path d="${starPath(96, 64, 4)}" fill="#ffd36e" ${st(1)}/>`),
  home: () => front('#ffc9dc', '#ff8fb1', 'Home &amp; Co', '#fff', `<rect x="22" y="80" width="40" height="18" rx="5" fill="#ff8fb1" ${st(1.4)}/><rect x="20" y="72" width="8" height="26" rx="3" fill="#ff8fb1" ${st(1.4)}/><rect x="56" y="72" width="8" height="26" rx="3" fill="#ff8fb1" ${st(1.4)}/><path d="M84 98 V70" ${st(1.4)}/><path d="M76 70 h16 l-4 -10 h-8Z" fill="#ffd36e" ${st(1.4)}/><rect x="74" y="96" width="20" height="4" rx="2" fill="#e3b47c" ${st(1)}/>`),
  gems: () => front('#c6a8f0', '#9d7bd8', 'Sparkle Gems', '#fff', `<path d="M40 70 h20 l8 10 l-18 22 l-18 -22Z" fill="#ffc9dc" ${st(1.6)}/><path d="M32 80 h36 M50 70 l-6 10 l6 22 l6 -22 l-6 -10" stroke="${O}" stroke-width="1" fill="none"/><path d="M80 86 C70 78 72 68 80 74 C88 68 90 78 80 86Z" fill="#ff8fb1" ${st(1.4)}/><path d="${starPath(92, 64, 5)}" fill="#ffd36e" ${st(1)}/>`),
  scoops: () => front('#fff3b0', '#ffd36e', 'Sweet Scoops', '#e0709a', `<path d="M42 78 L50 104 L58 78Z" fill="#e8b878" ${st(1.5)}/><circle cx="50" cy="72" r="9" fill="#ffc9dc" ${st(1.5)}/><circle cx="50" cy="61" r="7" fill="#bfe8d6" ${st(1.5)}/><circle cx="50" cy="53" r="2.4" fill="#e0475a" ${st(1)}/><path d="M78 78 L84 104 L90 78Z" fill="#e8b878" ${st(1.5)}/><circle cx="84" cy="72" r="8" fill="#fff6c8" ${st(1.5)}/>${[[80, 70], [86, 68], [84, 75]].map(([x, y]) => `<path d="M${x} ${y} l2 -1" stroke="#ff8fb1" stroke-width="1.6" stroke-linecap="round"/>`).join('')}`),
  souvenir: () => front('#bfe8d6', '#8fcf98', 'Bay Souvenirs', '#3f7a5a', `<path d="M30 100 Q30 76 50 74 Q50 100 30 100Z" fill="#ffd6e5" ${st(1.4)}/><path d="M30 100 Q40 86 50 74" stroke="${O}" stroke-width="1"/><circle cx="76" cy="84" r="13" fill="#dff4ff" ${st(1.6)}/><path d="M66 90 q10 -6 20 0" stroke="#8fd16f" stroke-width="3" fill="none"/><path d="M72 76 l4 6 4 -6" fill="#fff" ${st(1)}/><rect x="66" y="96" width="20" height="6" rx="2" fill="#c6a8f0" ${st(1.2)}/>`),
  pets: () => front('#ffe2b8', '#e0a96e', 'Paws &amp; Purrs', '#7a4a22', `<ellipse cx="40" cy="96" rx="18" ry="7" fill="#c6a8f0" ${st(1.5)}/><ellipse cx="40" cy="93" rx="12" ry="4" fill="#efe3ff" ${st(1)}/><circle cx="34" cy="84" r="5" fill="#fff" ${st(1.2)}/><circle cx="46" cy="84" r="5" fill="#fff" ${st(1.2)}/><path d="M66 74 h28 l-3 24 h-22z" fill="#ffd28a" ${st(1.5)}/><path d="M64 74 h32" ${st(2)}/><path d="M72 66 q8 -8 16 0" fill="none" ${st(1.6)}/><circle cx="80" cy="86" r="4" fill="#ff8fb1" ${st(1)}/><circle cx="75" cy="81" r="1.8" fill="#ff8fb1"/><circle cx="80" cy="79" r="1.8" fill="#ff8fb1"/><circle cx="85" cy="81" r="1.8" fill="#ff8fb1"/>`),
  gifts: () => front('#a9c8f5', '#6f93cf', 'Petal &amp; Post', '#fff', `<rect x="26" y="76" width="30" height="24" rx="3" fill="#ffc9dc" ${st(1.5)}/><path d="M41 76 V100 M26 86 H56" stroke="#ff5c8a" stroke-width="3"/><path d="M41 76 q-8 -10 -12 -2 q4 4 12 2 q8 -10 12 -2 q-4 4 -12 2" fill="#ff8fb1" ${st(1.2)}/><rect x="66" y="70" width="32" height="22" rx="2" fill="#fff" ${st(1.5)}/><path d="M66 70 L82 84 L98 70" fill="none" ${st(1.3)}/><path d="M82 96 C76 92 77 88 82 90 C87 88 88 92 82 96Z" fill="#ff8fb1" ${st(1)}/>`),
};

// Decor from the souvenir shop, placed on the map. Each art piece fits roughly in a 40 x 40 box.
export const DECOR_ART = {
  bench: () => `<g><ellipse cx="20" cy="36" rx="18" ry="3" fill="rgba(107,74,63,.16)"/><rect x="2" y="12" width="36" height="8" rx="2" fill="#e3b47c" ${st(1.4)}/><rect x="2" y="22" width="36" height="6" rx="2" fill="#e3b47c" ${st(1.4)}/><path d="M6 28 V36 M34 28 V36" ${st(1.8)}/></g>`,
  lamps: () => `<g><ellipse cx="20" cy="40" rx="8" ry="2.4" fill="rgba(107,74,63,.16)"/><path d="M20 40 V8" stroke="#6b5a55" stroke-width="3"/><path d="M12 8 h16 l-3 -8 h-10Z" fill="#fff3b0" ${st(1.4)}/><circle cx="20" cy="4" r="10" fill="#fff3b0" opacity=".35"/></g>`,
  flowers: () => `<g><ellipse cx="20" cy="32" rx="20" ry="8" fill="#b4835a" ${st(1.4)}/><ellipse cx="20" cy="29" rx="17" ry="6" fill="#8fd16f"/>${[[8, 28, '#ff8fb1'], [16, 24, '#ffd86b'], [24, 27, '#c6a8f0'], [31, 25, '#ff8fb1'], [20, 31, '#fff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c}" stroke="${O}" stroke-width=".9"/>`).join('')}</g>`,
  statue: () => `<g><ellipse cx="20" cy="42" rx="16" ry="3" fill="rgba(107,74,63,.16)"/><rect x="6" y="30" width="28" height="12" rx="2" fill="#e8e0f0" ${st(1.5)}/><ellipse cx="20" cy="22" rx="12" ry="9" fill="#fff" ${st(1.5)}/><circle cx="12" cy="13" r="6" fill="#fff" ${st(1.4)}/><path d="M8 8 l-2 -4 M15 8 l2 -4" ${st(1.2)}/><ellipse cx="11" cy="16" rx="3" ry="2" fill="#ffc9dc"/><path d="M22 18 q4 -2 6 2 q-2 4 -6 2Z" fill="#c7b9e6"/><path d="M26 36 h2" stroke="#ffd36e" stroke-width="2"/></g>`,
  fountain: () => `<g><ellipse cx="22" cy="34" rx="22" ry="8" fill="#cfe9f7" ${st(1.6)}/><ellipse cx="22" cy="33" rx="16" ry="4.5" fill="#a9d8f0"/><rect x="19" y="14" width="6" height="18" fill="#e8e0f0" ${st(1.3)}/><path d="M22 14 q-8 -12 -12 0 M22 14 q8 -12 12 0" stroke="#7fc6ea" stroke-width="2" fill="none"/></g>`,
  bunting: () => `<g><path d="M0 4 Q60 22 120 4" fill="none" ${st(1.4)}/>${Array.from({ length: 9 }, (_, i) => { const x = 8 + i * 13; const y = 4 + Math.sin((x / 120) * Math.PI) * 12; return `<path d="M${x - 5} ${y} L${x + 5} ${y} L${x} ${y + 10}Z" fill="${['#ff8fb1', '#ffd36e', '#9fdcc4', '#a9c8f5', '#c6a8f0'][i % 5]}" ${st(1)}/>`; }).join('')}</g>`,
  umbrellas: () => `<g>${[[0, '#ff8fb1'], [34, '#9fdcc4'], [68, '#ffd36e']].map(([x, c]) => `<g transform="translate(${x} 0)"><ellipse cx="16" cy="38" rx="12" ry="3" fill="rgba(107,74,63,.14)"/><path d="M16 12 V38" ${st(1.4)}/><path d="M0 14 Q16 -4 32 14Z" fill="${c}" ${st(1.4)}/><path d="M16 0 V14 M8 4 L10 14 M24 4 L22 14" stroke="#fff" stroke-width="1.2"/><rect x="4" y="34" width="20" height="5" rx="2" fill="#fff" ${st(1)}/></g>`).join('')}</g>`,
  balloon: () => `<g class="bay-float"><path d="M20 0 C40 0 44 22 28 36 H12 C-4 22 0 0 20 0Z" fill="#ffc9dc" ${st(1.6)}/><path d="M20 0 C12 10 12 26 16 36 M20 0 C28 10 28 26 24 36" stroke="#ff8fb1" stroke-width="2.6" fill="none"/><path d="M13 36 L15 44 M27 36 L25 44" ${st(1.1)}/><rect x="13" y="44" width="14" height="9" rx="2" fill="#e3b47c" ${st(1.4)}/></g>`,
  sandcastle: () => `<g><ellipse cx="22" cy="36" rx="22" ry="4" fill="#f3d9a8"/><rect x="6" y="18" width="32" height="18" fill="#f3d39a" ${st(1.4)}/><rect x="2" y="10" width="12" height="26" fill="#f3d39a" ${st(1.4)}/><rect x="30" y="10" width="12" height="26" fill="#f3d39a" ${st(1.4)}/><path d="M2 10 v-3 h3 v3 h3 v-3 h3 v3 h3 M30 10 v-3 h3 v3 h3 v-3 h3 v3 h3" fill="none" ${st(1.1)}/><path d="M22 28 a4 4 0 0 1 4 4 v4 h-8 v-4 a4 4 0 0 1 4 -4Z" fill="#e3b47c" ${st(1.1)}/><path d="M8 10 V0 l6 2.5 -6 2.5" fill="#ff8fb1" ${st(1)}/></g>`,
  kites: () => `<g class="bay-float"><path d="M10 0 L20 12 L10 26 L0 12Z" fill="#ffd36e" ${st(1.4)}/><path d="M10 0 V26 M0 12 H20" stroke="${O}" stroke-width="1"/><path d="M10 26 q-4 6 2 10 q6 4 0 10" stroke="${O}" stroke-width="1.1" fill="none"/><path d="M40 8 L50 18 L40 30 L30 18Z" fill="#9fdcc4" ${st(1.4)}/><path d="M40 30 q4 6 -2 10 q-6 4 0 10" stroke="${O}" stroke-width="1.1" fill="none"/></g>`,
};

// The explorer's finds, little things washed up or tucked away around the bay.
export const FIND_ART = {
  shell: `<path d="M20 30 Q4 26 6 12 Q12 4 20 4 Q28 4 34 12 Q36 26 20 30Z" fill="#ffc9dc" ${st(1.6)}/><path d="M20 30 L12 8 M20 30 L20 5 M20 30 L28 8 M20 30 L8 16 M20 30 L32 16" stroke="${O}" stroke-width="1"/>`,
  starfish: `<path d="${starPath(20, 19, 15)}" fill="#ffb86b" ${st(1.6)}/><circle cx="20" cy="19" r="2" fill="#fff"/>`,
  bottle: `<path d="M14 12 h12 v4 q6 3 6 10 v8 q0 3 -3 3 h-18 q-3 0 -3 -3 v-8 q0 -7 6 -10Z" fill="#bfe8d6" ${st(1.6)}/><rect x="15" y="6" width="10" height="6" rx="1.5" fill="#e3b47c" ${st(1.3)}/><rect x="13" y="22" width="14" height="9" rx="1" fill="#fff6e8" ${st(1)}/>`,
  book: `<path d="M6 10 q7 -4 14 0 q7 -4 14 0 v20 q-7 -4 -14 0 q-7 -4 -14 0Z" fill="#fff" ${st(1.6)}/><path d="M20 10 V30" stroke="${O}" stroke-width="1.2"/><path d="M9 15 h7 M9 19 h7 M24 15 h7 M24 19 h7" stroke="#c9b8b0" stroke-width="1.2"/>`,
  horseshoe: `<path d="M8 6 V20 a12 12 0 0 0 24 0 V6 h-7 V20 a5 5 0 0 1 -10 0 V6Z" fill="#ffd36e" ${st(1.6)}/>`,
  seaglass: `<path d="M8 22 L14 8 L28 10 L32 24 L20 32Z" fill="#9ff3e0" opacity=".9" ${st(1.6)}/><path d="M14 14 l5 -2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  pearl: `<path d="M4 24 Q20 6 36 24 Q20 34 4 24Z" fill="#c7b9e6" ${st(1.6)}/><circle cx="20" cy="22" r="6" fill="#fff" ${st(1.3)}/><circle cx="18" cy="20" r="1.6" fill="#fff6fb"/>`,
  map: `<path d="M4 8 L14 4 L26 8 L36 4 V30 L26 34 L14 30 L4 34Z" fill="#fff3d6" ${st(1.6)}/><path d="M14 4 V30 M26 8 V34" stroke="#c9b8b0" stroke-width="1"/><path d="M8 26 q6 -10 12 -6 q6 4 10 -8" stroke="#e0709a" stroke-width="1.4" fill="none" stroke-dasharray="2 2"/><path d="M28 10 l4 4 M32 10 l-4 4" stroke="#e0475a" stroke-width="1.6"/>`,
  coin: `<circle cx="20" cy="20" r="13" fill="#ffd36e" ${st(1.6)}/><circle cx="20" cy="20" r="9" fill="none" stroke="#e0a93c" stroke-width="1.4"/><text x="20" y="24.5" font-size="12" font-weight="800" text-anchor="middle" fill="#a8742a" font-family="sans-serif">$</text>`,
  postcard: `<rect x="4" y="8" width="32" height="22" rx="2" fill="#fff" ${st(1.6)}/><rect x="25" y="11" width="8" height="9" rx="1" fill="#ffc9dc" ${st(1)}/><path d="M8 16 h12 M8 20 h12 M8 24 h9" stroke="#c9b8b0" stroke-width="1.2"/>`,
  crab: `<ellipse cx="20" cy="24" rx="11" ry="8" fill="#ff8f7a" ${st(1.6)}/><path d="M9 20 q-6 -4 -4 -10 q4 2 4 6 M31 20 q6 -4 4 -10 q-4 2 -4 6" fill="#ff8f7a" ${st(1.3)}/><circle cx="16" cy="20" r="1.4" fill="${O}"/><circle cx="24" cy="20" r="1.4" fill="${O}"/><path d="M17 26 q3 2 6 0" stroke="${O}" stroke-width="1.1" fill="none"/><path d="M10 30 l-4 3 M30 30 l4 3" ${st(1.2)}/>`,
  ticket: `<path d="M4 12 h32 v4 a4 4 0 0 0 0 8 v4 h-32 v-4 a4 4 0 0 0 0 -8Z" fill="#ffd6e5" ${st(1.6)}/><path d="M14 12 V28" stroke="${O}" stroke-width="1" stroke-dasharray="2 2"/><path d="${starPath(25, 20, 5)}" fill="#ffd36e" ${st(1)}/>`,
};
export const findSVG = (id) => `<svg viewBox="0 0 40 40">${FIND_ART[id] || FIND_ART.shell}</svg>`;
export const buildingSVG = (id) => { const a = BAY_ART[id]; return `<svg viewBox="-8 -18 ${a.w + 16} ${a.h + 28}">${a.draw()}</svg>`; };

// Special moves for Rare and Legendary spirits. Each one plays by itself every few seconds:
// the dragon breathes fire, Hexie vanishes in a prank poof, Moonmilk sends a star shower, and so on.
// Plain SVG animation (no timers), and only on spirits that are animating (never the still grid cards).
const OUT = '#6b4a3f';
const B = 1.5; // first move shortly after the spirit appears
const f = (t, D) => (Math.min(Math.max(t, 0), D) / D).toFixed(4);
const kt = (ts, D) => ts.map((t) => f(t, D)).join(';');
const rep = (D) => `dur="${D}s" begin="${B}s" repeatCount="indefinite"`;
// Visible only between t0 and t1 seconds of each cycle.
const show = (D, t0, t1, fade = 0.25) => `<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;${kt([t0, t0 + fade, t1 - fade, t1], D)};1" ${rep(D)}/>`;
// Move from (x0,y0) to (x1,y1) between t0 and t1.
const glide = (D, t0, t1, x0, y0, x1, y1) => `<animateTransform attributeName="transform" type="translate" values="${x0} ${y0};${x0} ${y0};${x1} ${y1};${x1} ${y1}" keyTimes="0;${kt([t0, t1], D)};1" ${rep(D)}/>`;
// Grow from nothing at (x,y) and back.
const grow = (D, t0, t1, x, y, peak = 1) => `<animateTransform attributeName="transform" type="scale" values=".01;.01;${peak};${peak};.01;.01" keyTimes="0;${kt([t0, t0 + 0.35, t1 - 0.3, t1], D)};1" ${rep(D)} additive="sum"/>`;
const at = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`;
const twinkle = (x, y, r, c = '#fff') => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const star = (r, c) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = (Math.PI / 5) * i - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(rr * Math.cos(a)).toFixed(1)} ${(rr * Math.sin(a)).toFixed(1)}`; }).join(' ')}Z" fill="${c}" stroke="${OUT}" stroke-width=".7" stroke-linejoin="round"/>`;
const heart = (s, c = '#ff6f9c') => `<path d="M0 ${s * 0.35} C${-s * 0.9} ${-s * 0.25} ${-s * 0.45} ${-s * 0.85} 0 ${-s * 0.35} C${s * 0.45} ${-s * 0.85} ${s * 0.9} ${-s * 0.25} 0 ${s * 0.35}Z" fill="${c}" stroke="${OUT}" stroke-width=".7"/>`;
const bubble = (text, w = 22) => `<rect x="${-w / 2}" y="-7" width="${w}" height="12" rx="6" fill="#fff" stroke="${OUT}" stroke-width="1.2"/><path d="M-3 5 L-5 9 L1 5Z" fill="#fff" stroke="${OUT}" stroke-width="1" stroke-linejoin="round"/><text x="0" y="2.2" text-anchor="middle" font-size="6.4" font-weight="800" fill="${OUT}" font-family="sans-serif">${text}</text>`;
// Something rises from (x,y) and fades, between t0 and t1.
const floatUp = (D, t0, t1, x, y, dx, dy, inner) => `<g opacity="0">${show(D, t0, t1)}<g>${glide(D, t0, t1, x, y, x + dx, y + dy)}${inner}</g></g>`;

// Whole-body moves, put on a group around the plush.
const BODY = {
  hop: (D, t0) => `<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -7;0 0;0 -4;0 0;0 0" keyTimes="0;${kt([t0, t0 + 0.25, t0 + 0.5, t0 + 0.7, t0 + 0.9], D)};1" ${rep(D)}/>`,
  shake: (D, t0) => `<animateTransform attributeName="transform" type="rotate" values="0 40 80;0 40 80;-6 40 80;6 40 80;-6 40 80;6 40 80;-3 40 80;0 40 80;0 40 80" keyTimes="0;${kt([t0, t0 + 0.15, t0 + 0.3, t0 + 0.45, t0 + 0.6, t0 + 0.75, t0 + 0.9], D)};1" ${rep(D)}/>`,
  lean: (D, t0, t1) => `<animateTransform attributeName="transform" type="rotate" values="0 40 80;0 40 80;-7 40 80;-7 40 80;0 40 80;0 40 80" keyTimes="0;${kt([t0, t0 + 0.3, t1 - 0.3, t1], D)};1" ${rep(D)}/>`,
  fly: (D, t0, t1) => `<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -10;0 -8;0 -11;0 0;0 0" keyTimes="0;${kt([t0, t0 + 0.4, (t0 + t1) / 2, t1 - 0.4, t1], D)};1" ${rep(D)}/>`,
  vanish: (D, t0, t1) => `<animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;${kt([t0 + 0.3, t0 + 0.5, t1 - 0.4, t1], D)};1" ${rep(D)}/>`,
};

export const MOVES = {
  // Puffscale: breathes a big puff of fire (with sparkles).
  puffscale: { D: 12, name: 'breathes fire', body: (D) => BODY.lean(D, 0, 2.2), fx: (D) => {
    const flame = (c, s) => `<path d="M0 -${3 * s} Q${12 * s} -${11 * s} ${22 * s} -${8 * s} Q${30 * s} -${13 * s} ${38 * s} -${4 * s} Q${33 * s} 0 ${39 * s} ${4 * s} Q${30 * s} ${11 * s} ${22 * s} ${8 * s} Q${12 * s} ${11 * s} 0 ${3 * s}Z" fill="${c}"/>`;
    return `<g transform="translate(43 59) rotate(-8)"><g opacity="0">${show(D, 0.3, 2.1, 0.15)}<g>
        <animateTransform attributeName="transform" type="scale" values=".05;.05;1;.9;1.05;.05;.05" keyTimes="0;${kt([0.3, 0.7, 1.1, 1.6, 2.1], D)};1" ${rep(D)}/>
        <g><animateTransform attributeName="transform" type="translate" values="0 0;0 -1;0 1;0 0" dur=".3s" repeatCount="indefinite"/>${flame('#ff7a3a', 1)}${flame('#ffb347', 0.75)}${flame('#ffe07a', 0.45)}</g>
      </g></g></g>
      ${[[0.5, 2.0, 66, 50, 10, -14], [0.7, 2.2, 70, 60, 8, -6], [0.9, 2.3, 62, 66, 12, 4]].map(([a, b, x, y, dx, dy]) => floatUp(D, a, b, x, y, dx, dy, twinkle(0, 0, 2.4, '#ffe07a'))).join('')}
      ${floatUp(D, 2.0, 3.4, 74, 52, 2, -14, `<circle r="3.4" fill="#d9d2cc" opacity=".8"/><circle cx="3" cy="-2" r="2.4" fill="#e9e4df" opacity=".8"/>`)}`;
  } },
  // Hexie: vanishes in a pink prank poof, then pops back with a giggle and a heart.
  hexie: { D: 12, name: 'does a prank poof', body: (D) => BODY.vanish(D, 0, 2.0), fx: (D) => {
    const puffs = [[40, 32, 12], [24, 46, 12], [56, 46, 12], [26, 66, 12], [54, 66, 12], [40, 74, 10], [40, 52, 18]];
    return `${puffs.map(([x, y, r], i) => `<g transform="translate(${x} ${y})"><g opacity="0">${show(D, 0.3 + i * 0.04, 2.0, 0.3)}<g>${grow(D, 0.3 + i * 0.04, 2.0, 0, 0, 1)}<circle r="${r}" fill="${i % 2 ? '#ffc2d4' : '#ffd9e5'}" stroke="${OUT}" stroke-width=".9"/></g></g></g>`).join('')}
      ${[[14, 30], [66, 28], [12, 70], [68, 72]].map(([x, y], i) => floatUp(D, 0.5 + i * 0.1, 1.9, x, y, 0, -4, twinkle(0, 0, 2.6, i % 2 ? '#fff' : '#ff8fb1'))).join('')}
      ${floatUp(D, 2.0, 3.6, 62, 36, 4, -12, bubble('hehe!', 24))}
      ${floatUp(D, 2.1, 3.6, 40, 30, 0, -18, heart(6))}`;
  } },
  // Moonmilk: a shower of shooting stars.
  moonmilk: { D: 12, name: 'makes a star shower', body: (D) => BODY.hop(D, 0.2), fx: (D) => [[8, 0.2, '#ffe08f'], [22, 0.6, '#fff'], [36, 0.35, '#ffe08f'], [50, 0.8, '#fff'], [64, 0.45, '#ffe08f'], [74, 1.0, '#fff'], [16, 1.2, '#fff'], [58, 1.3, '#ffe08f']]
    .map(([x, t, c]) => `<g opacity="0">${show(D, t, t + 1.6, 0.2)}<g>${glide(D, t, t + 1.6, x, -6, x - 10, 88)}${star(3.4, c)}</g></g>`).join('') },
  // Duskwing: flaps its wings and flutters up.
  duskwing: { D: 12, name: 'flaps its wings', body: (D) => BODY.fly(D, 0, 2.4),
    side: (D, inner) => `<g transform="translate(40 40)"><g><animateTransform attributeName="transform" type="scale" values="1 1;1 1;.5 1.1;1 1;.5 1.1;1 1;.5 1.1;1 1;.5 1.1;1 1;1 1" keyTimes="0;${kt([0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4], D)};1" ${rep(D)}/><g transform="translate(-40 -40)">${inner}</g></g></g>`,
    fx: (D) => [[14, 60, 0.4], [66, 64, 0.7], [24, 72, 1.0], [58, 74, 1.3]].map(([x, y, t]) => floatUp(D, t, t + 1.4, x, y, 0, 10, twinkle(0, 0, 2.2, '#ff8fb5'))).join('') },
  // Marigold: a swirl of marigold petals and a warm glow.
  marigold: { D: 12, name: 'swirls marigold petals', body: (D) => BODY.hop(D, 0.2), fx: (D) => `<circle cx="40" cy="52" r="34" fill="#ffb347" opacity="0">${'<animate attributeName="opacity" values="0;0;.35;0;0" keyTimes="0;' + kt([0.2, 0.7, 2.2], D) + ';1" ' + rep(D) + '/>'}</circle>`
    + Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; const x = 40 + Math.cos(a) * 36; const y = 50 + Math.sin(a) * 34; return `<g opacity="0">${show(D, 0.3, 2.4, 0.3)}<g>${glide(D, 0.3, 2.4, 40, 50, x, y)}<ellipse rx="3" ry="1.8" fill="${i % 2 ? '#f59a2a' : '#ffc44d'}" stroke="${OUT}" stroke-width=".5" transform="rotate(${(a * 180) / Math.PI})"/></g></g>`; }).join('') },
  // Honeydrop: happy bounce and honey hearts.
  honeydrop: { D: 15, name: 'bounces out honey hearts', body: (D) => BODY.hop(D, 0.2), fx: (D) => [[30, 0.3], [44, 0.6], [54, 0.9]].map(([x, t]) => floatUp(D, t, t + 1.8, x, 26, (x - 42) / 2, -24, heart(5.4, '#ffc83a'))).join('') },
  // Moochi: a big happy "Moo!".
  moochi: { D: 15, name: 'says moo', body: (D) => BODY.hop(D, 0.2), fx: (D) => `${floatUp(D, 0.2, 2.4, 60, 22, 4, -8, bubble('Moo!', 22))}${floatUp(D, 0.6, 2.4, 22, 30, -4, -14, heart(4.4))}` },
  // Snowpuff: shivers and makes it snow.
  snowpuff: { D: 15, name: 'makes it snow', body: (D) => BODY.shake(D, 0.2), fx: (D) => [[10, 0.2], [24, 0.6], [38, 0.3], [52, 0.8], [66, 0.4], [74, 1.0], [30, 1.2], [60, 1.4]]
    .map(([x, t]) => `<g opacity="0">${show(D, t, t + 2, 0.3)}<g>${glide(D, t, t + 2, x, -4, x + 4, 86)}<circle r="2.2" fill="#fff" stroke="#9cc4ee" stroke-width=".8"/></g></g>`).join('') },
  // Bubblepop: blows a giant bubble that floats off and pops.
  bubblepop: { D: 15, name: 'blows a giant bubble', body: (D) => BODY.hop(D, 2.2), fx: (D) => `<g opacity="0">${show(D, 0.2, 2.3, 0.2)}<g>${glide(D, 0.2, 2.3, 40, 62, 62, 14)}<g>${grow(D, 0.2, 2.3, 0, 0, 1)}<circle r="10" fill="#ffd6ec" fill-opacity=".7" stroke="#ff84c4" stroke-width="1.2"/><ellipse cx="-3.4" cy="-3.6" rx="2.6" ry="1.6" fill="#fff"/></g></g></g>`
    + [[-8, -6], [8, -6], [-7, 7], [8, 6]].map(([dx, dy]) => floatUp(D, 2.25, 3.0, 62, 14, dx, dy, twinkle(0, 0, 2.4, '#ff84c4'))).join('') },
  // Grumbo: a grumpy stomp... that ends in a heart.
  grumbo: { D: 15, name: 'does a grumpy stomp', body: (D) => BODY.shake(D, 0.2), fx: (D) => `${floatUp(D, 0.2, 2.0, 60, 24, 2, -6, bubble('Hmph!', 24))}${[[22, 0.3], [58, 0.5]].map(([x, t]) => floatUp(D, t, t + 1, x, 84, (x - 40) / 3, -4, '<circle r="3.4" fill="#e7dccd" opacity=".9"/><circle cx="3" cy="1" r="2.2" fill="#efe6da"/>')).join('')}${floatUp(D, 2.0, 3.6, 40, 30, 0, -16, heart(5.4))}` },
  // Weewoo: lights flash and it calls out "Wee woo!".
  weewoo: { D: 15, name: 'sounds its siren', body: (D) => BODY.shake(D, 0.2), fx: (D) => `<circle cx="40" cy="22" r="26" fill="#ff7f8f" opacity="0"><animate attributeName="opacity" values="0;0;.35;0;.35;0;0" keyTimes="0;${kt([0.2, 0.6, 1.0, 1.4, 1.8], D)};1" ${rep(D)}/></circle><circle cx="40" cy="22" r="26" fill="#8cc4f2" opacity="0"><animate attributeName="opacity" values="0;0;.35;0;.35;0;0" keyTimes="0;${kt([0.4, 0.8, 1.2, 1.6, 2.0], D)};1" ${rep(D)}/></circle>${floatUp(D, 0.2, 2.4, 58, 18, 4, -8, bubble('Wee woo!', 34))}` },
};

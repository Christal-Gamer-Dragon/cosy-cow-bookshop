// Chibi dogs drawn from the family's own pups. Same proportions as the cats in pets.js.
const OUT = '#5a3d33';
const st = (w = 2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const DOGS = [
  { id: 'dog-dapple', name: 'Dapple doxie pup', kind: 'dog', base: '#9aa0a8', light: '#ffffff', earC: '#4a4d55', tan: '#d9a25e',
    ears: 'long', fluffy: true, dapple: true, brows: true, blaze: true, chest: true, harness: '#f6a9bf', tail: 'thin', paws: 'light' },
  { id: 'dog-corgi', name: 'Corgi', kind: 'dog', base: '#e59a4e', light: '#ffffff', earC: '#e59a4e',
    ears: 'prick', blaze: true, chest: true, tongue: true, tail: 'none', paws: 'light' },
  { id: 'dog-scruffy', name: 'Scruffy terrier', kind: 'dog', base: '#e6d2a8', light: '#fbf4e4', earC: '#d9bf8f',
    ears: 'shag', shaggy: true, beard: true, tv: 'c', tail: 'fluff', paws: 'base' },
  { id: 'dog-boxer', name: 'Boxer', kind: 'dog', base: '#cf8443', light: '#ffffff', earC: '#a8602c',
    ears: 'fold', mask: true, blaze: true, chest: true, tongue: true, bandana: { c: '#9fd6e8', dots: ['#ff8fab', '#ffffff'] }, tail: 'nub', paws: 'light' },
  { id: 'dog-choc', name: 'Choc and tan doxie', kind: 'dog', base: '#5c3527', light: '#d2894a', earC: '#4a2a1f', tan: '#d2894a',
    ears: 'long', brows: true, tanMuzzle: true, bandana: { c: '#2f2a2c', dots: ['#ff5d73', '#8fdc5a'] }, tail: 'thin', paws: 'tan' },
];

// Old dogs map to the closest new pup so adopted pets (and their names) carry over.
export const DOG_FALLBACK = {
  beagle: 'dog-boxer', 'shiba-red': 'dog-corgi', 'shiba-black': 'dog-choc', 'shiba-cream': 'dog-scruffy', sheepdog: 'dog-dapple',
};

// Bumpy outline around an ellipse, for fur.
function fuzz(cx, cy, rx, ry, n, amp, a0 = 0, a1 = Math.PI * 2) {
  const P = (a, k) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  const full = a1 - a0 >= Math.PI * 2 - 1e-6;
  let [x, y] = P(a0, 1);
  let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const am = a0 + ((i + 0.5) / n) * (a1 - a0);
    const ae = a0 + ((i + 1) / n) * (a1 - a0);
    const [qx, qy] = P(am, 1 + amp);
    [x, y] = P(ae, 1);
    d += ` Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return full ? d + 'Z' : d;
}

// Pointy wispy tufts around an ellipse, for long shaggy hair.
function wisp(cx, cy, rx, ry, n, amp, a0 = 0, a1 = Math.PI * 2, seed = 1) {
  let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const P = (a, k) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k].map((v) => v.toFixed(1)).join(' ');
  const full = a1 - a0 >= Math.PI * 2 - 1e-6;
  const da = (a1 - a0) / n;
  let d = `M${P(a0, 1)}`;
  for (let i = 0; i < n; i++) {
    const a = a0 + i * da;
    const k = 1 + amp * (0.6 + 0.6 * rnd());
    const tip = a + da * (0.55 + 0.3 * rnd());
    d += ` Q${P(a + da * 0.2, 1 + amp * 0.45)} ${P(tip, k)} Q${P(a + da * 0.75, 1 + amp * 0.2)} ${P(a + da, 1)}`;
  }
  return full ? d + 'Z' : d;
}

let uid = 0;
export function dogSVG(p, { mood = 'happy' } = {}) {
  const id = `dog${++uid}`;
  const dark = p.base === '#5c3527';
  const line = OUT;
  const pawC = p.paws === 'light' ? p.light : p.paws === 'tan' ? p.tan : p.base;

  // ---- tail (behind body)
  let tail = '';
  const tl = (d, w, c) => `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="${w + 3.4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  if (p.tail === 'thin') tail = tl('M51 70 Q63 70 66 58', 3.8, p.dapple ? p.earC : p.base);
  if (p.tail === 'nub') tail = tl('M52 68 L57 64', 4.6, p.base);
  if (p.tail === 'fluff') tail = `<path d="${wisp(58, 60, 6, 8, 9, 0.25, 0, Math.PI * 2, 3)}" fill="${p.base}" ${st(2)} transform="rotate(25 58 60)"/>`;
  if (p.tail === 'none') tail = `<path d="${fuzz(52, 70, 5, 5, 6, 0.25)}" fill="${p.light}" ${st(1.8)}/>`;

  // ---- body
  const bodyPath = !p.shaggy || p.tv === 'b' ? null : p.tv === 'c' ? wisp(40, 68, 14, 12.5, 18, 0.07, 0, Math.PI * 2, 5) : fuzz(40, 68, 14, 12.5, 14, 0.07);
  const bodyShape = (attrs) => bodyPath ? `<path d="${bodyPath}" ${attrs}/>` : `<ellipse cx="40" cy="68" rx="14" ry="12.5" ${attrs}/>`;
  let bodyMarks = '';
  if (p.dapple) bodyMarks += `<path d="M27 60 q4 -4 8 0 q-2 5 -8 0Z M47 74 q5 -3 8 2 q-5 4 -8 -2Z M50 60 q3 -2 5 1 q-3 3 -5 -1Z" fill="#4a4d55"/><path d="M30 74 q3 -2 5 1 q-3 2 -5 -1Z M52 66 q2 -2 4 0 q-2 3 -4 0Z" fill="#d4d8dd"/>`;
  if (p.tan && !p.dapple) bodyMarks += `<ellipse cx="40" cy="76" rx="9" ry="5" fill="${p.tan}"/>`;
  if (p.chest) bodyMarks += `<ellipse cx="40" cy="70" rx="8.5" ry="10" fill="${p.light}"/>`;
  else if (!dark) bodyMarks += `<ellipse cx="40" cy="72" rx="7" ry="7.5" fill="${p.light}"/>`;
  if (p.harness) bodyMarks += `<path d="M24 58 Q40 66 56 58 L57 66 Q40 74 23 66Z" fill="${p.harness}" ${st(1.4)}/><path d="M40 62 V80" stroke="${p.harness}" stroke-width="5"/><path d="M37.5 63 V80 M42.5 63 V80" stroke="${OUT}" stroke-width="1.2"/><rect x="36" y="66" width="8" height="5" rx="1.2" fill="#3a3436"/><path d="M38 68.5 h4" stroke="#fff" stroke-width=".8"/>`;
  const body = `<defs><clipPath id="${id}b">${bodyShape('')}</clipPath></defs>
    ${bodyShape(`fill="${p.base}"`)}<g clip-path="url(#${id}b)">${bodyMarks}</g>${bodyShape(`fill="none" ${st(2)}`)}
    <ellipse cx="33.5" cy="79.5" rx="5" ry="3.6" fill="${pawC}" ${st(1.7)}/><ellipse cx="46.5" cy="79.5" rx="5" ry="3.6" fill="${pawC}" ${st(1.7)}/>
    <path d="M32 80 V78.4 M35 80 V78.4 M45 80 V78.4 M48 80 V78.4" stroke="#c9b2a6" stroke-width="1" stroke-linecap="round"/>`;

  // ---- bandana (between body and head)
  let bandana = '';
  if (p.bandana) {
    const b = p.bandana;
    const dots = [[34, 61], [40, 64], [46, 61], [37, 67], [43, 67], [40, 70.5], [31, 58.5], [49, 58.5]]
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.3 : 1.7}" fill="${b.dots[i % b.dots.length]}"/>`).join('');
    bandana = `<path d="M23 56 Q40 62 57 56 L42 74 Q40 76 38 74Z" fill="${b.c}" ${st(1.8)}/>${dots}`;
  }

  // ---- ears
  let earsBack = '', earsFront = '';
  if (p.ears === 'long') {
    if (p.fluffy) {
      earsFront = `<path d="${fuzz(10, 40, 8, 17, 9, 0.16)}" fill="${p.earC}" ${st(2)} transform="rotate(12 10 40)"/><path d="${fuzz(70, 40, 8, 17, 9, 0.16)}" fill="${p.earC}" ${st(2)} transform="rotate(-12 70 40)"/>
        <path d="M8 34 q3 6 0 12 M12 40 q2 5 0 10 M72 34 q-3 6 0 12 M68 40 q-2 5 0 10" stroke="#9aa0a8" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M14 26 q4 4 2 9 M66 26 q-4 4 -2 9" stroke="${p.tan}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    } else {
      earsFront = `<path d="M18 17 Q2 16 3 38 Q4 58 15 56 Q22 40 26 19Z" fill="${p.earC}" ${st(2)}/><path d="M62 17 Q78 16 77 38 Q76 58 65 56 Q58 40 54 19Z" fill="${p.earC}" ${st(2)}/>`;
    }
  } else if (p.ears === 'prick') {
    earsBack = `<path d="M12 32 Q5 3 18 4 Q28 7 38 15Z" fill="${p.earC}" ${st(2)}/><path d="M68 32 Q75 3 62 4 Q52 7 42 15Z" fill="${p.earC}" ${st(2)}/>
      <path d="M16 25 Q13 10 20 10 Q27 12 32 15Z" fill="${p.light}"/><path d="M64 25 Q67 10 60 10 Q53 12 48 15Z" fill="${p.light}"/>`;
  } else if (p.ears === 'fold') {
    earsFront = `<path d="M13 22 Q10 12 22 12 Q30 13 28 22 Q22 22 18 32 Q12 30 13 22Z" fill="${p.earC}" ${st(2)}/><path d="M67 22 Q70 12 58 12 Q50 13 52 22 Q58 22 62 32 Q68 30 67 22Z" fill="${p.earC}" ${st(2)}/>`;
  } else if (p.ears === 'shag' && p.tv === 'b') {
    earsBack = `<path d="${fuzz(16, 16, 8, 8, 8, 0.12)}" fill="${p.earC}" ${st(2)}/><path d="${fuzz(64, 16, 8, 8, 8, 0.12)}" fill="${p.earC}" ${st(2)}/><circle cx="16.5" cy="16.5" r="4" fill="${p.light}"/><circle cx="63.5" cy="16.5" r="4" fill="${p.light}"/>`;
  } else if (p.ears === 'shag') {
    const e = (x, r, sd) => p.tv === 'c' ? wisp(x, 36, 8, 14, 10, 0.14, 0, Math.PI * 2, sd) : fuzz(x, 36, 8, 14, 10, 0.12);
    earsFront = `<path d="${e(12, 0, 7)}" fill="${p.earC}" ${st(2)} transform="rotate(18 12 36)"/><path d="${e(68, 0, 11)}" fill="${p.earC}" ${st(2)} transform="rotate(-18 68 36)"/>`;
  }

  // ---- head
  const headPath = !p.shaggy || p.tv === 'b' ? null : p.tv === 'c' ? wisp(40, 36, 30, 25, 30, 0.05, 0, Math.PI * 2, 13) : fuzz(40, 36, 30, 25, 22, 0.05);
  const headShape = (attrs) => headPath ? `<path d="${headPath}" ${attrs}/>` : `<ellipse cx="40" cy="36" rx="30" ry="25" ${attrs}/>`;
  let hm = '';
  if (p.dapple) hm += `<path d="M14 26 q6 -6 12 0 q-4 7 -12 0Z M50 16 q6 -4 10 1 q-5 5 -10 -1Z M33 12 q4 -3 7 0 q-3 4 -7 0Z M58 30 q4 -2 6 2 q-4 3 -6 -2Z M20 46 q3 -2 6 0 q-3 3 -6 0Z" fill="#4a4d55"/><path d="M24 18 q3 -2 5 0 q-2 3 -5 0Z M45 24 q2 -2 4 0 q-2 2 -4 0Z M62 42 q2 -2 4 0 q-2 2 -4 0Z" fill="#d4d8dd"/>`;
  if (p.mask) hm += `<ellipse cx="40" cy="48" rx="12.5" ry="8.6" fill="#3a2a26"/><ellipse cx="28" cy="39" rx="9" ry="9.5" fill="#3a2a26" opacity=".28"/><ellipse cx="52" cy="39" rx="9" ry="9.5" fill="#3a2a26" opacity=".28"/>`;
  if (p.blaze) hm += `<path d="M37.5 11 Q40 9.5 42.5 11 L42 40 Q40 42 38 40Z" fill="${p.light}"/>`;
  if (p.mask) hm += `<ellipse cx="40" cy="57.5" rx="6" ry="3.2" fill="${p.light}"/>`;
  else if (p.tanMuzzle) hm += `<ellipse cx="40" cy="48.5" rx="9.5" ry="7" fill="${p.tan}"/>`;
  else if (p.beard) hm += p.tv === 'b' ? `<ellipse cx="40" cy="44" rx="21" ry="15" fill="${p.light}"/>` : p.tv === 'c' ? `<path d="${wisp(40, 45, 18, 13, 18, 0.1, 0, Math.PI * 2, 17)}" fill="${p.light}"/>` : `<path d="${fuzz(40, 45, 18, 13, 14, 0.08)}" fill="${p.light}"/>`;
  else hm += `<ellipse cx="40" cy="48.5" rx="${p.ears === 'prick' ? 12 : 9}" ry="${p.ears === 'prick' ? 7.6 : 6.6}" fill="${p.light}"/>`;
  if (p.brows) hm += `<ellipse cx="28" cy="27.6" rx="3.6" ry="2.4" fill="${p.tan}"/><ellipse cx="52" cy="27.6" rx="3.6" ry="2.4" fill="${p.tan}"/>`;
  const head = `<defs><clipPath id="${id}h">${headShape('')}</clipPath></defs>${headShape(`fill="${p.base}"`)}<g clip-path="url(#${id}h)">${hm}</g>${headShape(`fill="none" ${st(2.2)}`)}`;

  // ---- face
  const irisC = p.beard ? '#3a2620' : '#6b4430';
  const eye = (x) => eyeIn(x);
  const eyeIn = (x) => `<ellipse cx="${x}" cy="39" rx="7" ry="8.2" fill="#24191a"/>
    <ellipse cx="${x}" cy="40.6" rx="5.6" ry="6.2" fill="url(#${id}i)"/><ellipse cx="${x}" cy="39.6" rx="3" ry="3.8" fill="#24191a"/>
    <ellipse cx="${x + 2.4}" cy="35.6" rx="2.8" ry="2.6" fill="#fff"/><circle cx="${x - 2.6}" cy="43" r="1.3" fill="#fff"/><circle cx="${x + 3.4}" cy="42.4" r=".7" fill="#fff" opacity=".9"/>`;
  const eyes = mood === 'sleepy'
    ? `<path d="M22 40 Q28 44 34 40 M46 40 Q52 44 58 40" stroke="${dark ? '#f6ece2' : line}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : `<defs><radialGradient id="${id}i" cx="50%" cy="80%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${irisC}"/><stop offset="1" stop-color="#24191a"/></radialGradient></defs>${eye(28)}${eye(52)}`;
  const nose = `<ellipse cx="40" cy="46.4" rx="${p.mask ? 3.4 : 2.8}" ry="${p.mask ? 2.4 : 2}" fill="${dark ? '#3a1f18' : '#2a1f1c'}"/><ellipse cx="39.2" cy="45.8" rx=".9" ry=".5" fill="#fff" opacity=".7"/>`;
  const tongue = p.tongue && mood !== 'sleepy'
    ? `<path d="M37 50 Q36.6 58 40 58.4 Q43.4 58 43 50Z" fill="#ff7f9c" ${st(1.1)}/><path d="M40 51.5 V55.5" stroke="#e0607e" stroke-width="1" stroke-linecap="round"/>`
    : `<path d="M38.6 50.2 Q40 54 41.4 50.2Z" fill="#ff8fab" ${st(0.8)}/>`;
  const mouth = `${tongue}<path d="M36 48.4 Q38 51.6 40 48.8 Q42 51.6 44 48.4" stroke="#2a1f1c" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  const blush = `<ellipse cx="18.5" cy="48" rx="5" ry="3" fill="#ff8fb5" opacity="${dark || p.mask ? 0.7 : 0.5}"/><ellipse cx="61.5" cy="48" rx="5" ry="3" fill="#ff8fb5" opacity="${dark || p.mask ? 0.7 : 0.5}"/>
    <path d="M16 47.6 l1.4 -1.4 M19 47.6 l1.4 -1.4 M60 47.6 l1.4 -1.4 M63 47.6 l1.4 -1.4" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".8"/>`;
  let shag = '', top = '';
  if (p.shaggy) {
    const lock = '#d8be90';
    if (p.tv === 'a') {
      // three fluffy puffs on the forehead and a round little beard
      top = `<path d="${fuzz(32, 17, 6, 5, 7, 0.16)}" fill="${p.base}" ${st(1.6)}/><path d="${fuzz(48, 17, 6, 5, 7, 0.16)}" fill="${p.base}" ${st(1.6)}/><path d="${fuzz(40, 14, 7, 6, 8, 0.16)}" fill="${p.base}" ${st(1.6)}/>`;
      shag = `<path d="${fuzz(40, 50, 8.5, 5.6, 10, 0.16)}" fill="#fffaf0" stroke="#e6d3ae" stroke-width="1.2"/>`;
    } else if (p.tv === 'b') {
      // teddy: soft side-swept fringe
      top = `<path d="M17 24 Q22 8 40 9 Q58 9 63 22 Q54 17 46 22 Q44 26 38 28 Q40 22 34 21 Q26 21 17 24Z" fill="${p.base}" ${st(1.6)}/><path d="M30 14 Q36 16 38 24 M44 12 Q50 15 52 19" stroke="${lock}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    } else {
      // wispy: a cowlick tuft, cheek wisps and a puffy moustache
      top = `<path d="M33 13 Q34 2 38 6 Q39 0 42 5 Q46 1 46 12Z" fill="${p.base}" ${st(1.6)}/><path d="M24 22 q4 -2 6 2 M56 22 q-4 -2 -6 2" stroke="${lock}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
      shag = `<path d="${wisp(36, 49.5, 5.4, 3.8, 8, 0.25, 0, Math.PI * 2, 29)}" fill="#fffaf0" stroke="#e6d3ae" stroke-width="1.1"/><path d="${wisp(44, 49.5, 5.4, 3.8, 8, 0.25, 0, Math.PI * 2, 31)}" fill="#fffaf0" stroke="#e6d3ae" stroke-width="1.1"/>`;
    }
  }
  const faceBits = `${top}${eyes}${shag}${nose}${mouth}${blush}`;
  return `<svg viewBox="0 0 80 86"><ellipse cx="40" cy="82.5" rx="18" ry="3" fill="rgba(90,61,51,.16)"/>${tail}${body}${bandana}${earsBack}${head}${earsFront}${faceBits}</svg>`;
}

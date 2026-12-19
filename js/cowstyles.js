// Alternative cow looks. Each style draws into the same 100 x 112 box as the original cow,
// so any of them can drop straight into the shop.
import { accessoryAt } from './art.js?v=202612190622';
import { marigoldFlower as mari } from './spirits.js?v=202612190622';

const OUT = '#6b4a3f';
let uid = 0;

// A small heart centred on (x, y), about s wide.
export function heart(x, y, s, fill, stroke = '') {
  const h = s / 2;
  return `<path d="M${x} ${y + h * 0.9} C${x - h * 1.9} ${y - h * 0.2} ${x - h * 0.9} ${y - h * 1.5} ${x} ${y - h * 0.5}
    C${x + h * 0.9} ${y - h * 1.5} ${x + h * 1.9} ${y - h * 0.2} ${x} ${y + h * 0.9}Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="2" stroke-linejoin="round"` : ''}/>`;
}

function eyesFor(mood, lx, rx, y, big) {
  if (mood === 'happy') {
    return `<path d="M${lx - 5} ${y + 1} Q${lx} ${y - 6} ${lx + 5} ${y + 1}" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M${rx - 5} ${y + 1} Q${rx} ${y - 6} ${rx + 5} ${y + 1}" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  if (mood === 'sleepy') {
    return `<path d="M${lx - 5} ${y} Q${lx} ${y + 4} ${lx + 5} ${y}" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M${rx - 5} ${y} Q${rx} ${y + 4} ${rx + 5} ${y}" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  if (big) {
    const e = (x) => `<g class="cw-eye"><ellipse cx="${x}" cy="${y}" rx="5.2" ry="6.4" fill="${OUT}"/>
      <circle cx="${x + 1.8}" cy="${y - 2.4}" r="2.1" fill="#fff"/><circle cx="${x - 1.8}" cy="${y + 2.6}" r="1" fill="#fff"/></g>`;
    return e(lx) + e(rx);
  }
  return `<g class="cw-eye"><ellipse cx="${lx}" cy="${y}" rx="2.6" ry="3.4" fill="${OUT}"/></g><g class="cw-eye"><ellipse cx="${rx}" cy="${y}" rx="2.6" ry="3.4" fill="${OUT}"/></g>`;
}

// Style 1, "Mochi": one squishy round shape, big sparkly eyes, a heart spot on the tummy.
export function mochiCow(cow, mood = 'normal') {
  const id = 'm' + (uid++);
  return `<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><clipPath id="${id}"><path d="M50 22 C82 22 90 46 88 70 C86 96 70 104 50 104 C30 104 14 96 12 70 C10 46 18 22 50 22Z"/></clipPath></defs>
  <ellipse cx="50" cy="108" rx="28" ry="3.5" fill="rgba(107,74,63,.18)"/>
  <g transform="rotate(-30 16 44)"><ellipse cx="12" cy="44" rx="11" ry="6.5" fill="${cow.base}" stroke="${OUT}" stroke-width="2.5"/><ellipse cx="11" cy="44" rx="6" ry="3" fill="${cow.snout}"/></g>
  <g transform="rotate(30 84 44)"><ellipse cx="88" cy="44" rx="11" ry="6.5" fill="${cow.base}" stroke="${OUT}" stroke-width="2.5"/><ellipse cx="89" cy="44" rx="6" ry="3" fill="${cow.snout}"/></g>
  <path d="M34 27 Q31 16 37 13 Q40 19 40 25Z" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M66 27 Q69 16 63 13 Q60 19 60 25Z" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M50 22 C82 22 90 46 88 70 C86 96 70 104 50 104 C30 104 14 96 12 70 C10 46 18 22 50 22Z" fill="${cow.base}"/>
  <g clip-path="url(#${id})" fill="${cow.spot}">
    <ellipse cx="24" cy="34" rx="16" ry="12"/><ellipse cx="84" cy="88" rx="12" ry="12"/><circle cx="74" cy="34" r="5"/>
    ${heart(50, 92, 16, cow.spot)}
  </g>
  <path d="M50 22 C82 22 90 46 88 70 C86 96 70 104 50 104 C30 104 14 96 12 70 C10 46 18 22 50 22Z" fill="none" stroke="${OUT}" stroke-width="2.6"/>
  <path d="M45 23 Q50 15 55 23" fill="${cow.spot}" stroke="${OUT}" stroke-width="2"/>
  <ellipse cx="34" cy="104" rx="8" ry="4" fill="${OUT}" opacity=".8"/><ellipse cx="66" cy="104" rx="8" ry="4" fill="${OUT}" opacity=".8"/>
  <path d="M18 78 Q14 84 20 88" stroke="${OUT}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M82 78 Q86 84 80 88" stroke="${OUT}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${eyesFor(mood, 35, 65, 50, true)}
  <ellipse cx="25" cy="60" rx="6.5" ry="3.6" fill="#ff8fab" opacity=".55"/><ellipse cx="75" cy="60" rx="6.5" ry="3.6" fill="#ff8fab" opacity=".55"/>
  <ellipse cx="50" cy="65" rx="13" ry="8.5" fill="${cow.snout}" stroke="${OUT}" stroke-width="2.3"/>
  <ellipse cx="45.5" cy="64" rx="1.8" ry="2.5" fill="#d9788f"/><ellipse cx="54.5" cy="64" rx="1.8" ry="2.5" fill="#d9788f"/>
  <path d="M47 69.5 Q50 72 53 69.5" stroke="${OUT}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${accessoryAt(cow.acc, { dx: 0, dy: 4, eyeL: 35, eyeR: 65, eyeY: 50, bookX: 82, bookY: 84 })}
</svg>`;
}

// Style 2, "Plushie": a soft stuffed toy with stitching, heart-shaped spots and tiny bead eyes.
export function plushCow(cow, mood = 'normal') {
  const id = 'p' + (uid++);
  return `<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><clipPath id="${id}h"><rect x="18" y="24" width="64" height="50" rx="24"/></clipPath>
  <clipPath id="${id}b"><rect x="28" y="66" width="44" height="38" rx="16"/></clipPath></defs>
  <ellipse cx="50" cy="108" rx="24" ry="3.5" fill="rgba(107,74,63,.18)"/>
  <rect x="28" y="66" width="44" height="38" rx="16" fill="${cow.base}"/>
  <g clip-path="url(#${id}b)">${heart(38, 82, 12, cow.spot)}${heart(64, 96, 10, cow.spot)}</g>
  <rect x="28" y="66" width="44" height="38" rx="16" fill="none" stroke="${OUT}" stroke-width="2.5"/>
  <ellipse cx="50" cy="88" rx="11" ry="9" fill="${cow.snout}" stroke="${OUT}" stroke-width="1.6" stroke-dasharray="3 2.5"/>
  <rect x="22" y="72" width="11" height="20" rx="5.5" fill="${cow.base}" stroke="${OUT}" stroke-width="2.3"/>
  <rect x="67" y="72" width="11" height="20" rx="5.5" fill="${cow.base}" stroke="${OUT}" stroke-width="2.3"/>
  <rect x="32" y="98" width="13" height="9" rx="4.5" fill="${cow.snout}" stroke="${OUT}" stroke-width="2.2"/>
  <rect x="55" y="98" width="13" height="9" rx="4.5" fill="${cow.snout}" stroke="${OUT}" stroke-width="2.2"/>
  <ellipse cx="13" cy="42" rx="10" ry="7" fill="${cow.base}" stroke="${OUT}" stroke-width="2.4"/><ellipse cx="13" cy="42" rx="5" ry="3.5" fill="${cow.snout}"/>
  <ellipse cx="87" cy="42" rx="10" ry="7" fill="${cow.base}" stroke="${OUT}" stroke-width="2.4"/><ellipse cx="87" cy="42" rx="5" ry="3.5" fill="${cow.snout}"/>
  <rect x="30" y="14" width="9" height="14" rx="4.5" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2"/>
  <rect x="61" y="14" width="9" height="14" rx="4.5" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2"/>
  <rect x="18" y="24" width="64" height="50" rx="24" fill="${cow.base}"/>
  <g clip-path="url(#${id}h)">${heart(30, 36, 18, cow.spot)}<circle cx="76" cy="66" r="7" fill="${cow.spot}"/></g>
  <rect x="18" y="24" width="64" height="50" rx="24" fill="none" stroke="${OUT}" stroke-width="2.5"/>
  <rect x="22" y="28" width="56" height="42" rx="20" fill="none" stroke="${OUT}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".45"/>
  ${eyesFor(mood, 37, 63, 47, false)}
  <ellipse cx="29" cy="55" rx="5" ry="3" fill="#ff8fab" opacity=".55"/><ellipse cx="71" cy="55" rx="5" ry="3" fill="#ff8fab" opacity=".55"/>
  <ellipse cx="50" cy="59" rx="12" ry="7.5" fill="${cow.snout}" stroke="${OUT}" stroke-width="2.2"/>
  <circle cx="45.5" cy="58.5" r="1.8" fill="#d9788f"/><circle cx="54.5" cy="58.5" r="1.8" fill="#d9788f"/>
  <path d="M48 64 L50 66 L52 64" stroke="${OUT}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="translate(50 74)"><path d="M0 0 L-9 -5 L-9 5Z M0 0 L9 -5 L9 5Z" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/><circle r="2.6" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.6"/></g>
  ${accessoryAt(cow.acc, { dx: 0, dy: 2, eyeL: 37, eyeR: 63, eyeY: 47, bookX: 78, bookY: 84 })}
</svg>`;
}

// Style 3, "Dressed up": a little cow standing tall in a gingham pinafore, holding a book.
export function dressCow(cow, mood = 'normal') {
  const id = 'd' + (uid++);
  const dress = cow.dress || cow.spot;
  return `<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <pattern id="${id}g" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/>
      <rect width="3" height="6" fill="${dress}" opacity=".55"/><rect width="6" height="3" fill="${dress}" opacity=".55"/></pattern>
    <clipPath id="${id}h"><ellipse cx="50" cy="40" rx="27" ry="22"/></clipPath>
  </defs>
  <ellipse cx="50" cy="108" rx="22" ry="3.5" fill="rgba(107,74,63,.18)"/>
  <rect x="38" y="92" width="9" height="14" rx="4" fill="${cow.base}" stroke="${OUT}" stroke-width="2.3"/>
  <rect x="53" y="92" width="9" height="14" rx="4" fill="${cow.base}" stroke="${OUT}" stroke-width="2.3"/>
  <rect x="38" y="101" width="9" height="5" rx="2.5" fill="${OUT}" opacity=".75"/><rect x="53" y="101" width="9" height="5" rx="2.5" fill="${OUT}" opacity=".75"/>
  <path d="M36 62 Q50 56 64 62 L72 96 Q50 102 28 96Z" fill="url(#${id}g)" stroke="${OUT}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M41 62 L43 74 Q50 77 57 74 L59 62" fill="#fff" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
  ${heart(50, 69, 7, '#ff8fb1')}
  <path d="M38 66 Q30 74 36 84" stroke="${OUT}" stroke-width="7.5" fill="none" stroke-linecap="round"/>
  <path d="M38 66 Q30 74 36 84" stroke="${cow.base}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M62 66 Q70 74 64 84" stroke="${OUT}" stroke-width="7.5" fill="none" stroke-linecap="round"/>
  <path d="M62 66 Q70 74 64 84" stroke="${cow.base}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <rect x="36" y="78" width="28" height="16" rx="2" fill="${cow.book || '#9fd8c4'}" stroke="${OUT}" stroke-width="2.2"/>
  <path d="M50 78 V94" stroke="${OUT}" stroke-width="1.8"/>
  <circle cx="36" cy="85" r="3.6" fill="${cow.base}" stroke="${OUT}" stroke-width="2"/><circle cx="64" cy="85" r="3.6" fill="${cow.base}" stroke="${OUT}" stroke-width="2"/>
  <g transform="rotate(-22 20 34)"><ellipse cx="17" cy="34" rx="11" ry="6.5" fill="${cow.base}" stroke="${OUT}" stroke-width="2.4"/><ellipse cx="16" cy="34" rx="6" ry="3" fill="${cow.snout}"/></g>
  <g transform="rotate(22 80 34)"><ellipse cx="83" cy="34" rx="11" ry="6.5" fill="${cow.base}" stroke="${OUT}" stroke-width="2.4"/><ellipse cx="84" cy="34" rx="6" ry="3" fill="${cow.snout}"/></g>
  <path d="M35 22 Q32 12 38 9 Q41 15 41 21Z" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M65 22 Q68 12 62 9 Q59 15 59 21Z" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="50" cy="40" rx="27" ry="22" fill="${cow.base}"/>
  <g clip-path="url(#${id}h)" fill="${cow.spot}"><ellipse cx="72" cy="26" rx="13" ry="10"/><circle cx="26" cy="50" r="6"/></g>
  <ellipse cx="50" cy="40" rx="27" ry="22" fill="none" stroke="${OUT}" stroke-width="2.5"/>
  ${eyesFor(mood, 39, 61, 38, true)}
  <ellipse cx="31" cy="47" rx="5" ry="3" fill="#ff8fab" opacity=".6"/><ellipse cx="69" cy="47" rx="5" ry="3" fill="#ff8fab" opacity=".6"/>
  <ellipse cx="50" cy="51" rx="13" ry="8" fill="${cow.snout}" stroke="${OUT}" stroke-width="2.2"/>
  <ellipse cx="45.5" cy="50" rx="1.8" ry="2.4" fill="#d9788f"/><ellipse cx="54.5" cy="50" rx="1.8" ry="2.4" fill="#d9788f"/>
  <path d="M47 55.5 Q50 58 53 55.5" stroke="${OUT}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${accessoryAt(cow.acc, { dx: -6, dy: -4, eyeL: 39, eyeR: 61, eyeY: 38, noBook: true })}
</svg>`;
}

// Style 4, "Mochi plush": the squishy Mochi shape with Plushie stitching, heart spots and a bow.
export function mochiPlushCow(cow, mood = 'normal') {
  const id = 'mp' + (uid++);
  const body = 'M50 22 C82 22 90 46 88 70 C86 96 70 104 50 104 C30 104 14 96 12 70 C10 46 18 22 50 22Z';
  return `<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>
  <ellipse cx="50" cy="108" rx="28" ry="3.5" fill="rgba(107,74,63,.18)"/>
  <ellipse cx="11" cy="44" rx="10" ry="7" fill="${cow.base}" stroke="${OUT}" stroke-width="2.4"/><ellipse cx="11" cy="44" rx="5" ry="3.5" fill="${cow.snout}"/>
  <ellipse cx="89" cy="44" rx="10" ry="7" fill="${cow.base}" stroke="${OUT}" stroke-width="2.4"/><ellipse cx="89" cy="44" rx="5" ry="3.5" fill="${cow.snout}"/>
  <rect x="31" y="12" width="9" height="14" rx="4.5" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2"/>
  <rect x="60" y="12" width="9" height="14" rx="4.5" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2"/>
  <path d="${body}" fill="${cow.base}"/>
  <g clip-path="url(#${id})" fill="${cow.spot}">
    ${heart(27, 36, 22, cow.spot)}<circle cx="80" cy="90" r="11"/><circle cx="76" cy="34" r="5"/>
  </g>
  <ellipse cx="50" cy="90" rx="13" ry="10" fill="${cow.snout}" stroke="${OUT}" stroke-width="1.6" stroke-dasharray="3 2.5"/>
  ${heart(50, 90, 9, '#fff')}
  <path d="${body}" fill="none" stroke="${OUT}" stroke-width="2.6"/>
  <path d="M50 27 C77 27 84 48 83 70 C81 92 67 99 50 99 C33 99 19 92 17 70 C16 48 23 27 50 27Z" fill="none" stroke="${OUT}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".4"/>
  <ellipse cx="34" cy="104" rx="8" ry="4" fill="${cow.snout}" stroke="${OUT}" stroke-width="2"/><ellipse cx="66" cy="104" rx="8" ry="4" fill="${cow.snout}" stroke="${OUT}" stroke-width="2"/>
  <path d="M18 78 Q14 84 20 88" stroke="${OUT}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M82 78 Q86 84 80 88" stroke="${OUT}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  ${eyesFor(mood, 35, 65, 50, true)}
  <ellipse cx="25" cy="60" rx="6.5" ry="3.6" fill="#ff8fab" opacity=".55"/><ellipse cx="75" cy="60" rx="6.5" ry="3.6" fill="#ff8fab" opacity=".55"/>
  <ellipse cx="50" cy="65" rx="12" ry="7.5" fill="${cow.snout}" stroke="${OUT}" stroke-width="2.2"/>
  <circle cx="45.5" cy="64.5" r="1.8" fill="#d9788f"/><circle cx="54.5" cy="64.5" r="1.8" fill="#d9788f"/>
  <path d="M48 70 L50 72 L52 70" stroke="${OUT}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g transform="translate(50 77)"><path d="M0 0 L-9 -5 L-9 5Z M0 0 L9 -5 L9 5Z" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/><circle r="2.6" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.6"/></g>
  ${accessoryAt(cow.acc, { dx: 0, dy: 4, eyeL: 35, eyeR: 65, eyeY: 50, bookX: 82, bookY: 84 })}
</svg>`;
}

// Darken a #rrggbb colour by a fraction, for hair and hooves.
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.round(v * (1 - f))).toString(16).padStart(2, '0');
  return '#' + c(n >> 16) + c((n >> 8) & 255) + c(n & 255);
}

// Style 5, "Sweetheart": a sitting cow with a big head, a swoopy fringe, glossy lashy eyes and a heart on its chest.
export function sweetCow(cow, mood = 'normal') {
  const id = 'sw' + (uid++);
  const hair = shade(cow.spot, 0.08);
  const hoof = shade(cow.spot, 0.12);
  const head = 'M50 20 C76 20 84 30 84 50 C84 68 72 78 50 78 C28 78 16 68 16 50 C16 30 24 20 50 20Z';
  const eye = (x, flip) => mood === 'happy'
    ? `<path d="M${x - 7} ${54} Q${x} ${45} ${x + 7} ${54}" stroke="${OUT}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
    : mood === 'sleepy'
      ? `<path d="M${x - 7} 52 Q${x} 57 ${x + 7} 52" stroke="${OUT}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
      : `<g class="cw-eye"><ellipse cx="${x}" cy="53" rx="8.4" ry="10" fill="#4a2236"/>
         <ellipse cx="${x}" cy="57" rx="6.4" ry="5.4" fill="${shade(cow.spot, 0.1)}" opacity=".95"/>
         <circle cx="${x + 2.8 * flip}" cy="49" r="3.3" fill="#fff"/><circle cx="${x - 3 * flip}" cy="58" r="1.5" fill="#fff"/><circle cx="${x + 3.4 * flip}" cy="57" r="1" fill="#fff"/>
         <path d="M${x + 7.5 * flip} 46 l${3.5 * flip} -2.5 M${x + 8.5 * flip} 49.5 l${4 * flip} -.5" stroke="#4a2236" stroke-width="1.8" stroke-linecap="round"/></g>`;
  return `<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><clipPath id="${id}h"><path d="${head}"/></clipPath><clipPath id="${id}b"><ellipse cx="50" cy="88" rx="22" ry="17"/></clipPath></defs>
  <ellipse cx="50" cy="108" rx="26" ry="3.5" fill="rgba(107,74,63,.18)"/>
  <g class="cw-tail"><path d="M27 92 Q16 88 18 78" stroke="${OUT}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path d="M18 78 C14 74 16 70 20 71 C22 74 21 77 18 78Z" fill="${hair}" stroke="${OUT}" stroke-width="1.6"/></g>
  <ellipse cx="50" cy="88" rx="22" ry="17" fill="${cow.base}"/>
  <g clip-path="url(#${id}b)" fill="${cow.spot}"><circle cx="32" cy="82" r="5"/><circle cx="66" cy="80" r="4"/><circle cx="68" cy="94" r="5"/><circle cx="34" cy="96" r="3.5"/></g>
  <ellipse cx="50" cy="88" rx="22" ry="17" fill="none" stroke="${OUT}" stroke-width="2.5"/>
  ${heart(50, 85, 11, hoof, OUT)}
  <path d="M30 98 Q30 108 40 107 Q46 106 45 99" fill="${cow.base}" stroke="${OUT}" stroke-width="2.3"/>
  <path d="M70 98 Q70 108 60 107 Q54 106 55 99" fill="${cow.base}" stroke="${OUT}" stroke-width="2.3"/>
  <ellipse cx="37" cy="105" rx="6" ry="2.6" fill="${hoof}"/><ellipse cx="63" cy="105" rx="6" ry="2.6" fill="${hoof}"/>
  <g transform="rotate(-14 14 46)"><path d="M22 40 C10 36 2 40 3 46 C6 52 16 52 24 50Z" fill="${cow.base}" stroke="${OUT}" stroke-width="2.4"/><path d="M19 43 C12 41 8 43 8 46 C10 49 15 49 19 48Z" fill="${cow.snout}"/></g>
  <g transform="rotate(14 86 46)"><path d="M78 40 C90 36 98 40 97 46 C94 52 84 52 76 50Z" fill="${cow.base}" stroke="${OUT}" stroke-width="2.4"/><path d="M81 43 C88 41 92 43 92 46 C90 49 85 49 81 48Z" fill="${cow.snout}"/></g>
  <path d="M28 26 Q22 16 26 10 Q32 16 34 23Z" fill="#fff4d6" stroke="${OUT}" stroke-width="2.1" stroke-linejoin="round"/>
  <path d="M72 26 Q78 16 74 10 Q68 16 66 23Z" fill="#fff4d6" stroke="${OUT}" stroke-width="2.1" stroke-linejoin="round"/>
  <path d="${head}" fill="${cow.base}"/>
  <g clip-path="url(#${id}h)" fill="${cow.spot}"><ellipse cx="18" cy="38" rx="9" ry="12"/><ellipse cx="82" cy="40" rx="8" ry="11"/><circle cx="74" cy="70" r="4"/></g>
  <path d="${head}" fill="none" stroke="${OUT}" stroke-width="2.6"/>
  <path d="M27 36 C28 22 40 16 52 17 C64 17 74 24 74 36 C70 31 66 33 64 38 C62 31 57 30 53 36 C52 30 47 28 44 34 C42 41 38 44 34 46 C35 40 32 36 27 36Z" fill="${hair}" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M50 18 C47 10 52 6 57 8 C54 9 52 12 54 15" fill="none" stroke="${OUT}" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M40 24 Q48 20 56 22" stroke="#fff" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>
  ${eye(35, -1)}${eye(65, 1)}
  <ellipse cx="25" cy="64" rx="7" ry="4" fill="#ff7fa3" opacity=".45"/><ellipse cx="75" cy="64" rx="7" ry="4" fill="#ff7fa3" opacity=".45"/>
  <ellipse cx="50" cy="67" rx="10" ry="6.5" fill="${cow.snout}" stroke="${OUT}" stroke-width="2"/>
  <ellipse cx="46" cy="66.5" rx="1.6" ry="2.2" fill="#c96a84"/><ellipse cx="54" cy="66.5" rx="1.6" ry="2.2" fill="#c96a84"/>
  <path d="M48 71.5 Q50 73 52 71.5" stroke="${OUT}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  ${accessoryAt(cow.acc, { dx: -50, dy: 2, eyeL: 35, eyeR: 65, eyeY: 53, bookX: 80, bookY: 92 })}
</svg>`;
}

// The rare Highland Cow: shaggy fringe over the eyes, long curved horns and a flower crown. Drawn the same in every style.
export function highlandCow(cow, mood = 'normal') {
  const fur = '#c8895a', dark = '#a86b40', snout = '#f3c9a6';
  const eyes = mood === 'happy'
    ? `<path d="M35 55 Q39 50 43 55 M57 55 Q61 50 65 55" stroke="${OUT}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
    : `<circle cx="39" cy="54" r="3.6" fill="${OUT}"/><circle cx="40.2" cy="52.8" r="1.2" fill="#fff"/><circle cx="61" cy="54" r="3.6" fill="${OUT}"/><circle cx="62.2" cy="52.8" r="1.2" fill="#fff"/>`;
  const flower = (x, y, r, c) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="${r * 0.55}" ry="${r}" transform="rotate(${a}) translate(0 -${r * 0.8})" fill="${c}" stroke="${OUT}" stroke-width="1.3"/>`).join('')}<circle r="${r * 0.5}" fill="#f2a23a" stroke="${OUT}" stroke-width="1.2"/></g>`;
  return `<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse cx="50" cy="108" rx="26" ry="3.5" fill="rgba(107,74,63,.18)"/>
  <path d="M74 88 Q86 86 86 76" stroke="${OUT}" stroke-width="2.2" fill="none"/><path d="M86 76 C80 72 84 66 90 70 C92 74 90 77 86 76Z" fill="${dark}" stroke="${OUT}" stroke-width="1.6"/>
  <rect x="34" y="92" width="11" height="14" rx="4" fill="${fur}" stroke="${OUT}" stroke-width="2.3"/><rect x="55" y="92" width="11" height="14" rx="4" fill="${fur}" stroke="${OUT}" stroke-width="2.3"/>
  <rect x="34" y="101" width="11" height="5" rx="2.5" fill="${OUT}" opacity=".7"/><rect x="55" y="101" width="11" height="5" rx="2.5" fill="${OUT}" opacity=".7"/>
  <path d="M26 84 C26 70 36 66 50 66 C64 66 74 70 74 84 C74 96 64 99 50 99 C36 99 26 96 26 84Z" fill="${fur}" stroke="${OUT}" stroke-width="2.5"/>
  <path d="M42 76 l3 5 l3 -5 M52 76 l3 5 l3 -5 M46 88 l3 4 l3 -4" stroke="${OUT}" stroke-width="1.5" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="M26 34 C16 32 10 24 12 14 C16 21 21 24 30 26Z" fill="#f7e6c4" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M74 34 C84 32 90 24 88 14 C84 21 79 24 70 26Z" fill="#f7e6c4" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="17" cy="46" rx="10" ry="5.5" fill="${fur}" stroke="${OUT}" stroke-width="2.3" transform="rotate(-18 17 46)"/>
  <ellipse cx="83" cy="46" rx="10" ry="5.5" fill="${fur}" stroke="${OUT}" stroke-width="2.3" transform="rotate(18 83 46)"/>
  <path d="M24 50 C22 34 32 24 50 24 C68 24 78 34 76 50 C78 62 76 72 70 74 L66 70 L62 76 L56 72 L50 77 L44 72 L38 76 L34 70 L30 74 C24 72 22 62 24 50Z" fill="${fur}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M25 46 C26 30 36 26 50 26 C64 26 74 30 75 46 L71 42 L68 50 L63 43 L59 51 L55 43 L50 51 L45 43 L41 51 L37 43 L32 50 L29 42Z" fill="${dark}" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  ${eyes}
  <ellipse cx="31" cy="62" rx="5.5" ry="3.2" fill="#ff8f8f" opacity=".45"/><ellipse cx="69" cy="62" rx="5.5" ry="3.2" fill="#ff8f8f" opacity=".45"/>
  <ellipse cx="50" cy="64" rx="13" ry="9" fill="${snout}" stroke="${OUT}" stroke-width="2.2"/>
  <circle cx="45.5" cy="62" r="1.7" fill="${OUT}"/><circle cx="54.5" cy="62" r="1.7" fill="${OUT}"/>
  <path d="M45 67 Q50 71.5 55 67" stroke="${OUT}" stroke-width="1.9" fill="none" stroke-linecap="round"/>
  <path d="M30 28 Q24 22 30 20 M70 28 Q76 22 70 20" stroke="#7fb08a" stroke-width="0" fill="none"/>
  <ellipse cx="33" cy="25" rx="5" ry="2.6" fill="#8fc49a" stroke="${OUT}" stroke-width="1.3" transform="rotate(-30 33 25)"/>
  <ellipse cx="67" cy="25" rx="5" ry="2.6" fill="#8fc49a" stroke="${OUT}" stroke-width="1.3" transform="rotate(30 67 25)"/>
  ${flower(39, 24, 4.4, '#ffc49a')}${flower(61, 24, 4.4, '#ffd1dc')}${flower(50, 20, 6, '#f7a3b5')}
</svg>`;
}

export const COW_STYLES = {
  sweet: { name: 'Sweetheart', draw: sweetCow },
  mochiplush: { name: 'Mochi plush', draw: mochiPlushCow },
  mochi: { name: 'Mochi', draw: mochiCow },
  plush: { name: 'Plushie', draw: plushCow },
  dress: { name: 'Dressed up', draw: dressCow },
};

// ---------- rare cow looks ----------
// Each rare cow is the Sweetheart cow in its own colours, plus a few extra touches drawn on top.
const sparkle = (x, y, s, c) => `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3}Z" fill="${c}"/>`;
export const RARE_LOOKS = {
  galaxy: {
    cow: { base: '#33397a', spot: '#8f7fe0', snout: '#d7c9ff', acc: 'comet' },
    under: '',
    over: [[30, 88, 2.2], [64, 92, 1.8], [56, 80, 1.4], [24, 44, 1.6], [78, 60, 2], [44, 30, 1.4]].map(([x, y, s]) => sparkle(x, y, s, '#fff3b0')).join('') + sparkle(92, 20, 3.5, '#fff3b0') + sparkle(8, 72, 2.6, '#d7c9ff'),
  },
  cloud: {
    cow: { base: '#ffffff', spot: '#d6ecff', snout: '#ffd6e2', acc: 'rainbow' },
    under: [[22, 100, 9], [36, 104, 8], [64, 104, 8], [78, 100, 9], [50, 106, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eef7ff" stroke="${OUT}" stroke-width="1.8"/>`).join(''),
    over: '',
  },
  sakura: {
    cow: { base: '#fff6f9', spot: '#ffb7cf', snout: '#ffd0de', acc: 'sakura' },
    under: '',
    over: [[10, 30, 20], [90, 64, -30], [14, 96, 50], [86, 100, 10]].map(([x, y, r]) => `<path d="M${x} ${y} c-3 -4 -1 -8 2 -6 c2 -3 6 0 3 3 c2 3 -2 6 -5 3Z" fill="#ffc4d8" stroke="${OUT}" stroke-width="1" transform="rotate(${r} ${x} ${y})"/>`).join(''),
  },
  bee: {
    cow: { base: '#ffe27a', spot: '#3a2e2a', snout: '#ffd6c2', acc: 'antennae' },
    under: `<g fill="#e8f6ff" stroke="${OUT}" stroke-width="1.8" opacity=".95"><ellipse cx="22" cy="78" rx="12" ry="8" transform="rotate(-30 22 78)"/><ellipse cx="78" cy="78" rx="12" ry="8" transform="rotate(30 78 78)"/></g>`,
    over: '',
  },
  marigold: {
    cow: { base: '#fffaf0', spot: '#f5b25a', snout: '#ffd9c2', acc: 'none' },
    under: '',
    over: (() => {
      const dots = (cx) => [-40, -20, 0, 20, 40].map((d) => { const a = (d - 90) * Math.PI / 180; return `<circle cx="${(cx + Math.cos(a) * 13).toFixed(1)}" cy="${(52 + Math.sin(a) * 13).toFixed(1)}" r="1.5" fill="#f59a2a" stroke="${OUT}" stroke-width=".7"/>`; }).join('');
      const beads = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return `<circle cx="${(30 + t * 40).toFixed(1)}" cy="${(78 + Math.sin(t * Math.PI) * 6).toFixed(1)}" r="2.6" fill="${['#f59a2a', '#fff', '#e06b99'][i % 3]}" stroke="${OUT}" stroke-width=".8"/>`; }).join('');
      return `${mari(30, 20, 8.5)}${mari(50, 15, 10)}${mari(70, 20, 8.5)}${dots(35)}${dots(65)}<circle cx="50" cy="38" r="2.2" fill="#e06b99" stroke="${OUT}" stroke-width=".8"/>${beads}`;
    })(),
  },
  golden: {
    cow: { base: '#fff0bf', spot: '#f2b94a', snout: '#ffd9b0', acc: 'crown' },
    under: `<ellipse cx="50" cy="60" rx="46" ry="50" fill="#fff3b0" opacity=".45"/>`,
    over: [[10, 30, 3.2], [90, 40, 2.6], [12, 86, 2.4], [88, 92, 3]].map(([x, y, s]) => sparkle(x, y, s, '#f2b94a')).join(''),
  },
  ghost: {
    cow: { base: '#f4f1ff', spot: '#c9c1ee', snout: '#ffd6e6', acc: 'ghostbow' },
    under: `<path d="M26 92 Q22 108 30 106 Q34 112 40 106 Q46 112 50 106 Q54 112 60 106 Q66 112 70 106 Q78 108 74 92Z" fill="#f4f1ff" stroke="${OUT}" stroke-width="2" stroke-linejoin="round" opacity=".9"/>`,
    over: `<text x="86" y="26" font-family="Cherry Bomb One, sans-serif" font-size="9" fill="#9a7cc4" transform="rotate(12 86 26)">boo!</text>`,
    fade: true,
  },
};

export function rareLookCow(key) {
  const L = RARE_LOOKS[key];
  return (cow, mood = 'normal') => {
    let svg = sweetCow({ ...cow, ...L.cow }, mood);
    svg = svg.replace(/(<svg[^>]*>)/, `$1${L.under}`);
    if (L.fade) svg = svg.replace(/(<svg[^>]*>)/, '$1<g opacity=".88">').replace(/<\/svg>$/, '</g></svg>');
    return svg.replace(/<\/svg>$/, `${L.over}</svg>`);
  };
}

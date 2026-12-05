// Alternative cow looks. Each style draws into the same 100 x 112 box as the original cow,
// so any of them can drop straight into the shop.
import { accessoryAt } from './art.js';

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
    const e = (x) => `<ellipse cx="${x}" cy="${y}" rx="5.2" ry="6.4" fill="${OUT}"/>
      <circle cx="${x + 1.8}" cy="${y - 2.4}" r="2.1" fill="#fff"/><circle cx="${x - 1.8}" cy="${y + 2.6}" r="1" fill="#fff"/>`;
    return e(lx) + e(rx);
  }
  return `<ellipse cx="${lx}" cy="${y}" rx="2.6" ry="3.4" fill="${OUT}"/><ellipse cx="${rx}" cy="${y}" rx="2.6" ry="3.4" fill="${OUT}"/>`;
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

export const COW_STYLES = {
  mochiplush: { name: 'Mochi plush', draw: mochiPlushCow },
  mochi: { name: 'Mochi', draw: mochiCow },
  plush: { name: 'Plushie', draw: plushCow },
  dress: { name: 'Dressed up', draw: dressCow },
};

// Milk Churn designs. Each has a little window on the front that fills with milk as the
// churn collects away-earnings, and a happy face once it is full.
import { heart } from './cowstyles.js?v=202612060311';

import { bluify, BLUE } from './midnight.js?v=202612060311';
const OUT = '#6b4a3f';
const st = (w = 2.4) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round"`;
let uid = 0;

function face(y, full, eyeColor = OUT) {
  const eyes = full
    ? `<path d="M22 ${y} Q25 ${y - 4} 28 ${y} M32 ${y} Q35 ${y - 4} 38 ${y}" stroke="${eyeColor}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : `<circle cx="25" cy="${y}" r="2.3" fill="${eyeColor}"/><circle cx="35" cy="${y}" r="2.3" fill="${eyeColor}"/><circle cx="25.8" cy="${y - 0.8}" r=".8" fill="#fff"/><circle cx="35.8" cy="${y - 0.8}" r=".8" fill="#fff"/>`;
  return `${eyes}<ellipse cx="20" cy="${y + 4}" rx="3" ry="1.8" fill="#ff8fab" opacity=".6"/><ellipse cx="40" cy="${y + 4}" rx="3" ry="1.8" fill="#ff8fab" opacity=".6"/>
    <path d="M28 ${y + 3} Q30 ${y + 5.5} 32 ${y + 3}" stroke="${eyeColor}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
}

// A window shape that fills from the bottom: shape is SVG markup, box is [x, y, w, h].
function gauge(shape, box, frac, milk, frame) {
  const id = 'cg' + (uid++);
  const [x, y, w, h] = box;
  const top = y + h * (1 - frac);
  return `<defs><clipPath id="${id}">${shape}</clipPath></defs>
    <g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${frame === OUT ? '#d4e4f2' : '#3a2540'}"/>
    <rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${milk}"/><path d="M${x} ${top} q${w / 4} -2 ${w / 2} 0 t${w / 2} 0" stroke="#fff" stroke-width="1.4" fill="none"/></g>
    ${shape.replace('/>', ` fill="none" stroke="${frame}" stroke-width="2"/>`)}`;
}

const sparkles = (full) => full ? `<path d="M6 10 l1.5 3 3 1.5 -3 1.5 -1.5 3 -1.5 -3 -3 -1.5 3 -1.5Z M54 22 l1.2 2.4 2.4 1.2 -2.4 1.2 -1.2 2.4 -1.2 -2.4 -2.4 -1.2 2.4 -1.2Z" fill="#ffd86b"/>` : '';

export const CHURNS = {
  happy: {
    name: 'Happy mint churn',
    hearts: 0,
    svg: (frac, full) => `<svg viewBox="0 0 60 80" aria-hidden="true">
      ${sparkles(full)}
      <rect x="19" y="3" width="22" height="7" rx="3" fill="#9fd8c4" ${st(2.2)}/>
      <path d="M8 22 q-6 7 2 13 M52 22 q6 7 -2 13" stroke="${OUT}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M17 10 H43 Q44 16 50 20 L52 70 Q30 80 8 70 L10 20 Q16 16 17 10Z" fill="#dff4ea" ${st(2.6)}/>
      <ellipse cx="16" cy="32" rx="4" ry="3" fill="#fff"/><ellipse cx="45" cy="60" rx="3.5" ry="4.5" fill="#fff"/>
      <g transform="translate(30 19)"><path d="M0 0 L-8 -4 L-8 4Z M0 0 L8 -4 L8 4Z" fill="#ff8fb1" ${st(1.5)}/><circle r="2.2" fill="#ff8fb1" ${st(1.3)}/></g>
      ${face(31, full)}
      ${gauge('<path d="M30 70 C14 60 16 46 24 46 C28 46 30 50 30 52 C30 50 32 46 36 46 C44 46 46 60 30 70Z"/>', [14, 44, 32, 28], frac, '#ffffff', OUT)}
    </svg>`,
  },
  cow: {
    name: 'Cow churn',
    hearts: 40,
    svg: (frac, full) => `<svg viewBox="0 0 60 80" aria-hidden="true">
      ${sparkles(full)}
      <path d="M18 8 Q14 0 19 -1 Q21 4 22 8Z M42 8 Q46 0 41 -1 Q39 4 38 8Z" fill="#fff4d6" ${st(1.8)}/>
      <ellipse cx="11" cy="12" rx="7" ry="4" fill="#fff" ${st(2)} transform="rotate(-20 11 12)"/><ellipse cx="49" cy="12" rx="7" ry="4" fill="#fff" ${st(2)} transform="rotate(20 49 12)"/>
      <rect x="17" y="5" width="26" height="8" rx="4" fill="#ffc9d9" ${st(2.2)}/>
      <path d="M17 13 H43 Q44 18 50 22 L52 70 Q30 80 8 70 L10 22 Q16 18 17 13Z" fill="#fff" ${st(2.6)}/>
      <path d="M10 26 C16 24 20 30 17 36 C14 40 9 38 9 34Z M44 40 C50 38 52 46 50 50 C46 52 42 48 44 40Z M14 58 C18 56 22 60 19 64 C16 66 12 63 14 58Z" fill="${OUT}" opacity=".85"/>
      ${face(30, full)}
      <ellipse cx="30" cy="40" rx="7" ry="4.5" fill="#ffc9d9" ${st(1.6)}/><circle cx="27.5" cy="40" r="1" fill="#c96a84"/><circle cx="32.5" cy="40" r="1" fill="#c96a84"/>
      ${gauge('<rect x="21" y="48" width="18" height="20" rx="8"/>', [21, 48, 18, 20], frac, '#ffffff', OUT)}
    </svg>`,
  },
  strawberry: {
    name: 'Strawberry milk churn',
    hearts: 60,
    svg: (frac, full) => { const gid = 'sg' + (uid++); return `<svg viewBox="0 0 60 80" aria-hidden="true">
      <defs><pattern id="${gid}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><rect width="3" height="6" fill="#ff8fb1" opacity=".55"/><rect width="6" height="3" fill="#ff8fb1" opacity=".55"/></pattern></defs>
      ${sparkles(full)}
      <g transform="translate(30 4)"><path d="M0 -2 C-7 -2 -7 7 0 12 C7 7 7 -2 0 -2Z" fill="#ff5c7a" ${st(1.6)}/><path d="M-4 -2 L0 -5 L4 -2Z" fill="#6cc46c" ${st(1)}/><circle cx="-2" cy="3" r=".8" fill="#ffe08a"/><circle cx="2" cy="6" r=".8" fill="#ffe08a"/></g>
      <rect x="18" y="12" width="24" height="6" rx="3" fill="#ff8fb1" ${st(2)}/>
      <path d="M8 24 q-6 7 2 13 M52 24 q6 7 -2 13" stroke="${OUT}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M18 18 H42 Q43 22 50 26 L52 70 Q30 80 8 70 L10 26 Q17 22 18 18Z" fill="#ffd6e2" ${st(2.6)}/>
      <path d="M9.6 34 H50.4 L50.8 41 H9.2Z" fill="url(#${gid})" ${st(1.6)}/>
      ${face(29, full)}
      ${gauge('<circle cx="30" cy="57" r="11"/>', [19, 46, 22, 22], frac, '#ffb3c9', OUT)}
      ${heart(30, 57, 7, '#fff')}
    </svg>`; },
  },
  katrina: {
    name: 'Katrina moonlit churn',
    hearts: 80,
    svg: (frac, full) => `<svg viewBox="0 0 60 80" aria-hidden="true">
      ${sparkles(full)}
      <path d="M12 22 C4 14 0 18 1 10 C5 14 8 12 10 16 C10 10 14 10 15 16Z M48 22 C56 14 60 18 59 10 C55 14 52 12 50 16 C50 10 46 10 45 16Z" fill="#2e2236" ${st(1.6)}/>
      <rect x="19" y="3" width="22" height="7" rx="3" fill="#2e2236" ${st(2.2)}/>
      <path d="M17 10 H43 Q44 16 50 20 L52 70 Q30 80 8 70 L10 20 Q16 16 17 10Z" fill="#5b3580" ${st(2.6)}/>
      <path d="M10 20 ${Array.from({ length: 8 }, () => 'q2.5 4 5 0').join(' ')}" fill="none" stroke="#f3eaff" stroke-width="1.6"/>
      ${face(32, full, '#f3eaff')}
      <path d="M44 30 A5 5 0 1 0 47 38 A3.8 3.8 0 1 1 44 30Z" fill="#fff3b0"/>
      ${gauge('<path d="M30 70 C14 60 16 46 24 46 C28 46 30 50 30 52 C30 50 32 46 36 46 C44 46 46 60 30 70Z"/>', [14, 44, 32, 28], frac, '#e8d3ff', '#f3eaff')}
    </svg>`,
  },
};

CHURNS['katrina-blue'] = { name: CHURNS.katrina.name + ' (blue-black)', hearts: CHURNS.katrina.hearts, svg: (frac, full) => bluify(CHURNS.katrina.svg(frac, full)) };

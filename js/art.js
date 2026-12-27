import { F2 } from './furniture2.js?v=202612270552';
import { F3 } from './furniture3.js?v=202612270552';
import { SG } from './stargaze.js?v=202612270552';
import { HEART_SET_ART } from './heartsets.js?v=202612270552';
import { ROOM_SET_ART } from './roomsets.js?v=202612270552';
import { BED_ART } from './beds.js?v=202612270552';
import { PET_BED_ART } from './pets.js?v=202612270552';
import { PEDESTAL_ART, PLUSH_ART } from './spirits.js?v=202612270552';
import { WIN3_ART } from './windows3.js?v=202612270552';
import { RB_ART } from './rainbow.js?v=202612270552';
import { GD_ART } from './golden.js?v=202612270552';
import { TV_ART } from './axolotl.js?v=202612270552';
import { SWEET_ART } from './sweetprizes.js?v=202612270552';
import { CAFE_ART } from './cafeprizes.js?v=202612270552';
import { KP_ART } from './rarecows.js?v=202612270552';
import { CLINIC_ART, SIREN_HAT } from './rescue.js?v=202612270552';
import { FROST_ART, COTTAGE_ART } from './ultra.js?v=202612270552';
import { COW_STYLES, heart } from './cowstyles.js?v=202612270552';
import { FL_ART } from './floral.js?v=202612270552';
import { DZ_ART, giftArt } from './dzitems.js?v=202612270552';
// All artwork is drawn here as SVG, so it is original, crisp on any screen, and tiny to download.
const OUT = '#6b4a3f';
let uid = 0;

function accessory(kind) {
  switch (kind) {
    case 'strawberry':
      return `<g transform="translate(74 14) rotate(18)">
        <path d="M0 4 C-9 4 -10 16 0 24 C10 16 9 4 0 4Z" fill="#ff5c7a" stroke="${OUT}" stroke-width="2"/>
        <circle cx="-3" cy="11" r="1" fill="#ffe08a"/><circle cx="3" cy="13" r="1" fill="#ffe08a"/><circle cx="0" cy="18" r="1" fill="#ffe08a"/>
        <path d="M-6 5 L0 0 L6 5 L2 4 L0 7 L-2 4Z" fill="#6cc46c" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
    case 'cookie':
      return `<g transform="translate(78 18)"><circle r="9" fill="#e8b778" stroke="${OUT}" stroke-width="2"/>
        <circle cx="-3" cy="-2" r="1.6" fill="#6b4a3f"/><circle cx="3" cy="1" r="1.6" fill="#6b4a3f"/><circle cx="-1" cy="4" r="1.4" fill="#6b4a3f"/></g>`;
    case 'banana':
      return `<g transform="translate(70 8) rotate(25)"><path d="M0 0 C14 4 18 18 10 26 C12 16 6 8 -2 4Z" fill="#ffe066" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-2 4 L-4 0 L0 0Z" fill="#8a6a3a" stroke="${OUT}" stroke-width="1.5"/></g>`;
    case 'peach':
      return `<g transform="translate(78 18)"><circle r="9" fill="#ffb48a" stroke="${OUT}" stroke-width="2"/>
        <path d="M0 -8 C-1 -3 -1 3 0 8" stroke="#f08a6a" stroke-width="1.5" fill="none"/>
        <path d="M0 -9 C4 -14 10 -12 9 -8 C6 -7 3 -8 0 -9Z" fill="#7cc46c" stroke="${OUT}" stroke-width="1.5"/></g>`;
    case 'blueberry':
      return `<g transform="translate(76 18)">
        <circle cx="-5" cy="2" r="6" fill="#7d7ce8" stroke="${OUT}" stroke-width="2"/><circle cx="5" cy="3" r="6" fill="#8f86f0" stroke="${OUT}" stroke-width="2"/>
        <circle cx="0" cy="-5" r="6" fill="#9a8ff2" stroke="${OUT}" stroke-width="2"/>
        <path d="M-2 -7 l2 2 l2 -2" stroke="${OUT}" stroke-width="1.2" fill="none"/></g>`;
    case 'leaf':
      return `<g transform="translate(74 10) rotate(30)"><path d="M0 0 C12 -2 16 10 6 20 C-4 14 -6 4 0 0Z" fill="#8fd16f" stroke="${OUT}" stroke-width="2"/>
        <path d="M1 2 C4 8 5 13 6 19" stroke="${OUT}" stroke-width="1.2" fill="none"/></g>`;
    case 'spider':
    case 'spider-bow':
      return `<g transform="translate(76 16)">
        ${[-1, 1].map((s) => [0, 1, 2, 3].map((k) => `<path d="M${s * 5} ${-2 + k * 2.6} q${s * 5} ${-4 + k * 1.5} ${s * 8} ${1 + k * 2.2}" stroke="${OUT}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('')).join('')}
        <ellipse cx="0" cy="3" rx="7.5" ry="7" fill="#1d2540" stroke="${OUT}" stroke-width="1.8"/>
        <circle cx="0" cy="-4" r="5" fill="#26304f" stroke="${OUT}" stroke-width="1.6"/>
        <circle cx="-2" cy="-4.4" r="1.6" fill="#fff"/><circle cx="2" cy="-4.4" r="1.6" fill="#fff"/>
        <circle cx="-1.8" cy="-4" r=".8" fill="#1d2540"/><circle cx="2.2" cy="-4" r=".8" fill="#1d2540"/>
        <ellipse cx="-3.6" cy="-1.6" rx="1.3" ry=".8" fill="#ff8fb1" opacity=".8"/><ellipse cx="3.6" cy="-1.6" rx="1.3" ry=".8" fill="#ff8fb1" opacity=".8"/>
        ${heart(0, 4.6, 6, '#7fa6e6')}
        ${kind === 'spider-bow' ? `<path d="M0 -9 L-5 -12 L-5 -6Z M0 -9 L5 -12 L5 -6Z" fill="#7fa6e6" stroke="${OUT}" stroke-width="1.2" stroke-linejoin="round"/><circle cy="-9" r="1.4" fill="#7fa6e6" stroke="${OUT}" stroke-width="1"/>` : ''}</g>`;
    case 'siren':
      return SIREN_HAT;
    case 'spider-dangle':
      return `<g transform="translate(80 6)"><path d="M0 -6 V14" stroke="#c9d6ee" stroke-width="1.2"/>
        <g transform="translate(0 20) scale(.85)">
        ${[-1, 1].map((s) => [0, 1, 2, 3].map((k) => `<path d="M${s * 5} ${-2 + k * 2.6} q${s * 5} ${-4 + k * 1.5} ${s * 8} ${1 + k * 2.2}" stroke="${OUT}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join('')).join('')}
        <ellipse cx="0" cy="2" rx="7.5" ry="7" fill="#1d2540" stroke="${OUT}" stroke-width="1.8"/>
        <circle cx="-2.4" cy="0" r="2" fill="#fff"/><circle cx="2.4" cy="0" r="2" fill="#fff"/><circle cx="-2.2" cy=".4" r="1" fill="#1d2540"/><circle cx="2.6" cy=".4" r="1" fill="#1d2540"/>
        <path d="M-1.6 4.4 Q0 5.8 1.6 4.4" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/></g></g>`;
    case 'spider-web':
      return `<g transform="translate(76 16)">
        <g stroke="#dbe6fb" stroke-width="1.1" fill="none" opacity=".95">${[0, 45, 90, 135].map((a) => `<path d="M0 0 L${(12 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(12 * Math.sin(a * Math.PI / 180)).toFixed(1)} M0 0 L${(-12 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(-12 * Math.sin(a * Math.PI / 180)).toFixed(1)}"/>`).join('')}
        <circle r="5"/><circle r="9"/></g>
        <g transform="translate(3 2) scale(.6)">
        ${[-1, 1].map((s) => [0, 1, 2, 3].map((k) => `<path d="M${s * 5} ${-2 + k * 2.6} q${s * 5} ${-4 + k * 1.5} ${s * 8} ${1 + k * 2.2}" stroke="${OUT}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')).join('')}
        <circle r="7" fill="#1d2540" stroke="${OUT}" stroke-width="2"/><circle cx="-2.4" cy="-1" r="2" fill="#fff"/><circle cx="2.4" cy="-1" r="2" fill="#fff"/>
        <circle cx="-2.2" cy="-.6" r="1" fill="#1d2540"/><circle cx="2.6" cy="-.6" r="1" fill="#1d2540"/></g></g>`;
    // Night visitors: a floppy nightcap with a pom-pom, and a little glowing lantern held at the side.
    case 'nightcap':
      return `<g><path d="M27 30 Q34 8 60 9 Q80 11 88 32 L83 35 Q76 21 63 20 Q44 19 35 33Z" fill="#a9a1ec" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/><path d="M27 30 Q50 18 73 22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M27 30 Q50 18 73 22" stroke="${OUT}" stroke-width="1.2" fill="none" opacity=".35"/><circle cx="48" cy="13" r="1.6" fill="#fff6b8"/><circle cx="66" cy="15" r="1.4" fill="#fff6b8"/><circle cx="86" cy="37" r="5.5" fill="#fff" stroke="${OUT}" stroke-width="2"/></g>`;
    case 'lantern':
      return `<g transform="translate(84 74)"><circle cx="0" cy="10" r="14" fill="#ffe9a8" opacity=".45"/><path d="M-4 -6 Q0 -12 4 -6" stroke="${OUT}" stroke-width="1.8" fill="none"/><rect x="-6" y="-6" width="12" height="4" rx="1.5" fill="#c98a4a" stroke="${OUT}" stroke-width="1.6"/><path d="M-7 -2 H7 L6 18 H-6Z" fill="#fff3b0" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/><path d="M0 4 q-3 4 0 8 q3 -4 0 -8Z" fill="#ffb84a"/><rect x="-7" y="17" width="14" height="4" rx="1.5" fill="#c98a4a" stroke="${OUT}" stroke-width="1.6"/></g>`;
    case 'starclip':
      return `<g transform="translate(76 16) rotate(12)"><path d="M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.6 8 L0 4.6 L-5.6 8 L-4 1.6 L-9 -2.6 L-2.6 -3Z" fill="#ffd86b" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="-2" cy="0" r=".9" fill="${OUT}"/><circle cx="2" cy="0" r=".9" fill="${OUT}"/><path d="M-1.4 2.4 Q0 3.6 1.4 2.4" stroke="${OUT}" stroke-width=".9" fill="none"/></g>`;
    case 'bigbow':
      return `<g transform="translate(76 16) rotate(14)"><path d="M0 0 C-6 -10 -16 -8 -14 0 C-16 8 -6 10 0 0Z M0 0 C6 -10 16 -8 14 0 C16 8 6 10 0 0Z" fill="#ff9fc4" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-9 -3 Q-6 0 -9 3 M9 -3 Q6 0 9 3" stroke="#fff" stroke-width="1.2" fill="none" opacity=".8"/><circle r="3.4" fill="#ff7fae" stroke="${OUT}" stroke-width="1.6"/>${[[-11, -1], [11, 1]].map(([x, y]) => heart(x, y, 3, '#fff')).join('')}</g>`;
    case 'flowercrown':
      return `<g transform="translate(76 18)">${[[-12, 2, '#ffc9e3'], [-4, -3, '#c9b6f2'], [5, -3, '#ffe08a'], [12, 3, '#a8e0d0']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="2.4" ry="3.8" transform="rotate(${a}) translate(0 -3)" fill="${c}" stroke="${OUT}" stroke-width="1.1"/>`).join('')}<circle r="1.8" fill="#ffb347"/></g>`).join('')}<path d="M-14 6 Q0 -2 14 7" stroke="#6cbf5c" stroke-width="1.6" fill="none"/></g>`;
    case 'moonclip':
      return `<g transform="translate(76 15) rotate(-10)"><path d="M3 -9 A9 9 0 1 0 6 7 A7 7 0 1 1 3 -9Z" fill="#c9b6f2" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>${heart(-2, 0, 5, '#ff8fb1')}<circle cx="9" cy="-6" r="1.4" fill="#ffd86b"/><circle cx="11" cy="2" r="1" fill="#ffd86b"/></g>`;
    case 'comet':
      return `<g transform="translate(76 14) rotate(-20)"><path d="M-16 6 Q-6 2 0 0 Q-6 -2 -16 -6" fill="#b9a3ec" opacity=".7"/><path d="M0 -7 L2 -2 L7 -2 L3 1.4 L4.6 6.6 L0 3.6 L-4.6 6.6 L-3 1.4 L-7 -2 L-2 -2Z" fill="#fff3b0" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/></g>`;
    case 'rainbow':
      return `<g transform="translate(76 18)">${[['#ff9fb2', 11], ['#ffd86b', 8.5], ['#9fd8a8', 6], ['#a9c8f5', 3.5]].map(([c, r]) => `<path d="M${-r} 0 A${r} ${r} 0 0 1 ${r} 0" stroke="${c}" stroke-width="2.6" fill="none"/>`).join('')}<circle cx="-11" cy="1" r="3.2" fill="#fff" stroke="${OUT}" stroke-width="1.2"/><circle cx="11" cy="1" r="3.2" fill="#fff" stroke="${OUT}" stroke-width="1.2"/></g>`;
    case 'sakura':
      return `<g transform="translate(76 16)">${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C-4 -4 -3 -9 0 -8 C3 -9 4 -4 0 0Z" fill="#ffc4d8" stroke="${OUT}" stroke-width="1.3" transform="rotate(${a})"/>`).join('')}<circle r="2.2" fill="#ff8fb1"/></g>`;
    case 'antennae':
      return `<g transform="translate(100 6)"><path d="M-6 10 Q-10 0 -14 -2 M6 10 Q10 0 14 -2" stroke="${OUT}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-14" cy="-3" r="3" fill="#3a2e2a"/><circle cx="14" cy="-3" r="3" fill="#3a2e2a"/></g>`;
    case 'crown':
      return `<g transform="translate(76 14) rotate(10)"><path d="M-9 6 L-10 -5 L-4 0 L0 -8 L4 0 L10 -5 L9 6Z" fill="#ffd86b" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="0" cy="2" r="1.8" fill="#ff8fb1"/><circle cx="-6" cy="3" r="1.2" fill="#a9c8f5"/><circle cx="6" cy="3" r="1.2" fill="#a9c8f5"/></g>`;
    case 'ghostbow':
      return `<g transform="translate(76 16) rotate(14)"><path d="M0 0 C-5 -8 -13 -6 -12 0 C-13 6 -5 8 0 0Z M0 0 C5 -8 13 -6 12 0 C13 6 5 8 0 0Z" fill="#b79ad6" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/><circle r="2.8" fill="#9a7cc4" stroke="${OUT}" stroke-width="1.4"/></g>`;
    case 'glasses':
      return glassesAt(38, 62, 46) + bookAt(80, 86);
    // Flower Shop regulars: a flower to match each name.
    case 'petunia':
      return `<g transform="translate(76 15) rotate(-12)"><path d="M3 4 L10 14" stroke="#6cbf5c" stroke-width="2.2" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C-6 -3 -6 -10 0 -10 C6 -10 6 -3 0 0Z" fill="#f78fc4" stroke="${OUT}" stroke-width="1.4" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="#c2468a" stroke="${OUT}" stroke-width="1.1"/><circle r="1.1" fill="#ffe08a"/></g>`;
    case 'buttercup':
      return `<g transform="translate(76 15) rotate(10)">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="4.6" ry="5.6" transform="rotate(${a}) translate(0 -5)" fill="#ffd93b" stroke="${OUT}" stroke-width="1.4"/>`).join('')}<circle r="3.4" fill="#f2b13c" stroke="${OUT}" stroke-width="1.1"/>${[0, 120, 240].map((a) => `<circle r=".9" fill="#fff6c4" transform="rotate(${a}) translate(0 -1.6)"/>`).join('')}<path d="M-5 -8 Q-3 -9.5 -1 -9" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".9"/></g>`;
    case 'clover':
      return `<g transform="translate(76 15) rotate(15)"><path d="M0 2 Q3 10 8 14" stroke="#4f9a45" stroke-width="2.2" fill="none" stroke-linecap="round"/>${[0, 90, 180, 270].map((a) => `<path d="M0 0 C-7 -2 -8 -10 -3 -11 C-1 -11.5 0 -10 0 -8.5 C0 -10 1 -11.5 3 -11 C8 -10 7 -2 0 0Z" fill="#7cc46c" stroke="${OUT}" stroke-width="1.4" transform="rotate(${a + 45})"/>`).join('')}<circle r="1.6" fill="#5fae52"/></g>`;
    case 'bluebell':
      return `<g transform="translate(74 8)"><path d="M-6 -2 Q6 -6 12 6" stroke="#4f9a45" stroke-width="2" fill="none" stroke-linecap="round"/>${[[-2, -1], [5, 0], [11, 6]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 0 V3" stroke="#4f9a45" stroke-width="1.4"/><path d="M-4.5 12 C-5 6 -3.5 3 0 3 C3.5 3 5 6 4.5 12 L3 10.6 L1.5 12.2 L0 10.6 L-1.5 12.2 L-3 10.6Z" fill="#7d93ef" stroke="${OUT}" stroke-width="1.3" stroke-linejoin="round"/><path d="M-2 5.5 Q-2.6 8 -2.4 10" stroke="#c6d2ff" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`).join('')}</g>`;
    case 'peachblossom':
      return `<g transform="translate(76 15) rotate(-8)"><path d="M6 6 C11 4 14 7 13 11 C9 12 7 9 6 6Z" fill="#7cc46c" stroke="${OUT}" stroke-width="1.2"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0 C-5 -3 -5 -10 0 -9.5 C5 -10 5 -3 0 0Z" fill="#ffc2a4" stroke="${OUT}" stroke-width="1.4" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="#ff8f7a" stroke="${OUT}" stroke-width="1.1"/>${[0, 72, 144, 216, 288].map((a) => `<circle r=".9" fill="#ffe08a" transform="rotate(${a}) translate(0 -4.2)"/>`).join('')}</g>`;
    case 'thistle':
      return glassesAt(38, 62, 46) + bookAt(80, 86) + `<g transform="translate(76 13) rotate(12)"><path d="M0 6 V14" stroke="#6cbf5c" stroke-width="2" stroke-linecap="round"/><path d="M-6 6 C-6 13 6 13 6 6Z" fill="#8fd16f" stroke="${OUT}" stroke-width="1.4"/><path d="M-5 8 L5 11 M5 8 L-5 11" stroke="#5fae52" stroke-width="1"/>${[-5, -2.5, 0, 2.5, 5].map((x) => `<path d="M${x * .6} 6 L${x} -6" stroke="#a77fd6" stroke-width="2.6" stroke-linecap="round"/>`).join('')}<path d="M-6 -4 Q0 -9 6 -4" stroke="#c9a7f0" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
    case 'nightshade':
      return `<g transform="translate(76 15) rotate(10)"><path d="M7 7 L12 3 M7 7 Q11 12 8 15" stroke="#4f7d55" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="8" cy="16" r="2.6" fill="#2a1f33" stroke="${OUT}" stroke-width="1"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0 L-3.4 -8.5 L0 -10.5 L3.4 -8.5Z" fill="#8a5fc4" stroke="${OUT}" stroke-width="1.3" stroke-linejoin="round" transform="rotate(${a})"/>`).join('')}<path d="M-1.8 -6 L0 2 L1.8 -6Z" fill="#ffd86b" stroke="${OUT}" stroke-width="1"/><circle r="2.2" fill="#c9a7f0" stroke="${OUT}" stroke-width="1"/></g>`;
    case 'glasses-old':
      return `<g><circle cx="38" cy="46" r="8" fill="rgba(255,255,255,.35)" stroke="${OUT}" stroke-width="2.4"/>
        <circle cx="62" cy="46" r="8" fill="rgba(255,255,255,.35)" stroke="${OUT}" stroke-width="2.4"/>
        <path d="M46 45 Q50 42 54 45" stroke="${OUT}" stroke-width="2.2" fill="none"/></g>
        <g transform="translate(80 86)"><rect x="-8" y="-10" width="16" height="20" rx="2" fill="#f7a8c4" stroke="${OUT}" stroke-width="2"/>
        <path d="M-4 -5 H4 M-4 0 H4" stroke="#fff" stroke-width="1.6"/></g>`;
    default:
      return '';
  }
}

function glassesAt(l, r, y) {
  return `<g><circle cx="${l}" cy="${y}" r="8" fill="rgba(255,255,255,.35)" stroke="${OUT}" stroke-width="2.4"/>
    <circle cx="${r}" cy="${y}" r="8" fill="rgba(255,255,255,.35)" stroke="${OUT}" stroke-width="2.4"/>
    <path d="M${l + 8} ${y - 1} Q50 ${y - 4} ${r - 8} ${y - 1}" stroke="${OUT}" stroke-width="2.2" fill="none"/></g>`;
}
function bookAt(x, y) {
  return `<g transform="translate(${x} ${y})"><rect x="-8" y="-10" width="16" height="20" rx="2" fill="#f7a8c4" stroke="${OUT}" stroke-width="2"/>
    <path d="M-4 -5 H4 M-4 0 H4" stroke="#fff" stroke-width="1.6"/></g>`;
}

// Accessory placed for a differently shaped cow: hats shift by dx/dy, glasses sit on the given eyes.
export function accessoryAt(kind, o) {
  if (kind === 'glasses') return glassesAt(o.eyeL, o.eyeR, o.eyeY) + (o.noBook ? '' : bookAt(o.bookX, o.bookY));
  if (kind === 'thistle') return glassesAt(o.eyeL, o.eyeR, o.eyeY) + (o.noBook ? '' : bookAt(o.bookX, o.bookY)) + `<g transform="translate(${o.dx} ${o.dy})">${accessory('thistle').replace(/^[\s\S]*?(<g transform="translate\(76 13\))/, '$1')}</g>`;
  return `<g transform="translate(${o.dx} ${o.dy})">${accessory(kind)}</g>`;
}

// A round little cow seen from the front. mood: 'normal' | 'happy' | 'sleepy'
// Which cow look to draw: 'classic' or a key of COW_STYLES. Set from the player's settings.
let cowStyle = 'sweet';
// Only these looks can be picked. Anyone on an older look (Plushie, Classic) goes back to Sweetheart.
export function setCowStyle(style) { cowStyle = COW_STYLE_CHOICES.some(([k]) => k === style) ? style : 'sweet'; return cowStyle; }
export const COW_STYLE_CHOICES = [['sweet', 'Sweetheart'], ['mochiplush', 'Mochi plush'], ['mochi', 'Mochi']];

// The Sewing room sets this, so cow friends wear the outfits you made them everywhere in town.
let cowWear = null;
export function setCowWear(fn) { cowWear = fn; }
const dressed = (cow, svg) => {
  const extra = cowWear && typeof svg === 'string' ? cowWear(cow, cowStyle) : '';
  return extra ? svg.replace(/<\/svg>\s*$/, `${extra}</svg>`) : svg;
};
export function cowSVG(cow, mood = 'normal') {
  if (cow.draw) return alive(cow.draw(cow, mood));
  if (cowStyle !== 'classic') return alive(dressed(cow, COW_STYLES[cowStyle].draw(cow, mood)));
  return alive(dressed(cow, classicCow(cow, mood)));
}
// Little life for every cow: the body gently breathes, eyes blink and tails swish (the CSS is in style.css).
// Each cow starts at a different point, so a room full of cows doesn't move in step.
let lifeN = 0;
const SHADOW = 'fill="rgba(107,74,63,.18)"/>';
function alive(svg) {
  if (typeof svg !== 'string' || !svg.startsWith('<svg') || svg.includes('class="cw ')) return svg;
  const d = ((lifeN++ * 1.37) % 6).toFixed(2);
  let out = svg.replace(/^<svg([^>]*)>/, (m, a) => (/\sclass="/.test(a) ? `<svg${a.replace(/\sclass="/, ' class="cw ')} style="--cwd:-${d}s">` : `<svg class="cw "${a} style="--cwd:-${d}s">`));
  const i = out.indexOf(SHADOW);
  const at = i >= 0 ? i + SHADOW.length : out.indexOf('</defs>') >= 0 ? out.indexOf('</defs>') + 7 : out.indexOf('>') + 1;
  const end = out.lastIndexOf('</svg>');
  if (end < at) return out;
  return out.slice(0, at) + '<g class="cw-body">' + out.slice(at, end) + '</g>' + out.slice(end);
}

function classicCow(cow, mood = 'normal') {
  const id = 'c' + (uid++);
  const eyes = mood === 'happy'
    ? `<path d="M33 46 Q38 40 43 46" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>
       <path d="M57 46 Q62 40 67 46" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : mood === 'sleepy'
      ? `<path d="M33 46 Q38 50 43 46" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>
       <path d="M57 46 Q62 50 67 46" stroke="${OUT}" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : `<g class="cw-eye"><circle cx="38" cy="46" r="4" fill="${OUT}"/><circle cx="39.5" cy="44.5" r="1.4" fill="#fff"/></g>
       <g class="cw-eye"><circle cx="62" cy="46" r="4" fill="${OUT}"/><circle cx="63.5" cy="44.5" r="1.4" fill="#fff"/></g>`;
  return `<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <clipPath id="${id}b"><ellipse cx="50" cy="86" rx="25" ry="19"/></clipPath>
    <clipPath id="${id}h"><ellipse cx="50" cy="48" rx="30" ry="25"/></clipPath>
  </defs>
  <ellipse cx="50" cy="108" rx="24" ry="3.5" fill="rgba(107,74,63,.18)"/>
  <rect x="34" y="94" width="11" height="13" rx="5" fill="${cow.base}" stroke="${OUT}" stroke-width="2.5"/>
  <rect x="55" y="94" width="11" height="13" rx="5" fill="${cow.base}" stroke="${OUT}" stroke-width="2.5"/>
  <rect x="34" y="102" width="11" height="5" rx="2.5" fill="${OUT}" opacity=".75"/>
  <rect x="55" y="102" width="11" height="5" rx="2.5" fill="${OUT}" opacity=".75"/>
  <ellipse cx="50" cy="86" rx="25" ry="19" fill="${cow.base}"/>
  <g clip-path="url(#${id}b)" fill="${cow.spot}">
    <ellipse cx="32" cy="80" rx="11" ry="9"/><ellipse cx="68" cy="94" rx="10" ry="8"/><circle cx="60" cy="74" r="5"/>
  </g>
  <ellipse cx="50" cy="86" rx="25" ry="19" fill="none" stroke="${OUT}" stroke-width="2.5"/>
  <g transform="rotate(-24 22 38)"><ellipse cx="18" cy="38" rx="12" ry="7" fill="${cow.base}" stroke="${OUT}" stroke-width="2.5"/><ellipse cx="17" cy="38" rx="7" ry="3.5" fill="${cow.snout}"/></g>
  <g transform="rotate(24 78 38)"><ellipse cx="82" cy="38" rx="12" ry="7" fill="${cow.base}" stroke="${OUT}" stroke-width="2.5"/><ellipse cx="83" cy="38" rx="7" ry="3.5" fill="${cow.snout}"/></g>
  <path d="M33 27 Q30 17 36 14 Q39 20 39 26Z" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M67 27 Q70 17 64 14 Q61 20 61 26Z" fill="#fff4d6" stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="50" cy="48" rx="30" ry="25" fill="${cow.base}"/>
  <g clip-path="url(#${id}h)" fill="${cow.spot}"><ellipse cx="28" cy="32" rx="14" ry="11"/><circle cx="74" cy="56" r="6"/></g>
  <ellipse cx="50" cy="48" rx="30" ry="25" fill="none" stroke="${OUT}" stroke-width="2.5"/>
  <path d="M46 25 Q50 18 54 25" fill="${cow.spot}" stroke="${OUT}" stroke-width="2"/>
  ${eyes}
  <ellipse cx="29" cy="56" rx="5.5" ry="3.2" fill="#ff9fb5" opacity=".7"/>
  <ellipse cx="71" cy="56" rx="5.5" ry="3.2" fill="#ff9fb5" opacity=".7"/>
  <ellipse cx="50" cy="61" rx="16" ry="10.5" fill="${cow.snout}" stroke="${OUT}" stroke-width="2.4"/>
  <ellipse cx="44" cy="60" rx="2.2" ry="3" fill="#d9788f"/><ellipse cx="56" cy="60" rx="2.2" ry="3" fill="#d9788f"/>
  <path d="M46 66 Q50 69 54 66" stroke="${OUT}" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${accessory(cow.acc)}
</svg>`;
}

// A shelf of books: little coloured spines with a few leaning, drawn into a 100 x 60 box.
export function shelfBooksSVG(colors, seed = 1, maxX = 92) {
  let r = seed * 9301 + 49297;
  const rand = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
  let x = 6;
  let books = '';
  while (x < maxX) {
    const w = 6 + Math.floor(rand() * 5);
    const h = 30 + Math.floor(rand() * 18);
    const c = colors[Math.floor(rand() * colors.length)];
    const lean = rand() < 0.12 && x < maxX - 12;
    const y = 54 - h;
    books += lean
      ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${c}" stroke="${OUT}" stroke-width="1.6" transform="rotate(12 ${x} 54)"/>`
      : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${c}" stroke="${OUT}" stroke-width="1.6"/>
         <rect x="${x + 1.5}" y="${y + 5}" width="${w - 3}" height="2" fill="rgba(255,255,255,.6)"/>`;
    x += w + (lean ? 6 : 0.5);
  }
  return `<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${books}</svg>`;
}

export function bookCoverSVG(book) {
  return `<svg viewBox="0 0 40 52" aria-hidden="true">
    <rect x="3" y="2" width="34" height="48" rx="3" fill="${book.cover}" stroke="${OUT}" stroke-width="2"/>
    <rect x="3" y="2" width="6" height="48" rx="2" fill="rgba(0,0,0,.12)"/>
    <rect x="12" y="10" width="20" height="10" rx="2" fill="rgba(255,255,255,.75)"/>
    <path d="M14 30 q6 -6 12 0 q-6 6 -12 0z" fill="rgba(255,255,255,.7)"/>
    <circle cx="18" cy="30" r="1.2" fill="${OUT}"/><circle cx="22" cy="30" r="1.2" fill="${OUT}"/>
  </svg>`;
}

// ---------- apartment furniture ----------
const F = {
  mattress: () => `<svg viewBox="0 0 120 50"><rect x="4" y="18" width="112" height="26" rx="8" fill="#f4efe6" stroke="${OUT}" stroke-width="2.5"/>
    <path d="M14 24 h92 M14 32 h92" stroke="#e2d7c6" stroke-width="2"/><rect x="10" y="10" width="34" height="16" rx="7" fill="#fff" stroke="${OUT}" stroke-width="2.2"/></svg>`,
  crate: () => `<svg viewBox="0 0 60 50"><rect x="4" y="6" width="52" height="40" rx="3" fill="#d9a066" stroke="${OUT}" stroke-width="2.5"/>
    <path d="M4 19 h52 M4 32 h52" stroke="${OUT}" stroke-width="2"/><rect x="12" y="-2" width="14" height="9" rx="2" fill="#a9c8f5" stroke="${OUT}" stroke-width="2"/></svg>`,
  'banana-couch': () => `<svg viewBox="0 0 160 80">
    <path d="M10 30 C40 72 120 72 150 30 C152 50 140 70 80 74 C20 70 8 50 10 30Z" fill="#ffe066" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14 34 C44 60 116 60 146 34" stroke="#f2c94c" stroke-width="6" fill="none"/>
    <path d="M6 24 L12 32 L4 34Z M154 24 L148 32 L156 34Z" fill="#8a6a3a" stroke="${OUT}" stroke-width="2"/>
    <ellipse cx="60" cy="46" rx="14" ry="8" fill="#fff4b3" stroke="${OUT}" stroke-width="2"/><ellipse cx="100" cy="46" rx="14" ry="8" fill="#fff4b3" stroke="${OUT}" stroke-width="2"/>
    <rect x="36" y="70" width="8" height="8" rx="2" fill="#b07a4a" stroke="${OUT}" stroke-width="2"/><rect x="116" y="70" width="8" height="8" rx="2" fill="#b07a4a" stroke="${OUT}" stroke-width="2"/></svg>`,
  'banana-lamp': () => `<svg viewBox="0 0 40 110"><ellipse cx="20" cy="104" rx="14" ry="5" fill="#b07a4a" stroke="${OUT}" stroke-width="2"/>
    <rect x="18" y="40" width="4" height="64" fill="#b07a4a" stroke="${OUT}" stroke-width="1.5"/>
    <path d="M6 42 C6 18 20 6 30 4 C26 14 28 30 34 42Z" fill="#ffe066" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>
    <ellipse cx="20" cy="44" rx="14" ry="4" fill="#fff6c2" stroke="${OUT}" stroke-width="2"/></svg>`,
  'banana-rug': () => `<svg viewBox="0 0 160 40"><path d="M10 14 C50 44 110 44 150 14 C120 30 40 30 10 14Z" fill="#ffe066" stroke="${OUT}" stroke-width="2.5"/>
    <path d="M30 10 L20 2 M80 12 L80 2 M130 10 L140 2" stroke="#ffe066" stroke-width="8" stroke-linecap="round"/>
    <path d="M30 10 L20 2 M80 12 L80 2 M130 10 L140 2" stroke="${OUT}" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg>`,
  'apple-chair-red': () => appleChair('#ff5c5c', '#e04848'),
  'apple-chair-green': () => appleChair('#9bd96a', '#7cc04f'),
  'apple-pillows': () => `<svg viewBox="0 0 70 50">
    <path d="M18 14 C4 10 2 30 10 40 C16 48 24 46 26 44 C28 46 36 48 42 40 C50 30 46 10 30 14 C26 15 22 15 18 14Z" fill="#ff6b6b" stroke="${OUT}" stroke-width="2.4"/>
    <path d="M44 22 C34 20 32 36 38 42 C42 48 48 46 50 44 C52 46 58 48 62 42 C68 34 64 20 54 22 C51 23 47 23 44 22Z" fill="#9bd96a" stroke="${OUT}" stroke-width="2.4"/>
    <path d="M24 14 Q24 6 30 4" stroke="${OUT}" stroke-width="2.4" fill="none"/><path d="M50 22 Q50 16 55 14" stroke="${OUT}" stroke-width="2.4" fill="none"/></svg>`,
  'apple-rug': () => `<svg viewBox="0 0 150 46"><path d="M8 8 H142 C142 30 110 42 75 42 C40 42 8 30 8 8Z" fill="#fff5e1" stroke="#e04848" stroke-width="6"/>
    <path d="M8 8 H142 C142 30 110 42 75 42 C40 42 8 30 8 8Z" fill="none" stroke="${OUT}" stroke-width="2"/>
    <path d="M70 14 q5 -6 10 0 q-5 8 -10 0z M56 20 q4 -5 8 0 q-4 6 -8 0z M86 20 q4 -5 8 0 q-4 6 -8 0z" fill="#6b4a3f"/></svg>`,
  'pear-cabinet': () => `<svg viewBox="0 0 70 110"><path d="M35 8 C24 8 22 26 18 40 C8 56 6 92 20 104 H50 C64 92 62 56 52 40 C48 26 46 8 35 8Z" fill="#c9e86a" stroke="${OUT}" stroke-width="2.8"/>
    <path d="M35 8 Q36 2 40 0" stroke="${OUT}" stroke-width="2.5" fill="none"/><path d="M38 4 C46 -2 54 2 52 6 C47 7 42 6 38 4Z" fill="#7cc46c" stroke="${OUT}" stroke-width="2"/>
    <rect x="20" y="58" width="30" height="20" rx="3" fill="#fff8e1" stroke="${OUT}" stroke-width="2"/><rect x="20" y="80" width="30" height="20" rx="3" fill="#fff8e1" stroke="${OUT}" stroke-width="2"/>
    <circle cx="35" cy="68" r="2" fill="${OUT}"/><circle cx="35" cy="90" r="2" fill="${OUT}"/><circle cx="35" cy="34" r="6" fill="#ffe8a3" stroke="${OUT}" stroke-width="2"/></svg>`,
  'pear-chair': () => `<svg viewBox="0 0 60 90"><rect x="27" y="58" width="6" height="22" fill="#b07a4a" stroke="${OUT}" stroke-width="1.5"/><ellipse cx="30" cy="84" rx="16" ry="4" fill="#b07a4a" stroke="${OUT}" stroke-width="2"/>
    <path d="M30 6 C22 6 20 18 16 26 C6 36 6 56 18 62 H42 C54 56 54 36 44 26 C40 18 38 6 30 6Z" fill="#d7ef7a" stroke="${OUT}" stroke-width="2.6"/>
    <path d="M18 44 Q30 36 42 44 Q42 58 30 58 Q18 58 18 44Z" fill="#fffbe6" stroke="${OUT}" stroke-width="2"/><path d="M30 6 Q31 1 34 0" stroke="${OUT}" stroke-width="2.2" fill="none"/></svg>`,
  'daisy-pot': () => `<svg viewBox="0 0 40 60"><path d="M10 38 H30 L27 58 H13Z" fill="#e08a5a" stroke="${OUT}" stroke-width="2"/><rect x="8" y="34" width="24" height="6" rx="2" fill="#f0a070" stroke="${OUT}" stroke-width="2"/>
    <path d="M20 34 V18 M20 26 Q12 22 10 26 M20 28 Q28 24 30 28" stroke="#6cbf5c" stroke-width="2.5" fill="none"/>
    <g transform="translate(20 14)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="3" ry="6" transform="rotate(${a}) translate(0 -5)" fill="#fff" stroke="${OUT}" stroke-width="1.2"/>`).join('')}<circle r="3.5" fill="#ffd36e" stroke="${OUT}" stroke-width="1.2"/></g></svg>`,
  'cow-plush': () => `<svg viewBox="0 0 100 112">${''}</svg>`,
  'heart-garland': () => `<svg viewBox="0 0 160 40"><path d="M4 6 Q80 34 156 6" stroke="${OUT}" stroke-width="2" fill="none"/>
    ${[[20, 12, '#ff8fab'], [48, 20, '#ffd36e'], [80, 24, '#a8e6cf'], [112, 20, '#b9a3ec'], [140, 12, '#ff8fab']].map(([x, y, c]) =>
      `<path transform="translate(${x} ${y})" d="M0 4 C-6 -2 -10 6 0 12 C10 6 6 -2 0 4Z" fill="${c}" stroke="${OUT}" stroke-width="1.6"/>`).join('')}</svg>`,
  'wall-clock': () => `<svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="21" fill="#ffd36e" stroke="${OUT}" stroke-width="3"/><circle cx="25" cy="25" r="16" fill="#fffaf0" stroke="${OUT}" stroke-width="1.5"/>
    <path d="M25 25 V14 M25 25 L32 29" stroke="${OUT}" stroke-width="2.5" stroke-linecap="round"/><circle cx="25" cy="25" r="2" fill="${OUT}"/></svg>`,
  'cow-portrait': () => `<svg viewBox="0 0 70 80"><rect x="3" y="3" width="64" height="74" rx="6" fill="#d9a066" stroke="${OUT}" stroke-width="3"/><rect x="11" y="11" width="48" height="58" rx="4" fill="#c9e8ff"/></svg>`,
};

function appleChair(c1, c2) {
  return `<svg viewBox="0 0 70 90"><rect x="32" y="60" width="6" height="20" fill="#b07a4a" stroke="${OUT}" stroke-width="1.5"/><ellipse cx="35" cy="84" rx="18" ry="4" fill="#b07a4a" stroke="${OUT}" stroke-width="2"/>
    <path d="M22 14 C4 10 0 40 10 56 C16 66 26 66 35 62 C44 66 54 66 60 56 C70 40 66 10 48 14 C42 16 28 16 22 14Z" fill="${c1}" stroke="${OUT}" stroke-width="2.8"/>
    <path d="M14 40 Q35 30 56 40 Q56 58 35 58 Q14 58 14 40Z" fill="#fff8ec" stroke="${OUT}" stroke-width="2"/>
    <path d="M30 40 q3 -4 6 0 q-3 5 -6 0z M40 40 q3 -4 6 0 q-3 5 -6 0z" fill="${OUT}"/>
    <path d="M35 15 Q36 6 41 3" stroke="${OUT}" stroke-width="2.5" fill="none"/><path d="M40 6 C48 0 56 4 54 8 C49 9 44 8 40 6Z" fill="#7cc46c" stroke="${OUT}" stroke-width="2"/>
    <path d="M18 22 Q22 18 26 20" stroke="${c2}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
}

export function furnitureSVG(id, cows) {
  if (id === 'cow-plush' && cows) {
    return cowSVG({ base: '#fff', spot: '#c9a3e8', snout: '#ffd0dc', acc: '' }, 'happy');
  }
  if (id === 'cow-portrait' && cows) {
    return `<svg viewBox="0 0 70 80"><rect x="3" y="3" width="64" height="74" rx="6" fill="#d9a066" stroke="${OUT}" stroke-width="3"/><rect x="11" y="11" width="48" height="58" rx="4" fill="#c9e8ff"/>
      <g transform="translate(12 14) scale(.46)">${cowSVG(cows[0], 'happy').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
  }
  return (F[id] || F2[id] || F3[id] || SG[id] || BED_ART[id] || PET_BED_ART[id] || PEDESTAL_ART[id] || WIN3_ART[id] || RB_ART[id] || GD_ART[id] || TV_ART[id] || CAFE_ART[id] || SWEET_ART[id] || KP_ART[id] || PLUSH_ART[id] || CLINIC_ART[id] || FROST_ART[id] || COTTAGE_ART[id] || FL_ART[id] || HEART_SET_ART[id] || ROOM_SET_ART[id] || DZ_ART[id] || F.crate)();
}

export const ICONS = {
  flower: `<svg viewBox="0 0 24 24"><path d="M12 13 V22" stroke="#6cbf5c" stroke-width="2.4" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="12" cy="9" rx="3" ry="4.6" transform="rotate(${a} 12 9) translate(0 -4)" fill="#ff8fb1" stroke="#6b4a3f" stroke-width="1.3"/>`).join('')}<circle cx="12" cy="9" r="2.6" fill="#ffd86b" stroke="#6b4a3f" stroke-width="1.2"/></svg>`,
  books: `<svg viewBox="0 0 24 24"><rect x="3" y="16" width="18" height="5" rx="1.5" fill="#9fd8c4" stroke="#6b4a3f" stroke-width="1.6"/><rect x="5" y="11" width="15" height="5" rx="1.5" fill="#ffd86b" stroke="#6b4a3f" stroke-width="1.6"/><rect x="4" y="6" width="14" height="5" rx="1.5" fill="#ff8fb1" stroke="#6b4a3f" stroke-width="1.6" transform="rotate(-6 11 8)"/></svg>`,
  stats: `<svg viewBox="0 0 24 24"><rect x="3" y="12" width="5" height="9" rx="1.5" fill="#ff8fb1" stroke="#6b4a3f" stroke-width="1.8"/><rect x="9.5" y="7" width="5" height="14" rx="1.5" fill="#ffd86b" stroke="#6b4a3f" stroke-width="1.8"/><rect x="16" y="3" width="5" height="18" rx="1.5" fill="#9fd8c4" stroke="#6b4a3f" stroke-width="1.8"/></svg>`,
  coin: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffd36e" stroke="${OUT}" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#e8b04a" stroke-width="1.6"/><path d="M12 8 v8 M10 9.5 h3.2 a1.5 1.5 0 0 1 0 3 h-2.4 a1.5 1.5 0 0 0 0 3 H14" stroke="${OUT}" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 C4 15 1 10 4 6 C6.5 3 10 4 12 7 C14 4 17.5 3 20 6 C23 10 20 15 12 21Z" fill="#ff8fab" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="8" cy="8" rx="2" ry="1.3" fill="#fff" opacity=".7"/></svg>`,
  star: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 l2.8 6 6.5 .7 -4.9 4.4 1.4 6.4 L12 16.8 6.2 20 7.6 13.6 2.7 9.2 9.2 8.5Z" fill="#ffd36e" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  starHalf: `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="hs"><stop offset="50%" stop-color="#ffd36e"/><stop offset="50%" stop-color="#f3e6d6"/></linearGradient></defs><path d="M12 2.5 l2.8 6 6.5 .7 -4.9 4.4 1.4 6.4 L12 16.8 6.2 20 7.6 13.6 2.7 9.2 9.2 8.5Z" fill="url(#hs)" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  console: `<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M7 5 L5 1.5 L9.5 3.5Z M25 5 L27 1.5 L22.5 3.5Z" fill="#fff4d6" stroke="${OUT}" stroke-width="1.3" stroke-linejoin="round"/><rect x="1.5" y="4" width="29" height="17.5" rx="8.5" fill="#bfeadb" stroke="${OUT}" stroke-width="1.8"/><ellipse cx="25" cy="17" rx="2.4" ry="1.6" fill="#f7a8c4" opacity=".8"/><rect x="10" y="7.5" width="12" height="9" rx="2.2" fill="#fff8ec" stroke="${OUT}" stroke-width="1.4"/><path d="M16 14.6 C13.6 13 12.8 11.6 13.6 10.6 C14.4 9.7 15.5 10 16 10.9 C16.5 10 17.6 9.7 18.4 10.6 C19.2 11.6 18.4 13 16 14.6Z" fill="#ff8fb1"/><path d="M5.2 12.5 H8.8 M7 10.7 V14.3" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/><circle cx="25.8" cy="10.6" r="1.4" fill="#ff8fb1" stroke="${OUT}" stroke-width="1"/><circle cx="23.6" cy="13" r="1.4" fill="#ffd36e" stroke="${OUT}" stroke-width="1"/><rect x="13.5" y="18.2" width="2" height="1" rx=".5" fill="${OUT}"/><rect x="16.5" y="18.2" width="2" height="1" rx=".5" fill="${OUT}"/></svg>`,
  gift: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="12" width="12" height="9" rx="1.2" fill="#9fd8c4" stroke="${OUT}" stroke-width="1.5"/><rect x="7.5" y="12" width="2.2" height="9" fill="#ff8fb1"/><rect x="12" y="8" width="9.5" height="13" rx="1.2" fill="#ffc9d9" stroke="${OUT}" stroke-width="1.5"/><rect x="11.5" y="8" width="10.5" height="3.2" rx="1" fill="#ff8fb1" stroke="${OUT}" stroke-width="1.3"/><rect x="15.8" y="8" width="2" height="13" fill="#ffd36e"/><path d="M16.8 8 C14 4 11.5 6 13 7.6 Z M16.8 8 C19.6 4 22 6 20.6 7.6 Z" fill="#ffd36e" stroke="${OUT}" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  starSuper: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 l2.8 6 6.5 .7 -4.9 4.4 1.4 6.4 L12 16.8 6.2 20 7.6 13.6 2.7 9.2 9.2 8.5Z" fill="#ff8fc4" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 9.5 l1 -2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12.5" r="1.6" fill="#fff6b0"/></svg>`,
  starEmpty: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 l2.8 6 6.5 .7 -4.9 4.4 1.4 6.4 L12 16.8 6.2 20 7.6 13.6 2.7 9.2 9.2 8.5Z" fill="#f3e6d6" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  churn: `<svg viewBox="0 0 60 80" aria-hidden="true"><rect x="18" y="2" width="24" height="8" rx="3" fill="#cfd8e3" stroke="${OUT}" stroke-width="2.5"/>
    <path d="M14 14 Q30 6 46 14 L50 70 Q30 80 10 70Z" fill="#e8eef5" stroke="${OUT}" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M12 40 Q30 46 48 40" stroke="${OUT}" stroke-width="2" fill="none"/><path d="M8 20 q-6 8 2 14 M52 20 q6 8 -2 14" stroke="${OUT}" stroke-width="2.5" fill="none"/></svg>`,
  megaphone: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 H7 L16 5 V19 L7 14 H3Z" fill="#ff8fb1" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/><path d="M5 14 L6.5 20 H9 L8 14" fill="#ffc9d9" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/><path d="M18.5 9 Q20.5 12 18.5 15 M20.5 7 Q23.5 12 20.5 17" stroke="${OUT}" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17 Q6 15 6 11 a6 6 0 0 1 12 0 Q18 15 19 17Z" fill="#ffd36e" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="19" r="2" fill="${OUT}"/><rect x="10.5" y="3" width="3" height="3" rx="1" fill="${OUT}"/></svg>`,
  stairs: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20 h5 v-4 h4 v-4 h4 v-4 h5" stroke="${OUT}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5 a3.5 3.5 0 1 0 0.01 0Z" fill="none" stroke="${OUT}" stroke-width="2"/><path d="M12 2 v3 M12 19 v3 M2 12 h3 M19 12 h3 M4.9 4.9 l2.1 2.1 M17 17 l2.1 2.1 M4.9 19.1 l2.1 -2.1 M17 7 l2.1 -2.1" stroke="${OUT}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  paw: `<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15.5" rx="5" ry="4.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.6"/><circle cx="5.6" cy="10" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="9.6" cy="6" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="14.4" cy="6" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/><circle cx="18.4" cy="10" r="2.2" fill="#f7a8c4" stroke="${OUT}" stroke-width="1.4"/></svg>`,
  door: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21 V8 a6 6 0 0 1 12 0 V21Z" fill="#f7a8c4" stroke="${OUT}" stroke-width="2"/><circle cx="15" cy="14" r="1.2" fill="${OUT}"/></svg>`,
};

giftArt(furnitureSVG);

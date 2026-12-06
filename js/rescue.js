// Cosy rescue theme: a little plush ambulance pet, the Cosy clinic furniture set and its art.
// All original art in the game's own outlined, pastel plush style.
const OUT = '#6b4a3f';
const st = (w = 2.2) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="3.2" fill="rgba(107,74,63,.16)"/>`;
const PINK = '#ffb3c7';
const PINK2 = '#ff8fb1';
const BLUE = '#8cc4f2';
// A little heart with a plus in it: the rescue team's badge.
export const heartCross = (x, y, s = 1, c = PINK2) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 4 C-7 -1 -4 -7 0 -3.6 C4 -7 7 -1 0 4Z" fill="${c}" stroke="${OUT}" stroke-width="1.1"/><path d="M0 -2.6 V1.6 M-2.1 -.5 H2.1" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/></g>`;

let uid = 0;
// The plush ambulance. trim: the stripe colour. mood: 'happy' or 'sleepy'.
export function ambulanceSVG(p = {}, { mood = 'happy' } = {}) {
  const id = 'amb' + (++uid);
  const trim = p.trim || PINK;
  const eyes = mood === 'sleepy'
    ? `<path d="M27 58 q4 3 8 0 M45 58 q4 3 8 0" ${st(1.8)} fill="none"/>`
    : `<ellipse cx="31" cy="57" rx="4.2" ry="5" fill="${OUT}"/><ellipse cx="49" cy="57" rx="4.2" ry="5" fill="${OUT}"/><circle cx="32.4" cy="55" r="1.7" fill="#fff"/><circle cx="50.4" cy="55" r="1.7" fill="#fff"/><circle cx="29.8" cy="59" r=".8" fill="#fff"/><circle cx="47.8" cy="59" r=".8" fill="#fff"/>
       <path d="M26.5 52 l-1.6 -1.4 M28.6 51 l-.8 -1.8 M53.5 52 l1.6 -1.4 M51.4 51 l.8 -1.8" ${st(1.1)}/>`;
  return `<svg viewBox="0 0 80 90" aria-hidden="true"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f4eef4"/></linearGradient>
    <linearGradient id="${id}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe0ff"/><stop offset="1" stop-color="#6fa8e6"/></linearGradient></defs>
    ${shadow(40, 85, 30)}
    <g class="amb-body">
    <circle cx="19" cy="77" r="7.5" fill="#fff" ${st()}/><circle cx="19" cy="77" r="3.4" fill="${trim}" ${st(1.2)}/>
    <circle cx="61" cy="77" r="7.5" fill="#fff" ${st()}/><circle cx="61" cy="77" r="3.4" fill="${trim}" ${st(1.2)}/>
    <ellipse cx="9" cy="47" rx="4.2" ry="3.4" fill="#fff" ${st(1.6)}/><ellipse cx="71" cy="47" rx="4.2" ry="3.4" fill="#fff" ${st(1.6)}/>
    <rect x="11" y="30" width="58" height="46" rx="15" fill="url(#${id}g)" ${st()}/>
    <path d="M12 64 H68 V68 Q68 75 60 75 H20 Q12 75 12 68Z" fill="${trim}"/>
    <rect x="11" y="30" width="58" height="46" rx="15" fill="none" ${st()}/>
    <rect x="18" y="35" width="44" height="13" rx="6.5" fill="url(#${id}w)" ${st(1.8)}/>
    <path d="M23 39 Q28 37 33 37" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/>
    <g class="amb-lights"><rect x="24" y="22" width="32" height="9.5" rx="4.5" fill="#fff" ${st(1.8)}/>
      <path class="amb-l" d="M28.5 22 H35 V31.5 H28.5 Q24 31.5 24 27 V26.5 Q24 22 28.5 22Z" fill="#ff7f8f"/>
      <path class="amb-r" d="M45 22 H51.5 Q56 22 56 26.5 V27 Q56 31.5 51.5 31.5 H45Z" fill="${BLUE}"/>
      <rect x="24" y="22" width="32" height="9.5" rx="4.5" fill="none" ${st(1.8)}/>${heartCross(40, 26.6, 0.62)}</g>
    ${eyes}
    <ellipse cx="24" cy="63" rx="4" ry="2.4" fill="#ff9fb5" opacity=".75"/><ellipse cx="56" cy="63" rx="4" ry="2.4" fill="#ff9fb5" opacity=".75"/>
    <path d="M37 62 Q40 65.5 43 62" ${st(1.7)} fill="none"/>
    <rect x="14" y="70" width="52" height="5.5" rx="2.75" fill="#fff" ${st(1.6)}/>
    </g></svg>`;
}

export const AMBULANCES = [
  { id: 'amb-pink', name: 'Pink rescue buddy', trim: PINK },
  { id: 'amb-blue', name: 'Blue rescue buddy', trim: '#a9d1f5' },
  { id: 'amb-mint', name: 'Mint rescue buddy', trim: '#a8e6c4' },
  { id: 'amb-lilac', name: 'Lilac rescue buddy', trim: '#cdb8f2' },
];

// ---------- Cosy clinic furniture set ----------
export const CLINIC = [
  { id: 'clinic-bed', name: 'Cosy infirmary bed', set: 'clinic', kind: 'floor', hearts: 70, w: 30 },
  { id: 'clinic-desk', name: 'Clinic reception desk', set: 'clinic', kind: 'floor', hearts: 60, w: 27 },
  { id: 'clinic-exam', name: 'Exam bed with paper roll', set: 'clinic', kind: 'floor', hearts: 50, w: 26 },
  { id: 'clinic-lab', name: 'Lab table with microscope', set: 'clinic', kind: 'floor', hearts: 55, w: 24 },
  { id: 'clinic-chairs', name: 'Waiting room chairs', set: 'clinic', kind: 'floor', hearts: 35, w: 22 },
  { id: 'clinic-wheelchair', name: 'Pink wheelchair', set: 'clinic', kind: 'floor', hearts: 30, w: 13 },
  { id: 'clinic-skeleton', name: 'Mr Bones the skeleton', set: 'clinic', kind: 'floor', hearts: 35, w: 10 },
  { id: 'clinic-plush', name: 'Ambulance plushie', set: 'clinic', kind: 'floor', hearts: 25, w: 10 },
  { id: 'clinic-xray', name: 'Cow X-ray light box', set: 'clinic', kind: 'wall', hearts: 25, w: 14 },
  { id: 'clinic-sign', name: 'Hospital H sign', set: 'clinic', kind: 'wall', hearts: 15, w: 10 },
];
export const SETS_CLINIC = [{ id: 'clinic', name: 'Cosy clinic set' }];

const leg = (x, y1, y2, w = 2.6) => `<path d="M${x} ${y1} V${y2}" stroke="${OUT}" stroke-width="${w}" stroke-linecap="round"/>`;
export const CLINIC_ART = {
  'clinic-bed': () => `<svg viewBox="0 0 140 110">${shadow(70, 104, 60)}
    <path d="M100 8 V100" ${st(2)}/><path d="M86 6 H136" ${st(2.4)}/><path d="M104 8 Q112 50 104 96 H132 Q126 50 134 8Z" fill="#cfeee0" ${st(1.8)}/><path d="M112 14 Q118 50 112 92 M122 14 Q128 50 122 92" stroke="#a6dcc4" stroke-width="2" fill="none"/>
    <rect x="10" y="34" width="10" height="66" rx="4" fill="#fff" ${st()}/><rect x="10" y="30" width="10" height="8" rx="4" fill="${PINK}" ${st(1.6)}/>
    <rect x="16" y="62" width="86" height="18" rx="7" fill="#fff" ${st()}/>
    <path d="M44 60 H100 Q104 60 104 66 V80 H44Z" fill="${PINK}" ${st(2)}/><path d="M52 66 H96" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>
    <rect x="22" y="50" width="26" height="14" rx="7" fill="#fff" ${st(1.8)}/>${heartCross(35, 57, 0.7)}
    ${leg(24, 80, 98)}${leg(94, 80, 98)}<circle cx="24" cy="99" r="3" fill="#fff" ${st(1.4)}/><circle cx="94" cy="99" r="3" fill="#fff" ${st(1.4)}/></svg>`,
  'clinic-desk': () => `<svg viewBox="0 0 130 90">${shadow(65, 86, 58)}
    <rect x="70" y="14" width="30" height="22" rx="3" fill="#fff" ${st()}/><rect x="74" y="18" width="22" height="13" rx="2" fill="${BLUE}" ${st(1.2)}/><path d="M85 36 V44 M78 44 H92" ${st(2)}/>
    <path d="M30 34 q-4 -10 4 -12 q6 0 6 8" fill="#fff" ${st(1.6)}/><rect x="26" y="30" width="18" height="10" rx="3" fill="${PINK}" ${st(1.6)}/>
    <path d="M10 44 H120 Q126 44 126 50 V84 H4 V50 Q4 44 10 44Z" fill="#fffaf2" ${st()}/>
    <path d="M4 56 H126" stroke="${OUT}" stroke-width="1.8"/><path d="M4 50 H126" stroke="${PINK}" stroke-width="4"/>
    <path d="M4 74 H126" stroke="#f0dcd2" stroke-width="2"/>${heartCross(65, 66, 1.4)}
    <rect x="104" y="36" width="12" height="8" rx="2" fill="#ffe08f" ${st(1.4)}/></svg>`,
  'clinic-exam': () => `<svg viewBox="0 0 130 90">${shadow(65, 86, 56)}
    <path d="M14 46 Q14 30 30 30 H38 V52 H14Z" fill="#a8e6c4" ${st()}/>
    <rect x="12" y="50" width="106" height="14" rx="6" fill="#a8e6c4" ${st()}/>
    <path d="M30 51 H110 V60 H30Z" fill="#fff" opacity=".9"/><path d="M30 51 V60 M110 51 V60" stroke="#e5ddd6" stroke-width="1.2"/>
    <rect x="18" y="64" width="94" height="6" rx="2" fill="#fff" ${st(1.6)}/>
    ${leg(26, 70, 84)}${leg(104, 70, 84)}
    <rect x="96" y="70" width="16" height="12" rx="2" fill="${PINK}" ${st(1.6)}/><circle cx="104" cy="76" r="1.6" fill="${OUT}"/>
    <circle cx="116" cy="50" r="5" fill="#fff" ${st(1.6)}/><path d="M116 45 V36" ${st(1.4)}/></svg>`,
  'clinic-lab': () => `<svg viewBox="0 0 120 100">${shadow(60, 96, 52)}
    <rect x="8" y="58" width="104" height="8" rx="3" fill="#fff" ${st()}/>${leg(16, 66, 94)}${leg(104, 66, 94)}<path d="M16 84 H104" stroke="${OUT}" stroke-width="2"/>
    <rect x="70" y="76" width="14" height="8" rx="2" fill="#ffe08f" ${st(1.4)}/><rect x="86" y="74" width="12" height="10" rx="2" fill="#cdb8f2" ${st(1.4)}/>
    <path d="M24 58 H42 M30 58 V48 L26 30 L34 22 L40 28 L36 44 V58" fill="${PINK}" ${st(1.8)}/><rect x="22" y="18" width="10" height="7" rx="2" transform="rotate(-35 27 21)" fill="#fff" ${st(1.4)}/><circle cx="34" cy="50" r="4" fill="#fff" ${st(1.4)}/>
    <path d="M56 26 V38 L48 54 Q46 58 50 58 H70 Q74 58 72 54 L64 38 V26Z" fill="#fff" fill-opacity=".85" ${st(1.8)}/><path d="M51 50 L49 54 Q48 56 50 56 H70 Q72 56 71 54 L68 47 Q60 51 51 50Z" fill="#ff8fe0"/><path d="M54 24 H66" ${st(2)}/>
    <circle cx="58" cy="44" r="1.4" fill="#fff"/><circle cx="63" cy="40" r="1" fill="#fff"/>
    <rect x="82" y="34" width="6" height="24" rx="3" fill="#9fe0a8" fill-opacity=".9" ${st(1.4)}/><rect x="92" y="38" width="6" height="20" rx="3" fill="${BLUE}" fill-opacity=".9" ${st(1.4)}/><rect x="102" y="42" width="6" height="16" rx="3" fill="#ffd36e" ${st(1.4)}/>
    <path d="M78 58 V52 H112 V58" fill="none" ${st(1.4)}/></svg>`,
  'clinic-chairs': () => `<svg viewBox="0 0 120 80">${shadow(60, 76, 54)}
    ${[8, 44, 80].map((x) => `<path d="M${x + 2} 46 Q${x} 14 ${x + 16} 14 Q${x + 32} 14 ${x + 30} 46Z" fill="#fffaf2" ${st()}/><rect x="${x}" y="44" width="32" height="10" rx="5" fill="${PINK}" ${st()}/>${heartCross(x + 16, 30, 0.7, '#ffd0dc')}`).join('')}
    <rect x="6" y="54" width="108" height="4" rx="2" fill="#fff" ${st(1.4)}/>${leg(14, 58, 74)}${leg(106, 58, 74)}${leg(60, 58, 74)}</svg>`,
  'clinic-wheelchair': () => `<svg viewBox="0 0 70 80">${shadow(35, 76, 28)}
    <circle cx="28" cy="56" r="18" fill="none" stroke="${OUT}" stroke-width="5.4"/><circle cx="28" cy="56" r="18" fill="none" stroke="${PINK}" stroke-width="3"/><circle cx="28" cy="56" r="13" fill="none" stroke="#e8dcd4" stroke-width="1.4"/>
    <path d="M28 40 V72 M12 56 H44 M17 45 L39 67 M39 45 L17 67" stroke="#d8ccc4" stroke-width="1"/><circle cx="28" cy="56" r="3" fill="#fff" ${st(1.4)}/>
    <path d="M18 14 V44 H50 V50" fill="none" ${st(2.6)}/><path d="M18 14 H12" ${st(3)}/>
    <rect x="20" y="16" width="10" height="26" rx="3" fill="${BLUE}" ${st(1.6)}/><rect x="20" y="38" width="30" height="8" rx="3" fill="${BLUE}" ${st(1.6)}/>
    <path d="M50 50 L56 66" ${st(2.4)}/><circle cx="56" cy="69" r="5" fill="#fff" ${st(1.8)}/><path d="M52 66 H62" ${st(2.2)}/></svg>`,
  'clinic-skeleton': () => `<svg viewBox="0 0 50 100">${shadow(25, 96, 18)}
    <path d="M25 30 V86 M12 94 H38 M25 86 L14 94 M25 86 L36 94" ${st(2.4)} fill="none"/>
    <ellipse cx="25" cy="16" rx="11" ry="10" fill="#fffaf0" ${st()}/><ellipse cx="21" cy="16" rx="2.8" ry="3.2" fill="${OUT}"/><ellipse cx="29" cy="16" rx="2.8" ry="3.2" fill="${OUT}"/><circle cx="21.8" cy="15" r="1" fill="#fff"/><circle cx="29.8" cy="15" r="1" fill="#fff"/>
    <path d="M21 22 Q25 25 29 22" ${st(1.4)} fill="none"/><ellipse cx="17" cy="20" rx="2.2" ry="1.4" fill="#ff9fb5" opacity=".8"/><ellipse cx="33" cy="20" rx="2.2" ry="1.4" fill="#ff9fb5" opacity=".8"/>
    <path d="M17 34 Q25 31 33 34 M16 40 Q25 37 34 40 M17 46 Q25 43 33 46" stroke="#fffaf0" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M17 34 Q25 31 33 34 M16 40 Q25 37 34 40 M17 46 Q25 43 33 46" ${st(1.1)} fill="none"/>
    <path d="M14 30 L8 46 L10 58 M36 30 L42 46 L40 58 M19 56 L17 72 L18 84 M31 56 L33 72 L32 84" stroke="#fffaf0" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M14 30 L8 46 L10 58 M36 30 L42 46 L40 58 M19 56 L17 72 L18 84 M31 56 L33 72 L32 84" ${st(1)} fill="none"/>
    <ellipse cx="25" cy="54" rx="8" ry="4" fill="#fffaf0" ${st(1.2)}/>${heartCross(25, 40, 0.5)}</svg>`,
  'clinic-plush': () => ambulanceSVG({ trim: PINK }).replace('viewBox="0 0 80 90"', 'viewBox="0 6 80 84"'),
  'clinic-xray': () => `<svg viewBox="0 0 70 56"><rect x="3" y="3" width="64" height="50" rx="6" fill="#fff" ${st()}/><rect x="8" y="8" width="54" height="40" rx="3" fill="#3f5e8c"/>
    <rect x="8" y="8" width="54" height="40" rx="3" fill="#8fd0ff" opacity=".25"/>
    <g stroke="#e8f6ff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".95"><ellipse cx="25" cy="24" rx="10" ry="9"/><path d="M17 20 l-5 -5 M33 20 l5 -5"/><path d="M35 28 H54 M38 22 V34 M44 22 V34 M50 22 V34 M36 38 L34 46 M52 38 L54 46"/></g>
    <circle cx="21" cy="23" r="2" fill="#e8f6ff"/><circle cx="29" cy="23" r="2" fill="#e8f6ff"/>${heartCross(46, 28, 0.8, '#ff8fb1')}</svg>`,
  'clinic-sign': () => `<svg viewBox="0 0 50 50"><rect x="4" y="4" width="42" height="42" rx="9" fill="#fff" ${st()}/><rect x="9" y="9" width="32" height="32" rx="6" fill="${BLUE}" ${st(1.6)}/><path d="M18 16 V34 M32 16 V34 M18 25 H32" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
};

// Cow accessory: a tiny siren hat.
export const SIREN_HAT = `<g transform="translate(72 15) rotate(14)"><rect x="-12" y="-6" width="24" height="10" rx="5" fill="#fff" stroke="${OUT}" stroke-width="2"/>
  <path class="amb-l" d="M-7.5 -6 H-3 V4 H-7.5 Q-12 4 -12 -1 Q-12 -6 -7.5 -6Z" fill="#ff7f8f"/><path class="amb-r" d="M3 -6 H7.5 Q12 -6 12 -1 Q12 4 7.5 4 H3Z" fill="${BLUE}"/>
  <rect x="-12" y="-6" width="24" height="10" rx="5" fill="none" stroke="${OUT}" stroke-width="2"/>${heartCross(0, -1, 0.55)}</g>`;

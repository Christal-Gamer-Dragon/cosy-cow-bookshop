// The built-in look of each bigger home, drawn behind the furniture: nooks, shelves, windows with views,
// a sleeping platform, a fireplace, stairs, a conservatory and more. Each home is one picture in a box
// (aw x 100) by 100: x in studio widths (0 to 100 is the studio, which stays as it was, so old
// furniture is never hidden), y in % of the room height. The wall is y 0 to 62, the floor 62 to 100.
const O = '#6b4a3f';
const WOOD = '#c08d5f';
const DARK = '#8a5c3d';
const BOOKC = ['#f4a6c0', '#9fd3a5', '#fff1a8', '#a8c8f0', '#e0474c', '#c9b6f2', '#f6c48a', '#8fd0d6', '#ffffff'];

// A little seeded random, so the books look the same every time.
const seeded = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

export function homeArtSVG(id, aw, { prefix = 'r', line = 1 } = {}) {
  const draw = ART[id];
  if (!draw) return '';
  let n = 0;
  const uid = () => `ha-${prefix}-${id}-${++n}`;
  const S = (w = 1.6) => `stroke="${O}" stroke-width="${(w * line).toFixed(2)}" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
  const T = { S, uid, r: seeded(id.length * 977 + 13) };
  return `<svg class="home-art" viewBox="0 0 ${aw * 100} 100" preserveAspectRatio="none" aria-hidden="true">${draw(T)}</svg>`;
}

// ---------- small parts ----------
function books(T, x0, x1, base, hMax) {
  let out = ''; let x = x0;
  while (x < x1 - 1.2) {
    const w = Math.min(1.3 + T.r() * 1.6, x1 - x);
    const h = hMax * (0.6 + T.r() * 0.4);
    if (T.r() < 0.12 && x + h < x1) { // one lying flat now and then
      out += `<rect x="${x.toFixed(2)}" y="${(base - 1.6).toFixed(2)}" width="${(h * 0.9).toFixed(2)}" height="1.6" fill="${BOOKC[Math.floor(T.r() * BOOKC.length)]}" ${T.S(0.8)}/>`;
      x += h * 0.9 + 0.4; continue;
    }
    out += `<rect x="${x.toFixed(2)}" y="${(base - h).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="${BOOKC[Math.floor(T.r() * BOOKC.length)]}" ${T.S(0.8)}/>`;
    x += w + 0.12;
  }
  return out;
}
// A built-in bookcase.
function shelves(T, x, y, w, h, rows, wood = WOOD) {
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wood}" ${T.S()}/><rect x="${x + 1.3}" y="${y + 1.6}" width="${w - 2.6}" height="${h - 2.6}" fill="#6e4a33" opacity=".6"/>`;
  const rh = (h - 2.6) / rows;
  for (let i = 0; i < rows; i++) {
    const base = y + 1.6 + rh * (i + 1);
    out += books(T, x + 1.7, x + w - 1.7, base - 0.7, rh * 0.78);
    out += `<rect x="${x}" y="${(base - 0.7).toFixed(2)}" width="${w}" height="1.5" fill="${wood}" ${T.S(1)}/>`;
  }
  return out;
}
// What you see through a window. Drawn inside a clip of the window's box.
function view(T, kind, x, y, w, h) {
  const id = T.uid();
  let v = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#cfeefe"/><rect x="${x}" y="${y}" width="${w}" height="${h * 0.5}" fill="#bfe6ff"/>`;
  const gy = y + h * 0.62; // the ground line
  const cloud = (cx, cy, s) => `<g fill="#fff"><ellipse cx="${cx}" cy="${cy}" rx="${3.2 * s}" ry="${1.8 * s}"/><ellipse cx="${cx + 2.4 * s}" cy="${cy - 0.8 * s}" rx="${2.2 * s}" ry="${1.6 * s}"/></g>`;
  if (kind === 'rooftops') {
    v += `<circle cx="${x + w * 0.78}" cy="${y + h * 0.2}" r="${Math.min(w, h) * 0.09}" fill="#fff3a0"/>${cloud(x + w * 0.25, y + h * 0.18, 0.9)}`;
    const roofs = [['#f7a8c8', 0], ['#a8c8f0', 0.3], ['#f6c48a', 0.58], ['#9fd3a5', 0.82]];
    for (const [c, f] of roofs) { const rx = x + w * f - 1; const rw = w * 0.3; const ry = y + h * (0.55 + (f * 7 % 1) * 0.12); v += `<rect x="${rx}" y="${ry}" width="${rw}" height="${h}" fill="#fff6e8" ${T.S(1)}/><path d="M${rx - 1} ${ry} L${rx + rw / 2} ${ry - h * 0.16} L${rx + rw + 1} ${ry}Z" fill="${c}" ${T.S(1)}/><rect x="${rx + rw * 0.65}" y="${ry - h * 0.17}" width="${rw * 0.12}" height="${h * 0.1}" fill="#d98b6a" ${T.S(0.8)}/><rect x="${rx + rw * 0.3}" y="${ry + h * 0.08}" width="${rw * 0.2}" height="${h * 0.1}" fill="#fff3a0" ${T.S(0.8)}/>`; }
  } else if (kind === 'street') {
    v += `${cloud(x + w * 0.7, y + h * 0.15, 0.8)}`;
    const cols = ['#ffd0de', '#cfe8c4', '#fff1c4', '#d6e6ff'];
    for (let i = 0; i < 4; i++) { const hx = x + i * w / 4; const hy = y + h * (0.22 + (i % 2) * 0.08); v += `<rect x="${hx}" y="${hy}" width="${w / 4}" height="${h}" fill="${cols[i]}" ${T.S(1)}/><rect x="${hx + w / 16}" y="${hy + h * 0.1}" width="${w / 8}" height="${h * 0.12}" fill="#fff8d8" ${T.S(0.8)}/><rect x="${hx + w / 16}" y="${hy + h * 0.32}" width="${w / 8}" height="${h * 0.12}" fill="#fff8d8" ${T.S(0.8)}/>`; }
    v += `<rect x="${x}" y="${y + h * 0.86}" width="${w}" height="${h * 0.14}" fill="#c9c3cf"/><rect x="${x + w * 0.46}" y="${y + h * 0.45}" width="${w * 0.03}" height="${h * 0.45}" fill="#4a4450"/><circle cx="${x + w * 0.475}" cy="${y + h * 0.43}" r="${w * 0.035}" fill="#ffe17a" ${T.S(0.8)}/>`;
  } else {
    // garden, field and pond: sky, hills and flowers
    v += `<circle cx="${x + w * 0.2}" cy="${y + h * 0.18}" r="${Math.min(w, h) * 0.08}" fill="#fff3a0"/>${cloud(x + w * 0.62, y + h * 0.2, 1)}`;
    v += `<path d="M${x} ${gy} Q${x + w * 0.3} ${gy - h * 0.12} ${x + w * 0.6} ${gy} T${x + w} ${gy - h * 0.04} V${y + h} H${x}Z" fill="#a8dc90"/><rect x="${x}" y="${gy + h * 0.06}" width="${w}" height="${h}" fill="#8fcf6a"/>`;
    if (kind === 'field') {
      v += Array.from({ length: 6 }, (_, i) => `<rect x="${x + i * w / 5}" y="${gy + h * 0.02}" width="${w * 0.02}" height="${h * 0.12}" fill="#fffaf2" ${T.S(0.7)}/>`).join('') + `<rect x="${x}" y="${gy + h * 0.05}" width="${w}" height="${h * 0.02}" fill="#fffaf2"/>`;
      const hx = x + w * 0.6; const hy = gy + h * 0.25; // a hen
      v += `<ellipse cx="${hx}" cy="${hy}" rx="${w * 0.09}" ry="${h * 0.06}" fill="#fff" ${T.S(1)}/><circle cx="${hx + w * 0.08}" cy="${hy - h * 0.06}" r="${w * 0.04}" fill="#fff" ${T.S(1)}/><path d="M${hx + w * 0.07} ${hy - h * 0.11} l${w * 0.02} ${-h * 0.03} l${w * 0.02} ${h * 0.03}Z" fill="#e0474c"/><path d="M${hx + w * 0.12} ${hy - h * 0.06} l${w * 0.04} ${h * 0.01} l${-w * 0.04} ${h * 0.01}Z" fill="#f3c45a"/>`;
    } else if (kind === 'pond') {
      v += `<ellipse cx="${x + w * 0.5}" cy="${gy + h * 0.24}" rx="${w * 0.36}" ry="${h * 0.09}" fill="#8ec6ef" ${T.S(1)}/><path d="M${x + w * 0.44} ${gy + h * 0.22} q${w * 0.04} ${-h * 0.05} ${w * 0.08} 0 q${-w * 0.04} ${h * 0.03} ${-w * 0.08} 0Z" fill="#fff" ${T.S(0.8)}/><path d="M${x + w * 0.5} ${gy + h * 0.2} q0 ${-h * 0.09} ${w * 0.03} ${-h * 0.09}" stroke="#fff" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`;
      v += `<circle cx="${x + w * 0.12}" cy="${gy - h * 0.14}" r="${w * 0.1}" fill="#6fbf6a" ${T.S(1)}/><rect x="${x + w * 0.11}" y="${gy - h * 0.06}" width="${w * 0.02}" height="${h * 0.1}" fill="${DARK}"/>`;
    } else {
      v += `<circle cx="${x + w * 0.8}" cy="${gy - h * 0.16}" r="${w * 0.12}" fill="#6fbf6a" ${T.S(1)}/><rect x="${x + w * 0.79}" y="${gy - h * 0.06}" width="${w * 0.025}" height="${h * 0.12}" fill="${DARK}"/>`;
    }
    for (let i = 0; i < 9; i++) v += `<circle cx="${x + w * (0.06 + i * 0.11)}" cy="${gy + h * (0.16 + (i % 3) * 0.08)}" r="${Math.min(w, h) * 0.022}" fill="${['#ff9fbd', '#fff3a0', '#c9b6f2'][i % 3]}"/>`;
  }
  return `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id})">${v}</g>`;
}
// A window with a frame, crossbars and a view. arch: a round top.
function windowBox(T, x, y, w, h, kind, { arch = false, bars = 2, frame = '#fffaf2', rows = 2 } = {}) {
  const r = arch ? Math.min(w / 2, h * 0.4) : 0;
  const shape = arch ? `M${x} ${y + h} V${y + r} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + r} V${y + h}Z` : `M${x} ${y} H${x + w} V${y + h} H${x}Z`;
  const id = T.uid();
  let out = `<defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs><g clip-path="url(#${id})">${view(T, kind, x, y, w, h)}</g>`;
  for (let i = 1; i < bars; i++) out += `<rect x="${x + (w * i) / bars - 0.5}" y="${y}" width="1" height="${h}" fill="${frame}" ${T.S(0.8)}/>`;
  for (let i = 1; i < rows; i++) out += `<rect x="${x}" y="${y + (h * i) / rows - 0.6}" width="${w}" height="1.2" fill="${frame}" ${T.S(0.8)}/>`;
  out += `<path d="${shape}" fill="none" stroke="${frame}" stroke-width="5" vector-effect="non-scaling-stroke"/><path d="${shape}" fill="none" ${T.S()}/>`;
  return out;
}
const curtain = (T, x, y, w, h, c, side) => {
  const d = side < 0 ? `M${x} ${y} H${x + w} Q${x + w * 0.4} ${y + h * 0.55} ${x + w} ${y + h} H${x}Z` : `M${x + w} ${y} H${x} Q${x + w * 0.6} ${y + h * 0.55} ${x} ${y + h} H${x + w}Z`;
  return `<path d="${d}" fill="${c}" ${T.S(1.2)}/><path d="M${x + w * 0.5} ${y + 1} V${y + h * 0.5}" stroke="rgba(107,74,63,.25)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
};
const pillow = (T, x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.45}" fill="${c}" ${T.S(1.1)}/>`;
const plant = (T, x, y, s = 1, pot = '#e0916a') => `<path d="M${x - 2.4 * s} ${y - 4.5 * s} H${x + 2.4 * s} L${x + 1.8 * s} ${y} H${x - 1.8 * s}Z" fill="${pot}" ${T.S(1)}/>`
  + `<path d="M${x} ${y - 4.5 * s} q${-4 * s} ${-3 * s} ${-3.4 * s} ${-9 * s} q${3 * s} ${3 * s} ${3.4 * s} ${9 * s}Z M${x} ${y - 4.5 * s} q${4 * s} ${-4 * s} ${2.6 * s} ${-10 * s} q${-2.4 * s} ${4 * s} ${-2.6 * s} ${10 * s}Z M${x} ${y - 4.5 * s} q${-0.6 * s} ${-6 * s} ${0.4 * s} ${-12 * s} q${1 * s} ${6 * s} ${-0.4 * s} ${12 * s}Z" fill="#7cc46f" ${T.S(1)}/>`;
const hanging = (T, x, y, len, c = '#ff9fbd') => `<path d="M${x} ${y} V${y + len}" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M${x - 3} ${y + len} H${x + 3} Q${x + 3} ${y + len + 4} ${x} ${y + len + 4} Q${x - 3} ${y + len + 4} ${x - 3} ${y + len}Z" fill="#e0916a" ${T.S(1)}/>`
  + `<path d="M${x - 2.6} ${y + len + 1} q-1.4 4 -0.6 9 M${x + 2.6} ${y + len + 1} q1.4 5 0.4 10 M${x} ${y + len + 3} q0.6 4 -0.4 8" stroke="#5fae5a" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`
  + [[-3.2, 9], [2.8, 10], [-0.2, 11], [-2.8, 5], [3, 6]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + len + dy}" r=".9" fill="${c}"/>`).join('');
const fairy = (T, x1, y1, x2, y2, sag, n) => {
  let out = `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" stroke="${O}" stroke-width=".9" fill="none" vector-effect="non-scaling-stroke"/>`;
  for (let i = 1; i < n; i++) { const t = i / n; const bx = (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * (x1 + x2) / 2 + t * t * x2; const by = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + sag) + t * t * y2; out += `<circle cx="${bx.toFixed(2)}" cy="${(by + 0.9).toFixed(2)}" r=".75" fill="${['#ffd36e', '#ff9fbd', '#9fe0c0', '#a8c8ff'][i % 4]}"/>`; }
  return out;
};
const glow = (T, x, y, rx, ry) => { const id = T.uid(); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff3b0" stop-opacity=".75"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`; };
const pendant = (T, x, len, c = '#ffd6e5') => `${glow(T, x, len + 5, 9, 8)}<path d="M${x} 0 V${len}" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M${x - 3} ${len + 4} Q${x - 3} ${len} ${x} ${len} Q${x + 3} ${len} ${x + 3} ${len + 4}Z" fill="${c}" ${T.S(1.2)}/><ellipse cx="${x}" cy="${len + 4.6}" rx="1.2" ry=".9" fill="#fff6a8"/>`;
const chandelier = (T, x, len, s = 1) => {
  let out = `${glow(T, x, len + 6 * s, 16 * s, 12 * s)}<path d="M${x} 0 V${len}" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  out += `<path d="M${x - 9 * s} ${len + 4 * s} Q${x} ${len + 10 * s} ${x + 9 * s} ${len + 4 * s}" fill="none" stroke="#e8b84a" stroke-width="2.4" vector-effect="non-scaling-stroke"/><path d="M${x - 5 * s} ${len + 2 * s} Q${x} ${len + 6 * s} ${x + 5 * s} ${len + 2 * s}" fill="none" stroke="#e8b84a" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  for (const dx of [-9, -5, 0, 5, 9]) { const cy = len + (dx === 0 ? 6 : Math.abs(dx) === 9 ? 2 : 0.5) * s; out += `<rect x="${x + dx * s - 0.5}" y="${cy}" width="1" height="${2.2 * s}" fill="#fffdf9" ${T.S(0.8)}/><ellipse cx="${x + dx * s}" cy="${cy - 0.7}" rx=".6" ry="1" fill="#ffd36e"/>`; }
  for (const dx of [-7, -2.5, 2.5, 7]) out += `<path d="M${x + dx * s} ${len + 7 * s} l.6 1.4 -.6 1.4 -.6 -1.4Z" fill="#cfeefe" ${T.S(0.6)}/>`;
  return out;
};
const frame = (T, x, y, w, h, inner) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="#e8b84a" ${T.S(1.2)}/><rect x="${x + 1.2}" y="${y + 1.2}" width="${w - 2.4}" height="${h - 2.4}" fill="#fff8e6" ${T.S(0.8)}/>${inner || ''}`;
// A tiny cow face for portraits.
const cowFace = (T, cx, cy, s, spot = '#f4a6c0') => `<ellipse cx="${cx}" cy="${cy}" rx="${3 * s}" ry="${3.4 * s}" fill="#fff" ${T.S(0.9)}/><ellipse cx="${cx - 1.2 * s}" cy="${cy - 1.4 * s}" rx="${1 * s}" ry="${0.9 * s}" fill="${spot}"/><ellipse cx="${cx}" cy="${cy + 1.6 * s}" rx="${2 * s}" ry="${1.3 * s}" fill="#ffd0dc" ${T.S(0.7)}/><circle cx="${cx - 1 * s}" cy="${cy - 0.2 * s}" r="${0.35 * s}" fill="${O}"/><circle cx="${cx + 1 * s}" cy="${cy - 0.2 * s}" r="${0.35 * s}" fill="${O}"/><path d="M${cx - 3 * s} ${cy - 2.4 * s} l${-1.6 * s} ${-1.2 * s} M${cx + 3 * s} ${cy - 2.4 * s} l${1.6 * s} ${-1.2 * s}" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
const skirting = (T, x, w) => `<rect x="${x}" y="59.6" width="${w}" height="2.4" fill="#fffaf2" ${T.S(1)}/>`;
// A doorway between rooms: round-topped.
const archway = (T, x, y = 10, w = 12, fill = 'rgba(107,74,63,.10)') => `<path d="M${x - w / 2} 62 V${y + w * 0.5} Q${x - w / 2} ${y} ${x} ${y} Q${x + w / 2} ${y} ${x + w / 2} ${y + w * 0.5} V62Z" fill="${fill}"/><path d="M${x - w / 2 - 1.5} 62 V${y + w * 0.5} Q${x - w / 2 - 1.5} ${y - 2} ${x} ${y - 2} Q${x + w / 2 + 1.5} ${y - 2} ${x + w / 2 + 1.5} ${y + w * 0.5} V62 H${x + w / 2} V${y + w * 0.5} Q${x + w / 2} ${y} ${x} ${y} Q${x - w / 2} ${y} ${x - w / 2} ${y + w * 0.5} V62Z" fill="#fffaf2" ${T.S()}/>`;
// Stairs going up to the right from the floor, n steps, ending at (x2, yTop).
function stairs(T, x1, x2, yTop, n, { tread = '#d9b48a', runner = null, rail = DARK, grand = false } = {}) {
  const run = (x2 - x1) / n; const rise = (62 - yTop) / n;
  let out = `<path d="M${x1} 62 ${Array.from({ length: n }, (_, i) => `V${62 - rise * (i + 1)} H${x1 + run * (i + 1)}`).join(' ')} V62Z" fill="${tread}" ${T.S()}/>`;
  for (let i = 0; i < n; i++) out += `<path d="M${x1 + run * i} ${62 - rise * (i + 1)} H${x1 + run * (i + 1)}" stroke="#fffaf2" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  if (runner) out += `<path d="M${x1 + run * 0.2} 62 ${Array.from({ length: n }, (_, i) => `V${62 - rise * (i + 1) + 0.6} H${x1 + run * (i + 1) - run * 0.1}`).join(' ')}" stroke="${runner}" stroke-width="5" fill="none" vector-effect="non-scaling-stroke" opacity=".85"/>`;
  for (let i = 0; i < n; i++) { const bx = x1 + run * (i + 0.5); const by = 62 - rise * (i + 1); out += `<path d="M${bx} ${by} V${by - 12}" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }
  out += `<path d="M${x1} ${62 - 12 - rise * 0.5} L${x2} ${yTop - 12}" stroke="${rail}" stroke-width="3" vector-effect="non-scaling-stroke"/><rect x="${x1 - 1}" y="${62 - 15}" width="2" height="15" fill="${rail}" ${T.S(1)}/><circle cx="${x1}" cy="${62 - 15.6}" r="1.4" fill="${grand ? '#e8b84a' : rail}" ${T.S(1)}/>`;
  return out;
}
function fireplaceFire(T, cx, y, s) {
  return `<path d="M${cx - 5 * s} ${y} Q${cx - 6 * s} ${y - 6 * s} ${cx - 2 * s} ${y - 9 * s} Q${cx - 2 * s} ${y - 5 * s} ${cx} ${y - 6 * s} Q${cx - 1 * s} ${y - 11 * s} ${cx + 3 * s} ${y - 13 * s} Q${cx + 6 * s} ${y - 6 * s} ${cx + 5 * s} ${y}Z" fill="#ffb03a"/><path d="M${cx - 2 * s} ${y} Q${cx - 2 * s} ${y - 4 * s} ${cx + 0.5 * s} ${y - 6 * s} Q${cx + 3 * s} ${y - 3 * s} ${cx + 2 * s} ${y}Z" fill="#fff07a"/><rect x="${cx - 6 * s}" y="${y - 1.4}" width="${12 * s}" height="2.2" rx="1" fill="${DARK}" ${T.S(0.9)}/><rect x="${cx - 4 * s}" y="${y - 0.4}" width="${9 * s}" height="2" rx="1" fill="#a8743f" ${T.S(0.9)}/>`;
}

// ---------- the homes ----------
const ART = {
  // Cosy flat: a sloping-ceiling reading nook with a built-in bookcase and a window seat over the rooftops.
  flat(T) {
    let o = archway(T, 100, 12, 11);
    o += `<path d="M106 0 H150 V22Z" fill="rgba(107,74,63,.10)"/><path d="M104 -1 L151 23" stroke="${WOOD}" stroke-width="7" vector-effect="non-scaling-stroke"/><path d="M104 -1 L151 23" ${T.S(1)} fill="none" stroke-dasharray="0"/>`;
    o += `<path d="M131 2 H140 L145.5 9.6 H136.5Z" fill="#cfeefe" stroke="#fffaf2" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M131 2 H140 L145.5 9.6 H136.5Z" fill="none" ${T.S(1.2)}/><path d="M135.5 2 L141 9.6" ${T.S(0.8)}/><path d="M133.5 7 q2 -2 4 -1" stroke="#fff" stroke-width="1.6" fill="none" vector-effect="non-scaling-stroke"/>`;
    o += fairy(T, 107, 3, 148, 24, 3, 12);
    o += shelves(T, 107, 16, 17, 46, 4) + plant(T, 112, 16, 0.7, '#9fd3a5') + `<path d="M119 16 v-3 q1.5 -3 3 0 v3Z" fill="#fff" ${T.S(0.8)}/><circle cx="120.5" cy="11.6" r="1.6" fill="#fff" ${T.S(0.8)}/><path d="M119.4 10.4 l.3 -1.2 .8 .9 M121.6 10.4 l-.3 -1.2 -.8 .9" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    o += `<rect x="126" y="24" width="23" height="38" fill="rgba(107,74,63,.08)"/>`;
    o += windowBox(T, 128.5, 27, 18, 18, 'rooftops', { arch: true, bars: 2, rows: 2 });
    o += `<path d="M126 25 H149" stroke="${DARK}" stroke-width="2.4" vector-effect="non-scaling-stroke"/>` + curtain(T, 126, 25, 5, 22, '#ffb3cf', -1) + curtain(T, 144, 25, 5, 22, '#ffb3cf', 1);
    o += `<rect x="126" y="49" width="23" height="13" fill="${WOOD}" ${T.S()}/><rect x="128" y="53" width="9" height="7" rx="1" fill="#d9a877" ${T.S(1)}/><rect x="138" y="53" width="9" height="7" rx="1" fill="#d9a877" ${T.S(1)}/><circle cx="132.5" cy="56.5" r=".7" fill="${O}"/><circle cx="142.5" cy="56.5" r=".7" fill="${O}"/>`;
    o += `<rect x="125.5" y="46" width="24" height="4" rx="2" fill="#bfe8c8" ${T.S(1.2)}/>` + pillow(T, 128, 41, 6, 5.5, '#fff1a8') + pillow(T, 141, 41.5, 6, 5, '#ffd0de') + `<path d="M131 43 l1 1 1 -1" stroke="#f4a6c0" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>`;
    o += hanging(T, 100, 0, 3, '#fff3a0');
    o += skirting(T, 105.5, 44.5);
    return o;
  },

  // Garden loft: an attic with a sleeping platform up a ladder, a den underneath and glass doors to the garden.
  loft(T) {
    let o = `<rect x="98.6" y="0" width="2.8" height="62" fill="${WOOD}" ${T.S()}/><path d="M101.4 12 L110 0" stroke="${WOOD}" stroke-width="5" vector-effect="non-scaling-stroke"/>`;
    o += `<path d="M101.4 0 H118 L101.4 16Z" fill="rgba(107,74,63,.12)"/><path d="M200 0 H182 L200 18Z" fill="rgba(107,74,63,.12)"/>`;
    o += `<path d="M101.4 16 L118 0 M200 18 L182 0" stroke="${WOOD}" stroke-width="6" vector-effect="non-scaling-stroke"/>`;
    o += `<rect x="101.4" y="4" width="98.6" height="3" fill="${WOOD}" ${T.S(1.2)}/>`;
    o += windowBox(T, 186, 8, 7, 5, 'garden', { bars: 1, rows: 1 });
    // The sleeping platform, its quilt, the railing and the ladder.
    o += `<rect x="104" y="31" width="2" height="31" fill="${WOOD}" ${T.S(1)}/><rect x="141" y="31" width="2" height="31" fill="${WOOD}" ${T.S(1)}/>`;
    o += `<rect x="110" y="14" width="26" height="15" rx="1.5" fill="#fff" ${T.S(1.2)}/><rect x="109" y="10" width="2.2" height="19" rx="1" fill="${WOOD}" ${T.S(1)}/>`;
    for (let i = 0; i < 6; i++) o += `<rect x="${116 + i * 3.3}" y="15.4" width="3.3" height="5" fill="${['#ffd0de', '#bfe8c8', '#fff1a8', '#c9e3ff', '#f6c48a', '#e5d7ff'][i]}" ${T.S(0.6)}/>`;
    o += pillow(T, 111.4, 12, 5.4, 4, '#fffaf2') + `<ellipse cx="131" cy="14" rx="3" ry="1.8" fill="#f6c48a" ${T.S(0.9)}/><circle cx="133.4" cy="12.8" r="1.4" fill="#f6c48a" ${T.S(0.9)}/><path d="M132.6 11.6 l.3 -1.2 .7 .9 M134.2 11.6 l.2 -1.2 .6 1" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/><rect x="138" y="22" width="3" height="6.5" fill="#fffaf2" ${T.S(0.8)}/><path d="M137 22 Q139.5 17 142 22Z" fill="#c9b6f2" ${T.S(0.8)}/>${glow(T, 139.5, 22, 5, 4)}`;
    o += `<rect x="102" y="28.5" width="44" height="3" fill="${DARK}" ${T.S(1.2)}/>`;
    for (let x = 103; x <= 145; x += 2.8) o += `<rect x="${x}" y="21" width=".9" height="7.5" fill="#fffaf2" ${T.S(0.7)}/>`;
    o += `<rect x="102" y="20" width="44" height="1.4" fill="#fffaf2" ${T.S(1)}/>` + fairy(T, 102, 21, 146, 21, 4, 12);
    o += `<rect x="147" y="28" width="1" height="34" fill="${DARK}" ${T.S(0.9)}/><rect x="152" y="28" width="1" height="34" fill="${DARK}" ${T.S(0.9)}/>`;
    for (let y = 33; y < 62; y += 5) o += `<rect x="147" y="${y}" width="6" height="1" fill="${WOOD}" ${T.S(0.8)}/>`;
    // The den under the platform: cubby shelves with baskets.
    o += `<rect x="108" y="48" width="31" height="14" fill="${WOOD}" ${T.S()}/>`;
    for (let i = 0; i < 4; i++) { const cx = 109 + i * 7.4; o += `<rect x="${cx}" y="50" width="6.4" height="10.6" fill="#6e4a33" opacity=".55"/>`; o += i % 2 ? books(T, cx + 0.5, cx + 6, 60.4, 8) : `<path d="M${cx + 0.6} 55 H${cx + 5.8} L${cx + 5.2} 60.6 H${cx + 1.2}Z" fill="${i ? '#f6c48a' : '#e9b7c9'}" ${T.S(0.9)}/><path d="M${cx + 0.8} 57 H${cx + 5.6}" stroke="rgba(107,74,63,.35)" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }
    o += plant(T, 112, 48, 0.6) + `<ellipse cx="128" cy="46.6" rx="3" ry="1.6" fill="#fff" ${T.S(0.9)}/><circle cx="130.6" cy="45.4" r="1.3" fill="#fff" ${T.S(0.9)}/>`;
    // Glass doors onto the garden.
    o += `<path d="M155.6 62 V22 Q155.6 9 177 9 Q198.4 9 198.4 22 V62Z" fill="#fffaf2" ${T.S()}/>`;
    o += windowBox(T, 158, 12, 38, 50, 'garden', { arch: true, bars: 4, rows: 4 }) + `<rect x="176.4" y="12" width="1.2" height="50" fill="#fffaf2" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    o += `<circle cx="176" cy="38" r=".9" fill="#e8b84a" ${T.S(0.6)}/><circle cx="178.2" cy="38" r=".9" fill="#e8b84a" ${T.S(0.6)}/>`;
    o += hanging(T, 166, 7, 4) + hanging(T, 189, 7, 6, '#c9b6f2') + plant(T, 153.5, 62, 1.2) + plant(T, 199.5, 62, 0.9, '#9fd3a5');
    o += skirting(T, 106, 41) + skirting(T, 153, 3);
    return o;
  },

  // Townhouse: a library wall with a rolling ladder, a bay window seat, a raised dining nook and stairs up.
  townhouse(T) {
    let o = `<rect x="100" y="0" width="150" height="2.6" fill="#fffaf2" ${T.S(1)}/><rect x="100" y="9" width="150" height="1" fill="#fffaf2" ${T.S(0.8)}/>`;
    o += `<rect x="100" y="44" width="150" height="18" fill="rgba(255,255,255,.4)"/><path d="M100 44 H250" ${T.S(1.4)}/>`;
    for (const [x, w] of [[146, 26], [176, 42]]) for (let i = 0; i < Math.floor(w / 7); i++) o += `<rect x="${x + 1 + i * 7}" y="47" width="5.6" height="10" rx=".6" fill="none" stroke="rgba(107,74,63,.3)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
    // A doorway with a little pediment.
    o += `<rect x="94" y="12" width="12" height="50" fill="rgba(107,74,63,.12)"/><path d="M92.5 62 V12 H107.5 V62 H106 V13.6 H94 V62Z" fill="#fffaf2" ${T.S()}/><path d="M91.5 12 L100 6 L108.5 12Z" fill="#fffaf2" ${T.S()}/>`;
    // The library wall and its rolling ladder.
    o += shelves(T, 109, 3, 32, 59, 6, DARK);
    o += `<rect x="109" y="5" width="32" height="1" fill="#e8b84a" ${T.S(0.8)}/><path d="M128 6 L134.5 62 M131.5 6 L138 62" stroke="${WOOD}" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`;
    for (let i = 1; i < 9; i++) { const t = i / 9; o += `<path d="M${128 + 6.5 * t} ${6 + 56 * t} H${131.5 + 6.5 * t}" stroke="${WOOD}" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }
    // The bay window seat over the street.
    o += `<rect x="144" y="12" width="28" height="35" fill="rgba(107,74,63,.1)"/>`;
    o += windowBox(T, 145, 14, 5, 30, 'street', { bars: 1, rows: 2 }) + windowBox(T, 150.5, 13, 15, 31, 'street', { bars: 2, rows: 2 }) + windowBox(T, 166, 14, 5, 30, 'street', { bars: 1, rows: 2 });
    o += `<path d="M150.5 14 L150.5 44 M165.5 14 V44" ${T.S(1)}/><path d="M143 11 H173" stroke="${DARK}" stroke-width="2.4" vector-effect="non-scaling-stroke"/>` + curtain(T, 143, 11, 4, 30, '#c9b6f2', -1) + curtain(T, 169, 11, 4, 30, '#c9b6f2', 1);
    o += `<rect x="143.5" y="46" width="29" height="4" rx="2" fill="#ffd0de" ${T.S(1.2)}/><rect x="144" y="50" width="28" height="12" fill="#fffaf2" ${T.S()}/>` + pillow(T, 146, 41, 6, 5.5, '#bfe8c8') + pillow(T, 164, 41.5, 6, 5, '#fff1a8');
    // The raised dining nook: two steps up, a painting and three lamps.
    o += `<rect x="176" y="57" width="44" height="5" fill="${WOOD}" ${T.S()}/><rect x="176" y="59.5" width="44" height="2.5" fill="#d9a877" ${T.S(1)}/>`;
    o += `<path d="M176 57 V44 M220 57 V44" ${T.S(1)}/>`;
    o += frame(T, 186, 14, 24, 19, cowFace(T, 198, 24, 1.5, '#a8c8f0') + `<path d="M188 31 Q198 26 208 31" stroke="#9fd3a5" stroke-width="2" fill="none" vector-effect="non-scaling-stroke"/>`);
    o += pendant(T, 189, 7, '#fff1a8') + pendant(T, 198, 9, '#ffd0de') + pendant(T, 207, 7, '#bfe8c8');
    o += `<path d="M180 36 v-4 h3 v4Z M213 36 v-4 h3 v4Z" fill="#e8b84a" ${T.S(0.9)}/>${glow(T, 181.5, 31, 4, 4)}${glow(T, 214.5, 31, 4, 4)}`;
    // The stairs up, with a cupboard underneath and a round window on the landing.
    o += stairs(T, 222, 250, 18, 9, { runner: '#c9b6f2' });
    o += `<rect x="231" y="50" width="7" height="12" rx="3.4" fill="${WOOD}" ${T.S(1)}/><circle cx="236.4" cy="56.5" r=".6" fill="#e8b84a"/><path d="M233 53 h3" stroke="rgba(107,74,63,.4)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    o += windowBox(T, 235, 3.4, 9, 10, 'rooftops', { arch: true, bars: 2, rows: 2 });
    o += plant(T, 248, 18, 0.7);
    o += skirting(T, 109, 0.1);
    return o;
  },

  // Country cottage: a farmhouse kitchen, a stable door, a big inglenook fireplace and a glass conservatory.
  cottage(T) {
    let o = `<rect x="100" y="0" width="200" height="5" fill="${WOOD}" ${T.S(1.2)}/>`;
    for (const x of [100, 180, 240]) o += `<rect x="${x - 1.6}" y="0" width="3.2" height="62" fill="${WOOD}" ${T.S()}/><path d="M${x + 1.6} 12 L${x + 9} 5 M${x - 1.6} 12 L${x - 9} 5" stroke="${WOOD}" stroke-width="4" vector-effect="non-scaling-stroke"/>`;
    o += `<rect x="102" y="8" width="138" height="2.6" fill="${DARK}" ${T.S(1)}/>`;
    // Flagstones in the kitchen.
    { const fid = T.uid(); o += `<defs><clipPath id="${fid}"><rect x="101.6" y="62" width="76.8" height="38"/></clipPath></defs><g clip-path="url(#${fid})"><rect x="101.6" y="62" width="76.8" height="38" fill="#d6cfc6"/>`; }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) o += `<rect x="${102 + c * 9.5 + (r % 2) * 4.7 - 4.7}" y="${62 + r * 9.5}" width="9" height="9" rx="1.6" fill="${['#e4ddd3', '#d9d1c6', '#ebe5dc'][(r + c) % 3]}" stroke="rgba(107,74,63,.35)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    o += '</g>';
    // The range in a brick chimney breast, with copper pans.
    o += `<rect x="104" y="11" width="27" height="51" fill="#d98b6a" ${T.S()}/>`;
    for (let r = 0; r < 17; r++) for (let c = 0; c < 5; c++) o += `<rect x="${104.4 + c * 5.4 + (r % 2) * 2.7 - (r % 2 ? 2.7 : 0)}" y="${11.4 + r * 3}" width="5" height="2.6" fill="${(r + c) % 3 ? '#e09a78' : '#cf7d5c'}" opacity=".9"/>`;
    o += `<rect x="107" y="38" width="21" height="24" rx="1" fill="#fff6e0" ${T.S()}/><rect x="106" y="36" width="23" height="3" rx="1" fill="#4a4450" ${T.S(1)}/><rect x="109" y="43" width="7.6" height="8" rx="1" fill="#f6ead0" ${T.S(1)}/><rect x="118.4" y="43" width="7.6" height="8" rx="1" fill="#f6ead0" ${T.S(1)}/><rect x="109" y="53" width="17" height="6" rx="1" fill="#f6ead0" ${T.S(1)}/><path d="M110 42 H115.6 M119.4 42 H125" stroke="#e8b84a" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
    o += `<rect x="105" y="20" width="25" height="1.2" fill="#4a4450"/>`;
    for (const [x, r] of [[109, 2.6], [116, 3.2], [124, 2.4]]) o += `<path d="M${x} 21 V24" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/><circle cx="${x}" cy="${24 + r}" r="${r}" fill="#e39a5a" ${T.S(1)}/><circle cx="${x}" cy="${24 + r}" r="${r * 0.55}" fill="#f2b97a"/>`;
    o += `<path d="M110 36 V31 Q110 29 112 29 H114 V36Z" fill="#fffaf2" ${T.S(0.9)}/><path d="M121 36 v-3 h4 v3Z" fill="#9fd3a5" ${T.S(0.9)}/>`;
    // The dresser with plates and jugs.
    o += `<rect x="134" y="14" width="25" height="30" fill="#a8d8c0" ${T.S()}/><rect x="133" y="12" width="27" height="3" fill="#8cc4aa" ${T.S(1)}/>`;
    for (let r = 0; r < 3; r++) { const y = 23 + r * 9; o += `<rect x="134" y="${y}" width="25" height="1.4" fill="#8cc4aa" ${T.S(0.9)}/>`; for (let c = 0; c < 4; c++) o += r === 2 && c % 2 ? `<path d="M${136.6 + c * 6} ${y} v-4 h3.4 v4Z M${140} ${y - 3} q1.6 0 1.2 1.6" fill="#fff" ${T.S(0.8)}/>` : `<circle cx="${137.5 + c * 6}" cy="${y - 3.4}" r="2.8" fill="#fff" ${T.S(0.9)}/><circle cx="${137.5 + c * 6}" cy="${y - 3.4}" r="1.6" fill="none" stroke="#7fb0e8" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }
    o += `<rect x="132.5" y="44" width="28" height="2.4" fill="#d9a877" ${T.S(1)}/><rect x="134" y="46.4" width="25" height="15.6" fill="#a8d8c0" ${T.S()}/><rect x="135.6" y="48" width="10.2" height="12.4" rx=".8" fill="#bfe4d2" ${T.S(0.9)}/><rect x="147.2" y="48" width="10.2" height="12.4" rx=".8" fill="#bfe4d2" ${T.S(0.9)}/>`;
    o += `<path d="M137 44 v-3.6 q0 -1.4 1.4 -1.4 h2 q1.4 0 1.4 1.4 v3.6Z" fill="#f6c48a" ${T.S(0.9)}/><ellipse cx="153" cy="42.4" rx="4" ry="1.8" fill="#e0a868" ${T.S(0.9)}/>`;
    o += [146, 152].map((x) => `<path d="M${x} 10.6 V14" stroke="${O}" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M${x - 1.6} 14 L${x} 19 L${x + 1.6} 14Z" fill="#7cc46f" ${T.S(0.8)}/>`).join('');
    // The stable door, top half open onto the field.
    o += `<rect x="162" y="14" width="16" height="48" fill="rgba(107,74,63,.15)"/>`;
    o += windowBox(T, 163, 15, 14, 21, 'field', { bars: 1, rows: 1, frame: '#fffaf2' });
    o += `<rect x="163" y="37" width="14" height="25" fill="#d98b6a" ${T.S()}/>${[166.5, 170, 173.5].map((x) => `<path d="M${x} 37 V62" stroke="rgba(107,74,63,.35)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}<path d="M163 40 L177 59" stroke="#c76f50" stroke-width="2.6" vector-effect="non-scaling-stroke"/><rect x="161.6" y="35.4" width="16.8" height="2" fill="${DARK}" ${T.S(1)}/><circle cx="175" cy="48" r=".8" fill="#4a4450"/>`;
    // The inglenook fireplace.
    o += `<rect x="185" y="11" width="50" height="51" rx="1.6" fill="#d9cfc4" ${T.S()}/>`;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 6; c++) { const sx = 186 + c * 8.2 + ((r * 3 + c) % 3); const sy = 12 + r * 6.2; if (sx > 191 && sx < 227 && sy > 26) continue; o += `<rect x="${sx}" y="${sy}" width="${6 + ((r + c) % 2)}" height="5" rx="1.6" fill="${(r + c) % 2 ? '#c7bbb0' : '#d2c7bc'}" stroke="rgba(107,74,63,.45)" stroke-width="1" vector-effect="non-scaling-stroke"/>`; }
    o += `<path d="M192 62 V33 H228 V62Z" fill="#4a3a36" ${T.S()}/><rect x="188" y="27" width="44" height="6" rx="1" fill="${DARK}" ${T.S()}/>`;
    o += fireplaceFire(T, 210, 60.5, 1.3) + `<path d="M210 33 V40" stroke="#4a4450" stroke-width="1.2" vector-effect="non-scaling-stroke"/><path d="M206.4 44 Q206.4 40 210 40 Q213.6 40 213.6 44Z" fill="#4a4450" ${T.S(1)}/><path d="M213.6 42 q2 -1 2.4 -3" stroke="#4a4450" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"/>`;
    o += `<g>${[0, 1, 2].map((r) => [0, 1, 2 - r].slice(0, 3 - r).map((c) => `<circle cx="${195 + c * 2.6 + r * 1.3}" cy="${60 - r * 2.4}" r="1.3" fill="#d9a877" ${T.S(0.8)}/>`).join('')).join('')}</g><rect x="222" y="52" width="5" height="10" fill="#b6aba0" ${T.S(1)}/>`;
    o += `<path d="M207.6 22 A2.4 2.4 0 1 1 212.4 22" stroke="#9aa0a8" stroke-width="2.4" fill="none" vector-effect="non-scaling-stroke"/>` + `<path d="M191 27 Q200 31 210 27 Q220 31 229 27" stroke="#7cc46f" stroke-width="1.6" fill="none" vector-effect="non-scaling-stroke"/>` + [194, 202, 218, 226].map((x, i) => `<circle cx="${x}" cy="28.6" r=".9" fill="${['#ff9fbd', '#fff3a0', '#c9b6f2', '#ffb03a'][i]}"/>`).join('') + `<rect x="190" y="24" width="1.6" height="3" fill="#fffaf2" ${T.S(0.6)}/><rect x="228.4" y="24" width="1.6" height="3" fill="#fffaf2" ${T.S(0.6)}/>${glow(T, 210, 50, 22, 12)}`;
    // The conservatory: glass walls and roof onto the garden, on a brick plinth, with terracotta tiles.
    o += `<rect x="241.6" y="62" width="58.4" height="38" fill="#cf7d55"/>`;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) o += `<rect x="${242 + c * 7.4}" y="${62.4 + r * 7.6}" width="6.8" height="7" rx=".8" fill="${(r + c) % 2 ? '#e0916a' : '#d8875f'}"/>`;
    o += windowBox(T, 241.6, 12, 58.4, 42, 'garden', { bars: 6, rows: 2, frame: '#fffaf2' });
    o += `<path d="M241.6 12 L300 0" stroke="#fffaf2" stroke-width="5" vector-effect="non-scaling-stroke"/><path d="M241.6 0 H300 L241.6 12Z" fill="#dff3fb" ${T.S(1)}/>${[251, 261, 271, 281, 291].map((x) => `<path d="M${x} 0 L${x - 0.4} ${12 - (x - 241.6) / 58.4 * 12 + 0.1}" stroke="#fffaf2" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}`;
    o += `<rect x="241.6" y="54" width="58.4" height="8" fill="#d98b6a" ${T.S()}/>` + [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M241.6 ${55.6 + i * 1.1 > 62 ? 62 : 56 + (i % 2) * 2.6} H300" stroke="rgba(107,74,63,.25)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).slice(0, 2).join('');
    o += plant(T, 248, 54, 0.8) + plant(T, 262, 54, 0.6, '#9fd3a5') + plant(T, 280, 54, 0.8, '#f6c48a') + plant(T, 294, 54, 0.6);
    o += hanging(T, 256, 3, 5) + hanging(T, 285, 0.6, 5, '#c9b6f2');
    return o;
  },

  // Farmhouse manor: a grand hall with a sweeping staircase up to a gallery, a two-storey library and an orangery.
  manor(T) {
    let o = '';
    // The gallery that runs along the top of the hall and the library.
    o += `<rect x="104" y="0" width="196" height="22" fill="rgba(107,74,63,.06)"/>`;
    o += frame(T, 108, 3, 9, 11, cowFace(T, 112.5, 9, 0.9, '#c9b6f2')) + frame(T, 121, 4, 8, 9, cowFace(T, 125, 9, 0.8, '#f4a6c0')) + frame(T, 133, 3, 9, 11, cowFace(T, 137.5, 9, 0.9, '#9fd3a5'));
    o += shelves(T, 204, 1, 92, 13, 1, DARK);
    o += `<rect x="104" y="22" width="196" height="3.4" fill="${DARK}" ${T.S()}/><rect x="104" y="14" width="196" height="1.4" fill="#fffaf2" ${T.S(1)}/>`;
    for (let x = 105.2; x < 300; x += 2.6) o += `<path d="M${x} 15.4 V22" stroke="#fffaf2" stroke-width="2.2" vector-effect="non-scaling-stroke"/><path d="M${x} 15.4 V22" stroke="rgba(107,74,63,.6)" stroke-width=".6" vector-effect="non-scaling-stroke"/>`;
    // A column between the studio and the hall.
    o += `<rect x="97" y="3" width="6" height="57" fill="#fffaf2" ${T.S()}/>${[98.6, 100, 101.4].map((x) => `<path d="M${x} 5 V58" stroke="rgba(107,74,63,.22)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}<rect x="95.5" y="0" width="9" height="3.6" fill="#fffaf2" ${T.S()}/><rect x="95.5" y="58.4" width="9" height="3.6" fill="#fffaf2" ${T.S()}/>`;
    // The marble fireplace with a mirror above.
    o += frame(T, 112, 27, 24, 10, `<path d="M115 30 L118 35 M126 29 L130 35" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/>`);
    o += `<rect x="108" y="38" width="32" height="24" fill="#f6f3ee" ${T.S()}/><rect x="106.5" y="37" width="35" height="3" rx="1" fill="#efe9e0" ${T.S(1)}/><path d="M110 44 L112 60 M136 42 L139 56" stroke="#dcd3c8" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M115 62 V49 Q115 44 124 44 Q133 44 133 49 V62Z" fill="#4a3a36" ${T.S()}/>`;
    o += fireplaceFire(T, 124, 61, 0.9) + glow(T, 124, 54, 12, 8) + `<rect x="109" y="34.6" width="2" height="2.4" fill="#fffaf2" ${T.S(0.6)}/><rect x="137" y="34.6" width="2" height="2.4" fill="#fffaf2" ${T.S(0.6)}/>`;
    // The grand staircase sweeping up to the gallery, with a nook underneath.
    o += `<path d="M150 62 V40 Q158 40 158 48 V62Z" fill="rgba(107,74,63,.18)"/>`;
    o += `<path d="M146 62 V25.4 L196 62Z" fill="#e8dccf" ${T.S(1)}/>`;
    o += `<path d="M154 62 V46 Q154 40 160 40 Q166 40 166 46 V62Z" fill="#6e4a33" ${T.S()}/><ellipse cx="160" cy="60" rx="5" ry="2" fill="#ffd0de" ${T.S(1)}/><circle cx="160" cy="44" r="1.2" fill="#ffd36e"/>`;
    { const n = 11; const x1 = 196; const x2 = 150; const run = (x1 - x2) / n; const rise = (62 - 25.4) / n;
      let p = `M${x1 + 4} 62`; for (let i = 0; i < n; i++) p += ` H${x1 - run * i} V${62 - rise * (i + 1)}`; p += ` H${x2 - 4} V${62 - rise * n + 3.4} L${x1 + 4} 65Z`;
      o += `<path d="${p}" fill="#e8c9a0" ${T.S()}/>`;
      let rn = `M${x1 + 1} 62`; for (let i = 0; i < n; i++) rn += ` H${x1 - run * i - 1.2} V${62 - rise * (i + 1) + 0.6}`; rn += ` H${x2}`;
      o += `<path d="${rn}" stroke="#c8424f" stroke-width="4.4" fill="none" vector-effect="non-scaling-stroke" opacity=".9"/>`;
      for (let i = 0; i < n; i++) { const bx = x1 - run * (i + 0.5); const by = 62 - rise * (i + 1); o += `<path d="M${bx} ${by} V${by - 11}" stroke="#fffaf2" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`; }
      o += `<path d="M${x1 + 2} 50 L${x2} 14.6" stroke="#c9a24a" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M${x1 + 2} 50 q4 0 4 4 q0 4 -3 3" stroke="#c9a24a" stroke-width="3" fill="none" vector-effect="non-scaling-stroke"/><rect x="${x1 + 1}" y="50" width="2.4" height="12" fill="#fffaf2" ${T.S(1)}/>`; }
    o += chandelier(T, 178, 3, 1.4);
    // The two-storey library, with a window seat looking out over the pond.
    o += shelves(T, 204, 28, 36, 34, 4, DARK) + shelves(T, 260, 28, 36, 34, 4, DARK);
    o += `<rect x="240" y="26" width="20" height="36" fill="${DARK}" ${T.S()}/>` + windowBox(T, 242.5, 28, 15, 22, 'pond', { arch: true, bars: 2, rows: 2 });
    o += `<rect x="241.6" y="50" width="16.8" height="3.6" rx="1.8" fill="#c8424f" ${T.S(1)}/><rect x="242" y="53.6" width="16" height="8.4" fill="${WOOD}" ${T.S(1)}/>` + pillow(T, 244, 46.6, 4.6, 4, '#fff1a8') + pillow(T, 251.6, 47, 4.6, 3.6, '#bfe8c8');
    o += `<rect x="204" y="27.4" width="92" height="1" fill="#e8b84a"/><path d="M218 28 L224.5 62 M221.4 28 L228 62" stroke="${WOOD}" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`;
    for (let i = 1; i < 7; i++) { const t = i / 7; o += `<path d="M${218 + 6.5 * t} ${28 + 34 * t} H${221.4 + 6.5 * t}" stroke="${WOOD}" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }
    // The orangery: glass arches, a glass roof lantern, orange trees and marble tiles.
    o += `<rect x="300" y="62" width="100" height="38" fill="#f6f3ee"/>`;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) if ((r + c) % 2) o += `<rect x="${300 + c * 7.7}" y="${62 + r * 7.6}" width="7.7" height="7.6" fill="#cfc6d6"/>`;
    o += `<rect x="300" y="0" width="100" height="62" fill="#fffaf2" opacity=".55"/><rect x="300" y="0" width="100" height="5" fill="#dff3fb" ${T.S(1)}/>${Array.from({ length: 9 }, (_, i) => `<path d="M${310 + i * 10} 0 V5" stroke="#fffaf2" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}`;
    for (const [x, k] of [[305, 'garden'], [337.5, 'pond'], [370, 'garden']]) o += windowBox(T, x, 9, 25, 46, k, { arch: true, bars: 3, rows: 3 });
    o += `<rect x="300" y="55" width="100" height="7" fill="#efe9e0" ${T.S()}/><rect x="300" y="55" width="100" height="1.4" fill="#fffaf2"/>`;
    for (const x of [333.7, 366.3]) o += `<rect x="${x - 4}" y="48" width="8" height="9" fill="#fffaf2" ${T.S()}/><rect x="${x - 4.6}" y="47" width="9.2" height="2" fill="#fffaf2" ${T.S(1)}/><rect x="${x - 0.6}" y="36" width="1.2" height="11" fill="${DARK}"/><circle cx="${x}" cy="32" r="6.5" fill="#6fbf6a" ${T.S()}/>${[[-3, -2], [2.4, -3.4], [3, 1.4], [-1.6, 2.6], [0.4, -0.4]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${32 + dy}" r="1.1" fill="#ffa53a" ${T.S(0.6)}/>`).join('')}`;
    o += pendant(T, 321, 9, '#fff1a8') + pendant(T, 386, 9, '#fff1a8');
    o += `<rect x="296" y="0" width="5" height="62" fill="#fffaf2" ${T.S()}/>`;
    return o;
  },
};

// ---------- things to tap in each home ----------
// Every home has a light switch for a cosy evening, and the bigger homes have two more things to tap:
// curtains, fairy lights, a sleepy cat, a dinner table, a fireplace, a stable door or the chandelier.
// x, y, w, h are the tap area (x in studio widths, y in % of the room). on: what a new home starts with.
// kind 'cycle' steps through n looks; everything else switches on and off.
const SWITCH = { key: 'night', label: 'Light switch', icon: '💡', x: 1.5, y: 34, w: 5, h: 10, on: false };
export const HOME_FX = {
  studio: [SWITCH],
  flat: [SWITCH, { key: 'curtains', label: 'Curtains', icon: '🪟', x: 126, y: 25, w: 23, h: 22, on: false, c: '#ffb3cf', box: [126, 25, 23, 22] },
    { key: 'twinkle', label: 'Fairy lights', icon: '✨', x: 108, y: 2, w: 40, h: 16, on: false, fairy: [107, 3, 148, 24, 3, 12] }],
  loft: [SWITCH, { key: 'cat', label: 'Sleepy cat', icon: '🐈', x: 125, y: 7, w: 13, h: 11, on: false, at: [131, 14] },
    { key: 'twinkle', label: 'Fairy lights', icon: '✨', x: 102, y: 17, w: 44, h: 10, on: false, fairy: [102, 21, 146, 21, 4, 12] }],
  townhouse: [SWITCH, { key: 'curtains', label: 'Curtains', icon: '🪟', x: 143, y: 11, w: 30, h: 32, on: false, c: '#c9b6f2', box: [143, 11, 30, 31] },
    { key: 'table', label: 'Dinner table', icon: '🥧', x: 180, y: 36, w: 36, h: 22, on: false, at: [198, 57] }],
  cottage: [SWITCH, { key: 'fire', label: 'Fireplace', icon: '🔥', x: 192, y: 33, w: 36, h: 29, on: true, box: [192.6, 44.5, 34.8, 17.3], at: [210, 61.6] },
    { key: 'door', label: 'Stable door', icon: '🚪', kind: 'cycle', n: 3, x: 162, y: 14, w: 16, h: 23, on: 0, box: [163, 15, 14, 21] }],
  manor: [SWITCH, { key: 'fire', label: 'Fireplace', icon: '🔥', x: 112, y: 40, w: 24, h: 22, on: true, box: [115.4, 46.5, 17.2, 15.3], at: [124, 61.6] },
    { key: 'chandelier', label: 'Chandelier', icon: '🕯️', x: 166, y: 0, w: 24, h: 16, on: false, at: [178, 3, 1.4] }],
};
// Lamps that glow when the evening light is on: [x, y, radius in studio widths, warm or moonlight].
export const HOME_LIGHTS = {
  studio: [[50, 26, 34, 'warm'], [52, 30, 14, 'moon']],
  flat: [[50, 26, 30, 'warm'], [127, 14, 20, 'warm'], [137, 36, 10, 'moon']],
  loft: [[50, 26, 30, 'warm'], [124, 22, 22, 'warm'], [177, 34, 18, 'moon'], [189, 11, 5, 'moon']],
  townhouse: [[50, 26, 30, 'warm'], [198, 18, 18, 'warm'], [181.5, 31, 6, 'warm'], [214.5, 31, 6, 'warm'], [158, 28, 12, 'moon'], [239.5, 8, 6, 'moon']],
  cottage: [[50, 26, 30, 'warm'], [116, 28, 12, 'warm'], [210, 50, 22, 'fire'], [170, 25, 7, 'moon'], [271, 30, 26, 'moon']],
  manor: [[50, 26, 30, 'warm'], [178, 14, 28, 'warm'], [124, 54, 13, 'fire'], [250, 39, 9, 'moon'], [321, 18, 14, 'warm'], [386, 18, 14, 'warm'], [350, 30, 20, 'moon']],
};
export const fxDefs = (id) => HOME_FX[id] || [SWITCH];
// The value of each thing to tap in a home, from what is saved or the home's starting look.
export const fxValue = (id, fx, key) => { const d = fxDefs(id).find((f) => f.key === key); const v = (fx || {})[key]; return v === undefined ? (d ? d.on : false) : v; };

const fairyPoints = (x1, y1, x2, y2, sag, n) => Array.from({ length: n - 1 }, (_, k) => { const t = (k + 1) / n; return [(1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * (x1 + x2) / 2 + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + sag) + t * t * y2 + 0.9]; });

// What the things you tapped change in the picture, drawn over the home's built-in look.
export function homeFxSVG(id, aw, fx, { prefix = 'f', line = 1 } = {}) {
  let n = 0; const uid = () => `hf-${prefix}-${id}-${++n}`;
  const S = (w = 1.6) => `stroke="${O}" stroke-width="${(w * line).toFixed(2)}" vector-effect="non-scaling-stroke" stroke-linejoin="round"`;
  const T = { S, uid, r: seeded(7) };
  let o = '';
  // the light switch on the left wall
  o += `<rect x="2.4" y="36" width="3.2" height="5.6" rx=".8" fill="#fffaf2" ${S(1.1)}/><rect x="3.4" y="${fxValue(id, fx, 'night') ? 38.8 : 37}" width="1.2" height="1.8" rx=".4" fill="${fxValue(id, fx, 'night') ? '#e0709a' : '#c9b6a8'}"/>`;
  for (const f of fxDefs(id)) {
    const v = fxValue(id, fx, f.key);
    if (f.key === 'curtains' && v) {
      const [x, y, w, h] = f.box; const half = w / 2;
      o += `<rect x="${x}" y="${y}" width="${w}" height="2.2" fill="${DARK}" ${S(1)}/>`;
      for (const [cx, side] of [[x, 1], [x + half, -1]]) o += `<path d="M${cx} ${y + 1} H${cx + half} V${y + h} Q${cx + half * 0.5} ${y + h + 1.6} ${cx} ${y + h}Z" fill="${f.c}" ${S(1.2)}/>${[0.25, 0.5, 0.75].map((k) => `<path d="M${cx + half * k} ${y + 2} V${y + h - 0.6}" stroke="rgba(107,74,63,.22)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}`;
      o += `<circle cx="${x + half}" cy="${y + h * 0.55}" r="1" fill="#fff3a0" ${S(0.8)}/>`;
    }
    if (f.key === 'twinkle' && v) {
      fairyPoints(...f.fairy).forEach(([bx, by], i) => { o += `<circle class="hfx-tw" style="animation-delay:${(i % 4) * 0.35}s" cx="${bx.toFixed(2)}" cy="${by.toFixed(2)}" r="2.2" fill="${['#ffe08a', '#ffc2d6', '#bfe6ff', '#d6f5c4'][i % 4]}" opacity=".75"/>`; });
    }
    if (f.key === 'cat') {
      const [cx, cy] = f.at;
      o += v ? `<circle cx="${cx + 2}" cy="${cy - 1.4}" r=".42" fill="${O}"/><circle cx="${cx + 2.8}" cy="${cy - 1.4}" r=".42" fill="${O}"/><path d="M${cx + 3.6} ${cy - 5.8} c-1 -1.6 -3 -.6 -1.6 1 l1.6 1.6 l1.6 -1.6 c1.4 -1.6 -.6 -2.6 -1.6 -1Z" class="hfx-float" fill="#ff8fae"/><path d="M${cx - 3} ${cy + 0.4} q-2 -1 -1.6 -3" stroke="${O}" stroke-width="1" fill="none" vector-effect="non-scaling-stroke"/>`
        : `<text x="${cx + 4.4}" y="${cy - 3}" font-size="3" font-family="sans-serif" font-weight="800" fill="#8a6c9e" class="hfx-float">z</text><text x="${cx + 6}" y="${cy - 5.4}" font-size="2.2" font-family="sans-serif" font-weight="800" fill="#8a6c9e" class="hfx-float" style="animation-delay:.6s">z</text>`;
    }
    if (f.key === 'table' && v) {
      const [cx, fy] = f.at;
      o += `<ellipse cx="${cx}" cy="${fy - 0.4}" rx="10" ry="1.4" fill="rgba(107,74,63,.18)"/><rect x="${cx - 1}" y="${fy - 9}" width="2" height="8.6" fill="${WOOD}" ${S(1)}/><rect x="${cx - 5}" y="${fy - 1.6}" width="10" height="1.4" rx=".6" fill="${WOOD}" ${S(1)}/>`;
      o += `<path d="M${cx - 10} ${fy - 10} H${cx + 10} V${fy - 6} Q${cx} ${fy - 3.6} ${cx - 10} ${fy - 6}Z" fill="#fff" ${S(1.2)}/><path d="M${cx - 10} ${fy - 10} H${cx + 10}" ${S(1.4)}/>`;
      o += `<ellipse cx="${cx}" cy="${fy - 10.4}" rx="4" ry=".9" fill="#fff" ${S(0.9)}/><path d="M${cx - 3.2} ${fy - 10.6} Q${cx - 3.2} ${fy - 14} ${cx} ${fy - 14} Q${cx + 3.2} ${fy - 14} ${cx + 3.2} ${fy - 10.6}Z" fill="#f2b56b" ${S(1)}/><path d="M${cx - 2} ${fy - 12.4} h4 M${cx - 1} ${fy - 13.4} v2.4 M${cx + 1} ${fy - 13.4} v2.4" stroke="#d98a3a" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
      for (const dx of [-7, 7]) o += `${glow(T, cx + dx, fy - 16, 4, 4)}<rect x="${cx + dx - 0.5}" y="${fy - 15}" width="1" height="4.6" fill="#fffdf4" ${S(0.8)}/><path d="M${cx + dx} ${fy - 15} q-.8 -1.2 0 -2.2 q.8 1 0 2.2Z" fill="#ffb84a" class="hfx-flick"/>`;
    }
    if (f.key === 'fire') {
      const [x, y, w, h] = f.box; const [cx, base] = f.at;
      if (!v) {
        o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#4a3a36"/>${[-3, 0, 3].map((dx, i) => `<rect x="${cx + dx - 2.6}" y="${base - 2.6 - (i === 1 ? 1.4 : 0)}" width="5.2" height="1.8" rx=".9" fill="#a9744a" ${S(0.9)}/>`).join('')}<path d="M${cx} ${base - 6} q-1.6 -2 0 -4 q1.6 -2 0 -4" stroke="#cfc6c0" stroke-width="1.2" fill="none" opacity=".7" vector-effect="non-scaling-stroke" class="hfx-float"/>`;
      } else o += `<g class="hfx-flick">${glow(T, cx, base - 6, w * 0.5, h * 0.7)}</g>`;
    }
    if (f.key === 'door') {
      const [x, y, w, h] = f.box;
      if (v === 1) { const cx = x + w * 0.52; const cy = y + h * 0.72; o += `<ellipse cx="${cx - 3.2}" cy="${cy - 3.2}" rx="1.6" ry="1" fill="#fff" ${S(0.9)}/><ellipse cx="${cx + 3.2}" cy="${cy - 3.2}" rx="1.6" ry="1" fill="#fff" ${S(0.9)}/>${cowFace(T, cx, cy, 1.25, '#c9a07a')}<path d="M${cx - 1.6} ${cy - 1} h.01 M${cx + 1.6} ${cy - 1} h.01" stroke="${O}" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/><rect x="${x}" y="${y + h - 0.5}" width="${w}" height="1.4" fill="#d98b6a" ${S(0.9)}/>`; }
      if (v === 2) o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d98b6a" ${S()}/>${[3.5, 7, 10.5].map((dx) => `<path d="M${x + dx} ${y} V${y + h}" stroke="rgba(107,74,63,.35)" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('')}<path d="M${x} ${y + 2} L${x + w} ${y + h - 2}" stroke="#c76f50" stroke-width="2.6" vector-effect="non-scaling-stroke"/><circle cx="${x + w - 2}" cy="${y + h * 0.5}" r=".8" fill="#4a4450"/>`;
    }
    if (f.key === 'chandelier' && v) {
      const [cx, len, k] = f.at;
      o += `<g class="hfx-flick">${glow(T, cx, len + 8 * k, 26 * k, 14 * k)}</g>${[[-12, 4], [-6, 13], [7, 14], [13, 5], [0, 17], [-15, 11], [15, 12]].map(([dx, dy], i) => `<path class="hfx-tw" style="animation-delay:${(i % 3) * 0.4}s" d="M${cx + dx} ${len + dy - 1.6} l.5 1.1 1.1 .5 -1.1 .5 -.5 1.1 -.5 -1.1 -1.1 -.5 1.1 -.5Z" fill="#fff6b0"/>`).join('')}`;
    }
  }
  return `<svg class="home-fx" viewBox="0 0 ${aw * 100} 100" preserveAspectRatio="none" aria-hidden="true">${o}</svg>`;
}

// The evening light: the room goes dusky blue, and its lamps, fires and windows glow.
export function homeNightSVG(id, aw, fx, { prefix = 'n' } = {}) {
  const mid = `hn-${prefix}-${id}`;
  const lights = (HOME_LIGHTS[id] || HOME_LIGHTS.studio).filter((l) => l[3] !== 'fire' || fxDefs(id).some((f) => f.key === 'fire' && fxValue(id, fx, 'fire')));
  const extra = [];
  if (fxValue(id, fx, 'table')) { const t = fxDefs(id).find((f) => f.key === 'table'); extra.push([t.at[0], t.at[1] - 16, 12, 'warm']); }
  if (fxValue(id, fx, 'chandelier')) extra.push([178, 14, 38, 'warm']);
  for (const f of fxDefs(id)) if (f.key === 'twinkle' && fxValue(id, fx, 'twinkle')) { const [x1, y1, x2, y2] = f.fairy; extra.push([(x1 + x2) / 2, (y1 + y2) / 2 + 4, 16, 'warm']); }
  const all = [...lights, ...extra];
  const col = { warm: '#ffd98a', fire: '#ffae5a', moon: '#cfe4ff' };
  const grads = all.map((l, i) => `<radialGradient id="${mid}-g${i}"><stop offset="0" stop-color="${col[l[3]]}" stop-opacity="${l[3] === 'moon' ? 0.35 : 0.5}"/><stop offset="1" stop-color="${col[l[3]]}" stop-opacity="0"/></radialGradient><radialGradient id="${mid}-m${i}"><stop offset="0" stop-color="#000" stop-opacity="${l[3] === 'moon' ? 0.5 : 0.9}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`).join('');
  // The glows are round on screen: the room is about as tall as one studio is wide, so ry = rx.
  return `<svg class="home-night" viewBox="0 0 ${aw * 100} 100" preserveAspectRatio="none" aria-hidden="true"><defs>${grads}<mask id="${mid}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${aw * 100}" height="100"><rect width="${aw * 100}" height="100" fill="#fff"/>${all.map((l, i) => `<ellipse cx="${l[0]}" cy="${l[1]}" rx="${l[2]}" ry="${l[2]}" fill="url(#${mid}-m${i})"/>`).join('')}</mask></defs>
    <rect width="${aw * 100}" height="100" fill="#2b2557" opacity=".46" mask="url(#${mid}-mask)"/>${all.map((l, i) => `<ellipse cx="${l[0]}" cy="${l[1]}" rx="${l[2]}" ry="${l[2]}" fill="url(#${mid}-g${i})"/>`).join('')}</svg>`;
}

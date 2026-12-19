// The Sewing room, in the apartment (Pets tab). Buy wool and cotton with coins, pick a pattern and a
// colour, and sew it yourself by tapping each stitch in turn. Finished pieces go into the wardrobe.
// Dress your pets and your cow friends: each one can wear one thing at the neck and one on the head.
// Pets show their outfit everywhere in the apartment (petlife.js wraps their art with wearSVG), and cow
// friends wear theirs all over town (art.js calls the hook set here for every cowSVG).
import { G, save, changed, E } from './game.js?v=202612191835';
import { COWS } from './data.js?v=202612191835';
import { cowSVG, setCowWear } from './art.js?v=202612191835';
import { petSVG } from './pets.js?v=202612191835';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612191835';
import { play } from './audio.js?v=202612191835';
import { friendClub, isRegular } from './friends.js?v=202612191835';
import { myPets } from './petlife.js?v=202612191835';

const O = '#6b4a3f';
const st = (w = 1.6) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------- fabric, colours and patterns ----------
export const FABRICS = [
  { id: 'wool', name: 'Ball of wool', base: 40, icon: '🧶' },
  { id: 'cotton', name: 'Cotton fabric', base: 30, icon: '🧵' },
];
export const fabricCost = (s, id) => Math.max(5, Math.round((FABRICS.find((f) => f.id === id) || FABRICS[0]).base * E.seedScale(s)));
export const COLOURS = [
  { id: 'pink', name: 'Pink', c: '#ff9fbf', d: '#e8739a' },
  { id: 'mint', name: 'Mint', c: '#9fdcc4', d: '#5fb595' },
  { id: 'butter', name: 'Butter', c: '#ffd86b', d: '#e0b13a' },
  { id: 'lilac', name: 'Lilac', c: '#c6a8f0', d: '#9a7cc4' },
  { id: 'sky', name: 'Sky', c: '#a9c8f5', d: '#6f9fe0' },
  { id: 'cherry', name: 'Cherry', c: '#ff6f7f', d: '#d0465a' },
];
const col = (id) => COLOURS.find((x) => x.id === id) || COLOURS[0];
export const OUTFITS = [
  { id: 'bandana', name: 'Polka dot bandana', slot: 'neck', need: { cotton: 2 }, stitches: 6 },
  { id: 'bowtie', name: 'Bow tie', slot: 'neck', need: { cotton: 1 }, stitches: 5 },
  { id: 'scarf', name: 'Cosy knit scarf', slot: 'neck', need: { wool: 2 }, stitches: 7 },
  { id: 'sailor', name: 'Sailor collar', slot: 'neck', need: { cotton: 2, wool: 1 }, stitches: 8 },
  { id: 'beanie', name: 'Bobble beanie', slot: 'head', need: { wool: 2 }, stitches: 7 },
  { id: 'bonnet', name: 'Sun bonnet', slot: 'head', need: { cotton: 3 }, stitches: 8 },
  { id: 'crown', name: 'Felt flower crown', slot: 'head', need: { wool: 1, cotton: 1 }, stitches: 6 },
];
export const outfitOf = (id) => OUTFITS.find((o) => o.id === id);
export const DRESS_HEARTS = 2;   // the first time you dress a pet
export const DRESS_FRIEND = 3;   // friendship, the first time you dress a cow friend
export const STARTER = { wool: 3, cotton: 3 };

export function sew(s = G.state) {
  if (!s.sew || typeof s.sew !== 'object') s.sew = {};
  const w = s.sew;
  if (!w.fab) { w.fab = { ...STARTER }; w.starter = true; }
  w.made = w.made || []; w.wear = w.wear || {}; w.dressed = w.dressed || {}; w.sewn = w.sewn || 0;
  return w;
}

// ---------- art: each piece is drawn around (0, 0) ----------
// Neck pieces sit centred on the neck; head pieces sit with their bottom edge on the top of the head.
export function pieceArt(id, c) {
  const k = col(c);
  switch (id) {
    case 'bandana': return `<path d="M-16 -3 Q0 3 16 -3 L1.5 15 Q0 16.5 -1.5 15Z" fill="${k.c}" ${st()}/>${[[-7, 1], [5, 1], [-1, 7], [0, 1.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join('')}<path d="M-16 -3 l-3 -2 M16 -3 l3 -2" ${st(1.4)}/>`;
    case 'bowtie': return `<path d="M0 0 L-12 -6 Q-14 0 -12 6Z M0 0 L12 -6 Q14 0 12 6Z" fill="${k.c}" ${st()}/><path d="M-9 -3 v6 M9 -3 v6" stroke="${k.d}" stroke-width="1.4"/><rect x="-3.4" y="-3.6" width="6.8" height="7.2" rx="2.2" fill="${k.d}" ${st(1.4)}/>`;
    case 'scarf': return `<path d="M-17 -4 Q0 4 17 -4 L17 3 Q0 11 -17 3Z" fill="${k.c}" ${st()}/><path d="M-9 -1 v8 M0 1 v8 M9 -1 v8" stroke="${k.d}" stroke-width="1.6"/><path d="M7 4 L10 18 L17 17 L13 3Z" fill="${k.c}" ${st()}/><path d="M10 18 l-.6 3 M12.5 18 l0 3 M15 17.6 l.6 3" ${st(1.2)}/><path d="M9.5 9 l5 -1 M11 13 l5 -1" stroke="${k.d}" stroke-width="1.4"/>`;
    case 'sailor': return `<path d="M-18 -4 Q-14 9 -3 7 L0 1 L3 7 Q14 9 18 -4 Q0 4 -18 -4Z" fill="#fff" ${st()}/><path d="M-15 -1 Q-12 6 -5 5 M15 -1 Q12 6 5 5" stroke="${k.d}" stroke-width="1.8" fill="none"/><path d="M0 3 L-4 11 L0 9 L4 11Z" fill="${k.c}" ${st(1.4)}/><circle cy="3" r="2.4" fill="${k.c}" ${st(1.2)}/>`;
    case 'beanie': return `<path d="M-15 0 Q-16 -16 0 -17 Q16 -16 15 0Z" fill="${k.c}" ${st()}/>${[-8, -3, 2, 7].map((x) => `<path d="M${x} -14 v12" stroke="${k.d}" stroke-width="1.3" opacity=".8"/>`).join('')}<rect x="-16" y="-4" width="32" height="6" rx="3" fill="${k.d}" ${st(1.5)}/><circle cy="-19" r="4.4" fill="#fff" ${st(1.5)}/>`;
    case 'bonnet': return `<path d="M-18 1 Q-18 -15 0 -16 Q18 -15 18 1 Q0 -4 -18 1Z" fill="#fff4dc" ${st()}/><path d="M-14 -4 Q0 -9 14 -4" stroke="${k.c}" stroke-width="4" fill="none"/><path d="M-14 -4 Q0 -9 14 -4" stroke="${O}" stroke-width="1" fill="none" opacity=".4"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="2.2" ry="3.4" transform="translate(11 -9) rotate(${a}) translate(0 -2.6)" fill="${k.c}" stroke="${O}" stroke-width="1"/>`).join('')}<circle cx="11" cy="-9" r="1.8" fill="#ffd86b" stroke="${O}" stroke-width="1"/><path d="M-17 1 q-3 6 -1 10 M17 1 q3 6 1 10" stroke="${k.c}" stroke-width="2.4" fill="none"/>`;
    case 'crown': return `<path d="M-15 0 Q0 -5 15 0" stroke="#8fd16f" stroke-width="3" fill="none" stroke-linecap="round"/>${[[-12, -2, k.c], [-4, -5, '#fff'], [4, -5, k.c], [12, -2, '#fff']].map(([x, y, f]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="2.4" ry="3.6" transform="rotate(${a}) translate(0 -3)" fill="${f}" stroke="${O}" stroke-width="1.1"/>`).join('')}<circle r="1.9" fill="#ffd86b" stroke="${O}" stroke-width="1"/></g>`).join('')}`;
    default: return '';
  }
}
const pieceSVG = (id, c, size = 40) => { const o = outfitOf(id); return `<svg viewBox="${o.slot === 'head' ? '-22 -26 44 32' : '-22 -10 44 32'}" width="${size}" class="sew-piece">${pieceArt(id, c)}</svg>`; };

// Where neck and head pieces sit on each pet kind (in its own picture's units): [x, y, scale].
const PET_AT = {
  dog: { neck: [40, 64, 1], head: [40, 13, 1.12] }, cat: { neck: [40, 62, 1], head: [40, 16, 0.95] },
  axolotl: { neck: [40, 59, 0.9], head: [40, 22, 0.95] }, ambulance: { neck: [40, 67, 0.9], head: [64, 27, 0.7] },
  pig: { neck: [50, 84, 1.3], head: [50, 25, 1.5] }, flower: { neck: [50, 94, 1.1], head: [50, 50, 0.95] },
  rabbit: { neck: [40, 58, 1], head: [40, 17, 0.95] }, hamster: { neck: [40, 63, 1], head: [40, 13, 1] },
  bird: { neck: [40, 60, 1], head: [40, 14, 0.95] }, rare: { neck: [40, 59, 1], head: [40, 12, 1] },
};
// The same for cow friends, by cow look (all in the 100 x 112 cow picture).
const COW_AT = {
  sweet: { neck: [50, 79, 1.3], head: [50, 21, 1.25] },
  mochi: { neck: [50, 74, 1.4], head: [50, 24, 1.25] },
  mochiplush: { neck: [50, 74, 1.4], head: [50, 24, 1.25] },
  classic: { neck: [50, 72, 1.3], head: [50, 25, 1.2] },
};
const place = (at, slot, w) => (w && w[slot] && outfitOf(w[slot].id) ? `<g class="sew-on" transform="translate(${at[slot][0]} ${at[slot][1]}) scale(${at[slot][2]})">${pieceArt(w[slot].id, w[slot].c)}</g>` : '');
const wearOf = (who, s = G.state) => (s.sew && s.sew.wear && s.sew.wear[who]) || null;
// What a pet or cow is wearing, ready to drop into its picture.
export function wearSVG(who, at, s = G.state) { const w = wearOf(who, s); return w ? place(at, 'neck', w) + place(at, 'head', w) : ''; }
const into = (svg, extra) => (extra ? svg.replace(/<\/svg>\s*$/, `${extra}</svg>`) : svg);
// A pet's picture with its outfit on.
export function dressPet(kind, svg, s = G.state) { const at = PET_AT[kind]; return at ? into(svg, wearSVG(`pet:${kind}`, at, s)) : svg; }
// Every cowSVG asks this for the cow's outfit.
setCowWear((cow, style) => (COWS.some((c) => c.id === cow.id) && G.state ? wearSVG(`cow:${cow.id}`, COW_AT[style] || COW_AT.sweet) : ''));

// ---------- actions ----------
export function buyFabric(id, n = 1, s = G.state) {
  const c = fabricCost(s, id) * n; const w = sew(s);
  if (s.money < c) return false;
  s.money -= c; w.fab[id] = (w.fab[id] || 0) + n;
  play('coin'); save(); changed('money');
  return true;
}
export const canSew = (o, s = G.state) => Object.entries(o.need).every(([f, n]) => (sew(s).fab[f] || 0) >= n);
// Finish a piece: takes the fabric and adds the piece to the wardrobe.
export function finishPiece(id, c, s = G.state) {
  const o = outfitOf(id); const w = sew(s);
  if (!o || !canSew(o, s)) return false;
  for (const [f, n] of Object.entries(o.need)) w.fab[f] -= n;
  w.made.push({ id, c }); w.sewn += 1;
  save(); changed('sew');
  return true;
}
// Put wardrobe piece k on someone. What they had in that spot goes back to the wardrobe.
export function dress(who, k, s = G.state) {
  const w = sew(s); const pc = w.made[k]; if (!pc) return null;
  const o = outfitOf(pc.id); const on = w.wear[who] = w.wear[who] || {};
  if (on[o.slot]) w.made.push(on[o.slot]);
  on[o.slot] = pc; w.made.splice(w.made.indexOf(pc), 1);
  let reward = null;
  if (!w.dressed[who]) {
    w.dressed[who] = 1;
    if (who.startsWith('pet:')) { s.hearts += DRESS_HEARTS; reward = { hearts: DRESS_HEARTS }; changed('hearts'); }
    else { const id = who.slice(4); if (isRegular(id)) { friendClub(id, DRESS_FRIEND); reward = { friend: DRESS_FRIEND }; } }
  }
  save(); changed('sew');
  return { slot: o.slot, reward };
}
export function undress(who, slot, s = G.state) {
  const w = sew(s); const on = w.wear[who];
  if (!on || !on[slot]) return false;
  w.made.push(on[slot]); delete on[slot];
  if (!Object.keys(on).length) delete w.wear[who];
  save(); changed('sew');
  return true;
}

// ---------- the room ----------
let tab = 'sew'; let pick = 'bandana'; let pickC = 'pink'; let who = null; let stitch = null;
const friends = (s) => [
  ...myPets().map(({ kind, p, st: ps }) => ({ who: `pet:${kind}`, name: ps.name || p.name, art: () => dressPet(kind, petSVG(p), s) })),
  ...COWS.filter((c) => (s.cowsMet || {})[c.id] > 0).map((c) => ({ who: `cow:${c.id}`, name: c.name.replace(/ Cow$/, ''), art: () => cowSVG(c, 'happy') })),
];
const needHTML = (o, s) => Object.entries(o.need).map(([f, n]) => { const fb = FABRICS.find((x) => x.id === f); const have = sew(s).fab[f] || 0; return `<span class="sew-need ${have >= n ? 'ok' : ''}">${fb.icon} ${n} ${f}</span>`; }).join('');
const ROOM_ART = `<svg viewBox="0 0 360 120" aria-hidden="true"><rect width="360" height="120" fill="#fff1f6"/><path d="M0 92 H360 V120 H0Z" fill="#f3d9c2"/><path d="M0 92 H360" ${st(2.4)}/>
  <g transform="translate(40 30)"><rect x="0" y="40" width="96" height="14" rx="4" fill="#d9a066" ${st(2)}/><path d="M10 54 V62 M86 54 V62" ${st(3)}/><path d="M18 40 V14 Q18 4 30 4 H70 Q78 4 78 12 V22 H64 V40" fill="#ffc9dc" ${st(2)}/><rect x="60" y="22" width="8" height="8" fill="#fff" ${st(1.4)}/><path d="M64 30 V40" stroke="#c0c0c8" stroke-width="2"/><circle cx="30" cy="22" r="6" fill="#fff" ${st(1.6)}/><path d="M86 40 q6 -8 2 -14" stroke="#ff9fbf" stroke-width="2.4" fill="none"/></g>
  <g transform="translate(176 40)"><circle cx="0" cy="32" r="12" fill="#ff9fbf" ${st(1.8)}/><path d="M-9 26 Q0 40 9 26 M-11 34 Q0 22 11 34" stroke="#e8739a" stroke-width="1.4" fill="none"/><circle cx="26" cy="36" r="9" fill="#a9c8f5" ${st(1.8)}/><path d="M18 34 Q26 44 34 34" stroke="#6f9fe0" stroke-width="1.2" fill="none"/><path d="M38 46 l12 -30" stroke="#c0c0c8" stroke-width="2.2"/><path d="M38 46 q-10 -4 -14 -10" stroke="#ffd86b" stroke-width="1.6" fill="none"/></g>
  <g transform="translate(262 8)"><path d="M10 84 V30 Q10 6 34 6 Q58 6 58 30 V84" fill="#fff" ${st(2)}/><path d="M34 6 V84" ${st(1.4)}/><path d="M20 44 h8 M40 44 h8" ${st(2)}/><path d="M6 84 H62" ${st(2.4)}/><text x="34" y="-0" font-size="0"> </text></g>
  ${[[214, 14, '#ff9fbf'], [232, 20, '#9fdcc4'], [250, 14, '#ffd86b']].map(([x, y, c]) => `<path d="M${x} 0 V${y}" stroke="${O}" stroke-width="1.2"/><path d="M${x - 7} ${y} h14 l-2 12 h-10Z" fill="${c}" ${st(1.4)}/>`).join('')}</svg>`;

export function openSewing(onClose = null) {
  const s = G.state; const w = sew(s);
  const T = (id, label) => `<button class="seg-btn ${tab === id ? 'on' : ''}" data-sewtab="${id}">${label}</button>`;
  let body = '';
  if (stitch) {
    body = stitchHTML();
  } else if (tab === 'sew') {
    const o = outfitOf(pick);
    body = `<div class="sew-fabric">${FABRICS.map((f) => `<div class="sew-fab"><span>${f.icon}</span><div class="grow"><b>${esc(f.name)}</b><small>You have ${w.fab[f.id] || 0}</small></div><button class="buy" data-fabric="${f.id}" data-cost="${fabricCost(s, f.id)}" ${s.money < fabricCost(s, f.id) ? 'disabled' : ''}>+1 ${money(fabricCost(s, f.id))}</button></div>`).join('')}</div>
      <div class="swatch-head">Patterns</div>
      <div class="sew-pats">${OUTFITS.map((x) => `<button class="sew-pat ${x.id === pick ? 'on' : ''}" data-pat="${x.id}">${pieceSVG(x.id, pickC, 48)}<b>${esc(x.name)}</b><small>${x.slot === 'neck' ? 'Neck' : 'Head'} · ${Object.entries(x.need).map(([f, n]) => `${n} ${f}`).join(', ')}</small></button>`).join('')}</div>
      <div class="swatch-head">Colour</div>
      <div class="sew-cols">${COLOURS.map((c) => `<button class="sew-col ${c.id === pickC ? 'on' : ''}" data-sewcol="${c.id}" style="background:${c.c}" aria-label="${esc(c.name)}"></button>`).join('')}</div>
      <div class="sew-make"><div class="sew-prev">${pieceSVG(o.id, pickC, 90)}</div><div class="grow"><b>${esc(col(pickC).name)} ${esc(o.name.toLowerCase())}</b><span>${needHTML(o, s)}</span><small>${o.stitches} stitches to sew</small></div>
        <button class="pill go" data-sewstart="1" ${canSew(o, s) ? '' : 'disabled'}>🪡 Sew it</button></div>
      ${w.made.length ? `<p class="hint" style="text-align:center">${w.made.length} piece${w.made.length === 1 ? '' : 's'} in your wardrobe. Dress up your friends in the Wardrobe tab!</p>` : ''}`;
  } else {
    const fr = friends(s);
    if (!who || !fr.some((f) => f.who === who)) who = fr.length ? fr[0].who : null;
    const me = fr.find((f) => f.who === who);
    const on = (who && w.wear[who]) || {};
    body = fr.length ? `<div class="sew-friends">${fr.map((f) => `<button class="sew-friend ${f.who === who ? 'on' : ''}" data-sewwho="${f.who}">${f.art()}<small>${esc(f.name)}</small></button>`).join('')}</div>
      <div class="sew-dress"><div class="sew-model">${me.art()}</div><div class="grow"><b>${esc(me.name)}</b>
        ${['neck', 'head'].map((slot) => `<div class="sew-slot">${slot === 'neck' ? 'Neck' : 'Head'}: ${on[slot] ? `<b>${esc(col(on[slot].c).name)} ${esc(outfitOf(on[slot].id).name.toLowerCase())}</b> <button class="pill small" data-undress="${slot}">Take off</button>` : '<small>nothing yet</small>'}</div>`).join('')}
        ${w.dressed[who] ? '' : `<small class="sew-first">${who.startsWith('pet:') ? `First outfit: +${DRESS_HEARTS} ${ico('heart')}` : 'First outfit: a big friendship boost'}</small>`}</div></div>
      <div class="swatch-head">Your wardrobe <small>tap a piece to put it on</small></div>
      ${w.made.length ? `<div class="sew-ward">${w.made.map((pc, k) => `<button class="sew-pc" data-dress="${k}">${pieceSVG(pc.id, pc.c, 52)}<small>${esc(outfitOf(pc.id).name)}</small></button>`).join('')}</div>` : '<p class="hint" style="text-align:center">Your wardrobe is empty. Sew something in the Sew tab!</p>'}`
      : '<p class="hint" style="text-align:center">Adopt a pet or meet cows in the bookshop, then come back to dress them up.</p>';
  }
  const m = openModal(`<h2>🧵 Sewing room</h2>${stitch ? '' : `<div class="kn-scene sew-scene">${ROOM_ART}</div><div class="seg">${T('sew', '🪡 Sew')}${T('ward', `👗 Wardrobe${w.made.length ? ` (${w.made.length})` : ''}`)}</div>`}${body}
    <div class="btns"><button class="pill" id="sewClose">${stitch ? 'Stop sewing' : 'Close'}</button></div>`);
  const re = () => openSewing(onClose);
  m.querySelector('#sewClose').onclick = () => { if (stitch) { stitch = null; re(); return; } closeModal(); if (onClose) onClose(); };
  m.querySelectorAll('[data-sewtab]').forEach((b) => { b.onclick = () => { tab = b.dataset.sewtab; re(); }; });
  m.querySelectorAll('[data-fabric]').forEach((b) => { b.onclick = () => { if (buyFabric(b.dataset.fabric)) re(); }; });
  m.querySelectorAll('[data-pat]').forEach((b) => { b.onclick = () => { pick = b.dataset.pat; re(); }; });
  m.querySelectorAll('[data-sewcol]').forEach((b) => { b.onclick = () => { pickC = b.dataset.sewcol; re(); }; });
  const go = m.querySelector('[data-sewstart]');
  if (go) go.onclick = () => { if (!canSew(outfitOf(pick), s)) return; stitch = { id: pick, c: pickC, n: 0 }; re(); };
  m.querySelectorAll('[data-stitch]').forEach((b) => { b.onclick = () => onStitch(+b.dataset.stitch, re); });
  m.querySelectorAll('[data-sewwho]').forEach((b) => { b.onclick = () => { who = b.dataset.sewwho; re(); }; });
  m.querySelectorAll('[data-dress]').forEach((b) => { b.onclick = () => {
    const r = dress(who, +b.dataset.dress); if (!r) return;
    play('yay');
    if (r.reward && r.reward.hearts) toast(`So cute! +${r.reward.hearts} ${ico('heart')} for their first outfit.`);
    else if (r.reward && r.reward.friend) toast('She loves it! Your friendship grows.');
    re();
  }; });
  m.querySelectorAll('[data-undress]').forEach((b) => { b.onclick = () => { if (undress(who, b.dataset.undress)) re(); }; });
}

// The stitching game: the pattern piece with a ring of stitch marks. Tap the glowing one, then the next.
function stitchPoints(n) { return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [Math.round(50 + 40 * Math.cos(a)), Math.round(50 + 34 * Math.sin(a))]; }); }
function stitchHTML() {
  const o = outfitOf(stitch.id); const pts = stitchPoints(o.stitches);
  const done = pts.slice(0, stitch.n);
  const line = done.length > 1 ? `<polyline points="${done.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${col(stitch.c).d}" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>` : '';
  return `<p class="rs-do" style="text-align:center">Tap the glowing stitch, then the next, all the way round</p>
    <div class="sew-hoop"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#fff8ef" stroke="#d9a066" stroke-width="4"/><circle cx="50" cy="50" r="44" fill="none" stroke="#b47a44" stroke-width="1.4"/>
      <g transform="translate(50 ${outfitOf(stitch.id).slot === 'head' ? 60 : 46}) scale(1.5)" opacity="${0.35 + 0.65 * (stitch.n / o.stitches)}">${pieceArt(stitch.id, stitch.c)}</g>${line}</svg>
      ${pts.map(([x, y], i) => `<button class="sew-dot ${i < stitch.n ? 'done' : i === stitch.n ? 'next' : ''}" data-stitch="${i}" style="left:${x}%;top:${y}%" aria-label="Stitch ${i + 1}" ${i === stitch.n ? '' : 'disabled'}></button>`).join('')}</div>
    <p class="small" style="text-align:center">${stitch.n} of ${o.stitches} stitches</p>`;
}
function onStitch(i, re) {
  const o = outfitOf(stitch.id);
  if (i !== stitch.n) return;
  stitch.n += 1; play('pat');
  if (stitch.n < o.stitches) { re(); return; }
  const { id, c } = stitch; stitch = null;
  if (!finishPiece(id, c)) { re(); return; }
  play('yay'); confetti(50);
  const m = openModal(`<div class="hero sew-done">${pieceSVG(id, c, 120)}</div><h2>All sewn up!</h2><p style="text-align:center">Your ${esc(col(c).name.toLowerCase())} ${esc(o.name.toLowerCase())} is in the wardrobe. Who will wear it?</p>
    <div class="btns"><button class="pill go" id="sewWear">👗 Dress someone</button><button class="pill" id="sewMore">Sew another</button></div>`);
  m.querySelector('#sewWear').onclick = () => { tab = 'ward'; re(); };
  m.querySelector('#sewMore').onclick = () => { tab = 'sew'; re(); };
}

// The button at the top of the apartment's Pets tab.
export const sewButtonArt = () => `<svg viewBox="-22 -26 44 50" width="44" aria-hidden="true">${pieceArt('beanie', 'pink')}<g transform="translate(0 6)">${pieceArt('bowtie', 'sky')}</g></svg>`;
export function sewingNote(s = G.state) {
  const w = sew(s); const dressedN = Object.keys(w.wear).length;
  if (w.made.length) return `${w.made.length} piece${w.made.length === 1 ? '' : 's'} waiting in the wardrobe`;
  if (dressedN) return `${dressedN} friend${dressedN === 1 ? ' is' : 's are'} dressed up. Sew more outfits!`;
  return 'Sew outfits for your pets and cow friends';
}

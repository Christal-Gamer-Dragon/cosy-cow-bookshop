// Room Designer: a cow asks for a room ("I like pink and comfy seats"). Pick furniture to fill the room,
// then she rates it 1 to 5 stars. Uses the same daily plays and payout scale as the other games.
import { G, save, changed, earn, E } from './game.js?v=202612272320';
import { COWS, FURNITURE, WALLPAPERS, FLOORS } from './data.js?v=202612272320';
import { cowSVG, furnitureSVG } from './art.js?v=202612272320';
import { money, esc, confetti } from './ui.js?v=202612272320';
import { play } from './audio.js?v=202612272320';
import { DZ_STYLES } from './dzitems.js?v=202612272320';
import { shell, card, usePlay, reward, playsLine } from './minigames.js?v=202612272320';

// ---------- furniture tags ----------
// Items can set f.tags = { colors, style, type }. Anything missing is worked out from the name and set.
const TYPE_RULES = [
  ['pet bed', (f) => f.group === 'petbeds'],
  ['bed', /\bbed\b|cot\b/i],
  ['comfy seat', /couch|sofa|loveseat|bench|beanbag|pouf|stool|chair|seat/i],
  ['lamp', /lamp|light|chandelier|candelabra|lantern/i],
  ['rug', (f) => f.kind === 'rug'],
  ['table', /table|desk|cart|stand|counter/i],
  ['storage', /shelf|bookcase|library|cabinet|wardrobe|chest|nightstand|mailbox/i],
  ['plant', /plant|pot\b|vase|tree|garland|flower/i],
  ['window', /window|curtain/i],
  ['cute thing', /plush|teddy|statue|music box|keepsake|globe|snow cow|skeleton/i],
  ['wall art', (f) => f.kind === 'wall'],
];
const COLOR_RULES = [
  ['pink', /pink|strawberry|peach|blossom|rose|valentine|petal|heart|cake|teacup|donut/i],
  ['yellow', /banana|lemon|gold|honey|sunflower|marigold|sunburst|brass|pineapple|daisy/i],
  ['red', /apple|cherry|red|watermelon|candle|fireplace/i],
  ['green', /green|mint|pear|moss|plant|leaf|teal|tree|vine/i],
  ['blue', /blue|snow|frost|ice|crystal|cloud|sky|bubble|planet/i],
  ['purple', /bat|gothic|coffin|spider|midnight|moon|galaxy|nebula|velvet|lilac|lavender/i],
  ['brown', /wood|barn|hay|crate|book|ladder|cottage|cocoa|coffee|espresso|box|chalkboard|desk/i],
  ['white', /white|cow|milk|clinic|infirmary|paper|skeleton/i],
];
const SET_COLORS = { banana: ['yellow'], orchard: ['red', 'green'], peach: ['pink'], strawberry: ['pink', 'red'], blueberry: ['blue'], katrina: ['purple'], cosycow: ['white', 'brown'], bookish: ['brown'], dreamy: ['purple', 'blue'], stargazer: ['blue', 'yellow'], rainbow: ['pink', 'yellow', 'blue', 'green', 'purple', 'red'], golden: ['yellow'], cafe: ['brown'], frost: ['blue', 'white'], cottage: ['green', 'brown'], clinic: ['white', 'pink'], floral: ['pink', 'yellow'], diamond: ['blue', 'white'], princess: ['pink'], walnut: ['brown', 'white'], bath: ['pink', 'blue', 'white'], kitchen: ['green', 'red', 'yellow'], sprinkle: ['pink', 'blue'] };
const SET_STYLE = { banana: 'fruity', orchard: 'fruity', peach: 'fruity', strawberry: 'fruity', blueberry: 'fruity', katrina: 'spooky', cosycow: 'cosy', bookish: 'cosy', cafe: 'cosy', cottage: 'cosy', dreamy: 'starry', stargazer: 'starry', rainbow: 'dreamy', golden: 'fancy', frost: 'dreamy', clinic: 'cute', floral: 'floral', plushies: 'cute', keepsakes: 'fancy', diamond: 'fancy', princess: 'fancy', walnut: 'cosy', bath: 'cute', kitchen: 'cosy', sprinkle: 'cute' };
const STYLE_RULES = [
  ['floral', /flower|daisy|blossom|rose|tulip|petal|sunflower/i],
  ['starry', /star|moon|planet|galaxy|nebula|telescope|rocket|meteor|armillary/i],
  ['spooky', /bat|coffin|spider|pumpkin|skeleton|gothic/i],
  ['fancy', /gold|velvet|chandelier|brass|mirror/i],
  ['fruity', /banana|apple|pear|peach|strawberry|berry|lemon|watermelon|cherry|pineapple/i],
];
const hit = (rule, f) => (typeof rule === 'function' ? rule(f) : rule.test(f.name));
const tagCache = new Map();
export function furnTags(f) {
  if (tagCache.has(f.id)) return tagCache.get(f.id);
  const t = f.tags || {};
  const type = t.type || (TYPE_RULES.find(([, r]) => hit(r, f)) || ['cute thing'])[0];
  const colors = t.colors || [...new Set([...COLOR_RULES.filter(([, r]) => r.test(f.name)).map(([c]) => c), ...(SET_COLORS[f.set] || [])])];
  const style = t.style || (STYLE_RULES.find(([, r]) => r.test(f.name)) || [SET_STYLE[f.set] || 'cosy'])[0];
  const cozy = t.cozy || ({ bed: 3, rug: 3, 'comfy seat': 3, lamp: 3, plant: 2, 'cute thing': 2, 'pet bed': 2, window: 2 }[type] || 1);
  const out = { type, colors: colors.length ? colors : ['brown'], style, cozy };
  tagCache.set(f.id, out);
  return out;
}

// ---------- upgrades (bought with coins; ids kept from the first version so levels carry over) ----------
export const DESIGN_UPS = [
  { id: 'room', name: 'Bigger room', what: (l) => `Room grid ${4 + Math.min(l, 1)} wide, ${3 + (l >= 2 ? 1 : 0)} tall (bigger rooms pay more)`, max: 2, base: 1500, mult: 1.6 },
  { id: 'hint', name: 'Designer eye', what: (l) => (l >= 2 ? 'See secret tastes and sparkles on perfect picks' : l ? 'See each client\'s secret taste' : 'No hints yet'), max: 2, base: 1200, mult: 1.5 },
  { id: 'tips', name: 'Charm school', what: (l) => `4 and 5 star tips +${l * 10}%`, max: 3, base: 1000, mult: 1.5 },
  { id: 'mult', name: 'Famous designer', what: (l) => `Rewards +${l * 10}%`, max: 3, base: 2000, mult: 1.5 },
  { id: 'choices', name: 'Bigger box', what: (l) => `${14 + 3 * l} items in the box`, max: 2, base: 1200, mult: 1.6 },
  { id: 'extra', name: 'Busy studio', what: (l) => `${3 + l} designs a day`, max: 2, base: 5000, mult: 1.6 },
];
const upCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 50) * 50;
const D = () => G.state.games.design;
const lvl = (id) => D().up[id] || 0;
export const designCap = (s) => 3 + Math.min(2, ((s.games.design && s.games.design.up) || {}).extra || 0);

function buyUp(id) {
  const s = G.state; const u = DESIGN_UPS.find((x) => x.id === id); const l = lvl(id);
  if (!u || l >= u.max || s.money < upCost(u, l)) return false;
  s.money -= upCost(u, l); D().up[id] = l + 1;
  play('yay'); save(); changed('money');
  return true;
}

// ---------- clients ----------
// diff 1-3. styles: what they tend to like. budget: hearts value of the furniture. unlock: total stars.
export const CLIENTS = [
  { id: 'mabel', name: 'Granny Mabel', base: '#fffaf2', spot: '#c9b8a6', snout: '#ffd6c9', acc: 'glasses', diff: 1, styles: ['cosy', 'floral'], budget: 400, unlock: 0, voice: 'Oh, how lovely, dear.' },
  { id: 'pip', name: 'Pip', base: '#ffffff', spot: '#f7a8c4', snout: '#ffc9d9', acc: 'strawberry', diff: 1, styles: ['fruity', 'cute'], budget: 350, unlock: 0, voice: 'Moo! Moo! Is it done yet?' },
  { id: 'bruno', name: 'Sleepy Bruno', base: '#a98466', spot: '#6b4c38', snout: '#f2cfb8', acc: 'leaf', diff: 1, styles: ['cosy', 'dreamy'], budget: 450, unlock: 0, voice: '*yawn* ...is that a bed?', must: ['bed'] },
  { id: 'clementine', name: 'Clementine', base: '#fff6ef', spot: '#ffb08a', snout: '#ffc9b5', acc: 'peach', diff: 2, styles: ['fruity', 'fancy'], budget: 350, unlock: 0, voice: 'Hmm. An artist has standards.' },
  { id: 'barnaby', name: 'Barnaby Bookworm', base: '#f6f3fb', spot: '#8a6a4a', snout: '#f2cfd8', acc: 'cookie', diff: 2, styles: ['cosy', 'starry'], budget: 400, unlock: 10, voice: 'Chapter one: the perfect reading room.', must: ['storage'] },
  { id: 'rosalind', name: 'Rosalind', base: '#fff0f6', spot: '#ff9fbd', snout: '#ffd6e4', acc: 'starclip', diff: 2, styles: ['floral', 'dreamy'], budget: 380, unlock: 20, voice: 'Make it swoon-worthy, darling.' },
  { id: 'juniper', name: 'Juniper', base: '#f3f8ff', spot: '#a9c8f5', snout: '#ffd0dc', acc: 'blueberry', diff: 3, styles: ['cosy', 'fancy'], budget: 280, unlock: 35, voice: 'Less is more. Much more.', clutter: true },
  { id: 'nova', name: 'Nova', base: '#3a3045', spot: '#1f1a26', snout: '#c9a7d8', acc: 'starclip', diff: 3, styles: ['starry', 'spooky'], budget: 360, unlock: 50, voice: 'I only design by moonlight.' },
];
export const VIP = { id: 'duchess', name: 'Duchess Moolinda', base: '#fffbea', spot: '#f2c94c', snout: '#ffd6c9', acc: 'starclip', diff: 3, styles: ['fancy', 'floral', 'dreamy'], budget: 600, unlock: 25, vip: true, voice: 'One expects nothing less than perfection.' };
const VIP_CHANCE = 0.08;
const openClients = (stars) => CLIENTS.filter((c) => stars >= c.unlock);

// ---------- briefs ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Regular furniture plus the floral set; secret and prize pieces stay a surprise.
let POOL_C = null; // every piece in the game except starter junk, prizes and client gifts
const POOL = () => POOL_C || (POOL_C = FURNITURE.filter((f) => !f.starter && !f.gift && !f.designer));
const PLURAL = { 'comfy seat': 'a comfy seat', bed: 'a bed', lamp: 'a lamp', rug: 'a rug', table: 'a table', storage: 'a bookshelf or cupboard', plant: 'a plant', window: 'a window', 'cute thing': 'something cute', 'wall art': 'something on the wall', 'pet bed': 'a pet bed' };
const MUST_TYPES = ['comfy seat', 'bed', 'lamp', 'rug', 'table', 'storage', 'plant'];
const COLORS = ['pink', 'yellow', 'red', 'green', 'blue', 'purple', 'brown', 'white'];
const BONUS = [
  { id: 'plants3', text: 'Use 3 plants', test: (ps) => ps.filter((f) => furnTags(f).type === 'plant').length >= 3 },
  { id: 'lamps2', text: 'Use 2 lamps', test: (ps) => ps.filter((f) => furnTags(f).type === 'lamp').length >= 2 },
  { id: 'rug', text: 'Include a rug', test: (ps) => ps.some((f) => furnTags(f).type === 'rug') },
  { id: 'few', text: 'Keep it to 5 pieces or fewer', test: (ps) => ps.length > 0 && ps.length <= 5 },
  { id: 'cozy', text: 'Every piece is extra cosy', test: (ps) => ps.length > 0 && ps.every((f) => furnTags(f).cozy >= 3) },
];
function seeded(seed) { let x = seed >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function makeBrief(client, rnd = Math.random) {
  const pk = (a) => a[Math.floor(rnd() * a.length)];
  const nMust = client.must ? 0 : client.diff >= 3 ? 2 : 1;
  const must = [...(client.must || [])];
  while (must.length < (client.must ? client.must.length : nMust)) { const t = pk(MUST_TYPES); if (!must.includes(t)) must.push(t); }
  if (client.vip && must.length < 2) must.push(pk(MUST_TYPES.filter((t) => !must.includes(t))));
  const style = rnd() < 0.35 ? pk(DZ_STYLES) : pk(client.styles); const P = POOL().map(furnTags);
  const okC = COLORS.filter((c) => P.filter((t) => t.colors.includes(c)).length >= 8 && P.filter((t) => t.colors.includes(c) && t.style === style).length >= 2);
  const like = { color: pk(okC.length ? okC : COLORS), style };
  if (!client.vip && must.length < 2 && rnd() < 0.35) must.push(pk(MUST_TYPES.filter((t) => !must.includes(t))));
  let dislike = null;
  if (client.clutter) dislike = { kind: 'clutter', v: 6, text: 'clutter (more than 6 pieces)' };
  else if (client.diff >= 2 && rnd() < 0.6) { const c = pk(COLORS.filter((x) => x !== like.color)); dislike = { kind: 'color', v: c, text: `anything ${c}` }; }
  const bonus = rnd() < 0.6 ? pk(BONUS) : null;
  return { client: client.id, must, like, dislike, bonus: bonus && bonus.id, min: 3 + client.diff, budget: client.budget };
}
// One special brief a day, the same for everyone, picked from the real date.
export function dailyBrief() {
  let h = 5; for (const ch of 'dz' + dayKey()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = seeded(h);
  const c = CLIENTS[Math.floor(rnd() * CLIENTS.length)];
  return { ...makeBrief(c, rnd), daily: true };
}
const clientOf = (b) => (b.client === VIP.id ? VIP : CLIENTS.find((c) => c.id === b.client));

export function catalogue(brief) {
  const all = POOL(); const n = 14 + 3 * lvl('choices');
  const own = (G.state.apartment && G.state.apartment.owned) || {};
  const mine = all.filter((f) => own[f.id] > 0);
  const pool = all;
  const take = [];
  const add = (list, k) => shuffle(list.filter((f) => !take.includes(f))).slice(0, k).forEach((f) => take.push(f));
  brief.must.forEach((t) => { add(mine.filter((f) => furnTags(f).type === t), 1); if (!take.some((f) => furnTags(f).type === t)) add(all.filter((f) => furnTags(f).type === t), 1); });
  const cheap = (l) => { const c = l.filter((f) => (f.hearts || 0) <= brief.budget / 3); return c.length >= 2 ? c : l; };
  add(cheap(pool.filter((f) => furnTags(f).colors.includes(brief.like.color) && furnTags(f).style === brief.like.style)), 3);
  add(cheap(pool.filter((f) => furnTags(f).colors.includes(brief.like.color))), 3);
  add(cheap(pool.filter((f) => furnTags(f).style === brief.like.style)), 2);
  if (brief.bonus === 'plants3') add(all.filter((f) => furnTags(f).type === 'plant'), 4);
  if (brief.bonus === 'lamps2') add(pool.filter((f) => furnTags(f).type === 'lamp'), 2);
  if (brief.bonus === 'rug') add(pool.filter((f) => furnTags(f).type === 'rug'), 1);
  add(pool, n - take.length);
  add(all, n - take.length);
  return shuffle(take.slice(0, n));
}

// ---------- the review ----------
// Six categories, each 0 to 1, with a comment. Weighted into 1-5 stars.
const CATS = [['must', 'Must-haves', 0.25], ['color', 'Colour', 0.15], ['style', 'Style', 0.15], ['cozy', 'Coziness', 0.15], ['layout', 'Layout', 0.15], ['dislike', 'Dislikes', 0.15]];
const SAY = {
  must: ['I asked for {x}... where is it?', 'Some of what I needed is here.', 'Everything I needed! Wonderful.'],
  color: ['Not really my colours.', 'A splash of {x}. Nice!', 'So much lovely {x}!'],
  style: ['Hmm, not quite my style.', 'A little bit {x}. I like it.', 'Perfectly {x}!'],
  cozy: ['It feels a bit chilly in here.', 'Quite snug!', 'I could nap here forever.'],
  layout: ['It feels empty, or a bit jumbled.', 'Nicely arranged.', 'Everything is in just the right place!'],
  dislike: ['Oh no, {x}! I did say...', 'Hmm, a little over budget.', 'Nothing I dislike. Thank you!'],
};
const tier = (v) => (v >= 0.85 ? 2 : v >= 0.45 ? 1 : 0);
export function review(brief, layout) {
  const ps = layout.pieces.map((p) => FURNITURE.find((f) => f.id === p.id)).filter(Boolean);
  const n = Math.max(1, ps.length); const T = ps.map(furnTags);
  const sc = {};
  sc.must = brief.must.length ? brief.must.filter((t) => T.some((x) => x.type === t)).length / brief.must.length : 1;
  sc.color = Math.min(1, T.filter((x) => x.colors.includes(brief.like.color)).length / Math.max(2, n * 0.5));
  sc.style = Math.min(1, T.filter((x) => x.style === brief.like.style).length / Math.max(2, n * 0.5));
  const lk = (k) => [layout.wall, layout.floor].filter((id) => hasWord(id, (k === 'c' ? LOOK_C[brief.like.color] : LOOK_S[brief.like.style]) || '')).length / 2;
  sc.color = Math.min(1, sc.color * 0.8 + lk('c') * 0.25); sc.style = Math.min(1, sc.style * 0.8 + lk('s') * 0.25);
  sc.cozy = Math.min(1, (T.reduce((a, x) => a + x.cozy, 0) / n) / 2.4 * 0.8 + (T.some((x) => x.type === 'rug') ? 0.1 : 0) + (T.some((x) => x.type === 'lamp') ? 0.1 : 0));
  // Layout: enough pieces, wall things up high, floor things lower down, and spread over the room.
  const rows = new Set(layout.pieces.map((p) => p.r)).size; const cols = new Set(layout.pieces.map((p) => p.c)).size;
  const right = layout.pieces.filter((p) => { const f = FURNITURE.find((x) => x.id === p.id); return f && (f.kind === 'wall' || furnTags(f).type === 'window' ? p.r === 0 : p.r > 0 || layout.h <= 1); }).length;
  sc.layout = ps.length ? Math.min(1, ps.length / brief.min) * 0.5 + (right / n) * 0.3 + Math.min(1, (rows + cols) / Math.min(6, layout.w + layout.h - 1)) * 0.2 : 0;
  const cost = ps.reduce((a, f) => a + (f.hearts || 0), 0);
  let bad = null;
  if (brief.dislike && brief.dislike.kind === 'clutter' && ps.length > brief.dislike.v) bad = 'clutter';
  if (brief.dislike && brief.dislike.kind === 'color' && T.some((x) => x.colors.includes(brief.dislike.v))) bad = brief.dislike.v;
  sc.dislike = bad ? 0 : cost > brief.budget ? 0.6 : 1;
  const total = CATS.reduce((a, [k, , w]) => a + sc[k] * w, 0);
  const stars = total >= 0.9 ? 5 : total >= 0.74 ? 4 : total >= 0.55 ? 3 : total >= 0.35 ? 2 : 1;
  const xs = { must: brief.must.map((t) => PLURAL[t]).join(' and '), color: brief.like.color, style: brief.like.style, dislike: bad || '' };
  const rows2 = CATS.map(([k, name]) => ({ k, name, v: sc[k], say: SAY[k][k === 'dislike' ? (bad ? 0 : cost > brief.budget ? 1 : 2) : tier(sc[k])].replace('{x}', xs[k] || '') }));
  const b = BONUS.find((x) => x.id === brief.bonus);
  return { stars, total, rows: rows2, bonus: !!(b && b.test(ps)), cost };
}

// ---------- star unlocks ----------
export const STAR_UNLOCKS = [[10, 'New client: Barnaby Bookworm'], [15, 'Roomier studio: +1 column'], [20, 'New client: Rosalind'], [25, 'VIP visits: Duchess Moolinda'], [30, "Designer's sketch easel (home item)"], [35, 'New client: Juniper'], [45, 'Blueprint grid wallpaper and herringbone floor'], [50, 'New client: Nova'], [60, 'Golden design award lamp and +1 row']];
export function gridSize(s = G.state) {
  const st = D().stars; const l = lvl('room');
  return { w: 4 + Math.min(l, 1) + (st >= 15 ? 1 : 0), h: 3 + (l >= 2 ? 1 : 0) + (st >= 60 ? 1 : 0) };
}

// ---------- drawing a room (editor and portfolio share this) ----------
const FDEF = (id) => FURNITURE.find((f) => f.id === id) || { w: 18, kind: 'floor' };
const zOf = (f, p) => f.kind === 'rug' ? 5 : f.kind === 'wall' ? 8 : 20 + Math.round(p.y * 2);
export function roomHTML(L, { cls = '', sel = -1 } = {}) {
  if (L.pieces.some((p) => p.x === undefined)) { // old portfolio rooms saved on the grid
    L = { ...L, pieces: L.pieces.map((p) => ({ ...p, x: ((p.c + 0.5) / L.w) * 100, y: p.r === 0 ? 45 : 62 + (p.r / L.h) * 38 })) };
  }
  const items = L.pieces.map((p, i) => { const f = FDEF(p.id);
    return `<div class="ritem${f.kind === 'rug' ? ' rug' : ''}${p.flip ? ' flip' : ''}${sel === i ? ' selected' : ''}" data-pi="${i}" style="left:${p.x}%;top:${p.y}%;width:${f.w}%;z-index:${zOf(f, p)}">${furnitureSVG(p.id, COWS)}</div>`; }).join('');
  return `<div class="dz-room2 ${cls}"><div class="room-wall wp-${L.wall}"></div><div class="room-floor fl-${L.floor}"></div><div class="room-items">${items}</div></div>`;
}
const BOX_SVG = `<svg viewBox="0 0 120 90"><ellipse cx="62" cy="84" rx="50" ry="6" fill="rgba(107,74,63,.18)"/><path d="M18 34h84v46H18z" fill="#e0a368" stroke="#6b4a3f" stroke-width="3" stroke-linejoin="round"/><path d="M18 34L6 18h46l8 16zM102 34l12-16H68l-8 16z" fill="#f0bb82" stroke="#6b4a3f" stroke-width="3" stroke-linejoin="round"/><path d="M48 34h24v20H48z" fill="#f7d9b0" stroke="#6b4a3f" stroke-width="2"/></svg>`;

function briefHTML(b, c) {
  const bonus = BONUS.find((x) => x.id === b.bonus);
  return `<div class="dz-top"><div class="dz-cow">${cowSVG(c, 'happy')}</div><div class="dz-say"><b>${esc(c.name)}</b>${c.vip ? ' <i class="dz-vip">VIP</i>' : ''}${b.daily ? ' <i class="dz-daily">Daily</i>' : ''}<small>"${esc(c.voice)}"</small>
    <div class="dz-brief"><span>✔ Must have: <b>${b.must.map((t) => esc(PLURAL[t])).join(', ')}</b></span><span>♥ Likes: <b>${esc(b.like.color)}</b> and <b>${esc(b.like.style)}</b> things</span>
    ${b.dislike ? `<span>✖ Dislikes: <b>${esc(b.dislike.text)}</b></span>` : lvl('hint') ? '<span>✖ Dislikes: nothing!</span>' : ''}<span>Budget: ${b.budget} ${'♥'} · At least ${b.min} pieces</span>${bonus ? `<span>★ Bonus: ${esc(bonus.text)}</span>` : ''}</div></div></div>`;
}

export function openRoomDesigner(onClose) {
  const api = shell('Room Designer', 'pieces', 'designBest', onClose);
  api.field.classList.add('dz-field');
  const home = () => {
    const s = G.state; const d = D();
    const daily = d.dailyDay !== dayKey();
    const nextU = STAR_UNLOCKS.find(([n]) => d.stars < n);
    card(api, `<h2>Room Designer</h2><p>Read the client's brief, design a whole room, then submit it for a review. More stars, more coins and tips!</p>
      <p class="small">Stars earned: <b>${d.stars}</b> · Rooms: <b>${d.rooms}</b> · Five-star rooms: <b>${d.fives}</b>${nextU ? `<br>Next unlock at ${nextU[0]} stars: ${esc(nextU[1])}` : ''}</p>
      <p class="small">${playsLine('design')}</p>`, () => start(null), '▶ Start');
    const row = api.msg.querySelector('.sub-row');
    row.innerHTML = `<button class="pill" data-ups>⬆ Upgrades</button><button class="pill" data-daily ${daily ? '' : 'disabled'}>${daily ? '⭐ Daily' : 'Daily ✓'}</button><button class="pill" data-port>Portfolio</button>`;
    row.querySelector('[data-daily]').onclick = () => { api.msg.innerHTML = ''; start(dailyBrief()); };
    row.querySelector('[data-port]').onclick = () => portfolio();
    row.querySelector('[data-ups]').onclick = () => upgrades();
    row.insertAdjacentHTML('beforeend', '<button class="pill" data-coll>Collections</button>');
    row.querySelector('[data-coll]').onclick = () => {
      const d2 = D();
      api.msg.innerHTML = `<div class="stack-card dz-port dz-coll"><h2>Style collections</h2><p class="small">Use ${COLL_N} different pieces of a style in your rooms to unlock a secret wallpaper and floor.</p>${DZ_STYLES.map((st) => { const n = Math.min(COLL_N, ((d2.coll || {})[st] || []).length); return `<div class="row"><div class="grow"><div class="name">${st[0].toUpperCase() + st.slice(1)} ${n >= COLL_N ? '✓' : ''}</div><i class="dz-bar"><span style="width:${n / COLL_N * 100}%"></span></i></div><small>${n}/${COLL_N}</small></div>`; }).join('')}<button class="pill go big-go" data-back>Back</button></div>`;
      api.msg.querySelector('[data-back]').onclick = () => home();
    };
  };
  const upgrades = () => {
    const s = G.state;
    const ups = DESIGN_UPS.map((u) => { const l = lvl(u.id); const c = upCost(u, l);
      return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>Lv ${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}</div></div>${l >= u.max ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-dup="${u.id}" ${s.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }).join('');
    api.msg.innerHTML = `<div class="stack-card"><h2>Upgrades</h2><p class="small">You have ${money(s.money)}</p><div class="dz-ups">${ups}</div><button class="pill go big-go" data-back>Back</button></div>`;
    api.msg.querySelector('.dz-ups').onclick = (e) => { const b = e.target.closest('[data-dup]'); if (b && !b.disabled && buyUp(b.dataset.dup)) upgrades(); };
    api.msg.querySelector('[data-back]').onclick = () => home();
  };
  const portfolio = () => {
    const d = D();
    api.msg.innerHTML = `<div class="stack-card dz-port"><h2>Portfolio</h2><p class="small">Your best five-star rooms.</p>${d.portfolio.length ? d.portfolio.map((L) => `<div class="dz-port-item">${roomHTML(L, { cls: 'mini' })}<small>${esc(L.name)} · ${'★'.repeat(5)} · ${esc(L.date)}</small></div>`).join('') : '<p>No five-star rooms yet. You can do it!</p>'}<button class="pill go big-go" data-back>Back</button></div>`;
    api.msg.querySelector('[data-back]').onclick = home;
  };
  const start = (fixed) => {
    if (!usePlay(api, 'design')) return;
    const d = D();
    const stars = d.stars;
    const client = fixed ? clientOf(fixed) : (stars >= VIP.unlock && Math.random() < VIP_CHANCE ? VIP : pick(openClients(stars)));
    const brief = fixed || makeBrief(client);
    const items = catalogue(brief);
    const { w, h } = gridSize();
    const a = G.state.apartment;
    const L = { w, h, wall: a.wallpaper, floor: a.floor, pieces: [] };
    const golden = !brief.daily && Math.random() < 0.1;
    const rare = golden ? (() => { const gs = FURNITURE.filter((f) => f.gift); const un = gs.filter((f) => !G.state.apartment.owned[f.id]); return pick(un.length ? un : gs); })() : null;
    if (rare) items.splice(Math.floor(Math.random() * items.length), 0, rare);
    const queue = items.slice(); let hand = null; let tossed = 0; let sel = -1; let pop = false;
    const perfect = new Set(lvl('hint') >= 2 ? items.filter((f) => furnTags(f).colors.includes(brief.like.color) && furnTags(f).style === brief.like.style).slice(0, 3).map((f) => f.id) : []);
    const draw = () => {
      api.setScore(L.pieces.length);
      const cost = L.pieces.reduce((s2, p) => s2 + (FDEF(p.id).hearts || 0), 0);
      const sp = L.pieces[sel];
      const tip = sp ? `<button class="pill small" data-flip>↔ Flip</button><button class="pill small" data-remove>📦 Back</button>` : '';
      api.field.innerHTML = `${briefHTML(brief, client).replace('</div><div class="dz-say">', `<div class="dz-spent ${cost > brief.budget ? 'over' : ''}">Spent<b>${cost}/${brief.budget} ♥</b></div></div><div class="dz-say">`)}${lvl('hint') ? `<p class="dz-hintline">💡 Loves <b>${esc(client.styles.join(' and '))}</b> rooms</p>` : ''}
        ${roomHTML(L, { sel })}
        <div class="dz-looks">${[['wall', WALLPAPERS, a.ownedWalls, '🖼'], ['floor', FLOORS, a.ownedFloors, '🟫']].map(([k, list, own, lab]) => `<label><small>${lab}</small><select data-${k} aria-label="${k === 'wall' ? 'Wallpaper' : 'Floor'}">${list.filter((it) => own.includes(it.id) || !(it.fair || it.rareCow || it.spirit || it.dzprize || it.town)).map((it) => `<option value="${it.id}" ${it.id === L[k] ? 'selected' : ''}>${lookMatch(it.id, brief.like.color, brief.like.style) ? '✨ ' : ''}${esc(it.name)}</option>`).join('')}</select></label>`).join('')}</div>
        <div class="dz-unpack"><button class="dz-box ${queue.length ? '' : 'empty'} ${golden ? 'gold' : ''}" data-box aria-label="Open the box">${BOX_SVG}<b>${golden ? '✨ ' : ''}${queue.length} left</b></button>
        ${sp ? `<div class="dz-tools">${tip}</div>` : hand ? `<div class="dz-hand ${pop ? 'pop' : ''}">${perfect.has(hand.id) ? '<i class="dz-hint">✨</i>' : ''}${furnitureSVG(hand.id, COWS)}<div class="dz-hinfo"><span>${esc(hand.name)}</span><small>${hand.hearts || 0} ♥ · drag or tap the room</small><div class="dz-handbtns"><button class="pill small" data-putback>Later</button><button class="pill small" data-toss>🗑 Toss</button></div></div></div>` : `<p class="dz-hintline">${queue.length ? '👈 Tap the box to unpack' : 'All unpacked! Tap Submit.'}</p>`}</div>`;
      pop = false;
      bar.innerHTML = `<button class="pill go dz-done" ${L.pieces.length ? '' : 'disabled'}>✔ Submit</button>`;
    };
    const bar = document.createElement('div'); bar.className = 'dz-bar2'; api.wrap.querySelector('.stack-best').before(bar);
    bar.onclick = (e) => { const b = e.target.closest('.dz-done'); if (b && !b.disabled) finish(); };
    const place = (p, e) => {
      const r = api.field.querySelector('.dz-room2').getBoundingClientRect(); const f = FDEF(p.id);
      p.x = Math.round(Math.min(100 - f.w / 2, Math.max(f.w / 2, ((e.clientX - r.left) / r.width) * 100)));
      p.y = Math.round(Math.min(f.kind === 'wall' ? 58 : 98, Math.max(f.kind === 'wall' ? 12 : 68, ((e.clientY - r.top) / r.height) * 100)));
      p.c = Math.min(L.w - 1, Math.floor((p.x / 100) * L.w)); p.r = p.y < 60 ? 0 : Math.min(L.h - 1, 1 + Math.floor(((p.y - 60) / 40) * (L.h - 1)));
    };
    let drag = null; let noClick = false;
    api.field.onpointerdown = (e) => {
      const hd = e.target.closest('.dz-hand'); const it = e.target.closest('.dz-room2 [data-pi]');
      if ((!hd && !it) || e.target.closest('button')) return;
      drag = { pi: it ? +it.dataset.pi : -1, id: it ? L.pieces[+it.dataset.pi].id : hand.id, sx: e.clientX, sy: e.clientY, g: null };
    };
    api.field.onpointermove = (e) => {
      if (!drag) return;
      if (!drag.g && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8) return;
      if (!drag.g) { drag.g = document.createElement('div'); drag.g.className = 'dz-ghost'; drag.g.innerHTML = furnitureSVG(drag.id, COWS); drag.g.style.width = (api.field.querySelector('.dz-room2').offsetWidth * FDEF(drag.id).w / 100) + 'px'; document.body.appendChild(drag.g); }
      drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px'; e.preventDefault();
    };
    api.field.onpointerup = api.field.onpointercancel = (e) => {
      if (!drag) return; const d0 = drag; drag = null; if (!d0.g) return;
      d0.g.remove(); noClick = true; setTimeout(() => { noClick = false; }, 50);
      const r = api.field.querySelector('.dz-room2').getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      if (d0.pi >= 0) place(L.pieces[d0.pi], e); else { const p = { id: hand.id, flip: false }; place(p, e); L.pieces.push(p); hand = null; }
      sel = -1; play('pat'); draw();
    };
    api.field.onchange = (e) => { if (e.target.dataset.wall !== undefined) L.wall = e.target.value; if (e.target.dataset.floor !== undefined) L.floor = e.target.value; draw(); };
    api.field.onclick = (e) => {
      if (noClick) return;
      const it = e.target.closest('[data-pi]');
      if (it) { sel = sel === +it.dataset.pi ? -1 : +it.dataset.pi; play('tap'); draw(); return; }
      if (e.target.closest('.dz-room2')) {
        if (L.pieces[sel]) { place(L.pieces[sel], e); sel = -1; play('pat'); }
        else if (hand) { const p = { id: hand.id, flip: false }; place(p, e); L.pieces.push(p); hand = null; play('pat'); }
        draw(); return;
      }
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.box !== undefined) { if (!hand && queue.length) { hand = queue.shift(); sel = -1; pop = true; play('bell'); } draw(); return; }
      if (b.dataset.toss !== undefined && hand) { hand = null; tossed += 1; d.tossed = (d.tossed || 0) + 1; play('tap'); draw(); return; }
      if (b.dataset.putback !== undefined && hand) { queue.push(hand); hand = null; draw(); return; }
      const sp = L.pieces[sel];
      if (b.dataset.flip !== undefined && sp) { sp.flip = !sp.flip; draw(); return; }
      if (b.dataset.remove !== undefined && sp) { L.pieces.splice(sel, 1); queue.unshift(FDEF(sp.id)); sel = -1; draw(); return; }
      if (b.classList.contains('dz-done')) finish();
    };
    const finish = () => {
      bar.remove(); api.field.onclick = null; api.field.onchange = null; api.field.onpointerdown = api.field.onpointermove = api.field.onpointerup = api.field.onpointercancel = null;
      const R = review(brief, L); const stars = R.stars;
      d.rooms += 1; d.stars += stars;
      if (stars === 5) { d.fives += 1; d.streak += 1; d.bestStreak = Math.max(d.bestStreak, d.streak); } else d.streak = 0;
      d.clients[client.id] = (d.clients[client.id] || 0) + 1;
      if (client.vip && stars >= 4) d.vips += 1;
      if (R.bonus) d.bonuses += 1;
      if (brief.daily) { d.dailyDay = dayKey(); d.dailies += 1; }
      if (stars === 5) { d.portfolio.unshift({ ...L, pieces: L.pieces.map((p) => ({ ...p })), name: client.name, date: dayKey() }); d.portfolio = d.portfolio.slice(0, 12); }
      const size = (L.w * L.h) / 12;
      const got = []; const own = G.state.apartment.owned; const A = G.state.apartment;
      const give = (id) => { const f = FURNITURE.find((x) => x.id === id); if (f && !own[id]) { own[id] = 1; got.push(f.name); } };
      if (stars >= 4) { d.happy[client.id] = (d.happy[client.id] || 0) + 1; const hv = d.happy[client.id]; if (hv === 3 || hv === 5) give(`dzg-${client.id}-${hv === 3 ? 1 : 2}`); }
      const PT = L.pieces.map((p) => furnTags(FDEF(p.id)));
      if (stars === 5 && L.pieces.length <= 4) d.minimal += 1;
      if (PT.length >= 3 && PT[0].colors.some((c) => PT.every((t) => t.colors.includes(c)))) d.matchy += 1;
      for (const p of L.pieces) { const st2 = furnTags(FDEF(p.id)).style; if (!DZ_STYLES.includes(st2)) continue; const c2 = d.coll[st2] = d.coll[st2] || []; if (!c2.includes(p.id)) c2.push(p.id);
        if (c2.length >= COLL_N && !A.ownedWalls.includes('dzw-' + st2)) { A.ownedWalls.push('dzw-' + st2); A.ownedFloors.push('dzf-' + st2); got.push(`${st2} studio wallpaper and floor`); } }
      if (golden) { d.golds += 1; if (L.pieces.some((p) => p.id === rare.id)) give(rare.id); }
      const mult = (golden ? 2 : 1) * (1 + 0.1 * lvl('mult')) * (client.vip ? 2 : 1) * (brief.daily ? 1.5 : 1) * (stars === 5 ? 1.25 : 1);
      const score = Math.round(STAR_SCORE[stars - 1] * size);
      const out = reward('design', score, mult);
      api.setBest(G.state.games.designBest || 0);
      let extra = 0;
      const base = score * E.activeMoneyPerMinute(G.state) * 0.5;
      if (stars >= 4) extra += base * (stars === 5 ? 0.2 : 0.1) * (1 + 0.1 * lvl('tips'));
      if (R.bonus) extra += base * 0.15;
      extra = Math.round(extra);
      if (extra > 0) earn(extra);
      const before = d.stars - stars; const newU = STAR_UNLOCKS.filter(([n]) => before < n && d.stars >= n).map(([, t]) => t);
      if (stars >= 4) { play('yay'); confetti(stars === 5 ? 70 : 35); }
      save(); changed('money');
      card(api, `<div class="dz-cow big">${cowSVG(client, stars >= 3 ? 'happy' : 'normal')}</div><h2>${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</h2>
        <div class="dz-review">${R.rows.map((x) => `<div><b>${x.name}</b><i class="dz-bar"><span style="width:${Math.round(x.v * 100)}%"></span></i><small>"${esc(x.say)}"</small></div>`).join('')}</div>
        <p>"${esc(REACT[stars - 1])}"</p>${out.html}${extra ? `<p class="small">Tips${R.bonus ? ' and bonus goal' : ''}: <b>${money(extra)}</b>!</p>` : ''}${stars === 5 ? '<p class="small">Perfect! +25% bonus, and the room was added to your Portfolio.</p>' : ''}${client.vip ? '<p class="small">VIP client: double rewards!</p>' : ''}${brief.daily ? '<p class="small">Daily challenge: +50% rewards!</p>' : ''}
        ${golden ? '<p class="small dz-gold">✨ Golden box: double rewards!</p>' : ''}${got.length ? `<p class="small dz-gold">🎁 New for your apartment: ${got.map(esc).join(', ')}</p>` : ''}
        ${newU.length ? `<p class="small"><b>Unlocked:</b> ${newU.map(esc).join(', ')}</p>` : ''}<p class="small">${playsLine('design')}</p>`, () => home(), 'Back');
    };
    draw();
  };
  home();
}
const STAR_SCORE = [4, 8, 12, 17, 22];
const COLL_N = 10;
// Wallpaper and floor vibes, matched by words in their ids.
const LOOK_C = { pink: 'blush strawberry pink cherry watermelon polka', yellow: 'butter lemon marigold honey goldleaf', red: 'cherry strawberry watermelon tartan', green: 'mint orchard wildflower picnic', blue: 'sky blue clouds', purple: 'lavender katrina galaxy moonmilk duskwing stardust', brown: 'honey oak walnut ebony honeycomb herring cosy', white: 'cream white grey clouds' };
const LOOK_S = { cosy: 'cream honey oak walnut tartan carpet cosy', floral: 'wildflower petalwood orchard floral marigold', fruity: 'strawberry lemon watermelon cherry orchard fruity', cute: 'polka gingham checker pink cute bunting ribbon', dreamy: 'clouds lavender sky moonmilk dreamy puffscale', fancy: 'damask stripes goldleaf herring fancy ebony', starry: 'stars galaxy stardust starry duskwing', spooky: 'katrina spooky hexie ebony' };
const hasWord = (id, words) => words.split(' ').some((w) => w && id.includes(w));
const lookMatch = (id, c, st) => hasWord(id, LOOK_C[c] || '') || hasWord(id, LOOK_S[st] || '');
const REACT = ['Hmm... it is a room!', 'A good start. Maybe next time?', 'Nice! I like some of this.', 'Ooh, I love it!', 'It is PERFECT! Moo-velous!'];

// Room Designer: a cow asks for a room ("I like pink and comfy seats"). Pick furniture to fill the room,
// then she rates it 1 to 5 stars. Uses the same daily plays and payout scale as the other games.
import { G, save, changed, earn, E } from './game.js?v=202612062056';
import { COWS, FURNITURE } from './data.js?v=202612062056';
import { cowSVG, furnitureSVG } from './art.js?v=202612062056';
import { money, esc, confetti } from './ui.js?v=202612062056';
import { play } from './audio.js?v=202612062056';
import { shell, card, usePlay, reward, playsLine } from './minigames.js?v=202612062056';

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
const SET_COLORS = { banana: ['yellow'], orchard: ['red', 'green'], peach: ['pink'], strawberry: ['pink', 'red'], blueberry: ['blue'], katrina: ['purple'], cosycow: ['white', 'brown'], bookish: ['brown'], dreamy: ['purple', 'blue'], stargazer: ['blue', 'yellow'], rainbow: ['pink', 'yellow', 'blue', 'green', 'purple', 'red'], golden: ['yellow'], cafe: ['brown'], frost: ['blue', 'white'], cottage: ['green', 'brown'], clinic: ['white', 'pink'], floral: ['pink', 'yellow'] };
const SET_STYLE = { banana: 'fruity', orchard: 'fruity', peach: 'fruity', strawberry: 'fruity', blueberry: 'fruity', katrina: 'spooky', cosycow: 'cosy', bookish: 'cosy', cafe: 'cosy', cottage: 'cosy', dreamy: 'starry', stargazer: 'starry', rainbow: 'dreamy', golden: 'fancy', frost: 'dreamy', clinic: 'cute', floral: 'floral', plushies: 'cute', keepsakes: 'fancy' };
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
  const out = { type, colors: colors.length ? colors : ['brown'], style };
  tagCache.set(f.id, out);
  return out;
}

// ---------- upgrades (bought with coins) ----------
export const DESIGN_UPS = [
  { id: 'room', name: 'Bigger room', what: (l) => `${3 + l} furniture spots (more spots, bigger rewards)`, max: 2, base: 1500, mult: 1.6 },
  { id: 'hint', name: 'Designer eye', what: (l) => (l ? `${l} perfect pick${l === 1 ? '' : 's'} sparkle` : 'No hints yet'), max: 2, base: 1200, mult: 1.5 },
  { id: 'tips', name: 'Charm school', what: (l) => `4 and 5 star tips +${l * 10}%`, max: 3, base: 1000, mult: 1.5 },
  { id: 'mult', name: 'Famous designer', what: (l) => `Rewards +${l * 10}%`, max: 3, base: 2000, mult: 1.5 },
];
const upCost = (u, l) => Math.round(u.base * Math.pow(u.mult, l) / 50) * 50;
const D = () => G.state.games.design;
const lvl = (id) => D().up[id] || 0;

function buyUp(id) {
  const s = G.state; const u = DESIGN_UPS.find((x) => x.id === id); const l = lvl(id);
  if (!u || l >= u.max || s.money < upCost(u, l)) return false;
  s.money -= upCost(u, l); D().up[id] = l + 1;
  play('yay'); save(); changed('money');
  return true;
}

// ---------- a round ----------
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Every regular furniture piece can show up (secret and locked prize items stay a surprise).
const POOL = () => FURNITURE.filter((f) => !f.starter && !f.secret && !f.hideUntil && !f.flower);
const PREF_WORD = { 'comfy seat': 'comfy seats', bed: 'beds', lamp: 'lamps', rug: 'rugs', table: 'tables', storage: 'bookshelves and cupboards', plant: 'plants and flowers', window: 'windows', 'cute thing': 'cute little things', 'wall art': 'things on the wall', 'pet bed': 'pet beds' };
const matches = (f, p) => { const t = furnTags(f); return (p.kind === 'color' ? t.colors.includes(p.v) : p.kind === 'style' ? t.style === p.v : t.type === p.v) ? 1 : 0; };
const prefText = (p) => (p.kind === 'color' ? p.v : p.kind === 'style' ? `${p.v} things` : PREF_WORD[p.v] || p.v);

function makeRound(spots) {
  const pool = POOL();
  for (let tries = 0; tries < 40; tries++) {
    const a = pick(pool); const ta = furnTags(a);
    const second = pick(pool.filter((f) => f !== a)); const tb = furnTags(second);
    // Two different kinds of wish: colour + type, or style + type, or colour + style.
    const combos = [[{ kind: 'color', v: pick(ta.colors) }, { kind: 'type', v: tb.type }], [{ kind: 'style', v: ta.style }, { kind: 'type', v: tb.type }], [{ kind: 'color', v: pick(ta.colors) }, { kind: 'style', v: tb.style }]];
    const prefs = pick(combos);
    const both = pool.filter((f) => matches(f, prefs[0]) && matches(f, prefs[1]));
    const one = pool.filter((f) => matches(f, prefs[0]) + matches(f, prefs[1]) === 1);
    if (both.length < 2 || one.length < spots) continue;
    const take = [...shuffle(both).slice(0, Math.min(both.length, spots)), ...shuffle(one).slice(0, spots + 1)];
    const rest = shuffle(pool.filter((f) => !take.includes(f))).slice(0, 12 - take.length);
    return { prefs, items: shuffle([...take, ...rest]).slice(0, 12), cow: pick(COWS) };
  }
  return null;
}

// Stars: each spot can earn 2 points (one per wish it matches). Empty spots earn nothing.
export function rate(items, prefs, spots) {
  const pts = items.reduce((a, f) => a + matches(f, prefs[0]) + matches(f, prefs[1]), 0);
  return Math.max(1, Math.min(5, 1 + Math.floor((4 * pts) / (2 * spots) + 0.25)));
}
const STAR_SCORE = [4, 8, 12, 17, 22];
const REACT = ['Hmm... it is a room!', 'A good start. Maybe next time?', 'Nice! I like some of this.', 'Ooh, I love it!', 'It is PERFECT! Moo-velous!'];

export function openRoomDesigner(onClose) {
  const api = shell('Room Designer', 'in room', 'designBest', onClose);
  const home = () => {
    const s = G.state; const d = D();
    const ups = DESIGN_UPS.map((u) => { const l = lvl(u.id); const c = upCost(u, l);
      return `<div class="row"><div class="grow"><div class="name">${esc(u.name)} <small>Lv ${l}/${u.max}</small></div><div class="sub">${esc(u.what(l))}</div></div>${l >= u.max ? '<button class="buy" disabled>Max</button>' : `<button class="buy pink" data-dup="${u.id}" ${s.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }).join('');
    card(api, `<h2>Room Designer</h2><p>A cow tells you what she likes. Fill her room with matching furniture and she rates it from 1 to 5 stars. More stars, more coins and tips!</p>
      <p class="small">Rooms designed: <b>${d.rooms}</b> &middot; Five-star rooms: <b>${d.fives}</b></p><div class="dz-ups">${ups}</div><p class="small">${playsLine('design')}</p>`, () => start(), 'Meet a customer');
    api.msg.querySelector('.dz-ups').onclick = (e) => { const b = e.target.closest('[data-dup]'); if (b && !b.disabled && buyUp(b.dataset.dup)) home(); };
  };
  const start = () => {
    if (!usePlay(api, 'design')) return;
    const spots = 3 + lvl('room');
    const r = makeRound(spots);
    if (!r) { home(); return; }
    const chosen = [];
    const hints = new Set(r.items.filter((f) => matches(f, r.prefs[0]) && matches(f, r.prefs[1])).slice(0, lvl('hint')).map((f) => f.id));
    const draw = () => {
      api.setScore(chosen.length + '/' + spots);
      api.field.innerHTML = `<div class="dz-top"><div class="dz-cow">${cowSVG(r.cow, 'happy')}</div><div class="dz-say">"I like <b>${esc(prefText(r.prefs[0]))}</b> and <b>${esc(prefText(r.prefs[1]))}</b>!"<small>${esc(r.cow.name)}</small></div></div>
        <div class="dz-room">${Array.from({ length: spots }, (_, i) => chosen[i] ? `<button class="dz-spot full" data-un="${i}">${furnitureSVG(chosen[i].id, COWS)}</button>` : '<div class="dz-spot"></div>').join('')}</div>
        <div class="dz-grid">${r.items.map((f) => `<button class="dz-item ${chosen.includes(f) ? 'on' : ''}" data-it="${f.id}" ${!chosen.includes(f) && chosen.length >= spots ? 'disabled' : ''}>${hints.has(f.id) ? '<i class="dz-hint">✨</i>' : ''}${furnitureSVG(f.id, COWS)}<span>${esc(f.name)}</span></button>`).join('')}</div>
        <button class="pill go dz-done" ${chosen.length ? '' : 'disabled'}>Show ${esc(r.cow.name)} the room!</button>`;
    };
    api.field.onclick = (e) => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.it) { const f = r.items.find((x) => x.id === b.dataset.it); const k = chosen.indexOf(f); if (k >= 0) chosen.splice(k, 1); else if (chosen.length < spots) chosen.push(f); play('tap'); draw(); }
      else if (b.dataset.un) { chosen.splice(+b.dataset.un, 1); draw(); }
      else if (b.classList.contains('dz-done')) finish();
    };
    const finish = () => {
      api.field.onclick = null;
      const stars = rate(chosen, r.prefs, spots);
      const d = D(); d.rooms += 1; d.stars += stars; if (stars === 5) d.fives += 1;
      const score = Math.round(STAR_SCORE[stars - 1] * (spots / 3));
      const out = reward('design', score, 1 + 0.1 * lvl('mult'));
      api.setBest(G.state.games.designBest || 0);
      let tipHTML = '';
      if (stars >= 4) {
        const tip = Math.round(score * E.activeMoneyPerMinute(G.state) * 0.5 * (stars === 5 ? 0.2 : 0.1) * (1 + 0.1 * lvl('tips')));
        if (tip > 0) { earn(tip); tipHTML = `<p class="small">${esc(r.cow.name)} left a tip: <b>${money(tip)}</b>!</p>`; }
      }
      if (stars >= 4) { play('yay'); confetti(stars === 5 ? 70 : 35); }
      save(); changed('money');
      card(api, `<div class="dz-cow big">${cowSVG(r.cow, stars >= 3 ? 'happy' : 'normal')}</div><h2>${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</h2>
        <p>"${esc(REACT[stars - 1])}"</p>${out.html}${tipHTML}<p class="small">${playsLine('design')}</p>`, () => home(), 'Back');
    };
    draw();
  };
  home();
}

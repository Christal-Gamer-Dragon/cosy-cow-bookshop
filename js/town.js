// Town projects: big coin goals that fix up the street, one at a time. Each one appears on the
// town map for good and brings a perk. They unlock once 5 bookshop shelves are open and a flower
// has been sold, and they are kept through Book Fairs.
import { G, save, changed, E } from './game.js?v=202612102351';
import { esc, money, ico, openModal, closeModal, toast, confetti } from './ui.js?v=202612102351';
import { play } from './audio.js?v=202612102351';
import { openTea } from './teahouse.js?v=202612102351';

export const PROJECTS = [
  { id: 'fountain', name: 'Fountain square', icon: '⛲', bg: '#d6ecff', cost: 50000, stages: ['Scaffolding', 'Stonework', 'Water on'],
    perk: 'Every shop sells for 5% more, and ducks gather: every 5th pat gives a bonus heart.' },
  { id: 'tea', name: 'The tea house', icon: '🍵', bg: '#dff3e4', cost: 150000, stages: ['Foundations', 'Walls and windows', 'Open for tea'],
    perk: 'A new business to run! Serve Coffee Rush drinks to cows all day, even while you are away.' },
  { id: 'library', name: 'Library annex', icon: '📚', bg: '#ffe3ec', cost: 200000, stages: ['Foundations', 'Shelves in', 'Reading lamps on'],
    perk: 'Books sell for 10% more, and storytime brings 2 more cows every time.' },
  { id: 'bandstand', name: 'Park bandstand', icon: '🎶', bg: '#fff3d6', cost: 300000, stages: ['Platform', 'Roof and lights', 'First concert'],
    perk: 'Flowers and pets sell for 10% more, and the park toy basket fills 25% faster.' },
  { id: 'clock', name: 'Clock tower', icon: '🕰️', bg: '#ece4fb', cost: 500000, stages: ['Scaffolding', 'Brickwork', 'The bells ring'],
    perk: 'The town\'s crown jewel: the Milk Churn holds 4 more hours and fills a little faster.' },
];
export const UNLOCK_SHELVES = 5;
const town = (s = G.state) => { if (!s.town || typeof s.town !== 'object') s.town = { active: 'fountain', paid: {}, built: {} }; s.town.paid = s.town.paid || {}; s.town.built = s.town.built || {}; return s.town; };
export const projectsOpen = (s = G.state) => E.unlockedShelves(s).length >= UNLOCK_SHELVES && (s.fshop.sold || 0) >= 1;
export const activeProject = (s = G.state) => PROJECTS.find((p) => !town(s).built[p.id]) || null;
export const isBuilt = (id, s = G.state) => !!town(s).built[id];
export const progress = (p, s = G.state) => Math.min(1, (town(s).paid[p.id] || 0) / p.cost);
export const stageOf = (p, s = G.state) => { const f = progress(p, s); return f >= 1 ? 3 : f >= 2 / 3 ? 2 : f >= 1 / 3 ? 1 : 0; };

function contribute(amount) {
  const s = G.state; const p = activeProject(s); if (!p) return;
  const t = town(s); const left = p.cost - (t.paid[p.id] || 0);
  const n = Math.min(Math.floor(amount), left, Math.floor(s.money));
  if (n <= 0) return;
  const before = stageOf(p, s);
  s.money -= n; t.paid[p.id] = (t.paid[p.id] || 0) + n;
  play('coin');
  if (t.paid[p.id] >= p.cost) {
    t.built[p.id] = Date.now();
    if (p.id === 'tea') openTea();
    save(); changed('money'); changed('all');
    play('yay'); confetti(90);
    openModal(`<div class="proj-done">${p.icon}</div><h2>${esc(p.name)} is finished!</h2><p style="text-align:center">${esc(p.perk)}</p><p class="small" style="text-align:center">Find it on the town map.</p><div class="btns"><button class="pill go" id="projOk">Hooray!</button></div>`);
    document.querySelector('#projOk').onclick = closeModal;
    return;
  }
  const after = stageOf(p, s);
  save(); changed('money');
  openProjects();
  if (after > before) toast(`${p.icon} <b>${esc(p.name)}</b>: ${esc(p.stages[after - 1])} done!`, 3000);
}

export function openProjects() {
  const s = G.state; const t = town(s); const act = activeProject(s); const open = projectsOpen(s);
  const rows = PROJECTS.map((p) => {
    const done = !!t.built[p.id]; const cur = act === p; const f = progress(p, s); const st = stageOf(p, s);
    const left = p.cost - (t.paid[p.id] || 0);
    const step = Math.max(1000, Math.round(p.cost / 10 / 100) * 100);
    return `<div class="proj ${done ? 'done' : cur && open ? 'cur' : 'lock'}"><span class="proj-ico" style="background:${p.bg}">${p.icon}</span><div class="grow">
      <b>${esc(p.name)}</b><div class="sub">${esc(p.perk)}</div>
      <i class="proj-bar"><span style="width:${Math.round(f * 100)}%"></span></i>
      <div class="proj-stages">${p.stages.map((x, i) => `<span class="${st > i ? 'on' : ''}">${esc(x)}</span>`).join('')}</div>
      ${done ? '<span class="secret-tag">Built ✓</span>' : cur && open ? `<div class="proj-btns"><span>${money(t.paid[p.id] || 0)} of ${money(p.cost)}</span>
        <button class="buy" data-give="${step}" ${s.money < 1 ? 'disabled' : ''}>+ ${ico('coin')} ${money(Math.min(step, left))}</button>
        <button class="buy pink" data-give="all" ${s.money < 1 ? 'disabled' : ''}>Give all I can</button></div>` : `<small>${ico('coin')} ${money(p.cost)}</small>`}
    </div></div>`;
  }).join('');
  const m = openModal(`<h2>🏗️ Town projects</h2>
    <p class="small" style="text-align:center">Put spare coins into fixing up the street. Each project appears on the town map for good, and stays through Book Fairs.</p>
    ${open ? '' : `<p class="hint" style="text-align:center">🔒 Projects open once your bookshop has ${UNLOCK_SHELVES} shelves (${E.unlockedShelves(s).length} now) and you have sold a flower in the Flower Shop${(s.fshop.sold || 0) >= 1 ? ' ✓' : ''}.</p>`}
    ${rows}<p class="hint" style="text-align:center">One project at a time. The next one starts when the last is finished.</p>
    <div class="btns"><button class="pill" id="projClose">Close</button></div>`);
  m.querySelector('#projClose').onclick = closeModal;
  m.querySelectorAll('[data-give]').forEach((b) => { b.onclick = () => contribute(b.dataset.give === 'all' ? G.state.money : +b.dataset.give); });
}

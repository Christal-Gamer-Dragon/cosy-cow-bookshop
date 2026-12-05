// First-time directions for each mini game, shown automatically once and again from the "?" button.
import { G, save } from './game.js?v=202612051958';

const HELP = {
  match: { title: 'How to play Cake Match', steps: [
    ['👆', 'Swap two cakes', 'Drag a cake onto its neighbour (or tap one, then the other) to line up <b>3 or more</b> of the same treat.'],
    ['🎯', 'Finish the goal', 'The goal is at the top: points, treats to collect, frosting to scrape or a boss to beat. Watch your <b>moves</b>!'],
    ['✨', 'Make special cakes', '<b>4 in a row</b> makes a striped cake that clears a line. An <b>L or T</b> makes a cherry bomb. <b>5 in a row</b> makes a sprinkle donut that clears every cake of one kind.'],
    ['💣', 'Power-ups', 'Buy power-ups with coins on the level screen, then tap them in the tray under the board.'],
    ['⭐', 'Earn stars', 'Leftover moves become bonus points. Score high for 3 stars. There are 120 levels, with a boss cake every 10!'],
  ] },
  gift: { title: 'How to play Gift Wrap', steps: [
    ['📖', 'Read the riddle', 'A cow tells you what kind of book they want.'],
    ['👆', 'Drag the book in', 'Drag the book that fits the riddle into the open box, then drag in some tissue paper.'],
    ['📦', 'Close the box', 'Tap the box to pop the lid on.'],
    ['🎀', 'Wrap and bow', 'Drag on the paper and bow the cow hints at. All four right makes a <b>Perfect gift</b>!'],
    ['🪙', 'Tips and upgrades', 'Cows leave tips. Spend them on new papers, bows and upgrades at the wrapping table.'],
  ] },
  stack: { title: 'How to play Book Stack', steps: [
    ['👆', 'Tap to drop', 'A book slides back and forth. Tap anywhere to drop it onto the pile.'],
    ['📏', 'Line it up', 'Any part hanging over the edge falls off, so the next book gets smaller.'],
    ['🏆', 'Go for your best', 'Every book stacked earns rewards. Beat your best score for a bonus!'],
  ] },
  coffee: { title: 'How to play Coffee Rush', steps: [
    ['🐮', 'Read the order', 'Each cow shows the drink they want in their bubble.'],
    ['☕', 'Make the drink', 'Tap the ingredients in the right order, add latte art for extra tips, then tap <b>Serve</b>.'],
    ['⏱️', 'Beat the day', 'Serve enough cows to open the next day. Pick Relaxed mode if you would rather have no timer.'],
    ['💖', 'Regulars and upgrades', 'Regulars with a favourite order tip double. Spend tips on café upgrades.'],
  ] },
};

export function showHelp(wrap, key, onDone) {
  const h = HELP[key];
  if (!h) return;
  const ov = document.createElement('div');
  ov.className = 'help-ov';
  ov.innerHTML = `<div class="help-card"><h2>${h.title}</h2><div class="help-steps">${h.steps.map(([e, b, t], i) => `<div class="help-step" style="animation-delay:${i * 0.08}s"><span class="help-ico">${e}</span><div><b>${b}</b><br>${t}</div></div>`).join('')}</div>
    <div class="btns"><button class="pill go" data-ok>Got it!</button></div></div>`;
  wrap.appendChild(ov);
  ov.querySelector('[data-ok]').onclick = (e) => { e.stopPropagation(); ov.remove(); onDone && onDone(); };
}

// Adds the "?" button to a game's top bar, and shows the directions the very first time.
export function addHelp(wrap, key) {
  const top = wrap.querySelector('.stack-top');
  const b = document.createElement('button');
  b.className = 'pill small help-btn';
  b.textContent = '?';
  b.setAttribute('aria-label', 'How to play');
  b.onclick = (e) => { e.stopPropagation(); showHelp(wrap, key); };
  top.firstElementChild.after(b);
  const s = G.state.settings;
  if (!s.helpSeen) s.helpSeen = {};
  if (!s.helpSeen[key]) { s.helpSeen[key] = true; save(); showHelp(wrap, key); }
}

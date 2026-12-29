// One Today checklist: every daily goal from around town in one place, with a tick for each one
// you finish. Doing half of them, and then all of them, gives a little bonus, and finishing the
// whole list on days in a row builds a streak.
//
// Only the goals for places you have open are listed, so the list grows as the town grows.
import { canTour, toursToday, TOUR_GOAL } from './museum.js?v=202612290040';
import { otterFed } from './aqua.js?v=202612290040';
import { snacksToday } from './cine.js?v=202612290040';
import { G, save, changed, dayKey } from './game.js?v=202612290040';
import { canClaim } from './calendar.js?v=202612290040';
import { pondReady, castsLeft, castsToday } from './fish.js?v=202612290040';
import { myPets, careCount } from './petlife.js?v=202612290040';
import { restoOpen, GOAL_COWS } from './restaurant.js?v=202612290040';
import { teaOpen } from './teahouse.js?v=202612290040';
import { knitOpen } from './knitshop.js?v=202612290040';
import { marketOpen } from './market.js?v=202612290040';
import { toyStoreOpen } from './toystore.js?v=202612290040';
import { occState, OCC_PER_DAY } from './flowershop.js?v=202612290040';
import { visitorsToday } from './cowfriends.js?v=202612290040';
import { bayOpen, todaysSpots, findsLeft, todaysLitter, litterLeft, lvlOf } from './bay.js?v=202612290040';
import { spaSeen, SPA_GOAL } from './spa.js?v=202612290040';
import { seenToday, HOSP_GOAL } from './hospital.js?v=202612290040';
import { diary } from './hotel.js?v=202612290040';

export const HALF_HEARTS = 10;  // half the list done
export const ALL_HEARTS = 25;   // the whole list done
export const STREAK_STEP = 5;   // each day in a row adds this many more hearts to the full-list bonus...
export const STREAK_MAX = 25;   // ...up to this many

// A count kept for one day only, as { key or day, n }: zero on any other day.
const today = (o) => (o && (o.key === dayKey() || o.day === dayKey()) ? o.n || 0 : 0);

export function dailyGoals(s = G.state) {
  const out = [];
  const add = (id, go, icon, name, n, of, unit) => { const k = Math.min(n, of); out.push({ id, go, icon, name, n: k, of, done: k >= of, text: of > 1 ? `${k}/${of} ${unit}` : unit }); };
  add('gift', 'calendar', '🎁', 'Open the daily gift', canClaim() ? 0 : 1, 1, canClaim() ? 'Waiting under the calendar' : 'Opened');
  const pets = myPets();
  if (pets.length) { const of = Math.min(3, pets.length); add('pets', 'apt', '🐾', of > 1 ? `Give ${of} pets all four kinds of care` : 'Give your pet all four kinds of care', pets.filter((p) => careCount(p.kind) >= 4).length, of, of > 1 ? 'pets cared for' : 'Treat, hug, brush and play'); }
  const vis = visitorsToday(s);
  if (vis.length) add('visit', 'apt', '💞', 'Say hello to your visitor', vis.filter((v) => v.opened).length ? 1 : 0, 1, vis.filter((v) => v.opened).length ? 'You had a chat' : 'A cow friend dropped by your home');
  if (pondReady(s)) { const of = castsToday(); add('fish', 'fishing', '🎣', 'Go fishing at the pond', of - castsLeft(s), of, 'casts'); }
  if (s.fshop) add('occasions', 'flowers', '💌', 'Make the special occasion bouquets', occState(s).list.filter((x) => x.done).length, OCC_PER_DAY, 'bouquets');
  if (teaOpen(s)) add('tea', 'tea', '🍵', 'Fill the tea house stamp card', today(s.tea.stamps), 10, 'drinks served');
  if (knitOpen(s)) add('knit', 'yarn', '🧶', 'Knit 5 orders at the Woolly Nook', today(s.yarn.day), 5, 'knitted');
  if (marketOpen(s)) add('market', 'market', '🧺', 'Pack 5 baskets at the market', today(s.market.day), 5, 'packed');
  if (toyStoreOpen(s)) add('toys', 'toys', '🧸', 'Grant 5 toy wishes', today(s.toys && s.toys.day), 5, 'wishes');
  if (canTour(s)) add('tour', 'museum', '🏛️', 'Give a tour of the museum', toursToday(s), TOUR_GOAL, 'tours');
  if (restoOpen(s)) add('diner', 'resto', '🍽️', `Serve ${GOAL_COWS} dishes at the diner`, today(s.resto && s.resto.today), GOAL_COWS, 'served');
  if (bayOpen(s)) {
    const sp = todaysSpots(s).length; if (sp) add('sparkles', 'bay', '✨', 'Find the sparkles in Buttercup Bay', sp - findsLeft(s), sp, 'found');
    const lt = todaysLitter(s).length; if (lt) add('beach', 'bay', '🏖️', 'Tidy the beach', lt - litterLeft(s), lt, 'tidied');
    if (lvlOf(s, 'hospital')) add('hospital', 'bay', '🩺', `Look after ${HOSP_GOAL} patients at the hospital`, seenToday(s), HOSP_GOAL, 'patients');
    if (lvlOf(s, 'spa')) add('spa', 'bay', '🧖', `Pamper ${SPA_GOAL} guests at the Clover spa`, spaSeen(s), SPA_GOAL, 'guests');
    if (lvlOf(s, 'aquarium')) add('otters', 'bay', '🦦', 'Toss snacks to the otters', otterFed(s), 1, 'snack times');
    if (lvlOf(s, 'cinema')) add('snacks', 'bay', '🍿', 'Make 3 snack orders at the cinema', snacksToday(s), 3, 'orders');
    if (lvlOf(s, 'hotel')) { const d = diary(s); add('diary', 'bay', '🏨', 'Finish the hotel diary', d.done.length, d.goals.length, 'goals'); }
  }
  return out;
}

function ck(s) {
  if (!s.checklist || typeof s.checklist !== 'object') s.checklist = { streak: 0, best: 0, last: '' };
  const c = s.checklist;
  if (c.day !== dayKey()) { c.day = dayKey(); c.half = false; c.all = false; }
  return c;
}
// The day before today, by the local clock (noon, so a clock change can't skip a day).
function dayBefore() { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 1); return dayKey(d.getTime()); }
export function checklistInfo(s = G.state) {
  const goals = dailyGoals(s); const c = ck(s);
  const done = goals.filter((g) => g.done).length; const of = goals.length;
  const halfAt = Math.max(1, Math.ceil(of / 2));
  // The streak counts days in a row with the whole list done; it shows as broken once a day is missed.
  const streak = c.last === dayKey() || c.last === dayBefore() ? c.streak || 0 : 0;
  const nextStreak = c.last === dayBefore() ? (c.streak || 0) + 1 : c.last === dayKey() ? c.streak : 1;
  const allHearts = ALL_HEARTS + Math.min(STREAK_MAX, STREAK_STEP * Math.max(0, nextStreak - 1));
  return { goals, done, of, halfAt, half: c.half, all: c.all, canHalf: !c.half && done >= halfAt, canAll: !c.all && of > 0 && done >= of, streak, best: c.best || 0, allHearts };
}
// Claim a bonus: 'half' or 'all'. Returns the hearts given, or 0.
export function claimChecklist(which) {
  const s = G.state; const info = checklistInfo(s); const c = ck(s);
  let hearts = 0;
  if (which === 'half' && info.canHalf) { c.half = true; hearts = HALF_HEARTS; }
  if (which === 'all' && info.canAll) {
    if (!c.half) { c.half = true; hearts += HALF_HEARTS; }
    c.all = true; hearts += info.allHearts;
    c.streak = c.last === dayBefore() ? (c.streak || 0) + 1 : 1; c.last = dayKey(); c.best = Math.max(c.best || 0, c.streak);
  }
  if (!hearts) return 0;
  s.hearts += hearts; save(); changed('hearts');
  return hearts;
}
// True when a checklist bonus is ready to claim.
export const checklistWants = (s = G.state) => { const i = checklistInfo(s); return i.canHalf || i.canAll; };

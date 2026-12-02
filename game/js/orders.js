// orders.js — the board by the gate and, on market days, the prices the whole hollow
// argues about. Three notes stand at a time; what they ask for follows the season, the
// standing you have earned, and whether the kitchen is open to you yet.

import { CROP_BY_ID, GOOD_BY_ID, cropsForSeason } from './crops.js';
import { DISHES, DISH_BY_ID, plainDishValue } from './kitchen.js';
import { crateCount, gradeOf } from './quality.js';

/** Who leaves a note, how long they will wait, and how well they pay. */
const PEOPLE = [
  { from: 'Maren', hurry: 4, pays: 1.7 },
  { from: 'The stall', hurry: 3, pays: 1.55 },
  { from: 'A traveller', hurry: 5, pays: 1.85 },
  { from: 'The baker', hurry: 4, pays: 1.65 },
];

const FISH = new Set(['carp', 'trout', 'eel']);

/** A flat day count, so a deadline can cross a season without lying. */
export function dayIndex(state) {
  const order = ['Spring', 'Summer', 'Autumn', 'Winter'];
  return (state.year - 1) * 112 + order.indexOf(state.season) * 28 + state.day;
}

function pick(seed) {
  return Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
}

/**
 * Market day: every seventh day one good is shouted for and one is glutted. The same
 * roll decides it for the whole day, so the almanac can promise it in the morning.
 */
export function marketFor(state) {
  const day = dayIndex(state);
  if (day % 7 !== 0) return { hot: null, cold: null, lift: 1 };
  const ids = [...cropsForSeason(state.season).map((crop) => crop.id), ...Array.from(GOOD_BY_ID.keys())];
  const hot = ids[Math.floor(pick(state.seed + day * 3.7) * ids.length) % ids.length];
  const cold = ids[Math.floor(pick(state.seed + day * 9.1) * ids.length) % ids.length];
  return { day, hot, cold, lift: 1.25 };
}

/** How the day's market bends one good's price. */
export function marketFactor(state, id) {
  const today = dayIndex(state);
  const market = state.market && state.market.day === today ? state.market : marketFor(state);
  if (!market.hot) return 1;
  if (id === market.hot) return 2.2;
  if (id === market.cold) return 0.75;
  return 1;
}

/** One note, drawn from the season's catalogue and what the hollow already eats. */
export function makeOrder(state, slot) {
  const seed = state.seed + dayIndex(state) * 71 + slot * 917;
  const people = PEOPLE[Math.floor(pick(seed) * PEOPLE.length) % PEOPLE.length];
  const market = state.market && state.market.day === dayIndex(state) ? state.market : marketFor(state);
  const standing = state.standing ?? 0;
  const dishes = standing >= 6 ? DISHES : [];
  const useDish = dishes.length > 0 && pick(seed + 5.5) > 0.62;
  const kinds = useDish
    ? dishes
    : [
        ...cropsForSeason(state.season).map((crop) => ({ kind: 'crop', id: crop.id, name: crop.name })),
        ...Array.from(GOOD_BY_ID.values()).map((good) => ({ kind: 'good', id: good.id, name: good.name })),
      ];
  const want = kinds[Math.floor(pick(seed + 7.1) * kinds.length) % kinds.length];
  if (!want) return null;
  const count = useDish ? 1 + Math.floor(pick(seed + 11.7) * 2) : 2 + Math.floor(pick(seed + 11.7) * 4);
  const minGrade = !useDish && standing >= 10 && pick(seed + 13.3) > 0.66 ? 2 : !useDish && pick(seed + 17.9) > 0.8 ? 1 : 0;
  let base;
  if (useDish) base = plainDishValue(DISH_BY_ID.get(want.id), state.season, state.day);
  else base = CROP_BY_ID.get(want.id)?.sellPrice ?? GOOD_BY_ID.get(want.id)?.sellPrice ?? 20;
  const reward = Math.round(base * count * people.pays * (1 + 0.15 * minGrade) * (market.lift ?? 1));
  return {
    id: `o${dayIndex(state)}-${slot}`,
    from: people.from,
    kind: useDish ? 'dish' : want.kind,
    want: want.id,
    name: want.name,
    count,
    minGrade,
    reward,
    due: dayIndex(state) + people.hurry,
    filled: false,
    failed: false,
  };
}

export function makeOrders(state) {
  const out = [];
  for (let slot = 0; slot < 3; slot += 1) {
    const order = makeOrder(state, slot);
    // two notes asking the same thing is not variety, it is a shop with one shelf
    if (order && !out.some((kept) => kept.want === order.want)) out.push(order);
  }
  let slot = 3;
  while (out.length < 3 && slot < 10) {
    const order = makeOrder(state, slot);
    if (order && !out.some((kept) => kept.want === order.want)) out.push(order);
    slot += 1;
  }
  return out;
}

/**
 * One night on the board: notes past their day are struck out, the empty slots are
 * rewritten, and the holes are reported so the village can take its standing away.
 */
export function refreshOrders(state) {
  const today = dayIndex(state);
  const kept = [];
  let missed = 0;
  for (const order of state.orders ?? []) {
    if (order.filled) continue;
    if (!order.failed && today > order.due) {
      missed += 1;
      continue;
    }
    kept.push(order);
  }
  let slot = 0;
  while (kept.length < 3 && slot < 8) {
    const fresh = makeOrder(state, slot + kept.length);
    if (!kept.some((order) => order.id === fresh.id)) kept.push(fresh);
    slot += 1;
  }
  state.orders = kept.slice(0, 3);
  return missed;
}

/** How many days of grace an order has left, in words the HUD can print. */
export function dueIn(state, order) {
  const left = order.due - dayIndex(state);
  if (left < 0) return 'late';
  if (left === 0) return 'today';
  if (left === 1) return 'tomorrow';
  return `${left}d`;
}

/** What the note expects, spelled out for the card. */
export function orderLine(order) {
  const grade = order.minGrade ? `${gradeOf(order.minGrade).name} ` : '';
  return `${order.count}× ${grade}${order.name}`;
}

/** Whether the crate or pantry can cover this note right now. */
export function orderReady(state, order) {
  if (order.kind === 'dish') return (state.pantry?.[order.want]?.count ?? 0) >= order.count;
  return crateCount(state, order.want, order.minGrade ?? 0) >= order.count;
}

export const ORDER_FISH = FISH;

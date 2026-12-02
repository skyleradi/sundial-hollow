// orders.js — the board by the gate: three standing requests from the hollow, and the
// arithmetic that says whether you can fill them before the day runs out. Pure data.

import { CROP_BY_ID, GOOD_BY_ID, cropsForSeason } from './crops.js';

/** Who leaves a note on the board, and how much of a hurry they are in. */
const PEOPLE = [
  { from: 'Maren', hurry: 4, pays: 1.7 },
  { from: 'The stall', hurry: 3, pays: 1.55 },
  { from: 'A traveller', hurry: 5, pays: 1.85 },
  { from: 'The baker', hurry: 4, pays: 1.65 },
];

/** A flat day count, so a deadline can cross a season without lying. */
export function dayIndex(state) {
  const order = ['Spring', 'Summer', 'Autumn', 'Winter'];
  return (state.year - 1) * 112 + order.indexOf(state.season) * 28 + state.day;
}

function pick(seed) {
  return Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
}

/**
 * One order, made out of the season's own catalogue and the goods the hollow already
 * knows how to produce. The money is always better than selling the same crop loose.
 */
export function makeOrder(state, slot) {
  const seed = state.seed + dayIndex(state) * 71 + slot * 917;
  const people = PEOPLE[Math.floor(pick(seed) * PEOPLE.length) % PEOPLE.length];
  const crops = cropsForSeason(state.season);
  const useCrop = pick(seed + 3.3) > 0.3;
  const goods = Array.from(GOOD_BY_ID.values());
  const list = useCrop && crops.length ? crops : goods;
  const want = list[Math.floor(pick(seed + 7.1) * list.length) % list.length];
  if (!want) return null;
  const count = 2 + Math.floor(pick(seed + 11.7) * 4);
  const unit = want.sellPrice ?? CROP_BY_ID.get(want.id)?.sellPrice ?? 20;
  const reward = Math.round(unit * count * people.pays);
  return {
    id: `o${dayIndex(state)}-${slot}`,
    from: people.from,
    want: want.id,
    name: want.name,
    count,
    reward,
    due: dayIndex(state) + people.hurry,
    filled: false,
    failed: false,
  };
}

/** A fresh board of three. */
export function makeOrders(state) {
  return [0, 1, 2].map((slot) => makeOrder(state, slot)).filter(Boolean);
}

/**
 * One night on the board: orders past their day are struck out, the empty slots are
 * rewritten, and what was filled or missed is counted.
 */
export function refreshOrders(state) {
  const today = dayIndex(state);
  const orders = state.orders ?? [];
  let missed = 0;
  for (const order of orders) {
    if (!order.filled && !order.failed && today > order.due) {
      order.failed = true;
      missed += 1;
    }
  }
  const kept = orders.filter((order) => !order.filled && !order.failed);
  let slot = 0;
  while (kept.length < 3 && slot < 8) {
    const fresh = makeOrder(state, slot + orders.length);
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

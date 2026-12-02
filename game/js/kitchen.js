// kitchen.js — the cottage's one hot surface: three dishes, what they cost, and what
// they are worth. Value always comes from the ingredients' own grades, so a meal made
// of prize roots is worth more than the same meal made of plain ones.

import { CROP_BY_ID, FESTIVALS, GOOD_BY_ID } from './crops.js';
import { crateCount, crateTake, gradeOf } from './quality.js';

/** The catalogue. `any: 'crop'` and `any: 'fish'` resolve to whatever the crate holds. */
export const DISHES = [
  {
    id: 'broth',
    name: 'Hollow broth',
    needs: [{ any: 'crop', count: 2 }, { id: 'egg', count: 1 }],
    mult: 1.7,
    energy: 6,
    note: 'Two roots and an egg, simmered until the kitchen smells of morning.',
  },
  {
    id: 'pie',
    name: 'Marrow pie',
    needs: [{ id: 'marrowwort', count: 3 }, { id: 'milk', count: 1 }],
    mult: 1.75,
    energy: 6,
    note: 'The fair pie. Three Marrowwort and a pail of milk, and the crust does the rest.',
  },
  {
    id: 'feast',
    name: 'Market feast',
    needs: [{ any: 'crop', count: 1, minGrade: 3 }, { any: 'fish', count: 1 }, { id: 'milk', count: 1 }],
    mult: 2.6,
    energy: 8,
    note: 'A prize root, a fish and milk. Only a prize-grade root will do — the judges look.',
  },
];

export const DISH_BY_ID = new Map(DISHES.map((dish) => [dish.id, dish]));

const FISH = new Set(['carp', 'trout', 'eel']);

function itemOf(id) {
  return CROP_BY_ID.get(id) ?? GOOD_BY_ID.get(id) ?? null;
}

/** A good's loose price before grade, with the season's fair bonus if it is that day. */
export function unitValue(id, season, day) {
  const item = itemOf(id);
  if (!item) return 0;
  const fair = FESTIVALS[season];
  const bonus = fair && fair.day === day ? fair.bonus : 1;
  return item.sellPrice * bonus;
}

/** Which goods in the crate could satisfy one line of a recipe. */
function candidates(state, need) {
  if (need.id) return [need.id];
  const ids = Object.keys(state.crate);
  if (need.any === 'fish') return ids.filter((id) => FISH.has(id));
  return ids.filter((id) => CROP_BY_ID.has(id));
}

/** How many of a recipe's line the crate can cover, and at which grades. */
function cover(state, need, minGrade = need.minGrade ?? 0) {
  let left = need.count;
  const picks = [];
  for (const id of candidates(state, need)) {
    const have = crateCount(state, id, minGrade);
    if (have <= 0) continue;
    const use = Math.min(have, left);
    picks.push([id, use]);
    left -= use;
    if (left === 0) break;
  }
  return left === 0 ? picks : null;
}

/** What one dish would be worth right now, with the grades the crate actually holds. */
export function quoteDish(state, dish) {
  let total = 0;
  for (const need of dish.needs) {
    const picks = cover(state, need);
    if (!picks) return null;
    for (const [id, count] of picks) {
      // price the cheapest grade that covers the line, which is what cooking will take
      const info = itemOf(id);
      const slot = state.crate[id];
      let grade = need.minGrade ?? 0;
      if (slot && typeof slot === 'object') {
        for (let g = grade; g <= 3; g += 1) {
          if ((slot[g] ?? 0) > 0) {
            grade = Math.max(grade, g);
            break;
          }
        }
      }
      total += (info?.sellPrice ?? 0) * gradeOf(grade).mult * count;
    }
  }
  return Math.round(total * dish.mult);
}

/** The recipe in the crate's own words: which good would actually go into the pot. */
export function dishNeeds(state, dish) {
  return dish.needs.map((need) => {
    const min = need.minGrade ? `${gradeOf(need.minGrade).name} ` : '';
    const picks = cover(state, need);
    if (!picks) {
      const what = need.id ? (itemOf(need.id)?.name ?? need.id) : need.any === 'fish' ? 'fish' : 'crop';
      return `${need.count}× ${min}${what}`;
    }
    return picks.map(([id, n]) => `${n}× ${min}${itemOf(id)?.name ?? id}`).join(' + ');
  });
}

/** A plain-value quote for the order board, which may name a dish you cannot cook yet. */
export function plainDishValue(dish, season, day) {
  let total = 0;
  for (const need of dish.needs) {
    const id = need.id ?? (need.any === 'fish' ? 'trout' : 'dewpea');
    total += unitValue(id, season, day) * need.count * (need.minGrade ? 1.5 : 1);
  }
  return Math.round(total * dish.mult);
}

/**
 * Cook one dish: take the ingredients the quote was based on, spend the heat, and put
 * the meal in the pantry. Cooking is all or nothing — a short crate changes nothing.
 */
export function cook(state, dishId) {
  const dish = DISH_BY_ID.get(dishId);
  if (!dish) return { ok: false, line: 'There is no such dish.' };
  for (const need of dish.needs) {
    if (!cover(state, need)) {
      const what = need.id ? (itemOf(need.id)?.name ?? need.id) : need.any === 'fish' ? 'a fish' : 'a crop';
      return { ok: false, line: `${dish.name} needs ${need.count} ${what}${need.minGrade ? ` at prize grade` : ''}.` };
    }
  }
  if (state.energy < dish.energy) return { ok: false, line: 'Too tired to stand at the stove.' };
  let worth = 0;
  for (const need of dish.needs) {
    const minGrade = need.minGrade ?? 0;
    const picks = cover(state, need, minGrade);
    for (const [id, count] of picks) {
      const taken = crateTake(state, id, count, minGrade);
      if (!taken) return { ok: false, line: 'The crate changed under your hands.' };
      for (const [grade, n] of taken) worth += (itemOf(id)?.sellPrice ?? 0) * gradeOf(grade).mult * n;
    }
  }
  state.energy -= dish.energy;
  const total = Math.round(worth * dish.mult);
  const pantry = state.pantry ?? (state.pantry = {});
  const held = pantry[dish.id];
  if (!held) pantry[dish.id] = { count: 1, worth: total };
  else {
    const count = held.count + 1;
    pantry[dish.id] = { count, worth: Math.round((held.worth * held.count + total) / count) };
  }
  state.stats.cooked = (state.stats.cooked ?? 0) + 1;
  return { ok: true, line: `${dish.name} out of the oven — worth ${total} marks.`, worth: total, dish: dish.name };
}

/** Take meals out of the pantry, cheapest worth first. All or nothing. */
export function takeDish(state, dishId, count) {
  const held = state.pantry?.[dishId];
  if (!held || held.count < count) return null;
  held.count -= count;
  if (held.count <= 0) delete state.pantry[dishId];
  return held.worth;
}

export function pantryList(state) {
  return Object.entries(state.pantry ?? {})
    .filter(([, held]) => held.count > 0)
    .map(([id, held]) => ({ id, name: DISH_BY_ID.get(id)?.name ?? id, count: held.count, worth: held.worth }));
}

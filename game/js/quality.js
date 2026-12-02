// quality.js — the half of a harvest that is not its name: the grade it grew at, and
// a crate that keeps each grade in its own bin so a fine root never hides a prize one.
// No imports: this is arithmetic over plain objects, so it can be tested on its own.

/** The four grades, cheapest first. The multiplier is what the stall adds on top. */
export const GRADES = [
  { key: 0, name: 'plain', mult: 1 },
  { key: 1, name: 'fine', mult: 1.35 },
  { key: 2, name: 'prime', mult: 1.8 },
  { key: 3, name: 'prize', mult: 2.4 },
];

export const gradeOf = (n) => GRADES[Math.max(0, Math.min(3, Math.floor(n) || 0))];

export const gradeName = (n) => gradeOf(n).name;

/** Old saves keep a bare number per good; lift it into the bin shape on first touch. */
export function crateSlot(state, id) {
  const entry = state.crate[id];
  if (entry === undefined) return null;
  if (typeof entry === 'number') {
    state.crate[id] = { 0: entry };
    return state.crate[id];
  }
  return entry;
}

/** Put `count` of a good at `grade` into the crate and answer the new bin count. */
export function crateAdd(state, id, grade, count = 1) {
  const slot = crateSlot(state, id) ?? (state.crate[id] = {});
  const g = gradeOf(grade).key;
  slot[g] = (slot[g] ?? 0) + count;
  return slot[g];
}

/**
 * Take `count` of a good, cheapest grade first but never below `minGrade`.
 * All or nothing: when the crate cannot cover it, nothing is taken.
 */
export function crateTake(state, id, count, minGrade = 0) {
  const slot = crateSlot(state, id);
  if (!slot) return null;
  const from = gradeOf(minGrade).key;
  const taken = [];
  let need = count;
  for (let g = from; g <= 3 && need > 0; g += 1) {
    const have = slot[g] ?? 0;
    const use = Math.min(have, need);
    if (use > 0) {
      taken.push([g, use]);
      need -= use;
    }
  }
  if (need > 0) return null;
  for (const [g, use] of taken) slot[g] = (slot[g] ?? 0) - use;
  // an empty bin is a bin the barn would have to list for nothing
  if (Object.values(slot).every((n) => !n)) delete state.crate[id];
  return taken;
}

/** How many of a good the crate holds, counting only grades at or above `minGrade`. */
export function crateCount(state, id, minGrade = 0) {
  const slot = crateSlot(state, id);
  if (!slot) return 0;
  let total = 0;
  for (let g = gradeOf(minGrade).key; g <= 3; g += 1) total += slot[g] ?? 0;
  return total;
}

/** Every grade bin in the crate that still holds something, best grade last. */
export function crateEntries(state) {
  const out = [];
  for (const id of Object.keys(state.crate)) {
    const slot = crateSlot(state, id);
    if (!slot) continue;
    for (let g = 0; g <= 3; g += 1) {
      const count = slot[g] ?? 0;
      if (count > 0) out.push({ id, grade: g, count });
    }
  }
  return out.sort((a, b) => a.id.localeCompare(b.id) || a.grade - b.grade);
}

/**
 * What a crop earned while it grew: one point for a square that drank every night of
 * its life, two for compost — a prize root is a sack of compost and no missed night —
 * and, for a pail or an egg, up to three for the animal's affection, which is why
 * feeding and petting the herd shows up in the crate price.
 */
export function gradeFor(tile, crop) {
  let points = 0;
  if ((tile?.nights ?? 0) >= (crop?.days ?? 0)) points += 1;
  if (tile?.fert) points += 2;
  return Math.min(3, points);
}

/** The same question for an animal good: nothing but affection moves it. */
export function gradeForAnimal(hearts = 0) {
  if (hearts >= 9) return 3;
  if (hearts >= 6) return 2;
  if (hearts >= 3) return 1;
  return 0;
}

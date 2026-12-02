// shots.js — four staged mornings, so a screenshot is a picture of a real state rather
// than a race against the clock. Each shot builds a whole garden, hands it over, and
// the same actions a player would take are already in its history.

import { CROP_BY_ID } from './crops.js';
import { makeOrders } from './orders.js';
import { newGame } from './state.js';

/** A tile with a crop at a given stage. */
function planted(id, stage, water = 1, nights = stage) {
  const crop = CROP_BY_ID.get(id);
  return { tilled: true, water, nights, crop: { id, stage, regrow: crop ? crop.regrow : 0 } };
}

function bare(water = 0) {
  return { tilled: true, water, crop: null };
}

function sod() {
  return { tilled: false, water: 0, crop: null };
}

/** A square that was fed: compost is what lifts a crop to prime and prize. */
function fed(cell) {
  return { ...cell, fert: true };
}

/** Build the beds from nine short descriptions, one per row of each bed. */
function bedsFrom(rows) {
  return rows.map((tiles, index) => ({ index, tiles }));
}

function tiles(list) {
  const out = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const cell = list[row * 4 + col] ?? sod();
      out.push({ ...cell, row, col });
    }
  }
  return out;
}

function base(season, day, gold, extra = {}) {
  const state = newGame(7);
  state.season = season;
  state.day = day;
  state.gold = gold;
  state.energy = 100;
  state.can = 12;
  state.weather = 'clear';
  state.stats = { planted: 18, watered: 41, harvested: 12, sold: 486, slept: day + 20, collected: 6, caught: 4, filled: 2, missed: 0 };
  Object.assign(state, extra);
  return state;
}

const SHOTS = {
  /** Spring morning: two beds working, the stall behind, the cottage door open. */
  cover() {
    const state = base('Spring', 12, 268, { seeds: { dewpea: 4, sunbell: 3, marrowwort: 2 } });
    state.beds = bedsFrom([
      tiles([planted('dewpea', 3, 2), planted('dewpea', 4, 1), planted('sunbell', 3, 2), planted('sunbell', 2, 1),
        planted('marrowwort', 2, 2), planted('dewpea', 1, 2), bare(1), sod(),
        bare(0), bare(0), sod(), sod()]),
      tiles([planted('marrowwort', 4, 1), planted('sunbell', 4, 2), planted('dewpea', 4, 1), planted('sunbell', 3, 2),
        planted('marrowwort', 3, 2), bare(1), bare(0), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('sunbell', 3, 2), planted('dewpea', 2, 2), planted('sunbell', 1, 1), bare(2),
        planted('marrowwort', 3, 1), planted('dewpea', 2, 2), bare(1), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('dewpea', 4, 2), planted('marrowwort', 2, 1), planted('sunbell', 4, 2), bare(1),
        bare(2), planted('marrowwort', 1, 2), bare(0), sod(),
        sod(), sod(), sod(), sod()]),
    ]);
    state.crate = { dewpea: 4, sunbell: 2 };
    state.chosen = 'dewpea';
    return {
      state,
      view: { phase: 0.18, tool: 'can', heldWater: 0, gardener: { x: 470, y: 486, facing: 1 }, hover: { bedIndex: 3, row: 0, col: 0 } },
      hint: 'Dewpea — ripe, 34 marks. Cut it and the stall counter will pay.',
      toast: 'Sun between the beds. Day 12 of Spring.',
      ok: true,
    };
  },

  /** Watering: can in hand, one square soaked, the gauge in the HUD nearly empty. */
  water() {
    const state = base('Spring', 9, 186, { seeds: { dewpea: 3, sunbell: 2, marrowwort: 1 }, can: 4 });
    state.weather = 'cloudy';
    state.pourAt = { bedIndex: 2, row: 0, col: 2 };
    state.beds = bedsFrom([
      tiles([planted('dewpea', 2, 2), planted('dewpea', 3, 2), planted('sunbell', 1, 2), planted('sunbell', 2, 1),
        bare(2), planted('marrowwort', 1, 1), bare(0), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('sunbell', 2, 2), planted('marrowwort', 2, 2), planted('dewpea', 1, 2), bare(2),
        bare(1), bare(0), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('dewpea', 1, 2), bare(2), planted('sunbell', 0, 2), bare(1),
        bare(0), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('marrowwort', 1, 2), planted('sunbell', 0, 1), bare(2), bare(2),
        bare(0), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
    ]);
    return {
      state,
      view: { phase: 0.22, tool: 'can', heldWater: 1, pour: 1, pourFrozen: true, gardener: { x: 306, y: 356, facing: 1 }, hover: { bedIndex: 2, row: 0, col: 2 } },
      hint: 'Watering can — one square per click. The well sits by the stall.',
      toast: 'Watered — the square will drink tonight (2/2).',
      ok: true,
    };
  },

  /** Harvest day: four squares ripe, the crate full, the stall waiting. */
  harvest() {
    const state = base('Spring', 16, 402, { seeds: { dewpea: 2, sunbell: 1, marrowwort: 2 } });
    state.beds = bedsFrom([
      tiles([planted('dewpea', 4, 1), planted('dewpea', 4, 1), planted('sunbell', 4, 1), planted('marrowwort', 4, 2),
        planted('dewpea', 4, 2), bare(1), bare(0), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('sunbell', 4, 2), planted('marrowwort', 4, 1), planted('dewpea', 3, 1), planted('sunbell', 2, 2),
        bare(0), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('marrowwort', 4, 1), planted('dewpea', 4, 2), planted('sunbell', 3, 2), bare(1),
        bare(0), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('dewpea', 3, 2), planted('sunbell', 4, 1), bare(2), bare(0),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
    ]);
    state.crate = { dewpea: 6, sunbell: 3, marrowwort: 2 };
    state.chosen = 'sunbell';
    return {
      state,
      view: { phase: 0.3, tool: 'sickle', heldWater: 0, gardener: { x: 612, y: 360, facing: 1 }, hover: { bedIndex: 0, row: 0, col: 3 } },
      hint: 'Sickle in hand — cut what is ripe and it goes straight to the crate.',
      toast: '+3 Sunbell to the crate. The plant will not come back.',
      ok: true,
    };
  },

  /** Dusk: the last of the light, the fair tomorrow, everything watered. */
  dusk() {
    const state = base('Autumn', 7, 588, { seeds: { glowmoss: 3, rimewheat: 2, ambergourd: 1 }, weather: 'clear' });
    state.beds = bedsFrom([
      tiles([planted('glowmoss', 4, 2), planted('glowmoss', 3, 2), planted('rimewheat', 2, 2), planted('rimewheat', 1, 2),
        planted('ambergourd', 2, 2), bare(1), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('ambergourd', 4, 1), planted('rimewheat', 3, 2), planted('glowmoss', 2, 2), planted('rimewheat', 4, 1),
        planted('glowmoss', 1, 2), bare(2), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('rimewheat', 4, 1), planted('glowmoss', 4, 2), planted('ambergourd', 3, 2), planted('glowmoss', 2, 1),
        bare(0), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('glowmoss', 3, 1), planted('rimewheat', 2, 2), planted('glowmoss', 4, 1), bare(2),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
    ]);
    state.crate = { glowmoss: 12, rimewheat: 4 };
    state.chosen = 'glowmoss';
    return {
      state,
      view: { phase: 0.68, tool: 'seed', heldWater: 0, gardener: { x: 660, y: 462, facing: -1 }, hover: { bedIndex: 1, row: 0, col: 0 } },
      hint: 'Autumn, day 7. The Harvest Fair is tomorrow — the stall pays 40% more.',
      toast: 'Dusk over the hollow. Everything watered is ready to grow.',
      ok: true,
    };
  },

  /** The paddock: two hens and a cow, hearts up, eggs and a pail in the straw. */
  barn() {
    const state = base('Spring', 18, 344, { seeds: { dewpea: 3, sunbell: 2, marrowwort: 1 } });
    state.beds = bedsFrom([
      tiles([planted('dewpea', 4, 1), planted('dewpea', 3, 2), planted('sunbell', 2, 2), bare(1),
        planted('marrowwort', 3, 2), bare(0), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('sunbell', 4, 1), planted('marrowwort', 3, 2), planted('dewpea', 2, 1), bare(2),
        planted('sunbell', 1, 2), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('dewpea', 4, 2), planted('marrowwort', 4, 1), bare(1), sod(),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('sunbell', 3, 2), planted('dewpea', 1, 2), bare(0), sod(),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
    ]);
    state.crate = { dewpea: 4, egg: 2 };
    state.animals = [
      { id: 'pip', kind: 'hen', name: 'Pip', hearts: 8, fed: true, petted: true, produce: 2 },
      { id: 'clover', kind: 'hen', name: 'Clover', hearts: 5, fed: true, petted: false, produce: 1 },
      { id: 'buttercup', kind: 'cow', name: 'Buttercup', hearts: 9, fed: true, petted: true, produce: 2 },
    ];
    state.villager = { name: 'Maren', hearts: 7, talked: false, gifted: false, gift: '' };
    state.pond = { stocked: 5 };
    state.chosen = 'dewpea';
    return {
      state,
      view: { phase: 0.24, tool: 'crate', heldWater: 0, gardener: { x: 176, y: 524, facing: 1 }, hover: null },
      hint: 'Pip and Buttercup left an egg and a pail in the straw — click the paddock to take them.',
      toast: '+2 Egg from Pip and +2 Milk from Buttercup. The stall pays for both.',
      ok: true,
    };
  },

  /** The kitchen at dusk: the crate kept by grade, a pantry with two dishes, a fair tomorrow. */
  kitchen() {
    const state = base('Autumn', 7, 412, { seeds: { glowmoss: 2, rimewheat: 1, emberroot: 1 } });
    state.standing = 11;
    state.beds = bedsFrom([
      tiles([planted('glowmoss', 4, 2, 9), planted('glowmoss', 3, 2, 6), planted('rimewheat', 2, 2, 4), bare(1),
        planted('emberroot', 1, 2, 1), bare(0), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('rimewheat', 4, 1, 8), planted('glowmoss', 4, 2, 7), planted('emberroot', 2, 2, 2), bare(2),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('glowmoss', 4, 1, 9), bare(1), sod(), sod(),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('rimewheat', 3, 2, 5), planted('emberroot', 1, 2, 1), sod(), sod(),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
    ]);
    // Two prize glowmoss on the top shelf of the crate, the rest plain — the bins are the point.
    state.crate = {
      glowmoss: { 0: 3, 1: 2, 3: 2 },
      rimewheat: { 0: 2, 2: 1 },
      emberroot: { 1: 2 },
      egg: { 0: 2 },
      milk: { 0: 1 },
      trout: { 0: 1 },
      marrowwort: { 0: 3 },
    };
    state.pantry = { pie: { count: 2, worth: 268 }, broth: { count: 1, worth: 244 } };
    state.orders = makeOrders(state);
    state.chosen = 'glowmoss';
    return {
      state,
      view: { phase: 0.62, tool: 'crate', heldWater: 0, gardener: { x: 512, y: 470, facing: -1 }, hover: null },
      hint: 'Prize glowmoss — the kitchen pays for the grade that grew it.',
      toast: 'Marrow pie out of the oven — worth 268 marks. The Harvest Fair is tomorrow.',
      ok: true,
      panel: 'kitchen',
    };
  },

  /** Winter, leaning right in on the beds: every ripe plant wears the grade the sickle will cut at. */
  grade() {
    const state = base('Winter', 24, 512, { seeds: { ironkale: 3, frostbell: 2, hearthberry: 1 }, fert: 4 });
    state.standing = 13;
    state.beds = bedsFrom([
      tiles([fed(planted('ironkale', 4, 2, 6)), planted('ironkale', 4, 2, 6), fed(planted('frostbell', 4, 2, 4)), planted('frostbell', 4, 1, 9),
        fed(planted('hearthberry', 4, 2, 11)), planted('hearthberry', 4, 2, 7), planted('ironkale', 3, 1, 3), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([fed(planted('frostbell', 4, 2, 9)), fed(planted('ironkale', 4, 2, 6)), planted('hearthberry', 4, 1, 11), planted('ironkale', 4, 2, 2),
        fed(planted('frostbell', 4, 1, 3)), planted('hearthberry', 3, 2, 6), bare(1), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('ironkale', 4, 2, 6), fed(planted('hearthberry', 4, 2, 11)), planted('frostbell', 4, 1, 8), bare(2),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([fed(planted('ironkale', 4, 1, 4)), planted('frostbell', 4, 1, 9), planted('hearthberry', 4, 2, 10), bare(0),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
    ]);
    // The crate behind the beds: two prize Frostbell cut this morning, the rest as they came.
    state.crate = { frostbell: { 0: 1, 1: 2, 3: 2 }, ironkale: { 0: 2, 1: 1 }, hearthberry: { 2: 1 } };
    state.chosen = 'frostbell';
    return {
      state,
      view: {
        phase: 0.3, tool: 'sickle', heldWater: 0, gardener: { x: 704, y: 500, facing: 1 },
        hover: { bedIndex: 1, row: 1, col: 0 }, camera: { x: 744, y: 382, scale: 2.35 },
      },
      hint: 'The bead over a ripe plant is the grade it will cut at — compost lifts it, a missed night drops it.',
      toast: '+2 Frostbell prize to the crate. The stall pays 2.4× for those.',
      ok: true,
    };
  },

  /** Leaning in on the paddock: hearts, an egg in the straw, a pail by the cow. */
  paddock() {
    const state = base('Summer', 19, 634, { seeds: { emberroot: 2, brazzleberry: 1 } });
    state.standing = 16;
    state.animals = [
      { id: 'pip', kind: 'hen', name: 'Pip', hearts: 10, fed: true, petted: true, produce: 1 },
      { id: 'clover', kind: 'hen', name: 'Clover', hearts: 7, fed: true, petted: true, produce: 1 },
      { id: 'buttercup', kind: 'cow', name: 'Buttercup', hearts: 9, fed: true, petted: true, produce: 1 },
    ];
    state.villager = { name: 'Maren', hearts: 9, talked: true, gifted: true, gift: 'milk' };
    state.crate = { egg: { 1: 1, 3: 2 }, milk: { 2: 1, 3: 1 }, brazzleberry: { 0: 3, 1: 1 } };
    state.chosen = 'brazzleberry';
    return {
      state,
      view: {
        phase: 0.3, tool: 'crate', heldWater: 0, gardener: { x: 352, y: 520, facing: -1 },
        hover: null, camera: { x: 198, y: 468, scale: 2.15 },
      },
      hint: 'Ten hearts on Pip — her eggs cut at prize. Feed and pet the herd and the crate remembers.',
      toast: '+1 Egg prize from Pip and +1 Milk prime from Buttercup.',
      ok: true,
    };
  },

  /** The pond on a fair day: rod in hand, fish rising, the stall paying more. */
  pond() {
    const state = base('Summer', 21, 512, { seeds: { brazzleberry: 3, thistlecorn: 2, emberroot: 1 } });
    state.beds = bedsFrom([
      tiles([planted('brazzleberry', 4, 2), planted('brazzleberry', 3, 2), planted('thistlecorn', 3, 1), planted('emberroot', 4, 2),
        planted('brazzleberry', 2, 2), planted('emberroot', 3, 1), bare(1), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('thistlecorn', 4, 1), planted('emberroot', 3, 2), planted('brazzleberry', 4, 2), bare(2),
        planted('thistlecorn', 2, 1), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('emberroot', 4, 1), planted('brazzleberry', 3, 1), planted('thistlecorn', 3, 2), bare(1),
        bare(0), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
      tiles([planted('brazzleberry', 4, 2), planted('emberroot', 2, 2), bare(2), sod(),
        sod(), sod(), sod(), sod(),
        sod(), sod(), sod(), sod()]),
    ]);
    state.crate = { brazzleberry: 6, carp: 2 };
    state.pond = { stocked: 5 };
    state.animals = [
      { id: 'pip', kind: 'hen', name: 'Pip', hearts: 8, fed: false, petted: false, produce: 1 },
      { id: 'clover', kind: 'hen', name: 'Clover', hearts: 6, fed: false, petted: false, produce: 0 },
      { id: 'buttercup', kind: 'cow', name: 'Buttercup', hearts: 9, fed: false, petted: false, produce: 0 },
    ];
    state.villager = { name: 'Maren', hearts: 8, talked: true, gifted: false, gift: '' };
    state.chosen = 'brazzleberry';
    return {
      state,
      view: { phase: 0.42, tool: 'rod', heldWater: 0, gardener: { x: 404, y: 586, facing: 1 }, hover: null },
      hint: 'Longlight Fair — the stall pays 30% more. Five fish are rising in the pond.',
      toast: 'A Speckled trout — into the crate. The fair pays for that too.',
      ok: true,
    };
  },
};

/** Build one staged morning by name; unknown names fall back to the cover. */
export function buildShot(name) {
  const make = SHOTS[name] ?? SHOTS.cover;
  return make();
}

export const SHOT_NAMES = Object.keys(SHOTS);

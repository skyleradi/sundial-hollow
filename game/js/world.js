// world.js — the verbs of the garden. Every action is one call that reads the tile,
// decides whether the gardener may do it, spends the energy, changes the state, and
// answers with a line the HUD can show. No drawing happens here.

import { CROP_BY_ID, cropsForSeason, FESTIVALS, SEASON_GOALS } from './crops.js';
import { advanceDay, canAfford, isPlantable, makeRng, priceOf, sellHarvest } from './state.js';

const COST = { till: 3, plant: 1, water: 1, harvest: 1 };

function ok(message, extra = {}) {
  return { done: true, message, ...extra };
}

function no(message) {
  return { done: false, message };
}

export function till(state, tile) {
  if (!tile) return no('Point at a bed first.');
  if (tile.crop) return no('Something is already growing there.');
  if (tile.tilled) return no('That square is already turned.');
  if (state.energy < COST.till) return no('Too tired to lift the hoe. Sleep, then try again.');
  tile.tilled = true;
  state.energy -= COST.till;
  return ok('Soil turned.', { sparkle: true });
}

export function plant(state, tile) {
  if (!tile) return no('Point at a bed first.');
  if (!isPlantable(state, tile)) return no('Till that square before sowing.');
  const id = state.chosenSeed;
  if (!id) return no('Pick a seed from the pouch.');
  const count = state.seeds[id] ?? 0;
  if (count <= 0) return no(`No ${CROP_BY_ID.get(id)?.name ?? 'seed'} left in the pouch.`);
  const crop = CROP_BY_ID.get(id);
  if (crop.season !== state.season) return no(`${crop.name} will not take outside ${crop.season}.`);
  if (state.energy < COST.plant) return no('Too tired to sow. Sleep first.');
  state.seeds[id] = count - 1;
  tile.crop = { id, stage: 0, day: 0 };
  tile.water = Math.max(tile.water, 0);
  state.energy -= COST.plant;
  state.tally.sown += 1;
  return ok(`${crop.name} sown.`, { sownAt: tile, crop });
}

export function water(state, tile) {
  if (!tile) return no('Point at a bed first.');
  if (!tile.tilled) return no('Water the soil, not the grass.');
  if (state.can <= 0) return no('The can is dry. Fill it at the well.');
  if (state.energy < COST.water) return no('Too tired to carry water.');
  if (tile.water >= 2) return ok('That soil is already soaked.');
  state.can -= 1;
  state.energy -= COST.water;
  tile.water = Math.min(2, tile.water + 2);
  return ok(tile.crop ? 'Watered.' : 'The soil drinks it up.', { splash: tile });
}

export function harvest(state, tile) {
  if (!tile?.crop) return no('Nothing ripe on that square.');
  const crop = CROP_BY_ID.get(tile.crop.id);
  if (!crop) return no('Nothing ripe on that square.');
  if (tile.crop.stage < 4) return no(`${crop.name} is still ${['sown', 'sprouting', 'leafing', 'in bud'][tile.crop.stage]}.`);
  if (state.energy < COST.harvest) return no('Too tired to cut. Sleep first.');
  state.energy -= COST.harvest;
  const gained = crop.yield ?? 1;
  state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + gained;
  state.tally.picked += gained;
  if (crop.regrowDays) {
    tile.crop.stage = 3;
    tile.crop.regrow = crop.regrowDays;
  } else {
    tile.crop = null;
    tile.tilled = true;
  }
  const worth = priceOf(crop, state.season) * gained;
  return ok(`+${gained} ${crop.name}  (${worth} marks at the stall)`, { picked: crop, gained, tile });
}

export function refill(state) {
  if (state.can >= state.canMax) return no('The can is already full.');
  state.can = state.canMax;
  return ok('Can filled at the well.', { refill: true });
}

export function selectTool(state, tool) {
  state.tool = tool;
  const names = {
    hoe: 'Hoe — turn soil in an empty square.',
    can: 'Watering can — two days of moisture a pour.',
    seed: 'Seed pouch — sow the seed you have chosen.',
    sickle: 'Sickle — cut a ripe crop into the crate.',
    crate: 'Crate — sell the whole harvest at the stall.',
  };
  return ok(names[tool] ?? '');
}

export function chooseSeed(state, id) {
  state.chosenSeed = id;
  state.tool = 'seed';
  const crop = CROP_BY_ID.get(id);
  return ok(crop ? `${crop.name}: ${crop.days} days, sells for ${crop.sellPrice}.` : 'Seed chosen.');
}

export function buySeed(state, id) {
  const crop = CROP_BY_ID.get(id);
  if (!crop) return no('The stall has no such seed.');
  if (crop.season !== state.season) return no(`The stall keeps ${crop.name} for ${crop.season}.`);
  if (!canAfford(state, crop.seedCost)) return no(`Not enough marks: ${crop.seedCost} needed.`);
  state.gold -= crop.seedCost;
  state.seeds[id] = (state.seeds[id] ?? 0) + 1;
  state.chosenSeed = id;
  return ok(`Bought one ${crop.name} seed.`);
}

export function sellAll(state) {
  const total = Object.values(state.harvest).reduce((sum, n) => sum + n, 0);
  if (!total) return no('The crate is empty.');
  const earned = sellHarvest(state);
  return ok(`Sold ${total} — ${earned} marks.`, { sold: earned });
}

/** Sleep: the day rolls over, crops grow in whatever water they still hold. */
export function sleep(state) {
  const rng = makeRng((state.rngState = (state.rngState * 1103515245 + 12345) >>> 0));
  const grown = advanceDay(state, rng);
  const festival = FESTIVALS[state.season];
  let message = `Day ${state.day} of ${state.season}, year ${state.year}. ${weatherWords(state.weather)}.`;
  if (grown.length) message += ` ${grown.length} crops grew overnight.`;
  if (festival && festival.day === state.day) message += ` Today is the ${festival.name}.`;
  return ok(message, { newDay: true, grown: grown.length });
}

function weatherWords(weather) {
  if (weather === 'rain') return 'Rain all morning, the beds water themselves';
  if (weather === 'cloudy') return 'A grey sky, soft light';
  return 'Clear and warm';
}

/** What pressing the action key does with the tool in hand. */
export function useTool(state, tile) {
  switch (state.tool) {
    case 'hoe': return till(state, tile);
    case 'can': return water(state, tile);
    case 'seed': return plant(state, tile);
    case 'sickle': return harvest(state, tile);
    case 'crate': return sellAll(state);
    default: return no('Pick a tool from the belt.');
  }
}

/** The one line of advice shown at the bottom left. */
export function hintFor(state, tile) {
  if (!tile) return 'Move the pointer over a bed. <b>1–5</b> picks a tool, <b>Space</b> uses it, <b>N</b> sleeps.';
  if (!tile.tilled) return '<b>Hoe</b> this square (1), then sow a seed (3).';
  if (tile.crop) {
    const crop = CROP_BY_ID.get(tile.crop.id);
    if (!crop) return 'An empty, tilled square.';
    if (tile.crop.stage >= 4) return `${crop.name} is <b>ready</b>. Cut it with the sickle (4).`;
    const need = crop.days;
    const left = Math.max(0, need - tile.crop.stage);
    return `${crop.name}: ${['sown', 'sprouting', 'leafing', 'in bud', 'ripe'][tile.crop.stage]}, about ${left} watered ${left === 1 ? 'day' : 'days'} left.`;
  }
  const crop = CROP_BY_ID.get(state.chosenSeed);
  if (tile.water === 0) return `Empty and dry. Sow ${crop?.name ?? 'a seed'} (3), then water it (2).`;
  return `Damp soil, ready for ${crop?.name ?? 'a seed'} (3).`;
}

/** The stall list for today. */
export function stallList(state) {
  return cropsForSeason(state.season).map((crop) => ({
    crop,
    price: crop.seedCost,
    affordable: canAfford(state, crop.seedCost),
  }));
}

export function seasonGoal(state) {
  return SEASON_GOALS[state.season] ?? '';
}

// world.js — the verbs. Each action checks the rules, spends the energy, changes the
// state and returns the one line the game says back to the player. Nothing here draws.

import { CROP_BY_ID, cropsForSeason, FESTIVALS, WEATHERS } from './crops.js';
import { advanceDay, crateValue, priceOf, sellHarvest } from './state.js';

export const COST = { till: 4, water: 2, plant: 2, harvest: 3, refill: 2, sleep: 0 };

/** What the stall is showing today: one crate of each crop the season grows. */
export function stallList(state) {
  return cropsForSeason(state.season).map((crop) => ({
    id: crop.id,
    name: crop.name,
    price: priceOf(crop, state.season, state.day),
    seedCost: crop.seedCost,
    note: crop.note,
  }));
}

/** Everything the crate holds, ready for the stall counter. */
export function crateList(state) {
  return Object.entries(state.crate)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => {
      const crop = CROP_BY_ID.get(id);
      return { id, name: crop ? crop.name : id, count, price: crop ? priceOf(crop, state.season, state.day) : 0 };
    });
}

function spend(state, amount) {
  if (state.energy < amount) return false;
  state.energy -= amount;
  return true;
}

function tileOf(state, at) {
  if (!at) return null;
  const bed = state.beds[at.bedIndex];
  if (!bed) return null;
  return bed.tiles.find((tile) => tile.row === at.row && tile.col === at.col) ?? null;
}

function wantsWater(state) {
  return state.weather !== 'rain';
}

/** Hoe: break new ground. */
export function till(state, at) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (tile.tilled) return { ok: false, line: 'That square is already broken.' };
  if (!spend(state, COST.till)) return { ok: false, line: 'You are too tired to lift the hoe.' };
  tile.tilled = true;
  tile.water = 0;
  state.stats.planted += 0;
  return { ok: true, line: 'The hoe turns a square of dark soil.' };
}

/** Watering can: give a square a drink. */
export function water(state, at) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (!tile.tilled) return { ok: false, line: 'Break the ground before you water it.' };
  if (tile.water >= 2) return { ok: false, line: 'That square is soaked already.' };
  if (state.can <= 0) return { ok: false, line: 'The can is empty. Visit the well.' };
  if (!spend(state, COST.water)) return { ok: false, line: 'Too tired to carry the can.' };
  state.can -= 1;
  tile.water = Math.min(2, tile.water + 1);
  state.stats.watered += 1;
  return { ok: true, line: `Watered — the square will drink tonight (${tile.water}/2).` };
}

/** Seed: put one seed in a tilled, empty square. */
export function plant(state, at, cropId) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (!tile.tilled) return { ok: false, line: 'Till the square first.' };
  if (tile.crop) return { ok: false, line: 'Something is already growing there.' };
  const crop = CROP_BY_ID.get(cropId);
  if (!crop) return { ok: false, line: 'Pick a seed from the pouch.' };
  if (crop.season !== state.season) return { ok: false, line: `${crop.name} will not take hold in ${state.season}.` };
  const held = state.seeds[crop.id] ?? 0;
  if (held <= 0) return { ok: false, line: `No ${crop.name} seed left — buy some at the stall.` };
  if (!spend(state, COST.plant)) return { ok: false, line: 'Too tired to kneel and sow.' };
  state.seeds[crop.id] = held - 1;
  tile.crop = { id: crop.id, stage: 0, regrow: crop.regrow };
  state.stats.planted += 1;
  return { ok: true, line: `${crop.name} sown — ${crop.days} watered nights to ripen.` };
}

/** Sickle: take a ripe crop into the crate. */
export function harvest(state, at) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (!tile.crop) return { ok: false, line: 'Nothing to cut there.' };
  const crop = CROP_BY_ID.get(tile.crop.id);
  if (!crop) return { ok: false, line: 'That plant has gone strange.' };
  if (tile.crop.stage < 4) return { ok: false, line: `${crop.name} is still ${['sown', 'sprouting', 'leafing', 'in bud'][tile.crop.stage]}.` };
  if (!spend(state, COST.harvest)) return { ok: false, line: 'Too tired to cut straight.' };
  const picked = crop.yield;
  state.crate[crop.id] = (state.crate[crop.id] ?? 0) + picked;
  state.stats.harvested += picked;
  if (crop.regrow > 0) {
    tile.crop.stage = 2;
    tile.crop.regrow = crop.regrow;
    return { ok: true, line: `+${picked} ${crop.name} to the crate. The plant will come back.` };
  }
  tile.crop = null;
  return { ok: true, line: `+${picked} ${crop.name} to the crate. The square is free.` };
}

/** Well: fill the can. */
export function refill(state) {
  if (state.can >= state.canMax) return { ok: false, line: 'The can is full.' };
  if (!spend(state, COST.refill)) return { ok: false, line: 'Too tired to haul the bucket.' };
  state.can = state.canMax;
  return { ok: true, line: 'The can is full again.' };
}

/** Stall: sell the crate. */
export function sellCrate(state) {
  const value = crateValue(state);
  if (value <= 0) return { ok: false, line: 'The crate is empty.' };
  const { sold, total } = sellHarvest(state);
  const fair = FESTIVALS[state.season];
  const onFair = fair && fair.day === state.day;
  return {
    ok: true,
    line: `${sold} item${sold === 1 ? '' : 's'} sold for ${total} marks${onFair ? ` — ${fair.name} pays well` : ''}.`,
  };
}

/** Stall: buy one seed. */
export function buySeed(state, cropId) {
  const crop = CROP_BY_ID.get(cropId);
  if (!crop) return { ok: false, line: 'The tray has no such seed.' };
  if (crop.season !== state.season) return { ok: false, line: `${crop.name} seed is out of season.` };
  if (state.gold < crop.seedCost) return { ok: false, line: `You need ${crop.seedCost} marks for that seed.` };
  state.gold -= crop.seedCost;
  state.seeds[crop.id] = (state.seeds[crop.id] ?? 0) + 1;
  return { ok: true, line: `Bought one ${crop.name} seed for ${crop.seedCost} marks.` };
}

/** Night: sleep, and let the garden move on. */
export function sleep(state) {
  const before = { season: state.season, day: state.day };
  const result = advanceDay(state);
  state.tool = state.tool ?? 'can';
  const fair = FESTIVALS[state.season];
  const fairToday = fair && fair.day === state.day;
  const line = result.weather === 'rain'
    ? `Rain fell. ${state.season}, day ${state.day}.`
    : `${state.season}, day ${state.day} — ${WEATHERS[result.weather].label.toLowerCase()}.`;
  return {
    ok: true,
    line: fairToday ? `${line} ${fair.name} today: the stall pays ${Math.round((fair.bonus - 1) * 100)}% more.` : line,
    before,
    grown: result.grown,
    watered: result.weather === 'rain',
    dry: wantsWater(state),
  };
}

/** The single entry point: a verb name, the state, and whatever the verb needs. */
export function act(state, verb, payload = {}) {
  switch (verb) {
    case 'till': return till(state, payload.at);
    case 'water': return water(state, payload.at);
    case 'plant': return plant(state, payload.at, payload.cropId);
    case 'harvest': return harvest(state, payload.at);
    case 'refill': return refill(state);
    case 'sell': return sellCrate(state);
    case 'buy': return buySeed(state, payload.cropId);
    case 'sleep': return sleep(state);
    default: return { ok: false, line: 'Nothing happens.' };
  }
}

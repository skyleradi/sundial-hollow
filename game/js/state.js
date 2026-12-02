// state.js — the garden's memory. It holds the day, the sky, the purse, the beds and
// the crate, and it owns the one rule that matters: a crop advances only on a day it
// drank. Everything else in the game asks this file what is true.

import { CROP_BY_ID, DAYS_IN_SEASON, FESTIVALS, SEASONS, WEATHERS, crateItem, cropsForSeason } from './crops.js';
import { newAnimals, newVillager, nightPass } from './life.js';
import { makeOrders, marketFactor, marketFor, refreshOrders } from './orders.js';
import { crateEntries, gradeOf } from './quality.js';

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = 4;
export const SAVE_KEY = 'sundial-hollow/v1';

/** A small deterministic generator, so a staged screenshot and a real run agree. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function emptyTile(row, col) {
  return { row, col, tilled: false, water: 0, crop: null };
}

function emptyBed(index) {
  const tiles = [];
  for (let row = 0; row < BED_ROWS; row += 1) {
    for (let col = 0; col < BED_COLS; col += 1) tiles.push(emptyTile(row, col));
  }
  return { index, tiles };
}

/** A fresh garden: four beds, a watering can, a little money and a handful of seed. */
export function newGame(seed = 1) {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) beds.push(emptyBed(i));
  const starter = cropsForSeason('Spring');
  const seeds = {};
  for (const crop of starter) seeds[crop.id] = 0;
  seeds[starter[0].id] = 6;
  seeds[starter[1].id] = 2;
  const game = {
    seed,
    rng: seed,
    season: 'Spring',
    day: 1,
    year: 1,
    weather: 'clear',
    tomorrow: 'clear',
    gold: 120,
    energy: 100,
    energyMax: 100,
    can: 12,
    canMax: 12,
    tool: 'can',
    seeds,
    crate: {},
    pantry: {},
    standing: 4,
    market: null,
    collapsed: false,
    beds,
    animals: newAnimals(),
    villager: newVillager(),
    pond: { stocked: 4 },
    fert: 2,
    upgrades: { can: 1, hoe: 1, sickle: 1 },
    orders: [],
    forecast: [],
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, slept: 0, collected: 0, caught: 0, filled: 0, missed: 0, cooked: 0, collapsed: 0, prizes: 0 },
    lastLine: '',
  };
  game.market = marketFor(game);
  game.orders = makeOrders(game);
  game.forecast = forecastFor(game, 3);
  return game;
}

/**
 * The sky for the next few days, rolled exactly the way the night will roll it, so the
 * calendar can be trusted: same seed, same day, same first draw.
 */
export function forecastFor(state, days = 3) {
  const out = [];
  let day = state.day;
  let year = state.year;
  let slept = state.stats.slept;
  for (let i = 0; i < days; i += 1) {
    const rng = makeRng(state.seed + day * 31 + year * 977 + slept * 7);
    const roll = rng();
    out.push(roll > 0.82 ? 'rain' : roll > 0.62 ? 'cloudy' : 'clear');
    day += 1;
    slept += 1;
    if (day > DAYS_IN_SEASON) {
      day = 1;
      year += 1;
    }
  }
  return out;
}

/** Every tilled square in the garden, flattened, for the growth pass. */
function* plantedTiles(state) {
  for (const bed of state.beds) {
    for (const tile of bed.tiles) {
      if (tile.crop) yield tile;
    }
  }
}

/** Today's price for a crop: the catalogue price, doubled down on a fair day. */
export function priceOf(crop, season, day) {
  const fair = FESTIVALS[season];
  const bonus = fair && fair.day === day ? fair.bonus : 1;
  return Math.round(crop.sellPrice * bonus);
}

export function isPlantable(state, crop) {
  return crop.season === state.season;
}

export function canAfford(state, crop) {
  return state.gold >= crop.seedCost;
}

/** What the crate would fetch at today's stall. */
/** What one bin of the crate would fetch: its price, its grade, today's market. */
export function binValue(state, id, grade, count = 1) {
  const crop = crateItem(id);
  if (!crop) return 0;
  return Math.round(priceOf(crop, state.season, state.day) * gradeOf(grade).mult * marketFactor(state, id) * count);
}

export function crateValue(state) {
  let total = 0;
  for (const { id, grade, count } of crateEntries(state)) total += binValue(state, id, grade, count);
  return total;
}

/** The standing the hollow keeps of you, 0 to 20. Nothing else is a harder teacher. */
export function addStanding(state, delta) {
  state.standing = Math.max(0, Math.min(20, (state.standing ?? 0) + delta));
  return state.standing;
}

/** Sell the whole crate, answer with what it paid. */
export function sellHarvest(state) {
  const total = crateValue(state);
  if (total <= 0) return { sold: 0, total: 0 };
  const sold = crateEntries(state).reduce((n, entry) => n + entry.count, 0);
  state.crate = {};
  state.gold += total;
  state.stats.sold += total;
  return { sold, total };
}

/**
 * One night. Crops that drank advance a stage; the rest wait. Rain waters everything
 * that is planted, and a clear sky dries one layer off every square. Then the date
 * moves, the energy comes back, and the weather for the new day is rolled.
 */
export function advanceDay(state) {
  const rng = makeRng(state.seed + state.day * 31 + state.year * 977 + state.stats.slept * 7);
  const grown = [];

  for (const tile of plantedTiles(state)) {
    const crop = CROP_BY_ID.get(tile.crop.id);
    if (!crop) continue;
    const drinks = tile.water > 0;
    const push = drinks ? (tile.fert ? 2 : 1) : 0;
    // a night it drank is a night it counted: this is what the grade is built from
    if (drinks && !state.collapsed) tile.nights = (tile.nights ?? 0) + 1;
    if (push > 0 && tile.crop.stage < 4) {
      tile.crop.stage = Math.min(4, tile.crop.stage + push);
      grown.push({ id: crop.id, stage: tile.crop.stage });
    }
    if (tile.crop.stage === 4 && crop.regrow > 0 && tile.crop.regrow > 0) {
      tile.crop.regrow -= 1;
    }
  }

  for (const bed of state.beds) {
    for (const tile of bed.tiles) {
      if (tile.tilled) tile.water = Math.max(0, tile.water - 1);
    }
  }

  state.day += 1;
  if (state.day > DAYS_IN_SEASON) {
    state.day = 1;
    const at = SEASONS.indexOf(state.season);
    state.season = SEASONS[(at + 1) % SEASONS.length];
    if (state.season === 'Spring') state.year += 1;
    for (const id of Object.keys(state.seeds)) {
      if (!cropsForSeason(state.season).some((crop) => crop.id === id)) delete state.seeds[id];
    }
  }

  const roll = rng();
  const sky = roll > 0.82 ? 'rain' : roll > 0.62 ? 'cloudy' : 'clear';
  state.weather = sky;
  state.tomorrow = roll > 0.9 ? 'rain' : 'clear';
  if (WEATHERS[sky].waters) {
    for (const bed of state.beds) {
      for (const tile of bed.tiles) if (tile.tilled) tile.water = 2;
    }
  }

  // A night with every planted square wet is a night the hollow remembers; one spent
  // collapsed on the path is not.
  const thirsty = state.beds.some((bed) => bed.tiles.some((tile) => tile.crop && tile.water === 0));
  if (!thirsty && !state.collapsed) addStanding(state, 1);
  state.collapsed = false;

  state.energy = state.energyMax;
  state.stats.slept += 1;
  state.market = marketFor(state);
  const missed = refreshOrders(state);
  if (missed > 0) state.stats.missed += missed;
  state.forecast = forecastFor(state, 3);
  const laid = nightPass(state, rng);
  state.lastLine = `${sky === 'rain' ? 'Rain' : sky === 'cloudy' ? 'Cloud' : 'Sun'} over ${state.season}, day ${state.day}.`;
  return { grown, weather: sky, laid };
}

/** A tile a click landed on, or null when the point is outside every bed. */
export function tileAt(state, bedIndex, row, col) {
  const bed = state.beds[bedIndex];
  if (!bed) return null;
  return bed.tiles.find((tile) => tile.row === row && tile.col === col) ?? null;
}

export function saveGame(state) {
  try {
    const copy = { ...state };
    delete copy.lastLine;
    localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (!state || !Array.isArray(state.beds) || state.beds.length !== BED_COUNT) return null;
    if (!SEASONS.includes(state.season)) return null;
    return state;
  } catch {
    return null;
  }
}

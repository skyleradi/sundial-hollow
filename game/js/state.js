// state.js — the garden's memory: the day, the weather, the purse, the beds, and
// the rules that carry water and growth from one sunrise to the next.

import { CROPS, CROP_BY_ID, DAYS_IN_SEASON, SEASONS, WEATHERS } from './crops.js';

const SAVE_KEY = 'sundial-hollow/save/v1';

/** Small deterministic generator, so a screenshot seed always grows the same garden. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Four beds, each three rows of four squares. */
export const BED_ROWS = 3;
export const BED_COLS = 4;
export const BED_COUNT = 4;

function emptyBed(index) {
  const tiles = [];
  for (let row = 0; row < BED_ROWS; row += 1) {
    for (let col = 0; col < BED_COLS; col += 1) {
      tiles.push({ row, col, tilled: false, water: 0, crop: null });
    }
  }
  return { index, tiles };
}

export function newGame(seed = 1) {
  const season = 'Spring';
  return {
    version: 1,
    seed,
    rngState: seed,
    season,
    seasonIndex: 0,
    day: 1,
    year: 1,
    gold: 140,
    energy: 100,
    energyMax: 100,
    can: 12,
    canMax: 12,
    weather: 'clear',
    tomorrow: 'clear',
    tool: 'hoe',
    chosenSeed: 'dewpea',
    seeds: { dewpea: 4, sunbell: 3, marrowwort: 2 },
    harvest: {},
    beds: Array.from({ length: BED_COUNT }, (_, i) => emptyBed(i)),
    tally: { sown: 0, picked: 0, earned: 0, daysWorked: 0 },
  };
}

export function bedTiles(state) {
  return state.beds.flatMap((bed) => bed.tiles);
}

export function tileAt(state, bedIndex, row, col) {
  const bed = state.beds[bedIndex];
  if (!bed) return null;
  return bed.tiles.find((tile) => tile.row === row && tile.col === col) ?? null;
}

export function isPlantable(state, tile) {
  return Boolean(tile) && tile.tilled && !tile.crop;
}

export function cropOf(tile) {
  return tile?.crop ? CROP_BY_ID.get(tile.crop.id) : null;
}

/** Day rollover: growth first, then the new day's weather, then the season clock. */
export function advanceDay(state, rng) {
  const grown = [];
  for (const tile of bedTiles(state)) {
    if (!tile.crop) {
      tile.water = Math.max(0, tile.water - 1);
      continue;
    }
    const crop = CROP_BY_ID.get(tile.crop.id);
    if (tile.water > 0 && tile.crop.stage < 4) {
      const step = crop.season === 'Winter' && state.weather === 'rain' ? 1 : 1;
      tile.crop.stage = Math.min(4, tile.crop.stage + step);
      grown.push({ tile, crop });
    }
    tile.water = Math.max(0, tile.water - 1);
  }

  state.day += 1;
  if (state.day > DAYS_IN_SEASON) {
    state.day = 1;
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    state.season = SEASONS[state.seasonIndex];
    if (state.seasonIndex === 0) state.year += 1;
    for (const tile of bedTiles(state)) {
      if (tile.crop && tile.crop.stage < 4) tile.crop.stage = Math.min(4, tile.crop.stage);
    }
  }

  state.weather = rollWeather(rng);
  state.tomorrow = rollWeather(rng);
  state.energy = state.energyMax;
  state.can = state.canMax;
  state.tally.daysWorked += 1;
  if (state.weather === 'rain') {
    for (const tile of bedTiles(state)) if (tile.crop) tile.water = 2;
  }
  return grown;
}

function rollWeather(rng) {
  return WEATHERS[Math.floor(rng() * WEATHERS.length)];
}

/** The stall pays a little more for a crop in its own season, a little less out of it. */
export function priceOf(crop, season) {
  if (crop.season === season) return crop.sellPrice;
  return Math.round(crop.sellPrice * 0.65);
}

/** Sells the whole crate. Returns the marks earned. */
export function sellHarvest(state) {
  let earned = 0;
  for (const [id, count] of Object.entries(state.harvest)) {
    if (!count) continue;
    const crop = CROP_BY_ID.get(id);
    earned += priceOf(crop, state.season) * count;
  }
  state.gold += earned;
  state.harvest = {};
  state.tally.earned += earned;
  return earned;
}

export function seedCount(state, id) {
  return state.seeds[id] ?? 0;
}

export function harvestCount(state, id) {
  return state.harvest[id] ?? 0;
}

export function canAfford(state, cost) {
  return state.gold >= cost;
}

/** A crop the stall will sell today, only in its own season. */
export function stallStock(season) {
  return CROPS.filter((crop) => crop.season === season);
}

export function saveGame(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1 || !Array.isArray(parsed.beds)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* a browser with storage off still plays */ }
}

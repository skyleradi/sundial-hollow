// shots.js — the four staged mornings the screenshots are taken on. Each one builds a
// garden in a fixed, repeatable state so a shot never depends on luck or timing.

import { CROP_BY_ID } from './crops.js';
import { newGame } from './state.js';

const PLANTINGS = {
  cover: [
    { bed: 0, row: 0, col: 0, id: 'dewpea', stage: 4, water: 1 },
    { bed: 0, row: 0, col: 1, id: 'dewpea', stage: 3, water: 2 },
    { bed: 0, row: 0, col: 2, id: 'dewpea', stage: 2, water: 2 },
    { bed: 0, row: 1, col: 0, id: 'sunbell', stage: 4, water: 1 },
    { bed: 0, row: 1, col: 1, id: 'sunbell', stage: 3, water: 2 },
    { bed: 0, row: 1, col: 2, id: 'sunbell', stage: 1, water: 2 },
    { bed: 0, row: 2, col: 0, id: 'marrowwort', stage: 2, water: 2 },
    { bed: 0, row: 2, col: 1, id: 'marrowwort', stage: 1, water: 1 },
    { bed: 0, row: 2, col: 2, id: 'marrowwort', stage: 0, water: 2 },
    { bed: 1, row: 0, col: 0, id: 'marrowwort', stage: 4, water: 1 },
    { bed: 1, row: 0, col: 1, id: 'sunbell', stage: 2, water: 2 },
    { bed: 1, row: 1, col: 0, id: 'dewpea', stage: 1, water: 2 },
    { bed: 1, row: 1, col: 1, id: 'marrowwort', stage: 3, water: 2 },
    { bed: 2, row: 0, col: 0, id: 'sunbell', stage: 3, water: 2 },
    { bed: 2, row: 0, col: 1, id: 'dewpea', stage: 2, water: 2 },
    { bed: 2, row: 0, col: 2, id: 'sunbell', stage: 1, water: 1 },
    { bed: 2, row: 1, col: 0, id: 'marrowwort', stage: 4, water: 1 },
    { bed: 2, row: 1, col: 1, id: 'sunbell', stage: 3, water: 2 },
    { bed: 2, row: 1, col: 2, id: 'dewpea', stage: 2, water: 2 },
    { bed: 2, row: 2, col: 0, id: 'dewpea', stage: 4, water: 1 },
    { bed: 2, row: 2, col: 1, id: 'marrowwort', stage: 2, water: 2 },
    { bed: 2, row: 2, col: 2, id: 'sunbell', stage: 1, water: 2 },
    { bed: 3, row: 0, col: 0, id: 'marrowwort', stage: 2, water: 2 },
    { bed: 3, row: 0, col: 1, id: 'sunbell', stage: 4, water: 1 },
    { bed: 3, row: 1, col: 0, id: 'dewpea', stage: 3, water: 2 },
    { bed: 3, row: 1, col: 1, id: 'marrowwort', stage: 1, water: 2 },
    { bed: 3, row: 2, col: 0, id: 'sunbell', stage: 2, water: 1 },
  ],
  water: [
    { bed: 0, row: 0, col: 0, id: 'sunbell', stage: 2, water: 2 },
    { bed: 0, row: 0, col: 1, id: 'sunbell', stage: 2, water: 2 },
    { bed: 0, row: 1, col: 0, id: 'dewpea', stage: 3, water: 1 },
    { bed: 0, row: 1, col: 1, id: 'dewpea', stage: 3, water: 1 },
    { bed: 0, row: 2, col: 0, id: 'marrowwort', stage: 1, water: 2 },
    { bed: 0, row: 2, col: 1, id: 'marrowwort', stage: 1, water: 1 },
    { bed: 1, row: 0, col: 0, id: 'marrowwort', stage: 4, water: 1 },
    { bed: 1, row: 1, col: 1, id: 'sunbell', stage: 4, water: 1 },
  ],
  harvest: [
    { bed: 0, row: 0, col: 0, id: 'dewpea', stage: 4, water: 1 },
    { bed: 0, row: 0, col: 1, id: 'dewpea', stage: 4, water: 1 },
    { bed: 0, row: 0, col: 2, id: 'dewpea', stage: 3, water: 2 },
    { bed: 0, row: 1, col: 0, id: 'sunbell', stage: 4, water: 1 },
    { bed: 0, row: 1, col: 1, id: 'sunbell', stage: 4, water: 1 },
    { bed: 1, row: 0, col: 0, id: 'marrowwort', stage: 4, water: 1 },
    { bed: 1, row: 0, col: 1, id: 'marrowwort', stage: 3, water: 2 },
    { bed: 1, row: 1, col: 0, id: 'dewpea', stage: 2, water: 2 },
    { bed: 1, row: 1, col: 1, id: 'sunbell', stage: 1, water: 2 },
  ],
  dusk: [
    { bed: 0, row: 0, col: 0, id: 'sunbell', stage: 4, water: 1 },
    { bed: 0, row: 0, col: 1, id: 'sunbell', stage: 3, water: 2 },
    { bed: 0, row: 1, col: 0, id: 'marrowwort', stage: 4, water: 1 },
    { bed: 0, row: 1, col: 1, id: 'marrowwort', stage: 2, water: 2 },
    { bed: 0, row: 2, col: 0, id: 'dewpea', stage: 4, water: 1 },
    { bed: 0, row: 2, col: 1, id: 'dewpea', stage: 1, water: 2 },
    { bed: 1, row: 0, col: 0, id: 'sunbell', stage: 4, water: 1 },
    { bed: 1, row: 1, col: 0, id: 'marrowwort', stage: 3, water: 2 },
    { bed: 1, row: 1, col: 1, id: 'dewpea', stage: 4, water: 1 },
  ],
};

const EXTRAS = {
  cover: {
    tool: 'can', phase: 0.32, toast: 'Day 12 of Spring · the beds are coming on',
    crate: { dewpea: 3, sunbell: 1 }, gold: 268, seeds: { dewpea: 4, sunbell: 3, marrowwort: 2 },
    hover: { bedIndex: 0, row: 0, col: 0 }, hint: 'Dewpea is <b>ready</b>. Cut it with the sickle (4).',
  },
  water: {
    tool: 'can', phase: 0.16, toast: 'Watered. Two days of moisture a pour.',
    crate: {}, gold: 172, seeds: { dewpea: 2, sunbell: 4, marrowwort: 1 },
    hover: { bedIndex: 0, row: 2, col: 0 }, heldWater: true,
    hint: 'The can holds twelve pours. Fill it at the well (2, then click the well).',
  },
  harvest: {
    tool: 'sickle', phase: 0.42, toast: '+2 Dewpea — 68 marks at the stall',
    crate: { dewpea: 2, sunbell: 1, marrowwort: 1 }, gold: 412, seeds: { dewpea: 1, sunbell: 2, marrowwort: 1 },
    hover: { bedIndex: 0, row: 0, col: 0 }, hint: 'Cut the ripe ones, then sell the crate (5).',
  },
  dusk: {
    tool: 'crate', phase: 0.86, toast: 'Sold 7 — 486 marks. The stall closes at dusk.',
    crate: { dewpea: 4, sunbell: 2, marrowwort: 1 }, gold: 486, seeds: { dewpea: 3, sunbell: 2, marrowwort: 2 },
    hover: { bedIndex: 1, row: 0, col: 0 }, shop: true,
    hint: 'Sell the whole crate (5). Seeds for next spring are <b>half price</b> at dusk.',
  },
};

/** Fills a fresh garden with one of the staged layouts. */
export function buildShot(name) {
  const state = newGame(1);
  const layout = PLANTINGS[name] ?? PLANTINGS.cover;
  const extra = EXTRAS[name] ?? EXTRAS.cover;
  state.day = name === 'cover' ? 12 : name === 'water' ? 6 : name === 'harvest' ? 19 : 24;
  state.gold = extra.gold;
  state.energy = 84;
  state.can = name === 'water' ? 7 : 11;
  state.seeds = { ...extra.seeds };
  state.harvest = { ...extra.crate };
  state.tool = extra.tool;
  state.weather = name === 'water' ? 'cloudy' : 'clear';
  state.chosenSeed = 'sunbell';

  for (const plot of layout) {
    const tile = state.beds[plot.bed].tiles.find((t) => t.row === plot.row && t.col === plot.col);
    if (!tile) continue;
    tile.tilled = true;
    tile.water = plot.water;
    tile.crop = { id: plot.id, stage: plot.stage };
  }
  // turn the rest of the first two beds so the soil reads as worked ground
  for (const bed of state.beds.slice(0, 2)) {
    for (const tile of bed.tiles) if (!tile.crop) tile.tilled = true;
  }
  return { state, extra };
}

export function cropNameOf(id) {
  return CROP_BY_ID.get(id)?.name ?? id;
}

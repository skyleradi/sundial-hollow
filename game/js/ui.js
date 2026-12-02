// ui.js — the paper beside the drawing: calendar, purse, seed pouch, toolbelt and the
// one line the garden says back. Every function here reads the state and writes DOM.

import { drawToolGlyph } from './art.js';
import { CROP_BY_ID, DAYS_IN_SEASON, FESTIVALS, SEASON_GOALS, SEASONS, WEATHERS, cropsForSeason } from './crops.js';
import { crateValue } from './state.js';
import { crateList, stallList } from './world.js';

const el = (id) => document.getElementById(id);

let toastTimer = null;
let builtFor = { season: null, day: 0, seeds: 0, tool: null };

/** Write one line into the dark strip above the beds. */
export function toast(message, ok = true) {
  const node = el('toast-line');
  if (!node) return;
  node.textContent = message;
  node.classList.toggle('bad', !ok);
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2600);
}

export function hint(text) {
  const node = el('hint-text');
  if (node) node.textContent = text;
}

/** The default line, chosen from what is actually in the garden. */
export function hintFor(state) {
  const ripe = state.beds.flatMap((bed) => bed.tiles).filter((tile) => tile.crop && tile.crop.stage === 4).length;
  const dry = state.beds.flatMap((bed) => bed.tiles).filter((tile) => tile.tilled && tile.water === 0).length;
  if (ripe > 0) return `${ripe} square${ripe === 1 ? '' : 's'} ready to cut — sickle, then the stall.`;
  if (dry > 0) return `${dry} watered square${dry === 1 ? ' needs' : 's need'} a drink before nightfall.`;
  if (state.energy < 12) return 'You are nearly spent. The cottage door is open.';
  if (crateValue(state) > 0) return 'The crate has something in it — the stall counter will buy it.';
  return 'Till a square, sow a seed, water it. A crop only grows on a night it drank.';
}

function buildCalendar(state) {
  const grid = el('day-grid');
  if (!grid) return;
  grid.textContent = '';
  const fair = FESTIVALS[state.season];
  for (let day = 1; day <= DAYS_IN_SEASON; day += 1) {
    const cell = document.createElement('i');
    cell.textContent = String(day);
    if (day < state.day) cell.className = 'past';
    if (day === state.day) cell.className = 'today';
    if (fair && fair.day === day) cell.classList.add('fair');
    grid.appendChild(cell);
  }
}

function buildSeeds(state) {
  const list = el('seed-list');
  if (!list) return;
  list.textContent = '';
  for (const crop of cropsForSeason(state.season)) {
    const held = state.seeds[crop.id] ?? 0;
    const li = document.createElement('li');
    li.dataset.crop = crop.id;
    if (held <= 0) li.classList.add('empty');
    if (state.chosen === crop.id) li.classList.add('chosen');
    const pip = document.createElement('span');
    pip.className = 'pip';
    pip.style.background = crop.fruit;
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = crop.name;
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = held > 0 ? `× ${held}` : `${crop.seedCost} m`;
    li.append(pip, name, count);
    li.title = held > 0 ? `${crop.note}` : `${crop.note} Click to buy one for ${crop.seedCost} marks.`;
    list.appendChild(li);
  }
}

function paintGlyphs(state) {
  for (const slot of document.querySelectorAll('#toolbelt .slot')) {
    const canvas = slot.querySelector('canvas');
    if (canvas) drawToolGlyph(canvas.getContext('2d'), slot.dataset.tool, 34, 34);
    slot.classList.toggle('active', slot.dataset.tool === state.tool);
  }
}

/** Bring the whole HUD up to date. Cheap parts run every frame, lists only on change. */
export function sync(state) {
  const seasonLabel = el('season-label');
  if (seasonLabel) seasonLabel.textContent = state.season;
  const yearLabel = el('year-label');
  if (yearLabel) yearLabel.textContent = `Year ${state.year}`;
  const dayLabel = el('day-label');
  if (dayLabel) dayLabel.textContent = `Day ${state.day} / ${DAYS_IN_SEASON}`;
  const weather = el('weather-label');
  if (weather) weather.textContent = (WEATHERS[state.weather] ?? WEATHERS.clear).label;
  const almanac = el('almanac');
  if (almanac) almanac.textContent = SEASON_GOALS[state.season] ?? '';
  const gold = el('gold');
  if (gold) gold.textContent = String(state.gold);
  const crate = el('crate-value');
  if (crate) crate.textContent = String(crateValue(state));

  const energyFill = el('energy-fill');
  if (energyFill) energyFill.style.width = `${Math.max(0, Math.min(1, state.energy / state.energyMax)) * 100}%`;
  const energyLabel = el('energy-label');
  if (energyLabel) energyLabel.textContent = `${state.energy}`;
  const canFill = el('can-fill');
  if (canFill) canFill.style.width = `${Math.max(0, Math.min(1, state.can / state.canMax)) * 100}%`;
  const canLabel = el('can-label');
  if (canLabel) canLabel.textContent = `${state.can}/${state.canMax}`;

  const seedKey = cropsForSeason(state.season).map((crop) => state.seeds[crop.id] ?? 0).join(',');
  if (builtFor.season !== state.season || builtFor.day !== state.day) {
    buildCalendar(state);
    buildSeeds(state);
    builtFor = { season: state.season, day: state.day, seeds: seedKey, tool: state.tool };
  } else if (builtFor.seeds !== seedKey) {
    buildSeeds(state);
    builtFor.seeds = seedKey;
  } else if (state.chosen && state.chosen !== builtFor.chosen) {
    buildSeeds(state);
  }
  builtFor.chosen = state.chosen;
  if (builtFor.tool !== state.tool) {
    paintGlyphs(state);
    builtFor.tool = state.tool;
  }
}

/** Draw the tool glyphs once, before the first frame. */
export function initTools(state) {
  paintGlyphs(state);
}

export { SEASONS, crateList, stallList };

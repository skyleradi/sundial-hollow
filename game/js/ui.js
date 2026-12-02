// ui.js — the paper beside the drawing: calendar, purse, seed pouch, toolbelt and the
// one line the garden says back. Every function here reads the state and writes DOM.

import { drawToolGlyph } from './art.js';
import { CROP_BY_ID, DAYS_IN_SEASON, FESTIVALS, GOOD_BY_ID, SEASON_GOALS, SEASONS, WEATHERS, cropsForSeason } from './crops.js';
import { crateValue } from './state.js';
import { dueIn, orderLine, orderReady } from './orders.js';
import { DISHES, dishNeeds, pantryList, quoteDish } from './kitchen.js';
import { crateEntries, gradeName } from './quality.js';
import { UPGRADES, crateList, stallList } from './world.js';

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
  const waiting = (state.animals ?? []).filter((animal) => animal.produce > 0).length;
  if (ripe > 0) return `${ripe} square${ripe === 1 ? '' : 's'} ready to cut — sickle, then the stall.`;
  if (waiting > 0) return `${waiting} animal${waiting === 1 ? ' has' : 's have'} something in the straw — click the paddock to take it.`;
  if (dry > 0) return `${dry} watered square${dry === 1 ? ' needs' : 's need'} a drink before nightfall.`;
  if (state.energy < 12) return 'You are nearly spent. The cottage door is open.';
  if (crateValue(state) > 0) return 'The crate has something in it — the stall counter will buy it.';
  if (state.villager && !state.villager.talked) return `${state.villager.name} is at the fence. A word costs nothing.`;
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

function buildBarn(state) {
  const list = el('barn-list');
  if (!list) return;
  list.textContent = '';
  const pips = (hearts) => {
    const full = Math.max(0, Math.min(5, Math.round(hearts / 2)));
    return '●'.repeat(full) + '○'.repeat(5 - full);
  };
  for (const animal of state.animals ?? []) {
    const li = document.createElement('li');
    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = animal.name;
    const hearts = document.createElement('span');
    hearts.className = 'hearts';
    hearts.textContent = pips(animal.hearts);
    const mark = document.createElement('span');
    if (animal.produce > 0) {
      mark.className = 'ready';
      mark.textContent = animal.kind === 'cow' ? 'milk' : 'egg';
    } else {
      mark.className = 'idle';
      mark.textContent = animal.fed ? 'fed' : 'hungry';
    }
    li.append(who, hearts, mark);
    list.appendChild(li);
  }
  if (state.villager) {
    const li = document.createElement('li');
    const who = document.createElement('span');
    who.className = 'who';
    who.textContent = state.villager.name;
    const hearts = document.createElement('span');
    hearts.className = 'hearts';
    hearts.textContent = pips(state.villager.hearts * 1.25);
    const mark = document.createElement('span');
    mark.className = state.villager.talked ? 'idle' : 'ready';
    mark.textContent = state.villager.talked ? 'said' : 'at the fence';
    li.append(who, hearts, mark);
    list.appendChild(li);
  }
}

/** The board: three notes, what each wants, how long is left, and what it pays. */
function buildBoard(state) {
  const list = el('order-list');
  if (!list) return;
  list.textContent = '';
  for (const order of state.orders ?? []) {
    const li = document.createElement('li');
    if (!orderReady(state, order)) li.className = 'short';
    li.dataset.order = order.id;
    li.title = `${order.from} pays ${order.reward} marks for ${order.count} ${order.name} — due ${dueIn(state, order)}`;
    const from = document.createElement('span');
    from.className = 'from';
    from.textContent = order.from;
    const need = document.createElement('span');
    need.className = 'need';
    need.textContent = `${orderLine(order)} · ${dueIn(state, order)}`;
    const pay = document.createElement('span');
    pay.className = 'pay';
    pay.textContent = `${order.reward}`;
    li.append(from, need, pay);
    list.appendChild(li);
  }
  const compost = document.querySelector('#shop button[data-shop="compost"]');
  if (compost) {
    compost.textContent = `Compost ${state.fert ?? 0}·45`;
    compost.disabled = (state.fert ?? 0) >= 9;
  }
  for (const key of ['can', 'hoe', 'sickle']) {
    const button = document.querySelector(`#shop button[data-shop="${key}"]`);
    if (!button) continue;
    const level = state.upgrades?.[key] ?? 1;
    button.textContent = level >= 3 ? `${key} max` : `${key} ${level}·${UPGRADES[key].costs[level + 1]}`;
    button.disabled = level >= 3;
  }
}

const nameOf = (id) => CROP_BY_ID.get(id)?.name ?? GOOD_BY_ID.get(id)?.name ?? id;

/** The kitchen sheet: what each dish pays from the crate as it stands, and what is in the pantry. */
export function refreshKitchen(state) {
  const sheet = el('kitchen');
  if (!sheet || sheet.hidden) return;
  const list = el('kitchen-list');
  if (list) {
    list.textContent = '';
    for (const dish of DISHES) {
      const worth = quoteDish(state, dish);
      const li = document.createElement('li');
      li.dataset.dish = dish.id;
      const name = document.createElement('span');
      name.className = 'dish';
      name.textContent = dish.name;
      const need = document.createElement('span');
      need.className = 'need';
      need.textContent = dishNeeds(state, dish).join(' · ');
      const pay = document.createElement('span');
      pay.className = 'pay';
      pay.textContent = worth === null ? '—' : `${worth}`;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.cook = dish.id;
      button.textContent = 'Cook';
      button.title = `${dish.note} Heat ${dish.energy}.`;
      button.disabled = worth === null || state.energy < dish.energy;
      li.append(name, need, pay, button);
      list.appendChild(li);
    }
  }
  const pantry = el('pantry-list');
  if (pantry) {
    pantry.textContent = '';
    const held = pantryList(state);
    if (!held.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Nothing cooked yet.';
      pantry.appendChild(li);
    }
    for (const dish of held) {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'dish';
      name.textContent = `${dish.count}× ${dish.name}`;
      const pay = document.createElement('span');
      pay.className = 'pay';
      pay.textContent = `${dish.worth}`;
      li.append(name, pay);
      pantry.appendChild(li);
    }
  }
  const grades = el('crate-grades-list');
  if (grades) {
    grades.textContent = '';
    const entries = crateEntries(state);
    if (!entries.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'The crate is empty.';
      grades.appendChild(li);
    }
    for (const entry of entries) {
      const li = document.createElement('li');
      li.dataset.grade = String(entry.grade);
      const name = document.createElement('span');
      name.className = 'dish';
      name.textContent = `${entry.count}× ${nameOf(entry.id)}`;
      const grade = document.createElement('span');
      grade.className = `grade g${entry.grade}`;
      grade.textContent = gradeName(entry.grade);
      li.append(name, grade);
      grades.appendChild(li);
    }
  }
}

/** Open the cottage's kitchen sheet. */
export function openKitchen(state) {
  const sheet = el('kitchen');
  if (!sheet) return;
  sheet.hidden = false;
  refreshKitchen(state);
}

export function closeKitchen() {
  const sheet = el('kitchen');
  if (sheet) sheet.hidden = true;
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
  const standingLabel = el('standing-label');
  if (standingLabel) standingLabel.textContent = `${state.standing ?? 0}/20`;
  const standingFill = el('standing-fill');
  if (standingFill) standingFill.style.width = `${Math.max(0, Math.min(1, (state.standing ?? 0) / 20)) * 100}%`;
  const marketLine = el('market-line');
  if (marketLine) {
    const hot = state.market?.hot;
    marketLine.textContent = hot
      ? `Market day — ${nameOf(hot)} is shouted for, ${nameOf(state.market.cold)} is glutted.`
      : '';
  }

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
  const barnKey = (state.animals ?? []).map((animal) => `${animal.hearts}:${animal.produce}:${animal.fed ? 1 : 0}`).join(',')
    + `|${state.villager ? `${state.villager.hearts}:${state.villager.talked ? 1 : 0}` : ''}`;
  if (barnKey !== builtFor.barn) {
    buildBarn(state);
    builtFor.barn = barnKey;
  }
  if (builtFor.tool !== state.tool) {
    paintGlyphs(state);
    builtFor.tool = state.tool;
  }

  const forecastKey = (state.forecast ?? []).join(',');
  if (forecastKey !== builtFor.forecast) {
    const forecast = el('forecast');
    if (forecast) {
      const words = (state.forecast ?? []).map((sky) => (WEATHERS[sky] ?? WEATHERS.clear).label.split(' ')[0].toLowerCase());
      forecast.textContent = `Next: ${words.join(' · ')}`;
    }
    builtFor.forecast = forecastKey;
  }

  const boardKey = (state.orders ?? []).map((order) => `${order.id}:${order.count}:${orderReady(state, order) ? 1 : 0}`).join(',')
    + `|${state.fert}|${state.upgrades?.can}${state.upgrades?.hoe}${state.upgrades?.sickle}`;
  if (boardKey !== builtFor.board) {
    buildBoard(state);
    builtFor.board = boardKey;
  }
}

/** Draw the tool glyphs once, before the first frame. */
export function initTools(state) {
  paintGlyphs(state);
}

export { SEASONS, crateList, stallList };

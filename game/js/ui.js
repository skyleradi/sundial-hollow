// ui.js — the parchment layer. It reads the game state and writes the calendar, the
// seed pouch, the harvest crate, the coin total and the tool belt. Nothing else.

import { drawToolGlyph } from './art.js';
import { CROP_BY_ID, DAYS_IN_SEASON, FESTIVALS, SEASONS } from './crops.js';
import { stallList } from './world.js';

const TOOLS = [
  { id: 'hoe', label: 'Hoe', key: '1' },
  { id: 'can', label: 'Can', key: '2' },
  { id: 'seed', label: 'Seed', key: '3' },
  { id: 'sickle', label: 'Sickle', key: '4' },
  { id: 'crate', label: 'Crate', key: '5' },
];

const el = {};

export function bindUi() {
  el.seasonName = document.getElementById('season-name');
  el.yearLabel = document.getElementById('year-label');
  el.dayGrid = document.getElementById('day-grid');
  el.weather = document.getElementById('weather-label');
  el.clock = document.getElementById('clock-label');
  el.seedList = document.getElementById('seed-list');
  el.harvestList = document.getElementById('harvest-list');
  el.coin = document.getElementById('coin-total');
  el.belt = document.getElementById('tool-belt');
  el.hint = document.getElementById('hint-text');
  el.toast = document.getElementById('toast-line');
  buildBelt();
}

function buildBelt() {
  el.belt.innerHTML = '';
  for (const tool of TOOLS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tool';
    button.dataset.tool = tool.id;
    const canvas = document.createElement('canvas');
    canvas.width = 60;
    canvas.height = 51;
    drawToolGlyph(canvas.getContext('2d'), tool.id, 60, 51);
    const name = document.createElement('span');
    name.textContent = tool.label;
    const key = document.createElement('span');
    key.className = 'key';
    key.textContent = tool.key;
    button.append(canvas, name, key);
    el.belt.append(button);
  }
}

export function onToolClick(handler) {
  el.belt.addEventListener('click', (event) => {
    const button = event.target.closest('.tool');
    if (button) handler(button.dataset.tool);
  });
}

export function renderCalendar(state, phaseLabel) {
  el.seasonName.textContent = state.season;
  el.yearLabel.textContent = `Year ${state.year}`;
  const festival = FESTIVALS[state.season];
  const cells = [];
  for (let day = 1; day <= DAYS_IN_SEASON; day += 1) {
    const li = document.createElement('li');
    li.textContent = String(day);
    if (day < state.day) li.className = 'past';
    if (day === state.day) li.className = 'today';
    if (festival && day === festival.day && day !== state.day) li.classList.add('festival');
    cells.push(li);
  }
  el.dayGrid.replaceChildren(...cells);
  el.weather.textContent = state.weather === 'rain' ? 'Rain' : state.weather === 'cloudy' ? 'Cloud' : 'Clear';
  el.weather.className = state.weather === 'rain' ? 'rain' : '';
  el.clock.textContent = phaseLabel;
}

export function renderPouch(state) {
  const ids = Object.keys(state.seeds).filter((id) => state.seeds[id] > 0);
  const rows = ids.map((id) => {
    const crop = CROP_BY_ID.get(id);
    const li = document.createElement('li');
    if (crop.season !== state.season) li.classList.add('empty');
    if (id === state.chosenSeed) li.style.outline = '1px solid rgba(79,107,58,0.5)';
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.background = crop.fruit;
    const name = document.createElement('span');
    name.textContent = crop.name;
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = `x${state.seeds[id]}`;
    li.append(swatch, name, count);
    return li;
  });
  if (!rows.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No seeds — buy some at the stall.';
    rows.push(li);
  }
  el.seedList.replaceChildren(...rows);
}

export function renderCrate(state) {
  const ids = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  const rows = ids.map((id) => {
    const crop = CROP_BY_ID.get(id);
    const li = document.createElement('li');
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.background = crop.fruit;
    const name = document.createElement('span');
    name.textContent = crop.name;
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = `x${state.harvest[id]}`;
    li.append(swatch, name, count);
    return li;
  });
  if (!rows.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Nothing picked yet.';
    rows.push(li);
  }
  el.harvestList.replaceChildren(...rows);
  el.coin.textContent = String(state.gold);
}

export function renderBelt(state) {
  for (const button of el.belt.querySelectorAll('.tool')) {
    button.classList.toggle('chosen', button.dataset.tool === state.tool);
  }
}

export function renderHint(html) {
  el.hint.innerHTML = html;
}

let toastTimer = 0;
export function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2400);
}

/** A small shop card over the garden when the player stands at the stall. */
export function renderStall(state, isOpen) {
  let card = document.getElementById('buy-card');
  if (!card) {
    card = document.createElement('section');
    card.id = 'buy-card';
    card.className = 'panel';
    card.innerHTML = '<h2>Seed stall</h2><ul id="buy-list"></ul>';
    document.getElementById('stage').append(card);
  }
  card.classList.toggle('open', isOpen);
  if (!isOpen) return;
  const list = card.querySelector('#buy-list');
  const rows = stallList(state).map(({ crop, price, affordable }) => {
    const li = document.createElement('li');
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.background = crop.fruit;
    const name = document.createElement('span');
    name.textContent = `${crop.name} · ${crop.days}d`;
    const cost = document.createElement('span');
    cost.className = 'buy-price';
    cost.textContent = `${price}`;
    cost.style.opacity = affordable ? '1' : '0.4';
    const key = document.createElement('span');
    key.className = 'buy-key';
    key.textContent = 'buy';
    li.append(swatch, name, cost, key);
    li.dataset.seed = crop.id;
    li.style.cursor = 'pointer';
    return li;
  });
  list.replaceChildren(...rows);
}

export function renderedSeason() {
  return SEASONS;
}

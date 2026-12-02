// main.js — the frame loop and the wiring. It owns the clock the picture needs (light,
// sway, rain), turns clicks into verbs, and keeps the HUD honest.

import { CROP_BY_ID } from './crops.js';
import { attachInput } from './input.js';
import { VIEW_H, VIEW_W, animalAt, drawScene, hitTile, inPaddock, inPond, inVillager, tilePos } from './render.js';
import { buildShot } from './shots.js';
import { makeOrders } from './orders.js';
import { forecastFor, loadGame, newGame, saveGame } from './state.js';
import * as ui from './ui.js';
import * as world from './world.js';

const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');

const state = loadGame() ?? newGame(Date.now() % 100000);

const view = {
  time: 0,
  phase: 0.1,
  tool: state.tool ?? 'can',
  chosen: state.chosen ?? null,
  hover: null,
  pointer: null,
  heldWater: 0,
  gardener: { x: 500, y: 470, facing: 1 },
};

if (!state.chosen) {
  const first = Object.keys(state.seeds).find((id) => (state.seeds[id] ?? 0) > 0);
  state.chosen = first ?? null;
}
view.chosen = state.chosen;

function say(result) {
  ui.toast(result.line, result.ok);
  if (!result.ok) return result;
  ui.sync(state);
  return result;
}

function placeGardener(at) {
  const pos = tilePos(at.bedIndex, at.row, at.col);
  view.gardener = { x: pos.x - 44, y: pos.y + 14, facing: 1 };
}

function useTool(at) {
  placeGardener(at);
  if (view.tool === 'hoe') return say(world.act(state, 'till', { at }));
  if (view.tool === 'can') {
    const result = say(world.act(state, 'water', { at }));
    if (result.ok) {
      view.heldWater = 1;
      view.pour = 1;
      state.pourAt = at;
    }
    return result;
  }
  if (view.tool === 'seed') {
    if (!state.chosen) return say({ ok: false, line: 'Pick a seed in the pouch first.' });
    return say(world.act(state, 'plant', { at, cropId: state.chosen }));
  }
  if (view.tool === 'sickle') return say(world.act(state, 'harvest', { at }));
  if (view.tool === 'fert') return say(world.act(state, 'fert', { at }));
  const tile = state.beds[at.bedIndex].tiles.find((t) => t.row === at.row && t.col === at.col);
  if (tile && tile.crop && tile.crop.stage === 4) {
    view.tool = 'sickle';
    state.tool = 'sickle';
    return say(world.act(state, 'harvest', { at }));
  }
  return say({ ok: false, line: 'The crate tool only cuts ripe crops — or click the stall to sell.' });
}

attachInput(canvas, {
  tile(at) {
    useTool(at);
  },
  well() {
    view.heldWater = 1;
    say(world.act(state, 'refill'));
  },
  stall() {
    const result = say(world.act(state, 'sell'));
    if (result.ok) view.heldWater = 0;
  },
  cottage() {
    const result = say(world.act(state, 'sleep'));
    view.phase = 0.08;
    view.heldWater = 0;
    if (result.ok) saveGame(state);
  },
  paddock(p) {
    const animal = animalAt(state, p.x, p.y);
    if (!animal) return say({ ok: false, line: 'Only straw and the coop there.' });
    view.gardener = { x: animal.kind === 'cow' ? 300 : 288, y: animal.kind === 'cow' ? 456 : 448, facing: -1 };
    if (animal.produce > 0) return say(world.act(state, 'collect', { animalId: animal.id }));
    if (!animal.fed) return say(world.act(state, 'feed', { animalId: animal.id }));
    return say(world.act(state, 'pet', { animalId: animal.id }));
  },
  villager() {
    view.gardener = { x: 690, y: 606, facing: 1 };
    return say(world.act(state, 'talk'));
  },
  gift() {
    view.gardener = { x: 690, y: 606, facing: 1 };
    return say(world.act(state, 'gift'));
  },
  pond() {
    view.gardener = { x: 404, y: 586, facing: 1 };
    view.heldWater = 0;
    return say(world.act(state, 'fish'));
  },
  away() {
    ui.hint(ui.hintFor(state));
  },
  pointer(p, at) {
    view.pointer = p;
    view.hover = at;
    if (!at) {
      if (inPaddock(p.x, p.y)) {
        const animal = animalAt(state, p.x, p.y);
        if (animal) {
          const need = animal.produce > 0
            ? 'something in the straw — click to take it'
            : animal.fed ? 'fed, and glad of the company' : 'hungry — click to feed it';
          ui.hint(`${animal.name}, the ${animal.kind} — ${need}.`);
        } else {
          ui.hint('The coop and the straw yard. The animals wait by the fence rail.');
        }
        return;
      }
      if (inVillager(p.x, p.y)) {
        ui.hint(state.villager.talked
          ? `${state.villager.name} has time for one more thing — a gift from the crate.`
          : `${state.villager.name} is at the fence. Click to talk.`);
        return;
      }
      if (inPond(p.x, p.y)) {
        ui.hint(state.tool === 'rod'
          ? `The pond — ${state.pond?.stocked ?? 0} fish rising. Click to cast.`
          : 'The pond. Take the rod (6) and click the water to fish.');
        return;
      }
      ui.hint(ui.hintFor(state));
      return;
    }
    const tile = state.beds[at.bedIndex].tiles.find((t) => t.row === at.row && t.col === at.col);
    if (tile && tile.crop) {
      const crop = CROP_BY_ID.get(tile.crop.id);
      const stage = ['sown', 'sprouting', 'leafing', 'in bud', 'ripe'][tile.crop.stage];
      ui.hint(`${crop.name} — ${stage}${tile.crop.stage === 4 ? `, ${world.stallList(state).find((s) => s.id === crop.id)?.price ?? crop.sellPrice} marks` : ` · water ${tile.water}/2`}`);
    } else if (tile && tile.tilled) {
      ui.hint(`Open square, watered ${tile.water}/2. Sow a seed or leave it fallow.`);
    } else {
      ui.hint('Unbroken ground. The hoe opens it.');
    }
  },
  seed(id) {
    const held = state.seeds[id] ?? 0;
    if (held > 0) {
      state.chosen = id;
      view.chosen = id;
      view.tool = 'seed';
      state.tool = 'seed';
      ui.sync(state);
      ui.hint(`${CROP_BY_ID.get(id).name} seed in hand — click a tilled square.`);
      return;
    }
    const bought = say(world.act(state, 'buy', { cropId: id }));
    if (bought.ok) {
      state.chosen = id;
      view.chosen = id;
      view.tool = 'seed';
      state.tool = 'seed';
      ui.sync(state);
    }
  },
  tool(name) {
    view.tool = name;
    state.tool = name;
    ui.sync(state);
    const lines = {
      hoe: 'Hoe in hand — open a square of new ground.',
      can: 'Watering can — one square per click, the well refills it.',
      seed: 'Seed pouch — click a tilled square to sow.',
      sickle: 'Sickle — cut what is ripe and it goes to the crate.',
      crate: 'Crate — click the stall counter to sell, or a ripe square to cut it.',
      rod: 'Rod in hand — click the pond to cast. F casts without moving the mouse.',
    };
    ui.hint(lines[name] ?? '');
  },
  night() {
    const result = say(world.act(state, 'sleep'));
    view.phase = 0.08;
    view.heldWater = 0;
    if (result.ok) {
      saveGame(state);
      ui.hint(ui.hintFor(state));
    }
  },
  sell() {
    say(world.act(state, 'sell'));
    ui.refreshKitchen(state);
  },
  kitchen() {
    const sheet = document.getElementById('kitchen');
    if (!sheet) return;
    if (sheet.hidden) ui.openKitchen(state);
    else ui.closeKitchen();
  },
  close() {
    ui.closeKitchen();
  },
  help() {
    ui.toast('Keys: 1 hoe · 2 can · 3 seed · 4 sickle · 5 crate · 6 rod · K kitchen · N night · Q sell · F fish · T talk · G gift', true);
  },
});

// The board: a note is a delivery, a shop button is a purchase.
const orderList = document.getElementById('order-list');
if (orderList) {
  orderList.addEventListener('click', (event) => {
    const li = event.target.closest('li[data-order]');
    if (li) say(world.act(state, 'deliver', { orderId: li.dataset.order }));
  });
}

// The kitchen sheet: open from the purse, close on the backdrop, cook from a row.
const kitchen = document.getElementById('kitchen');
const kitchenOpen = document.getElementById('kitchen-open');
if (kitchenOpen) {
  kitchenOpen.addEventListener('click', () => ui.openKitchen(state));
}
if (kitchen) {
  kitchen.addEventListener('click', (event) => {
    if (event.target === kitchen || event.target.closest('[data-close]')) {
      ui.closeKitchen();
      return;
    }
    const button = event.target.closest('button[data-cook]');
    if (!button) return;
    const result = say(world.act(state, 'cook', { dishId: button.dataset.cook }));
    ui.refreshKitchen(state);
    if (result.ok) saveGame(state);
  });
}

const shop = document.getElementById('shop');
if (shop) {
  shop.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-shop]');
    if (!button) return;
    if (button.dataset.shop === 'compost') say(world.act(state, 'compost'));
    else say(world.act(state, 'upgrade', { key: button.dataset.shop }));
  });
}

ui.initTools(state);
ui.sync(state);
ui.hint(ui.hintFor(state));

let raf = 0;
function frame(now) {
  view.time = now;
  if (view.phase < 0.72) view.phase += 0.000012 * 16;
  if (view.heldWater > 0) view.heldWater = Math.max(0, view.heldWater - 0.004);
  if (view.pour > 0 && !view.pourFrozen) view.pour = Math.max(0, view.pour - 0.010);
  drawScene(ctx, state, view);
  raf = requestAnimationFrame(frame);
}
raf = requestAnimationFrame(frame);

window.addEventListener('beforeunload', () => saveGame(state));

// A small hook so the screenshot harness can stage a morning without touching the rules.
window.__hollow = {
  state,
  view,
  stage(name) {
    const shot = buildShot(name);
    Object.assign(state, shot.state);
    Object.assign(view, shot.view);
    state.tool = view.tool;
    state.orders = makeOrders(state);
    state.forecast = forecastFor(state, 3);
    ui.sync(state);
    ui.hint(shot.hint ?? ui.hintFor(state));
    if (shot.toast) ui.toast(shot.toast, shot.ok ?? true);
    if (shot.panel === 'kitchen') ui.openKitchen(state);
    else ui.closeKitchen();
    drawScene(ctx, state, view);
    return { day: state.day, season: state.season, gold: state.gold };
  },
  hitTile,
  size: { w: VIEW_W, h: VIEW_H },
};

// A screenshot asks for its morning in the URL: index.html?shot=cover, ?shot=water, and so on.
const asked = new URLSearchParams(window.location.search).get('shot');
if (asked) {
  window.__hollow.stage(asked);
}

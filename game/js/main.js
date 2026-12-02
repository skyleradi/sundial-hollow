// main.js — the clock of the game: it owns the state, runs the frame loop, and wires
// the pointer, the keys, the parchment panels and the four staged screenshot mornings.

import { attachInput } from './input.js';
import { drawScene, hitTile, tilePos, VIEW_H, VIEW_W } from './render.js';
import { buildShot } from './shots.js';
import { loadGame, newGame, saveGame } from './state.js';
import * as ui from './ui.js';
import * as world from './world.js';

const canvas = document.getElementById('world');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const isShot = Boolean(shotName);

const staged = isShot ? buildShot(shotName) : null;
const state = staged?.state ?? loadGame() ?? newGame(1);
const extra = staged?.extra ?? {};

const view = {
  time: 0,
  phase: extra.phase ?? 0.24,
  pointer: { x: VIEW_W / 2, y: VIEW_H / 2 },
  hover: extra.hover ?? null,
  tool: state.tool,
  gardener: null,
  heldWater: false,
  shop: Boolean(extra.shop),
};

ui.bindUi();
ui.onToolClick((tool) => {
  const result = world.selectTool(state, tool);
  ui.showToast(result.message);
  refresh();
});

const pointer = attachInput(canvas, {
  onMove(point, tile, zones) {
    view.pointer = point;
    view.hover = tile;
    view.shop = view.shop && zones.stall;
    if (!isShot) placeGardener(tile);
    refreshHint(tile);
  },
  onLeave() {
    view.hover = null;
    if (!isShot) placeGardener(null);
  },
  onClick(point, tile, zones) {
    if (zones.well) {
      const result = world.refill(state);
      ui.showToast(result.message);
      view.heldWater = false;
      refresh();
      return;
    }
    if (zones.stall) {
      view.shop = !view.shop;
      ui.renderStall(state, view.shop);
      return;
    }
    act(tile);
  },
  onTool(tool) {
    const result = world.selectTool(state, tool);
    ui.showToast(result.message);
    refresh();
  },
  onAct() {
    act(view.hover);
  },
  onSleep() {
    goToSleep();
  },
  onRefill() {
    const result = world.refill(state);
    ui.showToast(result.message);
    refresh();
  },
  onSell() {
    const result = world.sellAll(state);
    ui.showToast(result.message);
    refresh();
  },
  onShop() {
    view.shop = !view.shop;
    ui.renderStall(state, view.shop);
  },
  onClose() {
    view.shop = false;
    ui.renderStall(state, false);
  },
});

if (isShot) {
  view.pointer = { x: 470, y: 420 };
  view.gardener = { x: 470, y: 452, facing: 1 };
  ui.showToast(extra.toast ?? '');
  ui.renderHint(extra.hint ?? '');
  ui.renderStall(state, Boolean(extra.shop));
} else {
  placeGardener(view.hover);
  ui.renderHint(world.hintFor(state, view.hover));
}

document.addEventListener('click', (event) => {
  const row = event.target.closest('#buy-list li');
  if (!row) return;
  const result = world.buySeed(state, row.dataset.seed);
  ui.showToast(result.message);
  ui.renderStall(state, view.shop);
  refresh();
});

function placeGardener(tile) {
  if (!tile) {
    view.gardener = { x: 500, y: 452, facing: 1 };
    return;
  }
  const pos = tilePos(tile.bedIndex, tile.row, tile.col);
  const onRight = pos.x > 620;
  view.gardener = {
    x: pos.x + (onRight ? 48 : -48),
    y: pos.y + 20,
    facing: onRight ? -1 : 1,
  };
}

function act(tile) {
  const result = world.useTool(state, tile);
  ui.showToast(result.message);
  if (result.done) {
    if (state.tool === 'can') view.heldWater = true;
    if (result.sparkle || result.splash || result.picked) spawnAt(tile);
  }
  refresh();
  if (state.tool === 'can') setTimeout(() => { view.heldWater = false; }, 900);
}

let sparkles = [];
function spawnAt(tile) {
  if (!tile) return;
  const pos = tilePos(tile.bedIndex, tile.row, tile.col);
  for (let i = 0; i < 10; i += 1) {
    sparkles.push({
      x: pos.x, y: pos.y,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -1.2 - Math.random() * 1.4,
      life: 1,
    });
  }
}

function goToSleep() {
  const veil = document.getElementById('sleep-veil');
  if (!veil || isShot) return;
  veil.classList.add('night');
  setTimeout(() => {
    const result = world.sleep(state);
    saveGame(state);
    ui.showToast(result.message);
    view.phase = 0.12;
    veil.classList.remove('night');
    refresh();
  }, 780);
}

function refresh() {
  ui.renderCalendar(state, phaseLabel(view.phase));
  ui.renderPouch(state);
  ui.renderCrate(state);
  ui.renderBelt(state);
  if (view.hover) refreshHint(view.hover);
  view.tool = state.tool;
}

function refreshHint(tile) {
  ui.renderHint(world.hintFor(state, tile));
}

function phaseLabel(phase) {
  if (phase < 0.2) return 'Morning';
  if (phase < 0.42) return 'Midday';
  if (phase < 0.64) return 'Afternoon';
  if (phase < 0.84) return 'Evening';
  return 'Dusk';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(64, now - last);
  last = now;
  view.time = now;
  if (!isShot) {
    view.phase = (view.phase + dt * 0.000012) % 1;
  }
  drawScene(ctx, state, view);
  drawSparkles();
  requestAnimationFrame(frame);
}

function drawSparkles() {
  if (!sparkles.length) return;
  for (const s of sparkles) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.04;
    s.life -= 0.02;
  }
  sparkles = sparkles.filter((s) => s.life > 0);
  ctx.save();
  for (const s of sparkles) {
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

refresh();
ui.renderCalendar(state, phaseLabel(view.phase));
requestAnimationFrame(frame);

// A tiny hook so a screenshot run can read the state it captured.
window.sundial = { state, view };

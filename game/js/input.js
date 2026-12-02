// input.js — mouse and keys, mapped onto the same little vocabulary the world speaks.
// The canvas is scaled to fit the window, so every point is converted back to the
// drawing's own 1280×720 space before it is used.

import { VIEW_H, VIEW_W, hitTile, inPaddock, inPond, inStall, inVillager, inWell } from './render.js';

export function attachInput(canvas, handlers) {
  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  const overCottage = (p) => p.x > 74 && p.x < 224 && p.y > 176 && p.y < 320;

  canvas.addEventListener('pointermove', (event) => {
    const p = toView(event);
    const at = hitTile(p.x, p.y);
    handlers.pointer(p, at);
  });

  canvas.addEventListener('pointerleave', () => handlers.pointer(null, null));

  canvas.addEventListener('click', (event) => {
    const p = toView(event);
    const at = hitTile(p.x, p.y);
    if (at) handlers.tile(at);
    else if (inWell(p.x, p.y)) handlers.well();
    else if (inStall(p.x, p.y)) handlers.stall();
    else if (overCottage(p)) handlers.cottage();
    else if (inPaddock(p.x, p.y)) handlers.paddock(p);
    else if (inVillager(p.x, p.y)) handlers.villager();
    else if (inPond(p.x, p.y)) handlers.pond(p);
    else handlers.away();
  });

  const seed = document.getElementById('seed-list');
  if (seed) {
    seed.addEventListener('click', (event) => {
      const li = event.target.closest('li');
      if (li && li.dataset.crop) handlers.seed(li.dataset.crop);
    });
  }

  const belt = document.getElementById('toolbelt');
  if (belt) {
    belt.addEventListener('click', (event) => {
      const slot = event.target.closest('.slot');
      if (slot && slot.dataset.tool) handlers.tool(slot.dataset.tool);
    });
  }

  const numbers = { 1: 'hoe', 2: 'can', 3: 'seed', 4: 'sickle', 5: 'crate', 6: 'rod', 7: 'fert' };
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (numbers[key]) {
      handlers.tool(numbers[key]);
      return;
    }
    if (key === 'n' || key === ' ') {
      event.preventDefault();
      handlers.night();
      return;
    }
    if (key === 'q') handlers.sell();
    if (key === 'w') handlers.well();
    if (key === 'h') handlers.help();
    if (key === 'f') handlers.pond();
    if (key === 't') handlers.villager();
    if (key === 'g') handlers.gift();
    if (key === 'k') handlers.kitchen();
    if (key === 'escape' && handlers.close) handlers.close();
  });
}

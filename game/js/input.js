// input.js — keyboard and mouse, translated into the garden's own coordinates.
// The canvas is letterboxed by CSS, so pointer positions are mapped back through its
// real bounding box rather than guessed from the page.

import { VIEW_H, VIEW_W, hitTile, inStall, inWell } from './render.js';

export function attachInput(canvas, handlers) {
  const pointer = { x: VIEW_W / 2, y: VIEW_H / 2, inside: false };

  function toWorld(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    const offsetX = rect.left + (rect.width - VIEW_W * scale) / 2;
    const offsetY = rect.top + (rect.height - VIEW_H * scale) / 2;
    return {
      x: (event.clientX - offsetX) / scale,
      y: (event.clientY - offsetY) / scale,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toWorld(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.inside = true;
    handlers.onMove?.(point, hitTile(point.x, point.y), { well: inWell(point.x, point.y), stall: inStall(point.x, point.y) });
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
    handlers.onLeave?.();
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toWorld(event);
    handlers.onClick?.(point, hitTile(point.x, point.y), { well: inWell(point.x, point.y), stall: inStall(point.x, point.y) });
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['1', '2', '3', '4', '5'].includes(key)) {
      const tools = ['hoe', 'can', 'seed', 'sickle', 'crate'];
      handlers.onTool?.(tools[Number(key) - 1]);
      event.preventDefault();
      return;
    }
    if (key === ' ') {
      handlers.onAct?.();
      event.preventDefault();
      return;
    }
    if (key === 'n') handlers.onSleep?.();
    if (key === 'r') handlers.onRefill?.();
    if (key === 'e') handlers.onSell?.();
    if (key === 'b') handlers.onShop?.();
    if (key === 'escape') handlers.onClose?.();
  });

  return pointer;
}

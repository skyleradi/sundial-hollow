// render.js — the view. It lays the garden out on a squashed ground plane, draws the
// beds and every plant in depth order, then the gardener with the chosen tool in hand.
// Nothing here decides a rule; it only looks at the state and paints it.

import { drawCottage, drawCrop, drawFence, drawFlower, drawSoil, drawStall, drawStone, drawTree, drawTuft, drawWateringCan, drawWell, shade } from './art.js';
import { CROP_BY_ID } from './crops.js';
import { BED_COLS, BED_ROWS } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const LAYOUT = {
  horizon: 214,
  tileW: 52,
  tileH: 27,
  beds: [
    { x: 300, y: 320 },
    { x: 640, y: 320 },
    { x: 300, y: 448 },
    { x: 640, y: 448 },
  ],
  well: { x: 958, y: 552 },
  stall: { x: 1096, y: 382 },
  cottage: { x: 146, y: 302 },
};

const SEASON_TINT = {
  Spring: { grass: '#7fae5b', grassDark: '#639045', leaf: '#6fa04a', sky: ['#cfe8f2', '#f6f1d8'] },
  Summer: { grass: '#7ba64a', grassDark: '#5f8736', leaf: '#5e9140', sky: ['#d8eef7', '#fbeccb'] },
  Autumn: { grass: '#a49a4d', grassDark: '#847a38', leaf: '#b8823c', sky: ['#efdcbb', '#f8e2c2'] },
  Winter: { grass: '#9aa89a', grassDark: '#7c8b7e', leaf: '#8fa4a2', sky: ['#dbe6ee', '#f2f4f6'] },
};

let grassCache = null;
let grassCacheKey = '';

/** Tile centre in screen space, plus a small lift so plants stand on the soil. */
export function tilePos(bedIndex, row, col) {
  const bed = LAYOUT.beds[bedIndex];
  return {
    x: bed.x + col * LAYOUT.tileW + LAYOUT.tileW / 2,
    y: bed.y + row * LAYOUT.tileH + LAYOUT.tileH / 2,
  };
}

/** Which tile a screen point falls on, or null. */
export function hitTile(px, py) {
  for (let b = 0; b < LAYOUT.beds.length; b += 1) {
    const bed = LAYOUT.beds[b];
    const w = BED_COLS * LAYOUT.tileW;
    const h = BED_ROWS * LAYOUT.tileH;
    if (px < bed.x || px > bed.x + w || py < bed.y || py > bed.y + h) continue;
    const col = Math.floor((px - bed.x) / LAYOUT.tileW);
    const row = Math.floor((py - bed.y) / LAYOUT.tileH);
    return { bedIndex: b, row, col };
  }
  return null;
}

export function inWell(px, py) {
  return Math.hypot(px - LAYOUT.well.x, py - LAYOUT.well.y) < 52;
}

export function inStall(px, py) {
  return px > LAYOUT.stall.x - 60 && px < LAYOUT.stall.x + 60 && py > LAYOUT.stall.y - 80 && py < LAYOUT.stall.y + 24;
}

function grassFor(kind, season, w, h) {
  const key = `${kind}-${season}-${w}x${h}`;
  if (grassCache && grassCacheKey === key) return grassCache;
  const tint = SEASON_TINT[season] ?? SEASON_TINT.Spring;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, shade(tint.grass, 8));
  grad.addColorStop(0.55, tint.grass);
  grad.addColorStop(1, tint.grassDark);
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 1500; i += 1) {
    const x = rnd() * w;
    const y = rnd() * h;
    g.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(30,45,15,0.12)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rnd() - 0.5) * 3, y - 2 - rnd() * 3);
    g.stroke();
  }
  grassCache = canvas;
  grassCacheKey = key;
  return canvas;
}

function drawSky(ctx, season, phase, time) {
  const tint = SEASON_TINT[season] ?? SEASON_TINT.Spring;
  const [top, bottom] = tint.sky;
  const sky = ctx.createLinearGradient(0, 0, 0, LAYOUT.horizon + 60);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, LAYOUT.horizon + 60);

  // sun, low and warm, sliding with the hour
  const sunX = 200 + phase * 900;
  const sunY = 96 + Math.sin(phase * Math.PI) * -30 + 30;
  const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255, 244, 210, 0.95)');
  glow.addColorStop(0.25, 'rgba(255, 226, 158, 0.45)');
  glow.addColorStop(1, 'rgba(255, 226, 158, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
  ctx.fill();

  // soft cloud bands
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 4; i += 1) {
    const cx = ((time * 0.004 + i * 320) % (VIEW_W + 400)) - 200;
    const cy = 60 + i * 26;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 110, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 80, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHedge(ctx, season, time) {
  const tint = SEASON_TINT[season] ?? SEASON_TINT.Spring;
  ctx.fillStyle = shade(tint.leaf, -26);
  ctx.beginPath();
  ctx.moveTo(0, LAYOUT.horizon + 8);
  for (let x = 0; x <= VIEW_W; x += 40) {
    ctx.quadraticCurveTo(x + 20, LAYOUT.horizon - 26 - ((x / 40) % 3) * 9, x + 40, LAYOUT.horizon + 6);
  }
  ctx.lineTo(VIEW_W, LAYOUT.horizon + 40);
  ctx.lineTo(0, LAYOUT.horizon + 40);
  ctx.closePath();
  ctx.fill();

  const trees = [
    { x: 60, s: 0.9 }, { x: 210, s: 0.72 }, { x: 430, s: 0.6 },
    { x: 560, s: 0.66 }, { x: 760, s: 0.58 }, { x: 900, s: 0.78 }, { x: 1180, s: 0.95 },
  ];
  for (const tree of trees) drawTree(ctx, tree.x, LAYOUT.horizon + 34, tree.s, tint.leaf, time);
}

function drawPath(ctx, season) {
  const tint = SEASON_TINT[season];
  const stones = [
    [700, 640], [742, 612], [784, 588], [836, 566], [890, 548], [950, 534], [1010, 528],
    [660, 668], [610, 690],
  ];
  for (const [x, y] of stones) drawStone(ctx, x, y, 20, shade(tint.grassDark, 34));
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = shade(tint.grassDark, 20);
  ctx.beginPath();
  ctx.ellipse(840, 600, 170, 70, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawBedFrame(ctx, bed, season) {
  const w = BED_COLS * LAYOUT.tileW;
  const h = BED_ROWS * LAYOUT.tileH;
  const tint = SEASON_TINT[season];
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#1f2d10';
  ctx.beginPath();
  ctx.ellipse(bed.x + w / 2, bed.y + h + 8, w * 0.56, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // timber edging
  ctx.fillStyle = shade('#6b4a2a', -4);
  ctx.beginPath();
  ctx.roundRect(bed.x - 7, bed.y - 7, w + 14, h + 14, 5);
  ctx.fill();
  ctx.fillStyle = shade(tint.grassDark, -8);
  ctx.beginPath();
  ctx.roundRect(bed.x - 4, bed.y - 4, w + 8, h + 8, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(50, 32, 14, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

/** The gardener: straw hat, apron, boots, and the tool held out toward the beds. */
function drawGardener(ctx, x, y, tool, facing, time) {
  const bob = Math.sin(time * 0.003) * 1.4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  ctx.globalAlpha = 0.26;
  ctx.fillStyle = '#1c2a10';
  ctx.beginPath();
  ctx.ellipse(0, 2, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // boots and legs
  ctx.fillStyle = '#4a3623';
  ctx.beginPath();
  ctx.roundRect(-9, -18, 8, 19, 3);
  ctx.roundRect(2, -18, 8, 19, 3);
  ctx.fill();
  // apron
  ctx.fillStyle = '#d9c49a';
  ctx.beginPath();
  ctx.moveTo(-14, -50);
  ctx.lineTo(14, -50);
  ctx.lineTo(17, -16);
  ctx.lineTo(-17, -16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a89066';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  // shirt
  ctx.fillStyle = '#7f8f5c';
  ctx.beginPath();
  ctx.roundRect(-15, -62, 30, 16, 5);
  ctx.fill();
  // arms
  ctx.strokeStyle = '#c9a flood';
  ctx.strokeStyle = '#caa47c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -54);
  ctx.quadraticCurveTo(24, -46, 28, -34);
  ctx.stroke();
  // head and hat
  ctx.fillStyle = '#e2b98c';
  ctx.beginPath();
  ctx.arc(0, -68, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d7b26a';
  ctx.beginPath();
  ctx.ellipse(0, -74, 21, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -79, 11, 7.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a5822f';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, -75, 21, 6.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // the tool in hand, outside the mirror so its shape stays readable
  const hand = { x: x + 26 * facing, y: y - 32 + bob };
  if (tool === 'can') drawWateringCan(ctx, hand.x, hand.y, 0.45 * facing, 0.85);
  else if (tool === 'hoe') {
    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.rotate(0.5 * facing);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -22);
    ctx.stroke();
    ctx.fillStyle = '#8f9aa0';
    ctx.beginPath();
    ctx.roundRect(-3, -30, 12 * facing, 9, 2);
    ctx.fill();
    ctx.restore();
  } else if (tool === 'sickle') {
    ctx.save();
    ctx.translate(hand.x, hand.y);
    ctx.strokeStyle = '#6d4a24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, -6);
    ctx.stroke();
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -6, 9, 0, Math.PI * 1.1);
    ctx.stroke();
    ctx.restore();
  } else if (tool === 'seed') {
    ctx.fillStyle = '#b98a52';
    ctx.beginPath();
    ctx.ellipse(hand.x, hand.y + 2, 8, 9.4, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7c5527';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
}

/** Rain streaks over the whole garden, plus splash rings on the beds. */
function drawRain(ctx, time, intensity = 1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(206, 232, 240, 0.55)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 150 * intensity; i += 1) {
    const x = ((i * 97 + time * 0.28) % (VIEW_W + 40)) - 20;
    const y = ((i * 61 + time * 0.9) % (VIEW_H + 60)) - 30;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 16);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(220, 240, 246, 0.4)';
  for (let i = 0; i < 12; i += 1) {
    const phase = (time * 0.002 + i * 0.37) % 1;
    const x = 320 + ((i * 137) % 700);
    const y = 400 + ((i * 71) % 240);
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + phase * 12, 1.6 + phase * 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Warm evening wash or cold dawn wash, mixed by the hour of the day. */
function drawDaylight(ctx, phase) {
  // phase 0 = sunrise, 0.5 = noon, 1 = nightfall
  const warmth = 1 - Math.abs(phase - 0.35) * 1.5;
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = `rgba(255, 180, 90, ${Math.max(0, warmth) * 0.12})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.globalCompositeOperation = 'source-over';
  if (phase > 0.82) {
    const dusk = (phase - 0.82) / 0.18;
    ctx.fillStyle = `rgba(28, 34, 66, ${dusk * 0.35})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.restore();
}

/**
 * Paints one frame.
 * view = { time, phase, pointer, hover, hoverBed, tool, walking, heldWater, message }
 */
export function drawScene(ctx, state, view) {
  const { time, phase } = view;
  const tint = SEASON_TINT[state.season];
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, state.season, phase, time);
  drawHedge(ctx, state.season, time);

  const ground = grassFor('field', state.season, VIEW_W, VIEW_H - LAYOUT.horizon + 20);
  ctx.drawImage(ground, 0, LAYOUT.horizon - 10);
  drawPath(ctx, state.season);
  drawFence(ctx, 866, 1272, 318, '#efe0bd');

  // beds, in the order they sit on the ground
  const bedSort = LAYOUT.beds.map((bed, i) => ({ bed, i })).sort((a, b) => a.bed.y - b.bed.y);
  for (const { bed, i } of bedSort) {
    drawBedFrame(ctx, bed, state.season);
    const tiles = state.beds[i].tiles;
    for (const tile of tiles) {
      const pos = tilePos(i, tile.row, tile.col);
      if (tile.tilled) drawSoil(ctx, pos.x, pos.y, LAYOUT.tileW - 5, LAYOUT.tileH - 4, tile.water);
      if (tile.crop) {
        const crop = CROP_BY_ID.get(tile.crop.id);
        if (crop) drawCrop(ctx, crop, tile.crop.stage, pos.x, pos.y + 6, 1.55, time);
      }
    }
  }

  // standing pieces, sorted with the gardener by their base line
  const props = [
    { y: LAYOUT.well.y, paint: () => drawWell(ctx, LAYOUT.well.x, LAYOUT.well.y, 1.12) },
    { y: LAYOUT.stall.y, paint: () => drawStall(ctx, LAYOUT.stall.x, LAYOUT.stall.y, 1.32) },
    { y: LAYOUT.cottage.y + 4, paint: () => drawCottage(ctx, LAYOUT.cottage.x, LAYOUT.cottage.y, 1.05) },
    { y: 336, paint: () => drawTree(ctx, 872, 336, 0.78, shade(tint.leaf, -6), time) },
    { y: 328, paint: () => drawTree(ctx, 1214, 328, 1.02, tint.leaf, time) },
    { y: 470, paint: () => drawTree(ctx, 1252, 470, 0.84, shade(tint.leaf, -10), time) },
  ];

  if (view.gardener) {
    const g = view.gardener;
    props.push({
      y: g.y,
      paint: () => drawGardener(ctx, g.x, g.y, view.tool, g.facing, time),
    });
  }
  props.sort((a, b) => a.y - b.y);
  for (const prop of props) prop.paint();

  // loose tufts for texture
  for (let i = 0; i < 26; i += 1) {
    const x = 40 + ((i * 197) % (VIEW_W - 80));
    const y = 300 + ((i * 89) % 380);
    if (x > 260 && x < 900 && y > 330 && y < 580) continue;
    drawTuft(ctx, x, y, 6 + (i % 3) * 3, shade(tint.grassDark, -12));
  }
  const blooms = ['#f0d7e2', '#f6e6a8', '#e8b6a0', '#dfe4f2'];
  for (let i = 0; i < 14; i += 1) {
    const x = 40 + ((i * 263) % 1180);
    const y = 340 + ((i * 151) % 340);
    if (x > 270 && x < 870 && y > 320 && y < 580) continue;
    drawFlower(ctx, x, y, blooms[i % blooms.length], 1 + (i % 2) * 0.25);
  }

  if (view.hover) {
    const pos = tilePos(view.hover.bedIndex, view.hover.row, view.hover.col);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 245, 214, 0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.roundRect(pos.x - LAYOUT.tileW / 2 + 2, pos.y - LAYOUT.tileH / 2 + 1, LAYOUT.tileW - 5, LAYOUT.tileH - 3, 3);
    ctx.stroke();
    ctx.restore();
  }

  if (state.weather === 'rain') drawRain(ctx, time, 1);
  else if (state.weather === 'cloudy') drawRain(ctx, time, 0.18);

  drawDaylight(ctx, phase);

  if (view.heldWater > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(182, 226, 236, 0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i += 1) {
      const t = ((time * 0.004 + i * 0.11) % 1);
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      ctx.arc(view.pointer.x + (i - 4) * 3, view.pointer.y + 8 - t * 26, 2 + t * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

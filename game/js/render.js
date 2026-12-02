// render.js — the view. It puts the garden on a squashed ground plane, draws the beds
// and every plant in depth order, then the gardener with the chosen tool in hand.
// Nothing here decides a rule; it only looks at the state and paints it.

import {
  drawCottage, drawCrop, drawFence, drawFlower, drawSoil, drawStall, drawStone,
  drawTree, drawTuft, drawWateringCan, drawWell, shade,
} from './art.js';
import { CROP_BY_ID, WEATHERS } from './crops.js';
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
  Spring: { grass: '#82b05e', grassDark: '#649247', leaf: '#6fa04a', sky: ['#cfe8f2', '#f8f2da'] },
  Summer: { grass: '#7ca74b', grassDark: '#5f8837', leaf: '#5e9140', sky: ['#d8eef7', '#fbeccb'] },
  Autumn: { grass: '#a59b4e', grassDark: '#857b39', leaf: '#b8823c', sky: ['#efdcbb', '#f8e2c2'] },
  Winter: { grass: '#9aa89a', grassDark: '#7c8b7e', leaf: '#8fa4a2', sky: ['#dbe6ee', '#f2f4f6'] },
};

let grassCache = null;
let grassCacheKey = '';

/** Centre of one tile on screen, the point a plant is drawn from. */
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
    return {
      bedIndex: b,
      row: Math.floor((py - bed.y) / LAYOUT.tileH),
      col: Math.floor((px - bed.x) / LAYOUT.tileW),
    };
  }
  return null;
}

export function inWell(px, py) {
  return Math.hypot(px - LAYOUT.well.x, py - LAYOUT.well.y) < 46;
}

export function inStall(px, py) {
  const { x, y } = LAYOUT.stall;
  return px > x - 74 && px < x + 74 && py > y - 104 && py < y + 12;
}

/** The grass is drawn once into a canvas of its own, then reused every frame. */
function grassFor(season, w, h) {
  const key = `${season}-${w}x${h}`;
  if (grassCache && grassCacheKey === key) return grassCache;
  const tint = SEASON_TINT[season] ?? SEASON_TINT.Spring;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, shade(tint.grass, 10));
  grad.addColorStop(0.55, tint.grass);
  grad.addColorStop(1, tint.grassDark);
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  let seed = 7;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 900; i += 1) {
    const x = rnd() * w;
    const y = rnd() * h;
    g.globalAlpha = 0.05 + rnd() * 0.08;
    g.fillStyle = rnd() > 0.5 ? '#ffffff' : '#20361a';
    g.fillRect(x, y, 2 + rnd() * 5, 1.4);
  }
  g.globalAlpha = 1;
  grassCache = canvas;
  grassCacheKey = key;
  return canvas;
}

function drawSky(ctx, season, phase, time) {
  const tint = SEASON_TINT[season] ?? SEASON_TINT.Spring;
  const sky = ctx.createLinearGradient(0, 0, 0, LAYOUT.horizon + 60);
  sky.addColorStop(0, tint.sky[0]);
  sky.addColorStop(1, tint.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, LAYOUT.horizon + 60);

  const sunX = 180 + phase * 920;
  const sunY = 150 - Math.sin(phase * Math.PI) * 96;
  const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255, 244, 198, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 234, 170, 0.32)');
  glow.addColorStop(1, 'rgba(255, 234, 170, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6cf';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  for (let i = 0; i < 4; i += 1) {
    const cx = 260 + i * 260 + Math.sin(time * 0.00012 + i) * 18;
    const cy = 74 + (i % 2) * 34;
    const s = 0.8 + (i % 3) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30 * s, cy - 8 * s, 34 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 34 * s, cy - 5 * s, 28 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHedge(ctx, season, time) {
  const tint = SEASON_TINT[season] ?? SEASON_TINT.Spring;
  ctx.fillStyle = shade(tint.grassDark, -18);
  ctx.beginPath();
  ctx.moveTo(0, LAYOUT.horizon + 4);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const y = LAYOUT.horizon - 6 + Math.sin(x * 0.013) * 6;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, LAYOUT.horizon + 30);
  ctx.lineTo(0, LAYOUT.horizon + 30);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 15; i += 1) {
    const x = 30 + i * 88;
    drawTree(ctx, x, LAYOUT.horizon + 12, 0.42 + (i % 3) * 0.06, shade(tint.leaf, -22), time);
  }
}

function drawPath(ctx, season) {
  const tint = SEASON_TINT[season] ?? SEASON_TINT.Spring;
  for (let i = 0; i < 9; i += 1) {
    const t = i / 8;
    const x = 560 + Math.sin(t * 3) * 26 + t * 12;
    const y = 300 + t * 400;
    drawStone(ctx, x, y, 13 - t * 3, shade(tint.grassDark, 26));
  }
}

/** The wooden frame around a bed, drawn before its soil. */
function drawBedFrame(ctx, bed, season) {
  const tint = SEASON_TINT[season] ?? SEASON_TINT.Spring;
  const w = BED_COLS * LAYOUT.tileW;
  const h = BED_ROWS * LAYOUT.tileH;
  ctx.fillStyle = 'rgba(46, 30, 14, 0.18)';
  ctx.beginPath();
  ctx.roundRect(bed.x - 7, bed.y - 5, w + 14, h + 14, 8);
  ctx.fill();
  ctx.fillStyle = '#a97d45';
  ctx.beginPath();
  ctx.roundRect(bed.x - 6, bed.y - 4, w + 12, h + 10, 6);
  ctx.fill();
  ctx.strokeStyle = '#7d5c31';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = shade(tint.grassDark, -14);
  ctx.beginPath();
  ctx.roundRect(bed.x - 2, bed.y - 1, w + 4, h + 4, 4);
  ctx.fill();
}

/** The gardener: boots, apron, arms and the tool in hand, turned to the bed. */
function drawGardener(ctx, x, y, tool, facing, time) {
  const bob = Math.sin(time * 0.002) * 0.8;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  ctx.fillStyle = 'rgba(40, 27, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b4630';
  ctx.fillRect(-7, -12, 6, 13);
  ctx.fillRect(2, -12, 6, 13);
  ctx.fillStyle = '#7c5a3a';
  ctx.beginPath();
  ctx.roundRect(-9, -40, 19, 30, 5);
  ctx.fill();
  ctx.fillStyle = '#e8d9b4';
  ctx.beginPath();
  ctx.roundRect(-7, -32, 15, 20, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(122, 90, 54, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-7, -26);
  ctx.lineTo(8, -26);
  ctx.stroke();
  ctx.fillStyle = '#c98f6b';
  ctx.beginPath();
  ctx.arc(0, -46, 8.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2a1c';
  ctx.beginPath();
  ctx.arc(2, -47, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b970';
  ctx.beginPath();
  ctx.ellipse(0, -50, 15, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -55, 8.4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9974f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -50);
  ctx.lineTo(14, -50);
  ctx.stroke();
  // the arm and the tool it holds
  ctx.strokeStyle = '#c98f6b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(6, -34);
  ctx.lineTo(16, -28);
  ctx.stroke();
  if (tool === 'can') {
    drawWateringCan(ctx, 20, -26, 0.1, 0.85);
  } else if (tool === 'hoe') {
    ctx.strokeStyle = '#8a6236';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, -30);
    ctx.lineTo(28, -6);
    ctx.stroke();
    ctx.fillStyle = '#9aa2a8';
    ctx.beginPath();
    ctx.moveTo(26, -8);
    ctx.lineTo(35, -10);
    ctx.lineTo(34, -3);
    ctx.lineTo(27, -2);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'sickle') {
    ctx.strokeStyle = '#8a6236';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(18, -30);
    ctx.lineTo(26, -10);
    ctx.stroke();
    ctx.strokeStyle = '#cfd4d8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(26, -10, 9, Math.PI * 1.15, Math.PI * 1.95);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#c8a76a';
    ctx.beginPath();
    ctx.roundRect(14, -28, 12, 12, 3);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawRain(ctx, time, strength) {
  ctx.save();
  ctx.strokeStyle = `rgba(196, 226, 240, ${0.42 * strength + 0.1})`;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 90 * strength + 20; i += 1) {
    const x = ((i * 137 + time * 0.06) % VIEW_W);
    const y = ((i * 271 + time * 0.42) % (VIEW_H + 60)) - 30;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 13 + (i % 4));
    ctx.stroke();
  }
  ctx.restore();
}

function drawDaylight(ctx, phase) {
  const top = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  let tint = null;
  if (phase < 0.16) tint = ['rgba(92, 96, 150, 0.30)', 'rgba(60, 60, 110, 0.16)'];
  else if (phase > 0.78) tint = ['rgba(228, 150, 88, 0.26)', 'rgba(120, 60, 40, 0.22)'];
  if (!tint) return;
  top.addColorStop(0, tint[0]);
  top.addColorStop(1, tint[1]);
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

/** Paint one frame: sky, meadow, beds, standing pieces, weather and light. */
export function drawScene(ctx, state, view) {
  const { time, phase } = view;
  const tint = SEASON_TINT[state.season] ?? SEASON_TINT.Spring;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, state.season, phase, time);
  drawHedge(ctx, state.season, time);

  const ground = grassFor(state.season, VIEW_W, VIEW_H - LAYOUT.horizon + 30);
  ctx.drawImage(ground, 0, LAYOUT.horizon - 12);
  drawPath(ctx, state.season);
  drawFence(ctx, 866, 1272, 318, '#efe0bd');

  const bedSort = LAYOUT.beds.map((bed, i) => ({ bed, i })).sort((a, b) => a.bed.y - b.bed.y);
  for (const { bed, i } of bedSort) {
    drawBedFrame(ctx, bed, state.season);
    for (const tile of state.beds[i].tiles) {
      const pos = tilePos(i, tile.row, tile.col);
      if (tile.tilled) drawSoil(ctx, pos.x, pos.y, LAYOUT.tileW - 5, LAYOUT.tileH - 4, tile.water);
      if (tile.crop) {
        const crop = CROP_BY_ID.get(tile.crop.id);
        if (crop) drawCrop(ctx, crop, tile.crop.stage, pos.x, pos.y + 6, 1.55, time);
      }
    }
  }

  const props = [
    { y: LAYOUT.well.y, paint: () => drawWell(ctx, LAYOUT.well.x, LAYOUT.well.y, 1.12) },
    { y: LAYOUT.stall.y, paint: () => drawStall(ctx, LAYOUT.stall.x, LAYOUT.stall.y, 1.28) },
    { y: LAYOUT.cottage.y + 4, paint: () => drawCottage(ctx, LAYOUT.cottage.x, LAYOUT.cottage.y, 1.02) },
    { y: 336, paint: () => drawTree(ctx, 872, 336, 0.78, shade(tint.leaf, -6), time) },
    { y: 328, paint: () => drawTree(ctx, 1214, 328, 1.02, tint.leaf, time) },
    { y: 470, paint: () => drawTree(ctx, 1252, 470, 0.84, shade(tint.leaf, -10), time) },
  ];
  if (view.gardener) {
    const g = view.gardener;
    props.push({ y: g.y, paint: () => drawGardener(ctx, g.x, g.y, view.tool, g.facing, time) });
  }
  props.sort((a, b) => a.y - b.y);
  for (const prop of props) prop.paint();

  for (let i = 0; i < 26; i += 1) {
    const x = 40 + ((i * 197) % (VIEW_W - 80));
    const y = 300 + ((i * 89) % 380);
    if (x > 270 && x < 870 && y > 300 && y < 560) continue;
    drawTuft(ctx, x, y, 6 + (i % 3) * 3, shade(tint.grassDark, -12));
  }
  const blooms = ['#f0d7e2', '#f6e6a8', '#e8b6a0', '#dfe4f2'];
  for (let i = 0; i < 14; i += 1) {
    const x = 40 + ((i * 263) % 1180);
    const y = 340 + ((i * 151) % 340);
    if (x > 270 && x < 870 && y > 300 && y < 560) continue;
    drawFlower(ctx, x, y, blooms[i % blooms.length], 1 + (i % 2) * 0.25);
  }

  if (view.hover) {
    const pos = tilePos(view.hover.bedIndex, view.hover.row, view.hover.col);
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 246, 214, 0.92)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.roundRect(pos.x - LAYOUT.tileW / 2 + 2, pos.y - LAYOUT.tileH / 2 + 1, LAYOUT.tileW - 5, LAYOUT.tileH - 3, 3);
    ctx.stroke();
    ctx.restore();
  }

  const weather = WEATHERS[state.weather] ?? WEATHERS.clear;
  if (state.weather === 'rain') drawRain(ctx, time, 1);
  else if (state.weather === 'cloudy') drawRain(ctx, time, 0.16);

  drawDaylight(ctx, phase);

  if (weather.light > 0) {
    ctx.fillStyle = `rgba(70, 84, 96, ${weather.light * 0.5})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  if (view.heldWater > 0 && view.pointer) {
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 228, 238, 0.9)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i += 1) {
      const t = (time * 0.004 + i * 0.11) % 1;
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      ctx.arc(view.pointer.x + (i - 4) * 3, view.pointer.y + 8 - t * 26, 2 + t * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

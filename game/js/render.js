// render.js — the view. It puts the garden on a squashed ground plane, draws the beds
// and every plant in depth order, then the gardener with the chosen tool in hand.
// Nothing here decides a rule; it only looks at the state and paints it.

import {
  drawCottage, drawCrop, drawFence, drawFlower, drawSoil, drawStall, drawStone,
  drawTree, drawTuft, drawWateringCan, drawWell, shade,
} from './art.js';
import {
  drawChicken, drawCoop, drawCow, drawHeart, drawPond, drawProduce, drawRod, drawVillager,
} from './barn-art.js';
import { CROP_BY_ID, WEATHERS } from './crops.js';
import { gradeFor } from './quality.js';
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
  paddock: { x: 46, y: 418, w: 240, h: 122 },
  coop: { x: 108, y: 428 },
  pond: { x: 424, y: 648, rx: 146, ry: 44 },
  villager: { x: 726, y: 606 },
};

/** Where each animal stands: the paddock's own little stage. */
export const ANIMAL_SPOTS = {
  pip: { x: 210, y: 458, scale: 0.92 },
  clover: { x: 142, y: 484, scale: 0.88 },
  buttercup: { x: 248, y: 496, scale: 0.9 },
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

/** The paddock: coop, straw and three animals in one clickable yard. */
export function inPaddock(px, py) {
  const p = LAYOUT.paddock;
  return px > p.x && px < p.x + p.w && py > p.y && py < p.y + p.h;
}

/** Which animal a point in the paddock belongs to: the nearest one. */
export function animalAt(state, px, py) {
  let best = null;
  let bestDist = Infinity;
  for (const animal of state.animals ?? []) {
    const spot = ANIMAL_SPOTS[animal.id];
    if (!spot) continue;
    const dist = Math.hypot(px - spot.x, py - (spot.y - 12));
    if (dist < bestDist) {
      bestDist = dist;
      best = animal;
    }
  }
  return best;
}

export function inPond(px, py) {
  const { x, y, rx, ry } = LAYOUT.pond;
  const dx = (px - x) / (rx + 12);
  const dy = (py - y) / (ry + 12);
  return dx * dx + dy * dy <= 1;
}

export function inVillager(px, py) {
  return Math.hypot(px - LAYOUT.villager.x, py - (LAYOUT.villager.y - 24)) < 30;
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
  } else if (tool === 'rod') {
    drawRod(ctx, 20, -14, 0.95);
  } else if (tool === 'fert') {
    ctx.fillStyle = '#cbb98a';
    ctx.beginPath();
    ctx.roundRect(12, -22, 15, 17, 3);
    ctx.fill();
    ctx.strokeStyle = '#9a8a5e';
    ctx.lineWidth = 1.1;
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

/** The paddock: a straw floor, a low rail fence and the coop behind it. */
function drawPaddock(ctx, state) {
  const p = LAYOUT.paddock;
  ctx.fillStyle = 'rgba(206, 176, 106, 0.52)';
  ctx.beginPath();
  ctx.ellipse(p.x + p.w / 2, p.y + p.h * 0.74, p.w * 0.47, p.h * 0.33, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 196, 122, 0.95)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 28; i += 1) {
    const x = p.x + 16 + ((i * 37) % (p.w - 32));
    const y = p.y + 42 + ((i * 53) % (p.h - 56));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 5, y - 3);
    ctx.stroke();
  }
  drawFence(ctx, p.x + 6, p.x + p.w - 6, p.y + 18, '#dcc79c');
}

/** A tipped can: the arc of water, the splash, and the dark square it lands on. */
function drawPour(ctx, state, view) {
  const at = state.pourAt;
  if (!at || !(view.pour > 0)) return;
  const target = tilePos(at.bedIndex ?? at.bed, at.row, at.col);
  const g = view.gardener ?? { x: target.x, y: target.y + 60, facing: 1 };
  const sx = g.x + g.facing * 14;
  const sy = g.y - 40;
  const tx = target.x;
  const ty = target.y - 4;
  const midX = (sx + tx) / 2;
  const midY = Math.min(sy, ty) - 16;
  ctx.save();
  ctx.strokeStyle = 'rgba(126,196,222,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(midX, midY, tx, ty);
  ctx.stroke();
  for (let i = 1; i <= 4; i += 1) {
    const t = i / 5;
    const x = (1 - t) ** 2 * sx + 2 * (1 - t) * t * midX + t * t * tx;
    const y = (1 - t) ** 2 * sy + 2 * (1 - t) * t * midY + t * t * ty;
    ctx.fillStyle = i % 2 ? 'rgba(158,214,236,0.95)' : 'rgba(206,238,248,0.95)';
    ctx.beginPath();
    ctx.arc(x, y, 2.5 - i * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(70,54,34,0.26)';
  ctx.beginPath();
  ctx.ellipse(tx, ty + 7, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(206,238,248,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(tx, ty + 6, 9, 3.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

const GRADE_INK = ['#c3ab84', '#8fb47a', '#dfae57', '#c9748d'];

/**
 * The grade a ripe plant will cut at, hung above it as a small bead: plain clay, fine
 * leaf, prime amber, prize rose with a ring. It is a promise the plant has already
 * earned — the beads only show what the square's nights and compost have bought.
 */
function drawGradeBead(ctx, x, y, grade, time) {
  const bob = Math.sin(time * 0.0021 + x * 0.04) * 1.1;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(255, 249, 231, 0.94)';
  ctx.beginPath();
  ctx.arc(0, 0, grade === 3 ? 5.6 : 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = GRADE_INK[grade] ?? GRADE_INK[0];
  ctx.beginPath();
  ctx.arc(0, 0, grade === 3 ? 4 : 3, 0, Math.PI * 2);
  ctx.fill();
  if (grade === 3) {
    ctx.strokeStyle = 'rgba(255, 243, 205, 0.95)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** Paint one frame: sky, meadow, beds, standing pieces, weather and light. */
export function drawScene(ctx, state, view) {
  const { time, phase } = view;
  const tint = SEASON_TINT[state.season] ?? SEASON_TINT.Spring;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  // A shot may lean in on one corner of the hollow. The rules never look at this.
  const cam = view.camera;
  ctx.save();
  if (cam) {
    ctx.translate(VIEW_W / 2, VIEW_H / 2);
    ctx.scale(cam.scale, cam.scale);
    ctx.translate(-cam.x, -cam.y);
  }
  drawSky(ctx, state.season, phase, time);
  drawHedge(ctx, state.season, time);

  const ground = grassFor(state.season, VIEW_W, VIEW_H - LAYOUT.horizon + 30);
  ctx.drawImage(ground, 0, LAYOUT.horizon - 12);
  drawPath(ctx, state.season);
  drawFence(ctx, 866, 1272, 318, '#efe0bd');
  drawPaddock(ctx, state);
  drawPond(ctx, LAYOUT.pond, time, state.pond?.stocked ?? 0);

  const bedSort = LAYOUT.beds.map((bed, i) => ({ bed, i })).sort((a, b) => a.bed.y - b.bed.y);
  for (const { bed, i } of bedSort) {
    drawBedFrame(ctx, bed, state.season);
    for (const tile of state.beds[i].tiles) {
      const pos = tilePos(i, tile.row, tile.col);
      if (tile.tilled) drawSoil(ctx, pos.x, pos.y, LAYOUT.tileW - 5, LAYOUT.tileH - 4, tile.water);
      if (tile.crop) {
        const crop = CROP_BY_ID.get(tile.crop.id);
        if (crop) {
          drawCrop(ctx, crop, tile.crop.stage, pos.x, pos.y + 6, 1.55, time);
          // Only a ripe plant has a grade to show, and only the sickle asks for it:
          // the bead is what this square's nights and compost have already bought.
          if (tile.crop.stage >= 4 && view.tool === 'sickle') {
            drawGradeBead(ctx, pos.x + 14, pos.y - 26, gradeFor(tile, crop), time);
          }
        }
      }
    }
  }

  const props = [
    { y: LAYOUT.well.y, paint: () => drawWell(ctx, LAYOUT.well.x, LAYOUT.well.y, 1.12) },
    { y: LAYOUT.stall.y, paint: () => drawStall(ctx, LAYOUT.stall.x, LAYOUT.stall.y, 1.28) },
    { y: LAYOUT.coop.y, paint: () => drawCoop(ctx, LAYOUT.coop.x, LAYOUT.coop.y, 0.88) },
    { y: LAYOUT.cottage.y + 4, paint: () => drawCottage(ctx, LAYOUT.cottage.x, LAYOUT.cottage.y, 1.02) },
    { y: 336, paint: () => drawTree(ctx, 872, 336, 0.78, shade(tint.leaf, -6), time) },
    { y: 328, paint: () => drawTree(ctx, 1214, 328, 1.02, tint.leaf, time) },
    { y: 470, paint: () => drawTree(ctx, 1252, 470, 0.84, shade(tint.leaf, -10), time) },
  ];
  for (const animal of state.animals ?? []) {
    const spot = ANIMAL_SPOTS[animal.id];
    if (!spot) continue;
    props.push({
      y: spot.y,
      paint: () => {
        if (animal.kind === 'cow') drawCow(ctx, spot.x, spot.y, spot.scale, time);
        else drawChicken(ctx, spot.x, spot.y, spot.scale, time);
        if (animal.produce > 0) {
          const twin = animal.kind === 'cow';
          drawProduce(ctx, twin ? 'milk' : 'egg', spot.x + (twin ? 26 : 15), spot.y - (twin ? 40 : 12), 5);
        }
        if (animal.hearts >= 8) drawHeart(ctx, spot.x - 14, spot.y - (animal.kind === 'cow' ? 34 : 26), 3.4, '#c8465a');
      },
    });
  }
  if (state.villager) {
    props.push({
      y: LAYOUT.villager.y,
      paint: () => drawVillager(ctx, LAYOUT.villager.x, LAYOUT.villager.y, -1, time, state.villager.hearts),
    });
  }
  if (view.gardener) {
    const g = view.gardener;
    props.push({ y: g.y, paint: () => drawGardener(ctx, g.x, g.y, view.tool, g.facing, time) });
  }
  props.sort((a, b) => a.y - b.y);
  for (const prop of props) prop.paint();
  drawPour(ctx, state, view);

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
  ctx.restore();
}

// barn-art.js — the drawings that belong to the living half: the coop, the hens, the cow,
// the pond and Maren. Same rules as art.js: no images, no state, just paths on a context.

const TAU = Math.PI * 2;

function ellipse(ctx, x, y, rx, ry, fill, rotate = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotate, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** The coop: a small red barn with a shingled roof and a bale of hay at the door. */
export function drawCoop(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ellipse(ctx, 4, 4, 46, 12, 'rgba(40, 27, 12, 0.24)');

  ctx.fillStyle = '#b9563c';
  ctx.beginPath();
  ctx.roundRect(-34, -40, 68, 44, 3);
  ctx.fill();
  ctx.strokeStyle = '#8d3f2b';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // plank lines on the wall
  ctx.strokeStyle = 'rgba(104, 44, 30, 0.45)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-34, -40 + i * 11);
    ctx.lineTo(34, -40 + i * 11);
    ctx.stroke();
  }

  // roof
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.moveTo(-42, -38);
  ctx.lineTo(0, -62);
  ctx.lineTo(42, -38);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#43321f';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 240, 210, 0.16)';
  ctx.beginPath();
  ctx.moveTo(-42, -38);
  ctx.lineTo(0, -62);
  ctx.lineTo(0, -58);
  ctx.lineTo(-38, -36);
  ctx.closePath();
  ctx.fill();

  // door and window
  ctx.fillStyle = '#7d3a28';
  ctx.beginPath();
  ctx.roundRect(-12, -24, 24, 28, 2);
  ctx.fill();
  ctx.strokeStyle = '#f0dfb8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -24);
  ctx.lineTo(12, 4);
  ctx.moveTo(12, -24);
  ctx.lineTo(-12, 4);
  ctx.stroke();
  ellipse(ctx, 24, -30, 5.5, 5.5, '#f7e8bd');
  ctx.strokeStyle = '#6b4a2c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(24, -35.5);
  ctx.lineTo(24, -24.5);
  ctx.moveTo(18.5, -30);
  ctx.lineTo(29.5, -30);
  ctx.stroke();

  // hay bale
  ctx.fillStyle = '#d9b56a';
  ctx.beginPath();
  ctx.roundRect(28, -14, 18, 14, 3);
  ctx.fill();
  ctx.strokeStyle = '#b08c44';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(32, -14);
  ctx.lineTo(32, 0);
  ctx.moveTo(40, -14);
  ctx.lineTo(40, 0);
  ctx.stroke();

  ctx.restore();
}

/** A hen: white body, red comb, one hopeful eye. */
export function drawChicken(ctx, x, y, scale = 1, time = 0) {
  const peck = Math.sin(time * 0.0022 + x) * 2.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ellipse(ctx, 0, 2, 13, 4, 'rgba(40, 27, 12, 0.22)');

  ctx.fillStyle = '#f6f1e2';
  ctx.beginPath();
  ctx.ellipse(0, -8, 12, 9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e7dcc4';
  ctx.beginPath();
  ctx.moveTo(9, -11);
  ctx.lineTo(17, -17);
  ctx.lineTo(14, -7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f6f1e2';
  ctx.beginPath();
  ctx.arc(8 + peck * 0.2, -19, 5.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#c8402c';
  ctx.beginPath();
  ctx.arc(6, -23.4, 2, 0, TAU);
  ctx.arc(9, -24.2, 1.9, 0, TAU);
  ctx.arc(11.6, -23, 1.7, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8a23c';
  ctx.beginPath();
  ctx.moveTo(12.6, -19.4);
  ctx.lineTo(18, -17.8);
  ctx.lineTo(12.6, -16.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(9.6, -20.2, 1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#c8402c';
  ctx.beginPath();
  ctx.ellipse(7, -16, 1.7, 2.6, 0, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = '#d99b3c';
  ctx.lineWidth = 1.4;
  for (const dx of [-3, 4]) {
    ctx.beginPath();
    ctx.moveTo(dx, 1);
    ctx.lineTo(dx - 1, 6);
    ctx.moveTo(dx - 1, 6);
    ctx.lineTo(dx + 3, 7);
    ctx.stroke();
  }
  ctx.restore();
}

/** The cow: white, black patches, a patient face. */
export function drawCow(ctx, x, y, scale = 1, time = 0) {
  const chew = Math.sin(time * 0.0014 + 2) * 0.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ellipse(ctx, 0, 2, 26, 7, 'rgba(40, 27, 12, 0.22)');

  ctx.fillStyle = '#8d7a63';
  for (const dx of [-16, -6, 8, 18]) {
    ctx.fillRect(dx, -10, 5, 13);
  }

  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.roundRect(-24, -30, 46, 22, 9);
  ctx.fill();
  ctx.fillStyle = '#332b24';
  ctx.beginPath();
  ctx.ellipse(-12, -22, 9, 7, 0.3, 0, TAU);
  ctx.ellipse(10, -26, 7, 5.4, -0.2, 0, TAU);
  ctx.ellipse(16, -15, 6, 5, 0.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8c9a8';
  ctx.beginPath();
  ctx.ellipse(0, -13, 8, 5, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.roundRect(20, -34, 15, 15, 5);
  ctx.fill();
  ctx.fillStyle = '#f0d9c4';
  ctx.beginPath();
  ctx.ellipse(34, -24 + chew, 7, 5.4, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#c9a184';
  ctx.beginPath();
  ctx.arc(32, -25 + chew, 1.1, 0, TAU);
  ctx.arc(37, -25 + chew, 1.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(29, -29, 1.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e5dcc8';
  ctx.beginPath();
  ctx.moveTo(24, -35);
  ctx.lineTo(20, -41);
  ctx.lineTo(27, -38);
  ctx.closePath();
  ctx.moveTo(31, -35);
  ctx.lineTo(35, -41);
  ctx.lineTo(32, -37);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#f4efe2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-24, -26);
  ctx.quadraticCurveTo(-32, -20, -30, -10);
  ctx.stroke();
  ctx.fillStyle = '#332b24';
  ctx.beginPath();
  ctx.arc(-30, -9, 2.2, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** The pond: a stone rim, dark water, reeds, and rings where something rose. */
export function drawPond(ctx, pond, time, stocked = 0) {
  const { x, y, rx, ry } = pond;
  ctx.save();

  ctx.fillStyle = '#7c7f6a';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, rx + 9, ry + 8, 0, 0, TAU);
  ctx.fill();

  const water = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 6, x, y, rx);
  water.addColorStop(0, '#7fb6c0');
  water.addColorStop(0.55, '#4a8592');
  water.addColorStop(1, '#2f5f6c');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();

  // rim stones
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * TAU;
    const sx = x + Math.cos(a) * (rx + 5);
    const sy = y + Math.sin(a) * (ry + 5);
    ctx.fillStyle = i % 2 ? '#9a9a86' : '#8a8a76';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 7, 4.4, a, 0, TAU);
    ctx.fill();
  }

  // rings
  ctx.strokeStyle = 'rgba(226, 245, 248, 0.34)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i += 1) {
    const t = ((time * 0.00022) + i * 0.33) % 1;
    ctx.globalAlpha = 1 - t;
    ctx.beginPath();
    ctx.ellipse(x - 22 + i * 26, y - 4 + i * 5, 8 + t * 30, 3 + t * 11, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // a few fish backs, if the pond holds any
  for (let i = 0; i < Math.min(3, stocked); i += 1) {
    const fx = x - 30 + i * 30;
    const fy = y + 2 - i * 4;
    ctx.strokeStyle = 'rgba(28, 62, 70, 0.7)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(fx - 7, fy);
    ctx.quadraticCurveTo(fx, fy - 5, fx + 7, fy);
    ctx.stroke();
  }

  // reeds at the far rim
  for (let i = 0; i < 7; i += 1) {
    const rx0 = x - rx * 0.55 + i * 17;
    const ry0 = y - ry * 0.72 + (i % 2) * 4;
    ctx.strokeStyle = '#5f7a3c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(rx0, ry0 + 10);
    ctx.quadraticCurveTo(rx0 + 3, ry0 - 4, rx0 + 1, ry0 - 16 - (i % 3) * 4);
    ctx.stroke();
    ctx.fillStyle = '#7d5c31';
    ctx.beginPath();
    ctx.ellipse(rx0 + 1, ry0 - 18 - (i % 3) * 4, 2.2, 4.6, 0.2, 0, TAU);
    ctx.fill();
  }

  // lily pads
  for (const [dx, dy, r] of [[-40, 6, 9], [26, -8, 7], [52, 8, 5]]) {
    ctx.fillStyle = '#4f8b4a';
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, r, 0.4, TAU);
    ctx.fill();
    ctx.fillStyle = '#3d7040';
    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy);
    ctx.lineTo(x + dx + r, y + dy - 2);
    ctx.lineTo(x + dx + r, y + dy + 2);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

/** Maren: grey hair, a plum shawl and a basket on her arm. */
export function drawVillager(ctx, x, y, facing = 1, time = 0, hearts = 0) {
  const bob = Math.sin(time * 0.0016) * 0.9;
  ctx.save();
  ctx.translate(x, y + bob);

  ellipse(ctx, 0, 2, 15, 5, 'rgba(40, 27, 12, 0.26)');

  ctx.scale(facing, 1);
  ctx.fillStyle = '#4a4257';
  ctx.fillRect(-6, -12, 5, 13);
  ctx.fillRect(2, -12, 5, 13);
  ctx.fillStyle = '#6b4a72';
  ctx.beginPath();
  ctx.roundRect(-9, -40, 19, 31, 5);
  ctx.fill();
  ctx.fillStyle = '#8a5f8f';
  ctx.beginPath();
  ctx.moveTo(-9, -34);
  ctx.lineTo(9, -36);
  ctx.lineTo(9, -26);
  ctx.lineTo(-9, -24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8d9b4';
  ctx.beginPath();
  ctx.roundRect(-6, -26, 13, 12, 3);
  ctx.fill();
  ctx.fillStyle = '#c98f6b';
  ctx.beginPath();
  ctx.arc(0, -46, 8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d9d2c4';
  ctx.beginPath();
  ctx.arc(-1, -50, 8.2, Math.PI * 0.95, TAU * 0.52);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(3, -47, 1.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c98f6b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(6, -34);
  ctx.lineTo(14, -24);
  ctx.stroke();
  // basket
  ctx.fillStyle = '#c8a76a';
  ctx.beginPath();
  ctx.roundRect(10, -26, 14, 11, 3);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(17, -26, 6, Math.PI, TAU);
  ctx.stroke();
  ctx.restore();

  // little hearts above her, one per three points of friendship
  const shown = Math.min(3, Math.floor(hearts / 3));
  for (let i = 0; i < shown; i += 1) {
    drawHeart(ctx, x - 10 + i * 9, y - 60 - Math.sin(time * 0.002 + i) * 2, 3.2, '#c8465a');
  }
}

/** A small heart, for friendship and for a ready animal. */
export function drawHeart(ctx, x, y, size, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.9);
  ctx.bezierCurveTo(-size * 1.5, -size * 0.3, -size * 0.5, -size * 1.4, 0, -size * 0.45);
  ctx.bezierCurveTo(size * 0.5, -size * 1.4, size * 1.5, -size * 0.3, 0, size * 0.9);
  ctx.fill();
  ctx.restore();
}

/** The rod, held: a cane, a long line and a red float. */
export function drawRod(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#8a6236';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(14, -26);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(245, 245, 240, 0.85)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(14, -26);
  ctx.quadraticCurveTo(26, -18, 24, 4);
  ctx.stroke();
  ctx.fillStyle = '#c8465a';
  ctx.beginPath();
  ctx.arc(24, 5, 2.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6d5535';
  ctx.beginPath();
  ctx.roundRect(-2, 2, 4, 8, 2);
  ctx.fill();
  ctx.restore();
}

/** What an animal leaves in the straw: an egg, or a pail of milk. */
export function drawProduce(ctx, id, x, y, size = 6) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'milk') {
    ctx.fillStyle = '#dfe4e6';
    ctx.beginPath();
    ctx.roundRect(-size * 0.8, -size * 1.1, size * 1.6, size * 2, 2);
    ctx.fill();
    ctx.strokeStyle = '#9aa5ab';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = '#9aa5ab';
    ctx.beginPath();
    ctx.arc(0, -size * 1.1, size * 0.7, Math.PI, TAU);
    ctx.stroke();
    ctx.fillStyle = '#f6f1e2';
    ctx.fillRect(-size * 0.8, -size * 1.1, size * 1.6, size * 0.5);
  } else {
    ctx.fillStyle = '#f7efdc';
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.72, size, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 130, 96, 0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

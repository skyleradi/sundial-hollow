// art.js — every picture in Sundial Hollow is drawn here, by hand, from paths and
// gradients: plants at five stages, the tools, the well, the stall and the cottage.
// No image files, no borrowed sprites; the palette is the one in crops.js.

const TAU = Math.PI * 2;

function shadow(ctx, x, y, rx, ry, alpha = 0.22) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#20300f';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function leaf(ctx, x, y, len, wid, angle, fill, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(len * 0.1, 0);
    ctx.lineTo(len * 0.82, 0);
    ctx.stroke();
  }
  ctx.restore();
}

/** A tilled square of soil: dark loam, three furrows, and a wet sheen if watered. */
export function drawSoil(ctx, x, y, w, h, water) {
  const dark = water > 0 ? '#5a3d26' : '#7a5734';
  const light = water > 0 ? '#6d4b2f' : '#946b43';
  const grad = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  grad.addColorStop(0, light);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(44, 28, 14, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = water > 0 ? 'rgba(120, 168, 176, 0.34)' : 'rgba(44, 28, 14, 0.28)';
  for (let i = 1; i <= 3; i += 1) {
    const fy = y - h / 2 + (h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 4, fy);
    ctx.lineTo(x + w / 2 - 4, fy);
    ctx.stroke();
  }
  if (water > 0) {
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#8fb7ba';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x - w / 3 + (i * w) / 4.2, y + (i % 2 ? 4 : -3), 5, 1.8, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/** A seed mound: bare soil pushed into a little hill. */
function drawMound(ctx, crop) {
  ctx.fillStyle = '#5a3f27';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 4.6, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = crop.accent;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-3 + i * 3, -1.4, 1.1, 0, TAU);
    ctx.fill();
  }
}

/** Stage 1: two cotyledons on a soft stem. */
function drawSprout(ctx, crop, sway) {
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 1.5, -7, sway * 2.4, -12);
  ctx.stroke();
  leaf(ctx, sway * 2.4, -12, 7, 3.4, -0.5 + sway * 0.04, crop.leaf, crop.leafDark);
  leaf(ctx, sway * 2.4, -11, 6.4, 3.2, Math.PI + 0.5 - sway * 0.04, crop.leaf, crop.leafDark);
}

/** Stage 2: a young plant, four or five leaves on short stalks. */
function drawYoung(ctx, crop, sway) {
  const count = crop.form === 'kale' || crop.form === 'moss' ? 6 : 5;
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (i - (count - 1) / 2) * 0.52 + sway * 0.05;
    const len = 9 + (i % 2) * 3;
    leaf(ctx, sway, -6 - (i % 3) * 2.6, len, 4.2, angle, i % 2 ? crop.leaf : crop.leafDark, null);
  }
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(sway, -9);
  ctx.stroke();
}

/** Stage 3: taller, with the first buds shut. */
function drawBudding(ctx, crop, sway) {
  drawYoung(ctx, crop, sway);
  const buds = crop.form === 'grain' ? 0 : 2;
  for (let i = 0; i < buds; i += 1) {
    const bx = sway + (i ? 4.5 : -4.5);
    const by = -18 - i * 2;
    ctx.fillStyle = crop.leafDark;
    ctx.beginPath();
    ctx.ellipse(bx, by, 3.1, 4.4, i ? 0.3 : -0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = crop.accent;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(bx, by - 1, 1.5, 2.2, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (crop.form === 'grain') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(sway, -20, 3.6, 7, 0, 0, TAU);
    ctx.fill();
  }
}

/** Stage 4: the ripe fruit, per form. */
function drawRipe(ctx, crop, sway, time) {
  const glowPulse = 0.55 + Math.sin(time * 0.0022) * 0.12;

  if (crop.form === 'berry') {
    drawYoung(ctx, crop, sway);
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * TAU + 0.4;
      const bx = Math.cos(a) * (7 + (i % 2) * 2.6);
      const by = -9 - Math.sin(a) * 6 + (i % 3);
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(bx, by, 3.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = crop.accent;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(bx - 0.9, by - 1, 1.1, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    return;
  }

  if (crop.form === 'root') {
    drawYoung(ctx, crop, sway);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, -3.4, 8.6, 6.4, 0, 0, TAU);
    ctx.fill();
    const grad = ctx.createLinearGradient(0, -10, 0, 2);
    grad.addColorStop(0, crop.accent);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(-1.5, -5, 5, 3.2, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }

  if (crop.form === 'flower') {
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway * 1.4, -14, sway * 2 + 1, -28);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      leaf(ctx, sway * 1.2, -8 - i * 6, 8, 3.6, (i % 2 ? 1 : -1) * (0.9 + i * 0.15), crop.leaf, null);
    }
    const bx = sway * 2 + 1;
    const by = -30;
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * TAU - Math.PI / 2;
      ctx.beginPath();
      ctx.ellipse(bx + Math.cos(a) * 4.4, by + Math.sin(a) * 3.4, 4.2, 3.4, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = crop.accent;
    ctx.beginPath();
    ctx.arc(bx, by, 2.6, 0, TAU);
    ctx.fill();
    return;
  }

  if (crop.form === 'grain') {
    ctx.strokeStyle = crop.leafDark;
    ctx.lineWidth = 1.6;
    for (let i = -2; i <= 2; i += 1) {
      const bend = sway * 2 + i * 1.6;
      ctx.beginPath();
      ctx.moveTo(i * 2.4, 0);
      ctx.quadraticCurveTo(bend, -14, bend + i * 1.4, -26);
      ctx.stroke();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(bend + i * 1.4, -27, 2.6, 5.2, i * 0.12, 0, TAU);
      ctx.fill();
      ctx.fillStyle = crop.accent;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(bend + i * 1.4 - 0.6, -28.4, 1.1, 2.6, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    return;
  }

  if (crop.form === 'moss') {
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * TAU;
      const rx = 10 + (i % 3) * 2.4;
      ctx.fillStyle = i % 2 ? crop.leaf : crop.leafDark;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * rx * 0.8, -3.4 + Math.sin(a) * 3.6, 5.2, 3.6, a, 0, TAU);
      ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha = glowPulse;
    ctx.shadowColor = crop.fruit;
    ctx.shadowBlur = 16;
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * TAU + 0.6;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 7, -6 + Math.sin(a) * 3.4, 2.1, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (crop.form === 'kale') {
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI / 2 + (i - 3) * 0.46 + sway * 0.04;
      leaf(ctx, sway * 0.6, -5, 15 + (i % 2) * 3, 6.4, a, i % 2 ? crop.leaf : crop.fruit, crop.accent);
    }
    return;
  }

  // gourd: a vine with one heavy fruit and a curled tendril
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.bezierCurveTo(-10, -8, 8, -12, 3, -20);
  ctx.stroke();
  leaf(ctx, -6, -8, 12, 5.4, -1.1, crop.leaf, null);
  leaf(ctx, 4, -11, 11, 5, 0.9, crop.leafDark, null);
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.ellipse(2.5, -6, 11, 9.4, 0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60, 34, 10, 0.35)';
  ctx.lineWidth = 1;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(2.5, -6, 11 - Math.abs(i) * 3.4, 9.4 - Math.abs(i) * 3, 0.1, 0, TAU);
    ctx.stroke();
  }
  ctx.strokeStyle = crop.leafDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2.5, -14);
  ctx.quadraticCurveTo(1, -20, 5, -21);
  ctx.stroke();
}

/** Draws one crop at its stage, centred on the tile's front edge. */
export function drawCrop(ctx, crop, stage, x, y, scale, time) {
  const sway = Math.sin(time * 0.0016 + x * 0.05) * 1.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 1.5, stage === 0 ? 8 : 11, stage === 0 ? 3 : 4.4, 0.2);
  if (stage === 0) drawMound(ctx, crop);
  else if (stage === 1) drawSprout(ctx, crop, sway);
  else if (stage === 2) drawYoung(ctx, crop, sway);
  else if (stage === 3) drawBudding(ctx, crop, sway);
  else drawRipe(ctx, crop, sway, time);
  ctx.restore();
}

/** The watering can, shown in the gardener's hand at the beds and in the tool belt. */
export function drawWateringCan(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 16, 15, 4.4, 0.26);
  // body
  const grad = ctx.createLinearGradient(-12, -12, 10, 12);
  grad.addColorStop(0, '#9fb8a4');
  grad.addColorStop(0.45, '#6f8f7a');
  grad.addColorStop(1, '#3f5a4b');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(-13, -11, 24, 22, 6);
  ctx.fill();
  ctx.strokeStyle = '#2c4238';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // bands
  ctx.strokeStyle = 'rgba(232, 244, 236, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(10, -3);
  ctx.stroke();
  // spout
  ctx.fillStyle = '#5b7a68';
  ctx.beginPath();
  ctx.moveTo(10, -5);
  ctx.lineTo(25, -13);
  ctx.lineTo(27, -9.4);
  ctx.lineTo(11, 1.6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c4238';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // rose (the sprinkler head)
  ctx.fillStyle = '#8fa79a';
  ctx.beginPath();
  ctx.ellipse(27, -11.6, 4.4, 3, 0.42, 0, TAU);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#2f4739';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-2, -11, 9.4, Math.PI * 1.06, Math.PI * 1.94);
  ctx.stroke();
  ctx.restore();
}

/** Tool glyphs for the belt: hoe, can, seed pouch, sickle, crate. */
export function drawToolGlyph(ctx, tool, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2 + 3);
  const ink = '#3b2b1d';
  if (tool === 'hoe') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, 11);
    ctx.lineTo(6, -9);
    ctx.stroke();
    ctx.fillStyle = '#7e8a8f';
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.lineTo(13, -12);
    ctx.lineTo(13, -5);
    ctx.lineTo(6, -3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (tool === 'can') {
    drawWateringCan(ctx, 0, 0, 0, 0.72);
  } else if (tool === 'seed') {
    ctx.fillStyle = '#b98a52';
    ctx.beginPath();
    ctx.moveTo(-9, 2);
    ctx.quadraticCurveTo(-11, -10, 0, -11);
    ctx.quadraticCurveTo(11, -10, 9, 2);
    ctx.quadraticCurveTo(6, 11, 0, 11);
    ctx.quadraticCurveTo(-6, 11, -9, 2);
    ctx.fill();
    ctx.strokeStyle = '#7c5527';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = '#e8d6ae';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(6, -8);
    ctx.stroke();
    ctx.fillStyle = '#5d3f1e';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-3 + i * 3, -2 + (i % 2) * 2, 1.4, 0, TAU);
      ctx.fill();
    }
  } else if (tool === 'sickle') {
    ctx.strokeStyle = '#6d4a24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 11);
    ctx.lineTo(2, -2);
    ctx.stroke();
    ctx.strokeStyle = '#c8d2d6';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(2, -2, 9.4, Math.PI * 1.15, Math.PI * 1.92);
    ctx.stroke();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(2, -2, 10.8, Math.PI * 1.16, Math.PI * 1.9);
    ctx.stroke();
  } else if (tool === 'crate') {
    ctx.fillStyle = '#9a6c3a';
    ctx.beginPath();
    ctx.roundRect(-11, -3, 22, 14, 2);
    ctx.fill();
    ctx.strokeStyle = '#5c3c1c';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(92, 60, 28, 0.7)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-10, i * 4 + 1);
      ctx.lineTo(10, i * 4 + 1);
      ctx.stroke();
    }
    ctx.fillStyle = '#7fae55';
    ctx.beginPath();
    ctx.ellipse(-3, -5, 5, 3, -0.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c0392f';
    ctx.beginPath();
    ctx.arc(4, -5, 2.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The stone well at the middle of the garden, where the can is filled. */
export function drawWell(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 4, 30, 10, 0.26);
  ctx.fillStyle = '#9a9587';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 12, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6f6a5e';
  ctx.beginPath();
  ctx.ellipse(0, -2, 20, 9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3b4a52';
  ctx.beginPath();
  ctx.ellipse(0, -3, 16, 7, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#8fc3d0';
  ctx.beginPath();
  ctx.ellipse(-3, -4, 8, 3.4, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  // posts and roof
  ctx.fillStyle = '#7c5a34';
  ctx.fillRect(-23, -46, 5, 46);
  ctx.fillRect(18, -46, 5, 46);
  ctx.fillStyle = '#8d4f34';
  ctx.beginPath();
  ctx.moveTo(-32, -46);
  ctx.lineTo(0, -62);
  ctx.lineTo(32, -46);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c2f1e';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = '#c9b48c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-24, -44);
  ctx.lineTo(24, -44);
  ctx.stroke();
  ctx.restore();
}

/** The stall where harvests are sold and seeds bought. */
export function drawStall(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 2, 52, 14, 0.24);
  // counter
  ctx.fillStyle = '#8a5f34';
  ctx.beginPath();
  ctx.roundRect(-46, -18, 92, 22, 4);
  ctx.fill();
  ctx.strokeStyle = '#4f3319';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#a67c47';
  ctx.fillRect(-46, -20, 92, 6);
  // posts
  ctx.fillStyle = '#6f4a25';
  ctx.fillRect(-44, -74, 6, 58);
  ctx.fillRect(38, -74, 6, 58);
  // striped awning
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 ? '#f0e0bb' : '#b8452f';
    ctx.beginPath();
    ctx.moveTo(-50 + i * 16, -74);
    ctx.lineTo(-50 + (i + 1) * 16, -74);
    ctx.lineTo(-50 + (i + 1) * 16, -64);
    ctx.quadraticCurveTo(-42 + i * 16, -56, -50 + i * 16, -64);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(60, 34, 14, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-50, -74, 96, 10);
  // crates of produce on the counter
  ctx.fillStyle = '#c98a3e';
  ctx.beginPath();
  ctx.roundRect(-34, -28, 26, 10, 2);
  ctx.fill();
  ctx.fillStyle = '#c0392f';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(-28 + i * 8, -30, 3.4, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#7fae55';
  ctx.beginPath();
  ctx.roundRect(2, -28, 24, 10, 2);
  ctx.fill();
  ctx.fillStyle = '#f3c33f';
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(10 + i * 9, -31, 4.4, 3.2, 0.2, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The cottage at the top of the garden: a warm window and a chimney. */
export function drawCottage(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 2, 64, 15, 0.22);
  ctx.fillStyle = '#e8dcc2';
  ctx.beginPath();
  ctx.roundRect(-46, -58, 92, 60, 3);
  ctx.fill();
  ctx.strokeStyle = '#a8977a';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // timber frame
  ctx.strokeStyle = '#6f5333';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-46, -30);
  ctx.lineTo(46, -30);
  ctx.moveTo(-16, -58);
  ctx.lineTo(-16, 2);
  ctx.moveTo(20, -58);
  ctx.lineTo(20, 2);
  ctx.stroke();
  // roof
  ctx.fillStyle = '#8d4f34';
  ctx.beginPath();
  ctx.moveTo(-56, -56);
  ctx.lineTo(0, -92);
  ctx.lineTo(56, -56);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5c2f1e';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // chimney
  ctx.fillStyle = '#8a6a5c';
  ctx.fillRect(26, -96, 12, 22);
  ctx.strokeStyle = '#5c2f1e';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(26, -96, 12, 22);
  // door and window
  ctx.fillStyle = '#6b4526';
  ctx.beginPath();
  ctx.roundRect(-8, -30, 22, 32, 3);
  ctx.fill();
  ctx.fillStyle = '#f4c96b';
  ctx.beginPath();
  ctx.roundRect(-40, -50, 20, 16, 2);
  ctx.fill();
  ctx.strokeStyle = '#6f5333';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-40, -50, 20, 16);
  ctx.beginPath();
  ctx.moveTo(-30, -50);
  ctx.lineTo(-30, -34);
  ctx.stroke();
  ctx.restore();
}

/** A round-crowned tree, for the garden's edge. */
export function drawTree(ctx, x, y, scale, tint, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const sway = Math.sin(time * 0.0011 + x * 0.02) * 1.4;
  shadow(ctx, 0, 2, 26, 8, 0.22);
  ctx.strokeStyle = '#5b3f24';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.4, -26, sway, -44);
  ctx.stroke();
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * TAU + 0.5;
    ctx.fillStyle = i % 2 ? tint : shade(tint, -18);
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 14 + sway, -52 + Math.sin(a) * 10, 20, 16, a * 0.2, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = shade(tint, 16);
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.ellipse(-6 + sway, -60, 12, 8, -0.3, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawTuft(ctx, x, y, size, tint) {
  ctx.save();
  ctx.strokeStyle = tint;
  ctx.lineWidth = 1.4;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 2.4, y);
    ctx.quadraticCurveTo(x + i * 3.6, y - size * 0.7, x + i * 5.2, y - size);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawStone(ctx, x, y, r, tint) {
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.66, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.25, y - r * 0.22, r * 0.42, r * 0.24, 0.2, 0, TAU);
  ctx.fill();
}

/** A run of picket fence between two ground points, used to close off the meadow. */
export function drawFence(ctx, x1, x2, y, tint) {
  const posts = Math.max(2, Math.round((x2 - x1) / 34));
  ctx.save();
  ctx.strokeStyle = 'rgba(60, 38, 20, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y + 9);
  ctx.lineTo(x2, y + 9);
  ctx.stroke();
  for (let i = 0; i <= posts; i += 1) {
    const x = x1 + ((x2 - x1) * i) / posts;
    const lean = ((i * 37) % 5) - 2;
    ctx.fillStyle = shade(tint, -18);
    ctx.fillRect(x - 2.4 + lean * 0.2, y - 16, 4.8, 26);
    ctx.fillStyle = tint;
    ctx.fillRect(x - 2.4 + lean * 0.2, y - 16, 2.2, 26);
    ctx.beginPath();
    ctx.moveTo(x - 3 + lean * 0.2, y - 16);
    ctx.lineTo(x + lean * 0.2, y - 22);
    ctx.lineTo(x + 3 + lean * 0.2, y - 16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = shade(tint, -6);
  ctx.lineWidth = 3.4;
  for (const railY of [y - 11, y + 1]) {
    ctx.beginPath();
    ctx.moveTo(x1, railY);
    ctx.lineTo(x2, railY);
    ctx.stroke();
  }
  ctx.restore();
}

/** Small wildflowers: a stem, two leaves and three petals over the grass. */
export function drawFlower(ctx, x, y, petal, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.strokeStyle = '#5d7c3d';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -8);
  ctx.stroke();
  ctx.fillStyle = '#6d8f4a';
  ctx.beginPath();
  ctx.ellipse(-1.6, -3.4, 2.2, 1.1, 0.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = petal;
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * TAU + 0.4;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 2.1, -8.4 + Math.sin(a) * 1.6, 2, 1.5, a, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#f7e2a1';
  ctx.beginPath();
  ctx.arc(0, -8.3, 1.1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Lightens (positive) or darkens (negative) a hex colour by a percentage. */
export function shade(hex, percent) {
  const num = parseInt(hex.slice(1), 16);
  const amt = Math.round(2.55 * percent);
  const r = Math.min(255, Math.max(0, (num >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amt));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

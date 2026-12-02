// art.js — every picture in Sundial Hollow is drawn here from paths, arcs and
// gradients: soil, plants at five stages, the tools, the well, the stall, the cottage
// and the trees. No image files, nothing borrowed: the garden is a drawing.

const TAU = Math.PI * 2;

function shadow(ctx, x, y, rx, ry, alpha) {
  ctx.fillStyle = `rgba(38, 26, 12, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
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

/** A tilled square: loam, three furrows, and a wet sheen when it has been watered. */
export function drawSoil(ctx, x, y, w, h, water) {
  const dark = water > 0 ? '#563a24' : '#7d5936';
  const light = water > 0 ? '#6b4a2e' : '#9a7148';
  const grad = ctx.createLinearGradient(x, y - h / 2, x, y + h / 2);
  grad.addColorStop(0, light);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(46, 30, 15, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.strokeStyle = water > 0 ? 'rgba(158, 206, 214, 0.4)' : 'rgba(46, 30, 15, 0.26)';
  for (let i = 1; i <= 3; i += 1) {
    const fy = y - h / 2 + (h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 4, fy);
    ctx.lineTo(x + w / 2 - 4, fy);
    ctx.stroke();
  }
  if (water > 0) {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = '#9cc8cc';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x - w / 3 + (i * w) / 4.2, y + (i % 2 ? 4 : -3), 5, 1.8, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/** A leaf: an almond between two curves, with a lighter vein down the middle. */
function leaf(ctx, x, y, len, wide, angle, fill, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wide, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wide, 0, 0);
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.lineTo(len * 0.85, 0);
    ctx.stroke();
  }
  ctx.restore();
}

/** Stage 0: a mound of soil with the seed just under the surface. */
function drawMound(ctx, crop) {
  ctx.fillStyle = '#6a4728';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 4.2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = shade(crop.fruit, -14);
  ctx.beginPath();
  ctx.arc(-2.4, -1.4, 1.5, 0, TAU);
  ctx.arc(2.2, -0.8, 1.3, 0, TAU);
  ctx.fill();
}

/** Stage 1: two seed leaves on a short stem. */
function drawSprout(ctx, crop, sway) {
  ctx.strokeStyle = shade(crop.leafDark, -6);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.4, -6, sway * 0.8, -10);
  ctx.stroke();
  leaf(ctx, sway * 0.8, -10, 8, 2.6, -0.5, crop.leaf, null);
  leaf(ctx, sway * 0.8, -10, 7.4, 2.4, Math.PI + 0.5, shade(crop.leaf, -6), null);
}

/** Stage 2: a young plant, three or four leaves opening out. */
function drawYoung(ctx, crop, sway) {
  ctx.strokeStyle = shade(crop.leafDark, -8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.5, -9, sway, -16);
  ctx.stroke();
  leaf(ctx, 0, -4, 13, 4, -0.28 + sway * 0.02, shade(crop.leaf, -4), shade(crop.leaf, 22));
  leaf(ctx, 0, -5, 12, 3.8, Math.PI + 0.3, crop.leafDark, null);
  leaf(ctx, sway, -13, 11, 3.4, -0.9, crop.leaf, shade(crop.leaf, 26));
  leaf(ctx, sway, -14, 10, 3, Math.PI + 0.95, shade(crop.leaf, -6), null);
}

/** Stage 3: in bud — the plant has its shape but not yet its crop. */
function drawBudding(ctx, crop, sway) {
  const tall = crop.form === 'grain' ? 40 : crop.form === 'gourd' ? 26 : 30;
  ctx.strokeStyle = shade(crop.leafDark, -10);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.6, -tall * 0.55, sway, -tall);
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const t = 0.32 + i * 0.22;
    const side = i % 2 === 0 ? 1 : -1;
    leaf(ctx, sway * t, -tall * t, 13 - i * 2, 3.6, side * (0.45 + i * 0.12), i ? crop.leafDark : crop.leaf, null);
  }
  ctx.fillStyle = shade(crop.fruit, 8);
  ctx.strokeStyle = shade(crop.leafDark, -12);
  ctx.lineWidth = 1.2;
  const budY = -tall - 2;
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(sway + (i ? 3.4 : -2.6), budY + i * 3, 3.4, 5.2, 0.2 * (i ? 1 : -1), 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
}

/** Berry fruit: a small cluster of round berries with a highlight each. */
function berryCluster(ctx, crop, x, y, count, r) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * TAU + 0.5;
    const bx = x + Math.cos(a) * r * 1.15;
    const by = y + Math.sin(a) * r * 0.75;
    ctx.fillStyle = i % 2 ? crop.fruit : shade(crop.fruit, -10);
    ctx.beginPath();
    ctx.arc(bx, by, r * 0.78, 0, TAU);
    ctx.fill();
    ctx.fillStyle = crop.blush;
    ctx.beginPath();
    ctx.arc(bx - r * 0.24, by - r * 0.2, r * 0.26, 0, TAU);
    ctx.fill();
  }
}

/** Stage 4: ripe, and visibly worth crossing the garden for. */
function drawRipe(ctx, crop, sway, time) {
  const tall = crop.form === 'grain' ? 44 : crop.form === 'gourd' ? 28 : 32;
  const pulse = 1 + Math.sin(time * 0.0022) * 0.02;
  ctx.strokeStyle = shade(crop.leafDark, -10);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.6, -tall * 0.55, sway, -tall);
  ctx.stroke();

  for (let i = 0; i < 4; i += 1) {
    const t = 0.24 + i * 0.18;
    const side = i % 2 === 0 ? 1 : -1;
    leaf(ctx, sway * t, -tall * t, 14 - i * 1.6, 3.8, side * (0.4 + i * 0.1), i % 3 ? crop.leaf : crop.leafDark, shade(crop.leaf, 18));
  }

  ctx.save();
  ctx.translate(sway, -tall);
  ctx.scale(pulse, pulse);
  switch (crop.form) {
    case 'berry':
      berryCluster(ctx, crop, 0, -6, 5, 3.4);
      break;
    case 'root': {
      ctx.fillStyle = shade(crop.fruit, -6);
      ctx.beginPath();
      ctx.moveTo(-5, -2);
      ctx.quadraticCurveTo(-6, -14, 0, -15);
      ctx.quadraticCurveTo(6, -14, 5, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = crop.blush;
      ctx.beginPath();
      ctx.ellipse(-1.6, -9, 1.8, 3.6, -0.3, 0, TAU);
      ctx.fill();
      break;
    }
    case 'gourd': {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, 2, 11, 8.5, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = shade(crop.fruit, -22);
      ctx.lineWidth = 1;
      for (const dx of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(dx, -5.6);
        ctx.quadraticCurveTo(dx * 1.5, 2, dx, 10);
        ctx.stroke();
      }
      ctx.fillStyle = crop.blush;
      ctx.beginPath();
      ctx.ellipse(-3.4, -0.6, 3.2, 2, -0.4, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#6b7a3a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, -11);
      ctx.stroke();
      break;
    }
    case 'flower': {
      for (let i = 0; i < 5; i += 1) {
        const a = (i / 5) * TAU - 0.4;
        ctx.fillStyle = i % 2 ? crop.fruit : shade(crop.fruit, 8);
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 5.2, Math.sin(a) * 4 + 1, 4.6, 3.4, a, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = crop.blush;
      ctx.beginPath();
      ctx.arc(0, 1, 3.1, 0, TAU);
      ctx.fill();
      break;
    }
    case 'grain': {
      for (let i = 0; i < 4; i += 1) {
        const dx = (i - 1.5) * 2.6;
        ctx.fillStyle = i % 2 ? crop.fruit : shade(crop.fruit, -8);
        ctx.beginPath();
        ctx.ellipse(dx, -i * 3.2, 2.5, 4.4, 0, 0, TAU);
        ctx.fill();
      }
      break;
    }
    case 'moss': {
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * TAU;
        ctx.fillStyle = i % 2 ? crop.fruit : shade(crop.fruit, 12);
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 5, Math.sin(a) * 3.2 + 2, 2.8, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = crop.blush;
      ctx.beginPath();
      ctx.ellipse(0, 2, 12, 4.4, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    default: {
      for (let i = 0; i < 5; i += 1) {
        const a = -1.4 + i * 0.55;
        ctx.fillStyle = i % 2 ? crop.fruit : shade(crop.fruit, -12);
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 6, Math.sin(a) * 4, 3.6, 5.4, a, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

/** One plant, at whatever stage it has reached. Sway is a slow breath from the wind. */
export function drawCrop(ctx, crop, stage, x, y, scale, time) {
  const sway = Math.sin(time * 0.0016 + x * 0.05) * 1.8;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 1.5, stage === 0 ? 8 : 12, stage === 0 ? 3 : 4.6, 0.22);
  if (stage === 0) drawMound(ctx, crop);
  else if (stage === 1) drawSprout(ctx, crop, sway);
  else if (stage === 2) drawYoung(ctx, crop, sway);
  else if (stage === 3) drawBudding(ctx, crop, sway);
  else drawRipe(ctx, crop, sway, time);
  ctx.restore();
}

/** The watering can: body, spout, rose and handle, tilted where it is held. */
export function drawWateringCan(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 16, 15, 4.4, 0.26);
  const grad = ctx.createLinearGradient(-12, -12, 10, 12);
  grad.addColorStop(0, '#a8c0b0');
  grad.addColorStop(0.45, '#6f8f7a');
  grad.addColorStop(1, '#3f5a4b');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(-13, -11, 24, 22, 6);
  ctx.fill();
  ctx.strokeStyle = '#2c4238';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 244, 236, 0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(10, -3);
  ctx.stroke();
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
  ctx.fillStyle = '#93ab9c';
  ctx.beginPath();
  ctx.ellipse(27, -11.6, 4.4, 3, 0.42, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#2f4739';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-2, -11, 9.4, Math.PI * 1.06, Math.PI * 1.94);
  ctx.stroke();
  ctx.restore();
}

/** The tool glyphs the belt shows: hoe, can, seed pouch, sickle, crate. */
export function drawToolGlyph(ctx, tool, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2 + 2);
  const s = Math.min(w, h) / 46;
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  if (tool === 'hoe') {
    ctx.strokeStyle = '#8a6236';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-8, 14);
    ctx.lineTo(8, -12);
    ctx.stroke();
    ctx.fillStyle = '#9aa2a8';
    ctx.beginPath();
    ctx.moveTo(4, -14);
    ctx.lineTo(16, -16);
    ctx.lineTo(14, -8);
    ctx.lineTo(5, -8);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'can') {
    ctx.fillStyle = '#6f8f7a';
    ctx.beginPath();
    ctx.roundRect(-10, -6, 18, 15, 4);
    ctx.fill();
    ctx.strokeStyle = '#6f8f7a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, -3);
    ctx.lineTo(15, -10);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-3, -6, 6, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  } else if (tool === 'seed') {
    ctx.fillStyle = '#c8a76a';
    ctx.beginPath();
    ctx.moveTo(-10, -2);
    ctx.quadraticCurveTo(-6, 12, 0, 12);
    ctx.quadraticCurveTo(6, 12, 10, -2);
    ctx.quadraticCurveTo(0, -8, -10, -2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -3);
    ctx.quadraticCurveTo(0, -9, 8, -3);
    ctx.stroke();
    ctx.fillStyle = '#6d5a34';
    ctx.beginPath();
    ctx.arc(-3, 3, 1.6, 0, TAU);
    ctx.arc(2, 6, 1.5, 0, TAU);
    ctx.fill();
  } else if (tool === 'sickle') {
    ctx.strokeStyle = '#8a6236';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.lineTo(2, -6);
    ctx.stroke();
    ctx.strokeStyle = '#c8ccd0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, -6, 10, Math.PI * 0.15, Math.PI * 1.05);
    ctx.stroke();
  } else if (tool === 'rod') {
    ctx.strokeStyle = '#8a6236';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.lineTo(7, -14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 240, 236, 0.9)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(7, -14);
    ctx.lineTo(15, 2);
    ctx.stroke();
    ctx.fillStyle = '#c8465a';
    ctx.beginPath();
    ctx.arc(15, 4, 2.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c8ccd0';
    ctx.beginPath();
    ctx.arc(1, 4, 2.2, 0, TAU);
    ctx.fill();
  } else if (tool === 'fert') {
    ctx.fillStyle = '#cbb98a';
    ctx.beginPath();
    ctx.roundRect(-9, -6, 18, 18, 3);
    ctx.fill();
    ctx.strokeStyle = '#9a8a5e';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#6f8f4a';
    ctx.beginPath();
    ctx.ellipse(0, -8, 6, 3.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#4a6b32';
    ctx.beginPath();
    ctx.arc(-2, 3, 1.5, 0, TAU);
    ctx.arc(3, 7, 1.2, 0, TAU);
    ctx.fill();
  } else {
    ctx.fillStyle = '#a97d45';
    ctx.beginPath();
    ctx.roundRect(-11, -4, 22, 14, 2);
    ctx.fill();
    ctx.strokeStyle = '#7d5c31';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-11, 1);
    ctx.lineTo(11, 1);
    ctx.stroke();
    ctx.fillStyle = '#e0663c';
    ctx.beginPath();
    ctx.arc(-4, -3, 3.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f2be3c';
    ctx.beginPath();
    ctx.arc(4, -4, 2.8, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The well: a stone ring, two posts and a little shingled roof. */
export function drawWell(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 4, 34, 10, 0.24);
  ctx.fillStyle = '#8f8578';
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 14, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6d6459';
  ctx.beginPath();
  ctx.ellipse(0, -3, 30, 13, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2f4a4e';
  ctx.beginPath();
  ctx.ellipse(0, -4, 21, 8.6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#9a8f80';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 11 - 3);
    ctx.lineTo(Math.cos(a) * 29, Math.sin(a) * 13 - 3);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.lineTo(-20, -40);
  ctx.moveTo(20, -8);
  ctx.lineTo(20, -40);
  ctx.stroke();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.moveTo(-28, -38);
  ctx.lineTo(0, -52);
  ctx.lineTo(28, -38);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5f3d22';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -34);
  ctx.lineTo(20, -34);
  ctx.stroke();
  ctx.fillStyle = '#a8c0b0';
  ctx.beginPath();
  ctx.roundRect(-6, -36, 12, 10, 2);
  ctx.fill();
  ctx.restore();
}

/** The stall: striped awning, a plank counter and today's produce in bowls. */
export function drawStall(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 2, 62, 16, 0.24);
  ctx.strokeStyle = '#7a5330';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(-52, -74);
  ctx.moveTo(52, 0);
  ctx.lineTo(52, -74);
  ctx.stroke();
  ctx.fillStyle = '#a97d45';
  ctx.beginPath();
  ctx.roundRect(-58, -30, 116, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#7d5c31';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 ? '#f4ead6' : '#c4553a';
    ctx.beginPath();
    ctx.moveTo(-62 + i * 16, -104);
    ctx.lineTo(-46 + i * 16, -104);
    ctx.lineTo(-50 + i * 16, -74);
    ctx.lineTo(-66 + i * 16, -74);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#7a5330';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-66, -74);
  ctx.lineTo(66, -74);
  ctx.stroke();
  const bowls = [
    { dx: -34, color: '#a8d76c' },
    { dx: -8, color: '#f2be3c' },
    { dx: 20, color: '#d1793f' },
  ];
  for (const bowl of bowls) {
    ctx.fillStyle = '#cbb389';
    ctx.beginPath();
    ctx.ellipse(bowl.dx, -32, 13, 5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = bowl.color;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.arc(bowl.dx - 6 + i * 4, -34 - (i % 2) * 2, 3.4, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#f4ead6';
  ctx.fillRect(-20, -66, 40, 16);
  ctx.strokeStyle = '#c4553a';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-20, -66, 40, 16);
  ctx.fillStyle = '#8a5a34';
  ctx.font = '600 9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('STALL', 0, -54);
  ctx.restore();
}

/** The cottage: stone footing, plaster walls, a red roof and one lit window. */
export function drawCottage(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 6, 72, 18, 0.24);
  ctx.fillStyle = '#efe2c4';
  ctx.beginPath();
  ctx.roundRect(-62, -78, 124, 78, 6);
  ctx.fill();
  ctx.strokeStyle = '#c9b28a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c2a377';
  ctx.beginPath();
  ctx.moveTo(-70, -78);
  ctx.lineTo(0, -126);
  ctx.lineTo(70, -78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8f7048';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(143, 112, 72, 0.5)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-58 + i * 20, -84);
    ctx.lineTo(-16 + i * 8, -120);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a5330';
  ctx.beginPath();
  ctx.roundRect(-14, -44, 28, 44, 3);
  ctx.fill();
  ctx.fillStyle = '#5f3d22';
  ctx.beginPath();
  ctx.arc(7, -22, 2, 0, TAU);
  ctx.fill();
  const glow = ctx.createRadialGradient(-34, -52, 2, -34, -52, 20);
  glow.addColorStop(0, 'rgba(255, 226, 150, 0.95)');
  glow.addColorStop(1, 'rgba(255, 226, 150, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-34, -52, 20, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f7dfa0';
  ctx.beginPath();
  ctx.roundRect(-44, -62, 20, 20, 2);
  ctx.fill();
  ctx.strokeStyle = '#8f7048';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-34, -62);
  ctx.lineTo(-34, -42);
  ctx.stroke();
  ctx.fillStyle = '#f7dfa0';
  ctx.beginPath();
  ctx.roundRect(20, -62, 18, 18, 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b9a184';
  ctx.beginPath();
  ctx.roundRect(30, -132, 14, 26, 2);
  ctx.fill();
  ctx.restore();
}

/** A tree: a trunk, three shaded canopies and a few highlights that move in the wind. */
export function drawTree(ctx, x, y, scale, tint, time) {
  const sway = Math.sin(time * 0.0011 + x * 0.02) * 1.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  shadow(ctx, 0, 2, 30, 9, 0.22);
  ctx.fillStyle = '#7a5330';
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(-3, -34);
  ctx.lineTo(3, -34);
  ctx.lineTo(5, 0);
  ctx.closePath();
  ctx.fill();
  const canopy = (cx, cy, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx + sway, cy, r, 0, TAU);
    ctx.fill();
  };
  canopy(-16, -44, 20, shade(tint, -14));
  canopy(18, -42, 19, shade(tint, -8));
  canopy(0, -60, 24, tint);
  canopy(-6, -70, 14, shade(tint, 12));
  ctx.restore();
}

/** A tuft of grass, for the empty stretches between the beds. */
export function drawTuft(ctx, x, y, size, tint) {
  ctx.save();
  ctx.strokeStyle = tint;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * size * 0.28, y);
    ctx.quadraticCurveTo(x + i * size * 0.5, y - size * 0.6, x + i * size * 0.8, y - size);
    ctx.stroke();
  }
  ctx.restore();
}

/** A flat stepping stone on the path. */
export function drawStone(ctx, x, y, r, tint) {
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.66, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.25, y - r * 0.22, r * 0.42, r * 0.24, 0.2, 0, TAU);
  ctx.fill();
}

/** A picket fence, used to close the meadow off behind the stall. */
export function drawFence(ctx, x1, x2, y, tint) {
  const posts = Math.max(2, Math.round((x2 - x1) / 34));
  ctx.save();
  ctx.strokeStyle = 'rgba(60, 38, 20, 0.2)';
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

/** A wildflower: stem, one leaf, three petals and a pale centre. */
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

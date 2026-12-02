// Sunpatch Garden — every pixel: the sky, the beds, each crop at each growth
// stage, the HUD, the season calendar, the toolbar, the title and end screens.
// All art is drawn in canvas; there are no images.

import { CROP_ORDER, CROPS, FIELD, GRID, PALETTE, SEASONS, SEASON_GOAL } from './config.js';
import { TOOL_HARVEST, TOOL_SEED, TOOL_WATER, WEATHER, plotCentre } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const PANEL_X = 820;
const PANEL_W = 404;
const TOOLBAR_Y = 604;
const SLOT_W = 112;
const SLOT_H = 84;
const SLOT_GAP = 10;
const SLOT_X0 = GRID.x;
const END_DAY_RECT = { x: PANEL_X, y: TOOLBAR_Y, w: PANEL_W, h: SLOT_H };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One crop, drawn from the soil line upward. stage 0 seed … 4 mature. */
function drawPlant(ctx, cropId, stage, cx, soilY, scale, t) {
  const crop = CROPS[cropId];
  const s = scale;
  const sway = Math.sin(t * 1.4 + cx * 0.05) * 1.5;
  if (stage === 0) {
    // Seeds: two little dots resting on the soil.
    ctx.fillStyle = '#6b4a26';
    ellipse(ctx, cx - 6 * s, soilY - 3 * s, 3.5 * s, 2.5 * s);
    ellipse(ctx, cx + 6 * s, soilY - 3 * s, 3.5 * s, 2.5 * s);
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves.
    leaf(ctx, cx - 4 * s, soilY - 2 * s, 14 * s, -0.5, crop.leaf);
    leaf(ctx, cx + 4 * s, soilY - 2 * s, 14 * s, 0.5, crop.leaf);
    return;
  }
  if (stage === 2 || stage === 3) {
    // Leaves, then leaves with buds.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(cx, soilY);
    ctx.lineTo(cx + sway, soilY - 26 * s);
    ctx.stroke();
    leaf(ctx, cx - 6 * s, soilY - 12 * s, 20 * s, -0.7, crop.leaf);
    leaf(ctx, cx + 7 * s, soilY - 16 * s, 22 * s, 0.6, crop.leaf);
    leaf(ctx, cx + sway, soilY - 26 * s, 20 * s, -0.15, crop.leaf);
    if (stage === 3) {
      ctx.fillStyle = crop.crop;
      ellipse(ctx, cx - 8 * s, soilY - 30 * s, 5 * s, 5 * s);
      ellipse(ctx, cx + 9 * s, soilY - 32 * s, 5 * s, 5 * s);
      ellipse(ctx, cx + sway, soilY - 38 * s, 5.5 * s, 5.5 * s);
      ctx.fillStyle = crop.accent;
      ellipse(ctx, cx - 8 * s, soilY - 30 * s, 2 * s, 2 * s);
      ellipse(ctx, cx + 9 * s, soilY - 32 * s, 2 * s, 2 * s);
    }
    return;
  }
  // Mature: the crop itself, recognisable at a glance.
  if (cropId === 'radish') {
    ctx.fillStyle = crop.crop;
    ellipse(ctx, cx, soilY - 10 * s, 15 * s, 13 * s);
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, cx, soilY - 2 * s, 12 * s, 6 * s);
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(cx, soilY - 20 * s);
    ctx.lineTo(cx - 6 * s + sway, soilY - 38 * s);
    ctx.moveTo(cx, soilY - 20 * s);
    ctx.lineTo(cx + sway, soilY - 42 * s);
    ctx.moveTo(cx, soilY - 20 * s);
    ctx.lineTo(cx + 7 * s + sway, soilY - 36 * s);
    ctx.stroke();
    leaf(ctx, cx - 6 * s + sway, soilY - 34 * s, 14 * s, -0.5, '#3f9e4d');
    leaf(ctx, cx + sway, soilY - 38 * s, 15 * s, 0, '#3f9e4d');
    leaf(ctx, cx + 7 * s + sway, soilY - 32 * s, 14 * s, 0.5, '#3f9e4d');
  } else if (cropId === 'moonbean') {
    // A climbing vine on a little cane, yellow pods hanging.
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 10 * s, soilY);
    ctx.lineTo(cx + 10 * s, soilY - 52 * s);
    ctx.stroke();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, soilY);
    ctx.bezierCurveTo(cx - 12 * s, soilY - 20 * s, cx + 18 * s, soilY - 30 * s, cx + 8 * s + sway, soilY - 52 * s);
    ctx.stroke();
    leaf(ctx, cx - 8 * s, soilY - 18 * s, 18 * s, -0.8, crop.leaf);
    leaf(ctx, cx + 12 * s, soilY - 30 * s, 18 * s, 0.7, crop.leaf);
    leaf(ctx, cx + 8 * s + sway, soilY - 48 * s, 16 * s, -0.3, crop.leaf);
    ctx.fillStyle = crop.crop;
    ellipse(ctx, cx - 2 * s, soilY - 22 * s, 4 * s, 9 * s);
    ellipse(ctx, cx + 14 * s, soilY - 36 * s, 4 * s, 9 * s);
    ellipse(ctx, cx + 4 * s + sway, soilY - 48 * s, 4 * s, 9 * s);
  } else if (cropId === 'pumpkin') {
    // One big golden pumpkin, ridged, on a sprawling vine.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx - 24 * s, soilY - 4 * s);
    ctx.quadraticCurveTo(cx - 34 * s, soilY - 22 * s, cx - 14 * s, soilY - 26 * s);
    ctx.moveTo(cx + 24 * s, soilY - 4 * s);
    ctx.quadraticCurveTo(cx + 36 * s, soilY - 20 * s, cx + 16 * s, soilY - 26 * s);
    ctx.stroke();
    leaf(ctx, cx - 26 * s, soilY - 22 * s, 16 * s, -0.6, crop.leaf);
    leaf(ctx, cx + 28 * s, soilY - 20 * s, 16 * s, 0.6, crop.leaf);
    ctx.fillStyle = crop.crop;
    ellipse(ctx, cx, soilY - 16 * s, 30 * s, 22 * s);
    ctx.strokeStyle = '#c96a10';
    ctx.lineWidth = 2 * s;
    for (const off of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.ellipse(cx + off * s, soilY - 16 * s, 6 * s, 20 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#6b8e23';
    ctx.fillRect(cx - 2.5 * s, soilY - 42 * s, 5 * s, 8 * s);
  } else if (cropId === 'frostberry') {
    // A low bush, heavy with pale blue berries.
    ctx.fillStyle = crop.leaf;
    ellipse(ctx, cx - 14 * s, soilY - 14 * s, 16 * s, 13 * s);
    ellipse(ctx, cx + 14 * s, soilY - 14 * s, 16 * s, 13 * s);
    ellipse(ctx, cx, soilY - 24 * s, 18 * s, 15 * s);
    ctx.fillStyle = crop.crop;
    for (const [bx, by] of [[-16, -12], [-4, -26], [8, -14], [18, -24], [-10, -30], [2, -8]]) {
      ellipse(ctx, cx + bx * s, soilY + by * s, 5.5 * s, 5.5 * s);
    }
    ctx.fillStyle = crop.accent;
    for (const [bx, by] of [[-16, -14], [8, -16], [2, -10]]) {
      ellipse(ctx, cx + bx * s, soilY + by * s, 2 * s, 2 * s);
    }
  }
}

/** The watering can, drawn at the cursor when the can is the selected tool. */
function drawWateringCan(ctx, x, y, t) {
  const bob = Math.sin(t * 2) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#5b8dbf';
  ctx.strokeStyle = '#3a6a94';
  ctx.lineWidth = 2.5;
  roundRect(ctx, -22, -16, 44, 30, 8);
  ctx.fill();
  ctx.stroke();
  // Spout with drops.
  ctx.beginPath();
  ctx.moveTo(18, -8);
  ctx.lineTo(38, 2);
  ctx.lineTo(38, 8);
  ctx.lineTo(16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4aa3d8';
  for (let i = 0; i < 3; i += 1) {
    const dy = ((t * 60 + i * 14) % 42);
    ellipse(ctx, 40 + i * 4, 12 + dy, 2.5, 3.5);
  }
  // Handle.
  ctx.beginPath();
  ctx.arc(-22, -1, 12, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#3a6a94';
  ellipse(ctx, -22, -16, 4, 3);
  ctx.restore();
}

function drawSeedPacket(ctx, x, y, cropId, t) {
  const bob = Math.sin(t * 2) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#fdf3d8';
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 2;
  roundRect(ctx, -14, -18, 28, 36, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CROPS[cropId].crop;
  ellipse(ctx, 0, -6, 8, 8);
  ctx.strokeStyle = CROPS[cropId].leaf;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(0, -20);
  ctx.stroke();
  ctx.fillStyle = '#3a2f1d';
  ctx.font = 'bold 9px ' + "'system-ui', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('SEED', 0, 13);
  ctx.restore();
}

function drawSickle(ctx, x, y, t) {
  const bob = Math.sin(t * 2) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.strokeStyle = '#c0c8d0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(6, -6, 16, Math.PI * 0.9, Math.PI * 1.9);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.lineTo(14, 16);
  ctx.stroke();
  ctx.restore();
}

/** Toolbar hit-testing for main.js: returns a tool, a buy request, End Day, or null. */
export function toolbarHit(x, y) {
  if (y >= TOOLBAR_Y && y < TOOLBAR_Y + SLOT_H) {
    for (let i = 0; i < 6; i += 1) {
      const sx = SLOT_X0 + i * (SLOT_W + SLOT_GAP);
      if (x >= sx && x < sx + SLOT_W) {
        if (i < 4) {
          // The little "+Nc" chip at the slot's top-right buys a seed.
          if (x >= sx + SLOT_W - 34 && y < TOOLBAR_Y + 22) return { kind: 'buy', crop: CROP_ORDER[i] };
          return { kind: 'tool', tool: { kind: TOOL_SEED, crop: CROP_ORDER[i] } };
        }
        if (i === 4) return { kind: 'tool', tool: { kind: TOOL_WATER } };
        return { kind: 'tool', tool: { kind: TOOL_HARVEST } };
      }
    }
    if (x >= END_DAY_RECT.x && x < END_DAY_RECT.x + END_DAY_RECT.w) return { kind: 'endDay' };
  }
  return null;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function seasonIndexOf(day) { return Math.min(SEASONS.length - 1, Math.floor((day - 1) / 5)); }
  function seasonDayOf(day) { return ((day - 1) % 5) + 1; }
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function drawBackground(state, t) {
    const season = SEASONS[state ? seasonIndexOf(state.day) : 0];
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, season.sky);
    grad.addColorStop(0.75, '#e8f3d8');
    grad.addColorStop(1, '#d8e8b8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun.
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, 1150, 60, 30, 30);
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ellipse(ctx, 1150, 60, 44, 44);
    // Grass panel behind the beds.
    ctx.fillStyle = season.ground;
    roundRect(ctx, 40, 92, 772, 468, 18);
    ctx.fill();
    // A little fence along the top of the garden.
    ctx.strokeStyle = '#8a6a3b';
    ctx.lineWidth = 4;
    for (let x = 60; x <= 790; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 92);
      ctx.lineTo(x, 104);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(48, 98);
    ctx.lineTo(804, 98);
    ctx.stroke();
  }

  function drawPlot(plot, row, col, state, t) {
    const x = GRID.x + col * (GRID.plotW + GRID.gapX);
    const y = GRID.y + row * (GRID.plotH + GRID.gapY);
    const wet = plot.moisture > 0;
    ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soilDry;
    roundRect(ctx, x, y, GRID.plotW, GRID.plotH, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.soilEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = wet ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i += 1) {
      const fy = y + (GRID.plotH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x + 8, fy);
      ctx.lineTo(x + GRID.plotW - 8, fy);
      ctx.stroke();
    }
    if (plot.crop) {
      const stage = stageOfPlot(plot);
      drawPlant(ctx, plot.crop, stage, x + GRID.plotW / 2, y + GRID.plotH - 12, 1, t);
      if (stage === 4) {
        // Ripe glow: a soft gold ring so mature crops read at a glance.
        ctx.strokeStyle = 'rgba(242, 201, 76, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x + GRID.plotW / 2, y + GRID.plotH - 14, 34, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Moisture drops along the plot's bottom edge.
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = i < plot.moisture ? '#4aa3d8' : 'rgba(255,255,255,0.35)';
      ellipse(ctx, x + 14 + i * 14, y + GRID.plotH - 6, 4, 5);
    }
    // Sparkle after planting / watering / harvesting.
    if (plot.sparkle > 0) {
      ctx.fillStyle = `rgba(255, 240, 150, ${Math.min(1, plot.sparkle * 1.6)})`;
      for (let i = 0; i < 4; i += 1) {
        const sx = x + 20 + ((i * 29) % (GRID.plotW - 40));
        const sy = y + 16 + ((i * 23) % (GRID.plotH - 32));
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Cursor highlight.
    if (state.cursor.row === row && state.cursor.col === col) {
      ctx.strokeStyle = '#f2c94c';
      ctx.lineWidth = 4;
      roundRect(ctx, x - 3, y - 3, GRID.plotW + 6, GRID.plotH + 6, 12);
      ctx.stroke();
    }
  }

  function stageOfPlot(plot) {
    if (!plot.crop) return -1;
    const crop = CROPS[plot.crop];
    const f = Math.min(1, plot.progress / crop.growDays);
    if (f >= 1) return 4;
    if (f >= 0.75) return 3;
    if (f >= 0.45) return 2;
    if (f >= 0.15) return 1;
    return 0;
  }

  function drawTopBar(state) {
    ctx.fillStyle = 'rgba(255, 248, 231, 0.92)';
    roundRect(ctx, 16, 8, FIELD.width - 32, 48, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 24px ' + "'system-ui', sans-serif";
    ctx.fillText('☀ Sunpatch Garden', 32, 33);
    ctx.font = 'bold 20px ' + "'system-ui', sans-serif";
    ctx.fillStyle = '#b8860b';
    ctx.fillText(`🪙 ${state.coins} coins`, 330, 33);
    ctx.fillStyle = PALETTE.text;
    const season = SEASONS[seasonIndexOf(state.day)];
    ctx.fillText(`Day ${state.day} / ${20}  ·  ${season.name} ${seasonDayOf(state.day)}/5`, 560, 33);
    ctx.fillText(`${WEATHER[state.weather].icon} ${WEATHER[state.weather].name}`, 900, 33);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '15px ' + "'system-ui', sans-serif";
    ctx.textAlign = 'right';
    ctx.fillText('P pause · M mute', FIELD.width - 32, 33);
  }

  function drawCalendar(state) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, PANEL_X, 72, PANEL_W, 148, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 16px ' + "'system-ui', sans-serif";
    ctx.fillText('Season calendar', PANEL_X + 14, 92);
    ctx.font = '13px ' + "'system-ui', sans-serif";
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('20 days · 4 seasons · 5 days each', PANEL_X + 150, 92);
    for (let s = 0; s < 4; s += 1) {
      const y = 112 + s * 26;
      ctx.fillStyle = s === seasonIndexOf(state.day) ? PALETTE.text : PALETTE.muted;
      ctx.font = (s === seasonIndexOf(state.day) ? 'bold ' : '') + '13px ' + "'system-ui', sans-serif";
      ctx.fillText(SEASONS[s].name, PANEL_X + 14, y);
      for (let d = 1; d <= 5; d += 1) {
        const dayNo = s * 5 + d;
        const cx = PANEL_X + 84 + (d - 1) * 62;
        const current = dayNo === state.day;
        const past = dayNo < state.day;
        ctx.fillStyle = current ? '#e07840' : past ? '#d9c49a' : '#ffffff';
        roundRect(ctx, cx, y - 10, 54, 20, 6);
        ctx.fill();
        ctx.strokeStyle = current ? '#b85a28' : PALETTE.panelEdge;
        ctx.lineWidth = current ? 2.5 : 1;
        ctx.stroke();
        ctx.fillStyle = current ? '#ffffff' : PALETTE.text;
        ctx.font = (current ? 'bold ' : '') + '12px ' + "'system-ui', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillText(`Day ${dayNo}`, cx + 27, y);
        ctx.textAlign = 'left';
      }
    }
  }

  function drawInventory(state) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, PANEL_X, 232, PANEL_W, 236, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 16px ' + "'system-ui', sans-serif";
    ctx.fillText('🌱 Seed pouch', PANEL_X + 14, 254);
    let y = 280;
    for (const id of CROP_ORDER) {
      const crop = CROPS[id];
      ctx.fillStyle = crop.crop;
      ellipse(ctx, PANEL_X + 26, y, 8, 8);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '14px ' + "'system-ui', sans-serif";
      ctx.fillText(`${crop.name} — ${crop.growDays}d · sells ${crop.price}c`, PANEL_X + 42, y);
      ctx.textAlign = 'right';
      ctx.font = 'bold 15px ' + "'system-ui', sans-serif";
      ctx.fillText(`× ${state.seeds[id]}`, PANEL_X + PANEL_W - 16, y);
      ctx.textAlign = 'left';
      y += 22;
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 16px ' + "'system-ui', sans-serif";
    ctx.fillText('🧺 Harvest basket', PANEL_X + 14, y + 8);
    y += 34;
    for (const id of CROP_ORDER) {
      const crop = CROPS[id];
      ctx.fillStyle = crop.crop;
      ellipse(ctx, PANEL_X + 26, y, 8, 8);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '14px ' + "'system-ui', sans-serif";
      ctx.fillText(`${crop.name} — ${crop.price}c each`, PANEL_X + 42, y);
      ctx.textAlign = 'right';
      ctx.font = 'bold 15px ' + "'system-ui', sans-serif";
      ctx.fillText(`× ${state.harvest[id]}`, PANEL_X + PANEL_W - 16, y);
      ctx.textAlign = 'left';
      y += 22;
    }
  }

  function drawGoal(state) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, PANEL_X, 480, PANEL_W, 112, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const season = SEASONS[seasonIndexOf(state.day)];
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 16px ' + "'system-ui', sans-serif";
    ctx.fillText(`${season.name} goal: earn ${SEASON_GOAL} coins`, PANEL_X + 14, 502);
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, PANEL_X + 14, 520, PANEL_W - 28, 18, 9);
    ctx.fill();
    const frac = Math.min(1, state.coinsEarned / SEASON_GOAL);
    ctx.fillStyle = state.goalMet ? '#4caf50' : '#e07840';
    if (frac > 0) {
      roundRect(ctx, PANEL_X + 14, 520, (PANEL_W - 28) * frac, 18, 9);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = '13px ' + "'system-ui', sans-serif";
    ctx.fillText(`${state.coinsEarned} / ${SEASON_GOAL} coins this season${state.goalMet ? ' ✓ met!' : ''}`, PANEL_X + 14, 556);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px ' + "'system-ui', sans-serif";
    ctx.fillText(`Bonus now: ${season.bonusText}`, PANEL_X + 14, 578);
  }

  function drawToolbar(state) {
    for (let i = 0; i < 6; i += 1) {
      const x = SLOT_X0 + i * (SLOT_W + SLOT_GAP);
      const y = TOOLBAR_Y;
      let selected = false;
      if (i < 4) selected = state.selectedTool.kind === TOOL_SEED && state.selectedTool.crop === CROP_ORDER[i];
      else if (i === 4) selected = state.selectedTool.kind === TOOL_WATER;
      else selected = state.selectedTool.kind === TOOL_HARVEST;
      ctx.fillStyle = selected ? '#ffe9a8' : PALETTE.toolbar;
      roundRect(ctx, x, y, SLOT_W, SLOT_H, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#e07840' : PALETTE.panelEdge;
      ctx.lineWidth = selected ? 3 : 2;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (i < 4) {
        const crop = CROPS[CROP_ORDER[i]];
        ctx.fillStyle = crop.crop;
        ellipse(ctx, x + SLOT_W / 2, y + 22, 11, 11);
        ctx.fillStyle = crop.leaf;
        ellipse(ctx, x + SLOT_W / 2 - 6, y + 12, 5, 4);
        ellipse(ctx, x + SLOT_W / 2 + 6, y + 12, 5, 4);
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'bold 13px ' + "'system-ui', sans-serif";
        ctx.fillText(crop.short, x + SLOT_W / 2, y + 46);
        ctx.fillStyle = PALETTE.muted;
        ctx.font = '12px ' + "'system-ui', sans-serif";
        ctx.fillText(`× ${state.seeds[crop.id]} · ${i + 1}`, x + SLOT_W / 2, y + 66);
        // Buy chip.
        ctx.fillStyle = '#e07840';
        roundRect(ctx, x + SLOT_W - 36, y + 4, 32, 18, 6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px ' + "'system-ui', sans-serif";
        ctx.fillText(`+${crop.cost}c`, x + SLOT_W - 20, y + 13);
      } else if (i === 4) {
        drawWateringCan(ctx, x + SLOT_W / 2 - 6, y + 26, 0);
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'bold 13px ' + "'system-ui', sans-serif";
        ctx.fillText('Watering can', x + SLOT_W / 2, y + 56);
        ctx.fillStyle = PALETTE.muted;
        ctx.font = '12px ' + "'system-ui', sans-serif";
        ctx.fillText('key 5', x + SLOT_W / 2, y + 72);
      } else {
        drawSickle(ctx, x + SLOT_W / 2, y + 24, 0);
        ctx.fillStyle = PALETTE.text;
        ctx.font = 'bold 13px ' + "'system-ui', sans-serif";
        ctx.fillText('Harvest hand', x + SLOT_W / 2, y + 56);
        ctx.fillStyle = PALETTE.muted;
        ctx.font = '12px ' + "'system-ui', sans-serif";
        ctx.fillText('key 6', x + SLOT_W / 2, y + 72);
      }
    }
    // End Day button.
    ctx.fillStyle = '#4caf50';
    roundRect(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px ' + "'system-ui', sans-serif";
    ctx.fillText('🌙 End Day  (N)', END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + 34);
    ctx.font = '14px ' + "'system-ui', sans-serif";
    ctx.fillText(`Tomorrow: ${WEATHER[state.weatherTomorrow].icon} ${WEATHER[state.weatherTomorrow].name}`, END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + 62);
  }

  function drawMessage(state) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.text;
    ctx.font = '15px ' + "'system-ui', sans-serif";
    ctx.fillText(state.message || '', GRID.x, 578);
  }

  function drawPopups(state) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const p of state.popups) {
      const f = 1 - p.age / p.life;
      ctx.globalAlpha = Math.min(1, f * 2);
      ctx.font = 'bold 18px ' + "'system-ui', sans-serif";
      ctx.fillStyle = p.colour;
      // Keep the text inside the garden: a top-row harvest rises off the beds
      // and would otherwise drift up over the fence and header.
      ctx.fillText(p.text, p.x, Math.max(p.y - p.age * 28, GRID.y + 12));
    }
    ctx.globalAlpha = 1;
  }

  function drawCursorTool(state, mouse, t) {
    const tool = state.selectedTool;
    let x;
    let y;
    if (mouse.inside && mouse.y < 600) {
      x = mouse.x;
      y = mouse.y;
    } else {
      const c = plotCentre(state.cursor.row, state.cursor.col);
      x = c.x;
      y = c.y - 10;
    }
    if (tool.kind === TOOL_WATER) drawWateringCan(ctx, x, y, t);
    else if (tool.kind === TOOL_SEED) drawSeedPacket(ctx, x, y, tool.crop, t);
    else drawSickle(ctx, x, y, t);
  }

  function drawHelp() {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '13px ' + "'system-ui', sans-serif";
    ctx.fillText('Arrows/WASD move · Space use tool · 1–4 seeds · 5 can · 6 harvest · Shift+1–4 buy seed · N end day', 56, 706);
  }

  function drawTitle(state, t) {
    drawBackground(state, t);
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 6; col += 1) drawPlot(state.plots[row][col], row, col, state, t);
    }
    ctx.fillStyle = 'rgba(40, 32, 16, 0.30)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(255, 248, 231, 0.97)';
    roundRect(ctx, 290, 150, 700, 400, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2e7d32';
    ctx.font = 'bold 58px ' + "'system-ui', sans-serif";
    ctx.fillText('☀ Sunpatch Garden', 640, 220);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px ' + "'system-ui', sans-serif";
    ctx.fillText('Plant seeds. Water them. Harvest the ripe ones.', 640, 280);
    ctx.fillText('Earn the season goal in all four seasons — 20 days in all.', 640, 312);
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 22px ' + "'system-ui', sans-serif";
    ctx.fillText('Click or press Enter to start', 640, 380);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '16px ' + "'system-ui', sans-serif";
    ctx.fillText('Arrows / WASD move · Space use tool · 1–6 choose tool', 640, 440);
    ctx.fillText('Shift+1–4 buy seeds · N end day · P pause · M mute', 640, 468);
    ctx.fillText('Rainy days water everything for free. Each season rewards one crop.', 640, 500);
  }

  function drawOver(state, best) {
    drawBackground(state, 0);
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 6; col += 1) drawPlot(state.plots[row][col], row, col, state, 0);
    }
    ctx.fillStyle = 'rgba(40, 32, 16, 0.30)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(255, 248, 231, 0.97)';
    roundRect(ctx, 340, 130, 600, 440, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2e7d32';
    ctx.font = 'bold 44px ' + "'system-ui', sans-serif";
    ctx.fillText('🌻 Season Summary', 640, 190);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '20px ' + "'system-ui', sans-serif";
    const lines = [
      `20 days · ${state.harvests} harvests · ${state.planted} seeds planted`,
      `Coins earned: ${state.coinsTotal}  ·  Coins on hand: ${state.coins}`,
      `Season goals met: ${state.seasonGoalsMet} of 4`,
      `Score: ${state.coinsTotal + state.harvests * 5}   ·   Best: ${Math.max(best, state.coinsTotal + state.harvests * 5)}`,
    ];
    lines.forEach((line, i) => ctx.fillText(line, 640, 260 + i * 40));
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 22px ' + "'system-ui', sans-serif";
    ctx.fillText('Press R to plant a new garden', 640, 470);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(40, 32, 16, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, 440, 280, 400, 140, 16);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 32px ' + "'system-ui', sans-serif";
    ctx.fillText('Paused', 640, 330);
    ctx.font = '18px ' + "'system-ui', sans-serif";
    ctx.fillText('Press P to keep gardening', 640, 375);
  }

  function draw(state, screen, best, mouse, t) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (screen === SCREEN_TITLE) {
      drawTitle(state, t);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawOver(state, best);
      return;
    }
    drawBackground(state, t);
    drawTopBar(state);
    drawCalendar(state);
    drawInventory(state);
    drawGoal(state);
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 6; col += 1) drawPlot(state.plots[row][col], row, col, state, t);
    }
    drawMessage(state);
    drawToolbar(state);
    drawHelp();
    drawPopups(state);
    if (screen === SCREEN_PLAY) drawCursorTool(state, mouse, t);
    if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw };
}

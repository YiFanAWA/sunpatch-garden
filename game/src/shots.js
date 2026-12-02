// The screenshot scenes behind ?shot=start|play|harvest|season. Each one plays the
// real rules forward from a fresh world, steering the garden with a simple
// autopilot (plant a spread of crops, water everything, harvest what is ripe),
// so every frame is what a real game looks like and the same seed always gives
// the same frame. Every scene shows beds with crops at several growth stages,
// the seed + harvest inventory, and the season calendar.

import { CROP_ORDER, CROPS } from './config.js';
import { EVENT_BOUGHT, EVENT_HARVESTED, EVENT_OVER, TOOL_HARVEST, TOOL_SEED, TOOL_WATER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Plant a spread of crops across the beds, one crop per column pair. */
function plantSpread(world) {
  const state = world.state;
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const crop = CROP_ORDER[(row + col) % 4];
      if (state.seeds[crop] <= 0) continue;
      state.cursor = { row, col };
      world.selectTool(TOOL_SEED, crop);
      world.useTool();
    }
  }
}

/** Water every planted plot. */
function waterAll(world) {
  const state = world.state;
  world.selectTool(TOOL_WATER);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      if (!state.plots[row][col].crop) continue;
      state.cursor = { row, col };
      world.useTool();
    }
  }
}

/** Harvest every ripe plot; returns how many were harvested. */
function harvestAll(world) {
  const state = world.state;
  let count = 0;
  world.selectTool(TOOL_HARVEST);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      if (!world.isMature(state.plots[row][col])) continue;
      state.cursor = { row, col };
      if (world.useTool() & EVENT_HARVESTED) count += 1;
    }
  }
  return count;
}

/** Buy seeds until the pouch is full again (coins permitting). */
function restock(world) {
  const state = world.state;
  for (const crop of CROP_ORDER) {
    while (state.seeds[crop] < 3 && state.coins >= CROPS[crop].cost) {
      if (!(world.buySeed(crop) & EVENT_BOUGHT)) break;
    }
  }
}

/** Play `days` full days: water everything, end the day, restock and replant gaps. */
function playDays(world, days) {
  for (let d = 0; d < days; d += 1) {
    waterAll(world);
    if (world.endDay() & EVENT_OVER) break;
    restock(world);
    plantSpread(world);
  }
}

/** A full pouch and a full garden to stage from: staging, not real play. */
function setupLush(world) {
  const state = world.state;
  state.coins = 240;
  restock(world);
  plantSpread(world);
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. Any unknown name is the title scene.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name === 'start') {
    // A lush garden behind the title: plant, water and grow for a few days.
    setupLush(world);
    playDays(world, 3);
    world.selectTool(TOOL_SEED, 'radish');
    state.cursor = { row: 1, col: 2 };
    state.message = 'Plant seeds. Water them. Harvest the ripe ones.';
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Mid-game: crops at several stages, watering can in hand over a plot.
    setupLush(world);
    playDays(world, 2);
    world.selectTool(TOOL_WATER);
    state.cursor = { row: 1, col: 3 };
    state.cursorVisible = true;
    state.message = 'Water the crops, then end the day to watch them grow.';
    return { screen: SCREEN_PLAY, best: 120 };
  }
  if (name === 'harvest') {
    // Several mature crops, a few just harvested: coins popping, basket filling.
    setupLush(world);
    playDays(world, 4);
    waterAll(world);
    harvestAll(world);
    // Replant a couple of gaps so sprouts and mature crops share the frame.
    restock(world);
    plantSpread(world);
    world.selectTool(TOOL_HARVEST);
    state.cursor = { row: 0, col: 1 };
    state.cursorVisible = true;
    state.message = 'Ripe crops glow gold — harvest them for coins!';
    return { screen: SCREEN_PLAY, best: 260 };
  }
  // season: a season summary after twenty days of gardening.
  setupLush(world);
  for (let d = 0; d < 20; d += 1) {
    waterAll(world);
    harvestAll(world);
    restock(world);
    plantSpread(world);
    if (world.endDay() & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: Math.max(0, state.coinsTotal + state.harvests * 5) };
}

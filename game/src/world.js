// Sunpatch Garden — the garden itself: plots, crops, moisture, inventory, coins,
// the day/season calendar and the weather. No drawing here, only rules.

import { CROP_ORDER, CROPS, DAYS_PER_SEASON, GRID, SEASONS, SEASON_GOAL, START, TOTAL_DAYS, WATER } from './config.js';

/** Weather for a day: sunny, cloudy or rainy (rain waters every plot for free). */
export const WEATHER = {
  sunny: { name: 'Sunny', icon: '☀', rain: false },
  cloudy: { name: 'Cloudy', icon: '☁', rain: false },
  rainy: { name: 'Rainy', icon: '☂', rain: true },
};
export const WEATHER_ORDER = ['sunny', 'cloudy', 'rainy'];

export const TOOL_SEED = 'seed';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1 << 0;
export const EVENT_WATERED = 1 << 1;
export const EVENT_HARVESTED = 1 << 2;
export const EVENT_DAY = 1 << 3;
export const EVENT_SEASON = 1 << 4;
export const EVENT_OVER = 1 << 5;
export const EVENT_BOUGHT = 1 << 6;
export const EVENT_DENIED = 1 << 7;

/** A plot's centre in logical pixels, for the renderer and the cursor. */
export function plotCentre(row, col) {
  return {
    x: GRID.x + col * (GRID.plotW + GRID.gapX) + GRID.plotW / 2,
    y: GRID.y + row * (GRID.plotH + GRID.gapY) + GRID.plotH / 2,
  };
}

/** Which plot (if any) a logical point falls on. */
export function plotAt(x, y) {
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      const px = GRID.x + col * (GRID.plotW + GRID.gapX);
      const py = GRID.y + row * (GRID.plotH + GRID.gapY);
      if (x >= px && x < px + GRID.plotW && y >= py && y < py + GRID.plotH) return { row, col };
    }
  }
  return null;
}

function freshPlot() {
  return { crop: null, progress: 0, moisture: 0, sparkle: 0 };
}

export function createWorld(random) {
  const state = {
    day: 1, // 1..20
    coins: START.coins,
    coinsEarned: 0, // this season, for the goal
    coinsTotal: 0, // all game
    harvests: 0,
    planted: 0,
    watered: 0,
    weather: 'sunny',
    weatherTomorrow: 'sunny',
    goalMet: false,
    seasonGoalsMet: 0,
    plots: [],
    seeds: { ...START.seeds },
    harvest: { radish: 0, moonbean: 0, pumpkin: 0, frostberry: 0 },
    selectedTool: { kind: TOOL_SEED, crop: 'radish' },
    cursor: { row: 1, col: 2 },
    cursorVisible: false,
    popups: [], // floating "+12 coins" texts: {x, y, text, colour, age, life}
    message: '',
    messageAge: 0,
    over: false,
    best: 0,
  };
  for (let row = 0; row < GRID.rows; row += 1) {
    const line = [];
    for (let col = 0; col < GRID.cols; col += 1) line.push(freshPlot());
    state.plots.push(line);
  }

  function seasonIndex(day = state.day) {
    return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  }
  function seasonDay(day = state.day) {
    return ((day - 1) % DAYS_PER_SEASON) + 1;
  }
  function season() {
    return SEASONS[seasonIndex()];
  }
  function plotAtCursor() {
    return state.plots[state.cursor.row][state.cursor.col];
  }

  function popup(x, y, text, colour) {
    // Stagger stacked popups so a big harvest stays readable.
    const row = state.popups.length % 3;
    state.popups.push({ x, y: y - row * 16, text, colour, age: 0, life: 1.4 });
    if (state.popups.length > 24) state.popups.shift();
  }

  function say(text) {
    state.message = text;
    state.messageAge = 0;
  }

  function rollWeather() {
    // Rain is rarer than sun; a rainy day is a gift — it waters everything free.
    const r = random.next();
    return r < 0.55 ? 'sunny' : r < 0.8 ? 'cloudy' : 'rainy';
  }

  function reset() {
    state.day = 1;
    state.coins = START.coins;
    state.coinsEarned = 0;
    state.coinsTotal = 0;
    state.harvests = 0;
    state.planted = 0;
    state.watered = 0;
    state.weather = rollWeather();
    state.weatherTomorrow = rollWeather();
    state.goalMet = false;
    state.seasonGoalsMet = 0;
    state.plots = [];
    for (let row = 0; row < GRID.rows; row += 1) {
      const line = [];
      for (let col = 0; col < GRID.cols; col += 1) line.push(freshPlot());
      state.plots.push(line);
    }
    state.seeds = { ...START.seeds };
    state.harvest = { radish: 0, moonbean: 0, pumpkin: 0, frostberry: 0 };
    state.selectedTool = { kind: TOOL_SEED, crop: 'radish' };
    state.cursor = { row: 1, col: 2 };
    state.popups = [];
    state.message = 'Plant seeds, water them, harvest when ripe.';
    state.messageAge = 0;
    state.over = false;
  }

  /** Growth stage of a plot's crop: 0 seed … 4 mature. -1 when empty. */
  function stageOf(plot) {
    if (!plot.crop) return -1;
    const crop = CROPS[plot.crop];
    const f = Math.min(1, plot.progress / crop.growDays);
    if (f >= 1) return 4;
    if (f >= 0.75) return 3;
    if (f >= 0.45) return 2;
    if (f >= 0.15) return 1;
    return 0;
  }

  function isMature(plot) {
    return plot.crop !== null && plot.progress >= CROPS[plot.crop].growDays;
  }

  function selectTool(kind, crop) {
    state.selectedTool = { kind, crop: crop ?? state.selectedTool.crop };
  }

  function buySeed(cropId) {
    const crop = CROPS[cropId];
    if (state.coins < crop.cost) {
      say(`Not enough coins for ${crop.name} seeds (${crop.cost}c).`);
      return EVENT_DENIED;
    }
    state.coins -= crop.cost;
    state.seeds[cropId] += 1;
    say(`Bought 1 ${crop.name} seed for ${crop.cost} coins.`);
    return EVENT_BOUGHT;
  }

  /** Use the selected tool on the cursor plot. Returns an event mask. */
  function useTool() {
    const plot = plotAtCursor();
    const centre = plotCentre(state.cursor.row, state.cursor.col);
    const tool = state.selectedTool;
    if (tool.kind === TOOL_SEED) {
      const crop = CROPS[tool.crop];
      if (plot.crop) { say('That plot is already planted.'); return EVENT_DENIED; }
      if (state.seeds[tool.crop] <= 0) {
        say(`No ${crop.name} seeds left — buy more (Shift+${CROP_ORDER.indexOf(tool.crop) + 1}).`);
        return EVENT_DENIED;
      }
      state.seeds[tool.crop] -= 1;
      plot.crop = tool.crop;
      plot.progress = 0;
      plot.sparkle = 0.6;
      state.planted += 1;
      say(`Planted ${crop.name}. Water it so it can grow!`);
      return EVENT_PLANTED;
    }
    if (tool.kind === TOOL_WATER) {
      if (!plot.crop) { say('Nothing planted here to water.'); return EVENT_DENIED; }
      if (plot.moisture >= WATER.max) { say('This soil is already soaked.'); return EVENT_DENIED; }
      plot.moisture = Math.min(WATER.max, plot.moisture + WATER.add);
      plot.sparkle = 0.6;
      state.watered += 1;
      return EVENT_WATERED;
    }
    // Harvest hand.
    if (!plot.crop) { say('Nothing to harvest here.'); return EVENT_DENIED; }
    if (!isMature(plot)) {
      say(`${CROPS[plot.crop].name} is not ripe yet — give it more watered days.`);
      return EVENT_DENIED;
    }
    const crop = CROPS[plot.crop];
    const bonus = season().bonusCrop === plot.crop;
    const each = bonus ? Math.ceil(crop.price * 1.5) : crop.price;
    const earned = each * crop.yield;
    state.coins += earned;
    state.coinsEarned += earned;
    state.coinsTotal += earned;
    state.harvest[plot.crop] += crop.yield;
    state.harvests += 1;
    popup(centre.x, centre.y - 30, `+${earned}c${bonus ? ' ★' : ''}`, '#b8860b');
    plot.crop = null;
    plot.progress = 0;
    plot.sparkle = 0.9;
    if (state.coinsEarned >= SEASON_GOAL && !state.goalMet) {
      state.goalMet = true;
      state.seasonGoalsMet += 1;
      say(`Season goal met! ${SEASON_GOAL} coins earned this ${season().name}.`);
    } else {
      say(`Harvested ${crop.yield} ${crop.name} for ${earned} coins${bonus ? ' (season bonus!)' : ''}.`);
    }
    return EVENT_HARVESTED;
  }

  /** End the day: grow watered crops, dry the soil, roll tomorrow's weather. */
  function endDay() {
    let grew = 0;
    for (const line of state.plots) {
      for (const plot of line) {
        if (plot.crop && plot.moisture > 0) {
          plot.progress += 1;
          grew += 1;
        }
        plot.moisture = Math.max(0, plot.moisture - WATER.dryPerDay);
      }
    }
    const wasSeason = seasonIndex();
    state.day += 1;
    state.weather = state.weatherTomorrow;
    state.weatherTomorrow = rollWeather();
    if (WEATHER[state.weather].rain) {
      for (const line of state.plots) {
        for (const plot of line) plot.moisture = Math.min(WATER.max, plot.moisture + WATER.rainAdd);
      }
    }
    let events = EVENT_DAY;
    if (seasonIndex() !== wasSeason) {
      state.coinsEarned = 0;
      state.goalMet = false;
      events |= EVENT_SEASON;
      say(`Welcome to ${season().name}! ${season().bonusText} this season.`);
    } else {
      say(grew > 0 ? `Day ${state.day}: ${grew} crop${grew === 1 ? '' : 's'} grew. ${WEATHER[state.weather].name} today.` : `Day ${state.day}: dry soil stalled growth. Water your crops! ${WEATHER[state.weather].name} today.`);
    }
    if (state.day > TOTAL_DAYS) {
      state.over = true;
      events |= EVENT_OVER;
    }
    return events;
  }

  /** Advance timers (popups, sparkles, messages) by `dt` seconds. */
  function step(dt) {
    for (const p of state.popups) p.age += dt;
    state.popups = state.popups.filter((p) => p.age < p.life);
    for (const line of state.plots) {
      for (const plot of line) if (plot.sparkle > 0) plot.sparkle = Math.max(0, plot.sparkle - dt);
    }
    state.messageAge += dt;
  }

  function score() {
    return state.coinsTotal + state.harvests * 5;
  }

  reset();

  return {
    state,
    reset,
    seasonIndex,
    seasonDay,
    season,
    stageOf,
    isMature,
    selectTool,
    buySeed,
    useTool,
    endDay,
    step,
    score,
    plotAtCursor,
  };
}

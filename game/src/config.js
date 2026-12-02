// Sunpatch Garden — every tuning number and colour in one place.
// The garden is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The garden: 4 rows x 6 plots. */
export const GRID = { rows: 4, cols: 6, x: 56, y: 108, plotW: 112, plotH: 100, gapX: 14, gapY: 12 };

/** Four seasons, five days each: the whole game is 20 days. */
export const SEASONS = [
  { name: 'Spring', days: 5, sky: '#bfe3c0', ground: '#7fae62', bonusCrop: 'radish', bonusText: 'Radish +50%' },
  { name: 'Summer', days: 5, sky: '#ffe9a8', ground: '#8fae4e', bonusCrop: 'moonbean', bonusText: 'Moonbean +50%' },
  { name: 'Autumn', days: 5, sky: '#f7c98b', ground: '#a8763e', bonusCrop: 'pumpkin', bonusText: 'Pumpkin +50%' },
  { name: 'Winter', days: 5, sky: '#cfe4f2', ground: '#8a9aa8', bonusCrop: 'frostberry', bonusText: 'Frostberry +50%' },
];
export const DAYS_PER_SEASON = 5;
export const TOTAL_DAYS = 20;

/**
 * The four crops. growDays is how many watered days to maturity; a crop only
 * grows on a day its soil was moist. yield is how many pieces one harvest
 * gives; price is what one piece sells for. bonusSeason is the season whose
 * +50% sell bonus applies. cost is the seed price.
 */
export const CROPS = {
  radish: {
    id: 'radish', name: 'Sunny Radish', short: 'Radish',
    growDays: 2, yield: 2, price: 6, cost: 4, bonusSeason: 0,
    leaf: '#3f9e4d', crop: '#e85d75', accent: '#ffffff',
    desc: 'Fast and cheap. Loves Spring.',
  },
  moonbean: {
    id: 'moonbean', name: 'Moonbean', short: 'Moonbean',
    growDays: 3, yield: 2, price: 12, cost: 8, bonusSeason: 1,
    leaf: '#2f7d3a', crop: '#f5d76e', accent: '#7fb3d5',
    desc: 'Climbing vines. Loves Summer.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Golden Pumpkin', short: 'Pumpkin',
    growDays: 5, yield: 1, price: 45, cost: 15, bonusSeason: 2,
    leaf: '#2e7d32', crop: '#f08c1e', accent: '#8a5a1e',
    desc: 'Slow, heavy, worth it. Loves Autumn.',
  },
  frostberry: {
    id: 'frostberry', name: 'Frostberry', short: 'Frostberry',
    growDays: 4, yield: 3, price: 10, cost: 12, bonusSeason: 3,
    leaf: '#4a7d8c', crop: '#7ec8e3', accent: '#eaf6ff',
    desc: 'Cold-weather berries. Loves Winter.',
  },
};
export const CROP_ORDER = ['radish', 'moonbean', 'pumpkin', 'frostberry'];

/** Moisture: watering adds this much; each day dries by DRY_PER_DAY; rain adds RAIN_MOISTURE. */
export const WATER = { add: 2, max: 3, dryPerDay: 1, rainAdd: 2 };

/** Coins the player starts with, and seeds in the starting pouch. */
export const START = { coins: 60, seeds: { radish: 3, moonbean: 2, pumpkin: 1, frostberry: 1 } };

/** Coins to earn in a season to meet the season goal. */
export const SEASON_GOAL = 150;

export const PALETTE = {
  sky: '#bfe3c0',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  text: '#3a2f1d',
  muted: '#8a7a5c',
  soilDry: '#b08954',
  soilWet: '#6e4f2a',
  soilEdge: '#8a6a3b',
  grass: '#7fae62',
  path: '#e8d9b0',
  accent: '#e07840',
  gold: '#f2c94c',
  water: '#4aa3d8',
  toolbar: '#fdf3d8',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sunpatch-garden.best';

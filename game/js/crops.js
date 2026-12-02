// crops.js — the seed catalogue. Every name here is invented for this garden; each
// crop answers three questions: which season will carry it, how many watered days it
// needs, and what the stall pays for it.

export const DAYS_IN_SEASON = 28;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

/** Growth stages, in words, for tooltips and the hint line. */
export const STAGE_NAMES = ['sown', 'sprouting', 'leafing', 'in bud', 'ripe'];

export const CROPS = [
  {
    id: 'dewpea', name: 'Dewpea', season: 'Spring', days: 3, seedCost: 12, sellPrice: 34,
    form: 'vine', yield: 2, regrow: 2,
    leaf: '#6ea24a', leafDark: '#4d7a33', fruit: '#a8d76c', blush: '#d9f0a8',
    note: 'Quick, cheap, and it comes back twice after the first pick.',
  },
  {
    id: 'sunbell', name: 'Sunbell', season: 'Spring', days: 4, seedCost: 20, sellPrice: 56,
    form: 'flower', yield: 1, regrow: 0,
    leaf: '#5f8f42', leafDark: '#41682c', fruit: '#f2be3c', blush: '#ffe08a',
    note: 'A yellow bell that opens on the fourth morning and never reopens.',
  },
  {
    id: 'marrowwort', name: 'Marrowwort', season: 'Spring', days: 5, seedCost: 30, sellPrice: 84,
    form: 'root', yield: 2, regrow: 0,
    leaf: '#59873d', leafDark: '#3c6129', fruit: '#d1793f', blush: '#f0a76b',
    note: 'Slow for spring, but two fat roots come out of one square.',
  },
  {
    id: 'emberroot', name: 'Emberroot', season: 'Summer', days: 4, seedCost: 26, sellPrice: 78,
    form: 'root', yield: 2, regrow: 0,
    leaf: '#4f8438', leafDark: '#356024', fruit: '#c94f2c', blush: '#ee8a52',
    note: 'Buries itself deep; the top looks calm while the root burns red.',
  },
  {
    id: 'brazzleberry', name: 'Brazzleberry', season: 'Summer', days: 6, seedCost: 44, sellPrice: 132,
    form: 'berry', yield: 3, regrow: 3,
    leaf: '#54803a', leafDark: '#365a26', fruit: '#8f4bb5', blush: '#c98ae0',
    note: 'Six days to the first bowl, then a fresh bowl every third day.',
  },
  {
    id: 'thistlecorn', name: 'Thistlecorn', season: 'Summer', days: 7, seedCost: 58, sellPrice: 186,
    form: 'grain', yield: 1, regrow: 0,
    leaf: '#7d9a48', leafDark: '#5a7430', fruit: '#e8cf7a', blush: '#f7ecb4',
    note: 'Tall, prickly, and the best single sale of the summer.',
  },
  {
    id: 'glowmoss', name: 'Glowmoss', season: 'Autumn', days: 3, seedCost: 18, sellPrice: 52,
    form: 'moss', yield: 2, regrow: 2,
    leaf: '#5f8f66', leafDark: '#3f6a4a', fruit: '#a7e8bd', blush: '#d6ffe8',
    note: 'Lights the bed at dusk; pick it gently and it spreads back.',
  },
  {
    id: 'rimewheat', name: 'Rimewheat', season: 'Autumn', days: 5, seedCost: 34, sellPrice: 104,
    form: 'grain', yield: 1, regrow: 0,
    leaf: '#93a05a', leafDark: '#6d7a3c', fruit: '#e6d08b', blush: '#f6ecc0',
    note: 'Ripens when the first frost touches the fence line.',
  },
  {
    id: 'ambergourd', name: 'Ambergourd', season: 'Autumn', days: 8, seedCost: 70, sellPrice: 240,
    form: 'gourd', yield: 1, regrow: 0,
    leaf: '#6f8a3f', leafDark: '#4d6629', fruit: '#d78a2c', blush: '#f2b862',
    note: 'Eight days in one square, and the stall pays for all of them.',
  },
  {
    id: 'ironkale', name: 'Ironkale', season: 'Winter', days: 6, seedCost: 52, sellPrice: 160,
    form: 'kale', yield: 2, regrow: 2,
    leaf: '#5a7f74', leafDark: '#3d5d55', fruit: '#9fc4ab', blush: '#cfe6d6',
    note: 'The only leaf that keeps growing under snow. Cut it and it returns.',
  },
  {
    id: 'frostbell', name: 'Frostbell', season: 'Winter', days: 9, seedCost: 92, sellPrice: 300,
    form: 'flower', yield: 1, regrow: 0,
    leaf: '#6d8f8c', leafDark: '#486b68', fruit: '#bfe4ef', blush: '#e8f7fb',
    note: 'Nine patient days; the fairest price a square can fetch.',
  },
  {
    id: 'hearthberry', name: 'Hearthberry', season: 'Winter', days: 11, seedCost: 110, sellPrice: 360,
    form: 'berry', yield: 3, regrow: 4,
    leaf: '#54796b', leafDark: '#38574c', fruit: '#c9464b', blush: '#ef8b84',
    note: 'The long bet: eleven days, then a bowl every fourth day all winter.',
  },
];

export const CROP_BY_ID = new Map(CROPS.map((crop) => [crop.id, crop]));

/**
 * What the paddock and the pond put in the crate: eggs, milk and fish. They are goods,
 * not crops — nothing sows them — but the stall pays for them like anything else.
 */
export const GOODS = [
  { id: 'egg', name: 'Egg', sellPrice: 34, note: 'One warm egg from the straw.' },
  { id: 'milk', name: 'Milk', sellPrice: 88, note: 'A pail from Buttercup, still steaming.' },
  { id: 'carp', name: 'Mud carp', sellPrice: 38, note: 'Small, patient, and always biting.' },
  { id: 'trout', name: 'Speckled trout', sellPrice: 64, note: 'Quick silver out of the pond.' },
  { id: 'eel', name: 'Silver eel', sellPrice: 120, note: 'Rare, slippery, and worth the wait.' },
];

export const GOOD_BY_ID = new Map(GOODS.map((good) => [good.id, good]));

/** Anything the crate can hold, crop or good. */
export function crateItem(id) {
  return CROP_BY_ID.get(id) ?? GOOD_BY_ID.get(id) ?? null;
}

/** The three crops a season offers at the stall's seed tray. */
export function seedsForSeason(season) {
  return CROPS.filter((crop) => crop.season === season);
}

/** What one harvest of a ripe square is worth, regrowth included in the count. */
export function harvestYield(crop) {
  return crop.yield;
}

export const SEASON_ORDER = SEASONS;

/** How the sky behaves, and what each kind of weather does to the beds. */
export const WEATHERS = {
  clear: { label: 'Clear sky', waters: false, dries: 1, light: 0 },
  cloudy: { label: 'Overcast', waters: false, dries: 1, light: 0.12 },
  rain: { label: 'Rain', waters: true, dries: 0, light: 0.26 },
};

/** One day of each season is a fair: the stall pays a little better. */
export const FESTIVALS = {
  Spring: { day: 14, name: 'Blossom Fair', bonus: 1.25 },
  Summer: { day: 21, name: 'Longlight Fair', bonus: 1.3 },
  Autumn: { day: 8, name: 'Harvest Fair', bonus: 1.4 },
  Winter: { day: 28, name: 'Hearth Fair', bonus: 1.5 },
};

/** The almanac line the calendar shows under the grid. */
export const SEASON_GOALS = {
  Spring: 'Wake the beds and pay back the first seed bill.',
  Summer: 'Hold two beds of Brazzleberry and keep the crate full.',
  Autumn: 'Clear the slow crops before the frost, then bank the gourds.',
  Winter: 'Few squares, high prices: make every watered day count.',
};

/** The season's seed tray. */
export function cropsForSeason(season) {
  return CROPS.filter((crop) => crop.season === season);
}

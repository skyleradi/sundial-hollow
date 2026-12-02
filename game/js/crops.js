// crops.js — the seed catalogue: what grows in which season, how long it takes,
// what it fetches at the stall, and which colours its leaves and fruit are drawn in.
// Every name here is invented for Sundial Hollow; nothing is borrowed from a shop shelf.

export const DAYS_IN_SEASON = 28;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

/** Growth stages, in words, for the tooltip that follows the pointer. */
export const STAGE_NAMES = ['sown', 'sprouting', 'leafing', 'in bud', 'ready'];

/**
 * form picks the painter in art.js:
 *   berry — a low bush that hangs fruit; regrows after a picking
 *   root  — leaves over a shoulder you pull; the fruit sits half buried
 *   gourd — a trailing vine with one heavy fruit
 *   flower— a tall stem with bells
 *   grain — a stalk with a head that bends as it ripens
 *   moss  — a cushion that spreads and glows faintly at dusk
 *   kale  — a ruff of broad leaves, cut and eaten young
 */
export const CROPS = [
  {
    id: 'dewpea', name: 'Dewpea', season: 'Spring', form: 'berry', days: 3,
    seedCost: 12, sellPrice: 34, yield: 2, regrowDays: 2,
    leaf: '#7fae55', leafDark: '#4d7a35', fruit: '#cfe86f', accent: '#f2ffd0',
    note: 'Quick coin, and it keeps bearing if you leave the bush standing.',
  },
  {
    id: 'sunbell', name: 'Sunbell', season: 'Spring', form: 'flower', days: 4,
    seedCost: 20, sellPrice: 56, yield: 1,
    leaf: '#6f9c46', leafDark: '#41682c', fruit: '#f3c33f', accent: '#ffe9a3',
    note: 'A tall bell that opens at noon; the fair buys them by the armful.',
  },
  {
    id: 'marrowwort', name: 'Marrowwort', season: 'Spring', form: 'root', days: 5,
    seedCost: 30, sellPrice: 84, yield: 1,
    leaf: '#5f8f3f', leafDark: '#3a5c26', fruit: '#e79a52', accent: '#ffd2a1',
    note: 'Slow, heavy, and worth the bed it takes all spring.',
  },
  {
    id: 'emberroot', name: 'Emberroot', season: 'Summer', form: 'root', days: 4,
    seedCost: 26, sellPrice: 78, yield: 1,
    leaf: '#5d9440', leafDark: '#36601f', fruit: '#d9552f', accent: '#ffb07a',
    note: 'Pulls sweet out of hot ground; needs water every single day.',
  },
  {
    id: 'brazzleberry', name: 'Brazzleberry', season: 'Summer', form: 'berry', days: 6,
    seedCost: 44, sellPrice: 132, yield: 3, regrowDays: 3,
    leaf: '#4f8a3c', leafDark: '#2f5a22', fruit: '#8e3fa8', accent: '#d9a6ec',
    note: 'A hedge of them pays all summer; the first picking is the slow one.',
  },
  {
    id: 'thistlecorn', name: 'Thistlecorn', season: 'Summer', form: 'grain', days: 7,
    seedCost: 58, sellPrice: 186, yield: 2,
    leaf: '#7d8f45', leafDark: '#4b5c26', fruit: '#e2b552', accent: '#fff0b8',
    note: 'A whole bed of stalks, and the heaviest purse in the hot months.',
  },
  {
    id: 'glowmoss', name: 'Glowmoss', season: 'Autumn', form: 'moss', days: 3,
    seedCost: 18, sellPrice: 52, yield: 2,
    leaf: '#5f9a76', leafDark: '#2f6350', fruit: '#a8f0c8', accent: '#e6fff4',
    note: 'Spreads on damp soil and glows after dusk; a lantern you can sell.',
  },
  {
    id: 'amberwheat', name: 'Amberwheat', season: 'Autumn', form: 'grain', days: 5,
    seedCost: 34, sellPrice: 104, yield: 3,
    leaf: '#b08a3c', leafDark: '#6d5220', fruit: '#e8c05c', accent: '#fff3c4',
    note: 'Three sheaves a bed, and the miller never haggles.',
  },
  {
    id: 'ambergourd', name: 'Ambergourd', season: 'Autumn', form: 'gourd', days: 8,
    seedCost: 70, sellPrice: 240, yield: 1,
    leaf: '#6b8b3f', leafDark: '#3d5423', fruit: '#e07826', accent: '#ffcf8a',
    note: 'The season\'s wager: eight days of bed for the richest single fruit.',
  },
  {
    id: 'ironkale', name: 'Ironkale', season: 'Winter', form: 'kale', days: 6,
    seedCost: 52, sellPrice: 160, yield: 2,
    leaf: '#3f6b52', leafDark: '#22452f', fruit: '#6fae86', accent: '#c8ffdf',
    note: 'Frost makes it sweeter. The only green that shrugs at the cold.',
  },
  {
    id: 'frostbell', name: 'Frostbell', season: 'Winter', form: 'flower', days: 9,
    seedCost: 92, sellPrice: 300, yield: 1,
    leaf: '#4d7a72', leafDark: '#2a4a45', fruit: '#bfe6f2', accent: '#f2ffff',
    note: 'Nine days under snow for a bell the alchemists pay dearly for.',
  },
  {
    id: 'hearthberry', name: 'Hearthberry', season: 'Winter', form: 'berry', days: 11,
    seedCost: 110, sellPrice: 360, yield: 2, regrowDays: 4,
    leaf: '#3f6a4a', leafDark: '#1f3d2a', fruit: '#c0392f', accent: '#ff9d8a',
    note: 'The long winter investment: eleven days, then fruit until thaw.',
  },
];

export const CROP_BY_ID = new Map(CROPS.map((crop) => [crop.id, crop]));

/** Which crops may be sown today. */
export function cropsForSeason(season) {
  return CROPS.filter((crop) => crop.season === season);
}

/** Festival days, one per season, shown in red on the calendar. */
export const FESTIVALS = {
  Spring: { day: 14, name: 'Blossom Fair' },
  Summer: { day: 21, name: 'Longlight Market' },
  Autumn: { day: 7, name: 'Harvest Tithe' },
  Winter: { day: 28, name: 'Lantern Night' },
};

/** The one-line challenge that heads each season. */
export const SEASON_GOALS = {
  Spring: 'Raise 600 marks before the Blossom Fair.',
  Summer: 'Keep every bed watered through the Longlight heat.',
  Autumn: 'Bring in one Ambergourd before the Harvest Tithe.',
  Winter: 'Grow something the frost cannot kill.',
};

export const WEATHERS = ['clear', 'clear', 'clear', 'cloudy', 'cloudy', 'rain'];

/** Soil a crop wants: how many waterings it drinks before it is happy. */
export function thirstOf(crop) {
  return crop.form === 'moss' || crop.form === 'kale' ? 1 : 1;
}

// world.js — the verbs. Each action checks the rules, spends the energy, changes the
// state and returns the one line the game says back to the player. Nothing here draws.

import { CROP_BY_ID, FESTIVALS, WEATHERS, crateItem, cropsForSeason } from './crops.js';
import { KINDS, pickFish, marenLine } from './life.js';
import { refreshOrders } from './orders.js';
import { BED_COLS, advanceDay, crateValue, makeRng, priceOf, sellHarvest } from './state.js';

export const COST = { till: 4, water: 2, plant: 2, harvest: 3, refill: 2, fert: 1, feed: 3, collect: 2, pet: 1, fish: 5, gift: 1 };

/** What the smith will improve, and what each step costs. */
export const UPGRADES = {
  can: { label: 'Watering can', costs: [0, 0, 140, 320], reach: ['one square', 'two squares', 'the whole row'] },
  hoe: { label: 'Hoe', costs: [0, 0, 180, 380], reach: ['one square', 'two squares', 'the whole row'] },
  sickle: { label: 'Sickle', costs: [0, 0, 150, 340], reach: ['one square', 'two squares', 'the whole row'] },
};

export const FERT_PRICE = 45;

/** What the stall is showing today: one crate of each crop the season grows. */
export function stallList(state) {
  return cropsForSeason(state.season).map((crop) => ({
    id: crop.id,
    name: crop.name,
    price: priceOf(crop, state.season, state.day),
    seedCost: crop.seedCost,
    note: crop.note,
  }));
}

/** Everything the crate holds, ready for the stall counter. */
export function crateList(state) {
  return Object.entries(state.crate)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => {
      const crop = crateItem(id);
      return { id, name: crop ? crop.name : id, count, price: crop ? priceOf(crop, state.season, state.day) : 0 };
    });
}

function spend(state, amount) {
  if (state.energy < amount) return false;
  state.energy -= amount;
  return true;
}

function tileOf(state, at) {
  if (!at) return null;
  const bed = state.beds[at.bedIndex];
  if (!bed) return null;
  return bed.tiles.find((tile) => tile.row === at.row && tile.col === at.col) ?? null;
}

function wantsWater(state) {
  return state.weather !== 'rain';
}

/**
 * The squares one tool touches at its current level: one on its own, two at level two,
 * a whole row at level three. This is the only place tool upgrades change the rules.
 */
function reach(state, at, key) {
  const bed = state.beds?.[at.bedIndex ?? at.bed];
  if (!bed) return [];
  const level = state.upgrades?.[key] ?? 1;
  const span = level >= 3 ? BED_COLS : level === 2 ? 2 : 1;
  const start = level >= 3 ? 0 : level === 2 ? Math.min(at.col, BED_COLS - 2) : at.col;
  const tiles = [];
  for (let col = start; col < start + span && col < BED_COLS; col += 1) {
    const tile = bed.tiles[at.row * BED_COLS + col];
    if (tile) tiles.push(tile);
  }
  return tiles;
}

/** Hoe: break new ground — one square, two, or a whole row as the hoe improves. */
export function till(state, at) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (tile.tilled) return { ok: false, line: 'That square is already broken.' };
  let turned = 0;
  for (const square of reach(state, at, 'hoe')) {
    if (square.tilled) continue;
    if (!spend(state, COST.till)) break;
    square.tilled = true;
    square.water = 0;
    turned += 1;
  }
  if (!turned) return { ok: false, line: 'You are too tired to lift the hoe.' };
  return {
    ok: true,
    line: turned === 1 ? 'The hoe turns a square of dark soil.' : `The hoe turns ${turned} squares of dark soil.`,
  };
}

/** Watering can: give a square a drink, and its neighbours too once the can is upgraded. */
export function water(state, at) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (!tile.tilled) return { ok: false, line: 'Break the ground before you water it.' };
  if (tile.water >= 2) return { ok: false, line: 'That square is soaked already.' };
  if (state.can <= 0) return { ok: false, line: 'The can is empty. Visit the well.' };
  let done = 0;
  for (const square of reach(state, at, 'can')) {
    if (!square.tilled || square.water >= 2) continue;
    if (state.can <= 0) break;
    if (!spend(state, COST.water)) break;
    state.can -= 1;
    square.water = Math.min(2, square.water + 1);
    state.stats.watered += 1;
    done += 1;
  }
  if (!done) return { ok: false, line: 'Too tired to carry the can.' };
  return {
    ok: true,
    line: done === 1
      ? `Watered — the square will drink tonight (${tile.water}/2).`
      : `Watered ${done} squares — they will drink tonight.`,
  };
}

/** Seed: put one seed in a tilled, empty square. */
export function plant(state, at, cropId) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (!tile.tilled) return { ok: false, line: 'Till the square first.' };
  if (tile.crop) return { ok: false, line: 'Something is already growing there.' };
  const crop = CROP_BY_ID.get(cropId);
  if (!crop) return { ok: false, line: 'Pick a seed from the pouch.' };
  if (crop.season !== state.season) return { ok: false, line: `${crop.name} will not take hold in ${state.season}.` };
  const held = state.seeds[crop.id] ?? 0;
  if (held <= 0) return { ok: false, line: `No ${crop.name} seed left — buy some at the stall.` };
  if (!spend(state, COST.plant)) return { ok: false, line: 'Too tired to kneel and sow.' };
  state.seeds[crop.id] = held - 1;
  tile.crop = { id: crop.id, stage: 0, regrow: crop.regrow };
  state.stats.planted += 1;
  return { ok: true, line: `${crop.name} sown — ${crop.days} watered nights to ripen.` };
}

/** Sickle: take every ripe crop in reach into the crate. Composted squares yield one more. */
export function harvest(state, at) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (!tile.crop) return { ok: false, line: 'Nothing to cut there.' };
  const first = CROP_BY_ID.get(tile.crop.id);
  if (!first) return { ok: false, line: 'That plant has gone strange.' };
  if (tile.crop.stage < 4) return { ok: false, line: `${first.name} is still ${['sown', 'sprouting', 'leafing', 'in bud'][tile.crop.stage]}.` };
  let picked = 0;
  const names = new Set();
  let cameBack = 0;
  for (const square of reach(state, at, 'sickle')) {
    if (!square.crop || square.crop.stage < 4) continue;
    const crop = CROP_BY_ID.get(square.crop.id);
    if (!crop) continue;
    if (!spend(state, COST.harvest)) break;
    const got = crop.yield + (square.fert ? 1 : 0);
    state.crate[crop.id] = (state.crate[crop.id] ?? 0) + got;
    state.stats.harvested += got;
    picked += got;
    names.add(crop.name);
    square.fert = false;
    if (crop.regrow > 0) {
      square.crop.stage = 2;
      square.crop.regrow = crop.regrow;
      cameBack += 1;
    } else {
      square.crop = null;
    }
  }
  if (!picked) return { ok: false, line: 'Too tired to cut straight.' };
  const what = [...names].join(' and ');
  const tail = cameBack > 0 ? ' The row will come back.' : ' The squares are free.';
  return { ok: true, line: `+${picked} ${what} to the crate.${tail}` };
}

/** Compost: work a sack into one square. Twice the growth, one more at harvest. */
export function applyFert(state, at) {
  const tile = tileOf(state, at);
  if (!tile) return { ok: false, line: 'That is not a bed.' };
  if (!tile.tilled) return { ok: false, line: 'Break the ground before you feed it.' };
  if (tile.fert) return { ok: false, line: 'That square is already fed.' };
  if ((state.fert ?? 0) <= 0) return { ok: false, line: 'No sacks left — the stall sells compost for 45 marks.' };
  if (!spend(state, COST.fert)) return { ok: false, line: 'Too tired to spread it.' };
  state.fert -= 1;
  tile.fert = true;
  return { ok: true, line: `Compost worked in (${state.fert} sack${state.fert === 1 ? '' : 's'} left) — this square grows twice as fast and yields one more.` };
}

/** Well: fill the can. */
export function refill(state) {
  if (state.can >= state.canMax) return { ok: false, line: 'The can is full.' };
  if (!spend(state, COST.refill)) return { ok: false, line: 'Too tired to haul the bucket.' };
  state.can = state.canMax;
  return { ok: true, line: 'The can is full again.' };
}

/** Stall: sell the crate. */
export function sellCrate(state) {
  const value = crateValue(state);
  if (value <= 0) return { ok: false, line: 'The crate is empty.' };
  const { sold, total } = sellHarvest(state);
  const fair = FESTIVALS[state.season];
  const onFair = fair && fair.day === state.day;
  return {
    ok: true,
    line: `${sold} item${sold === 1 ? '' : 's'} sold for ${total} marks${onFair ? ` — ${fair.name} pays well` : ''}.`,
  };
}

/** Stall: buy one seed. */
export function buySeed(state, cropId) {
  const crop = CROP_BY_ID.get(cropId);
  if (!crop) return { ok: false, line: 'The tray has no such seed.' };
  if (crop.season !== state.season) return { ok: false, line: `${crop.name} seed is out of season.` };
  if (state.gold < crop.seedCost) return { ok: false, line: `You need ${crop.seedCost} marks for that seed.` };
  state.gold -= crop.seedCost;
  state.seeds[crop.id] = (state.seeds[crop.id] ?? 0) + 1;
  return { ok: true, line: `Bought one ${crop.name} seed for ${crop.seedCost} marks.` };
}

/** Stall: buy a sack of compost. */
export function buyFert(state) {
  if ((state.fert ?? 0) >= 9) return { ok: false, line: 'Nine sacks is as many as the shed holds.' };
  if (state.gold < FERT_PRICE) return { ok: false, line: `A sack of compost costs ${FERT_PRICE} marks.` };
  state.gold -= FERT_PRICE;
  state.fert = (state.fert ?? 0) + 1;
  return { ok: true, line: `Bought a sack of compost (${state.fert} in the shed).` };
}

/** Smith: improve one tool. Level two reaches two squares, level three a whole row. */
export function buyUpgrade(state, key) {
  const spec = UPGRADES[key];
  if (!spec) return { ok: false, line: 'The smith has no such thing.' };
  const level = state.upgrades?.[key] ?? 1;
  if (level >= 3) return { ok: false, line: `The ${spec.label.toLowerCase()} is as good as it gets.` };
  const price = spec.costs[level + 1];
  if (state.gold < price) return { ok: false, line: `That upgrade costs ${price} marks — you have ${state.gold}.` };
  state.gold -= price;
  state.upgrades[key] = level + 1;
  return { ok: true, line: `${spec.label} up to level ${level + 1} — it now reaches ${spec.reach[level]}.` };
}

/** The board: hand an order its crop and take the money. */
export function deliver(state, orderId) {
  const order = (state.orders ?? []).find((entry) => entry.id === orderId);
  if (!order) return { ok: false, line: 'That note has already come down.' };
  const held = state.crate[order.want] ?? 0;
  if (held < order.count) {
    return { ok: false, line: `${order.from} wants ${order.count} ${order.name} — the crate holds ${held}.` };
  }
  state.crate[order.want] = held - order.count;
  if (state.crate[order.want] <= 0) delete state.crate[order.want];
  state.gold += order.reward;
  state.stats.filled += 1;
  if (state.villager && order.from === 'Maren') {
    state.villager.hearts = Math.min(10, state.villager.hearts + 2);
  }
  state.orders = state.orders.filter((entry) => entry.id !== orderId);
  refreshOrders(state);
  return { ok: true, line: `${order.from} takes ${order.count} ${order.name} and pays ${order.reward} marks.` };
}

function animalOf(state, id) {
  return (state.animals ?? []).find((animal) => animal.id === id) ?? null;
}

/** Paddock: feed one animal. A fed animal leaves something in the straw by morning. */
export function feedAnimal(state, animalId) {
  const animal = animalOf(state, animalId);
  if (!animal) return { ok: false, line: 'There is only straw there.' };
  const kind = KINDS[animal.kind];
  if (animal.fed) return { ok: false, line: `${animal.name} has eaten already today.` };
  if (!spend(state, COST.feed)) return { ok: false, line: 'Too tired to haul the feed.' };
  animal.fed = true;
  return { ok: true, line: `${animal.name} takes the ${kind.feed}. By morning there will be something in the straw.` };
}

/** Paddock: take what an animal left, and warm to it a little. */
export function collect(state, animalId) {
  const animal = animalOf(state, animalId);
  if (!animal) return { ok: false, line: 'There is only straw there.' };
  const kind = KINDS[animal.kind];
  if (animal.produce <= 0) return { ok: false, line: `${animal.name} has nothing yet — feed it tonight.` };
  if (!spend(state, COST.collect)) return { ok: false, line: 'Too tired to bend down.' };
  const got = animal.produce;
  state.crate[kind.produce] = (state.crate[kind.produce] ?? 0) + got;
  state.stats.collected += got;
  animal.produce = 0;
  animal.hearts = Math.min(kind.heartsMax, animal.hearts + 1);
  const good = crateItem(kind.produce);
  return { ok: true, line: `+${got} ${good ? good.name : kind.produce} from ${animal.name}. The stall will pay for it.` };
}

/** Paddock: a hand on the neck, once a day. */
export function pet(state, animalId) {
  const animal = animalOf(state, animalId);
  if (!animal) return { ok: false, line: 'There is only straw there.' };
  const kind = KINDS[animal.kind];
  if (animal.petted) return { ok: false, line: `${animal.name} has had enough attention today.` };
  if (!spend(state, COST.pet)) return { ok: false, line: 'Too tired even for that.' };
  animal.petted = true;
  animal.hearts = Math.min(kind.heartsMax, animal.hearts + 1);
  return { ok: true, line: `${animal.name} leans into your hand (${animal.hearts}/${kind.heartsMax}).` };
}

/** Pond: cast the line. The pond holds fish until night, and the day decides what bites. */
export function fish(state) {
  if (state.tool !== 'rod') return { ok: false, line: 'Take the rod from the belt first.' };
  const pond = state.pond ?? { stocked: 0 };
  if (pond.stocked <= 0) return { ok: false, line: 'Nothing is rising. The pond fills again overnight.' };
  if (!spend(state, COST.fish)) return { ok: false, line: 'Too tired to hold the rod steady.' };
  const rng = makeRng(state.seed + state.stats.caught * 37 + state.day * 11 + state.year * 3);
  pond.stocked -= 1;
  if (rng() > 0.72) return { ok: true, line: 'Something took the float and let go. Nothing this time.' };
  const caught = pickFish(rng);
  state.crate[caught.id] = (state.crate[caught.id] ?? 0) + 1;
  state.stats.caught += 1;
  return { ok: true, line: `A ${caught.name} — into the crate.` };
}

/** Maren: a word at the fence, once a day. */
export function talk(state) {
  const person = state.villager;
  if (!person) return { ok: false, line: 'Nobody is about.' };
  if (person.talked) return { ok: false, line: `${person.name} has said her piece for today.` };
  person.talked = true;
  person.hearts = Math.min(10, person.hearts + 1);
  return { ok: true, line: marenLine(person.hearts) };
}

/** Maren: give her something out of the crate. She remembers it. */
export function gift(state) {
  const person = state.villager;
  if (!person) return { ok: false, line: 'Nobody is about.' };
  if (person.gifted) return { ok: false, line: `${person.name} has taken enough from you today.` };
  const held = Object.entries(state.crate).find(([, count]) => count > 0);
  if (!held) return { ok: false, line: 'The crate is empty — she would not take an empty hand.' };
  if (!spend(state, COST.gift)) return { ok: false, line: 'Too tired to walk over.' };
  const [id] = held;
  state.crate[id] -= 1;
  if (state.crate[id] <= 0) delete state.crate[id];
  person.gifted = true;
  person.hearts = Math.min(10, person.hearts + 2);
  const good = crateItem(id);
  return { ok: true, line: `${person.name} takes the ${good ? good.name : id} and smiles (${person.hearts}/10).` };
}

/** Night: sleep, and let the garden move on. */
export function sleep(state) {
  const before = { season: state.season, day: state.day };
  const result = advanceDay(state);
  state.tool = state.tool ?? 'can';
  const fair = FESTIVALS[state.season];
  const fairToday = fair && fair.day === state.day;
  const line = result.weather === 'rain'
    ? `Rain fell. ${state.season}, day ${state.day}.`
    : `${state.season}, day ${state.day} — ${WEATHERS[result.weather].label.toLowerCase()}.`;
  const straw = result.laid && result.laid.length
    ? ` ${result.laid.map((item) => item.name).join(' and ')} left something in the straw.`
    : '';
  return {
    ok: true,
    line: fairToday ? `${line}${straw} ${fair.name} today: the stall pays ${Math.round((fair.bonus - 1) * 100)}% more.` : `${line}${straw}`,
    before,
    grown: result.grown,
    watered: result.weather === 'rain',
    dry: wantsWater(state),
  };
}

/** The single entry point: a verb name, the state, and whatever the verb needs. */
export function act(state, verb, payload = {}) {
  switch (verb) {
    case 'till': return till(state, payload.at);
    case 'water': return water(state, payload.at);
    case 'plant': return plant(state, payload.at, payload.cropId);
    case 'harvest': return harvest(state, payload.at);
    case 'refill': return refill(state);
    case 'sell': return sellCrate(state);
    case 'buy': return buySeed(state, payload.cropId);
    case 'sleep': return sleep(state);
    case 'feed': return feedAnimal(state, payload.animalId);
    case 'collect': return collect(state, payload.animalId);
    case 'pet': return pet(state, payload.animalId);
    case 'fish': return fish(state);
    case 'talk': return talk(state);
    case 'gift': return gift(state);
    case 'fert': return applyFert(state, payload.at);
    case 'deliver': return deliver(state, payload.orderId);
    case 'upgrade': return buyUpgrade(state, payload.key);
    case 'compost': return buyFert(state);
    default: return { ok: false, line: 'Nothing happens.' };
  }
}

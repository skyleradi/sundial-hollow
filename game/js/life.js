// life.js — the living half of the hollow: two hens and a cow in the paddock, the fish
// in the pond, and the neighbour who walks the path. Pure data and pure rules; nothing
// here draws and nothing here touches the beds.

/** The animals the hollow keeps, and what each of them gives in the morning. */
export const KINDS = {
  hen: { label: 'Hen', produce: 'egg', feed: 'grain', heartsMax: 10 },
  cow: { label: 'Cow', produce: 'milk', feed: 'hay', heartsMax: 10 },
};

export const FISH = [
  { id: 'carp', name: 'Mud carp', weight: 5 },
  { id: 'trout', name: 'Speckled trout', weight: 4 },
  { id: 'eel', name: 'Silver eel', weight: 1 },
];

/** A fresh paddock: two hens at different hearts, one cow that is already fond of you. */
export function newAnimals() {
  return [
    { id: 'pip', kind: 'hen', name: 'Pip', hearts: 4, fed: false, petted: false, produce: 1 },
    { id: 'clover', kind: 'hen', name: 'Clover', hearts: 2, fed: false, petted: false, produce: 0 },
    { id: 'buttercup', kind: 'cow', name: 'Buttercup', hearts: 5, fed: false, petted: false, produce: 1 },
  ];
}

/** Maren, who has walked this path since before you took the beds. */
export function newVillager() {
  return { name: 'Maren', hearts: 3, talked: false, gifted: false, gift: '' };
}

/** What Maren says, picked by how fond of you she is. */
export const MAREN_LINES = [
  'Maren nods at the fence. "Cold ground still. Give it a week."',
  'Maren leans on the gate. "Your dewpea came up straight. That is a good sign."',
  'Maren laughs. "Half the hollow buys from your stall now. Do not let it go to your head."',
  'Maren brings bread and stays for the whole morning. "This place looks like a home again."',
];

export function marenLine(hearts) {
  return MAREN_LINES[Math.min(MAREN_LINES.length - 1, Math.floor(hearts / 3))];
}

/** Weighted pick from the pond, by the day's seed so a staged shot stays honest. */
export function pickFish(rng) {
  const total = FISH.reduce((sum, fish) => sum + fish.weight, 0);
  let roll = rng() * total;
  for (const fish of FISH) {
    roll -= fish.weight;
    if (roll <= 0) return fish;
  }
  return FISH[0];
}

/**
 * One night in the paddock. A fed animal leaves something in the straw by morning and
 * warms to you; a hungry one forgets a little. The pond restocks and Maren goes home.
 */
export function nightPass(state, rng) {
  const laid = [];
  for (const animal of state.animals ?? []) {
    const kind = KINDS[animal.kind];
    if (!kind) continue;
    if (animal.fed) {
      animal.produce = Math.min(2, animal.produce + 1);
      animal.hearts = Math.min(kind.heartsMax, animal.hearts + 1);
      laid.push({ name: animal.name, produce: kind.produce });
    } else if (animal.hearts > 0 && rng() > 0.55) {
      animal.hearts -= 1;
    }
    animal.fed = false;
    animal.petted = false;
  }
  if (state.villager) {
    state.villager.talked = false;
    state.villager.gifted = false;
  }
  if (state.pond) state.pond.stocked = 4 + Math.floor(rng() * 3);
  return laid;
}

/** The morning line that tells you what the paddock did overnight. */
export function paddockLine(state) {
  const ready = (state.animals ?? []).filter((animal) => animal.produce > 0);
  if (ready.length === 0) return 'The paddock is quiet. Feed the hens and the cow tonight.';
  const names = ready.map((animal) => animal.name).join(' and ');
  return `${names} left something in the straw — click the paddock to collect.`;
}

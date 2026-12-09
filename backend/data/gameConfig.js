// All game economy rules — the backend is the source of truth.

// Total XP needed to go from level N to N+1. Growing cost.
function xpForLevel(level) {
  return level * 100;
}

// Buildings in the order they get built. Each stays permanently once built.
// The starting camp is free and not in this list.
const BUILD_STAGES = [
  { key: 'well',          name: 'WELL',           world: 'medieval', requiredLevel: 5,  cost: { wood: 20,  stone: 15,   food: 35 } },
  { key: 'hut',           name: 'HUT',            world: 'medieval', requiredLevel: 8,  cost: { wood: 25,  stone: 20,  food: 45 } },
  { key: 'house',         name: 'HOUSE',          world: 'medieval', requiredLevel: 11, cost: { wood: 35,  stone: 30,  food: 50 } },
  { key: 'field',         name: 'FIELD',          world: 'medieval', requiredLevel: 13, cost: { wood: 40,  stone: 35,  food: 55 } },
  { key: 'storage',       name: 'STORAGE',        world: 'medieval', requiredLevel: 14, cost: { wood: 45,  stone: 40,  food: 60 } },
  { key: 'fence',         name: 'FENCE',          world: 'medieval', requiredLevel: 16, cost: { wood: 50,  stone: 45,  food: 65 } },
  { key: 'watchtower',    name: 'WATCHTOWER',     world: 'medieval', requiredLevel: 18, cost: { wood: 55,  stone: 50,  food: 70 } },
  { key: 'wall',          name: 'WALL',           world: 'medieval', requiredLevel: 19, cost: { wood: 65,  stone: 60,  food: 75 } },
  { key: 'street',         name: 'STREET',         world: 'city', requiredLevel: 22, cost: { wood: 70,  stone: 65,  food: 80 } },
  { key: 'apartment',      name: 'APARTMENT',      world: 'city', requiredLevel: 24, cost: { wood: 75, stone: 70,  food: 85 } },
  { key: 'diner',          name: 'DINER',          world: 'city', requiredLevel: 27, cost: { wood: 80, stone: 75,  food: 90 } },
  { key: 'shop',           name: 'SHOP',           world: 'city', requiredLevel: 30, cost: { wood: 85, stone: 80,  food: 95 } },
  { key: 'hotel',          name: 'HOTEL',          world: 'city', requiredLevel: 34, cost: { wood: 90, stone: 85,  food: 100 } },
  { key: 'casino',         name: 'CASINO',         world: 'city', requiredLevel: 38, cost: { wood: 95, stone: 90,  food: 105 } },
  { key: 'theater',        name: 'THEATER',        world: 'city', requiredLevel: 42, cost: { wood: 100, stone: 95,  food: 110 } },
  { key: 'skyscraper',     name: 'SKYSCRAPER',     world: 'city', requiredLevel: 46, cost: { wood: 105, stone: 100,  food: 115 } },
  { key: 'landing-pad',    name: 'LANDING PAD',    world: 'space', requiredLevel: 50, cost: { wood: 110, stone: 105,  food: 120 } },
  { key: 'habitat',        name: 'HABITAT',        world: 'space', requiredLevel: 54, cost: { wood: 115, stone: 110,  food: 125 } },
  { key: 'greenhouse',     name: 'GREENHOUSE',     world: 'space', requiredLevel: 58, cost: { wood: 120, stone: 115,  food: 130 } },
  { key: 'solar-array',    name: 'SOLAR ARRAY',    world: 'space', requiredLevel: 62, cost: { wood: 130, stone: 125, food: 135 } },
  { key: 'comms-tower',    name: 'COMMS TOWER',    world: 'space', requiredLevel: 66, cost: { wood: 135, stone: 130, food: 140 } },
  { key: 'lab',            name: 'LAB',            world: 'space', requiredLevel: 70, cost: { wood: 140, stone: 135, food: 145 } },
  { key: 'reactor',        name: 'REACTOR',        world: 'space', requiredLevel: 75, cost: { wood: 145, stone: 140, food: 150 } },
  { key: 'command-tower',  name: 'COMMAND TOWER',  world: 'space', requiredLevel: 80, cost: { wood: 150, stone: 145, food: 155 } },
];

// Level, progress within the level, and XP needed for the next — from total XP
function levelFromXp(xp) {
  let level = 1;
  let consumed = 0;
  while (xp >= consumed + xpForLevel(level)) {
    consumed += xpForLevel(level);
    level += 1;
  }
  return { level, xpIntoLevel: xp - consumed, xpForNext: xpForLevel(level) };
}

// Minimum totalXp needed to have reached a given level — the inverse of
// levelFromXp, used to check the level requirement atomically in a DB query.
function minXpForLevel(level) {
  let consumed = 0;
  for (let l = 1; l < level; l++) consumed += xpForLevel(l);
  return consumed;
}

module.exports = { xpForLevel, BUILD_STAGES, levelFromXp, minXpForLevel };
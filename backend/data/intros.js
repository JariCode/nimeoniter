// Story intros — the backend's list of known intro ids and when each one is
// triggered. Display data (scenes, captions, timings) lives in the frontend
// (frontend/src/data/intros.js); this file only decides which ids exist and,
// for players who existed before intros were added, which of them they have
// already passed.
//
// afterStage: the BUILD_STAGES key whose completion triggers the intro, or
// null for an intro shown at the very start of the game (the bare camp).
// Order matters: intros are offered in this order. The frontend plays an
// intro BEFORE its moment: a build intro opens as the build completes, ahead
// of the building's pop-in and any popups.
//
// Two optional fields, for the ending (space_finale) only:
//   playsAfterBuild    the exception to "before its moment": the building
//                      appears as usual and WorldComplete (and any popups)
//                      show first; then the player starts the intro from
//                      the frontend (ANSWER THE SIGNAL), as Build moves on to
//                      a new world.
//   showToPastPlayers  the migration exception: the intro is never marked
//                      seen for a player who had already built its stage
//                      before it existed — they see it once on their next
//                      load.
//
// Intros never affect XP, resources, building or achievements.

const { BUILD_STAGES } = require('./gameConfig');

const INTROS = [
  { id: 'medieval_awakening', world: 'medieval', afterStage: null },
  { id: 'medieval_neighbours', world: 'medieval', afterStage: 'field' },
  { id: 'medieval_watchtower', world: 'medieval', afterStage: 'wall' },
  { id: 'city_neon', world: 'city', afterStage: 'street' },
  { id: 'city_static', world: 'city', afterStage: 'shop' },
  { id: 'city_summit', world: 'city', afterStage: 'skyscraper' },
  { id: 'space_landing', world: 'space', afterStage: 'landing-pad' },
  { id: 'space_reply', world: 'space', afterStage: 'comms-tower' },
  {
    id: 'space_finale', world: 'space', afterStage: 'command-tower',
    playsAfterBuild: true, showToPastPlayers: true,
  },
];

const INTRO_IDS = INTROS.map((i) => i.id);

// Index in BUILD_STAGES whose completion triggers the intro. An intro at the
// start of the game counts as triggered at -1 (the camp).
function triggerIndex(intro) {
  if (intro.afterStage === null) return -1;
  const index = BUILD_STAGES.findIndex((s) => s.key === intro.afterStage);
  if (index === -1) throw new Error(`Unknown intro stage: ${intro.afterStage}`);
  return index;
}

// Intros a pre-existing player has already moved past, for the one-time
// migration of documents without seenIntros. The start intro counts as passed
// once at least one building is built; a building intro once the player has
// built that stage. A player standing exactly at the trigger (e.g. just built
// the field) has passed it too: they finished that moment before intros
// existed. An intro with showToPastPlayers is never counted as passed.
function introsPassedAt(baseStageIndex) {
  const built = typeof baseStageIndex === 'number' ? baseStageIndex : -1;
  return INTROS.filter((intro) => {
    if (intro.showToPastPlayers) return false;
    const at = triggerIndex(intro);
    return at === -1 ? built >= 0 : built >= at;
  }).map((intro) => intro.id);
}

// The intros that existed before PlayerState.introsKnown was added: a
// document without introsKnown has already been reconciled against these
// (by the seenIntros migration or by being created with them), so only
// intros added after them are new to it. Never change this list.
const INTROS_BEFORE_KNOWN_LIST = ['medieval_awakening', 'medieval_neighbours', 'medieval_watchtower'];

// Intro ids that are new to a player (not yet reconciled), and which of
// them the player has already passed — those are marked seen so nobody gets
// intros retroactively for stages built before the intros existed.
function newIntrosFor(introsKnown, baseStageIndex) {
  const known = Array.isArray(introsKnown) ? introsKnown : INTROS_BEFORE_KNOWN_LIST;
  const fresh = INTRO_IDS.filter((id) => !known.includes(id));
  const passed = introsPassedAt(baseStageIndex).filter((id) => fresh.includes(id));
  return { fresh, passed };
}

// Fail fast at startup if an intro points at a stage that doesn't exist.
INTROS.forEach(triggerIndex);

module.exports = { INTROS, INTRO_IDS, introsPassedAt, newIntrosFor };

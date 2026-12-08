const express = require('express');
const { clerkClient } = require('@clerk/express');
const requireAuth = require('../middleware/requireAuth');
const PlayerState = require('../models/PlayerState');
const { BUILD_STAGES, levelFromXp, minXpForLevel } = require('../data/gameConfig');
const { TASK_BY_KEY } = require('../data/taskCatalog');
const { newlyEarned } = require('../data/achievements');
const { INTRO_IDS, introsPassedAt, newIntrosFor } = require('../data/intros');


// Compare two YYYY-MM-DD date keys: returns the difference in days (a - b).
// Uses UTC noon to avoid DST edge cases; the keys are plain calendar dates.
function daysBetween(a, b) {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  const da = Date.UTC(ay, am - 1, ad);
  const db = Date.UTC(by, bm - 1, bd);
  return Math.round((da - db) / 86400000);
}

// Cap on how many tasks can be marked done for a single day, so a user can't
// blast through a huge backlog of planned tasks in one sitting. Adding tasks
// (POST /tasks) is intentionally NOT capped — planning ahead stays free.
const MAX_COMPLETIONS_PER_DAY = 30;

// How far from today tasks can be handled: added up to this many days before
// or after today, and marked done for today or up to this many days back.
// Undo and remove are not limited, so old entries can still be corrected.
const TASK_DATE_RANGE_DAYS = 7;

// The server runs on UTC while the player may be in another time zone, so the
// player's own "today" can be one day off from the UTC date. One day of slack
// on every bound keeps a legitimate local date from ever being rejected.
const TIME_ZONE_SLACK_DAYS = 1;

// Today's UTC date as a YYYY-MM-DD key.
function utcTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

const router = express.Router();

// All state routes require a logged-in user
router.use(requireAuth);

async function getOrCreateState(userId) {
  let state = await PlayerState.findOne({ clerkUserId: userId });
  if (!state) {
    // A deleted user's Clerk token stays valid for a short window (~60s)
    // after the user.deleted webhook has already removed their game state.
    // Without this check, a request arriving in that window would recreate
    // the state for a user who no longer exists.
    try {
      await clerkClient.users.getUser(userId);
    } catch (err) {
      if (err.status === 404) {
        return null;
      }
      throw err;
    }
    try {
      // A brand-new player has seen no intros yet, so the start intro shows.
      state = await PlayerState.create({ clerkUserId: userId, seenIntros: [], introsKnown: INTRO_IDS });
    } catch (err) {
      // Two simultaneous first-loads can both race past the findOne above;
      // the unique index rejects the second create, so just re-read.
      if (err.code === 11000) {
        state = await PlayerState.findOne({ clerkUserId: userId });
      } else {
        throw err;
      }
    }
  }
  // One-time intro migration for players created before intros existed: their
  // stored document has no seenIntros at all. Checked on the loaded document's
  // raw data (seenIntros has no Mongoose default, so a missing field stays
  // undefined), and only then the atomic $exists:false update runs — so it
  // costs nothing on ordinary requests, and two racing requests can't both
  // write it. Every intro whose trigger the player has already passed is
  // marked seen, so nobody gets old intros retroactively.
  if (state && state.toObject().seenIntros === undefined) {
    await PlayerState.updateOne(
      { clerkUserId: userId, seenIntros: { $exists: false } },
      { $set: { seenIntros: introsPassedAt(state.baseStageIndex), introsKnown: INTRO_IDS } }
    );
    state = await PlayerState.findOne({ clerkUserId: userId });
  }
  // Intros added later (the city ones, ...): for a player who already has
  // seenIntros, each intro not yet in introsKnown is reconciled once — marked
  // seen if its trigger stage is already built (same rule as above), and
  // recorded in introsKnown either way. $addToSet keeps two racing requests
  // harmless; the check on the loaded document keeps ordinary requests free.
  if (state && Array.isArray(state.seenIntros)) {
    const { fresh, passed } = newIntrosFor(state.toObject().introsKnown, state.baseStageIndex);
    if (fresh.length > 0) {
      await PlayerState.updateOne(
        { clerkUserId: userId },
        { $addToSet: { seenIntros: { $each: passed }, introsKnown: { $each: fresh } } }
      );
      state = await PlayerState.findOne({ clerkUserId: userId });
    }
  }
  if (state) {
    const rewardUpdates = {};
    state.missions.forEach((mission, index) => {
      const catalogTask = TASK_BY_KEY[mission.key];
      if (mission.done || !catalogTask) return;

      const resources = mission.resources || {};
      const catalogResources = catalogTask.resources || {};
      const rewardsMatch =
        mission.xp === catalogTask.xp &&
        resources.wood === catalogResources.wood &&
        resources.stone === catalogResources.stone &&
        resources.food === catalogResources.food;

      if (!rewardsMatch) {
        rewardUpdates[`missions.${index}.xp`] = catalogTask.xp;
        rewardUpdates[`missions.${index}.resources`] = catalogTask.resources;
      }
    });

    if (Object.keys(rewardUpdates).length > 0) {
      state = await PlayerState.findOneAndUpdate(
        { clerkUserId: userId },
        { $set: rewardUpdates },
        { returnDocument: 'after' }
      );
    }
  }
  return state;
}

// Grant every newly-earned achievement's reward exactly once. Reads the given
// state, works out which achievements are earned but not yet unlocked, and for
// each one does an atomic update guarded by unlockedAchievements: { $ne: id } —
// so even two concurrent requests can't grant the same reward twice. Returns
// the final state document (with any rewards applied) and the list of newly
// unlocked achievement ids, so the response can tell the client what to pop.
async function grantAchievements(userId, stateDoc) {
  let current = stateDoc;
  const unlocked = [];
  // Re-evaluate after each grant, because a reward's XP can push the player
  // over a level threshold that earns a further achievement in the same call.
  // Bounded: newlyEarned shrinks each pass, so this terminates.
  for (;;) {
    const earned = newlyEarned(current);
    if (earned.length === 0) break;
    const a = earned[0];
    const updated = await PlayerState.findOneAndUpdate(
      { clerkUserId: userId, unlockedAchievements: { $ne: a.id } },
      {
        $addToSet: { unlockedAchievements: a.id },
        $inc: {
          totalXp: a.reward.xp || 0,
          'resources.wood': a.reward.wood || 0,
          'resources.stone': a.reward.stone || 0,
          'resources.food': a.reward.food || 0,
        },
      },
      { returnDocument: 'after' }
    );
    if (!updated) {
      // Another request already granted this one; reload and continue.
      current = await PlayerState.findOne({ clerkUserId: userId });
      continue;
    }
    unlocked.push(a.id);
    current = updated;
  }
  return { state: current, unlocked };
}

// GET /api/state — fetch the current user's game state
router.get('/', async (req, res, next) => {
  try {
    const state = await getOrCreateState(req.userId);
    if (!state) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    res.json(state);
  } catch (err) {
    next(err);
  }
});

// A real calendar date, formatted YYYY-MM-DD. This only rejects fabricated
// non-date strings; how far from today a task may be is checked separately
// (TASK_DATE_RANGE_DAYS).
function isValidTaskDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

// POST /api/state/tasks — add a task to a day.
// Client sends only { key, date }; the server takes rewards from the catalog.
router.post('/tasks', async (req, res, next) => {
  try {
    const { key, date } = req.body;

    const catalogTask =
      typeof key === 'string' && Object.hasOwn(TASK_BY_KEY, key) ? TASK_BY_KEY[key] : undefined;
    if (!catalogTask) {
      return res.status(400).json({ error: 'Unknown task' });
    }
    if (!isValidTaskDate(date)) {
      return res.status(400).json({ error: 'Invalid date' });
    }
    // Within TASK_DATE_RANGE_DAYS of today, either way (plus time-zone slack)
    const addLimit = TASK_DATE_RANGE_DAYS + TIME_ZONE_SLACK_DAYS;
    if (Math.abs(daysBetween(date, utcTodayKey())) > addLimit) {
      return res.status(400).json({ error: 'Date out of range' });
    }

    // Ensure the state document exists, then atomically add the task only if
    // it isn't already present for that day — closes the race where two
    // simultaneous requests both see "not added yet" and both insert it.
    const existingState = await getOrCreateState(req.userId);
    if (!existingState) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const updated = await PlayerState.findOneAndUpdate(
      {
        clerkUserId: req.userId,
        missions: { $not: { $elemMatch: { key: catalogTask.key, date } } },
      },
      {
        $push: {
          missions: {
            id: Date.now(),
            date,
            key: catalogTask.key,
            name: catalogTask.name,
            icon: catalogTask.icon,
            xp: catalogTask.xp,
            resources: catalogTask.resources,
            done: false,
          },
        },
      },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(400).json({ error: 'Task already added for that day' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// POST /api/state/tasks/:id/complete — complete a task; server grants rewards
router.post('/tasks/:id/complete', async (req, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const state = await getOrCreateState(req.userId);
    if (!state) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const mission = state.missions.find((m) => m.id === taskId);
    if (!mission) {
      return res.status(404).json({ error: 'Task not found' });
    }
    if (mission.done) {
      return res.status(400).json({ error: 'Task already completed' });
    }

    // Only today's tasks and up to TASK_DATE_RANGE_DAYS back can be marked
    // done (plus time-zone slack); a future day's task waits for its day.
    // Stored dates are already valid keys; an odd legacy value is refused.
    if (!isValidTaskDate(mission.date)) {
      return res.status(400).json({ error: 'Date out of range' });
    }
    const daysFromToday = daysBetween(mission.date, utcTodayKey());
    if (daysFromToday > TIME_ZONE_SLACK_DAYS) {
      return res.status(400).json({ error: 'Future task cannot be completed' });
    }
    if (daysFromToday < -(TASK_DATE_RANGE_DAYS + TIME_ZONE_SLACK_DAYS)) {
      return res.status(400).json({ error: 'Date out of range' });
    }

    // Daily cap: count how many tasks for this same day are already done.
    // This is derived fresh each time (not a stored counter), so undoing a
    // completion (POST /uncomplete sets done back to false) automatically
    // frees up a slot for that day.
    const doneForDay = state.missions.filter(
      (m) => m.date === mission.date && m.done
    ).length;
    if (doneForDay >= MAX_COMPLETIONS_PER_DAY) {
      return res.status(400).json({ error: 'Daily completion limit reached' });
    }

    // Atomic: only flip done + grant rewards if it's still not done, and the
    // day's completion count is still under the cap, at the moment of the
    // write. Re-checking the cap here (via $expr) closes the race where two
    // concurrent completions both pass the pre-check above.
    const updated = await PlayerState.findOneAndUpdate(
      {
        clerkUserId: req.userId,
        missions: { $elemMatch: { id: taskId, done: false } },
        $expr: {
          $lt: [
            {
              $size: {
                $filter: {
                  input: '$missions',
                  as: 'm',
                  cond: { $and: [{ $eq: ['$$m.date', mission.date] }, { $eq: ['$$m.done', true] }] },
                },
              },
            },
            MAX_COMPLETIONS_PER_DAY,
          ],
        },
      },
      {
        $set: { 'missions.$.done': true },
        $inc: {
          totalXp: mission.xp || 0,
          'resources.wood': mission.resources?.wood || 0,
          'resources.stone': mission.resources?.stone || 0,
          'resources.food': mission.resources?.food || 0,
        },
      },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(400).json({ error: 'Task already completed' });
    }

    // --- Streak: count consecutive days with at least one completed task ---
    // The client sends its own local date so the streak follows the user's day.
    // Only a real YYYY-MM-DD date is accepted; anything else is treated as if
    // no date was sent.
    const today = isValidTaskDate(req.body?.date) ? req.body.date : null;
    if (today) {
      const last = updated.lastActiveDate;
      if (last !== today) {
        // First completion of a new day: update the streak
        if (last && daysBetween(today, last) === 1) {
          updated.streak = (updated.streak || 0) + 1; // consecutive day
        } else {
          updated.streak = 1; // first ever, or the chain was broken
        }
        updated.lastActiveDate = today;
        await updated.save();
      }
    }

    // Grant any achievements this completion (and its streak bump) earned.
    const { state: afterAch, unlocked } = await grantAchievements(req.userId, updated);
    res.json({ ...afterAch.toObject(), unlockedNow: unlocked });
  } catch (err) {
    next(err);
  }
});

// POST /api/state/tasks/:id/uncomplete — undo a completed task; server revokes rewards
router.post('/tasks/:id/uncomplete', async (req, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const state = await getOrCreateState(req.userId);
    if (!state) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const mission = state.missions.find((m) => m.id === taskId);
    if (!mission) {
      return res.status(404).json({ error: 'Task not found' });
    }
    if (!mission.done) {
      return res.status(400).json({ error: 'Task is not completed' });
    }

    // Revoke the task's XP/resources, then unwind (in reverse build order) any
    // built stage the player no longer qualifies for as a result — either its
    // resource cost is no longer covered or its level requirement is no
    // longer met. This mirrors /build's own checks, so undo is the exact
    // inverse of completing a task plus whatever building it paid for.
    let xp = Math.max(0, state.totalXp - (mission.xp || 0));
    const resources = {
      wood: state.resources.wood - (mission.resources?.wood || 0),
      stone: state.resources.stone - (mission.resources?.stone || 0),
      food: state.resources.food - (mission.resources?.food || 0),
    };
    let baseStageIndex = state.baseStageIndex;

    while (baseStageIndex >= 0) {
      const stage = BUILD_STAGES[baseStageIndex];
      const { level } = levelFromXp(xp);
      const noLongerQualifies =
        resources.wood < 0 ||
        resources.stone < 0 ||
        resources.food < 0 ||
        level < stage.requiredLevel;
      if (!noLongerQualifies) break;

      resources.wood += stage.cost.wood;
      resources.stone += stage.cost.stone;
      resources.food += stage.cost.food;
      baseStageIndex -= 1;
    }
    // Safety clamp — once baseStageIndex reaches -1 there's nothing left to
    // unwind, so this should already be non-negative.
    resources.wood = Math.max(0, resources.wood);
    resources.stone = Math.max(0, resources.stone);
    resources.food = Math.max(0, resources.food);

    // Atomic: only apply if the state is exactly what we read it as, so a
    // concurrent request (another undo, a build, a completion) can't race
    // this computation and leave the totals inconsistent.
    const updated = await PlayerState.findOneAndUpdate(
      {
        clerkUserId: req.userId,
        totalXp: state.totalXp,
        baseStageIndex: state.baseStageIndex,
        'resources.wood': state.resources.wood,
        'resources.stone': state.resources.stone,
        'resources.food': state.resources.food,
        missions: { $elemMatch: { id: taskId, done: true } },
      },
      {
        $set: {
          'missions.$[elem].done': false,
          totalXp: xp,
          'resources.wood': resources.wood,
          'resources.stone': resources.stone,
          'resources.food': resources.food,
          baseStageIndex,
        },
      },
      { returnDocument: 'after', arrayFilters: [{ 'elem.id': taskId }] }
    );

    if (!updated) {
      return res.status(409).json({ error: 'State changed, please retry' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/state/tasks/:id — remove a task (only if not completed)
router.delete('/tasks/:id', async (req, res, next) => {
  try {
    const taskId = Number(req.params.id);
    const state = await getOrCreateState(req.userId);
    if (!state) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const mission = state.missions.find((m) => m.id === taskId);
    if (!mission) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updated = await PlayerState.findOneAndUpdate(
      {
        clerkUserId: req.userId,
        missions: { $not: { $elemMatch: { id: taskId, done: true } } },
      },
      { $pull: { missions: { id: taskId } } },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(400).json({ error: 'Cannot remove a completed task' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// POST /api/state/intros/:id/seen — mark a story intro as watched (played to
// the end or skipped). Only known intro ids are accepted, and $addToSet keeps
// it idempotent. Touches nothing but seenIntros: intros never affect XP,
// resources, building or achievements.
router.post('/intros/:id/seen', async (req, res, next) => {
  try {
    const introId = req.params.id;
    if (typeof introId !== 'string' || !INTRO_IDS.includes(introId)) {
      return res.status(400).json({ error: 'Unknown intro' });
    }

    const state = await getOrCreateState(req.userId);
    if (!state) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const updated = await PlayerState.findOneAndUpdate(
      { clerkUserId: req.userId },
      { $addToSet: { seenIntros: introId } },
      { returnDocument: 'after' }
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// POST /api/state/build — build the next stage; server checks level & resources
router.post('/build', async (req, res, next) => {
  try {
    const state = await getOrCreateState(req.userId);
    if (!state) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const nextStage = BUILD_STAGES[state.baseStageIndex + 1];
    if (!nextStage) {
      return res.status(400).json({ error: 'Base fully built' });
    }

    const { level } = levelFromXp(state.totalXp);
    if (level < nextStage.requiredLevel) {
      return res.status(400).json({ error: 'Level too low' });
    }
    if (
      state.resources.wood < nextStage.cost.wood ||
      state.resources.stone < nextStage.cost.stone ||
      state.resources.food < nextStage.cost.food
    ) {
      return res.status(400).json({ error: 'Not enough resources' });
    }

    // Atomic: the filter re-checks stage/level/resources at write time, so a
    // second request racing this one (e.g. two parallel /build calls) can't
    // both pass — only one matches and pays the cost.
    const updated = await PlayerState.findOneAndUpdate(
      {
        clerkUserId: req.userId,
        baseStageIndex: state.baseStageIndex,
        totalXp: { $gte: minXpForLevel(nextStage.requiredLevel) },
        'resources.wood': { $gte: nextStage.cost.wood },
        'resources.stone': { $gte: nextStage.cost.stone },
        'resources.food': { $gte: nextStage.cost.food },
      },
      {
        $inc: {
          'resources.wood': -nextStage.cost.wood,
          'resources.stone': -nextStage.cost.stone,
          'resources.food': -nextStage.cost.food,
          baseStageIndex: 1,
        },
      },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(400).json({ error: 'Build conditions no longer met' });
    }
    // Grant any achievements this build earned (first building, base complete, …).
    const { state: afterAch, unlocked } = await grantAchievements(req.userId, updated);
    res.json({ ...afterAch.toObject(), unlockedNow: unlocked });
  } catch (err) {
    next(err);
  }
});

// POST /api/state/new-cycle — start the game over from the camp, once every
// building stands. Takes nothing from the body: the server checks on its own
// that the game is complete, and the reset is a single atomic update that
// matches only while it still is (so two racing requests reset once, and a
// player who isn't finished gets 400).
// Reset: XP, resources, buildings, tasks, streak, achievements, the
// companion's chat and the seen intros (so the story starts again with
// medieval_awakening). Kept: clerkUserId, introsKnown (so the intro
// migration doesn't mark the new round's intros seen), and cycle, which
// goes up by one (a document from before cycle existed counts as cycle 1).
const LAST_STAGE_INDEX = BUILD_STAGES.length - 1;
router.post('/new-cycle', async (req, res, next) => {
  try {
    const state = await getOrCreateState(req.userId);
    if (!state) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    if (state.baseStageIndex !== LAST_STAGE_INDEX) {
      return res.status(400).json({ error: 'Game not completed' });
    }

    // An update pipeline, so cycle can default to 1 on documents without it;
    // the reset values are $literal so nothing in them is read as an
    // expression.
    const updated = await PlayerState.findOneAndUpdate(
      { clerkUserId: req.userId, baseStageIndex: LAST_STAGE_INDEX },
      [
        {
          $set: {
            totalXp: { $literal: 0 },
            resources: { $literal: { wood: 0, stone: 0, food: 0 } },
            baseStageIndex: { $literal: -1 },
            missions: { $literal: [] },
            streak: { $literal: 0 },
            lastActiveDate: { $literal: null },
            unlockedAchievements: { $literal: [] },
            chatHistory: { $literal: [] },
            seenIntros: { $literal: [] },
            cycle: { $add: [{ $ifNull: ['$cycle', 1] }, 1] },
          },
        },
      ],
      // Mongoose 9 accepts an update pipeline only when asked to
      { returnDocument: 'after', updatePipeline: true }
    );

    if (!updated) {
      return res.status(400).json({ error: 'Game not completed' });
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
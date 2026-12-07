const mongoose = require('mongoose');

// One document per user holds their entire game state.
// clerkUserId ties the document to the authenticated Clerk user.
const playerStateSchema = new mongoose.Schema(
  {
    clerkUserId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    totalXp: { type: Number, default: 0 },
    resources: {
      wood: { type: Number, default: 0 },
      stone: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
    },
    baseStageIndex: { type: Number, default: -1 },
    // Tasks are stored as a flexible array; shape matches the frontend
    missions: { type: Array, default: [] },
    // Streak: consecutive days with at least one completed task
    streak: { type: Number, default: 0 },
    // The user's local date (YYYY-MM-DD) of the last completed task
    lastActiveDate: { type: String, default: null },
    // Persisted AI companion conversation. Each entry is { role, content, ts }
    // where role is 'user' or 'assistant'. Trimmed to the most recent messages
    // by the assistant route so the document and prompt size stay bounded.
    chatHistory: { type: Array, default: [] },
    // Ids of achievements already earned AND rewarded. Each is granted once;
    // once its id is here the reward is never granted again (no undo/redo farm).
    unlockedAchievements: { type: [String], default: [] },
    // Ids of story intros the player has watched to the end or skipped
    // (see data/intros.js). `default: undefined` on purpose: a Mongoose array
    // otherwise defaults to [] even when the field is missing from the stored
    // document, which would make documents from before intros existed look
    // like brand-new players. getOrCreateState creates new players with [] and
    // migrates older documents (field missing) once.
    seenIntros: { type: [String], default: undefined },
    // Intro ids this player's seenIntros has been reconciled against: when
    // new intros are added (e.g. the city ones), getOrCreateState marks the
    // ones the player has already passed as seen, once, and records them
    // here. Missing on documents from before this field existed (treated as
    // knowing the original medieval intros) — no Mongoose default, for the
    // same reason as seenIntros.
    // The cycle reset (POST /api/state/new-cycle) empties seenIntros but
    // leaves introsKnown alone, so this migration doesn't mark the reset
    // player's intros as seen again.
    introsKnown: { type: [String], default: undefined },
    // Which round of the game this is: 1 for the first, +1 each time a
    // player who has built everything starts a new cycle. Never reset.
    cycle: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlayerState', playerStateSchema);
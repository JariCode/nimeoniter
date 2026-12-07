// Achievement definitions — the backend is the source of truth for rewards.

// Each achievement is earned once: when its condition is first met, the server
// grants the reward and records the id in PlayerState.unlockedAchievements so
// it can never be granted again (no farming by undo/redo). stats is:
//   { tasksDone, level, buildingsBuilt, buildingsTotal, streak }

const { BUILD_STAGES, levelFromXp } = require('./gameConfig');

const ACHIEVEMENTS = [

  // --- Total tasks completed ---

  { id: 'first_task', icon: '✅', title: 'First Step', desc: 'Complete your first task',
    reward: { xp: 15, wood: 1, stone: 1, food: 1 },
    check: (s) => s.tasksDone >= 1 },

  { id: 'tasks_10', icon: '📋', title: 'Getting Things Done', desc: 'Complete 10 tasks',
    reward: { xp: 30, wood: 3, stone: 3, food: 3 },
    check: (s) => s.tasksDone >= 10 },

  { id: 'tasks_25', icon: '📌', title: 'Momentum', desc: 'Complete 25 tasks',
    reward: { xp: 60, wood: 6, stone: 6, food: 6 },
    check: (s) => s.tasksDone >= 25 },

  { id: 'tasks_50', icon: '🏅', title: 'Relentless', desc: 'Complete 50 tasks',
    reward: { xp: 150, wood: 8, stone: 8, food: 8 },
    check: (s) => s.tasksDone >= 50 },

  { id: 'tasks_75', icon: '🏆', title: 'Driven', desc: 'Complete 75 tasks',
    reward: { xp: 250, wood: 10, stone: 10, food: 10 },
    check: (s) => s.tasksDone >= 75 },

  { id: 'tasks_100', icon: '🎖️', title: 'Centurion', desc: 'Complete 100 tasks',
    reward: { xp: 400, wood: 12, stone: 12, food: 12 },
    check: (s) => s.tasksDone >= 100 },

  { id: 'tasks_150', icon: '🪖', title: 'Persistent', desc: 'Complete 150 tasks',
    reward: { xp: 600, wood: 18, stone: 18, food: 18 },
    check: (s) => s.tasksDone >= 150 },

  { id: 'tasks_250', icon: '⚙️', title: 'Machine', desc: 'Complete 250 tasks',
    reward: { xp: 800, wood: 15, stone: 15, food: 15 },
    check: (s) => s.tasksDone >= 250 },

  { id: 'tasks_350', icon: '🛠️', title: 'Factory', desc: 'Complete 350 tasks',
    reward: { xp: 1000, wood: 24, stone: 24, food: 24 },
    check: (s) => s.tasksDone >= 350 },

  { id: 'tasks_500', icon: '🏆', title: 'Untiring', desc: 'Complete 500 tasks',
    reward: { xp: 1200, wood: 27, stone: 27, food: 27 },
    check: (s) => s.tasksDone >= 500 },

  { id: 'tasks_750', icon: '⛓️', title: 'Ironclad', desc: 'Complete 750 tasks',
    reward: { xp: 1500, wood: 27, stone: 27, food: 27 },
    check: (s) => s.tasksDone >= 750 },

  { id: 'tasks_1000', icon: '🏛️', title: 'Millennium', desc: 'Complete 1000 tasks',
    reward: { xp: 1800, wood: 27, stone: 27, food: 27 },
    check: (s) => s.tasksDone >= 1000 },

  { id: 'tasks_1500', icon: '🦾', title: 'Juggernaut', desc: 'Complete 1500 tasks',
    reward: { xp: 2200, wood: 27, stone: 27, food: 27 },
    check: (s) => s.tasksDone >= 1500 },

  { id: 'tasks_2000', icon: '🐎', title: 'Workhorse', desc: 'Complete 2000 tasks',
    reward: { xp: 2500, wood: 27, stone: 27, food: 27 },
    check: (s) => s.tasksDone >= 2000 },

  { id: 'tasks_3000', icon: '⛰️', title: 'Titan', desc: 'Complete 3000 tasks',
    reward: { xp: 3000, wood: 27, stone: 27, food: 27 },
    check: (s) => s.tasksDone >= 3000 },

  { id: 'tasks_4000', icon: '🌋', title: 'Colossus', desc: 'Complete 4000 tasks',
    reward: { xp: 3500, wood: 27, stone: 27, food: 27 },
    check: (s) => s.tasksDone >= 4000 },

  { id: 'tasks_5000', icon: '💎', title: 'Unbreakable', desc: 'Complete 5000 tasks',
    reward: { xp: 4000, wood: 27, stone: 27, food: 27 },
    check: (s) => s.tasksDone >= 5000 },

  // --- Level ---

  { id: 'level_5', icon: '⭐', title: 'Survivor', desc: 'Reach level 5',
    reward: { xp: 40, wood: 5, stone: 5, food: 5 },
    check: (s) => s.level >= 5 },

  { id: 'level_10', icon: '🌟', title: 'Veteran', desc: 'Reach level 10',
    reward: { xp: 400, wood: 8, stone: 8, food: 8 },
    check: (s) => s.level >= 10 },

  { id: 'level_15', icon: '💫', title: 'Hardened', desc: 'Reach level 15',
    reward: { xp: 600, wood: 25, stone: 25, food: 25 },
    check: (s) => s.level >= 15 },

  { id: 'level_20', icon: '👑', title: 'Legend', desc: 'Reach level 20',
    reward: { xp: 800, wood: 45, stone: 45, food: 45 },
    check: (s) => s.level >= 20 },

  { id: 'level_30', icon: '🛡️', title: 'Champion', desc: 'Reach level 30',
    reward: { xp: 1200, wood: 60, stone: 60, food: 60 },
    check: (s) => s.level >= 30 },

  { id: 'level_40', icon: '⚔️', title: 'Myth', desc: 'Reach level 40',
    reward: { xp: 1600, wood: 120, stone: 120, food: 120 },
    check: (s) => s.level >= 40 },

  { id: 'level_50', icon: '🚀', title: 'Ascendant', desc: 'Reach level 50',
    reward: { xp: 2000, wood: 200, stone: 200, food: 200 },
    check: (s) => s.level >= 50 },

  { id: 'level_60', icon: '🗡️', title: 'Warlord', desc: 'Reach level 60',
    reward: { xp: 2400, wood: 200, stone: 200, food: 200 },
    check: (s) => s.level >= 60 },

  { id: 'level_70', icon: '🔱', title: 'Immortal', desc: 'Reach level 70',
    reward: { xp: 2800, wood: 200, stone: 200, food: 200 },
    check: (s) => s.level >= 70 },

  { id: 'level_80', icon: '🌌', title: 'Transcendent', desc: 'Reach level 80',
    reward: { xp: 3200, wood: 200, stone: 200, food: 200 },
    check: (s) => s.level >= 80 },

  // --- Building ---

  { id: 'first_build', icon: '🔨', title: 'Foundations', desc: 'Build your first structure',
    reward: { xp: 20, wood: 1, stone: 1, food: 1 },
    check: (s) => s.buildingsBuilt >= 1 },

  { id: 'build_2', icon: '⛺', title: 'Shelter', desc: 'Build 2 structures',
    reward: { xp: 100, wood: 1, stone: 1, food: 1 },
    check: (s) => s.buildingsBuilt >= 2 },

  { id: 'build_4', icon: '🏘️', title: 'Settler', desc: 'Build 4 structures',
    reward: { xp: 200, wood: 4, stone: 4, food: 4 },
    check: (s) => s.buildingsBuilt >= 4 },

  { id: 'build_6', icon: '🪵', title: 'Outpost', desc: 'Build 6 structures',
    reward: { xp: 500, wood: 4, stone: 4, food: 4 },
    check: (s) => s.buildingsBuilt >= 6 },

  { id: 'build_8', icon: '🏕️', title: 'Homestead', desc: 'Build 8 structures',
    reward: { xp: 800, wood: 80, stone: 80, food: 80 },
    check: (s) => s.buildingsBuilt >= 8 },

  { id: 'build_10', icon: '🏰', title: 'Village', desc: 'Build 10 structures',
    reward: { xp: 1000, wood: 80, stone: 80, food: 80 },
    check: (s) => s.buildingsBuilt >= 10 },

  { id: 'build_12', icon: '🏡', title: 'Town', desc: 'Build 12 structures',
    reward: { xp: 1200, wood: 120, stone: 120, food: 120 },
    check: (s) => s.buildingsBuilt >= 12 },

  { id: 'build_14', icon: '🏙️', title: 'Skyline', desc: 'Build 14 structures',
    reward: { xp: 1500, wood: 120, stone: 120, food: 120 },
    check: (s) => s.buildingsBuilt >= 14 },

  { id: 'build_16', icon: '🌆', title: 'Metropolis', desc: 'Build 16 structures',
    reward: { xp: 1800, wood: 260, stone: 260, food: 260 },
    check: (s) => s.buildingsBuilt >= 16 },

  { id: 'build_18', icon: '🛸', title: 'Launch Site', desc: 'Build 18 structures',
    reward: { xp: 2200, wood: 260, stone: 260, food: 260 },
    check: (s) => s.buildingsBuilt >= 18 },

  { id: 'build_20', icon: '🛰️', title: 'Orbital Hub', desc: 'Build 20 structures',
    reward: { xp: 2600, wood: 360, stone: 360, food: 360 },
    check: (s) => s.buildingsBuilt >= 20 },

  { id: 'build_22', icon: '🌠', title: 'Starport', desc: 'Build 22 structures',
    reward: { xp: 2900, wood: 360, stone: 360, food: 360 },
    check: (s) => s.buildingsBuilt >= 22 },

  { id: 'base_complete', icon: '🛰️', title: 'Space Station', desc: 'Build your entire space station',
    reward: { xp: 3200, wood: 500, stone: 500, food: 500 },
    check: (s) => s.buildingsTotal > 0 && s.buildingsBuilt >= s.buildingsTotal },

  // --- Streak (consecutive days with a completed task) ---

  { id: 'streak_3', icon: '🔥', title: 'Consistent', desc: 'Reach a 3-day streak',
    reward: { xp: 25, wood: 3, stone: 3, food: 3 },
    check: (s) => s.streak >= 3 },

  { id: 'streak_7', icon: '🔥', title: 'Dedicated', desc: 'Reach a 7-day streak',
    reward: { xp: 50, wood: 7, stone: 7, food: 7 },
    check: (s) => s.streak >= 7 },

  { id: 'streak_14', icon: '🔥', title: 'Unbroken', desc: 'Reach a 14-day streak',
    reward: { xp: 300, wood: 14, stone: 14, food: 14 },
    check: (s) => s.streak >= 14 },

  { id: 'streak_30', icon: '🔥', title: 'Unstoppable', desc: 'Reach a 30-day streak',
    reward: { xp: 600, wood: 30, stone: 30, food: 30 },
    check: (s) => s.streak >= 30 },

  { id: 'streak_45', icon: '🔥', title: 'Flamekeeper', desc: 'Reach a 45-day streak',
    reward: { xp: 900, wood: 45, stone: 45, food: 45 },
    check: (s) => s.streak >= 45 },

  { id: 'streak_60', icon: '🔥', title: 'Relentless Spirit', desc: 'Reach a 60-day streak',
    reward: { xp: 1200, wood: 60, stone: 60, food: 60 },
    check: (s) => s.streak >= 60 },

  { id: 'streak_75', icon: '🔥', title: 'Unyielding', desc: 'Reach a 75-day streak',
    reward: { xp: 1500, wood: 75, stone: 75, food: 75 },
    check: (s) => s.streak >= 75 },

  { id: 'streak_100', icon: '🔥', title: 'Eternal Flame', desc: 'Reach a 100-day streak',
    reward: { xp: 2000, wood: 100, stone: 100, food: 100 },
    check: (s) => s.streak >= 100 },

  { id: 'streak_150', icon: '🔥', title: 'Wildfire', desc: 'Reach a 150-day streak',
    reward: { xp: 2500, wood: 100, stone: 100, food: 100 },
    check: (s) => s.streak >= 150 },

  { id: 'streak_200', icon: '🔥', title: 'Inferno', desc: 'Reach a 200-day streak',
    reward: { xp: 3000, wood: 100, stone: 100, food: 100 },
    check: (s) => s.streak >= 200 },

  { id: 'streak_365', icon: '🔥', title: 'Undying', desc: 'Reach a 365-day streak',
    reward: { xp: 4000, wood: 100, stone: 100, food: 100 },
    check: (s) => s.streak >= 365 },

];

// Given a player state document, work out the stats an achievement checks.

function statsFromState(state) {

  const doneCount = Array.isArray(state.missions)
    ? state.missions.filter((m) => m.done).length
    : 0;

  return {
    tasksDone: doneCount,
    level: levelFromXp(state.totalXp || 0).level,
    buildingsBuilt: (state.baseStageIndex ?? -1) + 1,
    buildingsTotal: BUILD_STAGES.length,
    streak: state.streak || 0,
  };
}

// Returns the list of achievements newly earned but NOT yet unlocked, given a
// state. Does not mutate anything — the caller decides how to grant.

function newlyEarned(state) {

  const already = new Set(state.unlockedAchievements || []);
  const stats = statsFromState(state);

  return ACHIEVEMENTS.filter((a) => !already.has(a.id) && a.check(stats));
}

// Display-only view of the achievements (no check functions) — safe to send as
// JSON to the frontend so the achievement list lives in ONE place: here.

const ACHIEVEMENTS_PUBLIC = ACHIEVEMENTS.map(({ id, icon, title, desc, reward }) => ({
  id, icon, title, desc, reward,
}));

module.exports = { ACHIEVEMENTS, ACHIEVEMENTS_PUBLIC, statsFromState, newlyEarned };
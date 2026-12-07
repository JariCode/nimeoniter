const express = require('express');
const { BUILD_STAGES } = require('../data/gameConfig');
const { TASK_CATALOG } = require('../data/taskCatalog');
const { ACHIEVEMENTS_PUBLIC } = require('../data/achievements');
const { INTROS } = require('../data/intros');

const router = express.Router();

// Public game rules the frontend needs for display.
// No auth required — same for everyone, not sensitive.
router.get('/', (req, res) => {
  res.json({
    taskCatalog: TASK_CATALOG,
    buildStages: BUILD_STAGES,
    achievements: ACHIEVEMENTS_PUBLIC,
    // Story intros: id, world and the build stage that triggers each one
    // (null = game start). Scenes and captions live in the frontend.
    intros: INTROS,
  });
});

module.exports = router;
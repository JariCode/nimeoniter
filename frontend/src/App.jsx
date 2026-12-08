import { useState, useEffect, useRef, useCallback } from 'react';
import { useUser, useAuth, UserButton } from '@clerk/react';
import Landing from './components/Landing/Landing';
import Header from './components/Header/Header';
import EnergyBar from './components/EnergyBar/EnergyBar';
import DailyProgress from './components/DailyProgress/DailyProgress';
import DayNav from './components/DayNav/DayNav';
import MissionList from './components/MissionList/MissionList';
import AddTask from './components/AddTask/AddTask';
import ResourceBar from './components/ResourceBar/ResourceBar';
import BaseStatus from './components/BaseStatus/BaseStatus';
import BaseLoading from './components/BaseLoading/BaseLoading';
import LevelUp from './components/LevelUp/LevelUp';
import WorldComplete from './components/WorldComplete/WorldComplete';
import Achievement from './components/Achievement/Achievement';
import Notice from './components/Notice/Notice';
import Assistant from './components/Assistant/Assistant';
import RotateNotice from './components/RotateNotice/RotateNotice';
import { useIsPortraitPhone } from './components/RotateNotice/useIsPortraitPhone';
import Intro from './components/Intro/Intro';
import Finale from './components/Intro/Finale';
import FinaleChoice from './components/Intro/FinaleChoice';
import CycleConfirm from './components/Intro/CycleConfirm';
import CycleScreen from './components/Intro/CycleScreen';
import { INTRO_CONTENT, TEST_INTRO, TEST_ENDING } from './data/intros';
import { currentWorldFromBuilt } from './data/world';
import { todayKey, isFutureDay } from './data/dateUtils';

// Shown when the backend refuses a task's date as too far from today.
const DATE_RANGE_NOTICE = {
  message: 'Tasks can only be planned within 7 days of today, and completed up to 7 days back.',
  icon: '📅',
};

// Shown when a future day's task is clicked (or the backend refuses it).
const FUTURE_TASK_NOTICE = {
  message: "You can't complete a task before its day.",
  icon: '⏳',
};
import { getHoliday } from './data/holiday';
import { getTimeOfDay } from './data/timeOfDay';
import { fetchConfig, fetchState, addTaskApi, completeTaskApi, uncompleteTaskApi, removeTaskApi, buildApi, askAssistantApi, fetchAssistantHistory, markIntroSeenApi, newCycleApi } from './lib/api';
import './App.css';

function levelFromXp(xp) {
  let level = 1;
  let consumed = 0;
  while (xp >= consumed + xpForLevel(level)) {
    consumed += xpForLevel(level);
    level += 1;
  }
  return { level, xpIntoLevel: xp - consumed, xpForNext: xpForLevel(level) };
}

function xpForLevel(lvl) {
  return lvl * 100;
}

// How fast the companion's reply appears, in milliseconds per word
const REVEAL_WORD_MS = 70;
// A building's pop-in animation, and the pause before a building held back
// by a story intro pops in once the intro has closed (so its growth is seen
// in full, not behind the intro's fade).
const POP_MS = 900;
const POP_PAUSE_MS = 700;

function App() {
  // Check Clerk authentication status
  const { isLoaded, isSignedIn } = useUser();
  const hasLoadedOnce = useRef(false);
  // This ref intentionally tracks Clerk's transient loading state without a render.
  // eslint-disable-next-line react-hooks/refs
  if (isLoaded) hasLoadedOnce.current = true;

  // Landing shows first; the start button switches to the game
  const [started, setStarted] = useState(false);

  const [totalXp, setTotalXp] = useState(0);
  const [resources, setResources] = useState({ wood: 0, stone: 0, food: 0 });
  const [baseStageIndex, setBaseStageIndex] = useState(-1);
  const [justBuilt, setJustBuilt] = useState(null); // key of the building just built, for the pop animation
  const [gain, setGain] = useState(null); // { wood, stone, food } just earned, for the resource pop
  const [missions, setMissions] = useState([]);

  // Auth token getter for backend calls
  const { getToken } = useAuth();

  // Task catalog and build stages come from the backend (single source of truth)
  const [taskCatalog, setTaskCatalog] = useState([]);
  const [buildStages, setBuildStages] = useState([]);
  // Achievement display data (id -> {icon,title,desc,reward}) from the backend
  const [achievementsById, setAchievementsById] = useState({});
  const [streak, setStreak] = useState(0);
  // Story intros: their triggers come from the backend config; seenIntros is
  // the player's saved list (null until the state has loaded).
  const [introTriggers, setIntroTriggers] = useState([]);
  const [seenIntros, setSeenIntros] = useState(null);
  // For the ending: how many achievements the player has (the credits'
  // stats) and which cycle of the game this is.
  const [unlockedCount, setUnlockedCount] = useState(0);
  const [cycle, setCycle] = useState(1);

  // AI assistant: whether the chat is open, the saved conversation, whether a
  // request is in flight, and how far the newest reply has been revealed.
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantHistory, setAssistantHistory] = useState([]);
  const [assistantBusy, setAssistantBusy] = useState(false);
  // The newest reply appears word by word ({ shown, total } words, or null
  // when nothing is being revealed); the figure's mouth moves only meanwhile.
  const [assistantReveal, setAssistantReveal] = useState(null);
  const revealTimerRef = useRef(null);
  const assistantSpeaking = assistantReveal !== null;
  // True once the player's saved state has come back from the backend on the
  // initial load — distinguishes "not loaded yet" from a real new player who
  // has 0 missions and 0 XP.
  const [stateLoaded, setStateLoaded] = useState(false);

  // Apply a state object returned by the backend
  function applyState(data) {
    setStreak(data.streak ?? 0);
    setTotalXp(data.totalXp ?? 0);
    setResources(data.resources ?? { wood: 0, stone: 0, food: 0 });
    setBaseStageIndex(data.baseStageIndex ?? -1);
    setMissions(Array.isArray(data.missions) ? data.missions : []);
    setSeenIntros(Array.isArray(data.seenIntros) ? data.seenIntros : null);
    setUnlockedCount(Array.isArray(data.unlockedAchievements) ? data.unlockedAchievements.length : 0);
    setCycle(typeof data.cycle === 'number' ? data.cycle : 1);
  }

  // Load config once, and the player's state on sign-in. The backend runs
  // on Render's free tier, which cold-starts after idling — the first
  // request can take tens of seconds instead of failing outright, but a
  // request can also genuinely fail while the server is spinning up. Retry
  // on failure instead of leaving the app blank until the player refreshes.
  const hasLoaded = useRef(false);
  const loadInFlight = useRef(false); // guards against overlapping retry attempts
  useEffect(() => {
    if (!isSignedIn || hasLoaded.current) return;

    async function load() {
      if (loadInFlight.current) return;
      loadInFlight.current = true;
      try {
        const config = await fetchConfig();
        setTaskCatalog(config.taskCatalog || []);
        setBuildStages(config.buildStages || []);
        setIntroTriggers(config.intros || []);
        setAchievementsById(
          Object.fromEntries((config.achievements || []).map((a) => [a.id, a]))
        );
        const token = await getToken();
        const data = await fetchState(token);
        applyState(data);
        setStateLoaded(true);

        // Seed the level-up baseline from the state we just loaded, so a
        // returning player's existing level doesn't trigger a level-up popup
        // on sign-in. Achievements are granted by the backend, so there is
        // nothing to seed for them here.
        prevLevel.current = levelFromXp(data.totalXp ?? 0).level;

        // Only mark the load as done once it actually succeeded — this is
        // what lets a failed attempt below retry instead of getting stuck.
        hasLoaded.current = true;
        loadInFlight.current = false;
      } catch (err) {
        console.error('Load failed:', err);
        // Most likely the backend cold-starting — wait a moment and try
        // again. hasLoaded.current is still false, so this keeps retrying
        // until fetchConfig/fetchState succeed.
        loadInFlight.current = false;
        setTimeout(load, 3000);
      }
    }

    load();
  }, [isSignedIn, getToken]);

  // Track whether the initial load is taking long enough that it's likely
  // a Render cold start, so BaseLoading can show an explanatory message
  // instead of just a bare spinner. Only relevant for the very first load
  // (!stateLoaded) — later fetches (build, completing a task) don't touch
  // this.
  const [wakingUp, setWakingUp] = useState(false);
  useEffect(() => {
    if (!isSignedIn || stateLoaded) return undefined;
    const t = setTimeout(() => setWakingUp(true), 3500);
    return () => {
      clearTimeout(t);
      setWakingUp(false);
    };
  }, [isSignedIn, stateLoaded]);

  // Which day the user is currently viewing
  const [selectedDate, setSelectedDate] = useState(todayKey());

  // Level-up detection
  const [levelUpShown, setLevelUpShown] = useState(null);
  const prevLevel = useRef(1);
  // Stable reference: LevelUp's auto-dismiss effect depends on this prop, so
  // a new function identity on every render would keep resetting its timer.
  const dismissLevelUp = useCallback(() => setLevelUpShown(null), []);

  // World-complete detection: shown once, right when the just-built stage is
  // the last stage of its world (e.g. building the wall finishes world 1).
  const [worldCompleteShown, setWorldCompleteShown] = useState(false);
  const dismissWorldComplete = useCallback(() => setWorldCompleteShown(false), []);

  // Is `key` the last stage belonging to its own world? Used right after a
  // build to detect "the world we were building just got finished".
  function isWorldFinalStage(stages, key) {
    const stage = stages.find((s) => s.key === key);
    if (!stage) return false;
    const sameWorld = stages.filter((s) => s.world === stage.world);
    return sameWorld[sameWorld.length - 1]?.key === key;
  }

  // Achievements are granted by the backend, which returns the ids newly
  // unlocked by a completion/build in its `unlockedNow` field. We queue those
  // ids and show them one popup at a time.
  const [achievementShown, setAchievementShown] = useState(null);
  const [achievementQueue, setAchievementQueue] = useState([]);
  const dismissAchievement = useCallback(() => setAchievementShown(null), []);

  // Enqueue any ids the backend says were just unlocked (looked up for display).
  function queueUnlocked(unlockedNow) {
    if (!Array.isArray(unlockedNow) || unlockedNow.length === 0) return;
    const items = unlockedNow
      .map((id) => achievementsById[id])
      .filter(Boolean);
    if (items.length) setAchievementQueue((q) => [...q, ...items]);
  }

  // Small dark-themed notice for backend errors the player should see
  // (e.g. the daily completion limit), instead of a silent console.error.
  // Holds { message, icon }.
  const [noticeShown, setNoticeShown] = useState(null);
  const dismissNotice = useCallback(() => setNoticeShown(null), []);

  // Stops the word-by-word reveal (and with it the mouth).
  const stopReveal = useCallback(() => {
    clearInterval(revealTimerRef.current);
    revealTimerRef.current = null;
    setAssistantReveal(null);
  }, []);

  // Reveal the newest reply one word at a time. Display only: the whole reply
  // is already in the history (and saved by the backend) before this starts.
  const startReveal = useCallback((text) => {
    stopReveal();
    const total = (text || '').trim().split(/\s+/).filter(Boolean).length;
    if (total <= 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let shown = 1;
    setAssistantReveal({ shown, total });
    revealTimerRef.current = setInterval(() => {
      shown += 1;
      if (shown >= total) {
        stopReveal();
      } else {
        setAssistantReveal({ shown, total });
      }
    }, REVEAL_WORD_MS);
  }, [stopReveal]);

  useEffect(() => () => clearInterval(revealTimerRef.current), []);

  // Send one turn to the companion and fold the reply into the saved chat. The
  // backend is authoritative: it reads the saved state, returns text only, and
  // persists the conversation — this never touches XP, resources or buildings.
  const talkToAssistant = useCallback(async (mode, question) => {
    // A new turn ends any reply still being revealed
    stopReveal();
    setAssistantBusy(true);
    // Optimistically show the player's own turn right away for typed questions.
    if (mode === 'question' && question) {
      setAssistantHistory((h) => [...h, { role: 'user', content: question }]);
    }
    try {
      const token = await getToken();
      const data = await askAssistantApi(token, mode, question, getHoliday(), todayKey(), getTimeOfDay());
      // The backend returns the authoritative, trimmed history including this
      // turn — use it as the source of truth for what to show.
      if (Array.isArray(data.history)) {
        setAssistantHistory(data.history);
      } else if (data.message) {
        setAssistantHistory((h) => [...h, { role: 'assistant', content: data.message }]);
      }
      startReveal(data.message);
    } catch (err) {
      console.error('Assistant failed:', err);
      const message = err.message === 'Assistant is resting. Try again in a little while.'
        ? err.message
        : "The signal's gone quiet. Try me again in a moment.";
      setAssistantHistory((h) => [...h, { role: 'assistant', content: message }]);
      startReveal(message);
    } finally {
      setAssistantBusy(false);
    }
  }, [getToken, stopReveal, startReveal]);

   // Open the chat (only by the player's click) and load the saved chat.
  // The first open in this browser tab session also greets.
  const openAssistant = useCallback(async () => {
    setAssistantOpen(true);
    try {
      const token = await getToken();
      const data = await fetchAssistantHistory(token);
      if (Array.isArray(data.history)) setAssistantHistory(data.history);
    } catch (err) {
      console.error('Assistant history failed:', err);
    }
    if (sessionStorage.getItem('nimeoniter_greeted') !== '1') {
      sessionStorage.setItem('nimeoniter_greeted', '1');
      talkToAssistant('greeting');
    }
  }, [getToken, talkToAssistant]);

  async function addTask(task) {
    try {
      const token = await getToken();
      const data = await addTaskApi(token, task.key, selectedDate);
      applyState(data);
    } catch (err) {
      console.error('Add task failed:', err);
      if (err.message === 'Date out of range') {
        setNoticeShown(DATE_RANGE_NOTICE);
      }
    }
  }

  async function completeMission(id) {
    const mission = missions.find((m) => m.id === id);
    if (!mission) return;

    // Already done: clicking again undoes it and revokes the rewards
    if (mission.done) {
      try {
        const token = await getToken();
        const data = await uncompleteTaskApi(token, id);
        applyState(data);
      } catch (err) {
        console.error('Uncomplete task failed:', err);
      }
      return;
    }

    // Show the resource gain pop immediately for responsiveness
    const gainId = Date.now();
    setGain({
      wood: mission.resources?.wood || 0,
      stone: mission.resources?.stone || 0,
      food: mission.resources?.food || 0,
      id: gainId,
    });
    setTimeout(() => setGain((cur) => (cur && cur.id === gainId ? null : cur)), 900);

    // The backend grants the rewards and returns the authoritative state
    try {
      const token = await getToken();
      const data = await completeTaskApi(token, id, todayKey());
      applyState(data);
      queueUnlocked(data.unlockedNow);
    } catch (err) {
      console.error('Complete task failed:', err);
      if (err.message === 'Daily completion limit reached') {
        setNoticeShown({ message: "Today's quota of 30 tasks is done. Rest up, more awaits tomorrow.", icon: '🌙' });
      } else if (err.message === 'Date out of range') {
        setNoticeShown(DATE_RANGE_NOTICE);
      } else if (err.message === 'Future task cannot be completed') {
        setNoticeShown(FUTURE_TASK_NOTICE);
      }
    }
  }

  async function removeMission(id) {
    try {
      const token = await getToken();
      const data = await removeTaskApi(token, id);
      applyState(data);
    } catch (err) {
      console.error('Remove task failed:', err);
      if (err.message === 'Cannot remove a completed task') {
        setNoticeShown({ message: "A completed task can't be removed. Undo it first if you want to remove it.", icon: '🔒' });
      }
    }
  }

  const { level, xpIntoLevel, xpForNext } = levelFromXp(totalXp);
  const levelProgress = Math.round((xpIntoLevel / xpForNext) * 100);

  // When level increases, show the level-up notice
  useEffect(() => {
    if (level > prevLevel.current) {
      setLevelUpShown(level);
    }
    // eslint-disable-next-line react-hooks/immutability
    prevLevel.current = level;
  }, [level]);

  const nextStage = buildStages[baseStageIndex + 1] || null;

  const canBuild =
    !!nextStage &&
    level >= nextStage.requiredLevel &&
    resources.wood >= nextStage.cost.wood &&
    resources.stone >= nextStage.cost.stone &&
    resources.food >= nextStage.cost.food;

  // The building's pop-in animation (also brings in residents arriving with it).
  const popBuilt = useCallback((key) => {
    setJustBuilt(key);
    setTimeout(() => setJustBuilt((cur) => (cur === key ? null : cur)), POP_MS);
  }, []);

  async function build() {
    if (!canBuild) return;
    const builtKey = nextStage.key;
    // A story intro this build triggers comes first (see Story intros below).
    const dueIntro = introDueOnBuild(builtKey);
    // An intro that shows the finished building itself (city_neon's street)
    // doesn't hold it back: it is already in place behind the intro, also
    // while the intro fades out, and it never pops in.
    const introShowsIt = !!dueIntro && !!INTRO_CONTENT[dueIntro]?.showsBuilding;
    if (!dueIntro) popBuilt(builtKey);
    try {
      const token = await getToken();
      const data = await buildApi(token);
      // the intro opens by itself in this same render: applyState makes it
      // pending (see pendingIntro below)
      if (dueIntro && !introShowsIt) setHeldBuilt({ key: builtKey, popping: false });
      applyState(data);
      queueUnlocked(data.unlockedNow);
      if (isWorldFinalStage(buildStages, builtKey)) {
        setWorldCompleteShown(true);
      }
    } catch (err) {
      console.error('Build failed:', err);
    }
  }

  const baseStageKey =
    baseStageIndex >= 0 && buildStages[baseStageIndex]
      ? buildStages[baseStageIndex].key
      : 'camp';

  // Which world the player is currently in, for the companion's city outfit
  const currentWorld = currentWorldFromBuilt(buildStages, baseStageKey);

  // Show queued achievement popups one at a time: when nothing is showing and
  // the queue has items, pop the first off the queue and display it.
  useEffect(() => {
    if (achievementShown || achievementQueue.length === 0) return;
    // The queue and displayed item are intentionally advanced together.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAchievementShown(achievementQueue[0]);
    setAchievementQueue((q) => q.slice(1));
  }, [achievementShown, achievementQueue]);

  // ----- Story intros -----
  // Rule: an intro always comes FIRST — before the moment it belongs to. The
  // game-start intro plays before the game is shown at all; an intro tied to
  // a build stage plays before that building is seen: it opens in the same
  // render that brings the new building into the state, and the building's
  // pop-in (with any residents arriving with it), the LevelUp, WorldComplete,
  // achievements and notices all wait until it has been watched or skipped.
  // Intros added later (city, space, ending...) follow the same rule through
  // this code: give them a trigger in backend/data/intros.js.
  //
  // The intro to play: the first one (in backend order) the player hasn't
  // seen whose trigger has been reached — game start, or its build stage
  // built. It plays as soon as it is due, so one left unwatched (a reload
  // mid-intro) opens again right after loading. Ids finished/skipped in this
  // session are skipped too, so a failed "seen" request can't loop an intro
  // (the backend gets it on a later try).
  const isPortraitPhone = useIsPortraitPhone();
  // data/intros.js TEST_INTRO: a known id opens right after loading, bypassing
  // seenIntros and triggers; closing it never reaches the backend.
  const testIntroId = TEST_INTRO && INTRO_CONTENT[TEST_INTRO] ? TEST_INTRO : null;
  const [testIntroOpen, setTestIntroOpen] = useState(testIntroId !== null);
  const testIntroShown = testIntroOpen && stateLoaded ? testIntroId : null;
  const closeTestIntro = useCallback(() => setTestIntroOpen(false), []);
  const [introsDoneThisSession, setIntrosDoneThisSession] = useState([]);
  // A building held back by the intro its build triggered: hidden from the
  // world until the intro has closed, then popped in after a short pause so
  // its growth is seen in full; the popups wait until the pop-in is over.
  // { key, popping }
  const [heldBuilt, setHeldBuilt] = useState(null);
  // The unseen intro (if any) that building `key` triggers.
  // An intro with playsAfterBuild (the ending) is not one of these: the
  // player starts it, see endingStarted below.
  function introDueOnBuild(key) {
    if (!Array.isArray(seenIntros)) return null;
    const intro = introTriggers.find((i) =>
      i.afterStage === key && !i.playsAfterBuild && INTRO_CONTENT[i.id] &&
      !seenIntros.includes(i.id) && !introsDoneThisSession.includes(i.id));
    return intro ? intro.id : null;
  }
  // The ending (playsAfterBuild) never opens by itself. Like moving on to
  // the next world with its Build button, the player moves on to it:
  // once its stage is built (and the popups have gone), BaseStatus offers
  // ANSWER THE SIGNAL, and the star in the world pulses, bigger. The button
  // sets this, which makes the ending pending — on a reload it is offered
  // again until it has been seen.
  const [endingStarted, setEndingStarted] = useState(false);
  // After a new cycle: the cycle screen ({ n, test }); the story (and the
  // game) waits until it has closed.
  const [cycleShown, setCycleShown] = useState(null);
  const pendingIntro =
    stateLoaded && Array.isArray(seenIntros) && !testIntroShown && !cycleShown
      ? introTriggers.find((intro) => {
        if (seenIntros.includes(intro.id) || introsDoneThisSession.includes(intro.id)) return false;
        if (intro.playsAfterBuild && !endingStarted) return false;
        if (!INTRO_CONTENT[intro.id]) return false;
        if (intro.afterStage === null) return true;
        const at = buildStages.findIndex((s) => s.key === intro.afterStage);
        return at !== -1 && baseStageIndex >= at;
      }) || null
      : null;
  // Any intro on screen (or due — in portrait the RotateNotice covers it):
  // the popups wait while this is set.
  const introId = testIntroShown || pendingIntro?.id || null;
  // The game-start intro (medieval_awakening): the loaded game isn't shown
  // at all until it has been watched or skipped (the loading view,
  // BaseLoading, shows until then). Other intros keep the game mounted
  // under the opaque overlay, so nothing in it resets.
  const startIntroId = pendingIntro && pendingIntro.afterStage === null ? pendingIntro.id : null;
  // Popups wait for the intro and for the building it held back to pop in.
  const popupsHeld = !!introId || !!heldBuilt || !!cycleShown;

  // Played to the end or skipped: record it as seen (which also closes it —
  // it is no longer pending). Only the seenIntros list is taken from the
  // response, so a concurrent action's state isn't overwritten by this one.
  const completeIntro = useCallback(async (id) => {
    if (!id) return;
    setIntrosDoneThisSession((done) => (done.includes(id) ? done : [...done, id]));
    try {
      const token = await getToken();
      const data = await markIntroSeenApi(token, id);
      if (Array.isArray(data.seenIntros)) setSeenIntros(data.seenIntros);
    } catch (err) {
      console.error('Marking intro seen failed:', err);
    }
  }, [getToken, setIntrosDoneThisSession]);
  // Once the intro has closed (played to the end or skipped): a short pause
  // on the world as it was, then the held-back building pops in.
  const heldKey = heldBuilt?.key ?? null;
  const pendingIntroId = pendingIntro?.id ?? null;
  const finishIntro = useCallback(() => {
    completeIntro(pendingIntroId);
    if (!heldKey) return;
    setTimeout(() => {
      setHeldBuilt({ key: heldKey, popping: true });
      popBuilt(heldKey);
      setTimeout(() => setHeldBuilt(null), POP_MS);
    }, POP_PAUSE_MS);
  }, [pendingIntroId, completeIntro, heldKey, popBuilt]);

  // The ending waiting for the player: its stage built, not yet seen, and
  // nothing else on screen or queued (popups, a building popping in).
  const endingReady = stateLoaded && Array.isArray(seenIntros) && !endingStarted &&
    !introId && !heldBuilt && !cycleShown && !worldCompleteShown && !levelUpShown &&
    !achievementShown && achievementQueue.length === 0 &&
    introTriggers.some((intro) => {
      if (!intro.playsAfterBuild || !INTRO_CONTENT[intro.id]) return false;
      if (seenIntros.includes(intro.id) || introsDoneThisSession.includes(intro.id)) return false;
      const at = buildStages.findIndex((s) => s.key === intro.afterStage);
      return at !== -1 && baseStageIndex >= at;
    });
  const startEnding = useCallback(() => setEndingStarted(true), []);

  // ----- The ending: credits, the choice, a new cycle -----
  // The ending intro (INTRO_CONTENT `ending`) plays as Finale: its scene,
  // then the credits. When the credits end or are skipped it is marked seen,
  // and the choice opens: CONTINUE closes it, NEW CYCLE asks for
  // confirmation (CycleConfirm — also reachable from BaseStatus once the
  // ending has been seen) and resets the game on the backend. Then the
  // cycle screen, and the story starts again with medieval_awakening.
  // Test runs (TEST_INTRO / TEST_ENDING) never mark or reset anything.
  const endingId = pendingIntro && INTRO_CONTENT[pendingIntro.id]?.ending ? pendingIntro.id : null;
  const testEndingIntroId = testIntroShown && INTRO_CONTENT[testIntroShown]?.ending ? testIntroShown : null;
  const [testEnding, setTestEnding] = useState(TEST_ENDING === 'credits' || TEST_ENDING === 'cycle' ? TEST_ENDING : null);
  const testEndingShown = stateLoaded && !testIntroShown ? testEnding : null;
  // The choice after the credits: null | { test }
  const [choiceShown, setChoiceShown] = useState(null);
  // The confirmation window: null | { test }
  const [confirmShown, setConfirmShown] = useState(null);
  const [cycleBusy, setCycleBusy] = useState(false);
  const endingStats = {
    level,
    tasksDone: missions.filter((m) => m.done).length,
    buildings: baseStageIndex + 1,
    achievements: unlockedCount,
  };
  const finishCredits = useCallback(() => {
    completeIntro(endingId);
    setChoiceShown({ test: false });
  }, [completeIntro, endingId]);
  function finishTestCredits() {
    closeTestIntro();
    setTestEnding(null);
    setChoiceShown({ test: true });
  }
  const continueAfterEnding = useCallback(() => setChoiceShown(null), []);
  const askNewCycle = useCallback((test = false) => setConfirmShown({ test }), []);
  const cancelNewCycle = useCallback(() => setConfirmShown(null), []);
  const closeCycleScreen = useCallback(() => setCycleShown(null), []);
  async function startNewCycle() {
    if (confirmShown?.test) {
      // a test: show the cycle screen, reset nothing
      setConfirmShown(null);
      setChoiceShown(null);
      setCycleShown({ n: cycle + 1, test: true });
      return;
    }
    setCycleBusy(true);
    try {
      const token = await getToken();
      const data = await newCycleApi(token);
      // Everything back to the camp; the cycle screen first, then (with
      // seenIntros empty) medieval_awakening.
      applyState(data);
      setIntrosDoneThisSession([]);
      setEndingStarted(false);
      setHeldBuilt(null);
      setJustBuilt(null);
      setLevelUpShown(null);
      setWorldCompleteShown(false);
      setAchievementShown(null);
      setAchievementQueue([]);
      stopReveal();
      setAssistantHistory([]);
      setSelectedDate(todayKey());
      setConfirmShown(null);
      setChoiceShown(null);
      setCycleShown({ n: data.cycle ?? cycle + 1, test: false });
    } catch (err) {
      console.error('New cycle failed:', err);
      setConfirmShown(null);
      setNoticeShown({ message: "The new cycle couldn't start. Try again in a moment.", icon: '⚠️' });
    } finally {
      setCycleBusy(false);
    }
  }
  // The ending has been seen: BaseStatus offers NEW CYCLE where Build was,
  // and the ark's star is gone from the world's sky. Only once the game is
  // also complete (its stage built): a "seen" mark alone (seeded or left in
  // a reset state) must not hide the star before the game has been won.
  const endingSeen = introTriggers.some((i) => {
    if (!i.playsAfterBuild) return false;
    const at = buildStages.findIndex((s) => s.key === i.afterStage);
    if (at === -1 || baseStageIndex < at) return false;
    return (Array.isArray(seenIntros) && seenIntros.includes(i.id)) || introsDoneThisSession.includes(i.id);
  });

  // A building still held back by its intro is hidden from the world view
  // (and with it the residents arriving with it). The world itself follows
  // the real stage, so after a world's first build its intro hands over to
  // the new world, empty, rather than back to the previous one.
  const hiddenKey = heldBuilt && !heldBuilt.popping ? heldBuilt.key : null;

  // Tasks for the day being viewed
  const dayMissions = missions.filter((m) => m.date === selectedDate);

  // XP earned from the viewed day's completed tasks
  const todayXp = dayMissions
    .filter((m) => m.done)
    .reduce((sum, m) => sum + m.xp, 0);

  // Which task types are already added on the viewed day (AddTask hides these)
  const addedKeys = dayMissions.map((m) => m.key);

  // Wait until Clerk has finished checking the authentication state, but
  // only on the very first load. Clerk briefly flips isLoaded back to
  // false while a sign-in/sign-out is completing; blanking the screen
  // every time that happens is what caused Landing to flash back in.
  // eslint-disable-next-line react-hooks/refs
  if (!isLoaded && !hasLoadedOnce.current) {
    return null;
  }

  // Clerk's own layout doesn't respond to short landscape viewports, so
  // scale its spacing/font down a little for that case (spacing and
  // fontSize are Clerk's official theme variables — see Landing.jsx).
  // Kept large enough to tap on a phone: the profile scrolls inside its
  // own page area, so it doesn't need to shrink to fit the screen.
  const isCompactLandscape = window.matchMedia(
    '(orientation: landscape) and (max-height: 500px)'
  ).matches;
  const clerkCompactVars = isCompactLandscape
    ? { spacing: '0.75rem', fontSize: '0.9rem' }
    : {};

  return (
    <>
      {/*Portrait-phone "turn your device" overlay. It is rendered only
          after authentication, so the landing, sign-in, and registration
          views remain usable in portrait. The notice itself decides when
          to show based on the device orientation. Uses the player's real
          world once loaded; otherwise falls back to the default look. */}
      {isSignedIn && (
        <RotateNotice
          world={stateLoaded && buildStages.length > 0 ? currentWorld : 'medieval'}
        />
      )}

      {!started && !isSignedIn && <Landing onStart={() => setStarted(true)} />}

      {/* While a story intro plays, the popups wait (they mount, and start
          their own timers, only once it has closed). */}
      {!popupsHeld && levelUpShown && <LevelUp level={levelUpShown} onDone={dismissLevelUp} />}

      {!popupsHeld && worldCompleteShown && <WorldComplete onDone={dismissWorldComplete} />}

      {!popupsHeld && achievementShown && (
        <Achievement achievement={achievementShown} onDone={dismissAchievement} />
      )}

      {!popupsHeld && noticeShown && <Notice message={noticeShown.message} icon={noticeShown.icon} onDone={dismissNotice} />}

      {/* Story intro: landscape only — in portrait it unmounts and the
          RotateNotice above shows instead; turning back to landscape
          remounts it, so it starts again from the beginning. */}
      {isSignedIn && testIntroShown && !testEndingIntroId && !isPortraitPhone && (
        <Intro key={`test-${testIntroShown}`} id={testIntroShown} onFinish={closeTestIntro} onSkip={closeTestIntro} />
      )}
      {isSignedIn && pendingIntroId && !endingId && !isPortraitPhone && (
        <Intro key={pendingIntroId} id={pendingIntroId} onFinish={finishIntro} onSkip={finishIntro} />
      )}

      {/* The ending (scene, then credits), the choice after it, the NEW
          CYCLE confirmation and the cycle screen. Landscape only, like the
          intros. */}
      {isSignedIn && endingId && !isPortraitPhone && (
        <Finale key={endingId} id={endingId} stats={endingStats} onCreditsDone={finishCredits} />
      )}
      {isSignedIn && testEndingIntroId && !isPortraitPhone && (
        <Finale key={`test-${testEndingIntroId}`} id={testEndingIntroId} stats={endingStats} onCreditsDone={finishTestCredits} />
      )}
      {isSignedIn && testEndingShown === 'credits' && !isPortraitPhone && (
        <Finale key="test-credits" id="space_finale" startAt="credits" stats={endingStats} onCreditsDone={finishTestCredits} />
      )}
      {isSignedIn && choiceShown && !isPortraitPhone && (
        <FinaleChoice onContinue={continueAfterEnding} onNewCycle={() => askNewCycle(choiceShown.test)} />
      )}
      {isSignedIn && confirmShown && (
        <CycleConfirm busy={cycleBusy} onConfirm={startNewCycle} onCancel={cancelNewCycle} />
      )}
      {isSignedIn && cycleShown && (
        <CycleScreen cycle={cycleShown.n} onDone={closeCycleScreen} />
      )}
      {isSignedIn && testEndingShown === 'cycle' && (
        <CycleScreen cycle={cycle + 1} onDone={() => setTestEnding(null)} />
      )}

      {/* The loaded game stays hidden while the game-start intro (or a
          TEST_INTRO) is due, and during the cycle screen after a reset — in
          portrait the RotateNotice covers the screen meanwhile. */}
      {(started || isSignedIn) && !startIntroId && !testIntroShown && !cycleShown && (
        <>
          <div className="user-menu">
            <UserButton
              appearance={{
                variables: {
                  colorBackground: '#151515',
                  colorForeground: '#e6e0d2',
                  colorMutedForeground: '#999999',
                  colorPrimary: '#c58a22',
                  colorPrimaryForeground: '#111111',
                  colorBorder: '#8a641c',
                  ...clerkCompactVars,
                },

                elements: {
                  userButtonAvatarBox: {
                    background: '#151515',
                    border: '1px solid #c58a22',
                  },

                  userButtonAvatarImage: {
                    filter: 'grayscale(1) sepia(1) saturate(3) hue-rotate(350deg)',
                  },

                  userButtonPopoverCard: {
                    background: '#151515',
                    border: '1px solid #8a641c',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)',
                  },

                  userButtonPopoverActionButton: {
                    background: 'transparent',
                    color: '#e6e0d2',

                    '&:hover': {
                      background: '#2a2418',
                      color: '#e6e0d2',
                    },
                  },

                  userButtonPopoverActionButtonIcon: {
                    color: '#c58a22',
                  },

                  // Custom UserButton.Action items (Terms of Service,
                  // Privacy Policy) use a different element key than
                  // Clerk's own reserved actions above, so they need their
                  // own copy of the same styling or they'd fall back to
                  // Clerk's default light theme and render dark-on-dark.
                  userButtonPopoverCustomItemButton: {
                    background: 'transparent',
                    color: '#e6e0d2',

                    '&:hover': {
                      background: '#2a2418',
                      color: '#e6e0d2',
                    },
                  },

                  userButtonPopoverCustomItemButtonIconBox: {
                    color: '#c58a22',
                  },

                  userPreviewMainIdentifier: {
                    color: '#e6e0d2',
                  },

                  userPreviewSecondaryIdentifier: {
                    color: '#999999',
                  },

                  userPreviewAvatarBox: {
                    background: '#151515',
                    border: '1px solid #c58a22',
                  },

                  userPreviewAvatarImage: {
                    filter: 'grayscale(1) sepia(1) saturate(3) hue-rotate(350deg)',
                  },
                },
              }}

              userProfileProps={{
                appearance: {
                  variables: {
                    colorBackground: '#151515',
                    colorForeground: '#e6e0d2',
                    colorMutedForeground: '#999999',
                    colorPrimary: '#c58a22',
                    colorPrimaryForeground: '#111111',
                    colorBorder: '#8a641c',
                    ...clerkCompactVars,
                  },

                  elements: {
                    card: {
                      background: '#151515',
                      border: '1px solid #8a641c',
                      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
                    },

                    navbar: {
                      background: '#111111',
                    },

                    navbarButton: {
                      color: '#999999',
                    },

                    navbarButton__active: {
                      color: '#e6e0d2',
                      background: '#2a2418',
                    },

                    headerTitle: {
                      color: '#e6e0d2',
                    },

                    headerSubtitle: {
                      color: '#999999',
                    },

                    profileSectionTitle: {
                      color: '#e6e0d2',
                    },

                    profileSectionContent: {
                      color: '#e6e0d2',
                    },

                    socialButtonsBlockButton: {
                      background: '#1c1c1c',
                      color: '#e6e0d2',
                      border: '1px solid #444444',
                    },

                    socialButtonsBlockButtonText: {
                      color: '#e6e0d2',
                    },

                    /* Row-style buttons (connected accounts, devices, etc.)
                       render with a "neutral" data-color that assumes a
                       light background and renders near-black text — Clerk's
                       own [data-color] attribute selector out-specifies a
                       plain .cl-menuItem override, so !important is needed
                       even for the resting state, not just :hover. */
                    /* The "..." trigger button itself, separate from the
                       dropdown it opens — also needs an explicit color or
                       its icon renders dark-on-dark and disappears. */
                    menuButtonEllipsis: {
                      color: '#999999 !important',

                      '&:hover': {
                        color: '#e6e0d2 !important',
                      },
                    },

                    menuList: {
                      background: '#1c1c1c',
                      border: '1px solid #444444',
                    },

                    menuItem: {
                      color: '#e6e0d2 !important',

                      '&:hover': {
                        color: '#e6e0d2 !important',
                        background: '#2a2418',
                      },
                    },

                    menuItem__connectedAccounts: {
                      color: '#e6e0d2 !important',

                      '&:hover': {
                        color: '#e6e0d2 !important',
                        background: '#2a2418',
                      },
                    },

                    /* "Primary" badge color is handled globally in App.css
                       (.cl-badge[data-color='primary']) instead of here —
                       this appearance prop didn't reliably reach every
                       modal instance (e.g. after an OAuth-cancel redirect). */

                    profileSectionPrimaryButton: {
                      color: '#c58a22',
                    },

                    avatarImageActionsUpload: {
                      color: '#c58a22',
                    },

                    formFieldLabel: {
                      color: '#e6e0d2',
                    },

                    formFieldInput: {
                      background: '#1c1c1c',
                      color: '#e6e0d2',
                      border: '1px solid #444444',
                    },

                    formButtonPrimary: {
                      background: '#c58a22',
                      color: '#111111',
                    },

                    footer: {
                      background: '#111111',
                    },

                    avatarBox: {
                      background: '#151515',
                      border: '1px solid #c58a22',
                    },

                    avatarImage: {
                      filter: 'grayscale(1) sepia(1) saturate(3) hue-rotate(350deg)',
                    },
                  },
                },
              }}
            >
              {/* UserButton.Link isn't used here — ClerkProvider's
                  routerPush is intentionally a no-op in the game, so a Link
                  item would navigate nowhere. These open LegalModalHost's
                  modal instead, the same way the landing page's footer
                  links and the sign-up page's consent links do. */}
              <UserButton.MenuItems>
                <UserButton.Action label="manageAccount" />
                <UserButton.Action
                  label="Terms of Service"
                  labelIcon={(
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M4 1.5h5.5L12.5 4.5V14.5H4V1.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                      <path d="M9.5 1.5V4.5H12.5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                      <path d="M6 8H10M6 10.5H10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                  )}
                  onClick={() => window.dispatchEvent(new CustomEvent('nimeoniter:open-legal', { detail: 'terms' }))}
                />
                <UserButton.Action
                  label="Privacy Policy"
                  labelIcon={(
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M8 1.5L13 3.5V7.5C13 11 10.5 13.3 8 14.5C5.5 13.3 3 11 3 7.5V3.5L8 1.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                      <path d="M5.8 8L7.3 9.5L10.3 6.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  onClick={() => window.dispatchEvent(new CustomEvent('nimeoniter:open-legal', { detail: 'privacy' }))}
                />
                <UserButton.Action label="signOut" />
              </UserButton.MenuItems>
            </UserButton>
          </div>

          {/* Initial load: only the full-screen loading view, no game yet —
              whether the game-start intro comes first is only known once the
              state has loaded, so nothing of the game is shown before that.
              It covers the header and user menu like an intro overlay, and
              is replaced in the same render by the intro or the game. */}
          {isSignedIn && !stateLoaded ? (
            <BaseLoading fullscreen waking={wakingUp} />
          ) : (
            <div className="app">
              <div className="app-left">
                <Header name="SURVIVOR" level={level} streak={streak} />
                <EnergyBar energy={levelProgress} xpInto={xpIntoLevel} xpFor={xpForNext} />
                <DailyProgress
                  xp={todayXp}
                  done={dayMissions.filter((m) => m.done).length}
                  total={dayMissions.length}
                />
                <DayNav
                  selectedDate={selectedDate}
                  onChange={setSelectedDate}
                  onLimit={() => setNoticeShown(DATE_RANGE_NOTICE)}
                />
                <MissionList
                  missions={dayMissions}
                  onComplete={completeMission}
                  onRemove={removeMission}
                  completeLocked={isFutureDay(selectedDate)}
                  onLocked={() => setNoticeShown(FUTURE_TASK_NOTICE)}
                />
                <AddTask catalog={taskCatalog} addedKeys={addedKeys} onAdd={addTask} />
                <ResourceBar resources={resources} gain={gain} />
              </div>

              <div className="app-right">
                {/* Hold off rendering the world until both config (buildStages,
                    which world/stage keys derive from) and state (baseStageKey)
                    have come back from the backend — otherwise buildStages is
                    still empty and baseStageKey defaults to 'camp', so
                    currentWorldFromBuilt briefly reports the medieval village
                    even for a city player, flashing the wrong world on every
                    refresh before the real data arrives. */}
                {stateLoaded && buildStages.length > 0 ? (
                  <BaseStatus
                    stageKey={baseStageKey}
                    hiddenKey={hiddenKey}
                    buildStages={buildStages}
                    justBuilt={justBuilt}
                    nextStage={nextStage}
                    resources={resources}
                    level={level}
                    canBuild={canBuild}
                    onBuild={build}
                    onNewCycle={endingSeen ? () => askNewCycle(false) : null}
                    onEnding={endingReady ? startEnding : null}
                    arkLanded={endingSeen}
                  />
                ) : (
                  isSignedIn && <BaseLoading waking={wakingUp} />
                )}
              </div>
            </div>
          )}

          {/* Gated the same way as BaseStatus above: before stateLoaded/
              buildStages arrive, currentWorld defaults to 'medieval', which
              would flash the assistant in its village outfit on every
              refresh for a city/space player. Wait for the real data so its
              first visible outfit is always the correct one. */}
          {stateLoaded && buildStages.length > 0 && (
            <Assistant
              open={assistantOpen}
              speaking={assistantSpeaking}
              reveal={assistantReveal}
              history={assistantHistory}
              busy={assistantBusy}
              onOpen={openAssistant}
              onClose={() => { setAssistantOpen(false); stopReveal(); }}
              onSend={talkToAssistant}
              world={currentWorld}
            />
          )}
        </>
      )}
    </>
  );
}

export default App;
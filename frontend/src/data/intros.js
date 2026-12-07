// Story intros — display data only (captions and timings). Which intros exist
// and which build stage triggers each one comes from the backend
// (/api/config `intros`, backend/data/intros.js), and the backend records
// which ones the player has seen (PlayerState.seenIntros). The scene drawing
// for each id lives in components/Intro/scenes/.
//
// An intro always plays FIRST, before the moment it belongs to: the start
// intro before the game is shown, a build intro before its building is seen
// (App.jsx holds the building's pop-in and every popup until it closes).
//
// To add an intro later (city, space, ending, credits...): add its id and
// trigger in backend/data/intros.js, its captions/timings here, and its scene
// component in components/Intro/scenes/index.js.
//
// Fields:
//   duration      total length in seconds; the scene's CSS timeline uses the
//                 same value (passed to it as --intro-len), and the intro is
//                 marked seen once it has played to the end
//   lines         2–4 English caption lines, faded in one at a time at the
//                 bottom of the screen
//   captionTimes  when each line appears, in seconds from the start
//   showsBuilding optional: true when the intro itself shows the finished
//                 building it comes before (city_neon walks down the new
//                 street). The building is then not held back during the
//                 intro: it is already in place behind it (also while the
//                 intro fades out) and doesn't pop in. Leave it out for
//                 intros that don't show their building finished.

// Force an intro for testing: set this to an intro id, and that intro opens
// as soon as the game has loaded, whatever seenIntros or its trigger says.
// A test intro is never marked seen and never calls the backend — SKIP and
// playing to the end only close it. An unknown id is ignored.
// Set it back to null after testing.
// Values: 'medieval_awakening' | 'medieval_neighbours' | 'medieval_watchtower' |
//         'city_neon' | 'city_static' | 'city_summit' |
//         'space_landing' | 'space_reply'
export const TEST_INTRO = null;

export const INTRO_CONTENT = {
  medieval_awakening: {
    duration: 22,
    lines: [
      'I woke up alone.',
      'No one left. Nothing built.',
      'Only the fire… and one star that never moves.',
    ],
    captionTimes: [1.5, 7, 12.5],
  },
  medieval_neighbours: {
    duration: 18,
    lines: [
      'The light carried further than I thought.',
      'Others saw it too.',
    ],
    captionTimes: [2.5, 10],
  },
  medieval_watchtower: {
    duration: 22,
    lines: [
      'The village stands.',
      'But the star burns brighter now.',
      'And far beyond the hills… other lights.',
    ],
    captionTimes: [2.5, 9, 16],
  },
  city_neon: {
    duration: 20,
    showsBuilding: true,
    lines: [
      'A city, asleep for a long time.',
      'Time to wake it up.',
    ],
    captionTimes: [2.5, 11],
  },
  city_static: {
    duration: 22,
    lines: [
      'Every frequency. The same signal.',
      "It isn't noise.",
      "It's coordinates.",
    ],
    captionTimes: [2.5, 9, 16],
  },
  city_summit: {
    duration: 22,
    lines: [
      "The signal isn't from a star.",
      'Something is up there.',
      'Waiting.',
    ],
    captionTimes: [2.5, 9, 15.5],
  },
  space_landing: {
    duration: 20,
    lines: [
      'Closer than ever.',
      'Close enough to answer.',
    ],
    captionTimes: [3, 14.5],
  },
  space_reply: {
    duration: 22,
    lines: [
      'For so long, it only called.',
      'Tonight, I answered.',
      'And it knew what I was.',
    ],
    // 5.5: the send key is pressed (24–30% of 22 s); 15.5: the reply has
    // reached the dish, a second before the REBUILDER DETECTED panel (75%)
    captionTimes: [2.5, 5.5, 15.5],
  },
};

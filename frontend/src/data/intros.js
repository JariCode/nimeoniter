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
//   captionsEnd   optional: when all the lines (and the dark band behind
//                 them) fade away, in seconds from the start. Without it
//                 they stay until the intro ends.
//   showsBuilding optional: true when the intro itself shows the finished
//                 building it comes before (city_neon walks down the new
//                 street, space_landing sets down on the landing pad). The
//                 building is then not held back during the
//                 intro: it is already in place behind it (also while the
//                 intro fades out) and doesn't pop in. Leave it out for
//                 intros that don't show their building finished.
//   ending        optional: true for the game's ending (space_finale). It
//                 plays after its building (backend playsAfterBuild): once
//                 WorldComplete and the popups have gone, the player
//                 starts it with BaseStatus' ANSWER THE SIGNAL button (the
//                 star in the world pulses, calling). It is followed by the
//                 credits and the CONTINUE / NEW CYCLE choice
//                 (components/Intro/Finale.jsx). It is marked seen when the
//                 credits end or are skipped.

// Force an intro for testing: set this to an intro id, and that intro opens
// as soon as the game has loaded, whatever seenIntros or its trigger says.
// A test intro is never marked seen and never calls the backend — SKIP and
// playing to the end only close it. An unknown id is ignored.
// Set it back to null after testing.
// Values: 'medieval_awakening' | 'medieval_neighbours' | 'medieval_watchtower' |
//         'city_neon' | 'city_static' | 'city_summit' |
//         'space_landing' | 'space_reply' | 'space_finale'
// 'space_finale' plays the whole ending: the scene, the credits and the
// choice (CONTINUE / NEW CYCLE). In the test nothing is reset: Start over
// only shows the cycle screen.
export const TEST_INTRO = null;

// Open part of the ending for testing, without playing through the game:
//   'credits'  the credits (with the player's own stats), then the choice
//   'cycle'    the cycle screen shown after a reset (with the next cycle's
//              number)
// Nothing is marked seen or reset: the buttons only close the test.
// Set it back to null after testing.
export const TEST_ENDING = null;

export const INTRO_CONTENT = {
  medieval_awakening: {
    duration: 22,
    lines: [
      'I woke up alone.',
      'No one left. Nothing built.',
      'Only the fire… and one star that never moves.',
    ],
    captionTimes: [1.5, 7, 10.5],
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
    showsBuilding: true,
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
  space_finale: {
    duration: 40,
    ending: true,
    lines: [
      'An ark — built by a civilisation far beyond ours.',
      'It carried everything they knew, waiting for someone to rise this far.',
      'You did.',
      'And there is so much more out there.',
    ],
    // 5: the ark settles over the station; 23: the archive's lights come on
    // row by row; 27.5: the three worlds on the holo screens; 31.5: the
    // unknown places flicker in
    captionTimes: [5, 23, 27.5, 31.5],
    // gone as the white flash into the credits begins (89% = 35.6 s)
    captionsEnd: 35.2,
  },
};

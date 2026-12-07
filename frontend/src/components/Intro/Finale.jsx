import { useCallback, useState } from 'react';
import Intro from './Intro';
import Credits from './Credits';

// The ending: the space_finale scene, then the credits. The scene's SKIP
// (or its end) goes to the credits; the credits' SKIP (or their end) calls
// onCreditsDone, where App marks the intro seen and opens the choice.
// A black backdrop stays under both, so the game never shows in between
// (the scene's overlay fades out into it, and the credits fade in on it).
//
// startAt: 'scene' (default) | 'credits' (TEST_ENDING)
function Finale({ id, startAt = 'scene', stats, onCreditsDone }) {
  const [phase, setPhase] = useState(startAt);
  const toCredits = useCallback(() => setPhase('credits'), []);

  return (
    <>
      <div className="intro-finale-backdrop" aria-hidden="true" />
      {phase === 'scene' ? (
        <Intro id={id} onFinish={toCredits} onSkip={toCredits} />
      ) : (
        <Credits stats={stats} onDone={onCreditsDone} />
      )}
    </>
  );
}

export default Finale;

import { useEffect, useRef } from 'react';
import { StarField } from './scenes/common';

// After the credits: CONTINUE (back to the finished station; the game goes
// on) or NEW CYCLE (asks for confirmation first — CycleConfirm, in App).
function FinaleChoice({ onContinue, onNewCycle }) {
  const continueRef = useRef(null);
  // Focus the first button, so the choice works from the keyboard at once.
  useEffect(() => {
    continueRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="intro-choice" role="dialog" aria-modal="true" aria-label="What next" data-testid="intro-choice">
      <svg className="intro-credits-sky" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <StarField count={180} seed={5} y0={-40} y1={940} dim={0.9} />
      </svg>
      <div className="intro-choice-card">
        <p className="intro-choice-text">The star is answered. What now?</p>
        <div className="intro-choice-buttons">
          <button
            ref={continueRef}
            type="button"
            className="intro-choice-button intro-choice-button--primary"
            data-testid="intro-choice-continue"
            onClick={onContinue}
          >
            CONTINUE
          </button>
          <button
            type="button"
            className="intro-choice-button"
            data-testid="intro-choice-new-cycle"
            onClick={onNewCycle}
          >
            NEW CYCLE
          </button>
        </div>
      </div>
    </div>
  );
}

export default FinaleChoice;

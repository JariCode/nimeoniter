import { useEffect } from 'react';

// How long the cycle screen stays before the story starts again (ms).
const CYCLE_SCREEN_MS = 6500;

// Shown after a new cycle has started (WorldComplete's look: rays and the
// horizon glow), on black: the game isn't shown until medieval_awakening has
// played, as on a first sign-in. Closes by itself, or on a click / key.
function CycleScreen({ cycle, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, CYCLE_SCREEN_MS);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div
      className="intro-cycle"
      role="dialog"
      aria-modal="true"
      aria-label={`Cycle ${cycle}`}
      data-testid="intro-cycle"
      tabIndex={-1}
      ref={(el) => el?.focus({ preventScroll: true })}
      onClick={onDone}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') onDone(); }}
    >
      <div className="intro-cycle-card">
        <div className="intro-cycle-burst" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="intro-cycle-ray" style={{ '--intro-angle': `${i * 30}deg` }} />
          ))}
        </div>
        <p className="intro-cycle-label">CYCLE {cycle}</p>
        <div className="intro-cycle-horizon" aria-hidden="true" />
        <p className="intro-cycle-text">The star is still there. Waiting for you to find it again.</p>
      </div>
    </div>
  );
}

export default CycleScreen;

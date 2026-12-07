import { useEffect, useRef } from 'react';

// The NEW CYCLE confirmation — the same window from the choice after the
// credits and from the button in BaseStatus. Escape and a click outside
// cancel; focus starts on Cancel, the safe answer.
function CycleConfirm({ busy, onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    cancelRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      className="intro-confirm"
      onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onCancel(); }}
      onKeyDown={(e) => { if (e.key === 'Escape' && !busy) onCancel(); }}
    >
      <div
        className="intro-confirm-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="intro-confirm-title"
        aria-describedby="intro-confirm-text"
        data-testid="intro-confirm"
      >
        <p id="intro-confirm-title" className="intro-confirm-title">NEW CYCLE</p>
        <p id="intro-confirm-text" className="intro-confirm-text">
          Everything will be reset. Your journey starts again from the camp.
        </p>
        <div className="intro-choice-buttons">
          <button
            type="button"
            className="intro-choice-button intro-choice-button--primary"
            data-testid="intro-confirm-start"
            disabled={busy}
            onClick={onConfirm}
          >
            Start over
          </button>
          <button
            ref={cancelRef}
            type="button"
            className="intro-choice-button"
            data-testid="intro-confirm-cancel"
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default CycleConfirm;

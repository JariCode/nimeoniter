import './DayNav.css';
import {
  relativeLabel,
  readableDate,
  addDays,
  daysFromToday,
  TASK_DATE_RANGE_DAYS,
} from '../../data/dateUtils';

// onLimit: called instead of changing the day when an arrow is clicked at the
// range limit, so the player is told why the day doesn't change.
function DayNav({ selectedDate, onChange, onLimit }) {
  const label = relativeLabel(selectedDate);
  const dateText = readableDate(selectedDate);
  // Browsing stops TASK_DATE_RANGE_DAYS away from today in either direction
  const offset = daysFromToday(selectedDate);
  const atEarliest = offset <= -TASK_DATE_RANGE_DAYS;
  const atLatest = offset >= TASK_DATE_RANGE_DAYS;

  function step(delta, atLimit) {
    if (atLimit) {
      onLimit?.();
      return;
    }
    onChange(addDays(selectedDate, delta));
  }

  return (
    <div className="day-nav">
      <button
        className="day-nav-arrow"
        onClick={() => step(-1, atEarliest)}
        aria-disabled={atEarliest ? 'true' : undefined}
        aria-label="Previous day"
      >
        ‹
      </button>

      <div className="day-nav-center">
        {label && <span className="day-nav-label">{label}</span>}
        <span className="day-nav-date">{dateText}</span>
      </div>

      <button
        className="day-nav-arrow"
        onClick={() => step(1, atLatest)}
        aria-disabled={atLatest ? 'true' : undefined}
        aria-label="Next day"
      >
        ›
      </button>
    </div>
  );
}

export default DayNav;

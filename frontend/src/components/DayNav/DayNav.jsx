import './DayNav.css';
import {
  relativeLabel,
  readableDate,
  addDays,
  daysFromToday,
  TASK_DATE_RANGE_DAYS,
} from '../../data/dateUtils';

function DayNav({ selectedDate, onChange }) {
  const label = relativeLabel(selectedDate);
  const dateText = readableDate(selectedDate);
  // Browsing stops TASK_DATE_RANGE_DAYS away from today in either direction
  const offset = daysFromToday(selectedDate);
  const atEarliest = offset <= -TASK_DATE_RANGE_DAYS;
  const atLatest = offset >= TASK_DATE_RANGE_DAYS;

  return (
    <div className="day-nav">
      <button
        className="day-nav-arrow"
        onClick={() => onChange(addDays(selectedDate, -1))}
        disabled={atEarliest}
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
        onClick={() => onChange(addDays(selectedDate, 1))}
        disabled={atLatest}
        aria-label="Next day"
      >
        ›
      </button>
    </div>
  );
}

export default DayNav;

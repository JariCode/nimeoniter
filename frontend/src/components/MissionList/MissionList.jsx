import { useState } from 'react';
import './MissionList.css';

// completeLocked: the shown day is in the future, so its open tasks can't be
// marked done yet (a task already done can still be undone). Clicking such a
// task calls onLocked instead, so the player is told why nothing happens.
function MissionList({ missions, onComplete, onRemove, completeLocked = false, onLocked }) {
  // Tracks which task just got completed, to show a floating "+XP"
  const [poppingId, setPoppingId] = useState(null);

  function handleComplete(mission) {
    if (completeLocked && !mission.done) {
      onLocked?.();
      return;
    }
    // Only pop when going from not-done to done
    if (!mission.done) {
      setPoppingId(mission.id);
      // Clear after the animation so it can fire again later
      setTimeout(() => setPoppingId((cur) => (cur === mission.id ? null : cur)), 900);
    }
    onComplete(mission.id);
  }

  return (
    <div className="mission-list">
      {missions.length === 0 ? (
        <p className="mission-list-empty">
          No tasks yet. Add your first task below.
        </p>
      ) : (
        <ul className="mission-list-items">
          {missions.map((mission) => {
            const locked = completeLocked && !mission.done;
            return (
            <li
              key={mission.id}
              className={`mission ${mission.done ? 'mission-done' : ''} ${locked ? 'mission-locked' : ''}`}
            >
              <button
                type="button"
                className="mission-check"
                role="checkbox"
                aria-checked={mission.done}
                aria-label={`${mission.name}`}
                aria-disabled={locked ? 'true' : undefined}
                onClick={() => handleComplete(mission)}
              >
                {mission.done ? '☑' : '☐'}
              </button>
              <span
                className="mission-name"
                onClick={() => handleComplete(mission)}
              >
                {mission.icon} {mission.name}
              </span>
              <span className="mission-xp">+{mission.xp} XP</span>
              <button
                className="mission-remove"
                onClick={() => onRemove(mission.id)}
                aria-label="Remove task"
              >
                ✕
              </button>

              {/* Floating reward that pops when completed */}
              {poppingId === mission.id && (
                <span className="mission-pop">+{mission.xp} XP</span>
              )}
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default MissionList;
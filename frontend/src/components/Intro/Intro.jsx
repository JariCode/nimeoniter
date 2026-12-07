import { useEffect, useState } from 'react';
import { INTRO_CONTENT } from '../../data/intros';
import { INTRO_SCENES } from './scenes';
import './Intro.css';

// How long before the end the whole overlay starts fading out (s).
const FADE_OUT = 1.2;

// A full-screen story intro: the scene (SVG, 16:9, cropped to fill the
// screen), captions fading in one at a time over a dark band at the bottom,
// and a SKIP button in the bottom-right corner.
// Only the SKIP button skips — clicks elsewhere do nothing. `onFinish` runs
// when the intro has played to the end, `onSkip` from the button; App marks
// the intro seen in both cases.
//
// App mounts this only in landscape; a rotation to portrait unmounts it, so
// turning back starts it again from the beginning (all timers restart here).
function Intro({ id, onFinish, onSkip }) {
  const content = INTRO_CONTENT[id];
  const Scene = INTRO_SCENES[id];
  const [captionsShown, setCaptionsShown] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [captionsGone, setCaptionsGone] = useState(false);

  useEffect(() => {
    if (!content) return undefined;
    const timers = content.captionTimes.map((t, i) =>
      setTimeout(() => setCaptionsShown((n) => Math.max(n, i + 1)), t * 1000)
    );
    if (content.captionsEnd) {
      timers.push(setTimeout(() => setCaptionsGone(true), content.captionsEnd * 1000));
    }
    timers.push(setTimeout(() => setLeaving(true), (content.duration - FADE_OUT) * 1000));
    timers.push(setTimeout(onFinish, content.duration * 1000));
    return () => timers.forEach(clearTimeout);
  }, [content, onFinish]);

  if (!content || !Scene) return null;

  return (
    <div
      className={`intro-overlay${leaving ? ' intro-overlay--leaving' : ''}${captionsGone ? ' intro-overlay--no-captions' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Story"
      data-testid="intro-overlay"
      data-intro-id={id}
    >
      <svg
        className="intro-scene"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        style={{ '--intro-len': `${content.duration}s` }}
        aria-hidden="true"
      >
        <Scene />
      </svg>

      <div className="intro-shade" aria-hidden="true" />

      <button type="button" className="intro-skip" data-testid="intro-skip" onClick={onSkip}>
        SKIP <span aria-hidden="true">›</span>
      </button>

      <div className="intro-captions" aria-live="polite">
        {content.lines.map((line, i) => (
          <p key={i} className={`intro-caption${i < captionsShown ? ' intro-caption--shown' : ''}`}>
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

export default Intro;

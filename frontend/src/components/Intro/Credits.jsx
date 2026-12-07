import { useEffect } from 'react';
import { CREDITS, BUILT_WITH } from '../../data/credits';
import { ArkStar, IntroDefs, StarField } from './scenes/common';

// Deterministic 0..1 noise (same picture every time).
function noise(i, seed) {
  const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

// The ark, whole, far off, bow to the left (it drifts right to left): the
// same ship as in space_finale, drawn in the same way — dark plating with
// seams and ribs, old patches, rows of lit windows, the keel's armour band
// with the landing lights under it, and the star on the keel as its beacon (there at the same place
// along the keel as in the finale; no other star in the sky). Seen whole
// here, so also its top — the spine deck, the command tower, antennas and
// a dish — and the engines at the stern, with a faint trail.
const CR_HULL =
  'M -270 -6 Q -262 -26 -222 -34 L -150 -40 L 220 -42 Q 252 -40 262 -26 L 266 -4 L 264 12 ' +
  'Q 236 20 196 24 L 120 34 L -100 34 L -172 24 Q -236 18 -270 -6 Z';

function CreditsArk() {
  return (
    <g>
      <defs>
        <linearGradient id="introCrHull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a4250" />
          <stop offset="35%" stopColor="#2a303c" />
          <stop offset="100%" stopColor="#1a1e28" />
        </linearGradient>
        <linearGradient id="introCrKeel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#30364a" />
          <stop offset="100%" stopColor="#151820" />
        </linearGradient>
        <linearGradient id="introCrTrail" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9fe4ff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#9fe4ff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="introCrHullClip">
          <path d={CR_HULL} />
        </clipPath>
      </defs>

      {/* engine trail and glow behind the stern */}
      <path d="M 278 -24 L 470 -14 L 470 10 L 278 20 Z" fill="url(#introCrTrail)" opacity="0.6" />

      {/* top: the spine deck, the command tower, antennas, a dish */}
      <path d="M -170 -38 L -156 -50 L 40 -52 L 52 -60 L 150 -60 L 162 -42 Z" fill="url(#introCrHull)" stroke="#0c0e14" strokeWidth="1.5" />
      <path d="M -150 -48 L 44 -50 M 58 -57 L 146 -57" stroke="#5a6478" strokeWidth="1" opacity="0.7" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={-140 + i * 13} y="-46" width="5" height="2" fill="#ffd99a" opacity={noise(i, 41) > 0.45 ? 0.6 : 0.15} />
      ))}
      <path d="M 176 -42 L 180 -84 L 214 -84 L 220 -42 Z" fill="url(#introCrHull)" stroke="#0c0e14" strokeWidth="1.5" />
      <rect x="184" y="-78" width="28" height="5" rx="1" fill="#9fe4ff" opacity="0.7" />
      <path d="M 186 -66 L 210 -66 M 186 -58 L 210 -58" stroke="#11141b" strokeWidth="1.5" />
      <line x1="190" y1="-84" x2="190" y2="-110" stroke="#5a6272" strokeWidth="1.5" />
      <line x1="204" y1="-84" x2="204" y2="-100" stroke="#5a6272" strokeWidth="1.5" />
      <circle cx="190" cy="-111" r="2" fill="#ff5a5a" className="intro-fn-landlight" />
      <path d="M 94 -60 L 100 -72 M 86 -78 Q 100 -66 116 -82" stroke="#5a6272" strokeWidth="1.5" fill="none" />
      <path d="M 86 -78 Q 100 -66 116 -82 Q 100 -76 86 -78 Z" fill="#8a94a6" stroke="#0c0e14" strokeWidth="1" />

      {/* engines at the stern */}
      <rect x="258" y="-34" width="18" height="50" rx="3" fill="url(#introCrKeel)" stroke="#0c0e14" strokeWidth="1.5" />
      {[-24, -8, 8].map((y) => (
        <g key={y}>
          <path d={`M 274 ${y - 6} L 286 ${y - 9} L 286 ${y + 9} L 274 ${y + 6} Z`} fill="#2a303c" stroke="#0c0e14" strokeWidth="1" />
          <ellipse cx="287" cy={y} rx="3" ry="7.5" fill="#bff4ff" opacity="0.9" />
        </g>
      ))}

      {/* the hull */}
      <path d={CR_HULL} fill="url(#introCrHull)" stroke="#0c0e14" strokeWidth="2" />
      <g clipPath="url(#introCrHullClip)">
        {[-30, -18, -6, 6, 18].map((y) => (
          <line key={y} x1="-280" y1={y} x2="280" y2={y} stroke="#11141b" strokeWidth="1.2" opacity="0.7" />
        ))}
        {Array.from({ length: 13 }, (_, i) => -240 + i * 40).map((x) => (
          <line key={x} x1={x} y1="-44" x2={x} y2="40" stroke="#11141b" strokeWidth="1.5" opacity="0.6" />
        ))}
        {[[-200, -26, 34, 10], [-40, -36, 26, 9], [96, -14, 40, 10], [200, -32, 30, 12], [8, 10, 24, 8]].map(([x, y, w, h]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} fill="#151821" opacity="0.8" stroke="#3a4250" strokeWidth="0.8" strokeDasharray="2 2.5" />
        ))}
        {/* window rows */}
        {[-27, -15, -3, 9].map((y, r) =>
          Array.from({ length: 44 }, (_, i) => {
            const n = noise(i + r * 44, 9);
            if (n < 0.28) return null;
            return (
              <rect
                key={`${r}-${i}`}
                x={-250 + i * 12 + (r % 2) * 6}
                y={y}
                width="5"
                height="2.4"
                rx="0.6"
                fill={n > 0.86 ? '#9fe4ff' : '#ffd99a'}
                opacity={0.3 + n * 0.5}
              />
            );
          })
        )}
      </g>
      {/* light along its back */}
      <path d="M -266 -8 Q -258 -26 -222 -33 L -150 -39 L 220 -41 Q 250 -39 260 -26" stroke="#6a748a" strokeWidth="1.2" fill="none" opacity="0.8" />
      {/* the keel armour band */}
      <path d="M -172 24 L -100 34 L 120 34 L 196 24 L 190 19 L 118 29 L -98 29 L -166 19 Z" fill="url(#introCrKeel)" stroke="#0c0e14" strokeWidth="1.2" />
      {/* landing lights under the keel */}
      {[[-200, 18], [-130, 30], [160, 30], [220, 20]].map(([x, y], i) => (
        <g key={x}>
          <rect x={x - 4} y={y - 1} width="8" height="3.5" rx="1" fill="#2a303c" stroke="#0c0e14" strokeWidth="0.8" />
          <circle cx={x} cy={y + 3.5} r="2" fill="#e6f6ff" className="intro-fn-landlight" style={{ animationDelay: `${i * 0.35}s` }} />
        </g>
      ))}
      {/* the beacon: the star, on the keel */}
      <ArkStar x={-63} y={34} size={0.9} />
    </g>
  );
}

// How long the credits roll (s) before the choice comes up by itself.
export const CREDITS_LEN = 30;

// The credits after space_finale: black, stars, the ark crossing slowly far
// behind, and the text rolling up — NIMEONITER, CREDITS, BUILT WITH, the
// player's own journey, THANK YOU FOR PLAYING. SKIP (or the end) calls
// onDone. With reduced motion nothing rolls: the text stands still and
// scrolls by hand, and the choice still comes after CREDITS_LEN or SKIP.
//
// stats: { level, tasksDone, buildings, achievements } from the game state.
function Credits({ stats, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, CREDITS_LEN * 1000);
    return () => clearTimeout(t);
  }, [onDone]);

  const journey = [
    { label: 'Level', value: stats.level },
    { label: 'Tasks done', value: stats.tasksDone },
    { label: 'Buildings', value: stats.buildings },
    { label: 'Achievements', value: stats.achievements },
  ];

  return (
    <div className="intro-credits" role="dialog" aria-modal="true" aria-label="Credits" data-testid="intro-credits">
      <svg className="intro-credits-sky" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <IntroDefs />
        </defs>
        <StarField count={180} seed={5} y0={-40} y1={940} dim={0.9} />
        <g className="intro-credits-ark">
          <g transform="translate(1100, 240)">
            <CreditsArk />
          </g>
        </g>
      </svg>

      <div className="intro-credits-viewport">
        <div className="intro-credits-roll" style={{ '--intro-credits-len': `${CREDITS_LEN}s` }}>
          <h2 className="intro-credits-title">NIMEONITER</h2>

          <section className="intro-credits-section">
            <h3 className="intro-credits-heading">CREDITS</h3>
            {CREDITS.map((c) => (
              <p key={c.role} className="intro-credits-row">
                <span className="intro-credits-role">{c.role}</span>
                <span className="intro-credits-name">
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a>
                  ) : (
                    c.name
                  )}
                </span>
              </p>
            ))}
          </section>

          <section className="intro-credits-section">
            <h3 className="intro-credits-heading">BUILT WITH</h3>
            {BUILT_WITH.map((b) => (
              <p key={b.area} className="intro-credits-row">
                <span className="intro-credits-role">{b.area}</span>
                <span className="intro-credits-name">{b.tech}</span>
              </p>
            ))}
          </section>

          <section className="intro-credits-section">
            <h3 className="intro-credits-heading">YOUR JOURNEY</h3>
            <div className="intro-credits-stats">
              {journey.map((j) => (
                <p key={j.label} className="intro-credits-row">
                  <span className="intro-credits-stat-value">{j.value}</span>
                  <span className="intro-credits-role">{j.label}</span>
                </p>
              ))}
            </div>
          </section>

          <p className="intro-credits-thanks">THANK YOU FOR PLAYING</p>
        </div>
      </div>

      <button type="button" className="intro-skip" data-testid="intro-credits-skip" onClick={onDone}>
        SKIP <span aria-hidden="true">›</span>
      </button>
    </div>
  );
}

export default Credits;

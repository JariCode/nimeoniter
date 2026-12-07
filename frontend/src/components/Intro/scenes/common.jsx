import { useMemo } from 'react';
import { SKY_MOON } from './sky';

// Shared drawing pieces for the story intros (viewBox 0 0 1600 900). Every
// class here is `intro-` prefixed on purpose: the game's own classes
// (survivor*, assistant__figure, resident*...) are what the Robot tests look
// elements up by, so the intro must never reuse them.

// ---------------------------------------------------------------------------
// Gradients/filters
// ---------------------------------------------------------------------------

// The intro's own gradients, all `intro`-prefixed ids.
export function IntroDefs() {
  return (
    <>
      {/* the moon's glow (= BaseWorld celestialGlow at night) */}
      <radialGradient id="introMoonGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#c8d4e8" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#c8d4e8" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="introArkHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#d6ecff" stopOpacity="0.95" />
        <stop offset="35%" stopColor="#7ab8ff" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#4a7aff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="introFlame" cx="50%" cy="75%" r="65%">
        <stop offset="0%" stopColor="#fff4c2" />
        <stop offset="40%" stopColor="#ffc24a" />
        <stop offset="80%" stopColor="#e8641c" />
        <stop offset="100%" stopColor="#b8360e" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="introFireGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffb44a" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#ff8a2a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="introWarmGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffc46a" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#ffa040" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="introVignette" cx="50%" cy="50%" r="75%">
        <stop offset="60%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.65" />
      </radialGradient>
      <linearGradient id="introGround" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#221d15" />
        <stop offset="100%" stopColor="#0c0a07" />
      </linearGradient>
      {/* The survivor's medieval look (IntroSurvivor.jsx): copies of the
          AI companion's face palette (Assistant/SurvivorFace.jsx: skin,
          green hood and jacket, beard), under intro-prefixed ids. */}
      <radialGradient id="introSkin" cx="42%" cy="33%" r="78%">
        <stop offset="0%" stopColor="#cbb8a2" />
        <stop offset="42%" stopColor="#ad9883" />
        <stop offset="74%" stopColor="#877260" />
        <stop offset="100%" stopColor="#5c4c3f" />
      </radialGradient>
      <linearGradient id="introHood" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stopColor="#4c5c35" />
        <stop offset="50%" stopColor="#3a4826" />
        <stop offset="100%" stopColor="#232d16" />
      </linearGradient>
      <linearGradient id="introJacket" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stopColor="#41502f" />
        <stop offset="55%" stopColor="#2e3a1f" />
        <stop offset="100%" stopColor="#1b2311" />
      </linearGradient>
      <linearGradient id="introHoodInner" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1b2312" />
        <stop offset="100%" stopColor="#0c1007" />
      </linearGradient>
      <radialGradient id="introHollow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#4a3b2f" />
        <stop offset="100%" stopColor="#4a3b2f00" />
      </radialGradient>
      <linearGradient id="introBeard" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9a9e8a" />
        <stop offset="55%" stopColor="#868a76" />
        <stop offset="100%" stopColor="#b4b6a8" />
      </linearGradient>
      <linearGradient id="introBoot" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3a2c1e" />
        <stop offset="100%" stopColor="#17110b" />
      </linearGradient>
      {/* the city outfit's black coat: copies of SurvivorFace's hoodCity /
          jacketCity (same stops) */}
      <linearGradient id="introHoodCity" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0%" stopColor="#3a3a42" />
        <stop offset="50%" stopColor="#242428" />
        <stop offset="100%" stopColor="#101012" />
      </linearGradient>
      <linearGradient id="introJacketCity" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stopColor="#2c2c32" />
        <stop offset="55%" stopColor="#1c1c20" />
        <stop offset="100%" stopColor="#0c0c0e" />
      </linearGradient>
      <filter id="introBlur" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </>
  );
}

// Copies of the gradients/filter the medieval building components
// (BaseWorld/buildings/medieval.jsx) look up by id. These MUST stay exactly
// identical to the definitions in BaseWorld.jsx's <defs>: while an intro is
// open, BaseWorld is still mounted underneath, so the page holds each of
// these ids twice and the browser resolves url(#id) to whichever comes first
// in the document — identical definitions keep both pictures correct. If one
// changes in BaseWorld.jsx, change it here too.
export function MedievalDefs() {
  return (
    <>
      <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a3c28" />
        <stop offset="100%" stopColor="#2e2418" />
      </linearGradient>
      <linearGradient id="woodDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#342a1c" />
        <stop offset="100%" stopColor="#1c150d" />
      </linearGradient>
      <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5a4a30" />
        <stop offset="100%" stopColor="#2b2115" />
      </linearGradient>
      <linearGradient id="thatch" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8a7440" />
        <stop offset="100%" stopColor="#5a4a26" />
      </linearGradient>
      <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6b6255" />
        <stop offset="100%" stopColor="#35302a" />
      </linearGradient>
      <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff6d8" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#fff6d8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="paneGlow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffe8a3" />
        <stop offset="100%" stopColor="#e8a23d" />
      </linearGradient>
      <filter id="softGlow" x="-150%" y="-150%" width="400%" height="400%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </>
  );
}

// ---------------------------------------------------------------------------
// The ark's beacon: the one bluish star, brighter than the rest, pulsing
// slowly. The same drawing in every intro so it is always recognisable.
// `className` goes on an extra inner group for a scene's own animation
// (e.g. growing brighter); the steady pulse sits on its own group below it.
// ---------------------------------------------------------------------------
export function ArkStar({ x, y, size = 1, className }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${size})`}>
      <g className={className}>
        <g className="intro-ark">
          <circle r="34" fill="url(#introArkHalo)" />
          <path d="M 0 -22 L 2 -2 L 22 0 L 2 2 L 0 22 L -2 2 L -22 0 L -2 -2 Z" fill="#cfe6ff" opacity="0.8" />
          <circle r="5" fill="#e6f3ff" />
          <circle r="2.6" fill="#ffffff" />
        </g>
      </g>
    </g>
  );
}

// The night moon (at SKY_MOON, see sky.js), drawn as the game draws it
// (BaseWorld CELESTIAL.night): glow, disc and two craters, all scaled x3.
export function IntroMoon({ x = SKY_MOON.x, y = SKY_MOON.y, r = SKY_MOON.r }) {
  const k = r / 15;
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.6} fill="url(#introMoonGlow)" />
      <circle cx={x} cy={y} r={r} fill="#e8ecf2" />
      <circle cx={x - 4 * k} cy={y + 3 * k} r={2 * k} fill="#b8c2d4" opacity="0.5" />
      <circle cx={x + 3 * k} cy={y + 5 * k} r={1.4 * k} fill="#b8c2d4" opacity="0.4" />
    </g>
  );
}

// Deterministic star positions (same sky every time, no Math.random).
function makeStars(count, seed, x0, x1, y0, y1) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    const a = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    const b = Math.sin((i + 1) * 39.3468 + seed * 11.135) * 24634.6345;
    const c = Math.sin((i + 1) * 73.156 + seed * 52.235) * 12345.6789;
    const fa = a - Math.floor(a);
    const fb = b - Math.floor(b);
    const fc = c - Math.floor(c);
    stars.push({
      x: x0 + fa * (x1 - x0),
      y: y0 + fb * (y1 - y0),
      r: 0.8 + fc * 1.6,
      o: 0.3 + fc * 0.6,
      twinkle: i % 7 === 0,
    });
  }
  return stars;
}

export function StarField({ count = 120, seed = 1, x0 = -200, x1 = 1800, y0 = 0, y1 = 600, dim = 1 }) {
  const stars = useMemo(() => makeStars(count, seed, x0, x1, y0, y1), [count, seed, x0, x1, y0, y1]);
  return (
    <g opacity={dim}>
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#f4f0e0"
          opacity={s.o}
          className={s.twinkle ? 'intro-twinkle' : undefined}
          style={s.twinkle ? { animationDelay: `${(i % 5) * 0.7}s` } : undefined}
        />
      ))}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Campfire: crossed logs, a ground glow and flickering flames. Base at (0,0).
// `fireClass` / `glowClass` go on groups a scene can animate (dying down,
// flaring up); the flicker runs on its own inner group.
// ---------------------------------------------------------------------------
export function IntroFire({ x, y, size = 1, fireClass, glowClass }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${size})`}>
      <g className={glowClass}>
        <ellipse cx="0" cy="-4" rx="190" ry="60" fill="url(#introFireGlow)" />
      </g>
      {/* stone ring + logs */}
      {[-30, -18, -4, 10, 24].map((sx, i) => (
        <ellipse key={i} cx={sx + 3} cy={i % 2 ? 2 : 0} rx="7" ry="4.5" fill="#4a4338" stroke="#211d17" strokeWidth="1" />
      ))}
      <rect x="-26" y="-9" width="52" height="8" rx="4" fill="#4a3420" stroke="#1c150d" strokeWidth="1" transform="rotate(-12)" />
      <rect x="-26" y="-9" width="52" height="8" rx="4" fill="#3a2a18" stroke="#1c150d" strokeWidth="1" transform="rotate(14)" />
      <g className={fireClass}>
        <g className="intro-flicker">
          <path d="M -22 -4 Q -26 -34 -8 -58 Q -4 -36 4 -44 Q 10 -66 2 -92 Q 26 -64 24 -36 Q 30 -40 28 -52 Q 42 -26 22 -4 Z" fill="url(#introFlame)" />
          <path d="M -10 -6 Q -12 -28 0 -46 Q 4 -30 10 -36 Q 16 -20 10 -6 Z" fill="#fff1b8" opacity="0.85" />
        </g>
      </g>
    </g>
  );
}

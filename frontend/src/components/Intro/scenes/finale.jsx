import { ArkStar, IntroDefs, StarField } from './common';
import { SKY_MOON, SKY_STAR } from './sky';
import { IntroSurvivor } from './IntroSurvivor';
import { Planet, SpaceDefs } from './space';

// ---------------------------------------------------------------------------
// space_finale — the ending (40 s). Plays after the Command Tower is built
// and WorldComplete has shown; the station is therefore seen FINISHED here.
// Two sets, crossfaded at 52–56 %:
//
// Outside, the finished station at night
//   0–9 %    the station's lights dim
//   5–32 %   a vast shadow comes down from above the screen, covering the
//            stars one by one: the ark, old and enormous, wider than the
//            screen, with the star every intro has shown on its keel as
//            its beacon (no star in the sky before it). It settles
//            over the station with a low rumble (shake 20–32 %); its window
//            rows wake faintly, landing lights blink, light beams reach the
//            ground
//   36–41 %  a bridge of light extends from the hatch straight toward the
//            viewer, past the bottom of the screen
//   40–52 %  the survivor, seen from behind, walks up its deck away from
//            the viewer — smaller with every step (perspective) — and into
//            the lit hatch
//
// Inside, the ark's archive hall
//   52–56 %  dark; 56–66 % the lights come on row by row, far into the hall
//   55–64 %  the survivor comes in past the viewer and walks away down the
//            hall, seen from behind, and stops below the screens
//   61–76 %  three holo screens wake, flickering: the village, the neon
//            city, the station — the three worlds
//   76–89 %  then places nobody knows, only silhouettes, flicker across them
//   87 %     he turns to face the viewer
//   89–100 % white, then stars: straight into the credits
//
// Classes: intro-fn-*, all in Intro.css. Everything is drawn here; the
// game's own building drawings (and their classes) are never used.
// Reduced motion: the base style is the key frame — the archive with the
// three worlds on the screens and him facing the viewer.
// ---------------------------------------------------------------------------

// The finale's own gradients (intro- ids; nothing copied from the game).
function FinaleDefs() {
  return (
    <>
      <linearGradient id="introFnHull" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1a1e28" />
        <stop offset="70%" stopColor="#2a303c" />
        <stop offset="100%" stopColor="#3a4250" />
      </linearGradient>
      <linearGradient id="introFnKeel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#30364a" />
        <stop offset="100%" stopColor="#151820" />
      </linearGradient>
      <linearGradient id="introFnBeam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#dff3ff" stopOpacity="0.42" />
        <stop offset="100%" stopColor="#9fd8ff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="introFnBridge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#e8fbff" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#7fe0ff" stopOpacity="0.55" />
      </linearGradient>
      <linearGradient id="introFnHatch" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fff3c4" />
        <stop offset="100%" stopColor="#e8b860" />
      </linearGradient>
      <radialGradient id="introFnLamp" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff3d6" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#fff3d6" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="introFnFloor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0a0c12" />
        <stop offset="100%" stopColor="#1c2230" />
      </linearGradient>
      <linearGradient id="introFnHolo" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3de0ff" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#3de0ff" stopOpacity="0.08" />
      </linearGradient>
      <linearGradient id="introFnCone" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#3de0ff" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#3de0ff" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="introFnVignette" cx="50%" cy="45%" r="75%">
        <stop offset="60%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.65" />
      </radialGradient>
    </>
  );
}

// Deterministic 0..1 noise (no Math.random: same picture every time).
function noise(i, seed) {
  const a = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return a - Math.floor(a);
}

// ---------------------------------------------------------------------------
// Outside
// ---------------------------------------------------------------------------

// The ark's keel: flat over the station (y 360 between x 600 and 1200),
// curving up toward both ends, which are off screen. Landed position.
const ARK_HULL =
  'M -400 -260 L 2000 -260 L 2000 250 Q 1720 300 1420 330 L 1200 360 L 600 360 ' +
  'L 380 330 Q 80 300 -400 250 Z';

const WINDOW_ROWS = [118, 170, 222, 274];

function Ark() {
  return (
    <g>
      <path d={ARK_HULL} fill="url(#introFnHull)" stroke="#0c0e14" strokeWidth="3" />
      {/* plating seams and ribs */}
      {[90, 144, 196, 248, 300].map((y) => (
        <line key={y} x1="-400" y1={y} x2="2000" y2={y} stroke="#11141b" strokeWidth="2" opacity="0.7" />
      ))}
      {Array.from({ length: 15 }, (_, i) => -300 + i * 160).map((x) => (
        <line key={x} x1={x} y1="-260" x2={x} y2={x > 560 && x < 1240 ? 360 : 320} stroke="#11141b" strokeWidth="2.5" opacity="0.6" />
      ))}
      {/* old patches and scorch marks: a ship from the world before */}
      {[[-60, 152, 90, 30], [420, 100, 70, 26], [1180, 208, 110, 30], [1520, 132, 80, 34], [760, 250, 60, 22]].map(([x, y, w, h]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} fill="#151821" opacity="0.8" stroke="#3a4250" strokeWidth="1" strokeDasharray="3 4" />
      ))}
      {/* window rows: a faint glow wakes behind them */}
      <g className="intro-fn-windows">
        {WINDOW_ROWS.map((y, r) =>
          Array.from({ length: 64 }, (_, i) => {
            const x = -360 + i * 36 + (r % 2) * 18;
            const n = noise(i + r * 64, 9);
            if (n < 0.28) return null;
            return (
              <rect
                key={`${r}-${i}`}
                x={x}
                y={y}
                width="14"
                height="7"
                rx="1.5"
                fill={n > 0.86 ? '#9fe4ff' : '#ffd99a'}
                opacity={0.25 + n * 0.45}
              />
            );
          })
        )}
      </g>
      {/* the keel armour band */}
      <path d="M 380 330 L 600 360 L 1200 360 L 1420 330 L 1400 316 L 1196 344 L 604 344 L 400 316 Z" fill="url(#introFnKeel)" stroke="#0c0e14" strokeWidth="2" />
      {/* the hatch: dark until it opens, then the warm inside */}
      <rect x="1000" y="226" width="60" height="134" fill="#0c0e14" />
      <g className="intro-fn-hatch">
        <rect x="1000" y="226" width="60" height="134" fill="url(#introFnHatch)" />
        <rect x="1000" y="226" width="60" height="134" fill="#fff" opacity="0.18" />
        <line x1="1000" y1="360" x2="1060" y2="360" stroke="#8a6a3a" strokeWidth="3" />
      </g>
      <path d="M 996 362 L 996 222 L 1064 222 L 1064 362" fill="none" stroke="#5a6272" strokeWidth="4" />
      {/* the beacon: the star every intro has shown, as big as in
          space_reply, fixed to the keel below the star's place in the sky
          (SKY_STAR.x); it comes down from above the screen with the ark */}
      <ArkStar x={SKY_STAR.x} y={360} size={2.4} />
      {/* landing lights under the keel */}
      {[[260, 322], [470, 340], [1300, 344], [1520, 318]].map(([x, y], i) => (
        <g key={x}>
          <rect x={x - 12} y={y - 4} width="24" height="10" rx="3" fill="#2a303c" stroke="#0c0e14" strokeWidth="1.5" />
          <circle cx={x} cy={y + 7} r="6" fill="#e6f6ff" className="intro-fn-landlight" style={{ animationDelay: `${i * 0.35}s` }} />
        </g>
      ))}
    </g>
  );
}

// Light beams from the landing lights down to the deck (kept clear of the
// bridge and the survivor's way).
function Beams() {
  return (
    <g className="intro-fn-beams">
      {[[260, 330], [470, 348], [1300, 352], [1520, 326]].map(([x, y]) => (
        <path key={x} d={`M ${x - 10} ${y} L ${x + 10} ${y} L ${x + 70} 640 L ${x - 70} 640 Z`} fill="url(#introFnBeam)" />
      ))}
      {[[260, 640], [1300, 640], [1520, 640], [470, 640]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y - 34} rx="74" ry="10" fill="#dff3ff" opacity="0.14" />
      ))}
      {/* motes drifting up in the beams */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = [260, 470, 1300, 1520][i % 4] + (noise(i, 3) - 0.5) * 90;
        const y = 520 + noise(i, 5) * 90;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={1.2 + noise(i, 7) * 1.4}
            fill="#e6f6ff"
            className="intro-fn-mote"
            style={{ animationDelay: `${(noise(i, 11) * 3).toFixed(2)}s` }}
          />
        );
      })}
    </g>
  );
}

// The finished station, from the landing pad to the solar array. The
// command tower's door is where the survivor comes out (x 470).
function Station() {
  return (
    <g>
      {/* landing pad */}
      <ellipse cx="200" cy="600" rx="110" ry="12" fill="#3a4250" stroke="#14171e" strokeWidth="2" />
      <ellipse cx="200" cy="598" rx="70" ry="6" fill="none" stroke="#e8a23d" strokeWidth="2" opacity="0.7" />
      {/* habitat dome */}
      <path d="M 300 600 A 64 58 0 0 1 428 600 Z" fill="url(#introSpaceMetal)" stroke="#14171e" strokeWidth="2" />
      <path d="M 318 572 Q 364 540 410 572" stroke="#8a94a6" strokeWidth="1.5" fill="none" opacity="0.5" />
      {/* command tower: shaft, the glass cab on top, antenna */}
      <rect x="446" y="430" width="48" height="170" fill="url(#introSpaceMetal)" stroke="#14171e" strokeWidth="2" />
      <path d="M 432 432 L 508 432 L 500 404 L 440 404 Z" fill="url(#introSpaceGlass)" stroke="#14171e" strokeWidth="2" />
      <rect x="436" y="396" width="68" height="10" fill="url(#introSpaceMetalDark)" stroke="#14171e" strokeWidth="1.5" />
      <line x1="470" y1="396" x2="470" y2="372" stroke="#5a6272" strokeWidth="3" />
      <rect x="458" y="566" width="24" height="34" fill="#0c0e14" stroke="#14171e" strokeWidth="1.5" />
      {/* greenhouse */}
      <path d="M 640 600 A 62 52 0 0 1 764 600 Z" fill="url(#introSpaceGlass)" opacity="0.75" stroke="#14171e" strokeWidth="2" />
      <path d="M 702 548 L 702 600 M 660 570 Q 702 556 744 570" stroke="#14171e" strokeWidth="1.5" fill="none" opacity="0.6" />
      <circle cx="684" cy="588" r="7" fill="#3f8a4a" />
      <circle cx="718" cy="586" r="9" fill="#4a9a52" />
      {/* reactor */}
      <rect x="850" y="524" width="64" height="76" rx="8" fill="url(#introSpaceMetalDark)" stroke="#14171e" strokeWidth="2" />
      <rect x="856" y="546" width="52" height="8" fill="#3de0ff" opacity="0.7" />
      {/* lab */}
      <rect x="1100" y="548" width="124" height="52" rx="6" fill="url(#introSpaceMetal)" stroke="#14171e" strokeWidth="2" />
      {/* comms tower with its dish */}
      <rect x="1282" y="450" width="14" height="150" fill="url(#introSpaceMetalDark)" stroke="#14171e" strokeWidth="1.5" />
      <path d="M 1256 452 Q 1290 476 1324 438 Z" fill="#c8ccd4" stroke="#14171e" strokeWidth="2" />
      {/* solar array */}
      {[1360, 1430, 1500].map((x) => (
        <g key={x}>
          <line x1={x + 28} y1="600" x2={x + 28} y2="578" stroke="#5a6272" strokeWidth="3" />
          <path d={`M ${x} 584 L ${x + 58} 572 L ${x + 62} 560 L ${x + 4} 572 Z`} fill="#1e3a6a" stroke="#14171e" strokeWidth="1.5" />
        </g>
      ))}
      {/* its lights, which dim as the ark comes */}
      <g className="intro-fn-stlights">
        {[[364, 584], [394, 586], [470, 418], [454, 470], [486, 470], [454, 510], [486, 510], [882, 584],
          [1124, 568], [1160, 568], [1196, 568], [1289, 446], [180, 598], [220, 598]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={x === 1289 ? '#ff5a5a' : '#ffd97a'} />
        ))}
        <rect x="438" y="410" width="64" height="20" fill="#ffe7a6" opacity="0.35" />
      </g>
    </g>
  );
}

// The bridge of light, seen from its foot: from the hatch's sill (60 wide
// at y 360) straight toward the viewer, 340 wide at y 940, below the
// screen. Its edges meet at BRIDGE_VP (y 235.7), so anything on it at
// screen height y is (y - BRIDGE_VP) / 124.3 times as big as at the sill —
// the survivor's keyframes (Intro.css, .intro-fn-climb) use the same rule.
const HATCH_X = 1030;
const BRIDGE_VP = 235.7;
const bridgeHalf = (y) => 30 + (y - 360) * 0.2414;
// The bridge's cross bars, evenly spaced along its deck (so closer
// together on screen the farther they are).
const BRIDGE_BARS = Array.from({ length: 11 }, (_, i) => {
  const d = 704.3 / (1 + 4.666 * (i / 10));
  return BRIDGE_VP + d;
});

function Bridge() {
  const deck = `M ${HATCH_X - 30} 360 L ${HATCH_X + 30} 360 L ${HATCH_X + 170} 940 L ${HATCH_X - 170} 940 Z`;
  return (
    <g className="intro-fn-bridge">
      {/* glow around it */}
      <path d={`M ${HATCH_X - 42} 360 L ${HATCH_X + 42} 360 L ${HATCH_X + 240} 940 L ${HATCH_X - 240} 940 Z`} fill="#3de0ff" opacity="0.14" />
      <path d={deck} fill="url(#introFnBridge)" />
      {BRIDGE_BARS.map((y, i) => {
        const h = bridgeHalf(y);
        const k = (y - BRIDGE_VP) / 124.3;
        return (
          <g key={i} className="intro-fn-run" style={{ animationDelay: `${(i * 0.13).toFixed(2)}s` }}>
            <line x1={HATCH_X - h} y1={y} x2={HATCH_X + h} y2={y} stroke="#3de0ff" strokeWidth={0.8 * k} opacity="0.55" />
            <circle cx={HATCH_X - h} cy={y} r={1.6 * k} fill="#ffffff" />
            <circle cx={HATCH_X + h} cy={y} r={1.6 * k} fill="#ffffff" />
          </g>
        );
      })}
      {/* its bright edges */}
      <path d={`M ${HATCH_X - 30} 360 L ${HATCH_X - 170} 940 M ${HATCH_X + 30} 360 L ${HATCH_X + 170} 940`} stroke="#ffffff" strokeWidth="3" opacity="0.9" />
    </g>
  );
}

function Outside() {
  return (
    <g className="intro-fn-ext">
      <g className="intro-fn-shake">
        <g className="intro-fn-cam">
          <rect x="-200" y="-100" width="2000" height="1100" fill="url(#introSpaceSky)" />
          <g className="intro-fn-par">
            <StarField count={170} seed={77} y0={-40} y1={600} dim={0.9} />
            {/* brighter stars, also swallowed by the ark as it comes down */}
            {Array.from({ length: 14 }, (_, i) => (
              <circle
                key={i}
                cx={60 + noise(i, 21) * 1480}
                cy={20 + noise(i, 23) * 320}
                r="2.6"
                fill="#ffffff"
                className="intro-twinkle"
                style={{ animationDelay: `${(i % 5) * 0.6}s` }}
              />
            ))}
          </g>
          <Planet x={SKY_MOON.x} y={SKY_MOON.y} r={92} clipId="introFnPlanet" />
          {/* the far horizon and the deck */}
          <path d="M -200 600 L 1800 600 L 1800 560 Q 1500 540 1200 556 Q 900 566 600 552 Q 300 540 -200 560 Z" fill="#1a1626" />
          <rect x="-200" y="600" width="2000" height="400" fill="url(#introSpaceDeck)" />
          <line x1="-200" y1="600" x2="1800" y2="600" stroke="#6a748a" strokeWidth="2" opacity="0.6" />

          <Station />

          <g className="intro-fn-ark">
            <Ark />
          </g>
          <Beams />

          {/* dust thrown up as it settles */}
          {[[380, 'intro-fn-dust intro-fn-dust--l'], [1220, 'intro-fn-dust intro-fn-dust--r']].map(([x, cls]) => (
            <g key={x} transform={`translate(${x}, 610)`}>
              <ellipse cx="0" cy="0" rx="200" ry="26" fill="url(#introDust)" className={cls} />
            </g>
          ))}

          <Bridge />

          {/* the survivor, from behind: up the bridge's deck and in */}
          <g transform={`translate(${HATCH_X}, 0)`}>
            <g className="intro-fn-climb">
              {/* a little down, so the soles press onto the deck */}
              <g transform="translate(0, 3)">
                <IntroSurvivor
                  pose="walkAway"
                  outfit="space"
                  legClasses={['intro-fn-bleg', 'intro-fn-bleg intro-fn-bleg--b']}
                  armClasses={['intro-fn-barm intro-fn-barm--b', 'intro-fn-barm']}
                />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------
// Inside: the archive hall, in one-point perspective toward (800, 330).
// ---------------------------------------------------------------------------

// The hall's cross-section at depth t (0 = the near frame, 1 = far end).
const NEAR = { l: -200, r: 1800, top: -40, bottom: 860 };
const FAR = { l: 720, r: 880, top: 280, bottom: 380 };
function frameAt(t) {
  const lerp = (a, b) => a + (b - a) * t;
  return { l: lerp(NEAR.l, FAR.l), r: lerp(NEAR.r, FAR.r), top: lerp(NEAR.top, FAR.top), bottom: lerp(NEAR.bottom, FAR.bottom) };
}
const ROW_DEPTHS = [0.12, 0.34, 0.52, 0.65, 0.75, 0.82, 0.875, 0.915, 0.945];

// One row of ceiling lamps (with their pool of light on the floor) and, up
// to the next row, the archive racks on both walls with their data lights.
function HallRow({ i }) {
  const t = ROW_DEPTHS[i];
  const f = frameAt(t);
  const next = frameAt(ROW_DEPTHS[i + 1] ?? 0.97);
  const s = 1 - t; // scale at this depth
  const delay = { animationDelay: `calc(var(--intro-len) * ${(0.56 + i * 0.011).toFixed(3)})` };
  const rack = (side) => {
    const x0 = side === 'l' ? f.l : f.r;
    const x1 = side === 'l' ? next.l : next.r;
    const inset = (v, w, k) => v + (w - v) * k;
    const yTop0 = inset(f.top, f.bottom, 0.18);
    const yBot0 = inset(f.top, f.bottom, 0.86);
    const yTop1 = inset(next.top, next.bottom, 0.18);
    const yBot1 = inset(next.top, next.bottom, 0.86);
    const shelves = [0.2, 0.4, 0.6, 0.8];
    return (
      <g key={side}>
        <path d={`M ${x0} ${yTop0} L ${x1} ${yTop1} L ${x1} ${yBot1} L ${x0} ${yBot0} Z`} fill="#141824" stroke="#262c3a" strokeWidth={Math.max(1, 2.5 * s)} />
        {shelves.map((k) => (
          <line key={k} x1={x0} y1={inset(yTop0, yBot0, k)} x2={x1} y2={inset(yTop1, yBot1, k)} stroke="#262c3a" strokeWidth={Math.max(0.8, 2 * s)} />
        ))}
        <g className="intro-fn-row" style={delay}>
          {Array.from({ length: 10 }, (_, j) => {
            const u = (j + 0.5) / 10;
            const k = shelves[j % 4] - 0.1;
            const x = x0 + (x1 - x0) * u;
            const y = inset(inset(yTop0, yTop1, u), inset(yBot0, yBot1, u), k);
            const n = noise(j + i * 10, side === 'l' ? 31 : 37);
            return <circle key={j} cx={x} cy={y} r={Math.max(1, 3.2 * s * (1 - u * 0.4))} fill={n > 0.6 ? '#ffb84a' : '#3de0ff'} opacity={0.5 + n * 0.5} />;
          })}
        </g>
      </g>
    );
  };
  return (
    <g>
      {rack('l')}
      {rack('r')}
      <g className="intro-fn-row" style={delay}>
        <rect x={f.l + (f.r - f.l) * 0.18} y={f.top + 4 * s} width={(f.r - f.l) * 0.64} height={Math.max(2, 12 * s)} rx={4 * s} fill="#fff3d6" />
        <ellipse cx="800" cy={f.top + 30 * s} rx={(f.r - f.l) * 0.36} ry={60 * s} fill="url(#introFnLamp)" />
        <ellipse cx="800" cy={f.bottom - 8 * s} rx={(f.r - f.l) * 0.3} ry={34 * s} fill="url(#introFnLamp)" opacity="0.8" />
      </g>
    </g>
  );
}

// The three known worlds, as small holo pictures (cyan, as projected).
function HoloVillage() {
  return (
    <g stroke="#bff4ff" strokeWidth="2" fill="none">
      <line x1="-90" y1="40" x2="90" y2="40" />
      <path d="M -70 40 L -70 14 L -50 -6 L -30 14 L -30 40" />
      <path d="M -10 40 L -10 20 L 8 4 L 26 20 L 26 40" />
      <path d="M 50 40 L 50 -10 L 64 -10 L 64 40 M 44 -10 L 57 -24 L 70 -10" />
      <path d="M -24 40 Q -20 28 -18 36 Q -15 24 -12 40" stroke="#ffd99a" />
      <circle cx="70" cy="-44" r="3" fill="#e6f3ff" stroke="none" />
    </g>
  );
}
function HoloCity() {
  return (
    <g stroke="#bff4ff" strokeWidth="2" fill="none">
      <line x1="-90" y1="40" x2="90" y2="40" />
      <rect x="-80" y="0" width="28" height="40" />
      <rect x="-48" y="-30" width="30" height="70" />
      <rect x="-12" y="-52" width="22" height="92" />
      <rect x="16" y="-14" width="34" height="54" />
      <rect x="56" y="-36" width="24" height="76" />
      {[[-42, -20], [-30, -6], [-6, -40], [-6, -20], [24, -4], [62, -24], [62, -8], [-72, 10]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="6" height="5" fill={i % 2 ? '#ff7ac0' : '#3de0ff'} stroke="none" />
      ))}
    </g>
  );
}
function HoloStation() {
  return (
    <g stroke="#bff4ff" strokeWidth="2" fill="none">
      <line x1="-90" y1="40" x2="90" y2="40" />
      <path d="M -80 40 A 26 24 0 0 1 -28 40" />
      <path d="M -18 40 L -18 -24 L -6 -24 L -6 40 M -24 -24 L -20 -36 L -4 -36 L 0 -24" />
      <path d="M 10 40 A 22 20 0 0 1 54 40" />
      <path d="M 66 40 L 66 -6 M 52 -6 Q 66 4 82 -14" />
    </g>
  );
}

// Places nobody knows: silhouettes only, two per screen, flickering past.
const UNKNOWN = [
  [
    'M -90 40 L -60 40 L -56 -30 L -50 -48 L -44 -30 L -40 40 L -10 40 L -6 -10 L 6 -60 L 14 -10 L 18 40 L 50 40 L 54 -20 L 62 -34 L 70 -20 L 74 40 L 90 40 L 90 50 L -90 50 Z',
    'M -90 50 L -90 30 Q -40 6 0 22 Q 40 36 90 10 L 90 50 Z M -30 -40 A 18 18 0 1 0 -29.9 -40 Z',
  ],
  [
    'M -90 50 L -90 40 L -60 40 A 60 70 0 0 1 60 40 L 90 40 L 90 50 Z M -40 40 A 40 50 0 0 1 40 40 Z',
    'M -14 50 L -8 -20 L -30 -40 L 0 -70 L 30 -40 L 8 -20 L 14 50 Z M -90 50 L -90 44 L 90 44 L 90 50 Z',
  ],
  [
    'M -90 50 Q -30 -40 90 -10 L 90 50 Z M 30 -56 a 8 8 0 1 0 0.1 0 Z',
    'M -60 0 Q -40 -16 -20 0 Q -40 12 -60 0 Z M 10 -30 Q 40 -50 70 -30 Q 40 -14 10 -30 Z M -90 50 L -90 40 L 90 40 L 90 50 Z',
  ],
];

const SCREENS = [
  { x: 560, Known: HoloVillage },
  { x: 800, Known: HoloCity },
  { x: 1040, Known: HoloStation },
];

function HoloScreen({ x, Known, k }) {
  const appear = { animationDelay: `calc(var(--intro-len) * ${(0.615 + k * 0.014).toFixed(3)})` };
  return (
    <g transform={`translate(${x}, 210)`}>
      <g className="intro-fn-screen" style={appear}>
        <g className="intro-fn-holoflicker" style={{ animationDelay: `${k * 0.4}s` }}>
          <rect x="-110" y="-72" width="220" height="144" rx="6" fill="#04121a" opacity="0.85" />
          <rect x="-110" y="-72" width="220" height="144" rx="6" fill="url(#introFnHolo)" stroke="#7fe8ff" strokeWidth="2.5" />
          <rect x="-110" y="-72" width="220" height="144" rx="6" fill="url(#introHoloGlow)" opacity="0.6" />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="-106" y1={-66 + i * 12} x2="106" y2={-66 + i * 12} stroke="#bff4ff" strokeWidth="1" opacity="0.12" />
          ))}
          <g className="intro-fn-known">
            <Known />
          </g>
          <g className="intro-fn-unk intro-fn-unk--a">
            <path d={UNKNOWN[k][0]} fill="#0a1a22" stroke="#7fe8ff" strokeWidth="1.2" opacity="0.95" />
          </g>
          <g className="intro-fn-unk intro-fn-unk--b">
            <path d={UNKNOWN[k][1]} fill="#0a1a22" stroke="#7fe8ff" strokeWidth="1.2" opacity="0.95" fillRule="evenodd" />
          </g>
          <g className="intro-fn-glitch">
            <rect x="-110" y={-30 + k * 14} width="220" height="7" fill="#bff4ff" opacity="0.5" />
            <rect x="-110" y={18 - k * 10} width="220" height="4" fill="#ff7ac0" opacity="0.4" />
          </g>
        </g>
      </g>
    </g>
  );
}

function Inside() {
  return (
    <g className="intro-fn-int">
      <g className="intro-fn-cam2">
        <rect x="-200" y="-100" width="2000" height="1100" fill="#05060c" />
        {/* ceiling, floor and walls */}
        <path d={`M ${NEAR.l} ${NEAR.top} L ${NEAR.r} ${NEAR.top} L ${FAR.r} ${FAR.top} L ${FAR.l} ${FAR.top} Z`} fill="#0b0d14" />
        <path d={`M ${NEAR.l} ${NEAR.bottom} L ${NEAR.r} ${NEAR.bottom} L ${FAR.r} ${FAR.bottom} L ${FAR.l} ${FAR.bottom} Z`} fill="url(#introFnFloor)" />
        <path d={`M ${NEAR.l} ${NEAR.bottom} L ${NEAR.l} 1000 L ${NEAR.r} 1000 L ${NEAR.r} ${NEAR.bottom} Z`} fill="#1c2230" />
        <rect x={FAR.l} y={FAR.top} width={FAR.r - FAR.l} height={FAR.bottom - FAR.top} fill="#020306" />
        {/* the walkway's guide lines, converging far off */}
        {[-0.22, 0.22].map((u) => (
          <line key={u} x1={800 + u * 2000} y1={NEAR.bottom} x2={800 + u * 160} y2={FAR.bottom} stroke="#3de0ff" strokeWidth="2" opacity="0.25" />
        ))}
        {ROW_DEPTHS.map((_, i) => (
          <HallRow key={i} i={ROW_DEPTHS.length - 1 - i} />
        ))}
        {/* the projector's cone up to the screens */}
        <g className="intro-fn-cone">
          <path d="M 790 400 L 810 400 L 1150 290 L 450 290 Z" fill="url(#introFnCone)" />
          <ellipse cx="800" cy="402" rx="26" ry="5" fill="#3de0ff" opacity="0.6" />
        </g>
        {SCREENS.map((s, k) => (
          <HoloScreen key={k} k={k} x={s.x} Known={s.Known} />
        ))}

        {/* the survivor comes in past the viewer, from behind, and walks
            away down the hall to below the screens */}
        <g className="intro-fn-enter">
          <IntroSurvivor
            pose="walkAway"
            outfit="space"
            legClasses={['intro-fn-bleg2', 'intro-fn-bleg2 intro-fn-bleg2--b']}
            armClasses={['intro-fn-barm2 intro-fn-barm2--b', 'intro-fn-barm2']}
          />
        </g>
        {/* ...then turns to face the viewer */}
        <g transform="translate(680, 620)">
          <g className="intro-fn-front">
            <IntroSurvivor pose="stand" outfit="space" headClass="intro-fn-look" />
          </g>
        </g>
      </g>
    </g>
  );
}

export function FinaleScene() {
  return (
    <>
      <defs>
        <IntroDefs />
        <SpaceDefs />
        <FinaleDefs />
      </defs>
      <rect x="-200" y="-100" width="2000" height="1100" fill="#04050a" />
      <Inside />
      <Outside />
      <rect x="-200" y="-100" width="2000" height="1100" fill="url(#introFnVignette)" pointerEvents="none" />

      {/* the end: white, then the stars the credits roll over */}
      <g className="intro-fn-outro">
        <rect x="-200" y="-100" width="2000" height="1100" fill="#04050a" />
        {/* no star of its own here: the star is the ark's beacon, and the
            ark is seen again in the credits, the star on its keel */}
        <StarField count={160} seed={5} y0={-40} y1={940} dim={0.9} />
      </g>
      <rect className="intro-fn-white" x="-200" y="-100" width="2000" height="1100" fill="#ffffff" />
    </>
  );
}

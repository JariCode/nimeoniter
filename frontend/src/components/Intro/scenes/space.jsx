import { ArkStar, IntroDefs, StarField } from './common';
import { SKY_MOON, SKY_STAR } from './sky';
import { IntroSurvivor } from './IntroSurvivor';

// The space world's story intros (world 3). Everything is drawn here: the
// game's space buildings (BaseWorld/buildings/space.jsx) carry the game's own
// classes (building-pop, neon-pulse, skyscraper-beacon,
// christmas-light-glow), which the intro must never use.

// ---------------------------------------------------------------------------
// Gradients
// ---------------------------------------------------------------------------

// The space intros' gradients, all `intro`-prefixed ids. Copies of the
// game's own space look — they MUST keep matching their sources, so if one
// changes there, change it here too:
//   introSuit         = SurvivorFace.jsx jacketSpace (the spacesuit;
//                       IntroSurvivor's outfit="space" uses it)
//   introHelmetShell  = SurvivorFace.jsx helmetShell (the helmet shell; also
//                       IntroSurvivor's)
//   introSpaceMetal / introSpaceMetalDark / introSpaceGlass
//                     = BaseWorld.jsx spaceMetal / spaceMetalDark /
//                       spaceGlassCyan
//   introSpaceSky     = data/spaceEnv.js SPACE_SKY_STOPS.dusk
//   introSpaceDeck    = data/spaceEnv.js SPACE_GROUND_STOPS.winter
// Every space scene includes these (and IntroDefs).
export function SpaceDefs() {
  return (
    <>
      <linearGradient id="introSuit" x1="0" y1="0" x2="0.2" y2="1">
        <stop offset="0%" stopColor="#d4d8de" />
        <stop offset="55%" stopColor="#b6bcc4" />
        <stop offset="100%" stopColor="#848c96" />
      </linearGradient>
      <radialGradient id="introHelmetShell" cx="38%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#f4f6f8" />
        <stop offset="55%" stopColor="#c8ccd4" />
        <stop offset="100%" stopColor="#8a929c" />
      </radialGradient>
      <linearGradient id="introSpaceMetal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#7a8494" />
        <stop offset="100%" stopColor="#363c48" />
      </linearGradient>
      <linearGradient id="introSpaceMetalDark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a5058" />
        <stop offset="100%" stopColor="#1e2228" />
      </linearGradient>
      <linearGradient id="introSpaceGlass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a0eaff" />
        <stop offset="100%" stopColor="#1a4a5a" />
      </linearGradient>
      <linearGradient id="introSpaceSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#120f24" />
        <stop offset="45%" stopColor="#1c1636" />
        <stop offset="80%" stopColor="#241a3c" />
        <stop offset="100%" stopColor="#2e1e3a" />
      </linearGradient>
      <linearGradient id="introSpaceDeck" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4a5468" />
        <stop offset="100%" stopColor="#282e3c" />
      </linearGradient>
      {/* the intro's own: thruster flame, dust/gas, the hatch's inner light */}
      <linearGradient id="introThrust" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="25%" stopColor="#bff4ff" />
        <stop offset="60%" stopColor="#3de0ff" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#3de0ff" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="introDust" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#c8ccd8" stopOpacity="0.75" />
        <stop offset="60%" stopColor="#9aa0b4" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#9aa0b4" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="introBayLight" cx="50%" cy="0%" r="90%">
        <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#fff3c4" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="introHoloGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#3de0ff" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#3de0ff" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

// The background planet, drawn like BaseWorld's SPACE_PLANET (base, shade
// and two bands), in its 'day' colours. The bands are clipped to the disc
// (clipId: a scene-unique id).
export function Planet({ x, y, r, clipId }) {
  return (
    <g>
      <clipPath id={clipId}>
        <circle cx={x} cy={y} r={r} />
      </clipPath>
      <circle cx={x} cy={y} r={r} fill="#9aa8c4" />
      <g clipPath={`url(#${clipId})`}>
        <ellipse cx={x + r * 0.09} cy={y + r * 0.09} rx={r} ry={r} fill="#4a5470" opacity="0.4" />
        <ellipse cx={x - r * 0.6} cy={y - r * 0.15} rx={r * 1.1} ry={r * 0.22} fill="#d8e0ee" opacity="0.5" />
        <ellipse cx={x - r * 0.5} cy={y + r * 0.3} rx={r * 1.05} ry={r * 0.18} fill="#d8e0ee" opacity="0.3" />
      </g>
    </g>
  );
}

// The ark: the same ArkStar as in every intro, drifting slowly across the
// stars over the whole intro (`driftClass`). Far bigger than in the
// village (1–1.1) and the city (1–1.15): in space it is closer than ever,
// and closer still once it has answered (space_reply; even at its flare
// it stays clear of the hologram panel below it).
function Ark({ x, y, size, driftClass, className }) {
  return (
    <g className={driftClass}>
      <ArkStar x={x} y={y} size={size} className={className} />
    </g>
  );
}

// ---------------------------------------------------------------------------
// space_landing — a shuttle sets down on the station's unfinished landing
// deck (the bare steel frame, no plates yet — the landing pad the player
// builds next is not shown finished; temporary beacons mark the spot).
//  0–6 s   the shuttle descends on its thrusters and touches down; dust and
//          gas spread across the deck
//  7–14 s  the rear hatch — the shuttle's rear wall, hinged at the bottom
//          like a cargo ramp — swings down onto the deck and light spills
//          out; the survivor, in the white spacesuit, comes out of the rear
//          and walks down the ramp (side view, like city_neon's walk)
//  14–20 s at the foot of the ramp a step forward, then he looks up: the
//          ark, a small light drifting among the stars
// Draw order keeps him off the hull: the ramp, the survivor, then the hull —
// while he is still inside, the hull hides him, and he comes into view past
// its rear end; the hull is never drawn over by him.
// The flames are off long before he comes out (they stop at 6.6 s).
// ---------------------------------------------------------------------------

// The hull: nose to the left, the rear end at x 836 — the rear hatch (the
// ramp, hinged at the sill (836,552)) closes it.
const HULL =
  'M 300 500 Q 304 432 380 410 Q 440 393 520 388 L 836 384 L 836 560 L 360 560 Q 306 552 300 500 Z';

function ShuttleBack() {
  return (
    <g>
      {/* thrusters: nozzles and flames (flames only while descending) */}
      <g className="intro-sl-flame">
        {[430, 650].map((x) => (
          <g key={x} transform={`translate(${x}, 578)`}>
            <g className="intro-sl-flicker">
              <path d="M -16 0 Q -10 70 0 118 Q 10 70 16 0 Z" fill="url(#introThrust)" />
              <path d="M -7 0 Q -4 34 0 56 Q 4 34 7 0 Z" fill="#ffffff" opacity="0.9" />
            </g>
          </g>
        ))}
      </g>
      {[430, 650].map((x) => (
        <path key={x} d={`M ${x - 14} 560 L ${x + 14} 560 L ${x + 18} 580 L ${x - 18} 580 Z`} fill="url(#introSpaceMetalDark)" stroke="#12151c" strokeWidth="1.5" />
      ))}
      {/* landing legs */}
      <path d="M 384 556 L 352 598" stroke="#3a4048" strokeWidth="6" strokeLinecap="round" />
      <path d="M 766 556 L 796 598" stroke="#3a4048" strokeWidth="6" strokeLinecap="round" />
      <rect x="336" y="596" width="32" height="6" rx="2" fill="#4a5058" />
      <rect x="782" y="596" width="30" height="6" rx="2" fill="#4a5058" />
    </g>
  );
}

function ShuttleFront() {
  return (
    <g>
      <path d={HULL} fill="url(#introSpaceMetal)" stroke="#12151c" strokeWidth="2.5" />
      {/* tail fin, cockpit glass, panel lines, an orange stripe */}
      <path d="M 690 388 L 744 330 L 790 330 L 812 386 Z" fill="url(#introSpaceMetalDark)" stroke="#12151c" strokeWidth="2" />
      <path d="M 318 470 Q 330 432 380 418 L 424 413 L 424 452 Q 362 455 318 470 Z" fill="url(#introSpaceGlass)" stroke="#12151c" strokeWidth="2" />
      <path d="M 340 452 Q 352 432 384 424" stroke="#eafcff" strokeWidth="2" fill="none" opacity="0.5" />
      {[480, 600, 700].map((x) => (
        <line key={x} x1={x} y1="392" x2={x} y2="558" stroke="#12151c" strokeWidth="1.2" opacity="0.5" />
      ))}
      <path d="M 330 524 L 760 524 L 760 532 L 336 532 Z" fill="#e8a23d" opacity="0.75" />
      <path d="M 384 404 Q 520 386 836 386" stroke="#aab4c4" strokeWidth="2" fill="none" opacity="0.5" />
      {/* the rear bulkhead: its frame and a warning band */}
      <path d="M 824 392 L 824 554" stroke="#12151c" strokeWidth="2" opacity="0.7" />
      <path d="M 826 540 L 834 540 L 834 552 L 826 552 Z" fill="#f0c040" opacity="0.6" />
      <circle cx="320" cy="500" r="3" fill="#ff5a5a" />
      <circle cx="830" cy="372" r="3" fill="#3de0ff" />
    </g>
  );
}

// The unfinished deck: a steel frame — a front beam, the back rail and the
// cross members between them, the truss underneath, open space between.
function DeckFrame() {
  return (
    <g>
      <rect x="-200" y="584" width="2000" height="5" fill="#2e333d" />
      {Array.from({ length: 24 }, (_, i) => {
        const xb = -160 + i * 84;
        return <line key={i} x1={xb} y1="586" x2={xb - 30 + i * 2.5} y2="606" stroke="#3e4450" strokeWidth="5" />;
      })}
      <rect x="-200" y="600" width="2000" height="14" fill="url(#introSpaceMetal)" stroke="#12151c" strokeWidth="1.5" />
      {Array.from({ length: 14 }, (_, i) => (
        <g key={i}>
          <line x1={-120 + i * 140} y1="614" x2={-120 + i * 140} y2="760" stroke="#2a2f38" strokeWidth="7" />
          <line x1={-120 + i * 140} y1="614" x2={20 + i * 140} y2="760" stroke="#2a2f38" strokeWidth="4" />
        </g>
      ))}
      <rect x="-200" y="756" width="2000" height="10" fill="#2a2f38" />
    </g>
  );
}

export function LandingScene() {
  return (
    <>
      <defs>
        <IntroDefs />
        <SpaceDefs />
      </defs>

      <rect x="-200" y="-100" width="2000" height="1100" fill="url(#introSpaceSky)" />
      <StarField count={150} seed={41} y0={0} y1={600} dim={0.9} />
      <Planet x={SKY_MOON.x} y={SKY_MOON.y} r={110} clipId="introSlPlanet" />
      <Ark x={SKY_STAR.x} y={SKY_STAR.y} size={2.4} driftClass="intro-sl-ark" />

      {/* the station far off to the right: dark modules with small lights */}
      <g>
        <rect x="1180" y="530" width="120" height="56" rx="10" fill="#1e2228" />
        <circle cx="1380" cy="548" r="40" fill="#1e2228" />
        <rect x="1300" y="560" width="200" height="26" fill="#1e2228" />
        <circle cx="1210" cy="552" r="2.5" fill="#ffd97a" />
        <circle cx="1380" cy="540" r="2.5" fill="#3de0ff" />
        <circle cx="1460" cy="572" r="2.5" fill="#ffd97a" />
      </g>

      <DeckFrame />
      {/* temporary landing beacons */}
      {[300, 880].map((x, i) => (
        <g key={x}>
          <rect x={x - 6} y="588" width="12" height="12" fill="#2a2f38" />
          <circle cx={x} cy="584" r="5" fill="#ffb84a" className="intro-sl-beacon" style={{ animationDelay: `${i * 0.6}s` }} />
        </g>
      ))}

      {/* the shuttle, back layers: flames, nozzles, landing legs */}
      <g className="intro-sl-ship">
        <ShuttleBack />
      </g>

      {/* light from the open rear, spilling onto the deck */}
      <g className="intro-sl-spill">
        <path d="M 836 392 L 836 556 L 1010 604 L 1010 470 Z" fill="url(#introBayLight)" />
        <path d="M 836 392 L 836 556 L 1010 604 L 1010 470 Z" fill="#fff3c4" opacity="0.08" />
      </g>

      {/* the rear hatch: closed, it stands up as the shuttle's rear wall;
          hinged at the sill (836,552), it swings down into a ramp onto the
          deck at (988,600). It rides down with the shuttle. */}
      <g className="intro-sl-ship">
        <g transform="translate(836, 552) rotate(17.53)">
          <g className="intro-sl-ramp">
            <rect x="0" y="-6" width="162" height="12" rx="2" fill="url(#introSpaceMetal)" stroke="#12151c" strokeWidth="1.5" />
            {Array.from({ length: 9 }, (_, i) => (
              <line key={i} x1={12 + i * 17} y1="-6" x2={12 + i * 17} y2="6" stroke="#12151c" strokeWidth="1.2" opacity="0.6" />
            ))}
          </g>
        </g>
      </g>

      {/* the survivor coming out of the rear and down the ramp */}
      <g transform="translate(784, 552)">
        <g className="intro-sl-walking">
          <g transform="scale(0.8)">
            <IntroSurvivor
              pose="walk"
              outfit="space"
              legClasses={['intro-sl-leg', 'intro-sl-leg intro-sl-leg--b']}
              armClasses={['intro-sl-arm', 'intro-sl-arm intro-sl-arm--b']}
            />
          </g>
        </g>
      </g>

      {/* the shuttle, front layers: the hull (hides him while he is still
          inside) */}
      <g className="intro-sl-ship">
        <ShuttleFront />
      </g>

      {/* dust and gas thrown across the deck at touchdown */}
      {[
        [430, 'intro-sl-dust intro-sl-dust--l'],
        [430, 'intro-sl-dust intro-sl-dust--r'],
        [650, 'intro-sl-dust intro-sl-dust--l'],
        [650, 'intro-sl-dust intro-sl-dust--r'],
      ].map(([x, cls], i) => (
        <g key={i} transform={`translate(${x}, 590)`}>
          <ellipse cx="0" cy="0" rx="90" ry="22" fill="url(#introDust)" className={cls} />
        </g>
      ))}

      {/* at the foot of the ramp: turns to the viewer where he stopped,
          then looks up */}
      <g transform="translate(1020, 600)">
        <g className="intro-sl-stand">
          <g transform="scale(0.8)">
            <IntroSurvivor pose="stand" outfit="space" headClass="intro-sl-look" gazeClass="intro-sl-gaze" />
          </g>
        </g>
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#introVignette)" />
    </>
  );
}

// ---------------------------------------------------------------------------
// space_reply — the comms tower in its last stage of building (scaffolding
// round the mast's foot, a work light, the base's panels still open): the
// dish is powered up for the first time, so the tower the player builds is
// not shown finished.
//  0–5 s   the two small antenna arrays and the dish turn toward the ark
//  5–9 s   the survivor sends the signal at the console: a pulse of light
//          leaves the dish for the sky
//  9–13 s  silence — only the ark's slow pulse and a blinking cursor
//  13–17 s the ark flares and an answer comes back down to the dish
//  17–22 s above the console: REBUILDER DETECTED
// Left to right: survivor (x 640), console (x 684–804), the mast (x 1180)
// — side by side; the pulses travel high above him, the hologram starts
// right of his hand.
// ---------------------------------------------------------------------------

// The dish's aim: from its pivot (1180,320) to the ark (SKY_STAR, where the
// star stands in every intro and in the game's sky). reach = the distance,
// which the signal pulses travel (Intro.css intro-sr-out / intro-sr-in).
const DISH = { x: 1180, y: 320, angle: -165.2, reach: 502 };

function Dish() {
  return (
    <g>
      {/* invisible: centres the group's box on the pivot, so the turn is
          about the mount */}
      <circle r="80" fill="none" />
      <rect x="-8" y="-9" width="16" height="18" rx="3" fill="url(#introSpaceMetalDark)" stroke="#12151c" strokeWidth="1.5" />
      <ellipse cx="26" cy="0" rx="11" ry="50" fill="url(#introSpaceGlass)" stroke="#12151c" strokeWidth="1.5" />
      <path d="M 26 -50 Q -6 0 26 50" stroke="#7a8494" strokeWidth="7" fill="none" />
      <path d="M 26 -46 L 72 0 L 26 46" stroke="#4a5058" strokeWidth="2" fill="none" />
      <rect x="70" y="-5" width="12" height="10" rx="2" fill="#4a5058" />
      <circle className="intro-sr-dishglow" cx="76" cy="0" r="14" fill="#ffe6a0" opacity="0" />
    </g>
  );
}

// A small antenna array: a boom with cross elements, pivoting at its middle.
function Array_({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${DISH.angle})`}>
      <g className="intro-sr-array">
        <circle r="26" fill="none" />
        <line x1="-22" y1="0" x2="22" y2="0" stroke="#7a8494" strokeWidth="3" />
        {[-14, -4, 6, 16].map((cx) => (
          <line key={cx} x1={cx} y1="-9" x2={cx} y2="9" stroke="#aab4c4" strokeWidth="2" />
        ))}
      </g>
    </g>
  );
}

function Mast() {
  return (
    <g>
      {/* base housing, a side panel still open: cables hanging out */}
      <rect x="1146" y="540" width="68" height="60" fill="url(#introSpaceMetalDark)" stroke="#12151c" strokeWidth="1.5" />
      <rect x="1154" y="552" width="22" height="34" fill="#0c0e14" />
      <path d="M 1176 552 L 1192 548 L 1192 584 L 1176 586 Z" fill="#4a5058" stroke="#12151c" strokeWidth="1" />
      <path d="M 1158 556 Q 1162 578 1158 590 M 1166 556 Q 1172 574 1168 592" stroke="#e8a23d" strokeWidth="1.6" fill="none" />
      {/* lattice mast */}
      <line x1="1166" y1="540" x2="1173" y2="330" stroke="#5a6270" strokeWidth="4" />
      <line x1="1194" y1="540" x2="1187" y2="330" stroke="#5a6270" strokeWidth="4" />
      {Array.from({ length: 10 }, (_, i) => {
        const y0 = 540 - i * 21;
        return <line key={i} x1={1166 + i * 0.7} y1={y0} x2={1194 - (i + 1) * 0.7} y2={y0 - 21} stroke="#5a6270" strokeWidth="2" />;
      })}
      {/* side arms for the two antenna arrays */}
      <line x1="1173" y1="410" x2="1132" y2="410" stroke="#5a6270" strokeWidth="3" />
      <line x1="1187" y1="410" x2="1228" y2="410" stroke="#5a6270" strokeWidth="3" />
      <Array_ x={1132} y={410} />
      <Array_ x={1228} y={410} />
    </g>
  );
}

function Scaffold() {
  return (
    <g stroke="#8a7a5a" strokeWidth="3">
      <line x1="1128" y1="600" x2="1128" y2="440" />
      <line x1="1232" y1="600" x2="1232" y2="440" />
      {[560, 500, 440].map((y) => <line key={y} x1="1124" y1={y} x2="1236" y2={y} />)}
      <line x1="1128" y1="560" x2="1232" y2="500" strokeWidth="2" />
      <line x1="1232" y1="560" x2="1128" y2="500" strokeWidth="2" />
      <rect x="1122" y="496" width="116" height="7" fill="#6a5a3e" stroke="#3a3022" strokeWidth="1" />
      {/* work light clamped to the top rail, lighting the mast */}
      <rect x="1116" y="430" width="14" height="10" rx="2" fill="#2a2f38" stroke="none" />
      <path d="M 1130 435 L 1200 400 L 1200 480 Z" fill="#fff3c4" opacity="0.12" stroke="none" />
      <circle cx="1128" cy="435" r="3" fill="#fff3c4" stroke="none" />
    </g>
  );
}

function Console() {
  return (
    <g>
      <rect x="694" y="516" width="100" height="84" fill="url(#introSpaceMetalDark)" stroke="#12151c" strokeWidth="1.5" />
      {/* sloped control panel on top: the send key under the hand */}
      <path d="M 684 506 L 800 494 L 804 512 L 690 524 Z" fill="url(#introSpaceMetal)" stroke="#12151c" strokeWidth="1.5" />
      <circle cx="700" cy="512" r="6" fill="#ff7a5a" className="intro-sr-key" />
      {[724, 744, 764, 784].map((x, i) => (
        <rect key={x} x={x - 5} y={505 - i * 2} width="10" height="5" rx="1" fill={i % 2 ? '#3de0ff' : '#ffd97a'} opacity="0.75" />
      ))}
      {/* small screen: a blinking cursor */}
      <rect x="708" y="530" width="72" height="40" rx="3" fill="#06141a" stroke="#1d3a33" strokeWidth="1.5" />
      <rect x="716" y="542" width="8" height="14" fill="#7dffc8" className="intro-sr-cursor" />
      {/* hologram projector on the console's back edge */}
      <rect x="760" y="486" width="24" height="8" rx="2" fill="#2a2f38" />
      <circle cx="772" cy="486" r="3" fill="#3de0ff" />
    </g>
  );
}

export function ReplyScene() {
  return (
    <>
      <defs>
        <IntroDefs />
        <SpaceDefs />
      </defs>

      <rect x="-200" y="-100" width="2000" height="1100" fill="url(#introSpaceSky)" />
      <StarField count={160} seed={57} y0={0} y1={600} dim={0.9} />
      <Planet x={SKY_MOON.x} y={SKY_MOON.y} r={90} clipId="introSrPlanet" />
      <Ark x={SKY_STAR.x} y={SKY_STAR.y} size={2.4} driftClass="intro-sr-ark" className="intro-sr-flare" />

      {/* station modules behind, on the left */}
      <g>
        <circle cx="160" cy="560" r="44" fill="#1e2228" />
        <rect x="200" y="548" width="180" height="52" rx="12" fill="#1e2228" />
        <circle cx="150" cy="548" r="2.5" fill="#ffd97a" />
        <circle cx="300" cy="566" r="2.5" fill="#3de0ff" />
      </g>

      {/* the finished deck plating (built with the landing pad) */}
      <rect x="-200" y="600" width="2000" height="400" fill="url(#introSpaceDeck)" />
      <rect x="-200" y="598" width="2000" height="4" fill="#5a6478" />
      {Array.from({ length: 18 }, (_, i) => (
        <line key={i} x1={-100 + i * 110} y1="602" x2={-400 + i * 150} y2="900" stroke="#12151c" strokeWidth="1" opacity="0.4" />
      ))}

      <Scaffold />
      <Mast />
      <g transform={`translate(${DISH.x}, ${DISH.y}) rotate(${DISH.angle})`}>
        <g className="intro-sr-dish">
          <Dish />
        </g>
        {/* the signal going out, then the answer coming back */}
        <g className="intro-sr-out">
          <line x1="-40" y1="0" x2="0" y2="0" stroke="#9ff5ff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <circle r="7" fill="#e8fdff" />
          <circle r="16" fill="#3de0ff" opacity="0.3" />
        </g>
        <g className="intro-sr-in">
          <line x1="0" y1="0" x2="40" y2="0" stroke="#ffe6a0" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <circle r="7" fill="#fff8e0" />
          <circle r="16" fill="#ffd97a" opacity="0.3" />
        </g>
      </g>

      <Console />

      {/* the reply: a hologram over the console */}
      <g className="intro-sr-holo">
        <path d="M 764 490 L 676 404 L 1094 404 L 780 490 Z" fill="#3de0ff" opacity="0.08" />
        <rect x="676" y="336" width="418" height="68" rx="6" fill="#06222c" opacity="0.75" stroke="#3de0ff" strokeWidth="2" />
        <rect x="660" y="320" width="450" height="100" fill="url(#introHoloGlow)" />
        <text
          x="885"
          y="381"
          className="intro-sr-text"
          fontFamily="'Courier New', monospace"
          fontSize="30"
          fontWeight="bold"
          textAnchor="middle"
          fill="#9ff3ff"
          letterSpacing="2"
        >
          REBUILDER DETECTED
        </text>
      </g>

      {/* the survivor at the console, hand on the send key */}
      <g transform="translate(640, 600) scale(0.95)">
        <IntroSurvivor pose="tune" outfit="space" headClass="intro-sr-look" gazeClass="intro-sr-gaze" />
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#introVignette)" />
    </>
  );
}

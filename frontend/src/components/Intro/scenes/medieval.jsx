// The three medieval story intros, drawn in the intro's 1600x900 frame
// (preserveAspectRatio slice). Layout rules, so nothing important is lost on
// any landscape screen:
//  - everything important stays within roughly x 250–1350, y 120–640;
//  - the bottom of the frame (below ~y 650) is left for the captions, which
//    also get a dark gradient behind them (Intro.css), so a caption never
//    covers a figure, the fire or a building.
//
// Each scene runs on a CSS timeline (Intro.css) whose length is the intro's
// `duration`, passed in as --intro-len by Intro.jsx. Every animated element's
// un-animated (base) style is the scene's key frame, so with reduced motion
// (animations off) each scene is a sensible still picture.
//
// The village reuses the game's own medieval building components (moved and
// scaled as a group in the game's 400x300 world coordinates). Only the ones
// without classes of their own are used; the watchtower carries the game's
// `flag` class, so the intro draws its own tower.
//
// An intro comes BEFORE the building whose construction triggers it, so that
// building is never in its own intro (no field in neighbours, no wall in
// watchtower).
// The survivor is IntroSurvivor (~180 units tall at scale 1).

import { Well, Hut, House, Field, Storage, Fence } from '../../BaseWorld/buildings/medieval';
import {
  IntroDefs, MedievalDefs, ArkStar, StarField, IntroFire, IntroMoon,
} from './common';
import { SKY_STAR } from './sky';
import { IntroSurvivor } from './IntroSurvivor';
import { IntroVillager } from './IntroVillager';

// A row of dark pines along a baseline, for forest edges.
function PineRow({ x0, x1, baseY, height = 120, fill = '#141018', seed = 1 }) {
  const trees = [];
  let x = x0;
  let i = 0;
  while (x < x1) {
    const f = Math.abs(Math.sin((i + 1) * 9.7 + seed));
    const h = height * (0.7 + f * 0.5);
    const w = h * 0.42;
    trees.push(
      <path key={i} d={`M ${x - w / 2} ${baseY} L ${x} ${baseY - h} L ${x + w / 2} ${baseY} Z`} fill={fill} />
    );
    x += w * 0.55;
    i += 1;
  }
  return <g>{trees}</g>;
}

// Plain night sky as one big rect (taller than the frame so the awakening
// camera can rise into it).
function SkyRect({ y = -700, height = 1400, fill }) {
  return <rect x="-200" y={y} width="2000" height={height} fill={fill} />;
}

// ---------------------------------------------------------------------------
// medieval_awakening — night, the fire dying down, the survivor waking alone.
//  0–5 s   asleep on the ground beside the dying fire
//  5–10 s  sits up and looks around (a small head tilt and a glance to each
//          side — no big head turn): nothing
//  10–16 s camera rises into the sky: one star pulses brighter than the rest
//  16–22 s back down; stands up and tosses a log on the fire, the flame
//          flares up; arm lowered, he stands watching it
// The survivor always stays clear of the flames: the fire is at x 1000 and
// even fully flared reaches no further left than x ~944, while the survivor
// stays left of x ~925 in every pose (the log only leaves the hands toward
// the fire).
// ---------------------------------------------------------------------------
export function AwakeningScene() {
  return (
    <>
      <defs>
        <IntroDefs />
        <linearGradient id="introSkyAwakening" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#04060f" />
          <stop offset="70%" stopColor="#0d1228" />
          <stop offset="100%" stopColor="#1c2342" />
        </linearGradient>
      </defs>

      <g className="intro-aw-camera">
        <SkyRect fill="url(#introSkyAwakening)" y={-700} height={1240} />
        <StarField count={170} seed={3} y0={-680} y1={500} />
        <IntroMoon />
        <ArkStar x={SKY_STAR.x} y={SKY_STAR.y} size={1.1} />

        {/* distant ridge and treeline */}
        <path d="M -200 540 L -200 495 Q 200 465 520 488 Q 820 448 1120 482 Q 1420 460 1800 492 L 1800 540 Z" fill="#12131d" />
        <PineRow x0={-200} x1={330} baseY={542} height={110} fill="#0c0d14" seed={2} />
        <PineRow x0={1330} x1={1820} baseY={542} height={120} fill="#0c0d14" seed={5} />
        <rect x="-200" y="535" width="2000" height="800" fill="url(#introGround)" />

        {/* the camp's tent — the only thing standing */}
        <g transform="translate(440, 600)">
          <ellipse cx="0" cy="2" rx="96" ry="10" fill="#000" opacity="0.45" />
          <path d="M -90 0 L 0 -124 L 90 0 Z" fill="#3a2f1c" stroke="#1c150d" strokeWidth="2" />
          <path d="M 0 -124 L 90 0 L 54 0 Z" fill="#2b2115" />
          <path d="M -22 0 L 0 -56 L 22 0 Z" fill="#0d0b07" />
          <line x1="0" y1="-124" x2="0" y2="-140" stroke="#241d13" strokeWidth="3" />
        </g>

        <IntroFire x={1000} y={600} size={1.3} fireClass="intro-aw-fire" glowClass="intro-aw-fireglow" />
        {/* sparks when the log goes in */}
        <g transform="translate(1000, 520)">
          <g className="intro-aw-embers">
            <circle cx="-14" cy="0" r="2.4" fill="#ffd27a" />
            <circle cx="6" cy="-12" r="2" fill="#ffb44a" />
            <circle cx="18" cy="4" r="1.8" fill="#ffe2a0" />
            <circle cx="-4" cy="-24" r="1.6" fill="#ffd27a" />
          </g>
        </g>

        {/* the survivor: asleep → sitting up, looking around → standing, tossing a log */}
        {/* all three poses at the same scale, the sitting and standing ones
            where the lying one's hips are: he sits up and stands up in place */}
        <g transform="translate(880, 602) scale(0.85)">
          <g className="intro-aw-lie"><IntroSurvivor pose="lie" /></g>
        </g>
        <g transform="translate(836, 602) scale(0.85)">
          <g className="intro-aw-sit">
            <IntroSurvivor pose="sit" headClass="intro-aw-look" gazeClass="intro-aw-gaze" />
          </g>
        </g>
        <g transform="translate(832, 602) scale(0.85)">
          <g className="intro-aw-toss"><IntroSurvivor pose="toss" logClass="intro-aw-log" /></g>
          <g className="intro-aw-stand"><IntroSurvivor pose="stand" /></g>
        </g>
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#introVignette)" />
    </>
  );
}

// ---------------------------------------------------------------------------
// medieval_neighbours — evening, the first three buildings stand (the field,
// whose building triggers this intro, comes after it).
//  0–4 s   the survivor at the edge of the field
//  4–10 s  villagers (IntroVillager: a woman, an old man, a child, a farmer)
//          come out of the forest edge toward the light, seen from the side
//          as they walk (a stride like city_neon's), turning to face the
//          camp once they arrive
//  10–14 s they reach the camp; one raises a hand in greeting
//  14–18 s the star flashes in the sky
// ---------------------------------------------------------------------------
export function NeighboursScene() {
  const newcomers = [
    { x: 630, y: 604, look: 'woman', s: 0.56 },
    { x: 702, y: 614, look: 'elder', s: 0.58 },
    { x: 762, y: 620, look: 'child', s: 0.4 },
    { x: 830, y: 610, look: 'farmer', s: 0.58, waving: true },
  ];
  return (
    <>
      <defs>
        <IntroDefs />
        <MedievalDefs />
        <linearGradient id="introSkyDusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#151834" />
          <stop offset="55%" stopColor="#3e3356" />
          <stop offset="85%" stopColor="#8a5550" />
          <stop offset="100%" stopColor="#b8704a" />
        </linearGradient>
      </defs>

      <SkyRect y={0} height={520} fill="url(#introSkyDusk)" />
      <StarField count={60} seed={7} y0={10} y1={300} dim={0.7} />
      <IntroMoon />
      <ArkStar x={SKY_STAR.x} y={SKY_STAR.y} size={1} />
      <g transform={`translate(${SKY_STAR.x}, ${SKY_STAR.y})`}>
        <circle r="80" fill="url(#introArkHalo)" className="intro-nb-flash" />
      </g>

      {/* hills, ground, forest edge on the left */}
      <path d="M -200 510 L -200 440 Q 300 395 700 430 Q 1100 385 1800 435 L 1800 510 Z" fill="#2a2236" />
      {/* the ground reaches up under the village, so the house (base ~y 465)
          stands on it instead of floating against the hills */}
      <rect x="-200" y="452" width="2000" height="540" fill="url(#introGround)" />
      <PineRow x0={-200} x1={470} baseY={560} height={170} fill="#120f16" seed={3} />
      <PineRow x0={-200} x1={330} baseY={595} height={150} fill="#0c0a0f" seed={8} />

      {/* the village so far: well, hut, house (game coordinates). No field:
          building it is what this intro comes before — it appears in the
          game only after the intro */}
      <g transform="translate(470, 20) scale(2)">
        <Well justBuilt={null} />
        <House justBuilt={null} />
        <Hut justBuilt={null} />
      </g>

      <IntroFire x={1140} y={560} size={1} />

      {/* the survivor at the field's edge, facing the forest */}
      <g transform="translate(1050, 592) scale(-0.6, 0.6)">
        <IntroSurvivor pose="stand" />
      </g>

      {/* newcomers walking in from the forest edge: seen from the side while
          they walk, turning to face the camp once they arrive */}
      <g className="intro-nb-walk">
        {newcomers.map((n, i) => (
          <g key={i} transform={`translate(${n.x}, ${n.y}) scale(${n.s})`}>
            <g className="intro-nb-walking">
              <IntroVillager
                look={n.look}
                pose="walk"
                legClasses={['intro-nb-leg', 'intro-nb-leg intro-nb-leg--b']}
                armClasses={['intro-nb-arm', 'intro-nb-arm intro-nb-arm--b']}
              />
            </g>
            <g className="intro-nb-standing">
              <IntroVillager look={n.look} waving={n.waving} armClass="intro-nb-wave" />
            </g>
          </g>
        ))}
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#introVignette)" />
    </>
  );
}

// ---------------------------------------------------------------------------
// medieval_watchtower — night, the village built and lit, all but the wall
// (whose building triggers this intro, and which comes after it).
//  0–5 s   the survivor climbs the watchtower ladder, hands and knees
//          alternating rung by rung, until the hands reach the deck's edge;
//          then pulls up onto the deck and stands (5–6 s)
//  6–11 s  from the top: the finished village, warmly lit
//  11–16 s the star is clearly brighter than before
//  16–22 s far beyond the hills, faint artificial lights — like a city
// ---------------------------------------------------------------------------
export function WatchtowerScene() {
  const rungs = Array.from({ length: 20 }, (_, i) => 340 + i * 28);
  // The far-off city: a skyline rising just above the hills on the open
  // horizon between the house and the watchtower, [x, width, top]. Its
  // bottom is hidden behind the ridge.
  const cityTowers = [
    [748, 18, 392], [768, 14, 384], [784, 22, 372], [808, 12, 386], [822, 20, 362],
    [844, 16, 378], [862, 26, 350], [890, 14, 374], [906, 20, 366], [928, 12, 382],
    [942, 22, 370], [966, 16, 386], [984, 18, 378], [1004, 14, 392],
  ];
  const NEON = ['#3de0ff', '#ffd23d', '#ff3d9a', '#e6f3ff'];
  return (
    <>
      <defs>
        <IntroDefs />
        <MedievalDefs />
        <linearGradient id="introSkyWatch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#05070f" />
          <stop offset="75%" stopColor="#111833" />
          <stop offset="100%" stopColor="#1e2540" />
        </linearGradient>
        <radialGradient id="introCityGlow" cx="50%" cy="100%" r="60%">
          <stop offset="0%" stopColor="#9ac8ff" stopOpacity="0.6" />
          <stop offset="45%" stopColor="#ff3d9a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ff3d9a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="introCityHaze" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#c86aff" stopOpacity="0.38" />
          <stop offset="55%" stopColor="#ff3d9a" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ff3d9a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <SkyRect y={0} height={470} fill="url(#introSkyWatch)" />
      <StarField count={140} seed={11} y0={0} y1={390} />
      <IntroMoon />
      <ArkStar x={SKY_STAR.x} y={SKY_STAR.y} size={1.1} className="intro-wt-star" />

      {/* lights far beyond the hills: a city's glow on the sky, its
          skyline and lit windows */}
      <g className="intro-wt-lights">
        <ellipse cx="876" cy="404" rx="300" ry="110" fill="url(#introCityGlow)" />
        <ellipse cx="876" cy="396" rx="230" ry="70" fill="url(#introCityHaze)" />
        {cityTowers.map(([x, w, top]) => (
          <rect key={x} x={x} y={top} width={w} height={420 - top} fill="#1b2340" stroke="#2c3860" strokeWidth="1" />
        ))}
        {cityTowers.flatMap(([x, w, top], t) =>
          Array.from({ length: Math.floor((404 - top) / 9) }, (_, r) =>
            Array.from({ length: Math.max(1, Math.floor(w / 7)) }, (_, c) => {
              const k = t * 31 + r * 7 + c * 3;
              if (k % 3 === 0) return null;
              return (
                <rect
                  key={`${t}-${r}-${c}`}
                  x={x + 3 + c * 7}
                  y={top + 5 + r * 9}
                  width="3"
                  height="3.5"
                  fill={NEON[k % 4]}
                  opacity="0.9"
                  className={k % 5 === 0 ? 'intro-twinkle' : undefined}
                  style={k % 5 === 0 ? { animationDelay: `${(k % 4) * 0.6}s` } : undefined}
                />
              );
            })
          )
        )}
        {/* the tallest tower's red warning light */}
        <circle cx="875" cy="346" r="3" fill="#ff4a4a" className="intro-twinkle" />
      </g>
      <path d="M -200 470 L -200 410 Q 150 390 420 408 Q 700 375 1000 405 Q 1350 380 1800 410 L 1800 470 Z" fill="#151a2a" />
      <rect x="-200" y="455" width="2000" height="500" fill="url(#introGround)" />

      {/* the village, lit (game coordinates). No wall: building it is what
          this intro comes before — it appears in the game only after */}
      <g transform="translate(130, 50) scale(2)">
        <Well justBuilt={null} />
        <House justBuilt={null} />
        <Hut justBuilt={null} />
        <Field justBuilt={null} />
        <Storage justBuilt={null} />
        <Fence justBuilt={null} />
      </g>
      <IntroFire x={680} y={505} size={0.9} />
      <g className="intro-wt-villageglow">
        <ellipse cx="560" cy="490" rx="460" ry="150" fill="url(#introWarmGlow)" />
      </g>

      {/* the watchtower in the foreground: legs, bracing, ladder, deck, roof */}
      <g>
        <rect x="1180" y="320" width="16" height="600" fill="#2e2418" transform="rotate(3 1188 620)" />
        <rect x="1344" y="320" width="16" height="600" fill="#2e2418" transform="rotate(-3 1352 620)" />
        <line x1="1190" y1="470" x2="1350" y2="690" stroke="#241d13" strokeWidth="7" />
        <line x1="1350" y1="470" x2="1190" y2="690" stroke="#241d13" strokeWidth="7" />
        <rect x="1240" y="330" width="6" height="590" fill="#4a3c28" />
        <rect x="1294" y="330" width="6" height="590" fill="#4a3c28" />
        {rungs.map((y) => (
          <rect key={y} x="1240" y={y} width="60" height="5" fill="#5a4a30" />
        ))}
        <rect x="1150" y="186" width="10" height="134" fill="#3a2f1c" />
        <rect x="1380" y="186" width="10" height="134" fill="#3a2f1c" />
        <path d="M 1128 190 L 1270 92 L 1412 190 Z" fill="url(#roof)" stroke="#1c150d" strokeWidth="2" />
        <path d="M 1270 92 L 1412 190 L 1386 190 L 1270 110 Z" fill="#1c150d" opacity="0.5" />
        <circle cx="1372" cy="236" r="30" fill="url(#lanternGlow)" filter="url(#softGlow)" />
        <rect x="1365" y="226" width="14" height="18" rx="3" fill="url(#paneGlow)" />
        <rect x="1150" y="318" width="240" height="20" fill="url(#wood)" stroke="#1c150d" strokeWidth="2" />
      </g>

      {/* the survivor: climbing the ladder, then at the top looking out */}
      <g transform="translate(1270, 330) scale(0.75)">
        <g className="intro-wt-climb">
          {/* mirrored on every rung, so hands and knees alternate */}
          <g className="intro-wt-step">
            <IntroSurvivor pose="climb" />
          </g>
        </g>
      </g>
      <g transform="translate(1248, 320) scale(-0.75, 0.75)">
        <g className="intro-wt-top">
          <IntroSurvivor pose="stand" />
        </g>
      </g>

      {/* front railing, in front of the survivor's legs */}
      <g>
        <rect x="1150" y="262" width="240" height="8" fill="#3a2f1c" />
        <line x1="1150" y1="292" x2="1390" y2="292" stroke="#3a2f1c" strokeWidth="4" />
        <rect x="1150" y="262" width="10" height="58" fill="#3a2f1c" />
        <rect x="1380" y="262" width="10" height="58" fill="#3a2f1c" />
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#introVignette)" />
    </>
  );
}

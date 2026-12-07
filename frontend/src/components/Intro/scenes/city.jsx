// The three city story intros, drawn in the intro's 1600x900 frame
// (preserveAspectRatio slice), with the same layout rules as the medieval
// ones (see medieval.jsx):
//  - everything important stays within roughly x 250–1350, y 120–640;
//  - the bottom of the frame (below ~y 650) is left for the captions.
//
// Each scene runs on a CSS timeline (Intro.css, intro-cn-* / intro-cs-* /
// intro-su-*) over the intro's `duration`; every animated element's
// un-animated (base) style is the scene's key frame, so with reduced motion
// each scene is a sensible still picture (the end state).
//
// An intro comes BEFORE the building whose construction triggers it, so that
// building is never in its own intro: no paved, lit street in city_neon (the
// street is still a ruin), no shop in city_static, and the skyscraper in
// city_summit is still an unfinished steel frame.
//
// The city buildings in BaseWorld/buildings/city.jsx are not reused: most
// carry the game's own classes (neon-pulse, skyscraper-beacon, ...), and the
// two that don't (Street, Shop) are exactly the ones these intros come
// before. Colours follow the game's city: CITY_SKY_STOPS' night sky and the
// neon pink/cyan/gold/violet.
//
// The survivor is IntroSurvivor in its city outfit (~180 units tall at
// scale 1).

import { IntroDefs, ArkStar, StarField, IntroMoon } from './common';
import { SKY_STAR } from './sky';
import { IntroSurvivor } from './IntroSurvivor';

const PINK = '#ff3d9a';
const CYAN = '#3de0ff';
const GOLD = '#ffd23d';
const WARM = '#ffe9a8';

// Deterministic pseudo-random in [0,1) (the same picture on every render).
function rand(seed) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

// The city's night sky (BaseWorld's CITY_SKY_STOPS.night) and a neon haze
// rising from the streets.
function CitySkyDefs() {
  return (
    <>
      <linearGradient id="introCitySky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0c0a1a" />
        <stop offset="45%" stopColor="#150f28" />
        <stop offset="80%" stopColor="#2a1030" />
        <stop offset="100%" stopColor="#170a1c" />
      </linearGradient>
      <linearGradient id="introNeonHaze" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor={PINK} stopOpacity="0.35" />
        <stop offset="45%" stopColor="#7a3aa8" stopOpacity="0.16" />
        <stop offset="100%" stopColor={CYAN} stopOpacity="0" />
      </linearGradient>
    </>
  );
}

function Sky() {
  return <rect x="-200" y="-100" width="2000" height="1100" fill="url(#introCitySky)" />;
}

// A rectangular building with a grid of windows. `lit` (0–1) is the share of
// windows that light up — each with its own delay (litClass), the rest stay
// dark; `broken` cracks a few dark panes; `ruin` gives a jagged, broken top.
function Building({ x, w, top, ground, fill, seed, lit = 0, litClass, litStart = 0, litSpread = 5, broken = 0, ruin = false, glow }) {
  const cols = Math.max(2, Math.floor((w - 16) / 22));
  const rows = Math.max(2, Math.floor((ground - top - 40) / 34));
  const cellW = (w - 16) / cols;
  const windows = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const wx = x + 8 + c * cellW + cellW * 0.18;
      const wy = top + 22 + r * 34;
      const ww = cellW * 0.64;
      const roll = rand(seed * 97 + i);
      const isLit = roll < lit;
      const colour = rand(seed * 31 + i) < 0.82 ? WARM : (rand(seed + i) < 0.5 ? CYAN : PINK);
      windows.push(
        <g key={i}>
          <rect x={wx} y={wy} width={ww} height="18" fill="#0a0912" />
          {isLit && (
            <rect
              x={wx}
              y={wy}
              width={ww}
              height="18"
              fill={colour}
              opacity="0.85"
              className={litClass}
              style={litClass ? { animationDelay: `${(litStart + rand(seed * 7 + i) * litSpread).toFixed(2)}s` } : undefined}
            />
          )}
          {!isLit && rand(seed * 53 + i) < broken && (
            <path d={`M ${wx + 1} ${wy + 2} L ${wx + ww * 0.55} ${wy + 9} L ${wx + ww - 1} ${wy + 16}`} stroke="#2e2a3a" strokeWidth="1" fill="none" opacity="0.8" />
          )}
        </g>
      );
    }
  }
  const topEdge = ruin
    ? `M ${x} ${top + 14} L ${x + w * 0.18} ${top} L ${x + w * 0.3} ${top + 18} L ${x + w * 0.46} ${top + 6} L ${x + w * 0.6} ${top + 26} L ${x + w * 0.78} ${top + 4} L ${x + w} ${top + 16}`
    : `M ${x} ${top} L ${x + w} ${top}`;
  return (
    <g>
      {glow && <rect x={x - 6} y={top - 6} width={w + 12} height={ground - top + 6} fill={glow} opacity="0.08" />}
      <path d={`${topEdge} L ${x + w} ${ground} L ${x} ${ground} Z`} fill={fill} />
      {!ruin && <rect x={x - 3} y={top - 5} width={w + 6} height="6" fill={fill} />}
      {windows}
    </g>
  );
}

// ---------------------------------------------------------------------------
// city_neon — night, a dark ruined street; the city wakes up.
//  0–5 s   the survivor walks onto the dark street from the left, seen
//          from the side (every window dark, rubble, broken panes)
//  5–9 s   reaches up to an old switch box on the wall and throws the lever:
//          sparks, and the sign above flickers and catches — neon
//  10–17 s windows light up around, one at a time
//  all along: the star between two tall buildings, a little brighter at
//          the end
// The survivor stays on the sidewalk left of the sign building's wall
// (x 960) — only the raised hand touches the switch box.
// ---------------------------------------------------------------------------
export function NeonScene() {
  const far = [
    { x: 160, w: 150, top: 300, seed: 1 },
    { x: 320, w: 130, top: 250, seed: 2 },
    { x: 470, w: 150, top: 150, seed: 3 },
    { x: 900, w: 140, top: 130, seed: 4 },
    { x: 1050, w: 130, top: 290, seed: 5 },
    { x: 1300, w: 170, top: 230, seed: 6 },
  ];
  return (
    <>
      <defs>
        <IntroDefs />
        <CitySkyDefs />
      </defs>

      <Sky />
      <StarField count={70} seed={21} y0={0} y1={300} dim={0.6} />
      <IntroMoon />
      <ArkStar x={SKY_STAR.x} y={SKY_STAR.y} size={1} className="intro-cn-star" />

      {/* far buildings: two tall ones frame the star */}
      {far.map((b) => (
        <Building key={b.seed} {...b} ground={560} fill="#100e1c" lit={0.35} litClass="intro-cn-win" litStart={0} litSpread={6} broken={0.15} />
      ))}

      {/* near left: a ruined block, its top broken off */}
      <Building x={190} w={330} top={360} ground={562} fill="#171422" seed={7} lit={0.3} litClass="intro-cn-win" litStart={1} litSpread={5} broken={0.4} ruin />

      {/* the sign building on the right */}
      <g>
        <rect x="960" y="300" width="330" height="262" fill="#1b1826" />
        <rect x="956" y="294" width="338" height="8" fill="#1b1826" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1="960" y1={430 + i * 18} x2="1290" y2={430 + i * 18} stroke="#14121d" strokeWidth="1" opacity="0.6" />
        ))}
        {/* shop window and door, dark */}
        <rect x="1060" y="460" width="120" height="70" fill="#0a0912" stroke="#2a2636" strokeWidth="3" />
        <path d="M 1070 468 L 1110 500 L 1100 524 M 1110 500 L 1150 486" stroke="#3a3648" strokeWidth="1.2" fill="none" />
        <rect x="1200" y="470" width="52" height="92" fill="#0d0c14" stroke="#2a2636" strokeWidth="3" />

        {/* the sign: tubes dark until switched on */}
        <rect x="1032" y="326" width="226" height="94" rx="8" fill="#0d0c14" stroke="#2a2636" strokeWidth="3" />
        <text x="1125" y="392" fontFamily="Georgia, serif" fontSize="52" fontWeight="bold" textAnchor="middle" fill="#3a2a36">OPEN</text>
        <text x="1222" y="392" fontFamily="Georgia, serif" fontSize="20" fontWeight="bold" textAnchor="middle" fill="#22303a">24H</text>
        <g className="intro-cn-sign">
          <text x="1125" y="392" fontFamily="Georgia, serif" fontSize="52" fontWeight="bold" textAnchor="middle" fill={PINK} filter="url(#introBlur)" opacity="0.9">OPEN</text>
          <text x="1125" y="392" fontFamily="Georgia, serif" fontSize="52" fontWeight="bold" textAnchor="middle" fill="#ffd0e6">OPEN</text>
          <text x="1222" y="392" fontFamily="Georgia, serif" fontSize="20" fontWeight="bold" textAnchor="middle" fill={CYAN}>24H</text>
          <rect x="1036" y="330" width="218" height="86" rx="6" fill="none" stroke={CYAN} strokeWidth="2" opacity="0.85" />
          <ellipse cx="1145" cy="372" rx="190" ry="90" fill={PINK} opacity="0.1" filter="url(#introBlur)" />
        </g>

        {/* cable from the switch box up to the sign */}
        <path d="M 1003 436 L 1003 424 Q 1003 412 1018 412 L 1034 412" stroke="#0c0b12" strokeWidth="3" fill="none" />
        {/* the switch box, lever off (up) → on (down) */}
        <rect x="990" y="436" width="28" height="42" rx="2" fill="#2e2a38" stroke="#0c0b12" strokeWidth="2" />
        <rect x="995" y="442" width="18" height="6" fill="#4a4458" />
        <g className="intro-cn-lever-off">
          <line x1="1004" y1="460" x2="996" y2="446" stroke="#8a8494" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g className="intro-cn-lever-on">
          <line x1="1004" y1="460" x2="996" y2="474" stroke="#8a8494" strokeWidth="3" strokeLinecap="round" />
        </g>
        <g className="intro-cn-sparks">
          <circle cx="1018" cy="440" r="2.4" fill="#fff3b0" />
          <circle cx="1026" cy="432" r="1.6" fill={GOLD} />
          <circle cx="1022" cy="450" r="1.8" fill="#fff3b0" />
          <circle cx="1030" cy="444" r="1.2" fill={CYAN} />
        </g>
      </g>

      {/* sidewalk and the cracked road */}
      <rect x="-200" y="560" width="2000" height="44" fill="#201d2b" />
      <rect x="-200" y="600" width="2000" height="5" fill="#2c2838" />
      <rect x="-200" y="605" width="2000" height="400" fill="#14121c" />
      <path d="M 300 640 L 360 662 L 420 650 M 820 700 L 870 680 L 940 690 M 1180 650 L 1240 672" stroke="#0a0910" strokeWidth="2" fill="none" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={140 + i * 240} y="690" width="90" height="6" fill="#4a4636" opacity={i % 2 ? 0.35 : 0.2} />
      ))}
      {/* rubble */}
      <path d="M 250 562 L 262 548 L 280 556 L 296 544 L 312 562 Z" fill="#26222f" />
      <path d="M 560 562 L 572 552 L 590 560 L 600 562 Z" fill="#26222f" />
      <path d="M 1310 562 L 1322 546 L 1344 552 L 1360 562 Z" fill="#26222f" />

      {/* the survivor: walks in → throws the switch → stands, watching */}
      <g transform="translate(945, 600) scale(0.9)">
        {/* walking in from the left, seen from the side: face and toes
            toward where he's going, legs and arms swinging in opposite
            phase; at the switch box he turns to the wall (reach) */}
        <g className="intro-cn-walk">
          <g className="intro-cn-walking">
            <g className="intro-cn-bob">
              <IntroSurvivor
                pose="walk"
                outfit="city"
                legClasses={['intro-cn-leg', 'intro-cn-leg intro-cn-leg--b']}
                armClasses={['intro-cn-arm', 'intro-cn-arm intro-cn-arm--b']}
              />
            </g>
          </g>
        </g>
        <g className="intro-cn-reach">
          <IntroSurvivor pose="reach" outfit="city" />
        </g>
        <g className="intro-cn-stand">
          <IntroSurvivor pose="stand" outfit="city" headClass="intro-cn-look" gazeClass="intro-cn-gaze" />
        </g>
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#introVignette)" />
    </>
  );
}

// ---------------------------------------------------------------------------
// A tall neon sign hung off a building's corner, seen far off: a dark
// board on two brackets, its glowing tube outline and a column of tube
// letters (only bars at this distance), and a soft glow around it. (x, y)
// is the board's top left, h its height; the brackets reach right to the
// wall at x + 22.
function NeonBlade({ x, y, h, colour }) {
  const n = Math.floor((h - 16) / 16);
  return (
    <g>
      <rect x={x - 8} y={y - 8} width="32" height={h + 16} rx="8" fill={colour} opacity="0.1" />
      <rect x={x + 16} y={y + 10} width="8" height="3" fill="#0c0b12" />
      <rect x={x + 16} y={y + h - 14} width="8" height="3" fill="#0c0b12" />
      <rect x={x} y={y} width="16" height={h} rx="2" fill="#0a0912" stroke="#1e1a27" strokeWidth="1.5" />
      <rect x={x + 2.5} y={y + 2.5} width="11" height={h - 5} rx="1.5" fill="none" stroke={colour} strokeWidth="1.5" opacity="0.85" />
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + 5} y={y + 9 + i * 16} width="6" height="8" rx="1" fill="none" stroke={colour} strokeWidth="1.5" opacity="0.75" />
      ))}
    </g>
  );
}

// city_static — night on a rooftop, the neon city below.
//  0–8 s   the survivor tunes an old shortwave radio: only static on its
//          screen
//  8–15 s  a pulse comes out of the noise — and it beats in time with the
//          star (the same 4.6 s pulse as ArkStar); faint wave arcs run from
//          the star down to the radio's antenna, so the source is plain; he
//          looks up at it
//  15–22 s the camera pushes in on the screen and a number sequence appears:
//          coordinates (big enough to read only because of the push-in)
// The radio is an ordinary tabletop set on two stacked crates, its dial at
// the survivor's hand height; he stands left of it, nothing overlapping.
// ---------------------------------------------------------------------------
const CS_SCREEN = { x: 898, y: 476, w: 82, h: 78 };
const NOISE = Array.from({ length: 21 }, (_, i) => `${900 + i * 4},${500 + (rand(i + 3) - 0.5) * 30}`).join(' ');
const NOISE_DOTS = Array.from({ length: 24 }, (_, i) => [900 + rand(i * 3 + 1) * 78, 480 + rand(i * 5 + 2) * 70]);
const PULSE = 'M 899 495 L 928 495 L 932 482 L 937 508 L 941 487 L 944 495 L 981 495';
// The radio's telescopic antenna: from its foot on the set (976,468),
// 168 long, pointing straight at the star (SKY_STAR) — up and to the left,
// passing above the survivor's head.
const CS_ANT_FOOT = { x: 976, y: 468 };
const CS_ANT_LEN = 168;
const csAntDist = Math.hypot(SKY_STAR.x - CS_ANT_FOOT.x, SKY_STAR.y - CS_ANT_FOOT.y);
const CS_ANT_TIP = {
  x: Math.round(CS_ANT_FOOT.x + ((SKY_STAR.x - CS_ANT_FOOT.x) / csAntDist) * CS_ANT_LEN),
  y: Math.round(CS_ANT_FOOT.y + ((SKY_STAR.y - CS_ANT_FOOT.y) / csAntDist) * CS_ANT_LEN),
};
// Arcs around the star facing the antenna tip: centred on the direction
// from the star to the tip, ±22°; radius R from the star.
const CS_AIM = (Math.atan2(CS_ANT_TIP.y - SKY_STAR.y, CS_ANT_TIP.x - SKY_STAR.x) * 180) / Math.PI;
const csWave = (r) => {
  const p = (deg) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r].map((v) => v.toFixed(1));
  const [x0, y0] = p(CS_AIM - 22);
  const [x1, y1] = p(CS_AIM + 22);
  return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
};
const CS_WAVES = [60, 110, 160, 210];

export function StaticScene() {
  const skyline = [
    { x: -40, w: 180, top: 360, seed: 11 },
    { x: 150, w: 150, top: 420, seed: 12 },
    { x: 520, w: 170, top: 330, seed: 13 },
    { x: 700, w: 140, top: 400, seed: 14 },
    { x: 1150, w: 170, top: 350, seed: 15 },
    { x: 1330, w: 200, top: 410, seed: 16 },
  ];
  const { x: sx, y: sy, w: sw, h: sh } = CS_SCREEN;
  return (
    <>
      <defs>
        <IntroDefs />
        <CitySkyDefs />
        <clipPath id="introCsScreen">
          <rect x={sx} y={sy} width={sw} height={sh} rx="4" />
        </clipPath>
      </defs>

      {/* everything but the vignette: the camera pushes in on the screen */}
      <g className="intro-cs-camera">
        <Sky />
        <StarField count={90} seed={23} y0={0} y1={330} dim={0.7} />
        <IntroMoon />
        <ArkStar x={SKY_STAR.x} y={SKY_STAR.y} size={1.05} />

        {/* the signal: wave arcs from the star toward the antenna, once the
            pulse has been found; each lights up in turn on the star's beat */}
        <g className="intro-cs-pulse">
          <g transform={`translate(${SKY_STAR.x}, ${SKY_STAR.y})`}>
            {CS_WAVES.map((r, i) => (
              <path
                key={r}
                d={csWave(r)}
                className="intro-cs-wave"
                style={{ animationDelay: `${i * 0.22}s` }}
                fill="none"
                stroke="#9ff5ff"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>

        {/* the city below, beyond the roof's edge: lit windows, neon strips */}
        <rect x="-200" y="380" width="2000" height="190" fill="url(#introNeonHaze)" />
        {skyline.map((b) => (
          <Building key={b.seed} {...b} ground={570} fill="#120f1e" lit={0.45} seed={b.seed} glow={b.seed % 2 ? PINK : CYAN} />
        ))}
        {/* neon signs: two tall ones hung off building corners (on
            brackets, clear of the windows), a billboard on a roof */}
        <NeonBlade x={500} y={352} h={130} colour={PINK} />
        <NeonBlade x={1130} y={372} h={110} colour={CYAN} />
        <g>
          <rect x="178" y="392" width="4" height="30" fill="#0c0b12" />
          <rect x="268" y="392" width="4" height="30" fill="#0c0b12" />
          <rect x="162" y="372" width="126" height="24" rx="2" fill="#0a0912" stroke="#1e1a27" strokeWidth="2" />
          <rect x="158" y="368" width="134" height="32" rx="4" fill={GOLD} opacity="0.1" />
          <rect x="168" y="378" width="114" height="12" rx="2" fill="none" stroke={GOLD} strokeWidth="2" opacity="0.75" />
          <path d="M 186 384 L 264 384" stroke={GOLD} strokeWidth="2" strokeDasharray="10 6" opacity="0.6" />
        </g>

        {/* the roof: parapet at the back, the deck, a water tank and a vent */}
        <rect x="-200" y="556" width="2000" height="10" fill="#26222f" />
        <rect x="-200" y="566" width="2000" height="56" fill="#1b1826" />
        <rect x="-200" y="620" width="2000" height="400" fill="#17141f" />
        <g>
          <rect x="330" y="540" width="8" height="82" fill="#100e18" />
          <rect x="442" y="540" width="8" height="82" fill="#100e18" />
          <path d="M 318 540 L 318 420 Q 390 396 462 420 L 462 540 Z" fill="#1e1a27" stroke="#0c0b12" strokeWidth="2" />
          <path d="M 318 420 Q 390 378 462 420" fill="#26222f" stroke="#0c0b12" strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => <line key={i} x1="318" y1={450 + i * 26} x2="462" y2={450 + i * 26} stroke="#14121c" strokeWidth="2" />)}
        </g>
        <rect x="1250" y="560" width="110" height="62" fill="#1e1a27" stroke="#0c0b12" strokeWidth="2" />
        <circle cx="1305" cy="590" r="20" fill="#14121c" stroke="#2a2636" strokeWidth="2" />

        {/* two stacked crates and the radio on top */}
        <g>
          {[561, 591].map((y) => (
            <g key={y}>
              <rect x="846" y={y} width="148" height="30" fill="#3a2c1e" stroke="#1a130b" strokeWidth="2" />
              <line x1="846" y1={y + 15} x2="994" y2={y + 15} stroke="#1a130b" strokeWidth="1.2" />
              <line x1="920" y1={y} x2="920" y2={y + 30} stroke="#1a130b" strokeWidth="1.2" />
            </g>
          ))}

          {/* telescopic antenna, pointing up toward the star */}
          <line x1={CS_ANT_FOOT.x} y1={CS_ANT_FOOT.y} x2={CS_ANT_TIP.x} y2={CS_ANT_TIP.y} stroke="#8a909a" strokeWidth="2.5" />
          {/* its thicker lower section, the first 68 of its length */}
          <line
            x1={CS_ANT_FOOT.x}
            y1={CS_ANT_FOOT.y}
            x2={CS_ANT_FOOT.x + ((CS_ANT_TIP.x - CS_ANT_FOOT.x) * 68) / CS_ANT_LEN}
            y2={CS_ANT_FOOT.y + ((CS_ANT_TIP.y - CS_ANT_FOOT.y) * 68) / CS_ANT_LEN}
            stroke="#a8aeb8"
            strokeWidth="3.5"
          />
          <circle cx={CS_ANT_TIP.x} cy={CS_ANT_TIP.y} r="3.5" fill="#b8bec8" />
          {/* carry handle */}
          <path d="M 874 467 Q 920 446 966 467" fill="none" stroke="#2a1d12" strokeWidth="4" />

          <rect x="850" y="464" width="140" height="96" rx="8" fill="#4a3220" stroke="#1a130b" strokeWidth="2.5" />
          <rect x="855" y="469" width="130" height="86" rx="5" fill="#1c1a22" />
          {/* speaker grille, tuning dial, volume knob */}
          <rect x="859" y="476" width="30" height="28" rx="3" fill="#2a2420" />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="862" y1={481 + i * 5} x2="886" y2={481 + i * 5} stroke="#14100c" strokeWidth="2" />)}
          {/* the dial sits just below the hand, so the fingers grip its top edge */}
          <circle cx="872" cy="526" r="9" fill="#c9b08a" stroke="#5a4630" strokeWidth="1.5" />
          <line x1="872" y1="526" x2="878" y2="533" stroke="#5a4630" strokeWidth="1.5" />
          <circle cx="872" cy="546" r="4.5" fill="#a8916c" stroke="#5a4630" strokeWidth="1.2" />

          {/* the screen */}
          <rect x={sx} y={sy} width={sw} height={sh} rx="4" fill="#04120e" stroke="#1d3a33" strokeWidth="1.5" />
          <g clipPath="url(#introCsScreen)">
            <g className="intro-cs-noise">
              <g className="intro-cs-jitter">
                <polyline points={NOISE} fill="none" stroke="#5fcfa0" strokeWidth="1.1" opacity="0.8" />
                {NOISE_DOTS.map(([x, y], i) => <rect key={i} x={x} y={y} width="1.2" height="1.2" fill="#5fcfa0" opacity="0.6" />)}
              </g>
            </g>
            <g className="intro-cs-pulse">
              <path d={PULSE} fill="none" stroke="#7dffc8" strokeWidth="1.3" />
              <g className="intro-cs-beat">
                <path d={PULSE} fill="none" stroke="#c8ffe6" strokeWidth="2.4" filter="url(#introBlur)" />
                <circle cx="932" cy="482" r="2" fill="#e8fff4" />
              </g>
            </g>
            {/* the coordinates */}
            <g fontFamily="'Courier New', monospace" fontSize="11" fontWeight="bold" fill="#7dffc8">
              <text x="902" y="524" className="intro-cs-d1">ALT 35786</text>
              <text x="902" y="537" className="intro-cs-d2">INC 0.00</text>
              <text x="902" y="550" className="intro-cs-d3">LON 47.12</text>
            </g>
          </g>
          <rect x={sx} y={sy} width={sw} height={sh} rx="4" fill="#7dffc8" opacity="0.05" />
        </g>

        {/* the survivor at the radio, hand on the dial */}
        <g transform="translate(820, 620)">
          <IntroSurvivor pose="tune" outfit="city" headClass="intro-cs-look" gazeClass="intro-cs-gaze" />
        </g>
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#introVignette)" />
    </>
  );
}

// ---------------------------------------------------------------------------
// city_summit — on top of the unfinished skyscraper (a bare steel frame, a
// crane, the antenna already up), the lit city far below.
//  0–4 s   the survivor beside the antenna
//  4–9 s   the dish turns toward the star
//  9–15 s  a hologram over the console draws an orbit with the star at its
//          centre
//  15–22 s the readout: SOURCE: ORBIT — it isn't a star, it's a ship
// Left to right: survivor (x 600), antenna (x 780), console and hologram
// (x 1040) — side by side, nothing overlapping.
// ---------------------------------------------------------------------------
// The city far below: dense, small lights near the horizon, sparser and
// bigger further down (closer).
const CITY_LIGHTS = Array.from({ length: 420 }, (_, i) => {
  const y = 544 + Math.pow(rand(i + 40), 1.8) * 340;
  const c = rand(i * 2 + 9);
  return [rand(i + 1) * 1800 - 100, y, c < 0.7 ? WARM : c < 0.85 ? PINK : CYAN, 1 + (y - 544) / 140];
});

export function SummitScene() {
  return (
    <>
      <defs>
        <IntroDefs />
        <CitySkyDefs />
        <linearGradient id="introSteel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a4456" />
          <stop offset="100%" stopColor="#24202e" />
        </linearGradient>
        <radialGradient id="introHoloGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={CYAN} stopOpacity="0.28" />
          <stop offset="100%" stopColor={CYAN} stopOpacity="0" />
        </radialGradient>
      </defs>

      <Sky />
      <StarField count={150} seed={29} y0={0} y1={480} />
      <IntroMoon />
      <ArkStar x={SKY_STAR.x} y={SKY_STAR.y} size={1.15} className="intro-su-star" />

      {/* the city far below */}
      <rect x="-200" y="470" width="2000" height="200" fill="url(#introNeonHaze)" />
      <rect x="-200" y="540" width="2000" height="400" fill="#0e0c18" />
      <rect x="-200" y="536" width="2000" height="40" fill={PINK} opacity="0.12" filter="url(#introBlur)" />
      {CITY_LIGHTS.map(([x, y, c, r], i) => (
        <rect key={i} x={x} y={y} width={r * 1.6} height={r * 1.6} fill={c} opacity="0.8" />
      ))}

      {/* the crane: mast, jib, hook */}
      <g stroke="#2e2a38" strokeWidth="4" fill="none">
        {/* the jib runs above the star (SKY_STAR), clear of it */}
        <line x1="296" y1="900" x2="296" y2="110" />
        <line x1="328" y1="900" x2="328" y2="110" />
        {Array.from({ length: 15 }, (_, i) => (
          <line key={i} x1="296" y1={900 - i * 50} x2="328" y2={850 - i * 50} />
        ))}
        <line x1="170" y1="110" x2="1000" y2="110" />
        <line x1="170" y1="132" x2="1000" y2="132" />
        {Array.from({ length: 21 }, (_, i) => (
          <line key={i} x1={170 + i * 40} y1="132" x2={190 + i * 40} y2="110" />
        ))}
        <line x1="312" y1="110" x2="312" y2="60" />
        <line x1="312" y1="60" x2="980" y2="114" strokeWidth="2" />
        <line x1="312" y1="60" x2="180" y2="114" strokeWidth="2" />
      </g>
      <rect x="170" y="132" width="60" height="40" fill="#24202e" />
      <line x1="900" y1="132" x2="900" y2="312" stroke="#4a4456" strokeWidth="1.5" />
      <path d="M 900 312 L 900 322 Q 900 330 892 328" stroke="#8a8494" strokeWidth="3" fill="none" />

      {/* the unfinished top: steel columns, braces and the top girder */}
      <g fill="url(#introSteel)">
        {[420, 640, 860, 1080, 1260].map((x) => (
          <rect key={x} x={x - 9} y="580" width="18" height="320" />
        ))}
        <rect x="391" y="470" width="18" height="92" />
        <rect x="1262" y="500" width="18" height="62" />
      </g>
      <g stroke="#2a2532" strokeWidth="7">
        <line x1="420" y1="600" x2="640" y2="760" />
        <line x1="860" y1="600" x2="1080" y2="760" />
        <line x1="1260" y1="600" x2="1080" y2="760" />
      </g>
      <rect x="360" y="560" width="950" height="22" fill="url(#introSteel)" stroke="#16131e" strokeWidth="2" />
      <line x1="360" y1="566" x2="1310" y2="566" stroke="#5c566a" strokeWidth="1.5" opacity="0.6" />
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={376 + i * 40} cy="574" r="2" fill="#16131e" />
      ))}

      {/* the antenna: mast and the dish that turns toward the star */}
      <rect x="752" y="546" width="56" height="14" fill="#3a3446" stroke="#16131e" strokeWidth="2" />
      <rect x="775" y="372" width="10" height="176" fill="#6a6478" stroke="#16131e" strokeWidth="1.5" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1="775" y1={400 + i * 32} x2="785" y2={414 + i * 32} stroke="#16131e" strokeWidth="1.5" />
      ))}
      <g transform="translate(780, 372)">
        <g className="intro-su-dish">
          <path d="M -46 -6 Q 0 34 46 -6 Q 0 14 -46 -6 Z" fill="#c8ccd4" stroke="#5c6270" strokeWidth="2" />
          <path d="M -46 -6 Q 0 14 46 -6" fill="none" stroke="#eef0f3" strokeWidth="1.5" opacity="0.7" />
          <line x1="-20" y1="4" x2="0" y2="-34" stroke="#8a909a" strokeWidth="2" />
          <line x1="20" y1="4" x2="0" y2="-34" stroke="#8a909a" strokeWidth="2" />
          <circle cx="0" cy="-36" r="4" fill="#8a909a" />
          <circle cx="0" cy="-36" r="2" fill={CYAN} className="intro-su-feed" />
          <rect x="-5" y="10" width="10" height="10" fill="#6a6478" />
        </g>
      </g>

      {/* the console and its hologram */}
      <g>
        <rect x="990" y="500" width="100" height="60" rx="4" fill="#1e1b28" stroke="#0c0b12" strokeWidth="2" />
        <rect x="1000" y="534" width="80" height="6" fill={CYAN} opacity="0.6" />
        <circle cx="1040" cy="500" r="6" fill={CYAN} opacity="0.9" />
        <g className="intro-su-beam">
          <path d="M 1034 500 L 1046 500 L 1170 392 L 910 392 Z" fill={CYAN} opacity="0.08" />
          <ellipse cx="1040" cy="380" rx="150" ry="70" fill="url(#introHoloGlow)" />
        </g>
        <g className="intro-su-holo">
          <ellipse cx="1040" cy="380" rx="120" ry="42" fill="none" stroke={CYAN} strokeWidth="1" opacity="0.25" />
          <path
            d="M 920 380 A 120 42 0 1 1 1160 380 A 120 42 0 1 1 920 380 Z"
            fill="none"
            stroke="#9ff3ff"
            strokeWidth="2.5"
            pathLength="100"
            strokeDasharray="100"
            className="intro-su-orbit"
          />
          <ArkStar x={1040} y={380} size={0.42} />
        </g>
        <g className="intro-su-readout">
          <text x="1040" y="470" fontFamily="'Courier New', monospace" fontSize="30" fontWeight="bold" textAnchor="middle" fill="#9ff3ff" letterSpacing="2">SOURCE: ORBIT</text>
        </g>
      </g>

      {/* the survivor beside the antenna, looking up toward the star */}
      <g transform="translate(600, 560) scale(0.95)">
        <IntroSurvivor pose="stand" outfit="city" headClass="intro-su-look" gazeClass="intro-su-gaze" />
      </g>

      <rect x="0" y="0" width="1600" height="900" fill="url(#introVignette)" />
    </>
  );
}

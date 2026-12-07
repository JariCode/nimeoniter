// The survivor as the story intros draw it: the same character as the AI
// companion's face (Assistant/SurvivorFace.jsx), at full length, in the
// medieval outfit — green hood and tunic, weathered pale skin, grey beard,
// heavy brows, a belt with a pouch, wrapped trousers and leather boots.
//
// The head is a copy of SurvivorFace's medieval face (hood, inner hood
// shadow, face, brows, eyes, nose, stubble, beard, hood rim), scaled down. It
// is a copy on purpose: SurvivorFace's classes and gradient ids belong to the
// companion, and the intro uses only intro- prefixed ones (gradients:
// IntroDefs in common.jsx). SurvivorFace.jsx and Survivor.jsx stay untouched.
//
// Local coordinates: feet on the ground at (0,0), ~180 units tall standing,
// facing the viewer three-quarters toward the right.

const LINE = '#121809';
const SLEEVE = '#34421f';
const SLEEVE_LIGHT = '#4c5c35';
const CUFF = '#1b2311';
const TROUSERS = '#3a3020';
const TROUSERS_LINE = '#120e08';
const WRAP = '#5a4a32';

// Short stubble strokes high on the cheeks (SurvivorFace's).
const STUBBLE = [
  [76, 142, 78, 148], [72, 134, 74, 140], [80, 138, 82, 143],
  [124, 142, 122, 148], [128, 134, 126, 140], [120, 138, 118, 143],
];

// The companion's face and hood, in SurvivorFace's own 200x260 coordinates,
// scaled so the face sits centered at (0,0) and the hood is ~46 units tall.
// headClass tilts the whole head (a small angle only — a person's head turns
// a little, it doesn't spin); gazeClass slides the pupils to look sideways.
function IntroHead({ headClass, gazeClass, eyesClosed = false }) {
  return (
    <g className={headClass}>
      <g transform="scale(0.36) translate(-100, -125)">
        {/* hood */}
        <path
          d="M56 190 Q36 150 46 112 Q54 70 100 62 Q146 70 154 112
             Q164 150 144 190 Q122 158 100 158 Q78 158 56 190 Z"
          fill="url(#introHood)"
          stroke={LINE}
          strokeWidth="2.5"
        />
        <path d="M60 186 Q48 148 62 108" stroke="#1c2413" strokeWidth="3" fill="none" opacity="0.7" />
        <path d="M140 186 Q152 148 138 108" stroke="#1c2413" strokeWidth="3" fill="none" opacity="0.7" />
        <path d="M74 76 Q100 62 126 76" stroke="#5a6b3e" strokeWidth="2.5" fill="none" opacity="0.45" />
        <path d="M58 116 Q56 78 100 70 Q144 78 142 116 Q140 150 100 152 Q60 150 58 116 Z" fill="url(#introHoodInner)" />

        {/* face */}
        <path
          d="M66 112 Q64 80 100 74 Q136 80 134 112 Q134 138 121 160
             Q111 176 100 178 Q89 176 79 160 Q66 138 66 112 Z"
          fill="url(#introSkin)"
        />
        <ellipse cx="78" cy="130" rx="11" ry="15" fill="url(#introHollow)" opacity="0.85" />
        <ellipse cx="122" cy="130" rx="11" ry="15" fill="url(#introHollow)" opacity="0.85" />
        <path d="M82 94 Q100 88 118 94" stroke="#6b5747" strokeWidth="1.6" fill="none" opacity="0.55" />
        <path d="M85 101 Q100 96 115 101" stroke="#6b5747" strokeWidth="1.4" fill="none" opacity="0.45" />

        {/* brows, frown crease, eye sockets, eye bags */}
        <path d="M74 111 Q86 105 96 110" stroke="#3a2f24" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <path d="M104 110 Q114 105 126 111" stroke="#3a2f24" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <path d="M98 109 L97 119 M102 109 L103 119" stroke="#5c4a3a" strokeWidth="1.4" opacity="0.6" />
        {/* eye sockets: deep shadow when open; with the eyes closed only a
            soft shade, so the lids don't read as dark glasses */}
        <ellipse cx="84" cy="123" rx="13" ry="9" fill={eyesClosed ? '#7a6452' : '#3a2c22'} opacity={eyesClosed ? 0.55 : 1} />
        <ellipse cx="116" cy="123" rx="13" ry="9" fill={eyesClosed ? '#7a6452' : '#3a2c22'} opacity={eyesClosed ? 0.55 : 1} />
        <path d="M74 129 Q84 134 94 129" stroke="#6b5747" strokeWidth="1.8" fill="none" opacity="0.7" />
        <path d="M106 129 Q116 134 126 129" stroke="#6b5747" strokeWidth="1.8" fill="none" opacity="0.7" />

        {/* eyes: open (pupils can glance sideways) or closed (asleep) */}
        {eyesClosed ? (
          <>
            <path d="M76 123 Q84 127 92 123" stroke="#241a12" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M108 123 Q116 127 124 123" stroke="#241a12" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="84" cy="123" rx="6" ry="4" fill="#d8d2c2" />
            <ellipse cx="116" cy="123" rx="6" ry="4" fill="#d8d2c2" />
            <g className={gazeClass}>
              <circle cx="85" cy="123" r="2.7" fill="#211a13" />
              <circle cx="115" cy="123" r="2.7" fill="#211a13" />
              <circle cx="83.4" cy="121.4" r="0.9" fill="#f2eee2" />
              <circle cx="113.4" cy="121.4" r="0.9" fill="#f2eee2" />
            </g>
          </>
        )}

        {/* nose */}
        <path d="M100 123 Q97 139 92 147 Q100 152 108 147 Q103 139 100 123 Z" fill="#8a7361" opacity="0.75" />
        <path d="M92 147 Q100 150 108 147" stroke="#4a3b2f" strokeWidth="1.4" fill="none" opacity="0.7" />
        <path d="M95 145 Q97 148 96 149 M105 145 Q103 148 104 149" stroke="#3a2c22" strokeWidth="1" fill="none" opacity="0.6" />

        <g stroke="#8a806c" strokeWidth="1" opacity="0.5" strokeLinecap="round">
          {STUBBLE.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />
          ))}
        </g>
        <path d="M92 158 Q100 161 108 158" stroke="#2c2018" strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* beard */}
        <path
          d="M76 140 Q74 162 84 178 Q92 190 100 192 Q108 190 116 178
             Q126 162 124 140 Q118 154 110 156 Q104 152 100 152
             Q96 152 90 156 Q82 154 76 140 Z"
          fill="url(#introBeard)"
          stroke="#5f6350"
          strokeWidth="1.2"
        />
        <path d="M86 158 Q84 178 100 188 Q116 178 114 158 Q107 164 100 164 Q93 164 86 158 Z" fill="#6f7360" opacity="0.45" />
        <path d="M86 150 Q93 157 100 157 Q107 157 114 150 Q109 161 100 161 Q91 161 86 150 Z" fill="url(#introBeard)" />
        <path d="M92 164 Q93 178 96 188" stroke="#b4b6a8" strokeWidth="0.9" fill="none" opacity="0.5" />
        <path d="M100 164 Q100 178 100 190" stroke="#b4b6a8" strokeWidth="0.9" fill="none" opacity="0.5" />
        <path d="M108 164 Q107 178 104 188" stroke="#b4b6a8" strokeWidth="0.9" fill="none" opacity="0.5" />

        {/* hood front rim casting over the brow */}
        <path
          d="M52 116 Q56 72 100 64 Q144 72 148 116 Q148 102 136 90
             Q118 76 100 76 Q82 76 64 90 Q52 102 52 116 Z"
          fill="url(#introHood)"
          stroke={LINE}
          strokeWidth="2.5"
        />
      </g>
    </g>
  );
}

// The head lying on its back, seen from the side: the hood resting on the
// ground, the face turned up in profile — forehead, nose and beard — eyes
// closed. Centered near (0,0), top of the head toward -x, ground at y ~17.
function IntroHeadLying() {
  return (
    <g>
      {/* hood resting on the ground */}
      <path
        d="M -20 2 Q -21 -13 -6 -16 Q 6 -17 14 -10 Q 20 -2 16 8 Q 8 14 -4 13 Q -18 12 -20 2 Z"
        fill="url(#introHood)"
        stroke={LINE}
        strokeWidth="1.1"
      />
      <path d="M -15 8 Q -6 12 6 11" stroke="#1c2413" strokeWidth="1.2" fill="none" opacity="0.7" />
      {/* face in profile, turned up: forehead, brow, nose, lips, chin */}
      <path
        d="M -9 -13 Q -6 -16.5 -3 -16.5 L 1 -20 Q 2.6 -20 3.4 -17.6 L 5 -16.8 Q 7 -17.2 8 -16 Q 11 -15.6 12 -12 Q 12 -8 8 -7 Q -2 -6 -9 -13 Z"
        fill="url(#introSkin)"
        stroke="#4a3b2f"
        strokeWidth="0.6"
      />
      {/* closed eye and heavy brow */}
      <path d="M -5.5 -13.6 Q -3.5 -12.6 -1.6 -13.8" stroke="#241a12" strokeWidth="0.8" fill="none" strokeLinecap="round" />
      <path d="M -7 -15.6 Q -4.4 -17 -1.8 -16.4" stroke="#3a2f24" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {/* grey beard from the chin down onto the chest */}
      <path d="M 6 -15.4 Q 14 -18 19 -12 Q 20 -5 13 -4 Q 7 -6 5 -11 Z" fill="url(#introBeard)" stroke="#5f6350" strokeWidth="0.6" />
      <path d="M 10 -14 Q 15 -12 17 -7" stroke="#b4b6a8" strokeWidth="0.5" fill="none" opacity="0.6" />
      {/* hood rim over the forehead */}
      <path d="M -20 0 Q -19 -12 -8 -15.5 Q -12 -9 -12 -1 Z" fill="url(#introHood)" stroke={LINE} strokeWidth="0.9" />
    </g>
  );
}

// The hood seen from behind (climbing), with its pointed tail down the back.
function IntroHoodBack() {
  return (
    <g>
      <path d="M -6 -126 Q -2 -104 3 -96 Q 8 -104 7 -126 Z" fill="url(#introHood)" stroke={LINE} strokeWidth="1.2" />
      <path
        d="M -18 -176 Q 0 -186 18 -176 Q 24 -154 19 -136 Q 10 -128 0 -127 Q -10 -128 -19 -136 Q -24 -154 -18 -176 Z"
        fill="url(#introHood)"
        stroke={LINE}
        strokeWidth="1.6"
      />
      <path d="M -11 -174 Q -16 -154 -12 -136" stroke="#1c2413" strokeWidth="1.8" fill="none" opacity="0.7" />
      <path d="M 11 -174 Q 16 -154 12 -136" stroke="#1c2413" strokeWidth="1.8" fill="none" opacity="0.7" />
      <path d="M -8 -181 Q 0 -185 8 -181" stroke="#5a6b3e" strokeWidth="1.6" fill="none" opacity="0.5" />
      <path d="M 0 -183 Q -1 -156 0 -130" stroke="#1c2413" strokeWidth="1.2" fill="none" opacity="0.5" />
    </g>
  );
}

// An arm: sleeve from shoulder through elbow to the wrist, cuff, bare hand.
function Arm({ from, elbow, to }) {
  const d = `M ${from[0]} ${from[1]} Q ${elbow[0]} ${elbow[1]} ${to[0]} ${to[1]}`;
  // cuff: a short piece of the sleeve just before the hand
  const cx = to[0] + (elbow[0] - to[0]) * 0.18;
  const cy = to[1] + (elbow[1] - to[1]) * 0.18;
  return (
    <g>
      <path d={d} stroke={LINE} strokeWidth="11" fill="none" strokeLinecap="round" />
      <path d={d} stroke={SLEEVE} strokeWidth="8.6" fill="none" strokeLinecap="round" />
      <path d={d} stroke={SLEEVE_LIGHT} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.45" transform="translate(-2,-1)" />
      <path d={`M ${cx} ${cy} L ${to[0]} ${to[1]}`} stroke={CUFF} strokeWidth="9.6" strokeLinecap="round" />
      <ellipse cx={to[0]} cy={to[1] + 3} rx="4.6" ry="5.2" fill="url(#introSkin)" stroke="#4a3b2f" strokeWidth="1" />
      <path d={`M ${to[0] - 2.5} ${to[1] + 5} L ${to[0] - 2.5} ${to[1] + 7.5} M ${to[0]} ${to[1] + 5.5} L ${to[0]} ${to[1] + 8} M ${to[0] + 2.5} ${to[1] + 5} L ${to[0] + 2.5} ${to[1] + 7.5}`} stroke="#4a3b2f" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

// A leg: trousers from hip through knee to ankle, with cloth wraps on the shin.
function Leg({ hip, knee, ankle }) {
  const d = `M ${hip[0]} ${hip[1]} L ${knee[0]} ${knee[1]} L ${ankle[0]} ${ankle[1]}`;
  const wraps = [0.25, 0.5, 0.75].map((t) => [
    knee[0] + (ankle[0] - knee[0]) * t,
    knee[1] + (ankle[1] - knee[1]) * t,
  ]);
  // wrap strokes run across the shin
  const sx = ankle[1] - knee[1];
  const sy = -(ankle[0] - knee[0]);
  const len = Math.hypot(sx, sy) || 1;
  const nx = (sx / len) * 5.4;
  const ny = (sy / len) * 5.4;
  return (
    <g>
      <path d={d} stroke={TROUSERS_LINE} strokeWidth="13.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={TROUSERS} strokeWidth="11.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {wraps.map(([x, y], i) => (
        <line key={i} x1={x - nx} y1={y - ny + 1.5} x2={x + nx} y2={y + ny - 1.5} stroke={WRAP} strokeWidth="1.6" opacity="0.8" />
      ))}
      <circle cx={knee[0]} cy={knee[1]} r="3.8" fill="#2e2418" opacity="0.55" />
    </g>
  );
}

// A leather boot standing at (x,y) (sole on y). dir 1 = toe right, -1 = left.
function Boot({ x, y, dir = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${dir}, 1)`}>
      <path d="M -8 -15 L 6 -15 L 7 -7 Q 16 -6 18 -1 L 18 1 L -9 1 Z" fill="url(#introBoot)" stroke="#0c0905" strokeWidth="1.2" />
      <path d="M -9 1 L 18 1" stroke="#0c0905" strokeWidth="2.2" />
      <path d="M -8 -12 L 6 -12" stroke="#5a4630" strokeWidth="1.4" />
      <path d="M 2 -10 L 6 -8 M 2 -7.5 L 7 -5.5" stroke="#6a5438" strokeWidth="0.8" />
      <path d="M 9 -5 Q 13 -4.5 15 -2" stroke="#5a4630" strokeWidth="0.9" fill="none" opacity="0.7" />
    </g>
  );
}

// Front torso (tunic, belt, pouch, laced collar) in standing
// coordinates: collar ~y -134, hem ~y -60. Kept slim — the shoulders about
// as wide as the hood, the tunic only a little fuller at the waist.
const TUNIC = 'M -23 -132 Q -28 -104 -22 -70 L -20 -60 Q 0 -56 20 -60 L 22 -70 Q 28 -104 23 -132 Q 0 -139 -23 -132 Z';

function Torso() {
  return (
    <g>
      {/* tunic */}
      <path d={TUNIC} fill="url(#introJacket)" stroke={LINE} strokeWidth="2" />
      <path d="M -15 -126 Q -17 -100 -14 -64" stroke="#18200f" strokeWidth="1.4" fill="none" opacity="0.55" />
      <path d="M 15 -126 Q 17 -100 14 -64" stroke="#18200f" strokeWidth="1.4" fill="none" opacity="0.55" />
      <path d="M -6 -104 Q -7 -86 -8 -61" stroke="#18200f" strokeWidth="1" fill="none" opacity="0.4" />
      <path d="M 7 -104 Q 8 -86 9 -61" stroke="#18200f" strokeWidth="1" fill="none" opacity="0.4" />
      <path d="M -20 -130 Q -12 -136 -5 -136" stroke="#55663c" strokeWidth="1.6" fill="none" opacity="0.55" />
      <path d="M 20 -130 Q 12 -136 5 -136" stroke="#55663c" strokeWidth="1.6" fill="none" opacity="0.55" />
      {/* laced collar opening */}
      <path d="M -8 -135 Q 0 -118 8 -135" stroke="#151c0c" strokeWidth="2.4" fill="none" />
      <path d="M -3 -127 L 3 -123 M 3 -127 L -3 -123 M -2.5 -120 L 2.5 -116" stroke="#8a7350" strokeWidth="0.9" />
      {/* belt, buckle, pouch */}
      <rect x="-24" y="-86" width="48" height="6.5" fill="#2a2016" stroke={LINE} strokeWidth="1" />
      <rect x="-4" y="-87.5" width="8" height="9.5" rx="1.2" fill="none" stroke="#a08a5a" strokeWidth="1.5" />
      <rect x="10" y="-80" width="8.5" height="11" rx="2.3" fill="#4a3420" stroke={LINE} strokeWidth="1" />
      <path d="M 10 -76 L 18.5 -76" stroke="#2a2016" strokeWidth="1.2" />
      <path d="M -20 -63 Q 0 -59 20 -63" stroke="#121809" strokeWidth="1.6" fill="none" opacity="0.6" />
    </g>
  );
}

// The tunic from behind (climbing): no collar or pouch, a back seam.
function TorsoBack() {
  return (
    <g>
      <path d={TUNIC} fill="url(#introJacket)" stroke={LINE} strokeWidth="2" />
      <path d="M 0 -124 L 0 -60" stroke="#18200f" strokeWidth="1.4" opacity="0.6" />
      <path d="M -14 -126 Q -17 -100 -14 -64" stroke="#18200f" strokeWidth="1.4" fill="none" opacity="0.5" />
      <path d="M 14 -126 Q 17 -100 14 -64" stroke="#18200f" strokeWidth="1.4" fill="none" opacity="0.5" />
      <rect x="-24" y="-86" width="48" height="6.5" fill="#2a2016" stroke={LINE} strokeWidth="1" />
    </g>
  );
}

function Shadow({ cx = 0, rx = 28 }) {
  return <ellipse cx={cx} cy="1" rx={rx} ry="6" fill="#000" opacity="0.45" />;
}

// The standing body (also the base of the lying pose).
function StandingBody({ wave, toss, logClass, headClass, gazeClass, eyesClosed }) {
  return (
    <g>
      <Leg hip={[-8, -72]} knee={[-9, -40]} ankle={[-10, -13]} />
      <Leg hip={[8, -72]} knee={[9, -40]} ankle={[10, -13]} />
      <Boot x={-10} y={0} dir={-1} />
      <Boot x={10} y={0} dir={1} />
      <Torso />
      <Arm from={[-20, -126]} elbow={[-30, -100]} to={[-28, -74]} />
      {toss && (
        <g className={logClass}>
          <g transform="translate(56, -92) rotate(16)">
            <rect x="-6" y="-5.5" width="46" height="11" rx="5.5" fill="#5a4228" stroke="#2e2418" strokeWidth="1.2" />
            <ellipse cx="39" cy="0" rx="3" ry="5.5" fill="#8a6a44" stroke="#2e2418" strokeWidth="1" />
            <path d="M 4 -2 L 28 -1.5 M 8 2 L 32 2" stroke="#3a2a18" strokeWidth="0.9" />
          </g>
        </g>
      )}
      {wave && <Arm from={[20, -126]} elbow={[38, -138]} to={[40, -166]} />}
      {toss && <Arm from={[20, -126]} elbow={[42, -112]} to={[56, -96]} />}
      {!wave && !toss && <Arm from={[20, -126]} elbow={[30, -100]} to={[28, -74]} />}
      <g transform={toss ? 'translate(2, -155) rotate(7)' : 'translate(0, -155)'}>
        <IntroHead headClass={headClass} gazeClass={gazeClass} eyesClosed={eyesClosed} />
      </g>
    </g>
  );
}

// pose: 'stand' | 'wave' | 'toss' | 'sit' | 'lie' | 'climb'
//   'toss': standing, the near hand reaching out to put a log on the fire
//   headClass  class on the head (a small tilt animation)
//   gazeClass  class on the pupils (glancing sideways)
//   logClass   class on the log held in the 'toss' pose
export function IntroSurvivor({ pose = 'stand', headClass, gazeClass, logClass }) {
  if (pose === 'lie') {
    // asleep on his back, seen from the side: head in the hood with the face
    // turned up (IntroHeadLying), hands resting on the belly, one knee a
    // little raised, boots pointing up.
    return (
      <g>
        <ellipse cx="-62" cy="1" rx="104" ry="6" fill="#000" opacity="0.45" />
        <Leg hip={[-46, -8]} knee={[-6, -9]} ankle={[24, -10]} />
        <g transform="translate(38, -10) rotate(-90)">
          <Boot x={0} y={0} dir={1} />
        </g>
        <Leg hip={[-46, -12]} knee={[-14, -30]} ankle={[16, -12]} />
        <g transform="translate(30, -12) rotate(-90)">
          <Boot x={0} y={0} dir={1} />
        </g>
        {/* the body: shoulders on the left, chest and belly rising a little */}
        <path
          d="M -128 0 Q -131 -19 -114 -25 Q -86 -29 -62 -23 Q -46 -21 -42 -11 L -42 0 Z"
          fill="url(#introJacket)"
          stroke={LINE}
          strokeWidth="2"
        />
        <path d="M -118 -19 Q -92 -24 -66 -18" stroke="#55663c" strokeWidth="1.6" fill="none" opacity="0.5" />
        <path d="M -120 -8 Q -92 -11 -62 -7" stroke="#18200f" strokeWidth="1.2" fill="none" opacity="0.45" />
        <path d="M -66 -23 L -59.5 -22.5 L -59.5 0 L -66 0 Z" fill="#2a2016" stroke={LINE} strokeWidth="1" />
        {/* forearm resting across the belly (the upper arm is hidden by the body) */}
        <Arm from={[-108, -17]} elbow={[-94, -24]} to={[-68, -25]} />
        <g transform="translate(-146, -14)">
          <IntroHeadLying />
        </g>
      </g>
    );
  }

  if (pose === 'sit') {
    // sitting on the ground, knees up in front, forearms resting on them
    return (
      <g>
        <Shadow cx={0} rx={38} />
        <g transform="translate(0, 52)">
          <Torso />
        </g>
        <Leg hip={[-10, -14]} knee={[-14, -52]} ankle={[-18, -13]} />
        <Leg hip={[10, -14]} knee={[14, -52]} ankle={[18, -13]} />
        <Boot x={-19} y={0} dir={-1} />
        <Boot x={19} y={0} dir={1} />
        <Arm from={[-20, -74]} elbow={[-33, -52]} to={[-13, -58]} />
        <Arm from={[20, -74]} elbow={[33, -52]} to={[13, -58]} />
        <g transform="translate(0, -103)">
          <IntroHead headClass={headClass} gazeClass={gazeClass} />
        </g>
      </g>
    );
  }

  if (pose === 'climb') {
    // seen from behind on a ladder: one knee up, both hands on the rungs
    return (
      <g>
        <Leg hip={[-8, -72]} knee={[-13, -50]} ankle={[-9, -38]} />
        <Boot x={-9} y={-25} dir={1} />
        <Leg hip={[8, -72]} knee={[9, -40]} ankle={[9, -13]} />
        <Boot x={9} y={0} dir={1} />
        <Arm from={[-20, -128]} elbow={[-30, -152]} to={[-26, -186]} />
        <Arm from={[20, -128]} elbow={[28, -146]} to={[24, -170]} />
        <TorsoBack />
        <IntroHoodBack />
      </g>
    );
  }

  return (
    <g>
      <Shadow />
      <StandingBody
        wave={pose === 'wave'}
        toss={pose === 'toss'}
        logClass={logClass}
        headClass={headClass}
        gazeClass={gazeClass}
      />
    </g>
  );
}

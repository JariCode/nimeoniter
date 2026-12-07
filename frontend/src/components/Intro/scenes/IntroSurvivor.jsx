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
//
// outfit: 'medieval' (default, above), 'city' — the companion's city look
// (SurvivorFace/Survivor in world 2): black coat with the hood up, blue
// jeans, black shoes and aviator sunglasses — or 'space' — world 3's white
// spacesuit (SurvivorFace/Survivor in space): no hood, SurvivorFace's round
// helmet with the tinted amber visor over the same face and beard, the
// collar's yellow/cyan indicator lights, the cyan life-support chest light,
// orange ID stripes down the legs, white gloves and boots. Its gradients
// (introSuit, introHelmetShell) are in SpaceDefs (scenes/space.jsx), so a
// scene using it must include SpaceDefs. The medieval outfit's values in
// OUTFITS are exactly the ones it always had; the medieval and city
// drawings are unchanged by the space outfit.

const LINE = '#121809';
const SLEEVE = '#34421f';
const SLEEVE_LIGHT = '#4c5c35';
const CUFF = '#1b2311';
const TROUSERS = '#3a3020';
const TROUSERS_LINE = '#120e08';
const WRAP = '#5a4a32';

const OUTFITS = {
  medieval: {
    city: false,
    line: LINE,
    hood: 'url(#introHood)',
    hoodShade: '#1c2413',
    hoodLight: '#5a6b3e',
    jacket: 'url(#introJacket)',
    sleeve: SLEEVE,
    sleeveLight: SLEEVE_LIGHT,
    cuff: CUFF,
    trousers: TROUSERS,
    trousersLine: TROUSERS_LINE,
    knee: '#2e2418',
  },
  city: {
    city: true,
    line: '#0c0c0e',
    hood: 'url(#introHoodCity)',
    hoodShade: '#0c0c0e',
    hoodLight: '#4a4a52',
    jacket: 'url(#introJacketCity)',
    sleeve: '#1c1c20',
    sleeveLight: '#38383e',
    cuff: '#0c0c0e',
    trousers: '#2a4a78',
    trousersLine: '#15161e',
    seam: '#4a6ea6',
    // a slimmer cut than the tunic: narrower sleeves (outline / cloth)
    armLine: 9.6,
    armCloth: 7.4,
  },
  // Survivor.jsx's space suit colours: suit fabric #d4d8de, darker fabric
  // #c6cad2 / #b6bcc4, highlights and gloves/boots #eef0f3, outline #5a6068,
  // orange ID stripe #e8a23d. The grey outline keeps the white suit apart
  // from a bright background.
  space: {
    space: true,
    line: '#5a6068',
    jacket: 'url(#introSuit)',
    sleeve: '#d4d8de',
    sleeveLight: '#eef0f3',
    cuff: '#aab0ba',
    trousers: '#d4d8de',
    trousersLine: '#5a6068',
    trousersShade: '#b6bcc4',
    seam: '#e8a23d',
    seamOpacity: '0.85',
    glove: '#eef0f3',
    farSleeve: '#b6bcc4',
    farSleeveLight: '#d4d8de',
    // the suit is roomier than the coat
    armLine: 11.6,
    armCloth: 9.2,
  },
};

// Short stubble strokes high on the cheeks (SurvivorFace's).
const STUBBLE = [
  [76, 142, 78, 148], [72, 134, 74, 140], [80, 138, 82, 143],
  [124, 142, 122, 148], [128, 134, 126, 140], [120, 138, 118, 143],
];

// The companion's face and beard (SurvivorFace's medieval face without the
// hood), in SurvivorFace's 200x260 coordinates: skin, brows, eyes, nose,
// stubble, mouth and beard. Shared by the hooded head and the helmeted one.
// pupilClass slides the pupils sideways (a glance).
function FaceFeatures({ pupilClass, eyesClosed = false }) {
  return (
    <>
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
            <g className={pupilClass}>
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

    </>
  );
}

// The companion's face and hood, in SurvivorFace's own 200x260 coordinates,
// scaled so the face sits centered at (0,0) and the hood is ~46 units tall.
// headClass tilts the whole head (a small angle only — a person's head turns
// a little, it doesn't spin); gazeClass slides the pupils to look sideways.
function IntroHead({ o = OUTFITS.medieval, headClass, gazeClass, eyesClosed = false }) {
  return (
    <g className={headClass}>
      <g transform="scale(0.36) translate(-100, -125)">
        {/* hood */}
        <path
          d="M56 190 Q36 150 46 112 Q54 70 100 62 Q146 70 154 112
             Q164 150 144 190 Q122 158 100 158 Q78 158 56 190 Z"
          fill={o.hood}
          stroke={o.line}
          strokeWidth="2.5"
        />
        <path d="M60 186 Q48 148 62 108" stroke={o.hoodShade} strokeWidth="3" fill="none" opacity="0.7" />
        <path d="M140 186 Q152 148 138 108" stroke={o.hoodShade} strokeWidth="3" fill="none" opacity="0.7" />
        <path d="M74 76 Q100 62 126 76" stroke={o.hoodLight} strokeWidth="2.5" fill="none" opacity="0.45" />
        <path d="M58 116 Q56 78 100 70 Q144 78 142 116 Q140 150 100 152 Q60 150 58 116 Z" fill="url(#introHoodInner)" />

        <FaceFeatures pupilClass={o.city ? undefined : gazeClass} eyesClosed={eyesClosed} />

        {/* city: SurvivorFace's black aviator sunglasses over the eyes; the
            eyes can't be seen, so gazeClass slides the lens glints instead */}
        {o.city && (
          <g>
            <path d="M75 122 L67 119 M125 122 L133 119" stroke="#0c0c0e" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M93 120 Q100 117 107 120" stroke="#0c0c0e" strokeWidth="3" fill="none" strokeLinecap="round" />
            <ellipse cx="84" cy="124" rx="10.5" ry="8.5" fill="#14141a" stroke="#0c0c0e" strokeWidth="1.6" />
            <ellipse cx="116" cy="124" rx="10.5" ry="8.5" fill="#14141a" stroke="#0c0c0e" strokeWidth="1.6" />
            <g className={gazeClass}>
              <path d="M78 120 Q82 118 87 120" stroke="#6a7080" strokeWidth="1.2" opacity="0.6" fill="none" />
              <path d="M110 120 Q114 118 119 120" stroke="#6a7080" strokeWidth="1.2" opacity="0.6" fill="none" />
            </g>
          </g>
        )}

        {/* hood front rim casting over the brow */}
        <path
          d="M52 116 Q56 72 100 64 Q144 72 148 116 Q148 102 136 90
             Q118 76 100 76 Q82 76 64 90 Q52 102 52 116 Z"
          fill={o.hood}
          stroke={o.line}
          strokeWidth="2.5"
        />
      </g>
    </g>
  );
}

// The space helmet (SurvivorFace's space look): the face and beard inside,
// seen through SurvivorFace's D-shaped visor opening in the round metal
// shell, the tinted amber visor glass and its glossy streak, and the yellow
// and cyan lights on the neck seal. Same coordinates and scale as IntroHead.
// The visor is see-through, so the eyes show and gazeClass moves the pupils.
const HELMET_OUTER = 'M100 62 Q160 66 164 116 Q167 148 146 182 Q124 196 100 196 Q76 196 54 182 Q33 148 36 116 Q40 66 100 62 Z';
const VISOR = 'M45 94 Q45 85 55 84 L145 84 Q155 85 155 94 Q155 144 140 159 Q122 171 100 171 Q78 171 60 159 Q45 144 45 94 Z';

function IntroHelmetHead({ headClass, gazeClass }) {
  return (
    <g className={headClass}>
      <g transform="scale(0.36) translate(-100, -125)">
        {/* the helmet's dark inside, behind the head */}
        <path d={HELMET_OUTER} fill="#1a1e26" />
        <FaceFeatures pupilClass={gazeClass} />
        {/* shell with the visor opening cut out */}
        <path
          d={`${HELMET_OUTER} M44 94 Q44 84 55 83 L145 83 Q156 84 156 94 Q156 144 141 160 Q123 172 100 172 Q77 172 59 160 Q44 144 44 94 Z`}
          fill="url(#introHelmetShell)"
          fillRule="evenodd"
          stroke="#5a6068"
          strokeWidth="3"
        />
        <path
          d="M47 94 Q47 86 56 85 L144 85 Q153 86 153 94 Q153 143 138 158 Q121 170 100 170 Q79 170 62 158 Q47 143 47 94 Z"
          fill="none"
          stroke="#eef0f3"
          strokeWidth="1.5"
          opacity="0.6"
        />
        <circle cx="80" cy="188" r="2.6" fill="#ffd97a" opacity="0.9" />
        <circle cx="120" cy="188" r="2.6" fill="#3de0ff" opacity="0.9" />
        {/* visor glass and its glossy streak */}
        <path d={VISOR} fill="#f0c860" opacity="0.34" />
        <path d="M60 92 Q55 118 64 148" stroke="#fff6d8" strokeWidth="3" fill="none" opacity="0.4" strokeLinecap="round" />
      </g>
    </g>
  );
}

// The helmet in profile, facing right (walking): the round shell with the
// visor at the front, the face's profile — brow, eye, nose, the grey beard —
// behind the tinted glass, and the neck seal.
function IntroHelmetSide({ o }) {
  return (
    <g>
      <circle cx="2" cy="-156" r="24" fill="#1a1e26" />
      <path
        d="M 6 -171 Q 14 -171 16 -163 L 17 -159 L 23.5 -151 L 18 -149.5 Q 19 -146.5 17 -144.5 Q 18 -140 14 -137 L 6 -136 Q 1 -153 6 -171 Z"
        fill="url(#introSkin)"
        stroke="#4a3b2f"
        strokeWidth="0.7"
      />
      <path d="M 9 -163.5 L 17 -162" stroke="#3a2f24" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="14" cy="-158" rx="1.4" ry="1.2" fill="#211a13" />
      <path d="M 3 -151 Q 3 -136 12 -130 Q 19 -132 18.5 -141 Q 15 -142.5 12 -144.5 Q 7 -146 3 -151 Z" fill="url(#introBeard)" stroke="#5f6350" strokeWidth="0.6" />
      <path d="M 9 -142 Q 11 -136 14 -133" stroke="#b4b6a8" strokeWidth="0.5" fill="none" opacity="0.6" />
      {/* shell, the visor opening at the front cut out */}
      <path
        d="M 2 -180 A 24 24 0 1 1 2 -132 A 24 24 0 1 1 2 -180 Z M 4 -173 Q 19 -174 24.5 -160 Q 26.5 -148 20 -139 Q 12 -134.5 4 -137.5 Z"
        fill="url(#introHelmetShell)"
        fillRule="evenodd"
        stroke={o.line}
        strokeWidth="1.2"
      />
      <path d="M 4 -173 Q 19 -174 24.5 -160 Q 26.5 -148 20 -139 Q 12 -134.5 4 -137.5 Z" fill="#f0c860" opacity="0.34" />
      <path d="M 9 -170 Q 18 -169 22 -160" stroke="#fff6d8" strokeWidth="1.1" fill="none" opacity="0.45" strokeLinecap="round" />
      {/* neck seal with its indicator light */}
      <path d="M -13 -137 Q 1 -129 15 -137 L 15 -131 Q 1 -123 -13 -131 Z" fill="#c6cad2" stroke={o.line} strokeWidth="0.8" />
      <circle cx="9" cy="-131" r="1" fill="#3de0ff" />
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

// The hood seen from behind (climbing).
function IntroHoodBack() {
  return (
    <g>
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
function Arm({ o = OUTFITS.medieval, from, elbow, to }) {
  const d = `M ${from[0]} ${from[1]} Q ${elbow[0]} ${elbow[1]} ${to[0]} ${to[1]}`;
  // cuff: a short piece of the sleeve just before the hand
  const cx = to[0] + (elbow[0] - to[0]) * 0.18;
  const cy = to[1] + (elbow[1] - to[1]) * 0.18;
  return (
    <g>
      <path d={d} stroke={o.line} strokeWidth={o.armLine || 11} fill="none" strokeLinecap="round" />
      <path d={d} stroke={o.sleeve} strokeWidth={o.armCloth || 8.6} fill="none" strokeLinecap="round" />
      <path d={d} stroke={o.sleeveLight} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.45" transform="translate(-2,-1)" />
      <path d={`M ${cx} ${cy} L ${to[0]} ${to[1]}`} stroke={o.cuff} strokeWidth="9.6" strokeLinecap="round" />
      <ellipse cx={to[0]} cy={to[1] + 3} rx={o.glove ? 5.4 : 4.6} ry={o.glove ? 5.8 : 5.2} fill={o.glove || 'url(#introSkin)'} stroke={o.glove ? o.line : '#4a3b2f'} strokeWidth="1" />
      <path d={`M ${to[0] - 2.5} ${to[1] + 5} L ${to[0] - 2.5} ${to[1] + 7.5} M ${to[0]} ${to[1] + 5.5} L ${to[0]} ${to[1] + 8} M ${to[0] + 2.5} ${to[1] + 5} L ${to[0] + 2.5} ${to[1] + 7.5}`} stroke={o.glove ? '#848c96' : '#4a3b2f'} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
    </g>
  );
}

// A leg: trousers from hip through knee to ankle, with cloth wraps on the shin
// (medieval) or a jeans seam (city).
function Leg({ o = OUTFITS.medieval, hip, knee, ankle }) {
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
      <path d={d} stroke={o.trousersLine} strokeWidth="13.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={o.trousers} strokeWidth="11.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {o.city || o.space ? (
        <path d={d} stroke={o.seam} strokeWidth={o.space ? 1.8 : 1} fill="none" opacity={o.seamOpacity || 0.45} transform="translate(2.5, 0)" />
      ) : (
        wraps.map(([x, y], i) => (
          <line key={i} x1={x - nx} y1={y - ny + 1.5} x2={x + nx} y2={y + ny - 1.5} stroke={WRAP} strokeWidth="1.6" opacity="0.8" />
        ))
      )}
      {!o.city && !o.space && <circle cx={knee[0]} cy={knee[1]} r="3.8" fill={o.knee} opacity="0.55" />}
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

// A black city shoe at (x,y) (sole on y). dir 1 = toe right, -1 = left.
function Shoe({ x, y, dir = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${dir}, 1)`}>
      <path d="M -8 -9 L 5 -9 Q 9 -7 14 -5 Q 18 -3.5 18 -0.5 L 18 1 L -9 1 Z" fill="#0c0c0e" stroke="#000" strokeWidth="1" />
      <path d="M -9 0.5 L 18 0.5" stroke="#2a2a30" strokeWidth="1.6" />
      <path d="M 1 -7.5 Q 7 -6.5 11 -4.5" stroke="#3a3a42" strokeWidth="0.9" fill="none" opacity="0.8" />
    </g>
  );
}

// A white space boot at (x,y) (sole on y), chunky with a cuff band. dir 1 =
// toe right, -1 = left.
function SpaceBoot({ x, y, dir = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${dir}, 1)`}>
      <path d="M -9 -13 Q -9 -17 -3 -17 L 6 -17 Q 10 -15 10 -9 Q 16 -8 18.5 -3.5 L 18.5 1 L -10 1 Z" fill="#eef0f3" stroke="#5a6068" strokeWidth="1.2" />
      <path d="M -10 0.5 L 18.5 0.5" stroke="#848c96" strokeWidth="2.2" />
      <path d="M -9 -13 L 9.5 -13" stroke="#aab0ba" strokeWidth="1.8" />
    </g>
  );
}

// Boot (medieval), shoe (city) or space boot.
function Footwear({ o, x, y, dir }) {
  if (o.space) return <SpaceBoot x={x} y={y} dir={dir} />;
  return o.city ? <Shoe x={x} y={y} dir={dir} /> : <Boot x={x} y={y} dir={dir} />;
}

// Front torso (tunic, belt, pouch, laced collar) in standing
// coordinates: collar ~y -134, hem ~y -60. Kept slim — the shoulders about
// as wide as the hood, the tunic only a little fuller at the waist.
const TUNIC = 'M -23 -132 Q -28 -104 -22 -70 L -20 -60 Q 0 -56 20 -60 L 22 -70 Q 28 -104 23 -132 Q 0 -139 -23 -132 Z';

function Torso({ o = OUTFITS.medieval }) {
  if (o.city) return <CoatTorso />;
  if (o.space) return <SuitTorso />;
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

// The city coat (front): black, the hood standing in for the raised collar,
// lapels over a dark grey shirt, a zip and two pocket flaps — no belt. Cut
// slim and straight: narrower than the tunic, no bulge at the waist.
const COAT = 'M -20 -132 Q -22 -104 -19 -70 L -18 -58 Q 0 -55 18 -58 L 19 -70 Q 22 -104 20 -132 Q 0 -138 -20 -132 Z';

function CoatTorso() {
  const line = OUTFITS.city.line;
  return (
    <g>
      <path d={COAT} fill="url(#introJacketCity)" stroke={line} strokeWidth="2" />
      <path d="M -8 -135 L 0 -114 L 8 -135 Z" fill="#3a3a42" />
      <path d="M -11 -134 L 0 -112 L 11 -134" fill="none" stroke={line} strokeWidth="2" />
      <path d="M -11 -134 L -15 -118 L -3 -116" fill="none" stroke="#38383e" strokeWidth="1.2" opacity="0.7" />
      <path d="M 11 -134 L 15 -118 L 3 -116" fill="none" stroke="#38383e" strokeWidth="1.2" opacity="0.7" />
      <path d="M 0 -112 L 0 -58" stroke={line} strokeWidth="1.6" />
      <path d="M 1.5 -110 L 1.5 -60" stroke="#4a4a52" strokeWidth="0.7" opacity="0.6" />
      <path d="M -16 -82 L -6 -82 M 6 -82 L 16 -82" stroke={line} strokeWidth="1.6" />
      <path d="M -13 -126 Q -15 -100 -13 -64" stroke="#38383e" strokeWidth="1.2" fill="none" opacity="0.5" />
      <path d="M -18 -130 Q -11 -135 -5 -136" stroke="#4a4a52" strokeWidth="1.6" fill="none" opacity="0.55" />
      <path d="M 18 -130 Q 11 -135 5 -136" stroke="#4a4a52" strokeWidth="1.6" fill="none" opacity="0.55" />
      <path d="M -17 -61 Q 0 -58 17 -61" stroke="#000" strokeWidth="1.6" fill="none" opacity="0.6" />
    </g>
  );
}

// The spacesuit (front), Survivor.jsx's details: the chest seam, the
// glowing cyan life-support light, a waist seam, the collar ring under the
// helmet. A little roomier than the tunic.
const SUIT = 'M -24 -132 Q -29 -104 -23 -70 L -21 -58 Q 0 -54 21 -58 L 23 -70 Q 29 -104 24 -132 Q 0 -139 -24 -132 Z';

function SuitTorso() {
  const line = OUTFITS.space.line;
  return (
    <g>
      <path d={SUIT} fill="url(#introSuit)" stroke={line} strokeWidth="2" />
      <path d="M -10 -131 L 0 -110 L 10 -131" fill="none" stroke={line} strokeWidth="1.6" opacity="0.6" />
      <path d="M -17 -124 Q -21 -100 -17 -66" stroke="#eef0f3" strokeWidth="2" fill="none" opacity="0.6" />
      <path d="M 17 -124 Q 21 -100 17 -66" stroke="#848c96" strokeWidth="1.6" fill="none" opacity="0.6" />
      <path d="M -23 -78 Q 0 -73 23 -78" stroke={line} strokeWidth="1.4" fill="none" opacity="0.6" />
      <rect x="7" y="-92" width="10" height="7" rx="1.5" fill="#aab0ba" stroke={line} strokeWidth="0.8" />
      <circle cx="0" cy="-100" r="7" fill="#3de0ff" opacity="0.25" />
      <circle cx="0" cy="-100" r="4.5" fill="#3de0ff" opacity="0.55" />
      <circle cx="0" cy="-100" r="2.4" fill="#eafcff" opacity="0.95" />
      <path d="M -16 -134 Q 0 -126 16 -134 L 16 -129 Q 0 -121 -16 -129 Z" fill="#c6cad2" stroke={line} strokeWidth="1" />
    </g>
  );
}

// The spacesuit from the side (walking right): the life-support pack on the
// back (left), the chest light at the front.
function SuitSide() {
  const line = OUTFITS.space.line;
  return (
    <g>
      <rect x="-25" y="-130" width="13" height="48" rx="4" fill="#c6cad2" stroke={line} strokeWidth="1.6" />
      <path d="M -22 -122 L -15 -122 M -22 -114 L -15 -114" stroke="#848c96" strokeWidth="1.2" />
      <path
        d="M -13 -134 Q -19 -104 -16 -66 L -15 -57 Q 0 -54 16 -57 L 17 -66 Q 20 -100 15 -134 Q 0 -139 -13 -134 Z"
        fill="url(#introSuit)"
        stroke={line}
        strokeWidth="2"
      />
      <path d="M -9 -128 Q -14 -100 -12 -64" stroke="#eef0f3" strokeWidth="1.4" fill="none" opacity="0.6" />
      <path d="M -15 -78 Q 0 -74 16 -78" stroke={line} strokeWidth="1.3" fill="none" opacity="0.6" />
      <circle cx="12" cy="-104" r="4.2" fill="#3de0ff" opacity="0.35" />
      <circle cx="12" cy="-104" r="2" fill="#eafcff" opacity="0.95" />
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

// The spacesuit from behind: the suit's back with the life-support pack.
function SuitBack() {
  const line = OUTFITS.space.line;
  return (
    <g>
      <path d={SUIT} fill="url(#introSuit)" stroke={line} strokeWidth="2" />
      <path d="M -23 -78 Q 0 -73 23 -78" stroke={line} strokeWidth="1.4" fill="none" opacity="0.6" />
      <rect x="-17" y="-130" width="34" height="50" rx="5" fill="#c6cad2" stroke={line} strokeWidth="1.6" />
      <rect x="-12" y="-124" width="24" height="5" rx="1.5" fill="#aab0ba" stroke={line} strokeWidth="0.8" />
      <path d="M -10 -110 L 10 -110 M -10 -104 L 10 -104 M -10 -98 L 10 -98" stroke="#848c96" strokeWidth="1.3" />
      <circle cx="-8" cy="-87" r="1.8" fill="#ffd97a" />
      <circle cx="8" cy="-87" r="1.8" fill="#3de0ff" />
    </g>
  );
}

// A space boot seen from behind: the rounded heel and its cuff band.
function SpaceBootBack({ x, y }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d="M -9 1 L -9 -12 Q -9 -17 0 -17 Q 9 -17 9 -12 L 9 1 Z" fill="#eef0f3" stroke="#5a6068" strokeWidth="1.2" />
      <path d="M -9 0.5 L 9 0.5" stroke="#848c96" strokeWidth="2.2" />
      <path d="M -8.5 -12 L 8.5 -12" stroke="#aab0ba" strokeWidth="1.8" />
    </g>
  );
}

// The helmet from behind: the round shell, a seam over the top, the neck
// seal with its lights. Same size and place as IntroHelmetSide.
function IntroHelmetBack({ o }) {
  return (
    <g>
      <circle cx="0" cy="-156" r="24" fill="url(#introHelmetShell)" stroke={o.line} strokeWidth="1.2" />
      <path d="M 0 -180 Q 2 -156 0 -134" stroke={o.line} strokeWidth="1" fill="none" opacity="0.5" />
      <path d="M -15 -170 Q -20 -160 -18 -148" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.5" strokeLinecap="round" />
      <path d="M -15 -137 Q 0 -129 15 -137 L 15 -131 Q 0 -123 -15 -131 Z" fill="#c6cad2" stroke={o.line} strokeWidth="0.8" />
    </g>
  );
}

// Walking away from the viewer, seen from behind (space outfit). The legs
// (with the boots) and arms carry legClasses / armClasses [left, right];
// each pivots at the hip / shoulder (the stride is the scene's CSS).
function WalkingBack({ o, legClasses = [], armClasses = [] }) {
  return (
    <g>
      <Shadow />
      {[-1, 1].map((s, i) => (
        <g key={s} className={legClasses[i]}>
          <Leg o={o} hip={[8 * s, -72]} knee={[9 * s, -40]} ankle={[10 * s, -13]} />
          <SpaceBootBack x={10 * s} y={0} />
        </g>
      ))}
      <SuitBack />
      {[-1, 1].map((s, i) => (
        <g key={s} className={armClasses[i]}>
          <Arm o={o} from={[20 * s, -126]} elbow={[30 * s, -100]} to={[28 * s, -74]} />
        </g>
      ))}
      <IntroHelmetBack o={o} />
    </g>
  );
}

function Shadow({ cx = 0, rx = 28 }) {
  return <ellipse cx={cx} cy="1" rx={rx} ry="6" fill="#000" opacity="0.45" />;
}

// ---------------------------------------------------------------------------
// Side view (walking to the right), city outfit. Same proportions as the
// front view: head (hood) y ~-178…-132, shoulders ~-128, hips ~-72.
// ---------------------------------------------------------------------------

// The head in profile, facing right: the hood from the side, the face in the
// hood's opening — forehead, nose, the grey beard — and the sunglasses from
// the side (lens and temple arm).
function IntroHeadSide({ o }) {
  return (
    <g>
      {/* hood from the side, its back rounded, the opening at the front */}
      <path
        d="M -19 -140 Q -25 -160 -15 -174 Q -3 -183 10 -177 Q 20 -171 20 -157 L 19 -139 Q 3 -129 -19 -140 Z"
        fill={o.hood}
        stroke={o.line}
        strokeWidth="1.3"
      />
      <path d="M -14 -142 Q -20 -158 -12 -170" stroke={o.hoodShade} strokeWidth="1.4" fill="none" opacity="0.7" />
      <path d="M -8 -178 Q 2 -182 10 -177" stroke={o.hoodLight} strokeWidth="1.2" fill="none" opacity="0.5" />
      {/* shadow inside the hood behind the face */}
      <path d="M -2 -168 Q 6 -175 14 -171 L 10 -137 Q 0 -134 -3 -144 Z" fill="url(#introHoodInner)" />
      {/* face in profile: forehead, brow, nose, mouth, chin */}
      <path
        d="M 6 -171 Q 14 -171 16 -163 L 17 -159 L 23.5 -151 L 18 -149.5 Q 19 -146.5 17 -144.5 Q 18 -140 14 -137 L 6 -136 Q 1 -153 6 -171 Z"
        fill="url(#introSkin)"
        stroke="#4a3b2f"
        strokeWidth="0.7"
      />
      <path d="M 9 -163.5 L 17 -162" stroke="#3a2f24" strokeWidth="1.6" strokeLinecap="round" />
      {/* grey beard along the jaw and chin */}
      <path d="M 3 -151 Q 3 -136 12 -130 Q 19 -132 18.5 -141 Q 15 -142.5 12 -144.5 Q 7 -146 3 -151 Z" fill="url(#introBeard)" stroke="#5f6350" strokeWidth="0.6" />
      <path d="M 9 -142 Q 11 -136 14 -133" stroke="#b4b6a8" strokeWidth="0.5" fill="none" opacity="0.6" />
      {/* sunglasses from the side */}
      <path d="M 12 -157.5 L 1 -156.5" stroke="#0c0c0e" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="16" cy="-157" rx="3.8" ry="3.1" fill="#14141a" stroke="#0c0c0e" strokeWidth="0.8" />
      <path d="M 14.5 -158.8 Q 16 -159.6 17.5 -158.8" stroke="#6a7080" strokeWidth="0.6" fill="none" opacity="0.7" />
      {/* hood rim over the forehead */}
      <path d="M 3 -174 Q 13 -178 20 -168 L 20 -157" stroke={o.line} strokeWidth="2.2" fill="none" />
      <path d="M 4 -173 Q 12 -176 18 -168" stroke={o.hoodLight} strokeWidth="1" fill="none" opacity="0.45" />
    </g>
  );
}

// A leg seen from the side, hip at (0,-72), the shoe's toe forward (right).
// The invisible bar at the hip makes the group's box symmetric about the hip,
// so a class can swing it from there (transform-origin 50% 0%).
function SideLeg({ o, className, shade = false }) {
  return (
    <g className={className}>
      <rect x="-20" y="-74" width="40" height="1" fill="none" />
      <path d="M 0 -72 L 0 -12" stroke={o.trousersLine} strokeWidth="13" strokeLinecap="round" />
      <path d="M 0 -72 L 0 -12" stroke={shade ? (o.trousersShade || '#24406a') : o.trousers} strokeWidth="10.6" strokeLinecap="round" />
      <path d="M 3 -70 L 3 -14" stroke={o.seam} strokeWidth="1" opacity="0.45" />
      <Footwear o={o} x={1} y={0} dir={1} />
    </g>
  );
}

// An arm seen from the side, hanging from the shoulder at (0,-126); same
// symmetric-box trick for swinging it from the shoulder.
function SideArm({ o, className }) {
  return (
    <g className={className}>
      <rect x="-14" y="-128" width="28" height="1" fill="none" />
      <Arm o={o} from={[0, -126]} elbow={[1, -100]} to={[3, -76]} />
    </g>
  );
}

// The city coat from the side: slim, the back to the left, the front (zip)
// to the right.
function CoatSide() {
  const line = OUTFITS.city.line;
  return (
    <g>
      <path
        d="M -12 -134 Q -18 -104 -15 -66 L -14 -57 Q 0 -54 15 -57 L 16 -66 Q 18 -100 13 -134 Q 0 -139 -12 -134 Z"
        fill="url(#introJacketCity)"
        stroke={line}
        strokeWidth="2"
      />
      <path d="M 12 -128 Q 15 -100 14 -58" stroke={line} strokeWidth="1.4" fill="none" />
      <path d="M 13.5 -126 Q 16.5 -100 15.5 -60" stroke="#4a4a52" strokeWidth="0.7" fill="none" opacity="0.6" />
      <path d="M 2 -82 L 13 -82" stroke={line} strokeWidth="1.6" />
      <path d="M -9 -128 Q -14 -100 -12 -64" stroke="#38383e" strokeWidth="1.2" fill="none" opacity="0.5" />
      <path d="M -10 -133 Q 0 -137 11 -133" stroke="#4a4a52" strokeWidth="1.4" fill="none" opacity="0.55" />
    </g>
  );
}

function WalkingSide({ o, legClasses = [], armClasses = [] }) {
  return (
    <g>
      <ellipse cx="2" cy="1" rx="24" ry="5" fill="#000" opacity="0.45" />
      <SideArm o={{ ...o, sleeve: o.farSleeve || '#121216', sleeveLight: o.farSleeveLight || '#2a2a30' }} className={armClasses[0]} />
      <SideLeg o={o} className={legClasses[0]} shade />
      <SideLeg o={o} className={legClasses[1]} />
      {o.space ? <SuitSide /> : <CoatSide />}
      <SideArm o={o} className={armClasses[1]} />
      {o.space ? <IntroHelmetSide o={o} /> : <IntroHeadSide o={o} />}
    </g>
  );
}

// The standing body (also the base of the lying pose).
function StandingBody({ o, wave, toss, reach, tune, logClass, headClass, gazeClass, eyesClosed }) {
  let headAt = 'translate(0, -155)';
  if (toss) headAt = 'translate(2, -155) rotate(7)';
  if (reach) headAt = 'translate(1, -155) rotate(-6)';
  if (tune) headAt = 'translate(2, -155) rotate(8)';
  // hanging arms sit a little closer in on the slimmer city coat
  const k = o.city ? 3 : 0;
  return (
    <g>
      <g>
        <Leg o={o} hip={[-8, -72]} knee={[-9, -40]} ankle={[-10, -13]} />
        <Footwear o={o} x={-10} y={0} dir={-1} />
      </g>
      <g>
        <Leg o={o} hip={[8, -72]} knee={[9, -40]} ankle={[10, -13]} />
        <Footwear o={o} x={10} y={0} dir={1} />
      </g>
      <Torso o={o} />
      <Arm o={o} from={[-20 + k, -126]} elbow={[-30 + k, -100]} to={[-28 + k, -74]} />
      {toss && (
        <g className={logClass}>
          <g transform="translate(56, -92) rotate(16)">
            <rect x="-6" y="-5.5" width="46" height="11" rx="5.5" fill="#5a4228" stroke="#2e2418" strokeWidth="1.2" />
            <ellipse cx="39" cy="0" rx="3" ry="5.5" fill="#8a6a44" stroke="#2e2418" strokeWidth="1" />
            <path d="M 4 -2 L 28 -1.5 M 8 2 L 32 2" stroke="#3a2a18" strokeWidth="0.9" />
          </g>
        </g>
      )}
      {wave && <Arm o={o} from={[20, -126]} elbow={[38, -138]} to={[40, -166]} />}
      {toss && <Arm o={o} from={[20, -126]} elbow={[42, -112]} to={[56, -96]} />}
      {reach && <Arm o={o} from={[20, -126]} elbow={[40, -136]} to={[50, -160]} />}
      {tune && <Arm o={o} from={[20, -126]} elbow={[38, -106]} to={[52, -104]} />}
      {!wave && !toss && !reach && !tune && <Arm o={o} from={[20 - k, -126]} elbow={[30 - k, -100]} to={[28 - k, -74]} />}
      <g transform={headAt}>
        {o.space ? (
          <IntroHelmetHead headClass={headClass} gazeClass={gazeClass} />
        ) : (
          <IntroHead o={o} headClass={headClass} gazeClass={gazeClass} eyesClosed={eyesClosed} />
        )}
      </g>
    </g>
  );
}

// pose: 'stand' | 'wave' | 'toss' | 'walk' | 'reach' | 'tune' | 'sit' |
//       'lie' | 'climb'  ('sit', 'lie' and 'climb' are medieval-only)
//   'toss':  standing, the near hand reaching out to put a log on the fire
//   'walk':  seen from the side (city and space outfits), walking right:
//            face, toes and the side of the body toward where he's going.
//            legClasses [far, near] / armClasses [far, near] go on the limbs,
//            each pivoting at the hip / shoulder (the stride is the
//            scene's CSS)
//   'walkAway': seen from behind (space outfit), walking away from the
//            viewer; legClasses / armClasses [left, right]
//   'reach': the near hand raised to a switch up and to the right
//   'tune':  the near hand forward at chest height, on a radio's dial
//   outfit     'medieval' (default) | 'city' | 'space'
//   headClass  class on the head (a small tilt animation)
//   gazeClass  class on the pupils (glancing sideways; the lens glints in
//              the city outfit)
//   logClass   class on the log held in the 'toss' pose
export function IntroSurvivor({
  pose = 'stand', outfit = 'medieval', headClass, gazeClass, logClass, legClasses, armClasses,
}) {
  const o = OUTFITS[outfit] || OUTFITS.medieval;
  if (pose === 'walk') return <WalkingSide o={o} legClasses={legClasses} armClasses={armClasses} />;
  if (pose === 'walkAway') return <WalkingBack o={o} legClasses={legClasses} armClasses={armClasses} />;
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
        o={o}
        wave={pose === 'wave'}
        toss={pose === 'toss'}
        reach={pose === 'reach'}
        tune={pose === 'tune'}
        logClass={logClass}
        headClass={headClass}
        gazeClass={gazeClass}
      />
    </g>
  );
}

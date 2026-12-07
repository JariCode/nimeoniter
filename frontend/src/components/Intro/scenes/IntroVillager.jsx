// The newcomers in the story intros: ordinary medieval villagers, drawn in
// the same style as IntroSurvivor (outlined shapes, soft gradients) but each
// with their own clothes, hair and build, so a group reads as different people.
//
// Local coordinates: feet on the ground at (0,0), ~170 units tall. Standing,
// they face three-quarters toward the right; walking (pose 'walk'), they
// are seen from the side, walking right — face, toes and the side of the
// body toward where they're going (a figure facing the viewer can't stride
// without its legs and arms sweeping across each other). A warm rim light
// runs down the right-hand edges (the fire side).
//
//   look        one of the LOOKS below
//   pose        'stand' (default) | 'walk'
//   waving      standing: the near arm raised (armClass animates it from
//               the shoulder)
//   legClasses  walking: [far, near] classes on the legs, each pivoting at
//               the hip (the stride is the scene's CSS)
//   armClasses  walking: [far, near] classes on the arms, each pivoting at
//               the shoulder (the elder's staff hand doesn't swing)

const LINE = '#16110b';
const RIM = '#f0a84a';

const LOOKS = {
  // a farmer in a rust tunic and straw hat, short dark beard
  farmer: {
    skin: '#c99a74', hair: '#3a2a1c', beard: '#3a2a1c', hat: true,
    tunic: '#7a3b22', tunicShade: '#5a2a17', trousers: '#4a4c52', belt: '#2a1e12',
  },
  // a woman in a blue dress, white apron and headscarf, a bundle on her back
  woman: {
    skin: '#d8ae88', scarf: '#d9cfae', dress: '#34506e', dressShade: '#243a52',
    apron: '#d8d0bc', bundle: true,
  },
  // an old man in a grey hooded cloak with a walking staff and white beard
  elder: {
    skin: '#c49878', hair: '#cfcac0', beard: '#dedad0', hoodDown: '#59564c',
    tunic: '#625f55', tunicShade: '#46443c', trousers: '#3a3328', belt: '#2a2016', staff: true,
  },
  // a child in an ochre smock
  child: {
    skin: '#e0b58e', hair: '#8a5a2c',
    tunic: '#a8823a', tunicShade: '#7c5e26', trousers: '#5a4630', belt: '#4a3420',
  },
};

function Boot({ x }) {
  return (
    <path
      d={`M ${x - 6} -11 L ${x + 5} -11 L ${x + 6} -5 Q ${x + 13} -4 ${x + 14} 0 L ${x - 7} 0 Z`}
      fill="#3b2a1a"
      stroke="#0c0905"
      strokeWidth="1"
    />
  );
}

// One leg (trouser + boot), hip at (x,-72).
function Leg({ x, color }) {
  return (
    <g>
      <path d={`M ${x} -74 L ${x + 1} -10`} stroke={LINE} strokeWidth="12.5" strokeLinecap="round" />
      <path d={`M ${x} -74 L ${x + 1} -10`} stroke={color} strokeWidth="10" strokeLinecap="round" />
      <Boot x={x + 1} />
    </g>
  );
}

function Arm({ from, elbow, to, color, skin }) {
  const d = `M ${from[0]} ${from[1]} Q ${elbow[0]} ${elbow[1]} ${to[0]} ${to[1]}`;
  return (
    <>
      <path d={d} stroke={LINE} strokeWidth="10.5" fill="none" strokeLinecap="round" />
      <path d={d} stroke={color} strokeWidth="8.2" fill="none" strokeLinecap="round" />
      <ellipse cx={to[0]} cy={to[1] + 2.5} rx="4.2" ry="4.8" fill={skin} stroke="#4a3526" strokeWidth="0.9" />
    </>
  );
}

function Head({ look }) {
  const { skin, hair, beard, scarf, hat, hoodDown } = look;
  return (
    <g>
      {/* a hood lying back on the shoulders */}
      {hoodDown && (
        <path d="M -17 -132 Q -20 -150 -10 -156 L 12 -150 Q 18 -140 16 -130 Q 0 -126 -17 -132 Z" fill={hoodDown} stroke={LINE} strokeWidth="1.4" />
      )}
      {hair && !scarf && <ellipse cx="-2" cy="-152" rx="13.5" ry="14.5" fill={hair} />}
      {/* neck, ear, face */}
      <rect x="-4" y="-139" width="9" height="9" fill={skin} />
      <ellipse cx="-9.5" cy="-148" rx="2.6" ry="4" fill={skin} stroke="#6b4c36" strokeWidth="0.7" />
      <path
        d="M -9 -152 Q -9 -164 2 -164 Q 13 -163 13 -151 Q 14 -142 10 -136 Q 6 -132 1 -132 Q -6 -133 -8 -140 Q -10 -146 -9 -152 Z"
        fill={skin}
        stroke="#6b4c36"
        strokeWidth="0.9"
      />
      <ellipse cx="9" cy="-143" rx="3" ry="2" fill="#c0604a" opacity="0.25" />
      {/* brows, eyes, nose, mouth */}
      <path d="M -3 -155 Q 0 -157 2 -155.5 M 6 -155.5 Q 9 -157 11 -155" stroke="#3a2a1c" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <ellipse cx="0" cy="-151" rx="1.5" ry="1.7" fill="#1f1610" />
      <ellipse cx="8.5" cy="-151" rx="1.4" ry="1.7" fill="#1f1610" />
      <circle cx="0.5" cy="-151.6" r="0.5" fill="#f2eee2" />
      <circle cx="9" cy="-151.6" r="0.5" fill="#f2eee2" />
      <path d="M 5 -150 Q 9 -144 5.5 -142.5" stroke="#8a5f44" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      {!beard && <path d="M 1 -138.5 Q 4.5 -137 8 -138.5" stroke="#7a3f32" strokeWidth="1.1" fill="none" strokeLinecap="round" />}
      {/* beard */}
      {beard && (
        <>
          <path d="M -8 -145 Q -8 -131 2 -127 Q 12 -129 13 -143 Q 9 -137 3 -137 Q -3 -137 -8 -145 Z" fill={beard} stroke={LINE} strokeWidth="0.7" />
          <path d="M 0 -139 Q 4 -140.5 8 -139" stroke="#5a3a2a" strokeWidth="1" fill="none" opacity="0.7" />
        </>
      )}
      {/* hair on top */}
      {hair && !scarf && !hat && (
        <path d="M -11 -150 Q -12 -167 2 -167 Q 15 -166 14 -153 Q 9 -161 1 -160 Q -6 -159 -11 -150 Z" fill={hair} stroke={LINE} strokeWidth="0.8" />
      )}
      {/* headscarf, knotted under the chin */}
      {scarf && (
        <>
          <path d="M -13 -146 Q -15 -170 2 -169 Q 18 -168 15 -148 Q 12 -160 2 -161 Q -8 -160 -9 -146 L -11 -132 Q -15 -138 -13 -146 Z" fill={scarf} stroke={LINE} strokeWidth="1" />
          <path d="M -9 -136 L -4 -131 L -7 -126" stroke={scarf} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M -10 -164 Q 2 -170 12 -163" stroke="#fff6e0" strokeWidth="1" fill="none" opacity="0.5" />
        </>
      )}
      {/* straw hat */}
      {hat && (
        <>
          <path d="M -9 -160 Q -8 -176 3 -176 Q 13 -176 13 -160 Z" fill="#c9a860" stroke={LINE} strokeWidth="1" />
          <ellipse cx="2" cy="-160" rx="21" ry="4.2" fill="#d6b46a" stroke={LINE} strokeWidth="1" />
          <path d="M -8 -163 L 12 -163" stroke="#7a3b22" strokeWidth="2" />
        </>
      )}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Side view (walking right). Same proportions as the standing figure: head
// ~y -167…-130, shoulders ~-122, hips ~-72.
// ---------------------------------------------------------------------------

// The head in profile, facing right: skull, face with brow, eye, nose and
// mouth, the ear, and each look's hair, headscarf, straw hat, hood or beard.
function HeadSide({ look }) {
  const { skin, hair, beard, scarf, hat, hoodDown } = look;
  return (
    <g>
      {hoodDown && (
        <path d="M -15 -132 Q -20 -150 -8 -157 L 2 -150 Q 4 -140 0 -131 Q -8 -128 -15 -132 Z" fill={hoodDown} stroke={LINE} strokeWidth="1.4" />
      )}
      <rect x="-4" y="-139" width="8" height="9" fill={skin} />
      <path
        d="M -10 -152 Q -10 -165 1 -165 Q 12 -165 13 -155 L 13 -151 L 17.5 -145.5 L 13 -144.5 Q 14 -141 12 -139 Q 12 -134 6 -133 Q -4 -133 -8 -140 Q -11 -146 -10 -152 Z"
        fill={skin}
        stroke="#6b4c36"
        strokeWidth="0.9"
      />
      <ellipse cx="-1.5" cy="-148" rx="2.4" ry="3.6" fill={skin} stroke="#6b4c36" strokeWidth="0.7" />
      <path d="M 5 -156 Q 8 -157.5 11 -156" stroke="#3a2a1c" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <ellipse cx="8.5" cy="-152" rx="1.4" ry="1.7" fill="#1f1610" />
      <circle cx="9" cy="-152.6" r="0.5" fill="#f2eee2" />
      {!beard && <path d="M 9 -139 L 12.5 -139.6" stroke="#7a3f32" strokeWidth="1.1" strokeLinecap="round" />}
      {beard && (
        <path d="M -2 -146 Q -2 -134 6 -129 Q 13 -130 14 -139 Q 10 -138 6 -140 Q 2 -141 -2 -146 Z" fill={beard} stroke={LINE} strokeWidth="0.7" />
      )}
      {hair && !scarf && !hat && (
        <path d="M -11 -150 Q -12 -167 2 -167 Q 13 -167 14 -158 Q 7 -161 2 -158 Q -2 -154 -4 -146 Q -8 -146 -11 -150 Z" fill={hair} stroke={LINE} strokeWidth="0.8" />
      )}
      {hair && hat && (
        <path d="M -11 -150 Q -12 -160 -6 -162 L 0 -160 Q -3 -154 -4 -146 Q -8 -146 -11 -150 Z" fill={hair} stroke={LINE} strokeWidth="0.8" />
      )}
      {scarf && (
        <>
          <path d="M -13 -146 Q -15 -169 2 -169 Q 15 -168 15 -157 Q 8 -162 2 -160 Q -4 -156 -4 -146 L -6 -132 Q -14 -136 -13 -146 Z" fill={scarf} stroke={LINE} strokeWidth="1" />
          <path d="M -12 -140 L -17 -134 L -15 -128" stroke={scarf} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      {hat && (
        <>
          <path d="M -8 -161 Q -7 -176 3 -176 Q 13 -176 12 -161 Z" fill="#c9a860" stroke={LINE} strokeWidth="1" />
          <ellipse cx="2" cy="-161" rx="21" ry="3.6" fill="#d6b46a" stroke={LINE} strokeWidth="1" />
          <path d="M -7 -164 L 12 -164" stroke="#7a3b22" strokeWidth="2" />
        </>
      )}
    </g>
  );
}

// A leg from the side, hip at (0,-72), the boot's toe forward (right). The
// invisible bar at the hip makes the group's box symmetric about the hip,
// so a class can swing it from there (transform-origin 50% 0%).
function SideLeg({ color, className, far = false }) {
  return (
    <g className={className}>
      <rect x="-20" y="-75" width="40" height="1" fill="none" />
      <path d="M 0 -74 L 0 -10" stroke={LINE} strokeWidth="12.5" strokeLinecap="round" />
      <path d="M 0 -74 L 0 -10" stroke={color} strokeWidth="10" strokeLinecap="round" />
      {/* the far leg in shadow, so the two legs read apart mid-stride */}
      {far && <path d="M 0 -74 L 0 -10" stroke="#000" strokeWidth="10" strokeLinecap="round" opacity="0.3" />}
      <Boot x={0} />
    </g>
  );
}

// An arm from the side, hanging from the shoulder at (0,-122); the same
// symmetric-box trick for swinging it from the shoulder.
function SideArm({ color, skin, className }) {
  return (
    <g className={className}>
      <rect x="-14" y="-124" width="28" height="1" fill="none" />
      <Arm from={[0, -122]} elbow={[1, -100]} to={[3, -78]} color={color} skin={skin} />
    </g>
  );
}

function VillagerWalking({ look, legClasses, armClasses }) {
  const cloth = look.dress || look.tunic;
  const shade = look.dressShade || look.tunicShade;
  const legColor = look.trousers || '#2e2a26';
  return (
    <g>
      <ellipse cx="2" cy="1" rx="22" ry="5" fill="#000" opacity="0.4" />
      {/* far arm, far leg (in shadow), near leg */}
      <SideArm color={shade} skin={look.skin} className={armClasses[0]} />
      <SideLeg color={look.dress ? '#3a3028' : legColor} className={legClasses[0]} far />
      <SideLeg color={look.dress ? '#3a3028' : legColor} className={legClasses[1]} />

      {/* a bundle carried on the back */}
      {look.bundle && (
        <g>
          <ellipse cx="-19" cy="-110" rx="10" ry="15" fill="#8a7450" stroke={LINE} strokeWidth="1.3" />
          <path d="M -12 -124 Q -4 -112 -10 -96" stroke="#4a3622" strokeWidth="2" fill="none" />
        </g>
      )}

      {/* body from the side: a tunic and belt, or a long dress and apron */}
      {look.dress ? (
        <>
          <path d="M -11 -130 Q -16 -100 -15 -64 L -20 -16 Q 0 -11 22 -16 L 15 -64 Q 16 -100 11 -130 Q 0 -135 -11 -130 Z" fill={cloth} stroke={LINE} strokeWidth="1.8" />
          <path d="M 6 -88 L 14 -88 L 20 -20 Q 15 -18 10 -19 Z" fill={look.apron} stroke={LINE} strokeWidth="1" />
          <path d="M -8 -100 Q -12 -60 -16 -20" stroke={shade} strokeWidth="1.4" fill="none" opacity="0.7" />
        </>
      ) : (
        <>
          <path d="M -11 -130 Q -16 -100 -13 -66 L -12 -58 Q 0 -55 13 -58 L 14 -66 Q 16 -100 11 -130 Q 0 -135 -11 -130 Z" fill={cloth} stroke={LINE} strokeWidth="1.8" />
          <path d="M -6 -124 Q -10 -96 -8 -62" stroke={shade} strokeWidth="1.4" fill="none" opacity="0.8" />
          <rect x="-14" y="-84" width="29" height="5.5" fill={look.belt} stroke={LINE} strokeWidth="0.8" />
          <rect x="7" y="-79" width="6" height="8" rx="2" fill="#5a3e24" stroke={LINE} strokeWidth="0.8" />
        </>
      )}
      <path d="M 12 -126 Q 16 -100 13 -66" stroke={RIM} strokeWidth="1.3" fill="none" opacity="0.45" />

      {/* near arm: swinging, or forward on the walking staff */}
      {look.staff ? (
        <>
          <line x1="22" y1="1" x2="18" y2="-178" stroke="#5a4228" strokeWidth="4" strokeLinecap="round" />
          <line x1="22" y1="1" x2="18" y2="-178" stroke="#8a6a44" strokeWidth="1.2" opacity="0.6" />
          <Arm from={[0, -122]} elbow={[6, -100]} to={[18, -102]} color={cloth} skin={look.skin} />
        </>
      ) : (
        <SideArm color={cloth} skin={look.skin} className={armClasses[1]} />
      )}

      <HeadSide look={look} />
    </g>
  );
}

export function IntroVillager({
  look: lookName = 'farmer', pose = 'stand', waving = false, armClass, legClasses = [], armClasses = [],
}) {
  const look = LOOKS[lookName] || LOOKS.farmer;
  if (pose === 'walk') return <VillagerWalking look={look} legClasses={legClasses} armClasses={armClasses} />;
  const cloth = look.dress || look.tunic;
  const shade = look.dressShade || look.tunicShade;
  const legColor = look.trousers || '#2e2a26';
  return (
    <g>
      <ellipse cx="0" cy="1" rx="26" ry="5" fill="#000" opacity="0.4" />

      {/* a bundle carried on the back */}
      {look.bundle && (
        <g>
          <ellipse cx="-24" cy="-110" rx="13" ry="17" fill="#8a7450" stroke={LINE} strokeWidth="1.3" />
          <path d="M -32 -122 Q -24 -116 -16 -124" stroke="#5a4a32" strokeWidth="1.5" fill="none" />
          <path d="M -14 -126 L -18 -96" stroke="#4a3622" strokeWidth="2" />
        </g>
      )}

      {/* far arm, behind the body */}
      <Arm from={[-15, -122]} elbow={[-24, -98]} to={[-20, -76]} color={shade} skin={look.skin} />

      {/* legs */}
      <Leg x={-7} color={legColor} />
      <Leg x={7} color={legColor} />

      {/* body: tunic, or a long dress with an apron */}
      {look.dress ? (
        <>
          <path d="M -17 -128 Q -21 -100 -20 -64 L -27 -16 Q 0 -10 27 -16 L 20 -64 Q 21 -100 17 -128 Q 0 -135 -17 -128 Z" fill={cloth} stroke={LINE} strokeWidth="1.8" />
          <path d="M -10 -86 L 12 -86 L 16 -22 Q 0 -18 -14 -22 Z" fill={look.apron} stroke={LINE} strokeWidth="1" />
          <path d="M -12 -88 L 14 -88" stroke={look.apron} strokeWidth="3" />
          <path d="M -6 -124 Q 1 -114 8 -124" stroke={shade} strokeWidth="2" fill="none" />
          <path d="M -14 -100 Q -17 -60 -20 -20" stroke={shade} strokeWidth="1.4" fill="none" opacity="0.7" />
        </>
      ) : (
        <>
          <path d="M -18 -128 Q -22 -100 -18 -66 L -16 -58 Q 0 -54 16 -58 L 18 -66 Q 22 -100 18 -128 Q 0 -135 -18 -128 Z" fill={cloth} stroke={LINE} strokeWidth="1.8" />
          <path d="M -11 -122 Q -13 -96 -11 -62" stroke={shade} strokeWidth="1.4" fill="none" opacity="0.8" />
          <path d="M 7 -104 Q 8 -84 9 -60" stroke={shade} strokeWidth="1" fill="none" opacity="0.7" />
          <path d="M -7 -131 Q 1 -120 8 -131" stroke={shade} strokeWidth="2" fill="none" />
          <rect x="-19" y="-84" width="38" height="5.5" fill={look.belt} stroke={LINE} strokeWidth="0.8" />
          <rect x="7" y="-79" width="7" height="9" rx="2" fill="#5a3e24" stroke={LINE} strokeWidth="0.8" />
        </>
      )}
      {/* warm rim light on the fire side */}
      <path d="M 18 -126 Q 22 -100 18 -66" stroke={RIM} strokeWidth="1.3" fill="none" opacity="0.45" />

      {/* near arm: raised in greeting, holding a staff, or hanging */}
      {waving ? (
        <g className={armClass}>
          <Arm from={[16, -122]} elbow={[30, -136]} to={[33, -162]} color={cloth} skin={look.skin} />
        </g>
      ) : look.staff ? (
        <>
          <line x1="30" y1="1" x2="24" y2="-178" stroke="#5a4228" strokeWidth="4" strokeLinecap="round" />
          <line x1="30" y1="1" x2="24" y2="-178" stroke="#8a6a44" strokeWidth="1.2" opacity="0.6" />
          <Arm from={[16, -122]} elbow={[30, -108]} to={[26, -96]} color={cloth} skin={look.skin} />
        </>
      ) : (
        <Arm from={[16, -122]} elbow={[24, -98]} to={[21, -76]} color={cloth} skin={look.skin} />
      )}

      <Head look={look} />
    </g>
  );
}

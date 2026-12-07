// The newcomers in the story intros: ordinary medieval villagers, drawn in
// the same style as IntroSurvivor (outlined shapes, soft gradients) but each
// with their own clothes, hair and build, so a group reads as different people.
//
// Local coordinates: feet on the ground at (0,0), ~170 units tall, walking or
// facing three-quarters toward the right. A warm rim light runs down the
// right-hand edges (the fire side).
//
//   look        one of the LOOKS below
//   waving      the near arm raised (armClass animates it from the shoulder)
//   legClasses  optional [far, near] classes for the legs; each leg swings
//               from the hip (a walking stride)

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

// One leg (trouser + boot), hip at (x,-72): a group, so a class can swing it
// from the top of its box (the hip).
function Leg({ x, color, className }) {
  return (
    <g className={className}>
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

export function IntroVillager({ look: lookName = 'farmer', waving = false, armClass, legClasses = [] }) {
  const look = LOOKS[lookName] || LOOKS.farmer;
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
      <Leg x={-7} color={legColor} className={legClasses[0]} />
      <Leg x={7} color={legColor} className={legClasses[1]} />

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

import { useEffect, useState } from 'react';
import './Residents.css';
import { RESIDENTS, RAIN_WEATHER, STORM_CONDITIONS } from '../../data/residents';

// The world's residents: small figures that appear once their building is
// built, drawn inside BaseWorld's <svg> (so gradient ids like `wood` and the
// `softGlow` filter resolve against BaseWorld's <defs>). Positions and
// visibility rules live in data/residents.js; this file only draws.
//
// Rendered twice by BaseWorld: layer="street" (in the city's mid layer,
// after the parked car and the city survivor and before the shop: the
// vehicles, plus figures marked `layer: 'street'` that stand behind the car
// lane, drawn before the vehicles so the cars pass in front of them) and
// layer="front" (after every building: people, robots, the drone and window
// figures).
//
// Same structure as the holiday figures in BaseWorld: an outer <g> holds the
// position as an SVG transform attribute, and any CSS animation sits on an
// inner <g> of its own, since a CSS transform animation on the same element
// would replace the attribute instead of composing with it.

// Same heart shape BaseWorld uses for its Valentine's decorations.
const HEART_PATH = 'M 0 6 C -2 3 -8 -1 -8 -6 C -8 -10 -4 -12 0 -8 C 4 -12 8 -10 8 -6 C 8 -1 2 3 0 6 Z';

// Where the top of the head sits (figure-local, feet at 0,0) — holiday
// headwear is anchored here. Astronauts wear it on the helmet dome instead,
// scaled up to the helmet's width, the same way Survivor does it.
// `sink` (in hat units) pulls the Santa hat down over the head/helmet top so
// its brim hugs the head instead of floating above it.
const HEAD_TOP = {
  person: { y: -25.4, s: 1, sink: 1.8 },
  astronaut: { y: -27, s: 1.3, sink: 1.0 },
};

// Robots wear the same headwear, sized to their own heads: the garden
// robot's glass dome (top y -13.6, ~6.4 wide) and the repair robot's head
// box (top y -14.6, 5.2 wide; the hat hides its antenna).
const ROBOT_HEAD_TOP = {
  'garden-robot': { y: -13.6, s: 0.9, sink: 1.4 },
  'repair-robot': { y: -14.6, s: 0.75, sink: 0.8 },
};

// Outfits per role (and per variant for roles that appear more than once),
// kept in the existing palettes: muted earth/khaki tones in the village,
// dark coats with neon-adjacent accents in the city.
const OUTFITS = {
  villager: { skin: '#c89a74', top: '#7a5a3a', legs: '#3a3020', hair: '#4a3420' },
  woodcutter: { skin: '#b8865e', top: '#8a3a2a', legs: '#34351f', hair: '#2a2018' },
  'water-carrier': { skin: '#d2a47c', top: '#4a4b32', legs: '#3a3020', hair: '#8a6a44' },
  farmer: { skin: '#b07c58', top: '#5e6040', legs: '#4a3c28', hair: '#3a2a18' },
  // muted blue tunic, so the figure reads against the brown storage shed
  'sack-carrier': { skin: '#c08c64', top: '#4a6080', legs: '#3a3020', hair: '#5a3a22' },
  guard: { skin: '#c89a74', top: '#7a2e22', legs: '#2e2418', hair: '#3a2a18' },
  doorman: { skin: '#8a6a4a', top: '#8a2f2a', legs: '#1c1c20', hair: '#15110a' },
  shopper: [
    { skin: '#e0b890', top: '#3a5a8a', legs: '#26232f', hair: '#6a4a2a', bag: '#ff3d9a' },
    { skin: '#6e5943', top: '#6a3a7a', legs: '#1c1c20', hair: '#15110a', bag: '#3de0ff' },
  ],
  'theater-goer': [
    { skin: '#c8946a', top: '#2a2a3a', legs: '#15161e', hair: '#2a2018', accent: '#ffd23d' },
    { skin: '#e0b890', top: '#b24bf3', legs: '#2a1a3a', hair: '#8a4a2a', accent: '#ff3d9a' },
  ],
};

// Tops of people seen through a window (diner, casino).
const WINDOW_PEOPLE = {
  'diner-customer': { skin: '#c8946a', top: '#3a6a5a', hair: '#3a2a18' },
  gambler: [
    { skin: '#e0b890', top: '#26232f', hair: '#c8a85a' },
    { skin: '#8a6a4a', top: '#8a2f2a', hair: '#15110a' },
  ],
};

function outfitFor(r) {
  const o = OUTFITS[r.role];
  return Array.isArray(o) ? o[r.variant ?? 0] : o;
}

// True if the resident is out right now (its own building is already known
// to be built). Ground weather only exists outside space; space conditions
// only inside it.
function isOut(r, { tod, weather, condition, world }) {
  if (!r.times.includes(tod)) return false;
  if (r.rain === 'shelter' && world !== 'space' && RAIN_WEATHER.includes(weather)) return false;
  if (r.storm === 'shelter' && world === 'space' && STORM_CONDITIONS.includes(condition)) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Holiday headwear, anchored at the top of the head (0,0). Same five looks in
// every world, robots included; the drone carries a holiday item instead
// (DroneCargo); vehicles and silhouettes don't get one.
// ---------------------------------------------------------------------------
function HolidayAccessory({ holiday, sink = 0 }) {
  switch (holiday) {
    case 'halloween':
      // witch hat
      return (
        <g className="resident-accessory">
          <path d="M -2.8 0 L 1.8 -8.4 L 2.8 0 Z" fill="#2a1f3a" stroke="#120c18" strokeWidth="0.3" />
          <rect x="-2.5" y="-2.1" width="5" height="1" fill="#b24bf3" />
          <ellipse cx="0" cy="0.1" rx="5.2" ry="1.1" fill="#2a1f3a" stroke="#120c18" strokeWidth="0.3" />
        </g>
      );
    case 'christmas':
      // Santa hat in the same style as the survivor's own (red cone whose
      // tip flops over to the side, white pompom, white fur trim), scaled
      // to the residents' head (r 3.4). Pulled down by `sink` so it sits ON
      // the head, as wide as the head, instead of perching on top of the
      // hair like a small cap.
      return (
        <g className="resident-accessory" transform={`translate(0, ${sink})`}>
          <path
            d="M -3.8 0 Q -1.5 -6.5 3 -7.5 Q 7.6 -8 5.3 -4.5 Q 3 -2 3.8 0 Z"
            fill="#b5342c"
            stroke="#4a1512"
            strokeWidth="0.3"
          />
          <circle cx="5.3" cy="-4.2" r="1.2" fill="#f4f4f0" stroke="#cfcfc2" strokeWidth="0.2" />
          <path d="M -4 0.2 Q 0 -2.2 4 0.2" fill="none" stroke="#f4f4f0" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'newyear':
      // gold party hat with a twinkling star tip
      return (
        <g className="resident-accessory">
          <path d="M -2.6 0.4 L 0 -7 L 2.6 0.4 Z" fill="#f0c14a" stroke="#a8842a" strokeWidth="0.3" />
          <path d="M -1.5 -1 L -0.4 -4.6" stroke="#f7d97a" strokeWidth="0.6" opacity="0.6" strokeLinecap="round" />
          <circle cx="0" cy="-7.4" r="0.9" fill="#f7d97a" className="resident-sparkle" />
        </g>
      );
    case 'valentines':
      // a small heart floating just above the head
      return (
        <g className="resident-accessory" transform="translate(0, -4.6) scale(0.32)">
          <g className="resident-heart">
            <path d={HEART_PATH} fill="#e85a78" stroke="#a8335a" strokeWidth="1" />
          </g>
        </g>
      );
    case 'easter':
      // bunny ears, cream outside and pink inside
      return (
        <g className="resident-accessory">
          <ellipse cx="-1.5" cy="-3.6" rx="1.1" ry="3.7" fill="#efe7d8" stroke="#b0a68e" strokeWidth="0.25" transform="rotate(-10 -1.5 -3.6)" />
          <ellipse cx="-1.5" cy="-3.3" rx="0.5" ry="2.4" fill="#f6b8ce" transform="rotate(-10 -1.5 -3.3)" />
          <ellipse cx="1.5" cy="-3.6" rx="1.1" ry="3.7" fill="#efe7d8" stroke="#b0a68e" strokeWidth="0.25" transform="rotate(10 1.5 -3.6)" />
          <ellipse cx="1.5" cy="-3.3" rx="0.5" ry="2.4" fill="#f6b8ce" transform="rotate(10 1.5 -3.3)" />
        </g>
      );
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// People (village + city): ~26 units tall, feet at (0,0), facing right.
// ---------------------------------------------------------------------------

function Shadow({ rx = 5 }) {
  return <ellipse cx="0" cy="0.4" rx={rx} ry="1.2" fill="#000" opacity="0.35" />;
}

// Each leg is its own group so the walk-in (.resident-walk-in) can swing it
// from the hip; standing still they are untouched.
function Legs({ fill }) {
  return (
    <>
      <g className="resident-leg resident-leg--a">
        <rect x="-2.6" y="-9" width="2.2" height="9" rx="0.8" fill={fill} />
        <ellipse cx="-1.4" cy="-0.3" rx="1.7" ry="0.8" fill="#15110a" />
      </g>
      <g className="resident-leg resident-leg--b">
        <rect x="0.4" y="-9" width="2.2" height="9" rx="0.8" fill={fill} />
        <ellipse cx="1.8" cy="-0.3" rx="1.7" ry="0.8" fill="#15110a" />
      </g>
    </>
  );
}

function Torso({ fill }) {
  return (
    <path
      d="M -3.6 -8.6 Q 0 -7.4 3.6 -8.6 L 3.2 -18.4 Q 0 -19.8 -3.2 -18.4 Z"
      fill={fill}
      stroke="#15110a"
      strokeWidth="0.4"
    />
  );
}

function Head({ skin, hair, showHair = true }) {
  return (
    <>
      <circle cx="0" cy="-22" r="3.4" fill={skin} stroke="#15110a" strokeWidth="0.4" />
      {showHair && (
        <path d="M -3.5 -22 Q -3.4 -25.9 0 -25.6 Q 3.4 -25.9 3.5 -22 Q 1 -24.2 -3.5 -22 Z" fill={hair} />
      )}
      <Face />
    </>
  );
}

// Eyes, nose and mouth in a slight three-quarter view toward the facing
// direction (right), on a head centered at (cx, cy) with radius ~3.4.
// `s` scales the features for smaller heads (astronaut inside the helmet,
// window figures).
function Face({ cx = 0, cy = -22, s = 1 }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${s})`}>
      <circle cx="-0.7" cy="-0.5" r="0.5" fill="#1a1712" />
      <circle cx="1.8" cy="-0.5" r="0.5" fill="#1a1712" />
      <path d="M 0.9 0 L 1.6 1.1 L 0.8 1.2" fill="none" stroke="#6e4028" strokeWidth="0.35" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -0.2 2.1 Q 0.6 2.7 1.6 2.1" fill="none" stroke="#5a2a20" strokeWidth="0.4" strokeLinecap="round" />
    </g>
  );
}

// An arm as a single rounded stroke from the shoulder to the hand, plus the
// hand itself.
function Arm({ d, end, color, skin }) {
  return (
    <>
      <path d={d} stroke={color} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx={end[0]} cy={end[1]} r="0.9" fill={skin} />
    </>
  );
}

// Role-specific props and poses. `hatOff` = a holiday accessory replaces the
// role's own everyday headwear (straw hat, helmet, cap).
function PersonFigure({ r, holiday }) {
  const o = outfitFor(r);
  const hatOff = Boolean(holiday);
  switch (r.role) {
    case 'villager':
      return (
        <>
          <Shadow />
          <Legs fill={o.legs} />
          <Torso fill={o.top} />
          {/* apron */}
          <path d="M -2.4 -8.6 L -2.2 -15 L 2.2 -15 L 2.4 -8.6 Z" fill="#c8b890" opacity="0.85" />
          <Arm d="M -3 -17.6 Q -4.6 -14 -4.2 -10.4" end={[-4.2, -10.2]} color={o.top} skin={o.skin} />
          {/* near arm raised in a small wave */}
          <g className="resident-wave">
            <Arm d="M 3 -17.4 Q 5.6 -19 6 -22.6" end={[6, -23]} color={o.top} skin={o.skin} />
          </g>
          <Head skin={o.skin} hair={o.hair} />
        </>
      );
    case 'woodcutter':
      return (
        <>
          <Shadow rx={8} />
          {/* stump with a log on it, in front of the woodcutter */}
          <rect x="7" y="-3.4" width="6.4" height="3.6" rx="0.6" fill="url(#wood)" />
          <ellipse cx="10.2" cy="-3.4" rx="3.2" ry="0.9" fill="#8a7350" />
          <rect x="8" y="-5.6" width="4.4" height="2.2" rx="1" fill="#5a4a30" />
          <Legs fill={o.legs} />
          <Torso fill={o.top} />
          <path d="M -3.2 -14 L 3.4 -14" stroke="#4a2018" strokeWidth="0.6" opacity="0.7" />
          <Arm d="M -2.6 -17.4 Q 1 -15.6 4.4 -14.2" end={[4.6, -14]} color={o.top} skin={o.skin} />
          <Arm d="M 2.6 -17.4 Q 4 -15.4 4.8 -13.4" end={[4.8, -13.2]} color={o.top} skin={o.skin} />
          {/* axe, swinging from the hands down onto the log */}
          <g className="resident-axe">
            <line x1="4.6" y1="-13.4" x2="9.4" y2="-21.4" stroke="#6b5836" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M 8.4 -22.6 L 11.8 -21.2 L 10.6 -18.6 Z" fill="#9aa0a8" stroke="#3a3a3a" strokeWidth="0.3" />
          </g>
          <Head skin={o.skin} hair={o.hair} />
        </>
      );
    case 'water-carrier':
      return (
        <g className="resident-walk">
          <Shadow rx={8} />
          <Legs fill={o.legs} />
          <Torso fill={o.top} />
          {/* shoulder yoke with two hanging buckets */}
          <line x1="-8" y1="-17.8" x2="8" y2="-17.8" stroke="#6b5836" strokeWidth="1" strokeLinecap="round" />
          <line x1="-7.2" y1="-17.6" x2="-7.2" y2="-11" stroke="#8a7350" strokeWidth="0.4" />
          <line x1="7.2" y1="-17.6" x2="7.2" y2="-11" stroke="#8a7350" strokeWidth="0.4" />
          <path d="M -9.4 -11 L -5 -11 L -5.6 -6.4 L -8.8 -6.4 Z" fill="url(#wood)" stroke="#241d13" strokeWidth="0.3" />
          <path d="M 5 -11 L 9.4 -11 L 8.8 -6.4 L 5.6 -6.4 Z" fill="url(#wood)" stroke="#241d13" strokeWidth="0.3" />
          <ellipse cx="-7.2" cy="-11" rx="2.2" ry="0.5" fill="#3a5a68" opacity="0.8" />
          <ellipse cx="7.2" cy="-11" rx="2.2" ry="0.5" fill="#3a5a68" opacity="0.8" />
          <Arm d="M -3 -17.6 Q -5 -18.2 -6.4 -17.9" end={[-6.4, -17.9]} color={o.top} skin={o.skin} />
          <Arm d="M 3 -17.6 Q 5 -18.2 6.4 -17.9" end={[6.4, -17.9]} color={o.top} skin={o.skin} />
          <Head skin={o.skin} hair={o.hair} showHair={hatOff} />
          {/* headscarf */}
          {!hatOff && (
            <path d="M -3.7 -21.6 Q -3.6 -26.2 0 -26 Q 3.6 -26.2 3.7 -21.6 L 2.6 -22.8 Q 0 -24.2 -2.6 -22.8 Z" fill="#a8453d" />
          )}
        </g>
      );
    case 'farmer':
      return (
        <>
          <Shadow />
          <Legs fill={o.legs} />
          <Torso fill={o.top} />
          {/* hoe, worked in a slow rhythm */}
          <g className="resident-hoe">
            <line x1="1.6" y1="-17" x2="9.4" y2="-1.6" stroke="#6b5836" strokeWidth="0.8" strokeLinecap="round" />
            <path d="M 8.2 -1.6 L 11.4 -1.6 L 11 0 L 8.6 0 Z" fill="#8a8a80" />
          </g>
          <Arm d="M -2.6 -17.4 Q 0 -15 3.2 -14.4" end={[3.4, -14.2]} color={o.top} skin={o.skin} />
          <Arm d="M 2.8 -17.4 Q 4.6 -13.6 5.4 -11" end={[5.6, -10.8]} color={o.top} skin={o.skin} />
          <Head skin={o.skin} hair={o.hair} showHair={hatOff} />
          {/* straw hat */}
          {!hatOff && (
            <>
              <ellipse cx="0" cy="-24.4" rx="5.6" ry="1.2" fill="#c8a85a" stroke="#8a7340" strokeWidth="0.3" />
              <path d="M -2.6 -24.4 Q -2.4 -27.6 0 -27.6 Q 2.4 -27.6 2.6 -24.4 Z" fill="#d8b868" />
            </>
          )}
        </>
      );
    case 'sack-carrier':
      return (
        <g className="resident-walk">
          <Shadow />
          <Legs fill={o.legs} />
          <Torso fill={o.top} />
          {/* grain sack slung over the back shoulder, behind the head so
              the face stays visible */}
          <ellipse cx="-4.4" cy="-20.2" rx="4.4" ry="3.1" fill="#d8c08a" stroke="#6b5836" strokeWidth="0.4" transform="rotate(-18 -4.4 -20.2)" />
          <path d="M -7.6 -22.6 L -9.2 -24" stroke="#6b5836" strokeWidth="0.7" strokeLinecap="round" />
          <Arm d="M -3 -17.6 Q -5.2 -19 -5.4 -21.6" end={[-5.4, -21.8]} color={o.top} skin={o.skin} />
          <Arm d="M 3 -17.6 Q 4.6 -14 4.2 -10.4" end={[4.2, -10.2]} color={o.top} skin={o.skin} />
          <Head skin={o.skin} hair={o.hair} />
        </g>
      );
    case 'guard':
      return (
        <>
          <Legs fill={o.legs} />
          <Torso fill={o.top} />
          <path d="M -3.2 -12.6 L 3.4 -12.6" stroke="#c8a85a" strokeWidth="0.8" />
          {/* spear held upright */}
          <line x1="5" y1="0" x2="5" y2="-33" stroke="#6b5836" strokeWidth="0.8" />
          <path d="M 3.8 -32.6 L 5 -36 L 6.2 -32.6 Z" fill="#c8ccd4" />
          <Arm d="M -3 -17.6 Q -4.6 -14 -4.2 -10.4" end={[-4.2, -10.2]} color={o.top} skin={o.skin} />
          <Arm d="M 3 -17.6 Q 4.6 -16 5 -14.6" end={[5, -14.6]} color={o.top} skin={o.skin} />
          <Head skin={o.skin} hair={o.hair} showHair={hatOff} />
          {/* kettle helmet */}
          {!hatOff && (
            <>
              <path d="M -3.6 -22.6 Q -3.4 -26.6 0 -26.6 Q 3.4 -26.6 3.6 -22.6 Z" fill="#8a8a80" stroke="#3a3a36" strokeWidth="0.3" />
              <ellipse cx="0" cy="-22.6" rx="4.8" ry="0.9" fill="#9a9a90" stroke="#3a3a36" strokeWidth="0.3" />
            </>
          )}
        </>
      );
    case 'doorman':
      return (
        <>
          <Shadow />
          <Legs fill={o.legs} />
          {/* long uniform coat with gold buttons */}
          <path d="M -3.8 -6 Q 0 -5 3.8 -6 L 3.2 -18.4 Q 0 -19.8 -3.2 -18.4 Z" fill={o.top} stroke="#15110a" strokeWidth="0.4" />
          <circle cx="0.6" cy="-15.6" r="0.45" fill="#ffd23d" />
          <circle cx="0.6" cy="-12.6" r="0.45" fill="#ffd23d" />
          <circle cx="0.6" cy="-9.6" r="0.45" fill="#ffd23d" />
          <Arm d="M -3 -17.6 Q -4.6 -14 -4.2 -10.4" end={[-4.2, -10.2]} color={o.top} skin={o.skin} />
          {/* near arm out in a welcoming gesture */}
          <Arm d="M 3 -17.4 Q 6 -15.8 7.6 -14.2" end={[7.8, -14]} color={o.top} skin={o.skin} />
          <Head skin={o.skin} hair={o.hair} showHair={hatOff} />
          {/* peaked cap with a gold band */}
          {!hatOff && (
            <>
              <path d="M -3.4 -23.4 L -3 -26.4 L 3 -26.4 L 3.4 -23.4 Z" fill="#1c1c20" />
              <rect x="-3.4" y="-24.4" width="6.8" height="1" fill="#ffd23d" />
              <path d="M 1.6 -23.4 L 5.2 -23 L 3.4 -22.6 Z" fill="#0c0c0e" />
            </>
          )}
        </>
      );
    case 'shopper':
      return (
        <g className="resident-walk">
          <Shadow />
          <Legs fill={o.legs} />
          <Torso fill={o.top} />
          <Arm d="M -3 -17.6 Q -4.6 -14 -4.2 -10.4" end={[-4.2, -10.2]} color={o.top} skin={o.skin} />
          <Arm d="M 3 -17.6 Q 4.6 -14 4.6 -11" end={[4.6, -10.8]} color={o.top} skin={o.skin} />
          {/* shopping bag with a neon tint */}
          <path d="M 3.4 -10.8 Q 4.6 -12.8 5.8 -10.8" fill="none" stroke="#e8e4d8" strokeWidth="0.4" />
          <rect x="2.8" y="-10.8" width="5.6" height="5.4" rx="0.5" fill={o.bag} opacity="0.95" />
          <rect x="2.8" y="-10.8" width="5.6" height="5.4" rx="0.5" fill="none" stroke={o.bag} strokeWidth="0.6" filter="url(#softGlow)" opacity="0.6" />
          <Head skin={o.skin} hair={o.hair} />
        </g>
      );
    case 'theater-goer':
      return (
        <>
          <Shadow />
          <Legs fill={o.legs} />
          <Torso fill={o.top} />
          {/* a ticket held up, the accent color of the theater's neon */}
          <Arm d="M -3 -17.6 Q -4.6 -14 -4.2 -10.4" end={[-4.2, -10.2]} color={o.top} skin={o.skin} />
          <Arm d="M 3 -17.4 Q 5.4 -16.6 6 -14.8" end={[6, -14.6]} color={o.top} skin={o.skin} />
          <rect x="5.4" y="-17.4" width="2.6" height="1.6" fill={o.accent} className="resident-ticket" />
          <Head skin={o.skin} hair={o.hair} />
        </>
      );
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Astronauts (space): same stance as people, in a pale suit with a visor
// helmet — the same suit/helmet palette as the space Survivor.
// ---------------------------------------------------------------------------
function AstronautFigure({ r }) {
  const technician = r.role === 'solar-technician';
  return (
    <>
      <ellipse cx="0" cy="0.4" rx="5.4" ry="1.3" fill="#000" opacity="0.4" />
      {/* life-support backpack */}
      <rect x="-6" y="-19.4" width="3.4" height="9" rx="1" fill="#9aa0aa" stroke="#5a6068" strokeWidth="0.4" />
      <rect x="-2.8" y="-9" width="2.4" height="9" rx="0.8" fill="#d4d8de" stroke="#5a6068" strokeWidth="0.3" />
      <rect x="0.4" y="-9" width="2.4" height="9" rx="0.8" fill="#c6cad2" stroke="#5a6068" strokeWidth="0.3" />
      <ellipse cx="-1.5" cy="-0.3" rx="1.9" ry="0.9" fill="#eef0f3" stroke="#aab0ba" strokeWidth="0.3" />
      <ellipse cx="1.8" cy="-0.3" rx="1.9" ry="0.9" fill="#eef0f3" stroke="#aab0ba" strokeWidth="0.3" />
      <path d="M -3.8 -8.6 Q 0 -7.4 3.8 -8.6 L 3.4 -18.4 Q 0 -19.8 -3.4 -18.4 Z" fill="#d4d8de" stroke="#5a6068" strokeWidth="0.4" />
      <circle cx="0.6" cy="-13.6" r="0.8" fill="#3de0ff" opacity="0.9" />
      <line x1="-1.6" y1="-11" x2="-1.8" y2="-16" stroke="#e8a23d" strokeWidth="0.5" opacity="0.8" />
      <Arm d="M -3.2 -17.6 Q -4.8 -14 -4.4 -10.4" end={[-4.4, -10.2]} color="#c6cad2" skin="#eef0f3" />
      {technician ? (
        // arm reaching up to the panel's lower edge with a wrench, tapping
        // away at it
        <g className="resident-wrench">
          <Arm d="M 3.2 -17.4 Q 6 -19.6 7 -23" end={[7.1, -23.3]} color="#d4d8de" skin="#eef0f3" />
          <path d="M 7.2 -23.6 L 8.6 -27 M 8.6 -27 L 9.6 -26.6 M 8.6 -27 L 8 -27.9" stroke="#8a8a80" strokeWidth="0.7" strokeLinecap="round" />
        </g>
      ) : (
        // arm up, signaling to an incoming lander
        <g className="resident-wave">
          <Arm d="M 3.2 -17.4 Q 5.8 -19 6.2 -22.6" end={[6.2, -23]} color="#d4d8de" skin="#eef0f3" />
        </g>
      )}
      {/* helmet: head behind a tinted visor, ringed by the shell */}
      <circle cx="0" cy="-22" r="4.8" fill="#1a2030" stroke="#aab0ba" strokeWidth="0.8" />
      <circle cx="0.6" cy="-22" r="2.8" fill="#8a7361" />
      <Face cx={0.4} cy={-21.8} s={0.8} />
      <ellipse cx="0.6" cy="-22" rx="3.6" ry="3.4" fill="#f0c860" opacity="0.3" />
      <path d="M -2.6 -24.4 Q -3.4 -22 -2.6 -19.6" stroke="#fff6d8" strokeWidth="0.6" fill="none" opacity="0.5" strokeLinecap="round" />
    </>
  );
}

// ---------------------------------------------------------------------------
// Robots and the drone (space). Robots wear the holiday headwear
// (ROBOT_HEAD_TOP); the drone carries a holiday item (DroneCargo).
// ---------------------------------------------------------------------------
function RobotFigure({ r }) {
  if (r.role === 'garden-robot') {
    return (
      <>
        <ellipse cx="0" cy="0.4" rx="6" ry="1.3" fill="#000" opacity="0.4" />
        {/* treads */}
        <rect x="-5.4" y="-3" width="10.8" height="3" rx="1.5" fill="#363c48" />
        <circle cx="-3.6" cy="-1.5" r="0.9" fill="#7a8494" />
        <circle cx="0" cy="-1.5" r="0.9" fill="#7a8494" />
        <circle cx="3.6" cy="-1.5" r="0.9" fill="#7a8494" />
        {/* body + dome head */}
        <rect x="-4" y="-10.4" width="8" height="7.6" rx="1.6" fill="url(#spaceMetal)" stroke="#12151c" strokeWidth="0.4" />
        <path d="M -3.2 -10.4 A 3.2 3.2 0 0 1 3.2 -10.4 Z" fill="#a0eaff" opacity="0.85" stroke="#12151c" strokeWidth="0.3" />
        {/* face on the body panel: two eyes, a sensor-dot nose, a smile */}
        <circle cx="-1.3" cy="-8" r="0.6" fill="#3de0ff" />
        <circle cx="1.3" cy="-8" r="0.6" fill="#3de0ff" />
        <circle cx="0" cy="-6.9" r="0.35" fill="#ffd97a" />
        <path d="M -1.2 -5.8 Q 0 -5 1.2 -5.8" fill="none" stroke="#3de0ff" strokeWidth="0.4" strokeLinecap="round" />
        {/* watering arm with a nozzle and a falling drop */}
        <path d="M 3.6 -7.6 L 7.4 -9 L 9 -7.4" fill="none" stroke="#4a5058" strokeWidth="0.9" strokeLinecap="round" />
        <circle cx="9.2" cy="-6.2" r="0.6" fill="#8fe0ff" className="resident-drop" />
        <circle cx="-2.4" cy="-5" r="0.5" fill="#3ddc6a" className="resident-blink" />
      </>
    );
  }
  // repair-robot: up on the reactor roof, welding the housing's edge
  return (
    <>
      <rect x="-3.6" y="-2.4" width="7.2" height="2.4" rx="1" fill="#363c48" />
      <rect x="-3.4" y="-10.8" width="6.8" height="8.4" rx="1.2" fill="url(#spaceMetalDark)" stroke="#12151c" strokeWidth="0.4" />
      <rect x="-2.6" y="-14.6" width="5.2" height="3.8" rx="1" fill="url(#spaceMetal)" stroke="#12151c" strokeWidth="0.4" />
      {/* face: two eyes, a sensor-dot nose, a mouth grille */}
      <circle cx="-1" cy="-13.4" r="0.5" fill="#ff9a4a" />
      <circle cx="1" cy="-13.4" r="0.5" fill="#ff9a4a" />
      <circle cx="0" cy="-12.5" r="0.3" fill="#ffd97a" />
      <path d="M -1 -11.6 L 1 -11.6" stroke="#ff9a4a" strokeWidth="0.4" strokeLinecap="round" />
      <line x1="0" y1="-14.6" x2="0" y2="-16.8" stroke="#4a5058" strokeWidth="0.5" />
      <circle cx="0" cy="-17" r="0.6" fill="#ff5a5a" className="resident-blink" />
      {/* welding arm reaching down over the roof edge */}
      <path d="M 3.2 -8 L 6.6 -5.6 L 7.6 -1.2" fill="none" stroke="#4a5058" strokeWidth="1" strokeLinecap="round" />
      <circle cx="7.8" cy="-0.4" r="1.4" fill="#fff3c4" filter="url(#softGlow)" className="resident-spark" />
      <circle cx="7.8" cy="-0.4" r="0.6" fill="#ffffff" className="resident-spark" />
    </>
  );
}

// What the drone carries on a short cord under its body during a holiday —
// a delivery drone's take on the decorations. Hangs from (0, 1); the item
// sits around y 6, inside the drone's own animated group so it moves along.
function DroneCargo({ holiday }) {
  let item;
  switch (holiday) {
    case 'halloween':
      // glowing pumpkin
      item = (
        <>
          <ellipse cx="0" cy="6.4" rx="2.4" ry="1.9" fill="#e2822a" stroke="#8a4410" strokeWidth="0.3" />
          <path d="M 0 4.6 L 0.4 3.8" stroke="#3a5a20" strokeWidth="0.5" strokeLinecap="round" />
          <path d="M -1.2 6 L -0.6 5.6 L -0.4 6.2 Z M 1.2 6 L 0.6 5.6 L 0.4 6.2 Z M -1 7.1 Q 0 7.8 1 7.1" fill="#ffd23d" stroke="#ffd23d" strokeWidth="0.2" className="resident-sparkle" />
        </>
      );
      break;
    case 'christmas':
      // wrapped present with a ribbon
      item = (
        <>
          <rect x="-2.2" y="4.4" width="4.4" height="3.8" rx="0.3" fill="#d9342a" stroke="#6e231f" strokeWidth="0.3" />
          <rect x="-0.4" y="4.4" width="0.8" height="3.8" fill="#f0c14a" />
          <rect x="-2.2" y="5.9" width="4.4" height="0.8" fill="#f0c14a" />
          <path d="M 0 4.4 Q -1.4 3.2 -1.2 4.4 M 0 4.4 Q 1.4 3.2 1.2 4.4" fill="none" stroke="#f0c14a" strokeWidth="0.5" />
        </>
      );
      break;
    case 'newyear':
      // gold star, twinkling
      item = (
        <path
          d="M 0 3.8 L 0.8 5.6 L 2.6 5.8 L 1.2 7 L 1.6 8.8 L 0 7.9 L -1.6 8.8 L -1.2 7 L -2.6 5.8 L -0.8 5.6 Z"
          fill="#f0c14a" stroke="#a8842a" strokeWidth="0.25" className="resident-sparkle"
        />
      );
      break;
    case 'valentines':
      item = (
        <g transform="translate(0, 6.6) scale(0.3)">
          <g className="resident-heart">
            <path d={HEART_PATH} fill="#e85a78" stroke="#a8335a" strokeWidth="1" />
          </g>
        </g>
      );
      break;
    case 'easter':
      // painted egg
      item = (
        <>
          <ellipse cx="0" cy="6.4" rx="1.8" ry="2.4" fill="#a0eaff" stroke="#4a8aa8" strokeWidth="0.25" />
          <path d="M -1.7 6 Q 0 5.2 1.7 6" fill="none" stroke="#f6b8ce" strokeWidth="0.6" />
          <path d="M -1.6 7.3 Q 0 8 1.6 7.3" fill="none" stroke="#f0c14a" strokeWidth="0.6" />
        </>
      );
      break;
    default:
      return null;
  }
  return (
    <g className="resident-accessory">
      <line x1="0" y1="1" x2="0" y2="4.2" stroke="#aab0ba" strokeWidth="0.3" />
      {item}
    </g>
  );
}

function DroneFigure({ holiday }) {
  return (
    <g className="resident-drone">
      {/* faint scanner beam down toward the dish */}
      <path d="M -1.4 1 L -5 9 L 5 9 L 1.4 1 Z" fill="#3de0ff" opacity="0.12" />
      <line x1="-6.4" y1="-1.6" x2="6.4" y2="-1.6" stroke="#4a5058" strokeWidth="0.8" />
      <ellipse cx="-6.4" cy="-2.4" rx="2.6" ry="0.5" fill="#aab0ba" opacity="0.8" className="resident-rotor" />
      <ellipse cx="6.4" cy="-2.4" rx="2.6" ry="0.5" fill="#aab0ba" opacity="0.8" className="resident-rotor" />
      <ellipse cx="0" cy="-0.6" rx="3.2" ry="1.8" fill="url(#spaceMetalDark)" stroke="#12151c" strokeWidth="0.4" />
      <circle cx="1.2" cy="-0.4" r="0.7" fill="#3de0ff" />
      <circle cx="-1.6" cy="-1.6" r="0.45" fill="#ff5a5a" className="resident-blink" />
      {holiday && <DroneCargo holiday={holiday} />}
    </g>
  );
}

// ---------------------------------------------------------------------------
// City vehicles: a small car / taxi driving left to right along the street.
// Wheels touch y=0; headlights light up from dusk on.
// ---------------------------------------------------------------------------
function VehicleFigure({ r, tod }) {
  const taxi = r.role === 'taxi';
  const paint = taxi ? '#e8b23d' : '#3a3e5c';
  const lightsOn = tod === 'dusk' || tod === 'night';
  return (
    <>
      <ellipse cx="0" cy="0.2" rx="15" ry="1.4" fill="#000" opacity="0.4" />
      <rect x="-15" y="-7.4" width="30" height="5.4" rx="1.6" fill={paint} stroke="#100f18" strokeWidth="0.5" />
      <path d="M -8 -7.4 L -5.4 -12 L 6 -12 L 8.6 -7.4 Z" fill={paint} stroke="#100f18" strokeWidth="0.5" />
      <path d="M -6.4 -7.8 L -4.6 -11.2 L 0 -11.2 L 0 -7.8 Z M 1 -7.8 L 1 -11.2 L 5.4 -11.2 L 7 -7.8 Z" fill="#3de0ff" opacity="0.35" />
      {taxi && (
        <>
          <rect x="-3" y="-13.2" width="6" height="1.6" rx="0.4" fill="#fff3b0" className={lightsOn ? 'resident-taxi-sign' : undefined} />
          <path d="M -15 -4.6 L 15 -4.6" stroke="#15110a" strokeWidth="0.8" strokeDasharray="1.2 1.2" opacity="0.6" />
        </>
      )}
      <circle cx="-9" cy="-2" r="2.4" fill="#0c0c0e" />
      <circle cx="9" cy="-2" r="2.4" fill="#0c0c0e" />
      <circle cx="-9" cy="-2" r="0.9" fill="#4a4658" />
      <circle cx="9" cy="-2" r="0.9" fill="#4a4658" />
      <circle cx="14.4" cy="-5.6" r="1.1" fill="#ffe8a3" opacity="0.95" />
      <circle cx="-14.4" cy="-5.6" r="1" fill="#ff3d9a" opacity="0.8" />
      {lightsOn && (
        <>
          <path d="M 15 -5.6 L 30 -9 L 30 -1.6 Z" fill="#ffe8a3" opacity="0.18" />
          <circle cx="14.4" cy="-5.6" r="3.4" fill="url(#neonGoldGlow)" />
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Window figures. Silhouettes: a dark head-and-shoulders shadow, bottom at
// (0,0), ~9 tall at scale 1. Window people (diner, casino): the same shape in
// color, with a prop.
// ---------------------------------------------------------------------------
function Silhouette({ r }) {
  return (
    <g opacity="0.78">
      <path d="M -4 0 Q -4 -4.2 0 -4.4 Q 4 -4.2 4 0 Z" fill="#1c1410" />
      <circle cx="0" cy="-6.6" r="2.3" fill="#1c1410" />
      {r.role === 'scientist' && (
        // a little glowing tablet held up
        <rect x="2.2" y="-5.6" width="2.4" height="1.8" fill="#eafcff" opacity="0.9" />
      )}
    </g>
  );
}

function WindowPerson({ r }) {
  const p = Array.isArray(WINDOW_PEOPLE[r.role]) ? WINDOW_PEOPLE[r.role][r.variant ?? 0] : WINDOW_PEOPLE[r.role];
  return (
    <>
      <path d="M -4 0 Q -4 -4.2 0 -4.4 Q 4 -4.2 4 0 Z" fill={p.top} />
      <circle cx="0" cy="-6.6" r="2.3" fill={p.skin} />
      <path d="M -2.4 -6.8 Q -2.3 -9.2 0 -9 Q 2.3 -9.2 2.4 -6.8 Q 0.8 -8 -2.4 -6.8 Z" fill={p.hair} />
      <Face cx={-0.3} cy={-6.6} s={0.65} />
      {r.role === 'diner-customer' ? (
        // coffee cup raised to the mouth
        <>
          <path d="M 2.6 -2.6 Q 4 -3.6 3.6 -5" stroke={p.top} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <rect x="2.6" y="-6.6" width="1.8" height="1.8" rx="0.3" fill="#e8e4d8" />
        </>
      ) : (
        // gambler: hand up with a glowing chip
        <>
          <path d="M 2.6 -2.6 Q 4.4 -3.8 4.4 -5.4" stroke={p.top} strokeWidth="1.2" fill="none" strokeLinecap="round" />
          <circle cx="4.4" cy="-6.2" r="0.9" fill="#ffd23d" className="resident-sparkle" />
        </>
      )}
    </>
  );
}

function ResidentFigure({ r, kind, tod, holiday }) {
  switch (kind) {
    case 'person': return <PersonFigure r={r} holiday={holiday} />;
    case 'astronaut': return <AstronautFigure r={r} />;
    case 'robot': return <RobotFigure r={r} />;
    case 'drone': return <DroneFigure holiday={holiday} />;
    case 'vehicle': return <VehicleFigure r={r} tod={tod} />;
    case 'window-person': return <WindowPerson r={r} />;
    case 'silhouette': return <Silhouette r={r} />;
    default: return null;
  }
}

// How long newcomers keep their arrival animation (the longest one, the
// walk-in: delay + walk, see Residents.css). App clears justBuilt as soon as
// the building's own pop is over (~0.9 s), so the arrival is remembered here
// for its full length instead of being cut off mid-way.
const ARRIVE_MS = 3200;

// How a newcomer arrives: people, astronauts and robots with a clear path
// (`walkIn`) walk in from behind, in the direction they face; the others
// fade in with one short step; the drone flies in; a figure in a window just
// fades in, as if the light came on.
function arriveClass(r, kind) {
  if (kind === 'window-person' || kind === 'silhouette') return 'resident-fade-in';
  if (kind === 'drone') return 'resident-fly-in';
  return r.walkIn ? 'resident-walk-in' : 'resident-walk-in resident-walk-in--step';
}

function Residents({ layer = 'front', world, has, tod, weather, condition, holiday, justBuilt }) {
  const env = { world, tod, weather, condition };

  // The building whose newcomers are arriving right now: picked up when
  // justBuilt changes (during render, React's "adjust state on prop change"
  // pattern) and kept for ARRIVE_MS.
  const [seenBuilt, setSeenBuilt] = useState(justBuilt);
  const [arriving, setArriving] = useState(justBuilt ?? null);
  if (justBuilt !== seenBuilt) {
    setSeenBuilt(justBuilt);
    if (justBuilt) setArriving(justBuilt);
  }
  useEffect(() => {
    if (!arriving) return undefined;
    const t = setTimeout(() => setArriving(null), ARRIVE_MS);
    return () => clearTimeout(t);
  }, [arriving]);

  // Each resident is either out (own figure at its own spot), inside behind
  // a lit window (its `indoor` silhouette), or not shown at all. Vehicles
  // and `layer: 'street'` figures belong to the street layer, everything
  // else to the front layer.
  const shown = [];
  for (const r of RESIDENTS) {
    if (r.world !== world || !has(r.building)) continue;
    if (r.arrivesWith && !has(r.arrivesWith)) continue;
    const inStreet = r.kind === 'vehicle' || r.layer === 'street';
    if (inStreet !== (layer === 'street')) continue;
    if (isOut(r, env)) shown.push({ r, kind: r.kind, place: r });
    else if (r.indoor) shown.push({ r, kind: 'silhouette', place: r.indoor });
  }
  if (shown.length === 0) return null;

  const renderOne = ({ r, kind, place }) => {
    const anchor = kind === 'robot' ? ROBOT_HEAD_TOP[r.role] : HEAD_TOP[kind];
    // arrives with its own building, or with the one it arrives with
    const arrive = arriving && (arriving === r.building || (r.arrivesWith && arriving === r.arrivesWith));
    return (
      <g
        key={`${r.id}-${kind}`}
        transform={`translate(${place.x}, ${place.y}) scale(${place.scale})`}
        className={`resident resident--${r.role}`}
        data-resident={r.id}
      >
        {/* the arrival sits inside the flip, so "from behind" is always
            against the way the figure faces */}
        <g transform={r.flip ? 'scale(-1, 1)' : undefined}>
          {/* two nested groups: the outer one moves (walks / flies / fades)
              the figure in, the inner one bobs its steps — separate
              elements, as one element can only run one transform animation */}
          <g
            className={arrive ? arriveClass(r, kind) : undefined}
            style={arrive && r.walkIn ? { '--walk-in': `${-r.walkIn}px` } : undefined}
          >
            <g className={arrive ? 'resident-arrive-step' : undefined}>
              <ResidentFigure r={r} kind={kind} tod={tod} holiday={holiday} />
              {anchor && holiday && (
                <g transform={`translate(0, ${anchor.y}) scale(${anchor.s})`}>
                  <HolidayAccessory holiday={holiday} sink={anchor.sink} />
                </g>
              )}
            </g>
          </g>
        </g>
      </g>
    );
  };

  if (layer === 'street') {
    const vehicles = shown.filter(({ r }) => r.kind === 'vehicle');
    const standing = shown.filter(({ r }) => r.kind !== 'vehicle').sort((a, b) => a.place.y - b.place.y);
    return (
      <g className="residents residents--street">
        {standing.map(renderOne)}
        {vehicles.map(({ r, place }) => (
          // The scale sits INSIDE the animated group, so the drive-by
          // distance (.resident-drive, 520px) is in viewBox units whatever
          // the vehicle's size.
          <g
            key={r.id}
            transform={`translate(${place.x}, ${place.y})`}
            className={`resident resident--${r.role}`}
            data-resident={r.id}
          >
            <g
              className="resident-drive"
              style={{ animationDuration: `${r.drive.duration}s`, animationDelay: `${r.drive.delay}s` }}
            >
              <g transform={`scale(${place.scale})`}>
                <VehicleFigure r={r} tod={tod} />
              </g>
            </g>
          </g>
        ))}
      </g>
    );
  }

  // Back to front, so a nearer figure overlaps a farther one.
  const figures = [...shown].sort((a, b) => a.place.y - b.place.y);
  return <g className="residents residents--front">{figures.map(renderOne)}</g>;
}

export default Residents;

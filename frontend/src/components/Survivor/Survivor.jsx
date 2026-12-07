import './Survivor.css';

// The in-world companion figure. `world` picks which pose/outfit renders:
// 'medieval' (default) is the original hooded survivor, seated by the fire,
// unchanged. 'city' is a standing figure in front of the diner, wearing the
// same city outfit SurvivorFace already knows (black coat, blue jeans,
// black shoes, sunglasses — no purple), holding a small coffee cup. 'space'
// reuses the city pose's exact stance/leg/torso geometry (same ground spot,
// only the art changes) in a spacesuit, with the near arm raised in a wave
// instead of holding a cup, and a full-face visor helmet instead of
// sunglasses. All three share the same outer anchor (243,221) so the
// figure's ground position stays identical between worlds; the village and
// city poses are scaled to 0.6 (in proportion with the residents around
// them), and so is the space pose.
// `holiday` layers a seasonal costume on top of the current world's pose;
// currently only 'medieval' + 'christmas', 'medieval' + 'newyear',
// 'medieval' + 'valentines', 'medieval' + 'easter', 'city' + 'halloween',
// 'city' + 'christmas', 'city' + 'newyear', 'city' + 'valentines',
// 'city' + 'easter', 'space' + 'halloween', 'space' + 'christmas',
// 'space' + 'newyear', 'space' + 'valentines', and 'space' + 'easter' are
// implemented, every other combination renders exactly as before.
function Survivor({ world = 'medieval', holiday = null }) {
  if (world === 'space') {
    // Halloween: the spacesuit/helmet/visor stay exactly as-is — only a
    // skull mask is added inside the helmet, under the face.
    const isHalloween = holiday === 'halloween';
    // Christmas: the opposite approach — the suit fabric recolors (same
    // red-tier palette the village/city use) and a Santa hat sits on top of
    // the helmet dome, but the helmet shell, visor, and face stay
    // untouched, since Christmas doesn't touch those.
    const isChristmas = holiday === 'christmas';
    // New Year: like the other worlds, just a gold party hat added on top
    // of the helmet — no suit recolor, helmet/visor/face stay untouched.
    const isNewyear = holiday === 'newyear';
    // Valentine's: suit fabric recolors pink (same tiers the city uses) and
    // heart-shaped lenses are added inside the helmet, under the visor —
    // helmet shell, visor, and chest light stay untouched.
    const isValentines = holiday === 'valentines';
    // Easter: suit fabric recolors yellow (same tiers the village/city use)
    // and bunny ears sit on top of the helmet dome — helmet shell, visor,
    // and face stay untouched.
    const isEaster = holiday === 'easter';
    // Suit fills: pale spacesuit fabric swapped for a holiday color when
    // active. Helmet shell, visor, chest light, and collar indicator
    // lights are NOT suit fabric, so they're untouched regardless.
    const suitFill = isChristmas ? '#8a2f2a' : isValentines ? '#d9425e' : isEaster ? '#c99328' : '#d4d8de'; // torso, light leg, near-arm upper
    const suitDark = isChristmas ? '#6e231f' : isValentines ? '#8a2f45' : isEaster ? '#8a661a' : '#c6cad2'; // dark leg, far arm, collar ring
    const suitLight = isChristmas ? '#a8453d' : isValentines ? '#ec7a95' : isEaster ? '#f7dd6e' : '#eef0f3'; // boots, gloves, suit highlight
    return (
      <g className="survivor">
        {/* Scaled to 0.6 like the village/city poses, in proportion with
            the space residents around it. */}
        <g transform="translate(243,221) scale(0.6) translate(-243,-221)">
          {/* Ground shadow */}
          <ellipse cx="246" cy="221" rx="14" ry="3.4" fill="#000" opacity="0.5" />

          <g className="survivor-body--space">
            {/* Boots — white (or Christmas red), not the other worlds' dark shoes */}
            <ellipse cx="239" cy="221" rx="4.2" ry="2.1" fill={suitLight} stroke="#aab0ba" strokeWidth="0.6" />
            <ellipse cx="253" cy="221" rx="4.2" ry="2.1" fill={suitLight} stroke="#aab0ba" strokeWidth="0.6" />

            {/* Legs (pale suit fabric, or Christmas red), same stance as the city pose */}
            <path d="M 236 200 L 235 220 L 242 220 L 243 200 Z" fill={suitFill} stroke="#5a6068" strokeWidth="0.7" />
            <path d="M 244 200 L 247 220 L 254 220 L 250 200 Z" fill={suitDark} stroke="#5a6068" strokeWidth="0.7" />
            {/* Orange ID stripes, a classic suit accent */}
            <line x1="239" y1="203" x2="238" y2="218" stroke="#e8a23d" strokeWidth="1" opacity="0.8" />
            <line x1="248" y1="203" x2="250" y2="218" stroke="#e8a23d" strokeWidth="1" opacity="0.7" />

            {/* Far arm hanging at the side, with a clearly defined glove
                (lighter than the sleeve, with its own outline) so it reads
                as a hand rather than fading into the torso */}
            <path d="M 234 188 L 230 199 L 233 202 L 237 190 Z" fill={suitDark} stroke="#5a6068" strokeWidth="0.6" />
            <circle cx="231" cy="202" r="2.5" fill={suitLight} stroke="#5a6068" strokeWidth="0.6" />

            {/* Torso (suit, or Christmas red) */}
            <path d="M 233 187 Q 232 178 245 176 Q 258 178 257 187 L 259 202 Q 246 207 233 202 Z" fill={suitFill} stroke="#5a6068" strokeWidth="0.8" />
            {/* Chest seam */}
            <path d="M 241 179 L 245 189 L 249 179" fill="none" stroke="#5a6068" strokeWidth="1.1" opacity="0.6" />
            {/* Suit highlight */}
            <path d="M 236 186 Q 235 194 237 201" stroke={suitLight} strokeWidth="1.1" fill="none" opacity="0.6" />
            {/* Life-support chest light, softly glowing — unaffected by
                Christmas, it's equipment, not suit fabric */}
            <circle cx="246" cy="193" r="1.6" fill="#3de0ff" opacity="0.9" filter="url(#glow)" />

            {/* Near arm, raised in a wave toward the viewer instead of
                holding anything. Built as two clean tapered segments that
                share their elbow edge (same construction as the other
                poses' limbs) so the bend reads naturally: upper arm rises
                from the shoulder, forearm continues up and back in past the
                shoulder line to bring the hand up beside the helmet. */}
            <g className="survivor-wave">
              <path d="M 257.9 188.7 L 261.9 178.3 L 258.1 177 L 254.1 187.3 Z" fill={suitFill} stroke="#5a6068" strokeWidth="0.6" />
              <path d="M 261.8 177.7 L 259.8 165.9 L 256.2 166.5 L 258.2 178.3 Z" fill={suitLight} stroke="#5a6068" strokeWidth="0.6" />
              {/* Glove */}
              <circle cx="258" cy="166" r="2.4" fill={suitLight} stroke="#5a6068" strokeWidth="0.6" />
            </g>

            {/* Head, visible through the visor: the AI companion's own face
                and full grey beard (SurvivorFace's shapes, no hood — the
                helmet stands in for it), scaled to fit inside the visor with
                the whole beard above the neck collar, eyes where the old
                ones were, so the visor, mask, lenses and hats
                below still fit. Eyes stay visible — the other poses hide
                them behind a hood/sunglasses, but the visor is meant to
                show them; bold and outlined so they read at this size. */}
            <g transform="translate(246,168.8) scale(0.15) translate(-100,-125)">
              <path
                d="M66 112 Q64 80 100 74 Q136 80 134 112 Q134 138 121 160
                   Q111 176 100 178 Q89 176 79 160 Q66 138 66 112 Z"
                fill="#8a7361"
                stroke="#0c0c0e"
                strokeWidth="4"
              />
              <path d="M74 111 Q86 105 96 110 M104 110 Q114 105 126 111" stroke="#3a2f24" strokeWidth="6" fill="none" strokeLinecap="round" />
              <ellipse cx="84" cy="123" rx="9" ry="6.5" fill="#d8d2c2" />
              <ellipse cx="116" cy="123" rx="9" ry="6.5" fill="#d8d2c2" />
              <circle cx="85" cy="123" r="5.5" fill="#221a12" />
              <circle cx="115" cy="123" r="5.5" fill="#221a12" />
              <path d="M100 123 Q97 139 92 147 Q100 152 108 147 Q103 139 100 123 Z" fill="#6e5a4a" />
              {/* grey beard, outlined so it stays readable through the tint */}
              <path
                d="M76 140 Q74 162 84 178 Q92 190 100 192 Q108 190 116 178
                   Q126 162 124 140 Q118 154 110 156 Q104 152 100 152
                   Q96 152 90 156 Q82 154 76 140 Z"
                fill="#9a9a90"
                stroke="#3a352c"
                strokeWidth="3"
              />
              <path d="M92 164 Q93 178 96 188 M100 164 Q100 178 100 190 M108 164 Q107 178 104 188" stroke="#c4c6b8" strokeWidth="2" fill="none" opacity="0.6" />
            </g>

            {/* Helmet shell behind the head, a rounded dome reaching past
                the head's silhouette so it reads as a full helmet */}
            <circle cx="246" cy="169" r="9.6" fill="none" stroke="#aab0ba" strokeWidth="1.6" opacity="0.9" />
            {/* Neck collar ring where the helmet meets the suit (suit fabric, recolors with the rest) */}
            <path d="M 239 176 Q 246 181 253 176 L 253 179 Q 246 184 239 179 Z" fill={suitDark} stroke="#5a6068" strokeWidth="0.6" />
            {/* Small collar indicator lights — unaffected, they're equipment, not suit fabric */}
            <circle cx="242" cy="178.5" r="0.9" fill="#ffd97a" opacity="0.9" />
            <circle cx="250" cy="178.5" r="0.9" fill="#3de0ff" opacity="0.9" />

            {isHalloween && (
              // Bone-white skull mask, same shape/coordinates as the city
              // world's own mask — the head sits at the same (246,170) spot
              // in both worlds, so it lines up directly without rework.
              // MUST stay before the visor below: the visor is drawn last
              // and is translucent, so the mask shows through it instead of
              // being hidden under it.
              <g className="survivor-skull-mask">
                <path
                  d="M 246 162.5 Q 239 163 239 170 Q 239 177 246 179 Q 253 177 253 170 Q 253 163 246 162.5 Z"
                  fill="#e8e4d8"
                  stroke="#b0a996"
                  strokeWidth="0.5"
                />
                {/* Dark eye sockets, same position as the space world's own eye dots */}
                <ellipse cx="243" cy="170" rx="2.4" ry="2.7" fill="#1a1712" />
                <ellipse cx="249" cy="170" rx="2.4" ry="2.7" fill="#1a1712" />
                {/* Triangular nasal cavity */}
                <path d="M 246 171.5 L 244.7 174.3 L 247.3 174.3 Z" fill="#1a1712" />
                {/* Faint mouth hint — a closed line with a couple of tooth
                    gaps, not full teeth, since they wouldn't read at this size */}
                <line x1="243.5" y1="176.8" x2="248.5" y2="176.8" stroke="#1a1712" strokeWidth="0.6" />
                <line x1="245.3" y1="176.3" x2="245.3" y2="177.3" stroke="#1a1712" strokeWidth="0.4" />
                <line x1="246.7" y1="176.3" x2="246.7" y2="177.3" stroke="#1a1712" strokeWidth="0.4" />
              </g>
            )}

            {isValentines && (
              // Heart-shaped glasses, same shape/coordinates as the city
              // world's own lenses — the head sits at the same (246,170)
              // spot in both worlds, so it lines up directly without
              // rework. MUST stay before the visor below, same reason as
              // the Halloween mask above: the visor is translucent and
              // drawn last, so the lenses show through it instead of being
              // hidden under it.
              <g className="survivor-heart-glasses">
                {/* Temple arms, reaching back from each lens */}
                <path
                  d="M 240.5 170.1 L 238 169 M 251.5 170.1 L 254 169"
                  stroke="#a8335a"
                  strokeWidth="0.65"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Bridge across the nose, linking the two lenses */}
                <path d="M 245.5 168.7 Q 246 168 246.5 168.7" stroke="#a8335a" strokeWidth="0.6" fill="none" strokeLinecap="round" />
                {/* Left heart lens */}
                <path
                  d="M 243 172.6 C 240.5 170.1 240.5 167.4 243 168.9 C 245.5 167.4 245.5 170.1 243 172.6 Z"
                  fill="#f08aa0"
                  fillOpacity="0.9"
                  stroke="#a8335a"
                  strokeWidth="0.55"
                />
                {/* Right heart lens */}
                <path
                  d="M 249 172.6 C 246.5 170.1 246.5 167.4 249 168.9 C 251.5 167.4 251.5 170.1 249 172.6 Z"
                  fill="#f08aa0"
                  fillOpacity="0.9"
                  stroke="#a8335a"
                  strokeWidth="0.55"
                />
                {/* Small glossy highlight on each lens */}
                <circle cx="241.9" cy="169.3" r="0.35" fill="#fce4e9" opacity="0.85" />
                <circle cx="250.1" cy="169.3" r="0.35" fill="#fce4e9" opacity="0.85" />
              </g>
            )}

            {/* Visor: translucent amber, covering the whole face — kept
                light enough that the eyes/beard stay clearly visible
                underneath, just tinted, rather than being washed out —
                drawn last, over the head, per a real open-space helmet. */}
            <ellipse cx="246" cy="170.5" rx="7.6" ry="8" fill="#f0c860" opacity="0.18" />
            <ellipse cx="246" cy="170.5" rx="7.6" ry="8" fill="none" stroke="#f6d888" strokeWidth="0.8" opacity="0.6" />
            {/* Glossy highlight streak on the visor */}
            <path d="M 240.5 165.5 Q 239 170 240.5 175" stroke="#fff6d8" strokeWidth="1.1" fill="none" opacity="0.45" strokeLinecap="round" />

            {isChristmas && (
              // Santa hat, same shape/color technique as the city world's
              // own front-facing Christmas hat, scaled up (~1.33x, the ratio
              // between the helmet shell's r=9.6 and the city head's r=7.2)
              // and recentered on the helmet dome (cx246 cy169) instead of
              // the bare head. MUST stay after the visor above: the hat
              // sits ON TOP of the helmet, not under the glass.
              <g className="survivor-santa-hat-space">
                <path
                  d="M 239.3 162.3 Q 243.3 145 251.3 142.3 Q 259.3 141 255.3 150.3 Q 251.3 157 252.7 162.3 Z"
                  fill="#b5342c"
                  stroke="#4a1512"
                  strokeWidth="0.65"
                />
                {/* White pompom at the flopped-over tip */}
                <circle cx="255.3" cy="151" r="2.4" fill="#f4f4f0" stroke="#cfcfc2" strokeWidth="0.4" />
                {/* White fur trim band at the base, sitting on the helmet's own top curve */}
                <path d="M 238 162.3 Q 246 156.3 254 162.3" fill="none" stroke="#f4f4f0" strokeWidth="2.7" strokeLinecap="round" />
              </g>
            )}

            {isNewyear && (
              // Same gold party hat as the other worlds, same scaling
              // technique as the Santa hat above (~1.33x the city hat,
              // recentered on the helmet dome at cx246 cy169). Straight up,
              // no rotate — matches the city version, not the village's
              // leaned-back one. MUST stay after the visor above, same
              // reason as the Santa hat: it sits on top of the helmet.
              <g className="survivor-newyear-hat-space">
                {/* Gold cone, sized to sit on the helmet dome (r=9.6) */}
                <path
                  d="M 239.33 162.33 L 243.33 150.33 L 252.67 162.33 Z"
                  fill="#f0c14a"
                  stroke="#a8842a"
                  strokeWidth="0.6"
                />
                {/* Diagonal shine/shadow stripes */}
                <path d="M 241.2 159.4 L 243.07 153.4" stroke="#f7d97a" strokeWidth="0.93" opacity="0.5" strokeLinecap="round" />
                <path d="M 250.8 159.4 L 244.8 153.4" stroke="#c89a2e" strokeWidth="0.93" opacity="0.5" strokeLinecap="round" />
                {/* Small star at the tip, in place of a pompom */}
                <path
                  d="M 243.6 146.9 L 244.1 148.1 L 245.2 148.6 L 244.1 149.1 L 243.6 150.5 L 243.1 149.1 L 242 148.6 L 243.1 148.1 Z"
                  fill="#f7d97a"
                  stroke="#c89a2e"
                  strokeWidth="0.4"
                />
                {/* Faint gold sparkles twinkling around the hat */}
                <g className="survivor-sparkle">
                  <circle cx="234" cy="154.6" r="0.8" fill="#f7d97a" />
                  <circle cx="254.4" cy="157" r="0.8" fill="#f7d97a" />
                  <circle cx="243.6" cy="143.8" r="0.73" fill="#f7d97a" />
                </g>
              </g>
            )}

            {isEaster && (
              // Same bunny-ear shape/palette as the city world (cream
              // outer, pink inner), scaled up (~1.33x the city pair, same
              // ratio as the Santa/New Year hats above) and recentered on
              // the helmet dome (cx246 cy169). Straight up, no rotate —
              // matches the city version. MUST stay after the visor above,
              // same reason as the other space headwear: it sits on top of
              // the helmet, not inside it.
              <g className="survivor-bunny-ears-space">
                {/* Left ear */}
                <path d="M 241.6 161.8 Q 240.76 152.2 243.4 145 Q 246.04 152.2 245.2 161.8 Z" fill="#efe7d8" stroke="#b0a68e" strokeWidth="0.5" />
                <path d="M 242.32 160.6 Q 241.72 152.2 243.4 146.8 Q 245.08 152.2 244.48 160.6 Z" fill="#f6b8ce" />
                {/* Right ear */}
                <path d="M 246.8 161.8 Q 245.96 152.2 248.6 145 Q 251.24 152.2 250.4 161.8 Z" fill="#efe7d8" stroke="#b0a68e" strokeWidth="0.5" />
                <path d="M 247.52 160.6 Q 246.92 152.2 248.6 146.8 Q 250.28 152.2 249.68 160.6 Z" fill="#f6b8ce" />
              </g>
            )}
          </g>
        </g>
      </g>
    );
  }

  if (world === 'city') {
    // Halloween: the black city outfit stays exactly as-is — only the
    // sunglasses are swapped for a skull mask over the face.
    const isHalloween = holiday === 'halloween';
    // Christmas: the opposite approach — the outfit recolors (same
    // red-tier palette the village uses) and a Santa hat is added, but the
    // face (sunglasses + beard) stays untouched, since Christmas doesn't
    // touch the face.
    const isChristmas = holiday === 'christmas';
    // New Year: like the village, just a gold party hat added on top — no
    // outfit recolor, face stays untouched.
    const isNewyear = holiday === 'newyear';
    // Valentine's: outfit recolors pink (same tiers the village uses) and
    // the sunglasses are swapped for heart-shaped lenses. Beard untouched.
    const isValentines = holiday === 'valentines';
    // Easter: outfit recolors yellow (same tiers the village uses) and
    // bunny ears are added on top of the head — sunglasses and beard stay
    // untouched, since Easter doesn't touch the face.
    const isEaster = holiday === 'easter';
    // Outfit fills: black coat/arms and blue jeans swapped for a holiday
    // color when active. Jeans and coat start as different base colors, so
    // each needs its own fallback even though both become the same color.
    const coatFill = isChristmas ? '#8a2f2a' : isValentines ? '#d9425e' : isEaster ? '#c99328' : '#1c1c20'; // torso + both arms
    const legFillLight = isChristmas ? '#8a2f2a' : isValentines ? '#d9425e' : isEaster ? '#c99328' : '#2a4a78'; // front leg
    const legFillDark = isChristmas ? '#6e231f' : isValentines ? '#8a2f45' : isEaster ? '#8a661a' : '#24406a'; // back leg
    const legSeamHighlight = isChristmas ? '#a8453d' : isValentines ? '#ec7a95' : isEaster ? '#f7dd6e' : '#4a6ea6'; // jean seam highlights
    const coatHighlightStroke = isChristmas ? '#a8453d' : isValentines ? '#ec7a95' : isEaster ? '#f7dd6e' : '#38383e'; // coat sheen stroke
    const hoodFill = isChristmas ? '#6e231f' : isValentines ? '#8a2f45' : isEaster ? '#8a661a' : '#242428'; // the coat's hood, a shade darker
    return (
      <g className="survivor">
        {/* Scaled to 0.6, same as the village pose, so it sits in
            proportion with the city residents around it. */}
        <g transform="translate(243,221) scale(0.6) translate(-243,-221)">
          {/* Ground shadow */}
          <ellipse cx="246" cy="221" rx="14" ry="3.4" fill="#000" opacity="0.5" />

          <g className="survivor-body--city">
            {/* Shoes */}
            <ellipse cx="239" cy="221" rx="4.2" ry="2.1" fill="#0c0c0e" />
            <ellipse cx="253" cy="221" rx="4.2" ry="2.1" fill="#0c0c0e" />

            {/* Legs (blue jeans, or Christmas red), standing with a small natural stance */}
            <path d="M 236 200 L 235 220 L 242 220 L 243 200 Z" fill={legFillLight} stroke="#15161e" strokeWidth="0.7" />
            <path d="M 244 200 L 247 220 L 254 220 L 250 200 Z" fill={legFillDark} stroke="#15161e" strokeWidth="0.7" />
            {/* Jean seam highlights */}
            <line x1="239" y1="203" x2="238" y2="218" stroke={legSeamHighlight} strokeWidth="0.7" opacity="0.5" />
            <line x1="248" y1="203" x2="250" y2="218" stroke={legSeamHighlight} strokeWidth="0.7" opacity="0.35" />

            {/* Far arm hanging at the side */}
            <path d="M 234 188 L 230 199 L 233 202 L 237 190 Z" fill={coatFill} stroke="#0c0c0e" strokeWidth="0.6" />
            <circle cx="231" cy="202" r="2.3" fill="#8a7361" />

            {/* Torso (black coat, or Christmas red) */}
            <path d="M 233 187 Q 232 178 245 176 Q 258 178 257 187 L 259 202 Q 246 207 233 202 Z" fill={coatFill} stroke="#0c0c0e" strokeWidth="0.8" />
            {/* Coat lapels */}
            <path d="M 241 179 L 245 189 L 249 179" fill="none" stroke="#0c0c0e" strokeWidth="1.1" opacity="0.7" />
            {/* Coat highlight */}
            <path d="M 236 186 Q 235 194 237 201" stroke={coatHighlightStroke} strokeWidth="1.1" fill="none" opacity="0.5" />

            {/* Near arm, bent, holding a small coffee cup at chest height */}
            <g>
              <path d="M 256 189 L 263 195 L 260 199 L 254 193 Z" fill={coatFill} stroke="#0c0c0e" strokeWidth="0.6" />
              <path d="M 260 196 L 266 200 L 263 204 L 258 200 Z" fill={coatFill} stroke="#0c0c0e" strokeWidth="0.6" />
              {/* Hand */}
              <circle cx="266" cy="201" r="2.2" fill="#8a7361" />
              {/* Small coffee cup, a reasonable hand-held size (not a giant prop) */}
              <rect x="264.5" y="197.5" width="4.2" height="4.2" rx="0.7" fill="#e8e4d8" />
              <ellipse cx="266.6" cy="197.5" rx="2.2" ry="0.9" fill="#4a2f1a" />
              <path d="M 268.7 198.5 Q 270.8 199 268.7 200.2" fill="none" stroke="#c8c2b2" strokeWidth="0.7" />
              {/* Thin steam wisp */}
              <path d="M 266 196 Q 264 192 266 188" stroke="#e8e4d8" strokeWidth="1" strokeLinecap="round" opacity="0.45" className="coffee-steam" />
            </g>

            {/* Head: the AI companion's own hooded head (SurvivorFace's hood,
                face, beard and sunglasses), scaled down onto the same spot
                (centred on 246,170, about as big as the old r=7.2 head plus
                the hood) so the holiday headwear, mask and heart lenses
                below still sit where they did. Flat fills — this figure
                lives in BaseWorld's <defs>, not SurvivorFace's. */}
            <g transform="translate(246,170) scale(0.15) translate(-100,-125)">
              {/* hood (the black coat's raised hood, or the holiday colour) */}
              <path
                d="M56 190 Q36 150 46 112 Q54 70 100 62 Q146 70 154 112
                   Q164 150 144 190 Q122 158 100 158 Q78 158 56 190 Z"
                fill={hoodFill}
                stroke="#0c0c0e"
                strokeWidth="5"
              />
              <path d="M58 116 Q56 78 100 70 Q144 78 142 116 Q140 150 100 152 Q60 150 58 116 Z" fill="#0e0e10" opacity="0.85" />
              {/* face */}
              <path
                d="M66 112 Q64 80 100 74 Q136 80 134 112 Q134 138 121 160
                   Q111 176 100 178 Q89 176 79 160 Q66 138 66 112 Z"
                fill="#8a7361"
              />
              <path d="M74 111 Q86 105 96 110 M104 110 Q114 105 126 111" stroke="#3a2f24" strokeWidth="6" fill="none" strokeLinecap="round" />
              <path d="M100 123 Q97 139 92 147 Q100 152 108 147 Q103 139 100 123 Z" fill="#6e5a4a" />
              {/* grey beard */}
              <path
                d="M76 140 Q74 162 84 178 Q92 190 100 192 Q108 190 116 178
                   Q126 162 124 140 Q118 154 110 156 Q104 152 100 152
                   Q96 152 90 156 Q82 154 76 140 Z"
                fill="#8f9280"
                stroke="#5f6350"
                strokeWidth="2"
              />
              <path d="M92 164 Q93 178 96 188 M100 164 Q100 178 100 190 M108 164 Q107 178 104 188" stroke="#b4b6a8" strokeWidth="2" fill="none" opacity="0.5" />
              {/* Aviator sunglasses — withheld on Halloween (replaced by the
                  skull mask below) and on Valentine's (replaced by heart
                  lenses below) */}
              {!isHalloween && !isValentines && (
                <>
                  <path d="M93 120 Q100 117 107 120" stroke="#0c0c0e" strokeWidth="5" fill="none" strokeLinecap="round" />
                  <ellipse cx="84" cy="124" rx="11.5" ry="9.5" fill="#14141a" stroke="#0c0c0e" strokeWidth="2.5" />
                  <ellipse cx="116" cy="124" rx="11.5" ry="9.5" fill="#14141a" stroke="#0c0c0e" strokeWidth="2.5" />
                  <path d="M77 120 Q82 117 88 120" stroke="#6a7080" strokeWidth="2.5" opacity="0.6" fill="none" />
                </>
              )}
              {/* hood front rim over the brow */}
              <path
                d="M52 116 Q56 72 100 64 Q144 72 148 116 Q148 102 136 90
                   Q118 76 100 76 Q82 76 64 90 Q52 102 52 116 Z"
                fill={hoodFill}
                stroke="#0c0c0e"
                strokeWidth="5"
              />
            </g>

            {isValentines && (
              // Heart-shaped glasses, same shape/color as the assistant's
              // own Valentine's lenses, scaled to roughly match the footprint
              // of the aviator lenses they replace (rx2.6/ry2.1) so they
              // read clearly at this figure's small size, recentered on the
              // sunglasses' spot.
              <g className="survivor-heart-glasses">
                {/* Temple arms, reaching back from each lens */}
                <path
                  d="M 240.5 170.1 L 238 169 M 251.5 170.1 L 254 169"
                  stroke="#a8335a"
                  strokeWidth="0.65"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Bridge across the nose, linking the two lenses */}
                <path d="M 245.5 168.7 Q 246 168 246.5 168.7" stroke="#a8335a" strokeWidth="0.6" fill="none" strokeLinecap="round" />
                {/* Left heart lens */}
                <path
                  d="M 243 172.6 C 240.5 170.1 240.5 167.4 243 168.9 C 245.5 167.4 245.5 170.1 243 172.6 Z"
                  fill="#f08aa0"
                  fillOpacity="0.9"
                  stroke="#a8335a"
                  strokeWidth="0.55"
                />
                {/* Right heart lens */}
                <path
                  d="M 249 172.6 C 246.5 170.1 246.5 167.4 249 168.9 C 251.5 167.4 251.5 170.1 249 172.6 Z"
                  fill="#f08aa0"
                  fillOpacity="0.9"
                  stroke="#a8335a"
                  strokeWidth="0.55"
                />
                {/* Small glossy highlight on each lens */}
                <circle cx="241.9" cy="169.3" r="0.35" fill="#fce4e9" opacity="0.85" />
                <circle cx="250.1" cy="169.3" r="0.35" fill="#fce4e9" opacity="0.85" />
              </g>
            )}

            {isHalloween && (
              // Bone-white skull mask, same technique as the assistant's own
              // Halloween mask: an opaque shape over the whole head/jaw area
              // (covering the beard below it, same as the assistant does),
              // with dark eye sockets, a triangular nasal cavity, and a
              // faint mouth line — no detailed teeth, too small to read.
              <g className="survivor-skull-mask">
                <path
                  d="M 246 162.5 Q 239 163 239 170 Q 239 177 246 179 Q 253 177 253 170 Q 253 163 246 162.5 Z"
                  fill="#e8e4d8"
                  stroke="#b0a996"
                  strokeWidth="0.5"
                />
                {/* Dark eye sockets, same position as the sunglasses lenses */}
                <ellipse cx="243" cy="170" rx="2.4" ry="2.7" fill="#1a1712" />
                <ellipse cx="249" cy="170" rx="2.4" ry="2.7" fill="#1a1712" />
                {/* Triangular nasal cavity */}
                <path d="M 246 171.5 L 244.7 174.3 L 247.3 174.3 Z" fill="#1a1712" />
                {/* Faint mouth hint — a closed line with a couple of tooth
                    gaps, not full teeth, since they wouldn't read at this size */}
                <line x1="243.5" y1="176.8" x2="248.5" y2="176.8" stroke="#1a1712" strokeWidth="0.6" />
                <line x1="245.3" y1="176.3" x2="245.3" y2="177.3" stroke="#1a1712" strokeWidth="0.4" />
                <line x1="246.7" y1="176.3" x2="246.7" y2="177.3" stroke="#1a1712" strokeWidth="0.4" />
              </g>
            )}

            {isChristmas && (
              // Santa hat, same shape/color technique as the village's own
              // Christmas hat (red cone + white pompom + white fur trim),
              // but drawn front-on since this figure faces the camera
              // rather than showing the back of its head — the cone leans
              // and flops to one side instead of tilting backward.
              <g className="survivor-santa-hat-city">
                <path
                  d="M 241 165 Q 244 152 250 150 Q 256 149 253 156 Q 250 161 251 165 Z"
                  fill="#b5342c"
                  stroke="#4a1512"
                  strokeWidth="0.5"
                />
                {/* White pompom at the flopped-over tip */}
                <circle cx="253" cy="156.5" r="1.8" fill="#f4f4f0" stroke="#cfcfc2" strokeWidth="0.3" />
                {/* White fur trim band at the base */}
                <path d="M 240 165 Q 246 160.5 252 165" fill="none" stroke="#f4f4f0" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}

            {isNewyear && (
              // Same gold party hat as the village (same shape, same
              // scaled-up-to-head-size tip/star/sparkle technique), but
              // with NO rotate transform: this figure faces the camera
              // straight-on, so the hat sits straight up on the crown
              // instead of leaning back like the village's does.
              <g className="survivor-newyear-hat-city">
                {/* Small gold cone, sized to sit on the crown of the head (r=7.2) */}
                <path
                  d="M 241 165 L 244 156 L 251 165 Z"
                  fill="#f0c14a"
                  stroke="#a8842a"
                  strokeWidth="0.45"
                />
                {/* Diagonal shine/shadow stripes */}
                <path d="M 242.4 162.8 L 243.8 158.3" stroke="#f7d97a" strokeWidth="0.7" opacity="0.5" strokeLinecap="round" />
                <path d="M 249.6 162.8 L 245.1 158.3" stroke="#c89a2e" strokeWidth="0.7" opacity="0.5" strokeLinecap="round" />
                {/* Small star at the tip, in place of a pompom */}
                <path
                  d="M 244.2 153.4 L 244.6 154.3 L 245.4 154.7 L 244.6 155.1 L 244.2 156.1 L 243.8 155.1 L 243 154.7 L 243.8 154.3 Z"
                  fill="#f7d97a"
                  stroke="#c89a2e"
                  strokeWidth="0.3"
                />
                {/* Faint gold sparkles twinkling around the hat */}
                <g className="survivor-sparkle">
                  <circle cx="237" cy="159.2" r="0.6" fill="#f7d97a" />
                  <circle cx="252.3" cy="161" r="0.6" fill="#f7d97a" />
                  <circle cx="244.2" cy="151.1" r="0.55" fill="#f7d97a" />
                </g>
              </g>
            )}

            {isEaster && (
              // Same bunny-ear shape/palette as the village (cream outer,
              // pink inner), but with NO rotate transform and centered
              // symmetrically on the head: this figure faces the camera
              // straight-on, so the ears stand straight up on the crown
              // instead of leaning back like the village's does.
              <g className="survivor-bunny-ears-city">
                {/* Left ear — nudged 0.6 left of the shared center so the
                    pair has a small gap instead of touching */}
                <path d="M 242.7 164.6 Q 242.07 157.4 244.05 152 Q 246.03 157.4 245.4 164.6 Z" fill="#efe7d8" stroke="#b0a68e" strokeWidth="0.4" />
                <path d="M 243.24 163.7 Q 242.79 157.4 244.05 153.35 Q 245.31 157.4 244.86 163.7 Z" fill="#f6b8ce" />
                {/* Right ear — nudged 0.6 right of the shared center */}
                <path d="M 246.6 164.6 Q 245.97 157.4 247.95 152 Q 249.93 157.4 249.3 164.6 Z" fill="#efe7d8" stroke="#b0a68e" strokeWidth="0.4" />
                <path d="M 247.14 163.7 Q 246.69 157.4 247.95 153.35 Q 249.21 157.4 248.76 163.7 Z" fill="#f6b8ce" />
              </g>
            )}
          </g>
        </g>
      </g>
    );
  }

  // Hooded survivor by the fire, scaled to 70% and colored military khaki-green
  // (or a holiday color, see below). The transform scales around the seated
  // base point (243,221) so the feet stay on the ground line. Faces right
  // toward the fire.
  //
  // Christmas/Valentine's/Easter outfits: this pose only ever shows the back
  // of the head (hood + a sliver of profile toward the fire) — the face
  // itself never renders — so holiday costumes here are limited to
  // recoloring the outfit, plus headwear for Christmas/New Year/Easter.
  // No masks/glasses/face props, since there's no face to put them on.
  const isChristmas = holiday === 'christmas';
  const isNewyear = holiday === 'newyear';
  const isValentines = holiday === 'valentines';
  const isEaster = holiday === 'easter';
  // Outfit fills: khaki-green swapped for a holiday color when active,
  // leaving every other color (skin, outlines, campfire rim light)
  // untouched. Valentine's pink and Easter yellow match the assistant's own
  // tones for those holidays.
  const bodyFill = isChristmas ? '#8a2f2a' : isValentines ? '#d9425e' : isEaster ? '#c99328' : '#4a4b32';
  const bodyDark = isChristmas ? '#6e231f' : isValentines ? '#8a2f45' : isEaster ? '#8a661a' : '#34351f';
  const bodyLight = isChristmas ? '#a8453d' : isValentines ? '#ec7a95' : isEaster ? '#f7dd6e' : '#5e6040';
  const hoodFill = isChristmas ? '#5c1f1a' : isValentines ? '#6e2439' : isEaster ? '#6b4f14' : '#262716';
  const foldShadow = isChristmas ? '#3a1613' : isValentines ? '#4a1626' : isEaster ? '#4a3610' : '#2c2d1a';

  return (
    <g className="survivor">
      {/* Scaled a little smaller (0.6) than the city/space poses so it sits
          in proportion with the village residents around it. */}
      <g transform="translate(243,221) scale(0.6) translate(-243,-221)">
        {/* Ground shadow */}
        <ellipse cx="243" cy="221" rx="22" ry="4.5" fill="#000" opacity="0.5" />

        <g className="survivor-body">
          {/* Back leg folded */}
          <path d="M 234 221 Q 232 212 241 209 L 253 212 Q 251 217 250 221 Z" fill={bodyDark} stroke="#15110a" strokeWidth="0.8" opacity="0.98" />

          {/* Front thigh + knee + shin + foot */}
          <path d="M 232 217 L 256 208 Q 260 207 261 211 L 241 221 Z" fill={bodyFill} stroke="#15110a" strokeWidth="0.8" />
          <circle cx="258" cy="210" r="3.5" fill={bodyLight} />
          <path d="M 255 210 L 261 209 L 263 220 L 257 221 Z" fill={bodyDark} />
          <path d="M 255 219 L 267 219 L 267 222 L 254 222 Z" fill="#211c11" opacity="0.95" />

          {/* Torso */}
          <path d="M 231 216 Q 224 199 235 187 Q 242 184 247 189 Q 244 202 246 216 Z" fill={bodyFill} stroke="#15110a" strokeWidth="0.8" />
          {/* Fold shadow */}
          <path d="M 240 190 Q 238 202 242 215" stroke={foldShadow} strokeWidth="1.6" fill="none" opacity="0.85" />
          {/* Cool lit edge on the back */}
          <path d="M 233 189 Q 227 200 232 214" stroke={bodyLight} strokeWidth="1.4" fill="none" opacity="0.5" />
          {/* Belt, buckle and pouch, the same as in the story intros: a band
              round the waist from the back edge to the front, the buckle and
              a small leather pouch on the fire-facing side */}
          <path d="M 228.7 205 Q 237 204.3 245.2 204.6 L 245.5 208.4 Q 237 208.3 229.4 209.1 Z" fill="#2a2016" stroke="#15110a" strokeWidth="0.5" />
          <rect x="240.6" y="204.1" width="3.4" height="4.8" rx="0.6" fill="none" stroke="#a08a5a" strokeWidth="0.8" />
          <rect x="242.4" y="208.2" width="4" height="5" rx="1.1" fill="#4a3420" stroke="#15110a" strokeWidth="0.5" />
          <path d="M 242.4 210 L 246.4 210" stroke="#2a2016" strokeWidth="0.6" />

          {/* Upper arm + forearm reaching to fire — occasionally pokes it */}
          <g className="survivor-arm">
            <path d="M 240 192 L 252 197 L 250 201 L 238 197 Z" fill={bodyLight} stroke="#15110a" strokeWidth="0.6" />
            <path d="M 250 197 L 265 203 L 263 207 L 248 202 Z" fill={bodyFill} stroke="#15110a" strokeWidth="0.6" />
            {/* Hand */}
            <circle cx="267" cy="205" r="2.8" fill="#6e5943" />
          </g>

          {/* Head in profile toward the fire: the companion's hood seen from
              the side with the face in its opening — brow, nose and the grey
              beard (the same drawing as the story intros' side view), scaled
              onto the old head's spot (centred on 240,178, about the old
              r=8 head plus the hood) so the holiday headwear still fits. */}
          <g transform="translate(240,178) scale(0.35) translate(0,156)">
            <path
              d="M -19 -140 Q -25 -160 -15 -174 Q -3 -183 10 -177 Q 20 -171 20 -157 L 19 -139 Q 3 -129 -19 -140 Z"
              fill={hoodFill}
              stroke="#15110a"
              strokeWidth="2"
            />
            <path d="M -14 -142 Q -20 -158 -12 -170" stroke="#15110a" strokeWidth="2" fill="none" opacity="0.5" />
            <path d="M -2 -168 Q 6 -175 14 -171 L 10 -137 Q 0 -134 -3 -144 Z" fill="#14120c" opacity="0.9" />
            <path
              d="M 6 -171 Q 14 -171 16 -163 L 17 -159 L 23.5 -151 L 18 -149.5 Q 19 -146.5 17 -144.5 Q 18 -140 14 -137 L 6 -136 Q 1 -153 6 -171 Z"
              fill="#6e5943"
              stroke="#211a12"
              strokeWidth="1.2"
            />
            <path d="M 9 -163.5 L 17 -162" stroke="#211a12" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M 3 -151 Q 3 -136 12 -130 Q 19 -132 18.5 -141 Q 15 -142.5 12 -144.5 Q 7 -146 3 -151 Z" fill="#8f9280" stroke="#5f6350" strokeWidth="1" />
            <path d="M 3 -174 Q 13 -178 20 -168 L 20 -157" stroke="#15110a" strokeWidth="2.6" fill="none" />
          </g>

          {isChristmas && (
            // Nudged down (translate) so the hat sits deeper into the head
            // rather than floating above it, then rotated around the head's
            // own center (240,178) so the tip and pompom droop toward the
            // back of the head (left, away from the fire), matching the 3/4
            // back profile.
            <g className="survivor-santa-hat" transform="rotate(-20 240 178) translate(0 4)">
              {/* Red cone, leaning back over the hood and drooping down past
                  its far (back) edge. Base (right end) nudged slightly
                  toward the forehead (247 -> 252) to meet the white band's
                  own right end below, so the two pieces read as connected. */}
              <path
                d="M 252 172 Q 240 156 224 158 Q 208 160 213 180 Q 221 171 230 167 Z"
                fill="#b5342c"
                stroke="#4a1512"
                strokeWidth="0.6"
              />
              {/* White pompom at the drooping tip */}
              <circle cx="213" cy="181" r="2.3" fill="#f4f4f0" stroke="#cfcfc2" strokeWidth="0.4" />
              {/* White fur trim band at the base, covering the seam between
                  the cone and the head/hood */}
              <path
                d="M 229 169 Q 239 163 251 171 Q 240 173 229 169 Z"
                fill="#f4f4f0"
                stroke="#cfcfc2"
                strokeWidth="0.4"
              />
            </g>
          )}

          {isNewyear && (
            // Same rotate scheme as the Christmas hat so it leans back
            // toward the back of the head the same way; no extra vertical
            // nudge needed for this small cone.
            <g className="survivor-newyear-hat" transform="rotate(-20 240 178)">
              {/* Small gold cone, sized to sit on the crown of the head
                  (r=8) rather than towering over it */}
              <path
                d="M 234 172 L 238 162 L 246 172 Z"
                fill="#f0c14a"
                stroke="#a8842a"
                strokeWidth="0.5"
              />
              {/* Diagonal shine/shadow stripes, matching the assistant's own party hat */}
              <path d="M 236 170 L 237.5 165" stroke="#f7d97a" strokeWidth="0.8" opacity="0.5" strokeLinecap="round" />
              <path d="M 244 170 L 239 165" stroke="#c89a2e" strokeWidth="0.8" opacity="0.5" strokeLinecap="round" />
              {/* Small star at the tip, in place of a pompom */}
              <path
                d="M 238 159.6 L 238.4 160.6 L 239.3 161 L 238.4 161.4 L 238 162.5 L 237.6 161.4 L 236.7 161 L 237.6 160.6 Z"
                fill="#f7d97a"
                stroke="#c89a2e"
                strokeWidth="0.35"
              />
              {/* Faint gold sparkles twinkling around the hat, same technique
                  as the assistant's own hat sparkles */}
              <g className="survivor-sparkle">
                <circle cx="230" cy="166" r="0.7" fill="#f7d97a" />
                <circle cx="247" cy="168" r="0.7" fill="#f7d97a" />
                <circle cx="238" cy="157" r="0.6" fill="#f7d97a" />
              </g>
            </g>
          )}

          {isEaster && (
            // Unlike the Christmas/New Year headwear, these stand upright
            // rather than leaning back — no rotate transform, just placed
            // on the same spot on the crown.
            <g className="survivor-bunny-ears">
              {/* Left ear — cream outer, pink inner, the assistant's own
                  bunny-ear palette scaled down to the figure's head (r=8).
                  Nearly vertical (only a slight curve), with its base
                  overlapping the right ear's base at x=243 so the pair reads
                  as close together rather than splayed apart, shifted
                  toward the forehead (right) to sit more over the crown. */}
              <path d="M 240 172 Q 239.3 163 241.5 156 Q 243.7 163 243 172 Z" fill="#efe7d8" stroke="#b0a68e" strokeWidth="0.4" />
              <path d="M 240.6 171 Q 240.1 163 241.5 157.5 Q 242.9 163 242.4 171 Z" fill="#f6b8ce" />
              {/* Right ear */}
              <path d="M 243 172 Q 242.3 163 244.5 156 Q 246.7 163 246 172 Z" fill="#efe7d8" stroke="#b0a68e" strokeWidth="0.4" />
              <path d="M 243.6 171 Q 243.1 163 244.5 157.5 Q 245.9 163 245.4 171 Z" fill="#f6b8ce" />
            </g>
          )}

          {/* Crisp warm rim light on the fire-facing side, tracing the head and torso silhouette */}
          <path d="M 246 189 Q 244 202 246 216" stroke="#f0a83a" strokeWidth="2.1" fill="none" opacity="0.9" />
          <path d="M 244.5 172.4 Q 247.4 174.6 247 179.5" stroke="#f0a83a" strokeWidth="1.4" fill="none" opacity="0.9" />
          {/* Brightest highlight on the face: brow, nose, beard */}
          <path d="M 245.6 175.6 L 246 176.6 L 248.2 179.8 L 246.3 180.3 M 246.5 182 Q 246.4 184 244.2 186" stroke="#ffcf6b" strokeWidth="0.9" fill="none" opacity="0.9" />
        </g>
      </g>
    </g>
  );
}

export default Survivor;

// Residents of the base world: small figures that appear once their own
// building is built (has(building)). Pure data — drawing lives in
// components/Residents/Residents.jsx, following the same split as the
// holiday decorations (holiday.js / cityHolidayDecorations.js /
// spaceHolidayDecorations.js).
//
// Coordinates are FINAL viewBox coordinates (0 0 400 300), i.e. already run
// through each building's own translate/scale in components/BaseWorld/
// buildings/*.jsx. `x, y` is the figure's ground point (feet / wheels /
// bottom of a window silhouette).
//
// Layers: vehicles (and residents marked `layer: 'street'`, which stand
// behind the car lane) render in the street layer in BaseWorld's mid layer,
// so nearer buildings cover them naturally; everything else renders in the
// front layer after every building, so each spot below is chosen OUTSIDE
// the footprints of the buildings drawn in front of it — a figure is never
// meant to hide behind a building, nor float on top of one. Every window
// silhouette was checked against the buildings drawn after its own building
// (none of them covers any of these windows), which is why silhouettes can
// stay in the front layer too.
//
// Fields:
//   id        unique key
//   world     'medieval' | 'city' | 'space'
//   building  build-stage key; the resident only appears once has(building)
//   arrivesWith optional build-stage key that must ALSO be built: the
//             resident moves in only then (the first medieval villagers
//             arrive together when the field is built — the
//             medieval_neighbours story intro — so until then the survivor
//             is alone)
//   role      what it is/does (picks the drawing in Residents.jsx)
//   kind      'person' | 'astronaut' | 'robot' | 'drone' | 'vehicle' |
//             'window-person' (small figure seen through a window) |
//             'silhouette' (shadow in a lit window)
//   x, y      ground point, final viewBox coordinates
//   scale     figure size (people are ~26 units tall at scale 1; ground
//             figures use ~1.3-1.4 so they read at the survivor's own
//             size, ~35-40 units)
//   flip      true = faces left (figures are drawn facing right)
//   variant   palette index for roles that appear more than once
//   times     time-of-day keys (getTimeOfDay) when the resident is out
//   rain      'shelter' = goes inside on rain/thunder (ground worlds only)
//   storm     'shelter' = goes inside on a solar flare / cosmic storm
//             (space only)
//   indoor    optional window silhouette { x, y, scale } shown instead
//             whenever the resident is not out
//   layer     optional 'street': drawn in the street layer, before the
//             vehicles (for figures standing behind the car lane)
//   drive     vehicles only: { duration, delay } of the drive-by loop (s)
//   walkIn    optional: on arrival the figure walks this far (local units,
//             before its scale) from behind into its spot. Only given where
//             that path is clear: residents draw after every building, so a
//             walk may pass in front of buildings standing farther back
//             (base y above the figure's feet) but never across one standing
//             nearer, nor through thin air off a balcony or roof. Without it
//             the figure fades in with one short step.

export const ALL_DAY = ['dawn', 'day', 'dusk', 'night'];
export const DAYTIME = ['dawn', 'day', 'dusk'];
const WORKING_HOURS = ['dawn', 'day'];
const EVENING = ['dusk', 'night'];

// Ground weather that sends 'shelter' residents inside.
export const RAIN_WEATHER = ['rain', 'thunder'];

// Space conditions that send astronauts inside. Robots and the drone don't
// shelter (no `storm` field) and keep working through them.
export const STORM_CONDITIONS = ['solarflare', 'cosmicstorm'];

// Visibility rules in short (see `times` / `rain` / `storm` below):
//  - Night: in medieval only the watchtower guard is outside; in space the
//    robots and the drone are also out, as they work around the clock.
//    Everyone else is either gone or shows as a window silhouette.
//  - City: theater and casino are busiest at dusk/night, diner and shop by
//    day.
//  - Rain/thunder: fewer people outside.
//  - Space: astronauts go inside during a solar flare or cosmic storm;
//    robots and the drone stay out.
export const RESIDENTS = [
  // ===== MEDIEVAL =====
  // Footprints used (final coords): house x56-124 y138-222, hut x30-110
  // y175-256 (drawn over the house's door and left window), well x4-47
  // y245-290, field x117-253 y250-274, fence x131-239 y261-288, tent
  // x140-210 y183-238, storage x294-375 y204-281 (window x319-330
  // y242-255), watchtower x364-400 y116-280 (balcony floor y180),
  // NIMEONITER sign x220-300 y260-295, winter snowman x314-346 y256-294.
  {
    // The house door sits behind the hut's roof, so the villager stands at
    // the house's open right corner; indoors they show in the right window,
    // the one the hut doesn't cover.
    id: 'medieval-villager',
    world: 'medieval', building: 'house', arrivesWith: 'field', role: 'villager', kind: 'person',
    x: 130, y: 224, scale: 1.35, flip: true,
    times: DAYTIME, rain: 'shelter',
    indoor: { x: 110, y: 189.5, scale: 1.1 },
  },
  {
    // Right of the hut, chopping on a stump; facing left so the axe swings
    // away from the field's corner post (x127). Head (x111-121) stays clear
    // of the villager's feet (x125-135, y224).
    id: 'medieval-woodcutter',
    world: 'medieval', building: 'hut', arrivesWith: 'field', role: 'woodcutter', kind: 'person',
    x: 116, y: 258, scale: 1.35, flip: true,
    times: WORKING_HOURS, rain: 'shelter',
  },
  {
    // In front of the well's stone rim, walking off with two buckets.
    id: 'medieval-water-carrier',
    world: 'medieval', building: 'well', arrivesWith: 'field', role: 'water-carrier', kind: 'person',
    x: 30, y: 294, scale: 1.35,
    walkIn: 45, // off the left edge, past the well's front (base y290)
    times: DAYTIME, rain: 'shelter',
  },
  {
    // In the crop row, behind the fence line, clear of the survivor.
    id: 'medieval-farmer',
    world: 'medieval', building: 'field', role: 'farmer', kind: 'person',
    x: 165, y: 260, scale: 1.35,
    walkIn: 45, // from left of the field, in front of the hut (base y256)
    times: WORKING_HOURS, rain: 'shelter',
  },
  {
    // Carrying a sack, out on the open snow in front of the storage shed
    // (base y~281) and the watchtower's legs (base y~280) — far enough
    // forward and right that the figure stands against the pale ground and
    // the tower's open bracing rather than the shed's brown wall; right of
    // the winter snowman (to x346), spans x~366-382. Indoors: the storage
    // shed's lit window.
    id: 'medieval-sack-carrier',
    world: 'medieval', building: 'storage', role: 'sack-carrier', kind: 'person',
    x: 374, y: 297, scale: 1.3, flip: true,
    walkIn: 45, // in from the right edge, in front of the watchtower (base y280)
    times: DAYTIME,
    indoor: { x: 324.4, y: 255, scale: 0.95 },
  },
  {
    // On the lookout cabin's balcony floor — the one resident who stays out
    // all night, rain or not.
    id: 'medieval-guard',
    world: 'medieval', building: 'watchtower', role: 'guard', kind: 'person',
    x: 391, y: 180, scale: 1.0, flip: true,
    times: ALL_DAY,
  },

  // ===== CITY =====
  // Footprints used (final coords): casino x1-101 y95-270, apartment
  // x56-147 y140-222, hotel x155-224 y120-222, shop x135-205 y209-280,
  // diner x216-324 y146-220, theater x279-396 y149-268, skyscraper
  // x322-382 y15-222, street y225-249, parked car x119-190, survivor
  // x233-262, NIMEONITER sign x214-306 y258-295, winter snowman x104-132.
  {
    // At the hotel's base, right of the shop (which stands nearer and ends
    // at x205, so the doorman's body starts at x~206); the welcoming arm
    // reaches in front of the diner's base, which he stands ahead of.
    id: 'city-doorman',
    world: 'city', building: 'hotel', role: 'doorman', kind: 'person',
    // Stands at the street's far edge, behind the drive-by cars, so he is
    // drawn in the street layer before them (layer: 'street').
    x: 211, y: 224, scale: 1.3, layer: 'street',
    times: ALL_DAY,
  },
  {
    // Seated in the diner's right window (inner pane x282-313 y176-195),
    // shoulders on the window's bottom edge so the sill cuts them off as if
    // behind a table, sized to fill the pane. Drawn in the street layer —
    // after the diner, before the theater — so once the theater is built its
    // roof covers the lower right of the window and the figure with it,
    // instead of the figure floating on top of the roof.
    id: 'city-diner-customer',
    world: 'city', building: 'diner', role: 'diner-customer', kind: 'window-person',
    x: 292, y: 195, scale: 1.6, layer: 'street', flip: true, // cup on the left, clear of the roof
    times: DAYTIME,
  },
  {
    // Walking past the shop front, right of the winter snowman (to x132);
    // spans x~138-155 with the bag.
    id: 'city-shopper-1',
    world: 'city', building: 'shop', role: 'shopper', kind: 'person', variant: 0,
    x: 150, y: 289, scale: 1.4, flip: true,
    walkIn: 40, // from x~206: stops short of the sign (x214+, nearer)
    times: WORKING_HOURS, rain: 'shelter',
  },
  {
    // A second shopper by day only — the shop is busiest at midday. Faces
    // left so the bag stays on the far side from the NIMEONITER sign (x214+);
    // the figure spans x~186-203.
    id: 'city-shopper-2',
    world: 'city', building: 'shop', role: 'shopper', kind: 'person', variant: 1,
    x: 198, y: 290, scale: 1.4, flip: true,
    times: ['day'], rain: 'shelter',
  },
  {
    // Queue in front of the theater entrance (x321-354), between the
    // holiday props at x~312 and x~346.
    id: 'city-theater-queue-1',
    world: 'city', building: 'theater', role: 'theater-goer', kind: 'person', variant: 0,
    x: 342, y: 276, scale: 1.35, flip: true,
    walkIn: 45, // from the right, in front of the theater (base y268)
    times: ['day', 'dusk', 'night'],
  },
  {
    id: 'city-theater-queue-2',
    world: 'city', building: 'theater', role: 'theater-goer', kind: 'person', variant: 1,
    x: 326, y: 278, scale: 1.35, flip: true,
    walkIn: 45, // from the right, in front of the theater (base y268)
    times: EVENING, rain: 'shelter',
  },
  {
    // Players at the slot machines, seen through two casino windows
    // (row 1 col 0 and row 2 col 2 of its window grid).
    id: 'city-casino-player-1',
    world: 'city', building: 'casino', role: 'gambler', kind: 'window-person', variant: 0,
    x: 37.9, y: 179, scale: 1.15,
    times: ALL_DAY,
  },
  {
    id: 'city-casino-player-2',
    world: 'city', building: 'casino', role: 'gambler', kind: 'window-person', variant: 1,
    x: 82.3, y: 199.4, scale: 1.15, flip: true,
    times: EVENING,
  },
  {
    // Cars driving by in the street's near lane (bottom of wheels at y246,
    // a little in from the street's near edge at y249),
    // entering at x-75 and leaving at x445 (fully off-canvas at both ends).
    // Drawn in their own layer (<Residents layer="street">) in BaseWorld's
    // mid layer, right after the parked car and the city survivor (both
    // standing toward the street's back half, so the cars pass in front of
    // them) and right before the shop; the shop, casino and theater —
    // drawn later and standing nearer — cover the cars naturally.
    id: 'city-car',
    world: 'city', building: 'street', role: 'car', kind: 'vehicle',
    x: -75, y: 246, scale: 2.6,
    times: DAYTIME,
    drive: { duration: 11, delay: 0 },
  },
  {
    id: 'city-taxi',
    world: 'city', building: 'street', role: 'taxi', kind: 'vehicle',
    x: -75, y: 246, scale: 2.6,
    times: ALL_DAY,
    drive: { duration: 11, delay: 5.5 },
  },
  {
    // Silhouettes in lit windows, chosen right of the casino (x>101) so the
    // casino never covers them. Apartment row 1 col 3 / row 2 col 4.
    id: 'city-apartment-window-1',
    world: 'city', building: 'apartment', role: 'resident', kind: 'silhouette',
    x: 118.9, y: 180.2, scale: 1.0,
    times: ALL_DAY,
  },
  {
    id: 'city-apartment-window-2',
    world: 'city', building: 'apartment', role: 'resident', kind: 'silhouette',
    x: 135.8, y: 197.1, scale: 1.0,
    times: EVENING,
  },
  {
    // Skyscraper row 2 col 1 / row 5 col 3 — both well above the theater's
    // roof apex (y~149).
    id: 'city-skyscraper-window-1',
    world: 'city', building: 'skyscraper', role: 'resident', kind: 'silhouette',
    x: 342.6, y: 64.3, scale: 0.75,
    times: DAYTIME,
  },
  {
    id: 'city-skyscraper-window-2',
    world: 'city', building: 'skyscraper', role: 'resident', kind: 'silhouette',
    x: 364.4, y: 110.8, scale: 0.75,
    times: ALL_DAY,
  },

  // ===== SPACE =====
  // Footprints used (final coords): landing pad y216-300 (ring at 200,248),
  // habitat x90-211 y168-227, greenhouse x21-129 y206-278, solar array
  // x250-367 y196-234, comms tower x106-138 y67-216, lab x78-157 y201-249
  // (window x88-148 y211-234), reactor x295-385 y188-266, command tower
  // x309-354 y44-216, survivor x233-262 y166-241.
  {
    // On the deck between the lab and the landing ring.
    id: 'space-astronaut',
    world: 'space', building: 'landing-pad', role: 'astronaut', kind: 'astronaut',
    x: 172, y: 262, scale: 1.35,
    walkIn: 25, // from x~138: stops short of the greenhouse (to x129, nearer)
    times: DAYTIME, storm: 'shelter',
  },
  {
    // Standing on the deck just right of the first solar panel, reaching up
    // to its lower edge with a wrench — in the open gap between the
    // survivor (to x262) and the reactor (from x295); spans x~272-294,
    // y~198-236.
    id: 'space-solar-technician',
    world: 'space', building: 'solar-array', role: 'solar-technician', kind: 'astronaut',
    x: 285, y: 236, scale: 1.4, flip: true,
    times: DAYTIME, storm: 'shelter',
  },
  {
    // Tending the greenhouse from the deck in front of its base ring.
    id: 'space-garden-robot',
    world: 'space', building: 'greenhouse', role: 'garden-robot', kind: 'robot',
    x: 82, y: 292, scale: 2.3, flip: true,
    walkIn: 20, // from x~128, in front of the greenhouse ring (base y278)
    times: ALL_DAY,
  },
  {
    // Up on the reactor housing's flat roof, right of the command tower.
    id: 'space-repair-robot',
    world: 'space', building: 'reactor', role: 'repair-robot', kind: 'robot',
    x: 375, y: 188, scale: 1.8, flip: true,
    times: ALL_DAY,
  },
  {
    // Circling the comms mast, right of its dish.
    id: 'space-drone',
    world: 'space', building: 'comms-tower', role: 'drone', kind: 'drone',
    x: 152, y: 92, scale: 2.0,
    times: ALL_DAY,
  },
  {
    // Crew in two habitat portholes the lab/greenhouse don't cover.
    id: 'space-habitat-window-1',
    world: 'space', building: 'habitat', role: 'resident', kind: 'silhouette',
    x: 126.9, y: 188.4, scale: 0.42,
    times: ALL_DAY,
  },
  {
    id: 'space-habitat-window-2',
    world: 'space', building: 'habitat', role: 'resident', kind: 'silhouette',
    x: 179.7, y: 201.6, scale: 0.42,
    times: EVENING,
  },
  {
    // A scientist in the lab's observation window (final x~88-148,
    // y~211-234), right of the greenhouse dome's curve. Scaled to fill most
    // of the window's height (~16 of 22 units, x~125-140), clear of its
    // rounded right end.
    id: 'space-lab-window',
    world: 'space', building: 'lab', role: 'scientist', kind: 'silhouette',
    x: 132, y: 233, scale: 1.8,
    times: ALL_DAY,
  },
];

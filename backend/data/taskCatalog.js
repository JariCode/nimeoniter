// The task catalog — the backend is the source of truth for rewards.
// Tasks give XP based on effort; most give 70 XP, harder tasks give more
// (up to 115 XP).
//   movement / outdoors        -> wood
//   strength / hard effort     -> stone
//   food / self-care / social  -> food
//   home / mixed chores        -> a mix
const TASK_CATALOG = [
  // --- Movement & outdoors (wood) ---
  { key: 'walk',      icon: '🚶', name: 'Go for a walk',        xp: 70, resources: { wood: 3, stone: 1, food: 1 } },
  { key: 'run',       icon: '🏃', name: 'Go for a run',         xp: 100, resources: { wood: 4, stone: 1, food: 1 } },
  { key: 'bike',      icon: '🚴', name: 'Ride a bike',          xp: 100, resources: { wood: 4, stone: 1, food: 1 } },
  { key: 'hike',      icon: '🥾', name: 'Go for a hike',        xp: 100, resources: { wood: 5, stone: 1, food: 1 } },
  { key: 'outdoors',  icon: '🌲', name: 'Spend time outside',   xp: 70, resources: { wood: 3, stone: 2, food: 2 } },
  { key: 'garden',    icon: '🌱', name: 'Do some gardening',    xp: 70, resources: { wood: 3, stone: 2, food: 2 } },
  { key: 'swim',      icon: '🏊', name: 'Go swimming',          xp: 100, resources: { wood: 4, stone: 1, food: 1 } },
  { key: 'dogwalk',   icon: '🐕', name: 'Walk the dog',         xp: 70, resources: { wood: 3, stone: 1, food: 1 } },
  { key: 'stairs',    icon: '🧗', name: 'Take the stairs',      xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'dance',     icon: '💃', name: 'Dance',                xp: 100, resources: { wood: 3, stone: 1, food: 1 } },

  // --- Strength & hard effort (stone) ---
  { key: 'exercise',  icon: '🏋️', name: 'Exercise',             xp: 100, resources: { wood: 1, stone: 3, food: 1 } },
  { key: 'gym',       icon: '💪', name: 'Go to the gym',        xp: 100, resources: { wood: 1, stone: 4, food: 1 } },
  { key: 'stretch',   icon: '🧘', name: 'Stretch or yoga',      xp: 80, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'chores',    icon: '🔨', name: 'Do heavy chores',      xp: 80, resources: { wood: 2, stone: 3, food: 1 } },
  { key: 'pushups',   icon: '🤸', name: 'Do a workout set',     xp: 100, resources: { wood: 1, stone: 3, food: 1 } },
  { key: 'carry',     icon: '📦', name: 'Move something heavy', xp: 100, resources: { wood: 1, stone: 3, food: 1 } },
  { key: 'shovel',    icon: '⛏️', name: 'Yard work',            xp: 95, resources: { wood: 2, stone: 3, food: 1 } },
  { key: 'firewood',  icon: '🪵', name: 'Gather firewood',      xp: 95, resources: { wood: 3, stone: 2, food: 1 } },
  { key: 'building',  icon: '🏗️', name: 'Building',             xp: 105, resources: { wood: 3, stone: 3, food: 1 } },

  // --- Food & self-care (food) ---
  { key: 'shop',      icon: '🛒', name: 'Buy groceries',        xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'cook',      icon: '🍳', name: 'Cook a meal',          xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'salad',     icon: '🥗', name: 'Make a salad',         xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'dessert',   icon: '🍰', name: 'Have a dessert',       xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'icecream',  icon: '🍦', name: 'Have ice cream',       xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'smoothie',  icon: '🥤', name: 'Have a smoothie',      xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'coffee',    icon: '☕', name: 'Have a coffee',        xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'tea',       icon: '🍵', name: 'Have a cup of tea',    xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'juice',     icon: '🧃', name: 'Have a juice',          xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'candy',     icon: '🍬', name: 'Have a treat',          xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'salty',     icon: '🥨', name: 'Have a salty snack',     xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'fastfood',  icon: '🍕', name: 'Have fast food',       xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'eatout',    icon: '🍽️', name: 'Eat out',              xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'water',     icon: '💧', name: 'Drink water',          xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'healthy',   icon: '🥗', name: 'Eat something healthy', xp: 70, resources: { wood: 1, stone: 1, food: 3 } },
  { key: 'breakfast', icon: '🥣', name: 'Eat breakfast',        xp: 70, resources: { wood: 1, stone: 1, food: 3 } },
  { key: 'sleep',     icon: '😴', name: 'Go to bed on time',    xp: 70, resources: { wood: 1, stone: 1, food: 3 } },
  { key: 'shower',    icon: '🚿', name: 'Take a shower',          xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'sauna',     icon: '🧖', name: 'Take a sauna',           xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'brush',     icon: '🪥', name: 'Brush your teeth',     xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'vitamins',  icon: '💊', name: 'Take vitamins',        xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'bath',      icon: '🛁', name: 'Take a relaxing bath', xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'skincare',  icon: '🧴', name: 'Skincare routine',     xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'meal_prep', icon: '🍱', name: 'Meal prep',            xp: 70, resources: { wood: 1, stone: 1, food: 3 } },
  { key: 'grilling',  icon: '🔥', name: 'Grilling',             xp: 70, resources: { wood: 1, stone: 1, food: 3 } },
  { key: 'party',     icon: '🎉', name: 'Host a party',         xp: 90, resources: { wood: 2, stone: 1, food: 4 } },
  { key: 'picnic',    icon: '🧺', name: 'Have a picnic',        xp: 90, resources: { wood: 2, stone: 1, food: 3 } },
  { key: 'celebrate', icon: '🎊', name: 'Celebrate an occasion', xp: 95, resources: { wood: 2, stone: 1, food: 4 } },
  { key: 'cozy',      icon: '🛋️', name: 'Have a cozy night in', xp: 70, resources: { wood: 2, stone: 1, food: 2 } },

  // --- Home & tidying (mixed) ---
  { key: 'clean',     icon: '🧹', name: 'Clean',                xp: 70, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'window',    icon: '🪟', name: 'Clean the windows',    xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'laundry',   icon: '🧺', name: 'Do laundry',           xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'fold_clothes', icon: '👕', name: 'Fold clothes',      xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'iron_clothes', icon: '👔', name: 'Iron clothes',      xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'dishes',    icon: '🍽️', name: 'Wash the dishes',      xp: 70, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'tidy',      icon: '🛏️', name: 'Tidy your room',       xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'trash',     icon: '🗑️', name: 'Take out the trash',   xp: 70, resources: { wood: 1, stone: 2, food: 1 } },
  { key: 'vacuum',    icon: '🧽', name: 'Vacuum',               xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'plants',    icon: '🪴', name: 'Water the plants',     xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'organize',  icon: '🗂️', name: 'Organize a space',     xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'repair',    icon: '🔧', name: 'Fix something',        xp: 100, resources: { wood: 1, stone: 3, food: 1 } },
  { key: 'makebed',   icon: '🛏️', name: 'Make the bed',         xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'sweep',     icon: '🧹', name: 'Sweep / mop',          xp: 90, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'painting',  icon: '🎨', name: 'Painting',             xp: 95, resources: { wood: 3, stone: 2, food: 1 } },
  { key: 'bathroom',  icon: '🛁', name: 'Clean the bathroom',   xp: 100, resources: { wood: 2, stone: 3, food: 1 } },

  // --- Mind & growth (wood + food) ---
  { key: 'study',     icon: '📚', name: 'Study',                xp: 100, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'exam',      icon: '📝', name: 'Take a test / exam',   xp: 105, resources: { wood: 3, stone: 2, food: 1 } },
  { key: 'read',      icon: '📖', name: 'Read',                 xp: 80, resources: { wood: 2, stone: 1, food: 1 } },
  { key: 'work',      icon: '💻', name: 'Focused work',         xp: 100, resources: { wood: 3, stone: 2, food: 1 } },
  { key: 'journal',   icon: '📝', name: 'Write / journal',      xp: 80, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'meditate',  icon: '🧠', name: 'Meditate',             xp: 80, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'language',  icon: '🗣️', name: 'Practice a language',  xp: 100, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'instrument',icon: '🎸', name: 'Practice an instrument', xp: 100, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'course',    icon: '🎓', name: 'Take a course lesson', xp: 100, resources: { wood: 3, stone: 1, food: 1 } },
  { key: 'draw',      icon: '🎨', name: 'Draw or paint',        xp: 80, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'plan',      icon: '🗒️', name: 'Plan your day',        xp: 80, resources: { wood: 2, stone: 1, food: 1 } },
  { key: 'code',      icon: '⌨️', name: 'Work on a project',    xp: 105, resources: { wood: 3, stone: 2, food: 1 } },

  // --- Social & connection (food) ---
  { key: 'call',      icon: '📞', name: 'Call someone',         xp: 80, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'friend',    icon: '🤝', name: 'Meet a friend / friend\'s',        xp: 80, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'family',    icon: '👨‍👩‍👧', name: 'Time with family',      xp: 80, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'message',   icon: '💬', name: 'Reach out to someone', xp: 80, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'gratitude', icon: '🙏', name: 'Thank someone',        xp: 90, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'help',      icon: '❤️', name: 'Help someone',         xp: 105, resources: { wood: 2, stone: 2, food: 3 } },

  // --- Wellbeing & balance (mixed) ---
  { key: 'digital_detox', icon: '📵', name: 'Take a screen break', xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'fresh_air', icon: '🌬️', name: 'Get some fresh air',   xp: 70, resources: { wood: 2, stone: 1, food: 1 } },
  { key: 'sunlight',  icon: '☀️', name: 'Get some sunlight',    xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'breathe',   icon: '🌀', name: 'Breathing exercise',   xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'declutter', icon: '♻️', name: 'Declutter something',  xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'budget',    icon: '💰', name: 'Check your budget',    xp: 70, resources: { wood: 1, stone: 2, food: 1 } },
  { key: 'errand',    icon: '🏃‍♂️', name: 'Run an errand',        xp: 70, resources: { wood: 2, stone: 1, food: 2 } },

  // --- Sports: ball games & racket sports (stone) ---
  { key: 'ballgame',  icon: '⚽', name: 'Play a ball game',    xp: 100, resources: { wood: 1, stone: 4, food: 1 } },
  { key: 'racket',    icon: '🎾', name: 'Play a racket sport', xp: 100, resources: { wood: 2, stone: 3, food: 1 } },
  { key: 'golf',      icon: '⛳', name: 'Play golf',           xp: 100, resources: { wood: 3, stone: 2, food: 1 } },
  { key: 'bowling',   icon: '🎳', name: 'Go bowling',          xp: 100, resources: { wood: 1, stone: 2, food: 2 } },

  // --- Sports: martial arts & combat (stone) ---
  { key: 'martial',   icon: '🥋', name: 'Martial arts training', xp: 115, resources: { wood: 1, stone: 4, food: 1 } },
  { key: 'boxing',    icon: '🥊', name: 'Boxing training',      xp: 115, resources: { wood: 1, stone: 4, food: 1 } },

  // --- Sports: outdoor & endurance (wood) ---
  { key: 'wintersport', icon: '⛷️', name: 'Winter sports',      xp: 115, resources: { wood: 4, stone: 2, food: 1 } },
  { key: 'skating',   icon: '⛸️', name: 'Go skating',          xp: 100, resources: { wood: 3, stone: 1, food: 1 } },
  { key: 'climb',     icon: '🧗', name: 'Go climbing',         xp: 115, resources: { wood: 1, stone: 4, food: 1 } },
  { key: 'watersport',icon: '🚣', name: 'Water sports',        xp: 110, resources: { wood: 4, stone: 1, food: 1 } },
  { key: 'riding',    icon: '🐎', name: 'Go horse riding',     xp: 100, resources: { wood: 3, stone: 1, food: 2 } },
  { key: 'discgolf',  icon: '🥏', name: 'Play disc golf',      xp: 100, resources: { wood: 3, stone: 1, food: 1 } },
  { key: 'team_sport',icon: '🏅', name: 'Team practice',       xp: 110, resources: { wood: 2, stone: 3, food: 1 } },

  // --- Grooming & appearance (food / self-care) ---
  { key: 'shave',     icon: '🪒', name: 'Shave',               xp: 70, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'haircut',   icon: '💇', name: 'Get a haircut',       xp: 70, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'nails',     icon: '💅', name: 'Trim your nails',     xp: 70, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'groom',     icon: '🧑‍🦱', name: 'Style your hair',     xp: 70, resources: { wood: 1, stone: 2, food: 2 } },

  // --- Errands & getting around (wood / mixed) ---
  { key: 'drive',     icon: '🚗', name: 'Drive somewhere',     xp: 90, resources: { wood: 3, stone: 1, food: 1 } },
  { key: 'fuel',      icon: '⛽', name: 'Fill up / charge the car', xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'transit',   icon: '🚌', name: 'Take public transport', xp: 100, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'pharmacy',  icon: '💊', name: 'Go to the pharmacy',  xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'post',      icon: '📮', name: 'Post office / parcels', xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'bank',      icon: '🏦', name: 'Sort out bank stuff', xp: 70, resources: { wood: 1, stone: 2, food: 1 } },
  { key: 'bills',     icon: '🧾', name: 'Pay the bills',       xp: 80, resources: { wood: 1, stone: 2, food: 1 } },
  { key: 'carservice', icon: '🛠️', name: 'Car service / maintenance', xp: 110, resources: { wood: 2, stone: 3, food: 1 } },
  { key: 'bikeservice', icon: '🚲', name: 'Bike service / maintenance', xp: 110, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'changetires', icon: '🚙', name: 'Change car tires',    xp: 110, resources: { wood: 2, stone: 3, food: 1 } },
  { key: 'carwash',   icon: '🧼', name: 'Wash the car',            xp: 100, resources: { wood: 2, stone: 2, food: 1 } },

// --- Seasonal & holiday preparation ---
{ key: 'shovel_snow',       icon: '❄️', name: 'Shovel snow',                  xp: 115, resources: { wood: 2, stone: 3, food: 1 } },
{ key: 'clear_ice',         icon: '🧊', name: 'Clear ice',                    xp: 115, resources: { wood: 2, stone: 3, food: 1 } },
{ key: 'summer_setup',      icon: '☀️', name: 'Set up outdoor furniture',     xp: 70, resources: { wood: 3, stone: 2, food: 1 } },
{ key: 'summer_store',      icon: '📦', name: 'Store summer equipment',       xp: 100, resources: { wood: 2, stone: 2, food: 1 } },
{ key: 'winter_prep',       icon: '❄️', name: 'Prepare for winter',            xp: 100, resources: { wood: 2, stone: 3, food: 1 } },
{ key: 'autumn_lights',     icon: '💡', name: 'Put up seasonal lights',        xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
{ key: 'seasonal_clothes',  icon: '👕', name: 'Switch seasonal clothes',       xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
{ key: 'holiday_decor',     icon: '🎉', name: 'Decorate for a holiday',        xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
{ key: 'holiday_prep',      icon: '🎁', name: 'Prepare for a holiday',         xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
{ key: 'firework_setup',    icon: '🎆', name: 'Set up fireworks',             xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
{ key: 'firework_watch',    icon: '🎇', name: 'Watch fireworks',               xp: 70, resources: { wood: 2, stone: 1, food: 2 } },

  // --- Remembrance & spiritual occasions (mixed) ---
  { key: 'light_candle', icon: '🕯️', name: 'Light a candle', xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'grave_visit', icon: '🪦', name: 'Visit a grave', xp: 110, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'church_visit', icon: '⛪', name: 'Visit a church', xp: 110, resources: { wood: 2, stone: 1, food: 2 } },

  // --- Health & appointments (mixed) ---
  { key: 'dentist',   icon: '🦷', name: 'Dentist appointment', xp: 100, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'doctor',    icon: '🩺', name: "Doctor's appointment", xp: 100, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'blood_donation', icon: '🩸', name: 'Donate blood', xp: 110, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'medical_tests', icon: '🧪', name: 'Medical tests', xp: 110, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'restday',   icon: '🛋️', name: 'Take a rest day',     xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'massage',   icon: '💆', name: 'Get a massage',        xp: 90, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'physio',    icon: '🧑‍⚕️', name: 'Physiotherapy',        xp: 90, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'vet',       icon: '🐕‍🦺', name: 'Vet appointment',       xp: 90, resources: { wood: 2, stone: 1, food: 2 } },

  // --- Pets (mixed) ---
  { key: 'feedpet',   icon: '🐈', name: 'Feed the pet',        xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'petcare',   icon: '🐾', name: 'Clean up after a pet', xp: 90, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'petnails',  icon: '🐾', name: 'Trim pet nails',       xp: 90, resources: { wood: 1, stone: 2, food: 2 } },
  { key: 'petwash',   icon: '🛁', name: 'Wash the pet',         xp: 100, resources: { wood: 1, stone: 2, food: 3 } },

  // --- Culture & arts (mixed) ---
  { key: 'museum',    icon: '🏛️', name: 'Visit a museum',       xp: 95, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'cinema',    icon: '🎬', name: 'Go to the cinema',      xp: 95, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'theatre',   icon: '🎭', name: 'Go to the theatre',     xp: 95, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'concert',   icon: '🎵', name: 'Go to a concert',       xp: 95, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'exhibition',icon: '🖼️', name: 'Visit an art exhibition', xp: 95, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'cultural_event', icon: '🎪', name: 'Attend a cultural event', xp: 95, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'library',   icon: '📚', name: 'Visit a library',       xp: 95, resources: { wood: 2, stone: 2, food: 2 } },
  { key: 'sports_event', icon: '🏟️', name: 'Attend a sports event', xp: 95, resources: { wood: 2, stone: 2, food: 2 } },

  // --- Leisure & hobbies (mixed) ---
  { key: 'videogames',icon: '🎮', name: 'Play video games',    xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'boardgame', icon: '🎲', name: 'Play a board game',   xp: 70, resources: { wood: 1, stone: 1, food: 3 } },
  { key: 'movie',     icon: '🎬', name: 'Watch a movie',       xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'tv_series',        icon: '📺', name: 'Watch TV-series', xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'documentary', icon: '📽️', name: 'Watch a documentary', xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'sports',     icon: '🏀', name: 'Watch sports',        xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'music',     icon: '🎧', name: 'Listen to music',     xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'podcast',   icon: '🎙️', name: 'Listen to a podcast', xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'audiobook', icon: '📖', name: 'Listen to an audiobook', xp: 70, resources: { wood: 1, stone: 1, food: 2 } },
  { key: 'photo',     icon: '📷', name: 'Take photos',         xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'bake',      icon: '🧁', name: 'Bake something',      xp: 80, resources: { wood: 1, stone: 1, food: 4 } },
  { key: 'craft',     icon: '🧶', name: 'Do a craft',          xp: 70, resources: { wood: 2, stone: 1, food: 2 } },
  { key: 'fish',      icon: '🎣', name: 'Go fishing',          xp: 80, resources: { wood: 3, stone: 1, food: 2 } },

  // --- Relationships (food) ---
  { key: 'date',      icon: '❤️', name: 'Go on a date',        xp: 100, resources: { wood: 1, stone: 1, food: 4 } },
  { key: 'kids',      icon: '🧸', name: 'Time with the kids',  xp: 100, resources: { wood: 1, stone: 1, food: 4 } },
  { key: 'parents',   icon: '👵', name: 'Visit family / parents', xp: 100, resources: { wood: 1, stone: 1, food: 4 } },

  // --- Work & productivity (wood / stone) ---
  { key: 'email',     icon: '📧', name: 'Clear your inbox',    xp: 70, resources: { wood: 2, stone: 2, food: 1 } },
  { key: 'meeting',   icon: '👥', name: 'Attend a meeting',    xp: 70, resources: { wood: 2, stone: 1, food: 1 } },
  { key: 'apply',     icon: '📄', name: 'Work on an application', xp: 100, resources: { wood: 3, stone: 1, food: 1 } },
  { key: 'jobhunting', icon: '💼', name: 'Job hunting', xp: 100, resources: { wood: 3, stone: 2, food: 1 } },

  // ---Travel & holidays (wood / food) ---
{ key: 'vacation',  icon: '🏖️', name: 'Vacation',    xp: 70, resources: { wood: 2, stone: 1, food: 3 } },
{ key: 'trip',      icon: '🧳', name: 'Trip',        xp: 70, resources: { wood: 3, stone: 1, food: 2 } },
{ key: 'train',     icon: '🚆', name: 'Travel by train', xp: 90, resources: { wood: 3, stone: 1, food: 1 } },
{ key: 'ship',      icon: '🚢', name: 'Travel by ship',  xp: 90, resources: { wood: 3, stone: 1, food: 2 } },
{ key: 'plane',     icon: '✈️', name: 'Travel by plane',  xp: 90, resources: { wood: 3, stone: 1, food: 2 } },
];

// Quick lookup by key, for validating rewards on the server
const TASK_BY_KEY = Object.fromEntries(TASK_CATALOG.map((t) => [t.key, t]));

module.exports = { TASK_CATALOG, TASK_BY_KEY };
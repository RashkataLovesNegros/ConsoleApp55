/* VW Sailing — default content & catalogue.
   Everything here is the "factory" data. The admin panel can override prices
   and settings; overrides live in localStorage (see store.js). */

const VW_DEFAULTS = {
  settings: {
    schoolName: 'VW Sailing',
    tagline: 'Sailing lessons by Victoria & Wala',
    email: 'hello@vwsailing.com',
    phone: '+359 88 555 0142',
    baseCity: 'Varna, Bulgaria',
    dayRate: 70,          // € per person / per day
    fullCourse: 500,      // € for the complete 10-day training
    currency: '€',
    announcement: 'Early-bird: book any 2026 summer camp before 1 May and save 10%.',
    announcementOn: true,
    adminPassword: 'vwsail2026'
  },

  /* ---------------------------------------------------------------- boats */
  boats: [
    {
      id: 'optimist',
      name: 'Optimist',
      class: 'Junior dinghy',
      art: 'boat-dinghy.svg',
      crew: '1 sailor (6–14 yrs)',
      length: '2.3 m',
      level: 'Absolute beginner',
      best: 'First-ever lessons for kids, flat water',
      day: 55,
      course: 380,
      courseDays: 8,
      blurb: 'The boat almost every Olympic sailor started in. Forgiving, unsinkable and small enough that a child is genuinely in charge from day one.'
    },
    {
      id: 'ilca',
      name: 'ILCA / Laser',
      class: 'Single-handed dinghy',
      art: 'boat-dinghy.svg',
      crew: '1 sailor',
      length: '4.2 m',
      level: 'Beginner → racing',
      best: 'Teens & adults who want to sail solo',
      day: 65,
      course: 450,
      courseDays: 8,
      blurb: 'The most sailed racing dinghy in the world. Simple rig, immediate feedback — you feel every trim change in your hands.'
    },
    {
      id: 'dinghy420',
      name: '420 / 470 Double-hander',
      class: 'Double-handed dinghy',
      art: 'boat-dinghy2.svg',
      crew: '2 sailors',
      length: '4.2 m',
      level: 'Beginner → intermediate',
      best: 'Our standard learn-to-sail boat',
      day: 70,
      course: 500,
      courseDays: 10,
      blurb: 'Spinnaker, trapeze and a real crew role each. This is the boat behind our headline €70/day and €500 full-training prices.',
      featured: true
    },
    {
      id: 'catamaran',
      name: 'Hobie 16 Catamaran',
      class: 'Beach catamaran',
      art: 'boat-catamaran.svg',
      crew: '2 sailors',
      length: '5.0 m',
      level: 'Intermediate',
      best: 'Speed junkies, windy coastal days',
      day: 90,
      course: 650,
      courseDays: 8,
      blurb: 'Two hulls, one wire and a lot of grinning. Flying a hull is on the syllabus, not an accident.'
    },
    {
      id: 'keelboat',
      name: 'J/70 Keelboat',
      class: 'Sport keelboat',
      art: 'boat-keelboat.svg',
      crew: '3–4 sailors',
      length: '6.9 m',
      level: 'Intermediate',
      best: 'Team sailing, first taste of racing',
      day: 110,
      course: 790,
      courseDays: 10,
      blurb: 'Stable enough to learn on, quick enough to race. The natural step between a dinghy and a big boat.'
    },
    {
      id: 'cruiser',
      name: 'Cruising Yacht 38–45 ft',
      class: 'Cabin yacht',
      art: 'boat-yacht.svg',
      crew: '4–8 aboard',
      length: '11.5–13.7 m',
      level: 'Beginner → skipper',
      best: 'Skipper licence, flotilla & mile building',
      day: 150,
      course: 1100,
      courseDays: 7,
      blurb: 'Live aboard for the week. Navigation, engine, mooring under pressure, night watches — everything a skipper actually needs.'
    },
    {
      id: 'racer',
      name: 'Racing Yacht 40 ft',
      class: 'Offshore racer',
      art: 'boat-racer.svg',
      crew: '6–10 crew',
      length: '12.2 m',
      level: 'Advanced',
      best: 'Regatta crew training, offshore miles',
      day: 180,
      course: 1300,
      courseDays: 7,
      blurb: 'Sail changes, tactics, watch systems and a coach on the rail. We finish the week on an actual start line.'
    },
    {
      id: 'wingfoil',
      name: 'Wing & Foil Board',
      class: 'Foiling watercraft',
      art: 'boat-foil.svg',
      crew: '1 sailor',
      length: '5–6 m wing',
      level: 'Intermediate',
      best: 'Cross-training, light-wind days',
      day: 85,
      course: 600,
      courseDays: 6,
      blurb: 'The fastest-growing discipline on the water. Balance, apparent wind and a very short learning curve once you are up.'
    }
  ],

  /* ------------------------------------------------------------- packages */
  packages: [
    {
      id: 'taster',
      name: 'Taster Day',
      priceKey: 'dayRate',
      unit: 'per person / day',
      summary: 'One full day on the water. Rig, sail, dock — decide if the sport is for you.',
      includes: [
        '6 hours coaching (09:30–16:00)',
        'Boat, sails & wetsuit included',
        'Buoyancy aid and safety brief',
        'Max 3 students per instructor',
        'Lunch on the club terrace'
      ]
    },
    {
      id: 'full',
      name: 'Full Training',
      priceKey: 'fullCourse',
      unit: 'complete 10-day course',
      featured: true,
      summary: 'Our complete learn-to-sail programme, zero to confident independent sailor.',
      includes: [
        '10 days of coaching (60+ hours)',
        'All boat & equipment hire',
        'Theory: rules, weather, navigation',
        'Man-overboard & safety certification',
        'End-of-course regatta',
        'VW Sailing certificate & logbook',
        'Free re-sail day within 12 months'
      ]
    },
    {
      id: 'private',
      name: 'Private Coaching',
      price: 120,
      unit: 'per person / day, 1-to-1',
      summary: 'You, one coach, one goal. Best for exam prep or fixing a specific weakness.',
      includes: [
        '1-to-1 with Victoria or Wala',
        'Session filmed and reviewed',
        'Written development plan',
        'Your boat or ours',
        'Flexible dates, year round'
      ]
    }
  ],

  /* ------------------------------------------------------------ locations */
  locations: [
    { id: 'varna', city: 'Varna', country: 'Bulgaria', flag: '🇧🇬', region: 'Black Sea', season: 'May – October', wind: '8–16 kn thermal', home: true,
      about: 'Our home base. Warm, flat water in the bay and a friendly club scene — the ideal place to learn without an audience.',
      highlights: ['Home club & workshop', 'Beginner-perfect flat bay', 'Cheapest week in Europe'] },
    { id: 'lefkada', city: 'Lefkada & Nidri', country: 'Greece', flag: '🇬🇷', region: 'Ionian Sea', season: 'April – October', wind: '10–18 kn "Maistro"',
      about: 'The Ionian is the world\'s gentlest cruising ground: reliable afternoon breeze, short hops, a taverna in every bay.',
      highlights: ['Flotilla & skipper weeks', 'Sheltered island hopping', 'Great for families'] },
    { id: 'split', city: 'Split & Zadar', country: 'Croatia', flag: '🇭🇷', region: 'Adriatic Sea', season: 'May – October', wind: '12–20 kn "Maestral"',
      about: 'Hundreds of islands within a day sail and the best-equipped marinas in the Med. Our main yacht-training ground.',
      highlights: ['Yacht & skipper courses', 'Mile-building routes', 'Regatta season in July'] },
    { id: 'palma', city: 'Palma de Mallorca', country: 'Spain', flag: '🇪🇸', region: 'Balearic Sea', season: 'March – November', wind: '10–20 kn sea breeze',
      about: 'A year-round sailing city. Palma Bay delivers a textbook sea breeze almost every afternoon of the season.',
      highlights: ['Winter training base', 'Big-boat racing scene', 'Copa del Rey week'] },
    { id: 'hyeres', city: 'Hyères & Marseille', country: 'France', flag: '🇫🇷', region: 'Mediterranean', season: 'March – November', wind: '15–25 kn Mistral',
      about: 'The Olympic classes\' winter home. Strong, clean wind for anyone who wants to be pushed hard.',
      highlights: ['Olympic training waters', 'Advanced dinghy clinics', 'Heavy-air technique'] },
    { id: 'garda', city: 'Lake Garda (Torbole)', country: 'Italy', flag: '🇮🇹', region: 'Alpine lake', season: 'April – October', wind: 'Ora, 12–20 kn daily',
      about: 'The most dependable wind in Europe: "Peler" every morning, "Ora" every afternoon, mountains on both sides.',
      highlights: ['Two sessions a day', 'Youth racing hub', 'No tides, no swell'] },
    { id: 'gocek', city: 'Göcek & Fethiye', country: 'Türkiye', flag: '🇹🇷', region: 'Aegean/Med', season: 'April – November', wind: '10–18 kn',
      about: 'Pine-covered bays, warm water into November and an exceptionally long season for late-year courses.',
      highlights: ['Autumn skipper weeks', 'Sheltered anchorages', 'Excellent value charter'] },
    { id: 'medemblik', city: 'Medemblik', country: 'Netherlands', flag: '🇳🇱', region: 'IJsselmeer', season: 'April – September', wind: '12–22 kn',
      about: 'Flat water, big breeze and the most serious dinghy-racing culture in northern Europe.',
      highlights: ['Race-focused clinics', 'Flat-water speed work', 'Delta Lloyd regatta'] },
    { id: 'cowes', city: 'Cowes & the Solent', country: 'United Kingdom', flag: '🇬🇧', region: 'English Channel', season: 'April – September', wind: '12–25 kn, strong tide',
      about: 'Tidal navigation at its most demanding — if you can plan a Solent passage, you can plan anywhere.',
      highlights: ['Tidal navigation module', 'Cowes Week crewing', 'Night-sailing miles'] },
    { id: 'cascais', city: 'Cascais & Lisbon', country: 'Portugal', flag: '🇵🇹', region: 'Atlantic', season: 'April – October', wind: '15–25 kn Nortada',
      about: 'Atlantic swell and a bulletproof afternoon Nortada. Our choice for anyone stepping up to open water.',
      highlights: ['Ocean-swell handling', 'Foiling & wing clinics', 'Big-fleet racing'] },
    { id: 'tortola', city: 'Tortola (BVI)', country: 'British Virgin Islands', flag: '🇻🇬', region: 'Caribbean', season: 'November – May', wind: '15–20 kn trades',
      about: 'Steady trade winds, line-of-sight navigation between islands and 27 °C water in January.',
      highlights: ['Winter catamaran weeks', 'Trade-wind cruising', 'Bareboat prep'] },
    { id: 'stockholm', city: 'Stockholm Archipelago', country: 'Sweden', flag: '🇸🇪', region: 'Baltic Sea', season: 'June – August', wind: '8–16 kn',
      about: '30,000 islands, no tide and midnight light in June — pilotage practice that feels like a holiday.',
      highlights: ['Midsummer cruises', 'Pilotage & chartwork', 'Anchoring masterclass'] }
  ],

  /* ---------------------------------------------------------------- camps */
  camps: [
    { id: 'junior', name: 'Junior Summer Camp', location: 'Varna, Bulgaria', dates: '6 – 12 July 2026', nights: 6, ages: '8–14', price: 690, spots: 24, taken: 17,
      boats: 'Optimist & ILCA 4',
      summary: 'A week of sailing, swimming and games. Kids arrive nervous on Monday and race each other on Saturday.',
      includes: ['Full board & supervised accommodation', 'Two sessions on the water daily', 'Beach games, swimming & first aid basics', 'Closing regatta with medals', 'Ratio 1 coach : 4 kids'] },
    { id: 'adult', name: 'Adult Intensive Week', location: 'Lefkada, Greece', dates: '17 – 23 August 2026', nights: 6, ages: '18+', price: 890, spots: 16, taken: 11,
      boats: '420 & J/70',
      summary: 'Zero to independent in seven days, with a taverna waiting at the end of every sail.',
      includes: ['Shared twin room, breakfast & lunch', '6 hours coaching a day', 'Evening theory over dinner', 'VW certificate & logbook', 'Airport transfers from Preveza'] },
    { id: 'regatta', name: 'Regatta Racing Camp', location: 'Split, Croatia', dates: '5 – 11 September 2026', nights: 6, ages: '15+', price: 1150, spots: 12, taken: 9,
      boats: 'J/70 & 40 ft racer',
      summary: 'Starts, tactics, boat handling and a real regatta on the final weekend — with debrief video every evening.',
      includes: ['Coach boat & on-water filming', 'Daily video debrief', 'Entry to the closing regatta', 'Half board in the marina', 'Team kit'] },
    { id: 'family', name: 'Family Camp', location: 'Göcek, Türkiye', dates: '11 – 17 October 2026', nights: 6, ages: 'All ages',
      price: 1450, priceNote: 'per family of 4', spots: 8, taken: 3, boats: 'Catamaran & cruising yacht',
      summary: 'Parents learn to skipper while the kids get their own coach. Everyone meets for lunch at anchor.',
      includes: ['Family cabin aboard a 45 ft yacht', 'Separate kids & adults coaching', 'All meals aboard', 'Snorkelling & paddleboards', 'Flexible rest days'] },
    { id: 'winter', name: 'Winter Sun Camp', location: 'Tortola, BVI', dates: '18 – 25 January 2027', nights: 7, ages: '18+', price: 1980, spots: 10, taken: 2,
      boats: '45 ft cruising catamaran',
      summary: 'Escape the northern winter and build 300+ trade-wind miles island-hopping the BVI.',
      includes: ['Cabin aboard a 45 ft catamaran', '300+ logged miles', 'Bareboat charter preparation', 'Provisioning included', 'Snorkel gear & dinghy'] }
  ],

  /* -------------------------------------------------------------- reviews */
  reviews: [
    { name: 'Elena K.', course: 'Full Training, Varna', stars: 5, text: 'I had never touched a tiller. Ten days later I sailed the whole bay on my own and won a race. Victoria explains everything twice — once on land, once when you actually need it.' },
    { name: 'Marco B.', course: 'Skipper Week, Croatia', stars: 5, text: 'Wala made mooring stern-to in 20 knots feel routine. That alone was worth the week. Genuinely the calmest instructor I have ever sailed with.' },
    { name: 'The Petrov family', course: 'Family Camp, Türkiye', stars: 5, text: 'Two adults, two kids, four different skill levels, and somehow everybody was busy and happy all week. We have already booked next October.' },
    { name: 'Sofia D.', course: 'Regatta Camp, Split', stars: 5, text: 'The evening video debriefs changed how I sail. I came back to my club and immediately started winning starts.' }
  ],

  /* ------------------------------------------------------------------ faq */
  faq: [
    { q: 'Do I need any sailing experience?', a: 'No. Most of our students have never been on a sailing boat. Every course starts on land with the parts of the boat and a safety brief, and you will be steering within the first two hours.' },
    { q: 'Do I need to be able to swim?', a: 'Yes — you should be comfortable swimming 50 metres in light clothing. A buoyancy aid is compulsory and provided on every session.' },
    { q: 'What is included in the price?', a: 'The boat, sails, buoyancy aid, wetsuit, coaching and safety-boat cover. Lunch is included on full days. Travel, accommodation and insurance are not included unless the course is a camp.' },
    { q: 'What happens if there is no wind — or too much?', a: 'We swap to theory, rigging and knot work, and you get the missed session back on another day free of charge. Safety limits are the coach\'s call and are non-negotiable.' },
    { q: 'What should I bring?', a: 'Swimwear, a change of clothes, non-marking shoes you can get wet, sunglasses with a retainer, sunscreen and a water bottle. We supply the rest.' },
    { q: 'Can I book for a group or a company day?', a: 'Yes. Groups of 6+ get 10% off, and we run corporate team days on keelboats. Mention the group size in the contact form and we will build a quote.' },
    { q: 'What is your cancellation policy?', a: 'Free cancellation up to 14 days before the start date. Inside 14 days we will move you to another date at no cost. Days lost to unsafe weather are always rescheduled or refunded.' },
    { q: 'Do you issue a certificate?', a: 'Every full-training and camp graduate gets a VW Sailing certificate and a logbook with signed hours. Our skipper weeks are structured to standard national syllabuses so the hours count towards further licences.' }
  ]
};

if (typeof window !== 'undefined') window.VW_DEFAULTS = VW_DEFAULTS;

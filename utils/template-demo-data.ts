import { IBokunBookingStartTime } from "./interface-bokun";
import { IFrontendAvailabilitySlot, IFrontendRate, ITimeSlotForOption } from "./interface-frontend";

const R = {};

const CONTACT = {
  whatsapp: '+39 055 0123 456',
  imessage: 'hello@walksintown.com',
  email: 'hello@walksintown.com',
  phone: '+39 055 0123 456',
  hours: 'Real humans, 7 days a week · 8am–9pm CET',
  telegram: "https://t.me/"
};

const PLACES = [
  {
    label: 'Florence', sub: 'Tuscany · '
      // + walksFor('Florence').length 
      + '(666 walks demo)'
      + ' walks', city: 'Florence', kind: 'city'
  },
  { label: 'Rome', sub: 'Coming soon — join the waitlist', city: 'Rome', kind: 'city' },
  { label: 'Venice', sub: 'Coming soon — join the waitlist', city: 'Venice', kind: 'city' },
  { label: "Duomo & Brunelleschi's Dome", sub: 'Florence · opens the Duomo walk', city: 'Florence', kind: 'sight', tourId: 'florence-duomo' },
  { label: 'Uffizi Gallery', sub: 'Florence · opens the Uffizi walk', city: 'Florence', kind: 'sight', tourId: 'florence-uffizi' },
  { label: "Michelangelo's David — Accademia", sub: 'Florence · opens the David walk', city: 'Florence', kind: 'sight', tourId: 'florence-david' },
  { label: 'Ponte Vecchio & Oltrarno', sub: 'Florence · opens the Oltrarno walk', city: 'Florence', kind: 'sight', tourId: 'florence-oltrarno' },
  { label: 'Piazzale Michelangelo', sub: 'Florence · opens the sunset walk', city: 'Florence', kind: 'sight', tourId: 'florence-sunset' },
];



const img = (id: string, fallbackId: string, w: number = 800) => {
  const el = typeof document !== 'undefined' && document.querySelector('#wit-resources [data-res="' + id + '"]');
  return (el && el.getAttribute('src'))
    // || R[id] 
    || (String(fallbackId).indexOf('http') === 0 ? fallbackId : `https://images.unsplash.com/${fallbackId}?w=${w}&q=70&auto=format&fit=crop`);
};

/* Every id below is verified Florence/Italy-correct (the Pisa mix-up was the
   #1 trust issue in the cross-model review). Replace with owned brand
   photography — real guides + guests in Florence — before launch. */
const PHOTOS = {
  heroFlorence: img('heroFlorence', 'photo-1476362174823-3a23f4aa6d76', 1200), // Florence Duomo skyline, warm light
  florenceDuomo: img('florenceDuomo', 'photo-1541370976299-4d24ebbc9077'),     // Santa Maria del Fiore cityscape
  florenceCity: img('florenceCity', 'photo-1541370976299-4d24ebbc9077'),
  gallery: img('gallery', 'photo-1554907984-15263bfd63bd'),                    // old-masters gallery → Uffizi
  museum: img('museum', 'photo-1541665234574-8e72eb7cd028'),                   // visitors guided among artworks
  market: img('market', 'photo-1488459716781-31db52582fe9'),                   // artisan market → Oltrarno
  dining: img('dining', 'photo-1414235077428-338989a2e8c0'),                   // Tuscan table → food walk
  rome: img('rome', 'photo-1552832230-c0197dd311b5'),
  venice: img('venice', 'photo-1523906834658-6e24ef2386f9'),
  guides: img('guides', 'photo-1541665234574-8e72eb7cd028'),                   // about collage — guide with guests
  travelers: img('travelers', 'photo-1527631746610-bca00a040d60'),
  /* gallery photography (v7) — every id verified-loadable; resolved from the
     host registry first so the standalone bundle ships them offline. */
  gDuomoTrees: img('gDuomoTrees', 'photo-1528114039593-4366cc08227d', 700),   // Duomo through the trees
  gSunsetPano: img('gSunsetPano', 'photo-1543429257-3eb0b65d9c58', 700),      // Florence skyline at dusk
  gHills: img('gHills', 'photo-1516108317508-6788f6a160e4', 700),             // Tuscan hills, golden hour
  gFriendsGolden: img('gFriendsGolden', 'photo-1529156069898-49953e39b3ac', 700), // friends walking, low sun
  gFriendsSunset: img('gFriendsSunset', 'photo-1511632765486-a01980e01a18', 700), // group at sunset
  gWineSunset: img('gWineSunset', 'photo-1470158499416-75be9aa0c4db', 700),   // two glasses at golden hour
  gPasta: img('gPasta', 'photo-1506354666786-959d6d497f1a', 700),             // fresh pasta
  gGelato: img('gGelato', 'photo-1567206563064-6f60f40a2b57', 700),           // gelato counter
  gWineVineyard: img('gWineVineyard', 'photo-1506377247377-2a5b3b417ebb', 700), // Chianti glass over vines
  gBottega: img('gBottega', 'photo-1477763858572-cda7deaa9bc5', 700),         // family-run bottega counter
  gBread: img('gBread', 'photo-1509440159596-0249088772ff', 700),             // fresh schiacciata & bread
  gMercato: img('gMercato', 'photo-1533900298318-6b8da08a523e', 700),         // market stalls
  gCheese: img('gCheese', 'photo-1452195100486-9cc805987862', 700),           // pecorino & figs
  gSpread: img('gSpread', 'photo-1493770348161-369560ae357d', 700),           // shared table spread
};

/* Card titles follow a house style: front-loaded hook, ≤48 chars so they
   always fit two lines on every card width — no visible truncation.
   `title` is the full descriptive title used on the detail page;
   `shortTitle` is the curated card title. */

const TOURS = [
  {
    id: 'florence-classic',
    image: PHOTOS.heroFlorence,
    badge: { label: 'Three routes in one', tone: 'onImage' },
    location: 'Florence, Italy', city: 'Florence',
    rating: { score: 4.8, count: 281 },
    title: 'Florence Walking Tour: Classic, Oltrarno or Incognito Route',
    shortTitle: 'Florence: Classic, Oltrarno & Incognito',
    description: 'Discover Florence your way — choose from three curated walks, or dare to go incognito.',
    duration: '3h', price: '39', guided: true, capacity: 15,
    gallery: [PHOTOS.gDuomoTrees, PHOTOS.travelers, PHOTOS.market, PHOTOS.gSunsetPano, PHOTOS.gFriendsGolden, PHOTOS.gHills],
    highlights: [
      'Three curated routes in one ticket — Classic, Oltrarno or Incognito',
      'Licensed local guide, small group of max 15',
      'Hidden courtyards and stories most visitors walk past',
      'Relaxed 3-hour pace with time for photos and questions',
    ],
    included: [
      'Licensed local guide — small group of max 15',
      'Your choice of route — Classic, Oltrarno or Incognito',
      'Headsets included so you never miss a word',
      'Your guide\u2019s personal map of spots to keep exploring after',
    ],
    route: [
      { n: 1, geo: [43.7714, 11.2537], name: 'Piazza della Repubblica', d: 'Meet by the carousel — introductions and the plan for your route.' },
      { n: 2, top: true, geo: [43.7729, 11.2551], name: 'Duomo & Baptistery (outside)', d: 'The postcard view explained — how a wool guild built the impossible.' },
      { n: 3, top: true, geo: [43.7696, 11.2556], name: 'Piazza della Signoria', d: 'Open-air sculpture, Medici power plays and the Palazzo Vecchio.' },
      { n: 4, geo: [43.768, 11.2531], name: 'Ponte Vecchio', d: 'Goldsmiths, flood marks and the secret corridor above the shops.' },
      { n: 5, geo: [43.7701, 11.2512], name: 'Hidden lanes finish', d: 'Courtyards and side streets most visitors miss — plus tips for the rest of your day.' },
    ],
    goodToKnow: [
      'About 3 km at a relaxed pace, mostly flat — comfortable shoes help',
      'Streets, squares and courtyards only — no museum interiors on this walk',
      'Runs rain or shine; in severe weather we reschedule or refund in full',
      'Stroller-friendly route — cobbles included, steps avoided',
    ],
    meeting: {
      name: 'Piazza della Repubblica, by the carousel', photo: PHOTOS.travelers,
      address: 'Piazza della Repubblica, 50123 Florence. We send your guide\u2019s name and photo the day before — they\u2019ll greet you right here.',
      note: 'Please arrive 5 minutes early so the group can leave on time.',
    },
    category: 'history', freeCancel: true, skipLine: false, smallGroup: true,
  },
];

// Florence — the iconic, must-see headline experiences ("the walks you can't miss")
const FLORENCE_ICONS = [
  {
    id: 'florence-duomo', image: PHOTOS.florenceDuomo, icon: 'landmark',
    badge: { label: 'Best seller', tone: 'onImage', icon: 'star' },
    location: 'Florence, Italy', city: 'Florence', rating: { score: 4.9, count: 386 },
    title: "Florence Duomo Complex Tour with Brunelleschi's Dome Climb",
    shortTitle: 'Duomo Complex & Dome Climb',
    ticketing: 'day-before', participantDetails: 'names', nameLockHours: 24,
    description: 'A guided walk through the whole Cathedral complex, ending with your reserved timed climb up Brunelleschi\u2019s dome.',
    duration: '3h', price: '42', guided: true, capacity: 15,
    gallery: [PHOTOS.gSunsetPano, PHOTOS.museum, PHOTOS.heroFlorence, PHOTOS.gDuomoTrees, PHOTOS.travelers, PHOTOS.gHills],
    highlights: [
      "Reserved timed slot for Brunelleschi's Dome — all 463 steps",
      'All four Duomo monuments covered by one 3-day pass',
      'Licensed art-historian guide, group of max 15',
      'Original masterpieces up close in the Opera del Duomo Museum',
      'Golden mosaics of the Baptistery with included entry',
    ],
    options: [
      { id: 'small', name: 'Small group', note: 'Max 15 walkers', kind: 'pp', add: 0, langs: ['English'] },
      { id: 'vip', name: 'Premium small group', note: 'Max 8 walkers · extra room to ask', kind: 'pp', add: 18, cap: 8, langs: ['English', 'Italiano', 'Français'] },
      /* Private groups aren't capped at a fixed size: price steps by party size.
         tiers = [maxGuests, groupPrice] — indicative stubs; real tiers + availability
         come from ops. Parties beyond the top tier → contact us (bespoke). */
      { id: 'private', name: 'Private group', note: 'Just your party · 2.5h · priced by party size', kind: 'flat', price: 350, tiers: [[8, 350], [15, 480]], langs: ['English', 'Italiano', 'Español', 'Français'] },
    ],
    goodToKnow: [
      'Dome climb: 463 steps, no elevator — narrow passages near the top',
      'Not recommended if tight spaces or heights are hard for you',
      "Shoulders and knees covered — it's a working cathedral",
      'Large bags and backpacks are not allowed inside — free storage nearby (address in your confirmation)',
    ],
    included: [
      'Licensed local guide — Cathedral, Baptistery & Opera Museum guided visits',
      "Reserved timed entry for Brunelleschi's Dome climb",
      'Baptistery & Opera del Duomo Museum entry',
      '3-day Duomo pass — Cathedral, Crypt & included monuments',
      "Giotto's Bell Tower access with your pass (self-guided)",
      'Headsets included so you never miss a word',
    ],
    route: [
      { n: 1, geo: [43.7731, 11.256], name: 'Cathedral of Santa Maria del Fiore', d: 'Face the façade that shook a city — Gothic lines, Dante\u2019s Florence brought to life.' },
      { n: 2, top: true, geo: [43.7732, 11.2594], name: "Museo dell'Opera del Duomo", d: 'See the original masterpieces up close, away from the crowds.' },
      { n: 3, geo: [43.7731, 11.2547], name: 'Battistero di San Giovanni', d: "Look up at golden mosaics in one of Florence's oldest landmarks." },
      { n: 4, top: true, geo: [43.7734, 11.257], name: 'Cupola del Brunelleschi', d: 'Climb the legendary dome for panoramic views over Florence — reserved timed slot.' },
      { n: 5, geo: [43.7727, 11.2557], name: 'Keep exploring on your own', d: 'Your 3-day pass covers the remaining monuments, including the Bell Tower, at your pace.' },
    ],
    meeting: {
      name: 'Lindt Chocolate Shop, Firenze Duomo', photo: PHOTOS.florenceDuomo,
      address: 'Piazza del Duomo 15R, 50129 Florence. We send your guide\u2019s name and photo the day before — they\u2019ll greet you right here.',
      note: "Please arrive 5 minutes early — Dome slots are timed and can't wait.",
    },
    category: 'art', freeCancel: true, skipLine: true, smallGroup: true,
  },
  {
    id: 'florence-uffizi', image: PHOTOS.gallery, icon: 'image',
    badge: { label: 'Special access', tone: 'brand', icon: 'landmark' },
    location: 'Florence, Italy', city: 'Florence', rating: { score: 4.8, count: 412 },
    title: 'Uffizi Gallery & Vasari Corridor Guided Tour',
    shortTitle: 'Uffizi Gallery & Vasari Corridor Tour',
    description: "Botticelli, da Vinci and the Medici's secret passage — reserved timed entry, arranged in advance.",
    duration: '2h 30m', price: '59', guided: true, capacity: 9, ticketing: 'day-before', participantDetails: 'names', nameLockHours: 24,
    gallery: [PHOTOS.museum, PHOTOS.florenceDuomo, PHOTOS.gDuomoTrees, PHOTOS.gFriendsGolden, PHOTOS.gSunsetPano, PHOTOS.heroFlorence],
    highlights: [
      'Reserved timed entry — tickets arranged in advance',
      'Botticelli, da Vinci and Caravaggio with an expert guide',
      "The Medici's secret Vasari Corridor, explained",
      'Intimate group of max 9 — every question answered',
    ],
    included: [
      'Licensed art-historian guide — intimate group of max 9',
      'Reserved timed entry to the Uffizi — your timed slot booked ahead',
      'Uffizi Gallery admission',
      'Botticelli, Leonardo and Caravaggio rooms with full commentary',
      'Headsets included so you never miss a word',
    ],
    route: [
      { n: 1, top: true, geo: [43.7686, 11.2554], name: 'Piazzale degli Uffizi', d: 'Meet under the Loggia — tickets sorted, then straight to your reserved timed entrance.' },
      { n: 2, geo: [43.7683, 11.256], name: 'Botticelli rooms', d: 'Birth of Venus and Primavera — the paintings that define the Renaissance.' },
      { n: 3, geo: [43.7681, 11.2556], name: 'Leonardo & Michelangelo', d: 'The Annunciation and the Doni Tondo, decoded by your guide.' },
      { n: 4, geo: [43.7679, 11.2549], name: 'Caravaggio & the terrace', d: 'Dramatic light indoors, then the rooftop view over Ponte Vecchio.' },
      { n: 5, geo: [43.7677, 11.2537], name: 'The Vasari Corridor story', d: 'The Medici\u2019s secret passage above the city, told from the best vantage point.' },
    ],
    goodToKnow: [
      'The Uffizi is closed on Mondays — the calendar only offers open days',
      'Large bags and umbrellas go in the free cloakroom at the entrance',
      'Elevator available — tell us at booking and we\u2019ll plan a step-free visit',
      'Rooms get busy in high season; our timed entry keeps the start smooth',
    ],
    meeting: {
      name: 'Piazzale degli Uffizi, under the Loggia', photo: PHOTOS.museum,
      address: 'Piazzale degli Uffizi 6, 50122 Florence. We send your guide\u2019s name and photo the day before — they\u2019ll greet you right here.',
      note: 'Please arrive 10 minutes early — timed museum entries can\u2019t wait.',
    },
    options: [
      { id: 'small', name: 'Small group', note: 'Max 9 walkers', kind: 'pp', add: 0, langs: ['English', 'Italiano'] },
      { id: 'vip', name: 'Premium small group', note: 'Max 8 walkers · extra room to ask', kind: 'pp', add: 16, cap: 8, langs: ['English', 'Français'] },
      { id: 'private', name: 'Private group', note: 'Just your party · 2.5h · priced by party size', kind: 'flat', price: 350, tiers: [[8, 350], [15, 480]], langs: ['English', 'Italiano', 'Español', 'Français'] },
    ],
    category: 'art', freeCancel: true, skipLine: true, smallGroup: true,
  },
  {
    id: 'florence-david', image: PHOTOS.museum, icon: 'sparkles',
    location: 'Florence, Italy', city: 'Florence', rating: { score: 4.8, count: 287 },
    title: "Accademia: Michelangelo's David Guided Tour",
    ticketing: 'day-before', participantDetails: 'names', nameLockHours: 24,
    shortTitle: "Accademia: Michelangelo's David Tour",
    description: 'Stand before the David and the Prisoners with a guide who brings the marble to life.',
    duration: '1h 15m', price: '45', guided: true, capacity: 15,
    gallery: [PHOTOS.gallery, PHOTOS.gFriendsGolden, PHOTOS.heroFlorence, PHOTOS.gDuomoTrees, PHOTOS.gSunsetPano, PHOTOS.gHills],
    highlights: [
      "Stand before Michelangelo's David with an expert guide",
      'The unfinished Prisoners — marble caught mid-struggle',
      'Reserved timed entry, arranged in advance',
      'Perfect 75 minutes between lunch and sunset',
    ],
    included: [
      'Licensed guide — 75 focused minutes with Michelangelo',
      'Reserved timed entry to the Accademia — your timed slot booked ahead',
      'Accademia Gallery admission',
      'The David and the unfinished Prisoners, up close',
      'Headsets included so you never miss a word',
    ],
    route: [
      { n: 1, geo: [43.7768, 11.2589], name: 'Via Ricasoli entrance', d: 'Meet outside the Accademia — tickets ready, straight in at your slot.' },
      { n: 2, geo: [43.7771, 11.2592], name: 'Hall of the Prisoners', d: 'Four figures fighting their way out of the marble — Michelangelo mid-thought.' },
      { n: 3, top: true, geo: [43.7773, 11.2595], name: 'The David', d: 'Five metres of marble, every story and scar explained.' },
      { n: 4, geo: [43.777, 11.2597], name: 'Gipsoteca & musical instruments', d: 'Plaster casts and Medici violins most visitors walk straight past.' },
      { n: 5, geo: [43.7766, 11.2591], name: 'Stay as long as you like', d: 'Your ticket lets you linger — your guide leaves you with tips for the neighbourhood.' },
    ],
    goodToKnow: [
      'The Accademia is closed on Mondays — the calendar only offers open days',
      'Small bags only — larger backpacks go in the free lockers',
      'Fully step-free — the gallery is on one level',
      'Great with kids: short, focused and full of stories',
    ],
    meeting: {
      name: 'Via Ricasoli 58, Accademia entrance', photo: PHOTOS.gallery,
      address: 'Via Ricasoli 58-60, 50122 Florence. We send your guide\u2019s name and photo the day before — they\u2019ll greet you right here.',
      note: 'Please arrive 10 minutes early — timed museum entries can\u2019t wait.',
    },
    category: 'art', freeCancel: true, skipLine: true, smallGroup: true,
  },
];

// Florence — the rest of the catalogue ("discover more of Florence", not the icons)
const FLORENCE_MORE = [
  {
    id: 'florence-oltrarno', image: PHOTOS.market,
    badge: { label: '5% off', tone: 'success' },
    location: 'Florence, Italy', city: 'Florence', rating: { score: 4.9, count: 156 },
    title: 'Oltrarno Artisan Workshops & Hidden Streets',
    shortTitle: 'Oltrarno Artisans & Hidden Streets',
    description: 'Cross the river to the craftsmen quarter — leather, gold and stories tourists miss.',
    duration: '2h 30m', price: '40', originalPrice: '42', guided: true, capacity: 15,
    gallery: [PHOTOS.gBottega, PHOTOS.gBread, PHOTOS.gMercato, PHOTOS.gCheese, PHOTOS.travelers, PHOTOS.heroFlorence],
    highlights: [
      'Cross Ponte Vecchio into the working artisan quarter',
      'Leather, gold and paper workshops still in use',
      'Streets and stories tourists walk right past',
      '2.5 relaxed hours with a local storyteller',
    ],
    included: [
      'Local storyteller guide — small group of max 15',
      'Three working ateliers — leather, gold leaf and hand-marbled paper',
      'Meet the artisans and watch them work',
      'Headsets included so you never miss a word',
    ],
    route: [
      { n: 1, top: true, geo: [43.7676, 11.253], name: 'Ponte Vecchio, south end', d: 'Cross into the Oltrarno — goldsmiths above, river stories below.' },
      { n: 2, geo: [43.7673, 11.2513], name: 'Borgo San Jacopo', d: 'Medieval towers and workshop windows on Florence\u2019s quieter bank.' },
      { n: 3, geo: [43.7668, 11.2495], name: 'Leather atelier', d: 'A family workshop where bags are still cut and stitched by hand.' },
      { n: 4, geo: [43.7663, 11.2486], name: 'Gold-leaf & paper workshops', d: 'Gilding and marbling, done the way it\u2019s been done for centuries.' },
      { n: 5, geo: [43.7667, 11.2475], name: 'Piazza Santo Spirito', d: 'Finish in the neighbourhood\u2019s living room — aperitivo tips included.' },
    ],
    goodToKnow: [
      'Cobbled lanes at a relaxed pace, about 2.5 km — comfortable shoes help',
      'Ateliers are small working studios — we enter a few walkers at a time',
      'On Sundays some workshops rest; your guide adapts the visits',
      'Lovely light for photos in the lanes late afternoon',
    ],
    meeting: {
      name: 'Ponte Vecchio, south end (Oltrarno side)', photo: PHOTOS.heroFlorence,
      address: 'Via de\u2019 Guicciardini 1, 50125 Florence. We send your guide\u2019s name and photo the day before — they\u2019ll greet you right here.',
      note: 'Please arrive 5 minutes early so the group can leave on time.',
    },
    category: 'history', freeCancel: true, skipLine: false, smallGroup: true,
  },
  {
    id: 'florence-food',
    /* Tastings + entries are arranged by the guide on the day — ticket-delivery
       mode is per-activity ops data ('day-before' | 'guide' | default instant email). */
    ticketing: 'guide', image: PHOTOS.dining,
    badge: { label: 'Foodie favourite', tone: 'brand' },
    location: 'Florence, Italy', city: 'Florence', rating: { score: 4.9, count: 203 },
    title: 'Florence Food & Wine Tasting Walk',
    shortTitle: 'Florence Food & Wine Tasting Walk',
    description: 'Six local tastings — schiacciata, pecorino, gelato and Chianti — with a local foodie.',
    duration: '3h', price: '69', guided: true, capacity: 15,
    gallery: [PHOTOS.gPasta, PHOTOS.gGelato, PHOTOS.gMercato, PHOTOS.gWineVineyard, PHOTOS.gSpread, PHOTOS.gCheese],
    highlights: [
      'Six tastings — schiacciata, pecorino, gelato and Chianti',
      'Mercato stalls and family-run bottegas',
      'A local foodie who knows every counter by name',
      'Vegetarian-friendly on request',
    ],
    included: [
      'Six tastings — schiacciata, pecorino, salumi, pasta, gelato and Chianti',
      'Local foodie guide who knows every counter by name',
      'Mercato Centrale walk and family-run bottegas',
      'Bottled water — and enough food for a light lunch',
    ],
    route: [
      { n: 1, top: true, geo: [43.7765, 11.2531], name: 'Mercato Centrale', d: 'The city\u2019s pantry — prosciutto, pecorino and the stalls locals trust.' },
      { n: 2, geo: [43.7757, 11.2517], name: 'Schiacciata bakery', d: 'Warm from the oven — olive-oil flatbread done the Florentine way.' },
      { n: 3, geo: [43.7748, 11.2541], name: 'Historic bottega', d: 'Cheese and salumi tasting in a family-run shop, three generations in.' },
      { n: 4, geo: [43.7724, 11.2555], name: 'Artisan gelateria', d: 'Real gelato — how to spot it, then taste the proof.' },
      { n: 5, geo: [43.7706, 11.2547], name: 'Enoteca finish', d: 'A glass of Chianti Classico to toast the walk — cin cin.' },
    ],
    goodToKnow: [
      'Come hungry — six tastings add up to a light lunch',
      'Vegetarian-friendly on request — tell us when you book',
      'Allergies or intolerances? Note them at checkout and we adapt every stop',
      'Mostly standing tastings with two seated stops',
    ],
    meeting: {
      name: 'Mercato Centrale, main entrance', photo: PHOTOS.market,
      address: 'Via dell\u2019Ariento, 50123 Florence. We send your guide\u2019s name and photo the day before — they\u2019ll greet you right here.',
      note: 'Please arrive 5 minutes early — the first bakery batch waits for no one.',
    },
    category: 'food', freeCancel: true, skipLine: false, smallGroup: true,
  },
  {
    id: 'florence-sunset', image: PHOTOS.travelers,
    badge: { label: 'Evening walk', tone: 'brand' },
    location: 'Florence, Italy', city: 'Florence', rating: { score: 4.9, count: 178 },
    title: 'Sunset at Piazzale Michelangelo & Aperitivo',
    shortTitle: 'Sunset at Piazzale Michelangelo',
    description: 'End the day with the best view over Florence and a glass in hand.',
    duration: '2h', price: '42', guided: true, capacity: 15,
    gallery: [PHOTOS.gSunsetPano, PHOTOS.gWineSunset, PHOTOS.gFriendsSunset, PHOTOS.gHills, PHOTOS.gFriendsGolden, PHOTOS.heroFlorence],
    highlights: [
      'The classic view over Florence at golden hour',
      'Aperitivo with a glass of Tuscan wine included',
      'A gentle uphill walk with stories along the way',
      'Ends at the best photo spot in the city',
    ],
    included: [
      'Local guide — a gentle walk timed to the light',
      'Aperitivo at the top — Tuscan wine or a soft drink',
      'The classic panorama at golden hour, without the guesswork',
      'Photo help at the best spots — yes, they\u2019ll take yours',
    ],
    route: [
      { n: 1, geo: [43.7665, 11.2585], name: 'Ponte alle Grazie', d: 'Riverside start — the skyline warms up as we walk east.' },
      { n: 2, geo: [43.7641, 11.2646], name: 'San Niccolò gate', d: 'The old city wall and the tower that guarded it.' },
      { n: 3, geo: [43.7634, 11.2639], name: 'Rose Garden climb', d: 'A gentle zig-zag up — roses, sculptures and the first big views.' },
      { n: 4, top: true, geo: [43.7625, 11.265], name: 'Piazzale Michelangelo', d: 'The view: Duomo to Ponte Vecchio, lit gold.' },
      { n: 5, geo: [43.7621, 11.2657], name: 'Aperitivo', d: 'A glass in hand as the sun drops behind the hills — cin cin.' },
    ],
    goodToKnow: [
      'A gentle 40-metre climb on paths and wide steps — taken slowly',
      'Start time shifts with the sunset — your confirmation has the exact hour',
      'Bring a light layer; it cools quickly after sundown',
      'Soft-drink aperitivo for kids and non-drinkers',
    ],
    meeting: {
      name: 'Piazza Giuseppe Poggi, by the tower', photo: PHOTOS.gSunsetPano,
      address: 'Piazza Giuseppe Poggi, 50125 Florence. We send your guide\u2019s name and photo the day before — they\u2019ll greet you right here.',
      note: 'Please arrive 5 minutes early — we chase the light, so we leave on time.',
    },
    category: 'views', freeCancel: true, skipLine: false, smallGroup: true,
  },
];

const CITIES = [
  {
    name: 'Florence', status: 'live', label:
      // walksFor('Florence').length + 
      '66n' +
      ' walks', cta: 'Explore now', image: PHOTOS.florenceCity
  },
  { name: 'Rome', status: 'soon', label: 'Be first to walk with us', cta: 'Join waitlist', image: PHOTOS.rome },
  { name: 'Venice', status: 'soon', label: 'Be first to walk with us', cta: 'Join waitlist', image: PHOTOS.venice },
];

/* ---------- per-city catalogue ----------
   Search renders whatever is live here — activating Rome or Venice is a
   DATA-ONLY change: add its walks to CITY_CATALOG and flip its CITIES
   status to 'live'. No component edits. */
const CITY_CATALOG = {
  Florence: { featured: FLORENCE_ICONS, more: TOURS.concat(FLORENCE_MORE) },
};
/*const walksFor = (city: string) => { 
  // const c = CITY_CATALOG[city]; 
  const c = CITY_CATALOG.Florence;
  return c ? c.featured.concat(c.more) : []; };

const featuredFor = (city: string) => {
  // return ((CITY_CATALOG[city] || {}).featured) || []
  return CITY_CATALOG.Florence.featured;
};*/

/* Home "Trending" rail — all Florence, all bookable (coming-soon cities are
   never sold as trending cards; they live in the waitlist section). */
const TRENDING = [TOURS[0], FLORENCE_ICONS[0], FLORENCE_MORE[1], FLORENCE_ICONS[1], FLORENCE_MORE[2]];

// Search refine categories (quick intent filters)
/*const CATEGORIES = [
  { id: 'all', label: 'All walks', icon: 'compass' },
  { id: 'art', label: 'Art & museums', icon: 'image' },
  { id: 'history', label: 'History', icon: 'landmark' },
  { id: 'food', label: 'Food & wine', icon: 'utensils' },
  { id: 'views', label: 'Views', icon: 'mountain' },
];*/

/* ---------- Availability + honest, slot-level scarcity ----------
     Experiences are perishable and capacity-constrained (guide ratios + permit
     limits) — so spots-left is real and per time-slot, never a fake page-wide
     counter. Deterministic from tourId + day so the demo is stable. */
const DAY_MS = 86400000;
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function hash(str: string) { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; }

// Real "today" — the date rail and calendar always start from the actual
// current date (the fixed demo anchor was a launch blocker in review).
function baseToday(dateString="") { 
  const d = dateString ? new Date(dateString) : new Date(); 
  d.setHours(0, 0, 0, 0); 
  return d; 
}
function dateFor(i: number) { return new Date(baseToday().getTime() + i * DAY_MS); }
/*function nextDays(n: number) {
  const base = baseToday();
  const out = [];
  for (let i = 0; i < n; i++) {
    const d = new Date(base.getTime() + i * DAY_MS);
    console.log("date for: ", d);
    out.push({
      key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
      weekday: WEEKDAY[d.getDay()], day: d.getDate(), month: MONTH[d.getMonth()],
      isToday: i === 0, isTomorrow: i === 1, index: i,
    });
  }
  console.log("next days: ", out);
  return out;
}*/
function nextDays(n: number) {
  const base = baseToday();
  const out = [];

  for (let i = 0; i < n; i++) {
    // Create a fresh Date copy from base for each iteration
    const d = new Date(base.getTime());

    // Safely shift the calendar day forward
    d.setDate(d.getDate() + i);

    // Format YYYY-MM-DD with zero padding for clean, predictable keys
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    out.push({
      key: `${year}-${month}-${day}`,
      weekday: WEEKDAY[d.getDay()],
      day: d.getDate(),
      month: MONTH[d.getMonth()],
      isToday: i === 0,
      isTomorrow: i === 1,
      index: i,
    });
  }

  return out;
}


// Time slots for a given tour + day. Each slot carries real spotsLeft out of a
// capacity cap, so "Only N left" / "Sold out" is consistent everywhere.
function slotsFor(tourId: string, dayIndex: number) {
  // const wt = window.WIT_DATA && ALL_TOURS ? window.WIT_DATA.ALL_TOURS[tourId] : null;
  // const cap = Math.min(15, (wt && wt.capacity) || 15); // per-walk capacity within the ≤15 gate (Uffizi = 9)
  const cap = 67;
  const times = ['09:00', '10:30', '14:00', '16:30'];
  const h = hash(tourId + ':' + dayIndex);
  return times.map((time, i) => {
    const seed = (h >> (i * 3)) & 0xff;
    // weekends + popular early slots run lower
    let left = seed % (cap + 4) - 2;
    if (i === 1) left -= 3;            // 10:30 is the hero slot — tighter
    if (dayIndex === 0) left -= 4;     // today fills up
    left = Math.max(0, Math.min(cap, left));
    return { time, left, cap, soldOut: left === 0 };
  });
}

// The soonest meaningful scarcity signal for a tour (for the detail badge).
function soonestScarcity(tourId: string) {
  const now = new Date();
  for (let d = 0; d < 5; d++) {
    const s = slotsFor(tourId, d).filter(x => {
      if (x.soldOut) return false;
      if (d > 0) return true;
      const hm = x.time.split(':'); const dt = new Date(); dt.setHours(+hm[0], +hm[1], 0, 0);
      return dt > now; // a departed slot can't be scarce — keeps FOMO coherent with "Next:"
    }).sort((a, b) => a.left - b.left)[0];
    if (s && s.left <= 5) {
      const day = nextDays(5)[d];
      const when = day.isToday ? 'today' : day.isTomorrow ? 'tomorrow' : `${day.weekday} ${day.day}`;
      return { left: s.left, time: s.time, when };
    }
  }
  return null;
}

/* ---------- per-option schedules ----------
   Each experience runs its own timetable (the VIP walk departs 10:30/15:00
   while the small group leaves 09:30/11:00/…), so time slots are always per
   option — never one global grid pretending they all match. */
const OPTION_TIMES = {
  small: ['09:30', '11:00', '14:00', '16:30'],
  vip: ['10:30', '15:00'],
  private: ['09:00', '10:30', '14:00', '17:00'],
  default: ['09:00', '10:30', '14:00', '16:30'],
};
function slotsForOption(tourId: string, dayIndex: number, optId: string) {
  const times =
    // OPTION_TIMES[optId] || 
    OPTION_TIMES.default;
  // const wt = window.WIT_DATA && ALL_TOURS ? window.WIT_DATA.ALL_TOURS[tourId] : null;
  // const walkCap = Math.min(15, (wt && wt.capacity) || 15);
  const walkCap = 15;
  const cap = optId === 'vip' ? Math.min(8, walkCap) : optId === 'private' ? 1 : walkCap;
  const h = hash(tourId + ':' + (optId || 'default') + ':' + dayIndex);
  return times.map((time, i) => {
    const seed = (h >> (i * 3)) & 0xff;
    let left = seed % (cap + 4) - 2;
    if (i === 1) left -= 3;
    if (dayIndex === 0) left -= 3;
    left = Math.max(0, Math.min(cap, left));
    const hour = Number(time.split(':')[0]);
    const tag = left === 0 ? null
      : left <= Math.max(2, Math.round(cap * 0.25)) ? 'Likely to sell out'
        : hour < 10 ? 'Early — cooler & quieter'
          : hour >= 16 ? 'Golden hour' : null;
    return { time, left, cap, soldOut: left === 0, tag };
  });
}



function slotsForOptionV2(
  timesFor:IBokunBookingStartTime[], 
  availabilities:IFrontendAvailabilitySlot[],
  rate: IFrontendRate,
  tourId: string, 
  dayIndex: number, 
  optId: string
):ITimeSlotForOption[] {
  /*const times =
    // OPTION_TIMES[optId] || 
    OPTION_TIMES.default;*/
  // const wt = window.WIT_DATA && ALL_TOURS ? window.WIT_DATA.ALL_TOURS[tourId] : null;
  // const walkCap = Math.min(15, (wt && wt.capacity) || 15);
  // console.log("rate::::", rate);
  // console.log("availabilities::::", availabilities);
  if(!rate){
    return [];
  }
  const times = timesFor.filter((time) => rate.startTimeIds.includes(time.id));
  // timesFor[0].id
  // 
  const walkCap = 15;
  const cap = optId === 'vip' ? Math.min(8, walkCap) : optId === 'private' ? 1 : walkCap;
  const h = hash(tourId + ':' + (optId || 'default') + ':' + dayIndex);
  return times.map((time, i) => {
    // time.
    // const seed = (h >> (i * 3)) & 0xff;
    /*const seed = 10;
    console.log("seed::::", seed);
    let left = seed % (cap + 4) - 2;
    if (i === 1) left -= 3;
    if (dayIndex === 0) left -= 3;
    left = Math.max(0, Math.min(cap, left));*/
    const availability = availabilities.find((availability) => availability.startTimeId === time.id)
    let left = availability?.availabilityCount || 0;
    // console.log("left:::::", left, availability, availabilities);
    // const hour = Number(time.split(':')[0]);
    const hour = time.hour;
    const tag = left === 0 ? null
      : left <= Math.max(2, Math.round(cap * 0.25)) ? 'Likely to sell out'
        : hour < 10 ? 'Early — cooler & quieter'
          : hour >= 16 ? 'Golden hour' : null;
    const timeString = `${time.hour < 10 ? '0' + time.hour : time.hour}:${time.minute < 10 ? '0' + time.minute : time.minute}`;
    return { time: timeString, left, cap, soldOut: left === 0, tag, startTimeId: time.id, mins: time.minute };
  });
}
/* Options fallback for walks sold in a single format — keeps the booking
   flow uniform (date → language → group → time → guests). Group-size copy
   derives from the walk's OWN capacity — no blanket claims. */
function optionsFor(tour: any) {
  if (tour && tour.options) return tour.options;
  const cap = tour && tour.capacity;
  return [{ id: 'default', name: cap && cap <= 15 ? 'Small group' : 'Group walk', note: cap ? 'Max ' + cap + ' walkers' : 'Group size varies', kind: 'pp', add: 0, langs: ['English', 'Italiano'] }];
}
const ALL_LANGS = ['English', 'Italiano', 'Español', 'Français'];
/* Live-demand signal for the card FOMO slide — deterministic per tour + day
   so the demo is stable; production reads this from the booking backend. */
function bookedToday(tourId: string) {
  const d = baseToday();
  return 14 + (hash(tourId + ':' + d.getDate() + '-' + d.getMonth()) % 26);
}

/* Product-page teaser video — the real uploaded walk clip, resolved from the
   host registry (bundled offline); remote placeholder only as last resort. */
const VIDEO = { src: img('teaser', 'https://mdn.github.io/shared-assets/videos/flower.mp4'), label: 'Walk teaser' };


const AVAILABILITY = { nextDays, slotsFor, slotsForOption, slotsForOptionV2, soonestScarcity, bookedToday, dateFor, baseToday, cap: 15, MONTH_FULL: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };


const PROMISES = [
  { icon: 'users', title: 'Truly small groups', body: 'Max 15 walkers, always — personal, unhurried, every question answered.' },
  { icon: 'map-pin', title: 'Licensed local guides', body: 'Carefully selected storytellers who know their city inside out.' },
  { icon: 'calendar', title: 'Free 24-hour cancellation', body: 'Full refund up to 24 hours before your walk. A few named-ticket venues close earlier — always shown before you pay.' },
  { icon: 'check-circle', title: 'Book now, pay later', body: 'Reserve today for €0.00 and pay 3 days before you walk — plans stay flexible.' },
  { icon: 'ticket', title: 'Reserved timed entries', body: 'Where included, your timed entry is arranged in advance — so you know exactly when you’re going in.' },
  { icon: 'message', title: 'Human support', body: 'A real local on chat, 7 days a week — replies in minutes.' },
];



/* `mark` = the positive phrase highlighted in the on-page quotes.
   Every review is tagged with the walk it belongs to (`tour`) — a product
   page only ever shows quotes about ITS OWN walk, topped up with brand-level
   quotes (tour: null) that are true for every experience. The home wall
   keeps the curated cross-tour mix. */
const REVIEWS = [
  { tour: 'florence-duomo', name: 'Lauren P.', score: 5.0, date: 'May 2026', platform: 'tripadvisor', text: 'Giulia timed our Dome climb perfectly — reserved slot, straight up at golden hour. 463 steps and worth every single one.', mark: 'worth every single one' },
  { tour: 'florence-oltrarno', name: 'Marco R.', score: 5.0, date: 'May 2026', platform: 'gyg', text: 'Matteo walked us through the Oltrarno workshops nobody finds alone. Eight of us, no rushing — real Florence.', mark: 'no rushing — real Florence' },
  { tour: 'florence-uffizi', name: 'Sofía G.', score: 4.8, date: 'Apr 2026', platform: 'tripadvisor', text: "Booked the Uffizi walk for my parents' anniversary and Sofia arranged a little surprise at the end. They still talk about it.", mark: 'They still talk about it' },
  { tour: 'florence-duomo', name: 'Hannah W.', score: 5.0, date: 'Apr 2026', platform: 'gyg', text: 'Easy meeting point, our guide greeted us by name, and the museum stops finally made the cathedral make sense.', mark: 'made the cathedral make sense' },
  { tour: 'florence-david', name: 'Priya S.', score: 5.0, date: 'Mar 2026', platform: 'google', text: 'Our kids were glued to the stories — the David walk was the perfect length for a family afternoon.', mark: 'perfect length for a family' },
  { tour: 'florence-sunset', name: 'Tom E.', score: 4.9, date: 'Mar 2026', platform: 'klook', text: 'Sunset at Piazzale Michelangelo with an aperitivo — unhurried, personal, and the view is unreal.', mark: 'the view is unreal' },
];

/* Additional per-walk quotes (product pages only) + brand-level generics. */
const TOUR_REVIEWS = [
  { tour: 'florence-classic', name: 'Daniel K.', score: 5.0, date: 'Jun 2026', platform: 'gyg', text: 'We picked the Incognito route and saw a Florence we\u2019d never have found — tiny courtyards, artisan lanes, zero crowds.', mark: 'a Florence we\u2019d never have found' },
  { tour: 'florence-classic', name: 'Amelie R.', score: 4.9, date: 'May 2026', platform: 'tripadvisor', text: 'Three hours flew by. Fifteen of us max, every question answered, and the route genuinely felt built around what we cared about.', mark: 'built around what we cared about' },
  { tour: 'florence-classic', name: 'James O.', score: 5.0, date: 'Apr 2026', platform: 'google', text: 'Perfect first-day walk — by the end we had our bearings, a list of trattorie and tickets sorted for the rest of the trip.', mark: 'Perfect first-day walk' },
  { tour: 'florence-duomo', name: 'Elena V.', score: 4.9, date: 'Jun 2026', platform: 'klook', text: 'The reserved slot meant we walked straight past a 90-minute queue. The terracotta tiles up close — unforgettable.', mark: 'straight past a 90-minute queue' },
  { tour: 'florence-uffizi', name: 'Nina H.', score: 5.0, date: 'Jun 2026', platform: 'gyg', text: 'No queue, and Botticelli\u2019s Venus explained so well I got goosebumps. The corridor views over the Arno are a bonus.', mark: 'so well I got goosebumps' },
  { tour: 'florence-uffizi', name: 'Robert C.', score: 4.8, date: 'May 2026', platform: 'google', text: 'Skipped the ticket line entirely and the guide knew exactly which rooms to prioritise. Ideal for a first Uffizi visit.', mark: 'knew exactly which rooms to prioritise' },
  { tour: 'florence-david', name: 'Charlotte M.', score: 5.0, date: 'May 2026', platform: 'tripadvisor', text: 'Seventy-five minutes, straight in at our time slot, and the David up close is worth the trip to Florence alone.', mark: 'worth the trip to Florence alone' },
  { tour: 'florence-david', name: 'Andrés L.', score: 4.9, date: 'Apr 2026', platform: 'klook', text: 'The unfinished Prisoners were the surprise highlight — our guide made the marble feel alive. Great pace, no filler.', mark: 'made the marble feel alive' },
  { tour: 'florence-oltrarno', name: 'Grace T.', score: 4.9, date: 'Jun 2026', platform: 'tripadvisor', text: 'Watched a goldsmith at work two minutes from Ponte Vecchio. Small group, slow pace, and shops we\u2019d never have dared enter alone.', mark: 'shops we\u2019d never have dared enter alone' },
  { tour: 'florence-oltrarno', name: 'Paulo F.', score: 5.0, date: 'Mar 2026', platform: 'google', text: 'The paper-marbling workshop was magic. This is the Florence locals actually live in — cross the river, it\u2019s worth it.', mark: 'the Florence locals actually live in' },
  { tour: 'florence-food', name: 'Yuki S.', score: 5.0, date: 'Jun 2026', platform: 'gyg', text: 'Six tastings and every single one earned its place — the pecorino with honey is still on my mind. Come hungry.', mark: 'every single one earned its place' },
  { tour: 'florence-food', name: 'Ben A.', score: 4.9, date: 'May 2026', platform: 'tripadvisor', text: 'The Mercato stalls with someone who knows the vendors by name is a different experience. The Chianti pour was generous.', mark: 'knows the vendors by name' },
  { tour: 'florence-food', name: 'Martina D.', score: 5.0, date: 'Apr 2026', platform: 'klook', text: 'Schiacciata, gelato, wine — three hours of eating our way through the centre and we skipped dinner after. Worth every euro.', mark: 'eating our way through the centre' },
  { tour: 'florence-sunset', name: 'Claire B.', score: 5.0, date: 'Jun 2026', platform: 'gyg', text: 'We hit Piazzale Michelangelo exactly at golden hour, glass of Tuscan red in hand. The whole city glows — bring your camera.', mark: 'exactly at golden hour' },
  { tour: 'florence-sunset', name: 'Stefan W.', score: 4.8, date: 'May 2026', platform: 'google', text: 'An easy evening climb, stories the whole way up, and an aperitivo spot we\u2019d never have found ourselves.', mark: 'an aperitivo spot we\u2019d never have found' },
  { tour: null, name: 'Olivia N.', score: 5.0, date: 'Jun 2026', platform: 'tripadvisor', text: 'Booking to meeting point to the walk itself — seamless. Our guide was waiting exactly where the app said, name sign and all.', mark: 'exactly where the app said' },
  { tour: null, name: 'Henrik J.', score: 4.9, date: 'May 2026', platform: 'gyg', text: 'Plans changed and support moved our date in minutes — no fees, a real human on chat. Rare these days.', mark: 'a real human on chat' },
];
// const ALL_REVIEWS = REVIEWS.concat(TOUR_REVIEWS);

const PLATFORMS = [
  { id: 'tripadvisor', name: 'Tripadvisor', score: 4.9, count: 980, color: '#00805A', label: 'Excellent', url: 'https://www.tripadvisor.com' },
  { id: 'gyg', name: 'GetYourGuide', score: 4.8, count: 620, color: '#E64A2E', label: 'Exceptional', url: 'https://www.getyourguide.com' },
  { id: 'google', name: 'Google', score: 4.7, count: 240, color: '#1A73E8', label: 'Loved', url: 'https://maps.google.com' },
  { id: 'klook', name: 'Klook', score: 4.8, count: 90, color: '#FF5B00', label: 'Top rated', url: 'https://www.klook.com' },
];


const FAQ = [
  { q: 'What if it rains?', a: 'Walks run rain or shine — Florence is lovely in a drizzle. In severe weather we reschedule or refund in full, your choice.' },
  { q: 'Are your guides licensed?', a: 'Yes — every walk is led by a licensed local guide. It\u2019s the law in Italy, and our standard.' },
  { q: 'Are entry tickets included?', a: 'When a sight is part of your walk, reserved timed entry is included and listed under “What’s included” — no surprises at the door.' },
  { q: 'Where do walks start?', a: 'Every walk lists an exact meeting point with a map link. We send your guide\u2019s name and photo the day before — arrive 5 minutes early and they\u2019ll greet you there.' },
  { q: 'Can I bring children?', a: 'Absolutely: kids 3–12 join at 50% off and under-3s walk free. Just note the Dome climb\u2019s 463 steps before booking it with little ones.' },
  { q: 'Can I cancel or reschedule?', a: 'Yes. Free cancellation up to 24 hours before your walk is the standard on every experience — cancel by then for a full, automatic refund, or move your date from My trips in two taps. The only exceptions are venue-driven: a few named-ticket venues confirm names earlier and cancellation closes then — always shown before you pay. Walks starting the same day are non-refundable once confirmed.' },
  { q: 'When will I receive my tickets?', a: 'Most walks send mobile tickets instantly. Walks with timed venue entry (the Duomo complex, the Uffizi, the Accademia) use named tickets we issue the day before your walk — your booking itself is confirmed the moment you book. The venue requires each walker’s details before tickets can be issued, so we collect them right after you book — your tickets are confirmed once they’re in, and later changes are on request where the venue allows.' },
  { q: 'Is the Dome climb guided, and how hard is it?', a: 'A licensed guide leads the whole Cathedral complex; the 463-step climb itself is self-guided at your reserved time — no elevator, narrow historic passages, and it takes most guests 45–60 minutes up and down.' },
  { q: 'Can I book a private or custom experience?', a: 'Most of our published walks can be booked privately — choose the private group at booking. For fully tailor-made days — Tuscany, Amalfi, special access, celebrations — see Private & Bespoke and tell us what you imagine.' },
];

/*export const FILTERS = [
  { id: 'cancel', label: 'Free cancellation', icon: 'calendar' },
  { id: 'top', label: 'Top rated 4.8+', icon: 'star' },
  { id: 'skip', label: 'Reserved entry', icon: 'ticket' },
  { id: 'small', label: 'Small group', icon: 'users' },
];*/

const GUIDES = [
  { name: 'Giulia Benedetti', role: 'Renaissance art historian', city: 'Florence', tours: '1,200+ walks', languages: 'IT · EN · FR' },
  { name: 'Matteo Conti', role: 'Florence history specialist', city: 'Florence', tours: '980+ walks', languages: 'IT · EN · ES' },
  { name: 'Sofia Marchetti', role: 'Food & wine storyteller', city: 'Florence', tours: '760+ walks', languages: 'IT · EN · DE' },
];

const USER = {
  name: 'Emma Bennett',
  email: 'emma.bennett@email.com',
  phone: '+44 7700 900123',
  since: 'Member since 2024',
  saved: { card: 'Visa · 4242', traveler: '2 Adults, 1 Child' },
};

const BOOKINGS = {
  upcoming: [
    /* dayIdx/time/optionId locate the departure; seatsLeft = extra seats still open on it (ops snapshot — live engine in production). Duomo tomorrow is SOLD OUT to demo the availability-gated party increase. */
    { ref: 'WIT-WAL-85953072', tourId: 'florence-duomo', date: `20 Oct, 2025 · 9:30 AM`, dayIdx: 1, time: '09:30', optionId: 'small', seatsLeft: 0, party: '2 Adults, 1 Child', status: 'Confirmed' },
    { ref: 'WIT-WAL-85954842', tourId: 'florence-uffizi', date: `23 Oct, 2025 · 11:00 AM`, dayIdx: 4, time: '11:00', optionId: 'small', seatsLeft: 2, party: '2 Adults', status: 'Reserved', due: '€118.00', payBy: `20 Oct, 2025` },
  ],
  past: [
    { ref: 'WIT-WAL-77410028', tourId: 'florence-food', date: 'Oct 12, 2025', party: '2 Adults', status: 'Completed', reviewed: true },
    { ref: 'WIT-WAL-69820114', tourId: 'florence-oltrarno', date: 'Jun 03, 2025', party: '2 Adults', status: 'Completed', reviewed: false },
  ],
};

const STATS = [
  { value: '140', label: 'smiles this week' },
  { value: '65', label: 'walks last month' },
  { value: '4,400+', label: 'total guests' },
];

const ORG = {
  name: 'Walks in Town',
  tagline: 'Every mile, every smile',
  url: 'https://www.walksintown.com',
  logo: 'https://www.walksintown.com/logo-wordmark.png',
  description: 'Small-group walking tours of Italy led by local guides who turn a city into a story. Public small-group walks never exceed 15 walkers; reserved entries to major sights where included, free cancellation up to 24 hours before every walk as standard, and private or bespoke arrangements on request.',
  foundingLocation: 'Florence, Italy',
  sameAs: ['https://www.tripadvisor.com', 'https://www.instagram.com', 'https://www.facebook.com'],
  aggregate: { score: 4.8, count: 1930 },
  guests: 4400,
  priceRange: '€39–€69',
  cities: ['Florence'],
  comingSoon: ['Rome', 'Venice'],
};

const ADDONS = [
  {
    id: 'guide', icon: 'user', price: 350, unit: 'per group', minLeadHours: 6,
    title: 'Add a private guide',
    body: 'Your own licensed expert for a 2.5-hour private walk — just your group, at your pace. Confirmed instantly with your booking.',
    tag: 'Most loved',
  },
];

/*const PREFS = {
    get() { try { return Object.assign({}, autoPrefs(), JSON.parse(localStorage.getItem('WIT_PREFS')) || {}); } catch (e) { return autoPrefs(); } },
    set(k:any, v:any) { const n = Object.assign({}, this.get(), { [k]: v }); try { localStorage.setItem('WIT_PREFS', JSON.stringify(n)); } catch (e) {} try { window.dispatchEvent(new CustomEvent('wit:prefs', { detail: n })); } catch (e) {} return n; },
  };*/

const CUR = {
    LIST: [{ id: 'EUR €', sym: '€', rate: 1 }, { id: 'USD $', sym: '$', rate: 1.09 }, { id: 'GBP £', sym: '£', rate: 0.84 }],
    cur() { 
      // const id = PREFS.get().cur || 'EUR €'; 
      const id = 'EUR €';
      return this.LIST.filter(c => c.id === id)[0] || this.LIST[0]; 
    },
    eur() { return this.cur().rate === 1; },
    sym() { return this.cur().sym; },
    amt(x:any) { return Math.round(parseFloat(x) * this.cur().rate); },
    fmt(x:any, dec:number=2) { const c = this.cur(); const v = parseFloat(x) * c.rate; return c.sym + (dec != null ? v.toFixed(dec) : v.toFixed(2).replace(/\.00$/, '')); },
    fmt2(x:any) { return this.cur().sym + (parseFloat(x) * this.cur().rate).toFixed(2); },
  };

  const PRICING = {
    childFactor: 0.5, adultAge: '13+', childAge: '3\u201312', infantAge: 'Under 3',
    /*unit(price:any) {
      const adult = Number(String(price).replace(/[^0-9.]/g, '')) || 0;
      return { adult, child: Math.round(adult * 50) / 100 };
    },*/
    /*breakdown(price:any, counts:any) {
      const { adult, child } = this.unit(price);
      const a = (counts && counts.adults) || 0, c = (counts && counts.children) || 0, n = (counts && counts.infants) || 0;
      const lines = [];
      if (a) lines.push({ label: a + ' \u00d7 Adult (13+)', amount: adult * a });
      if (c) lines.push({ label: c + ' \u00d7 Child (3\u201312)', amount: child * c });
      if (n) lines.push({ label: n + ' \u00d7 Infant (under 3)', amount: 0, free: true });
      return { adult, child, lines, total: adult * a + child * c };
    },*/
  };

export const WIT_DATA = {
  CONTACT,
  PLACES,
  AVAILABILITY,
  CITIES,
  VIDEO,
  TRENDING,
  TOURS,
  FLORENCE_ICONS,
  PHOTOS,
  PROMISES,
  REVIEWS,
  TOUR_REVIEWS,
  PLATFORMS,
  FAQ,
  // CATEGORIES,
  // FILTERS,
  GUIDES,
  USER,
  BOOKINGS,
  CITY_CATALOG,
  STATS,
  ORG,
  ADDONS,
  CUR,
  PRICING
  // ALL_TOURS
}
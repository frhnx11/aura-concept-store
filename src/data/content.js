// Editorial content: collections, films (video commerce), technology.

export const COLLECTIONS = [
  {
    id: 'fog-line',
    name: 'Fog Line',
    season: 'AW26 — Chapter 01',
    kicker: 'Rain · Wind · Low cloud',
    hero: 'forest-fog',
    film: 'film-fog-ridge',
    editorial: ['ed-forest-back', 'ed-hood-mtn', 'forest-valley', 'ed-man-mask'],
    intro:
      'Where the treeline dissolves into cloud. Fog Line is our weather system: taped three-layer shells, grid fleece and softshell built for days when the forecast is simply "wet".',
    conditions: [['Temperature', '2°C to 14°C'], ['Precipitation', 'Sustained rain'], ['Wind', 'Up to 60 km/h'], ['Terrain', 'Forest, ridge, scree']],
  },
  {
    id: 'summit-down',
    name: 'Summit Down',
    season: 'AW26 — Chapter 02',
    kicker: 'Snow · Altitude · Deep cold',
    hero: 'peak-clouds',
    film: 'film-snow-ridge',
    editorial: ['ed-man-snow', 'p-ridgeline-down-0', 'peak-dark', 'ed-rain-snow'],
    intro:
      'Above the snowline every gram must earn its place. Summit Down pairs 800-fill insulation with sculptural volumes — warmth engineered for the summit push and the long wait at base camp.',
    conditions: [['Temperature', '−30°C to 0°C'], ['Precipitation', 'Snow, spindrift'], ['Wind', 'Up to 90 km/h'], ['Terrain', 'Glacier, col, summit']],
  },
  {
    id: 'treeline',
    name: 'Treeline',
    season: 'AW26 — Chapter 03',
    kicker: 'Layering · Movement · Camp',
    hero: 'forest-mist',
    film: 'film-fog-hiker',
    editorial: ['ed-woman-rocks', 'p-treeline-fleece-0', 'land-forest-silhouette', 'ed-man-forest'],
    intro:
      'The layering system for everything between the trailhead and the tree limit. Merino, high-pile fleece and ripstop — pieces that breathe on the climb and hold warmth at camp.',
    conditions: [['Temperature', '−5°C to 18°C'], ['Precipitation', 'Showers'], ['Wind', 'Variable'], ['Terrain', 'Forest, trail, camp']],
  },
];

export const getCollection = (id) => COLLECTIONS.find((c) => c.id === id);

// Shoppable films. Tags are positioned in % of the frame; they link to PDPs.
export const FILMS = [
  {
    id: 'vv-puffer-trio',
    title: 'Whiteout',
    caption: 'Three volumes of down on open snow.',
    tags: [
      { product: 'ridgeline-down', x: 50, y: 42 },
      { product: 'storm-parka', x: 22, y: 48 },
      { product: 'glacier-vest', x: 78, y: 46 },
    ],
  },
  {
    id: 'vv-rain',
    title: 'Downpour',
    caption: 'The Storm Shell in a forest downpour.',
    tags: [{ product: 'summit-shell', x: 40, y: 40 }, { product: 'traverse-trousers', x: 46, y: 78 }],
  },
  {
    id: 'vv-hooded',
    title: 'Cold Front',
    caption: 'Hood up, wind on the back.',
    tags: [{ product: 'storm-parka', x: 52, y: 40 }, { product: 'terrain-cargo', x: 52, y: 80 }],
  },
  {
    id: 'vv-backpack',
    title: 'The Approach',
    caption: 'Dry grass, long miles, a stripped pack.',
    tags: [{ product: 'approach-pack', x: 50, y: 30 }, { product: 'traverse-trousers', x: 50, y: 70 }],
  },
  {
    id: 'vv-tan-puffer',
    title: 'Concrete Valley',
    caption: 'Down, after the mountain.',
    tags: [{ product: 'ridgeline-down', x: 40, y: 42 }, { product: 'terrain-cargo', x: 45, y: 75 }],
  },
  {
    id: 'vv-beanie',
    title: 'Grey Morning',
    caption: 'Merino rib on a damp walk to work.',
    tags: [{ product: 'ridge-beanie', x: 52, y: 26 }, { product: 'glacier-vest', x: 52, y: 70 }],
  },
];

export const FABRIC_FILMS = [
  { id: 'vv-knit', title: 'Knit structure', caption: 'Merino rib under macro.' , product: 'treeline-fleece' },
  { id: 'vv-cut', title: 'Pattern cut', caption: 'Every panel cut to move.', product: 'summit-shell' },
  { id: 'vv-sew', title: 'Seam taping', caption: '13 mm micro-tape, every seam.', product: 'summit-shell' },
];

export const TECH = [
  {
    code: 'AURA-SHELL 3L',
    title: 'Storm membrane',
    body: 'A PFC-free waterproof membrane bonded between a recycled ripstop face and a tricot backer. 28,000 mm waterproof, 25,000 g breathable.',
    stat: '28K', statLabel: 'mm waterproof', image: 'drops-black',
  },
  {
    code: 'THERMALOFT',
    title: 'Insulation that stays warm wet',
    body: 'Recycled synthetic clusters mapped alongside 800-fill down where moisture collects, so warmth never collapses in the cold-wet.',
    stat: '800', statLabel: 'fill power', image: 'tex-drape',
  },
  {
    code: 'GRIDVENT',
    title: 'Breathing mid layers',
    body: 'Grid channels and high-pile structures that trap still air at rest and dump heat on the climb — regulating instead of overheating.',
    stat: '5/5', statLabel: 'breathability', image: 'tex-mesh',
  },
  {
    code: 'TERRAIN CUT',
    title: 'Articulated for movement',
    body: 'Pre-shaped elbows and knees, gusseted crotches and dropped hems, refined on rock and in snow until nothing pulls on a high step.',
    stat: '4-way', statLabel: 'stretch', image: 'tex-dark',
  },
];

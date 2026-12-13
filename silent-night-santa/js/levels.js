// Data-driven neighborhood with 10 escalating houses (6 single-story + 4 multi-story).
// Multi-story houses define a `floors` array; single-story houses are normalized cleanly via getHouseFloors().

export const HOUSES = [
  // =========================================================================
  // HOUSE #1: EASY (1 Floor) — Cozy Pine Cabin
  // =========================================================================
  {
    id: 'house-1',
    number: 1,
    name: 'Cozy Pine Cabin',
    difficulty: 'Easy',
    badgeColor: 'easy',
    stories: 1,
    description: 'A quiet one-room cabin with creaky planks, warm cookies & milk, and a carrot for the reindeer.',
    hazardTags: ['Creaky Boards'],
    rewardSummary: '3 Gifts • 1 Cookie • 1 Milk • 1 Carrot',
    width: 14,
    depth: 10,
    wallHeight: 3.1,
    presentsRequired: 3,
    floorTint: 0x6e472d,

    fireplace: {
      x: -4.6,
      z: -4.45,
      exitZone: { x: -4.6, z: -3.45, radius: 1.25 },
      spawn: { x: -4.6, z: -3.1 },
    },
    tree: {
      x: 5.1,
      z: 2.55,
      deliverRadius: 1.95,
      collider: { x: 5.1, z: 2.55, w: 1.45, d: 1.45 },
    },
    residents: [{ id: 'res-1', bedX: 4.5, bedZ: -3.25, w: 2.6, d: 1.9 }],
    rugs: [
      { x: -4.6, z: -1.8, w: 3.0, d: 2.2, style: 'red' },
      { x: -0.6, z: 2.35, w: 4.4, d: 2.2, style: 'green' },
      { x: 4.8, z: 2.4, w: 2.8, d: 2.6, style: 'red' },
    ],
    creakyBoards: [
      { id: 'c1', x: -1.35, z: -2.15, w: 1.7, d: 1.15 },
      { id: 'c2', x: 0.75, z: -1.35, w: 1.85, d: 1.1 },
      { id: 'c3', x: 2.35, z: -0.1, w: 1.55, d: 1.3 },
      { id: 'c4', x: -3.8, z: 1.35, w: 1.55, d: 1.1 },
      { id: 'c5', x: 2.55, z: 2.45, w: 1.35, d: 1.45 },
    ],
    legoPatches: [],
    wrappingPaper: [],
    items: [
      { id: 'h1-cookie', type: 'cookie', x: -0.55, z: -3.45 },
      { id: 'h1-milk', type: 'milk', x: -2.3, z: 2.95 },
      { id: 'h1-carrot', type: 'carrot', x: 5.4, z: -0.45 },
    ],
    hideSpots: [{ id: 'hide-1', x: -4.2, z: 0.65, radius: 1.15, label: 'Armchair' }],
    entities: [],
    furniture: [
      { type: 'fireplaceCollider', x: -4.6, z: -4.45, w: 2.5, d: 1.0 },
      { type: 'bedCollider', x: 4.5, z: -3.25, w: 2.6, d: 1.9 },
      { type: 'nightstand', x: 2.65, z: -3.85, w: 0.85, d: 0.85 },
      { type: 'table', x: -0.6, z: 2.35, w: 2.2, d: 1.15 },
      { type: 'armchair', x: -5.35, z: 0.5, w: 1.35, d: 1.35, rotY: 0.55 },
      { type: 'bookshelf', x: 1.6, z: -3.95, w: 0.55, d: 2.0 },
      { type: 'sideTable', x: -5.5, z: 3.55, w: 1.1, d: 1.1 },
      { type: 'firewood', x: -2.75, z: -4.3, w: 1.0, d: 0.7 },
    ],
    windows: [
      { wall: 'back', offset: -0.8, width: 2.2, height: 1.35 },
      { wall: 'left', offset: 1.6, width: 1.9, height: 1.3 },
    ],
  },

  // =========================================================================
  // HOUSE #2: MEDIUM (1 Floor) — Maple Street Cottage
  // =========================================================================
  {
    id: 'house-2',
    number: 2,
    name: 'Maple Street Cottage',
    difficulty: 'Medium',
    badgeColor: 'medium',
    stories: 1,
    description: 'Suburban family home. Watch your step around scattered LEGO bricks and a sleeping family dog!',
    hazardTags: ['LEGO Bricks', 'Sleeping Dog', 'Creaky Boards'],
    rewardSummary: '4 Gifts • 1 Cookie • 1 Milk • 2 Carrots',
    width: 15,
    depth: 11,
    wallHeight: 3.1,
    presentsRequired: 4,
    floorTint: 0x7a5133,

    fireplace: {
      x: -5.1,
      z: -4.95,
      exitZone: { x: -5.1, z: -3.9, radius: 1.25 },
      spawn: { x: -5.1, z: -3.55 },
    },
    tree: {
      x: 5.5,
      z: 3.1,
      deliverRadius: 1.95,
      collider: { x: 5.5, z: 3.1, w: 1.45, d: 1.45 },
    },
    residents: [{ id: 'res-2', bedX: 5.1, bedZ: -3.6, w: 2.6, d: 1.9 }],
    rugs: [
      { x: -5.0, z: -2.3, w: 3.0, d: 2.1, style: 'blue' },
      { x: -4.8, z: 3.1, w: 3.4, d: 2.3, style: 'red' },
      { x: 5.3, z: 3.0, w: 2.9, d: 2.6, style: 'green' },
    ],
    creakyBoards: [
      { id: 'h2-c1', x: -1.4, z: -2.5, w: 1.7, d: 1.1 },
      { id: 'h2-c2', x: 1.6, z: -0.9, w: 1.65, d: 1.15 },
      { id: 'h2-c3', x: -1.2, z: 3.55, w: 1.8, d: 1.1 },
    ],
    legoPatches: [
      { id: 'h2-lego1', x: -2.8, z: 0.75, w: 1.35, d: 1.15 },
      { id: 'h2-lego2', x: 2.45, z: 2.9, w: 1.35, d: 1.2 },
      { id: 'h2-lego3', x: 0.25, z: -0.5, w: 1.2, d: 1.1 },
    ],
    wrappingPaper: [{ id: 'h2-wrap1', x: 3.3, z: 1.05, w: 1.45, d: 1.15 }],
    items: [
      { id: 'h2-cookie', type: 'cookie', x: 1.05, z: -4.15 },
      { id: 'h2-milk', type: 'milk', x: -2.6, z: 3.85 },
      { id: 'h2-carrot1', type: 'carrot', x: -5.8, z: 1.8 },
      { id: 'h2-carrot2', type: 'carrot', x: 5.8, z: -0.4 },
    ],
    hideSpots: [
      { id: 'h2-hide1', x: -5.1, z: -0.1, radius: 1.15, label: 'Armchair' },
      { id: 'h2-hide2', x: 1.4, z: 1.1, radius: 1.15, label: 'Sofa' },
    ],
    entities: [{ id: 'h2-dog', type: 'dog', x: 0.2, z: 1.55 }],
    furniture: [
      { type: 'fireplaceCollider', x: -5.1, z: -4.95, w: 2.5, d: 1.0 },
      { type: 'bedCollider', x: 5.1, z: -3.6, w: 2.6, d: 1.9 },
      { type: 'nightstand', x: 3.25, z: -4.2, w: 0.85, d: 0.85 },
      { type: 'bookshelf', x: 2.15, z: -4.3, w: 0.55, d: 2.1 },
      { type: 'armchair', x: -6.1, z: -0.2, w: 1.35, d: 1.35, rotY: 1.2 },
      { type: 'table', x: -4.8, z: 3.55, w: 2.0, d: 1.1 },
      { type: 'sofa', x: 0.2, z: -2.95, w: 2.4, d: 1.05, rotY: 0 },
      { type: 'firewood', x: -3.2, z: -4.8, w: 1.0, d: 0.7 },
    ],
    windows: [
      { wall: 'back', offset: -1.2, width: 2.3, height: 1.35 },
      { wall: 'left', offset: 2.0, width: 2.0, height: 1.3 },
    ],
  },

  // =========================================================================
  // HOUSE #3: TRICKY (1 Floor) — Oakwood Loft
  // =========================================================================
  {
    id: 'house-3',
    number: 3,
    name: 'Oakwood Loft',
    difficulty: 'Tricky',
    badgeColor: 'tricky',
    stories: 1,
    description: 'A sneaky kid sweeps a flashlight across the hardwood loft, and a curious cat follows noisy footsteps!',
    hazardTags: ['Flashlight Kid', 'Curious Cat', 'Wrapping Paper'],
    rewardSummary: '4 Gifts • 2 Cookies • 1 Milk • 2 Carrots',
    width: 16,
    depth: 11,
    wallHeight: 3.1,
    presentsRequired: 4,
    floorTint: 0x5c3c28,

    fireplace: {
      x: -5.6,
      z: -4.95,
      exitZone: { x: -5.6, z: -3.9, radius: 1.25 },
      spawn: { x: -5.6, z: -3.55 },
    },
    tree: {
      x: 6.0,
      z: 3.1,
      deliverRadius: 1.95,
      collider: { x: 6.0, z: 3.1, w: 1.45, d: 1.45 },
    },
    residents: [{ id: 'res-3', bedX: 5.6, bedZ: -3.65, w: 2.6, d: 1.9 }],
    rugs: [
      { x: -5.5, z: -2.2, w: 2.9, d: 2.1, style: 'red' },
      { x: 0.2, z: 3.3, w: 4.5, d: 2.1, style: 'blue' },
      { x: 5.8, z: 3.0, w: 2.8, d: 2.6, style: 'red' },
    ],
    creakyBoards: [
      { id: 'h3-c1', x: -2.4, z: -2.2, w: 1.7, d: 1.15 },
      { id: 'h3-c2', x: 2.5, z: -1.4, w: 1.7, d: 1.1 },
      { id: 'h3-c3', x: -2.5, z: 2.8, w: 1.65, d: 1.15 },
    ],
    legoPatches: [{ id: 'h3-lego1', x: -4.3, z: 1.2, w: 1.3, d: 1.1 }],
    wrappingPaper: [
      { id: 'h3-wrap1', x: 3.6, z: 2.75, w: 1.55, d: 1.35 },
      { id: 'h3-wrap2', x: 0.4, z: 0.65, w: 1.6, d: 1.2 },
    ],
    items: [
      { id: 'h3-cookie1', type: 'cookie', x: -0.2, z: -3.5 },
      { id: 'h3-cookie2', type: 'cookie', x: 6.1, z: -0.45 },
      { id: 'h3-milk', type: 'milk', x: 0.2, z: 4.2 },
      { id: 'h3-carrot1', type: 'carrot', x: -6.4, z: 3.8 },
      { id: 'h3-carrot2', type: 'carrot', x: 3.2, z: -3.5 },
    ],
    hideSpots: [
      { id: 'h3-hide1', x: -1.9, z: 0.2, radius: 1.2, label: 'Bookshelf' },
      { id: 'h3-hide2', x: 3.4, z: 0.5, radius: 1.2, label: 'Armchair' },
    ],
    entities: [
      { id: 'h3-kid', type: 'kid', x: 0.2, z: -4.7, baseAngle: Math.PI / 2, sweepArc: 0.88, sweepSpeed: 0.72, range: 5.4, halfCone: 0.34 },
      { id: 'h3-cat', type: 'cat', x: -2.8, z: 1.4 },
    ],
    furniture: [
      { type: 'fireplaceCollider', x: -5.6, z: -4.95, w: 2.5, d: 1.0 },
      { type: 'bedCollider', x: 5.6, z: -3.65, w: 2.6, d: 1.9 },
      { type: 'nightstand', x: 3.75, z: -4.2, w: 0.85, d: 0.85 },
      { type: 'bookshelf', x: -2.0, z: -0.1, w: 0.55, d: 2.1 },
      { type: 'table', x: 0.2, z: 2.55, w: 2.3, d: 1.1 },
      { type: 'armchair', x: 4.15, z: 0.35, w: 1.35, d: 1.35, rotY: -1.1 },
      { type: 'sideTable', x: -6.4, z: 2.0, w: 1.1, d: 1.1 },
      { type: 'firewood', x: -3.7, z: -4.8, w: 1.0, d: 0.7 },
    ],
    windows: [
      { wall: 'back', offset: -2.2, width: 2.1, height: 1.35 },
      { wall: 'back', offset: 2.0, width: 2.1, height: 1.35 },
      { wall: 'left', offset: 0.5, width: 2.0, height: 1.3 },
    ],
  },

  // =========================================================================
  // HOUSE #4: HARD (1 Floor) — Frost Manor
  // =========================================================================
  {
    id: 'house-4',
    number: 4,
    name: 'Frost Manor',
    difficulty: 'Hard',
    badgeColor: 'hard',
    stories: 1,
    description: 'Winter manor! Dodge a patrolling robot vacuum, flashlight kid, sleeping guard dog, and LEGOs.',
    hazardTags: ['Robot Vacuum', 'Flashlight Kid', 'Sleeping Dog', 'LEGOs'],
    rewardSummary: '5 Gifts • 2 Cookies • 2 Milk • 3 Carrots',
    width: 17,
    depth: 12,
    wallHeight: 3.2,
    presentsRequired: 5,
    floorTint: 0x52372a,

    fireplace: {
      x: -6.1,
      z: -5.45,
      exitZone: { x: -6.1, z: -4.35, radius: 1.3 },
      spawn: { x: -6.1, z: -4.0 },
    },
    tree: {
      x: 6.4,
      z: 3.55,
      deliverRadius: 2.0,
      collider: { x: 6.4, z: 3.55, w: 1.45, d: 1.45 },
    },
    residents: [{ id: 'res-4', bedX: 6.0, bedZ: -4.1, w: 2.6, d: 1.9 }],
    rugs: [
      { x: -6.0, z: -2.7, w: 3.0, d: 2.2, style: 'red' },
      { x: -4.8, z: 3.8, w: 3.6, d: 2.2, style: 'green' },
      { x: 6.2, z: 3.4, w: 3.0, d: 2.7, style: 'red' },
    ],
    creakyBoards: [
      { id: 'h4-c1', x: -2.6, z: -2.8, w: 1.75, d: 1.1 },
      { id: 'h4-c2', x: 1.9, z: -1.8, w: 1.75, d: 1.1 },
      { id: 'h4-c3', x: 3.3, z: 3.45, w: 1.6, d: 1.3 },
    ],
    legoPatches: [
      { id: 'h4-lego1', x: -5.5, z: 1.15, w: 1.35, d: 1.15 },
      { id: 'h4-lego2', x: -0.6, z: 3.85, w: 1.35, d: 1.15 },
    ],
    wrappingPaper: [
      { id: 'h4-wrap1', x: 4.2, z: 1.05, w: 1.55, d: 1.25 },
      { id: 'h4-wrap2', x: -2.4, z: 1.9, w: 1.5, d: 1.15 },
    ],
    items: [
      { id: 'h4-cookie1', type: 'cookie', x: -1.2, z: -4.2 },
      { id: 'h4-cookie2', type: 'cookie', x: 6.5, z: -0.8 },
      { id: 'h4-milk1', type: 'milk', x: -5.1, z: 4.55 },
      { id: 'h4-milk2', type: 'milk', x: 2.6, z: 4.65 },
      { id: 'h4-carrot1', type: 'carrot', x: -7.1, z: 2.5 },
      { id: 'h4-carrot2', type: 'carrot', x: 3.2, z: -4.0 },
      { id: 'h4-carrot3', type: 'carrot', x: 1.05, z: -0.35 },
    ],
    hideSpots: [
      { id: 'h4-hide1', x: -3.2, z: -0.3, radius: 1.2, label: 'Sofa' },
      { id: 'h4-hide2', x: 2.2, z: 0.8, radius: 1.2, label: 'Armchair' },
    ],
    entities: [
      { id: 'h4-kid', type: 'kid', x: 0.5, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 0.96, sweepSpeed: 0.82, range: 5.8, halfCone: 0.34 },
      { id: 'h4-dog', type: 'dog', x: 4.4, z: -0.85 },
      {
        id: 'h4-vacuum',
        type: 'vacuum',
        waypoints: [
          { x: -2.35, z: 2.35 },
          { x: 1.25, z: 2.35 },
          { x: 1.25, z: -0.1 },
          { x: -2.35, z: -0.1 },
        ],
        speed: 2.15,
      },
    ],
    furniture: [
      { type: 'fireplaceCollider', x: -6.1, z: -5.45, w: 2.5, d: 1.0 },
      { type: 'bedCollider', x: 6.0, z: -4.1, w: 2.6, d: 1.9 },
      { type: 'nightstand', x: 4.15, z: -4.7, w: 0.85, d: 0.85 },
      { type: 'sofa', x: -3.5, z: -0.95, w: 2.3, d: 1.0, rotY: 0 },
      { type: 'table', x: -0.6, z: 1.05, w: 2.1, d: 1.05 },
      { type: 'armchair', x: 2.8, z: 0.8, w: 1.3, d: 1.3, rotY: -1.1 },
      { type: 'bookshelf', x: 2.65, z: -4.85, w: 0.55, d: 2.0 },
      { type: 'sideTable', x: -6.9, z: 4.4, w: 1.1, d: 1.1 },
      { type: 'firewood', x: -4.2, z: -5.3, w: 1.0, d: 0.7 },
    ],
    windows: [
      { wall: 'back', offset: -2.4, width: 2.2, height: 1.4 },
      { wall: 'back', offset: 1.6, width: 2.2, height: 1.4 },
      { wall: 'left', offset: 1.5, width: 2.1, height: 1.35 },
    ],
  },

  // =========================================================================
  // HOUSE #5 (NEW): HARD (1 Floor) — Birchwood Bungalow
  // Tight single-story maze with cat + vacuum + flashlight kid + LEGO gauntlet
  // =========================================================================
  {
    id: 'house-5',
    number: 5,
    name: 'Birchwood Bungalow',
    difficulty: 'Hard',
    badgeColor: 'hard',
    stories: 1,
    description: 'Tight wooden bungalow with narrow corridors, a prowling cat, flashlight kid, and brisk robot vacuum.',
    hazardTags: ['Flashlight Kid', 'Curious Cat', 'Robot Vacuum', 'LEGOs'],
    rewardSummary: '5 Gifts • 2 Cookies • 2 Milk • 2 Carrots',
    width: 17,
    depth: 12,
    wallHeight: 3.1,
    presentsRequired: 5,
    floorTint: 0x704a2e,

    fireplace: {
      x: -6.2,
      z: -5.45,
      exitZone: { x: -6.2, z: -4.35, radius: 1.3 },
      spawn: { x: -6.2, z: -3.95 },
    },
    tree: {
      x: 6.5,
      z: 3.6,
      deliverRadius: 2.0,
      collider: { x: 6.5, z: 3.6, w: 1.45, d: 1.45 },
    },
    residents: [{ id: 'res-5', bedX: 6.1, bedZ: -4.15, w: 2.6, d: 1.9 }],
    rugs: [
      { x: -6.1, z: -2.8, w: 2.8, d: 2.1, style: 'blue' },
      { x: 6.3, z: 3.5, w: 2.8, d: 2.6, style: 'red' },
    ],
    creakyBoards: [
      { id: 'h5-c1', x: -3.2, z: -3.0, w: 1.7, d: 1.1 },
      { id: 'h5-c2', x: 1.2, z: -2.6, w: 1.7, d: 1.1 },
      { id: 'h5-c3', x: -4.1, z: 3.6, w: 1.8, d: 1.1 },
      { id: 'h5-c4', x: 3.6, z: 3.6, w: 1.6, d: 1.2 },
    ],
    legoPatches: [
      { id: 'h5-lego1', x: -6.1, z: 0.7, w: 1.35, d: 1.15 },
      { id: 'h5-lego2', x: -0.4, z: 3.7, w: 1.4, d: 1.15 },
      { id: 'h5-lego3', x: 3.5, z: -0.6, w: 1.3, d: 1.1 },
    ],
    wrappingPaper: [
      { id: 'h5-wrap1', x: 4.2, z: 1.5, w: 1.55, d: 1.2 },
      { id: 'h5-wrap2', x: -2.5, z: 0.8, w: 1.5, d: 1.2 },
    ],
    items: [
      { id: 'h5-cookie1', type: 'cookie', x: -1.8, z: -4.25 },
      { id: 'h5-cookie2', type: 'cookie', x: 6.4, z: -0.9 },
      { id: 'h5-milk1', type: 'milk', x: -6.2, z: 4.55 },
      { id: 'h5-milk2', type: 'milk', x: 1.9, z: 4.7 },
      { id: 'h5-carrot1', type: 'carrot', x: -0.2, z: -0.95 },
      { id: 'h5-carrot2', type: 'carrot', x: 3.2, z: -4.2 },
    ],
    hideSpots: [
      { id: 'h5-hide1', x: -3.6, z: -0.3, radius: 1.2, label: 'Bookshelf' },
      { id: 'h5-hide2', x: 2.3, z: 0.6, radius: 1.2, label: 'Sofa' },
    ],
    entities: [
      { id: 'h5-kid', type: 'kid', x: -0.3, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 1.0, sweepSpeed: 0.9, range: 6.1, halfCone: 0.35 },
      { id: 'h5-cat', type: 'cat', x: -4.2, z: 2.0 },
      {
        id: 'h5-vac',
        type: 'vacuum',
        waypoints: [
          { x: -1.9, z: 2.4 },
          { x: 2.3, z: 2.4 },
          { x: 2.3, z: -1.3 },
          { x: -1.9, z: -1.3 },
        ],
        speed: 2.55,
      },
    ],
    furniture: [
      { type: 'fireplaceCollider', x: -6.2, z: -5.45, w: 2.5, d: 1.0 },
      { type: 'bedCollider', x: 6.1, z: -4.15, w: 2.6, d: 1.9 },
      { type: 'nightstand', x: 4.25, z: -4.75, w: 0.85, d: 0.85 },
      { type: 'bookshelf', x: -3.9, z: -0.4, w: 0.55, d: 2.2 },
      { type: 'table', x: 0.2, z: 0.55, w: 2.1, d: 1.1 },
      { type: 'sofa', x: 4.6, z: -1.85, w: 2.2, d: 1.0, rotY: 0 },
      { type: 'armchair', x: -6.8, z: 2.6, w: 1.3, d: 1.3, rotY: 1.1 },
      { type: 'firewood', x: -4.3, z: -5.3, w: 1.0, d: 0.7 },
    ],
    windows: [
      { wall: 'back', offset: -2.7, width: 2.1, height: 1.35 },
      { wall: 'back', offset: 2.1, width: 2.1, height: 1.35 },
      { wall: 'left', offset: -0.6, width: 2.0, height: 1.3 },
    ],
  },

  // =========================================================================
  // HOUSE #6 (NEW): VERY HARD (1 Floor) — Snowflake Chalet
  // Dual sweeping flashlight kids + sleeping dog + fast vacuum!
  // =========================================================================
  {
    id: 'house-6',
    number: 6,
    name: 'Snowflake Chalet',
    difficulty: 'Very Hard',
    badgeColor: 'veryhard',
    stories: 1,
    description: 'Twin kids sweep overlapping flashlights across this alpine chalet while a dog & vacuum patrol below!',
    hazardTags: ['2× Flashlight Kids', 'Sleeping Dog', 'Robot Vacuum', 'LEGOs'],
    rewardSummary: '5 Gifts • 2 Cookies • 2 Milk • 3 Carrots',
    width: 18,
    depth: 12,
    wallHeight: 3.2,
    presentsRequired: 5,
    floorTint: 0x5c3e2b,

    fireplace: {
      x: -6.7,
      z: -5.45,
      exitZone: { x: -6.7, z: -4.35, radius: 1.3 },
      spawn: { x: -6.7, z: -3.95 },
    },
    tree: {
      x: 6.9,
      z: 3.65,
      deliverRadius: 2.0,
      collider: { x: 6.9, z: 3.65, w: 1.45, d: 1.45 },
    },
    residents: [{ id: 'res-6', bedX: 6.6, bedZ: -4.15, w: 2.6, d: 1.9 }],
    rugs: [
      { x: -6.5, z: -2.6, w: 2.9, d: 2.1, style: 'red' },
      { x: 6.7, z: 3.5, w: 2.8, d: 2.6, style: 'green' },
    ],
    creakyBoards: [
      { id: 'h6-c1', x: -3.6, z: -2.4, w: 1.7, d: 1.1 },
      { id: 'h6-c2', x: 0.0, z: -1.8, w: 1.8, d: 1.1 },
      { id: 'h6-c3', x: 3.2, z: 1.2, w: 1.7, d: 1.15 },
      { id: 'h6-c4', x: -4.8, z: 3.8, w: 1.8, d: 1.1 },
    ],
    legoPatches: [
      { id: 'h6-lego1', x: -6.4, z: 1.2, w: 1.35, d: 1.15 },
      { id: 'h6-lego2', x: 0.4, z: 3.9, w: 1.35, d: 1.15 },
      { id: 'h6-lego3', x: 4.1, z: 3.8, w: 1.35, d: 1.15 },
    ],
    wrappingPaper: [
      { id: 'h6-wrap1', x: -1.8, z: 0.6, w: 1.5, d: 1.2 },
      { id: 'h6-wrap2', x: 4.7, z: 1.6, w: 1.5, d: 1.2 },
    ],
    items: [
      { id: 'h6-cookie1', type: 'cookie', x: -3.2, z: -4.2 },
      { id: 'h6-cookie2', type: 'cookie', x: 7.2, z: -0.7 },
      { id: 'h6-milk1', type: 'milk', x: -7.1, z: 4.4 },
      { id: 'h6-milk2', type: 'milk', x: 2.3, z: 4.6 },
      { id: 'h6-carrot1', type: 'carrot', x: -0.4, z: -4.2 },
      { id: 'h6-carrot2', type: 'carrot', x: 3.6, z: -4.1 },
      { id: 'h6-carrot3', type: 'carrot', x: -2.4, z: 4.4 },
    ],
    hideSpots: [
      { id: 'h6-hide1', x: -3.8, z: 0.5, radius: 1.2, label: 'Armchair' },
      { id: 'h6-hide2', x: 1.6, z: 0.4, radius: 1.2, label: 'Sofa' },
    ],
    entities: [
      { id: 'h6-kid1', type: 'kid', x: -2.0, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 0.92, sweepSpeed: 0.92, range: 6.2, halfCone: 0.34 },
      { id: 'h6-kid2', type: 'kid', x: 2.5, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 0.92, sweepSpeed: -0.85, range: 6.2, halfCone: 0.34 },
      { id: 'h6-dog', type: 'dog', x: 4.9, z: -0.6 },
      {
        id: 'h6-vac',
        type: 'vacuum',
        waypoints: [
          { x: -3.1, z: 2.45 },
          { x: 2.6, z: 2.45 },
          { x: 2.6, z: -0.75 },
          { x: -3.1, z: -0.75 },
        ],
        speed: 2.65,
      },
    ],
    furniture: [
      { type: 'fireplaceCollider', x: -6.7, z: -5.45, w: 2.5, d: 1.0 },
      { type: 'bedCollider', x: 6.6, z: -4.15, w: 2.6, d: 1.9 },
      { type: 'nightstand', x: 4.75, z: -4.75, w: 0.85, d: 0.85 },
      { type: 'armchair', x: -4.7, z: 0.5, w: 1.35, d: 1.35, rotY: 1.1 },
      { type: 'table', x: -0.3, z: 0.9, w: 2.3, d: 1.15 },
      { type: 'sofa', x: 6.6, z: -1.75, w: 2.2, d: 1.0, rotY: 0 },
      { type: 'sideTable', x: -7.6, z: 2.5, w: 1.1, d: 1.1 },
      { type: 'firewood', x: -4.8, z: -5.3, w: 1.0, d: 0.7 },
    ],
    windows: [
      { wall: 'back', offset: -4.0, width: 2.0, height: 1.35 },
      { wall: 'back', offset: 0.3, width: 2.2, height: 1.35 },
      { wall: 'left', offset: 0.2, width: 2.0, height: 1.3 },
    ],
  },

  // =========================================================================
  // HOUSE #7 (NEW — MULTI-STORY #1): VERY HARD (2 Floors) — Evergreen Townhouse
  // Enter Ground Floor -> Dodge Dog & Vacuum -> Climb Stairs to Floor 2 ->
  // Sneak past Upstairs Flashlight Kid & LEGOs to Grand Tree -> Descend to Fireplace!
  // =========================================================================
  {
    id: 'house-7',
    number: 7,
    name: 'Evergreen Townhouse',
    difficulty: 'Very Hard',
    badgeColor: 'veryhard',
    stories: 2,
    description: '2-story townhouse! Sneak past the downstairs dog & vacuum, climb to Floor 2, deliver 5 gifts past a flashlight kid, and escape back downstairs!',
    hazardTags: ['2 Floors', 'Flashlight Kid', 'Sleeping Dog', 'Robot Vacuum'],
    rewardSummary: '5 Gifts (2F Tree) • 2 Cookies • 2 Milk • 3 Carrots',
    width: 16,
    depth: 11,
    wallHeight: 3.1,
    presentsRequired: 5,
    floors: [
      {
        index: 0,
        name: 'Ground Floor (Foyer)',
        floorTint: 0x69452c,
        fireplace: {
          x: -5.6,
          z: -4.95,
          exitZone: { x: -5.6, z: -3.9, radius: 1.3 },
          spawn: { x: -5.6, z: -3.5 },
        },
        trees: [],
        residents: [{ id: 'h7-res0', bedX: 5.5, bedZ: -3.65, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -5.5, z: -2.3, w: 2.9, d: 2.1, style: 'red' },
          { x: 5.7, z: 3.1, w: 2.9, d: 2.4, style: 'green' },
        ],
        creakyBoards: [
          { id: 'h7-0-c1', x: -2.4, z: -2.3, w: 1.7, d: 1.1 },
          { id: 'h7-0-c2', x: 2.8, z: 0.4, w: 1.6, d: 1.2 },
          { id: 'h7-0-c3', x: -3.5, z: 3.5, w: 1.7, d: 1.1 },
        ],
        legoPatches: [
          { id: 'h7-0-l1', x: -5.2, z: 1.4, w: 1.35, d: 1.15 },
          { id: 'h7-0-l2', x: 2.4, z: 3.4, w: 1.35, d: 1.15 },
        ],
        wrappingPaper: [{ id: 'h7-0-w1', x: -0.2, z: 3.5, w: 1.6, d: 1.15 }],
        items: [
          { id: 'h7-cookie1', type: 'cookie', x: -0.4, z: -3.7 },
          { id: 'h7-milk1', type: 'milk', x: -5.8, z: 3.9 },
          { id: 'h7-carrot1', type: 'carrot', x: 3.1, z: -3.6 },
        ],
        hideSpots: [{ id: 'h7-0-h1', x: -3.5, z: -0.2, radius: 1.2, label: 'Armchair' }],
        entities: [
          { id: 'h7-0-dog', type: 'dog', x: 4.5, z: -0.3 },
          {
            id: 'h7-0-vac',
            type: 'vacuum',
            waypoints: [
              { x: -2.1, z: 2.15 },
              { x: 1.9, z: 2.15 },
              { x: 1.9, z: -1.1 },
              { x: -2.1, z: -1.1 },
            ],
            speed: 2.55,
          },
        ],
        stairs: [
          { id: 'h7-up', direction: 'up', toFloor: 1, x: 5.9, z: 3.3, arriveX: 5.7, arriveZ: 3.1, radius: 1.25 },
        ],
        furniture: [
          { type: 'fireplaceCollider', x: -5.6, z: -4.95, w: 2.5, d: 1.0 },
          { type: 'bedCollider', x: 5.5, z: -3.65, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 3.65, z: -4.25, w: 0.85, d: 0.85 },
          { type: 'armchair', x: -4.6, z: -0.2, w: 1.35, d: 1.35, rotY: 1.1 },
          { type: 'table', x: -0.1, z: 0.55, w: 2.1, d: 1.05 },
          { type: 'firewood', x: -3.7, z: -4.8, w: 1.0, d: 0.7 },
        ],
        windows: [
          { wall: 'back', offset: -1.5, width: 2.2, height: 1.35 },
          { wall: 'left', offset: 1.2, width: 2.0, height: 1.3 },
        ],
      },
      {
        index: 1,
        name: '2nd Floor (Parlor)',
        floorTint: 0x55392c,
        fireplace: null,
        trees: [
          { id: 'h7-tree', x: -5.7, z: -3.1, deliverRadius: 2.0, required: 5, collider: { x: -5.7, z: -3.1, w: 1.45, d: 1.45 } },
        ],
        residents: [{ id: 'h7-res1', bedX: 5.5, bedZ: -3.65, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -5.5, z: -2.9, w: 3.0, d: 2.6, style: 'red' },
          { x: 5.7, z: 3.1, w: 2.9, d: 2.4, style: 'blue' },
        ],
        creakyBoards: [
          { id: 'h7-1-c1', x: -2.0, z: -2.3, w: 1.75, d: 1.15 },
          { id: 'h7-1-c2', x: 2.1, z: -1.0, w: 1.7, d: 1.15 },
          { id: 'h7-1-c3', x: -2.8, z: 3.1, w: 1.7, d: 1.15 },
        ],
        legoPatches: [
          { id: 'h7-1-l1', x: 2.6, z: 2.9, w: 1.35, d: 1.15 },
          { id: 'h7-1-l2', x: -5.6, z: 0.7, w: 1.35, d: 1.15 },
        ],
        wrappingPaper: [
          { id: 'h7-1-w1', x: -2.8, z: 0.2, w: 1.5, d: 1.2 },
          { id: 'h7-1-w2', x: 0.4, z: 3.3, w: 1.6, d: 1.15 },
        ],
        items: [
          { id: 'h7-cookie2', type: 'cookie', x: 1.8, z: -3.6 },
          { id: 'h7-milk2', type: 'milk', x: -5.9, z: 3.7 },
          { id: 'h7-carrot2', type: 'carrot', x: 6.0, z: -0.5 },
          { id: 'h7-carrot3', type: 'carrot', x: -0.3, z: -3.5 },
        ],
        hideSpots: [
          { id: 'h7-1-h1', x: -0.4, z: 0.2, radius: 1.2, label: 'Bookshelf' },
          { id: 'h7-1-h2', x: 3.5, z: 0.8, radius: 1.2, label: 'Sofa' },
        ],
        entities: [
          { id: 'h7-1-kid', type: 'kid', x: -0.2, z: -4.7, baseAngle: Math.PI / 2, sweepArc: 1.0, sweepSpeed: 0.92, range: 6.2, halfCone: 0.35 },
          { id: 'h7-1-cat', type: 'cat', x: -2.6, z: 1.8 },
        ],
        stairs: [
          { id: 'h7-down', direction: 'down', toFloor: 0, x: 5.9, z: 3.3, arriveX: 5.7, arriveZ: 3.1, radius: 1.25 },
        ],
        furniture: [
          { type: 'bedCollider', x: 5.5, z: -3.65, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 3.65, z: -4.25, w: 0.85, d: 0.85 },
          { type: 'bookshelf', x: -0.4, z: 0.4, w: 0.55, d: 2.2 },
          { type: 'sofa', x: 3.9, z: 0.5, w: 2.2, d: 1.0, rotY: 0 },
          { type: 'table', x: -3.1, z: -0.95, w: 2.0, d: 1.05 },
          { type: 'sideTable', x: -6.3, z: 2.3, w: 1.1, d: 1.1 },
        ],
        windows: [
          { wall: 'back', offset: -2.5, width: 2.1, height: 1.35 },
          { wall: 'back', offset: 1.8, width: 2.1, height: 1.35 },
          { wall: 'left', offset: 0.8, width: 2.0, height: 1.3 },
        ],
      },
    ],
  },

  // =========================================================================
  // HOUSE #8 (NEW — MULTI-STORY #2): EXPERT (2 Floors) — Candy Cane Duplex
  // 2 Trees (3 Gifts on Floor 1 + 3 Gifts on Floor 2), dual flashlight kids upstairs!
  // =========================================================================
  {
    id: 'house-8',
    number: 8,
    name: 'Candy Cane Duplex',
    difficulty: 'Expert',
    badgeColor: 'expert',
    stories: 2,
    description: '2-story holiday duplex with trees on BOTH floors! Survive a vacuum & cat downstairs, then twin flashlight kids & a dog upstairs.',
    hazardTags: ['2 Floors', '2 Trees', '2× Flashlight Kids', 'Vacuum + Pets'],
    rewardSummary: '6 Gifts (3+3) • 2 Cookies • 2 Milk • 3 Carrots',
    width: 17,
    depth: 12,
    wallHeight: 3.1,
    presentsRequired: 6,
    floors: [
      {
        index: 0,
        name: '1st Floor (Downstairs Unit)',
        floorTint: 0x734931,
        fireplace: {
          x: -6.1,
          z: -5.45,
          exitZone: { x: -6.1, z: -4.35, radius: 1.3 },
          spawn: { x: -6.1, z: -3.95 },
        },
        trees: [
          { id: 'h8-tree0', x: -6.2, z: 3.6, deliverRadius: 2.0, required: 3, collider: { x: -6.2, z: 3.6, w: 1.45, d: 1.45 } },
        ],
        residents: [{ id: 'h8-res0', bedX: 6.0, bedZ: -4.15, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -6.0, z: -2.7, w: 2.9, d: 2.1, style: 'red' },
          { x: -6.0, z: 3.5, w: 2.9, d: 2.6, style: 'green' },
          { x: 6.2, z: 3.6, w: 2.8, d: 2.5, style: 'blue' },
        ],
        creakyBoards: [
          { id: 'h8-0-c1', x: -3.1, z: -2.7, w: 1.75, d: 1.15 },
          { id: 'h8-0-c2', x: 2.2, z: -1.6, w: 1.75, d: 1.15 },
          { id: 'h8-0-c3', x: -2.8, z: 3.7, w: 1.75, d: 1.15 },
          { id: 'h8-0-c4', x: 3.2, z: 3.7, w: 1.7, d: 1.15 },
        ],
        legoPatches: [
          { id: 'h8-0-l1', x: -6.1, z: 0.7, w: 1.35, d: 1.15 },
          { id: 'h8-0-l2', x: 3.9, z: 0.4, w: 1.35, d: 1.15 },
        ],
        wrappingPaper: [{ id: 'h8-0-w1', x: 0.2, z: 3.9, w: 1.6, d: 1.2 }],
        items: [
          { id: 'h8-cookie1', type: 'cookie', x: -0.4, z: -4.15 },
          { id: 'h8-milk1', type: 'milk', x: -3.2, z: 4.55 },
          { id: 'h8-carrot1', type: 'carrot', x: 6.5, z: -0.7 },
        ],
        hideSpots: [{ id: 'h8-0-h1', x: -2.8, z: -0.1, radius: 1.2, label: 'Sofa' }],
        entities: [
          { id: 'h8-0-cat', type: 'cat', x: -3.5, z: 1.8 },
          {
            id: 'h8-0-vac',
            type: 'vacuum',
            waypoints: [
              { x: -2.1, z: 2.35 },
              { x: 2.4, z: 2.35 },
              { x: 2.4, z: -0.8 },
              { x: -2.1, z: -0.8 },
            ],
            speed: 2.75,
          },
        ],
        stairs: [
          { id: 'h8-up', direction: 'up', toFloor: 1, x: 6.3, z: 3.7, arriveX: 6.0, arriveZ: 3.4, radius: 1.25 },
        ],
        furniture: [
          { type: 'fireplaceCollider', x: -6.1, z: -5.45, w: 2.5, d: 1.0 },
          { type: 'bedCollider', x: 6.0, z: -4.15, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 4.15, z: -4.75, w: 0.85, d: 0.85 },
          { type: 'sofa', x: -3.5, z: -0.6, w: 2.2, d: 1.0, rotY: 0 },
          { type: 'table', x: 0.2, z: 0.75, w: 2.2, d: 1.1 },
          { type: 'bookshelf', x: 2.6, z: -4.8, w: 0.55, d: 2.0 },
          { type: 'firewood', x: -4.2, z: -5.3, w: 1.0, d: 0.7 },
        ],
        windows: [
          { wall: 'back', offset: -2.1, width: 2.2, height: 1.35 },
          { wall: 'left', offset: 0.6, width: 2.0, height: 1.3 },
        ],
      },
      {
        index: 1,
        name: '2nd Floor (Upstairs Unit)',
        floorTint: 0x4f3529,
        fireplace: null,
        trees: [
          { id: 'h8-tree1', x: -6.2, z: -3.5, deliverRadius: 2.0, required: 3, collider: { x: -6.2, z: -3.5, w: 1.45, d: 1.45 } },
        ],
        residents: [{ id: 'h8-res1', bedX: 6.0, bedZ: -4.15, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -6.0, z: -3.3, w: 2.9, d: 2.6, style: 'red' },
          { x: 6.2, z: 3.6, w: 2.8, d: 2.5, style: 'blue' },
        ],
        creakyBoards: [
          { id: 'h8-1-c1', x: -2.8, z: -3.2, w: 1.75, d: 1.1 },
          { id: 'h8-1-c2', x: 0.2, z: -1.3, w: 1.75, d: 1.1 },
          { id: 'h8-1-c3', x: -3.1, z: 3.6, w: 1.75, d: 1.1 },
        ],
        legoPatches: [
          { id: 'h8-1-l1', x: -6.1, z: 0.5, w: 1.35, d: 1.15 },
          { id: 'h8-1-l2', x: 0.3, z: 3.7, w: 1.35, d: 1.15 },
          { id: 'h8-1-l3', x: 3.3, z: 3.7, w: 1.35, d: 1.15 },
        ],
        wrappingPaper: [
          { id: 'h8-1-w1', x: -2.6, z: 0.8, w: 1.5, d: 1.2 },
          { id: 'h8-1-w2', x: 3.2, z: 1.0, w: 1.5, d: 1.2 },
        ],
        items: [
          { id: 'h8-cookie2', type: 'cookie', x: 6.5, z: -0.9 },
          { id: 'h8-milk2', type: 'milk', x: -6.5, z: 4.3 },
          { id: 'h8-carrot2', type: 'carrot', x: -0.2, z: -4.2 },
          { id: 'h8-carrot3', type: 'carrot', x: 3.3, z: -4.2 },
        ],
        hideSpots: [
          { id: 'h8-1-h1', x: -3.4, z: -0.4, radius: 1.2, label: 'Bookshelf' },
          { id: 'h8-1-h2', x: 1.5, z: 0.8, radius: 1.2, label: 'Armchair' },
        ],
        entities: [
          { id: 'h8-1-kid1', type: 'kid', x: -2.1, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 0.92, sweepSpeed: 0.96, range: 6.3, halfCone: 0.35 },
          { id: 'h8-1-kid2', type: 'kid', x: 2.3, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 0.92, sweepSpeed: -0.88, range: 6.3, halfCone: 0.35 },
          { id: 'h8-1-dog', type: 'dog', x: 4.8, z: -0.4 },
        ],
        stairs: [
          { id: 'h8-down', direction: 'down', toFloor: 0, x: 6.3, z: 3.7, arriveX: 6.0, arriveZ: 3.4, radius: 1.25 },
        ],
        furniture: [
          { type: 'bedCollider', x: 6.0, z: -4.15, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 4.15, z: -4.75, w: 0.85, d: 0.85 },
          { type: 'bookshelf', x: -3.5, z: -0.4, w: 0.55, d: 2.2 },
          { type: 'table', x: -0.2, z: 1.15, w: 2.2, d: 1.1 },
          { type: 'armchair', x: 2.2, z: 0.9, w: 1.35, d: 1.35, rotY: -1.0 },
          { type: 'sideTable', x: -6.8, z: 2.6, w: 1.1, d: 1.1 },
        ],
        windows: [
          { wall: 'back', offset: -3.8, width: 2.0, height: 1.35 },
          { wall: 'back', offset: 0.2, width: 2.2, height: 1.35 },
          { wall: 'left', offset: 0.2, width: 2.0, height: 1.3 },
        ],
      },
    ],
  },

  // =========================================================================
  // HOUSE #9 (NEW — MULTI-STORY #3): EXPERT (2 Floors) — Winterfell Villa
  // Dual robot vacuums + flashlight kids on BOTH floors + dog + cat!
  // =========================================================================
  {
    id: 'house-9',
    number: 9,
    name: 'Winterfell Villa',
    difficulty: 'Expert',
    badgeColor: 'expert',
    stories: 2,
    description: 'Sprawling 2-story villa with sweeping flashlight kids AND patrolling robot vacuums on BOTH floors!',
    hazardTags: ['2 Floors', '2× Vacuums', '2× Flashlight Kids', 'Dog + Cat'],
    rewardSummary: '6 Gifts (2+4) • 2 Cookies • 2 Milk • 4 Carrots',
    width: 18,
    depth: 12,
    wallHeight: 3.2,
    presentsRequired: 6,
    floors: [
      {
        index: 0,
        name: '1st Floor (Grand Hall)',
        floorTint: 0x573b2d,
        fireplace: {
          x: -6.7,
          z: -5.45,
          exitZone: { x: -6.7, z: -4.35, radius: 1.3 },
          spawn: { x: -6.7, z: -3.95 },
        },
        trees: [
          { id: 'h9-tree0', x: -6.6, z: 3.6, deliverRadius: 2.0, required: 2, collider: { x: -6.6, z: 3.6, w: 1.45, d: 1.45 } },
        ],
        residents: [{ id: 'h9-res0', bedX: 6.6, bedZ: -4.15, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -6.6, z: -2.6, w: 2.8, d: 2.1, style: 'red' },
          { x: -6.5, z: 3.5, w: 2.8, d: 2.6, style: 'green' },
          { x: 6.8, z: 3.6, w: 2.8, d: 2.5, style: 'blue' },
        ],
        creakyBoards: [
          { id: 'h9-0-c1', x: -3.6, z: -2.7, w: 1.75, d: 1.1 },
          { id: 'h9-0-c2', x: 2.4, z: -2.0, w: 1.75, d: 1.1 },
          { id: 'h9-0-c3', x: -3.4, z: 3.7, w: 1.8, d: 1.1 },
          { id: 'h9-0-c4', x: 3.4, z: 3.7, w: 1.7, d: 1.1 },
        ],
        legoPatches: [
          { id: 'h9-0-l1', x: -6.6, z: 0.7, w: 1.35, d: 1.15 },
          { id: 'h9-0-l2', x: 0.2, z: 3.9, w: 1.4, d: 1.15 },
        ],
        wrappingPaper: [{ id: 'h9-0-w1', x: 3.8, z: 1.2, w: 1.55, d: 1.25 }],
        items: [
          { id: 'h9-cookie1', type: 'cookie', x: -2.5, z: -4.25 },
          { id: 'h9-milk1', type: 'milk', x: -2.8, z: 4.6 },
          { id: 'h9-carrot1', type: 'carrot', x: 3.4, z: -4.2 },
          { id: 'h9-carrot2', type: 'carrot', x: 7.2, z: -0.6 },
        ],
        hideSpots: [
          { id: 'h9-0-h1', x: -3.6, z: -0.2, radius: 1.2, label: 'Sofa' },
          { id: 'h9-0-h2', x: 2.8, z: -0.1, radius: 1.2, label: 'Bookshelf' },
        ],
        entities: [
          { id: 'h9-0-kid', type: 'kid', x: -0.2, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 1.02, sweepSpeed: 0.98, range: 6.4, halfCone: 0.35 },
          { id: 'h9-0-dog', type: 'dog', x: 5.2, z: -0.4 },
          {
            id: 'h9-0-vac',
            type: 'vacuum',
            waypoints: [
              { x: -2.4, z: 2.35 },
              { x: 2.1, z: 2.35 },
              { x: 2.1, z: -1.0 },
              { x: -2.4, z: -1.0 },
            ],
            speed: 2.85,
          },
        ],
        stairs: [
          { id: 'h9-up', direction: 'up', toFloor: 1, x: 6.9, z: 3.7, arriveX: 6.6, arriveZ: 3.4, radius: 1.25 },
        ],
        furniture: [
          { type: 'fireplaceCollider', x: -6.7, z: -5.45, w: 2.5, d: 1.0 },
          { type: 'bedCollider', x: 6.6, z: -4.15, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 4.75, z: -4.75, w: 0.85, d: 0.85 },
          { type: 'sofa', x: -4.1, z: -0.6, w: 2.2, d: 1.0, rotY: 0 },
          { type: 'table', x: -0.2, z: 0.7, w: 2.2, d: 1.1 },
          { type: 'bookshelf', x: 3.1, z: -0.2, w: 0.55, d: 2.1 },
          { type: 'firewood', x: -4.8, z: -5.3, w: 1.0, d: 0.7 },
        ],
        windows: [
          { wall: 'back', offset: -3.2, width: 2.2, height: 1.35 },
          { wall: 'back', offset: 2.2, width: 2.2, height: 1.35 },
          { wall: 'left', offset: 0.5, width: 2.0, height: 1.3 },
        ],
      },
      {
        index: 1,
        name: '2nd Floor (Balcony Suite)',
        floorTint: 0x452d25,
        fireplace: null,
        trees: [
          { id: 'h9-tree1', x: -6.6, z: -3.5, deliverRadius: 2.0, required: 4, collider: { x: -6.6, z: -3.5, w: 1.45, d: 1.45 } },
        ],
        residents: [{ id: 'h9-res1', bedX: 6.6, bedZ: -4.15, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -6.5, z: -3.4, w: 2.9, d: 2.6, style: 'red' },
          { x: 6.8, z: 3.6, w: 2.8, d: 2.5, style: 'blue' },
        ],
        creakyBoards: [
          { id: 'h9-1-c1', x: -3.3, z: -3.3, w: 1.75, d: 1.1 },
          { id: 'h9-1-c2', x: 2.8, z: -2.2, w: 1.75, d: 1.1 },
          { id: 'h9-1-c3', x: -3.4, z: 3.7, w: 1.8, d: 1.1 },
        ],
        legoPatches: [
          { id: 'h9-1-l1', x: -6.6, z: 0.5, w: 1.35, d: 1.15 },
          { id: 'h9-1-l2', x: -0.2, z: 3.85, w: 1.4, d: 1.15 },
          { id: 'h9-1-l3', x: 3.6, z: 3.8, w: 1.35, d: 1.15 },
        ],
        wrappingPaper: [
          { id: 'h9-1-w1', x: -3.4, z: 0.8, w: 1.55, d: 1.2 },
          { id: 'h9-1-w2', x: 4.3, z: 0.8, w: 1.55, d: 1.2 },
        ],
        items: [
          { id: 'h9-cookie2', type: 'cookie', x: 7.2, z: -0.8 },
          { id: 'h9-milk2', type: 'milk', x: -7.1, z: 4.3 },
          { id: 'h9-carrot3', type: 'carrot', x: -0.2, z: -4.2 },
          { id: 'h9-carrot4', type: 'carrot', x: 3.4, z: -4.2 },
        ],
        hideSpots: [
          { id: 'h9-1-h1', x: -3.6, z: -0.7, radius: 1.2, label: 'Armchair' },
          { id: 'h9-1-h2', x: 3.2, z: -0.2, radius: 1.2, label: 'Sofa' },
        ],
        entities: [
          { id: 'h9-1-kid', type: 'kid', x: 0.4, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 1.05, sweepSpeed: -1.04, range: 6.5, halfCone: 0.36 },
          { id: 'h9-1-cat', type: 'cat', x: -4.2, z: 2.2 },
          {
            id: 'h9-1-vac',
            type: 'vacuum',
            waypoints: [
              { x: -2.4, z: 2.35 },
              { x: 2.4, z: 2.35 },
              { x: 2.4, z: -1.1 },
              { x: -2.4, z: -1.1 },
            ],
            speed: 2.95,
          },
        ],
        stairs: [
          { id: 'h9-down', direction: 'down', toFloor: 0, x: 6.9, z: 3.7, arriveX: 6.6, arriveZ: 3.4, radius: 1.25 },
        ],
        furniture: [
          { type: 'bedCollider', x: 6.6, z: -4.15, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 4.75, z: -4.75, w: 0.85, d: 0.85 },
          { type: 'armchair', x: -4.4, z: -0.6, w: 1.35, d: 1.35, rotY: 1.0 },
          { type: 'table', x: 0.0, z: 0.65, w: 2.2, d: 1.1 },
          { type: 'sofa', x: 4.4, z: -1.5, w: 2.2, d: 1.0, rotY: 0 },
          { type: 'sideTable', x: -7.4, z: 2.5, w: 1.1, d: 1.1 },
        ],
        windows: [
          { wall: 'back', offset: -3.2, width: 2.2, height: 1.35 },
          { wall: 'back', offset: 2.2, width: 2.2, height: 1.35 },
          { wall: 'left', offset: 0.5, width: 2.0, height: 1.3 },
        ],
      },
    ],
  },

  // =========================================================================
  // HOUSE #10 (NEW — MULTI-STORY #4): MASTER (3 Floors!) — North Star Grand Estate
  // Ultimate 3-story stealth finale! Trees on Floor 1 (2), Floor 2 (2), Floor 3 (3) = 7 Gifts!
  // =========================================================================
  {
    id: 'house-10',
    number: 10,
    name: 'North Star Grand Estate',
    difficulty: 'Master',
    badgeColor: 'master',
    stories: 3,
    description: 'The ultimate 3-story mansion! Climb through 3 heavily guarded floors, deliver 7 gifts across all 3 trees, and descend back to the foyer fireplace!',
    hazardTags: ['3 Floors!', '3 Trees', '3× Kids', '2× Vacuums', 'Dog + Cat'],
    rewardSummary: '7 Gifts (2+2+3) • 3 Cookies • 3 Milk • 4 Carrots',
    width: 18,
    depth: 12,
    wallHeight: 3.2,
    presentsRequired: 7,
    floors: [
      // --- FLOOR 1: GRAND FOYER ---
      {
        index: 0,
        name: '1st Floor (Grand Foyer)',
        floorTint: 0x5c3c2a,
        fireplace: {
          x: -6.7,
          z: -5.45,
          exitZone: { x: -6.7, z: -4.35, radius: 1.35 },
          spawn: { x: -6.7, z: -3.95 },
        },
        trees: [
          { id: 'h10-tree0', x: -6.6, z: 3.6, deliverRadius: 2.0, required: 2, collider: { x: -6.6, z: 3.6, w: 1.45, d: 1.45 } },
        ],
        residents: [{ id: 'h10-res0', bedX: 6.6, bedZ: -4.15, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -6.6, z: -2.6, w: 2.8, d: 2.1, style: 'red' },
          { x: -6.5, z: 3.5, w: 2.8, d: 2.6, style: 'green' },
          { x: 6.8, z: 3.6, w: 2.8, d: 2.5, style: 'blue' },
        ],
        creakyBoards: [
          { id: 'h10-0-c1', x: -3.4, z: -2.8, w: 1.75, d: 1.1 },
          { id: 'h10-0-c2', x: 2.5, z: -2.2, w: 1.75, d: 1.1 },
          { id: 'h10-0-c3', x: -3.3, z: 3.8, w: 1.8, d: 1.1 },
          { id: 'h10-0-c4', x: 3.3, z: 3.8, w: 1.75, d: 1.1 },
        ],
        legoPatches: [
          { id: 'h10-0-l1', x: -6.5, z: 0.7, w: 1.35, d: 1.15 },
          { id: 'h10-0-l2', x: 0.2, z: 3.9, w: 1.4, d: 1.15 },
        ],
        wrappingPaper: [{ id: 'h10-0-w1', x: 4.1, z: 1.4, w: 1.55, d: 1.2 }],
        items: [
          { id: 'h10-cookie1', type: 'cookie', x: -1.2, z: -4.2 },
          { id: 'h10-milk1', type: 'milk', x: -2.9, z: 4.6 },
          { id: 'h10-carrot1', type: 'carrot', x: 1.85, z: -4.15 },
        ],
        hideSpots: [{ id: 'h10-0-h1', x: -3.5, z: -0.2, radius: 1.2, label: 'Sofa' }],
        entities: [
          { id: 'h10-0-dog', type: 'dog', x: 5.0, z: -0.6 },
          {
            id: 'h10-0-vac',
            type: 'vacuum',
            waypoints: [
              { x: -2.4, z: 2.35 },
              { x: 2.3, z: 2.35 },
              { x: 2.3, z: -1.0 },
              { x: -2.4, z: -1.0 },
            ],
            speed: 2.95,
          },
        ],
        stairs: [
          { id: 'h10-0-up', direction: 'up', toFloor: 1, x: 6.9, z: 3.7, arriveX: 6.6, arriveZ: 3.4, radius: 1.25 },
        ],
        furniture: [
          { type: 'fireplaceCollider', x: -6.7, z: -5.45, w: 2.5, d: 1.0 },
          { type: 'bedCollider', x: 6.6, z: -4.15, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 4.75, z: -4.75, w: 0.85, d: 0.85 },
          { type: 'sofa', x: -4.0, z: -0.6, w: 2.2, d: 1.0, rotY: 0 },
          { type: 'table', x: 0.0, z: 0.7, w: 2.2, d: 1.1 },
          { type: 'bookshelf', x: 2.9, z: -4.8, w: 0.55, d: 2.0 },
          { type: 'firewood', x: -4.8, z: -5.3, w: 1.0, d: 0.7 },
        ],
        windows: [
          { wall: 'back', offset: -3.2, width: 2.2, height: 1.35 },
          { wall: 'back', offset: 1.5, width: 2.2, height: 1.35 },
          { wall: 'left', offset: 0.6, width: 2.0, height: 1.3 },
        ],
      },

      // --- FLOOR 2: GALLERY & KIDS' WING ---
      {
        index: 1,
        name: '2nd Floor (Gallery Wing)',
        floorTint: 0x4b3328,
        fireplace: null,
        trees: [
          { id: 'h10-tree1', x: -6.6, z: -3.5, deliverRadius: 2.0, required: 2, collider: { x: -6.6, z: -3.5, w: 1.45, d: 1.45 } },
        ],
        residents: [{ id: 'h10-res1', bedX: 6.6, bedZ: -4.15, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -6.5, z: -3.4, w: 2.9, d: 2.6, style: 'red' },
          { x: 6.8, z: 3.6, w: 2.8, d: 2.5, style: 'blue' },
          { x: -6.5, z: 3.6, w: 2.8, d: 2.5, style: 'green' },
        ],
        creakyBoards: [
          { id: 'h10-1-c1', x: -3.2, z: -3.2, w: 1.75, d: 1.1 },
          { id: 'h10-1-c2', x: 0.0, z: -1.4, w: 1.75, d: 1.1 },
          { id: 'h10-1-c3', x: 3.2, z: 3.6, w: 1.75, d: 1.1 },
        ],
        legoPatches: [
          { id: 'h10-1-l1', x: -6.6, z: 0.5, w: 1.35, d: 1.15 },
          { id: 'h10-1-l2', x: 0.2, z: 3.85, w: 1.4, d: 1.15 },
          { id: 'h10-1-l3', x: 4.1, z: 0.7, w: 1.35, d: 1.15 },
        ],
        wrappingPaper: [{ id: 'h10-1-w1', x: -2.8, z: 1.0, w: 1.5, d: 1.2 }],
        items: [
          { id: 'h10-cookie2', type: 'cookie', x: 7.2, z: -0.9 },
          { id: 'h10-milk2', type: 'milk', x: -3.1, z: 4.5 },
          { id: 'h10-carrot2', type: 'carrot', x: -0.2, z: -4.2 },
          { id: 'h10-carrot3', type: 'carrot', x: 3.4, z: -4.2 },
        ],
        hideSpots: [
          { id: 'h10-1-h1', x: -3.5, z: -0.4, radius: 1.2, label: 'Bookshelf' },
          { id: 'h10-1-h2', x: 2.2, z: 0.8, radius: 1.2, label: 'Armchair' },
        ],
        entities: [
          { id: 'h10-1-kid1', type: 'kid', x: -2.2, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 0.96, sweepSpeed: 1.02, range: 6.5, halfCone: 0.35 },
          { id: 'h10-1-kid2', type: 'kid', x: 2.4, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 0.96, sweepSpeed: -0.94, range: 6.5, halfCone: 0.35 },
          { id: 'h10-1-cat', type: 'cat', x: -3.4, z: 2.4 },
        ],
        stairs: [
          { id: 'h10-1-down', direction: 'down', toFloor: 0, x: 6.9, z: 3.7, arriveX: 6.6, arriveZ: 3.4, radius: 1.25 },
          { id: 'h10-1-up', direction: 'up', toFloor: 2, x: -6.6, z: 3.7, arriveX: -6.3, arriveZ: 3.4, radius: 1.25 },
        ],
        furniture: [
          { type: 'bedCollider', x: 6.6, z: -4.15, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 4.75, z: -4.75, w: 0.85, d: 0.85 },
          { type: 'bookshelf', x: -3.6, z: -0.5, w: 0.55, d: 2.1 },
          { type: 'table', x: -0.1, z: 1.15, w: 2.2, d: 1.1 },
          { type: 'armchair', x: 2.9, z: 0.8, w: 1.35, d: 1.35, rotY: -1.0 },
        ],
        windows: [
          { wall: 'back', offset: -3.8, width: 2.0, height: 1.35 },
          { wall: 'back', offset: 0.2, width: 2.2, height: 1.35 },
          { wall: 'left', offset: 0.2, width: 2.0, height: 1.3 },
        ],
      },

      // --- FLOOR 3: PENTHOUSE BALLROOM ---
      {
        index: 2,
        name: '3rd Floor (Penthouse Ballroom)',
        floorTint: 0x3b2626,
        fireplace: null,
        trees: [
          { id: 'h10-tree2', x: 6.6, z: 3.5, deliverRadius: 2.0, required: 3, collider: { x: 6.6, z: 3.5, w: 1.45, d: 1.45 } },
        ],
        residents: [{ id: 'h10-res2', bedX: 6.6, bedZ: -4.15, w: 2.6, d: 1.9 }],
        rugs: [
          { x: -6.5, z: 3.6, w: 2.8, d: 2.5, style: 'blue' },
          { x: 6.5, z: 3.4, w: 3.0, d: 2.7, style: 'red' },
        ],
        creakyBoards: [
          { id: 'h10-2-c1', x: -3.5, z: -2.6, w: 1.75, d: 1.1 },
          { id: 'h10-2-c2', x: 2.9, z: -1.8, w: 1.75, d: 1.1 },
          { id: 'h10-2-c3', x: -3.4, z: 3.7, w: 1.8, d: 1.1 },
          { id: 'h10-2-c4', x: 3.5, z: 3.7, w: 1.7, d: 1.15 },
        ],
        legoPatches: [
          { id: 'h10-2-l1', x: -6.6, z: 0.5, w: 1.35, d: 1.15 },
          { id: 'h10-2-l2', x: 0.1, z: 3.85, w: 1.4, d: 1.15 },
          { id: 'h10-2-l3', x: 4.0, z: 0.8, w: 1.35, d: 1.15 },
        ],
        wrappingPaper: [
          { id: 'h10-2-w1', x: -3.1, z: 0.9, w: 1.55, d: 1.2 },
          { id: 'h10-2-w2', x: 4.5, z: 1.8, w: 1.5, d: 1.2 },
        ],
        items: [
          { id: 'h10-cookie3', type: 'cookie', x: -6.4, z: -3.8 },
          { id: 'h10-milk3', type: 'milk', x: 3.2, z: -4.1 },
          { id: 'h10-carrot4', type: 'carrot', x: 7.2, z: -0.7 },
        ],
        hideSpots: [
          { id: 'h10-2-h1', x: -3.4, z: -0.5, radius: 1.2, label: 'Sofa' },
          { id: 'h10-2-h2', x: 2.6, z: 0.6, radius: 1.2, label: 'Armchair' },
        ],
        entities: [
          { id: 'h10-2-kid', type: 'kid', x: 0.1, z: -5.2, baseAngle: Math.PI / 2, sweepArc: 1.08, sweepSpeed: 1.1, range: 6.8, halfCone: 0.36 },
          {
            id: 'h10-2-vac',
            type: 'vacuum',
            waypoints: [
              { x: -2.4, z: 2.35 },
              { x: 2.3, z: 2.35 },
              { x: 2.3, z: -1.1 },
              { x: -2.4, z: -1.1 },
            ],
            speed: 3.1,
          },
        ],
        stairs: [
          { id: 'h10-2-down', direction: 'down', toFloor: 1, x: -6.6, z: 3.7, arriveX: -6.3, arriveZ: 3.4, radius: 1.25 },
        ],
        furniture: [
          { type: 'bedCollider', x: 6.6, z: -4.15, w: 2.6, d: 1.9 },
          { type: 'nightstand', x: 4.75, z: -4.75, w: 0.85, d: 0.85 },
          { type: 'sofa', x: -4.0, z: -0.9, w: 2.2, d: 1.0, rotY: 0 },
          { type: 'table', x: -0.1, z: 0.65, w: 2.2, d: 1.1 },
          { type: 'armchair', x: 3.4, z: -0.2, w: 1.35, d: 1.35, rotY: -1.0 },
          { type: 'sideTable', x: -7.1, z: -2.2, w: 1.1, d: 1.1 },
        ],
        windows: [
          { wall: 'back', offset: -3.6, width: 2.3, height: 1.4 },
          { wall: 'back', offset: 2.0, width: 2.3, height: 1.4 },
          { wall: 'left', offset: 0.4, width: 2.1, height: 1.35 },
        ],
      },
    ],
  },
];

// Normalize single-story & multi-story houses into a uniform array of floor descriptors
export function getHouseFloors(house) {
  if (Array.isArray(house.floors) && house.floors.length > 0) {
    return house.floors;
  }
  return [
    {
      index: 0,
      name: 'Ground Floor',
      floorTint: house.floorTint,
      fireplace: house.fireplace,
      trees: house.tree
        ? [{ id: `${house.id}-tree`, ...house.tree, required: house.presentsRequired }]
        : [],
      residents: house.residents || [],
      rugs: house.rugs || [],
      creakyBoards: house.creakyBoards || [],
      legoPatches: house.legoPatches || [],
      wrappingPaper: house.wrappingPaper || [],
      items: house.items || [],
      hideSpots: house.hideSpots || [],
      entities: house.entities || [],
      stairs: [],
      furniture: house.furniture || [],
      windows: house.windows || [],
    },
  ];
}

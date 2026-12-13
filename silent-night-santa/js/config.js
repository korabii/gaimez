export const CONFIG = {
  // Movement
  walkSpeed: 4.2,
  tiptoeSpeed: 1.9,
  playerRadius: 0.42,
  turnSpeed: 12,

  // Noise & Stealth (0..100 scale)
  noiseMax: 100,
  noiseDecayRate: 17,
  noiseDecayHideBonus: 14,
  noiseStirThreshold: 55,
  noiseWalkHardwood: 22,
  noiseWalkRug: 6,
  noiseTiptoeHardwood: 2.5,
  noiseTiptoeRug: 0,
  noiseDeliverRate: 4,

  // Floor Hazards
  noiseCreakWalkSpike: 34,
  noiseCreakTiptoeSpike: 6,
  creakCooldown: 0.85,
  noiseLegoSpike: 44,          // Loud yelp even when tiptoeing!
  legoCooldown: 1.4,
  noisePaperWalkRate: 36,      // Crinkling wrapping paper
  noisePaperTiptoeRate: 5,

  // Chimney Drop & Sooty Boots
  chimneySpeed: 1.18,          // oscillation cycles per second
  chimneyPerfectHalf: 0.11,    // golden sweet spot half-width
  chimneySoftHalf: 0.22,       // green acceptable zone half-width
  sootPenaltyDuration: 6.5,    // seconds of loud sooty footprints
  sootNoiseMultiplier: 1.65,
  sootLandingNoise: 24,

  // Cookies, Milk & Carrots
  cookieSilentDuration: 10.0,  // Silent Steps buff duration
  cookieCoughCountdown: 5.5,   // Seconds to drink milk before coughing!
  cookieCoughNoiseSpike: 42,   // Loud cough if no milk drunk in time
  milkCalmNoiseDrop: 24,       // Drinking milk reduces noise immediately
  carrotTimeSaved: 14,         // Seconds saved on Sunrise Timer + sleigh speed boost

  // Entities (Houses #2–#4)
  dogWakeRadius: 2.35,         // Walking within this radius wakes the dog
  dogTiptoeRadius: 1.1,        // Even tiptoeing directly onto the dog wakes it
  dogBarkNoise: 36,
  dogCooldown: 2.6,

  catFollowRadius: 3.4,
  catSpookSpeed: 2.6,          // Moving faster than this near the cat makes it knock a mug
  catCrashNoise: 32,
  catCooldown: 4.0,

  kidLightNoiseRate: 56,       // Standing exposed in flashlight cone fills noise fast!
  vacuumHitRadius: 0.92,
  vacuumBumpNoise: 34,
  vacuumCooldown: 1.8,

  // Lives & Global Run Timer
  maxSleepyDust: 5,
  sleepyDustDuration: 1.9,
  postWakeNoiseLevel: 20,
  globalSunriseSeconds: 600,   // 10:00 across all 10 houses in the neighborhood
  floorHeight: 3.6,            // Vertical 3D spacing between stories in multi-story houses

  // Sleigh Flight Transition
  sleighBaseDuration: 8.0,     // seconds
  sleighBoostMultiplier: 2.15, // speed boost when feeding a carrot

  // Objective
  deliverDurationPerPresent: 0.85,

  // Visual / Sound Rings
  ringIntervalWalk: 0.34,
  ringIntervalTiptoe: 0.62,

  // Camera
  cameraOffset: { x: 0, y: 12.6, z: 11.4 },
  cameraFollowFactor: 0.46,
  cameraLerp: 5.5,
};

export const COLORS = {
  nightSky: 0x081224,
  snow: 0xeaf4ff,
  woodFloor: 0x6e472d,
  woodFloorAlt: 0x633f27,
  creakyBoard: 0x9b6b43,
  creakyEdge: 0x3f2412,
  wallInner: 0xdccbb5,
  wallTrim: 0x4d311f,
  wallOuter: 0x3c271c,
  rugRed: 0x8f2630,
  rugTrim: 0xd9a84e,
  rugGreen: 0x265c45,
  rugBlue: 0x2b4c7e,
  santaRed: 0xc9252d,
  santaTrim: 0xf7f7f7,
  santaSkin: 0xffd1b0,
  santaBelt: 0x231f20,
  gold: 0xf4c44e,
  pineDark: 0x1a5c38,
  pineLight: 0x247347,
  moonlight: 0x7aa8ff,
  fireGlow: 0xff7b2e,
};

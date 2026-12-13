import * as THREE from 'three';
import { CONFIG, COLORS } from './config.js';
import { HOUSES, getHouseFloors } from './levels.js';
import { SoundEngine } from './audio.js';
import { InputController } from './input.js';
import {
  createSantaMesh,
  buildCabinDiorama,
  createSleighFlightRig,
  createSoundRingSystem,
  createParticleSystem,
  createSnowfall,
} from './meshes.js';

// DOM references
const dom = {
  canvasWrap: document.getElementById('canvas-container'),
  hudTop: document.getElementById('hud-top'),
  noiseFill: document.getElementById('noise-fill'),
  noiseValue: document.getElementById('noise-value'),
  noiseCard: document.getElementById('noise-card'),
  surfaceTag: document.getElementById('surface-tag'),
  buffRow: document.getElementById('buff-row'),
  dustRow: document.getElementById('dust-pouches'),
  houseNameTag: document.getElementById('house-name-tag'),
  floorBadge: document.getElementById('floor-badge'),
  presentsLabel: document.getElementById('presents-label'),
  carrotsLabel: document.getElementById('carrots-label'),
  timerLabel: document.getElementById('timer-label'),
  scoreLabel: document.getElementById('score-label'),
  objectiveText: document.getElementById('objective-text'),
  toast: document.getElementById('toast-banner'),
  deliverHud: document.getElementById('deliver-progress-wrap'),
  deliverFill: document.getElementById('deliver-progress-fill'),
  deliverHint: document.getElementById('deliver-hint'),
  muteBtn: document.getElementById('mute-btn'),
  mapBtn: document.getElementById('map-btn'),
  desktopHint: document.getElementById('desktop-hint'),
  touchControls: document.getElementById('touch-controls'),

  // Title overlay
  startOverlay: document.getElementById('start-overlay'),
  startBtn: document.getElementById('start-btn'),

  // Neighborhood Map overlay
  mapOverlay: document.getElementById('map-overlay'),
  mapGrid: document.getElementById('map-houses-grid'),
  mapMeta: document.getElementById('map-run-meta'),

  // Sleigh Flight HUD overlay
  sleighHud: document.getElementById('sleigh-hud'),
  sleighDest: document.getElementById('sleigh-dest-name'),
  sleighFill: document.getElementById('sleigh-progress-fill'),
  feedCarrotBtn: document.getElementById('feed-carrot-btn'),
  sleighCarrotCount: document.getElementById('sleigh-carrot-count'),

  // Chimney Drop mini-game overlay
  chimneyOverlay: document.getElementById('chimney-overlay'),
  chimneyHouseTitle: document.getElementById('chimney-house-title'),
  chimneyMarker: document.getElementById('chimney-marker'),
  chimneyDropBtn: document.getElementById('chimney-drop-btn'),
  chimneyResultText: document.getElementById('chimney-result-text'),

  // End / House Clear overlay
  endOverlay: document.getElementById('end-overlay'),
  endBadge: document.getElementById('end-badge'),
  endTitle: document.getElementById('end-title'),
  endSubtitle: document.getElementById('end-subtitle'),
  endStars: document.getElementById('end-stars'),
  endStats: document.getElementById('end-stats'),
  primaryEndBtn: document.getElementById('primary-end-btn'),

  // Touch inputs
  joystickZone: document.getElementById('joystick-zone'),
  joystickKnob: document.getElementById('joystick-knob'),
  tiptoeBtn: document.getElementById('tiptoe-btn'),
  hideBtn: document.getElementById('hide-btn'),
  interactBtn: document.getElementById('interact-btn'),
};

const sound = new SoundEngine();

// Three.js Renderer, Scene & Camera
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
dom.canvasWrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(COLORS.nightSky);
scene.fog = new THREE.FogExp2(COLORS.nightSky, 0.015);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 110);
camera.position.set(0, 6.2, 8.8);
camera.lookAt(0, 3.2, -3);

// Lighting
const hemiLight = new THREE.HemisphereLight(0x8cb8ff, 0x3b2618, 0.68);
scene.add(hemiLight);

const moonLight = new THREE.DirectionalLight(0xa8c8ff, 1.08);
moonLight.position.set(-7, 22, -6);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1024, 1024);
moonLight.shadow.camera.near = 2;
moonLight.shadow.camera.far = 50;
moonLight.shadow.camera.left = -14;
moonLight.shadow.camera.right = 14;
moonLight.shadow.camera.top = 14;
moonLight.shadow.camera.bottom = -14;
moonLight.shadow.bias = -0.0005;
scene.add(moonLight);

const fillLight = new THREE.DirectionalLight(0xffdfb8, 0.36);
fillLight.position.set(8, 14, 10);
scene.add(fillLight);

// Persistent 3D systems
const sleighRig = createSleighFlightRig(scene);
sleighRig.setVisible(true);
const santa = createSantaMesh();
santa.root.visible = false;
scene.add(santa.root);
const soundRings = createSoundRingSystem(scene);
const particles = createParticleSystem(scene);
const snowfall = createSnowfall(scene, 280);

let currentDiorama = null;

// Run & House State
const state = {
  phase: 'title', // 'title' | 'map' | 'sleigh' | 'chimney' | 'house' | 'houseClear' | 'runWon' | 'runLost'
  // Global run state
  completedHouses: new Set(),
  currentHouse: HOUSES[0],
  sleepyDust: CONFIG.maxSleepyDust,
  globalTimeLeft: CONFIG.globalSunriseSeconds,
  carrots: 1,
  score: 0,
  totalPresentsDelivered: 0,
  totalSnacksEaten: 0,
  totalDustUsed: 0,

  // Sleigh flight state
  sleighProgress: 0,
  sleighBoostTimer: 0,
  sleighBellTimer: 0,

  // Chimney drop state
  chimneyPhase: 0,
  chimneyPos: 0.5,
  chimneyResolved: false,
  chimneyFinishTimer: 0,
  pendingSootPenalty: false,

  // Active house state
  activeFloor: 0,
  stairCooldown: 0,
  nearStair: null,
  playerX: 0,
  playerZ: 0,
  playerYaw: 0,
  noise: 0,
  sleepyDustGrace: 0,
  presentsDelivered: 0,
  deliverProgress: 0,
  ringTimer: 0,
  paperSoundTimer: 0,
  houseCreaks: 0,
  houseDustUsed: 0,
  activeSurface: 'rug',

  // Buffs & Debuffs inside house
  silentStepsTimer: 0,
  coughTimer: 0,
  sootTimer: 0,
  isHiding: false,
  wasHiding: false,

  toastTimer: 0,
};

const input = new InputController({
  joystickZone: dom.joystickZone,
  joystickKnob: dom.joystickKnob,
  tiptoeBtn: dom.tiptoeBtn,
  hideBtn: dom.hideBtn,
  interactBtn: dom.interactBtn,
  onActionTap: () => {
    if (state.phase === 'chimney' && !state.chimneyResolved) {
      resolveChimneyDrop();
    } else if (state.phase === 'house' && state.nearStair && state.stairCooldown <= 0) {
      useStaircase(state.nearStair);
    }
  },
  onFeedCarrot: () => {
    if (state.phase === 'sleigh') {
      feedCarrotDuringFlight();
    }
  },
});

// UI Helpers
function showToast(message, variant = 'info', duration = 2.6) {
  dom.toast.textContent = message;
  dom.toast.dataset.variant = variant;
  dom.toast.classList.add('is-visible');
  state.toastTimer = duration;
}

function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

function renderSleepyDustPouches() {
  dom.dustRow.innerHTML = '';
  for (let i = 0; i < CONFIG.maxSleepyDust; i++) {
    const pouch = document.createElement('span');
    pouch.className = 'dust-pouch' + (i < state.sleepyDust ? ' is-full' : ' is-spent');
    pouch.textContent = '✨';
    dom.dustRow.appendChild(pouch);
  }
}

function setPhaseOverlays() {
  const inHouse = state.phase === 'house';
  const inSleigh = state.phase === 'sleigh';

  dom.startOverlay.classList.toggle('is-hidden', state.phase !== 'title');
  dom.mapOverlay.classList.toggle('is-hidden', state.phase !== 'map');
  dom.sleighHud.classList.toggle('is-hidden', !inSleigh);
  dom.chimneyOverlay.classList.toggle('is-hidden', state.phase !== 'chimney');
  dom.endOverlay.classList.toggle(
    'is-hidden',
    !['houseClear', 'runWon', 'runLost'].includes(state.phase)
  );

  dom.hudTop.classList.toggle('is-hidden', !inHouse);
  dom.desktopHint.classList.toggle('is-hidden', !inHouse);
  dom.touchControls.classList.toggle('is-hidden', !inHouse);
  if (!inHouse) dom.deliverHud.classList.remove('is-visible');
}

// =========================================================================
// RUN LIFECYCLE & NEIGHBORHOOD MAP
// =========================================================================
function startNewRun() {
  sound.unlock();
  state.completedHouses.clear();
  state.sleepyDust = CONFIG.maxSleepyDust;
  state.globalTimeLeft = CONFIG.globalSunriseSeconds;
  state.carrots = 1;
  state.score = 0;
  state.totalPresentsDelivered = 0;
  state.totalSnacksEaten = 0;
  state.totalDustUsed = 0;
  openNeighborhoodMap();
}

function openNeighborhoodMap() {
  if (currentDiorama) {
    currentDiorama.dispose();
    currentDiorama = null;
  }
  santa.root.visible = false;
  soundRings.clear();
  sleighRig.setVisible(true);
  state.phase = 'map';
  setPhaseOverlays();
  renderNeighborhoodMap();
}

function renderNeighborhoodMap() {
  dom.mapMeta.innerHTML = `
    <span class="meta-chip">🏠 ${state.completedHouses.size} / ${HOUSES.length} Delivered</span>
    <span class="meta-chip">🌅 Sunrise: <strong>${formatTime(state.globalTimeLeft)}</strong></span>
    <span class="meta-chip">✨ Dust: <strong>${state.sleepyDust}/${CONFIG.maxSleepyDust}</strong></span>
    <span class="meta-chip">🥕 Carrots: <strong>${state.carrots}</strong></span>
    <span class="meta-chip">⭐ Score: <strong>${state.score}</strong></span>
  `;

  dom.mapGrid.innerHTML = '';
  for (const h of HOUSES) {
    const done = state.completedHouses.has(h.id);
    const stories = h.stories || getHouseFloors(h).length;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `house-card${done ? ' is-done' : ''}${stories > 1 ? ' is-multistory' : ''}`;
    card.disabled = done;

    const tagsHtml = h.hazardTags.map((t) => `<span class="hazard-tag">${t}</span>`).join('');
    const storyPill =
      stories > 1 ? `<span class="story-badge">🏢 ${stories} Floors</span>` : '';

    card.innerHTML = `
      <div class="house-card-top">
        <div class="badge-group">
          <span class="diff-badge diff-${h.badgeColor}">${h.difficulty}</span>
          ${storyPill}
        </div>
        <span class="house-status">${done ? '✅ Delivered' : '🛷 Fly →'}</span>
      </div>
      <h3>House #${h.number}: ${h.name}</h3>
      <p>${h.description}</p>
      <div class="hazard-tags">${tagsHtml}</div>
      <div class="reward-line">${h.rewardSummary}</div>
    `;
    if (!done) {
      card.addEventListener('click', () => startSleighFlight(h));
    }
    dom.mapGrid.appendChild(card);
  }
}

// =========================================================================
// PHASE 2: 3D SLEIGH FLIGHT TRANSITION
// =========================================================================
function startSleighFlight(house) {
  sound.unlock();
  sound.playSleighBells();
  state.currentHouse = house;
  state.phase = 'sleigh';
  state.sleighProgress = 0;
  state.sleighBoostTimer = 0;
  state.sleighBellTimer = 1.8;

  if (currentDiorama) {
    currentDiorama.dispose();
    currentDiorama = null;
  }
  santa.root.visible = false;
  sleighRig.setVisible(true);

  const stories = house.stories || 1;
  const storyLabel = stories > 1 ? ` (${stories} Floors)` : '';
  dom.sleighDest.textContent = `Flying to House #${house.number}: ${house.name}${storyLabel}`;
  syncSleighUI();
  setPhaseOverlays();
}

function syncSleighUI() {
  dom.sleighCarrotCount.textContent = state.carrots;
  dom.feedCarrotBtn.disabled = state.carrots <= 0 || state.sleighBoostTimer > 0.2;
  dom.sleighFill.style.width = `${Math.min(100, Math.round(state.sleighProgress * 100))}%`;
}

function feedCarrotDuringFlight() {
  if (state.phase !== 'sleigh' || state.carrots <= 0 || state.sleighBoostTimer > 0.2) return;
  state.carrots -= 1;
  state.sleighBoostTimer = 3.2;
  state.globalTimeLeft = Math.min(CONFIG.globalSunriseSeconds, state.globalTimeLeft + CONFIG.carrotTimeSaved);
  sound.playCarrot();
  sound.playSleighBells();
  particles.spawnBurst(new THREE.Vector3(0, 3.8, -2.5), 0xf97316, 16);
  showToast(`🥕 Reindeer boosted! +${CONFIG.carrotTimeSaved}s saved on Sunrise Timer!`, 'success', 2.4);
  syncSleighUI();
}

// =========================================================================
// PHASE 3: CHIMNEY DROP MINI-GAME
// =========================================================================
function startChimneyDrop(house) {
  loadHouseScene(house);
  state.phase = 'chimney';
  state.chimneyPhase = 0;
  state.chimneyPos = 0.08;
  state.chimneyResolved = false;
  state.chimneyFinishTimer = 0;
  state.pendingSootPenalty = false;

  dom.chimneyHouseTitle.textContent = `House #${house.number}: ${house.name}`;
  dom.chimneyResultText.textContent = 'Tap Space / Drop when Santa enters the golden zone for a silent landing!';
  dom.chimneyResultText.dataset.outcome = '';
  dom.chimneyDropBtn.disabled = false;
  setPhaseOverlays();
}

function resolveChimneyDrop() {
  if (state.chimneyResolved) return;
  state.chimneyResolved = true;
  dom.chimneyDropBtn.disabled = true;

  const dist = Math.abs(state.chimneyPos - 0.5);
  if (dist <= CONFIG.chimneyPerfectHalf) {
    state.pendingSootPenalty = false;
    state.score += 150;
    sound.playChimneyLanding(true);
    dom.chimneyResultText.textContent = '✨ PERFECT SOFT LANDING! Zero noise! (+150 pts)';
    dom.chimneyResultText.dataset.outcome = 'perfect';
  } else if (dist <= CONFIG.chimneySoftHalf) {
    state.pendingSootPenalty = false;
    state.score += 75;
    sound.playChimneyLanding(true);
    dom.chimneyResultText.textContent = '👍 Soft Landing! Clean chimney entry (+75 pts)';
    dom.chimneyResultText.dataset.outcome = 'soft';
  } else {
    state.pendingSootPenalty = true;
    sound.playChimneyLanding(false);
    dom.chimneyResultText.textContent = '💨 THUD! Soot Cloud! Loud sooty boots for 6 seconds!';
    dom.chimneyResultText.dataset.outcome = 'miss';
  }
  state.chimneyFinishTimer = 1.0;
}

// =========================================================================
// PHASE 4: HOUSE INFILTRATION (Single & Multi-Story!)
// =========================================================================
function loadHouseScene(house) {
  if (currentDiorama) {
    currentDiorama.dispose();
  }
  sleighRig.setVisible(false);
  soundRings.clear();

  currentDiorama = buildCabinDiorama(scene, house);
  state.activeFloor = 0;
  currentDiorama.setActiveFloor(0);

  const ground = currentDiorama.getFloor(0);
  const spawn = ground.def.fireplace.spawn;
  state.playerX = spawn.x;
  state.playerZ = spawn.z;
  state.playerYaw = 0;

  santa.root.visible = true;
  santa.root.position.set(state.playerX, 0, state.playerZ);
  santa.root.rotation.y = 0;
  santa.setSackFullness(1);

  const fx = state.playerX * CONFIG.cameraFollowFactor;
  const fz = state.playerZ * CONFIG.cameraFollowFactor;
  camera.position.set(fx + CONFIG.cameraOffset.x, CONFIG.cameraOffset.y, fz + CONFIG.cameraOffset.z);
  camera.lookAt(fx, 0.35, fz - 0.55);
}

function beginHouseInfiltration() {
  const house = state.currentHouse;
  state.phase = 'house';
  state.activeFloor = 0;
  state.stairCooldown = 0;
  state.nearStair = null;
  state.noise = state.pendingSootPenalty ? CONFIG.sootLandingNoise : 0;
  state.sleepyDustGrace = 0;
  state.presentsDelivered = 0;
  state.deliverProgress = 0;
  state.ringTimer = 0;
  state.paperSoundTimer = 0;
  state.houseCreaks = 0;
  state.houseDustUsed = 0;
  state.silentStepsTimer = 0;
  state.coughTimer = 0;
  state.sootTimer = state.pendingSootPenalty ? CONFIG.sootPenaltyDuration : 0;
  state.isHiding = false;
  state.wasHiding = false;
  input.reset();

  dom.houseNameTag.textContent = `House #${house.number} • ${house.name}`;
  renderSleepyDustPouches();
  setPhaseOverlays();

  const floorCount = currentDiorama.floors.length;
  if (state.pendingSootPenalty) {
    particles.spawnBurst(new THREE.Vector3(state.playerX, 0.5, state.playerZ), 0x3f3f46, 26);
    soundRings.spawn(state.playerX, state.playerZ, { y: 0.055, maxRadius: 3.2, color: 0xf97316, duration: 0.9, opacity: 0.8 });
    santa.setCallout('💨 Sooty Boots!', 'rgba(63, 63, 70, 0.92)', '#fef3c7', 1.5);
    showToast('Hard landing! Sooty boots make louder footsteps for 6.5s!', 'warn', 3.0);
  } else {
    particles.spawnBurst(new THREE.Vector3(state.playerX, 0.35, state.playerZ), 0xe2e8f0, 12);
    santa.setCallout('✨ Soft Landing', 'rgba(21, 128, 61, 0.9)', '#fef9c3', 1.2);
    const multiTip =
      floorCount > 1
        ? `Multi-story (${floorCount} floors)! Use the glowing stairs (Space/E) to climb between floors.`
        : `Deliver ${house.presentsRequired} gifts under the tree. Grab Cookies, Milk & Carrots!`;
    showToast(multiTip, 'info', 3.6);
  }
  updateHouseHUD(null, null, false);
}

function useStaircase(stair) {
  if (!currentDiorama) return;
  const goingUp = stair.toFloor > state.activeFloor;
  state.activeFloor = stair.toFloor;
  state.stairCooldown = 0.55;
  state.playerX = stair.arriveX;
  state.playerZ = stair.arriveZ;
  state.deliverProgress = 0;
  input.setHiding(false);

  currentDiorama.setActiveFloor(state.activeFloor);
  soundRings.clear();
  sound.playStairs(goingUp);

  const floorObj = currentDiorama.getFloor(state.activeFloor);
  santa.root.position.set(state.playerX, floorObj.yOffset, state.playerZ);
  particles.spawnBurst(new THREE.Vector3(state.playerX, floorObj.yOffset + 0.5, state.playerZ), 0x38bdf8, 14);
  santa.setCallout(
    goingUp ? `⬆ Floor ${state.activeFloor + 1}` : `⬇ Floor ${state.activeFloor + 1}`,
    'rgba(14, 116, 144, 0.92)',
    '#e0f2fe',
    1.1
  );
  showToast(`Entered ${floorObj.def.name}`, 'info', 2.0);
}

function getNextObjectiveText() {
  const house = state.currentHouse;
  if (!currentDiorama) return '';
  if (state.presentsDelivered >= house.presentsRequired) {
    return state.activeFloor > 0
      ? 'All presents placed! Head downstairs to the 1st Floor fireplace!'
      : 'All presents placed! Slip back to the glowing fireplace!';
  }

  // Check if current floor has an unfinished tree
  const curFl = currentDiorama.getFloor(state.activeFloor);
  const curNeeds = curFl.treeInstances.reduce((acc, t) => acc + Math.max(0, t.required - t.delivered), 0);
  if (curNeeds > 0) {
    return `Place ${curNeeds} ${curNeeds === 1 ? 'present' : 'presents'} under this floor's tree!`;
  }

  // Otherwise point player toward the next floor that still needs gifts!
  for (const fl of currentDiorama.floors) {
    const rem = fl.treeInstances.reduce((acc, t) => acc + Math.max(0, t.required - t.delivered), 0);
    if (rem > 0) {
      const dir = fl.index > state.activeFloor ? 'upstairs' : 'downstairs';
      return `Head ${dir} to Floor ${fl.index + 1} (${rem} ${rem === 1 ? 'gift' : 'gifts'} left)!`;
    }
  }
  return `Deliver ${house.presentsRequired - state.presentsDelivered} presents!`;
}

function updateHouseHUD(nearTree, nearStair, isTiptoe) {
  const house = state.currentHouse;
  const floorObj = currentDiorama ? currentDiorama.getFloor(state.activeFloor) : null;
  const totalFloors = currentDiorama ? currentDiorama.floors.length : 1;

  // Floor badge for multi-story houses
  if (totalFloors > 1 && floorObj) {
    dom.floorBadge.classList.remove('is-hidden');
    dom.floorBadge.textContent = `🏢 Floor ${state.activeFloor + 1} / ${totalFloors} • ${floorObj.def.name}`;
  } else {
    dom.floorBadge.classList.add('is-hidden');
  }

  const pct = Math.round(state.noise);
  dom.noiseFill.style.width = `${pct}%`;
  dom.noiseValue.textContent = `${pct}%`;
  dom.noiseCard.dataset.level =
    pct >= 75 ? 'danger' : pct >= CONFIG.noiseStirThreshold ? 'warn' : 'calm';

  if (state.isHiding) {
    dom.surfaceTag.textContent = '🎄 Frozen / Hiding';
    dom.surfaceTag.dataset.surface = 'tiptoe';
  } else if (state.activeSurface === 'lego') {
    dom.surfaceTag.textContent = '🧱 LEGO Bricks!';
    dom.surfaceTag.dataset.surface = 'creaky';
  } else if (state.activeSurface === 'creaky') {
    dom.surfaceTag.textContent = isTiptoe ? 'Creaky Wood (Tiptoe)' : '⚠ Creaky Floorboard!';
    dom.surfaceTag.dataset.surface = 'creaky';
  } else if (state.activeSurface === 'paper') {
    dom.surfaceTag.textContent = isTiptoe ? 'Wrapping Paper (Slow)' : '⚠ Wrapping Paper!';
    dom.surfaceTag.dataset.surface = 'creaky';
  } else if (state.activeSurface === 'rug') {
    dom.surfaceTag.textContent = 'Cozy Rug (Quiet)';
    dom.surfaceTag.dataset.surface = 'rug';
  } else {
    dom.surfaceTag.textContent = isTiptoe ? 'Tiptoeing (Silent)' : 'Hardwood Floor';
    dom.surfaceTag.dataset.surface = isTiptoe ? 'tiptoe' : 'hardwood';
  }

  const pills = [];
  if (state.silentStepsTimer > 0) {
    pills.push(`<span class="buff-pill buff-silent">🤫 Silent Steps ${state.silentStepsTimer.toFixed(1)}s</span>`);
  }
  if (state.coughTimer > 0) {
    pills.push(`<span class="buff-pill buff-cough">🥛 Drink Milk! ${state.coughTimer.toFixed(1)}s</span>`);
  }
  if (state.sootTimer > 0) {
    pills.push(`<span class="buff-pill buff-soot">💨 Sooty Boots ${state.sootTimer.toFixed(1)}s</span>`);
  }
  dom.buffRow.innerHTML = pills.join('');

  dom.presentsLabel.textContent = `${state.presentsDelivered} / ${house.presentsRequired}`;
  dom.carrotsLabel.textContent = `${state.carrots}`;
  dom.timerLabel.textContent = formatTime(state.globalTimeLeft);
  dom.timerLabel.classList.toggle('is-urgent', state.globalTimeLeft <= 45);
  dom.scoreLabel.textContent = `${state.score}`;
  dom.objectiveText.textContent = getNextObjectiveText();

  // Contextual bottom prompt & action button (Tree Delivery OR Staircase!)
  const canDeliver = Boolean(nearTree && nearTree.delivered < nearTree.required && state.phase === 'house');
  const canUseStair = Boolean(!canDeliver && nearStair && state.phase === 'house');

  dom.deliverHud.classList.toggle('is-visible', canDeliver || canUseStair);
  dom.interactBtn.classList.toggle('is-ready', canDeliver || canUseStair);

  if (canDeliver) {
    const progPct = Math.round((state.deliverProgress / CONFIG.deliverDurationPerPresent) * 100);
    dom.deliverFill.style.width = `${progPct}%`;
    dom.deliverHint.textContent =
      progPct > 2
        ? `Placing present ${nearTree.delivered + 1}/${nearTree.required}...`
        : 'Hold Space / E (or Deliver) to place present';
    dom.interactBtn.textContent = '🎁 Deliver';
  } else if (canUseStair) {
    dom.deliverFill.style.width = '100%';
    const arrow = nearStair.direction === 'up' ? '⬆' : '⬇';
    dom.deliverHint.textContent = `Press Space / E to take stairs ${arrow} Floor ${nearStair.toFloor + 1}`;
    dom.interactBtn.textContent = `${arrow} Floor ${nearStair.toFloor + 1}`;
  } else {
    dom.interactBtn.textContent = '🎁 Deliver';
  }
}

function handleHouseCleared() {
  const house = state.currentHouse;
  state.completedHouses.add(house.id);
  const bonus = 300 + (house.stories || 1) * 150;
  state.score += bonus;
  sound.playVictory();

  const allDone = state.completedHouses.size >= HOUSES.length;
  state.phase = allDone ? 'runWon' : 'houseClear';
  setPhaseOverlays();

  const stars = state.houseDustUsed === 0 && state.houseCreaks <= 1 ? 3 : state.houseDustUsed <= 1 ? 2 : 1;

  if (allDone) {
    dom.endBadge.textContent = 'Christmas Eve Complete!';
    dom.endBadge.dataset.status = 'won';
    dom.endTitle.textContent = '🎅 Ho Ho Ho! All 10 Houses Delivered!';
    dom.endSubtitle.textContent = 'Every single cabin, duplex, villa, and 3-story mansion woke up to gifts under the tree!';
    dom.endStars.textContent = '★★★';
    dom.primaryEndBtn.textContent = 'Play Another Christmas Eve Run';
  } else {
    dom.endBadge.textContent = `House #${house.number} Cleared! (+${bonus} pts)`;
    dom.endBadge.dataset.status = 'won';
    dom.endTitle.textContent = `${house.name} Complete!`;
    dom.endSubtitle.textContent = `Back to the sleigh! ${HOUSES.length - state.completedHouses.size} house(s) left before sunrise.`;
    dom.endStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    dom.primaryEndBtn.textContent = 'Back to Neighborhood Map →';
  }

  dom.endStats.innerHTML = `
    <div class="stat-pill"><span>Houses Done</span><strong>${state.completedHouses.size} / ${HOUSES.length}</strong></div>
    <div class="stat-pill"><span>Sunrise Left</span><strong>${formatTime(state.globalTimeLeft)}</strong></div>
    <div class="stat-pill"><span>Carrots Saved</span><strong>🥕 ${state.carrots}</strong></div>
    <div class="stat-pill"><span>Total Score</span><strong>⭐ ${state.score}</strong></div>
  `;
}

function handleRunFailed(reason) {
  state.phase = 'runLost';
  sound.playFail();
  setPhaseOverlays();

  dom.endBadge.textContent = reason === 'sunrise' ? 'Sunrise!' : 'Out of Sleepy Dust';
  dom.endBadge.dataset.status = 'lost';
  dom.endTitle.textContent = reason === 'sunrise' ? 'Morning Arrived Too Soon!' : 'Out of Sleepy Dust!';
  dom.endSubtitle.textContent =
    reason === 'sunrise'
      ? 'The sun rose before all 10 houses received their presents. Collect Carrots to speed up your sleigh!'
      : 'You used all 5 Sleepy Dust pouches! Use Tiptoe, Freeze (F), and Cookies + Milk to stay silent.';
  dom.endStars.textContent = '☆☆☆';
  dom.primaryEndBtn.textContent = 'Try Christmas Eve Run Again';

  dom.endStats.innerHTML = `
    <div class="stat-pill"><span>Houses Done</span><strong>${state.completedHouses.size} / ${HOUSES.length}</strong></div>
    <div class="stat-pill"><span>Gifts Placed</span><strong>🎁 ${state.totalPresentsDelivered}</strong></div>
    <div class="stat-pill"><span>Snacks Grabbed</span><strong>🍪 ${state.totalSnacksEaten}</strong></div>
    <div class="stat-pill"><span>Total Score</span><strong>⭐ ${state.score}</strong></div>
  `;
}

// =========================================================================
// COLLISION, ITEMS & ENTITY LOGIC (Active Floor Scoped)
// =========================================================================
function resolvePlayerPosition(nextX, nextZ, colliders) {
  const house = state.currentHouse;
  const r = CONFIG.playerRadius;
  const maxX = house.width / 2 - r - 0.08;
  const maxZ = house.depth / 2 - r - 0.08;

  let x = THREE.MathUtils.clamp(nextX, -maxX, maxX);
  let z = THREE.MathUtils.clamp(nextZ, -maxZ, maxZ);

  for (let pass = 0; pass < 2; pass++) {
    for (const box of colliders) {
      const closestX = THREE.MathUtils.clamp(x, box.x - box.hw, box.x + box.hw);
      const closestZ = THREE.MathUtils.clamp(z, box.z - box.hd, box.z + box.hd);
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = r - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          const penX = box.hw + r - Math.abs(x - box.x);
          const penZ = box.hd + r - Math.abs(z - box.z);
          if (penX < penZ) x += x < box.x ? -penX : penX;
          else z += z < box.z ? -penZ : penZ;
        }
      }
    }
    x = THREE.MathUtils.clamp(x, -maxX, maxX);
    z = THREE.MathUtils.clamp(z, -maxZ, maxZ);
  }
  return { x, z };
}

function pointInRect(px, pz, rect) {
  return Math.abs(px - rect.x) <= rect.w / 2 && Math.abs(pz - rect.z) <= rect.d / 2;
}

function collectItem(inst, floorY) {
  inst.collected = true;
  inst.group.visible = false;
  state.totalSnacksEaten += 1;

  const pos = new THREE.Vector3(inst.data.x, floorY + 0.55, inst.data.z);

  if (inst.data.type === 'cookie') {
    sound.playCookie();
    particles.spawnBurst(pos, 0xf59e0b, 16);
    state.silentStepsTimer = CONFIG.cookieSilentDuration;
    state.coughTimer = CONFIG.cookieCoughCountdown;
    state.score += 150;

    let extra = '';
    if (state.sleepyDust < CONFIG.maxSleepyDust) {
      state.sleepyDust += 1;
      renderSleepyDustPouches();
      extra = ' +1 Sleepy Dust!';
    }
    santa.setCallout('🍪 Silent Steps!', 'rgba(180, 83, 9, 0.92)', '#fef3c7', 1.35);
    showToast(`🍪 Cookie! Silent Steps (10s)${extra} Drink Milk within 5.5s or Santa coughs!`, 'warn', 3.4);
  } else if (inst.data.type === 'milk') {
    sound.playMilk();
    particles.spawnBurst(pos, 0x7dd3fc, 16);
    state.score += 100;
    state.noise = Math.max(0, state.noise - CONFIG.milkCalmNoiseDrop);
    if (state.coughTimer > 0) {
      state.coughTimer = 0;
      state.score += 100;
      santa.setCallout('🥛 Saved Cough!', 'rgba(3, 105, 161, 0.92)', '#e0f2fe', 1.3);
      showToast('🥛 Perfect Cookie + Milk combo! Cough cured & +100 bonus!', 'success', 2.8);
    } else {
      santa.setCallout('🥛 Refreshing!', 'rgba(3, 105, 161, 0.92)', '#e0f2fe', 1.15);
      showToast('🥛 Cold Milk! Calmed noise meter!', 'success', 2.2);
    }
  } else if (inst.data.type === 'carrot') {
    sound.playCarrot();
    particles.spawnBurst(pos, 0xf97316, 16);
    state.carrots += 1;
    state.score += 100;
    santa.setCallout('🥕 +1 Carrot!', 'rgba(194, 65, 12, 0.92)', '#ffedd5', 1.2);
    showToast('🥕 Reindeer Carrot collected! Feed it during sleigh flight to save time!', 'success', 2.6);
  }
}

function updateEntities(floorObj, dt, time, moveSpeed, isTiptoe, hasSilent) {
  const ringY = floorObj.yOffset + 0.055;

  for (const ent of floorObj.entityInstances) {
    if (ent.type === 'dog') {
      if (ent.cooldown > 0) ent.cooldown = Math.max(0, ent.cooldown - dt);
      if (ent.alertTimer > 0) {
        ent.alertTimer -= dt;
        ent.head.position.y = 0.44 + Math.sin(time * 22) * 0.05;
        if (ent.alertTimer <= 0) ent.badge.redraw('Zzz 🐶', 'rgba(15, 23, 42, 0.72)', '#fde68a');
      } else {
        ent.body.scale.y = 0.65 + Math.sin(time * 2.5) * 0.05;
        ent.head.position.y = 0.34;
      }

      const dist = Math.hypot(state.playerX - ent.def.x, state.playerZ - ent.def.z);
      const loudApproach = dist < CONFIG.dogWakeRadius && moveSpeed > 0.25 && !isTiptoe && !hasSilent;
      const steppedOnDog = dist < CONFIG.dogTiptoeRadius && !state.isHiding;

      if ((loudApproach || steppedOnDog) && ent.cooldown <= 0) {
        ent.cooldown = CONFIG.dogCooldown;
        ent.alertTimer = 1.6;
        ent.badge.redraw('WOOF! 🐶', 'rgba(220, 38, 38, 0.95)', '#ffffff');
        sound.playBark();
        soundRings.spawn(ent.def.x, ent.def.z, { y: ringY, maxRadius: 3.4, color: 0xef4444, duration: 0.9, opacity: 0.85 });
        if (state.sleepyDustGrace <= 0) {
          state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.dogBarkNoise);
        }
        santa.setCallout('🐶 BARK!', 'rgba(220, 38, 38, 0.92)', '#fff7ed', 1.1);
        showToast('🐶 Woke the sleeping dog! Tiptoe gently past pets!', 'warn', 2.5);
      }
    } else if (ent.type === 'cat') {
      if (ent.cooldown > 0) ent.cooldown = Math.max(0, ent.cooldown - dt);
      ent.tail.rotation.z = Math.sin(time * 5.2) * 0.35;

      const dx = state.playerX - ent.x;
      const dz = state.playerZ - ent.z;
      const dist = Math.hypot(dx, dz);

      if (dist < CONFIG.catFollowRadius && dist > 0.95 && !state.isHiding) {
        const speed = 1.5;
        ent.x += (dx / dist) * speed * dt;
        ent.z += (dz / dist) * speed * dt;
        ent.group.position.set(ent.x, 0, ent.z);
        ent.group.rotation.y = Math.atan2(dx, dz);
      }

      if (dist < 1.5 && moveSpeed > CONFIG.catSpookSpeed && !hasSilent && ent.cooldown <= 0) {
        ent.cooldown = CONFIG.catCooldown;
        ent.alertTimer = 1.5;
        ent.badge.redraw('CRASH! 🐱', 'rgba(234, 88, 12, 0.95)', '#ffffff');
        sound.playCatCrash();
        soundRings.spawn(ent.x, ent.z, { y: ringY, maxRadius: 3.1, color: 0xf97316, duration: 0.85, opacity: 0.85 });
        if (state.sleepyDustGrace <= 0) {
          state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.catCrashNoise);
        }
        santa.setCallout('🐱 Mug Crash!', 'rgba(234, 88, 12, 0.92)', '#fff7ed', 1.1);
        showToast('🐱 Startled the curious cat and it knocked over a mug! Tiptoe near cats!', 'warn', 2.8);
      } else if (ent.alertTimer > 0) {
        ent.alertTimer -= dt;
        if (ent.alertTimer <= 0) ent.badge.redraw('🐱', 'rgba(15, 23, 42, 0.68)', '#fed7aa');
      }
    } else if (ent.type === 'kid') {
      ent.angle = ent.def.baseAngle + Math.sin(time * ent.def.sweepSpeed) * ent.def.sweepArc;
      ent.pivot.rotation.y = -ent.angle;

      const dx = state.playerX - ent.def.x;
      const dz = state.playerZ - ent.def.z;
      const dist = Math.hypot(dx, dz);

      let spotted = false;
      if (dist < ent.def.range && !state.isHiding) {
        const angleToPlayer = Math.atan2(dz, dx);
        let diff = angleToPlayer - ent.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= ent.def.halfCone) {
          spotted = true;
        }
      }

      if (spotted) {
        ent.coneMat.color.setHex(0xf87171);
        ent.coneMat.opacity = 0.48;
        ent.badge.redraw('👀 SANTA?!', 'rgba(220, 38, 38, 0.95)', '#ffffff');
        if (state.sleepyDustGrace <= 0) {
          state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.kidLightNoiseRate * dt);
        }
      } else {
        ent.coneMat.color.setHex(0xfef08a);
        ent.coneMat.opacity = 0.28;
        ent.badge.redraw('🔦 Peek!', 'rgba(120, 53, 15, 0.85)', '#fef08a');
      }
    } else if (ent.type === 'vacuum') {
      if (ent.cooldown > 0) ent.cooldown = Math.max(0, ent.cooldown - dt);
      const target = ent.def.waypoints[ent.wpIndex];
      const dx = target.x - ent.x;
      const dz = target.z - ent.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.14) {
        ent.wpIndex = (ent.wpIndex + 1) % ent.def.waypoints.length;
      } else {
        ent.x += (dx / dist) * ent.def.speed * dt;
        ent.z += (dz / dist) * ent.def.speed * dt;
        ent.group.position.set(ent.x, 0, ent.z);
        ent.group.rotation.y = Math.atan2(dx, dz);
      }

      const pDist = Math.hypot(state.playerX - ent.x, state.playerZ - ent.z);
      if (pDist < CONFIG.vacuumHitRadius && ent.cooldown <= 0) {
        ent.cooldown = CONFIG.vacuumCooldown;
        sound.playVacuumBeep();
        soundRings.spawn(ent.x, ent.z, { y: ringY, maxRadius: 3.1, color: 0x38bdf8, duration: 0.85, opacity: 0.85 });
        if (state.sleepyDustGrace <= 0) {
          state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.vacuumBumpNoise);
        }
        santa.setCallout('🤖 BEEP!', 'rgba(14, 116, 144, 0.92)', '#e0f2fe', 1.0);
        showToast('🤖 Bumped the patrolling robot vacuum!', 'warn', 2.2);
      }
    }
  }
}

function triggerResidentWakeUp(floorObj) {
  state.sleepyDust = Math.max(0, state.sleepyDust - 1);
  state.totalDustUsed += 1;
  state.houseDustUsed += 1;
  renderSleepyDustPouches();

  particles.spawnSleepyDustArc(
    new THREE.Vector3(state.playerX, floorObj.yOffset, state.playerZ),
    floorObj.getResidentWorldPos()
  );

  if (state.sleepyDust <= 0) {
    floorObj.setResidentState('awake');
    handleRunFailed('awake');
    return;
  }

  sound.playSleepyDust();
  state.sleepyDustGrace = CONFIG.sleepyDustDuration;
  state.noise = CONFIG.postWakeNoiseLevel;
  floorObj.setResidentState('dusted');
  santa.setCallout('✨ Sleepy Dust!', 'rgba(109, 40, 217, 0.92)', '#fef08a', 1.35);
  showToast(`Resident woke up! Tossed 1 Sleepy Dust (${state.sleepyDust} left).`, 'warn', 2.8);
}

// Button event bindings
dom.startBtn.addEventListener('click', () => startNewRun());
dom.feedCarrotBtn.addEventListener('click', () => feedCarrotDuringFlight());
dom.chimneyDropBtn.addEventListener('click', () => resolveChimneyDrop());
dom.mapBtn.addEventListener('click', () => {
  if (state.phase === 'house') openNeighborhoodMap();
});
dom.primaryEndBtn.addEventListener('click', () => {
  if (state.phase === 'houseClear') openNeighborhoodMap();
  else startNewRun();
});
dom.muteBtn.addEventListener('click', () => {
  sound.unlock();
  const next = !sound.muted;
  sound.setMuted(next);
  dom.muteBtn.textContent = next ? '🔇' : '🔊';
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

setPhaseOverlays();

// =========================================================================
// MAIN ANIMATION LOOP
// =========================================================================
const clock = new THREE.Clock();
const camTargetPos = new THREE.Vector3();
const camLookAt = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) dom.toast.classList.remove('is-visible');
  }

  // TITLE / MAP / SLEIGH FLIGHT
  if (state.phase === 'title' || state.phase === 'map' || state.phase === 'sleigh') {
    let speedMult = 1.0;
    let steerX = Math.sin(elapsed * 0.55) * 0.35;

    if (state.phase === 'sleigh') {
      state.globalTimeLeft -= dt;
      if (state.globalTimeLeft <= 0) {
        state.globalTimeLeft = 0;
        handleRunFailed('sunrise');
      }

      if (state.sleighBoostTimer > 0) {
        state.sleighBoostTimer = Math.max(0, state.sleighBoostTimer - dt);
        speedMult = CONFIG.sleighBoostMultiplier;
      }

      const move = input.getMoveVector();
      steerX = move.x;

      state.sleighProgress += (dt * speedMult) / CONFIG.sleighBaseDuration;
      syncSleighUI();

      state.sleighBellTimer -= dt;
      if (state.sleighBellTimer <= 0) {
        state.sleighBellTimer = speedMult > 1.2 ? 1.4 : 2.6;
        sound.playSleighBells();
      }

      if (state.sleighProgress >= 1) {
        startChimneyDrop(state.currentHouse);
      }
    }

    sleighRig.update(dt, elapsed, speedMult, steerX);
    camera.position.lerp(new THREE.Vector3(0, 6.2, 8.8), 1 - Math.exp(-4 * dt));
    camera.lookAt(0, 3.2, -3.5);
  }

  // CHIMNEY DROP MINI-GAME
  if (state.phase === 'chimney') {
    if (!state.chimneyResolved) {
      state.chimneyPhase += dt * CONFIG.chimneySpeed * Math.PI * 2;
      state.chimneyPos = 0.5 - 0.46 * Math.cos(state.chimneyPhase);
      dom.chimneyMarker.style.top = `${(state.chimneyPos * 100).toFixed(1)}%`;
    } else {
      state.chimneyFinishTimer -= dt;
      if (state.chimneyFinishTimer <= 0) {
        beginHouseInfiltration();
      }
    }
    if (currentDiorama) {
      currentDiorama.update(dt, elapsed, false, 'sleeping');
    }
  }

  // HOUSE INFILTRATION
  if (state.phase === 'house' && currentDiorama) {
    const house = state.currentHouse;
    const floorObj = currentDiorama.getFloor(state.activeFloor);
    const ringY = floorObj.yOffset + 0.055;

    state.globalTimeLeft -= dt;
    if (state.globalTimeLeft <= 0) {
      state.globalTimeLeft = 0;
      updateHouseHUD(null, null, false);
      handleRunFailed('sunrise');
    }

    if (state.stairCooldown > 0) state.stairCooldown = Math.max(0, state.stairCooldown - dt);
    if (state.sleepyDustGrace > 0) state.sleepyDustGrace = Math.max(0, state.sleepyDustGrace - dt);
    if (state.silentStepsTimer > 0) state.silentStepsTimer = Math.max(0, state.silentStepsTimer - dt);
    if (state.sootTimer > 0) state.sootTimer = Math.max(0, state.sootTimer - dt);

    if (state.coughTimer > 0) {
      state.coughTimer -= dt;
      if (state.coughTimer <= 0) {
        state.coughTimer = 0;
        sound.playCough();
        soundRings.spawn(state.playerX, state.playerZ, {
          y: ringY,
          maxRadius: 3.6,
          color: 0xef4444,
          duration: 0.95,
          opacity: 0.9,
        });
        if (state.sleepyDustGrace <= 0) {
          state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.cookieCoughNoiseSpike);
        }
        santa.setCallout('🗣️ *COUGH!*', 'rgba(220, 38, 38, 0.95)', '#ffffff', 1.25);
        showToast('🗣️ Dry cookie throat! Santa coughed loudly — drink Milk after cookies!', 'warn', 3.0);
      }
    }

    const vec = input.getMoveVector();
    const inputMag = Math.min(1, Math.hypot(vec.x, vec.z));
    const isTiptoe = input.isTiptoeing();
    const hasSilent = state.silentStepsTimer > 0;
    const hasSoot = state.sootTimer > 0;

    if (inputMag > 0.15 && input.isHiding()) {
      input.setHiding(false);
    }
    state.isHiding = input.isHiding();
    if (state.isHiding !== state.wasHiding) {
      state.wasHiding = state.isHiding;
      sound.playHide(state.isHiding);
      if (state.isHiding) {
        santa.setCallout('🎄 Statue Mode', 'rgba(14, 116, 144, 0.9)', '#e0f2fe', 0.95);
      }
    }

    let moveSpeed = 0;
    if (inputMag > 0.05 && !state.isHiding) {
      const targetSpeed = (isTiptoe ? CONFIG.tiptoeSpeed : CONFIG.walkSpeed) * inputMag;
      const resolved = resolvePlayerPosition(
        state.playerX + vec.x * targetSpeed * dt,
        state.playerZ + vec.z * targetSpeed * dt,
        floorObj.colliders
      );
      moveSpeed = Math.hypot(resolved.x - state.playerX, resolved.z - state.playerZ) / Math.max(dt, 0.0001);
      state.playerX = resolved.x;
      state.playerZ = resolved.z;

      const desiredYaw = Math.atan2(vec.x, vec.z);
      let deltaYaw = desiredYaw - state.playerYaw;
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      state.playerYaw += deltaYaw * Math.min(1, dt * CONFIG.turnSpeed);
    }

    // Collectibles on current floor
    for (const item of floorObj.itemInstances) {
      if (item.collected) continue;
      if (Math.hypot(state.playerX - item.data.x, state.playerZ - item.data.z) < 0.85) {
        collectItem(item, floorObj.yOffset);
      }
    }

    // Surface detection on current floor
    let standingCreak = null;
    for (const c of floorObj.creakyInstances) {
      if (pointInRect(state.playerX, state.playerZ, c.data)) {
        standingCreak = c;
        break;
      }
    }
    let standingLego = null;
    for (const l of floorObj.legoInstances) {
      if (pointInRect(state.playerX, state.playerZ, l.data)) {
        standingLego = l;
        break;
      }
    }
    let standingPaper = null;
    for (const p of floorObj.paperInstances) {
      if (pointInRect(state.playerX, state.playerZ, p.data)) {
        standingPaper = p;
        break;
      }
    }
    let onRug = false;
    if (!standingCreak && !standingLego && !standingPaper) {
      for (const r of floorObj.def.rugs || []) {
        if (pointInRect(state.playerX, state.playerZ, r)) {
          onRug = true;
          break;
        }
      }
    }

    state.activeSurface = standingLego
      ? 'lego'
      : standingCreak
      ? 'creaky'
      : standingPaper
      ? 'paper'
      : onRug
      ? 'rug'
      : 'hardwood';

    const isMoving = moveSpeed > 0.25;
    const sootMult = hasSoot ? CONFIG.sootNoiseMultiplier : 1.0;

    if (isMoving) {
      if (standingLego && standingLego.cooldown <= 0 && !hasSilent) {
        standingLego.cooldown = CONFIG.legoCooldown;
        sound.playLegoYelp();
        soundRings.spawn(state.playerX, state.playerZ, { y: ringY, maxRadius: 3.4, color: 0xef4444, duration: 0.9, opacity: 0.9 });
        if (state.sleepyDustGrace <= 0) {
          state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.noiseLegoSpike);
        }
        santa.setCallout('🧱 OW! LEGO!', 'rgba(220, 38, 38, 0.95)', '#ffffff', 1.15);
      }

      if (standingCreak && standingCreak.cooldown <= 0 && !hasSilent) {
        standingCreak.cooldown = CONFIG.creakCooldown;
        standingCreak.wobble = 1;
        if (isTiptoe) {
          if (state.sleepyDustGrace <= 0) {
            state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.noiseCreakTiptoeSpike);
          }
          sound.playCreak(true);
          soundRings.spawn(state.playerX, state.playerZ, { y: ringY, maxRadius: 1.45, color: 0xfde047, duration: 0.65, opacity: 0.55 });
          santa.setCallout('squeak...', 'rgba(161, 98, 7, 0.85)', '#fef9c3', 0.7);
        } else {
          state.houseCreaks += 1;
          if (state.sleepyDustGrace <= 0) {
            state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.noiseCreakWalkSpike * sootMult);
          }
          sound.playCreak(false);
          soundRings.spawn(state.playerX, state.playerZ, { y: ringY, maxRadius: 3.15, color: 0xf97316, duration: 0.9, opacity: 0.85 });
          santa.setCallout('CREAK!', 'rgba(220, 38, 38, 0.92)', '#fff7ed', 0.95);
        }
      }

      if (standingPaper && !hasSilent) {
        const paperRate = isTiptoe ? CONFIG.noisePaperTiptoeRate : CONFIG.noisePaperWalkRate;
        if (state.sleepyDustGrace <= 0) {
          state.noise = Math.min(CONFIG.noiseMax, state.noise + paperRate * dt);
        }
        state.paperSoundTimer -= dt;
        if (state.paperSoundTimer <= 0) {
          state.paperSoundTimer = isTiptoe ? 0.42 : 0.18;
          sound.playPaperCrinkle();
        }
      }

      let noiseRate = 0;
      if (!hasSilent) {
        if (isTiptoe) noiseRate = onRug ? CONFIG.noiseTiptoeRug : CONFIG.noiseTiptoeHardwood;
        else noiseRate = onRug ? CONFIG.noiseWalkRug : CONFIG.noiseWalkHardwood;
        noiseRate *= sootMult;
      }

      if (state.sleepyDustGrace <= 0) {
        if (noiseRate > 0) state.noise = Math.min(CONFIG.noiseMax, state.noise + noiseRate * dt);
        else state.noise = Math.max(0, state.noise - CONFIG.noiseDecayRate * 0.7 * dt);
      }

      state.ringTimer -= dt;
      if (state.ringTimer <= 0) {
        state.ringTimer = isTiptoe ? CONFIG.ringIntervalTiptoe : CONFIG.ringIntervalWalk;
        if (!hasSilent) sound.playStep({ tiptoe: isTiptoe, onRug, sooty: hasSoot });
        soundRings.spawn(state.playerX, state.playerZ, {
          y: ringY,
          maxRadius: hasSilent ? 0.55 : isTiptoe ? (onRug ? 0.65 : 0.95) : (onRug ? 1.15 : hasSoot ? 2.45 : 1.95),
          color: hasSilent ? 0x38bdf8 : hasSoot ? 0x71717a : isTiptoe ? 0x38bdf8 : onRug ? 0x6ee7b7 : 0xfbbf24,
          duration: isTiptoe ? 0.52 : 0.72,
          opacity: hasSilent ? 0.3 : isTiptoe ? 0.38 : 0.65,
        });
      }
    } else {
      const decay = CONFIG.noiseDecayRate + (state.isHiding ? CONFIG.noiseDecayHideBonus : 0);
      state.noise = Math.max(0, state.noise - decay * dt);
      state.ringTimer = Math.min(state.ringTimer, 0.08);
    }

    // Dynamic entities on current floor
    updateEntities(floorObj, dt, elapsed, moveSpeed, isTiptoe, hasSilent);

    // Check nearby unfinished tree on current floor
    let nearTree = null;
    for (const tr of floorObj.treeInstances) {
      if (Math.hypot(state.playerX - tr.data.x, state.playerZ - tr.data.z) <= tr.data.deliverRadius) {
        nearTree = tr;
        break;
      }
    }

    // Check nearby staircase on current floor
    state.nearStair = null;
    for (const st of floorObj.stairInstances) {
      if (Math.hypot(state.playerX - st.data.x, state.playerZ - st.data.z) <= st.data.radius) {
        state.nearStair = st.data;
        break;
      }
    }

    let isDelivering = false;
    if (nearTree && nearTree.delivered < nearTree.required && input.isInteracting() && !state.isHiding) {
      isDelivering = true;
      state.deliverProgress += dt;
      if (state.sleepyDustGrace <= 0 && !hasSilent) {
        state.noise = Math.min(CONFIG.noiseMax, state.noise + CONFIG.noiseDeliverRate * dt);
      }
      if (state.deliverProgress >= CONFIG.deliverDurationPerPresent) {
        state.deliverProgress = 0;
        nearTree.addPresent();
        sound.playPresentPlaced(state.presentsDelivered);
        particles.spawnBurst(
          new THREE.Vector3(nearTree.data.x - 0.5, floorObj.yOffset + 0.5, nearTree.data.z + 0.5),
          0xfde047,
          14
        );
        state.presentsDelivered += 1;
        state.totalPresentsDelivered += 1;
        state.score += 100;
        santa.setSackFullness(1 - state.presentsDelivered / house.presentsRequired);
        if (state.presentsDelivered >= house.presentsRequired) {
          santa.setCallout('🎁 All Done!', 'rgba(21, 128, 61, 0.92)', '#fef9c3', 1.2);
          showToast(
            state.activeFloor > 0
              ? 'All presents placed! Head downstairs to the 1st Floor fireplace!'
              : 'All presents placed! Slip back to the glowing fireplace!',
            'success',
            3.6
          );
        } else if (nearTree.delivered >= nearTree.required) {
          santa.setCallout('🎄 Tree Done!', 'rgba(21, 128, 61, 0.92)', '#fef9c3', 1.1);
          showToast(getNextObjectiveText(), 'success', 3.0);
        } else {
          santa.setCallout(`🎁 ${nearTree.delivered}/${nearTree.required}`, 'rgba(21, 128, 61, 0.9)', '#ffffff', 0.9);
        }
      }
    } else if (!nearTree) {
      state.deliverProgress = Math.max(0, state.deliverProgress - dt * 1.5);
    }

    // Return to Ground Floor fireplace to complete the house
    if (state.presentsDelivered >= house.presentsRequired && floorObj.def.fireplace) {
      const ez = floorObj.def.fireplace.exitZone;
      if (Math.hypot(state.playerX - ez.x, state.playerZ - ez.z) <= ez.radius) {
        handleHouseCleared();
      }
    }

    // Resident wake check on active floor
    let residentVisual = 'sleeping';
    if (state.phase === 'house') {
      if (state.noise >= CONFIG.noiseMax && state.sleepyDustGrace <= 0) {
        triggerResidentWakeUp(floorObj);
      }
      if (state.sleepyDustGrace > 0) residentVisual = 'dusted';
      else if (state.noise >= CONFIG.noiseStirThreshold) residentVisual = 'stirring';
      floorObj.setResidentState(residentVisual);
      updateHouseHUD(nearTree, state.nearStair, isTiptoe);
    }

    // Place Santa at current floor height & smoothly lift/lower camera to follow stories!
    santa.root.position.set(state.playerX, floorObj.yOffset, state.playerZ);
    santa.root.rotation.y = state.playerYaw;
    santa.update(dt, elapsed, moveSpeed, isTiptoe, isDelivering, state.isHiding, hasSilent, hasSoot);

    const fx = state.playerX * CONFIG.cameraFollowFactor;
    const fz = state.playerZ * CONFIG.cameraFollowFactor;
    camTargetPos.set(
      fx + CONFIG.cameraOffset.x,
      floorObj.yOffset + CONFIG.cameraOffset.y,
      fz + CONFIG.cameraOffset.z
    );
    camera.position.lerp(camTargetPos, 1 - Math.exp(-CONFIG.cameraLerp * dt));
    camLookAt.set(fx, floorObj.yOffset + 0.35, fz - 0.55);
    camera.lookAt(camLookAt);

    currentDiorama.update(dt, elapsed, state.presentsDelivered >= house.presentsRequired, residentVisual);
  } else if ((state.phase === 'houseClear' || state.phase === 'runWon' || state.phase === 'runLost') && currentDiorama) {
    currentDiorama.update(dt, elapsed, true, state.sleepyDust <= 0 ? 'awake' : 'sleeping');
  }

  soundRings.update(dt);
  particles.update(dt);
  snowfall.update(dt, elapsed);

  renderer.render(scene, camera);
}

animate();

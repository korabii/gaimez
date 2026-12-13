import * as THREE from 'three';
import { getTileGridCoords, SPECIAL_META } from './config.js';
import { sfx } from './audio.js';

const TILE_SIZE = 1.92;
const TILE_GAP = 0.14;
const TILE_STRIDE = TILE_SIZE + TILE_GAP;
const ROW_STEP_Y = 0.22;

function createTileTexture(tileNumber, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Base carved stone gradient
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  if (opts.isFinal) {
    grad.addColorStop(0, '#ffe37a');
    grad.addColorStop(1, '#d18e1d');
  } else if (opts.special) {
    grad.addColorStop(0, opts.special.color);
    grad.addColorStop(1, '#1d2d2c');
  } else if (opts.alt) {
    grad.addColorStop(0, '#366859');
    grad.addColorStop(1, '#23473d');
  } else {
    grad.addColorStop(0, '#4f7a68');
    grad.addColorStop(1, '#315447');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Inner carved border
  ctx.strokeStyle = opts.isFinal ? 'rgba(255,255,255,0.75)' : 'rgba(255, 240, 195, 0.22)';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 236);

  // Subtle highlight if ladder start or snake head
  if (opts.isLadderStart) {
    ctx.strokeStyle = '#6ef7b5';
    ctx.lineWidth = 12;
    ctx.strokeRect(14, 14, 228, 228);
  } else if (opts.isSnakeHead) {
    ctx.strokeStyle = '#ff6b78';
    ctx.lineWidth = 12;
    ctx.strokeRect(14, 14, 228, 228);
  }

  // Tile number in top-left
  ctx.fillStyle = opts.isFinal ? '#2a1800' : 'rgba(255, 248, 225, 0.92)';
  ctx.font = 'bold 52px Fredoka, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(String(tileNumber), 24, 20);

  // Center icon
  let centerIcon = '';
  let subLabel = '';
  if (opts.isFinal) {
    centerIcon = '👑';
    subLabel = 'BOSS';
  } else if (tileNumber === 1) {
    centerIcon = '🏁';
    subLabel = 'START';
  } else if (opts.special) {
    centerIcon = opts.special.icon;
    subLabel = opts.special.label;
  } else if (opts.isLadderStart) {
    centerIcon = '🪜';
    subLabel = 'CLIMB';
  } else if (opts.isSnakeHead) {
    centerIcon = '🐍';
    subLabel = 'DANGER';
  }

  if (centerIcon) {
    ctx.font = '74px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(centerIcon, 134, 142);

    ctx.fillStyle = opts.isFinal ? '#331c00' : 'rgba(255,255,255,0.88)';
    ctx.font = 'bold 24px Fredoka, sans-serif';
    ctx.fillText(subLabel, 128, 212);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSnakeSkinTexture(colorA, colorB) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = colorA;
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = colorB;
  for (let x = 0; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 16, 0);
    ctx.lineTo(x + 26, 64);
    ctx.lineTo(x + 10, 64);
    ctx.closePath();
    ctx.fill();
  }

  // Belly highlight stripe
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(0, 26, 256, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDieFaceTexture(pips) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#d9c7a3';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 120);

  const pos = {
    tl: [34, 34],
    tr: [94, 34],
    ml: [34, 64],
    c: [64, 64],
    mr: [94, 64],
    bl: [34, 94],
    br: [94, 94],
  };

  const layouts = {
    1: ['c'],
    2: ['tl', 'br'],
    3: ['tl', 'c', 'br'],
    4: ['tl', 'tr', 'bl', 'br'],
    5: ['tl', 'tr', 'c', 'bl', 'br'],
    6: ['tl', 'tr', 'ml', 'mr', 'bl', 'br'],
  };

  ctx.fillStyle = pips === 1 ? '#d93848' : '#1b2625';
  for (const key of layouts[pips]) {
    const [x, y] = pos[key];
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const DIE_ROTATIONS = {
  1: new THREE.Euler(0, 0, 0),
  6: new THREE.Euler(Math.PI, 0, 0),
  2: new THREE.Euler(-Math.PI / 2, 0, 0),
  5: new THREE.Euler(Math.PI / 2, 0, 0),
  3: new THREE.Euler(0, 0, Math.PI / 2),
  4: new THREE.Euler(0, 0, -Math.PI / 2),
};

export class Board3D {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f2524);
    this.scene.fog = new THREE.FogExp2(0x0f2524, 0.015);

    this.camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / container.clientHeight,
      0.1,
      200
    );

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    container.appendChild(this.renderer.domElement);

    this.boardGroup = new THREE.Group();
    this.scene.add(this.boardGroup);

    this.envGroup = new THREE.Group();
    this.scene.add(this.envGroup);

    this.diceGroup = new THREE.Group();
    this.scene.add(this.diceGroup);

    this.clock = new THREE.Clock();
    this.boardConfig = null;
    this.tilePositions = new Map();
    this.tileMeshes = new Map();
    this.ladderObjects = [];
    this.snakeObjects = [];
    this.pawns = new Map();
    this.crownMesh = null;
    this.fireflies = null;
    this.brazierLights = [];
    this.diceMeshes = [];

    // Camera state
    this.cameraMode = 'follow'; // 'follow' | 'overview'
    this.orbitYaw = 0;
    this.orbitPitch = 0.72;
    this.orbitDistance = 17;
    this.camTarget = new THREE.Vector3(0, 1.0, 0);
    this.desiredTarget = new THREE.Vector3(0, 1.0, 0);
    this.shakeAmount = 0;
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };

    this.setupLighting();
    this.setupDice();
    this.setupPointerControls();
    this.onResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.onResize);

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  setupLighting() {
    const hemi = new THREE.HemisphereLight(0xdff9f0, 0x1d342b, 0.9);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1cf, 1.45);
    sun.position.set(16, 28, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 75;
    const d = 18;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x4cc9f0, 0.45);
    rim.position.set(-18, 12, -16);
    this.scene.add(rim);
  }

  setupDice() {
    const materials = [
      new THREE.MeshStandardMaterial({ map: createDieFaceTexture(3), roughness: 0.3 }), // +X
      new THREE.MeshStandardMaterial({ map: createDieFaceTexture(4), roughness: 0.3 }), // -X
      new THREE.MeshStandardMaterial({ map: createDieFaceTexture(1), roughness: 0.3 }), // +Y
      new THREE.MeshStandardMaterial({ map: createDieFaceTexture(6), roughness: 0.3 }), // -Y
      new THREE.MeshStandardMaterial({ map: createDieFaceTexture(2), roughness: 0.3 }), // +Z
      new THREE.MeshStandardMaterial({ map: createDieFaceTexture(5), roughness: 0.3 }), // -Z
    ];

    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), materials);
      mesh.castShadow = true;
      mesh.visible = false;
      this.diceGroup.add(mesh);
      this.diceMeshes.push(mesh);
    }
  }

  setupPointerControls() {
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.orbitYaw -= dx * 0.0065;
      this.orbitPitch = Math.max(0.32, Math.min(1.28, this.orbitPitch + dy * 0.0055));
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.orbitDistance = Math.max(10, Math.min(34, this.orbitDistance + e.deltaY * 0.014));
      },
      { passive: false }
    );
  }

  handleResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'follow' ? 'overview' : 'follow';
    if (this.cameraMode === 'overview') {
      this.desiredTarget.set(0, 1.0, 0);
      this.orbitDistance = this.boardConfig && this.boardConfig.grid === 8 ? 20 : 25;
      this.orbitPitch = 0.85;
    } else {
      this.orbitDistance = 15;
      this.orbitPitch = 0.68;
    }
    return this.cameraMode;
  }

  focusPoint(vec3, distance = null) {
    if (this.cameraMode === 'overview') return;
    this.desiredTarget.copy(vec3);
    if (distance !== null) {
      this.orbitDistance = distance;
    }
  }

  focusTile(tileNumber) {
    const pos = this.tilePositions.get(tileNumber);
    if (pos) {
      this.focusPoint(pos);
    }
  }

  shake(amount = 0.55) {
    this.shakeAmount = Math.max(this.shakeAmount, amount);
  }

  clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
    }
  }

  buildBoard(boardConfig, players) {
    this.boardConfig = boardConfig;
    this.clearGroup(this.boardGroup);
    this.clearGroup(this.envGroup);
    this.tilePositions.clear();
    this.tileMeshes.clear();
    this.ladderObjects = [];
    this.snakeObjects = [];
    this.pawns.clear();
    this.brazierLights = [];

    const grid = boardConfig.grid;
    const halfSpan = ((grid - 1) * TILE_STRIDE) / 2;
    const ladderStarts = new Set(boardConfig.ladders.map((l) => l.start));
    const snakeHeads = new Set(boardConfig.snakes.map((s) => s.head));

    // Jungle Island base & stone plinth
    const boardSpan = grid * TILE_STRIDE + 2.4;
    const islandGeo = new THREE.CylinderGeometry(boardSpan * 0.84, boardSpan * 0.96, 2.2, 12);
    const islandMat = new THREE.MeshStandardMaterial({ color: 0x1c3d32, roughness: 0.95 });
    const island = new THREE.Mesh(islandGeo, islandMat);
    island.position.y = -1.35;
    island.receiveShadow = true;
    this.envGroup.add(island);

    // Subtle temple water ring
    const waterGeo = new THREE.CylinderGeometry(boardSpan * 1.45, boardSpan * 1.45, 0.2, 32);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x12474c,
      roughness: 0.22,
      metalness: 0.25,
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.position.y = -2.1;
    this.envGroup.add(water);

    // Stone border frame
    const frameGeo = new THREE.BoxGeometry(boardSpan, 0.7, boardSpan);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b4942, roughness: 0.88 });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    frame.position.y = -0.35;
    frame.receiveShadow = true;
    this.boardGroup.add(frame);

    // Build tiered tiles
    const sideMat = new THREE.MeshStandardMaterial({ color: 0x2a3b34, roughness: 0.9 });
    for (let num = 1; num <= boardConfig.size; num++) {
      const { row, col } = getTileGridCoords(num, grid);
      const x = col * TILE_STRIDE - halfSpan;
      const z = halfSpan - row * TILE_STRIDE; // Row 0 at front (+Z), climbs backward (-Z)
      const topY = 0.22 + row * ROW_STEP_Y;
      const tileH = topY + 0.25;

      const specialKey = boardConfig.specials[num];
      const tex = createTileTexture(num, {
        alt: (row + col) % 2 === 1,
        isFinal: num === boardConfig.size,
        isLadderStart: ladderStarts.has(num),
        isSnakeHead: snakeHeads.has(num),
        special: specialKey ? SPECIAL_META[specialKey] : null,
      });

      const topMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: num === boardConfig.size ? 0.35 : 0.65,
        metalness: num === boardConfig.size ? 0.25 : 0.05,
      });

      const materials = [sideMat, sideMat, topMat, sideMat, sideMat, sideMat];
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(TILE_SIZE, tileH, TILE_SIZE), materials);
      mesh.position.set(x, tileH / 2 - 0.25, z);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      this.boardGroup.add(mesh);

      this.tilePositions.set(num, new THREE.Vector3(x, topY, z));
      this.tileMeshes.set(num, mesh);
    }

    // Build 3D Ladders
    boardConfig.ladders.forEach((ladder, idx) => {
      const obj = this.createLadderMesh(ladder);
      this.boardGroup.add(obj.group);
      this.ladderObjects.push({ data: ladder, idx, ...obj });
    });

    // Build 3D Snakes
    boardConfig.snakes.forEach((snake, idx) => {
      const obj = this.createSnakeMesh(snake, idx);
      this.boardGroup.add(obj.group);
      this.snakeObjects.push({ data: snake, idx, ...obj });
    });

    // Build decorative jungle palms, temple pillars & fireflies
    this.buildEnvironmentProps(boardSpan);

    // Build Player Pawns & floating Leader Crown
    this.buildCrown();
    players.forEach((p) => {
      const pawn = this.createPawnMesh(p);
      this.boardGroup.add(pawn);
      this.pawns.set(p.id, pawn);
    });
    this.syncAllPawns(players);

    // Default framing
    this.orbitYaw = 0;
    this.orbitPitch = 0.72;
    this.orbitDistance = grid === 8 ? 17 : 21;
    this.desiredTarget.copy(this.tilePositions.get(1));
    this.camTarget.copy(this.desiredTarget);
  }

  createLadderMesh(ladder) {
    const start = this.tilePositions.get(ladder.start).clone();
    const end = this.tilePositions.get(ladder.end).clone();
    start.y += 0.08;
    end.y += 0.12;

    const group = new THREE.Group();
    const dir = new THREE.Vector3().subVectors(end, start);
    const length = dir.length();
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);

    const railMat = new THREE.MeshStandardMaterial({
      color: 0xd99b43,
      roughness: 0.55,
      emissive: 0x261602,
      emissiveIntensity: 0.25,
    });
    const rungMat = new THREE.MeshStandardMaterial({
      color: 0xf4c76b,
      roughness: 0.5,
      emissive: 0x3b2404,
      emissiveIntensity: 0.25,
    });

    const ladderLocal = new THREE.Group();
    const halfWidth = 0.34;
    const railGeo = new THREE.CylinderGeometry(0.075, 0.075, length, 8);
    const leftRail = new THREE.Mesh(railGeo, railMat);
    leftRail.position.x = -halfWidth;
    leftRail.castShadow = true;
    const rightRail = new THREE.Mesh(railGeo, railMat);
    rightRail.position.x = halfWidth;
    rightRail.castShadow = true;
    ladderLocal.add(leftRail, rightRail);

    const rungCount = Math.max(4, Math.floor(length / 0.65));
    const rungGeo = new THREE.CylinderGeometry(0.055, 0.055, halfWidth * 2, 8);
    rungGeo.rotateZ(Math.PI / 2);
    for (let i = 1; i < rungCount; i++) {
      const t = i / rungCount - 0.5;
      const rung = new THREE.Mesh(rungGeo, rungMat);
      rung.position.y = t * length;
      rung.castShadow = true;
      ladderLocal.add(rung);
    }

    // Orient local +Y along dir
    const up = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    ladderLocal.quaternion.copy(quat);
    ladderLocal.position.copy(mid);
    // Lift slightly above board surface so rails never clip
    ladderLocal.position.y += 0.26;
    group.add(ladderLocal);

    // Base glow ring
    const ringGeo = new THREE.RingGeometry(0.45, 0.62, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x6ef7b5,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(start.x, start.y + 0.02, start.z);
    group.add(ring);

    return { group, railMat, rungMat, start, end, highlightTimer: 0 };
  }

  createSnakeMesh(snake, idx) {
    const headPos = this.tilePositions.get(snake.head).clone();
    const tailPos = this.tilePositions.get(snake.tail).clone();
    headPos.y += 0.26;
    tailPos.y += 0.14;

    const group = new THREE.Group();
    const dir = new THREE.Vector3().subVectors(tailPos, headPos);
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    const waveSign = idx % 2 === 0 ? 1 : -1;

    const points = [];
    const steps = 6;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pt = new THREE.Vector3().lerpVectors(headPos, tailPos, t);
      const sway = Math.sin(t * Math.PI * 2.5) * 0.72 * waveSign * Math.sin(t * Math.PI);
      pt.addScaledVector(perp, sway);
      // Arch slightly above the stepped tiles
      pt.y += 0.18 + Math.sin(t * Math.PI) * 0.34;
      points.push(pt);
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 44, 0.17, 10, false);
    const skinTex = createSnakeSkinTexture(snake.colorA, snake.colorB);
    const bodyMat = new THREE.MeshStandardMaterial({
      map: skinTex,
      roughness: 0.42,
      metalness: 0.08,
    });
    const bodyMesh = new THREE.Mesh(tubeGeo, bodyMat);
    bodyMesh.castShadow = true;
    group.add(bodyMesh);

    // Cobra Head group
    const headGroup = new THREE.Group();
    headGroup.position.copy(points[0]);
    headGroup.position.y += 0.12;

    // Look slightly toward forward/camera or along inverse body direction
    const forward = new THREE.Vector3().subVectors(points[0], points[1]).normalize();
    headGroup.lookAt(headGroup.position.clone().add(forward));

    const headMat = new THREE.MeshStandardMaterial({ color: snake.colorA, roughness: 0.35 });
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), headMat);
    snout.scale.set(1.0, 0.75, 1.35);
    snout.castShadow = true;
    headGroup.add(snout);

    // Flared cobra hood
    const hoodMat = new THREE.MeshStandardMaterial({ color: snake.colorB, roughness: 0.45 });
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), hoodMat);
    hood.scale.set(1.25, 0.95, 0.42);
    hood.position.set(0, 0.02, -0.14);
    headGroup.add(hood);

    // Glowing eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe84d });
    const eyeGeo = new THREE.SphereGeometry(0.065, 8, 8);
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.13, 0.1, 0.18);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.13, 0.1, 0.18);
    headGroup.add(leftEye, rightEye);

    // Red tongue
    const tongueMat = new THREE.MeshBasicMaterial({ color: 0xff2b4f });
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.015, 0.28), tongueMat);
    tongue.position.set(0, -0.02, 0.42);
    headGroup.add(tongue);

    group.add(headGroup);

    return {
      group,
      headGroup,
      baseHeadY: headGroup.position.y,
      curve,
      lungeTimer: 0,
      phase: idx * 1.1,
    };
  }

  buildEnvironmentProps(boardSpan) {
    const cornerDist = boardSpan * 0.56;
    const corners = [
      [-cornerDist, -cornerDist],
      [cornerDist, -cornerDist],
      [-cornerDist, cornerDist],
      [cornerDist, cornerDist],
    ];

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x4b5c54, roughness: 0.9 });
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb733 });

    corners.forEach(([cx, cz]) => {
      const pillar = new THREE.Group();
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 3.6, 8), stoneMat);
      col.position.y = 1.4;
      col.castShadow = true;
      pillar.add(col);

      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.48, 0.55, 8), stoneMat);
      bowl.position.y = 3.35;
      pillar.add(bowl);

      const flame = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), flameMat);
      flame.position.y = 3.85;
      pillar.add(flame);

      const light = new THREE.PointLight(0xffaa33, 1.4, 14);
      light.position.set(0, 4.1, 0);
      pillar.add(light);
      this.brazierLights.push({ light, flame, offset: Math.random() * 10 });

      pillar.position.set(cx, 0, cz);
      this.envGroup.add(pillar);
    });

    // Stylized jungle palm trees around perimeter
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x267a48, roughness: 0.7 });
    const treeCount = 10;
    const radius = boardSpan * 0.7;
    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2 + 0.3;
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 3.8, 7), trunkMat);
      trunk.position.y = 1.6;
      trunk.rotation.z = 0.14;
      tree.add(trunk);

      for (let f = 0; f < 5; f++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 5), leafMat);
        frond.position.set(0.25, 3.4, 0);
        frond.rotation.z = 1.15;
        frond.rotation.y = (f / 5) * Math.PI * 2;
        tree.add(frond);
      }

      tree.position.set(Math.cos(angle) * radius, -0.4, Math.sin(angle) * radius);
      tree.rotation.y = Math.random() * Math.PI * 2;
      this.envGroup.add(tree);
    }

    // Floating temple fireflies
    const count = 70;
    const posArr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      posArr[i * 3] = (Math.random() - 0.5) * boardSpan * 1.4;
      posArr[i * 3 + 1] = 0.8 + Math.random() * 6.5;
      posArr[i * 3 + 2] = (Math.random() - 0.5) * boardSpan * 1.4;
    }
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    const ffMat = new THREE.PointsMaterial({
      color: 0xffe484,
      size: 0.22,
      transparent: true,
      opacity: 0.75,
    });
    this.fireflies = new THREE.Points(ffGeo, ffMat);
    this.envGroup.add(this.fireflies);
  }

  buildCrown() {
    const group = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd740,
      metalness: 0.7,
      roughness: 0.2,
      emissive: 0x5c3e00,
      emissiveIntensity: 0.4,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.16, 8), goldMat);
    group.add(base);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 5), goldMat);
      spike.position.set(Math.cos(a) * 0.17, 0.14, Math.sin(a) * 0.17);
      group.add(spike);
    }
    group.visible = false;
    this.boardGroup.add(group);
    this.crownMesh = group;
  }

  createPawnMesh(player) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: player.hex,
      roughness: 0.35,
      metalness: 0.12,
    });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ea, roughness: 0.4 });

    // Pedestal base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.16, 16), baseMat);
    base.position.y = 0.08;
    base.castShadow = true;
    group.add(base);

    // Body cone/capsule
    const torso = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.65, 14), bodyMat);
    torso.position.y = 0.48;
    torso.castShadow = true;
    group.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bodyMat);
    head.position.y = 0.92;
    head.castShadow = true;
    group.add(head);

    // Cute eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const eyeGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const le = new THREE.Mesh(eyeGeo, eyeMat);
    le.position.set(-0.08, 0.95, 0.2);
    const re = new THREE.Mesh(eyeGeo, eyeMat);
    re.position.set(0.08, 0.95, 0.2);
    group.add(le, re);

    // Distinct character ear/crest accents
    if (player.shape === 'fox') {
      const earGeo = new THREE.ConeGeometry(0.08, 0.2, 5);
      const earL = new THREE.Mesh(earGeo, bodyMat);
      earL.position.set(-0.14, 1.14, 0);
      earL.rotation.z = 0.25;
      const earR = new THREE.Mesh(earGeo, bodyMat);
      earR.position.set(0.14, 1.14, 0);
      earR.rotation.z = -0.25;
      group.add(earL, earR);
    } else if (player.shape === 'owl') {
      const beak = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.14, 4),
        new THREE.MeshStandardMaterial({ color: 0xffc83d })
      );
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.9, 0.25);
      group.add(beak);
    } else if (player.shape === 'frog') {
      const bumpGeo = new THREE.SphereGeometry(0.08, 8, 8);
      const bL = new THREE.Mesh(bumpGeo, bodyMat);
      bL.position.set(-0.12, 1.12, 0.08);
      const bR = new THREE.Mesh(bumpGeo, bodyMat);
      bR.position.set(0.12, 1.12, 0.08);
      group.add(bL, bR);
    } else {
      const mane = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.07, 8, 14),
        new THREE.MeshStandardMaterial({ color: 0xc97b18, roughness: 0.6 })
      );
      mane.position.set(0, 0.92, -0.02);
      group.add(mane);
    }

    return group;
  }

  getPawnWorldPos(tileNumber, slotIndex = 0, totalOnTile = 1) {
    const base = this.tilePositions.get(tileNumber).clone();
    if (totalOnTile > 1) {
      const offsets = [
        [-0.42, -0.35],
        [0.42, -0.35],
        [-0.42, 0.4],
        [0.42, 0.4],
      ];
      const [ox, oz] = offsets[slotIndex % 4];
      base.x += ox;
      base.z += oz;
    }
    return base;
  }

  syncAllPawns(players) {
    // Group players by tile to avoid clipping
    const byTile = new Map();
    players.forEach((p) => {
      if (!byTile.has(p.tile)) byTile.set(p.tile, []);
      byTile.get(p.tile).push(p);
    });

    byTile.forEach((list, tile) => {
      list.forEach((p, idx) => {
        const mesh = this.pawns.get(p.id);
        if (mesh) {
          mesh.position.copy(this.getPawnWorldPos(tile, idx, list.length));
        }
      });
    });

    this.updateLeaderCrown(players);
  }

  updateLeaderCrown(players) {
    if (!this.crownMesh) return;
    let leader = null;
    let maxTile = 1;
    for (const p of players) {
      if (p.tile > maxTile) {
        maxTile = p.tile;
        leader = p;
      }
    }
    if (leader && maxTile > 1) {
      const pawn = this.pawns.get(leader.id);
      if (pawn) {
        this.crownMesh.visible = true;
        this.crownMesh.position.set(pawn.position.x, pawn.position.y + 1.55, pawn.position.z);
        this.crownOwnerId = leader.id;
        return;
      }
    }
    this.crownMesh.visible = false;
    this.crownOwnerId = null;
  }

  async rollDice3D(values, focusTileNum) {
    sfx.diceRoll();
    const origin = this.tilePositions.get(focusTileNum) || new THREE.Vector3(0, 1, 0);
    const count = values.length;

    const starts = [];
    const ends = [];
    const targetRots = [];

    for (let i = 0; i < 2; i++) {
      const die = this.diceMeshes[i];
      if (i < count) {
        die.visible = true;
        const spread = count === 2 ? (i === 0 ? -0.95 : 0.95) : 0;
        const startPos = new THREE.Vector3(origin.x + spread, origin.y + 6.5, origin.z + 2.5);
        const endPos = new THREE.Vector3(origin.x + spread, origin.y + 2.3, origin.z);
        starts.push(startPos);
        ends.push(endPos);

        const baseRot = DIE_ROTATIONS[values[i]];
        targetRots.push(
          new THREE.Euler(
            baseRot.x + Math.PI * 2 * (2 + i),
            baseRot.y + Math.PI * 2 * 2,
            baseRot.z + Math.PI * 2 * (1 + i)
          )
        );
      } else {
        die.visible = false;
      }
    }

    this.focusPoint(new THREE.Vector3(origin.x, origin.y + 1.4, origin.z));

    const duration = 820;
    const startTime = performance.now();

    await new Promise((resolve) => {
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / duration);
        const easeOut = 1 - Math.pow(1 - t, 3);
        const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 2.6;

        for (let i = 0; i < count; i++) {
          const die = this.diceMeshes[i];
          die.position.lerpVectors(starts[i], ends[i], easeOut);
          die.position.y += bounce;
          die.rotation.set(
            targetRots[i].x * easeOut,
            targetRots[i].y * easeOut,
            targetRots[i].z * easeOut
          );
        }

        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          resolve();
        }
      };
      requestAnimationFrame(step);
    });

    await new Promise((r) => setTimeout(r, 340));
    this.diceMeshes.forEach((d) => {
      d.visible = false;
    });
  }

  async movePawnStepByStep(player, fromTile, toTile, allPlayers) {
    const pawn = this.pawns.get(player.id);
    if (!pawn) return;
    const stepDir = toTile >= fromTile ? 1 : -1;
    let cur = fromTile;
    let hopIdx = 0;

    while (cur !== toTile) {
      const next = cur + stepDir;
      const startPos = pawn.position.clone();
      const endPos = this.getPawnWorldPos(next, 0, 1);

      // Face movement direction
      const dx = endPos.x - startPos.x;
      const dz = endPos.z - startPos.z;
      if (Math.hypot(dx, dz) > 0.01) {
        pawn.rotation.y = Math.atan2(dx, dz);
      }

      sfx.hop(hopIdx++);
      this.focusPoint(endPos);

      await this.animateArc(pawn, startPos, endPos, 0.95, 210);
      cur = next;
    }

    player.tile = toTile;
    this.syncAllPawns(allPlayers);
  }

  async animateLadderClimb(player, ladder, allPlayers) {
    const pawn = this.pawns.get(player.id);
    const lObj = this.ladderObjects.find((o) => o.data.start === ladder.start);
    if (lObj) lObj.highlightTimer = 2.0;

    sfx.ladderClimb();
    const startPos = this.tilePositions.get(ladder.start).clone();
    const endPos = this.tilePositions.get(ladder.end).clone();
    const duration = 950;
    const t0 = performance.now();

    await new Promise((resolve) => {
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / duration);
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        pawn.position.lerpVectors(startPos, endPos, ease);
        pawn.position.y += 0.35 + Math.sin(t * Math.PI * 8) * 0.08;
        this.focusPoint(pawn.position);
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });

    player.tile = ladder.end;
    this.syncAllPawns(allPlayers);
  }

  async animateSnakeSlide(player, snake, allPlayers) {
    const pawn = this.pawns.get(player.id);
    const sObj = this.snakeObjects.find((o) => o.data.head === snake.head);
    if (sObj) sObj.lungeTimer = 1.4;

    sfx.snakeHiss();
    this.shake(0.5);

    const curve = sObj ? sObj.curve : null;
    const startPos = this.tilePositions.get(snake.head).clone();
    const endPos = this.tilePositions.get(snake.tail).clone();
    const duration = 1100;
    const t0 = performance.now();

    await new Promise((resolve) => {
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / duration);
        const ease = t * t * (3 - 2 * t);
        if (curve) {
          const pt = curve.getPoint(ease);
          pawn.position.set(pt.x, pt.y + 0.12, pt.z);
        } else {
          pawn.position.lerpVectors(startPos, endPos, ease);
        }
        pawn.rotation.y += 0.28;
        this.focusPoint(pawn.position);
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });

    pawn.rotation.y = 0;
    player.tile = snake.tail;
    this.syncAllPawns(allPlayers);
  }

  async animateTeleportSwap(playerA, playerB, allPlayers) {
    const pawnA = this.pawns.get(playerA.id);
    const pawnB = this.pawns.get(playerB.id);
    const startA = pawnA.position.clone();
    const startB = pawnB.position.clone();
    await Promise.all([
      this.animateArc(pawnA, startA, startB, 3.2, 650),
      this.animateArc(pawnB, startB, startA, 3.2, 650),
    ]);
    this.syncAllPawns(allPlayers);
  }

  animateArc(mesh, start, end, arcHeight, duration) {
    const t0 = performance.now();
    return new Promise((resolve) => {
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / duration);
        mesh.position.lerpVectors(start, end, t);
        mesh.position.y += Math.sin(t * Math.PI) * arcHeight;
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  triggerSnakeLunge(headTile) {
    const sObj = this.snakeObjects.find((o) => o.data.head === headTile);
    if (sObj) sObj.lungeTimer = 1.2;
  }

  animate() {
    requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    // Animate snakes swaying & lunging
    for (const s of this.snakeObjects) {
      let lunge = 0;
      if (s.lungeTimer > 0) {
        s.lungeTimer = Math.max(0, s.lungeTimer - dt);
        lunge = Math.sin(s.lungeTimer * Math.PI * 3) * 0.42;
      }
      s.headGroup.position.y = s.baseHeadY + Math.sin(elapsed * 2.6 + s.phase) * 0.08 + Math.max(0, lunge);
      s.headGroup.rotation.z = Math.sin(elapsed * 2.1 + s.phase) * 0.14;
    }

    // Animate highlighted ladders
    for (const l of this.ladderObjects) {
      if (l.highlightTimer > 0) {
        l.highlightTimer = Math.max(0, l.highlightTimer - dt);
        const pulse = 0.4 + Math.abs(Math.sin(elapsed * 12)) * 1.1;
        l.railMat.emissiveIntensity = pulse;
        l.rungMat.emissiveIntensity = pulse;
      } else {
        l.railMat.emissiveIntensity = 0.22;
        l.rungMat.emissiveIntensity = 0.22;
      }
    }

    // Animate fireflies & braziers
    if (this.fireflies) {
      this.fireflies.rotation.y = elapsed * 0.035;
      this.fireflies.position.y = Math.sin(elapsed * 0.9) * 0.25;
    }
    for (const b of this.brazierLights) {
      const flicker = 1.25 + Math.sin(elapsed * 9 + b.offset) * 0.22;
      b.light.intensity = flicker;
      b.flame.scale.setScalar(0.92 + Math.sin(elapsed * 11 + b.offset) * 0.12);
    }

    // Animate floating leader crown
    if (this.crownMesh && this.crownMesh.visible && this.crownOwnerId !== null) {
      const pawn = this.pawns.get(this.crownOwnerId);
      if (pawn) {
        this.crownMesh.position.set(
          pawn.position.x,
          pawn.position.y + 1.55 + Math.sin(elapsed * 3.5) * 0.09,
          pawn.position.z
        );
        this.crownMesh.rotation.y = elapsed * 1.8;
      }
    }

    // Smooth camera orbit follow
    this.camTarget.lerp(this.desiredTarget, 1 - Math.exp(-5.5 * dt));

    const horizDist = Math.cos(this.orbitPitch) * this.orbitDistance;
    const camX = this.camTarget.x + Math.sin(this.orbitYaw) * horizDist;
    const camY = this.camTarget.y + Math.sin(this.orbitPitch) * this.orbitDistance;
    const camZ = this.camTarget.z + Math.cos(this.orbitYaw) * horizDist;

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeAmount > 0.01) {
      shakeX = (Math.random() - 0.5) * this.shakeAmount;
      shakeY = (Math.random() - 0.5) * this.shakeAmount;
      this.shakeAmount *= Math.exp(-6 * dt);
    }

    this.camera.position.set(camX + shakeX, camY + shakeY, camZ);
    this.camera.lookAt(this.camTarget);

    this.renderer.render(this.scene, this.camera);
  }
}

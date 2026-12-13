import * as THREE from 'three';
import { CONFIG, COLORS } from './config.js';
import { getHouseFloors } from './levels.js';

function makeMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.82,
    metalness: opts.metalness ?? 0.05,
    ...opts,
  });
}

function makeTextSprite(initialText = 'Zzz', bg = 'rgba(15, 23, 42, 0.72)', fg = '#e2e8f0') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.6, 0.8, 1);

  function redraw(text, fillBg = bg, fillFg = fg) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!text) {
      texture.needsUpdate = true;
      sprite.visible = false;
      return;
    }
    sprite.visible = true;
    ctx.fillStyle = fillBg;
    ctx.beginPath();
    ctx.roundRect(18, 24, 220, 80, 26);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = 'bold 40px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fillFg;
    ctx.fillText(text, 128, 66);
    texture.needsUpdate = true;
  }

  redraw(initialText);
  return { sprite, redraw };
}

export function createSantaMesh() {
  const root = new THREE.Group();
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const redMat = makeMat(COLORS.santaRed, { roughness: 0.75 });
  const trimMat = makeMat(COLORS.santaTrim, { roughness: 0.9 });
  const skinMat = makeMat(COLORS.santaSkin, { roughness: 0.65 });
  const beltMat = makeMat(COLORS.santaBelt, { roughness: 0.5 });
  const goldMat = makeMat(COLORS.gold, { roughness: 0.3, metalness: 0.65 });
  const sackMat = makeMat(0x8c5530, { roughness: 0.92 });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  // Silent-steps magical aura ring under Santa when cookie buff is active
  const silentAura = new THREE.Mesh(
    new THREE.RingGeometry(0.44, 0.58, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  silentAura.rotation.x = -Math.PI / 2;
  silentAura.position.y = 0.045;
  root.add(silentAura);

  // Legs / boots
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.24, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.14, 0.24, 0);

  const bootGeo = new THREE.BoxGeometry(0.18, 0.22, 0.26);
  const leftBoot = new THREE.Mesh(bootGeo, beltMat);
  leftBoot.position.set(0, -0.11, 0.03);
  leftBoot.castShadow = true;
  leftLeg.add(leftBoot);

  const rightBoot = new THREE.Mesh(bootGeo, beltMat);
  rightBoot.position.set(0, -0.11, 0.03);
  rightBoot.castShadow = true;
  rightLeg.add(rightBoot);
  bodyRig.add(leftLeg, rightLeg);

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.39, 0.64, 14), redMat);
  torso.position.y = 0.54;
  torso.castShadow = true;
  bodyRig.add(torso);

  const coatHem = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.41, 0.11, 14), trimMat);
  coatHem.position.y = 0.27;
  bodyRig.add(coatHem);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.37, 0.1, 14), beltMat);
  belt.position.y = 0.48;
  bodyRig.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), goldMat);
  buckle.position.set(0, 0.48, 0.35);
  bodyRig.add(buckle);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 0.72, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 0.72, 0);

  const armGeo = new THREE.CapsuleGeometry(0.085, 0.22, 4, 8);
  const lArmMesh = new THREE.Mesh(armGeo, redMat);
  lArmMesh.position.y = -0.13;
  lArmMesh.castShadow = true;
  const lMitten = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), beltMat);
  lMitten.position.y = -0.27;
  leftArm.add(lArmMesh, lMitten);

  const rArmMesh = new THREE.Mesh(armGeo, redMat);
  rArmMesh.position.y = -0.13;
  rArmMesh.castShadow = true;
  const rMitten = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), beltMat);
  rMitten.position.y = -0.27;
  rightArm.add(rArmMesh, rMitten);
  bodyRig.add(leftArm, rightArm);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 0.98, 0);
  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), skinMat);
  headSphere.castShadow = true;
  head.add(headSphere);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), makeMat(0xf08a8a));
  nose.position.set(0, -0.01, 0.21);
  head.add(nose);

  const eyeGeo = new THREE.SphereGeometry(0.025, 8, 8);
  const eyeMat = makeMat(0x1b1e24);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.07, 0.04, 0.19);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.07, 0.04, 0.19);
  head.add(leftEye, rightEye);

  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.34, 10), trimMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, -0.13, 0.12);
  head.add(beard);

  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 8, 16), trimMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.y = 0.15;
  head.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 12), redMat);
  hatCone.position.set(0, 0.34, -0.04);
  hatCone.rotation.x = -0.22;
  hatCone.castShadow = true;
  head.add(hatCone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), trimMat);
  pom.position.set(0, 0.52, -0.14);
  head.add(pom);

  bodyRig.add(head);

  // Toy sack
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 10), sackMat);
  sack.scale.set(1.0, 1.18, 0.85);
  sack.position.set(0.04, 0.68, -0.34);
  sack.castShadow = true;
  bodyRig.add(sack);

  const sackTie = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 6, 12), goldMat);
  sackTie.rotation.x = Math.PI / 2;
  sackTie.position.set(0.04, 0.96, -0.32);
  bodyRig.add(sackTie);

  // Decoration pedestal ring shown when Santa freezes as a holiday decoration!
  const statueBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.52, 0.12, 14),
    makeMat(COLORS.gold, { roughness: 0.35, metalness: 0.55 })
  );
  statueBase.position.y = 0.06;
  statueBase.visible = false;
  root.add(statueBase);

  const callout = makeTextSprite('', 'rgba(180, 45, 35, 0.88)', '#fff7ed');
  callout.sprite.position.set(0, 2.0, 0);
  callout.sprite.scale.set(1.65, 0.75, 1);
  root.add(callout.sprite);

  let walkPhase = 0;
  let calloutTimer = 0;

  return {
    root,
    setCallout(text, bg = 'rgba(217, 70, 35, 0.92)', fg = '#fff7ed', duration = 1.05) {
      callout.redraw(text, bg, fg);
      calloutTimer = duration;
    },
    setSackFullness(ratio) {
      const s = 0.55 + 0.45 * Math.max(0, Math.min(1, ratio));
      sack.scale.set(s, s * 1.15, s * 0.85);
    },
    update(dt, time, speed, isTiptoe, isDelivering, isHiding, hasSilentBuff, hasSoot) {
      if (calloutTimer > 0) {
        calloutTimer -= dt;
        callout.sprite.position.y = 1.98 + (1.05 - Math.max(0, calloutTimer)) * 0.32;
        if (calloutTimer <= 0) callout.redraw('');
      }

      // Silent Steps / Sooty Boots visual cues
      if (hasSilentBuff) {
        silentAura.material.color.setHex(0x38bdf8);
        silentAura.material.opacity = 0.45 + 0.25 * Math.sin(time * 6);
        silentAura.scale.setScalar(1 + 0.08 * Math.sin(time * 6));
      } else if (hasSoot) {
        silentAura.material.color.setHex(0x52525b);
        silentAura.material.opacity = 0.5;
        silentAura.scale.setScalar(1.05);
      } else {
        silentAura.material.opacity = 0;
      }

      // Freeze / Hide as Holiday Decoration pose
      statueBase.visible = isHiding;
      if (isHiding) {
        leftLeg.rotation.x = 0;
        rightLeg.rotation.x = 0;
        leftArm.rotation.x = -0.35;
        rightArm.rotation.x = -2.25; // Cheerful frozen wave pose!
        bodyRig.position.y = 0.08;
        bodyRig.rotation.x = 0;
        bodyRig.rotation.z = 0;
        return;
      }

      if (speed > 0.15) {
        walkPhase += dt * (isTiptoe ? 7.5 : 12.5);
        const swing = isTiptoe ? 0.32 : 0.62;
        leftLeg.rotation.x = Math.sin(walkPhase) * swing;
        rightLeg.rotation.x = -Math.sin(walkPhase) * swing;
        leftArm.rotation.x = -Math.sin(walkPhase) * swing * 0.75;
        rightArm.rotation.x = Math.sin(walkPhase) * swing * 0.75;
        bodyRig.position.y = Math.abs(Math.sin(walkPhase)) * (isTiptoe ? 0.03 : 0.08);
        bodyRig.rotation.x = THREE.MathUtils.lerp(bodyRig.rotation.x, isTiptoe ? 0.22 : 0.08, dt * 10);
        bodyRig.rotation.z = Math.sin(walkPhase) * (isTiptoe ? 0.03 : 0.06);
      } else if (isDelivering) {
        walkPhase += dt * 6;
        bodyRig.rotation.x = THREE.MathUtils.lerp(bodyRig.rotation.x, 0.35, dt * 10);
        bodyRig.position.y = Math.sin(walkPhase) * 0.025;
        leftArm.rotation.x = -0.65 + Math.sin(walkPhase) * 0.15;
        rightArm.rotation.x = -0.65 - Math.sin(walkPhase) * 0.15;
      } else {
        leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, dt * 10);
        rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, dt * 10);
        leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, dt * 10);
        rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0, dt * 10);
        bodyRig.position.y = THREE.MathUtils.lerp(bodyRig.position.y, 0, dt * 10);
        bodyRig.rotation.x = THREE.MathUtils.lerp(bodyRig.rotation.x, isTiptoe ? 0.18 : 0, dt * 10);
        bodyRig.rotation.z = THREE.MathUtils.lerp(bodyRig.rotation.z, 0, dt * 10);
      }
    },
  };
}

function createOutdoorPine(x, z, scale = 1) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);
  tree.scale.setScalar(scale);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.8, 7), makeMat(0x4b3121));
  trunk.position.y = 0.4;
  tree.add(trunk);

  const snowMat = makeMat(COLORS.snow, { roughness: 0.95 });
  const pineMat = makeMat(0x164a35, { roughness: 0.9 });

  for (let i = 0; i < 3; i++) {
    const r = 1.15 - i * 0.27;
    const h = 1.25 - i * 0.16;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), pineMat);
    cone.position.y = 1.15 + i * 0.72;
    cone.castShadow = true;
    tree.add(cone);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.62, h * 0.42, 8), snowMat);
    cap.position.y = 1.48 + i * 0.72;
    tree.add(cap);
  }
  return tree;
}

function createFurniturePiece(item) {
  const group = new THREE.Group();
  group.position.set(item.x, 0, item.z);
  if (item.rotY) group.rotation.y = item.rotY;

  const woodDark = makeMat(0x4e311d, { roughness: 0.8 });
  const woodMid = makeMat(0x7c4f2e, { roughness: 0.78 });
  const fabricGreen = makeMat(0x285c47, { roughness: 0.92 });
  const fabricRed = makeMat(0x8f2630, { roughness: 0.92 });
  const creamMat = makeMat(0xf5ead6, { roughness: 0.85 });

  if (item.type === 'table') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(item.w, 0.12, item.d), woodMid);
    top.position.y = 0.68;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    const legGeo = new THREE.BoxGeometry(0.12, 0.68, 0.12);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(legGeo, woodDark);
        leg.position.set(sx * (item.w / 2 - 0.16), 0.34, sz * (item.d / 2 - 0.16));
        leg.castShadow = true;
        group.add(leg);
      }
    }
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 10), makeMat(0xb91c1c));
    candle.position.set(0, 0.86, 0);
    group.add(candle);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    flame.position.set(0, 1.02, 0);
    group.add(flame);
  } else if (item.type === 'armchair') {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 0.95), fabricGreen);
    seat.position.y = 0.32;
    seat.castShadow = true;
    group.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.75, 0.24), fabricGreen);
    back.position.set(0, 0.78, -0.38);
    back.castShadow = true;
    group.add(back);

    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.95), fabricGreen);
      arm.position.set(sx * 0.52, 0.5, 0);
      arm.castShadow = true;
      group.add(arm);
    }
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.16), fabricRed);
    cushion.position.set(0, 0.66, -0.18);
    cushion.rotation.x = -0.2;
    group.add(cushion);
  } else if (item.type === 'sofa') {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(item.w - 0.2, 0.42, item.d - 0.1), fabricRed);
    seat.position.y = 0.3;
    seat.castShadow = true;
    group.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(item.w - 0.2, 0.72, 0.24), fabricRed);
    back.position.set(0, 0.74, -item.d / 2 + 0.16);
    back.castShadow = true;
    group.add(back);

    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, item.d), fabricRed);
      arm.position.set(sx * (item.w / 2 - 0.12), 0.48, 0);
      arm.castShadow = true;
      group.add(arm);
    }
    for (const px of [-0.55, 0.55]) {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.16), creamMat);
      pillow.position.set(px, 0.66, -item.d / 2 + 0.36);
      pillow.rotation.x = -0.18;
      group.add(pillow);
    }
  } else if (item.type === 'bookshelf') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(item.w, 2.05, item.d), woodDark);
    frame.position.y = 1.025;
    frame.castShadow = true;
    frame.receiveShadow = true;
    group.add(frame);

    const bookColors = [0xc93b3b, 0x2d6a4f, 0x3b6ea5, 0xd4a34a, 0x7a4988];
    for (let shelf = 0; shelf < 3; shelf++) {
      for (let b = 0; b < 5; b++) {
        const bh = 0.26 + ((shelf + b) % 3) * 0.05;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(item.w + 0.04, bh, 0.22),
          makeMat(bookColors[(shelf * 3 + b) % bookColors.length])
        );
        book.position.set(0, 0.42 + shelf * 0.55 + bh / 2, -0.68 + b * 0.33);
        group.add(book);
      }
    }
  } else if (item.type === 'nightstand') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(item.w, 0.78, item.d), woodMid);
    box.position.y = 0.39;
    box.castShadow = true;
    group.add(box);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 10), makeMat(COLORS.gold, { metalness: 0.4 }));
    lampBase.position.y = 0.89;
    group.add(lampBase);

    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.22, 0.25, 10),
      makeMat(0xfde68a, { emissive: 0x553b12, emissiveIntensity: 0.35 })
    );
    shade.position.y = 1.1;
    shade.name = 'nightstandLampShade';
    group.add(shade);
  } else if (item.type === 'sideTable') {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 14), woodMid);
    top.position.y = 0.72;
    top.castShadow = true;
    group.add(top);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.72, 10), woodDark);
    stem.position.y = 0.36;
    group.add(stem);

    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.16, 10), makeMat(0xc9252d));
    mug.position.set(0.1, 0.85, -0.05);
    group.add(mug);
  } else if (item.type === 'firewood') {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(item.w, 0.12, item.d), makeMat(0x27272a));
    rack.position.y = 0.06;
    group.add(rack);
    const logGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.65, 8);
    logGeo.rotateX(Math.PI / 2);
    const logMat = makeMat(0x5c3a21);
    for (const [lx, ly] of [[-0.26, 0.2], [0, 0.2], [0.26, 0.2], [-0.13, 0.38], [0.13, 0.38]]) {
      const log = new THREE.Mesh(logGeo, logMat);
      log.position.set(lx, ly, 0);
      log.castShadow = true;
      group.add(log);
    }
  }

  return group;
}

function createCollectibleMesh(itemDef) {
  const group = new THREE.Group();
  group.position.set(itemDef.x, 0, itemDef.z);

  const floatGroup = new THREE.Group();
  floatGroup.position.y = 0.42;
  group.add(floatGroup);

  let haloColor = 0xfacc15;
  if (itemDef.type === 'cookie') {
    haloColor = 0xf59e0b;
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.05, 14), makeMat(0xf8fafc, { roughness: 0.4 }));
    floatGroup.add(plate);
    const cookie = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.08, 12), makeMat(0xc88a4b, { roughness: 0.85 }));
    cookie.position.y = 0.06;
    floatGroup.add(cookie);
    const chipMat = makeMat(0x3b1f0e);
    for (const [cx, cz] of [[-0.08, 0.04], [0.09, -0.05], [0.01, 0.1], [-0.05, -0.09], [0.08, 0.07]]) {
      const chip = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), chipMat);
      chip.position.set(cx, 0.1, cz);
      floatGroup.add(chip);
    }
  } else if (itemDef.type === 'milk') {
    haloColor = 0x7dd3fc;
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.13, 0.4, 12),
      makeMat(0xe0f2fe, { transparent: true, opacity: 0.45, roughness: 0.2 })
    );
    glass.position.y = 0.2;
    const milk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.135, 0.115, 0.31, 12),
      makeMat(0xffffff, { emissive: 0xbae6fd, emissiveIntensity: 0.22, roughness: 0.3 })
    );
    milk.position.y = 0.17;
    floatGroup.add(milk, glass);
  } else if (itemDef.type === 'carrot') {
    haloColor = 0xf97316;
    const carrotGroup = new THREE.Group();
    carrotGroup.position.y = 0.28;
    carrotGroup.rotation.z = -0.52;

    const carrotMat = makeMat(0xf97316, { emissive: 0x9a3412, emissiveIntensity: 0.25, roughness: 0.65 });
    // Invert cone so pointy tip points down (-Y) and wide top sits at +0.26
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.52, 10), carrotMat);
    body.rotation.x = Math.PI;
    carrotGroup.add(body);

    // Rounded organic carrot shoulder right at the wide top (+0.26)
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.128, 10, 8), carrotMat);
    shoulder.scale.set(1, 0.45, 1);
    shoulder.position.y = 0.25;
    carrotGroup.add(shoulder);

    // Leafy green crown sprouting directly from the center of the wide top
    const leafMat = makeMat(0x22c55e, { roughness: 0.7 });
    const leafAngles = [
      { rx: 0.28, rz: -0.35 },
      { rx: -0.25, rz: 0.35 },
      { rx: 0.35, rz: 0.22 },
      { rx: -0.32, rz: -0.22 },
      { rx: 0, rz: 0 },
    ];
    for (const a of leafAngles) {
      const stem = new THREE.Group();
      stem.position.y = 0.27;
      stem.rotation.set(a.rx, 0, a.rz);
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), leafMat);
      leaf.position.y = 0.11;
      stem.add(leaf);
      carrotGroup.add(stem);
    }

    floatGroup.add(carrotGroup);
  }

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.46, 22),
    new THREE.MeshBasicMaterial({ color: haloColor, side: THREE.DoubleSide, transparent: true, opacity: 0.52, depthWrite: false })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.05;
  group.add(halo);

  return {
    data: itemDef,
    group,
    floatGroup,
    halo,
    collected: false,
  };
}

function createEntityInstance(def) {
  const group = new THREE.Group();

  if (def.type === 'dog') {
    group.position.set(def.x, 0, def.z);
    const matBed = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.08, 16), makeMat(0x7c2d12));
    matBed.position.y = 0.04;
    group.add(matBed);

    const fur = makeMat(0xd99b52, { roughness: 0.9 });
    const darkFur = makeMat(0x9a6227, { roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), fur);
    body.scale.set(1.25, 0.65, 0.92);
    body.position.set(0, 0.28, 0);
    body.castShadow = true;
    group.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), fur);
    head.position.set(0.42, 0.34, 0.1);
    const earL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.08), darkFur);
    earL.position.set(0.38, 0.32, 0.3);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), makeMat(0x1f2937));
    snout.position.set(0.62, 0.3, 0.14);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 4, 6), darkFur);
    tail.position.set(-0.5, 0.26, -0.08);
    tail.rotation.z = 0.8;
    group.add(head, earL, snout, tail);

    // Subtle warning circle so player knows dog's sleep zone
    const zone = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 2.35, 32),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.18, depthWrite: false })
    );
    zone.rotation.x = -Math.PI / 2;
    zone.position.y = 0.045;
    group.add(zone);

    const badge = makeTextSprite('Zzz 🐶', 'rgba(15, 23, 42, 0.72)', '#fde68a');
    badge.sprite.position.set(0, 1.35, 0);
    badge.sprite.scale.set(1.35, 0.66, 1);
    group.add(badge.sprite);

    return { type: 'dog', def, group, body, head, badge, cooldown: 0, alertTimer: 0 };
  }

  if (def.type === 'cat') {
    group.position.set(def.x, 0, def.z);
    const fur = makeMat(0xea8c3b, { roughness: 0.85 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.34, 6, 8), fur);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.26;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), fur);
    head.position.set(0, 0.38, 0.28);
    const earGeo = new THREE.ConeGeometry(0.06, 0.14, 4);
    const earL = new THREE.Mesh(earGeo, fur);
    earL.position.set(-0.09, 0.54, 0.28);
    const earR = new THREE.Mesh(earGeo, fur);
    earR.position.set(0.09, 0.54, 0.28);
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.34, 4, 6), fur);
    tail.position.set(0, 0.42, -0.32);
    tail.rotation.x = -0.35;
    group.add(body, head, earL, earR, tail);

    const badge = makeTextSprite('🐱', 'rgba(15, 23, 42, 0.68)', '#fed7aa');
    badge.sprite.position.set(0, 1.15, 0);
    badge.sprite.scale.set(1.15, 0.58, 1);
    group.add(badge.sprite);

    return {
      type: 'cat',
      def,
      group,
      tail,
      badge,
      x: def.x,
      z: def.z,
      cooldown: 0,
      alertTimer: 0,
    };
  }

  if (def.type === 'kid') {
    group.position.set(def.x, 0, def.z);
    const pjMat = makeMat(0x6366f1, { roughness: 0.85 });
    const skin = makeMat(0xfad2b4);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.65, 10), pjMat);
    torso.position.y = 0.42;
    torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skin);
    head.position.y = 0.92;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.36, 10), makeMat(0xec4899));
    cap.position.y = 1.18;
    group.add(torso, head, cap);

    // Flashlight + sweeping 3D vision cone on floor
    const pivot = new THREE.Group();
    pivot.position.y = 0.06;
    group.add(pivot);

    // Custom flat wedge sector for crisp readable flashlight beam on floor
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.absarc(0, 0, def.range, -def.halfCone, def.halfCone, false);
    shape.lineTo(0, 0);
    const coneGeo = new THREE.ShapeGeometry(shape, 20);
    coneGeo.rotateX(Math.PI / 2); // now lies on XZ plane extending along +X

    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    pivot.add(coneMesh);

    const borderLine = new THREE.Mesh(
      new THREE.RingGeometry(def.range - 0.08, def.range, 16, 1, -def.halfCone, def.halfCone * 2),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
    );
    borderLine.rotation.x = Math.PI / 2;
    pivot.add(borderLine);

    const badge = makeTextSprite('🔦 Peek!', 'rgba(120, 53, 15, 0.85)', '#fef08a');
    badge.sprite.position.set(0, 1.75, 0);
    badge.sprite.scale.set(1.4, 0.65, 1);
    group.add(badge.sprite);

    return {
      type: 'kid',
      def,
      group,
      pivot,
      coneMat,
      badge,
      angle: def.baseAngle,
    };
  }

  if (def.type === 'vacuum') {
    const start = def.waypoints[0];
    group.position.set(start.x, 0, start.z);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.16, 20),
      makeMat(0x1e293b, { roughness: 0.3, metalness: 0.45 })
    );
    disc.position.y = 0.09;
    disc.castShadow = true;
    const ledRing = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.31, 20),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
    );
    ledRing.rotation.x = -Math.PI / 2;
    ledRing.position.y = 0.18;
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.14), makeMat(0xef4444, { emissive: 0x991b1b }));
    bumper.position.set(0, 0.16, 0.35);
    group.add(disc, ledRing, bumper);

    return {
      type: 'vacuum',
      def,
      group,
      ledRing,
      x: start.x,
      z: start.z,
      wpIndex: 1,
      cooldown: 0,
    };
  }

  return null;
}

function createStaircaseMesh(stairDef) {
  const group = new THREE.Group();
  group.position.set(stairDef.x, 0, stairDef.z);

  const woodMat = makeMat(0x5c3820, { roughness: 0.8 });
  const railMat = makeMat(0xd9a84e, { roughness: 0.4, metalness: 0.45 });
  const isUp = stairDef.direction === 'up';

  // Low-poly stepped wooden staircase tucked toward the back of the landing
  const stepCount = 5;
  for (let i = 0; i < stepCount; i++) {
    const h = isUp ? 0.14 + i * 0.16 : 0.78 - i * 0.14;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.15, h, 0.24), woodMat);
    step.position.set(0, h / 2, -0.58 + i * 0.2);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // Side handrail posts
  for (const sx of [-0.56, 0.56]) {
    const postA = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 6), railMat);
    postA.position.set(sx, 0.48, -0.56);
    const postB = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.58, 6), railMat);
    postB.position.set(sx, 0.29, 0.26);
    group.add(postA, postB);
  }

  // Glowing portal ring on the landing floor
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 1.02, 28),
    new THREE.MeshBasicMaterial({
      color: isUp ? 0x38bdf8 : 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.055;
  group.add(ring);

  const labelText = isUp ? `⬆ Floor ${stairDef.toFloor + 1}` : `⬇ Floor ${stairDef.toFloor + 1}`;
  const badge = makeTextSprite(
    labelText,
    isUp ? 'rgba(14, 116, 144, 0.9)' : 'rgba(161, 98, 7, 0.9)',
    '#f8fafc'
  );
  badge.sprite.position.set(0, 1.85, -0.1);
  badge.sprite.scale.set(1.65, 0.76, 1);
  group.add(badge.sprite);

  return { data: stairDef, group, ring, badge };
}

function createTreeInstance(treeDef) {
  const treeGroup = new THREE.Group();
  treeGroup.position.set(treeDef.x, 0, treeDef.z);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.65, 8), makeMat(0x52341e));
  trunk.position.y = 0.32;
  treeGroup.add(trunk);

  for (const t of [
    { r: 1.05, h: 1.15, y: 1.05, col: COLORS.pineDark },
    { r: 0.82, h: 1.05, y: 1.78, col: COLORS.pineLight },
    { r: 0.56, h: 0.92, y: 2.42, col: COLORS.pineDark },
  ]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 10), makeMat(t.col, { roughness: 0.85 }));
    cone.position.y = t.y;
    cone.castShadow = true;
    treeGroup.add(cone);
  }

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xf59e0b, emissiveIntensity: 1.4, roughness: 0.25 })
  );
  star.position.y = 3.02;
  treeGroup.add(star);

  const ornamentPalette = [0xff4d6d, 0xffd166, 0x4cc9f0, 0x80ed99, 0xf77f00];
  const ornaments = [];
  for (let i = 0; i < 16; i++) {
    const angle = i * 1.45;
    const hRatio = (i % 8) / 8;
    const y = 0.72 + hRatio * 1.9;
    const radius = 0.92 * (1 - hRatio * 0.68);
    const col = ornamentPalette[i % ornamentPalette.length];
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, roughness: 0.3 })
    );
    orb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    treeGroup.add(orb);
    ornaments.push({ mesh: orb, phase: i * 0.9 });
  }

  const treeLight = new THREE.PointLight(0xffd56b, 2.3, 8, 1.7);
  treeLight.position.set(0, 2.0, 0);
  treeGroup.add(treeLight);

  const deliverRing = new THREE.Mesh(
    new THREE.RingGeometry(treeDef.deliverRadius - 0.16, treeDef.deliverRadius, 36),
    new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false })
  );
  deliverRing.rotation.x = -Math.PI / 2;
  deliverRing.position.y = 0.055;
  treeGroup.add(deliverRing);

  const countBadge = makeTextSprite(`🎁 0/${treeDef.required}`, 'rgba(21, 128, 61, 0.88)', '#fef08a');
  countBadge.sprite.position.set(0, 3.65, 0);
  countBadge.sprite.scale.set(1.5, 0.7, 1);
  treeGroup.add(countBadge.sprite);

  const deliveredPresents = [];
  const presentSlots = [
    { x: -0.78, z: 0.62, rot: 0.3, col: 0xe63946, ribbon: 0xffd166, size: [0.46, 0.38, 0.42] },
    { x: -0.95, z: -0.15, rot: -0.4, col: 0x2a9d8f, ribbon: 0xf4a261, size: [0.42, 0.48, 0.42] },
    { x: -0.35, z: 0.96, rot: 0.65, col: 0x457b9d, ribbon: 0xf1faee, size: [0.5, 0.34, 0.38] },
    { x: 0.42, z: 0.94, rot: -0.2, col: 0x9333ea, ribbon: 0xfde047, size: [0.4, 0.42, 0.4] },
    { x: -0.68, z: -0.76, rot: 0.5, col: 0xf97316, ribbon: 0xffffff, size: [0.44, 0.34, 0.42] },
  ];

  const inst = {
    data: treeDef,
    group: treeGroup,
    star,
    ornaments,
    deliverRing,
    delivered: 0,
    required: treeDef.required,
    deliveredPresents,
    addPresent() {
      const slot = presentSlots[inst.delivered % presentSlots.length];
      const pGroup = new THREE.Group();
      const [pw, ph, pd] = slot.size;
      const box = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), makeMat(slot.col, { roughness: 0.55 }));
      box.position.y = ph / 2;
      box.castShadow = true;
      const ribA = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.02, ph + 0.02, 0.08), makeMat(slot.ribbon));
      ribA.position.y = ph / 2;
      const ribB = new THREE.Mesh(new THREE.BoxGeometry(0.08, ph + 0.02, pd + 0.02), makeMat(slot.ribbon));
      ribB.position.y = ph / 2;
      const bow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), makeMat(slot.ribbon));
      bow.position.y = ph + 0.05;
      pGroup.add(box, ribA, ribB, bow);
      pGroup.position.set(slot.x, 0.03, slot.z);
      pGroup.rotation.y = slot.rot;
      pGroup.scale.setScalar(0.01);
      treeGroup.add(pGroup);
      deliveredPresents.push({ group: pGroup, pop: 0 });
      inst.delivered += 1;
      if (inst.delivered >= inst.required) {
        countBadge.redraw('✅ Done!', 'rgba(21, 128, 61, 0.92)', '#bbf7d0');
      } else {
        countBadge.redraw(`🎁 ${inst.delivered}/${inst.required}`, 'rgba(21, 128, 61, 0.88)', '#fef08a');
      }
    },
  };
  return inst;
}

export function buildCabinDiorama(scene, house) {
  const world = new THREE.Group();
  scene.add(world);

  const halfW = house.width / 2;
  const halfD = house.depth / 2;
  const wallH = house.wallHeight;
  const wallThick = 0.34;

  // Snowy outdoor ground & foundation at y = 0
  const snowGround = new THREE.Mesh(
    new THREE.PlaneGeometry(58, 46),
    makeMat(0xdcebf9, { roughness: 0.96 })
  );
  snowGround.rotation.x = -Math.PI / 2;
  snowGround.position.y = -0.22;
  snowGround.receiveShadow = true;
  world.add(snowGround);

  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(house.width + 0.9, 0.26, house.depth + 0.9),
    makeMat(0x475569, { roughness: 0.95 })
  );
  foundation.position.y = -0.13;
  foundation.receiveShadow = true;
  world.add(foundation);

  // Outdoor pine trees around the estate
  const treeOffsetX = halfW + 2.8;
  const treeOffsetZ = halfD + 1.4;
  for (const [tx, tz, sc] of [
    [-treeOffsetX, -treeOffsetZ, 1.1],
    [-treeOffsetX - 0.6, 0, 0.95],
    [-treeOffsetX, treeOffsetZ - 1, 1.15],
    [treeOffsetX, -treeOffsetZ, 1.2],
    [treeOffsetX + 0.6, 0.6, 0.9],
    [treeOffsetX, treeOffsetZ - 0.5, 1.05],
    [-2.5, -treeOffsetZ - 1.8, 1.15],
    [3.6, -treeOffsetZ - 2.0, 1.0],
  ]) {
    world.add(createOutdoorPine(tx, tz, sc));
  }

  const wallMat = makeMat(COLORS.wallInner, { roughness: 0.88 });
  const trimMat = makeMat(COLORS.wallTrim, { roughness: 0.8 });
  const outerMat = makeMat(COLORS.wallOuter, { roughness: 0.9 });
  const legoPalette = [0xef4444, 0xfacc15, 0x3b82f6, 0x22c55e];

  const floorDefs = getHouseFloors(house);
  const builtFloors = [];

  for (const floorDef of floorDefs) {
    const floorY = floorDef.index * CONFIG.floorHeight;
    const fg = new THREE.Group();
    fg.position.y = floorY;
    world.add(fg);

    // Subtle exterior trim slab between stories on upper floors
    if (floorDef.index > 0) {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(house.width + wallThick * 2 + 0.2, 0.24, house.depth + wallThick * 2 + 0.2),
        outerMat
      );
      slab.position.y = -0.14;
      fg.add(slab);
    }

    // Hardwood floor planks
    const floorBase = new THREE.Color(floorDef.floorTint || COLORS.woodFloor);
    const floorAlt = floorBase.clone().multiplyScalar(0.9);
    const plankCount = 15;
    const plankDepth = house.depth / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(house.width, 0.06, plankDepth - 0.025),
        makeMat(i % 2 === 0 ? floorBase : floorAlt, { roughness: 0.84 })
      );
      plank.position.set(0, -0.02, -halfD + plankDepth * (i + 0.5));
      plank.receiveShadow = true;
      fg.add(plank);
    }

    // Cutaway walls
    function addWall(w, h, d, x, y, z) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      fg.add(mesh);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.14, d + 0.04), outerMat);
      cap.position.set(x, y + h / 2 + 0.04, z);
      fg.add(cap);
    }

    addWall(house.width + wallThick * 2, wallH, wallThick, 0, wallH / 2, -halfD - wallThick / 2);
    addWall(wallThick, wallH, house.depth, -halfW - wallThick / 2, wallH / 2, 0);
    addWall(wallThick, wallH, house.depth, halfW + wallThick / 2, wallH / 2, 0);

    const frontLip = new THREE.Mesh(
      new THREE.BoxGeometry(house.width + wallThick * 2, 0.24, 0.22),
      trimMat
    );
    frontLip.position.set(0, 0.1, halfD + 0.11);
    fg.add(frontLip);

    // Windows
    for (const win of floorDef.windows || []) {
      const winGroup = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(win.width + 0.2, win.height + 0.2, 0.14), trimMat);
      const glass = new THREE.Mesh(
        new THREE.BoxGeometry(win.width, win.height, 0.17),
        new THREE.MeshBasicMaterial({ color: 0x6ea8fe })
      );
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(win.width, 0.08, 0.2), trimMat);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.08, win.height, 0.2), trimMat);
      winGroup.add(frame, glass, crossH, crossV);

      if (win.wall === 'back') {
        winGroup.position.set(win.offset, 1.85, -halfD + 0.02);
        const pool = new THREE.Mesh(
          new THREE.PlaneGeometry(win.width * 1.1, 2.4),
          new THREE.MeshBasicMaterial({ color: 0x7cb3ff, transparent: true, opacity: 0.12, depthWrite: false })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(win.offset, 0.014, -halfD + 1.5);
        fg.add(pool);
      } else if (win.wall === 'left') {
        winGroup.rotation.y = Math.PI / 2;
        winGroup.position.set(-halfW + 0.02, 1.85, win.offset);
        const pool = new THREE.Mesh(
          new THREE.PlaneGeometry(2.2, win.width * 1.05),
          new THREE.MeshBasicMaterial({ color: 0x7cb3ff, transparent: true, opacity: 0.11, depthWrite: false })
        );
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(-halfW + 1.35, 0.014, win.offset);
        fg.add(pool);
      }
      fg.add(winGroup);
    }

    // Rugs
    for (const rug of floorDef.rugs || []) {
      const outerColor =
        rug.style === 'green' ? COLORS.rugGreen : rug.style === 'blue' ? COLORS.rugBlue : COLORS.rugRed;
      const base = new THREE.Mesh(new THREE.BoxGeometry(rug.w, 0.035, rug.d), makeMat(outerColor, { roughness: 0.95 }));
      base.position.set(rug.x, 0.018, rug.z);
      base.receiveShadow = true;
      fg.add(base);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(rug.w - 0.28, 0.04, rug.d - 0.28), makeMat(COLORS.rugTrim, { roughness: 0.9 }));
      trim.position.set(rug.x, 0.019, rug.z);
      fg.add(trim);

      const inner = new THREE.Mesh(new THREE.BoxGeometry(rug.w - 0.44, 0.043, rug.d - 0.44), makeMat(outerColor, { roughness: 0.95 }));
      inner.position.set(rug.x, 0.02, rug.z);
      inner.receiveShadow = true;
      fg.add(inner);
    }

    // Creaky Floorboards
    const creakyInstances = [];
    for (const board of floorDef.creakyBoards || []) {
      const group = new THREE.Group();
      group.position.set(board.x, 0.02, board.z);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(board.w + 0.08, 0.032, board.d + 0.08), makeMat(COLORS.creakyEdge, { roughness: 0.95 }));
      group.add(frame);

      const strips = 3;
      const stripD = (board.d - 0.08) / strips;
      for (let i = 0; i < strips; i++) {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(board.w - 0.06, 0.046, stripD - 0.04),
          makeMat(COLORS.creakyBoard, { roughness: 0.78, emissive: 0x3a1f0b, emissiveIntensity: 0.16 })
        );
        strip.position.set(0, 0.01, -board.d / 2 + 0.04 + stripD * (i + 0.5));
        strip.rotation.z = (i - 1) * 0.016;
        group.add(strip);
      }
      fg.add(group);
      creakyInstances.push({ data: board, group, cooldown: 0, wobble: 0 });
    }

    // LEGO Bricks
    const legoInstances = [];
    for (const patch of floorDef.legoPatches || []) {
      const group = new THREE.Group();
      group.position.set(patch.x, 0.02, patch.z);
      const warnMat = new THREE.Mesh(
        new THREE.PlaneGeometry(patch.w, patch.d),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.13, depthWrite: false })
      );
      warnMat.rotation.x = -Math.PI / 2;
      warnMat.position.y = 0.015;
      group.add(warnMat);

      for (let i = 0; i < 11; i++) {
        const brick = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.09, 0.11),
          makeMat(legoPalette[i % legoPalette.length], { roughness: 0.35, metalness: 0.08 })
        );
        const bx = (((i * 37) % 100) / 100 - 0.5) * (patch.w - 0.25);
        const bz = (((i * 61) % 100) / 100 - 0.5) * (patch.d - 0.25);
        brick.position.set(bx, 0.055, bz);
        brick.rotation.y = i * 1.1;
        group.add(brick);
      }
      fg.add(group);
      legoInstances.push({ data: patch, group, cooldown: 0 });
    }

    // Wrapping Paper
    const paperInstances = [];
    for (const paper of floorDef.wrappingPaper || []) {
      const group = new THREE.Group();
      group.position.set(paper.x, 0.028, paper.z);
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(paper.w, 0.022, paper.d),
        makeMat(0xdc2626, { roughness: 0.28, metalness: 0.35 })
      );
      sheet.rotation.y = 0.14;
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(paper.w * 0.9, 0.028, 0.16),
        makeMat(0xfacc15, { roughness: 0.25, metalness: 0.5 })
      );
      stripe.rotation.y = 0.14;
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, paper.w * 0.85, 10),
        makeMat(0x22c55e, { roughness: 0.35, metalness: 0.25 })
      );
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0, 0.08, paper.d * 0.34);
      group.add(sheet, stripe, roll);
      fg.add(group);
      paperInstances.push({ data: paper, group });
    }

    // Hiding spot markers
    for (const hs of floorDef.hideSpots || []) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.68, 20),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(hs.x, 0.042, hs.z);
      fg.add(ring);
    }

    // Collectibles
    const itemInstances = [];
    for (const itemDef of floorDef.items || []) {
      const inst = createCollectibleMesh(itemDef);
      fg.add(inst.group);
      itemInstances.push(inst);
    }

    // Dynamic Entities
    const entityInstances = [];
    for (const entDef of floorDef.entities || []) {
      const inst = createEntityInstance(entDef);
      if (inst) {
        fg.add(inst.group);
        entityInstances.push(inst);
      }
    }

    // Staircases
    const stairInstances = [];
    for (const stairDef of floorDef.stairs || []) {
      const st = createStaircaseMesh(stairDef);
      fg.add(st.group);
      stairInstances.push(st);
    }

    // Fireplace (Ground Floor only)
    let fireLight = null;
    let embers = null;
    let exitBeacon = null;
    if (floorDef.fireplace) {
      const fpGroup = new THREE.Group();
      fpGroup.position.set(floorDef.fireplace.x, 0, floorDef.fireplace.z);
      const brickMat = makeMat(0x7c3a2d, { roughness: 0.92 });
      const hearthMat = makeMat(0x475569, { roughness: 0.9 });
      const chimneyBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.25, 0.95), brickMat);
      chimneyBody.position.set(0, 1.62, 0);
      chimneyBody.castShadow = true;
      fpGroup.add(chimneyBody);

      const firebox = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.1, 0.6), makeMat(0x181312));
      firebox.position.set(0, 0.56, 0.25);
      fpGroup.add(firebox);

      const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.14, 1.35), hearthMat);
      hearth.position.set(0, 0.07, 0.25);
      fpGroup.add(hearth);

      const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.18, 1.15), trimMat);
      mantel.position.set(0, 1.48, 0.08);
      fpGroup.add(mantel);

      [0xc9252d, 0x1e6b45, 0xc9252d].forEach((col, i) => {
        const sx = -0.68 + i * 0.68;
        const sock = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.1), makeMat(col));
        sock.position.set(sx, 1.24, 0.62);
        const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.09, 0.12), makeMat(COLORS.santaTrim));
        cuff.position.set(sx, 1.38, 0.62);
        fpGroup.add(sock, cuff);
      });

      embers = new THREE.Mesh(
        new THREE.SphereGeometry(0.28, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xff8c38 })
      );
      embers.scale.set(1.4, 0.7, 0.9);
      embers.position.set(0, 0.26, 0.36);
      fpGroup.add(embers);

      fireLight = new THREE.PointLight(COLORS.fireGlow, 4.2, 12, 1.6);
      fireLight.position.set(0, 0.9, 0.95);
      fpGroup.add(fireLight);
      fg.add(fpGroup);

      exitBeacon = new THREE.Mesh(
        new THREE.RingGeometry(0.75, 1.08, 32),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false })
      );
      exitBeacon.rotation.x = -Math.PI / 2;
      exitBeacon.position.set(floorDef.fireplace.exitZone.x, 0.055, floorDef.fireplace.exitZone.z);
      fg.add(exitBeacon);
    }

    // Christmas Trees (0, 1, or more on this floor)
    const treeInstances = [];
    for (const treeDef of floorDef.trees || []) {
      const tInst = createTreeInstance(treeDef);
      fg.add(tInst.group);
      treeInstances.push(tInst);
    }

    // Sleeping Resident & Bed
    const resDef = (floorDef.residents || [])[0];
    let blanket = null;
    let resHead = null;
    let resBadge = null;
    if (resDef) {
      const bedGroup = new THREE.Group();
      bedGroup.position.set(resDef.bedX, 0, resDef.bedZ);

      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(resDef.w, 0.42, resDef.d), makeMat(0x5c3820));
      bedFrame.position.y = 0.21;
      bedFrame.castShadow = true;
      bedGroup.add(bedFrame);

      const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.25, resDef.d), makeMat(0x4b2c18));
      headboard.position.set(resDef.w / 2 - 0.1, 0.64, 0);
      bedGroup.add(headboard);

      const mattress = new THREE.Mesh(new THREE.BoxGeometry(resDef.w - 0.22, 0.24, resDef.d - 0.16), makeMat(0xf5f5f4));
      mattress.position.set(-0.04, 0.5, 0);
      bedGroup.add(mattress);

      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 1.15), makeMat(0xffffff));
      pillow.position.set(0.75, 0.67, 0);
      bedGroup.add(pillow);

      blanket = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.34, 1.48), makeMat(0x3b6e8c, { roughness: 0.92 }));
      blanket.position.set(-0.34, 0.72, 0);
      blanket.castShadow = true;
      bedGroup.add(blanket);

      resHead = new THREE.Group();
      resHead.position.set(0.68, 0.84, 0);
      const resFace = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), makeMat(0xf5c8a8));
      const nightcap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 10), makeMat(0x6366f1));
      nightcap.rotation.z = -Math.PI / 2.2;
      nightcap.position.set(0.18, 0.08, 0);
      const capPom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), makeMat(0xffffff));
      capPom.position.set(0.4, 0.12, 0);
      resHead.add(resFace, nightcap, capPom);
      bedGroup.add(resHead);

      resBadge = makeTextSprite('Zzz', 'rgba(15, 23, 42, 0.72)', '#93c5fd');
      resBadge.sprite.position.set(0.15, 2.05, 0);
      bedGroup.add(resBadge.sprite);
      fg.add(bedGroup);
    }

    // Furniture props
    let lampShadeMesh = null;
    for (const item of floorDef.furniture || []) {
      if (item.type === 'fireplaceCollider' || item.type === 'bedCollider') continue;
      const piece = createFurniturePiece(item);
      const maybeShade = piece.getObjectByName('nightstandLampShade');
      if (maybeShade) lampShadeMesh = maybeShade;
      fg.add(piece);
    }

    // Floor colliders (furniture + trees)
    const colliders = [
      ...(floorDef.furniture || []).map((f) => ({ x: f.x, z: f.z, hw: f.w / 2, hd: f.d / 2 })),
      ...(floorDef.trees || []).map((t) => ({
        x: t.collider.x,
        z: t.collider.z,
        hw: t.collider.w / 2,
        hd: t.collider.d / 2,
      })),
    ];

    let lastResVisualState = 'sleeping';

    builtFloors.push({
      index: floorDef.index,
      yOffset: floorY,
      def: floorDef,
      group: fg,
      creakyInstances,
      legoInstances,
      paperInstances,
      itemInstances,
      entityInstances,
      treeInstances,
      stairInstances,
      colliders,
      fireLight,
      embers,
      exitBeacon,
      blanket,
      resHead,
      resBadge,
      resDef,
      lampShadeMesh,
      setResidentState(stateStr) {
        if (!resBadge || stateStr === lastResVisualState) return;
        lastResVisualState = stateStr;
        if (stateStr === 'sleeping') resBadge.redraw('Zzz', 'rgba(15, 23, 42, 0.72)', '#93c5fd');
        else if (stateStr === 'stirring') resBadge.redraw('?!', 'rgba(180, 83, 9, 0.9)', '#fef3c7');
        else if (stateStr === 'awake') resBadge.redraw('!', 'rgba(185, 28, 28, 0.95)', '#ffffff');
        else if (stateStr === 'dusted') resBadge.redraw('✨ Zzz', 'rgba(109, 40, 217, 0.88)', '#fde68a');
      },
      getResidentWorldPos() {
        if (!resDef) return new THREE.Vector3(0, floorY + 1.0, 0);
        return new THREE.Vector3(resDef.bedX, floorY + 1.0, resDef.bedZ);
      },
    });
  }

  let activeFloorIndex = 0;

  function setActiveFloor(idx) {
    activeFloorIndex = idx;
    for (const fl of builtFloors) {
      fl.group.visible = fl.index <= idx;
    }
  }
  setActiveFloor(0);

  return {
    world,
    floors: builtFloors,
    setActiveFloor,
    getFloor(idx) {
      return builtFloors[idx] || builtFloors[0];
    },
    dispose() {
      scene.remove(world);
    },
    update(dt, time, allPresentsDelivered, residentState) {
      for (const fl of builtFloors) {
        if (!fl.group.visible) continue;
        const isCurrent = fl.index === activeFloorIndex;

        if (fl.fireLight && fl.embers) {
          const flick = 0.88 + Math.sin(time * 9.5) * 0.08 + Math.cos(time * 17.3) * 0.05;
          fl.fireLight.intensity = 4.2 * flick;
          fl.embers.scale.set(1.4 * flick, 0.7 * flick, 0.9);
        }

        if (fl.exitBeacon) {
          if (allPresentsDelivered) {
            fl.exitBeacon.material.opacity = 0.48 + 0.34 * (0.5 + 0.5 * Math.sin(time * 4.5));
            fl.exitBeacon.scale.setScalar(1 + 0.09 * Math.sin(time * 4.5));
          } else {
            fl.exitBeacon.material.opacity = 0;
          }
        }

        // Trees
        for (const tr of fl.treeInstances) {
          tr.star.rotation.y = time * 1.1;
          for (const o of tr.ornaments) {
            o.mesh.material.emissiveIntensity = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 3.1 + o.phase));
          }
          const needsMore = tr.delivered < tr.required;
          tr.deliverRing.visible = needsMore;
          if (needsMore) {
            tr.deliverRing.material.opacity = 0.32 + 0.25 * (0.5 + 0.5 * Math.sin(time * 3.6));
            tr.deliverRing.scale.setScalar(1 + 0.035 * Math.sin(time * 3.6));
          }
          for (const p of tr.deliveredPresents) {
            if (p.pop < 1) {
              p.pop = Math.min(1, p.pop + dt * 3.8);
              const ease = 1 - Math.pow(1 - p.pop, 3);
              const overshoot = 1 + Math.sin(p.pop * Math.PI) * 0.18;
              p.group.scale.setScalar(ease * overshoot);
            }
          }
        }

        // Stairs pulse
        for (const st of fl.stairInstances) {
          st.ring.material.opacity = 0.35 + 0.28 * (0.5 + 0.5 * Math.sin(time * 4.0));
          st.ring.scale.setScalar(1 + 0.06 * Math.sin(time * 4.0));
        }

        // Collectibles
        for (const it of fl.itemInstances) {
          if (it.collected) continue;
          it.floatGroup.position.y = 0.4 + Math.sin(time * 3.2 + it.data.x) * 0.08;
          it.floatGroup.rotation.y = time * 1.4;
          it.halo.scale.setScalar(1 + 0.08 * Math.sin(time * 3.2 + it.data.z));
        }

        // Resident animation
        const rState = isCurrent ? residentState : 'sleeping';
        if (fl.blanket && fl.resHead && fl.resBadge) {
          if (rState === 'sleeping' || rState === 'dusted') {
            fl.blanket.scale.y = 1 + Math.sin(time * 2.2) * 0.06;
            fl.resHead.position.y = 0.84;
            fl.resHead.rotation.z = 0;
            fl.resBadge.sprite.position.y = 2.02 + Math.sin(time * 2.2) * 0.12;
            if (fl.lampShadeMesh) fl.lampShadeMesh.material.emissiveIntensity = 0.3;
          } else if (rState === 'stirring') {
            fl.blanket.scale.y = 1 + Math.sin(time * 7.5) * 0.09;
            fl.resHead.rotation.z = Math.sin(time * 6.5) * 0.22;
            fl.resBadge.sprite.position.y = 2.1 + Math.sin(time * 6) * 0.08;
            if (fl.lampShadeMesh) fl.lampShadeMesh.material.emissiveIntensity = 0.55;
          } else if (rState === 'awake') {
            fl.resHead.position.y = 1.06;
            fl.resHead.rotation.z = Math.sin(time * 16) * 0.18;
            fl.resBadge.sprite.position.y = 2.25;
            if (fl.lampShadeMesh) fl.lampShadeMesh.material.emissiveIntensity = 1.6;
          }
        }

        // Floorboard wobbles & cooldowns
        for (const board of fl.creakyInstances) {
          if (board.cooldown > 0) board.cooldown = Math.max(0, board.cooldown - dt);
          if (board.wobble > 0) {
            board.wobble = Math.max(0, board.wobble - dt * 2.6);
            const angle = Math.sin(board.wobble * 26) * 0.09 * board.wobble;
            board.group.rotation.x = angle;
            board.group.position.y = 0.02 + Math.abs(angle) * 0.25;
          } else {
            board.group.rotation.x = 0;
            board.group.position.y = 0.02;
          }
        }
        for (const lego of fl.legoInstances) {
          if (lego.cooldown > 0) lego.cooldown = Math.max(0, lego.cooldown - dt);
        }
      }
    },
  };
}

// =========================================================================
// 3D SLEIGH FLIGHT SCENE (Flying over snowy moonlit neighborhood!)
// =========================================================================
export function createSleighFlightRig(scene) {
  const root = new THREE.Group();
  root.visible = false;
  scene.add(root);

  // Full moon backdrop
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(2.6, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  moon.position.set(11, 10, -28);
  root.add(moon);

  // Sleigh + Reindeer group
  const sleighGroup = new THREE.Group();
  sleighGroup.position.set(0, 3.6, 0);
  root.add(sleighGroup);

  const redMat = makeMat(0xc9252d, { roughness: 0.45 });
  const goldMat = makeMat(COLORS.gold, { roughness: 0.3, metalness: 0.65 });
  const brownMat = makeMat(0x7c4a26, { roughness: 0.85 });

  // Sleigh body
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.72, 2.3), redMat);
  hull.position.set(0, 0.36, 0.6);
  const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.22), redMat);
  backRest.position.set(0, 0.82, 1.65);
  const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 2.35), goldMat);
  trimL.position.set(-0.76, 0.74, 0.6);
  const trimR = trimL.clone();
  trimR.position.x = 0.76;

  // Runners
  const runnerGeo = new THREE.BoxGeometry(0.1, 0.12, 2.9);
  const runL = new THREE.Mesh(runnerGeo, goldMat);
  runL.position.set(-0.68, -0.08, 0.5);
  const runR = new THREE.Mesh(runnerGeo, goldMat);
  runR.position.set(0.68, -0.08, 0.5);
  sleighGroup.add(hull, backRest, trimL, trimR, runL, runR);

  // Gift sack & Santa silhouette inside sleigh
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), makeMat(0x8c5530));
  sack.position.set(0, 0.92, 1.12);
  const santaTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.65, 10), redMat);
  santaTorso.position.set(0, 0.98, 0.25);
  const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), makeMat(COLORS.santaSkin));
  santaHead.position.set(0, 1.44, 0.25);
  const santaHat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 10), redMat);
  santaHat.position.set(0, 1.76, 0.34);
  santaHat.rotation.x = 0.3;
  sleighGroup.add(sack, santaTorso, santaHead, santaHat);

  // Two reindeer ahead of the sleigh (facing -Z)
  const reindeerList = [];
  for (let i = 0; i < 2; i++) {
    const deer = new THREE.Group();
    const xOff = i === 0 ? -0.58 : 0.58;
    const zOff = i === 0 ? -2.75 : -2.15;
    deer.position.set(xOff, 0.3, zOff);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 1.05), brownMat);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.5, 0.24), brownMat);
    neck.position.set(0, 0.34, -0.42);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.44), brownMat);
    head.position.set(0, 0.56, -0.58);
    deer.add(body, neck, head);

    // Antlers
    for (const sx of [-1, 1]) {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.38, 6), makeMat(0x4b2e19));
      antler.position.set(sx * 0.14, 0.78, -0.52);
      antler.rotation.z = -sx * 0.45;
      deer.add(antler);
    }

    // Rudolph's glowing red nose on lead reindeer!
    if (i === 0) {
      const nose = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff2a2a })
      );
      nose.position.set(0, 0.55, -0.82);
      deer.add(nose);
      const noseLight = new THREE.PointLight(0xff3333, 3.0, 5.5);
      noseLight.position.set(0, 0.55, -0.95);
      deer.add(noseLight);
    }

    // Reins line
    const rein = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, Math.abs(zOff) + 0.2, 4),
      goldMat
    );
    rein.rotation.x = Math.PI / 2;
    rein.position.set(0, 0.22, Math.abs(zOff) / 2);
    deer.add(rein);

    sleighGroup.add(deer);
    reindeerList.push({ group: deer, phase: i * 1.4 });
  }

  // Scrolling snowy winter ground & rooftop houses below
  const snowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 90),
    makeMat(0xdcebf9, { roughness: 0.96 })
  );
  snowFloor.rotation.x = -Math.PI / 2;
  snowFloor.position.set(0, -1.6, -16);
  root.add(snowFloor);

  const props = [];
  const roofColors = [0x8f2630, 0x1e3a5f, 0x265c45, 0x5c3c28];
  for (let i = 0; i < 24; i++) {
    const isHouse = i % 2 === 0;
    const prop = new THREE.Group();
    if (isHouse) {
      const houseBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.2), makeMat(0x5b4636));
      houseBody.position.y = 0.9;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.35, 4), makeMat(roofColors[i % roofColors.length]));
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 2.45;
      const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.65, 4), makeMat(COLORS.snow));
      roofSnow.rotation.y = Math.PI / 4;
      roofSnow.position.y = 2.86;
      const winGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.55, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
      );
      winGlow.position.set(0.4, 1.0, 1.12);
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), makeMat(0x7c3a2d));
      chimney.position.set(-0.65, 2.55, -0.35);
      prop.add(houseBody, roof, roofSnow, winGlow, chimney);
    } else {
      prop.add(createOutdoorPine(0, 0, 1.15));
    }
    const side = i % 4 < 2 ? -1 : 1;
    const laneX = side * (3.5 + ((i * 29) % 12));
    const zPos = -50 + i * 2.8;
    prop.position.set(laneX, -1.6, zPos);
    root.add(prop);
    props.push(prop);
  }

  return {
    root,
    setVisible(v) {
      root.visible = v;
    },
    update(dt, time, speedMult, steerX) {
      const targetX = THREE.MathUtils.clamp(steerX * 3.8, -4.2, 4.2);
      sleighGroup.position.x = THREE.MathUtils.lerp(sleighGroup.position.x, targetX, dt * 4.5);
      sleighGroup.position.y = 3.55 + Math.sin(time * 3.2) * 0.25;
      sleighGroup.rotation.z = THREE.MathUtils.lerp(sleighGroup.rotation.z, -steerX * 0.24, dt * 6);
      sleighGroup.rotation.x = Math.sin(time * 3.2) * 0.06 - (speedMult > 1.3 ? 0.08 : 0);

      for (const d of reindeerList) {
        const g = time * (6.5 * speedMult) + d.phase;
        d.group.position.y = 0.3 + Math.sin(g) * 0.16;
        d.group.rotation.x = Math.cos(g) * 0.16;
      }

      const scrollSpeed = 14.5 * speedMult;
      for (const p of props) {
        p.position.z += scrollSpeed * dt;
        if (p.position.z > 14) {
          p.position.z -= 68;
        }
      }
    },
  };
}

// Sound Rings
export function createSoundRingSystem(scene) {
  const rings = [];
  const geo = new THREE.RingGeometry(0.82, 1.0, 32);
  geo.rotateX(-Math.PI / 2);

  return {
    spawn(x, z, { y = 0.055, maxRadius = 1.6, color = 0x7dd3fc, duration = 0.75, opacity = 0.65 } = {}) {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(0.2);
      scene.add(mesh);
      rings.push({ mesh, age: 0, duration, maxRadius, baseOpacity: opacity });
    },
    update(dt) {
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.age += dt;
        const t = r.age / r.duration;
        if (t >= 1) {
          scene.remove(r.mesh);
          r.mesh.material.dispose();
          rings.splice(i, 1);
          continue;
        }
        const radius = 0.22 + (r.maxRadius - 0.22) * (1 - Math.pow(1 - t, 2));
        r.mesh.scale.setScalar(radius);
        r.mesh.material.opacity = r.baseOpacity * (1 - t);
      }
    },
    clear() {
      for (const r of rings) {
        scene.remove(r.mesh);
        r.mesh.material.dispose();
      }
      rings.length = 0;
    },
  };
}

// Particles (Sleepy Dust arc, soot cloud, snack sparkles)
export function createParticleSystem(scene) {
  const particles = [];
  const sphereGeo = new THREE.SphereGeometry(0.075, 6, 6);

  return {
    spawnSleepyDustArc(fromPos, toPos) {
      for (let i = 0; i < 28; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xfef08a : i % 3 === 1 ? 0xc084fc : 0xfacc15,
          transparent: true,
          opacity: 1,
        });
        const mesh = new THREE.Mesh(sphereGeo, mat);
        mesh.position.copy(fromPos);
        scene.add(mesh);
        const jitter = new THREE.Vector3((Math.random() - 0.5) * 1.2, Math.random() * 1.1, (Math.random() - 0.5) * 1.2);
        particles.push({
          type: 'arc',
          mesh,
          from: fromPos.clone().add(new THREE.Vector3(0, 0.9, 0)),
          to: toPos.clone().add(jitter),
          arcHeight: 1.6 + Math.random() * 1.2,
          age: -Math.random() * 0.22,
          duration: 0.72 + Math.random() * 0.35,
        });
      }
    },
    spawnBurst(pos, color = 0xd6d3d1, count = 14) {
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 });
        const mesh = new THREE.Mesh(sphereGeo, mat);
        mesh.position.set(pos.x, pos.y, pos.z);
        scene.add(mesh);
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.8 + Math.random() * 1.8;
        particles.push({
          type: 'burst',
          mesh,
          vel: new THREE.Vector3(Math.cos(angle) * speed, 1.0 + Math.random() * 1.6, Math.sin(angle) * speed),
          age: 0,
          duration: 0.65 + Math.random() * 0.3,
        });
      }
    },
    update(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age < 0) continue;
        const t = p.age / p.duration;
        if (t >= 1) {
          scene.remove(p.mesh);
          p.mesh.material.dispose();
          particles.splice(i, 1);
          continue;
        }
        if (p.type === 'arc') {
          p.mesh.position.lerpVectors(p.from, p.to, t);
          p.mesh.position.y += Math.sin(t * Math.PI) * p.arcHeight;
          p.mesh.scale.setScalar(1.25 - t * 0.7);
          p.mesh.material.opacity = 1 - Math.max(0, (t - 0.6) / 0.4);
        } else {
          p.mesh.position.addScaledVector(p.vel, dt);
          p.vel.y -= 3.2 * dt;
          p.mesh.scale.setScalar(1 - t * 0.6);
          p.mesh.material.opacity = 0.85 * (1 - t);
        }
      }
    },
  };
}

// Snowfall
export function createSnowfall(scene, count = 260) {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    let x = (Math.random() - 0.5) * 38;
    let z = (Math.random() - 0.5) * 28;
    positions[i * 3] = x;
    positions[i * 3 + 1] = Math.random() * 19;
    positions[i * 3 + 2] = z;
    speeds[i] = 0.9 + Math.random() * 1.2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xeef6ff, size: 0.16, transparent: true, opacity: 0.8, depthWrite: false });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  return {
    update(dt, time) {
      const pos = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] -= speeds[i] * dt;
        pos[i * 3] += Math.sin(time * 0.8 + i) * 0.2 * dt;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] = 17 + Math.random() * 2;
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

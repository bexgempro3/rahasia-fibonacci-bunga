import * as THREE from "three";
import {
  GOLDEN_ANGLE,
  PALETTE,
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  smoothstep,
} from "./palette.js";

const SEED_COUNT = 220;
const OUTER_PETALS = 34;
const INNER_PETALS = 21;

function createPetalGeometry(length = 0.56, width = 0.16) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width * 0.65, length * 0.35, width * 0.32, length * 0.78);
  shape.quadraticCurveTo(0, length * 1.05, -width * 0.32, length * 0.78);
  shape.quadraticCurveTo(-width * 0.65, length * 0.35, 0, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 8,
  });

  // Arch petal slightly downward along Y (which becomes radial after rotation)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = clamp(y / length);
    const arch = Math.sin(t * Math.PI) * 0.045 - t * t * 0.06;
    pos.setZ(i, pos.getZ(i) + arch);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSeedGeometry() {
  const pts = [
    new THREE.Vector2(0.0, -0.045),
    new THREE.Vector2(0.028, -0.025),
    new THREE.Vector2(0.036, 0.015),
    new THREE.Vector2(0.022, 0.05),
    new THREE.Vector2(0.0, 0.062),
  ];
  return new THREE.LatheGeometry(pts, 12);
}

export function createSunflower(terracottaTex) {
  const group = new THREE.Group();
  group.position.set(0, 0, 0);

  // Terracotta saucer base resting on table y = 0
  const saucerPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.95, 0.0),
    new THREE.Vector2(1.08, 0.06),
    new THREE.Vector2(1.12, 0.14),
    new THREE.Vector2(1.04, 0.14),
    new THREE.Vector2(0.92, 0.05),
    new THREE.Vector2(0.0, 0.05),
  ];
  const saucerGeo = new THREE.LatheGeometry(saucerPts, 40);
  const saucerMat = new THREE.MeshStandardMaterial({
    map: terracottaTex,
    roughness: 0.78,
    metalness: 0.02,
  });
  const saucer = new THREE.Mesh(saucerGeo, saucerMat);
  saucer.castShadow = true;
  saucer.receiveShadow = true;
  group.add(saucer);

  // Green calyx / receptacle resting inside saucer
  const calyxPts = [
    new THREE.Vector2(0.0, 0.05),
    new THREE.Vector2(0.45, 0.06),
    new THREE.Vector2(0.84, 0.16),
    new THREE.Vector2(0.88, 0.24),
    new THREE.Vector2(0.82, 0.26),
    new THREE.Vector2(0.0, 0.25),
  ];
  const calyxGeo = new THREE.LatheGeometry(calyxPts, 36);
  const calyxMat = new THREE.MeshStandardMaterial({
    color: PALETTE.leafSage,
    roughness: 0.65,
  });
  const calyx = new THREE.Mesh(calyxGeo, calyxMat);
  calyx.castShadow = true;
  calyx.receiveShadow = true;
  group.add(calyx);

  // Dark soil/receptacle cushion under seeds
  const discGeo = new THREE.CylinderGeometry(0.81, 0.80, 0.04, 40);
  const discMat = new THREE.MeshStandardMaterial({
    color: 0x2a1b10,
    roughness: 0.9,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.position.y = 0.25;
  disc.receiveShadow = true;
  group.add(disc);

  // Petals (InstancedMesh for outer + inner rings)
  const outerGeo = createPetalGeometry(0.62, 0.17);
  const innerGeo = createPetalGeometry(0.50, 0.14);
  const outerMat = new THREE.MeshStandardMaterial({
    color: PALETTE.sunflowerGold,
    roughness: 0.48,
    metalness: 0.02,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: PALETTE.sunflowerWarm,
    roughness: 0.44,
    metalness: 0.02,
  });

  const outerPetals = new THREE.InstancedMesh(outerGeo, outerMat, OUTER_PETALS);
  const innerPetals = new THREE.InstancedMesh(innerGeo, innerMat, INNER_PETALS);
  outerPetals.castShadow = true;
  outerPetals.receiveShadow = true;
  innerPetals.castShadow = true;
  innerPetals.receiveShadow = true;
  group.add(outerPetals, innerPetals);

  // 220 Seeds InstancedMesh
  const seedGeo = createSeedGeometry();
  const seedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.52,
    metalness: 0.05,
  });
  const seeds = new THREE.InstancedMesh(seedGeo, seedMat, SEED_COUNT);
  seeds.castShadow = true;
  seeds.receiveShadow = true;
  group.add(seeds);

  // Pre-allocated scratch objects for zero-GC update(t)
  const dummy = new THREE.Object3D();
  const cBase = new THREE.Color();
  const cGolden = new THREE.Color(PALETTE.sunflowerWarm);
  const cAmber = new THREE.Color(PALETTE.seedHighlight);
  const cWarn = new THREE.Color(PALETTE.seedWarn);
  const cUmber = new THREE.Color(PALETTE.seedUmber);
  const cDarkSeed = new THREE.Color(0x523620);

  function update(t) {
    // Petal gentle breathing & S1 unfurl
    const openT = easeOutCubic(smoothstep(0.2, 2.8, t));
    const petalTiltBase = lerp(0.45, 0.08, openT);

    for (let i = 0; i < OUTER_PETALS; i++) {
      const ang = (i / OUTER_PETALS) * Math.PI * 2;
      const sway = Math.sin(t * 1.4 + i * 0.7) * 0.025;
      dummy.position.set(Math.cos(ang) * 0.78, 0.23, Math.sin(ang) * 0.78);
      dummy.rotation.set(0, -ang + Math.PI / 2, 0);
      dummy.rotateX(-Math.PI / 2 + petalTiltBase + sway);
      dummy.scale.setScalar(lerp(0.75, 1.0, openT));
      dummy.updateMatrix();
      outerPetals.setMatrixAt(i, dummy.matrix);
    }
    outerPetals.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < INNER_PETALS; i++) {
      const ang = (i / INNER_PETALS) * Math.PI * 2 + 0.15;
      const sway = Math.cos(t * 1.6 + i * 0.9) * 0.022;
      dummy.position.set(Math.cos(ang) * 0.74, 0.255, Math.sin(ang) * 0.74);
      dummy.rotation.set(0, -ang + Math.PI / 2, 0);
      dummy.rotateX(-Math.PI / 2 + petalTiltBase * 1.15 + 0.07 + sway);
      dummy.scale.setScalar(lerp(0.7, 1.0, openT));
      dummy.updateMatrix();
      innerPetals.setMatrixAt(i, dummy.matrix);
    }
    innerPetals.instanceMatrix.needsUpdate = true;

    // Seed choreography across S1..S5
    // S1 (0..7.3s): natural golden-angle head, subtle center wave
    // S2 (7.3..13.5s): 90 deg failure demo (spokes crowd & collide)
    // S3 (13.5..19.2s): reset & rapid 137.5 deg radial bloom (14.4..18.8s)
    // S4 (19.2..27.0s): highlight 21 CW (20.2..23.5s) then 34 CCW (23.5..26.8s) spirals
    // S5 (27.0..36.5s): warm golden glow & gentle wave

    const isS2 = t >= 7.3 && t < 13.5;
    const s2Grow = smoothstep(7.8, 12.2, t);
    const s3Blend = smoothstep(13.5, 14.3, t); // clear out 90 deg before bloom
    const s3Bloom = smoothstep(14.3, 18.8, t);
    const hi21 = smoothstep(20.0, 21.0, t) * (1 - smoothstep(23.2, 23.8, t));
    const hi34 = smoothstep(23.4, 24.4, t) * (1 - smoothstep(26.8, 27.6, t));

    for (let i = 0; i < SEED_COUNT; i++) {
      const normIdx = i / (SEED_COUNT - 1);
      const rGold = 0.04 + 0.73 * Math.sqrt(normIdx);
      const thetaGold = i * GOLDEN_ANGLE;

      let x = 0;
      let z = 0;
      let y = 0.275;
      let scale = 0.65 + 0.45 * Math.sqrt(normIdx);
      let rotY = -thetaGold;
      let tilt = 0.15 * normIdx;

      // Default base color: warm umber outer -> golden-brown inner
      cBase.lerpColors(cDarkSeed, cUmber, normIdx);

      if (t < 7.3) {
        // S1: subtle living radial pulse
        const wave = Math.sin(t * 2.4 - normIdx * 7.0) * 0.012;
        x = Math.cos(thetaGold) * rGold;
        z = Math.sin(thetaGold) * rGold;
        y += wave;
        if (Math.sin(t * 2.4 - normIdx * 7.0) > 0.6) {
          cBase.lerp(cAmber, 0.25);
        }
      } else if (isS2) {
        // S2: 90-degree failure! Seeds appear sequentially along 4 spokes
        const spawnTime = i / (SEED_COUNT * 0.55); // first ~120 seeds fill spokes
        const appear = easeOutBack(clamp((s2Grow - spawnTime * 0.65) * 4.5));
        const theta90 = i * (Math.PI / 2);
        // Crowded radial distance along 4 spokes
        const spokeIdx = Math.floor(i / 4);
        const r90 = 0.06 + spokeIdx * 0.018;
        const crowdJitter = r90 > 0.62 ? Math.sin(t * 18 + i) * 0.018 : 0;
        const rClamped = Math.min(0.75, r90) + crowdJitter;

        x = Math.cos(theta90) * rClamped;
        z = Math.sin(theta90) * rClamped;
        scale *= appear * (t > 13.0 ? 1 - smoothstep(13.0, 13.5, t) : 1);
        rotY = -theta90;

        // Crowding warning color on overlapping outer spoke seeds
        if (r90 > 0.48) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 10 + i * 0.5);
          cBase.lerp(cWarn, 0.55 + 0.35 * pulse);
          y += 0.02 * pulse;
        }
      } else if (t < 19.2) {
        // S3: 137.5 deg Golden Angle sequential bloom!
        const seedStart = normIdx * 0.82;
        const localP = clamp((s3Bloom - seedStart) / 0.18);
        const pop = easeOutBack(localP);
        x = Math.cos(thetaGold) * rGold;
        z = Math.sin(thetaGold) * rGold;
        scale *= pop * smoothstep(0.2, 0.9, s3Blend);
        y += (1 - clamp(localP)) * 0.06;
        // Brief golden flash as each seed locks in
        const flash = Math.sin(clamp(localP) * Math.PI);
        cBase.lerp(cGolden, flash * 0.85);
      } else {
        // S4 & S5: Full locked head with 21 & 34 Fibonacci spiral highlights
        x = Math.cos(thetaGold) * rGold;
        z = Math.sin(thetaGold) * rGold;

        // Every 21st seed traces a 21-family spiral; every 34th traces a 34-family spiral
        const in21 = i % 21 === 0 || i % 21 === 1;
        const in34 = i % 34 === 0 || i % 34 === 1;
        const wave = Math.sin(t * 2.0 - normIdx * 5.0) * 0.008;
        y += wave;

        if (hi21 > 0.01 && in21) {
          y += 0.032 * hi21;
          scale *= 1 + 0.18 * hi21;
          cBase.lerp(cAmber, 0.92 * hi21);
        }
        if (hi34 > 0.01 && in34) {
          y += 0.032 * hi34;
          scale *= 1 + 0.18 * hi34;
          cBase.lerp(cGolden, 0.95 * hi34);
        }
        if (t >= 27.0) {
          const finGlow = smoothstep(27.0, 29.0, t) * (0.25 + 0.15 * Math.sin(t * 1.5 - normIdx * 4));
          cBase.lerp(cAmber, finGlow);
        }
      }

      dummy.position.set(x, y, z);
      dummy.rotation.set(tilt, rotY, 0);
      dummy.scale.setScalar(Math.max(0.0001, scale));
      dummy.updateMatrix();
      seeds.setMatrixAt(i, dummy.matrix);
      seeds.setColorAt(i, cBase);
    }

    seeds.instanceMatrix.needsUpdate = true;
    if (seeds.instanceColor) seeds.instanceColor.needsUpdate = true;
  }

  return { group, update };
}

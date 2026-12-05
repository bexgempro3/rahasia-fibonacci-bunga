import * as THREE from "three";
import { GOLDEN_ANGLE, PALETTE, mulberry32 } from "./palette.js";

function createNautilusGeometry() {
  // Logarithmic spiral tube for plump nautilus shell
  const points = [];
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const theta = u * Math.PI * 3.4;
    const r = 0.04 * Math.exp(0.24 * theta);
    points.push(new THREE.Vector3(Math.cos(theta) * r, 0, Math.sin(theta) * r));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeSegs = 90;
  const radialSegs = 16;
  const geo = new THREE.TubeGeometry(curve, tubeSegs, 0.24, radialSegs, false);

  // Taper tube radius along spiral so inner coils are compact and mouth is plump
  const pos = geo.attributes.position;
  const ringCount = tubeSegs + 1;
  const vertsPerRing = radialSegs + 1;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i < ringCount; i++) {
    const u = i / tubeSegs;
    curve.getPointAt(u, center);
    const scale = 0.12 + 1.05 * Math.pow(u, 1.3);
    for (let j = 0; j < vertsPerRing; j++) {
      const idx = i * vertsPerRing + j;
      v.fromBufferAttribute(pos, idx);
      v.sub(center).multiplyScalar(scale).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function createWorkbenchProps({ oakTex, terracottaTex, rulerTex, nautilusTex }) {
  const root = new THREE.Group();

  // 1. Oak Workbench Tabletop (y = 0 top surface)
  const tableGeo = new THREE.BoxGeometry(11, 0.3, 8);
  const tableMat = new THREE.MeshStandardMaterial({
    map: oakTex,
    roughness: 0.74,
    metalness: 0.04,
  });
  const table = new THREE.Mesh(tableGeo, tableMat);
  table.position.set(0, -0.15, 0);
  table.receiveShadow = true;
  root.add(table);

  // 2. Brass Magnifying Loupe (resting left-front)
  const loupe = new THREE.Group();
  loupe.position.set(-1.55, 0.035, 0.85);
  loupe.rotation.y = 0.55;

  const brassMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brass,
    roughness: 0.28,
    metalness: 0.86,
  });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 16, 40), brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.castShadow = true;
  loupe.add(rim);

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.30, 0.30, 0.018, 32),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.06,
      transmission: 0.85,
      transparent: true,
      opacity: 0.45,
      ior: 1.5,
    })
  );
  loupe.add(glass);

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.042, 0.58, 16),
    new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.55 })
  );
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0.60, 0, 0);
  handle.castShadow = true;
  loupe.add(handle);
  root.add(loupe);

  // 3. Wooden Ruler (back-left)
  const ruler = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.025, 0.24),
    new THREE.MeshStandardMaterial({ map: rulerTex, roughness: 0.65 })
  );
  ruler.position.set(-1.35, 0.0125, -1.05);
  ruler.rotation.y = -0.24;
  ruler.castShadow = true;
  ruler.receiveShadow = true;
  root.add(ruler);

  // 4. Nautilus Shell (right side for S5 finale)
  const nautilusGeo = createNautilusGeometry();
  const nautilusMat = new THREE.MeshStandardMaterial({
    map: nautilusTex,
    roughness: 0.38,
    metalness: 0.05,
  });
  const nautilus = new THREE.Mesh(nautilusGeo, nautilusMat);
  nautilus.position.set(1.85, 0.14, 0.35);
  nautilus.rotation.y = -0.6;
  nautilus.castShadow = true;
  nautilus.receiveShadow = true;
  root.add(nautilus);

  // 5. Succulent Rosette in tiny terracotta pot (back-right, phyllotaxis cousin!)
  const succGroup = new THREE.Group();
  succGroup.position.set(1.55, 0, -1.05);

  const potPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.28, 0),
    new THREE.Vector2(0.36, 0.32),
    new THREE.Vector2(0.32, 0.32),
    new THREE.Vector2(0.26, 0.05),
    new THREE.Vector2(0, 0.05),
  ];
  const pot = new THREE.Mesh(
    new THREE.LatheGeometry(potPts, 24),
    new THREE.MeshStandardMaterial({ map: terracottaTex, roughness: 0.78 })
  );
  pot.castShadow = true;
  pot.receiveShadow = true;
  succGroup.add(pot);

  const leafGeo = new THREE.ConeGeometry(0.11, 0.30, 8);
  leafGeo.translate(0, 0.15, 0);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x5c946e, roughness: 0.55 });
  const leafCount = 21;
  const succLeaves = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
  succLeaves.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < leafCount; i++) {
    const ang = i * GOLDEN_ANGLE;
    const u = i / (leafCount - 1);
    const r = 0.04 + 0.16 * Math.sqrt(u);
    dummy.position.set(Math.cos(ang) * r, 0.28, Math.sin(ang) * r);
    dummy.rotation.set(0, -ang + Math.PI / 2, 0);
    dummy.rotateX(0.35 + u * 0.75);
    dummy.scale.setScalar(0.55 + 0.55 * u);
    dummy.updateMatrix();
    succLeaves.setMatrixAt(i, dummy.matrix);
  }
  succLeaves.instanceMatrix.needsUpdate = true;
  succGroup.add(succLeaves);
  root.add(succGroup);

  // 6. Sunbeam Dust Motes (InstancedMesh, deterministic)
  const moteCount = 48;
  const moteGeo = new THREE.SphereGeometry(0.014, 6, 6);
  const moteMat = new THREE.MeshBasicMaterial({
    color: 0xffe8b0,
    transparent: true,
    opacity: 0.55,
  });
  const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
  const rng = mulberry32(404);
  const moteSeeds = Array.from({ length: moteCount }, () => ({
    x: (rng() - 0.5) * 5.2,
    y: 0.25 + rng() * 1.9,
    z: (rng() - 0.5) * 4.0,
    spd: 0.25 + rng() * 0.45,
    ph: rng() * Math.PI * 2,
    sz: 0.5 + rng() * 0.9,
  }));
  root.add(motes);

  function update(t) {
    // Gentle succulent breathing & nautilus subtle sunbeam shimmer
    succGroup.rotation.y = Math.sin(t * 0.5) * 0.03;

    for (let i = 0; i < moteCount; i++) {
      const m = moteSeeds[i];
      dummy.position.set(
        m.x + Math.sin(t * m.spd + m.ph) * 0.18,
        m.y + Math.cos(t * m.spd * 0.7 + m.ph) * 0.12,
        m.z + Math.sin(t * m.spd * 0.5 + m.ph * 1.3) * 0.15
      );
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(m.sz * (0.7 + 0.3 * Math.sin(t * 1.8 + m.ph)));
      dummy.updateMatrix();
      motes.setMatrixAt(i, dummy.matrix);
    }
    motes.instanceMatrix.needsUpdate = true;
  }

  return { root, update };
}

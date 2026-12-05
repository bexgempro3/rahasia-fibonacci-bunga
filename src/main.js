import * as THREE from "three";
import { PALETTE, clamp, easeInOutCubic, lerp, smoothstep } from "./palette.js";
import {
  createNautilusTexture,
  createOakTexture,
  createRulerTexture,
  createTerracottaTexture,
} from "./textures.js";
import { createSunflower } from "./sunflower.js";
import { createWorkbenchProps } from "./props.js";
import { createOverlay } from "./overlay.js";

const DUR = 36.5;
window.DUR = DUR;

// Event timeline for audio/mix.py (every key visual action + scene transition)
const EV = [
  { t: 0.25, type: "petal_unfurl", v: 0.7, pan: 0.0 },
  { t: 7.30, type: "scene_90_start", v: 0.75, pan: -0.1 },
  // 90-degree crowding ticks
  { t: 8.30, type: "seed_90_pop", v: 0.55, pan: -0.2 },
  { t: 9.00, type: "seed_90_pop", v: 0.60, pan: 0.2 },
  { t: 9.80, type: "seed_90_clack", v: 0.70, pan: -0.15 },
  { t: 10.60, type: "seed_90_clack", v: 0.75, pan: 0.15 },
  { t: 11.40, type: "seed_90_clack", v: 0.80, pan: 0.0 },
  { t: 12.10, type: "seed_90_clack", v: 0.75, pan: -0.1 },
  // 137.5 golden angle lock (after brief 0.45s breath)
  { t: 14.30, type: "golden_angle_lock", v: 0.90, pan: 0.0 },
  // Ascending golden seed cascade
  ...Array.from({ length: 12 }, (_, k) => ({
    t: Number((14.60 + k * 0.34).toFixed(2)),
    type: "seed_gold_pop",
    idx: k,
    v: 0.50 + k * 0.025,
    pan: Number((((k % 5) - 2) * 0.15).toFixed(2)),
  })),
  // Signature Fibonacci 21 & 34 spiral reveals
  { t: 20.10, type: "spiral_21_glow", v: 0.85, pan: -0.2 },
  { t: 23.50, type: "spiral_34_glow", v: 0.90, pan: 0.2 },
  // S5 Finale pull-back to nautilus & succulent
  { t: 27.10, type: "finale_pullback", v: 0.80, pan: 0.0 },
  { t: 30.20, type: "nautilus_chime", v: 0.75, pan: 0.35 },
];
window.EV = EV;

// Renderer
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
renderer.setSize(1280, 720, false);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x281c14);
scene.fog = new THREE.FogExp2(0x281c14, 0.065);

// Procedural warm studio/sunlight environment via PMREM
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x523c28);
const envLight = new THREE.Mesh(
  new THREE.SphereGeometry(2, 16, 12),
  new THREE.MeshBasicMaterial({ color: 0xffe4b5 })
);
envLight.position.set(4, 5, 3);
envScene.add(envLight);
scene.environment = pmrem.fromScene(envScene, 0.04).texture;
pmrem.dispose();

// Lighting: Golden-hour sun key (1 shadow caster) + cool sky fill + warm rim
const hemi = new THREE.HemisphereLight(PALETTE.skyFill, 0x3b2416, 0.65);
scene.add(hemi);

const sunKey = new THREE.DirectionalLight(PALETTE.sunlight, 2.6);
sunKey.position.set(3.5, 5.2, 2.8);
sunKey.castShadow = true;
sunKey.shadow.mapSize.set(1024, 1024);
sunKey.shadow.camera.near = 1.0;
sunKey.shadow.camera.far = 14.0;
sunKey.shadow.camera.left = -3.4;
sunKey.shadow.camera.right = 3.4;
sunKey.shadow.camera.top = 3.4;
sunKey.shadow.camera.bottom = -3.4;
sunKey.shadow.bias = -0.0004;
sunKey.shadow.normalBias = 0.025;
scene.add(sunKey);

const rimLight = new THREE.DirectionalLight(0xffb86b, 0.95);
rimLight.position.set(-3.2, 2.4, -3.5);
scene.add(rimLight);

// Textures & World
const textures = {
  oakTex: createOakTexture(),
  terracottaTex: createTerracottaTexture(),
  rulerTex: createRulerTexture(),
  nautilusTex: createNautilusTexture(),
};

const props = createWorkbenchProps(textures);
scene.add(props.root);

const sunflower = createSunflower(textures.terracottaTex);
scene.add(sunflower.group);

const overlay = createOverlay(document.getElementById("hud"));

// Camera & Keyframed Shots (S1..S5)
const camera = new THREE.PerspectiveCamera(40, 1280 / 720, 0.1, 30);
const camPos = new THREE.Vector3();
const camTarget = new THREE.Vector3();

const CAM_KEYS = [
  { t: 0.0, pos: [0.2, 2.4, 3.2], target: [0.0, 0.25, 0.0], fov: 40 },
  { t: 6.8, pos: [0.0, 2.15, 1.45], target: [0.0, 0.25, 0.0], fov: 38 },
  { t: 7.8, pos: [0.0, 2.75, 0.25], target: [0.0, 0.25, 0.0], fov: 36 },
  { t: 13.5, pos: [0.0, 2.65, 0.22], target: [0.0, 0.25, 0.0], fov: 35 },
  { t: 19.2, pos: [0.0, 2.55, 0.35], target: [0.0, 0.25, 0.0], fov: 35 },
  { t: 26.5, pos: [-0.85, 2.15, 1.55], target: [0.0, 0.25, 0.0], fov: 38 },
  { t: 31.5, pos: [0.55, 2.35, 3.35], target: [0.35, 0.22, -0.05], fov: 42 },
  { t: 36.5, pos: [0.35, 2.45, 3.55], target: [0.30, 0.22, -0.05], fov: 42 },
];

function updateCamera(t) {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t > CAM_KEYS[i + 1].t) i++;
  const a = CAM_KEYS[i];
  const b = CAM_KEYS[i + 1];
  const u = easeInOutCubic(clamp((t - a.t) / (b.t - a.t)));

  camPos.set(lerp(a.pos[0], b.pos[0], u), lerp(a.pos[1], b.pos[1], u), lerp(a.pos[2], b.pos[2], u));
  camTarget.set(
    lerp(a.target[0], b.target[0], u),
    lerp(a.target[1], b.target[1], u),
    lerp(a.target[2], b.target[2], u)
  );
  const fov = lerp(a.fov, b.fov, u);
  if (Math.abs(camera.fov - fov) > 0.01) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  camera.position.copy(camPos);
  camera.lookAt(camTarget);
}

window.render = function (t) {
  const sec = clamp(t, 0, DUR);
  updateCamera(sec);
  sunflower.update(sec);
  props.update(sec);
  overlay.update(sec);
  renderer.render(scene, camera);
};

// Initial render & ready flag
window.render(0);
window.READY = true;

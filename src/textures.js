import * as THREE from "three";
import { mulberry32 } from "./palette.js";

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export function createOakTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  const rng = mulberry32(101);

  ctx.fillStyle = "#623f27";
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const shade = Math.sin(y * 0.06 + rng() * 0.5) * 10 + (rng() - 0.5) * 8;
    const r = Math.min(255, Math.max(0, 96 + shade));
    const g = Math.min(255, Math.max(0, 62 + shade * 0.7));
    const b = Math.min(255, Math.max(0, 38 + shade * 0.5));
    ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    ctx.fillRect(0, y, 512, 2);
  }

  // Plank seams
  ctx.strokeStyle = "rgba(30, 16, 8, 0.45)";
  ctx.lineWidth = 2;
  for (const py of [128, 256, 384]) {
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(512, py);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTerracottaTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext("2d");
  const rng = mulberry32(202);
  ctx.fillStyle = "#c86d51";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const s = 1 + rng() * 2;
    ctx.fillStyle = rng() > 0.5 ? "rgba(255,220,190,0.12)" : "rgba(70,25,15,0.14)";
    ctx.fillRect(x, y, s, s);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRulerTexture() {
  const c = makeCanvas(512, 64);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e7cfa0";
  ctx.fillRect(0, 0, 512, 64);
  ctx.strokeStyle = "#4a331d";
  for (let i = 0; i <= 40; i++) {
    const x = 16 + i * 12;
    const h = i % 5 === 0 ? 22 : 12;
    ctx.lineWidth = i % 5 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNautilusTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f4ead5";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#b85d3b";
  for (let i = 0; i < 12; i++) {
    const x = i * 22;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + 12, 128, x + 4, 256);
    ctx.lineTo(x + 12, 256);
    ctx.quadraticCurveTo(x + 20, 128, x + 8, 0);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

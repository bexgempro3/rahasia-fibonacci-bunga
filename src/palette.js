export const PALETTE = {
  oakDark: 0x4a2f1d,
  oakLight: 0x734b2f,
  parchment: 0xf5ecd7,
  terracotta: 0xc86d51,
  terracottaDark: 0x8c4530,
  sunflowerGold: 0xf4b41a,
  sunflowerWarm: 0xffcf48,
  seedUmber: 0x3a2618,
  seedHighlight: 0xffc845,
  seedWarn: 0xd94e34,
  leafSage: 0x4a7c59,
  leafDark: 0x2f543a,
  brass: 0xd4a84f,
  sunlight: 0xffe3b3,
  skyFill: 0x9ebad0,
  amberGlow: "#FFD166",
  creamText: "#FFF8E7",
  warnCoral: "#FF6B4A",
};

export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5)); // ~137.50776 deg

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOutBack = (t) => {
  const x = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

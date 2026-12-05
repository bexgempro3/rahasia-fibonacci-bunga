import { PALETTE, clamp, easeOutCubic, smoothstep } from "./palette.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const SUBTITLES = [
  [0.50, 2.82, "Pernah perhatiin pusat bunga matahari?"],
  [2.82, 5.12, "Sekilas kelihatan acak,"],
  [5.12, 6.96, "padahal susunannya super rapi."],
  [7.70, 9.50, "Kalau setiap biji baru tumbuh di sudut"],
  [9.50, 11.02, "sembilan puluh derajat,"],
  [11.02, 13.24, "ruangnya cepat penuh dan saling bertabrakan."],
  [13.92, 15.32, "Alam punya trik jenius."],
  [15.32, 18.94, "Sudut emas, 137,5°."],
  [19.52, 20.46, "Dengan sudut ini,"],
  [20.46, 23.32, "setiap biji mendapat ruang paling efisien,"],
  [23.32, 26.90, "membentuk 21 dan 34 spiral Fibonacci."],
  [27.16, 28.48, "Bukan cuma bunga matahari."],
  [28.48, 31.52, "Dari kelopak bunga sampai cangkang keong,"],
  [31.52, 34.16, "matematika diam-diam merancang keindahan alam."],
];

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== null) node.textContent = text;
  return node;
}

export function createOverlay(svg) {
  // 1. Opening Title Card (top-left editorial)
  const titleGroup = el("g", { opacity: "0" });
  titleGroup.appendChild(
    el("rect", {
      x: 48,
      y: 44,
      width: 440,
      height: 86,
      rx: 10,
      fill: "rgba(30, 20, 12, 0.68)",
      stroke: "rgba(255, 209, 102, 0.35)",
      "stroke-width": 1.2,
    })
  );
  titleGroup.appendChild(
    el(
      "text",
      {
        x: 68,
        y: 80,
        fill: PALETTE.amberGlow,
        "font-size": "15",
        "font-weight": "700",
        "letter-spacing": "2.2",
      },
      "BOTANI & MATEMATIKA"
    )
  );
  titleGroup.appendChild(
    el(
      "text",
      {
        x: 68,
        y: 110,
        fill: PALETTE.creamText,
        "font-size": "24",
        "font-weight": "700",
      },
      "Rahasia Angka Fibonacci"
    )
  );
  svg.appendChild(titleGroup);

  // 2. 90-degree Failure Overlay (S2)
  const g90 = el("g", { opacity: "0" });
  const cx = 640;
  const cy = 350;
  // Crosshair axes
  g90.appendChild(
    el("line", {
      x1: cx - 190,
      y1: cy,
      x2: cx + 190,
      y2: cy,
      stroke: PALETTE.warnCoral,
      "stroke-width": 2,
      "stroke-dasharray": "6 6",
      opacity: 0.75,
    })
  );
  g90.appendChild(
    el("line", {
      x1: cx,
      y1: cy - 190,
      x2: cx,
      y2: cy + 190,
      stroke: PALETTE.warnCoral,
      "stroke-width": 2,
      "stroke-dasharray": "6 6",
      opacity: 0.75,
    })
  );
  // 90 deg badge
  g90.appendChild(
    el("rect", {
      x: 56,
      y: 52,
      width: 196,
      height: 54,
      rx: 8,
      fill: "rgba(45, 20, 14, 0.78)",
      stroke: PALETTE.warnCoral,
      "stroke-width": 1.5,
    })
  );
  g90.appendChild(
    el(
      "text",
      { x: 76, y: 87, fill: PALETTE.warnCoral, "font-size": "24", "font-weight": "700" },
      "Sudut: 90°"
    )
  );
  svg.appendChild(g90);

  // 3. 137.5 deg Golden Angle Protractor Arc (S3)
  const gGold = el("g", { opacity: "0" });
  const rArc = 145;
  const endAng = (-137.5 * Math.PI) / 180;
  const ax = cx + Math.cos(endAng) * rArc;
  const ay = cy + Math.sin(endAng) * rArc;
  gGold.appendChild(
    el("path", {
      d: `M ${cx + rArc} ${cy} A ${rArc} ${rArc} 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)}`,
      fill: "none",
      stroke: PALETTE.amberGlow,
      "stroke-width": 3.5,
      "stroke-linecap": "round",
    })
  );
  gGold.appendChild(
    el("line", {
      x1: cx,
      y1: cy,
      x2: cx + rArc + 20,
      y2: cy,
      stroke: PALETTE.amberGlow,
      "stroke-width": 1.8,
      opacity: 0.7,
    })
  );
  gGold.appendChild(
    el("line", {
      x1: cx,
      y1: cy,
      x2: ax.toFixed(1),
      y2: ay.toFixed(1),
      stroke: PALETTE.amberGlow,
      "stroke-width": 1.8,
      opacity: 0.7,
    })
  );
  // Badge
  gGold.appendChild(
    el("rect", {
      x: 56,
      y: 52,
      width: 248,
      height: 58,
      rx: 8,
      fill: "rgba(30, 22, 12, 0.82)",
      stroke: PALETTE.amberGlow,
      "stroke-width": 1.6,
    })
  );
  gGold.appendChild(
    el(
      "text",
      { x: 76, y: 89, fill: PALETTE.amberGlow, "font-size": "24", "font-weight": "700" },
      "Sudut Emas: 137,5°"
    )
  );
  svg.appendChild(gGold);

  // 4. 21 & 34 Fibonacci Spiral Badges (S4)
  const gFib = el("g", { opacity: "0" });
  gFib.appendChild(
    el("rect", {
      x: 56,
      y: 52,
      width: 290,
      height: 62,
      rx: 8,
      fill: "rgba(30, 22, 12, 0.82)",
      stroke: PALETTE.amberGlow,
      "stroke-width": 1.6,
    })
  );
  const fibText = el(
    "text",
    { x: 76, y: 91, fill: PALETTE.creamText, "font-size": "22", "font-weight": "700" },
    "21 & 34 Spiral Fibonacci"
  );
  gFib.appendChild(fibText);
  svg.appendChild(gFib);

  // 5. Subtitles (Bottom Center)
  const subGroup = el("g", { opacity: "0" });
  const subBg = el("rect", {
    x: 240,
    y: 632,
    width: 800,
    height: 46,
    rx: 8,
    fill: "rgba(22, 14, 9, 0.74)",
  });
  const subTxt = el(
    "text",
    {
      x: 640,
      y: 662,
      "text-anchor": "middle",
      fill: PALETTE.creamText,
      "font-size": "21",
      "font-weight": "600",
    },
    ""
  );
  subGroup.appendChild(subBg);
  subGroup.appendChild(subTxt);
  svg.appendChild(subGroup);

  function update(t) {
    // Title card: 0.4..3.6s
    const titleOp = smoothstep(0.4, 1.0, t) * (1 - smoothstep(3.2, 3.8, t));
    titleGroup.setAttribute("opacity", titleOp.toFixed(3));

    // 90 deg overlay: 8.2..13.2s
    const op90 = smoothstep(8.2, 8.8, t) * (1 - smoothstep(12.8, 13.3, t));
    g90.setAttribute("opacity", op90.toFixed(3));

    // 137.5 deg overlay: 14.3..19.0s
    const opGold = smoothstep(14.3, 14.9, t) * (1 - smoothstep(18.6, 19.1, t));
    gGold.setAttribute("opacity", opGold.toFixed(3));

    // 21 & 34 Fibonacci badge: 20.2..26.8s
    const opFib = smoothstep(20.2, 20.8, t) * (1 - smoothstep(26.4, 27.0, t));
    gFib.setAttribute("opacity", opFib.toFixed(3));
    if (t >= 20.2 && t < 23.5) {
      fibText.textContent = "21 Spiral Searah Jarum Jam";
    } else {
      fibText.textContent = "34 Spiral Berlawanan Arah";
    }

    // Subtitles
    let activeLine = null;
    for (const [s, e, txt] of SUBTITLES) {
      if (t >= s && t <= e) {
        activeLine = txt;
        break;
      }
    }
    if (activeLine) {
      subGroup.setAttribute("opacity", "1");
      subTxt.textContent = activeLine;
      const w = Math.min(980, Math.max(340, activeLine.length * 12.2 + 56));
      subBg.setAttribute("x", String(640 - w / 2));
      subBg.setAttribute("width", String(w));
    } else {
      subGroup.setAttribute("opacity", "0");
    }
  }

  return { update };
}

// render.js — draws both pictures. Every scene is procedural canvas art:
// gradients, silhouettes and repeated ornaments, no images and no network.
// drawScene(ctx, levelIndex, variant) paints one 580x550 panel at the
// current origin; variant 1 flips only that level's listed differences.

import { PANEL_W, PANEL_H, STARS, FALLEN_LEAVES } from "./scenes.js";

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(255,190,80,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------------------------------------------------------------- lanterns
function lantern(ctx, x, y, r, body, rib) {
  glow(ctx, x, y, r * 2.6, "rgba(255,176,66,0.35)");
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.6;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * 0.82 * Math.sqrt(1 - k * k)), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.34, y - r - 5, r * 0.68, 6, "#3a2418");
  rect(ctx, x - r * 0.34, y + r - 1, r * 0.68, 6, "#3a2418");
  line(ctx, x, y + r + 5, x, y + r + 20, "#e8b34b", 2.5);
  circle(ctx, x, y + r + 23, 3.5, "#e8b34b");
}

function lanternString(ctx, y, sag, colours, skipIndex = -1, recolourIndex = -1) {
  ctx.beginPath();
  ctx.moveTo(-10, y - 34);
  ctx.quadraticCurveTo(PANEL_W / 2, y + sag, PANEL_W + 10, y - 34);
  ctx.strokeStyle = "rgba(20,16,40,0.85)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const n = colours.length;
  for (let i = 0; i < n; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / n;
    const x = -10 + t * (PANEL_W + 20);
    const yy = (1 - t) * (1 - t) * (y - 34) + 2 * (1 - t) * t * (y + sag) + t * t * (y - 34);
    line(ctx, x, yy, x, yy + 12, "#191430", 2);
    const body = i === recolourIndex ? "#1fb6a6" : colours[i];
    lantern(ctx, x, yy + 34, 21, body, "rgba(90,20,20,0.45)");
  }
}

function roofline(ctx, baseY, colour, lit) {
  const roofs = [[0, 120, 46], [104, 92, 66], [188, 128, 40], [304, 96, 62], [392, 124, 44], [504, 86, 58]];
  for (const [x, w, h] of roofs) {
    rect(ctx, x, baseY - h, w, h + 30, colour);
    poly(ctx, [[x - 8, baseY - h], [x + w / 2, baseY - h - 30], [x + w + 8, baseY - h]], colour);
  }
  ctx.fillStyle = lit;
  const windows = [[28, -28], [58, -52], [132, -40], [228, -24], [332, -46], [424, -26], [462, -48], [532, -36]];
  for (const [x, dy] of windows) ctx.fillRect(x, baseY + dy, 13, 17);
}

function stall(ctx, x, y, w, awning, trim) {
  rect(ctx, x, y, w, 118, "#4a2c1c");
  rect(ctx, x + 8, y + 34, w - 16, 76, "#2c1a30");
  // striped awning
  for (let i = 0; i < 6; i++) {
    poly(ctx, [
      [x - 8 + (i * (w + 16)) / 6, y + 6],
      [x - 8 + ((i + 1) * (w + 16)) / 6, y + 6],
      [x - 2 + ((i + 1) * (w + 4)) / 6, y - 30],
      [x - 2 + (i * (w + 4)) / 6, y - 30],
    ], i % 2 ? trim : awning);
  }
  // jars and goods on the counter
  const goods = ["#ffb84d", "#ff6b6b", "#7bd88f", "#ffd93d", "#c792ff", "#5ec8e6"];
  for (let i = 0; i < 6; i++) {
    const gx = x + 16 + i * ((w - 32) / 5);
    roundRect(ctx, gx - 9, y + 62, 18, 30, 5, goods[i]);
    rect(ctx, gx - 10, y + 56, 20, 7, "#241426");
  }
  rect(ctx, x - 4, y + 92, w + 8, 12, "#6b4226");
  line(ctx, x + 4, y + 6, x + 4, y + 118, "#331d10", 5);
  line(ctx, x + w - 4, y + 6, x + w - 4, y + 118, "#331d10", 5);
}

function catSilhouette(ctx, x, y) {
  ellipse(ctx, x, y, 26, 15, "#14102a");
  circle(ctx, x + 24, y - 13, 12, "#14102a");
  poly(ctx, [[x + 15, y - 22], [x + 19, y - 34], [x + 24, y - 23]], "#14102a");
  poly(ctx, [[x + 26, y - 24], [x + 32, y - 34], [x + 34, y - 21]], "#14102a");
  ctx.beginPath();
  ctx.arc(x - 28, y - 8, 16, Math.PI * 0.4, Math.PI * 1.35);
  ctx.strokeStyle = "#14102a";
  ctx.lineWidth = 6;
  ctx.stroke();
  circle(ctx, x + 28, y - 14, 2.2, "#ffd93d");
}

function drawLanternMarket(ctx, v) {
  skyGradient(ctx, [[0, "#141a4d"], [0.55, "#33235e"], [1, "#5b2a52"]]);
  for (const [x, y] of STARS) circle(ctx, x, y, 2, "rgba(255,244,200,0.9)");
  // moon — difference 1: full on the left, a bite taken on the right
  glow(ctx, 492, 74, 78, "rgba(255,236,170,0.5)");
  circle(ctx, 492, 74, 34, "#f7e8b0");
  circle(ctx, 480, 62, 7, "#e8d28e");
  circle(ctx, 504, 88, 5, "#e8d28e");
  if (v === 1) circle(ctx, 516, 58, 30, "#1b1e52");
  roofline(ctx, 330, "#1d1740", "#ffca6a");
  // difference 4: rooftop cat only on the left
  if (v === 0) catSilhouette(ctx, 454, 264);
  // lantern strings — difference 2 recolours the 3rd lantern of string one
  lanternString(ctx, 118, 44, ["#e8452c", "#f5a623", "#e8452c", "#f7d154", "#e8452c", "#f5a623"],
    -1, v === 1 ? 2 : -1);
  lanternString(ctx, 212, 36, ["#f7d154", "#e8452c", "#1fb6a6", "#f5a623", "#e8452c"],
    -1, -1);
  // ground
  rect(ctx, 0, 468, PANEL_W, 82, "#241536");
  ellipse(ctx, 290, 540, 330, 42, "#2e1c44");
  stall(ctx, 36, 352, 168, "#c0392b", "#f3e2c7");
  stall(ctx, 224, 362, 150, "#147d74", "#f3e2c7");
  stall(ctx, 396, 352, 152, "#7d3c98", "#f3e2c7");
  // difference 3: star on the tea sign, gone on the right
  roundRect(ctx, 66, 368, 84, 46, 8, "#f7e8c9");
  ctx.fillStyle = "#8a3324";
  ctx.font = "bold 25px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TEA", 100, 400);
  if (v === 0) {
    ctx.fillStyle = "#e8a317";
    ctx.font = "22px Georgia, serif";
    ctx.fillText("★", 134, 400);
  }
  // crowd silhouettes with heads and shoulders
  const crowd = [[70, 512], [150, 528], [252, 516], [330, 532], [420, 518], [512, 530]];
  for (const [x, y] of crowd) {
    circle(ctx, x, y - 26, 13, "#120e26");
    ellipse(ctx, x, y + 8, 24, 20, "#120e26");
  }
  // difference 5: low paper lantern by the right stall, missing on the right
  line(ctx, 468, 420, 468, 452, "#191430", 2.5);
  if (v === 0) lantern(ctx, 468, 486, 24, "#f5a623", "rgba(120,50,10,0.5)");
  lantern(ctx, 196, 492, 20, "#e8452c", "rgba(90,20,20,0.45)");
}

// ------------------------------------------------------------------- harbor
function gull(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x - s, y, s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + s, y, s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = "#33415e";
  ctx.lineWidth = 3;
  ctx.stroke();
}

function boat(ctx, x, y, s, hull, sail, flagFlip) {
  poly(ctx, [[x - 62 * s, y], [x + 66 * s, y], [x + 42 * s, y + 30 * s], [x - 40 * s, y + 30 * s]], hull);
  rect(ctx, x - 62 * s, y - 7 * s, 128 * s, 9 * s, "#5a3a22");
  line(ctx, x, y, x, y - 118 * s, "#4a2f1c", 5 * s);
  poly(ctx, [[x + 4 * s, y - 114 * s], [x + 4 * s, y - 12 * s], [x + 56 * s, y - 12 * s]], sail);
  poly(ctx, [[x - 4 * s, y - 104 * s], [x - 4 * s, y - 12 * s], [x - 44 * s, y - 12 * s]], "#fdf6e3");
  const dir = flagFlip ? -1 : 1;
  poly(ctx, [[x, y - 118 * s], [x + dir * 30 * s, y - 110 * s], [x, y - 100 * s]], "#e8452c");
  circle(ctx, x - 26 * s, y + 13 * s, 6 * s, "#fdf6e3");
  circle(ctx, x + 2 * s, y + 13 * s, 6 * s, "#fdf6e3");
  circle(ctx, x + 30 * s, y + 13 * s, 6 * s, "#fdf6e3");
}

function drawHarbor(ctx, v) {
  skyGradient(ctx, [[0, "#8ec9e8"], [0.5, "#f7d9a8"], [0.72, "#f9c784"], [1, "#f9c784"]]);
  // sun — difference 1: longer rays on the right
  glow(ctx, 92, 86, 92, "rgba(255,214,110,0.65)");
  const ray = v === 1 ? 64 : 48;
  ctx.strokeStyle = "#f5a623";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(92 + Math.cos(a) * 40, 86 + Math.sin(a) * 40);
    ctx.lineTo(92 + Math.cos(a) * ray, 86 + Math.sin(a) * ray);
    ctx.stroke();
  }
  circle(ctx, 92, 86, 34, "#ffd93d");
  circle(ctx, 92, 86, 27, "#ffe89a");
  // clouds
  for (const [x, y, s] of [[210, 64, 1], [400, 46, 0.8], [510, 96, 0.9]]) {
    ellipse(ctx, x, y, 46 * s, 17 * s, "rgba(255,252,245,0.95)");
    ellipse(ctx, x - 28 * s, y + 6 * s, 30 * s, 13 * s, "rgba(255,252,245,0.95)");
    ellipse(ctx, x + 30 * s, y + 6 * s, 32 * s, 14 * s, "rgba(255,252,245,0.95)");
  }
  gull(ctx, 238, 128, 13);
  gull(ctx, 392, 150, 11);
  // difference 5: extra gull on the right
  if (v === 1) gull(ctx, 300, 104, 14);
  // distant headland + lighthouse — difference 2: stripe colour
  poly(ctx, [[420, 356], [580, 300], [580, 392], [420, 392]], "#5b7a68");
  rect(ctx, 458, 168, 40, 150, "#fdf6e3");
  rect(ctx, 458, 196, 40, 30, v === 1 ? "#1fb6a6" : "#d64541");
  rect(ctx, 458, 256, 40, 30, "#d64541");
  poly(ctx, [[452, 168], [478, 138], [504, 168]], "#33415e");
  roundRect(ctx, 466, 146, 24, 24, 4, "#ffd93d");
  rect(ctx, 470, 282, 16, 36, "#33415e");
  // sea
  const sea = ctx.createLinearGradient(0, 356, 0, PANEL_H);
  sea.addColorStop(0, "#2e8fb8");
  sea.addColorStop(1, "#17617f");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 356, PANEL_W, PANEL_H - 356);
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 3;
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i < 7; i++) {
      const x = 26 + i * 82 + (row % 2) * 34;
      const y = 386 + row * 34;
      ctx.beginPath();
      ctx.arc(x, y, 17, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
  }
  ellipse(ctx, 92, 392, 66, 8, "rgba(255,217,61,0.5)");
  ellipse(ctx, 92, 424, 48, 7, "rgba(255,217,61,0.4)");
  // boats — difference 3: big sail colour; difference 4: small flag flips
  boat(ctx, 214, 368, 1.05, "#8a4b2a", v === 1 ? "#7d3c98" : "#e8703a", false);
  boat(ctx, 342, 392, 0.72, "#2a5a7b", "#fdf6e3", v === 1);
  boat(ctx, 92, 430, 0.55, "#5b7a68", "#f7d154", false);
  // pier with crates — difference 6: one crate missing on the right
  rect(ctx, 0, 486, 250, 16, "#6b4226");
  for (let i = 0; i < 6; i++) rect(ctx, 14 + i * 42, 502, 10, 48, "#4a2f1c");
  for (let i = 0; i < 8; i++) line(ctx, 8 + i * 32, 486, 8 + i * 32, 502, "#4a2f1c", 2);
  const crate = (x, y, s) => {
    rect(ctx, x, y, s, s, "#c98d4e");
    ctx.strokeStyle = "#8a5a2b";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
    line(ctx, x, y, x + s, y + s, "#8a5a2b", 2.5);
    line(ctx, x + s, y, x, y + s, "#8a5a2b", 2.5);
  };
  crate(52, 438, 46);
  crate(102, 452, 34);
  if (v === 0) crate(112, 412, 38);
  circle(ctx, 196, 462, 22, "#d64541");
  circle(ctx, 196, 462, 13, "#fdf6e3");
  circle(ctx, 196, 462, 6, "#d64541");
  // difference 7: buoy stripes swap on the right
  poly(ctx, [[430, 478], [452, 424], [474, 478]], v === 1 ? "#1fb6a6" : "#e8452c");
  rect(ctx, 438, 452, 28, 12, "#fdf6e3");
  ellipse(ctx, 452, 484, 34, 7, "rgba(255,255,255,0.5)");
}

// ------------------------------------------------------------------- garden
function tree(ctx, x, y, s, canopy, accent) {
  poly(ctx, [[x - 9 * s, y], [x + 9 * s, y], [x + 4 * s, y - 86 * s], [x - 4 * s, y - 86 * s]], "#5a3a22");
  line(ctx, x, y - 70 * s, x - 34 * s, y - 104 * s, "#5a3a22", 7 * s);
  line(ctx, x, y - 78 * s, x + 36 * s, y - 112 * s, "#5a3a22", 7 * s);
  circle(ctx, x, y - 138 * s, 52 * s, canopy);
  circle(ctx, x - 42 * s, y - 106 * s, 36 * s, canopy);
  circle(ctx, x + 44 * s, y - 108 * s, 38 * s, canopy);
  circle(ctx, x - 18 * s, y - 152 * s, 26 * s, accent);
  circle(ctx, x + 26 * s, y - 130 * s, 22 * s, accent);
  circle(ctx, x + 2 * s, y - 104 * s, 20 * s, accent);
}

function flower(ctx, x, y, petal) {
  line(ctx, x, y, x, y - 18, "#3e7a3a", 3);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * 7, y - 24 + Math.sin(a) * 7, 6, petal);
  }
  circle(ctx, x, y - 24, 5, "#ffd93d");
}

function drawGarden(ctx, v) {
  skyGradient(ctx, [[0, "#a8d8ea"], [0.55, "#fde8c9"], [1, "#fde8c9"]]);
  circle(ctx, 530, 56, 26, "#ffd93d");
  for (const [x, y, s] of [[120, 52, 0.9], [330, 40, 0.75]]) {
    ellipse(ctx, x, y, 44 * s, 15 * s, "rgba(255,255,255,0.95)");
    ellipse(ctx, x + 28 * s, y + 5 * s, 30 * s, 12 * s, "rgba(255,255,255,0.95)");
  }
  // kite — difference 2: colour
  line(ctx, 452, 118, 408, 250, "rgba(60,50,40,0.7)", 1.8);
  poly(ctx, [[452, 78], [486, 118], [452, 164], [418, 118]], v === 1 ? "#1fb6a6" : "#e8452c");
  poly(ctx, [[452, 78], [486, 118], [452, 118]], v === 1 ? "#7bd8cc" : "#f5a623");
  for (const [x, y] of [[438, 196], [426, 226], [414, 252]]) {
    poly(ctx, [[x - 8, y], [x + 8, y], [x, y + 12]], "#7d3c98");
  }
  // back hedge + fence — difference 8: one post taller on the right
  rect(ctx, 0, 300, PANEL_W, 64, "#5b8a4e");
  for (let i = 0; i < 14; i++) circle(ctx, 22 + i * 42, 304, 24, i % 2 ? "#679a58" : "#527f46");
  ctx.fillStyle = "#a9743f";
  for (let i = 0; i < 12; i++) {
    const tall = v === 1 && i === 9;
    ctx.fillRect(14 + i * 48, tall ? 318 : 336, 13, tall ? 66 : 48);
    poly(ctx, [[14 + i * 48, tall ? 318 : 336], [20 + i * 48, tall ? 306 : 324], [27 + i * 48, tall ? 318 : 336]], "#a9743f");
  }
  rect(ctx, 0, 352, PANEL_W, 8, "#8a5a2b");
  // lawn and winding path
  rect(ctx, 0, 384, PANEL_W, PANEL_H - 384, "#7ab648");
  ellipse(ctx, 120, 520, 190, 52, "#86c253");
  ellipse(ctx, 480, 516, 170, 48, "#86c253");
  poly(ctx, [[258, 550], [306, 550], [296, 452], [306, 384], [272, 384], [268, 452]], "#e8d5a8");
  for (const [x, y, k] of FALLEN_LEAVES) {
    ellipse(ctx, x, y, 11, 6, ["#e8703a", "#f5a623", "#c0392b"][k], k * 0.7);
  }
  // trees — difference 1: left tree turns gold on the right
  tree(ctx, 128, 392, 1.25, v === 1 ? "#e8a317" : "#d64541", v === 1 ? "#f7d154" : "#e8703a");
  tree(ctx, 500, 384, 1.0, "#e8703a", "#f5a623");
  tree(ctx, 352, 378, 0.82, "#c0392b", "#e8703a");
  // difference 7: squirrel on the middle branch, gone on the right
  if (v === 0) {
    ellipse(ctx, 352, 292, 15, 10, "#8a5a2b");
    circle(ctx, 366, 284, 8, "#8a5a2b");
    ctx.beginPath();
    ctx.arc(336, 278, 15, Math.PI * 0.9, Math.PI * 1.9);
    ctx.strokeStyle = "#a9743f";
    ctx.lineWidth = 8;
    ctx.stroke();
    circle(ctx, 368, 282, 1.8, "#241426");
  }
  // bench — difference 4: a back slat missing on the right
  rect(ctx, 232, 412, 108, 10, "#6b4226");
  rect(ctx, 232, 392, 108, 9, "#8a5a2b");
  if (v === 0) rect(ctx, 232, 374, 108, 9, "#8a5a2b");
  rect(ctx, 238, 422, 9, 30, "#33415e");
  rect(ctx, 326, 422, 9, 30, "#33415e");
  rect(ctx, 236, 374, 8, 48, "#33415e");
  rect(ctx, 328, 374, 8, 48, "#33415e");
  // difference 9: pumpkin beside the bench shrinks on the right
  const pr = v === 1 ? 13 : 22;
  ellipse(ctx, 208, 448 + (22 - pr), pr, pr * 0.82, "#e8703a");
  ctx.strokeStyle = "#c65a24";
  ctx.lineWidth = 2.5;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(208, 448 + (22 - pr), Math.max(3, pr * Math.sqrt(1 - k * k)), pr * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, 204, 448 + (22 - pr) - pr * 0.82 - 8, 8, 10, "#3e7a3a");
  // pond + duck — difference 5: duck only on the left
  ellipse(ctx, 448, 478, 104, 44, "#5ec8e6");
  ellipse(ctx, 448, 472, 88, 34, "#8fd8f2");
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 3;
  for (const [x, y] of [[396, 488], [486, 496], [448, 508]]) {
    ctx.beginPath();
    ctx.arc(x, y, 16, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  if (v === 0) {
    ellipse(ctx, 430, 458, 24, 14, "#fdf6e3");
    circle(ctx, 450, 444, 11, "#fdf6e3");
    poly(ctx, [[459, 444], [474, 449], [459, 453]], "#f5a623");
    circle(ctx, 452, 442, 2, "#241426");
    poly(ctx, [[408, 452], [394, 442], [410, 464]], "#e8dcc0");
  }
  // toadstools — difference 3: one missing on the right
  const toadstool = (x, y, s) => {
    rect(ctx, x - 6 * s, y - 18 * s, 12 * s, 20 * s, "#fdf6e3");
    ctx.beginPath();
    ctx.arc(x, y - 16 * s, 20 * s, Math.PI, 0);
    ctx.fillStyle = "#d64541";
    ctx.fill();
    circle(ctx, x - 8 * s, y - 26 * s, 3.5 * s, "#fdf6e3");
    circle(ctx, x + 7 * s, y - 30 * s, 3 * s, "#fdf6e3");
  };
  toadstool(52, 472, 1);
  if (v === 0) toadstool(86, 448, 1.25);
  toadstool(122, 476, 0.8);
  // flower bed — difference 6: one bloom missing on the right
  ellipse(ctx, 196, 512, 86, 26, "#5b8a4e");
  flower(ctx, 140, 518, "#ff6b9d");
  flower(ctx, 168, 526, "#c792ff");
  if (v === 0) flower(ctx, 196, 512, "#ff6b6b");
  flower(ctx, 224, 524, "#5ec8e6");
  flower(ctx, 250, 514, "#ffb84d");
  // lamp post
  line(ctx, 36, 430, 36, 330, "#33415e", 6);
  glow(ctx, 36, 316, 44, "rgba(255,214,110,0.55)");
  circle(ctx, 36, 316, 13, "#ffd93d");
  poly(ctx, [[20, 308], [36, 292], [52, 308]], "#33415e");
}

const PAINTERS = [drawLanternMarket, drawHarbor, drawGarden];

export function drawScene(ctx, levelIndex, variant) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  PAINTERS[levelIndex](ctx, variant);
  ctx.restore();
}

// A satisfying found-marker: twin gold rings plus a tick, pulsing gently.
export function drawFoundMarker(ctx, x, y, r, pulse) {
  const rr = r * (1 + 0.05 * Math.sin(pulse));
  ctx.beginPath();
  ctx.arc(x, y, rr, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd93d";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, rr + 6, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(46,204,113,0.95)";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  circle(ctx, x + rr * 0.72, y - rr * 0.72, 13, "#2ecc71");
  ctx.beginPath();
  ctx.moveTo(x + rr * 0.72 - 6, y - rr * 0.72);
  ctx.lineTo(x + rr * 0.72 - 1.5, y - rr * 0.72 + 5);
  ctx.lineTo(x + rr * 0.72 + 7, y - rr * 0.72 - 5);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.stroke();
}

export function drawHintPulse(ctx, x, y, r, t) {
  for (let i = 0; i < 3; i++) {
    const k = ((t * 0.9 + i / 3) % 1);
    ctx.beginPath();
    ctx.arc(x, y, r * (0.5 + k * 1.1), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(94,200,230,${0.9 * (1 - k)})`;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

export function drawWrongMark(ctx, x, y, alpha) {
  ctx.strokeStyle = `rgba(231,76,60,${alpha})`;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 16);
  ctx.lineTo(x + 16, y + 16);
  ctx.moveTo(x + 16, y - 16);
  ctx.lineTo(x - 16, y + 16);
  ctx.stroke();
}

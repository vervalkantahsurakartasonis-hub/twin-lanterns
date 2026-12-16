// hud.js — everything around the pictures: the top bar with the big found
// counter, score, hints and the shrinking timer bar, the bottom buttons,
// and the title / win / game-over / pause overlays. Readable at a glance
// even shrunk to a thumbnail: FOUND x/y and "n LEFT" dominate the frame.

import { BUTTONS, VIEW_W, VIEW_H } from "./input.js";

function pill(ctx, x, y, w, h, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, value, x, y, font, fill, align = "center") {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "#171b3d");
  g.addColorStop(1, "#241536");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint confetti dots so the frame itself feels like a festival night
  ctx.fillStyle = "rgba(255,217,61,0.16)";
  const dots = [[70, 40], [300, 24], [560, 44], [820, 26], [1080, 42], [1240, 90], [24, 720], [640, 770]];
  for (const [x, y] of dots) {
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTopBar(ctx, state) {
  const level = state.level;
  const found = state.found.size;
  const total = level.differences.length;
  const left = total - found;

  text(ctx, "🏮 TWIN LANTERNS", 34, 36, "bold 30px Georgia, serif", "#ffd93d", "left");
  text(ctx, level.name, 36, 74, "bold 21px system-ui, sans-serif", "#cfd6ff", "left");
  text(ctx, "Spot the Difference", 36, 102, "17px system-ui, sans-serif", "#8f97c9", "left");

  // The counter the whole game is about: huge, centred, impossible to miss.
  pill(ctx, 404, 18, 472, 78, "#ffd93d");
  pill(ctx, 410, 24, 460, 66, "#fff3c4");
  text(ctx, `FOUND ${found} / ${total}`, 640, 48, "bold 44px system-ui, sans-serif", "#33235e");
  text(ctx, left === 0 ? "ALL FOUND! 🎉" : `${left} STILL HIDING`, 640, 80, "bold 19px system-ui, sans-serif", "#b3541e");

  // Score and hints, right side.
  text(ctx, `SCORE ${state.score}`, 1246, 34, "bold 27px system-ui, sans-serif", "#ffffff", "right");
  const bulbs = "💡".repeat(state.hintsLeft) + "·".repeat(Math.max(0, level.hints - state.hintsLeft));
  text(ctx, `Hints ${bulbs}`, 1246, 66, "bold 20px system-ui, sans-serif", "#ffe89a", "right");

  // Timer: digits plus a bar that shrinks and turns red under 30 seconds.
  const frac = Math.max(0, Math.min(1, state.timeLeft / level.time));
  const danger = state.timeLeft < 30;
  text(ctx, `⏱ ${formatTime(state.timeLeft)}`, 1246, 104, "bold 26px system-ui, sans-serif",
    danger ? "#ff6b6b" : "#7bd88f", "right");
  pill(ctx, 404, 108, 472, 16, "rgba(255,255,255,0.18)");
  if (frac > 0) pill(ctx, 404, 108, Math.max(16, 472 * frac), 16, danger ? "#e74c3c" : "#2ecc71");
  text(ctx, state.message || level.intro, 640, 138, "italic 17px Georgia, serif", "#cfd6ff");
}

export function drawButtons(ctx, state) {
  for (const b of BUTTONS) {
    const active =
      (b.id === "level1" && state.levelIndex === 0) ||
      (b.id === "level2" && state.levelIndex === 1) ||
      (b.id === "level3" && state.levelIndex === 2) ||
      (b.id === "pause" && state.mode === "paused");
    const disabled = b.id === "hint" && state.hintsLeft <= 0;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 14);
    ctx.fillStyle = active ? "#ffd93d" : disabled ? "#2a2f52" : "#333a6e";
    ctx.fill();
    ctx.strokeStyle = active ? "#fff3c4" : "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
    const label = b.id === "pause" && state.mode === "paused" ? "▶ Resume (P)" : b.label;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, "bold 19px system-ui, sans-serif",
      active ? "#33235e" : disabled ? "#6b729e" : "#ffffff");
  }
  text(ctx, "Click a difference in either picture · H hint · P pause · R restart · 1/2/3 level",
    640, 792, "15px system-ui, sans-serif", "#8f97c9");
}

function overlayCard(ctx, title, lines, accent) {
  ctx.fillStyle = "rgba(10,8,32,0.62)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.beginPath();
  ctx.roundRect(290, 196, 700, 392, 28);
  ctx.fillStyle = "#1d1740";
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, title, 640, 268, "bold 52px Georgia, serif", accent);
  lines.forEach((line, i) => {
    text(ctx, line, 640, 340 + i * 42, i === 0 ? "bold 24px system-ui, sans-serif" : "21px system-ui, sans-serif",
      i === 0 ? "#ffffff" : "#cfd6ff");
  });
}

export function drawTitleOverlay(ctx) {
  overlayCard(ctx, "🏮 Twin Lanterns 🏮", [
    "Spot the Difference",
    "Two pictures look the same… but they are not.",
    "Click every difference in either picture to mark both.",
    "3 scenes · 5, 7, then 9 differences · hints are precious,",
    "wrong clicks cost 5 seconds. Beat the clock!",
    "▶  Click anywhere or press Enter to play",
  ], "#ffd93d");
}

export function drawWinOverlay(ctx, state) {
  const last = state.levelIndex >= 2;
  overlayCard(ctx, last ? "🏆 You found them all!" : "🎉 Level complete!", [
    `${state.level.short} cleared · Score ${state.score}`,
    `Time to spare: ${formatTime(state.timeLeft)}  (+${state.lastBonus} bonus)`,
    state.lastLabel ? `Last find: ${state.lastLabel}.` : "",
    last ? "Every lantern, gull and toadstool accounted for." : "The next scene hides even more.",
    last ? "▶  Press Enter or R to play again" : "▶  Click or press Enter for the next level",
  ], "#2ecc71");
}

export function drawGameOverOverlay(ctx, state) {
  const left = state.level.differences.length - state.found.size;
  overlayCard(ctx, "⏰ Time's up!", [
    `${state.found.size} of ${state.level.differences.length} found · Score ${state.score}`,
    `${left} difference${left === 1 ? "" : "s"} still hiding in ${state.level.short}.`,
    "Use a hint (H) when the last one will not show itself.",
    "▶  Click or press R to try this level again",
  ], "#ff6b6b");
}

export function drawPauseOverlay(ctx) {
  overlayCard(ctx, "⏸ Paused", [
    "The lanterns wait for you.",
    "▶  Press P or click to keep hunting",
  ], "#5ec8e6");
}

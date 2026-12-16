// main.js — Twin Lanterns game state and loop. It owns the level, the set
// of found differences, score, timer, hints and overlays; scenes.js says
// what hides where, render.js paints it, hud.js frames it, input.js feeds
// it clicks and keys, audio.js chimes. Screenshot modes (?shot=play,
// ?shot=level2, ?shot=level3, ?shot=start, ?shot=end, with &seed=1) freeze
// a deterministic mid-game state so cover shots always show markers on
// found differences, several still unfound, and the counter.

import { LEVELS, PANEL_W, PANEL_H } from "./scenes.js";
import { drawScene, drawFoundMarker, drawHintPulse, drawWrongMark } from "./render.js";
import {
  drawBackground, drawTopBar, drawButtons,
  drawTitleOverlay, drawWinOverlay, drawGameOverOverlay, drawPauseOverlay,
} from "./hud.js";
import { PANELS, fitCanvas, buttonAt, panelAt, onPointer, onKey } from "./input.js";
import { playFound, playWrong, playHint, playWin, playLose, playTick } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const state = {
  mode: "title", // title | play | paused | win | gameover
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  score: 0,
  timeLeft: LEVELS[0].time,
  hintsLeft: LEVELS[0].hints,
  hintIndex: -1,
  hintUntil: 0,
  wrong: null, // {panel, x, y, until}
  shakeUntil: 0,
  combo: 0,
  lastLabel: "",
  lastBonus: 0,
  message: "",
  frozen: false,
  tickSecond: -1,
};

function announce(message) {
  state.message = message;
  status.textContent = message;
}

function startLevel(index, keepScore = true) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.level = LEVELS[state.levelIndex];
  state.found = new Set();
  state.timeLeft = state.level.time;
  state.hintsLeft = state.level.hints;
  state.hintIndex = -1;
  state.wrong = null;
  state.combo = 0;
  state.lastBonus = 0;
  if (!keepScore) state.score = 0;
  state.mode = "play";
  announce(state.level.intro);
}

function nextLevel() {
  if (state.levelIndex >= LEVELS.length - 1) startLevel(0, false);
  else startLevel(state.levelIndex + 1, true);
}

function useHint(now) {
  if (state.mode !== "play" || state.hintsLeft <= 0) return;
  const remaining = state.level.differences
    .map((d, i) => i)
    .filter((i) => !state.found.has(i));
  if (!remaining.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 100);
  state.hintIndex = remaining[0];
  state.hintUntil = now + 2600;
  playHint();
  announce(`Hint: watch the blue rings… (${state.hintsLeft} hints left)`);
}

function clickPanel(hit, now) {
  const diffs = state.level.differences;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    const dist = Math.hypot(hit.x - d.x, hit.y - d.y);
    if (dist < d.r + 12 && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0 && state.found.has(best)) {
    announce("Already found that one — keep hunting!");
    return;
  }
  if (best >= 0) {
    state.found.add(best);
    state.combo += 1;
    state.score += 200 + state.combo * 25;
    state.lastLabel = diffs[best].label;
    if (state.hintIndex === best) state.hintIndex = -1;
    playFound(state.combo);
    const left = diffs.length - state.found.size;
    announce(left === 0 ? "All found!" : `Found: ${diffs[best].label}! ${left} still hiding.`);
    if (left === 0) {
      state.lastBonus = Math.ceil(state.timeLeft) * 10;
      state.score += state.lastBonus;
      state.mode = "win";
      playWin();
    }
    return;
  }
  // A wrong click costs time and score, shakes the frame, marks a red X.
  state.combo = 0;
  state.score = Math.max(0, state.score - 50);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrong = { panel: hit.panel, x: hit.x, y: hit.y, until: now + 700 };
  state.shakeUntil = now + 320;
  playWrong();
  announce("Not a difference — minus 5 seconds!");
}

function handleAction(id, now) {
  if (id === "hint") useHint(now);
  else if (id === "pause") togglePause();
  else if (id === "restart") startLevel(state.levelIndex, state.mode !== "win");
  else if (id === "level1") startLevel(0, false);
  else if (id === "level2") startLevel(1, false);
  else if (id === "level3") startLevel(2, false);
}

function togglePause() {
  if (state.mode === "play") {
    state.mode = "paused";
    announce("Paused.");
  } else if (state.mode === "paused") {
    state.mode = "play";
    announce(state.level.intro);
  }
}

onPointer(canvas, (x, y) => {
  const now = performance.now();
  if (state.frozen) return;
  if (state.mode === "title") { startLevel(0, false); return; }
  if (state.mode === "win") { nextLevel(); return; }
  if (state.mode === "gameover") { startLevel(state.levelIndex, true); return; }
  if (state.mode === "paused") { togglePause(); return; }
  const button = buttonAt(x, y);
  if (button) { handleAction(button.id, now); return; }
  const hit = panelAt(x, y, PANEL_W, PANEL_H);
  if (hit) clickPanel(hit, now);
});

onKey((key, event) => {
  const now = performance.now();
  if (state.frozen) return;
  if (key === "enter" || key === " ") {
    event.preventDefault();
    if (state.mode === "title") startLevel(0, false);
    else if (state.mode === "win") nextLevel();
    else if (state.mode === "gameover") startLevel(state.levelIndex, true);
    else if (state.mode === "paused") togglePause();
  } else if (key === "h") useHint(now);
  else if (key === "p") togglePause();
  else if (key === "r") startLevel(state.mode === "win" && state.levelIndex >= 2 ? 0 : state.levelIndex, state.mode !== "win");
  else if (key === "1") startLevel(0, false);
  else if (key === "2") startLevel(1, false);
  else if (key === "3") startLevel(2, false);
});

// Deterministic screenshot states: fixed found sets, score, timer and a
// frozen clock, so every capture shows the same readable mid-game frame.
function applyShotMode() {
  if (!shot) return;
  state.frozen = true;
  const presets = {
    start: { level: 0, found: [], score: 0, time: 90, hints: 3, mode: "title" },
    play: { level: 0, found: [0, 2], score: 1250, time: 68, hints: 2, mode: "play" },
    level2: { level: 1, found: [1, 2, 4], score: 2480, time: 74, hints: 2, mode: "play" },
    level3: { level: 2, found: [0, 2, 4, 6], score: 3910, time: 82, hints: 1, mode: "play" },
    end: { level: 0, found: [0, 1, 2, 3, 4], score: 2130, time: 41, hints: 1, mode: "win" },
  };
  const preset = presets[shot] || presets.play;
  startLevel(preset.level, false);
  state.found = new Set(preset.found);
  state.score = preset.score;
  state.timeLeft = preset.time;
  state.hintsLeft = preset.hints;
  state.mode = preset.mode;
  state.lastBonus = 410;
  state.lastLabel = "a paper lantern is missing";
  announce(state.level.intro);
}

function drawPanel(panelIndex, now) {
  const origin = PANELS[panelIndex];
  ctx.save();
  ctx.translate(origin.x, origin.y);
  // frame + soft shadow
  ctx.beginPath();
  ctx.roundRect(-4, -4, PANEL_W + 8, PANEL_H + 8, 18);
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 14);
  ctx.clip();
  drawScene(ctx, state.levelIndex, panelIndex);
  // found markers appear in BOTH pictures, whichever side was clicked
  const pulse = state.frozen ? 1.2 : now / 280;
  for (const i of state.found) {
    const d = state.level.differences[i];
    drawFoundMarker(ctx, d.x, d.y, d.r, pulse + i);
  }
  if (state.hintIndex >= 0 && now < state.hintUntil) {
    const d = state.level.differences[state.hintIndex];
    drawHintPulse(ctx, d.x, d.y, d.r, state.frozen ? 0.4 : now / 1000);
  }
  if (state.wrong && state.wrong.panel === panelIndex && now < state.wrong.until) {
    drawWrongMark(ctx, state.wrong.x, state.wrong.y, Math.max(0, (state.wrong.until - now) / 700));
  }
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(origin.x, origin.y, PANEL_W, PANEL_H, 14);
  ctx.strokeStyle = panelIndex === 0 ? "#ffd93d" : "#5ec8e6";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillStyle = panelIndex === 0 ? "#ffd93d" : "#5ec8e6";
  ctx.textAlign = panelIndex === 0 ? "left" : "right";
  ctx.textBaseline = "middle";
  ctx.fillText(panelIndex === 0 ? "◀ ORIGINAL" : "TWIN ▶",
    panelIndex === 0 ? origin.x + 10 : origin.x + PANEL_W - 10, origin.y - 14);
}

let scale = fitCanvas(canvas);
window.addEventListener("resize", () => { scale = fitCanvas(canvas); });
applyShotMode();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.mode === "play" && !state.frozen) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (state.timeLeft < 10.5 && whole !== state.tickSecond && whole > 0) {
      state.tickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = "gameover";
      playLose();
      announce("Time's up!");
    }
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (now < state.shakeUntil && !state.frozen) {
    ctx.translate(Math.sin(now / 18) * 5, Math.cos(now / 23) * 3);
  }
  drawBackground(ctx);
  drawTopBar(ctx, state);
  drawPanel(0, now);
  drawPanel(1, now);
  drawButtons(ctx, state);
  if (state.mode === "title") drawTitleOverlay(ctx);
  else if (state.mode === "win") drawWinOverlay(ctx, state);
  else if (state.mode === "gameover") drawGameOverOverlay(ctx, state);
  else if (state.mode === "paused") drawPauseOverlay(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

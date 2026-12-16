// input.js — pointer and keyboard plumbing. It converts browser events to
// the game's 1280x800 logical space and reports plain intents; main.js
// decides what a click or a key means in the current state.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The two picture panels, in logical coordinates.
export const PANELS = [
  { x: 34, y: 148 },
  { x: 666, y: 148 },
];

// Clickable HUD buttons, shared by hud.js (drawing) and main.js (hits).
export const BUTTONS = [
  { id: "hint", label: "💡 Hint (H)", x: 34, y: 722, w: 150, h: 52 },
  { id: "pause", label: "⏸ Pause (P)", x: 198, y: 722, w: 160, h: 52 },
  { id: "restart", label: "↺ Restart (R)", x: 372, y: 722, w: 170, h: 52 },
  { id: "level1", label: "1 · Market", x: 738, y: 722, w: 150, h: 52 },
  { id: "level2", label: "2 · Harbor", x: 902, y: 722, w: 150, h: 52 },
  { id: "level3", label: "3 · Garden", x: 1066, y: 722, w: 180, h: 52 },
];

export function fitCanvas(canvas) {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * (window.devicePixelRatio || 1));
  canvas.height = Math.round(VIEW_H * scale * (window.devicePixelRatio || 1));
  return canvas.width / VIEW_W;
}

export function toLogical(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * VIEW_W,
    y: ((event.clientY - box.top) / box.height) * VIEW_H,
  };
}

export function buttonAt(x, y) {
  return BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

// Which panel (0/1) and panel-local point a logical click lands on, or null.
export function panelAt(x, y, panelW, panelH) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + panelW && y >= p.y && y <= p.y + panelH) {
      return { panel: i, x: x - p.x, y: y - p.y };
    }
  }
  return null;
}

export function onPointer(canvas, handler) {
  canvas.addEventListener("pointerdown", (event) => {
    const point = toLogical(canvas, event);
    handler(point.x, point.y);
  });
}

export function onKey(handler) {
  window.addEventListener("keydown", (event) => {
    handler(event.key.toLowerCase(), event);
  });
}

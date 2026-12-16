// scenes.js — the three hand-built scenes and every hidden difference.
// Coordinates are panel-local: each picture is 580 x 550. `variant` 0 is the
// left picture, 1 is the right picture; render.js draws the same scene twice
// and flips exactly the details listed here, so a difference is always where
// its marker says it is. Difficulty rises: 5, then 7, then 9 differences,
// each one smaller or better camouflaged than the last level's.

export const PANEL_W = 580;
export const PANEL_H = 550;

export const LEVELS = [
  {
    id: "lantern-market",
    name: "Level 1 · Lantern Night Market",
    short: "Night Market",
    time: 90,
    hints: 3,
    intro: "Two market nights, almost the same. Find 5 differences.",
    differences: [
      { x: 492, y: 74, r: 40, label: "the moon lost a bite" },
      { x: 240, y: 156, r: 36, label: "one lantern changed colour" },
      { x: 108, y: 392, r: 42, label: "the tea-stall sign lost its star" },
      { x: 454, y: 262, r: 38, label: "the rooftop cat slipped away" },
      { x: 468, y: 486, r: 34, label: "a paper lantern is missing" },
    ],
  },
  {
    id: "harbor-morning",
    name: "Level 2 · Harbor at Dawn",
    short: "Harbor Dawn",
    time: 110,
    hints: 3,
    intro: "Boats, gulls and one lighthouse. Find 7 differences.",
    differences: [
      { x: 92, y: 86, r: 38, label: "the sun grew longer rays" },
      { x: 478, y: 210, r: 36, label: "the lighthouse stripe turned teal" },
      { x: 214, y: 318, r: 42, label: "the big sail changed colour" },
      { x: 354, y: 302, r: 30, label: "the harbour flag flipped" },
      { x: 300, y: 104, r: 32, label: "an extra gull joined the sky" },
      { x: 131, y: 431, r: 34, label: "one crate vanished from the pier" },
      { x: 452, y: 452, r: 34, label: "the buoy changed its stripes" },
    ],
  },
  {
    id: "autumn-garden",
    name: "Level 3 · Autumn Garden",
    short: "Autumn Garden",
    time: 130,
    hints: 2,
    intro: "Leaves hide everything. Find all 9 differences.",
    differences: [
      { x: 128, y: 212, r: 50, label: "one tree turned gold" },
      { x: 452, y: 118, r: 34, label: "the kite changed colour" },
      { x: 86, y: 438, r: 32, label: "a toadstool is missing" },
      { x: 286, y: 386, r: 38, label: "the bench lost a slat" },
      { x: 430, y: 452, r: 38, label: "the pond duck swam off" },
      { x: 196, y: 492, r: 34, label: "the flower bed lost a bloom" },
      { x: 352, y: 286, r: 34, label: "the squirrel left its branch" },
      { x: 452, y: 330, r: 30, label: "a fence post changed height" },
      { x: 208, y: 448, r: 34, label: "the pumpkin shrank" },
    ],
  },
];

// Fixed star / leaf scatter (seeded by hand, never Math.random) so both
// panels — and every screenshot — are identical apart from the differences.
export const STARS = [
  [40, 52], [96, 30], [150, 66], [224, 38], [282, 74], [338, 34], [402, 60],
  [448, 28], [64, 112], [318, 116], [536, 140], [24, 176], [556, 52],
  [262, 140], [420, 150], [120, 170], [500, 196], [206, 96],
];

export const FALLEN_LEAVES = [
  [52, 508, 0], [150, 524, 1], [330, 516, 2], [470, 524, 0], [540, 500, 1],
  [96, 478, 2], [392, 492, 1], [250, 532, 0], [512, 470, 2], [36, 388, 1],
];

export function totalDifferences() {
  return LEVELS.reduce((sum, level) => sum + level.differences.length, 0);
}

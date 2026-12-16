# twin-lanterns

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/vervalkantahsurakartasonis-hub/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/vervalkantahsurakartasonis-hub/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

🏮 **Twin Lanterns — Spot the Difference**

Two pictures look the same… but they are not. **Twin Lanterns** is an
original spot-the-difference game for the desktop browser: click every
hidden difference in either picture and it is ringed in gold in **both**,
while the big counter tracks how many are still hiding.

## Scenes

| Level | Scene | Differences | Clock | Hints |
|---|---|---:|---:|---:|
| 1 | Lantern Night Market | 5 | 1:30 | 3 |
| 2 | Harbor at Dawn | 7 | 1:50 | 3 |
| 3 | Autumn Garden | 9 | 2:10 | 2 |

Differences are fair but sneaky: a lantern changes colour, a rooftop cat
slips away, a gull joins the sky, a toadstool vanishes, a pumpkin shrinks.
Every scene is drawn procedurally on canvas — no image assets, no network,
no build step.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

…or simply open `game/index.html` in a desktop browser. Node 22.18+ is
only needed for the local server and the make.fun hand-in program:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes
`out/dossier.json` with the vendored kit library.

## Controls

- **Mouse / touch** — click a difference in either picture to mark both.
- **H** — hint: blue rings pulse around one unfound difference (−100 pts).
- **P** — pause / resume. **R** — restart the level.
- **1 / 2 / 3** — jump to the Market, Harbor or Garden.
- **Enter** — start, or advance after clearing a level.

Wrong clicks cost 5 seconds and 50 points and shake the frame; finds earn
200+ points with a combo bonus, and leftover time converts to score.
The timer bar shrinks and turns red under 30 seconds.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`.
- `game/src/scenes.js` — the three scenes and every hidden difference.
- `game/src/render.js` — procedural canvas art for both pictures, markers.
- `game/src/hud.js` — counter, score, timer bar, buttons, overlays.
- `game/src/input.js` — pointer/keyboard plumbing and panel geometry.
- `game/src/audio.js` — synthesised WebAudio chimes, no audio files.
- `game/src/main.js` — game state, loop, deterministic `?shot=` modes.
- `main.ts` — make.fun hand-in; `vendor/makefun-game.ts` — kit library.
- `screenshots/` — real browser renders; `1-cover.jpg` is the cover.

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>

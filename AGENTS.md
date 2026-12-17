# Kingdoms and Beasts — guide for coding agents (Codex, Claude, etc.)

A WorldBox-style god simulator in a single HTML file (canvas, no frameworks, no server).

## Layout
- `new.html` — the base game. Do not edit it directly; patch it from later passes or via `build.py`.
- `final_a.js` … `final_n.js` — feature passes, appended in order as `<script>` tags. Later passes wrap earlier globals:
  `{const _x=fn; fn=function(){ const r=_x.apply(this,arguments); /* extra */ return r; };}`
- `final_y.js` — identity pass, appended last to `Kingdoms_and_Beasts.html`: one class, one figure and lifelong personality traits per person (sex never changes), the ruler's wartime draft of grown men, seeded portraits with family colours, and Throne Mode panels (person, court, war, battle). Replaces the old `final_x.js` (figures that changed with each task). API: `window.kbThrone`.
- `final_z.js` — time and sound pass, appended after `final_y.js`: calm speeds (1× = 30 ticks a second, so a life-year takes about 13 s; 2× is the old 1×; 3×, 5×, 10×), smooth movement between ticks, a CK-style month and season date, day and night in game time, pause when the player's house goes to war, generated medieval music (peace lute, war drums) and positional sound effects with one Sound & Time panel (replaces the old `kbSound` buttons), and stacked Throne Mode notices on the right (grouped, dismiss, clear all, +N more). API: `window.kbZ`. `final_y.js` also exports `kbThrone.icon` for the pixel icons. `Kingdoms_and_Beasts.html` is the source of truth; rebuild with `.zinsert.py`-style insertion of the pass as the last script.
- `build.py` — joins everything into `build.html` (also applies small string patches to `new.html`).
- `t_*.py` — Playwright tests (headless Chrome). `t_soak4.py` = 20k-tick stability run.

## Build and test
```
python3 build.py final_a.js final_b.js final_c.js final_d.js final_e.js final_f.js final_g.js final_h.js final_i.js final_j.js final_k.js final_l.js final_m.js final_n.js
python3 t_soak4.py        # expect "err": []
```
Then copy `build.html` to `index.html` / `Kingdoms_and_Beasts.html` to ship.
Syntax-check a pass before building: `node -e "new Function(require('fs').readFileSync('final_n.js','utf8'))"`.
Tests expect Chrome at `/usr/bin/google-chrome`; change `executable_path` in the test files if yours differs.

## What each pass does
- a–d: early fixes and features. e: ships never fire on allies. f: the Rumbling (respects ally/enemy rules).
- g: legends (heroes/villains, roster, abilities, last stand). `window.kbLegend`.
- h: legend pixel sprites (base64 PNGs in `SRC`, ~13–18px tall).
- i: titan shifters. j: Wallborn colossi, dragons. k: building art. l: meteors.
- m: Legend Evolution — potential, determination, awakenings with camera, rivals, redemption, titan-proof legends. `window.kbEvo`.
- n: Dynasty Mode — play one house, decision cards pause the game, succession, regency, marriages, claims, plots, chronicle. `window.kbDynasty`.

## Key base-game globals
`ents, tribes, tribeById, tickN, YEAR(=400 ticks), year, W=256, H=160, tick, render, kill(e,cause), attack(a,b,dmg),
addFx, addStatus, toast, onLog, openModal, updateInspector, worldState/loadState/newWorld, setSpeed, speedIdx, lastSpeed,
declareWar, makePeace, makeAlliance, crownRuler, renownOf, nationName, rulerTitleOf, raceIcon, openTree, EXTRA, TABS, dockAction`.
Tribe: `T.chief, T.heir, T.wars(Set), T.allies(Set), T.rel{}, T.food/wood/stone/metal, T.tech, T.era, T.members`.

## House rules (from the owner)
- No canon Attack on Titan or Marvel names/designs; original designs only. The owner's generated art is fine.
- Dragons, titans, the Rumbling and ships must respect ally/enemy rules.
- Keep changes small; each new feature = a new `final_x.js` pass or a minimal edit to the relevant pass.
- Every change ends with: syntax check, build, `t_soak4.py` with no errors.

- ae: impact animation and world-action feedback — compact pixel slashes, finisher cues, and matching sounds and impact pixels for chopping, mining, farming, and construction.

## Ideas queue (not built)
Living Chronicles (world history book), betrothals, play cadet realms, claim expiry, map size options (Small/Standard/Large), bigger trees + ancient tree stage.

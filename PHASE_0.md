# Phase 0 — Reliability Gate

**Purpose:** make a known build easy to launch, check, and reproduce before adding new simulation systems.

## Included in this phase

- All Playwright checks use shared setup from `test_support.py`.
- Tests prefer freshly generated `build.html`, then the checked-in `Kingdoms_and_Beasts.html`.
- `KB_GAME_HTML` selects another HTML build; `KB_CHROME` selects a local Chromium/Chrome executable. With neither set, Playwright uses its installed Chromium.
- `t_phase0.py` checks page startup, creation of a non-empty castle world, pause/speed controls, and a browser save/load round trip.
- Existing scenario tests use the same portable page and browser configuration.

## Reproduce the checks

From the repository root:

```sh
python3 build.py final_a.js final_b.js final_c.js final_d.js final_e.js final_f.js final_g.js final_h.js final_i.js final_j.js final_k.js final_l.js final_m.js final_n.js
python3 -m pip install playwright
python3 -m playwright install chromium
python3 t_phase0.py
python3 t_dyn.py
python3 t_dyn2.py
python3 t_evo.py
python3 t_leg2.py
python3 t_soak4.py
```

To check a different build or system browser:

```sh
KB_GAME_HTML=/absolute/path/to/game.html KB_CHROME=/path/to/chrome python3 t_phase0.py
```

A phase passes only when the build completes, the startup/save-load smoke test passes, and the existing scenario and long-run checks pass without JavaScript page errors. Record the browser version, tested commit, test command, and results with each release.

## Current verification status

The checks are now portable and documented. They still need to be run in an environment with Playwright and Chromium installed. A JavaScript syntax check by itself does not establish runtime playability.

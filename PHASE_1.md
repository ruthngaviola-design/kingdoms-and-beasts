# Phase 1 — Simulation stability and profiling

**Purpose:** measure a repeatable world before making performance changes, and fail loudly when the simulation records internal or uncaught errors.

## Included in this phase

- `t_phase1.py` creates a fixed-seed Castle Era world, pauses real-time advancement, runs a configurable number of simulation ticks, and samples simulation and render time separately.
- It reports per-batch entity count, human population, year, tick count, median/p95/max simulation time per tick, average render time, and runtime health.
- It fails for uncaught browser errors, caught simulation errors, duplicate entity IDs, non-finite live entity state, invalid tribe population/resources, malformed world arrays, or an incomplete tick run.
- `t_soak4.py` remains the 20,000-tick compatibility entry point and runs the same Phase 1 checks.

## Run

Build the current source first, then run:

```sh
python3 build.py final_a.js final_b.js final_c.js final_d.js final_e.js final_f.js final_g.js final_h.js final_i.js final_j.js final_k.js final_l.js final_m.js final_n.js
python3 t_phase1.py
python3 t_soak4.py
```

The run uses a deterministic world seed. To shorten a local iteration or make a longer stress run, set `KB_BENCH_TICKS` (minimum 1,000). To compare a specific release file, use the Phase 0 `KB_GAME_HTML` option.

## Performance baseline and tuning policy

The benchmark reports timings but does not enforce a universal millisecond threshold. Browser, operating system, and hardware change those numbers. Capture the first accepted baseline with the tested commit, browser version, machine, and output JSON. Compare later runs on the same setup and investigate material regressions before setting a threshold.

This phase adds measurement and runtime integrity gates. It intentionally makes no unmeasured gameplay or performance tuning. Tune only after a benchmark identifies a repeatable bottleneck, then rerun both the benchmark and existing scenario tests.

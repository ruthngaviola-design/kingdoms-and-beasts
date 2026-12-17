# Kingdoms and Beasts — Update Report

**Date:** 17 December 2026  
**Working branch:** `codex/settlement-housing-integration`  
**Base branch:** `claude/merge-codex-elves`  
**Base game commit:** `b3f976b4c9ff4d78be8ee3a3f2510c914be3138a`

## Update delivered

Integrated the existing `final_ag.js` settlement-aware housing pass into the checked-in playable HTML file, `Kingdoms_and_Beasts.html`.

The pass:
- Calculates local population, household demand, existing homes, and housing capacity around each completed town hall.
- Prioritizes house placement in settlements with the greatest unmet housing need.
- Uses the existing house-placement function and existing building/resource systems.
- Falls back to the capital's original placement behavior if satellite settlements have no buildable ground.
- Exposes a read-only `window.kbSettlementHousing.inspect(tribe)` helper for inspecting per-town housing demand.

## Scope and compatibility

- Added one script block; no existing script blocks were edited.
- Existing game systems, save format, race logic, combat, AI, and UI were not intentionally changed.
- The update is isolated on a new branch; `main` and `claude/merge-codex-elves` were not modified.
- No merge or release was performed.

## Verification performed

| Check | Result |
|---|---|
| Existing inline JavaScript blocks | 86 |
| Inline blocks after integration | 87 |
| JavaScript syntax compilation (`new Function`) | Passed: 87/87 |
| Duplicate housing-pass marker check | Passed before insertion |
| Browser startup / gameplay test | Not run |
| Save/load regression test | Not run |
| Multi-settlement housing behavior test | Not run |
| 20,000-tick soak test | Not run |

## Limitations / next verification

The syntax check confirms parseability only. It does not prove that the housing pass initializes correctly in a browser or that its assumptions match every runtime state. In particular, test multi-town placement with: (1) a satellite town that has available buildable ground, (2) a satellite town with no buildable ground, (3) a single-town kingdom, (4) low resources, and (5) a saved world loaded from before this update.

Run the repository's documented Playwright checks in an environment with Playwright and Chromium installed before merging this branch.

## Result

The settlement-aware housing pass is now present in the playable HTML on `codex/settlement-housing-integration`. This is a code integration update, **not a gameplay-verified release**.
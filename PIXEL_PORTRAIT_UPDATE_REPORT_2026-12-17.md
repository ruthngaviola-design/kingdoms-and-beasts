# Kingdoms & Beasts — Pixel Character Portrait Update

**Date:** 17 December 2026  
**Branch:** `codex/pixel-character-portraits`  
**Base:** `codex/settlement-housing-integration`  
**Status:** Implemented in the candidate branch; browser gameplay verification still required.

## What changed

The character profile previously enlarged the tiny in-world person sprite for its profile image. This update adds a separate, deterministic 16-bit pixel-art portrait renderer for the character profile.

- Uses upper-body composition with head, face, shoulders, torso, clothing and optional equipment details.
- Builds the portrait from crisp pixel clusters and a fixed logical canvas, then scales with nearest-neighbour rendering.
- Adds visual differences for humans, elves, dwarves, orcs, dragon-blooded characters and supported animal-like peoples.
- Uses character ID, race, age stage, hair, culture/realm colour, role, traits and equipment to select stable portrait details.
- Gives rulers and commanders distinct visual treatment.
- Keeps the existing small in-world sprites, map markers, movement animations and simulation systems unchanged.
- Caches portrait images and refreshes them through the existing character inspector flow.

## Technical approach

The renderer is appended as an isolated, guarded script in the playable HTML. It exposes `window.kbCharacterPortraits` for inspection and cache clearing. Portraits are generated on demand for the selected character, rather than for every person in the simulation.

## Checks completed

| Check | Result |
|---|---|
| New portrait script JavaScript parse | Passed |
| Existing playable HTML retained | Yes; portrait script appended without replacing existing systems |
| Separate map sprite renderer | Unchanged |
| Main branch | Untouched |
| Browser visual comparison | Not run in this environment |
| Save/load and full simulation soak test | Not run in this environment |

## Manual test checklist

1. Start a new world and select a human character.
2. Confirm the profile shows a detailed upper-body pixel portrait.
3. Select an elf, dwarf, orc and other supported people; check race-specific details.
4. Select a ruler and commander; confirm their visual accents.
5. Equip or remove head and body equipment and reopen the profile.
6. Let a character age and confirm the portrait updates at the next profile refresh.
7. Save and reload a world; confirm character identity remains stable.
8. Confirm map sprites, animations, character selection, and the rest of the game remain unaffected.

## Important limitation

The current implementation uses procedural pixel-art drawing rather than a hand-authored portrait library. It establishes a consistent visual foundation and can be expanded with custom race, culture, hairstyle, armour and accessory asset layers later. The portrait renderer has passed a JavaScript syntax check, but the rendered result still needs to be inspected in a live browser before release.

# Phase 2 — Multiple settlements within a kingdom

**Implemented vertical slice:** the god's "New settlement" command now creates another town hall inside the selected kingdom rather than creating a separate allied kingdom. The kingdom remains one political entity and keeps its shared resources and army. Each town tracks location, local population, governor, and loyalty; the nation panel lets the player view a town and trigger its revolt when it has low loyalty and enough adult residents. Revolted residents and nearby buildings transfer to a new realm.

City records and resident home IDs are primitive save-state data and use the existing generic world save/load encoding. Existing saves acquire records from their halls when inspected or advanced.

## Build and verify

```sh
python3 build.py
python3 t_phase2.py
python3 t_phase0.py
python3 t_phase1.py
```

The regression checks that a new town adds a hall and record without increasing the number of kingdoms, and that the record survives a save-state round trip. Runtime verification is pending until Playwright and Chromium are available.

## Scope and risk

- The first increment reuses kingdom territory, treasury, army, and foreign policy; it avoids a second settlement entity graph.
- Local population is assigned to the nearest town centre. Governors are chosen from that town's adult residents.
- Autonomous town founding is deferred until the manual founding, persistence, and regional revolt paths pass runtime tests.

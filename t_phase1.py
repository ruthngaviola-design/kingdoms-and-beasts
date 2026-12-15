"""Repeatable simulation stress and timing profile for Phase 1."""
import asyncio
import json
import os
import statistics

from playwright.async_api import async_playwright
from test_support import game_url, launch_browser


async def main():
    ticks = int(os.environ.get("KB_BENCH_TICKS", "20000"))
    if ticks < 1000:
        raise ValueError("KB_BENCH_TICKS must be at least 1000")

    async with async_playwright() as p:
        browser = await launch_browser(p)
        page = await browser.new_page(viewport={"width": 1366, "height": 768})
        page_errors = []
        page.on("pageerror", lambda error: page_errors.append((error.stack or str(error))[:500]))
        await page.goto(game_url(), wait_until="load")
        assert await page.title() == "Kingdoms and Beasts", "Unexpected page title"

        # A fixed seed makes world content comparable between runs.
        await page.evaluate("Math.random = () => 0.123456789")
        await page.locator("#go").click()
        await page.wait_for_function(
            """() => window.__kbStartupBridge &&
              document.getElementById('start').classList.contains('hide') &&
              typeof started !== 'undefined' && started && ents.length > 0""",
            timeout=30000,
        )
        await page.evaluate("setSpeed(0); SIMERR.n = 0; SIMERR.seen.clear()")

        batches = []
        for start in range(0, ticks, 1000):
            count = min(1000, ticks - start)
            sample = await page.evaluate(
                """count => {
                  const t0 = performance.now();
                  for (let i = 0; i < count; i++) tick();
                  const simMs = performance.now() - t0;
                  const r0 = performance.now();
                  render();
                  const renderMs = performance.now() - r0;
                  return {ticks: count, simMs, renderMs, entities: ents.length,
                    population: ents.reduce((n, e) => n + (!e.dead && e.kind === 'human' ? 1 : 0), 0),
                    year, tickN};
                }""",
                count,
            )
            batches.append(sample)

        health = await page.evaluate(
            """() => {
              const live = ents.filter(e => !e.dead);
              const ids = ents.map(e => e.id);
              const idSet = new Set(ids);
              const invalidEntities = live.filter(e =>
                !Number.isFinite(e.x) || !Number.isFinite(e.y) ||
                !Number.isFinite(e.hp) || !Number.isFinite(e.maxhp));
              const invalidTribes = tribes.filter(t =>
                !Number.isFinite(t.pop) || !Number.isFinite(t.food));
              const expectedTiles = W * H;
              const tileArrays = {height, moist, trees, bov, resT, resA};
              const badTileArrays = Object.entries(tileArrays)
                .filter(([, a]) => !a || a.length !== expectedTiles)
                .map(([name]) => name);
              return {ticks: tickN, entities: ents.length, liveEntities: live.length,
                tribes: tribes.length, year,
                duplicateIds: ids.length - idSet.size,
                invalidEntities: invalidEntities.length,
                invalidTribes: invalidTribes.length,
                badTileArrays,
                simErrors: SIMERR.n,
                simErrorKinds: [...SIMERR.seen.keys()].slice(0, 10)};
            }"""
        )
        durations = [sample["simMs"] / sample["ticks"] for sample in batches]
        report = {
            "seed": 123456789,
            "requestedTicks": ticks,
            "simulationMsPerTick": {
                "median": round(statistics.median(durations), 4),
                "p95": round(sorted(durations)[max(0, int(len(durations) * 0.95) - 1)], 4),
                "max": round(max(durations), 4),
            },
            "renderMsPerSample": round(
                statistics.mean(sample["renderMs"] for sample in batches), 3
            ),
            "batches": batches,
            "health": health,
            "pageErrors": page_errors,
        }
        print(json.dumps(report, indent=2))

        failures = []
        for key in ("duplicateIds", "invalidEntities", "invalidTribes", "simErrors"):
            if health[key]:
                failures.append(f"{key}={health[key]}")
        if health["badTileArrays"]:
            failures.append("badTileArrays=" + ",".join(health["badTileArrays"]))
        if health["ticks"] < ticks:
            failures.append(f"only completed {health['ticks']} ticks; expected at least {ticks}")
        if page_errors:
            failures.append(f"{len(page_errors)} uncaught browser error(s)")
        await browser.close()
        if failures:
            raise AssertionError("Phase 1 stability checks failed: " + "; ".join(failures))


if __name__ == "__main__":
    asyncio.run(main())

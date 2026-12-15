"""Phase 0 smoke test: startup, controls, and browser save/load round trip."""
import asyncio
import json

from playwright.async_api import async_playwright
from test_support import game_url, launch_browser


async def main():
    async with async_playwright() as p:
        browser = await launch_browser(p)
        page = await browser.new_page(viewport={"width": 1280, "height": 800})
        page_errors = []
        page.on("pageerror", lambda error: page_errors.append(str(error)))

        await page.goto(game_url(), wait_until="load")
        assert await page.title() == "Kingdoms and Beasts", "Unexpected page title"
        assert await page.locator("#go").count() == 1, "Start control is missing"
        await page.locator("#go").click()
        await page.wait_for_function(
            """() => window.__kbStartupBridge &&
              document.getElementById('start').classList.contains('hide') &&
              document.getElementById('c').width > 0 &&
              typeof started !== 'undefined' && started""",
            timeout=30000,
        )

        initial = await page.evaluate(
            "() => ({entities: ents.length, tribes: tribes.length, width: W, height: H})"
        )
        assert initial["entities"] > 0, f"World started without entities: {initial}"
        assert initial["tribes"] > 0, f"Castle era started without kingdoms: {initial}"

        # Exercise the actual pause and speed controls, then hold the world still for save/load.
        await page.locator("#playbtn").click()
        await page.wait_for_function("speedIdx === 0")
        await page.locator("#speedbtn").click()
        await page.wait_for_function("speedIdx > 0")
        await page.locator("#playbtn").click()
        await page.wait_for_function("speedIdx === 0")

        await page.evaluate("openSaves()")
        await page.locator('[data-sv="1"]').click()
        await page.wait_for_function("!!localStorage.getItem('genesis-save-1')")
        saved = await page.evaluate(
            "() => ({width: W, height: H, mode, year, tickN, entities: ents.length, "
            "tribes: tribes.length, ids: ents.map(e => e.id).join(',')})"
        )

        # Advance a few explicit simulation ticks so loading must restore earlier state.
        await page.evaluate("for (let i = 0; i < 10; i++) tick()")
        await page.evaluate("openSaves()")
        await page.locator('[data-ld="1"]').click()
        await page.wait_for_function(
            "() => document.getElementById('modal').classList.contains('hide')"
        )
        await page.evaluate("setSpeed(0)")
        loaded = await page.evaluate(
            "() => ({width: W, height: H, mode, year, tickN, entities: ents.length, "
            "tribes: tribes.length, ids: ents.map(e => e.id).join(',')})"
        )
        for key in ("width", "height", "mode", "year", "tickN", "entities", "tribes", "ids"):
            assert loaded[key] == saved[key], (
                f"Save/load mismatch for {key}: saved={saved[key]!r}, loaded={loaded[key]!r}"
            )

        assert not page_errors, "Browser runtime errors: " + json.dumps(page_errors[:10])
        print(json.dumps({"startup": initial, "saveLoad": "passed", "pageErrors": page_errors}))
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())

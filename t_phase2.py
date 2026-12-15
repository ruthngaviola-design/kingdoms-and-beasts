"""Settlement vertical-slice regression check."""
import asyncio
from playwright.async_api import async_playwright
from test_support import game_url, launch_browser


async def main():
    async with async_playwright() as p:
        browser = await launch_browser(p)
        page = await browser.new_page(viewport={"width": 1280, "height": 800})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        await page.goto(game_url(), wait_until="load")
        await page.evaluate("Math.random = () => 0.246813579")
        await page.locator("#go").click()
        await page.wait_for_function("() => started && tribes.length && ents.length", timeout=30000)
        result = await page.evaluate("""() => {
          const T = tribes.find(t => !t.dead && t.pop >= 4);
          if (!T) return {error: 'no eligible kingdom'};
          const beforeTribes = tribes.length;
          let site = null;
          for (let r = 14; r < 38 && !site; r += 2) {
            for (let a = 0; a < 24 && !site; a++) {
              const ang = a * Math.PI / 12;
              const x = Math.round(T.hx + Math.cos(ang) * r);
              const y = Math.round(T.hy + Math.sin(ang) * r);
              const i = y * W + x;
              if (x > 2 && y > 2 && x < W - 2 && y < H - 2 &&
                  i >= 0 && i < W * H && okBuild(i)) site = {x, y};
            }
          }
          if (!site) return {error: 'no valid settlement site'};
          const S = foundSettlement(T, site.x, site.y);
          if (!S) return {error: 'settlement creation rejected'};
          const halls = buildings.filter(b => !b.dead && b.type === 'hall' && b.tribe === T);
          const saved = JSON.parse(JSON.stringify(worldState()));
          const target = T.id, settlementId = S.id;
          loadState(saved);
          const restored = tribes.find(t => t.id === target);
          return {
            sameKingdom: tribes.length === beforeTribes && T.settlements.length >= 2,
            hallCount: halls.length,
            saveLoadPreserved: !!restored && restored.settlements.some(x => x.id === settlementId),
            restoredCities: restored && restored.settlements.length
          };
        }""")
        print(result)
        assert "error" not in result, result
        assert result["sameKingdom"], result
        assert result["hallCount"] >= 2, result
        assert result["saveLoadPreserved"], result
        assert not errors, errors[:10]
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())

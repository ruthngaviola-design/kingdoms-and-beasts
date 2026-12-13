import asyncio,json
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport={'width':1366,'height':768});errs=[]
    pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:300]))
    await pg.goto('file:///home/claude/kb/build.html');await pg.wait_for_timeout(1500);await pg.click('#go');await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""()=>{const t0=performance.now();for(let i=0;i<20000;i++){tick();if(i%100===0)render();}return {ms:Math.round(performance.now()-t0),ents:ents.length,err:[...(SIMERR.seen||new Map()).keys()].slice(0,8)}}""")
    print(json.dumps(r));await pg.wait_for_timeout(2000);print('errs',errs[:5]);await b.close()
asyncio.run(m())

import asyncio,json,sys
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    W,H=(1100,650) if len(sys.argv)<2 else (390,780)
    pg=await b.new_page(viewport={'width':W,'height':H});errs=[]
    pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:300]));pg.on('console',lambda m:errs.append(m.text[:200]) if '[KB]' in m.text else None)
    await pg.goto('file:///home/claude/kb/build.html');await pg.wait_for_timeout(1500);await pg.click('#go');await pg.wait_for_timeout(2500)
    o={}
    o['pick']=await pg.evaluate("""()=>{for(let i=0;i<1500;i++)tick();kbDynasty.openPicker();return {rows:document.querySelectorAll('.dyRow').length,enabled:document.querySelectorAll('[data-play]:not([disabled])').length,tool:(()=>{const tb=TABS.find(t=>t[3].includes('Dynasty'));curTab=tb[0];buildTools();return tb[0]+':'+!!document.querySelector('[data-ac=dynasty]');})()};}""")
    await pg.screenshot(path='dy_pick.png')
    o['play']=await pg.evaluate("""()=>{document.querySelector('[data-play]:not([disabled])').click();const D=kbDynasty.DY;return {house:D.house,ruler:D.ruler&&D.ruler.name,bar:document.getElementById('dyBar').classList.contains('on'),speed:speedIdx};}""")
    # event card
    o['event']=await pg.evaluate("""()=>{setSpeed(3);kbDynasty.DY.next=tickN;tick();const on=document.getElementById('dyCard').classList.contains('on');const t=document.getElementById('dyCardT').textContent;return {on,t,paused:speedIdx===0};}""")
    await pg.screenshot(path='dy_card.png')
    o['choose']=await pg.evaluate("""()=>{document.querySelector('#dyCard [data-opt]').click();return {open:document.getElementById('dyCard').classList.contains('on'),speed:speedIdx};}""")
    # war declared on us
    o['war']=await pg.evaluate("""()=>{const T=kbDynasty.DY.T;const A=tribes.find(o=>o!==T&&!o.dead&&!T.wars.has(o.id));if(!A)return 'no foe';declareWar(A,T);const t=document.getElementById('dyCardT').textContent;document.querySelector('#dyCard [data-opt]').click();return {t,atWar:T.wars.has(A.id)};}""")
    # all events build without error
    o['events']=await pg.evaluate("""()=>{const T=kbDynasty.DY.T;let n=0,bad=[];for(const ev of kbDynasty.EVENTS){try{if(ev.when(T)){const c=ev.mk(T);if(c.o.length)n++;for(const op of c.o)op[2]();}}catch(er){bad.push(String(er));}}return {n,bad};}""")
    # realm panel actions
    o['realm']=await pg.evaluate("""()=>{kbDynasty.openRuler();const b=document.querySelector('#dyRealm [data-act=gift]');const n=document.querySelectorAll('#dyRealm .dyRow').length;if(b)b.click();document.querySelector('#dyRealm [data-act=feast]')&&document.querySelector('#dyRealm [data-act=feast]').click();return {n,ok:!!document.querySelector('#dyRealm')};}""")
    await pg.screenshot(path='dy_realm.png')
    # succession
    o['succ']=await pg.evaluate("""()=>{modal.classList.add('hide');const D=kbDynasty.DY,T=D.T,old=T.chief;old.legLast=1;old.legend=null;kill(old,'old age');for(let i=0;i<200&&!D.card;i++)tick();const t=D.card&&D.card.t;const n=document.querySelectorAll('#dyCard [data-opt]').length;
       const labels=[...document.querySelectorAll('#dyCard [data-opt] b')].map(b=>b.textContent);return {t,n,labels,oldDead:old.dead};}""")
    await pg.screenshot(path='dy_succ.png')
    o['crown']=await pg.evaluate("""()=>{const bs=document.querySelectorAll('#dyCard [data-opt]');(bs[1]||bs[0]).click();const D=kbDynasty.DY;return {ruler:D.ruler&&D.ruler.name,chief:D.T.chief&&D.T.chief.name,house:D.house,speed:speedIdx};}""")
    o['save']=await pg.evaluate("""()=>{const s=worldState();const h=kbDynasty.DY.house;loadState(JSON.parse(JSON.stringify(s)));return {dy:s.dy,restored:kbDynasty.DY.house===h&&!!kbDynasty.DY.T};}""")
    o['soak']=await pg.evaluate("""()=>{let cards=0;setSpeed(3);for(let i=0;i<6000;i++){tick();if(kbDynasty.DY.card){cards++;const bs=document.querySelectorAll('#dyCard [data-opt]');bs[Math.floor(Math.random()*bs.length)].click();}}return {cards,T:!!kbDynasty.DY.T,house:kbDynasty.DY.house,prestige:kbDynasty.DY.prestige};}""")
    await pg.screenshot(path='dy_bar.png')
    print(json.dumps(o));print('errs',errs[:5]);await b.close()
asyncio.run(m())

import asyncio,json
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport={'width':1100,'height':650});errs=[]
    pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:300]));pg.on('console',lambda m:errs.append(m.text[:200]) if '[KB]' in m.text else None)
    await pg.goto('file:///home/claude/kb/build.html');await pg.wait_for_timeout(1500);await pg.click('#go');await pg.wait_for_timeout(2000)
    o=await pg.evaluate("""()=>{const r={};for(let i=0;i<2400;i++)tick();const K=kbDynasty,D=K.DY;const T=tribes.filter(T=>!T.dead&&T.chief).sort((a,b)=>b.pop-a.pop)[0];K.play(T);r.idOk=ents.every(e=>e.id!=null);
      const click=()=>{const b=document.querySelector('#dyCard [data-opt]');if(b)b.click();};
      // marriage
      const o0=tribes.find(x=>x!==T&&!x.dead&&!T.wars.has(x.id));let h=T.chief.spouse?null:T.chief;if(!h){h=T.chief;if(h.spouse){h.spouse.spouse=null;h.spouse=null;}}const cand=o0.members.find(m=>!m.dead&&m.kind==='human'&&m.adult&&m.sex!==h.sex);if(cand&&cand.spouse){cand.spouse.spouse=null;cand.spouse=null;}T.heir=null;
      const o=tribes.find(x=>x!==T&&!x.dead&&!T.wars.has(x.id));K.openRuler();const wb=document.querySelector('#dyRealm [data-act=wed]');r.wedBtn=!!wb;if(wb){wb.click();r.spouse=h.spouse&&h.spouse.name;r.claim=D.claims.size;r.sameTribe=h.spouse&&h.spouse.tribe===T;}
      // claim
      D.prestige=200;K.openRuler();const cb=document.querySelector('#dyRealm [data-act=claim]');r.claimBtn=!!cb;if(cb){cb.click();r.after=D.claims.size;r.pres=D.prestige;}click();
      r.chron=document.querySelectorAll('#dyRealm .chron div').length;
      // plot event
      const pe=K.EVENTS.find(e=>e.mk.toString().includes('Treason'));r.plot=!!pe.when(T);if(r.plot){const c=pe.mk(T);r.plotT=c.t;c.o[0][2]();}
      // regency
      const kid=T.members.find(m=>!m.dead&&m.kind==='human'&&!m.adult);if(kid){crownRuler(T,kid);D.ruler=T.chief;tickN+=20-(tickN%20);K.step();r.regent=D.regent&&D.regent.name;r.barReg=document.getElementById('dyBar').textContent.includes('regent');}
      // legend in realm
      const m=T.members.find(x=>!x.dead&&x.kind==='human'&&x.adult&&!x.legend&&x!==T.chief);const id=kbLegend.LEG.find(L=>!kbLegend.holder(L.id)).id;kbLegend.evolve(m,id,'test');if(D.card)click();tickN+=20-(tickN%20);K.step();r.legCard=D.card&&D.card.t;click();
      // save/load
      const s=JSON.parse(JSON.stringify(worldState()));loadState(s);r.load={claims:D.claims.size,log:D.log.length,regent:D.regent&&D.regent.name};
      // soak
      let cards=0;setSpeed(3);for(let i=0;i<12000;i++){tick();if(D.card){cards++;click();}}r.cards=cards;r.years=12000/YEAR;return r;}""")
    await pg.evaluate("()=>{kbDynasty.DY.T||kbDynasty.play(tribes.find(t=>!t.dead&&t.chief));kbDynasty.openRuler();}");await pg.wait_for_timeout(200);await pg.screenshot(path='dy2.png')
    print(json.dumps(o));print('errs',errs[:5]);await b.close()
asyncio.run(m())

import asyncio,json
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport={'width':1100,'height':650});errs=[]
    pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:300]));pg.on('console',lambda m:errs.append(m.text[:200]) if '[KB]' in m.text else None)
    await pg.goto('file:///home/claude/kb/build.html');await pg.wait_for_timeout(1500);await pg.click('#go');await pg.wait_for_timeout(2500)
    out={}
    # 1. natural pacing over ~15 years
    out['nat']=await pg.evaluate("""()=>{const log=[];const _e=kbLegend.evolve;let n=0;
      for(let i=0;i<14000;i++){tick();if(kbEvo.AW&&kbEvo.AW.t===1)log.push([Math.round(tickN/YEAR),kbEvo.AW.kind,kbEvo.AW.id]);}
      const ps=ents.filter(e=>!e.dead&&e.kind==='human'&&e.adult&&!e.legend).map(e=>e.pot||0).sort((a,b)=>b-a);
      return {awakenings:log,legends:ents.filter(e=>!e.dead&&e.legend).map(e=>e.legend),top5:ps.slice(0,5).map(x=>Math.round(x)),people:ps.length};}""")
    # 2. forced awakening with camera
    out['force']=await pg.evaluate("""()=>{speedIdx=4;const e=ents.find(x=>!x.dead&&x.kind==='human'&&x.adult&&!x.legend&&x.tribe&&!x.tf);e.legSide='hero';e.pot=100;
      const ok=kbEvo.startAwakening(e,'awaken');return {ok,speedAfterStart:speedIdx,follow,sel:selected===e,id:kbEvo.AW&&kbEvo.AW.id,name:e.name};}""")
    await pg.wait_for_timeout(1200);await pg.screenshot(path='evo_signs.png')
    out['mid']=await pg.evaluate("()=>({t:kbEvo.AW&&kbEvo.AW.t})")
    await pg.evaluate("()=>{while(kbEvo.AW&&kbEvo.AW.t<152)tick();}");await pg.wait_for_timeout(250);await pg.screenshot(path='evo_reveal.png')
    out['after']=await pg.evaluate("""()=>{const e=selected;while(kbEvo.AW)tick();return {legend:e.legend,hp:Math.round(e.maxhp),speed:speedIdx,banner:(document.getElementById('kbAwBanner')||{}).textContent};}""")
    # 3-5. titan eat / old age / last stand
    out['tough']=await pg.evaluate("""()=>{const e=selected;const r={};
      kill(e,'eaten by a titan');r.eaten_alive=!e.dead;
      kill(e,'old age');r.oldage_alive=!e.dead;
      const foe=ents.find(x=>!x.dead&&x.kind==='human'&&x.adult&&!x.legend&&x!==e);const hp0=e.hp;attack(foe,e,10);r.normal_hit=Math.round(hp0-e.hp);
      e.legLast=0;attack(foe,e,999999);r.last_stand_hp=e.hp;r.alive=!e.dead;r.inv=e.legInv>tickN;return r;}""")
    # 6. redemption
    out['redeem']=await pg.evaluate("""()=>{const v=ents.find(x=>!x.dead&&x.kind==='human'&&x.adult&&!x.legend&&x.tribe&&!x.tf);
      const vid=kbLegend.LEG.find(L=>L.side==='villain'&&!kbLegend.holder(L.id)).id;kbLegend.evolve(v,vid,'test');
      const ok=kbEvo.startAwakening(v,'redeem');while(kbEvo.AW)tick();return {was:vid,now:v.legend,side:kbLegend.LEGM[v.legend].side,ok};}""")
    # 7. child head start
    out['child']=await pg.evaluate("""()=>{const mom=ents.find(x=>!x.dead&&x.legend);const kid=ents.find(x=>!x.dead&&x.kind==='human'&&x.adult&&!x.legend&&x.tribe&&!x.tf&&x.pot==null)||ents.find(x=>!x.dead&&x.kind==='human'&&!x.legend&&x.tribe);
      kid.pot=null;kid.det=null;kid.mother=mom;tickN+=20-(tickN%20);kbEvo.step();return {pot:Math.round(kid.pot),lean:kid.legLean,momLeg:mom.legend};}""")
    # 8. bless / suppress buttons
    out['bless']=await pg.evaluate("""()=>{const e=ents.find(x=>!x.dead&&x.kind==='human'&&x.adult&&!x.legend&&x.tribe&&!x.tf);selected=e;updateInspector(true);
      const b=document.querySelector('.kbEvoBtns [data-a=bless]');if(!b)return 'no buttons';const p0=e.pot||0;b.click();const p1=e.pot;
      document.querySelector('.kbEvoBtns [data-a=sup]').click();return {p0:Math.round(p0),p1:Math.round(p1),side:e.legSide,sup:e.tribe.legSup,box:!!document.querySelector('.kbLegBox')};}""")
    # 9. save/load
    out['save']=await pg.evaluate("""()=>{const s=worldState();const last=kbEvo.EVO.last;loadState(JSON.parse(JSON.stringify(s)));return {saved:s.evo,restored:kbEvo.EVO.last===last,cam:s.leg&&s.leg.cam};}""")
    print(json.dumps(out,indent=0));print('errs',errs[:5]);await b.close()
asyncio.run(m())

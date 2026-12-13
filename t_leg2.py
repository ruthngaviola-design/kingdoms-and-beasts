import asyncio,json
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport={'width':1100,'height':760});errs=[]
    pg.on('pageerror',lambda e:errs.append((e.stack or str(e))[:300]));pg.on('console',lambda m:errs.append(m.text[:200]) if 'KB' in m.text else None)
    await pg.goto('file:///home/claude/kb/build.html');await pg.wait_for_timeout(1500);await pg.click('#go');await pg.wait_for_timeout(2500)
    # sprite sheet
    await pg.evaluate("""()=>{const L=kbLegend.LEG,c=document.createElement('canvas');c.width=13*108;c.height=2*128;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#4a6a3a';g.fillRect(0,0,c.width,c.height);
      L.forEach((l,i)=>{g.drawImage(kbLegend.legSprite(l.id,'idle0'),i*108,0,108,128);g.drawImage(kbLegend.legSprite(l.id,({throw:'throw0',punch:'punch0',guard:'guard0',point:'point0',slam:'slam0',slash:'slash0'})[l.atk]),i*108,128,108,128);});window._sheet=c.toDataURL();}""")
    import base64
    d=await pg.evaluate("()=>_sheet");open('leg_sheet.png','wb').write(base64.b64decode(d.split(',')[1]))
    r=await pg.evaluate("""()=>{for(let i=0;i<3000;i++)tick();const L=tribes.filter(t=>!t.dead);const A=L[0],B=L.find(t=>t!==A);
      const pa=ents.filter(e=>e.tribe===A&&kbLegend.eligible(e)),pb=ents.filter(e=>e.tribe===B&&kbLegend.eligible(e));
      const out={};
      out.make1=kbLegend.evolve(pa[0],'riversong');out.dupe=kbLegend.evolve(pa[1],'riversong');
      kbLegend.evolve(pa[1],'stoneward');kbLegend.evolve(pa[2],'cinderjack');kbLegend.evolve(pb[0],'hollow');kbLegend.evolve(pb[1],'mountain');kbLegend.evolve(pb[2],'windcaller');
      declareWar(A,B);const H=[pa[0],pa[1],pa[2],pb[0],pb[1],pb[2]];
      // put the two groups facing each other
      const cx=A.hx,cy=A.hy;H.forEach((e,k)=>{e.x=cx+(k<3?-2:2)+rnd(-.3,.3);e.y=cy+(k%3)-1;e.task=null;});window._H=H;
      const hp0=H.map(e=>Math.round(e.hp));let shots=0;for(let i=0;i<400;i++){tick();if(kbLegend.PROJ.length)shots++;}
      out.hp0=hp0;out.hp1=H.map(e=>e.dead?'dead':Math.round(e.hp));out.legCd=H.map(e=>e.legCd>0);out.projTicks=shots;
      out.held=kbLegend.LEG.map(l=>kbLegend.holder(l.id)?l.id:null).filter(Boolean);
      return out;}""")
    print(json.dumps(r))
    await pg.evaluate("()=>{const e=_H.find(x=>!x.dead);ztarget=null;zoomTo(14,VW/2,VH/2,e.x,e.y,true);follow=false;speedIdx=0;}");await pg.wait_for_timeout(500);await pg.screenshot(path='leg_fight.png')
    # removal / re-create / uniqueness after death / save-load
    r=await pg.evaluate("""async()=>{const out={};const s=kbLegend.holder('riversong');kbLegend.unmake(s);out.afterRemove=!!kbLegend.holder('riversong');
      out.recreate=kbLegend.evolve(ents.find(kbLegend.eligible),'riversong');
      const h=kbLegend.holder('windcaller');if(h)kill(h,'test');out.freeAfterDeath=!kbLegend.holder('windcaller');
      kbLegend.SET.on.ashen=false;
      const st=JSON.parse(JSON.stringify(worldState()));
      // forge a duplicate in the save to check it is dropped on load
      const aE=st.ents.filter(Boolean);
      loadState(st);out.afterLoad=kbLegend.LEG.map(l=>ents.filter(e=>!e.dead&&e.legend===l.id).length).join('');out.ashenOff=kbLegend.SET.on.ashen===false;
      const two=ents.filter(e=>!e.dead&&e.kind==='human'&&!e.legend).slice(0,2);two[0].legend='sunblade';two[1].legend='sunblade';const st2=JSON.parse(JSON.stringify(worldState()));loadState(st2);
      out.dupeDropped=ents.filter(e=>!e.dead&&e.legend==='sunblade').length;kbLegend.SET.on.ashen=true;return out;}""")
    print(json.dumps(r))
    # auto evolution path
    r=await pg.evaluate("""()=>{const e=ents.find(kbLegend.eligible);e.rareGene=1;e.legTrain=1800;e.kills=8;e.lvl=maxLvl(e);for(let i=0;i<40;i++)tick();return {evolved:e.legend||null};}""")
    print(json.dumps(r))
    # roster UI
    await pg.evaluate("()=>dockAction('legends')");await pg.wait_for_timeout(400);await pg.screenshot(path='leg_roster.png')
    print('tab',await pg.evaluate("()=>TABS.find(t=>t[0]==='life')[3].slice(0,2)"))
    print('errs',errs[:5]);await b.close()
asyncio.run(m())

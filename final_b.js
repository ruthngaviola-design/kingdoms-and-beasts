// ================= SPECIAL NPCs: ranks, roles, bandit camps, serving kingdoms =================
(function(){try{
const RANKS={plaguedoc:['Apprentice','Practitioner','Master'],whitemage:['Acolyte','Cleric','High Priest'],evilmage:['Cultist','Mage','Archmage'],necromancer:['Acolyte','Necromancer','Lich'],bandit:['Thug','Raider','Bandit Leader'],druid:['Herbalist','Druid','Archdruid']};
const ROLE={plaguedoc:'Disease research · cure & quarantine · epidemic control',whitemage:'Healing · protection · purify & restore',evilmage:'Corruption · hexes · mind control · destruction',necromancer:'Raise dead · undead army · life drain · dark rituals',bandit:'Raids & ambush · theft · bandit camps',druid:'Nature & wild beasts · growth · weather · balance'};
const XPN=[0,40,120];const KS=Object.keys(RANKS);
var BCAMPS=window.BCAMPS||[];window.BCAMPS=BCAMPS;
const isS=e=>e&&!e.dead&&RANKS[e.kind];
function rankOf(e){return e.nrank||0;}
function gain(e,n){if(!isS(e))return;e.nxp=(e.nxp||0)+n;const r=e.nxp>=XPN[2]?2:e.nxp>=XPN[1]?1:0;if(r>(e.nrank||0)){e.nrank=r;e.maxhp=Math.round(e.maxhp*1.3);e.hp=e.maxhp;
  onLog(`⭐ ${e.name||SP[e.kind].name} rose to ${RANKS[e.kind][r]}.`,e.x,e.y,r===2);}}
// new special NPCs: most start at the lowest rank, a few arrive experienced
{const _sp=spawn;spawn=function(kind,x,y,T,adult){const e=_sp.apply(this,arguments);if(e&&RANKS[kind]&&e.nrank==null){e.nrank=chance(0.12)?1:0;e.nxp=XPN[e.nrank];if(!e.name&&typeof personName==='function')e.name=personName();}return e;};}
for(const e of ents)if(isS(e)&&e.nrank==null){e.nrank=0;e.nxp=0;}
const near=(e,r,f)=>{let best=null,bd=r*r;for(const o of ents){if(o.dead||o===e)continue;const d=(o.x-e.x)**2+(o.y-e.y)**2;if(d<bd&&f(o)){bd=d;best=o;}}return best;};
const nearTribe=(x,y,r)=>{let b=null,bd=r*r;for(const T of tribes){if(T.dead)continue;const d=(T.hx-x)**2+(T.hy-y)**2;if(d<bd){bd=d;b=T;}}return b;};
function go(e,x,y,t){e.task={type:'go',x,y,t:t||200};}
function step(e){const k=e.kind,r=rankOf(e);
  // serving a kingdom: healers and druids may offer their skills to a nearby realm
  if((k==='plaguedoc'||k==='whitemage'||k==='druid')&&!e.serves&&chance(0.02)){const T=nearTribe(e.x,e.y,30);if(T){e.serves=T.id;onLog(`🤝 ${e.name||SP[k].name} the ${RANKS[k][r]} now serves ${T.name}.`,e.x,e.y,false);}}
  const ST=e.serves!=null?tribes.find(t=>t.id===e.serves&&!t.dead):null;if(e.serves!=null&&!ST)e.serves=null;
  if(k==='plaguedoc'){const p=near(e,10+r*4,o=>o.kind==='human'&&((o.sick||0)>0||(o.fxs&&(o.fxs.poison||o.fxs.cursed))));
    if(p){if(Math.hypot(p.x-e.x,p.y-e.y)<1.6){if(chance(0.55+r*0.2)){p.sick=0;if(p.fxs){p.fxs.poison=0;p.fxs.cursed=0;}gain(e,4);if(chance(0.3))think(p,'The bird-masked doctor cured me!');}
        if(r>=1)eachNear(p.x,p.y,1.8+r,o=>{if(o.kind==='human'&&(o.sick||0)>0&&chance(0.4+r*0.2))o.sick=0;});}else go(e,p.x,p.y,80);}
    else if(ST&&Math.hypot(ST.hx-e.x,ST.hy-e.y)>9)go(e,ST.hx+rnd(-3,3),ST.hy+rnd(-3,3));}
  if(k==='whitemage'){let n=0;eachNear(e.x,e.y,2.5+r,o=>{if(o===e||o.dead||!(o.kind==='human'||o.tribe))return;if(o.hp<o.maxhp){o.hp=Math.min(o.maxhp,o.hp+4+r*4);n++;}
      if(r>=1)o.wmShield=tickN+240;if(r>=2&&o.fxs){o.fxs.poison=0;o.fxs.cursed=0;o.fxs.burn=0;}});if(n)gain(e,1);
    if(r>=2&&chance(0.2))circ(e.x,e.y,2,i=>{if(bov[i]===CORRUPT){bov[i]=0;markTile(i);}});
    const foe=near(e,8,o=>SP[o.kind]&&SP[o.kind].hostile&&!TTK.has(o.kind));if(foe&&chance(0.3)){attack(e,foe,10+r*8);if(foe.dead)gain(e,6);}
    else if(ST&&Math.hypot(ST.hx-e.x,ST.hy-e.y)>9)go(e,ST.hx+rnd(-3,3),ST.hy+rnd(-3,3));}
  if(k==='evilmage'){if(chance(0.15+r*0.1))paintBiome(e.x,e.y,0,CORRUPT),gain(e,1);
    const v=near(e,6+r*2,o=>o.kind==='human'&&!o.tf);
    if(v){if(chance(0.25))addStatus(v,chance(0.5)?'slow':'poison',120);
      if(r>=1&&chance(0.08)&&v.tribe){const o=near(v,6,q=>q.kind==='human'&&q.tribe===v.tribe&&q!==v);if(o){v.task={type:'fight',target:o};v.dec=60;think(v,'…a voice in my head tells me to strike.');gain(e,5);}}}
    if(r>=2&&chance(0.06)){const b=buildings.find(b=>!b.dead&&Math.hypot(b.x+.5-e.x,b.y+.5-e.y)<7);if(b){damageBuilding(b,60,null);addFx({type:'bolt',x:b.x+.5,y:b.y+.5,life:8});gain(e,3);}}}
  if(k==='necromancer'){const v=near(e,3.5,o=>o.kind==='human'&&!o.tf);if(v){v.hp-=3+r*2;v.hitF=frame;e.hp=Math.min(e.maxhp,e.hp+3+r*2);if(v.hp<=0){kill(v,'drained of life by a necromancer');gain(e,8);}}
    const cap=r>=2?10:r>=1?7:4,sk=ents.filter(o=>!o.dead&&o.kind==='skeleton'&&Math.hypot(o.x-e.x,o.y-e.y)<9).length;
    if(sk<cap&&chance(0.06+r*0.04)){spawn('skeleton',e.x+rnd(-1.5,1.5),e.y+rnd(-1.5,1.5),null,true);gain(e,2);}}
  if(k==='druid'){circ(e.x,e.y,2+r,i=>{if(fires.has(i)&&chance(0.5)){fires.delete(i);markTile(i);}if(bov[i]===CORRUPT&&chance(0.2)){bov[i]=0;markTile(i);}});
    if(chance(0.25))circ(e.x,e.y,2+r,i=>{if(height[i]>=SEA&&bgrid[i]<0&&!trees[i]&&chance(0.08)){trees[i]=1;markTile(i);gain(e,0.5);}});
    if(r>=1&&chance(0.03)){const wild=ents.filter(o=>!o.dead&&!o.tribe&&SP[o.kind]&&!SP[o.kind].hostile&&!RANKS[o.kind]&&Math.hypot(o.x-e.x,o.y-e.y)<12).length;if(wild<6){const s=findTile(e.x,e.y,4,i=>height[i]>=SEA,20);if(s)spawn(pick(['deer','rabbit','sheep','bear']),s.x+.5,s.y+.5,null,true);}}
    if(r>=2&&chance(0.02)&&typeof storm!=='undefined'&&storm&&nearTribe(e.x,e.y,20)){try{storm=0;}catch(er){}onLog('🍃 An Archdruid calmed the storm.',e.x,e.y,false);}
    if(ST&&Math.hypot(ST.hx-e.x,ST.hy-e.y)>14)go(e,ST.hx+rnd(-6,6),ST.hy+rnd(-6,6));}
  if(k==='bandit'){let C=BCAMPS.find(c=>c.id===e.camp);
    if(!C){C=BCAMPS.find(c=>Math.hypot(c.x-e.x,c.y-e.y)<20&&c.n<6);
      if(!C&&BCAMPS.length<6&&chance(0.2)){const s=findTile(e.x,e.y,10,i=>height[i]>=SEA+0.01&&bgrid[i]<0&&tribes.every(T=>T.dead||Math.hypot(T.hx-i%W,T.hy-((i/W)|0))>14),60);
        if(s){C={id:Date.now()%1e9+ri(0,999),x:s.x+.5,y:s.y+.5,n:0,loot:0};BCAMPS.push(C);onLog('🏴 Bandits set up a hidden camp.',C.x,C.y,false);}}
      if(C){e.camp=C.id;C.n++;}}
    if(C){const lead=ents.find(o=>!o.dead&&o.kind==='bandit'&&o.camp===C.id&&o.nrank===2);
      if(!lead&&r>=1&&C.n>=3){e.nrank=2;e.nxp=Math.max(e.nxp||0,XPN[2]);onLog(`🏴 ${e.name||'A bandit'} became the Bandit Leader of the camp.`,e.x,e.y,false);}
      // raids: the leader takes the gang to the nearest village and robs its stores
      if(e.nrank===2&&!C.raid&&chance(0.03)){const T=nearTribe(C.x,C.y,40);if(T){C.raid={x:T.hx,y:T.hy,t:tickN,T:T.id};onLog(`🏴 Bandits are raiding ${T.name}!`,T.hx,T.hy,true);}}
      if(C.raid&&tickN-C.raid.t>900)C.raid=null;
      if(C.raid){const T=tribes.find(t=>t.id===C.raid.T&&!t.dead);if(!T){C.raid=null;}else{const d=Math.hypot(T.hx-e.x,T.hy-e.y);
          if(d>3)go(e,T.hx+rnd(-2,2),T.hy+rnd(-2,2),120);else{let took=0;for(const res of ['food','wood','gold','metal','stone']){const v=T[res]||0;const s=Math.min(v,(2+r*2));if(s>0){T[res]-=s;took+=s;}}
            C.loot+=took;if(took)gain(e,took*0.4);if(chance(0.1)){const v=near(e,2,o=>o.kind==='human'&&o.tribe===T);if(v)attack(e,v,10);}if(chance(0.04))C.raid=null;}}}
      else if(Math.hypot(C.x-e.x,C.y-e.y)>5&&chance(0.4))go(e,C.x+rnd(-2,2),C.y+rnd(-2,2));}}
}
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);try{if(tickN%30===0){for(const e of ents)if(isS(e)&&(tickN+e.id)%60<30)step(e);gain;
   for(const c of BCAMPS)c.n=ents.filter(o=>!o.dead&&o.kind==='bandit'&&o.camp===c.id).length;for(let i=BCAMPS.length-1;i>=0;i--)if(BCAMPS[i].n===0&&chance(0.05))BCAMPS.splice(i,1);
   if(tickN%300===0)for(const e of ents)if(isS(e))gain(e,1);}}catch(er){}return r;};}
// white mage protection and rank combat bonus
{const _at=attack;attack=function(a,b,dmg){try{if(b&&b.wmShield&&b.wmShield>tickN)dmg*=0.6;if(a&&isS(a))dmg*=1+rankOf(a)*0.35;}catch(er){}return _at(a,b,dmg);};}
// ---- looks: each rank gets its own pixel details ----
const RCOL={plaguedoc:'#7adf6a',whitemage:'#ffd23f',evilmage:'#ff6a2a',necromancer:'#b06aff',bandit:'#d8342a',druid:'#7aff5a'};
{const _da=drawAnimalPx;drawAnimalPx=function(e){const r=_da(e);try{if(!isS(e)||zoom<3)return r;const k=e.kind,rk=rankOf(e),[x,y]=toS(e.x,e.y+0.3),s=zoom/8,c=RCOL[k];const px=(dx,dy,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(Math.round(x+dx*s),Math.round(y+dy*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)));};
  if(rk>=1){px(-2,-3.2,4,0.6,c);}
  if(rk>=2){const pul=0.5+0.5*Math.sin(frame*0.12+e.id);ctx.save();ctx.globalAlpha=0.25+0.2*pul;ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y-zoom*0.5,zoom*0.5,zoom*0.75,0,0,6.283);ctx.fill();ctx.restore();
    if(k==='whitemage'){px(3,-10,0.8,8,'#c8a040');px(2.2,-11.5,2.4,2.4,'#fff3a0');px(2.8,-11,1.2,1.2,'#ffd23f');}
    if(k==='evilmage'){px(2.5,-8,2,2.4,'#ff8a2a');px(3,-9,1,1.4,'#ffe060');}
    if(k==='necromancer'){px(-2,-11,4,1,'#d8d0c0');px(-2,-12,1,1,'#d8d0c0');px(0,-12.5,1,1.5,'#d8d0c0');px(1,-12,1,1,'#d8d0c0');px(3,-10,0.8,8,'#6a4a3a');px(2.4,-11.5,2,2,'#e8e0d0');}
    if(k==='druid'){px(-3,-12,1,3,'#c8a060');px(-4,-13,1,1.5,'#c8a060');px(2,-12,1,3,'#c8a060');px(3,-13,1,1.5,'#c8a060');px(3.2,-8,1.6,1.6,'#7aff5a');}
    if(k==='plaguedoc'){px(3,-4,1.6,2,'#ffd060');px(3.3,-3.6,1,1.2,'#fff6c0');}
    if(k==='bandit'){px(-2.5,-7,5,1,'#d8342a');px(-3,-6,1.2,4,'#7a1a14');}}
  if(zoom>=6&&rk>=1&&e===selected){ctx.font=`700 ${Math.round(Math.max(9,zoom*0.9))}px Pixelify Sans,sans-serif`;ctx.textAlign='center';ctx.fillStyle='#ffd27a';ctx.fillText(RANKS[k][rk],x,y-zoom*1.7);}}catch(er){}return r;};}
// bandit camps on the map
const BCAMPART=paint(16,12,P=>{P.r(1,10,14,2,'#4a3a2a');P.ln(3,10,8,2,'#6a4a2a',1);P.ln(13,10,8,2,'#6a4a2a',1);P.r(4,5,8,5,'#7a5a3a');P.r(5,6,6,4,'#5a3a22');P.r(7,7,2,3,'#2a1a10');P.r(8,0,1,6,'#3a2a1a');P.r(9,0,4,2,'#d8342a');P.p(10,1,'#1a1a1a');P.r(1,8,2,2,'#ff8a2a');P.p(2,7,'#ffd060');});
{const _r=render;render=function(){_r.apply(this,arguments);try{if(zoom<2.5)return;for(const c of BCAMPS){const [x,y]=toS(c.x,c.y+0.5);if(x<-40||y<-40||x>VW+40||y>VH+40)continue;blit(BCAMPART,x,y,zoom*1.4/BCAMPART.height);}}catch(er){}};}
// inspector
{const _ui=updateInspector;updateInspector=function(force){const r=_ui(force);try{const I=$('insp'),e=selected;if(!isS(e)||!I||I.querySelector('.kbrank'))return r;const k=e.kind,rk=rankOf(e);
  const T=e.serves!=null?tribes.find(t=>t.id===e.serves&&!t.dead):null,C=BCAMPS.find(c=>c.id===e.camp);
  const d=document.createElement('div');d.className='kbrank kgbox';d.innerHTML=`<div class="kgrow"><span>⭐ <b>${RANKS[k][rk]}</b> · rank ${rk+1}/3</span><span class="dim">${ROLE[k]}</span>${rk<2?`<span>Experience ${Math.round(e.nxp||0)} / ${XPN[rk+1]}</span>`:''}${T?`<span>🤝 Serves ${esc(T.name)}</span>`:''}${C?`<span>🏴 Bandit camp · ${C.n} members · loot ${Math.round(C.loot)}</span>`:''}</div>`;
  const pt=I.querySelector('.ptbody');if(pt)pt.prepend(d);else I.appendChild(d);}catch(er){}return r;};}
// save / load
{const _ws=worldState;worldState=function(){const s=_ws.apply(this,arguments);try{s.kbcamps=BCAMPS.map(c=>({id:c.id,x:c.x,y:c.y,n:c.n,loot:c.loot}));}catch(er){}return s;};
 const _ls=loadState;loadState=function(s){const r=_ls.apply(this,arguments);try{BCAMPS.length=0;for(const c of (s&&s.kbcamps)||[])BCAMPS.push(c);}catch(er){}return r;};
 const _nw=newWorld;newWorld=function(){BCAMPS.length=0;return _nw.apply(this,arguments);};}
window.kbSpecialRanks={RANKS,BCAMPS,gain};
}catch(err){console.warn('[KB final] special NPCs',err);}})();

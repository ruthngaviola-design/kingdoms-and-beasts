// KB PASS AC: connected realm stewardship — towns, wartime pressure, and dynasty choices.
// Uses the existing tribes, people, halls, dynasty cards, and nation growth model.
(()=>{
'use strict';
const D=window.kbDynasty;
if(!D||!D.DY)return;
const DY=D.DY;
const escHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const alive=T=>T&&!T.dead;
const halls=T=>buildings.filter(b=>!b.dead&&b.done&&b.type==='hall'&&b.tribe===T);
const ensure=T=>{
  if(!T.kbTowns)T.kbTowns=[];
  const hs=halls(T); if(!hs.length)return T.kbTowns=[];
  const known=new Map(T.kbTowns.map(t=>[t.hallId,t]));
  T.kbTowns=hs.map((h,i)=>{const o=known.get(h.id)||{hallId:h.id,name:i===0?'Capital':`Town ${i+1}`,loyalty:68,governorId:0,lowYears:0,lastCrisis:0};o.x=h.x;o.y=h.y;o.capital=i===0;return o;});
  return T.kbTowns;
};
const residents=(T,t)=>T.members.filter(m=>!m.dead&&m.kind==='human'&&m.homeSettlementId===t.hallId);
const cityFor=(T,m,ts)=>{let best=ts[0],bd=Infinity;for(const t of ts){const d=(m.x-t.x)**2+(m.y-t.y)**2;if(d<bd){bd=d;best=t;}}return best;};
const assignResidents=(T,ts)=>{if(!ts.length)return;for(const m of T.members)if(!m.dead&&m.kind==='human'){const town=cityFor(T,m,ts);if(town)m.homeSettlementId=town.hallId;}};
const govOf=(T,t)=>T.members.find(m=>!m.dead&&m.id===t.governorId)||null;
const pushChron=(text)=>{DY.log.unshift({y:year,t:text});if(DY.log.length>80)DY.log.length=80;};
const bestGov=(T,t)=>residents(T,t).filter(m=>m.adult&&m!==T.chief).sort((a,b)=>(statOf(b,'stw')+statOf(b,'dip'))-(statOf(a,'stw')+statOf(a,'dip')))[0]||T.members.filter(m=>!m.dead&&m.adult&&m!==T.chief).sort((a,b)=>statOf(b,'stw')-statOf(a,'stw'))[0];
function rebuildLists(T){const L=emptyLists();for(const b of buildings){if(b.dead||!b.done||b.tribe!==T)continue;if(b.type==='hall'){if(!L.hall||(b.x===T.hx&&b.y===T.hy))L.hall=b;}else if(Array.isArray(L[b.type]))L[b.type].push(b);}T.lists=L;}
function renderTownPanel(T){
 const root=document.querySelector('#dyRealm');if(!root||!alive(T))return;
 root.querySelector('.kbTownStewardship')?.remove();
 const ts=ensure(T);if(!ts.length)return;assignResidents(T,ts);
 const panel=document.createElement('section');panel.className='kbTownStewardship';
 panel.style.cssText='margin:12px 0;padding:12px;border:1px solid #67704a;border-radius:10px;background:rgba(74,91,47,.14)';
 const avg=ts.reduce((s,t)=>s+t.loyalty,0)/ts.length;
 panel.innerHTML=`<h3 style="margin:0 0 5px">🏘️ Realm stewardship</h3><p class="note" style="margin:0 0 8px">${ts.length} ${ts.length===1?'town':'towns'} · average loyalty ${Math.round(avg)}%. Low loyalty warns of unrest; town stability affects growth and dynasty prestige.</p><div class="kbTownRows">${ts.map(t=>{const pop=residents(T,t).length,g=govOf(T,t),loy=Math.round(t.loyalty),state=loy<12?'Rebellion imminent':loy<26?'Unrest · aid needed':loy<45?'Warning · loyalty falling':t.recoveryUntil>tickN?`Recovering · ${escHtml(t.recovery||'royal aid')}`:'Stable',tone=loy<26?'#ff796c':loy<45?'#ffd166':'#8bd47d',cause=t.cause?` · Cause: ${escHtml(t.cause)}`:'',recover=t.recoveryUntil>tickN?` · ${Math.max(1,Math.ceil((t.recoveryUntil-tickN)/YEAR))}y recovery`:'';return `<div style="border-top:1px solid #ffffff18;padding:8px 0"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b>${escHtml(t.name)}</b><span>👥 ${pop}</span><span style="color:${tone}" title="Town loyalty">♥ ${loy}%</span><span>Steward: ${escHtml(g?.name||'Unappointed')}</span><b style="color:${tone};margin-left:auto">${state}</b></div><div style="height:4px;background:#ffffff20;border-radius:4px;margin:6px 0 4px;overflow:hidden"><div style="width:${loy}%;height:100%;background:${tone}"></div></div><small style="opacity:.78">${loy<45?`${cause.slice(3)}${recover}`:state==='Stable'?'No active crisis':state+recover}</small><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px"><button type="button" data-kb-town="govern" data-hall="${t.hallId}">Appoint steward</button><button type="button" data-kb-town="relief" data-hall="${t.hallId}">Send supplies · 12 food · +loyalty</button></div></div>`;}).join('')}</div>${ts.length<6&&T.pop>=24?'<button type="button" data-kb-town="found" style="margin-top:8px">Found a town · 20 wood, 12 stone, 12 food</button>':''}`;
 const ref=root.querySelector('.kbRoyalPanel')||root.querySelector('.acts.big')||root.querySelector('h3');if(ref)ref.insertAdjacentElement('afterend',panel);else root.append(panel);
 panel.addEventListener('click',ev=>{const b=ev.target.closest('[data-kb-town]');if(!b)return;ev.preventDefault();ev.stopPropagation();const t=ts.find(x=>x.hallId===+b.dataset.hall);const action=b.dataset.kbTown;
   if(action==='govern'&&t){const g=bestGov(T,t);if(!g){toast('No eligible steward is available');return;}t.governorId=g.id;g.homeSettlementId=t.hallId;t.loyalty=Math.min(100,t.loyalty+7);t.lowYears=0;t.recovery='new steward';t.recoveryUntil=tickN+YEAR*2;DY.prestige=Math.min(9999,DY.prestige+1);pushChron(`${g.name} was appointed steward of ${t.name}; local order improved.`);toast(`${g.name} appointed · ${t.name} steadies`);}
   if(action==='relief'&&t){if((T.food||0)<12){toast('The realm needs 12 food to send relief');return;}T.food-=12;t.loyalty=Math.min(100,t.loyalty+16);t.lowYears=0;t.recovery='grain relief';t.recoveryUntil=tickN+YEAR*2;DY.prestige=Math.min(9999,DY.prestige+2);pushChron(`Food relief restored order in ${t.name}. The crown gained public trust.`);toast(`Supplies reached ${t.name} · +2 prestige`);}
   if(action==='found'){if(T.pop<24||T.kbTowns.length>=6){toast('The realm needs 24 people and room for another town');return;}if((T.wood||0)<20||(T.stone||0)<12||(T.food||0)<12){toast('Not enough resources to found a town');return;}const cap=ts.find(x=>x.capital),candidates=[];for(let i=0;i<W*H;i++){if(!okBuild(i))continue;const x=i%W,y=(i/W)|0;if(cap&&(x-cap.x)**2+(y-cap.y)**2<100)continue;let nearest=Infinity;for(const xTown of ts)nearest=Math.min(nearest,(x-xTown.x)**2+(y-xTown.y)**2);if(nearest>1600)candidates.push({x,y,d:nearest});}candidates.sort((a,b)=>b.d-a.d);const spot=candidates[0];if(!spot){toast('There is no suitable site for another town');return;}T.wood-=20;T.stone-=12;T.food-=12;const prev=T.lists.hall,h=createBuilding('hall',T,spot.x,spot.y,true);T.lists.hall=prev;T.kbTowns.push({hallId:h.id,x:spot.x,y:spot.y,name:`Town ${T.kbTowns.length+1}`,loyalty:65,governorId:0,capital:false,lowYears:0,lastCrisis:0});assignResidents(T,T.kbTowns);pushChron(`${T.name} founded a new town.`);toast('A new town joins your realm');}
   renderTownPanel(T);bar();
 });
}
const oldOpenRuler=D.openRuler;
D.openRuler=function(){const r=oldOpenRuler.apply(this,arguments);try{renderTownPanel(DY.T);}catch(e){}return r;};
const oldShowCard=D.showCard;
D.showCard=function(c){if(c?.kind==='A Town Calls for Aid'&&Array.isArray(c.o)){for(const o of c.o){const fn=o[2];o[2]=function(){const r=fn.apply(this,arguments);try{renderTownPanel(DY.T);bar();}catch(e){}return r;};}}return oldShowCard.apply(this,arguments);};
const oldQuality=nationQuality;
nationQuality=function(T){const r=oldQuality.apply(this,arguments);try{if(T&&T.kbTowns?.length&&T.qp){const avg=T.kbTowns.reduce((s,t)=>s+(+t.loyalty||0),0)/T.kbTowns.length;const factor=clamp(.82+avg*.0026,.82,1.08);T.qp.towns=factor;T.q=clamp(T.q*factor,.2,3.5);}}catch(e){}return r;};
function yearStep(){
 for(const T of tribes){if(!alive(T))continue;const ts=ensure(T);if(!ts.length)continue;
   const activeWar=T.wars.size>0,warLoad=activeWar?Math.min(1,T.wars.size*.3+T.members.filter(m=>!m.dead&&m.task?.type==='war').length/Math.max(12,T.pop)*.35):0;
   const foodPer=Math.max(0,T.food||0)/Math.max(1,T.pop||1),shortage=foodPer<.75?(.75-foodPer)*10:0;
   assignResidents(T,ts);
   for(const t of ts){const pop=residents(T,t).length,g=govOf(T,t),avgHappy=pop?residents(T,t).reduce((s,m)=>s+(m.happy??60),0)/pop:60;let delta=(avgHappy-60)*.045-warLoad*3.4-shortage+(g?(statOf(g,'stw')+statOf(g,'dip')-10)*.13:0);if(activeWar&&warLoad>.5)delta-=.7;if(t.charterUntil>tickN)delta+=1.0;t.loyalty=clamp(t.loyalty+delta,0,100);
     if(t.loyalty<26){t.lowYears=(t.lowYears||0)+1;t.cause=warLoad>.2?'wartime levies':shortage>1?'food shortages':!g?'no appointed steward':'weak local stewardship';if(DY.T===T&&tickN-(t.lastCrisis||0)>YEAR*2){t.lastCrisis=tickN;const cause=t.cause;D.showCard({ic:'🏘️',kind:'A Town Calls for Aid',t:`${t.name} is losing faith`,d:`Loyalty has fallen to ${Math.round(t.loyalty)}%. ${cause[0].toUpperCase()+cause.slice(1)} are driving unrest. Respond now to restore order and earn the town’s trust.`,o:[['Send grain','−12 food · +16 loyalty · +2 prestige',()=>{if((T.food||0)>=12){T.food-=12;t.loyalty=clamp(t.loyalty+16,0,100);t.lowYears=0;t.recovery='grain relief';t.recoveryUntil=tickN+YEAR*2;DY.prestige=Math.min(9999,DY.prestige+2);pushChron(`The crown sent grain to ${t.name}; public trust and dynasty prestige rose.`);}else{DY.prestige=Math.max(0,DY.prestige-1);toast('No grain to send · −1 prestige');}}],['Grant a town charter','−8 wood, −5 stone · +12 loyalty · +2 prestige',()=>{if((T.wood||0)>=8&&(T.stone||0)>=5){T.wood-=8;T.stone-=5;t.loyalty=clamp(t.loyalty+12,0,100);t.charterUntil=tickN+YEAR*5;t.recovery='royal charter';t.recoveryUntil=tickN+YEAR*5;t.lowYears=0;DY.prestige=Math.min(9999,DY.prestige+2);pushChron(`${t.name} received a royal charter; its loyalty is protected for five years.`);}else{DY.prestige=Math.max(0,DY.prestige-1);toast('No charter materials · −1 prestige');}}],['Replace the steward','Appoint the strongest available steward · +8 loyalty · +1 prestige',()=>{const ng=bestGov(T,t);if(ng){t.governorId=ng.id;ng.homeSettlementId=t.hallId;t.loyalty=clamp(t.loyalty+8,0,100);t.recovery='new steward';t.recoveryUntil=tickN+YEAR*2;t.lowYears=0;DY.prestige=Math.min(9999,DY.prestige+1);pushChron(`${ng.name} replaced the steward of ${t.name}; local confidence improved.`);}else{DY.prestige=Math.max(0,DY.prestige-1);toast('No eligible steward · −1 prestige');}}],['Ignore the petition','−4 loyalty · −3 prestige · unrest may deepen',()=>{t.loyalty=clamp(t.loyalty-4,0,100);DY.prestige=Math.max(0,DY.prestige-3);pushChron(`The crown ignored unrest in ${t.name}; the house lost public trust.`);}]]});}
     }else{t.lowYears=0;t.cause=activeWar&&warLoad>.15?'war levies':shortage>1?'food shortage':'';if(t.recoveryUntil>0&&tickN>=t.recoveryUntil){t.recovery='';t.recoveryUntil=0;}}
     if(t.lowYears>=3&&t.loyalty<12&&pop>=8&&tribes.length<MAXTRIBES&&DY.T===T){const rebel=makeTribe(t.x,t.y,T.era,T.tech*.9);rebel.race=T.race;rebel.known=(T.known||[]).slice();rebel.gov=T.gov;rebel.hue=(T.hue+145)%360;rebel.color=`hsl(${rebel.hue|0},72%,52%)`;rebel.parent=T.id;rebel.name=`${t.name} Freehold`;const locals=residents(T,t).filter(m=>m.adult&&m!==T.chief),movers=locals.slice(0,Math.max(4,Math.ceil(locals.length*.65)));for(const m of movers){m.tribe=rebel;m.x=t.x+rnd(-2,2);m.y=t.y+rnd(-2,2);m.homeSettlementId=null;m.task=null;}for(const b of buildings)if(!b.dead&&b.tribe===T&&b.type!=='hall'&&(b.x-t.x)**2+(b.y-t.y)**2<36)b.tribe=rebel;const oldHall=t.hallId,hb=bmap.get(oldHall);if(hb&&hb.tribe===T)destroyBuilding(hb);T.kbTowns=T.kbTowns.filter(x=>x.hallId!==oldHall);if(t.capital){const next=T.kbTowns[0];if(next){T.hx=next.x;T.hy=next.y;}}rebuildLists(T);rebuildLists(rebel);const founder=movers.find(m=>m.adult)||movers[0];if(founder&&typeof beginReign==='function')beginReign(rebel,founder,'founder of the freehold');declareWar(T,rebel);pushChron(`${t.name} rebelled and declared itself a freehold; the royal house lost 10 prestige.`);DY.prestige=Math.max(0,DY.prestige-10);toast(`${t.name} rebelled · −10 prestige`);}
   }
   if(ts.length){const avg=ts.reduce((s,t)=>s+t.loyalty,0)/ts.length;T.kbTownAverage=avg;}
 }
}
const oldTick=tick;
tick=function(){const r=oldTick.apply(this,arguments);try{if(tickN%YEAR===0)yearStep();}catch(e){console.warn('[KB] stewardship',e);}return r;};
})();


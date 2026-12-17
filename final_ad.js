// KB PASS AD: war economy and peace recovery.
// Campaigns consume treasury supplies; demobilization restores growth and dynasty trust.
(()=>{
'use strict';
const D=window.kbDynasty,DY=D&&D.DY;
const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
const live=T=>T&&!T.dead;
const report=T=>T.kbWarReport||{wars:0,army:0,years:0,food:0,wood:0,metal:0,supply:1};
function recovery(T,opponent){
 if(!live(T)||T.wars.size)return;
 const was=T.kbWasAtWar||T.kbWarYears>0||T.kbLastWarEnd==null;
 T.kbWasAtWar=false;T.kbWarYears=0;
 if(!was||T.kbLastWarEnd===year)return;
 T.kbLastWarEnd=year;T.kbPeaceRecovery=4;T.kbWarReport={wars:0,army:0,years:0,food:0,wood:0,metal:0,supply:1};
 if(DY?.T===T){DY.prestige=Math.min(9999,DY.prestige+3);DY.log.unshift({y:year,t:`Peace with ${opponent?.name||'the enemy'} began the realm’s recovery (+3 prestige).`});if(DY.log.length>80)DY.log.length=80;}
 onLog(`🕊️ ${T.name} begins to recover after the war.`,T.hx,T.hy,false);
}
const oldPeace=makePeace;
makePeace=function(A,B){const hadA=!!(A&&B&&A.wars?.has(B.id)),hadB=!!(A&&B&&B.wars?.has(A.id));const r=oldPeace.apply(this,arguments);try{if(hadA&&A&&!A.wars.size)recovery(A,B);if(hadB&&B&&!B.wars.size)recovery(B,A);}catch(e){}return r;};
function campaignYear(T){
 const warCount=T.wars.size;
 if(warCount){
   const army=T.members.filter(m=>!m.dead&&m.kind==='human'&&m.task?.type==='war').length;
   const years=(T.kbWarYears||0)+1;T.kbWarYears=years;T.kbWasAtWar=true;T.kbPeaceRecovery=0;
   const factor=Math.min(2.2,warCount+Math.max(0,warCount-1)*.35);
   const needs={food:(2.5+Math.min(28,army)*.19)*factor,wood:(.45+Math.min(28,army)*.035)*factor,metal:T.era>=1?(.25+Math.min(28,army)*.025)*factor:0};
   const paid={};for(const k of ['food','wood','metal']){const have=Math.max(0,Number(T[k])||0),need=needs[k];paid[k]=Math.min(have,need);T[k]=have-paid[k];}
   const coverage=['food','wood','metal'].filter(k=>needs[k]>0).reduce((s,k)=>s+paid[k]/needs[k],0)/['food','wood','metal'].filter(k=>needs[k]>0).length;
   T.kbWarStrain=cap(.16+warCount*.12+army/Math.max(12,T.pop)*.45+(1-coverage)*.38,0,1);
   T.kbWarReport={wars:warCount,army,years,food:+paid.food.toFixed(1),wood:+paid.wood.toFixed(1),metal:+paid.metal.toFixed(1),supply:+coverage.toFixed(2)};
   return;
 }
 if(T.kbWasAtWar||T.kbWarYears>0){recovery(T,null);return;}
 T.kbWarStrain=Math.max(0,(T.kbWarStrain||0)-.2);
 if(T.kbPeaceRecovery>0)T.kbPeaceRecovery--;
}
// Charge provisions immediately before the existing yearly stewardship step so shortages
// and loyalty respond in the same year.
const oldTick=tick;
tick=function(){try{if((tickN+1)%YEAR===0)for(const T of tribes)if(live(T))campaignYear(T);}catch(e){console.warn('[KB] war economy',e);}return oldTick.apply(this,arguments);};
const oldQuality=nationQuality;
nationQuality=function(T){const r=oldQuality.apply(this,arguments);try{if(T&&T.qp){const war=T.wars?.size||0,strain=T.kbWarStrain||0,peace=T.kbPeaceRecovery||0;const f=war?cap(1-.035*war-.075*strain,.78,.98):cap(1+Math.min(4,peace)*.012,.98,1.05);T.qp.campaign=f;T.q=cap(T.q*f,.2,3.5);}}catch(e){}return r;};
function campaignPanel(){
 const root=document.querySelector('#dyRealm'),T=DY?.T;if(!root||!live(T))return;
 root.querySelector('.kbCampaignEconomy')?.remove();
 const q=report(T),active=T.wars.size>0,box=document.createElement('section');box.className='kbCampaignEconomy';
 box.style.cssText='margin:10px 0;padding:10px 12px;border:1px solid #846d45;border-radius:9px;background:rgba(117,83,40,.12)';
 const phase=active?`At war · year ${q.years||T.kbWarYears||1}`:(T.kbPeaceRecovery>0?`Recovering · ${T.kbPeaceRecovery} ${T.kbPeaceRecovery===1?'year':'years'} remaining`:'At peace');
 const strain=active?`${Math.round((T.kbWarStrain||0)*100)}%`:'None';
 box.innerHTML=`<h3 style="margin:0 0 5px">⚔️ War economy</h3><p class="note" style="margin:0 0 7px">${phase}. ${active?'Armies consume food and materials; shortages increase town unrest and slow growth.':'Peace ends campaign upkeep and gives growth a short recovery boost.'}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><span>Mobilized: ${q.army||0} people</span><span>Annual provisions: −${q.food||0} food · −${q.wood||0} wood · −${q.metal||0} metal</span><span>War strain: ${strain}</span>${active&&q.supply<.8?'<b style="color:#ff8b72">Supplies running short</b>':''}</div>`;
 const ref=root.querySelector('.kbTownStewardship')||root.querySelector('.acts.big')||root.querySelector('h3');if(ref)ref.insertAdjacentElement('afterend',box);else root.append(box);
}
const oldRuler=D?.openRuler;
if(oldRuler)D.openRuler=function(){const r=oldRuler.apply(this,arguments);try{campaignPanel();}catch(e){}return r;};
})();


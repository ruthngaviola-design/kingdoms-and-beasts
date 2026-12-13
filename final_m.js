// ================= KB PASS M: Legend Evolution — potential, determination, awakenings, rivals, redemption =================
(function(){try{
const K=window.kbLegend;if(!K)return;
const {LEGM,SET}=K;
const EVO={last:undefined};           // tick of the last awakening (world pacing: ~1 legend a decade)
let AW=null;                         // the awakening currently playing out
const GOOD=['brave','strong','genius','blessed','ambitious','tough','fast','lucky','wise'],SOFT=['lazy','peaceful','weak','sickly'];
const yrs=()=>(tickN-(EVO.last??tickN))/YEAR;
const isTitan=o=>o&&(TTK.has(o.kind)||o.colossus);

function initPerson(e){
  if(e.det==null){let d=0.6+Math.random()*0.6;for(const t of GOOD)if(has(e,t))d+=0.25;for(const t of SOFT)if(has(e,t))d-=0.2;e.det=clamp(d,0.2,2);}
  if(e.pot==null){e.pot=0;
    // a legend's child is born with a head start and leans toward the parent's legend
    for(const p of [e.mother,e.father])if(p&&(p.legend||p.legWas)){e.pot=30;e.legLean=e.legLean||p.legend||p.legWas;e.legSide=e.legSide||(LEGM[e.legLean]&&LEGM[e.legLean].side);}}
  if(e._k0==null)e._k0=e.kills||0;}

function step(){
  if(EVO.last===undefined)EVO.last=tickN-5*YEAR; // first legend can appear after ~5 years
  if(AW)playAwakening();
  duels();
  if(tickN%20!==0)return;
  const pace=clamp(yrs()/10,0.25,3),gate=yrs()<8?95:100;
  let lead=null,lv=-1;if(gate<100)for(const e of ents)if(!e.dead&&!e.legend&&e.pot!=null&&e.pot*(e.det||1)>lv){lv=e.pot*(e.det||1);lead=e;}
  for(const e of ents){
    if(e.dead||e.kind!=='human'||!e.adult||!e.tribe||e.tf)continue;
    if(e.legend){if(tickN%200===0)fallenNation(e);continue;}
    initPerson(e);
    if(e.tribe.legSup)continue;                           // god's Suppress
    const busy=threatNear(e,6)||e.milT||e.odmT||(e.task&&e.task.type==='war');
    let g=0.2*e.det*pace;
    if(busy){g+=0.4*e.det*pace;e.det=Math.min(2,e.det+0.001);} // danger hardens resolve
    const k=e.kills||0;if(k>e._k0){g+=(k-e._k0)*4*e.det;e._k0=k;}
    if(e.king)g+=0.02*pace;
    e.pot=Math.min(gate<100&&e!==lead?90:gate,(e.pot||0)+g);
    if(e.pot>=100&&SET.auto&&!AW)startAwakening(e,'awaken');}
}

// ---------- the awakening: signs, camera, transformation, banner, aftermath ----------
const SIGNS=150,REVEAL=120;
function startAwakening(e,kind){
  const side=kind==='redeem'?'hero':K.sideOf(e),id=K.pickIdentity(e,kind==='redeem'?'hero':null);
  if(!id){e.pot=99;return false;}                          // their legend is taken: they wait
  AW={e,id,side,kind,t:0,spd:speedIdx,fol:follow,sel:selected};
  const town=e.tribe?e.tribe.name:'the wilds';
  onLog(kind==='redeem'?`✦ ${e.name}'s heart wavers…`:`${side==='hero'?'✦':'☠'} Something stirs in ${town}…`,e.x,e.y,false);
  if(SET.cam){if(speedIdx>1)speedIdx=1;selected=e;follow=true;try{zoomTo(Math.max(zoom,14),VW/2,VH/2,e.x,e.y);}catch(er){}}
  return true;}
function playAwakening(){const A=AW,e=A.e;
  if(e.dead){endAwakening();return;}
  A.t++;e.task=null;e.vx=0;
  const col=A.side==='hero'?'#ffe28a':'#ff4a3a';
  if(A.t<SIGNS&&A.t%3===0){const a=Math.random()*6.283,r=2+Math.random()*2;addFx({type:'spark',x:e.x+Math.cos(a)*r,y:e.y-0.8+Math.sin(a)*r*0.6,life:26,c:col});}
  if(A.t===SIGNS){
    if(A.kind==='redeem'){const was=e.legend;K.unmake(e);e.legWas=was;e.legSide='hero';}
    K.evolve(e,A.id,A.kind==='redeem'?'was redeemed':'awakened');
    shake=Math.max(shake,10);addFx({type:'bolt',x:e.x,y:e.y,life:18});
    const L=LEGM[A.id];
    banner(A.kind==='redeem'?'✦ A VILLAIN REDEEMED':A.side==='hero'?'☀ A LEGEND AWAKENS':'🔥 A TYRANT RISES',`${e.name} becomes ${L.name.toUpperCase()}`,A.side);
    aftermath(e,A.side);
    for(const o of ents)if(o!==e&&!o.legend&&(o.pot||0)>90)o.pot=80; // the moment passes for the rest
    if(A.side==='villain'&&A.kind!=='redeem')destinyAnswers(e);
    EVO.last=tickN;}
  if(A.t>=SIGNS+REVEAL)endAwakening();}
function endAwakening(){const A=AW;AW=null;if(!A)return;if(SET.cam){speedIdx=A.spd;follow=A.fol;}}
function aftermath(e,side){eachNear(e.x,e.y,8,o=>{if(o===e||o.dead||o.kind!=='human')return;
  if(side==='hero'&&o.tribe===e.tribe){o.hp=Math.min(o.maxhp,o.hp+o.maxhp*0.5);if(chance(0.3))addFx({type:'txt',x:o.x,y:o.y-1,txt:'inspired!',c:'#ffe28a',life:40});}
  else if(side==='villain'&&o.tribe!==e.tribe){addStatus(o,'stun',40);if(chance(0.3))addFx({type:'txt',x:o.x,y:o.y-1,txt:'terrified!',c:'#ff8a7a',life:40});}});}
// a villain's rise stirs the most determined would-be hero
function destinyAnswers(v){let best=null;for(const o of ents)if(!o.dead&&o.kind==='human'&&o.adult&&!o.legend&&o.tribe&&K.sideOf(o)==='hero'&&(!best||(o.pot||0)*(o.det||1)>(best.pot||0)*(best.det||1)))best=o;
  if(best){best.pot=Math.max(best.pot||0,85);best.det=Math.min(2,(best.det||1)+0.3);onLog(`✦ Far away, ${best.name} feels a calling…`,best.x,best.y,false);}}

// ---------- rivals ----------
function duels(){if(tickN%2)return;for(const e of ents){if(e.dead||!e.legend||e.tf||(AW&&AW.e===e))continue;const me=LEGM[e.legend];if(!me)continue;
  let r=null,rd=14;for(const o of ents){if(o===e||o.dead||!o.legend||o.tf)continue;const L=LEGM[o.legend];if(!L||L.side===me.side)continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<rd){rd=d;r=o;}}
  if(!r)continue;e.legRival=r.id;
  if(rd>1.4){moveToward(e,r.x,r.y,1.2);e.mv=tickN;}
  else if((e.legDuelCd||0)<tickN){e.legDuelCd=tickN+20;attack(e,r,6+(e.lvl||1)*2);}}}
function slain(a,b){const L=LEGM[b.legend];a.legTitle=`Slayer of the ${L.name}`;a.baseHp=(a.baseHp||a.maxhp)*1.2;applyTraits(a);a.hp=a.maxhp;
  onLog(`⚔ ${a.name} has slain ${b.name}, the ${L.name}! Hailed as "${a.legTitle}".`,a.x,a.y,true);banner('⚔ RIVAL DEFEATED',`${a.name}, ${a.legTitle}`,LEGM[a.legend].side);}

// ---------- redemption (villains only; heroes never fall) ----------
function lastStand(b,a){if(LEGM[b.legend].side==='villain'&&LEGM[a.legend].side==='hero'&&!AW&&chance(0.35)){b.legInv=tickN+SIGNS+REVEAL;startAwakening(b,'redeem');}}
function fallenNation(e){if(e._redeemChk||AW||!LEGM[e.legend]||LEGM[e.legend].side!=='villain')return;
  if(e.tribe&&e.tribe.dead){e._redeemChk=1;if(chance(0.5))startAwakening(e,'redeem');}}

// ---------- titans cannot eat a legend; legends do not die of old age ----------
{const _k=kill;kill=function(e,cause){
  if(e&&!e.dead&&e.legend){
    if(/eaten by a titan/.test(cause||'')){let t=null,td=4;for(const o of ents){if(o.dead||!isTitan(o))continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<td){td=d;t=o;}}
      if(t){addStatus(t,'stun',45);attack(e,t,20);}addFx({type:'txt',x:e.x,y:e.y-1.6,txt:'breaks free!',c:'#fff2b0',life:50});return;}
    if(cause==='old age'){e.lifespan=(e.lifespan||60)+40;return;}
    // last stand, whatever the killing path: once per life they rise again at 1 hp
    if(!e.legLast&&!/gods|divine|erased|developer|black hole|Infinity/i.test(cause||'')){e.hp=Math.max(1,e.maxhp*0.05);e.legLast=1;e.legInv=tickN+120;
      addFx({type:'txt',x:e.x,y:e.y-1.6,txt:'LAST STAND!',c:'#fff2b0',life:50});for(let k=0;k<14;k++)addFx({type:'spark',x:e.x+rnd(-.7,.7),y:e.y-rnd(0,2),life:30,c:'#fff2b0'});
      const a=e.lastHit;if(a&&a.legend&&!a.dead)lastStand(e,a);return;}}
  return _k.apply(this,arguments);};}

// ---------- the awakening on screen ----------
{const _r=render;render=function(){_r.apply(this,arguments);try{if(!AW||!started)return;const A=AW,e=A.e,hero=A.side==='hero';
  const sky=(A.t<SIGNS?A.t/SIGNS:Math.max(0,1-(A.t-SIGNS)/REVEAL))*clamp(14/zoom,1,2.2);
  ctx.fillStyle=hero?`rgba(255,214,120,${0.22*sky})`:`rgba(28,0,24,${0.38*sky})`;ctx.fillRect(0,0,VW,VH);
  if(A.t>=SIGNS-20){const k=Math.min(1,(A.t-SIGNS+20)/20)*Math.max(0,1-(A.t-SIGNS)/REVEAL),[sx,sy]=toS(e.x,e.y),w=Math.max(10,zoom*1.6);
    if(hero){const g=ctx.createLinearGradient(0,0,0,sy);g.addColorStop(0,`rgba(255,248,210,0)`);g.addColorStop(1,`rgba(255,240,170,${0.75*k})`);
      ctx.fillStyle=g;ctx.fillRect(sx-w/2,0,w,sy);ctx.fillStyle=`rgba(255,255,230,${0.9*k})`;ctx.fillRect(sx-w/6,0,w/3,sy);
      ctx.strokeStyle=`rgba(255,230,140,${k})`;ctx.lineWidth=Math.max(2,zoom*0.2);ctx.beginPath();ctx.ellipse(sx,sy,w*1.2,w*0.45,0,0,6.283);ctx.stroke();}
    else{for(let i=0;i<4;i++){const rot=frame*0.08+i*1.57;ctx.strokeStyle=`rgba(${120+i*30},0,${40+i*10},${0.8*k})`;ctx.lineWidth=Math.max(2,zoom*0.25);ctx.beginPath();ctx.arc(sx,sy-zoom,w*(0.6+i*0.35),rot,rot+3.6);ctx.stroke();}
      if(frame%6<3){ctx.strokeStyle=`rgba(255,60,50,${k})`;ctx.lineWidth=2;ctx.beginPath();let x=sx+rnd(-w,w),y=0;ctx.moveTo(x,y);for(let s=0;s<6;s++){x+=(sx-x)/(6-s)+rnd(-10,10);y+=(sy-y)/(6-s);ctx.lineTo(x,y);}ctx.stroke();}
      ctx.fillStyle=`rgba(20,0,10,${0.6*k})`;ctx.beginPath();ctx.ellipse(sx,sy+2,w*1.3,w*0.4,0,0,6.283);ctx.fill();}}
 }catch(er){}};}

// ---------- reveal banner (DOM so it stays sharp and readable) ----------
const css=document.createElement('style');css.textContent=`
#kbAwBanner{position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:45;pointer-events:none;text-align:center;padding:14px 26px;border-radius:12px;
  background:rgba(20,16,10,.86);border:2px solid #d4a017;box-shadow:0 6px 30px #000a;font-family:"Pixelify Sans",Nunito,sans-serif;max-width:92vw;opacity:0;transition:opacity .35s}
#kbAwBanner.on{opacity:1}#kbAwBanner b{display:block;font-size:clamp(18px,3.4vw,30px);letter-spacing:1px;color:#ffd166}#kbAwBanner span{display:block;margin-top:4px;font-size:clamp(14px,2.2vw,19px);color:#f4f1ea}
#kbAwBanner.villain{border-color:#c83a2a}#kbAwBanner.villain b{color:#ff7a6a}
@media (prefers-reduced-motion:reduce){#kbAwBanner{transition:none}}
.kbEvoBtns{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.kbEvoBtns button{min-height:44px;border-radius:10px;border:1px solid #5a4a2a;background:#2c2a26;color:#f3e6c4;font-weight:700;font-size:13px;cursor:pointer}
.kbEvoBtns .sup{grid-column:1/-1}.kbEvoBtns .on{background:#3a1a16;border-color:#8a3a2a;color:#ffc8b8}`;
document.head.appendChild(css);
let bt=null;function banner(title,sub,side){let b=document.getElementById('kbAwBanner');if(!b){b=document.createElement('div');b.id='kbAwBanner';b.setAttribute('role','status');b.setAttribute('aria-live','polite');document.body.appendChild(b);}
  b.className=side==='villain'?'villain':'';b.innerHTML=`<b>${esc(title)}</b><span>${esc(sub)}</span>`;requestAnimationFrame(()=>b.classList.add('on'));clearTimeout(bt);bt=setTimeout(()=>b.classList.remove('on'),3600);}

// ---------- god tools on a selected person: Bless, Curse, Suppress ----------
function leanName(e){const side=K.sideOf(e);if(e.legLean&&LEGM[e.legLean]&&LEGM[e.legLean].side===side)return LEGM[e.legLean].name;
  const m=K.LEG.find(L=>L.side===side&&L.pref.some(t=>has(e,t)));return m?m.name:'';}
{const _ui=updateInspector;updateInspector=function(force){const r=_ui.apply(this,arguments);try{const e=selected,I=$('insp');
  if(!e||e.dead||e.kind!=='human'||!e.adult||e.legend||e.tf||!e.tribe||!I||I.querySelector('.kbEvoBtns'))return r;initPerson(e);
  const d=document.createElement('div');d.className='kbEvoBtns';const sup=!!e.tribe.legSup;
  d.innerHTML=`<button data-a="bless" aria-label="Bless: push toward a hero">✨ Bless</button><button data-a="curse" aria-label="Curse: push toward a villain">💀 Curse</button>
    <button class="sup ${sup?'on':''}" data-a="sup">${sup?'✅ Allow legends in '+esc(e.tribe.name):'🚫 Suppress legends in '+esc(e.tribe.name)}</button>`;
  d.onclick=ev=>{const a=ev.target.closest('button');if(!a)return;const k=a.dataset.a;
    if(k==='bless'||k==='curse'){e.legSide=k==='bless'?'hero':'villain';e.pot=Math.min(100,(e.pot||0)+35);e.det=Math.min(2,(e.det||1)+0.2);
      for(let i=0;i<10;i++)addFx({type:'spark',x:e.x+rnd(-.6,.6),y:e.y-rnd(0,1.8),life:30,c:k==='bless'?'#ffe28a':'#a040c0'});
      toast(k==='bless'?`✨ ${e.name} is blessed — destiny leans heroic`:`💀 ${e.name} is cursed — destiny turns dark`);}
    else{e.tribe.legSup=!e.tribe.legSup;toast(e.tribe.legSup?`🚫 No legends will rise in ${e.tribe.name}`:`✅ Legends may rise in ${e.tribe.name} again`);}
    try{I.querySelectorAll('.kbLegBox,.kbEvoBtns').forEach(n=>n.remove());updateInspector(true);}catch(er){}};
  I.appendChild(d);}catch(er){}return r;};}

// ---------- save / new world ----------
{const _ws=worldState;worldState=function(){const s=_ws.apply(this,arguments);try{s.evo={last:EVO.last};}catch(er){}return s;};}
{const _ls=loadState;loadState=function(s){const r=_ls.apply(this,arguments);try{EVO.last=s&&s.evo?s.evo.last:undefined;AW=null;}catch(er){}return r;};}
{const _nw=newWorld;newWorld=function(){EVO.last=undefined;AW=null;return _nw.apply(this,arguments);};}

window.kbEvo={step,startAwakening,lastStand,slain,leanName,EVO,get AW(){return AW;}};
}catch(err){console.warn('[KB] pass M',err);}})();

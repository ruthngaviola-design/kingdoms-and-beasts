// ================= KB PASS F: HD mindless titans, the Rumbling rebuilt, direct ship command =================
(function(){try{
const X=window.KBX;if(!X)throw new Error('KBX missing');
const {KBPAL,KBPOSE,paint:hdPaint,kbgp}=X;
const dk=(c,f)=>{const n=parseInt(c.slice(1),16);const r=Math.round(((n>>16)&255)*f),g=Math.round(((n>>8)&255)*f),b=Math.round((n&255)*f);return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1);};
// ---------- 1. mindless titans in the same HD style as the nine giants ----------
const MPOSE={
 lw0:kbgp({la:[[8,10],[6,18],[6,25]],ra:[[16,10],[19,18],[20,25]],ll:[[10,19],[12,24],[14,29]],rl:[[14,19],[12,24],[9,29]]}),
 lw1:kbgp({head:[12,6],sh:[12,11],la:[[8,11],[4,18],[3,25]],ra:[[16,11],[17,18],[16,25]],ll:[[10,19],[8,24],[7,29]],rl:[[14,19],[16,24],[18,29]]}),
 li0:kbgp({la:[[8,10],[6,18],[6,26]],ra:[[16,10],[18,18],[18,26]]}),
 li1:kbgp({head:[12,6],sh:[12,11],la:[[8,11],[6,19],[6,27]],ra:[[16,11],[18,19],[18,27]]}),
 grab0:kbgp({head:[13,6],sh:[13,11],la:[[9,11],[13,12],[17,11]],ra:[[17,11],[21,12],[24,10]],ll:[[10,19],[8,24],[7,29]],rl:[[14,19],[17,24],[19,29]],mouth:2}),
 grab1:kbgp({head:[15,8],sh:[14,12],la:[[10,12],[13,14],[16,15]],ra:[[18,12],[20,15],[19,18]],ll:[[10,19],[8,24],[7,29]],rl:[[14,19],[17,24],[19,29]],mouth:2})};
const MANIM={
 regular:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['grab0','grab1']},
 small:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['grab0','grab1']},
 tall:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['grab0','grab1']},
 heavy:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['slam0','slam1']},
 lean:{idle:['idle0','idle1'],move:['run0','run1'],attack:['grab0','grab1']},
 smiling:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['grab0','grab1']},
 longarm:{idle:['li0','li1'],move:['lw0','lw1'],attack:['grab0','grab1']},
 lopsided:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['grab0','grab1']},
 sprinter:{idle:['idle0','idle1'],move:['run0','run1'],attack:['grab0','grab1']},
 leaper:{idle:['crouch0','crouch1'],move:['crouch0','crouch1'],attack:['bite0','bite1'],jump:['leap0','leap0']},
 crawler:{idle:['crouch0','crouch1'],move:['bite0','crouch1'],attack:['bite0','bite1']},
 giant:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['slam0','slam1']},
 colossus:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['slam0','slam1']}};
const poseOf=n=>MPOSE[n]||KBPOSE[n]||KBPOSE.idle0;
function mindPal(v,skin,hair){const key='mind|'+v+'|'+skin+'|'+hair;if(!KBPAL[key]){const S=TSKIN[skin%TSKIN.length],H=THAIR[hair%THAIR.length];
  KBPAL[key]={s:[S[0],S[1],S[2],dk(S[2],0.62)],hair:H?[H,dk(H,0.75),dk(H,0.5)]:null,cloth:null,
    big:v==='heavy'||v==='giant',slim:v==='lean'||v==='tall'||v==='sprinter'||v==='longarm',grin:v==='smiling',eye:TVAR[v]&&TVAR[v].ab?'#f4ecd8':'#2a1a10'};}return key;}
KBPAL.colossus={s:['#d6c6b0','#ab977f','#7a6652','#463628'],hair:null,cloth:null,big:1,eye:'#ffd27a',tat:'#ffcf60'};
function mindSprite(e,st,f){const v=e.colossus?'colossus':(e.tvar||'regular');const A=MANIM[v]||MANIM.regular,nm=A[st]||A.idle,pn=nm[f%2];
  const key=e.colossus?'colossus':mindPal(v,e.tv||0,(e.tv>>2)||0);return cached('kbmind|'+key+'|'+pn,()=>hdPaint(key,poseOf(pn)));}
// draw: replaces the old blocky renderer for every mindless titan
{const _da=drawAnimalPx;drawAnimalPx=function(e){if(!TTK.has(e.kind)||!e.colossus)return _da(e);
  const V=e.colossus?{spd:0.8}:tvarOf(e);const mv=isMov(e)||(e.colossus&&e.rum&&e.rum.mv);
  const atk=frame-(e.atkF||-99)<14;const st=e.jump>0&&!e.colossus?'jump':atk?'attack':mv?'move':'idle';
  const f=Math.floor((frame+e.id*3)/(mv?(V.spd>1.4?6:11):26))%2;const c=(e.colossus&&window.kbColSprite&&kbColSprite(e,st,f))||mindSprite(e,st,f);
  const worldH=e.colossus?(e.rumH||8):(e.tsz||2.4)*0.98;const sc=worldH*zoom/60;const [px,py0]=toS(e.x,e.y+0.3);const py=py0;
  if(zoom<2){ctx.fillStyle=e.colossus?'#ab977f':'#d8a880';const r=Math.max(2,worldH*zoom*0.18);ctx.fillRect(px-r/2,py-r*2.4,r,r*2.4);return;}
  const wet=height[tileI(e.x,e.y)]<SEA;let sink=0;if(e.colossus&&wet)sink=worldH*zoom*0.28;
  if(!wet)shadow(px,py,c.width*sc*0.34);
  const ph=(frame+e.id*7)*(V.spd>1.4?0.3:0.16);let bob=mv?Math.abs(Math.sin(ph))*sc*1.2:0,rot=mv?Math.sin(ph)*0.035:0;
  if(e.tvar==='lopsided'&&!e.colossus)rot+=0.18;if(e.jump>0&&!e.colossus)bob+=Math.sin(e.jump/22*Math.PI)*zoom*(V.leap?2.4:0.8);
  const flip=e.vx<0;ctx.save();
  let rise=1;if(e.colossus&&e.rum&&e.rum.rise<1)rise=e.rum.rise;
  if(rise<1||sink){ctx.beginPath();ctx.rect(px-c.width*sc,py-c.height*sc*2,c.width*sc*2,c.height*sc*2-sink+2);ctx.clip();}
  const yy=py-bob+sink+(1-rise)*c.height*sc;
  blit(c,px,yy,sc,flip,rot);
  if(frame-(e.hitF||-99)<6){ctx.globalAlpha=0.55;blit(whiteOf(c),px,yy,sc,flip,rot);ctx.globalAlpha=1;}
  if(e.colossus&&e.rum&&e.rum.fade>0){ctx.globalAlpha=Math.min(1,e.rum.fade/60);blit(whiteOf(c),px,yy,sc,flip,rot);ctx.globalAlpha=1;}
  ctx.restore();
  if(sink){ctx.strokeStyle='rgba(235,248,255,.75)';ctx.lineWidth=Math.max(1,zoom*0.12);ctx.beginPath();ctx.ellipse(px,py,c.width*sc*0.3+Math.sin(frame*0.2+e.id)*zoom*0.15,zoom*0.35,0,0,6.283);ctx.stroke();}
  const steamy=e.colossus||(e.hp<e.maxhp*0.5);
  if(FXS.fx&&steamy&&(frame+e.id)%(e.colossus?10:24)===0&&TSTEAM.length<TSTEAM_MAX)TSTEAM.push({x:e.x+rnd(-.5,.5),y:e.y-rnd(0.3,0.9)*worldH*0.8,vx:rnd(-.01,.01),vy:-0.035,t:0,life:e.colossus?45:30});
  if(e.colossus&&rise<1&&FXS.fx&&frame%3===0)amb.push({k:'dust',x:e.x+rnd(-1,1),y:e.y+0.2,vx:rnd(-.03,.03),vy:rnd(-.03,-.005),t:0,life:30});
  if(e.cmdT&&tickN<e.cmdUntil&&zoom>=4&&!e.colossus){ctx.fillStyle=e.cmdT.color||'#fff';ctx.fillRect(px-2,py-c.height*sc-6,4,4);}};}
// remember when a titan swung so the grab/slam pose shows; colossi shrug off almost all damage
{const _at=attack;attack=function(a,b,dmg){if(a&&TTK.has(a.kind))a.atkF=frame;if(b&&b.colossus)arguments[2]=dmg*0.02;return _at.apply(this,arguments);};}
// ---------- 2. the Rumbling: the Progenitor wakes a wall of colossi that flattens its enemies ----------
const RUM={on:false,T:null,P:null,G:[],foe:null,t:0};window.KBRUM=RUM;
// friends are never marched on or crushed: the same nation, its vassals/overlord, and its allies
const friendOf=(T,o)=>!!(T&&o&&(o===T||o.parent===T.id||T.parent===o.id||(T.allies&&T.allies.has(o.id))));
const atWar=(T,o)=>!!(T&&o&&T.wars&&T.wars.has(o.id));
function rumbleFoes(T){return tribes.filter(o=>!o.dead&&!friendOf(T,o)&&buildings.some(b=>!b.dead&&b.tribe===o));}
function centre(){const L=RUM.G.filter(g=>!g.dead);if(!L.length)return RUM.T?{x:RUM.T.hx,y:RUM.T.hy}:{x:W/2,y:H/2};return {x:L.reduce((a,g)=>a+g.x,0)/L.length,y:L.reduce((a,g)=>a+g.y,0)/L.length};}
function pickFoe(){const T=RUM.T;const L=rumbleFoes(T);if(!L.length)return null;const war=L.filter(o=>T.wars&&T.wars.has(o.id));const pool=war.length?war:L;const c=centre();
  return pool.sort((a,b)=>Math.hypot(a.hx-c.x,a.hy-c.y)-Math.hypot(b.hx-c.x,b.hy-c.y))[0];}
function startRumbling(P){const T=P.tribe;if(!T){toast('The Progenitor needs a kingdom');return;}
  if(RUM.on){stopRumbling('The Progenitor ended the Rumbling.');return;}
  if(!rumbleFoes(T).length){toast('There is no one left to march on');return;}
  if(!P.tf){try{transform(P,'the Rumbling');}catch(er){}}
  RUM.on=true;RUM.T=T;RUM.P=P;RUM.G=[];RUM.t=0;
  const n=LITE?16:24;const foe0=rumbleFoes(T).sort((a,b)=>Math.hypot(a.hx-T.hx,a.hy-T.hy)-Math.hypot(b.hx-T.hx,b.hy-T.hy))[0];
  const ang=Math.atan2(foe0.hy-T.hy,foe0.hx-T.hx),px=-Math.sin(ang),py=Math.cos(ang);
  for(let k=0;k<n;k++){const off=(k-(n-1)/2)*2.4,bx=T.hx+Math.cos(ang)*6+px*off,by=T.hy+Math.sin(ang)*6+py*off;
    const s=findTile(bx,by,6,i=>height[i]>=SEA,40)||{x:clamp(bx|0,1,W-2),y:clamp(by|0,1,H-2)};
    const g=spawn('abtitan',clamp(s.x+.5,1,W-2),clamp(s.y+.5,1,H-2),null,true);if(!g)continue;
    g.tvar='giant';g.colossus=1;g.name='Colossus';g.maxhp=g.hp=99999;g.cmdT=T;g.cmdUntil=1e12;g.rumH=rnd(7.2,8.8);g.vx=Math.cos(ang);
    g.rum={idx:k,off,ang,rise:0,mv:false,fade:0,delay:ri(0,60)};RUM.G.push(g);}
  RUM.foe=pickFoe();shake=Math.max(shake,10);try{boomFx(T.hx,T.hy,1);}catch(er){}
  onLog(`🏔️ ${P.name} began the Rumbling — ${RUM.G.length} colossi tear free of the earth and march on ${RUM.foe?RUM.foe.name:'the world'}!`,T.hx,T.hy,true);
  toast('The Rumbling has begun — use the tool again to stop it');}
function stopRumbling(msg){if(!RUM.on)return;RUM.on=false;for(const g of RUM.G)if(!g.dead&&g.rum&&!g.rum.fade)g.rum.fade=1;if(msg&&RUM.T)onLog('🏔️ '+msg,RUM.T.hx,RUM.T.hy,true);}
window.greatMarch=greatMarch=function(P){startRumbling(P);};
function trample(g){const T=RUM.T,R=1.9;
  for(const b of buildings){if(b.dead||friendOf(T,b.tribe))continue;if(Math.abs(b.x+.5-g.x)>R+0.5||Math.abs(b.y+.5-g.y)>R+0.5)continue;damageBuilding(b,900,null);}
  const hit=[];eachNear(g.x,g.y,R,o=>{if(o.dead||o===g||o.colossus||TTK.has(o.kind)||o===RUM.P)return;if(o.kind==='ship'){if(!friendOf(T,o.owner))hit.push(o);return;}
    // dragons keep the old rules: a bonded dragon is spared unless its rider's nation is the target or at war; a Targaryen dragon likewise
    if(o.kind==='dragon'){const R=o.rider&&!o.rider.dead?o.rider:null,RT=R&&R.tribe;if(RT&&(friendOf(T,RT)||(RT!==RUM.foe&&!atWar(T,RT))))return;hit.push(o);return;}
    if(o.tribe&&friendOf(T,o.tribe))return;
    // shifters only take damage when they are enemies (at war or the march's target), as before
    if(o.tf&&!(o.tribe===RUM.foe||enemyOf(RUM.P||g,o)))return;
    if(o.mountedDragon)return;hit.push(o);});
  for(const o of hit){if(o.dead)continue;if(o.tf){o.tf.hp=(o.tf.hp||0)-120;}else kill(o,'crushed in the Rumbling');}
  const x0=Math.max(0,(g.x-R)|0),x1=Math.min(W-1,(g.x+R)|0),y0=Math.max(0,(g.y-R)|0),y1=Math.min(H-1,(g.y+R)|0);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*W+x;if(trees[i]){trees[i]=0;markTile(i);}}}
function rumStep(g){const r=g.rum;
  if(r.fade>0){r.fade++;if(r.fade%6===0&&TSTEAM.length<TSTEAM_MAX)TSTEAM.push({x:g.x+rnd(-.6,.6),y:g.y-rnd(1,6),vx:rnd(-.01,.01),vy:-0.04,t:0,life:50});if(r.fade>70){g.colossus=0;kill(g,'crumbled into steam');}return;}
  if(r.delay>0){r.delay--;return;}
  if(r.rise<1){r.rise=Math.min(1,r.rise+0.009);if(r.rise>=1&&r.idx===0)shake=Math.max(shake,4);return;}
  const F=RUM.foe;if(!F){r.mv=false;return;}
  let tx=F.hx-Math.sin(r.ang)*r.off*0.55,ty=F.hy+Math.cos(r.ang)*r.off*0.55;
  if(r.crush||Math.hypot(F.hx-g.x,F.hy-g.y)<14){r.crush=1;if(!r.tb||r.tb.dead||(tickN+g.id)%40===0)r.tb=nearestBuilding(g.x,g.y,40,b=>b.tribe===F);if(r.tb){tx=r.tb.x+.5;ty=r.tb.y+.5;}}
  const dx=tx-g.x,dy=ty-g.y,d=Math.hypot(dx,dy);r.mv=d>0.4;
  if(r.mv){const sp=0.042;g.x=clamp(g.x+dx/d*sp,1,W-2);g.y=clamp(g.y+dy/d*sp,1,H-2);g.vx=dx;}
  if((tickN+g.id)%5===0)trample(g);
  if((tickN+g.id)%16===0&&FXS.fx)amb.push({k:'dust',x:g.x+rnd(-.6,.6),y:g.y+.2,vx:rnd(-.02,.02),vy:-0.01,t:0,life:24});}
{const _ma=monsterAI;monsterAI=function(e,s){if(e.colossus){if(!e.rum||!RUM.G.includes(e)){e.colossus=0;kill(e,'crumbled into steam');return;}rumStep(e);return;}return _ma(e,s);};}
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);try{if(RUM.on){RUM.t++;
    const P=RUM.P;if(!P||P.dead||(P.power!=='progenitor'&&P.power2!=='progenitor')){stopRumbling('The Progenitor fell — the colossi crumble into steam.');}
    else{if(P.tf){P.tf.calm=0;}
      if(RUM.t%30===0){const F=RUM.foe;if(!F||F.dead||!buildings.some(b=>!b.dead&&b.tribe===F)){if(F)onLog(`🏔️ The Rumbling flattened ${F.name}.`,F.hx,F.hy,true);RUM.foe=pickFoe();
          if(RUM.foe){const c=centre(),ang=Math.atan2(RUM.foe.hy-c.y,RUM.foe.hx-c.x);for(const g of RUM.G)if(g.rum){g.rum.ang=ang;g.rum.crush=0;g.rum.tb=null;}onLog(`🏔️ The colossi turn toward ${RUM.foe.name}.`,RUM.foe.hx,RUM.foe.hy,true);}
          else stopRumbling('Nothing is left standing. The colossi stop and crumble into steam.');}}
      if(RUM.t>YEAR*12)stopRumbling('The Rumbling has run its course.');
      if(RUM.t%4===0&&RUM.G.some(g=>!g.dead&&!farFromView(g)))shake=Math.max(shake,1.3);}}
  for(let i=RUM.G.length-1;i>=0;i--)if(RUM.G[i].dead)RUM.G.splice(i,1);if(!RUM.on&&!RUM.G.length){RUM.T=null;RUM.P=null;}
 }catch(er){}return r;};}
for(const g of Object.values(EXTRA))for(const t of g)if(t[0]==='tt_march'){t[1]='🏔️';t[2]='The Rumbling';t[3]='Needs a living Progenitor. A wall of colossi rises from the earth and marches over land and sea, flattening every enemy kingdom. Use it again to stop.';}
{const _u2=useTool2;useTool2=function(x,y,first){if(tool==='tt_march'){if(!first)return true;const P=holderOf('progenitor');if(!P){toast('Only a living Progenitor can start the Rumbling');return true;}startRumbling(P);return true;}return _u2(x,y,first);};}
{const _nw=newWorld;newWorld=function(){RUM.on=false;RUM.G=[];RUM.T=RUM.P=RUM.foe=null;return _nw.apply(this,arguments);};}
// ---------- 3. ships: phone-friendly helm — joystick, big buttons, tap-to-sail, camera follows ----------
const N=window.kbNaval;
const css=document.createElement('style');css.textContent=`
#kbHelm{position:fixed;left:0;right:0;bottom:0;z-index:70;display:none;padding:10px 12px calc(12px + env(safe-area-inset-bottom));
 background:linear-gradient(180deg,rgba(20,22,28,.88),rgba(14,15,20,.97));border-top:2px solid #c9a24a;box-shadow:0 -6px 24px #0009;
 font:600 14px system-ui,-apple-system,sans-serif;color:#f3e6c4;user-select:none;-webkit-user-select:none;touch-action:none}
body.kb-helm #kbHelm{display:block}body.kb-helm #dock,body.kb-helm #insp{display:none!important}
#kbHelm .top{display:flex;align-items:center;gap:10px;margin:0 auto 10px;max-width:560px}
#kbHelm .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}
#kbHelm .nm small{display:block;font-weight:500;font-size:12px;color:#c8b89a;overflow:hidden;text-overflow:ellipsis}
#kbHelm .hp{width:72px;height:8px;background:#000b;border-radius:4px;overflow:hidden;flex:none}#kbHelm .hp i{display:block;height:100%;background:#e8a040;transition:width .3s}
#kbHelm .x{flex:none;height:40px;white-space:nowrap;padding:0 14px;border-radius:20px;border:1px solid #8a3a2a;background:#5a1e16;color:#ffd8c8;font-weight:700;font-size:14px}
#kbHelm .row{display:flex;align-items:center;justify-content:space-between;gap:12px;max-width:560px;margin:0 auto}
#kbStick{position:relative;width:132px;height:132px;flex:none;border-radius:50%;background:radial-gradient(circle,#2f2c26 0,#1c1b18 70%);border:2px solid #6a5426;box-shadow:inset 0 0 18px #000;touch-action:none}
#kbStick:before{content:'N';position:absolute;top:4px;left:50%;transform:translateX(-50%);font-size:11px;color:#8a7650}
#kbStick .knob{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f0cf80,#b08430 60%,#6a4c18);
 box-shadow:0 3px 10px #000a;display:flex;align-items:center;justify-content:center;font-size:24px;pointer-events:none}
#kbHelm .acts{display:grid;grid-template-columns:repeat(2,minmax(64px,1fr));gap:8px;flex:1;max-width:260px}
#kbHelm .acts button{height:60px;border-radius:14px;border:1px solid #5a4a2a;background:#2c2a26;color:#f3e6c4;font-size:22px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
#kbHelm .acts button span{font-size:11px;font-weight:700;letter-spacing:.02em}
#kbHelm .acts button:active,#kbHelm .acts button.on{background:#6a5226;border-color:#c9a24a}
#kbHelm .acts .atk{background:#4a1c16;border-color:#9a3a26}
#kbHelm .hint{max-width:560px;margin:8px auto 0;text-align:center;font-size:12px;color:#b8a888;font-weight:500}
#kbShipBar{display:none!important}
.kbShipCmd{margin-top:8px;width:100%;min-height:48px;padding:10px;border-radius:12px;border:1px solid #c9a24a;background:#3a2f1a;color:#ffe3a0;font-weight:800;font-size:15px;cursor:pointer}
@media (min-width:900px){#kbHelm{left:50%;right:auto;bottom:150px;transform:translateX(-50%);width:520px;border:2px solid #c9a24a;border-radius:18px;padding:12px 14px}
 body.kb-helm #dock{display:block!important}}`;
document.head.appendChild(css);
const helm=document.createElement('div');helm.id='kbHelm';helm.innerHTML=`
 <div class="top"><div class="nm"><b></b><small></small></div><div class="hp"><i></i></div><button class="x" data-a="rel">✖ Leave</button></div>
 <div class="row"><div id="kbStick"><div class="knob">⚓</div></div>
  <div class="acts"><button class="atk" data-a="fire">🎯<span>Attack ship</span></button><button class="atk" data-a="shore">💥<span>Bombard</span></button>
   <button data-a="stop">⏹<span>Stop</span></button><button data-a="cam" class="on">🎥<span>Follow</span></button></div></div>
 <div class="hint">Drag the wheel to steer · or tap the water to sail there · tap an enemy ship to attack it</div>`;
document.body.appendChild(helm);
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
const sel=()=>{const s=N&&N.sel;return s&&!s.dead?s:null;};
function take(s){if(!s||s.dead||s.kind!=='ship')return;const o=sel();if(o&&o!==s)o.ctl=null;s.ctl=s.ctl||{x:s.x,y:s.y};N.sel=s;
  if(s.voyage){for(const h of ents)if(h.voyShip===s&&!h.embarked)h.voyShip=null;}
  tool='shipctl';selected=s;follow=true;document.body.classList.add('kb-helm');
  try{if(zoom<6)zoomTo(Math.min(9,Math.max(6,zoom)),VW/2,VH/2,s.x,s.y,true);}catch(er){}
  helm.querySelector('[data-a=cam]').classList.add('on');toast('⚓ You have the helm');}
function release(){const s=sel();if(s){s.ctl=null;toast('Ship returned to its nation');}N.sel=null;follow=false;document.body.classList.remove('kb-helm');if(tool==='shipctl')tool='inspect';try{buildTools();}catch(er){}}
function steer(dx,dy,len){const s=sel();if(!s||(!dx&&!dy))return;const n=Math.hypot(dx,dy);dx/=n;dy/=n;let x=s.x,y=s.y;const L=len||6;
  for(let k=L;k>=1;k-=0.5){const tx=s.x+dx*k,ty=s.y+dy*k,i=tileI(tx,ty);if(i>=0&&height[i]<SEA&&tempAt(i)>=0.12){x=tx;y=ty;break;}}
  s.ctl={x,y};}
function foreignShip(s,warOnly){const T=s.owner;return nearest(s.x,s.y,30,o=>!o.dead&&o.kind==='ship'&&o!==s&&o.owner&&o.owner!==T&&(!warOnly||(T&&T.wars.has(o.owner.id))));}
function act(a){const s=sel();if(a==='rel'){release();return;}if(!s)return;
  if(a==='fire'){let t=foreignShip(s,true);if(!t){t=foreignShip(s,false);if(t&&s.owner&&t.owner&&typeof declareWar==='function'){try{declareWar(s.owner,t.owner);}catch(er){}toast(`War! ${s.owner.name} attacks ${t.owner.name}`);}}
    if(t){s.ctl={target:t};if(!s.owner||!t.owner||s.owner.wars.has(t.owner.id))toast('🎯 Attacking '+(t.name||'a ship'));}else toast('No foreign ships nearby');}
  else if(a==='shore'){const T=s.owner;const b=nearestBuilding(s.x,s.y,30,b=>b.tribe&&b.tribe!==T&&(!T||T.wars.has(b.tribe.id)));if(b){s.ctl={target:b};toast('💥 Bombarding '+b.tribe.name);}else toast('No enemy town in reach — your nation must be at war');}
  else if(a==='stop'){s.ctl={x:s.x,y:s.y};toast('⏹ Holding position');}
  else if(a==='cam'){follow=!follow;selected=s;helm.querySelector('[data-a=cam]').classList.toggle('on',follow);}}
helm.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation();act(b.dataset.a);}));
['pointerdown','pointermove','pointerup','touchstart','touchmove','wheel','mousedown'].forEach(t=>helm.addEventListener(t,ev=>ev.stopPropagation(),{passive:true}));
// joystick
const stick=helm.querySelector('#kbStick'),knob=stick.querySelector('.knob');let sdir=null,sTimer=null,pid=null;
function stickAt(ev){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=ev.clientX-cx,dy=ev.clientY-cy;const m=Math.hypot(dx,dy),R=r.width/2-24;
  if(m>R){dx*=R/m;dy*=R/m;}knob.style.transform=`translate(${dx}px,${dy}px)`;sdir=m>10?[dx,dy,Math.min(1,m/R)]:null;if(sdir)steer(sdir[0],sdir[1],3+sdir[2]*5);}
stick.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();pid=ev.pointerId;try{stick.setPointerCapture(pid);}catch(er){}stickAt(ev);clearInterval(sTimer);sTimer=setInterval(()=>{if(sdir)steer(sdir[0],sdir[1],3+sdir[2]*5);},250);});
stick.addEventListener('pointermove',ev=>{if(ev.pointerId!==pid)return;ev.preventDefault();stickAt(ev);});
const stickEnd=ev=>{if(ev&&ev.pointerId!==pid)return;pid=null;clearInterval(sTimer);sTimer=null;sdir=null;knob.style.transform='';};
stick.addEventListener('pointerup',stickEnd);stick.addEventListener('pointercancel',stickEnd);
// keyboard (computer)
const KD={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};const held=new Set();
const heldDir=()=>{let dx=0,dy=0;for(const c of held){dx+=KD[c][0];dy+=KD[c][1];}return [Math.sign(dx),Math.sign(dy)];};
window.addEventListener('keydown',ev=>{if(!sel())return;const t=ev.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
  if(KD[ev.code]){ev.preventDefault();ev.stopImmediatePropagation();held.add(ev.code);steer(...heldDir());return;}
  if(ev.code==='Space'){ev.preventDefault();ev.stopImmediatePropagation();act('fire');}else if(ev.code==='KeyB'){ev.stopImmediatePropagation();act('shore');}
  else if(ev.code==='KeyF'){ev.stopImmediatePropagation();act('cam');}else if(ev.code==='Escape'){ev.stopImmediatePropagation();release();}},true);
window.addEventListener('keyup',ev=>{held.delete(ev.code);},true);
if(!isTouch)helm.querySelector('.hint').textContent='Drag the wheel or use WASD / arrows to steer · Space attacks · B bombards · Esc leaves · click water to sail there';
setInterval(()=>{const s=sel();if(!s){if(document.body.classList.contains('kb-helm')){document.body.classList.remove('kb-helm');N.sel=null;}held.clear();return;}
  document.body.classList.add('kb-helm');
  helm.querySelector('.nm b').textContent='⚓ '+(s.name||'Ship');
  const c=s.ctl||{};const job=c.target?(c.target.type?'💥 Bombarding '+(c.target.tribe?c.target.tribe.name:''):'🎯 Chasing '+(c.target.name||'a ship')):(c.x!=null&&Math.hypot(c.x-s.x,c.y-s.y)>0.8?'⛵ Sailing':'⚓ Holding');
  helm.querySelector('.nm small').textContent=(s.owner?s.owner.name+' · ':'')+job;helm.querySelector('.hp i').style.width=Math.max(0,Math.round(s.hp/s.maxhp*100))+'%';
  if(held.size){const [dx,dy]=heldDir();steer(dx,dy);}},250);
// easier to pick a ship with a finger: tap anywhere near one while the ship tool is on
{const _u2=useTool2;useTool2=function(x,y,first){if(tool==='shipctl'&&first){const r=Math.max(1.8,26/zoom);const cur=sel();
    const sh=nearest(x,y,r,o=>!o.dead&&o.kind==='ship'&&o!==cur);
    if(sh&&(!cur||!cur.owner||sh.owner===cur.owner)){take(sh);return true;}
    if(sh&&cur){if(cur.owner&&sh.owner&&!cur.owner.wars.has(sh.owner.id)&&typeof declareWar==='function'){try{declareWar(cur.owner,sh.owner);}catch(er){}toast(`War! ${cur.owner.name} attacks ${sh.owner.name}`);}else toast('🎯 Attacking '+(sh.name||'a ship'));cur.ctl={target:sh};return true;}
    if(cur&&!sh&&Math.hypot(cur.x-x,cur.y-y)<r)return true;}
  const res=_u2(x,y,first);if(tool==='shipctl'&&first){const s=sel();if(s&&!document.body.classList.contains('kb-helm'))take(s);}return res;};}
// a big "Take the helm" button on every ship's info panel
{const _ui=updateInspector;updateInspector=function(force){const r=_ui.apply(this,arguments);try{const e=selected,I=$('insp');if(e&&!e.dead&&e.kind==='ship'&&I&&!I.querySelector('.kbShipCmd')&&sel()!==e){
    const b=document.createElement('button');b.className='kbShipCmd';b.textContent='⚓ Take the helm';
    b.onclick=ev=>{ev.stopPropagation();take(e);};I.appendChild(b);}}catch(er){}return r;};}

// touch: in ship mode one finger pans the map, a quick tap gives the order (the base game ignores taps shorter than 90ms)
{let st=null;
 cv.addEventListener('pointerdown',ev=>{if(tool!=='shipctl'||!started||ev.button!==0)return;st={id:ev.pointerId,x:ev.clientX,y:ev.clientY,multi:pointers.size>0};tool='inspect';st.swap=true;},true);
 cv.addEventListener('pointerdown',()=>{if(st&&st.swap){tool='shipctl';st.swap=false;}});
 const upCap=ev=>{if(!st||ev.pointerId!==st.id)return;const moved=Math.hypot(ev.clientX-st.x,ev.clientY-st.y)>10||st.multi||pointers.size>1;const s0=st;st=null;
   if(ev.type==='pointerup'&&!moved&&tool==='shipctl'){ev.stopImmediatePropagation();pointers.delete(ev.pointerId);if(pointers.size<2)pinch=null;drag=null;
     const t=screenTile(ev.clientX,ev.clientY);useTool2(t.x,t.y,true);
     try{addFx({type:'ripplemark',x:t.x,y:t.y,life:20});}catch(er){}}};
 cv.addEventListener('pointerup',upCap,true);cv.addEventListener('pointercancel',upCap,true);}
N.take=take;N.release=release;N.steer=steer;N.act=act;
}catch(err){console.warn('[KB] pass F',err);}})();

// ================= NAVAL OVERHAUL: sea routes, explorer & colony ships, warships, ship command =================
(function(){try{
const deepW=i=>i>=0&&i<W*H&&height[i]<SEA&&tempAt(i)>=0.12;
const deepWade=i=>i>=0&&i<W*H&&height[i]<SEA-0.055&&tempAt(i)>=0.12;
const landT=i=>i>=0&&i<W*H&&height[i]>=SEA;
// ---------- 1. sea routes: ships find their way around coasts instead of getting stuck ----------
let RP=null,RQ=null;
function nearW(x,y,r){x=x|0;y=y|0;for(let d=0;d<=(r||5);d++)for(let dy=-d;dy<=d;dy++)for(let dx=-d;dx<=d;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==d)continue;const xx=x+dx,yy=y+dy;if(xx<1||yy<1||xx>=W-1||yy>=H-1)continue;const i=yy*W+xx;if(deepW(i))return i;}return -1;}
function seaRoute(sx,sy,tx,ty){const N=W*H;if(!RP||RP.length!==N){RP=new Int32Array(N);RQ=new Int32Array(N);}
  const s=nearW(sx,sy,4),t=nearW(tx,ty,6);if(s<0||t<0)return null;RP.fill(-1);RP[t]=t;let h=0,q=0;RQ[q++]=t;let found=false;
  const D=[1,-1,W,-W];
  while(h<q){const c=RQ[h++];if(c===s){found=true;break;}for(const d of D){const n=c+d;if(n<0||n>=N||RP[n]>=0||!deepW(n))continue;if(d!==1&&d!==-1&&d!==W&&d!==-W){if(!deepW(c+(d>0?(d===W+1||d===W-1?W:-W):-W))&&false)continue;}RP[n]=c;RQ[q++]=n;}}
  if(!found)return null;const out=[];let c=s,k=0;while(c!==t){c=RP[c];if(++k%2===0||c===t)out.push({x:c%W+.5,y:((c/W)|0)+.5});if(k>N)break;}return out;}
const _mt=moveToward;moveToward=function(e,tx,ty,m){if(e&&e.kind==='ship'&&!e.dead){const d=Math.hypot(tx-e.x,ty-e.y);
  if(d>3.5){const key=(tx|0)+','+(ty|0);if((tickN+e.id)%60===0){const mv=Math.hypot(e.x-(e._px||0),e.y-(e._py||0));e._px=e.x;e._py=e.y;if(mv<0.8)e._stk=(e._stk||0)+1;else e._stk=0;}
    if(e._rk!==key||(e._stk>=2&&tickN-(e._rt||0)>60)||(!e._route&&tickN-(e._rt||0)>200)){e._stk=0;e._rk=key;e._rt=tickN;e._route=seaRoute(e.x,e.y,tx,ty);e._ri=0;e.stuck=0;}
    const R=e._route;if(R&&R.length){while(e._ri<R.length-1&&Math.hypot(R[e._ri].x-e.x,R[e._ri].y-e.y)<1.3)e._ri++;const wp=R[e._ri];_mt(e,wp.x,wp.y,m);return false;}}}
  return _mt.apply(this,arguments);};
// ---------- 2. no more one-person boats: people stay on land unless aboard a ship ----------
const _wk=walkable;walkable=function(e,x,y){if(e&&e.kind==='human'&&e.tribe&&!e.embarked&&!e.tf){if(x<0||y<0||x>=W||y>=H)return false;if(deepWade((y|0)*W+(x|0)))return false;}return _wk.apply(this,arguments);};
inBoat=function(){return false;};
{const _mf=mkFish;mkFish=function(h){const t=_mf(h);if(t&&t.boat)return mkShoreFish(h);return t;};}
// ---------- 3. voyages: settlers and travellers cross the sea aboard ships ----------
const VOY=[];window.KBVOY=VOY;
function needsSea(x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0));let w=0;for(let k=0;k<=n;k++){if(deepWade(tileI(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n))){if(++w>=3)return true;}else w=0;}return false;}
function coastLanding(x,y,r){let best=null,bd=1e9;x=x|0;y=y|0;r=r||30;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const xx=x+dx,yy=y+dy;if(xx<1||yy<1||xx>=W-1||yy>=H-1)continue;const i=yy*W+xx;if(!landT(i))continue;
  let wi=-1;for(const n of [i-1,i+1,i-W,i+W])if(deepW(n)){wi=n;break;}if(wi<0)continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best={lx:xx+.5,ly:yy+.5,wx:wi%W+.5,wy:((wi/W)|0)+.5};}}return best;}
function voyDest(h){const t=h.task;if(!t)return null;if(t.type==='migrate')return {x:t.x,y:t.y};if(t.type==='war'&&t.O&&!t.O.dead)return {x:t.O.hx,y:t.O.hy};return null;}
function seaComp(wi){const N=W*H,m=new Uint8Array(N),q=new Int32Array(N);let h=0,n=0;m[wi]=1;q[n++]=wi;while(h<n){const c=q[h++];for(const d of [1,-1,W,-W]){const k=c+d;if(k<0||k>=N||m[k]||!deepW(k))continue;m[k]=1;q[n++]=k;}}return m;}
function coastIn(x,y,r,m){let best=null,bd=1e9;x=x|0;y=y|0;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const xx=x+dx,yy=y+dy;if(xx<1||yy<1||xx>=W-1||yy>=H-1)continue;const i=yy*W+xx;if(!landT(i))continue;let wi=-1;for(const n of [i-1,i+1,i-W,i+W])if(n>=0&&n<W*H&&m[n]){wi=n;break;}if(wi<0)continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best={lx:xx+.5,ly:yy+.5,wx:wi%W+.5,wy:((wi/W)|0)+.5};}}return best;}
function newVoyageShip(T,from,dest,why){const land=coastLanding(dest.x,dest.y,30);if(!land)return null;const m=seaComp(tileI(land.wx,land.wy));const st=coastIn(from.x,from.y,40,m);if(!st)return null;
  const dock=(T.lists&&T.lists.dock||[]).find(d=>!d.dead);let sx=st.wx,sy=st.wy;
  const s=spawn('ship',sx,sy,null,true);if(!s)return null;s.owner=T;s.dock=dock||null;s.name=`${T.name} ${why==='war'?'troop ship':why==='colony'?'colony ship':'passenger ship'}`;
  s.voyage={phase:'load',bx:st.lx,by:st.ly,wx:st.wx,wy:st.wy,dx:land.wx,dy:land.wy,lx:land.lx,ly:land.ly,dest,pax:[],want:[],wait:0,why};VOY.push(s);return s;}
function assignVoyage(h,dest){const T=h.tribe;if(!T)return;let s=VOY.find(v=>!v.dead&&v.voyage&&v.voyage.phase==='load'&&v.owner&&(v.owner===T||v.owner.id===T.parent||T.id===v.owner.parent)&&Math.hypot(v.voyage.dest.x-dest.x,v.voyage.dest.y-dest.y)<18&&Math.hypot(v.voyage.bx-h.x,v.voyage.by-h.y)<45);
  if(!s){const owner=T.parent!=null&&tribeById.get(T.parent)&&!tribeById.get(T.parent).dead&&Math.hypot(tribeById.get(T.parent).hx-h.x,tribeById.get(T.parent).hy-h.y)<30?tribeById.get(T.parent):T;
    s=newVoyageShip(owner,{x:h.x,y:h.y},dest,h.task&&h.task.type==='war'?'war':T.parent!=null?'colony':'travel');
    if(s){const nm=T.parent!=null?`🚢 Settlers of ${T.name} set out by ship to cross the sea.`:`⛵ A ship of ${owner.name} is gathering passengers to cross the sea.`;onLog(nm,s.x,s.y,false);}}
  if(s){if(!s.voyage.want.includes(h))s.voyage.want.push(h);h.voyShip=s;}}
{const _hu=humanUpdate;humanUpdate=function(h){
  if(h&&!h.dead&&h.voyShip){const s=h.voyShip,v=s.voyage;
    if(s.dead||!v){h.voyShip=null;h.embarked=false;}
    else if(h.embarked){h.x=s.x;h.y=s.y;return;}
    else if(v.phase==='load'){if(moveToward(h,v.bx,v.by)||Math.hypot(v.bx-h.x,v.by-h.y)<1.3){h.embarked=true;h.x=s.x;h.y=s.y;if(!v.pax.includes(h))v.pax.push(h);}return;}
    else{h.voyShip=null;}}
  return _hu.apply(this,arguments);};}
function voyageStep(s){const v=s.voyage,T=s.owner;s.spd=SP.ship.spd*(1+((T&&T.era)||2)*0.1);if(s.cd>0)s.cd--;
  v.want=v.want.filter(h=>h&&!h.dead&&h.voyShip===s);v.pax=v.pax.filter(h=>h&&!h.dead&&h.embarked&&h.voyShip===s);
  if(v.phase==='load'){v.wait++;moveToward(s,v.wx,v.wy,0.6);const waiting=v.want.filter(h=>!h.embarked).length;
    if((v.pax.length&&waiting===0&&v.wait>30)||(v.wait>500&&v.pax.length)){v.phase='sail';v.t=0;onLog(`🚢 ${s.name} set sail with ${v.pax.length} aboard.`,s.x,s.y,false);}
    else if(v.wait>700){for(const h of v.want)h.voyShip=null;s.voyage=null;if(!s.dock)kill(s,'dismantled for timber');}return;}
  if(v.phase==='sail'){v.t++;if(moveToward(s,v.dx,v.dy,1.25)||Math.hypot(v.dx-s.x,v.dy-s.y)<1.2||v.t>4500){
      let n=0;for(const h of v.pax){h.embarked=false;h.voyShip=null;h.x=clamp(v.lx+((n%3)-1)*0.5,1,W-2);h.y=clamp(v.ly+((n/3|0)%3-1)*0.5,1,H-2);h.dec=1;n++;}
      onLog(`⚓ ${s.name} landed ${v.pax.length} people on a new shore.`,s.x,s.y,false);v.pax=[];
      if(s.dock&&!s.dock.dead){v.phase='home';v.t=0;}else{const NT=v.why==='colony'&&T?null:null;const near=tribes.find(o=>!o.dead&&Math.hypot(o.hx-v.lx,o.hy-v.ly)<20);if(near)near.wood=(near.wood||0)+15;kill(s,'dismantled to build the first houses');}}return;}
  if(v.phase==='home'){v.t++;const b=waterNear(s.dock.x,s.dock.y,3)||{x:s.x,y:s.y};if(moveToward(s,b.x,b.y,1.2)||v.t>4000)s.voyage=null;return;}}
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);try{
  if(tickN%15===0){for(const h of ents){if(h.dead||h.kind!=='human'||!h.tribe||h.embarked||h.voyShip||h.transportShip||h._transportShip)continue;const dest=voyDest(h);if(!dest)continue;
      if(h.task.type==='war'&&ents.some(s=>!s.dead&&s.kind==='ship'&&s.warTransport&&s.owner===h.tribe&&s.phase==='load'))continue;
      if(needsSea(h.x,h.y,dest.x,dest.y))assignVoyage(h,dest);}}
  // anyone left standing in deep water is brought to the nearest shore
  if(tickN%40===0)for(const h of ents){if(h.dead||h.kind!=='human'||h.embarked||h.tf)continue;const i=tileI(h.x,h.y);if(!deepWade(i))continue;const s=findTile(h.x,h.y,14,j=>landT(j),80);if(s){h.x=s.x+.5;h.y=s.y+.5;h.task=null;}}
  for(let i=VOY.length-1;i>=0;i--)if(VOY[i].dead||!VOY[i].voyage)VOY.splice(i,1);
 }catch(er){}return r;};}
// ---------- 4. explorers: trade ships sail far, discover nations and promising land for colonies ----------
function exploreStep(s){const T=s.owner,x=s.explore;x.t++;
  if((tickN+s.id)%30===0){for(const O of tribes){if(O===T||O.dead||Math.hypot(O.hx-s.x,O.hy-s.y)>26)continue;T.disc2=T.disc2||new Set();if(T.disc2.has(O.id))continue;T.disc2.add(O.id);
      if(!T.wars.has(O.id)){T.traded.add(O.id);O.traded&&O.traded.add(T.id);T.rel[O.id]=(T.rel[O.id]||0)+5;}onLog(`🧭 Explorers of ${T.name} discovered ${O.name} across the sea${T.wars.has(O.id)?'':' and opened trade'}.`,s.x,s.y,false);}
    if(!T.colonySpot&&T.pop>=16&&T.era>=2&&chance(0.3)){const sp=findTile(s.x,s.y,14,(i,xx,yy)=>{const b=biome(i);if(!isGreen(b)||!okBuild(i))return false;for(const O of tribes)if(!O.dead&&Math.hypot(O.hx-xx,O.hy-yy)<22)return false;return Math.hypot(xx-T.hx,yy-T.hy)>28;},60);
      if(sp){T.colonySpot={x:sp.x,y:sp.y};onLog(`🧭 Explorers of ${T.name} found fertile, empty land across the sea.`,sp.x,sp.y,true);}}}
  if(moveToward(s,x.x,x.y,1.3)||x.t>3500){if(!x.back){x.back=true;x.t=0;const b=s.dock&&!s.dock.dead?waterNear(s.dock.x,s.dock.y,3):null;if(b){x.x=b.x;x.y=b.y;}else s.explore=null;}else s.explore=null;}}
function foundOverseas(T){const sp=T.colonySpot;T.colonySpot=null;if(!sp||T.dead)return;const ad=T.members.filter(m=>m.kind==='human'&&m.adult&&m!==T.chief&&!m.dead&&!m.embarked);if(ad.length<10)return;
  for(const O of tribes)if(!O.dead&&Math.hypot(O.hx-sp.x,O.hy-sp.y)<20)return;
  for(let i=ad.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const t=ad[i];ad[i]=ad[j];ad[j]=t;}const st=ad.slice(0,6);
  const NT=makeTribe(sp.x,sp.y,T.era,T.tech*0.92);NT.race=T.race;NT.gov=T.gov;NT.parent=T.id;NT.rel[T.id]=50;T.rel[NT.id]=50;NT.known=T.known.slice();NT.disc=T.disc;
  NT.food=Math.min(40,T.food*0.3);T.food-=NT.food;NT.wood=14;
  for(const s of st){s.tribe=NT;s.task={type:'migrate',x:sp.x,y:sp.y};s.carry=null;think(s,`We sail across the sea to found ${NT.name}!`);}
  try{beginReign(NT,st[0],'led the voyage');}catch(er){}onLog(`🌊 ${T.name} sent colonists across the sea to found ${NT.name}.`,T.hx,T.hy,true);}
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);try{if(tickN%400===0)for(const T of tribes){if(!T.dead&&T.colonySpot&&T.pop>=16&&chance(0.5))foundOverseas(T);}}catch(er){}return r;};}
// ---------- 5. warships ----------
const isWar=s=>s&&!s.dead&&s.owner&&!s.owner.dead&&s.owner.wars&&s.owner.wars.size&&!s.voyage&&!s.warTransport;
const SHOTS=[],PUFFS=[],SINK=[];
function fireAt(s,tx,ty,target,dmg){const T=s.owner,era=T.era||2;s._fireF=frame;s._fireSide=(tx>s.x?1:-1);s.vx=tx>s.x?0.01:-0.01;
  const miss=target&&chance(target.kind==='ship'?0.25:0.15);const ex=miss?tx+rnd(-1.2,1.2):tx,ey=miss?ty+rnd(-1.2,1.2):ty;
  SHOTS.push({x:s.x,y:s.y-0.3,x0:s.x,y0:s.y-0.3,tx:ex,ty:ey,t:0,life:Math.max(10,Math.round(Math.hypot(ex-s.x,ey-s.y)*3)),kind:era<=3?'arrow':era>=6?'shell':'ball',target:miss?null:target,dmg,src:`a ${T.name} warship`});
  for(let k=0;k<4;k++)PUFFS.push({x:s.x+s._fireSide*0.5,y:s.y-0.2,vx:s._fireSide*rnd(0.01,0.03),vy:rnd(-0.02,0),t:0,life:30,c:'#d8d4cc',r:0.25});}
function warStep(s){const T=s.owner;s.wcd=s.wcd||0;if(s.wcd>0)s.wcd--;const era=T.era||2,range=era>=6?9:era>=4?7:5,dmg=era>=6?45:era>=4?28:14;
  let foe=s.wfoe;if(!foe||foe.dead||(tickN+s.id)%40===0){foe=nearest(s.x,s.y,22,o=>!o.dead&&o.kind==='ship'&&o.owner&&o.owner!==T&&T.wars.has(o.owner.id));s.wfoe=foe;}
  if(foe){const d=Math.hypot(foe.x-s.x,foe.y-s.y);if(d>range*0.8)moveToward(s,foe.x,foe.y,1.2);if(d<=range&&s.wcd<=0){s.wcd=era>=6?28:era>=4?40:34;fireAt(s,foe.x,foe.y,foe,dmg);}return true;}
  // shore bombardment
  const b=buildings.find(b=>!b.dead&&b.tribe&&T.wars.has(b.tribe.id)&&Math.hypot(b.x+.5-s.x,b.y+.5-s.y)<range);
  if(b&&s.wcd<=0){s.wcd=50;fireAt(s,b.x+.5,b.y+.5,b,dmg*0.8);return true;}
  const foeT=tribes.find(o=>!o.dead&&T.wars.has(o.id)&&o.lists.dock&&o.lists.dock.length);
  if(foeT&&(s.id+tickN)%3===0){const c=foeT.lists.dock.find(d=>!d.dead);if(c){const w=waterNear(c.x,c.y,4);if(w&&Math.hypot(w.x-s.x,w.y-s.y)>3){moveToward(s,w.x,w.y,1);return true;}}}
  return false;}
{const _r=render;render=function(){_r.apply(this,arguments);try{
  for(const p of SHOTS){p.t++;const k=p.t/p.life,x=p.x0+(p.tx-p.x0)*k,y=p.y0+(p.ty-p.y0)*k-Math.sin(k*Math.PI)*(p.kind==='shell'?0.6:1.4);const [sx,sy]=toS(x,y),z=Math.max(1.5,zoom*0.16);
    const [gx,gy]=toS(x,p.y0+(p.ty-p.y0)*k);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(gx-z/2,gy,z,z/2);
    if(p.kind==='arrow'){ctx.strokeStyle='#4a3420';ctx.lineWidth=Math.max(1,zoom*0.06);ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-(p.tx-p.x0)/p.life*zoom*2,sy-(p.ty-p.y0)/p.life*zoom*2);ctx.stroke();}
    else{ctx.fillStyle=p.kind==='shell'?'#ffcf60':'#222';ctx.beginPath();ctx.arc(sx,sy,z,0,6.283);ctx.fill();if(p.kind==='shell'){ctx.fillStyle='rgba(255,180,80,.4)';ctx.beginPath();ctx.arc(sx,sy,z*2,0,6.283);ctx.fill();}}
    if(p.t>=p.life){const i=tileI(p.tx,p.ty),wet=deepW(i);
      if(p.target&&!p.target.dead){if(p.target.type)damageBuilding(p.target,p.dmg,null);else{p.target.hit=1;attack({fake:true,name:p.src,x:p.x0,y:p.y0},p.target,p.dmg);}}
      if(wet&&!p.target){for(let k2=0;k2<6;k2++)PUFFS.push({x:p.tx,y:p.ty,vx:rnd(-0.03,0.03),vy:rnd(-0.06,-0.02),t:0,life:22,c:'#e8f4ff',r:0.15});PUFFS.push({x:p.tx,y:p.ty,ring:1,t:0,life:24});}
      else{PUFFS.push({x:p.tx,y:p.ty,boom:1,t:0,life:16});for(let k2=0;k2<5;k2++)PUFFS.push({x:p.tx,y:p.ty,vx:rnd(-0.02,0.02),vy:rnd(-0.03,-0.01),t:0,life:40,c:'#5a5450',r:0.3});}}}
  for(let i=SHOTS.length-1;i>=0;i--)if(SHOTS[i].t>=SHOTS[i].life)SHOTS.splice(i,1);
  for(const p of PUFFS){p.t++;const [sx,sy]=toS(p.x,p.y),a=1-p.t/p.life;
    if(p.ring){ctx.strokeStyle=`rgba(255,255,255,${a*0.8})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(sx,sy,zoom*(0.2+p.t/p.life*0.8),zoom*(0.1+p.t/p.life*0.4),0,0,6.283);ctx.stroke();continue;}
    if(p.boom){ctx.fillStyle=`rgba(255,${180-p.t*6},60,${a})`;ctx.beginPath();ctx.arc(sx,sy,zoom*(0.25+p.t/p.life*0.6),0,6.283);ctx.fill();continue;}
    p.x+=p.vx;p.y+=p.vy;ctx.globalAlpha=a*0.8;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(sx,sy,zoom*(p.r+p.t/p.life*0.25),0,6.283);ctx.fill();ctx.globalAlpha=1;}
  for(let i=PUFFS.length-1;i>=0;i--)if(PUFFS[i].t>=PUFFS[i].life)PUFFS.splice(i,1);if(PUFFS.length>300)PUFFS.splice(0,PUFFS.length-300);
  for(const k of SINK){k.t++;const [px,py]=toS(k.x,k.y+0.4),s=zoom/ART,f=k.t/k.life;ctx.save();ctx.beginPath();ctx.rect(px-60*s,py-60*s,120*s,60*s+s*2);ctx.clip();
    ctx.globalAlpha=1-f*0.6;blit(k.c,px,py+f*k.c.height*s*1.1,s,k.flip,(k.flip?-1:1)*f*0.6);ctx.restore();ctx.globalAlpha=1;
    if(k.t%6===0)PUFFS.push({x:k.x+rnd(-.4,.4),y:k.y+rnd(0,.3),vx:0,vy:-0.01,t:0,life:20,c:'#cfe8ff',r:0.08});}
  for(let i=SINK.length-1;i>=0;i--)if(SINK[i].t>=SINK[i].life)SINK.splice(i,1);
 }catch(er){}};}
{const _k=kill;kill=function(e,cause){if(e&&!e.dead&&e.kind==='ship'){try{const T=e.owner;SINK.push({x:e.x,y:e.y,c:shipSprite((T&&T.era)||3,T?T.hue:30,0),flip:e.vx<0,t:0,life:90});
    for(const h of ents)if(!h.dead&&h.voyShip===e){h.voyShip=null;h.embarked=false;const s=findTile(e.x,e.y,10,j=>landT(j),60);if(s&&chance(0.6)){h.x=s.x+.5;h.y=s.y+.5;think(h,'Our ship sank… I swam ashore!');}else kill(h,'drowned when the ship sank');}
    if(SHIPSEL===e)SHIPSEL=null;}catch(er){}}return _k.apply(this,arguments);};}
// war banners, gun ports, deck fire when damaged, muzzle flash
{const _ds=drawShipPx;drawShipPx=function(e){_ds.apply(this,arguments);try{if(zoom<3)return;const [px,py]=toS(e.x,e.y+0.4),s=zoom/ART,T=e.owner;
  if(isWar(e)||e.ctl){ctx.fillStyle='#14161a';for(const dx of [-3,-1,1,3])ctx.fillRect(px+dx*s-0.5*s,py-2.2*s,1.1*s,1.1*s);
    const wave=Math.sin(frame*0.2+e.id)*s;ctx.fillStyle='#c0282a';ctx.beginPath();ctx.moveTo(px,py-15*s);ctx.lineTo(px+6*s,py-14*s+wave);ctx.lineTo(px,py-12.5*s);ctx.fill();}
  if(e._fireF!=null&&frame-e._fireF<6){const fx=px+(e._fireSide||1)*5*s,fy=py-2*s;ctx.fillStyle='rgba(255,220,120,.95)';ctx.beginPath();ctx.arc(fx,fy,Math.max(2,2.5*s*(1-(frame-e._fireF)/6)),0,6.283);ctx.fill();}
  if(e.hp<e.maxhp*0.5&&FXS.fx){const fl=(frame+e.id)%6<3;ctx.fillStyle=fl?'#ff8a2a':'#ffd060';ctx.fillRect(px-1*s,py-5*s,1.6*s,2*s);if((frame+e.id)%9===0)PUFFS.push({x:e.x,y:e.y-0.6,vx:0.005,vy:-0.02,t:0,life:45,c:'#4a4440',r:0.2});}
  if(e===SHIPSEL||e.ctl){ctx.strokeStyle=e===SHIPSEL?'#ffd27a':'rgba(255,210,122,.5)';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.beginPath();ctx.ellipse(px,py,9*s,3.6*s,0,0,6.283);ctx.stroke();
    if(e.ctl&&e.ctl.x!=null){const [ox,oy]=toS(e.ctl.x,e.ctl.y);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(ox,oy);ctx.stroke();}ctx.setLineDash([]);
    const w=14*s;ctx.fillStyle='#000a';ctx.fillRect(px-w/2-1,py-18*s,w+2,4);ctx.fillStyle='#e8a040';ctx.fillRect(px-w/2,py-18*s+1,w*Math.max(0,e.hp/e.maxhp),2);}
  if(e.voyage&&e.voyage.pax&&e.voyage.pax.length&&zoom>=5){ctx.font=`700 ${Math.round(Math.max(9,zoom*0.7))}px Pixelify Sans,sans-serif`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=3;const t=`👥 ${e.voyage.pax.length}`;ctx.strokeText(t,px,py-17*s);ctx.fillText(t,px,py-17*s);}
 }catch(er){}};}
// ---------- 6. you can command ships ----------
var SHIPSEL=null;
function cmdStep(s){const c=s.ctl,T=s.owner;s.wcd=s.wcd||0;if(s.wcd>0)s.wcd--;const era=(T&&T.era)||2,range=era>=6?9:era>=4?7:5,dmg=era>=6?45:era>=4?28:14;
  if(c.target){const t=c.target;if(t.dead){c.target=null;c.x=s.x;c.y=s.y;toast('Target destroyed');return;}const tx=t.type?t.x+.5:t.x,ty=t.type?t.y+.5:t.y,d=Math.hypot(tx-s.x,ty-s.y);
    if(d>range*0.8)moveToward(s,tx,ty,1.3);if(d<=range&&s.wcd<=0){s.wcd=era>=6?26:36;fireAt(s,tx,ty,t,dmg);}return;}
  if(c.x!=null&&Math.hypot(c.x-s.x,c.y-s.y)>0.6)moveToward(s,c.x,c.y,1.3);
  // a commanded ship still defends itself
  if(T&&T.wars&&T.wars.size&&s.wcd<=0){const f=nearest(s.x,s.y,range,o=>!o.dead&&o.kind==='ship'&&o.owner&&T.wars.has(o.owner.id));if(f){s.wcd=40;fireAt(s,f.x,f.y,f,dmg);}}}
{const _su=shipUpdate;shipUpdate=function(e){if(!e||e.dead)return;try{
    if(e.ctl){e.spd=SP.ship.spd*(1+((e.owner&&e.owner.era)||2)*0.1);cmdStep(e);if(e.cd>0)e.cd--;return;}
    if(e.voyage){voyageStep(e);return;}
    if(!e.warTransport&&e.owner&&!e.owner.dead){if(isWar(e)&&e.owner.era>=1&&warStep(e))return;
      if(e.explore){exploreStep(e);return;}
      if(!e.task&&!e.owner.wars.size&&e.owner.era>=2&&chance(0.08)&&(e.btype!=='fishing'||chance(0.2))){let g=null;for(let k=0;k<10&&!g;k++){const x=ri(4,W-5),y=ri(4,H-5),i=y*W+x;if(deepW(i)&&Math.hypot(x-e.x,y-e.y)>35)g={x:x+.5,y:y+.5};}
        if(g){e.explore={x:g.x,y:g.y,t:0};if(chance(0.4))onLog(`🧭 ${e.owner.name} sent a ship to explore the far seas.`,e.x,e.y,false);return;}}}
  }catch(er){}return _su.apply(this,arguments);};}
EXTRA['Ships']=[['shipctl','⚓','Command ship','Tap a ship to take command of it. Then tap water to sail there, an enemy ship to attack it, or an enemy building near the coast to bombard it. Tap the ship again to give it back to its nation.'],
  ['shipnew','⛵','Launch ship','Launch a new ship for the nearest kingdom (needs water)'],['ac_lships','🚢','Fleets','All ships at sea and what they are doing']];
setTimeout(()=>{const tb=TABS.find(t=>t[3].includes('Kingdoms'))||TABS.find(t=>t[0]==='civ')||TABS[TABS.length-1];if(tb&&!tb[3].includes('Ships'))tb[3].push('Ships');buildTools();},30);
{const _u2=useTool2;useTool2=function(x,y,first){if(tool==='shipctl'){if(!first)return true;
    const sh=nearest(x,y,1.8,o=>!o.dead&&o.kind==='ship');
    if(sh&&(!SHIPSEL||sh===SHIPSEL||!SHIPSEL.owner||sh.owner===SHIPSEL.owner)){if(sh===SHIPSEL){sh.ctl=null;SHIPSEL=null;toast('Ship returned to its nation');return true;}
      SHIPSEL=sh;sh.ctl=sh.ctl||{x:sh.x,y:sh.y};if(sh.voyage){for(const h of ents)if(h.voyShip===sh&&!h.embarked)h.voyShip=null;}toast(`Commanding ${sh.name||'a ship'}: tap water to sail, an enemy to attack`);return true;}
    if(!SHIPSEL||SHIPSEL.dead){SHIPSEL=null;toast('Tap a ship first');return true;}
    const s=SHIPSEL,T=s.owner;
    if(sh&&sh.owner!==T&&T&&sh.owner&&T.allies&&T.allies.has(sh.owner.id)){toast(`${sh.owner.name} is your ally — ships won't fire on allies`);return true;}
    if(sh&&sh.owner!==T){s.ctl={target:sh};if(T&&sh.owner&&!T.wars.has(sh.owner.id))toast('Attacking — this may start a war!');if(T&&sh.owner&&typeof declareWar==='function'&&!T.wars.has(sh.owner.id)){try{declareWar(T,sh.owner);}catch(er){}}return true;}
    const i=tileI(x,y);if(deepW(i)){s.ctl={x,y};return true;}
    const b=buildings.find(b=>!b.dead&&b.tribe&&b.tribe!==T&&Math.hypot(b.x+.5-x,b.y+.5-y)<2);if(b){if(T&&T.allies&&T.allies.has(b.tribe.id)){toast(`${b.tribe.name} is your ally — ships won't fire on allies`);return true;}if(T&&!T.wars.has(b.tribe.id)&&typeof declareWar==='function'){try{declareWar(T,b.tribe);}catch(er){}}s.ctl={target:b};toast(`Bombarding ${b.tribe.name}`);return true;}
    const w=nearW(x,y,4);if(w>=0){s.ctl={x:w%W+.5,y:((w/W)|0)+.5};return true;}toast('Ships can only sail on water');return true;}
  if(tool==='shipnew'){if(!first)return true;const i=nearW(x,y,3);if(i<0){toast('Tap on water');return true;}let T=null,bd=1e9;for(const o of tribes){if(o.dead)continue;const d=Math.hypot(o.hx-x,o.hy-y);if(d<bd){bd=d;T=o;}}if(!T){toast('No kingdom to crew it');return true;}
    const s=spawn('ship',i%W+.5,((i/W)|0)+.5,null,true);s.owner=T;s.dock=(T.lists.dock||[]).find(d=>!d.dead)||null;s.name=`${T.name} warship`;s.btype='trading';toast(`${T.name} launched a ship`);return true;}
  return _u2(x,y,first);};}
{const _d=dockAction;dockAction=function(a){if(a==='lships'){const sh=ents.filter(e=>!e.dead&&e.kind==='ship');const job=e=>e.ctl?'⚓ Under your command':e.voyage?(e.voyage.phase==='sail'?`🚢 Carrying ${e.voyage.pax.length} across the sea`:e.voyage.phase==='load'?'Boarding passengers':'Returning home'):e.warTransport?'🛡️ Troop transport':isWar(e)?'⚔️ At war':e.explore?'🧭 Exploring':e.btype==='fishing'?'🎣 Fishing':e.btype==='trading'?'💰 Trading':'⛵ Sailing';
    openModal(`<h2>🚢 Fleets</h2><p class="note">${sh.length} ships at sea. Use ⚓ Command ship to take control of one.</p><div class="scroll"><table class="nt"><thead><tr><th>Ship</th><th>Nation</th><th>Doing</th><th class="n">Hull</th></tr></thead><tbody>${sh.map(e=>`<tr><td><a href="#" data-sh="${e.id}">${esc(e.name||'Ship')}</a></td><td>${esc(e.owner?e.owner.name:'—')}</td><td>${job(e)}</td><td class="n">${Math.round(e.hp/e.maxhp*100)}%</td></tr>`).join('')||'<tr><td colspan="4">No ships yet.</td></tr>'}</tbody></table></div>`);
    mbody.querySelectorAll('[data-sh]').forEach(a=>a.onclick=ev=>{ev.preventDefault();const e=ents.find(o=>o.id===+a.dataset.sh);if(e){modal.classList.add('hide');selected=e;follow=true;SHIPSEL=e;e.ctl=e.ctl||{x:e.x,y:e.y};tool='shipctl';}});return;}return _d(a);};}
{const _nw=newWorld;newWorld=function(){SHIPSEL=null;VOY.length=0;SHOTS.length=0;PUFFS.length=0;SINK.length=0;return _nw.apply(this,arguments);};}
window.kbNaval={seaRoute,needsSea,VOY,SHOTS,get sel(){return SHIPSEL;},set sel(v){SHIPSEL=v;}};
}catch(err){console.warn('[KB] naval overhaul',err);}})();

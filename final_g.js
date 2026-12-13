// ================= KB PASS G: Legendary heroes & villains (13 original characters) =================
(function(){try{
const X=window.KBX;if(!X)throw new Error('KBX missing');
const {KBPAL,KBPOSE,paint:hdPaint}=X;
// ---------- roster: original characters ----------
// pal: suit colours light→dark; acc: costume pieces drawn over the body; ab: signature ability
const LEG=[
 {id:'windcaller',code:'netweaver',name:'Windcaller',side:'hero',h:1.3,pal:['#8ab86a','#6a9a4e','#4a7436','#2a4a1e'],eye:'#f4f0c8',acc:{hood:'#3e5a2a'},atk:'throw',ab:'Pinning Arrow',desc:'An elven archer whose arrows pin enemies to the ground, and who dodges blows like the wind.',pref:['fast','lucky']},
 {id:'netweave',code:'netweaver',name:'Net Weaver',side:'hero',h:1.3,pal:['#8cba3a','#5e8a2a','#3e5a1e','#2a2418'],eye:'#e8f080',acc:{hood:'#5e8a2a'},atk:'throw',ab:"Weaver's Net",desc:'A hooded trapper who flings weighted nets that snare and stun foes, then slips away from blows.',pref:['genius','fast']},
 {id:'sunblade',code:'brass',name:'Sunblade',side:'hero',h:1.3,pal:['#f6f2e6','#dad2be','#aaa08a','#6a6254'],eye:'#ffd860',acc:{},atk:'punch',ab:'Dawn Strike',desc:'A radiant knight whose golden sword hurls arcs of sunlight; heavy armour shrugs off blows.',pref:['tough','strong']},
 {id:'stoneward',code:'aegis',name:'Stoneward',side:'hero',h:1.3,pal:['#b8b8b8','#909090','#686868','#404040'],eye:'#ffd860',acc:{},atk:'guard',ab:'Bastion Dome',desc:'An iron-clad guardian who raises a golden dome over nearby allies, then bashes foes with his shield.',pref:['tough','peaceful']},
 {id:'riversong',code:'stormcaller',name:'Riversong',side:'hero',h:1.3,pal:['#6ac0f0','#3a90d0','#2a60a0','#1a3a6a'],eye:'#9ae8ff',acc:{},atk:'point',ab:'Tidecall',desc:'A water mage whose crystal staff sends a surge leaping from foe to foe.',pref:['blessed','genius']},
 {id:'mountain',name:'Mountainheart',side:'hero',h:2.7,big:1,pal:['#aa9c88','#847660','#5c5040','#362e24'],eye:'#ffb040',acc:{moss:'#6a9a44',cracks:'#ffb040'},atk:'slam',ab:'Earthbreaker',desc:'A mountain-born warrior whose axe slam splits the ground, stunning everyone around him.',pref:['strong','giant','tough']},
 {id:'dusk',name:'Duskrunner',side:'hero',h:1.8,slim:1,pal:['#52629a','#3a4672','#262e50','#141a30'],eye:'#ffe0a0',acc:{ears:'#e8802a',scarf:'#e8802a'},atk:'slash',ab:'Shadow Step',desc:'Blinks behind enemies for lightning-fast strikes and fades into the shadows when wounded.',pref:['fast']},
 {id:'thornwild',name:'Thornwild',side:'hero',h:2.0,pal:['#9e7e54','#7c5c3a','#56421e','#302410'],eye:'#9aff7a',acc:{leaves:['#6ab04a','#3e7a2a'],thorns:'#4a8a34'},atk:'slash',ab:'Bramble Burst',desc:'Heals constantly from the living wood of its body and bursts into stinging thorns.',pref:['blessed','longlived','peaceful']},
 {id:'starweaver',name:'Starweaver',side:'hero',h:1.95,slim:1,pal:['#8676d8','#6050ae','#423484','#241c4e'],eye:'#ffffff',acc:{robe:['#3a2e7a','#241c50'],stars:'#fff6c0',orb:'#b8a8ff'},atk:'point',ab:'Astral Volley',desc:'Hurls volleys of starlight and blinks away to safety when cornered.',pref:['genius','blessed']},
 {id:'mirrorshade',name:'Mirrorshade',side:'villain',h:1.9,slim:1,pal:['#e2e8ec','#b6c0c8','#88949e','#505a62'],eye:'#40f0d0',acc:{cape:['#1e6a62','#0e3a36'],shards:'#8af0e0'},atk:'point',ab:'Hall of Mirrors',desc:'Surrounds itself with illusions — attacks often strike a reflection instead.',pref:['lucky','genius']},
 {id:'ashen',name:'Ashen Tyrant',side:'villain',h:2.6,big:1,pal:['#5e5854','#423c38','#2c2622','#181412'],eye:'#ff5a1a',acc:{cracks:'#ff7a2a',crown:'#ffb040'},atk:'slam',ab:'Cinder Nova',desc:'A colossal warlord whose body splits with embers and erupts in a ring of fire.',pref:['bloodlust','strong','giant']},
 {id:'ironwrack',name:'Ironwrack',side:'villain',h:2.0,pal:['#bc744e','#925636','#663a20','#3c2012'],eye:'#d0e0ff',acc:{cape:['#3a3e48','#22252c'],chunks:'#8a8e98'},atk:'throw',ab:'Lodestone Volley',desc:'Pulls iron out of the earth and flings jagged shards at every enemy in sight.',pref:['bloodlust','genius']},
 {id:'cinderjack',name:'Cinderjack',side:'villain',h:1.85,slim:1,pal:['#cc9e5e','#a47844','#78562c','#46321a'],eye:'#ffcc33',acc:{goggles:'#ffcc33',pack:'#6a4a2a',bomb:1},atk:'throw',ab:'Powder Keg',desc:'A cackling tinkerer who lobs fizzing bombs that blow apart people and walls alike.',pref:['genius','lucky']},
 {id:'hollow',name:'Hollow Crown',side:'villain',h:2.0,slim:1,pal:['#eee6d2','#d0c6ac','#a2967a','#625842'],eye:'#ff2a3a',acc:{cape:['#8a1a24','#500c12'],crown:'#d8b040',ribs:'#625842'},atk:'point',ab:'Soul Drain',desc:'A crowned revenant whose dark bolts steal the life of its victims to heal itself.',pref:['cursed','bloodlust']}];
{const ORD=['sunblade','riversong','stoneward','windcaller','netweave','mountain','dusk','thornwild','starweaver','mirrorshade','ashen','ironwrack','cinderjack','hollow'];LEG.sort((a,b)=>ORD.indexOf(a.id)-ORD.indexOf(b.id));}
const LEGM=Object.fromEntries(LEG.map(L=>[L.id,L]));window.KBLEG=LEGM;
const legImg=id=>{const A=window.KBLEGIMG&&window.KBLEGIMG[id];return A?A.src:legSprite(id,'idle0').toDataURL();};
// ---------- settings (saved with the world and remembered on this device) ----------
const SET={auto:true,cam:true,on:Object.fromEntries(LEG.map(L=>[L.id,true]))};
try{const s=JSON.parse(localStorage.getItem('kbLegSettings')||'null');if(s){SET.auto=s.auto!==false;SET.cam=s.cam!==false;Object.assign(SET.on,s.on||{});}}catch(er){}
const saveSet=()=>{try{localStorage.setItem('kbLegSettings',JSON.stringify(SET));}catch(er){}};
// ---------- sprites: HD body in the costume colours + costume pieces painted over it ----------
const POSE={idle:['idle0','idle1'],move:['walk0','walk1'],run:['run0','run1'],punch:['punch0','punch1'],throw:['throw0','throw1'],guard:['guard0','guard0'],point:['point0','point0'],slam:['slam0','slam1'],slash:['slash0','slash1']};
const XX=v=>v*2+1;
function legSprite(id,pn){const A=window.KBLEGIMG&&window.KBLEGIMG[id];if(A&&A.ready)return A.c;return cached('kbleg|'+id+'|'+pn,()=>{const L=LEGM[id],A=L.acc,o=KBPOSE[pn]||KBPOSE.idle0,key='leg|'+id;
  if(!KBPAL[key])KBPAL[key]={s:L.pal,hair:null,cloth:null,big:!!L.big,slim:!!L.slim,eye:L.eye};
  const hd=[XX(o.head[0]),XX(o.head[1])],sh=[XX(o.sh[0]),XX(o.sh[1])],hip=[XX(o.hip[0]),XX(o.hip[1])],lh=[XX(o.la[2][0]),XX(o.la[2][1])],rh=[XX(o.ra[2][0]),XX(o.ra[2][1])];
  const c=cnv(54,64),g=c.getContext('2d');
  // behind the body
  const back=paint(54,64,P=>{
    if(A.cape){const [C1,C2]=A.cape;for(let y=sh[1];y<hip[1]+18;y++){const w=8+(y-sh[1])*0.45;P.r(sh[0]-w/2,y,w,1,y%5?C1:C2);}}
    if(A.robe){const [C1,C2]=A.robe;for(let y=hip[1]-2;y<hip[1]+18;y++){const w=14+(y-hip[1])*0.6;P.r(hip[0]-w/2,y,w,1,y%6?C1:C2);}}
    if(A.pack){P.r(sh[0]-5,sh[1]+1,10,11,A.pack);P.r(sh[0]-6,sh[1]+12,3,4,'#ff8a2a');P.r(sh[0]+3,sh[1]+12,3,4,'#ff8a2a');}
    if(A.spear){P.ln(rh[0],rh[1]+10,rh[0]+2,rh[1]-26,'#7a5a3a',2);P.ln(rh[0]+2,rh[1]-26,rh[0]+3,rh[1]-33,A.spear,3);}
  });g.drawImage(back,0,0);
  g.drawImage(hdPaint(key,o),0,0);
  // over the body
  const front=paint(54,64,P=>{
    if(A.hood){P.el(hd[0],hd[1]-2,8,6,A.hood);P.el(hd[0],hd[1]+1,5,4,L.pal[2]);P.r(hd[0]-3,hd[1],2,2,L.eye);P.r(hd[0]+2,hd[1],2,2,L.eye);}
    if(A.visor){P.r(hd[0]-5,hd[1]-1,11,3,'#2a1a08');P.r(hd[0]-4,hd[1],9,1,L.eye);}
    if(A.ears){P.ln(hd[0]-5,hd[1]-4,hd[0]-7,hd[1]-11,A.ears,3);P.ln(hd[0]+5,hd[1]-4,hd[0]+7,hd[1]-11,A.ears,3);P.r(hd[0]-5,hd[1]-1,11,3,'#141a30');P.r(hd[0]-3,hd[1],2,1,L.eye);P.r(hd[0]+2,hd[1],2,1,L.eye);}
    if(A.scarf){P.r(sh[0]-6,sh[1]-1,12,3,A.scarf);P.ln(sh[0]+5,sh[1]+1,sh[0]+11,sh[1]+6,A.scarf,2);}
    if(A.belt){P.r(hip[0]-8,hip[1]-3,16,2,A.belt);}
    if(A.coil){P.el(sh[0]-6,sh[1]+4,4,4,A.coil);P.el(sh[0]-6,sh[1]+4,2,2,L.pal[1]);}
    if(A.core){P.el(sh[0],sh[1]+5,3,3,'#1e5a60');P.el(sh[0],sh[1]+5,2,2,A.core);}
    if(A.pauldron){P.el(sh[0]-10,sh[1]+1,5,3,A.pauldron);P.el(sh[0]+10,sh[1]+1,5,3,A.pauldron);}
    if(A.shield){const [S1,S2]=A.shield;P.r(lh[0]-7,lh[1]-12,12,18,S2);P.r(lh[0]-6,lh[1]-11,10,16,S1);P.r(lh[0]-2,lh[1]-9,2,12,S2);P.r(lh[0]-5,lh[1]-4,8,2,S2);}
    if(A.plume){P.ln(hd[0],hd[1]-7,hd[0]-6,hd[1]-12,A.plume,3);}
    if(A.spark){P.ln(rh[0]+3,rh[1]-32,rh[0]+6,rh[1]-36,'#9ae8ff');P.ln(rh[0]+6,rh[1]-36,rh[0]+4,rh[1]-39,'#ffffff');}
    if(A.moss){P.el(sh[0]-9,sh[1]+1,4,2,A.moss);P.el(hd[0],hd[1]-6,5,2,A.moss);P.el(hip[0]+5,hip[1]+6,3,2,A.moss);}
    if(A.cracks){const C=A.cracks;P.ln(sh[0]-4,sh[1]+3,sh[0]-1,sh[1]+9,C);P.ln(sh[0]+5,sh[1]+4,sh[0]+2,sh[1]+12,C);P.ln(hip[0]-3,hip[1]+3,hip[0]-5,hip[1]+10,C);P.ln(hd[0]-3,hd[1]+2,hd[0]-1,hd[1]+4,C);}
    if(A.crown){for(let i=-2;i<=2;i++)P.r(hd[0]+i*3-1,hd[1]-9-(i%2?0:2),2,4,A.crown);P.r(hd[0]-7,hd[1]-6,15,2,A.crown);}
    if(A.leaves){const [G1,G2]=A.leaves;for(let i=0;i<7;i++)P.el(sh[0]-9+i*3,sh[1]-1+(i%2)*2,2,1.5,i%2?G1:G2);P.el(hd[0]-2,hd[1]-6,4,2,G1);}
    if(A.thorns){for(let i=0;i<4;i++){P.ln(sh[0]-10+i*2,sh[1],sh[0]-12+i*2,sh[1]-4,A.thorns);P.ln(sh[0]+10-i*2,sh[1],sh[0]+12-i*2,sh[1]-4,A.thorns);}}
    if(A.stars){for(const [dx,dy] of [[-4,6],[3,10],[-2,14],[5,4],[0,20],[-6,22]])P.p(sh[0]+dx,sh[1]+dy,A.stars);}
    if(A.orb){P.el(rh[0]+2,rh[1]-5,3,3,A.orb);P.p(rh[0]+1,rh[1]-6,'#ffffff');}
    if(A.shards){for(const [dx,dy] of [[-13,-2],[13,2],[-11,10],[12,-8]])P.ln(sh[0]+dx,sh[1]+dy,sh[0]+dx+2,sh[1]+dy-4,A.shards,2);}
    if(A.chunks){for(const [dx,dy,s] of [[-15,-4,3],[15,-6,4],[-14,10,2],[16,8,3],[0,-18,3]])P.r(sh[0]+dx,sh[1]+dy,s,s,A.chunks);}
    if(A.goggles){P.el(hd[0]-2,hd[1],2.5,2,A.goggles);P.el(hd[0]+3,hd[1],2.5,2,A.goggles);P.r(hd[0]-6,hd[1]-1,13,1,'#3a2a14');}
    if(A.bomb){P.el(rh[0],rh[1]-1,3,3,'#22201e');P.ln(rh[0]+1,rh[1]-4,rh[0]+3,rh[1]-7,'#a08060');P.p(rh[0]+3,rh[1]-8,'#ffcc33');}
    if(A.ribs){for(let i=0;i<3;i++)P.r(sh[0]-4,sh[1]+4+i*3,9,1,A.ribs);}
  },false);g.drawImage(front,0,0);return c;});}
function poseFor(e){const L=LEGM[e.legend],mv=isMov(e),f=Math.floor((frame+e.id*3)/(mv?8:30))%2;
  if(frame-(e.lgAtk||-99)<16)return (POSE[L.atk]||POSE.punch)[frame-(e.lgAtk||0)<8?0:1];
  return (mv?(e.legend==='dusk'?POSE.run:POSE.move):POSE.idle)[f];}
// ---------- who holds which identity: always read from the living, so death, removal and loading can never leave a duplicate ----------
const holder=id=>ents.find(e=>!e.dead&&e.legend===id);
const eligible=e=>!!(e&&!e.dead&&e.kind==='human'&&e.adult&&!e.legend&&!e.tf&&e.tribe);
function sideOf(e){if(e.legSide)return e.legSide;if(has(e,'bloodlust')||has(e,'cursed'))return 'villain';if(has(e,'peaceful')||has(e,'blessed'))return 'hero';return (e.id*7919)%10<7?'hero':'villain';}
const RACELEAN={dwarf:['mountain','stoneward','ironwrack'],elf:['windcaller','thornwild','riversong','starweaver'],orc:['ashen','cinderjack','hollow','ironwrack']};
function pickIdentity(e,forceSide){const free=LEG.filter(L=>SET.on[L.id]&&!holder(L.id));if(!free.length)return null;
  const side=forceSide||sideOf(e);
  if(e.legLean&&!forceSide){const P=free.find(L=>L.id===e.legLean&&L.side===side);if(P)return P.id;}
  const rl=(RACELEAN[e.race||(e.tribe&&e.tribe.race)]||[]).map(id=>free.find(L=>L.id===id&&L.side===side)).filter(Boolean);
  const rt=rl.find(L=>L.pref.some(t=>has(e,t)))||rl[0];if(rt&&chance(0.7))return rt.id;
  const match=free.filter(L=>L.side===side&&L.pref.some(t=>has(e,t)));if(match.length)return match[0].id;
  const same=free.filter(L=>L.side===side);return same.length?same[e.id%same.length].id:null;}
function evolve(e,id,why){const L=LEGM[id];if(!L||holder(id)||!e||e.dead||e.legend)return false;
  e.legend=id;e.rareGene=1;e.legBaseHp=e.baseHp||e.maxhp;e.baseHp=e.legBaseHp*HPX;e.pot=100;applyTraits(e);e.hp=e.maxhp;e.legCd=0;
  for(let k=0;k<26;k++)addFx({type:'spark',x:e.x+rnd(-.8,.8),y:e.y-rnd(0,2.4),life:40,c:L.side==='hero'?'#ffe28a':'#ff5a4a'});
  addFx({type:'bolt',x:e.x,y:e.y,life:16});shake=Math.max(shake,5);e.lgFlash=frame;
  try{think(e,L.side==='hero'?`Power burns in my veins. I am ${L.name}.`:`At last the world will kneel. I am ${L.name}.`);}catch(er){}
  onLog(`${L.side==='hero'?'✦':'☠'} ${e.name} of ${e.tribe?e.tribe.name:'the wilds'} ${why||'awakened their rare gene'} and became ${L.name}!`,e.x,e.y,true);return true;}
function unmake(e){if(!e||!e.legend)return;const L=LEGM[e.legend];e.legend=null;e.baseHp=e.legBaseHp||(e.baseHp/HPX);applyTraits(e);e.hp=Math.min(e.hp,e.maxhp);e.legShield=0;e.legHide=0;
  onLog(`✦ ${e.name} is no longer ${L.name}.`,e.x,e.y,false);}
// ---------- abilities ----------
const PROJ=[];const HPX=6.5; // legends: ~6.5x health of the person they were
function shoot(e,t,dmg,col,kind,after){PROJ.push({e,t,x0:e.x,y0:e.y-0.9,x:e.x,y:e.y-0.9,tt:0,delay:0,life:Math.max(8,Math.round(Math.hypot(t.x-e.x,t.y-e.y)*2.6)),dmg,col,kind,after});}
const hit=(e,t,d)=>{if(t&&!t.dead){t.hit=1;attack(e,t,d);}};
const foesAt=(e,x,y,r)=>{const L=[];eachNear(x,y,r,o=>{if(enemyOf(e,o))L.push(o);});return L;};
const ring=(x,y,r,c)=>addFx({type:'kbring',x,y,r,c,life:22});
const CD={netweaver:70,brass:55,aegis:240,stormcaller:110,mountain:130,dusk:60,thornwild:120,starweaver:80,mirrorshade:200,ashen:140,ironwrack:100,cinderjack:90,hollow:75};
function useAbility(e,t){const id=(LEGM[e.legend]&&LEGM[e.legend].code)||e.legend,d=Math.hypot(t.x-e.x,t.y-e.y);
  switch(id){
  case 'netweaver':if(d>6)return false;shoot(e,t,18,'#e0d0a0',e.legend==='windcaller'?'arrow':'net',t=>{const hit=o=>{addStatus(o,'stun',150);addFx({type:'kbnet',x:o.x,y:o.y,life:150});};hit(t);if(e.legend==='netweave')eachNear(t.x,t.y,1.8,o=>{if(o!==t&&!o.dead&&o.hp>0&&enemyOf(e,o))hit(o);});});break;
  case 'brass':if(d>7)return false;shoot(e,t,42,e.legend==='sunblade'?'#ffd860':'#6af0ff','bolt');break;
  case 'aegis':{eachNear(e.x,e.y,3.5,o=>{if(!o.dead&&o.tribe&&o.tribe===e.tribe)o.legShield=tickN+240;});ring(e.x,e.y,3.5,'#ffd860');if(d<1.8)hit(e,t,30);break;}
  case 'stormcaller':{if(d>8)return false;let prev=t;const done=new Set([t]);addFx({type:'bolt',x:t.x,y:t.y,life:14});hit(e,t,46);
    for(let k=0;k<2;k++){const n=nearest(prev.x,prev.y,3.5,o=>enemyOf(e,o)&&!done.has(o));if(!n)break;done.add(n);addFx({type:'kbarc',x:prev.x,y:prev.y,x2:n.x,y2:n.y,life:10});hit(e,n,30);prev=n;}shake=Math.max(shake,2);break;}
  case 'mountain':if(d>2.6)return false;for(const o of foesAt(e,e.x,e.y,2.6)){hit(e,o,52);addStatus(o,'stun',40);}ring(e.x,e.y,2.6,'#c8a878');shake=Math.max(shake,4);for(let k=0;k<10;k++)amb.push({k:'dust',x:e.x+rnd(-2,2),y:e.y+rnd(-1,1),vx:rnd(-.03,.03),vy:-0.02,t:0,life:26});break;
  case 'dusk':{if(d>6)return false;const ang=Math.atan2(t.y-e.y,t.x-e.x),bx=t.x+Math.cos(ang)*0.7,by=t.y+Math.sin(ang)*0.7,i=tileI(bx,by);
    addFx({type:'spark',x:e.x,y:e.y-0.6,life:20,c:'#52629a'});if(i>=0&&height[i]>=SEA){e.x=bx;e.y=by;}hit(e,t,22);hit(e,t,22);hit(e,t,22);addFx({type:'spark',x:e.x,y:e.y-0.6,life:20,c:'#e8802a'});break;}
  case 'thornwild':if(d>3)return false;for(const o of foesAt(e,e.x,e.y,3)){hit(e,o,30);addStatus(o,'stun',20);}ring(e.x,e.y,3,'#6ab04a');break;
  case 'starweaver':{if(d>8)return false;const L=foesAt(e,e.x,e.y,8).slice(0,3);if(!L.length)L.push(t);L.forEach((o,k)=>{shoot(e,o,28,'#d8ccff','star');PROJ[PROJ.length-1].delay=k*6;});break;}
  case 'mirrorshade':e.legMirror=tickN+260;for(let k=0;k<3;k++)addFx({type:'kbghost',x:e.x+rnd(-1.2,1.2),y:e.y+rnd(-.6,.6),life:220});if(d<5)shoot(e,t,26,'#40f0d0','bolt');break;
  case 'ashen':if(d>3.2)return false;for(const o of foesAt(e,e.x,e.y,3.2)){hit(e,o,40);addStatus(o,'burn',160);}ring(e.x,e.y,3.2,'#ff6a1a');for(let k=0;k<12;k++)addFx({type:'spark',x:e.x+rnd(-3,3),y:e.y+rnd(-2,1),life:30,c:'#ff8a2a'});break;
  case 'ironwrack':{const L=foesAt(e,e.x,e.y,7).slice(0,4);if(!L.length)return false;for(const o of L)shoot(e,o,30,'#9aa0aa','shard');break;}
  case 'cinderjack':if(d>6.5)return false;shoot(e,t,0,'#22201e','bomb',(t,p)=>{boomFx(p.x,p.y,true);for(const o of foesAt(e,p.x,p.y,1.7))hit(e,o,55);
      for(const b of buildings){if(!b.dead&&b.tribe&&e.tribe&&b.tribe!==e.tribe&&e.tribe.wars.has(b.tribe.id)&&Math.hypot(b.x+.5-p.x,b.y+.5-p.y)<1.8)damageBuilding(b,120,null);}});break;
  case 'hollow':if(d>7)return false;shoot(e,t,40,'#ff2a3a','drain',()=>{e.hp=Math.min(e.maxhp,e.hp+40);addFx({type:'spark',x:e.x,y:e.y-0.8,life:24,c:'#ff2a3a'});});break;
  default:return false;}
  e.lgAtk=frame;e.legCd=tickN+(CD[id]||90);return true;}
function legStep(e){const id=e.legend;if(tickN%10===0&&e.hp<e.maxhp&&!threatNear(e,6))e.hp=Math.min(e.maxhp,e.hp+e.maxhp*0.012);
  if(id==='thornwild'&&tickN%8===0)e.hp=Math.min(e.maxhp,e.hp+2);
  if(id==='dusk'&&e.hp<e.maxhp*0.45&&!(e.legHide>tickN)&&(e.legHideCd||0)<tickN){e.legHide=tickN+150;e.legHideCd=tickN+700;addFx({type:'spark',x:e.x,y:e.y-0.6,life:24,c:'#222a4a'});}
  if(id==='starweaver'&&e.hp<e.maxhp*0.35&&(e.legBlinkCd||0)<tickN){const s=findTile(e.x+rnd(-7,7),e.y+rnd(-7,7),5,i=>height[i]>=SEA,30);if(s){addFx({type:'spark',x:e.x,y:e.y-0.8,life:24,c:'#b8a8ff'});e.x=s.x+.5;e.y=s.y+.5;e.legBlinkCd=tickN+500;}}
  if((e.legCd||0)>tickN)return;const t=threatNear(e,id==='stoneward'?4:8);if(t)useAbility(e,t);}
// damage in and out
{const _at=attack;attack=function(a,b,dmg){let d=dmg;
  if(a&&a.legend&&!a.fake){d*=3.2;
    // heroes are giant-slayers
    if(LEGM[a.legend]&&LEGM[a.legend].side==='hero'&&b&&(b.tf||b.colossus||TTK.has(b.kind)||b.kind==='dragon'))d*=2;}
  // only big threats truly hurt a legend: ordinary folk barely scratch them (armies still can, by numbers)
  if(b&&b.legend&&a&&!a.legend&&!a.tf&&!a.colossus&&!TTK.has(a.kind)&&a.kind!=='dragon'&&!a.fake)d*=0.35;
  if(b&&b.legInv>tickN)d=0;
  if(b&&!b.dead){if(b.legShield>tickN)d*=0.4;
    const id=b.legend&&((LEGM[b.legend]&&LEGM[b.legend].code)||b.legend);if(id){if(id==='brass')d*=0.6;else if(id==='mountain'||id==='ashen')d*=0.7;else if(id==='hollow'||id==='ironwrack')d*=0.75;
      if(id==='netweaver'&&chance(0.3)){addFx({type:'txt',x:b.x,y:b.y-1.2,txt:'dodge!',c:'#e0d0a0',life:30});return;}
      if(id==='mirrorshade'&&b.legMirror>tickN&&chance(0.45)){addFx({type:'txt',x:b.x,y:b.y-1.2,txt:'illusion!',c:'#40f0d0',life:30});return;}
      if(id==='dusk'&&b.legHide>tickN)return;}
    // last stand: once per life a killing blow leaves them at 1 hp with a moment of invincibility
  }
  arguments[2]=d;const r=_at.apply(this,arguments);
  // checked after the hit so crits and level bonuses can't slip past it
  if(b&&!b.dead&&b.legend&&!b.legLast&&b.hp<=0){b.hp=1;b.legLast=1;b.legInv=tickN+120;
    addFx({type:'txt',x:b.x,y:b.y-1.6,txt:'LAST STAND!',c:'#fff2b0',life:50});for(let k=0;k<14;k++)addFx({type:'spark',x:b.x+rnd(-.7,.7),y:b.y-rnd(0,2),life:30,c:'#fff2b0'});
    if(a&&a.legend&&window.kbEvo)kbEvo.lastStand(b,a);}
  try{if(b&&b.dead&&b.legend&&a&&a.legend&&!a.dead&&LEGM[a.legend].side!==LEGM[b.legend].side&&window.kbEvo)kbEvo.slain(a,b);}catch(er){}
  return r;};}
// ---------- simulation: rare genes, training, automatic evolution ----------
const NEED={train:1800,kills:8};
const needLvl=e=>Math.min(18,maxLvl(e)); // the game caps levels at 10-13, so "level 18" means the person's top level
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);try{
  for(const e of ents)if(!e.dead&&e.legend)legStep(e);
  if(window.kbEvo)kbEvo.step();
  for(let i=PROJ.length-1;i>=0;i--){const p=PROJ[i];if(p.delay>0){p.delay--;continue;}p.tt++;const k=p.tt/p.life;if(!p.t.dead){p.tx=p.t.x;p.ty=p.t.y;}const tx=p.tx,ty=p.ty;
    p.x=p.x0+(tx-p.x0)*k;p.y=p.y0+(ty-0.6-p.y0)*k-(p.kind==='bomb'||p.kind==='net'?Math.sin(k*Math.PI)*1.4:0);
    if(p.tt>=p.life){PROJ.splice(i,1);if(p.e.dead)continue;if(p.dmg)hit(p.e,p.t,p.dmg);if(p.after)p.after(p.t,{x:tx,y:ty});}}
 }catch(er){}return r;};}
// ---------- drawing ----------
const HALO={hero:'#ffe28a',villain:'#ff4a3a'};
{const _dp=drawPersonPx;drawPersonPx=function(e){if(!e||!e.legend||e.tf||e.mountedDragon||!LEGM[e.legend]){_dp(e);
    if(e&&e.legShield>tickN&&zoom>=3){const [px,py]=toS(e.x,e.y+0.3);ctx.strokeStyle='rgba(255,216,96,.5)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(px,py-zoom*0.5,zoom*0.6,0,6.283);ctx.stroke();}return;}
  const L=LEGM[e.legend];if(e.hit){e.hitF=frame;e.hit=0;}
  const c=(window.legArt&&legArt(e.legend,L.h*zoom))||legSprite(e.legend,poseFor(e)),hide=e.legHide>tickN,[px,py]=toS(e.x,e.y+0.3);
  if(zoom>=2.5&&!hide){ctx.globalAlpha=0.32+0.12*Math.sin(frame*0.1+e.id);ctx.fillStyle=HALO[L.side];ctx.beginPath();ctx.ellipse(px,py,L.h*zoom*0.32,L.h*zoom*0.1,0,0,6.283);ctx.fill();ctx.globalAlpha=1;}
  const art=window.KBLEGIMG&&KBLEGIMG[e.legend],af=frame-(e.lgAtk||-99),lunge=af<14?Math.sin(af/14*Math.PI)*0.35:0,dir=e.vx<0?-1:1,vx0=e.vx;
  if(art&&art.ready&&art.left)e.vx=-(e.vx||1e-3);e.x+=dir*lunge;
  if(hide)ctx.globalAlpha=0.28;if(!(window.legDraw&&legDraw(e,L,af)))drawGiant(c,e,L.h*(1+lunge*0.12),{dot:HALO[L.side]});ctx.globalAlpha=1;e.x-=dir*lunge;e.vx=vx0;
  if(e.legShield>tickN&&zoom>=2.5){ctx.strokeStyle='rgba(255,216,96,.55)';ctx.lineWidth=Math.max(1,zoom*0.08);ctx.beginPath();ctx.arc(px,py-L.h*zoom*0.45,L.h*zoom*0.55,0,6.283);ctx.stroke();}
  if(frame-(e.lgFlash||-999)<60&&zoom>=2){const k=(frame-e.lgFlash)/60;ctx.globalAlpha=1-k;ctx.fillStyle=HALO[L.side];ctx.fillRect(px-zoom*0.4*(1+k),py-zoom*8,zoom*0.8*(1+k),zoom*8);ctx.globalAlpha=1;}
  if(zoom>=5&&(e===selected||zoom>=16)){ctx.font=`700 ${Math.round(Math.max(10,zoom*0.55))}px Pixelify Sans,sans-serif`;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#000';ctx.fillStyle=HALO[L.side];const tx=(L.side==='hero'?'✦ ':'☠ ')+L.name;ctx.strokeText(tx,px,py-L.h*zoom-6);ctx.fillText(tx,px,py-L.h*zoom-6);}};}
{const _r=render;render=function(){_r.apply(this,arguments);try{
  for(const p of PROJ){if(p.delay>0)continue;const [sx,sy]=toS(p.x,p.y),z=Math.max(2,zoom*0.18);
    if(p.kind==='bomb'){ctx.fillStyle='#22201e';ctx.beginPath();ctx.arc(sx,sy,z*1.2,0,6.283);ctx.fill();ctx.fillStyle=frame%4<2?'#ffcc33':'#ff6a1a';ctx.fillRect(sx+z*0.6,sy-z*1.6,z*0.7,z*0.7);}
    else if(p.kind==='net'){ctx.strokeStyle=p.col;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(sx-z*2,sy-z*2);ctx.lineTo(sx+z*2,sy+z*2);ctx.moveTo(sx+z*2,sy-z*2);ctx.lineTo(sx-z*2,sy+z*2);ctx.stroke();ctx.strokeRect(sx-z*1.5,sy-z*1.5,z*3,z*3);}
    else if(p.kind==='arrow'){const a=Math.atan2(p.ty-p.y0,p.tx-p.x0);ctx.save();ctx.translate(sx,sy);ctx.rotate(a);ctx.fillStyle='#8a6a3a';ctx.fillRect(-z*2,-z*0.25,z*4,z*0.5);ctx.fillStyle='#e8e8f0';ctx.fillRect(z*1.6,-z*0.5,z*0.9,z);ctx.restore();}
    else if(p.kind==='shard'){ctx.fillStyle=p.col;ctx.save();ctx.translate(sx,sy);ctx.rotate(frame*0.4);ctx.fillRect(-z,-z*0.5,z*2,z);ctx.restore();}
    else{ctx.fillStyle=p.col;ctx.globalAlpha=0.35;ctx.beginPath();ctx.arc(sx,sy,z*2.2,0,6.283);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.arc(sx,sy,z,0,6.283);ctx.fill();}}
  for(const f of fx){if(!f.type||f.type.slice(0,2)!=='kb')continue;const [sx,sy]=toS(f.x,f.y),a=Math.max(0,1-f.t/f.life);
    if(f.type==='kbring'){const g=0.3+0.7*f.t/f.life;ctx.strokeStyle=f.c;ctx.globalAlpha=a;ctx.lineWidth=Math.max(2,zoom*0.2);ctx.beginPath();ctx.ellipse(sx,sy,f.r*zoom*g,f.r*zoom*0.45*g,0,0,6.283);ctx.stroke();ctx.globalAlpha=1;}
    else if(f.type==='kbarc'){const [x2,y2]=toS(f.x2,f.y2);ctx.strokeStyle='#bff4ff';ctx.globalAlpha=a;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx,sy-zoom*0.5);for(let k=1;k<5;k++)ctx.lineTo(sx+(x2-sx)*k/5+rnd(-zoom*0.3,zoom*0.3),sy+(y2-sy)*k/5-zoom*0.5+rnd(-zoom*0.3,zoom*0.3));ctx.lineTo(x2,y2-zoom*0.5);ctx.stroke();ctx.globalAlpha=1;}
    else if(f.type==='kbnet'){ctx.strokeStyle='rgba(224,208,160,'+(0.4+a*0.5)+')';ctx.lineWidth=1;const r=zoom*0.6;for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(sx+k*r*0.4,sy-r*1.6);ctx.lineTo(sx+k*r*0.4,sy);ctx.stroke();ctx.beginPath();ctx.moveTo(sx-r,sy-r*0.8+k*r*0.3);ctx.lineTo(sx+r,sy-r*0.8+k*r*0.3);ctx.stroke();}}
    else if(f.type==='kbghost'&&zoom>=2.5){const P=window.KBPX&&KBPX.mirrorshade,c=P?P.idle[0]:legSprite('mirrorshade','idle0'),sc=P?pScale()*1.4*1.18:LEGM.mirrorshade.h*zoom/c.height;ctx.globalAlpha=0.35*a;blit(c,sx,sy,sc,(f.t>>5)%2===0,0);ctx.globalAlpha=1;}}
 }catch(er){}};}
// ---------- inspector ----------
{const _ui=updateInspector;updateInspector=function(force){const r=_ui.apply(this,arguments);try{const e=selected,I=$('insp');if(!e||e.dead||e.kind!=='human'||!I||I.querySelector('.kbLegBox'))return r;
    const d=document.createElement('div');d.className='kbLegBox';
    if(e.legend&&LEGM[e.legend]){const L=LEGM[e.legend];d.innerHTML=`<div class="kbLegT ${L.side}"><img src="${legImg(L.id)}"><div><b>${L.side==='hero'?'✦':'☠'} ${L.name}</b><small>${L.side==='hero'?'Legendary hero':'Legendary villain'} · ${L.ab}</small></div></div><p>${L.desc}</p>`;}
    else if(e.pot>=5||e.legSide){const pt=Math.min(100,Math.round(e.pot||0)),sd=sideOf(e),lean=window.kbEvo?kbEvo.leanName(e):'';d.innerHTML=`<div class="kbLegT gene"><div><b>${sd==='hero'?'✦':'☠'} Destiny stirs</b><small>${lean?'Leaning toward '+lean:'Potential to awaken as a legend'}</small></div></div>
      <div class="kbLegP"><span>Potential ${pt}/100</span><span>Determination ${(e.det||1).toFixed(1)}</span><span>${sd==='hero'?'Hero path':'Villain path'}</span></div><div class="kbLegBar"><i style="width:${pt}%;background:${sd==='hero'?'#ffd166':'#ff6a5a'}"></i></div>`;}
    else return r;I.appendChild(d);}catch(er){}return r;};}
// ---------- the ✦ Legendary Roster ----------
const css=document.createElement('style');css.textContent=`
.kbLegBox{margin-top:8px;padding:8px;border-radius:10px;background:#1c1a16;border:1px solid #5a4a2a}.kbLegBox p{margin:6px 0 0;font-size:12px;color:#d8ccb0;line-height:1.35}
.kbLegT{display:flex;gap:8px;align-items:center}.kbLegT img{width:52px;height:52px;object-fit:contain;image-rendering:pixelated}.kbLegT b{display:block;font-size:14px}.kbLegT small{color:#b8a888;font-size:11.5px}
.kbLegT.hero b{color:#ffe28a}.kbLegT.villain b{color:#ff7a6a}.kbLegT.gene b{color:#9ae8a0}
.kbLegP{display:flex;justify-content:space-between;gap:6px;font-size:11px;color:#c8bca0;margin-top:6px}.kbLegBar{height:6px;background:#000a;border-radius:3px;overflow:hidden;margin-top:4px}.kbLegBar i{display:block;height:100%;background:#9ae8a0}
#kbRoster .top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:4px 0 8px}
#kbRoster .sw{display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;min-height:40px}#kbRoster .sw input{width:22px;height:22px;accent-color:#c9a24a}
#kbRoster .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
#kbRoster .card{display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:12px;background:#1c1a16;border:1px solid #4a3e28}
#kbRoster .card.off{opacity:.55}#kbRoster .card.hero{border-left:4px solid #e8c050}#kbRoster .card.villain{border-left:4px solid #c83a2a}
#kbRoster .hd{display:flex;gap:10px;align-items:center}#kbRoster .hd img{width:64px;height:64px;object-fit:contain;image-rendering:pixelated;flex:none;background:#2a2620;border-radius:8px}
#kbRoster .hd b{display:block;font-size:15px}#kbRoster .hd small{display:block;font-size:11.5px;color:#b8a888}
#kbRoster .st{font-size:12px;padding:4px 8px;border-radius:8px;background:#2a2620;color:#c8bca0}#kbRoster .st.live{background:#2a3a1e;color:#b8f0a0}
#kbRoster .btns{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#kbRoster .btns button{flex:1;min-height:40px;border-radius:9px;border:1px solid #5a4a2a;background:#2c2a26;color:#f3e6c4;font-weight:700;font-size:13px;cursor:pointer}
#kbRoster .btns button.go{background:#3a2f1a;border-color:#c9a24a;color:#ffe3a0}#kbRoster .btns button.rm{background:#3a1a16;border-color:#8a3a2a;color:#ffc8b8}#kbRoster .btns button:disabled{opacity:.4}
#kbRoster .note{font-size:12px;color:#b8a888;margin:0 0 10px}
.kbLegMake{margin-top:8px;width:100%;min-height:44px;border-radius:12px;border:1px solid #c9a24a;background:#2a2416;color:#ffe3a0;font-weight:800;font-size:14px;cursor:pointer}`;
document.head.appendChild(css);
function openRoster(){if(!started){toast('Start a world first');return;}
  const sel=eligible(selected)?selected:null;
  const card=L=>{const h=holder(L.id),on=SET.on[L.id];
    return `<div class="card ${L.side} ${on?'':'off'}"><div class="hd"><img src="${legImg(L.id)}"><div><b>${L.side==='hero'?'✦':'☠'} ${L.name}</b><small>${L.ab} — ${L.desc}</small></div></div>
     <div class="st ${h?'live':''}">${h?`In the world: ${esc(h.name)} of ${esc(h.tribe?h.tribe.name:'the wilds')}`:'Not in the world'}</div>
     <div class="btns"><label class="sw"><input type="checkbox" data-on="${L.id}" ${on?'checked':''}> On</label>
     ${h?`<button data-find="${L.id}">🔎 Find</button><button class="rm" data-rm="${L.id}">Remove</button>`:`<button class="go" data-mk="${L.id}" ${on?'':'disabled'}>✦ Create${sel?' from '+esc(sel.name):''}</button>`}</div></div>`;};
  openModal(`<div id="kbRoster"><h2>✦ Legendary Roster</h2><div class="top"><label class="sw"><input type="checkbox" id="kbAuto" ${SET.auto?'checked':''}> People awaken as legends on their own</label><label class="sw"><input type="checkbox" id="kbCam" ${SET.cam?'checked':''}> Camera flies to each awakening</label></div>
    <p class="note">Only one of each legend can live at a time. Everyone builds hidden potential through battles, danger and leadership; the most determined awaken at 100 (about one legend a decade). Titans cannot eat a legend. ${sel?`Create turns <b>${esc(sel.name)}</b> (the person you selected) into the legend.`:'Tip: select a person first to choose who becomes the legend; otherwise Create picks a fitting adult.'}</p>
    <div class="grid">${LEG.map(card).join('')}</div></div>`);
  const B=mbody.querySelector('#kbRoster');
  B.querySelector('#kbAuto').onchange=ev=>{SET.auto=ev.target.checked;saveSet();};B.querySelector('#kbCam').onchange=ev=>{SET.cam=ev.target.checked;saveSet();};
  B.querySelectorAll('[data-on]').forEach(i=>i.onchange=()=>{SET.on[i.dataset.on]=i.checked;saveSet();openRoster();});
  B.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const id=b.dataset.mk,L=LEGM[id];if(holder(id)){toast('Already in the world');return;}
    let e=sel;if(!e){const pool=ents.filter(eligible);if(!pool.length){toast('No living adults to choose from');return;}
      e=pool.find(o=>sideOf(o)===L.side&&L.pref.some(t=>has(o,t)))||pool.find(o=>sideOf(o)===L.side)||pool[0];}
    if(evolve(e,id,'was chosen by the gods')){selected=e;}openRoster();});
  B.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{unmake(holder(b.dataset.rm));openRoster();});
  B.querySelectorAll('[data-find]').forEach(b=>b.onclick=()=>{const h=holder(b.dataset.find);if(h){modal.classList.add('hide');selected=h;follow=true;try{zoomTo(Math.max(zoom,8),VW/2,VH/2,h.x,h.y,true);}catch(er){}}});}
window.openLegendRoster=openRoster;
EXTRA['Legends']=[['ac_legends','✦','Legendary Roster','See, create, remove and switch on or off the 13 legendary heroes and villains']];
setTimeout(()=>{const tb=TABS.find(t=>t[0]==='life')||TABS[0];if(tb&&!tb[3].includes('Legends'))tb[3].unshift('Legends');try{buildTools();}catch(er){}},40);
{const _d=dockAction;dockAction=function(a){if(a==='legends'){openRoster();return;}return _d(a);};}
// a "Make legendary" button on a selected person's panel
{const _ui=updateInspector;updateInspector=function(force){const r=_ui.apply(this,arguments);try{const e=selected,I=$('insp');if(!eligible(e)||!I||I.querySelector('.kbLegMake'))return r;
    const b=document.createElement('button');b.className='kbLegMake';b.textContent='✦ Make legendary…';b.onclick=ev=>{ev.stopPropagation();openRoster();};I.appendChild(b);}catch(er){}return r;};}
// ---------- save / load ----------
{const _ws=worldState;worldState=function(){const s=_ws.apply(this,arguments);try{s.leg={auto:SET.auto,cam:SET.cam,on:SET.on};}catch(er){}return s;};}
{const _ls=loadState;loadState=function(s){const r=_ls.apply(this,arguments);try{if(s&&s.leg){SET.auto=s.leg.auto!==false;SET.cam=s.leg.cam!==false;Object.assign(SET.on,s.leg.on||{});}
    const MIG={netweaver:'windcaller',brass:'sunblade',aegis:'stoneward',stormcaller:'riversong'};for(const e of ents)if(e.legend&&MIG[e.legend])e.legend=MIG[e.legend];
    const seen=new Set();for(const e of ents){if(e.dead||!e.legend)continue;if(!LEGM[e.legend]||seen.has(e.legend)){e.legend=null;continue;}seen.add(e.legend);}PROJ.length=0;}catch(er){}return r;};}
{const _nw=newWorld;newWorld=function(){PROJ.length=0;return _nw.apply(this,arguments);};}
window.kbLegend={LEG,LEGM,SET,holder,evolve,unmake,pickIdentity,sideOf,legSprite,legImg,openRoster,eligible,PROJ,HPX};
}catch(err){console.warn('[KB] legends',err);}})();

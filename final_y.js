// ================= KB PASS Y: identity — one class, one look, one personality for life, plus Throne Mode =================
// Replaces pass X (figures that changed with every task). The owner's rules:
// 1. Sex is set at birth and never changes. Growing up and growing old only change the age look
//    (boy > man > old man, girl > woman > old woman).
// 2. Every grown person has one class for life: worker, warrior, hunter, scholar or trader.
//    The map figure comes from race + sex + class + age stage and does not change with the task.
//    Behaviour follows the class: warriors never farm, workers never march to war, scholars never fight.
//    Rulers and office holders keep doing the work of their office.
// 3. Ten personality traits, set once and never changed by the game. The owner can add or remove them
//    (Give trait / Remove trait brushes, or the buttons in the person panel). Traits change behaviour.
// 4. In war the ruler drafts grown men (not boys or old men) from any class. Drafted men stay soldiers.
// 5. Throne Mode: a distinct pixel portrait for every person (face, hair, clothes, rank, family colours and
//    emblem, personality drawn on the face), person / court / war / battle panels and portraits on decision cards.
(function(){try{
const TM={on:true,ver:1,notes:[],battles:new Map()};
const raceOf=e=>e.race||(e.tribe&&e.tribe.race)||'human';
// how long this person can expect to live, by the same rule the game uses for death from old age
function lifeYears(e){const T=e.tribe;let y=e.lifespan||0;if(T){y+=(T.era||0)*4+((T.era||0)>=6?14:0)+(T.lists&&T.lists.hospital&&T.lists.hospital.length?10:0)+(T.race==='elf'?120:T.race==='dwarf'?65:0);}
  const tr=e.traits||[];if(tr.includes('longlived'))y+=20;if(tr.includes('cursed'))y-=12;return Math.max(1,y);}
const oldOf=e=>!!(e.adult&&(e.lifespan||0)>0&&(e.age||0)/YEAR>.68*lifeYears(e));
const stageOf=e=>!e.adult?'child':oldOf(e)?'old':'adult';
function dragonOf(e){try{return (typeof has==='function'&&has(e,'targaryen'))||(typeof isEldian==='function'&&isEldian(e));}catch(er){return false;}}
const folkOf=e=>{const r=raceOf(e);return r==='elf'?'elf':r==='orc'?'orc':r==='dwarf'?'dwarf':dragonOf(e)?'e':'h';};
const sexOf=e=>e.sex==='F'?'F':'M';
function hsh(s){s=String(s);let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const R01=()=>(typeof R==='function'?R():Math.random());
const titleOf=(e,T)=>{try{return rulerTitleOf(e,T);}catch(er){return e.sex==='F'?'Queen':'King';}};

// ---------- classes and the figures that go with them (null = no figure for that sex, so that class is closed to them) ----------
const CLASSES=['worker','warrior','hunter','scholar','trader'];
const CLS={worker:['🛠️','Worker','Farms, gathers and builds. Never goes to war unless drafted; runs from fights.'],
  warrior:['⚔️','Warrior','Guards, trains and goes to war. Never farms or gathers.'],
  hunter:['🏹','Hunter','Hunts and scouts. Fights beasts and defends home, but does not march to war.'],
  scholar:['📜','Scholar','Studies, teaches and heals. Never fights.'],
  trader:['💰','Trader','Carries goods to friendly towns. Runs from danger.']};
const FIG={
 h:{child:{M:['boy'],F:['girl']},worker:{M:['farmer','woodcutter','miner','laborer','mason','carpenter','blacksmith','fisher','man'],F:['woman','gatherer']},
    warrior:{M:['soldier','guard','mercenary'],F:['paladin']},hunter:{M:['hunter','scout'],F:['scout']},scholar:{M:['scholar','mage'],F:['teacher','healer']},
    trader:{M:['merchant','musician','cook'],F:['innkeeper']},old:{M:['elder'],F:null},ruler:{M:['king'],F:['queen']}},
 e:{child:{M:['boy'],F:['girl']},worker:{M:['builder','blacksmith','armorer','stablemaster','dragonKeeper','cook','servant'],F:['lady']},
    warrior:{M:['houseGuard','swordsman','dragonKnight','guard'],F:null},hunter:{M:['spymaster'],F:['spymaster']},scholar:{M:['maester','alchemist'],F:['scribe','healer']},
    trader:{M:['steward','noble'],F:['lady']},old:{M:['maester'],F:null},ruler:{M:['highKing'],F:['highQueen']}},
 elf:{child:{M:['child'],F:['youth']},worker:{M:['woodcutter','woodsman','smith','miner','farmer','fisher','porter','cook'],F:['villager','weaver','weaver2','tailor','herbalist']},
    warrior:{M:['guard','ranger','guard2'],F:['ranger']},hunter:{M:['archer','traveler'],F:['archer']},scholar:{M:['wizard','alchemist','druid'],F:['priestess','scholar']},
    trader:{M:['merchant','crate'],F:['innkeeper']},old:{M:['elder'],F:['sage']},ruler:{M:['ruler'],F:['ruler']}},
 orc:{child:{M:['child'],F:['youth']},worker:{M:['woodcutter','woodsman','smith','miner','farmer','fisher','porter','cook'],F:['weaver','tailor','barrel','herbalist']},
    warrior:{M:['warrior','horned','guard','guard2'],F:['fighter']},hunter:{M:['archer','traveler'],F:['archer']},scholar:{M:['shaman','warlock','alchemist'],F:['scholar']},
    trader:{M:['merchant','crate'],F:['innkeeper']},old:{M:['elder'],F:['sage']},ruler:{M:['chief'],F:['chief']}},
 // dwarves: Codex's dwarf atlas is private, so these are the job names its figure picker understands
 dwarf:{child:{M:['child'],F:['child']},worker:{M:['Miner','Farmer','Fisherman','Woodcutter','Builder','Mason','Brewer','Forgemaster','Stonebreaker','Cook'],F:['Citizen','Weaver','Tailor']},
    warrior:{M:['Warrior','Guard','Blastengineer'],F:null},hunter:{M:['Herder'],F:null},scholar:{M:['Scholar','Teacher'],F:['Healer']},
    trader:{M:['Merchant','Trader'],F:['Innkeeper']},old:{M:['elder'],F:['elder']},ruler:{M:['chief'],F:['chief']}}};
const openTo=(f,cls,sx)=>!!(FIG[f]&&FIG[f][cls]&&FIG[f][cls][sx]);

// ---------- personality traits: added to the game's own trait list, so the Give/Remove trait brushes work on them ----------
const PT={brave:['🦁','Brave','Stands and fights when danger comes'],coward:['🐇','Coward','Runs from danger, even as a soldier'],
  hotheaded:['😤','Hot-headed','Quick to anger and quick to fight'],kind:['💗','Kind','Never starts a fight and looks after others'],
  lazy:['🛌','Lazy','Rests often and works less'],hardworking:['🔨','Hard-working','Rarely rests'],
  greedy:['💰','Greedy','Chases wealth: mining, metal and trade'],curious:['🔭','Curious','Explores and studies'],
  loyal:['🤝','Loyal','Stands by the ruler and the house'],ambitious:['🏔️','Ambitious','Wants rank, office and glory']};
const PKEYS=Object.keys(PT);
try{for(const k of PKEYS)if(!TRAITS[k])TRAITS[k]=PT[k];
  Object.assign(TOPP,{brave:'coward',coward:'brave',lazy:'hardworking',hardworking:'lazy',kind:'hotheaded',hotheaded:'kind'});}catch(er){}
// the Give trait / Remove trait brush menus list every key of TRAITS, so the new traits show up there
const hasT=(e,t)=>!!(e&&e.traits&&e.traits.includes(t));
const ptOf=e=>(e.traits||[]).filter(t=>PT[t]);
function seedTraits(e,L){
  if(!e.traits)e.traits=[];if(ptOf(e).length){L.tr=true;return;}
  const r=rng(L.sd^0x51ed);const n=r()<.55?1:2;const par=[e.father,e.mother].filter(Boolean);
  for(let i=0;i<n;i++){let t=null;
    if(par.length&&r()<.4){const pt=ptOf(par[Math.floor(r()*par.length)]);if(pt.length)t=pt[Math.floor(r()*pt.length)];}
    if(!t)t=PKEYS[Math.floor(r()*PKEYS.length)];
    const o=TOPP[t];if(!e.traits.includes(t)&&!(o&&e.traits.includes(o)))e.traits.push(t);}
  L.tr=true;}

// ---------- one life record per person (saved with the world) ----------
function life(e){let L=e.kbLife;if(L&&typeof L==='object'&&L.v===1)return L;
  L=e.kbLife={v:1,sd:(Math.random()*2147483647)|0,cls:null,stage:null,log:[],tr:false,gov:null};
  if(e.kind==='human'&&!L.tr)seedTraits(e,L);return L;}
function note(e,txt,icon){const L=life(e);const age=typeof ageOf==='function'?ageOf(e):Math.floor((e.age||0)/YEAR);
  L.log.push({a:age|0,y:year|0,t:txt,i:icon});if(L.log.length>10)L.log.splice(0,L.log.length-10);}
function pickClass(e,L){const f=folkOf(e),sx=sexOf(e),r=rng(L.sd^0xc1a55);
  let mr=false;try{mr=!!(e.tribe&&(e.tribe.captain===e||(e.task&&e.task.type==='war')));}catch(er){}
  if(mr&&openTo(f,'warrior',sx))return 'warrior';
  const w={worker:.55,warrior:.18,hunter:.12,scholar:.08,trader:.07};
  if(sx==='F')w.warrior*=.35;
  if((e.aggr||0)>.7)w.warrior*=1.8;if((e.cur||0)>.7)w.scholar*=1.8;
  if(hasT(e,'brave')||hasT(e,'hotheaded'))w.warrior*=2;if(hasT(e,'coward'))w.warrior*=.1;if(hasT(e,'kind'))w.warrior*=.5,w.scholar*=1.4;
  if(hasT(e,'curious'))w.scholar*=2,w.hunter*=1.3;if(hasT(e,'greedy'))w.trader*=3;if(hasT(e,'hardworking'))w.worker*=1.3;
  if(hasT(e,'genius'))w.scholar*=2.5;if(hasT(e,'bloodlust'))w.warrior*=2;
  let tot=0;for(const k of CLASSES){if(!openTo(f,k,sx))w[k]=0;tot+=w[k];}
  let x=r()*tot;for(const k of CLASSES){x-=w[k];if(x<=0&&w[k]>0)return k;}return 'worker';}
// the figure for this person now: same person, same figure, until a class, age stage or crown change
function figOf(e,L){const f=folkOf(e),sx=sexOf(e),st=stageOf(e),T=e.tribe;const F=FIG[f];
  if(T&&T.chief===e&&st!=='child'&&F.ruler[sx])return {f,k:F.ruler[sx][0],old:false};
  if(st==='child'){const l=F.child[sx];return {f,k:l[L.sd%l.length],old:false};}
  const cls=L.cls||'worker',l=(F[cls]&&F[cls][sx])||F.worker[sx]||F.worker.M;const k=l[(L.sd>>>3)%l.length];
  if(st==='old'){const o=F.old[sx];if(o)return {f,k:o[(L.sd>>>5)%o.length],old:false};return {f,k,old:true};}
  return {f,k,old:false};}

// ---------- map figures: one fixed frame per person ----------
const FR=new Map(),WET=new Map(),STICK=new Map();
let _entY=null;
function dwarfFrame(e,k){const ck='d|'+k+'|'+sexOf(e)+'|'+(e.tribe&&e.tribe.hue);if(FR.has(ck))return FR.get(ck);
  let c=null;const save=jobOf;try{const RT=e.tribe||{};const T={id:-7,chief:null,captain:null,wars:new Set(),allies:new Set(),era:RT.era|0||3,race:'dwarf',hue:RT.hue,members:[],name:RT.name||''};
    const old=k==='elder';const p={id:e.id,kind:'human',race:'dwarf',sex:e.sex,x:(RT.hx||e.x)+.5,y:(RT.hy||e.y)+.5,adult:k!=='child',tribe:T,items:{},task:null,lifespan:old?1:0,age:old?YEAR*.95:YEAR*20,traits:[],hp:10,maxhp:10};
    if(k==='chief')T.chief=p;jobOf=()=>k==='chief'?'Chief':k==='elder'||k==='child'?'Citizen':k;
    const r=_entY(p);if(r&&r.__kbWorldHuman)c=r;}catch(er){c=null;}finally{jobOf=save;}
  if(c)FR.set(ck,c);return c;}
function artFrame(e,f,k){if(f==='dwarf')return dwarfFrame(e,k);const ck=f+'|'+k;if(FR.has(ck))return FR.get(ck);let c=null;
  try{if(f==='elf')c=window.kbElfArt&&window.kbElfArt.frame?window.kbElfArt.frame(k):null;
    else if(f==='orc')c=window.kbOrcArt&&window.kbOrcArt.frame?window.kbOrcArt.frame(k):null;
    else c=window.kbPeopleArt&&window.kbPeopleArt.frame?window.kbPeopleArt.frame(f+':'+k):null;}catch(er){c=null;}
  if(c)FR.set(ck,c);return c;}
// an old woman whose people have no old woman figure keeps her own figure and walks with a stick
function withStick(fr){let c=STICK.get(fr);if(c)return c;const W2=fr.width,H2=fr.height;c=cnv(W2,H2);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(fr,0,0);
  let r=-1,t=H2;try{const d=fr.getContext('2d').getImageData(0,0,W2,H2).data;for(let y=0;y<H2;y++)for(let x=0;x<W2;x++)if(d[(y*W2+x)*4+3]>12){if(x>r)r=x;if(y<t)t=y;}}catch(er){}
  if(r<0){r=W2-3;t=2;}const x=Math.min(W2-1,r+1),y=t+Math.round((H2-t)*.3);g.fillStyle='#8a6238';g.fillRect(x,y,1,H2-1-y);g.fillStyle='#4b321c';g.fillRect(x,y,1,1);
  c.__kbWorldHuman=true;c.key=fr.key;for(const k of ['__kbElfArt','__kbOrcArt','__kbPeopleArt'])if(fr[k])c[k]=true;STICK.set(fr,c);return c;}
function wetOf(fr,bw,bh){let c=WET.get(fr);if(!c){c=cnv(bw,bh);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(fr,0,0,fr.width,fr.height,0,0,bw,bh);c.key=fr.key;WET.set(fr,c);}return c;}
function fixedFrame(e){const L=life(e);const g=figOf(e,L);let fr=artFrame(e,g.f,g.k);if(!fr)return null;if(g.old)fr=withStick(fr);return fr;}
_entY=entSprite;
entSprite=function(e){const base=_entY.apply(this,arguments);
  if(!base||!e||e.dead||e.kind!=='human'||e.tf||!e.tribe)return base;
  if(!(base.__kbWorldHuman||base.__kbElfArt||base.__kbOrcArt||base.__kbPeopleArt))return base;
  try{const fr=fixedFrame(e);if(!fr)return base;if(base.width<fr.width)return wetOf(fr,base.width,base.height);return fr;}catch(er){return base;}};

// ---------- behaviour by class and traits ----------
const DENY={worker:new Set(['war','train','research','trade','tradevisit','explore']),
  warrior:new Set(['gather','fishing','water','tend','research','trade','tradevisit','build','repair','explore']),
  hunter:new Set(['war','train','research','trade','tradevisit','build','repair','water','tend']),
  scholar:new Set(['war','train','gather','fishing','water','tend','trade','tradevisit','build','repair']),
  trader:new Set(['war','train','research','build','repair','tend'])};
const clsOf=e=>e&&e.kbLife&&e.kbLife.v===1?e.kbLife.cls:null;
// rulers and office holders keep the work of their office
const officeOf=e=>{const L=e&&e.kbLife;return !!(L&&L.gov)||!!(e&&e.tribe&&(e.tribe.chief===e||e.tribe.captain===e));};
const isCap=e=>!!(e&&e.tribe&&e.tribe.captain===e);
const riderOf=e=>!!(e&&e.dragon&&!e.dragon.dead&&e.dragon.rider===e);
// office holders keep the work of their office, but only warriors, the army captain and dragon riders march to war
function officeOk(h,c,t){return !t||t.type!=='war'||c==='warrior'||isCap(h)||riderOf(h);}
function taskOk(h,c,t){if(!t||!c)return true;const ty=t.type;if(ty==='war'&&(isCap(h)||riderOf(h)))return true;
  if(ty==='hunt'){if(t.rage)return true;return c==='hunter'||c==='warrior';}
  if(c==='hunter'&&ty==='gather'&&t.res!=='forage'&&t.res!=='fish')return false;
  return !DENY[c].has(ty);}
function nearHome(h,r,t){const T=h.tribe;return {type:'wander',x:clamp(T.hx+.5+rnd(-r,r),1,W-2),y:clamp(T.hy+.5+rnd(-r,r),1,H-2),t:t||160};}
function foesOf(T){return [...(T.wars||[])].map(id=>tribeById.get(id)).filter(O=>O&&!O.dead);}
function sendToWar(h){const T=h.tribe,fs=foesOf(T).sort((a,b)=>Math.hypot(a.hx-h.x,a.hy-h.y)-Math.hypot(b.hx-h.x,b.hy-h.y));if(!fs.length)return false;
  try{autoArm(h,true);}catch(er){}h.task={type:'war',O:fs[0],n:0};return true;}
function classTask(h,c){const T=h.tribe;let t=null;
  try{if(c==='warrior'){if(T.wars&&T.wars.size&&!hasT(h,'coward')&&sendToWar(h))return;t=nearHome(h,8,220);}
    else if(c==='hunter'){t=mkHunt(h,24)||(R01()<.3?{type:'explore',x:clamp(h.x+rnd(-30,30),1,W-2),y:clamp(h.y+rnd(-30,30),1,H-2),t:1200}:null)||mkGather(h,'forage');}
    else if(c==='scholar'){const L2=T.lists||{};const pool=(L2.lab&&L2.lab.length?L2.lab:L2.school)||[];const s=pool.length?pick(pool):{x:T.hx,y:T.hy};t={type:'research',x:s.x,y:s.y,ph:0,w:0};}
    else if(c==='trader'){const O=tribes.filter(o=>o!==T&&!o.dead&&!T.wars.has(o.id)&&((T.allies&&T.allies.has(o.id))||(T.rel&&T.rel[o.id]>10))&&Math.hypot(o.hx-T.hx,o.hy-T.hy)<40)
        .sort((a,b)=>Math.hypot(a.hx-T.hx,a.hy-T.hy)-Math.hypot(b.hx-T.hx,b.hy-T.hy))[0];
      if(O&&tickN-(T._kbTraderT||-1e9)>500){T._kbTraderT=tickN;t={type:'tradevisit',otherId:O.id,phase:0};if(R01()<.25)think(h,`I'll take our goods to ${O.name}.`);}
      else t=mkGather(h,hasT(h,'greedy')?'stone':'wood');}
    else t=mkGather(h,R01()<.5?'wood':'stone')||mkGather(h,'forage');}catch(er){t=null;}
  h.task=t||nearHome(h,6,150);}
const _ctY=chooseTask;
chooseTask=function(h){
  if(!h||h.kind!=='human'||!h.adult||!h.tribe)return _ctY.apply(this,arguments);
  const c=clsOf(h);if(!c)return _ctY.apply(this,arguments);
  if(officeOf(h)){for(let i=0;i<4;i++){_ctY.apply(this,arguments);if(officeOk(h,c,h.task))return;}h.task=nearHome(h,6,150);return;}
  if(hasT(h,'lazy')&&R01()<.3){h.task=nearHome(h,4,220);return;}
  const it=h.items||{},w0=it.weapon,a0=it.armor;
  for(let i=0;i<4;i++){_ctY.apply(this,arguments);const t=h.task;
    if(taskOk(h,c,t)){
      if(t&&t.type==='wander'&&hasT(h,'hardworking')&&i<3)continue;
      if(c==='warrior'&&h.tribe.wars&&h.tribe.wars.size&&(!t||t.type!=='war')&&!hasT(h,'coward')&&R01()<.75&&sendToWar(h))return;
      if(hasT(h,'curious')&&(!t||t.type==='wander')&&c!=='warrior'&&R01()<.4){classTask(h,c);return;}
      if(!t)classTask(h,c);
      return;}
    // undo the weapons the base picker handed out for a march this person won't make
    if(h.items){h.items.weapon=w0;h.items.armor=a0;}}
  classTask(h,c);};
// only warriors (and the army captain) count as soldiers, so no one else is sent to war or dressed as one
const _isSolY=isSoldier;
isSoldier=function(e){const r=_isSolY.apply(this,arguments);if(!r)return r;const c=clsOf(e);
  if(!c||c==='warrior')return r;const T=e.tribe;return !!(T&&T.captain===e);};
// how readily someone stands and fights when danger comes
function fightAggr(h){const c=clsOf(h);let a=c==='warrior'?.9:c==='hunter'?.6:.2;
  if(hasT(h,'brave'))a=Math.max(a,.9);if(hasT(h,'hotheaded'))a=Math.max(a,.95);if(hasT(h,'kind')&&c!=='warrior')a=Math.min(a,.15);if(hasT(h,'coward'))a=0;return a;}
const _urY=urgent;
urgent=function(h){if(!h||h.kind!=='human'||!h.adult||!clsOf(h))return _urY.apply(this,arguments);
  const a=h.aggr;h.aggr=fightAggr(h);try{return _urY.apply(this,arguments);}finally{h.aggr=a;}};
function capScore(m){let s=m.lvl||1;try{s=armyScore(m);}catch(er){}return s+(hasT(m,'ambitious')?6:0)+(hasT(m,'brave')?4:0)-(hasT(m,'coward')?20:0);}

// ---------- the ruler's draft ----------
function draftStep(T){const K=T.chief;if(!K||K.dead||!T.wars||!T.wars.size)return;
  const ad=T.members.filter(m=>m.kind==='human'&&!m.dead&&m.adult);if(ad.length<4)return;
  let ratio=.3;if(hasT(K,'ambitious')||hasT(K,'hotheaded'))ratio=.45;if(hasT(K,'kind'))ratio=.2;
  const need=Math.ceil(ad.length*ratio)-ad.filter(m=>clsOf(m)==='warrior').length;if(need<=0)return;
  const score=m=>(m.aggr||0)+(hasT(m,'brave')?1:0)-(hasT(m,'coward')?1:0)+(hasT(m,'loyal')?.3:0);
  const cands=ad.filter(m=>m!==K&&m.sex==='M'&&!oldOf(m)&&clsOf(m)&&clsOf(m)!=='warrior'&&!officeOf(m)&&!m.tf&&!(m.hp<m.maxhp*.4)&&openTo(folkOf(m),'warrior','M'))
    .sort((a,b)=>score(b)-score(a));
  const took=[];
  for(const m of cands){if(took.length>=need)break;const L=life(m),from=L.cls;L.cls='warrior';L.drafted={y:year|0,from,by:K.name||''};
    note(m,`Drafted from ${CLS[from][1].toLowerCase()} to soldier by ${titleOf(K,T)} ${K.name||''}`,'⚔️');
    try{think(m,hasT(m,'loyal')?`The ${titleOf(K,T).toLowerCase()} calls. I will serve.`:hasT(m,'coward')?'They are sending me to war... I am no fighter.':`I have been called to fight for ${T.name}.`);}catch(er){}
    sendToWar(m);took.push(m);}
  if(took.length){const n=took.length,w=took.filter(m=>life(m).drafted.from==='worker').length;
    const txt=`👑 ${titleOf(K,T)} ${K.name} of ${T.name} drafted ${n} ${n===1?'man':'men'} into the army${w?` (${w} from the fields and workshops)`:''}.`;
    try{onLog(txt,T.hx,T.hy,false);}catch(er){}
    notice({kind:'draft',ic:'⚔️',t:`${T.name} calls men to war`,txt:`${titleOf(K,T)} ${K.name} drafted ${n} ${n===1?'man':'men'}.`,who:K,T,list:took.slice(0,8)});}}
function captainStep(T){if(!T.wars||!T.wars.size||T.capPin)return;const c=T.captain;if(c&&!c.dead&&clsOf(c)==='warrior')return;
  const ws=T.members.filter(m=>m.kind==='human'&&!m.dead&&m.adult&&m!==T.chief&&clsOf(m)==='warrior');if(!ws.length)return;
  const best=ws.reduce((a,b)=>capScore(b)>capScore(a)?b:a);T.captain=best;try{autoArm(best,true);}catch(er){}
  if(c&&!c.dead&&c.task&&c.task.type==='war'&&clsOf(c)!=='warrior'&&!riderOf(c))c.task=null;
  if(!best.task||best.task.type!=='war')sendToWar(best);note(best,`Made captain of the ${T.name} army`,'🎖️');}

// ---------- per-person upkeep: a slice of people every tick ----------
const GOVW={commander:'Made army captain',governor:'Made governor',diplomat:'Made diplomat',council:'Joined the council',elder:'Made a tribe elder'};
function upkeep(e){const L=life(e);if(!L.tr)seedTraits(e,L);const st=stageOf(e);
  if(L.stage!==st){const was=L.stage;L.stage=st;if(was==='child'&&st!=='child')note(e,'Came of age','🌱');else if(was&&st==='old')note(e,'Grew old','🧓');}
  if(st!=='child'&&!L.cls){L.cls=pickClass(e,L);if(L.log.length)note(e,`Became ${/^[aeiou]/i.test(CLS[L.cls][1])?'an':'a'} ${CLS[L.cls][1].toLowerCase()}`,CLS[L.cls][0]);}
  let g=null;try{g=govRole(e);}catch(er){}const gr=g==='worker'||g==='child'?null:g;
  if(gr!==L.gov){if(gr==='ruler')note(e,`Became ${titleOf(e,e.tribe).toLowerCase()} of ${e.tribe.name}`,'👑');else if(gr&&GOVW[gr]&&L.gov!=='ruler')note(e,GOVW[gr],'🎖️');L.gov=gr;}
  // the class decides what work they take; anything else is dropped so they choose again
  const c=L.cls,t=e.task;if(c&&t&&!e.possessed&&(officeOf(e)?!officeOk(e,c,t):!taskOk(e,c,t))){e.task=null;}
  if(c==='warrior'&&!officeOf(e)&&e.tribe.wars&&e.tribe.wars.size&&!hasT(e,'coward')&&(!e.task||e.task.type==='wander')&&!(e.fxs&&e.fxs.sleeping>0))sendToWar(e);
  // the realm's story pages use one personality word; keep it the same as the person's first trait
  const S=e.tribe.kbCharacterSociety,P=S&&S.people&&S.people[String(e.id)],pt=ptOf(e);
  if(P&&pt.length&&P.trait!==PT[pt[0]][1]){P.trait=PT[pt[0]][1];P.description=PT[pt[0]][2];e.kbPersonality=P.trait;}}
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);
  try{const m=tickN%30;for(const e of ents){if(e.kind!=='human'||e.dead||!e.tribe)continue;if(((e.id|0)%30)!==m)continue;upkeep(e);}
    for(const T of tribes){if(T.dead||!T.wars||!T.wars.size)continue;const k=(T.id|0)%240;if(k%30===tickN%30)captainStep(T);if(k===tickN%240)draftStep(T);}
    if(tickN%50===0)battleStep();}catch(er){if(!TM._warned){TM._warned=1;console.warn('identity upkeep',er);}}
  return r;};}

// ---------- battles: deaths between two realms at war, grouped by place and time ----------
{const _at=attack;attack=function(a,b){try{if(b&&a&&b!==a&&b.kind==='human')b._kbHitBy=a;}catch(er){}return _at.apply(this,arguments);};}
{const _kl=kill;kill=function(e,cause){const was=e&&e.dead;const r=_kl.apply(this,arguments);
  try{if(!was&&e&&e.dead&&e.kind==='human'&&e.tribe){const k=e._kbHitBy,A=e.tribe,B=k&&k.tribe;
    if(B&&B!==A&&A.wars&&A.wars.has(B.id))battleDeath(e,A,B,k);}}catch(er){}return r;};}
function battleDeath(e,A,B,k){const key=A.id<B.id?A.id+'|'+B.id:B.id+'|'+A.id;let bt=TM.battles.get(key);
  if(bt&&(tickN-bt.last>400||Math.hypot(bt.x-e.x,bt.y-e.y)>28)){finishBattle(bt);bt=null;}
  if(!bt){bt={key,a:A,b:B,x:e.x,y:e.y,last:tickN,dead:{},fallen:[],cmd:{}};TM.battles.set(key,bt);}
  bt.last=tickN;bt.dead[A.id]=(bt.dead[A.id]||0)+1;if(bt.fallen.length<6&&e.name)bt.fallen.push(e);
  for(const T of [A,B])if(!bt.cmd[T.id]){const c=T.captain&&!T.captain.dead?T.captain:T.chief;if(c)bt.cmd[T.id]=c;}}
function battleStep(){for(const bt of [...TM.battles.values()])if(tickN-bt.last>400)finishBattle(bt);}
function placeName(x,y){let best=null,bd=1e9;for(const T of tribes){if(T.dead)continue;const d=Math.hypot(T.hx-x,T.hy-y);if(d<bd){bd=d;best=T;}}
  const r=rng(hsh(Math.round(x/6)+','+Math.round(y/6)));const tag=['Fields','Ford','Hills','Woods','Crossing','Ridge','Marsh','Pass'][Math.floor(r()*8)];
  return best?(bd<8?best.name:`the ${tag} of ${best.name}`):`the ${tag}`;}
function finishBattle(bt){TM.battles.delete(bt.key);const da=bt.dead[bt.a.id]||0,db=bt.dead[bt.b.id]||0;if(da+db<4)return;
  const win=da===db?null:da<db?bt.a:bt.b,place=placeName(bt.x,bt.y);
  const txt=win?`${win.name} won the battle at ${place}. Fallen: ${bt.a.name} ${da}, ${bt.b.name} ${db}.`:`The battle at ${place} ended even. Fallen: ${bt.a.name} ${da}, ${bt.b.name} ${db}.`;
  try{onLog('⚔️ '+txt,bt.x,bt.y,false);}catch(er){}
  for(const id of [bt.a.id,bt.b.id]){const c=bt.cmd[id];if(c&&!c.dead)note(c,win&&c.tribe===win?`Won the battle at ${place}`:win?`Lost the battle at ${place}`:`Fought at ${place}`,'⚔️');}
  const b={a:bt.a,b:bt.b,da,db,win,place,ca:bt.cmd[bt.a.id],cb:bt.cmd[bt.b.id],fallen:bt.fallen,x:bt.x,y:bt.y,year:year|0};TM.lastBattle=b;
  notice({kind:'battle',ic:'⚔️',t:`Battle at ${place}`,txt,who:bt.cmd[(win||bt.a).id]||null,battle:b});}

// ---------- war declarations and new rulers become Throne Mode notices ----------
{const _dw=declareWar;declareWar=function(A,B,joined){const had=!!(A&&B&&A.wars&&A.wars.has(B.id));const r=_dw.apply(this,arguments);
  try{if(!had&&A&&B&&A.wars&&A.wars.has(B.id)&&!joined&&typeof started!=='undefined'&&started)
    notice({kind:'war',ic:'🗡️',t:`${A.name} declares war on ${B.name}`,txt:`${A.chief?titleOf(A.chief,A)+' '+A.chief.name:A.name} goes to war against ${B.name}.`,who:A.chief||null,war:{a:A,b:B,year:year|0}});}catch(er){}
  return r;};}
{const _cr=crownRuler;crownRuler=function(T,e){const old=T&&T.chief;const r=_cr.apply(this,arguments);
  try{const n=T&&T.chief;if(n&&n!==old&&!n.dead&&typeof started!=='undefined'&&started)notice({kind:'ruler',ic:'👑',t:`${T.name} has a new ${titleOf(n,T).toLowerCase()}`,txt:`${n.name} now rules ${T.name}.`,who:n,T});}catch(er){}return r;};}

// =====================================================================================================
// PORTRAITS: a 32x40 pixel bust for each person, built from their own seed so it never changes,
// with the age stage, class, rank, family colours and personality drawn in.
// =====================================================================================================
const PW=64,PH=80,BASEPW=32,BASEPH=40,PCACHE=new Map();
const EYES=['#3b2a1a','#2f4f7f','#3d6b3a','#6b4b2a','#5a5a5a','#2a2a2a'],SKIN0=['#f3d3b5','#e2b48c','#c78e60','#9a6a44','#6b472d'];
const EMB=[['..#..','.###.','#####','.###.','..#..'],['#.#.#','#####','.###.','.###.','.###.'],['.##..','#....','#....','#....','.##..'],
  ['..#..','.###.','#####','..#..','..#..'],['..#..','..#..','..#..','.###.','..#..'],['#...#','.#.#.','..#..','.#.#.','#...#'],
  ['#.#.#','.###.','#####','.###.','#.#.#'],['.#.#.','#####','#####','.###.','..#..'],['##.##','#####','.###.','..#..','..#..']];
const EMBN=['Diamond','Tower','Moon','Tree','Sword','Cross','Sun','Heart','Hawk'];
function houseOf(e){const n=e.house||(e.tribe&&e.tribe.name)||'Common',h=hsh(n);
  return {name:n,em:EMB[(h>>>9)%EMB.length],emName:EMBN[(h>>>9)%EMB.length],
    dark:`hsl(${h%360},35%,17%)`,mid:`hsl(${h%360},45%,33%)`,light:`hsl(${h%360},62%,64%)`};}
function shade(hex,f){const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return hex;const n=parseInt(m[1],16);let r=n>>16,g=n>>8&255,b=n&255;
  const t=f<0?0:255,p=Math.abs(f);r=Math.round(r+(t-r)*p);g=Math.round(g+(t-g)*p);b=Math.round(b+(t-b)*p);return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1);}
function pkey(e){const L=life(e),T=e.tribe;
  return [e.id,stageOf(e),L.cls,folkOf(e),T&&T.chief===e?'R':T&&T.heir===e?'H':'',ptOf(e).join(','),e.hairColor||'',e.house||'',e.dead?1:0].join('|');}
function portrait(e){const k=pkey(e);let p=PCACHE.get(e.id);if(p&&p.k===k)return p.c;
  let c=null;try{c=drawPortrait(e);}catch(er){if(!TM._pw){TM._pw=1;console.warn('portrait',er);}c=cnv(PW,PH);}
  PCACHE.delete(e.id);PCACHE.set(e.id,{k,c,u:null});if(PCACHE.size>1500)PCACHE.delete(PCACHE.keys().next().value);return c;}
function portraitURL(e){portrait(e);const p=PCACHE.get(e.id);if(!p.u){try{p.u=p.c.toDataURL();}catch(er){p.function drawPortrait(e){
  const L=life(e),f=folkOf(e),sx=sexOf(e),st=stageOf(e),r=rng(L.sd^0x9e3779b9),T=e.tribe,cls=L.cls||'worker',HO=houseOf(e);
  const ruler=!!(T&&T.chief===e&&st!=='child'),heir=!!(T&&T.heir===e&&!ruler),child=st==='child',old=st==='old',man=sx==='M';
  const tr=new Set(ptOf(e));const pk=a=>a[Math.floor(r()*a.length)];
  // --- head size and face shape ---
  const cx=16;let hw=child?5:(f==='orc'?6:pk([5,5,6]));let ht=child?13:9,hb=child?24:(f==='dwarf'?20:22);
  if(tr.has('ambitious')&&!child){ht--;hb--;}
  const shape=pk(['oval','square','round','long']);if(shape==='long'&&!child)hb++;if(shape==='round'&&!child)hw=Math.min(6,hw+1);
  // --- colours ---
  const skin=f==='orc'?pk(['#86a84e','#7a9c48','#93b35a','#6f8f44']):f==='elf'?pk(['#f6e0cc','#f3d3b5','#ecd2bc']):f==='e'?pk(['#f6e3d3','#f3d3b5']):(SKIN0[Math.min(4,Math.max(0,e.skin|0))]||SKIN0[1]);
  const sk2=shade(skin,-.18),sk3=shade(skin,-.32);
  let hair=e.hairColor||pk(['#2a1a10','#5a3a22','#8a5a2e','#e7c56a','#a8432a','#151010']);if(f==='e')hair=e.hairColor||'#e8e2d0';if(f==='orc'&&!e.hairColor)hair=pk(['#151010','#3b2717','#5a3a22']);
  if(old)hair=pk(['#cfcfcf','#e6e6e6','#b8b8b8']);const hair2=shade(hair,-.28),hair3=shade(hair,.22);
  const eye=pk(EYES),lip=shade(skin,-.4);
  const fig=cnv(BASEPW,BASEPH),g=fig.getContext('2d');g.imageSmoothingEnabled=false;
  const P=(x,y,w,h,col)=>{if(w<=0||h<=0)return;g.fillStyle=col;g.fillRect(x,y,w,h);};
  // --- hood and long hair that hang behind the head ---
  const hood=cls==='hunter'&&!child&&!ruler&&r()<.6;const hoodC=pk(['#3f5a32','#4a3a24','#384a3a','#5a4a2a']);
  const hs=child?(man?pk(['short','short','crop']):pk(['long','bob','ponytail'])):man?
    (old&&r()<.4?'bald':f==='orc'?pk(['mohawk','crop','topknot','short']):f==='elf'?pk(['long','long','short','tied']):f==='dwarf'?pk(['short','crop','bald']):pk(['short','crop','long','tied','short'])):
    pk(f==='dwarf'?['braid','braid','bun']:['long','long','bun','braid','bob','ponytail']);
  if(hood)P(cx-hw-3,ht-2,hw*2+6,hb-ht+6,hoodC);
  else if(hs==='long'){P(cx-hw-2,ht+1,2,hb-ht+(man?2:7),hair2);P(cx+hw,ht+1,2,hb-ht+(man?2:7),hair2);}
  else if(hs==='braid'){for(let y=ht+3;y<hb+9;y++)P(cx+hw+((y&1)?0:1),y,2,1,(y&1)?hair:hair2);}
  else if(hs==='ponytail'){P(cx+hw,ht+2,2,hb-ht+2,hair2);P(cx+hw+1,ht+3,1,hb-ht,hair);}
  // --- shoulders and clothes by class and rank ---
  const ts=hb+3,sw=child?7:f==='dwarf'?11:f==='orc'?12:man?10:9;
  let cloth=cls==='warrior'?'#8a929a':cls==='hunter'?'#6e4c2c':cls==='scholar'?pk(['#3b4a7a','#4b3570','#3a3a48','#2f5a5a']):cls==='trader'?pk(['#7a2f2f','#2f6a6a','#8a6a20','#5a2f6a']):pk(['#7a5a3a','#5f6b3a','#8a7448','#6a5040','#7f6a5a']);
  if(child)cloth=pk(['#c9b48a','#9ab0c8','#c99a9a','#a8c090']);if(ruler)cloth=pk(['#7a1f2a','#4b2a6a','#1f3f7a']);if(heir&&!child)cloth=HO.mid;
  const cl2=shade(cloth,-.22),cl3=shade(cloth,.2);
  for(let y=ts;y<BASEPH;y++){const w=y===ts?sw-3:y===ts+1?sw-1:sw;P(cx-w,y,w*2,1,cloth);P(cx-w,y,1,1,cl3);P(cx+w-1,y,1,1,cl2);}
  P(cx-2,hb,4,4,sk2);P(cx-2,hb,4,1,sk3);
  if(ruler){for(let x=cx-sw+1;x<cx+sw-1;x++){P(x,ts,1,2,'#f4f1e8');if((x+ts)%3===0)P(x,ts+1,1,1,'#222');}P(cx-1,ts+3,2,2,'#e8c45a');P(cx,ts+4,1,1,'#c0302a');}
  else if(child)P(cx-2,ts,4,1,sk2);
  else if(cls==='warrior'){P(cx-sw,ts+1,5,2,'#c3c9ce');P(cx+sw-5,ts+1,5,2,'#c3c9ce');P(cx-sw+2,ts+1,1,1,'#5a6066');P(cx+sw-3,ts+1,1,1,'#5a6066');
    P(cx-3,ts+2,6,PH-ts-2,HO.mid);P(cx-3,ts+2,1,PH-ts-2,HO.dark);P(cx+2,ts+2,1,PH-ts-2,HO.dark);
    for(let y=0;y<4;y++)for(let x=1;x<4;x++)if(HO.em[y][x]==='#')P(cx-2+x-1,ts+4+y,1,1,HO.light);}
  else if(cls==='hunter'){for(let i=0;i<PH-ts;i++)P(cx-sw+2+i,ts+i,2,1,'#3e2a18');if(hood){P(cx-sw,ts,3,PH-ts,hoodC);P(cx+sw-3,ts,3,PH-ts,hoodC);}P(cx+sw-2,ts-3,1,3,'#d8d0b8');P(cx+sw-1,ts-2,1,2,'#a8432a');}
  else if(cls==='scholar'){P(cx-1,ts,2,PH-ts,cl3);P(cx-3,ts,1,3,'#d8c070');P(cx+2,ts,1,3,'#d8c070');}
  else if(cls==='trader'){P(cx-sw+1,ts,sw*2-2,2,'#d8cdb8');P(cx-sw+1,ts+1,sw*2-2,1,'#bfb39c');for(let x=cx-4;x<=cx+3;x++)P(x,ts+3+((x===cx-4||x===cx+3)?0:1),1,1,'#e8c45a');}
  else{P(cx-1,ts,2,3,sk2);P(cx,ts+3,1,1,sk2);if(r()<.4)P(cx-4,ts+4,8,PH-ts-4,shade(cloth,.35));}
  if(tr.has('greedy')&&!child){for(let x=cx-3;x<=cx+2;x++)P(x,ts+2,1,1,'#f0cf5a');P(cx-1,ts+3,2,2,'#2fa36a');P(cx-1,ts+3,1,1,'#7fe0b0');}
  if(tr.has('loyal')&&!child){P(cx-sw+3,ts+4,3,3,HO.light);P(cx-sw+4,ts+5,1,1,HO.dark);}
  // --- head ---
  for(let y=ht;y<=hb;y++){let w=hw;if(y===ht)w=hw-2;else if(y===ht+1)w=hw-1;
    const fb=hb-y;if(shape==='oval'||shape==='long'){if(fb<3)w=hw-(3-fb);}else if(shape==='round'){if(fb<2)w=hw-(2-fb)*2;}else if(fb<1)w=hw-1;
    if(child&&fb<3)w=hw-(3-fb);P(cx-w,y,w*2,1,skin);P(cx+w-1,y,1,1,sk2);}
  P(cx-hw+1,hb-1,hw*2-2,1,sk2);
  const ey=ht+Math.round((hb-ht)*.45);
  if(f==='elf'){P(cx-hw-1,ey-2,1,3,skin);P(cx-hw-2,ey-3,1,2,skin);P(cx-hw-3,ey-4,1,1,skin);P(cx+hw,ey-2,1,3,sk2);P(cx+hw+1,ey-3,1,2,sk2);P(cx+hw+2,ey-4,1,1,sk2);}
  else if(f==='orc'){P(cx-hw-1,ey-2,1,3,skin);P(cx-hw-2,ey-3,1,1,skin);P(cx+hw,ey-2,1,3,sk2);P(cx+hw+1,ey-3,1,1,sk2);}
  else{P(cx-hw-1,ey-1,1,3,skin);P(cx+hw,ey-1,1,3,sk2);}
  if(tr.has('greedy')&&!child)P(cx-hw-1,ey+2,1,1,'#f0cf5a');
  // eyes
  const exL=cx-3,exR=cx+1,eh=child?2:1;
  if(tr.has('coward')&&!child){P(exL,ey-1,2,2,'#f4f1ea');P(exR,ey-1,2,2,'#f4f1ea');P(exL+1,ey,1,1,eye);P(exR,ey,1,1,eye);}
  else{P(exL,ey,2,eh,'#f4f1ea');P(exR,ey,2,eh,'#f4f1ea');P(exL+1,ey,1,eh,eye);P(exR,ey,1,eh,eye);if(child)P(exL+1,ey,1,1,'#ffffff');}
  if(tr.has('lazy')&&!child){P(exL,ey,2,1,sk3);P(exR,ey,2,1,sk3);P(exL+1,ey+1,1,1,eye);P(exR,ey+1,1,1,eye);}
  if(f==='orc'){P(exL+1,ey,1,1,'#e8d040');P(exR,ey,1,1,'#e8d040');}
  // brows
  const bc=old?shade(hair,-.1):hair2,by=ey-2;
  if(tr.has('hotheaded')){P(exL,by,1,1,bc);P(exL+1,by+1,1,1,bc);P(exR+1,by,1,1,bc);P(exR,by+1,1,1,bc);}
  else if(tr.has('coward')&&!child){P(exL,by,1,1,bc);P(exL+1,by-1,1,1,bc);P(exR,by-1,1,1,bc);P(exR+1,by,1,1,bc);}
  else{const up=tr.has('ambitious')?1:0;P(exL,by-up,2,1,bc);P(exR,by-up-(tr.has('curious')?1:0),2,1,bc);}
  // nose and mouth
  if(f==='orc'){P(cx-1,ey+2,2,1,sk3);P(cx-1,ey+1,2,1,sk2);}else{P(cx,ey+1,1,2,sk2);P(cx-1,ey+2,1,1,sk2);}
  const my=ey+(child?4:5);
  if(tr.has('kind')){P(cx-2,my-1,1,1,lip);P(cx-1,my,3,1,lip);P(cx+2,my-1,1,1,lip);P(cx-4,my-2,1,1,'#e89a8a');P(cx+3,my-2,1,1,'#e89a8a');}
  else if(tr.has('hotheaded')){P(cx-2,my+1,1,1,lip);P(cx-1,my,3,1,lip);P(cx+2,my+1,1,1,lip);}
  else if(tr.has('greedy')){P(cx-1,my,3,1,lip);P(cx+2,my-1,1,1,lip);}
  else if(tr.has('coward')){P(cx-2,my,1,1,lip);P(cx-1,my+1,1,1,lip);P(cx,my,1,1,lip);P(cx+1,my+1,1,1,lip);}
  else P(cx-1,my,3,1,lip);
  if(f==='orc'&&!child){P(cx-2,my-1,1,2,'#f4efe0');P(cx+2,my-1,1,2,'#f4efe0');}
  // age lines and scars
  if(old){P(exL-1,ey+2,1,1,sk3);P(exR+2,ey+2,1,1,sk3);P(cx-2,ht+2,4,1,sk2);P(cx-3,my-1,1,2,sk2);P(cx+3,my-1,1,2,sk2);}
  if(!child&&(tr.has('brave')||(cls==='warrior'&&r()<.35))){for(let i=0;i<5;i++)P(cx+2+(i>>1),ey-3+i,1,1,'#d9898a');}
  // beard
  const bearded=man&&!child&&(f==='dwarf'||(f==='elf'?r()<.1:f==='orc'?r()<.25:r()<(old?.8:.5)));
  if(bearded){const bs=f==='dwarf'?'long':old&&r()<.5?'long':pk(['stubble','short','full','goatee']);const bc2=old?hair:hair2;
    if(bs==='stubble'){for(let y=my-1;y<=hb;y++)for(let x=cx-hw+1;x<cx+hw-1;x++)if(((x+y)&1)&&!(y===my&&x>=cx-1&&x<=cx+1))P(x,y,1,1,sk3);}
    else if(bs==='goatee'){P(cx-2,my-1,5,1,bc2);P(cx-1,my+1,3,hb-my+1,bc2);}
    else{const ext=bs==='short'?1:bs==='full'?3:8;for(let y=my-1;y<=hb+ext;y++){let w=y<=hb?hw-1:Math.max(1,hw-1-(y-hb));if(bs==='long'&&y>hb)w=Math.max(2,hw-Math.floor((y-hb)/3));
        for(let x=cx-w;x<cx+w;x++){if(y===my&&x>=cx-1&&x<=cx+1)continue;P(x,y,1,1,((x+y)%4===0)?bc2:hair);}}
      P(cx-1,my,3,1,lip);}}
  // hair on top
  if(!hood){
    if(hs!=='bald'){P(cx-hw+1,ht-2,hw*2-2,1,hair2);P(cx-hw,ht-1,hw*2,1,hair);P(cx-hw-1,ht,hw*2+2,2,hair);P(cx-hw+1,ht-1,3,1,hair3);
      const part=(L.sd>>>4)&1;P(part?cx-hw:cx+1,ht+2,hw-1,1,hair);P(cx-hw-1,ht+2,1,ey-ht-1,hair);P(cx+hw,ht+2,1,ey-ht-1,hair2);}
    else{P(cx-hw-1,ey-2,1,3,hair);P(cx+hw,ey-2,1,3,hair2);P(cx-2,ht,3,1,shade(skin,.15));}
    if(hs==='mohawk'){P(cx-1,ht-5,2,5,hair);P(cx-1,ht-5,1,5,hair3);}
    if(hs==='topknot'){P(cx-1,ht-4,3,2,hair2);P(cx,ht-5,1,1,hair);}
    if(hs==='bun'){P(cx-2,ht-5,4,3,hair);P(cx-1,ht-5,2,1,hair3);}
    if(hs==='bob'){P(cx-hw-1,ht+2,2,hb-ht-3,hair);P(cx+hw-1,ht+2,2,hb-ht-3,hair2);}
    if(hs==='long'){P(cx-hw-1,ht+2,1,hb-ht+(man?0:3),hair);P(cx+hw,ht+2,1,hb-ht+(man?0:3),hair2);}
    if(hs==='tied')P(cx+hw,ht+1,2,3,hair2);}
  else{P(cx-hw-1,ht-1,hw*2+2,2,hoodC);P(cx-hw,ht+1,hw*2,1,hair);P(cx-hw-1,ht+1,1,ey-ht,hoodC);P(cx+hw,ht+1,1,ey-ht,hoodC);}
  // pointed ears show through the hair
  if(f==='elf'&&!hood){P(cx-hw-2,ey-3,1,3,skin);P(cx-hw-3,ey-5,1,3,skin);P(cx-hw-4,ey-6,1,2,sk2);P(cx+hw+1,ey-3,1,3,sk2);P(cx+hw+2,ey-5,1,3,sk2);P(cx+hw+3,ey-6,1,2,sk3);}
  else if(f==='orc'&&!hood){P(cx-hw-2,ey-2,1,2,skin);P(cx-hw-3,ey-3,1,1,skin);P(cx+hw+1,ey-2,1,2,sk2);P(cx+hw+2,ey-3,1,1,sk2);}
  // helmets, crowns, headbands, spectacles, sweat
  const helm=cls==='warrior'&&!child&&!ruler&&r()<.35;
  if(helm){P(cx-hw-1,ht-2,hw*2+2,4,'#9aa2aa');P(cx-hw-1,ht-2,hw*2+2,1,'#c9ced3');P(cx-hw-1,ht+1,hw*2+2,1,'#6a7076');P(cx,ht+2,1,ey-ht,'#8a929a');}
  if(ruler){const gc=f==='orc'?'#e8dcc0':'#e8c45a';if(man){P(cx-hw,ht-2,hw*2,2,gc);P(cx-hw,ht-4,1,2,gc);P(cx-1,ht-5,2,3,gc);P(cx+hw-1,ht-4,1,2,gc);P(cx-1,ht-2,1,1,'#c0302a');P(cx+2,ht-2,1,1,'#2f6ad0');}
    else{P(cx-hw+1,ht-1,hw*2-2,1,gc);P(cx-1,ht-3,2,2,gc);P(cx-3,ht-2,1,1,gc);P(cx+2,ht-2,1,1,gc);P(cx-1,ht-2,1,1,'#c0302a');}}
  else if(heir){P(cx-hw,ht-1,hw*2,1,'#e8c45a');P(cx,ht-2,1,1,'#e8c45a');}
  if(tr.has('hardworking')&&!child&&!helm&&!ruler&&!hood&&(cls==='worker'||cls==='warrior')){P(cx-hw-1,ht+1,hw*2+2,1,'#a8432a');P(cx+hw,ht+2,2,1,'#a8432a');}
  if(!child&&cls==='scholar'&&(tr.has('curious')||r()<.4)){const sc='#d8c070';P(exL-1,ey-1,4,1,sc);P(exL-1,ey+1,4,1,sc);P(exL-1,ey,1,1,sc);P(exL+2,ey,1,1,sc);P(exR-1,ey-1,4,1,sc);P(exR-1,ey+1,4,1,sc);P(exR+2,ey,1,1,sc);}
  if(tr.has('coward')&&!child)P(cx+hw+1,ht+3,1,2,'#9fd0ff');
  // dark outline around the figure, like the map sprites
  const id=g.getImageData(0,0,BASEPW,BASEPH),d=id.data,op=i=>d[i*4+3]>12,ed=[];
  for(let y=0;y<BASEPH;y++)for(let x=0;x<BASEPW;x++){const i=y*PW+x;if(op(i))continue;if((x>0&&op(i-1))||(x<PW-1&&op(i+1))||(y>0&&op(i-PW))||(y<PH-1&&op(i+PW)))ed.push(i);}
  for(const i of ed){d[i*4]=36;d[i*4+1]=30;d[i*4+2]=24;d[i*4+3]=255;}g.putImageData(id,0,0);
  // background in the family colours, with the family emblem in the corner
  const out=cnv(PW,PH),o=out.getContext('2d');o.imageSmoothingEnabled=false;o.fillStyle=HO.dark;o.fillRect(0,0,PW,PH);
  o.fillStyle=HO.mid;o.fillRect(2,2,PW-4,PH-4);o.globalAlpha=.2;o.fillStyle='#000';o.fillRect(2,PH-12,PW-4,10);o.globalAlpha=1;
  o.fillStyle=HO.light;for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(HO.em[y][x]==='#')o.fillRect(PW-8+x,3+y,1,1);
  o.drawImage(fig,0,0,PW,PH);
  // Fine 16-bit portrait pass: small independent pixel clusters add material and facial definition.
  const D=(x,y,w,h,c)=>{o.fillStyle=c;o.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
  const dot=(x,y,c)=>D(x,y,1,1,c);
  const X=v=>v*2;
  // Hair strands and highlights, kept inside the existing silhouette.
  for(let n=0;n<18;n++){const xx=X(cx-hw+1)+Math.floor(r()*Math.max(2,hw*4-2));const yy=X(ht-1)+Math.floor(r()*8);dot(xx,yy,n%3===0?hair3:hair2);}
  if(hs==='long'||hs==='braid'||hs==='ponytail'||hs==='bob'){for(let side of [-1,1])for(let n=0;n<7;n++){const xx=X(cx+side*(hw-1));const yy=X(ht+4+n*2);dot(xx,yy,n%2?hair2:hair3);}}
  // Eye catchlights, cheek planes, nose and mouth definition.
  dot(X(exL)+1,X(ey)+1,'#fff8e8');dot(X(exR)+1,X(ey)+1,'#fff8e8');
  D(X(cx-hw+2),X(ey+3),2,2,shade(skin,.13));D(X(cx+hw-4),X(ey+3),2,2,shade(skin,.13));
  D(X(cx),X(ey+2),2,3,sk2);D(X(cx-2),X(my),8,1,lip);
  if(!child){dot(X(cx-hw+3),X(ey+6),'#d98f82');dot(X(cx+hw-4),X(ey+6),'#d98f82');}
  // Beard texture and age highlights.
  if(bearded){for(let n=0;n<28;n++){const xx=X(cx-hw+1)+Math.floor(r()*Math.max(2,hw*4-2));const yy=X(my+2)+Math.floor(r()*Math.max(2,hb-my+5));dot(xx,yy,n%4===0?hair3:hair2);}}
  if(old){D(X(cx-hw+2),X(ey+5),3,1,shade(skin,-.12));D(X(cx+hw-5),X(ey+5),3,1,shade(skin,-.12));}
  // Fabric folds, stitching, metal glints and rank insignia.
  for(let n=0;n<16;n++){const xx=X(cx-sw+2)+Math.floor(r()*Math.max(2,sw*4-4));const yy=X(ts+4)+Math.floor(r()*Math.max(2,BASEPH-ts-5));dot(xx,yy,n%3===0?cl3:cl2);}
  D(X(cx-6),X(ts+4),3,2,cl3);D(X(cx+3),X(ts+7),2,5,cl2);
  if(cls==='warrior'){D(X(cx-sw+2),X(ts+2),8,3,'#d7dce0');D(X(cx+sw-10),X(ts+2),8,3,'#87919b');}
  if(ruler||heir){D(X(cx-3),X(ts+10),6,3,'#f1d071');dot(X(cx),X(ts+11),'#fff0a8');}
  // Warm edge light separates the portrait from its house-coloured backdrop.
  for(let n=0;n<8;n++){dot(2+Math.floor(r()*4),8+Math.floor(r()*(PH-16)),HO.light);dot(PW-6+Math.floor(r()*4),8+Math.floor(r()*(PH-16)),HO.light);}

  if(e.dead){const im=o.getImageData(0,0,PW,PH),q=im.data;for(let i=0;i<q.length;i+=4){const v=(q[i]*.3+q[i+1]*.59+q[i+2]*.11)*.85;q[i]=q[i+1]=q[i+2]=v;}o.putImageData(im,0,0);}
  return out;}
0);}
  return out;}

// =====================================================================================================
// THRONE MODE UI: notices, and person / court / war / battle panels with portraits
// =====================================================================================================
const css=document.createElement('style');css.textContent=`
#tmNotes{position:fixed;right:12px;top:64px;z-index:60;display:flex;flex-direction:column;gap:6px;width:min(300px,78vw);pointer-events:none}
#tmNotes .tmn{pointer-events:auto;display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;border:1px solid #6a5426;background:rgba(36,29,20,.95);color:#f3e6c4;cursor:pointer;font:13px/1.3 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4);text-align:left}
#tmNotes .tmn:hover,#tmNotes .tmn:focus-visible{border-color:#ffd166;outline:none}
#tmNotes .tmn b{display:block;font-size:13.5px}#tmNotes .tmn small{opacity:.85}#tmNotes .x{margin-left:auto;align-self:flex-start;opacity:.75;padding:0 6px;font-size:16px;background:none;border:0;color:inherit;cursor:pointer}
.tmpt{image-rendering:pixelated;image-rendering:crisp-edges;display:block;border-radius:6px;border:2px solid #6a5426;background:#1d1812;flex:none}
#tmPanel{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(10,8,5,.55);padding:10px}
#tmPanel.on{display:flex}
#tmPanel .box{width:min(640px,100%);max-height:88vh;overflow:auto;padding:14px 16px;border-radius:14px;border:1px solid #6a5426;background:#241d14;color:#f3e6c4;font:14px/1.45 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#tmPanel .hd{display:flex;align-items:center;gap:8px;font-size:12.5px;letter-spacing:.05em;text-transform:uppercase;color:#d4a017}
#tmPanel .hd .cl{margin-left:auto;min-width:40px;min-height:36px;border-radius:8px;border:1px solid #6a5426;background:#2e271c;color:#f3e6c4;cursor:pointer;font-size:18px}
#tmPanel h2{margin:4px 0 8px;font-size:20px;color:#ffd166}#tmPanel h3{margin:12px 0 6px;font-size:14px;color:#ffd166}
#tmPanel .row{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}
#tmPanel .sub{opacity:.88;font-size:13px}#tmPanel .chips{display:flex;flex-wrap:wrap;gap:6px}
#tmPanel .chip{display:inline-flex;align-items:center;gap:4px;padding:3px 4px 3px 9px;border-radius:999px;border:1px solid #6a5426;background:#2e271c;font-size:13px}
#tmPanel .chip button{border:0;background:none;color:#f3e6c4;cursor:pointer;font-size:15px;min-width:26px;min-height:26px;border-radius:999px;opacity:.8}
#tmPanel select,#tmPanel .btn{min-height:36px;padding:0 10px;border-radius:8px;border:1px solid #6a5426;background:#2e271c;color:#f3e6c4;font:inherit;cursor:pointer;max-width:100%}
#tmPanel .btn:hover,#tmPanel .btn:focus-visible,#tmPanel .chip button:hover,#tmPanel .chip button:focus-visible,#tmPanel select:focus-visible{border-color:#ffd166;outline:none}
#tmPanel .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
#tmPanel .pc{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;border-radius:10px;border:1px solid #4a3c22;background:#2a2218;cursor:pointer;font:inherit;font-size:12px;text-align:center;color:#f3e6c4}
#tmPanel .pc:hover,#tmPanel .pc:focus-visible{border-color:#ffd166;outline:none}#tmPanel .pc .r{opacity:.8;font-size:11.5px}
#tmPanel .vs{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:start;text-align:center}
#tmPanel .vs .pc{margin:0 auto}
#tmPanel .bar{height:12px;border-radius:6px;background:#3a2f20;overflow:hidden;display:flex;margin:6px 0 4px}#tmPanel .bar i{display:block;height:100%}
#tmPanel .story span{display:block;font-size:13px}#tmPanel .story i{opacity:.7}
#dyCard .tmstrip{display:flex;gap:12px;justify-content:center;margin:8px 0 4px;flex-wrap:wrap}#dyCard .tmstrip figure{margin:0;text-align:center;font-size:12px;color:#f3e6c4}#dyCard .tmstrip .tmpt{margin:0 auto 3px}
.kbtm{display:flex;gap:8px;align-items:center;margin-bottom:6px}
.tmib{min-height:32px;padding:0 9px;border-radius:8px;border:1px solid #6a5426;background:#2e271c;color:#f3e6c4;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}
.tmib:hover,.tmib:focus-visible{border-color:#ffd166;outline:none}
#logwrap .tmlog{margin-left:6px;cursor:pointer;opacity:.85}
@media (max-width:520px){#tmPanel .vs{grid-template-columns:1fr}#tmPanel .vs>div:nth-child(2){display:none}}`;document.head.appendChild(css);
let notesEl=null,panelEl=null;
const PEOPLE=new Map();const remember=e=>{if(e&&e.id!=null){PEOPLE.delete(e.id);PEOPLE.set(e.id,e);}if(PEOPLE.size>800)PEOPLE.delete(PEOPLE.keys().next().value);return e;};
const findP=id=>{const k=+id;return PEOPLE.get(k)||ents.find(o=>o.id===k)||(typeof PREG!=='undefined'&&PREG&&PREG.get&&PREG.get(k))||null;};
function img(e,s,alt){remember(e);return `<img class="tmpt" src="${portraitURL(e)}" width="${BASEPW*s}" height="${BASEPH*s}" alt="${esc(alt||('Portrait of '+(e.name||'someone')))}">`;}
function card(e,role){if(!e)return '';return `<button class="pc" data-tmp="${e.id}" aria-label="${esc((e.name||'Someone')+(role?', '+role:''))}">${img(e,2)}<b>${esc(e.name||'?')}</b>${role?`<span class="r">${esc(role)}</span>`:''}</button>`;}
function notice(n){if(typeof document==='undefined')return;if(n.who)remember(n.who);
  if(!TM.on)return;if(TM.notes.some(o=>o.t===n.t))return;n.at=Date.now();TM.notes.unshift(n);if(TM.notes.length>4)TM.notes.length=4;drawNotes();}
function drawNotes(){if(!notesEl){notesEl=document.createElement('div');notesEl.id='tmNotes';notesEl.setAttribute('aria-live','polite');document.body.appendChild(notesEl);
    notesEl.addEventListener('click',ev=>{const b=ev.target.closest('[data-tmn]');if(!b)return;const i=+b.dataset.tmn,n=TM.notes[i];if(!n)return;
      TM.notes.splice(i,1);drawNotes();if(!ev.target.closest('.x'))openNotice(n);});
    notesEl.addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.classList.contains('tmn')){ev.preventDefault();ev.target.click();}});}
  const now=Date.now();TM.notes=TM.notes.filter(n=>now-n.at<25000);
  notesEl.innerHTML=TM.notes.map((n,i)=>`<div class="tmn" role="button" tabindex="0" data-tmn="${i}" aria-label="${esc(n.t)}. Open in Throne Mode">${n.who?img(n.who,1):`<span style="font-size:22px">${n.ic}</span>`}<span><b>${n.ic} ${esc(n.t)}</b><small>${esc(n.txt)}</small></span><button class="x" aria-label="Dismiss">×</button></div>`).join('');}
setInterval(()=>{if(TM.notes.length)drawNotes();},5000);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&panelEl&&panelEl.classList.contains('on')){ev.stopPropagation();closePanel();}},true);
function openNotice(n){if(n.kind==='war')return openWar(n.war);if(n.kind==='battle')return openBattle(n.battle);if(n.kind==='draft')return openCourt(n.T,n);if(n.kind==='ruler')return openCourt(n.T);if(n.who)openPerson(n.who);}
let lastFocus=null;
function panel(html){if(!panelEl){panelEl=document.createElement('div');panelEl.id='tmPanel';panelEl.setAttribute('role','dialog');panelEl.setAttribute('aria-modal','true');panelEl.setAttribute('aria-label','Throne Mode');document.body.appendChild(panelEl);
    panelEl.addEventListener('click',onPanelClick);panelEl.addEventListener('change',onPanelChange);}
  if(!panelEl.classList.contains('on'))lastFocus=document.activeElement;
  panelEl.innerHTML=`<div class="box">${html}</div>`;panelEl.classList.add('on');setTimeout(()=>{const b=panelEl.querySelector('.cl');if(b)b.focus();},20);}
function closePanel(){if(panelEl)panelEl.classList.remove('on');try{if(lastFocus&&lastFocus.focus)lastFocus.focus();}catch(er){}}
const head=(ic,txt)=>`<div class="hd">${ic} <span>Throne Mode · ${esc(txt)}</span><button class="cl" data-tmc aria-label="Close">×</button></div>`;
function roleOf(e){if(!e)return '';const T=e.tribe,L=life(e);if(e.dead)return 'Died';
  if(T&&T.chief===e)return titleOf(e,T);if(T&&T.heir===e)return 'Heir';
  const g=L.gov;if(g==='commander')return 'Army captain';if(g==='governor')return 'Governor';if(g==='diplomat')return 'Diplomat';if(g==='council')return 'Councillor';if(g==='elder')return 'Elder';
  if(!e.adult)return e.sex==='F'?'Girl':'Boy';return (L.drafted?'Drafted ':'')+(CLS[L.cls||'worker']||CLS.worker)[1];}
const RACEW={h:'Human',e:'Dragonblood',elf:'Elf',orc:'Orc',dwarf:'Dwarf'};
function ageWord(e){const st=stageOf(e),F=e.sex==='F';return st==='child'?(F?'girl':'boy'):st==='old'?(F?'old woman':'old man'):(F?'woman':'man');}
function openPerson(e){if(!e)return;remember(e);const L=life(e),T=e.tribe,HO=houseOf(e),age=ageOf(e);
  const pt=ptOf(e),cls=L.cls?CLS[L.cls]:null;
  const fam=[[e.father,'Father'],[e.mother,'Mother'],[e.spouse,e.spouse?(e.spouse.sex==='F'?'Wife':'Husband'):''],...((e.children||[]).slice(0,6).map(c=>[c,c&&c.sex==='F'?'Daughter':'Son']))].filter(x=>x[0]&&typeof x[0]==='object');
  const story=L.log.length?L.log.slice().reverse().map(x=>`<span>${x.i} ${esc(x.t)} <i>(age ${x.a}, year ${x.y})</i></span>`).join(''):'<span>🌿 No big life changes yet.</span>';
  const add=PKEYS.filter(k=>!pt.includes(k)&&!(TOPP[k]&&pt.includes(TOPP[k])));
  panel(`${head('👤',e.dead?'In memory':'Person')}<div class="row" data-tmid="${e.id}">${img(e,4)}<div style="flex:1;min-width:220px">
    <h2>${esc(e.name||'Someone')}</h2>
    <div class="sub">${esc(roleOf(e))} · ${RACEW[folkOf(e)]} ${ageWord(e)}, ${age}${T?` · ${esc(T.name)}`:''}</div>
    <div class="sub" style="margin-top:4px">House <b>${esc(HO.name)}</b> · ${HO.emName} emblem <span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${HO.mid};border:1px solid ${HO.light};vertical-align:-2px"></span></div>
    ${cls?`<div class="sub" style="margin-top:4px">${cls[0]} <b>${cls[1]}</b>${L.drafted?` (drafted from ${esc(CLS[L.drafted.from][1].toLowerCase())} in year ${L.drafted.y})`:''}: ${esc(cls[2])}</div>`:e.adult?'':`<div class="sub" style="margin-top:4px">🌱 Takes a class for life when grown.</div>`}
    <h3>Personality</h3><div class="chips">${pt.length?pt.map(k=>`<span class="chip" title="${esc(PT[k][2])}">${PT[k][0]} ${esc(PT[k][1])}${e.dead?'':`<button data-tmdel="${k}" aria-label="Remove ${esc(PT[k][1])}">×</button>`}</span>`).join(''):'<span class="sub">No personality traits.</span>'}</div>
    ${e.dead?'':`<div style="margin-top:6px"><select data-tmadd="${e.id}" aria-label="Add a personality trait"><option value="">+ Add a trait…</option>${add.map(k=>`<option value="${k}">${PT[k][0]} ${esc(PT[k][1])}: ${esc(PT[k][2])}</option>`).join('')}</select></div>
    <div class="sub" style="margin-top:4px">Traits never change on their own. Only you can add or remove them.</div>`}
  </div></div>
  ${fam.length?`<h3>Family</h3><div class="grid">${fam.map(([p,rl])=>card(p,rl)).join('')}</div>`:''}
  <h3>Life story</h3><div class="story">${story}</div>
  <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${e.dead?'':`<button class="btn" data-tmgo="${e.id}">📍 Show on map</button>`}${T&&!T.dead?`<button class="btn" data-tmcourt="${T.id}">👑 Court of ${esc(T.name)}</button>`:''}</div>`);}
function members(T){return T.members.filter(m=>m.kind==='human'&&!m.dead);}
function strength(T){const ms=members(T),ad=ms.filter(m=>m.adult);return {pop:ms.length,war:ad.filter(m=>clsOf(m)==='warrior').length,ad:ad.length};}
function openCourt(T,n){if(!T||T.dead){if(n&&n.who)openPerson(n.who);return;}const K=T.chief,s=strength(T);
  const council=[];const seen=new Set([K]);const push=(p,rl)=>{if(p&&!p.dead&&!seen.has(p)){seen.add(p);council.push([p,rl]);}};
  push(T.heir,'Heir');if(K&&K.spouse)push(K.spouse,K.spouse.sex==='F'?'Consort':'Consort');push(T.captain,'Army captain');push(T.governor,'Governor');push(T.diplomat,'Diplomat');
  for(const c of (T.council||[]))push(c,'Councillor');
  const kids=K?(K.children||[]).filter(c=>c&&!c.dead&&!seen.has(c)).slice(0,6):[];
  const wars=foesOf(T);
  panel(`${head('👑','Royal court')}<h2>${esc(T.name)}</h2>
  ${n&&n.kind==='draft'?`<p>${esc(n.txt)}</p><div class="grid">${n.list.map(m=>card(m,'Drafted'+(life(m).drafted?' '+CLS[life(m).drafted.from][1].toLowerCase():''))).join('')}</div>`:''}
  <div class="row" style="margin-top:8px">${K?`<button class="pc" data-tmp="${K.id}" style="min-width:150px">${img(K,4)}<b>${esc(titleOf(K,T))} ${esc(K.name)}</b><span class="r">${ptOf(K).map(k=>PT[k][0]+' '+PT[k][1]).join(' · ')||'No traits'}</span></button>`:'<p>The throne is empty.</p>'}
  <div style="flex:1;min-width:200px"><div class="sub">👥 ${s.pop} people · ⚔️ ${s.war} warriors of ${s.ad} grown</div>
   <div class="sub">🌾 ${Math.round(T.food||0)} food · 🪵 ${Math.round(T.wood||0)} wood · 🪨 ${Math.round(T.stone||0)} stone · ⛏️ ${Math.round(T.metal||0)} metal</div>
   ${wars.length?`<h3>At war with</h3><div class="chips">${wars.map(O=>`<button class="btn" data-tmwar="${T.id}|${O.id}">🗡️ ${esc(O.name)}</button>`).join('')}</div>`:'<div class="sub" style="margin-top:6px">🕊️ At peace.</div>'}
   ${TM.lastBattle&&(TM.lastBattle.a===T||TM.lastBattle.b===T)?`<div style="margin-top:8px"><button class="btn" data-tmbattle="1">⚔️ Last battle: ${esc(TM.lastBattle.place)}</button></div>`:''}</div></div>
  ${council.length?`<h3>Council and family</h3><div class="grid">${council.map(([p,rl])=>card(p,rl)).join('')}</div>`:''}
  ${kids.length?`<h3>Children of the ruler</h3><div class="grid">${kids.map(c=>card(c,c.sex==='F'?'Princess':'Prince')).join('')}</div>`:''}`);}
function side(T,s,max,col){const pct=max?Math.round(s.war/max*100):0;return `<div class="bar" title="${s.war} warriors"><i style="width:${pct}%;background:${col}"></i></div><div class="sub">⚔️ ${s.war} warriors · 👥 ${s.pop}</div><div class="sub">⛏️ ${Math.round(T.metal||0)} metal · 🌾 ${Math.round(T.food||0)} food</div>`;}
function openWar(w){if(!w||!w.a||!w.b)return;const A=w.a,B=w.b;const sa=strength(A),sb=strength(B),mx=Math.max(sa.war,sb.war,1);const KA=A.chief,KB=B.chief;
  const al=T=>[...(T.allies||[])].map(id=>tribeById.get(id)).filter(O=>O&&!O.dead).map(O=>O.name).join(', ')||'none';
  panel(`${head('🗡️','War')}<h2>${esc(A.name)} against ${esc(B.name)}</h2><div class="sub">${w.year!=null?'Declared in year '+w.year:''}${A.dead||B.dead?' · one side has fallen':A.wars&&A.wars.has(B.id)?' · still at war':' · now at peace'}</div>
  <div class="vs" style="margin-top:10px"><div>${KA&&!KA.dead?card(KA,titleOf(KA,A)+' of '+A.name):`<b>${esc(A.name)}</b>`}${side(A,sa,mx,'#c0302a')}<div class="sub">Allies: ${esc(al(A))}</div></div><div style="font-size:28px" aria-hidden="true">⚔️</div>
  <div>${KB&&!KB.dead?card(KB,titleOf(KB,B)+' of '+B.name):`<b>${esc(B.name)}</b>`}${side(B,sb,mx,'#2f6ad0')}<div class="sub">Allies: ${esc(al(B))}</div></div></div>`);}
function openBattle(b){if(!b)return;
  panel(`${head('⚔️','Battle')}<h2>Battle at ${esc(b.place)}</h2><div class="sub">Year ${b.year} · ${b.win?esc(b.win.name)+' won':'No clear winner'}</div>
  <div class="vs" style="margin-top:10px"><div>${b.ca?card(b.ca,'Led '+b.a.name):`<b>${esc(b.a.name)}</b>`}<div class="sub">💀 ${b.da} fallen</div>${b.win===b.a?'<div>🏆 Victory</div>':''}</div><div style="font-size:28px" aria-hidden="true">⚔️</div>
  <div>${b.cb?card(b.cb,'Led '+b.b.name):`<b>${esc(b.b.name)}</b>`}<div class="sub">💀 ${b.db} fallen</div>${b.win===b.b?'<div>🏆 Victory</div>':''}</div></div>
  ${b.fallen.length?`<h3>Among the fallen</h3><div class="grid">${b.fallen.map(p=>card(p,p.tribe?p.tribe.name:'')).join('')}</div>`:''}
  <div style="margin-top:10px"><button class="btn" data-tmxy="${b.x}|${b.y}">📍 Show the battlefield</button></div>`);}
function onPanelClick(ev){const t=ev.target;
  if(t===panelEl||t.closest('[data-tmc]')){closePanel();return;}
  const p=t.closest('[data-tmp]');if(p){openPerson(findP(p.dataset.tmp));return;}
  const d=t.closest('[data-tmdel]');if(d){const row=panelEl.querySelector('[data-tmid]');const e=row&&findP(row.dataset.tmid);const k=d.dataset.tmdel;
    if(e&&PT[k]){e.traits=(e.traits||[]).filter(x=>x!==k);note(e,`Lost the ${PT[k][1].toLowerCase()} trait by the gods' hand`,'✂️');openPerson(e);try{updateInspector(true);}catch(er){}}return;}
  const go=t.closest('[data-tmgo]');if(go){const e=findP(go.dataset.tmgo);closePanel();if(e&&!e.dead){selected=e;selTribe=null;centerOn(e.x,e.y);try{updateInspector(true);}catch(er){}}return;}
  const c=t.closest('[data-tmcourt]');if(c){openCourt(tribeById.get(+c.dataset.tmcourt));return;}
  const w=t.closest('[data-tmwar]');if(w){const [a,b]=w.dataset.tmwar.split('|').map(Number);openWar({a:tribeById.get(a),b:tribeById.get(b)});return;}
  if(t.closest('[data-tmbattle]')){openBattle(TM.lastBattle);return;}
  const xy=t.closest('[data-tmxy]');if(xy){const [x,y]=xy.dataset.tmxy.split('|').map(Number);closePanel();centerOn(x,y);}}
function onPanelChange(ev){const s=ev.target.closest('[data-tmadd]');if(!s||!s.value)return;const e=findP(s.dataset.tmadd),k=s.value;if(!e||!PT[k])return;
  try{addTrait(e,k);}catch(er){}if(!hasT(e,k)){if(!e.traits)e.traits=[];const o=TOPP[k];if(o)e.traits=e.traits.filter(x=>x!==o);e.traits.push(k);}
  note(e,`Became ${PT[k][1].toLowerCase()} by the gods' hand`,'🧬');openPerson(e);try{updateInspector(true);}catch(er){}}

// ---------- inspector: portrait, class and a way into Throne Mode ----------
// ---------- person panel: the portrait at the top, one class per person, pixel icons in the game's style ----------
// Each icon is a 12x12 grid drawn here by hand ('.' = clear); a dark rim is added round it, like the game's other pixel art.
const ICO={
pin:[{r:'#a8322a',R:'#e04a3a',w:'#ffd9c8',g:'#8a8a8a'},['....rrrr....','...rRRRRr...','..rRRwwRRr..','..rRwwwwRr..','..rRRwwRRr..','..rRRRRRRr..','...rRRRRr...','....rRRr....','.....rr.....','.....gg.....','.....gg.....','.....gg.....']],
medal:[{b:'#2a4ea8',B:'#4a7ae0',y:'#b07a1a',Y:'#f2c84a',w:'#fff2b0'},['..bb....bb..','..bBb..bBb..','...bBbbBb...','....bBBb....','.....bb.....','....yyyy....','...yYYYYy...','..yYYwYYYy..','..yYwYYYYy..','..yYYYYYYy..','...yYYYYy...','....yyyy....']],
book:[{p:'#6a3a1e',P:'#a85a2e',w:'#f4ead0',l:'#9a8a6a'},['............','.pppp..pppp.','pPwwwppwwwPp','pPwllppllwPp','pPwwwppwwwPp','pPwllppllwPp','pPwwwppwwwPp','pPwllppllwPp','pPwwwppwwwPp','pPPPPppPPPPp','.pppppppppp.','............']],
statue:[{s:'#7a7a72',S:'#b8b8ae',d:'#3a3a36',g:'#5a4a3a',G:'#8a7458'},['....ssss....','...sSSSSs...','...SSdSdS...','...sSSSSs...','....sSSs....','...sSSSSs...','..sSSSSSSs..','..ssssssss..','...gggggg...','..gGGGGGGg..','..gGGGGGGg..','.gggggggggg.']],
card:[{c:'#7a4a24',w:'#f4ead0',l:'#7a6a50',b:'#6a6a6a',B:'#b0b0b0'},['....bbbb....','.ccbBBBBbcc.','.cwwwwwwwwc.','.cwllllllwc.','.cwwwwwwwwc.','.cwllllwwwc.','.cwwwwwwwwc.','.cwllllllwc.','.cwwwwwwwwc.','.cwllllwwwc.','.cwwwwwwwwc.','.cccccccccc.']],
stats:[{r:'#a83a2a',R:'#e05a3a',b:'#2a5aa8',B:'#4a8ae0',g:'#2a8a3a',G:'#4ac85a',w:'#d8d0b8'},['............','.........gg.','.........GG.','.....bb..GG.','.....BB..GG.','.....BB..GG.','.rr..BB..GG.','.RR..BB..GG.','.RR..BB..GG.','.RR..BB..GG.','wwwwwwwwwwww','............']],
bag:[{b:'#5a3a1e',B:'#4a2e16',l:'#8a5a2e',L:'#b07a3e',y:'#e8c050'},['....bbbb....','...b....b...','...b....b...','..BBBBBBBB..','.BllllllllB.','.BlLLLLLLlB.','.BlLLyyLLlB.','.BlLLyyLLlB.','.BlLLLLLLlB.','.BlLLLLLLlB.','.BllllllllB.','..BBBBBBBB..']],
gem:[{v:'#5a2a8a',V:'#a060e0',w:'#e8c8ff'},['............','...vvvvvv...','..vVwVVVVv..','.vVwVVVVVVv.','vvvvvvvvvvvv','.vVVVVVVVVv.','..vVVVVVVv..','...vVVVVv...','....vVVv....','.....vv.....','............','............']],
family:[{h:'#5a3a1e',F:'#e8b48a',b:'#2a4a8a',B:'#4a7ad0',g:'#2a7a3a',G:'#4ab85a'},['..hh........','.hFFh.......','.hFFh...hh..','..hh...hFFh.','.bbbb..hFFh.','bBBBBb..hh..','bBBBBb.gggg.','bBBBBbgGGGGg','.B..B.gGGGGg','.B..B..G..G.','.B..B..G..G.','.b..b..g..g.']],
scroll:[{t:'#8a6a3a',T:'#c09a5a',w:'#f0e0b0',l:'#8a7a5a'},['............','.tttttttttt.','tTwwwwwwwwTt','.twwwwwwwwt.','.twllllllwt.','.twwwwwwwwt.','.twlllllwwt.','.twwwwwwwwt.','.twllllllwt.','tTwwwwwwwwTt','.tttttttttt.','............']],
hammer:[{g:'#5a5a5a',G:'#a0a0a8',b:'#6a3a1e',B:'#a8642e'},['............','.ggggggggg..','.gGGGGGGGg..','.gGGGGGGGg..','.ggggbbggg..','.....bB.....','.....bB.....','.....bB.....','.....bB.....','.....bB.....','.....bB.....','.....bb.....']],
dove:[{w:'#a8b0b8',W:'#f4f4f4',k:'#222222',y:'#e8a030'},['............','.......ww...','......wWWw..','..w..wWWkWw.','.wWw.wWWWWyy','.wWWwWWWWw..','..wWWWWWWw..','...wWWWWw...','....wWWw....','.....ww.....','............','............']],
crown:[{y:'#b07a1a',Y:'#f2c84a',r:'#d03a3a'},['............','............','..y...y...y.','..yy.yyy.yy.','..yYyYrYyYy.','..yYYYYYYYy.','..yYYrYYrYy.','..yYYYYYYYy.','..yyyyyyyyy.','............','............','............']],
swords:[{s:'#707880',S:'#d8e0e8',b:'#6a3a1e',B:'#a8642e',y:'#e0b040'},['s..........s','.sS......Ss.','..sS....Ss..','...sS..Ss...','....sSSs....','.....SS.....','....sSSs....','...bs..sb...','..bB....Bb..','.bB......Bb.','yb........by','yy........yy']],
smile:[{y:'#b8861a',Y:'#f6d04a',k:'#3a2a10',r:'#f08a6a'},['...yyyyyy...','..yYYYYYYy..','.yYYYYYYYYy.','yYYkYYYYkYYy','yYYkYYYYkYYy','yYYYYYYYYYYy','yYrYYYYYYrYy','yYYkYYYYkYYy','.yYYkkkkYYy.','..yYYYYYYy..','...yyyyyy...','............']],
heart:[{r:'#a03060',R:'#f06aa0',w:'#ffd0e0'},['............','.rrr...rrr..','rRRRr.rRRRr.','rRwRRrRRRRr.','rRRRRRRRRRr.','rRRRRRRRRRr.','.rRRRRRRRr..','..rRRRRRr...','...rRRRr....','....rRr.....','.....r......','............']],
columns:[{w:'#8a8478',W:'#d8d0c0'},['.....ww.....','...wwWWww...','.wwWWWWWWww.','wwwwwwwwwwww','.W.W.WW.W.W.','.W.W.WW.W.W.','.W.W.WW.W.W.','.W.W.WW.W.W.','.W.W.WW.W.W.','wwwwwwwwwwww','wwwwwwwwwwww','............']],
feather:[{f:'#6a8a9a',F:'#b8d8e8',q:'#5a4a3a'},['..........ff','.........fFf','........fFF.','.......fFFf.','......fFFf..','.....fFFf...','....fFFf....','...fFFf.....','..fFf.......','.qf.........','q...........','............']],
bow:[{b:'#8a5a2e',B:'#c08a4e',s:'#e0dcd0',a:'#6a3a1e',A:'#c0c0c8'},['....bb......','...bB.s.....','..bB...s....','.bB.....s...','.bB......s..','.bBaaaaaaaAA','.bB......s..','.bB.....s...','..bB...s....','...bB.s.....','....bb......','............']],
coins:[{k:'#6a4a2a',y:'#b07a1a',Y:'#f2c84a',b:'#7a5a2a',B:'#b08a4a'},['....kkkk....','.....kk.....','....bbbb....','...bBBBBb...','..bBByyBBb..','.bBByYYyBBb.','.bBByYYyBBb.','.bBBByyBBBb.','.bBBBBBBBBb.','..bBBBBBBb..','...bbbbbb...','............']],
shield:[{s:'#5a5a60',B:'#3a5ab0',Y:'#e8c050'},['.ssssssssss.','.sBBBBYYYYs.','.sBBBBYYYYs.','.sBBBBYYYYs.','.sYYYYBBBBs.','.sYYYYBBBBs.','..sYYYBBBs..','..sYYYBBBs..','...sYYBBs...','....sYBs....','.....ss.....','............']],
flag:[{p:'#6a4a2a',w:'#b8b8b0',W:'#f8f8f0'},['.p..........','.pwwwwwww...','.pwWWWWWWw..','.pwWWWWWWw..','.pwWWWWWw...','.pwwwwwww...','.p..........','.p..........','.p..........','.p..........','.p..........','ppp.........']],
flame:[{r:'#a8281a',O:'#f06a1a',Y:'#ffc030',w:'#fff0b0'},['.....r......','....rr......','....rOr..r..','...rOOr.rr..','..rOOYOrOr..','..rOYYOOOr..','.rOYYYYOOr..','.rOYwwYYOr..','.rOYwwwYOr..','.rOOYwwYOr..','..rOOYYOr...','...rrrrr....']],
moon:[{y:'#8a8a5a',Y:'#e8e0a0',z:'#a0c0ff'},['....yyy.....','..yyYY......','.yYYY....zzz','.yYY......z.','yYYY.....zzz','yYY.........','yYY.........','yYYY........','.yYYY.......','.yYYYY....yy','..yyYYYYYYy.','....yyyyy...']],
lens:[{g:'#5a5a60',W:'#a8d8f0',w:'#f0faff',b:'#6a3a1e'},['..gggg......','.gWWWWg.....','gWwWWWWg....','gWwWWWWg....','gWWWWWWg....','gWWWWWWg....','.gWWWWg.....','..ggggbb....','.......bb...','........bb..','.........bb.','..........b.']],
banner:[{y:'#f2c84a',p:'#6a4a2a',r:'#7a1a1a',R:'#c83a3a'},['.y..........','.prrrrrrr...','.prRRRRRr...','.prRyyRRr...','.prRyyRRr...','.prRRRRRr...','.prRRRRRr...','.prrr.rrr...','.pr.....r...','.p..........','.p..........','ppp.........']],
peak:[{s:'#5a5a60',S:'#9a9aa0',w:'#f8f8f8',r:'#d03a3a',p:'#6a4a2a'},['.....r......','.....rr.....','.....p......','....sSs.....','...sSwSs....','...sSSSs....','..sSSSSSs...','..sSSSSSs.s.','.sSSSSSSSsSs','.sSSSSSSSSSs','sSSSSSSSSSSs','ssssssssssss']],
dagger:[{s:'#707880',S:'#e0e8f0',y:'#e0b040',b:'#5a3a1e',B:'#a8642e'},['..........sS','.........sSs','........sSs.','.......sSs..','......sSs...','.....sSs....','..y.sSs.....','...yys......','...bby......','..bB..y.....','.bB.........','yb..........']],
portal:[{p:'#2a3a8a',P:'#4a6ae0',w:'#a8e8ff'},['...pppppp...','..pPPPPPPp..','.pPPwwwwPPp.','pPPwPPPPwPPp','pPwPPwwPPwPp','pPwPwPPwPwPp','pPwPwPPPPwPp','pPwPPwwwwPPp','pPPwPPPPPPPp','.pPPwwwwwPp.','..pPPPPPPp..','...pppppp...']],
hourglass:[{w:'#8a5a2e',g:'#a8c8d8',Y:'#f2d88a',y:'#c8a85a'},['.wwwwwwwwww.','..gyyyyyyg..','..gYYYYYYg..','...gYYYYg...','....gYYg....','.....gg.....','.....gg.....','....g..g....','...g.YY.g...','..gYYYYYYg..','..gyyyyyyg..','.wwwwwwwwww.']],
eye:[{w:'#7a6a5a',W:'#f4f0e8',b:'#2a6a3a',B:'#4ab86a',k:'#111111'},['............','............','...wwwwww...','..wWWWWWWw..','.wWWbbbbWWw.','wWWbBkkBbWWw','wWWbBkkBbWWw','.wWWbbbbWWw.','..wWWWWWWw..','...wwwwww...','............','............']],
tree:[{g:'#2a6a2a',G:'#4aa84a',b:'#5a3a1e',B:'#8a5a2e'},['...gggggg...','..gGGGGGGg..','.gGGgGGGGGg.','.gGGGGGgGGg.','gGGgGGGGGGGg','gGGGGGgGGGGg','.gGGGGGGGGg.','..gggbbggg..','.....bb.....','.....bb.....','....bBBb....','...bbbbbb...']],
brain:[{p:'#a04a6a',P:'#f0a0c0'},['............','...pppppp...','..pPPpPPPp..','.pPpPPpPpPp.','.pPPPpPPPPp.','pPpPPPPpPPPp','pPPPpPPPPpPp','.pPpPPpPPPp.','.pPPPPPpPPp.','..pppPPPpp..','.....pPp....','......pp....']],
speech:[{b:'#5a6a7a',W:'#f4f4f4',k:'#3a4a5a'},['............','.bbbbbbbbbb.','bWWWWWWWWWWb','bWWWWWWWWWWb','bWkkWkkWkkWb','bWWWWWWWWWWb','bWWWWWWWWWWb','.bbbWbbbbbb.','...bWb......','...bb.......','............','............']],
boot:[{b:'#7a2a1a',B:'#d05a3a',w:'#f0f0f0'},['............','............','....bbb.....','....bBb.....','....bBb.....','....bBbb....','....bBBBbb..','...bBBBBBBb.','..bBBBBBBBBb','..wwwwwwwwww','............','............']],
palette:[{w:'#7a5a3a',W:'#d8b888',r:'#d03a3a',b:'#3a6ad0',y:'#f2c84a',g:'#3aa84a',p:'#9a4ad0'},['...wwwwww...','..wWWWWWWw..','.wWrWWWbWWw.','wWWWWWWWWWWw','wWyWWWWWgWWw','wWWWWWW..Ww.','wWWWWWW..w..','wWpWWWWWw...','.wWWWWWWWw..','..wwwwwwww..','............','............']],
meat:[{m:'#7a3a1a',M:'#c0703a',h:'#e8a060',w:'#c8c0b0',W:'#f4f0e8'},['............','...mmmm.....','..mMMMMm....','.mMMhMMMm...','.mMhMMMMm...','.mMMMMMMm...','..mMMMMMm...','...mmmMm....','......mww...','.......wWw..','.......wWWw.','........ww..']],
sparkle:[{y:'#c89a1a',Y:'#ffe070',w:'#ffffff'},['.....y......','.....y......','....yYy.....','....yYy.....','.yyyYwYyyy..','....yYy.....','....yYy..y..','.....y..yYy.','.....y...y..','............','.y..........','yYy.........']],
skull:[{w:'#8a8478',W:'#f0ece0',k:'#1a1a1a'},['...wwwwww...','..wWWWWWWw..','.wWWWWWWWWw.','.wWWWWWWWWw.','.wWkkWWkkWw.','.wWkkWWkkWw.','.wWWWkkWWWw.','..wWWWWWWw..','...wWWWWw...','...wkwkwk...','...wwwwww...','............']],
child:[{h:'#6a4a24',F:'#f0c49a',k:'#3a2a10',r:'#d06a5a',b:'#4a9a6a',B:'#6ac88a'},['....hhhh....','...hhhhhh...','...hFFFFh...','...FkFFkF...','...FFFFFF...','....FrrF....','....bbbb....','...bBBBBb...','...bBBBBb...','....B..B....','....B..B....','....b..b....']]};
const ICOU=new Map();
function icoURL(k){if(ICOU.has(k))return ICOU.get(k);let u='';try{const I=ICO[k];if(I){const N=14,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');
  const on=new Uint8Array(N*N);I[1].forEach((row,y)=>{for(let x=0;x<12;x++){const col=I[0][row[x]];if(col){g.fillStyle=col;g.fillRect(x+1,y+1,1,1);on[(y+1)*N+x+1]=1;}}});
  g.fillStyle='#16140f';for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(on[y*N+x])continue;if((x>0&&on[y*N+x-1])||(x<N-1&&on[y*N+x+1])||(y>0&&on[(y-1)*N+x])||(y<N-1&&on[(y+1)*N+x]))g.fillRect(x,y,1,1);}
  u=c.toDataURL();}}catch(er){u='';}ICOU.set(k,u);return u;}
// one style rule per icon, so placing an icon is only a class name (cheap when the panel redraws twice a second)
let icoCss=null;function icoReady(){if(icoCss)return;icoCss=document.createElement('style');icoCss.id='kb-icons';
  icoCss.textContent=Object.keys(ICO).map(k=>{const u=icoURL(k);return u?`.kbi-${k}{background-image:url(${u})}`:'';}).join('\n');document.head.appendChild(icoCss);}
const icoImg=k=>{icoReady();return ICO[k]?`<i class="kbic kbi-${k}" aria-hidden="true"></i>`:'';};
function icoEl(k){icoReady();const i=document.createElement('i');i.className='kbic kbi-'+k;i.setAttribute('aria-hidden','true');return i;}
// which emoji in the person panel become which icon (variation selectors are ignored)
const EMAP={'📍':'pin','🎖':'medal','🏅':'medal','📖':'book','🗿':'statue','📋':'card','📊':'stats','🎒':'bag','🧬':'gem','👪':'family','📜':'scroll',
  '🔨':'hammer','🛠':'hammer','🕊':'dove','👑':'crown','⚔':'swords','😊':'smile','🤰':'heart','💗':'heart','🏛':'columns','🪶':'feather','🧒':'child',
  '🏹':'bow','💰':'coins','🦁':'shield','🐇':'flag','😤':'flame','🛌':'moon','🔭':'lens','🤝':'banner','🏔':'peak',
  '🗡':'dagger','🌀':'portal','♾':'hourglass','⏳':'hourglass','👁':'eye','🌳':'tree','🧠':'brain','🗣':'speech','❤':'heart','🏃':'boot','🎨':'palette','🍽':'meat','🍖':'meat','✨':'sparkle','💀':'skull','☠':'skull'};
const EKEYS=Object.keys(EMAP).sort((a,b)=>b.length-a.length);
const ERX=new RegExp('('+EKEYS.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\uFE0F?','gu');
const ekey=s=>EMAP[String(s).replace(/️/g,'').trim()];
function iconize(root){if(!root)return;
  // emoji the game already turned into pixel copies: swap the copy for the hand-drawn icon
  for(const s of root.querySelectorAll('.pxe')){const k=ekey((s.querySelector('.pxt')||{}).textContent||'');
    if(k)s.replaceWith(icoEl(k));}
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const hits=[];let n;
  while(n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('select,option,textarea,input,.pxt'))continue;ERX.lastIndex=0;if(ERX.test(n.nodeValue))hits.push(n);}
  for(const n of hits){ERX.lastIndex=0;const parts=n.nodeValue.split(ERX);if(parts.length<2)continue;const f=document.createDocumentFragment();
    for(let i=0;i<parts.length;i++){const s=parts[i];if(!s)continue;const k=i%2===1?ekey(s):null;
      if(k)f.appendChild(icoEl(k));else f.appendChild(document.createTextNode(s));}
    n.replaceWith(f);}}
const CLSI={worker:'hammer',warrior:'swords',hunter:'bow',scholar:'book',trader:'coins'};
const OFFI={commander:'medal',governor:'columns',diplomat:'dove',council:'scroll',elder:'feather'};
function classWord(e){const L=life(e);if(!e.adult)return [e.sex==='F'?'Girl':'Boy','child'];
  if(L.drafted)return ['Drafted soldier','swords'];const c=CLS[L.cls||'worker']||CLS.worker;return [c[1],CLSI[L.cls||'worker']||'hammer'];}
css.textContent+=`
i.kbic{display:inline-block;width:24px;height:24px;background:center/contain no-repeat;image-rendering:pixelated;image-rendering:crisp-edges;vertical-align:-6px;margin-right:3px;flex:none;font-style:normal}
#insp .ptabs i.kbic{display:block;margin:0 auto 1px}
#insp .rchip i.kbic{width:20px;height:20px;vertical-align:-5px;margin-right:2px}
#insp.kbpp .wbhdr{display:none}
#insp .ihead.kbph{align-items:flex-start;gap:12px;padding-top:2px}
#insp .ihead.kbph .big{flex:none;font-size:0;line-height:0}
#insp .ihead.kbph .big img.tmpt{width:112px;height:140px;border-width:3px;box-shadow:0 3px 0 rgba(0,0,0,.45);border-color:#9a7441;background:#211711}
#insp .ihead.kbph>div:last-child{min-width:0;flex:1}
#insp .ihead.kbph h3{margin:2px 0 2px;overflow-wrap:anywhere;line-height:1.15}
#insp .ihead.kbph .kbcls{display:inline-flex;align-items:center;gap:2px;margin-top:5px;padding:2px 8px 2px 4px;border-radius:999px;border:1px solid #8a7a3a;background:#3a3420;font-weight:700;font-size:13px}
#insp .ihead.kbph .kbcls small{font-weight:400;opacity:.85;margin-left:4px}
#insp .kbtm .kbtr{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12.5px;opacity:.95}
#insp .kbtm .kbtr span{display:inline-flex;align-items:center}`;
function personPanel(I,e){const L=life(e),T=e.tribe;I.classList.add('kbpp');
  // 1. portrait at the top, in place of the small figure, with one clear class under the name
  const hd=I.querySelector(':scope > .ihead');
  if(hd){hd.classList.add('kbph');const big=hd.querySelector('.big');
    if(big&&!big.querySelector('img.tmpt'))big.innerHTML=`<img class="tmpt" src="${portraitURL(e)}" width="${PW}" height="${PH}" alt="Portrait of ${esc(e.name||'')}">`;
    const tx=hd.querySelector(':scope > div:last-child');
    if(tx&&!tx.querySelector('.kbcls')){const [w,ic]=classWord(e);
      const d=document.createElement('div');d.innerHTML=`<span class="kbcls" title="${esc(e.adult?'Class for life: '+((CLS[L.cls||'worker']||CLS.worker)[2]):'A child; the class is chosen on growing up')}">${icoImg(ic)}${esc(w)}</span>`;tx.appendChild(d);}}
  // 2. the government chip says the office only; a plain worker or child chip would repeat (or contradict) the class
  const gc=I.querySelector('.roles .rchip.gov');
  if(gc){const g=[...gc.classList].find(c=>c.length>1&&c[0]==='g'&&c!=='gov');const k=g?g.slice(1):'';
    if(k==='worker'||k==='child')gc.remove();else{const ic=k==='ruler'?'crown':OFFI[k];const i=gc.querySelector('i');if(i&&ic)i.innerHTML=icoImg(ic);}}
  // 3. the job line named today's chore as if it were a class; the activity row already says what they are doing
  for(const sp of I.querySelectorAll('.kgrow > span'))if(/^\W*Job\b/.test(sp.textContent.trim()))sp.remove();
  // 4. camp training is a bonus, not a class, for anyone who is not a soldier
  const isW=L.cls==='warrior'||L.drafted||(T&&T.captain===e);
  if(!isW)for(const b of I.querySelectorAll('.kbcert b'))if(b.textContent==='Camp-trained soldier')b.textContent='Camp training';
  // 5. the age line: say how long this person can expect to live, so a long-lived orc's 129 reads right
  for(const sp of I.querySelectorAll('.row > span')){if(/, age \d+\s*$/.test(sp.textContent)&&!sp.querySelector('.kblife')){
    if(!e.adult)for(const t of sp.childNodes)if(t.nodeType===3)t.nodeValue=t.nodeValue.replace(/\b(wo)?man, age/,(m,w)=>(w||e.sex==='F'?'girl':'boy')+', age');
    const s=document.createElement('small');s.className='kblife';s.style.opacity='.8';s.textContent=` · lives to about ${Math.round(lifeYears(e))}`;sp.appendChild(s);break;}}}
{const _ui=updateInspector;updateInspector=function(force){const r=_ui.apply(this,arguments);try{
  const I=$('insp');if(!I)return r;const e=selected;let html=null,key='';
  const person=!!(e&&!e.dead&&e.kind==='human'&&e.tribe);I.classList.toggle('kbpp',person);
  if(person){const pt=ptOf(e);remember(e);key='p'+e.id+'|'+pt.join(',');
    html=`<div style="flex:1;min-width:0"><div class="kbtr">${pt.map(k=>`<span>${icoImg(EMAP[PT[k][0].replace(/\uFE0F/g,'')]||'gem')}${PT[k][1]}</span>`).join('')||'<span>No personality traits</span>'}</div>
      <button class="tmib" data-tmopen="${e.id}" style="margin-top:6px">${icoImg('crown')}Open portrait</button></div>`;}
  else if(typeof selTribe!=='undefined'&&selTribe&&!selTribe.dead&&!e){key='t'+selTribe.id;html=`<button class="tmib" data-tmcourtx="${selTribe.id}">${icoImg('crown')}Royal court of ${esc(selTribe.name)}</button>`;}
  const old=I.querySelector('.kbtm');if(!(old&&old.dataset.k===key)){if(old)old.remove();
  if(html){const d=document.createElement('div');d.className='kbtm';d.dataset.k=key;d.innerHTML=html;const pb=I.querySelector('.ptbody');if(pb)pb.prepend(d);else I.prepend(d);}}
  if(person){personPanel(I,e);iconize(I);}}catch(er){}return r;};}
try{$('insp').addEventListener('click',ev=>{const b=ev.target.closest('[data-tmopen]');if(b){openPerson(findP(b.dataset.tmopen));return;}
  const c=ev.target.closest('[data-tmcourtx]');if(c)openCourt(tribeById.get(+c.dataset.tmcourtx));});}catch(er){}

// ---------- the chronicle: a 👤 on lines about a person opens their portrait ----------
{const _ol=onLog;onLog=function(txt,x,y,imp){const r=_ol.apply(this,arguments);
  try{if(TM.on&&logEl&&logEl.firstChild&&x!=null&&y!=null){const s=String(txt);
    const p=nearest(x,y,4,o=>o.kind==='human'&&o.name&&!o.dead&&s.includes(o.name));
    if(p){remember(p);const b=document.createElement('span');b.className='tmlog';b.textContent='👤';b.title='Open portrait of '+p.name;b.setAttribute('role','button');b.setAttribute('aria-label','Open portrait of '+p.name);b.tabIndex=0;
      b.onclick=ev=>{ev.stopPropagation();openPerson(p);};b.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();openPerson(p);}};logEl.firstChild.appendChild(b);}}}catch(er){}return r;};}

// ---------- decision cards: the ruler (and anyone named) shown above the choice ----------
function stripCard(){const c=document.getElementById('dyCard');if(!c||!TM.on||!c.classList.contains('on'))return;const box=c.querySelector('.box');if(!box||box.querySelector('.tmstrip'))return;
  const dy=window.kbDynasty&&window.kbDynasty.DY;const T=dy&&dy.T&&!dy.T.dead?dy.T:null;const txt=box.textContent||'';
  const ppl=[];const K=T&&T.chief&&!T.chief.dead?T.chief:null;if(K)ppl.push([K,titleOf(K,T)]);
  if(T)for(const m of members(T)){if(ppl.length>=3)break;if(m!==K&&m.name&&m.name.length>2&&txt.includes(m.name))ppl.push([m,roleOf(m)]);}
  if(!ppl.length)return;const s=document.createElement('div');s.className='tmstrip';
  s.innerHTML=ppl.map(([p,rl])=>`<figure>${img(p,3)}<figcaption><b>${esc(p.name)}</b><br>${esc(rl)}</figcaption></figure>`).join('');
  const h=box.querySelector('h2');if(h)box.insertBefore(s,h);else box.prepend(s);}
try{let cardObs=null;const hook=()=>{const c=document.getElementById('dyCard');if(!c||cardObs)return;cardObs=new MutationObserver(stripCard);cardObs.observe(c,{childList:true,attributes:true,attributeFilter:['class']});stripCard();};
  hook();if(!document.getElementById('dyCard')){const bo=new MutationObserver(()=>{if(document.getElementById('dyCard')){hook();bo.disconnect();}});bo.observe(document.body,{childList:true});}}catch(er){}

// ---------- Throne Mode switch in the chronicle header ----------
try{const lh=document.querySelector('#logwrap .lh');if(lh){const b=document.createElement('button');b.className='mini';b.id='tmToggle';b.textContent='👑';b.title='Throne Mode: portraits, court, war and battle notices';
  b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Throne Mode notices');
  b.onclick=()=>{TM.on=!TM.on;b.setAttribute('aria-pressed',String(TM.on));b.style.opacity=TM.on?1:.5;try{toast(TM.on?'👑 Throne Mode on':'Throne Mode notices off. Everyone keeps their look and class.');}catch(er){}if(!TM.on){TM.notes=[];drawNotes();}};
  const cl=lh.querySelector('#logclose');lh.insertBefore(b,cl||null);}}catch(er){}

window.kbThrone={TM,life,figOf,fixedFrame,portrait,portraitURL,openPerson,openCourt,openWar,openBattle,classOf:clsOf,traits:PT,classes:CLS,FIG,draftStep,captainStep,notice,upkeep,taskOk,folkOf,stageOf};window.kbThrone.icon=icoImg;
}catch(er){console.warn('identity pass Y',er);}})();

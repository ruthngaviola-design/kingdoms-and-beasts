// ================= KB PASS X: identity — action looks and life changes =================
// 1. Action looks: the same person shows a different figure and pose by what they are doing right now
//    (weapon out and leaning in when fighting, pack on when travelling, load on the back when hauling,
//    a working bend at the job, plain clothes at home, lying down asleep).
// 2. Life changes: the figure follows the life they lead (child, adult, elder with a walking stick;
//    a new job; a farmer drafted into the army keeps the soldier look while the war lasts), and each
//    change gets a small moment on the map and a line in the person's life story.
// Frames keep their size and feet line, so the on-map footprint and grid are unchanged.
(function(){try{
const ID={on:true,labels:[]};
const EDGE='rgb(36,30,24)';
const raceOf=e=>e.race||(e.tribe&&e.tribe.race)||'human';
const oldOf=e=>e.adult&&(e.lifespan||0)>0&&(e.age||0)/(YEAR*(e.lifespan||1))>.68;
function dragonOf(e){try{return (typeof has==='function'&&has(e,'targaryen'))||(typeof isEldian==='function'&&isEldian(e));}catch(er){return false;}}
// govRole also names ordinary people 'worker' and 'child'; only real offices count as leaders here
function gov(e){try{const g=govRole(e);return g&&g!=='worker'&&g!=='child'?g:null;}catch(er){return null;}}
function mil(e){try{return milRole(e);}catch(er){return null;}}
function atWar(e){const T=e.tribe;return !!(T&&T.wars&&T.wars.size);}

// ---------- what they are doing right now ----------
function carryKind(e){const c=e.carry;if(c&&typeof c==='object'){let best=null,bv=0;for(const k in c){const v=+c[k]||0;if(v>bv){bv=v;best=k;}}if(best)return best;}
  const t=e.task;if(t&&t.type==='gather'){const r=t.res;if(r==='wood')return 'wood';if(t.mine||r==='stone')return 'stone';if(r==='metal'||r==='ore'||r==='gold')return 'metal';return 'food';}
  return null;}
function act0(e){
  if(e.fxs&&e.fxs.sleeping>0)return 'sleep';
  const t=e.task,ty=t&&t.type;
  if(ty==='flee')return 'flee';
  if(ty==='hunt'||ty==='capture')return 'hunt';
  if(ty==='fight'||ty==='war'||ty==='train')return 'fight';
  if(ty==='explore'||ty==='migrate')return 'travel';
  if(ty==='ret'||(ty==='gather'&&t.ph===2))return 'haul';
  if(ty==='gather'||ty==='build'||ty==='repair'||ty==='research'||ty==='tend'||ty==='fishing'||ty==='water'||ty==='douse'||ty==='trade'||ty==='tradevisit')return 'work';
  if(ty&&ty!=='wander'&&ty!=='eat'&&ty!=='go')return 'busy';
  const v=e.kbVisit;
  if(!ty&&v&&v.arrived){if(v.kind==='work')return 'work';if(v.kind==='home')return typeof isNight==='function'&&isNight()?'sleep':'home';}
  return 'idle';}
function actOf(e){if(e._kxT===tickN)return e._kx;e._kxT=tickN;return e._kx=act0(e);}
const ACT_WORD={sleep:'Sleeping',flee:'Running for safety',hunt:'Hunting',fight:'Fighting',travel:'Travelling',haul:'Carrying goods home',work:'Working',busy:'Busy',home:'Resting at home',idle:'Taking it easy'};

// ---------- which figure fits that action, per people ----------
const FIGHT={h:e=>['soldier','guard','mercenary'][(e.id|0)%3],e:()=>'swordsman',elf:e=>(e.id|0)%2?'ranger':'guard',orc:e=>e.sex==='F'?'fighter':((e.id|0)%2?'horned':'warrior'),dwarf:()=>'ironguard'};
const HUNT={h:()=>'hunter',e:()=>'guard',elf:()=>'archer',orc:()=>'archer',dwarf:()=>'beastwarden'};
const HAUL={h:e=>e.sex==='F'?'gatherer':'laborer',e:()=>'servant',elf:e=>(e.id|0)%2?'porter':'crate',orc:e=>['porter','crate','barrel'][(e.id|0)%3],dwarf:()=>null};
const HOME={h:e=>e.sex==='F'?'woman':'man',e:e=>e.sex==='F'?'lady':'noble',elf:e=>e.sex==='F'?'villager':'woodsman',orc:e=>e.sex==='F'?'innkeeper':'cook',dwarf:e=>e.sex==='F'?'dwarvenWoman':'dwarvenMan'};
const OLD={elf:e=>(e.id|0)%2?'sage':'elder',orc:e=>(e.id|0)%2?'sage':'elder'};
const CARRIES=new Set(['crate','porter','barrel']);
function folk(e,base){const r=raceOf(e);
  if(r==='elf')return base.__kbElfArt?'elf':null;if(r==='orc')return base.__kbOrcArt?'orc':null;
  if(r==='dwarf')return 'dwarf';
  if(r==='human'&&base.__kbPeopleArt)return dragonOf(e)?'e':'h';return null;}
// Dwarf figures come from Codex's own dwarf pass, which keeps its table private. To get the figure for an action,
// ask that pass once with a stand-in that is doing that action, and keep the answer.
const DWARF_ASK={ironguard:{task:{type:'train'}},beastwarden:{task:{type:'hunt'}},dwarvenWoman:{task:null,sex:'F'},dwarvenMan:{task:null,sex:'M'}};
const dwarfFrames=new Map();
function dwarfFrame(e,key){const ask=DWARF_ASK[key];if(!ask)return null;const ck=key+'|'+(e.adult?1:0);if(dwarfFrames.has(ck))return dwarfFrames.get(ck);
  let c=null;try{const p=Object.create(e);Object.assign(p,{items:{},kbWork:null,profession:null,_mrT:-1,_mr:null,_grT:-1,_gr:null,_kxT:-1,lifespan:0},ask);
    const r=_entX(p);if(r&&r.__kbWorldHuman)c=r;}catch(er){c=null;}
  if(c)dwarfFrames.set(ck,c);return c;}
function frameOf(f,key){try{
  if(f==='elf')return window.kbElfArt&&window.kbElfArt.frame?window.kbElfArt.frame(key):null;
  if(f==='orc')return window.kbOrcArt&&window.kbOrcArt.frame?window.kbOrcArt.frame(key):null;
  if(f==='dwarf')return null;
  if(f==='h'||f==='e')return window.kbPeopleArt&&window.kbPeopleArt.frame?window.kbPeopleArt.frame(f+':'+key):null;
}catch(er){}return null;}
function lookKey(e,a,f){
  if(!f||!e.adult||gov(e))return null;            // children and leaders keep their own figure
  const m=mil(e),kb=e.kbId,drafted=!m&&kb&&kb.call==='soldier'&&atWar(e);
  if(a==='hunt')return m?null:HUNT[f](e);
  if(a==='fight'||(drafted&&a!=='sleep'&&a!=='home'))return m?null:FIGHT[f](e);
  if(oldOf(e))return OLD[f]?OLD[f](e):null;      // elders keep the elder figure in daily life
  if(m)return null;
  if(a==='haul')return HAUL[f](e);
  if(a==='home')return HOME[f](e);
  return null;}

// ---------- pose and gear drawn into a copy of the same-size frame ----------
const VAR=new WeakMap();
function boxOf(fr){if(fr.__kxBox)return fr.__kxBox;const w=fr.width,h=fr.height;let l=w,t=h,r=-1,b=-1;
  try{const d=fr.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>12){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;}}catch(er){}
  if(r<l){l=0;t=0;r=w-1;b=h-1;}return fr.__kxBox={l,t,r,b,w:r-l+1,h:b-t+1};}
function px(g,x,y,w,h,c){if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(x,y,w,h);}
function boxd(g,x,y,w,h,c){px(g,x-1,y-1,w+2,h+2,EDGE);px(g,x,y,w,h,c);}
// loads carried on the back (drawn behind the body) or, for water, a bucket held in front
const LOAD={
  wood:(g,B)=>{const x=Math.max(1,B.l-3),y=B.t+Math.round(B.h*.28);for(let i=0;i<3;i++){boxd(g,x,y+i*2,5,1,'#7a4a24');px(g,x+4,y+i*2,1,1,'#c99660');}},
  stone:(g,B)=>{const x=Math.max(1,B.l-3),y=B.t+Math.round(B.h*.3);boxd(g,x,y,4,3,'#8d8f93');px(g,x+1,y,2,1,'#c4c6c9');},
  metal:(g,B)=>{const x=Math.max(1,B.l-3),y=B.t+Math.round(B.h*.32);boxd(g,x,y,4,2,'#c9a43a');px(g,x+1,y,2,1,'#f3dc7a');},
  food:(g,B)=>{const x=Math.max(1,B.l-3),y=B.t+Math.round(B.h*.26);boxd(g,x,y+1,4,4,'#c8a46a');px(g,x+1,y,2,1,'#6c9a3a');px(g,x+1,y+2,1,1,'#a5824c');}};
LOAD.gold=LOAD.metal;LOAD.ore=LOAD.metal;LOAD.stuff=LOAD.food;
function bucket(g,B,W){const x=Math.min(W-4,B.r),y=B.t+Math.round(B.h*.55);boxd(g,x,y,3,3,'#4a86c8');px(g,x,y,3,1,'#9fd0ff');}
function shiftRows(src,g,W,plan){for(const [y0,y1,dx] of plan)if(y1>y0)g.drawImage(src,0,y0,W,y1-y0,dx,y0,W,y1-y0);}
function makeVar(fr,v){const W=fr.width,H=fr.height,c=cnv(W,H),g=c.getContext('2d');g.imageSmoothingEnabled=false;const B=boxOf(fr);
  const parts=v.split('+'),body=parts[0];
  for(const p of parts){
    if(p==='pack'){const x=Math.max(1,B.l-2),y=B.t+Math.round(B.h*.3),h=Math.max(3,Math.round(B.h*.3));boxd(g,x,y,3,h,'#6e4a2a');px(g,x-1,y-2,4,2,'#c9b48a');px(g,x-1,y-2,1,2,EDGE);}
    else if(p.startsWith('load:')&&p!=='load:water'){(LOAD[p.slice(5)]||LOAD.stuff)(g,B,W);}}
  const a=Math.round(B.h*.3),m=Math.round(B.h*.45),n=Math.round(B.h*.6),q=Math.round(B.h*.38);
  if(body==='lie'){const s=Math.min(.82,(W-2)/B.h),lw=Math.max(1,Math.round(B.h*s)),lh=Math.max(1,Math.round(B.w*s)),x0=Math.floor((W-lw)/2),top=H-1-lh;
    g.save();g.translate(x0,H-1);g.rotate(-Math.PI/2);g.drawImage(fr,B.l,B.t,B.w,B.h,0,0,lh,lw);g.restore();
    // tuck the legs half under a wool blanket, keeping the dark outline
    const id=g.getImageData(0,0,W,H),d=id.data,op=i=>d[i*4+3]>12,bx=x0+Math.round(lw*.42);
    for(let y=top;y<H;y++)for(let x=bx;x<W;x++){const i=y*W+x;if(!op(i))continue;const edge=!(x>0&&op(i-1)&&x<W-1&&op(i+1)&&y>0&&op(i-W)&&y<H-1&&op(i+W));
      const col=edge?[36,30,24]:(y===top+1||y===top+2)?[176,132,86]:[125,90,60];d[i*4]=col[0];d[i*4+1]=col[1];d[i*4+2]=col[2];d[i*4+3]=255;}
    g.putImageData(id,0,0);
    if(top>=5){const zx=Math.max(0,x0-1),zy=top-5;px(g,zx,zy,3,1,'#eef3ff');px(g,zx+1,zy+1,1,1,'#eef3ff');px(g,zx,zy+2,3,1,'#eef3ff');}}
  else if(body==='lean1')shiftRows(fr,g,W,[[0,B.t+m,1],[B.t+m,H,0]]);
  else if(body==='lean2')shiftRows(fr,g,W,[[0,B.t+a,2],[B.t+a,B.t+n,1],[B.t+n,H,0]]);
  else if(body==='bend')shiftRows(fr,g,W,[[0,B.t+q,1],[B.t+q,H,0]]);
  else g.drawImage(fr,0,0);
  for(const p of parts){
    if(p==='stick'&&body!=='lie'){const x=Math.min(W-1,B.r+1),y=B.t+a;px(g,x,y,1,H-1-y,'#8a6238');px(g,x,y,1,1,'#4b321c');}
    else if(p==='load:water')bucket(g,B,W);}
  c.__kbWorldHuman=true;c.key=fr.key;c.__kxVar=v;if(fr.__kbElfArt)c.__kbElfArt=true;if(fr.__kbOrcArt)c.__kbOrcArt=true;if(fr.__kbPeopleArt)c.__kbPeopleArt=true;
  return c;}
function variant(fr,v){let mp=VAR.get(fr);if(!mp){mp=new Map();VAR.set(fr,mp);}let c=mp.get(v);if(!c){try{c=makeVar(fr,v);}catch(er){c=fr;}mp.set(v,c);}return c;}

function lookFrame(e,base){
  const a=actOf(e),f=folk(e,base),key=lookKey(e,a,f);let fr=base;
  if(key){const k=f==='dwarf'?dwarfFrame(e,key):frameOf(f,key);if(k)fr=k;}
  const old=oldOf(e),mv=typeof isMov==='function'&&isMov(e);
  if(a==='sleep')return variant(fr,'lie');
  if(a==='fight'||a==='hunt')return variant(fr,'lean1');
  if(a==='flee')return variant(fr,'lean2');
  if(a==='travel')return variant(fr,old?'base+pack+stick':'base+pack');
  if(a==='haul'){const k=fr.key&&String(fr.key).replace(/^[hed]:/,''),cg=carryKind(e)||'stuff';
    if(CARRIES.has(k))return old?variant(fr,'base+stick'):fr;return variant(fr,'base+load:'+cg+(old?'+stick':''));}
  if(a==='work'&&!mv&&((((typeof frame!=='undefined'?frame:0)+(e.id|0)*3)>>3)&1))return variant(fr,old?'bend+stick':'bend');
  if(old)return variant(fr,'base+stick');
  return fr;}

const _entX=entSprite;
entSprite=function(e){const base=_entX.apply(this,arguments);
  if(!ID.on||!base||!base.__kbWorldHuman||!e||e.dead||e.kind!=='human'||e.tf)return base;
  try{return lookFrame(e,base)||base;}catch(er){return base;}};

// ---------- life changes ----------
function stageOf(e){return !e.adult?'child':oldOf(e)?'elder':'adult';}
function callOf(e){if(!e.adult)return 'child';const g=gov(e);if(g)return 'gov:'+g;if(mil(e)||(e.task&&e.task.type==='war'))return 'soldier';
  const j=e.profession||(e.kbWork&&e.kbWork.job)||null;return j?'job:'+j:'none';}
const an=w=>/^[AEIOU]/i.test(w)?'an':'a';
const GOVW={ruler:'Became ruler',commander:'Made army captain',governor:'Made governor',diplomat:'Made envoy',council:'Joined the council',elder:'Made a tribe elder'};
function callText(prev,next){
  if(next==='soldier')return prev&&prev.startsWith('job:')?`Drafted: ${prev.slice(4)} turned soldier`:'Drafted into the army';
  if(next.startsWith('gov:'))return GOVW[next.slice(4)]||'Took a new office';
  if(next.startsWith('job:')){const j=next.slice(4);return prev==='soldier'?`Home from war, back to work as ${an(j)} ${j}`:`Now ${an(j)} ${j}`;}
  if(next==='none'&&prev==='soldier')return 'Home from war';
  return null;}
function lifeNote(e,txt,icon){const k=e.kbId;const age=typeof ageOf==='function'?ageOf(e):Math.floor((e.age||0)/YEAR);
  k.log.push({a:age,y:typeof year!=='undefined'?year:0,t:txt,i:icon});if(k.log.length>8)k.log.splice(0,k.log.length-8);
  // a small moment on the map, kept rare so a big world stays calm
  const L=ID.labels;while(L.length&&tickN-L[0]>60)L.shift();
  if(L.length<4&&typeof addFx==='function'&&(typeof FXS==='undefined'||FXS.fx)){L.push(tickN);
    addFx({type:'puff',x:e.x,y:e.y,life:30});addFx({type:'say',x:e.x,y:e.y,ent:e,txt:icon+' '+txt,life:120});}}
function lifeCheck(e){let k=e.kbId;const s=stageOf(e),c=callOf(e);
  if(!k||typeof k!=='object'){e.kbId={stage:s,call:c,pend:null,pn:0,log:[]};return;}
  if(!Array.isArray(k.log))k.log=[];
  if(s!==k.stage){const was=k.stage;k.stage=s;
    if(was==='child'&&s!=='child')lifeNote(e,'Came of age','🌱');else if(s==='elder')lifeNote(e,'Grew old','🧓');}
  if(c===k.call){k.pend=null;k.pn=0;return;}
  if(k.pend===c)k.pn++;else{k.pend=c;k.pn=1;}
  // a new ruler shows at once; any other change must hold for three checks (about 90 ticks) so a single battle task or a council reshuffle doesn't flicker
  if(k.pn>=3||c==='child'||c==='gov:ruler'){const prev=k.call;k.call=c;k.pend=null;k.pn=0;
    if(prev==='child')return;const t=callText(prev,c);if(t)lifeNote(e,t,c==='soldier'?'⚔️':c.startsWith('gov:')?'👑':prev==='soldier'?'🏠':'🛠️');}}
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);
  if(ID.on)try{const m=tickN%30;for(const e of ents){if(e.kind!=='human'||e.dead||!e.tribe)continue;if(((e.id|0)%30)!==m)continue;lifeCheck(e);}}catch(er){}
  return r;};}

// ---------- inspector: what they are doing now, and the life story so far ----------
{const _ui=updateInspector;updateInspector=function(force){const r=_ui(force);try{
  const I=$('insp'),e=selected;if(!ID.on||!I||!e||e.dead||e.kind!=='human'||!e.tribe||I.querySelector('.kbid'))return r;
  const a=actOf(e),k=e.kbId,log=(k&&Array.isArray(k.log))?k.log:[];let now=ACT_WORD[a]||'';
  if(a==='haul'){const cg=carryKind(e);if(cg)now=`Carrying ${cg==='metal'||cg==='gold'||cg==='ore'?'metal':cg} home`;}
  if(a==='travel'&&e.task&&e.task.type==='migrate')now='Migrating';
  const story=log.length?log.slice(-4).map(x=>`<span title="Year ${x.y|0}">${x.i} ${esc(x.t)} <i>(age ${x.a|0})</i></span>`).join(''):'<span>🌿 No big life changes yet</span>';
  const d=document.createElement('div');d.className='kbid kgbox';
  d.innerHTML=`<div class="kgrow"><span>👁️ Now <b>${esc(now)}</b></span></div><div class="kgrow">${story}</div>`;
  const pt=I.querySelector('.ptbody');if(pt)pt.prepend(d);else I.appendChild(d);
}catch(er){}return r;};}

window.kbIdentity={get on(){return ID.on;},toggle(on){ID.on=on==null?!ID.on:!!on;return ID.on;},actOf,
  lookOf:e=>{try{return lookFrame(e,_entX(e));}catch(er){return null;}},life:e=>(e&&e.kbId&&e.kbId.log)||[],check:lifeCheck};
}catch(er){console.warn('identity pass',er);}})();

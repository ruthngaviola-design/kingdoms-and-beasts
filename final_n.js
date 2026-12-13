// ================= KB PASS N: Dynasty Mode — guide one house, pause for decisions, choose heirs =================
(function(){try{
const DY={T:null,house:null,ruler:null,prestige:0,next:0,queue:[],card:null,resume:2,fallT:0,claims:new Set(),log:[],regent:null,seenLeg:new Set()};
const chron=t=>{DY.log.unshift({y:(typeof year!=='undefined'?year:0),t});if(DY.log.length>60)DY.log.length=60;};
const realm=T=>{try{return nationName(T);}catch(e){return T.name;}};
const race=T=>RACES[T&&T.race]||RACES.human;
const ico=(T,sex)=>{try{return raceIcon((T&&T.race)||'human',sex);}catch(e){return '';}};
const age=e=>Math.floor((e.age||0)/YEAR);
const title=(e,T)=>{try{return rulerTitleOf(e,T);}catch(er){return 'Ruler';}};
const pr=n=>{DY.prestige=Math.max(0,Math.round(DY.prestige+n));};
const rnd01=()=>Math.random();
const neighbours=T=>tribes.filter(o=>o!==T&&!o.dead&&!o.fresh).sort((a,b)=>Math.hypot(a.hx-T.hx,a.hy-T.hy)-Math.hypot(b.hx-T.hx,b.hy-T.hy)).slice(0,6);
const nb=(T,f)=>neighbours(T).find(f)||null;
const st=(e,k)=>{if(e&&DY.regent&&!DY.regent.dead&&e===rulerOf()&&age(e)<16)e=DY.regent;return (e&&e.st&&e.st[k])||0;};

// ---------- start / stop ----------
function play(T){if(!T||T.dead||!T.chief){toast('That realm has no ruler to follow yet');return;}
  DY.T=T;DY.ruler=T.chief;DY.house=T.chief.house||null;DY.next=tickN+YEAR*3;DY.queue.length=0;DY.claims=new Set();DY.log=[];DY.regent=null;DY.seenLeg=new Set(T.members.filter(m=>m.legend).map(m=>m.id));chron(`House ${T.chief.house||T.chief.name} takes up the crown of the ${realm(T)}`);DY.fallT=0;
  modal.classList.add('hide');selected=T.chief;selTribe=null;
  try{zoomTo(Math.max(zoom,8),VW/2,VH/2,T.chief.x,T.chief.y,true);}catch(er){}
  toast(`👑 You now guide House ${DY.house||T.chief.name} of the ${realm(T)}`);bar();updateInspector(true);}
function leave(){DY.T=null;DY.ruler=null;DY.house=null;DY.queue.length=0;closeCard(true);bar();toast('🌍 Back to god mode');}

// ---------- the picker: any realm, any race ----------
function openPicker(){if(!started){toast('Start a world first');return;}
  const live=tribes.filter(T=>!T.dead&&!T.fresh).sort((a,b)=>(b.pop||0)-(a.pop||0));
  const row=T=>{const r=T.chief&&!T.chief.dead?T.chief:null;const cur=DY.T===T;
    return `<div class="dyRow ${cur?'cur':''}"><img src="${ico(T,r&&r.sex)}" alt=""><div class="tx"><b>${esc(realm(T))}</b>
      <small>${r?`${esc(title(r,T))} ${esc(r.name)} · House ${esc(r.house||'—')} · age ${age(r)}`:'No ruler yet'}</small>
      <small>${race(T)[1]} · ${T.pop||0} people${T.wars.size?` · ⚔️ ${T.wars.size} war${T.wars.size>1?'s':''}`:''}</small></div>
      <button class="go" data-play="${T.id}" ${r&&!cur?'':'disabled'}>${cur?'Playing':'👑 Play'}</button></div>`;};
  openModal(`<div id="dyPick"><h2>👑 Play a Dynasty</h2>
    <p class="note">Guide one ruling house. The game pauses whenever a decision needs you; when your ruler dies you choose who inherits. God powers stay on, and you can switch to another house at any time.</p>
    ${DY.T?`<button class="leave" data-leave>🌍 Stop playing House ${esc(DY.house||'')} (back to god mode)</button>`:''}
    <div class="list">${live.map(row).join('')||'<p class="note">No realms yet. Let the peoples settle first.</p>'}</div></div>`);
  const B=mbody.querySelector('#dyPick');
  B.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>play(tribeById.get(+b.dataset.play)));
  const lv=B.querySelector('[data-leave]');if(lv)lv.onclick=()=>{modal.classList.add('hide');leave();};}

// ---------- the dynasty bar ----------
let barEl=null;
function bar(){if(!barEl){barEl=document.createElement('div');barEl.id='dyBar';barEl.setAttribute('role','region');barEl.setAttribute('aria-label','Your dynasty');document.body.appendChild(barEl);
    barEl.onclick=ev=>{const b=ev.target.closest('[data-dy]');if(!b)return;const k=b.dataset.dy;
      if(k==='ruler')openRuler();else if(k==='tree'&&rulerOf())openTree(rulerOf());else if(k==='switch')openPicker();
      else if(k==='find'&&rulerOf()){const r=rulerOf();selected=r;follow=true;try{zoomTo(Math.max(zoom,8),VW/2,VH/2,r.x,r.y,true);}catch(er){}updateInspector(true);}};}
  const T=DY.T,r=rulerOf();barEl.classList.toggle('on',!!T);barEl.classList.toggle('busy',!!(selected||selTribe));if(!T)return;
  const h=T.heir&&!T.heir.dead?T.heir:null;
  barEl.innerHTML=`<button class="who" data-dy="find" aria-label="Go to your ruler"><img src="${ico(T,r&&r.sex)}" alt=""><span><b>House ${esc(DY.house||'—')}</b>
      <small>${r?`${esc(title(r,T))} ${esc(r.name)}, ${age(r)}${DY.regent&&!DY.regent.dead&&age(r)<16?` · regent ${esc(DY.regent.name)}`:''}`:'The throne is empty'}</small></span></button>
    <div class="st"><span title="Prestige">✦ ${DY.prestige}</span><span title="Wars">⚔️ ${T.wars.size}</span><span title="Allies">🤝 ${T.allies.size}</span>
      <span class="heir" title="Heir">👶 ${h?esc(h.name):'no heir'}</span></div>
    <div class="bt"><button data-dy="ruler">Realm</button><button data-dy="tree">Family</button><button data-dy="switch" aria-label="Switch house">⇄</button></div>`;}
const rulerOf=()=>DY.T&&DY.T.chief&&!DY.T.chief.dead?DY.T.chief:null;

// ---------- the realm panel: actions you can take any time ----------
function openRuler(){const T=DY.T,r=rulerOf();if(!T)return;
  const wars=[...T.wars].map(id=>tribeById.get(id)).filter(o=>o&&!o.dead),allies=[...T.allies].map(id=>tribeById.get(id)).filter(o=>o&&!o.dead);
  const nbr=neighbours(T);
  const relTxt=o=>{const v=Math.round(T.rel[o.id]||0);return v>40?'friendly':v>0?'cordial':v>-40?'wary':'hostile';};
  const nrow=o=>`<div class="dyRow"><img src="${ico(o)}" alt=""><div class="tx"><b>${esc(realm(o))}</b><small>${T.wars.has(o.id)?'⚔️ at war':T.allies.has(o.id)?'🤝 ally':relTxt(o)} · ${o.pop||0} people</small></div>
    <div class="acts">${T.wars.has(o.id)?`<button data-act="peace" data-t="${o.id}">🕊️ Sue for peace</button>`:`<button data-act="war" data-t="${o.id}">⚔️ War</button>${T.allies.has(o.id)?'':`<button data-act="ally" data-t="${o.id}">🤝 Alliance</button>`}<button data-act="gift" data-t="${o.id}">🎁 Gift</button>`}${canWed(T,o)?`<button data-act="wed" data-t="${o.id}">💍 Marriage</button>`:''}${DY.claims.has(o.id)?`<button data-act="claim" data-t="${o.id}">👑 Press claim · 60✦</button>`:''}</div></div>`;
  openModal(`<div id="dyRealm"><h2>👑 ${esc(realm(T))}</h2>
    ${r?`<div class="ruler"><img src="${ico(T,r.sex)}" alt=""><div><b>${esc(title(r,T))} ${esc(r.name)}</b><small>House ${esc(r.house||'—')} · age ${age(r)}${r.legend&&window.kbLegend?` · ✦ ${esc(kbLegend.LEGM[r.legend].name)}`:''}</small>
      <div class="stats"><span>⚔️ Martial ${st(r,'war')}</span><span>🗣️ Diplomacy ${st(r,'dip')}</span><span>💰 Stewardship ${st(r,'stw')}</span><span>📚 Learning ${st(r,'int')}</span></div></div></div>`:'<p class="note">The throne is empty.</p>'}
    <div class="res"><span>👥 ${T.pop||0}</span><span>🍖 ${Math.round(T.food||0)}</span><span>🪵 ${Math.round(T.wood||0)}</span><span>🪨 ${Math.round(T.stone||0)}</span><span>⛏️ ${Math.round(T.metal||0)}</span><span>✦ ${DY.prestige} prestige</span></div>
    <div class="acts big"><button data-act="feast">🎉 Hold a feast <small>−25% food, +prestige</small></button></div>${DY.regent&&!DY.regent.dead&&r&&age(r)<16?`<p class="note">🛡️ Regent ${esc(DY.regent.name)} rules until ${esc(r.name)} turns 16.</p>`:''}
    <h3>Neighbours</h3><div class="list">${nbr.map(nrow).join('')||'<p class="note">No other realms nearby.</p>'}</div>
    <h3>📜 Chronicle</h3><div class="chron">${DY.log.slice(0,25).map(l=>`<div><b>${esc(fmtYear(l.y))}</b> ${esc(l.t)}</div>`).join('')||'<p class="note">Your story begins now.</p>'}</div><p class="note">${wars.length?`At war with ${wars.map(o=>esc(o.name)).join(', ')}. `:''}${allies.length?`Allied with ${allies.map(o=>esc(o.name)).join(', ')}.`:''}</p></div>`);
  mbody.querySelector('#dyRealm').onclick=ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const o=tribeById.get(+b.dataset.t);act(b.dataset.act,o);openRuler();bar();};}
function act(k,o){const T=DY.T,r=rulerOf();if(!T)return;
  if(k==='feast'){if((T.food||0)<20){toast('Not enough food for a feast');return;}T.food*=0.75;pr(12);if(r)think(r,'The great hall rang with song tonight.');toast('🎉 A feast! +12 prestige');return;}
  if(!o||o.dead)return;
  if(k==='war'){declareWar(T,o);pr(3);return;}
  if(k==='peace'){const p=0.25+st(r,'dip')*0.03+DY.prestige/500+(T.pop>(o.pop||0)?0.15:0);if(rnd01()<p){makePeace(T,o);toast(`🕊️ ${o.name} accepted peace`);}else{pr(-3);toast(`${o.name} refused your terms`);}return;}
  if(k==='ally'){const p=Math.min(0.9,0.2+st(r,'dip')*0.03+DY.prestige/400+Math.max(0,(T.rel[o.id]||0))/150);if(rnd01()<p){makeAlliance(T,o);pr(5);}else{T.rel[o.id]=(T.rel[o.id]||0)-5;toast(`${o.name} declined the alliance`);}return;}
  if(k==='wed'){const h=groom(T),sp=match(h,o);if(!h||!sp){toast('No suitable match there');return;}
    marry(h,sp);sp.tribe=T;sp.x=h.x+0.5;sp.y=h.y;makeAlliance(T,o);DY.claims.add(o.id);pr(8);chron(`${h.name} weds ${sp.name} of the ${realm(o)}; a claim on its crown`);toast(`💍 ${h.name} weds ${sp.name}`);return;}
  if(k==='claim'){if(DY.prestige<60){toast('You need 60 prestige to press a claim');return;}pr(-60);
    const c=T.members.filter(m=>!m.dead&&m.kind==='human'&&m.adult&&m.house===DY.house&&m!==T.chief&&m!==T.heir).sort((a,b)=>renownOf(b)-renownOf(a))[0];
    const p=0.35+DY.prestige/300+(T.pop>(o.pop||0)?0.2:-0.1);
    if(c&&Math.random()<p){c.tribe=o;c.x=o.hx;c.y=o.hy;crownRuler(o,c);makeAlliance(T,o);DY.claims.delete(o.id);chron(`${c.name} of House ${DY.house} takes the throne of the ${realm(o)}`);toast(`👑 A cadet of your house rules ${o.name}!`);}
    else{declareWar(o,T);chron(`Our claim on the ${realm(o)} was rejected: war`);toast(`${o.name} rejects your claim and takes up arms`);}return;}
  if(k==='gift'){if((T.food||0)<10){toast('Not enough food to send a gift');return;}const g=T.food*0.1;T.food-=g;o.food=(o.food||0)+g;T.rel[o.id]=(T.rel[o.id]||0)+20;o.rel[T.id]=(o.rel[T.id]||0)+20;toast(`🎁 Gift sent to ${o.name}`);}}

// ---------- decision cards: pause, choose, resume ----------
let cardEl=null;
function showCard(c){if(DY.card){DY.queue.push(c);return;}DY.card=c;if(speedIdx){DY.resume=speedIdx;}setSpeed(0);
  if(!cardEl){cardEl=document.createElement('div');cardEl.id='dyCard';cardEl.setAttribute('role','dialog');cardEl.setAttribute('aria-modal','true');cardEl.setAttribute('aria-labelledby','dyCardT');document.body.appendChild(cardEl);
    cardEl.onclick=ev=>{const b=ev.target.closest('[data-opt]');if(!b||!DY.card)return;const c=DY.card,o=c.o[+b.dataset.opt];chron(`${c.t} — ${o[0]}`);try{o[2]();}catch(er){console.warn('[KB] dynasty',er);}closeCard();};}
  cardEl.innerHTML=`<div class="box"><div class="hd">${c.ic||'👑'}<span>${esc(c.kind||'A decision for House '+(DY.house||''))}</span></div><h2 id="dyCardT">${esc(c.t)}</h2><p>${c.d}</p>
    <div class="opts">${c.o.map((o,i)=>`<button data-opt="${i}"><b>${esc(o[0])}</b>${o[1]?`<small>${esc(o[1])}</small>`:''}</button>`).join('')}</div></div>`;
  cardEl.classList.add('on');setTimeout(()=>{const f=cardEl.querySelector('button');if(f)f.focus();},30);}
function closeCard(all){DY.card=null;if(cardEl)cardEl.classList.remove('on');
  if(all){DY.queue.length=0;}const n=!all&&DY.queue.shift();if(n){showCard(n);return;}if(started)setSpeed(DY.resume||lastSpeed);bar();}

const EVENTS=[
 {when:T=>(T.food||0)>15,mk:T=>({ic:'🌾',t:'A Poor Harvest',d:`The rains failed across the ${esc(realm(T))}. The people look to the crown.`,o:[
   ['Open the royal granaries','−30% food · +10 prestige',()=>{T.food*=0.7;pr(10);}],['Ration strictly','Keep the food · −5 prestige',()=>pr(-5)]]})},
 {when:T=>nb(T,o=>!T.allies.has(o.id)&&!T.wars.has(o.id)),mk:T=>{const o=nb(T,o=>!T.allies.has(o.id)&&!T.wars.has(o.id));return {ic:'🤝',t:`Envoys from ${o.name}`,d:`The ${esc(realm(o))} offers a pact of friendship.`,o:[
   ['Seal an alliance','Allies join your wars',()=>{makeAlliance(T,o);pr(5);}],['Accept gifts, promise nothing','+10 food · they cool to you',()=>{T.food=(T.food||0)+10;T.rel[o.id]=(T.rel[o.id]||0)-10;}],['Send them away','−5 prestige',()=>pr(-5)]]};}},
 {when:T=>nb(T,o=>!T.allies.has(o.id)&&!T.wars.has(o.id)),mk:T=>{const o=nb(T,o=>!T.allies.has(o.id)&&!T.wars.has(o.id));return {ic:'🔥',t:'Raiders on the Border',d:`Riders from ${esc(o.name)} burned an outlying farm.`,o:[
   ['Declare war','⚔️ War with '+o.name,()=>{declareWar(T,o);pr(6);}],
   ['Demand tribute',T.pop>(o.pop||0)?'You are stronger: they will likely pay':'Risky: they are as strong as you',()=>{if(T.pop>(o.pop||0)*0.9&&rnd01()<0.75){const g=(o.metal||0)*0.2+(o.food||0)*0.1;o.metal=(o.metal||0)*0.8;o.food=(o.food||0)*0.9;T.metal=(T.metal||0)+g;pr(8);toast(`${o.name} paid tribute`);}else{T.rel[o.id]=(T.rel[o.id]||0)-20;pr(-6);toast(`${o.name} laughed at your demand`);}}],
   ['Let it pass','−8 prestige',()=>pr(-8)]]};}},
 {when:T=>true,mk:T=>({ic:'📚',t:'A Wandering Scholar',d:'A learned traveller asks to stay at court.',o:[
   ['Welcome them','−10% food · faster progress',()=>{T.food*=0.9;const nx=ERAS[T.era+1];T.tech+=nx?Math.max(30,(nx.tech-ERAS[T.era].tech)*0.12):30;const r=rulerOf();if(r&&r.st)r.st.int=(r.st.int||0)+1;}],['Turn them away','',()=>{}]]})},
 {when:T=>(T.food||0)>15,mk:T=>({ic:'🏆',t:'A Grand Tournament',d:'The knights and warriors of the realm beg for a tourney.',o:[
   ['Host it','−15% food · +12 prestige · warriors train',()=>{T.food*=0.85;pr(12);for(const m of T.members)if(m.adult&&m.kind==='human'&&rnd01()<0.3)gainXP(m,20);}],['Not this year','',()=>{}]]})},
 {when:T=>noble(T),mk:T=>{const e=noble(T);return {ic:'🗡️',t:'A Proud Noble',d:`${esc(e.name)} is loved by the people and demands a greater say.`,o:[
   ['Make them commander','They lead your armies',()=>{try{promoteCommander(e);}catch(er){}pr(2);}],
   ['Grant them lands','−20% metal · they stay loyal',()=>{T.metal=(T.metal||0)*0.8;think(e,'The crown has honoured me. I will not forget it.');}],
   ['Refuse','They may rebel',()=>{pr(3);if(rnd01()<0.3&&forceRebellion(T))toast('⚠️ The noble raised a rebellion!');}]]};}},
 {when:T=>T.wars.size>0,mk:T=>{const o=tribeById.get([...T.wars][0]);return {ic:'🩸',t:'War Weariness',d:`The war with ${esc(o?o.name:'the enemy')} drags on and the people grow tired.`,o:[
   ['Sue for peace','Ends the war · −10 prestige',()=>{if(o)makePeace(T,o);pr(-10);}],['Fight on','+5 prestige',()=>pr(5)]]};}},
 {when:T=>plotter(T),mk:T=>{const e=plotter(T);return {ic:'🕯️',kind:'A Plot',t:'Whispers of Treason',d:`Your spies say ${esc(e.name)}${e.legend?', the '+esc(kbLegend.LEGM[e.legend].name)+',':''} is gathering allies to seize the throne.`,o:[
   ['Arrest and exile them','−5 prestige · they are gone',()=>{exile(e,T);pr(-5);}],
   ['Bribe them','−30% metal · the plot ends',()=>{T.metal=(T.metal||0)*0.7;}],
   ['Let it play out','They may rise in rebellion',()=>{if(rnd01()<0.5&&forceRebellion(T))toast('⚠️ The plotters rose in rebellion!');}]]};}},
 {when:T=>T.heir&&!T.heir.dead,mk:T=>{const h=T.heir,up=k=>()=>{if(h.st)h.st[k]=(h.st[k]||0)+2;think(h,'My tutors push me hard.');};return {ic:'👶',t:"The Heir's Education",d:`How should ${esc(h.name)} be raised?`,o:[
   ['Martial training','+2 martial',up('war')],['Diplomacy','+2 diplomacy',up('dip')],['Stewardship','+2 stewardship',up('stw')]]};}},
];
function groom(T){const r=rulerOf();const c=[T.heir,...T.members.filter(m=>r&&(m.mother===r||m.father===r))].filter(m=>m&&!m.dead&&!m.spouse&&age(m)>=14);return c[0]||(r&&!r.spouse?r:null);}
function canWed(T,o){const h=groom(T);return h&&!h.dead&&!h.spouse&&age(h)>=14&&!T.wars.has(o.id)&&!!match(h,o);}
function match(h,o){if(!h)return null;let b=null,bv=-1;for(const m of o.members){if(m.dead||m.kind!=='human'||age(m)<14||m.spouse||m.sex===h.sex||m===o.chief||m===o.heir)continue;const v=renownOf(m)+(m.house===(o.chief&&o.chief.house)?50:0);if(v>bv){bv=v;b=m;}}return b;}
function plotter(T){return T.members.find(m=>!m.dead&&m.legend&&window.kbLegend&&kbLegend.LEGM[m.legend]&&kbLegend.LEGM[m.legend].side==='villain'&&m!==T.chief)||noble(T);}
function exile(e,T){const o=neighbours(T)[0];if(o){e.tribe=o;e.x=o.hx;e.y=o.hy;}else kill(e,'exiled into the wilds');}
function noble(T){let b=null,bv=-1;for(const m of T.members){if(m.dead||!m.adult||m.kind!=='human'||m===T.chief||m===T.heir)continue;const v=renownOf(m);if(v>bv){bv=v;b=m;}}return bv>=20?b:null;}

// war declared on your realm
{const _dw=declareWar;declareWar=function(A,B,joined){const was=A&&B&&A.wars&&A.wars.has(B.id);const r=_dw.apply(this,arguments);
  try{const T=DY.T;if(T&&!was&&B===T&&A!==T&&A.wars.has(T.id)){if(tickN-(DY.warCard||-1e9)<YEAR){chron(`${A.name} declared war on us`);return r;}DY.warCard=tickN;}else return r;if(T)showCard({ic:'⚔️',kind:'War!',t:`${A.name} declares war`,d:`The ${esc(realm(A))} marches against you${joined?` to aid ${esc(joined.name)}`:''}.`,o:[
    ['Rally the realm','+5 prestige · your ruler readies for battle',()=>{pr(5);const ru=rulerOf();if(ru)gainXP(ru,10);}],
    ['Call our allies',T.allies.size?`${T.allies.size} all${T.allies.size>1?'ies':'y'} may join`:'You have no allies',()=>{for(const id of T.allies){const C=tribeById.get(id);if(C&&!C.dead&&C!==A&&rnd01()<0.8)declareWar(C,A,T);}}],
    ['Seek peace at once','May fail · −5 prestige',()=>{pr(-5);if(rnd01()<0.3+st(rulerOf(),'dip')*0.03)makePeace(T,A);else toast(`${A.name} refuses to talk`);}]]});}catch(er){}return r;};}

// ---------- succession ----------
function successionCard(){const T=DY.T,old=DY.ruler,now=T.chief&&!T.chief.dead?T.chief:null;
  const kin=T.members.filter(m=>!m.dead&&m.kind==='human'&&m.house&&m.house===DY.house&&m!==now);
  const isKid=m=>old&&(m.mother===old||m.father===old);
  kin.sort((a,b)=>(isKid(b)-isKid(a))||(b.adult-a.adult)||(renownOf(b)-renownOf(a)));
  const grown=kin.filter(m=>age(m)>=12),pool=(now?[now]:[]).concat(grown.length?grown:kin).slice(0,6);
  const lost=!now||now.house!==DY.house;
  const opts=pool.map(e=>[`${e===now?'⚖️ ':''}${e.name}${e===now?' (by law)':''}${age(e)<12?' 👶 (regency)':''}`,`${e.sex==='F'?'♀':'♂'} age ${age(e)}${isKid(e)?' · child of '+old.name:''}${e.house!==DY.house?' · House '+e.house:''} · ⚔️${st(e,'war')} 🗣️${st(e,'dip')} 💰${st(e,'stw')}`,
    ()=>{if(e!==T.chief)crownRuler(T,e);DY.ruler=T.chief;DY.regent=null;if(e.house)DY.house=e.house;pr(e.house===DY.house?2:0);selected=e;}]);
  if(lost&&!kin.length){opts.length=0;if(now)opts.push([`Follow House ${now.house||now.name}`,'Keep playing this realm',()=>{DY.ruler=now;DY.house=now.house;}]);
    opts.push(['Choose another house','',()=>setTimeout(openPicker,50)],['Return to god mode','',()=>leave()]);}
  showCard({ic:'⚰️',kind:'Succession',t:old&&old.dead?`${old.name} is dead`:`House ${DY.house} loses the throne`,
    d:old&&old.dead?`${esc(title(old,T))} ${esc(old.name)} of House ${esc(DY.house||'')} has died at ${age(old)}. Who will wear the crown?`:`${esc(now?now.name:'Someone')} now sits on the throne of the ${esc(realm(T))}.`,o:opts});}
function step(){const T=DY.T;if(!T||DY.card)return;
  if(T.dead){showCard({ic:'🏚️',kind:'The End',t:`The ${realm(T)} has fallen`,d:`House ${esc(DY.house||'')} ruled until the realm was no more. Final prestige: ${DY.prestige}.`,o:[['Choose another house','',()=>setTimeout(openPicker,50)],['Return to god mode','',()=>leave()]]});DY.T=null;return;}
  const now=T.chief&&!T.chief.dead?T.chief:null;
  if(now!==DY.ruler){if(now){DY.fallT=0;if(DY.ruler&&!DY.ruler.dead&&now.house===DY.house){DY.ruler=now;}else successionCard();}
    else if(++DY.fallT>20)successionCard();}
  if(tickN%20===0){for(const m of T.members)if(m.legend&&!m.dead&&!DY.seenLeg.has(m.id)){DY.seenLeg.add(m.id);const L=window.kbLegend&&kbLegend.LEGM[m.legend];if(!L)continue;const hero=L.side==='hero';
      showCard({ic:hero?'☀️':'🔥',kind:'A Legend in Your Realm',t:`${m.name}, the ${L.name}`,d:`A ${hero?'hero':'villain'} has awakened within the ${esc(realm(T))}.`,o:[
        ['Invite them to court',hero?'+10 prestige · they lead your armies':'+5 prestige · but they may plot',()=>{pr(hero?10:5);if(hero){try{promoteCommander(m);}catch(er){}}}],
        ['Banish them','They leave for a neighbouring realm',()=>exile(m,T)],['Ignore them','',()=>{}]]});break;}
    const r=rulerOf();
    if(r&&age(r)<16){if(!DY.regent||DY.regent.dead||DY.regent.tribe!==T){DY.regent=T.members.filter(m=>!m.dead&&m.kind==='human'&&m.adult&&m!==r).sort((a,b)=>(b.house===DY.house)-(a.house===DY.house)||renownOf(b)-renownOf(a))[0]||null;if(DY.regent)chron(`${DY.regent.name} rules as regent for young ${r.name}`);bar();}}
    else if(r&&DY.regent){const g=DY.regent;DY.regent=null;if(!g.dead&&g.tribe===T){if(rnd01()<0.25)showCard({ic:'🛡️',kind:'Regency',t:'The Regent Will Not Step Down',d:`${esc(r.name)} has come of age, but ${esc(g.name)} refuses to give up power.`,o:[
        ['Force them out','−10 prestige · the rightful ruler reigns',()=>{pr(-10);exile(g,T);}],['Let them rule',`${g.name} takes the crown`,()=>{crownRuler(T,g);DY.ruler=g;if(g.house)DY.house=g.house;}]]});
      else chron(`${r.name} comes of age and rules alone`);}}}
  if(tickN%YEAR===0)pr(1+(T.wars.size?1:0));
  if(tickN>=DY.next){DY.next=tickN+YEAR*(4+Math.random()*1.5);const ok=EVENTS.filter(ev=>{try{return ev.when(T);}catch(er){return false;}});if(ok.length){const ev=ok[Math.floor(Math.random()*ok.length)];try{showCard(ev.mk(T));}catch(er){}}}
  if(tickN%40===0)bar();}
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);try{if(DY.T)step();}catch(er){console.warn('[KB] dynasty',er);}return r;};}

// ---------- entry points ----------
EXTRA['Dynasty']=[['ac_dynasty','👑','Play a Dynasty','Guide one ruling house: decisions pause the game and you choose each heir. God powers stay on.']];
setTimeout(()=>{const tb=TABS.find(t=>t[0]==='civ')||TABS.find(t=>/civ/i.test(t[1]||''))||TABS[0];if(tb&&!tb[3].includes('Dynasty'))tb[3].unshift('Dynasty');try{buildTools();}catch(er){}},45);
{const _d=dockAction;dockAction=function(a){if(a==='dynasty'){openPicker();return;}return _d(a);};}
{const _ui=updateInspector;updateInspector=function(force){const r=_ui.apply(this,arguments);try{if(barEl)barEl.classList.toggle('busy',!!(selected||selTribe));const I=$('insp');if(!I||I.querySelector('.dyPlay'))return r;
  const T=selTribe&&!selTribe.dead?selTribe:(selected&&selected.tribe&&selected.tribe.chief===selected?selected.tribe:null);if(!T||!T.chief||DY.T===T)return r;
  const b=document.createElement('button');b.className='dyPlay';b.textContent=`👑 Play House ${T.chief.house||T.chief.name}`;b.onclick=ev=>{ev.stopPropagation();play(T);};I.appendChild(b);}catch(er){}return r;};}

// ---------- save / load / new world ----------
{const _ws=worldState;worldState=function(){const s=_ws.apply(this,arguments);try{if(DY.T)s.dy={tid:DY.T.id,house:DY.house,prestige:DY.prestige,next:DY.next,claims:[...DY.claims],log:DY.log,regent:DY.regent&&DY.regent.id,seen:[...DY.seenLeg]};}catch(er){}return s;};}
{const _ls=loadState;loadState=function(s){const r=_ls.apply(this,arguments);try{closeCard(true);DY.T=null;if(s&&s.dy){const T=tribeById.get(s.dy.tid);if(T&&!T.dead){DY.T=T;DY.ruler=T.chief;DY.house=s.dy.house;DY.prestige=s.dy.prestige||0;DY.next=s.dy.next||tickN+YEAR;DY.claims=new Set(s.dy.claims||[]);DY.log=s.dy.log||[];DY.seenLeg=new Set(s.dy.seen||[]);DY.regent=s.dy.regent!=null?ents.find(e=>e.id===s.dy.regent)||null:null;}}bar();}catch(er){}return r;};}
{const _nw=newWorld;newWorld=function(){DY.T=null;DY.prestige=0;closeCard(true);bar();return _nw.apply(this,arguments);};}

// ---------- look: WorldBox panels with a Crusader Kings gold trim ----------
const css=document.createElement('style');css.textContent=`
#dyBar{position:fixed;left:8px;bottom:calc(var(--dockH,156px) + 44px);z-index:30;display:none;align-items:center;gap:8px;padding:6px 8px;max-width:min(560px,calc(100vw - 16px));
  background:rgba(24,20,15,.93);border:2px solid #b8891c;border-radius:10px;box-shadow:0 4px 14px #0008;font-family:"Pixelify Sans",Nunito,sans-serif;color:#f3e6c4}
#dyBar.on{display:flex}#dyBar button{font:inherit;color:inherit;cursor:pointer}
#dyBar .who{display:flex;align-items:center;gap:6px;background:none;border:0;padding:0;text-align:left;min-height:44px}
#dyBar .who img{width:34px;height:34px;image-rendering:pixelated;border:1px solid #b8891c;border-radius:6px;background:#3a2f1e}
#dyBar .who b{display:block;color:#ffd166;font-size:14px}#dyBar .who small{display:block;font-size:12px;opacity:.85}
#dyBar .st{display:flex;gap:8px;font-size:13px;white-space:nowrap}#dyBar .bt{display:flex;gap:4px}
#dyBar .bt button{min-height:36px;min-width:40px;padding:0 9px;border-radius:8px;border:1px solid #6a5426;background:#2e271c;font-size:13px;font-weight:700}
#dyBar .bt button:hover,#dyBar .bt button:focus-visible{background:#4a3a1e;outline:2px solid #ffd166}
@media (max-width:640px){#dyBar.busy{display:none}#dyBar{left:6px;right:6px;max-width:none;flex-wrap:wrap}#dyBar .st .heir{display:none}#dyBar .bt{margin-left:auto}}
#dyCard{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:rgba(5,4,2,.55);padding:12px}
#dyCard.on{display:flex}#dyCard .box{width:min(460px,100%);max-height:90vh;overflow:auto;background:#1f1a13;border:3px solid #b8891c;border-radius:14px;box-shadow:0 10px 40px #000c;padding:16px 18px;color:#f3e6c4;font-family:"Pixelify Sans",Nunito,sans-serif}
#dyCard .hd{display:flex;gap:8px;align-items:center;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:#d8b25a}
#dyCard h2{margin:6px 0 6px;font-size:clamp(20px,4vw,26px);color:#ffd166}#dyCard p{margin:0 0 12px;line-height:1.45;font-size:15px}
#dyCard .opts{display:flex;flex-direction:column;gap:8px}
#dyCard .opts button{min-height:48px;text-align:left;padding:8px 12px;border-radius:10px;border:1px solid #6a5426;background:#2e271c;color:#f3e6c4;font:inherit;cursor:pointer}
#dyCard .opts button b{display:block;font-size:15px}#dyCard .opts button small{display:block;font-size:12.5px;opacity:.8;margin-top:2px}
#dyCard .opts button:hover,#dyCard .opts button:focus-visible{background:#4a3a1e;border-color:#ffd166;outline:none}
#dyPick .list,#dyRealm .list{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.dyRow{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid #5a4a2a;border-radius:10px;background:#2a251e}.dyRow.cur{border-color:#ffd166}
.dyRow img{width:32px;height:32px;image-rendering:pixelated}.dyRow .tx{flex:1;min-width:0}.dyRow .tx b{display:block}.dyRow .tx small{display:block;opacity:.8;font-size:12px}
.dyRow .acts,#dyRealm .acts{display:flex;gap:4px;flex-wrap:wrap}
#dyPick button,#dyRealm button,.dyPlay{min-height:40px;padding:0 10px;border-radius:9px;border:1px solid #6a5426;background:#2e271c;color:#f3e6c4;font-weight:700;cursor:pointer}
#dyPick button.go{background:#5a4214;border-color:#d4a017}#dyPick button:disabled{opacity:.5;cursor:default}#dyPick .leave{width:100%;margin-top:6px}
#dyRealm .ruler{display:flex;gap:10px;align-items:center;padding:8px;border:1px solid #b8891c;border-radius:10px;background:#2a2116}
#dyRealm .ruler img{width:48px;height:48px;image-rendering:pixelated}#dyRealm .ruler small{display:block;opacity:.85}
#dyRealm .stats,#dyRealm .res{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:13px;margin-top:4px}#dyRealm .res{margin:10px 0}
#dyRealm .acts.big button{width:100%;min-height:46px;font-size:15px}#dyRealm .acts.big button small{font-size:13px}#dyRealm .acts.big small{opacity:.75;margin-left:6px;font-weight:400}#dyRealm h3{margin:12px 0 0}
#dyRealm .chron{max-height:160px;overflow:auto;font-size:13px;line-height:1.5;border:1px solid #5a4a2a;border-radius:10px;padding:6px 10px;background:#221d16;margin-top:6px}#dyRealm .chron b{color:#d8b25a;margin-right:6px}
.dyPlay{display:block;width:100%;margin-top:8px;background:#5a4214;border-color:#d4a017;min-height:44px}
@media (prefers-reduced-motion:reduce){#dyCard .box{transition:none}}`;
document.head.appendChild(css);

window.kbDynasty={DY,play,leave,openPicker,openRuler,showCard,step,EVENTS};
}catch(err){console.warn('[KB] pass N',err);}})();

// ================= KB PASS Z: calm time and medieval sound =================
// Time: 1x is now calm (30 ticks a second, about 13 s per year of life) and speed is measured in real time,
// so a 120 Hz screen no longer doubles it. People glide between ticks instead of hopping.
// Calendar (Crusader Kings mix): once people exist, the calendar moves one year per year of life and
// shows the month; day and night follow game time. Optional pause when the player's house goes to war.
// Sound: one Web Audio engine. Music and effects are generated in code (no files, works offline),
// with separate on/off and volume. The older pass S/T audio is switched off and replaced.
(function(){try{
const Z=window.kbZ={};
const clampZ=(v,a,b)=>v<a?a:v>b?b:v;
const rnd0=(a,b)=>a+Math.random()*(b-a);
// ---------------- time ----------------
const TPS=[0,30,60,90,150,300],LAB=['⏸','1×','2×','3×','5×','10×'];
Z.TPS=TPS;Z.LAB=LAB;
while(SPEEDS.length<TPS.length)SPEEDS.push(0);
function syncSpeeds(dt){for(let i=0;i<TPS.length;i++)SPEEDS[i]=TPS[i]*dt/1000;}
syncSpeeds(1000/60);
let lastFrameT=0;
function speedLabel(){try{const s=$('spx');if(s)s.textContent=LAB[lastSpeed]||'1×';}catch(e){}}
{const old=setSpeed;setSpeed=function(i){i=clampZ(i|0,0,TPS.length-1);const before=speedIdx,r=old.call(this,i);speedLabel();
  if(before!==speedIdx&&started)sfx(speedIdx?'resume':'pause');return r;};}
try{const b=$('speedbtn');if(b){b.onclick=()=>setSpeed(lastSpeed>=TPS.length-1?1:lastSpeed+1);
  b.dataset.desc='Click to cycle 1× → 2× → 3× → 5× → 10× (keys 1–5, 0 or Space pauses)';}}catch(e){}
addEventListener('keydown',ev=>{const t=ev.target&&ev.target.tagName;if(t==='INPUT'||t==='SELECT'||t==='TEXTAREA')return;
  if(ev.key==='5'&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!(typeof possessed!=='undefined'&&possessed))setSpeed(5);});
speedLabel();
// smooth movement: remember where everyone stood before and after each tick, draw in between
let interp=false;
{const old=tick;tick=function(){
  if(!interp){for(const e of ents)e.__zc=0;return old.apply(this,arguments);}
  for(const e of ents){e.__zpx=e.x;e.__zpy=e.y;}
  const r=old.apply(this,arguments);
  for(const e of ents){e.__zcx=e.x;e.__zcy=e.y;e.__zc=1;}
  return r;};}
// day and night follow game time: a full day is 9000 ticks (5 min at 1×, still while paused)
const DAYT=9000;let dayOff=null;
{const old=dayLight;dayLight=function(){if(!started)return old.apply(this,arguments);
  if(dayOff==null){const ph=(performance.now()/1000/150)%1;dayOff=ph*DAYT-tickN;}
  const ph=(((tickN+dayOff)/DAYT)%1+1)%1;return 0.5+0.5*Math.cos(ph*6.2832);};}
// calendar: one calendar year per year of life once people exist
{const old=advanceYear;advanceYear=function(){if(!humansEver)return old.apply(this,arguments);year+=1/YEAR;};}
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function ckDate(){const f=((year%1)+1)%1,m=(Math.floor(f*12)+2)%12;let yi=Math.floor(year);if(m<2)yi+=1;
  const ys=yi<0?(-yi).toLocaleString()+' BC':'AD '+Math.max(1,yi);let ic='';try{ic=SEASONS[seasonOf()][0]+' ';}catch(e){}
  return ic+MON[m]+' '+ys;}
Z.ckDate=ckDate;
let lastDate='';
function showDate(){if(!humansEver||!started)return;const s=ckDate();if(s===lastDate)return;lastDate=s;try{$('yr').textContent=s;}catch(e){}}
{const old=updateTop;updateTop=function(){const r=old.apply(this,arguments);lastDate='';showDate();return r;};}
// era jumps: say so in the chronicle instead of a silent leap
let prevYear=null;
function watchYear(){if(!started||!humansEver){prevYear=null;return;}
  if(prevYear!=null&&year-prevYear>5){try{onLog(`📜 The chroniclers pass over the quiet centuries: it is now ${fmtYear(year)}.`,null,null,false);}catch(e){}}
  prevYear=year;}
// render: real-time speed, interpolation, date
{const old=render;render=function(){
  const now=performance.now(),dt=lastFrameT?clampZ(now-lastFrameT,4,50):1000/60;lastFrameT=now;syncSpeeds(dt);
  interp=started&&speedIdx>0&&SPEEDS[speedIdx]<1.05;
  const moved=[];
  if(interp){const a=clampZ(tickOwed,0,1);
    for(const e of ents){if(!e.__zc||e.dead||e.x!==e.__zcx||e.y!==e.__zcy)continue;const dx=e.x-e.__zpx,dy=e.y-e.__zpy;
      if(dx===0&&dy===0)continue;if(dx>1.5||dx<-1.5||dy>1.5||dy<-1.5)continue;e.x=e.__zpx+dx*a;e.y=e.__zpy+dy*a;moved.push(e);}}
  try{return old.apply(this,arguments);}
  finally{for(const e of moved){e.x=e.__zcx;e.y=e.__zcy;}
    if((frame&7)===0){showDate();watchYear();}}};}

// ---------------- settings ----------------
const AKEY='kb-audio-v2';
const A={mOn:true,mVol:0.6,sOn:true,sVol:0.7,warPause:true};
try{const s=JSON.parse(localStorage.getItem(AKEY)||'null');if(s&&typeof s==='object')for(const k in A)if(typeof s[k]===typeof A[k])A[k]=s[k];}catch(e){}
function saveA(){try{localStorage.setItem(AKEY,JSON.stringify(A));}catch(e){}}
Z.settings=A;

// pause when the player's house goes to war (Crusader Kings style)
function houseT(){try{return window.kbDynasty&&window.kbDynasty.DY&&window.kbDynasty.DY.T||null;}catch(e){return null;}}
function onScreenTribe(T){return !!(T&&!T.dead&&T.hx!=null&&where(T.hx,T.hy));}
{const old=declareWar;declareWar=function(A1,B1){const was=!!(A1&&B1&&A1.wars&&A1.wars.has(B1.id)),r=old.apply(this,arguments);
  try{if(!was&&A1&&B1&&A1.wars&&A1.wars.has(B1.id)){const H=houseT();
    if(H&&(A1===H||B1===H)){sfx('warhorn');if(A.warPause&&speedIdx>0&&started){setSpeed(0);toast(`⚔️ ${A1.name} declared war on ${B1.name}. The game is paused: press play when you are ready.`);}}
    else if(onScreenTribe(A1)||onScreenTribe(B1))sfx('warhorn',null,null,0.45);}}catch(e){}return r;};}
{const old=makePeace;makePeace=function(A1,B1){const was=!!(A1&&B1&&A1.wars&&A1.wars.has(B1.id)),r=old.apply(this,arguments);
  try{const H=houseT();if(was&&H&&(A1===H||B1===H)&&!A1.wars.has(B1.id))sfx('peace');}catch(e){}return r;};}
if(typeof makeAlliance==='function'){const old=makeAlliance;makeAlliance=function(A1,B1){const was=!!(A1&&B1&&A1.allies&&A1.allies.has(B1.id)),r=old.apply(this,arguments);
  try{const H=houseT();if(!was&&H&&(A1===H||B1===H)&&A1.allies&&A1.allies.has(B1.id))sfx('alliance');}catch(e){}return r;};}

// ---------------- audio engine ----------------
let ctx=null,master=null,musicBus=null,sfxBus=null,revIn=null,sfxRev=null,musicRev=null,moodG={},moodRev={},noiseBuf=null,gestured=false;
function busLevels(){if(!ctx)return;const t=ctx.currentTime;
  const mv=A.mOn?0.42*A.mVol:0,sv=A.sOn?0.75*A.sVol:0;musicBus.gain.setTargetAtTime(mv,t,0.25);sfxBus.gain.setTargetAtTime(sv,t,0.08);
  if(musicRev)musicRev.gain.setTargetAtTime(mv,t,0.25);if(sfxRev)sfxRev.gain.setTargetAtTime(sv,t,0.08);}
function buildGraph(c){ctx=c;
  master=c.createGain();master.gain.value=0.9;
  let out=master;try{const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=10;comp.ratio.value=4;comp.attack.value=0.005;comp.release.value=0.2;master.connect(comp);out=comp;}catch(e){}
  out.connect(c.destination);
  musicBus=c.createGain();musicBus.gain.value=0;musicBus.connect(master);
  sfxBus=c.createGain();sfxBus.gain.value=0;sfxBus.connect(master);
  // generated hall reverb
  try{const sr=c.sampleRate,len=Math.floor(sr*2.4),ir=c.createBuffer(2,len,sr);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){lp=lp*0.55+(Math.random()*2-1)*0.45;d[i]=lp*Math.pow(1-i/len,3.2)*0.6;}}
    const conv=c.createConvolver();conv.buffer=ir;revIn=c.createGain();revIn.gain.value=1;revIn.connect(conv);const rg=c.createGain();rg.gain.value=0.5;conv.connect(rg);rg.connect(master);
    sfxRev=c.createGain();sfxRev.gain.value=0;sfxRev.connect(revIn);musicRev=c.createGain();musicRev.gain.value=0;musicRev.connect(revIn);}catch(e){revIn=null;sfxRev=null;musicRev=null;}
  for(const m of ['peace','war']){const g=c.createGain();g.gain.value=m==='peace'?1:0;g.connect(musicBus);moodG[m]=g;
    if(musicRev){const r=c.createGain();r.gain.value=g.gain.value;r.connect(musicRev);moodRev[m]=r;revTo.set(g,r);}}
  const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;noiseBuf=nb;
  busLevels();}
function ensure(){if(ctx)return ctx;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
  try{buildGraph(new C({latencyHint:'playback'}));}catch(e){try{buildGraph(new C());}catch(e2){ctx=null;}}return ctx;}
function unlock(){gestured=true;if(!A.mOn&&!A.sOn)return;const c=ensure();if(!c)return;if(c.state==='suspended'&&!document.hidden)c.resume().catch(()=>{});startMusicTimer();}
for(const ev of ['pointerdown','keydown','touchstart'])document.addEventListener(ev,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;try{if(document.hidden)ctx.suspend();else if(gestured)ctx.resume();}catch(e){}});
Z._attach=c=>{buildGraph(c);gestured=true;return c;}; // for offline tests
Z._ctx=()=>ctx;
const mtof=m=>440*Math.pow(2,(m-69)/12);
const revTo=new WeakMap();
function rev(node,amt,dest){const to=(dest&&revTo.get(dest))||sfxRev;if(to&&amt>0){const g=ctx.createGain();g.gain.value=amt;node.connect(g);g.connect(to);}}
// --- instruments ---
const PLUCK_SR=24000,pluckCache=new Map();
function pluckBuf(m){let b=pluckCache.get(m);if(b)return b;const f=mtof(m),N=Math.max(2,Math.round(PLUCK_SR/f)),len=Math.floor(PLUCK_SR*(m<50?2.2:1.6));
  b=ctx.createBuffer(1,len,PLUCK_SR);const d=b.getChannelData(0);let prev=0;
  for(let i=0;i<N;i++){const x=Math.random()*2-1;prev=prev*0.5+x*0.5;d[i]=prev;}
  const loss=m<50?0.998:0.9965;
  for(let i=N;i<len;i++)d[i]=loss*0.5*(d[i-N]+(i-N-1>=0?d[i-N-1]:0));
  let pk=0;for(let i=0;i<len;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;}const k=pk?0.8/pk:1,fade=Math.floor(PLUCK_SR*0.06);
  for(let i=0;i<len;i++)d[i]*=k*(i>len-fade?(len-i)/fade:1);
  b.__rate=f*(N+0.5)/PLUCK_SR;pluckCache.set(m,b);return b;}
function pluck(dest,m,t,vel,dur,pan,rv){t=Math.max(t,ctx.currentTime);const b=pluckBuf(m),s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=b.__rate;
  const end=t+Math.min(b.duration/b.__rate,dur||9);g.gain.setValueAtTime(vel,t);g.gain.setValueAtTime(vel,Math.max(t,end-0.12));g.gain.linearRampToValueAtTime(0,end);
  s.connect(g);let o=g;if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);o=p;}o.connect(dest);rev(o,rv==null?0.3:rv,dest);s.start(t);s.stop(end+0.02);}
function flute(dest,m,t,dur,vel){const f=mtof(m),o1=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();
  o1.type='sine';o2.type='triangle';o1.frequency.value=f;o2.frequency.value=f;const g2=ctx.createGain();g2.gain.value=0.22;
  const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*0.007,t+Math.min(0.5,dur*0.6));lfo.connect(lg);lg.connect(o1.frequency);lg.connect(o2.frequency);
  lp.type='lowpass';lp.frequency.value=Math.min(5000,f*4);o1.connect(g);o2.connect(g2);g2.connect(g);
  const at=Math.min(0.09,dur*0.3),end=t+dur;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+at);g.gain.setTargetAtTime(vel*0.78,t+at,0.25);
  g.gain.setValueAtTime(vel*0.78,Math.max(t+at,end-0.08));g.gain.linearRampToValueAtTime(0,end+0.12);
  // breath
  const n=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),ng=ctx.createGain();n.buffer=noiseBuf;n.loop=true;bp.type='bandpass';bp.frequency.value=f*2;bp.Q.value=1.2;
  ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(vel*0.18,t+0.03);ng.gain.setTargetAtTime(vel*0.04,t+0.05,0.08);ng.gain.setValueAtTime(vel*0.04,Math.max(t+0.06,end-0.05));ng.gain.linearRampToValueAtTime(0,end+0.1);
  n.connect(bp);bp.connect(ng);ng.connect(lp);g.connect(lp);lp.connect(dest);rev(lp,0.45,dest);
  for(const o of [o1,o2,lfo]){o.start(t);o.stop(end+0.2);}n.start(t,Math.random()*0.5);n.stop(end+0.2);}
function drone(dest,ms,t,dur,vel,bright){const lp=ctx.createBiquadFilter(),g=ctx.createGain();lp.type='lowpass';lp.frequency.value=bright||520;lp.Q.value=0.7;
  const fade=Math.min(2.5,dur*0.3);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+fade);g.gain.setValueAtTime(vel,t+dur-fade);g.gain.linearRampToValueAtTime(0,t+dur);
  lp.connect(g);g.connect(dest);rev(g,0.25,dest);
  for(const m of ms)for(const det of [-5,5]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=det;const og=ctx.createGain();og.gain.value=0.5/ms.length;o.connect(og);og.connect(lp);o.start(t);o.stop(t+dur+0.05);}}
function drum(dest,t,vel,kind){// 'frame' soft hand drum, 'taiko' big low drum, 'snare' high frame drum
  const lowF=kind==='taiko'?72:kind==='snare'?190:118,endF=kind==='taiko'?38:kind==='snare'?150:62,dec=kind==='taiko'?0.55:kind==='snare'?0.12:0.28;
  const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(lowF,t);o.frequency.exponentialRampToValueAtTime(endF,t+dec*0.7);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+0.004);g.gain.exponentialRampToValueAtTime(0.0008,t+dec);o.connect(g);g.connect(dest);rev(g,kind==='taiko'?0.3:0.15,dest);o.start(t);o.stop(t+dec+0.05);
  const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),ng=ctx.createGain();n.buffer=noiseBuf;f.type=kind==='snare'?'bandpass':'lowpass';f.frequency.value=kind==='taiko'?900:kind==='snare'?1800:1400;
  ng.gain.setValueAtTime(vel*(kind==='snare'?0.5:0.35),t);ng.gain.exponentialRampToValueAtTime(0.0008,t+(kind==='snare'?0.14:0.07));n.connect(f);f.connect(ng);ng.connect(dest);n.start(t,Math.random()*0.8);n.stop(t+0.2);}
function bell(dest,f,t,vel,len){len=len||3;const parts=[[1,1],[2.0,0.5],[2.76,0.35],[5.4,0.18],[8.93,0.08]];const out=ctx.createGain();out.gain.value=vel;out.connect(dest);rev(out,0.6,dest);
  for(const [r,a] of parts){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f*r;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+0.005);g.gain.exponentialRampToValueAtTime(0.0005,t+len/(r*0.6+0.4));o.connect(g);g.connect(out);o.start(t);o.stop(t+len+0.1);}}
function horn(dest,m,t,dur,vel){const f=mtof(m),lp=ctx.createBiquadFilter(),g=ctx.createGain();lp.type='lowpass';lp.Q.value=1.5;
  lp.frequency.setValueAtTime(300,t);lp.frequency.linearRampToValueAtTime(1500,t+0.18);lp.frequency.setTargetAtTime(900,t+0.2,0.4);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+0.14);g.gain.setValueAtTime(vel,Math.max(t+0.15,t+dur-0.25));g.gain.linearRampToValueAtTime(0,t+dur+0.2);
  for(const [type,det,lv] of [['sawtooth',0,0.6],['sawtooth',7,0.4],['square',-4,0.2]]){const o=ctx.createOscillator(),og=ctx.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;og.gain.value=lv;o.connect(og);og.connect(lp);o.start(t);o.stop(t+dur+0.3);}
  lp.connect(g);g.connect(dest);rev(g,0.5,dest);}
function noiseHit(dest,t,vel,type,freq,dec,q){const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=noiseBuf;f.type=type;f.frequency.value=freq;if(q)f.Q.value=q;
  g.gain.setValueAtTime(vel,t);g.gain.exponentialRampToValueAtTime(0.0008,t+dec);n.connect(f);f.connect(g);g.connect(dest);n.start(t,Math.random()*0.7);n.stop(t+dec+0.05);return f;}
function sweepTone(dest,type,f0,f1,t,dur,vel,f2){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);
  if(f2){o.frequency.exponentialRampToValueAtTime(f1,t+dur*0.4);o.frequency.exponentialRampToValueAtTime(f2,t+dur);}else o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+Math.min(0.03,dur*0.2));g.gain.exponentialRampToValueAtTime(0.0008,t+dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+0.05);return {o,g};}

// ---------------- music ----------------
// Peace: D dorian in a lilting 6/8 with lute, drone, soft hand drum and a flute that comes and goes.
// War: D harmonic minor in 4/4 with taiko drums, a driving low lute, horns and a heavier drone.
const CH={i:[50,53,57],VII:[48,52,55],IV:[55,59,62],v:[57,60,64],III:[53,57,60],VI:[46,50,53],iv:[55,58,62],V:[57,61,64],bVII:[48,52,55]};
const PEACE_PROG=[['i','VII','i','v'],['III','VII','IV','i'],['i','IV','i','VII'],['i','v','VII','i'],['III','IV','v','i']];
const WAR_PROG=[['i','VI','VII','i'],['i','iv','V','i'],['i','VI','iv','V'],['i','bVII','VI','V']];
const DOR=[50,52,53,55,57,59,60];
const PE=0.3,WB=0.6; // peace eighth note, war beat (seconds)
const M={mood:'peace',t:0,bar:0,phraseBar:0,prog:null,flute:false,drumOn:false,motif:null,rest:0,heat:0,timer:null,secMood:'peace'};
Z.music=M;
function scaleNear(sc,m,dir){const all=[];for(let o=-2;o<=3;o++)for(const s of sc)all.push(s+12*o);all.sort((a,b)=>a-b);let i=all.findIndex(x=>x>=m);if(i<0)i=all.length-1;
  if(dir>0)return all[Math.min(all.length-1,all[i]===m?i+1:i)];if(dir<0)return all[Math.max(0,i-1)];return all[i];}
function makeMotif(prog){// 4 bars of flute melody (6 eighths each) on chord tones with stepwise passing notes
  const out=[];let cur=74;for(let b=0;b<4;b++){const ch=CH[prog[b]];const tones=[];for(const n of ch)for(const o of [12,24])tones.push(n+o);
    const pat=[[3,3],[2,1,3],[3,2,1],[1,2,3],[6]][Math.floor(Math.random()*5)];let pos=0;const bar=[];
    for(let k=0;k<pat.length;k++){const strong=pos===0||pos===3;let m;
      if(strong){const c=tones.filter(x=>x>=67&&x<=81).sort((a,c2)=>Math.abs(a-cur)-Math.abs(c2-cur));m=c[Math.random()<0.7?0:1]||c[0]||cur;}
      else m=scaleNear(DOR,cur,Math.random()<0.5?1:-1);
      m=clampZ(m,67,81);bar.push([pos,pat[k],m]);cur=m;pos+=pat[k];}
    out.push(bar);}
  return out;}
function newPhrase(mood){M.secMood=mood;M.phraseBar=0;
  if(mood==='peace'){M.prog=PEACE_PROG[Math.floor(Math.random()*PEACE_PROG.length)];M.flute=Math.random()<0.6;M.drumOn=Math.random()<0.55;M.motif=M.flute?makeMotif(M.prog):null;}
  else{M.prog=WAR_PROG[Math.floor(Math.random()*WAR_PROG.length)];M.flute=false;M.drumOn=true;}}
function peaceBar(t){const dest=moodG.peace,pb=M.phraseBar,ch=CH[M.prog[pb%4]];
  if(pb%4===0)drone(dest,[38,45],t,PE*6*4+1.2,0.05,480);
  // lute arpeggio: root low, then up the chord and back
  const up=[ch[0]-12,ch[2]-12,ch[0],ch[1],ch[2],ch[1]];const lastBar=pb===7;
  for(let k=0;k<6;k++){if(lastBar&&k>=3){if(k===3)pluck(dest,ch[0],t+PE*3,0.42,4,-0.1);continue;}
    const sw=(k%2?0.012:0)+rnd0(-0.006,0.006);pluck(dest,up[k],t+k*PE+sw,(k===0?0.5:k===3?0.36:0.26)*rnd0(0.85,1.05),3,(k%3-1)*0.25);}
  if(Math.random()<0.18&&!lastBar)pluck(dest,scaleNear(DOR,ch[2]+12,1),t+PE*5.5,0.16,2,0.3);
  if(M.drumOn){drum(dest,t,0.22,'frame');drum(dest,t+PE*3,0.13,'frame');if(pb%2===1)drum(dest,t+PE*5,0.08,'frame');}
  if(M.flute&&M.motif){const bar=pb<4?M.motif[pb]:pb<7?M.motif[pb-4]:null;
    if(bar)for(const [pos,len,m] of bar){const mm=pb>=4&&pos===0&&Math.random()<0.3?scaleNear(DOR,m,1):m;flute(dest,mm,t+pos*PE,len*PE*0.95,0.11);}
    else if(lastBar)flute(dest,74,t,PE*5.5,0.1);}
  return PE*6;}
function warBar(t){const dest=moodG.war,pb=M.phraseBar,ch=CH[M.prog[pb%4]];
  if(pb%4===0)drone(dest,[38,45,50],t,WB*16+1,0.07,900);
  for(const [b,v] of [[0,0.55],[1.5,0.32],[2,0.45],[3,0.36]])drum(dest,t+b*WB,v,'taiko');
  if(pb%4===3){drum(dest,t+3.5*WB,0.3,'taiko');drum(dest,t+3.75*WB,0.34,'taiko');}
  drum(dest,t+WB,0.16,'snare');drum(dest,t+3*WB,0.18,'snare');
  for(let k=0;k<8;k++){const m=k%4===3?ch[2]-12:ch[0]-12;pluck(dest,m,t+k*WB/2,(k%2?0.2:0.34)*rnd0(0.9,1.05),WB*0.6,k%2?0.15:-0.15,0.15);}
  if(pb%2===0){horn(dest,ch[0],t,WB*3.6,0.09);if(Math.random()<0.6)horn(dest,ch[2],t+WB*0.02,WB*3.6,0.05);}
  if(pb===7)horn(dest,62,t+WB*2,WB*2,0.08);
  return WB*4;}
function musicMood(){// battle heat on screen plus wars of the player's house
  let s=M.heat;const H=houseT();if(H&&H.wars&&H.wars.size)s+=3;if(!started)s=0;
  if(M.mood==='peace'&&s>7)M.mood='war';else if(M.mood==='war'&&s<3)M.mood='peace';return M.mood;}
function setMoodGains(mood,t){for(const k in moodG)for(const n of [moodG[k],moodRev[k]]){if(!n)continue;const g=n.gain;g.cancelScheduledValues(t);g.setValueAtTime(k===mood?0.0001:1,t);g.linearRampToValueAtTime(k===mood?1:0,t+2.5);}}
function scheduleBar(t){const mood=musicMood();
  if(M.rest>0){M.rest--;return M.secMood==='war'?WB*4:PE*6;}
  if(!M.prog||M.phraseBar>=8||mood!==M.secMood){const changed=(!!M.prog&&mood!==M.secMood)||(!M.prog&&mood!=='peace');newPhrase(mood);if(changed)setMoodGains(mood,t);
    else if(mood==='peace'&&M.bar>0&&Math.random()<0.25){M.rest=Math.random()<0.5?1:2;M.rest--;return PE*6;}}
  const len=M.secMood==='war'?warBar(t):peaceBar(t);M.phraseBar++;M.bar++;return len;}
function pump(ahead){if(!ctx||!A.mOn||ctx.state==='closed')return;const now=ctx.currentTime;if(M.t<now)M.t=now+0.12;
  let guard=0;while(M.t<now+ahead&&guard++<64)M.t+=scheduleBar(M.t);}
Z._pump=pump;
function musicStep(){try{M.heat*=Math.pow(0.5,0.25/8);if(ctx&&ctx.state==='running'&&!document.hidden)pump(0.7);}catch(e){console.warn('[KB] music',e);}}
function startMusicTimer(){if(M.timer)return;M.timer=setInterval(musicStep,250);}

// ---------------- sound effects ----------------
function where(x,y){if(x==null||!started)return null;let sx,sy;try{[sx,sy]=toS(x,y);}catch(e){return null;}
  if(!(sx>=-60&&sy>=-60&&sx<=VW+60&&sy<=VH+60))return null;return {g:clampZ((zoom-1.5)/10,0.3,1),pan:clampZ((sx/Math.max(1,VW))*2-1,-1,1)*0.6};}
const lastAt={};const RATE={clash:70,thud:110,death:250,birth:450,knock:180,built:600,tool:200,fanfare:2500,warhorn:4000,battle:6000,draft:6000,notice:1500,bell:2500,treefall:300,tree:200,boom:250,animal:1500,ambient:1000,cricket:1000,peace:2000,alliance:2000,decision:150,pause:200,resume:200,power:150,plant:150,weather:300};
Z.sfxCount=0;
function sfx(kind,x,y,vol){if(!A.sOn||!ctx||ctx.state!=='running')return false;const now=performance.now(),key=kind.split('-')[0];
  if(now-(lastAt[key]||0)<(RATE[key]||120))return false;
  let g=vol==null?1:vol,pan=0;if(x!=null){const w=where(x,y);if(!w)return false;g*=w.g;pan=w.pan;}
  lastAt[key]=now;Z.sfxCount++;
  const t=ctx.currentTime+0.01;let dest=sfxBus;
  if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(sfxBus);dest=p;}
  const out=ctx.createGain();out.gain.value=g;out.connect(dest);revTo.set(out,sfxRev);
  try{playKind(kind,out,t);}catch(e){}
  return true;}
Z.sfx=sfx;Z._playKind=(kind,dest,t)=>playKind(kind,dest,t);
const BOOST={weather:4,'animal-horse':2.5,'ambient-bird':2,cricket:3,plant:2,power:1.6,'animal-wolf':1.5,'animal-deer':1.5,'animal-boar':1.5};
function playKind(kind,d0,t){let d=d0;if(BOOST[kind]){d=ctx.createGain();d.gain.value=BOOST[kind];d.connect(d0);if(revTo.has(d0))revTo.set(d,revTo.get(d0));}switch(kind){
  case 'clash':{const b=rnd0(1900,2600);for(const [r,v,l] of [[1,0.16,0.18],[1.47,0.1,0.12],[2.21,0.07,0.09]])sweepTone(d,'sine',b*r,b*r*0.985,t,l,v);noiseHit(d,t,0.18,'highpass',3500,0.05);break;}
  case 'thud':{sweepTone(d,'sine',140,70,t,0.12,0.25);noiseHit(d,t,0.14,'lowpass',900,0.08);break;}
  case 'death':{sweepTone(d,'sine',95,48,t,0.35,0.22);noiseHit(d,t+0.02,0.08,'lowpass',500,0.2);break;}
  case 'bell':{bell(d,196,t,0.22,4.5);bell(d,196,t+2.2,0.16,4);break;}
  case 'birth':{bell(d,1318.5,t,0.06,1.2);bell(d,1760,t+0.12,0.05,1.4);break;}
  case 'knock':{const f=rnd0(380,470);sweepTone(d,'sine',f,f*0.8,t,0.07,0.22);noiseHit(d,t,0.12,'bandpass',1300,0.035,2);break;}
  case 'built':{pluck(d,67,t,0.3,2,0,0.3);pluck(d,74,t+0.14,0.32,2.5,0,0.3);sweepTone(d,'sine',420,330,t,0.07,0.2);break;}
  case 'fanfare':{[62,66,69,74].forEach((m,i)=>horn(d,m,t+i*0.16,i===3?1.1:0.22,0.11));drum(d,t,0.35,'taiko');drum(d,t+0.48,0.3,'taiko');break;}
  case 'warhorn':{horn(d,45,t,1.0,0.16);horn(d,50,t+0.9,1.5,0.17);drum(d,t+0.9,0.5,'taiko');drum(d,t+1.5,0.42,'taiko');drum(d,t+1.9,0.46,'taiko');break;}
  case 'battle':{drum(d,t,0.5,'taiko');drum(d,t+0.32,0.38,'taiko');drum(d,t+0.64,0.5,'taiko');horn(d,57,t+0.2,0.8,0.07);break;}
  case 'draft':{for(let i=0;i<9;i++)drum(d,t+i*0.09,0.08+i*0.025,'snare');drum(d,t+0.85,0.4,'taiko');break;}
  case 'notice':{bell(d,880,t,0.07,1.5);bell(d,1318.5,t+0.1,0.05,1.5);break;}
  case 'peace':{pluck(d,69,t,0.3,2);pluck(d,74,t+0.18,0.3,2);pluck(d,78,t+0.36,0.32,3);break;}
  case 'alliance':{pluck(d,62,t,0.3,2);pluck(d,69,t+0.15,0.3,2);pluck(d,74,t+0.3,0.3,2);pluck(d,78,t+0.45,0.32,3);break;}
  case 'decision':{pluck(d,69,t,0.28,1.5,0,0.2);pluck(d,74,t+0.09,0.26,1.8,0,0.2);break;}
  case 'pause':{pluck(d,57,t,0.22,1.2,0,0.15);break;}
  case 'resume':{pluck(d,62,t,0.2,1.2,0,0.15);pluck(d,69,t+0.07,0.2,1.4,0,0.15);break;}
  case 'power':{sweepTone(d,'sine',620,990,t,0.22,0.09);sweepTone(d,'triangle',930,1480,t+0.04,0.22,0.05);break;}
  case 'plant':{noiseHit(d,t,0.1,'bandpass',2600,0.18,1.5);bell(d,1568,t+0.03,0.035,0.8);break;}
  case 'tree':{sweepTone(d,'sine',260,190,t,0.09,0.3);noiseHit(d,t,0.16,'bandpass',900,0.06,2);break;}
  case 'treefall':{const f=noiseHit(d,t,0.14,'bandpass',500,0.55,3);f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(200,t+0.5);
    sweepTone(d,'sine',90,40,t+0.45,0.4,0.35);noiseHit(d,t+0.45,0.2,'lowpass',600,0.3);break;}
  case 'boom':{sweepTone(d,'sine',70,28,t,0.9,0.6);noiseHit(d,t,0.55,'lowpass',700,0.9);break;}
  case 'weather':{const f=noiseHit(d,t,0.12,'bandpass',300,0.9,0.8);f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(1400,t+0.8);break;}
  case 'animal-wolf':{const {o}=sweepTone(d,'sine',380,610,t,1.8,0.09,470);const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.5;lg.gain.value=9;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+1.9);break;}
  case 'animal-horse':{const {o}=sweepTone(d,'sawtooth',950,520,t,0.8,0.035);const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=17;lg.gain.value=60;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+0.85);break;}
  case 'animal-deer':{sweepTone(d,'sine',900,650,t,0.22,0.07);sweepTone(d,'sine',880,640,t+0.32,0.2,0.05);break;}
  case 'animal-boar':{const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;lp.connect(d);sweepTone(lp,'sawtooth',120,95,t,0.32,0.07);break;}
  case 'animal-dragon':{const f=noiseHit(d,t,0.35,'lowpass',1400,1.6,1);f.frequency.setValueAtTime(1600,t);f.frequency.exponentialRampToValueAtTime(260,t+1.5);sweepTone(d,'sawtooth',78,46,t,1.5,0.08);break;}
  case 'ambient-bird':{for(let i=0;i<3;i++){const b=rnd0(2600,3400);sweepTone(d,'sine',b,b*1.3,t+i*0.13,0.07,0.035);}break;}
  case 'cricket':{for(let i=0;i<2;i++){const t0=t+i*0.45,o=ctx.createOscillator(),g=ctx.createGain(),am=ctx.createOscillator(),ag=ctx.createGain();o.frequency.value=4300;am.frequency.value=32;ag.gain.value=0.008;
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(0.012,t0+0.03);g.gain.linearRampToValueAtTime(0,t0+0.3);am.connect(ag);ag.connect(g.gain);o.connect(g);g.connect(d);o.start(t0);o.stop(t0+0.32);am.start(t0);am.stop(t0+0.32);}break;}
  default:break;}}

// switch off the older pass S/T audio so only this engine plays
const S=window.kbSound;
if(S){try{if(S.enabled)S.setEnabled(false);}catch(e){}
  S.play=function(kind){if(typeof kind==='string'&&/^(animal-|ambient-bird)/.test(kind))ambientCall(kind);};
  try{Object.defineProperty(S,'enabled',{configurable:true,get(){return A.sOn;}});}catch(e){}
  S.setEnabled=v=>{A.sOn=!!v;saveA();busLevels();syncBtn();};S.toggle=()=>S.setEnabled(!A.sOn);}
function ambientCall(kind){if(!started||zoom<3)return;if(kind==='animal-bird')kind='ambient-bird';
  sfx(kind,camX+VW/zoom*rnd0(0.2,0.8),camY+VH/zoom*rnd0(0.2,0.8),0.7);}
// birds by day, crickets by night, only when looking closely at a calm world
setInterval(()=>{try{if(!started||!A.sOn||speedIdx===0||zoom<5||Math.random()<0.5||M.mood==='war')return;const night=dayLight()<0.35;
  sfx(night?'cricket':'ambient-bird',camX+VW/zoom*0.5,camY+VH/zoom*0.5,night?0.8:0.5);}catch(e){}},7000);

// ---------------- game hooks ----------------
{const old=attack;attack=function(a,b,dmg){const before=b&&b.hp,r=old.apply(this,arguments);
  try{if(b&&Number.isFinite(before)&&b.hp<before){const human=(a&&a.kind==='human')||b.kind==='human';
      if(a&&a.tribe&&b.tribe&&a.tribe!==b.tribe)M.heat+=where(b.x,b.y)?1:0.05;
      if(A.sOn&&ctx)sfx(human&&a&&a.kind!=='dragon'?'clash':'thud',b.x,b.y,human?0.8:0.6);}}catch(e){}return r;};}
{const old=kill;kill=function(e,cause){const wasDead=!e||e.dead,T=e&&e.tribe,wasChief=!!(T&&T.chief===e),H=houseT();const r=old.apply(this,arguments);
  try{if(!wasDead&&e.dead&&e.kind==='human'&&A.sOn&&ctx){
      if(wasChief&&(T===H||where(e.x,e.y)))sfx('bell');else sfx('death',e.x,e.y,0.7);}}catch(er){}return r;};}
{const old=deliver;deliver=function(m,T){const n0=ents.length,r=old.apply(this,arguments);
  try{if(ents.length>n0&&A.sOn&&ctx){const H=houseT();if(!sfx('birth',m.x,m.y,0.8)&&T&&T===H)sfx('birth',null,null,0.35);}}catch(e){}return r;};}
{const old=beginReign;beginReign=function(T,p){const prev=T&&T.chief,r=old.apply(this,arguments);
  try{if(r!==false&&T&&p&&T.chief===p&&prev!==p&&A.sOn&&ctx){const H=houseT();if(T===H)sfx('fanfare');else if(where(p.x,p.y))sfx('fanfare',p.x,p.y,0.5);}}catch(e){}return r;};}
{const old=addFx;addFx=function(p){const r=old.apply(this,arguments);
  try{if(p&&A.sOn&&ctx){if(p.type==='treefall')sfx('treefall',p.x,p.y,0.7);
      else if(p.type==='meteor'||p.type==='nuke'){if(!sfx('boom',p.x,p.y))sfx('boom',null,null,0.35);}
      else if(p.type==='boom'||p.type==='rocket')sfx('boom',p.x,p.y,0.7);}}catch(e){}return r;};}
function toolHook(old){return function(x,y,first){const r=old.apply(this,arguments);
  try{const now=performance.now();if(started&&tool!=='inspect'&&A.sOn&&ctx&&(first||now-(lastAt.tool||0)>380)&&now-(lastAt.tool||0)>RATE.tool){let k=null;
      try{k=window.kbGameSfx&&window.kbGameSfx.tool(tool,x,y);}catch(e){}
      if(k==='impact')k='boom';else if(k==='animal-bird')k='ambient-bird';if(!k)k='power';
      lastAt.tool=now;lastAt[k.split('-')[0]]=0;sfx(k,null,null,k==='boom'?0.6:0.8);}}catch(e){}return r;};}
useTool=toolHook(useTool);if(typeof useTool2==='function')useTool2=toolHook(useTool2);
document.addEventListener('click',ev=>{try{if(ev.target.closest&&ev.target.closest('#dyCard [data-opt]')){unlock();sfx('decision');}}catch(e){}},true);
// building work and finished buildings on screen
const seenDone=new WeakSet();let bPoll=0;
function buildSounds(){if(!started||!A.sOn||!ctx||speedIdx===0)return;bPoll++;let knocked=false;
  for(const b of buildings){if(b.dead)continue;
    if(b.done){if(!seenDone.has(b)){seenDone.add(b);if(bPoll>2&&b.__zp!=null)sfx('built',b.x+.5,b.y+.5,0.8);}continue;}
    if(b.progress>0&&b.__zp!==b.progress){const was=b.__zp;b.__zp=b.progress;if(!knocked&&was!=null&&Math.random()<0.6&&sfx('knock',b.x+.5,b.y+.5,0.6))knocked=true;}}}
setInterval(()=>{try{buildSounds();}catch(e){}},450);
// ---------------- stacked notices on the right (grand-strategy style) ----------------
// Throne Mode notices no longer vanish after a few seconds: they stack in a column on the right.
// Same kind of news is grouped into one card with a count, the column shows at most 6 cards
// (+N more opens the rest), war notices stay until dismissed, others fade after a while of play.
const NS={g:[],open:false,compact:false,el:null,hookTries:0};
const NS_MAX=6,LIFE={war:0,battle:90,draft:75,ruler:150},KICO={war:'flag',battle:'swords',draft:'banner',ruler:'crown'},KSND={war:'warhorn',battle:'battle',draft:'draft',ruler:'fanfare'};
const zesc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function nkey(n){const k=n.kind||'note';try{if(k==='war'&&n.war)return 'war:'+(n.war.a&&n.war.a.name)+'>'+(n.war.b&&n.war.b.name);
  if(k==='battle')return 'battle';if((k==='draft'||k==='ruler')&&n.T)return k+':'+n.T.name;}catch(e){}return k+':'+n.t;}
function addNote(n){if(!n||typeof n!=='object')return;const key=nkey(n);let g=NS.g.find(o=>o.key===key);
  const dup=g&&g.list[0]&&g.list[0].t===n.t&&g.list[0].txt===n.txt&&Date.now()-g.list[0].__zt<3000;n.__zt=Date.now();
  if(g){if(!dup)g.list.unshift(n);else g.list[0]=n;if(g.list.length>30)g.list.length=30;g.age=0;NS.g.splice(NS.g.indexOf(g),1);NS.g.unshift(g);}
  else{g={key,kind:n.kind||'note',list:[n],age:0,life:LIFE[n.kind]!=null?LIFE[n.kind]:90,fresh:1};NS.g.unshift(g);}
  g.fresh=1;if(NS.g.length>40)NS.g.length=40;if(!dup)sfx(KSND[n.kind]||'notice');drawStack();}
function clearStack(){NS.g=[];NS.open=false;drawStack();}
function openOne(n){const TH=window.kbThrone;if(!TH)return;try{
  if(n.kind==='war'&&n.war)return TH.openWar(n.war);if(n.kind==='battle'&&n.battle)return TH.openBattle(n.battle);
  if(n.kind==='draft'&&n.T)return TH.openCourt(n.T,n);if(n.kind==='ruler'&&n.T)return TH.openCourt(n.T);if(n.who)TH.openPerson(n.who);}catch(e){console.warn('[KB] notice',e);}}
function gTitle(g){const n=g.list[0],c=g.list.length;if(c<2)return n.t;
  if(g.kind==='battle')return c+' battles';if(g.kind==='draft')return n.t;if(g.kind==='ruler')return n.t;return n.t;}
function gIcon(g){const TH=window.kbThrone||{},n=g.list[0];
  if(n.who&&TH.portraitURL){try{return `<img src="${TH.portraitURL(n.who)}" alt="">`;}catch(e){}}
  if(TH.icon&&KICO[g.kind]){try{const h=TH.icon(KICO[g.kind]);if(h)return h;}catch(e){}}return `<span class="ze">${zesc(n.ic||'📜')}</span>`;}
function drawStack(){if(!NS.el){NS.el=document.createElement('div');NS.el.id='zNotes';NS.el.setAttribute('aria-label','Notices');document.body.appendChild(NS.el);
    NS.el.addEventListener('click',onStackClick);NS.el.addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.classList&&ev.target.classList.contains('zn')){ev.preventDefault();ev.target.click();}});
    NS.el.addEventListener('mouseenter',()=>{NS.hover=1;});NS.el.addEventListener('mouseleave',()=>{NS.hover=0;});}
  const G=NS.g;NS.el.style.display=G.length?'':'none';NS.el.classList.toggle('compact',NS.compact);if(!G.length){NS.el.innerHTML='';return;}
  const total=G.reduce((a,g)=>a+g.list.length,0),show=NS.open?G:G.slice(0,NS_MAX),more=G.length-show.length;
  NS.el.innerHTML=`<div class="zh"><button class="zt" data-za="fold" aria-expanded="${!NS.compact}" title="${NS.compact?'Show notice text':'Show icons only'}">📜 <span>${total}</span></button>${G.length>1?'<button class="zc" data-za="clear">Clear all</button>':''}</div>`+
    `<div class="zl" aria-live="polite">${show.map(g=>{const n=g.list[0],c=g.list.length,fade=g.life&&g.age>g.life-10?' fading':'';
      return `<div class="zn k-${zesc(g.kind)}${g.fresh?' fresh':''}${fade}" role="button" tabindex="0" data-zk="${zesc(g.key)}" title="${zesc(gTitle(g))}" aria-label="${zesc(gTitle(g))}${c>1?', '+c+' notices':''}. Open">`+
        `<span class="zi">${gIcon(g)}${c>1?`<em>${c>99?'99+':c}</em>`:''}</span><span class="zx"><b>${zesc(gTitle(g))}</b><small>${zesc(n.txt||'')}</small></span>`+
        `<button class="x" data-za="x" aria-label="Dismiss">×</button></div>`;}).join('')}`+
    `${more>0?`<button class="zmore" data-za="more">+${more} more</button>`:NS.open&&G.length>NS_MAX?'<button class="zmore" data-za="more">Show fewer</button>':''}</div>`;
  for(const g of G)g.fresh=0;}
function onStackClick(ev){const a=ev.target.closest('[data-za]'),card=ev.target.closest('[data-zk]');
  if(a&&a.dataset.za==='fold'){NS.compact=!NS.compact;drawStack();return;}
  if(a&&a.dataset.za==='clear'){clearStack();sfx('decision');return;}
  if(a&&a.dataset.za==='more'){NS.open=!NS.open;drawStack();return;}
  if(!card)return;const g=NS.g.find(o=>o.key===card.dataset.zk);if(!g)return;
  if(a&&a.dataset.za==='x'){NS.g.splice(NS.g.indexOf(g),1);drawStack();return;}
  const n=g.list.shift();if(!g.list.length)NS.g.splice(NS.g.indexOf(g),1);drawStack();openOne(n);}
// take over Throne Mode's own notice list, so every notice lands in the stack the moment it is made
function hookNotes(){const TH=window.kbThrone;if(!TH||!TH.TM)return false;const TM=TH.TM;
  const d=Object.getOwnPropertyDescriptor(TM,'notes');if(d&&d.get&&d.get.__z)return true;if(d&&d.configurable===false)return false;
  const inbox=[];inbox.unshift=function(){for(const n of arguments)try{addNote(n);}catch(e){}return 0;};inbox.push=inbox.unshift;
  const pend=Array.isArray(TM.notes)?TM.notes.slice().reverse():[];const get=()=>inbox;get.__z=1;
  Object.defineProperty(TM,'notes',{configurable:true,enumerable:true,get,set(v){inbox.length=0;if(!TM.on)clearStack();}});
  pend.forEach(addNote);return true;}
if(!hookNotes()){const iv=setInterval(()=>{if(hookNotes()||++NS.hookTries>40)clearInterval(iv);},500);}
// cards age only while the game runs; war cards stay until dismissed
setInterval(()=>{try{if(!NS.g.length||!started||speedIdx===0||NS.hover||document.hidden)return;let ch=false;
  for(let i=NS.g.length-1;i>=0;i--){const g=NS.g[i];if(!g.life)continue;g.age++;if(g.age>g.life){NS.g.splice(i,1);ch=true;}else if(g.age>g.life-10)ch=true;}
  const TM=window.kbThrone&&window.kbThrone.TM;if(TM&&!TM.on&&NS.g.length){NS.g=[];ch=true;}if(ch)drawStack();}catch(e){}},1000);
{const css=document.createElement('style');css.id='kbz-notes';css.textContent=`#tmNotes{display:none!important}
#zNotes{position:fixed;right:10px;top:64px;z-index:60;width:min(250px,62vw);max-height:calc(100vh - 190px);display:flex;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none;font:12.5px/1.25 system-ui,sans-serif;color:#f3e6c4}
#zNotes button{font:inherit;color:inherit;cursor:pointer}
#zNotes .zh{display:flex;gap:4px;pointer-events:auto}
#zNotes .zh button{background:rgba(36,29,20,.95);border:2px solid #6a5426;border-radius:3px;padding:2px 8px;box-shadow:2px 2px 0 rgba(0,0,0,.55)}
#zNotes .zh button:hover,#zNotes .zh button:focus-visible{border-color:#ffd166;outline:none}
#zNotes .zl{display:flex;flex-direction:column;gap:4px;width:100%;overflow-y:auto;overflow-x:hidden;padding:0 4px 4px 0;align-items:flex-end;scrollbar-width:thin}
#zNotes .zn{pointer-events:auto;position:relative;display:flex;gap:7px;align-items:center;width:100%;box-sizing:border-box;padding:4px 6px 4px 4px;border:2px solid #6a5426;border-left-width:5px;border-radius:3px;background:rgba(36,29,20,.95);box-shadow:3px 3px 0 rgba(0,0,0,.55);cursor:pointer;text-align:left;transition:opacity .6s}
#zNotes .zn:hover,#zNotes .zn:focus-visible{border-color:#ffd166;outline:none}
#zNotes .zn.k-war{border-left-color:#c0392b}#zNotes .zn.k-battle{border-left-color:#e67e22}#zNotes .zn.k-draft{border-left-color:#8fa3b8}#zNotes .zn.k-ruler{border-left-color:#ffd166}
#zNotes .zn.fresh{animation:zIn .35s steps(4)}#zNotes .zn.fading{opacity:.55}
@keyframes zIn{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
#zNotes .zi{position:relative;flex:none;width:32px;height:32px;display:grid;place-items:center;background:#1b1610;border:1px solid #4a3b1c;border-radius:2px}
#zNotes .zi img{width:30px;height:30px;object-fit:contain;image-rendering:pixelated;image-rendering:crisp-edges}
#zNotes .zi i.kbic{width:24px;height:24px;margin:0}#zNotes .zi .ze{font-size:18px}
#zNotes .zi em{position:absolute;right:-7px;bottom:-6px;min-width:15px;padding:0 3px;box-sizing:border-box;font:bold 10px/14px system-ui,sans-serif;font-style:normal;text-align:center;background:#8b1e1e;color:#fff;border:1px solid #ffd166;border-radius:2px}
#zNotes .zx{min-width:0;flex:1}#zNotes .zx b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12.5px}
#zNotes .zx small{display:block;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}
#zNotes .x{align-self:flex-start;background:none;border:0;padding:0 3px;font-size:15px;opacity:.7}#zNotes .x:hover{opacity:1;color:#ffd166}
#zNotes .zmore{pointer-events:auto;background:rgba(36,29,20,.95);border:2px solid #6a5426;border-radius:3px;padding:2px 8px;box-shadow:2px 2px 0 rgba(0,0,0,.55)}
#zNotes.compact{width:auto}#zNotes.compact .zn{width:auto;padding:3px}#zNotes.compact .zx,#zNotes.compact .x{display:none}
@media (max-width:520px){#zNotes{top:58px;width:min(220px,60vw)}#zNotes .zx small{display:none}}`;document.head.appendChild(css);}
Z.notes=NS;Z._addNote=addNote;Z._drawStack=drawStack;

// ---------------- one button and one settings panel ----------------
function syncBtn(){const b=document.getElementById('kbAudioBtn');if(!b)return;b.textContent=A.mOn||A.sOn?'🎵':'🔇';b.classList.toggle('on',A.mOn||A.sOn);}
function audioPanel(){unlock();const mv=Math.round(A.mVol*100),sv=Math.round(A.sVol*100);
  openModal(`<section class="kbAudio"><h2>🎵 Sound &amp; Time</h2>
  <div class="kbAudioRow"><span>Background music <small class="note" id="kbzNow">${!A.mOn?'Off':M.mood==='war'?'War drums':'Peaceful lute'}</small></span><button id="kbzMusic" class="${A.mOn?'on':''}" aria-pressed="${A.mOn}">${A.mOn?'On':'Off'}</button></div>
  <label class="kbAudioSlider">Music volume <input id="kbzMusicVol" type="range" min="0" max="100" value="${mv}"><output>${mv}%</output></label>
  <div class="kbAudioRow"><span>Sound effects</span><button id="kbzSfx" class="${A.sOn?'on':''}" aria-pressed="${A.sOn}">${A.sOn?'On':'Off'}</button></div>
  <label class="kbAudioSlider">Effects volume <input id="kbzSfxVol" type="range" min="0" max="100" value="${sv}"><output>${sv}%</output></label>
  <h3>⏳ Time</h3>
  <p class="note">1× is calm: a year of life takes about 13 seconds and the calendar moves about a month a second. 2× is the old 1×. Speeds: 1× · 2× · 3× · 5× · 10× (keys 1–5, 0 or Space pauses). A day and night lasts 5 minutes at 1×.</p>
  <div class="kbAudioRow"><span>Pause when my house goes to war</span><button id="kbzWarPause" class="${A.warPause?'on':''}" aria-pressed="${A.warPause}">${A.warPause?'On':'Off'}</button></div>
  <p class="note">All music and sounds are made by the game itself, so they work offline.</p></section>`);
  const q=id=>document.getElementById(id);
  const tog=(id,key,after)=>{const b=q(id);if(!b)return;b.onclick=()=>{A[key]=!A[key];saveA();b.textContent=A[key]?'On':'Off';b.classList.toggle('on',A[key]);b.setAttribute('aria-pressed',String(A[key]));busLevels();syncBtn();if(after)after();};};
  tog('kbzMusic','mOn',()=>{if(A.mOn){unlock();M.t=0;}});tog('kbzSfx','sOn',()=>{if(A.sOn){unlock();sfx('decision');}});tog('kbzWarPause','warPause');
  const sl=(id,key)=>{const r=q(id);if(!r)return;r.oninput=()=>{A[key]=Number(r.value)/100;r.nextElementSibling.value=r.value+'%';busLevels();};r.onchange=()=>{saveA();if(key==='sVol')sfx('decision');};};
  sl('kbzMusicVol','mVol');sl('kbzSfxVol','sVol');}
Z.panel=audioPanel;
function placeButton(){const qb=document.getElementById('quickbar');if(!qb)return;
  for(const id of ['kbSoundBtn','kbAudioSettingsBtn']){const o=document.getElementById(id);if(o)o.remove();}
  if(document.getElementById('kbAudioBtn'))return;const b=document.createElement('button');b.id='kbAudioBtn';b.type='button';b.className='sq';b.dataset.tip='Sound & time';
  b.dataset.desc='Music, sound effects and time speed settings';b.setAttribute('aria-label','Sound and time settings');b.onclick=audioPanel;qb.appendChild(b);syncBtn();}
placeButton();
const st=document.createElement('style');st.textContent='#kbAudioBtn.on{border-color:#c4a35a!important}.kbAudio h3{margin:18px 0 4px}.kbAudioRow small.note{display:block;margin:2px 0 0;opacity:.75}';document.head.appendChild(st);
setInterval(()=>{try{const n=document.getElementById('kbzNow');if(n)n.textContent=!A.mOn?'Off':M.mood==='war'?'War drums':'Peaceful lute';}catch(e){}},1000);
}catch(e){console.warn('[KB] pass Z',e);}})();

// ================= TRAINING CAMPS: Military Training Camp & ODM Training Camp =================
(function(){try{
const DAY=YEAR/365,MIL_T=Math.round(60*DAY),ODM_T=Math.round(75*DAY);
const eldT=T=>T&&T.members&&T.members.some(m=>!m.dead&&typeof isEldian==='function'&&isEldian(m));
// applyTraits keeps the trained bonuses whenever stats are recalculated
{const _ap=applyTraits;applyTraits=function(e){_ap(e);try{if(e.milCert){e.maxhp*=1.10;e.spdMul=(e.spdMul||1)*1.05;}if(e.odmCert){e.spdMul=(e.spdMul||1)*1.15;}e.hp=Math.min(e.hp,e.maxhp);}catch(er){}};}
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);try{if(tickN%5===0)for(const e of ents){const t=e.task;if(e.dead||!t||t.type!=='train'||!t.b||t.b.type!=='camp'||t.ph!==1)continue;
   const odm=typeof isEldian==='function'&&isEldian(e)&&eldT(e.tribe);
   if(odm&&!e.odmCert){e.odmT=(e.odmT||0)+5;if(e.odmT>=ODM_T){e.odmCert=1;e.odmSkill=Math.min(100,(e.odmSkill||0)+25);e.odmGear=1;applyTraits(e);onLog(`🪢 ${e.name} graduated from the ODM Training Camp of ${e.tribe.name}.`,e.x,e.y,false);think(e,'I can fly between the trees now!');e.task=null;}}
   else if(!e.milCert){e.milT=(e.milT||0)+5;if(e.milT>=MIL_T){e.milCert=1;applyTraits(e);onLog(`⚔️ ${e.name} completed training at the Military Training Camp of ${e.tribe.name}.`,e.x,e.y,false);think(e,'Training is over. I am ready to fight.');e.task=null;}}}}catch(er){}return r;};}
// combat: attack, defence, ODM combat and aerial evasion
{const _at=attack;attack=function(a,b,dmg){try{if(a&&!a.fake){if(a.milCert)dmg*=1.15;if(a.odmCert)dmg*=1.15;}
   if(b){if(b.milCert)dmg*=0.9;if(b.odmCert&&a&&(TTK.has(a.kind)||a.tf)&&chance(0.4)){if(fx.length<300)addFx({type:'dmg',x:b.x,y:b.y-0.8,v:'evade',life:30});return;}}}catch(er){}return _at(a,b,dmg);};}
// camp art: red-roofed barracks yard, or a blue-roofed tower with training cables for Eldian realms
function milArt(hue){const fl=hslHex(hue,62,46);return paint(30,22,P=>{
  P.r(0,18,30,4,'#6a5236');P.r(1,17,28,2,'#a08460');
  for(let x=0;x<30;x+=2){P.r(x,12,1,7,'#7a5028');P.p(x,11,'#a87a44');}
  P.r(3,7,14,9,'#8a5a32');P.r(3,7,14,1,'#a87444');for(let x=5;x<17;x+=3)P.r(x,10,2,3,'#3a2414');P.r(9,12,3,4,'#2a1a0e');
  P.ln(1,8,10,1,'#b8302a',2);P.ln(10,1,19,8,'#8a1e1a',2);P.r(3,6,14,2,'#c8402e');P.r(9,0,2,2,'#e05a3a');P.p(10,3,'#f0e0c0');P.p(8,4,'#f0e0c0');P.p(12,4,'#f0e0c0');
  P.r(20,10,7,6,'#c8402e');P.r(20,10,7,1,'#f0e0d0');P.r(21,11,1,5,'#f0e0d0');P.r(24,11,1,5,'#f0e0d0');P.ln(19,10,23,6,'#e05a3a');P.ln(23,6,28,10,'#a8302a');
  P.r(22,17,1,3,'#5a3a1e');P.el(22.5,15.5,1.5,1.5,'#c8a070');
  P.el(5,16,1.6,1.6,'#f0e0c0');P.el(5,16,0.8,0.8,'#d8342a');P.r(5,17,1,2,'#5a3a1e');
  P.r(27,0,1,12,'#4a3018');P.r(28,0,2,4,fl);P.r(28,0,2,1,'#fff');
  P.r(1,13,2,5,'#a8302a');P.p(1,15,'#f0e0c0');P.r(17,13,2,5,'#a8302a');P.p(17,15,'#f0e0c0');
  P.p(4,17,'#c8c8d0');P.p(6,17,'#c8c8d0');P.ln(14,16,14,13,'#c8c8d0');P.ln(15,16,15,13,'#c8c8d0');});}
function odmArt(hue){const fl=hslHex(hue,62,46);return paint(32,26,P=>{
  P.r(0,22,32,4,'#6a5a46');P.r(1,21,30,2,'#a89878');
  for(let x=0;x<32;x+=3)P.r(x,17,1,5,'#7a5a3a');P.r(0,18,32,1,'#9a7a54');
  for(const x of [2,7]){P.r(x,3,1,19,'#6a4a2a');}P.r(2,3,6,1,'#6a4a2a');P.r(2,9,6,1,'#6a4a2a');P.r(2,15,6,1,'#6a4a2a');P.ln(2,4,7,9,'#5a3a1e');P.ln(7,10,2,15,'#5a3a1e');
  P.ln(1,3,4.5,0,'#3a5a9a',2);P.ln(4.5,0,8,3,'#2a4a7a',2);
  for(const x of [26,30]){P.r(x,6,1,16,'#6a4a2a');}P.r(26,6,5,1,'#6a4a2a');P.r(26,12,5,1,'#6a4a2a');P.ln(26,7,30,12,'#5a3a1e');
  P.r(11,11,12,9,'#8a6a46');P.r(11,11,12,1,'#a88a60');P.r(13,14,2,3,'#2a2a3a');P.r(19,14,2,3,'#2a2a3a');P.r(16,16,2,4,'#2a1a0e');
  P.ln(10,12,17,6,'#3a5a9a',2);P.ln(17,6,24,12,'#2a4a7a',2);P.r(11,10,13,2,'#4a6aaa');
  P.ln(5,4,28,7,'#dfe6ee',1);P.ln(5,9,28,13,'#bfc8d2',1);
  P.r(9,18,2,3,'#8a9aa8');P.p(9,18,'#dfe6ee');P.r(23,18,2,3,'#8a9aa8');P.p(23,18,'#dfe6ee');
  P.r(14,4,1,3,'#3a3a3a');P.r(13,6,3,3,'#5a4a3a');P.p(14,7,'#e8c098');
  P.r(30,0,1,6,'#4a3018');P.r(31,0,1,3,fl);});}
{const _bb=bBaseSprite;bBaseSprite=function(b){if(b&&b.type==='camp'){const odm=eldT(b.tribe),hue=bHue(b)|0;return cached(`kbcamp2|${odm?'o':'m'}|${hue}`,()=>odm?odmArt(hue):milArt(hue));}return _bb(b);};}
// building panel: the facts from the design sheet
{const _bh=buildingHTML;buildingHTML=function(b){let h=_bh(b);if(!b||b.type!=='camp')return h;const odm=eldT(b.tribe);
  const tr=ents.filter(e=>!e.dead&&e.task&&e.task.type==='train'&&e.task.b===b).length,grads=(b.tribe&&b.tribe.members||[]).filter(m=>!m.dead&&(odm?m.odmCert:m.milCert)).length;
  h+=odm?`<div class="kbcamp"><h4>🪢 ODM Training Camp <small>(Eldians only)</small></h4><p>Trains Eldian soldiers in omni-directional mobility gear, for fast movement and fighting titans from the air.</p>
     <div class="row"><span>👥 Training capacity</span><span>${tr}/3 Eldians</span></div><div class="row"><span>⏱️ Training time</span><span>~75 days</span></div><div class="row"><span>🎓 Graduates</span><span>${grads}</span></div>
     <div class="row"><span>ODM proficiency</span><b class="up">+25%</b></div><div class="row"><span>Mobility (ground)</span><b class="up">+15%</b></div><div class="row"><span>Aerial evasion vs titans</span><b class="up">+40%</b></div><div class="row"><span>Combat effectiveness</span><b class="up">+15%</b></div></div>`
   :`<div class="kbcamp"><h4>⚔️ Military Training Camp <small>(general troops)</small></h4><p>Trains soldiers in basic and advanced combat, increasing their battle effectiveness.</p>
     <div class="row"><span>👥 Training capacity</span><span>${tr}/3 soldiers</span></div><div class="row"><span>⏱️ Training time</span><span>~60 days</span></div><div class="row"><span>🎓 Graduates</span><span>${grads}</span></div>
     <div class="row"><span>Attack</span><b class="up">+15%</b></div><div class="row"><span>Defense</span><b class="up">+10%</b></div><div class="row"><span>Endurance</span><b class="up">+10%</b></div><div class="row"><span>Mobility</span><b class="up">+5%</b></div></div>`;
  return h;};}
{const _ui=updateInspector;updateInspector=function(force){const r=_ui(force);try{const I=$('insp'),e=selected;if(!e||e.dead||e.kind!=='human'||!I||I.querySelector('.kbcert')||!(e.milCert||e.odmCert||e.milT||e.odmT))return r;
  const d=document.createElement('div');d.className='kbcert kgbox';d.innerHTML=`<div class="kgrow">${e.milCert?'<span>⚔️ <b>Camp-trained soldier</b> · attack +15% · defense +10%</span>':e.milT?`<span>⚔️ Military training ${Math.round(e.milT/MIL_T*100)}%</span>`:''}${e.odmCert?'<span>🪢 <b>ODM graduate</b> · mobility +15% · aerial evasion +40%</span>':e.odmT?`<span>🪢 ODM training ${Math.round(e.odmT/ODM_T*100)}%</span>`:''}</div>`;
  const pt=I.querySelector('.ptbody');if(pt)pt.prepend(d);else I.appendChild(d);}catch(er){}return r;};}
}catch(err){console.warn('[KB final] camps',err);}})();
// ================= GOLD-FRAMED PANELS (style of the design sheets) =================
(function(){const s=document.createElement('style');s.id='kb-gold-frames';s.textContent=`
.mbox,#insp,#wbwelcome .box{background:linear-gradient(#1c1a20,#141318)!important;border:2px solid #c9a24e!important;box-shadow:inset 0 0 0 1px #4a3a1a,0 0 0 2px #0e0d10,0 14px 36px rgba(0,0,0,.6)!important;border-radius:6px!important}
.mbox h2,#insp h3,#insp .ihead b,.kbcamp h4{color:#ffd27a!important;font-family:Cinzel,'Pixelify Sans',serif!important;letter-spacing:.03em;text-shadow:0 2px 0 #000}
.mbox h2{border-bottom:1px solid #6a5226;padding-bottom:6px}
.kgbox{background:rgba(255,210,122,.05)!important;border:1px solid rgba(201,162,78,.45)!important;border-radius:5px!important}
.kbcamp{margin-top:8px;padding:8px;border:1px solid #c9a24e;border-radius:5px;background:#18161c}.kbcamp h4{margin:0 0 4px;font-size:14px}.kbcamp h4 small{color:#c8b890;font-family:inherit}
.kbcamp p{margin:0 0 6px;font-size:12px;color:#d8d0c0}.kbcamp .up{color:#7adf6a}
table.nt thead th{background:#221f18!important;color:#ffd27a!important;border-bottom:1px solid #6a5226}
`;document.head.appendChild(s);})();

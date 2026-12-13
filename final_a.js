// ================= KINGDOMS & BEASTS — FINAL PASS (titan art & transform fix, special NPC ranks, camps, gold UI) =================
(function(){try{
// ---------- 1. Nine giants: restore the HD original designs, animate every state, own names ----------
const NAMES={progenitor:'Progenitor',vanguard:'Vanguard',behemoth:'Behemoth',bulwark:'Bulwark',siren:'Siren',wildking:'Wildking',maw:'Maw',packrunner:'Packrunner',forgeblade:'Forgeblade'};
const DESC={progenitor:'The first power: commands mindless titans, rewrites Eldian memories and reaches every Eldian through the Paths.',vanguard:'A relentless fighter that glimpses the future and dodges blows.',
 behemoth:'A towering volcanic giant whose birth is an explosion; it pours out scalding steam.',bulwark:'A stone-plated golem: blades glance off it and it charges through walls.',
 siren:'A swift, crystal-armed giant whose scream lures mindless titans onto its enemies.',wildking:'An antlered, furred beast that hurls boulders and commands nearby titans.',
 maw:'A small skull-faced biter whose jaws crush any armour or crystal.',packrunner:'A tireless carrier with crates on its back that heals and supplies allies.',forgeblade:'A dark crystal giant that forges blades, raises crystal walls and fights from afar.'};
for(const k in NAMES)if(TPOW[k]){TPOW[k].n=NAMES[k];TPOW[k].d=DESC[k];if(TRAITS['shifter_'+k]){TRAITS['shifter_'+k][1]=NAMES[k]+' Shifter';}}
const KBGBASE={head:[12,5],sh:[12,10],hip:[12,19],la:[[8,10],[6,15],[6,19]],ra:[[16,10],[18,15],[18,19]],ll:[[10,19],[9,24],[9,29]],rl:[[14,19],[15,24],[15,29]],mouth:0,shW:10,hipW:7};

function kbgp(o){return Object.assign(JSON.parse(JSON.stringify(KBGBASE)),o);}

const KBPOSE={
 idle0:kbgp({}),idle1:kbgp({head:[12,6],sh:[12,11],la:[[8,11],[6,16],[6,20]],ra:[[16,11],[18,16],[18,20]]}),
 walk0:kbgp({ll:[[10,19],[12,24],[14,29]],rl:[[14,19],[12,24],[9,29]],la:[[8,10],[9,15],[11,18]],ra:[[16,10],[15,15],[13,18]]}),
 walk1:kbgp({head:[12,6],sh:[12,11],ll:[[10,19],[8,24],[7,29]],rl:[[14,19],[16,24],[18,29]],la:[[8,11],[5,15],[4,18]],ra:[[16,11],[19,15],[21,17]]}),
 run0:kbgp({head:[17,7],sh:[14,11],hip:[11,19],la:[[10,11],[7,14],[5,12]],ra:[[17,11],[20,14],[22,12]],ll:[[9,19],[5,23],[1,26]],rl:[[13,19],[17,24],[19,29]]}),
 run1:kbgp({head:[17,8],sh:[14,12],hip:[11,20],la:[[10,12],[13,16],[16,15]],ra:[[17,12],[15,16],[12,15]],ll:[[9,20],[12,24],[15,29]],rl:[[13,20],[9,24],[5,27]]}),
 punch0:kbgp({head:[11,6],sh:[11,11],la:[[7,11],[9,14],[12,13]],ra:[[15,11],[13,15],[11,14]],ll:[[9,19],[7,24],[6,29]],rl:[[13,19],[16,24],[18,29]]}),
 punch1:kbgp({head:[14,6],sh:[14,11],hip:[12,19],la:[[10,11],[8,15],[8,18]],ra:[[17,11],[21,11],[24,11]],ll:[[10,19],[7,24],[5,29]],rl:[[14,19],[18,24],[20,29]],mouth:1}),
 slam0:kbgp({head:[12,6],la:[[8,10],[7,5],[9,1]],ra:[[16,10],[17,5],[15,1]],mouth:1}),
 slam1:kbgp({head:[13,12],sh:[13,15],hip:[11,21],la:[[9,15],[10,22],[12,28]],ra:[[17,15],[18,22],[18,28]],ll:[[9,21],[5,25],[5,29]],rl:[[13,21],[17,25],[18,29]],mouth:1}),
 scream0:kbgp({head:[13,4],la:[[8,10],[4,13],[3,17]],ra:[[16,10],[20,13],[21,17]],mouth:2,ll:[[10,19],[7,24],[6,29]],rl:[[14,19],[17,24],[18,29]]}),
 scream1:kbgp({head:[13,3],sh:[12,9],la:[[8,9],[4,12],[3,16]],ra:[[16,9],[20,12],[21,16]],mouth:2,ll:[[10,19],[7,24],[6,29]],rl:[[14,19],[17,24],[18,29]]}),
 throw0:kbgp({head:[11,5],sh:[11,10],la:[[7,10],[5,14],[6,18]],ra:[[15,10],[15,5],[13,1]],ll:[[9,19],[7,24],[6,29]],rl:[[13,19],[16,24],[18,29]]}),
 throw1:kbgp({head:[14,6],sh:[14,11],la:[[10,11],[7,14],[6,17]],ra:[[17,11],[21,9],[24,7]],ll:[[10,19],[7,24],[5,29]],rl:[[14,19],[18,24],[20,29]],mouth:1}),
 crouch0:kbgp({head:[19,14],sh:[15,16],hip:[9,20],shW:9,la:[[13,16],[14,22],[15,29]],ra:[[17,17],[19,23],[20,29]],ll:[[7,20],[4,25],[6,29]],rl:[[11,20],[10,25],[12,29]],mouth:3}),
 crouch1:kbgp({head:[19,15],sh:[15,17],hip:[9,21],shW:9,la:[[13,17],[12,23],[12,29]],ra:[[17,18],[20,24],[22,29]],ll:[[7,21],[4,25],[3,29]],rl:[[11,21],[13,25],[15,29]],mouth:3}),
 bite0:kbgp({head:[18,13],sh:[14,16],hip:[8,20],shW:9,la:[[12,16],[16,18],[19,17]],ra:[[16,17],[20,19],[23,18]],ll:[[6,20],[3,25],[5,29]],rl:[[10,20],[9,25],[11,29]],mouth:4}),
 bite1:kbgp({head:[21,14],sh:[17,16],hip:[10,20],shW:9,la:[[15,16],[19,20],[23,22]],ra:[[19,17],[22,21],[24,24]],ll:[[8,20],[4,24],[2,28]],rl:[[12,20],[10,25],[9,29]],mouth:4}),
 leap0:kbgp({head:[20,9],sh:[16,11],hip:[9,14],shW:9,la:[[14,11],[19,9],[23,7]],ra:[[18,12],[22,12],[24,10]],ll:[[7,14],[3,17],[0,21]],rl:[[11,14],[6,18],[2,19]],mouth:4}),
 slash0:kbgp({head:[11,6],sh:[11,11],la:[[7,11],[6,15],[7,19]],ra:[[15,11],[12,8],[8,6]],ll:[[9,19],[7,24],[6,29]],rl:[[13,19],[16,24],[18,29]]}),
 slash1:kbgp({head:[14,6],sh:[14,11],la:[[10,11],[8,15],[8,19]],ra:[[17,11],[21,15],[23,20]],ll:[[10,19],[7,24],[5,29]],rl:[[14,19],[18,24],[20,29]],mouth:1}),
 point0:kbgp({head:[13,6],sh:[13,11],la:[[9,11],[7,15],[7,19]],ra:[[17,11],[21,11],[24,11]],ll:[[10,19],[8,24],[6,29]],rl:[[14,19],[17,24],[19,29]]}),
 guard0:kbgp({head:[12,6],la:[[8,10],[13,12],[17,9]],ra:[[16,10],[19,13],[20,8]],ll:[[10,19],[7,24],[6,29]],rl:[[14,19],[17,24],[18,29]]}),
 heal0:kbgp({la:[[8,10],[5,8],[4,4]],ra:[[16,10],[19,8],[20,4]],mouth:1})};
const KBANIM={
 progenitor:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['punch0','punch1'],sig:['scream0','scream1']},
 vanguard:{idle:['idle0','idle1'],move:['run0','run1'],attack:['punch0','punch1'],sig:['run0','punch1']},
 behemoth:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['slam0','slam1'],sig:['scream0','scream1']},
 bulwark:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['slam0','slam1'],sig:['guard0','guard0']},
 siren:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['scream0','punch1'],sig:['scream0','scream1']},
 wildking:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['throw0','throw1'],sig:['scream0','throw1']},
 maw:{idle:['crouch0','crouch1'],move:['crouch0','crouch1'],attack:['bite0','bite1'],sig:['leap0','leap0']},
 packrunner:{idle:['idle0','idle1'],move:['run0','run1'],attack:['punch0','punch1'],sig:['heal0','heal0']},
 forgeblade:{idle:['idle0','idle1'],move:['walk0','walk1'],attack:['slash0','slash1'],sig:['point0','point0']}};
const KBPAL={
 vanguard:{s:['#f0bc90','#d49468','#a8683e','#6e3e22'],hair:['#6a4024','#4a2a14','#2a160a'],cloth:['#7a3a1e','#4e2412'],tat:'#4ad0c0',wraps:'#d8c8a0'},
 progenitor:{s:['#f0c49a','#d09a6c','#a06a40','#6a3e20'],hair:['#5a3a20','#3a2410','#24140a'],cloth:['#3ab0a0','#1e7a70'],tat:'#5af0e0',halo:1},
 behemoth:{s:['#5a4a44','#3a2e2a','#241a16','#120c0a'],hair:null,cloth:['#2a1e1a','#140e0c'],lava:'#ff8a2a',lava2:'#ffd060'},
 bulwark:{s:['#b8b0a0','#948a7a','#6a6254','#3e382e'],hair:null,cloth:['#6a6254','#3e382e'],seam:'#f0b030',plate:1},
 siren:{s:['#f6e0d0','#e2bca6','#b88a72','#7a5444'],hair:['#fff6ee','#e8dcd0','#c8bcb0'],cloth:['#e8dcd0','#b8aca0'],paint:'#d03a3a',crystal:'#f0a8d8'},
 wildking:{s:['#a07a50','#7a5a36','#54381e','#2e1e0e'],hair:['#c8a878','#9a7a4e','#6a4e2a'],cloth:null,tat:'#4ad0c0',antler:'#e0c890',fur:1},
 maw:{s:['#e8d4b0','#c8ae86','#9a7e5a','#5e4a30'],hair:['#e0402a','#b02a1a','#701a10'],cloth:['#5e4a30','#3a2c1c'],skull:1,quills:1},
 packrunner:{s:['#e0b088','#c08a60','#946038','#5e3a1e'],hair:['#7a4a24','#5a3418','#3a200c'],cloth:['#5a3a26','#3a2416'],tat:'#4ad0c0',crates:1,goggles:1},
 forgeblade:{s:['#6a5a7a','#4a3e5a','#30283e','#18121e'],hair:null,cloth:['#30283e','#18121e'],crystal:'#c07cff',crystal2:'#f0d8ff'}};
const _gpAnim=KBANIM;
paintGiant=function(k,pose){const Q=KBPAL[k]||KBPAL.vanguard,S=2;return paint(54,64,P=>{
  const pal=Q.s,[L,M,D,DD]=pal,dark=[M,D,DD,DD],o=pose,X=v=>v*S+1,pt=q=>[X(q[0]),X(q[1])];
  const big=Q.big||k==='behemoth'||k==='bulwark'||k==='wildking',slim=Q.slim||k==='siren'||k==='maw',ua=big?4.4:slim?3:3.6,la=big?3.6:slim?2.4:2.8,th=big?5:slim?3.6:4.4,ca=big?4:slim?2.8:3.4;
  const head=pt(o.head),sh=pt(o.sh),hip=pt(o.hip),shW=(o.shW+(big?3:0))*S,hipW=o.hipW*S,horiz=Math.abs(hip[0]-sh[0])>Math.abs(hip[1]-sh[1]);
  const LA=o.la.map(pt),RA=o.ra.map(pt),LL=o.ll.map(pt),RL=o.rl.map(pt);
  // hair behind the head
  if(Q.hair&&!Q.quills){const [H1,H2,H3]=Q.hair,len=k==='siren'?26:k==='wildking'?12:k==='packrunner'?12:18;
    for(let i=0;i<9;i++){const x0=head[0]-5+i*1.1,y0=head[1]-7,sw=Math.sin(i*1.7)*2;P.ln(x0,y0,x0-6-i*0.4+sw,y0+len*0.45,i%3===0?H1:i%3===1?H2:H3,2);P.ln(x0-6-i*0.4+sw,y0+len*0.45,x0-9-i*0.5-sw,y0+len-i*0.6,i%2?H2:H3,2);}}
  if(Q.quills)for(let i=0;i<9;i++){const x0=head[0]-3-i*1.6,y0=head[1]-4+i*2.2;P.ln(x0,y0,x0-7-i*0.5,y0-9+i*0.6,i%2?Q.hair[0]:Q.hair[1],2);P.p(x0-7-i*0.5,y0-9+i*0.6,Q.hair[2]);}
  if(Q.halo)for(let i=0;i<5;i++){const yy=10+i*10;P.ln(4+(i%2)*2,yy,8+(i%2)*2,yy+7,'#2a9a8c',2);P.ln(48-(i%2)*2,yy+4,44-(i%2)*2,yy+11,'#2a9a8c',2);P.p(6,yy+3,'#5af0e0');P.p(46,yy+7,'#5af0e0');}
  // back limbs (in shadow)
  gCaps(P,LL[0],LL[1],th,ca,dark);gCaps(P,LL[1],LL[2],ca,ca*0.8,dark);gShade(P,LL[2][0]+2,LL[2][1]-1,ca+1,2,dark);
  gCaps(P,LA[0],LA[1],ua,la,dark);gCaps(P,LA[1],LA[2],la,la*0.85,dark);gShade(P,LA[2][0],LA[2][1],la+0.6,la+0.6,dark);
  // torso: chest and waist
  if(horiz){gCaps(P,sh,hip,shW*0.42,hipW*0.6,pal);}
  else{gShade(P,sh[0],sh[1]+8,shW*0.55,9,pal);gShade(P,(sh[0]+hip[0])/2,(sh[1]+hip[1])/2+4,hipW*0.62,9,pal);
    // pecs, abs, obliques
    const cx=sh[0],cy=sh[1];P.ln(cx-7,cy+7,cx-1,cy+8,D);P.ln(cx+1,cy+8,cx+7,cy+7,D);P.ln(cx,cy+3,cx,cy+17,D);
    for(const yy of [11,14,17]){P.ln(cx-4,cy+yy,cx-1,cy+yy,D);P.ln(cx+1,cy+yy,cx+4,cy+yy,D);P.p(cx-3,cy+yy-2,L);P.p(cx+2,cy+yy-2,L);}
    P.ln(cx-shW*0.45,cy+10,cx-hipW*0.5,cy+18,D);P.p(cx-5,cy+4,L);P.p(cx-4,cy+4,L);P.p(cx+3,cy+4,L);}
  // shoulders
  gShade(P,LA[0][0],LA[0][1]+1,ua+1.6,ua+1.2,dark);gShade(P,RA[0][0],RA[0][1]+1,ua+1.6,ua+1.2,pal);
  // fur chest for the beast
  if(Q.fur){gShade(P,sh[0],sh[1]+9,shW*0.32,9,Q.hair.concat([Q.hair[2]]));for(let i=0;i<8;i++)P.ln(sh[0]-shW*0.5+i*shW/7,sh[1]-1,sh[0]-shW*0.5+i*shW/7+1,sh[1]+3,Q.hair[i%2]);}
  // loincloth or shorts
  if(Q.cloth){const [C1,C2]=Q.cloth,cw=hipW+4;if(k==='vanguard'||k==='progenitor'){P.r(hip[0]-cw/2,hip[1]-3,cw,4,C1);P.r(hip[0]-cw/2,hip[1]-3,cw,1,C2);for(let i=0;i<5;i++)P.ln(hip[0]-cw/2+2+i*2.6,hip[1],hip[0]-cw/2+1+i*2.8+(i%2),hip[1]+7+(i%3),i%2?C2:C1,2);}
    else{P.r(hip[0]-cw/2,hip[1]-3,cw,6,C1);P.r(hip[0]-cw/2,hip[1]+2,cw,1,C2);P.ln(hip[0],hip[1]-2,hip[0],hip[1]+3,C2);}}
  // front leg
  gCaps(P,RL[0],RL[1],th,ca,pal);gCaps(P,RL[1],RL[2],ca,ca*0.8,pal);gShade(P,RL[2][0]+2,RL[2][1]-1,ca+1.2,2.2,pal);P.p(RL[1][0]-1,RL[1][1]-1,L);
  if(Q.skull||Q.fur)for(const f of [RL[2],LL[2]])for(let i=0;i<3;i++)P.p(f[0]+3+i*1.2,f[1]+1,'#f4ecd8');
  // head
  const [hx,hy]=head;
  if(Q.skull){gShade(P,hx+1,hy-1,6.5,5.5,['#fffaf0','#efe4cc','#c8b89a','#8a7a5e']);gShade(P,hx+3,hy+4,6,3.5,['#fffaf0','#efe4cc','#c8b89a','#8a7a5e']);
    P.r(hx-1,hy-2,2,2,'#1a0c06');P.r(hx+3,hy-2,2,2,'#1a0c06');P.p(hx,hy-2,'#ff6040');P.p(hx+4,hy-2,'#ff6040');P.r(hx-2,hy+3,10,3,'#3a0c08');for(let x=hx-2;x<hx+8;x++){if(x%2===0)P.p(x,hy+3,'#fff8e8');else P.p(x,hy+5,'#fff8e8');}}
  else{gShade(P,hx,hy-1,5.6,6.6,pal);gShade(P,hx+0.5,hy+3,5,3.6,pal);
    if(Q.hair&&!Q.quills){const [H1,H2,H3]=Q.hair;gShade(P,hx-0.5,hy-5,6.4,3.6,[H1,H2,H3,H3]);for(let i=0;i<5;i++)P.ln(hx-5+i*2.4,hy-4,hx-5+i*2.2+(i%2),hy-1+(i%3),i%2?H1:H2);}
    const eye=Q.eye?Q.eye:k==='progenitor'?'#ffe040':k==='behemoth'?'#ffd060':k==='bulwark'?'#ffb020':k==='forgeblade'?'#f0d8ff':k==='wildking'?'#7af0e0':k==='vanguard'?'#3a1a10':'#2a1a10';
    P.ln(hx-4,hy-2,hx-1,hy-1,DD);P.ln(hx+1,hy-1,hx+4,hy-2,DD);P.p(hx-2,hy,eye);P.p(hx+2,hy,eye);if(eye.length&&!/^#[23]/.test(eye)){P.p(hx-3,hy,eye);P.p(hx+3,hy,eye);}
    P.p(hx,hy+1,D);P.p(hx,hy+2,DD);
    if(Q.grin){P.r(hx-4,hy+3,9,3,'#3a0c08');for(let x=hx-4;x<hx+5;x++){P.p(x,hy+3,'#fff8e8');if(x%2)P.p(x,hy+5,'#efe4cc');}P.p(hx-5,hy+2,D);P.p(hx+5,hy+2,D);}else
    if(o.mouth===2){P.el(hx+0.5,hy+5,2.2,2,'#3a0c08');P.ln(hx-1,hy+4,hx+2,hy+4,'#f4ecd8');}else if(o.mouth===1){P.r(hx-1,hy+4,3,2,'#3a0c08');}else P.ln(hx-2,hy+4,hx+2,hy+4,DD);
    P.ln(hx-5,hy+2,hx-4,hy+5,D);}
  // front arm
  gCaps(P,RA[0],RA[1],ua,la,pal);gCaps(P,RA[1],RA[2],la,la*0.85,pal);gShade(P,RA[2][0],RA[2][1],la+0.8,la+0.8,pal);P.ln(RA[2][0]-1,RA[2][1],RA[2][0]+1,RA[2][1],D);
  const mid=a=>[(a[1][0]+a[2][0])/2,(a[1][1]+a[2][1])/2];
  // markings & gear
  if(Q.tat){const T=Q.tat;P.ln(sh[0]-6,sh[1]+4,sh[0]-2,sh[1]+10,T);P.ln(sh[0]+6,sh[1]+4,sh[0]+2,sh[1]+10,T);P.ln(sh[0]-2,sh[1]+10,sh[0]+2,sh[1]+10,T);P.ln(hx-4,hy+1,hx-3,hy+3,T);
    P.ln(RA[0][0],RA[0][1]+2,(RA[0][0]+RA[1][0])/2,(RA[0][1]+RA[1][1])/2+1,T);P.ln(RL[0][0],RL[0][1]+2,RL[1][0],RL[1][1]-2,T);}
  if(Q.wraps)for(const a of [RA,LA])for(let i=0;i<3;i++)P.ln(a[2][0]-2,a[2][1]-3-i*1.5,a[2][0]+2,a[2][1]-4-i*1.5,Q.wraps);
  if(Q.halo){for(let i=0;i<9;i++){const a=Math.PI*(1.1+i*0.1),r=11;P.ln(hx+Math.cos(a)*7,hy-2+Math.sin(a)*8,hx+Math.cos(a)*r,hy-2+Math.sin(a)*(r+2),'#ffd23f');}P.ln(hx-6,hy-8,hx+6,hy-8,'#ffe880',2);}
  if(Q.lava){const c1=Q.lava,c2=Q.lava2,cr=(x0,y0,x1,y1)=>{P.ln(x0,y0,(x0+x1)/2+1,(y0+y1)/2,c1);P.ln((x0+x1)/2+1,(y0+y1)/2,x1,y1,c1);P.p((x0+x1)/2+1,(y0+y1)/2,c2);};
    cr(sh[0]-8,sh[1]+2,sh[0]-2,sh[1]+12);cr(sh[0]+8,sh[1]+3,sh[0]+2,sh[1]+14);cr(sh[0]-3,sh[1]+14,sh[0]+3,sh[1]+22);cr(hip[0]-4,hip[1]+2,RL[1][0],RL[1][1]);cr(RL[1][0],RL[1][1],RL[2][0],RL[2][1]-2);
    cr(RA[0][0],RA[0][1],RA[1][0],RA[1][1]);cr(RA[1][0],RA[1][1],RA[2][0],RA[2][1]);cr(LA[0][0],LA[0][1],LA[1][0],LA[1][1]);P.ln(hx-3,hy+2,hx-1,hy-3,c1);P.p(hx+2,hy-4,c2);}
  if(Q.plate){const S1='#c8c0ae',S2='#a8a090',seam=Q.seam;gShade(P,LA[0][0],LA[0][1],7,5,[S1,S2,'#7a7264','#4e483c']);gShade(P,RA[0][0],RA[0][1],7,5,[S1,S2,'#7a7264','#4e483c']);
    P.ln(sh[0]-shW*0.45,sh[1]+6,sh[0]+shW*0.45,sh[1]+6,seam);P.ln(sh[0],sh[1]+1,sh[0],sh[1]+20,seam);P.ln(sh[0]-7,sh[1]+13,sh[0]+7,sh[1]+13,seam);P.ln(RA[1][0]-2,RA[1][1],RA[1][0]+2,RA[1][1],seam);P.ln(RL[1][0]-2,RL[1][1],RL[1][0]+2,RL[1][1],seam);
    gShade(P,hx,hy-6,6,2.5,[S1,S2,'#7a7264','#4e483c']);if(RA[2][1]<24){gShade(P,RA[2][0]+1,RA[2][1]-1,5,8,[S1,S2,'#7a7264','#4e483c']);P.ln(RA[2][0]-2,RA[2][1]-1,RA[2][0]+4,RA[2][1]-1,seam);}}
  if(Q.paint){P.ln(hx-3,hy-5,hx-3,hy+2,Q.paint);P.ln(hx-4,hy-5,hx-4,hy-2,Q.paint);}
  if(Q.crystal){const C1=Q.crystal,C2=Q.crystal2||'#fff';for(const a of [LA,RA]){const m=mid(a);for(let i=0;i<3;i++){P.ln(m[0]-2+i*2,m[1]+1-i,m[0]+2+i*2,m[1]-7-i*2,C1,2);P.p(m[0]+2+i*2,m[1]-7-i*2,C2);}
      if(k==='forgeblade'){P.ln(a[1][0],a[1][1],a[2][0]+(a[2][0]-a[1][0])*1.1,a[2][1]+(a[2][1]-a[1][1])*1.1,C1,2);P.ln(a[1][0]+1,a[1][1],a[2][0]+(a[2][0]-a[1][0])*1.1+1,a[2][1]+(a[2][1]-a[1][1])*1.1,C2,1);}}
    if(k==='forgeblade'){for(let i=-2;i<=2;i++)P.ln(hx+i*2,hy-6,hx+i*2.6,hy-10-(2-Math.abs(i))*2,C1);P.p(hx,hy-14,C2);}}
  if(Q.antler){const ax=hx,ay=hy-7,A=Q.antler,A2='#b89a60';P.ln(ax-2,ay,ax-7,ay-9,A,2);P.ln(ax-5,ay-5,ax-10,ay-6,A);P.ln(ax-7,ay-9,ax-6,ay-13,A);P.ln(ax-7,ay-9,ax-11,ay-11,A2);
    P.ln(ax+3,ay,ax+8,ay-9,A,2);P.ln(ax+6,ay-5,ax+11,ay-6,A);P.ln(ax+8,ay-9,ax+7,ay-13,A);P.ln(ax+8,ay-9,ax+12,ay-11,A2);
    const rock=o===KBPOSE.throw0?[RA[2][0],RA[2][1]-4]:(o===KBPOSE.idle0||o===KBPOSE.idle1)?[LA[2][0],LA[2][1]+4]:null;if(rock)gShade(P,rock[0],rock[1],5,4.5,['#b8ac9c','#8a7a68','#5e5244','#3a3228']);}
  if(Q.crates){const bx=sh[0]-shW*0.5-10,by=sh[1]-6;gShade(P,bx+5,by+12,6,9,['#c89a5a','#9a6a34','#6e4a22','#4a3014']);P.r(bx,by+4,10,8,'#9a6a34');P.r(bx,by+13,10,8,'#8a5a2a');for(const yy of [4,12,13,20])P.ln(bx,by+yy,bx+10,by+yy,'#5a3a1a');P.ln(bx+5,by+4,bx+5,by+20,'#5a3a1a');P.r(bx+2,by-2,6,6,'#7a7a7a');P.r(bx+3,by-1,2,2,'#a8a8a8');P.ln(bx+10,by+5,sh[0]+3,sh[1]+12,'#5a3a1e',2);}
  if(Q.goggles){P.r(hx-5,hy-2,11,3,'#3a2a1a');P.el(hx-2,hy-1,1.6,1.6,'#7ae0ff');P.el(hx+3,hy-1,1.6,1.6,'#7ae0ff');}
 });};
const _hdPaint=paintGiant;window.KBX={KBPAL,KBPOSE,KBANIM,paint:_hdPaint,kbgp};
giantSprite2=function(k,st,f){const A=KBANIM[k]||KBANIM.vanguard,nm=A[st]||A.idle,pn=nm[f%2];return cached('kbfinal-g|'+k+'|'+pn,()=>_hdPaint(k,KBPOSE[pn]));};
powerSprite=function(k,f){return giantSprite2(k,'idle',f);};
// Maw is a crouching biter: give it a moving crouch-run and keep the leap as its signature
KBANIM.maw={idle:['crouch0','crouch1'],move:['crouch0','crouch1'],attack:['bite0','bite1'],sig:['leap0','leap0']};
// ---------- 2. Transform fix: after a fight a shifter goes home and turns back (it used to roam as a titan forever) ----------
{const _ss=shifterStep;shifterStep=function(e){if(!e.tf)return;const T=e.tribe;
  const threat=threatNear(e,14),war=T&&T.wars&&T.wars.size;
  if(threat||war||e.tf.hold){e.tf.calm=0;return _ss(e);}
  e.tf.calm=(e.tf.calm||0)+1;e.tf.tgt=null;
  if(T&&T.hx!=null&&Math.hypot(T.hx-e.x,T.hy-e.y)>4)moveToward(e,T.hx,T.hy,1.1);
  if(e.tf.calm>220){revert(e,'tired');return;}
  if(e.tf.hp<e.tf.max)e.tf.hp=Math.min(e.tf.max,e.tf.hp+e.tf.max*0.0015);};}
// a transformed shifter never starts a human job, and a reverted one gets a fresh start
{const _rv=revert;revert=function(e,why){_rv(e,why);if(e&&!e.tf){e.task=null;e.dec=0;}};}
// the human inside a giant is shielded: any harm to the body is taken by the giant instead
{const _tk=tick;tick=function(){const r=_tk.apply(this,arguments);try{for(const e of ents){if(e.dead||e.kind!=='human')continue;if(e.tf){if(e._hpT!=null&&e.hp<e._hpT){e.tf.hp-=(e._hpT-e.hp)*2;e.hp=e._hpT;if(e.tf.hp<=0)revert(e,'beaten');}}e._hpT=e.tf?e.hp:null;}}catch(er){}return r;};}
}catch(err){console.warn('[KB final] titan pass',err);}})();

// ================= KB PASS U: the 32 hand-drawn elves, drawn the way the other peoples are drawn =================
// Same rule as the generated human, dragonblood and dwarf atlases: each sprite is alpha-trimmed,
// fitted into the 14x22 source frame (scale = min(14/w, 20/h)), centred, feet on row 21,
// nearest-neighbour only, then drawn at half scale so it fills the same 7x11 world footprint.
// A dark rim is added so elves read with the same outline weight as the other peoples.
// Full-size art stays for the inspector portrait, leader badges, race icons and the People roster.
(function(){try{
if(typeof ELFART==='undefined'||typeof elfArtFor!=='function')return;
ELFART.world=false;
const EDGE=[36,43,39],frames=new Map(),wetFrames=new Map(),CHILD_H={child:15,youth:17};
function fitFrame(key){const src=ELFART.c[key];if(!src)return null;
  const w0=src.width,h0=src.height,d=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w0,h0).data;let l=w0,t=h0,r=-1,b=-1;
  for(let y=0;y<h0;y++)for(let x=0;x<w0;x++)if(d[(y*w0+x)*4+3]>12){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;}
  if(r<l||b<t)return null;
  const w=r-l+1,h=b-t+1,maxH=CHILD_H[key]||20,scale=Math.min(14/w,maxH/h),dw=Math.max(1,Math.round(w*scale)),dh=Math.max(1,Math.round(h*scale));
  const out=cnv(14,22),g=out.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(src,l,t,w,h,Math.floor((14-dw)/2),21-dh,dw,dh);
  const id=g.getImageData(0,0,14,22),p=id.data,op=new Uint8Array(14*22);for(let i=0;i<op.length;i++)op[i]=p[i*4+3]>12?1:0;
  const solid=(x,y)=>x>=0&&x<14&&y>=0&&y<22&&op[y*14+x]===1;
  for(let y=0;y<22;y++)for(let x=0;x<14;x++){const i=y*14+x,q=i*4;if(!op[i]){p[q+3]=0;continue;}p[q+3]=255;
    if(!(solid(x-1,y)&&solid(x+1,y)&&solid(x,y-1)&&solid(x,y+1))&&(0.3*p[q]+0.59*p[q+1]+0.11*p[q+2])>60){p[q]=EDGE[0];p[q+1]=EDGE[1];p[q+2]=EDGE[2];}}
  g.putImageData(id,0,0);out.__kbWorldHuman=true;out.__kbElfArt=true;out.key=key;return out;}
function frameFor(key){if(!ELFART.ready)return null;if(!frames.has(key))frames.set(key,fitFrame(key));return frames.get(key);}
// standing in water uses the legacy 7x11 crop, as the other peoples do
function wetFrame(fr){let c=wetFrames.get(fr);if(!c){c=cnv(7,11);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(fr,0,0,14,22,0,0,7,11);c.key=fr.key;c.__kbElfArt=true;wetFrames.set(fr,c);}return c;}
function useArt(e){return !ELFART.world&&e&&!e.dead&&e.kind==='human'&&elfArtFor(e);}
const _entU=entSprite;
entSprite=function(e){if(useArt(e)){const fr=frameFor(elfArtKey(e))||frameFor('villager');if(fr){const ti=typeof tileI==='function'?tileI(e.x,e.y):-1,wet=ti>=0&&ti<W*H&&height[ti]<SEA&&tempAt(ti)>=0.12;return wet?wetFrame(fr):fr;}}return _entU.apply(this,arguments);};
// her elves already carry their own tools, weapons and clothes, so the small gear layers are not drawn over them
let own=false;
const _dpU=drawPersonPx;
drawPersonPx=function(e){if(!useArt(e))return _dpU.apply(this,arguments);own=true;try{return _dpU.apply(this,arguments);}finally{own=false;}};
{const f=drawGearBack;drawGearBack=function(){if(own)return;return f.apply(this,arguments);};}
{const f=drawGearFront;drawGearFront=function(){if(own)return;return f.apply(this,arguments);};}
{const f=drawEquipmentDetails;drawEquipmentDetails=function(){if(own)return;return f.apply(this,arguments);};}
{const f=roleBack;roleBack=function(){if(own)return;return f.apply(this,arguments);};}
{const f=roleFront;roleFront=function(){if(own)return;return f.apply(this,arguments);};}
{const f=drawHeld;drawHeld=function(){if(own)return;return f.apply(this,arguments);};}
// kbElfArt.world(true) brings back the larger hand-drawn walkers; kbElfArt.toggle(false) shows Codex's procedural elves
if(window.kbElfArt){window.kbElfArt.world=function(on){ELFART.world=on==null?!ELFART.world:!!on;return ELFART.world;};window.kbElfArt.frame=frameFor;}
}catch(err){console.warn('[KB] pass U elf world art',err);}})();

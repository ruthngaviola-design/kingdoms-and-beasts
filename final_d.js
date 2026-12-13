// ================= COMPACT WORLDBOX-STYLE VILLAGES =================
// Buildings are drawn at full size and settle in a tight cluster around the town hall, one small lane apart,
// with farms ringing the outside — instead of being strung out along long spokes.
(function(){try{
window.BSC=1.02;
const FIELD=new Set(['farm','pen','sawmill','mine','dock','factory','windmill','mill','quarry']);
function freeAround(i,self){if(height[i]<SEA||height[i]>0.8)return false;if(bgrid[i]>=0&&bgrid[i]!==self)return false;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const j=i+dy*W+dx;if(j>=0&&j<bgrid.length&&bgrid[j]>=0&&bgrid[j]!==self)return false;}return true;}
function compactSite(T,b){const own=buildings.filter(o=>!o.dead&&o.tribe===T&&o!==b&&!FIELD.has(o.type));
  const coreR=2.5+Math.sqrt(own.length+1)*1.35,field=FIELD.has(b.type),R=Math.ceil(field?coreR+9:coreR+4);
  let best=null,bs=1e9;
  for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const x=Math.round(T.hx)+dx,y=Math.round(T.hy)+dy;if(x<1||y<1||x>=W-1||y>=H-1)continue;const d=Math.hypot(dx,dy);if(d>R||d<1.5)continue;
    const i=y*W+x;if(!freeAround(i,b.id))continue;const bi=biome(i);
    let s=field?Math.abs(d-(coreR+2.5))*1.2:d;
    if(bi===SNOW||bi===MOUNT)s+=6;if(trees[i])s+=0.6;
    // like WorldBox: sit right next to a neighbour, one lane apart
    let touch=0;for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=2;xx++){if(Math.max(Math.abs(xx),Math.abs(yy))!==2)continue;const j=i+yy*W+xx;if(j>=0&&j<bgrid.length&&bgrid[j]>=0&&bgrid[j]!==b.id){const o=bmap.get(bgrid[j]);if(o&&o.tribe===T)touch++;}}
    s-=Math.min(3,touch)*0.55;s+=((x*73856093^y*19349663)%100)/160;
    if(s<bs){bs=s;best={x,y,i};}}
  return best;}
function moveB(b,s){const oi=b.y*W+b.x;if(bgrid[oi]===b.id)bgrid[oi]=-1;markTile(oi);b.x=s.x;b.y=s.y;bgrid[s.i]=b.id;if(trees[s.i])trees[s.i]=0;markTile(s.i);}
{const _pb=placeBuilding;placeBuilding=function(T,type){const n0=buildings.length;const r=_pb.apply(this,arguments);
  try{if(r==='ok'&&T&&!T.dead&&type!=='dock'&&type!=='mine'){for(let k=buildings.length-1;k>=n0;k--){const b=buildings[k];if(!b||b.dead||b.tribe!==T||b.type==='hall'||b.done)continue;const s=compactSite(T,b);if(s&&(s.x!==b.x||s.y!==b.y))moveB(b,s);}try{roadDirty=true;}catch(er){}}}catch(er){}
  return r;};window.placeBuilding=placeBuilding;}
window.kbCompactVillages={compactSite,version:1};
}catch(err){console.warn('[KB] compact villages',err);}})();

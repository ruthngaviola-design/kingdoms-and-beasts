// KB PASS AE: impact animation and world-action feedback
// Extends the existing attack, citizen work, FX and WebAudio hooks.
(function(){
  'use strict';
  try{
    if(window.__kbImpactFeedback)return;
    window.__kbImpactFeedback=true;
    const audio=window.kbZ;
    const ranged=k=>k==='bow'||k==='crossbow'||k==='staff'||k==='lstaff'||k==='rifle'||k==='laser';
    const emit=(p)=>{if(typeof fx!=='undefined'&&fx.length<560)addFx(p);};
    const workSound=(res,x,y)=>{
      if(!audio||!audio.sfx)return;
      if(res==='wood')audio.sfx('tree',x,y,0.42);
      else if(res==='stone'||res==='build')audio.sfx('knock',x,y,0.48);
      else if(res==='farm')audio.sfx('plant',x,y,0.34);
    };

    // The base attack already supplies hit, knockback and weapon-clash audio.
    // These short FX add a clear pixel contact arc without changing damage.
    {const old=attack;attack=function(a,b,dmg){
      const hp=b&&b.hp,ax=a&&a.x,ay=a&&a.y,r=old.apply(this,arguments);
      try{
        if(b&&a&&Number.isFinite(hp)&&b.hp<hp&&!a.fake){
          const dx=b.x-ax,dy=b.y-ay,d=Math.hypot(dx,dy)||1;
          const weapon=a.items&&a.items.weapon&&a.items.weapon.k;
          const distance=Math.hypot(dx,dy);
          const isRanged=weapon&&ranged(weapon)&&distance>1.3;
          if(!isRanged){
            const metal=!!(weapon&&typeof ITEMS!=='undefined'&&ITEMS[weapon]&&ITEMS[weapon][4]==='metal');
            emit({type:'kbSlash',x:b.x,y:b.y+0.08,dx:dx/d,dy:dy/d,metal,life:9});
            if(b.dead)emit({type:'kbFinish',x:b.x,y:b.y+0.08,metal:b.kind==='robot'||metal,life:11});
          }
        }
      }catch(e){}
      return r;
    };}

    // Connect work impacts to the existing cyclic tool-swing animation.
    // Two strikes per harvest give wood, stone and soil their own feedback.
    {const old=runTask;runTask=function(h){
      const t=h&&h.task,kind=t&&t.type,res=t&&t.res;
      const active=kind==='gather'&&t.ph===1&&['wood','stone','farm'].includes(res);
      const before=active?(Number(t.w)||0):0;
      const build=kind==='build'&&t.b&&!t.b.dead&&!t.b.done;
      const progress=build?Number(t.b.progress)||0:0;
      const r=old.apply(this,arguments);
      try{
        if(active&&h.task===t&&t.ph===1){
          const after=Number(t.w)||0;
          if(Math.floor(before/22)!==Math.floor(after/22)){
            emit({type:'kbImpact',x:t.x+0.5,y:t.y+0.35,res,dir:h.vx<0?-1:1,life:10});
            workSound(res,t.x+0.5,t.y+0.5);
          }
        }else if(build&&h.task===t&&t.b&&!t.b.done&&Math.floor(progress/24)!==Math.floor((Number(t.b.progress)||0)/24)){
          emit({type:'kbImpact',x:t.b.x+0.5,y:t.b.y+0.5,res:'build',dir:h.vx<0?-1:1,life:9});
          workSound('build',t.b.x+0.5,t.b.y+0.5);
        }
      }catch(e){}
      return r;
    };}

    // Draw a handful of hard-edged pixels over the engine's existing FX pass.
    {const old=drawFx;drawFx=function(){
      const r=old.apply(this,arguments);
      try{
        if(typeof fx==='undefined'||!ctx)return r;
        for(const p of fx){
          if(p.type!=='kbSlash'&&p.type!=='kbFinish'&&p.type!=='kbImpact')continue;
          if(p.t>p.life)continue;
          const f=p.t/p.life,fade=Math.max(0,1-f),[sx,sy]=toS(p.x,p.y);
          ctx.save();ctx.globalAlpha=fade;
          if(p.type==='kbSlash'){
            const angle=Math.atan2(p.dy||0,p.dx||1),radius=Math.max(2,zoom*0.5),px=Math.max(1,Math.round(zoom*0.14));
            for(let i=0;i<7;i++){
              const q=i/6,a=angle+0.85-q*1.7+f*0.12;
              const rr=radius*(0.78+q*0.28+f*0.18);
              const x=Math.round(sx+Math.cos(a)*rr),y=Math.round(sy+Math.sin(a)*rr*0.72);
              ctx.fillStyle=p.metal?(i%3?'#d9eced':'#fff1ad'):(i%3?'#f5b85b':'#fff0ad');
              ctx.fillRect(x,y,px+(i===3?1:0),Math.max(1,Math.round(px*0.72)));
            }
            if(p.t<4){ctx.fillStyle=p.metal?'#fff0ad':'#f5c86d';for(let i=0;i<3;i++){
              const side=i-1,sz=Math.max(1,Math.round(zoom*0.11));
              ctx.fillRect(Math.round(sx+side*zoom*0.28),Math.round(sy+(i%2?1:-1)*zoom*0.22-f*zoom*0.3),sz,sz);
            }}
          }else if(p.type==='kbFinish'){
            const px=Math.max(1,Math.round(zoom*0.13)),rad=zoom*(0.28+f*0.5);
            ctx.fillStyle=p.metal?'#d9eced':'#ffd36a';
            for(let i=0;i<4;i++){const a=i*1.5708+0.35;ctx.fillRect(Math.round(sx+Math.cos(a)*rad),Math.round(sy+Math.sin(a)*rad*0.65),px,px);}
            if(p.t<3){ctx.fillStyle='#fff1bd';ctx.fillRect(Math.round(sx-px),Math.round(sy-px),px*2,px*2);}
          }else{
            const px=Math.max(1,Math.round(zoom*0.12)),rise=f*zoom*0.55;
            const palette=p.res==='wood'?['#b87738','#e2b16b','#80522f']:p.res==='stone'?['#abb2ae','#e0d9c7','#777f7b']:p.res==='farm'?['#91bd48','#d4bd6b','#617d36']:['#9c744b','#dfae60','#76604a'];
            for(let i=0;i<3;i++){
              const side=(i-1),x=sx+side*zoom*(0.24+f*0.23)*(p.dir||1),y=sy-rise+Math.abs(side)*zoom*0.1;
              ctx.fillStyle=palette[i];ctx.fillRect(Math.round(x),Math.round(y),px,px);
            }
          }
          ctx.restore();
        }
      }catch(e){try{ctx.restore();}catch(_){} }
      return r;
    };}
  }catch(e){console.warn('[KB] impact feedback pass',e);}
})();

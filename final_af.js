// KB PASS AF: four-way people motion and action animation states
// Reuses the game's role sprites, gear layers, work poses, combat and death FX.
(function(){
  'use strict';
  try{
    if(window.kbPeopleAnimation)return;
    const clips={
      idle:{frames:8,fps:2,loop:true},walk:{frames:8,fps:12,loop:true},run:{frames:8,fps:20,loop:true},
      chop:{frames:12,fps:14,loop:true},mine:{frames:12,fps:12,loop:true},harvest:{frames:8,fps:10,loop:true},
      build:{frames:12,fps:12,loop:true},repair:{frames:8,fps:10,loop:true},attack:{frames:8,fps:18,loop:false},
      ranged:{frames:8,fps:18,loop:false},hit:{frames:6,fps:12,loop:false},death:{frames:8,fps:9,loop:false}
    };
    const poses=[0,1,2,3,3,2,1,0],workPoses=[0,0,0,0,0,0,0,0,0,0,0,0];
    function faceFrom(dx,dy,old){
      if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<0.0005)return old||'right';
      if(Math.abs(dx)>Math.abs(dy)*1.15)return dx<0?'left':'right';
      if(Math.abs(dy)>Math.abs(dx)*1.15)return dy<0?'up':'down';
      return old|| (dx<0?'left':'right');
    }
    function faceToward(a,b){if(!a||!b)return; a._kbPeopleFace=faceFrom(b.x-a.x,b.y-a.y,a._kbPeopleFace);}
    function facing(e){
      if(!e)return 'right';
      if(e._kbPeopleFrame!==frame){
        const ox=e._kbPeopleX,oy=e._kbPeopleY;
        if(Number.isFinite(ox)&&Number.isFinite(oy))e._kbPeopleFace=faceFrom(e.x-ox,e.y-oy,e._kbPeopleFace);
        if(!e._kbPeopleFace&&e.vx<0)e._kbPeopleFace='left';
        else if(!e._kbPeopleFace&&e.vx>0)e._kbPeopleFace='right';
        e._kbPeopleX=e.x;e._kbPeopleY=e.y;e._kbPeopleFrame=frame;
      }
      return e._kbPeopleFace||'right';
    }
    function actionState(e){
      if(!e)return 'idle';
      if(e.dead)return 'death';
      const hitFrame=e.hitF==null?-99:e.hitF;
      if(e.hit||frame-hitFrame<6)return 'hit';
      const lg=e.lgF==null?-99:e.lgF;
      if(e.lunge||frame-lg<9){const w=e.items&&e.items.weapon;return w&&['bow','crossbow','rifle','laser'].includes(w.k)?'ranged':'attack';}
      const t=e.task||{};
      if(t.type==='gather'&&t.ph===1){if(t.res==='wood')return 'chop';if(t.res==='stone')return 'mine';if(t.res==='farm'||t.res==='forage')return 'harvest';}
      if(t.type==='build')return 'build';
      if(t.type==='repair')return 'repair';
      const moving=typeof isMov==='function'&&isMov(e);
      if(moving){if(t.type==='flee'||t.type==='war'||t.type==='fight'||t.type==='hunt')return 'run';return 'walk';}
      return 'idle';
    }
    function frameData(e){
      const state=actionState(e),clip=clips[state]||clips.idle;
      if(e._kbPeopleState!==state){e._kbPeopleState=state;e._kbPeopleStateStart=frame;}
      const elapsed=Math.max(0,frame-(e._kbPeopleStateStart||0));
      const step=Math.floor(elapsed/(60/clip.fps));
      const index=clip.loop?step%clip.frames:Math.min(clip.frames-1,step);
      let pose=0;
      if(state==='walk'||state==='run')pose=poses[index%poses.length];
      else if(state==='hit')pose=index<2?1:0;
      e._kbPeoplePose=pose;
      return {state,index,pose,frames:clip.frames,facing:facing(e)};
    }
    window.kbPeopleAnimation={clips,state:e=>actionState(e),facing:e=>facing(e),frame:e=>frameData(e),enabled:true};

    // Give human, dwarf and orc base sprites faster key poses while sprinting.
    // The existing sprite set has four body poses; equipment anchors share that pose.
    {const old=entSprite;entSprite=function(e){
      if(window.kbPeopleAnimation.enabled&&e&&e.kind==='human'&&e.tribe&&e.race!=='elf'){
        ensureHereditaryHair(e);
        const d=frameData(e),f=d.state==='walk'?Math.floor((frame+e.id*3)/5)%4:d.state==='run'?Math.floor((frame+e.id*3)/3)%4:d.pose||0;
        e._kbPeoplePose=f;
        return personSprite(e.tribe.era,e.tribe.hue,e.skin,e.sex,f,e.race,e.id%5,e.race==='human'?e.hairColor:null);
      }
      return old.apply(this,arguments);
    };}

    // Keep the existing held-tool animation synchronized with the action clip.
    {const old=toolUse;toolUse=function(e,T,lungeF){
      const u=old.apply(this,arguments);if(!e||!e.task)return u;
      const t=e.task;
      if(t.type==='repair')return {k:'hammer',mode:'work',P:30};
      if(!u)return u;
      if(t.type==='gather'&&t.ph===1){u.P=t.res==='wood'?28:t.res==='stone'?32:36;}
      else if(t.type==='build'){u.P=30;}
      return u;
    };}

    // Match hand and foot anchors to the faster run cycle used by the base sprite.
    {const old=gear;gear=function(e,c,px,py,sc,flip){
      const G=old.apply(this,arguments),f=e&&Number.isFinite(e._kbPeoplePose)?e._kbPeoplePose:null;
      if(f==null||!G||!G.B)return G;
      const B=G.B,dy=B.rigid?0:(f===3?1:0),dyB=B.rigid?0:(f===1?1:0);
      G.f=f;G.hand=G.P(B.hand[0],B.hand[1]+dy);G.handB=G.P(B.handB[0],B.handB[1]+dyB);
      G.foot=B.feet.map((p,i)=>[p[0],p[1]+(B.rigid?0:i===0?(f===1?-1:0):(f===3?-1:0))]);
      return G;
    };}

    // Retain the complete outfit, weapon, shield, and effects as one facing composite.
    // The 90-degree views use a compact pixel scale to keep the game-world footprint stable.
    {const old=drawPersonPx;drawPersonPx=function(e){
      if(!window.kbPeopleAnimation.enabled||!e||e.kind!=='human'||!e.tribe)return old.apply(this,arguments);
      const d=frameData(e),face=d.facing,vx=e.vx,zoomView=zoom;
      e._kbPeoplePose=d.state==='walk'?Math.floor((frame+e.id*3)/5)%4:d.state==='run'?Math.floor((frame+e.id*3)/3)%4:d.pose;
      if(face==='left')e.vx=-1;else e.vx=1;
      const vertical=face==='up'||face==='down';
      if(!vertical){try{return old.apply(this,arguments);}finally{e.vx=vx;}}
      const [sx,sy]=toS(e.x,e.y+0.3),s=pScale(),h=11*s*1.4*(e.adult?1:0.72)*(has(e,'giant')?1.45:1);
      const bob=d.state==='idle'&&zoomView>=3.5?Math.round(Math.sin((frame+e.id*11)*0.06)*Math.min(0.55,zoomView*0.08)):0;
      ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(sx,sy+bob);ctx.rotate(face==='down'?Math.PI/2:-Math.PI/2);ctx.scale(1.48,0.68);ctx.translate(-sx,-sy);
      try{return old.apply(this,arguments);}finally{ctx.restore();e.vx=vx;}
    };}

    // Face the foe before the original strike animation and keep its normal hit logic.
    {const old=attack;attack=function(a,b){faceToward(a,b);return old.apply(this,arguments);};}
  }catch(e){console.warn('[KB] people animation pass',e);}
})();


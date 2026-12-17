// KB PASS AF: native-facing character motion, walk pacing, and idle breathing
// Reuses the game's role sprites, gear layers, work poses, combat and death FX.
(function(){
  'use strict';
  try{
    if(window.kbPeopleAnimation)return;
    const clips={
      idle:{frames:4,fps:2,loop:true},walk:{frames:4,fps:8,loop:true},run:{frames:4,fps:12,loop:true},
      chop:{frames:12,fps:14,loop:true},mine:{frames:12,fps:12,loop:true},harvest:{frames:8,fps:10,loop:true},
      build:{frames:12,fps:12,loop:true},repair:{frames:8,fps:10,loop:true},attack:{frames:8,fps:18,loop:false},
      ranged:{frames:8,fps:18,loop:false},hit:{frames:6,fps:12,loop:false},death:{frames:8,fps:9,loop:false}
    };
    const poses=[0,1,2,3,3,2,1,0];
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
      return {state,index,pose,frames:clip.frames};
    }
    window.kbPeopleAnimation={clips,state:e=>actionState(e),frame:e=>frameData(e),enabled:true};

    // Keep pixel-art steps crisp: use the existing four poses at a slower walk rate,
    // then quicken them slightly for running instead of inventing extra sprite views.
    {const old=animF;animF=function(e){
      if(!window.kbPeopleAnimation.enabled||!e||e.kind!=='human'||!e.tribe)return old.apply(this,arguments);
      const state=actionState(e);
      if(state==='walk'||state==='run'){
        const fps=state==='run'?12:8;
        return Math.floor((frame+e.id*3)/(60/fps))%4;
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

    // Preserve the game's original sprite art and facing; only synchronize existing body/gear poses.
    {const old=drawPersonPx;drawPersonPx=function(e){
      if(!window.kbPeopleAnimation.enabled||!e||e.kind!=='human'||!e.tribe)return old.apply(this,arguments);
      const d=frameData(e);
      e._kbPeoplePose=(d.state==='walk'||d.state==='run')?animF(e):d.pose;
      const ti=typeof tileI==='function'?tileI(e.x,e.y):-1;
      const grounded=ti>=0&&ti<W*H&&height[ti]>=SEA&&!(typeof inBoat==='function'&&inBoat(e));
      if(d.state==='idle'&&grounded&&zoom>=2.5){
        const breath=Math.sin((frame+e.id*23)*Math.PI/90)*Math.min(0.72,zoom*0.12);
        ctx.save();ctx.translate(0,-breath);
        try{return old.apply(this,arguments);}finally{ctx.restore();}
      }
      return old.apply(this,arguments);
    };}
  }catch(e){console.warn('[KB] people animation pass',e);}
})();


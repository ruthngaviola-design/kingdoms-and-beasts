// KB PASS AG: settlement-aware housing demand and house placement
// Keeps the existing population, building, and housing-capacity systems.
(function(){
  'use strict';
  if(window.kbSettlementHousing)return;
  const basePlace=window.placeBuilding;
  const basePlanner=window.planBuilding;
  if(typeof basePlace!=='function')return;
  const livePerson=p=>p&&!p.dead&&p.kind==='human';
  const livingBuilding=b=>b&&!b.dead&&b.tribe;

  function townsFor(T){
    const halls=(buildings||[]).filter(b=>!b.dead&&b.done&&b.type==='hall'&&b.tribe===T);
    if(!halls.length)return [];
    const main=halls.find(h=>h.x===T.hx&&h.y===T.hy)||halls[0];
    const towns=halls.map(h=>({hall:h,pop:0,households:0,homes:0,capacity:0,need:0,main:h===main}));
    const byHall=new Map(towns.map(t=>[t.hall.id,t]));
    const nearest=(x,y)=>{let best=towns[0],dist=Infinity;for(const t of towns){const d=(x-t.hall.x)**2+(y-t.hall.y)**2;if(d<dist){best=t;dist=d;}}return best;};

    const people=(T.members||[]).filter(livePerson),singles=new Map(),couples=new Set();
    for(const p of people){
      let town=byHall.get(p.homeSettlementId);
      if(!town)town=nearest(p.x,p.y);
      town.pop++;
      if(!p.adult)continue;
      const spouse=p.spouse&&livePerson(p.spouse)&&p.spouse.tribe===T?p.spouse:null;
      const kids=(p.children||[]).some(c=>livePerson(c)&&c.tribe===T);
      if(spouse){
        const key=[p.id,spouse.id].sort((a,b)=>a-b).join(':');
        if(!couples.has(key)){couples.add(key);town.households++;}
      }else if(kids)town.households++;
      else singles.set(town,(singles.get(town)||0)+1);
    }
    for(const [town,n] of singles)town.households+=Math.ceil(n/2);
    for(const b of (buildings||[])){
      if(!livingBuilding(b)||b.tribe!==T||b.type!=='house')continue;
      const town=nearest(b.x,b.y);town.homes++;
      const cap=typeof houseCapOf==='function'?houseCapOf(b,T.era):4+Math.floor((T.era||0)/2);
      town.capacity+=Math.max(0,cap||0);
    }
    for(const t of towns){
      const baseCapacity=t.main?8:0;
      const avgHome=4+Math.floor((T.era||0)/2);
      const target=Math.max(Math.ceil(Math.max(0,t.pop+2-baseCapacity)/Math.max(3,avgHome)),Math.ceil(t.households/1.35));
      t.need=Math.max(0,target-t.homes);
      t.room=baseCapacity+t.capacity-t.pop;
    }
    return towns;
  }

  window.placeBuilding=function(T,type){
    if(type!=='house'||!T||T.dead)return basePlace.apply(this,arguments);
    const towns=townsFor(T),priority=towns.filter(t=>t.need>0).sort((a,b)=>b.need-a.need||a.room-b.room);
    if(!priority.length||towns.length<2)return basePlace.apply(this,arguments);
    const hx=T.hx,hy=T.hy;
    try{
      for(const t of priority){
        T.hx=t.hall.x;T.hy=t.hall.y;
        const result=basePlace.apply(this,arguments);
        if(result==='ok'||result==='nores')return result;
      }
      // If a satellite has no buildable ground, preserve the original capital fallback.
      T.hx=hx;T.hy=hy;
      return basePlace.apply(this,arguments);
    }finally{T.hx=hx;T.hy=hy;}
  };
  if(typeof basePlanner==='function')window.planBuilding=function(T){
    if(T&&!T.dead&&!T.fresh&&T.lists&&T.lists.pending.length<1+(T.pop>30?1:0)){
      const towns=townsFor(T);
      if(towns.length>1&&towns.some(t=>t.need>0)){
        const result=window.placeBuilding(T,'house');
        if(result==='ok')return;
      }
    }
    return basePlanner.apply(this,arguments);
  };
  window.kbSettlementHousing={version:1,inspect:T=>T?townsFor(T).map(t=>({hallId:t.hall.id,x:t.hall.x,y:t.hall.y,population:t.pop,households:t.households,homes:t.homes,capacity:Math.round(t.capacity+(t.main?8:0)),need:t.need})):[]};
})();


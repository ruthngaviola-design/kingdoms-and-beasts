// Phase 2: add multiple towns to one kingdom without duplicating its people or polity.
{
  function cityList(T) {
    if (!Array.isArray(T.settlements)) T.settlements = [];
    if (!Number.isFinite(T.settlementSeq)) T.settlementSeq = 0;
    const halls = buildings.filter(b => !b.dead && b.type === 'hall' && b.tribe === T);
    for (const hall of halls) {
      const existing = T.settlements.find(s => s.hallId === hall.id ||
        (s.capital && hall.x === T.hx && hall.y === T.hy));
      if (existing) {
        existing.hallId = hall.id; existing.x = hall.x; existing.y = hall.y;
        continue;
      }
      const capital = hall.x === T.hx && hall.y === T.hy;
      const id = T.id * 10000 + (++T.settlementSeq);
      T.settlements.push({id, name: capital ? T.name : `${T.name} Settlement ${T.settlementSeq}`,
        x: hall.x, y: hall.y, hallId: hall.id, capital, founded: year,
        governorId: 0, residents: 0, loyalty: 60, revoltAt: 0});
    }
    T.settlements = T.settlements.filter(s => halls.some(h => h.id === s.hallId));
    return T.settlements;
  }

  function cityRecord(T, hall, capital) {
    const S = {id: T.id * 10000 + (++T.settlementSeq),
      name: capital ? T.name : `${T.name} Settlement ${T.settlementSeq}`,
      x: hall.x, y: hall.y, hallId: hall.id, capital, founded: year,
      governorId: 0, residents: 0, loyalty: 60, revoltAt: 0};
    hall.cityId = S.id;
    T.settlements.push(S);
    return S;
  }

  const _makeTribe_p2 = makeTribe;
  makeTribe = function() {
    const T = _makeTribe_p2.apply(this, arguments);
    T.settlements = []; T.settlementSeq = 0;
    const hall = [...buildings].reverse().find(b => !b.dead && b.type === 'hall' && b.tribe === T);
    if (hall) cityRecord(T, hall, true);
    return T;
  };

  // Found a town under the existing realm. The residents keep their tribe identity.
  foundSettlement = function(T, x, y) {
    if (!T || T.dead || T.pop < 4) return null;
    const i = tileI(x, y), cities = cityList(T);
    if (i < 0 || i >= W * H || !okBuild(i) ||
        cities.some(S => Math.hypot(S.x - x, S.y - y) < 12)) return null;
    const hall = createBuilding('hall', T, x | 0, y | 0, true);
    const S = cityRecord(T, hall, false);
    if (typeof onLog === 'function')
      onLog(`🏘️ ${T.name} established ${S.name} under the same crown.`, x, y, true);
    return S;
  };

  function cityStep(T) {
    if (!T || T.dead) return;
    const cities = cityList(T);
    if (!cities.length) return;
    const people = T.members.filter(m => !m.dead && m.kind === 'human');
    for (const m of people) {
      let nearest = null, distance = Infinity;
      for (const S of cities) {
        const d = (m.x - S.x) ** 2 + (m.y - S.y) ** 2;
        if (d < distance) { distance = d; nearest = S; }
      }
      if (nearest) m.homeSettlementId = nearest.id;
    }
    for (const S of cities) {
      const residents = people.filter(m => m.homeSettlementId === S.id);
      S.residents = residents.length;
      const avgHappy = residents.length
        ? residents.reduce((n, m) => n + (Number.isFinite(m.happy) ? m.happy : 50), 0) / residents.length
        : 50;
      S.loyalty = Math.max(0, Math.min(100,
        55 + (avgHappy - 50) * 0.45 +
        (T.chief && !T.chief.dead ? 5 : -12) -
        (T.wars.size || 0) * 3 -
        ((T.food || 0) < Math.max(8, T.pop * 1.5) ? 12 : 0)));
      const candidates = residents.filter(m => m.adult && m !== T.chief);
      const governor = candidates.reduce((best, m) =>
        !best || statOf(m, 'int') + statOf(m, 'dip') >
          statOf(best, 'int') + statOf(best, 'dip') ? m : best, null);
      S.governorId = governor ? governor.id : 0;
    }
  }

  function revoltCity(T, S) {
    if (!T || T.dead || !S || S.capital || S.loyalty > 25 ||
        S.residents < 6 || tribes.filter(t => !t.dead).length >= MAXTRIBES) return false;
    const radius = 9;
    const rebels = T.members.filter(m => !m.dead && m.kind === 'human' &&
      m.adult && m !== T.chief &&
      Math.hypot(m.x - S.x, m.y - S.y) <= radius);
    if (rebels.length < 4) return false;
    const NT = makeTribe(S.x, S.y, T.era, T.tech * 0.9);
    NT.race = T.race; NT.known = T.known.slice(); NT.disc = T.disc; NT.gov = T.gov;
    for (const key of ['food', 'wood', 'stone', 'metal']) {
      NT[key] = T[key] * 0.25; T[key] *= 0.75;
    }
    const newHall = buildings.find(b => !b.dead && b.type === 'hall' && b.tribe === NT);
    for (const b of buildings) {
      if (b.dead || b.tribe !== T || b.type === 'hall') continue;
      if (Math.hypot(b.x - S.x, b.y - S.y) <= radius) b.tribe = NT;
    }
    for (const m of rebels) { m.tribe = NT; m.task = null; m.homeSettlementId = 0; }
    T.settlements = cityList(T).filter(city => city.id !== S.id);
    if (newHall && NT.settlements[0]) {
      NT.settlements[0].x = newHall.x; NT.settlements[0].y = newHall.y;
    }
    const leader = rebels.reduce((a, b) =>
      (b.aggr + b.dil) > (a.aggr + a.dil) ? b : a);
    beginReign(NT, leader, 'led the city revolt');
    NT.rel[T.id] = T.rel[NT.id] = -80;
    if (LAWS.wars) declareWar(NT, T);
    onLog(`✊ ${S.name} revolted and founded the ${NT.name}.`, S.x, S.y, true);
    return true;
  }

  const _tick_p2 = tick;
  tick = function() {
    const result = _tick_p2.apply(this, arguments);
    if (tickN % 200 === 0) for (const T of tribes) if (!T.dead) cityStep(T);
    return result;
  };

  const _govRole_p2 = govRole0;
  govRole0 = function(e) {
    if (e && e.tribe && e.kind === 'human' && !e.dead &&
        cityList(e.tribe).some(S => S.governorId === e.id)) return 'governor';
    return _govRole_p2.apply(this, arguments);
  };

  const _settlementHTML_p2 = settlementHTML;
  settlementHTML = function(T) {
    const base = _settlementHTML_p2.apply(this, arguments);
    if (!T || T.dead) return base;
    const rows = cityList(T).map(S => {
      const governor = T.members.find(m => m.id === S.governorId && !m.dead);
      const loyalty = Math.round(S.loyalty || 0);
      return `<div class="row"><span>${S.capital ? '👑 Capital' : '🏘️ ' + esc(S.name)}</span>
        <span>${S.residents || 0} residents · loyalty ${loyalty}${governor ? ' · 🏛️ ' + esc(governor.name) : ''}</span></div>
        <div class="btns"><button data-city-focus="${S.id}">📍 View</button>${!S.capital ?
        `<button data-city-revolt="${S.id}" ${S.loyalty > 25 || S.residents < 6 ?
          'disabled title="Requires low loyalty and six residents"' : ''}>✊ Local revolt</button>` : ''}</div>`;
    }).join('');
    return base + `<details open class="offices"><summary>🏙️ Cities of ${esc(T.name)}</summary>
      <p class="note">Cities share one kingdom, treasury, army and foreign policy. Population, governor and loyalty are tracked locally.</p>${rows}</details>`;
  };

  document.getElementById('insp').addEventListener('click', ev => {
    const view = ev.target.closest('[data-city-focus]');
    const revolt = ev.target.closest('[data-city-revolt]');
    if (!view && !revolt) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    const T = selTribe;
    if (!T || T.dead) return;
    const S = cityList(T).find(city =>
      city.id === +((view || revolt).dataset.cityFocus || (view || revolt).dataset.cityRevolt));
    if (!S) return;
    if (view) { follow = false; centerOnNoZoom(S.x, S.y); }
    else if (!revoltCity(T, S)) toast('This city needs more residents or lower loyalty to revolt.');
    updateInspector(true);
  });

  const settleTool = TOOLS.find(g => g.g === 'Civilization')?.items.find(x => x[0] === 'settle');
  if (settleTool) settleTool[3] = 'Click a nation, then land to add a town within that same kingdom.';
}

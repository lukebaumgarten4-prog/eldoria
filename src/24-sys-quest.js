// =====================================================================
//  ELDORIA · missões (principais, secundárias, contratos da guilda),
//  diário (lore), reputação e descobertas
// =====================================================================
const Quest = (() => {
  const st = () => G.st;
  const Q = () => G.D.QUESTS;
  function start(id) {
    const d = Q()[id]; if (!d) { console.warn('missão desconhecida', id); return; }
    if (st().quests[id]) return;
    st().quests[id] = { stage: 0, done: false, t: st().time | 0, cnt: {} };
    G.notify && G.notify((d.type === 'main' ? 'Missão principal: ' : d.type === 'guild' ? 'Contrato: ' : 'Nova missão: ') + d.n, '#feae34', 'quest');
    G.A && G.A.sfx('confirm');
    G.emit('quest', id);
    onItem();
  }
  function advance(id, stage) {
    const q = st().quests[id], d = Q()[id];
    if (!q || q.done) return;
    q.stage = stage != null ? stage : q.stage + 1;
    q.cnt = {};
    if (d.stages[q.stage]) G.notify && G.notify(d.n + ': ' + stageText(id), '#c9b896', 'quest');
    G.emit('quest', id);
  }
  function complete(id) {
    const q = st().quests[id], d = Q()[id];
    if (!d) return;
    if (!q) st().quests[id] = { stage: 0, done: false, cnt: {} };
    const qq = st().quests[id];
    if (qq.done) return;
    qq.done = true; qq.tEnd = st().time | 0;
    G.notify && G.notify('Missão concluída: ' + d.n, '#63c74d', 'star');
    G.A && G.A.sfx('victory');
    const r = d.rew || {};
    if (r.gold) G.S.Inv.gold(r.gold, true);
    if (r.items) for (const [it, n] of r.items) G.S.Inv.giveNotify(it, n || 1);
    if (r.loot) G.S.Inv.addItem(G.S.Items.gen(r.loot[0] || st().hero.lvl, { rarity: r.loot[1] }), true);
    if (r.rep) for (const f in r.rep) { st().rep[f] = (st().rep[f] | 0) + r.rep[f]; }
    if (r.xp) G.S.Party.giveXP(r.xp, true);
    if (d.type === 'guild') { st().guild.pts += d.gpts || 1; st().guild.done = (st().guild.done | 0) + 1; G.S.Guild && G.S.Guild.checkRank(); }
    if (d.onDone) d.onDone();
    G.emit('quest', id);
    G.S.Save && G.S.Save.auto();
  }
  function fail(id) { const q = st().quests[id]; if (q && !q.done) { q.failed = true; q.done = true; G.notify && G.notify('Missão falhou: ' + Q()[id].n, '#e43b44', 'skull'); } }
  function stageText(id) { const q = st().quests[id], d = Q()[id]; if (!q || !d) return ''; const s = d.stages[q.stage]; if (!s) return ''; const tx = typeof s === 'string' ? s : s.se && G.S.Script.cond(s.se[0]) ? s.se[1] : s.t; const ob = typeof s === 'object' && s.kill ? ' (' + Math.min(q.cnt.k | 0, s.n) + '/' + s.n + ')' : typeof s === 'object' && s.item ? ' (' + Math.min(G.S.Inv.count(s.item), s.n) + '/' + s.n + ')' : ''; return tx + ob; }
  function active(type) { return Object.keys(st().quests).filter((id) => !st().quests[id].done && (!type || Q()[id].type === type)); }
  function done(type) { return Object.keys(st().quests).filter((id) => st().quests[id].done && (!type || Q()[id].type === type)); }
  // contadores de objetivos (matar X, coletar Y)
  function onKill(monId, tags) {
    for (const id of active()) {
      const q = st().quests[id], s = Q()[id].stages[q.stage];
      if (!s || typeof s !== 'object' || !s.kill) continue;
      const ks = Array.isArray(s.kill) ? s.kill : [s.kill];
      if (ks.includes(monId) || (tags && ks.some((k) => tags.includes(k)))) {
        q.cnt.k = (q.cnt.k | 0) + 1;
        if (q.cnt.k >= s.n) { if (s.next === 'done') complete(id); else advance(id); }
        else G.notify && G.notify(Q()[id].n + ': ' + stageText(id), '#c9b896', 'quest');
      }
    }
  }
  function onItem() {
    for (const id of active()) {
      const q = st().quests[id], s = Q()[id].stages[q.stage];
      if (s && typeof s === 'object' && s.item && s.auto && G.S.Inv.count(s.item) >= s.n) { if (s.next === 'done') complete(id); else advance(id); }
    }
  }
  function addLore(id) {
    if (st().lore.includes(id)) return;
    st().lore.push(id);
    const L = G.D.LORE[id];
    G.notify && G.notify('Diário: ' + (L ? L.n : id), '#d68ee8', 'book');
  }
  // descobrir lugar (XP de exploração)
  function discover(mapId) {
    const W = st().world;
    if (W.visited[mapId]) return false;
    W.visited[mapId] = 1;
    const m = G.D.MAPS[mapId];
    if (m && m.discXP) { G.notify && G.notify('Local descoberto: ' + m.name, '#5fd3c7', 'map'); G.S.Party.giveXP(m.discXP, true); }
    return true;
  }
  G.on('item', onItem);
  return { start, advance, complete, fail, stageText, active, done, onKill, onItem, addLore, discover };
})();
G.S.Quest = Quest;
G.D.LORE = G.D.LORE || {};

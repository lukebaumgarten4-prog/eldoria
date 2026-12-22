// =====================================================================
//  ELDORIA · party — recrutamento, membros ativos (máx. 4), XP, descanso
// =====================================================================
const Party = (() => {
  const MAX = 4;
  const st = () => G.st;
  function get(id) { return id === 'hero' ? st().hero : st().comps[id]; }
  function members() { return st().party.map(get).filter(Boolean); }
  function reserve() { return Object.keys(st().comps).filter((id) => !st().party.includes(id)).map(get); }
  function all() { return [st().hero].concat(Object.values(st().comps)); }
  function recruit(id, silent) {
    if (st().comps[id]) return st().comps[id];
    const D = G.D.COMPS[id];
    if (!D) throw new Error('companheiro desconhecido ' + id);
    const lvl = Math.max(D.lvl || 1, st().hero.lvl - 1);
    const c = G.S.Char.create(D.cls, { id, name: D.n, comp: id, g: D.g, look: D.look, attrs: D.attrs, extra: [D.unique], build: D.build });
    c.aff = 0;
    for (let l = 2; l <= lvl; l++) G.S.Char.levelUp(c, true);
    autoBuild(c);
    if (D.eq) for (const s in D.eq) { const v = D.eq[s]; c.eq[s] = v ? G.S.Items.make(v[0], { lvl: Math.max(1, lvl), rar: v[1] || 'incomum' }) : null; }
    G.S.Char.full(c);
    st().comps[id] = c;
    if (st().party.length < MAX) st().party.push(id);
    if (!silent) { G.notify && G.notify(D.n + ' (' + G.S.Char.className(c) + ') entrou para o grupo!', '#feae34', 'party'); G.A && G.A.sfx('levelup'); }
    G.emit('recruit', id);
    return c;
  }
  function autoBuild(c) {
    const D = c.comp && G.D.COMPS[c.comp];
    const b = (D && D.build) || {};
    G.S.Tree.autoAttrs(c, b.attrs || [G.D.CLASSES[c.cls].cast || 'for', 'con', 'des']);
    G.S.Tree.autoSpend(c, b.tree || []);
  }
  function setActive(id, on) {
    if (id === 'hero') return false;
    const p = st().party;
    if (on) { if (p.includes(id) || p.length >= MAX) return false; p.push(id); return true; }
    const i = p.indexOf(id); if (i < 0) return false; p.splice(i, 1); return true;
  }
  function move(id, d) { const p = st().party, i = p.indexOf(id); const j = i + d; if (i <= 0 || j <= 0 || j >= p.length) return; p[i] = p[j]; p[j] = id; }
  // XP: membros ativos recebem tudo; reservas recebem 75%
  function giveXP(n, notify) {
    n = Math.round(n);
    if (n <= 0) return [];
    const res = [];
    for (const c of all()) {
      const active = st().party.includes(c.id);
      const ups = G.S.Char.gainXP(c, active ? n : n * 0.75);
      if (ups.length) {
        if (c.comp && G.settings.autoComp) autoBuild(c);
        res.push({ c, ups });
      }
    }
    if (notify) G.notify && G.notify('+' + n + ' XP', '#5fb4e8', 'star');
    for (const r of res) { const last = r.ups[r.ups.length - 1]; G.notify && G.notify(r.c.name + ' subiu para o nível ' + last.lvl + '!', '#fee761', 'up'); for (const u of r.ups) for (const id of u.learned) if (G.D.SK[id]) G.notify(r.c.name + ' aprendeu ' + G.D.SK[id].n + '!', '#63c74d', G.D.SK[id].ic); }
    if (res.length) { G.A && G.A.sfx('levelup'); G.emit('levelup', res); }
    return res;
  }
  function restAll() { for (const c of all()) G.S.Char.full(c); }
  function afterBattle() {
    for (const c of all()) {
      const s = G.S.Char.stats(c);
      if (c.ko) { c.ko = false; c.hp = 1; }
      if (s.resKind === 'mana') c.mp = Math.min(s.maxRes, c.mp + Math.ceil(s.maxRes * (0.15 + (s.M.afterRes || 0))));
    }
  }
  function alive() { return members().filter((c) => !c.ko && c.hp > 0); }
  return { MAX, get, members, reserve, all, recruit, setActive, move, giveXP, restAll, afterBattle, alive, autoBuild };
})();
G.S.Party = Party;

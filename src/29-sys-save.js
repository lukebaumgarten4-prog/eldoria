// =====================================================================
//  ELDORIA · novo jogo, salvamento (3 espaços + automático) e guilda
// =====================================================================
const Game = (() => {
  // o: { name (apelido), look (aparência) }; sem eles, vale o nome e a aparência da classe
  function newHero(cls, attrs, o) {
    o = o || {};
    const hero = G.S.Char.create(cls, { id: 'hero', isHero: true, attrs, g: o.g, name: G.S.Look.nick(o.name), look: o.look ? G.S.Look.clean(o.look, cls) : null });
    hero.attrs0 = Object.assign({}, hero.attrs);
    return hero;
  }
  // estado de um jogo que acabou de começar (história ou online)
  function blank(hero) {
    return {
      v: 1, hero, comps: {}, party: ['hero'], gold: 60, inv: [], flags: {}, quests: {}, lore: [], rep: {},
      world: { map: 'pedra_clara', x: 0, y: 0, dir: 0, visited: {}, chests: {}, killed: {}, ents: {}, lastTown: null, towns: {} },
      guild: { rank: 0, pts: 0, done: 0, board: {}, defs: {} },
      time: 0, stats: { kills: 0, battles: 0, steps: 0, deaths: 0, wins: 0 },
    };
  }
  function newGame(cls, attrs, o) {
    G.RNG.seed((Date.now() ^ 0x9e3779b9) >>> 0);
    G.st = blank(newHero(cls, attrs, o));
    const st = G.D.CLASSES[cls].start;
    for (const [id, n] of st.items || []) G.S.Inv.add(id, n);
    G.S.Inv.add('racao', 2);
    const sp = G.D.MAPS.pedra_clara.start;
    G.st.world.x = sp[0]; G.st.world.y = sp[1]; G.st.world.dir = sp[2] || 0;
    return G.st;
  }
  return { newGame, newHero, blank };
})();
G.S.Game = Game;

const Save = (() => {
  const KEY = 'eldoria.save.';
  const mem = {}; // reserva se o navegador não permitir localStorage
  let warned = false;
  function lsGet(k) { try { const v = localStorage.getItem(k); if (v != null) return v; } catch (e) {} return mem[k] || null; }
  function lsDel(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} }
  function lsSet(k, v) { mem[k] = v; try { localStorage.setItem(k, v); return true; } catch (e) { if (!warned) { warned = true; G.notify && G.notify('Este navegador bloqueou o salvamento permanente; o progresso fica só nesta sessão.', '#e43b44'); } return false; } }
  function meta() {
    const s = G.st, m = G.D.MAPS[s.world.map];
    return { cls: s.hero.cls, nome: s.hero.name, g: s.hero.g, look: s.hero.look, lvl: s.hero.lvl, place: m ? m.name : '?', time: Math.floor(s.time), party: s.party.map((id) => (id === 'hero' ? s.hero.cls : s.comps[id] ? s.comps[id].name : id)), gold: s.gold, quest: mainQuestText() };
  }
  function mainQuestText() { const a = G.S.Quest.active('main'); return a.length ? G.D.QUESTS[a[0]].n : ''; }
  function write(slot) {
    if (!G.st) return false;
    if (G.st.online) return G.S.Online.write(); // o personagem online tem o espaço dele; os da história ficam intocados
    if (G.SC.explore && G.SC.explore.syncWorld) G.SC.explore.syncWorld();
    const data = { v: 1, at: Date.now(), meta: meta(), st: G.st };
    const ok = lsSet(KEY + slot, JSON.stringify(data));
    return ok || true;
  }
  function read(slot) { const s = lsGet(KEY + slot); if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }
  function list() { return ['auto', '1', '2', '3'].map((k) => ({ slot: k, data: read(k) })); }
  function load(slot) {
    const d = read(slot); if (!d || !d.st) return false;
    G.st = d.st;
    migrate(G.st);
    return true;
  }
  function migrate(s) {
    s.hero.g = s.hero.g === 'f' ? 'f' : 'm'; s.hero.look = G.S.Look.clean(s.hero.look, s.hero.cls);
    s.world.towns = s.world.towns || {}; s.guild = s.guild || { rank: 0, pts: 0, done: 0, board: {}, defs: {} };
    s.stats = s.stats || { kills: 0, battles: 0, steps: 0, deaths: 0, wins: 0 };
    for (const id in s.guild.defs) G.D.QUESTS[id] = Object.assign({}, s.guild.defs[id]);
  }
  let lastAuto = 0;
  function auto(force) {
    if (!G.st || G.inBattle) return;
    const now = performance.now();
    if (!force && now - lastAuto < 4000) return;
    if (G.st.online && !G.S.Online.slot) return;
    lastAuto = now;
    write('auto');
    G.showSaveIcon && G.showSaveIcon();
  }
  function any() { return list().some((s) => s.data); }
  function latest() { let best = null; for (const s of list()) if (s.data && (!best || s.data.at > best.data.at)) best = s; return best; }
  return { write, read, list, load, auto, any, latest, migrate, lsGet, lsSet, lsDel };
})();
G.S.Save = Save;

// ---------------- guilda: patentes e contratos repetíveis ----------------
const Guild = (() => {
  const RANKS = [{ n: 'Bronze', pts: 0, c: '#b86f50' }, { n: 'Prata', pts: 5, c: '#c0cbdc' }, { n: 'Ouro', pts: 14, c: '#feae34' }, { n: 'Platina', pts: 28, c: '#5fd3c7' }, { n: 'Adamantina', pts: 48, c: '#d68ee8' }];
  function rank() { return RANKS[G.st.guild.rank]; }
  function checkRank() {
    const g = G.st.guild;
    while (g.rank < RANKS.length - 1 && g.pts >= RANKS[g.rank + 1].pts) {
      g.rank++;
      G.notify && G.notify('Patente da Guilda: ' + RANKS[g.rank].n + '!', RANKS[g.rank].c, 'flag');
      G.S.Inv.gold(100 * g.rank, true);
      G.S.Inv.addItem(G.S.Items.gen(G.st.hero.lvl + 1, { rarity: g.rank >= 3 ? 'epico' : 'raro', boost: 2 }), true);
    }
  }
  // gera (ou devolve) os 3 contratos do quadro de uma cidade
  function board(town) {
    const g = G.st.guild;
    const nomes = new Set(); // o quadro nunca mostra dois contratos iguais
    const cur = (g.board[town] || []).filter((id) => { const d = G.D.QUESTS[id], q = G.st.quests[id]; if (!d || (q && q.done) || (!q && nomes.has(d.n))) return false; nomes.add(d.n); return true; });
    const nv = G.st.hero.lvl; // min/max: faixa de nível de quem pode receber o contrato
    const tpl = G.D.CONTRACTS.filter((c) => c.town === town && (c.rank || 0) <= g.rank && nv >= (c.min || 0) && nv <= (c.max || 99));
    while (cur.length < 3) {
      const livres = tpl.filter((c) => !nomes.has(c.t)); if (!livres.length) break;
      const t = livres[Math.floor(G.RNG.f() * livres.length)]; nomes.add(t.t);
      const id = 'ct_' + uid('');
      const n = G.RNG.int(t.n[0], t.n[1]);
      const lvl = t.lvl + Math.floor(g.rank / 2);
      const def = { n: t.t, type: 'guild', lvl, town, gpts: t.pts || 1, d: t.d.replace('{n}', n), stages: [t.kind === 'kill' ? { t: t.obj.replace('{n}', n), kill: t.mon, n, next: 'turnin' } : { t: t.obj.replace('{n}', n), item: t.item, n, next: 'turnin' }, { t: 'Volte ao quadro da guilda em ' + G.D.MAPS[town].name + '.' }], rew: { gold: Math.round((t.gold || 30) * n * (1 + g.rank * 0.25)), xp: Math.round((t.xp || 25) * n * (1 + g.rank * 0.2)) }, tpl: t.id, kind: t.kind, item: t.item, cnt: n };
      // quando atinge o objetivo de matar, passa para "entregar"
      def.stages[0].next = undefined;
      G.D.QUESTS[id] = def; g.defs[id] = def;
      cur.push(id);
    }
    g.board[town] = cur;
    return cur;
  }
  function canTurnIn(id) {
    const q = G.st.quests[id], d = G.D.QUESTS[id];
    if (!q || q.done) return false;
    if (d.kind === 'item') return G.S.Inv.count(d.item) >= d.cnt;
    return q.stage >= 1;
  }
  function turnIn(id) {
    const d = G.D.QUESTS[id];
    if (!canTurnIn(id)) return false;
    if (d.kind === 'item') G.S.Inv.remove(d.item, d.cnt);
    G.S.Quest.complete(id);
    const town = d.town;
    G.st.guild.board[town] = (G.st.guild.board[town] || []).filter((x) => x !== id);
    return true;
  }
  return { RANKS, rank, checkRank, board, canTurnIn, turnIn };
})();
G.S.Guild = Guild;

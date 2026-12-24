// =====================================================================
//  ELDORIA · modo online — personagens próprios e regras do mundo comum
//  Os heróis online moram em 3 espaços só deles (eldoria.online.1..3). Do 4 em
//  diante são os que vieram de outro aparelho pela conta, sem espaço livre.
//  Um herói da história pode servir de modelo na criação; depois disso
//  os dois não têm mais ligação: níveis, itens e ouro são separados, e
//  nada feito aqui grava nos saves da história (nem o contrário).
// =====================================================================
const Online = (() => {
  const KEY = 'eldoria.online.', SLOTS = ['1', '2', '3'], HUB = 'on_bastiao';
  let atual = null; // espaço em uso
  const ls = () => G.S.Save;
  const ativo = () => !!(G.st && G.st.online);
  const copia = (o) => JSON.parse(JSON.stringify(o));
  // o "dia" do mundo online vira às 6 h da manhã (horário de Brasília): masmorras, baús e alavancas voltam
  const diaDe = (ms) => Math.floor((ms - 9 * 3600e3) / 864e5);
  const dia = () => diaDe(G.S.Net.agora());
  // quanto falta para o dia virar, em ms
  const resta = () => { const a = G.S.Net.agora(); return (dia() + 1) * 864e5 + 9 * 3600e3 - a; };

  // ------------------------------------------------------------ nascer
  // aberto: 1 no mundo aberto (28-sys-aberto.js); sem isso, o mundo do Bastião da Fenda
  function nasce(hero, aberto) {
    const st = G.S.Game.blank(hero);
    st.online = 1; st.gold = 80;
    st.on = { dia: 0, fenda: 0, melhor: 0, vias: {}, chefes: {}, mortos: {}, mudos: {}, chao: {} };
    if (aberto) { st.on.ab = 1; st.on.cid = 0; }
    G.st = st; aoRefugio();
    return st;
  }
  function kit(cls) {
    for (const [id, n] of G.D.CLASSES[cls].start.items || []) G.S.Inv.add(id, n);
    G.S.Inv.add('pocao', 3); G.S.Inv.add('racao', 2); G.S.Inv.add('pergaminho_retorno', 2);
  }
  // personagem criado do zero
  function create(slot, cls, attrs, o) {
    G.RNG.seed((Date.now() ^ 0x5bd1e995) >>> 0);
    nasce(G.S.Game.newHero(cls, attrs, o), o && o.aberto);
    kit(cls); ls().abreTrecho();
    atual = slot; write();
    return G.st;
  }
  // herói da história como modelo.
  //   'zero'  → mesmo nome, classe e aparência, começando no nível 1
  //   'copia' → também o nível, a árvore, os itens e o ouro que ele tem agora
  function fromStory(slot, save, modo, aberto) {
    const d = ls().read(save); if (!d || !d.st || d.st.online) return null;
    const h = d.st.hero;
    if (!h || !G.D.CLASSES[h.cls]) return null;
    G.RNG.seed((Date.now() ^ 0x5bd1e995) >>> 0);
    const g = h.g === 'f' ? 'f' : 'm';
    if (modo === 'copia') {
      const n = copia(h);
      n.id = 'hero'; n.g = g; n.ko = false; n.look = G.S.Look.clean(n.look, n.cls);
      nasce(n, aberto);
      G.st.gold = Math.max(0, Math.floor(d.st.gold) || 0);
      G.st.inv = copia(d.st.inv || []).filter((e) => { const b = G.D.ITEMS[e.id]; return b && b.slot !== 'quest'; });
      if (!G.S.Inv.count('pergaminho_retorno')) G.S.Inv.add('pergaminho_retorno', 2);
      G.S.Char.full(n);
    } else {
      const n = G.S.Game.newHero(h.cls, h.attrs0 || null, { name: G.S.Char.semApelido(h) ? '' : h.name, look: h.look, g });
      nasce(n, aberto);
      kit(h.cls);
    }
    ls().abreTrecho(); atual = slot; write();
    return G.st;
  }

  // ------------------------------------------------------------ salvar
  function meta() {
    const s = G.st, m = G.D.MAPS[s.world.map], Ab = G.S.Aberto, w = s.world;
    return { cls: s.hero.cls, nome: s.hero.name, g: s.hero.g, look: s.hero.look, lvl: s.hero.lvl, place: w.map === Ab.ID ? Ab.nome(Ab.codigo(w.x, w.y)) : m ? m.name : casa().n, ab: s.on.ab ? 1 : 0, time: Math.floor(s.time), gold: s.gold, fenda: s.on.melhor | 0 };
  }
  function write() {
    if (!ativo() || !atual) return false;
    if (G.SC.explore && G.SC.explore.syncWorld && G.scene && G.scene.has(G.SC.explore)) G.SC.explore.syncWorld();
    ls().anota();
    ls().grava(KEY + atual, { v: 1, at: Date.now(), meta: meta(), st: G.st });
    return true;
  }
  function read(slot) { const d = ls().abreOuAntes(KEY + slot); return d && d.st.online ? d : null; }
  const espacos = () => SLOTS.concat(['4', '5', '6', '7', '8', '9'].filter((k) => ls().lsGet(KEY + k)));
  const list = () => espacos().map((k) => ({ slot: k, data: read(k) })).filter((s) => s.data || SLOTS.includes(s.slot));
  function erase(slot) { ls().lsDel(KEY + slot); ls().lsDel(KEY + slot + ls().ANTES); if (atual === slot) atual = null; }
  // coloca o personagem do espaço em jogo
  function enter(slot) {
    const d = read(slot); if (!d) return false;
    G.st = d.st; atual = slot;
    ls().migrate(G.st); ls().abreTrecho();
    G.st.on = Object.assign({ dia: 0, fenda: 0, melhor: 0, vias: {}, chefes: {}, mortos: {}, mudos: {}, chao: {} }, G.st.on);
    const tinha = Object.keys(G.st.on.chao || {}).length; G.S.Chao.devolve();
    G.st.party = ['hero']; G.st.comps = {};
    if (G.st.hero.ko || !(G.st.hero.hp > 0)) G.S.Char.full(G.st.hero);
    virada();
    if (G.st.on.trem) G.S.Aberto.desembarca(); // fechou o jogo dentro do trem: acorda na estação de chegada
    if (!G.D.MAPS[G.st.world.map]) aoRefugio();
    if (tinha) write();
    if (ls().aoAbrir) ls().aoAbrir();
    return true;
  }
  // alguém confirmou que levou uma coisa que este personagem deixou no chão pouco antes de sair do mundo
  function levaram(slot, id) {
    const d = read(slot), L = d && d.st.on && d.st.on.chao; if (!L || !L[id] || slot === atual) return;
    delete L[id]; ls().grava(KEY + slot, d);
  }
  function leave(semGravar) { if (!semGravar) write(); atual = null; G.st = null; }

  // ------------------------------------------------------------ regras do mundo
  // novo dia: o mundo volta ao começo (o personagem não perde nada)
  function virada() {
    const st = G.st, h = dia();
    if (st.on.dia === h) return false;
    const primeira = !st.on.dia;
    st.on.dia = h;
    st.world.chests = {}; st.world.ents = {}; st.world.killed = {}; st.on.mortos = {};
    for (const f in st.flags) if (f.startsWith('dg_')) delete st.flags[f];
    for (const id in st.world.visited) if (G.S.Dungeon.RE.test(id)) delete st.world.visited[id];
    for (const c in st.guild.board) st.guild.board[c] = st.guild.board[c].filter((id) => st.quests[id]); // contratos novos no quadro; os aceitos ficam
    G.S.Dungeon.limpa(h);
    // quem parou numa masmorra acorda na entrada dela
    const D = G.S.Dungeon && G.S.Dungeon.le(st.world.map);
    if (D && D.dia !== h) { const e = G.S.Dungeon.entrada(D.tema); Object.assign(st.world, { map: e.map, x: e.x, y: e.y, dir: 0 }); }
    return !primeira;
  }
  // para onde se volta: o Bastião ou, no mundo aberto, a última cidade
  function casa() { if (G.st && G.st.on && G.st.on.ab) return G.S.Aberto.casa(); const s = G.D.MAPS[HUB].start; return { map: HUB, x: s[0], y: s[1], dir: s[2] || 0, n: G.D.MAPS[HUB].name }; }
  function aoRefugio() { const c = casa(); Object.assign(G.st.world, { map: c.map, x: c.x, y: c.y, dir: c.dir }); }
  // caiu em batalha: volta para lá com a vida cheia e perde um pouco de ouro
  function derrota() {
    const st = G.st, perde = Math.min(Math.floor(st.gold * 0.1), 40 * st.hero.lvl);
    st.gold -= perde;
    G.S.Char.full(st.hero);
    return perde;
  }
  // ------------------------------------------------------------ monstros vencidos (voltam depois de um tempo)
  const chaveMon = (mapa, id) => mapa + ':' + id;
  const morto = (mapa, id) => Math.max(0, (G.st.on.mortos[chaveMon(mapa, id)] || 0) - G.S.Net.agora());
  function marcaMorto(mapa, s) {
    const m = G.st.on.mortos, a = G.S.Net.agora();
    for (const k in m) if (m[k] < a) delete m[k];
    return (m[chaveMon(mapa, s.id)] = Math.round(a + (s.volta || 180) * 1000));
  }
  // fim de uma luta ganha: o que muda no mundo de quem lutou. Devolve o prêmio do dia, se houver
  function venceu(mapa, s) {
    marcaMorto(mapa, s);
    if (s.passa) G.st.flags[s.passa] = 1;
    if (s.premio) G.st.flags[s.premio] = 1;
    if (!s.boss) return null;
    const D = G.S.Dungeon.le(mapa), nv = s.group[0][1];
    if (D && D.fenda) {
      G.st.on.fenda = Math.max(G.st.on.fenda | 0, D.andar);
      const q = G.st.quests.eco5; if (q && !q.done && q.stage === 0) G.S.Quest.advance('eco5');
    }
    return chefeCaiu(D ? D.tema + (D.fenda ? 'f' + D.andar : '') : chaveMon(mapa, s.id), nv);
  }
  // ------------------------------------------------------------ a Fenda Infinita
  function chegou(mapa) { const D = G.S.Dungeon.le(mapa); if (D && D.fenda && D.andar > (G.st.on.melhor | 0)) { G.st.on.melhor = D.andar; return true; } return false; }
  function escolheFenda(tema) {
    tema = tema || 'fx';
    let ops = [1]; for (let a = 6; a <= (G.st.on.fenda | 0) + 1; a += 5) ops.push(a);
    if (ops.length > 5) ops = [1].concat(ops.slice(-4));
    const desce = (a) => { const m = G.S.Dungeon.garante(G.S.Dungeon.id(tema, a, dia())); G.emit('scriptWarp', { map: m.id, x: m.start[0], y: m.start[1], dir: 0 }); };
    return { wait: { t: 'choice', o: {}, opts: ops.map((a) => ({ label: 'Descer ao andar ' + a + ' (nível ' + G.S.Dungeon.nivel({ fenda: true, andar: a, tema }) + ')', go: [['fn', () => { desce(a); }]] })).concat([{ label: 'Ainda não.', go: [['end']] }]) } };
  }
  // monstros muito acima do nível dão menos experiência (quem é carregado por um amigo não pula o jogo)
  function xpJusto(xp, nvMonstro) { const d = nvMonstro - G.st.hero.lvl - 4; return Math.round(xp * (G.st.on.ab ? G.S.Aberto.RITMO : 1) * (d > 0 ? Math.max(0.2, 1 - 0.13 * d) : 1)); }
  // primeira vitória do dia contra cada chefe rende um prêmio extra
  function chefeCaiu(id, lvl) {
    const c = G.st.on.chefes, h = dia();
    if (c[id] === h) return null;
    c[id] = h;
    return G.S.Items.gen(Math.min(20, lvl), { rarity: G.RNG.chance(lvl >= 10 ? 0.4 : 0.2) ? 'epico' : 'raro', boost: 2, cls: G.st.hero.cls });
  }
  return { morto, marcaMorto, venceu, chegou, escolheFenda, KEY, SLOTS, HUB, ativo, create, fromStory, write, read, list, erase, enter, leave, levaram, virada, casa, aoBastiao: aoRefugio, derrota, xpJusto, chefeCaiu, dia, diaDe, resta, get slot() { return atual; } };
})();
G.S.Online = Online;

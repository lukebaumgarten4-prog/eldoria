// =====================================================================
//  ELDORIA · novo jogo, salvamento (3 espaços + automático + guardados) e guilda
// =====================================================================
const Game = (() => {
  // o: { name (apelido), look (aparência) }; sem eles, vale o nome e a aparência da classe
  function newHero(cls, attrs, o) {
    o = o || {};
    const hero = G.S.Char.create(cls, { id: 'hero', isHero: true, attrs, g: o.g, name: G.S.Look.nick(o.name), look: o.look ? G.S.Look.clean(o.look, cls) : null });
    hero.attrs0 = Object.assign({}, hero.attrs);
    return hero;
  }
  // estado de um jogo que acabou de começar (história ou online). av: o número desta aventura, que a segue para sempre; li: a linhagem (Save.anota)
  const novoAv = () => (Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 8)).slice(0, 10);
  function blank(hero) {
    return {
      v: 1, av: novoAv(), li: { a: 1 }, hero, comps: {}, party: ['hero'], gold: 60, inv: [], flags: {}, quests: {}, lore: [], rep: {},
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
    G.S.Save.visto(); G.S.Save.abreTrecho();
    return G.st;
  }
  return { newGame, newHero, blank, novoAv };
})();
G.S.Game = Game;

const Save = (() => {
  const KEY = 'eldoria.save.';
  const mem = {}; // reserva do que o navegador não deixou gravar
  let warned = false;
  function lsGet(k) { if (mem[k] != null) return mem[k]; try { return localStorage.getItem(k); } catch (e) { return null; } }
  const avisa = (k) => { if (Save.aoGravar && DE_JOGO.test(k)) Save.aoGravar(k); }; // a conta (31-conta.js) leva para fora deste aparelho o que mudou
  const DE_JOGO = /^eldoria\.(save|online)\.(auto|[1-9]|g[0-9a-z]+)$/;
  function lsDel(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} avisa(k); }
  function lsSet(k, v) { let foi = true; try { localStorage.setItem(k, v); delete mem[k]; } catch (e) { mem[k] = v; foi = false; if (!warned) { warned = true; G.notify && G.notify('Este navegador bloqueou o salvamento permanente; o progresso fica só nesta sessão.', '#e43b44'); } } avisa(k); return foi; }
  // guardou de verdade? Num navegador que não deixa guardar nada, tudo vale só até fechar a página, e aí a memória basta
  const semDisco = () => { try { localStorage.setItem('eldoria.teste', '1'); localStorage.removeItem('eldoria.teste'); return false; } catch (e) { return true; } };
  // soDisco: se não coube, tudo fica como estava
  const guardou = (k, v, soDisco) => { if (lsSet(k, v) || semDisco()) return true; if (soDisco) delete mem[k]; return false; };
  function chaves(pre) { const l = new Set(Object.keys(mem)); try { for (let i = 0; i < localStorage.length; i++) l.add(localStorage.key(i)); } catch (e) {} return [...l].filter((k) => k.startsWith(pre) && DE_JOGO.test(k) && lsGet(k) != null).sort(); }
  // Além do salvamento automático fica guardado o de uns minutos antes, ou do mapa anterior. Se um se estragar, vale o outro:
  // um arquivo ruim nunca deixa a pessoa sem a aventura.
  const ANTES = '.antes', IDADE = 8 * 60e3;
  const serve = (d) => { const s = d && d.st, h = s && s.hero; return !!(h && G.D.CLASSES[h.cls] && s.world && Array.isArray(s.party) && Array.isArray(s.inv)); };
  function deTexto(s) { try { const d = JSON.parse(s); return serve(d) ? d : null; } catch (e) { return null; } }
  function abre(k) { const s = lsGet(k); return s ? deTexto(s) : null; }
  function grava(k, d, soDisco) {
    const a = abre(k), b = a && abre(k + ANTES);
    if (a && (!b || !(a.at - b.at < IDADE) || a.st.world.map !== d.st.world.map || a.st.hero.cls !== b.st.hero.cls)) lsSet(k + ANTES, lsGet(k));
    return guardou(k, JSON.stringify(d), soDisco);
  }
  const abreOuAntes = (k) => abre(k) || abre(k + ANTES);
  // ---------- uma gravação automática por aventura ----------
  // O espaço automático é da aventura de agora. Quando outra ocupa o lugar dela, a anterior não some: vai para os Guardados, que
  // aparecem embaixo dos espaços em "Continuar". Os ids: g<av> é a última gravação de uma aventura; g<av>r<marca> é uma cópia que
  // seguiu por outro caminho. Um guardado só sai de lá se a pessoa apagar, ou quando o automático já contém tudo o que há nele.
  // A linhagem de uma gravação diz de onde ela veio. Cada vez que um jogo é aberto começa um trecho novo, que conta as mudanças
  // gravadas dali em diante (só andar não conta). Se uma gravação tem todos os trechos de outra, tão longe ou mais, ela é continuação
  // da outra; se cada uma tem algum que falta na outra, são dois caminhos da mesma aventura. Quem volta a um salvamento antigo e segue
  // dali troca um caminho por outro de propósito: o novo herda os trechos do trocado, e assim nenhum aparelho guarda cópia do que não se quis.
  const marca = (t) => { let a = 0x811c9dc5, b = 0x1000193; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995) ^ (b >>> 15); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  const feito = (st) => marca(JSON.stringify(Object.assign({}, st, { time: 0, li: 0 })));
  const parado = (st) => feito(Object.assign({}, st, { stats: Object.assign({}, st.stats, { steps: 0 }), world: Object.assign({}, st.world, { x: 0, y: 0, dir: 0 }) }));
  const velha = () => ({ ['v' + Math.random().toString(36).slice(2, 8)]: 1 }); // de antes de haver linhagem: não dá para saber, então vale como um caminho só dela
  let dono = null, trecho = '', ultimo = '', tAnota = 0;
  function abreTrecho() { dono = G.st; trecho = 't' + Math.random().toString(36).slice(2, 7); ultimo = parado(G.st); tAnota = Date.now(); }
  // antes de cada gravação do jogo aberto. Mudança que ninguém provocou (Save.gente responde) espera a próxima
  function anota() {
    if (dono !== G.st) abreTrecho();
    const p = parado(G.st); if (p === ultimo || (Save.gente && !Save.gente(tAnota))) return;
    G.st.li[trecho] = (G.st.li[trecho] | 0) + 1; ultimo = p; tAnota = Date.now();
  }
  // a gravação d já contém tudo o que há em v
  const tem = (d, v) => { const a = d.st.li || {}, b = v.st.li || {}, l = Object.keys(b); return d.st.av === v.st.av && l.length > 0 && l.every((k) => a[k] >= b[k]); };
  const contido = (d, menos) => chaves(KEY).some((k) => { const o = k !== menos && abre(k); return o && tem(o, d); }); // algum espaço da história já contém d?
  // Quanto já se fez, para escolher entre dois caminhos. O relógio não serve: ele anda mesmo com o jogo parado
  function esforco(s) { const t = s.stats || {}; let q = 0; for (const k in s.quests || {}) q += s.quests[k] && s.quests[k].done ? 3 : 1; return (t.steps | 0) + 60 * (t.battles | 0) + 100 * (q + (s.hero.lvl | 0)); }
  // cópia separada de uma gravação; devolve o espaço dela, ou '' se não coube
  const nomeCopia = (d) => 'g' + d.st.av + 'r' + feito(d.st);
  function separa(d) { const s = nomeCopia(d); return guardou(KEY + s, JSON.stringify(d), true) ? s : ''; }
  // Chamada antes de 'novo' ocupar o automático. Devolve o espaço da cópia, 'ja' se ela não faz falta, ou '' se não houve lugar.
  // cuida: vale também para outro caminho da mesma aventura (sem isso, voltar a um salvamento dela é decisão de quem joga, como sempre foi)
  function guardaAuto(novo, cuida) {
    const v = abre(KEY + 'auto'), mesma = v && v.st.av === novo.st.av; if (!v || (mesma && !cuida)) return 'ja';
    if (!cuida && v.st.time < 120 && esforco(v.st) < 400) return 'ja'; // mal tinha começado
    if (tem(novo, v) || contido(v, KEY + 'auto')) return 'ja';
    const s = 'g' + v.st.av, g = abre(KEY + s);
    return mesma || (g && !tem(v, g)) ? separa(v) : guardou(KEY + s, JSON.stringify(v), true) ? s : '';
  }
  // o automático acabou de ser gravado: as cópias desta aventura que ele já contém não servem mais
  function limpaGuardado(novo) { for (const k of chaves(KEY + 'g' + novo.st.av)) { const g = abre(k); if (g && tem(novo, g)) lsDel(k); } }
  // o automático é de outra aba ou de outro aparelho: o que só existe na tela desta página vai para um guardado dela, sempre o mesmo
  function aparte(d) {
    if (contido(d)) return true;
    const a = abre(KEY + 'auto'), k = KEY + 'g' + d.st.av, g = abre(k);
    return guardou((a && a.st.av === d.st.av) || (g && !tem(d, g)) ? k + 'r' + trecho : k, JSON.stringify(d));
  }
  // continuar um guardado: ele vira o automático, e o que estava lá vai para os Guardados
  function traz(slot) {
    const d = abre(KEY + slot); if (!d) return false;
    if (!guardaAuto(d, true) || !grava(KEY + 'auto', d, true)) return false;
    lsDel(KEY + slot); return true;
  }
  const guardados = () => chaves(KEY + 'g').map((k) => ({ slot: k.slice(KEY.length), data: read(k.slice(KEY.length)) })).filter((s) => s.data).sort((a, b) => b.data.at - a.data.at);
  const apaga = (slot) => { if (slot[0] === 'g') lsDel(KEY + slot); };
  // salvamentos de antes de as aventuras terem número: os que dividem algum item são da mesma, porque cada item tem o seu número de série
  function adota() {
    const l = ['auto', 'auto' + ANTES, '1', '2', '3'].map((s) => KEY + s).concat(chaves('eldoria.online.').flatMap((k) => [k, k + ANTES])).map((k) => ({ k, d: abre(k) })).filter((q) => q.d);
    if (l.every((q) => q.d.st.av && q.d.st.li)) return;
    for (const q of l) q.ids = new Set((JSON.stringify(q.d.st).match(/"uid":"\w+"/g) || []));
    for (const q of l) {
      if (q.d.st.av && q.d.st.li) continue;
      const p = l.find((o) => o.d.st.av && o.d.st.hero.cls === q.d.st.hero.cls && !!o.d.st.online === !!q.d.st.online && [...q.ids].some((i) => o.ids.has(i)));
      const igual = p && p.d.st.li && feito(Object.assign({}, p.d.st, { av: 0 })) === feito(Object.assign({}, q.d.st, { av: 0 }));
      q.d.st.av = q.d.st.av || (p ? p.d.st.av : G.S.Game.novoAv()); q.d.st.li = igual ? p.d.st.li : velha(); lsSet(q.k, JSON.stringify(q.d));
    }
  }
  function meta(outro) {
    const s = outro || G.st, m = G.D.MAPS[s.world.map];
    return { cls: s.hero.cls, nome: s.hero.name, g: s.hero.g, look: s.hero.look, lvl: s.hero.lvl, place: m ? m.name : '?', time: Math.floor(s.time), party: s.party.map((id) => (id === 'hero' ? s.hero.cls : s.comps[id] ? s.comps[id].name : id)), gold: s.gold, quest: outro ? '' : mainQuestText() };
  }
  function mainQuestText() { const a = G.S.Quest.active('main'); return a.length ? G.D.QUESTS[a[0]].n : ''; }
  // o que está no automático vai dar lugar a 'data'
  function troca(data) {
    const t = lsGet(KEY + 'auto'), v = t && deTexto(t); if (!v || tem(data, v)) return;
    if (v.st.av !== data.st.av) { const s = guardaAuto(data); if (s && s !== 'ja' && G.notify) G.notify('A aventura de ' + v.st.hero.name + ' foi para os Guardados, em Continuar.', '#5fd3c7', 'save'); }
    else if (t === meu) for (const k in v.st.li) data.st.li[k] = Math.max(data.st.li[k] || 0, v.st.li[k]); // a pessoa viu o que estava lá e preferiu voltar atrás
    else if (!contido(v, KEY + 'auto')) separa(v); // outra aba ou outro aparelho deixou lá um caminho que ninguém aqui viu
  }
  function deAgora() { if (G.SC.explore && G.SC.explore.syncWorld) G.SC.explore.syncWorld(); anota(); return { v: 1, at: Date.now(), meta: meta(), st: G.st }; }
  function write(slot) {
    if (!G.st) return false;
    if (G.st.online) return G.S.Online.write(); // o personagem online tem o espaço dele; os da história ficam intocados
    const data = deAgora();
    if (slot === 'auto') { if (Save.desvia && Save.desvia(data)) return aparte(data); troca(data); grava(KEY + slot, data); visto(); limpaGuardado(data); } else lsSet(KEY + slot, JSON.stringify(data));
    return true;
  }
  // Gravação silenciosa, de minuto em minuto e ao fechar. Só escreve no automático se ele ainda é o que esta página leu ou deixou lá, ou se
  // o jogo daqui é continuação dele. Se outra aba ou outro aparelho gravou no meio tempo, não passa por cima: guarda à parte
  let meu = null;
  const visto = () => { meu = lsGet(KEY + 'auto'); };
  function quieto() {
    const t = lsGet(KEY + 'auto'), d = t && t !== meu && G.st && !G.st.online ? deTexto(t) : null; if (!d) return write('auto');
    const data = deAgora(); if (tem(data, d)) return feito(d.st) === feito(data.st) || write('auto');
    aparte(data); return false;
  }
  function read(slot) { const d = slot === 'auto' ? abreOuAntes(KEY + slot) : abre(KEY + slot); if (d && !(d.meta && d.meta.cls)) d.meta = meta(d.st); return d; }
  function list() { return ['auto', '1', '2', '3'].map((k) => ({ slot: k, data: read(k) })); }
  const antes = () => abre(KEY + 'auto' + ANTES);
  function load(slot, reserva) {
    const d = reserva ? antes() : read(slot); if (!d) return false;
    if (slot[0] === 'g') traz(slot);
    G.st = d.st;
    migrate(G.st);
    visto(); abreTrecho(); if (Save.aoAbrir) Save.aoAbrir();
    return true;
  }
  // salvamentos antigos ou com pedaços estragados: o que falta é refeito e o que o jogo não conhece sai
  function migrate(s) {
    if (!s.av) s.av = G.S.Game.novoAv(); if (!s.li || typeof s.li !== 'object') s.li = velha();
    const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), num = (v) => (Number.isFinite(v) ? v : 0), w = s.world, tem = (e) => !!(e && G.D.ITEMS[e.id]);
    for (const k of ['flags', 'quests', 'rep', 'comps']) s[k] = obj(s[k]);
    for (const k of ['visited', 'chests', 'killed', 'ents', 'towns']) w[k] = obj(w[k]);
    s.lore = Array.isArray(s.lore) ? s.lore : []; s.gold = num(s.gold); s.time = num(s.time);
    s.party = ['hero'].concat(s.party.filter((id) => id !== 'hero' && s.comps[id])); s.inv = s.inv.filter(tem);
    s.hero.g = s.hero.g === 'f' ? 'f' : 'm'; s.hero.look = G.S.Look.clean(s.hero.look, s.hero.cls);
    s.world.towns = s.world.towns || {}; s.guild = s.guild || { rank: 0, pts: 0, done: 0, board: {}, defs: {} };
    s.stats = s.stats || { kills: 0, battles: 0, steps: 0, deaths: 0, wins: 0 };
    for (const id in s.guild.defs) G.D.QUESTS[id] = Object.assign({}, s.guild.defs[id]);
    for (const id in s.quests) if (!G.D.QUESTS[id]) delete s.quests[id];
    for (const c of [s.hero].concat(Object.values(s.comps))) {
      for (const k in c.eq) if (c.eq[k] && !tem(c.eq[k])) c.eq[k] = null;
      if (!Number.isFinite(c.hp)) G.S.Char.full(c); else if (!Number.isFinite(c.mp)) c.mp = G.S.Char.stats(c).maxRes;
    }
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
  function any() { return list().some((s) => s.data) || chaves(KEY + 'g').length > 0; }
  // o mais novo. Com uma aventura aberta, o mais novo dela: a conta pode ter acabado de trazer o de outra
  function latest() {
    const l = list().concat(guardados()).filter((s) => s.data), nov = (q) => q.reduce((b, s) => (!b || s.data.at > b.data.at ? s : b), null), av = G.st && !G.st.online && G.st.av;
    return nov(l.filter((s) => s.data.st.av === av)) || nov(l.filter((s) => s.slot[0] !== 'g')) || nov(l);
  }
  const nome = (slot) => (slot === 'auto' ? 'Automático' : slot[0] === 'g' ? 'Guardado' : 'Espaço ' + slot);
  return { write, read, list, load, auto, any, latest, migrate, lsGet, lsSet, lsDel, guardou, semDisco, grava, abreOuAntes, quieto, visto, antes, ANTES, KEY, abre, deTexto, chaves, esforco, tem, abreTrecho, anota, nomeCopia, contido, separa, aparte, guardaAuto, guardados, apaga, adota, nome, aoGravar: null, aoAbrir: null, desvia: null, gente: null };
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
      const def = { n: t.t, type: 'guild', lvl, town, gpts: t.pts || 1, d: t.d.replace('{n}', n), stages: [t.kind === 'kill' ? { t: t.obj.replace('{n}', n), kill: t.mon, n, next: 'turnin' } : { t: t.obj.replace('{n}', n), item: t.item, n, next: 'turnin' }, { t: 'Volte ao quadro da guilda em ' + (G.D.CIDADES[town] || G.D.MAPS[town]).name + '.' }], rew: { gold: Math.round((t.gold || 30) * n * (1 + g.rank * 0.25)), xp: Math.round((t.xp || 25) * n * (1 + g.rank * 0.2)) }, tpl: t.id, kind: t.kind, item: t.item, cnt: n };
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

// =====================================================================
//  ELDORIA · batalha em grupo pela rede (lógica, sem desenho)
//  Todos os computadores do grupo jogam a MESMA batalha: ela depende só da
//  semente dos dados, das fichas de quem entrou e da lista de ações. Quem
//  começou a luta (o "dono") recebe os pedidos de ação, confere e põe na
//  lista; os outros aplicam a lista na mesma ordem e chegam ao mesmo
//  resultado. Se o dono cair, o próximo participante assume.
//  Lista de ações (texto curto, separado por vírgulas):
//    S1    começa com 1 herói        J     entra o próximo participante
//    a3    ataca a unidade 3         X2    o participante 2 saiu
//    s0.4  usa a habilidade 0 na 4   T     a IA joga a vez (tempo esgotado)
//    i9.1  usa o item 9 na 1         d e f defender, passar, fugir
// =====================================================================
const Luta = (() => {
  const C = () => G.S.Combat;
  const MAX = 4;
  const VEZ = 40000, VEZ_AFK = 8000;  // tempo para escolher a ação
  const VEZ_LONGE = 12000, VEZ_FORA = 4000; // quem está na vez escondeu a aba: tempo para voltar na primeira vez, e nas seguintes
  const BATE = 1800;                  // o pedido para entrar pode se perder no caminho: repito
  const ENTRA = 9000;                 // quem pede para entrar desiste depois deste tempo
  const CAIU = 3500;                  // sem sinal do dono/participante por este tempo, a luta segue
  const DEPOIS = 12000;               // quem terminou ainda repassa a lista por um tempo
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  // índices curtos (a mesma versão do jogo tem as mesmas listas na mesma ordem)
  let IX = null;
  function ix() {
    if (IX) return IX;
    const mk = (l) => { const m = Object.create(null); l.forEach((k, i) => (m[k] = i)); return { l, m }; };
    return (IX = { sk: mk(Object.keys(G.D.SK)), it: mk(Object.keys(G.D.ITEMS)), cls: mk(Object.keys(G.D.CLASSES)), aff: mk(Object.keys(G.S.Items.AFF)), rar: mk(G.D.RAR_ORDER) });
  }
  // ------------------------------------------------------------ ficha compacta
  function ficha(c) {
    const I = ix(), t = [];
    for (const id in c.tree) if (c.tree[id] > 0 && I.sk.m[id] != null) t.push(I.sk.m[id].toString(36) + ':' + c.tree[id]);
    const e = G.D.SLOTS.map((s) => {
      const it = c.eq[s]; if (!it) return 0;
      const o = [I.it.m[it.id], it.lvl || 1, I.rar.m[it.rar || 'comum'] | 0, it.plus | 0, it.tier | 0];
      for (const [k, v] of it.aff || []) o.push(I.aff.m[k], v);
      return o;
    });
    const mana = G.S.Char.stats(c).resKind === 'mana';
    return { n: c.name, c: I.cls.m[c.cls], g: c.g === 'f' ? 1 : 0, l: c.lvl, a: G.D.ATTRS.map((a) => c.attrs[a]), t: t.join(','), e, h: Math.max(0, Math.round(c.hp)), m: mana ? Math.max(0, Math.round(c.mp || 0)) : 0 };
  }
  const slotOk = (b, s) => b && (s === 'acess1' || s === 'acess2' ? b.slot === 'acess' : b.slot === s);
  function lerItem(o, s) {
    const I = ix();
    if (!Array.isArray(o) || o.length < 5 || o.length > 5 + 2 * 6 || !int(o[0], 0, I.it.l.length - 1)) return null;
    const id = I.it.l[o[0]], b = G.D.ITEMS[id];
    if (!slotOk(b, s) || !int(o[1], 1, 24) || !int(o[2], 0, 4) || !int(o[3], 0, 5) || !int(o[4], 0, G.D.TIERS.length - 1)) return null;
    const it = { uid: 'r' + s, id, lvl: o[1], rar: I.rar.l[o[2]], plus: o[3], tier: b.tiered ? o[4] : 0, aff: [] };
    for (let i = 5; i + 1 < o.length; i += 2) {
      const k = int(o[i], 0, I.aff.l.length - 1) && I.aff.l[o[i]], v = o[i + 1], A = k && G.S.Items.AFF[k];
      if (!A) return null;
      if (A.onHit) { if (!/^1d[468]$/.test(v)) return null; }
      else if (typeof v !== 'number' || !(v > 0) || v > (A.v ? A.v(20, () => 1) + 0.001 : 1)) return null;
      it.aff.push([k, v]);
    }
    return it;
  }
  // monta o personagem a partir da ficha recebida; null se algum valor não existir no jogo
  function lerFicha(s, k) {
    const I = ix();
    if (!s || typeof s !== 'object') return null;
    const cls = int(s.c, 0, I.cls.l.length - 1) && I.cls.l[s.c]; if (!cls || !int(s.l, 1, G.D.MAX_LVL)) return null;
    if (!Array.isArray(s.a) || s.a.length !== 6 || !s.a.every((v) => int(v, 1, G.D.ATTR_CAP))) return null;
    const base = G.D.CLASSES[cls].base;
    if (s.a.reduce((x, v) => x + v, 0) > G.D.ATTRS.reduce((x, a) => x + base[a], 0) + 3 + 12 + G.D.ATTR_PER_LVL * (s.l - 1)) return null;
    const tree = {}; let pts = 0;
    if (typeof s.t !== 'string' || s.t.length > 400) return null;
    if (s.t) for (const p of s.t.split(',')) {
      const [i, r] = p.split(':'), id = I.sk.l[parseInt(i, 36)], no = id && G.S.Tree.node(cls, id);
      if (!no || !int(+r, 1, no.max)) return null;
      tree[id] = +r; pts += +r;
    }
    let max = 8; for (let l = 1; l <= s.l; l++) max += G.D.skillPtsAt(l);
    if (pts > max) return null;
    if (!Array.isArray(s.e) || s.e.length !== G.D.SLOTS.length) return null;
    const eq = {};
    for (let i = 0; i < s.e.length; i++) { const sl = G.D.SLOTS[i]; if (!s.e[i]) { eq[sl] = null; continue; } const it = lerItem(s.e[i], sl); if (!it) return null; eq[sl] = it; }
    const attrs = {}; G.D.ATTRS.forEach((a, i) => (attrs[a] = s.a[i]));
    const g = s.g ? 'f' : 'm';
    const c = { id: 'h' + k, k, cls, g, name: G.S.Look.nick(typeof s.n === 'string' ? s.n : '') || G.S.Char.nameOf(cls, g), isHero: true, comp: null, lvl: s.l, xp: 0, attrs, apts: 0, spts: 0, tree, eq, hp: 1, mp: 0, ko: false, look: G.LOOKS[cls], extra: [], build: null };
    const S = G.S.Char.stats(c);
    c.hp = clamp(int(s.h, 0, 99999) ? s.h : S.maxHp, 1, S.maxHp);
    c.mp = S.resKind === 'mana' ? clamp(int(s.m, 0, 9999) ? s.m : 0, 0, S.maxRes) : 0;
    return c;
  }
  // ------------------------------------------------------------ encontro
  // { g: [[monstro, nível]...], b: chefe, nf: sem fuga, e: entidade do mapa, m: mapa }
  function lerEncontro(o) {
    if (!o || !Array.isArray(o.g) || !o.g.length || o.g.length > 6) return null;
    const g = [];
    for (const x of o.g) { if (!Array.isArray(x) || typeof x[0] !== 'string' || !Object.prototype.hasOwnProperty.call(G.D.MON, x[0]) || !int(x[1], 1, 60)) return null; g.push([x[0], x[1]]); }
    return { g, b: o.b ? 1 : 0, nf: o.nf ? 1 : 0, e: typeof o.e === 'string' ? o.e.slice(0, 24) : '', m: typeof o.m === 'string' ? o.m.slice(0, 40) : '' };
  }
  // ------------------------------------------------------------ motor: a batalha a partir da lista
  function motor(seed, enc) {
    const M = { seed: seed >>> 0, enc, fichas: [], n: 0, st: 'novo', B: null, sorteios: 0, heroi: (k) => M.B.units.filter((u) => u.kind === 'hero')[k] };
    const f0 = mulberry32(M.seed), f = () => { M.sorteios++; return f0(); };
    // os dados da batalha são sorteados só pela semente dela
    const com = (fn) => { const v = G.RNG._f; G.RNG._f = f; try { return fn(); } finally { G.RNG._f = v; } };
    const alvo = (s) => { if (s === '') return undefined; const i = parseInt(s, 36); return M.B.units[i]; };
    M.dono = (u) => (u && u.kind === 'hero' ? u.c.k : -1);
    M.codifica = (a) => {
      const u = M.B.cur, t = a.target ? M.B.units.indexOf(a.target).toString(36) : '';
      switch (a.kind) {
        case 'attack': return 'a' + t;
        case 'skill': return 's' + G.S.Char.actives(u.c).findIndex((p) => p.id === a.id).toString(36) + '.' + t;
        case 'item': return 'i' + ix().it.m[a.id].toString(36) + '.' + t;
        case 'defend': return 'd'; case 'flee': return 'f'; default: return 'e';
      }
    };
    M.decodifica = (e) => {
      const u = M.B.cur; if (!u) return null;
      const m = /^([asidfe])([0-9a-z]*)(?:\.([0-9a-z]*))?$/.exec(e); if (!m) return null;
      switch (m[1]) {
        case 'a': { const t = alvo(m[2]); return t && t.side === 'E' && t.alive() ? { kind: 'attack', target: t } : null; }
        case 's': { const p = G.S.Char.actives(u.c)[parseInt(m[2], 36)]; if (!p) return null; return { kind: 'skill', id: p.id, target: alvo(m[3] || '') }; }
        case 'i': { const id = ix().it.l[parseInt(m[2], 36)]; if (!id || !G.D.ITEMS[id].use) return null; return { kind: 'item', id, target: alvo(m[3] || '') }; }
        case 'd': return { kind: 'defend' }; case 'f': return { kind: 'flee' }; default: return { kind: 'end' };
      }
    };
    M.serve = (e) => { const a = M.st === 'espera' && M.decodifica(e); return !!a && C().can(a); };
    // anda até alguém precisar escolher. 'anim' | 'espera' | 'fim'
    M.passo = () => {
      if (M.st !== 'anda') return M.st;
      const r = com(() => C().next());
      if (M.B.over) M.st = 'fim'; else if (r === 'input') M.st = 'espera'; else return 'anim';
      return M.st;
    };
    // aplica a próxima ação da lista
    M.aplica = (e) => {
      let ok = true;
      if (e[0] === 'S') {
        const k = parseInt(e.slice(1), 36);
        if (M.st !== 'novo' || !(k >= 1) || M.fichas.length < k) return false;
        M.entradas = k;
        com(() => { M.B = C().start({ group: enc.g }, { online: 1, members: M.fichas.slice(0, k), boss: !!enc.b, noFlee: !!enc.nf }); });
      } else if (M.st !== 'espera') return false;
      else if (e === 'J') { const c = M.fichas[M.entradas]; if (!c) return false; M.entradas++; com(() => C().join(c)); }
      else if (e[0] === 'X') { const u = M.heroi(parseInt(e.slice(1), 36)); if (!u) return false; com(() => C().leave(u)); }
      else if (e === 'T') com(() => C().autoTurn());
      else { const a = M.decodifica(e); ok = !!a && com(() => C().act(a)).ok; }
      if (!ok) return false;
      M.n++;
      M.st = M.B.over ? 'fim' : M.B.cur ? 'espera' : 'anda';
      return true;
    };
    // resumo do estado: igual em todos os computadores se a batalha for a mesma
    M.marca = () => {
      let s = M.sorteios + '|' + M.B.round + '|' + M.B.oi;
      for (const u of M.B.units) s += ';' + u.hp + ',' + u.res + (u.ko ? 'k' : '') + (u.gone ? 'g' : '') + u.st.map((x) => x.id + x.dur + (x.val || '')).join('/');
      let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
      return (h >>> 0).toString(36);
    };
    return M;
  }
  // ------------------------------------------------------------ partida: o motor ligado à rede
  // o: { id, canal, eu (id na rede), ficha, look, seed, enc } — com seed/enc eu começo a luta; sem, eu entro numa que já existe
  function abrir(o) {
    const P = { id: o.id, canal: o.canal, eu: o.eu, k: -1, seed: 0, enc: null, ps: [], log: [], ep: 0, dono: null, motor: null, refeito: 0, tVez: 0, vezN: -1, longeN: -1, tLonge: 0, afk: {}, falta: {}, marcas: {}, pedido: null, erro: null, inicio: G.S.Net.cfg.agora(), fecha: 0, dessinc: 0, visto: null, gastos: {}, aoGastar: o.aoGastar || null };
    const agora = () => G.S.Net.cfg.agora();
    const souDono = () => P.dono === P.eu;
    P.souDono = souDono;
    P.canal.set({ f: o.ficha, L: o.look || null, v: G.BUILD || 'dev' });
    if (o.enc) {
      P.seed = o.seed >>> 0; P.enc = o.enc; P.dono = P.eu; P.ep = 1; P.k = 0; P.ps = [[P.eu, o.ficha]]; P.log = ['S1'];
      montar(1); publica();
    } else { P.canal.set({ quer: 1 }); P.tBate = agora(); }
    function publica() { P.canal.set({ f: null, ep: P.ep, sd: P.seed, en: P.enc, ps: P.ps, lg: P.log.join(',') }); } // a minha ficha já vai em "ps"
    // itens que EU gastei: saem da minha mochila quando a ação entra na lista (uma vez só, mesmo se a luta for refeita)
    const itemDe = (e) => { const m = /^i([0-9a-z]+)/.exec(e); return m ? ix().it.l[parseInt(m[1], 36)] : null; };
    function aplica(M, e) {
      const n = M.n, vez = M.B && M.st === 'espera' && M.B.cur ? M.dono(M.B.cur) : -1, meu = e[0] === 'i' && vez >= 0 && vez === P.k;
      if (!M.aplica(e)) return false;
      if (vez >= 0 && e !== 'J' && e[0] !== 'X') P.afk[vez] = e === 'T' ? (P.afk[vez] | 0) + 1 : 0; // vezes seguidas sem escolher (todos contam igual, pela lista)
      if (meu && P.gastos[n] !== e) { P.gastos[n] = e; if (P.aoGastar) P.aoGastar(itemDe(e), 1); }
      return true;
    }
    // a lista mudou de rumo (outra pessoa assumiu): o que não aconteceu volta para a mochila
    function confereGastos() { for (const n in P.gastos) if (P.log[n] !== P.gastos[n]) { const id = itemDe(P.gastos[n]); delete P.gastos[n]; if (P.aoGastar) P.aoGastar(id, -1); } }
    // (re)faz a batalha do começo até a ação número "ate"
    function montar(ate) {
      const M = motor(P.seed, P.enc);
      M.fichas = P.ps.map(([, f], k) => lerFicha(f, k));
      if (M.fichas.some((c) => !c)) { P.erro = 'Uma ficha chegou estragada.'; return false; }
      P.motor = M; P.marcas = {}; P.afk = {};
      let guarda = 0;
      while (M.n < ate && M.st !== 'fim' && guarda++ < 5000) {
        if (M.st === 'anda') { M.passo(); continue; }
        if (!aplica(M, P.log[M.n])) { P.erro = 'A batalha não pôde ser refeita.'; return false; }
        P.marcas[M.n] = M.marca();
      }
      P.refeito++;
      return true;
    }
    // refaz no meio da luta: a cena precisa redesenhar tudo do zero
    function refaz(ate) { const deu = montar(ate); P.novo = true; if (deu && !souDono()) marca(); return deu; }
    // o dono põe uma ação na lista (já aplicada aqui, então os outros também conseguem aplicar)
    function aceita(e) {
      const M = P.motor;
      if (!aplica(M, e)) return false;
      P.log.push(e); P.marcas[M.n] = M.marca(); P.vezN = -1;
      publica(); marca();
      return true;
    }
    function marca() { const M = P.motor; if (M) P.canal.set({ m: [M.n, P.marcas[M.n] || ''] }); }
    const ligado = (pid) => pid === P.eu || !!P.canal.par(pid);
    const saiuDaLuta = (k) => { const M = P.motor; if (!M || !M.B || k >= M.entradas) return false; const u = M.heroi(k); return !!(u && u.gone); };
    // quem deveria mandar: o primeiro participante ainda na luta e com sinal
    function devido() { for (let k = 0; k < P.ps.length; k++) if (!saiuDaLuta(k) && ligado(P.ps[k][0])) return P.ps[k][0]; return null; }

    // ---- o que a cena chama ----
    // anda um passo: 'anim' (há eventos novos) | 'minha' (minha vez) | 'outro' (vez de outro) | 'fim' | 'entrando'
    P.passo = () => {
      const M = P.motor; if (!M || P.k < 0) return 'entrando';
      if (M.st === 'novo' || M.st === 'espera') {
        if (P.log.length > M.n) {
          if (!aplica(M, P.log[M.n])) return refaz(P.log.length) ? 'anim' : 'fim';
          P.marcas[M.n] = M.marca(); if (!souDono()) marca();
          return 'anim';
        }
        return M.dono(M.B.cur) === P.k ? 'minha' : 'outro';
      }
      const r = M.passo();
      return r === 'espera' ? P.passo() : r;
    };
    P.atraso = () => (P.motor ? P.log.length - P.motor.n : 0);
    // minha escolha. Devolve { ok, why }
    P.age = (a) => {
      const M = P.motor;
      if (!M || M.st !== 'espera' || M.dono(M.B.cur) !== P.k || P.log.length > M.n) return { ok: false, why: 'Espere a sua vez.' };
      const e = M.codifica(a);
      if (!M.serve(e)) return { ok: false, why: (a.kind === 'skill' && C().whyNot(M.B.cur, G.D.SK[a.id])) || 'Não dá para fazer isso agora.' };
      if (souDono()) return aceita(e) ? { ok: true, ja: true } : { ok: false, why: 'Não foi possível.' };
      P.pedido = { n: M.n, e, t: agora() }; P.canal.set({ q: [M.n, e] });
      return { ok: true };
    };
    P.esperando = () => !!(P.pedido && P.motor && P.pedido.n === P.motor.n && P.log.length === P.motor.n);
    // segundos que faltam para a vez atual acabar
    function prazo(a) { // ms até a vez atual acabar sozinha
      const M = P.motor, f = ((P.afk[M.dono(M.B.cur)] | 0) >= 2 ? VEZ_AFK : VEZ) - (a - P.tVez);
      return P.longeN === M.n ? Math.min(f, (P.afk[M.dono(M.B.cur)] ? VEZ_FORA : VEZ_LONGE) - (a - P.tLonge)) : f;
    }
    P.resta = () => { const M = P.motor; if (!M || M.st !== 'espera' || P.vezN !== M.n) return null; return Math.max(0, Math.ceil(prazo(agora()) / 1000)); };
    P.resultado = () => { const M = P.motor; if (P.erro || !M || !M.B) return 'erro'; const u = M.heroi(P.k); if (u && u.gone) return 'fled'; return M.B.over === 'victory' ? 'win' : M.B.over === 'fled' ? 'fled' : 'lose'; };
    P.acabou = () => { const M = P.motor; return !!(M && M.B && (M.st === 'fim' || (P.k >= 0 && P.k < M.entradas && M.heroi(P.k).gone))); };
    P.fechar = () => { if (!P.fecha) { P.fecha = agora() + DEPOIS; P.canal.set({ quer: null, q: null, fim: 1 }); } };
    P.visual = (k) => { const pid = P.ps[k] && P.ps[k][0]; if (!pid) return null; const e = pid === P.eu ? P.canal.meu : (P.canal.par(pid) || {}).e; return e && e.L ? e.L : null; };

    // ---- a rede ----
    P.tick = () => {
      const a = agora();
      if (P.fecha && a > P.fecha) { P.canal.sair(); return false; }
      const m = P.motor, kv = m && m.st === 'espera' && m.B.cur ? m.dono(m.B.cur) : -1;
      if (kv >= 0 && P.ps[kv]) { // quem está na vez está com a aba escondida?
        const pid = P.ps[kv][0], q = pid === P.eu ? null : P.canal.par(pid);
        if (!(pid === P.eu ? G.S.Net.cfg.oculto() : q && q.oculto)) P.longeN = -1; else if (P.longeN !== m.n) { P.longeN = m.n; P.tLonge = a; }
      }
      if (!souDono()) seguir(a);
      if (souDono()) mandar(a);
      const M = P.motor;
      if (M && M.st === 'espera' && P.vezN !== M.n && P.log.length === M.n) { P.vezN = M.n; P.tVez = a; }
      return true;
    };
    function seguir(a) {
      // lista de quem está mandando (vale a época mais nova)
      let melhor = null;
      for (const q of P.canal.pares.values()) { const e = q.e; if (!int(e.ep, 1, 1e6) || typeof e.lg !== 'string') continue; if (!melhor || e.ep > melhor.e.ep || (e.ep === melhor.e.ep && q.id === P.dono)) melhor = q; }
      if (melhor && melhor.e.ep >= P.ep) receber(melhor);
      if (P.k < 0 && !P.erro && !P.fecha) { // ainda batendo na porta
        if (a - P.tBate > BATE) { P.tBate = a; P.canal.repete(); }
        const la = P.canal.lista().filter((q) => typeof q.e.lg === 'string');
        if (la.length && la.every((q) => q.e.fim)) P.erro = 'A luta acabou antes de você entrar.';
        else if (P.cheia) P.erro = 'Esta luta já tem quatro heróis.';
        else if (a - P.inicio > ENTRA) P.erro = 'Não deu para entrar nesta luta.';
      }
      if (!P.motor || P.k < 0) return;
      // o dono sumiu ou saiu da luta: o próximo assume
      const kd = P.ps.findIndex(([p]) => p === P.dono);
      const some = !ligado(P.dono), foi = kd >= 0 && saiuDaLuta(kd) && P.log.length === P.motor.n;
      if (!some) P.semDono = 0; else if (!P.semDono) P.semDono = a;
      if ((foi || (some && a - P.semDono > CAIU)) && devido() === P.eu && !P.fecha) { P.dono = P.eu; P.ep++; P.semDono = 0; P.pedido = null; P.canal.set({ quer: null, q: null }); publica(); marca(); }
    }
    function receber(q) {
      if (P.fecha) return; // já saí desta luta: não mexo mais nela (o combate pode estar com outra)
      const e = q.e, chave = e.ep + '|' + e.lg.length + '|' + (Array.isArray(e.ps) ? e.ps.length : 0) + '|' + (Array.isArray(e.m) ? e.m[0] + e.m[1] : '');
      if (P.visto === q.id + chave) return;
      if (e.v !== (G.BUILD || 'dev')) { P.erro = 'Esse grupo está em outra versão do jogo. Recarregue a página para atualizar.'; return; }
      const enc = P.enc || lerEncontro(e.en);
      if (!enc || !Number.isInteger(e.sd) || !Array.isArray(e.ps) || !e.ps.length || e.ps.length > MAX || !e.ps.every((x) => Array.isArray(x) && typeof x[0] === 'string') || e.lg.length > 6000) return;
      const log = e.lg.split(',');
      if (!/^S[1-4]$/.test(log[0])) return;
      if (parseInt(log[0][1], 10) + log.filter((x) => x === 'J').length > e.ps.length) return; // falta a ficha de alguém: o estado inteiro já vem
      P.visto = q.id + chave;
      const k = e.ps.findIndex(([p]) => p === P.eu);
      if (!P.motor) {
        if (k < 0) { P.cheia = e.ps.length >= MAX; return; } // ainda não me deixaram entrar
        P.enc = enc; P.seed = e.sd >>> 0; P.ps = e.ps.slice(); P.log = log; P.k = k; P.dono = q.id; P.ep = e.ep;
        // entro vendo a luta como está logo antes da minha chegada
        let js = 0, ate = 1; const s0 = parseInt(log[0][1], 10);
        if (k >= s0) { ate = log.length; for (let i = 1; i < log.length; i++) if (log[i] === 'J' && s0 + js++ === k) { ate = i; break; } }
        if (!montar(ate)) return;
        P.canal.set({ quer: null }); marca();
        return;
      }
      P.dono = q.id; P.ep = e.ep;
      const M = P.motor;
      let ig = 0; while (ig < log.length && ig < P.log.length && log[ig] === P.log[ig]) ig++;
      if (e.ps.length > P.ps.length) for (let i = P.ps.length; i < e.ps.length; i++) { const c = lerFicha(e.ps[i][1], i); if (!c) { P.erro = 'Uma ficha chegou estragada.'; return; } P.ps.push(e.ps[i]); M.fichas.push(c); }
      if (ig < P.log.length && ig < M.n) { P.log = log; P.ps = e.ps.slice(); confereGastos(); if (!refaz(Math.min(M.n, log.length))) return; } // caminhos diferentes: refaço pelo do dono
      else if (log.length >= P.log.length || ig < P.log.length) P.log = log;
      // conferência: na mesma altura da lista, o estado tem de ser o mesmo
      if (Array.isArray(e.m) && P.marcas[e.m[0]] && e.m[1] && P.marcas[e.m[0]] !== e.m[1]) {
        P.dessinc++; console.warn('batalha fora de sincronia na ação ' + e.m[0]);
        if (P.dessinc < 4) refaz(Math.min(P.motor.n, P.log.length)); else P.erro = 'A batalha saiu de sincronia.';
      }
    }
    function mandar(a) {
      // alguém com época mais nova assumiu enquanto eu estava sem rede
      for (const q of P.canal.pares.values()) if (int(q.e.ep, P.ep + 1, 1e6) && typeof q.e.lg === 'string') { P.dono = q.id; P.canal.set({ f: o.ficha, ep: null, sd: null, en: null, ps: null, lg: null }); P.visto = null; receber(q); return; }
      const M = P.motor;
      if (!M || M.st !== 'espera' || M.n !== P.log.length || saiuDaLuta(P.k)) return;
      // quem pediu para entrar
      if (P.ps.length < MAX && !P.fecha) for (const q of P.canal.pares.values()) {
        if (!q.e.quer || P.ps.some(([p]) => p === q.id) || q.e.v !== (G.BUILD || 'dev')) continue;
        const c = lerFicha(q.e.f, P.ps.length); if (!c) continue;
        P.ps.push([q.id, q.e.f]); M.fichas.push(c);
        aceita('J');
        return;
      }
      // quem sumiu
      for (let k = 0; k < P.ps.length; k++) {
        const pid = P.ps[k][0];
        if (saiuDaLuta(k) || ligado(pid)) { P.falta[k] = 0; continue; }
        if (!P.falta[k]) P.falta[k] = a; else if (a - P.falta[k] > CAIU) { aceita('X' + k.toString(36)); return; }
      }
      if (M.st !== 'espera') return;
      const k = M.dono(M.B.cur), pid = P.ps[k][0];
      if (pid !== P.eu) {
        const q = P.canal.par(pid), r = q && q.e.q;
        if (Array.isArray(r) && r[0] === M.n && typeof r[1] === 'string' && r[1].length < 12 && M.serve(r[1])) { aceita(r[1]); return; }
      }
      if (P.vezN === M.n && prazo(a) < 0) aceita('T');
    }
    return P;
  }
  return { MAX, VEZ, ficha, lerFicha, lerEncontro, motor, abrir };
})();
G.S.Luta = Luta;

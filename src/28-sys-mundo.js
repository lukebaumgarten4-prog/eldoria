// =====================================================================
//  ELDORIA · mundo vivo — quem está online, onde está e o que faz
//  (sem desenho). Usa três tipos de canal do 27-sys-net.js:
//   · 'mundo'      quem está jogando, grupo, convites, conversa e o que
//                  cada um largou no chão (Chao, no fim deste arquivo)
//   · 'm.<mapa>'   posições, monstros vencidos, alavancas e lutas do mapa
//   · 'l.<luta>'   uma batalha em grupo (28-sys-luta.js)
//  Tudo o que vem dos outros é conferido campo por campo antes de usar.
//  Avisa a tela por eventos: on:entrou, on:saiu, on:fala, on:convite,
//  on:grupo, on:alavanca, on:largou, on:pegou, on:peguei, on:perdi.
// =====================================================================
const Mundo = (() => {
  const N = () => G.S.Net, Ch = () => G.S.Chao;
  const VEL = 5.4;                       // casas por segundo de quem anda (igual ao herói)
  const PASSO = 450;                     // ms de cada passo dos monstros
  const GRUPO = 4, PERTO = 12, CONVITE = 45000;
  const FALA_MAX = 90, FALA_RITMO = 1200, FALAS = 3;
  const ID = /^[a-z0-9]{4,12}$/, MAPA = /^on_[a-z0-9_]{2,40}$/;
  const FALA_RUIM = /[^A-Za-z0-9áàâãäéèêëíìîïóòôõöúùûüñçÁÀÂÃÉÊÍÓÔÕÚÜÇ .,;:!?'"()\-+*/=%&#_♥★]/g;
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const txt = (v, re) => (typeof v === 'string' && re.test(v) ? v : '');
  const versao = () => G.BUILD || 'dev';
  const agora = () => N().cfg.agora();

  const M = {};
  function zera() {
    Object.assign(M, {
      on: false, jogando: false, j: 0,
      mundo: null, gente: new Map(),               // pid -> pessoa
      mapa: null, mapaId: '', porId: {}, outros: new Map(), // pid -> posição na tela
      falas: [], balao: new Map(), visto: new Map(), ritmo: new Map(), minhas: [], seq: 0, tFala: -1e15,
      mudos: new Set(),
      gr: '', gt: 0, iv: {}, convites: new Map(), eram: new Map(),
      luta: null, velhas: [], feitas: new Set(),
      tPerfil: -1e15, tRelogio: -1e15,
    });
  }
  zera();

  // ------------------------------------------------------------ entrar e sair
  // só escuta: o saguão já mostra quem está jogando
  function entrar() {
    if (M.on) return;
    M.on = true;
    N().ligar();
    M.mundo = N().canal('mundo');
    M.mundo.ao = aoMundo;
  }
  function jogar() {
    entrar();
    M.jogando = true; M.j = Math.round(agora());
    const g = G.st.on.gr; // voltou logo depois de cair: continua no mesmo grupo
    if (Array.isArray(g) && txt(g[0], ID) && agora() - g[2] < 6e5 && agora() >= g[2]) { M.gr = g[0]; M.gt = g[1]; }
    perfil();
  }
  function sair() {
    if (!M.on) return;
    if (M.luta && M.luta.P) M.luta.P.canal.sair();
    for (const p of M.velhas) p.canal.sair();
    N().desligar();
    zera(); Ch().zera();
  }
  // volta ao saguão: continua escutando, mas o personagem some do mundo
  function parar() {
    if (!M.on || !M.jogando) return;
    if (M.luta) fimLuta();
    if (M.mapa) M.mapa.sair();
    const o = {}, fica = { on: true, mundo: M.mundo, gente: M.gente, visto: M.visto, mudos: M.mudos, velhas: M.velhas };
    for (const k in M.mundo.meu) o[k] = null;
    zera(); Object.assign(M, fica);
    M.mundo.set(Object.assign(o, Ch().para())); // o que foi dado ou pego agora há pouco fica à vista até o outro lado confirmar
  }
  // o que os outros sabem de mim
  function perfil() {
    if (!M.jogando || !G.st) return;
    M.tPerfil = agora();
    const h = G.st.hero, s = G.S.Char.stats(h), P = M.luta && M.luta.P;
    let vida = [Math.max(0, Math.round(h.hp)), s.maxHp];
    if (P && P.k >= 0 && P.motor && P.motor.B) { const u = P.motor.heroi(P.k); if (u) vida = [Math.max(0, Math.round(u.hp)), u.maxHp]; }
    if (M.gr) G.st.on.gr = [M.gr, M.gt, Math.round(agora())]; else delete G.st.on.gr;
    M.mundo.set({
      n: G.S.Char.semApelido(h) ? '' : h.name, c: G.D.CLASS_ORDER.indexOf(h.cls), g: h.g === 'f' ? 1 : 0, l: h.lvl, L: h.look,
      m: M.mapaId, h: vida, fx: G.st.on.melhor | 0, v: versao(), j: M.j, gr: M.gr || null, gt: M.gr ? M.gt : null, lu: M.luta ? 1 : null,
      ab: G.st.on.ab ? 1 : null, xy: M.mapaId === G.S.Aberto.ID ? [G.st.world.x & ~3, G.st.world.y & ~3] : null, // de quatro em quatro casas: basta para o mapa de quem está longe
    });
  }

  // ------------------------------------------------------------ as pessoas
  function lePessoa(q, antes, ks) {
    const e = q.e, cls = int(e.c, 0, 11) && G.D.CLASS_ORDER[e.c];
    if (!cls || !int(e.l, 1, G.D.MAX_LVL)) return null;
    const g = e.g ? 'f' : 'm', apelido = G.S.Look.nick(typeof e.n === 'string' ? e.n : '');
    return {
      pid: q.id, n: apelido || G.S.Char.nameOf(cls, g), apelido, cls, g, l: e.l,
      look: antes && antes.cls === cls && !ks.includes('L') ? antes.look : G.S.Look.clean(e.L, cls),
      m: txt(e.m, MAPA), gr: txt(e.gr, ID), gt: int(e.gt, 0, 1e14) ? e.gt : 1e14, j: int(e.j, 0, 1e14) ? e.j : 1e14,
      hp: Array.isArray(e.h) && int(e.h[0], 0, 99999) ? e.h[0] : 0, max: Array.isArray(e.h) && int(e.h[1], 1, 99999) ? e.h[1] : 1,
      fx: int(e.fx, 0, 250) ? e.fx : 0, v: typeof e.v === 'string' ? e.v.slice(0, 16) : '', lutando: !!e.lu,
      ab: !!e.ab, xy: Array.isArray(e.xy) && int(e.xy[0], 0, 351) && int(e.xy[1], 0, 255) ? [e.xy[0], e.xy[1]] : null,
    };
  }
  const seqs = (w) => (Array.isArray(w) ? w.slice(0, FALAS).filter((f) => Array.isArray(f) && int(f[0], 1, 1e9) && typeof f[1] === 'string') : []);
  function aoMundo(ev, q, ks) {
    const antes = M.gente.get(q.id);
    if (ev === 'saiu') { M.gente.delete(q.id); M.convites.delete(q.id); Ch().saiu(q.id); if (antes && M.jogando) G.emit('on:saiu', antes); return; }
    const g = lePessoa(q, antes, ks);
    if (!g) { if (antes) { M.gente.delete(q.id); G.emit('on:saiu', antes); } Ch().ouve(q, null, ks); return; } // está no saguão, ainda sem personagem
    M.gente.set(q.id, g);
    if (!M.visto.has(q.id)) M.visto.set(q.id, seqs(q.e.w).reduce((a, f) => Math.max(a, f[0]), 0)); // o que foi dito antes de eu chegar não aparece
    if (!antes && M.jogando) G.emit('on:entrou', g);
    if (ks.includes('w')) lerFalas(q, g);
    if (ks.includes('t') && ev === 'mudou') relogio(q, g);
    if (ks.includes('iv')) lerConvite(q, g);
    Ch().ouve(q, g, ks, !antes);
  }
  // relógio comum: vale o de quem está há mais tempo no mundo
  function relogio(q, g) {
    if (!M.jogando || !int(q.e.t, 1, 1e14) || !(g.j < M.j || (g.j === M.j && g.pid < N().me))) return;
    for (const o of M.gente.values()) if (o !== g && o.j < g.j) return;
    const dif = q.e.t - agora();
    if (Math.abs(dif) < 36e5 && Math.abs(dif - N().N.dif) > 1500) N().acertar(dif);
  }
  const lista = () => [...M.gente.values()].sort((a, b) => (b.gr === M.gr && M.gr ? 1 : 0) - (a.gr === M.gr && M.gr ? 1 : 0) || a.n.localeCompare(b.n) || (a.pid < b.pid ? -1 : 1));
  const mudo = (g) => M.mudos.has(g.pid) || !!(g.apelido && M.mudos.has('n:' + g.apelido.toLowerCase()));
  function silenciar(pid, sim) {
    const g = M.gente.get(pid); if (!g) return;
    for (const k of [g.pid].concat(g.apelido ? ['n:' + g.apelido.toLowerCase()] : [])) { if (sim) M.mudos.add(k); else M.mudos.delete(k); }
    if (sim) { M.balao.delete(pid); M.convites.delete(pid); }
  }
  // nome de um lugar, mesmo de um andar que este computador ainda não montou
  function lugar(id, xy) {
    const Ab = G.S.Aberto, tr = Ab.TREM.exec(id);
    if (id === Ab.ID) return xy ? Ab.nome(Ab.codigo(xy[0], xy[1])) : 'Mundo aberto';
    if (tr) return 'No trem para ' + Ab.CID[+tr[2]].n;
    if (G.D.MAPS[id]) return G.D.MAPS[id].name;
    const D = G.S.Dungeon.le(id); return D ? D.T.n + ' · andar ' + D.andar : 'Em algum lugar';
  }

  // ------------------------------------------------------------ conversa
  const limpaFala = (s) => String(s == null ? '' : s).normalize('NFC').replace(FALA_RUIM, '').replace(/\s+/g, ' ').trim().slice(0, FALA_MAX);
  const digitando = (s) => String(s).normalize('NFC').replace(FALA_RUIM, '').slice(0, FALA_MAX);
  function guarda(f) {
    f.t = agora(); M.falas.push(f); if (M.falas.length > 60) M.falas.shift();
    if (f.pid) M.balao.set(f.pid, { txt: f.txt, t: f.t });
    G.emit('on:fala', f);
  }
  const aviso = (s, c) => guarda({ sis: 1, txt: s, c });
  function falar(s) {
    s = limpaFala(s); if (!s || !M.jogando) return { ok: false };
    if (agora() - M.tFala < FALA_RITMO) return { ok: false, why: 'Espere um instante antes de falar de novo.' };
    M.tFala = agora();
    M.minhas.push([++M.seq, s]); if (M.minhas.length > FALAS) M.minhas.shift();
    M.mundo.set({ w: M.minhas });
    guarda({ pid: N().me, n: G.st.hero.name, txt: s, eu: 1 });
    return { ok: true };
  }
  function lerFalas(q, g) {
    let ult = M.visto.get(q.id) || 0;
    for (const [n, t] of seqs(q.e.w).sort((a, b) => a[0] - b[0])) {
      if (n <= ult) continue;
      ult = n; M.visto.set(q.id, n);
      const s = limpaFala(t); if (!s || mudo(g) || !M.jogando) continue;
      // quem dispara falas sem parar é ignorado por um tempo
      const r = (M.ritmo.get(q.id) || []).filter((x) => agora() - x < 8000); r.push(agora()); M.ritmo.set(q.id, r);
      if (r.length > 5) continue;
      guarda({ pid: q.id, n: g.n, txt: s, gr: !!(M.gr && g.gr === M.gr) });
    }
  }

  // ------------------------------------------------------------ grupo
  const antesDe = (a, b) => a.gt < b.gt || (a.gt === b.gt && a.pid < b.pid);
  const membros = () => (M.gr ? [...M.gente.values()].filter((g) => g.gr === M.gr).sort((a, b) => (antesDe(a, b) ? -1 : 1)) : []);
  const doGrupo = (pid) => { const g = M.gente.get(pid); return !!(M.gr && g && g.gr === M.gr); };
  function convidar(pid) {
    const g = M.gente.get(pid); if (!g) return { ok: false, why: 'Essa pessoa já saiu.' };
    if (g.ab !== !!G.st.on.ab) return { ok: false, why: g.n + ' está em outro mundo (' + (g.ab ? 'o mundo aberto' : 'o Bastião da Fenda') + ').' };
    if (doGrupo(pid)) return { ok: false, why: g.n + ' já está no seu grupo.' };
    if (membros().length >= GRUPO - 1) return { ok: false, why: 'O grupo já está cheio (quatro pessoas).' };
    if (!M.gr) { M.gr = N().rnd(8); M.gt = Math.round(N().agora()); }
    M.iv[pid] = agora(); publicaConvites(); perfil();
    return { ok: true };
  }
  function publicaConvites() { const o = {}; let n = 0; for (const p in M.iv) { o[p] = M.gr; n++; } M.mundo.set({ iv: n ? o : null }); }
  function lerConvite(q, g) {
    const iv = q.e.iv, gr = iv && typeof iv === 'object' && Object.prototype.hasOwnProperty.call(iv, N().me) ? txt(iv[N().me], ID) : '';
    if (!gr) { M.convites.delete(q.id); return; }
    if (gr === M.gr || mudo(g) || (G.st && g.ab !== !!G.st.on.ab)) return;
    const c = M.convites.get(q.id); if (c && c.gr === gr) return;
    M.convites.set(q.id, { pid: q.id, n: g.n, gr, t: agora() });
    G.emit('on:convite', M.convites.get(q.id));
  }
  const convite = () => { let r = null; for (const c of M.convites.values()) if (!r || c.t > r.t) r = c; return r; };
  function aceitar(pid) {
    const c = pid ? M.convites.get(pid) : convite(); if (!c) return { ok: false, why: 'Nenhum convite no momento.' };
    M.convites.delete(c.pid);
    if ([...M.gente.values()].filter((g) => g.gr === c.gr).length >= GRUPO) return { ok: false, why: 'Esse grupo já está cheio.' };
    M.gr = c.gr; M.gt = Math.round(N().agora()); M.iv = {}; publicaConvites(); perfil();
    return { ok: true, n: c.n };
  }
  function recusar(pid) { M.convites.delete(pid); }
  function sairDoGrupo() { if (!M.gr) return; M.gr = ''; M.gt = 0; M.iv = {}; M.eram = new Map(); publicaConvites(); perfil(); }
  function cuidaGrupo() {
    const a = agora(); let muda = false;
    for (const p in M.iv) if (a - M.iv[p] > CONVITE || doGrupo(p) || !M.gente.has(p)) { delete M.iv[p]; muda = true; }
    for (const c of [...M.convites.values()]) if (a - c.t > CONVITE) M.convites.delete(c.pid);
    if (muda) publicaConvites();
    const l = membros();
    // dois aceitaram a última vaga ao mesmo tempo: quem chegou depois sai
    if (l.filter((g) => antesDe(g, { gt: M.gt, pid: N().me })).length >= GRUPO) { sairDoGrupo(); G.emit('on:grupo', { cheio: 1 }); return; }
    const eram = M.eram, sao = new Map(l.map((g) => [g.pid, g.n]));
    M.eram = sao;
    for (const [p, n] of sao) if (!eram.has(p)) G.emit('on:grupo', { entrou: n });
    for (const [p, n] of eram) if (!sao.has(p)) G.emit('on:grupo', { saiu: n });
  }

  // ------------------------------------------------------------ o mapa em que estou
  function mapa(spec) {
    if (!M.jogando) return;
    if (M.mapaId !== spec.id || !M.mapa) {
      if (M.mapa) M.mapa.sair();
      M.mapaId = spec.id; M.outros = new Map(); M.porId = {};
      for (const s of spec.ents || []) if (s.id) M.porId[s.id] = s;
      M.mapa = N().canal('m.' + spec.id);
      M.mapa.ao = aoMapa;
      publicaMortos(); publicaAlavancas();
    }
    perfil();
  }
  function posicao(x, y, dir) { if (M.mapa) M.mapa.set({ p: [x, y, dir] }); }
  function aoMapa(ev, q, ks) {
    if (ev === 'saiu') { M.outros.delete(q.id); return; }
    if (ks.includes('p')) lerPosicao(q);
    if (ks.includes('k')) lerMortos(q.e.k);
    if (ks.includes('f')) lerAlavancas(q.e.f);
  }
  function lerPosicao(q) {
    const p = q.e.p; if (!Array.isArray(p) || !int(p[0], 0, 400) || !int(p[1], 0, 400) || !int(p[2], 0, 3)) return;
    let o = M.outros.get(q.id);
    if (!o) { M.outros.set(q.id, (o = { pid: q.id, fila: [], mov: false, prog: 0, passo: 0 })); poe(o, p); return; }
    o.fila.push([p[0], p[1], p[2]]);
    if (o.fila.length > 7) { o.mov = false; o.fila = []; poe(o, p); }
  }
  function poe(o, p) { o.x = o.fx = p[0]; o.y = o.fy = p[1]; o.dir = p[2]; o.px = o.x * 16; o.py = o.y * 16; o.parado = 0; }
  // os outros jogadores andam casa a casa até onde disseram que estão
  function anda(dt) {
    for (const o of M.outros.values()) {
      let resto = dt * VEL * (1 + 0.22 * o.fila.length), voltas = 0;
      while (resto > 0 && voltas++ < 12) {
        if (!o.mov) {
          const p = o.fila.shift(); if (!p) { o.parado = (o.parado || 0) + dt; break; }
          const d = Math.max(Math.abs(p[0] - o.x), Math.abs(p[1] - o.y));
          if (d === 0) { o.dir = p[2]; continue; }
          if (d > 6) { poe(o, p); continue; }
          o.fx = o.x; o.fy = o.y; o.x = p[0]; o.y = p[1]; o.dir = p[2]; o.mov = true; o.prog = 0; o.dist = d; o.passo++; o.parado = 0;
        }
        const falta = (1 - o.prog) * o.dist;
        if (resto >= falta) { resto -= falta; o.mov = false; o.prog = 1; } else { o.prog += resto / o.dist; resto = 0; }
      }
      const k = o.mov ? o.prog : 1;
      o.px = lerp(o.fx, o.x, k) * 16; o.py = lerp(o.fy, o.y, k) * 16;
      o.andando = o.mov || o.parado < 0.12;
    }
  }

  // ------------------------------------------------------------ monstros: os mesmos para todos
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const PARADOS = new Set(['npc', 'sign', 'board', 'chest', 'save', 'lever', 'gate', 'obj', 'warp', 'mirror', 'beam', 'receptor', 'block', 'plate', 'item']);
  // caminho que o monstro repete para sempre: sorteado pelo nome dele, então é igual em todos os computadores.
  // Cada posição da lista vale um passo de tempo (450 ms); as repetidas são paradas.
  function rota(m, s) {
    const c = m._rotas || (m._rotas = {}); if (c[s.id]) return c[s.id];
    const p0 = G.S.World.entPos(m, s), R = mulberry32(hash(m.id + ':' + s.id)), raio = s.wander == null ? 0 : s.wander;
    const ocup = m._ocup || (m._ocup = new Set()), nova = !ocup.size;
    if (nova) for (const o of m.spec.ents || []) {
      if (!(PARADOS.has(o.t) || o.t === 'enemy')) continue;
      const q = G.S.World.entPos(m, o); if (!q) continue;
      for (let i = 0; i < (o.w || 1); i++) for (let j = 0; j < (o.h || 1); j++) ocup.add((q[0] + i) + ',' + (q[1] + j));
    }
    const livre = (x, y) => m.inside(x, y) && Math.abs(x - p0[0]) <= raio && Math.abs(y - p0[1]) <= raio && !(m.tileSolid(x, y) && m.bAt(x, y) !== 3) && ((x === p0[0] && y === p0[1]) || !ocup.has(x + ',' + y));
    const ida = [[p0[0], p0[1], s.dir || 0]];
    if (raio > 0) {
      let x = p0[0], y = p0[1], d = Math.floor(R() * 4);
      for (let n = 0; n < 18; n++) {
        if (R() < 0.45) d = Math.floor(R() * 4);
        for (let t = 0; t < 4; t++) { const [dx, dy] = G.S.World.DIRS[d]; if (livre(x + dx, y + dy)) { x += dx; y += dy; ida.push([x, y, d]); break; } d = (d + 1 + Math.floor(R() * 3)) % 4; }
        if (R() < 0.42) { const w = 1 + Math.floor(R() * 5); for (let k = 0; k < w; k++) ida.push([x, y, d]); }
      }
    }
    const volta = [];
    for (let i = ida.length - 2; i > 0; i--) { const a = ida[i + 1], b = ida[i], dx = b[0] - a[0], dy = b[1] - a[1]; volta.push([b[0], b[1], dx > 0 ? 2 : dx < 0 ? 1 : dy < 0 ? 3 : dy > 0 ? 0 : volta.length ? volta[volta.length - 1][2] : b[2]]); }
    const L = ida.concat(volta); L.fase = Math.floor(R() * 1000);
    return (c[s.id] = L);
  }
  // leva o monstro (entidade da tela) até onde ele deve estar agora. eu: { x, y, tx, ty } — ele não pisa em mim
  function monstro(e, m, eu) {
    const L = rota(m, e.s); if (L.length < 2) { e.ri = 0; return; }
    const i = (Math.floor(N().agora() / PASSO) + L.fase) % L.length;
    const minha = (p) => (p[0] === eu.x && p[1] === eu.y) || (p[0] === eu.tx && p[1] === eu.ty);
    if (e.ri == null || e.ri >= L.length) { if (minha(L[i])) return; e.ri = i; e.x = L[i][0]; e.y = L[i][1]; e.dir = L[i][2]; e.mv = null; return; }
    for (let n = 0; n < L.length && !e.mv && e.ri !== i; n++) {
      const atras = (i - e.ri + L.length) % L.length;
      if (atras > 16) { if (minha(L[i])) return; e.ri = i; e.x = L[i][0]; e.y = L[i][1]; e.dir = L[i][2]; return; }
      const j = (e.ri + 1) % L.length, p = L[j];
      if (p[0] === e.x && p[1] === e.y) { e.ri = j; e.dir = p[2]; continue; }
      if (minha(p)) return; // espera eu sair da frente
      e.mv = { fx: e.x, fy: e.y, p: 0, d: atras > 2 ? 0.18 : 0.43 }; e.x = p[0]; e.y = p[1]; e.dir = p[2]; e.step = (e.step | 0) + 1; e.ri = j;
    }
  }
  // vencidos: cada um conta para os outros quando o monstro volta. Chefes não entram: cada pessoa tem o seu
  function publicaMortos() {
    if (!M.mapa) return;
    const o = {}; let n = 0;
    for (const id in M.porId) { const s = M.porId[id]; if (s.t !== 'enemy' || s.boss) continue; const f = G.S.Online.morto(M.mapaId, id); if (f > 0) { o[id] = G.st.on.mortos[M.mapaId + ':' + id]; n++; } }
    M.mapa.set({ k: n ? o : null });
  }
  function lerMortos(k) {
    if (!k || typeof k !== 'object') return;
    const a = N().agora(); let muda = false;
    for (const id of Object.keys(k).slice(0, 60)) {
      const s = Object.prototype.hasOwnProperty.call(M.porId, id) ? M.porId[id] : null, v = k[id];
      if (!s || s.t !== 'enemy' || s.boss || !int(v, 1, 1e14) || v <= a || v > a + (s.volta || 180) * 1000 + 5000) continue;
      const c = M.mapaId + ':' + id;
      if (v > (G.st.on.mortos[c] || 0) + 1500) { G.st.on.mortos[c] = v; muda = true; }
    }
    if (muda) publicaMortos();
  }
  // alavancas: quem puxa abre o portão para todos do andar
  const ehAlavanca = (f) => { for (const id in M.porId) if (M.porId[id].t === 'lever' && M.porId[id].flag === f) return true; return false; };
  function publicaAlavancas() {
    if (!M.mapa) return;
    const o = {}; let n = 0;
    for (const id in M.porId) { const s = M.porId[id]; if (s.t === 'lever' && G.st.flags[s.flag]) { o[s.flag] = 1; n++; } }
    M.mapa.set({ f: n ? o : null });
  }
  function lerAlavancas(f) {
    if (!f || typeof f !== 'object') return;
    let muda = false;
    for (const k of Object.keys(f).slice(0, 12)) if (ehAlavanca(k) && !G.st.flags[k]) { G.st.flags[k] = 1; muda = true; }
    if (muda) { publicaAlavancas(); G.emit('on:alavanca'); }
  }

  // ------------------------------------------------------------ lutas
  // a luta que está acontecendo com este monstro (a dos outros), ou null
  function lutaEm(ent) {
    if (!M.mapa) return null;
    let r = null;
    for (const q of M.mapa.pares.values()) {
      const b = q.e.b; if (!Array.isArray(b) || b[1] !== ent || !txt(b[0], ID)) continue;
      const z = b[3] ? 1 : 0, n = int(b[2], 1, GRUPO) ? b[2] : 1, g = M.gente.get(q.id);
      if (r && b[0] === r.id) { r.n = Math.max(r.n, n); r.z = Math.max(r.z, z); r.quem.push(q.id); }
      else if (!r || z > r.z || (z === r.z && b[0] < r.id)) r = { id: b[0], n, z, quem: [q.id], v: g ? g.v : versao() };
    }
    return r;
  }
  function porQueNao(l) {
    if (l.v !== versao()) return 'Essa pessoa está em outra versão do jogo. Recarreguem a página para lutar juntos.';
    if (M.feitas.has(l.id)) return 'Você já saiu desta luta. Espere ela acabar.';
    if (l.n >= GRUPO) return 'Esta luta já tem quatro heróis.';
    return null;
  }
  // F perto de um monstro: aviso a todos na hora e a tela começa a transição
  function chama(s) {
    if (M.luta) return { ok: false, why: 'Você já está lutando.' };
    const l = lutaEm(s.id), por = l && porQueNao(l);
    if (por) return { ok: false, why: por };
    M.luta = { ent: s.id, s, id: l ? l.id : N().rnd(8), minha: !l, P: null };
    if (M.mapa) M.mapa.set({ b: [M.luta.id, s.id, 1, 0] });
    perfil();
    return { ok: true, junto: !!l, n: l ? l.n : 0 };
  }
  // no meio da transição: se outra pessoa apertou F no mesmo monstro ao mesmo tempo, vira uma luta só
  function abre() {
    const L = M.luta; if (!L) return null;
    const l = lutaEm(L.ent);
    if (l && l.id !== L.id && !porQueNao(l) && (l.z || l.id < L.id || !L.minha)) { L.id = l.id; L.minha = false; }
    const Lu = G.S.Luta, h = G.st.hero, s = L.s;
    const o = { id: L.id, canal: N().canal('l.' + L.id), eu: N().me, ficha: Lu.ficha(h), look: h.look };
    if (L.minha) { o.seed = Math.floor(N().cfg.sorte() * 4294967296); o.enc = { g: s.group.map((x) => x.slice(0, 2)), b: s.boss ? 1 : 0, nf: 0, e: s.id, m: M.mapaId }; }
    L.P = Lu.abrir(o);
    marcaLuta();
    return L.P;
  }
  // começo da luta: espero um instante por quem já está entrando, para ninguém perder a batalha inteira
  function segura() {
    const L = M.luta, P = L && L.P;
    if (!P || !P.souDono() || P.log.length > 1 || agora() - P.inicio > 2600 || P.ps.length >= GRUPO) return null;
    for (const q of M.mapa.pares.values()) { const b = q.e.b, g = M.gente.get(q.id); if (g && Array.isArray(b) && b[1] === L.ent && !b[3] && g.v === versao() && !P.ps.some(([p]) => p === q.id)) return g; }
    return null;
  }
  function marcaLuta() {
    const L = M.luta; if (!L || !M.mapa) return;
    const P = L.P, n = P && P.motor && P.motor.B ? Math.max(1, P.motor.B.units.filter((u) => u.kind === 'hero').length) : 1;
    M.mapa.set({ b: [L.id, L.ent, n, P && P.k >= 0 ? 1 : 0] });
  }
  // a luta que eu abri ou em que entrei é mesmo contra o monstro que estou vendo?
  function lutaCerta() { const L = M.luta, P = L && L.P; return !!(P && P.enc && P.enc.e === L.ent && P.enc.m === M.mapaId && JSON.stringify(P.enc.g) === JSON.stringify(L.s.group.map((x) => x.slice(0, 2)))); }
  function fimLuta() {
    const L = M.luta; if (!L) return;
    if (L.P) { L.P.fechar(); M.velhas.push(L.P); }
    M.feitas.add(L.id); M.luta = null;
    if (M.mapa) M.mapa.set({ b: null });
    perfil();
  }
  // alguém do grupo começou a lutar aqui perto?
  function chamado(eu) {
    if (!M.gr || M.luta || !M.mapa) return null;
    for (const q of M.mapa.pares.values()) {
      const b = q.e.b, o = M.outros.get(q.id);
      if (!doGrupo(q.id) || !o || !Array.isArray(b) || !b[3] || !Object.prototype.hasOwnProperty.call(M.porId, b[1])) continue;
      if (Math.max(Math.abs(o.x - eu.x), Math.abs(o.y - eu.y)) > PERTO) continue;
      const s = M.porId[b[1]], l = lutaEm(b[1]);
      if (s.t === 'enemy' && l && l.id === b[0] && !porQueNao(l)) return { s, n: M.gente.get(q.id).n };
    }
    return null;
  }

  // ------------------------------------------------------------ relógio do mundo: chamar ~10 vezes por segundo
  function tick() {
    if (!M.on) return;
    N().tick();
    M.velhas = M.velhas.filter((p) => p.tick());
    Ch().tick();
    if (!M.jogando || !G.st) return;
    if (M.luta && M.luta.P) { M.luta.P.tick(); marcaLuta(); }
    const a = agora();
    if (a - M.tPerfil > 600) { perfil(); cuidaGrupo(); }
    if (a - M.tRelogio > 9000) { M.tRelogio = a; M.mundo.set({ t: Math.round(N().agora()) }); if (M.mapa) publicaMortos(); }
  }
  return {
    M, GRUPO, FALA_MAX, PASSO, entrar, jogar, parar, sair, perfil, lista, lugar, mudo, silenciar, falar, digitando, limpaFala, aviso,
    membros, doGrupo, convidar, convite, aceitar, recusar, sairDoGrupo, mapa, posicao, anda, rota, monstro,
    publicaMortos, publicaAlavancas, lutaEm, porQueNao, chama, abre, segura, lutaCerta, fimLuta, chamado, tick, versao,
    get jogando() { return M.jogando; }, get luta() { return M.luta; }, get outros() { return M.outros; }, get gente() { return M.gente; }, get falas() { return M.falas; }, get balao() { return M.balao; },
  };
})();
G.S.Mundo = Mundo;

// =====================================================================
//  ELDORIA · coisas no chão — um jogador larga, outro pega (só no online)
//  Quem largou é o único que decide quem leva, então duas pessoas nunca
//  ficam com a mesma coisa. No canal 'mundo':
//   · ch  o que eu larguei     { coisa: [mapa, x, y, conteúdo, grupo] }
//   · pg  o que eu quero pegar { coisa: senha }, e -senha quando já peguei
//   · dd  a quem eu dei        { coisa: [pessoa, senha] }
//  O pedido vai, o dono responde, a coisa entra na bolsa de quem pediu, o
//  "já peguei" volta e só então ela sai do mundo. O que foi largado mora no
//  salvamento de quem largou (st.on.chao) até alguém confirmar que levou:
//  se ninguém pega, ou se a conexão ou o jogo cai, volta para a bolsa dele.
// =====================================================================
const Chao = (() => {
  const Mu = () => G.S.Mundo, N = () => G.S.Net, W = () => Mu().M;
  const MAX = 12, ESPACO = 1100; // coisas de cada pessoa no chão, e quanto elas podem ocupar (a sala do Claude aceita 4 KB por pessoa)
  const MAX_N = 9999, MAX_OURO = 99999;
  const RESPOSTA = 7000, REPETE = 2000; // quanto espero o dono responder, e de quanto em quanto tempo peço de novo
  const RECIBO = 3e5;      // o "já peguei" fica à vista até o dono sumir com a coisa, ou por este tempo
  const COISA = /^[a-z0-9]{7}$/, MAPA = /^on_[a-z0-9_]{2,40}$/, GRUPO = /^[a-z0-9]{4,12}$/;
  const VESTE = ['arma', 'escudo', 'armadura', 'capacete', 'botas', 'acess'];
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const tem = (o, k) => (o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
  const agora = () => N().cfg.agora();
  const meu = () => (G.st && G.st.on && G.st.on.chao) || {};

  let deles = new Map();   // pessoa -> Map(coisa -> o que é e onde está)
  let pedindo = new Map(); // coisa -> { dono, n (senha), t, d }
  let recibos = new Map(); // coisa -> { dono, n, t }
  let dei = new Map();     // coisa minha -> { pid, n, antes: Map(pessoa -> senha), sem: desde quando o pedido sumiu }
  let soltas = new Map();  // coisa que dei e saí do mundo antes do "já peguei" -> { pid, n, ch, t, slot }
  let ritmo = new Map(), avisei = new Set(), vez = 0, foto = null, voltou = 0;
  function zera() { deles = new Map(); recibos = new Map(); soltas = new Map(); ritmo = new Map(); avisei = new Set(); para(); }
  // volto ao saguão: paro de pedir, mas quem me deu algo ainda precisa ver o "já peguei", e quem eu escolhi, a resposta
  function para() { pedindo = new Map(); dei = new Map(); vez++; return Object.assign({ pg: pedidos() }, estado({})); }

  // ------------------------------------------------------------ o que cabe num recado
  const base = (it) => G.S.Items.base(it);
  const podeLargar = (it) => { const b = base(it); return !!b && (b.stack ? b.slot === 'cons' || b.slot === 'mat' : VESTE.includes(b.slot)); };
  // ouro [0, n] · pilha [item, n] · peça [item, nível, raridade, forja, camada, afixo, valor, ...]
  function fecha(d) {
    if (d.ouro) return [0, d.ouro];
    const it = d.it; if (base(it).stack) return [it.id, it.n];
    const o = [it.id, it.lvl || 1, G.D.RARITY[it.rar || 'comum'].ix, it.plus | 0, it.tier | 0];
    for (const [k, v] of it.aff || []) o.push(k, v);
    return o;
  }
  // devolve { ouro } ou { it }; null se algo não existir no jogo
  function abre(o) {
    if (!Array.isArray(o) || o.length < 2) return null;
    if (o[0] === 0) return o.length === 2 && int(o[1], 1, MAX_OURO) ? { ouro: o[1] } : null;
    const id = o[0], b = typeof id === 'string' ? tem(G.D.ITEMS, id) : null;
    if (!b || !podeLargar(id)) return null;
    if (b.stack) return o.length === 2 && int(o[1], 1, MAX_N) ? { it: { id, n: o[1] } } : null;
    if (o.length < 5 || o.length > 5 + 2 * 6 || !int(o[1], 1, 24) || !int(o[2], 0, 4) || !int(o[3], 0, 5) || !int(o[4], 0, G.D.TIERS.length - 1)) return null;
    const aff = [];
    for (let i = 5; i < o.length; i += 2) { if (!G.S.Items.valeAfixo(o[i], o[i + 1])) return null; aff.push([o[i], o[i + 1]]); }
    return { it: { uid: uid('i'), id, rar: b.rar || G.D.RAR_ORDER[o[2]], lvl: o[1], plus: o[3], aff, tier: b.tiered ? o[4] : 0 } };
  }
  function le(v) {
    if (!Array.isArray(v) || v.length !== 5 || typeof v[0] !== 'string' || !MAPA.test(v[0]) || !int(v[1], 0, 400) || !int(v[2], 0, 400)) return null;
    const d = abre(v[3]); if (!d) return null;
    return Object.assign(d, { m: v[0], x: v[1], y: v[2], gr: typeof v[4] === 'string' && GRUPO.test(v[4]) ? v[4] : '' });
  }
  const nome = (d) => (d.ouro ? fmtGold(d.ouro) + ' de ouro' : G.S.Items.name(d.it) + (d.it.n > 1 ? ' ×' + d.it.n : ''));
  const cor = (d) => (d.ouro ? '#feae34' : base(d.it).stack ? '#f4ecd8' : G.S.Items.color(d.it));
  const icone = (d) => (d.ouro ? 'coin' : base(d.it).ic);
  const poeNaBolsa = (d) => { if (d.ouro) G.S.Inv.gold(d.ouro); else { G.S.Inv.addItem(d.it); if (base(d.it).stack) G.emit('item', d.it.id); } };
  // cada mudança vai para o salvamento na hora: a bolsa e o chão são gravados juntos
  const guarda = () => G.S.Online.write();

  // ------------------------------------------------------------ o que os outros veem
  const conta = (d) => [d.m, d.x, d.y, fecha(d), d.gr || 0];
  function estado(L) {
    const ch = {}, dd = {}; let n = 0, k = 0;
    for (const id in L) { const p = dei.get(id); ch[id] = conta(L[id]); n++; if (p && p.pid) { dd[id] = [p.pid, p.n]; k++; } }
    for (const [id, s] of soltas) { ch[id] = s.ch; dd[id] = [s.pid, s.n]; n++; k++; }
    return { ch: n ? ch : null, dd: k ? dd : null };
  }
  function publica() { vez++; W().mundo.set(estado(meu())); }
  function pedidos() { const o = {}; let n = 0; for (const [id, q] of pedindo) { o[id] = q.n; n++; } for (const [id, q] of recibos) { o[id] = -q.n; n++; } return n ? o : null; }
  function publicaPedidos() { W().mundo.set({ pg: pedidos() }); }

  // ------------------------------------------------------------ largar e pegar de volta
  // o: { it, n } ou { ouro: n }; onde: [x, y]
  function larga(o, onde) {
    const st = G.st, L = meu(), I = G.S.Inv;
    if (!Mu().jogando || !W().mapaId || !st.on.chao) return { ok: false, why: 'Só dá para largar coisas no mundo online.' };
    const d = { m: W().mapaId, x: onde[0], y: onde[1], gr: Mu().membros().length ? W().gr : '', em: agora() }, it = o.it; // em grupo, só o grupo pega
    if (it) {
      if (!st.inv.includes(it)) return { ok: false, why: 'Isso não está mais na sua bolsa.' };
      if (!podeLargar(it)) return { ok: false, why: 'Itens de missão ficam sempre com você.' };
      d.it = base(it).stack ? { id: it.id, n: clamp(Math.floor(o.n) || 1, 1, Math.min(it.n, MAX_N)) } : it;
    } else {
      d.ouro = Math.min(Math.floor(o.ouro) || 0, st.gold, MAX_OURO);
      if (d.ouro < 1) return { ok: false, why: 'Você não tem ouro para largar.' };
    }
    if (!abre(fecha(d))) return { ok: false, why: 'Isto não pode ser largado.' };
    if (Object.keys(L).length + soltas.size >= MAX || JSON.stringify([estado(L).ch, conta(d)]).length > ESPACO) return { ok: false, why: 'Já tem muita coisa sua no chão. Espere alguém pegar ou recolha antes de largar mais.' };
    if (d.ouro) I.gold(-d.ouro); else if (base(it).stack) I.remove(it.id, d.it.n); else I.removeItem(it);
    const id = N().rnd(7); L[id] = d;
    publica(); guarda(); N().tick();
    return { ok: true, id, d };
  }
  function volta(id) {
    const L = meu(), d = tem(L, id); if (!d) return { ok: false, why: 'Isso não está mais aqui.' };
    const p = dei.get(id), g = p && p.pid && Mu().gente.get(p.pid);
    if (p && p.pid) return { ok: false, why: (g ? g.n : 'Alguém') + ' está pegando isto agora.' };
    delete L[id]; dei.delete(id); poeNaBolsa(d);
    publica(); guarda(); N().tick();
    return { ok: true, volta: true, d };
  }
  // tudo o que ninguém pegou volta para a bolsa. saindo: o que já dei fica anotado até o outro confirmar
  function recolhe(saindo) {
    const L = meu(), l = [], c = W().mundo, avisado = !!c && !c.sujo.has('dd');
    for (const id of Object.keys(L)) {
      const p = dei.get(id), d = L[id];
      if (p && p.pid) { if (!saindo) continue; if (avisado && !p.sem) { soltas.set(id, { pid: p.pid, n: p.n, ch: conta(d), t: agora(), slot: G.S.Online.slot }); dei.delete(id); continue; } }
      l.push(d); poeNaBolsa(d); delete L[id]; dei.delete(id);
    }
    if (Mu().jogando) publica();
    if (l.length && !saindo) { guarda(); N().tick(); }
    return l;
  }
  // ao abrir o personagem: o que ficou no chão quando o jogo fechou, menos o que alguém mostra que já pegou
  function devolve() {
    const L = G.st.on.chao, c = W().mundo; voltou = 0;
    if (L && typeof L === 'object') for (const id of Object.keys(L)) {
      const d = L[id]; if (!d || typeof d !== 'object') continue;
      const q = c && Array.isArray(d.dei) && c.par(d.dei[0]); if (q && tem(q.e.pg, id) === -d.dei[1]) continue;
      if (int(d.ouro, 1, MAX_OURO)) { poeNaBolsa({ ouro: d.ouro }); voltou++; }
      else if (d.it && typeof d.it === 'object' && typeof d.it.id === 'string' && tem(G.D.ITEMS, d.it.id) && podeLargar(d.it.id) && (!base(d.it).stack || int(d.it.n, 1, MAX_N))) { G.S.Inv.addItem(d.it); voltou++; }
    }
    G.st.on.chao = {};
    let muda = false; for (const [id, s] of soltas) if (s.slot === G.S.Online.slot) { soltas.delete(id); muda = true; }
    if (muda && c) publica();
  }

  // ------------------------------------------------------------ pegar o que é dos outros
  const livre = (d) => !d.gr || d.gr === W().gr;
  function pega(d) {
    if (d.meu) return volta(d.id);
    const g = Mu().gente.get(d.pid), at = acha(d.id); if (!g || !at) return { ok: false, why: 'Isso não está mais aqui.' };
    if (!livre(at)) return { ok: false, why: 'Só o grupo de ' + g.n + ' pode pegar isto.' };
    if (pedindo.has(d.id)) return { ok: true };
    if (!N().ligado()) return { ok: false, why: 'Sem conexão agora. Tente de novo em instantes.' };
    if (pedindo.size >= 6) return { ok: false, why: 'Espere chegar o que você já está pegando.' };
    pedindo.set(d.id, { dono: d.pid, nome: g.n, n: 1 + Math.floor(N().cfg.sorte() * 999999999), t: agora(), rep: agora(), d: at });
    publicaPedidos(); N().tick();
    return { ok: true };
  }
  function desisto(id, por, n) { const q = pedindo.get(id); pedindo.delete(id); publicaPedidos(); G.emit('on:perdi', { d: q.d, por, n }); }
  // o dono respondeu?
  function confere(id) {
    const q = pedindo.get(id), p = W().mundo.par(q.dono), g = Mu().gente.get(q.dono); if (g) q.nome = g.n;
    if (!p) { desisto(id, 'saiu', q.nome); return; }
    const dd = tem(p.e.dd, id), ch = tem(p.e.ch, id), para = Array.isArray(dd) ? dd[0] : '', d = ch && le(ch); if (d) d.id = id;
    if (d && para === N().me && dd[1] === q.n) { // vale mesmo se o dono acabou de voltar ao saguão
      pedindo.delete(id); recibos.set(id, { dono: q.dono, n: q.n, t: agora(), rep: agora(), k: 0 });
      poeNaBolsa(d); publicaPedidos(); guarda(); N().tick();
      G.emit('on:peguei', { d, n: q.nome });
    } else if (!g) desisto(id, 'saiu', q.nome);
    else if (!d) desisto(id, 'foi', g.n);
    else if (para && para !== N().me) { const o = Mu().gente.get(para); desisto(id, 'outro', o ? o.n : ''); }
    else if (agora() - q.t > RESPOSTA) desisto(id, 'calado', g.n);
    else if (agora() - q.rep > REPETE) { q.rep = agora(); W().mundo.repete(); } // o recado pode ter se perdido
  }
  function limpaRecibos() {
    let muda = false;
    for (const [id, r] of recibos) {
      const p = W().mundo && W().mundo.par(r.dono);
      if ((p && !tem(p.e.ch, id)) || agora() - r.t > RECIBO || recibos.size > 12) { recibos.delete(id); muda = true; }
      else if (p && r.k < 3 && agora() - r.rep > REPETE) { r.k++; r.rep = agora(); W().mundo.repete(); } // o dono ainda não viu
    }
    if (muda) publicaPedidos();
  }

  // ------------------------------------------------------------ dar o que é meu
  // q: alguém que pediu, desistiu ou já pegou
  function atende(q) {
    const pg = q.e.pg, L = meu(); let muda = false;
    if (!pg || typeof pg !== 'object') return false;
    for (const id of Object.keys(pg).slice(0, 24)) {
      const d = tem(L, id), v = pg[id]; if (!d || !int(Math.abs(v), 1, 1e9)) continue;
      const p = dei.get(id);
      if (v < 0) { if (p && p.antes.get(q.id) === -v) { entregue(id, q.id); muda = true; } continue; }
      if (p && p.pid) { if (p.pid === q.id && p.n !== v) { p.n = v; p.antes.set(q.id, v); d.dei = [q.id, v]; muda = true; } continue; } // desistiu e pediu de novo
      const g = Mu().gente.get(q.id); if (!g || (d.gr && g.gr !== d.gr)) continue;
      const o = p || { antes: new Map() }; o.pid = q.id; o.n = v; o.sem = 0; o.antes.set(q.id, v); dei.set(id, o); d.dei = [q.id, v]; muda = true;
    }
    if (muda) guarda();
    return muda;
  }
  function entregue(id, pid) {
    const L = meu(), d = L[id], g = Mu().gente.get(pid);
    delete L[id]; dei.delete(id); guarda();
    G.emit('on:pegou', { d: Object.assign({ id }, d), n: g ? g.n : 'Alguém' });
  }
  // quem eu tinha escolhido sumiu ou desistiu antes de pegar: a coisa continua no chão (espero um pouco, porque um recado velho pode chegar depois)
  function confereDados() {
    const L = meu(); let muda = false;
    for (const [id, p] of dei) {
      if (!p.pid) continue;
      const q = W().mundo.par(p.pid); if (q && int(tem(q.e.pg, id), 1, 1e9)) { p.sem = 0; continue; }
      if (!p.sem) p.sem = agora(); else if (agora() - p.sem > 1500) { p.pid = ''; p.sem = 0; if (L[id]) delete L[id].dei; muda = true; }
    }
    return muda;
  }

  // ------------------------------------------------------------ chamado pelo mundo
  // mudou algo de alguém. g: a pessoa (null: está no saguão); novo: acabei de conhecer
  function ouve(q, g, ks, novo) {
    if (!g) saiu(q.id); else if (ks.includes('ch') || ks.includes('dd')) leu(q, g, novo);
    if (soltas.size && ks.includes('pg')) soltasVistas(q);
    if (!Mu().jogando || !G.st) return;
    if (ks.includes('pg') && atende(q)) { publica(); N().tick(); }
    for (const [id, p] of [...pedindo]) if (p.dono === q.id) confere(id);
  }
  function saiu(pid) { if (deles.delete(pid)) vez++; }
  // o que dei antes de sair do mundo: já pegaram? (sem resposta, some depois de um tempo)
  function soltasVistas(q) {
    let muda = false;
    for (const [id, s] of soltas) {
      const pegou = q && q.id === s.pid && tem(q.e.pg, id) === -s.n; if (!pegou && agora() - s.t < 20000) continue;
      soltas.delete(id); muda = true; if (pegou) G.S.Online.levaram(s.slot, id);
    }
    if (muda) publica();
  }
  function leu(q, g, novo) {
    const ch = q.e.ch, dd = q.e.dd, tinha = deles.get(q.id), m = new Map(); let n = 0;
    if (ch && typeof ch === 'object') for (const id of Object.keys(ch)) {
      if (++n > MAX) break; if (!COISA.test(id)) continue;
      const d = le(ch[id]); if (!d) continue;
      const era = tinha && tinha.get(id), para = tem(dd, id);
      Object.assign(d, { id, pid: q.id, em: era ? era.em : novo ? 0 : agora(), para: Array.isArray(para) && typeof para[0] === 'string' ? para[0] : '' }); m.set(id, d);
      if (avisei.has(id)) continue; avisei.add(id); if (avisei.size > 500) avisei.delete(avisei.values().next().value);
      if (!era && !novo && Mu().jogando) { // quem larga e pega sem parar não enche a conversa dos outros
        const r = (ritmo.get(q.id) || []).filter((x) => agora() - x < 12000); r.push(agora()); ritmo.set(q.id, r);
        if (r.length <= 6) G.emit('on:largou', { g, d });
      }
    }
    if (m.size) deles.set(q.id, m); else deles.delete(q.id);
    vez++;
  }
  let tCuida = -1e15;
  function tick() {
    if (recibos.size) limpaRecibos();
    if (soltas.size) soltasVistas();
    if (!Mu().jogando || !G.st) return;
    for (const id of [...pedindo.keys()]) if (pedindo.has(id)) confere(id);
    const L = meu(), ids = Object.keys(L); if (!ids.length) return;
    let muda = dei.size > 0 && confereDados();
    if (agora() - tCuida > 500) {
      tCuida = agora();
      for (const q of W().mundo.pares.values()) if (q.e.pg && atende(q)) muda = true; // entrou no grupo depois de pedir
      let n = 0; // a masmorra de ontem fecha: o que ficou lá dentro volta
      for (const id of ids) { const d = L[id], D = d && G.S.Dungeon.le(d.m), p = dei.get(id); if (D && D.dia !== G.S.Online.dia() && d.m !== W().mapaId && !(p && p.pid)) { delete L[id]; dei.delete(id); poeNaBolsa(d); n++; } }
      if (n) { muda = true; guarda(); G.emit('on:perdi', { por: 'dia', n }); }
    }
    if (muda) { publica(); N().tick(); }
  }

  // ------------------------------------------------------------ para a tela
  // tudo o que está no chão deste mapa. O que já é de outra pessoa não aparece
  function lista(mapa) {
    const k = mapa + '|' + vez; if (foto && foto.k === k) return foto.l;
    const l = [], L = meu();
    for (const id in L) if (L[id].m === mapa) { const p = dei.get(id); l.push(Object.assign({ id, pid: N().me, meu: true, para: (p && p.pid) || '' }, L[id])); }
    for (const m of deles.values()) for (const d of m.values()) if (d.m === mapa && (!d.para || d.para === N().me)) l.push(d);
    foto = { k, l }; return l;
  }
  function acha(id) { const d = tem(meu(), id); if (d) return Object.assign({ id, pid: N().me, meu: true }, d); for (const m of deles.values()) if (m.has(id)) return m.get(id); return null; }
  const em = (mapa, x, y) => lista(mapa).some((d) => d.x === x && d.y === y);
  // o que pegar primeiro, destas casas (a primeira tem preferência): o que me deram, o que é meu, o que não posso
  function perto(mapa, casas) {
    let r = null, nota = 9;
    for (const d of lista(mapa)) { const i = casas.findIndex(([x, y]) => x === d.x && y === d.y); if (i < 0) continue; const q = i + (d.meu ? 2 : livre(d) ? 0 : 4); if (q < nota) { nota = q; r = d; } }
    return r;
  }
  const dono = (d) => { const g = Mu().gente.get(d.pid); return g ? g.n : 'alguém'; };
  return {
    MAX, MAX_OURO, zera, para, podeLargar, fecha, abre, le, nome, cor, icone, larga, volta, recolhe, devolve, pega, livre, dono, ouve, saiu, tick, lista, acha, em, perto,
    pedindo: (id) => { if (!id) return pedindo.size; const q = pedindo.get(id); return q ? Math.max(1, agora() - q.t) : 0; }, // há quanto tempo pedi
    get meus() { return Object.keys(meu()).length; }, get voltou() { const v = voltou; voltou = 0; return v; },
  };
})();
G.S.Chao = Chao;

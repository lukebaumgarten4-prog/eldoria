// =====================================================================
//  ELDORIA · mundo vivo — quem está online, onde está e o que faz
//  (sem desenho). Usa três tipos de canal do 27-sys-net.js:
//   · 'mundo'      quem está jogando, grupo, convites e conversa
//   · 'm.<mapa>'   posições, monstros vencidos, alavancas e lutas do mapa
//   · 'l.<luta>'   uma batalha em grupo (28-sys-luta.js)
//  Tudo o que vem dos outros é conferido campo por campo antes de usar.
//  Avisa a tela por eventos: on:entrou, on:saiu, on:fala, on:convite,
//  on:grupo, on:alavanca.
// =====================================================================
const Mundo = (() => {
  const N = () => G.S.Net;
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
    zera();
  }
  // volta ao saguão: continua escutando, mas o personagem some do mundo
  function parar() {
    if (!M.on || !M.jogando) return;
    if (M.luta) fimLuta();
    if (M.mapa) M.mapa.sair();
    const o = {}, fica = { on: true, mundo: M.mundo, gente: M.gente, visto: M.visto, mudos: M.mudos, velhas: M.velhas };
    for (const k in M.mundo.meu) o[k] = null;
    zera(); Object.assign(M, fica);
    M.mundo.set(o);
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
    };
  }
  const seqs = (w) => (Array.isArray(w) ? w.slice(0, FALAS).filter((f) => Array.isArray(f) && int(f[0], 1, 1e9) && typeof f[1] === 'string') : []);
  function aoMundo(ev, q, ks) {
    const antes = M.gente.get(q.id);
    if (ev === 'saiu') { M.gente.delete(q.id); M.convites.delete(q.id); if (antes && M.jogando) G.emit('on:saiu', antes); return; }
    const g = lePessoa(q, antes, ks);
    if (!g) { if (antes) { M.gente.delete(q.id); G.emit('on:saiu', antes); } return; } // está no saguão, ainda sem personagem
    M.gente.set(q.id, g);
    if (!M.visto.has(q.id)) M.visto.set(q.id, seqs(q.e.w).reduce((a, f) => Math.max(a, f[0]), 0)); // o que foi dito antes de eu chegar não aparece
    if (!antes && M.jogando) G.emit('on:entrou', g);
    if (ks.includes('w')) lerFalas(q, g);
    if (ks.includes('t') && ev === 'mudou') relogio(q, g);
    if (ks.includes('iv')) lerConvite(q, g);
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
  function lugar(id) {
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
    if (gr === M.gr || mudo(g)) return;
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
    const ocup = new Set();
    for (const o of m.spec.ents || []) {
      if (o === s || !(PARADOS.has(o.t) || o.t === 'enemy')) continue;
      const q = G.S.World.entPos(m, o); if (!q) continue;
      for (let i = 0; i < (o.w || 1); i++) for (let j = 0; j < (o.h || 1); j++) ocup.add((q[0] + i) + ',' + (q[1] + j));
    }
    const livre = (x, y) => m.inside(x, y) && Math.abs(x - p0[0]) <= raio && Math.abs(y - p0[1]) <= raio && !(m.tileSolid(x, y) && m.bAt(x, y) !== 3) && !ocup.has(x + ',' + y);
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

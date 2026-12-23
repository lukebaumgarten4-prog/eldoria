// =====================================================================
//  ELDORIA · rede — liga os jogadores do modo online (sem desenho)
//  A conversa acontece em "canais" (o mundo, um por mapa, um por batalha).
//  Em cada canal eu publico só o MEU estado e recebo o estado dos outros;
//  quem chega depois recebe o estado inteiro, e quem some sai sozinho.
//  O caminho é escolhido na hora de entrar:
//   · link publicado no Claude: a sala ao vivo da própria página;
//   · qualquer outro lugar (arquivo aberto, site, serve.js): servidores de
//     mensagens MQTT por WebSocket, vários ao mesmo tempo. Se um cair, os
//     outros levam o recado; o serve.js entra na lista quando é ele que
//     está servindo a página, então dá para jogar até sem internet.
//  Tudo o que chega dos outros é só dado, e pode vir estragado: quem usa
//  confere campo por campo (28-sys-online.js e 28-sys-luta.js).
// =====================================================================
const Net = (() => {
  const RAIZ = 'ev5s/1/'; // muda quando o formato dos recados mudar
  const PUBLICOS = Object.freeze([
    { url: 'wss://broker.emqx.io:8084/mqtt' },
    { url: 'wss://broker.hivemq.com:8884/mqtt' },
    { url: 'wss://test.mosquitto.org:8081/mqtt' },
    { url: 'wss://public.cloud.shiftr.io', usuario: 'public', senha: 'public' },
  ]);
  const BATIDA = 8000;          // estado inteiro de tempos em tempos
  const SUMIU = 27000;          // sem notícias por este tempo: saiu
  const SUMIU_OCULTO = 100000;  // aba escondida: o navegador atrasa os relógios dela
  const RITMO = 110;            // no máximo ~9 recados por segundo em cada canal
  const MAX_PARES = 60, MAX_RECADO = 12000, MAX_CHAVES = 40;
  const NOME = /^[a-z0-9][a-z0-9_.-]{0,47}$/, PID = /^[a-z0-9]{6,40}$/;
  const cfg = { agora: () => Date.now(), sorte: Math.random, brokers: null, ws: null, oculto: () => typeof document !== 'undefined' && !!document.hidden };
  const LETRAS = 'abcdefghijklmnopqrstuvwxyz0123456789';
  const rnd = (n) => { let s = ''; for (let i = 0; i < n; i++) s += LETRAS[Math.floor(cfg.sorte() * 36)]; return s; };

  const N = { me: '', estado: 'off', motivo: '', tok: 0, ponte: null, canais: new Map(), dif: 0 };

  // ------------------------------------------------------------ MQTT 3.1.1 (só QoS 0)
  const utf8 = (s) => new TextEncoder().encode(s);
  const deUtf8 = (b) => new TextDecoder().decode(b);
  function juntar(partes) { let n = 0; for (const p of partes) n += p.length; const o = new Uint8Array(n); let i = 0; for (const p of partes) { o.set(p, i); i += p.length; } return o; }
  function tam(n) { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; }
  const txt16 = (s) => { const b = utf8(s); return juntar([[b.length >> 8, b.length & 255], b]); };
  const pacote = (tipo, corpo) => juntar([[tipo], tam(corpo.length), corpo]);
  function pktLigar(id, usuario, senha, viva) {
    let f = 2; const fim = [txt16(id)];
    if (usuario != null) { f |= 0x80; fim.push(txt16(usuario)); }
    if (senha != null) { f |= 0x40; fim.push(txt16(senha)); }
    return pacote(0x10, juntar([[0, 4, 77, 81, 84, 84, 4, f, viva >> 8, viva & 255]].concat(fim)));
  }
  const pktAssinar = (pid, t) => pacote(0x82, juntar([[pid >> 8, pid & 255]].concat(t.map((x) => juntar([txt16(x), [0]])))));
  const pktLargar = (pid, t) => pacote(0xa2, juntar([[pid >> 8, pid & 255], txt16(t)]));
  const pktPublicar = (t, dados) => pacote(0x30, juntar([txt16(t), dados]));
  function lerPacotes(buf) {
    const l = []; let i = 0;
    for (;;) {
      if (i + 2 > buf.length) break;
      let n = 0, m = 1, j = i + 1, fim = false;
      while (j < buf.length && j - i <= 4) { const b = buf[j++]; n += (b & 127) * m; m *= 128; if (!(b & 128)) { fim = true; break; } }
      if (!fim) { if (j - i > 4) throw new Error('pacote com tamanho inválido'); break; }
      if (j + n > buf.length) break;
      l.push({ tipo: buf[i] >> 4, flags: buf[i] & 15, corpo: buf.slice(j, j + n) });
      i = j + n;
    }
    return { l, resto: buf.slice(i) };
  }
  function lerPublicacao(p) {
    const c = p.corpo; if (c.length < 2) return null;
    const n = (c[0] << 8) | c[1]; let i = 2 + n; if (i > c.length) return null;
    if ((p.flags >> 1) & 3) i += 2;
    return { t: deUtf8(c.subarray(2, 2 + n)), d: c.slice(i) };
  }
  // um servidor de mensagens, com religação automática
  function servidor(b, aoRecado, aoLigar) {
    const VIVA = 30;
    let ws = null, buf = new Uint8Array(0), ligado = false, fechado = false, falhas = 0, pid = 0, tPing = 0, tVolta = 0, tEspera = 0, ultimo = 0;
    const topicos = new Set();
    const prox = () => (pid = (pid % 65535) + 1);
    const cru = (x) => { if (!ws || ws.readyState !== 1) return false; try { ws.send(x); return true; } catch (e) { return false; } };
    function abrir() {
      if (fechado) return;
      let w;
      try { w = cfg.ws ? cfg.ws(b.url) : new WebSocket(b.url, ['mqtt']); } catch (e) { cair(); return; }
      ws = w; w.binaryType = 'arraybuffer';
      tEspera = setTimeout(() => { if (ws === w && !ligado) { try { w.close(); } catch (e) {} cair(); } }, 10000);
      w.onopen = () => { if (ws === w) cru(pktLigar('g' + rnd(18), b.usuario, b.senha, VIVA)); };
      w.onmessage = (ev) => {
        if (ws !== w || typeof ev.data === 'string') return;
        ultimo = Date.now();
        const d = new Uint8Array(ev.data);
        buf = buf.length ? juntar([buf, d]) : d;
        let r; try { r = lerPacotes(buf); } catch (e) { try { w.close(); } catch (x) {} cair(); return; }
        buf = r.resto; r.l.forEach(tratar);
      };
      w.onclose = () => { if (ws === w) cair(); };
      w.onerror = () => {};
    }
    function tratar(p) {
      if (p.tipo === 2) {
        if (p.corpo.length < 2 || p.corpo[1] !== 0) { try { ws.close(); } catch (e) {} return; }
        clearTimeout(tEspera); ligado = true; falhas = 0;
        if (topicos.size) cru(pktAssinar(prox(), [...topicos]));
        clearInterval(tPing);
        tPing = setInterval(() => { if (Date.now() - ultimo > VIVA * 1500) { try { ws.close(); } catch (e) {} cair(); return; } cru(new Uint8Array([0xc0, 0])); }, VIVA * 600);
        aoLigar();
      } else if (p.tipo === 3) { const m = lerPublicacao(p); if (m) aoRecado(m.t, m.d); }
    }
    function cair() {
      clearTimeout(tEspera); clearInterval(tPing);
      ligado = false; ws = null; buf = new Uint8Array(0);
      if (fechado) return;
      falhas++;
      clearTimeout(tVolta);
      tVolta = setTimeout(abrir, Math.min(30000, 1000 * 2 ** Math.min(falhas, 5)) * (0.75 + Math.random() * 0.5));
    }
    abrir();
    return {
      url: b.url, ligado: () => ligado,
      assinar(t) { topicos.add(t); if (ligado) cru(pktAssinar(prox(), [t])); },
      largar(t) { topicos.delete(t); if (ligado) cru(pktLargar(prox(), t)); },
      publicar: (t, d) => ligado && cru(pktPublicar(t, d)),
      fechar() { fechado = true; clearTimeout(tVolta); clearTimeout(tEspera); clearInterval(tPing); if (ligado) cru(new Uint8Array([0xe0, 0])); ligado = false; const w = ws; ws = null; if (w) setTimeout(() => { try { w.close(); } catch (e) {} }, 60); },
    };
  }
  // todos os servidores de uma vez: publica e escuta em todos (o recado repetido é descartado pelo número)
  function ponteMqtt(lista) {
    const p = { tipo: 'mqtt', sessao: 0, total: lista.length };
    const S = lista.map((b) => servidor(b, (t, d) => { if (t.startsWith(RAIZ) && d.length <= MAX_RECADO) recado(t.slice(RAIZ.length), deUtf8(d)); }, () => { p.sessao++; N.estado = 'ok'; tick(); }));
    p.ligados = () => S.filter((s) => s.ligado()).length;
    p.ligado = () => S.some((s) => s.ligado());
    p.assinar = (n) => S.forEach((s) => s.assinar(RAIZ + n));
    p.largar = (n) => S.forEach((s) => s.largar(RAIZ + n));
    p.publicar = (n, txt) => { const d = utf8(txt); let k = 0; for (const s of S) if (s.publicar(RAIZ + n, d)) k++; return k > 0; };
    p.fechar = () => S.forEach((s) => s.fechar());
    p.lista = () => S.map((s) => ({ url: s.url, ligado: s.ligado() }));
    return p;
  }
  // sala ao vivo do Claude: o estado de cada pessoa já é guardado e entregue por ela
  function ponteSala(sala) {
    const p = { tipo: 'claude', sala: true, sessao: 1, total: 1, ligado: () => { try { return !!sala.connected(); } catch (e) { return false; } } };
    p.ligados = () => (p.ligado() ? 1 : 0);
    p.assinar = (nome) => {
      const c = N.canais.get(nome); if (!c || c.entrando) return;
      c.entrando = true;
      Promise.resolve().then(() => sala.join(nome)).then((r) => {
        c.entrando = false;
        if (!c.vivo || N.ponte !== p) { r.leave().catch(() => {}); return; }
        c.sala = r; c.recusa = '';
        c.sujo = new Set(Object.keys(c.meu));
        r.onPeers((m) => {
          for (const q of m.left) sai(c, 'c' + q.peer);
          for (const q of m.joined.concat(m.updated)) if (!q.sameTab && q.kind === 'viewer') chega(c, 'c' + q.peer, q.presence);
        }, () => { if (c.sala === r) { c.sala = null; c.tenta = cfg.agora() + 3000; } });
        tick();
      }, (e) => { c.entrando = false; c.recusa = String((e && e.code) || 'erro'); c.tenta = cfg.agora() + (e && e.code === 'not_permitted' ? 60000 : 3000); });
    };
    p.largar = (nome, c) => { const r = c && c.sala; if (r) { c.sala = null; try { r.leave().catch(() => {}); } catch (e) {} } };
    p.fechar = () => { for (const c of N.canais.values()) p.largar(c.nome, c); };
    return p;
  }

  // ------------------------------------------------------------ canais
  const igual = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
  class Canal {
    constructor(nome) {
      this.nome = nome; this.vivo = true; this.meu = {}; this.pares = new Map();
      this.s = 0; this.sujo = new Set(); this.sessao = -1; this.tPub = -1e12; this.tCheio = -1e12; this.responder = 0;
      this.mortos = new Map(); this.pedidos = new Map();
      this.ao = null;    // (evento: 'entrou' | 'mudou' | 'saiu', par, chaves)
      this.antes = null; // chamado antes de mandar o estado inteiro
    }
    // muda campos do meu estado (null apaga); guarda uma cópia, para perceber listas alteradas no lugar
    set(o) {
      for (const k in o) {
        const v = o[k] === undefined ? null : o[k] && typeof o[k] === 'object' ? JSON.parse(JSON.stringify(o[k])) : o[k];
        if (igual(this.meu[k] === undefined ? null : this.meu[k], v)) continue;
        this.meu[k] = v; this.sujo.add(k);
      }
    }
    // manda tudo de novo e pede o estado dos outros (quando a resposta está demorando)
    repete() { this.sessao = -1; }
    lista() { return [...this.pares.values()]; }
    par(id) { return this.pares.get(id) || null; }
    sair() {
      if (!this.vivo) return;
      this.vivo = false;
      const P = N.ponte;
      if (P) {
        if (!P.sala && P.ligado()) {
          if (this.sujo.size && this.sessao === P.sessao) { const d = {}; for (const k of this.sujo) d[k] = this.meu[k]; P.publicar(this.nome, JSON.stringify({ i: N.me, s: ++this.s, d })); } // o que mudou no último instante
          P.publicar(this.nome, JSON.stringify({ i: N.me, f: 1, s: ++this.s }));
        }
        P.largar(this.nome, this);
      }
      N.canais.delete(this.nome);
    }
  }
  function canal(nome) {
    if (!NOME.test(nome)) throw new Error('nome de canal inválido: ' + nome);
    const ex = N.canais.get(nome); if (ex) return ex;
    const c = new Canal(nome);
    N.canais.set(nome, c);
    if (N.ponte) N.ponte.assinar(nome);
    return c;
  }
  const avisa = (c, ev, p, k) => { if (c.ao) { try { c.ao(ev, p, k || []); } catch (e) { console.error('canal ' + c.nome, e); } } };
  function sai(c, id) { const p = c.pares.get(id); if (!p) return; c.pares.delete(id); avisa(c, 'saiu', p); }
  function novo(c, id) {
    if (c.pares.size >= MAX_PARES) return null;
    const p = { id, e: {}, ks: {}, s: -1, t: cfg.agora(), j: cfg.agora(), furo: 0 };
    c.pares.set(id, p); return p;
  }
  // estado inteiro entregue pela sala do Claude
  function chega(c, id, estado) {
    let p = c.pares.get(id); const nasceu = !p;
    if (!p) p = novo(c, id); if (!p) return;
    p.t = cfg.agora(); p.oculto = !!estado._h;
    const mudou = [], nv = {};
    let n = 0; for (const k in estado) { if (++n > MAX_CHAVES) break; if (estado[k] != null && k[0] !== '_') nv[k] = estado[k]; }
    for (const k in nv) if (!igual(nv[k], p.e[k])) mudou.push(k);
    for (const k in p.e) if (!(k in nv)) mudou.push(k);
    p.e = nv;
    if (nasceu) avisa(c, 'entrou', p, Object.keys(nv)); else if (mudou.length) avisa(c, 'mudou', p, mudou);
  }
  // recados dos servidores de mensagens:
  //   {i,s,p} estado inteiro · {i,s,d} só o que mudou · {i,o:1} cheguei (mandem o de vocês)
  //   {i,q:id} perdi algo seu, mande de novo · {i,s,f:1} saí
  function recado(nome, texto) {
    const c = N.canais.get(nome); if (!c || texto.length > MAX_RECADO) return;
    let m; try { m = JSON.parse(texto); } catch (e) { return; }
    if (!m || typeof m !== 'object' || typeof m.i !== 'string' || !PID.test(m.i) || m.i === N.me) return;
    const a = cfg.agora(), id = m.i;
    if (m.o || m.q === N.me) { if (!c.responder) c.responder = a + 30 + cfg.sorte() * 250; }
    const s = Number.isInteger(m.s) ? m.s : -1;
    if (m.f) { const p = c.pares.get(id); c.mortos.set(id, s); if (p && s >= p.s) sai(c, id); return; }
    const corpo = m.p || m.d;
    if (corpo && typeof corpo === 'object' && !Array.isArray(corpo) && s >= 0) {
      if (c.mortos.has(id)) { if (s <= c.mortos.get(id)) return; c.mortos.delete(id); }
      let p = c.pares.get(id); const nasceu = !p;
      if (!p) {
        if (!m.p) { if (!c.pedidos.has(id) && c.pedidos.size < MAX_PARES) c.pedidos.set(id, a); return; } // só a mudança não basta: peço o estado inteiro
        p = novo(c, id); if (!p) return;
      }
      p.t = a; c.pedidos.delete(id);
      if (m.p) p.oculto = !!m.h;
      const mudou = [];
      let n = 0;
      for (const k in corpo) {
        if (++n > MAX_CHAVES) break;
        if ((p.ks[k] | 0) > s) continue;
        p.ks[k] = s;
        if (igual(p.e[k] === undefined ? null : p.e[k], corpo[k])) continue;
        if (corpo[k] === null) delete p.e[k]; else p.e[k] = corpo[k];
        mudou.push(k);
      }
      if (m.p) { for (const k in p.e) if (!(k in corpo) && (p.ks[k] | 0) <= s) { delete p.e[k]; mudou.push(k); } if (s >= p.s) p.furo = 0; }
      else if (s > p.s + 1 && !p.furo) p.furo = a;
      if (s > p.s) p.s = s;
      if (nasceu) avisa(c, 'entrou', p, Object.keys(p.e)); else if (mudou.length) avisa(c, 'mudou', p, mudou);
    } else { const p = c.pares.get(id); if (p) p.t = a; }
    // aba escondida quase não tem relógio: aproveito o recado dos outros para dar sinal de vida
    if (a - c.tCheio > BATIDA && cfg.oculto()) tick();
  }
  function tick() {
    const P = N.ponte; if (!P) return;
    const a = cfg.agora(), ok = P.ligado();
    for (const c of [...N.canais.values()]) {
      if (P.sala) {
        if (!c.sala) { if (!c.entrando && a >= (c.tenta || 0)) P.assinar(c.nome); continue; }
        // sinal de vida: a sala não avisa se alguém travou nem se a aba está escondida
        const h = cfg.oculto() ? 1 : null;
        if (a - (c.tVida || 0) >= BATIDA || h !== c.oculto) { c.tVida = a; c.oculto = h; c.vida = (c.vida | 0) + 1; c.sala.presence({ _v: c.vida, _h: h }).catch(() => {}); }
        // quem saiu enquanto eu estava fora não é anunciado: confiro a lista; e quem parou de dar sinal também sai
        if (ok && a - (c.tVe || 0) > 2500) { c.tVe = a; const la = new Set(c.sala.peers().map((q) => 'c' + q.peer)); for (const p of [...c.pares.values()]) if (a - p.t > (la.has(p.id) ? (p.oculto ? SUMIU_OCULTO : SUMIU) : 5000)) sai(c, p.id); }
        if (c.sujo.size && a - c.tPub >= 60) {
          const d = {}; for (const k of c.sujo) d[k] = c.meu[k]; c.sujo.clear(); c.tPub = a;
          c.sala.presence(d).catch((e) => { if (e && e.code === 'invalid_argument') console.error('estado grande demais em ' + c.nome, JSON.stringify(c.meu).length); });
        }
        continue;
      }
      if (ok) {
        if (c.sessao !== P.sessao) { c.sessao = P.sessao; P.publicar(c.nome, JSON.stringify({ i: N.me, o: 1 })); c.tCheio = -1e12; }
        if (a - c.tCheio >= BATIDA || (c.responder && a >= c.responder)) {
          c.responder = 0; if (c.antes) c.antes(c);
          const p = {}; for (const k in c.meu) if (c.meu[k] !== null) p[k] = c.meu[k];
          P.publicar(c.nome, JSON.stringify({ i: N.me, s: ++c.s, p, h: cfg.oculto() ? 1 : undefined }));
          c.tCheio = c.tPub = a; c.sujo.clear();
        } else if (c.sujo.size && a - c.tPub >= RITMO) {
          const d = {}; for (const k of c.sujo) d[k] = c.meu[k]; c.sujo.clear(); c.tPub = a;
          P.publicar(c.nome, JSON.stringify({ i: N.me, s: ++c.s, d }));
        }
        for (const [id, t] of c.pedidos) if (a - t > 500) { P.publicar(c.nome, JSON.stringify({ i: N.me, q: id })); c.pedidos.set(id, a + 2500); if (c.pedidos.size > 20) c.pedidos.clear(); }
        for (const p of c.pares.values()) if (p.furo && a - p.furo > 900) { p.furo = a + 1500; P.publicar(c.nome, JSON.stringify({ i: N.me, q: p.id })); }
      }
      for (const p of [...c.pares.values()]) if (a - p.t > (p.oculto ? SUMIU_OCULTO : SUMIU) && ok) sai(c, p.id);
      if (c.mortos.size > 200) c.mortos.clear();
    }
  }
  // ------------------------------------------------------------ ligar e desligar
  function usar(p) { N.ponte = p; N.estado = p.ligado() ? 'ok' : 'ligando'; for (const c of N.canais.values()) { c.sessao = -1; p.assinar(c.nome); } tick(); }
  const pausa = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
  async function ligar() {
    if (N.ponte || N.estado === 'ligando') return;
    const tok = ++N.tok, w = typeof window !== 'undefined' ? window : null;
    if (!N.me) N.me = 'e' + rnd(13);
    N.estado = 'ligando'; N.motivo = '';
    if (!cfg.brokers && w && w.claude && typeof w.claude.use === 'function') {
      let sala = null;
      try { sala = await Promise.race([w.claude.use('room'), pausa(75000, null)]); } catch (e) {}
      if (tok !== N.tok) return;
      if (!sala) { N.estado = 'so'; N.motivo = 'Este link só liga quem entrou no Claude e foi convidado para o jogo. Aqui você joga sozinho.'; return; }
      // o nome desta aba na sala é o mesmo em todos os canais
      const eu = await new Promise((r) => {
        const acha = () => { try { const p = sala.peers().find((q) => q.sameTab); if (p) { r(p.peer); return true; } } catch (e) {} return false; };
        if (acha()) return;
        let solta = null; const fim = () => { if (acha()) solta && solta(); };
        solta = sala.onPeers(fim, () => r(null));
        pausa(20000).then(() => r(null));
      });
      if (tok !== N.tok) return;
      if (!eu) { N.estado = 'so'; N.motivo = 'A sala do Claude não respondeu. Aqui você joga sozinho.'; return; }
      N.me = 'c' + eu;
      usar(ponteSala(sala));
      return;
    }
    let lista = cfg.brokers;
    if (!lista) {
      lista = PUBLICOS.slice();
      const meta = w && w.document && w.document.querySelector('meta[name="eldoria-servidor"]');
      if (meta && /^https?:$/.test(w.location.protocol)) lista.unshift({ url: (w.location.protocol === 'https:' ? 'wss://' : 'ws://') + w.location.host + '/mqtt', casa: 1 });
    }
    usar(ponteMqtt(lista));
  }
  function desligar() {
    N.tok++;
    for (const c of [...N.canais.values()]) c.sair();
    if (N.ponte) N.ponte.fechar();
    N.ponte = null; N.estado = 'off'; N.motivo = ''; N.dif = 0;
  }
  // texto curto para a tela
  function situacao() {
    const P = N.ponte;
    if (N.estado === 'so') return { ok: false, so: true, c: '#feae34', t: 'Sem servidor', d: N.motivo };
    if (!P) return { ok: false, c: '#8b8398', t: N.estado === 'ligando' ? 'Conectando…' : 'Desligado', d: '' };
    // na sala do Claude, conectado de verdade é ter entrado na sala do mundo
    const mu = P.sala && P.ligado() && N.canais.get('mundo');
    if (mu && !mu.sala) return { ok: false, c: '#feae34', t: 'Conectando…', d: mu.recusa ? 'A sala ao vivo recusou a entrada (' + mu.recusa + '). Tentando de novo.' : 'Entrando no mundo…' };
    if (P.ligado()) return { ok: true, c: '#63c74d', t: 'Conectado', d: P.tipo === 'claude' ? 'Sala ao vivo deste link.' : P.ligados() + ' de ' + P.total + ' servidores respondendo.' };
    return { ok: false, c: '#feae34', t: 'Conectando…', d: 'Procurando um servidor. Você já pode ir jogando.' };
  }
  // relógio comum: todos os que estão online contam o tempo junto
  const agora = () => cfg.agora() + N.dif;
  return { cfg, N, get me() { return N.me; }, ligar, desligar, usar, ponteSala, canal, recado, tick, situacao, agora, acertar: (d) => { N.dif = d; }, ligado: () => !!(N.ponte && N.ponte.ligado()), PID, rnd, BATIDA, SUMIU, PUBLICOS };
})();
G.S.Net = Net;

// Aparelhos de mentira para testar a conta: cada um tem o próprio armazenamento, relógio e internet, e todos falam com servidores de
// mentira que guardam, atrasam, recusam, esquecem e caem. O tempo é simulado: uma hora de jogo passa em um instante.
const nc = require('crypto'), load = require('./load.js');

// ------------------------------------------------------------ tempo e sorte
class Relogio {
  constructor(t) { this.t = t; this.n = 0; this.h = []; this.fora = new Set(); }
  em(ms, f, cada) { const q = { t: this.t + Math.max(0, +ms || 0), id: ++this.n, f, cada }; this.poe(q); return q.id; }
  poe(q) { const h = this.h; let i = h.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (h[p].t < h[i].t || (h[p].t === h[i].t && h[p].id < h[i].id)) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } }
  sai() { const h = this.h, r = h[0], u = h.pop(); if (h.length) { h[0] = u; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < h.length && (h[c].t < h[m].t || (h[c].t === h[m].t && h[c].id < h[m].id))) m = c; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return r; }
  tira(id) { if (id) this.fora.add(id); }
  async anda(ms) {
    const fim = this.t + ms;
    while (this.h.length && this.h[0].t <= fim) {
      const q = this.sai(); if (this.fora.delete(q.id)) continue; this.t = q.t; q.f();
      if (q.cada) { q.t = this.t + q.cada; this.poe(q); }
      await null; await null;
      if (!this.h.length || this.h[0].t > fim) for (let i = 0; i < 12; i++) await null; // as promessas em fila também andam
    }
    this.t = fim; for (let i = 0; i < 12; i++) await null;
  }
}
function sorte(s) { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ------------------------------------------------------------ servidor de mentira
class Servidor {
  constructor(m, nome, o) { Object.assign(this, { m, nome, ev: new Map(), con: new Set(), lat: 40, futuro: 900, max: 65000, fora: false, mudo: false, nega: '', gravou: 0, saiu: 0 }, o); } // mudo: a ligação continua aberta, mas ninguém responde
  liga(ap) {
    const s = this, rel = this.m.rel, ws = { readyState: 0, onopen: null, onmessage: null, onclose: null, onerror: null }, c = { ws, subs: new Map(), vivo: true };
    c.diz = (x) => { const t = JSON.stringify(x); s.saiu += t.length; rel.em(s.lat, () => { if (c.vivo && ws.readyState === 1 && ap.internet && ws.onmessage) ws.onmessage({ data: t }); }); };
    c.cai = () => { if (!c.vivo) return; c.vivo = false; s.con.delete(c); ap.con.delete(c); rel.em(5, () => { if (ws.readyState === 3) return; ws.readyState = 3; if (ws.onclose) ws.onclose({}); }); };
    ws.send = (t) => { if (ws.readyState !== 1) throw new Error('fechado'); if (typeof t !== 'string') throw new Error('texto'); rel.em(s.lat, () => { if (c.vivo && ap.internet) s.recebe(c, t); }); };
    ws.close = () => { ws.readyState = 3; c.vivo = false; s.con.delete(c); ap.con.delete(c); };
    rel.em(s.lat * 2, () => { if (ws.readyState === 3) return; if (s.fora || !ap.internet) { ws.readyState = 3; if (ws.onclose) ws.onclose({}); return; } ws.readyState = 1; s.con.add(c); ap.con.add(c); if (ws.onopen) ws.onopen({}); });
    return ws;
  }
  derruba() { for (const c of [...this.con]) c.cai(); }
  serve(f, e) { return f.ids ? f.ids.includes(e.id) : f.authors.includes(e.pubkey) && f.kinds.includes(e.kind) && (!f.since || e.created_at >= f.since); }
  recebe(c, t) {
    const m = JSON.parse(t);
    if (m[0] === 'REQ') { c.subs.set(m[1], m[2]); if (this.mudo) return; for (const e of this.ev.values()) if (this.serve(m[2], e)) c.diz(['EVENT', m[1], e]); c.diz(['EOSE', m[1]]); return; }
    if (m[0] === 'CLOSE') { c.subs.delete(m[1]); return; }
    if (m[0] !== 'EVENT' || this.mudo) return;
    const e = m[1], ok = (b, x) => c.diz(['OK', e.id, b, x || '']);
    if (nc.createHash('sha256').update(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content])).digest('hex') !== e.id || !/^[0-9a-f]{128}$/.test(e.sig)) return ok(false, 'invalid: bad event id');
    if (this.nega) return ok(false, this.nega);
    if (t.length > this.max) return ok(false, 'invalid: event too large');
    if (e.created_at > this.m.rel.t / 1000 + this.futuro) return ok(false, 'invalid: created_at too far in the future');
    const k = e.pubkey + e.kind + e.tags.find((x) => x[0] === 'd')[1], v = this.ev.get(k);
    if (v && v.id === e.id) return ok(true, 'duplicate: already have this event');
    if (v && (v.created_at > e.created_at || (v.created_at === e.created_at && v.id < e.id))) return ok(false, 'replaced: have newer event');
    this.ev.set(k, e); this.gravou++; ok(true);
    if (!this.mudo) for (const o of this.con) for (const [n, f] of o.subs) if (this.serve(f, e)) o.diz(['EVENT', n, e]);
  }
}

// ------------------------------------------------------------ aparelho de mentira
class Aparelho {
  constructor(m, nome, o) { Object.assign(this, { m, nome, tipo: 'computador', adianta: 0, internet: true, disco: new Map(), cota: Infinity, con: new Set(), aberto: false, claude: null, avisos: [] }, o); }
  // abre a página do jogo, na tela de título
  abre() {
    const ap = this, m = this.m, rel = m.rel, vida = (this.vida = { ok: true }), se = (f) => () => { if (vida.ok) f(); }, agora = () => Math.floor(rel.t + ap.adianta);
    const D = class extends Date { constructor(...a) { if (a.length) super(...a); else super(agora()); } static now() { return agora(); } }, Mt = Object.create(Math); Mt.random = m.rnd;
    const usado = () => { let n = 0; for (const [k, v] of ap.disco) n += k.length + v.length; return n; };
    const ls = { getItem: (k) => (ap.disco.has(k) ? ap.disco.get(k) : null), setItem(k, v) { v = String(v); if (usado() - (ap.disco.has(k) ? ap.disco.get(k).length + k.length : 0) + k.length + v.length > ap.cota) throw new Error('QuotaExceededError'); ap.disco.set(k, v); if (/^eldoria\.(save|online)\.\w+$/.test(k)) for (const x of v.matchAll(/"m(\d+)":1/g)) m.gravadas.add(+x[1]); }, removeItem: (k) => { ap.disco.delete(k); }, key: (i) => [...ap.disco.keys()][i], get length() { return ap.disco.size; } };
    const amb = { Date: D, Math: Mt, performance: { now: () => rel.t }, localStorage: ls, setTimeout: (f, ms) => rel.em(ms, se(f)), setInterval: (f, ms) => rel.em(ms, se(f), ms), clearTimeout: (i) => rel.tira(i), clearInterval: (i) => rel.tira(i) };
    if (this.claude) amb.window = { claude: this.claude };
    const G = (this.G = load({ quiet: true, conta: true, amb }).G); this.jogo = false; this.aberto = true; this.tirado = ''; this.S = G.S.Save; this.C = G.S.Conta;
    G.notify = (t) => ap.avisos.push(t); G.scene = { has: (s) => ap.jogo && s === G.SC.explore }; G.SC.explore = { syncWorld() {}, livre: () => true };
    G.guarda = () => { if (ap.jogo && G.st && !G.st.online && !G.inBattle) ap.S.quieto(); };
    G.On = { outroAparelho: (onde, sumiu) => { ap.tirado = onde + (sumiu ? ' (apagado)' : ''); G.S.Online.leave(true); ap.jogo = false; } };
    const Co = G.S.Cofre; Co.cfg.reles = [...m.servidores.keys()]; Co.cfg.ws = (u) => m.servidores.get(u).liga(ap); this.C.cfg.tipo = this.tipo;
    const faz = Co.doCodigo; Co.doCodigo = (c) => (m.chaves.has(c) ? Promise.resolve(m.chaves.get(c)) : (m.contas++, faz(c).then((k) => { m.contas--; m.chaves.set(c, k); return k; }))); // a conta de 120 mil voltas só é feita uma vez por código
    if (m.semAssinar) G.S.Cifra.assina = () => new Uint8Array(64);
    this.S.adota(); this.C.liga(); return this;
  }
  // fecha a página. de: 'vez' = o navegador fechou sem avisar
  fecha(deVez) {
    if (!this.aberto) return; if (!deVez) { this.G.guarda(0); if (this.G.st && this.G.st.online && this.G.S.Online.slot) this.G.S.Online.write(); this.C.envia(); }
    this.vida.ok = false; this.aberto = this.jogo = false; for (const c of [...this.con]) { c.ws.readyState = 3; this.m.rel.em(deVez ? 0 : 60, () => { c.vivo = false; for (const s of this.m.servidores.values()) s.con.delete(c); }); } this.con.clear();
  }
  rede(sim) { this.internet = sim; if (!sim) for (const c of [...this.con]) c.cai(); else if (this.aberto) this.C.atualiza(true); }
  mexe() { this.C.N.tGente = this.G.S.Cofre.cfg.agora(); }
  nova(cls, nome) { this.mexe(); this.G.S.Game.newGame(cls || 'mago', null, { name: nome || this.nome }); this.jogo = true; this.S.write('auto'); return this.G.st.av; }
  carrega(slot) { this.mexe(); const r = this.S.load(slot); if (r) this.jogo = true; return r; }
  // n vezes: anda, luta e deixa uma marca única na aventura. Só chega ao disco quando salvar
  joga(n = 1, salva = true) { this.mexe(); const st = this.G.st; for (let i = 0; i < n; i++) { st.stats.steps += 40; st.stats.battles++; st.time += 45; st.world.x = (st.world.x + 1) % 30; st.flags['m' + ++this.m.marca] = 1; } if (salva) this.salva(); }
  anda(n = 5) { this.mexe(); this.G.st.stats.steps += n; this.G.st.world.x += n; this.G.st.time += n; }
  salva(slot = 'auto') { this.mexe(); return this.S.write(slot); }
  titulo() { this.C.envia(); this.jogo = false; if (this.G.st && this.G.st.online) this.G.S.Online.leave(); }
  espacos() { const o = {}; for (const c of this.S.chaves('eldoria.')) { const d = this.S.abre(c); if (d) o[c.slice(8)] = d; } return o; }
  marcas() { const s = new Set(), e = this.espacos(); for (const k in e) for (const f in e[k].st.flags) if (/^m\d+$/.test(f)) s.add(+f.slice(1)); return s; }
  // o que importa em cada espaço: de quem é, a linhagem e o que foi feito (passos e lugar não contam)
  sigs() { const e = this.espacos(), o = {}; for (const k in e) { const s = e[k].st; o[k] = [s.av, s.hero.name, JSON.stringify(Object.entries(s.li).sort()), Object.keys(s.flags).sort().join(), s.stats.battles].join(' '); } return o; }
  resumo() { const e = this.espacos(); return Object.keys(e).sort().map((k) => k + '=' + e[k].st.hero.name + ':' + Object.keys(e[k].st.flags).filter((f) => /^m\d/.test(f)).length).join(' '); }
}
class Mundo {
  constructor(o) { o = o || {}; this.rel = new Relogio(o.t || Date.UTC(2026, 11, 23, 15)); this.rnd = sorte(o.semente || 1); this.marca = this.contas = 0; this.gravadas = new Set(); this.chaves = o.chaves || new Map(); this.semAssinar = !!o.semAssinar; this.servidores = new Map(); for (let i = 0; i < (o.servidores || 7); i++) { const u = 'wss://s' + (i + 1); this.servidores.set(u, new Servidor(this, u, { lat: 20 + 15 * i })); } }
  aparelho(nome, o) { return new Aparelho(this, nome, o); }
  anda(ms) { return this.rel.anda(ms); }
  // criar e entrar usam a criptografia do Node, que corre fora do relógio de mentira
  async espera(p, max = 30000) { let fim = false, r; p.then((x) => { fim = true; r = x; }, (e) => { fim = true; r = { ok: false, why: String(e && e.stack) }; }); for (let i = 0; !fim && i < max / 50;) { await new Promise((f) => (this.contas ? setTimeout(f, 2) : setImmediate(f))); if (this.contas) continue; i++; await this.anda(50); } return r; }
}
module.exports = { Mundo, Servidor, Aparelho, Relogio, sorte };

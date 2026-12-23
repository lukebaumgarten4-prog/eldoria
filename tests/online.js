// =====================================================================
//  Eldoria · testes do modo online (node tests/online.js [parte] [x10])
//  Cada "computador" é uma cópia separada do jogo; a rede entre eles é
//  simulada, com atraso, perda, repetição e troca de ordem dos recados.
//  O relógio também é simulado, então minutos de jogo passam em segundos.
// =====================================================================
const load = require('./load.js'), criaSala = require('./sala.js');
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 40) console.log('  FALHA: ' + m); } return !!c; };
const section = (n) => console.log('· ' + n);
const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ------------------------------------------------------------ rede simulada
class Rede {
  constructor(o) { this.o = Object.assign({ min: 40, max: 160, perda: 0, copias: 1 }, o); this.agora = 1e12; this.fila = []; this.cs = []; this.rnd = mulberry(o.semente || 1); this.recados = 0; this.bytes = 0; this.maior = 0; }
  liga(c, id) {
    const R = this, x = { c, id, on: true, canais: new Set() };
    c.G.S.Net.cfg.agora = () => R.agora + (x.dif || 0); c.G.S.Net.cfg.sorte = mulberry(id.length * 977 + R.cs.length * 31 + 5); c.G.S.Net.cfg.oculto = () => false;
    c.G.S.Net.N.me = id;
    c.G.S.Net.usar({ tipo: 'teste', sessao: 1, total: 1, ligado: () => x.on, ligados: () => 1, assinar: (n) => x.canais.add(n), largar: (n) => x.canais.delete(n), fechar() {}, publicar(n, txt) { if (!x.on) return false; R.manda(x, n, txt); return true; } });
    this.cs.push(x); return x;
  }
  manda(de, n, txt) {
    this.recados++; this.bytes += txt.length; this.maior = Math.max(this.maior, txt.length);
    for (const x of this.cs) if (x.canais.has(n)) for (let i = 0; i < this.o.copias; i++) {
      if (this.rnd() < this.o.perda) continue;
      this.fila.push({ t: this.quando(de, x), x, n, txt });
    }
  }
  // o atraso de cada recado; com "ordem", os de uma mesma pessoa chegam na ordem em que saíram (como numa conexão de verdade)
  quando(de, x) {
    let t = this.agora + this.o.min + this.rnd() * (this.o.max - this.o.min);
    if (this.o.ordem) { const v = x.vem || (x.vem = {}); t = v[de.id] = Math.max(t, (v[de.id] || 0) + 0.01); }
    return t;
  }
  passa(ms) {
    this.agora += ms;
    const v = this.fila.filter((m) => m.t <= this.agora); if (!v.length) return;
    this.fila = this.fila.filter((m) => m.t > this.agora); v.sort((a, b) => a.t - b.t);
    for (const m of v) if (m.x.on && m.x.canais.has(m.n)) m.x.c.G.S.Net.recado(m.n, m.txt);
  }
}
// os mesmos computadores ligados pela sala ao vivo do Claude (imitação em sala.js). As promessas dela só andam com "await folga()"
class RedeSala extends Rede {
  liga(c, id) {
    const R = this, eu = id.slice(1), x = { c, id: 'c' + eu, eu, ligado: true }, Net = c.G.S.Net;
    x.sala = criaSala({ manda: (m) => R.espalha(x, m), depois: (fn, ms) => R.fila.push({ t: R.agora + ms, fn }), agora: () => R.agora }, eu);
    // cair da rede: fico sem receber nem mandar, e depois de um tempo a sala avisa os outros
    Object.defineProperty(x, 'on', { get: () => x.ligado, set(v) { if (v === x.ligado) return; x.ligado = v; x.sala.rede(v); const vez = (x.vez = (x.vez || 0) + 1), nomes = [...x.sala.salas.keys()]; if (!v) R.fila.push({ t: R.agora + 4000, fn: () => { if (x.vez === vez) for (const n of nomes) R.espalha({ eu, ligado: true }, { s: n, de: eu, t: 'tchau' }); } }); else for (const sl of x.sala.salas.values()) { R.espalha(x, { s: sl.nome, de: eu, t: 'oi' }); sl.envia(); } } });
    Net.cfg.agora = () => R.agora + (x.dif || 0); Net.cfg.sorte = mulberry(id.length * 977 + R.cs.length * 31 + 5); Net.cfg.oculto = () => false;
    Net.N.me = x.id; Net.usar(Net.ponteSala(x.sala.api));
    this.cs.push(x); return x;
  }
  espalha(de, m) {
    if (!de.ligado) return; const txt = JSON.stringify(m); this.recados++; this.bytes += txt.length;
    for (const x of this.cs) if (x.eu !== de.eu) this.fila.push({ t: this.quando(de, x), x, sala: txt });
  }
  passa(ms) {
    this.agora += ms;
    for (let i = 0; i < 20; i++) {
      const v = this.fila.filter((m) => m.t <= this.agora); if (!v.length) break;
      this.fila = this.fila.filter((m) => m.t > this.agora); v.sort((a, b) => a.t - b.t);
      for (const m of v) if (m.fn) m.fn(); else if (m.x.ligado) m.x.sala.recebe(JSON.parse(m.sala));
    }
    this.maior = Math.max(0, ...this.cs.map((x) => x.sala.conta.maior));
  }
}
const folga = async (R) => { if (R instanceof RedeSala) for (let i = 0; i < 8; i++) await null; };
// herói pronto de um nível qualquer
function heroi(G, cls, lvl, rnd) {
  G.RNG._f = rnd;
  const Ch = G.S.Char, c = Ch.create(cls, { lvl, isHero: true });
  const C = G.D.CLASSES[cls];
  G.S.Tree.autoAttrs(c, [C.cast || (C.base.des > C.base.for ? 'des' : 'for'), 'con']);
  G.S.Tree.autoSpend(c, []);
  for (const sl of ['arma', 'armadura', 'capacete', 'botas', 'acess']) { const it = G.S.Items.gen(lvl, { slot: sl, cls, boost: 1 }); if (!Ch.canEquip(c, it)) Ch.equip(c, it); }
  Ch.full(c); return c;
}
// escolhe uma ação válida qualquer (como uma pessoa clicando)
function escolhe(G, B, rnd) {
  const C = G.S.Combat, u = B.cur, foes = C.enemiesOf(u), al = C.alliesOf(u);
  const pick = (l) => l[Math.floor(rnd() * l.length)];
  const L = [];
  if (!(u.actionUsed && u.extra <= 0)) { L.push({ kind: 'attack', target: pick(foes) }, { kind: 'attack', target: pick(foes) }); if (rnd() < 0.1) L.push({ kind: 'defend' }); if (rnd() < 0.15) L.push({ kind: 'item', id: pick(['pocao', 'eter', 'antidoto', 'bomba_fogo'].filter((i) => G.D.ITEMS[i])), target: rnd() < 0.5 ? pick(foes) : pick(al) }); }
  for (const p of G.S.Char.actives(u.c)) { const sk = G.D.SK[p.id]; if (C.whyNot(u, sk)) continue; const k = C.pickKind(sk); const t = k === 'enemy' ? pick(foes) : k === 'ally' ? pick(al) : undefined; L.push({ kind: 'skill', id: p.id, target: t }, { kind: 'skill', id: p.id, target: t }); }
  if (u.actionUsed) L.push({ kind: 'end' });
  return L.length ? pick(L) : { kind: 'end' };
}
// um jogador na batalha: joga com o ritmo de quem vê as animações
class Jog {
  constructor(R, id, o) { this.R = R; this.o = Object.assign({ ritmo: 300, demora: 900 }, o); this.c = o.ctx; this.x = R.liga(this.c, id); this.id = this.x.id; this.rnd = mulberry((o.semente || 1) * 7919 + id.charCodeAt(1)); this.prox = 0; this.fim = null; this.escolhas = 0; if (this.o.oculto) this.c.G.S.Net.cfg.oculto = () => true; }
  entra(luta, com) {
    const G = this.c.G, L = G.S.Luta;
    this.heroi = heroi(G, this.o.cls, this.o.lvl, mulberry(this.o.semente + this.id.charCodeAt(1)));
    G.RNG.seed(99);
    this.P = L.abrir(Object.assign({ id: luta, eu: this.id, canal: G.S.Net.canal('l.' + luta), ficha: L.ficha(this.heroi) }, com || {}));
    this.prox = this.R.agora;
  }
  tick() {
    if (!this.x.on) return;
    const G = this.c.G; G.S.Net.tick();
    if (!this.P) return;
    if (!this.P.tick()) { this.P = null; return; }
    if (this.fim || this.R.agora < this.prox) return;
    const r = this.P.passo();
    this.prox = this.R.agora + this.o.ritmo * (0.3 + this.rnd());
    if (r === 'fim' || this.P.acabou()) { this.fim = this.P.resultado(); this.marcaFinal = this.P.motor && this.P.motor.marca(); this.nFinal = this.P.motor && this.P.motor.n; this.erro = this.P.erro || (this.P.dessinc ? 'dessincronia ' + this.P.dessinc : ''); this.P.fechar(); return; }
    if (r === 'minha') {
      if (this.o.parado) return;
      if (this.P.esperando()) return;
      if (this.pensa == null) { this.pensa = this.R.agora + this.o.demora * this.rnd(); return; }
      if (this.R.agora < this.pensa) return;
      this.pensa = null;
      const B = this.P.motor.B;
      const a = this.o.foge && B.round >= 2 && !B.cur.actionUsed ? { kind: 'flee' } : escolhe(G, B, this.rnd);
      let v = this.P.age(a); if (!v.ok) v = this.P.age({ kind: B.cur.actionUsed ? 'end' : 'attack', target: G.S.Combat.living('E')[0] });
      if (v.ok) this.escolhas++;
    } else this.pensa = null;
  }
}
const CTX = []; const ctx = (i) => (CTX[i] = CTX[i] || load({ quiet: true }));
const CLS = Object.keys(ctx(0).G.D.CLASSES), MONS = Object.values(ctx(0).G.D.MON).filter((m) => !m.pet && !m.boss);
function novaRede(semente, o) { for (const c of CTX) if (c) { c.G.S.Net.desligar(); } o = Object.assign({ semente }, o); return o.sala ? new RedeSala(o) : new Rede(o); }
function grupo(rnd, lvl) { const l = MONS.filter((m) => Math.abs(m.lvl - lvl) <= 2); const n = 1 + Math.floor(rnd() * 2), g = []; for (let i = 0; i < n; i++) g.push([l[Math.floor(rnd() * l.length)].id, Math.max(1, lvl - 1)]); return g; }

// ------------------------------------------------------------ fichas
function testeFichas() {
  section('ficha compacta: ida e volta, e fichas estragadas');
  const { G } = ctx(0), L = G.S.Luta; let maior = 0;
  for (const cls of CLS) for (const lvl of [1, 5, 11, 20]) {
    const c = heroi(G, cls, lvl, mulberry(lvl * 77 + cls.length)), f = JSON.parse(JSON.stringify(L.ficha(c))), d = L.lerFicha(f, 2);
    maior = Math.max(maior, JSON.stringify(f).length);
    if (!ok(d, `${cls} ${lvl}: ficha aceita`)) continue;
    const a = G.S.Char.stats(c), b = G.S.Char.stats(d), s = (x) => JSON.stringify([x.at, x.maxHp, x.ca, x.vel, x.spellAtk, x.dc, x.maxRes, x.saves, x.w && [x.w.dice, x.w.atk, x.w.dmg, x.w.crit]]);
    ok(s(a) === s(b), `${cls} ${lvl}: mesmas estatísticas`);
    ok(JSON.stringify(L.ficha(d)) === JSON.stringify(f), `${cls} ${lvl}: mesma ficha de volta`);
  }
  console.log('  maior ficha: ' + maior + ' bytes');
  ok(maior < 900, 'ficha pequena: ' + maior);
  const f = L.ficha(heroi(G, 'mago', 6, mulberry(4)));
  const ruim = (o) => L.lerFicha(Object.assign(JSON.parse(JSON.stringify(f)), o), 0);
  ok(ruim({}), 'a ficha de base é aceita');
  ok(!ruim({ l: 99 }) && !ruim({ l: '6' }) && !ruim({ c: 77 }) && !ruim({ c: '__proto__' }), 'nível e classe inválidos');
  ok(!ruim({ a: [30, 30, 30, 30, 30, 30] }) && !ruim({ a: [1, 2] }) && !ruim({ a: 'x' }), 'atributos inválidos');
  ok(!ruim({ t: 'zz:9' }) && !ruim({ t: 5 }) && !ruim({ t: '0:1,1:1' }), 'árvore inválida');
  ok(!ruim({ e: [] }) && !ruim({ e: [[0, 1, 9, 0, 0], 0, 0, 0, 0, 0, 0] }) && !ruim({ e: null }), 'equipamento inválido');
  ok(!L.lerFicha(null, 0) && !L.lerFicha('x', 0) && !L.lerFicha([], 0), 'ficha que não é ficha');
  const longo = ruim({ n: '<b>@@' + 'x'.repeat(50) });
  ok(longo && longo.name.length <= 14, 'nome cortado');
  const cheio = ruim({ h: 99999 });
  ok(cheio && cheio.hp === G.S.Char.stats(cheio).maxHp, 'vida não passa do máximo');
  ok(!L.lerEncontro({ g: [['nao_existe', 1]] }) && !L.lerEncontro({ g: [['constructor', 1]] }) && !L.lerEncontro({ g: [] }) && !L.lerEncontro(null) && !L.lerEncontro({ g: [['lobo', 1e9]] }), 'encontros inválidos');
}
// ------------------------------------------------------------ batalhas
async function batalha(sem, o) {
  const rnd = mulberry(sem * 131 + 7), R = novaRede(sem, o.rede);
  const lvl = 2 + Math.floor(rnd() * 13), nJ = o.n || 2 + Math.floor(rnd() * 3), J = [];
  for (let i = 0; i < nJ; i++) J.push(new Jog(R, 'e' + 'abcd'[i] + 'aaaaaaa' + sem, Object.assign({ ctx: ctx(i), cls: CLS[Math.floor(rnd() * 12)], lvl, semente: sem }, (o.jog && o.jog[i]) || {})));
  const boss = o.boss ? { g: [[o.boss, lvl + 1]], b: 1 } : { g: grupo(rnd, lvl) };
  J[0].entra('x' + sem, { seed: (sem * 2654435761) >>> 0, enc: boss });
  const quando = J.map((_, i) => (i === 0 ? 0 : o.junto ? 200 : 400 + rnd() * 9000)), t0 = R.agora;
  const caiu = o.cai, vezes = []; let viu = 0; // vezes: quanto durou cada vez de quem está com a aba escondida
  while (R.agora - t0 < 20 * 60000) {
    R.passa(50); await folga(R);
    J.forEach((j, i) => { if (!j.P && !j.entrou && !j.fim && R.agora - t0 >= quando[i]) { j.entrou = 1; if (!J[0].fim) j.entra('x' + sem); else j.fim = 'tarde'; } });
    J.forEach((j) => j.tick());
    for (const j of J) if (j.o.oculto && j.P && j.P.motor && j.P.motor.B) {
      const M = j.P.motor;
      if (j.nv != null && M.n !== j.nv) { vezes.push(R.agora - j.tv); j.nv = null; }
      if (j.nv == null && M.st === 'espera' && M.dono(M.B.cur) === j.P.k) { j.nv = M.n; j.tv = R.agora; }
    }
    if (caiu && !viu) { const M = J[0].P && J[0].P.motor; if (M && M.B.round >= 2 && J.filter((j) => j.P && j.P.k >= 0).length >= 2) { viu = 1; const j = J[caiu.quem]; if (caiu.tchau) j.c.G.S.Net.desligar(); j.x.on = false; j.fim = 'caiu'; j.P = null; } }
    // quem não conseguiu entrar porque acabou
    for (const j of J) if (j.P && j.P.k < 0 && R.agora - j.P.inicio > 30000) { j.fim = 'tarde'; j.P.fechar(); }
    if (J.every((j) => j.fim)) break;
  }
  return { J, R, t: (R.agora - t0) / 1000, viu, vezes };
}
function confere(nome, sem, r) {
  const vivos = r.J.filter((j) => j.fim !== 'caiu' && j.fim !== 'tarde' && j.fim !== 'fled');
  ok(r.J.every((j) => j.fim), `${nome} ${sem}: todos terminam (${r.J.map((j) => j.fim).join(',')})`);
  if (vivos.length > 1) {
    ok(vivos.every((j) => j.fim === vivos[0].fim), `${nome} ${sem}: mesmo resultado (${r.J.map((j) => j.fim).join(',')})`);
    ok(vivos.every((j) => j.marcaFinal === vivos[0].marcaFinal && j.nFinal === vivos[0].nFinal), `${nome} ${sem}: mesmo estado final (${vivos.map((j) => j.nFinal + ':' + j.marcaFinal).join(' ')})`);
  }
  for (const j of r.J) ok(!j.erro, `${nome} ${sem}: sem erro (${j.erro})`);
  return vivos.length;
}
const VEZES = Math.max(1, parseInt((process.argv.slice(2).find((a) => /^x\d+$/.test(a)) || 'x1').slice(1), 10));
async function rodada(nome, n, o, base) {
  if (VEZES > 1) { n *= VEZES; base *= 1000; }
  const t = Date.now(); let gente = 0, tam = 0, dur = 0, caidas = 0; const res = {};
  for (let i = 0; i < n; i++) {
    const r = await batalha(base + i, o); gente += confere(nome, base + i, r); tam = Math.max(tam, r.R.maior); dur += r.t; caidas += r.viu;
    for (const j of r.J) res[j.fim] = (res[j.fim] || 0) + 1;
  }
  if (o.cai) ok(caidas > n / 3, `${nome}: a queda aconteceu em ${caidas} de ${n}`);
  console.log(`  ${nome}: ${n} batalhas, ${(gente / n).toFixed(1)} até o fim, ${(dur / n).toFixed(0)} s de jogo em média, maior recado ${tam} bytes, ${JSON.stringify(res)}${o.cai ? ', quedas ' + caidas : ''} (${Date.now() - t} ms)`);
}
async function testeBatalhas() {
  section('batalha em grupo: todos chegam ao mesmo estado');
  await rodada('rede boa', 16, {}, 100);
  await rodada('começam juntos', 8, { junto: 1, n: 4 }, 200);
  await rodada('chefe', 6, { boss: 'presa_cinzenta', n: 3 }, 400);
}
async function testeRuim() {
  section('batalha em grupo com rede ruim (até 1,8 s de atraso, 20% de perda, recados repetidos)');
  await rodada('rede ruim', 14, { rede: { min: 60, max: 1800, perda: 0.2, copias: 2 } }, 300);
  await rodada('cai com rede ruim', 8, { n: 4, junto: 1, cai: { quem: 0 }, rede: { min: 60, max: 1500, perda: 0.15, copias: 2 } }, 1000);
}
async function testeQuedas() {
  section('gente que cai, foge ou fica parada');
  await rodada('dono cai com aviso', 8, { n: 3, junto: 1, cai: { quem: 0, tchau: 1 } }, 500);
  await rodada('dono cai sem aviso', 8, { n: 3, junto: 1, cai: { quem: 0 } }, 600);
  await rodada('convidado cai', 8, { n: 3, junto: 1, cai: { quem: 1 } }, 700);
  await rodada('dono foge', 8, { n: 3, junto: 1, jog: [{ foge: 1 }] }, 800);
  await rodada('parado', 4, { n: 2, junto: 1, jog: [{}, { parado: 1 }] }, 900);
  // com a aba escondida a pessoa também não escolhe, mas o grupo espera bem menos por ela
  for (const quem of [0, 1]) {
    const r = await batalha(950 + quem, { n: 2, junto: 1, jog: [0, 1].map((i) => (i === quem ? { parado: 1, oculto: 1 } : {})) }), t = Math.max(...r.vezes);
    ok(r.vezes.length > 0 && t <= 14500 && r.vezes.filter((v) => v > 6500).length <= 1, 'aba escondida (' + (quem ? 'convidado' : 'dono') + '): a vez passa logo: ' + r.vezes.map((v) => (v / 1000).toFixed(1)).join(' ') + ' s');
  }
}
// ------------------------------------------------------------ o personagem online e as masmorras do dia
function testePersonagem() {
  section('personagem online separado da história');
  const { G } = load({ quiet: true }), On = G.S.Online, S = G.S.Save, H = 36e5;
  let rel = 20500 * 864e5 + 15 * H; G.S.Net.cfg.agora = () => rel;
  G.S.Game.newGame('paladino', null, { name: 'Original', g: 'f' });
  G.S.Party.giveXP(3000); G.st.gold = 777; G.S.Inv.add('gema', 3); G.S.Inv.addItem(G.S.Items.make('espada_longa', { lvl: 4, rar: 'raro' })); G.S.Inv.add('chave_mina', 1);
  const nivel = G.st.hero.lvl; ok(nivel > 3, 'o herói da história subiu de nível: ' + nivel);
  S.write('1');
  const historia = S.lsGet('eldoria.save.1');
  ok(On.list().every((s) => !s.data), 'sem personagens online no começo');
  // modelo: do zero
  let st = On.fromStory('1', '1', 'zero');
  ok(st && st.online && st.hero.lvl === 1 && st.gold === 80 && st.hero.name === 'Original' && st.hero.g === 'f' && st.hero.cls === 'paladino', 'modelo do zero: mesma pessoa, nível 1');
  ok(st.world.map === On.HUB && st.party.length === 1 && G.S.Inv.count('pocao') >= 3 && !G.S.Inv.count('gema'), 'começa no Bastião com o kit inicial');
  // cópia
  st = On.fromStory('2', '1', 'copia');
  ok(st.hero.lvl === nivel && st.gold === 777 && G.S.Inv.count('gema') === 3 && !G.S.Inv.count('chave_mina'), 'cópia: nível, ouro e itens (sem itens de missão)');
  ok(!Object.keys(st.quests).length && !Object.keys(st.flags).length, 'cópia não traz missões nem escolhas da história');
  st.gold = 5; st.hero.name = 'Eco'; G.S.Party.giveXP(5000); G.S.Inv.remove('gema', 3); S.write('1'); S.auto(true); On.write();
  ok(S.lsGet('eldoria.save.1') === historia, 'jogar online não muda o save da história');
  ok(!S.lsGet('eldoria.save.auto'), 'nem cria salvamento automático na história');
  On.leave(); ok(G.st === null && On.slot === null, 'saiu do online');
  // a história continua sem afetar o online
  const guardado = S.lsGet(On.KEY + '2');
  S.load('1'); ok(G.st.hero.name === 'Original' && G.st.gold === 777 && G.st.hero.lvl === nivel, 'a história está como antes');
  G.st.gold = 1; S.write('1'); S.auto(true); ok(S.lsGet(On.KEY + '2') === guardado, 'jogar a história não muda o online');
  ok(On.enter('2') && G.st.hero.name === 'Eco' && G.st.gold === 5 && G.st.hero.lvl > nivel, 'o personagem online volta como estava');
  // do zero
  st = On.create('3', 'mago', null, { name: 'Zé  <b>', look: null, g: 'm' });
  ok(st.hero.name === 'Zé b' && st.hero.lvl === 1, 'criado do zero, apelido limpo: ' + st.hero.name);
  ok(On.list().filter((s) => s.data).length === 3, 'três espaços ocupados'); On.enter('3'); On.write(); On.leave(); ok(S.lsGet(On.KEY + '3' + S.ANTES), 'o herói online também tem reserva'); { const v = S.lsGet(On.KEY + '3'); S.lsSet(On.KEY + '3', v.slice(0, 500)); ok(On.read('3') && On.enter('3') !== false && G.st.online, 'arquivo online cortado: abre a reserva'); On.leave(); }
  On.erase('3'); ok(!On.read('3') && !S.lsGet(On.KEY + '3' + S.ANTES), 'apagado, com a reserva');
  ok(!On.fromStory('3', '2', 'zero') && !On.read('3'), 'espaço de história vazio não cria nada');

  section('o dia online: masmorras, chefes, baús');
  On.enter('1'); st = G.st;
  ok(st.on.dia === On.dia() && On.dia() === 20500, 'dia certo: ' + On.dia());
  ok(On.resta() === 18 * H, 'faltam 18 h para as 6 h de Brasília: ' + On.resta() / H);
  const D = G.S.Dungeon, id = D.id('m1', 3, On.dia()), d3 = D.garante(id), chefe = d3.ents.find((e) => e.boss);
  ok(d3 && G.D.MAPS[id] === d3 && chefe && chefe.mon === 'matriarca', 'terceiro andar tem a chefe');
  Object.assign(st.world, { map: id, x: d3.start[0], y: d3.start[1] });
  const premio = On.venceu(id, chefe);
  ok(premio && premio.rar && st.flags[chefe.passa] && On.morto(id, chefe.id) > 0, 'vencer a chefe abre a saída e dá prêmio');
  ok(On.venceu(id, chefe) === null, 'o prêmio do chefe é um por dia');
  st.world.chests['x'] = 1; const nPoc = G.S.Inv.count('pocao');
  rel += 17 * H; ok(!On.virada(), 'ainda é o mesmo dia'); rel += 2 * H;
  ok(On.virada() && st.world.map === 'on_campos' && !Object.keys(st.world.chests).length && !st.flags[chefe.passa] && !G.D.MAPS[id], 'novo dia: masmorra refeita, volto para a entrada');
  ok(G.S.Inv.count('pocao') === nPoc && st.hero.lvl === 1, 'o personagem não perde nada');
  const novo = D.garante(D.id('m1', 3, On.dia())); ok(On.venceu(novo.id, novo.ents.find((e) => e.boss)), 'prêmio de novo no dia seguinte');
  // monstros comuns voltam depois do tempo deles
  const lobo = G.D.MAPS.on_campos.ents.find((e) => e.id === 'e3'); On.marcaMorto('on_campos', lobo);
  ok(On.morto('on_campos', 'e3') === lobo.volta * 1000, 'conta o tempo de volta'); rel += lobo.volta * 1000 + 1; ok(On.morto('on_campos', 'e3') === 0, 'voltou');
  st.gold = 1000; st.hero.hp = 0; st.hero.ko = true; const perdeu = On.derrota(); ok(perdeu === 40 && st.gold === 960 && st.hero.hp > 0 && !st.hero.ko, 'derrota custa pouco: ' + perdeu);
  ok(On.xpJusto(100, 5) === 100 && On.xpJusto(100, 9) < 60 && On.xpJusto(100, 30) === 20, 'experiência justa');
  // Fenda
  const f5 = D.garante(D.id('fx', 5, On.dia())), g5 = f5.ents.find((e) => e.boss); G.S.Quest.start('eco5'); ok(On.chegou(f5.id) && st.on.melhor === 5 && !On.chegou(f5.id), 'recorde da Fenda');
  On.venceu(f5.id, g5); ok(st.on.fenda === 5 && st.quests.eco5.stage === 1, 'guardião vencido vira ponto de partida');
  ok(On.escolheFenda().wait.opts.length === 3, 'pode começar do andar 1 ou do 6');
  On.leave();

  section('masmorras iguais em computadores diferentes');
  const A = load({ quiet: true }).G, B = load({ quiet: true }).G; let iguais = 0, n = 0;
  A.RNG.seed(1); B.RNG.seed(999);
  for (const t of ['m1', 'm2', 'm3', 'm4', 'fx']) for (let a = 1; a <= (t === 'fx' ? 12 : 3); a++) for (const dia of [20500, 20777]) {
    const k = A.S.Dungeon.id(t, a, dia), f = (g) => { g.S.Net.cfg.agora = () => dia * 864e5 + 12 * H; const s = g.S.Dungeon.garante(k); return JSON.stringify([typeof s.ascii === 'function' ? s.ascii() : s.ascii, s.ents, s.start, s.fim]); };
    n++; if (f(A) === f(B)) iguais++;
    // e os monstros fazem o mesmo caminho, sem atravessar parede
    const m = A.S.World.build(A.D.MAPS[k]), m2 = B.S.World.build(B.D.MAPS[k]);
    for (const e of A.D.MAPS[k].ents) if (e.t === 'enemy') {
      const r = A.S.Mundo.rota(m, e), r2 = B.S.Mundo.rota(m2, B.D.MAPS[k].ents.find((x) => x.id === e.id));
      ok(JSON.stringify(r) === JSON.stringify(r2) && r.fase === r2.fase, k + ' ' + e.id + ': mesmo caminho');
      ok(r.every((p, i) => { const q = r[(i + 1) % r.length]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) <= 1 && !(m.tileSolid(p[0], p[1]) && m.bAt(p[0], p[1]) !== 3); }), k + ' ' + e.id + ': caminho sem saltos nem paredes');
    }
  }
  ok(iguais === n, `andares iguais: ${iguais} de ${n}`);
}
// ------------------------------------------------------------ o mundo com gente dentro
class Pessoa {
  constructor(R, i, id, cls, o) {
    o = o || {}; this.R = R; this.c = load({ quiet: true }); this.G = this.c.G; this.x = R.liga(this.c, id); this.id = this.x.id; if (o.dif) this.x.dif = o.dif;
    const G = this.G; this.ev = [];
    for (const e of ['on:entrou', 'on:saiu', 'on:fala', 'on:convite', 'on:grupo', 'on:alavanca']) G.on(e, (d) => this.ev.push([e.slice(3), d]));
    G.S.Online.create('1', cls, null, { name: o.nome || '', g: 'm' });
    if (o.lvl) { for (let l = 1; l < o.lvl; l++) G.S.Char.levelUp(G.st.hero, true); G.S.Tree.autoAttrs(G.st.hero, ['con', 'for']); G.S.Tree.autoSpend(G.st.hero, []); G.S.Char.full(G.st.hero); }
    this.M = G.S.Mundo; this.rnd = mulberry(i * 91 + 5);
    this.M.entrar(); if (!o.saguao) this.joga();
  }
  joga() { this.M.jogar(); this.vai('on_campos', 35, 4); }
  vai(m, x, y) { const G = this.G; Object.assign(G.st.world, { map: m, x, y }); this.x0 = x; this.y0 = y; this.M.mapa(G.S.Dungeon.garante(m) || G.D.MAPS[m]); this.M.posicao(x, y, 0); }
  semItem(B) { for (;;) { const a = escolhe(this.G, B, this.rnd); if (a.kind !== 'item') return a; } } // só gasta o item que o teste mandar
  // joga a batalha em que está
  luta() {
    const L = this.M.luta, P = L && L.P; if (!P) return;
    if (P.k < 0) { if (P.erro) { this.fim = 'fora'; this.M.fimLuta(); } return; }
    if (this.R.agora < (this.prox || 0)) return; this.prox = this.R.agora + 200 + this.rnd() * 300;
    const r = P.passo();
    if (r === 'fim' || P.acabou()) { this.fim = P.resultado(); this.certa = this.M.lutaCerta(); this.herois = P.motor.B.units.filter((u) => u.kind === 'hero').length; if (this.fim === 'win') this.G.S.Online.venceu(this.M.M.mapaId, L.s); this.M.fimLuta(); this.M.publicaMortos(); return; }
    if (r === 'minha' && !P.esperando() && !this.M.segura()) { const a = this.usa ? { kind: 'item', id: this.usa, target: P.motor.B.cur } : this.semItem(P.motor.B); this.usa = null; const v = P.age(a); if (!v.ok) P.age({ kind: P.motor.B.cur.actionUsed ? 'end' : 'attack', target: this.G.S.Combat.living('E')[0] }); }
  }
}
async function roda(R, gente, ms, cada) { const fim = R.agora + ms; while (R.agora < fim) { R.passa(50); await folga(R); for (const p of gente) if (p.x.on) { p.M.tick(); p.M.anda(0.05); p.luta(); } if (cada && cada() === false) break; } }
async function testeVivo(sala) {
  section('jogadores se encontram, conversam e formam grupo');
  const R = sala === true ? new RedeSala({ semente: 11, min: 40, max: 200 }) : new Rede({ semente: 11, min: 40, max: 200, perda: 0.03 });
  const A = new Pessoa(R, 1, 'eaaaaaaaaaa', 'guerreiro', { nome: 'Ana', lvl: 3 }), B = new Pessoa(R, 2, 'ebbbbbbbbbb', 'clerigo', { nome: 'Beto', lvl: 3, dif: 240000 }), C = new Pessoa(R, 3, 'ecccccccccc', 'mago', { saguao: 1 }), T = [A, B, C];
  await roda(R, T, 2000);
  ok(A.M.lista().length === 1 && B.M.lista().length === 1 && C.M.lista().length === 2, 'quem joga aparece; quem está no saguão só olha');
  ok(!A.ev.some((e) => e[0] === 'entrou' && e[1].pid === C.id), 'quem está no saguão não é anunciado');
  C.joga(); await roda(R, T, 1500);
  ok(A.M.lista().map((g) => g.n).join() === 'Beto,Mago' && A.ev.some((e) => e[0] === 'entrou' && e[1].n === 'Mago'), 'sem apelido, vale o nome da classe: ' + A.M.lista().map((g) => g.n));
  ok(A.M.outros.size === 2 && A.M.outros.get(B.id).x === 35, 'todos no mesmo mapa');
  await roda(R, T, 10000);
  ok(Math.abs(B.G.S.Net.agora() - A.G.S.Net.agora()) < 1500, 'relógios acertados pelo mais antigo: ' + (B.G.S.Net.agora() - A.G.S.Net.agora()));
  // andar
  for (let i = 1; i <= 12; i++) { B.M.posicao(35, 4 + i, 0); await roda(R, T, 185); }
  await roda(R, T, 1500); const o = A.M.outros.get(B.id);
  ok(o.x === 35 && o.y === 16 && Math.round(o.py) === 256 && !o.andando, 'A vê B chegar aonde foi: ' + [o.x, o.y, o.py]);
  B.M.posicao(5, 5, 0); await roda(R, T, 600); ok(A.M.outros.get(B.id).x === 5, 'longe demais: aparece lá direto');
  // conversa
  ok(A.M.falar('  Oi, gente! <b>vamos</b>  à Toca?  ').ok && !A.M.falar('de novo').ok, 'fala com ritmo');
  await roda(R, T, 1500); const falas = (p) => p.M.falas.filter((f) => !f.sis && !f.eu).map((f) => f.n + ':' + f.txt);
  ok(falas(B).join() === 'Ana:Oi, gente! bvamos/b à Toca?' && falas(C).length === 1 && B.M.balao.get(A.id).txt.startsWith('Oi'), 'fala chega limpa: ' + falas(B));
  C.M.silenciar(A.id, true); ok(A.M.falar('ei').ok || true); await roda(R, T, 1500); A.M.falar('segunda'); await roda(R, T, 1500);
  ok(falas(C).length === 1 && falas(B).length >= 2, 'silenciado não aparece');
  // grupo
  ok(A.M.convidar(B.id).ok && A.M.convidar(C.id).ok, 'convites'); await roda(R, T, 1200);
  ok(B.M.convite() && B.M.convite().n === 'Ana', 'B recebeu o convite'); ok(!C.M.convite(), 'C silenciou A: não recebe convite');
  ok(B.M.aceitar().ok, 'B aceita'); await roda(R, T, 1500);
  ok(A.M.membros().length === 1 && B.M.membros().length === 1 && A.ev.some((e) => e[0] === 'grupo' && e[1].entrou === 'Beto'), 'grupo formado');
  ok(!B.M.convite() && !A.M.convidar(B.id).ok, 'convite usado');

  section('lutas no mundo: juntos no mesmo monstro');
  const s = A.G.D.MAPS.on_campos.ents.find((e) => e.id === 'e9');
  A.vai('on_campos', 45, 22); B.vai('on_campos', 40, 22); C.vai('on_campos', 47, 24); await roda(R, T, 1000);
  const F = (p, ent) => { const v = p.M.chama(p.M.M.porId[ent]); if (v.ok) p.abrir = R.agora + 450; return v; };
  const abrir = () => { for (const p of T) if (p.abrir && R.agora >= p.abrir) { p.abrir = 0; p.M.abre(); p.prox = R.agora + 1000; } }; // a tela ainda mostra a transição e o anúncio da rodada
  B.G.S.Inv.add('pocao', 2); const tinha = B.G.S.Inv.count('pocao');
  ok(F(A, 'e9').ok, 'A começa'); await roda(R, T, 1200, abrir);
  const ch = B.M.chamado({ x: 40, y: 22 }); ok(ch && ch.s.id === 'e9' && ch.n === 'Ana', 'B é chamado pelo grupo');
  ok(!C.M.chamado({ x: 47, y: 24 }) && C.M.lutaEm('e9'), 'C não é do grupo, mas vê a luta');
  const v = F(B, 'e9'); ok(v.ok && v.junto, 'B entra na luta que já existe');
  ok(!F(A, 'e9').ok, 'não dá para lutar duas vezes ao mesmo tempo');
  await roda(R, T, 700, abrir);
  let gasto = 0; B.M.luta.P.aoGastar = (id, n) => { gasto += n; B.G.S.Inv.add(id, -n); }; B.usa = 'pocao';
  await roda(R, T, 300000, () => { abrir(); return !(A.fim && B.fim); });
  ok(A.fim === B.fim && A.fim !== 'erro' && A.herois === 2 && B.herois === 2 && A.certa && B.certa, 'os dois terminam a mesma luta: ' + [A.fim, B.fim, A.herois, B.herois, A.certa, B.certa]);
  if (gasto) ok(B.G.S.Inv.count('pocao') === tinha - 1 && gasto === 1, 'a poção usada saiu da mochila uma vez: ' + gasto);
  await roda(R, T, 3000);
  if (A.fim === 'win') { ok(C.G.S.Online.morto('on_campos', 'e9') > 100000, 'C também vê que o monstro caiu'); const a1 = A.G.st.on.mortos['on_campos:e9'], c1 = C.G.st.on.mortos['on_campos:e9']; ok(Math.abs(a1 - c1) < 5000, 'e volta na mesma hora: ' + (a1 - c1)); }
  ok(!A.M.lutaEm('e9') && !A.M.luta, 'a marca da luta sumiu');
  // F ao mesmo tempo no mesmo monstro
  let juntos = 0; const vezes = 12;
  for (let i = 0; i < vezes; i++) {
    const ent = ['e1', 'e2', 'e3', 'e5', 'e6', 'e7'][i % 6]; for (const p of T) { p.fim = null; p.herois = 0; p.G.S.Char.full(p.G.st.hero); p.G.st.on.mortos = {}; }
    F(A, ent); await roda(R, T, Math.floor(R.rnd() * 250), abrir); const w = F(C, ent); ok(w.ok, 'C aperta F: ' + w.why);
    await roda(R, T, 200000, () => { abrir(); return !(A.fim && C.fim); });
    ok(A.fim && C.fim && A.fim !== 'erro' && C.fim !== 'erro' && !(A.fim === 'fora' && C.fim === 'fora'), 'luta simultânea ' + i + ' termina: ' + [A.fim, C.fim]); if (A.herois === 2 && C.herois === 2) juntos++;
    await roda(R, T, 1500);
  }
  ok(juntos >= vezes - 1, `F ao mesmo tempo vira uma luta só: ${juntos} de ${vezes}`);

  section('masmorra em grupo: alavanca, chefes de cada um, grupo cheio');
  const dg = A.G.S.Dungeon, dia = A.G.S.Online.dia(); let k = null, al = null;
  for (let a = 1; a < 40 && !al; a++) { k = dg.id('fx', a, dia); al = dg.garante(k).ents.find((e) => e.t === 'lever'); }
  for (const p of T) p.vai(k, 3, 3); await roda(R, T, 1000);
  A.G.st.flags[al.flag] = 1; A.M.publicaAlavancas(); await roda(R, T, 1500);
  ok(B.G.st.flags[al.flag] && C.G.st.flags[al.flag] && B.ev.some((e) => e[0] === 'alavanca'), 'alavanca puxada vale para todos');
  A.M.M.mapa.set({ f: { [al.flag]: 1, dg_falsa: 1, constructor: 1 }, k: { e1: 9e15, xx: 5, toString: 1 } }); await roda(R, T, 1500); ok(!B.G.st.flags.dg_falsa && !B.G.S.Online.morto(k, 'e1'), 'dados inventados são ignorados');
  const kc = dg.id('m1', 3, dia); for (const p of T) p.vai(kc, 3, 3); const boss = A.M.M.porId.chefe; await roda(R, T, 800);
  A.G.S.Online.venceu(kc, boss); A.M.publicaMortos(); await roda(R, T, 1500);
  ok(A.G.S.Online.morto(kc, 'chefe') > 0 && !B.G.S.Online.morto(kc, 'chefe') && !B.G.st.flags[boss.passa], 'cada pessoa tem o seu chefe');
  // grupo com quatro; o quinto não entra
  const D = new Pessoa(R, 4, 'edddddddddd', 'druida', { nome: 'Duda' }), E = new Pessoa(R, 5, 'eeeeeeeeeee', 'bardo', { nome: 'Edu' }), T5 = T.concat([D, E]);
  await roda(R, T5, 1500); C.M.silenciar(A.id, false); A.M.convidar(C.id); B.M.convidar(D.id); await roda(R, T5, 1500); C.M.aceitar(); D.M.aceitar(); await roda(R, T5, 1500);
  ok(A.M.membros().length === 3 && D.M.membros().length === 3 && !A.M.convidar(E.id).ok, 'grupo de quatro');
  D.M.sairDoGrupo(); await roda(R, T5, 1500); A.M.convidar(D.id); B.M.convidar(E.id); await roda(R, T5, 1000); D.M.aceitar(); E.M.aceitar(); await roda(R, T5, 3000);
  ok(A.M.membros().length === 3 && [D, E].filter((p) => p.M.M.gr).length === 1, 'dois aceitam a última vaga: só um fica');
  // alguém some
  B.x.on = false; await roda(R, T5, 40000); ok(!A.M.gente.has(B.id) && A.ev.some((e) => e[0] === 'saiu' && e[1].n === 'Beto'), 'quem cai some do mundo');
  B.x.on = true; await roda(R, T5, 10000); ok(A.M.gente.has(B.id) && A.M.doGrupo(B.id), 'e volta para o grupo quando a rede volta');
  A.M.sair(); await roda(R, T5, 500); ok(!B.M.gente.has(A.id), 'quem sai some na hora');
  console.log('  maior recado: ' + R.maior + ' bytes, ' + (R.recados / (R.agora - 1e12) * 1000).toFixed(1) + ' recados por segundo no total');
  ok(R.maior < 3500, 'recados pequenos: ' + R.maior);
}
// ------------------------------------------------------------ coisas no chão: largar, pegar, devolver
const POCOES = ['pocao', 'eter', 'antidoto', 'racao'];
class Dono extends Pessoa {
  constructor(R, i, id, cls, o) {
    super(R, i, id, cls, o); this.C = this.G.S.Chao; this.ch = []; this.letra = id[1];
    for (const e of ['on:largou', 'on:pegou', 'on:peguei', 'on:perdi']) this.G.on(e, (d) => this.ch.push([e.slice(3), d]));
  }
  peca(id, o) { const it = this.G.S.Items.make(id, o || {}); this.G.S.Inv.addItem(it); return it; }
  tem(id) { return this.G.S.Inv.count(id); }
  larga(o, xy) { return this.C.larga(o, xy || [this.x0, this.y0]); }
  largaId(id, n, xy) { const it = this.G.st.inv.find((e) => e.id === id); return this.larga({ it, n: n || 1 }, xy); }
  ve() { return this.C.lista(this.M.M.mapaId); }
  pega(id) { return this.C.pega(this.C.acha(id) || { id, pid: 'x' }); }
  sai() { const n = this.C.recolhe(true).length; this.M.sairDoGrupo(); this.M.parar(); this.G.S.Online.leave(); return n; } // como o menu faz
  // a página fecha sem recolher nada e abre de novo: vale o último salvamento, e para os outros é uma pessoa nova
  reabre(i) { const On = this.G.S.Online, S = this.G.S.Save, sv = S.lsGet(On.KEY + '1'); this.M.sair(); On.leave(true); S.lsSet(On.KEY + '1', sv); this.x.on = false; this.x = this.R.liga(this.c, 'e' + this.letra + 'nova' + (100 + i)); this.id = this.x.id; this.M.entrar(); }
  volta() { const r = this.G.S.Online.enter('1'); this.M.jogar(); this.vai('on_campos', 35, 4); return r; }
}
// tudo o que existe, somando bolsas e chão: nada pode sumir nem aparecer
function soma(gente) {
  const s = { ouro: 0 };
  for (const p of gente) {
    if (!p.G.st) continue;
    s.ouro += p.G.st.gold; for (const e of p.G.st.inv) s[e.id] = (s[e.id] || 0) + (e.n || 1);
    for (const d of Object.values(p.G.st.on.chao)) if (d.ouro) s.ouro += d.ouro; else s[d.it.id] = (s[d.it.id] || 0) + (d.it.n || 1);
  }
  return s;
}
const difere = (a, b) => { const r = []; for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) if ((a[k] || 0) !== (b[k] || 0)) r.push(k + ' ' + (a[k] || 0) + '→' + (b[k] || 0)); return r; };
const redeChao = (sala, o) => (sala ? new RedeSala(Object.assign({ min: 40, max: 200 }, o)) : new Rede(Object.assign({ min: 40, max: 200, perda: 0.02 }, o)));
// espera todos os pedidos acabarem (quem está sem rede leva alguns segundos)
async function assenta(R, T) { await roda(R, T, 12000, () => T.some((p) => p.C.pedindo() || Object.keys(p.M.M.mundo.meu.dd || {}).length)); await roda(R, T, 400); }

async function testeChao(sala) {
  const nm = sala === true ? 'sala do Claude: ' : '';
  sala = sala === true;
  if (!sala) {
    section('no chão: o que cabe num recado, ida e volta');
    const { G } = load({ quiet: true }), C = G.S.Chao; let n = 0, maior = 0; G.RNG.seed(31);
    const limpo = (it) => JSON.stringify([it.id, it.rar, it.lvl, it.plus | 0, it.aff, it.tier]);
    for (let i = 0; i < 6000; i++) {
      const it = G.S.Items.gen(1 + i % 20, i % 3 ? {} : { rarity: i % 2 ? 'lendario' : 'epico' }); it.plus = i % 6;
      const v = JSON.parse(JSON.stringify(C.fecha({ it }))), d = C.abre(v); maior = Math.max(maior, JSON.stringify(v).length);
      if (ok(d && limpo(d.it) === limpo(it) && d.it.uid && d.it.uid !== it.uid, 'peça igual do outro lado: ' + limpo(it) + ' / ' + (d && limpo(d.it)))) n++;
    }
    const its = Object.values(G.D.ITEMS);
    for (const b of its) {
      const it = b.stack ? { id: b.id, n: 3 } : G.S.Items.make(b.id, {}), pode = C.podeLargar(it), d = pode && C.abre(C.fecha({ it }));
      ok(pode === !['quest', 'tool'].includes(b.slot), b.id + ': ' + (pode ? 'pode' : 'não pode') + ' ser largado'); if (pode) ok(d && d.it.id === b.id && (b.stack ? d.it.n === 3 : true), b.id + ' chega inteiro');
      ok(!pode || C.nome(d).length > 2, b.id + ' tem nome'); ok(pode || !C.abre([b.id, 1]), b.id + ': item de missão vindo de fora é recusado');
    }
    ok(C.abre([0, 500]).ouro === 500 && C.nome({ ouro: 1500 }) === '1.500 de ouro', 'ouro');
    console.log('  ' + n + ' peças diferentes, a maior com ' + maior + ' bytes');
    const bom = ['on_campos', 5, 6, ['pocao', 2], 0]; ok(C.le(bom), 'o modelo é aceito');
    const ruins = [null, 5, 'x', {}, [], [1, 2, 3, 4, 5], ['on_campos', 5, 6, ['pocao', 2]], ['vila', 5, 6, ['pocao', 2], 0], ['on_campos', -1, 6, ['pocao', 2], 0], ['on_campos', 5.5, 6, ['pocao', 2], 0], ['on_campos', 5, 9e9, ['pocao', 2], 0], ['on_campos', 5, 6, ['pocao', 0], 0], ['on_campos', 5, 6, ['pocao', -3], 0], ['on_campos', 5, 6, ['pocao', 1e9], 0], ['on_campos', 5, 6, ['pocao', '3'], 0], ['on_campos', 5, 6, ['pocao', 2, 3], 0], ['on_campos', 5, 6, ['__proto__', 2], 0], ['on_campos', 5, 6, ['constructor', 1], 0], ['on_campos', 5, 6, ['não existe', 2], 0], ['on_campos', 5, 6, [0, 1e9], 0], ['on_campos', 5, 6, [0, 1.5], 0], ['on_campos', 5, 6, [0], 0], ['on_campos', 5, 6, ['espada_longa', 4], 0], ['on_campos', 5, 6, ['espada_longa', 99, 2, 0, 0], 0], ['on_campos', 5, 6, ['espada_longa', 4, 7, 0, 0], 0], ['on_campos', 5, 6, ['espada_longa', 4, 2, 99, 0], 0], ['on_campos', 5, 6, ['espada_longa', 4, 2, 0, 9], 0], ['on_campos', 5, 6, ['espada_longa', 4, 2, 0, 0, 'atk'], 0], ['on_campos', 5, 6, ['espada_longa', 4, 2, 0, 0, 'atk', 1e6], 0], ['on_campos', 5, 6, ['espada_longa', 4, 2, 0, 0, '__proto__', 1], 0], ['on_campos', 5, 6, ['espada_longa', 4, 2, 0, 0, 'hit_fogo', '9d99'], 0], ['on_campos', 5, 6, ['espada_longa', 4, 2, 0, 0, 'atk', NaN], 0], ['on_campos', 5, 6, ['espada_longa', 4, 2, 0, 0].concat(...Array(9).fill(['atk', 1])), 0]];
    ruins.forEach((r, i) => ok(!C.le(r), 'recado estragado ' + i + ' recusado: ' + JSON.stringify(r)));
    ok(C.le(['on_campos', 5, 6, ['pocao', 2], '<b>']).gr === '' && C.le(['on_campos', 5, 6, ['pocao', 2], 'abcd1234']).gr === 'abcd1234', 'grupo conferido');
    const unico = its.find((b) => b.rar === 'lendario'); ok(C.abre([unico.id, 5, 0, 0, 0]).it.rar === 'lendario', 'peça única mantém a raridade dela');
  }

  section(nm + 'largar, ver e pegar');
  let R = redeChao(sala, { semente: 21, ordem: 1 });
  const A = new Dono(R, 1, 'eaaaaaaaaaa', 'guerreiro', { nome: 'Ana', lvl: 3 }), B = new Dono(R, 2, 'ebbbbbbbbbb', 'clerigo', { nome: 'Beto', lvl: 3 }), D = new Dono(R, 3, 'ecccccccccc', 'mago', { nome: 'Caio' }), T = [A, B, D];
  await roda(R, T, 2500);
  const esp = A.peca('espada_longa', { lvl: 4, rar: 'raro', plus: 2 }), nome = A.G.S.Items.name(esp); A.G.st.gold = 500; A.G.S.Inv.add('chave_mina', 1); A.G.S.Inv.add('gema', 7);
  ok(!A.larga({ it: A.G.st.inv.find((e) => e.id === 'chave_mina') }).ok && A.tem('chave_mina') === 1, 'item de missão não sai da bolsa');
  ok(!A.larga({ it: { id: 'gema', n: 5 }, n: 5 }).ok, 'só larga o que está mesmo na bolsa');
  const antes = soma(T);
  let r = A.larga({ it: esp }); ok(r.ok && !A.G.st.inv.includes(esp) && A.C.meus === 1, 'largou a espada');
  const r2 = A.largaId('gema', 3, [36, 4]), r3 = A.larga({ ouro: 120 }, [34, 4]);
  ok(r2.ok && A.tem('gema') === 4 && r3.ok && A.G.st.gold === 380, 'parte de uma pilha e parte do ouro');
  ok(!difere(antes, soma(T)).length, 'a conta fecha: ' + difere(antes, soma(T)));
  { const sv = JSON.parse(A.G.S.Save.lsGet(A.G.S.Online.KEY + '1')); ok(JSON.stringify(sv).includes('"chao":{"' ) && !JSON.stringify(sv.st ? sv.st.inv : sv).includes(esp.uid + '"},'), 'gravou na hora'); }
  await roda(R, T, 10000, () => B.ve().length + D.ve().length < 6);
  ok(B.ve().length === 3 && D.ve().length === 3, 'os outros veem as três coisas: ' + [B.ve().length, D.ve().length]);
  const v = B.ve().find((d) => d.x === 35); ok(v && B.C.nome(v) === nome && B.C.dono(v) === 'Ana' && B.C.livre(v) && !v.meu, 'com nome e dono: ' + (v && B.C.nome(v)));
  ok(B.ch.filter((e) => e[0] === 'largou').length === 3, 'e são avisados');
  ok(B.pega(r.id).ok, 'B pede a espada'); await roda(R, T, 1200);
  ok(B.G.st.inv.some((e) => e.id === 'espada_longa' && e.lvl === 4 && e.rar === 'raro' && e.plus === 2) && B.ch.some((e) => e[0] === 'peguei' && e[1].n === 'Ana'), 'a espada chegou na bolsa de B');
  ok(A.C.meus === 2 && A.ch.some((e) => e[0] === 'pegou' && e[1].n === 'Beto') && D.ve().length === 2, 'saiu do chão de todos, e A foi avisada');
  ok(D.pega(r3.id).ok && B.pega(r2.id).ok, 'ouro e gemas'); await roda(R, T, 1200);
  ok(D.G.st.gold === 80 + 120 && B.tem('gema') === 3 && !A.C.meus, 'chegaram: ' + [D.G.st.gold, B.tem('gema')]);
  ok(!difere(antes, soma(T)).length, 'a conta continua fechando: ' + difere(antes, soma(T)));
  await roda(R, T, 9000); ok(!B.M.M.mundo.meu.pg && !D.M.M.mundo.meu.pg && !A.M.M.mundo.meu.ch && !A.M.M.mundo.meu.dd, 'nada fica para trás nos recados');
  ok(!B.pega(r.id).ok, 'o que já foi levado não pode ser pego de novo');

  section(nm + 'pegar de volta, sair, cair e virar o dia');
  r = A.largaId('gema', 4); await roda(R, T, 800); ok(B.ve().length === 1, 'as gemas estão no chão');
  ok(A.pega(r.id).ok && A.tem('gema') === 4 && !A.C.meus, 'quem largou pega de volta na hora'); await roda(R, T, 800); ok(!B.ve().length, 'e somem para os outros');
  A.largaId('gema', 1); A.larga({ ouro: 50 }); A.peca('capuz', {}); A.largaId('capuz'); ok(A.C.recolhe().length === 3 && A.tem('gema') === 4 && A.G.st.gold === 380 && !A.C.meus, 'recolher tudo');
  A.largaId('gema', 2); A.larga({ ouro: 30 }); await roda(R, T, 800); const pecaA = soma([A]);
  ok(A.sai() === 2 && !A.G.st, 'sair do mundo'); await roda(R, T, 1200); ok(!B.ve().length && !B.C.acha(r.id), 'o chão fica limpo para os outros');
  ok(A.volta() && !difere(pecaA, soma([A])).length && !A.C.meus, 'e tudo está na bolsa: ' + difere(pecaA, soma([A]))); await roda(R, T, 1500);
  // o jogo fechou de repente: o salvamento ainda diz que as coisas estavam no chão
  A.largaId('gema', 2); A.larga({ it: A.G.st.inv.find((e) => e.id === 'capuz') }); A.larga({ ouro: 10 }); const antesDaQueda = soma([A]), sv = A.G.S.Save.lsGet(A.G.S.Online.KEY + '1');
  A.M.parar(); A.G.S.Online.leave(true); ok(A.G.S.Save.lsGet(A.G.S.Online.KEY + '1') === sv, 'nada foi gravado na queda');
  ok(A.volta() && A.C.voltou === 3 && !difere(antesDaQueda, soma([A])).length && !A.C.meus, 'depois da queda tudo volta para a bolsa: ' + difere(antesDaQueda, soma([A])));
  await roda(R, T, 1500);
  // salvamento mexido à mão
  A.G.st.on.chao = { a: null, b: 5, c: { ouro: -50 }, d: { ouro: 1e12 }, e: { it: { id: '__proto__', n: 1 } }, f: { it: { id: 'pocao', n: -4 } }, g: { it: { id: 'chave_mina', n: 1 } } }; { const s0 = soma([Object.assign(Object.create(A), { G: Object.assign({}, A.G, { st: Object.assign({}, A.G.st, { on: Object.assign({}, A.G.st.on, { chao: {} }) }) }) })]); A.C.devolve(); ok(!difere(s0, soma([A])).length, 'lixo no salvamento não vira item: ' + difere(s0, soma([A]))); }
  // masmorra de ontem
  const dg = A.G.S.Dungeon, k = dg.id('m1', 2, A.G.S.Online.dia()); for (const p of T) p.vai(k, 4, 4); await roda(R, T, 1200);
  r = A.largaId('gema', 1, [4, 4]); await roda(R, T, 800); ok(B.ve().length === 1 && B.ve()[0].m === k, 'também funciona dentro das masmorras');
  for (const p of T) p.vai('on_campos', 35, 4); ok(!B.ve().length && B.C.acha(r.id), 'cada mapa mostra só o que está nele'); const g0 = A.tem('gema'); R.agora += 24 * 36e5; for (const x of R.cs) x.c.G.S.Net.N.tick && 0; await roda(R, T, 2500);
  ok(A.tem('gema') === g0 + 1 && !A.C.meus && A.ch.some((e) => e[0] === 'perdi' && e[1].por === 'dia'), 'a masmorra fechou e o que ficou lá dentro voltou');
  await roda(R, T, 12000);

  section(nm + 'limite, grupo e pedidos falsos');
  A.G.S.Inv.add('pocao', 30); let n = 0; while (A.largaId('pocao', 1).ok) n++; ok(n === A.C.MAX, 'até ' + n + ' coisas no chão'); await roda(R, T, 1000); ok(B.ve().length === n, 'todas à vista'); A.C.recolhe(); await roda(R, T, 800);
  A.M.convidar(B.id); await roda(R, T, 1500); B.M.aceitar(); await roda(R, T, 1500); ok(A.M.doGrupo(B.id), 'A e B em grupo');
  r = A.largaId('gema', 1); await roda(R, T, 1000);
  { const d = D.C.acha(r.id), p = D.pega(r.id); ok(d && !D.C.livre(d) && !p.ok && /grupo de Ana/.test(p.why) && B.C.livre(B.C.acha(r.id)), 'só o grupo pode pegar: ' + p.why); }
  D.M.M.mundo.set({ pg: { [r.id]: 77 } }); await roda(R, T, 1500); ok(A.C.meus === 1 && !A.M.M.mundo.meu.dd, 'pedido de fora do grupo é ignorado');
  D.M.M.mundo.set({ pg: { [r.id]: -77 } }); await roda(R, T, 1500); ok(A.C.meus === 1, '"já peguei" de quem não ganhou é ignorado');
  for (const lixo of [5, 'x', [1, 2], { [r.id]: 'a' }, { [r.id]: 1.5 }, { [r.id]: 1e300 }, { [r.id]: 0 }, { [r.id]: null }, { [r.id]: {} }, { __proto__x: 1, constructor: -5, toString: 7 }]) { D.M.M.mundo.set({ pg: lixo, ch: { zzzzzzz: lixo, abcdefg: [lixo], hhhhhhh: ['on_campos', 35, 4, [0, 50], lixo] }, dd: lixo }); await roda(R, T, 400); D.M.M.mundo.set({ dd: { [r.id]: [B.id, 1] } }); await roda(R, T, 300); }
  ok(A.C.meus === 1 && B.ve().filter((d) => d.pid === D.id).length <= 1, 'recados malucos não quebram nada'); D.M.M.mundo.set({ pg: null, ch: null, dd: null });
  ok(B.pega(r.id).ok, 'B pega'); await roda(R, T, 1200); ok(!A.C.meus, 'B, do grupo, pegou');
  // largado para o grupo; quem entra depois também pode
  r = A.largaId('gema', 1); await roda(R, T, 600); A.M.convidar(D.id); await roda(R, T, 1000); D.M.aceitar(); await roda(R, T, 1200); ok(D.pega(r.id).ok, 'agora é do grupo'); await roda(R, T, 1200); ok(!A.C.meus && D.tem('gema') === 1, 'e pega');
  D.M.sairDoGrupo(); B.M.sairDoGrupo(); A.M.sairDoGrupo(); await roda(R, T, 1500);

  section(nm + 'duas pessoas pegam a mesma coisa');
  const base = soma(T); let nB = 0, nD = 0, nA = 0, vezes = 40;
  for (let i = 0; i < vezes; i++) {
    r = i % 2 ? A.largaId('pocao', 1) : A.larga({ ouro: 5 }); await roda(R, T, 10000, () => !(B.C.acha(r.id) && D.C.acha(r.id)));
    const ordem = i % 3 ? [B, D] : [D, B], n0 = nA; ordem[0].pega(r.id); if (i % 4) await roda(R, T, 50 * (i % 4)); ordem[1].pega(r.id);
    if (i % 5 === 4) { await roda(R, T, 50 * (i % 7)); if (A.pega(r.id).ok) nA++; } // e quem largou muda de ideia
    await assenta(R, T); const g = [B, D].map((p) => p.ch.filter((e) => e[0] === 'peguei' && e[1].d.id === r.id).length);
    ok(!A.C.meus && g[0] + g[1] + nA - n0 === 1, 'uma pessoa só fica com ela: ' + [g, nA - n0, A.C.meus]); A.C.recolhe(); nB += g[0]; nD += g[1];
  }
  await roda(R, T, 9000);
  ok(nB + nD + nA === vezes && nB > 3 && nD > 3, `cada coisa teve um dono só: B ${nB}, D ${nD}, devolvidas ${nA}, de ${vezes}`);
  ok(!difere(base, soma(T)).length, 'nada sumiu nem apareceu: ' + difere(base, soma(T)));
  ok([B, D].some((p) => p.ch.some((e) => e[0] === 'perdi' && (e[1].por === 'outro' || e[1].por === 'foi'))), 'quem chegou depois fica sabendo');

  section(nm + 'gente que cai ou sai no meio');
  // o dono sai logo depois de responder: vale a resposta, e ninguém perde
  let deDois = 0; for (let i = 0; i < 24; i++) {
    const s0 = soma(T); r = A.larga({ ouro: 7 }); await roda(R, T, 700); B.pega(r.id); await roda(R, T, 50 * (i % 12)); const quem = i % 2 ? A : B;
    if (quem === A) A.sai(); else B.sai(); await roda(R, T, 2500); quem.volta(); await roda(R, T, 2500);
    const d = soma(T).ouro - s0.ouro; ok(d === 0 || d === 7, (quem === A ? 'dono' : 'quem pega') + ' sai ' + 50 * (i % 12) + ' ms depois do pedido: ' + d); if (d) deDois++; if (A.C.meus) { A.C.recolhe(); await roda(R, T, 500); }
  }
  ok(deDois <= 1, 'quem sai no meio não duplica: ' + deDois);
  // a página do dono fecha no meio da entrega, e ele volta em seguida: quem pegou mostra que pegou
  for (let i = 0; i < 12; i++) {
    const s0 = soma(T); r = A.larga({ ouro: 13 }); await roda(R, T, 10000, () => !B.C.acha(r.id)); B.pega(r.id); await roda(R, T, 50 * i);
    A.reabre(i); await roda(R, T, 3000); A.volta(); await assenta(R, T);
    const d = soma(T).ouro - s0.ouro; ok(d === 0, 'página fechada ' + 50 * i + ' ms depois do pedido: ' + d); A.C.recolhe(); await roda(R, T, 500);
  }
  // o dono some sem aviso
  r = A.larga({ ouro: 9 }); await roda(R, T, 700); A.x.on = false; await roda(R, T, 200); const ouroB = B.G.st.gold; ok(B.pega(r.id).ok, 'pede a quem caiu'); await roda(R, T, 8000);
  ok(B.G.st.gold === ouroB && B.ch.some((e) => e[0] === 'perdi' && ['calado', 'saiu'].includes(e[1].por) && e[1].n === 'Ana') && !B.C.pedindo(r.id), 'sem resposta, o pedido acaba'); await roda(R, T, 35000); ok(!B.ve().some((d) => d.id === r.id), 'e a coisa some com o dono');
  A.x.on = true; await roda(R, T, 12000); ok(B.ve().some((d) => d.id === r.id), 'o dono voltou, e a coisa também'); ok(B.pega(r.id).ok, 'pede de novo'); await roda(R, T, 1500); ok(B.G.st.gold === ouroB + 9, 'agora pegou');
  // quem pediu some depois de ganhar, antes de avisar: nunca se perde
  let dobrou = 0; for (let i = 0; i < 10; i++) {
    const s0 = soma(T); r = A.larga({ ouro: 11 }); await roda(R, T, 700); B.pega(r.id); await roda(R, T, 50 * i); B.x.on = false; await roda(R, T, 45000); B.x.on = true; await roda(R, T, 12000); A.C.recolhe(); await roda(R, T, 500);
    const d = soma(T).ouro - s0.ouro; ok(d === 0 || d === 11, 'nunca some: ' + d); if (d) dobrou++;
  }
  console.log('  queda da rede no instante da entrega: ' + dobrou + ' de 10 ficaram com os dois');
  ok(!R.cs.some((x) => x.c.G.S.Chao.pedindo(r.id)), 'nenhum pedido esquecido');

  section(nm + 'muita gente largando e pegando ao mesmo tempo');
  for (const [i, o] of (sala ? [{ ordem: 1 }, { max: 500 }] : [{ perda: 0 }, { perda: 0.15, max: 500, copias: 2 }]).entries()) {
    for (const c of T) c.G.S.Net.desligar();
    R = redeChao(sala, Object.assign({ semente: 300 + i }, o)); const rnd = mulberry(77 + i), L = ['eaaaaaaaaa', 'ebbbbbbbbb', 'eccccccccc', 'eddddddddd', 'eeeeeeeeee'].map((id, j) => new Dono(R, j + 1, id + 'xy'[i], CLS[j], { nome: 'P' + j }));
    for (const p of L) { p.G.st.gold = 1000; for (const q of POCOES) p.G.S.Inv.add(q, 10); for (let j = 0; j < 4; j++) p.G.S.Inv.addItem(p.G.S.Items.gen(5 + j)); }
    await roda(R, L, 3000); const s0 = soma(L); let l = 0, q = 0, prox = 0;
    await roda(R, L, 120000, () => {
      if (R.agora < prox) return; prox = R.agora + 60 + rnd() * 240; const p = L[Math.floor(rnd() * L.length)], x = rnd();
      if (x < 0.45) { const it = p.G.st.inv[Math.floor(rnd() * p.G.st.inv.length)]; if ((x < 0.1 ? p.larga({ ouro: 1 + Math.floor(rnd() * 200) }) : it && p.larga({ it, n: 1 + Math.floor(rnd() * 4) }) || {}).ok) l++; }
      else if (x < 0.97) { const c = p.ve(); if (c.length) { p.C.pega(c[Math.floor(rnd() * c.length)]); q++; } } else p.C.recolhe();
    });
    await roda(R, L, 20000); const d = difere(s0, soma(L)), pegas = L.reduce((a, p) => a + p.ch.filter((e) => e[0] === 'peguei').length, 0), dadas = L.reduce((a, p) => a + p.ch.filter((e) => e[0] === 'pegou').length, 0);
    ok(!d.length, 'nada sumiu nem apareceu: ' + d); ok(pegas === dadas && pegas > 100, 'cada entrega foi vista dos dois lados: ' + [pegas, dadas]);
    ok(L.every((p) => p.C.lista('on_campos').length === L[0].C.lista('on_campos').length), 'todos veem o mesmo chão: ' + L.map((p) => p.C.lista('on_campos').length));
    ok(L.every((p) => !p.M.M.mundo.meu.pg && !p.M.M.mundo.meu.dd), 'sem restos'); console.log(`  ${l} coisas largadas, ${q} tentativas, ${pegas} entregas, maior recado ${R.maior} bytes`);
    T.length = 0; T.push(...L);
  }

  section(nm + 'o maior estado possível cabe na sala');
  {
    const c = load({ quiet: true }), G = c.G, x = (sala ? new RedeSala({ semente: 5 }) : new Rede({ semente: 5 })).liga(c, 'zzzzzzzzzzzzzzz'); const P = G.S.Mundo, C = G.S.Chao; let look = null, tam = 0; G.RNG.seed(8);
    for (const cls of CLS) for (let i = 0; i < 400; i++) { const L = G.S.Look.random(cls), n = JSON.stringify(L).length; if (n > tam) { tam = n; look = [cls, L]; } }
    G.S.Online.create('1', look[0], null, { name: 'ÃÃÃÃÃÃÃÃÃÃÃÃÃÃÃÃ', look: look[1], g: 'f' }); G.st.on.melhor = 250; P.entrar(); P.jogar(); P.M.gr = 'abcdefgh'; P.M.gt = 1e13; P.mapa(G.S.Dungeon.garante(G.S.Dungeon.id('fx', 250, G.S.Online.dia())));
    let pior = null, m = 0; for (let i = 0; i < 20000; i++) { const it = G.S.Items.gen(20, { rarity: 'lendario' }); it.plus = 5; const t = JSON.stringify(C.fecha({ it })).length; if (t > m) { m = t; pior = it; } }
    let n = 0; for (let i = 0; i < C.MAX + 2; i++) { const it = Object.assign({}, pior, { uid: 'u' + i }); G.S.Inv.addItem(it); const r = C.larga({ it }, [199, 199]); if (r.ok) n++; else ok(/muita coisa/.test(r.why) && G.st.inv.includes(it), 'o que não coube fica na bolsa'); }
    ok(n >= 7 && C.meus === n, 'cabem ' + n + ' das maiores peças'); { const g = C.recolhe().length; for (let i = 0; i < 20; i++) C.larga({ ouro: 1 }, [199, 199]); ok(C.meus === C.MAX && g === n, 'ou ' + C.meus + ' coisas comuns'); C.recolhe(); for (let i = 0; i < n; i++) C.larga({ it: G.st.inv.find((e) => e.uid && e.id === pior.id) }, [199, 199]); }
    const est = Object.assign({}, P.M.mundo.meu, { w: [1, 2, 3].map((i) => [999999990 + i, 'ã'.repeat(90)]), t: 1e13, lu: 1, h: [99999, 99999], dd: {}, pg: {}, iv: {} });
    for (let i = Object.keys(est.ch).length; i < C.MAX; i++) est.dd['xyzab' + (10 + i)] = ['c' + 'z'.repeat(20), 999999999]; for (const id in est.ch) est.dd[id] = ['c' + 'z'.repeat(20), 999999999]; for (let i = 0; i < 18; i++) est.pg['abcde' + (10 + i)] = -999999999; for (let i = 0; i < 15; i++) est.iv['c' + 'z'.repeat(18) + (10 + i)] = 'abcdefgh';
    const b = Buffer.byteLength(JSON.stringify(est)); console.log('  pior caso: ' + b + ' bytes'); ok(b < 4096, 'cabe em 4096: ' + b); void x;
  }
}
// tudo de novo pela sala do Claude: mesmo jogo, outro caminho
async function testeSala() {
  section('pela sala ao vivo do Claude: batalhas');
  const sala = { sala: 1, min: 40, max: 220 };
  await rodada('sala', 12, { rede: sala }, 2000);
  await rodada('sala, chefe', 4, { boss: 'presa_cinzenta', n: 4, junto: 1, rede: sala }, 2100);
  await rodada('sala, dono cai', 6, { n: 3, junto: 1, cai: { quem: 0 }, rede: sala }, 2200);
  { const r = await batalha(2400, { n: 2, junto: 1, jog: [{}, { parado: 1, oculto: 1 }], rede: sala }); ok(r.vezes.length > 0 && Math.max(...r.vezes) <= 14500, 'sala: o grupo espera pouco por quem está com a aba escondida: ' + r.vezes.map((v) => (v / 1000).toFixed(1)).join(' ') + ' s'); }
  await rodada('sala, dono sai', 6, { n: 3, junto: 1, cai: { quem: 0, tchau: 1 }, rede: sala }, 2300);
  await testeVivo(true);
  // quatro heróis de nível 20 com itens lendários numa luta que não acaba: ainda cabe nos 4 KB da sala
  section('luta muito longa');
  const { G } = ctx(0), L = G.S.Luta, rnd = mulberry(5), hs = CLS.slice(2, 6).map((cls) => { const c = heroi(G, cls, 20, rnd); for (const sl of G.D.SLOTS) for (let i = 0; i < 300; i++) { const it = G.S.Items.gen(20, { rarity: 'lendario', slot: sl.startsWith('acess') ? 'acess' : sl, cls }); if (it && G.D.ITEMS[it.id].slot === (sl.startsWith('acess') ? 'acess' : sl) && !G.S.Char.canEquip(c, it)) { it.plus = 5; c.eq[sl] = it; break; } } c.name = 'Conceição Wçã'; return c; });
  const R = novaRede(77, sala), x = R.liga(ctx(0), 'elongaaaaaaa'), fs2 = hs.map((c) => L.ficha(c));
  const P = L.abrir({ id: 'l1', eu: x.id, canal: G.S.Net.canal('l.longa'), ficha: fs2[0], look: G.S.Look.random('mago'), seed: 4294967295, enc: { g: [['devorador_estrelas', 21], ['cavaleiro_corrompido', 20], ['cavaleiro_corrompido', 20], ['olho_abissal', 20]], b: 1, nf: 0, e: 'chefe', m: 'on_m4_f4_d20808' } });
  for (let i = 1; i < 4; i++) { P.ps.push(['c' + 'zzzzzzzzzzzzzzzz', fs2[i]]); P.motor.fichas.push(L.lerFicha(fs2[i], i)); P.log.push('J'); }
  let max = 0, rodadas = 0;
  for (let i = 0; i < 40000 && P.motor.st !== 'fim'; i++) {
    for (const u of G.S.Combat.living('E')) u.hp = u.maxHp; // os monstros nunca caem
    // e os heróis têm cura para aguentar até o fim da rodada 25; depois, a vida inteira de volta no começo de cada rodada
    if (P.motor.B) for (const u of G.S.Combat.living('P')) { u.mx = u.mx || u.maxHp; if (P.motor.B.round <= 25) u.hp = u.maxHp = 99999; else if (u.rd !== P.motor.B.round) { u.rd = P.motor.B.round; u.hp = u.maxHp = u.mx; } }
    if (P.motor.n < P.log.length && P.motor.st === 'espera') { P.motor.aplica(P.log[P.motor.n]); continue; }
    const r = P.motor.passo(); rodadas = P.motor.B.round;
    if (r === 'espera' && P.motor.n === P.log.length) { const e = P.motor.codifica(escolhe(G, P.motor.B, rnd)); if (P.motor.serve(e) && P.motor.aplica(e)) P.log.push(e); else { P.motor.aplica('e'); P.log.push('e'); } }
  }
  const est = { L: G.S.Look.random('mago'), v: '12345678', ep: 3, sd: P.seed, en: P.enc, ps: P.ps, lg: P.log.join(','), m: [P.log.length, 'abcdefg'] };
  max = Buffer.byteLength(JSON.stringify(est));
  ok(P.motor.st === 'fim' && rodadas > 25 && rodadas <= 51, 'a Fenda se agita e a luta acaba: rodada ' + rodadas);
  ok(max < 4096, 'o estado inteiro cabe na sala: ' + max + ' bytes, ' + P.log.length + ' ações em ' + rodadas + ' rodadas');
  console.log('  luta de ' + rodadas + ' rodadas: ' + P.log.length + ' ações, ' + max + ' bytes');
}
const PARTES = { fichas: testeFichas, batalhas: testeBatalhas, ruim: testeRuim, quedas: testeQuedas, personagem: testePersonagem, vivo: testeVivo, chao: testeChao, 'chao-sala': () => testeChao(true), sala: testeSala };
const quais = process.argv.slice(2).filter((p) => PARTES[p]);
(async () => {
  for (const p of quais.length ? quais : Object.keys(PARTES)) await PARTES[p]();
  console.log(`\n${checks - fails}/${checks} verificações online ok` + (fails ? ` — ${fails} FALHA(S)` : ''));
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

// =====================================================================
//  Eldoria · testes do mundo aberto (node tests/aberto.js [classe ...])
//  1. o mapa, os trens, o salvamento e as masmorras, um por um
//  2. um robô joga a história inteira, com lutas de verdade e o tempo
//     estimado de caminhada e de batalha: serve para medir o ritmo
// =====================================================================
const load = require('./load.js');
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 40) console.log('  FALHA: ' + m); } return !!c; };
const section = (n) => console.log('· ' + n);
const novo = (cls) => { const { G } = load({ quiet: true }); G.notify = () => {}; G.A = { sfx() {}, music() {} }; G.S.Net.cfg.agora = () => 20600 * 864e5 + 36e5; G.S.Online.create('1', cls || 'mago', null, { name: 'Aldo', g: 'm', aberto: 1 }); return G; };
const so = process.argv.slice(2);

if (!so.length) {
  section('mapa');
  const G = novo(), Ab = G.S.Aberto, m = Ab.mapa(), E = G.D.MAPS[Ab.ID].ents, B = load({ quiet: true }).G;
  const cara = (g) => { const q = g.S.World.build(g.D.MAPS.on_aberto); let h = 7; for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) for (const v of [q.gAt(i, j), q.objAt(i, j) || '', q.bAt(i, j)]) for (const c of String(v)) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return h + JSON.stringify(g.D.MAPS.on_aberto.ents.map((e) => [e.id, e.t, e.x, e.y, e.group])); };
  ok(cara(G) === cara(B), 'o mapa é igual em todos os computadores');
  for (const e of E) { let perto = false; const w = e.w || 1, h = e.h || 1; for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) if ((i >= 0 && i < w) || (j >= 0 && j < h)) perto = perto || !!m.R[(e.y + j) * m.w + e.x + i]; ok(perto, `${e.id || e.t} em ${e.x},${e.y}: ninguém chega`); }
  const ids = E.filter((e) => e.id).map((e) => e.id); ok(new Set(ids).size === ids.length, 'nomes repetidos no mapa');
  ok(G.st.world.map === Ab.ID && Ab.cidadeEm(G.st.world.x, G.st.world.y), 'o personagem nasce numa cidade');
  for (const e of E) if (e.t === 'enemy') { const z = m.zona[e.y * m.w + e.x], r = Ab.REG[z]; if (!e.boss) ok(r && e.group.every((g) => g[1] >= r.lvl[0] - 1 && g[1] <= r.lvl[1] + 2), `${e.id}: nível fora da região`); }

  section('trens');
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) { if (a === b) continue; const p = Ab.preco(a, b), v = Ab.viagem(a, b);
    ok(p > 0 && p === Ab.preco(b, a), `preço ${a}-${b}`); ok(v.paradas[0] === a && v.paradas[v.paradas.length - 1] === b, `paradas ${a}-${b}`);
    G.st.on.cid = a; G.st.gold = p - 1; ok(!Ab.embarca(a, b) && G.st.gold === p - 1 && !G.st.on.trem, 'sem ouro não embarca'); G.st.gold = p; ok(Ab.embarca(a, b) && G.st.gold === 0, 'embarca e paga');
    if ((a + b) % 2) { G.S.Online.write(); G.S.Online.leave(); ok(G.S.Online.enter('1'), 'reabre no meio da viagem'); } else Ab.desembarca();
    ok(!G.st.on.trem && G.st.on.cid === b && Ab.cidadeEm(G.st.world.x, G.st.world.y) === Ab.CID[b] && G.st.gold === 0, `chega em ${Ab.CID[b].n}`);
    const g = Ab.guiche(a).wait.opts; ok(g.length === 6 && g.slice(0, 5).every((o) => /falta ouro/.test(o.label)), 'guichê sem ouro'); }

  section('seta e pessoas');
  const Mu = G.S.Mundo, gente = (o) => Mu.gente.set('p', Object.assign({ pid: 'p', n: 'Bia', l: 3, ab: true, m: Ab.ID, xy: [150, 200] }, o));
  gente(); Ab.segue({ pid: 'p' }); let r = Ab.rumo(); ok(r && r.x === 150 && r.pid === 'p', 'seta para a pessoa'); const lug = [G.st.world.x, G.st.world.y];
  ok(lug[0] === G.st.world.x && lug[1] === G.st.world.y, 'seguir não teletransporta'); gente({ m: 'on_trem_1_3' }); r = Ab.rumo(); ok(r.x === Ab.CID[3].x + Ab.CHEGA[0] && /trem/i.test(r.sub), 'pessoa no trem');
  gente({ m: G.S.Dungeon.id('a5', 2, 20600) }); r = Ab.rumo(); ok(r.x === G.D.MASMORRAS.a5.porta[1], 'pessoa na masmorra'); gente({ ab: false, m: 'on_bastiao' }); r = Ab.rumo(); ok(r && r.x == null, 'pessoa em outro mundo'); ok(!Mu.convidar('p').ok, 'não dá para convidar quem está em outro mundo');
  Mu.gente.delete('p'); Ab.rumo(); ok(!Ab.guia, 'quem saiu deixa de ser seguido');

  section('masmorras');
  const D = G.S.Dungeon;
  for (const t of Ab.TEMAS || G.D.ABERTO.TEMAS.concat(['lx'])) for (let a = 1; a <= (t === 'lx' ? 14 : G.D.MASMORRAS[t].andares); a++) for (const dia of [20600, 20611, 20777]) {
    const id = D.id(t, a, dia); G.S.Net.cfg.agora = () => dia * 864e5 + 36e5; const s = D.garante(id); if (!ok(s, id + ' existe')) continue; const q = G.S.World.build(s), V = new Set(), f = [[s.start[0], s.start[1]]]; V.add(f[0].join());
    const du = new Set(s.ents.filter((e) => ['obj', 'chest', 'save', 'npc', 'lever', 'block'].includes(e.t) && e.solid !== 0).map((e) => e.x + ',' + e.y));
    while (f.length) { const [x, y] = f.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = x + i + ',' + (y + j); if (V.has(k) || !q.inside(x + i, y + j) || (q.tileSolid(x + i, y + j) && q.bAt(x + i, y + j) !== 3) || du.has(k)) continue; V.add(k); f.push([x + i, y + j]); } }
    for (const e of s.ents) ok([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => V.has(e.x + i + ',' + (e.y + j))), `${id}: ${e.id || e.t} fora do alcance`);
    if (t !== 'lx' && a === G.D.MASMORRAS[t].andares) ok(s.ents.some((e) => e.boss && e.group.some((g) => g[0] === G.D.MASMORRAS[t].chefe)), id + ': chefe no último andar'); }
}

// ------------------------------------------------------------ o robô
function jogo(cls) {
  const G = novo(cls), S = G.S, D = G.D, st = G.st, h = st.hero, Ab = S.Aberto, A = D.ABERTO, m = Ab.mapa(), C = S.Combat, R = { lutas: 0, quedas: 0, trens: 0, t: 0, anda: 0, briga: 0, marcos: [] };
  st.on.vis = '';
  const passa = (s, k) => { R.t += s; if (k) R[k] += s; };
  // distância a pé de verdade, desviando de tudo
  const dist = (x0, y0) => { const d = new Int32Array(m.w * m.h).fill(-1), f = [y0 * m.w + x0]; d[f[0]] = 0; for (let a = 0; a < f.length; a++) { const c = f[a], x = c % m.w; for (const k of [x ? c - 1 : -1, x < m.w - 1 ? c + 1 : -1, c - m.w, c + m.w]) if (k >= 0 && k < d.length && d[k] < 0 && m.R[k]) { d[k] = d[c] + 1; f.push(k); } } return d; };
  let em = [st.world.x, st.world.y], mapaD = null; const daqui = () => mapaD || (mapaD = dist(em[0], em[1])), ate = (x, y) => { const d = daqui(); let b = 1e9; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, 2], [2, 0], [-2, 0]]) { const v = d[(y + j) * m.w + x + i]; if (v >= 0 && v < b) b = v; } return b; };
  const poe = (x, y) => { let q = null; for (let r = 0; r < 4 && !q; r++) for (let j = -r; j <= r && !q; j++) for (let i = -r; i <= r && !q; i++) if (m.R[(y + j) * m.w + x + i]) q = [x + i, y + j]; em = q || em; st.world.x = em[0]; st.world.y = em[1]; mapaD = null; const z = Ab.cidadeEm(em[0], em[1]); if (z) { st.on.cid = z.i; st.world.visited[z.id] = 1; compra(); } };
  const vaiPara = (x, y) => { const d = ate(x, y); if (d > 1e8) { ok(false, 'robô não chega em ' + x + ',' + y); return; }
    // vale a pena o trem?
    const cd = Ab.CID, eu = Ab.cidadeEm(em[0], em[1]); if (eu && d > 170) { const b = cd.slice().sort((p, q) => Math.hypot(p.x + 22 - x, p.y + 9 - y) - Math.hypot(q.x + 22 - x, q.y + 9 - y))[0], p = b === eu ? 1e9 : Ab.preco(eu.i, b.i); if (p < st.gold * 0.5 && st.world.visited[b.id]) { Ab.embarca(eu.i, b.i); Ab.desembarca(); R.trens++; passa(25, 'anda'); poe(b.x + 22, b.y + 9); vaiPara(x, y); return; } }
    passa((d * 1.15) / 5.4, 'anda'); poe(x, y); };
  const valor = () => { const s = S.Char.stats(h), w = s.w || {}, [n, d] = String(w.dice || '1d4').split('d').map(Number), fis = (w.atk || 0) * 1.2 + (n * (d + 1)) / 2 + (w.dmg || 0), mag = (s.spellAtk || 0) * 1.5 + (s.dc || 0) * 1.2; return s.maxHp * 0.25 + s.ca * 2.2 + (s.cast ? mag * 2.2 + fis * 0.4 : fis * 2) + (s.maxRes || 0) * 0.15 + s.vel * 0.2; };
  // na cidade: repõe poções com o ouro que juntou
  const compra = () => { const p = h.lvl < 6 ? 'pocao' : h.lvl < 11 ? 'pocao_maior' : h.lvl < 16 ? 'pocao_superior' : 'pocao_suprema', v = S.Items.price({ id: p, n: 1 }); while (S.Inv.count(p) < 5 && st.gold > v * 2) { st.gold -= v; S.Inv.add(p, 1); } };
  const cuida = () => { if (h.apts > 0 || h.spts > 0) S.Party.autoBuild(h);
    for (const it of st.inv.slice()) { const b = S.Items.base(it); if (b.stack || !['arma', 'escudo', 'armadura', 'capacete', 'botas', 'acess'].includes(b.slot)) continue; if (S.Char.canEquip(h, it)) { S.Inv.removeItem(it); st.gold += S.Items.sellPrice(it); continue; }
      let bom = null; for (const sl of b.slot === 'acess' ? ['acess1', 'acess2'] : [b.slot]) { const v = valor(), eq = Object.assign({}, h.eq), hp = h.hp; S.Char.equip(h, it, sl); const g = valor() - v; h.eq = eq; h.hp = hp; if (g > 1 && (!bom || g > bom[0])) bom = [g, sl]; }
      S.Inv.removeItem(it); if (bom) S.Char.equip(h, it, bom[1]); else st.gold += S.Items.sellPrice(it); } };
  const soma = {}, perdeu = {};
  function luta(group, boss) {
    cuida(); R.lutas++; const nv = Math.max(...group.map((g) => g[1])), B = C.start({ group: group.map((g) => g.slice()) }, { online: 1, members: [h], boss: !!boss }); let g = 0, s = C.next(), t = 7, poc = 3;
    while (!B.over && g++ < 900) { if (s === 'input') { const u = B.cur, p = poc && u.hp < u.maxHp * 0.4 && !u.actionUsed && ['pocao_suprema', 'pocao_superior', 'pocao_maior', 'pocao'].find((q) => S.Inv.count(q) > 0); let v = p ? C.act({ kind: 'item', id: p, target: u }) : null; if (v && v.ok) { poc--; S.Inv.remove(p, 1); } else v = C.autoTurn(); if (v && v.ok === false) C.act({ kind: 'end' }); t += 5; } else t += 1.7; s = C.next(); }
    const res = B.over; passa(t, 'briga'); C.writeBack(); if (res !== 'victory') { R.quedas++; soma[h.lvl] = (soma[h.lvl] | 0) + 1; S.Online.derrota(); S.Char.full(h); h.ko = false; passa(12); const c = S.Online.casa(); poe(c.x, c.y); return false; }
    const w = C.rewards(); st.gold += w.gold; for (const i of w.items) { if (i.gen) st.inv.push(S.Items.gen(i.lvl, { boost: i.boost, rarity: i.rarity || undefined })); else S.Inv.addItem ? S.Inv.add(i.id, i.n) : 0; }
    for (const k of B.kills) S.Quest.onKill(k.def.id, k.tags); S.Party.giveXP(S.Online.xpJusto(w.xp, nv), false); if (h.hp < S.Char.stats(h).maxHp * 0.6) { passa(8); } S.Char.full(h); return true; // descansa com poções ou na estátua
  }
  const E = D.MAPS[Ab.ID].ents, usados = new Map();
  // caça o bicho vivo mais perto que sirva; volta 0 se não há
  function caca(quer) { let b = null, bd = 1e9; const d = daqui(); for (const e of E) { if (e.t !== 'enemy' || e.boss || (usados.get(e.id) || -1e9) > R.t - (e.volta || 240)) continue; const nv = Math.max(...e.group.map((g) => g[1])); if (!quer(e, nv)) continue; const q = ate(e.x, e.y); if (q < bd) { bd = q; b = e; } } if (!b) { passa(30); return false; } vaiPara(b.x, b.y); if (luta(b.group)) usados.set(b.id, R.t); return true; }
  const treina = (nv) => { let g = 0; nv = Math.min(20, nv); while (h.lvl < nv && g++ < 400) caca((e, l) => l <= h.lvl + 1 && l >= h.lvl - 4); };
  function masmorra(t) {
    const T = D.MASMORRAS[t], mortos = new Set(); for (let tent = 0; tent < 14; tent++) { vaiPara(T.porta[1], T.porta[2]); let bom = true;
      for (let a = 1; a <= T.andares && bom; a++) { const s = S.Dungeon.garante(S.Dungeon.id(t, a, S.Online.dia())), l = s.ents.filter((e) => e.t === 'enemy'); passa(75, 'anda'); const n = l.filter((e) => !e.boss); for (const e of n.slice(0, Math.ceil(n.length * 0.6))) { if (mortos.has(a + e.id)) continue; if (!luta(e.group)) { bom = false; perdeu[t + ' ' + e.group.map((v) => v.join('')).join('+')] = 1; break; } mortos.add(a + e.id); } const c = l.find((e) => e.boss); if (bom && c && !mortos.has(a + 'c')) { if (luta(c.group, 1)) mortos.add(a + 'c'); else { bom = false; perdeu[t + ' chefe'] = (perdeu[t + ' chefe'] | 0) + 1; } } }
      poe(T.porta[1], T.porta[2]); if (bom) return true; if (tent % 3 === 2) treina(h.lvl + 1); }
    return ok(false, cls + ': ' + T.n + ' não foi vencida');
  }
  const fala = (id) => { const e = E.find((q) => q.id === id); vaiPara(e.x, e.y); passa(20); };
  for (const q of A.LINHA) { const c = Ab.CID[q.c]; if (c.lvl > h.lvl + 1) treina(c.lvl); vaiPara(c.x + 25, c.y + 9); fala(c.id + '_chefe'); S.Quest.start(q.id); treina(q.lvl - 1);
    let g = 0; while (st.quests[q.id].stage === 0 && g++ < 120) caca((e) => m.zona[e.y * m.w + e.x] === c.reg && e.group.some((v) => D.QUESTS[q.id].stages[0].kill.includes(v[0])));
    ok(st.quests[q.id].stage === 1, q.id + ': caçada concluída'); if (!masmorra(q.tema)) break; ok(st.quests[q.id].stage === 2, q.id + ': chefe contou'); fala(c.id + '_chefe'); S.Quest.complete(q.id); ok(st.quests[q.id].done, q.id + ' concluída'); R.marcos.push([q.id, h.lvl, +(R.t / 3600).toFixed(1), st.gold]); }
  const u = A.LINHA[A.LINHA.length - 1]; if (st.quests[u.id] && st.quests[u.id].done) { S.Quest.start('ab12'); for (const c of Ab.CID.slice().reverse()) { vaiPara(c.x + 28, c.y + 9); Ab.sino('sino_' + c.i); } ok(st.quests.ab12.stage === 1, 'os seis sinos tocam'); treina(18); if (masmorra('a12')) { ok(st.quests.ab12.stage === 2, 'último chefe contou'); fala('ab_ultimaluz_chefe'); S.Quest.complete('ab12'); ok(st.quests.ab12.done, 'história concluída'); } }
  console.log(`  ${cls}: ${(R.t / 3600).toFixed(1)} h só a história · nível ${h.lvl} · ${R.lutas} lutas (${(R.briga / 3600).toFixed(1)} h) · ${(R.anda / 3600).toFixed(1)} h andando · ${R.trens} trens · ${R.quedas} quedas · ${st.gold} de ouro`);
  if (process.env.V) console.log('   ', R.marcos.map((q) => q.join('/')).join('  '), 'quedas por nível', JSON.stringify(soma), JSON.stringify(perdeu));
  return R;
}
section('um robô joga a história inteira');
{ const l = so.length ? so : ['guerreiro', 'druida', 'clerigo'], tempos = l.map((c) => jogo(c).t / 3600); ok(Math.min(...tempos) > 4, 'a história ficou curta demais: ' + tempos.map((t) => t.toFixed(1)).join(', ') + ' h'); }
console.log(`\n${checks - fails}/${checks} verificações do mundo aberto ok`);
process.exit(fails ? 1 : 0);

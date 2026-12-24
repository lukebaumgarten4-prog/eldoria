// =====================================================================
//  Eldoria · testes automáticos (node tests/run.js)
//  Carrega a lógica do jogo sem navegador e confere: dados, mapas,
//  portas, alcance, roteiros, classes, combate, missões e salvamento.
// =====================================================================
const load = require('./load.js');
const { G } = load({ quiet: true });
let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.log('  FALHA: ' + msg); } };
const section = (n) => console.log('· ' + n);
// (sem localStorage no Node, o salvamento usa a reserva em memória)
const D = G.D, D_LOOKS = G.LOOKS;

// ------------------------------------------------------------ dados
section('dados (itens, monstros, missões, lojas, companheiros)');
const hasItem = (id) => !!D.ITEMS[id];
for (const [id, q] of Object.entries(D.QUESTS)) {
  for (const s of q.stages) if (typeof s === 'object') {
    if (s.kill) for (const m of [].concat(s.kill)) ok(D.MON[m], `missão ${id}: monstro ${m}`);
    if (s.item) ok(hasItem(s.item), `missão ${id}: item ${s.item}`);
    if (s.map) ok(D.MAPS[s.map], `missão ${id}: mapa ${s.map}`);
  }
  for (const [it] of (q.rew && q.rew.items) || []) ok(hasItem(it), `missão ${id}: recompensa ${it}`);
  for (const f in (q.rew && q.rew.rep) || {}) ok(D.FACTIONS[f], `missão ${id}: facção ${f}`);
}
for (const c of D.CONTRACTS) { ok(!c.mon || D.MON[c.mon], `contrato ${c.id}: ${c.mon}`); ok(!c.item || hasItem(c.item), `contrato ${c.id}: ${c.item}`); ok(D.MAPS[c.town] || D.CIDADES[c.town], `contrato ${c.id}: cidade ${c.town}`); }
for (const [id, s] of Object.entries(D.SHOPS)) for (const it of (s.cons || []).concat(s.eq || [])) ok(hasItem(it), `loja ${id}: ${it}`);
for (const [id, g] of Object.entries(D.ENC)) for (const [m] of g) ok(D.MON[m], `encontro ${id}: ${m}`);
for (const [id, c] of Object.entries(D.COMPS)) {
  const ids = D.TREES[c.cls].flatMap((p) => p.nodes.map((n) => n.id));
  for (const n of c.build.tree) ok(ids.includes(n), `companheiro ${id}: nó ${n}`);
  ok(D.SK[c.unique], `companheiro ${id}: habilidade única`);
}

// ------------------------------------------------------------ mapas
section('mapas (construção, portas, entidades, alcance)');
const mapIds = Object.keys(D.MAPS);
// cor do ambiente: tem de ser uma cor válida e quase transparente, antes e depois do fim da história
{
  const antes = G.st;
  for (const zerado of [0, 1]) {
    G.st = { flags: zerado ? { jogo_zerado: 1 } : {} };
    for (const id of mapIds) {
      let c = D.MAPS[id].tint; if (!c) continue;
      if (typeof c === 'function') c = c();
      const p = /^rgba\((\d+),(\d+),(\d+),(0?\.\d+)\)$/.exec(c || '');
      ok(!c || (p && +p[4] <= 0.3), `mapa ${id}: cor do ambiente inválida (${c})`);
    }
  }
  G.st = antes;
}
const arrivals = {}; // mapa -> [[x,y], ...]
for (const id of mapIds) for (const e of D.MAPS[id].ents || []) if (e.t === 'warp' && e.to) (arrivals[e.to] = arrivals[e.to] || []).push([e.tx, e.ty, id]);
const SOLID_ENT = new Set(['npc', 'chest', 'sign', 'board', 'save', 'lever', 'block', 'mirror', 'beam', 'receptor']);
for (const id of mapIds) {
  let m;
  try { m = G.S.World.build(D.MAPS[id]); } catch (e) { ok(false, `mapa ${id} não monta: ${e.message}`); continue; }
  const pos = (e) => G.S.World.entPos(m, e);
  const ents = D.MAPS[id].ents || [];
  // tiles ocupados por entidades sólidas (portões contam como abertos)
  const blocked = new Set();
  for (const e of ents) {
    const p = pos(e); if (!p) continue;
    // obstáculo removível (pedra que se empurra, etc.) não conta como parede permanente
    if (e.t === 'obj' && e.script && e.cond) continue;
    if (SOLID_ENT.has(e.t) || (e.t === 'obj' && (e.solid || ['boulder', 'book', 'seal', 'cracked', 'thorns', 'rubble', 'base', 'jaula', 'nevoa', 'gelo', 'crystal', 'portal', 'ouro', 'coroa', 'trono'].includes(e.art)))) for (let i = 0; i < (e.w || 1); i++) blocked.add((p[0] + i) + ',' + p[1]);
  }
  const walk = (x, y) => m.inside(x, y) && !m.tileSolid(x, y) && !blocked.has(x + ',' + y);
  // pontos de partida: início do mapa + chegadas de outros mapas
  const starts = [];
  if (D.MAPS[id].start) starts.push(D.MAPS[id].start);
  for (const [x, y, from] of arrivals[id] || []) {
    ok(m.inside(x, y), `${from} → ${id}: chegada (${x},${y}) fora do mapa`);
    ok(!m.inside(x, y) || walk(x, y), `${from} → ${id}: chegada (${x},${y}) cai em lugar bloqueado`);
    starts.push([x, y]);
  }
  // alcance (BFS)
  const R = new Set(), q = [];
  for (const [x, y] of starts) if (walk(x, y)) { R.add(x + ',' + y); q.push([x, y]); }
  // (onde o gelo escorrega, só conta a casa em que dá para parar)
  while (q.length) { const [x, y] = q.shift(); for (let d = 0; d < 4; d++) { const r = G.S.World.passo(m, x, y, d, walk); if (!r) continue; const k = r[0] + ',' + r[1]; if (!R.has(k)) { R.add(k); q.push(r); } } }
  // de cada chegada, sozinha, dá para ir a pé até cada porta? (inimigos contam como vencidos; pega sala de gelo sem solução)
  {
    const ini = new Set(ents.filter((e) => e.t === 'enemy').map((e) => pos(e)).filter(Boolean).map((p) => p[0] + ',' + p[1])), anda = (x, y) => m.inside(x, y) && !m.tileSolid(x, y) && (!blocked.has(x + ',' + y) || ini.has(x + ',' + y));
    const portas = ents.filter((e) => e.t === 'warp' && e.to !== id), internas = ents.filter((e) => e.t === 'warp' && e.to === id);
    for (const [sx, sy] of starts) {
      if (!anda(sx, sy)) continue; const V = new Set([sx + ',' + sy]), f = [[sx, sy]];
      const toca = (e) => { const p = pos(e); for (let i = 0; i < (e.w || 1); i++) for (let j = 0; j < (e.h || 1); j++) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (V.has((p[0] + i + dx) + ',' + (p[1] + j + dy))) return true; return false; };
      for (let volta = 0; volta < 9; volta++) {
        while (f.length) { const [x, y] = f.shift(); for (let d = 0; d < 4; d++) { const r = G.S.World.passo(m, x, y, d, anda); if (!r) continue; const k = r[0] + ',' + r[1]; if (!V.has(k)) { V.add(k); f.push(r); } } }
        for (const e of internas) if (toca(e) && !V.has(e.tx + ',' + e.ty)) { V.add(e.tx + ',' + e.ty); f.push([e.tx, e.ty]); }
        if (!f.length) break;
      }
      for (const e of portas) ok(toca(e), `${id}: de (${sx},${sy}) não dá para chegar à porta de ${e.to}`);
    }
  }
  // dá para interagir: do lado, ou por cima de um balcão/mesa (como numa loja)
  const near = (x, y) => R.has(x + ',' + y) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => R.has((x + dx) + ',' + (y + dy)) || (['counter', 'table', 'stall', 'altar'].includes(m.objAt(x + dx, y + dy)) && R.has((x + 2 * dx) + ',' + (y + 2 * dy))));
  for (const e of ents) {
    const p = pos(e);
    ok(p, `${id}: entidade sem posição (${e.t} ${e.id || ''} at=${e.at})`);
    if (!p) continue;
    ok(m.inside(p[0], p[1]), `${id}: ${e.t} ${e.id || ''} fora do mapa (${p})`);
    if (e.t === 'warp') {
      ok(D.MAPS[e.to] || e.missing, `${id}: porta para mapa inexistente ${e.to}`);
      let anyR = false; for (let i = 0; i < (e.w || 1); i++) for (let j = 0; j < (e.h || 1); j++) if (near(p[0] + i, p[1] + j)) anyR = true;
      ok(anyR || starts.length === 0, `${id}: porta para ${e.to} em (${p}) inalcançável`);
    } else if (['npc', 'chest', 'sign', 'board', 'save', 'lever', 'item', 'obj', 'enemy', 'plate', 'mirror'].includes(e.t)) {
      if (e.t === 'obj' && e.art === 'none' && !e.script && !e.text) continue;
      ok(near(p[0], p[1]) || starts.length === 0, `${id}: ${e.t} ${e.id || e.dlg || ''} em (${p}) inalcançável`);
    }
    if (e.t === 'npc') { const dl = e.dlg || e.id; ok(D.DLG[dl], `${id}: NPC ${e.id} sem diálogo '${dl}'`); }
    if (e.t === 'obj' && typeof e.script === 'string') ok(D.DLG[e.script], `${id}: roteiro ${e.script}`);
    if (e.t === 'enemy') { ok(D.MON[e.mon], `${id}: monstro ${e.mon}`); for (const [mm] of e.group || []) ok(D.MON[mm], `${id}: grupo com ${mm}`); if (typeof e.script === 'string') ok(D.DLG[e.script], `${id}: roteiro ${e.script}`); if (typeof e.after === 'string') ok(D.DLG[e.after], `${id}: roteiro ${e.after}`); }
    if (e.t === 'chest') for (const l of e.loot || []) if (l[0] !== 'gold' && l[0] !== 'gen') ok(hasItem(l[0]), `${id}: baú com item ${l[0]}`);
    if (e.t === 'item') ok(hasItem(e.item), `${id}: item ${e.item}`);
    if (e.t === 'gate' && e.key) ok(hasItem(e.key), `${id}: chave ${e.key}`);
  }
}

// ------------------------------------------------------------ marcas e nomes que não podem se repetir entre mapas
section('marcas únicas (chefes, baús, enigmas)');
{
  const dono = {}, idBau = {}, idIni = {}, mec = {};
  for (const id of mapIds) for (const e of D.MAPS[id].online ? [] : D.MAPS[id].ents || []) {
    const onde = id + ':' + (e.id || e.t);
    if (e.t === 'enemy' && e.flag) { ok(!dono[e.flag], `${onde}: a marca '${e.flag}' já é de ${dono[e.flag]}`); dono[e.flag] = onde; }
    if (e.t === 'enemy') { ok(e.id, `${id}: inimigo sem nome`); ok(!idIni[e.id], `${onde}: nome repetido em ${idIni[e.id]}`); idIni[e.id] = onde; }
    if (e.t === 'chest') { ok(e.id, `${id}: baú sem nome`); ok(!idBau[e.id], `${onde}: nome repetido em ${idBau[e.id]}`); idBau[e.id] = onde; }
    if (['plate', 'lever', 'receptor'].includes(e.t) && e.flag) { ok(!mec[e.flag] || mec[e.flag] === id, `${onde}: a marca '${e.flag}' também é usada em ${mec[e.flag]}`); mec[e.flag] = id; }
    const nomes = (D.MAPS[id].ents || []).filter((q) => q.id && q.id === e.id); if (e.id) ok(nomes.length === 1, `${onde}: nome repetido no mesmo mapa`);
  }
  for (const f in dono) ok(!mec[f], `marca '${f}' é de chefe e de mecanismo`);
}

// ------------------------------------------------------------ enigmas de luz: nada aceso no começo, tudo tem solução
section('enigmas de luz');
const SOLUCOES = {};
for (const id of mapIds) {
  const spec = D.MAPS[id], E = spec.ents || [];
  if (!E.some((e) => e.t === 'beam')) continue;
  const m = G.S.World.build(spec), fontes = E.filter((e) => e.t === 'beam'), esp = E.filter((e) => e.t === 'mirror'), rec = E.filter((e) => e.t === 'receptor'), blo = E.filter((e) => e.t === 'block');
  const fixo = E.filter((e) => ['npc', 'chest', 'sign', 'lever', 'beam', 'gate'].includes(e.t) || (e.t === 'obj' && e.solid && !e.cond));
  const roda = (rot, comBloco, comLente) => G.S.World.luz(m, fontes, (x, y) => {
    const i = esp.findIndex((e) => e.x === x && e.y === y && (comLente || !e.cond)); if (i >= 0) return { t: 'mirror', rot: rot[i] };
    const r = rec.find((e) => e.x === x && e.y === y); if (r) return r;
    if (comBloco && blo.some((e) => e.x === x && e.y === y)) return { t: 'block' };
    return fixo.find((e) => x >= e.x && x < e.x + (e.w || 1) && e.y === y);
  }).acesos;
  const ini = esp.map((e) => e.rot || 0);
  ok(roda(ini, true, false).size === 0, `${id}: nenhum receptor aceso no começo`);
  const livres = esp.map((e, i) => i).filter((i) => !esp[i].fixed);
  for (const r of rec) {
    let menos = null;
    for (let k = 0; k < 1 << livres.length; k++) {
      const rot = ini.slice(); let n = 0; livres.forEach((i, b) => { if (k >> b & 1) { rot[i] = 1 - rot[i]; n++; } });
      if (roda(rot, false, true).has(r) && (!menos || n < menos.n)) menos = { n, rot };
    }
    ok(menos, `${id}: receptor ${r.id} tem solução`);
    ok(!menos || menos.n > 0 || blo.length, `${id}: receptor ${r.id} não é de graça`);
    if (menos) SOLUCOES[r.id] = { giros: menos.n, comBloco: !roda(menos.rot, true, true).has(r) };
  }
  // cada bloco pode sair do caminho: casa livre dos dois lados
  const ocup = (x, y) => m.tileSolid(x, y) || [...esp, ...rec, ...blo, ...fixo].some((e) => x >= e.x && x < e.x + (e.w || 1) && e.y === y);
  for (const b of blo) ok([[1, 0], [0, 1]].some(([dx, dy]) => !ocup(b.x + dx, b.y + dy) && !ocup(b.x - dx, b.y - dy)), `${id}: bloco ${b.id} dá para empurrar`);
}
if (process.env.LUZ) console.log(SOLUCOES);

// ------------------------------------------------------------ roteiros
section('roteiros (comandos, rótulos, referências)');
const CMDS = new Set(Object.keys(G.S.Script.H));
const LABEL_CMD = new Set(['goto']);
function scanScript(name, cmds, labels) {
  if (!Array.isArray(cmds)) { ok(false, `roteiro ${name} não é lista`); return; }
  for (const c of cmds) {
    if (!Array.isArray(c) || typeof c[0] !== 'string') { ok(false, `roteiro ${name}: comando malformado ${JSON.stringify(c).slice(0, 60)}`); continue; }
    ok(CMDS.has(c[0]), `roteiro ${name}: comando desconhecido ${c[0]}`);
    const tgt = (t) => { if (t == null) return; if (typeof t === 'string') ok(labels.has(t) || D.DLG[t], `roteiro ${name}: alvo '${t}' não existe`); else scanScript(name, t, labels); };
    if (c[0] === 'if') { tgt(c[2]); tgt(c[3]); }
    if (LABEL_CMD.has(c[0])) tgt(c[1]);
    if (c[0] === 'call') ok(D.DLG[c[1]], `roteiro ${name}: call ${c[1]}`);
    if (c[0] === 'choice') for (const op of c[1]) tgt(op[1]);
    if (c[0] === 'check') { tgt(c[3]); tgt(c[4]); ok(G.D.SKILLS_CHECK[c[1]] || G.D.ATTR[c[1]], `roteiro ${name}: teste ${c[1]}`); }
    if (c[0] === 'battle') { if (typeof c[1] === 'string') ok(D.ENC[c[1]], `roteiro ${name}: encontro ${c[1]}`); const o = c[2] || {}; tgt(o.win); tgt(o.lose); tgt(o.fled); }
    if (c[0] === 'give' || c[0] === 'take') ok(hasItem(c[1]), `roteiro ${name}: item ${c[1]}`);
    if (c[0] === 'quest') ok(D.QUESTS[c[2]], `roteiro ${name}: missão ${c[2]}`);
    if (c[0] === 'recruit') ok(D.COMPS[c[1]], `roteiro ${name}: companheiro ${c[1]}`);
    if (c[0] === 'lore') ok(D.LORE[c[1]], `roteiro ${name}: lore ${c[1]}`);
    if (c[0] === 'ui') ok(['shop', 'inn', 'guild', 'trainer', 'saveui', 'ending'].includes(c[1]), `roteiro ${name}: interface ${c[1]}`);
    if (c[0] === 'ui' && c[1] === 'shop') { const sid = typeof c[2] === 'string' ? c[2] : c[2].id; ok(D.SHOPS[sid], `roteiro ${name}: loja ${sid}`); }
    if (c[0] === 'warp') ok(D.MAPS[c[1]], `roteiro ${name}: warp ${c[1]}`);
    if (c[0] === 'rep') ok(D.FACTIONS[c[1]], `roteiro ${name}: facção ${c[1]}`);
  }
}
function labelsOf(cmds, set) { for (const c of cmds) { if (!Array.isArray(c)) continue; if (c[0] === 'label') set.add(c[1]); if (c[0] === 'if') { if (Array.isArray(c[2])) labelsOf(c[2], set); if (Array.isArray(c[3])) labelsOf(c[3], set); } if (c[0] === 'choice') for (const op of c[1]) if (Array.isArray(op[1])) labelsOf(op[1], set); } return set; }
for (const [name, cmds] of Object.entries(D.DLG)) { if (!Array.isArray(cmds)) continue; scanScript(name, cmds, labelsOf(cmds, new Set())); }
for (const id of Object.keys(D.COMPS)) ok(D.DLG['talk_' + id], `conversa talk_${id}`);
// roteiros de mapas inline
for (const id of mapIds) for (const e of D.MAPS[id].ents || []) for (const k of ['script', 'after']) if (Array.isArray(e[k])) scanScript(id + ':' + (e.id || e.t), e[k], labelsOf(e[k], new Set()));

// percorre cada roteiro por caminhos sorteados, com as condições dele ligadas e desligadas: não pode haver beco sem saída,
// laço sem fim nem texto com sobras ({x}, undefined)
{
  const S = G.S, A0 = G.A, R0 = G.Render, auto0 = S.Save.auto, H = S.Script.H, say0 = H.say, ch0 = H.choice;
  G.A = { sfx() {}, music() {} }; G.Render = { shake: 0 }; S.Save.auto = () => {};
  let sd = 11, k = ''; const rnd = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = (n) => Math.floor(rnd() * n);
  const roteiros = {}; for (const [n, v] of Object.entries(D.DLG)) if (Array.isArray(v) && n !== 'on_fenda') roteiros[n] = v; // (a Fenda precisa do modo online)
  for (const id of mapIds) for (const e of D.MAPS[id].ents || []) for (const c of ['script', 'after']) if (Array.isArray(e[c])) roteiros[id + ':' + (e.id || e.t)] = e[c];
  const conds = (cmds, out, seen) => { const add = (c) => { if (Array.isArray(c)) c.forEach(add); else if (typeof c === 'string') out.add(c.replace(/^!/, '')); }; const go = (t) => { if (typeof t === 'string') { if (D.DLG[t] && !seen.has(t)) { seen.add(t); conds(D.DLG[t], out, seen); } } else if (t) conds(t, out, seen); };
    for (const c of cmds) { if (c[0] === 'if') { add(c[1]); go(c[2]); go(c[3]); } if (c[0] === 'goto' || c[0] === 'call') go(c[1]); if (c[0] === 'choice') for (const o of c[1]) { add(o[2]); add(o[3]); go(o[1]); } if (c[0] === 'check') { go(c[3]); go(c[4]); } if (c[0] === 'battle' && c[2]) { go(c[2].win); go(c[2].lose); go(c[2].fled); } } return out; };
  const RUIM = /[{}]|undefined|NaN|\bnull\b|\[object/; const ditas = new Set();
  H.say = (R, w, t, o) => { ditas.add(t); say0(R, w, t, o); ok(R.wait.text && !RUIM.test(R.wait.text), `${k}: fala com sobras "${String(R.wait.text).slice(0, 80)}"`); };
  H.choice = (R, l, o) => { ch0(R, l, o); ok(R.wait.opts.some((x) => !x.dis), `${k}: escolha sem saída (${l.map((x) => String(x[0]).slice(0, 24)).join(' / ')})`); for (const x of R.wait.opts) ok(!RUIM.test(x.label), `${k}: opção com sobras "${x.label}"`); };
  for (k in roteiros) { const C = conds(roteiros[k], new Set(), new Set([k])), uso = new Map();
    for (let rep = 0; rep < 12; rep++) {
      G.S.Game.newGame(D.CLASS_ORDER[ri(12)], null); const st = G.st; if (/^(ab_|on_aberto)/.test(k)) { st.online = 1; st.on = { ab: 1, cid: ri(6), dia: 1, chefes: {}, mortos: {}, chao: {}, melhor: 0, fenda: 0 }; st.world.map = 'on_aberto'; } st.hero.g = rep & 1 ? 'f' : 'm'; st.gold = [0, 50, 5000][ri(3)]; for (let l = ri(20); l > 0; l--) S.Char.levelUp(st.hero, true);
      const dens = [0.08, 0.3, 0.6, 0.92][rep & 3], pq = [0.1, 0.45, 0.85][ri(3)], jaQ = {};
      for (const a of C) { const m = /^(\w+):([\w.]+)(?:(>=|<=|==|>|<)(-?\d+))?$/.exec(a); if (!m) continue; const [, t, id, op, n] = m, on = rnd() < dens;
        if (t === 'flag') { if (op) st.flags[id] = Math.max(0, +n + ri(3) - 1); else if (on) st.flags[id] = 1; }
        if (/^q/.test(t) && !jaQ[id]) { jaQ[id] = 1; ok(D.QUESTS[id], `${k}: missão ${id} não existe`); const ns = (D.QUESTS[id].stages || []).length || 1, u = rnd(); if (u < pq / 2) st.quests[id] = { stage: ns - 1, done: 1 }; else if (u >= 0.5) st.quests[id] = { stage: ri(ns) }; }
        if (t === 'item' && on) S.Inv.giveNotify(id, Math.max(1, +n || 1));
        if ((t === 'party' || t === 'comp' || t === 'aff') && on && D.COMPS[id] && !st.comps[id]) { S.Party.recruit(id, true); if (t === 'aff') st.comps[id].aff = (+n || 0) + ri(5) - 2; }
        if (t === 'rep') st.rep[id] = (+n || 0) + ri(21) - 10; if (/^(killed|chest|visited)$/.test(t) && on) st.world[t === 'chest' ? 'chests' : t][id] = 1; }
      const R = S.Script.run(roteiros[k], k.startsWith('talk_') ? { who: k.slice(5) } : {}, null); let g = 0;
      while (!R.done && R.wait && g++ < 260) { const w = R.wait; let v;
        if (w.t === 'choice') { const L = w.opts.map((o, i) => [o, i]).filter((x) => !x[0].dis); if (!L.length) break; L.sort((a, b) => (uso.get(a[0].go) || 0) - (uso.get(b[0].go) || 0)); const e = g > 120 || rnd() < 0.25 ? L[ri(L.length)] : L[0]; uso.set(e[0].go, (uso.get(e[0].go) || 0) + 1); v = e[1]; }
        if (w.t === 'battle') v = rnd() < 0.6 ? 'win' : w.o.lose && rnd() < 0.5 ? 'lose' : w.o.fled ? 'fled' : 'win';
        S.Script.resume(R, v); }
      ok(R.done, `${k}: a conversa não termina`);
    } }
  H.say = say0; H.choice = ch0; G.A = A0; G.Render = R0; S.Save.auto = auto0;
  let falas = 0; const conta = (cmds, seen) => { for (const c of cmds) { if (!Array.isArray(c) || seen.has(c)) continue; seen.add(c); if (c[0] === 'say') falas++; for (const x of c) if (Array.isArray(x)) conta(x, seen); if (c[0] === 'choice') for (const o of c[1]) if (Array.isArray(o[1])) conta(o[1], seen); if (c[0] === 'battle' && c[2]) for (const x of [c[2].win, c[2].lose, c[2].fled]) if (Array.isArray(x)) conta(x, seen); } }; for (const n in roteiros) conta(roteiros[n], new Set());
  ok(ditas.size > falas * 0.85, `só ${ditas.size} de ${falas} falas foram alcançadas`);
}

// ------------------------------------------------------------ aparência e apelido
section('aparência e apelido');
{
  const L = G.S.Look, s = (x) => JSON.stringify(x);
  ok(L.nick('  Ana   Lua  ') === 'Ana Lua', 'apelido: espaços sobrando saem');
  ok(L.nick('<b>Zé</b>') === 'bZéb', 'apelido: símbolos de código saem');
  ok(L.nick('Conceição Araújo de Souza').length <= L.NICK_MAX, 'apelido: tamanho máximo');
  ok(L.nick('😀🐉') === '' && L.nick(null) === '' && L.nick(undefined) === '' && L.nick('   ') === '', 'apelido: sem letras fica vazio');
  ok(L.nick('Ti\u0301bia') === 'Tíbia', 'apelido: acento separado da letra vira um só');
  for (const lixo of [null, undefined, 7, 'x', [], {}, { skin: 'red', hat: 'x' }, { skin: '#fff', hat: { t: '__proto__' } }, { weapon: 'constructor', hairStyle: 'toString' }, { hat: { t: 'crown', c: 'url(x)' } }]) {
    const c = L.clean(lixo, 'mago');
    ok(/^#[0-9a-f]{6}$/.test(c.skin) && /^#[0-9a-f]{6}$/.test(c.top) && L.HAIR[c.hairStyle] && (!c.weapon || Object.keys(L.WEAP).includes(c.weapon)) && (!c.hat || (Object.keys(L.HATS).includes(c.hat.t) && /^#[0-9a-f]{6}$/.test(c.hat.c))), 'aparência estragada vira uma válida: ' + s(lixo));
  }
  for (const m of L.MODELOS) ok(s(L.clean(m.L)) === s(m.L), 'modelo ' + m.n + ' é válido');
  for (const cls of D.CLASS_ORDER) for (let i = 0; i < 40; i++) { const r = L.random(cls); ok(s(L.clean(r)) === s(r), cls + ': aparência sorteada é válida'); }
  // cada opção do editor muda a aparência, continua válida e dá para ler de volta
  let base = L.clean(D_LOOKS.paladino);
  for (const t of L.TABS) for (const f of t.f) {
    if (f.hat || f.only) base = L.set(base, 'hat.t', f.only ? f.only[0] : 'cap');
    if (f.robe) base = L.set(base, 'robe', 'robe');
    if (f.shield) base = L.set(base, 'shield', '#a22633');
    const vs = f.t === 'cor' ? L.PALS[f.pal].concat(f.none ? [null] : []) : f.t === 'opc' ? Object.keys(f.o) : [1, null];
    for (const v of vs) { const n = L.set(base, f.k, v), r = L.get(n, f.k); ok(s(L.clean(n)) === s(n) && (r === v || (v == null && r == null) || (f.t === 'liga' && !!r === !!v)), 'editor: ' + f.k + ' = ' + v + ' (leu ' + r + ')'); }
  }
  // o personagem guarda apelido, tratamento e aparência no salvamento
  const look = L.random('bardo');
  G.S.Game.newGame('bardo', null, { name: 'Marina', g: 'f', look });
  ok(G.st.hero.name === 'Marina' && G.st.hero.g === 'f' && s(L.clean(G.st.hero.look)) === s(look), 'novo jogo usa apelido, tratamento e aparência');
  ok(G.fmtText ? /amiga/.test(G.fmtText('{amigo|amiga}')) : true, 'textos seguem o tratamento');
  G.S.Save.write('3'); G.S.Game.newGame('mago', null); G.S.Save.load('3');
  ok(G.st.hero.name === 'Marina' && G.st.hero.g === 'f' && G.st.hero.cls === 'bardo' && s(L.clean(G.st.hero.look)) === s(look), 'salvar e carregar mantém apelido, tratamento e aparência');
  // salvamento da versão antiga: sem tratamento nem aparência própria
  delete G.st.hero.g; delete G.st.hero.look; G.st.hero.name = D.CLASSES.bardo.n; G.S.Save.write('3'); G.st = null; G.S.Save.load('3');
  ok(G.st.hero.g === 'm' && s(G.st.hero.look) === s(L.clean(D_LOOKS.bardo)) && G.S.Char.semApelido(G.st.hero), 'salvamento antigo abre com a aparência da classe');
  G.S.Save.lsDel('eldoria.save.3');
  for (const id in D.COMPS) { G.S.Game.newGame('guerreiro', null); const c = G.S.Party.recruit(id, true); ok(G.S.Char.className(c) === G.S.Char.nameOf(D.COMPS[id].cls, D.COMPS[id].g), 'companheiro ' + id + ': ' + G.S.Char.className(c)); }
}

// ------------------------------------------------------------ classes e progressão
section('classes, atributos, árvores e níveis');
for (const cls of D.CLASS_ORDER) {
  G.S.Game.newGame(cls, null);
  const h = G.st.hero;
  ok(h.name === D.CLASSES[cls].n, `${cls}: sem apelido, vale o nome da classe`);
  ok(JSON.stringify(G.S.Look.clean(D_LOOKS[cls])) === JSON.stringify(G.S.Look.clean(G.S.Look.clean(D_LOOKS[cls]))), `${cls}: limpeza da aparência é estável`);
  const s = G.S.Char.stats(h);
  ok(s.maxHp > 0 && s.ca >= 10, `${cls}: vida e CA válidas`);
  ok(D.TREES[cls].length === 3 && D.TREES[cls].every((p) => p.nodes.length === 6), `${cls}: 3 caminhos com 6 talentos`);
  for (let l = 1; l < 20; l++) G.S.Char.levelUp(h, true);
  ok(h.lvl === 20 && h.apts === 38, `${cls}: nível 20 com 38 pontos de atributo (tem ${h.apts})`);
  const total = G.S.Tree.nodes(cls).reduce((a, n) => a + n.max, 0);
  ok(h.spts < total, `${cls}: pontos de habilidade (${h.spts}) não compram a árvore inteira (${total})`);
}

// ------------------------------------------------------------ fichas (as dicas que aparecem ao passar o mouse)
section('fichas: itens, habilidades, efeitos e missões sem texto quebrado');
{
  const SOBRA = /undefined|NaN|\bnull\b|\[object|[{}]/;
  G.S.Game.newGame('guerreiro', null, { name: 'Teste' });
  for (const id in D.ITEMS) {
    const b = D.ITEMS[id], unico = b.stack || b.slot === 'tool' || b.slot === 'quest';
    for (const rar of unico ? ['comum'] : Object.keys(D.RARITY)) for (const lvl of unico ? [9] : [1, 10, 20]) {
      const L = G.S.Items.tipLines(b.stack ? { id, n: 1 } : G.S.Items.make(id, { lvl, rar }), G.st.hero), t = L.map((l) => l.t || '').join(' | ');
      ok(L.length > 1 && !SOBRA.test(t), `ficha do item ${id} (${rar}, nv ${lvl}): ${t.slice(0, 120)}`);
      if (b.slot === 'tool' || b.slot === 'quest') ok(!/Valor|Requer|Nv /.test(t), `ficha do item ${id}: item da história não tem preço nem nível: ${t.slice(0, 120)}`);
    }
  }
  for (const id in D.SK) for (let r = 1; r <= Math.max(1, D.SK[id].max || 3); r++) for (const todos of [false, true]) {
    const t = D.skDesc(D.SK[id], r, todos);
    ok(D.SK[id].n && t && !SOBRA.test(t) && (todos || !/\|/.test(t)), `ficha da habilidade ${id} (rank ${r}): ${String(t).slice(0, 120)}`);
  }
  for (const id in D.ST) ok(D.ST[id].n && D.ST[id].d && !SOBRA.test(D.ST[id].n + D.ST[id].d), `efeito ${id} sem nome ou descrição`);
  for (const id in D.MON) ok(D.MON[id].n && (D.MON[id].skills || []).every((s) => typeof s === 'string' ? D.SK[s] : s.n), `monstro ${id}: nome ou golpe sem nome`);
  for (const [id, q] of Object.entries(D.QUESTS)) for (const s of q.stages) { const t = typeof s === 'string' ? s : s.t || s.txt || s.d; ok(t && !/undefined|NaN|\bnull\b|\[object/.test(t), `missão ${id}: etapa sem texto`); }
}
// ------------------------------------------------------------ combate (o herói sempre começa)
section('combate: o herói sempre age primeiro');
let firsts = 0, battles = 0;
for (const cls of D.CLASS_ORDER) {
  G.S.Game.newGame(cls, null);
  for (let rep = 0; rep < 6; rep++) {
    G.S.Party.restAll();
    const B = G.S.Combat.start({ group: [['lobo_sombrio', 9], ['harpia', 9], ['aranha_fase', 9]] }, {});
    let st = G.S.Combat.next();
    battles++;
    if (st === 'input' && B.cur === B.hero) firsts++;
    for (let g = 0; g < 200 && !B.over; g++) { if (st === 'input') G.S.Combat.act({ kind: 'attack', target: G.S.Combat.enemiesOf(B.cur)[0] }); st = G.S.Combat.next(); }
    G.S.Combat.writeBack();
  }
}
ok(firsts === battles, `herói primeiro em ${firsts}/${battles} batalhas`);
// "Passar turno" encerra a vez mesmo com ação bônus sobrando
let comBonus = 0;
for (const cls of D.CLASS_ORDER) for (const nv of [1, 6, 14, 20]) {
  G.S.Game.newGame(cls, null); const h = G.st.hero;
  while (h.lvl < nv) G.S.Char.levelUp(h, true);
  G.S.Tree.autoSpend(h); G.S.Party.restAll();
  const B = G.S.Combat.start({ group: [['lobo', 1], ['lobo', 1]] }, {}); let st = G.S.Combat.next(); for (let i = 0; i < 9 && st !== 'input'; i++) st = G.S.Combat.next();
  const u = B.cur; G.S.Combat.act({ kind: 'defend' }); if (B.cur === u) { comBonus++; G.S.Combat.act({ kind: 'end' }); }
  ok(B.cur !== u, `${cls} nível ${nv}: passar turno não encerrou a vez`);
  G.S.Combat.writeBack();
}
ok(comBonus >= 12, `só ${comBonus} heróis chegaram a "Passar turno" com ação bônus`);

// ------------------------------------------------------------ missões e salvamento
section('chefes: ações por rodada, fúria e preços');
{
  // grupo de quatro no nível pedido; joga até a rodada pedida e conta quantas vezes o chefe aparece na fila
  const grupo = (nv) => { G.S.Game.newGame('guerreiro', null); while (G.st.hero.lvl < nv) G.S.Char.levelUp(G.st.hero, true); for (const id of ['elina', 'dagna', 'rowan']) { const c = G.S.Party.recruit(id, true); while (c.lvl < nv) G.S.Char.levelUp(c, true); } G.S.Party.restAll(); };
  const vezes = (B) => { const u = B.units.find((x) => x.boss); return B.order.filter((x) => x === u).length; };
  // joga só o suficiente para virar a rodada (todos defendem) mantendo o grupo inteiro
  const rodada = (B) => { const r = B.round; for (let g = 0; g < 60 && !B.over && B.round === r; g++) { const st = G.S.Combat.next(); for (const u of B.units) if (u.side === 'P') u.hp = u.maxHp; if (st === 'input') G.S.Combat.act({ kind: 'end' }); B.ev.length = 0; } };
  for (const id of ['eco_aurelion', 'kael2', 'morvain']) {
    grupo(17); const B = G.S.Combat.start({ group: [[id, D.MON[id].lvl]] }, { boss: true, noFlee: true });
    G.S.Combat.next(); ok(B.cur === B.hero, `${id}: o herói ainda começa`); rodada(B); rodada(B);
    ok(vezes(B) === 2, `${id}: age ${vezes(B)}x por rodada (esperado 2)`);
    const u = B.units.find((x) => x.boss), cds0 = JSON.stringify(u.cds); ok(Object.values(u.cds).every((v) => v >= 0), `${id}: recargas ${cds0}`);
  }
  const furia = (nv, vida) => { grupo(nv); const B = G.S.Combat.start({ group: [['gorm', 14]] }, { boss: true, noFlee: true }); G.S.Combat.next(); const u = B.units.find((x) => x.boss); for (const h of B.units) if (h.side === 'P') h.hp = Math.round(h.maxHp * vida); u.hp = Math.round(u.maxHp * 0.52); u.ca = 1; let g = 0; while (!u.phasesDone[0] && g++ < 40) { B.api.basicAttack(B.hero, u); } const f = !!u.furioso; rodada(B); rodada(B); return [f, vezes(B)]; };
  let r = furia(14, 1); ok(r[0] && r[1] === 2, `Gorm se enfurece diante de um grupo inteiro e à altura (${r})`);
  r = furia(14, 0.4); ok(!r[0] && r[1] === 1, `Gorm não se enfurece com um grupo já ferido (${r})`);
  r = furia(10, 1); ok(!r[0] && r[1] === 1, `Gorm não se enfurece com um grupo abaixo do nível (${r})`);
  // preços: sobem com nível e raridade, vender nunca rende mais do que comprar, e uma peça só não paga o reino
  const It = G.S.Items, RAR = ['comum', 'incomum', 'raro', 'epico', 'lendario'];
  for (const id in D.ITEMS) { const b = D.ITEMS[id]; if (b.stack || b.uniq || !['arma', 'escudo', 'armadura', 'capacete', 'botas', 'acess'].includes(b.slot)) continue;
    let ant = 0; for (const rar of RAR) { const it = { id, rar, lvl: 12, tier: It.tierFor(12), aff: [], plus: 0 }, p = It.price(it); ok(p >= ant, `${id}: preço cai em ${rar}`); ant = p; ok(It.sellPrice(it) <= p * 0.6, `${id}: vender rende mais do que comprar com desconto`); }
    ok(It.sellPrice({ id, rar: 'epico', lvl: 19, tier: It.tierFor(19), aff: [], plus: 0 }) < 4000, `${id}: venda épica alta demais`); }
}
section('contratos da guilda');
{
  // todo contrato da história pode ser cumprido mais de uma vez: o monstro volta ou o material nasce de novo
  const volta = {}, brota = new Set(); for (const id of mapIds) { if (/^on_/.test(id)) continue; for (const e of D.MAPS[id].ents || []) { if (e.t === 'enemy' && !e.once && !e.boss) for (const g of e.group || [[e.mon, 1]]) (volta[g[0]] = volta[g[0]] || new Set()).add(D.MAPS[id].region); if (e.t === 'item' && ['erva_lunar', 'cogumelo_azul', 'minerio_ferro'].includes(e.item)) brota.add(e.item); } }
  for (const c of D.CONTRACTS) { if (/^(on|ab)_/.test(c.town)) continue; const reg = D.MAPS[c.town].region;
    if (c.kind === 'kill') ok(volta[c.mon] && volta[c.mon].has(reg), `contrato ${c.id}: ${c.mon} não volta a aparecer em ${reg}`);
    else ok(brota.has(c.item) || Object.keys(volta).some((m) => volta[m].has(reg) && (D.MON[m].drops || []).some((d) => d[0] === c.item)), `contrato ${c.id}: ${c.item} acaba`); }
  // o quadro não repete contrato e sempre tem o que fazer
  for (const town of new Set(D.CONTRACTS.map((c) => c.town))) for (const rk of [0, 1, 2, 3, 4]) for (const nv of [1, 5, 10, 15, 20]) for (let i = 0; i < 4; i++) {
    G.S.Game.newGame('mago', null); G.st.guild.rank = rk; G.st.hero.lvl = nv; const B = G.S.Guild.board(town), nomes = B.map((id) => D.QUESTS[id].n);
    ok(new Set(nomes).size === nomes.length, `quadro de ${town} repete contrato: ${nomes}`); ok(B.length === 3, `quadro de ${town} (patente ${rk}, nível ${nv}) tem ${B.length} contratos`); }
}
section('missões, inventário e salvamento');
G.S.Game.newGame('guerreiro', null);
G.S.Quest.start('sq_ervas');
G.S.Inv.giveNotify('erva_lunar', 5);
ok(G.st.quests.sq_ervas.stage === 1, 'coletar 5 ervas avança a missão');
G.S.Quest.start('lobo_colina');
G.S.Quest.onKill('presa_cinzenta', []);
ok(G.st.quests.lobo_colina.stage === 1, 'matar a Presa-Cinzenta avança a missão');
G.S.Party.recruit('elina', true);
G.st.gold = 777;
G.S.Save.write(1);
G.st.gold = 1;
ok(G.S.Save.load(1) && G.st.gold === 777 && G.st.party.includes('elina'), 'salvar e carregar mantém ouro e grupo');

section('salvamentos estragados');
{
  const S = G.S.Save, K = 'eldoria.save.auto', R = K + S.ANTES, le = (k) => JSON.parse(S.lsGet(k)), limpa = () => { for (const k of [K, R]) S.lsDel(k); }; S.lsDel('eldoria.save.1');
  const novo = () => { limpa(); G.S.Game.newGame('mago', null, { name: 'Ayla', g: 'f' }); G.S.Party.recruit('elina', true); };
  // a cópia de reserva: a primeira gravação não tem; depois, a do mapa anterior ou a de mais de 8 minutos
  novo(); S.write('auto'); ok(S.lsGet(K) && !S.lsGet(R), 'a primeira gravação ainda não tem reserva');
  G.st.gold = 11; S.write('auto'); ok(le(R).st.gold === 60, 'a segunda guarda a primeira'); G.st.gold = 12; S.write('auto'); ok(le(R).st.gold === 60 && le(K).st.gold === 12, 'gravar logo em seguida não troca a reserva');
  G.st.world.map = 'campos'; S.write('auto'); ok(le(R).st.gold === 12 && le(R).st.world.map === 'pedra_clara' && le(K).st.world.map === 'campos', 'mudou de mapa: a reserva é o mapa anterior');
  { const d = le(R); d.at -= 9 * 60e3; S.lsSet(R, JSON.stringify(d)); G.st.gold = 13; S.write('auto'); G.st.gold = 14; S.write('auto'); ok(le(R).st.gold === 12 && le(R).st.world.map === 'campos' && le(K).st.gold === 14, 'passados 8 minutos, a reserva anda'); }
  // arquivo cortado ao meio, vazio ou de outra coisa: vale a reserva, e o estragado nunca vira reserva
  const bom = S.lsGet(R), inteiro = S.lsGet(K);
  for (const [n, v] of [['cortado', inteiro.slice(0, 900)], ['vazio', '{}'], ['nulo', 'null'], ['texto', 'olá'], ['sem herói', JSON.stringify({ v: 1, st: { party: [], inv: [], world: {} } })], ['classe que não existe', inteiro.replace('"cls":"mago"', '"cls":"padeiro"').replace('"cls":"mago"', '"cls":"padeiro"')]]) {
    S.lsSet(K, v); ok(S.load('auto') && G.st.hero.name === 'Ayla' && G.st.gold === 12, n + ': abre a reserva'); ok(S.any() && S.latest().slot === 'auto', n + ': aparece no título'); S.write('auto'); ok(S.lsGet(R) === bom && S.load('auto') && G.st.gold === 12, n + ': gravar de novo conserta e não estraga a reserva'); S.lsSet(K, inteiro);
  }
  ok(S.load('auto', true) && G.st.gold === 12 && S.antes().st.gold === 12, 'a reserva abre quando a pessoa pede');
  S.lsSet(R, 'x'); S.lsSet(K, 'x'); ok(!S.load('auto') && !S.latest() && !S.any(), 'os dois estragados: o jogo diz que não há salvamento, sem erro');
  // pedaços que faltam ou que o jogo não conhece
  const com = (f) => { novo(); G.S.Quest.start('sq_ervas'); S.write('auto'); const d = le(K); f(d.st, d); S.lsSet(K, JSON.stringify(d)); return S.load('auto'); }, usa = () => { for (const c of G.S.Party.all()) { const s = G.S.Char.stats(c); if (!(c.hp >= 0) || !(s.maxHp > 0) || !(c.mp >= 0)) return false; } S.write('auto'); return !!S.read('auto').meta.place; };
  for (const [n, f, prova] of [
    ['item desconhecido', (s) => { s.inv.push({ id: 'nada', n: 3 }, null); s.hero.eq.arma = { id: 'nada' }; }, () => G.st.inv.every((i) => i && D.ITEMS[i.id]) && !G.st.hero.eq.arma],
    ['missão desconhecida', (s) => { s.quests.nada = { stage: 2 }; }, () => !G.st.quests.nada && G.st.quests.sq_ervas], ['companheiro que não existe', (s) => { s.party.push('ninguem'); }, () => G.st.party.join() === 'hero,elina'], ['grupo sem o herói', (s) => { s.party = ['elina']; }, () => G.st.party[0] === 'hero'],
    ['vida sem número', (s) => { s.hero.hp = null; s.comps.elina.mp = null; }, () => G.st.hero.hp > 0], ['ouro e tempo sem número', (s) => { s.gold = null; s.time = 'x'; }, () => G.st.gold === 0 && G.st.time === 0],
    ['mundo pela metade', (s) => { s.world = { map: 'campos', x: 5, y: 5 }; delete s.flags; delete s.lore; delete s.rep; delete s.guild; delete s.stats; }, () => G.st.world.visited && G.st.flags && Array.isArray(G.st.lore) && G.st.guild.rank === 0], ['sem resumo', (s, d) => { delete d.meta; }, () => S.read('auto').meta.nome === 'Ayla'],
  ]) { ok(com(f), n + ': abre'); ok(prova(), n + ': consertado'); ok(usa(), n + ': dá para jogar e gravar de novo'); }
  // gravação de minuto em minuto: nunca por cima do que outra aba gravou depois
  novo(); S.write('auto'); { const d = le(K); d.at = Date.now() + 5e3; d.st.gold = 999; d.st.li.outra = 1; S.lsSet(K, JSON.stringify(d)); } ok(S.quieto() === false && le(K).st.gold === 999, 'outra aba gravou depois: esta não passa por cima');
  S.load('auto'); G.st.gold = 1000; ok(S.quieto() === true && le(K).st.gold === 1000, 'a gravação silenciosa vale para quem está jogando'); limpa();
}
// quem chega a um lugar sempre pode dar um passo (o jogo devolve à entrada do mapa quem abre um salvamento preso)
for (const id of mapIds) {
  const m = G.S.World.build(D.MAPS[id]), chega = []; if (D.MAPS[id].start) chega.push(D.MAPS[id].start); for (const o of mapIds) for (const e of D.MAPS[o].ents || []) if (e.t === 'warp' && e.to && e.to[0] === id) chega.push([e.to[1], e.to[2]]);
  for (const [x, y] of chega) if (x != null) ok([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => m.inside(x + a, y + b) && !m.tileSolid(x + a, y + b)), `${id}: quem chega em ${x},${y} fica sem saída`);
}

console.log(`\n${checks - fails}/${checks} verificações ok` + (fails ? ` — ${fails} FALHA(S)` : ''));
process.exit(fails ? 1 : 0);

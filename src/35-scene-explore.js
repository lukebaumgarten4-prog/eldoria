// =====================================================================
//  ELDORIA · cena de exploração
//  W/A/S/D anda (grade com interpolação) · E interage · F luta com o
//  inimigo próximo · Esc abre o menu. O mouse fica travado/ignorado.
// =====================================================================
{
const EX = { mouse: 'locked' };
G.SC.explore = EX;
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]];
const ROW = [0, 24, 48, 72];
const SPEED = 5.4; // tiles por segundo
let M = null, ents = [], P = null, fol = [], trail = [], cam = { x: 0, y: 0 }, t = 0, banner = null, pede = null, pedeT = 0; // pede: E/F tocado no meio de um passo
let juntoDe = false; // a próxima chegada é ao lado de outra pessoa
let rota = null; // celular: caminho até o lugar que a pessoa tocou
let visitKilled = new Set(), pendingWarp = null, bumpT = 0, busy = false, hintT = 0;
const W = () => G.st.world;
const Sc = () => G.S.Script;
const keyOf = (e) => M.id + ':' + e.id;
const on = () => !!(G.st && G.st.online); // mundo online: outros jogadores, monstros que voltam, sem salvar à mão
const Mu = () => G.S.Mundo, Ch = () => G.S.Chao, Ab = () => G.S.Aberto;
// mapa grande (mundo aberto): 'ents' guarda só o que está por perto; 'todos' tem o resto. aq: a região ou cidade em que estou
let todos = null, jan = [0, 0], aq = null, tom = null, pendTrem = null;
const nomeAqui = () => (aq ? aq.n : M.name), regiaoAqui = () => (aq ? aq.sub : M.spec.region || '');
EX.wait = null;

// ------------------------------------------------------------ carregamento
function lookOf(s) {
  if (s.look) return s.look;
  if (s.lookFrom && G.D.COMPS[s.lookFrom]) return G.D.COMPS[s.lookFrom].look;
  const p = G.D.PEOPLE[s.who];
  if (p && p.look) return p.look;
  if (p && G.D.COMPS[s.who]) return G.D.COMPS[s.who].look;
  return G.D.NPCLOOK('#8f6c3a', '#5e3a28');
}
G.musicFor = (spec) => musicFor(spec);
function musicFor(spec) {
  if (spec.music) return spec.music;
  return { village: 'vila', field: 'campo', forest: 'floresta', mountain: 'montanha', corrupt: 'corrompido', void: 'final', crypt: 'masmorra', cave: 'masmorra', mine: 'masmorra', sewer: 'masmorra', castle: 'cidade', ruins: 'floresta' }[spec.biome] || null;
}
function loadMap(id, x, y, dir) {
  if (on() && !G.S.Dungeon.le(id) && G.S.Online.virada()) G.notify('Um novo dia começou: as masmorras mudaram e os baús encheram.', '#fee761', 'star');
  const spec = G.S.Dungeon.garante(id);
  if (!spec) { console.warn('mapa ausente', id); return false; }
  const first = !M || M.id !== id;
  M = G.S.World.build(spec);
  W().map = id;
  if (x == null || !M.inside(x, y)) { const s = spec.start || M.spawn || [Math.floor(M.w / 2), Math.floor(M.h / 2)]; x = s[0]; y = s[1]; }
  rota = null;
  P = { x, y, px: x * 16, py: y * 16, dir: dir == null ? 0 : dir, moving: false, prog: 0, fx: x, fy: y, tx: x, ty: y, step: 0, turnT: 0 };
  W().x = x; W().y = y; W().dir = P.dir;
  if (first) visitKilled = new Set();
  aq = null; buildEnts();
  if (on() && (juntoDe || (spec.start && x === spec.start[0] && y === spec.start[1] && !G.S.Dungeon.le(id)))) { // quem chega não nasce em cima de quem já está ali
    [x, y] = perto(x, y, juntoDe ? 1 : 3);
    Object.assign(P, { x, y, px: x * 16, py: y * 16, fx: x, fy: y, tx: x, ty: y }); W().x = x; W().y = y;
  }
  juntoDe = false;
  fol = G.S.Party.members().slice(1).map((c) => ({ c, x, y, fx: x, fy: y, px: x * 16, py: y * 16, dir: P.dir }));
  trail = [];
  G.Render.amb.length = 0; G.Render.parts.length = 0;
  const mu = musicFor(spec); if (mu) G.A.music(mu);
  if (spec.aberto) ondeEstou(true);
  else if (first) {
    banner = { name: spec.name, sub: spec.region || '', t: 0, de: performance.now() };
    G.S.Quest.discover(id);
    if (spec.town) { W().lastTown = { map: id, x, y }; W().towns[id] = 1; G.S.Save.auto(true); }
    G.emit('enterMap', id);
  }
  cam = G.Render.camFor(M, P.px + 8, P.py + 8);
  if (on()) {
    if (G.S.Dungeon.le(id) && !M.visto) { M.visto = new Uint8Array(M.w * M.h); M.vistoN = 0; }
    G.On.noMapa(spec); mundoVivo(0);
  }
  return true;
}
// só no mundo aberto: que lugar é este? Mudou, aparece o nome, e a música e a luz mudam junto
function ondeEstou(chegando) {
  Ab().enxerga(P.x, P.y);
  const cod = Ab().codigo(P.x, P.y); if (aq && aq.cod === cod) return;
  const era = aq, st = G.st; aq = Ab().lugar(cod);
  if (era && era.c && !aq.c && aq.cod === era.c.reg && G.S.Net.agora() - (era.vi || 0) < 4000) { aq.vi = era.vi; } // entrou e saiu da cidade num instante
  else { banner = { name: aq.n, sub: aq.sub, t: 0, de: performance.now() }; if (aq.music) G.A.music(aq.music); }
  aq.vi = G.S.Net.agora(); if (chegando) tom = null;
  const id = aq.c ? aq.c.id : 'ab_' + aq.R.k, nova = !W().visited[id]; W().visited[id] = 1;
  if (nova && st.quests.ab1) { G.notify('Lugar descoberto: ' + aq.n, '#5fd3c7', 'map'); G.S.Party.giveXP(aq.c ? 25 + aq.c.lvl * 30 : 15 + aq.R.lvl[0] * 20, true); }
  if (aq.c) { st.on.cid = aq.c.i; const c = Ab().casa(); W().lastTown = { map: c.map, x: c.x, y: c.y, n: c.n }; if (era || nova) G.S.Save.auto(true); }
  Mu().perfil();
}
// o que está perto de mim no mapa grande
function janela() {
  if (!todos) return; const rx = Math.ceil(G.Render.vw / 32) + 9, ry = Math.ceil(G.Render.vh / 32) + 9; jan = [P.x, P.y];
  ents = todos.filter((e) => e.ox + e.w > P.x - rx && e.ox < P.x + rx && e.oy + e.h > P.y - ry && e.oy < P.y + ry);
}
function buildEnts() {
  ents = []; todos = null;
  for (const s of M.spec.ents || []) {
    const p = G.S.World.entPos(M, s); if (!p) continue;
    const e = { s, id: s.id, t: s.t, x: p[0], y: p[1], ox: p[0], oy: p[1], px: p[0] * 16, py: p[1] * 16, dir: s.dir || 0, w: s.w || 1, h: s.h || 1, wt: 1 + Math.random() * 3, mv: null, step: 0 };
    const st = s.id ? W().ents[M.id + ':' + s.id] : null;
    if (s.t === 'enemy') {
      if (!on()) { // no online quem decide é o tempo de volta (mundoVivo)
        if ((s.once || s.boss) && W().killed[s.id]) continue;
        if (s.flag && G.st.flags[s.flag]) continue;
        if (visitKilled.has(M.id + ':' + s.id)) continue;
      }
      e.def = G.D.MON[s.mon]; if (!e.def) { console.warn('monstro', s.mon); continue; }
    }
    if (s.t === 'npc') { e.look = lookOf(s); e.def = s.mon || (G.D.PEOPLE[s.who] && G.D.PEOPLE[s.who].mon) || null; }
    if (s.t === 'chest') e.opened = !!W().chests[s.id];
    if (s.t === 'item' && /^taken/.test(st)) { if (on() || !BROTA.has(s.item) || G.st.time - (+st.slice(6) || 0) < BROTA_EM) continue; delete W().ents[M.id + ':' + s.id]; }
    if (s.t === 'gate') e.open = st === 'open';
    if (s.t === 'block' && st && st.x != null) { e.x = st.x; e.y = st.y; e.px = e.x * 16; e.py = e.y * 16; }
    if (s.t === 'spikes') { e.spent = st === 'spent'; e.seen = e.spent; }
    if (s.t === 'mirror') e.rot = st && st.rot != null ? st.rot : s.rot || 0;
    if (st && st.mx != null) { e.x = st.mx; e.y = st.my; e.px = e.x * 16; e.py = e.y * 16; e.ox = e.x; e.oy = e.y; }
    ents.push(e);
  }
  if (M.grande) { todos = ents; janela(); }
  refresh();
}
function visiveis() {
  for (const e of ents) {
    const st = e.id ? W().ents[keyOf(e)] : null;
    e.vis = (!e.s.cond || Sc().cond(e.s.cond) || (e.t === 'warp' && !!e.s.lockMsg)) && st !== 'hidden'; // passagem trancada com aviso continua à vista
    if (st === 'shown' || (st && st.on)) e.vis = true;
    if (e.t === 'enemy' && on()) e.vis = e.vis && e.ri != null && !!e.viu;
  }
}
function refresh() {
  visiveis(); // a luz precisa saber quais espelhos e blocos estão à vista
  if (light()) visiveis();
  for (const e of ents) {
    if (e.t === 'gate' && !e.open) {
      const fl = e.s.flagAll ? e.s.flagAll.every((f) => G.st.flags[f]) : e.s.flag ? !!G.st.flags[e.s.flag] : false;
      if (fl) openGate(e, false);
    }
    if (e.t === 'lever') e.on = !!G.st.flags[e.s.flag];
  }
}
EX.refresh = () => { if (M) refresh(); };
// ------------------------------------------------------------ feixes de luz (espelhos de Astraleth)
let beams = [];
function light() {
  beams = [];
  const srcs = ents.filter((e) => e.t === 'beam' && (!e.s.cond || Sc().cond(e.s.cond)));
  if (!srcs.length) return false;
  let mudou = false;
  const r = G.S.World.luz(M, srcs.map((e) => ({ x: e.x, y: e.y, dir: e.s.dir })), (x, y) => ents.find((e) => e.vis && covers(e, x, y) && ['mirror', 'receptor', 'beam', 'block', 'gate', 'npc', 'chest', 'obj', 'lever'].includes(e.t) && (e.t !== 'gate' || !e.open) && (e.t !== 'obj' || solidEnt(e))));
  const lit = r.acesos; beams = r.casas;
  for (const e of ents) if (e.t === 'receptor') {
    e.lit = lit.has(e);
    if (e.lit && e.s.flag && !G.st.flags[e.s.flag]) { mudou = true; G.st.flags[e.s.flag] = 1; G.A.sfx('magic'); G.notify(e.s.msg || 'O cristal receptor se acende!', '#fee761', 'star'); for (let k = 0; k < 14; k++) G.Render.spawn({ x: e.x * 16 + 8, y: e.y * 16 + 4, vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 40, g: 20, c: k % 2 ? '#fee761' : '#ffffff', life: 0.8 }); }
  }
  return mudou;
}
function openGate(e, quiet) {
  e.open = true; W().ents[keyOf(e)] = 'open';
  if (quiet) return;
  G.A.sfx('door'); G.Render.shake = 2;
  for (let i = 0; i < e.w; i++) for (let k = 0; k < 6; k++) G.Render.spawn({ x: (e.x + i) * 16 + 8, y: e.y * 16 + 10, vx: (Math.random() - 0.5) * 30, vy: -Math.random() * 30, g: 60, c: '#8b9bb4', life: 0.6 });
}
// ------------------------------------------------------------ consultas
const covers = (e, x, y) => x >= e.x && y >= e.y && x < e.x + e.w && y < e.y + e.h;
function solidEnt(e) {
  if (!e.vis) return false;
  switch (e.t) {
    case 'npc': case 'enemy': case 'chest': case 'sign': case 'board': case 'lever': case 'block': case 'mirror': case 'beam': case 'receptor': return true;
    case 'save': return e.s.art !== 'none' || true;
    case 'gate': return !e.open;
    case 'obj': return !!e.s.solid || ['boulder', 'book', 'seal', 'cracked', 'thorns', 'rubble', 'crystal', 'portal', 'base', 'jaula', 'nevoa', 'gelo', 'ouro', 'coroa', 'trono'].includes(e.s.art);
    case 'warp': return !!(e.s.cond && !Sc().cond(e.s.cond)) && !e.s.door;
  }
  return false;
}
function entsAt(x, y) { return ents.filter((e) => e.vis && covers(e, x, y)); }
function blocked(x, y, mover) {
  if (!M.inside(x, y)) return true;
  if (M.tileSolid(x, y) && M.bAt(x, y) !== 3) return true;
  for (const e of ents) if (e !== mover && solidEnt(e) && covers(e, x, y)) return true;
  if (mover !== P && ((P.x === x && P.y === y) || (P.moving && P.tx === x && P.ty === y))) return true;
  return false;
}
// uma casa livre qualquer a até r passos daqui
function perto(x, y, r) {
  const fila = [[x, y, 0]], vi = new Set([x + ',' + y]), ok = [];
  while (fila.length) {
    const [a, b, d] = fila.shift(); ok.push([a, b]);
    if (d < r) for (const [dx, dy] of DIRS) { const u = a + dx, v = b + dy, k = u + ',' + v; if (vi.has(k) || blocked(u, v, P) || entsAt(u, v).length) continue; vi.add(k); fila.push([u, v, d + 1]); }
  }
  return ok.length > 1 ? ok[1 + Math.floor(Math.random() * (ok.length - 1))] : ok[0];
}
function warpAt(x, y) { return ents.find((e) => e.vis && e.t === 'warp' && covers(e, x, y)); }
// ------------------------------------------------------------ roteiros / cenas filhas
function runScript(cmds, ctx, onEnd) {
  busy = true; rota = null;
  EX.wait = (R) => { busy = false; refresh(); onEnd && onEnd(R); };
  G.scene.push(G.SC.dialog, { cmds, ctx: ctx || {} });
}
EX.runScript = runScript;
function say(text, who) { runScript([['say', who || '', text]]); }
EX.resume = function (val) {
  const f = EX.wait; EX.wait = null;
  if (f) f(val);
  refresh();
};
function startBattle(enc, cb) {
  busy = true; rota = null;
  G.A.sfx('battle');
  G.Render.startTrans('battle', 0.9, () => {
    EX.wait = (res) => { busy = false; refresh(); cb && cb(res); };
    banner = null;
    G.scene.push(G.SC.battle, Object.assign({ biome: aq ? aq.bbiome : M.spec.bbiome || M.biome, map: M.id }, enc));
  });
}
EX.startBattle = (enc, cb) => startBattle(enc, cb);
function fightEnemy(e) {
  if (on()) { lutaOnline(e); return; }
  // 'fraco' (0 a 1): vantagem ganha na conversa antes da luta; o chefe já começa ferido
  const go = (fraco) => startBattle({ group: e.s.group, boss: !!e.s.boss, noFlee: !!e.s.boss, ent: e.id, music: e.s.musica || (e.s.boss ? 'chefe' : 'batalha'), canLose: e.s.canLose, fraco }, (res) => afterFight(e, res));
  if (e.s.script) runScript(e.s.script, { ent: e.id }, (R) => { if (!R || !R.ctx.noBattle) go(R && R.ctx.fraco); });
  else go();
}
function afterFight(e, res) {
  if (res === 'win') {
    if (e.s.once || e.s.boss) W().killed[e.id] = 1; else visitKilled.add(keyOf(e));
    if (e.s.flag) G.st.flags[e.s.flag] = 1;
    for (let k = 0; k < 14; k++) G.Render.spawn({ x: e.px + 8, y: e.py + 4, vx: (Math.random() - 0.5) * 50, vy: -Math.random() * 40, g: 50, c: k % 2 ? '#8b8398' : '#f4ecd8', life: 0.7 });
    ents = ents.filter((x) => x !== e);
    refresh();
    if (e.s.after) runScript(e.s.after, { ent: e.id }, () => G.S.Save.auto(true));
    else if (e.s.boss) G.S.Save.auto(true);
  } else if (res === 'fled') { e.calm = 3; }
}
// online: abre uma luta ou entra na que já está acontecendo com este monstro
function lutaOnline(e) {
  const r = Mu().chama(e.s);
  if (!r.ok) { G.A.sfx('error'); G.notify(r.why, '#e43b44', 'swords'); return; }
  busy = true; G.A.sfx('battle');
  G.Render.startTrans('battle', 0.9, () => {
    const rede = Mu().abre();
    EX.wait = (res) => { busy = false; refresh(); fimOnline(e, res); };
    banner = null;
    G.scene.push(G.SC.battle, { biome: aq ? aq.bbiome : M.spec.bbiome || M.biome, map: M.id, group: e.s.group, boss: !!e.s.boss, ent: e.id, music: e.s.boss ? 'chefe' : 'batalha', rede });
  });
}
function fimOnline(e, res) {
  if (res === 'win') { mundoVivo(0); if (e.s.after) runScript(e.s.after, { ent: e.id }, () => G.S.Save.auto(true)); }
  else if (res === 'lose') { const c = G.S.Online.casa(); warpTo(c.map, c.x, c.y, c.dir); G.notify('Você acorda ' + (G.st.on.ab ? 'em ' : 'no ') + c.n + '.', '#c9b896'); }
}
function fumaca(e) { for (let k = 0; k < 14; k++) G.Render.spawn({ x: e.px + 8, y: e.py + 4, vx: (Math.random() - 0.5) * 50, vy: -Math.random() * 40, g: 50, c: k % 2 ? '#8b8398' : '#f4ecd8', life: 0.7 }); }
// online: roda em todos os quadros, mesmo com um menu aberto. Os outros jogadores andam e os monstros
// fazem o caminho deles, que é o mesmo em todos os computadores
function mundoVivo(dt) {
  if (M.visto && (M.vx !== P.x || M.vy !== P.y)) { // o mapa do menu mostra só as partes da masmorra que já passaram pela tela
    M.vx = P.x; M.vy = P.y;
    for (let j = P.y - 7; j <= P.y + 7; j++) for (let i = P.x - 10; i <= P.x + 10; i++) if (M.inside(i, j) && !M.visto[j * M.w + i]) { M.visto[j * M.w + i] = 1; M.vistoN++; }
  }
  const eu = { x: P.x, y: P.y, tx: P.moving ? P.tx : P.x, ty: P.moving ? P.ty : P.y };
  Mu().posicao(eu.tx, eu.ty, P.dir);
  Mu().anda(dt);
  for (const e of ents) {
    if (e.t !== 'enemy') continue;
    e.luta = Mu().lutaEm(e.id);
    const vivo = (!e.s.cond || Sc().cond(e.s.cond)) && (!!e.luta || G.S.Online.morto(M.id, e.id) <= 0), antes = e.viu;
    if (!vivo) { e.ri = null; e.mv = null; } else if (!e.luta || e.ri == null) Mu().monstro(e, M, eu);
    const livre = !(e.x === eu.x && e.y === eu.y) && !(e.x === eu.tx && e.y === eu.ty);
    e.viu = vivo && e.ri != null && (antes || livre); // não aparece em cima de mim
    e.vis = !!e.viu;
    if (e.mv) { e.mv.p += dt / e.mv.d; if (e.mv.p >= 1) e.mv = null; }
    e.px = (e.mv ? lerp(e.mv.fx, e.x, e.mv.p) : e.x) * 16; e.py = (e.mv ? lerp(e.mv.fy, e.y, e.mv.p) : e.y) * 16;
    if (antes !== undefined && !!antes !== e.viu) fumaca(e);
    if (e.viu) { e.longe = Math.max(Math.abs(e.x - P.x), Math.abs(e.y - P.y)); e.alert = e.longe <= 4 && !e.luta; if (e.alert && !e.mv && e.longe <= 2) e.dir = Math.abs(P.x - e.x) > Math.abs(P.y - e.y) ? (P.x > e.x ? 2 : 1) : (P.y > e.y ? 0 : 3); }
    if (e.viu === undefined) e.viu = false;
  }
}
// ------------------------------------------------------------ teletransporte
function doWarp(w) {
  const s = w.s;
  if (s.cond && !Sc().cond(s.cond)) { say(s.lockMsg || 'Está trancado.'); return; }
  if (!G.S.Dungeon.garante(s.to)) { say('Este caminho ainda não leva a lugar algum.'); return; }
  let tx = s.tx, ty = s.ty;
  if ((s.w || 1) > 1) tx += clamp(P.x - w.x, 0, s.w - 1);
  if ((s.h || 1) > 1) ty += clamp(P.y - w.y, 0, s.h - 1);
  warpTo(s.to, tx, ty, s.dir != null ? s.dir : P.dir, s.door);
}
function warpTo(map, x, y, dir, door) {
  busy = true;
  if (door) G.A.sfx('door');
  G.Render.startTrans('fade', 0.5, () => { loadMap(map, x, y, dir); }, () => { busy = false; });
}
EX.warpTo = (map, x, y, dir, junto) => { pendingWarp = { map, x, y, dir, junto }; };
G.on('scriptWarp', (w) => { pendingWarp = w; });
G.on('ab:trem', (o) => { pendTrem = o; });
// o trem chegou: a cena da viagem sai e apareço na plataforma
EX.desce = (c) => { busy = false; loadMap(c.map, c.x, c.y, c.dir); };
G.on('recall', (tw) => { pendingWarp = { map: tw.map, x: tw.x, y: tw.y, dir: 0 }; });
G.on('entOp', (o) => {
  if (!M) return;
  const key = M.id + ':' + o.id;
  const e = ents.find((x) => x.id === o.id), antes = W().ents[key];
  if (o.op === 'hide') W().ents[key] = 'hidden';
  else if (o.op === 'show') W().ents[key] = 'shown';
  else if (o.op === 'move' && e) { e.x = e.ox = o.a; e.y = e.oy = o.b; e.px = e.x * 16; e.py = e.y * 16; W().ents[key] = { mx: o.a, my: o.b }; if (antes === 'shown' || (antes && antes.on)) W().ents[key].on = 1; } // quem foi posto em cena continua em cena
  else if (o.op === 'face' && e) e.dir = o.a;
  refresh();
});
G.on('recruit', () => { if (M && P) fol = G.S.Party.members().slice(1).map((c) => ({ c, x: P.x, y: P.y, fx: P.x, fy: P.y, px: P.px, py: P.py, dir: P.dir })); });
EX.rebuildFollowers = () => G.emit('recruit');
// ------------------------------------------------------------ interação
// quando não há nada do mapa na frente: primeiro o que dá para pegar do chão (na frente ou debaixo dos pés), depois gente
function vizinho() {
  if (!on()) return null;
  const [dx, dy] = DIRS[P.dir], casas = [[P.x + dx, P.y + dy], [P.x, P.y]], d = Ch().perto(M.id, casas);
  if (d && !d.meu && Ch().livre(d)) return { d };
  const g = G.On.quemEsta(casas); if (g) return { g };
  return d ? { d } : null;
}
// onde cai o que o herói larga: na casa da frente ou, se ela não serve, na casa vazia mais perto
EX.ondeCai = function () {
  const x0 = P.moving ? P.tx : P.x, y0 = P.moving ? P.ty : P.y, fila = [[x0, y0, 0]], vi = new Set([x0 + ',' + y0]); let atras = null;
  const tapa = (a, b) => (a === x0 && b === y0 - 1) || !!G.On.quemEsta([[a, b + 1]]) || entsAt(a, b + 1).some((e) => e.t === 'npc'); // a cabeça de alguém esconderia
  while (fila.length) {
    const [a, b, d] = fila.shift();
    if (d && !entsAt(a, b).length && !Ch().em(M.id, a, b)) { if (!tapa(a, b)) return [a, b]; atras = atras || [a, b]; }
    if (d < 4) for (const [dx, dy] of d ? DIRS : [DIRS[P.dir]].concat(DIRS)) { const u = a + dx, v = b + dy, k = u + ',' + v; if (vi.has(k) || blocked(u, v, P) || warpAt(u, v)) continue; vi.add(k); fila.push([u, v, d + 1]); }
  }
  return atras || [x0, y0];
};
function interact() {
  const [dx, dy] = DIRS[P.dir];
  let x = P.x + dx, y = P.y + dy;
  let list = entsAt(x, y).filter((e) => e.t !== 'plate');
  if (!list.length && ['counter', 'table', 'stall', 'altar'].includes(M.objAt(x, y))) list = entsAt(x + dx, y + dy).filter((e) => e.t === 'npc');
  const e = list.find((q) => q.t !== 'warp') || list[0];
  if (!e) { const v = vizinho(); if (v) { if (v.d) G.On.pega(v.d); else G.On.pessoa(v.g); return; } }
  if (!e) { flavor(x, y); return; }
  const s = e.s;
  switch (e.t) {
    case 'npc': e.dir = [3, 2, 1, 0][P.dir]; e.mv = null; runScript(s.dlg || s.id, { npc: s.id, who: s.who, name: s.name, look: e.look }); break;
    case 'sign': G.A.sfx('blip'); say(s.text); break;
    case 'board': G.A.sfx('blip'); busy = true; EX.wait = () => { busy = false; refresh(); }; G.scene.push(G.SC.guild, { town: s.town }); break;
    case 'save':
      if (on()) { G.On.estatua(e.id); break; }
      G.S.Party.restAll(); G.A.sfx('heal'); G.notify('A party recuperou toda a vida e energia.', '#63c74d', 'heart'); G.S.Save.auto(true); busy = true; EX.wait = () => { busy = false; }; G.scene.push(G.SC.saveui, { mode: 'save', title: 'Estátua da Aurora' }); break;
    case 'chest': openChest(e); break;
    case 'item': pickup(e); break;
    case 'obj': if (s.script) runScript(s.script, { ent: s.id }); else if (s.text) say(s.text); break;
    case 'gate':
      if (e.open) break;
      if (s.key && G.S.Inv.count(s.key) > 0) { openGate(e); runScript([['say', '', 'Você usa ' + G.D.ITEMS[s.key].n + '. O portão se abre com um rangido.']]); }
      else say(s.hint || (s.key ? 'Trancado. Precisa de: ' + G.D.ITEMS[s.key].n + '.' : 'As grades não se movem. Deve haver um mecanismo em algum lugar.'));
      break;
    case 'lever':
      if (G.st.flags[s.flag]) { say('A alavanca já foi puxada.'); break; }
      G.st.flags[s.flag] = 1; e.on = true; G.A.sfx('push'); G.Render.shake = 2;
      G.notify('Você ouve um mecanismo pesado se mover ao longe...', '#c9b896', 'gear');
      if (on()) Mu().publicaAlavancas();
      refresh();
      break;
    case 'block': say('Um bloco de pedra pesado. Dá para empurrá-lo andando contra ele.'); break;
    case 'mirror':
      if (s.fixed) { say('Este espelho está preso em sua base.'); break; }
      e.rot = e.rot ? 0 : 1; W().ents[keyOf(e)] = { rot: e.rot }; G.A.sfx('click');
      refresh();
      break;
    case 'beam': say(s.text || 'Um cristal lunar emite um feixe de luz prateada constante.'); break;
    case 'receptor': say(e.lit ? 'O cristal receptor brilha, cheio de luz.' : (s.hint || 'Um cristal receptor apagado. Parece esperar por um feixe de luz.')); break;
    case 'spikes': disarm(e); break;
    case 'enemy': G.notify(e.def.n + ' (Nv ' + e.s.group[0][1] + (e.s.group.length > 1 ? ', grupo de ' + e.s.group.length : '') + ') — ' + (G.Cel.on ? 'toque em Lutar' : 'pressione F para lutar'), '#f4ecd8', 'swords'); break;
    case 'warp': doWarp(e); break;
  }
}
const temOlhar = (x, y) => { const o = M.inside(x, y) && M.objAt(x, y); return !!o && (!!OLHAR[o] || (o === 'elmo' && !!G.D.nomeDoElmo)); };
const OLHAR = { bookstack: 'Pilhas de livros empoeirados.', shelf: 'Prateleiras com potes e ervas secas.', well: 'Um poço de pedra. A água é fresca.', fountain: 'A água da fonte brilha ao sol.', grave: 'Uma lápide gasta pelo tempo.', tomb: 'Um túmulo de pedra selado.', anvil: 'Uma bigorna marcada por mil golpes.', bed: 'Uma cama arrumada.', statue: 'Uma estátua antiga de um cavaleiro de armadura dourada.', altar: 'Um altar dedicado à Aurora.', cauldron: 'Um caldeirão borbulhante.', crystal: 'Um cristal que pulsa com luz própria.', throne: 'Um trono imponente.' };
function flavor(x, y) {
  const o = M.objAt(x, y);
  if (o === 'elmo' && G.D.nomeDoElmo) { say(G.D.nomeDoElmo(M.id, x, y)); return; }
  const txt = OLHAR[o];
  if (txt) say(txt);
}
function openChest(e) {
  const s = e.s;
  if (e.opened) { say('O baú está vazio.'); return; }
  const go = () => {
    e.opened = true; W().chests[s.id] = 1;
    G.A.sfx('chest');
    for (const L of s.loot || []) {
      if (L[0] === 'gold') G.S.Inv.gold(L[1], true);
      else if (L[0] === 'gen') G.S.Inv.addItem(G.S.Items.gen(L[1] || G.st.hero.lvl, { rarity: L[2] }), true);
      else G.S.Inv.giveNotify(L[0], L[1] || 1);
    }
    for (let k = 0; k < 12; k++) G.Render.spawn({ x: e.px + 8, y: e.py + 6, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30, g: 40, c: k % 2 ? '#fee761' : '#feae34', life: 0.8 });
  };
  if (s.lock) {
    const fail = W().ents[keyOf(e)];
    if (fail && fail.fail === G.st.hero.lvl) { say('Esta fechadura venceu vocês. Talvez com mais experiência (no próximo nível) ou com alguém mais habilidoso.'); return; }
    runScript([['check', 'prestidigitacao', s.lock, [['say', '', 'Clique! A fechadura cede.'], ['fn', () => go()]], [['say', '', 'A fechadura resiste. Vocês poderão tentar de novo ao ganhar um nível.'], ['fn', () => { W().ents[keyOf(e)] = { fail: G.st.hero.lvl }; }]], { best: true }]]);
    return;
  }
  go();
}
const BROTA = new Set(['erva_lunar', 'cogumelo_azul', 'minerio_ferro']), BROTA_EM = 600; // na história, ervas e minérios voltam depois de 10 minutos de jogo
function pickup(e) {
  const s = e.s;
  G.S.Inv.giveNotify(s.item, s.n || 1);
  G.A.sfx('item');
  W().ents[keyOf(e)] = !on() && BROTA.has(s.item) ? 'taken@' + Math.floor(G.st.time) : 'taken';
  ents = ents.filter((x) => x !== e); if (todos) todos = todos.filter((x) => x !== e);
}
function disarm(e) {
  if (e.spent) return;
  runScript([['check', 'prestidigitacao', e.s.dc || 12, [['say', '', 'Você desarma a armadilha com cuidado.'], ['fn', () => { e.spent = true; W().ents[keyOf(e)] = 'spent'; }]], [['say', '', 'A armadilha dispara!'], ['fn', () => trapHit(e)]], { best: true }]]);
}
function trapHit(e) {
  const dmg = e.s.dmg || '2d6';
  for (const c of G.S.Party.members()) if (!c.ko) { const d = rollDice(dmg); c.hp = Math.max(1, c.hp - d); }
  e.spent = true; e.seen = true; W().ents[keyOf(e)] = 'spent';
  G.A.sfx('hit'); G.Render.shake = 4;
  G.notify('Espinhos! A party sofre ' + dmg + ' de dano perfurante.', '#e43b44', 'break');
}
function fireTrigger(e) {
  if (e.s.once !== 0) W().ents[keyOf(e)] = 'hidden';
  e.vis = false;
  if (e.s.battle) { startBattle(Object.assign({ music: e.s.boss ? 'chefe' : 'batalha' }, e.s.battle)); return; }
  runScript(e.s.script, { ent: e.id });
}
function stepTrap(e) {
  if (e.spent) return;
  const r = G.S.Char.check(G.st.hero, 'acrobacia', (e.s.dc || 12) - (e.seen ? 4 : 0), { best: false });
  if (r.ok) { e.spent = true; e.seen = true; W().ents[keyOf(e)] = 'spent'; G.notify('Você salta para trás e escapa da armadilha! (Acrobacia ' + r.total + ')', '#63c74d', 'up'); G.A.sfx('miss'); }
  else trapHit(e);
}
// percepção passiva: revela armadilhas próximas
function perceive() {
  let best = 0; for (const c of G.S.Party.members()) best = Math.max(best, G.S.Char.passivePerception(c));
  for (const e of ents) if (e.t === 'spikes' && !e.seen && !e.spent && Math.abs(e.x - P.x) + Math.abs(e.y - P.y) <= 3 && best >= (e.s.dc || 12)) { e.seen = true; G.notify('Percepção: há uma armadilha no chão adiante!', '#fee761', 'eye'); }
}
// ------------------------------------------------------------ movimento
function tryMove(d) {
  const [dx, dy] = DIRS[d];
  const nx = P.x + dx, ny = P.y + dy;
  P.dir = d;
  const blk = ents.find((e) => e.vis && e.t === 'block' && e.x === nx && e.y === ny);
  if (blk) {
    const bx = nx + dx, by = ny + dy;
    const occupied = ents.some((e) => e.vis && e !== blk && (solidEnt(e) || e.t === 'block' || e.t === 'item') && covers(e, bx, by));
    if (!occupied && !blocked(bx, by, blk) && !warpAt(bx, by)) {
      blk.x = bx; blk.y = by; blk.mv = { fx: nx, fy: ny, p: 0, d: 1 / SPEED };
      G.A.sfx('push');
      W().ents[keyOf(blk)] = { x: bx, y: by };
      plates();
    } else { bump(); return; }
  }
  const w = warpAt(nx, ny);
  if (w && w.s.cond && !Sc().cond(w.s.cond)) { say(w.s.lockMsg || 'O caminho está bloqueado.'); return; }
  if (blocked(nx, ny, P)) { bump(); return; }
  trail.unshift([P.x, P.y, P.dir]); if (trail.length > 8) trail.length = 8;
  P.fx = P.x; P.fy = P.y; P.tx = nx; P.ty = ny; P.moving = true; P.prog = 0; P.step++;
  fol.forEach((f, i) => { const tr = trail[i]; if (!tr) return; f.fx = f.x; f.fy = f.y; f.x = tr[0]; f.y = tr[1]; f.dir = f.x > f.fx ? 2 : f.x < f.fx ? 1 : f.y < f.fy ? 3 : f.y > f.fy ? 0 : f.dir; f.moving = f.x !== f.fx || f.y !== f.fy; f.step = (f.step | 0) + 1; });
}
function bump() { if (bumpT <= 0) { bumpT = 0.35; } }
function arrive() {
  P.x = P.tx; P.y = P.ty; P.moving = false;
  W().x = P.x; W().y = P.y; W().dir = P.dir;
  G.st.stats.steps++;
  if (M.grande) { ondeEstou(); if (Math.abs(P.x - jan[0]) + Math.abs(P.y - jan[1]) > 5) { janela(); refresh(); } }
  if (P.step % 2 === 0) G.A.sfx('step');
  for (const e of entsAt(P.x, P.y)) {
    if (e.t === 'warp') { doWarp(e); return true; }
    if (e.t === 'item') pickup(e);
    if (e.t === 'spikes') stepTrap(e);
    if (e.t === 'trigger') { fireTrigger(e); plates(); return false; }
  }
  plates();
  perceive();
  return false;
}
function plates() {
  let changed = false;
  for (const pl of ents.filter((e) => e.t === 'plate')) {
    const on = ents.some((b) => b.vis && b.t === 'block' && b.x === pl.x && b.y === pl.y) || (P.x === pl.x && P.y === pl.y && !P.moving);
    if (on !== !!G.st.flags[pl.s.flag]) { if (on) G.st.flags[pl.s.flag] = 1; else delete G.st.flags[pl.s.flag]; changed = true; if (on) G.A.sfx('click'); }
    pl.on = on;
  }
  if (changed) refresh();
}
function updPlayer(dt) {
  if (P.turnT > 0) P.turnT -= dt;
  if (P.moving) {
    P.prog += dt * SPEED;
    if (P.prog >= 1) {
      const warped = arrive();
      if (warped) return;
      const ja = P.esc; P.esc = false;
      if (M.spec.escorrega && !busy && M.gAt(P.x, P.y) === 'ice') { tryMove(P.dir); P.esc = P.moving; if (P.moving && !ja) G.A.sfx('miss'); } // gelo: só para quando bate em algo
      if (P.moving) return posJogador();
      const d = G.Input.dir();
      if (d >= 0) rota = null;
      if (d >= 0 && !busy && !pede && !G.Cel.quer) tryMove(d);
      else if (rota && !busy) segueRota();
    }
  } else if (!busy) {
    const d = G.Input.dir();
    if (d >= 0) {
      rota = null;
      if (d !== P.dir && P.turnT <= 0 && !P.justTurned) { P.dir = d; P.turnT = 0.08; P.justTurned = true; }
      else if (P.turnT <= 0) { P.justTurned = false; tryMove(d); }
    } else { P.justTurned = false; if (rota) segueRota(); }
  }
  posJogador();
}
// ------------------------------------------------------------ celular: tocar no chão para andar
const BALCAO = ['counter', 'table', 'stall', 'altar'];
// de onde se chega a cada casa, saindo de (x0, y0). Passagens e armadilhas à vista só servem de destino
function rede(x0, y0) {
  const w = M.w, n = w * M.h, duro = new Uint8Array(n), fim = new Uint8Array(n), de = new Int32Array(n).fill(-1), fila = [y0 * w + x0];
  for (const e of ents) {
    const so = e.vis && (e.t === 'warp' || (e.t === 'spikes' && e.seen && !e.spent)), s = solidEnt(e); if (!s && !so) continue;
    for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) if (M.inside(e.x + i, e.y + j)) (s ? duro : fim)[(e.y + j) * w + e.x + i] = 1;
  }
  de[fila[0]] = fila[0];
  for (let i = 0; i < fila.length; i++) {
    const c = fila[i], x = c % w, y = (c - x) / w; if (i && fim[c]) continue;
    for (const [dx, dy] of DIRS) { const a = x + dx, b = y + dy, k = b * w + a; if (!M.inside(a, b) || (M.grande && (Math.abs(a - x0) > 34 || Math.abs(b - y0) > 34)) || de[k] >= 0 || duro[k] || (M.tileSolid(a, b) && M.bAt(a, b) !== 3)) continue; de[k] = c; fila.push(k); }
  }
  return { de, fila };
}
// casas de onde dá para mexer em algo que ocupa (x, y, w, h): [casa, para onde olhar]
function emVolta(x, y, w, h, gente) {
  const l = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) DIRS.forEach(([dx, dy], d) => {
    const a = x + i - dx, b = y + j - dy; if (a >= x && b >= y && a < x + w && b < y + h) return;
    l.push([a, b, d]); if (gente && M.inside(a, b) && BALCAO.includes(M.objAt(a, b))) l.push([a - dx, b - dy, d]); // atrás de um balcão
  });
  return l;
}
// vai: { alvo (ente), g (outro jogador), d (coisa largada em x, y) ou x, y (casa), marca }
function traca(vai) {
  const x0 = P.moving ? P.tx : P.x, y0 = P.moving ? P.ty : P.y, w = M.w, { de, fila } = rede(x0, y0), e = vai.alvo;
  let fins = null;
  if (e) fins = emVolta(e.x, e.y, e.w, e.h, e.t === 'npc');
  else if (vai.g) { const o = Mu().outros.get(vai.g); if (!o) return null; fins = emVolta(o.x, o.y, 1, 1); }
  else if (vai.d || (de[vai.y * w + vai.x] < 0 && temOlhar(vai.x, vai.y))) fins = emVolta(vai.x, vai.y, 1, 1);
  let c = -1, face = -1;
  if (fins) { const m = new Map(); for (const [a, b, d] of fins) if (M.inside(a, b) && !m.has(b * w + a)) m.set(b * w + a, d); c = fila.find((k) => m.has(k) && !(k !== fila[0] && warpAt(k % w, Math.floor(k / w)))); if (c == null) c = -1; else face = m.get(c); }
  else if (de[vai.y * w + vai.x] >= 0) c = vai.y * w + vai.x;
  if (c < 0) { // não chega lá: para no lugar mais perto
    let m = Math.hypot(x0 - vai.mx, y0 - vai.my) - 0.5;
    for (const k of fila) { const a = k % w, b = (k - a) / w, q = Math.hypot(a - vai.mx, b - vai.my); if (q < m && !warpAt(a, b)) { m = q; c = k; } }
    if (c < 0) return null;
  }
  const casas = []; for (let k = c; k !== fila[0]; k = de[k]) casas.push([k % w, Math.floor(k / w)]);
  return { casas: casas.reverse(), i: 0, face, vai };
}
const paraOnde = (x, y) => DIRS.findIndex(([a, b]) => a === x - P.x && b === y - P.y);
function segueRota() {
  const r = rota, v = r.vai;
  if (r.i < r.casas.length) {
    const [x, y] = r.casas[r.i], d = paraOnde(x, y);
    if (d < 0 || blocked(x, y, P)) { refazRota(); return; } // alguém entrou na frente
    r.i++; P.turnT = 0; P.justTurned = false; tryMove(d);
    if (!P.moving) rota = null;
    return;
  }
  if ((v.alvo && v.alvo.vis && ents.includes(v.alvo)) || v.g) { // o alvo andou enquanto eu ia
    const o = v.g ? Mu().outros.get(v.g) : v.alvo; if (!o) { rota = null; return; }
    const f = emVolta(o.x, o.y, o.w || 1, o.h || 1, o.t === 'npc').find((q) => q[0] === P.x && q[1] === P.y);
    if (!f) { if (r.face >= 0) refazRota(); else rota = null; return; }
    r.face = f[2];
  }
  rota = null;
  if (r.face < 0) return;
  P.dir = r.face; P.turnT = 0;
  if (v.alvo && v.alvo.t === 'enemy') { if (nearEnemy()) fightEnemy(v.alvo); return; }
  if (v.g) { const g = Mu().gente.get(v.g); if (g) G.On.pessoa(g); return; }
  if (v.d) { const d = Ch().acha(v.d); if (d && d.m === M.id) G.On.pega(d); return; }
  interact();
}
function refazRota() { const v = rota.vai; v.n = (v.n | 0) + 1; rota = v.n < 6 ? traca(v) : null; if (rota) rota.vai = v; }
// o que a pessoa quis tocar: primeiro quem tem corpo (o desenho é mais alto que a casa), depois o chão
function tocaMundo(mx, my) {
  const R = G.Render, x = (mx * R.K) / R.S + cam.x, y = (my * R.K) / R.S + cam.y, cx = Math.floor(x / 16), cy = Math.floor(y / 16);
  if (!M.inside(cx, cy)) return;
  let alvo = null, g = null, d = null, bd = 1e9;
  const testa = (X, Y, w, h, f) => { const q = Math.max(X - 3 - x, x - X - w - 3, Y - 2 - y, y - Y - h - 3); if (q > 0) return; const d = Math.hypot(x - X - w / 2, y - Y - h / 2); if (d < bd) { bd = d; f(); } };
  for (const e of ents) {
    if (!e.vis || !['npc', 'enemy', 'chest', 'sign', 'board', 'save', 'lever', 'gate', 'mirror', 'beam', 'receptor', 'spikes', 'obj'].includes(e.t)) continue;
    if ((e.t === 'spikes' && (!e.seen || e.spent)) || (e.t === 'gate' && e.open) || (e.t === 'obj' && !e.s.script && !e.s.text)) continue;
    const alto = e.t === 'npc' || e.t === 'enemy' ? 10 * (e.s.escala || 1) : e.t === 'save' || e.t === 'board' ? 6 : 0, lado = (e.s.escala || 1) > 1 ? 8 * (e.s.escala - 1) : 0;
    testa(e.px - lado, e.py - alto, e.w * 16 + lado * 2, e.h * 16 + alto, () => { alvo = e; });
  }
  if (on()) for (const o of Mu().outros.values()) testa(o.px, o.py - 10, 16, 26, () => { alvo = null; g = o.pid; });
  if (on()) for (const q of Ch().lista(M.id)) testa(q.x * 16, q.y * 16, 16, 16, () => { alvo = g = null; d = q; });
  if (on() && !alvo && !g && !d) d = Ch().acha(G.On.nomeEm(mx, my)) || null; // o nome vale como a coisa
  if (M.spec.escorrega && !alvo) { // no gelo não dá para escolher onde parar: o toque só dá a direção
    const dx = x - P.px - 8, dy = y - P.py - 8; if (!P.moving && Math.hypot(dx, dy) > 8) { P.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3); P.turnT = 0; P.justTurned = false; tryMove(P.dir); } return;
  }
  if (d && !P.moving && d.x === P.x && d.y === P.y) { rota = null; G.On.pega(d); return; } // já está em cima
  if (!alvo && !g && !d && cx === P.x && cy === P.y) { rota = null; return; }
  const v = { alvo, g, d: d && d.id, x: d ? d.x : cx, y: d ? d.y : cy, mx: alvo ? alvo.x : d ? d.x : cx, my: alvo ? alvo.y : d ? d.y : cy };
  rota = traca(v); marca = { t: 0, ok: !!rota, v, c: alvo && alvo.t === 'enemy' ? '#e43b44' : '#fee761' };
  if (rota && !alvo && !g && !d && rota.casas.length) { const f = rota.casas[rota.casas.length - 1]; if (rota.face < 0) { v.mx = f[0]; v.my = f[1]; } }
  G.Cel.vibra(5);
}
let marca = null; // sinal no chão de onde a pessoa tocou
// o que o botão grande faz com o que está na frente do herói
function acaoCel(e) {
  if (e) switch (e.t) {
    case 'npc': return ['Falar', 'fala']; case 'sign': return ['Ler', 'placa']; case 'board': return ['Ver', 'placa']; case 'save': return ['Descansar', 'heart'];
    case 'chest': return e.opened ? ['Ver', 'bau'] : ['Abrir', 'bau']; case 'item': return ['Pegar', 'palm']; case 'gate': return ['Abrir', 'key']; case 'lever': return ['Puxar', 'gear'];
    case 'mirror': return ['Girar', 'haste']; case 'spikes': return ['Desarmar', 'dagger']; case 'warp': return ['Entrar', 'porta']; default: return ['Ver', 'eye'];
  }
  const [dx, dy] = DIRS[P.dir], v = vizinho();
  if (v) return v.g ? ['Falar', 'fala'] : Ch().livre(v.d) || v.d.meu ? ['Pegar', 'palm'] : ['Ver', 'eye'];
  return temOlhar(P.x + dx, P.y + dy) ? ['Ver', 'eye'] : null;
}
function posJogador() {
  const k = P.moving ? Math.min(1, P.prog) : 1;
  P.px = (P.moving ? lerp(P.fx, P.tx, k) : P.x) * 16;
  P.py = (P.moving ? lerp(P.fy, P.ty, k) : P.y) * 16;
  for (const f of fol) {
    const kk = P.moving && f.moving ? k : 1;
    f.px = lerp(f.fx, f.x, kk) * 16; f.py = lerp(f.fy, f.y, kk) * 16;
    if (!P.moving) { f.moving = false; f.fx = f.x; f.fy = f.y; }
  }
}
function updEnts(dt) {
  for (const e of ents) {
    if (e.t === 'enemy' && on()) continue; // esses andam pelo relógio do mundo
    if (e.mv) { e.mv.p += dt / e.mv.d; if (e.mv.p >= 1) e.mv = null; }
    const mv = e.mv;
    e.px = (mv ? lerp(mv.fx, e.x, mv.p) : e.x) * 16; e.py = (mv ? lerp(mv.fy, e.y, mv.p) : e.y) * 16;
    if (!e.vis || busy) continue;
    if (e.calm > 0) e.calm -= dt;
    if (e.t === 'enemy') {
      const dist = Math.max(Math.abs(e.x - P.x), Math.abs(e.y - P.y));
      e.alert = dist <= 4 && !(e.calm > 0);
      if (e.alert) { e.dir = Math.abs(P.x - e.x) > Math.abs(P.y - e.y) ? (P.x > e.x ? 2 : 1) : (P.y > e.y ? 0 : 3); continue; }
    }
    if ((e.t === 'npc' || e.t === 'enemy') && e.s.wander && !e.mv) {
      e.wt -= dt;
      if (e.wt <= 0) {
        e.wt = (e.t === 'enemy' ? 1.2 : 2) + Math.random() * 3;
        const d = Math.floor(Math.random() * 4), [dx, dy] = DIRS[d];
        const nx = e.x + dx, ny = e.y + dy;
        e.dir = d;
        if (Math.abs(nx - e.ox) <= e.s.wander && Math.abs(ny - e.oy) <= e.s.wander && !blocked(nx, ny, e) && !warpAt(nx, ny) && !(nx === P.x && ny === P.y)) {
          e.mv = { fx: e.x, fy: e.y, p: 0, d: e.t === 'enemy' ? 0.45 : 0.35 }; e.x = nx; e.y = ny; e.step++;
        }
      }
    }
  }
}
function nearEnemy() {
  let best = null, bd = 99;
  for (const e of ents) if (e.vis && e.t === 'enemy') { const d = Math.max(Math.abs(e.x - P.x), Math.abs(e.y - P.y)); if (d <= 1 + (e.s.escala || 1) && d < bd) { bd = d; best = e; } } // chefes grandes alcançam mais longe
  return best;
}
function facingInteractable() {
  const [dx, dy] = DIRS[P.dir];
  const x = P.x + dx, y = P.y + dy;
  let l = entsAt(x, y).filter((e) => e.t !== 'plate' && !(e.t === 'warp' && !e.s.door) && !(e.t === 'spikes' && (!e.seen || e.spent)));
  if (!l.length && ['counter', 'table', 'stall', 'altar'].includes(M.objAt(x, y))) l = entsAt(x + dx, y + dy).filter((e) => e.t === 'npc');
  return l[0] || null;
}
// ------------------------------------------------------------ ciclo da cena
// o último lugar seguro por onde a pessoa passou
EX.refugio = function () {
  if (on()) return G.S.Online.casa();
  const c = W().lastTown; if (c && G.D.MAPS[c.map]) return { map: c.map, x: c.x, y: c.y };
  const s = G.D.MAPS.pedra_clara.start; return { map: 'pedra_clara', x: s[0], y: s[1] };
};
function abreMapa(w) { try { return loadMap(w.map, w.x, w.y, w.dir || 0); } catch (e) { G.showErr(e); return false; } }
EX.enter = function (arg) {
  arg = arg || {};
  if (!arg.online) G.On.fechaSaguao(); // a história é jogada sem conexão
  if (!abreMapa(W())) { // o lugar do salvamento não abre: melhor acordar na última cidade do que numa tela preta
    const r = EX.refugio(); if (!loadMap(r.map, r.x, r.y, 0)) throw new Error('nenhum mapa abriu');
    G.notify('O lugar onde você estava não abriu. Você voltou para ' + nomeAqui() + '.', '#fee761', 'flag');
  }
  if (DIRS.every(([a, b]) => blocked(P.x + a, P.y + b, P))) loadMap(M.id, null, null, 0); // num canto sem saída: volta para a entrada
  busy = false; pendingWarp = null; EX.wait = null; hintT = 0;
  G.textVars.ouro = () => fmtGold(G.st.gold);
  if (arg.newGame) runScript('intro', {});
  if (arg.online && G.st.on.ab) { if (!G.st.quests.ab1) runScript('ab_chegada', {}); }
  else if (arg.online && !G.st.quests.eco1) runScript('on_chegada', {});
};
EX.syncWorld = function () { if (!P || !M) return; const w = W(); w.map = M.id; w.x = P.moving ? P.tx : P.x; w.y = P.moving ? P.ty : P.y; w.dir = P.dir; };
EX.livre = () => !busy && !G.Render.trans;
// o vigia do laço principal pergunta: não há nada para mostrar? está esperando algo que não existe mais?
EX.vazio = () => !M || !P;
EX.andando = () => !!(P && P.moving);
EX.centro = () => (M && P ? [P.px + 8 - cam.x, P.py + 4 - cam.y] : null); // onde o herói está na tela do mundo
EX.presa = () => busy;
EX.solta = () => { busy = false; EX.wait = null; if (M) refresh(); };
EX.onLockLost = function () { if (on() && G.On.escFala()) return; if (G.scene.top === EX && !busy && !G.Render.trans) openMenu(); };
EX.abreMenu = openMenu;
function openMenu(tab) { rota = null; G.Cel.quer = null; G.A.sfx('confirm'); busy = true; EX.wait = () => { busy = false; refresh(); EX.rebuildFollowers(); }; G.scene.push(G.SC.menu, { tab }); }
EX.update = function (dt) {
  if (!M) return;
  t += dt; hintT += dt;
  if (busy || G.Render.trans) { rota = null; G.Cel.quer = null; }
  if (bumpT > 0) bumpT -= dt;
  if (G.Render.shake > 0) G.Render.shake = Math.max(0, G.Render.shake - dt * 12);
  if (pendingWarp && !G.Render.trans && G.scene.top === EX) { const w = pendingWarp; pendingWarp = null; juntoDe = !!w.junto; warpTo(w.map, w.x, w.y, w.dir == null ? 0 : w.dir); }
  if (pendTrem && !G.Render.trans && G.scene.top === EX) { const o = pendTrem; pendTrem = null; busy = true; rota = null; G.A.sfx('apito'); G.Render.startTrans('fade', 0.9, () => { banner = null; G.scene.push(G.SC.trem, o); }); return; }
  const I = G.Input;
  if (on() && !busy && !G.Render.trans) {
    if (I.p('Enter')) G.On.abreFala();
    if (I.p('KeyG')) G.On.aceita();
    if (!P.moving) {
      if (I.p('Tab')) { openMenu('on'); return; }
      if (G.On.novoDia(M.id)) { loadMap(M.id, P.x, P.y, P.dir); return; }
      const c = !G.TextField.id && Mu().chamado(P), al = c && ents.find((e) => e.id === c.s.id);
      if (al) { G.notify(c.n + ' começou uma luta. Você entra junto!', '#5fb4e8', 'swords'); lutaOnline(al); return; }
    }
  }
  const E = I.p('KeyE') || I.p('Space') || (I.p('Enter') && !on()), F = I.p('KeyF');
  if (pede && (pedeT -= dt) <= 0) pede = null;
  if (P.moving && !busy && !G.Render.trans && (E || F)) { pede = E ? 'E' : 'F'; pedeT = 0.35; }
  if (!busy && !G.Render.trans && !P.moving) {
    const ja = pede; pede = null;
    if (G.Cel.quer) { openMenu(G.Cel.quer === 'menu' ? null : G.Cel.quer); return; }
    if (I.p('Escape')) { openMenu(); return; }
    if (E || (ja === 'E' && (facingInteractable() || (vizinho() || {}).d))) { interact(); return; }
    if (F || (ja === 'F' && nearEnemy())) { const e = nearEnemy(); if (e) { fightEnemy(e); return; } G.notify(G.Cel.on ? 'Nenhum inimigo por perto. Chegue perto de um monstro para lutar.' : 'Nenhum inimigo por perto. (F inicia combate com um inimigo próximo)', '#8b8398'); }
    if (I.p('KeyI')) { openMenu('inv'); return; }
  }
  updPlayer(dt);
  updEnts(dt);
  G.Render.updParts(dt);
  cam = G.Render.camFor(M, P.px + 8, P.py + 8);
};
// ------------------------------------------------------------ desenho
function drawChar(x, sheet, col, row, X, Y) { x.drawImage(sheet, col * 16, row, 16, 24, X, Y - 9, 16, 24); }
function shadow(x, X, Y, w) { x.fillStyle = 'rgba(10,7,16,0.28)'; x.fillRect(X + 8 - w / 2, Y + 13, w, 2); x.fillRect(X + 8 - w / 2 + 1, Y + 12, w - 2, 4); }
// desenhos das runas de chão
const GLIFO = [[[7, 4, 2, 8], [5, 6, 6, 2]], [[5, 4, 2, 8], [9, 4, 2, 8], [5, 7, 6, 2]], [[4, 4, 8, 2], [7, 6, 2, 6]], [[5, 5, 6, 1], [5, 5, 1, 6], [10, 5, 1, 6], [5, 10, 6, 1], [7, 7, 2, 2]], [[7, 4, 2, 2], [5, 6, 2, 2], [9, 6, 2, 2], [4, 8, 2, 3], [10, 8, 2, 3]], [[4, 5, 3, 1], [9, 5, 3, 1], [7, 6, 2, 5], [5, 11, 6, 1]], [[4, 9, 1, 2], [5, 7, 1, 2], [6, 5, 1, 3], [7, 8, 1, 2], [8, 6, 1, 2], [9, 8, 1, 2], [10, 7, 2, 1], [4, 11, 8, 1]], [[4, 5, 1, 5], [11, 5, 1, 5], [7, 4, 2, 5], [5, 7, 1, 2], [10, 7, 1, 2], [4, 10, 8, 2]]];
function portal(x, X, Y, luar) { const c = luar ? ['#1d3a6b', '#2a6fb0', '#5fd3c7', '#e3fbff'] : ['#2b1636', '#5e3a80', '#8a4bd1', '#d68ee8']; for (let i = 0; i < 4; i++) { const r = 7 - i * 1.6, a = t * (2 + i) + i; x.fillStyle = c[i]; x.fillRect(Math.round(X + 8 - r + Math.cos(a)), Math.round(Y + 4 - r * 1.3 + Math.sin(a)), Math.round(r * 2), Math.round(r * 2.6)); } }
function drawEnt(x, e) {
  const X = Math.round(e.px - cam.x), s = e.s;
  let Y = Math.round(e.py - cam.y);
  const R = G.R;
  switch (e.t) {
    case 'warp': {
      if (s.art === 'portal') { portal(x, X, Y, s.luar); break; }
      if (s.art === 'arco') { // portal de pedra largo (fachadas de ruínas, fortes e da Cidadela)
        const L = e.w * 16; x.fillStyle = '#0a0710'; x.fillRect(X, Y - 14, L, 30); x.fillStyle = s.cor || '#c9b896'; x.fillRect(X - 3, Y - 17, 3, 33); x.fillRect(X + L, Y - 17, 3, 33); x.fillRect(X - 3, Y - 19, L + 6, 4);
        x.fillStyle = 'rgba(10,7,16,0.5)'; x.fillRect(X - 3, Y - 15, L + 6, 1); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(X - 3, Y - 19, L + 6, 1); x.fillRect(X + (L >> 1) - 3, Y - 21, 6, 6); break;
      }
      // boca de caverna na parede de pedra logo acima
      x.fillStyle = '#2a2320'; x.fillRect(X - 1, Y - 15, 18, 16); x.fillRect(X + 1, Y - 17, 14, 2);
      x.fillStyle = '#0a0710'; x.fillRect(X + 1, Y - 12, 14, 13); x.fillRect(X + 3, Y - 14, 10, 2);
      x.fillStyle = '#a89a88'; x.fillRect(X + 2, Y - 18, 12, 1); x.fillRect(X - 1, Y - 15, 1, 6); x.fillRect(X + 16, Y - 15, 1, 6);
      x.fillStyle = 'rgba(10,7,16,0.55)'; x.fillRect(X + 1, Y + 1, 14, 5); x.fillStyle = 'rgba(10,7,16,0.28)'; x.fillRect(X + 2, Y + 6, 12, 4);
      break;
    }
    case 'npc': {
      if (e.def) { // criatura que conversa
        const sp = R.Mon.mini(e.def), img = e.dir === 1 ? R.Mon.flipH(sp) : sp, k = s.escala || 1;
        shadow(x, X, Y, 14 * k); x.drawImage(img, X + 8 - Math.floor(img.width * k / 2), Y + 14 - img.height * k + Math.round(Math.sin(t * 2 + e.ox) * 0.6), img.width * k, img.height * k); break;
      }
      const sh = R.Chars.sheet(e.look), col = e.mv ? 1 + (e.step % 2) : 0;
      if (s.fantasma) { x.globalAlpha = 0.5 + Math.sin(t * 2 + e.ox) * 0.12; drawChar(x, sh, 0, ROW[e.dir], X, Y + Math.round(Math.sin(t * 1.6 + e.ox) * 1.5) - 1); x.globalAlpha = 1; break; }
      shadow(x, X, Y, 10); drawChar(x, sh, col, ROW[e.dir], X, Y); break;
    }
    case 'enemy': {
      const d = e.def, bob = Math.round(Math.sin(t * 4 + e.ox) * 1), k = s.escala || 1;
      shadow(x, X, Y, 12 * k);
      if (d.look) { const sh = G.R.Chars.sheet(d.look); if (s.fantasma) x.globalAlpha = 0.72 + Math.sin(t * 2) * 0.12; drawChar(x, sh, e.mv ? 1 + (e.step % 2) : 0, ROW[e.dir], X, Y); x.globalAlpha = 1; }
      else { const sp = G.R.Mon.mini(d); const fl = e.dir === 1; const img = fl ? G.R.Mon.flipH(sp) : sp; x.drawImage(img, X + 8 - Math.floor(img.width * k / 2), Y + 14 - img.height * k + bob, img.width * k, img.height * k); if (k > 1) Y -= Math.floor(img.height * (k - 1)); }
      if (e.s.boss) { x.fillStyle = '#e43b44'; x.fillRect(X + 4, Y - 14, 8, 1); }
      if (e.luta) { G.Icons.drawW(x, 'swords', X + 2, Y - 20 + Math.round(Math.sin(t * 6) * 1.5)); break; }
      if (e.alert) { const by = Y - 18 + Math.round(Math.sin(t * 8)); x.fillStyle = '#0f0b14'; x.fillRect(X + 6, by - 1, 5, 9); x.fillStyle = '#fee761'; x.fillRect(X + 7, by, 3, 5); x.fillRect(X + 7, by + 6, 3, 2); }
      break;
    }
    case 'chest': {
      const lock = s.lock, oy = Y + 3;
      x.fillStyle = 'rgba(10,7,16,0.3)'; x.fillRect(X + 2, oy + 11, 12, 2);
      x.fillStyle = '#3e2731'; x.fillRect(X + 1, oy + 1, 14, 11);
      x.fillStyle = e.opened ? '#5e3a28' : '#8f563b'; x.fillRect(X + 2, oy + 5, 12, 6);
      if (e.opened) { x.fillStyle = '#1a1423'; x.fillRect(X + 2, oy + 2, 12, 3); x.fillStyle = '#8f563b'; x.fillRect(X + 2, oy - 2, 12, 3); x.fillStyle = '#c28569'; x.fillRect(X + 2, oy - 2, 12, 1); }
      else { x.fillStyle = '#b86f50'; x.fillRect(X + 2, oy + 2, 12, 3); x.fillStyle = '#e4a672'; x.fillRect(X + 2, oy + 2, 12, 1); }
      x.fillStyle = lock ? '#8a93a8' : '#feae34'; x.fillRect(X + 1, oy + 5, 14, 1); x.fillRect(X + 4, oy + 1, 1, 11); x.fillRect(X + 11, oy + 1, 1, 11);
      if (!e.opened) { x.fillStyle = lock ? '#c0cbdc' : '#fee761'; x.fillRect(X + 7, oy + 5, 2, 3); }
      break;
    }
    case 'sign': x.fillStyle = '#3e2731'; x.fillRect(X + 7, Y + 6, 2, 9); x.fillRect(X + 2, Y + 1, 12, 7); x.fillStyle = '#b86f50'; x.fillRect(X + 3, Y + 2, 10, 5); x.fillStyle = '#5e3a28'; x.fillRect(X + 4, Y + 3, 8, 1); x.fillRect(X + 4, Y + 5, 6, 1); break;
    case 'board': x.fillStyle = '#3e2731'; x.fillRect(X + 1, Y - 4, 14, 15); x.fillRect(X + 2, Y + 10, 2, 5); x.fillRect(X + 12, Y + 10, 2, 5); x.fillStyle = '#8f563b'; x.fillRect(X + 2, Y - 3, 12, 12); x.fillStyle = '#f4ecd8'; x.fillRect(X + 3, Y - 2, 4, 5); x.fillRect(X + 8, Y - 1, 5, 4); x.fillRect(X + 4, Y + 4, 5, 4); x.fillStyle = '#e43b44'; x.fillRect(X + 5, Y - 2, 1, 1); x.fillRect(X + 10, Y - 1, 1, 1); x.fillStyle = '#feae34'; x.fillRect(X + 1, Y - 5, 14, 1); break;
    case 'save': {
      if (s.art === 'none') { const a = 0.5 + Math.sin(t * 3) * 0.3; x.globalAlpha = a; x.fillStyle = '#5fd3c7'; x.fillRect(X + 7, Y - 12 + Math.round(Math.sin(t * 2) * 2), 2, 2); x.globalAlpha = 1; break; }
      x.fillStyle = '#3a4466'; x.fillRect(X + 2, Y + 10, 12, 5); x.fillStyle = '#5a6988'; x.fillRect(X + 3, Y + 9, 10, 2); x.fillRect(X + 5, Y + 2, 6, 8);
      const gy = Y - 6 + Math.round(Math.sin(t * 2) * 1.5); x.fillStyle = '#2ce8f5'; x.fillRect(X + 6, gy, 4, 7); x.fillStyle = '#c7f6ff'; x.fillRect(X + 7, gy + 1, 1, 3); x.fillStyle = '#5fd3c7'; x.fillRect(X + 5, gy + 2, 6, 3);
      break;
    }
    case 'lever': x.fillStyle = '#3a4466'; x.fillRect(X + 3, Y + 9, 10, 5); x.fillStyle = '#5a6988'; x.fillRect(X + 4, Y + 9, 8, 1); x.fillStyle = '#8b9bb4'; if (e.on) { x.fillRect(X + 9, Y + 3, 2, 7); x.fillStyle = '#63c74d'; x.fillRect(X + 9, Y + 1, 3, 3); } else { x.fillRect(X + 5, Y + 3, 2, 7); x.fillStyle = '#e43b44'; x.fillRect(X + 4, Y + 1, 3, 3); } break;
    case 'gate': if (e.open) { for (let i = 0; i < e.w; i++) { x.fillStyle = '#3a4466'; x.fillRect(X + i * 16, Y - 4, 16, 3); } break; }
      for (let i = 0; i < e.w; i++) { const gx = X + i * 16; x.fillStyle = '#262b44'; x.fillRect(gx, Y - 4, 16, 3); x.fillRect(gx, Y + 13, 16, 2); x.fillStyle = '#8b9bb4'; for (let b = 1; b < 16; b += 4) x.fillRect(gx + b, Y - 3, 2, 17); x.fillStyle = '#c0cbdc'; for (let b = 1; b < 16; b += 4) x.fillRect(gx + b, Y - 3, 1, 17); x.fillStyle = '#5a6988'; x.fillRect(gx, Y + 4, 16, 2); }
      break;
    case 'plate': x.fillStyle = '#262b44'; x.fillRect(X + 2, Y + 2, 12, 12); x.fillStyle = e.on ? '#3a4466' : '#8b9bb4'; x.fillRect(X + 3, Y + (e.on ? 4 : 3), 10, 10 - (e.on ? 1 : 0)); x.fillStyle = e.on ? '#63c74d' : '#feae34'; x.fillRect(X + 7, Y + 7, 2, 2); break;
    case 'block': x.fillStyle = 'rgba(10,7,16,0.35)'; x.fillRect(X + 1, Y + 13, 15, 3); x.fillStyle = '#3a4466'; x.fillRect(X + 1, Y - 2, 14, 15); x.fillStyle = '#8b9bb4'; x.fillRect(X + 2, Y - 1, 12, 9); x.fillStyle = '#c0cbdc'; x.fillRect(X + 2, Y - 1, 12, 1); x.fillStyle = '#5a6988'; x.fillRect(X + 2, Y + 8, 12, 4); x.fillRect(X + 5, Y + 2, 4, 1); x.fillRect(X + 9, Y + 4, 1, 3); break;
    case 'spikes': if (!e.seen) break; x.fillStyle = e.spent ? '#3a4466' : '#5a6988'; x.fillRect(X + 2, Y + 2, 12, 12); x.fillStyle = e.spent ? '#5a6988' : '#c0cbdc'; for (const [a, b] of [[4, 4], [9, 4], [4, 9], [9, 9]]) { x.fillRect(X + a + 1, Y + b, 1, 3); x.fillRect(X + a, Y + b + 2, 3, 1); } break;
    case 'item': { const by = Y + 4 + Math.round(Math.sin(t * 3 + e.ox) * 1.5); const ic = G.D.ITEMS[s.item] ? G.D.ITEMS[s.item].ic : 'quest'; G.Icons.drawW(x, ic, X + 2, by - 2); if (Math.sin(t * 5 + e.ox * 3) > 0.6) { x.fillStyle = '#ffffff'; x.fillRect(X + 12, by - 3, 1, 3); x.fillRect(X + 11, by - 2, 3, 1); } break; }
    case 'obj':
      if (s.art === 'boulder') { x.fillStyle = 'rgba(10,7,16,0.35)'; x.fillRect(X, Y + 12, 16, 4); x.fillStyle = '#3a4466'; x.fillRect(X, Y, 16, 14); x.fillRect(X + 2, Y - 2, 12, 2); x.fillStyle = '#5a6988'; x.fillRect(X + 1, Y - 1, 13, 12); x.fillStyle = '#8b9bb4'; x.fillRect(X + 3, Y, 6, 4); x.fillStyle = '#262b44'; x.fillRect(X + 9, Y + 6, 4, 1); x.fillRect(X + 4, Y + 8, 3, 1); }
      else if (s.art === 'book') { x.fillStyle = '#3e2731'; x.fillRect(X + 6, Y + 6, 4, 9); x.fillRect(X + 2, Y + 2, 12, 5); x.fillStyle = '#f4ecd8'; x.fillRect(X + 3, Y + 1, 5, 4); x.fillRect(X + 8, Y + 1, 5, 4); x.fillStyle = '#8b8398'; x.fillRect(X + 4, Y + 2, 3, 1); x.fillRect(X + 9, Y + 2, 3, 1); }
      else if (s.art === 'seal') { const a = 0.6 + Math.sin(t * 2.5) * 0.3; x.fillStyle = '#3a4466'; x.fillRect(X + 2, Y + 4, 12, 11); x.fillStyle = '#8b9bb4'; x.fillRect(X + 3, Y + 5, 10, 9); x.globalAlpha = a; x.fillStyle = s.color || '#fee761'; x.fillRect(X + 7, Y + 6, 2, 7); x.fillRect(X + 5, Y + 8, 6, 2); x.globalAlpha = 1; }
      else if (s.art === 'glow') { const a = 0.4 + Math.sin(t * 3 + e.ox) * 0.3; x.globalAlpha = a; x.fillStyle = s.color || '#fee761'; x.fillRect(X + 6, Y + 5, 4, 4); x.fillRect(X + 7, Y + 3, 2, 8); x.fillRect(X + 4, Y + 6, 8, 2); x.globalAlpha = 1; }
      else if (s.art === 'npcbody') { /* nada */ }
      else if (s.art === 'cracked') { x.fillStyle = '#262b44'; x.fillRect(X, Y - 6, 16, 22); x.fillStyle = s.color || '#5a6988'; x.fillRect(X + 1, Y - 5, 14, 20); x.fillStyle = '#1a1423'; for (const [a, b, c] of [[7, -4, 3], [6, -1, 2], [8, 1, 3], [5, 4, 2], [9, 6, 2], [7, 9, 3]]) x.fillRect(X + a, Y + b, 1, c); x.fillRect(X + 4, Y + 3, 3, 1); x.fillRect(X + 9, Y + 6, 3, 1); }
      else if (s.art === 'thorns') { for (const [a, b] of [[1, 2], [6, -2], [10, 3], [3, 8], [9, 9]]) { x.fillStyle = '#3e2731'; x.fillRect(X + a, Y + b, 6, 6); x.fillStyle = '#5a3a6b'; x.fillRect(X + a + 1, Y + b + 1, 4, 4); x.fillStyle = '#b55088'; x.fillRect(X + a + 2, Y + b, 1, 2); x.fillRect(X + a + 5, Y + b + 3, 2, 1); } }
      else if (s.art === 'rubble') { x.fillStyle = 'rgba(10,7,16,0.35)'; x.fillRect(X, Y + 12, 16, 4); for (const [a, b, w, h] of [[0, 6, 7, 8], [6, 2, 8, 12], [3, 0, 6, 6], [10, 8, 6, 6]]) { x.fillStyle = '#4a3a2e'; x.fillRect(X + a, Y + b, w, h); x.fillStyle = '#7a6250'; x.fillRect(X + a + 1, Y + b + 1, w - 2, h - 3); } }
      else if (s.art === 'crystal') { const a = 0.6 + Math.sin(t * 2 + e.ox) * 0.25; x.fillStyle = '#1a1423'; x.fillRect(X + 4, Y + 10, 8, 5); x.fillStyle = s.color || '#5fd3c7'; x.globalAlpha = a; x.fillRect(X + 6, Y - 4, 4, 15); x.fillRect(X + 4, Y, 2, 9); x.fillRect(X + 10, Y + 1, 2, 8); x.globalAlpha = 1; x.fillStyle = '#ffffff'; x.fillRect(X + 7, Y - 2, 1, 6); }
      else if (G.R.Trem && G.R.Trem.mapa[s.art]) G.R.Trem.mapa[s.art](x, X, Y, t, e);
      else if (s.art === 'portal') portal(x, X, Y, s.luar);
      else if (s.art === 'runa') { const on1 = s.acende && G.st.flags[s.acende], a = on1 ? 1 : s.acende ? 0.35 + Math.sin(t * 2.4 + e.ox) * 0.12 : 0.55 + Math.sin(t * 2.4 + e.ox) * 0.3; if (on1) { x.globalAlpha = 0.35 + Math.sin(t * 5) * 0.12; x.fillStyle = s.color || '#5fd3c7'; x.fillRect(X, Y, 16, 16); x.globalAlpha = 1; } x.fillStyle = '#262b44'; x.fillRect(X + 2, Y + 2, 12, 12); x.fillStyle = '#3a4466'; x.fillRect(X + 3, Y + 3, 10, 10); x.globalAlpha = a; x.fillStyle = s.color || '#5fd3c7'; for (const [q, w, f, g] of GLIFO[(s.glifo | 0) % GLIFO.length]) x.fillRect(X + q, Y + w, f, g); x.globalAlpha = 1; }
      else if (s.art === 'xis') { x.fillStyle = '#7a1f2a'; for (let i = 0; i < 9; i++) { x.fillRect(X + 3 + i, Y + 4 + i, 2, 2); x.fillRect(X + 11 - i, Y + 4 + i, 2, 2); } x.fillStyle = '#e43b44'; for (let i = 0; i < 9; i++) { x.fillRect(X + 3 + i, Y + 4 + i, 2, 1); x.fillRect(X + 11 - i, Y + 4 + i, 2, 1); } }
      else if (s.art === 'coroa') {
        x.fillStyle = 'rgba(10,7,16,0.4)'; x.fillRect(X + 1, Y + 12, 14, 4); x.fillStyle = '#2e2140'; x.fillRect(X + 3, Y + 2, 10, 12); x.fillStyle = '#4a3466'; x.fillRect(X + 2, Y + 1, 12, 3); x.fillRect(X + 2, Y + 12, 12, 2); x.fillStyle = '#6b4f8c'; x.fillRect(X + 2, Y + 1, 12, 1); x.fillStyle = '#7a1f2a'; x.fillRect(X + 4, Y - 1, 8, 2);
        const y0 = Y - 9 + Math.round(Math.sin(t * 2) * 1); x.globalAlpha = 0.3 + Math.sin(t * 3) * 0.15; x.fillStyle = '#d68ee8'; x.fillRect(X + 1, y0 - 1, 14, 9); x.globalAlpha = 1; x.fillStyle = '#c9862e'; x.fillRect(X + 3, y0 + 4, 10, 3); x.fillStyle = '#feae34'; x.fillRect(X + 3, y0 + 1, 2, 4); x.fillRect(X + 7, y0 - 1, 2, 6); x.fillRect(X + 11, y0 + 1, 2, 4); x.fillRect(X + 3, y0 + 4, 10, 1); x.fillStyle = '#fee761'; x.fillRect(X + 7, y0 - 1, 1, 2); x.fillStyle = '#d68ee8'; x.fillRect(X + 7, y0 + 5, 2, 1);
      }
      else if (s.art === 'trono') { // dois tiles de largura; as veias se apagam quando a história acaba
        const vivo = !G.st.flags.jogo_zerado, c = vivo ? '#8a4bd1' : '#8f6c3a', c2 = vivo ? '#d68ee8' : '#feae34';
        x.fillStyle = 'rgba(10,7,16,0.45)'; x.fillRect(X - 2, Y + 11, 36, 6);
        const f = (cor, L) => { x.fillStyle = cor; for (const [q, w, a, b] of L) x.fillRect(X + q, Y + w, a, b); };
        f('#0f0b14', [[3, -31, 26, 45], [1, -26, 4, 8], [27, -26, 4, 8], [-1, -4, 34, 18], [13, -36, 6, 6], [6, -34, 3, 5], [23, -34, 3, 5]]);
        f('#241a33', [[4, -30, 24, 43], [2, -25, 3, 6], [27, -25, 3, 6], [0, -3, 6, 16], [26, -3, 6, 16], [14, -35, 4, 6], [7, -33, 1, 4], [24, -33, 1, 4]]);
        f('#3a2a50', [[4, -30, 24, 1], [0, -3, 6, 2], [26, -3, 6, 2], [4, -30, 1, 30], [14, -35, 1, 5]]);
        f('#170f20', [[8, -25, 16, 25], [7, 2, 18, 5]]);
        x.globalAlpha = vivo ? 0.65 + Math.sin(t * 2.2) * 0.3 : 0.85;
        f(c, [[15, -32, 2, 5], [10, -23, 1, 9], [11, -15, 1, 6], [21, -21, 1, 8], [20, -14, 1, 7], [2, 1, 1, 7], [29, 2, 1, 7], [12, 4, 8, 1]]);
        f(c2, [[15, -31, 1, 2], [10, -20, 1, 2], [21, -18, 1, 2], [2, 3, 1, 1], [29, 4, 1, 1]]); x.globalAlpha = 1;
        if (!vivo) { x.fillStyle = '#3e8948'; x.fillRect(X + 15, Y - 1, 1, 4); x.fillStyle = '#f4ecd8'; x.fillRect(X + 13, Y - 3, 5, 1); x.fillRect(X + 15, Y - 5, 1, 5); x.fillStyle = '#fee761'; x.fillRect(X + 15, Y - 3, 1, 1); }
      }
      else if (s.art === 'base') { x.fillStyle = 'rgba(10,7,16,0.35)'; x.fillRect(X + 2, Y + 12, 12, 4); x.fillStyle = '#3a4466'; x.fillRect(X + 3, Y + 11, 10, 4); x.fillStyle = '#8b9bb4'; x.fillRect(X + 4, Y + 11, 8, 1); x.fillStyle = '#c9a86a'; x.fillRect(X + 4, Y + 6, 1, 5); x.fillRect(X + 11, Y + 6, 1, 5); x.fillStyle = '#8f6c3a'; x.fillRect(X + 5, Y + 10, 6, 1); }
      else if (s.art === 'jaula') { x.fillStyle = 'rgba(10,7,16,0.35)'; x.fillRect(X, Y + 12, 16, 4); x.fillStyle = '#262b44'; x.fillRect(X, Y - 8, 16, 2); x.fillRect(X, Y + 12, 16, 2); for (let i = 0; i < 16; i += 5) { x.fillStyle = '#5a6988'; x.fillRect(X + i, Y - 7, 1, 20); x.fillStyle = '#8b9bb4'; x.fillRect(X + i, Y - 7, 1, 3); } }
      else if (s.art === 'corpo') { const sh = G.R.Chars.sheet(s.look || G.D.NPCLOOK('#3a4466', '#5e3a28')); x.fillStyle = 'rgba(10,7,16,0.3)'; x.fillRect(X - 3, Y + 11, 22, 3); x.save(); x.translate(X + 8, Y + 8); x.rotate(Math.PI / 2); x.drawImage(sh, 0, 0, 16, 24, -8, -12, 16, 24); x.restore(); }
      else if (s.art === 'capacete') { x.fillStyle = 'rgba(10,7,16,0.35)'; x.fillRect(X + 3, Y + 12, 11, 3); x.fillStyle = '#1a1423'; x.fillRect(X + 3, Y + 4, 10, 9); x.fillStyle = '#8a93a8'; x.fillRect(X + 4, Y + 5, 8, 7); x.fillStyle = '#c0cbdc'; x.fillRect(X + 5, Y + 5, 3, 3); x.fillStyle = '#5a6988'; x.fillRect(X + 3, Y + 11, 10, 2); x.fillRect(X + 9, Y + 6, 2, 3); x.fillStyle = '#feae34'; x.fillRect(X + 6, Y + 9, 1, 2); }
      else if (s.art === 'ouro') { x.fillStyle = 'rgba(10,7,16,0.35)'; x.fillRect(X - 1, Y + 12, 18, 4); for (const [a, b, w, h] of [[0, 8, 16, 6], [2, 4, 12, 5], [5, 1, 6, 4]]) { x.fillStyle = '#8a5f1e'; x.fillRect(X + a, Y + b, w, h); x.fillStyle = '#feae34'; x.fillRect(X + a + 1, Y + b, w - 2, h - 1); } for (let i = 0; i < 9; i++) { const q = hash2(e.ox * 7 + i, e.oy, 3), w = hash2(i, e.ox + e.oy, 8); x.fillStyle = i % 3 ? '#fee761' : '#c98a20'; x.fillRect(X + 2 + Math.floor(q * 12), Y + 4 + Math.floor(w * 9), 2, 1); } if (Math.sin(t * 2 + e.ox * 3) > 0.7) { x.fillStyle = '#ffffff'; x.fillRect(X + 7, Y + 3, 2, 2); } }
      else if (s.art === 'fenda') { const a = 0.6 + Math.sin(t * 3 + e.ox + e.oy) * 0.25; x.fillStyle = '#0f0b14'; for (const [q, w, f, g] of [[2, 9, 5, 3], [6, 6, 4, 4], [9, 3, 3, 5], [7, 10, 6, 2], [11, 1, 3, 3]]) x.fillRect(X + q, Y + w, f, g); x.globalAlpha = a; x.fillStyle = '#8a4bd1'; for (const [q, w, f, g] of [[3, 10, 4, 1], [7, 7, 2, 3], [10, 4, 1, 4], [12, 2, 1, 2], [8, 11, 4, 1]]) x.fillRect(X + q, Y + w, f, g); x.fillStyle = '#d68ee8'; x.fillRect(X + 7, Y + 8, 1, 2); x.fillRect(X + 10, Y + 5, 1, 2); x.globalAlpha = 1; }
      else if (s.art === 'nevoa') { for (let i = 0; i < 16 * e.w; i += 2) { const h = 15 + Math.sin(t * 2 + i * 0.7) * 5 + Math.sin(t * 3.1 + i * 1.9) * 3; x.globalAlpha = 0.5 + Math.sin(t * 4 + i) * 0.12; x.fillStyle = i % 4 ? '#5e3a80' : '#8a4bd1'; x.fillRect(X + i, Math.round(Y + 14 - h), 2, Math.round(h)); x.fillStyle = '#d68ee8'; x.fillRect(X + i, Math.round(Y + 14 - h), 2, 1); } x.globalAlpha = 1; }
      else if (s.art === 'gelo') { x.fillStyle = 'rgba(10,7,16,0.3)'; x.fillRect(X, Y + 13, 16, 3); x.fillStyle = '#5fb4e8'; x.fillRect(X, Y - 6, 16, 20); x.fillStyle = '#c7f6ff'; x.fillRect(X + 1, Y - 5, 14, 17); x.fillStyle = '#ffffff'; x.fillRect(X + 2, Y - 4, 5, 2); x.fillRect(X + 2, Y - 2, 2, 6); x.fillStyle = '#9fd8f5'; for (let i = 0; i < 6; i++) x.fillRect(X + 12 - i, Y + i, 2, 2); x.fillRect(X + 3, Y + 7, 6, 1); }
      else if (s.art === 'cachoeira') { const W = e.w * 16, H = ((s.alt | 0) + 1) * 16, Q = Y; Y = Q - H + 16; x.fillStyle = '#2a6fb0'; x.fillRect(X, Y, W, H); for (let i = 0; i < W; i += 2) { const o = Math.floor(hash2(i, e.ox, 5) * 24); x.fillStyle = i % 6 ? '#5fb4e8' : '#c7f6ff'; for (let j = -24; j < H; j += 24) { const y0 = j + ((Math.floor(t * 60) + o) % 24), a = Math.max(0, y0), b = Math.min(H, y0 + 11); if (b > a) x.fillRect(X + i, Y + a, 2, b - a); } } x.globalAlpha = 0.7; x.fillStyle = '#ffffff'; for (let i = 0; i < W; i += 3) x.fillRect(X + i, Y + H - 3 + Math.round(Math.sin(t * 9 + i) * 2), 3, 3); x.globalAlpha = 1; }
      break;
    case 'mirror': {
      x.fillStyle = 'rgba(10,7,16,0.35)'; x.fillRect(X + 2, Y + 12, 12, 4);
      x.fillStyle = '#3a4466'; x.fillRect(X + 3, Y + 11, 10, 4); x.fillStyle = '#8b9bb4'; x.fillRect(X + 4, Y + 11, 8, 1);
      x.fillStyle = '#c9a86a';
      for (let i = 0; i < 10; i++) { const px = e.rot ? X + 3 + i : X + 12 - i; x.fillRect(px, Y + 1 + i, 2, 2); }
      x.fillStyle = '#e3eaf4'; for (let i = 1; i < 9; i++) { const px = e.rot ? X + 4 + i : X + 11 - i; x.fillRect(px, Y + 1 + i, 1, 1); }
      break;
    }
    case 'beam': { const a = 0.7 + Math.sin(t * 4) * 0.25; x.fillStyle = '#262b44'; x.fillRect(X + 2, Y + 8, 12, 7); x.fillStyle = '#5a6988'; x.fillRect(X + 3, Y + 9, 10, 2); x.globalAlpha = a; x.fillStyle = '#fee761'; x.fillRect(X + 5, Y - 2, 6, 11); x.fillStyle = '#ffffff'; x.fillRect(X + 7, Y, 2, 7); x.globalAlpha = 1; break; }
    case 'receptor': { x.fillStyle = '#262b44'; x.fillRect(X + 2, Y + 8, 12, 7); x.fillStyle = '#3a4466'; x.fillRect(X + 3, Y + 9, 10, 2); x.fillStyle = e.lit ? '#fee761' : '#3a4466'; x.fillRect(X + 4, Y - 1, 8, 10); x.fillStyle = e.lit ? '#ffffff' : '#5a6988'; x.fillRect(X + 6, Y + 1, 4, 6); break; }
  }
}
function drawBeam(x, bx, by, bd, kind, camv) {
  const X = bx * 16 - Math.round(camv.x), Y = by * 16 - Math.round(camv.y);
  const a = 0.65 + Math.sin(t * 8 + bx + by) * 0.2;
  x.globalAlpha = a;
  const hz = bd === 1 || bd === 2;
  const seg = (c, w) => { x.fillStyle = c; if (kind === 'm' || kind === 'end') { x.fillRect(X + 8 - w / 2, Y + 8 - w / 2, w, w); if (hz) x.fillRect(bd === 2 ? X : X + 8, Y + 8 - w / 2, 8, w); else x.fillRect(X + 8 - w / 2, bd === 0 ? Y : Y + 8, w, 8); } else if (hz) x.fillRect(X, Y + 8 - w / 2, 16, w); else x.fillRect(X + 8 - w / 2, Y, w, 16); };
  seg('#fee761', 4); seg('#ffffff', 2);
  x.globalAlpha = 1;
}
// o que os jogadores largaram. Acabou de cair: vem do alto. Acabei de pedir: já voa para a minha mão. i: quantas coisas há nesta casa antes desta
function drawLargado(x, d, i, camv) {
  const a = G.S.Net.cfg.agora(), cai = clamp((a - d.em) / 260, 0, 1), p = Ch().pedindo(d.id), k = p ? Math.min(1, p / 200) * 0.9 : 0;
  const X = lerp(d.x * 16 + (i ? [5, -5, 0][(i - 1) % 3] : 0), P.px, k) - camv.x, Y = lerp(d.y * 16 + (i > 2 ? 3 : 0), P.py - 8, k) - camv.y - (1 - cai) * (1 - cai) * 14;
  if (X < -20 || Y < -20 || X > G.Render.vw + 20 || Y > G.Render.vh + 20) return;
  const bx = Math.round(X), ch = Math.round(Y), by = ch + Math.round(Math.sin(t * 3 + d.x + d.y) * 1.2);
  x.globalAlpha = (0.3 + 0.7 * cai) * (Ch().livre(d) || d.meu ? 1 : 0.6);
  if (!p) { x.fillStyle = 'rgba(10,7,16,0.34)'; x.fillRect(bx + 4, ch + 14, 8, 2); x.fillRect(bx + 5, ch + 13, 6, 4); }
  const ic = Ch().icone(d); G.Icons.drawW(x, G.Icons.has(ic) ? ic : 'quest', bx + 2, by + 1);
  x.globalAlpha = 1;
  if (Math.sin(t * 5 + d.x * 3 + d.y) > 0.6) { x.fillStyle = '#ffffff'; x.fillRect(bx + 12, by, 1, 3); x.fillRect(bx + 11, by + 1, 3, 1); }
}
// um desenho com defeito fica de fora, mas não leva os outros junto
const comCuidado = (x, f) => { try { f(); } catch (e) { x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; G.showErr(e, true); } };
function drawWorld(x, camv) {
  const list = [];
  for (const [bx, by, bd, kind] of beams) list.push({ y: by * 16 - 60, f: () => drawBeam(x, bx, by, bd, kind, camv) });
  for (const e of ents) if (e.vis && (e.t !== 'warp' || e.s.art) && e.t !== 'trigger') list.push({ y: e.t === 'plate' || e.t === 'spikes' || e.t === 'item' ? e.py - 100 : e.py, f: () => drawEnt(x, e) });
  const hsh = G.R.Chars.sheet(G.st.hero.look);
  for (const f of fol) list.push({ y: f.py - 0.5, f: () => { const sh = G.R.Chars.sheet(f.c.look); const X = Math.round(f.px - camv.x), Y = Math.round(f.py - camv.y); shadow(x, X, Y, 10); drawChar(x, sh, f.moving && P.moving ? 1 + (f.step % 2) : 0, ROW[f.dir], X, Y); } });
  list.push({ y: P.py, f: () => { const X = Math.round(P.px - camv.x), Y = Math.round(P.py - camv.y); shadow(x, X, Y, 10); drawChar(x, hsh, P.moving && !P.esc ? 1 + (P.step % 2) : 0, ROW[P.dir], X, Y); } });
  if (on()) { const n = {}; for (const d of Ch().lista(M.id)) { const k = d.x + ',' + d.y, i = n[k] | 0; n[k] = i + 1; list.push({ y: Ch().pedindo(d.id) ? P.py + 1 : d.y * 16 - 100, f: () => drawLargado(x, d, i, camv) }); } }
  if (on()) for (const o of Mu().outros.values()) {
    const g = Mu().gente.get(o.pid), X = Math.round(o.px - camv.x), Y = Math.round(o.py - camv.y);
    if (!g || X < -20 || Y < -20 || X > G.Render.vw + 20 || Y > G.Render.vh + 30) continue;
    list.push({ y: o.py - 0.3, f: () => { shadow(x, X, Y, 10); drawChar(x, G.R.Chars.sheet(g.look), o.andando ? 1 + (o.passo % 2) : 0, ROW[o.dir], X, Y); } });
  }
  list.sort((a, b) => a.y - b.y);
  for (const d of list) comCuidado(x, d.f);
  G.Render.drawParts(x, camv);
}
EX.draw = function (dt, top) {
  if (!M) return;
  const R = G.Render;
  if (on()) { if (!top) { t += dt; R.updParts(dt); } mundoVivo(dt); }
  const vh = R.vh; if (R.vis) R.vh = Math.min(vh, R.vis);
  comCuidado(R.wx, () => paisagem(dt, top));
  R.present(); R.vh = vh;
  if (G.Cel.on) hudCel(top); else drawHUD(top);
};
// a cor do ar passa de uma região para a outra aos poucos
function tinge(dt) {
  const m = /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(aq.tint || ''), a = m ? m.slice(1).map(Number) : null;
  if (!tom) tom = a || [0, 0, 0, 0]; const v = a || [tom[0], tom[1], tom[2], 0], k = Math.min(1, dt * 1.6); tom = tom.map((q, i) => q + (v[i] - q) * k);
  return tom[3] > 0.004 ? 'rgba(' + tom.slice(0, 3).map(Math.round).join(',') + ',' + tom[3].toFixed(3) + ')' : null;
}
function paisagem(dt, top) {
  const R = G.Render;
  R.drawMap(M, cam, t, drawWorld);
  R.ambient(aq ? aq.biome : M.biome, cam, top ? dt : 0, t);
  if (aq) { const cor = tinge(dt); if (cor) R.lighting(0, cam, [], cor); return; }
  const dark = M.spec.dark || 0;
  if (dark > 0) {
    const L = R.layers(M).lights.slice();
    L.push({ x: P.px + 8, y: P.py + 4, r: G.S.Inv.count('lanterna') ? 96 : 60, c: '#feae34', flick: 1 });
    for (const e of ents) if (e.vis && (e.t === 'save' || e.t === 'beam' || (e.t === 'receptor' && e.lit) || (e.t === 'obj' && ['seal', 'glow', 'crystal', 'portal', 'runa', 'fenda', 'coroa', 'trono'].includes(e.s.art)) || (e.t === 'warp' && e.s.art === 'portal') || e.s.fantasma)) L.push({ x: e.px + 8, y: e.py, r: e.t === 'beam' ? 52 : e.s.art === 'runa' ? 28 : 40, c: e.t === 'beam' || e.t === 'receptor' ? '#fee761' : (e.s.art === 'portal' && !e.s.luar) || e.s.art === 'fenda' || e.s.art === 'coroa' || (e.s.art === 'trono' && !G.st.flags.jogo_zerado) ? '#d68ee8' : e.s.color || '#5fd3c7' });
    if (on()) for (const o of Mu().outros.values()) L.push({ x: o.px + 8, y: o.py + 4, r: 52, c: '#feae34' });
    if (on()) for (const d of Ch().lista(M.id)) L.push({ x: d.x * 16 + 8, y: d.y * 16 + 8, r: 22, c: '#fee761' });
    for (let i = 0; i < beams.length; i += 3) L.push({ x: beams[i][0] * 16 + 8, y: beams[i][1] * 16 + 8, r: 22, c: '#fee761' });
    R.lighting(dark, cam, L, M.spec.tint);
  } else if (M.spec.tint) R.lighting(0, cam, [], M.spec.tint);
}
// os máximos de vida e de energia só mudam com nível, item ou efeito: conferir quatro vezes por segundo basta
let fichas = new Map(), fichasT = 0;
function fichaCel(c) { if (t - fichasT > 0.25 || t < fichasT) { fichas.clear(); fichasT = t; } let s = fichas.get(c); if (!s) { s = G.S.Char.stats(c); fichas.set(c, s); } return s; }
EX.controles = (top) => hudCel(top); // celular: só os controles, sem desenhar o mundo (os testes usam)
// ------------------------------------------------------------ HUD
function toUI(wx, wy) { const R = G.Render; return [Math.round(((wx - cam.x) * R.S) / R.K), Math.round(((wy - cam.y) * R.S) / R.K)]; }
function keyCap(k, x, y) { const U = G.UI; U.rect(x, y, 11, 11, '#0f0b14'); U.rect(x + 1, y + 1, 9, 9, '#f4ecd8'); U.rect(x + 1, y + 9, 9, 1, '#c9b896'); U.text(k, x + 6, y + 1, '#211a2c', { align: 'center', sh: false }); }
function drawHUD(top) {
  const U = G.UI, st = G.st;
  // local
  const lugar = nomeAqui(), reg = regiaoAqui();
  U.alpha(0.85, () => U.rect(4, 4, Math.max(U.tw(lugar), U.tw(reg)) + 12, 26, '#120d1a'));
  U.text(lugar, 10, 7, U.C.gold);
  U.text(reg, 10, 18, U.C.mute);
  // party
  let y = 36;
  const mem = G.S.Party.members();
  for (const c of mem) {
    const s = G.S.Char.stats(c);
    U.alpha(0.82, () => U.rect(4, y, 112, 27, '#120d1a'));
    U.img(G.R.Chars.sheet(c.look), 0, 0, 16, 24, 6, y + 1, 1);
    U.text(U.fit(c.name, 62), 25, y + 2, c.ko ? U.C.bad : U.C.ink);
    U.text('Nv ' + c.lvl, 113, y + 2, U.C.mute, { align: 'right' });
    U.bar(25, y + 13, 87, 6, c.hp, s.maxHp, c.hp / s.maxHp < 0.3 ? '#e43b44' : '#63c74d');
    if (s.resKind === 'mana') U.bar(25, y + 19, 87, 4, c.mp, s.maxRes, G.D.RES[s.resId].c);
    if (c.apts > 0 || c.spts > 0) { U.rect(107, y + 12, 7, 9, '#feae34'); U.text('!', 109, y + 12, '#211a2c', { sh: false }); }
    y += 29;
  }
  if (mem.some((c) => c.apts > 0 || c.spts > 0)) { const s = 'Pontos para distribuir (Esc)'; U.alpha(0.82, () => U.rect(4, y, U.tw(s) + 8, 12, '#120d1a')); U.text(s, 8, y + 2, U.C.gold); }
  // missões
  const qs = G.S.Quest.active('main').concat(G.S.Quest.active('side').slice(0, 2), G.S.Quest.active('guild').slice(0, 1)).slice(0, 3);
  let qy = 6;
  const qw = Math.min(170, Math.floor(U.W * 0.3));
  for (const id of qs) {
    const d = G.D.QUESTS[id];
    const txt = G.S.Quest.stageText(id);
    const h = 13 + U.wrapH(txt, qw - 10);
    U.alpha(0.8, () => U.rect(U.W - qw - 4, qy, qw, h + 3, '#120d1a'));
    U.text(d.n, U.W - qw + 1, qy + 2, d.type === 'main' ? U.C.gold : d.type === 'guild' ? U.C.blue : U.C.ink);
    U.wrap(txt, U.W - qw + 1, qy + 13, qw - 10, U.C.ink2);
    qy += h + 6;
  }
  // ouro
  U.alpha(0.8, () => U.rect(4, U.H - 18, 70, 14, '#120d1a'));
  G.Icons.draw('coin', 6, U.H - 17);
  U.text(fmtGold(st.gold), 21, U.H - 15, U.C.gold);
  // dicas de tecla
  const fe = top ? facingInteractable() : null;
  if (on()) G.On.hud({ toUI, keyCap, P, M, ents, top, busy, fe, vz: top && !busy && !fe && !P.moving ? vizinho() : null, near: top && !busy ? nearEnemy() : null, y: y + (mem.some((c) => c.apts > 0 || c.spts > 0) ? 15 : 0) });
  if (top) {
    let te = null;
    if (fe && !P.moving && !busy) { const [ux, uy] = toUI(fe.px + 8 + (fe.w - 1) * 8, fe.py - 14); te = [ux - 5, uy - 10]; keyCap('E', te[0], te[1]); }
    const en = nearEnemy();
    if (en && !busy) { // as duas teclas nunca ficam uma em cima da outra
      const [ux, uy] = toUI(en.px + 8, en.py - 22); let fx = ux - 5; const fy = uy - 12;
      if (te && Math.abs(te[0] - fx) < 13 && Math.abs(te[1] - fy) < 24) fx = te[0] + (en.px >= P.px ? 14 : -14);
      keyCap('F', fx, fy);
    }
    let hint = 'WASD andar · E interagir · F lutar · Esc menu';
    if (on()) for (const h of [hint, 'F lutar · Enter conversar · Tab jogadores · Esc menu', 'WASD andar · E interagir · F lutar · Enter conversar · Tab jogadores · Esc menu']) if (U.tw(h) < U.W - 170) hint = h;
    U.alpha(hintT < 30 ? 0.9 : 0.45, () => U.text(hint, U.W - 6, U.H - 14, U.C.ink2, { align: 'right' }));
  }
  if (aq || on()) G.On.seta({ toUI, P, x: Math.max(130, Math.round(U.W / 2 - 75)), y: 4, w: Math.min(150, U.W - qw - 8 - Math.max(130, Math.round(U.W / 2 - 75))), top });
  faixaArea(U, qw, qy);
}
function faixaArea(U, qw, qy) {
  if (banner && (banner.t = (performance.now() - banner.de) / 1000) > 4) banner = null;   // conta no relógio: some também durante uma conversa
  if (banner) {
    const a = banner.t < 0.5 ? banner.t / 0.5 : banner.t > 3.2 ? Math.max(0, (4 - banner.t) / 0.8) : 1;
    U.alpha(a, () => {
      const w = Math.max(U.tw(banner.name, 2), U.tw(banner.sub)) + 40;
      const x = Math.round(U.W / 2 - w / 2), yy = Math.round(Math.max(U.H * 0.18, x + w > U.W - qw - 6 ? qy + 2 : 0)); // desce quando encostaria no quadro de missões
      U.alpha(a * 0.75, () => U.rect(x, yy, w, 36, '#0f0b14'));
      U.rect(x + 10, yy, w - 20, 1, U.C.gold); U.rect(x + 10, yy + 35, w - 20, 1, U.C.gold);
      U.text(banner.name, U.W / 2, yy + 5, U.C.gold2, { s: 2, align: 'center' });
      U.text(banner.sub, U.W / 2, yy + 24, U.C.ink2, { align: 'center' });
    });
  }
}
// ------------------------------------------------------------ tela do celular
const aviso = (c) => c.apts > 0 || c.spts > 0;
function hudCel(top) {
  const U = G.UI, K = G.Kit, C = U.C, Cel = G.Cel, st = G.st, deck = Cel.painel(), pe = deck > 0, base = U.H - deck, vivo = top && !busy;
  const mem = G.S.Party.members(), linha = on(), grupo = linha ? Mu().membros() : [], total = mem.length + grupo.length;
  // onde a pessoa tocou
  if (marca && (marca.t += Cel.dt) > (marca.ok ? 9 : 0.5)) marca = null;
  if (marca && (rota || !marca.ok || marca.t < 0.25)) {
    const v = marca.v, a = v.alvo, X = a ? a.px : v.mx * 16, Y = a ? a.py : v.my * 16, [x, y] = toUI(X, Y), s = Math.round(16 * G.Render.S / G.Render.K), q = Math.round(Math.sin(t * 9) + 1), L = Math.round(s / 4), cor = marca.ok ? marca.c : '#8b8398';
    if (marca.ok) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const ex = i ? x + s + q - 1 : x - q, ey = j ? y + s + q - 1 : y - q; U.rect(i ? ex - L + 1 : ex, ey, L, 1, cor); U.rect(ex, j ? ey - L + 1 : ey, 1, L, cor); }
    else for (let i = 0; i < 7; i++) { U.rect(x + s / 2 - 3 + i, y + s / 2 - 3 + i, 1, 1, '#e43b44'); U.rect(x + s / 2 + 3 - i, y + s / 2 - 3 + i, 1, 1, '#e43b44'); }
  }
  const fe = top ? facingInteractable() : null, en = top && !busy ? nearEnemy() : null, ac = vivo && !P.moving ? acaoCel(fe) : null;
  const vz = ac && !fe && linha ? vizinho() : null, falas = !linha ? 0 : G.On.hudCel({ toUI, P, M, ents, top, busy, fe, vz, near: en, base });
  // o que dá para fazer com quem está na frente
  if (ac && fe && fe.t !== 'enemy') { const [x, y] = toUI(fe.px + 8 + (fe.w - 1) * 8, fe.py - (fe.t === 'npc' ? 13 : 5)); balaoCel(ac[1], x, y - 3); }
  if (vz && vz.g) { const [dx, dy] = DIRS[P.dir], g = G.On.quemEsta([[P.x + dx, P.y + dy]]), q = g && Mu().outros.get(g.pid); if (q && !G.On.falando(g.pid)) { const [x, y] = toUI(q.px + 8, q.py - 11); balaoCel('fala', x, y - 14); } }
  if (en) { const [x, y] = toUI(en.px + 8, en.py - 14 - (en.s.escala > 1 ? 10 * en.s.escala : 0)); balaoCel('swords', x, y - 3); }

  // ---- alto da tela: o grupo, o lugar e o ouro
  const nB = linha ? 6 : 4, tira = pe ? 0 : nB * 37, larg = U.W - 8 - (pe ? 0 : tira + 8), wc = Math.min(82, Math.floor((larg - (total - 1) * 2) / total));
  let x = 4;
  const cartao = (o) => {
    U.alpha(0.86, () => U.rect(x, 4, wc, 25, '#120d1a'));
    U.img(G.R.Chars.sheet(o.look), 0, 0, 16, 24, x + 1, 5);
    const w = wc - 21;
    U.text(U.fit(o.n, w), x + 19, 5, o.c); U.bar(x + 19, 16, w, 6, o.hp, o.max, o.hp / o.max < 0.3 ? '#e43b44' : '#63c74d');
    if (o.mp != null) U.bar(x + 19, 22, w, 5, o.mp, o.mm, o.mc); else if (o.luta) G.Icons.draw('swords', x + wc - 12, 18);
    if (o.av) K.selo(x + wc - 8, 3);
    if (vivo && U.click(x, 4, wc, 25)) o.toca();
    x += wc + 2;
  };
  for (const c of mem) { const s = fichaCel(c), m = s.resKind === 'mana'; cartao({ look: c.look, n: c.name, c: c.ko ? C.bad : C.ink, hp: c.hp, max: s.maxHp, mp: m ? c.mp : null, mm: s.maxRes, mc: m && G.D.RES[s.resId].c, av: aviso(c), toca: () => { MNabre = c.id; Cel.quer = 'char'; } }); }
  for (const g of grupo) { const p = Mu().gente.get(g.pid); cartao({ look: (p && p.look) || G.st.hero.look, n: g.n, c: g.hp > 0 ? G.On.COR.grupo : C.bad, hp: g.hp, max: g.max, luta: g.lutando, toca: () => { Cel.quer = 'on'; } }); }
  const ouro = fmtGold(st.gold), wo = U.tw(ouro) + 20, lugar = nomeAqui(), wn = Math.min(U.tw(lugar) + 10, (pe ? U.W : larg + 8) - wo - 12 - (linha ? 34 : 0));
  U.alpha(0.8, () => { U.rect(4, 31, wn, 13, '#120d1a'); U.rect(6 + wn, 31, wo, 13, '#120d1a'); });
  U.text(U.fit(lugar, wn - 8), 9, 33, C.gold); G.Icons.draw('coin', 7 + wn, 31); U.text(ouro, 21 + wn, 33, C.gold);
  if (linha) G.On.conexaoCel(8 + wn + wo, 31);
  if (linha && !Mu().convite()) G.On.seta({ toUI, P, x: 4, y: 46, w: Math.min(150, larg), top });

  // ---- missão atual: tocar abre o diário
  const qs = G.S.Quest.active('main').concat(G.S.Quest.active('side'), G.S.Quest.active('guild')), qid = qs[0];
  let topoQ = base;
  if (qid && (pe || !(banner || (linha && (Mu().convite() || G.On.balaoEm(U.W - tira - 2, 34, tira - 2, 38)))))) { // deitado, o nome do lugar, o convite e a fala de alguém aparecem onde fica a missão
    const d = G.D.QUESTS[qid], w = pe ? U.W - 8 : tira - 2, qx = pe ? 4 : U.W - tira - 2, l = G.Font.wrap(G.S.Quest.stageText(qid), w - 23), n = Math.min(l.length, pe ? 2 : 3), h = n * 11 + 5, y = pe ? base - h - 4 : 34;
    if (n < l.length) l[n - 1] = U.fit(l[n - 1] + '…………', w - 23);
    U.alpha(0.8, () => U.rect(qx, y, w, h, '#120d1a')); U.rect(qx, y, 2, h, d.type === 'main' ? C.gold : d.type === 'guild' ? C.blue : C.ink2);
    G.Icons.draw('quest', qx + 5, y + Math.floor((h - 12) / 2)); for (let i = 0; i < n; i++) U.text(l[i], qx + 20, y + 4 + i * 11, C.ink2);
    if (vivo && U.click(qx, y, w, h)) Cel.quer = 'diary';
    topoQ = pe ? y : base;
  }
  EX.fundoCel = topoQ;
  faixaCel(U);

  // ---- controles
  const pontos = mem.some(aviso), tB = [['menu', 'menu', 'Menu', pontos], ['inv', 'bag', 'Bolsa'], ['map', 'map', 'Mapa'], ['diary', 'quest', 'Missões']].concat(linha ? [['on', 'party', 'Grupo', !!Mu().convite()], ['fala', 'fala', 'Chat']] : []);
  if (pe) { U.rect(0, base, U.W, deck, '#1a1423'); U.rect(0, base, U.W, 1, C.edge); U.rect(0, base + 1, U.W, 1, C.edge2); U.rect(0, base + 29, U.W, 1, '#0f0b14'); U.rect(0, base + 30, U.W, 1, '#2b2238'); }
  const bx0 = pe ? 3 : U.W - tira - 2, by0 = pe ? base + 3 : 4, bw = pe ? (U.W - 6) / tB.length : 37;
  if (top || !pe) tB.forEach(([id, ic, n, av], i) => {
    const X = Math.round(bx0 + bw * i), w = Math.round(bx0 + bw * (i + 1)) - X - 1;
    if (id === 'fala') { K.icone(X, by0, w, 25, ic, n, { sel: G.TextField.id === 'fala', fundo: true }); if (vivo) Cel.poeDireto({ x: X, y: by0, w, h: 25, fn: G.On.abreFala }); return; }
    if (K.icone(X, by0, w, 25, ic, n, { aviso: av, sel: Cel.quer === id }) && vivo) Cel.quer = id;
  });
  if (!top) return;
  const alto = pe ? deck - 32 : 0, r = pe ? Math.min(48, (alto >> 1) - 3) : 44, jy = pe ? base + 31 + (alto >> 1) : U.H - r - 10, jx = r + (pe ? 9 : 14);
  K.direcional(jx, jy, r, pe ? { x: 0, y: base + 30, w: Math.round(U.W * 0.48), h: deck - 30 } : { x: 0, y: 74, w: Math.round(U.W * 0.36), h: U.H - 74 }, pe ? 1 : 0.6);
  const rA = 28, rB = 23, ax = U.W - rA - (pe ? 8 : 16), ay = pe ? base + 34 + rA : U.H - rA - 34, lx = ax - rA - rB - 5, ly = pe ? U.H - rB - 7 : U.H - rB - 12;
  K.redondo({ k: 'acao', x: ax, y: ay, r: rA, cor: 'acao', vivo: !!ac, a: pe ? 1 : 0.88, tecla: 'KeyE', ic: ac ? ac[1] : 'palm', t: ac ? ac[0] : 'Agir' });
  K.redondo({ k: 'luta', x: lx, y: ly, r: rB, cor: 'luta', vivo: !!en, a: pe ? 1 : 0.88, tecla: 'KeyF', ic: 'swords', t: en && en.luta ? 'Ajudar' : 'Lutar' });
  // primeiros passos
  if (vivo && st.stats.steps < 12 && !Cel.joy && !falas) { const s = 'Arraste para andar', s2 = 'ou toque no chão', w = Math.max(U.tw(s), U.tw(s2)) + 12, X = pe ? jx - (w >> 1) : jx - (w >> 1), y = pe ? topoQ - 32 : jy - r - 30; U.alpha(0.9, () => U.rect(Math.max(4, X), y, w, 26, '#120d1a')); U.text(s, Math.max(4, X) + w / 2, y + 3, C.gold2, { align: 'center' }); U.text(s2, Math.max(4, X) + w / 2, y + 14, C.ink2, { align: 'center' }); }
  // o que sobrou do toque é no mundo
  if (vivo && U.mpress && !U.consumed && U.my < base && !G.Render.trans) { U.consumed = true; tocaMundo(U.mx, U.my); }
}
let MNabre = null; // personagem que o menu deve mostrar primeiro
EX.menuDe = () => { const v = MNabre; MNabre = null; return v; };
function balaoCel(ic, x, y) { const U = G.UI, q = Math.round(Math.sin(t * 5)); y += q; U.rect(x - 8, y - 16, 17, 15, '#0f0b14'); U.rect(x - 9, y - 15, 19, 13, '#0f0b14'); U.rect(x - 7, y - 15, 15, 13, '#f4ecd8'); U.rect(x - 8, y - 14, 17, 11, '#f4ecd8'); U.rect(x - 2, y - 2, 5, 1, '#f4ecd8'); U.rect(x - 1, y - 1, 3, 1, '#f4ecd8'); U.rect(x, y, 1, 1, '#f4ecd8'); G.Icons.draw(ic, x - 6, y - 14); }
function faixaCel(U) {
  if (banner && (banner.t = (performance.now() - banner.de) / 1000) > 4) banner = null;
  if (!banner) return;
  const a = banner.t < 0.5 ? banner.t / 0.5 : banner.t > 3.2 ? Math.max(0, (4 - banner.t) / 0.8) : 1, l = G.Font.wrap(banner.name, Math.min(200, (U.W - 24) / 2)), h = l.length * 20 + (banner.sub ? 20 : 8), y = Math.round((U.H - G.Cel.painel()) * 0.26), w = Math.min(U.W - 8, Math.max(...l.map((s) => U.tw(s, 2)), U.tw(banner.sub)) + 34), x = Math.round((U.W - w) / 2);
  U.alpha(a * 0.8, () => U.rect(x, y, w, h, '#0f0b14'));
  U.alpha(a, () => { U.rect(x + 8, y, w - 16, 1, U.C.gold); U.rect(x + 8, y + h - 1, w - 16, 1, U.C.gold); l.forEach((s, i) => U.text(s, U.W / 2, y + 5 + i * 20, U.C.gold2, { s: 2, align: 'center' })); if (banner.sub) U.text(banner.sub, U.W / 2, y + h - 15, U.C.ink2, { align: 'center' }); });
}
EX.mapId = () => (M ? M.id : null);
EX.mapa = () => M;
EX.ents = () => ents;
EX.lugar = () => aq;
EX.nome = nomeAqui;
EX.player = () => P;
} // fim do escopo

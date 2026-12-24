// =====================================================================
//  ELDORIA · cena de batalha — anima os eventos do combate e recebe as
//  escolhas do jogador pelo mouse (Atacar, Habilidades, Magias, Itens,
//  Defender, Fugir). WASD não move ninguém aqui.
// =====================================================================
{
const BT = { mouse: 'free' };
G.SC.battle = BT;
const C = () => G.S.Combat;
let B = null, enc = null, bS = 4, bw = 320, bh = 180, wc = null, wx = null, bgc = null, bgKey = '';
let t = 0, evi = 0, evT = 0, pendingInput = false, state = 'play', menu = null, pick = null, result = null;
let rede = null, resinc = false; // batalha em grupo pelo online (28-sys-luta.js); null na história
const Mu = () => G.S.Mundo;
let parts = [], fxs = [], floats = [], log = [], banner = null, flashT = 0, shakeT = 0, hoverU = null, roundBanner = null;
const STD = () => G.D.ST;

// ------------------------------------------------------------ fundo por bioma
function seededRand(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let q = s; q = Math.imul(q ^ (q >>> 15), q | 1); q ^= q + Math.imul(q ^ (q >>> 7), q | 61); return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
const BIOME = {
  village: { sky: ['#5fb4e8', '#b9e3f7'], far: '#5a8f5a', ground: ['#5aa04a', '#4a8a3e', '#7bc25a'], prop: 'tree' },
  field: { sky: ['#4a9de0', '#c4ecff'], far: '#4f8a4f', ground: ['#63b44a', '#4f9a3c', '#8bd060'], prop: 'tree' },
  forest: { sky: ['#1f3a2e', '#3e6b4a'], far: '#1b3326', ground: ['#3e6b3a', '#2f5a32', '#5a8a46'], prop: 'pine', fog: '#a8e05f' },
  ruins: { sky: ['#1d2b3a', '#3a5a64'], far: '#26343f', ground: ['#4a5a52', '#3a4a44', '#6a8a7a'], prop: 'pillar', fog: '#5fd3c7' },
  cave: { sky: ['#120d1a', '#2a2236'], far: '#1a1423', ground: ['#3a3446', '#2b2538', '#4d4560'], prop: 'stalag', fog: '#5fd3c7' },
  mine: { sky: ['#1a120d', '#3a2a22'], far: '#241a14', ground: ['#5e4a3a', '#4a3a2e', '#7a6250'], prop: 'beam' },
  crypt: { sky: ['#0f0b14', '#262b44'], far: '#1a1e30', ground: ['#3a4466', '#2c3450', '#5a6988'], prop: 'pillar' },
  sewer: { sky: ['#141a14', '#2a3426'], far: '#1e261c', ground: ['#3e4a3a', '#2e382c', '#5a6a52'], prop: 'pipe' },
  castle: { sky: ['#3a2a44', '#6b5a7a'], far: '#4a3a54', ground: ['#c9b8a0', '#a8977f', '#e6d8c0'], prop: 'banner' },
  house: { sky: ['#3e2731', '#5e3a28'], far: '#4a2e22', ground: ['#8f563b', '#733e2a', '#b86f50'], prop: 'none' },
  mountain: { sky: ['#6a88b0', '#dfe9f5'], far: '#8a9ab4', ground: ['#e3eaf4', '#c0cbdc', '#ffffff'], prop: 'rock', snow: 1 },
  desert: { sky: ['#5fb4e8', '#fbe3a8'], far: '#d9a860', ground: ['#e8c98a', '#d4b06e', '#c0965a'], prop: 'rock', fog: '#fff3c9' },
  volcano: { sky: ['#1a0608', '#8a2a14'], far: '#3a1210', ground: ['#3a2428', '#2a181c', '#c0492a'], prop: 'stalag', fog: '#f77622' },
  ice: { sky: ['#17304a', '#7ac0e8'], far: '#3a6a92', ground: ['#b9dcf0', '#8fbfe0', '#ffffff'], prop: 'rock', snow: 1 },
  corrupt: { sky: ['#2a0f2e', '#6b2a5a'], far: '#3a1a3a', ground: ['#4a3a44', '#3a2a36', '#6a4a5a'], prop: 'dead', fog: '#b55088' },
  void: { sky: ['#07040c', '#2b1636'], far: '#1a0f24', ground: ['#2b1636', '#1f1028', '#4a2a5a'], prop: 'float', fog: '#8a4bd1' },
};
function buildBg() {
  const bi = BIOME[enc.biome] || BIOME.field;
  const key = enc.biome + bw + 'x' + bh + (campoH ? 'p' : '');
  if (bgKey === key && bgc) return;
  bgKey = key;
  const { c, x } = G.R.mkCanvas(bw, bh);
  const rnd = seededRand(bw * 7 + bh + (enc.biome || '').length * 131);
  const hz = Math.round(bh * (campoH ? 0.37 : 0.46)); // no celular em pé o campo é mais alto que largo: mais chão
  const g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, bi.sky[0]); g.addColorStop(1, bi.sky[1]);
  x.fillStyle = g; x.fillRect(0, 0, bw, hz);
  if (enc.biome === 'corrupt' || enc.biome === 'void') { for (let i = 0; i < 60; i++) { x.fillStyle = rnd() < 0.5 ? '#d68ee8' : '#8a4bd1'; x.fillRect(Math.floor(rnd() * bw), Math.floor(rnd() * hz * 0.8), 1, 1); } }
  if (enc.biome === 'mountain' || enc.biome === 'field' || enc.biome === 'village') { x.fillStyle = 'rgba(255,255,255,0.75)'; for (let i = 0; i < 5; i++) { const cx = rnd() * bw, cy = rnd() * hz * 0.5; x.fillRect(cx, cy, 18 + rnd() * 20, 4); x.fillRect(cx + 4, cy - 3, 12, 3); } }
  // silhuetas distantes
  x.fillStyle = bi.far;
  for (let X = 0; X < bw; X++) { const h = 10 + Math.sin(X * 0.05 + 1) * 6 + Math.sin(X * 0.13) * 4 + rnd() * 2; x.fillRect(X, hz - h, 1, h + 1); }
  x.fillStyle = G.R.shade(bi.far, -0.2);
  for (let X = 0; X < bw; X++) { const h = 4 + Math.sin(X * 0.09 + 3) * 3; x.fillRect(X, hz - h, 1, h + 1); }
  // chão
  const gg = x.createLinearGradient(0, hz, 0, bh); gg.addColorStop(0, bi.ground[1]); gg.addColorStop(1, bi.ground[0]);
  x.fillStyle = gg; x.fillRect(0, hz, bw, bh - hz);
  for (let i = 0; i < bw * 0.9; i++) { x.fillStyle = rnd() < 0.5 ? bi.ground[2] : G.R.shade(bi.ground[0], -0.15); const yy = hz + Math.floor(rnd() * (bh - hz)); x.fillRect(Math.floor(rnd() * bw), yy, 1 + Math.floor(rnd() * 2), 1); }
  // adereços nas bordas
  const prop = (px, py, k) => {
    const S = (cl, a, b, w, h) => { x.fillStyle = cl; x.fillRect(Math.round(a), Math.round(b), w, h); };
    if (k === 'tree' || k === 'pine') { S('#3e2731', px - 2, py - 18, 4, 18); const cl = k === 'pine' ? '#265c42' : '#3e8948'; for (let j = 0; j < 4; j++) S(j % 2 ? G.R.shade(cl, 0.15) : cl, px - 10 + j, py - 40 + j * 6, 20 - j * 2, 10); }
    else if (k === 'dead') { S('#2b1636', px - 2, py - 30, 3, 30); S('#2b1636', px - 9, py - 26, 8, 2); S('#2b1636', px + 1, py - 20, 8, 2); }
    else if (k === 'pillar') { S('#5a6988', px - 5, py - 46, 10, 46); S('#8b9bb4', px - 4, py - 46, 2, 46); S('#3a4466', px - 7, py - 48, 14, 4); S('#3a4466', px - 7, py - 3, 14, 3); }
    else if (k === 'stalag') { S('#4d4560', px - 4, 0, 8, 22); S('#4d4560', px - 2, 22, 4, 8); S('#2ce8f5', px + 8, py - 8, 3, 7); }
    else if (k === 'beam') { S('#5e3a28', px - 3, py - 60, 6, 60); S('#5e3a28', px - 16, py - 62, 32, 5); }
    else if (k === 'pipe') { S('#3a4466', px - 6, py - 30, 12, 30); S('#5a6988', px - 5, py - 30, 3, 30); S('#5a8a46', px - 12, py - 2, 24, 3); }
    else if (k === 'banner') { S('#3e2731', px - 1, py - 56, 2, 56); S('#a22633', px + 1, py - 54, 12, 22); S('#feae34', px + 5, py - 46, 4, 4); }
    else if (k === 'rock') { S('#8b9bb4', px - 9, py - 9, 18, 9); S('#c0cbdc', px - 6, py - 12, 10, 4); }
    else if (k === 'float') { S('#2b1636', px - 8, py - 70, 16, 6); S('#4a2a5a', px - 6, py - 64, 12, 3); }
  };
  if (bi.prop !== 'none') { prop(bw * 0.05, hz + 14, bi.prop); prop(bw * 0.95, hz + 12, bi.prop); prop(bw * 0.5, hz + 6, bi.prop); }
  if (enc.biome === 'house') { x.fillStyle = '#3e2731'; for (let X = 0; X < bw; X += 24) x.fillRect(X, 0, 2, hz); }
  bgc = c;
}
// ------------------------------------------------------------ posições
const ENEMY_POS = [
  [[0.27, 0.78]],
  [[0.31, 0.68], [0.18, 0.86]],
  [[0.32, 0.63], [0.18, 0.76], [0.32, 0.9]],
  [[0.33, 0.62], [0.2, 0.7], [0.33, 0.8], [0.2, 0.9]],
  [[0.35, 0.6], [0.22, 0.66], [0.09, 0.74], [0.35, 0.82], [0.22, 0.9]],
  [[0.35, 0.6], [0.22, 0.66], [0.09, 0.73], [0.35, 0.81], [0.22, 0.88], [0.09, 0.95]],
];
// a faixa de baixo da tela fica para os menus: as posições verticais são comprimidas
let ach = 0.64;
const fy = (y) => 0.5 + (y - 0.6) * ach;
// celular em pé: inimigos em duas colunas à esquerda, o grupo em duas à direita, usando a altura toda
const POS_PE = [[[0.3, 0.76]], [[0.36, 0.62], [0.2, 0.86]], [[0.38, 0.56], [0.15, 0.7], [0.38, 0.86]], [[0.39, 0.54], [0.14, 0.62], [0.39, 0.78], [0.14, 0.88]], [[0.4, 0.52], [0.14, 0.58], [0.4, 0.7], [0.14, 0.78], [0.37, 0.92]], [[0.4, 0.52], [0.14, 0.57], [0.4, 0.69], [0.14, 0.75], [0.4, 0.87], [0.14, 0.94]]];
let campoH = 0; // celular em pé: altura do campo na tela (o resto é o painel); 0 quando o campo ocupa a tela toda
// celular deitado: sobra largura e falta altura. Os inimigos se espalham para os lados em duas fileiras, sempre acima do painel de comandos
const POS_DEITADO = [[0.27], [0.36, 0.17], [0.41, 0.26, 0.11], [0.44, 0.32, 0.2, 0.08], [0.46, 0.36, 0.26, 0.16, 0.06], [0.47, 0.385, 0.3, 0.215, 0.13, 0.045]];
function layoutDeitado() {
  const de = (f) => B.units.filter(f), foes = de((u) => u.side === 'E'), n = Math.min(6, Math.max(1, foes.length)), poe = (u, x, y) => { u.bx = Math.round(x * bw); u.by = Math.round(y * bh); };
  const baixo = clamp((G.UI.H - altBotao() * 2 - 25) / G.UI.H, 0.56, 0.7), alto = baixo - 0.1;
  foes.forEach((u, i) => { const x = POS_DEITADO[n - 1][i]; poe(u, x === undefined ? 0.1 + (i % 3) * 0.16 : x, n === 1 || i % 2 ? baixo : alto); });
  de((u) => u.side === 'P' && u.kind === 'hero').forEach((u, i) => poe(u, [0.7, 0.81, 0.74, 0.86][i % 4], [0.51, 0.55, 0.67, 0.71][i % 4]));
  de((u) => u.side === 'P' && u.kind !== 'hero').forEach((u, i) => poe(u, 0.6 - (i % 2) * 0.05, 0.56 + i * 0.13));
}
function layoutPe() {
  const de = (f) => B.units.filter(f), foes = de((u) => u.side === 'E'), n = Math.min(6, Math.max(1, foes.length));
  const poe = (u, x, y) => { u.bx = Math.round(x * bw); u.by = Math.round(y * bh); };
  foes.forEach((u, i) => { const p = POS_PE[n - 1][Math.min(i, n - 1)] || [0.14 + (i % 2) * 0.26, 0.95]; poe(u, p[0], p[1]); });
  de((u) => u.side === 'P' && u.kind === 'hero').forEach((u, i) => poe(u, 0.7 + (i % 2) * 0.17, 0.57 + i * 0.12));
  de((u) => u.side === 'P' && u.kind !== 'hero').forEach((u, i) => poe(u, 0.56, 0.68 + i * 0.15));
}
function layout() {
  if (campoH) { layoutPe(); return; }
  if (G.UI.toque) { layoutDeitado(); return; }
  ach = clamp(((G.UI.H - 104) / G.UI.H - 0.5) / 0.3, 0.3, 0.64); // em telas baixas, um pouco mais: os pés ficam acima dos menus
  const foes = B.units.filter((u) => u.side === 'E');
  const n = Math.min(6, Math.max(1, foes.length));
  foes.forEach((u, i) => { const P = ENEMY_POS[n - 1][Math.min(i, n - 1)] || [0.1 + (i % 3) * 0.12, 0.6 + Math.floor(i / 3) * 0.15]; u.bx = Math.round(P[0] * bw); u.by = Math.round(fy(P[1]) * bh); });
  const heroes = B.units.filter((u) => u.side === 'P' && u.kind === 'hero');
  heroes.forEach((u, i) => { u.bx = Math.round(bw * (0.73 + (i % 2) * 0.075)); u.by = Math.round(bh * fy(0.6 + i * 0.1)); });
  const pets = B.units.filter((u) => u.side === 'P' && u.kind !== 'hero');
  pets.forEach((u, i) => { u.bx = Math.round(bw * (0.6 - (i % 2) * 0.05)); u.by = Math.round(bh * fy(0.66 + i * 0.11)); });
}
function spriteOf(u) {
  if (u.kind === 'hero') return null;
  return G.R.Mon.get(u.def);
}
function uBox(u) { // caixa do sprite no canvas de batalha
  if (u.kind === 'hero') return { x: u.bx - 8, y: u.by - 24, w: 16, h: 24 };
  const sp = spriteOf(u);
  return { x: u.bx - Math.floor(sp.width / 2), y: u.by - sp.height, w: sp.width, h: sp.height };
}
function toUI(x, y) { const K = G.Render.K; return [Math.round((x * bS) / K), Math.round((y * bS) / K)]; }
// tamanho do campo de batalha (de novo quando a janela muda de tamanho)
let palcoW = 0, palcoH = 0;
function palco() {
  const R = G.Render; palcoW = R.W; palcoH = R.H;
  bS = Math.max(2, Math.round(R.H / 190)); campoH = 0;
  if (G.UI.toque) { const U = G.UI; if (U.H > U.W) campoH = U.H - painelH(); bS = Math.max(1, Math.round(campoH ? Math.min(R.W / 195, (campoH * R.K) / 200) : R.H / 190)); }
  bw = Math.ceil(R.W / bS); bh = Math.ceil((campoH ? campoH * R.K : R.H) / bS);
  const m = G.R.mkCanvas(bw, bh); wc = m.c; wx = m.x;
  bgKey = ''; buildBg();
  if (B) layout();
}
// ------------------------------------------------------------ entrar/sair
BT.enter = function (arg) {
  enc = arg || {};
  B = null; palco();
  rede = enc.rede || null; resinc = false;
  if (rede) {
    B = null; G.inBattle = true;
    rede.aoGastar = (id, n) => { if (n > 0) G.S.Inv.remove(id, 1); else G.S.Inv.add(id, 1); };
  } else { B = C().start(enc, { boss: enc.boss, noFlee: enc.noFlee }); prepara(); }
  t = 0; evi = 0; evT = 0; pendingInput = false; state = 'play'; menu = null; pick = null; result = null;
  parts = []; fxs = []; floats = []; log = []; banner = null; flashT = 0; shakeT = 0; roundBanner = null;
  G.A.music(enc.music || 'batalha');
  addLog(enc.boss ? 'Um inimigo poderoso!' : 'Inimigos à frente!', '#feae34');
};
BT.parada = () => state === 'input'; // a luta espera a escolha da pessoa
BT.vazio = () => !B && !rede;
// como cada um aparece na tela no começo (ou quando a cena volta no meio da luta)
function prepara() {
  for (const u of B.units) { u.dhp = u.hp; u.ghp = u.hp; u.dres = u.res; u.dko = u.ko; u.dbar = null; u.shown = !u.gone; u.fl = 0; u.off = 0; u.alpha = u.ko && u.kind !== 'hero' ? 0 : 1; }
  layout();
}
// online: a batalha pode começar já andando (entrei no meio) ou ser refeita (alguém caiu, a aba dormiu)
function sincroniza(doZero) {
  B = rede.motor.B; rede.novo = false; resinc = false;
  prepara();
  evi = doZero ? 0 : B.ev.length; evT = 0; menu = null; pick = null; state = 'play';
}
const meu = () => (B && rede ? B.units.find((u) => u.kind === 'hero' && u.c.k === rede.k) : null);
// cada um vê a aparência que a pessoa escolheu
function visuais() { for (const u of B.units) if (u.kind === 'hero' && !u.visual) { const L = u.c.k === rede.k ? G.st.hero.look : rede.visual(u.c.k); if (L) { u.look = G.S.Look.clean(L, u.c.cls); u.visual = 1; } } }
BT.exit = function () {
  G.TextField.close();
  if (rede) { rede = null; Mu().fimLuta(); } const m = G.D.MAPS[G.st.world.map]; if (m && G.musicFor) { const mu = G.musicFor(m); if (mu) G.A.music(mu); } };
function addLog(txt, c) { log.push({ txt, c: c || '#c9b896', t: 0 }); if (log.length > 6) log.shift(); }
// ------------------------------------------------------------ efeitos visuais
function P(o) { parts.push(Object.assign({ t: 0, life: 0.6, vx: 0, vy: 0, g: 0, s: 1, c: '#fff' }, o)); }
function burst(x, y, c, n, sp, life) { for (let i = 0; i < (n || 10); i++) { const a = Math.random() * Math.PI * 2, v = (sp || 40) * (0.4 + Math.random()); P({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: Array.isArray(c) ? c[i % c.length] : c, life: life || 0.45, s: Math.random() < 0.3 ? 2 : 1 }); } }
function rise(x, y, c, n, shape) { for (let i = 0; i < (n || 8); i++) P({ x: x + (Math.random() - 0.5) * 14, y: y - Math.random() * 10, vy: -18 - Math.random() * 20, c, life: 0.8, shape, s: shape ? 1 : 1 + (Math.random() < 0.3) }); }
function center(u) { const b = uBox(u); return [b.x + b.w / 2, b.y + b.h / 2]; }
const COL = { fire: ['#f77622', '#feae34', '#e43b44'], ice: ['#2ce8f5', '#c7f6ff', '#ffffff'], bolt: ['#fee761', '#ffffff', '#5fb4e8'], holy: ['#fee761', '#ffffff', '#feae34'], dark: ['#8a4bd1', '#d68ee8', '#2b1636'], nature: ['#63c74d', '#a8e05f', '#3e8948'], blood: ['#e43b44', '#a22633'], magic: ['#5fb4e8', '#c7f6ff', '#2ce8f5'], psy: ['#f39adb', '#d68ee8'], earth: ['#8f563b', '#c28569', '#5e3a28'] };
function playAnim(e) {
  const src = e.u, T = (e.t || []).filter(Boolean), k = e.anim || 'slash';
  const [sx, sy] = src && src.bx != null ? center(src) : [bw / 2, bh / 2];
  const proj = (cols, size, delay, curve) => { for (const u of T) { const [tx, ty] = center(u); fxs.push({ k: 'proj', x0: sx, y0: sy, x1: tx, y1: ty, t: -(delay || 0), dur: 0.28, c: cols, s: size || 3, curve, onEnd: () => burst(tx, ty, cols, 12, 45) }); } };
  const beam = (cols) => { for (const u of T) { const [tx, ty] = center(u); fxs.push({ k: 'beam', x: tx, y: ty, t: 0, dur: 0.45, c: cols }); burst(tx, ty, cols, 10, 30); } };
  const bolt = (fromTop) => { for (const u of T) { const [tx, ty] = center(u); fxs.push({ k: 'bolt', x0: fromTop ? tx + 6 : sx, y0: fromTop ? 0 : sy, x1: tx, y1: ty, t: 0, dur: 0.3, c: COL.bolt }); burst(tx, ty, COL.bolt, 10, 50); } flashT = Math.max(flashT, 0.1); };
  const slash = (c, n) => { for (const u of T) { const [tx, ty] = center(u); fxs.push({ k: 'slash', x: tx, y: ty, t: 0, dur: 0.22, c, n: n || 1 }); } };
  const ring = (c) => { for (const u of T) { const [tx, ty] = center(u); fxs.push({ k: 'ring', x: tx, y: ty, t: 0, dur: 0.45, c }); } };
  const self = e.self;
  switch (k) {
    case 'slash': case 'sweep': case 'charge': slash('#ffffff', k === 'sweep' ? 2 : 1); break;
    case 'claw': slash('#e43b44', 3); break;
    case 'heavy': case 'blunt': case 'punch': case 'smite': for (const u of T) { const [tx, ty] = center(u); fxs.push({ k: 'star', x: tx, y: ty, t: 0, dur: 0.25, c: k === 'smite' ? '#fee761' : '#ffffff' }); } if (k === 'smite') beam(COL.holy); shakeT = 0.12; break;
    case 'pierce': case 'arrow': proj(['#c28569', '#ffffff'], 2); break;
    case 'arrows': proj(['#c28569', '#ffffff'], 2, 0); proj(['#c28569', '#ffffff'], 2, 0.08); proj(['#c28569', '#ffffff'], 2, 0.16); break;
    case 'fire': case 'firebolt': proj(COL.fire, 4); break;
    case 'fireball': case 'meteor': case 'breath': for (const u of T) { const [tx, ty] = center(u); burst(tx, ty, COL.fire, 22, 60, 0.6); fxs.push({ k: 'ring', x: tx, y: ty, t: 0, dur: 0.4, c: '#f77622' }); } shakeT = 0.2; flashT = 0.08; break;
    case 'ice': case 'icebolt': proj(COL.ice, 3); break;
    case 'bolt': bolt(false); break;
    case 'thunder': bolt(true); shakeT = 0.15; break;
    case 'holy': case 'radiant': beam(COL.holy); break;
    case 'dark': case 'necro': case 'curse': case 'eldritch': case 'chaos': proj(k === 'chaos' ? ['#f77622', '#2ce8f5', '#fee761', '#d68ee8'] : COL.dark, 4, 0, k === 'eldritch'); break;
    case 'drain': for (const u of T) { const [tx, ty] = center(u); for (let i = 0; i < 10; i++) P({ x: tx, y: ty, vx: (sx - tx) * 1.6 + (Math.random() - 0.5) * 30, vy: (sy - ty) * 1.6 + (Math.random() - 0.5) * 30, c: i % 2 ? '#e43b44' : '#8a4bd1', life: 0.6 }); } break;
    case 'missiles': proj(COL.magic, 2, 0, true); proj(COL.magic, 2, 0.07, true); proj(COL.magic, 2, 0.14, true); break;
    case 'heal': for (const u of T) { const [tx, ty] = center(u); rise(tx, ty + 6, '#63c74d', 10, 'plus'); } break;
    case 'buff': case 'shout': case 'rage': case 'transform': ring(k === 'rage' ? '#e43b44' : k === 'transform' ? '#63c74d' : '#fee761'); for (const u of T) { const [tx, ty] = center(u); rise(tx, ty + 8, k === 'rage' ? '#e43b44' : '#fee761', 8); } break;
    case 'debuff': for (const u of T) { const [tx, ty] = center(u); for (let i = 0; i < 8; i++) P({ x: tx + (Math.random() - 0.5) * 14, y: ty - 10, vy: 22 + Math.random() * 10, c: '#8a4bd1', life: 0.6 }); } break;
    case 'sleep': for (const u of T) { const [tx, ty] = center(u); rise(tx, ty - 6, '#c7f6ff', 3, 'z'); } break;
    case 'charm': for (const u of T) { const [tx, ty] = center(u); rise(tx, ty, '#f39adb', 5, 'heart'); } break;
    case 'note': for (const u of T) { const [tx, ty] = center(u); rise(tx, ty, '#feae34', 5, 'note'); } break;
    case 'psychic': ring('#f39adb'); break;
    case 'root': case 'thorns': case 'web': for (const u of T) { const [tx] = center(u); for (let i = 0; i < 12; i++) P({ x: tx + (Math.random() - 0.5) * 18, y: u.by, vy: -26 - Math.random() * 20, c: k === 'web' ? '#ffffff' : COL.nature[i % 3], life: 0.5 }); } break;
    case 'summon': for (const u of T) { const [tx, ty] = center(u); burst(tx, ty, ['#8b8398', '#f4ecd8'], 16, 30, 0.7); } break;
    case 'quake': shakeT = 0.35; for (const u of T) { for (let i = 0; i < 10; i++) P({ x: u.bx + (Math.random() - 0.5) * 20, y: u.by, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 30, g: 120, c: COL.earth[i % 3], life: 0.6 }); } break;
    default: if (self) ring('#5fb4e8'); else proj(COL.magic, 3); break;
  }
}
function floatText(u, txt, c, big) {
  const [x, y] = center(u);
  floats.push({ x: x + (Math.random() - 0.5) * 6, y: uBox(u).y - 2, txt, c, big, t: 0 });
}
// ------------------------------------------------------------ reprodução dos eventos
const DUR = { round: 0.45, turn: 0.18, act: 0.5, anim: 0.38, dmg: 0.26, crit: 0.1, miss: 0.28, heal: 0.24, res: 0, status: 0.16, barrier: 0.18, death: 0.45, revive: 0.4, summon: 0.45, msg: 0.55, phase: 1.3, ajuda: 1.7, flee: 0.6 };
function playEvent(e) {
  const u = e.t && e.t.bx != null ? e.t : e.u;
  switch (e.k) {
    case 'round': roundBanner = { n: e.n, t: 0 }; break;
    case 'turn': for (const x of B.units) x.active = false; if (e.u) e.u.active = true; break;
    case 'act': banner = { txt: e.u.name + (e.basic ? '' : ' — ' + e.name), t: 0, side: e.u.side, ic: e.ic }; if (!e.basic) addLog(e.u.name + ': ' + e.name, e.u.side === 'P' ? '#f4ecd8' : '#e4a672'); e.u.off = e.u.side === 'P' ? -8 : 8; break;
    case 'anim': playAnim(e); if (e.sfx) G.A.sfx(e.sfx); break;
    case 'dmg': {
      const tt = e.t; tt.dhp = e.hp; tt.dbar = e.bar; tt.fl = 0.22;
      if (e.amt > 0 || !e.absorbed) floatText(tt, String(e.amt) + (e.crit ? '!' : ''), e.crit ? '#fee761' : G.D.DMG[e.type] && !G.D.DMG[e.type].phys ? G.D.DMG[e.type].c : '#ffffff', e.crit);
      if (e.absorbed) floatText(tt, '(' + e.absorbed + ')', '#5fb4e8');
      G.A.sfx(e.crit ? 'crit' : 'hit');
      if (e.crit || e.amt > tt.maxHp * 0.25) shakeT = Math.max(shakeT, 0.12);
      break;
    }
    case 'crit': flashT = 0.06; break;
    case 'miss': floatText(e.t, e.txt || 'Errou', '#c0cbdc'); G.A.sfx('miss'); break;
    case 'heal': e.t.dhp = e.hp; if (e.amt > 0) { floatText(e.t, '+' + e.amt, '#63c74d'); G.A.sfx('heal'); } break;
    case 'res': e.t.dres = e.res; break;
    case 'status': { const D = STD()[e.st]; if (!D || e.st === 'barreira') break; floatText(e.t, (e.on ? '' : 'fim: ') + D.n, e.on ? (D.neg ? '#d68ee8' : '#5fd3c7') : '#8b8398'); if (e.on) G.A.sfx(D.neg ? 'debuff' : 'buff'); break; }
    case 'barrier': e.t.dbar = e.val; if (!e.silent) floatText(e.t, 'Barreira ' + e.amt, '#5fb4e8'); break;
    case 'death': e.t.dko = true; G.A.sfx('death'); burst(...center(e.t), ['#8b8398', '#f4ecd8'], 14, 30, 0.7); addLog(e.t.name + (e.t.side === 'P' ? ' caiu!' : ' caiu.'), e.t.side === 'P' ? '#e43b44' : '#8b8398'); break;
    case 'revive': e.t.dko = false; e.t.dhp = e.hp; e.t.alpha = 1; rise(...center(e.t), '#fee761', 12); break;
    case 'summon': e.u.shown = true; e.u.dhp = e.u.hp; e.u.dres = e.u.res; e.u.alpha = 1; layout(); burst(...center(e.u), ['#8b8398', '#f4ecd8'], 16, 30, 0.7); addLog(e.u.name + ' surge!', '#feae34'); break;
    case 'msg': addLog(e.txt, e.c); break;
    case 'phase': banner = { txt: e.txt, t: 0, side: 'E', big: 1 }; shakeT = 0.4; flashT = 0.12; G.A.sfx('dark'); break; // a faixa já conta; repetir na lista cobria o chefe
    case 'ajuda': banner = { txt: e.txt, t: 0, side: 'P', big: 1, dur: 3 }; flashT = 0.1; G.A.sfx('holy'); addLog(e.nome || 'Ajuda', '#fee761'); break;
    case 'join': { const n = e.u; n.dhp = n.ghp = n.hp; n.dres = n.res; n.dko = n.ko; n.shown = true; n.alpha = 1; n.fl = 0; n.off = 24; layout(); addLog(n.name + ' entra na luta!', '#5fb4e8'); G.A.sfx('buff'); rise(...center(n), '#5fb4e8', 10); break; }
    case 'flee': if (e.u) { if (e.u.shown) { e.u.shown = false; burst(...center(e.u), ['#8b8398', '#f4ecd8'], 12, 30, 0.6); if (e.u.kind === 'hero') { addLog(e.u.name + ' saiu da luta.', '#c9b896'); G.A.sfx('flee'); } layout(); } break; }
      addLog(e.ok ? 'Vocês fugiram!' : 'A fuga falhou!', e.ok ? '#63c74d' : '#e43b44'); G.A.sfx(e.ok ? 'flee' : 'error'); break;
  }
  void u;
}
// online: em grupo tudo anda um pouco mais rápido (tem gente esperando a vez) e corre quando os outros já estão adiante
function speed() { const v = (G.settings.battleSpeed || 1) * (!rede && G.Cel.on && G.Cel.dedo ? 2.5 : 1); return rede ? v * (B.units.some((u) => u.kind === 'hero' && u.c.k !== rede.k) ? 1.25 : 1) * (1 + Math.min(4, rede.atraso()) + clamp((B.ev.length - evi - 14) * 0.05, 0, 1)) : v; }
function stepPlay(dt) {
  evT -= dt * speed();
  while (evT <= 0) {
    if (evi >= B.ev.length) return true;
    const e = B.ev[evi++];
    playEvent(e);
    evT += DUR[e.k] != null ? DUR[e.k] : 0.2;
    if (e.k === 'act') for (const x of B.units) if (x !== e.u) x.off = 0;
  }
  return false;
}
// online: um passo da batalha do grupo
function pumpRede() {
  if (rede.erro) { fimRede(); return; }
  if (B && resinc) { sincroniza(); return; }
  const r = rede.passo();
  if (!rede.motor || !rede.motor.B || rede.k < 0) { state = 'outro'; if (rede.erro) fimRede(); return; }
  if (!B) { if (!Mu().lutaCerta()) { rede.erro = 'Esta luta não é a que você estava vendo.'; fimRede(); return; } sincroniza(rede.log.length <= 1 || rede.souDono()); return; }
  if (rede.novo || B !== rede.motor.B) { sincroniza(); return; }
  if (r === 'fim' || rede.acabou()) { if (evi < B.ev.length) { state = 'play'; menu = null; pick = null; return; } fimRede(); return; }
  if (r === 'anim') { if (state === 'input') { menu = null; pick = null; } state = 'play'; return; }
  if (r === 'minha' && !rede.esperando() && !Mu().segura()) { if (state !== 'input') { openInput(); G.A.sfx('confirm'); } return; }
  if (state === 'input') { menu = null; pick = null; }
  state = 'outro'; for (const x of B.units) { x.active = x === B.cur; if (x !== B.cur) x.off = 0; }
}
// aba escondida: a batalha anda sem desenhar, para ninguém ficar esperando
BT.segue = function () {
  if (!rede || state === 'result') return;
  for (let i = 0; i < 80; i++) {
    if (rede.erro) { fimRede(); return; }
    const r = rede.passo();
    if (rede.motor && rede.motor.B && rede.k >= 0) { if (!B) sincroniza(); B = rede.motor.B; resinc = true; }
    if (r === 'fim' || (B && rede.acabou())) { if (B) { sincroniza(); fimRede(); } return; }
    if (r !== 'anim') return;
  }
};
function pump() {
  if (rede) { pumpRede(); return; }
  if (B.over) { finish(); return; }
  if (pendingInput && B.cur) { openInput(); return; }
  const r = C().next();
  if (r === 'input') pendingInput = true;
  state = 'play';
}
function openInput() { state = 'input'; menu = { tab: null }; pick = null; for (const x of B.units) x.active = x === B.cur; for (const x of B.units) x.off = 0; }
function doAct(a) {
  if (rede) {
    const r = rede.age(a);
    if (!r.ok) { G.A.sfx('error'); G.notify(r.why || 'Não foi possível.', '#e43b44'); return; }
    state = r.ja ? 'play' : 'outro'; menu = null; pick = null;
    return;
  }
  const r = C().act(a);
  if (!r.ok) { G.A.sfx('error'); G.notify(r.why || 'Não foi possível.', '#e43b44'); return; }
  pendingInput = !!r.cont;
  state = 'play'; menu = null; pick = null;
}
// ------------------------------------------------------------ fim
const mostraItem = (g, antes) => ({ name: (antes || '') + G.S.Items.name(g), c: G.S.Items.color(g), ic: G.S.Items.base(g).ic, tip: G.S.Items.tipLines(g) });
// põe os espólios na mochila e devolve a lista para mostrar
function pega(items) {
  const got = [];
  for (const it of items) {
    if (it.gen) { const g = G.S.Items.gen(it.lvl, { rarity: it.rarity, boost: it.boost }); G.S.Inv.addItem(g, false); got.push(mostraItem(g)); }
    else if (G.D.ITEMS[it.id]) { G.S.Inv.add(it.id, it.n || 1); G.emit('item', it.id); got.push({ name: G.D.ITEMS[it.id].n + (it.n > 1 ? ' ×' + it.n : ''), c: '#f4ecd8', ic: G.D.ITEMS[it.id].ic }); }
  }
  return got;
}
// online: cada pessoa recebe a própria recompensa; vida e mana voltam para o personagem dela
function fimRede() {
  if (result) return;
  state = 'result'; menu = null; pick = null;
  const res = rede.erro ? 'erro' : rede.resultado(), u = meu(), h = G.st.hero, S = G.st.stats, mapa = G.st.world.map;
  const L = Mu().luta;
  G.inBattle = false;
  if (u) { h.hp = clamp(Math.round(u.hp), 0, u.maxHp); h.ko = !u.alive(); if (u.resKind === 'mana') h.mp = u.res; }
  if (res === 'win') {
    const rw = C().rewards(u.id);
    G.S.Party.afterBattle(); S.wins++; S.battles++;
    for (const k of B.kills) { S.kills++; G.S.Quest.onKill(k.def.id, k.tags); }
    G.S.Inv.gold(rw.gold, false);
    const got = pega(rw.items), premio = L ? G.S.Online.venceu(mapa, L.s) : null;
    if (premio) { G.S.Inv.addItem(premio, false); got.unshift(mostraItem(premio, 'Prêmio do dia: ')); }
    const xp = G.S.Online.xpJusto(rw.xp, Math.max(1, ...B.kills.map((k) => k.lvl || 1)));
    result = { kind: 'win', xp, gold: rw.gold, items: got, ups: G.S.Party.giveXP(xp, false), esc: false, menos: xp < rw.xp };
    G.A.stopMusic(); G.A.sfx('victory');
  } else if (res === 'lose') {
    S.deaths++; S.battles++;
    result = { kind: 'caiu', perde: G.S.Online.derrota() };
    G.A.stopMusic(); G.A.sfx('defeat');
  } else {
    G.S.Party.afterBattle(); if (res === 'fled') S.battles++;
    result = res === 'fled' ? { kind: 'fled', t: 0 } : { kind: 'erro', txt: rede.erro || 'A luta foi interrompida.' };
  }
  Mu().fimLuta(); Mu().publicaMortos();
  G.S.Save.auto(true);
}
// herói caído que não quer esperar o fim
function abandona() { const p = rede; if (!p || result) return; state = 'result'; G.inBattle = false; G.st.stats.deaths++; result = { kind: 'caiu', perde: G.S.Online.derrota() }; G.A.stopMusic(); G.A.sfx('defeat'); Mu().fimLuta(); p.canal.sair(); G.S.Save.auto(true); }
function finish() {
  if (result) return;
  state = 'result';
  const over = B.over;
  if (over === 'victory') {
    const rw = C().rewards();
    C().writeBack();
    G.S.Party.afterBattle();
    for (const k of B.kills) { G.st.stats.kills++; G.S.Quest.onKill(k.def.id, k.tags); }
    G.S.Inv.gold(rw.gold, false);
    const got = pega(rw.items);
    const before = G.S.Party.all().map((c) => [c, c.lvl]);
    const ups = G.S.Party.giveXP(rw.xp, false);
    G.st.stats.wins++; G.st.stats.battles++;
    result = { kind: 'win', xp: rw.xp, gold: rw.gold, items: got, ups, esc: B.scripted === 'endAt', before };
    G.A.stopMusic(); G.A.sfx('victory');
  } else if (over === 'fled') {
    C().writeBack(); G.S.Party.afterBattle(); G.st.stats.battles++;
    result = { kind: 'fled', t: 0 };
  } else {
    C().writeBack(); G.st.stats.deaths++; G.st.stats.battles++;
    G.A.stopMusic(); G.A.sfx('defeat');
    result = { kind: enc.canLose ? 'lostok' : 'lose' };
  }
}
function leave(val) {
  G.inBattle = false;
  G.Render.startTrans('fade', 0.5, () => {
    if (val === 'gameover') { G.scene.replace(G.SC.gameover); return; }
    if (val === 'lose' && !rede) { for (const c of G.S.Party.all()) { if (c.ko || c.hp <= 0) { c.ko = false; c.hp = 1; } } }
    G.scene.pop(val);
  });
}
// ------------------------------------------------------------ atualização
BT.escolhendo = () => state === 'input' && !!(pick || (menu && menu.tab)); // há algo para o "voltar" fechar
BT.update = function (dt) {
  t += dt;
  for (const p of parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }
  parts = parts.filter((p) => p.t < p.life);
  for (const f of fxs) { f.t += dt; if (f.t >= f.dur && !f.done) { f.done = true; f.onEnd && f.onEnd(); } }
  fxs = fxs.filter((f) => !f.done);
  for (const f of floats) f.t += dt;
  floats = floats.filter((f) => f.t < 1.1);
  for (const l of log) l.t += dt;
  if (rede && G.Input.p('Enter')) G.On.abreFala();
  if (!B) { if (!G.Render.trans && state !== 'result') pumpRede(); if (!B) return; }
  if (rede && state !== 'result') visuais();
  for (const u of B.units) {
    if (u.fl > 0) u.fl -= dt;
    u.ghp = u.ghp > u.dhp ? Math.max(u.dhp, u.ghp - u.maxHp * dt * 0.8) : u.dhp;
    if (u.dko && u.kind !== 'hero') u.alpha = Math.max(0, u.alpha - dt * 2.2);
    if (u.off) u.off = approach(u.off, 0, dt * 30);
  }
  if (banner) { banner.t += dt; if (banner.t > durBanner(banner)) banner = null; }
  if (roundBanner) { roundBanner.t += dt; if (roundBanner.t > 1) roundBanner = null; }
  if (flashT > 0) flashT -= dt;
  if (shakeT > 0) shakeT -= dt;
  if (G.Render.trans) return;
  if (rede && state !== 'result' && resinc) sincroniza();
  if (state === 'play') { if (stepPlay(dt)) pump(); }
  else if (state === 'outro') { if (B && evi < B.ev.length) state = 'play'; else pumpRede(); } // o que os outros fizeram aparece na hora
  else if (state === 'input') {
    if (rede) { pumpRede(); if (state !== 'input') return; if (evi < B.ev.length) stepPlay(dt); } // alguém entrou ou saiu enquanto eu escolhia: mostra sem fechar o menu
    if (G.Input.p('Escape') || G.UI.rpress) { if (pick) { pick = null; G.A.sfx('cancel'); } else if (menu && menu.tab) { menu.tab = null; G.A.sfx('cancel'); } }
  } else if (state === 'result' && result && result.kind === 'fled') { result.t += dt; if (result.t > 0.8) { result = { kind: 'done' }; leave('fled'); } }
};
// ------------------------------------------------------------ desenho do campo
function drawUnit(u) {
  if (!u.shown) return;
  const x = wx;
  const bob = u.dko ? 0 : Math.round(Math.sin(t * 2.4 + u.bx * 0.13) * 0.8);
  const sx = u.bx + Math.round(u.off || 0), sy = u.by;
  x.globalAlpha = u.alpha;
  x.fillStyle = 'rgba(10,7,16,0.3)';
  const bw2 = u.kind === 'hero' ? 12 : Math.min(40, Math.max(10, uBox(u).w * 0.7));
  x.fillRect(Math.round(sx - bw2 / 2), sy - 1, Math.round(bw2), 3);
  if (u.kind === 'hero') {
    const sh = G.R.Chars.sheet(u.look);
    if (u.dko) { x.save(); x.translate(sx, sy - 3); x.rotate(-Math.PI / 2); x.drawImage(sh, 0, 24, 16, 24, -12, -8, 16, 24); x.restore(); }
    else {
      const col = u.active && state === 'input' ? 1 + (Math.floor(t * 4) % 2) : 0;
      x.drawImage(sh, col * 16, 24, 16, 24, sx - 8, sy - 24 + bob, 16, 24);
      if (u.fl > 0) { x.globalAlpha = Math.min(1, u.fl * 5); x.drawImage(G.R.Mon.flash(frameCanvas(u)), sx - 8, sy - 24 + bob); x.globalAlpha = u.alpha; }
    }
  } else {
    const sp = spriteOf(u);
    const X = sx - Math.floor(sp.width / 2), Y = sy - sp.height + (u.dko ? 0 : bob);
    const shake = u.fl > 0 ? Math.round((Math.random() - 0.5) * 3) : 0;
    x.drawImage(sp, X + shake, Y);
    if (u.fl > 0) { x.globalAlpha = Math.min(1, u.fl * 5) * u.alpha; x.drawImage(G.R.Mon.flash(sp), X + shake, Y); }
  }
  x.globalAlpha = 1;
  // marcas de status visíveis no corpo
  if (!u.dko && u.st.some((s) => s.id === 'barreira' && s.dur > 0 && s.val > 0)) { const b = uBox(u); x.globalAlpha = 0.35 + Math.sin(t * 4) * 0.1; x.strokeStyle = '#5fb4e8'; x.strokeRect(b.x - 1.5, b.y - 1.5, b.w + 3, b.h + 3); x.globalAlpha = 1; }
}
const fcache = new Map();
G.R.aoPerder(() => { fcache.clear(); bgKey = ''; palcoW = 0; });
function frameCanvas(u) { const key = JSON.stringify(u.look); if (fcache.has(key)) return fcache.get(key); const { c, x } = G.R.mkCanvas(16, 24); x.drawImage(G.R.Chars.sheet(u.look), 0, 24, 16, 24, 0, 0, 16, 24); fcache.set(key, c); return c; }
function drawShape(x, p) {
  const X = Math.round(p.x), Y = Math.round(p.y);
  x.fillStyle = p.c;
  if (p.shape === 'plus') { x.fillRect(X - 1, Y, 3, 1); x.fillRect(X, Y - 1, 1, 3); }
  else if (p.shape === 'heart') { x.fillRect(X - 1, Y, 1, 1); x.fillRect(X + 1, Y, 1, 1); x.fillRect(X - 1, Y + 1, 3, 1); x.fillRect(X, Y + 2, 1, 1); }
  else if (p.shape === 'note') { x.fillRect(X, Y - 3, 1, 4); x.fillRect(X - 1, Y, 2, 2); x.fillRect(X + 1, Y - 3, 2, 1); }
  else if (p.shape === 'z') { x.fillRect(X - 1, Y - 1, 3, 1); x.fillRect(X, Y, 1, 1); x.fillRect(X - 1, Y + 1, 3, 1); }
  else x.fillRect(X, Y, p.s, p.s);
}
function drawFx(x) {
  for (const f of fxs) {
    if (f.t < 0) continue;
    const p = clamp(f.t / f.dur, 0, 1);
    if (f.k === 'proj') {
      const cx = lerp(f.x0, f.x1, p), cy = lerp(f.y0, f.y1, p) - (f.curve ? Math.sin(p * Math.PI) * 14 : 0);
      x.fillStyle = f.c[0]; x.fillRect(Math.round(cx - f.s / 2), Math.round(cy - f.s / 2), f.s, f.s);
      x.fillStyle = f.c[1] || '#fff'; x.fillRect(Math.round(cx - 0.5), Math.round(cy - 0.5), 1, 1);
      if (Math.random() < 0.8) P({ x: cx, y: cy, c: f.c[Math.floor(Math.random() * f.c.length)], life: 0.25 });
    } else if (f.k === 'beam') {
      const w = Math.round(8 * (1 - Math.abs(p - 0.5) * 1.6));
      if (w > 0) { x.globalAlpha = 0.85; x.fillStyle = f.c[0]; x.fillRect(Math.round(f.x - w / 2), 0, w, Math.round(f.y + 8)); x.fillStyle = f.c[1]; x.fillRect(Math.round(f.x - w / 4), 0, Math.max(1, Math.round(w / 2)), Math.round(f.y + 8)); x.globalAlpha = 1; }
    } else if (f.k === 'bolt') {
      x.strokeStyle = p < 0.5 ? '#ffffff' : '#fee761'; x.lineWidth = 1; x.beginPath();
      const n = 7; x.moveTo(f.x0, f.y0);
      for (let i = 1; i <= n; i++) x.lineTo(lerp(f.x0, f.x1, i / n) + (i < n ? (Math.random() - 0.5) * 10 : 0), lerp(f.y0, f.y1, i / n));
      x.stroke();
    } else if (f.k === 'slash') {
      x.fillStyle = f.c;
      for (let j = 0; j < f.n; j++) { const off = (j - (f.n - 1) / 2) * 4; for (let i = 0; i < 10; i++) { const q = i / 9; if (q > p * 1.3) break; x.fillRect(Math.round(f.x - 9 + q * 18 + off), Math.round(f.y - 9 + q * 18 - Math.sin(q * Math.PI) * 3), 2, 1); } }
    } else if (f.k === 'star') {
      const r = 3 + p * 9; x.fillStyle = f.c; x.globalAlpha = 1 - p;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; x.fillRect(Math.round(f.x + Math.cos(a) * r), Math.round(f.y + Math.sin(a) * r), 2, 2); }
      x.globalAlpha = 1;
    } else if (f.k === 'ring') {
      const r = 4 + p * 16; x.strokeStyle = f.c; x.globalAlpha = 1 - p; x.lineWidth = 1;
      x.beginPath(); x.ellipse(f.x, f.y + 4, r, r * 0.5, 0, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1;
    }
  }
  for (const p of parts) { x.globalAlpha = clamp(1 - p.t / p.life, 0, 1); drawShape(x, p); }
  x.globalAlpha = 1;
}
// ------------------------------------------------------------ interface
function hpCol(v, m) { const f = v / Math.max(1, m); return f < 0.25 ? '#e43b44' : f < 0.5 ? '#feae34' : '#63c74d'; }
function statusIcons(u, x, y, maxN) {
  const U = G.UI;
  const list = u.st.filter((s) => s.dur > 0 && s.id !== 'barreira' && STD()[s.id]).slice(0, maxN || 8);
  list.forEach((s, i) => {
    const D = STD()[s.id], ix = x + i * 10;
    U.rect(ix - 1, y - 1, 10, 10, D.neg ? '#3a1630' : '#16303a');
    U.img(G.Icons.get(D.ic || 'quest'), 0, 0, 12, 12, ix, y, 0.67);
    if (U.hover(ix - 1, y - 1, 10, 10)) U.tip([{ t: D.n + (s.dur < 90 ? ' (' + s.dur + ' turno' + (s.dur > 1 ? 's' : '') + ')' : ''), c: D.neg ? '#d68ee8' : '#5fd3c7' }, { t: D.d || '' }]);
  });
}
function unitTip(u) {
  const L = [{ t: u.name + ' · Nv ' + u.lvl, c: u.side === 'E' ? '#e4a672' : '#feae34' }];
  L.push({ t: 'Vida ' + Math.max(0, Math.round(u.dhp)) + ' / ' + u.maxHp + ' · CA ' + C().caOf(u) + ' · Vel ' + C().velOf(u) });
  if (u.def) {
    if (u.def.boss) L.push({ t: 'Chefe' + (u.lr ? ' · Resistência Lendária ' + u.lr : ''), c: '#e43b44' });
    const vezes = B.order.filter((x) => x === u).length; if (vezes > 1) L.push({ t: 'Age ' + vezes + ' vezes por rodada', c: '#e43b44' });
    const nm = (a) => a.map((k) => (G.D.DMG[k] ? G.D.DMG[k].n : k)).join(', ');
    if (u.resist.length) L.push({ t: 'Resiste: ' + nm(u.resist), c: '#c9b896' });
    if (u.vuln.length) L.push({ t: 'Vulnerável: ' + nm(u.vuln), c: '#63c74d' });
    if (u.immune.length) L.push({ t: 'Imune: ' + nm(u.immune), c: '#8b8398' });
    if (u.def.passiveTxt) L.push({ t: u.def.passiveTxt, c: '#c9b896' });
    if (u.def.desc) L.push({ t: u.def.desc, c: '#8b8398' });
  }
  const sts = u.st.filter((s) => s.dur > 0 && STD()[s.id] && s.id !== 'barreira');
  if (sts.length) { L.push({ sep: 1 }); for (const s of sts) L.push({ t: STD()[s.id].n + (s.dur < 90 ? ' (' + s.dur + ')' : ''), c: STD()[s.id].neg ? '#d68ee8' : '#5fd3c7' }); }
  const b = C().barrierOf(u); if (b) L.push({ t: 'Barreira: ' + b, c: '#5fb4e8' });
  return L;
}
function validTarget(u) {
  if (!pick || !u.shown) return false;
  if (pick.kind === 'enemy') return u.side === 'E' && u.alive();
  if (pick.kind === 'ally') return u.side === 'P' && u.alive() && (!pick.notSelf || u !== B.cur);
  if (pick.kind === 'ko') return u.side === 'P' && u.ko && !u.pet;
  return false;
}
BT.centro = (u) => toUI(...center(u)); // onde a unidade está na tela (os testes clicam aqui)
function drawField() {
  const U = G.UI;
  hoverU = null;
  for (const u of B.units) {
    if (!u.shown || (u.dko && u.alpha <= 0)) continue;
    const b = uBox(u); const [x0, y0] = toUI(b.x - 2, b.y - 2), [x1, y1] = toUI(b.x + b.w + 2, b.y + b.h + 2);
    if (U.hover(x0, y0, x1 - x0, y1 - y0)) hoverU = u;
  }
  // barras sobre os inimigos
  for (const u of B.units) {
    if (u.side !== 'E' || !u.shown || u.dko) continue;
    const b = uBox(u); const [ux, uy] = toUI(b.x + b.w / 2, b.y);
    const w = 34;
    U.bar(ux - w / 2, uy - 9, w, 5, u.dhp, u.maxHp, hpCol(u.dhp, u.maxHp), { ghost: u.ghp });
    statusIcons(u, ux - w / 2, uy - 20, 4);
    if (u.def.boss) U.text(u.name, ux, uy - 30, '#e43b44', { align: 'center' });
  }
  // marcadores de alvo
  if (pick) {
    for (const u of B.units) if (validTarget(u)) {
      const b = uBox(u); const [ux, uy] = toUI(b.x + b.w / 2, b.y);
      const hov = hoverU === u, by = uy - (u.side === 'E' ? 36 : 14) + Math.round(Math.sin(t * 6) * 2);
      U.rect(ux - 4, by, 9, 3, hov ? '#fee761' : '#feae34'); U.rect(ux - 2, by + 3, 5, 2, hov ? '#fee761' : '#feae34'); U.rect(ux, by + 5, 1, 2, hov ? '#fee761' : '#feae34');
    }
  }
  // seta do herói ativo
  if (state === 'input' && B.cur) { const b = uBox(B.cur); const [ux, uy] = toUI(b.x + b.w / 2, b.y); const by = uy - 12 + Math.round(Math.sin(t * 5) * 2); U.rect(ux - 3, by, 7, 2, '#5fd3c7'); U.rect(ux - 1, by + 2, 3, 2, '#5fd3c7'); }
  // números flutuantes
  for (const f of floats) {
    const [ux, uy] = toUI(f.x, f.y);
    const k = f.t / 1.1, yy = uy - 8 - k * 18 - (f.t < 0.15 ? (0.15 - f.t) * 40 : 0);
    U.alpha(clamp(1.6 - k * 1.6, 0, 1), () => U.text(f.txt, ux, yy, f.c, { align: 'center', s: f.big ? 2 : 1 }));
  }
  if (hoverU && !pick) U.tip(unitTip(hoverU));
  if (hoverU && pick && validTarget(hoverU)) U.tip(unitTip(hoverU));
}
function drawOrder() {
  const U = G.UI;
  const cur = B.order[B.oi], oi = Math.max(0, B.oi);
  const show = B.order.slice(oi).concat(B.order.slice(0, oi)).filter((u) => u.alive() && u.shown).slice(0, 10);
  const w = show.length * 20 + 6, x0 = Math.round(U.W / 2 - w / 2);
  U.alpha(0.8, () => U.rect(x0, 3, w, 24, '#120d1a'));
  U.text('Rodada ' + Math.max(1, B.round), x0 - 6, 10, U.C.mute, { align: 'right' });
  show.forEach((u, i) => {
    const x = x0 + 4 + i * 20, y = 6;
    U.rect(x - 1, y - 1, 18, 18, u === cur && !i ? '#fee761' : u.side === 'P' ? '#2a6fb0' : '#a22633');
    U.rect(x, y, 16, 16, '#1a1423');
    if (u.kind === 'hero') U.img(G.R.Chars.portrait(u.look), 4, 2, 24, 24, x, y, 0.667);
    else { const sp = G.R.Mon.mini(u.def); const sc = Math.min(16 / sp.width, 16 / sp.height, 1); U.img(sp, 0, 0, sp.width, sp.height, x + (16 - sp.width * sc) / 2, y + (16 - sp.height * sc), sc); }
    if (U.hover(x, y, 16, 16)) U.tip(unitTip(u));
  });
}
// em telas estreitas a lista de magias e itens fica por cima do quadro do grupo
const cobre = () => G.UI.W < 600;
const listaAberta = () => state === 'input' && menu && menu.tab && menu.tab !== 'attack';
function drawParty() {
  const U = G.UI;
  if (cobre() && listaAberta() && !pick) return;
  const heroes = B.units.filter((u) => u.side === 'P' && u.kind === 'hero' && !(rede && !u.shown));
  const w = Math.min(236, Math.floor(U.W * 0.42)), rowH = 22, h = heroes.length * rowH + 8;
  const x = U.W - w - 4, y = U.H - h - 4;
  U.panel(x, y, w, h, 'glass');
  heroes.forEach((u, i) => {
    const ry = y + 4 + i * rowH;
    if (u.active) U.rect(x + 2, ry - 1, w - 4, rowH, '#2b2238');
    U.text(U.fit(u.name, 57), x + 6, ry + 1, u.dko ? U.C.bad : u.active ? U.C.gold2 : rede && u.c.k === rede.k ? '#5fd3c7' : U.C.ink);
    U.text('Nv ' + u.lvl, x + 6, ry + 11, U.C.mute);
    const bx = x + 66, bwid = w - 72 - 44;
    U.bar(bx, ry + 1, bwid, 8, u.dhp, u.maxHp, hpCol(u.dhp, u.maxHp), { ghost: u.ghp });
    U.text(Math.max(0, Math.round(u.dhp)) + '/' + u.maxHp, bx + bwid + 3, ry, U.C.ink);
    const R = G.D.RES[u.resId];
    if (R) { U.bar(bx, ry + 11, bwid, 6, u.dres, u.maxRes, R.c, { pips: u.maxRes <= 12 }); U.text(u.dres + '/' + u.maxRes, bx + bwid + 3, ry + 9, R.c); if (U.hover(bx, ry + 10, bwid, 8)) U.tip([{ t: R.n, c: R.c }, { t: R.d || '' }]); }
    const bar = C().barrierOf(u); if (bar) { const s = '+' + bar, tw = U.tw(s); U.rect(bx + bwid - tw - 5, ry, tw + 5, 10, '#173a5e'); U.text(s, bx + bwid - 2, ry + 1, '#bfe6ff', { align: 'right', sh: false }); } // barreira
    statusIcons(u, x + 34, ry + 12, 3);
    if (U.hover(x, ry, w, rowH)) { hoverU = hoverU || u; if (pick && validTarget(u)) U.tip(unitTip(u)); else if (!pick) U.tip(unitTip(u)); if (pick && validTarget(u) && U.click(x, ry, w, rowH)) chooseTarget(u); }
  });
}
function chooseTarget(u) {
  const p = pick; pick = null;
  if (p.kind === 'enemy' || p.kind === 'ally' || p.kind === 'ko') doAct(Object.assign({}, p.act, { target: u }));
}
function startPick(kind, act, notSelf) {
  pick = { kind, act, notSelf }; G.A.sfx('click');
  if (G.UI.toque) { const v = B.units.filter(validTarget); if (v.length === 1) chooseTarget(v[0]); } // celular: com um alvo só não é preciso escolher
}
function drawLog() {
  const U = G.UI;
  let y = 32;
  for (const l of log.slice(-5)) { const a = clamp(4 - l.t / 2.5, 0, 1); if (a <= 0) continue; U.alpha(a * 0.45, () => U.rect(3, y - 2, U.tw(l.txt) + 7, 11, '#120d1a')); U.alpha(a, () => U.text(l.txt, 6, y, l.c)); y += 11; }
}
function skillTip(u, sk, why) {
  const r = Math.max(1, u.rank(sk.id));
  const R = G.D.RES[u.resId];
  const L = [{ t: sk.n + (u.rank(sk.id) ? ' (rank ' + r + ')' : ''), c: '#feae34' }];
  const cost = C().skillCost(u, sk);
  L.push({ t: (sk.cat === 'mag' ? 'Magia' : 'Técnica') + ' · ' + (cost ? cost + ' ' + (R ? R.n : '') : 'sem custo') + (C().isBonus(u, sk) ? ' · ação bônus' : '') + (sk.cdT ? ' · recarga ' + sk.cdT : '') + (sk.once ? ' · 1x por batalha' : ''), c: '#c9b896' });
  L.push({ t: G.D.skDesc(sk, r) });
  if (why) L.push({ t: why, c: '#e43b44' });
  return L;
}
function itemUsable(id) { const b = G.D.ITEMS[id]; const u = b && b.use; return !!(u && (u.heal || u.healPct || u.res || u.resPct || u.cleanse || u.revive || u.dmgAll || u.dmg || u.flee || u.buff)); }
function drawMenu() {
  const U = G.UI, u = B.cur;
  if (!u) return;
  const pw = 152, ph = 92, px = 4, py = U.H - ph - 4;
  U.panel(px, py, pw, ph);
  const falta = rede ? rede.resta() : null;
  if (falta != null) U.text('Sua vez · ' + falta + ' s', px + pw / 2, py + 5, falta <= 10 ? U.C.bad : U.C.gold, { align: 'center' });
  else U.text('Vez de ' + u.name, px + pw / 2, py + 5, U.C.gold, { align: 'center' });
  const acted = u.actionUsed && u.extra <= 0;
  const acts = G.S.Char.actives(u.c).map((p) => G.D.SK[p.id]).filter(Boolean);
  const habs = acts.filter((s) => s.cat !== 'mag'), mags = acts.filter((s) => s.cat === 'mag');
  const bwid = 70, bh2 = 18;
  const B1 = [
    ['Atacar', 'swords', 'attack', acted, 'Ataque básico com ' + C().weaponOf(u).n],
    ['Habilidades', 'star', 'hab', !habs.length, habs.length ? 'Técnicas da classe' : 'Nenhuma técnica'],
    ['Magias', 'magic', 'mag', !mags.length, mags.length ? 'Magias conhecidas' : 'Esta classe não conjura magias'],
    ['Itens', 'potion', 'item', acted, 'Usar um consumível'],
    ['Defender', 'defend', 'defend', acted, 'Desvantagem nos ataques contra você e −30% de dano até seu turno. Recupera recurso.'],
    ['Fugir', 'exit', 'flee', acted || B.opts.boss || B.opts.noFlee, B.opts.boss || B.opts.noFlee ? 'Não dá para fugir desta luta' : rede ? 'Teste de Destreza. Só você sai da luta.' : 'Teste de Destreza do grupo'],
  ];
  B1.forEach(([lab, ic, k, dis, tip], i) => {
    const bx = px + 6 + (i % 2) * (bwid + 2), by = py + 18 + Math.floor(i / 2) * (bh2 + 2);
    const sel = menu && menu.tab === k;
    if (U.btn(bx, by, bwid, bh2, lab, { icon: G.Icons.has(ic) ? ic : 'quest', left: 1, dis, sel, tip })) {
      pick = null;
      if (k === 'attack') { menu.tab = null; startPick('enemy', { kind: 'attack' }); }
      else if (k === 'defend') doAct({ kind: 'defend' });
      else if (k === 'flee') doAct({ kind: 'flee' });
      else { menu.tab = menu.tab === k ? null : k; G.UI.resetScroll('bsk'); }
    }
  });
  if (u.actionUsed) { const bx = px + pw + 4, by = py + ph - 20; if (U.btn(bx, by, 84, 18, 'Passar turno', { icon: 'clock', left: 1, tip: 'Encerra o turno (você ainda tem uma ação bônus)' })) doAct({ kind: 'end' }); }
  if (pick) {
    const txt = pick.kind === 'enemy' ? 'Escolha um inimigo' : pick.kind === 'ko' ? 'Escolha um aliado caído' : 'Escolha um aliado';
    const w = U.tw(txt) + 70, x = Math.round(U.W / 2 - w / 2), y = 34;
    U.panel(x, y, w, 20, 'glass'); U.text(txt, x + 8, y + 6, U.C.gold2);
    if (U.btn(x + w - 56, y + 2, 52, 16, 'Cancelar')) pick = null;
    // clique no campo
    if (hoverU && validTarget(hoverU) && G.UI.click(0, 0, U.W, U.H - 100)) chooseTarget(hoverU);
  }
  if (listaAberta() && !(cobre() && pick)) drawList(menu.tab, habs, mags, px + pw + 4, py);
}
function drawList(tab, habs, mags, x, yb) {
  const U = G.UI, u = B.cur;
  let rows = [];
  if (tab === 'hab' || tab === 'mag') {
    for (const sk of tab === 'hab' ? habs : mags) { const why = C().whyNot(u, sk); rows.push({ ic: sk.ic, n: sk.n, sub: (C().skillCost(u, sk) ? C().skillCost(u, sk) + '' : '—'), subc: G.D.RES[u.resId] ? G.D.RES[u.resId].c : '#fff', tag: C().isBonus(u, sk) ? 'bônus' : '', dis: !!why, tip: skillTip(u, sk, why), go: () => useSkillUI(sk) }); }
  } else if (tab === 'item') {
    const seen = new Set();
    for (const e of G.st.inv) {
      if (!e.n || seen.has(e.id) || !itemUsable(e.id)) continue; seen.add(e.id);
      const b = G.D.ITEMS[e.id];
      rows.push({ ic: b.ic, n: b.n, sub: '×' + G.S.Inv.count(e.id), subc: '#c9b896', dis: false, tip: [{ t: b.n, c: '#feae34' }, { t: b.d || '' }], go: () => useItemUI(e.id) });
    }
    if (!rows.length) rows.push({ n: 'Nenhum item utilizável', dis: true, sub: '' });
  }
  const w = Math.min(250, U.W - x - (cobre() ? 4 : 250)), rh = 16;
  const h = Math.min(rows.length * rh + 22, U.H - 140);
  const y = yb + 92 - h;
  U.panel(x, y, w, h);
  U.text(tab === 'hab' ? 'Habilidades' : tab === 'mag' ? 'Magias' : 'Itens', x + 8, y + 5, U.C.gold);
  const R = G.D.RES[u.resId];
  if (R && tab !== 'item') U.text(u.res + ' ' + R.n, x + w - 8, y + 5, R.c, { align: 'right' });
  const ch = rows.length * rh, vh = h - 22;
  const off = U.scroll('bsk', x + 4, y + 18, w - 8, vh, ch);
  U.clip(x + 4, y + 18, w - 8, vh, () => {
    rows.forEach((r, i) => {
      const ry = y + 18 + i * rh - off;
      if (ry + rh < y + 18 || ry > y + 18 + vh) return;
      if (U.btn(x + 5, ry, w - 14, rh - 1, r.n, { icon: r.ic && G.Icons.has(r.ic) ? r.ic : r.ic ? 'quest' : null, left: 1, dis: r.dis, sub: (r.tag ? r.tag + ' ' : '') + r.sub, subc: r.dis ? '#6b6278' : r.subc, tip: r.tip }) && r.go) r.go();
    });
  });
}
function useSkillUI(sk) {
  const u = B.cur;
  const kind = C().pickKind(sk);
  if (!kind) { doAct({ kind: 'skill', id: sk.id }); return; }
  if (kind === 'ally' && sk.tgt === 'ally') { startPick('ally', { kind: 'skill', id: sk.id }, sk.notSelf); return; }
  startPick(kind, { kind: 'skill', id: sk.id });
  void u;
}
function useItemUI(id) {
  const us = G.D.ITEMS[id].use;
  if (us.dmgAll || us.flee) { doAct({ kind: 'item', id }); return; }
  if (us.dmg) { startPick('enemy', { kind: 'item', id }); return; }
  if (us.revive) { if (!B.units.some((x) => x.side === 'P' && x.ko && !x.pet)) { G.notify('Ninguém caído para reviver.', '#e43b44'); return; } startPick('ko', { kind: 'item', id }); return; }
  startPick('ally', { kind: 'item', id });
}
// frases longas ficam mais tempo na tela e quebram em linhas
function durBanner(b) { return b.dur || (b.big ? Math.max(2, b.txt.length * 0.032) : 1.2); }
function drawBanner() {
  const U = G.UI;
  if (roundBanner && roundBanner.n > 1) { const a = clamp(1.2 - roundBanner.t * 1.2, 0, 1); U.alpha(a, () => U.text('Rodada ' + roundBanner.n, U.W / 2, U.H * 0.3, U.C.ink2, { align: 'center', s: 2 })); }
  if (!banner) return;
  const a = banner.t < 0.12 ? banner.t / 0.12 : clamp((durBanner(banner) - banner.t) / 0.3, 0, 1);
  const L = G.Font.wrap(banner.txt, Math.min(U.W - 50, banner.big ? 340 : 9999)), h = 5 + L.length * 11;
  const w = Math.min(U.W - 20, Math.max(...L.map((s) => U.tw(s))) + 30), x = Math.round(U.W / 2 - w / 2), y = U.toque ? 29 : 32;
  U.alpha(a * 0.85, () => U.rect(x, y, w, h, banner.side === 'P' ? '#16263a' : '#3a1622'));
  U.alpha(a, () => { U.rect(x, y + h - 1, w, 1, banner.side === 'P' ? '#5fb4e8' : '#e43b44'); L.forEach((s, i) => U.text(s, U.W / 2, y + 4 + i * 11, banner.big ? '#fee761' : '#f4ecd8', { align: 'center' })); });
}
// online: quem estamos esperando
function drawEspera() {
  const U = G.UI;
  let txt = 'Entrando na luta…', sub = '';
  if (B) {
    const s = Mu().segura(), cur = B.cur, falta = rede.resta();
    if (s) txt = s.n + ' está entrando…';
    else if (rede.esperando()) txt = 'Enviando sua ação…';
    else if (cur && cur.c && cur.c.k !== rede.k) { txt = 'Vez de ' + cur.name; if (falta != null) sub = falta + ' s'; }
    else return;
  }
  const w = Math.max(140, U.tw(txt) + 20 + (sub ? U.tw(sub) + 10 : 0)), y = U.H - 26, m = B && meu();
  U.panel(4, y, w, 20, 'glass');
  U.text(txt, 12, y + 6, U.C.gold2); if (sub) U.text(sub, w - 4, y + 6, U.C.ink2, { align: 'right' });
  if (m && m.ko && !m.gone) { U.text('Você caiu. Alguém pode te reviver, ou espere o fim da luta.', 8, y - 32, U.C.ink2); if (U.btn(4, y - 20, 150, 17, desiste(), { icon: 'exit', left: 1, tip: 'Conta como derrota: você perde um pouco de ouro.' })) abandona(); }
}
// quem cai volta ao Bastião ou, no mundo aberto, à última cidade
const desiste = () => (G.st.on.ab ? 'Desistir e voltar à cidade' : 'Desistir e ir ao Bastião'), volta = () => (G.st.on.ab ? 'Alguém encontra você na estrada e leva até ' + G.S.Online.casa().n + '.' : 'A luz da Fenda puxa você de volta ao Bastião.');
function drawResult() {
  const U = G.UI, r = result;
  if (!r || r.kind === 'fled' || r.kind === 'done') return;
  const w = Math.min(U.W - 30, 330);
  if (r.kind === 'win') {
    const lines = r.items.length;
    const ups = r.ups || [];
    const menos = r.menos ? 'Este inimigo era forte demais para o seu nível, então parte da experiência se perdeu.' : '', mh = menos ? U.wrapH(menos, w - 24) + 4 : 0;
    const h = 96 + lines * 13 + ups.length * 24 + mh;
    const x = Math.round(U.W / 2 - w / 2), y = Math.round(U.H / 2 - h / 2) - 10;
    U.panel(x, y, w, h);
    U.title(r.esc ? 'O inimigo escapou!' : 'Vitória!', x + 3, y + 3, w - 6);
    let yy = y + 22;
    U.text('Experiência', x + 12, yy, U.C.ink2); U.text('+' + r.xp + ' XP', x + w - 12, yy, U.C.blue, { align: 'right' }); yy += 12;
    if (menos) { U.wrap(menos, x + 12, yy, w - 24, U.C.mute); yy += mh; }
    U.text('Ouro', x + 12, yy, U.C.ink2); U.text('+' + fmtGold(r.gold), x + w - 12, yy, U.C.gold, { align: 'right' }); yy += 14;
    if (lines) { U.text('Espólios:', x + 12, yy, U.C.ink2); yy += 12; for (const it of r.items) { if (it.ic) G.Icons.draw(G.Icons.has(it.ic) ? it.ic : 'quest', x + 14, yy - 2); U.text(it.name, x + 30, yy, it.c); if (it.tip && U.hover(x + 12, yy - 2, w - 24, 12)) U.tip(it.tip); yy += 13; } }
    for (const up of ups) {
      const last = up.ups[up.ups.length - 1];
      U.text(up.c.name + ' alcançou o nível ' + last.lvl + '!', x + 12, yy, U.C.gold2); yy += 11;
      const learned = [].concat(...up.ups.map((q) => q.learned)).map((id) => G.D.SK[id] ? G.D.SK[id].n : id);
      U.text('+' + up.ups.reduce((a, q) => a + q.apts, 0) + ' atributo, +' + up.ups.reduce((a, q) => a + q.spts, 0) + ' habilidade' + (learned.length ? ' · Novo: ' + learned.join(', ') : ''), x + 18, yy, U.C.good); yy += 13;
    }
    if (U.btn(x + w / 2 - 50, y + h - 24, 100, 18, 'Continuar', { icon: 'up', left: 1 })) { result = { kind: 'done' }; leave('win'); }
  } else if (r.kind === 'caiu' || r.kind === 'erro') {
    const h = 86, x = Math.round(U.W / 2 - w / 2), y = Math.round(U.H / 2 - h / 2), caiu = r.kind === 'caiu';
    U.panel(x, y, w, h);
    U.title(caiu ? 'Você caiu...' : 'A luta parou', x + 3, y + 3, w - 6);
    U.wrap(caiu ? volta() + (r.perde ? ' No caminho, ' + fmtGold(r.perde) + ' de ouro ficaram para trás.' : '') : r.txt, x + 12, y + 24, w - 24, U.C.ink2);
    if (U.btn(x + w / 2 - 55, y + h - 24, 110, 18, 'Continuar')) { result = { kind: 'done' }; leave(caiu ? 'lose' : 'fled'); }
  } else if (r.kind === 'lose' || r.kind === 'lostok') {
    const h = 86, x = Math.round(U.W / 2 - w / 2), y = Math.round(U.H / 2 - h / 2);
    U.panel(x, y, w, h);
    U.title('Derrota...', x + 3, y + 3, w - 6);
    U.wrap(r.kind === 'lostok' ? 'Vocês foram vencidos, mas a história continua.' : 'Todos os heróis caíram. A escuridão avança sobre Eldoria...', x + 12, y + 24, w - 24, U.C.ink2);
    if (U.btn(x + w / 2 - 55, y + h - 24, 110, 18, 'Continuar')) { result = { kind: 'done' }; leave(r.kind === 'lostok' ? 'lose' : 'gameover'); }
  }
}
// ------------------------------------------------------------ celular
// Em pé: campo em cima; embaixo os cartões do grupo e seis botões grandes. Deitado: os mesmos quadros por cima do campo.
G.on('toque', () => { palcoW = 0; });
const altBotao = () => { const U = G.UI; return U.H > U.W ? clamp(Math.floor((U.H * 0.31 - 62) / 2), 26, 34) : 26; };
const painelH = () => 63 + altBotao() * 2;
const infoUnidade = (u) => { const l = unitTip(u); G.folha({ t: u.name + ' · Nv ' + u.lvl, c: l[0].c, look: u.kind === 'hero' ? u.look : null, ic: u.kind === 'hero' ? null : 'skull', linhas: l.slice(1) }); };
function ordemCel(larg) {
  const U = G.UI, cur = B.order[B.oi], oi = Math.max(0, B.oi), n = Math.floor((larg - 30) / 21);
  const show = B.order.slice(oi).concat(B.order.slice(0, oi)).filter((u) => u.alive() && u.shown).slice(0, n);
  U.alpha(0.82, () => U.rect(3, 3, show.length * 21 + 28, 23, '#120d1a'));
  U.text('R' + Math.max(1, B.round), 15, 10, U.C.mute, { align: 'center' });
  show.forEach((u, i) => {
    const x = 28 + i * 21, y = 5;
    U.rect(x - 1, y, 19, 19, u === cur && !i ? '#fee761' : u.side === 'P' ? '#2a6fb0' : '#a22633'); U.rect(x, y + 1, 17, 17, '#1a1423');
    if (u.kind === 'hero') U.img(G.R.Chars.portrait(u.look), 4, 2, 24, 24, x, y + 1, 0.7);
    else { const sp = G.R.Mon.mini(u.def), sc = Math.min(16 / sp.width, 16 / sp.height, 1); U.img(sp, 0, 0, sp.width, sp.height, x + (17 - sp.width * sc) / 2, y + 18 - sp.height * sc, sc); }
    if (U.click(x - 1, y - 3, 21, 25)) infoUnidade(u);
  });
}
// um cartão por herói: nome, vida, recurso e efeitos. Tocar mostra os detalhes, ou escolhe o alvo
function cartoesCel(x, y, larg) {
  const U = G.UI, h = B.units.filter((u) => u.side === 'P' && u.kind === 'hero' && !(rede && !u.shown)), w = Math.min(104, Math.floor((larg - (h.length - 1) * 2) / Math.max(1, h.length)));
  h.forEach((u, i) => {
    const X = x + i * (w + 2), vez = u.active, alvo = pick && validTarget(u);
    U.rect(X, y, w, 38, alvo ? (Math.floor(t * 4) % 2 ? '#fee761' : C2.gold) : vez ? '#feae34' : '#3a2f48'); U.rect(X + 1, y + 1, w - 2, 36, vez ? '#2b2238' : '#15111d');
    const st = u.st.filter((s) => s.dur > 0 && s.id !== 'barreira' && STD()[s.id]).length, ns = Math.min(st, w > 70 ? 3 : 2);
    U.text(U.fit(u.name, w - 7 - ns * 10), X + 4, y + 2, u.dko ? U.C.bad : rede && u.c.k === rede.k ? '#5fd3c7' : vez ? U.C.gold2 : U.C.ink);
    if (ns) statusIcons(u, X + w - ns * 10 - 1, y + 2, ns);
    U.bar(X + 3, y + 13, w - 6, 11, u.dhp, u.maxHp, G.R.shade(hpCol(u.dhp, u.maxHp), -0.42), { ghost: u.ghp }); // mais escuras que no computador: os números ficam em cima delas
    const bar = C().barrierOf(u), hp = Math.max(0, Math.round(u.dhp)) + (w > 60 || u.maxHp < 100 ? '/' + u.maxHp : '');
    if (bar) { U.text(hp, X + 5, y + 14, U.C.ink); U.text('+' + bar, X + w - 5, y + 14, '#bfe6ff', { align: 'right' }); } else U.text(hp, X + w / 2, y + 14, U.C.ink, { align: 'center' });
    const R = G.D.RES[u.resId]; if (R) { U.bar(X + 3, y + 25, w - 6, 10, u.dres, u.maxRes, G.R.shade(R.c, -0.45)); U.text(u.dres + '/' + u.maxRes, X + w / 2, y + 26, U.C.ink, { align: 'center' }); }
    if (U.click(X, y, w, 38)) { if (alvo) chooseTarget(u); else if (!pick) infoUnidade(u); }
  });
}
const C2 = G.UI.C;
function acoesCel(x, y, w) {
  const U = G.UI, u = B.cur, hb = altBotao(), falta = rede ? rede.resta() : null;
  U.text(falta != null ? 'Sua vez · ' + falta + ' s' : 'Vez de ' + u.name, x + w / 2, y, falta != null && falta <= 10 ? U.C.bad : U.C.gold, { align: 'center' });
  const acted = u.actionUsed && u.extra <= 0, acts = G.S.Char.actives(u.c).map((p) => G.D.SK[p.id]).filter(Boolean), habs = acts.filter((s) => s.cat !== 'mag'), mags = acts.filter((s) => s.cat === 'mag');
  const semFuga = B.opts.boss || B.opts.noFlee, L = [
    ['Atacar', 'swords', 'attack', acted, 'Ataque básico com ' + C().weaponOf(u).n], ['Habilidades', 'star', 'hab', !habs.length, habs.length ? 'Técnicas da classe' : 'Nenhuma técnica'], ['Magias', 'orb', 'mag', !mags.length, mags.length ? 'Magias conhecidas' : 'Esta classe não conjura magias'],
    ['Itens', 'potion', 'item', acted, 'Usar um consumível'], ['Defender', 'defend', 'defend', acted, 'Desvantagem nos ataques contra você e −30% de dano até seu turno. Recupera recurso.'],
    u.actionUsed ? ['Passar', 'clock', 'end', false, 'Encerra o turno (você ainda tem uma ação bônus)'] : ['Fugir', 'exit', 'flee', semFuga, semFuga ? 'Não dá para fugir desta luta' : rede ? 'Teste de Destreza. Só você sai da luta.' : 'Teste de Destreza do grupo'],
  ];
  L.forEach(([lab, ic, k, dis, tip], i) => {
    const a = Math.round((w * (i % 3)) / 3), b = Math.round((w * ((i % 3) + 1)) / 3);
    if (U.btn(x + a, y + 12 + Math.floor(i / 3) * (hb + 2), b - a - 2, hb, lab, { icon: G.Icons.has(ic) ? ic : 'quest', dis, tip, sel: k === 'end', col: k === 'attack' ? '#5a2530' : null })) {
      pick = null; G.Cel.vibra(6);
      if (k === 'attack') { menu.tab = null; startPick('enemy', { kind: 'attack' }); } else if (k === 'defend' || k === 'flee' || k === 'end') doAct({ kind: k });
      else { menu.tab = k; U.resetScroll('bsk'); menu.habs = habs; menu.mags = mags; }
    }
  });
}
// habilidades, magias e itens: linhas altas com o custo e o começo da descrição; o "i" mostra tudo
function listaCel() {
  const U = G.UI, K = G.Kit, u = B.cur, tab = menu.tab, R = G.D.RES[u.resId], rows = [], rh = 30;
  if (tab === 'item') {
    const seen = new Set();
    for (const e of G.st.inv) { if (!e.n || seen.has(e.id) || !itemUsable(e.id)) continue; seen.add(e.id); const b = G.D.ITEMS[e.id]; rows.push({ ic: b.ic, n: b.n, sub: b.d || '', dir: '×' + G.S.Inv.count(e.id), tip: [{ t: b.d || '' }], go: () => useItemUI(e.id) }); }
  } else for (const sk of tab === 'hab' ? menu.habs : menu.mags) {
    const why = C().whyNot(u, sk), custo = C().skillCost(u, sk), r = Math.max(1, u.rank(sk.id));
    rows.push({ ic: sk.ic, n: sk.n, sub: why || G.D.skDesc(sk, r), subc: why ? '#d2696e' : null, dir: custo ? String(custo) : '—', dirc: R ? R.c : null, dis: !!why, tip: skillTip(u, sk, why).slice(1), go: () => useSkillUI(sk) });
  }
  const pe = U.H > U.W, w = pe ? U.W - 4 : Math.min(360, U.W - 6), h = Math.min(Math.max(1, rows.length) * rh + 35, pe ? Math.round(U.H * 0.68) : U.H - 30), x = 2, y = U.H - h - 2;
  U.alpha(0.4, () => U.rect(0, 0, U.W, U.H, '#0a0710'));
  U.panel(x, y, w, h);
  U.text(tab === 'hab' ? 'Habilidades' : tab === 'mag' ? 'Magias' : 'Itens', x + 10, y + 11, U.C.gold);
  if (R && tab !== 'item') U.text(u.res + ' ' + R.n, x + w - 44, y + 11, R.c, { align: 'right' });
  if (K.fechar(x + w - 37, y + 4)) { menu.tab = null; return; }
  if (!rows.length) U.text('Nenhum item utilizável.', x + 10, y + 38, U.C.mute);
  const vh = h - 35, off = U.scroll('bsk', x + 5, y + 30, w - 10, vh, rows.length * rh); let faz = null;
  U.clip(x + 5, y + 30, w - 10, vh, () => rows.forEach((r, i) => {
    const ry = y + 30 + i * rh - off; if (ry + rh < y + 30 || ry > y + 30 + vh) return;
    const det = () => G.folha({ t: r.n, ic: r.ic && G.Icons.has(r.ic) ? r.ic : 'quest', linhas: r.tip, acoes: [{ n: 'Usar', dis: r.dis, forte: !r.dis, fn: r.go }], fechar: 'Voltar' });
    if (K.linha(x + 6, ry, w - 42, rh - 2, Object.assign({}, r, { ic: r.ic && G.Icons.has(r.ic) ? r.ic : 'quest' }))) faz = r.dis ? det : r.go;
    if (U.btn(x + w - 35, ry, 27, rh - 2, 'i', { tc: U.C.gold })) faz = det;
  }));
  if (faz) faz();
}
// escolher o alvo: botões com nome e vida. Tocar na própria criatura também vale
// deitado, a lista é larga e baixa (com o Cancelar na última casa), para as criaturas continuarem à vista
function alvosCel() {
  const U = G.UI, l = B.units.filter(validTarget), pe = U.H > U.W, casas = l.length + (pe ? 0 : 1), cols = pe ? 2 : Math.min(casas, clamp(Math.floor((U.W - 16) / 100), 3, 6)), rh = 29, topo = pe ? 28 : 18, x = 2, w = pe ? U.W - 4 : Math.min(U.W - 4, cols * 118 + 12), nl = Math.max(1, Math.ceil(casas / cols)), h = nl * rh + topo + 3, y = U.H - h - 3, cw = (w - 12) / cols;
  U.panel(x, y, w, h);
  U.text(pick.kind === 'enemy' ? 'Escolha um inimigo' : pick.kind === 'ko' ? 'Quem levantar?' : 'Escolha um aliado', x + 10, y + (pe ? 11 : 6), U.C.gold2);
  if (pe ? U.btn(x + w - 66, y + 4, 60, 22, 'Cancelar') : U.btn(Math.round(x + 6 + (cols - 1) * cw), y + topo + (nl - 1) * rh, Math.round(cw) - 2, rh - 2, 'Cancelar')) { pick = null; G.A.sfx('cancel'); return; }
  let quem = null;
  const iguais = {}; for (const u of l) (iguais[u.name] = iguais[u.name] || []).push(u); // dois com o mesmo nome ganham uma letra, na lista e em cima da criatura
  const letra = (u) => (iguais[u.name].length > 1 ? 'ABCDEF'[iguais[u.name].indexOf(u)] : '');
  for (const u of l) if (letra(u)) { const b = uBox(u), [ux, uy] = toUI(b.x + b.w / 2, b.y); U.rect(ux + 8, uy - (u.side === 'E' ? 22 : 12), 9, 11, '#120d1a'); U.text(letra(u), ux + 13, uy - (u.side === 'E' ? 21 : 11), U.C.gold2, { align: 'center' }); }
  l.forEach((u, i) => {
    const X = Math.round(x + 6 + (i % cols) * cw), Y = y + topo + Math.floor(i / cols) * rh, W = Math.round(cw) - 2;
    if (U.btn(X, Y, W, rh - 2, '')) quem = u;
    if (U.hover(X, Y, W, rh - 2) && U.mdown) hoverU = u;
    const lt = letra(u); if (lt) U.text(lt, X + W - 5, Y + 4, U.C.gold2, { align: 'right' });
    U.text(U.fit(u.name, W - (lt ? 19 : 10)), X + 5, Y + 4, u.side === 'E' ? '#f4c9a8' : U.C.ink); U.bar(X + 5, Y + 16, W - 10, 7, u.dhp, u.maxHp, hpCol(u.dhp, u.maxHp));
  });
  if (quem) chooseTarget(quem);
}
function toqueNoCampo(alt) {
  const U = G.UI; if (!U.mpress || U.consumed || U.my >= alt) return;
  let q = null, bd = 1e9;
  for (const u of B.units) {
    if (!u.shown || (u.dko && u.alpha <= 0) || (pick && !validTarget(u))) continue;
    const b = uBox(u), [x0, y0] = toUI(b.x, b.y), [x1, y1] = toUI(b.x + b.w, b.y + b.h), f = pick ? 9 : 3;
    if (U.mx < x0 - f || U.my < y0 - f - 6 || U.mx > x1 + f || U.my > y1 + f) continue;
    const d = Math.hypot(U.mx - (x0 + x1) / 2, U.my - (y0 + y1) / 2); if (d < bd) { bd = d; q = u; }
  }
  if (!q) return; U.consumed = true; G.Cel.vibra(6);
  if (pick) chooseTarget(q); else infoUnidade(q);
}
function resultadoCel() {
  const U = G.UI, r = result; if (!r || r.kind === 'fled' || r.kind === 'done') return;
  const w = Math.min(U.W - 8, 330), L = [], C1 = U.C; let tit = 'Derrota...', go = null;
  if (r.kind === 'win') {
    tit = r.esc ? 'O inimigo escapou!' : 'Vitória!'; go = 'win';
    L.push({ t: 'Experiência', c: C1.ink2, dir: '+' + r.xp + ' XP', dc: C1.blue }); if (r.menos) L.push({ t: 'Este inimigo era forte demais para o seu nível, então parte da experiência se perdeu.', c: C1.mute });
    L.push({ t: 'Ouro', c: C1.ink2, dir: '+' + fmtGold(r.gold), dc: C1.gold });
    if (r.items.length) { L.push({ v: 4 }, { t: 'Espólios', c: C1.ink2 }); for (const it of r.items) L.push({ ic: it.ic ? (G.Icons.has(it.ic) ? it.ic : 'quest') : null, t: it.name, c: it.c, tip: it.tip }); }
    for (const up of r.ups || []) {
      const last = up.ups[up.ups.length - 1], novo = [].concat(...up.ups.map((q) => q.learned)).map((id) => (G.D.SK[id] ? G.D.SK[id].n : id));
      L.push({ v: 4 }, { t: up.c.name + ' alcançou o nível ' + last.lvl + '!', c: C1.gold2 }, { t: '+' + up.ups.reduce((a, q) => a + q.apts, 0) + ' atributo, +' + up.ups.reduce((a, q) => a + q.spts, 0) + ' habilidade' + (novo.length ? ' · Novo: ' + novo.join(', ') : ''), c: C1.good });
    }
  } else if (r.kind === 'caiu') { tit = 'Você caiu...'; go = 'lose'; L.push({ t: volta() + (r.perde ? ' No caminho, ' + fmtGold(r.perde) + ' de ouro ficaram para trás.' : ''), c: C1.ink2 }); }
  else if (r.kind === 'erro') { tit = 'A luta parou'; go = 'fled'; L.push({ t: r.txt, c: C1.ink2 }); }
  else { go = r.kind === 'lostok' ? 'lose' : 'gameover'; L.push({ t: r.kind === 'lostok' ? 'Vocês foram vencidos, mas a história continua.' : 'Todos os heróis caíram. A escuridão avança sobre Eldoria...', c: C1.ink2 }); }
  let tot = 0; for (const l of L) { l.q = l.v ? [] : G.Font.wrap(l.t, w - 26 - (l.ic ? 18 : 0) - (l.dir ? U.tw(l.dir) + 8 : 0)); l.h = l.v || l.q.length * 11 + (l.ic ? 7 : 3); tot += l.h; }
  const h = Math.min(tot + 68, U.H - 6), x = Math.round((U.W - w) / 2), y = Math.round((U.H - h) / 2), vh = h - 62;
  U.panel(x, y, w, h); U.rect(x + 3, y + 3, w - 6, 19, '#170f20'); U.rect(x + 3, y + 22, w - 6, 1, C1.edge); U.text(tit, U.W / 2, y + 8, C1.gold, { align: 'center' });
  const off = U.scroll('fimluta', x + 5, y + 26, w - 10, vh, tot); let yy = y + 27 - off;
  U.clip(x + 4, y + 25, w - 8, vh, () => { for (const l of L) { if (l.ic) G.Icons.draw(l.ic, x + 12, yy); (l.q || []).forEach((s, i) => U.text(s, x + 12 + (l.ic ? 18 : 0), yy + (l.ic ? 2 : 0) + i * 11, l.c)); if (l.dir) U.text(l.dir, x + w - 13, yy, l.dc, { align: 'right' }); if (l.tip && U.click(x + 8, yy - 2, w - 20, l.h)) G.folha({ t: l.t, c: l.c, ic: l.ic, linhas: l.tip.slice(1) }); yy += l.h; } });
  if (U.btn(x + 8, y + h - 34, w - 16, 27, 'Continuar', { sel: true })) { result = { kind: 'done' }; leave(go); }
}
// online: quem estamos esperando, e a saída para quem caiu
function esperaCel(pe, x, y, w) {
  const U = G.UI, m = B && meu(), ko = m && m.ko && !m.gone; let txt = 'Entrando na luta…';
  if (B) { const s = Mu().segura(), cur = B.cur, falta = rede.resta(); txt = s ? s.n + ' está entrando…' : rede.esperando() ? 'Enviando sua ação…' : cur && cur.c && cur.c.k !== rede.k ? 'Vez de ' + cur.name + (falta != null ? ' · ' + falta + ' s' : '') : ''; }
  if (!txt && !ko) return false;
  if (!pe) { const h = ko ? 68 : 19; y = U.H - h + 1; U.panel(x, U.H - h - 4, w, h, 'glass'); }
  if (txt) U.text(txt, x + w / 2, y, U.C.gold2, { align: 'center' });
  if (ko) { U.wrap('Você caiu. Alguém pode te reviver, ou espere o fim da luta.', x + 5, y + 12, w - 10, U.C.ink2, { maxLines: 2 }); if (U.btn(x + 3, y + 36, w - 6, 26, desiste(), { icon: 'exit' })) abandona(); }
  return true;
}
function drawCel() {
  const U = G.UI, pe = campoH > 0, alt = pe ? campoH : U.H, hb = altBotao(), minha = state === 'input' && B && B.cur && menu, fim = state === 'result' && result && result.kind !== 'fled' && result.kind !== 'done';
  const wa = pe ? U.W - 6 : 222, xa = 4, ya = pe ? alt + 47 : U.H - hb * 2 - 18, xc = pe ? 4 : xa + wa + 4, yc = pe ? alt + 5 : U.H - 42, lista = minha && menu.tab && !pick;
  const inerte = (sim, f) => { const era = U.atras; if (sim) U.fundo(true); f(); U.fundo(era); }; // o que está coberto continua desenhado, mas não recebe o toque
  if (pe) { U.rect(0, alt, U.W, U.H - alt, '#1a1423'); U.rect(0, alt, U.W, 1, U.C.edge); U.rect(0, alt + 1, U.W, 1, U.C.edge2); }
  if (B) {
    drawField();
    inerte(fim || lista, () => ordemCel(U.W - 6 - (rede ? 42 : 0)));
    if (pe || !minha || !pick) inerte(fim || lista || (pick && pe), () => cartoesCel(xc, yc, U.W - xc - 4));
    if (!minha && !fim) {
      const l = log.slice(pe ? -5 : -4);
      if (!pe) l.forEach((q, i) => { const a = clamp(4 - q.t / 2.5, 0, 1); if (a > 0) { U.alpha(a * 0.45, () => U.rect(3, 30 + i * 11, U.tw(q.txt) + 7, 11, '#120d1a')); U.alpha(a, () => U.text(q.txt, 6, 32 + i * 11, q.c)); } });
      else if (!rede || state !== 'outro') { l.forEach((q, i) => U.alpha(0.45 + 0.55 * ((i + 1) / l.length), () => U.text(U.fit(q.txt, wa - 8), xa + 4, ya + 1 + i * 11, q.c))); if (!rede && G.st.stats.battles < 4) U.text('Segure o dedo na tela para acelerar', U.W / 2, U.H - 13, U.C.mute, { align: 'center' }); }
    }
  }
  if (rede && !minha && !fim && (state === 'outro' || !B)) esperaCel(pe, xa, ya, wa);
  if (rede) G.On.hudLutaCel(pe, fim);
  if (minha) {
    if (pick) alvosCel();
    else if (lista) listaCel();
    else { if (!pe) U.panel(xa - 2, ya - 7, wa + 4, U.H - ya + 5); acoesCel(xa, ya, wa); }
  }
  if (B) drawBanner();
  if (!fim && !lista) toqueNoCampo(alt);
  if (fim) { U.alpha(0.55, () => U.rect(0, 0, U.W, U.H, '#0a0710')); resultadoCel(); }
}
BT.draw = function () {
  const R = G.Render; if (R.W !== palcoW || R.H !== palcoH) palco();
  const x = wx;
  x.drawImage(bgc, 0, 0);
  const order = !B ? [] : B.units.slice().sort((a, b) => a.by - b.by);
  for (const u of order) drawUnit(u);
  drawFx(x);
  const sh = shakeT > 0 ? Math.round((Math.random() - 0.5) * 4) : 0;
  R.ctx.imageSmoothingEnabled = false;
  R.ctx.drawImage(wc, 0, 0, bw, bh, sh * bS, 0, bw * bS, bh * bS);
  if (flashT > 0) { R.ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.5, flashT * 5) + ')'; R.ctx.fillRect(0, 0, R.W, R.H); }
  const U = G.UI;
  if (U.toque) { drawCel(); return; }
  if (B) { drawOrder(); drawLog(); drawField(); drawParty(); }
  if (state === 'input') drawMenu();
  if (rede && state === 'outro') drawEspera();
  if (B) drawBanner();
  if (rede) G.On.hudLuta();
  if (state === 'result') { U.alpha(0.5, () => U.rect(0, 0, U.W, U.H, '#0a0710')); drawResult(); }
};
} // fim do escopo

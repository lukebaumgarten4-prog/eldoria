// =====================================================================
//  ELDORIA · mundo aberto — montagem do mapa, cidades, trem e caminho
//  O mapa nasce inteiro de uma semente fixa: é igual em todos os
//  computadores e não muda de um dia para o outro (as masmorras mudam).
//  Ninguém se teletransporta aqui: anda-se pela estrada ou paga-se o trem.
// =====================================================================
const Aberto = (() => {
  const A = G.D.ABERTO, Wd = G.S.World, { REG, CID } = A, ID = A.ID, W = A.W, H = A.H;
  const LX = [180, 76], SEED = 7741, CW = 44, CH = 34, CEL = 8; // CEL: casas de cada quadradinho do mapa explorado
  const LEG = { '‡': ['dirt', 'rail'], '¥': ['sand', 'palmeira'], '≈': ['lava', null], '´': ['ice', null], '¬': [null, 'snowman'], '¢': [null, 'brazier'] };
  G.D.MASMORRAS.lx = { n: 'Linha Sem Fim', andares: 250, porta: [ID, LX[0], LX[1]], fenda: 1, ab: 1, reg: 5 };
  // descansos na beira da estrada: [x, y, o que a placa diz]
  const POUSOS = [[112, 138, 'Norte: Serra Branca. Sul: Mata Velha.'], [215, 208, 'Leste: Miragem. Oeste: Vila Ramagem. Norte: a Encruzilhada.'], [313, 166, 'Norte: Terras de Brasa e Forte Caldeira. Sul: Miragem.'], [200, 132, 'Encruzilhada. Oeste: Mata Velha. Leste: Terras de Brasa. Norte: Beira do Véu. Sul: Deserto de Âmbar.'], [136, 65, 'Oeste: Nevália. Leste: Última Luz.'], [235, 74, 'Norte: Última Luz. Leste: Forte Caldeira.'], [262, 38, 'Leste: não vá sem companhia.'], [46, 150, 'Sul: Porto Alvorada. Norte: Serra Branca.']];

  const hash = (x, y, s) => hash2(x, y, SEED + s);
  // o mesmo ruído do 00-core, com os pontos da grade guardados: o mapa tem 90 mil casas
  function ruido(f, s) {
    const lw = Math.ceil(W * f) + 2, lh = Math.ceil(H * f) + 2, g = new Float32Array(lw * lh);
    for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) g[j * lw + i] = hash2(i, j, s);
    return (x, y) => { x *= f; y *= f; const i = x | 0, j = y | 0, k = j * lw + i; let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = g[k] + (g[k + 1] - g[k]) * u, b = g[k + lw] + (g[k + lw + 1] - g[k + lw]) * u; return a + (b - a) * v; };
  }
  const ruido3 = (f, s) => { const a = ruido(f, s), b = ruido(f * 2.1, s + 7), c = ruido(f * 4.3, s + 13); return (x, y) => a(x, y) * 0.6 + b(x, y) * 0.3 + c(x, y) * 0.1; };
  const dentroDe = (c, x, y, f) => x >= c.x - (f | 0) && y >= c.y - (f | 0) && x < c.x + CW + (f | 0) && y < c.y + CH + (f | 0);

  // ------------------------------------------------------------ uma cidade
  function cidade(c) {
    const p = Wd.Painter(CW, CH, '.'), i = c.i, r = ['=', '|', '+', '=', '+', '='][i];
    // estação ao norte: prédio, trilhos e plataforma
    p.rect(8, 5, 28, 2, ':'); p.house('estacao', 15, 1, 14, 3, 7, c.casa2, 2); p.rect(15, 5, 14, 1, 'W');
    p.rect(0, 7, CW, 1, '‡'); p.rect(11, 8, 22, 2, '|');
    p.set(11, 9, 'L').set(32, 9, 'L').set(13, 8, 'e').set(14, 8, 'e').set(31, 8, 'x').set(30, 8, 'r');
    // ruas e praça
    p.rect(21, 10, 2, 24, r); p.rect(0, 20, CW, 2, r); p.rect(16, 15, 12, 12, r);
    p.rect(4, 17, 13, 2, r); p.rect(28, 17, 12, 2, r); p.rect(4, 28, 17, 2, r); p.rect(23, 28, 17, 2, r); p.rect(13, 14, 4, 2, r); p.rect(28, 14, 4, 2, r);
    p.house('loja', 4, 12, 7, 3, 3, c.casa, 2); p.house('forja', 33, 12, 7, 3, 3, c.casa2, 2);
    p.house('pouso', 4, 23, 8, 3, 3, c.casa2, 2); p.house('mestre', 32, 23, 8, 3, 3, c.casa, 2);
    p.house('a', 12, 11, 4, 2, 1, c.casa2, 1); p.house('b', 29, 11, 4, 2, 2, c.casa, 1);
    p.set(4, 17, 'r').set(5, 17, 'x').set(9, 17, 'm'); p.set(38, 17, 'A').set(39, 17, 'k'); p.set(4, 28, 'l').set(39, 28, 'K');
    for (const [x, y] of [[16, 15], [27, 15], [16, 26], [27, 26], [20, 12], [23, 12], [20, 31], [23, 31], [3, 19], [40, 19]]) p.set(x, y, 'L');
    p.set(17, 26, 'e').set(18, 26, 'e').set(25, 26, 'e').set(26, 26, 'e');
    // cerca, com aberturas nas ruas; ao norte, os trilhos passam livres
    const q = c.cerca;
    for (let y = 10; y < 33; y++) for (const x of [1, 42]) if (y < 19 || y > 22) p.set(x, y, q);
    for (let x = 1; x < 43; x++) if (x < 20 || x > 23) p.set(x, 32, q);
    // o que cada praça tem de seu
    if (i === 0) { p.set(21, 20, 'F'); p.rect(0, 30, 19, 4, '~'); p.rect(0, 29, 3, 1, '~'); p.rect(7, 30, 2, 3, '|'); p.rect(14, 30, 2, 3, '|'); p.set(10, 29, 'r').set(12, 29, 'x').set(17, 29, 'x'); for (let y = 23; y < 29; y++) p.set(1, y, 'f'); }
    if (i === 1) { p.set(18, 18, 'E').set(25, 23, 'E'); }
    if (i === 2) { p.rect(20, 19, 4, 4, '~'); for (const [x, y] of [[19, 18], [24, 18], [19, 23], [24, 23], [30, 24], [14, 24]]) p.set(x, y, '¥'); p.set(18, 24, 'm'); p.set(13, 17, 'm').set(30, 17, 'm'); }
    if (i === 3) { p.rect(21, 20, 2, 2, '≈'); for (const [x, y] of [[20, 19], [23, 19], [20, 22], [23, 22]]) p.set(x, y, '¢'); }
    if (i === 5) { p.rect(20, 19, 4, 4, '´'); p.set(24, 23, '¬').set(29, 24, '¬'); p.set(19, 18, 'Z'); }
    const arv = ['T', 'Y', '¥', 'D', 'C', 'P'][i];
    p.scatter(2, 10, 40, 22, arv, i === 2 || i > 2 ? 0.035 : 0.06, 40 + i); p.scatter(2, 10, 40, 22, i < 2 ? ',' : i === 5 ? 'o' : ';', 0.05, 50 + i); if (i < 2) p.scatter(2, 10, 40, 22, '"', 0.05, 60 + i);
    p.scatter(0, 0, CW, 6, arv, 0.28, 70 + i);
    return p;
  }
  // [papel, x, y, para onde olha] dentro do quadro da cidade
  const POSTOS = [['chefe', 25, 9, 0], ['guiche', 18, 9, 0], ['loja', 8, 17, 0], ['forja', 35, 17, 0], ['pouso', 8, 28, 0], ['mestre', 34, 28, 0]];
  const CHEGA = [22, 9]; // casa da plataforma em que se desce do trem

  // ------------------------------------------------------------ o mapa inteiro
  let lista = null, vias = null;
  function faz(spec) {
    const m = Wd.makeMap(spec, W, H), GI = G.D.G_IX, OI = G.D.O_IX, N = W * H, at = (x, y) => y * W + x;
    m.grande = 1; m.zona = new Uint8Array(N); m.bstyle = {};
    // --- por onde passam estradas e trilhos (tudo o mais se afasta deles)
    const D = new Uint8Array(N).fill(99), fila = [], poe = (x, y) => { if (m.inside(x, y) && D[at(x, y)]) { D[at(x, y)] = 0; fila.push(at(x, y)); } };
    const reta = (l, f) => { for (let i = 0; i < l.length - 1; i++) { let [x, y] = l[i]; const [a, b] = l[i + 1], dx = Math.abs(a - x), dy = -Math.abs(b - y), sx = x < a ? 1 : -1, sy = y < b ? 1 : -1; let e = dx + dy; for (;;) { f(x, y); if (x === a && y === b) break; const q = 2 * e; if (q >= dy) { e += dy; x += sx; } if (q <= dx) { e += dx; y += sy; } } } };
    // as estradas balançam um pouco, sem sair do lugar nas pontas
    vias = A.ESTRADAS.map((l) => { const o = [l[0]]; for (let i = 0; i < l.length - 1; i++) { const [x, y] = l[i], [a, b] = l[i + 1], c = Math.hypot(a - x, b - y); if (c > 16) for (let k = 1, n = Math.floor(c / 9); k < n; k++) { const t = k / n, w = (hash(x + k, y + a, 3) - 0.5) * 5; o.push([Math.round(x + (a - x) * t - ((b - y) / c) * w), Math.round(y + (b - y) * t + ((a - x) / c) * w)]); } o.push(l[i + 1]); } return o; });
    vias.push([[187, 65], [187, 70], [LX[0], LX[1]]]);
    for (const l of vias.concat(A.TRILHOS)) reta(l, poe);
    for (const c of CID) for (let y = c.y; y < c.y + CH; y++) for (let x = c.x; x < c.x + CW; x++) poe(x, y);
    const portas = A.TEMAS.concat('lx').map((k) => G.D.MASMORRAS[k].porta), pontos = portas.map((p) => [p[1], p[2]]).concat(A.FERAS.map((f) => [f[2], f[3]]), A.PERDIDOS.map((f) => [f[1], f[2]]), POUSOS.map((f) => [f[0], f[1]]));
    for (const [x, y] of pontos) for (let j = -3; j <= 2; j++) for (let i = -3; i <= 3; i++) poe(x + i, y + j);
    for (let i = 0; i < fila.length; i++) { const c = fila[i], x = c % W, y = (c - x) / W, d = D[c] + 1; if (d > 40) continue; if (x && D[c - 1] > d) { D[c - 1] = d; fila.push(c - 1); } if (x < W - 1 && D[c + 1] > d) { D[c + 1] = d; fila.push(c + 1); } if (y && D[c - W] > d) { D[c - W] = d; fila.push(c - W); } if (y < H - 1 && D[c + W] > d) { D[c + W] = d; fila.push(c + W); } }
    // --- de quem é cada casa, e o mar em volta
    const mar = new Uint8Array(N), baia = [[20, 217, 16, 9], [0, 100, 12, 22], [351, 236, 34, 16], [352, 24, 22, 12], [176, 0, 26, 9], [118, 255, 16, 10], [214, 255, 14, 12]];
    const ta = ruido(0.055, SEED), tb = ruido(0.055, SEED + 5), tc = ruido(0.09, SEED + 9), td = ruido(0.2, SEED + 11);
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      const wx = x + (ta(x, y) - 0.5) * 34, wy = y + (tb(x, y) - 0.5) * 34;
      let z = 0, bd = 1e9; for (const s of A.SEM) { const d = (wx - s[1]) ** 2 + (wy - s[2]) ** 2; if (d < bd) { bd = d; z = s[0]; } }
      const b = Math.min(x, y, W - 1 - x, H - 1 - y); let a = b < 24 ? b - 5 - tc(x, y) * 13 : 9;
      for (const [cx, cy, rx, ry] of baia) { const q = (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry) + (td(x, y) - 0.5) * 5; if (q < a) a = q; }
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const k = at(x + i, y + j), longe = D[k]; m.zona[k] = z; const q = longe < 4 ? Math.max(a, 4) : longe < 8 ? Math.max(a, longe - 4 > 2 ? a : 2) : a; mar[k] = q < -4 ? 3 : q < 0 ? 2 : q < 3 ? 1 : 0; }
    }
    for (const c of CID) for (let y = c.y - 3; y < c.y + CH + 3; y++) for (let x = c.x - 3; x < c.x + CW + 3; x++) m.zona[at(x, y)] = c.reg;
    // --- chão, morros e árvores
    const manchas = ruido3(0.075, SEED + 40), serras = ruido(0.09, SEED + 60), matas = ruido3(0.13, SEED + 70);
    const agua = (k, z) => { m.g[k] = GI[REG[z].agua]; m.o[k] = 0; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = at(x, y), z = m.zona[k], R = REG[z];
      if (mar[k]) { m.g[k] = mar[k] === 1 ? GI.sand : mar[k] === 2 ? GI.water : GI.deep; if (mar[k] === 1 && D[k] > 3) { const h = hash(x, y, 31); if (h < 0.02) m.o[k] = OI[z === 2 ? 'palmeira' : 'boulder']; else if (h < 0.05) m.o[k] = OI.rock; } continue; }
      const n1 = manchas(x, y), d = D[k];
      m.g[k] = GI[n1 > 0.6 ? R.alt : R.nat];
      if (d < 3) continue;
      if (d > 5 && serras(x, y) > 0.79) { m.o[k] = OI.cliff; m.g[k] = GI[z === 3 ? 'snow' : z === 2 ? 'sand' : 'rock']; continue; }
      const f = matas(x, y);
      if (f > 1 - R.mata - Math.min(0.05, d * 0.003)) { m.o[k] = OI[R.arv[Math.floor(hash(x, y, 9) * R.arv.length)]]; continue; }
      const h = hash(x, y, 21); let acc = 0; if (n1 <= 0.6) for (const o in R.deco) { acc += R.deco[o]; if (h < acc) { m.o[k] = OI[o]; break; } }
    }
    // paredões de uma casa só viram pedra solta
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = at(x, y); if (m.o[k] === OI.cliff && (m.o[k - 1] === OI.cliff) + (m.o[k + 1] === OI.cliff) + (m.o[k - W] === OI.cliff) + (m.o[k + W] === OI.cliff) < 2) m.o[k] = OI.boulder; }
    // --- lagos e rios
    const rnd = mulberry32(SEED), int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    for (let n = 0, t = 0; n < 46 && t < 900; t++) {
      const cx = int(14, W - 15), cy = int(14, H - 15), rx = int(2, 6), ry = int(2, 4), k = at(cx, cy); if (D[k] < rx + 4 || mar[k]) continue; n++;
      const z = m.zona[k]; for (let y = cy - ry - 2; y <= cy + ry + 2; y++) for (let x = cx - rx - 2; x <= cx + rx + 2; x++) { if (!m.inside(x, y) || D[at(x, y)] < 2) continue; const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (hash(x, y, 80) - 0.5) * 0.35; if (d < 1) { m.g[at(x, y)] = GI[z === 3 && n % 2 ? 'ice' : REG[z].agua]; m.o[at(x, y)] = 0; } else if (d < 1.6) { m.g[at(x, y)] = GI[z === 4 ? 'ash' : z === 5 ? 'obsidian' : z === 3 ? 'snow' : 'sand']; m.o[at(x, y)] = z === 2 && hash(x, y, 81) < 0.25 ? OI.palmeira : z < 2 && hash(x, y, 81) < 0.12 ? OI.reeds : 0; } }
    }
    const rio = (l, w) => reta(l, (x, y) => { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const X = x + i + Math.round((vnoise(y * 0.16, 1, SEED + 90) - 0.5) * 6), Y = y + j + Math.round((vnoise(x * 0.16, 2, SEED + 91) - 0.5) * 6); if (m.inside(X, Y) && !CID.some((c) => dentroDe(c, X, Y, 1))) agua(at(X, Y), m.zona[at(X, Y)]); } });
    rio([[100, 104], [102, 132], [98, 160], [110, 188], [106, 214], [112, 246]], 3); rio([[194, 104], [186, 128], [212, 152], [194, 182], [204, 214], [208, 246]], 3); rio([[278, 116], [306, 138], [345, 136]], 3); rio([[232, 58], [222, 50], [222, 26], [218, 6]], 2);
    // --- estradas, trilhos, clareiras
    const limpa = (x, y, r, chao) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (m.inside(x + i, y + j) && i * i + j * j <= r * r + 1) { const k = at(x + i, y + j); if (!m.b[k]) m.o[k] = 0; if (G.D.GROUND[G.D.G_IDS[m.g[k]]].solid) m.g[k] = GI[REG[m.zona[k]].nat]; else if (chao) m.g[k] = GI[chao]; } };
    for (const [x, y] of pontos) limpa(x, y, 3);
    const trilha = (x0, y0, x1, y1, w) => Wd.carve(m, x0, y0, x1, y1, w, REG[m.zona[at(x0, y0)]].rua);
    for (const l of vias) for (let i = 0; i < l.length - 1; i++) trilha(l[i][0], l[i][1], l[i + 1][0], l[i + 1][1], 2);
    for (const l of A.TRILHOS) { reta(l, (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = at(x + i, y + j); m.o[k] = 0; } }); reta(l, (x, y) => { const k = at(x, y); m.g[k] = GI[G.D.GROUND[G.D.G_IDS[m.g[k]]].solid || m.g[k] === GI.bridge ? 'bridge' : 'dirt']; m.o[k] = OI.rail; }); }
    // --- cidades
    const ents = [], add = (e) => { ents.push(e); return e; }, nat = m.nat;
    for (const c of CID) {
      const p = cidade(c), pre = c.id + '_', at2 = (x, y) => [c.x + x, c.y + y]; m.nat = REG[c.reg].nat;
      p.g.forEach((l, j) => l.forEach((ch, i) => { const k = at(c.x + i, c.y + j); m.o[k] = 0; m.b[k] = 0; Wd.applyChar(m, c.x + i, c.y + j, ch, LEG); }));
      for (const q in p.bstyle) { const [a, b] = q.split(',').map(Number); m.bstyle[(c.x + a) + ',' + (c.y + b)] = p.bstyle[q]; }
      for (const [papel, x, y, dir] of POSTOS) add(A.npc(pre + papel, c.x + x, c.y + y, { dir }));
      A.PRACA[c.i].forEach((id, n) => add(A.npc(id, ...at2(n ? 26 : c.i ? 17 : 8, n ? 18 : c.i ? 24 : 31), { wander: c.i || n ? 1 : 0 })));
      for (const n of ['a', 'b', 'loja', 'forja', 'pouso', 'mestre']) { const [x, y] = p.doors[n]; add({ t: 'obj', x: c.x + x, y: c.y + y, art: 'none', solid: 1, keepObj: 1, text: { a: 'Trancada. Alguém lá dentro cantarola.', b: 'Uma placa diz: "Volto já". A tinta está velha.', loja: 'A loja atende aqui fora.', forja: 'Um bafo quente sai pela fresta. O atendimento é aqui fora.', pouso: 'Cheiro de lençol limpo. Fale com quem está na porta.', mestre: 'Alguém treina golpes lá dentro. O atendimento é aqui fora.' }[n] }); }
      add({ id: 'trem_' + c.i, t: 'obj', x: c.x + 14, y: c.y + 7, w: 16, h: 1, art: 'trem', solid: 1, keepObj: 1, script: 'ab_trem' });
      add({ id: 'sino_' + c.i, t: 'obj', x: c.x + 28, y: c.y + 8, art: 'sino', solid: 1, script: 'ab_sino' });
      add({ id: 'luz_' + c.i, t: 'save', x: c.x + 25, y: c.y + 16, art: 'statue' });
      add({ id: 'quadro_' + c.i, t: 'board', x: c.x + 18, y: c.y + 16, town: c.id });
      add({ t: 'sign', x: c.x + 15, y: c.y + 9, text: 'Estação ' + c.n + '. ' + c.d + ' Bilhetes no guichê.' });
      const R = REG[c.reg], placa = c.n + '. Lá fora: ' + R.n + ', nível ' + R.lvl[0] + ' a ' + R.lvl[1] + '. Quadro de contratos na praça.';
      add({ t: 'sign', x: c.x + 24, y: c.y + 33, text: placa });
      if (c.i === 1) add({ t: 'obj', x: c.x + 21, y: c.y + 20, w: 2, h: 2, art: 'arvorona', solid: 1, text: 'A Mãe-Árvore. O tronco tem nomes gravados, alguns de um tempo antes da ferrovia.' });
      if (c.i === 4) add({ t: 'obj', x: c.x + 21, y: c.y + 20, w: 2, h: 2, art: 'farol', solid: 1, text: 'O farol de Última Luz. Dizem que o Véu para exatamente onde a luz termina.' });
    }
    m.nat = nat;
    // --- entradas das masmorras
    const GRUTA = ['^^^^^^^', '^^^^^^^', '^^...^^'];
    for (const k of A.TEMAS.concat('lx')) {
      const T = G.D.MASMORRAS[k], [, x, y] = T.porta, z = m.zona[at(x, y)];
      GRUTA.forEach((l, j) => { for (let i = 0; i < 7; i++) { const q = at(x - 3 + i, y - 3 + j), par = l[i] === '^'; m.o[q] = par ? OI.cliff : 0; m.g[q] = GI[par ? 'rock' : REG[z].nat]; } });
      if (k === 'lx') { add({ id: 'linha', t: 'obj', x, y: y - 1, art: 'portal', solid: 1, script: 'ab_linha' }); add({ t: 'sign', x: x + 2, y, text: 'Linha Sem Fim. Um túnel que não estava no projeto. Desce, desce, e ninguém achou o fim. A partir do nível 14.' }); continue; }
      add({ id: 'porta_' + k, t: 'warp', x, y: y - 1, dir: 0, door: 1, art: 'boca', tema: k, get to() { return G.S.Dungeon.id(k, 1, G.S.Online.dia()); }, get tx() { return G.S.Dungeon.garante(this.to).start[0]; }, get ty() { return G.S.Dungeon.garante(this.to).start[1]; } });
      if (k === 'a12') Object.assign(ents[ents.length - 1], { cond: () => { const q = G.st.quests.ab12; return !!q && (q.done || q.stage >= 1); }, lockMsg: 'O Véu fecha o caminho como uma cortina pesada. Do outro lado, bem longe, uma luz de plataforma. Os sinos das seis estações ainda não tocaram juntos.' });
      add({ t: 'sign', x: x + 2, y, text: T.n + '. Nível ' + T.lvl[0] + ' a ' + T.nvChefe + ', ' + T.andares + ' andares. Muda todos os dias às 6 h.' });
      m.o[at(x - 2, y)] = OI[z === 5 ? 'crystal' : 'brazier'];
    }
    // --- pousos, encruzilhada e gente perdida
    POUSOS.forEach(([x, y, t], i) => { m.o[at(x - 2, y - 2)] = OI.log; m.o[at(x, y - 3)] = OI.log; m.o[at(x - 1, y - 2)] = OI.campfire; m.o[at(x - 3, y - 2)] = OI.tent; add({ id: 'pouso_' + i, t: 'save', x: x + 1, y: y - 2, art: 'statue' }); add({ t: 'sign', x: x + 2, y: y - 1, text: t }); });
    add(A.npc('ab_estalo', 201, 129));
    for (const [id, x, y] of A.PERDIDOS) { add(A.npc(id, x, y)); m.o[at(x + 1, y)] = OI.campfire; }
    // --- dá para chegar em tudo?
    const livreS = (k) => { const b = m.b[k]; if (b === 3) return true; if (b) return false; if (G.D.GROUND[G.D.G_IDS[m.g[k]]].solid) return false; const o = G.D.O_IDS[m.o[k]]; return !(o && G.D.OBJ[o].solid); };
    let R = null;
    const alcance = () => { const V = new Uint8Array(N), f = new Int32Array(N), dura = new Uint8Array(N); let a = 0, b = 0; for (const e of ents) if (e.t !== 'warp' && e.t !== 'enemy' && e.t !== 'item') for (let j = 0; j < (e.h || 1); j++) for (let i = 0; i < (e.w || 1); i++) dura[at(e.x + i, e.y + j)] = 1; f[b++] = at(CID[0].x + CHEGA[0], CID[0].y + CHEGA[1]); V[f[0]] = 1; while (a < b) { const c = f[a++], x = c % W; for (const k of [x ? c - 1 : -1, x < W - 1 ? c + 1 : -1, c - W, c + W]) if (k >= 0 && k < N && !V[k] && !dura[k] && livreS(k)) { V[k] = 1; f[b++] = k; } } return (R = V); };
    alcance();
    // um caminho de uma casa até o lugar já alcançado mais perto
    const abre = (x, y) => { if (R[at(x, y)]) return; let b = null, bd = 1e9; for (let j = Math.max(0, y - 45); j < Math.min(H, y + 45); j++) for (let i = Math.max(0, x - 45); i < Math.min(W, x + 45); i++) if (R[at(i, j)]) { const d = Math.abs(i - x) + Math.abs(j - y); if (d < bd) { bd = d; b = [i, j]; } } if (b) { Wd.carve(m, x, y, b[0], y, 1); Wd.carve(m, b[0], y, b[0], b[1], 1); alcance(); } };
    for (const [x, y] of pontos) abre(x, y + (POUSOS.some((q) => q[0] === x && q[1] === y) || portas.some((q) => q[1] === x && q[2] === y) ? 0 : 1));
    // --- feras com nome
    const vazio = new Set(ents.flatMap((e) => { const o = []; for (let j = 0; j < (e.h || 1); j++) for (let i = 0; i < (e.w || 1); i++) o.push(at(e.x + i, e.y + j)); return o; }));
    const bichos = [], serve = (x, y, dist) => { const k = at(x, y); return R[k] && !vazio.has(k) && !CID.some((c) => dentroDe(c, x, y, 3)) && !bichos.some((b) => Math.abs(b[0] - x) + Math.abs(b[1] - y) < dist); };
    A.FERAS.forEach(([id, nv, x, y], i) => { add({ id: 'fera_' + i, t: 'enemy', x, y, mon: id, group: [[id, nv]], boss: 1, wander: 2, volta: 900 }); vazio.add(at(x, y)); bichos.push([x, y]); for (const [a, b, o] of [[-3, -1, 'bones'], [2, -2, 'skull'], [3, 1, 'bones']]) if (!m.o[at(x + a, y + b)]) m.o[at(x + a, y + b)] = OI[o]; });
    // --- ruínas com baú, longe da estrada
    const cercania = (x, y) => D[at(x, y)], nivel = (x, y) => nivelEm(m, x, y), sorte = (l) => l[Math.floor(rnd() * l.length)];
    const grupo = (x, y, forte) => {
      const z = m.zona[at(x, y)], nv = nivel(x, y), praia = m.gAt(x, y) === 'sand' && z < 2, l = A.BICHOS[z].filter((id) => Math.abs(G.D.MON[id].lvl - nv) <= (z < 2 ? 2 : 4) && (z > 1 || id !== 'caranguejo' || praia)), r = rnd();
      const n = nv <= 2 ? (r < 0.75 ? 1 : 2) : (r < 0.42 ? 1 : r < 0.9 ? 2 : 3) + (forte ? 1 : 0), o = [], base = sorte(l);
      for (let i = 0; i < Math.min(4, n); i++) o.push([rnd() < 0.6 ? base : sorte(l), Math.max(1, Math.min(21, nv + int(-1, forte ? 1 : 0)))]);
      return o;
    };
    const bicho = (id, x, y, forte) => { const g = grupo(x, y, forte), cap = g.slice().sort((a, b) => G.D.MON[b[0]].lvl - G.D.MON[a[0]].lvl)[0][0]; add({ id, t: 'enemy', x, y, mon: cap, group: g, wander: 3, volta: 240 }); vazio.add(at(x, y)); bichos.push([x, y]); };
    const RUINAS = [['#.##.', '#...#', '....#', '##.##'], ['x.rx', '....', 'l..l'], ['I...I', '.;.;.', 'I...I'], ['.S.', '...', "o'."]], tesouros = [];
    for (let t = 0; t < 6000 && tesouros.length < 40; t++) {
      const x = int(16, W - 20), y = int(16, H - 18), k = at(x, y); if (D[k] < 9 || !R[k] || tesouros.some((q) => Math.abs(q[0] - x) + Math.abs(q[1] - y) < 26) || !serve(x, y, 9)) continue;
      const z = m.zona[k], nv = nivel(x, y), n = tesouros.length; tesouros.push([x, y]); limpa(x, y, 3);
      const est = sorte(RUINAS); m.nat = REG[z].nat; m.spec.floor = REG[z].nat; est.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.' || !j) Wd.applyChar(m, x - 2 + i, y - 2 + j, l[i], LEG); }); m.nat = nat;
      m.o[k] = 0; add({ id: 'ab_bau' + n, t: 'chest', x, y, lock: rnd() < 0.3 ? 10 + Math.floor(nv / 3) : undefined, loot: [['gen', nv, rnd() < 0.3 ? 'raro' : null], ['gold', 14 + nv * 8], [nv < 5 ? 'pocao' : nv < 12 ? 'pocao_maior' : 'pocao_superior', int(1, 2)]] }); vazio.add(k);
      for (const [a, b] of [[0, 3], [3, 1], [-3, 1], [1, 3]]) if (R[at(x + a, y + b)] && !m.tileSolid(x + a, y + b)) { bicho('g' + n, x + a, y + b, 1); break; }
    }
    alcance(); for (const [x, y] of tesouros) if (![[0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => R[at(x + a, y + b)])) abre(x, y + 1);
    // --- monstros soltos e coisas para catar
    let ne = 0; for (let t = 0; t < 26000 && ne < 330; t++) { const x = int(8, W - 9), y = int(8, H - 9), d = cercania(x, y); if (d < 4 || !serve(x, y, d < 16 ? 10 : 12)) continue; bicho('w' + ne++, x, y); }
    let nc = 0; for (let t = 0; t < 4000 && nc < 84; t++) { const x = int(8, W - 9), y = int(8, H - 9); if (cercania(x, y) < 6 || !serve(x, y, 3) || m.o[at(x, y)]) continue; add({ id: 'c' + nc++, t: 'item', x, y, item: REG[m.zona[at(x, y)]].erva, n: 1 }); vazio.add(at(x, y)); }
    m.spec.bstyle = m.bstyle; m.R = R;
    // aparência que muda com o lugar
    const cid = (x, y) => CID.find((c) => dentroDe(c, x, y, 0));
    m.cliffEm = (x, y) => (m.inside(x, y) ? REG[m.zona[at(x, y)]].serro : 'rockwall');
    m.wallEm = (x, y) => { const c = cid(x, y); return c ? ['castle', 'palisade', 'arenito', 'castle', 'void', 'castle'][c.i] : m.cliffEm(x, y) === 'rockwall' ? 'ruins' : m.cliffEm(x, y); };
    lista = ents;
    return m;
  }
  // nível dos monstros: sobe conforme a gente se afasta da cidade da região
  function nivelEm(m, x, y) {
    const z = m.zona[y * W + x], c = CID.find((q) => q.reg === z), [a, b] = REG[z].lvl;
    return Math.round(a + (b - a) * clamp((Math.hypot(x - c.x - CW / 2, y - c.y - CH / 2) - 26) / 62, 0, 1));
  }
  const mapa = () => Wd.build(G.D.MAPS[ID]);
  G.D.MAPS[ID] = {
    id: ID, name: 'Mundo aberto', region: 'Linha da Aurora', biome: 'field', nat: 'grass', music: null, online: 1, aberto: 1, bdef: 'red', faz,
    start: [CID[0].x + CHEGA[0], CID[0].y + CHEGA[1], 0], get ents() { if (!lista) mapa(); return lista; },
  };

  // ------------------------------------------------------------ onde estou
  const ativo = () => !!(G.st && G.st.online && G.st.on && G.st.on.ab);
  const cidadeEm = (x, y) => CID.find((c) => dentroDe(c, x, y, 0)) || null;
  // número do lugar: 0 a 5 regiões, 6 a 11 cidades
  const codigo = (x, y) => { const c = cidadeEm(x, y); return c ? 6 + c.i : mapa().zona[y * W + x]; };
  // nome, música e luz de um lugar
  function lugar(cod) {
    if (cod >= 6) { const c = CID[cod - 6], R = REG[c.reg]; return { cod, c, R, n: c.n, sub: R.n, music: c.music, biome: 'village', bbiome: 'village', tint: null }; }
    const R = REG[cod]; return { cod, c: null, R, n: R.n, sub: 'Nível ' + R.lvl[0] + ' a ' + R.lvl[1], music: R.music, biome: R.biome, bbiome: R.bbiome || R.biome, tint: R.tint || null };
  }
  const nome = (cod) => (cod >= 0 && cod < 12 ? lugar(cod).n : 'Mundo aberto');
  // a última cidade por onde passei: é lá que se acorda e para lá que o pergaminho leva
  function casa() { const c = CID[(G.st && G.st.on && G.st.on.cid) | 0] || CID[0]; return { map: ID, x: c.x + CHEGA[0], y: c.y + CHEGA[1], dir: 0, n: c.n, c }; }
  const cidadeDe = (id) => CID.find((c) => c.id === id);
  // casa em que estou no mundo de fora (dentro de uma masmorra, vale a porta dela)
  function meuPonto() {
    const w = G.st.world; if (w.map === ID) return [w.x, w.y];
    const D = G.S.Dungeon.le(w.map); if (D) return D.T.porta.slice(1);
    const c = casa(); return [c.x, c.y];
  }
  const dist = (id) => { const c = cidadeDe(id), [x, y] = meuPonto(); return Math.hypot(c.x + CW / 2 - x, c.y + CH / 2 - y); };

  // ------------------------------------------------------------ o que já foi visto do mapa
  const LX8 = Math.ceil(W / CEL), LY8 = Math.ceil(H / CEL), visao = { txt: null, b: null };
  const HEX = '0123456789abcdef';
  function vistos() { const t = (G.st.on.vis = G.st.on.vis || ''); if (visao.txt !== t || !visao.b) { visao.txt = t; visao.b = new Uint8Array(LX8 * LY8); for (let i = 0; i < t.length; i++) { const v = Math.max(0, HEX.indexOf(t[i])); for (let j = 0; j < 4; j++) if (v & (1 << j)) visao.b[i * 4 + j] = 1; } } return visao.b; }
  function enxerga(x, y) {
    const b = vistos(), cx = Math.floor(x / CEL), cy = Math.floor(y / CEL); let muda = false;
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) { const a = cx + i, c = cy + j; if (a < 0 || c < 0 || a >= LX8 || c >= LY8 || b[c * LX8 + a]) continue; b[c * LX8 + a] = 1; muda = true; }
    if (muda) { let s = ''; for (let i = 0; i < b.length; i += 4) s += HEX[b[i] | (b[i + 1] << 1) | (b[i + 2] << 2) | (b[i + 3] << 3)]; G.st.on.vis = visao.txt = s; }
    return muda;
  }

  // ------------------------------------------------------------ trem
  const comp = (l) => { let s = 0; for (let i = 0; i < l.length - 1; i++) s += Math.abs(l[i + 1][0] - l[i][0]) + Math.abs(l[i + 1][1] - l[i][1]); return s; };
  const TRECHO = A.TRILHOS.map((l) => comp(l) + CW);
  // caminho mais curto pelo anel: { d (casas), sentido, paradas: [cidades, da partida à chegada] }
  function viagem(a, b) {
    const n = CID.length, vai = [a], volta = [a]; let d1 = 0, d2 = 0;
    for (let i = a; i !== b; i = (i + 1) % n) { d1 += TRECHO[i]; vai.push((i + 1) % n); }
    for (let i = a; i !== b; i = (i + n - 1) % n) { d2 += TRECHO[(i + n - 1) % n]; volta.push((i + n - 1) % n); }
    return d1 <= d2 ? { d: d1, sentido: 1, paradas: vai } : { d: d2, sentido: -1, paradas: volta };
  }
  const preco = (a, b) => (a === b ? 0 : Math.round((15 + viagem(a, b).d * 0.5 + Math.max(CID[a].lvl, CID[b].lvl) * 8) / 5) * 5);
  // o guichê: para onde e quanto custa
  function guiche(i) {
    const ops = viagens(i).map(({ c, p }) => { const tem = G.st.gold >= p; return { label: c.n + ' · ' + fmtGold(p) + ' de ouro' + (tem ? '' : ' (falta ouro)'), go: tem ? [['fn', () => { embarca(i, c.i); }]] : [['say', c.id && CID[i].id + '_guiche', 'Para ' + c.n + ' são ' + fmtGold(p) + ' de ouro, e você tem ' + fmtGold(G.st.gold) + '. A estrada é de graça!']] }; });
    return { wait: { t: 'choice', o: {}, opts: ops.concat([{ label: 'Agora não.', go: [['end']] }]) } };
  }
  const viagens = (i) => CID.filter((c) => c.i !== i).map((c) => ({ c, p: preco(i, c.i), v: viagem(i, c.i) })).sort((a, b) => a.p - b.p);
  // paga e parte. O destino vai para o salvamento na hora: quem fecha o jogo no meio da viagem acorda na chegada
  function embarca(a, b) {
    const p = preco(a, b), st = G.st; if (a === b || st.gold < p) return false;
    st.gold -= p; st.on.trem = [a, b]; st.on.viagens = (st.on.viagens | 0) + 1;
    G.emit('ab:trem', { a, b, p }); return true;
  }
  // desceu do trem: já estou na plataforma da cidade nova
  function desembarca() { const t = G.st.on.trem; delete G.st.on.trem; if (!Array.isArray(t) || !CID[t[1]]) return null; G.st.on.cid = t[1]; const c = casa(); Object.assign(G.st.world, { map: ID, x: c.x, y: c.y, dir: 0 }); return c; }
  const TREM = /^on_trem_([0-5])_([0-5])$/, canalTrem = (a, b) => 'on_trem_' + a + '_' + b;

  // ------------------------------------------------------------ carimbos e sinos
  function marcaUm(q, pre, i, frase) {
    if (G.st.flags[pre + i]) return false;
    G.st.flags[pre + i] = 1; const n = CID.filter((c) => G.st.flags[pre + c.i]).length;
    G.notify(frase + ' (' + n + ' de 6)', '#fee761', 'star');
    if (n === 6) { if (q === 'ab_selos') G.S.Quest.complete(q); else G.S.Quest.advance(q); }
    return true;
  }
  const carimba = (i) => marcaUm('ab_selos', 'ab_selo', i, 'Carimbo de ' + CID[i].n);
  function sino(ent) {
    const i = +String(ent).slice(-1) || 0, q = G.st.quests.ab12, c = CID[i], ult = A.LINHA.filter((l) => l.c === i).pop(), fala = (t) => ({ wait: { t: 'say', who: '', text: t, o: {} } });
    if (q && !q.done && q.stage === 0 && !G.st.flags['ab_sino' + i]) { G.A.sfx('sino'); G.Render && (G.Render.shake = 3); marcaUm('ab12', 'ab_sino', i, 'O sino de ' + c.n + ' tocou!'); return fala('A nota se espalha pelos trilhos, cada vez mais longe. De algum lugar, outra responde.'); }
    if (G.st.quests[ult.id] && G.st.quests[ult.id].done) { G.A.sfx('sino'); return fala('O sino de ' + c.n + ' toca, claro e firme.'); }
    return fala('Você puxa a corda. O sino balança, e não sai som nenhum.');
  }

  // ------------------------------------------------------------ caminho: para onde a seta aponta
  // guia: { pid } ou { x, y, n } ou null. Sem guia, vale a missão principal
  let guia = null;
  const T = () => G.D.MASMORRAS;
  function pontoDe(q) { // 'ab_nilo', 'ab_ramagem_chefe', 'ab_ramagem/sino', 'a5' ou uma fera
    if (!q) return null;
    if (Array.isArray(q)) return { x: q[0], y: q[1], n: q[2] || '' };
    if (T()[q]) return { x: T()[q].porta[1], y: T()[q].porta[2] - 1, n: T()[q].n, tema: q };
    const f = A.FERAS.findIndex((v) => v[0] === q); if (f >= 0) return { x: A.FERAS[f][2], y: A.FERAS[f][3], n: G.D.MON[q].n };
    if (q.endsWith('/sino')) { const c = cidadeDe(q.slice(0, -5)); return { x: c.x + 28, y: c.y + 8, n: 'Sino de ' + c.n }; }
    const e = G.D.MAPS[ID].ents.find((s) => s.id === q); return e ? { x: e.x, y: e.y, n: e.name || '' } : null;
  }
  // alvos das missões em andamento: [{ x, y, n, q (missão), main }]
  function alvos() {
    const o = []; if (!ativo()) return o;
    for (const id of G.S.Quest.active()) {
      const d = G.D.QUESTS[id], s = G.st.quests[id].stage; let p = null;
      if (id.startsWith('abc_') || id.startsWith('abi_') || d.type === 'guild') { const t = A.TEMAS.find((k) => d.mon === T()[k].chefe); p = t ? pontoDe(t) : A.FERAS.some((f) => f[0] === d.mon) ? pontoDe(d.mon) : null; }
      else { let q = (A.ALVO[id] || [])[s]; if (typeof q === 'function') q = q(); const L = !q && s === 0 && A.LINHA.find((l) => l.id === id);
        if (L) { const [a, b] = meuPonto(), z = codigo(a, b), r = CID[L.c].reg; q = (z >= 6 ? CID[z - 6].reg : z) === r ? null : CID[L.c].id + '_chefe'; } // caçada numa região: até chegar nela, a seta leva à cidade de lá
 if (q && T()[q] && d.stages[s].kill && G.st.world.map !== ID && (G.S.Dungeon.le(G.st.world.map) || {}).tema === q) q = null; p = pontoDe(q); if (p && d.type === 'side' && !q) p = null; }
      if (p) o.push(Object.assign({ q: id, main: d.type === 'main' ? 1 : 0, t: d.n }, p));
    }
    return o.sort((a, b) => b.main - a.main);
  }
  // onde uma pessoa está no mundo de fora: { x, y, n, dica }, ou { dica } quando não dá para apontar
  function acha(g) {
    if (!g || !g.ab) return { dica: 'Está no Bastião da Fenda, que é outro mundo.' };
    const tr = TREM.exec(g.m); if (tr) { const c = CID[+tr[2]]; return { x: c.x + CHEGA[0], y: c.y + CHEGA[1], n: g.n, dica: 'No trem para ' + c.n }; }
    const D = G.S.Dungeon.le(g.m); if (D) return { x: D.T.porta[1], y: D.T.porta[2] - 1, n: g.n, dica: 'Em ' + D.T.n + ', andar ' + D.andar };
    const o = G.S.Mundo.outros.get(g.pid), p = g.m === G.st.world.map && o ? [o.x, o.y] : g.xy; if (g.m === ID && p) return { x: p[0], y: p[1], n: g.n, dica: nome(codigo(p[0], p[1])) };
    return { dica: 'Procurando onde ' + g.n + ' está…' };
  }
  // o que a seta mostra agora: { x, y, n, d (casas), sub, cor, pid }
  function rumo() {
    if (!ativo() || !G.st.world) return null; let p = null, cor = '#fee761', pid = null;
    if (guia && guia.pid) { const g = G.S.Mundo.gente.get(guia.pid); if (!g) guia = null; else { p = acha(g); pid = g.pid; cor = '#5fd3c7'; if (p.x == null) return { n: g.n, sub: p.dica, cor, pid }; } }
    if (!p && guia) p = guia.q ? alvos().find((a) => a.q === guia.q) || (guia = null) : guia;
    if (!p) p = alvos()[0] || null; if (!p) return null;
    const [x, y] = meuPonto(), d = Math.round(Math.hypot(p.x - x, p.y - y));
    return { x: p.x, y: p.y, n: p.n, d, dx: p.x - x, dy: p.y - y, sub: p.dica || p.t || '', cor: p.main === 0 ? '#f4ecd8' : cor, pid, dentro: G.st.world.map !== ID };
  }
  const segue = (g) => { guia = g; };
  // ouro e experiência do mundo aberto: a caminhada é mais longa, então cada luta rende menos
  const RITMO = 0.5;
  return { ID, W, H, CW, CH, CEL, LX8, LY8, REG, CID, CHEGA, POUSOS, RITMO, TREM, ativo, mapa, lugar, nome, codigo, cidadeEm, nivelEm, casa, dist, meuPonto, vistos, enxerga, viagem, preco, viagens, guiche, embarca, desembarca, canalTrem, carimba, sino, alvos, acha, rumo, segue, pontoDe, get guia() { return guia; }, get vias() { mapa(); return vias; } };
})();
G.S.Aberto = Aberto;

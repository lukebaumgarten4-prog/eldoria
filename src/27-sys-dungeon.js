// =====================================================================
//  ELDORIA · masmorras do modo online
//  Cada andar nasce de uma semente (tema + andar + dia): quem entra no
//  mesmo dia encontra exatamente o mesmo lugar, sem ninguém precisar
//  mandar o mapa pela rede. No dia seguinte tudo muda.
//  Endereço de um andar: on_m1_f2_d20443 (tema m1, andar 2, dia 20443)
// =====================================================================
const Dungeon = (() => {
  const RE = /^on_(m[1-4]|a[1-9]|a1[0-2]|fx|lx)_f(\d{1,3})_d(\d{4,6})$/; // m, fx: Bastião da Fenda · a, lx: mundo aberto
  const CW = 14, CH = 12; // tamanho de cada célula da grade de salas
  const FENDA_EXTRA = ['lobo', 'javali', 'fogo_fatuo', 'esqueleto', 'esqueleto_arqueiro', 'zumbi', 'acolito', 'bandido', 'arqueiro', 'lobo_atroz', 'rato_esgoto', 'cultista', 'harpia', 'urso_coruja', 'grifo', 'troll', 'verme', 'salamandra'];
  const temas = () => G.D.MASMORRAS;
  const nomeDe = (tema, andar, dia) => 'on_' + tema + '_f' + andar + '_d' + dia;
  function semente(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  // lê um endereço; null se não for um andar que existe
  function le(id) {
    const m = RE.exec(id || ''); if (!m) return null;
    const T = temas()[m[1]], andar = +m[2];
    if (!T || andar < 1 || andar > T.andares) return null;
    return { id, tema: m[1], andar, dia: +m[3], T, fenda: m[1] === 'fx' || m[1] === 'lx' };
  }
  const nivel = (d) => (d.fenda ? Math.min(60, d.tema === 'lx' ? 14 + Math.floor((d.andar - 1) * 0.6) : 1 + Math.floor((d.andar - 1) * 0.75)) : d.T.lvl[d.andar - 1]);
  const temChefe = (d) => (d.fenda ? d.andar % 5 === 0 : d.andar === d.T.andares);
  // onde se entra nela (mapa de fora)
  function entrada(tema) { const e = temas()[tema].porta; return { map: e[0], x: e[1], y: e[2] }; }
  // aparência do andar: a Fenda troca de cara a cada cinco andares
  const cara = (d) => (d.tema === 'lx' ? temas()['a' + (1 + ((Math.floor((d.andar - 1) / 5) * 5 + 10) % 12))] : d.fenda ? temas()['m' + (1 + (Math.floor((d.andar - 1) / 5) % 4))] : d.T);
  // guardiões de cinco em cinco andares
  const guardioes = (tema) => (tema === 'lx' ? G.D.ABERTO.TEMAS.map((k) => temas()[k].chefe) : G.D.FENDA_CHEFES);

  function solido(ch, leg) {
    const L = (leg && leg[ch]) || G.S.World.LEG[ch]; if (!L) return false;
    return !!((L[0] && G.D.GROUND[L[0]].solid) || (L[1] && G.D.OBJ[L[1]].solid));
  }
  // ------------------------------------------------------------ planta
  function planta(d, R) {
    const V = cara(d), chefe = temChefe(d);
    const int = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = (l) => l[Math.floor(R() * l.length)], chance = (p) => R() < p;
    const cols = d.fenda ? 3 : 4, rows = 3, alvo = chefe ? int(5, 6) : d.fenda ? int(6, 7) : int(8, 10);
    const W = cols * CW + 2, H = rows * CH + 2;
    const g = Array.from({ length: H }, () => Array(W).fill('#'));
    // --- quais células viram sala e como se ligam (árvore que cresce a partir da entrada)
    const viz = (c) => { const x = c % cols, y = Math.floor(c / cols), o = []; if (x > 0) o.push(c - 1); if (x < cols - 1) o.push(c + 1); if (y > 0) o.push(c - cols); if (y < rows - 1) o.push(c + cols); return o; };
    const ini = (rows - 1) * cols + int(0, cols - 1);
    const usadas = [ini], pai = { [ini]: -1 }, prof = { [ini]: 0 }, liga = [];
    for (let n = 0; n < 400 && usadas.length < alvo; n++) {
      const a = chance(0.62) ? usadas[usadas.length - 1] : pick(usadas);
      const l = viz(a).filter((b) => pai[b] == null); if (!l.length) continue;
      const b = pick(l); pai[b] = a; prof[b] = prof[a] + 1; usadas.push(b); liga.push([a, b]);
    }
    const grau = (c) => liga.filter(([a, b]) => a === c || b === c).length;
    const fim = usadas.slice().sort((a, b) => prof[b] - prof[a] || a - b)[0];
    const folhas = usadas.filter((c) => c !== ini && c !== fim && grau(c) === 1);
    const trancada = folhas.length && chance(0.85) ? pick(folhas) : -1;
    // atalhos, para nem tudo ser corredor sem saída
    let extra = 0;
    for (const a of usadas) for (const b of viz(a)) if (a < b && pai[b] != null && extra < 2 && ![a, b].includes(trancada) && !(chefe && (a === fim || b === fim)) && !liga.some(([p, q]) => (p === a && q === b) || (p === b && q === a)) && chance(0.35)) { liga.push([a, b]); extra++; }
    // --- salas
    const S = {};
    for (const c of usadas) {
      const ox = 1 + (c % cols) * CW, oy = 1 + Math.floor(c / cols) * CH, grande = chefe && c === fim;
      const w = grande ? 10 : int(6, 10), h = grande ? 8 : int(5, 8);
      const x = ox + 2 + int(0, 10 - w), y = oy + 2 + int(0, 8 - h);
      S[c] = { c, x, y, w, h, cx: x + ((w - 2) >> 1), cy: y + ((h - 2) >> 1) };
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[y + j][x + i] = '.';
    }
    // --- corredores de duas casas de largura
    const corr = [];
    const risca = (x0, y0, x1, y1) => { const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); let x = x0, y = y0; for (;;) { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) if (g[y + b][x + a] === '#') { g[y + b][x + a] = '.'; corr.push([x + a, y + b]); } if (x === x1 && y === y1) break; x += dx; y += dy; } };
    for (const [p, q] of liga) {
      const A = S[Math.min(p, q)], B = S[Math.max(p, q)];
      if (B.c - A.c === 1) { const mx = (B.c % cols) * CW; risca(A.cx, A.cy, mx, A.cy); risca(mx, A.cy, mx, B.cy); risca(mx, B.cy, B.cx, B.cy); }
      else { const my = Math.floor(B.c / cols) * CH; risca(A.cx, A.cy, A.cx, my); risca(A.cx, my, B.cx, my); risca(B.cx, my, B.cx, B.cy); }
    }
    // --- cantos roídos nas cavernas
    if (V.cova) for (const c of usadas) {
      const s = S[c];
      for (const [px, py, sx, sy] of [[s.x, s.y, 1, 1], [s.x + s.w - 1, s.y, -1, 1], [s.x, s.y + s.h - 1, 1, -1], [s.x + s.w - 1, s.y + s.h - 1, -1, -1]]) {
        const k = s.w >= 7 && s.h >= 6 && chance(0.5) ? 2 : chance(0.75) ? 1 : 0;
        for (let j = 0; j < k; j++) for (let i = 0; i < k - j; i++) g[py + j * sy][px + i * sx] = '#';
      }
    }
    return { d, V, R, int, pick, chance, W, H, g, S, usadas, liga, ini, fim, folhas, trancada, prof, pai, corr, chefe, cols };
  }
  // ------------------------------------------------------------ recheio
  const POCOES = (nv) => (nv < 6 ? ['pocao', 'eter'] : nv < 12 ? ['pocao_maior', 'eter'] : nv < 18 ? ['pocao_superior', 'eter_maior'] : ['pocao_suprema', 'eter_maior']);
  function grupo(p, nv, forte) {
    // na Fenda aparece de tudo; nas outras, os moradores de cada uma
    const ids = p.d.fenda ? Object.values(temas()).filter((t) => !t.ab || p.d.tema === 'lx').reduce((a, t) => a.concat((t.mons || []).filter((x) => !a.includes(x))), FENDA_EXTRA.slice()) : p.V.mons;
    const lista = ids.map((id) => G.D.MON[id]).filter((m) => Math.abs(m.lvl - Math.min(nv, 17)) <= (p.d.fenda ? 2 : 4));
    const r = p.R(), n = nv <= 2 ? (r < 0.7 ? 1 : 2) : (r < 0.45 ? 1 : r < 0.92 ? 2 : 3) + (forte ? 1 : 0), o = [];
    for (let i = 0; i < Math.min(3, n); i++) { const m = p.pick(lista); o.push([m.id, Math.max(1, nv + p.int(-1, forte ? 1 : 0))]); }
    return o;
  }
  function tenta(d, R) {
    const p = planta(d, R), { g, S, V, int, pick, chance } = p, nv = nivel(d), ents = [], pre = 'dg_' + d.id + '_';
    if (p.usadas.length < 4) return null;
    const ocup = new Set(), k = (x, y) => x + ',' + y;
    const livre = (x, y) => g[y] && g[y][x] === '.' && !ocup.has(k(x, y));
    const marca = (x, y) => { ocup.add(k(x, y)); return [x, y]; };
    // cantos de uma sala: longe das duas faixas por onde se passa
    const cantos = (s) => { const o = []; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (x !== s.cx && x !== s.cx + 1 && y !== s.cy && y !== s.cy + 1 && livre(x, y)) o.push([x, y]); return o; };
    const tira = (l) => { const c = pick(l); return c && marca(c[0], c[1]); };
    // escada encostada na parede de cima, fora do caminho do corredor
    const escada = (s, ch) => { const l = []; for (let x = s.x + 1; x < s.x + s.w - 1; x++) if (x !== s.cx && x !== s.cx + 1 && livre(x, s.y) && livre(x, s.y + 1) && g[s.y - 1][x] === '#') l.push(x); const x = pick(l); if (x == null) return null; marca(x, s.y); marca(x, s.y + 1); g[s.y][x] = ch; return [x, s.y]; };

    // --- entrada
    const eIni = escada(S[p.ini], 'u'); if (!eIni) return null;
    const sobe = d.fenda ? (d.andar % 5 === 1 ? null : d.andar - 1) : d.andar > 1 ? d.andar - 1 : null;
    const fora = entrada(d.tema);
    const vai = (andar, onde) => { const id = nomeDe(d.tema, andar, d.dia), P = () => { const s = garante(id); return onde === 'fim' ? s.fim : s.start; }; return { to: id, get tx() { return P()[0]; }, get ty() { return P()[1]; } }; };
    ents.push(Object.assign({ id: 'sobe', t: 'warp', x: eIni[0], y: eIni[1], dir: 0, door: 1 }, sobe ? null : { to: fora.map, tx: fora.x, ty: fora.y }));
    if (sobe) Object.defineProperties(ents[0], Object.getOwnPropertyDescriptors(vai(sobe, 'fim')));
    const start = [eIni[0], eIni[1] + 1, 0];
    const luz = tira(cantos(S[p.ini])); if (!luz) return null;
    ents.push({ id: 'luz', t: 'save', x: luz[0], y: luz[1], art: 'statue' });

    // --- saída ou chefe
    let saida = null;
    const F = S[p.fim], passa = pre + 'passa';
    if (p.chefe) {
      const gs = guardioes(d.tema), cid = d.fenda ? gs[(d.andar / 5 - 1) % gs.length] : d.T.chefe;
      marca(F.cx, F.cy); marca(F.cx + 1, F.cy);
      ents.push({ id: 'chefe', t: 'enemy', x: F.cx, y: F.cy, mon: cid, group: [[cid, d.fenda ? Math.max(G.D.MON[cid].lvl, nv + 1) : d.T.nvChefe]], boss: 1, wander: 0, passa, premio: pre + 'chefe', volta: 600 });
      const b = tira(cantos(F)); if (!b) return null;
      ents.push({ id: d.id + '_cc', t: 'chest', x: b[0], y: b[1], cond: 'flag:' + pre + 'chefe', loot: [['gen', nv + 1, nv >= 10 ? 'epico' : 'raro'], ['gold', 40 + nv * 22], [POCOES(nv)[0], 2]] });
    }
    if (!p.chefe || d.fenda) {
      const eFim = escada(F, 'v'); if (!eFim) return null;
      saida = [eFim[0], eFim[1] + 1, 0];
      const w = { id: 'desce', t: 'warp', x: eFim[0], y: eFim[1], dir: 0, door: 1 };
      if (p.chefe) { w.cond = 'flag:' + passa; w.lockMsg = 'Um selo roxo cobre a escada. Ele só se desfaz quando o guardião deste andar cair.'; }
      Object.defineProperties(w, Object.getOwnPropertyDescriptors(vai(d.andar + 1, 'start')));
      ents.push(w);
    }
    if (p.chefe) {
      const v = tira(cantos(F)); if (!v) return null;
      const f = entrada(d.tema);
      ents.push({ id: 'volta', t: 'obj', x: v[0], y: v[1], art: 'portal', cond: 'flag:' + passa, script: [['say', '', 'Uma fenda estável tremula no ar. Do outro lado, você vê a saída.'], ['choice', [['Atravessar.', [['warp', f.map, f.x, f.y, 0]]], ['Ainda não.', [['end']]]]]] });
      if (!saida) saida = [F.cx, F.cy + 2, 3];
    }

    // --- sala trancada: grade na boca dela e a alavanca em outra sala
    if (p.trancada >= 0) {
      const L = S[p.trancada], N = S[p.pai[p.trancada]], dif = L.c - N.c, fl = pre + 'a1', hint = 'Grades grossas. Uma corrente sobe pela parede e some no escuro: deve haver uma alavanca em outra sala.';
      const grade = dif === 1 ? [[L.x - 1, L.cy], [L.x - 1, L.cy + 1]] : dif === -1 ? [[L.x + L.w, L.cy], [L.x + L.w, L.cy + 1]] : dif > 0 ? [[L.cx, L.y - 1]] : [[L.cx, L.y + L.h]];
      grade.forEach(([x, y], i) => { ents.push({ id: 'g' + (i + 1), t: 'gate', x, y, w: Math.abs(dif) === 1 ? 1 : 2, flag: fl, hint }); marca(x, y); if (Math.abs(dif) !== 1) marca(x + 1, y); });
      const onde = p.usadas.filter((c) => c !== p.trancada && c !== p.ini && c !== p.fim).sort((a, b) => p.prof[b] - p.prof[a]);
      const la = onde.length ? tira(cantos(S[onde[int(0, Math.min(2, onde.length - 1))]])) : null; if (!la) return null;
      ents.push({ id: 'a1', t: 'lever', x: la[0], y: la[1], flag: fl });
      const b1 = tira(cantos(L)), b2 = chance(0.5) ? tira(cantos(L)) : null; if (!b1) return null;
      ents.push({ id: d.id + '_ct', t: 'chest', x: b1[0], y: b1[1], loot: [['gen', nv + 1, 'raro'], ['gold', 20 + nv * 12], [pick(POCOES(nv)), 2]] });
      if (b2) ents.push({ id: d.id + '_cu', t: 'chest', x: b2[0], y: b2[1], lock: 11 + Math.floor(nv / 3), loot: [['gen', nv, null], [pick(['pedra_afiar', 'minerio_ferro', 'fragmento_arcano', 'essencia_sombria']), 1]] });
    }

    // --- monstros e baús pelas salas
    let ne = 0, nb = 0;
    for (const c of p.usadas) {
      if (c === p.ini || c === p.trancada || (p.chefe && c === p.fim)) continue;
      const s = S[c], tesouro = p.folhas.includes(c), quantos = s.w * s.h >= 56 && chance(0.55) ? 2 : 1;
      for (let i = 0; i < quantos; i++) {
        const l = []; for (let y = s.y + 1; y < s.y + s.h - 1; y++) for (let x = s.x + 1; x < s.x + s.w - 1; x++) if (livre(x, y) && !(i && ents.some((e) => e.t === 'enemy' && Math.abs(e.x - x) + Math.abs(e.y - y) < 4))) l.push([x, y]);
        const e = tira(l); if (!e) continue;
        const gr = grupo(p, nv, tesouro && i === 0), cap = gr.slice().sort((a, b) => G.D.MON[b[0]].lvl - G.D.MON[a[0]].lvl)[0][0];
        ents.push({ id: 'e' + ++ne, t: 'enemy', x: e[0], y: e[1], mon: cap, group: gr, wander: 2, volta: 420 });
      }
      if (tesouro || chance(0.22)) { const b = tira(cantos(s)); if (b) ents.push({ id: d.id + '_c' + ++nb, t: 'chest', x: b[0], y: b[1], lock: tesouro && chance(0.35) ? 10 + Math.floor(nv / 3) : undefined, loot: tesouro ? [['gen', nv, chance(0.3) ? 'raro' : null], ['gold', 12 + nv * 7]] : [[pick(POCOES(nv)), int(1, 2)], ['gold', 8 + nv * 5]] }); }
    }

    // --- armadilhas nos corredores
    const trechos = p.corr.filter(([x, y]) => livre(x, y) && !ents.some((e) => Math.abs(e.x - x) + Math.abs(e.y - y) < 3));
    for (let i = 0, n = Math.min(4, 1 + Math.floor(nv / 5) + int(0, 1)); i < n && trechos.length; i++) { const [x, y] = trechos.splice(int(0, trechos.length - 1), 1)[0]; if (!livre(x, y)) continue; marca(x, y); ents.push({ id: 's' + (i + 1), t: 'spikes', x, y, dc: 11 + Math.floor(nv / 3), dmg: nv < 5 ? '1d6+1' : nv < 10 ? '2d6' : nv < 16 ? '3d6' : '4d6' }); }

    // --- enfeites
    const leg = V.legend || null;
    for (const c of p.usadas) {
      const s = S[c], l = [];
      for (let x = s.x + 1; x < s.x + s.w - 1; x++) if (livre(x, s.y) && g[s.y - 1][x] === '#') l.push(x);
      for (let i = 0; i < 2 && l.length; i++) { const x = l.splice(int(0, l.length - 1), 1)[0]; g[s.y][x] = V.luz || 't'; ocup.add(k(x, s.y)); }
      if (V.poca && c !== p.ini && !(p.chefe && c === p.fim) && s.w >= 8 && s.h >= 6 && chance(0.5)) {
        const q = pick([[s.x + 1, s.y + 1], [s.x + s.w - 3, s.y + s.h - 3], [s.x + s.w - 3, s.y + 1], [s.x + 1, s.y + s.h - 3]]);
        const a = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => [q[0] + i, q[1] + j]);
        if (a.every(([x, y]) => livre(x, y) && x !== s.cx && x !== s.cx + 1 && y !== s.cy && y !== s.cy + 1)) for (const [x, y] of a) { g[y][x] = V.poca; ocup.add(k(x, y)); }
      }
      for (const [x, y] of cantos(s)) { if (!chance(0.09) || ents.some((e) => Math.abs(e.x - x) + Math.abs(e.y - y) < 2)) continue; g[y][x] = pick(V.solidos); ocup.add(k(x, y)); }
    }
    for (let y = 0; y < p.H; y++) for (let x = 0; x < p.W; x++) if (livre(x, y)) {
      if (R() < 0.05) g[y][x] = pick(V.soltos);
      else if (V.chao2 && fbm(x * 0.17, y * 0.17, semente(d.id) % 9973) > 0.6) g[y][x] = V.chao2;
    }

    // --- confere: tudo o que importa dá para alcançar (e a alavanca, sem passar pela grade)
    const alcance = (fechado) => {
      const V2 = new Set([k(start[0], start[1])]), f = [[start[0], start[1]]], gr = new Set();
      if (fechado) for (const e of ents) if (e.t === 'gate') for (let i = 0; i < e.w; i++) gr.add(k(e.x + i, e.y));
      const bau = new Set(ents.filter((e) => ['chest', 'save', 'lever', 'obj'].includes(e.t)).map((e) => k(e.x, e.y)));
      while (f.length) { const [x, y] = f.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, q = k(X, Y); if (V2.has(q) || gr.has(q) || bau.has(q) || !g[Y] || !g[Y][X] || g[Y][X] === '#' || solido(g[Y][X], leg)) continue; V2.add(q); f.push([X, Y]); } }
      return V2;
    };
    const toca = (A, e) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => A.has(k(e.x + a, e.y + b)));
    const aberto = alcance(false), fechado = alcance(true);
    if (!ents.every((e) => toca(aberto, e))) return null;
    for (const e of ents) if ((e.t === 'lever' || e.t === 'enemy' || e.id === 'desce') && !toca(fechado, e)) return null;
    if (p.trancada >= 0 && ents.some((e) => e.id === d.id + '_ct' && toca(fechado, e))) return null;
    if (saida && !aberto.has(k(saida[0], saida[1]))) return null;
    if (ne < 3) return null;

    const linhas = g.map((r) => r.join(''));
    return Object.assign({
      id: d.id, name: d.T.n + (d.T.andares > 1 ? ' · andar ' + d.andar : ''), region: 'Nível ' + nv + (p.chefe ? ' · chefe' : ''), biome: V.biome, bbiome: V.bbiome, nat: V.nat, wall: V.wall, floor: V.nat,
      dark: V.dark, tint: V.tint, music: p.chefe ? 'final' : 'masmorra', lvl: [nv, nv + 1], online: 1, discXP: 0, legend: leg, ascii: () => linhas, start, fim: saida, ents,
    });
  }
  function faz(id) {
    const d = le(id); if (!d) return null;
    const R = mulberry32(semente(id));
    for (let i = 0; i < 200; i++) { const s = tenta(d, R); if (s) { s.tentativas = i + 1; return s; } }
    throw new Error('não consegui montar ' + id);
  }
  // registra o andar em G.D.MAPS (só na hora em que alguém precisa dele)
  function garante(id) { if (G.D.MAPS[id]) return G.D.MAPS[id]; if (!RE.test(id || '')) return null; const s = faz(id); if (s) G.D.MAPS[id] = s; return s; }
  // esquece os andares de outros dias
  function limpa(dia) { for (const id in G.D.MAPS) { const d = le(id); if (d && d.dia !== dia) { delete G.D.MAPS[id]; delete G.S.World.built[id]; } } }
  return { RE, le, id: nomeDe, nivel, temChefe, entrada, garante, limpa, faz };
})();
G.S.Dungeon = Dungeon;

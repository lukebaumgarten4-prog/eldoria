// =====================================================================
//  ELDORIA · mundo — montagem de mapas (ASCII + gerador), colisão, entidades
// =====================================================================
const World = (() => {
  const GI = G.D.G_IX, OI = G.D.O_IX, GD = G.D.GROUND, OD = G.D.OBJ, GIDS = G.D.G_IDS, OIDS = G.D.O_IDS;
  // legenda padrão: char -> [chão (null = natural do mapa), objeto, especial]
  const LEG = {
    '.': [null, null], ',': [null, 'flower'], '"': [null, 'tallgrass'], ':': ['dirt', null], '=': ['cobble', null], s: ['sand', null],
    '~': ['water', null], '&': ['deep', null], b: ['bridge', null], _: ['wood', null], '+': ['stone', null], '*': ['snow', null], '%': ['ash', null],
    T: [null, 'tree'], P: [null, 'pine'], D: [null, 'deadtree'], Y: [null, 'ltree'], Q: [null, 'ctree'], M: [null, 'mushtree'], B: [null, 'bush'],
    O: [null, 'boulder'], o: [null, 'rock'], f: [null, 'fence'], '#': [null, 'wall'], '^': ['rock', 'cliff'],
    w: [null, 'well'], F: ['cobble', 'fountain'], L: [null, 'lamp'], x: [null, 'crate'], r: [null, 'barrel'], h: [null, 'hay'], g: [null, 'grave'],
    A: [null, 'anvil'], k: [null, 'forge'], m: [null, 'stall'], n: [null, 'counter'], a: [null, 'altar'], v: [null, 'stdown'], u: [null, 'stup'],
    t: [null, 'torch'], I: [null, 'pillar'], p: [null, 'pot'], e: [null, 'bench'], S: [null, 'statue'], K: [null, 'scarecrow'], Z: [null, 'campfire'],
    l: [null, 'log'], j: [null, 'stump'], H: [null, 'tent'], X: ['farm', null], q: [null, 'reeds'], y: ['water', 'lily'], C: [null, 'crystal'], E: [null, 'lcrystal'],
    N: [null, 'banner'], V: [null, 'throne'], c: [null, 'cauldron'], i: [null, 'shelf'], z: [null, 'table'], U: [null, 'bed'], J: [null, 'tomb'],
    G: [null, 'stalag'], '[': ['carpet', null], ']': ['marble', null], '{': ['moss', null], '}': ['cave', null], '|': ['plank', null],
    '!': [null, 'candles'], $: [null, 'bookstack'], '<': [null, 'rack'], '>': [null, 'web'], '-': ['rune', null], ';': [null, 'bones'],
    "'": [null, 'skull'], '`': [null, 'mushroom'], '(': [null, 'chair'], ')': [null, 'rug'], '/': [null, 'roots'], '\\': [null, 'pipe'],
    R: { b: 1 }, W: { b: 2 }, d: { b: 3 }, '@': [null, null, 'spawn'],
  };
  const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]]; // baixo, esquerda, direita, cima
  const BSTYLES = ['red', 'blue', 'green', 'thatch', 'castle', 'temple', 'tree', 'stone', 'tent', 'dark', 'purple'];
  const built = {};

  function makeMap(spec, w, h) {
    const m = {
      id: spec.id, spec, w, h, name: spec.name, region: spec.region, biome: spec.biome || 'village', nat: spec.nat || 'grass',
      g: new Uint8Array(w * h), o: new Uint8Array(w * h), b: new Uint8Array(w * h), bs: new Uint8Array(w * h),
      wall: spec.wall || 'crypt', banner: spec.banner, anchors: {}, spawn: null, doors: [],
    };
    m.inside = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h;
    m.gAt = (x, y) => (m.inside(x, y) ? GIDS[m.g[y * m.w + x]] : 'void');
    m.objAt = (x, y) => (m.inside(x, y) ? OIDS[m.o[y * m.w + x]] : '');
    m.bAt = (x, y) => (m.inside(x, y) ? m.b[y * m.w + x] : 0);
    m.isWall = (x, y) => { if (!m.inside(x, y)) return true; const k = OIDS[m.o[y * m.w + x]]; return k === 'wall' || k === 'cliff'; };
    m.setG = (x, y, k) => { if (m.inside(x, y)) m.g[y * m.w + x] = GI[k]; };
    m.setO = (x, y, k) => { if (m.inside(x, y)) m.o[y * m.w + x] = k ? OI[k] : 0; };
    m.tileSolid = (x, y) => {
      if (!m.inside(x, y)) return true;
      const i = y * m.w + x, bb = m.b[i];
      if (bb === 1 || bb === 2) return true;
      if (GD[GIDS[m.g[i]]].solid) return true;
      const ok = OIDS[m.o[i]];
      return !!(ok && OD[ok].solid);
    };
    return m;
  }
  function applyChar(m, x, y, ch, legend) {
    const L = (legend && legend[ch]) || LEG[ch];
    const i = y * m.w + x;
    if (!L) { // marcador de âncora (dígitos, letras livres)
      m.g[i] = GI[m.spec.anchorGround || m.nat];
      (m.anchors[ch] || (m.anchors[ch] = [])).push([x, y]);
      return;
    }
    if (L.b) { m.g[i] = GI[m.nat]; m.b[i] = L.b; if (L.b === 3) m.doors.push([x, y]); return; }
    if (m.spec.herda && !L[0] && L[1] && L[1] !== 'wall') (m.orfaos || (m.orfaos = [])).push([x, y]);
    const gk = L[0] || (L[1] === 'wall' ? m.spec.floor || 'stone' : m.nat);
    m.g[i] = GI[gk];
    if (GI[gk] == null) throw new Error('chão desconhecido ' + gk + ' em ' + m.id);
    if (L[1]) { if (OI[L[1]] == null) throw new Error('objeto desconhecido ' + L[1]); m.o[i] = OI[L[1]]; }
    if (L[2] === 'spawn') m.spawn = [x, y];
  }
  // agrupa blocos de prédio e define o estilo de cada um
  function styleBuildings(m) {
    const seen = new Uint8Array(m.w * m.h);
    const def = m.spec.bdef || 'red';
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const i = y * m.w + x;
      if (!m.b[i] || seen[i]) continue;
      const comp = [], st = [[x, y]]; seen[i] = 1;
      while (st.length) {
        const [a, b2] = st.pop(); comp.push([a, b2]);
        for (const [dx, dy] of DIRS) { const nx = a + dx, ny = b2 + dy; if (!m.inside(nx, ny)) continue; const j = ny * m.w + nx; if (m.b[j] && !seen[j]) { seen[j] = 1; st.push([nx, ny]); } }
      }
      let style = def;
      const bst = m.spec.bstyle || {};
      for (const [a, b2] of comp) { const k = a + ',' + b2; if (bst[k]) style = bst[k]; }
      const si = Math.max(0, BSTYLES.indexOf(style));
      for (const [a, b2] of comp) m.bs[b2 * m.w + a] = si;
    }
  }
  function fromAscii(spec) {
    const rows = typeof spec.ascii === 'function' ? spec.ascii() : spec.ascii;
    if (rows.bstyle) spec.bstyle = Object.assign({}, spec.bstyle || {}, rows.bstyle);
    const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
    const m = makeMap(spec, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) applyChar(m, x, y, rows[y][x] || '.', spec.legend);
    inferAnchorGround(m); if (m.orfaos) herdaChao(m);
    return m;
  }
  // mapas com 'herda': o chão sob um móvel ou cristal copia o chão em volta (sem remendos)
  function herdaChao(m) {
    let falta = m.orfaos; delete m.orfaos;
    for (let volta = 0; volta < 6 && falta.length; volta++) {
      const orf = new Set(falta.map(([x, y]) => x + ',' + y)), resto = [], muda = [];
      for (const [x, y] of falta) {
        const cnt = {}; let best = null;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const X = x + i, Y = y + j; if ((!i && !j) || !m.inside(X, Y) || m.isWall(X, Y) || m.bAt(X, Y) || orf.has(X + ',' + Y)) continue;
          const gk = m.gAt(X, Y); if (GD[gk].solid || gk === 'bridge') continue; cnt[gk] = (cnt[gk] || 0) + (i && j ? 1 : 2);
        }
        for (const k in cnt) if (best == null || cnt[k] > cnt[best]) best = k;
        if (best) muda.push([x, y, best]); else resto.push([x, y]);
      }
      for (const [x, y, k] of muda) m.setG(x, y, k);
      if (!muda.length) break;
      falta = resto;
    }
  }
  // o chão sob NPCs/marcadores copia o chão mais comum dos vizinhos (caminho, piso...)
  function inferAnchorGround(m) {
    for (const k in m.anchors) for (const [x, y] of m.anchors[k]) {
      const cnt = {};
      for (const [dx, dy] of DIRS) { const gk = m.gAt(x + dx, y + dy); if (!m.inside(x + dx, y + dy) || GD[gk].solid) continue; cnt[gk] = (cnt[gk] || 0) + 1; }
      let best = null, bn = 0; for (const g in cnt) if (cnt[g] > bn) { bn = cnt[g]; best = g; }
      if (best && !m.spec.anchorGround) m.setG(x, y, best);
    }
  }
  // ------------- pintor: monta mapas por coordenadas (cidades, interiores, masmorras) -------------
  function Painter(w, h, fill) {
    const g = Array.from({ length: h }, () => Array(w).fill(fill || '.'));
    const P = { w, h, g, bstyle: {}, doors: {} };
    P.ok = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
    P.set = (x, y, c) => { if (P.ok(x, y)) g[y][x] = c; return P; };
    P.get = (x, y) => (P.ok(x, y) ? g[y][x] : null);
    P.rect = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) P.set(x + i, y + j, c); return P; };
    P.frame = (x, y, ww, hh, c) => { for (let i = 0; i < ww; i++) { P.set(x + i, y, c); P.set(x + i, y + hh - 1, c); } for (let j = 0; j < hh; j++) { P.set(x, y + j, c); P.set(x + ww - 1, y + j, c); } return P; };
    P.stamp = (x, y, rows) => { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '?') P.set(x + i, y + j, r[i]); }); return P; };
    // casa: telhado (roofH linhas) + parede com porta; devolve a posição da porta
    P.house = (name, x, y, ww, roofH, door, style, wallH) => {
      wallH = wallH || 1;
      P.rect(x, y, ww, roofH, 'R'); P.rect(x, y + roofH, ww, wallH, 'W');
      const d = [x + door, y + roofH + wallH - 1];
      P.set(d[0], d[1], 'd');
      if (style) P.bstyle[x + ',' + y] = style;
      if (name) P.doors[name] = d;
      return d;
    };
    P.line = (x0, y0, x1, y1, c, wd) => {
      wd = wd || 1;
      const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
      let x = x0, y = y0;
      for (let n = 0; n < 999; n++) {
        for (let a = 0; a < wd; a++) for (let b = 0; b < wd; b++) P.set(x + a, y + b, c);
        if (x === x1 && y === y1) break;
        if (x !== x1) x += dx; else y += dy;
      }
      return P;
    };
    // espalha c sobre tiles iguais a 'on' com probabilidade p (determinístico)
    P.scatter = (x, y, ww, hh, c, p, seed, on) => {
      for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) if (P.get(x + i, y + j) === (on || '.') && hash2(x + i, y + j, seed || 1) < p) P.set(x + i, y + j, c);
      return P;
    };
    // paredes irregulares: alarga as salas de caverna um tile aqui e ali, sem nunca ligar uma sala a outra
    P.rugas = (pisos, seed, p, evita) => {
      const par = (x, y) => !P.ok(x, y) || g[y][x] === '#', novo = [];
      for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
        if (!par(x, y)) continue;
        const viz = DIRS.filter(([dx, dy]) => !par(x + dx, y + dy)); if (viz.length !== 1) continue;
        const [dx, dy] = viz[0], c = g[y + dy][x + dx]; if (!pisos.includes(c)) continue;
        let ok = hash2(x, y, seed) < p && !(evita || []).some(([a, b, r]) => Math.abs(a - x) <= r && Math.abs(b - y) <= r);
        for (let k = 1; k <= 2 && ok; k++) for (let q = -1; q <= 1; q++) if (!par(x - dx * k + (dy ? q : 0), y - dy * k + (dx ? q : 0))) ok = false;
        if (ok) novo.push([x, y, c]);
      }
      for (const [x, y, c] of novo) P.set(x, y, c);
      return P;
    };
    P.border = (c, t, gaps) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = Math.min(x, y, w - 1 - x, h - 1 - y);
        if (d < t && !(gaps || []).some(([gx, gy, gw, gh]) => x >= gx && y >= gy && x < gx + gw && y < gy + gh)) P.set(x, y, c);
      }
      return P;
    };
    P.rows = () => { const r = g.map((row) => row.join('')); r.bstyle = P.bstyle; return r; };
    return P;
  }
  // ------------- gerador de regiões selvagens -------------
  function carve(m, x0, y0, x1, y1, wdt, gk, keepWater) {
    let x = x0, y = y0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (let n = 0; n < 2000; n++) {
      for (let a = -Math.floor((wdt - 1) / 2); a <= Math.ceil((wdt - 1) / 2); a++) for (let b = -Math.floor((wdt - 1) / 2); b <= Math.ceil((wdt - 1) / 2); b++) {
        const X = x + a, Y = y + b;
        if (!m.inside(X, Y)) continue;
        const cur = m.gAt(X, Y);
        if (gk && (GD[gk].water || GD[gk].liquid)) m.setG(X, Y, gk); // rio: água por cima de tudo (as pontes nascem depois, com os caminhos)
        else if (GD[cur].water || cur === 'lava' || cur === 'voidpool') { m.setG(X, Y, keepWater ? cur : 'bridge'); }
        else if (gk && cur !== 'bridge') m.setG(X, Y, gk);
        if (m.bAt(X, Y) === 0) m.setO(X, Y, '');
      }
      if (x === x1 && y === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x += sx; }
      if (e2 <= dx) { e += dx; y += sy; }
    }
  }
  function generate(spec) {
    const gs = spec.gen, s = gs.seed || 1;
    const m = makeMap(spec, gs.w, gs.h);
    const nat = m.nat, trees = gs.trees || ['tree'];
    m.g.fill(GI[nat]);
    // água (lagos e rios)
    for (const [cx, cy, rx, ry] of gs.ponds || []) {
      for (let y = cy - ry - 1; y <= cy + ry + 1; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (hash2(x, y, s) - 0.5) * 0.35;
        if (d < 1 && m.inside(x, y)) m.setG(x, y, gs.water || 'water');
        else if (d < 1.35 && m.inside(x, y) && gs.shore) m.setG(x, y, gs.shore);
      }
    }
    for (const r of gs.rivers || []) for (let i = 0; i < r.pts.length - 1; i++) carve(m, r.pts[i][0], r.pts[i][1], r.pts[i + 1][0], r.pts[i + 1][1], r.w || 2, gs.water || 'water');
    // manchas de chão alternativo
    for (const p of gs.patches || []) {
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (fbm(x * (p.scale || 0.1), y * (p.scale || 0.1), s + (p.seed || 3)) > (p.th || 0.62) && !GD[m.gAt(x, y)].water && !GD[m.gAt(x, y)].liquid) m.setG(x, y, p.g);
    }
    // obstáculos por ruído
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (GD[m.gAt(x, y)].water || GD[m.gAt(x, y)].liquid) continue;
      const n = fbm(x * (gs.scale || 0.13), y * (gs.scale || 0.13), s);
      if (n > 1 - (gs.density || 0.3)) m.setO(x, y, trees[Math.floor(hash2(x, y, s + 9) * trees.length)]);
    }
    // borda
    const bw = gs.border == null ? 2 : gs.border;
    const bobj = gs.borderObj || trees;
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const d = Math.min(x, y, m.w - 1 - x, m.h - 1 - y);
      if (d < bw + (hash2(x, y, s + 5) > 0.6 ? 1 : 0)) { if (!GD[m.gAt(x, y)].water) m.setO(x, y, bobj[Math.floor(hash2(x, y, s + 4) * bobj.length)]); }
    }
    // estampas (trechos feitos à mão)
    for (const st of gs.stamps || []) {
      st.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { if (row[i] === '?') continue; const X = st.x + i, Y = st.y + j; if (m.inside(X, Y)) { m.o[Y * m.w + X] = 0; m.b[Y * m.w + X] = 0; applyChar(m, X, Y, row[i], st.legend || spec.legend); } } });
    }
    // caminhos
    for (const p of gs.paths || []) for (let i = 0; i < p.length - 1; i++) carve(m, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], gs.pathW || 2, gs.path || 'dirt');
    for (const [cx, cy, r] of gs.clear || []) for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (m.inside(x, y) && (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1 && !m.bAt(x, y)) { const ok = m.objAt(x, y); if (ok && ok !== 'wall') m.setO(x, y, ''); }
    // decoração
    const deco = gs.deco || { flower: 0.05, tallgrass: 0.08, rock: 0.02 };
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (m.objAt(x, y) || m.bAt(x, y) || m.gAt(x, y) !== nat) continue;
      const hsh = hash2(x, y, s + 21);
      let acc = 0;
      for (const k in deco) { acc += deco[k]; if (hsh < acc) { m.setO(x, y, k); break; } }
    }
    return m;
  }
  function build(spec) {
    if (built[spec.id]) return built[spec.id];
    const m = spec.faz ? spec.faz(spec) : spec.gen ? generate(spec) : fromAscii(spec);
    styleBuildings(m);
    // nada de objeto sólido embaixo de entidades
    for (const e of spec.ents || []) {
      if (e.keepObj) continue;
      const p = entPos(m, e); if (!p) continue;
      for (let j = 0; j < (e.h || 1); j++) for (let i = 0; i < (e.w || 1); i++) { const X = p[0] + i, Y = p[1] + j; const ok = m.objAt(X, Y); if (ok && G.D.OBJ[ok].solid && !m.isWall(X, Y)) m.setO(X, Y, ''); }
    }
    if (spec.post) spec.post(m);
    // garante que pontos importantes sejam alcançáveis (só nos gerados)
    if (spec.gen) ensureReach(m);
    built[spec.id] = m;
    return m;
  }
  function entPoints(m) {
    const pts = [];
    for (const e of m.spec.ents || []) { const p = entPos(m, e); if (p) pts.push(p); }
    return pts;
  }
  function entPos(m, e) {
    if (e.at) { const a = m.anchors[e.at]; if (!a) return null; return a[e.ai || 0]; }
    return [e.x, e.y];
  }
  // liga tudo ao primeiro caminho (ou ao spawn)
  function ensureReach(m) {
    const start = m.spawn || (m.spec.gen.paths && m.spec.gen.paths[0] && m.spec.gen.paths[0][0]);
    if (!start) return;
    for (let iter = 0; iter < 30; iter++) {
      const R = reach(m, start[0], start[1], true);
      let fixed = false;
      for (const e of m.spec.ents || []) {
        const p = entPos(m, e); if (!p) continue;
        let [x, y] = p;
        const tgt = e.solid || e.t === 'npc' || e.t === 'enemy' || e.t === 'chest' || e.t === 'sign' ? neighborsOf(m, x, y) : [[x, y]];
        if (tgt.some(([a, b]) => m.inside(a, b) && R[b * m.w + a])) continue;
        // cava até o tile alcançável mais próximo
        let best = null, bd = 1e9;
        for (let yy = 0; yy < m.h; yy++) for (let xx = 0; xx < m.w; xx++) if (R[yy * m.w + xx]) { const d = Math.abs(xx - x) + Math.abs(yy - y); if (d < bd) { bd = d; best = [xx, yy]; } }
        if (best) {
          const [tx, ty] = tgt[0];
          carve(m, best[0], best[1], tx, best[1], 1, m.spec.gen.path || 'dirt');
          carve(m, tx, best[1], tx, ty, 1, m.spec.gen.path || 'dirt');
          fixed = true;
        }
      }
      if (!fixed) break;
    }
  }
  function neighborsOf(m, x, y) { return DIRS.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => m.inside(a, b)); }
  // BFS de alcance (ignora entidades; portões fechados contam como livres se ignoreGates)
  function reach(m, sx, sy, ignoreEnts) {
    const R = new Uint8Array(m.w * m.h);
    if (!m.inside(sx, sy)) return R;
    const q = [[sx, sy]]; R[sy * m.w + sx] = 1;
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (!m.inside(nx, ny)) continue;
        const j = ny * m.w + nx;
        if (R[j]) continue;
        if (m.tileSolid(nx, ny) && m.bAt(nx, ny) !== 3) continue;
        R[j] = 1; q.push([nx, ny]);
      }
    }
    return R;
  }
  // ---------------------------------------------------------- luz e gelo (usados pela cena e pelos testes)
  // espelho rot 0 = '/', rot 1 = '\\'. Direções: 0 baixo, 1 esquerda, 2 direita, 3 cima
  const REFL = [[1, 0, 3, 2], [2, 3, 0, 1]]; // REFL[rot][dir] -> nova direção
  // fontes: [{x,y,dir}]; em(x,y) devolve o que há na casa ({t,rot}) ou nada
  function luz(m, fontes, em) {
    const casas = [], acesos = new Set();
    for (const src of fontes) {
      let x = src.x, y = src.y, d = src.dir || 0;
      const seen = new Set();
      for (let n = 0; n < 300; n++) {
        x += DIRS[d][0]; y += DIRS[d][1];
        if (!m.inside(x, y)) break;
        const k = x + ',' + y + ',' + d; if (seen.has(k)) break; seen.add(k);
        const h = em(x, y);
        if (h && h.t === 'mirror') { casas.push([x, y, d, 'm']); d = REFL[h.rot][d]; continue; }
        if (h && h.t === 'receptor') { acesos.add(h); casas.push([x, y, d, 'end']); break; }
        if (h) break;
        const o = m.objAt(x, y);
        if (m.isWall(x, y) || m.bAt(x, y) === 1 || m.bAt(x, y) === 2 || (o && G.D.OBJ[o].solid)) break;
        casas.push([x, y, d, '']);
      }
    }
    return { casas, acesos };
  }
  // um passo a partir de (x,y): no gelo segue até bater em algo ou sair do gelo
  function passo(m, x, y, d, livre) {
    const [dx, dy] = DIRS[d];
    if (!livre(x + dx, y + dy)) return null;
    x += dx; y += dy;
    if (m.spec && m.spec.escorrega) while (m.gAt(x, y) === 'ice' && livre(x + dx, y + dy)) { x += dx; y += dy; }
    return [x, y];
  }

  return { LEG, DIRS, BSTYLES, makeMap, applyChar, build, reach, entPos, generate, fromAscii, built, carve, Painter, luz, passo };
})();
G.S.World = World;

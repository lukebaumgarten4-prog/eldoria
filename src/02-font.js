// =====================================================================
//  ELDORIA · fonte bitmap própria (pixel art) com acentos do português
//  Caixa de 11 linhas: 0-1 acentos das maiúsculas, 2-8 corpo (base na 8), 9-10 descendentes.
// =====================================================================
const FONT = (() => {
  const H = 11, LINE = 12;
  const raw = {
    A: '2:.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '2:####.|#...#|#...#|####.|#...#|#...#|####.',
    C: '2:.###.|#...#|#....|#....|#....|#...#|.###.', D: '2:####.|#...#|#...#|#...#|#...#|#...#|####.',
    E: '2:#####|#....|#....|####.|#....|#....|#####', F: '2:#####|#....|#....|####.|#....|#....|#....',
    G: '2:.###.|#...#|#....|#.###|#...#|#...#|.####', H: '2:#...#|#...#|#...#|#####|#...#|#...#|#...#',
    I: '2:###|.#.|.#.|.#.|.#.|.#.|###', J: '2:...#|...#|...#|...#|#..#|#..#|.##.',
    K: '2:#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '2:#...|#...|#...|#...|#...|#...|####',
    M: '2:#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '2:#...#|##..#|#.#.#|#..##|#...#|#...#|#...#',
    O: '2:.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '2:####.|#...#|#...#|####.|#....|#....|#....',
    Q: '2:.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '2:####.|#...#|#...#|####.|#.#..|#..#.|#...#',
    S: '2:.###.|#...#|#....|.###.|....#|#...#|.###.', T: '2:#####|..#..|..#..|..#..|..#..|..#..|..#..',
    U: '2:#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '2:#...#|#...#|#...#|#...#|.#.#.|.#.#.|..#..',
    W: '2:#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#', X: '2:#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
    Y: '2:#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '2:#####|....#|...#.|..#..|.#...|#....|#####',
    a: '4:.##.|...#|.###|#..#|.###', b: '2:#...|#...|###.|#..#|#..#|#..#|###.', c: '4:.###|#...|#...|#...|.###',
    d: '2:...#|...#|.###|#..#|#..#|#..#|.###', e: '4:.##.|#..#|####|#...|.###', f: '2:.##|#..|###|#..|#..|#..|#..',
    g: '4:.###|#..#|#..#|#..#|.###|...#|.##.', h: '2:#...|#...|###.|#..#|#..#|#..#|#..#', i: '2:#|.|#|#|#|#|#',
    j: '2:..#|...|..#|..#|..#|..#|..#|#.#|.#.', k: '2:#...|#...|#..#|#.#.|##..|#.#.|#..#', l: '2:#.|#.|#.|#.|#.|#.|.#',
    m: '4:##.#.|#.#.#|#.#.#|#.#.#|#.#.#', n: '4:###.|#..#|#..#|#..#|#..#', o: '4:.##.|#..#|#..#|#..#|.##.',
    p: '4:###.|#..#|#..#|#..#|###.|#...|#...', q: '4:.###|#..#|#..#|#..#|.###|...#|...#', r: '4:#.##|##..|#...|#...|#...',
    s: '4:.###|#...|.##.|...#|###.', t: '2:.#.|.#.|###|.#.|.#.|.#.|..#', u: '4:#..#|#..#|#..#|#..#|.###',
    v: '4:#...#|#...#|.#.#.|.#.#.|..#..', w: '4:#...#|#.#.#|#.#.#|#.#.#|.#.#.', x: '4:#..#|#..#|.##.|#..#|#..#',
    y: '4:#..#|#..#|#..#|#..#|.###|...#|.##.', z: '4:####|...#|.##.|#...|####',
    0: '2:.##.|#..#|#..#|#..#|#..#|#..#|.##.', 1: '2:.#.|##.|.#.|.#.|.#.|.#.|###', 2: '2:.##.|#..#|...#|..#.|.#..|#...|####',
    3: '2:###.|...#|...#|.##.|...#|...#|###.', 4: '2:#..#|#..#|#..#|####|...#|...#|...#', 5: '2:####|#...|#...|###.|...#|...#|###.',
    6: '2:.##.|#...|#...|###.|#..#|#..#|.##.', 7: '2:####|...#|...#|..#.|.#..|.#..|.#..', 8: '2:.##.|#..#|#..#|.##.|#..#|#..#|.##.',
    9: '2:.##.|#..#|#..#|.###|...#|...#|.##.',
    '.': '8:#', ',': '8:.#|#.', ':': '5:#|.|.|#', ';': '5:.#|..|..|.#|#.', '!': '2:#|#|#|#|#|.|#',
    '?': '2:.##.|#..#|...#|..#.|.#..|....|.#..', "'": '2:#|#', '"': '2:#.#|#.#', '-': '6:###', '+': '5:.#.|###|.#.',
    '=': '5:###|...|###', '/': '2:..#|..#|.#.|.#.|.#.|#..|#..', '(': '2:.#|#.|#.|#.|#.|#.|.#', ')': '2:#.|.#|.#|.#|.#|.#|#.',
    '[': '2:##|#.|#.|#.|#.|#.|##', ']': '2:##|.#|.#|.#|.#|.#|##', '%': '2:##..#|##.#.|...#.|..#..|.#...|.#.##|#..##',
    '*': '3:#.#|.#.|#.#', '<': '3:..#|.#.|#..|.#.|..#', '>': '3:#..|.#.|..#|.#.|#..', '_': '9:####',
    '#': '3:.#.#.|#####|.#.#.|#####|.#.#.', '·': '6:#', '—': '6:#####', '–': '6:####', '…': '8:#.#.#', '×': '4:#.#|.#.|#.#',
    '°': '2:.#.|#.#|.#.', '|': '2:#|#|#|#|#|#|#', '→': '4:..#..|...#.|#####|...#.|..#..', '←': '4:..#..|.#...|#####|.#...|..#..',
    '−': '6:###', '▶': '3:#...|##..|###.|####|###.|##..|#...', '▲': '4:..#..|.###.|#####', '▼': '4:#####|.###.|..#..',
    '✓': '4:....#|...#.|#.#..|.#...', '✗': '4:#.#|.#.|#.#', '»': '4:#.#..|.#.#.|..#.#|.#.#.|#.#..', '÷': '3:.#.|...|###|...|.#.',
    '☠': '2:.###.|#####|#.#.#|#####|.###.|.#.#.', '⌂': '3:..#..|.#.#.|#...#|#...#|#####',
    '↑': '3:..#..|.###.|#.#.#|..#..|..#..|..#..', '↓': '3:..#..|..#..|..#..|#.#.#|.###.|..#..', '★': '3:..#..|..#..|#####|.###.|.#.#.|#...#',
    '♥': '3:.#.#.|#####|#####|.###.|..#..', '&': '2:.##..|#..#.|.##..|.#...|#.#.#|#..#.|.##.#', 'º': '2:.#.|#.#|.#.|...|###',
    'ª': '2:.##|#.#|.##|...|###', '~': '5:.#.#|#.#.', '^': '2:.#.|#.#', '!': '2:#|#|#|#|#|.|#', '¿': '2:..#.|....|..#.|.#..|#...|#..#|.##.',
  };
  const ACC = { acute: ['.#', '#.'], grave: ['#.', '.#'], circ: ['.#.', '#.#'], tilde: ['.#.#', '#.#.'], diaer: ['#.#', '...'] };
  const COMPOSE = {
    'á': ['a', 'acute'], 'à': ['a', 'grave'], 'â': ['a', 'circ'], 'ã': ['a', 'tilde'], 'ä': ['a', 'diaer'],
    'é': ['e', 'acute'], 'è': ['e', 'grave'], 'ê': ['e', 'circ'], 'ë': ['e', 'diaer'],
    'í': ['ı', 'acute'], 'ì': ['ı', 'grave'], 'î': ['ı', 'circ'], 'ï': ['ı', 'diaer'],
    'ó': ['o', 'acute'], 'ò': ['o', 'grave'], 'ô': ['o', 'circ'], 'õ': ['o', 'tilde'], 'ö': ['o', 'diaer'],
    'ú': ['u', 'acute'], 'ù': ['u', 'grave'], 'û': ['u', 'circ'], 'ü': ['u', 'diaer'], 'ñ': ['n', 'tilde'],
    'Á': ['A', 'acute'], 'À': ['A', 'grave'], 'Â': ['A', 'circ'], 'Ã': ['A', 'tilde'], 'É': ['E', 'acute'], 'Ê': ['E', 'circ'],
    'Í': ['I', 'acute'], 'Ó': ['O', 'acute'], 'Ô': ['O', 'circ'], 'Õ': ['O', 'tilde'], 'Ú': ['U', 'acute'], 'Ü': ['U', 'diaer'],
  };
  raw['ı'] = '4:#|#|#|#|#';
  // parse
  const glyphs = {};
  function parse(spec) {
    const [top, body] = spec.split(':');
    const rows = body.split('|');
    return { top: +top, rows, w: rows[0].length };
  }
  for (const ch in raw) glyphs[ch] = parse(raw[ch]);
  for (const ch in COMPOSE) {
    const [b, a] = COMPOSE[ch];
    const base = glyphs[b], acc = ACC[a];
    const aw = acc[0].length, w = Math.max(base.w, aw);
    const bx = Math.round((w - base.w) / 2), ax = Math.round((w - aw) / 2);
    const grid = [];
    for (let r = 0; r < H; r++) grid.push(new Array(w).fill('.'));
    base.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') grid[base.top + j][bx + i] = '#'; });
    const at = base.top >= 4 ? 2 : 0;
    acc.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') grid[at + j][ax + i] = '#'; });
    glyphs[ch] = { top: 0, rows: grid.map((r) => r.join('')), w };
  }
  // ç / Ç (cedilha abaixo)
  for (const [ch, b] of [['ç', 'c'], ['Ç', 'C']]) {
    const base = glyphs[b];
    const grid = [];
    for (let r = 0; r < H; r++) grid.push(new Array(base.w).fill('.'));
    base.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') grid[base.top + j][i] = '#'; });
    grid[9][2] = '#'; grid[10][1] = '#'; grid[10][2] = '#';
    glyphs[ch] = { top: 0, rows: grid.map((r) => r.join('')), w: base.w };
  }
  glyphs[' '] = { top: 0, rows: [], w: 3 };
  glyphs['\u00a0'] = glyphs[' '];
  return { H, LINE, glyphs };
})();

// atlas e desenho (somente no navegador)
G.R && G.R.aoPerder && G.R.aoPerder(() => { Font.tinted = {}; Font.build(); });
const Font = {
  atlas: null, pos: {}, tinted: {},
  build() {
    const chars = Object.keys(FONT.glyphs);
    let w = 0;
    for (const ch of chars) { this.pos[ch] = w; w += FONT.glyphs[ch].w + 1; }
    const { c, x } = G.R.mkCanvas(w, FONT.H);
    for (const ch of chars) {
      const g = FONT.glyphs[ch];
      g.rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') { x.fillStyle = '#fff'; x.fillRect(this.pos[ch] + i, g.top + j, 1, 1); } });
    }
    this.atlas = c;
  },
  tint(col) {
    let t = this.tinted[col];
    if (t) return t;
    t = G.R.silhouette(this.atlas, col);
    this.tinted[col] = t;
    return t;
  },
  gl(ch) { return FONT.glyphs[ch] || FONT.glyphs['?']; },
  width(s) {
    s = String(s);
    let w = 0;
    for (const ch of s) w += this.gl(ch).w + 1;
    return Math.max(0, w - 1);
  },
  // desenha texto; x,y no espaço de destino; k = tamanho do pixel da fonte
  draw(ctx, s, X, Y, col, k, align) {
    s = String(s); k = k || 1;
    if (align === 'center') X -= Math.round((this.width(s) * k) / 2);
    else if (align === 'right') X -= this.width(s) * k;
    const at = this.tint(col || '#fff');
    let cx = X;
    for (const ch of s) {
      const g = this.gl(ch);
      const p = this.pos[ch] != null ? this.pos[ch] : this.pos['?'];
      if (g.w) ctx.drawImage(at, p, 0, g.w, FONT.H, cx, Y, g.w * k, FONT.H * k);
      cx += (g.w + 1) * k;
    }
    return cx - X;
  },
  // texto com sombra (1 pixel da fonte) — legível sobre o cenário
  shadow(ctx, s, X, Y, col, k, align, sh) {
    k = k || 1;
    this.draw(ctx, s, X + k, Y + k, sh || 'rgba(15,11,20,0.85)', k, align);
    return this.draw(ctx, s, X, Y, col, k, align);
  },
  outline(ctx, s, X, Y, col, k, align, oc) {
    k = k || 1; oc = oc || '#1a1423';
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) this.draw(ctx, s, X + dx * k, Y + dy * k, oc, k, align);
    return this.draw(ctx, s, X, Y, col, k, align);
  },
  // quebra em linhas que cabem em maxW (pixels da fonte, sem escala)
  wrap(s, maxW) {
    const out = [];
    for (const para of String(s).split('\n')) {
      const words = para.split(' ');
      let line = '';
      for (const w of words) {
        const t = line ? line + ' ' + w : w;
        if (this.width(t) <= maxW || !line) line = t;
        else { out.push(line); line = w; }
        while (this.width(line) > maxW && line.length > 1) { // palavra enorme
          let cut = line.length - 1;
          while (cut > 1 && this.width(line.slice(0, cut)) > maxW) cut--;
          out.push(line.slice(0, cut)); line = line.slice(cut);
        }
      }
      out.push(line);
    }
    return out;
  },
};
G.FONT = FONT;
G.Font = Font;
if (G.R && G.R.perda) G.R.perda.provas.push(() => [Font.atlas, Font.pos.M, 0, FONT.glyphs.M.w, FONT.H]);

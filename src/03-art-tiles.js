// =====================================================================
//  ELDORIA · arte dos tiles — chão, objetos, paredes (autotile), prédios
//  Tudo desenhado por código em 16x16. Objetos altos têm parte "over"
//  (copa das árvores etc.) desenhada por cima das personagens.
// =====================================================================
const TArt = (() => {
  const { rect, px, hline, vline, disc, ellipse, line, mkCanvas, outlineCanvas, shade, mix } = G.R;
  const H = (tx, ty, s) => hash2(tx, ty, s);
  const spr = {}; // cache de sprites de objetos
  G.R.aoPerder(() => { for (const k in spr) delete spr[k]; });
  function sprite(key, w, h, fn, outline) {
    if (spr[key]) return spr[key];
    const { c, x } = mkCanvas(w, h, outline);
    fn(x);
    spr[key] = outline ? outlineCanvas(c, outline) : c;
    return spr[key];
  }
  // ---------------- CHÃO ----------------
  const GRASSPAL = {
    grass: ['#3f8a46', '#4a9a4e', '#367a3e', '#6fcf5c', '#58ad52'],
    grass2: ['#2b6a55', '#327a62', '#245b49', '#4fa384', '#3f8f6f'],
    cgrass: ['#4f4458', '#5a4d66', '#433a4c', '#7a5f86', '#6a5576'],
  };
  function grassy(x, X, Y, tx, ty, p) {
    rect(x, X, Y, 16, 16, p[0]);
    for (let i = 0; i < 7; i++) {
      const hx = Math.floor(H(tx * 7 + i, ty * 13, 1) * 16), hy = Math.floor(H(tx, ty * 3 + i, 2) * 16);
      px(x, X + hx, Y + hy, H(tx + i, ty, 9) > 0.5 ? p[1] : p[2]);
    }
    const n = Math.floor(H(tx, ty, 3) * 3.2);
    for (let i = 0; i < n; i++) {
      const hx = 2 + Math.floor(H(tx, ty, 10 + i) * 12), hy = 3 + Math.floor(H(tx, ty, 20 + i) * 11);
      px(x, X + hx, Y + hy, p[3]); px(x, X + hx - 1, Y + hy + 1, p[4]); px(x, X + hx + 1, Y + hy + 1, p[4]);
    }
  }
  function speck(x, X, Y, tx, ty, n, cols, s) {
    for (let i = 0; i < n; i++) {
      const hx = Math.floor(H(tx * 5 + i, ty * 11 + s, s) * 16), hy = Math.floor(H(tx * 3 + s, ty * 7 + i, s + 1) * 16);
      px(x, X + hx, Y + hy, cols[i % cols.length]);
    }
  }
  function flagstones(x, X, Y, tx, ty, base, grout, hi, crack) {
    rect(x, X, Y, 16, 16, base);
    const off = (ty & 1) * 4;
    hline(x, X, X + 15, Y + 7, grout); hline(x, X, X + 15, Y + 15, grout);
    vline(x, X + ((0 + off) % 16), Y, Y + 6, grout); vline(x, X + ((8 + off) % 16), Y, Y + 6, grout);
    vline(x, X + ((4 + off) % 16), Y + 8, Y + 14, grout); vline(x, X + ((12 + off) % 16), Y + 8, Y + 14, grout);
    px(x, X + ((1 + off) % 16), Y + 1, hi); px(x, X + ((9 + off) % 16), Y + 1, hi); px(x, X + ((5 + off) % 16), Y + 9, hi); px(x, X + ((13 + off) % 16), Y + 9, hi);
    if (crack && H(tx, ty, 40) > 0.75) { const cx = 3 + Math.floor(H(tx, ty, 41) * 9); line(x, X + cx, Y + 2, X + cx + 2, Y + 5, grout); }
  }
  const ground = {
    void(x, X, Y) { rect(x, X, Y, 16, 16, '#0a0710'); },
    grass(x, X, Y, tx, ty) { grassy(x, X, Y, tx, ty, GRASSPAL.grass); },
    grass2(x, X, Y, tx, ty) { grassy(x, X, Y, tx, ty, GRASSPAL.grass2); },
    cgrass(x, X, Y, tx, ty) { grassy(x, X, Y, tx, ty, GRASSPAL.cgrass); },
    dirt(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#b07a52'); speck(x, X, Y, tx, ty, 9, ['#9a6644', '#c99266', '#a06d48'], 3);
      if (H(tx, ty, 8) > 0.6) { const a = 3 + Math.floor(H(tx, ty, 9) * 9), b = 3 + Math.floor(H(tx, ty, 10) * 9); rect(x, X + a, Y + b, 2, 1, '#d8b08a'); px(x, X + a, Y + b + 1, '#8a5a3c'); }
    },
    cobble(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#5d6478');
      const off = (ty & 1) * 4;
      for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) {
        const sx = X + c * 6 + ((r & 1) ? 3 : 0) + (off & 2), sy = Y + r * 4;
        const col = H(tx * 4 + c, ty * 4 + r, 5) > 0.5 ? '#9aa3b8' : '#8a93a8';
        x.fillStyle = col;
        const L = Math.max(X, sx), R = Math.min(X + 16, sx + 5);
        if (R > L) { x.fillRect(L, sy, R - L, 3); x.fillStyle = '#b0b8ca'; x.fillRect(L, sy, Math.min(2, R - L), 1); }
      }
    },
    sand(x, X, Y, tx, ty) { rect(x, X, Y, 16, 16, '#e2c58c'); speck(x, X, Y, tx, ty, 8, ['#d4b273', '#efd9a6'], 4); },
    water(x, X, Y) { rect(x, X, Y, 16, 16, '#1f6fb3'); },
    deep(x, X, Y) { rect(x, X, Y, 16, 16, '#16508a'); },
    sewwater(x, X, Y) { rect(x, X, Y, 16, 16, '#3d5a3a'); },
    lava(x, X, Y) { rect(x, X, Y, 16, 16, '#c43c22'); },
    voidpool(x, X, Y) { rect(x, X, Y, 16, 16, '#2b1636'); },
    wood(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#a8703f');
      for (let r = 0; r < 4; r++) {
        hline(x, X, X + 15, Y + r * 4 + 3, '#7a4a2a');
        const s = Math.floor(H(tx, ty * 4 + r, 6) * 12) + 2;
        vline(x, X + s, Y + r * 4, Y + r * 4 + 2, '#8a5632');
        px(x, X + ((s + 5) % 16), Y + r * 4 + 1, '#bd8350');
      }
    },
    plank(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#94643a');
      for (let c = 0; c < 4; c++) { vline(x, X + c * 4 + 3, Y, Y + 15, '#6b4527'); px(x, X + c * 4 + 1, Y + Math.floor(H(tx * 4 + c, ty, 7) * 14), '#a97a4a'); }
    },
    stone(x, X, Y, tx, ty) { flagstones(x, X, Y, tx, ty, '#5f6a80', '#454e62', '#7280a0', 1); },
    moss(x, X, Y, tx, ty) {
      flagstones(x, X, Y, tx, ty, '#56685a', '#3f4e44', '#6e8472', 1);
      if (H(tx, ty, 30) > 0.45) { const a = Math.floor(H(tx, ty, 31) * 10), b = Math.floor(H(tx, ty, 32) * 10); rect(x, X + a, Y + b, 4, 2, '#3e7a48'); rect(x, X + a + 1, Y + b + 2, 3, 1, '#2f6a3a'); }
    },
    sewer(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#5b5446');
      for (let r = 0; r < 4; r++) { hline(x, X, X + 15, Y + r * 4 + 3, '#433d33'); const o = (r & 1) * 4; vline(x, X + o + 1, Y + r * 4, Y + r * 4 + 2, '#433d33'); vline(x, X + o + 9, Y + r * 4, Y + r * 4 + 2, '#433d33'); }
      if (H(tx, ty, 33) > 0.6) rect(x, X + Math.floor(H(tx, ty, 34) * 12), Y + Math.floor(H(tx, ty, 35) * 12), 3, 2, '#4a5a3a');
    },
    carpet(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#9c2a35');
      for (let i = 0; i < 16; i += 8) { px(x, X + i + 4, Y + 4, '#c2414c'); px(x, X + i + 4, Y + 12, '#c2414c'); px(x, X + i, Y + 8, '#7a1f2a'); }
    },
    snow(x, X, Y, tx, ty) { rect(x, X, Y, 16, 16, '#e3eaf4'); speck(x, X, Y, tx, ty, 7, ['#c6d2e3', '#ffffff', '#d3dcea'], 5); },
    rock(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#85796a'); speck(x, X, Y, tx, ty, 10, ['#6e6355', '#9c8f7e', '#776b5c'], 6);
      if (H(tx, ty, 12) > 0.7) { const a = 2 + Math.floor(H(tx, ty, 13) * 10), b = 2 + Math.floor(H(tx, ty, 14) * 10); rect(x, X + a, Y + b, 3, 2, '#a89a88'); hline(x, X + a, X + a + 2, Y + b + 2, '#5e5446'); }
    },
    ash(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#463a4c'); speck(x, X, Y, tx, ty, 9, ['#56485e', '#3a2f40', '#4d4054'], 7);
      if (H(tx, ty, 15) > 0.85) px(x, X + Math.floor(H(tx, ty, 16) * 16), Y + Math.floor(H(tx, ty, 17) * 16), '#b55088');
    },
    cave(x, X, Y, tx, ty) { rect(x, X, Y, 16, 16, '#3e3648'); speck(x, X, Y, tx, ty, 9, ['#4f4659', '#2f2838', '#463d52'], 8); },
    farm(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#6e4630');
      for (let r = 0; r < 4; r++) {
        hline(x, X, X + 15, Y + r * 4 + 3, '#553422');
        for (let c = 1; c < 16; c += 4) if (H(tx * 4 + c, ty * 4 + r, 18) > 0.3) { px(x, X + c, Y + r * 4 + 1, '#63c74d'); px(x, X + c + 1, Y + r * 4, '#8ad86a'); }
      }
    },
    bridge(x, X, Y) {
      rect(x, X, Y, 16, 16, '#9a6a3e');
      for (let i = 0; i < 4; i++) hline(x, X, X + 15, Y + i * 4 + 3, '#6b4527');
      px(x, X + 3, Y + 1, '#b7834f'); px(x, X + 11, Y + 5, '#b7834f'); px(x, X + 7, Y + 9, '#b7834f');
    },
    ice(x, X, Y, tx, ty) {
      rect(x, X, Y, 16, 16, '#bfe6f2');
      if (H(tx, ty, 19) > 0.4) line(x, X + 2, Y + 12, X + 7, Y + 7, '#e8f8ff');
      if (H(tx, ty, 20) > 0.6) line(x, X + 8, Y + 4, X + 13, Y + 9, '#9ccfe0');
    },
    marble(x, X, Y, tx, ty) {
      const a = ((tx + ty) & 1) ? '#e6ecf5' : '#cdd6e4';
      rect(x, X, Y, 16, 16, a);
      if (H(tx, ty, 21) > 0.5) line(x, X + 2, Y + 3, X + 12, Y + 13, mix(a, '#8b9bb4', 0.35));
      hline(x, X, X + 15, Y + 15, '#b8c3d6'); vline(x, X + 15, Y, Y + 15, '#b8c3d6');
    },
    mud(x, X, Y, tx, ty) { rect(x, X, Y, 16, 16, '#5e4630'); speck(x, X, Y, tx, ty, 8, ['#4a3726', '#6e543a'], 9); },
    rune(x, X, Y, tx, ty) {
      flagstones(x, X, Y, tx, ty, '#56685a', '#3f4e44', '#6e8472', 0);
      x.strokeStyle = '#2a8f8a';
      rect(x, X + 4, Y + 4, 8, 1, '#2a8f8a'); rect(x, X + 4, Y + 11, 8, 1, '#2a8f8a'); rect(x, X + 4, Y + 4, 1, 8, '#2a8f8a'); rect(x, X + 11, Y + 4, 1, 8, '#2a8f8a');
      px(x, X + 7, Y + 7, '#5fd3c7'); px(x, X + 8, Y + 8, '#5fd3c7');
    },
    obsidian(x, X, Y, tx, ty) {
      flagstones(x, X, Y, tx, ty, '#241a30', '#170f20', '#352845', 0);
      if (H(tx, ty, 22) > 0.7) line(x, X + 2, Y + 2 + Math.floor(H(tx, ty, 23) * 10), X + 13, Y + 4 + Math.floor(H(tx, ty, 24) * 10), '#5e3a80');
    },
    hole(x, X, Y) { rect(x, X, Y, 16, 16, '#07050b'); },
  };
  // prioridade para a franja (grama "invade" caminho)
  const FRINGE = { grass: 3, grass2: 3, cgrass: 3, snow: 2 };
  const FRINGE_COL = { grass: ['#3f8a46', '#2f6f3b'], grass2: ['#2b6a55', '#1f4f40'], cgrass: ['#4f4458', '#3a3142'], snow: ['#e3eaf4', '#b9c6d8'] };
  function fringe(x, X, Y, tx, ty, nk, side) {
    const [c, d] = FRINGE_COL[nk];
    for (let i = 0; i < 16; i++) {
      const dep = 1 + Math.floor(H(tx * 16 + i, ty * 16 + side, 50) * 2.6);
      for (let k = 0; k < dep; k++) {
        const col = k === dep - 1 ? d : c;
        if (side === 0) px(x, X + i, Y + k, col);
        else if (side === 1) px(x, X + 15 - k, Y + i, col);
        else if (side === 2) px(x, X + i, Y + 15 - k, col);
        else px(x, X + k, Y + i, col);
      }
    }
  }
  // ---------------- ANIMADOS (água, lava, vazio) ----------------
  const ANIMG = {
    water: ['#1f6fb3', '#3f8fd0', '#9ee3ff', '#5fb4e8'], deep: ['#16508a', '#22649f', '#6fb7e6', '#3f86c4'],
    sewwater: ['#3d5a3a', '#4e7046', '#8aa86a', '#5e7d4c'], lava: ['#c43c22', '#f77622', '#feae34', '#ff8a3a'],
    voidpool: ['#2b1636', '#5e2f72', '#d68ee8', '#8a4bd1'],
  };
  function animGround(x, key, X, Y, tx, ty, t, mask) {
    const p = ANIMG[key];
    rect(x, X, Y, 16, 16, p[0]);
    const ph = Math.floor(t * 3);
    for (let r = 0; r < 3; r++) {
      const yy = (r * 5 + Math.floor(H(tx, ty, r) * 4) + (ph % 2)) % 16;
      const xx = Math.floor(H(tx, ty * 3, r + 4) * 10) + ((ph + r) % 3);
      hline(x, X + xx, X + Math.min(15, xx + 3), Y + yy, p[1]);
    }
    if ((H(tx, ty, 60) * 8 + t * 2) % 8 < 1) px(x, X + Math.floor(H(tx, ty, 61) * 14) + 1, Y + Math.floor(H(tx, ty, 62) * 14) + 1, p[2]);
    if (key === 'lava' || key === 'voidpool') { const b = (t * 1.5 + H(tx, ty, 63) * 4) % 4; if (b < 1) disc(x, X + 4 + Math.floor(H(tx, ty, 64) * 8), Y + 4 + Math.floor(H(tx, ty, 65) * 8), b < 0.5 ? 1 : 2, p[3]); }
    if (mask) { // espuma nas bordas com terra
      const f = p[2], g = p[3];
      if (mask & 1) { hline(x, X, X + 15, Y, f); hline(x, X, X + 15, Y + 1, g); }
      if (mask & 2) { vline(x, X + 15, Y, Y + 15, f); vline(x, X + 14, Y, Y + 15, g); }
      if (mask & 4) { hline(x, X, X + 15, Y + 15, f); }
      if (mask & 8) { vline(x, X, Y, Y + 15, f); vline(x, X + 1, Y, Y + 15, g); }
    }
  }
  // ---------------- OBJETOS ----------------
  function treeSprite(kind, v) {
    return sprite('tree_' + kind + v, 16, 24, (x) => {
      const P = {
        tree: ['#2c6b37', '#3a8a43', '#4ea64e', '#6cc35a', '#6b4527', '#8f5e35'],
        ltree: ['#1d5a5e', '#2a8f8a', '#3aa89c', '#5fd3c7', '#9aa6b8', '#c0cbdc'],
        ctree: ['#2b1636', '#5e2f72', '#8a4bd1', '#d68ee8', '#2a1f30', '#3d2d44'],
        cerejeira: ['#9a4a72', '#d0709a', '#f29dbd', '#ffdbe8', '#5c3a2e', '#7d5340'],
      }[kind];
      const sh = v === 1 ? -0.06 : v === 2 ? 0.05 : 0;
      const c0 = shade(P[0], sh), c1 = shade(P[1], sh), c2 = shade(P[2], sh), c3 = shade(P[3], sh);
      rect(x, 6, 15, 4, 9, P[4]); vline(x, 7, 15, 23, P[5]); px(x, 5, 23, P[4]); px(x, 10, 23, P[4]);
      if (kind === 'ctree') { // galhos retorcidos e cristais
        line(x, 8, 15, 3, 6, P[4]); line(x, 8, 14, 13, 5, P[4]); line(x, 8, 12, 8, 2, P[4]); line(x, 4, 9, 1, 8, P[4]);
        for (const [a, b] of [[3, 5], [13, 4], [8, 1], [1, 7], [11, 9]]) { px(x, a, b, c2); px(x, a, b - 1, c3); px(x, a + 1, b, c1); }
        return;
      }
      disc(x, 8, 10, 6, c0); disc(x, 4, 8, 4, c0); disc(x, 12, 8, 4, c0); disc(x, 8, 5, 5, c0);
      disc(x, 8, 9, 5, c1); disc(x, 4, 7, 3, c1); disc(x, 11, 7, 3, c1); disc(x, 7, 5, 4, c1);
      disc(x, 6, 5, 2, c2); disc(x, 10, 9, 2, c2); disc(x, 4, 9, 1, c2);
      px(x, 5, 3, c3); px(x, 6, 3, c3); px(x, 4, 5, c3); px(x, 9, 7, c3); px(x, 11, 5, c3);
      if (kind === 'ltree') for (const [a, b] of [[3, 7], [12, 6], [7, 11], [9, 3]]) px(x, a, b, '#c7f6ff');
      if (kind === 'tree' && v === 2) for (const [a, b] of [[4, 8], [11, 10], [8, 4]]) px(x, a, b, '#e43b44');
    }, kind === 'cerejeira' ? '#4a1f36' : '#14301e');
  }
  function pineSprite(snow, v) {
    return sprite('pine' + (snow ? 's' : '') + v, 16, 24, (x) => {
      const a = shade('#1f5a3a', v ? -0.08 : 0), b = shade('#2f7a4a', v ? -0.05 : 0), c = '#4a9a5e';
      rect(x, 7, 19, 2, 5, '#5c3a22');
      const tiers = [[3, 0, 3], [7, 2, 5], [11, 3, 7], [15, 4, 7]];
      for (const [y0, , hw] of tiers) for (let i = 0; i < 6; i++) { const w = Math.min(hw, 1 + i); hline(x, 8 - w, 7 + w, y0 + i, i > 3 ? a : b); }
      px(x, 7, 1, b); px(x, 8, 1, b); px(x, 7, 0, c);
      for (const [y0] of tiers) { px(x, 6, y0 + 2, c); px(x, 5, y0 + 3, c); }
      if (snow) for (const [y0, , hw] of tiers) { hline(x, 8 - Math.min(hw, 2), 7 + Math.min(hw, 2), y0 + 1, '#e8eef7'); px(x, 8 - Math.min(hw, 3), y0 + 2, '#e8eef7'); }
    }, '#0f2a1c');
  }
  const objSpr = {
    cacto: (v) => sprite('cacto' + v, 16, 24, (x) => {
      const c = ['#2f6a3a', '#3e8948', '#63a85a'];
      rect(x, 6, 4, 5, 19, c[1]); vline(x, 6, 4, 22, c[2]); vline(x, 10, 5, 22, c[0]); rect(x, 7, 3, 3, 1, c[2]);
      if (v) { rect(x, 2, 9, 3, 6, c[1]); rect(x, 2, 13, 4, 3, c[1]); vline(x, 2, 9, 14, c[2]); } rect(x, 12, 7, 3, 7, c[1]); rect(x, 11, 12, 3, 3, c[1]); vline(x, 14, 8, 13, c[0]);
      for (const [a, b] of [[8, 8], [8, 13], [8, 18], [13, 9]]) px(x, a, b, '#e8f0c9'); if (v) { rect(x, 7, 2, 2, 2, '#e8708a'); px(x, 8, 1, '#ffc0d0'); }
    }, '#1a2a1c'),
    palmeira: () => sprite('palmeira', 16, 32, (x) => {
      for (let i = 0; i < 20; i++) { const a = 7 + Math.round(Math.sin(i * 0.12) * 2); rect(x, a, 11 + i, 3, 1, i % 3 ? '#a9743f' : '#7a4f2a'); px(x, a, 11 + i, '#c9965a'); }
      const f = (a, b, w, h, c) => rect(x, a, b, w, h, c);
      for (const [c, d] of [['#1f5a33', 1], ['#3e8948', 0]]) { f(1, 7 + d, 6, 2, c); f(0, 9 + d, 3, 3, c); f(9, 7 + d, 6, 2, c); f(13, 9 + d, 3, 3, c); f(4, 3 + d, 4, 3, c); f(2, 4 + d, 3, 2, c); f(9, 3 + d, 4, 3, c); f(12, 4 + d, 3, 2, c); f(7, 5 + d, 3, 4, c); }
      for (const [a, b] of [[2, 7], [4, 3], [10, 3], [12, 7], [7, 5]]) f(a, b, 2, 1, '#7ccf6a'); f(6, 10, 2, 2, '#6b4527'); f(9, 10, 2, 2, '#6b4527');
    }, '#14301c'),
    deadtree: () => sprite('deadtree', 16, 24, (x) => {
      rect(x, 7, 12, 3, 12, '#5e4f42'); vline(x, 8, 12, 23, '#7a6a5a');
      line(x, 8, 13, 3, 5, '#5e4f42'); line(x, 8, 12, 13, 4, '#5e4f42'); line(x, 8, 10, 7, 1, '#5e4f42'); line(x, 5, 9, 2, 9, '#5e4f42'); line(x, 11, 8, 14, 9, '#5e4f42');
    }, '#2a2018'),
    mushtree: (v) => sprite('mushtree' + v, 16, 24, (x) => {
      const cap = v ? ['#a22633', '#e43b44', '#f4ecd8'] : ['#2a4f9a', '#3b6fd1', '#c7f6ff'];
      rect(x, 6, 12, 4, 12, '#e8dcc8'); vline(x, 6, 12, 23, '#c9bba3');
      ellipse(x, 8, 7, 7, 5, cap[0]); ellipse(x, 8, 6, 6, 4, cap[1]);
      for (const [a, b] of [[5, 4], [10, 5], [8, 8], [3, 7], [12, 8]]) px(x, a, b, cap[2]);
      hline(x, 3, 12, 11, shade(cap[0], -0.3));
    }, '#1a1423'),
    bush: (v) => sprite('bush' + v, 16, 16, (x) => {
      disc(x, 8, 10, 5, '#2a6b35'); disc(x, 5, 9, 3, '#2a6b35'); disc(x, 11, 9, 3, '#2a6b35');
      disc(x, 7, 9, 3, '#3a8a43'); disc(x, 10, 8, 2, '#3a8a43'); px(x, 6, 7, '#6cc35a'); px(x, 7, 7, '#6cc35a'); px(x, 10, 7, '#6cc35a');
      if (v === 1) for (const [a, b] of [[5, 10], [10, 11], [8, 8]]) px(x, a, b, '#5b6ee1');
    }, '#14301e'),
    boulder: (v) => sprite('boulder' + v, 16, 16, (x) => {
      const c = v ? ['#6e6a7a', '#8e8aa0', '#b0acc0', '#504c5e'] : ['#6a7184', '#8a92a8', '#b4bccc', '#4b5162'];
      ellipse(x, 8, 10, 6, 5, c[0]); ellipse(x, 7, 9, 5, 4, c[1]); px(x, 5, 7, c[2]); px(x, 6, 6, c[2]); px(x, 7, 6, c[2]); hline(x, 4, 12, 14, c[3]);
    }, '#1a1423'),
  };
  function drawSprite(bx, ox, s, X, Y) { // s: 16x24 (parte de cima vai para "over")
    if (s.height > 16) {
      bx.drawImage(s, 0, s.height - 16, 16, 16, X, Y, 16, 16);
      bx.drawImage(s, 0, 0, 16, s.height - 16, X, Y - (s.height - 16), 16, s.height - 16);
      ox.drawImage(s, 0, 0, 16, s.height - 16 + 4, X, Y - (s.height - 16), 16, s.height - 16 + 4);
    } else bx.drawImage(s, X, Y);
  }
  function shadowBlob(x, X, Y, w) { x.fillStyle = 'rgba(15,11,20,0.22)'; x.fillRect(X + 8 - w, Y + 14, w * 2, 2); x.fillRect(X + 9 - w, Y + 13, w * 2 - 2, 1); }
  const obj = {
    tree(bx, ox, X, Y, tx, ty) { shadowBlob(bx, X, Y, 6); drawSprite(bx, ox, treeSprite('tree', Math.floor(H(tx, ty, 70) * 3)), X, Y); },
    ltree(bx, ox, X, Y, tx, ty) { shadowBlob(bx, X, Y, 6); drawSprite(bx, ox, treeSprite('ltree', Math.floor(H(tx, ty, 70) * 3)), X, Y); },
    ctree(bx, ox, X, Y, tx, ty) { shadowBlob(bx, X, Y, 5); drawSprite(bx, ox, treeSprite('ctree', Math.floor(H(tx, ty, 70) * 3)), X, Y); },
    cerejeira(bx, ox, X, Y, tx, ty) { for (const [a, b] of [[1, 12], [4, 15], [12, 13], [14, 10], [10, 15]]) px(bx, X + a, Y + b, '#f29dbd'); shadowBlob(bx, X, Y, 6); drawSprite(bx, ox, treeSprite('cerejeira', 0), X, Y); },
    pine(bx, ox, X, Y, tx, ty) { shadowBlob(bx, X, Y, 5); drawSprite(bx, ox, pineSprite(0, Math.floor(H(tx, ty, 71) * 2)), X, Y); },
    spine(bx, ox, X, Y, tx, ty) { shadowBlob(bx, X, Y, 5); drawSprite(bx, ox, pineSprite(1, Math.floor(H(tx, ty, 71) * 2)), X, Y); },
    cacto(bx, ox, X, Y, tx, ty) { shadowBlob(bx, X, Y, 4); drawSprite(bx, ox, objSpr.cacto(H(tx, ty, 71) > 0.5 ? 1 : 0), X, Y); },
    palmeira(bx, ox, X, Y) { shadowBlob(bx, X, Y, 5); drawSprite(bx, ox, objSpr.palmeira(), X, Y); },
    deadtree(bx, ox, X, Y) { shadowBlob(bx, X, Y, 4); drawSprite(bx, ox, objSpr.deadtree(), X, Y); },
    mushtree(bx, ox, X, Y, tx, ty, m) { shadowBlob(bx, X, Y, 5); drawSprite(bx, ox, objSpr.mushtree(m && m.biome === 'cave' ? 1 : 0), X, Y); },
    bush(bx, ox, X, Y, tx, ty) { bx.drawImage(objSpr.bush(H(tx, ty, 72) > 0.8 ? 1 : 0), X, Y); },
    boulder(bx, ox, X, Y, tx, ty, m) { bx.drawImage(objSpr.boulder(m && (m.biome === 'mountain' || m.biome === 'mine') ? 1 : 0), X, Y); },
    rock(bx, ox, X, Y, tx, ty) {
      const a = 3 + Math.floor(H(tx, ty, 73) * 8), b = 5 + Math.floor(H(tx, ty, 74) * 7);
      rect(bx, X + a, Y + b, 3, 2, '#8a92a8'); px(bx, X + a, Y + b, '#b4bccc'); hline(bx, X + a, X + a + 2, Y + b + 2, '#4b5162');
      if (H(tx, ty, 75) > 0.5) { rect(bx, X + a + 5, Y + b + 3, 2, 1, '#8a92a8'); hline(bx, X + a + 5, X + a + 6, Y + b + 4, '#4b5162'); }
    },
    flower(bx, ox, X, Y, tx, ty, m) {
      const cols = m && m.biome === 'forest' ? ['#5fd3c7', '#c7f6ff', '#d68ee8'] : m && m.biome === 'corrupt' ? ['#b55088', '#8a4bd1'] : ['#e43b44', '#fee761', '#ffffff', '#5b6ee1', '#f77622'];
      const n = 2 + Math.floor(H(tx, ty, 76) * 3);
      for (let i = 0; i < n; i++) {
        const a = 2 + Math.floor(H(tx, ty, 77 + i) * 12), b = 2 + Math.floor(H(tx, ty, 87 + i) * 12), c = cols[Math.floor(H(tx, ty, 97 + i) * cols.length)];
        px(bx, X + a, Y + b + 1, '#2f6f3b'); px(bx, X + a - 1, Y + b, c); px(bx, X + a + 1, Y + b, c); px(bx, X + a, Y + b - 1, c); px(bx, X + a, Y + b, '#fee761');
      }
    },
    tallgrass(bx, ox, X, Y, tx, ty, m) {
      const c = m && m.biome === 'forest' ? ['#3f8f6f', '#4fa384', '#245b49'] : m && m.biome === 'corrupt' ? ['#6a5576', '#7a5f86', '#433a4c'] : ['#4a9a4e', '#6fcf5c', '#2f6f3b'];
      for (let i = 0; i < 7; i++) {
        const a = 1 + Math.floor(H(tx, ty, 110 + i) * 14), h = 3 + Math.floor(H(tx, ty, 120 + i) * 4);
        vline(bx, X + a, Y + 15 - h, Y + 15, c[i % 2]); px(bx, X + a, Y + 15, c[2]);
      }
    },
    mushroom(bx, ox, X, Y, tx, ty, m) {
      const glow = m && (m.biome === 'forest' || m.biome === 'ruins');
      for (let i = 0; i < 2; i++) {
        const a = 3 + Math.floor(H(tx, ty, 130 + i) * 9), b = 6 + Math.floor(H(tx, ty, 140 + i) * 7);
        vline(bx, X + a + 1, Y + b, Y + b + 2, '#e8dcc8'); hline(bx, X + a, X + a + 2, Y + b - 1, glow ? '#5fd3c7' : '#e43b44'); px(bx, X + a + 1, Y + b - 2, glow ? '#c7f6ff' : '#ff8a8a');
      }
    },
    reeds(bx, ox, X, Y, tx, ty) {
      for (let i = 0; i < 4; i++) { const a = 2 + i * 3 + Math.floor(H(tx, ty, 150 + i) * 2), h = 6 + Math.floor(H(tx, ty, 160 + i) * 5); vline(bx, X + a, Y + 15 - h, Y + 15, '#5a7a3a'); vline(bx, X + a, Y + 15 - h, Y + 15 - h + 2, '#733e39'); }
    },
    lily(bx, ox, X, Y, tx, ty) { const a = 3 + Math.floor(H(tx, ty, 170) * 6), b = 4 + Math.floor(H(tx, ty, 171) * 6); ellipse(bx, X + a + 3, Y + b + 2, 3, 2, '#3e8948'); px(bx, X + a + 3, Y + b + 2, '#1f6fb3'); if (H(tx, ty, 172) > 0.5) px(bx, X + a + 2, Y + b + 1, '#f4b4d0'); },
    crystal(bx, ox, X, Y, tx, ty) { crystals(bx, ox, X, Y, ['#3b1f52', '#8a4bd1', '#d68ee8', '#b55088']); },
    lcrystal(bx, ox, X, Y) { crystals(bx, ox, X, Y, ['#124e89', '#2ce8f5', '#c7f6ff', '#5fd3c7']); },
    mcrystal(bx, ox, X, Y) { crystals(bx, ox, X, Y, ['#5a6988', '#c0cbdc', '#ffffff', '#c7f6ff']); },
    fence(bx, ox, X, Y, tx, ty, m) {
      const f = (a, b) => m && m.objAt(a, b) === 'fence';
      const L = f(tx - 1, ty), R = f(tx + 1, ty), U = f(tx, ty - 1), D = f(tx, ty + 1);
      if ((U || D) && !L && !R) { rect(bx, X + 6, Y, 4, 16, '#8f563b'); vline(bx, X + 6, Y, Y + 15, '#b86f50'); vline(bx, X + 9, Y, Y + 15, '#5e3a24'); return; }
      const x0 = L ? 0 : 3, x1 = R ? 15 : 12;
      hline(bx, X + x0, X + x1, Y + 6, '#b86f50'); hline(bx, X + x0, X + x1, Y + 7, '#8f563b'); hline(bx, X + x0, X + x1, Y + 11, '#b86f50'); hline(bx, X + x0, X + x1, Y + 12, '#8f563b');
      for (const p of [3, 11]) { rect(bx, X + p, Y + 3, 2, 12, '#8f563b'); px(bx, X + p, Y + 3, '#b86f50'); vline(bx, X + p + 2, Y + 4, Y + 14, '#3e2731'); }
    },
    well(bx, ox, X, Y) {
      const s = sprite('well', 16, 24, (x) => {
        rect(x, 2, 2, 12, 2, '#a22633'); rect(x, 1, 4, 14, 2, '#7a1f2a'); vline(x, 3, 6, 14, '#6b4527'); vline(x, 12, 6, 14, '#6b4527');
        ellipse(x, 8, 17, 6, 4, '#8a93a8'); ellipse(x, 8, 16, 4, 2, '#16508a'); hline(x, 3, 13, 20, '#5d6478'); rect(x, 2, 18, 12, 4, '#8a93a8'); hline(x, 2, 13, 21, '#5d6478');
        vline(x, 8, 7, 13, '#c9a86a'); rect(x, 7, 13, 3, 2, '#8f563b');
      }, '#1a1423');
      drawSprite(bx, ox, s, X, Y);
    },
    fountain(bx, ox, X, Y) { ellipse(bx, X + 8, Y + 10, 7, 5, '#8a93a8'); ellipse(bx, X + 8, Y + 9, 5, 3, '#1f6fb3'); rect(bx, X + 7, Y + 3, 2, 7, '#b4bccc'); hline(bx, X + 1, X + 15, Y + 14, '#4b5162'); },
    lamp(bx, ox, X, Y) {
      const s = sprite('lamp', 16, 24, (x) => { rect(x, 7, 8, 2, 16, '#3a4466'); rect(x, 5, 22, 6, 2, '#3a4466'); rect(x, 5, 2, 6, 6, '#262b44'); rect(x, 6, 3, 4, 4, '#fee761'); px(x, 7, 4, '#ffffff'); rect(x, 4, 1, 8, 1, '#3a4466'); }, '#1a1423');
      drawSprite(bx, ox, s, X, Y);
    },
    crate(bx, ox, X, Y) { const s = sprite('crate', 16, 16, (x) => { rect(x, 2, 3, 12, 12, '#a8703f'); rect(x, 2, 3, 12, 2, '#c08a52'); line(x, 3, 5, 12, 13, '#7a4a2a'); line(x, 12, 5, 3, 13, '#7a4a2a'); rect(x, 2, 3, 12, 1, '#d8a066'); }, '#3e2731'); bx.drawImage(s, X, Y); },
    barrel(bx, ox, X, Y) { const s = sprite('barrel', 16, 16, (x) => { rect(x, 3, 3, 10, 12, '#8f563b'); rect(x, 4, 2, 8, 1, '#8f563b'); ellipse(x, 8, 3, 4, 1, '#b86f50'); hline(x, 3, 12, 6, '#3a4466'); hline(x, 3, 12, 12, '#3a4466'); vline(x, 4, 4, 14, '#a8703f'); }, '#3e2731'); bx.drawImage(s, X, Y); },
    table(bx, ox, X, Y) { const s = sprite('table', 16, 16, (x) => { rect(x, 1, 4, 14, 6, '#a8703f'); hline(x, 1, 14, 4, '#c08a52'); hline(x, 1, 14, 9, '#7a4a2a'); rect(x, 2, 10, 2, 5, '#7a4a2a'); rect(x, 12, 10, 2, 5, '#7a4a2a'); }, '#3e2731'); bx.drawImage(s, X, Y); },
    chair(bx, ox, X, Y) { rect(bx, X + 5, Y + 3, 6, 4, '#8f563b'); rect(bx, X + 5, Y + 7, 6, 3, '#a8703f'); vline(bx, X + 5, Y + 10, Y + 13, '#5e3a24'); vline(bx, X + 10, Y + 10, Y + 13, '#5e3a24'); },
    bed(bx, ox, X, Y, tx, ty) {
      const c = ['#a22633', '#124e89', '#3e8948', '#68386c'][Math.floor(H(tx, ty, 180) * 4)];
      const s = sprite('bed' + c, 16, 16, (x) => { rect(x, 1, 0, 14, 3, '#7a4a2a'); rect(x, 2, 3, 12, 12, '#f4ecd8'); rect(x, 3, 3, 10, 3, '#ffffff'); rect(x, 2, 7, 12, 8, c); hline(x, 2, 13, 7, shade(c, 0.25)); rect(x, 1, 15, 14, 1, '#5e3a24'); }, '#3e2731');
      bx.drawImage(s, X, Y);
    },
    shelf(bx, ox, X, Y, tx, ty) {
      const s = sprite('shelf', 16, 24, (x) => {
        rect(x, 1, 2, 14, 22, '#7a4a2a'); rect(x, 2, 3, 12, 20, '#4a2e1a');
        const bc = ['#a22633', '#124e89', '#3e8948', '#feae34', '#68386c', '#e4a672'];
        for (let r = 0; r < 4; r++) { hline(x, 2, 13, 3 + r * 5 + 4, '#a8703f'); for (let i = 0; i < 6; i++) rect(x, 2 + i * 2, 3 + r * 5 + 1 - (i % 3 === 0 ? 1 : 0), 2, 3 + (i % 3 === 0 ? 1 : 0), bc[(i + r * 2) % 6]); }
      }, '#2a1a10');
      drawSprite(bx, ox, s, X, Y);
    },
    statue(bx, ox, X, Y) {
      const s = sprite('statue', 16, 24, (x) => {
        rect(x, 3, 18, 10, 6, '#8a93a8'); hline(x, 3, 12, 18, '#b4bccc'); disc(x, 8, 5, 3, '#b4bccc'); rect(x, 5, 8, 6, 9, '#a3abbd'); rect(x, 4, 9, 1, 5, '#8a93a8'); rect(x, 11, 9, 1, 5, '#8a93a8');
        vline(x, 12, 2, 16, '#c0cbdc'); hline(x, 11, 13, 12, '#8a93a8'); px(x, 7, 5, '#5d6478'); px(x, 9, 5, '#5d6478');
      }, '#1a1423');
      drawSprite(bx, ox, s, X, Y);
    },
    grave(bx, ox, X, Y, tx, ty) { const s = sprite('grave', 16, 16, (x) => { rect(x, 4, 4, 8, 11, '#8a93a8'); hline(x, 5, 10, 3, '#8a93a8'); hline(x, 6, 9, 2, '#8a93a8'); vline(x, 8, 5, 10, '#5d6478'); hline(x, 6, 10, 7, '#5d6478'); vline(x, 4, 4, 14, '#b4bccc'); rect(x, 3, 14, 10, 2, '#4b5162'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    anvil(bx, ox, X, Y) { const s = sprite('anvil', 16, 16, (x) => { rect(x, 5, 11, 6, 4, '#8f563b'); rect(x, 3, 5, 10, 3, '#4b5162'); rect(x, 1, 5, 3, 2, '#4b5162'); rect(x, 6, 8, 4, 3, '#3a4466'); hline(x, 3, 12, 5, '#8a93a8'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    forge(bx, ox, X, Y) { const s = sprite('forge', 16, 16, (x) => { rect(x, 1, 2, 14, 13, '#5d6478'); for (let r = 0; r < 4; r++) hline(x, 1, 14, 2 + r * 3, '#4b5162'); rect(x, 4, 7, 8, 6, '#1a1423'); hline(x, 1, 14, 2, '#8a93a8'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    stall(bx, ox, X, Y, tx, ty) {
      const c = ['#a22633', '#124e89', '#3e8948', '#c9a86a'][Math.floor(H(tx, ty, 181) * 4)];
      const s = sprite('stall' + c, 16, 24, (x) => {
        for (let i = 0; i < 16; i += 4) { rect(x, i, 2, 2, 6, c); rect(x, i + 2, 2, 2, 6, '#f4ecd8'); }
        hline(x, 0, 15, 8, shade(c, -0.3)); vline(x, 1, 8, 16, '#6b4527'); vline(x, 14, 8, 16, '#6b4527');
        rect(x, 0, 16, 16, 7, '#a8703f'); hline(x, 0, 15, 16, '#c08a52');
        for (const [a, cc] of [[2, '#e43b44'], [6, '#fee761'], [10, '#63c74d']]) { rect(x, a, 14, 3, 2, cc); }
      }, '#2a1a10');
      drawSprite(bx, ox, s, X, Y);
    },
    counter(bx, ox, X, Y) { rect(bx, X, Y + 4, 16, 10, '#8f563b'); hline(bx, X, X + 15, Y + 4, '#c08a52'); hline(bx, X, X + 15, Y + 5, '#a8703f'); hline(bx, X, X + 15, Y + 13, '#5e3a24'); },
    altar(bx, ox, X, Y) { const s = sprite('altar', 16, 16, (x) => { rect(x, 1, 6, 14, 9, '#b4bccc'); rect(x, 1, 6, 14, 2, '#e6ecf5'); rect(x, 6, 8, 4, 7, '#feae34'); px(x, 3, 4, '#fee761'); px(x, 12, 4, '#fee761'); vline(x, 3, 5, 5, '#f4ecd8'); vline(x, 12, 5, 5, '#f4ecd8'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    stdown(bx, ox, X, Y) { rect(bx, X + 1, Y + 1, 14, 14, '#1a1423'); for (let i = 0; i < 4; i++) rect(bx, X + 2 + i, Y + 2 + i * 3, 12 - i * 2, 2, shade('#5f6a80', -0.15 * i)); },
    stup(bx, ox, X, Y) { for (let i = 0; i < 4; i++) { rect(bx, X + 1, Y + 1 + i * 4, 14, 3, shade('#8a93a8', 0.1 * (3 - i))); hline(bx, X + 1, X + 14, Y + 4 + i * 4, '#4b5162'); } },
    torch() {},
    pillar(bx, ox, X, Y, tx, ty, m) {
      const dark = m && (m.biome === 'void');
      const s = sprite('pillar' + (dark ? 'v' : ''), 16, 24, (x) => {
        const a = dark ? ['#352845', '#4a3a60', '#241a30'] : ['#a3abbd', '#c0cbdc', '#6a7184'];
        rect(x, 3, 0, 10, 3, a[1]); rect(x, 4, 3, 8, 18, a[0]); vline(x, 5, 3, 20, a[1]); vline(x, 10, 3, 20, a[2]); rect(x, 3, 21, 10, 3, a[1]);
        if (dark) { px(x, 7, 8, '#8a4bd1'); px(x, 8, 12, '#d68ee8'); px(x, 7, 16, '#8a4bd1'); }
      }, '#1a1423');
      drawSprite(bx, ox, s, X, Y);
    },
    pillar_b(bx, ox, X, Y) { const s = sprite('pillarb', 16, 16, (x) => { rect(x, 4, 6, 8, 8, '#a3abbd'); rect(x, 3, 13, 10, 3, '#c0cbdc'); hline(x, 4, 7, 5, '#a3abbd'); px(x, 9, 6, '#6a7184'); vline(x, 5, 6, 12, '#c0cbdc'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    ruin(bx, ox, X, Y, tx, ty) { const s = sprite('ruin', 16, 16, (x) => { rect(x, 1, 6, 14, 9, '#7a8296'); for (let r = 0; r < 3; r++) hline(x, 1, 14, 8 + r * 3, '#5d6478'); hline(x, 1, 9, 5, '#7a8296'); hline(x, 1, 5, 4, '#7a8296'); rect(x, 2, 10, 4, 3, '#3e7a48'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    hay(bx, ox, X, Y) { const s = sprite('hay', 16, 16, (x) => { rect(x, 2, 5, 12, 10, '#e4c060'); for (let i = 3; i < 14; i += 3) vline(x, i, 6, 14, '#c09a40'); hline(x, 2, 13, 5, '#f4dc8a'); hline(x, 2, 13, 9, '#a07a30'); }, '#5c4326'); bx.drawImage(s, X, Y); },
    cart(bx, ox, X, Y) { const s = sprite('cart', 16, 16, (x) => { rect(x, 2, 4, 12, 7, '#6a7184'); hline(x, 2, 13, 4, '#8a92a8'); rect(x, 3, 5, 10, 2, '#4a3a2a'); px(x, 5, 4, '#b55088'); px(x, 9, 4, '#8a4bd1'); disc(x, 5, 12, 2, '#262b44'); disc(x, 11, 12, 2, '#262b44'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    rail(bx, ox, X, Y, tx, ty, m) {
      const r = (a, b) => m && m.objAt(a, b) === 'rail' || (m && m.objAt(a, b) === 'cart');
      const vert = (r(tx, ty - 1) || r(tx, ty + 1)) && !(r(tx - 1, ty) || r(tx + 1, ty));
      if (vert) { for (let i = 1; i < 16; i += 4) hline(bx, X + 2, X + 13, Y + i, '#6b4527'); vline(bx, X + 4, Y, Y + 15, '#8a92a8'); vline(bx, X + 11, Y, Y + 15, '#8a92a8'); }
      else { for (let i = 1; i < 16; i += 4) vline(bx, X + i, Y + 2, Y + 13, '#6b4527'); hline(bx, X, X + 15, Y + 4, '#8a92a8'); hline(bx, X, X + 15, Y + 11, '#8a92a8'); }
    },
    banner(bx, ox, X, Y, tx, ty, m) {
      const c = (m && m.banner) || '#124e89';
      const s = sprite('banner' + c, 16, 24, (x) => { vline(x, 7, 0, 23, '#6b4527'); hline(x, 3, 12, 1, '#c9a86a'); rect(x, 3, 2, 10, 13, c); for (let i = 0; i < 5; i++) px(x, 3 + i * 2, 15, c); rect(x, 6, 5, 4, 4, '#feae34'); px(x, 7, 6, shade(c, 0.3)); }, '#1a1423');
      drawSprite(bx, ox, s, X, Y);
    },
    throne(bx, ox, X, Y) {
      const s = sprite('throne', 16, 24, (x) => { rect(x, 3, 1, 10, 16, '#c9a86a'); rect(x, 5, 3, 6, 12, '#a22633'); rect(x, 2, 14, 12, 4, '#c9a86a'); rect(x, 3, 18, 2, 6, '#8f6c3a'); rect(x, 11, 18, 2, 6, '#8f6c3a'); px(x, 8, 0, '#fee761'); px(x, 3, 0, '#fee761'); px(x, 12, 0, '#fee761'); rect(x, 4, 14, 8, 2, '#e43b44'); }, '#2a1a10');
      drawSprite(bx, ox, s, X, Y);
    },
    pot(bx, ox, X, Y) { const s = sprite('pot', 16, 16, (x) => { ellipse(x, 8, 10, 5, 5, '#b86f50'); rect(x, 6, 4, 4, 2, '#b86f50'); hline(x, 5, 10, 4, '#8f563b'); hline(x, 4, 12, 9, '#8f563b'); px(x, 6, 7, '#e4a672'); }, '#3e2731'); bx.drawImage(s, X, Y); },
    campfire(bx, ox, X, Y) { line(bx, X + 3, Y + 13, X + 12, Y + 10, '#6b4527'); line(bx, X + 3, Y + 10, X + 12, Y + 13, '#5e3a24'); for (const a of [2, 6, 10, 13]) px(bx, X + a, Y + 14, '#8a92a8'); },
    tent(bx, ox, X, Y, tx, ty) {
      const s = sprite('tent', 16, 24, (x) => { for (let i = 0; i < 16; i++) { const w = Math.min(7, Math.floor(i * 0.6) + 1); hline(x, 8 - w, 7 + w, 6 + i, i % 4 < 2 ? '#c9a86a' : '#b0905a'); } rect(x, 6, 15, 4, 7, '#3e2731'); vline(x, 7, 2, 6, '#6b4527'); px(x, 8, 2, '#e43b44'); px(x, 9, 3, '#e43b44'); }, '#2a1a10');
      drawSprite(bx, ox, s, X, Y);
    },
    log(bx, ox, X, Y) { const s = sprite('log', 16, 16, (x) => { rect(x, 0, 7, 16, 6, '#7a4a2a'); hline(x, 0, 15, 7, '#a8703f'); ellipse(x, 14, 10, 2, 3, '#c08a52'); px(x, 14, 10, '#8f563b'); hline(x, 0, 12, 12, '#5e3a24'); }, '#2a1a10'); bx.drawImage(s, X, Y); },
    stump(bx, ox, X, Y) { const s = sprite('stump', 16, 16, (x) => { rect(x, 4, 8, 8, 7, '#7a4a2a'); ellipse(x, 8, 8, 4, 2, '#c08a52'); px(x, 8, 8, '#8f563b'); px(x, 3, 14, '#7a4a2a'); px(x, 12, 14, '#7a4a2a'); }, '#2a1a10'); bx.drawImage(s, X, Y); },
    skull(bx, ox, X, Y, tx, ty) { const a = 4 + Math.floor(H(tx, ty, 190) * 7), b = 5 + Math.floor(H(tx, ty, 191) * 6); rect(bx, X + a, Y + b, 4, 3, '#e8e0c8'); px(bx, X + a + 1, Y + b + 1, '#1a1423'); px(bx, X + a + 3, Y + b + 1, '#1a1423'); rect(bx, X + a + 1, Y + b + 3, 2, 1, '#b9ad8c'); },
    bones(bx, ox, X, Y, tx, ty) { const a = 2 + Math.floor(H(tx, ty, 192) * 8); line(bx, X + a, Y + 9, X + a + 5, Y + 12, '#e8e0c8'); line(bx, X + a + 1, Y + 13, X + a + 6, Y + 8, '#b9ad8c'); },
    web(bx, ox, X, Y) { line(bx, X, Y, X + 10, Y + 10, '#c0cbdc'); line(bx, X, Y + 6, X + 6, Y, '#c0cbdc'); line(bx, X, Y + 11, X + 11, Y, '#8b9bb4'); hline(bx, X, X + 8, Y + 3, '#8b9bb4'); vline(bx, X + 3, Y, Y + 8, '#8b9bb4'); },
    stalag(bx, ox, X, Y, tx, ty) { const s = sprite('stalag', 16, 16, (x) => { for (let i = 0; i < 12; i++) { const w = Math.floor(i / 3); hline(x, 7 - w, 8 + w, 3 + i, i < 4 ? '#8a7f9a' : '#6a607a'); } vline(x, 6, 7, 14, '#9c92ac'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    tomb(bx, ox, X, Y) { const s = sprite('tomb', 16, 16, (x) => { rect(x, 2, 3, 12, 12, '#8a93a8'); rect(x, 3, 4, 10, 10, '#a3abbd'); vline(x, 8, 5, 12, '#6a7184'); hline(x, 5, 11, 7, '#6a7184'); hline(x, 2, 13, 14, '#4b5162'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    bench(bx, ox, X, Y) { rect(bx, X + 1, Y + 7, 14, 3, '#a8703f'); hline(bx, X + 1, X + 14, Y + 7, '#c08a52'); vline(bx, X + 2, Y + 10, Y + 13, '#5e3a24'); vline(bx, X + 13, Y + 10, Y + 13, '#5e3a24'); },
    rack(bx, ox, X, Y) { const s = sprite('rack', 16, 16, (x) => { rect(x, 1, 13, 14, 2, '#6b4527'); hline(x, 1, 14, 5, '#6b4527'); vline(x, 4, 2, 13, '#b4bccc'); vline(x, 8, 1, 13, '#c0cbdc'); vline(x, 12, 3, 13, '#b4bccc'); hline(x, 3, 5, 10, '#8f563b'); hline(x, 7, 9, 10, '#8f563b'); px(x, 12, 2, '#8a92a8'); }, '#2a1a10'); bx.drawImage(s, X, Y); },
    candles(bx, ox, X, Y) { for (const [a, h] of [[4, 4], [7, 6], [10, 3]]) { rect(bx, X + a, Y + 14 - h, 2, h, '#f4ecd8'); px(bx, X + a, Y + 13 - h, '#fee761'); } },
    bookstack(bx, ox, X, Y) { const c = ['#a22633', '#124e89', '#3e8948', '#feae34']; for (let i = 0; i < 4; i++) { rect(bx, X + 3 + (i & 1), Y + 12 - i * 2, 10, 2, c[i]); hline(bx, X + 3 + (i & 1), X + 12 + (i & 1), Y + 12 - i * 2, '#f4ecd8'); } },
    pipe(bx, ox, X, Y) { rect(bx, X + 2, Y + 3, 12, 10, '#4b5162'); ellipse(bx, X + 8, Y + 8, 4, 4, '#1a1423'); ellipse(bx, X + 8, Y + 10, 3, 2, '#4e7046'); },
    grate(bx, ox, X, Y) { rect(bx, X + 2, Y + 2, 12, 12, '#262b44'); for (let i = 3; i < 14; i += 3) vline(bx, X + i, Y + 2, Y + 13, '#5d6478'); hline(bx, X + 2, X + 13, Y + 2, '#5d6478'); hline(bx, X + 2, X + 13, Y + 13, '#5d6478'); },
    cauldron(bx, ox, X, Y) { const s = sprite('cauldron', 16, 16, (x) => { ellipse(x, 8, 10, 6, 4, '#262b44'); ellipse(x, 8, 7, 5, 2, '#63c74d'); px(x, 6, 6, '#a8e05f'); px(x, 10, 7, '#a8e05f'); rect(x, 3, 13, 2, 2, '#262b44'); rect(x, 11, 13, 2, 2, '#262b44'); }, '#0f0b14'); bx.drawImage(s, X, Y); },
    scarecrow(bx, ox, X, Y) {
      const s = sprite('scarecrow', 16, 24, (x) => { vline(x, 8, 6, 23, '#6b4527'); hline(x, 2, 13, 10, '#6b4527'); rect(x, 5, 9, 6, 8, '#3e8948'); rect(x, 5, 3, 6, 6, '#e4c060'); px(x, 6, 5, '#1a1423'); px(x, 9, 5, '#1a1423'); rect(x, 3, 2, 10, 1, '#8f6c3a'); rect(x, 5, 0, 6, 2, '#8f6c3a'); px(x, 2, 11, '#e4c060'); px(x, 13, 11, '#e4c060'); }, '#2a1a10');
      drawSprite(bx, ox, s, X, Y);
    },
    brazier(bx, ox, X, Y) { rect(bx, X + 4, Y + 7, 8, 3, '#4b5162'); hline(bx, X + 3, X + 12, Y + 7, '#8a92a8'); vline(bx, X + 5, Y + 10, Y + 14, '#3a4466'); vline(bx, X + 10, Y + 10, Y + 14, '#3a4466'); },
    rug(bx, ox, X, Y, tx, ty, m) { rect(bx, X, Y + 1, 16, 14, '#7a1f2a'); rect(bx, X, Y + 3, 16, 10, '#9c2a35'); for (let i = 1; i < 16; i += 4) px(bx, X + i, Y + 8, '#feae34'); },
    plant(bx, ox, X, Y) { const s = sprite('plant', 16, 16, (x) => { rect(x, 5, 10, 6, 5, '#b86f50'); hline(x, 4, 11, 10, '#8f563b'); disc(x, 8, 6, 4, '#3e8948'); px(x, 6, 4, '#63c74d'); px(x, 10, 5, '#63c74d'); }, '#1a1423'); bx.drawImage(s, X, Y); },
    ice_rock(bx, ox, X, Y) { const s = sprite('icerock', 16, 16, (x) => { ellipse(x, 8, 10, 6, 5, '#8fc8e0'); ellipse(x, 7, 9, 4, 3, '#bfe6f2'); px(x, 5, 7, '#ffffff'); }, '#1a3a5a'); bx.drawImage(s, X, Y); },
    snowman(bx, ox, X, Y) { const s = sprite('snowman', 16, 16, (x) => { disc(x, 8, 11, 4, '#f4f8ff'); disc(x, 8, 5, 3, '#f4f8ff'); px(x, 7, 4, '#1a1423'); px(x, 9, 4, '#1a1423'); px(x, 8, 5, '#f77622'); hline(x, 6, 10, 7, '#a22633'); }, '#5a6988'); bx.drawImage(s, X, Y); },
    elmo(bx, ox, X, Y, tx, ty) {
      const v = Math.floor(H(tx, ty, 77) * 4);
      const s = sprite('elmo' + v, 16, 16, (x) => {
        rect(x, 2, 11, 12, 3, '#5e1a2a'); hline(x, 2, 13, 11, '#8a2a3a');               // o pano
        rect(x, 4, 4, 8, 7, '#c9862e'); hline(x, 5, 10, 3, '#e8a93a'); rect(x, 5, 4, 3, 3, '#feae34'); px(x, 5, 4, '#fee761');
        hline(x, 4, 11, 10, '#8a5f1e'); rect(x, 6, 7, 4, 1, '#2a1a10');                  // viseira
        if (v === 0) vline(x, 8, 8, 10, '#2a1a10');
        if (v === 1) { vline(x, 7, 0, 3, '#a22633'); vline(x, 8, 0, 3, '#e43b44'); }     // penacho
        if (v === 2) { px(x, 3, 4, '#fee761'); px(x, 12, 4, '#fee761'); px(x, 2, 3, '#e8a93a'); px(x, 13, 3, '#e8a93a'); } // asas
        if (v === 3) { px(x, 10, 4, '#8a5f1e'); px(x, 9, 5, '#8a5f1e'); px(x, 10, 6, '#8a5f1e'); } // amassado
      }, '#1a1423');
      bx.drawImage(s, X, Y);
    },
    voidcrack(bx, ox, X, Y) { line(bx, X + 2, Y + 4, X + 8, Y + 9, '#1a0f22'); line(bx, X + 8, Y + 9, X + 13, Y + 7, '#1a0f22'); line(bx, X + 8, Y + 9, X + 9, Y + 14, '#1a0f22'); },
    roots(bx, ox, X, Y, tx, ty) { line(bx, X + 1, Y + 6, X + 7, Y + 9, '#6b4527'); line(bx, X + 7, Y + 9, X + 14, Y + 8, '#5e3a24'); line(bx, X + 7, Y + 9, X + 6, Y + 14, '#6b4527'); },
    wall() {}, cliff() {},
  };
  function crystals(bx, ox, X, Y, c) {
    const s = sprite('cr' + c[1], 16, 16, (x) => {
      for (const [cx, h, w] of [[5, 9, 2], [9, 12, 3], [12, 7, 2]]) {
        for (let i = 0; i < h; i++) { const ww = Math.max(1, Math.round(w * Math.min(1, (i + 1) / 3))); hline(x, cx - ww + 1, cx + ww - 1, 15 - i, i > h - 3 ? c[2] : c[1]); }
        vline(x, cx - 1, 15 - h + 3, 14, c[3]);
      }
      hline(x, 3, 13, 15, c[0]);
    }, '#140a1c');
    bx.drawImage(s, X, Y);
  }
  // paredes de masmorra (autotile por estilo)
  const WALLS = {
    crypt: { top: '#2a2f45', top2: '#343a55', face: '#5f6a80', face2: '#4b5468', hi: '#8090ac', mort: '#363d52' },
    sewer: { top: '#2e2a22', top2: '#3a352b', face: '#6e6250', face2: '#5a4f40', hi: '#8a7c66', mort: '#433b30' },
    ruins: { top: '#24352e', top2: '#2e443a', face: '#56685a', face2: '#46574a', hi: '#7a927e', mort: '#33413a' },
    mine: { top: '#2e2620', top2: '#3a3029', face: '#7a5e48', face2: '#644c3a', hi: '#98785e', mort: '#4a3a2c' },
    cave: { top: '#1f1a28', top2: '#2a2335', face: '#4f4659', face2: '#3e3648', hi: '#6a607a', mort: '#2f2838' },
    ice: { top: '#24405e', top2: '#2e5074', face: '#86bfda', face2: '#689fc0', hi: '#d8f4ff', mort: '#4f82a6' },
    void: { top: '#120c1a', top2: '#1c1428', face: '#2e2140', face2: '#241a33', hi: '#5e3a80', mort: '#170f20' },
    castle: { top: '#5a6680', top2: '#6a7690', face: '#a3abbd', face2: '#8a93a8', hi: '#c8d0de', mort: '#6a7184' },
    wood: { top: '#3e2731', top2: '#4a3038', face: '#a8703f', face2: '#8f5e35', hi: '#c08a52', mort: '#6b4527' },
    stonehouse: { top: '#3a3f52', top2: '#454b60', face: '#8a8f9e', face2: '#73788a', hi: '#a6abba', mort: '#5d6273' },
    tent: { top: '#5c4326', top2: '#6b4f2e', face: '#c9a86a', face2: '#b0905a', hi: '#e8d5a9', mort: '#8f6c3a' },
    palisade: { top: '#3e2731', top2: '#4a2f22', face: '#8f563b', face2: '#733e39', hi: '#b86f50', mort: '#5e3a24' },
    arenito: { top: '#8a5f34', top2: '#9c7040', face: '#c9945a', face2: '#b07c46', hi: '#e8bd80', mort: '#96683a' },
    rockwall: { top: '#4e4438', top2: '#5c5244', face: '#85796a', face2: '#6e6355', hi: '#a89a88', mort: '#5e5446' },
  };
  function wallTile(bx, X, Y, tx, ty, m, styleKey) {
    const S = WALLS[styleKey] || WALLS.crypt;
    const isW = (a, b) => m.isWall(a, b);
    const below = isW(tx, ty + 1);
    if (!below) { // face
      rect(bx, X, Y, 16, 16, S.face);
      if (styleKey === 'mine' || styleKey === 'cave' || styleKey === 'rockwall' || styleKey === 'ice' || styleKey === 'arenito') {
        for (let i = 0; i < 5; i++) { const a = Math.floor(H(tx, ty, 200 + i) * 13), b = 3 + Math.floor(H(tx, ty, 210 + i) * 11); rect(bx, X + a, Y + b, 3, 2, S.face2); px(bx, X + a, Y + b, S.hi); }
      } else if (styleKey === 'wood' || styleKey === 'palisade') {
        for (let i = 0; i < 16; i += 4) { vline(bx, X + i, Y + 3, Y + 15, S.mort); vline(bx, X + i + 1, Y + 3, Y + 15, S.hi); }
      } else if (styleKey === 'tent') {
        for (let i = 0; i < 16; i += 6) vline(bx, X + i, Y + 3, Y + 15, S.mort);
      } else {
        for (let r = 0; r < 3; r++) { const yy = Y + 4 + r * 4; hline(bx, X, X + 15, yy + 3, S.mort); const o = (r & 1) * 4; vline(bx, X + o + 3, yy, yy + 2, S.mort); vline(bx, X + o + 11, yy, yy + 2, S.mort); px(bx, X + o, yy, S.hi); }
      }
      rect(bx, X, Y, 16, 3, S.top2); hline(bx, X, X + 15, Y + 3, S.hi); hline(bx, X, X + 15, Y + 15, shade(S.face, -0.35));
      if (styleKey === 'void' && H(tx, ty, 220) > 0.6) { line(bx, X + 4, Y + 6, X + 7, Y + 12, '#8a4bd1'); }
      if (styleKey === 'ruins' && H(tx, ty, 221) > 0.55) { rect(bx, X + 2 + Math.floor(H(tx, ty, 222) * 8), Y + 4, 2, 7, '#3e7a48'); }
    } else { // topo
      rect(bx, X, Y, 16, 16, S.top);
      if (H(tx, ty, 223) > 0.5) px(bx, X + Math.floor(H(tx, ty, 224) * 14) + 1, Y + Math.floor(H(tx, ty, 225) * 14) + 1, S.top2);
      const lc = S.hi;
      if (!isW(tx - 1, ty)) vline(bx, X, Y, Y + 15, lc);
      if (!isW(tx + 1, ty)) vline(bx, X + 15, Y, Y + 15, lc);
      if (!isW(tx, ty - 1)) hline(bx, X, X + 15, Y, lc);
    }
  }
  // prédios (R = telhado, W = parede, d = porta) com estilos
  const BSTY = {
    red: { r: ['#7a1f2a', '#a22633', '#c2414c'], w: ['#ead4aa', '#d4bc8c', '#733e39'], timber: 1 },
    blue: { r: ['#0e3a6a', '#124e89', '#2a6fb0'], w: ['#c0cbdc', '#a3abbd', '#5d6478'], stone: 1 },
    green: { r: ['#1f4a33', '#265c42', '#3e8948'], w: ['#ead4aa', '#d4bc8c', '#733e39'], timber: 1 },
    thatch: { r: ['#8f6c3a', '#c9a86a', '#e4c98a'], w: ['#d4b48a', '#b8986e', '#6b4527'], timber: 1 },
    castle: { r: ['#4b5162', '#6a7184', '#8a92a8'], w: ['#b4bccc', '#a3abbd', '#6a7184'], stone: 1, battle: 1 },
    temple: { r: ['#8f6c3a', '#c9a86a', '#fee761'], w: ['#f4ecd8', '#e6dcc4', '#b4a888'], stone: 1 },
    tree: { r: ['#1d5a5e', '#2a8f8a', '#5fd3c7'], w: ['#8f563b', '#7a4a2a', '#5e3a24'], log: 1 },
    stone: { r: ['#262b44', '#3a4466', '#5a6988'], w: ['#8a8f9e', '#73788a', '#4b5162'], stone: 1 },
    tent: { r: ['#8f6c3a', '#c9a86a', '#e8d5a9'], w: ['#b0905a', '#9a7a48', '#5c4326'], canvas: 1 },
    dark: { r: ['#2b1636', '#3b1f52', '#68386c'], w: ['#5a4d66', '#4a3f55', '#2b1636'], stone: 1 },
    purple: { r: ['#3b1f52', '#68386c', '#b55088'], w: ['#ead4aa', '#d4bc8c', '#733e39'], timber: 1 },
  };
  function roofTile(bx, X, Y, tx, ty, m, st) {
    const S = BSTY[st] || BSTY.red, is = (a, b) => m.bAt(a, b) === 1;
    const up = is(tx, ty - 1), dn = m.bAt(tx, ty + 1) !== 1, lf = is(tx - 1, ty), rt = is(tx + 1, ty);
    rect(bx, X, Y, 16, 16, S.r[1]);
    if (st === 'tree') { for (let i = 0; i < 4; i++) { const yy = Y + i * 4 + 1; for (let k = 0; k < 16; k += 4) disc(bx, X + k + 2 + (i & 1) * 2, yy + 1, 2, i & 1 ? S.r[2] : S.r[1]); hline(bx, X, X + 15, yy + 3, S.r[0]); } }
    else if (st === 'tent') { for (let i = 0; i < 16; i += 4) { rect(bx, X + i, Y, 2, 16, S.r[2]); } }
    else for (let r = 0; r < 4; r++) { const yy = Y + r * 4; hline(bx, X, X + 15, yy + 3, S.r[0]); const o = (r & 1) * 3; for (let k = o; k < 16; k += 6) vline(bx, X + k, yy, yy + 2, S.r[0]); px(bx, X + o + 1, yy, S.r[2]); }
    if (!up) { rect(bx, X, Y, 16, 2, S.r[2]); if (S.battle) for (let k = 0; k < 16; k += 4) rect(bx, X + k, Y, 2, 2, S.r[0]); }
    if (!lf) { vline(bx, X, Y, Y + 15, S.r[0]); vline(bx, X + 1, Y, Y + 15, S.r[2]); }
    if (!rt) { vline(bx, X + 15, Y, Y + 15, S.r[0]); vline(bx, X + 14, Y, Y + 15, shade(S.r[1], -0.2)); }
    if (dn) { hline(bx, X, X + 15, Y + 15, S.r[0]); hline(bx, X, X + 15, Y + 14, shade(S.r[1], -0.25)); }
  }
  function wallBTile(bx, X, Y, tx, ty, m, st, door) {
    const S = BSTY[st] || BSTY.red, is = (a, b) => { const v = m.bAt(a, b); return v === 2 || v === 3; };
    const lf = is(tx - 1, ty), rt = is(tx + 1, ty);
    rect(bx, X, Y, 16, 16, S.w[0]);
    if (S.stone) { for (let r = 0; r < 4; r++) { hline(bx, X, X + 15, Y + r * 4 + 3, S.w[1]); const o = (r & 1) * 4; vline(bx, X + o + 2, Y + r * 4, Y + r * 4 + 2, S.w[1]); vline(bx, X + o + 10, Y + r * 4, Y + r * 4 + 2, S.w[1]); } }
    if (S.log) for (let r = 0; r < 4; r++) { hline(bx, X, X + 15, Y + r * 4 + 3, S.w[2]); px(bx, X + ((tx * 3 + r) % 14) + 1, Y + r * 4 + 1, S.w[1]); }
    if (S.canvas) for (let i = 0; i < 16; i += 5) vline(bx, X + i, Y, Y + 15, S.w[1]);
    if (S.timber) { hline(bx, X, X + 15, Y, S.w[2]); hline(bx, X, X + 15, Y + 15, S.w[2]); if (!lf) vline(bx, X, Y, Y + 15, S.w[2]); if (!rt) vline(bx, X + 15, Y, Y + 15, S.w[2]); if ((tx & 1) === 0) { line(bx, X, Y + 15, X + 15, Y, shade(S.w[2], 0.1)); } }
    hline(bx, X, X + 15, Y + 15, shade(S.w[1], -0.3));
    if (door) {
      rect(bx, X + 3, Y + 2, 10, 14, S.log || S.canvas ? '#3e2731' : '#5e3a24');
      rect(bx, X + 4, Y + 3, 8, 13, S.canvas ? '#2a1a10' : '#8f563b');
      if (!S.canvas) { vline(bx, X + 8, Y + 3, Y + 15, '#5e3a24'); px(bx, X + 10, Y + 9, '#feae34'); hline(bx, X + 3, X + 12, Y + 2, '#c08a52'); }
    } else if (!lf || !rt ? false : ((tx + ty) % 2 === 0)) {
      rect(bx, X + 4, Y + 4, 8, 7, '#3e2731'); rect(bx, X + 5, Y + 5, 6, 5, '#7fb8e0'); vline(bx, X + 8, Y + 5, Y + 9, '#3e2731'); hline(bx, X + 5, X + 10, Y + 7, '#3e2731'); px(bx, X + 5, Y + 5, '#c7f6ff'); hline(bx, X + 3, X + 12, Y + 11, S.w[2]);
    }
  }
  // tocha/torres animadas
  function animObj(x, key, X, Y, tx, ty, t) {
    if (key === 'torch') {
      rect(x, X + 7, Y - 4, 2, 6, '#5e3a24');
      const f = Math.floor(t * 8 + H(tx, ty, 230) * 8) % 3;
      rect(x, X + 6, Y - 8 - (f === 1 ? 1 : 0), 4, 4, '#f77622'); rect(x, X + 7, Y - 7, 2, 2, '#fee761'); if (f === 2) px(x, X + 8, Y - 10, '#feae34');
    } else if (key === 'campfire' || key === 'brazier') {
      const f = Math.floor(t * 9 + H(tx, ty, 231) * 8) % 3, bY = key === 'brazier' ? Y - 4 : Y;
      rect(x, X + 5, bY + 6 - f, 6, 6 + f, '#f77622'); rect(x, X + 6, bY + 8 - f, 4, 4 + f, '#feae34'); rect(x, X + 7, bY + 10 - f, 2, 2, '#fee761'); px(x, X + 5 + f * 2, bY + 4 - f, '#feae34');
    } else if (key === 'forge') {
      const f = Math.floor(t * 6) % 2; rect(x, X + 5, Y + 9, 6, 4, f ? '#f77622' : '#e43b44'); rect(x, X + 6, Y + 10, 4, 2, '#fee761');
    } else if (key === 'fountain') {
      const f = Math.floor(t * 6) % 3; px(x, X + 7, Y + 1 + f, '#c7f6ff'); px(x, X + 8, Y + 2 - (f % 2), '#9ee3ff'); px(x, X + 5 - f % 2, Y + 6, '#9ee3ff'); px(x, X + 10 + f % 2, Y + 6, '#9ee3ff');
    } else if (key === 'voidcrack') {
      const g = (Math.sin(t * 3 + tx) + 1) / 2; x.globalAlpha = 0.5 + g * 0.5;
      line(x, X + 3, Y + 5, X + 8, Y + 9, '#b55088'); line(x, X + 8, Y + 9, X + 12, Y + 7, '#8a4bd1'); line(x, X + 8, Y + 10, X + 9, Y + 13, '#d68ee8'); x.globalAlpha = 1;
    }
  }
  return { ground, obj, FRINGE, fringe, animGround, wallTile, roofTile, wallBTile, animObj, WALLS, BSTY, treeSprite, sprite };
})();
G.R.TArt = TArt;

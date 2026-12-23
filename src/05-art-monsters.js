// =====================================================================
//  ELDORIA · arte dos monstros — corpos procedurais parametrizados
//  (paleta + escala). Todos olham para a direita (lado dos heróis).
//  Humanoides usam as folhas de personagem (04-art-chars).
// =====================================================================
const Mon = (() => {
  const { mkCanvas, rect, px, hline, vline, disc, ellipse, line, outlineCanvas, shade, flipH } = G.R;
  const OUT = '#1a1423';
  const cache = {};
  const W1 = '#ffffff';
  function pal(p) {
    const a = p.a || '#8b9bb4';
    return { a, b: p.b || shade(a, -0.32), c: p.c || shade(a, 0.3), d: p.d || '#e43b44', e: p.e || '#fee761', f: p.f || shade(a, -0.55) };
  }
  // linha grossa
  const tline = (x, x0, y0, x1, y1, c, t) => { for (let i = 0; i < (t || 2); i++) line(x, Math.round(x0), Math.round(y0 + i), Math.round(x1), Math.round(y1 + i), c); };
  const R = Math.round;
  const plans = {
    slime: { w: 18, h: 15, f(x, P, s, v) {
      ellipse(x, R(9 * s), R(9.6 * s), R(7.6 * s), R(5 * s), P.b);
      ellipse(x, R(9 * s), R(9 * s), R(7 * s), R(4.6 * s), P.a);
      ellipse(x, R(7 * s), R(6.6 * s), R(3 * s), R(1.4 * s), P.c);
      px(x, R(5 * s), R(6 * s), W1);
      if (v.core) disc(x, R(8 * s), R(10 * s), R(2 * s), P.d);
      for (const ex of [11, 14]) { rect(x, R(ex * s), R(8 * s), 2, 3, W1); px(x, R(ex * s) + 1, R(8 * s) + 1, OUT); px(x, R(ex * s) + 1, R(8 * s) + 2, OUT); }
      hline(x, R(3 * s), R(15 * s), R(14 * s) - 1, P.f);
      if (v.crown) { rect(x, R(6 * s), 1, R(6 * s), 3, '#feae34'); for (let i = 0; i < 3; i++) px(x, R(6 * s) + i * R(2.5 * s), 0, '#feae34'); px(x, R(9 * s), 2, '#e43b44'); }
    } },
    rat: { w: 22, h: 13, f(x, P, s, v) {
      line(x, 1, R(9 * s), R(3 * s), R(7 * s), P.d); line(x, R(3 * s), R(7 * s), R(6 * s), R(9 * s), P.d);
      ellipse(x, R(10 * s), R(8 * s), R(6 * s), R(3.6 * s), P.a);
      ellipse(x, R(11 * s), R(9.6 * s), R(4 * s), R(1.8 * s), P.c);
      hline(x, R(6 * s), R(13 * s), R(5 * s), P.b);
      ellipse(x, R(16 * s), R(7 * s), R(3.5 * s), R(3 * s), P.a);
      for (let i = 0; i < R(4 * s); i++) vline(x, R(18 * s) + i, R(6 * s) + Math.floor(i / 2), R(9 * s), P.a);
      px(x, R(21 * s), R(8 * s), P.d);
      disc(x, R(15 * s), R(4 * s), Math.max(1, R(1.6 * s)), P.d); px(x, R(15 * s), R(4 * s), shade(P.d, -0.3));
      px(x, R(17 * s), R(6 * s), v.eye || '#e43b44'); px(x, R(19 * s), R(10 * s), W1);
      rect(x, R(7 * s), R(11 * s), 2, R(2 * s), P.b); rect(x, R(13 * s), R(11 * s), 2, R(2 * s), P.b);
      if (v.crown) { const cx = R(15 * s); rect(x, cx - 3, R(1 * s), 7, 2, '#feae34'); px(x, cx - 3, R(1 * s) - 1, '#feae34'); px(x, cx, R(1 * s) - 2, '#feae34'); px(x, cx + 3, R(1 * s) - 1, '#feae34'); px(x, cx, R(1 * s), '#e43b44'); }
    } },
    wolf: { w: 30, h: 20, f(x, P, s, v) {
      tline(x, 2 * s, 5 * s, 7 * s, 9 * s, P.a, 2); px(x, R(2 * s), R(5 * s), P.c);
      for (const lx of [8, 18]) rect(x, R(lx * s), R(12 * s), 2, R(6 * s), P.b);
      ellipse(x, R(13 * s), R(10 * s), R(7.5 * s), R(4 * s), P.a);
      hline(x, R(7 * s), R(19 * s), R(6.4 * s), P.b);
      ellipse(x, R(13 * s), R(12 * s), R(5.5 * s), R(1.8 * s), P.c);
      for (const lx of [6, 16]) { rect(x, R(lx * s), R(12 * s), 2, R(6.5 * s), P.a); px(x, R(lx * s), R(18.5 * s), P.f); }
      ellipse(x, R(21 * s), R(7 * s), R(4 * s), R(3.5 * s), P.a);
      rect(x, R(23 * s), R(6.6 * s), R(5 * s), R(2.6 * s), P.a); px(x, R(28 * s), R(6.6 * s), OUT);
      hline(x, R(23 * s), R(27 * s), R(9.2 * s), P.b);
      for (const ex of [19, 21.5]) { line(x, R(ex * s), R(4 * s), R(ex * s) + 1, R(1 * s), P.a); px(x, R(ex * s) + 1, R(2 * s), P.c); }
      px(x, R(23 * s), R(5.6 * s), P.e); px(x, R(24 * s), R(5.6 * s), P.e);
      px(x, R(26 * s), R(9.6 * s), W1); px(x, R(24 * s), R(9.6 * s), W1);
      if (v.mane) { ellipse(x, R(18 * s), R(8 * s), R(3 * s), R(4 * s), P.d); hline(x, R(16 * s), R(20 * s), R(5 * s), shade(P.d, 0.2)); }
      if (v.spikes) for (let i = 0; i < 5; i++) { const sx = R((8 + i * 2.4) * s); line(x, sx, R(6.5 * s), sx + 1, R(3.5 * s), P.d); }
      if (v.scar) line(x, R(20 * s), R(5 * s), R(23 * s), R(8 * s), '#e43b44');
    } },
    boar: { w: 28, h: 18, f(x, P, s) {
      line(x, R(2 * s), R(7 * s), R(4 * s), R(9 * s), P.b);
      for (const lx of [7, 17]) rect(x, R(lx * s), R(12 * s), 3, R(5 * s), P.b);
      ellipse(x, R(12 * s), R(9 * s), R(8.5 * s), R(5 * s), P.a);
      for (let i = 0; i < 8; i++) { px(x, R((6 + i * 1.6) * s), R(4 * s) + (i % 2), P.f); px(x, R((6 + i * 1.6) * s), R(5 * s), P.b); }
      ellipse(x, R(12 * s), R(12 * s), R(6 * s), R(2 * s), P.c);
      for (const lx of [5, 15]) rect(x, R(lx * s), R(12 * s), 3, R(5.5 * s), P.a);
      ellipse(x, R(21 * s), R(9 * s), R(4.5 * s), R(4 * s), P.a);
      disc(x, R(25.5 * s), R(10 * s), R(2 * s), P.d); px(x, R(25 * s), R(10 * s), OUT); px(x, R(26.5 * s), R(10 * s), OUT);
      line(x, R(23 * s), R(12 * s), R(25 * s), R(8.5 * s), '#f4ecd8'); px(x, R(25 * s), R(8 * s), W1);
      px(x, R(22 * s), R(7 * s), P.e); line(x, R(19 * s), R(5.5 * s), R(20 * s), R(3.5 * s), P.b);
    } },
    bat: { w: 24, h: 15, f(x, P, s) {
      const cx = R(12 * s), cy = R(7 * s);
      for (const sd of [-1, 1]) {
        for (let i = 0; i < R(9 * s); i++) { const yy = cy - 3 + Math.round(Math.sin((i / (9 * s)) * Math.PI) * -3 * s) + Math.floor(i / 3); vline(x, cx + sd * (2 + i), yy, cy + 2 + Math.floor(i / 4), P.b); }
        line(x, cx + sd * 2, cy - 3, cx + sd * R(11 * s), cy - R(1 * s), P.a);
        for (let k = 1; k <= 3; k++) line(x, cx + sd * R(3 * k * s), cy - 2, cx + sd * R(3 * k * s), cy + R(4 * s) - k, P.a);
      }
      ellipse(x, cx, cy + 1, R(2.6 * s), R(3.4 * s), P.a);
      px(x, cx - 2, cy - R(4 * s), P.a); px(x, cx + 2, cy - R(4 * s), P.a);
      px(x, cx - 1, cy, P.e); px(x, cx + 1, cy, P.e); px(x, cx, cy + 2, W1);
    } },
    spider: { w: 24, h: 15, f(x, P, s) {
      for (let i = 0; i < 4; i++) {
        const bx = R((12 + i * 1.3) * s), by = R(9 * s);
        line(x, bx, by, bx - R((6 - i) * s), R(4 * s) - i, P.b); line(x, bx - R((6 - i) * s), R(4 * s) - i, bx - R((8 - i) * s), R(14 * s), P.b);
        line(x, bx, by, bx + R((3 + i) * s), R(4.5 * s) - i, P.f); line(x, bx + R((3 + i) * s), R(4.5 * s) - i, bx + R((5 + i) * s), R(14 * s), P.f);
      }
      ellipse(x, R(8 * s), R(8 * s), R(5.6 * s), R(4.6 * s), P.a);
      ellipse(x, R(7 * s), R(6.6 * s), R(3 * s), R(2 * s), P.c);
      for (const [a, b] of [[6, 8], [9, 9], [8, 6]]) px(x, R(a * s), R(b * s), P.d);
      ellipse(x, R(15.5 * s), R(9 * s), R(3.6 * s), R(3 * s), P.a);
      for (const [a, b] of [[17, 8], [18, 8], [17.5, 7], [16.5, 7.5]]) px(x, R(a * s), R(b * s), P.e);
      px(x, R(19 * s), R(11 * s), W1);
    } },
    fungus: { w: 18, h: 21, f(x, P, s) {
      rect(x, R(5 * s), R(9 * s), R(8 * s), R(10 * s), '#e8dcc8'); vline(x, R(5 * s), R(9 * s), R(19 * s), '#c9bba3');
      rect(x, R(5 * s), R(19 * s), 3, 2, '#c9bba3'); rect(x, R(10 * s), R(19 * s), 3, 2, '#c9bba3');
      line(x, R(5 * s), R(12 * s), R(2 * s), R(15 * s), '#c9bba3'); line(x, R(13 * s), R(12 * s), R(16 * s), R(14 * s), '#c9bba3');
      px(x, R(9 * s), R(12 * s), OUT); px(x, R(12 * s), R(12 * s), OUT); hline(x, R(9 * s), R(12 * s), R(15 * s), shade(P.a, -0.5));
      ellipse(x, R(9 * s), R(6 * s), R(8.5 * s), R(5 * s), P.b); ellipse(x, R(9 * s), R(5 * s), R(8 * s), R(4.5 * s), P.a);
      for (const [a, b] of [[5, 4], [11, 3], [9, 7], [14, 6], [3, 7]]) disc(x, R(a * s), R(b * s), 1, P.c);
    } },
    wisp: { w: 16, h: 18, f(x, P, s) {
      const cx = R(8 * s);
      disc(x, cx, R(11 * s), R(5.5 * s), P.b); disc(x, cx, R(10.5 * s), R(4.5 * s), P.a); disc(x, cx, R(10 * s), R(2.6 * s), P.c);
      for (const [a, b, h] of [[-3, 6, 4], [0, 4, 6], [3, 6, 4]]) { const X = cx + R(a * s); for (let i = 0; i < R(h * s); i++) px(x, X + (i % 2), R(b * s) - i + 2, i < 2 ? P.a : P.c); }
      px(x, cx - 2, R(10 * s), OUT); px(x, cx + 2, R(10 * s), OUT); px(x, cx + 1, R(10 * s), OUT);
      px(x, cx, R(12.5 * s), OUT);
    } },
    ghost: { w: 20, h: 26, f(x, P, s) {
      const cx = R(10 * s);
      ellipse(x, cx, R(9 * s), R(6.5 * s), R(7 * s), P.a);
      rect(x, cx - R(6.5 * s), R(9 * s), R(13 * s) + 1, R(10 * s), P.a);
      for (let i = 0; i < 5; i++) { const X = cx - R(6.5 * s) + R(i * 2.7 * s); rect(x, X, R(19 * s), R(2 * s), R((i % 2 ? 4 : 6) * s), P.a); }
      vline(x, cx - R(6.5 * s), R(9 * s), R(22 * s), P.b); ellipse(x, cx - 1, R(6 * s), R(3 * s), R(2 * s), P.c);
      rect(x, cx + 1, R(8 * s), 2, 3, P.e); rect(x, cx + R(4 * s), R(8 * s), 2, 3, P.e);
      ellipse(x, cx + R(2.5 * s), R(13 * s), R(1.5 * s), R(2 * s), OUT);
      line(x, cx + R(5 * s), R(13 * s), cx + R(9 * s), R(11 * s), P.a); line(x, cx + R(5 * s), R(14 * s), cx + R(9 * s), R(12 * s), P.b);
    } },
    treant: { w: 34, h: 42, f(x, P, s) {
      const cx = R(17 * s);
      rect(x, cx - R(6 * s), R(16 * s), R(12 * s), R(20 * s), P.a);
      for (let i = 0; i < 5; i++) vline(x, cx - R(5 * s) + R(i * 2.6 * s), R(17 * s), R(35 * s), P.b);
      for (const sd of [-1, 1]) { rect(x, cx + sd * R(2 * s) - 2, R(36 * s), 5, R(5 * s), P.b); line(x, cx + sd * R(2 * s), R(40 * s), cx + sd * R(6 * s), R(41 * s), P.b); }
      tline(x, cx - R(6 * s), R(19 * s), cx - R(13 * s), R(28 * s), P.a, 3); tline(x, cx + R(6 * s), R(19 * s), cx + R(14 * s), R(24 * s), P.a, 3);
      line(x, cx + R(14 * s), R(24 * s), cx + R(16 * s), R(21 * s), P.b); line(x, cx - R(13 * s), R(28 * s), cx - R(15 * s), R(31 * s), P.b);
      disc(x, cx, R(10 * s), R(10 * s), P.d); disc(x, cx - R(7 * s), R(13 * s), R(6 * s), P.d); disc(x, cx + R(7 * s), R(12 * s), R(6 * s), P.d);
      disc(x, cx - R(2 * s), R(7 * s), R(6 * s), shade(P.d, 0.2)); for (const [a, b] of [[-6, 6], [3, 4], [7, 10], [-3, 12], [0, 2]]) px(x, cx + R(a * s), R(b * s), shade(P.d, 0.45));
      rect(x, cx, R(21 * s), 3, 2, P.e); rect(x, cx + R(4 * s), R(21 * s), 3, 2, P.e);
      hline(x, cx, cx + R(6 * s), R(27 * s), P.f);
    } },
    owlbear: { w: 30, h: 30, f(x, P, s) {
      for (const lx of [8, 18]) rect(x, R(lx * s), R(22 * s), 4, R(7 * s), P.b);
      ellipse(x, R(13 * s), R(18 * s), R(10 * s), R(8 * s), P.a);
      ellipse(x, R(15 * s), R(20 * s), R(6 * s), R(5 * s), P.c);
      for (let i = 0; i < 6; i++) hline(x, R((10 + i) * s), R((12 + i) * s), R((16 + i * 1.2) * s), P.b);
      tline(x, 19 * s, 16 * s, 26 * s, 22 * s, P.a, 3); for (let i = 0; i < 3; i++) px(x, R(26 * s) + i - 1, R(25 * s), '#f4ecd8');
      ellipse(x, R(19 * s), R(8 * s), R(6.5 * s), R(6 * s), P.d);
      line(x, R(14 * s), R(3 * s), R(15 * s), 0, P.d); line(x, R(23 * s), R(3 * s), R(24 * s), 0, P.d);
      for (const ex of [17, 22]) { disc(x, R(ex * s), R(7 * s), R(2 * s), '#f4ecd8'); px(x, R(ex * s) + 1, R(7 * s), OUT); px(x, R(ex * s), R(7 * s), P.e); }
      rect(x, R(19.5 * s), R(9 * s), 3, R(3 * s), '#feae34'); px(x, R(20 * s) + 2, R(12 * s), '#c9862e');
    } },
    harpy: { w: 26, h: 26, f(x, P, s) {
      const cx = R(13 * s);
      for (let i = 0; i < R(10 * s); i++) { vline(x, cx - 2 - i, R(6 * s) + Math.floor(i * 0.6), R(14 * s) + Math.floor(i * 0.3), P.b); }
      for (let i = 0; i < R(8 * s); i++) { vline(x, cx + 3 + i, R(7 * s) + Math.floor(i * 0.7), R(13 * s), P.a); }
      rect(x, cx - 2, R(9 * s), 6, R(8 * s), P.c); rect(x, cx - 2, R(9 * s), 6, 3, P.d);
      rect(x, cx - 2, R(17 * s), 6, R(4 * s), P.a);
      for (const lx of [-1, 2]) { vline(x, cx + lx, R(21 * s), R(24 * s), '#feae34'); hline(x, cx + lx - 1, cx + lx + 2, R(25 * s), '#feae34'); }
      disc(x, cx + 1, R(5 * s), R(3 * s), '#e8b48a'); rect(x, cx - 3, R(1 * s), 8, R(4 * s), P.d); vline(x, cx - 3, R(3 * s), R(10 * s), P.d);
      px(x, cx + 3, R(5 * s), P.e); px(x, cx + 2, R(7 * s), '#a22633');
    } },
    golem: { w: 30, h: 34, f(x, P, s, v) {
      const cx = R(15 * s);
      for (const sd of [-1, 1]) rect(x, cx + sd * R(5 * s) - 3, R(25 * s), 6, R(8 * s), P.b);
      rect(x, cx - R(9 * s), R(11 * s), R(18 * s), R(15 * s), P.a);
      hline(x, cx - R(9 * s), cx + R(9 * s), R(11 * s), P.c); hline(x, cx - R(9 * s), cx + R(9 * s), R(18 * s), P.b);
      vline(x, cx - R(2 * s), R(11 * s), R(25 * s), P.b);
      for (const sd of [-1, 1]) { rect(x, cx + sd * R(12 * s) - 3, R(12 * s), 6, R(14 * s), P.a); rect(x, cx + sd * R(12 * s) - 4, R(24 * s), 8, R(5 * s), P.b); hline(x, cx + sd * R(12 * s) - 3, cx + sd * R(12 * s) + 2, R(12 * s), P.c); }
      rect(x, cx - R(5 * s), R(2 * s), R(10 * s), R(9 * s), P.a); hline(x, cx - R(5 * s), cx + R(5 * s), R(2 * s), P.c);
      rect(x, cx - 1, R(5 * s), 3, 2, P.e); rect(x, cx + R(3 * s), R(5 * s), 2, 2, P.e);
      disc(x, cx, R(16 * s), R(2.4 * s), P.d); px(x, cx - 1, R(15 * s), W1);
      if (v.crystal) for (const [a, b] of [[-8, 9], [7, 8], [-3, 0]]) { line(x, cx + R(a * s), R(b * s) + 3, cx + R(a * s) + 1, R(b * s) - 2, P.d); px(x, cx + R(a * s) + 1, R(b * s) - 2, W1); }
    } },
    elemental: { w: 26, h: 32, f(x, P, s) {
      const cx = R(13 * s);
      for (let i = 0; i < R(30 * s); i++) { const w = R((3 + Math.sin(i / (3 * s)) * 1.5 + (i / (30 * s)) * 6) * s); hline(x, cx - w + R(Math.sin(i / (2.2 * s)) * 2 * s), cx + w + R(Math.sin(i / (2.2 * s)) * 2 * s), R(31 * s) - i, i % 4 === 0 ? P.c : P.a); }
      disc(x, cx, R(8 * s), R(6 * s), P.a); disc(x, cx - 1, R(7 * s), R(3 * s), P.c);
      for (const sd of [-1, 1]) { tline(x, cx + sd * R(5 * s), R(12 * s), cx + sd * R(11 * s), R(16 * s), P.b, 3); disc(x, cx + sd * R(11 * s), R(17 * s), R(2.5 * s), P.a); }
      rect(x, cx + 1, R(7 * s), 2, 2, P.e); rect(x, cx + R(4 * s), R(7 * s), 2, 2, P.e);
      for (const [a, b] of [[-7, 20], [6, 25], [-4, 28], [8, 14]]) px(x, cx + R(a * s), R(b * s), P.d);
    } },
    troll: { w: 26, h: 36, f(x, P, s) {
      const cx = R(13 * s);
      for (const sd of [-1, 1]) rect(x, cx + sd * R(4 * s) - 2, R(26 * s), 5, R(9 * s), P.b);
      ellipse(x, cx, R(19 * s), R(7 * s), R(9 * s), P.a); ellipse(x, cx + 1, R(21 * s), R(4.5 * s), R(5 * s), P.c);
      rect(x, cx - R(5 * s), R(24 * s), R(10 * s), R(4 * s), '#6b4527');
      tline(x, cx - R(6 * s), R(13 * s), cx - R(9 * s), R(30 * s), P.a, 3); tline(x, cx + R(6 * s), R(13 * s), cx + R(10 * s), R(29 * s), P.a, 3);
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) px(x, cx + sd * R(10 * s) + i - 1, R(31 * s), '#f4ecd8');
      ellipse(x, cx + R(2 * s), R(7 * s), R(5 * s), R(5 * s), P.a);
      rect(x, cx + R(5 * s), R(7 * s), R(3 * s), R(3 * s), P.b);
      px(x, cx + R(3 * s), R(6 * s), P.e); px(x, cx + R(6 * s), R(5.5 * s), P.e);
      px(x, cx + R(4 * s), R(10 * s), W1); px(x, cx + R(6 * s), R(10 * s), W1);
      for (let i = 0; i < 4; i++) px(x, cx - R(3 * s) + i * 2, R(2 * s) + (i % 2), P.d);
    } },
    yeti: { w: 28, h: 34, f(x, P, s) {
      const cx = R(14 * s);
      for (const sd of [-1, 1]) rect(x, cx + sd * R(5 * s) - 3, R(25 * s), 6, R(8 * s), P.b);
      ellipse(x, cx, R(18 * s), R(9 * s), R(9 * s), P.a);
      for (let i = 0; i < 10; i++) px(x, cx - R(8 * s) + R(i * 1.7 * s), R(10 * s) + (i % 3), P.c);
      tline(x, cx - R(8 * s), R(14 * s), cx - R(12 * s), R(27 * s), P.a, 4); tline(x, cx + R(8 * s), R(14 * s), cx + R(12 * s), R(26 * s), P.a, 4);
      ellipse(x, cx + R(2 * s), R(8 * s), R(6 * s), R(5.5 * s), P.a);
      ellipse(x, cx + R(4 * s), R(9 * s), R(3.5 * s), R(3 * s), P.d);
      px(x, cx + R(3 * s), R(8 * s), OUT); px(x, cx + R(6 * s), R(8 * s), OUT); hline(x, cx + R(3 * s), cx + R(6 * s), R(11 * s), OUT); px(x, cx + R(4 * s), R(10.5 * s), W1);
      line(x, cx - R(3 * s), R(3 * s), cx - R(5 * s), 0, '#f4ecd8'); line(x, cx + R(6 * s), R(3 * s), cx + R(8 * s), 0, '#f4ecd8');
    } },
    worm: { w: 32, h: 28, f(x, P, s) {
      for (let i = 0; i < 7; i++) { const t = i / 6; const X = R((4 + t * 20) * s), Y = R((24 - Math.sin(t * Math.PI * 0.9) * 16) * s); disc(x, X, Y, R((4.5 - t * 0.6) * s), i % 2 ? P.a : P.b); hline(x, X - R(2 * s), X + R(2 * s), Y - R(3 * s), P.c); }
      const hx = R(24 * s), hy = R(9 * s);
      disc(x, hx, hy, R(5 * s), P.a); disc(x, hx + R(2 * s), hy, R(3.4 * s), P.d); disc(x, hx + R(2.5 * s), hy, R(2 * s), OUT);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; px(x, hx + R(2.5 * s) + R(Math.cos(a) * 2.6 * s), hy + R(Math.sin(a) * 2.6 * s), W1); }
      hline(x, R(1 * s), R(12 * s), R(27 * s), P.f);
    } },
    eye: { w: 26, h: 26, f(x, P, s) {
      const cx = R(13 * s), cy = R(12 * s);
      for (let i = 0; i < 5; i++) { const a = Math.PI * (0.15 + i * 0.17); const x1 = cx - R(Math.cos(a) * 11 * s), y1 = cy - R(Math.sin(a) * 11 * s); line(x, cx, cy, x1, y1, P.b); disc(x, x1, y1, 1, P.d); px(x, x1, y1, OUT); }
      for (let i = 0; i < 3; i++) line(x, cx - R((3 - i * 3) * s), cy + R(7 * s), cx - R((4 - i * 4) * s), R(25 * s), P.b);
      disc(x, cx, cy, R(8 * s), P.a); disc(x, cx - 1, cy - 1, R(6.5 * s), P.c);
      disc(x, cx + R(2.5 * s), cy, R(4 * s), P.d); disc(x, cx + R(3 * s), cy, R(2 * s), OUT); px(x, cx + R(2 * s), cy - 2, W1);
      hline(x, cx - R(7 * s), cx + R(7 * s), cy - R(7 * s), P.b);
    } },
    abomination: { w: 36, h: 36, f(x, P, s) {
      const cx = R(17 * s);
      for (const lx of [-7, -2, 4, 9]) rect(x, cx + R(lx * s), R(27 * s), 4, R(8 * s), P.b);
      disc(x, cx, R(20 * s), R(12 * s), P.a); disc(x, cx - R(4 * s), R(15 * s), R(7 * s), P.a); disc(x, cx + R(6 * s), R(13 * s), R(6 * s), P.a);
      for (const [a, b, r] of [[-5, 14, 3], [4, 11, 2], [7, 20, 3], [-2, 23, 2]]) { disc(x, cx + R(a * s), R(b * s), R(r * s), '#f4ecd8'); disc(x, cx + R(a * s) + 1, R(b * s), Math.max(1, R(r * 0.5 * s)), P.d); }
      ellipse(x, cx + R(2 * s), R(27 * s), R(5 * s), R(2 * s), OUT); for (let i = 0; i < 5; i++) px(x, cx - R(2 * s) + i * R(2 * s), R(26 * s), W1);
      tline(x, cx + R(10 * s), R(16 * s), cx + R(17 * s), R(10 * s), P.b, 3); tline(x, cx - R(10 * s), R(18 * s), cx - R(16 * s), R(26 * s), P.b, 3);
      for (const [a, b] of [[-9, 10], [0, 8], [10, 24], [-11, 22]]) px(x, cx + R(a * s), R(b * s), P.c);
    } },
    crocodile: { w: 36, h: 15, f(x, P, s) {
      line(x, 1, R(9 * s), R(9 * s), R(8 * s), P.a); line(x, 1, R(10 * s), R(9 * s), R(10 * s), P.b);
      ellipse(x, R(16 * s), R(9 * s), R(8 * s), R(3.6 * s), P.a);
      for (let i = 0; i < 8; i++) px(x, R((9 + i * 2) * s), R(5.5 * s), P.c);
      ellipse(x, R(16 * s), R(11 * s), R(6 * s), R(1.5 * s), P.d);
      for (const lx of [10, 20]) rect(x, R(lx * s), R(11 * s), 3, R(3 * s), P.b);
      rect(x, R(23 * s), R(6.5 * s), R(12 * s), R(2.2 * s), P.a); rect(x, R(23 * s), R(9 * s), R(11 * s), R(2 * s), P.b);
      for (let i = 0; i < 5; i++) { px(x, R((25 + i * 2) * s), R(8.8 * s), W1); px(x, R((26 + i * 2) * s), R(9.2 * s), W1); }
      px(x, R(25 * s), R(5.8 * s), P.e); px(x, R(26 * s), R(5.8 * s), OUT);
    } },
    salamander: { w: 28, h: 16, f(x, P, s) {
      line(x, 1, R(7 * s), R(7 * s), R(9 * s), P.a); line(x, 2, R(8 * s), R(7 * s), R(10 * s), P.b);
      ellipse(x, R(13 * s), R(10 * s), R(7 * s), R(3 * s), P.a);
      for (const lx of [8, 16]) { line(x, R(lx * s), R(11 * s), R((lx - 2) * s), R(15 * s), P.b); line(x, R((lx + 2) * s), R(11 * s), R((lx + 4) * s), R(15 * s), P.b); }
      ellipse(x, R(21.5 * s), R(8.5 * s), R(4.5 * s), R(2.8 * s), P.a);
      px(x, R(22 * s), R(7.4 * s), P.e); hline(x, R(23 * s), R(26 * s), R(10 * s), P.b);
      for (let i = 0; i < 7; i++) { const X = R((7 + i * 2.4) * s), h = 2 + (i % 2) * 2; vline(x, X, R(7 * s) - h, R(7 * s), i % 2 ? P.d : P.e); }
    } },
    griffin: { w: 34, h: 30, f(x, P, s) {
      tline(x, 2 * s, 12 * s, 8 * s, 17 * s, P.a, 2); disc(x, R(2 * s), R(12 * s), 2, P.b);
      for (const lx of [9, 19]) rect(x, R(lx * s), R(20 * s), 3, R(8 * s), P.b);
      ellipse(x, R(15 * s), R(18 * s), R(9 * s), R(5 * s), P.a);
      for (const lx of [7, 17]) rect(x, R(lx * s), R(20 * s), 3, R(9 * s), P.a);
      for (let i = 0; i < R(14 * s); i++) vline(x, R(12 * s) - Math.floor(i * 0.3), R(3 * s) + Math.floor(i * 0.7), R(15 * s), i % 3 ? P.d : shade(P.d, -0.25));
      ellipse(x, R(24 * s), R(11 * s), R(4.5 * s), R(5 * s), P.c);
      disc(x, R(26 * s), R(7 * s), R(3.5 * s), P.c);
      rect(x, R(29 * s), R(6.5 * s), R(3.5 * s), 2, '#feae34'); px(x, R(32 * s), R(8.5 * s), '#c9862e');
      px(x, R(27 * s), R(6 * s), OUT); line(x, R(24 * s), R(3.5 * s), R(25 * s), R(1 * s), P.c);
    } },
    fairy: { w: 16, h: 16, f(x, P, s) {
      const cx = R(8 * s);
      for (const sd of [-1, 1]) { ellipse(x, cx + sd * R(4 * s), R(6 * s), R(3 * s), R(4 * s), P.c); ellipse(x, cx + sd * R(3.5 * s), R(10 * s), R(2 * s), R(2.6 * s), P.c); }
      rect(x, cx - 1, R(8 * s), 3, R(5 * s), P.a); vline(x, cx - 1, R(13 * s), R(15 * s), '#f6cfa8'); vline(x, cx + 1, R(13 * s), R(15 * s), '#f6cfa8');
      disc(x, cx, R(6 * s), 2, '#f6cfa8'); rect(x, cx - 2, R(3 * s), 5, 2, P.d); px(x, cx + 1, R(6 * s), P.e);
    } },
    dragon: { w: 66, h: 48, f(x, P, s) {
      // cauda e asa de trás
      for (let i = 0; i < 16; i++) disc(x, R((3 + i * 1.1) * s), R((34 - Math.sin(i / 5) * 6) * s), R((1.2 + i * 0.12) * s), i % 3 ? P.a : P.b);
      for (let i = 0; i < R(22 * s); i++) vline(x, R(20 * s) + i, R(4 * s) + Math.floor(i * 0.5), R(22 * s) - Math.floor(i * 0.2), i % 4 ? P.d : shade(P.d, -0.3));
      for (const lx of [22, 40]) { rect(x, R(lx * s), R(32 * s), 5, R(12 * s), P.b); hline(x, R(lx * s) - 1, R(lx * s) + 6, R(44 * s), '#f4ecd8'); }
      ellipse(x, R(32 * s), R(30 * s), R(14 * s), R(9 * s), P.a);
      ellipse(x, R(33 * s), R(34 * s), R(11 * s), R(4.5 * s), P.c);
      for (let i = 0; i < 6; i++) hline(x, R((26 + i * 2) * s), R((28 + i * 2) * s), R((32 + i) * s), shade(P.c, -0.15));
      for (const lx of [18, 36]) { rect(x, R(lx * s), R(33 * s), 6, R(12 * s), P.a); for (let k = 0; k < 3; k++) px(x, R(lx * s) + k * 2, R(45 * s), '#f4ecd8'); }
      // pescoço e cabeça
      for (let i = 0; i < 10; i++) disc(x, R((42 + i * 1.3) * s), R((26 - i * 1.6) * s), R(4.2 * s), P.a);
      for (let i = 0; i < 6; i++) vline(x, R((40 + i * 2.4) * s), R((19 - i * 1.6) * s) - 3, R((19 - i * 1.6) * s), P.e);
      ellipse(x, R(56 * s), R(9 * s), R(6 * s), R(4.5 * s), P.a);
      rect(x, R(58 * s), R(8 * s), R(7 * s), R(3 * s), P.a); rect(x, R(58 * s), R(11 * s), R(6 * s), R(2 * s), P.b);
      for (let i = 0; i < 3; i++) px(x, R((59 + i * 2) * s), R(11 * s), W1);
      line(x, R(53 * s), R(5 * s), R(49 * s), 0, '#f4ecd8'); line(x, R(55 * s), R(5 * s), R(53 * s), 0, '#f4ecd8');
      rect(x, R(57 * s), R(7 * s), 2, 2, P.e); px(x, R(64 * s), R(8 * s), OUT);
      // asa da frente
      for (let i = 0; i < R(26 * s); i++) vline(x, R(26 * s) + i, R(2 * s) + Math.floor(i * 0.35), R(24 * s) - Math.floor(i * 0.25), i % 5 ? P.d : shade(P.d, -0.35));
      line(x, R(26 * s), R(24 * s), R(30 * s), R(2 * s), P.b); line(x, R(30 * s), R(2 * s), R(52 * s), R(8 * s), P.b);
    } },
    voidking: { w: 50, h: 58, f(x, P, s) {
      const cx = R(25 * s);
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.33; tline(x, cx, R(22 * s), cx + R(Math.cos(a) * 24 * s), R(22 * s) + R(Math.sin(a) * 20 * s) + R(20 * s), P.b, 2); }
      for (let y = 0; y < R(36 * s); y++) { const w = R((7 + y * 0.42) * s); hline(x, cx - w, cx + w, R(20 * s) + y, y % 7 === 0 ? P.c : P.a); }
      for (let i = 0; i < 7; i++) { const X = cx - R(20 * s) + R(i * 6.6 * s); rect(x, X, R(54 * s), R(3 * s), R(4 * s), P.a); }
      vline(x, cx, R(22 * s), R(55 * s), P.d); vline(x, cx + 1, R(22 * s), R(55 * s), P.d);
      disc(x, cx, R(14 * s), R(7 * s), P.f); disc(x, cx, R(15 * s), R(5.5 * s), '#05030a');
      rect(x, cx - R(3 * s), R(13 * s), 3, 2, P.e); rect(x, cx + R(2 * s), R(13 * s), 3, 2, P.e);
      for (let i = 0; i < 5; i++) { const X = cx - R(8 * s) + R(i * 4 * s); line(x, X, R(8 * s), X + (i - 2), R((2 - (i % 2) * 2) * s), P.d); }
      hline(x, cx - R(8 * s), cx + R(8 * s), R(8 * s), P.d);
      for (const sd of [-1, 1]) { tline(x, cx + sd * R(9 * s), R(24 * s), cx + sd * R(19 * s), R(36 * s), P.a, 4); disc(x, cx + sd * R(19 * s), R(37 * s), R(3 * s), P.d); }
    } },
  };
  // sprite de corpo procedural (cacheado), contornado
  function body(art, palIn, s, v) {
    s = s || 1; v = v || {};
    const key = art + JSON.stringify(palIn) + s + JSON.stringify(v);
    if (cache[key]) return cache[key];
    const pl = plans[art] || plans.slime, P = pal(palIn || {});
    const { c, x } = mkCanvas(Math.ceil(pl.w * s) + 2, Math.ceil(pl.h * s) + 2, 1);
    x.save(); x.translate(1, 1); pl.f(x, P, s, v); x.restore();
    const out = outlineCanvas(c, OUT);
    cache[key] = out;
    return out;
  }
  // humanoide: quadro de perfil (olhando para a direita) da folha de personagem
  function human(look, s) {
    const key = 'H' + JSON.stringify(look) + (s || 1);
    if (cache[key]) return cache[key];
    const sh = G.R.Chars.sheet(look);
    const k = s || 1;
    const { c, x } = mkCanvas(16 * k, 24 * k);
    x.imageSmoothingEnabled = false;
    x.drawImage(sh, 0, 48, 16, 24, 0, 0, 16 * k, 24 * k);
    cache[key] = c;
    return c;
  }
  // sprite de batalha de uma definição de monstro
  function get(def) {
    if (def.look) return human(def.look, def.scale || 1);
    return body(def.art, def.pal, def.s || 1, def.v);
  }
  // sprite reduzido para o mapa (no máx. ~26 px de altura)
  function mini(def) {
    const key = 'M' + (def.id || def.n);
    if (cache[key]) return cache[key];
    const src = def.look ? human(def.look, 1) : body(def.art, def.pal, 1, def.v);
    let out = src;
    if (src.height > 28) {
      const k = 28 / src.height;
      const { c, x } = mkCanvas(Math.max(8, Math.round(src.width * k)), 28);
      x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height);
      out = c;
    }
    cache[key] = out;
    return out;
  }
  // o mesmo desenho virado para a esquerda. É pedido a cada quadro: sem guardar, cada monstro virado criava 60 desenhos por segundo
  let virados = new WeakMap();
  function virado(cv) { let o = virados.get(cv); if (!o) { o = flipH(cv); virados.set(cv, o); } return o; }
  const white = {};
  G.R.aoPerder(() => { for (const k in cache) delete cache[k]; for (const k in white) delete white[k]; virados = new WeakMap(); });
  function flash(cv) { const k = cv; if (white[k.__id]) return white[k.__id]; k.__id = k.__id || uid('w'); const w = G.R.silhouette(cv, '#ffffff'); white[k.__id] = w; return w; }
  return { body, human, get, mini, flash, plans, flipH: virado };
})();
G.R.Mon = Mon;

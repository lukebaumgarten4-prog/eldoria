// =====================================================================
//  ELDORIA · base gráfica — paleta, canvases, primitivas de pixel, contorno
// =====================================================================
const PAL = {
  night: '#0f0b14', ink: '#1a1423', ink2: '#262b44', ink3: '#2d2140',
  white: '#ffffff', paper: '#f4ecd8', parch: '#e8d5a9', parch2: '#c9a86a', parch3: '#8f6c3a', parch4: '#5c4326',
  g0: '#193c3e', g1: '#265c42', g2: '#3e8948', g3: '#63c74d', g4: '#a8e05f',
  b0: '#3e2731', b1: '#733e39', b2: '#8f563b', b3: '#b86f50', b4: '#e4a672', b5: '#ead4aa',
  s0: '#181425', s1: '#262b44', s2: '#3a4466', s3: '#5a6988', s4: '#8b9bb4', s5: '#c0cbdc', s6: '#e6ecf5',
  w0: '#124e89', w1: '#0099db', w2: '#2ce8f5', w3: '#c7f6ff',
  r0: '#6b1d2a', r1: '#a22633', r2: '#e43b44', o1: '#f77622', o2: '#feae34', y1: '#fee761', y2: '#fff6c2',
  p0: '#2b1636', p1: '#3b1f52', p2: '#68386c', p3: '#8a4bd1', p4: '#b55088', p5: '#d68ee8',
  t1: '#2a8f8a', t2: '#5fd3c7',
  sk1: '#f6cfa8', sk2: '#e8a77e', sk3: '#c0805a', sk4: '#8a5638', sk5: '#5e3a28',
  bone: '#e8e0c8', bone2: '#b9ad8c',
};
G.PAL = PAL;

// Quando a placa de vídeo reinicia (o notebook acorda, o driver se atualiza), o navegador apaga todos os desenhos
// guardados. Cada módulo registra aqui como esvaziar os seus, e o laço principal refaz tudo no quadro seguinte.
// O Safari apaga sem avisar: as provas são desenhos que nunca mudam (as letras, o chão do mapa). Se um deles sumiu, refaz tudo.
const perda = { houve: false, vez: 0, limpa: [], provas: [], cega: false, avisa: () => { perda.houve = true; } };
const perdeu = (x) => !!(x && x.isContextLost && x.isContextLost());
// No computador, o Firefox desenha um canvas pela placa de vídeo de um jeito tão pesado que só o inventário aberto ocupava 60% de uma placa
// comum; depois de um tempo a placa travava e a janela inteira apagava. Na memória comum o jogo fica idêntico, roda na mesma velocidade e a
// placa quase descansa. Só em telas gigantes (mais que 2560 × 1600) a placa ainda compensa
const MODO = (() => { const ua = navigator.userAgent, d = window.devicePixelRatio || 1; return /Firefox\/\d/.test(ua) && !/Android|Mobile|Tablet/.test(ua) && screen.width * screen.height * d * d < 4.2e6 ? { willReadFrequently: true } : undefined; })();
// lido: o rascunho que vai ganhar contorno. Ler de volta um desenho feito na placa de vídeo para tudo por dezenas de milésimos, e
// entrar num mapa novo pede dezenas de leituras; na memória comum a leitura é instantânea
function mkCanvas(w, h, lido) {
  const c = document.createElement('canvas'), vez = perda.vez;
  c.width = w; c.height = h; c.addEventListener('contextrestored', () => { if (vez === perda.vez) perda.avisa(); }); // os que já foram trocados não contam
  const x = c.getContext('2d', lido ? { willReadFrequently: true } : MODO);
  if (!x) { perda.avisa(); throw new Error('o navegador ficou sem memória para os desenhos'); } // o quadro seguinte solta os antigos e refaz só o que está na tela
  x.imageSmoothingEnabled = false;
  return { c, x };
}
// cor -> [r,g,b]
const _rgbCache = {};
function hexRgb(h) {
  if (_rgbCache[h]) return _rgbCache[h];
  let s = h.replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  const v = [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  _rgbCache[h] = v;
  return v;
}
function rgbHex(r, g, b) { return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function shade(h, amt) { // amt -1..1 (escurece/clareia)
  const [r, g, b] = hexRgb(h);
  if (amt >= 0) return rgbHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
  return rgbHex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
}
function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
function rgba(h, a) { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; }

// primitivas (ctx, coordenadas inteiras)
function px(x, X, Y, col) { x.fillStyle = col; x.fillRect(X, Y, 1, 1); }
function rect(x, X, Y, W, H, col) { x.fillStyle = col; x.fillRect(X, Y, W, H); }
function hline(x, X1, X2, Y, col) { x.fillStyle = col; x.fillRect(Math.min(X1, X2), Y, Math.abs(X2 - X1) + 1, 1); }
function vline(x, X, Y1, Y2, col) { x.fillStyle = col; x.fillRect(X, Math.min(Y1, Y2), 1, Math.abs(Y2 - Y1) + 1); }
function disc(x, cx, cy, r, col) { // círculo cheio pixelado
  x.fillStyle = col;
  for (let yy = -r; yy <= r; yy++) {
    const w = Math.floor(Math.sqrt(r * r - yy * yy + r * 0.8));
    x.fillRect(Math.round(cx - w), Math.round(cy + yy), w * 2 + 1, 1);
  }
}
function ellipse(x, cx, cy, rx, ry, col) {
  x.fillStyle = col;
  for (let yy = -ry; yy <= ry; yy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (yy * yy) / (ry * ry + 0.5))));
    x.fillRect(Math.round(cx - w), Math.round(cy + yy), w * 2 + 1, 1);
  }
}
function line(x, x0, y0, x1, y1, col) {
  x.fillStyle = col;
  let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
  for (let i = 0; i < 400; i++) {
    x.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}
// pinta a partir de um mapa de caracteres: rows = ['..aa..'], cores = {a:'#fff'}
function pmap(x, X, Y, rows, cols) {
  for (let j = 0; j < rows.length; j++) {
    const r = rows[j];
    for (let i = 0; i < r.length; i++) {
      const ch = r[i];
      if (ch === '.' || ch === ' ') continue;
      const col = cols[ch];
      if (col) { x.fillStyle = col; x.fillRect(X + i, Y + j, 1, 1); }
    }
  }
}
// contorno de 1px em volta dos pixels opacos (estilo sprite clássico)
function outlineCanvas(src, col, diag) {
  const w = src.width, h = src.height;
  const sx = src.getContext('2d');
  const id = sx.getImageData(0, 0, w, h), d = id.data;
  const out = mkCanvas(w, h);
  const od = out.x.createImageData(w, h), o = od.data;
  const [r, g, b] = hexRgb(col);
  const A = (X, Y) => (X < 0 || Y < 0 || X >= w || Y >= h ? 0 : d[(Y * w + X) * 4 + 3]);
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
    const i = (Y * w + X) * 4;
    if (d[i + 3] > 0) { o[i] = d[i]; o[i + 1] = d[i + 1]; o[i + 2] = d[i + 2]; o[i + 3] = d[i + 3]; continue; }
    if (A(X - 1, Y) || A(X + 1, Y) || A(X, Y - 1) || A(X, Y + 1) || (diag && (A(X - 1, Y - 1) || A(X + 1, Y - 1) || A(X - 1, Y + 1) || A(X + 1, Y + 1)))) {
      o[i] = r; o[i + 1] = g; o[i + 2] = b; o[i + 3] = 255;
    }
  }
  out.x.putImageData(od, 0, 0);
  return out.c;
}
function flipH(src) {
  const o = mkCanvas(src.width, src.height);
  o.x.translate(src.width, 0); o.x.scale(-1, 1); o.x.drawImage(src, 0, 0);
  return o.c;
}
function silhouette(src, col) {
  const o = mkCanvas(src.width, src.height);
  o.x.drawImage(src, 0, 0);
  o.x.globalCompositeOperation = 'source-in';
  o.x.fillStyle = col; o.x.fillRect(0, 0, src.width, src.height);
  return o.c;
}
function scaleCanvas(src, k) {
  const o = mkCanvas(src.width * k, src.height * k);
  o.x.drawImage(src, 0, 0, src.width * k, src.height * k);
  return o.c;
}
const aoPerder = (f) => perda.limpa.push(f);
// de trás para a frente: primeiro cada módulo devolve a memória dos seus desenhos, e só no fim as letras são feitas de novo
function refazDesenhos() {
  if (!perda.houve) return false;
  perda.houve = false; perda.vez++; let erro = null;
  for (const f of perda.limpa.slice().reverse()) try { f(); } catch (e) { erro = e; }
  if (erro) throw erro;
  return true;
}
function sumiu() {
  if (perda.cega) return false;
  for (const prova of perda.provas) {
    const q = prova(); if (!q) continue;
    let d; try { d = q[0].getContext('2d').getImageData(q[1], q[2], q[3], q[4]).data; } catch (e) { perda.cega = true; return false; }
    if (!d.some((v, i) => i % 4 === 3 && v)) return true;
  }
  return false;
}
Object.assign(G.R, { MODO, perda, perdeu, aoPerder, refazDesenhos, sumiu, mkCanvas, hexRgb, rgbHex, shade, mix, rgba, px, rect, hline, vline, disc, ellipse, line, pmap, outlineCanvas, flipH, silhouette, scaleCanvas });

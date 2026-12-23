// =====================================================================
//  ELDORIA · peças das telas de celular: direcional, botões redondos,
//  janelas que ocupam a tela, linhas de lista grandes, barra de abas e a
//  folha que sobe de baixo com os detalhes e as ações de um item.
//  Tudo em pontos da interface; só é usado quando G.Cel.on.
// =====================================================================
const Kit = (() => {
  const U = G.UI, Cel = G.Cel, C = U.C, { mkCanvas, disc } = G.R;
  let bolas = {};
  G.R.aoPerder(() => { bolas = {}; });
  const deitado = () => U.W > U.H;

  // ------------------------------------------------------------ formas redondas
  // camadas: [[raio, cor, dy], ...], da maior para a menor
  function bola(x, y, camadas, a) {
    const k = camadas.join(), R = camadas[0][0];
    let c = bolas[k];
    if (!c) { const n = mkCanvas(R * 2 + 1, R * 2 + 1); for (const [r, cor, dy] of camadas) disc(n.x, R, R + (dy || 0), r, cor); c = bolas[k] = n.c; }
    const f = () => U.img(c, 0, 0, c.width, c.height, x - R, y - R);
    if (a != null && a < 1) U.alpha(a, f); else f();
  }
  const CORES = { // borda, meio, brilho e texto de cada tipo de botão redondo
    acao: ['#c98a2a', '#7a4f1c', '#8f6026', '#fff3cf'], luta: ['#d2494f', '#7a1f2a', '#94283a', '#ffe3dc'], nada: ['#4b4159', '#262031', '#2d2639', '#7d738c'],
  };
  // botão redondo da exploração. tecla: que tecla do computador ele aperta
  function redondo(o) {
    const c = CORES[o.vivo ? o.cor : 'nada'], p = Cel.preso(o.k), a = o.a == null ? 1 : o.a, d = p ? 1 : 0;
    bola(o.x, o.y + (p ? 0 : 2), [[o.r, '#0b0810']], a * 0.8);
    bola(o.x, o.y + d, [[o.r, '#0f0b14'], [o.r - 1, c[0]], [o.r - 3, c[1]], [o.r - 5, p ? c[1] : c[2], -1]], a);
    const h = o.r >= 22 ? 21 : 12, y = o.y + d - Math.floor(h / 2);
    if (o.ic) G.Icons.draw(o.ic, o.x - 6, y - (h > 12 ? 1 : 0));
    if (o.t && h > 12) U.text(U.fit(o.t, o.r * 2 - 9), o.x, y + 12, c[3], { align: 'center' });
    Cel.poeBotao({ k: o.k, x: o.x - o.r, y: o.y - o.r, w: o.r * 2, h: o.r * 2, tecla: o.tecla, fn: o.fn, solta: o.solta });
  }
  // direcional: base fixa que também funciona como quatro setas; tocar longe dela faz ela nascer embaixo do dedo
  function direcional(x, y, r, zona, a) {
    const j = Cel.joy, bx = j ? Math.round(j.cx) : x, by = j ? Math.round(j.cy) : y, d = j ? j.dir : -1;
    bola(bx, by, [[r, '#0f0b14'], [r - 1, '#8f6c3a'], [r - 3, '#1d1728'], [r - 6, '#251e33']], a);
    const s = (n, cor) => { // seta de 5 linhas
      const q = r - 13, X = bx + [0, -q, q, 0][n], Y = by + [q, 0, 0, -q][n];
      for (let i = 0; i < 5; i++) { const m = 4 - i; if (n === 0) U.rect(X - m, Y + i - 2, m * 2 + 1, 1, cor); else if (n === 3) U.rect(X - m, Y - i + 2, m * 2 + 1, 1, cor); else if (n === 2) U.rect(X + i - 2, Y - m, 1, m * 2 + 1, cor); else U.rect(X - i + 2, Y - m, 1, m * 2 + 1, cor); }
    };
    U.alpha(a == null ? 1 : Math.max(a, 0.75), () => { for (let n = 0; n < 4; n++) s(n, n === d ? C.gold2 : '#7a6890'); });
    let kx = bx, ky = by;
    if (j) { const dx = j.x - j.cx, dy = j.y - j.cy, m = Math.hypot(dx, dy) || 1, f = Math.min(1, (r * 0.52) / m); kx += Math.round(dx * f); ky += Math.round(dy * f); }
    const q = Math.round(r * 0.4);
    bola(kx, ky, [[q, '#0f0b14'], [q - 1, j ? '#feae34' : '#a98247'], [q - 3, '#4d3f60'], [q - 5, '#5d4d72', -1]], a == null ? 1 : Math.max(a, 0.85));
    Cel.poeZona(Object.assign({ cx: x, cy: y, r }, zona));
  }

  // ------------------------------------------------------------ botões e linhas
  // ícone em cima, nome embaixo. o: { sel, dis, aviso, a }
  function icone(x, y, w, h, ic, t, o) {
    o = o || {};
    const c = U.btn(x, y, w, h, '', { sel: o.sel, dis: o.dis, fundo: o.fundo, col: o.col });
    const alto = t && h >= 23, cy = alto ? y + Math.floor((h - 22) / 2) : y + Math.floor((h - 12) / 2);
    G.Icons.draw(ic, x + Math.round(w / 2) - 6, cy);
    if (alto) U.text(U.fit(t, w), x + w / 2, cy + 13, o.sel ? C.gold2 : o.dis ? '#6b6278' : C.ink, { align: 'center' });
    if (o.aviso) selo(x + w - 8, y + 1);
    return c;
  }
  // marca amarela de "tem novidade aqui"
  function selo(x, y) { U.rect(x, y, 7, 9, '#0f0b14'); U.rect(x + 1, y, 6, 8, C.gold); U.text('!', x + 3, y - 1, '#211a2c', { sh: false }); }
  // linha de lista. o: { ic, look, mon, n, c, sub, subc, dir, dirc, dir2, sel, dis, des (desenho livre à direita), wd (largura dele) }
  function linha(x, y, w, h, o) {
    const vis = U.toque ? U.visivel(x, y, w, h) : true;
    const clic = !o.mudo && U.click(x, y, w, h);
    if (!vis) return false;
    const p = !o.mudo && U.hover(x, y, w, h) && U.mdown;
    U.rect(x, y, w, h, o.sel ? C.sel : C.dark); U.rect(x + 1, y + 1, w - 2, h - 2, p ? C.btnH : o.sel ? '#3a2f48' : o.col || '#2b2238');
    U.rect(x + 1, y + 1, w - 2, 1, '#3f3352');
    let tx = x + 6;
    if (o.ic) { G.Icons.draw(o.ic, x + 5, y + Math.floor((h - 12) / 2)); tx = x + 22; }
    else if (o.look) { U.clip(x + 1, y + 1, 20, h - 2, () => U.img(G.R.Chars.sheet(o.look), 0, 0, 16, Math.min(24, h - 3), x + 4, y + h - 2 - Math.min(24, h - 3) + (h < 27 ? 1 : 0))); tx = x + 25; }
    const wd = o.wd || (o.dir || o.dir2 ? Math.max(U.tw(o.dir || ''), U.tw(o.dir2 || '')) + 6 : 0), tw = x + w - 5 - wd - tx, um = !o.sub || h < 22;
    U.text(U.fit(o.n, tw), tx, um ? y + Math.floor((h - 9) / 2) : y + Math.floor((h - 20) / 2), o.dis ? C.mute : o.c || C.ink);
    if (!um) U.text(U.fit(o.sub, tw), tx, y + Math.floor((h - 20) / 2) + 11, o.subc || C.mute);
    if (o.dir) U.text(o.dir, x + w - 5, o.dir2 ? y + Math.floor((h - 20) / 2) : y + Math.floor((h - 9) / 2), o.dirc || C.ink2, { align: 'right' });
    if (o.dir2) U.text(o.dir2, x + w - 5, y + Math.floor((h - 20) / 2) + 11, o.dir2c || C.mute, { align: 'right' });
    if (clic) G.A.sfx('click');
    return clic;
  }
  // escolha em faixas lado a lado: [[valor, nome], ...]; devolve o novo valor ou null
  function faixas(x, y, w, h, ops, atual) {
    let r = null; const n = ops.length;
    ops.forEach(([v, t, dis], i) => { const a = Math.round((w * i) / n), b = Math.round((w * (i + 1)) / n); if (U.btn(x + a, y, b - a - (i < n - 1 ? 1 : 0), h, t, { sel: v === atual, dis })) r = v; });
    return r;
  }

  // botão de mais ou de menos, com o sinal grande
  function sinal(x, y, w, h, mais, o) {
    o = o || {}; const r = U.btn(x, y, w, h, '', o), c = o.dis ? '#6b6278' : o.sel ? C.gold2 : C.ink, cx = x + (w >> 1), cy = y + (h >> 1);
    U.rect(cx - 4, cy - 1, 9, 2, c); if (mais) U.rect(cx - 1, cy - 4, 2, 8, c);
    return r;
  }

  // o × de fechar, grande o bastante para o dedo
  function fechar(x, y) {
    const r = U.btn(x, y, 32, 23, '');
    for (let i = 0; i < 8; i++) { U.rect(x + 12 + i, y + 8 + i, 2, 1, C.ink); U.rect(x + 18 - i, y + 8 + i, 2, 1, C.ink); }
    return r;
  }
  // setas de anterior e próximo com o nome no meio; devolve -1, 0 ou 1
  function troca(x, y, w, h, t, o) {
    o = o || {}; let r = 0;
    if (U.btn(x, y, 30, h, '', { dis: o.so })) r = -1; if (U.btn(x + w - 30, y, 30, h, '', { dis: o.so })) r = 1;
    for (let i = 0; i < 5; i++) { const c = o.so ? '#6b6278' : C.ink; U.rect(x + 12 + i, y + (h >> 1) - i - 1, 1, i * 2 + 1, c); U.rect(x + w - 13 - i, y + (h >> 1) - i - 1, 1, i * 2 + 1, c); }
    U.rect(x + 31, y, w - 62, h, '#170f20');
    U.text(U.fit(t, w - 70), x + w / 2, y + Math.floor((h - 9) / 2), o.c || C.gold, { align: 'center' });
    return r;
  }

  // área que rola com o dedo. fn(y) desenha o conteúdo a partir de y e devolve onde ele termina; a altura vale para o próximo quadro
  const alturas = {};
  function rola(id, x, y, w, h, fn) {
    if (h < 8) return;
    const off = U.scroll(id, x, y, w, h, alturas[id] || 0);
    U.clip(x, y, w, h, () => { alturas[id] = Math.ceil(fn(y - off) - (y - off)); });
    const t = alturas[id], max = t - h;
    if (max > 0) { const bh = Math.max(14, Math.round((h * h) / t)); U.alpha(0.75, () => U.rect(x + w - 2, y + Math.round((h - bh) * clamp(off / max, 0, 1)), 2, bh, C.edge)); }
  }
  // letreiro de uma parte da lista
  function secao(t, x, y, w, o) { o = o || {}; U.text(U.fit(t, w - 8 - (o.dir ? U.tw(o.dir) + 8 : 0)), x + 4, y + 3, o.c || C.gold); if (o.dir) U.text(o.dir, x + w - 4, y + 3, o.dirc || C.mute, { align: 'right' }); U.rect(x + 3, y + 14, w - 6, 1, '#3a2f48'); return y + 18; }

  // ------------------------------------------------------------ janelas
  // janela que ocupa a tela toda (ou quase, num tablet). Devolve o miolo: { x, y, w, h, fecha }
  function janela(titulo, o) {
    o = o || {};
    const W = U.W - (o.w || 420) < 60 ? U.W : o.w || 420, H = Math.min(U.H, o.h || 9999); if (G.cena) G.cena.cobre = W >= U.W && H >= U.H;
    const x = Math.round((U.W - W) / 2), y = Math.round((U.H - H) / 2);
    if (o.escurece !== false) U.alpha(0.75, () => U.rect(0, 0, U.W, U.H, '#0a0710'));
    U.rect(x, y, W, H, C.panel); if (W < U.W) { U.rect(x - 1, y, 1, H, C.edge); U.rect(x + W, y, 1, H, C.edge); }
    U.rect(x, y, W, 25, '#170f20'); U.rect(x, y + 25, W, 1, C.edge);
    const semX = o.semFechar, a = x + (o.lado || 8), b = x + W - (semX ? 8 : 38), s = U.fit(titulo, b - a), tw = U.tw(s); // no meio da janela, se houver lugar
    U.text(s, clamp(Math.round(x + W / 2 - tw / 2), a, Math.max(a, b - tw)), y + 8, C.gold);
    const fecha = !semX && (fechar(x + W - 34, y + 1) || (!U.atras && G.Input.p('Escape')));
    return { x: x + 6, y: y + 31, w: W - 12, h: H - 36, fecha, X: x, Y: y, W, H };
  }
  // faixa do alto com a seta de voltar, para as telas em etapas. o: { dir (texto à direita), acao: { n, dis } (botão à direita) }
  function cabeca(t, o) {
    o = o || {}; U.rect(0, 0, U.W, 25, '#170f20'); U.rect(0, 25, U.W, 1, C.edge);
    const volta = !o.semVolta && U.btn(1, 1, 34, 23, ''), ba = o.acao ? Math.max(84, U.tw(o.acao.n) + 14) : 0; let acao = false;
    if (!o.semVolta) for (let i = 0; i < 5; i++) U.rect(15 + i, 12 - i, 1, i * 2 + 1, C.ink);
    if (ba) acao = U.btn(U.W - ba - 1, 1, ba, 23, o.acao.n, { sel: !o.acao.dis, dis: o.acao.dis }); else if (o.dir) U.text(o.dir, U.W - 8, 8, C.mute, { align: 'right' });
    const a = o.semVolta ? 6 : 42, b = ba ? ba + 8 : o.dir ? U.tw(o.dir) + 16 : 6, lar = U.W - a - b, s = U.fit(t, lar), tw = U.tw(s);
    U.text(s, clamp(Math.round(U.W / 2 - tw / 2), a, Math.max(a, U.W - b - tw)), 8, C.gold);
    return { x: 6, y: 31, w: U.W - 12, h: U.H - 36, volta, acao };
  }
  // barra de abas: embaixo com o celular em pé, à esquerda com ele deitado. itens: [[id, ícone, nome, aviso], ...]
  function abas(itens, atual) {
    let r = null; const n = itens.length;
    if (deitado()) {
      const w = 46, h = Math.min(34, Math.floor(U.H / n)), y0 = Math.floor((U.H - h * n) / 2);
      U.rect(0, 0, w + 2, U.H, '#170f20'); U.rect(w + 2, 0, 1, U.H, C.edge);
      itens.forEach(([id, ic, t, av], i) => { if (icone(1, y0 + i * h, w, h - 1, ic, t, { sel: id === atual, aviso: av })) r = id; });
      return { r, x: w + 3, y: 0, w: U.W - w - 3, h: U.H };
    }
    const h = 29, y = U.H - h;
    U.rect(0, y - 1, U.W, h + 1, '#170f20'); U.rect(0, y - 1, U.W, 1, C.edge);
    const nat = itens.map((q) => Math.max(20, U.tw(q[2]))), folga = (U.W - 1 - nat.reduce((a, b) => a + b, 0)) / n; let p = 0.5; // cada aba ocupa o que o nome dela pede
    itens.forEach(([id, ic, t, av], i) => { const a = Math.round(p); p += nat[i] + folga; if (icone(a, y + 1, Math.round(p) - a - 1, h - 2, ic, t, { sel: id === atual, aviso: av })) r = id; });
    return { r, x: 0, y: 0, w: U.W, h: y - 1 };
  }

  // ------------------------------------------------------------ folha
  // sobe por cima da tela atual com a explicação de alguma coisa e o que dá para fazer com ela.
  // f: { t, ic | look, sub, subc, linhas (como as das dicas), acoes: [{ n, fn, dis, col, ic, fica }], cols }. linhas e acoes podem ser funções
  let folha = null;
  function abre(f) { if (typeof f.linhas === 'string') f.linhas = [{ t: f.linhas }]; folha = Object.assign({ em: G.time, dono: G.scene.top }, f); U.resetScroll('folha'); G.A.sfx('click'); Cel.vibra(6); }
  function fecha() { folha = null; }
  const aberta = () => { if (folha && folha.dono !== G.scene.top) folha = null; return folha; };
  // as linhas da folha já quebradas na largura
  function quebra(linhas, w) {
    const l = [];
    for (const q of linhas || []) { if (q.sep) { l.push({ sep: 1, h: 7 }); continue; } G.Font.wrap(q.t, w).forEach((s) => l.push({ t: s, c: q.c, h: 11 })); }
    return l;
  }
  function escreve(l, x, y) { for (const q of l) { if (q.sep) U.rect(x, y + 3, 60, 1, '#4a3d5e'); else U.text(q.t, x, y, q.c || C.ink); y += q.h; } return y; }
  function desenhaFolha() {
    const f = folha; if (!f) return;
    const d = deitado(), W = Math.min(U.W, d ? 330 : 420), w = W - 20, ac = (typeof f.acoes === 'function' ? f.acoes() : f.acoes) || [], cols = f.cols || (ac.length > 2 && d ? 2 : 1), bh = 27, sub = typeof f.sub === 'function' ? f.sub() : f.sub;
    if (folha !== f) return; // o que ela mostrava acabou
    const l = quebra(typeof f.linhas === 'function' ? f.linhas() : f.linhas, w - 4), hl = l.reduce((a, q) => a + q.h, 0), ht = sub ? 32 : 24;
    const ha = Math.ceil(ac.length / cols) * bh + bh, max = U.H - (d ? 6 : 26), cx = Math.min(hl + 8, max - ht - ha - 12), H = ht + cx + ha + 12;
    const p = Math.min(1, (G.time - f.em) / 0.13), x = Math.round((U.W - W) / 2), y = Math.round(U.H - H * (1 - (1 - p) * (1 - p))) - (d && H < U.H - 8 ? Math.floor((U.H - H) / 2) : 0);
    U.alpha(0.6 * p, () => U.rect(0, 0, U.W, U.H, '#0a0710'));
    const fim = y + H < U.H - 1 && p === 1 ? 0 : 40; // encostada embaixo, a borda de baixo fica fora da tela
    U.rect(x, y, W, H + fim, C.dark); U.rect(x + 1, y + 1, W - 2, H - 2 + fim, C.edge); U.rect(x + 2, y + 2, W - 4, H - 4 + fim, C.edge2); U.rect(x + 3, y + 3, W - 6, H - 6 + fim, C.panel); U.rect(x + 3, y + 3, W - 6, ht, '#170f20'); U.rect(x + 3, y + ht + 2, W - 6, 1, C.edge2);
    let tx = x + 10;
    if (f.ic) { G.Icons.draw(f.ic, x + 9, y + (sub ? 12 : 8)); tx = x + 27; } else if (f.look) { U.img(G.R.Chars.sheet(f.look), 0, 0, 16, 24, x + 8, y + 6); tx = x + 30; }
    U.text(U.fit(f.t || '', x + W - 10 - tx), tx, y + (sub ? 8 : 9), f.c || C.gold);
    if (sub) U.text(U.fit(sub, x + W - 10 - tx), tx, y + 20, f.subc || C.mute);
    const cy = y + ht + 5;
    rola('folha', x + 4, cy, W - 9, cx, (y0) => escreve(l, x + 12, y0 + 4) + 2);
    let by = cy + cx + 3, feito = null;
    ac.forEach((a, i) => { const cw = (w + 4) / cols, bx = x + 8 + (i % cols) * cw; if (U.btn(Math.round(bx), by + Math.floor(i / cols) * bh, Math.round(cw) - (cols > 1 ? 2 : 0), bh - 3, a.n, { dis: a.dis, ic: a.ic, icon: a.ic, col: a.col, sel: a.forte })) feito = a; });
    by += Math.ceil(ac.length / cols) * bh;
    if (U.btn(x + 8, by, w + 4, bh - 3, f.fechar || 'Fechar', { col: '#2a2236' })) { fecha(); return; }
    if (feito) { if (!feito.fica) fecha(); feito.fn(); return; }
    if (U.mpress && !U.consumed && U.my < y && p === 1) { U.consumed = true; fecha(); G.A.sfx('click'); } // tocar fora fecha
  }
  G.on('toque', fecha);
  const abrindo = () => !!folha && G.time - folha.em < 0.17; // a folha ainda está deslizando para o lugar

  return { bola, redondo, direcional, icone, selo, linha, faixas, sinal, fechar, troca, rola, secao, janela, cabeca, abas, abre, fecha, aberta, abrindo, desenhaFolha, quebra, escreve, deitado };
})();
G.Kit = Kit;
// abre a folha de detalhes por cima da cena atual
G.folha = Kit.abre;

// =====================================================================
//  ELDORIA · kit de interface (modo imediato) desenhado no canvas
//  Coordenadas em "pixels de UI" (escala inteira K). Fonte bitmap própria.
// =====================================================================
const UI = (() => {
  const F = G.Font;
  const C = {
    ink: '#f4ecd8', ink2: '#c9b896', gold: '#feae34', gold2: '#fee761', mute: '#8b8398', good: '#63c74d', bad: '#e43b44', blue: '#5fb4e8',
    panel: '#211a2c', panel2: '#2b2238', edge: '#8f6c3a', edge2: '#5c4326', dark: '#0f0b14', inset: '#15111d', insetEdge: '#3a2f48',
    btn: '#3a2f48', btnH: '#4d3f60', btnP: '#2a2236', btnHi: '#5d4d72', sel: '#feae34', parch: '#e8d5a9', parchInk: '#3e2731',
  };
  const U = { k: 2, W: 0, H: 0, mx: -9, my: -9, mdown: false, mpress: false, mrel: false, rpress: false, wheel: 0, tipv: null, hotSet: false, C, scrolls: {}, focusClick: null, atras: false, get toque() { return G.Cel.on; } };
  U.resize = function () { U.k = G.Render.K; U.W = Math.floor(G.Render.W / U.k); U.H = Math.floor(G.Render.H / U.k); };
  U.begin = function () {
    const I = G.Input;
    U.ctx = G.Render.ctx; U.ctx.globalAlpha = 1; U.atras = false; corte = null; // o quadro anterior pode ter parado no meio
    U.mx = I.mode === 'locked' ? -9 : Math.floor(I.mx / U.k); U.my = I.mode === 'locked' ? -9 : Math.floor(I.my / U.k);
    U.mdown = I.mdown; U.mpress = I.mpress; U.mrel = I.mrel; U.rpress = I.rpress; U.wheel = I.wheel;
    U.tipv = null; U.pointer = false; U.consumed = false; I.direto = null;
  };
  U.end = function () {
    if (U.tipv) U.drawTip();
    G.Render.cv.style.cursor = G.Input.mode === 'locked' ? 'none' : U.pointer ? 'pointer' : 'default';
  };
  // cenas que ficam atrás de outra continuam na tela, mas o mouse e o dedo só valem para a da frente
  let guarda = null;
  U.fundo = function (sim) {
    if (sim === U.atras) return; U.atras = sim;
    if (sim) { guarda = [U.mx, U.my, U.mdown, U.mpress, U.wheel]; U.mx = U.my = -1e5; U.mdown = U.mpress = false; U.wheel = 0; }
    else [U.mx, U.my, U.mdown, U.mpress, U.wheel] = guarda;
  };
  // ---------- primitivas ----------
  U.rect = (x, y, w, h, col) => { const k = U.k; U.ctx.fillStyle = col; U.ctx.fillRect(Math.round(x * k), Math.round(y * k), Math.round(w * k), Math.round(h * k)); };
  U.alpha = (a, fn) => { U.ctx.globalAlpha = a; try { fn(); } finally { U.ctx.globalAlpha = 1; } };
  U.text = function (s, x, y, col, o) {
    o = o || {};
    const k = U.k * (o.s || 1);
    if (o.sh !== false && (U.toque || (U.ctx.globalAlpha === 1 && k % 1 === 0))) return G.Cel.texto(U.ctx, String(s), Math.round(x * U.k), Math.round(y * U.k), col || C.ink, o.shc || 'rgba(10,7,16,0.9)', k, o.align) / U.k;
    if (o.sh !== false) F.draw(U.ctx, s, Math.round(x * U.k) + k, Math.round(y * U.k) + k, o.shc || 'rgba(10,7,16,0.9)', k, o.align);
    return F.draw(U.ctx, s, Math.round(x * U.k), Math.round(y * U.k), col || C.ink, k, o.align) / U.k;
  };
  U.tw = (s, sc) => F.width(s) * (sc || 1);
  U.wrap = function (s, x, y, w, col, o) {
    o = o || {};
    const lh = o.lh || 11, lines = F.wrap(s, w / (o.s || 1));
    let yy = y;
    for (const l of lines) { if (o.maxLines && (yy - y) / lh >= o.maxLines) break; U.text(l, x, yy, col, o); yy += lh * (o.s || 1); }
    return yy - y;
  };
  // corta com reticências o que não couber em w
  const fitC = new Map();
  U.fit = function (s, w) {
    s = String(s == null ? '' : s);
    const key = w + '|' + s; let r = fitC.get(key);
    if (r == null) {
      r = s;
      if (F.width(s) > w) { while (r.length > 1 && F.width(r + '…') > w) r = r.slice(0, -1); r = r.trimEnd() + '…'; }
      if (fitC.size > 600) fitC.clear();
      fitC.set(key, r);
    }
    return r;
  };
  U.wrapH = (s, w, lh) => F.wrap(s, w).length * (lh || 11);
  // dentro de uma área recortada, só vale o mouse que está sobre a parte visível
  let corte = null;
  U.hover = (x, y, w, h) => U.mx >= x && U.my >= y && U.mx < x + w && U.my < y + h && (!corte || (U.mx >= corte[0] && U.my >= corte[1] && U.mx < corte[2] && U.my < corte[3]));
  U.img = function (cv, sx, sy, sw, sh, x, y, sc) {
    const k = U.k * (sc || 1);
    U.ctx.imageSmoothingEnabled = false;
    U.ctx.drawImage(cv, sx, sy, sw, sh, Math.round(x * U.k), Math.round(y * U.k), sw * k, sh * k);
  };
  // ---------- painéis ----------
  // só a beirada de um retângulo, até onde começa o de dentro: pintar um por cima do outro cobria a tela inteira quatro vezes por quadro
  const beira = (x, y, w, h, col, e) => {
    if (U.ctx.globalAlpha !== 1) { U.rect(x, y, w, h, col); return; }
    const k = U.k, R = Math.round, a = R(x * k), b = R(y * k), c = a + R(w * k), d = b + R(h * k), A = R((x + e) * k), B = R((y + e) * k), C2 = A + R((w - 2 * e) * k), D = B + R((h - 2 * e) * k), q = U.ctx;
    q.fillStyle = col; q.fillRect(a, b, c - a, B - b); q.fillRect(a, D, c - a, d - D); q.fillRect(a, B, A - a, D - B); q.fillRect(C2, B, c - C2, D - B);
  };
  // escurece só em volta de um painel que cobre todo o resto
  U.volta = (x, y, w, h, a, col) => U.alpha(a, () => { U.rect(0, 0, U.W, y, col); U.rect(0, y + h, U.W, U.H - y - h, col); U.rect(0, y, x, h, col); U.rect(x + w, y, U.W - x - w, h, col); });
  U.panel = function (x, y, w, h, style) {
    style = style || 'dark';
    if (style === 'parch') {
      beira(x, y, w, h, '#2a1a10', 1); beira(x + 1, y + 1, w - 2, h - 2, '#8f6c3a', 1); U.rect(x + 2, y + 2, w - 4, h - 4, C.parch);
      U.rect(x + 2, y + 2, w - 4, 1, '#f4ecd8'); U.rect(x + 2, y + h - 3, w - 4, 1, '#c9a86a');
      return;
    }
    if (style === 'inset') { beira(x, y, w, h, C.insetEdge, 1); U.rect(x + 1, y + 1, w - 2, h - 2, C.inset); return; }
    if (style === 'glass') { U.alpha(0.82, () => U.rect(x, y, w, h, '#120d1a')); U.rect(x, y, w, 1, '#3a2f48'); U.rect(x, y + h - 1, w, 1, '#3a2f48'); U.rect(x, y, 1, h, '#3a2f48'); U.rect(x + w - 1, y, 1, h, '#3a2f48'); return; }
    beira(x, y, w, h, C.dark, 1);
    beira(x + 1, y + 1, w - 2, h - 2, C.edge, 1);
    beira(x + 2, y + 2, w - 4, h - 4, C.edge2, 1);
    U.rect(x + 3, y + 3, w - 6, h - 6, C.panel);
    U.rect(x + 3, y + 3, w - 6, 1, '#352a45');
    for (const [a, b] of [[x + 1, y + 1], [x + w - 3, y + 1], [x + 1, y + h - 3], [x + w - 3, y + h - 3]]) { U.rect(a, b, 2, 2, C.gold); U.rect(a, b, 1, 1, C.gold2); }
  };
  U.title = function (s, x, y, w) { // faixa de título dentro do painel
    U.rect(x, y, w, 13, '#170f20'); U.rect(x, y + 13, w, 1, C.edge);
    U.text(s, x + w / 2, y + 2, C.gold, { align: 'center' });
  };
  // ---------- botões ----------
  U.btn = function (x, y, w, h, label, o) {
    o = o || {};
    const hov = !o.dis && U.hover(x, y, w, h);
    if (hov) U.pointer = true;
    const pressed = hov && U.mdown;
    const sel = o.sel;
    U.rect(x, y, w, h, sel ? C.sel : C.dark);
    U.rect(x + 1, y + 1, w - 2, h - 2, o.dis ? '#241d2e' : pressed ? C.btnP : hov ? C.btnH : o.col || C.btn);
    if (!o.dis && !pressed) U.rect(x + 1, y + 1, w - 2, 1, hov ? '#7a6890' : C.btnHi);
    let tx = x + w / 2, al = 'center';
    if (label) label = U.fit(label, w - (o.icon ? (o.left ? 20 : 18) : o.left ? 7 : 3) - (o.sub ? U.tw(o.sub) + 7 : 0)); // nome comprido termina em reticências
    if (o.icon) { const v = U.toque ? 17 : 14; G.Icons.draw(o.icon, o.left ? x + 3 : x + w / 2 - (U.tw(label) + v) / 2, y + Math.floor((h - 12) / 2) + (pressed ? 1 : 0)); if (o.left) { tx = x + 18; al = 'left'; } else tx = x + w / 2 + v / 2; }
    else if (o.left) { tx = x + 5; al = 'left'; }
    if (label) U.text(label, tx, y + Math.floor((h - 9) / 2) + (pressed ? 1 : 0), o.dis ? '#6b6278' : o.tc || (sel ? C.gold2 : C.ink), { align: al });
    if (o.sub) U.text(o.sub, x + w - 4, y + Math.floor((h - 9) / 2), o.subc || C.ink2, { align: 'right' });
    if (hov && o.tip) U.tip(o.tip);
    if (o.fundo) return false; // linha com botões em cima: o clique dela é conferido depois deles, com U.click
    const clicked = hov && U.mpress && !U.consumed;
    if (clicked) { U.consumed = true; G.A && G.A.sfx('click'); }
    return clicked;
  };
  // campo de texto: devolve o texto atual. Clique para digitar; Enter ou clique fora termina
  U.field = function (id, x, y, w, h, value, o) {
    o = o || {};
    const TF = G.TextField, on = TF.id === id, hov = U.hover(x, y, w, h);
    if (hov) U.pointer = true;
    U.rect(x, y, w, h, on ? C.gold : hov ? '#8f6c3a' : C.insetEdge); U.rect(x + 1, y + 1, w - 2, h - 2, C.inset);
    const v = on ? TF.value : value || '', ty = y + Math.floor((h - 9) / 2);
    U.clip(x + 3, y + 1, w - 6, h - 2, () => {
      if (!v && !on && o.ph) U.text(U.fit(o.ph, w - 12), x + 5, ty, C.mute);
      const cw = U.tw(v.slice(0, on ? TF.caret : 0)), off = Math.max(0, cw - (w - 14));
      U.text(v, x + 5 - off, ty, C.ink);
      if (on && Math.floor((G.time - (U.fieldAt || 0)) * 2.4) % 2 === 0) U.rect(x + 5 - off + cw + (v ? 1 : 0), ty, 1, 10, C.gold2);
    });
    if (on) { const k = U.k / Math.min(window.devicePixelRatio || 1, 3); TF.place(x * k, y * k, w * k, h * k); }
    const abre = () => TF.open(id, value, { max: o.max, filter: o.filter, label: o.label || o.ph, enter: o.enter, esc: o.esc, blur: o.blur, ok: o.ok, frase: o.frase, maiusc: o.maiusc });
    if (U.toque) { const a = U.visivel(x, y, w, h); if (a) G.Cel.poeDireto(Object.assign(a, { fn: abre })); return v; } // o teclado do celular só abre dentro do próprio toque
    if (hov && U.mpress && !U.consumed) { U.consumed = true; if (!on) abre(); }
    return v;
  };
  // área clicável invisível
  U.click = function (x, y, w, h) {
    const hov = U.hover(x, y, w, h);
    if (hov) U.pointer = true;
    if (hov && U.mpress && !U.consumed) { U.consumed = true; return true; }
    return false;
  };
  // ---------- barras ----------
  U.bar = function (x, y, w, h, v, max, col, o) {
    o = o || {};
    U.rect(x, y, w, h, C.dark);
    U.rect(x + 1, y + 1, w - 2, h - 2, o.bg || '#2a2236');
    const f = max > 0 ? clamp(v / max, 0, 1) : 0;
    if (o.ghost != null && o.ghost > v) { const g = clamp(o.ghost / max, 0, 1); U.rect(x + 1, y + 1, Math.round((w - 2) * g), h - 2, '#f4ecd8'); }
    const fw = Math.round((w - 2) * f);
    if (fw > 0) { U.rect(x + 1, y + 1, fw, h - 2, col); U.rect(x + 1, y + 1, fw, 1, G.R.shade(col, 0.35)); if (h > 4) U.rect(x + 1, y + h - 2, fw, 1, G.R.shade(col, -0.3)); }
    if (o.pips) for (let i = 1; i < max; i++) U.rect(x + 1 + Math.round((w - 2) * i / max), y + 1, 1, h - 2, C.dark);
    if (o.text) U.text(o.text, x + w / 2, y + Math.floor((h - 9) / 2), C.ink, { align: 'center' });
  };
  // ---------- dica (tooltip) ----------
  U.tip = function (v) { if (U.toque) { if (!G.Cel.segura) return; G.Cel.dica = true; } U.tipv = v; }; // com o dedo, a explicação aparece ao segurar
  U.drawTip = function () {
    let lines = U.tipv;
    if (typeof lines === 'string') lines = [{ t: lines }];
    const maxW = U.toque ? Math.min(200, U.W - 16) : 200;
    const rows = [];
    for (const l of lines) {
      if (l.sep) { rows.push({ sep: 1 }); continue; }
      for (const s of F.wrap(l.t, Math.min(l.w || maxW, U.toque ? maxW : 9999))) rows.push({ t: s, c: l.c, b: l.b });
    }
    let w = 0; for (const r of rows) if (r.t) w = Math.max(w, U.tw(r.t));
    w += 10;
    const h = rows.reduce((a, r) => a + (r.sep ? 5 : 11), 0) + 8;
    let x = U.mx + 10, y = U.my + 12;
    if (x + w > U.W - 2) x = U.mx - w - 6;
    if (y + h > U.H - 2) y = Math.max(2, U.H - h - 2);
    if (x < 2) x = 2;
    if (U.toque) { x = clamp(Math.round(U.mx - w / 2), 2, Math.max(2, U.W - w - 2)); y = U.my - h - 16; if (y < 2) y = Math.min(U.my + 22, Math.max(2, U.H - h - 2)); } // acima do dedo, que cobre o que está embaixo dele
    U.rect(x, y, w, h, '#0a0710'); U.rect(x + 1, y + 1, w - 2, h - 2, '#5c4326'); U.rect(x + 2, y + 2, w - 4, h - 4, '#1a1423');
    let yy = y + 4;
    for (const r of rows) { if (r.sep) { U.rect(x + 4, yy + 2, w - 8, 1, '#3a2f48'); yy += 5; continue; } U.text(r.t, x + 5, yy, r.c || C.ink); yy += 11; }
  };
  // ---------- rolagem ----------
  // o primeiro texto que couber na largura (o último serve para qualquer largura)
  U.cabe = (w, ...l) => l.find((s) => U.tw(s) <= w) || l[l.length - 1];
  U.scroll = function (id, x, y, w, h, contentH) {
    const s = U.scrolls[id] || (U.scrolls[id] = { off: 0 });
    const max = Math.max(0, contentH - h);
    if (U.toque && max > 0 && !U.atras) s.off -= G.Cel.rola(id, x, y, w, h);
    if (U.hover(x, y, w, h) && U.wheel) s.off += U.wheel * 22;
    s.off = clamp(s.off, 0, max);
    if (max > 0) { // barra
      const bh = Math.max(12, Math.round(h * h / contentH)), by = y + Math.round((h - bh) * (s.off / max));
      if (U.toque) return Math.round(s.off); // com o dedo, a barra é só um sinal e fica por cima do conteúdo (Kit.rola)
      U.rect(x + w - 3, y, 3, h, '#15111d'); U.rect(x + w - 3, by, 3, bh, '#5c4326');
      if (U.hover(x + w - 6, y, 6, h) && U.mdown) s.off = clamp(((U.my - y) / h) * contentH - h / 2, 0, max);
    }
    return Math.round(s.off);
  };
  U.clip = function (x, y, w, h, fn) {
    const c = U.ctx, k = U.k, a = corte;
    corte = a ? [Math.max(a[0], x), Math.max(a[1], y), Math.min(a[2], x + w), Math.min(a[3], y + h)] : [x, y, x + w, y + h];
    c.save(); c.beginPath(); c.rect(x * k, y * k, w * k, h * k); c.clip();
    try { fn(); } finally { c.restore(); corte = a; }
  };
  // a parte de um retângulo que está à vista dentro da área recortada (ou null)
  U.visivel = function (x, y, w, h) {
    if (!corte) return { x, y, w, h };
    const a = Math.max(x, corte[0]), b = Math.max(y, corte[1]), c = Math.min(x + w, corte[2]), d = Math.min(y + h, corte[3]);
    return c - a > 4 && d - b > 4 ? { x: a, y: b, w: c - a, h: d - b } : null;
  };
  U.resetScroll = (id) => { if (U.scrolls[id]) U.scrolls[id].off = 0; };
  // separador
  U.hr = (x, y, w) => { U.rect(x, y, w, 1, '#3a2f48'); U.rect(x, y + 1, w, 1, '#0f0b14'); };
  // retrato com moldura
  U.portrait = function (look, x, y, sc) {
    sc = sc || 1;
    const p = G.R.Chars.portrait(look);
    U.rect(x - 1, y - 1, 32 * sc + 2, 32 * sc + 2, C.edge);
    U.rect(x, y, 32 * sc, 32 * sc, '#2a2236');
    U.img(p, 0, 0, 32, 32, x, y, sc);
  };
  // retrato de uma criatura (ancião-árvore, loba, dragão...)
  U.retratoMon = function (def, x, y, sc) {
    sc = sc || 1;
    const p = G.R.Mon.mini(def), lado = 32 * sc, k = Math.min((lado - 2) / p.width, (lado - 2) / p.height);
    U.rect(x - 1, y - 1, lado + 2, lado + 2, C.edge);
    U.rect(x, y, lado, lado, '#2a2236');
    U.img(p, 0, 0, p.width, p.height, x + (lado - p.width * k) / 2, y + lado - 1 - p.height * k, k);
  };
  return U;
})();
G.UI = UI;

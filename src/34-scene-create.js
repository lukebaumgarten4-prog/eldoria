// =====================================================================
//  ELDORIA · criação do herói em três passos — classe, aparência (com
//  apelido) e atributos — e o editor de aparência reaberto pelo menu.
//  A mesma tela cria os personagens do modo online.
// =====================================================================
{
const CR = { mouse: 'free' };
G.SC.create = CR;
const FREE = 3, CAP = 18;
const Lk = () => G.S.Look;
let step = 'class', cls = 'guerreiro', extra = {}, t = 0, para = null, aberto = 0; // aberto: 1 quando o personagem é do mundo aberto
// ---------------------------------------------------------------- editor de aparência
const ed = { name: '', look: null, cls: 'guerreiro', g: 'm', tab: 'modelos', dir: 0, touched: false };
function edOpen(name, look, c, g) { ed.name = name || ''; ed.look = Lk().clean(look); ed.cls = c; ed.g = g === 'f' ? 'f' : 'm'; ed.dir = 0; ed.touched = false; }
const edNome = () => Lk().nick(ed.name) || G.S.Char.nameOf(ed.cls, ed.g);
const TURN = [0, 1, 3, 2]; // ordem de giro (frente, lado, costas, lado)
function preview(x, y, sc, look, dir) {
  const U = G.UI, f = [0, 1, 0, 2][Math.floor(t * 5) % 4], row = [0, 24, 48, 72][dir];
  U.alpha(0.35, () => U.rect(x + 3 * sc, y + 22 * sc, 10 * sc, 2 * sc, '#0a0710'));
  U.img(G.R.Chars.sheet(look), f * 16, row, 16, 24, x, y, sc);
}
function shown(fd, L) {
  if (fd.hat && !L.hat) return false;
  if (fd.only && !(L.hat && fd.only.includes(L.hat.t))) return false;
  if (fd.robe && !L.robe) return false;
  if (fd.shield && !L.shield) return false;
  return true;
}
// lista de escolhas de um campo: { v, c (cor) | pic (aparência), tip }
function choices(fd, L) {
  if (fd.t === 'opc') return Object.keys(fd.o).map((v) => ({ v, pic: Lk().set(L, fd.k, v), tip: fd.o[v] }));
  if (fd.t === 'liga') return [{ v: null, txt: 'Não' }, { v: 1, txt: 'Sim' }];
  const out = [], P = Lk().PALS[fd.pal], cur = Lk().get(L, fd.k);
  if (fd.none) out.push({ v: null, none: 1, tip: fd.k === 'sleeves' ? 'Iguais ao tronco' : fd.k === 'robeColor' ? 'Igual ao tronco' : 'Sem ' + fd.n.toLowerCase() });
  if (fd.pele) out.push({ v: 'skin', c: L.skin, dot: 1, tip: 'Braços de fora' });
  for (const c of P) out.push({ v: c, c });
  if (cur && cur !== 'skin' && !P.includes(cur)) out.push({ v: cur, c: cur, tip: 'Cor atual' });
  return out;
}
function editor(x, y, w, h) {
  const U = G.UI, L = ed.look;
  // ----- coluna da prévia
  const lw = 148;
  U.panel(x, y, lw, h);
  U.text('Apelido', x + 10, y + 8, U.C.gold);
  const nome = U.field('apelido', x + 9, y + 19, lw - 18, 17, ed.name, { max: Lk().NICK_MAX, filter: Lk().typing, ph: G.S.Char.nameOf(ed.cls, ed.g), label: 'Apelido do herói', enter: (v) => { ed.name = Lk().nick(v); }, esc: (v) => { ed.name = Lk().nick(v); }, blur: (v) => { ed.name = Lk().nick(v); } });
  if (G.TextField.id === 'apelido') ed.name = nome;
  U.text('Tratamento', x + 10, y + 43, U.C.gold);
  if (U.btn(x + lw - 73, y + 39, 31, 15, 'ele', { sel: ed.g !== 'f' })) ed.g = 'm';
  if (U.btn(x + lw - 40, y + 39, 31, 15, 'ela', { sel: ed.g === 'f' })) ed.g = 'f';
  const sc = h >= 246 ? 4 : 3, px = x + Math.round(lw / 2) - 8 * sc, py = y + 63;
  U.panel(x + 9, y + 58, lw - 18, 24 * sc + 20, 'inset');
  preview(px, py, sc, L, TURN[ed.dir]);
  if (U.btn(x + 12, py + 10 * sc - 4, 16, 18, '←', { tip: 'Girar' })) ed.dir = (ed.dir + 3) % 4;
  if (U.btn(x + lw - 28, py + 10 * sc - 4, 16, 18, '→', { tip: 'Girar' })) ed.dir = (ed.dir + 1) % 4;
  U.text(U.fit(edNome(), lw - 24), x + lw / 2, py + 24 * sc + 2, U.C.gold2, { align: 'center' });
  let by = y + 58 + 24 * sc + 24;
  if (U.btn(x + 9, by, lw - 18, 17, 'Sortear aparência', { icon: 'star', left: 1 })) { ed.look = Lk().random(ed.cls); ed.touched = true; }
  by += 20;
  if (by + 17 <= y + h - 4 && U.btn(x + 9, by, lw - 18, 17, 'Padrão da classe', { icon: 'up', left: 1 })) { ed.look = Lk().clean(G.LOOKS[ed.cls]); ed.touched = false; }
  by += 21;
  if (by + 34 <= y + h - 6) { U.portrait(L, x + 11, by, 1); U.wrap('Retrato nos diálogos e no menu.', x + 50, by + 6, lw - 60, U.C.mute, { lh: 10 }); }
  // ----- coluna das opções
  const rx = x + lw + 6, rw = w - lw - 6, tabs = [{ id: 'modelos', n: 'Modelos' }].concat(Lk().TABS), nat = tabs.map((tb) => U.tw(tb.n) + 7), folga = Math.max(0, Math.floor((rw - nat.reduce((a, b) => a + b, 0)) / tabs.length));
  let tx = rx;
  tabs.forEach((tb, i) => { const tw = nat[i] + folga; if (U.btn(tx, y, tw - 2, 17, tb.n, { sel: ed.tab === tb.id })) { ed.tab = tb.id; U.resetScroll('skin'); } tx += tw; });
  const iy = y + 20, ih = h - 20;
  U.panel(rx, iy, rw, ih, 'inset');
  const iw = rw - 14;
  const inBox = (yy, hh) => yy + hh > iy + 2 && yy < iy + ih - 2;
  const canClick = () => U.my >= iy + 2 && U.my < iy + ih - 2;
  if (ed.tab === 'modelos') {
    const dica = 'Escolha um ponto de partida e mude o que quiser nas outras abas.', dh = U.wrapH(dica, rw - 22);
    const list = G.D.CLASS_ORDER.map((k) => ({ n: G.D.CLASSES[k].n, L: G.LOOKS[k] })).concat(Lk().MODELOS);
    const k2 = rw >= 300 ? 2 : 1, cw = 16 * k2 + 10, chh = 24 * k2 + 8, cols = Math.max(1, Math.floor(iw / cw)), pad = Math.floor((iw - cols * cw) / 2);
    const rows = Math.ceil(list.length / cols), off = U.scroll('skin', rx + 2, iy + 2, rw - 4, ih - 4, rows * chh + dh + 11);
    U.clip(rx + 2, iy + 2, rw - 4, ih - 4, () => {
      U.wrap(dica, rx + 8, iy + 6 - off, rw - 22, U.C.ink2);
      list.forEach((m, i) => {
        const cx = rx + 6 + pad + (i % cols) * cw, cy = iy + 8 + dh + Math.floor(i / cols) * chh - off;
        if (!inBox(cy, chh)) return;
        const hov = canClick() && U.hover(cx, cy, cw - 2, chh - 2), on = Lk().same(m.L, L);
        U.rect(cx, cy, cw - 2, chh - 2, on ? U.C.gold : hov ? '#8f6c3a' : '#2a2236'); U.rect(cx + 1, cy + 1, cw - 4, chh - 4, hov ? '#2b2238' : '#1a1423');
        U.img(G.R.Chars.one(m.L), 0, 0, 16, 24, cx + 4, cy + 3, k2);
        if (hov) { U.tip(m.n); if (U.click(cx, cy, cw - 2, chh - 2)) { ed.look = Lk().clean(m.L); ed.touched = true; G.A.sfx('confirm'); } }
      });
    });
    return;
  }
  const tb = Lk().TABS.find((q) => q.id === ed.tab), lab = 86, cx0 = rx + lab, cwid = iw - lab;
  const plan = [], ps = rw >= 420 ? 2 : 1; // miniaturas maiores quando há espaço
  let tot = 6;
  for (const fd of tb.f) {
    if (!shown(fd, L)) continue;
    const ch = choices(fd, L), pic = fd.t === 'opc', cs = pic ? 16 * ps + 5 : fd.t === 'liga' ? 34 : 15, rh = pic ? 24 * ps + 5 : fd.t === 'liga' ? 17 : 15, cols = Math.max(1, Math.floor(cwid / cs)), lines = Math.ceil(ch.length / cols);
    plan.push({ fd, ch, cs, rh, cols, pic, y: tot, h: lines * rh }); tot += lines * rh + 5;
  }
  const off = U.scroll('skin', rx + 2, iy + 2, rw - 4, ih - 4, tot + 2);
  U.clip(rx + 2, iy + 2, rw - 4, ih - 4, () => {
    for (const p of plan) {
      const yy = iy + p.y - off;
      if (!inBox(yy, p.h)) continue;
      const cur = Lk().get(L, p.fd.k);
      U.text(p.fd.n, rx + 8, yy + 2, U.C.gold);
      if (p.fd.t === 'opc') U.wrap(p.fd.o[cur] || '', rx + 8, yy + 13, lab - 12, U.C.ink2, { lh: 10, maxLines: 2 });
      p.ch.forEach((o, i) => {
        const cx = cx0 + (i % p.cols) * p.cs, cy = yy + Math.floor(i / p.cols) * p.rh, bw = p.cs - 2, bh = p.rh - 2;
        const on = o.v === cur || (o.v == null && cur == null), hov = canClick() && U.hover(cx, cy, bw, bh);
        U.rect(cx, cy, bw, bh, on ? U.C.gold2 : hov ? '#8f6c3a' : '#0f0b14');
        if (p.pic) { U.rect(cx + 1, cy + 1, bw - 2, bh - 2, hov ? '#3a2f48' : '#241d2e'); U.img(G.R.Chars.one(o.pic), 0, 0, 16, 24, cx + 1, cy + 1, ps); }
        else if (o.txt) { U.rect(cx + 1, cy + 1, bw - 2, bh - 2, on ? '#4d3f60' : '#241d2e'); U.text(o.txt, cx + bw / 2, cy + 3, on ? U.C.gold2 : U.C.ink2, { align: 'center' }); }
        else {
          U.rect(cx + (on ? 2 : 1), cy + (on ? 2 : 1), bw - (on ? 4 : 2), bh - (on ? 4 : 2), o.none ? '#241d2e' : o.c);
          if (o.none) U.text('✗', cx + Math.floor(bw / 2) - 1, cy + 1, '#8b8398', { sh: false });
          if (o.dot) { U.rect(cx + 5, cy + 5, 3, 3, '#1a1423'); }
        }
        if (hov) { if (o.tip) U.tip(o.tip); if (U.click(cx, cy, bw, bh)) { ed.look = Lk().set(L, p.fd.k, o.v); ed.touched = true; G.A.sfx('click'); } }
      });
    }
  });
}
// ---------------------------------------------------------------- editor no celular
// em pé: prévia e apelido em cima, abas e opções embaixo; deitado: prévia à esquerda, opções à direita
function editorCel(x, y, w, h) {
  const U = G.UI, K = G.Kit, C = U.C, pe = w < h * 1.25, lw = pe ? w : 134, L = ed.look;
  const campo = (X, Y, W) => { // apelido e tratamento
    const grava = (v) => { ed.name = Lk().nick(v); }, nome = U.field('apelido', X, Y, W, 25, ed.name, { max: Lk().NICK_MAX, filter: Lk().typing, ph: 'Apelido', label: 'Apelido do herói', enter: grava, esc: grava, blur: grava });
    if (G.TextField.id === 'apelido') ed.name = nome;
    const r = K.faixas(X, Y + 28, W, 24, [['m', 'ele'], ['f', 'ela']], ed.g === 'f' ? 'f' : 'm'); if (r) ed.g = r;
  };
  const sorte = (X, Y, W) => {
    const m = Math.floor(W / 2);
    if (U.btn(X, Y, m - 1, 24, 'Sortear')) { ed.look = Lk().random(ed.cls); ed.touched = true; }
    if (U.btn(X + m, Y, W - m, 24, 'Padrão')) { ed.look = Lk().clean(G.LOOKS[ed.cls]); ed.touched = false; }
  };
  const boneco = (X, Y, W, sc) => { // tocar no boneco também gira
    U.panel(X, Y, W, 24 * sc + 7, 'inset'); preview(X + (W >> 1) - 8 * sc, Y + 3, sc, ed.look, TURN[ed.dir]);
    const m = Y + ((24 * sc + 7) >> 1), seta = (a, s) => { for (let i = 0; i < 5; i++) U.rect(a + (s < 0 ? i : 4 - i), m - i, 1, i * 2 + 1, C.ink2); };
    seta(X + 6, -1); seta(X + W - 11, 1);
    if (U.click(X, Y, W >> 1, 24 * sc + 7)) { ed.dir = (ed.dir + 3) % 4; G.A.sfx('click'); } if (U.click(X + (W >> 1), Y, W >> 1, 24 * sc + 7)) { ed.dir = (ed.dir + 1) % 4; G.A.sfx('click'); }
  };
  let rx, ry, rw, rh;
  if (pe) { boneco(x, y, 88, 3); campo(x + 92, y, w - 92); sorte(x + 92, y + 55, w - 92); rx = x; ry = y + 83; rw = w; rh = h - 83; }
  else { const sc = h >= 190 ? 3 : 2; campo(x, y, lw); boneco(x, y + 55, lw, sc); sorte(x, y + 58 + 24 * sc + 7, lw); rx = x + lw + 4; ry = y; rw = w - lw - 4; rh = h; }
  // abas
  const tabs = [{ id: 'modelos', n: 'Modelos' }].concat(Lk().TABS), nat = tabs.map((q) => U.tw(q.n)), folga = (rw - nat.reduce((a, b) => a + b, 0)) / tabs.length; let p = rx;
  tabs.forEach((q, i) => { const a = Math.round(p); p += nat[i] + folga; if (U.btn(a, ry, Math.round(p) - a - (i < tabs.length - 1 ? 1 : 0), 24, '', { sel: ed.tab === q.id })) { ed.tab = q.id; U.resetScroll('skin'); } U.text(q.n, (a + Math.round(p)) / 2, ry + 8, ed.tab === q.id ? C.gold2 : C.ink, { align: 'center' }); });
  ry += 27; rh -= 27;
  U.panel(rx, ry, rw, rh, 'inset');
  // uma casa da grade; devolve true quando tocada
  const casa = (X, Y, W, H, on, pinta) => { const c = U.click(X, Y, W, H), a = U.hover(X, Y, W, H) && U.mdown; U.rect(X, Y, W, H, on ? C.gold2 : a ? '#8f6c3a' : '#0f0b14'); pinta(a); if (c) G.A.sfx('click'); return c; };
  K.rola('skin', rx + 1, ry + 1, rw - 2, rh - 2, (y0) => {
    const iw = rw - 10; let yy = y0 + 5;
    if (ed.tab === 'modelos') {
      yy += U.wrap('Escolha um ponto de partida e mude o que quiser nas outras abas.', rx + 6, yy, iw - 4, C.ink2) + 4;
      const list = G.D.CLASS_ORDER.map((k) => ({ L: G.LOOKS[k] })).concat(Lk().MODELOS), cols = Math.max(4, Math.floor(iw / 33)), cw = iw / cols;
      list.forEach((m, i) => {
        const X = Math.round(rx + 5 + (i % cols) * cw), Y = yy + Math.floor(i / cols) * 34, W = Math.floor(cw) - 2;
        if (casa(X, Y, W, 32, Lk().same(m.L, L), (a) => { U.rect(X + 1, Y + 1, W - 2, 30, a ? '#3a2f48' : '#241d2e'); U.img(G.R.Chars.one(m.L), 0, 0, 16, 24, X + ((W - 16) >> 1), Y + 4, 1); })) { ed.look = Lk().clean(m.L); ed.touched = true; }
      });
      return yy + Math.ceil(list.length / cols) * 34 + 3;
    }
    for (const fd of Lk().TABS.find((q) => q.id === ed.tab).f) {
      if (!shown(fd, L)) continue;
      const ch = choices(fd, L), pic = fd.t === 'opc', cur = Lk().get(L, fd.k), alvo = pic ? 27 : fd.t === 'liga' ? 64 : 25, cols = Math.max(1, Math.floor(iw / alvo)), cw = fd.t === 'liga' ? 64 : iw / cols, H = pic ? 32 : 25;
      const sem = ch.find((q) => q.v === cur || (q.v == null && cur == null));
      U.text(fd.n, rx + 6, yy, C.gold); if (sem && sem.tip) U.text(U.fit(sem.tip, iw - U.tw(fd.n) - 14), rx + iw + 2, yy, C.mute, { align: 'right' }); yy += 12;
      ch.forEach((o, i) => {
        const X = Math.round(rx + 5 + (i % cols) * cw), Y = yy + Math.floor(i / cols) * H, W = Math.floor(cw) - 2, hh = H - 2, on = o === sem;
        if (Y > ry + rh || Y + H < ry) return;
        if (casa(X, Y, W, hh, on, (a) => {
          if (pic) { U.rect(X + 1, Y + 1, W - 2, hh - 2, a ? '#3a2f48' : '#241d2e'); U.img(G.R.Chars.one(o.pic), 0, 0, 16, 24, X + ((W - 16) >> 1), Y + 3, 1); }
          else if (o.txt) { U.rect(X + 1, Y + 1, W - 2, hh - 2, on ? '#4d3f60' : '#241d2e'); U.text(o.txt, X + W / 2, Y + 7, on ? C.gold2 : C.ink2, { align: 'center' }); }
          else { const b = on ? 2 : 1; U.rect(X + b, Y + b, W - b * 2, hh - b * 2, o.none ? '#241d2e' : o.c); if (o.none) for (let j = 0; j < 9; j++) { U.rect(X + (W >> 1) - 4 + j, Y + (hh >> 1) - 4 + j, 1, 1, '#a59bb0'); U.rect(X + (W >> 1) + 4 - j, Y + (hh >> 1) - 4 + j, 1, 1, '#a59bb0'); } if (o.dot) U.rect(X + (W >> 1) - 2, Y + (hh >> 1) - 2, 4, 4, '#1a1423'); }
        })) { ed.look = Lk().set(ed.look, fd.k, o.v); ed.touched = true; }
      });
      yy += Math.ceil(ch.length / cols) * H + 6;
    }
    return yy;
  });
}
// ---------------------------------------------------------------- editor reaberto pelo menu (só aparência e apelido)
const SK = { mouse: 'free', overlay: true };
G.SC.skin = SK;
SK.enter = function () { const h = G.st.hero; t = 0; edOpen(G.S.Char.semApelido(h) ? '' : h.name, h.look, h.cls, h.g); };
SK.exit = function () { G.TextField.close(); };
SK.update = function (dt) { t += dt; if (G.Input.p('Escape')) { G.A.sfx('cancel'); G.scene.pop(); } };
function usaVisual() { const h = G.st.hero; h.look = Lk().clean(ed.look); h.name = edNome(); h.g = ed.g; G.A.sfx('confirm'); G.emit('heroLook'); G.S.Save.auto(true); G.scene.pop(); }
SK.janela = SK.cobre = true;
SK.draw = function () {
  const U = G.UI;
  if (U.toque) {
    const pe = U.H > U.W; U.rect(0, 0, U.W, U.H, U.C.panel);
    const q = G.Kit.cabeca('Aparência', { acao: pe ? null : { n: 'Usar' } });
    if (q.volta) { G.A.sfx('cancel'); G.scene.pop(); return; }
    editorCel(q.x, q.y, q.w, q.h - (pe ? 34 : 0));
    if (q.acao || (pe && U.btn(q.x, U.H - 35, q.w, 30, 'Usar esta aparência', { icon: 'star', sel: true }))) usaVisual();
    return;
  }
  U.rect(0, 0, U.W, U.H, '#120d1a');
  U.text('Aparência', U.W / 2, 8, U.C.gold, { s: 2, align: 'center' });
  const w = Math.min(U.W - 16, 620), x = Math.round(U.W / 2 - w / 2);
  editor(x, 32, w, U.H - 74);
  if (U.btn(x + w - 150, U.H - 34, 150, 24, 'Usar esta aparência', { icon: 'star', left: 1 })) { usaVisual(); return; }
  if (U.btn(x, U.H - 34, 90, 24, 'Cancelar')) G.scene.pop();
};
// ---------------------------------------------------------------- criação
CR.enter = function (arg) {
  para = arg && arg.online != null ? arg.online : null; aberto = arg && arg.aberto ? 1 : 0;
  step = 'class'; cls = cls || 'guerreiro'; extra = {}; t = 0; edOpen('', G.LOOKS[cls], cls); G.A.music('title');
};
CR.exit = function () { G.TextField.close(); };
function back() {
  if (step === 'attrs') step = 'look'; else if (step === 'look') step = 'class';
  else if (para != null) G.scene.replace(G.SC.online);
  else G.scene.replace(G.SC.title);
}
CR.update = function (dt) { t += dt; if (G.Input.p('Escape')) back(); };
const spent = () => Object.values(extra).reduce((a, b) => a + b, 0);
function attrsNow() { const b = Object.assign({}, G.D.CLASSES[cls].base); for (const k in extra) b[k] += extra[k]; return b; }
function previewChar() { return G.S.Char.create(cls, { id: 'preview', isHero: true, attrs: attrsNow() }); }
let cpH = 0; // altura do texto da classe, medida no quadro anterior
function classPanel(x, y, w, h) {
  const U = G.UI;
  U.panel(x, y, w, h);
  const off = U.scroll('classe', x + 3, y + 3, w - 6, h - 6, cpH);
  U.clip(x + 3, y + 3, w - 6, h - 6, () => { cpH = classInfo(x, y - off, w) - (y - off) + 4; });
}
function classInfo(x, y, w) {
  const U = G.UI, C = G.D.CLASSES[cls], R = G.D.RES[C.res];
  U.img(G.R.Chars.sheet(G.LOOKS[cls]), 16 * (Math.floor(t * 4) % 3), 0, 16, 24, x + 12, y + 10, 3);
  U.text(C.n, x + 72, y + 12, U.C.gold2, { s: 2 });
  const rh = U.wrap('Recurso: ' + R.n + ' · Vida d' + C.hd + (C.cast ? ' · Magia: ' + G.D.ATTR[C.cast].n : ' · Sem magia'), x + 72, y + 34, w - 84, U.C.ink2);
  if (U.hover(x + 72, y + 32, 200, 12)) U.tip([{ t: R.n, c: R.c }, { t: R.d }]);
  let yy = y + 37 + rh;
  yy += U.wrap(C.d, x + 72, yy, w - 84, U.C.ink) + 4;
  yy = Math.max(yy, y + 88);
  U.text('Estilo de combate', x + 12, yy, U.C.gold); yy += 11;
  yy += U.wrap(C.style, x + 12, yy, w - 24, U.C.ink2) + 4;
  const half = Math.floor((w - 30) / 2);
  U.text('Pontos fortes', x + 12, yy, U.C.good); U.text('Pontos fracos', x + 18 + half, yy, U.C.bad); yy += 11;
  let ya = yy, yb = yy;
  for (const p of C.pros) ya += U.wrap('+ ' + p, x + 12, ya, half - 4, U.C.ink2, { lh: 10 });
  for (const p of C.cons) yb += U.wrap('- ' + p, x + 18 + half, yb, half - 4, U.C.ink2, { lh: 10 });
  yy = Math.max(ya, yb) + 4;
  U.text('Caminhos da árvore de habilidades', x + 12, yy, U.C.gold); yy += 12;
  const T = G.D.TREES[cls], cwid = Math.floor((w - 24) / 3);
  let th = 10;
  T.forEach((p, i) => {
    const px = x + 12 + i * cwid;
    const hh = U.wrap(p.n, px, yy, cwid - 6, p.c, { lh: 10, maxLines: 2 }); th = Math.max(th, hh);
    if (U.hover(px, yy - 1, cwid - 4, hh)) U.tip([{ t: p.n, c: p.c }].concat(p.nodes.map((nd) => ({ t: 'Camada ' + nd.tier + ': ' + G.D.SK[nd.id].n + ' (até rank ' + nd.max + ')', c: '#c9b896' }))));
  });
  yy += th + 4;
  U.text('Habilidades iniciais', x + 12, yy, U.C.gold); yy += 12;
  let ix = x + 12;
  for (const id of C.learn[1] || []) { const sk = G.D.SK[id]; G.Icons.draw(G.Icons.has(sk.ic) ? sk.ic : 'star', ix, yy); U.text(sk.n, ix + 15, yy + 2, U.C.ink); if (U.hover(ix, yy, U.tw(sk.n) + 15, 12)) U.tip([{ t: sk.n, c: '#feae34' }, { t: G.D.skDesc(sk, 1) }]); ix += U.tw(sk.n) + 24; if (ix > x + w - 80) { ix = x + 12; yy += 14; } }
  yy += 16;
  U.text('Atributos iniciais', x + 12, yy, U.C.gold); yy += 12;
  const st = Math.floor((w - 24) / 6);
  G.D.ATTRS.forEach((a, i) => U.text(G.D.ATTR[a].s + ' ' + C.base[a], x + 12 + i * st, yy, C.base[a] >= 14 ? U.C.gold2 : U.C.ink2));
  return yy + 12;
}
// ---------------------------------------------------------------- criação no celular
function classeCel(x, y0, w) {
  const U = G.UI, K = G.Kit, C = U.C, D = G.D.CLASSES[cls], R = G.D.RES[D.res]; let yy = y0 + 6;
  U.img(G.R.Chars.sheet(G.LOOKS[cls]), 16 * (Math.floor(t * 4) % 3), 0, 16, 24, x + 7, yy, 2);
  U.text(D.n, x + 46, yy + 1, C.gold2, { s: 2 });
  yy += Math.max(50, 24 + U.wrap(R.n + ' · vida d' + D.hd + (D.cast ? ' · magia: ' + G.D.ATTR[D.cast].n : ' · sem magia'), x + 46, yy + 24, w - 54, C.ink2));
  yy += U.wrap(D.d, x + 7, yy, w - 18, C.ink) + 3;
  yy += U.wrap(D.style, x + 7, yy, w - 18, C.ink2) + 5;
  for (const p of D.pros) yy += U.wrap('+ ' + p, x + 7, yy, w - 18, C.good);
  for (const p of D.cons) yy += U.wrap('− ' + p, x + 7, yy, w - 18, '#e07a80');
  yy = K.secao('Atributos iniciais', x + 3, yy + 5, w - 9);
  const q = (w - 18) / 3; G.D.ATTRS.forEach((a, i) => { const X = x + 7 + (i % 3) * q, Y = yy + Math.floor(i / 3) * 12; U.text(G.D.ATTR[a].s, X, Y, C.mute); U.text(String(D.base[a]), X + 24, Y, D.base[a] >= 14 ? C.gold2 : C.ink); }); yy += 27;
  yy = K.secao('Árvore de habilidades', x + 3, yy + 2, w - 9);
  G.D.TREES[cls].forEach((p) => { if (K.linha(x + 4, yy, w - 11, 25, { n: p.n, c: p.c, dir: 'ver' })) G.folha({ t: p.n, c: p.c, ic: 'tree', linhas: [].concat(...p.nodes.map((nd) => [{ t: G.D.SK[nd.id].n + ' (camada ' + nd.tier + ')', c: C.gold2 }, { t: G.D.skDesc(G.D.SK[nd.id], 1), c: C.ink2 }])) }); yy += 27; });
  yy = K.secao('Habilidades iniciais', x + 3, yy + 3, w - 9);
  for (const id of D.learn[1] || []) { const sk = G.D.SK[id], ic = G.Icons.has(sk.ic) ? sk.ic : 'star'; if (K.linha(x + 4, yy, w - 11, 25, { ic, n: sk.n, dir: 'ver' })) G.folha({ t: sk.n, ic, linhas: G.D.skDesc(sk, 1) }); yy += 27; }
  return yy + 3;
}
function atributosCel(x, y0, w) {
  const U = G.UI, K = G.Kit, C = U.C, D = G.D.CLASSES[cls], A = attrsNow(), left = FREE - spent(), duas = w >= 330, cw = duas ? Math.floor(w * 0.56) : w; let yy = y0 + 5;
  yy += U.wrap('Distribua ' + FREE + ' pontos extras (até ' + CAP + ' em cada). Depois, cada nível dá +' + G.D.ATTR_PER_LVL + ' pontos.', x + 6, yy, w - 14, C.ink2) + 2;
  yy = K.secao('Pontos restantes', x + 3, yy, cw - 8, { dir: String(left), dirc: left ? C.gold2 : C.good }); const topo = yy;
  for (const a of G.D.ATTRS) {
    const v = A[a], m = mod(v), add = extra[a] | 0, X = x + cw - 7, tag = [D.cast === a ? 'magia' : '', D.saves.includes(a) ? 'resistência' : ''].filter(Boolean).join(', ');
    if (U.click(x, yy, cw - 124, 27)) G.folha({ t: G.D.ATTR[a].n, linhas: G.D.ATTR[a].d });
    U.text(U.fit(G.D.ATTR[a].n, cw - 130), x + 6, yy + (tag ? 3 : 9), C.ink); if (tag) U.text(U.fit(tag, cw - 130), x + 6, yy + 14, D.cast === a ? C.blue : C.mute);
    if (K.sinal(X - 116, yy, 33, 26, false, { dis: !add })) extra[a] = add - 1;
    U.text(String(v), X - 71, yy + 9, add ? C.gold2 : C.ink, { align: 'center' });
    if (K.sinal(X - 59, yy, 33, 26, true, { dis: !left || v >= CAP })) { extra[a] = add + 1; G.Cel.vibra(8); }
    U.text(signed(m), X, yy + 9, m >= 0 ? C.good : C.bad, { align: 'right' });
    yy += 28;
  }
  const s = G.S.Char.stats(previewChar()), rows = [['Vida', s.maxHp], ['Classe de Armadura', s.ca], ['Velocidade', s.vel], ['Ataque', signed(s.w.atk)], ['Dano', s.w.dice + (s.w.dmg ? signed(s.w.dmg) : '')], [G.D.RES[s.resId].n, s.maxRes]].concat(s.cast ? [['CD de magia', s.dc]] : []);
  const px = duas ? x + cw : x, pw = duas ? w - cw : w; let ry = K.secao('Prévia', px + 3, duas ? topo - 18 : yy + 3, pw - 9);
  for (const [k, v] of rows) { U.text(k, px + 6, ry, C.ink2); U.text(String(v), px + pw - 9, ry, C.ink, { align: 'right' }); ry += 13; }
  yy = Math.max(yy, ry) + 4;
  const dica = D.cast ? 'o seu atributo de magia (' + G.D.ATTR[D.cast].n + ')' : 'o atributo do seu ataque (' + (D.martial === 'des' || cls === 'ladino' || cls === 'monge' || cls === 'patrulheiro' ? 'Destreza' : 'Força') + ')';
  return yy + U.wrap('Dica: ' + dica + ' e a Constituição são sempre boas escolhas.', x + 6, yy, w - 16, C.mute) + 4;
}
function criaCel() {
  const U = G.UI, K = G.Kit, C = U.C, pe = U.H > U.W, T = { class: ['Escolha sua classe', 'Escolher ' + G.D.CLASSES[cls].n, 1], look: ['Apelido e aparência', pe ? 'Próximo: atributos' : 'Próximo', 2], attrs: ['Atributos', pe ? (para != null ? 'Entrar no mundo online' : 'Começar a aventura') : 'Começar', 3] }[step];
  const falta = step === 'attrs' && spent() < FREE, q = K.cabeca((para != null && pe ? 'Online · ' : '') + T[0], { dir: T[2] + ' de 3', acao: pe || step === 'class' ? null : { n: T[1], dis: falta } });
  if (q.volta) { G.A.sfx('cancel'); back(); return; }
  let { x, y, w, h } = q, vai = q.acao; if (pe) h -= 34;
  if (step === 'class') {
    const cols = pe ? 4 : 3, lin = 12 / cols, gw = pe ? w : Math.min(216, Math.floor(w * 0.42)), cw = (gw + 2) / cols, ch = pe ? 38 : Math.min(46, Math.floor((h + 3) / lin) - 2);
    G.D.CLASS_ORDER.forEach((k, i) => {
      const X = Math.round(x + (i % cols) * cw), Y = y + Math.floor(i / cols) * (ch + 2), W = Math.round(cw) - 2;
      if (U.btn(X, Y, W, ch, '', { sel: k === cls })) { cls = k; extra = {}; U.resetScroll('classe'); }
      U.img(G.R.Chars.sheet(G.LOOKS[k]), k === cls ? 16 * (Math.floor(t * 4) % 3) : 0, 0, 16, 24, X + (W >> 1) - 8, Y + Math.max(1, ((ch - 36) >> 1) + 1), 1);
      U.text(G.D.CLASSES[k].n, X + W / 2, Y + ch - 11, k === cls ? C.gold2 : C.ink, { align: 'center' });
    });
    const px = pe ? x : x + gw + 4, py = pe ? y + lin * (ch + 2) + 1 : y, pw = pe ? w : w - gw - 4, ph = pe ? h - lin * (ch + 2) - 1 : h - 33;
    U.panel(px, py, pw, ph, 'inset'); K.rola('classe', px + 1, py + 1, pw - 2, ph - 2, (y0) => classeCel(px, y0, pw));
    if (!pe) vai = U.btn(px, U.H - 35, pw, 30, T[1], { sel: true });
  } else if (step === 'look') editorCel(x, y, w, h);
  else { U.panel(x, y, w, h, 'inset'); K.rola('attrs', x + 1, y + 1, w - 2, h - 2, (y0) => atributosCel(x, y0, w)); }
  if (pe) vai = U.btn(x, U.H - 35, w, 30, falta ? 'Distribua os ' + (FREE - spent()) + ' pontos' : T[1], { sel: !falta, dis: falta, icon: step === 'attrs' ? 'star' : null });
  if (!vai) return;
  if (step === 'class') avanca(); else if (step === 'look') { step = 'attrs'; U.resetScroll('attrs'); G.A.sfx('confirm'); } else finish();
}
// troca de classe: a aparência acompanha, a não ser que a pessoa já tenha mexido nela
function avanca() { if (!ed.touched) ed.look = Lk().clean(G.LOOKS[cls]); ed.cls = cls; step = 'look'; G.A.sfx('confirm'); }
function finish() {
  const o = { name: Lk().nick(ed.name), look: Lk().clean(ed.look), g: ed.g };
  G.A.sfx('confirm');
  if (para != null) { o.aberto = aberto; G.S.Online.create(para, cls, attrsNow(), o); G.Render.startTrans('fade', 0.8, () => G.scene.replace(G.SC.online, { play: para })); return; }
  G.S.Game.newGame(cls, attrsNow(), o);
  G.Render.startTrans('fade', 1, () => G.scene.replace(G.SC.explore, { newGame: true }));
}
CR.draw = function () {
  const U = G.UI;
  U.rect(0, 0, U.W, U.H, '#120d1a');
  for (let i = 0; i < 40; i++) { const a = (Math.sin(t + i * 1.7) + 1) / 2; U.alpha(a * 0.5, () => U.rect((i * 97) % U.W, (i * 53) % U.H, 1, 1, '#feae34')); }
  if (U.toque) { criaCel(); return; }
  const passo = { class: 1, look: 2, attrs: 3 }[step];
  U.text((para != null ? 'Personagem online · ' : '') + 'passo ' + passo + ' de 3', U.W - 10, U.H - 48, U.C.mute, { align: 'right' });
  if (step === 'class') {
    U.text('Escolha sua classe', U.W / 2, 8, U.C.gold, { s: 2, align: 'center' });
    U.text(U.cabe(U.W - 16, 'Cada classe tem árvore de habilidades, recurso e estilo próprios. Apelido e aparência vêm no próximo passo.', 'Cada classe tem árvore de habilidades, recurso e estilo próprios.'), U.W / 2, 30, U.C.ink2, { align: 'center' });
    const gw = Math.min(260, Math.floor(U.W * 0.42)), cols = 3, cw = Math.floor((gw - 8) / cols), ch = Math.floor((U.H - 90) / 4) - 3;
    const gx = 10, gy = 46;
    G.D.CLASS_ORDER.forEach((k, i) => {
      const x = gx + (i % cols) * (cw + 4), y = gy + Math.floor(i / cols) * (ch + 4);
      const C = G.D.CLASSES[k];
      if (U.btn(x, y, cw, ch, '', { sel: k === cls })) { cls = k; extra = {}; U.resetScroll('classe'); G.A.sfx('click'); }
      const frame = k === cls ? 16 * (Math.floor(t * 4) % 3) : 0;
      const sc = ch >= 56 ? 2 : 1;
      U.img(G.R.Chars.sheet(G.LOOKS[k]), frame, 0, 16, 24, x + cw / 2 - 8 * sc, y + 3, sc);
      U.text(C.n, x + cw / 2, y + ch - 12, k === cls ? U.C.gold2 : U.C.ink, { align: 'center' });
    });
    const px = gx + gw + 8, pw = U.W - px - 10;
    classPanel(px, 46, pw, U.H - 96);
    if (U.btn(U.W - 170, U.H - 34, 160, 24, 'Escolher ' + G.D.CLASSES[cls].n, { icon: 'up', left: 1 })) avanca();
    if (U.btn(10, U.H - 34, 90, 24, 'Voltar')) back();
  } else if (step === 'look') {
    U.text('Apelido e aparência', U.W / 2, 8, U.C.gold, { s: 2, align: 'center' });
    const w = Math.min(U.W - 16, 620), x = Math.round(U.W / 2 - w / 2);
    editor(x, 32, w, U.H - 84);
    if (U.btn(U.W - 170, U.H - 34, 160, 24, 'Atributos', { icon: 'up', left: 1 })) { step = 'attrs'; G.A.sfx('confirm'); }
    if (U.btn(10, U.H - 34, 90, 24, 'Voltar')) back();
  } else {
    const C = G.D.CLASSES[cls], nome = edNome();
    U.text('Atributos', U.W / 2, 8, U.C.gold, { s: 2, align: 'center' });
    U.text('Distribua ' + FREE + ' pontos extras (máximo ' + CAP + ' na criação). Depois, cada nível dá +' + G.D.ATTR_PER_LVL + ' pontos.', U.W / 2, 30, U.C.ink2, { align: 'center' });
    const w = Math.min(U.W - 20, 560), x = Math.round(U.W / 2 - w / 2), y = 48, h = U.H - 100;
    U.panel(x, y, w, h);
    const largo = w >= 470, ax = x + (largo ? 100 : 14); // em telas estreitas o herói sai para os números caberem
    if (largo) {
      preview(x + 18, y + 16, 4, ed.look, 0);
      U.text(U.fit(nome, 88), x + 50, y + 118, U.C.gold2, { align: 'center' });
      if (nome !== G.S.Char.nameOf(cls, ed.g)) U.text(G.S.Char.nameOf(cls, ed.g), x + 50, y + 130, U.C.mute, { align: 'center' });
    }
    const A = attrsNow(), left = FREE - spent();
    U.text('Pontos restantes: ' + left, ax, y + 12, left ? U.C.gold2 : U.C.good);
    let yy = y + 28;
    for (const a of G.D.ATTRS) {
      const v = A[a], m = mod(v), add = extra[a] | 0;
      U.text(G.D.ATTR[a].n, ax, yy + 4, U.C.ink);
      if (U.hover(ax - 4, yy, 96, 16)) U.tip([{ t: G.D.ATTR[a].n, c: '#feae34' }, { t: G.D.ATTR[a].d }]);
      if (U.btn(ax + 96, yy, 18, 16, '-', { dis: !add })) { extra[a] = add - 1; }
      U.text(String(v), ax + 130, yy + 4, add ? U.C.gold2 : U.C.ink, { align: 'center' });
      if (U.btn(ax + 146, yy, 18, 16, '+', { dis: !left || v >= CAP })) { extra[a] = add + 1; G.A.sfx('click'); }
      U.text(signed(m), ax + 184, yy + 4, m >= 0 ? U.C.good : U.C.bad, { align: 'right' });
      if (C.cast === a) U.text('magia', ax + 192, yy + 4, U.C.blue);
      if (C.saves.includes(a)) U.text('resist.', ax + (C.cast === a ? 224 : 192), yy + 4, U.C.mute);
      yy += 20;
    }
    const pc = previewChar(), s = G.S.Char.stats(pc);
    const sx = largo ? x + 366 : ax + 262, cabe = (a, b) => (U.tw(a) + 30 > x + w - 14 - sx ? b : a);
    U.text('Prévia', sx, y + 12, U.C.gold);
    const rows = [['Vida', s.maxHp], [cabe('Classe de Armadura', 'CA'), s.ca], [cabe('Velocidade', 'Veloc.'), s.vel], ['Ataque', signed(s.w.atk)], ['Dano', s.w.dice + (s.w.dmg ? signed(s.w.dmg) : '')], [G.D.RES[s.resId].n, s.maxRes]];
    if (s.cast) rows.push([cabe('CD de magia', 'CD mag.'), s.dc]);
    let ry = y + 28;
    for (const [k, v] of rows) { U.text(k, sx, ry, U.C.ink2); U.text(String(v), x + w - 14, ry, U.C.ink, { align: 'right' }); ry += 13; }
    const dica = C.cast ? 'o seu atributo de magia (' + G.D.ATTR[C.cast].n + ')' : 'o atributo do seu ataque (' + (C.martial === 'des' || cls === 'ladino' || cls === 'monge' || cls === 'patrulheiro' ? 'Destreza' : 'Força') + ')';
    U.wrap('Dica: ' + dica + ' e a Constituição são sempre boas escolhas, mas não existe build errada — explore!', ax, y + h - 40, x + w - ax - 20, U.C.mute);
    if (U.btn(U.W - 190, U.H - 34, 180, 24, para != null ? 'Entrar no mundo online' : 'Começar a aventura', { icon: 'star', left: 1, dis: left > 0, tip: left > 0 ? 'Distribua todos os pontos' : null })) finish();
    if (U.btn(10, U.H - 34, 90, 24, 'Voltar')) back();
  }
};
} // fim do escopo

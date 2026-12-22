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
let step = 'class', cls = 'guerreiro', extra = {}, t = 0, para = null;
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
// ---------------------------------------------------------------- editor reaberto pelo menu (só aparência e apelido)
const SK = { mouse: 'free', overlay: true };
G.SC.skin = SK;
SK.enter = function () { const h = G.st.hero; t = 0; edOpen(G.S.Char.semApelido(h) ? '' : h.name, h.look, h.cls, h.g); };
SK.exit = function () { G.TextField.close(); };
SK.update = function (dt) { t += dt; if (G.Input.p('Escape')) { G.A.sfx('cancel'); G.scene.pop(); } };
SK.draw = function () {
  const U = G.UI;
  U.rect(0, 0, U.W, U.H, '#120d1a');
  U.text('Aparência', U.W / 2, 8, U.C.gold, { s: 2, align: 'center' });
  const w = Math.min(U.W - 16, 620), x = Math.round(U.W / 2 - w / 2);
  editor(x, 32, w, U.H - 74);
  if (U.btn(x + w - 150, U.H - 34, 150, 24, 'Usar esta aparência', { icon: 'star', left: 1 })) {
    const h = G.st.hero;
    h.look = Lk().clean(ed.look); h.name = edNome(); h.g = ed.g;
    G.A.sfx('confirm'); G.emit('heroLook'); G.S.Save.auto(true); G.scene.pop();
    return;
  }
  if (U.btn(x, U.H - 34, 90, 24, 'Cancelar')) G.scene.pop();
};
// ---------------------------------------------------------------- criação
CR.enter = function (arg) {
  para = arg && arg.online != null ? arg.online : null;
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
function finish() {
  const o = { name: Lk().nick(ed.name), look: Lk().clean(ed.look), g: ed.g };
  G.A.sfx('confirm');
  if (para != null) { G.S.Online.create(para, cls, attrsNow(), o); G.Render.startTrans('fade', 0.8, () => G.scene.replace(G.SC.online, { play: para })); return; }
  G.S.Game.newGame(cls, attrsNow(), o);
  G.Render.startTrans('fade', 1, () => G.scene.replace(G.SC.explore, { newGame: true }));
}
CR.draw = function () {
  const U = G.UI;
  U.rect(0, 0, U.W, U.H, '#120d1a');
  for (let i = 0; i < 40; i++) { const a = (Math.sin(t + i * 1.7) + 1) / 2; U.alpha(a * 0.5, () => U.rect((i * 97) % U.W, (i * 53) % U.H, 1, 1, '#feae34')); }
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
    if (U.btn(U.W - 170, U.H - 34, 160, 24, 'Escolher ' + G.D.CLASSES[cls].n, { icon: 'up', left: 1 })) {
      // troca de classe: a aparência acompanha, a não ser que a pessoa já tenha mexido nela
      if (!ed.touched) ed.look = Lk().clean(G.LOOKS[cls]);
      ed.cls = cls; step = 'look'; G.A.sfx('confirm');
    }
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

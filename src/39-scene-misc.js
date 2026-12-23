// =====================================================================
//  ELDORIA · telas de serviço: loja, ferreiro, estalagem, guilda,
//  mestre de habilidades, salvar/carregar, derrota e epílogo
// =====================================================================
{
const U = () => G.UI;
const frame = (title, w, h) => { const u = U(); u.alpha(0.6, () => u.rect(0, 0, u.W, u.H, '#0a0710')); const W = Math.min(u.W - 12, w), H = Math.min(u.H - 12, h); const x = Math.round(u.W / 2 - W / 2), y = Math.round(u.H / 2 - H / 2); u.panel(x, y, W, H); u.title(title, x + 3, y + 3, W - 6); return { x, y, w: W, h: H }; };
const closeBtn = (f, label) => { const u = U(); return u.btn(f.x + f.w - 66, f.y + f.h - 24, 58, 18, label || 'Sair') || G.Input.p('Escape'); };
function discount() { let d = 0; for (const c of G.S.Party.members()) { const s = G.S.Char.stats(c); d = Math.max(d, (s.M.discount || 0) + Math.max(0, s.md.car) * 0.02); } return Math.min(0.4, d); }
const buyPrice = (it) => Math.max(1, Math.round(G.S.Items.price(it) * (1 - discount())));
function whoCanUse(it) { const b = G.S.Items.base(it); if (b.stack || b.slot === 'quest') return null; const ok = G.S.Party.all().filter((c) => !G.S.Char.canEquip(c, it)).map((c) => c.name); return ok.length ? 'Pode usar: ' + ok.join(', ') : 'Ninguém do grupo pode usar'; }
// ------------------------------------------------------------ LOJA / FERREIRO
const SH = { mouse: 'free', overlay: true };
G.SC.shop = SH;
let shopId = null, shopTab = 'buy';
function stock(id) {
  const S = G.D.SHOPS[id], W = G.st.world;
  W.shops = W.shops || {};
  const lvl = Math.max(S.lvl, G.st.hero.lvl);
  let st = W.shops[id];
  if (!st || st.lvl !== lvl) {
    const items = [];
    for (const e of S.eq || []) {
      if (!G.D.ITEMS[e]) continue;
      const r = G.RNG.f();
      items.push(G.S.Items.make(e, { lvl: Math.max(1, lvl - G.RNG.int(0, 2)), rar: r < 0.08 ? 'raro' : r < 0.4 ? 'incomum' : 'comum' }));
    }
    st = W.shops[id] = { lvl, items };
  }
  return st;
}
SH.enter = function (arg) { shopId = typeof arg === 'string' ? arg : arg.id; shopTab = (arg && arg.tab) || (G.D.SHOPS[shopId].smith && !(G.D.SHOPS[shopId].cons || []).length ? 'buy' : 'buy'); U().resetScroll('shop'); };
SH.update = function () {};
// o que a aba mostra: { ic, n, c, sub, dis, tip, go }, e para o celular { p (preço), id | it, um (pilha) }
function prateleira() {
  const S = G.D.SHOPS[shopId], d = discount(), rows = [];
  if (shopTab === 'buy') {
    for (const id of S.cons || []) { const b = G.D.ITEMS[id]; if (!b) continue; const p = Math.max(1, Math.round(b.price * (1 - d))); rows.push({ id, p, ic: b.ic, n: b.n, c: '#f4ecd8', sub: p + ' ouro', dis: G.st.gold < p, tip: [{ t: b.n, c: '#feae34' }, { t: b.d || '' }, { t: 'Você tem ' + G.S.Inv.count(id), c: '#8b8398' }], go: () => { G.S.Inv.gold(-p); G.S.Inv.add(id, 1); G.A.sfx('coin'); G.emit('item', id); } }); }
    const st = stock(shopId);
    for (const it of st.items.slice()) { const p = buyPrice(it); const tip = G.S.Items.tipLines(it).slice(); const w = whoCanUse(it); if (w) tip.push({ t: w, c: '#5fb4e8' }); tip[tip.length - 1 - (w ? 1 : 0)] = { t: 'Preço: ' + p + ' ouro', c: '#feae34' }; rows.push({ it, p, ic: G.S.Items.base(it).ic, n: G.S.Items.name(it), c: G.S.Items.color(it), sub: p + ' ouro', dis: G.st.gold < p, tip, go: () => { G.S.Inv.gold(-p); st.items.splice(st.items.indexOf(it), 1); G.S.Inv.addItem(it, false); G.A.sfx('coin'); G.notify('Comprou ' + G.S.Items.name(it), G.S.Items.color(it), G.S.Items.base(it).ic); } }); }
  } else if (shopTab === 'sell') {
    for (const it of G.st.inv.slice()) {
      const b = G.S.Items.base(it); if (b.slot === 'quest' || b.slot === 'tool') continue;
      const p = G.S.Items.sellPrice(it);
      rows.push({ it, p, um: b.stack, ic: b.ic, n: G.S.Items.name(it) + (b.stack ? ' ×' + it.n : ''), c: b.stack ? '#f4ecd8' : G.S.Items.color(it), sub: '+' + p, dis: false, tip: G.S.Items.tipLines(it), go: () => { if (b.stack) G.S.Inv.remove(it.id, 1); else G.S.Inv.removeItem(it); G.S.Inv.gold(p); G.A.sfx('coin'); } });
    }
    if (!rows.length) rows.push({ n: 'Nada para vender.', dis: true, sub: '' });
  } else {
    const all = [];
    for (const c of G.S.Party.all()) for (const sl of G.D.SLOTS) if (c.eq[sl]) all.push([c.eq[sl], c.name]);
    for (const it of G.st.inv) if (!G.S.Items.base(it).stack && G.S.Items.base(it).slot !== 'quest' && G.S.Items.base(it).slot !== 'tool') all.push([it, null]);
    for (const [it, who] of all) {
      const cost = G.S.Items.upgradeCost(it), why = G.S.Items.canUpgrade(it);
      const mats = cost.mats.map(([id, n]) => n + '× ' + G.D.ITEMS[id].n + ' (tem ' + G.S.Inv.count(id) + ')').join(', ');
      rows.push({ it, who, ic: G.S.Items.base(it).ic, n: G.S.Items.name(it) + (who ? '  [' + who + ']' : ''), c: G.S.Items.color(it), sub: (it.plus || 0) >= cost.max ? 'máx.' : cost.gold + ' ouro', dis: !!why, tip: G.S.Items.tipLines(it).concat([{ sep: 1 }, { t: 'Aprimorar para +' + ((it.plus || 0) + 1) + ' (limite +' + cost.max + ')', c: '#feae34' }, { t: 'Custo: ' + cost.gold + ' ouro e ' + mats, c: '#c9b896' }, { t: why || (G.UI.toque ? 'Dá para aprimorar agora.' : 'Clique para aprimorar'), c: why ? '#e43b44' : '#63c74d' }]), go: () => { if (G.S.Items.upgrade(it)) { G.A.sfx('levelup'); G.notify('Aprimoramento pronto: ' + G.S.Items.name(it), '#fee761', 'up'); for (const c of G.S.Party.all()) G.S.Char.clampHp(c); } } });
    }
    if (!rows.length) rows.push({ n: 'Nenhum equipamento para aprimorar.', dis: true, sub: '' });
  }
  return rows;
}
const abasLoja = (S) => [['buy', 'Comprar'], ['sell', 'Vender']].concat(S.smith ? [['up', 'Aprimorar']] : []);
const icon = (n) => (G.Icons.has(n) ? n : 'quest');
// ouro à esquerda do título, nas janelas do celular
function janelaOuro(titulo, o) { const u = U(), s = fmtGold(G.st.gold), q = G.Kit.janela(titulo, Object.assign({ lado: u.tw(s) + 26 }, o)); G.Icons.draw('coin', q.X + 5, q.Y + 7); u.text(s, q.X + 19, q.Y + 8, u.C.gold); return q; }
const sai = () => { G.A.sfx('cancel'); G.scene.pop(); };
function lojaCel() {
  const u = U(), K = G.Kit, C = u.C, S = G.D.SHOPS[shopId], q = janelaOuro(S.n); if (q.fecha) { sai(); return; }
  const r = K.faixas(q.x, q.y, q.w, 25, abasLoja(S), shopTab); if (r) { shopTab = r; u.resetScroll('shop'); }
  const d = discount(), nota = shopTab === 'up' ? 'Minério, mithril, fragmentos arcanos e escamas caem de inimigos e baús.' : shopTab === 'buy' && d > 0 ? 'Preços com ' + Math.round(d * 100) + '% de desconto.' : '';
  let y = q.y + 28; if (nota) y += u.wrap(nota, q.x + 3, y + 1, q.w - 6, shopTab === 'up' ? C.mute : C.good) + 4;
  const h = q.y + q.h - y, rows = prateleira(), cols = q.w >= 400 ? 2 : 1, cw = Math.floor((q.w - 7) / cols);
  u.panel(q.x, y, q.w, h, 'inset');
  K.rola('shop', q.x + 1, y + 1, q.w - 2, h - 2, (y0) => {
    rows.forEach((o, i) => {
      const X = q.x + 4 + (i % cols) * cw, Y = y0 + 4 + Math.floor(i / cols) * 30; if (Y < y - 30 || Y > y + h) return;
      if (!o.go) { u.text(o.n, X + 6, Y + 6, C.mute); return; }
      const caro = shopTab !== 'sell' && (shopTab === 'buy' ? G.st.gold < o.p : o.dis), t2 = o.id ? 'Você tem ' + G.S.Inv.count(o.id) : o.who ? 'Em uso por ' + o.who : (o.tip[2] && o.tip[2].t && !o.um ? o.tip[2] : o.tip[1] || { t: '' }).t;
      if (K.linha(X, Y, cw - 4, 28, { ic: icon(o.ic), n: o.it ? G.S.Items.name(o.it) + (o.um ? ' ×' + o.it.n : '') : o.n, c: o.c, sub: t2, dir: o.sub.replace(' ouro', ''), dirc: caro ? C.bad : C.gold })) produto(o);
    });
    return y0 + 8 + Math.ceil(rows.length / cols) * 30;
  });
}
function produto(o) {
  const f = { t: o.it ? G.S.Items.name(o.it) : o.n, c: o.c, ic: icon(o.ic), linhas: o.tip.slice(1) }, conta = () => (o.um ? o.it.n | 0 : 1);
  if (shopTab === 'buy') {
    if (o.id) { f.linhas = f.linhas.slice(0, -1); f.sub = () => 'Você tem ' + G.S.Inv.count(o.id) + ' · ' + fmtGold(G.st.gold) + ' de ouro'; f.acoes = () => [{ n: 'Comprar por ' + o.p + ' ouro', forte: G.st.gold >= o.p, dis: G.st.gold < o.p, fica: true, fn: o.go }]; }
    else f.acoes = [{ n: o.dis ? 'Ouro insuficiente (' + o.p + ')' : 'Comprar por ' + o.p + ' ouro', forte: !o.dis, dis: o.dis, fn: o.go }];
  } else if (shopTab === 'sell') {
    if (o.um) f.sub = () => 'Você tem ' + conta() + ' · ' + fmtGold(G.st.gold) + ' de ouro';
    f.acoes = () => {
      if (!G.st.inv.includes(o.it) || conta() < 1) { G.Kit.fecha(); return []; }
      if (!o.um) return [{ n: 'Vender por ' + o.p + ' ouro', forte: true, fn: o.go }];
      const n = conta();
      return [{ n: 'Vender um por ' + o.p + ' ouro', forte: true, fica: true, fn: o.go }].concat(n > 1 ? [{ n: 'Vender os ' + n + ' por ' + o.p * n + ' ouro', fn: () => { G.S.Inv.remove(o.it.id, n); G.S.Inv.gold(o.p * n); G.A.sfx('coin'); } }] : []);
    };
  } else f.acoes = [{ n: 'Aprimorar', forte: !o.dis, dis: o.dis, fn: o.go }];
  G.folha(f);
}
SH.janela = SH.quieta = true;
SH.draw = function () {
  if (U().toque) { lojaCel(); return; }
  const u = U(), S = G.D.SHOPS[shopId];
  const f = frame(S.n, 520, 330);
  abasLoja(S).forEach(([k, n], i) => { if (u.btn(f.x + 8 + i * 92, f.y + 20, 90, 16, n, { sel: shopTab === k })) { shopTab = k; u.resetScroll('shop'); } });
  u.text(fmtGold(G.st.gold) + ' ouro', f.x + f.w - 10, f.y + 24, u.C.gold, { align: 'right' });
  const d = discount(); if (d > 0 && shopTab === 'buy') u.text('Preços com ' + Math.round(d * 100) + '% de desconto', f.x + 10, f.y + f.h - 19, u.C.good);
  const lx = f.x + 8, ly = f.y + 40, lw = f.w - 16, lh = f.h - 70, rh = 18;
  u.panel(lx, ly, lw, lh, 'inset');
  const rows = prateleira();
  const off = u.scroll('shop', lx + 2, ly + 2, lw - 4, lh - 4, rows.length * rh + 4);
  u.clip(lx + 2, ly + 2, lw - 4, lh - 4, () => {
    rows.forEach((r, i) => { const yy = ly + 4 + i * rh - off; if (yy < ly - rh || yy > ly + lh) return; if (u.btn(lx + 4, yy, lw - 14, rh - 2, r.n, { icon: r.ic ? (G.Icons.has(r.ic) ? r.ic : 'quest') : null, left: 1, tc: r.dis ? null : r.c, dis: r.dis, sub: r.sub, subc: '#feae34', tip: r.tip }) && r.go) r.go(); });
  });
  if (shopTab === 'up') u.wrap('Materiais: Minério de Ferro, Mithril, Fragmento Arcano e Escama de Dragão caem de inimigos e baús.', f.x + 10, f.y + f.h - 26, f.w - 90, u.C.mute, { maxLines: 2 });
  if (closeBtn(f)) { G.A.sfx('cancel'); G.scene.pop(); }
};
// ------------------------------------------------------------ ESTALAGEM
const IN = { mouse: 'free', overlay: true };
G.SC.inn = IN;
let innCost = 10, innMsg = '';
IN.enter = function (arg) { innCost = typeof arg === 'number' ? arg : 10 + G.st.hero.lvl * 2; innMsg = ''; };
IN.update = function () {};
function descansa() { G.S.Inv.gold(-innCost); G.Render.startTrans('fade', 1.2, () => { G.S.Party.restAll(); G.S.Save.auto(true); }); G.A.sfx('heal'); innMsg = 'Vocês descansaram. Tudo recuperado!'; }
IN.janela = IN.quieta = true;
IN.draw = function () {
  if (U().toque) {
    const u = U(), q = janelaOuro('Estalagem', { w: 300, h: U().H > U().W ? 178 : 156 }); if (q.fecha) { sai(); return; }
    let y = q.y + 2 + u.wrap('Uma cama quente recupera toda a vida e a energia do grupo e reergue quem caiu.', q.x + 3, q.y + 2, q.w - 6, u.C.ink2) + 6;
    if (u.btn(q.x, y, q.w, 30, 'Descansar (' + innCost + ' ouro)', { icon: 'moon', dis: G.st.gold < innCost, sel: G.st.gold >= innCost })) descansa();
    if (u.btn(q.x, y + 33, q.w, 30, 'Salvar o jogo', { icon: 'save' })) G.scene.push(G.SC.saveui, { mode: 'save' });
    if (innMsg) u.wrap(innMsg, q.x + 3, y + 70, q.w - 6, u.C.good); else if (G.st.gold < innCost) u.wrap('Falta ouro para o quarto.', q.x + 3, y + 70, q.w - 6, u.C.bad);
    return;
  }
  const u = U(), f = frame('Estalagem', 300, 150);
  u.wrap('Uma cama quente recupera toda a vida e a energia do grupo e reergue quem caiu.', f.x + 12, f.y + 22, f.w - 24, u.C.ink2);
  if (u.btn(f.x + 12, f.y + 60, f.w - 24, 18, 'Descansar (' + innCost + ' ouro)', { icon: 'moon', left: 1, dis: G.st.gold < innCost })) descansa();
  if (u.btn(f.x + 12, f.y + 82, f.w - 24, 18, 'Salvar o jogo', { icon: 'save', left: 1 })) G.scene.push(G.SC.saveui, { mode: 'save' });
  if (innMsg) u.text(innMsg, f.x + 12, f.y + 106, u.C.good);
  if (closeBtn(f)) { G.A.sfx('cancel'); G.scene.pop(); }
};
// ------------------------------------------------------------ GUILDA
const GU = { mouse: 'free', overlay: true };
G.SC.guild = GU;
let gTown = null;
GU.enter = function (arg) { gTown = (arg && arg.town) || G.st.world.map; };
GU.update = function () {};
function guildaCel() {
  const u = U(), K = G.Kit, C = u.C, q = K.janela('Quadro da Guilda'), R = G.S.Guild.rank(), g = G.st.guild, next = G.S.Guild.RANKS[g.rank + 1]; if (q.fecha) { sai(); return; }
  u.text('Patente: ', q.x + 3, q.y + 1, C.ink2); u.text(R.n, q.x + 3 + u.tw('Patente: '), q.y + 1, R.c);
  u.text('Pontos: ' + g.pts + (next ? ' / ' + next.pts + ' para ' + next.n : ' (máxima)'), q.x + 3, q.y + 13, C.mute);
  const y = q.y + 28, h = q.h - 28, ids = G.S.Guild.board(gTown), cols = q.w >= 400 ? 2 : 1, cw = Math.floor((q.w - 6) / cols);
  u.panel(q.x, y, q.w, h, 'inset');
  K.rola('guilda', q.x + 1, y + 1, q.w - 2, h - 2, (y0) => {
    if (!ids.length) return y0 + 8 + u.wrap('Nenhum contrato disponível aqui no momento.', q.x + 8, y0 + 8, q.w - 16, C.mute) + 8;
    const cs = Array(cols).fill(y0 + 4), w = cw - 4;
    ids.forEach((id, i) => {
      const d = G.D.QUESTS[id], m = G.st.quests[id], c = i % cols, X = q.x + 4 + c * cw, Y = cs[c], ht = 74 + u.wrapH(d.d, w - 14), nv = 'nv ' + d.lvl + ' · ' + d.gpts + ' pt' + (d.gpts > 1 ? 's' : '');
      u.rect(X, Y, w, ht, '#3a2f48'); u.rect(X + 1, Y + 1, w - 2, ht - 2, '#241d2e');
      u.text(u.fit(d.n, w - 18 - u.tw(nv)), X + 6, Y + 6, C.gold2); u.text(nv, X + w - 6, Y + 6, C.mute, { align: 'right' });
      let yy = Y + 19 + u.wrap(d.d, X + 6, Y + 19, w - 14, C.ink2) + 3; u.text('Paga ' + d.rew.gold + ' ouro e ' + d.rew.xp + ' XP', X + 6, yy, C.gold); yy += 16;
      if (!m) { if (u.btn(X + 5, yy, w - 10, 26, 'Aceitar', { icon: 'quest' })) G.S.Quest.start(id); }
      else if (G.S.Guild.canTurnIn(id)) { if (u.btn(X + 5, yy, w - 10, 26, 'Entregar', { icon: 'coin', sel: true })) G.S.Guild.turnIn(id); }
      else u.text(u.fit(G.S.Quest.stageText(id), w - 14), X + w / 2, yy + 9, C.blue, { align: 'center' });
      cs[c] = Y + ht + 4;
    });
    return Math.max(...cs) + 2;
  });
}
GU.janela = GU.quieta = true;
GU.draw = function () {
  if (U().toque) { guildaCel(); return; }
  const u = U(), f = frame('Quadro da Guilda dos Aventureiros', 470, 300);
  const R = G.S.Guild.rank(), g = G.st.guild, next = G.S.Guild.RANKS[g.rank + 1];
  u.text('Patente: ', f.x + 12, f.y + 22, u.C.ink2); u.text(R.n, f.x + 60, f.y + 22, R.c);
  u.text('Pontos: ' + g.pts + (next ? ' / ' + next.pts + ' para ' + next.n : ' (máxima)'), f.x + f.w - 12, f.y + 22, u.C.ink2, { align: 'right' });
  const ids = G.S.Guild.board(gTown);
  let y = f.y + 38;
  if (!ids.length) u.wrap('Nenhum contrato disponível aqui no momento.', f.x + 12, y, f.w - 24, u.C.mute);
  for (const id of ids) {
    const d = G.D.QUESTS[id], q = G.st.quests[id];
    u.panel(f.x + 8, y, f.w - 16, 62, 'inset');
    u.text(d.n, f.x + 14, y + 5, u.C.gold2);
    u.text('Nível ' + d.lvl + ' · ' + d.gpts + ' pt' + (d.gpts > 1 ? 's' : ''), f.x + f.w - 14, y + 5, u.C.mute, { align: 'right' });
    u.wrap(d.d, f.x + 14, y + 16, f.w - 120, u.C.ink2, { maxLines: 2 });
    u.text('Recompensa: ' + d.rew.gold + ' ouro · ' + d.rew.xp + ' XP', f.x + 14, y + 46, u.C.gold);
    const bx = f.x + f.w - 100;
    if (!q) { if (u.btn(bx, y + 40, 86, 16, 'Aceitar', { icon: 'quest', left: 1 })) G.S.Quest.start(id); }
    else if (G.S.Guild.canTurnIn(id)) { if (u.btn(bx, y + 40, 86, 16, 'Entregar', { icon: 'coin', left: 1, sel: true })) G.S.Guild.turnIn(id); }
    else u.text(G.S.Quest.stageText(id), bx + 84, y + 44, u.C.blue, { align: 'right' });
    y += 66;
  }
  if (closeBtn(f)) { G.A.sfx('cancel'); G.scene.pop(); }
};
// ------------------------------------------------------------ MESTRE DE HABILIDADES
const TR = { mouse: 'free', overlay: true };
G.SC.trainer = TR;
TR.enter = function () {};
TR.update = function () {};
function devolveHab(c, custo) { G.S.Inv.gold(-custo); G.S.Tree.reset(c); G.A.sfx('magic'); G.notify(c.name + ' pode redistribuir as habilidades.', '#5fd3c7'); }
function devolveAttr(c, custo) {
  G.S.Inv.gold(-custo);
  c.attrs = Object.assign({}, c.attrs0 || (c.comp && G.D.COMPS[c.comp] && G.D.COMPS[c.comp].attrs) || G.D.CLASSES[c.cls].base);
  c.apts = (c.lvl - 1) * G.D.ATTR_PER_LVL; G.S.Char.clampHp(c); G.A.sfx('magic');
  G.notify(c.name + ' pode redistribuir os atributos.', '#5fd3c7');
}
function mestreCel() {
  const u = U(), K = G.Kit, C = u.C, q = janelaOuro(U().W < 260 ? 'Mestre' : 'Mestre de Habilidades'); if (q.fecha) { sai(); return; }
  u.panel(q.x, q.y, q.w, q.h, 'inset');
  K.rola('mestre', q.x + 1, q.y + 1, q.w - 2, q.h - 2, (y0) => {
    let y = y0 + 6 + u.wrap('Redistribuir custa ouro e devolve todos os pontos: os de habilidade voltam para a árvore, e os atributos voltam ao início.', q.x + 7, y0 + 6, q.w - 18, C.ink2) + 4;
    for (const c of G.S.Party.all()) {
      const cT = 25 * c.lvl, cA = 40 * c.lvl, m = Math.floor((q.w - 14) / 2), n = G.S.Tree.spent(c);
      u.rect(q.x + 4, y, q.w - 10, 56, '#3a2f48'); u.rect(q.x + 5, y + 1, q.w - 12, 54, '#241d2e');
      u.img(G.R.Chars.sheet(c.look), 0, 0, 16, 24, q.x + 8, y + 2, 1); u.text(u.fit(c.name, q.w - 80), q.x + 29, y + 5, C.ink); u.text(G.S.Char.semApelido(c) ? 'nv ' + c.lvl : G.S.Char.className(c) + ', nv ' + c.lvl, q.x + 29, y + 16, C.mute);
      if (u.btn(q.x + 7, y + 28, m - 1, 25, 'Habilidades: ' + cT, { dis: G.st.gold < cT || !n })) G.folha({ t: 'Devolver habilidades?', look: c.look, sub: c.name, linhas: 'Devolve ' + n + ' pontos de habilidade por ' + cT + ' de ouro. Você distribui de novo na aba Árvore.', acoes: [{ n: 'Redistribuir', forte: true, fn: () => devolveHab(c, cT) }], fechar: 'Agora não' });
      if (u.btn(q.x + 7 + m, y + 28, m - 1, 25, 'Atributos: ' + cA, { dis: G.st.gold < cA || c.lvl <= 1 })) G.folha({ t: 'Devolver atributos?', look: c.look, sub: c.name, linhas: 'Os atributos voltam ao início e você recebe ' + (c.lvl - 1) * G.D.ATTR_PER_LVL + ' pontos para distribuir, por ' + cA + ' de ouro.', acoes: [{ n: 'Redistribuir', forte: true, fn: () => devolveAttr(c, cA) }], fechar: 'Agora não' });
      y += 59;
    }
    return y + 2;
  });
}
TR.janela = TR.quieta = true;
TR.draw = function () {
  if (U().toque) { mestreCel(); return; }
  const u = U(), f = frame('Mestre de Habilidades', 470, 280);
  let y = f.y + 30 + u.wrap('Redistribuir custa ouro, mas devolve todos os pontos para você montar a build de novo. Atributos voltam aos valores iniciais e todos os pontos ganhos por nível retornam.', f.x + 12, f.y + 22, f.w - 24, u.C.ink2);
  const L = G.S.Party.all(), y0 = y, lh = f.y + f.h - 28 - y0, off = u.scroll('mestre', f.x + 6, y0 - 4, f.w - 12, lh, L.length * 24 + 2);
  u.clip(f.x + 6, y0 - 4, f.w - 12, lh, () => { for (let i = 0; i < L.length; i++) {
    const c = L[i], costT = 25 * c.lvl, costA = 40 * c.lvl; y = y0 + i * 24 - off; if (y < y0 - 28 || y > y0 + lh) continue;
    u.img(G.R.Chars.sheet(c.look), 0, 0, 16, 24, f.x + 12, y - 2, 1);
    u.text(u.fit(c.name, f.w - 316) + ' · Nv ' + c.lvl, f.x + 32, y + 4, u.C.ink);
    if (u.btn(f.x + f.w - 250, y, 116, 16, 'Habilidades ' + costT + 'g', { dis: G.st.gold < costT || !G.S.Tree.spent(c), tip: 'Devolve ' + G.S.Tree.spent(c) + ' pontos de habilidade' })) devolveHab(c, costT);
    if (u.btn(f.x + f.w - 128, y, 116, 16, 'Atributos ' + costA + 'g', { dis: G.st.gold < costA || c.lvl <= 1, tip: 'Atributos voltam ao início; recebe ' + (c.lvl - 1) * G.D.ATTR_PER_LVL + ' pontos' })) devolveAttr(c, costA);
  } });
  if (closeBtn(f)) { G.A.sfx('cancel'); G.scene.pop(); }
};
// ------------------------------------------------------------ SALVAR / CARREGAR
const SV = { mouse: 'free', overlay: true };
G.SC.saveui = SV;
let svMode = 'save', svTitle = '', svConfirm = null, svMsg = '', svPressa = false;
SV.enter = function (arg) { svMode = (arg && arg.mode) || 'save'; svTitle = (arg && arg.title) || (svMode === 'save' ? 'Salvar jogo' : 'Carregar jogo'); svConfirm = null; svMsg = ''; svLista = null; svPressa = false; G.UI.resetScroll('salvos'); };
SV.update = function () {};
const slotLabel = (s) => G.S.Save.nome(s);
G.on('conta', () => { svLista = null; });
const grava = (slot) => { G.S.Save.write(slot); svConfirm = null; svLista = null; svMsg = 'Jogo salvo em ' + slotLabel(slot) + '.'; G.A.sfx('save'); G.showSaveIcon(); };
const carrega = (slot) => { if (G.S.Save.load(slot)) { G.A.sfx('confirm'); G.Render.startTrans('fade', 0.6, () => { G.scene.replace(G.SC.explore); }); } };
let svLista = null, svT = -9;
// relidos de tempos em tempos, e não a cada quadro. Os Guardados vêm depois dos espaços, e só na hora de carregar
function salvos() { if (!svLista || G.time - svT > 2 || G.time < svT) { svLista = G.S.Save.list().filter((s) => !(svMode === 'save' && s.slot === 'auto')).concat(svMode === 'save' ? [] : G.S.Save.guardados()); for (const s of svLista) s.de = s.data ? G.S.Conta.origem(s.slot) : ''; svT = G.time; } return svLista; }
const eGuardado = (s) => s.slot[0] === 'g', GUARDADOS = 'Aventuras que deram lugar a outra. Continuar uma delas não apaga nenhuma.';
const apagaG = (slot) => { G.S.Save.apaga(slot); svConfirm = null; svLista = null; G.A.sfx('cancel'); };
const volta = () => { G.A.sfx('cancel'); G.scene.pop(); };
function salvosCel() { // o cartão inteiro é o botão
  const u = U(), K = G.Kit, C = u.C, q = K.janela(svTitle); if (q.fecha) { sai(); return; }
  const tudo = salvos(), l = tudo.filter((s) => !eGuardado(s)), gs = tudo.filter(eGuardado), cols = q.w >= 400 ? 2 : 1, cw = Math.floor((q.w + 4) / cols);
  K.rola('salvos', q.x, q.y, q.w, q.h, (y0) => {
    if (svMode === 'save') y0 += u.wrap('Escolha onde guardar a aventura.', q.x + 3, y0 + 1, q.w - 6, C.ink2) + 5;
    else { const a = G.Conta.linha(q.x + 4, y0 + 2, q.w - 8); if (a) y0 += a + 6; }
    const cartao = ({ slot, data, de }, i) => {
      const X = q.x + (i % cols) * cw, Y = y0 + Math.floor(i / cols) * 56, w = cw - 4, m = data && data.meta, vivo = svMode === 'save' || !!data;
      const toca = vivo && u.click(X, Y, w, 53), a = vivo && u.hover(X, Y, w, 53) && u.mdown;
      u.rect(X, Y, w, 53, vivo ? '#8f6c3a' : '#3a2f48'); u.rect(X + 1, Y + 1, w - 2, 51, a ? C.btnH : vivo ? '#2b2238' : '#1a1423');
      u.rect(X + 5, Y + 5, 34, 43, '#15111d');
      if (!m) { u.text(slotLabel(slot), X + 46, Y + 14, C.gold); u.text('vazio', X + 46, Y + 27, C.mute); }
      else {
        const cls = G.S.Char.nameOf(m.cls, m.g), nome = m.nome && m.nome !== cls ? m.nome : cls, tm = Math.floor(m.time / 3600) + 'h' + String(Math.floor((m.time % 3600) / 60)).padStart(2, '0'), D = new Date(data.at), dois = (n) => String(n).padStart(2, '0');
        u.clip(X + 5, Y + 5, 34, 43, () => u.img(G.R.Chars.one(m.look ? G.S.Look.clean(m.look, m.cls) : G.LOOKS[m.cls] || G.LOOKS.guerreiro), 0, 0, 16, 24, X + 6, Y + 6, 2));
        u.text(slotLabel(slot), X + w - 6, Y + 5, C.gold, { align: 'right' }); u.text(u.fit(nome, w - 58 - u.tw(slotLabel(slot))), X + 45, Y + 5, C.ink);
        u.text(u.fit((nome !== cls ? cls + ', ' : '') + 'nível ' + m.lvl, w - 52), X + 45, Y + 17, C.ink2); u.text(u.fit((m.place || '') + (de ? ' · ' + de : ''), w - 52), X + 45, Y + 28, C.ink2);
        u.text(u.fit(tm + ' de jogo · ' + dois(D.getDate()) + '/' + dois(D.getMonth() + 1) + ' às ' + dois(D.getHours()) + ':' + dois(D.getMinutes()), w - 52), X + 45, Y + 39, C.mute);
      }
      if (!toca) return; G.A.sfx('click');
      const feito = () => { grava(slot); G.notify(svMsg, C.good, 'save'); };
      if (slot[0] === 'g') G.folha({ t: (m.nome || 'Aventura') + ', nível ' + m.lvl, ic: 'save', linhas: 'Continuar esta aventura? A que está no automático vem para os Guardados, se ainda não estiver em outro espaço.', acoes: [{ n: 'Continuar', ic: 'up', forte: true, fn: () => carrega(slot) }, { n: 'Apagar', col: '#4a1f2a', fn: () => G.folha({ t: 'Apagar esta aventura?', ic: 'skull', linhas: G.S.Conta.tem ? 'Ela some para sempre, aqui e nos outros aparelhos da conta.' : 'Ela some para sempre deste aparelho.', acoes: [{ n: 'Apagar para sempre', col: '#7a1f2a', fn: () => apagaG(slot) }], fechar: 'Manter' }) }] });
      else if (svMode !== 'save') carrega(slot); else if (!data) feito();
      else G.folha({ t: 'Gravar por cima?', ic: 'save', linhas: 'O que está salvo em ' + slotLabel(slot) + ' dá lugar ao jogo de agora.', acoes: [{ n: 'Salvar aqui', forte: true, fn: feito }], fechar: 'Cancelar' });
    };
    l.forEach(cartao); y0 += Math.ceil(l.length / cols) * 56; if (!gs.length) return y0;
    y0 = K.secao('Guardados', q.x, y0 + 2, q.w - 4); y0 += u.wrap(GUARDADOS, q.x + 4, y0, q.w - 12, C.mute) + 4;
    gs.forEach(cartao); return y0 + Math.ceil(gs.length / cols) * 56;
  });
}
SV.janela = SV.quieta = true;
SV.draw = function () {
  if (svMode === 'load' && !svPressa && G.S.Conta.espera()) { if (G.Conta.esperando(svTitle, volta)) svPressa = true; return; }
  if (U().toque) { salvosCel(); return; }
  const u = U(), f = frame(svTitle, 420, 250), l = salvos(), ng = l.filter(eGuardado).length;
  // sem guardados, tudo cabe na janela; com eles, a lista rola
  const total = l.length * 42 + (ng ? 27 : 0) - 4, h = f.h - 50, off = ng ? u.scroll('salvos', f.x + 6, f.y + 21, f.w - 10, h, total) : 0;
  let y = f.y + 22 - off;
  const linhas = () => { for (const { slot, data, de } of l) {
    if (slot[0] === 'g' && l.find(eGuardado).slot === slot) { u.text('Guardados', f.x + 12, y + 3, u.C.gold); u.text(u.fit(GUARDADOS, f.w - 40), f.x + 12, y + 14, u.C.mute); y += 27; }
    if (ng && (y > f.y + 21 + h || y < f.y - 20)) { y += 42; continue; }
    u.panel(f.x + 8, y, f.w - (ng ? 21 : 16), 38, 'inset');
    u.text(slotLabel(slot), f.x + 14, y + 5, u.C.gold);
    if (data) {
      const m = data.meta, cls = G.S.Char.nameOf(m.cls, m.g), nome = m.nome && m.nome !== cls ? m.nome + ', ' + cls : cls;
      u.img(G.R.Chars.one(m.look ? G.S.Look.clean(m.look, m.cls) : G.LOOKS[m.cls] || G.LOOKS.guerreiro), 0, 0, 16, 24, f.x + 70, y + 7, 1);
      u.text(u.fit(nome + ' · Nível ' + m.lvl + ' · ' + m.place, f.w - 190), f.x + 90, y + 5, u.C.ink);
      const tm = Math.floor(m.time / 3600) + 'h' + String(Math.floor((m.time % 3600) / 60)).padStart(2, '0');
      u.text(u.fit(tm + ' · ' + new Date(data.at).toLocaleString('pt-BR') + (de ? ' · ' + de : '') + (m.quest ? ' · ' + m.quest : ''), f.w - 190), f.x + 90, y + 17, u.C.mute);
    } else u.text('— vazio —', f.x + 90, y + 11, u.C.mute);
    const bx = f.x + f.w - (ng ? 100 : 96);
    if (slot[0] === 'g') {
      const conf = svConfirm === slot;
      if (u.btn(bx, y + 3, 82, 15, conf ? 'Manter' : 'Carregar')) { if (conf) svConfirm = null; else carrega(slot); }
      if (u.btn(bx, y + 20, 82, 15, conf ? 'Apagar mesmo' : 'Apagar', { sel: conf, tip: conf ? (G.S.Conta.tem ? 'Some para sempre, aqui e nos outros aparelhos da conta' : 'Some para sempre deste aparelho') : null })) { if (conf) apagaG(slot); else svConfirm = slot; }
    } else if (svMode === 'save') {
      const conf = svConfirm === slot;
      if (u.btn(bx, y + 10, 82, 18, conf ? 'Confirmar?' : 'Salvar', { sel: conf })) {
        if (data && !conf) svConfirm = slot;
        else grava(slot);
      }
    } else if (data) {
      if (u.btn(bx, y + 10, 82, 18, 'Carregar')) carrega(slot);
    }
    y += 42;
  } };
  if (ng) u.clip(f.x + 6, f.y + 21, f.w - 10, h, linhas); else linhas();
  if (svMsg) u.text(svMsg, f.x + 12, f.y + f.h - 19, u.C.good); else if (svMode === 'load') G.Conta.linha(f.x + 12, f.y + f.h - 19, f.w - 90);
  if (closeBtn(f, 'Voltar')) volta();
};
// ------------------------------------------------------------ DERROTA
const GO = { mouse: 'free' };
G.SC.gameover = GO;
let goT = 0, goSalvo;
GO.enter = function () { goT = 0; goSalvo = undefined; G.A.music('title'); };
GO.update = function (dt) { goT += dt; };
GO.draw = function () {
  const u = U();
  u.rect(0, 0, u.W, u.H, '#0a0710');
  const a = Math.min(1, goT / 1.5), baixa = u.toque && u.H < 280, yt = u.H * (baixa ? 0.12 : 0.28);
  u.alpha(a, () => {
    u.text('Os heróis caíram', u.W / 2, yt, '#e43b44', { s: u.W < 260 ? 2 : 3, align: 'center' });
    u.text('Mas a luz da Aurora ainda não se apagou...', u.W / 2, yt + 34, u.C.ink2, { align: 'center' });
  });
  if (goT < 1) return;
  const cel = u.toque, bw = cel ? Math.min(240, u.W - 16) : 220, bh = cel ? 29 : 20, bx = Math.round(u.W / 2 - bw / 2);
  let y = Math.round(baixa ? u.H - 3 * (bh + 4) - 12 : u.H * 0.5);
  if (goSalvo === undefined) goSalvo = G.S.Save.latest();
  const latest = goSalvo;
  if (u.btn(bx, y, bw, bh, 'Carregar o último salvamento', { dis: !latest, icon: 'save', left: 1 })) { if (G.S.Save.load(latest.slot)) G.Render.startTrans('fade', 0.6, () => G.scene.replace(G.SC.explore)); }
  y += bh + (cel ? 4 : 6);
  const t = G.st && G.st.world.lastTown;
  if (u.btn(bx, y, bw, bh, cel ? u.cabe(bw - 22, 'Despertar na última cidade (−10% do ouro)', 'Acordar na cidade (−10% do ouro)') : 'Despertar na última cidade (−10% do ouro)', { dis: !t, icon: 'flag', left: 1 })) {
    G.st.gold = Math.floor(G.st.gold * 0.9);
    for (const c of G.S.Party.all()) { const s = G.S.Char.stats(c); c.ko = false; c.hp = Math.ceil(s.maxHp / 2); }
    G.st.world.map = t.map; G.st.world.x = t.x; G.st.world.y = t.y; G.st.world.dir = 0;
    G.Render.startTrans('fade', 0.6, () => { G.scene.replace(G.SC.explore); G.notify('Vocês acordam doloridos, cuidados pelos moradores.', '#c9b896'); });
  }
  y += bh + (cel ? 4 : 6);
  if (u.btn(bx, y, bw, bh, 'Menu principal', { icon: 'exit', left: 1 })) G.scene.replace(G.SC.title);
};
// ------------------------------------------------------------ EPÍLOGO
// O amanhecer do último dia: conta o que aconteceu com cada um, conforme as escolhas, e deixa continuar jogando.
const EN = { mouse: 'free' };
G.SC.ending = EN;
let enT = 0, enPos = 0, enPar = [], enL = null, enChave = '', enAlt = 0, eS = 3, ew = 320, eh = 180, enTela = null, enTelaK = '', enGente = [], enAstros = [];
G.R.aoPerder(() => { enTelaK = ''; });
const cond = (c) => G.S.Script.cond(c);
const DESTINO = {
  elina: () => 'Elina agora reza ao ar livre, alto demais. Ninguém mais pede silêncio.',
  dagna: () => 'Dagna visitou sete famílias em Drakmor. Comeu ensopado nas sete casas.',
  pip: () => 'Pip devolveu quase tudo o que roubou na vida. A guarda ainda procura um castiçal.',
  isolde: () => 'Isolde publicou "Como Dividir o Vazio em Partes Iguais". São novecentas páginas. A Academia leu duas.',
  rowan: () => 'A Capitã Rowan mandou tirar a porta da sala do conselho. Em Valdoria, ninguém mais decide nada escondido.',
  lirio: () => (cond('qdone:sq_cancao') ? 'Lírio terminou a canção do rei que virou noite. Na versão dele, amanhece.' : 'Lírio canta a saga de vocês em todas as tavernas. Na canção, ele é bem mais alto.'),
  thalia: () => 'Thalia plantou uma muda onde o Selo da Lua se quebrou. Conversa com ela todos os dias. Diz que ela responde.',
  kestrel: () => (cond('qdone:sq_cinza') ? 'Kestrel ergueu a primeira casa da vila onde nasceu. Cinza escolheu o lugar do tapete.' : 'Kestrel ergueu a primeira casa da vila onde nasceu. Avisou por carta. A carta dizia: "Pronto."'),
  borin: () => (cond('qdone:sq_irmao') ? 'Borin abriu uma taverna com o nome do irmão. É a mais barulhenta de Drakmor.' : 'Borin abriu uma taverna. É a mais barulhenta de Drakmor.'),
  shen: () => 'Mestre Shen desceu a montanha. A neve agora cai nele como em todo mundo, e ele reclama dela com muito gosto.',
  nyx: () => 'Nyx pôs um bilhete novo na porta da torre: "Pode entrar. Traga sopa."',
  ezren: () => 'Ezren abriu uma padaria. O forno é ele.',
};
function historiaFinal() {
  const f = G.st.flags, L = [], p = (t, c, o) => L.push(Object.assign({ t, c }, o));
  p('Amanheceu.', '#fee761', { s: 2 });
  p('Foi um amanhecer comum, um pouco nublado. Em Eldoria inteira, as pessoas saíram de casa para olhar.');
  p('O nome que a Ordem tinha riscado de todas as portas foi escrito de novo em cada uma delas: Aurelion.');
  if (f.final_kael) p('Kael ficou na Cidadela, de guarda, com o Vazio. Não está sozinho: recebe visitas aos domingos e escreve cartas enormes. A última começava assim: "Hoje ele me fez uma pergunta. Acho que estamos progredindo."');
  else if (f.final_sozinho) p('Você quis carregar o Vazio inteiro, e ninguém deixou. Ele agora mora um pouco em cada pessoa. Nas tardes em que o seu pedaço pesa, sempre aparece alguém com chá.');
  else p('O Vazio agora mora um pouco em cada pessoa. Às vezes bate uma tristeza sem motivo, numa tarde qualquer. Em Eldoria, aprenderam a perguntar uns aos outros: "É ele?" E a ficar por perto até passar.');
  if (f.bastiao_marcha) p('Vinte e dois velhos marcharam com você até a Cidadela. Vinte e um voltaram. A caneca do Cabo Leôncio continua cheia, e ninguém mexe nas peças dele.');
  else if (f.velhos_subiram) p('Os velhos do Último Bastião deviam ter ficado no muro. Subiram a Cidadela inteira atrás de você, reclamando dos joelhos. Nenhum se arrependeu.');
  else p('No Último Bastião, vinte e três pessoas passaram a noite no muro e viram o céu ficar azul. Ninguém gritou. Depois foram todos tomar sopa.');
  if (f.tome_sabe) p('O Cabo Tomé bateu numa porta em Pedra Clara com vinte e sete anos de atraso e um dominó debaixo do braço. Quem abriu foi o neto.');
  if (f.kael_redimido && !f.final_kael) p('Kael dormiu catorze horas. Depois começou a bater em cento e doze portas, uma por uma, para contar uma coisa boa de cada nome.');
  if (f.kael_morto) p('O retrato de Kael voltou para a parede do Bastião. Embaixo dele, Ysolde escreveu: "Ele ouviu primeiro."');
  p('Em Valdoria, o Rei Aldren acordou, perguntou por você e pediu sopa. ' + (f.provas_entregues ? 'Com as provas na mão, a Princesa Lyra desfez a Mão Cinzenta, gaveta por gaveta.' : 'Ainda há capuzes cinzentos nos porões da cidade, mas a Princesa Lyra já sabe onde procurar.'));
  if (f.diario_lido) p('Na praça do castelo, Lyra mandou ler em voz alta o nome de todos os soldados que a Coroa tinha esquecido. Levou três dias. Tobias e Martim estavam na lista.');
  p(f.sylvara_curada ? 'Em Lunaris, Sylvara dorme a noite inteira. A floresta voltou a cantar, um pouco desafinada, como sempre.' : 'Em Lunaris, Sylvara já esqueceu muitos nomes. As árvores se lembram deles por ela e os contam de novo, todas as manhãs.');
  p((f.ignaroth_purificado ? 'Sob Drakmor, Ignaroth voltou a dormir. Nas noites frias a montanha fica morna, e as crianças do forte encostam a cama na parede.' : 'Em Drakmor, as forjas ficaram apagadas uma noite inteira, em memória de um dragão. De manhã, Brunna acendeu a primeira com as próprias mãos.')
    + (f.minas_povo ? ' A mina agora é de quem trabalha nela. Todo mundo para na hora do almoço.' : f.minas_cla ? ' A mina ficou com o clã, e a dívida acabou em dois invernos, como a Matriarca prometeu.' : ''));
  p(f.acolito_poupado ? 'Em Pedra Clara, o acólito que você poupou cuida das velas da capela. Toda manhã acende uma a mais. Não diz para quem.' : 'Em Pedra Clara, o Ancião Bram pôs uma segunda pedra branca na praça. Ela tem o seu nome. As crianças já descobriram como subir nela.');
  const cs = Object.values(G.st.comps);
  for (const c of cs) if (DESTINO[c.comp]) p(DESTINO[c.comp]());
  p(cs.length ? 'E, uma vez por ano, há uma mesa reservada na Estalagem do Javali Dourado. Ninguém falta.' : 'Na Estalagem do Javali Dourado há uma mesa com o seu nome. Marta diz que é para quando você voltar com companhia.');
  p('E ' + G.textVars.oheroi() + ', de Pedra Clara? Os bardos ainda discutem o fim da canção. Deve ser porque ela não acabou.', '#feae34');
  p('Fim', '#fee761', { s: 2 });
  const mis = Object.values(G.st.quests).filter((q) => q.done && !q.failed).length;
  p('Tempo de jogo: ' + Math.floor(G.st.time / 3600) + ' h ' + Math.floor((G.st.time % 3600) / 60) + ' min · Nível ' + G.st.hero.lvl + ' · Missões concluídas: ' + mis + ' · Inimigos derrotados: ' + G.st.stats.kills, '#c9b896');
  p('Obrigado por jogar.', '#f4ecd8');
  return L;
}
EN.enter = function () {
  enT = 0; enPos = 0; enChave = ''; G.A.music('title');
  const f = G.st.flags, K = G.D.PEOPLE.kael_npc;
  enPar = historiaFinal();
  enGente = Object.values(G.st.comps).map((c) => c.look);
  if (f.kael_redimido && !f.final_kael && K && K.look) enGente.push(K.look);
  f.jogo_zerado = 1;
  G.S.Save.auto(true);
};
EN.update = function (dt) {
  enT += dt;
  const I = G.Input, corre = I.k('KeyE') || I.k('Space') || I.k('ArrowDown') || I.k('KeyS') || (G.Cel.segura && !G.Cel.arrasta);
  if (enT > 1 && !G.Cel.arrasta) enPos += dt * (corre ? 110 : 17);
};
// ---------- cenário: a colina, com Eldoria inteira ao fundo, da noite ao dia ----------
const mist = (a, b, k) => { const A = G.R.hexRgb(a), B = G.R.hexRgb(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; };
function telaFinal() {
  const R = G.Render;
  eS = G.UI.toque ? Math.max(1, Math.round(Math.min(R.H / 190, R.W / 170))) : Math.max(2, Math.round(R.H / 190)); ew = Math.ceil(R.W / eS); eh = Math.ceil(R.H / eS);
  const k = ew + 'x' + eh; if (enTelaK === k) return; enTelaK = k;
  const ceu = (cores) => { const { c, x } = G.R.mkCanvas(ew, eh), n = cores.length - 1, H = Math.round(eh * 0.8), fx = 4; for (let y = 0; y < H; y += fx) { const p = (y / H) * n, i = Math.min(n - 1, Math.floor(p)); x.fillStyle = mist(cores[i], cores[i + 1], p - i); x.fillRect(0, y, ew, fx); } return c; };
  // o mesmo desenho em duas paletas; a do dia aparece por cima da noite
  const terra = (P) => {
    const { c, x } = G.R.mkCanvas(ew, eh);
    const serra = (base, amp, f, sem, cor, neve) => { for (let X = 0; X < ew; X++) { const h = Math.round(amp * (0.55 + 0.45 * Math.sin(X * f + sem)) + amp * 0.35 * Math.sin(X * f * 2.3 + sem * 2) + hash2(X >> 1, 3, sem | 0) * 3), Y = Math.round(base - h); x.fillStyle = cor; x.fillRect(X, Y, 1, eh); if (neve && h > amp * 0.75) { x.fillStyle = neve; x.fillRect(X, Y, 1, Math.max(1, Math.round((h - amp * 0.75) * 0.7) - Math.floor(hash2(X, 5, 2) * 3))); } } };
    serra(eh * 0.6, eh * 0.2, 0.031, 2.2, P.serra, P.neve); serra(eh * 0.645, eh * 0.075, 0.023, 5, P.morro1);
    // castelo de Valdoria
    const cx = Math.round(ew * 0.23), cy = Math.round(eh * 0.625);
    x.fillStyle = P.castelo; x.fillRect(cx - 15, cy - 13, 30, 24); x.fillRect(cx - 21, cy - 20, 7, 30); x.fillRect(cx + 14, cy - 20, 7, 30); x.fillRect(cx - 4, cy - 28, 9, 38);
    for (let i = -15; i < 14; i += 4) x.fillRect(cx + i, cy - 15, 2, 2);
    x.fillStyle = P.telhado; for (const [q, w, a] of [[-22, -21, 9], [13, -21, 9], [-5, -29, 11]]) for (let j = 0; j < 5; j++) x.fillRect(cx + q + j, cy + w - j, a - j * 2, 1);
    x.fillStyle = P.janela; for (const [q, w] of [[-18, -13], [17, -13], [0, -21], [0, -15], [-9, -7], [8, -7]]) x.fillRect(cx + q, cy + w, 1, 2);
    serra(eh * 0.695, eh * 0.045, 0.04, 1, P.morro2);
    // casinhas de Pedra Clara, com a pedra branca
    const vx = Math.round(ew * 0.8), vy = Math.round(eh * 0.67);
    for (const [q, w, a, t] of [[-20, 1, 9, 0], [-8, 3, 8, 1], [10, 2, 9, 0], [22, 4, 7, 1]]) { x.fillStyle = P.parede; x.fillRect(vx + q, vy + w, a, 6); x.fillStyle = t ? P.telhado2 : P.telhado; for (let j = 0; j < 4; j++) x.fillRect(vx + q - 1 + j, vy + w - 1 - j, a + 2 - j * 2, 1); x.fillStyle = P.janela; x.fillRect(vx + q + 3, vy + w + 2, 2, 2); }
    x.fillStyle = P.pedra; x.fillRect(vx + 3, vy - 3, 3, 9); x.fillRect(vx + 2, vy, 5, 6);
    // floresta de Lunaris
    for (let X = -3; X < ew; X += 6) { const h = 9 + Math.floor(hash2(X, 1, 7) * 8), Y = Math.round(eh * 0.735 + Math.sin(X * 0.05) * 3); x.fillStyle = hash2(X, 2, 9) < 0.5 ? P.arv1 : P.arv2; x.fillRect(X + 2, Y - h, 3, h + 6); x.fillRect(X + 1, Y - h + 3, 5, h + 3); x.fillRect(X, Y - h + 7, 7, h); }
    // colina da frente
    for (let X = 0; X < ew; X++) { const Y = Math.round(topo(X)); x.fillStyle = P.grama; x.fillRect(X, Y, 1, eh); x.fillStyle = P.grama2; x.fillRect(X, Y, 1, 2); if (hash2(X, 11, 3) < 0.35) x.fillRect(X, Y - 1 - Math.floor(hash2(X, 12, 3) * 2), 1, 3); }
    for (let i = 0; i < ew * 0.9; i++) { const X = Math.floor(hash2(i, 21, 5) * ew), Y = Math.round(topo(X) + 4 + hash2(i, 22, 5) * eh * 0.3), q = hash2(i, 23, 5); x.fillStyle = q < 0.12 ? P.flor : q < 0.2 ? P.flor2 : P.grama2; x.fillRect(X, Y, q < 0.2 ? 2 : 1, q < 0.2 ? 2 : 3); }
    return c;
  };
  enTela = {
    noite: ceu(['#07050f', '#140d26', '#2b1a44', '#4a2a5c']), dia: ceu(['#3f6fae', '#7fa6d6', '#f0b89a', '#ffdf9e']),
    tn: terra({ serra: '#1c1533', neve: '#4a4470', morro1: '#171029', castelo: '#100b1e', telhado: '#0b0716', telhado2: '#0b0716', janela: '#feae34', morro2: '#120c21', parede: '#1a1230', pedra: '#6a6590', arv1: '#0d0919', arv2: '#100b1f', grama: '#0a0713', grama2: '#17112a', flor: '#2b2145', flor2: '#2b2145' }),
    td: terra({ serra: '#6a7bab', neve: '#fbf3ff', morro1: '#5d9a7a', castelo: '#d5d9ea', telhado: '#a22633', telhado2: '#2a4f9a', janela: '#5a4a6a', morro2: '#5fae62', parede: '#f1e3c4', pedra: '#ffffff', arv1: '#2f7d55', arv2: '#3f9465', grama: '#4a9a4e', grama2: '#6fcf5c', flor: '#fee761', flor2: '#f6a0c0' }),
  };
  enAstros = []; for (let i = 0; i < 110; i++) enAstros.push([Math.floor(Math.random() * ew), Math.floor(Math.random() * eh * 0.58), Math.random() * 6, Math.random() < 0.15]);
}
const topo = (X) => eh * 0.83 + ((X / ew - 0.5) ** 2) * eh * 0.36; // linha do alto da colina
function cenario() {
  telaFinal();
  const R = G.Render, x = R.wx, q0 = clamp((enT - 4) / 34, 0, 1), q = q0 * q0 * (3 - 2 * q0);
  x.globalAlpha = 1; x.drawImage(enTela.noite, 0, 0); x.globalAlpha = q; x.drawImage(enTela.dia, 0, 0);
  for (const [a, b, c, d] of enAstros) { x.globalAlpha = (1 - q) * (0.35 + 0.65 * Math.abs(Math.sin(enT * (d ? 1.8 : 0.7) + c))); x.fillStyle = d ? '#fee761' : '#f4ecd8'; x.fillRect(a, b, 1, 1); }
  const disco = (X, Y, r, cor, a) => { x.globalAlpha = a; x.fillStyle = cor; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); x.fillRect(X - w, Y + j, w * 2 + 1, 1); } };
  // a lua, exatamente onde ele a deixou
  const lx = Math.round(ew * 0.86), ly = Math.round(eh * (0.15 + q * 0.12));
  disco(lx, ly, 19, '#fee9c0', 0.10 * (1 - q)); disco(lx, ly, 12, '#f4ecd8', 1 - q * 0.62); x.fillStyle = '#c9b896'; x.globalAlpha = 0.8 - q * 0.6; x.fillRect(lx - 5, ly - 4, 4, 3); x.fillRect(lx + 3, ly + 2, 3, 2); x.fillRect(lx - 2, ly + 6, 2, 2);
  // o sol
  if (q > 0.12) { const sx = Math.round(ew * 0.5), sy = Math.round(eh * (0.78 - q * 0.36)); disco(sx, sy, 46, '#ffd98a', 0.10 * q); disco(sx, sy, 30, '#ffe6a8', 0.16 * q); disco(sx, sy, 15, '#fff2c0', Math.min(1, q * 1.6)); }
  // nuvens
  for (let i = 0; i < 5; i++) { const X = Math.round(((i * 97 + enT * (1.5 + i * 0.4)) % (ew + 90)) - 60), Y = Math.round(eh * (0.1 + (i * 0.37 % 0.32))); x.globalAlpha = 0.12 + q * 0.55; x.fillStyle = '#fff3e6'; x.fillRect(X, Y, 34 + i * 4, 3); x.fillRect(X + 6, Y - 3, 18 + i * 2, 3); x.fillRect(X + 10, Y + 3, 22, 2); }
  x.globalAlpha = 1; x.drawImage(enTela.tn, 0, 0); x.globalAlpha = q; x.drawImage(enTela.td, 0, 0); x.globalAlpha = 1;
  // passarinhos, quando já é dia
  if (q > 0.55) for (let i = 0; i < 6; i++) { const X = Math.round(((enT * (9 + i) + i * 61) % (ew + 40)) - 20), Y = Math.round(eh * 0.3 + Math.sin(enT * 0.8 + i * 2) * 8 + i * 6), b = Math.sin(enT * 9 + i) > 0 ? 1 : -1; x.globalAlpha = (q - 0.55) * 1.8; x.fillStyle = '#3a2f58'; x.fillRect(X, Y, 1, 1); x.fillRect(X - 1, Y - b, 1, 1); x.fillRect(X + 1, Y - b, 1, 1); }
  x.globalAlpha = 1;
  // todos de costas, olhando para o céu
  const pos = [[0, G.st.hero.look]]; enGente.forEach((l, i) => pos.push([(i % 2 ? -1 : 1) * (16 + Math.floor(i / 2) * 14), l]));
  const meio = Math.round(ew * 0.5);
  for (const [dx, look] of pos.reverse()) {
    const X = meio + dx - 8, Y = Math.round(topo(meio + dx)) - 20 + (Math.sin(enT * 1.6 + dx) > 0.93 ? -1 : 0);
    x.globalAlpha = 0.35; x.fillStyle = '#05030a'; x.fillRect(X + 3, Y + 21, 10, 3); x.globalAlpha = 1;
    x.drawImage(G.R.Chars.sheet(look), 0, 72, 16, 24, X, Y, 16, 24);
  }
  // a coroa feia, esquecida na grama
  { const X = meio - 5, Y = Math.round(topo(meio)) + 9; x.fillStyle = '#c9862e'; x.fillRect(X, Y + 3, 9, 2); x.fillStyle = '#feae34'; x.fillRect(X, Y, 2, 4); x.fillRect(X + 4, Y - 1, 1, 5); x.fillRect(X + 7, Y + 1, 2, 3); }
  // luz da noite sobre as pessoas
  x.globalAlpha = 0.45 * (1 - q); x.fillStyle = '#0a0720'; x.fillRect(0, 0, ew, eh); x.globalAlpha = 1;
  R.ctx.imageSmoothingEnabled = false; R.ctx.drawImage(R.wc, 0, 0, ew, eh, 0, 0, ew * eS, eh * eS);
}
EN.draw = function () {
  const u = U();
  cenario();
  // o texto sobe pelo céu e some antes de chegar à colina
  const w = Math.min(u.W - (u.toque ? 20 : 40), 400), x0 = Math.round(u.W / 2 - w / 2), fundo = Math.round(u.H * 0.66), ch = w + 'x' + u.H;
  if (ch !== enChave) { enChave = ch; enL = []; let y = 0; for (const p of enPar) { const s = p.s || 1; for (const l of G.Font.wrap(p.t, w / s)) { enL.push({ l, y, c: p.c || '#fff6e0', s }); y += 12 * s; } y += 14; } enAlt = y; }
  const fimPos = fundo + enAlt - Math.round(fundo * 0.5) - 40, max = Math.max(0, fimPos);
  if (u.wheel) enPos += u.wheel > 0 ? 40 : -40;
  if (u.toque) enPos -= G.Cel.rola('final', 0, 0, u.W, u.H - 34); // o texto também acompanha o dedo
  enPos = clamp(enPos, 0, max);
  const k = u.k, X = Math.round(u.W / 2) * k;
  for (const L of enL) {
    const y = fundo + L.y - enPos; if (y < -14 || y > fundo) continue;
    const a = clamp(Math.min((fundo - y) / 22, (y - (u.toque ? 18 : 4)) / 20), 0, 1); if (a <= 0) continue;
    u.alpha(a, () => G.Font.outline(u.ctx, L.l, X, Math.round(y) * k, L.c, k * L.s, 'center', '#1a1226'));
  }
  const pronto = enPos >= max - 1;
  if (!pronto && enT > 3) { const s = 'Segure E para ir mais rápido'; if (u.toque) u.alpha(0.8, () => u.text('Segure o dedo para ir mais rápido', u.W / 2, 7, '#c0cbdc', { align: 'center' })); else u.alpha(0.8, () => u.text(s, u.W - 8, u.H - 14, '#f4ecd8', { align: 'right' })); }
  if (enT > 3 && u.toque) {
    const pe = u.H > u.W, m = pe ? Math.min(190, Math.floor((u.W - 10) / 2)) : Math.min(150, Math.floor((u.W - 170) / 2)), x = pe ? Math.round(u.W / 2) : 0; // deitado, um botão em cada canto: o meio é de quem está na colina
    if (u.btn(pe ? x - m - 1 : 6, u.H - 33, m, 29, u.cabe(m - 6, 'Continuar explorando', 'Continuar'))) G.Render.startTrans('fade', 0.6, () => G.scene.replace(G.SC.explore));
    if (u.btn(pe ? x + 1 : u.W - m - 6, u.H - 33, m, 29, 'Menu principal')) G.scene.replace(G.SC.title);
  } else if (enT > 3) {
    if (u.btn(Math.round(u.W / 2 - 150), u.H - 28, 145, 20, 'Continuar explorando', { icon: 'map', left: 1 })) { G.Render.startTrans('fade', 0.6, () => G.scene.replace(G.SC.explore)); }
    if (u.btn(Math.round(u.W / 2 + 5), u.H - 28, 145, 20, 'Menu principal', { icon: 'exit', left: 1 })) G.scene.replace(G.SC.title);
  }
};
} // fim do escopo

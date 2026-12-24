// =====================================================================
//  ELDORIA · menu do jogo (Esc): Personagem, Habilidades, Party,
//  Inventário, Mapa, Diário e Sistema. Mouse livre.
// =====================================================================
{
const MN = { mouse: 'free', overlay: true };
G.SC.menu = MN;
const online = () => !!(G.st && G.st.online);
const TABS_H = [['char', 'Personagem', 'party'], ['tree', 'Habilidades', 'tree'], ['party', 'Party', 'swords'], ['inv', 'Inventário', 'potion'], ['map', 'Mapa', 'map'], ['diary', 'Diário', 'book'], ['sys', 'Sistema', 'gear']];
const TABS_O = TABS_H.map((t) => (t[0] === 'party' ? ['on', 'Online', 'party'] : t)); // no online a party são as outras pessoas
let charView = null;
let tab = 'char', selId = 'hero', invCat = 'arma', dtab = 'ativas', loreSel = null, partySel = 'hero', confirmQuit = false, sysView = 'main';
const U = () => G.UI;
MN.enter = function (arg) { tab = (arg && arg.tab) || tab || 'char'; const de = U().toque && G.SC.explore.menuDe(); if (de) selId = de; if (!G.S.Party.get(selId)) selId = 'hero'; confirmQuit = false; sysView = 'main'; if (online() ? tab === 'party' : tab === 'on') tab = online() ? 'on' : 'char'; falaRol = 0; };
MN.exit = function () { G.TextField.close(); G.guarda(10); };
MN.update = function () {
  const I = G.Input;
  if (online()) {
    if (I.p('KeyG')) G.On.aceita();
    if (tab === 'on') { if (I.p('Enter')) G.On.abreFala(); if (I.p('Tab')) { G.A.sfx('cancel'); G.scene.pop(); return; } }
  }
  if (I.p('Escape') || I.p('KeyI') && tab === 'inv') { G.A.sfx('cancel'); G.scene.pop(); }
};
const sel = () => G.S.Party.get(selId) || G.st.hero;
const conversa = (c) => { G.scene.pop(); G.SC.explore.runScript('talk_' + c.comp, { who: c.comp }); };
// ------------------------------------------------------------ utilidades
function memberList(x, y, w, h) { // com muita gente recrutada, a lista rola
  const u = U(), M = G.S.Party.members(), R = G.S.Party.reserve(), total = (M.length + R.length) * 28 - 2 + (R.length ? 12 : 0), bw = total > h ? w - 5 : w, off = u.scroll('lista', x, y, w, h, total);
  u.clip(x, y, w, h, () => {
    let yy = y - off;
    M.concat(R).forEach((c, i) => {
      if (i === M.length) { u.text('Reserva', x + 2, yy + 2, u.C.mute); yy += 12; }
      const on = c.id === selId;
      if (u.btn(x, yy, bw, 26, '', { sel: on })) { selId = c.id; u.resetScroll('inv'); }
      u.img(G.R.Chars.sheet(c.look), 0, 0, 16, 24, x + 3, yy + 1, 1);
      u.text(u.fit(c.name, bw - 34), x + 22, yy + 4, on ? u.C.gold2 : u.C.ink);
      u.text('Nv ' + c.lvl, x + 22, yy + 14, u.C.mute);
      if (c.apts > 0 || c.spts > 0) { u.rect(x + bw - 10, yy + 4, 7, 9, '#feae34'); u.text('!', x + bw - 8, yy + 4, '#211a2c', { sh: false }); }
      yy += 28;
    });
  });
}
const temControles = () => G.settings.controle !== 'auto' || G.Cel.comToque(); // só em aparelhos com tela de toque
G.linhasAjustes = () => (temControles() ? 7 : 6);
G.drawSettings = function (x, y, w) {
  const u = U(), S = G.settings;
  let yy = y;
  const row = (label, val, dec, inc, tip) => {
    u.text(label, x, yy + 4, u.C.ink);
    if (tip && u.hover(x, yy, w, 16)) u.tip(tip);
    if (u.btn(x + w - 92, yy, 18, 16, '−')) dec();
    u.text(val, x + w - 46, yy + 4, u.C.gold2, { align: 'center' });
    if (u.btn(x + w - 18, yy, 18, 16, '+')) inc();
    yy += 20;
  };
  const vol = (k) => [Math.round(S[k] * 10) * 10 + '%', () => { S[k] = clamp(Math.round(S[k] * 10 - 1) / 10, 0, 1); G.saveSettings(); }, () => { S[k] = clamp(Math.round(S[k] * 10 + 1) / 10, 0, 1); G.saveSettings(); G.A.sfx('click'); }];
  row('Volume da música', ...vol('music'));
  row('Volume dos efeitos', ...vol('sfx'));
  row('Velocidade das batalhas', S.battleSpeed + 'x', () => { S.battleSpeed = Math.max(1, S.battleSpeed - 1); G.saveSettings(); }, () => { S.battleSpeed = Math.min(3, S.battleSpeed + 1); G.saveSettings(); });
  row('Velocidade do texto', S.textSpeed + 'x', () => { S.textSpeed = Math.max(1, S.textSpeed - 1); G.saveSettings(); }, () => { S.textSpeed = Math.min(3, S.textSpeed + 1); G.saveSettings(); });
  const tog = (label, k, tip) => { u.text(label, x, yy + 4, u.C.ink); if (u.hover(x, yy, w, 16)) u.tip(tip); if (u.btn(x + w - 92, yy, 92, 16, S[k] ? 'Ligado' : 'Desligado', { sel: S[k] })) { S[k] = !S[k]; G.saveSettings(); } yy += 20; };
  tog('Travar o mouse na exploração', 'lockMouse', 'Durante a exploração o cursor fica escondido e travado (o navegador pede um clique). Ele é liberado nas batalhas e nos menus.');
  tog('Companheiros distribuem pontos', 'autoComp', 'Quando ligado, os companheiros gastam sozinhos os pontos de atributo e de habilidade ao subir de nível. O herói é sempre você quem decide.');
  if (temControles()) {
    const N = { auto: 'Automático', toque: 'Toque', teclas: 'Teclado' }, l = Object.keys(N);
    u.text('Controles', x, yy + 4, u.C.ink); if (u.hover(x, yy, w, 16)) u.tip('Automático: a tela de celular aparece quando você usa o dedo. Toque e Teclado escolhem sempre a mesma.');
    if (u.btn(x + w - 92, yy, 92, 16, N[S.controle] || N.auto)) { S.controle = l[(l.indexOf(S.controle) + 1) % 3]; G.saveSettings(); G.Cel.decide(); } yy += 20;
  }
  return yy - y;
};
// ------------------------------------------------------------ PERSONAGEM
function drawChar(x, y, w, h) {
  const u = U(), c = sel(), s = G.S.Char.stats(c), CL = G.D.CLASSES[c.cls];
  if (w - 156 < 150) { // tela estreita com companheiros: uma parte por vez
    const q = Math.floor(w / 3); if (!charView) charView = 'ficha';
    [['ficha', 'Resumo'], ['attr', 'Atributos'], ['eq', 'Equipamento']].forEach(([k, n], i) => { if (u.btn(x + i * q, y, q - 2, 15, n, { sel: charView === k })) charView = k; });
    if (charView === 'eq') drawEquip(c, x, y + 18, w, h - 18); else if (charView === 'attr') drawAttrs(c, s, CL, x, y + 18, w, h - 18);
    else { u.panel(x, y + 18, w, h - 18, 'inset'); drawResumo(c, s, CL, x + ((w - 150) >> 1), y + 18); }
    return;
  }
  // coluna 1
  u.panel(x, y, 150, h, 'inset');
  drawResumo(c, s, CL, x, y);
  // colunas 2 e 3: atributos e equipamento (lado a lado, ou alternando em telas estreitas)
  const rest = w - 156;
  if (rest >= 176 + 126) { drawAttrs(c, s, CL, x + 156, y, 170, h); drawEquip(c, x + 332, y, w - 332, h); return; }
  const half = Math.floor(rest / 2);
  if (u.btn(x + 156, y, half - 2, 15, 'Atributos', { sel: charView !== 'eq' })) charView = 'attr';
  if (u.btn(x + 156 + half, y, rest - half, 15, 'Equipamento', { sel: charView === 'eq', icon: rest > 190 ? 'armor' : null })) charView = 'eq';
  if (charView === 'eq') drawEquip(c, x + 156, y + 18, rest, h - 18); else drawAttrs(c, s, CL, x + 156, y + 18, rest, h - 18);
}
// retrato, vida, recurso e experiência (150 de largura)
function drawResumo(c, s, CL, x, y) {
  const u = U();
  u.img(G.R.Chars.sheet(c.look), 0, 0, 16, 24, x + 51, y + 8, 3);
  u.text(c.name, x + 75, y + 84, u.C.gold2, { align: 'center' });
  u.text(c.isHero && G.S.Char.semApelido(c) ? 'Sem apelido' : G.S.Char.className(c), x + 75, y + 95, u.C.mute, { align: 'center' });
  if (c.isHero && u.btn(x + 104, y + 6, 40, 15, 'Mudar', { tip: 'Mudar apelido e aparência' })) G.scene.push(G.SC.skin);
  let yy = y + 110;
  u.text('Nível ' + c.lvl, x + 8, yy, u.C.ink); u.text(c.lvl >= G.D.MAX_LVL ? 'máximo' : c.xp + ' / ' + G.D.xpNext(c.lvl) + ' XP', x + 142, yy, u.C.blue, { align: 'right' }); yy += 11;
  u.bar(x + 8, yy, 134, 5, c.xp, G.D.xpNext(c.lvl), '#5fb4e8'); yy += 9;
  u.text('Vida', x + 8, yy, u.C.ink); u.text(c.hp + ' / ' + s.maxHp, x + 142, yy, u.C.good, { align: 'right' }); yy += 11;
  u.bar(x + 8, yy, 134, 5, c.hp, s.maxHp, '#63c74d'); yy += 9;
  const R = G.D.RES[s.resId];
  u.text(R.n, x + 8, yy, u.C.ink); u.text(s.resKind === 'mana' ? c.mp + ' / ' + s.maxRes : 'máx. ' + s.maxRes, x + 142, yy, R.c, { align: 'right' });
  if (u.hover(x + 8, yy, 134, 10)) u.tip([{ t: R.n, c: R.c }, { t: R.d }]);
  yy += 14;
  u.text('Dado de vida d' + CL.hd + ' · Prof. +' + s.prof, x + 8, yy, u.C.ink2); yy += 11;
  if (c.comp && G.D.COMPS[c.comp]) { u.wrap(G.D.COMPS[c.comp].pers || '', x + 8, yy, 134, u.C.mute, { maxLines: 4 }); }
}
function drawAttrs(c, s, CL, x2, y, w2, h) {
  const u = U();
  let yy;
  u.panel(x2, y, w2, h, 'inset');
  u.text('Atributos', x2 + 8, y + 6, u.C.gold);
  u.text('Pontos: ' + c.apts, x2 + w2 - 8, y + 6, c.apts ? u.C.gold2 : u.C.mute, { align: 'right' });
  yy = y + 20;
  for (const a of G.D.ATTRS) {
    const A = G.D.ATTR[a], v = c.attrs[a], m = mod(v);
    u.text(A.n, x2 + 8, yy + 3, u.C.ink);
    u.text(String(v), x2 + 104, yy + 3, u.C.gold2, { align: 'right' });
    u.text(signed(m), x2 + 124, yy + 3, m >= 0 ? u.C.good : u.C.bad, { align: 'right' });
    if (u.hover(x2 + 4, yy, 120, 14)) u.tip([{ t: A.n + ' (' + A.s + ')', c: '#feae34' }, { t: A.d }, { t: 'Modificador = (valor − 10) ÷ 2. Custo para subir: ' + G.D.attrCost(v) + ' ponto(s).', c: '#c9b896' }]);
    if (u.btn(x2 + w2 - 26, yy, 18, 14, '+', { dis: !G.S.Char.canRaise(c, a), tip: 'Custa ' + G.D.attrCost(v) + ' ponto(s)' + (v >= G.D.ATTR_CAP ? ' — máximo atingido' : '') })) { G.S.Char.raise(c, a); G.A.sfx('confirm'); }
    yy += 16;
  }
  yy += 4; u.hr(x2 + 6, yy, w2 - 12); yy += 6;
  const st = [['Classe de Armadura', s.ca], ['Velocidade', s.vel], ['Ataque', signed(s.w.atk) + ' (' + s.w.n + ')'], ['Dano', s.w.dice + (s.w.dmg ? signed(s.w.dmg) : '') + ' ' + (G.D.DMG[s.w.type] ? G.D.DMG[s.w.type].n : '')]];
  if (s.cast) st.push(['CD de magia', s.dc], ['Ataque mágico', signed(s.spellAtk)]);
  st.push(['Percepção passiva', G.S.Char.passivePerception(c)]);
  for (const [k, v] of st) { u.text(k, x2 + 8, yy, u.C.ink2); u.text(u.fit(String(v), w2 - 20 - u.tw(k)), x2 + w2 - 8, yy, u.C.ink, { align: 'right' }); yy += 11; }
  u.text('Resistências: ' + CL.saves.map((a) => G.D.ATTR[a].s).join(', '), x2 + 8, yy + 2, u.C.mute);
}
function drawEquip(c, x3, y, w3, h) {
  const u = U();
  let yy;
  u.panel(x3, y, w3, h, 'inset');
  u.text('Equipamento', x3 + 8, y + 6, u.C.gold);
  yy = y + 20;
  for (const sl of G.D.SLOTS) {
    const it = c.eq[sl];
    u.text(G.D.SLOT_N[sl], x3 + 8, yy, u.C.mute); yy += 10;
    const lab = it ? G.S.Items.name(it) : '— vazio —';
    if (u.btn(x3 + 6, yy, w3 - 12, 16, lab, { icon: it ? G.S.Items.base(it).ic : null, left: 1, tc: it ? G.S.Items.color(it) : '#6b6278', tip: it ? G.S.Items.tipLines(it, c).concat([{ t: 'Clique para desequipar', c: '#8b8398' }]) : 'Clique para escolher no inventário' })) {
      if (it) { G.S.Char.unequip(c, sl); G.st.inv.push(it); G.A.sfx('item'); } else { tab = 'inv'; invCat = sl === 'arma' ? 'arma' : sl.startsWith('acess') ? 'acess' : 'armadura'; }
    }
    yy += 19;
  }
  yy += 2;
  const pas = G.S.Char.passives(c).map((p) => G.D.SK[p.id]).filter(Boolean);
  if (pas.length && yy < y + h - 20) {
    u.text('Passivas', x3 + 8, yy, u.C.gold); yy += 12;
    let px = x3 + 8;
    for (const p of G.S.Char.passives(c)) { const sk = G.D.SK[p.id]; if (!sk) continue; if (px > x3 + w3 - 16) { px = x3 + 8; yy += 14; } if (yy > y + h - 14) break; G.Icons.draw(G.Icons.has(sk.ic) ? sk.ic : 'star', px, yy); if (u.hover(px, yy, 12, 12)) u.tip([{ t: sk.n + (p.r > 1 ? ' (rank ' + p.r + ')' : ''), c: '#feae34' }, { t: G.D.skDesc(sk, p.r) }]); px += 14; }
  }
}
// ------------------------------------------------------------ HABILIDADES
function drawTree(x, y, w, h) {
  const u = U(), c = sel(), T = G.D.TREES[c.cls];
  u.text('Pontos de habilidade: ' + c.spts, x + 4, y + 2, c.spts ? u.C.gold2 : u.C.mute);
  u.text(G.S.Char.className(c) + ' · Nível ' + c.lvl + ' · Gastos: ' + G.S.Tree.spent(c), x + w - 4, y + 2, u.C.ink2, { align: 'right' });
  const colW = Math.floor((w - 8) / 3), top = y + 16, ch = h - 74;
  const rowH = Math.max(28, Math.floor((ch - 22) / 5));
  T.forEach((path, pi) => {
    const cx = x + pi * (colW + 4);
    u.panel(cx, top, colW, ch, 'inset');
    u.rect(cx + 1, top + 1, colW - 2, 14, G.R.shade(path.c, -0.55));
    const pn = u.fit(path.n, colW - 22); u.text(pn, u.tw(pn) > colW - 40 ? cx + 5 : Math.round(cx + colW / 2 - u.tw(pn) / 2), top + 4, path.c); if (pn !== path.n && u.hover(cx, top, colW, 15)) u.tip({ t: path.n, c: path.c });
    u.text(String(G.S.Tree.pathPoints(c, pi)), cx + colW - 6, top + 4, u.C.ink2, { align: 'right' });
    // posições
    const pos = {};
    const byTier = {};
    for (const n of path.nodes) (byTier[n.tier] = byTier[n.tier] || []).push(n);
    for (const tier in byTier) {
      const L = byTier[tier];
      L.forEach((n, i) => { pos[n.id] = [cx + Math.round(colW * (i + 1) / (L.length + 1)) - 12, top + 20 + (tier - 1) * rowH]; });
    }
    // linhas
    for (const n of path.nodes) {
      if (!n.req) continue;
      for (const r of [].concat(n.req)) { const a = pos[r], b = pos[n.id]; if (!a || !b) continue; const on = (c.tree[r] | 0) > 0; const col = on ? '#8f6c3a' : '#3a2f48'; const mx = a[0] + 12, my = a[1] + 25, nx = b[0] + 12, ny = b[1] - 1; u.rect(mx, my, 1, Math.round((ny - my) / 2), col); u.rect(Math.min(mx, nx), my + Math.round((ny - my) / 2), Math.abs(nx - mx) + 1, 1, col); u.rect(nx, my + Math.round((ny - my) / 2), 1, ny - my - Math.round((ny - my) / 2), col); }
    }
    for (const n of path.nodes) {
      const [nx, ny] = pos[n.id], sk = G.D.SK[n.id], r = c.tree[n.id] | 0, why = G.S.Tree.why(c, n.id);
      const can = !why, learned = r > 0;
      u.rect(nx - 1, ny - 1, 26, 26, learned ? (r >= n.max ? '#fee761' : '#feae34') : can ? '#63c74d' : '#3a2f48');
      u.rect(nx, ny, 24, 24, learned ? '#3a2a1a' : '#1a1423');
      u.alpha(learned || can ? 1 : 0.4, () => G.Icons.draw(G.Icons.has(sk.ic) ? sk.ic : 'star', nx + 6, ny + 4));
      u.text(r + '/' + n.max, nx + 12, ny + 15, learned ? u.C.gold2 : u.C.mute, { align: 'center' });
      if (u.hover(nx - 1, ny - 1, 26, 26)) {
        u.pointer = can;
        const L = [{ t: sk.n + (sk.passive ? ' (passiva)' : sk.cat === 'mag' ? ' (magia)' : ' (técnica)'), c: path.c }, { t: 'Camada ' + n.tier + ' · rank ' + r + '/' + n.max + ' · requer nível ' + G.D.TIER_LVL[n.tier] + (G.D.TIER_PTS[n.tier] ? ' e ' + G.D.TIER_PTS[n.tier] + ' pontos no caminho' : ''), c: '#8b8398' }];
        if (!sk.passive && sk.cost != null) L.push({ t: 'Custo: ' + (sk.costFn ? 'variável' : sk.cost) + ' ' + G.D.RES[G.D.CLASSES[c.cls].res].n + (sk.bonus ? ' · ação bônus' : ''), c: '#c9b896' });
        L.push({ t: G.D.skDesc(sk, Math.max(1, r)) });
        if (r > 0 && r < n.max) L.push({ sep: 1 }, { t: 'Próximo rank: ' + G.D.skDesc(sk, r + 1), c: '#63c74d' });
        L.push({ t: can ? 'Clique para aprender' : why, c: can ? '#63c74d' : '#e43b44' });
        u.tip(L);
        if (can && u.click(nx - 1, ny - 1, 26, 26)) { G.S.Tree.learn(c, n.id); G.A.sfx('levelup'); }
      }
    }
  });
  // habilidades da classe (por nível)
  const by = top + ch + 4;
  u.panel(x, by, w, h - (by - y), 'inset');
  u.text('Aprendidas por nível:', x + 6, by + 5, u.C.gold);
  let px = x + 120;
  const L = G.D.CLASSES[c.cls].learn;
  for (const lv in L) for (const id of L[lv]) {
    const sk = G.D.SK[id]; if (!sk) continue;
    const has = c.lvl >= +lv;
    u.alpha(has ? 1 : 0.35, () => G.Icons.draw(G.Icons.has(sk.ic) ? sk.ic : 'star', px, by + 4));
    if (u.hover(px, by + 4, 12, 12)) u.tip([{ t: sk.n + ' · nível ' + lv, c: has ? '#feae34' : '#8b8398' }, { t: G.D.skDesc(sk, 1) }]);
    px += 15;
  }
  for (const id of c.extra || []) { const sk = G.D.SK[id]; if (!sk) continue; G.Icons.draw(G.Icons.has(sk.ic) ? sk.ic : 'star', px + 6, by + 4); if (u.hover(px + 6, by + 4, 12, 12)) u.tip([{ t: sk.n + ' (exclusiva)', c: '#d68ee8' }, { t: G.D.skDesc(sk, 1) }]); px += 15; }
  u.wrap('Redistribuir pontos: fale com um Mestre de habilidades (Mestre Aldric, em Pedra Clara).', x + 6, by + 22, w - 12, u.C.mute, { maxLines: 2 });
}
// ------------------------------------------------------------ PARTY
function drawParty(x, y, w, h) {
  const u = U(), P = G.S.Party;
  const half = Math.floor((w - 6) / 2);
  u.panel(x, y, half, h, 'inset');
  u.text('Grupo ativo (' + G.st.party.length + '/' + P.MAX + ')', x + 8, y + 6, u.C.gold);
  let yy = y + 20;
  for (const id of G.st.party.slice()) {
    const c = P.get(id);
    const on = partySel === id;
    u.btn(x + 6, yy, half - 12, 30, '', { sel: on, fundo: 1 });
    u.img(G.R.Chars.sheet(c.look), 0, 0, 16, 24, x + 10, yy + 3, 1);
    u.text(u.fit(c.name + (G.S.Char.semApelido(c) ? '' : ' · ' + G.S.Char.className(c)), half - (id !== 'hero' ? 108 : 44)), x + 30, yy + 5, on ? u.C.gold2 : u.C.ink);
    const s = G.S.Char.stats(c), bw = Math.min(70, half - (id !== 'hero' ? 74 : 12) - 30 - 30);
    u.bar(x + 30, yy + 17, bw, 5, c.hp, s.maxHp, '#63c74d'); u.text('Nv ' + c.lvl, x + 36 + bw, yy + 15, u.C.mute);
    if (id !== 'hero') {
      const bx = x + half - 70;
      if (u.btn(bx, yy + 7, 16, 16, '▲', { tip: 'Subir na ordem' })) P.move(id, -1);
      if (u.btn(bx + 18, yy + 7, 16, 16, '▼', { tip: 'Descer na ordem' })) P.move(id, 1);
      if (u.btn(bx + 36, yy + 7, 26, 16, '−', { tip: 'Mandar para a reserva' })) P.setActive(id, false);
    }
    if (u.click(x + 6, yy, half - 12, 30)) { partySel = id; G.A.sfx('click'); }
    yy += 33;
  }
  const x2 = x + half + 6, res = P.reserve(), fimAtivo = yy;
  u.panel(x2, y, half, h, 'inset');
  u.text('Reserva' + (res.length ? ' (' + res.length + ')' : ''), x2 + 8, y + 6, u.C.gold);
  yy = y + 20;
  if (!res.length) yy += u.wrap('Nenhum companheiro na reserva. Você encontrará aliados pelas cidades de Eldoria — um de cada classe.', x2 + 8, yy, half - 16, u.C.mute) + 6;
  const lh = h - 22, total = res.length * 33 - 1, bw = half - 12 - (total > lh ? 4 : 0), off = u.scroll('reserva', x2 + 2, y + 19, half - 4, lh, total);
  u.clip(x2 + 2, y + 19, half - 4, lh, () => res.forEach((c, i) => {
    const q = y + 20 + i * 33 - off, on = partySel === c.id; if (q < y - 16 || q > y + h) return;
    const cheio = G.st.party.length >= P.MAX;
    u.btn(x2 + 6, q, bw, 30, '', { sel: on, fundo: 1 });
    u.img(G.R.Chars.sheet(c.look), 0, 0, 16, 24, x2 + 10, q + 3, 1);
    u.text(u.fit(c.name + ' · ' + G.S.Char.className(c), bw - 62), x2 + 30, q + 5, on ? u.C.gold2 : u.C.ink);
    u.text('Nv ' + c.lvl, x2 + 30, q + 16, u.C.mute);
    if (u.btn(x2 + bw - 28, q + 7, 30, 16, '+', { dis: cheio, tip: cheio ? 'Grupo cheio (máx. 4)' : 'Colocar no grupo ativo' })) P.setActive(c.id, true);
    if (u.click(x2 + 6, q, bw, 30)) { partySel = c.id; G.A.sfx('click'); }
  }));
  // ficha do selecionado: embaixo do grupo ativo (ou na coluna da reserva, quando ela está vazia)
  const c = P.get(partySel), fx = (res.length ? x : x2) + 8, fy = (res.length ? fimAtivo : yy) + 3, fh = y + h - 6 - fy;
  if (c && c.comp && G.D.COMPS[c.comp]) fichaComp(c, fx, fy, half - 16, fh);
  else if (P.all().length > 1) u.wrap('Escolha um companheiro para ver a história dele e conversar.', fx, fy + 4, half - 16, u.C.mute);
}
function fichaComp(c, x, y, w, h) {
  const u = U(), D = G.D.COMPS[c.comp], largo = w >= 215, bio = (D.bio || '') + (D.pers ? ' ' + D.pers : ''), n = Math.max(0, Math.floor((h - 37 - (largo ? 0 : 19)) / 11));
  if (u.wrapH(bio, w) > n * 11 && u.hover(x, y, w, h)) u.tip([{ t: D.n, c: u.C.gold }, { t: bio }]); // o que não couber aparece ao passar o mouse
  u.portrait(c.look, x + 1, y + 1, 1);
  u.text(u.fit(D.n + ' — ' + (D.title || G.D.CLASSES[D.cls].n), w - 40 - (largo ? 88 : 0)), x + 40, y + 4, u.C.gold2);
  u.text('Afinidade: ' + (c.aff | 0), x + 40, y + 16, (c.aff | 0) >= 0 ? u.C.good : u.C.bad);
  if (n) u.wrap(bio, x, y + 38, w, u.C.ink2, { maxLines: n });
  if (u.btn(largo ? x + w - 82 : x, largo ? y + 6 : y + h - 17, 82, 16, 'Conversar', { icon: 'quest', left: 1, tip: 'Conversar com ' + D.n })) conversa(c);
}
// ------------------------------------------------------------ ONLINE: quem está no mundo, meu grupo e a conversa
let falaRol = 0;
function drawOnline(x, y, w, h) {
  const u = U(), O = G.On, Mu = G.S.Mundo, st = G.S.Net.situacao(), l = Mu.lista(), m = Mu.membros(), c = Mu.convite();
  const lw = Math.floor(w * 0.52), rx = x + lw + 6, rw = w - lw - 6, cheio = m.length >= Mu.GRUPO - 1;
  // pessoas
  u.panel(x, y, lw, h, 'inset');
  u.text(l.length ? l.length + 1 + ' pessoas no mundo' : 'Só você no mundo agora', x + 8, y + 6, u.C.gold);
  u.rect(x + lw - 14, y + 8, 5, 5, st.c); u.text(st.t, x + lw - 18, y + 6, st.ok ? u.C.mute : st.c, { align: 'right' });
  if (u.hover(x + lw / 2, y + 2, lw / 2, 14) && st.d) u.tip(st.d);
  if (!l.length) u.wrap(st.so ? st.d : 'Chame alguém: quem abrir o jogo e escolher "Jogar online" chega neste mesmo mundo.', x + 8, y + 24, lw - 16, u.C.ink2);
  const rh = 28, off = u.scroll('gente', x + 2, y + 20, lw - 4, h - 23, l.length * rh + 2);
  u.clip(x + 2, y + 20, lw - 6, h - 23, () => l.forEach((g, i) => {
    const yy = y + 21 + i * rh - off; if (yy < y + 20 - rh || yy > y + h) return;
    const meu = Mu.doGrupo(g.pid), mudo = Mu.mudo(g), dentro = u.my >= y + 20 && u.my < y + h - 3, w1 = lw < 230 ? 46 : 50, w2 = lw < 230 ? 32 : 50, tw = lw - w1 - w2 - 44;
    u.rect(x + 4, yy, lw - 12, rh - 2, meu ? '#1d2f33' : '#1f1829');
    u.img(G.R.Chars.one(g.look), 0, 0, 16, 24, x + 8, yy + 1, 1);
    u.text(u.fit(g.n, tw), x + 28, yy + 4, meu ? O.COR.grupo : u.C.ink);
    u.text(u.fit(G.S.Char.nameOf(g.cls, g.g) + ' nv ' + g.l, tw), x + 28, yy + 15, u.C.mute);
    if (u.hover(x + 4, yy, tw + 24, rh - 2) && dentro) u.tip([{ t: g.n, c: meu ? O.COR.grupo : '#feae34' }, { t: G.S.Char.nameOf(g.cls, g.g) + ', nível ' + g.l }, { t: Mu.lugar(g.m, g.xy) + (g.lutando ? ' (lutando)' : '') }].concat(g.fx ? [{ t: 'Recorde na Fenda: andar ' + g.fx, c: '#d68ee8' }] : []));
    const b2 = x + lw - w2 - 11, b1 = b2 - w1 - 3;
    if (meu) { if (u.btn(b1, yy + 5, w1, 16, O.rotuloIr(g), { dis: !!O.porQueNaoIr(g), tip: O.porQueNaoIr(g) || O.dicaIr(g) }) && dentro) { G.scene.pop(); O.irAte(g); } }
    else if (u.btn(b1, yy + 5, w1, 16, 'Convidar', { dis: cheio, tip: 'Convidar para o seu grupo (até quatro pessoas)' }) && dentro) O.convida(g.pid);
    if (u.btn(b2, yy + 5, w2, 16, mudo ? 'Ouvir' : w2 < 50 ? 'Calar' : 'Silenciar', { sel: mudo, tip: mudo ? 'Voltar a ver as mensagens desta pessoa' : 'Deixar de ver as mensagens e os convites desta pessoa' }) && dentro) O.silencia(g, !mudo);
  }));
  // grupo
  const gh = 20 + (c ? 32 : 0) + (m.length ? m.length * 24 + 20 : 36);
  u.panel(rx, y, rw, gh, 'inset');
  u.text(m.length ? 'Meu grupo (' + (m.length + 1) + ' de 4)' : 'Meu grupo', rx + 8, y + 6, u.C.gold);
  let yy = y + 20;
  if (c) {
    u.text(u.fit(c.n + ' convidou você', rw - 16), rx + 8, yy, O.COR.grupo);
    if (u.btn(rx + 8, yy + 11, 60, 16, 'Aceitar')) O.aceita(c.pid); if (u.btn(rx + 72, yy + 11, 60, 16, 'Recusar')) Mu.recusar(c.pid);
    yy += 32;
  }
  if (!m.length) u.wrap('Você está sem grupo. Convide alguém da lista, ou fique de frente para a pessoa e aperte E.', rx + 8, yy, rw - 16, u.C.ink2, { maxLines: 3 });
  else {
    for (const g of m) {
      u.text(u.fit(g.n, rw - 76), rx + 8, yy, O.COR.grupo); u.text(u.fit(Mu.lugar(g.m, g.xy), rw - 76), rx + 8, yy + 10, u.C.mute);
      const por = O.porQueNaoIr(g);
      if (u.btn(rx + rw - 58, yy + 1, 50, 16, O.rotuloIr(g), { dis: !!por, tip: por || O.dicaIr(g) })) { G.scene.pop(); O.irAte(g); return; }
      yy += 24;
    }
    if (u.btn(rx + 8, yy, 90, 16, 'Sair do grupo', { icon: 'exit', left: 1 })) Mu.sairDoGrupo();
  }
  // conversa
  const ty = y + gh + 4, th = h - gh - 21, n = Math.max(1, Math.floor((th - 27) / 11)), por = O.linhas(rw - 18, 400, 0).length;
  u.panel(rx, ty, rw, th, 'inset');
  if (u.hover(rx, ty, rw, th) && u.wheel) falaRol -= u.wheel * 2;
  falaRol = clamp(falaRol, 0, Math.max(0, por - n));
  const ls = O.linhas(rw - 18, n + falaRol, 0).slice(0, n);
  if (ls.length) O.escreve(ls, rx + 3, ty + 5, rw - 8, false); else u.wrap('A conversa aparece aqui. Todos no mundo leem o que você escreve, então não passe dados pessoais.', rx + 8, ty + 6, rw - 16, u.C.mute);
  const fy = ty + th - 19;
  if (G.TextField.id !== 'fala' && u.hover(rx + 3, fy, rw - 6, 16) && u.mpress && !u.consumed) { u.consumed = true; O.abreFala(); }
  u.field('fala', rx + 3, fy, rw - 6, 16, O.rascunho, { ph: 'Escrever para todos (Enter)' });
  const muda = O.horas(G.S.Online.resta()); u.text(u.cabe(rw - 6, 'Masmorras e baús mudam em ' + muda, 'Novas masmorras em ' + muda, muda), rx + 4, y + h - 11, u.C.mute);
}
// miniatura do mapa em que estou; nas masmorras só aparece o que já foi visto
let mini = null;
G.R.aoPerder(() => { mini = null; });
function miniatura(m) {
  if (mini && mini.m === m && mini.n === (m.vistoN | 0)) return mini;
  const L = G.Render.layers(m), q = 3, { c, x } = G.R.mkCanvas(m.w * q, m.h * q);
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  for (const cv of [L.L0, L.L1, L.L2]) x.drawImage(cv, 0, 0, m.w * 16, m.h * 16, 0, 0, m.w * q, m.h * q);
  if (m.visto) { x.fillStyle = '#0f0b14'; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (!m.visto[j * m.w + i]) x.fillRect(i * q, j * q, q, q); }
  return (mini = { m, n: m.vistoN | 0, c, q });
}
// planta do lugar em que estou. Devolve o que há marcado nela: [x, y, nome]
function planta(x, y, mw, h) {
  const u = U(), m = G.SC.explore.mapa(), P = G.SC.explore.player(), Mu = G.S.Mundo, D = G.S.Dungeon, marcas = [];
  const MN2 = miniatura(m), cw = MN2.c.width, ch = MN2.c.height;
  u.panel(x, y, mw, h, 'inset');
  const sc = Math.max(1, Math.floor(Math.min((mw - 8) / cw, (h - 22) / ch) * u.k)) / u.k, q = MN2.q * sc;
  const ox = Math.round(x + (mw - cw * sc) / 2), oy = Math.round(y + 17 + (h - 19 - ch * sc) / 2);
  u.text(m.name, x + 8, y + 5, u.C.gold); if (!u.toque || u.tw(m.name) + u.tw(m.spec.region || '') < mw - 24) u.text(m.spec.region || '', x + mw - 8, y + 5, u.C.mute, { align: 'right' });
  u.img(MN2.c, 0, 0, cw, ch, ox, oy, sc);
  const viu = (a, b) => !m.visto || !!m.visto[b * m.w + a];
  const ponto = (a, b, c, t, r) => { const px = Math.round(ox + (a + 0.5) * q), py = Math.round(oy + (b + 0.5) * q); r = r || 2; u.rect(px - r - 1, py - r - 1, r * 2 + 3, r * 2 + 3, '#0f0b14'); u.rect(px - r, py - r, r * 2 + 1, r * 2 + 1, c); if (t) marcas.push([px, py, t, c]); if (t && u.hover(px - r - 2, py - r - 2, r * 2 + 5, r * 2 + 5)) u.tip(t); };
  for (const e of G.SC.explore.ents()) {
    if (!viu(e.x, e.y)) continue;
    if (e.t === 'warp') { const T = G.D.MAPS[e.s.to], d = D.le(e.s.to); ponto(e.x + (e.w - 1) / 2, e.y + (e.h - 1) / 2, '#feae34', T ? T.name : d ? Mu.lugar(e.s.to) : 'Passagem'); }
    else if (e.t === 'save') ponto(e.x, e.y, '#2ce8f5', 'Estátua: recupera vida e energia');
    else if (e.t === 'enemy' && e.s.boss && e.viu) ponto(e.x, e.y, '#e43b44', 'Chefe: ' + e.def.n);
  }
  for (const d of G.S.Chao.lista(m.id)) ponto(d.x, d.y, G.S.Chao.cor(d), G.S.Chao.nome(d) + (d.meu ? ' (você largou)' : ' (de ' + G.S.Chao.dono(d) + ')'), 1);
  for (const o of Mu.outros.values()) { const g = Mu.gente.get(o.pid); if (g) ponto(o.x, o.y, Mu.doGrupo(o.pid) ? G.On.COR.grupo : '#f4ecd8', g.n + ' (nível ' + g.l + ')'); }
  if (Math.floor(G.time * 2.5) % 3) ponto(P.x, P.y, '#fee761', 'Você');
  return marcas;
}
// lugares do mundo, a faixa de nível e quantas pessoas há em cada um
function lugares() {
  const m = G.SC.explore.mapa(), D = G.S.Dungeon, st = G.st, gente = [...G.S.Mundo.gente.values()], M2 = G.D.MASMORRAS;
  const L = [['on_bastiao'], ['on_campos'], [null, 'm1'], ['on_bosque'], [null, 'm2'], ['on_serra'], [null, 'm3'], ['on_vazio'], [null, 'm4'], [null, 'fx']];
  return L.map(([id, tema]) => {
    const T = tema ? M2[tema] : G.D.MAPS[id], aqui = tema ? (D.le(m.id) || {}).tema === tema : m.id === id;
    const n = gente.filter((g) => (tema ? (D.le(g.m) || {}).tema === tema : g.m === id)).length + (aqui ? 1 : 0);
    const visto = tema ? Object.keys(st.on.chefes).some((k) => k.startsWith(tema)) || aqui : !!st.world.visited[id];
    const nv = tema === 'fx' ? 'andar ' + (st.on.melhor | 0) : tema ? 'nv ' + T.lvl[0] + '–' + T.nvChefe : T.lvl ? 'nv ' + T.lvl[0] + '–' + T.lvl[1] : '';
    return { n: tema ? T.n : T.name, nv, qtd: n, aqui, visto, dentro: tema && tema !== 'fx' };
  });
}
// ------------------------------------------------------------ o mapa do mundo aberto
// uma casa = um ponto, com névoa por cima do que ainda não vi. Dois tamanhos: o mundo inteiro ou só em volta de mim
const CHAO_MAPA = { grass: '#5a9e4b', grass2: '#3e7f45', cgrass: '#54426a', dirt: '#c29a66', cobble: '#a4a4b0', sand: '#e6d098', water: '#3f8fd0', deep: '#2a6fb0', snow: '#e8eef6', rock: '#8a7c70', ash: '#54465a', voidpool: '#8a4bd1', lava: '#f77622', bridge: '#9a6a3e', ice: '#bfe6f2', stone: '#5f6a80', plank: '#a9743f', obsidian: '#2e2240', void: '#0a0710' };
let carta = null, cartaCena = null, longe = false; // longe: mostra o mundo inteiro
G.R.aoPerder(() => { carta = cartaCena = null; });
function base() {
  if (carta) return carta; const Ab = G.S.Aberto, m = Ab.mapa(), { c, x } = G.R.mkCanvas(Ab.W, Ab.H), O2 = G.D.OBJ, telha = ['', '#c0503f', '#f0e0c0', '#6b4527'];
  const esc = (h) => { const n = parseInt(h.slice(1), 16); return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * 0.68)) + ')'; }, memo = {};
  for (let j = 0; j < Ab.H; j++) for (let i = 0; i < Ab.W; i++) {
    let k = CHAO_MAPA[m.gAt(i, j)] || '#5f6a80'; const o = m.objAt(i, j), b = m.bAt(i, j);
    if (b) k = telha[b] || '#c0503f'; else if (o === 'rail') k = '#2a2030'; else if (o === 'cliff') k = '#4e4438'; else if (o === 'wall') k = '#c0cbdc'; else if (o && O2[o] && O2[o].solid) k = memo[k] || (memo[k] = esc(k));
    x.fillStyle = k; x.fillRect(i, j, 1, 1);
  }
  return (carta = c);
}
// a carta com a névoa, já no tamanho da tela. Só é refeita quando a névoa, o tamanho ou o lugar muda
function cena(x0, y0, w0, h0, W, H) {
  const Ab = G.S.Aberto, k = [x0, y0, w0, h0, W, H, G.st.on.vis].join(); if (cartaCena && cartaCena.k === k) return cartaCena.c;
  let t = cartaCena; if (!t || t.c.width !== W || t.c.height !== H) { if (t) t.c.width = 1; const n = G.R.mkCanvas(W, H); t = { c: n.c, x: n.x }; }
  const x = t.x, e = W / w0, vis = Ab.vistos(), Q = Ab.CEL; t.k = k; x.imageSmoothingEnabled = e < 1; x.fillStyle = '#1b2438'; x.fillRect(0, 0, W, H); x.drawImage(base(), x0, y0, w0, h0, 0, 0, W, H);
  for (let j = Math.floor(y0 / Q); j * Q < y0 + h0; j++) for (let i = Math.floor(x0 / Q); i * Q < x0 + w0; i++) if (!vis[j * Ab.LX8 + i]) { const a = Math.round((i * Q - x0) * e), b = Math.round((j * Q - y0) * e), c = Math.round((i * Q + Q - x0) * e), d = Math.round((j * Q + Q - y0) * e); x.fillStyle = (i + j) % 2 ? '#b89a6a' : '#b29464'; x.fillRect(a, b, c - a, d - b); }
  cartaCena = t; return t.c;
}
function cartaAberta(x, y, mw, h) {
  const u = U(), Ab = G.S.Aberto, Mu = G.S.Mundo, marcas = [], [px, py] = Ab.meuPonto(), T = G.D.MASMORRAS, vis = Ab.vistos();
  u.panel(x, y, mw, h, 'inset'); const bw = u.toque ? 74 : 62, bh = u.toque ? 22 : 14;
  u.text(u.fit(G.SC.explore.nome(), mw - bw - 18), x + 8, y + (u.toque ? 8 : 5), u.C.gold);
  if (u.btn(x + mw - bw - 3, y + 2, bw, bh, longe ? 'De perto' : 'Mundo todo')) longe = !longe;
  const X0 = x + 3, Y0 = y + bh + 4, W0 = mw - 6, H0 = h - bh - 7; let e, w0, h0, x0, y0;
  if (longe) { e = Math.min(W0 / Ab.W, H0 / Ab.H); w0 = Ab.W; h0 = Ab.H; x0 = y0 = 0; }
  else { e = 2; w0 = Math.min(Ab.W, Math.floor(W0 / e)); h0 = Math.min(Ab.H, Math.floor(H0 / e)); x0 = clamp(Math.round(px - w0 / 2), 0, Ab.W - w0); y0 = clamp(Math.round(py - h0 / 2), 0, Ab.H - h0); }
  const W = Math.floor(w0 * e), H = Math.floor(h0 * e), ox = Math.round(X0 + (W0 - W) / 2), oy = Math.round(Y0 + (H0 - H) / 2);
  const KW = Math.round(W * u.k), KH = Math.round(H * u.k); u.img(cena(x0, y0, w0, h0, KW, KH), 0, 0, KW, KH, ox, oy, 1 / u.k);
  const viu = (a, b) => !!vis[(b >> 3) * Ab.LX8 + (a >> 3)], pos = (a, b) => [Math.round(ox + (a + 0.5 - x0) * e), Math.round(oy + (b + 0.5 - y0) * e)], dentro = (a, b) => a >= ox + 2 && b >= oy + 2 && a < ox + W - 2 && b < oy + H - 2;
  const ponto = (a, b, c, t, r, vai, forma) => {
    const [X, Y] = pos(a, b); r = r || 2; if (!dentro(X, Y)) return;
    if (forma === 'porta') { u.rect(X - 3, Y - 4, 7, 7, '#0f0b14'); u.rect(X - 2, Y - 3, 5, 5, c); u.rect(X - 1, Y - 1, 3, 3, '#0f0b14'); }
    else { u.rect(X - r - 1, Y - r - 1, r * 2 + 3, r * 2 + 3, '#0f0b14'); u.rect(X - r, Y - r, r * 2 + 1, r * 2 + 1, c); }
    if (t) { marcas.push([X, Y, t, c, vai]); if (u.hover(X - r - 2, Y - r - 2, r * 2 + 5, r * 2 + 5)) { u.tip(t); if (!u.toque && u.mpress && !u.consumed && vai) { u.consumed = true; segueOnde(vai); } } }
  };
  for (const s of G.D.MAPS[Ab.ID].ents) {
    if (s.t === 'warp') { const tm = Object.keys(T).find((k) => T[k].porta && T[k].porta[0] === Ab.ID && Math.abs(T[k].porta[1] - s.x) < 3 && Math.abs(T[k].porta[2] - s.y) < 4); if (tm && viu(s.x, s.y)) ponto(s.x + 0.5, s.y, '#d68ee8', T[tm].n + (T[tm].lvl ? ' (nível ' + T[tm].lvl[0] + ' a ' + T[tm].nvChefe + ')' : ''), 2, { x: s.x, y: s.y + 1, n: T[tm].n }, 'porta'); }
    else if (s.t === 'save' && viu(s.x, s.y)) ponto(s.x, s.y, '#2ce8f5', 'Estátua: recupera vida e energia', 1, { x: s.x, y: s.y, n: 'Estátua' });
  }
  for (const c of Ab.CID) { const cx = c.x + 22, cy = c.y + 17, v = { x: c.x + Ab.CHEGA[0], y: c.y + Ab.CHEGA[1], n: c.n }; ponto(cx, cy, '#feae34', c.n + ' (nível ' + c.lvl + ')', 3, v); const [X, Y] = pos(cx, cy), t = longe && u.toque ? c.n.split(' ').pop() : c.n, tw = u.tw(t); if (dentro(X, Y)) { const a = clamp(Math.round(X - tw / 2), ox + 2, ox + W - tw - 2); u.alpha(0.75, () => u.rect(a - 2, Y + 5, tw + 4, 11, '#120d1a')); u.text(t, a, Y + 6, u.C.gold2); } }
  for (const a of Ab.alvos()) ponto(a.x, a.y, a.main ? '#fee761' : '#f4ecd8', a.t + ': ' + a.n, 2, { q: a.q });
  for (const g of Mu.gente.values()) { const p = Ab.acha(g); if (g.ab && p.x != null) ponto(p.x, p.y, Mu.doGrupo(g.pid) ? G.On.COR.grupo : '#ffffff', g.n + ' (nível ' + g.l + ')', 2, { pid: g.pid }); }
  const gu = Ab.guia; if (gu && gu.x != null && Math.floor(G.time * 3) % 2) ponto(gu.x, gu.y, '#5fd3c7', null, 2);
  if (Math.floor(G.time * 2.5) % 3) { const [X, Y] = pos(px, py); if (dentro(X, Y)) { u.rect(X - 4, Y - 1, 9, 3, '#0f0b14'); u.rect(X - 1, Y - 4, 3, 9, '#0f0b14'); u.rect(X - 3, Y, 7, 1, '#e43b44'); u.rect(X, Y - 3, 1, 7, '#e43b44'); } }
  return marcas;
}
// a seta passa a apontar para lá; escolher de novo devolve a seta à missão
const mesmoGuia = (v) => { const g = G.S.Aberto.guia; return !!g && (v.pid ? g.pid === v.pid : v.q ? g.q === v.q : g.x === v.x && g.y === v.y); };
function segueOnde(v) { const ja = mesmoGuia(v), Ab = G.S.Aberto; Ab.segue(ja ? null : v); G.A.sfx('confirm'); G.notify(ja ? 'A seta voltou para a sua missão.' : 'A seta agora mostra o caminho.', '#5fd3c7', 'map'); }
// o que vai na lista ao lado do mapa: { t (título) } ou { n, d (à direita), c, vai, sel }
function listaAberta() {
  const Ab = G.S.Aberto, st = G.st, Mu = G.S.Mundo, T = G.D.MASMORRAS, [px, py] = Ab.meuPonto(), aq = Ab.codigo(px, py), L = [{ t: 'Cidades', d: aq >= 6 ? 'trem daqui' : 'nível' }], C = U().C, gente = [...Mu.gente.values()].filter((g) => g.ab), eu = aq >= 6 && st.world.map === Ab.ID ? aq - 6 : -1;
  for (const c of Ab.CID) L.push({ n: c.n, d: eu === c.i ? 'aqui' : aq >= 6 ? fmtGold(Ab.preco(aq - 6, c.i)) + ' ouro' : 'nv ' + c.lvl, c: eu === c.i ? C.gold2 : st.world.visited[c.id] ? C.ink : C.mute, vai: { x: c.x + Ab.CHEGA[0], y: c.y + Ab.CHEGA[1], n: c.n } });
  const al = Ab.alvos(); if (al.length) { L.push({ t: 'Missões' }); for (const a of al.slice(0, 8)) L.push({ n: a.t, d: Math.round(Math.hypot(a.x - px, a.y - py)) + ' m', c: a.main ? C.gold : C.ink, vai: { q: a.q } }); }
  L.push({ t: gente.length ? 'Pessoas no mundo aberto' : 'Ninguém mais no mundo aberto' });
  for (const g of gente.sort((a, b) => (Mu.doGrupo(b.pid) ? 1 : 0) - (Mu.doGrupo(a.pid) ? 1 : 0)).slice(0, 20)) L.push({ n: g.n, d: Mu.lugar(g.m, g.xy), c: Mu.doGrupo(g.pid) ? G.On.COR.grupo : C.ink, vai: { pid: g.pid } });
  const M2 = Object.keys(T).filter((k) => T[k].porta && T[k].porta[0] === Ab.ID && (Ab.vistos()[(T[k].porta[2] >> 3) * Ab.LX8 + (T[k].porta[1] >> 3)] || Object.keys(st.on.chefes).some((q) => q.startsWith(k + '_') || q === k)));
  L.push({ t: 'Masmorras', d: M2.length + ' de ' + Object.keys(T).filter((k) => T[k].porta && T[k].porta[0] === Ab.ID).length }); for (const k of M2) L.push({ n: T[k].n, d: T[k].lvl ? 'nv ' + T[k].lvl[0] + '–' + T[k].nvChefe : 'andar ' + (st.on.melhor | 0), c: C.ink, vai: { x: T[k].porta[1], y: T[k].porta[2], n: T[k].n } });
  for (const q of L) if (q.vai) q.sel = mesmoGuia(q.vai);
  return L;
}
const DICA_MAPA = 'Escolha um lugar, uma missão ou uma pessoa e a seta mostra o caminho. Para ir longe mais rápido, pegue o trem na estação.';
function mapaAberto(x, y, w, h) {
  const u = U(), lw = 196, mw = w - lw - 6, lx = x + mw + 6, L = listaAberta(), nh = u.wrapH(DICA_MAPA, lw - 16) + 8, hh = h - nh - 4;
  (G.st.world.map === G.S.Aberto.ID ? cartaAberta : planta)(x, y, mw, h);
  u.panel(lx, y, lw, h, 'inset'); const off = u.scroll('lugares', lx + 2, y + 3, lw - 4, hh, L.length * 13 + 4);
  u.clip(lx + 2, y + 3, lw - 4, hh, () => L.forEach((q, i) => {
    const yy = y + 5 + i * 13 - off; if (yy < y - 12 || yy > y + hh) return;
    if (q.t) { u.text(q.t, lx + 8, yy, u.C.gold); if (q.d) u.text(q.d, lx + lw - 12, yy, u.C.mute, { align: 'right' }); return; }
    if (q.sel) u.rect(lx + 4, yy - 2, lw - 12, 12, '#1d3a40'); else if (u.hover(lx + 4, yy - 2, lw - 12, 12)) u.rect(lx + 4, yy - 2, lw - 12, 12, u.C.btnH);
    const d = u.fit(String(q.d || ''), 86); u.text(u.fit(q.n, lw - 30 - u.tw(d)), lx + 10, yy, q.sel ? '#5fd3c7' : q.c); u.text(d, lx + lw - 12, yy, u.C.mute, { align: 'right' });
    if (u.click(lx + 4, yy - 2, lw - 12, 12)) segueOnde(q.vai);
  }));
  u.hr(lx + 8, y + h - nh, lw - 16); u.wrap(DICA_MAPA, lx + 8, y + h - nh + 5, lw - 16, u.C.mute);
}
function drawMapaOnline(x, y, w, h) {
  if (G.st.on.ab) { mapaAberto(x, y, w, h); return; }
  const u = U(), lw = 184, mw = w - lw - 6;
  planta(x, y, mw, h);
  const lx = x + mw + 6;
  u.panel(lx, y, lw, h, 'inset');
  u.text('Lugares', lx + 8, y + 6, u.C.gold); u.text('pessoas', lx + lw - 8, y + 6, u.C.mute, { align: 'right' });
  let yy = y + 20;
  for (const q of lugares()) {
    u.text(u.fit(q.n, lw - 84), lx + (q.dentro ? 14 : 8), yy, q.aqui ? u.C.gold2 : q.visto ? u.C.ink : u.C.mute);
    u.text(q.nv, lx + lw - 24, yy, u.C.mute, { align: 'right' }); if (q.qtd) u.text(String(q.qtd), lx + lw - 8, yy, u.C.good, { align: 'right' });
    yy += 13;
  }
  u.wrap('A Pedra de Viagem, no Bastião, leva às regiões que você já visitou.', lx + 8, yy + 6, lw - 16, u.C.mute, { maxLines: Math.max(0, Math.floor((y + h - yy - 10) / 11)) });
}
// ------------------------------------------------------------ INVENTÁRIO
const CATS = [['arma', 'Armas', 'sword', 'Armas'], ['armadura', 'Armaduras', 'armor', 'Armad.'], ['acess', 'Acessórios', 'ring', 'Acess.'], ['cons', 'Consumíveis', 'potion', 'Consum.'], ['mat', 'Materiais', 'ore', 'Mater.'], ['quest', 'Missão', 'key', 'Missão']];
function catOf(b) { if (b.slot === 'arma') return 'arma'; if (['armadura', 'escudo', 'capacete', 'botas'].includes(b.slot)) return 'armadura'; if (b.slot === 'acess') return 'acess'; if (b.slot === 'cons') return 'cons'; if (b.slot === 'mat') return 'mat'; return 'quest'; }
const naCat = (k) => G.st.inv.filter((e) => catOf(G.S.Items.base(e)) === k).sort((a, b) => (G.D.RARITY[b.rar || 'comum'].ix - G.D.RARITY[a.rar || 'comum'].ix) || ((b.lvl | 0) - (a.lvl | 0)) || (G.S.Items.name(a) < G.S.Items.name(b) ? -1 : 1));
// o que um item permite: vestir, usar agora ou nada
function serve(it) { const b = G.S.Items.base(it); return !b.stack && b.slot !== 'quest' && b.slot !== 'tool' ? 'veste' : b.slot === 'cons' && b.use && !b.battleOnly ? 'usa' : null; }
function veste(it, c) { const why = G.S.Char.canEquip(c, it); if (why) { G.notify(why, '#e43b44'); G.A.sfx('error'); return; } G.S.Inv.removeItem(it); const out = G.S.Char.equip(c, it); for (const o of out) G.st.inv.push(o); G.A.sfx('item'); }
function usa(it, c) { const b = G.S.Items.base(it), m = G.S.Inv.useField(it.id, c); if (m) { G.notify(m, '#63c74d', b.ic); G.A.sfx('heal'); if (b.use.recall) G.scene.pop(); } else { G.notify('Não faz efeito agora.', '#8b8398'); G.A.sfx('error'); } }
function drawInv(x, y, w, h) {
  const u = U(), c = sel();
  const cw = Math.floor((w - 4) / CATS.length), qt = {}; for (const e of G.st.inv) { const k = catOf(G.S.Items.base(e)); qt[k] = (qt[k] | 0) + 1; }
  const so = CATS.some(([k, , , sh]) => u.tw(sh + (qt[k] ? ' ' + qt[k] : '')) + 3 > cw - 2); // sem espaço nem para o nome curto: só ícone e quantidade
  CATS.forEach(([k, n, ic, sh], i) => {
    const cnt = qt[k] | 0;
    // rótulo completo com ícone; se não couber, sem ícone; se ainda não couber, abreviado
    let lab = n + (cnt ? ' ' + cnt : ''), icon = G.Icons.has(ic) ? ic : null;
    if (u.tw(lab) + 18 > cw - 4) icon = null;
    if (!icon && u.tw(lab) + 6 > cw - 4) lab = sh + (cnt ? ' ' + cnt : '');
    if (so) { icon = ic; lab = String(cnt); }
    if (u.btn(x + i * cw, y, cw - 2, 16, lab, { sel: invCat === k, icon, left: 0, tip: n })) { invCat = k; u.resetScroll('inv'); }
  });
  const items = naCat(invCat);
  const ly = y + 20, lh = h - 24, rh = 18;
  u.panel(x, ly, w, lh, 'inset');
  const off = u.scroll('inv', x + 2, ly + 2, w - 4, lh - 4, items.length * rh + 4);
  if (!items.length) u.text('Nada aqui ainda.', x + 10, ly + 10, u.C.mute);
  u.clip(x + 2, ly + 2, w - 4, lh - 4, () => {
    items.forEach((it, i) => {
      const yy = ly + 4 + i * rh - off;
      if (yy < ly - rh || yy > ly + lh) return;
      const b = G.S.Items.base(it);
      const eqable = serve(it) === 'veste', usable = serve(it) === 'usa';
      const why = eqable ? G.S.Char.canEquip(c, it) : null;
      let sub = b.stack ? '×' + it.n : 'Nv ' + G.S.Items.lvlReq(it);
      const tip = G.S.Items.tipLines(it, eqable ? c : null).slice();
      if (eqable) { const slot = G.S.Char.slotFor(it, c); const cur = c.eq[slot]; tip.push({ sep: 1 }, { t: cur ? 'Equipado agora: ' + G.S.Items.name(cur) : 'Espaço vazio', c: '#8b8398' }, { t: why ? why : 'Clique para equipar em ' + c.name, c: why ? '#e43b44' : '#63c74d' }); }
      if (usable) tip.push({ t: 'Clique para usar em ' + c.name, c: '#63c74d' });
      const larga = online() && G.S.Chao.podeLargar(it) ? 46 : 0;
      if (u.btn(x + 4, yy, w - 14 - larga, rh - 2, G.S.Items.name(it), { icon: G.Icons.has(b.ic) ? b.ic : 'quest', left: 1, tc: b.stack ? '#f4ecd8' : G.S.Items.color(it), sub, subc: why ? '#e43b44' : '#c9b896', tip })) {
        if (eqable) veste(it, c); else if (usable) usa(it, c);
      }
      if (larga && u.btn(x + w - 9 - larga, yy, larga - 1, rh - 2, 'Largar', { tip: 'Deixar no chão para outra pessoa pegar' })) G.On.querLargar(it);
    });
  });
}
// ------------------------------------------------------------ MAPA
const REG = [
  { id: 'Pedra Clara', n: 'Pedra Clara', x: 0.44, y: 0.84, c: '#63c74d' },
  { id: 'Valdoria', n: 'Reino de Valdoria', x: 0.52, y: 0.58, c: '#feae34' },
  { id: 'Lunaris', n: 'Floresta de Lunaris', x: 0.2, y: 0.46, c: '#5fd3c7' },
  { id: 'Drakmor', n: 'Montanhas de Drakmor', x: 0.8, y: 0.34, c: '#c0cbdc' },
  { id: 'Terras Corrompidas', n: 'Terras Corrompidas', x: 0.5, y: 0.17, c: '#d68ee8' },
];
G.D.REGIONS = REG;
const visitados = () => Object.keys(G.st.world.visited).filter((id) => G.D.MAPS[id]);
const podeViajar = () => { const cur = G.D.MAPS[G.st.world.map]; return cur && !cur.dark && !G.st.flags.semViagem; };
function viaja(id) { const m = G.D.MAPS[id], sp = m.travel || m.start || [Math.floor(G.S.World.build(m).w / 2), Math.floor(G.S.World.build(m).h / 2)]; G.scene.pop(); G.SC.explore.warpTo(id, sp[0], sp[1], sp[2] || 0); }
function pergaminho(x, y, mw, mh) {
  const u = U(), st = G.st;
  u.panel(x, y, mw, mh, 'parch');
  const visited = visitados();
  const curId = st.world.map, cur = G.D.MAPS[curId];
  const regOf = (id) => G.D.MAPS[id].region;
  const P = (r) => [x + Math.round(r.x * mw), y + Math.round(r.y * mh)];
  // estradas
  const links = [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4]];
  for (const [a, b] of links) { const [x0, y0] = P(REG[a]), [x1, y1] = P(REG[b]); const n = 18; for (let i = 0; i <= n; i += 2) u.rect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), 2, 2, '#8f6c3a'); }
  for (const r of REG) {
    const [px, py] = P(r);
    const known = visited.some((id) => regOf(id) === r.id);
    const rad = 16;
    u.alpha(known ? 0.9 : 0.35, () => { u.rect(px - rad, py - rad / 2, rad * 2, rad, G.R.shade(r.c, -0.25)); u.rect(px - rad + 3, py - rad / 2 - 3, rad * 2 - 6, rad + 6, G.R.shade(r.c, -0.25)); u.rect(px - rad + 2, py - rad / 2 + 2, rad * 2 - 4, rad - 4, r.c); });
    const rot = known ? r.n : '???', meio = u.tw(rot) / 2 + 5;
    u.text(rot, u.toque ? clamp(px, x + meio, x + mw - meio) : px, u.toque ? Math.min(py + rad / 2 + 6, y + mh - 13) : py + rad / 2 + 6, '#3e2731', { align: 'center', sh: false });
    if (cur && cur.region === r.id && Math.floor(G.time * 2) % 2 === 0) { u.rect(px - 3, py - 3, 7, 7, '#e43b44'); u.rect(px - 2, py - 2, 5, 5, '#fee761'); }
    if (known && (u.toque ? u.click(px - rad - 4, py - rad, rad * 2 + 8, rad * 2 + 6) : u.hover(px - rad, py - rad, rad * 2, rad * 2))) {
      const L = [{ t: r.n, c: '#feae34' }];
      for (const id of visited.filter((i) => regOf(i) === r.id)) { const m = G.D.MAPS[id]; if (m.inside) continue; L.push({ t: (m.town ? '⌂ ' : m.dark ? '☠ ' : '· ') + m.name + (m.lvl ? '  (nível ' + m.lvl[0] + '–' + m.lvl[1] + ')' : ''), c: id === curId ? '#fee761' : m.town ? '#f4ecd8' : '#c9b896' }); }
      if (u.toque) G.folha({ t: r.n, ic: 'map', linhas: L.slice(1) }); else u.tip(L);
    }
  }
  if (!u.toque) u.text('Eldoria', x + 10, y + 8, '#3e2731', { s: 2, sh: false });
}
function drawMap(x, y, w, h) {
  const u = U(), st = G.st, curId = st.world.map, cur = G.D.MAPS[curId], visited = visitados();
  const mw = Math.min(w - 150, Math.round(h * 1.35));
  pergaminho(x, y, mw, h);
  // lista e viagem rápida
  const lx = x + mw + 6, lw = w - mw - 6;
  u.panel(lx, y, lw, h, 'inset');
  u.text('Você está em', lx + 8, y + 6, u.C.mute);
  u.wrap(cur ? cur.name : '?', lx + 8, y + 17, lw - 16, u.C.gold2);
  u.text('Viagem rápida', lx + 8, y + 44, u.C.gold);
  const canTravel = podeViajar();
  let yy = y + 57;
  const towns = Object.keys(st.world.towns).filter((id) => G.D.MAPS[id]);
  if (!canTravel) { u.wrap('Não é possível viajar daqui (masmorras e locais perigosos).', lx + 8, yy, lw - 16, u.C.mute); yy += 26; }
  for (const id of towns) {
    const m = G.D.MAPS[id];
    if (u.btn(lx + 6, yy, lw - 12, 16, m.name, { dis: !canTravel || id === curId, left: 1, icon: 'flag', tip: 'Viajar para ' + m.name })) viaja(id);
    yy += 18;
  }
  yy += 6;
  u.text('Locais visitados: ' + visited.filter((id) => !G.D.MAPS[id].inside).length, lx + 8, yy, u.C.ink2);
}
// ------------------------------------------------------------ DIÁRIO
function rewardTxt(d) { const r = d.rew || {}; const a = []; if (r.xp) a.push(r.xp + ' XP'); if (r.gold) a.push(r.gold + ' ouro'); if (r.items) a.push(r.items.map(([i, n]) => (G.D.ITEMS[i] ? G.D.ITEMS[i].n : i) + (n > 1 ? ' ×' + n : '')).join(', ')); if (r.loot) a.push('equipamento ' + (r.loot[1] ? G.D.RARITY[r.loot[1]].n.toLowerCase() : 'aleatório')); return a.join(' · '); }
function drawDiary(x, y, w, h) {
  const u = U(), st = G.st, cel = u.toque; // no celular as linhas são mais altas e os detalhes abrem na folha
  const subs = [['ativas', 'Missões ativas'], ['feitas', 'Concluídas'], ['lore', 'Informações'], ['rep', 'Reputação']];
  const sw = Math.min(112, Math.floor((w + 2) / subs.length));
  if (cel) { const q = G.Kit.faixas(x, y, w, 24, subs.map(([k, n]) => [k, u.cabe(w / 4 - 4, n, { ativas: 'Ativas', lore: 'Saberes' }[k] || n)]), dtab); if (q) { dtab = q; u.resetScroll('diary'); } }
  else subs.forEach(([k, n], i) => { if (u.btn(x + i * sw, y, sw - 2, 16, n, { sel: dtab === k })) { dtab = k; u.resetScroll('diary'); } });
  const ly = y + (cel ? 27 : 20), lh = h - (cel ? 27 : 22);
  u.panel(x, ly, w, lh, 'inset');
  const blocks = [];
  if (dtab === 'ativas') {
    for (const [type, title] of [['main', 'Missões principais'], ['side', 'Missões secundárias'], ['guild', 'Contratos da guilda']]) {
      const ids = G.S.Quest.active(type);
      if (!ids.length) continue;
      blocks.push({ head: title });
      for (const id of ids) { const d = G.D.QUESTS[id]; blocks.push({ q: id, d }); }
    }
    if (!blocks.length) blocks.push({ txt: 'Nenhuma missão ativa. Converse com as pessoas e confira o quadro da guilda.' });
  } else if (dtab === 'feitas') {
    const ids = G.S.Quest.done();
    if (!ids.length) blocks.push({ txt: 'Nenhuma missão concluída ainda.' });
    for (const id of ids) blocks.push({ done: id, d: G.D.QUESTS[id] });
  } else if (dtab === 'lore') {
    if (!st.lore.length) blocks.push({ txt: 'Você ainda não descobriu informações sobre o mundo. Leia livros, converse e explore.' });
    for (const id of st.lore) blocks.push({ lore: id });
  } else {
    for (const k in G.D.FACTIONS) { const v = st.rep[k] | 0; blocks.push({ rep: k, v }); }
    const S = st.stats;
    blocks.push({ head: 'Estatísticas' }, { txt: 'Tempo de jogo: ' + Math.floor(st.time / 3600) + 'h ' + Math.floor((st.time % 3600) / 60) + 'min · Batalhas: ' + S.battles + ' · Vitórias: ' + S.wins + ' · Inimigos derrotados: ' + S.kills + ' · Passos: ' + S.steps + ' · Quedas: ' + S.deaths });
  }
  const cw = w - 20;
  const hOf = (b) => b.head ? 16 : b.q ? 26 + u.wrapH(b.d.d || '', cw) + u.wrapH('» ' + G.S.Quest.stageText(b.q), cw) + (cel ? u.wrapH('Recompensa: ' + rewardTxt(b.d), cw) + 4 : 12) : b.done ? (cel ? 15 : 13) : b.lore ? cel ? 28 : 14 + (loreSel === b.lore ? u.wrapH((G.D.LORE[b.lore] || {}).t || '', cw) + 4 : 0) : b.rep ? 14 : u.wrapH(b.txt, cw) + 4;
  const total = blocks.reduce((a, b) => a + hOf(b), 0) + 8;
  const off = u.scroll('diary', x + 2, ly + 2, w - 4, lh - 4, total);
  u.clip(x + 2, ly + 2, w - 4, lh - 4, () => {
    let yy = ly + 6 - off;
    for (const b of blocks) {
      const bh = hOf(b);
      if (yy + bh >= ly && yy <= ly + lh) {
        if (b.head) { u.text(b.head, x + 8, yy + 2, u.C.gold); u.rect(x + 8, yy + 12, cw, 1, '#5c4326'); }
        else if (b.q) {
          const d = b.d;
          u.text(d.n, x + 8, yy, d.type === 'main' ? u.C.gold2 : d.type === 'guild' ? u.C.blue : u.C.ink);
          u.text((cel ? 'nv ' : 'Nível recomendado ') + (d.lvl || 1), x + w - 10, yy, (d.lvl || 1) > G.st.hero.lvl + 1 ? u.C.bad : u.C.mute, { align: 'right' });
          let hh = 12 + u.wrap(d.d || '', x + 8, yy + 12, cw, u.C.ink2);
          hh += u.wrap('» ' + G.S.Quest.stageText(b.q), x + 8, yy + hh + 2, cw, u.C.good) + 2;
          if (cel) u.wrap('Recompensa: ' + rewardTxt(d), x + 8, yy + hh + 2, cw, u.C.gold); else u.text('Recompensa: ' + rewardTxt(d), x + 8, yy + hh + 2, u.C.gold);
        } else if (b.done) { const d = b.d; u.text((st.quests[b.done].failed ? '✗ ' : '✓ ') + d.n, x + 8, yy, st.quests[b.done].failed ? u.C.bad : u.C.mute); }
        else if (b.lore) {
          const L = G.D.LORE[b.lore] || { n: b.lore, t: '' };
          if (cel) { if (G.Kit.linha(x + 5, yy, w - 12, 26, { ic: 'book', n: L.n })) G.folha({ t: L.n, ic: 'book', linhas: L.t }); } else if (u.btn(x + 6, yy - 2, cw, 13, L.n, { left: 1, sel: loreSel === b.lore, icon: 'book' })) loreSel = loreSel === b.lore ? null : b.lore;
          if (!cel && loreSel === b.lore) u.wrap(L.t, x + 8, yy + 13, cw, u.C.ink2);
        } else if (b.rep) {
          const F = G.D.FACTIONS[b.rep], v = b.v;
          const lab = v <= -10 ? 'Hostil' : v < 0 ? 'Desconfiado' : v < 10 ? 'Neutro' : v < 25 ? 'Amigável' : v < 45 ? 'Honrado' : 'Exaltado';
          u.text(F.n, x + 8, yy, u.C.ink); u.text(lab + ' (' + v + ')', x + w - 10, yy, v < 0 ? u.C.bad : v >= 10 ? u.C.good : u.C.ink2, { align: 'right' });
        } else u.wrap(b.txt, x + 8, yy, cw, u.C.mute);
      }
      yy += bh;
    }
  });
}
// ------------------------------------------------------------ SISTEMA
let keysH = 0;
function drawSys(x, y, w, h) {
  const u = U();
  const lw = w < 440 ? 138 : 150;
  u.panel(x, y, lw, h, 'inset');
  let yy = y + 8;
  const B = (lab, ic, fn, o) => { if (u.btn(x + 8, yy, lw - 16, 18, lab, Object.assign({ icon: ic, left: 1 }, o || {}))) fn(); yy += 22; };
  const conta = () => G.scene.push(G.SC.conta);
  if (online()) {
    B('Sair do mundo online', 'exit', () => { confirmQuit = true; });
    B('Conta', 'key', conta);
    B('Configurações', 'gear', () => { sysView = 'cfg'; confirmQuit = false; });
    B('Controles', 'quest', () => { sysView = 'keys'; confirmQuit = false; });
    yy += u.wrap('O personagem online é salvo sozinho neste navegador' + (G.S.Conta.tem ? ' e na sua conta' : '') + ', separado dos salvamentos da história.', x + 8, yy + 4, lw - 16, u.C.mute) + 6;
  } else {
  B('Salvar jogo', 'save', () => G.scene.push(G.SC.saveui, { mode: 'save' }), { dis: G.D.MAPS[G.st.world.map].noSave, tip: 'Três espaços de salvamento. O jogo também salva sozinho a cada minuto e nos momentos importantes.' });
  B('Carregar jogo', 'book', () => G.scene.push(G.SC.saveui, { mode: 'load' }));
  B('Conta', 'key', conta);
  B('Configurações', 'gear', () => { sysView = 'cfg'; });
  B('Controles', 'quest', () => { sysView = 'keys'; });
  B('Voltar ao título', 'exit', () => { confirmQuit = true; });
  }
  G.Conta.linha(x + 10, yy + 5, lw - 18);
  const rx = x + lw + 6, rw = w - lw - 6;
  u.panel(rx, y, rw, h, 'inset');
  if (confirmQuit && online()) {
    u.wrap('Sair do mundo online? Seu personagem fica salvo no lugar em que está, e você sai do grupo.', rx + 10, y + 10, rw - 20, u.C.ink);
    if (u.btn(rx + 10, y + 44, 90, 18, 'Sair', { icon: 'exit', left: 1 })) { G.On.sai(); G.scene.replace(G.SC.online); return; }
    if (u.btn(rx + 106, y + 44, 90, 18, 'Ficar')) confirmQuit = false;
    return;
  }
  if (confirmQuit) {
    u.wrap('Voltar ao menu principal? O progresso desde o último salvamento será perdido (o jogo salva sozinho a cada minuto de exploração, ao entrar em cidades, ao concluir missões e após chefes).', rx + 10, y + 10, rw - 20, u.C.ink);
    if (u.btn(rx + 10, y + 60, 120, 18, 'Salvar e sair', { icon: 'save', left: 1 })) { G.S.Save.auto(true); G.scene.replace(G.SC.title); }
    if (u.btn(rx + 136, y + 60, 100, 18, 'Sair sem salvar')) G.scene.replace(G.SC.title);
    if (u.btn(rx + 242, y + 60, 70, 18, 'Cancelar')) confirmQuit = false;
    return;
  }
  if (sysView === 'cfg') { u.text('Configurações', rx + 10, y + 8, u.C.gold); G.drawSettings(rx + 10, y + 24, Math.min(rw - 20, 320)); return; }
  const lines = [
    ['Exploração', ''], ['W A S D', 'andar'], ['E', 'interagir com pessoas, portas, baús e objetos'], ['F', 'iniciar combate com um inimigo próximo'], ['Esc', 'abrir/fechar este menu'],
    ['Batalha', ''], ['Mouse', 'escolher ações, habilidades, itens e alvos'], ['Botão direito / Esc', 'voltar ou cancelar a escolha de alvo'],
    ['Regras', ''], ['', 'O herói sempre age primeiro na batalha; depois a ordem segue a Velocidade.'], ['', 'Chefes poderosos podem agir mais de uma vez por rodada: a fila de turnos, no alto da tela, mostra quando.'], ['', 'Atributos e habilidades sobem a cada nível — distribua em Personagem e Habilidades.'],
  ];
  if (online()) lines.splice(5, 0, ['Mundo online', ''], ['Enter', 'conversar com todos'], ['Tab', 'ver quem está no mundo, o grupo e a conversa'], ['E', 'de frente para alguém: convidar, dar alguma coisa ou silenciar'], ['E', 'perto de algo que alguém largou no chão: pegar'], ['I', 'abrir a bolsa, onde o botão Largar deixa itens e ouro no chão para os outros'], ['G', 'aceitar um convite de grupo'], ['F', 'perto de uma luta de outra pessoa: entrar para ajudar']);
  const kw = Math.min(110, Math.floor(rw * 0.42)), off = u.scroll('teclas', rx + 2, y + 2, rw - 4, h - 4, keysH);
  u.clip(rx + 2, y + 2, rw - 4, h - 4, () => {
    let ly = y + 10 - off;
    for (const [k, v] of lines) { if (!v) { u.text(k, rx + 10, ly, u.C.gold); ly += 13; continue; } const a = k ? u.wrap(k, rx + 14, ly, kw - 16, u.C.gold2) : 0; ly += Math.max(a, u.wrap(v, rx + (k ? kw : 14), ly, rw - (k ? kw + 10 : 24), u.C.ink2)) + 2; }
    keysH = ly + off - y + 6;
  });
}
// ------------------------------------------------------------ desenho
MN.janela = MN.quieta = true;
MN.tampa = () => [6, 6, U().W - 12, U().H - 12]; // o que o painel cobre por inteiro no computador
MN.draw = function () {
  const u = U();
  if (u.toque) { MN.toque(); return; }
  const x = 6, y = 6, w = u.W - 12, h = u.H - 12;
  u.volta(x, y, w, h, 0.6, '#0a0710');
  u.panel(x, y, w, h);
  const TABS = online() ? TABS_O : TABS_H, fw = w < 440 ? 44 : 56, util = w - fw - 14;
  // cada aba ocupa o que o nome dela pede; os ícones só entram se couberem todos
  const nat = TABS.map((q) => u.tw(q[1]) + 8), som = nat.reduce((a, b) => a + b, 0), ics = som + TABS.length * 14 <= util, folga = Math.max(0, Math.floor((util - som - (ics ? TABS.length * 14 : 0)) / TABS.length));
  let bx = x + 6;
  TABS.forEach(([k, n, ic], i) => { const tw = nat[i] + (ics ? 14 : 0) + folga; if (u.btn(bx, y + 6, tw - 2, 18, n, { sel: tab === k, icon: ics && G.Icons.has(ic) ? ic : null })) { tab = k; confirmQuit = false; sysView = 'main'; } bx += tw; });
  if (u.btn(x + w - fw - 6, y + 6, fw, 18, 'Fechar', { tip: 'Esc' })) { G.scene.pop(); return; }
  u.text(fmtGold(G.st.gold) + ' ouro', x + w - 10, y + h - 14, u.C.gold, { align: 'right' });
  if (tab === 'inv' && online()) {
    const n = G.S.Chao.meus;
    if (u.btn(x + 8, y + h - 18, 84, 14, 'Largar ouro', { icon: 'coin', left: 1, tip: 'Deixar parte do seu ouro no chão para outra pessoa pegar' })) G.On.querLargar();
    if (n && u.btn(x + 96, y + h - 18, 124, 14, 'Recolher do chão (' + n + ')', { tip: 'O que você largou, e ninguém pegou ainda, volta para a bolsa' })) G.On.recolhe();
  }
  const cx = x + 8, cy = y + 30, cw = w - 16, ch = h - 50;
  if (tab === 'char' || tab === 'tree' || tab === 'inv') {
    const so = G.S.Party.all().length < 2, ox = so ? cx : cx + 102, ow = so ? cw : cw - 102; // sozinho não precisa da lista de companheiros
    if (!so) memberList(cx, cy, 96, ch);
    if (tab === 'char') drawChar(ox, cy, ow, ch);
    else if (tab === 'tree') drawTree(ox, cy, ow, ch);
    else drawInv(ox, cy, ow, ch);
  } else if (tab === 'party') drawParty(cx, cy, cw, ch);
  else if (tab === 'on') drawOnline(cx, cy, cw, ch);
  else if (tab === 'map') (online() ? drawMapaOnline : drawMap)(cx, cy, cw, ch);
  else if (tab === 'diary') drawDiary(cx, cy, cw, ch);
  else drawSys(cx, cy, cw, ch);
};
// o que a versão de celular (38-toque-menu.js) usa daqui
MN.E = {
  cartaAberta, listaAberta, segueOnde, DICA_MAPA,
  get abas() { return online() ? TABS_O : TABS_H; }, get tab() { return tab; }, set tab(v) { tab = v; confirmQuit = false; sysView = 'main'; },
  get c() { return sel(); }, set c(c) { selId = c.id; U().resetScroll('inv'); }, get cat() { return invCat; }, set cat(k) { invCat = k; U().resetScroll('inv'); },
  get vista() { return confirmQuit ? 'sair' : sysView; }, set vista(v) { confirmQuit = v === 'sair'; sysView = v === 'sair' ? 'main' : v; U().resetScroll('sis'); },
  online, conversa, CATS, naCat, serve, veste, usa, planta, lugares, pergaminho, visitados, podeViajar, viaja, diario: drawDiary,
};
} // fim do escopo

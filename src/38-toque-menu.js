// =====================================================================
//  ELDORIA · o menu no celular: uma aba por vez ocupando a tela toda,
//  linhas do tamanho do dedo e a folha com os detalhes e as ações.
//  Os dados e as regras são os mesmos do menu de computador (38).
// =====================================================================
{
const MN = G.SC.menu, E = MN.E, K = G.Kit, u = G.UI, C = u.C;
const CURTO = { char: 'Herói', tree: 'Árvore', party: 'Grupo', on: 'Online', inv: 'Bolsa', map: 'Mapa', diary: 'Diário', sys: 'Opções' };
const LONGO = { party: 'Grupo', sys: 'Opções', on: 'Mundo online' };
let parte = 'resumo', caminho = 0, abaOn = 'gente', rotulo = null;
const icone = (n) => (G.Icons.has(n) ? n : 'quest');
const todos = () => G.S.Party.members().concat(G.S.Party.reserve());

// ------------------------------------------------------------ quem está na tela
// ◄ nome ►: some quando só há o herói. Tocar no nome mostra todo mundo. Deitado, fica na própria faixa do título. Devolve o que sobrou da área
function quem(q) {
  const l = todos(); if (l.length < 2) return q;
  const { x, y, w } = q.cab || q, c = E.c, i = l.findIndex((q) => q.id === c.id), r = K.troca(x, y, w, 26, c.name + ' · nv ' + c.lvl);
  if (r) E.c = l[(i + r + l.length) % l.length];
  if (c.apts > 0 || c.spts > 0) K.selo(x + w - 41, y + 2);
  if (u.click(x + 31, y, w - 62, 26)) G.folha({ t: 'Quem você quer ver?', ic: 'party', cols: 2, acoes: l.map((q) => ({ n: q.name + (q.apts > 0 || q.spts > 0 ? ' !' : ''), forte: q.id === c.id, fn: () => { E.c = q; } })) });
  return q.cab ? q : { x: q.x, y: q.y + 29, w: q.w, h: q.h - 29 };
}

// ------------------------------------------------------------ PERSONAGEM
function ficha(q) {
  let { x, y, w, h } = quem(q); const c = E.c, s = G.S.Char.stats(c), CL = G.D.CLASSES[c.cls], largo = w >= 330;
  if (largo) { const lw = Math.min(190, Math.floor(w * 0.4)); resumo(c, s, CL, x, y, lw, h); x += lw + 4; w -= lw + 4; if (parte === 'resumo') parte = 'attr'; } // deitado cabem as duas coisas
  const r = K.faixas(x, y, w, 24, (largo ? [] : [['resumo', 'Resumo']]).concat([['attr', 'Atributos'], ['eq', 'Equipamento']]), parte);
  if (r) parte = r;
  y += 27; h -= 27;
  (parte === 'attr' ? atributos : parte === 'eq' ? equipamento : resumo)(c, s, CL, x, y, w, h);
}
function resumo(c, s, CL, x, y, w, h) {
  u.panel(x, y, w, h, 'inset');
  K.rola('resumo', x + 1, y + 1, w - 2, h - 2, (y0) => {
    const tx = x + 65, tw = w - 71, R = G.D.RES[s.resId], sem = c.isHero && G.S.Char.semApelido(c), bw = Math.min(tw, 100); let yy = y0 + 7;
    u.rect(x + 7, yy, 52, 74, '#0f0b14'); u.rect(x + 8, yy + 1, 50, 72, '#241d2e'); u.img(G.R.Chars.sheet(c.look), 0, 0, 16, 24, x + 9, yy + 1, 3);
    u.text(u.fit(c.name, tw), tx, yy + 1, C.gold2); u.text(u.fit(sem ? 'Sem apelido' : G.S.Char.className(c), tw), tx, yy + 13, C.ink2);
    u.text('Nível ' + c.lvl, tx, yy + 27, C.ink);
    if (c.isHero) { if (u.btn(tx, yy + 45, bw, 27, 'Mudar visual')) { G.scene.push(G.SC.skin); return yy; } }
    else if (c.comp && u.btn(tx, yy + 45, bw, 27, 'Conversar', { icon: tw > 74 ? 'fala' : null })) { E.conversa(c); return yy; }
    yy += 81;
    const barra = (n, v, max, cor, txt, info) => { u.text(n, x + 8, yy, C.ink); u.text(txt, x + w - 9, yy, cor, { align: 'right' }); u.bar(x + 8, yy + 11, w - 17, 7, v, max, cor); if (info && u.click(x + 4, yy - 2, w - 8, 22)) G.folha(info); yy += 23; };
    barra('Experiência', c.xp, G.D.xpNext(c.lvl), '#5fb4e8', c.lvl >= G.D.MAX_LVL ? 'máximo' : c.xp + ' / ' + G.D.xpNext(c.lvl));
    barra('Vida', c.hp, s.maxHp, '#63c74d', c.hp + ' / ' + s.maxHp);
    barra(R.n, s.resKind === 'mana' ? c.mp : s.maxRes, s.maxRes, R.c, s.resKind === 'mana' ? c.mp + ' / ' + s.maxRes : 'máx. ' + s.maxRes, { t: R.n, c: R.c, linhas: R.d });
    if (c.apts > 0) { if (u.btn(x + 6, yy, w - 12, 26, c.apts + (c.apts > 1 ? ' pontos' : ' ponto') + ' de atributo', { sel: true, icon: 'up' })) { parte = 'attr'; u.resetScroll('attr'); } yy += 29; }
    if (c.spts > 0) { if (u.btn(x + 6, yy, w - 12, 26, c.spts + (c.spts > 1 ? ' pontos' : ' ponto') + ' de habilidade', { sel: true, icon: 'tree' })) E.tab = 'tree'; yy += 29; }
    u.text('Dado de vida d' + CL.hd + ' · Prof. +' + s.prof, x + 8, yy + 2, C.mute); yy += 16;
    if (c.comp && G.D.COMPS[c.comp]) yy += u.wrap(G.D.COMPS[c.comp].pers || '', x + 8, yy, w - 18, C.ink2) + 2;
    return yy + 3;
  });
}
function atributos(c, s, CL, x, y, w, h) {
  u.panel(x, y, w, h, 'inset');
  K.rola('attr', x + 1, y + 1, w - 2, h - 2, (y0) => {
    let yy = K.secao('Atributos', x + 3, y0 + 3, w - 7, { dir: c.apts ? c.apts + (c.apts > 1 ? ' pontos para usar' : ' ponto para usar') : 'sem pontos', dirc: c.apts ? C.gold2 : C.mute });
    for (const a of G.D.ATTRS) {
      const A = G.D.ATTR[a], v = c.attrs[a], m = mod(v), pode = G.S.Char.canRaise(c, a), custo = G.D.attrCost(v), topo = v >= G.D.ATTR_CAP;
      const sobe = () => { G.S.Char.raise(c, a); G.A.sfx('confirm'); };
      if (K.sinal(x + w - 42, yy, 35, 25, true, { dis: !pode, sel: pode })) sobe();
      if (K.linha(x + 4, yy, w - 48, 25, { n: A.n, wd: 58 })) G.folha({ t: A.n + ' ' + v + ' (' + signed(m) + ')', linhas: [{ t: A.d }, { t: 'O modificador é (valor − 10) ÷ 2.' + (topo ? ' Este valor já está no máximo.' : ' Subir para ' + (v + 1) + ' custa ' + custo + (custo > 1 ? ' pontos.' : ' ponto.')), c: C.ink2 }], acoes: topo ? [] : [{ n: 'Aumentar', dis: !pode, forte: pode, fn: sobe }] });
      u.text(String(v), x + w - 78, yy + 8, C.gold2, { align: 'right' }); u.text(signed(m), x + w - 54, yy + 8, m >= 0 ? C.good : C.bad, { align: 'right' });
      yy += 27;
    }
    yy = K.secao('Em combate', x + 3, yy + 3, w - 7);
    const st = [['Classe de Armadura', s.ca], ['Velocidade', s.vel], ['Arma', s.w.n], ['Ataque', signed(s.w.atk)], ['Dano', s.w.dice + (s.w.dmg ? signed(s.w.dmg) : '') + ' ' + (G.D.DMG[s.w.type] ? G.D.DMG[s.w.type].n : '')]];
    if (s.cast) st.push(['CD de magia', s.dc], ['Ataque mágico', signed(s.spellAtk)]);
    st.push(['Percepção passiva', G.S.Char.passivePerception(c)], ['Resistências', CL.saves.map((a) => G.D.ATTR[a].s).join(', ')]);
    for (const [k, v] of st) { u.text(k, x + 8, yy + 1, C.ink2); u.text(u.fit(String(v), w - 24 - u.tw(k)), x + w - 9, yy + 1, C.ink, { align: 'right' }); yy += 13; }
    return yy + 3;
  });
}
function equipamento(c, s, CL, x, y, w, h) {
  u.panel(x, y, w, h, 'inset');
  K.rola('eq', x + 1, y + 1, w - 2, h - 2, (y0) => {
    let yy = y0 + 4;
    for (const sl of G.D.SLOTS) {
      const it = c.eq[sl], b = it && G.S.Items.base(it), ver = () => { E.tab = 'inv'; E.cat = sl === 'arma' ? 'arma' : sl.startsWith('acess') ? 'acess' : 'armadura'; };
      if (K.linha(x + 4, yy, w - 10, 28, { ic: b ? icone(b.ic) : null, n: it ? G.S.Items.name(it) : '— vazio —', c: it ? G.S.Items.color(it) : C.mute, sub: G.D.SLOT_N[sl], dir: it ? null : 'escolher', dirc: C.mute })) {
        if (!it) { ver(); return yy; }
        const L = G.S.Items.tipLines(it, c);
        G.folha({ t: L[0].t, c: L[0].c, ic: icone(b.ic), linhas: L.slice(1), acoes: [{ n: 'Trocar por outro', fn: ver }, { n: 'Tirar', fn: () => { G.S.Char.unequip(c, sl); G.st.inv.push(it); G.A.sfx('item'); } }] });
      }
      yy += 30;
    }
    const pas = G.S.Char.passives(c).filter((p) => G.D.SK[p.id]);
    if (pas.length) yy = K.secao('Passivas', x + 3, yy + 3, w - 7);
    for (const p of pas) { const sk = G.D.SK[p.id], d = G.D.skDesc(sk, p.r); if (K.linha(x + 4, yy, w - 10, 26, { ic: icone(sk.ic), n: sk.n, sub: d, dir: p.r > 1 ? 'rank ' + p.r : null })) G.folha({ t: sk.n + (p.r > 1 ? ' (rank ' + p.r + ')' : ''), ic: icone(sk.ic), linhas: d }); yy += 28; }
    return yy + 2;
  });
}

// ------------------------------------------------------------ ÁRVORE DE HABILIDADES
function arvore(q) {
  let { x, y, w, h } = quem(q); const c = E.c, T = G.D.TREES[c.cls], tres = w >= 480;
  u.text(c.spts ? c.spts + (c.spts > 1 ? ' pontos para usar' : ' ponto para usar') : 'Sem pontos de habilidade', x + 2, y + 1, c.spts ? C.gold2 : C.mute); u.text('usados: ' + G.S.Tree.spent(c), x + w - 2, y + 1, C.mute, { align: 'right' });
  y += 14; h -= 14;
  const nomes = tres ? ['Os três caminhos'] : T.map((p) => p.n); nomes.push('Aprendidas por nível'); caminho = Math.min(caminho, nomes.length - 1);
  if (tres) { const r = K.faixas(x, y, w, 24, nomes.map((n, i) => [i, n]), caminho); if (r != null) caminho = r; }
  else { const r = K.troca(x, y, w, 26, nomes[caminho], { c: T[caminho] && T[caminho].c }); if (r) { caminho = (caminho + r + nomes.length) % nomes.length; u.resetScroll('ramo'); } }
  y += 29; h -= 29;
  if (caminho === nomes.length - 1) { porNivel(c, x, y, w, h); return; }
  if (!tres) { ramo('ramo', c, T[caminho], x, y, w, h); return; }
  const cw = Math.floor((w - 8) / 3); T.forEach((p, i) => ramo('ramo' + i, c, p, x + i * (cw + 4), y, cw, h, true));
}
// um caminho: cartões ligados por linhas, uma camada por fileira
function ramo(id, c, p, x, y, w, h, titulo) {
  u.panel(x, y, w, h, 'inset');
  if (titulo) { u.rect(x + 1, y + 1, w - 2, 15, G.R.shade(p.c, -0.55)); u.text(u.fit(p.n, w - 8), x + w / 2, y + 4, p.c, { align: 'center' }); y += 16; h -= 16; }
  const ch = 37, vao = clamp(Math.floor((h - 14 - 5 * ch) / 4), 9, 20), meia = Math.floor((w - 15) / 2), camadas = {}, pos = {};
  for (const n of p.nodes) (camadas[n.tier] = camadas[n.tier] || []).push(n);
  K.rola(id, x + 1, y + 1, w - 2, h - 2, (y0) => {
    for (const k in camadas) camadas[k].forEach((n, i) => { const um = camadas[k].length < 2, cw = um ? Math.min(w - 12, Math.max(meia, 150)) : meia; pos[n.id] = [um ? x + Math.round((w - cw) / 2) - 1 : x + 5 + i * (meia + 4), y0 + 5 + (n.tier - 1) * (ch + vao), cw]; });
    for (const n of p.nodes) for (const r of [].concat(n.req || [])) { // linhas até o que ela exige
      const a = pos[r], b = pos[n.id]; if (!a || !b) continue;
      const cor = (c.tree[r] | 0) > 0 ? '#c98a2a' : '#4a3d5e', ax = a[0] + (a[2] >> 1), ay = a[1] + ch, bx = b[0] + (b[2] >> 1), q = Math.floor((b[1] - ay) / 2);
      u.rect(ax, ay, 2, q + 1, cor); u.rect(Math.min(ax, bx), ay + q, Math.abs(bx - ax) + 2, 2, cor); u.rect(bx, ay + q, 2, b[1] - ay - q, cor);
    }
    for (const n of p.nodes) no(c, p, n, ...pos[n.id], ch);
    return y0 + 5 + 5 * ch + 4 * vao + 5;
  });
}
function no(c, p, n, x, y, w, h) {
  const sk = G.D.SK[n.id], r = c.tree[n.id] | 0, why = G.S.Tree.why(c, n.id), pode = !why, tem = r > 0, cheio = r >= n.max;
  if (u.click(x, y, w, h)) {
    const custo = !sk.passive && sk.cost != null ? [{ t: 'Custo: ' + (sk.costFn ? 'variável' : sk.cost) + ' ' + G.D.RES[G.D.CLASSES[c.cls].res].n + (sk.bonus ? ' · ação bônus' : ''), c: C.ink2 }] : [];
    G.folha({ t: sk.n, c: p.c, ic: icone(sk.ic), sub: (sk.passive ? 'Passiva' : sk.cat === 'mag' ? 'Magia' : 'Técnica') + ' · camada ' + n.tier + ' · rank ' + r + '/' + n.max,
      linhas: custo.concat([{ t: G.D.skDesc(sk, Math.max(1, r)) }], tem && !cheio ? [{ sep: 1 }, { t: 'Próximo rank: ' + G.D.skDesc(sk, r + 1), c: C.good }] : [], pode ? [] : [{ sep: 1 }, { t: why, c: cheio ? C.gold2 : C.bad }]),
      acoes: cheio ? [] : [{ n: tem ? 'Subir para o rank ' + (r + 1) : 'Aprender', dis: !pode, forte: pode, fn: () => { if (G.S.Tree.learn(c, n.id)) { G.A.sfx('levelup'); G.Cel.vibra(20); } } }] });
  }
  const p2 = u.hover(x, y, w, h) && u.mdown;
  u.rect(x, y, w, h, tem ? (cheio ? '#fee761' : '#feae34') : pode ? '#63c74d' : '#3a2f48'); u.rect(x + 1, y + 1, w - 2, h - 2, p2 ? C.btnH : tem ? '#3a2a1a' : pode ? '#20301f' : '#1f1829');
  G.Icons.draw(icone(sk.ic), x + 5, y + 5); if (!tem && !pode) u.alpha(0.55, () => u.rect(x + 4, y + 4, 14, 14, '#1f1829'));
  G.Font.wrap(sk.n, w - 25).slice(0, 2).forEach((s, i, l) => u.text(i && l.length > 1 ? u.fit(s, w - 25) : s, x + 21, y + 4 + i * 11, tem ? C.gold2 : pode ? C.ink : C.mute));
  for (let i = 0; i < n.max; i++) { u.rect(x + 21 + i * 8, y + h - 8, 6, 4, '#0f0b14'); if (i < r) u.rect(x + 22 + i * 8, y + h - 7, 4, 2, '#fee761'); }
  if (pode) u.text(tem ? 'melhorar' : 'aprender', x + w - 4, y + h - 11, C.good, { align: 'right' });
}
// habilidades que a classe ganha sozinha ao subir de nível, e as exclusivas dos companheiros
function porNivel(c, x, y, w, h) {
  u.panel(x, y, w, h, 'inset');
  const L = G.D.CLASSES[c.cls].learn, cols = w >= 330 ? 2 : 1, cw = Math.floor((w - 8) / cols), l = [];
  for (const lv in L) for (const id of L[lv]) if (G.D.SK[id]) l.push([G.D.SK[id], c.lvl >= +lv, 'Nível ' + lv]);
  for (const id of c.extra || []) if (G.D.SK[id]) l.push([G.D.SK[id], true, 'Exclusiva']);
  K.rola('nivel', x + 1, y + 1, w - 2, h - 2, (y0) => {
    l.forEach(([sk, tem, quando], i) => { const X = x + 4 + (i % cols) * cw, Y = y0 + 4 + Math.floor(i / cols) * 30; if (K.linha(X, Y, cw - 2, 28, { ic: icone(sk.ic), n: sk.n, sub: quando + (tem ? '' : ' (ainda não)'), dis: !tem })) G.folha({ t: sk.n, ic: icone(sk.ic), sub: quando, linhas: G.D.skDesc(sk, 1) }); });
    let yy = y0 + 8 + Math.ceil(l.length / cols) * 30;
    yy += u.wrap('Para redistribuir pontos, fale com um Mestre de habilidades, como o Mestre Aldric, em Pedra Clara.', x + 8, yy, w - 18, C.mute);
    return yy + 4;
  });
}

// ------------------------------------------------------------ GRUPO
function grupo({ x, y, w, h }) {
  const P = G.S.Party, ativo = G.st.party.map((id) => P.get(id)), res = P.reserve(), cheio = ativo.length >= P.MAX, dois = w >= 330, cw = dois ? Math.floor((w - 6) / 2) : w;
  const linha = (c, X, yy, W) => {
    const s = G.S.Char.stats(c);
    if (K.linha(X, yy, W, 34, { look: c.look, n: c.name, sub: G.S.Char.semApelido(c) ? 'Herói' : G.S.Char.className(c), dir: 'nv ' + c.lvl, dir2: ' ', wd: 62, sel: false })) membro(c, cheio);
    u.bar(X + W - 63, yy + 18, 58, 7, c.hp, s.maxHp, c.hp / s.maxHp < 0.3 ? C.bad : '#63c74d');
    if (c.apts > 0 || c.spts > 0) K.selo(X + 2, yy + 2);
  };
  const lado1 = (X, y0, W) => { let yy = K.secao('No grupo', X, y0 + 2, W, { dir: ativo.length + ' de ' + P.MAX }); for (const c of ativo) { linha(c, X + 1, yy, W - 4); yy += 36; } return yy; };
  const lado2 = (X, y0, W) => {
    let yy = K.secao('Na reserva', X, y0 + 2, W, { dir: res.length ? String(res.length) : '' });
    if (!res.length) return yy + u.wrap('Ninguém na reserva. Há aliados pelas cidades de Eldoria, um de cada classe.', X + 4, yy, W - 10, C.mute) + 6;
    for (const c of res) { linha(c, X + 1, yy, W - 4); yy += 36; } return yy;
  };
  u.panel(x, y, w, h, 'inset');
  if (dois) { K.rola('gr1', x + 2, y + 1, cw - 2, h - 2, (q) => lado1(x + 3, q, cw - 4)); K.rola('gr2', x + cw + 4, y + 1, cw - 2, h - 2, (q) => lado2(x + cw + 5, q, cw - 6)); u.rect(x + cw + 1, y + 4, 1, h - 8, '#3a2f48'); }
  else K.rola('gr', x + 2, y + 1, w - 4, h - 2, (q) => lado2(x + 3, lado1(x + 3, q, w - 6) + 4, w - 6));
}
function membro(c, cheio) {
  const P = G.S.Party, D = c.comp && G.D.COMPS[c.comp], i = G.st.party.indexOf(c.id), ver = { n: 'Ver ficha', ic: 'party', fn: () => { E.c = c; parte = 'resumo'; E.tab = 'char'; } };
  if (!D) { G.folha({ t: c.name, look: c.look, sub: G.S.Char.className(c) + ' · nv ' + c.lvl, linhas: 'O herói sempre faz parte do grupo.', acoes: [ver, { n: 'Mudar visual', ic: 'star', fn: () => G.scene.push(G.SC.skin) }], cols: 2 }); return; }
  const ac = [{ n: 'Conversar', ic: 'fala', forte: true, fn: () => E.conversa(c) }, ver];
  if (i >= 0) { if (i > 1) ac.push({ n: 'Subir na ordem', fn: () => P.move(c.id, -1) }); if (i < G.st.party.length - 1) ac.push({ n: 'Descer na ordem', fn: () => P.move(c.id, 1) }); ac.push({ n: 'Pôr na reserva', fn: () => P.setActive(c.id, false) }); }
  else ac.push({ n: cheio ? 'Grupo cheio' : 'Pôr no grupo', dis: cheio, fn: () => P.setActive(c.id, true) });
  G.folha({ t: D.n + ', nv ' + c.lvl, look: c.look, sub: (D.title || G.D.CLASSES[D.cls].n) + ' · afinidade ' + (c.aff | 0), linhas: [{ t: D.bio || '' }].concat(D.pers ? [{ t: D.pers, c: C.ink2 }] : []), acoes: ac, cols: 2 });
}

// ------------------------------------------------------------ INVENTÁRIO
function bolsa(q) {
  let { x, y, w, h } = quem(q); const c = E.c, n = E.CATS.length;
  E.CATS.forEach(([k, , ic], i) => { const a = Math.round((w * i) / n), b = Math.round((w * (i + 1)) / n), q = E.naCat(k).length; if (K.icone(x + a, y, b - a - (i < n - 1 ? 1 : 0), 28, icone(ic), q ? String(q) : '–', { sel: E.cat === k })) E.cat = k; });
  y += 31; h -= 31;
  u.panel(x, y, w, h, 'inset');
  const itens = E.naCat(E.cat), cols = w >= 400 ? 2 : 1, cw = Math.floor((w - 8) / cols);
  K.rola('inv', x + 1, y + 1, w - 2, h - 2, (y0) => {
    if (E.online()) { // rola junto com a lista
      const n = G.S.Chao.meus, m = n ? Math.floor((w - 11) / 2) : w - 8;
      if (u.btn(x + 4, y0 + 4, m, 25, 'Largar ouro', { icon: 'coin', dis: G.st.gold < 1 })) G.On.querLargar();
      if (n && u.btn(x + 7 + m, y0 + 4, m, 25, 'Recolher (' + n + ')', { icon: 'palm' })) G.On.recolhe();
      y0 += 30;
    }
    const yy = K.secao(E.CATS.find((q) => q[0] === E.cat)[1], x + 3, y0 + 2, w - 8, { dir: itens.length ? '' : 'nada aqui ainda' });
    itens.forEach((it, i) => {
      const b = G.S.Items.base(it), X = x + 4 + (i % cols) * cw, Y = yy + Math.floor(i / cols) * 30, modo = E.serve(it), why = modo === 'veste' ? G.S.Char.canEquip(c, it) : null, L = Y > y - 30 && Y < y + h ? G.S.Items.tipLines(it, null) : null;
      if (!L) return;
      if (K.linha(X, Y, cw - 3, 28, { ic: icone(b.ic), n: G.S.Items.name(it), c: b.stack ? C.ink : G.S.Items.color(it), sub: b.stack ? b.d || '' : (L[2] || L[1] || { t: '' }).t, dir: b.stack ? '×' + it.n : 'nv ' + G.S.Items.lvlReq(it), dirc: why ? C.bad : C.ink2 })) item(it);
    });
    return yy + Math.ceil(itens.length / cols) * 30 + 2;
  });
}
function item(it) {
  const b = G.S.Items.base(it), modo = E.serve(it), c = E.c, L = G.S.Items.tipLines(it, modo === 'veste' ? c : null), f = { t: G.S.Items.name(it), c: L[0].c, ic: icone(b.ic), linhas: L.slice(1), acoes: [] };
  if (b.stack) f.sub = 'Você tem ' + it.n;
  if (modo === 'veste') {
    const cur = c.eq[G.S.Char.slotFor(it, c)], why = G.S.Char.canEquip(c, it);
    f.linhas = f.linhas.concat([{ sep: 1 }, { t: cur ? 'Agora em uso: ' + G.S.Items.name(cur) : 'O espaço está vazio.', c: cur ? G.S.Items.color(cur) : C.mute }], cur ? G.S.Items.tipLines(cur, null).slice(1).filter((q) => q.c !== C.ink2).map((q) => ({ t: q.t, c: C.mute })) : []);
    f.acoes = [{ n: 'Equipar em ' + c.name, forte: !why, dis: !!why, fn: () => E.veste(it, c) }];
  } else if (modo === 'usa') { // a folha continua aberta enquanto houver mais um
    const l = G.S.Party.members(), resta = () => G.st.inv.includes(it) && it.n > 0; f.cols = l.length > 1 ? 2 : 1;
    f.acoes = () => { if (!resta()) { K.fecha(); return []; } f.sub = 'Você tem ' + it.n; return l.map((q) => ({ n: (l.length > 1 ? '' : 'Usar em ') + q.name + ' ' + q.hp + '/' + G.S.Char.stats(q).maxHp, fica: true, fn: () => E.usa(it, q) })); };
    if (l.length > 1) f.linhas = f.linhas.concat([{ sep: 1 }, { t: 'Usar em quem?', c: C.gold }]);
  }
  if (E.online() && G.S.Chao.podeLargar(it)) {
    const a = f.acoes, larga = { n: 'Largar no chão', ic: 'palm', fn: () => G.On.querLargar(it) };
    f.acoes = typeof a === 'function' ? () => { const l = a(); return l.length ? l.concat([larga]) : l; } : a.concat([larga]);
  }
  G.folha(f);
}

// ------------------------------------------------------------ MAPA
function mapa({ x, y, w, h }) {
  const largo = w > h * 1.25, mw = largo ? Math.min(Math.floor(w * 0.56), Math.round((h - 2) * 1.5)) : w, mh = largo ? h : Math.min(Math.round(w * 0.72), Math.floor(h * 0.52));
  if (E.online()) { mundo(x, y, w, h, largo, mw, mh); return; }
  E.pergaminho(x, y, mw, mh);
  const lx = largo ? x + mw + 4 : x, ly = largo ? y : y + mh + 4, lw = largo ? w - mw - 4 : w, lh = largo ? h : h - mh - 4, cur = G.D.MAPS[G.st.world.map], pode = E.podeViajar(), towns = Object.keys(G.st.world.towns).filter((id) => G.D.MAPS[id]);
  u.panel(lx, ly, lw, lh, 'inset');
  K.rola('viagem', lx + 1, ly + 1, lw - 2, lh - 2, (y0) => {
    let yy = y0 + 5; yy += u.wrap('Você está em ' + (cur ? cur.name : '?') + '.', lx + 7, yy, lw - 16, C.ink) + 2;
    yy = K.secao('Viagem rápida', lx + 3, yy, lw - 8);
    if (!pode) yy += u.wrap('Não dá para viajar daqui: masmorras e lugares perigosos não deixam.', lx + 7, yy, lw - 16, C.mute) + 4;
    for (const id of towns) { if (u.btn(lx + 5, yy, lw - 12, 26, G.D.MAPS[id].name, { dis: !pode || id === G.st.world.map, icon: 'flag', left: 1 })) { E.viaja(id); return yy; } yy += 28; }
    if (!towns.length) yy += u.wrap('As cidades que você visitar aparecem aqui.', lx + 7, yy, lw - 16, C.mute) + 3;
    u.text('Lugares visitados: ' + E.visitados().filter((id) => !G.D.MAPS[id].inside).length, lx + 7, yy + 3, C.mute); yy += 17;
    yy += u.wrap('Toque numa região do mapa para ver o que você já conhece dela.', lx + 7, yy, lw - 16, C.mute) + 4;
    return yy;
  });
}
// a lista do mundo aberto: tocar num lugar, missão ou pessoa vira a seta para lá
function lugaresAb(lx, ly, lw, lh) {
  u.panel(lx, ly, lw, lh, 'inset');
  K.rola('lugares', lx + 1, ly + 1, lw - 2, lh - 2, (y0) => {
    let yy = y0 + 4; const v = rotulo && rotulo.ate > G.time && rotulo.vai;
    if (v) { if (u.btn(lx + 5, yy, lw - 12, 26, 'Ver o caminho até lá', { icon: 'map', sel: true })) { E.segueOnde(v); rotulo = null; return yy; } yy += 30; }
    else yy += u.wrap(E.DICA_MAPA, lx + 7, yy, lw - 16, C.mute) + 3;
    for (const q of E.listaAberta()) {
      if (q.t) { yy = K.secao(q.t, lx + 3, yy, lw - 8, { dir: q.d }); continue; }
      const a = u.hover(lx + 3, yy, lw - 8, 21) && u.mdown; if (q.sel || a) u.rect(lx + 3, yy, lw - 8, 21, q.sel ? '#1d3a40' : C.btnH);
      const d = u.fit(String(q.d || ''), Math.floor(lw * 0.42)); u.text(u.fit(q.n, lw - 26 - u.tw(d)), lx + 8, yy + 6, q.sel ? '#5fd3c7' : q.c); u.text(d, lx + lw - 10, yy + 6, C.mute, { align: 'right' });
      if (u.click(lx + 3, yy, lw - 8, 21)) { E.segueOnde(q.vai); return yy; } yy += 22;
    }
    return yy + 4;
  });
}
function mundo(x, y, w, h, largo, mw, mh) {
  const ab = !!G.st.on.ab, fora = ab && G.st.world.map === G.S.Aberto.ID, marcas = (fora ? E.cartaAberta : E.planta)(x, y, mw, mh);
  if (u.mpress && !u.consumed && u.hover(x, y, mw, mh)) { // tocar perto de uma marca mostra o que ela é
    u.consumed = true; let q = null, bd = 16; for (const m of marcas) { const d = Math.hypot(u.mx - m[0], u.my - m[1]); if (d < bd) { bd = d; q = m; } } rotulo = q ? { t: q[2], c: q[3], vai: q[4], ate: G.time + 5 } : null; if (q) G.A.sfx('click');
  }
  if (rotulo && rotulo.ate > G.time) { const tw = Math.min(mw - 8, u.tw(rotulo.t) + 18), X = Math.round(x + (mw - tw) / 2), Y = y + mh - 19; u.rect(X, Y, tw, 15, '#120d1a'); u.rect(X + 4, Y + 5, 5, 5, rotulo.c); u.text(u.fit(rotulo.t, tw - 16), X + 13, Y + 3, C.ink); }
  if (ab) { lugaresAb(largo ? x + mw + 4 : x, largo ? y : y + mh + 4, largo ? w - mw - 4 : w, largo ? h : h - mh - 4); return; }
  const lx = largo ? x + mw + 4 : x, ly = largo ? y : y + mh + 4, lw = largo ? w - mw - 4 : w, lh = largo ? h : h - mh - 4;
  u.panel(lx, ly, lw, lh, 'inset');
  K.rola('lugares', lx + 1, ly + 1, lw - 2, lh - 2, (y0) => {
    let yy = K.secao('Lugares', lx + 3, y0 + 2, lw - 8, { dir: 'pessoas' });
    for (const q of E.lugares()) {
      const a = lx + (q.dentro ? 15 : 7), n = q.qtd ? String(q.qtd) : '';
      u.text(u.fit(q.n, lw - 88 - (a - lx)), a, yy + 1, q.aqui ? C.gold2 : q.visto ? C.ink : C.mute); u.text(q.nv, lx + lw - 26, yy + 1, C.mute, { align: 'right' }); if (n) u.text(n, lx + lw - 9, yy + 1, C.good, { align: 'right' }); yy += 14;
    }
    return yy + 3 + u.wrap('A Pedra de Viagem, no Bastião, leva às regiões que você já visitou.', lx + 7, yy + 3, lw - 16, C.mute) + 3;
  });
}

// ------------------------------------------------------------ OPÇÕES
const COMO = [
  ['Conta', 'Na tela de título, toque em Conta para jogar os mesmos jogos aqui e no computador. Quem começa outra aventura encontra a anterior em Continuar, nos Guardados.'],
  ['Andar', 'Arraste o direcional, ou toque no chão para o herói ir até lá.'], ['Agir', 'O botão grande muda conforme o que está na frente: conversar, abrir, ler, pegar. Tocar direto na pessoa ou no baú também vale.'],
  ['Lutar', 'O botão vermelho acende perto de um inimigo.'], ['Batalha', 'Escolha a ação e depois o alvo. O "i" explica cada habilidade, e tocar numa criatura mostra como ela está.'],
  ['Segurar', 'Segure o dedo num botão para ler o que ele faz. Na batalha, segurar acelera as animações.'], ['Rolar', 'Listas compridas rolam com o dedo.'],
];
const COMO_ON = [['Mundo aberto', 'Para chegar a alguém, só andando ou de trem. No Mapa, toque em um lugar, uma missão ou uma pessoa e a seta mostra o caminho. A passagem de trem é vendida no guichê de cada estação.'], ['Chat', 'O botão Chat abre o teclado e fala com todos no mundo.'], ['Grupo', 'Fique de frente para alguém e toque em Falar, ou use a aba Online, para convidar. O convite de outra pessoa aparece no alto da tela.'], ['Ajudar', 'Perto da luta de outra pessoa, o botão vermelho vira Ajudar.'], ['Largar', 'Na Bolsa, toque em um item e escolha Largar no chão. Largar ouro fica no alto da lista. Em grupo, só o grupo pode pegar.'], ['Pegar', 'Toque no que está no chão, ou chegue perto e use o botão Pegar. O que ninguém pega volta para quem largou.']];
const REGRAS = ['O herói sempre age primeiro na batalha. Depois a ordem segue a Velocidade.', 'Chefes poderosos podem agir mais de uma vez por rodada. A fila de turnos, no alto da tela, mostra quando.', 'Atributos e habilidades sobem a cada nível: distribua nas abas Herói e Árvore.'];
G.comoJogar = function (id, x, y, w, h, on) { // também usado na tela de título
  K.rola(id, x, y, w, h, (y0) => {
    let yy = y0 + 2;
    for (const [k, v] of on ? COMO.concat(COMO_ON) : COMO) { u.text(k, x + 4, yy, C.gold2); yy += 11; yy += u.wrap(v, x + 4, yy, w - 12, C.ink2) + 4; }
    if (!G.Cel.podeCheia() && !G.Cel.instalado() && window.top === window) { u.text('Tela cheia', x + 4, yy, C.gold2); yy += 11; yy += u.wrap('No menu de compartilhar do navegador, escolha "Adicionar à Tela de Início" e abra o jogo pelo ícone.', x + 4, yy, w - 12, C.ink2) + 4; }
    yy = K.secao('Regras', x, yy, w - 4); for (const r of REGRAS) yy += u.wrap(r, x + 4, yy, w - 12, C.ink2) + 3;
    return yy + 2;
  });
};
// configurações em linhas altas; a tela de título usa a mesma lista
G.ajustesCel = function (id, x, y, w, h) {
  const S = G.settings, largo = w >= 330;
  K.rola(id, x, y, w, h, (y0) => {
    let yy = y0 + 3;
    const muda = (k, v) => { S[k] = v; G.saveSettings(); };
    const escolha = (t, k, ops, depois, info) => { // o nome em cima e as opções embaixo; deitado, lado a lado
      const X = largo ? x + Math.floor(w * 0.45) : x + 3, W = largo ? x + w - 6 - X : w - 8;
      u.text(t, x + 4, yy + (largo ? 9 : 2), C.ink); if (info && u.click(x, yy, largo ? X - x : w, largo ? 26 : 12)) G.folha({ t, linhas: info });
      if (!largo) yy += 13;
      const r = K.faixas(X, yy, W, 26, ops, S[k]); if (r != null && r !== S[k]) { muda(k, r); if (depois) depois(r); } yy += largo ? 30 : 32;
    };
    const volume = (t, k) => {
      u.text(t, x + 4, yy + 9, C.ink);
      if (K.sinal(x + w - 104, yy, 32, 26, false)) muda(k, clamp(Math.round(S[k] * 10 - 1) / 10, 0, 1));
      u.text(Math.round(S[k] * 10) * 10 + '%', x + w - 54, yy + 9, C.gold2, { align: 'center' });
      if (K.sinal(x + w - 37, yy, 32, 26, true)) { muda(k, clamp(Math.round(S[k] * 10 + 1) / 10, 0, 1)); G.A.sfx('click'); } yy += 30;
    };
    const liga = (t, k, info) => { u.text(t, x + 4, yy + 9, C.ink); if (u.click(x, yy, w - 74, 26)) G.folha({ t, linhas: info }); if (u.btn(x + w - 69, yy, 64, 26, S[k] ? 'Ligado' : 'Desligado', { sel: S[k] })) { muda(k, !S[k]); G.Cel.vibra(12); } yy += 30; };
    volume('Música', 'music'); volume('Efeitos', 'sfx');
    escolha('Velocidade das batalhas', 'battleSpeed', [[1, '1x'], [2, '2x'], [3, '3x']]);
    escolha('Velocidade do texto', 'textSpeed', [[1, '1x'], [2, '2x'], [3, '3x']]);
    escolha('Pontos dos companheiros', 'autoComp', [[true, 'Automático'], [false, 'Eu escolho']], null, 'No automático, os companheiros gastam sozinhos os pontos ao subir de nível. Os do herói são sempre com você.');
    if (navigator.vibrate) liga('Vibração', 'vibra', 'Um toque leve ao apertar os botões e ao acertar golpes.');
    liga('Economizar bateria', 'eco', 'Desenha metade dos quadros por segundo. O jogo fica um pouco menos liso, e o aparelho esquenta e gasta menos.');
    const tam = G.Cel.tamanhos(); if (tam.length > 1) escolha('Tamanho das letras e botões', 'tam', tam.map(([v]) => [v, v < 0 ? 'Menor' : v ? 'Maior' : 'Normal']), () => G.Render.resize());
    escolha('Controles', 'controle', [['auto', 'Automático'], ['toque', 'Toque'], ['teclas', 'Teclado']], () => G.Cel.decide(true), 'Automático reconhece o aparelho sozinho. Teclado mostra a versão de computador, para quem ligou um teclado e um mouse.');
    if (G.Cel.podeCheia() && !G.Cel.instalado()) { u.btn(x + 3, yy, w - 8, 28, G.Cel.cheia() ? 'Sair da tela cheia' : 'Usar a tela cheia', { icon: 'eye', fundo: true }); const a = u.visivel(x + 3, yy, w - 8, 28); if (a) G.Cel.poeDireto(Object.assign(a, { fn: G.Cel.telaCheia })); yy += 32; }
    return yy + 2;
  });
};
function opcoes({ x, y, w, h }) {
  const v = E.vista, on = E.online();
  if (v === 'cfg' || v === 'keys') {
    if (u.btn(x, y, 62, 24, '← Voltar')) { E.vista = 'main'; return; }
    u.text(v === 'cfg' ? 'Configurações' : 'Como jogar', x + w - 4, y + 8, C.gold, { align: 'right' });
    y += 28; h -= 28; u.panel(x, y, w, h, 'inset');
    if (v === 'cfg') G.ajustesCel('ajustes', x + 3, y + 2, w - 6, h - 4); else G.comoJogar('como', x + 3, y + 2, w - 6, h - 4, on);
    return;
  }
  const B = (n, ic, fn, o) => [n, ic, fn, o || {}], l = on ? [] : [B('Salvar jogo', 'save', () => G.scene.push(G.SC.saveui, { mode: 'save' }), { dis: G.D.MAPS[G.st.world.map].noSave }), B('Carregar jogo', 'book', () => G.scene.push(G.SC.saveui, { mode: 'load' }))];
  l.push(B('Conta', 'key', () => G.scene.push(G.SC.conta)), B('Configurações', 'gear', () => { E.vista = 'cfg'; }), B('Como jogar', 'quest', () => { E.vista = 'keys'; }));
  if (G.Cel.podeCheia() && !G.Cel.instalado()) l.push(B(G.Cel.cheia() ? 'Sair da tela cheia' : 'Tela cheia', 'eye', null, { direto: G.Cel.telaCheia }));
  l.push(B(on ? 'Sair do mundo online' : 'Voltar ao título', 'exit', () => { if (on) G.folha({ t: 'Sair do mundo online?', ic: 'exit', linhas: 'Seu personagem fica salvo no lugar em que está, e você sai do grupo.', acoes: [{ n: 'Sair', forte: true, fn: () => { G.On.sai(); G.scene.replace(G.SC.online); } }], fechar: 'Ficar' });
    else G.folha({ t: 'Voltar ao título?', ic: 'exit', linhas: 'O que aconteceu desde o último salvamento se perde se você sair sem salvar.', acoes: [{ n: 'Salvar e sair', ic: 'save', forte: true, fn: () => { G.S.Save.auto(true); G.scene.replace(G.SC.title); } }, { n: 'Sair sem salvar', fn: () => G.scene.replace(G.SC.title) }], fechar: 'Continuar jogando' }); }));
  const cols = w >= 330 ? 2 : 1, cw = Math.floor((w + 4) / cols);
  K.rola('sis', x, y, w, h, (y0) => {
    let yy = y0 + 1;
    for (let i = 0; i < l.length; i++) {
      const [n, ic, fn, o] = l[i], X = x + (i % cols) * cw, Y = yy + Math.floor(i / cols) * 33;
      if (u.btn(X, Y, cw - 4, 30, n, { icon: icone(ic), dis: o.dis, fundo: !!o.direto }) && fn) { fn(); return yy; }
      if (o.direto) { const a = u.visivel(X, Y, cw - 4, 30); if (a) G.Cel.poeDireto(Object.assign(a, { fn: o.direto })); }
    }
    yy += Math.ceil(l.length / cols) * 33 + 5; const a = G.Conta.linha(x + 4, yy, w - 12); if (a) yy += a + 5;
    yy += u.wrap(on ? 'O personagem online é salvo sozinho neste aparelho' + (G.S.Conta.tem ? ' e na sua conta' : '') + ', separado dos salvamentos da história.' : 'O jogo também salva sozinho: a cada minuto, ao entrar em cidades, ao concluir missões, depois de chefes e quando você sai do navegador.', x + 3, yy, w - 8, C.mute);
    return yy + 4;
  });
}

// ------------------------------------------------------------ ONLINE
function online({ x, y, w, h }) {
  const O = G.On, Mu = G.S.Mundo, st = G.S.Net.situacao(), l = Mu.lista(), m = Mu.membros(), cv = Mu.convite(), largo = w >= 400;
  if (cv) { // o convite aparece em qualquer parte desta aba
    u.panel(x, y, w, 46, 'inset'); u.text(u.fit(cv.n + ' convidou você para o grupo', w - 14), x + 7, y + 5, O.COR.grupo); const q = Math.floor((w - 14) / 2);
    if (u.btn(x + 5, y + 18, q, 24, 'Aceitar', { sel: true })) O.aceita(cv.pid); if (u.btn(x + 9 + q, y + 18, q, 24, 'Recusar')) Mu.recusar(cv.pid);
    y += 49; h -= 49;
  }
  if (largo) { const lw = Math.floor(w * 0.5); gente(x, y, lw - 2, h); conversa(x + lw + 2, y, w - lw - 2, h); return; }
  const r = K.faixas(x, y, w, 24, [['gente', 'Pessoas' + (l.length ? ' ' + (l.length + 1) : '')], ['chat', 'Conversa']], abaOn); if (r) abaOn = r;
  y += 27; h -= 27;
  if (abaOn === 'chat') conversa(x, y, w, h); else gente(x, y, w, h);
}
function gente(x, y, w, h) {
  const O = G.On, Mu = G.S.Mundo, st = G.S.Net.situacao(), l = Mu.lista(), m = Mu.membros(), ids = new Set(m.map((g) => g.pid)), outros = l.filter((g) => !ids.has(g.pid));
  u.panel(x, y, w, h, 'inset');
  const pessoa = (g, yy, meu) => {
    const p = Mu.gente.get(g.pid) || g, por = O.porQueNaoIr(g), mudo = Mu.mudo(p);
    if (K.linha(x + 4, yy, w - 10, 32, { look: p.look, n: g.n, c: meu ? O.COR.grupo : mudo ? C.mute : C.ink, sub: Mu.lugar(g.m, g.xy) + (g.lutando ? ' (lutando)' : ''), dir: 'nv ' + g.l, dir2: meu ? g.hp + '/' + g.max : mudo ? 'silenciado' : ' ', dir2c: meu ? C.good : C.mute })) {
      const ac = [];
      if (meu) ac.push({ n: por ? por : G.st.on.ab ? (O.rotuloIr(g) === 'Parar' ? 'Parar de seguir' : 'Ver o caminho') : 'Ir até ' + g.n, dis: !!por, forte: !por, fn: () => { G.scene.pop(); O.irAte(g); } }); else ac.push({ n: m.length >= Mu.GRUPO - 1 ? 'Grupo cheio' : 'Convidar para o grupo', dis: m.length >= Mu.GRUPO - 1, forte: true, fn: () => O.convida(g.pid) });
      if (Mu.gente.get(g.pid)) ac.push({ n: mudo ? 'Voltar a ouvir' : 'Silenciar', fn: () => O.silencia(p, !mudo) });
      G.folha({ t: g.n, look: p.look, c: meu ? O.COR.grupo : C.gold, sub: (p.cls ? G.S.Char.nameOf(p.cls, p.g) + ', ' : '') + 'nível ' + g.l, linhas: [{ t: Mu.lugar(g.m, g.xy) + (g.lutando ? ' (lutando)' : '') }].concat(p.fx ? [{ t: 'Recorde na Fenda: andar ' + p.fx, c: '#d68ee8' }] : [], mudo ? [{ t: 'Você não vê as mensagens nem os convites desta pessoa.', c: C.mute }] : []), acoes: ac });
    }
  };
  K.rola('gente', x + 1, y + 1, w - 2, h - 2, (y0) => {
    let yy = K.secao(m.length ? 'Meu grupo' : 'Sem grupo', x + 3, y0 + 2, w - 8, { dir: m.length ? m.length + 1 + ' de 4' : '' });
    if (!m.length) yy += u.wrap('Toque em alguém da lista para convidar, ou fale com a pessoa no mundo.', x + 7, yy, w - 18, C.mute) + 4;
    for (const g of m) { pessoa(g, yy, true); yy += 34; }
    if (m.length) { if (u.btn(x + 4, yy, w - 10, 25, 'Sair do grupo', { icon: 'exit' })) Mu.sairDoGrupo(); yy += 29; }
    yy = K.secao(l.length ? l.length + 1 + ' pessoas no mundo' : 'Só você no mundo', x + 3, yy, w - 8, { dir: st.t, dirc: st.ok ? C.good : st.c });
    if (!l.length) yy += u.wrap(st.so ? st.d : 'Chame alguém: quem abrir o jogo e escolher "Jogar online" chega neste mesmo mundo.', x + 7, yy, w - 18, C.ink2) + 4;
    for (const g of outros) { pessoa(g, yy, false); yy += 34; }
    return yy + 3 + u.wrap('Masmorras e baús mudam em ' + O.horas(G.S.Online.resta()) + '.', x + 7, yy + 3, w - 18, C.mute) + 3;
  });
}
function conversa(x, y, w, h) {
  const O = G.On, ch = h - 31, ls = O.linhas(w - 14, 400, 0), alt = ls.length * 11 + 6, s = u.scrolls.chat || (u.scrolls.chat = { off: 0 }), max = Math.max(0, alt - (ch - 2)), noFim = s.ant == null || s.off >= s.ant - 2;
  u.panel(x, y, w, ch, 'inset');
  if (noFim) s.off = max; s.ant = max; // quem está no fim da conversa continua no fim quando chega uma mensagem
  if (ls.length) K.rola('chat', x + 1, y + 1, w - 2, ch - 2, (y0) => { O.escreve(ls, x + 3, y0 + 4, w - 10, false); return y0 + alt; });
  else u.wrap('A conversa aparece aqui. Todos no mundo leem o que você escreve, então não passe dados pessoais.', x + 8, y + 7, w - 16, C.mute);
  u.btn(x, y + h - 28, w, 28, O.rascunho ? u.fit(O.rascunho, w - 24) : 'Escrever para todos', { icon: 'fala', fundo: true, sel: G.TextField.id === 'fala' }); G.Cel.poeDireto({ x, y: y + h - 28, w, h: 28, fn: O.abreFala });
}

// ------------------------------------------------------------ desenho
const TELAS = { char: ficha, tree: arvore, party: grupo, inv: bolsa, map: mapa, diary: ({ x, y, w, h }) => E.diario(x, y, w, h), sys: opcoes, on: online };
MN.toque = function () {
  u.rect(0, 0, u.W, u.H, C.panel);
  const l = todos(), av = { char: l.some((c) => c.apts > 0), tree: l.some((c) => c.spts > 0), on: E.online() && !!G.S.Mundo.convite() };
  const a = K.abas(E.abas.map(([id, , ic]) => [id, icone(ic), CURTO[id], av[id]]), E.tab), nome = LONGO[E.tab] || E.abas.find((q) => q[0] === E.tab)[1];
  if (a.r) { E.tab = a.r; rotulo = null; }
  u.rect(a.x, a.y, a.w, 25, '#170f20'); u.rect(a.x, a.y + 25, a.w, 1, C.edge);
  const pe = u.H > u.W, ouro = fmtGold(G.st.gold), wo = u.tw(ouro) + 30, de = pe || a.w < 330 ? 0 : wo + u.tw(nome) + 12; // deitado: ouro, título e o seletor lado a lado
  G.Icons.draw('coin', a.x + 5, a.y + 7); u.text(ouro, a.x + 19, a.y + 8, C.ink2); if (de) u.text(nome, a.x + wo, a.y + 8, C.gold); else u.text(nome, a.x + a.w / 2, a.y + 8, C.gold, { align: 'center' });
  if (K.fechar(a.x + a.w - 34, a.y + 1)) { G.A.sfx('cancel'); G.scene.pop(); return; }
  TELAS[E.tab]({ x: a.x + 5, y: a.y + 30, w: a.w - 10, h: a.h - 34, cab: de ? { x: a.x + de, y: a.y - 1, w: a.w - de - 38 } : null });
};
MN.cobre = true;
} // fim do escopo

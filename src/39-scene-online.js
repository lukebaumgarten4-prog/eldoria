// =====================================================================
//  ELDORIA · saguão do modo online — os três personagens online, quem está
//  jogando agora e a criação de um personagem novo (do zero ou a partir de
//  um herói da história). E, no fim, a janela que pergunta quanto largar.
// =====================================================================
{
const LO = { mouse: 'free' };
G.SC.online = LO;
const Ol = () => G.S.Online;
let t = 0, slots = [], historia = [], apaga = null, para = null, fonte = null, aviso = '', mundoDe = null, aberto = 0; // mundoDe: escolhendo o mundo do personagem novo: { slot, hist }
const MUNDOS = [['Mundo aberto', 'Seis cidades, estradas, 12 masmorras e trens. O mapa é um só e é grande: ninguém se teletransporta. Aventura longa, do nível 1 ao 20.', 1], ['Bastião da Fenda', 'O mundo online antigo: quatro regiões em volta de uma cidade, com a Pedra de Viagem e a Fenda Infinita. Aventura mais curta.', 0]];
// lê os salvamentos uma vez, e não a cada quadro
function le() { slots = Ol().list(); historia = G.S.Save.list().concat(G.S.Save.guardados()).filter((s) => s.data && s.data.st && s.data.st.hero && !s.data.st.online); }
G.on('conta', () => { if (G.scene.has(LO)) le(); });
LO.enter = function (arg) {
  t = 0; G.S.Conta.envia(); apaga = null; para = null; fonte = null; mundoDe = null;
  aviso = G.On.perdeu;
  G.On.abreSaguao();
  le();
  G.A.music('title');
  if (arg && arg.play) entra(arg.play, arg.bastiao);
};
LO.update = function (dt) { t += dt; if (G.Input.p('Escape')) volta(); };
function volta() {
  G.A.sfx('cancel');
  if (fonte) { fonte = null; return; }
  if (mundoDe) { mundoDe = null; return; }
  if (para) { para = null; return; }
  if (apaga) { apaga = null; return; }
  G.On.fechaSaguao(); G.scene.replace(G.SC.title);
}
function entra(slot, bastiao) {
  const r = G.On.entra(slot);
  if (!r.ok) { aviso = r.why; G.A.sfx('error'); return; }
  if (bastiao) Ol().aoBastiao();
  G.scene.replace(G.SC.explore, { online: 1 });
}
const some = (fn) => { G.A.sfx('confirm'); G.Render.startTrans('fade', 0.6, fn); };
const tempo = (s) => Math.floor(s / 3600) + 'h' + String(Math.floor((s % 3600) / 60)).padStart(2, '0');
const rosto = (m) => (m.look ? G.S.Look.clean(m.look, m.cls) : G.LOOKS[m.cls] || G.LOOKS.guerreiro);
function quem(m) { const c = G.S.Char.nameOf(m.cls, m.g); return m.nome && m.nome !== c ? [m.nome, c] : [c, '']; }
// ------------------------------------------------------------ personagens
function cartao(s, x, y, w, h) {
  const u = G.UI, d = s.data;
  u.panel(x, y, w, h, 'inset');
  const by = y + h - 22;
  if (!d) {
    u.text('Espaço ' + s.slot + ' vazio', x + 10, y + 8, u.C.ink2);
    u.wrap('Crie um personagem só para o mundo online.', x + 10, y + 20, w - 20, u.C.mute, { maxLines: 1 });
    if (u.btn(x + 8, by, 92, 17, 'Criar do zero', { icon: 'star', left: 1 })) { mundoDe = { slot: s.slot }; G.A.sfx('click'); }
    if (u.btn(x + 104, by, Math.min(128, w - 112), 17, 'Usar herói da história', { dis: !historia.length, tip: historia.length ? 'Começar com um herói que você já tem na história' : 'Você ainda não tem um herói salvo na história' })) { mundoDe = { slot: s.slot, hist: 1 }; G.A.sfx('click'); }
    return;
  }
  const m = d.meta, [n, c] = quem(m), k = h >= 62 ? 2 : 1;
  u.rect(x + 7, y + 7, 16 * k + 6, 24 * k + 2, '#0f0b14'); u.rect(x + 8, y + 8, 16 * k + 4, 24 * k, '#2a2236');
  u.img(G.R.Chars.one(rosto(m)), 0, 0, 16, 24, x + 10, y + 8, k);
  const tx = x + 16 * k + 20;
  u.text(u.fit(n, x + w - tx - 60), tx, y + 7, u.C.gold2, {}); u.text('nível ' + m.lvl, x + w - 10, y + 7, u.C.blue, { align: 'right' });
  u.text(u.fit((m.ab ? 'Mundo aberto · ' : 'Bastião · ') + m.place, x + w - tx - 10), tx, y + 19, u.C.ink2);
  if (h >= 62) u.text(u.fit(tempo(m.time) + ' jogadas · ' + fmtGold(m.gold || 0) + ' de ouro' + (m.fenda > 1 ? ' · Fenda: andar ' + m.fenda : ''), x + w - tx - 10), tx, y + 30, u.C.mute);
  if (apaga === s.slot) {
    u.text('Apagar para sempre?', tx, by + 5, u.C.bad);
    if (u.btn(x + w - 122, by, 56, 17, 'Apagar')) { Ol().erase(s.slot); apaga = null; le(); G.A.sfx('cancel'); }
    if (u.btn(x + w - 62, by, 54, 17, 'Manter')) apaga = null;
    return;
  }
  const uso = G.On.ocupado(s.slot), ve = G.S.Conta.espera();
  if (u.btn(x + w - 90, by, 82, 17, 'Entrar', { icon: 'up', left: 1, sel: !uso && !ve, dis: uso || ve, tip: uso ? 'Este personagem está aberto em outra aba' : null })) some(() => entra(s.slot));
  if (u.btn(x + w - 144, by, 50, 17, 'Apagar', { dis: uso })) apaga = s.slot;
}
// em qual dos dois mundos o personagem novo vai viver
function comeca(q, ab) { aberto = ab; mundoDe = null; if (q.hist) { para = q.slot; fonte = null; G.UI.resetScroll('fonte'); } else some(() => G.scene.replace(G.SC.create, { online: q.slot, aberto: ab })); }
function escolheMundo(x, y, w, h) {
  const u = G.UI, q = mundoDe, ch = Math.min(110, Math.floor((h - 70) / 2)); u.panel(x, y, w, h, 'inset');
  u.text('Em qual mundo?', x + 10, y + 8, u.C.gold); let yy = y + 24;
  for (const [n, d, ab] of MUNDOS) {
    u.panel(x + 8, yy, w - 16, ch, 'glass'); u.text(n, x + 18, yy + 8, u.C.gold2); if (ab) { const a = x + 24 + u.tw(n); u.rect(a, yy + 7, u.tw('novo') + 8, 11, '#c0392f'); u.text('novo', a + 4, yy + 8, u.C.ink); }
    u.wrap(d, x + 18, yy + 22, w - 36, u.C.ink2); if (u.btn(x + w - 104, yy + ch - 22, 88, 17, 'Escolher', { sel: !!ab })) { G.A.sfx('confirm'); comeca(q, ab); return; } yy += ch + 6;
  }
  u.wrap('Cada personagem vive em um mundo só. Quem está no mesmo mundo se encontra e pode formar grupo.', x + 10, yy + 2, w - 20, u.C.mute, { maxLines: 2 });
}
// ------------------------------------------------------------ herói da história como ponto de partida
function importa(x, y, w, h) {
  const u = G.UI;
  u.panel(x, y, w, h, 'inset');
  if (!fonte) {
    u.text('Qual herói da história?', x + 10, y + 8, u.C.gold);
    const rh = 34, off = u.scroll('fonte', x + 4, y + 22, w - 8, h - 26, historia.length * rh);
    u.clip(x + 4, y + 22, w - 8, h - 26, () => historia.forEach((s, i) => {
      const yy = y + 23 + i * rh - off, m = s.data.meta, [n, c] = quem(m); if (yy < y - rh || yy > y + h) return;
      if (u.btn(x + 8, yy, w - 20, rh - 4, '') && u.my > y + 22 && u.my < y + h - 4) fonte = s;
      u.img(G.R.Chars.one(rosto(m)), 0, 0, 16, 24, x + 14, yy + 3, 1);
      u.text(u.fit(n + (c ? ' · ' + c : ''), w - 110), x + 36, yy + 5, u.C.ink); u.text('nível ' + m.lvl, x + w - 18, yy + 5, u.C.blue, { align: 'right' });
      u.text(u.fit((s.slot === 'auto' ? 'Salvamento automático' : G.S.Save.nome(s.slot)) + ' · ' + m.place, w - 60), x + 36, yy + 17, u.C.mute);
    }));
  } else {
    const m = fonte.data.meta, [n, c] = quem(m);
    u.img(G.R.Chars.one(rosto(m)), 0, 0, 16, 24, x + 14, y + 8, 2);
    u.text(n, x + 56, y + 12, u.C.gold2, { s: 1 }); u.text((c ? c + ', ' : '') + 'nível ' + m.lvl + ' na história', x + 56, y + 24, u.C.ink2);
    let yy = y + Math.max(70, 45 + u.wrap('Depois de entrar, os dois ficam separados: o que acontece com um não muda o outro.', x + 56, y + 37, w - 68, u.C.ink2));
    const op = (rot, txt, modo) => {
      if (u.btn(x + 12, yy, w - 24, 20, rot, { sel: false })) { const s = para, f = fonte.slot; some(() => { if (!Ol().fromStory(s, f, modo, aberto)) { aviso = 'Não consegui ler esse salvamento.'; return; } entra(s); }); }
      yy += 23; yy += u.wrap(txt, x + 16, yy, w - 32, u.C.mute) + 7;
    };
    op('Começar do nível 1', 'Leva apelido, classe e aparência. Níveis, itens e habilidades se conquistam no mundo online.', 'zero');
    op('Levar uma cópia como está agora (nível ' + m.lvl + ')', 'Leva também nível, itens, habilidades e ouro. Itens de missão e companheiros ficam na história.', 'copia');
  }
}
// ------------------------------------------------------------ quem está jogando
function mundo(x, y, w, h) {
  const u = G.UI, s = G.S.Net.situacao(), l = G.S.Mundo.lista();
  u.panel(x, y, w, h, 'inset');
  u.text('Conexão', x + 8, y + 7, u.C.gold);
  u.rect(x + w - 14, y + 9, 5, 5, s.ok || Math.floor(t * 2) % 2 ? s.c : '#2a2236'); u.text(s.t, x + w - 18, y + 7, s.ok ? u.C.ink : s.c, { align: 'right' });
  let yy = y + 20;
  if (s.d) yy += u.wrap(s.d, x + 8, yy, w - 16, u.C.mute, { maxLines: 4 }) + 4;
  u.hr(x + 8, yy, w - 16); yy += 6;
  u.text(l.length === 1 ? 'Uma pessoa jogando' : l.length ? l.length + ' pessoas jogando' : 'Ninguém jogando agora', x + 8, yy, u.C.gold); yy += 14;
  const nota = 'Seu apelido, sua aparência e o que você escreve aparecem para todos no mundo. Não compartilhe dados pessoais.', nh = u.wrapH(nota, w - 16) + 8, fim = y + h - nh - 4;
  if (!l.length) u.wrap('Quem abrir o jogo e escolher "Jogar online" chega neste mesmo mundo. Dá para jogar sozinho também.', x + 8, yy, w - 16, u.C.ink2, { maxLines: Math.max(1, Math.floor((fim - yy) / 11)) });
  const cabe = Math.max(1, Math.floor((fim - yy) / 26));
  l.slice(0, l.length > cabe ? cabe - 1 : cabe).forEach((g) => {
    u.img(G.R.Chars.one(g.look), 0, 0, 16, 24, x + 8, yy, 1);
    u.text(u.fit(g.n + ' · nv ' + g.l, w - 40), x + 28, yy + 3, u.C.ink); u.text(u.fit(G.S.Mundo.lugar(g.m, g.xy), w - 40), x + 28, yy + 13, u.C.mute);
    yy += 26;
  });
  if (l.length > cabe) u.text('e mais ' + (l.length - cabe + 1), x + 28, yy + 6, u.C.mute);
  u.hr(x + 8, fim, w - 16); u.wrap(nota, x + 8, fim + 6, w - 16, u.C.mute);
}
// ------------------------------------------------------------ celular
// uma lista só: conexão, os três personagens e quem está jogando. Deitado, os personagens ficam à esquerda
function saguaoCel() {
  const u = G.UI, K = G.Kit, C = u.C, pe = u.H > u.W, s = G.S.Net.situacao(), l = G.S.Mundo.lista();
  u.rect(0, 0, u.W, u.H, C.panel);
  const q = K.cabeca('Mundo online'); if (q.volta) { volta(); return; }
  if (s.ok || Math.floor(t * 2) % 2) u.rect(u.W - 13, 10, 6, 6, s.c);
  let { x, y, w, h } = q;
  if (aviso) { const a = u.wrapH(aviso, w - 12) + 10; u.rect(x, y, w, a, '#e43b44'); u.rect(x + 1, y + 1, w - 2, a - 2, '#2a1420'); u.wrap(aviso, x + 6, y + 6, w - 12, C.ink); if (u.click(x, y, w, a)) aviso = ''; y += a + 4; h -= a + 4; }
  const gente = (X, y0, W) => {
    let yy = K.secao(l.length ? (l.length === 1 ? 'Uma pessoa jogando' : l.length + ' pessoas jogando') : 'Ninguém jogando agora', X, y0, W, { dir: s.t, dirc: s.ok ? C.good : s.c });
    if (s.d) yy += u.wrap(s.d, X + 4, yy, W - 10, C.mute) + 4;
    if (!l.length) yy += u.wrap('Quem abrir o jogo e escolher "Jogar online" chega neste mesmo mundo. Dá para jogar sozinho também.', X + 4, yy, W - 10, C.ink2) + 4;
    for (const g of l.slice(0, 12)) { u.img(G.R.Chars.one(g.look), 0, 0, 16, 24, X + 5, yy, 1); u.text(u.fit(g.n + ' · nv ' + g.l, W - 34), X + 26, yy + 3, C.ink); u.text(u.fit(G.S.Mundo.lugar(g.m, g.xy), W - 34), X + 26, yy + 13, C.mute); yy += 27; }
    if (l.length > 12) { u.text('e mais ' + (l.length - 12), X + 26, yy, C.mute); yy += 14; }
    return yy + 2 + u.wrap('Seu apelido, sua aparência e o que você escreve aparecem para todos no mundo. Não compartilhe dados pessoais.', X + 4, yy + 2, W - 10, C.mute) + 4;
  };
  const cartoes = (X, y0, W) => {
    let yy = y0; const a = G.Conta.linha(X + 4, yy + 2, W - 8); if (a) yy += a + 6;
    for (const sl of slots) {
      const d = sl.data, m = d && d.meta, uso = d && G.On.ocupado(sl.slot), ht = 50, toca = u.click(X, yy, W, ht), a = u.hover(X, yy, W, ht) && u.mdown;
      u.rect(X, yy, W, ht, m ? '#8f6c3a' : '#3a2f48'); u.rect(X + 1, yy + 1, W - 2, ht - 2, a ? C.btnH : m ? '#2b2238' : '#1d1728'); u.rect(X + 5, yy + 5, 34, 40, '#15111d');
      if (!m) { u.text('+', X + 22, yy + 17, C.gold, { s: 2, align: 'center' }); u.text('Novo personagem', X + 46, yy + 14, C.gold); u.text(u.fit('Só para o mundo online', W - 52), X + 46, yy + 26, C.mute); if (toca) { G.A.sfx('click'); novo(sl.slot); } }
      else {
        const [n, c] = quem(m); u.clip(X + 5, yy + 5, 34, 40, () => u.img(G.R.Chars.one(rosto(m)), 0, 0, 16, 24, X + 6, yy + 5, 2));
        u.text('nv ' + m.lvl, X + W - 6, yy + 6, C.blue, { align: 'right' }); u.text(u.fit(n, W - 58 - u.tw('nv ' + m.lvl)), X + 45, yy + 6, C.gold2); u.text(m.ab ? 'Mundo aberto' : 'Bastião da Fenda', X + 45, yy + 18, m.ab ? '#5fd3c7' : C.ink2);
        u.text(u.fit(uso ? 'Aberto em outra aba' : m.place + (m.fenda > 1 ? ' · Fenda ' + m.fenda : ''), W - 52), X + 45, yy + 31, uso ? C.bad : C.mute);
        if (toca) { G.A.sfx('click'); abrePers(sl.slot, m, uso); }
      }
      yy += ht + 4;
    }
    return yy;
  };
  if (pe) K.rola('saguao', x, y, w, h, (y0) => { const yy = cartoes(x, y0, w - 4); if (G.On.temPartilha()) { convida(x, yy + 1, w - 4); return gente(x, yy + 34, w - 4); } return gente(x, yy + 3, w - 4); });
  else { const lw = Math.floor(w * 0.54); K.rola('saguao', x, y, lw, h, (y0) => cartoes(x, y0, lw - 4)); K.rola('saguao2', x + lw + 4, y, w - lw - 4, h, (y0) => { const X = x + lw + 5, W = w - lw - 9; if (G.On.temPartilha()) { convida(X, y0 + 1, W); return gente(X, y0 + 34, W); } return gente(X, y0, W); }); }
}
function convida(x, y, w) { if (!G.Kit.aberta()) G.On.botaoPartilha(x, y, w, 28); }
function novo(slot) { G.folha({ t: 'Em qual mundo?', ic: 'map', linhas: MUNDOS.map(([n, d]) => ({ t: n + ': ' + d })), acoes: MUNDOS.map(([n, , ab]) => ({ n, forte: !!ab, fn: () => novoEm(slot, ab) })) }); }
function novoEm(slot, ab) {
  const ac = [{ n: 'Criar do zero', ic: 'star', forte: true, fn: () => some(() => G.scene.replace(G.SC.create, { online: slot, aberto: ab })) }];
  if (historia.length) ac.push({ n: 'Usar herói da história', ic: 'book', fn: () => G.folha({ t: 'Qual herói?', ic: 'book', linhas: 'Depois de entrar, os dois ficam separados: o que acontece com um não muda o outro.', acoes: historia.map((f) => { const m = f.data.meta, [n] = quem(m); return { n: n + ', nível ' + m.lvl + ' (' + G.S.Save.nome(f.slot).toLowerCase() + ')', fn: () => copia(slot, f, ab) }; }) }) });
  G.folha({ t: ab ? 'Novo no mundo aberto' : 'Novo no Bastião', ic: 'star', linhas: 'Níveis, itens e habilidades do mundo online são separados dos da história.' + (historia.length ? ' Você pode começar com um herói que já tem.' : ''), acoes: ac });
}
function copia(slot, f, ab) {
  const m = f.data.meta, [n, c] = quem(m), vai = (modo) => some(() => { if (!Ol().fromStory(slot, f.slot, modo, ab)) { aviso = 'Não consegui ler esse salvamento.'; return; } entra(slot); });
  G.folha({ t: n + ', nível ' + m.lvl, look: rosto(m), sub: c || 'Herói da história', linhas: [{ t: 'Do nível 1: leva apelido, classe e aparência. O resto se conquista no mundo online.' }, { t: 'Cópia: leva também nível, itens, habilidades e ouro. Itens de missão e companheiros ficam na história.' }],
    acoes: [{ n: 'Começar do nível 1', fn: () => vai('zero') }, { n: 'Levar uma cópia (nível ' + m.lvl + ')', fn: () => vai('copia') }], fechar: 'Cancelar' });
}
function abrePers(slot, m, uso) {
  const [n, c] = quem(m); uso = uso || G.S.Conta.espera();
  G.folha({ t: n + ', nível ' + m.lvl, look: rosto(m), sub: c || 'Sem apelido', linhas: [{ t: (m.ab ? 'Mundo aberto' : 'Mundo do Bastião') + ': está em ' + m.place + '.' }, { t: tempo(m.time) + ' jogadas · ' + fmtGold(m.gold || 0) + ' de ouro' + (m.fenda > 1 ? ' · Fenda: andar ' + m.fenda : ''), c: G.UI.C.ink2 }].concat(!uso ? [] : G.S.Conta.espera() ? [{ t: 'Um instante: a conta está sendo conferida.', c: G.UI.C.gold }] : [{ t: 'Este personagem está aberto em outra aba.', c: G.UI.C.bad }]),
    acoes: [{ n: 'Entrar no mundo', ic: 'up', forte: !uso, dis: uso, fn: () => some(() => entra(slot)) }, { n: 'Apagar personagem', dis: uso, col: '#4a1f2a', fn: () => G.folha({ t: 'Apagar ' + n + '?', ic: 'skull', linhas: G.S.Conta.tem ? 'O personagem some para sempre, aqui e nos outros aparelhos da conta.' : 'O personagem some para sempre deste aparelho.', acoes: [{ n: 'Apagar para sempre', col: '#7a1f2a', fn: () => { Ol().erase(slot); le(); G.A.sfx('cancel'); } }], fechar: 'Manter' }) }] });
}
LO.draw = function () {
  const u = G.UI;
  if (u.toque) { saguaoCel(); return; }
  u.rect(0, 0, u.W, u.H, '#120d1a');
  for (let i = 0; i < 46; i++) { const a = (Math.sin(t * 0.8 + i * 1.7) + 1) / 2; u.alpha(a * 0.6, () => u.rect((i * 97 + Math.floor(t * (2 + (i % 3)))) % u.W, (i * 53) % u.H, 1, 1, i % 4 ? '#8a4bd1' : '#5fd3c7')); }
  u.text('Mundo online', u.W / 2, 8, u.C.gold, { s: 2, align: 'center' });
  const w = Math.min(u.W - 16, 660), x = Math.round(u.W / 2 - w / 2), lw = Math.floor(w * 0.6), y = 44, h = u.H - y - 40;
  u.text(u.fit('Um mundo de exploração, masmorras e monstros para jogar com outras pessoas.', w), u.W / 2, 29, u.C.ink2, { align: 'center' });
  if (mundoDe) escolheMundo(x, y, lw, h);
  else if (para) importa(x, y, lw, h);
  else { // três espaços; a conta pode ter trazido mais personagens, e aí a lista rola
    const ch = Math.floor((h - 8) / 3), mais = slots.length > 3, off = mais ? u.scroll('pers', x, y, lw, h, slots.length * (ch + 4) - 4) : 0;
    const f = () => slots.forEach((s, i) => { const yy = y + i * (ch + 4) - off; if (yy < y + h && yy + ch > y) cartao(s, x, yy, lw - (mais ? 6 : 0), ch); });
    if (mais) u.clip(x, y, lw, h, f); else f();
  }
  mundo(x + lw + 6, y, w - lw - 6, h);
  if (u.btn(x, u.H - 32, 90, 22, 'Voltar')) volta();
  const pw = G.On.botaoPartilha(x + w - 122, u.H - 32, 122, 22) ? 130 : 0;
  if (aviso) u.wrap(aviso, x + 100, u.H - 31, w - 100 - pw, u.C.bad, { maxLines: 2 }); else G.Conta.linha(x + 100, u.H - 25, w - 100 - pw);
};
} // fim do escopo
// =====================================================================
//  largar parte de uma pilha ou do ouro: quanto?
// =====================================================================
{
const LA = { mouse: 'free', overlay: true, janela: true, quieta: true };
G.SC.largar = LA;
let it = null, n = 1, dig = ''; // dig: o número que está sendo digitado
const tem = () => (it ? it.n : Math.min(G.st.gold, G.S.Chao.MAX_OURO)), poe = (v) => { n = clamp(Math.floor(v) || 0, 1, Math.max(1, tem())); };
const passos = () => { const t = tem(); return t <= 20 ? [1, 5] : t <= 300 ? [1, 10] : t <= 3000 ? [10, 100] : t <= 30000 ? [100, 1000] : [1000, 10000]; };
const muda = (v) => { dig = ''; poe(n === 1 && v > 1 ? v : n + v); }; // de 1 para 10, e não para 11
LA.enter = function (arg) { it = (arg && arg.it) || null; dig = ''; poe(it ? 1 : Math.min(50, tem())); };
LA.tampa = () => G.SC.menu.tampa(); // fica por cima do menu
const sai = () => { G.A.sfx('cancel'); G.scene.pop(); };
function solta() { G.scene.pop(); G.On.larga(it ? { it, n } : { ouro: n }); }
LA.update = function () {
  const I = G.Input, [a, b] = passos();
  if (!(tem() > 0) || (it && !G.st.inv.includes(it))) { G.scene.pop(); return; }
  for (let i = 0; i < 10; i++) if (I.p('Digit' + i) || I.p('Numpad' + i)) { dig = (dig + i).replace(/^0+/, '').slice(0, 5); poe(+dig); }
  if (I.p('Backspace')) { dig = String(n).slice(0, -1); poe(+dig); }
  if (I.p('ArrowRight')) muda(a); if (I.p('ArrowLeft')) muda(-a); if (I.p('ArrowUp')) muda(b); if (I.p('ArrowDown')) muda(-b);
  if (I.wheel) muda(-Math.sign(I.wheel) * a);
  if (I.p('Enter') || I.p('NumpadEnter')) solta(); else if (I.p('Escape')) sai();
};
LA.draw = function () {
  const u = G.UI, cel = u.toque, C = u.C, S = G.S.Items, b = it && S.base(it), t = tem(), [p0, p1] = passos(); if (!(t > 0)) return;
  const W = Math.min(u.W - 8, cel ? 290 : 266), bh = cel ? 28 : 18, H = (cel ? 26 : 20) + 30 + bh * 3 + 12 + 26, sinal = (v) => (v < 0 ? '−' : '+') + (Math.abs(v) >= 1000 ? Math.abs(v) / 1000 + ' mil' : Math.abs(v));
  let x, y, w;
  if (cel) { const q = G.Kit.janela('Largar no chão', { w: W, h: H + 8 }); if (q.fecha) { sai(); return; } x = q.x; y = q.y; w = q.w; } else { u.alpha(0.6, () => u.rect(0, 0, u.W, u.H, '#0a0710')); x = Math.round((u.W - W) / 2); y = Math.round((u.H - H) / 2); u.panel(x, y, W, H); u.title('Largar no chão', x + 3, y + 3, W - 6); x += 10; y += 22; w = W - 20; }
  G.Icons.draw(it ? (G.Icons.has(b.ic) ? b.ic : 'quest') : 'coin', x + 2, y + 3);
  u.text(u.fit(it ? S.name(it) : 'Ouro', w - 22), x + 20, y, it ? C.ink : C.gold); u.text('Você tem ' + fmtGold(it ? t : G.st.gold), x + 20, y + 11, C.mute); y += 27;
  // quanto
  const g = Math.floor(w * 0.19), m = w - g * 4 - 8;
  [[-p1, 0], [-p0, g + 2]].forEach(([v, dx]) => { if (u.btn(x + dx, y, g, bh, sinal(v), { dis: n <= 1 })) muda(v); });
  [[p0, g * 2 + m + 6], [p1, g * 3 + m + 8]].forEach(([v, dx]) => { if (u.btn(x + dx, y, g, bh, sinal(v), { dis: n >= t })) muda(v); });
  u.rect(x + g * 2 + 4, y, m, bh, C.insetEdge); u.rect(x + g * 2 + 5, y + 1, m - 2, bh - 2, C.inset); u.text(fmtGold(n), x + g * 2 + 4 + m / 2, y + Math.floor((bh - 9) / 2), C.gold2, { align: 'center' });
  y += bh + 3;
  const h3 = Math.floor((w - 4) / 3); [['Um', 1], ['Metade', Math.ceil(t / 2)], [!it && t < G.st.gold ? 'Máximo' : 'Tudo', t]].forEach(([s, v], i) => { if (u.btn(x + i * (h3 + 2), y, i < 2 ? h3 : w - 2 * (h3 + 2), bh, s, { sel: n === v && (i === 2 || t > 2 || !i) })) { dig = ''; poe(v); } });
  y += bh + 5;
  u.wrap(G.On.quemPega() + ' O que sobrar volta para a bolsa quando você sair.', x + 1, y, w - 2, C.ink2, { maxLines: 2 }); y += 25;
  const mm = Math.floor((w - 4) / 2);
  if (u.btn(x, y, mm, bh, 'Largar', { sel: true, tip: 'Enter' })) { solta(); return; }
  if (u.btn(x + mm + 4, y, w - mm - 4, bh, 'Cancelar', { tip: 'Esc' })) sai();
};
} // fim do escopo

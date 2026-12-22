// =====================================================================
//  ELDORIA · saguão do modo online — os três personagens online, quem está
//  jogando agora e a criação de um personagem novo (do zero ou a partir de
//  um herói da história)
// =====================================================================
{
const LO = { mouse: 'free' };
G.SC.online = LO;
const Ol = () => G.S.Online;
let t = 0, slots = [], historia = [], apaga = null, para = null, fonte = null, aviso = '';
// lê os salvamentos uma vez, e não a cada quadro
function le() { slots = Ol().list(); historia = G.S.Save.list().filter((s) => s.data && s.data.st && s.data.st.hero && !s.data.st.online); }
LO.enter = function (arg) {
  t = 0; apaga = null; para = null; fonte = null;
  aviso = G.On.perdeu;
  G.On.abreSaguao();
  le();
  G.A.music('title');
  if (arg && arg.play) entra(arg.play);
};
LO.update = function (dt) { t += dt; if (G.Input.p('Escape')) volta(); };
function volta() {
  G.A.sfx('cancel');
  if (fonte) { fonte = null; return; }
  if (para) { para = null; return; }
  if (apaga) { apaga = null; return; }
  G.On.fechaSaguao(); G.scene.replace(G.SC.title);
}
function entra(slot) {
  const r = G.On.entra(slot);
  if (!r.ok) { aviso = r.why; G.A.sfx('error'); return; }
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
    if (u.btn(x + 8, by, 92, 17, 'Criar do zero', { icon: 'star', left: 1 })) some(() => G.scene.replace(G.SC.create, { online: s.slot }));
    if (u.btn(x + 104, by, Math.min(128, w - 112), 17, 'Usar herói da história', { dis: !historia.length, tip: historia.length ? 'Começar com um herói que você já tem na história' : 'Você ainda não tem um herói salvo na história' })) { para = s.slot; fonte = null; G.UI.resetScroll('fonte'); }
    return;
  }
  const m = d.meta, [n, c] = quem(m), k = h >= 62 ? 2 : 1;
  u.rect(x + 7, y + 7, 16 * k + 6, 24 * k + 2, '#0f0b14'); u.rect(x + 8, y + 8, 16 * k + 4, 24 * k, '#2a2236');
  u.img(G.R.Chars.one(rosto(m)), 0, 0, 16, 24, x + 10, y + 8, k);
  const tx = x + 16 * k + 20;
  u.text(u.fit(n, x + w - tx - 60), tx, y + 7, u.C.gold2, {}); u.text('nível ' + m.lvl, x + w - 10, y + 7, u.C.blue, { align: 'right' });
  u.text(u.fit((c ? c + ' · ' : '') + m.place, x + w - tx - 10), tx, y + 19, u.C.ink2);
  if (h >= 62) u.text(u.fit(tempo(m.time) + ' jogadas · ' + fmtGold(m.gold || 0) + ' de ouro' + (m.fenda > 1 ? ' · Fenda: andar ' + m.fenda : ''), x + w - tx - 10), tx, y + 30, u.C.mute);
  if (apaga === s.slot) {
    u.text('Apagar para sempre?', tx, by + 5, u.C.bad);
    if (u.btn(x + w - 122, by, 56, 17, 'Apagar')) { Ol().erase(s.slot); apaga = null; le(); G.A.sfx('cancel'); }
    if (u.btn(x + w - 62, by, 54, 17, 'Manter')) apaga = null;
    return;
  }
  const uso = G.On.ocupado(s.slot);
  if (u.btn(x + w - 90, by, 82, 17, 'Entrar', { icon: 'up', left: 1, sel: !uso, dis: uso, tip: uso ? 'Este personagem está aberto em outra aba' : null })) some(() => entra(s.slot));
  if (u.btn(x + w - 144, by, 50, 17, 'Apagar', { dis: uso })) apaga = s.slot;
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
      u.text(u.fit((s.slot === 'auto' ? 'Salvamento automático' : 'Espaço ' + s.slot) + ' · ' + m.place, w - 60), x + 36, yy + 17, u.C.mute);
    }));
  } else {
    const m = fonte.data.meta, [n, c] = quem(m);
    u.img(G.R.Chars.one(rosto(m)), 0, 0, 16, 24, x + 14, y + 8, 2);
    u.text(n, x + 56, y + 12, u.C.gold2, { s: 1 }); u.text((c ? c + ', ' : '') + 'nível ' + m.lvl + ' na história', x + 56, y + 24, u.C.ink2);
    let yy = y + Math.max(70, 45 + u.wrap('Depois de entrar, os dois ficam separados: o que acontece com um não muda o outro.', x + 56, y + 37, w - 68, u.C.ink2));
    const op = (rot, txt, modo) => {
      if (u.btn(x + 12, yy, w - 24, 20, rot, { sel: false })) { const s = para, f = fonte.slot; some(() => { if (!Ol().fromStory(s, f, modo)) { aviso = 'Não consegui ler esse salvamento.'; return; } entra(s); }); }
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
    u.text(u.fit(g.n + ' · nv ' + g.l, w - 40), x + 28, yy + 3, u.C.ink); u.text(u.fit(G.S.Mundo.lugar(g.m), w - 40), x + 28, yy + 13, u.C.mute);
    yy += 26;
  });
  if (l.length > cabe) u.text('e mais ' + (l.length - cabe + 1), x + 28, yy + 6, u.C.mute);
  u.hr(x + 8, fim, w - 16); u.wrap(nota, x + 8, fim + 6, w - 16, u.C.mute);
}
LO.draw = function () {
  const u = G.UI;
  u.rect(0, 0, u.W, u.H, '#120d1a');
  for (let i = 0; i < 46; i++) { const a = (Math.sin(t * 0.8 + i * 1.7) + 1) / 2; u.alpha(a * 0.6, () => u.rect((i * 97 + Math.floor(t * (2 + (i % 3)))) % u.W, (i * 53) % u.H, 1, 1, i % 4 ? '#8a4bd1' : '#5fd3c7')); }
  u.text('Mundo online', u.W / 2, 8, u.C.gold, { s: 2, align: 'center' });
  const w = Math.min(u.W - 16, 660), x = Math.round(u.W / 2 - w / 2), lw = Math.floor(w * 0.6), y = 44, h = u.H - y - 40;
  u.text(u.fit('Um mundo de exploração, masmorras e monstros para jogar com outras pessoas.', w), u.W / 2, 29, u.C.ink2, { align: 'center' });
  if (para) importa(x, y, lw, h);
  else { const ch = Math.floor((h - 8) / 3); slots.forEach((s, i) => cartao(s, x, y + i * (ch + 4), lw, ch)); }
  mundo(x + lw + 6, y, w - lw - 6, h);
  if (u.btn(x, u.H - 32, 90, 22, 'Voltar')) volta();
  const pw = G.On.botaoPartilha(x + w - 122, u.H - 32, 122, 22) ? 130 : 0;
  if (aviso) u.wrap(aviso, x + 100, u.H - 31, w - 100 - pw, u.C.bad, { maxLines: 2 });
};
} // fim do escopo

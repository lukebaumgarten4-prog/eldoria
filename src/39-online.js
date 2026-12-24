// =====================================================================
//  ELDORIA · modo online — a ponte entre o mundo vivo (28-sys-mundo.js) e
//  a tela: relógio que não para com a aba escondida, entrar e sair do
//  mundo, conversa, grupo, nomes, balões e avisos.
//  A rede só é usada depois que a pessoa abre "Jogar online".
// =====================================================================
const On = (() => {
  const Mu = () => G.S.Mundo, Ol = () => G.S.Online, Net = () => G.S.Net, U = () => G.UI, Dg = () => G.S.Dungeon;
  const TRAVA = 'eldoria.online.uso.';   // que aba está usando cada personagem
  const COR = { grupo: '#5fd3c7', eu: '#fee761', gente: '#f4ecd8', sis: '#a59bb0' };
  const LUZ = 120000;                    // uma estátua de masmorra só cura a mesma pessoa a cada 2 minutos
  let aba = Math.random().toString(36).slice(2, 10);
  const ms = () => performance.now();
  const agora = () => Net().cfg.agora();
  let relogio = null, tSalva = 0, tTrava = 0, tFechou = -1e9, rascunho = '', calado = 0, perdeu = '';
  const mmss = (t) => { const s = Math.max(0, Math.ceil(t / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const horas = (t) => { const m = Math.max(1, Math.ceil(t / 60000)); return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m + ' min'; };
  const jogando = () => !!(G.st && G.st.online && Mu().jogando);

  // ------------------------------------------------------------ relógio
  // setInterval, e não o laço de desenho: o navegador para de desenhar abas escondidas, e o grupo não pode ficar esperando
  function bate() {
    try {
      Mu().tick();
      if (!jogando()) return;
      const a = Date.now();
      if (Mu().luta && G.scene.has(G.SC.battle) && (document.hidden || ms() - (G.quadro || 0) > 900)) G.SC.battle.segue();
      if (a - tTrava > 5000) { tTrava = a; if (!trava()) return; }
      if (a - tSalva > 60000) { tSalva = a; G.S.Save.auto(true); }
    } catch (e) { G.showErr(e); }
  }

  // ------------------------------------------------------------ uma aba por personagem
  function lida(slot) { try { const t = JSON.parse(G.S.Save.lsGet(TRAVA + slot)); return Array.isArray(t) ? t : null; } catch (e) { return null; } }
  const ocupado = (slot) => { const t = lida(slot); return !!(t && t[0] !== aba && Date.now() - t[1] < 12000 && Date.now() >= t[1] - 5000); };
  function trava() {
    const s = Ol().slot; if (!s) return true;
    if (ocupado(s)) { // a outra aba está com a cópia mais nova: saio sem gravar por cima
      tira('Este personagem foi aberto em outra aba deste navegador, então ele saiu desta aqui.');
      return false;
    }
    G.S.Save.lsSet(TRAVA + s, JSON.stringify([aba, Date.now()]));
    return true;
  }
  function tira(por) {
    perdeu = por; Mu().sairDoGrupo(); Mu().parar(); Ol().leave(true); G.inBattle = false;
    G.TextField.close(); G.Kit.fecha(); G.Render.trans = null; G.scene.replace(G.SC.online);
  }
  // a conta trouxe este mesmo personagem jogado, ou apagado, em outro aparelho (31-conta.js). onde: "no celular"
  function outroAparelho(onde, apagado) {
    if (!jogando()) return; solta();
    tira(apagado ? 'Este personagem foi apagado ' + onde + '.' : 'Você continuou com este personagem ' + onde + ', então ele saiu daqui. O que ele fez lá já está neste aparelho.');
  }
  function solta() { const s = Ol().slot, t = s && lida(s); if (t && t[0] === aba) G.S.Save.lsDel(TRAVA + s); }

  // ------------------------------------------------------------ entrar e sair
  function abreSaguao() { if (!relogio) relogio = setInterval(bate, 100); Mu().entrar(); }
  function fechaSaguao() { if (!relogio) return; clearInterval(relogio); relogio = null; Mu().sair(); }
  // no link publicado, a sala ao vivo é da própria página: o título já mostra quantas pessoas estão jogando.
  // Fora dele nada disso acontece antes de a pessoa escolher "Jogar online".
  function vigia() { if (typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function') abreSaguao(); }
  function movimento() {
    if (!relogio) return null;
    const s = Net().situacao(), n = Mu().lista().length;
    if (s.so) return { c: '#8b8398', t: 'sem sala ao vivo aqui' };
    return s.ok ? { c: s.c, t: n ? n + ' jogando agora' : 'ninguém jogando agora' } : { c: s.c, t: /recusou/.test(s.d) ? 'a sala recusou a entrada' : 'conectando…' };
  }
  function entra(slot) {
    if (ocupado(slot)) return { ok: false, why: 'Este personagem já está aberto em outra aba.' };
    if (!Ol().enter(slot)) return { ok: false, why: 'Não consegui ler este personagem.' };
    abreSaguao(); trava();
    tSalva = Date.now(); calado = ms() + 7000; rascunho = '';
    Mu().jogar();
    voltaram(Chao.voltou);
    return { ok: true };
  }
  // volta ao saguão
  function sai(semGravar) {
    G.TextField.close(); G.inBattle = false;
    if (!semGravar) voltaram(Chao.recolhe(true).length);
    Mu().sairDoGrupo(); Mu().parar();
    solta(); Ol().leave(semGravar);
  }
  function fechaPagina() { if (!jogando()) { if (relogio) Mu().sair(); return; } Chao.recolhe(true); Ol().write(); solta(); Mu().sair(); }
  // coisas largadas que ninguém pegou
  function voltaram(n) { if (n) G.notify(n > 1 ? n + ' coisas que você largou, e ninguém pegou, voltaram para a sua bolsa.' : 'O que você largou, e ninguém pegou, voltou para a sua bolsa.', '#c9b896', 'bag'); }

  // ------------------------------------------------------------ ganchos da exploração
  function noMapa(spec) {
    Mu().mapa(spec);
    if (Ol().chegou(spec.id) && G.st.on.melhor > 1) G.notify('Novo recorde na ' + (G.st.on.ab ? 'Linha Sem Fim' : 'Fenda Infinita') + ': andar ' + G.st.on.melhor + '!', '#fee761', 'star');
  }
  const novoDia = (mapa) => Ol().dia() !== G.st.on.dia && !Dg().le(mapa);
  function estatua(id) {
    const mapa = G.st.world.map, k = mapa + ':' + id, a = Net().agora(), L = G.st.on.luz || (G.st.on.luz = {});
    if (L[k] > a) { G.A.sfx('error'); G.notify('A luz desta estátua volta em ' + mmss(L[k] - a) + '.', '#8b8398', 'clock'); return; }
    for (const q in L) if (L[q] <= a) delete L[q];
    if (Dg().le(mapa)) L[k] = Math.round(a + LUZ);
    G.S.Party.restAll(); G.A.sfx('heal'); G.notify('Você recuperou toda a vida e energia.', '#63c74d', 'heart');
    G.S.Save.auto(true);
  }
  // quem está numa destas casas (a primeira da lista tem preferência)
  function quemEsta(casas) {
    for (const [x, y] of casas) for (const o of Mu().outros.values()) { const g = o.x === x && o.y === y && Mu().gente.get(o.pid); if (g) return g; }
    return null;
  }
  // E em cima de alguém
  function pessoa(g) {
    const Mn = Mu(), mudo = Mn.mudo(g), meu = Mn.doGrupo(g.pid), ops = [];
    let dar = false;
    if (!meu) ops.push(['Convidar para o grupo', [['fn', () => { convida(g.pid); }]]]);
    ops.push(['Dar alguma coisa', [['fn', () => { dar = true; }]]]);
    ops.push([mudo ? 'Voltar a ouvir' : 'Silenciar', [['fn', () => { silencia(g, !mudo); }]]], ['Nada', [['end']]]);
    const t = G.S.Char.nameOf(g.cls, g.g) + ', nível ' + g.l + '. ' + (meu ? 'Está no seu grupo.' : g.gr ? 'Já está em um grupo.' : 'Está sem grupo.') + (g.fx ? ' Recorde na ' + (g.ab ? 'Linha Sem Fim' : 'Fenda Infinita') + ': andar ' + g.fx + '.' : '');
    G.SC.explore.runScript([['say', 'pessoa', t], ['choice', ops]], { who: 'pessoa', name: g.n, look: g.look }, () => {
      if (!dar) return;
      const E = G.SC.menu.E, cheia = E.naCat(E.cat).some(Chao.podeLargar) || E.CATS.map((q) => q[0]).find((k) => E.naCat(k).some(Chao.podeLargar)); if (cheia && cheia !== true) E.cat = cheia; // já mostra algo que dá para largar
      G.SC.explore.abreMenu('inv'); G.notify('Escolha o que largar. Cai no chão, perto de ' + g.n + '.', COR.grupo, 'palm');
    });
  }

  // ------------------------------------------------------------ largar e pegar
  const quemPega = () => (!Mu().gente.size ? 'Não há mais ninguém no mundo agora.' : Mu().membros().length ? 'Só o seu grupo pode pegar.' : 'Qualquer pessoa pode pegar.');
  // o: { it, n } ou { ouro: n }
  function larga(o) {
    const r = Chao.larga(o, G.SC.explore.ondeCai());
    if (!r.ok) { G.A.sfx('error'); G.notify(r.why, '#e43b44'); return false; }
    G.A.sfx('push'); G.notify('Você largou ' + Chao.nome(r.d) + '. ' + quemPega(), Chao.cor(r.d), Chao.icone(r.d));
    return true;
  }
  // um item da bolsa ou, sem item, ouro. Havendo mais de um, pergunta quanto
  function querLargar(it) {
    if (it && !(it.n > 1)) { larga({ it, n: 1 }); return; }
    if (!it && G.st.gold < 1) { G.A.sfx('error'); G.notify('Você não tem ouro para largar.', '#e43b44'); return; }
    G.scene.push(G.SC.largar, { it });
  }
  function recolhe() {
    const l = Chao.recolhe();
    if (l.length) { G.A.sfx('item'); G.notify(l.length > 1 ? l.length + ' coisas voltaram para a sua bolsa.' : 'De volta na bolsa: ' + Chao.nome(l[0]) + '.', '#c9b896', l.length > 1 ? 'palm' : Chao.icone(l[0])); }
    else G.notify('Alguém está pegando agora o que você largou.', '#c9b896', 'palm');
  }
  function pega(d) {
    const r = Chao.pega(d);
    if (!r.ok) { G.A.sfx('error'); G.notify(r.why, '#e43b44'); return; }
    if (r.volta) { G.A.sfx(r.d.ouro ? 'coin' : 'item'); G.notify('De volta na bolsa: ' + Chao.nome(r.d) + '.', Chao.cor(r.d), Chao.icone(r.d)); } else G.A.sfx('click'); // agora é com quem largou
  }

  // ------------------------------------------------------------ grupo
  function convida(pid) {
    const g = Mu().gente.get(pid), r = Mu().convidar(pid);
    G.A.sfx(r.ok ? 'confirm' : 'error');
    G.notify(r.ok ? 'Convite enviado para ' + g.n + '.' : r.why, r.ok ? COR.grupo : '#e43b44', 'party');
  }
  function aceita(pid) {
    const c = pid ? Mu().M.convites.get(pid) : Mu().convite(); if (!c) return;
    const r = Mu().aceitar(c.pid);
    G.A.sfx(r.ok ? 'confirm' : 'error');
    G.notify(r.ok ? 'Você entrou no grupo de ' + c.n + '.' : r.why, r.ok ? COR.grupo : '#e43b44', 'party');
  }
  function silencia(g, sim) { Mu().silenciar(g.pid, sim); G.notify(sim ? 'Você não verá mais as mensagens de ' + g.n + '.' : 'Você voltou a ver as mensagens de ' + g.n + '.', '#c9b896', 'silence'); }
  // por onde se chega a um mapa (para ir até alguém do grupo)
  function chegada(id) {
    const m = Dg().garante(id); if (!m) return null;
    if (m.start) return m.start;
    for (const k in G.D.MAPS) { const o = G.D.MAPS[k]; if (o.online && !Dg().le(k)) for (const s of o.ents || []) if (s.t === 'warp' && !s.door && s.to === id) return [s.tx + (((s.w || 1) - 1) >> 1), s.ty + (((s.h || 1) - 1) >> 1), s.dir || 0]; }
    return null;
  }
  // devolve o motivo de não poder ir, ou null
  function porQueNaoIr(g) {
    if (G.st.on.ab) return g.ab === false ? 'Está em outro mundo.' : null; // aqui ninguém se teletransporta: o botão só mostra o caminho
    if (g.ab) return 'Está em outro mundo.';
    if (!g.m) return 'Não sei onde essa pessoa está.';
    const D = Dg().le(g.m); if (D && D.dia !== Ol().dia()) return 'Essa masmorra é de outro dia.';
    if (g.m === G.st.world.map && !Mu().outros.has(g.pid)) return 'Vocês estão no mesmo lugar.';
    return null;
  }
  // no mundo aberto: a seta passa a apontar para a pessoa
  function mostraCaminho(g) {
    const Ab = G.S.Aberto, ja = Ab.guia && Ab.guia.pid === g.pid; Ab.segue(ja ? null : { pid: g.pid });
    G.notify(ja ? 'A seta voltou para a sua missão.' : 'A seta mostra o caminho até ' + g.n + '. Dá para ir a pé ou de trem.', COR.grupo, 'map'); G.A.sfx('confirm'); return true;
  }
  const rotuloIr = (g) => (!G.st.on.ab ? 'Ir até' : G.S.Aberto.guia && G.S.Aberto.guia.pid === g.pid ? 'Parar' : 'Caminho');
  const dicaIr = (g) => (G.st.on.ab ? 'A seta mostra o caminho até ' + g.n : 'Ir até ' + g.n);
  function irAte(g) {
    if (G.st.on.ab) return mostraCaminho(g);
    const por = porQueNaoIr(g); if (por) { G.notify(por, '#e43b44'); return false; }
    const o = g.m === G.st.world.map && Mu().outros.get(g.pid), p = o ? [o.x, o.y, o.dir] : chegada(g.m);
    if (!p) { G.notify('Não encontrei o caminho até lá.', '#e43b44'); return false; }
    G.SC.explore.warpTo(g.m, p[0], p[1], p[2] || 0, true);
    G.notify('A luz da Fenda leva você até ' + g.n + '.', COR.grupo, 'star');
    return true;
  }

  // ------------------------------------------------------------ conversa
  function fechou() { tFechou = ms(); }
  function abreFala() {
    if (G.TextField.id) return;
    G.TextField.open('fala', rascunho, { max: Mu().FALA_MAX, filter: Mu().digitando, label: 'Conversar com quem está no mundo', ok: 'Enviar', frase: true, enter: envia, esc: () => { rascunho = ''; fechou(); }, blur: (v) => { rascunho = v; fechou(); } });
  }
  function envia(v) {
    fechou(); rascunho = '';
    if (!Mu().limpaFala(v)) return;
    const r = Mu().falar(v);
    if (!r.ok && r.why) { rascunho = v; G.A.sfx('error'); G.notify(r.why, '#e43b44'); }
  }
  // Esc com o mouse travado: o navegador solta o mouse e nem sempre entrega a tecla. Se era só para fechar a conversa, não abre o menu
  function escFala() { if (G.TextField.id === 'fala') { rascunho = ''; G.TextField.close(); fechou(); return true; } return ms() - tFechou < 400; }
  const corFala = (f) => (f.sis ? f.c || COR.sis : f.eu ? COR.eu : f.gr ? COR.grupo : COR.gente);
  // últimas linhas da conversa, já quebradas para caber em w
  function linhas(w, max, idade) {
    const l = Mu().falas, out = [], a = agora();
    for (let i = l.length - 1; i >= 0 && out.length < max; i--) {
      const f = l[i], t = (a - f.t) / 1000; if (idade && t > idade) break;
      const q = G.Font.wrap(f.sis ? f.txt : f.n + ': ' + f.txt, w - U().tw('  ')), c = corFala(f), al = idade ? clamp(idade - t, 0, 1) : 1;
      for (let j = q.length - 1; j >= 0; j--) out.unshift({ s: (j ? '  ' : '') + q[j], c, al });
    }
    return out.length > max ? out.slice(-max) : out;
  }
  function escreve(l, x, y, w, fundo) {
    const u = U(); if (!l.length) return;
    if (fundo) u.alpha(0.62 * Math.max(...l.map((q) => q.al)), () => u.rect(x, y - 2, w, l.length * 11 + 3, '#120d1a'));
    l.forEach((q, i) => u.alpha(q.al, () => u.text(q.s, x + 4, y + i * 11, q.c)));
  }

  // ------------------------------------------------------------ tela da exploração
  // falas em balões: a mais nova fica no lugar, as que bateriam nela sobem (e a conversa escrita, no canto, tem todas)
  function balao(l, pid, x, y) {
    const b = Mu().balao.get(pid); if (!b) return;
    const t = (agora() - b.t) / 1000; if (t > 6 || t < 0) return;
    const u = U(), w = Math.min(132, u.tw(b.txt)), ls = G.Font.wrap(b.txt, w), B = { x: Math.round(x), y: Math.round(y), w: w + 10, h: ls.length * 11 + 5, t, ls };
    B.X = clamp(B.x - (B.w >> 1), B.x > 118 && !u.toque ? 120 : 2, Math.max(2, u.W - B.w - 2)); B.Y = Math.max(2, B.y - B.h - 1);
    l.push(B);
  }
  let naTela = []; // os balões do quadro atual (celular: a missão e o ícone de falar dão lugar a eles)
  const balaoEm = (x, y, w, h) => naTela.some((b) => b.X < x + w && b.X + b.w > x && b.Y < y + h && b.Y + b.h > y);
  const falando = (pid) => { const b = Mu().balao.get(pid), t = b ? (agora() - b.t) / 1000 : -1; return t >= 0 && t <= 6; };
  function baloes(l) {
    const u = U(), pos = naTela = [];
    for (const b of l.sort((p, q) => p.t - q.t)) {
      for (let i = 0; i < 5; i++) { const q = pos.find((f) => b.X < f.X + f.w + 2 && b.X + b.w + 2 > f.X && b.Y < f.Y + f.h + 2 && b.Y + b.h + 2 > f.Y); if (!q) break; b.Y = q.Y - b.h - 3; }
      if (b.Y >= 2) pos.push(b);
    }
    for (const b of pos.slice().reverse()) u.alpha(Math.min(1, 6 - b.t), () => {
      const e = b.Y + b.h, tx = clamp(b.x, b.X + 4, b.X + b.w - 5);
      if (b.y - e > 4) u.rect(tx, e, 1, b.y - e - 1, '#f4ecd8');
      u.rect(b.X + 1, b.Y, b.w - 2, b.h, '#f4ecd8'); u.rect(b.X, b.Y + 1, b.w, b.h - 2, '#f4ecd8'); u.rect(tx - 2, e, 5, 1, '#f4ecd8'); u.rect(tx - 1, e + 1, 3, 1, '#f4ecd8');
      b.ls.forEach((s, i) => u.text(s, b.X + 5, b.Y + 3 + i * 11, '#2a1f33', { sh: false }));
    });
  }
  function nomes(o) {
    const u = U(), falas = [];
    for (const q of Mu().outros.values()) {
      const g = Mu().gente.get(q.pid); if (!g) continue;
      const [x, y] = o.toUI(q.px + 8, q.py - 11); if (x < -50 || x > u.W + 50 || y < -10 || y > u.H + 30) continue;
      u.text(g.n, x, y - 10, Mu().doGrupo(q.pid) ? COR.grupo : COR.gente, { align: 'center' });
      if (g.lutando) G.Icons.draw('swords', x - Math.round(u.tw(g.n) / 2) - 14, y - 12);
      balao(falas, q.pid, x, y - 14);
    }
    const [x, y] = o.toUI(o.P.px + 8, o.P.py - 11); balao(falas, Net().N.me, x, y - 4);
    baloes(falas);
    if (o.keyCap && o.top && !o.busy && !o.fe && !o.P.moving && !(o.vz && o.vz.d)) { // quem está na minha frente: E conversa
      const [dx, dy] = G.S.World.DIRS[o.P.dir], g = quemEsta([[o.P.x + dx, o.P.y + dy]]), q = g && Mu().outros.get(g.pid);
      if (q) { const [ux, uy] = o.toUI(q.px + 8, q.py - 11); o.keyCap('E', ux - 5, uy - 23); }
    }
  }
  // o que está no chão perto de mim: o nome e, do que dá para pegar agora, de quem é. Cada nome procura em volta
  // da coisa um lugar que não cubra gente, outras coisas nem outros nomes. Sem lugar, só o que dá para pegar aparece
  const rotulos = []; // onde cada nome ficou neste quadro: no celular, tocar no nome vale como tocar na coisa
  const nomeEm = (x, y) => { const q = rotulos.find((r) => x >= r.x - 2 && x <= r.x + r.w + 2 && y >= r.y - 2 && y <= r.y + r.h + 2); return q ? q.id : null; };
  function chao(o) {
    rotulos.length = 0; if (o.busy || !o.top) return;
    const P = o.P, longe = (d) => Math.max(Math.abs(d.x - P.x), Math.abs(d.y - P.y)), todos = Chao.lista(o.M.id).filter((d) => longe(d) <= 4 && !Chao.pedindo(d.id)); if (!todos.length) return;
    const u = U(), alvo = (o.vz && o.vz.d && o.vz.d.id) || '', postos = [];
    const caixa = (x, y, X, Y) => { const [a, b] = o.toUI(x, y), [c, d] = o.toUI(X, Y); return { x: a, y: b, w: c - a, h: d - b }; };
    const corpo = (q) => { if (Math.abs(q.px - P.px) < 90 && Math.abs(q.py - P.py) < 90) postos.push(caixa(q.px + 1, q.py - 8, q.px + 15, q.py + 14)); };
    corpo(P); for (const e of o.ents) if (e.t === 'npc') corpo(e);
    for (const q of Mu().outros.values()) { const g = Mu().gente.get(q.pid), [x, y] = o.toUI(q.px + 8, q.py - 11), w = g ? u.tw(g.n) : 0; corpo(q); postos.push({ x: x - (w >> 1), y: y - 10, w, h: 10 }); }
    for (const d of todos) postos.push(caixa(d.x * 16 + 2, d.y * 16 + 1, d.x * 16 + 14, d.y * 16 + 15));
    const cobre = (q) => postos.reduce((n, p) => n + Math.max(0, Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x)) * Math.max(0, Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y)), 0);
    for (const d of todos.filter((d) => longe(d) <= 2 || d.id === alvo).sort((a, b) => (b.id === alvo) - (a.id === alvo) || longe(a) - longe(b)).slice(0, 10)) {
      const meu = d.id === alvo, pode = d.meu || Chao.livre(d), nome = Chao.nome(d), quem = !meu ? '' : d.meu ? 'você largou' : (pode ? 'de ' : 'só para o grupo de ') + Chao.dono(d), tecla = meu && pode ? 14 : 0;
      const w = Math.max(u.tw(nome) + tecla, u.tw(quem)) + 6, h = quem ? 24 : 12, c = caixa(d.x * 16, d.y * 16, d.x * 16 + 16, d.y * 16 + 16), mx = c.x + (c.w - w) / 2, my = c.y + (c.h - h) / 2;
      const xs = [mx, c.x, c.x + c.w - w], baixo = xs.map((x) => [x, c.y + c.h + 1]), cima = xs.map((x) => [x, c.y - h]), l = (d.y < P.y ? cima.concat(baixo) : baixo.concat(cima)).concat([[c.x + c.w + 1, my], [c.x - w - 1, my]]);
      let q = null, m = 1e9; for (const [x, y] of l) { const p = { x: clamp(Math.round(x), 2, Math.max(2, u.W - w - 2)), y: Math.round(y), w, h }, n = cobre(p); if (n < m) { m = n; q = p; } }
      if (m && !meu) continue;
      postos.push(q); q.id = d.id; rotulos.push(q); const x = q.x + w / 2, y = q.y + 2;
      if (meu) u.alpha(0.6, () => u.rect(q.x, q.y, w, h, '#120d1a'));
      if (tecla) { const tx = Math.round(x - (u.tw(nome) + tecla) / 2); if (o.keyCap) o.keyCap('E', tx, y - 1); else G.Icons.draw('palm', tx, y - 2); }
      u.text(nome, x + (tecla >> 1), y, Chao.cor(d), { align: 'center' });
      if (quem) u.text(quem, x, y + 11, pode ? u.C.ink2 : u.C.bad, { align: 'center' });
    }
  }
  // cor do nome do monstro: quanto ele pesa para o herói sozinho
  function perigo(s) { const n = s.group.length, d = Math.max(...s.group.map((x) => x[1])) + (n - 1) * 1.2 + (s.boss ? 4 : 0) - G.st.hero.lvl; return d <= 0 ? '#63c74d' : d <= 2 ? '#fee761' : d <= 4.5 ? '#feae34' : '#e43b44'; }
  function monstros(o) {
    const u = U(), P = o.P;
    for (const e of o.ents) {
      if (e.t !== 'enemy') continue;
      if (!e.viu) {
        const f = e.s.boss && Math.max(Math.abs(e.ox - P.x), Math.abs(e.oy - P.y)) <= 6 ? Ol().morto(o.M.id, e.id) : 0;
        if (f > 0) { const [x, y] = o.toUI(e.ox * 16 + 8, e.oy * 16 + 6); u.text(e.def.n, x, y - 11, u.C.mute, { align: 'center' }); u.text('volta em ' + mmss(f), x, y, u.C.mute, { align: 'center' }); }
        continue;
      }
      if (e.longe > 4 || o.busy) continue;
      const [x, y] = o.toUI(e.px + 8, e.py - 22), n = e.s.group.length, nv = Math.max(...e.s.group.map((q) => q[1]));
      let yy = y - (e === o.near ? 24 : 10);
      if (e.luta) { const cheia = Mu().porQueNao(e.luta); u.text(cheia ? 'em luta ' + e.luta.n + '/4' : (e === o.near ? 'ajudar ' : 'em luta ') + e.luta.n + '/4', x, yy, COR.grupo, { align: 'center' }); yy -= 11; }
      u.text(e.def.n + ' nv ' + nv + (n > 1 ? ' ×' + n : ''), x, yy, perigo(e.s), { align: 'center' });
    }
  }
  function meuGrupo(y, mapa) {
    const u = U();
    for (const g of Mu().membros()) {
      const o = Mu().outros.get(g.pid), P = G.SC.explore.player(), fora = g.m !== mapa || (G.st.on.ab && (!o || Math.max(Math.abs(o.x - P.x), Math.abs(o.y - P.y)) > 18)), h = fora ? 32 : 21;
      u.alpha(0.82, () => u.rect(4, y, 112, h, '#120d1a'));
      u.text(u.fit(g.n, 72), 8, y + 2, g.hp > 0 ? COR.grupo : u.C.bad); u.text('Nv ' + g.l, 113, y + 2, u.C.mute, { align: 'right' });
      if (g.lutando) G.Icons.draw('swords', 78, y);
      u.bar(8, y + 13, 105, 5, g.hp, g.max, g.hp / g.max < 0.3 ? '#e43b44' : '#63c74d');
      if (fora) u.text(u.fit(Mu().lugar(g.m, g.xy), 104), 8, y + 20, u.C.mute);
      y += h + 2;
    }
  }
  // mundo aberto: para onde ir. Uma etiqueta com nome e distância, e uma setinha girando em volta do herói
  function seta(o) {
    const r = G.S.Aberto.rumo(); if (!r || o.w < 70) return;
    const u = U(), n = r.d == null ? '' : r.d + ' m', wn = u.tw(n), tx = r.n + (r.pid && r.sub && r.d != null ? '' : ''), w = Math.min(o.w, u.tw(tx) + wn + 30);
    u.alpha(0.82, () => u.rect(o.x, o.y, w, 13, '#120d1a')); u.rect(o.x, o.y, 2, 13, r.cor);
    if (r.d != null) ponta(u, o.x + 10, o.y + 6, r.dx, r.dy, 4, r.cor);
    u.text(u.fit(tx, w - wn - 26), o.x + 18, o.y + 2, r.cor); u.text(n, o.x + w - 4, o.y + 2, u.C.ink2, { align: 'right' });
    if (r.d == null || r.dentro || !o.top) return;
    if (r.d <= 7) { const [x, y] = o.toUI(r.x * 16 + 8, r.y * 16 - 14), q = Math.round(Math.sin(G.time * 6) * 2); for (let i = 0; i < 5; i++) { u.rect(x - 5 + i, y - 8 + i + q, 11 - i * 2, 1, r.cor); } return; }
    const [x, y] = o.toUI(o.P.px + 8, o.P.py + 4), L = Math.hypot(r.dx, r.dy), k = 30 * G.Render.S / G.Render.K + Math.sin(G.time * 4) * 2; ponta(u, x + (r.dx / L) * k, y + (r.dy / L) * k, r.dx, r.dy, 5, r.cor, 1);
  }
  // triângulo de pixels virado para (dx, dy)
  function ponta(u, cx, cy, dx, dy, t, cor, borda) {
    const L = Math.hypot(dx, dy) || 1, a = dx / L, b = dy / L, em = (x, y, f) => { const p = x * a + y * b, q = Math.abs(-x * b + y * a); return p > -t * 0.7 - f && p < t + f * 1.5 && q < (t - p) * 0.62 + f; };
    for (const [f, c] of borda ? [[1, '#0f0b14'], [0, cor]] : [[0, cor]]) for (let y = -t - 2; y <= t + 2; y++) { let i = null; for (let x = -t - 2; x <= t + 3; x++) { const s = x < t + 3 && em(x, y, f); if (s && i == null) i = x; if (!s && i != null) { u.rect(Math.round(cx) + i, Math.round(cy) + y, x - i, 1, c); i = null; } } }
  }
  // bolinha da conexão e quantas pessoas estão no mundo
  function conexao(x, y) {
    const u = U(), s = Net().situacao(), t = s.ok ? Mu().gente.size + 1 + ' online' : s.t, w = u.tw(t) + 16;
    u.alpha(0.8, () => u.rect(x, y, w, 14, '#120d1a'));
    u.rect(x + 5, y + 5, 4, 4, s.c); u.text(t, x + 12, y + 3, s.ok ? u.C.ink2 : s.c);
    return w;
  }
  function painelConvite(y, mouse) {
    const c = Mu().convite(); if (!c) return;
    const u = U(), t = c.n + ' convidou você para o grupo', f = Math.max(0, Math.ceil(45 - (agora() - c.t) / 1000)), w = Math.max(190, u.tw(t) + 24), x = Math.round(u.W / 2 - w / 2);
    u.panel(x, y, w, 34, 'glass');
    u.text(t, u.W / 2, y + 5, COR.grupo, { align: 'center' });
    if (mouse) { if (u.btn(x + 8, y + 16, w / 2 - 12, 15, 'Aceitar (' + f + ' s)')) aceita(c.pid); if (u.btn(x + w / 2 + 4, y + 16, w / 2 - 12, 15, 'Recusar')) Mu().recusar(c.pid); return; }
    const s = 'aceitar (' + f + ' s)', x0 = Math.round(u.W / 2 - (u.tw(s) + 15) / 2);
    u.rect(x0, y + 18, 11, 11, '#0f0b14'); u.rect(x0 + 1, y + 19, 9, 9, '#f4ecd8'); u.text('G', x0 + 6, y + 19, '#211a2c', { align: 'center', sh: false });
    u.text(s, x0 + 15, y + 19, u.C.ink2);
  }
  let conversaW = 0; // largura ocupada pela conversa no canto: os avisos ficam ao lado
  // o: { toUI, keyCap, P, M, ents, top, busy, y, fe, near }
  function hud(o) {
    const u = U();
    chao(o); nomes(o); monstros(o); meuGrupo(o.y, o.M.id);
    conexao(78, u.H - 18);
    const w = Math.min(210, Math.floor(u.W * 0.38)), fala = G.TextField.id === 'fala';
    let yb = u.H - 22;
    if (fala) { yb -= 17; u.field('fala', 4, yb, w, 16, rascunho); yb -= 3; }
    const l = linhas(w - 8, fala ? 9 : 6, fala ? 0 : 14);
    escreve(l, 4, yb - l.length * 11, w, true); conversaW = l.length || fala ? w + 8 : 0;
    painelConvite(34, false);
  }
  // celular: os cartões do grupo ficam junto com o do herói, no alto; a conversa, logo acima da missão
  function hudCel(o) {
    const u = U(), pe = o.base < u.H, fala = G.TextField.id === 'fala'; conversaW = 0;
    chao(o); nomes(o); monstros(o);
    const w = pe ? Math.min(u.W - 8, 250) : Math.floor(u.W * 0.34), l = linhas(w - 8, fala ? 8 : 4, fala ? 0 : 12), yb = pe ? G.SC.explore.fundoCel - 5 : u.H - 112;
    escreve(l, 4, yb - l.length * 11, w, true);
    conviteCel(49); return l.length;
  }
  function conexaoCel(x, y) {
    const u = U(), s = Net().situacao(), t = s.ok ? String(Mu().gente.size + 1) : '…';
    u.alpha(0.8, () => u.rect(x, y, 26, 13, '#120d1a')); u.rect(x + 4, y + 4, 5, 5, s.c); u.text(t, x + 13, y + 2, s.ok ? u.C.ink2 : s.c);
  }
  // convite para o grupo com botões do tamanho do dedo
  function conviteCel(y) {
    const c = Mu().convite(); if (!c) return 0;
    const u = U(), w = Math.min(u.W - 12, 240), x = Math.round((u.W - w) / 2), l = G.Font.wrap(c.n + ' convidou você para o grupo', w - 16), f = Math.max(0, Math.ceil(45 - (agora() - c.t) / 1000)), h = l.length * 11 + 38, m = Math.floor((w - 18) / 2);
    u.panel(x, y, w, h);
    l.forEach((s, i) => u.text(s, u.W / 2, y + 7 + i * 11, COR.grupo, { align: 'center' }));
    if (u.btn(x + 7, y + h - 31, m, 25, 'Aceitar (' + f + ')', { col: '#1f5a4a' })) aceita(c.pid);
    if (u.btn(x + 11 + m, y + h - 31, m, 25, 'Recusar')) Mu().recusar(c.pid);
    return h + 3;
  }
  // batalha: conversa no canto de cima, à direita (os menus ficam embaixo)
  function hudLuta() {
    const u = U(), fala = G.TextField.id === 'fala', w = Math.min(190, Math.floor(u.W * 0.3)), x = u.W - w - 4;
    if (fala) u.field('fala', x, 4, w, 16, rascunho);
    else if (u.btn(u.W - 66, 4, 62, 15, 'Conversar', { tip: 'Enter também abre a conversa' })) abreFala();
    escreve(linhas(w - 8, 5, fala ? 0 : 12), x, 25, w, true);
    painelConvite(50, true);
  }

  function hudLutaCel(pe, coberto) {
    const u = U(), fala = G.TextField.id === 'fala', w = pe ? Math.floor(u.W * 0.7) : Math.min(190, Math.floor(u.W * 0.3));
    G.Kit.icone(u.W - 41, 3, 38, 23, 'fala', 'Chat', { sel: fala, fundo: true }); if (!coberto) G.Cel.poeDireto({ x: u.W - 43, y: 0, w: 43, h: 28, fn: abreFala });
    escreve(linhas(w - 8, fala ? 7 : 4, fala ? 0 : 10), pe ? 4 : u.W - w - 4, 46, w, true);
    if (!coberto) conviteCel(48);
  }

  // ------------------------------------------------------------ convidar pelo Claude
  // No link publicado, este botão abre o "compartilhar" do próprio Claude. Fora dele o botão não aparece.
  let partilha = null, cartaz = null;
  function procuraPartilha() {
    const c = typeof window !== 'undefined' && window.claude; if (partilha || !c || typeof c.use !== 'function') return;
    partilha = { set: () => null };
    Promise.resolve(c.use('ui')).then((ui) => ui && ui.share({ change: (s) => { cartaz = s; } })).then((k) => { if (k) partilha = k; }).catch(() => {});
  }
  const temPartilha = () => !!cartaz && cartaz.action !== 'export';
  function botaoPartilha(x, y, w, h) {
    const s = cartaz; if (!s || s.action === 'export') return false;
    const copia = s.action === 'copy';
    U().btn(x, y, w, h, copia ? 'Copiar o link' : 'Convidar amigos', { icon: 'party', left: 1, dis: !!s.disabled, tip: s.disabled || s.description || 'Escolher quem pode abrir este jogo' });
    if (!s.disabled) G.Input.direto = { x, y, w, h, fn: () => { Promise.resolve(partilha.set({ open: !s.open })).catch(() => {}); if (copia) G.notify('Link do jogo copiado.', COR.grupo, 'party'); } };
    return true;
  }

  // ------------------------------------------------------------ avisos do mundo
  G.on('on:entrou', (g) => { if (ms() > calado) Mu().aviso(g.n + ' entrou no mundo.'); });
  G.on('on:saiu', (g) => { Mu().aviso(g.n + ' saiu do mundo.'); });
  G.on('on:fala', (f) => { if (!f.sis && !f.eu) G.A.sfx('blip'); });
  G.on('on:convite', (c) => { G.A.sfx('item'); Mu().aviso(c.n + ' convidou você para o grupo.', COR.grupo); });
  G.on('on:grupo', (e) => {
    const t = e.cheio ? 'O grupo já estava cheio, então você saiu dele.' : e.entrou ? e.entrou + ' entrou no grupo.' : e.saiu + ' saiu do grupo.';
    Mu().aviso(t, COR.grupo); if (e.entrou) G.A.sfx('confirm');
  });
  G.on('on:alavanca', () => { G.A.sfx('door'); G.notify('Alguém puxou uma alavanca. Um mecanismo se moveu ao longe.', '#c9b896', 'gear'); G.SC.explore.refresh(); });
  G.on('on:largou', ({ g, d }) => {
    const aqui = d.m === Mu().M.mapaId, a = Net().cfg.agora(); if (Mu().mudo(g) || !Chao.livre(d) || !(aqui || Mu().doGrupo(g.pid))) return;
    if (a - (g.tLargou || 0) > 10000) { g.tLargou = a; g.nLargou = 0; } if (++g.nLargou > 8) return; // largar e recolher sem parar não enche a conversa de ninguém
    Mu().aviso(g.n + ' largou ' + Chao.nome(d) + (aqui ? ' no chão.' : ' em ' + Mu().lugar(d.m) + '.'), Mu().doGrupo(g.pid) ? COR.grupo : null);
  });
  G.on('on:peguei', ({ d, n }) => { G.A.sfx(d.ouro ? 'coin' : 'item'); G.notify('Você pegou ' + Chao.nome(d) + ', de ' + n + '.', Chao.cor(d), Chao.icone(d)); });
  G.on('on:pegou', ({ d, n }) => { G.A.sfx('confirm'); Mu().aviso(n + ' pegou ' + Chao.nome(d) + ', que você largou.', COR.grupo); });
  G.on('on:perdi', (e) => {
    if (e.por === 'dia') { voltaram(e.n); return; }
    G.A.sfx('error');
    G.notify(e.por === 'outro' ? (e.n || 'Alguém') + ' pegou primeiro.' : e.por === 'saiu' ? e.n + ' saiu do mundo e levou o que tinha largado.' : e.por === 'calado' ? e.n + ' não respondeu. Tente de novo.' : 'Isso não está mais aqui.', '#c9b896', 'palm');
  });
  G.on('heroLook', () => { if (jogando()) Mu().perfil(); });
  if (typeof addEventListener === 'function') {
    addEventListener('pagehide', () => { fechaPagina(); G.S.Conta.envia(); });
    // a página voltou da memória do navegador, já desconectada: recomeça do título
    addEventListener('pageshow', (e) => { if (e.persisted && G.st && G.st.online) { G.st = null; clearInterval(relogio); relogio = null; G.scene.replace(G.SC.title); } });
  }

  return {
    COR, jogando, larguraConversa: () => (jogando() ? conversaW : 0), abreSaguao, fechaSaguao, vigia, movimento, entra, sai, outroAparelho, ocupado, noMapa, novoDia, seta, ponta, rotuloIr, dicaIr, estatua, quemEsta, pessoa, quemPega, larga, querLargar, recolhe, pega, nomeEm, convida, aceita, silencia, irAte, porQueNaoIr, chegada,
    abreFala, escFala, linhas, escreve, corFala, conexao, hud, hudCel, balaoEm, falando, conexaoCel, conviteCel, hudLuta, hudLutaCel, mmss, horas, procuraPartilha, temPartilha, botaoPartilha,
    get aba() { return aba; }, herda(a) { if (/^[a-z0-9]{4,12}$/.test(a)) aba = a; }, // a página recarregou sozinha: continua sendo a mesma aba
    get rascunho() { return rascunho; }, get perdeu() { const t = perdeu; perdeu = ''; return t; },
  };
})();
G.On = On;

// =====================================================================
//  ELDORIA · telas da conta — criar, entrar com o código, ver se está
//  tudo guardado e sair. E a escolha de quem deixou a mesma aventura
//  aberta aqui e a continuou em outro aparelho.
//  A lógica toda está em 31-conta.js; aqui só se mostra e se pergunta.
// =====================================================================
{
const u = G.UI, C = u.C, Co = () => G.S.Conta;
const num = (n, um, varios) => (n === 1 ? um : n + ' ' + varios);

// ------------------------------------------------------------ pedaços de uma janela
// Cada pedaço diz a altura que pede (h) e se desenha (d). A janela soma as alturas, fica no meio da tela e, se não couber no celular, rola
const texto = (t, c, folga) => ({ h: (w) => u.wrapH(t, w) + (folga == null ? 6 : folga), d: (x, y, w) => { u.wrap(t, x, y, w, c || C.ink); } });
// o ponto colorido, o que está acontecendo e, embaixo, a explicação
function situacao() {
  const e = Co().estado(); if (!e) return null;
  return { h: (w) => 13 + (e.d ? u.wrapH(e.d, w - 11) : 0) + 6, d: (x, y, w) => { u.rect(x + 1, y + 2, 5, 5, e.c); u.text(e.t, x + 11, y, e.ok ? C.ink : e.c === C.mute ? C.ink2 : e.c); if (e.d) u.wrap(e.d, x + 11, y + 12, w - 11, C.mute); } };
}
// o código em letras grandes; na tela estreita, em duas linhas
function codigo(c) {
  const l = (w) => (u.tw(c, 2) + 14 <= w ? [c] : [c.slice(0, 9), c.slice(10)]);
  return { h: (w) => l(w).length * 22 + 15, d: (x, y, w) => { const q = l(w); u.panel(x, y, w, q.length * 22 + 8, 'inset'); q.forEach((s, i) => u.text(s, x + w / 2, y + 7 + i * 22, C.gold2, { s: 2, align: 'center' })); } };
}
// botões: no computador, lado a lado; no celular, um embaixo do outro, ou dois por linha se houver largura.
// b: { n, fn, ic, forte, dis, col, direto } — direto: só funciona dentro do próprio clique (copiar)
let feito = null;
function botoes(...bs) {
  const cel = u.toque, bh = cel ? 28 : 19, cols = (w) => (cel ? (w >= 290 && bs.length > 1 ? 2 : 1) : bs.length);
  return { h: (w) => Math.ceil(bs.length / cols(w)) * (bh + 4) + 3, d: (x, y, w) => {
    const n = cols(w), bw = (w + 4) / n;
    bs.forEach((b, i) => {
      const X = Math.round(x + (i % n) * bw), Y = y + Math.floor(i / n) * (bh + 4), W = Math.round(bw) - 4;
      const r = u.btn(X, Y, W, bh, b.n, { icon: b.ic, sel: b.forte && !b.dis, dis: b.dis, col: b.col }); if (r && b.fn) feito = b.fn;
      if (!b.direto || b.dis) return;
      if (cel) { const a = u.visivel(X, Y, W, bh); if (a) G.Cel.poeDireto(Object.assign(a, { fn: b.direto })); } else G.Input.direto = { x: X, y: Y, w: W, h: bh, fn: b.direto };
    });
  } };
}
// devolve true se a pessoa fechou
function janela(titulo, ps, o) {
  o = o || {}; ps = ps.filter(Boolean); feito = null; let fecha = false;
  if (u.toque) {
    const W = Math.min(u.W, 420), w = W - 20, alto = ps.reduce((a, p) => a + p.h(w), 0), q = G.Kit.janela(titulo, { w: W, h: alto + 44, semFechar: o.semFechar }); fecha = q.fecha;
    G.Kit.rola('conta', q.x, q.y, q.w, q.h, (y0) => { let y = y0 + 3; for (const p of ps) { p.d(q.x + 2, y, q.w - 6); y += p.h(q.w - 6); } return y; });
  } else {
    const W = Math.min(u.W - 12, o.w || 330), w = W - 26, alto = ps.reduce((a, p) => a + p.h(w), 0), H = alto + 30, x = Math.round((u.W - W) / 2), y0 = Math.max(4, Math.round((u.H - H) / 2)); let y = y0 + 24;
    u.alpha(0.6, () => u.rect(0, 0, u.W, u.H, '#0a0710')); u.panel(x, y0, W, H); u.title(titulo, x + 3, y0 + 3, W - 6);
    for (const p of ps) { p.d(x + 13, y, w); y += p.h(w); }
    fecha = !o.semFechar && !u.atras && G.Input.p('Escape');
  }
  if (feito) { const f = feito; feito = null; f(); return false; }
  return fecha;
}

// ------------------------------------------------------------ a janela da conta
// passo: '' (o que couber: sem conta, ou a conta), 'entrar', 'indo' (falando com os servidores), 'nova' (acabou de criar), 'entrou', 'sair'
let passo = '', cod = '', erro = '', res = null, aberto = false, copiou = -9, vez = 0, indo = '';
const CO = { mouse: 'free', overlay: true, janela: true, get quieta() { return passo !== 'indo'; } };
G.SC.conta = CO;
CO.enter = function () { passo = ''; cod = ''; erro = ''; res = null; aberto = false; copiou = -9; };
CO.update = function () {};
const fechar = () => { G.A.sfx('cancel'); G.TextField.close(); G.scene.pop(); };
const vai = (p) => { passo = p; erro = ''; aberto = false; u.resetScroll('conta'); };
const noInicio = () => G.scene.has(G.SC.title) && !G.scene.has(G.SC.explore);
function copia() {
  const t = Co().codigo, ok = () => { copiou = G.time; G.A.sfx('confirm'); }, nao = () => G.notify('O navegador não deixou copiar. Anote o código.', C.gold2);
  const velho = () => { try { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); const r = document.execCommand('copy'); a.remove(); G.Render.cv.focus(); if (r) ok(); else nao(); } catch (e) { nao(); } };
  try { navigator.clipboard.writeText(t).then(ok, velho); } catch (e) { velho(); }
}
const copiar = (forte) => ({ n: G.time - copiou < 2.5 && G.time >= copiou ? 'Copiado!' : 'Copiar o código', ic: 'scroll', forte, direto: copia });
// a conta leva um instante para ser feita: antes disso, a tela diz o que está acontecendo
function faz(txt, f, bom) {
  const v = ++vez; vai('indo'); indo = txt; G.TextField.close();
  setTimeout(() => f().then((r) => { if (v !== vez) return; if (r.ok) { res = r.res; G.A.sfx('save'); vai(bom); } else { vai(bom === 'nova' ? '' : 'entrar'); erro = r.why || ''; if (erro) G.A.sfx('error'); } }, (e) => { if (v !== vez) return; G.showErr(e); vai(''); erro = 'Não deu certo desta vez. Tente de novo.'; }), 60);
}
const cria = () => faz('Criando a sua conta…', () => Co().cria(), 'nova');
const entra = (t) => { cod = t; faz('Procurando a sua conta…', () => Co().entra(t), 'entrou'); };
function desiste() { vez++; Co().desiste(); vai('entrar'); }
const jogos = () => { const [a, o] = Co().resumo(), l = []; if (a) l.push(num(a, 'uma aventura', 'aventuras')); if (o) l.push(num(o, 'um personagem online', 'personagens online')); return l.join(' e '); };

const TELAS = {
  // sem conta neste aparelho
  fora() {
    const tem = G.S.Save.any() || G.S.Online.list().some((s) => s.data);
    return [
      texto('Com uma conta, seus jogos andam com você: pare no computador e continue no celular, do mesmo ponto.'),
      texto('Não precisa de e-mail nem de senha. A conta tem um código, e é com ele que você entra nos outros aparelhos.', C.ink2),
      tem && texto('O que já está salvo neste aparelho continua aqui e também vai para a conta.', C.good),
      erro && texto(erro, C.bad),
      botoes({ n: 'Criar conta', ic: 'star', forte: true, fn: cria }, { n: 'Já tenho um código', ic: 'key', fn: () => vai('entrar') }),
      !u.toque && botoes({ n: 'Fechar', fn: fechar, col: '#2a2236' }),
    ];
  },
  indo() { return [texto(indo, C.gold2), { h: () => 14, d: (x, y, w) => { u.rect(x, y, w, 5, '#0f0b14'); const p = (G.time * 0.7) % 1.3, a = Math.max(0, p - 0.3), b = Math.min(1, p); if (b > a) u.rect(x + a * w, y + 1, (b - a) * w, 3, C.gold); } }, indo[0] === 'P' && botoes({ n: 'Cancelar', fn: desiste })]; },
  entrar() {
    const L = Co(), v = cod, campo = { max: 300, filter: (s) => L.mostra(L.limpa(s)), label: 'Código da conta', ph: 'Toque para digitar ou colar', ok: 'Entrar', maiusc: true, enter: entra, esc: (s) => { cod = s; }, blur: (s) => { cod = s; } };
    return [
      texto('Digite ou cole o código da sua conta. Ele aparece no aparelho em que você a criou, em Conta.'),
      { h: () => (u.toque ? 33 : 25), d: (x, y, w) => { cod = u.field('conta', x, y, w, u.toque ? 27 : 19, cod, Object.assign(campo, u.toque ? null : { ph: 'Clique para digitar ou colar' })); } },
      erro && texto(erro, C.bad),
      texto('O que já está salvo neste aparelho continua aqui: os jogos dos dois lados se juntam na conta.', C.good),
      botoes({ n: 'Entrar', ic: 'up', forte: true, dis: !L.limpa(v), fn: () => entra(cod) }, { n: 'Voltar', fn: () => { G.TextField.close(); vai(''); } }),
    ];
  },
  // o código aparece grande, uma vez, logo depois de criar
  nova() {
    return [
      texto('Conta criada! Este é o código dela:', C.gold2),
      codigo(Co().codigo), botoes(copiar(true)),
      texto('Anote em um lugar seguro ou mande para você por mensagem. Sem ele não dá para entrar na conta, e ninguém consegue recuperar.'),
      texto('No outro aparelho: abra o jogo, escolha Conta e depois "Já tenho um código".', C.ink2),
      texto('Quem tem o código mexe nos seus jogos. Não mostre para outras pessoas.', C.mute),
      situacao(), botoes({ n: 'Pronto, já guardei', fn: fechar }),
    ];
  },
  entrou() {
    const r = res || { vieram: [], foram: [], copias: [] }, g = r.copias.filter((k) => k[0] === 'g').length, p = r.copias.length - g, l = [];
    if (r.vieram.length) l.push(num(r.vieram.length, 'Um jogo veio', 'jogos vieram') + ' da conta para este aparelho.');
    if (r.foram.length) l.push(num(r.foram.length, 'Um jogo daqui foi', 'jogos daqui foram') + ' para a conta.');
    return [
      texto('Pronto, você entrou na sua conta.', C.gold2), jogos() && texto('Agora ela tem ' + jogos() + '.', C.ink, 2), l.length && texto(l.join(' '), C.ink2),
      g && texto((g === 1 ? 'Dois jogos ocupavam o mesmo espaço. Os dois ficaram: um deles está' : 'Havia jogos no mesmo espaço nos dois aparelhos. Todos ficaram: ' + g + ' estão') + ' nos Guardados, no fim da lista de Continuar.', C.good),
      p && texto((p === 1 ? 'Um personagem online mudou' : p + ' personagens online mudaram') + ' de espaço, para nenhum ficar por cima de outro.', C.good),
      situacao(), botoes(...(noInicio() && Co().resumo()[0] ? [{ n: 'Ver meus jogos', ic: 'save', forte: true, fn: () => { G.scene.pop(); G.scene.push(G.SC.saveui, { mode: 'load', title: 'Continuar' }); } }] : []), { n: 'Fechar', fn: fechar }),
    ];
  },
  dentro() {
    const L = Co(), j = jogos();
    return [
      situacao(), texto(j ? 'Nesta conta: ' + j + '.' : 'Ainda não há nenhum jogo nesta conta.', C.ink2),
      codigo(aberto ? L.codigo : '****-****-****-****'), botoes({ n: aberto ? 'Esconder' : 'Mostrar o código', ic: 'eye', fn: () => { aberto = !aberto; } }, copiar()),
      texto('Com este código você entra na conta em outro aparelho: lá, escolha Conta e depois "Já tenho um código". Não mostre para outras pessoas.', C.mute),
      botoes({ n: 'Sair da conta', ic: 'exit', fn: () => vai('sair') }, { n: 'Fechar', fn: fechar }),
    ];
  },
  sair() {
    const L = Co();
    return [
      texto('Sair da conta neste aparelho? Seus jogos continuam aqui e também na conta, mas param de andar juntos.'),
      L.N.falta > 0 && texto('Ainda falta guardar na conta o que você jogou por último. Se sair agora, isso fica só neste aparelho.', C.bad),
      texto('Para voltar, você vai precisar do código:', C.ink2, 3), codigo(L.codigo), botoes(copiar(), { n: 'Sair da conta', ic: 'exit', col: '#4a1f2a', fn: () => { L.sai(); vai(''); G.notify('Você saiu da conta. Seus jogos continuam neste aparelho.', C.ink2, 'key'); } }), botoes({ n: 'Ficar', forte: true, fn: () => vai('') }),
    ];
  },
  // no link publicado, a conta é a da pessoa no Claude
  claude() {
    const j = jogos();
    return [
      situacao(), texto('Aqui, seus jogos ficam guardados na sua própria conta do Claude. Não precisa de código.'),
      texto('Para continuar no celular ou em outro computador, abra este mesmo link lá, com a mesma conta do Claude.', C.ink2),
      j && texto('Guardados nela: ' + j + '.', C.ink2), botoes({ n: 'Fechar', fn: fechar }),
    ];
  },
  procurando() { return [situacao(), texto('Os jogos deste aparelho já podem ser abertos. Quando a sua conta do Claude responder, os dos outros aparelhos aparecem também.', C.ink2), botoes({ n: 'Fechar', fn: fechar })]; },
  sozinho() { return [situacao(), botoes({ n: 'Fechar', fn: fechar })]; },
};
function qual() {
  const L = Co(); if (passo === 'indo') return 'indo';
  if (L.tipo === 'claude') return 'claude'; if (L.fase === 'procurando') return 'procurando'; if (L.sem) return 'sozinho';
  if (L.tem) return passo === 'nova' || passo === 'entrou' || passo === 'sair' ? passo : 'dentro';
  return passo === 'entrar' ? 'entrar' : 'fora';
}
CO.draw = function () {
  const q = qual(); if (!janela('Conta', TELAS[q]())) return;
  if (q === 'indo') { if (indo[0] === 'P') desiste(); } else if (q === 'entrar' || q === 'sair') { G.A.sfx('cancel'); G.TextField.close(); vai(''); } else fechar();
};

// ------------------------------------------------------------ nas outras telas
const abre = () => { G.A.unlock(); G.scene.push(G.SC.conta); };
G.Conta = {
  abre,
  // tela de título do computador: um botão pequeno no canto, com o estado da conta
  botao(x, y) {
    const e = Co().estado(), t = e ? e.t : 'Entrar ou criar conta', w = u.tw(t) + (e ? 34 : 25);
    if (u.btn(x, y, w, 17, t, { icon: 'key', left: 1, tip: e ? e.d || 'Seus jogos aparecem em todo aparelho em que você entrar nesta conta' : 'Para continuar no celular o que você começou aqui' })) abre();
    if (e) u.rect(x + w - 11, y + 6, 5, 5, e.c);
  },
  // celular: o ponto colorido por cima de um botão comum
  ponto(x, y, w, h) { const e = Co().estado(); if (e) u.rect(x + w - 13, y + Math.floor(h / 2) - 2, 5, 5, e.c); },
  // uma linha: o ponto e o que está acontecendo. Devolve a altura
  linha(x, y, w) { const e = Co().estado(); if (!e) return 0; u.rect(x, y + 2, 5, 5, e.c); return u.wrap(e.t, x + 9, y, w - 9, e.ok ? C.ink2 : e.c === C.mute ? C.ink2 : e.c); },
  // enquanto a conta é conferida, ao abrir o jogo. Devolve true se a pessoa não quis esperar
  esperando(titulo, fecha) { let r = false; if (janela(titulo, [situacao(), texto('Se você jogou em outro aparelho, o que há de novo já aparece aqui.', C.ink2), botoes({ n: 'Abrir sem esperar', fn: () => { r = true; } }, { n: 'Voltar', fn: fecha })])) fecha(); return r; },
};

// ------------------------------------------------------------ a mesma aventura, em dois aparelhos
// O jogo ficou aberto aqui e a pessoa seguiu jogando em outro lugar. Nada se perde: o caminho que ela não escolher vai para os Guardados
const OU = { mouse: 'free', overlay: true, janela: true, quieta: true };
G.SC.outro = OU;
let lido = null, meta = null, saindo = false;
OU.enter = function () { lido = null; saindo = false; u.resetScroll('conta'); G.A.sfx('item'); };
OU.update = function () {};
const quando = (at) => { const d = new Date(at), n = (v) => String(v).padStart(2, '0'), h = n(d.getHours()) + ':' + n(d.getMinutes()), dia = (q) => new Date(q).toDateString() === d.toDateString(); return dia(Date.now()) ? 'hoje às ' + h : dia(Date.now() - 864e5) ? 'ontem às ' + h : 'em ' + n(d.getDate()) + '/' + n(d.getMonth() + 1) + ' às ' + h; };
const cartao = (t, m, sub, forte) => ({ h: () => 45, d: (x, y, w) => {
  u.rect(x, y, w, 40, forte ? '#8f6c3a' : C.insetEdge); u.rect(x + 1, y + 1, w - 2, 38, C.inset);
  u.img(G.R.Chars.one(m.look ? G.S.Look.clean(m.look, m.cls) : G.LOOKS[m.cls] || G.LOOKS.guerreiro), 0, 0, 16, 24, x + 9, y + 8, 1);
  u.text(u.fit(t, w - 90), x + 34, y + 5, forte ? C.gold2 : C.ink); u.text('nível ' + m.lvl, x + w - 8, y + 5, C.blue, { align: 'right' }); u.text(u.fit(m.place || '', w - 42), x + 34, y + 16, C.ink2); u.text(u.fit(sub, w - 42), x + 34, y + 27, C.mute);
} });
OU.draw = function () {
  const L = Co(), o = L.outro; if (saindo) return; if (!o) { G.scene.pop(); return; } // resolveu-se sozinho
  if (lido !== o.d) { lido = o.d; meta = o.d.meta && o.d.meta.cls ? o.d.meta : (G.S.Save.read(o.k) || {}).meta; if (!meta) { G.scene.pop(); return; } }
  const s = G.st, m = G.D.MAPS[s.world.map], la = L.onde(o.ap, 'em'), aqui = { cls: s.hero.cls, g: s.hero.g, look: s.hero.look, lvl: s.hero.lvl, place: m ? m.name : '' }, h = (t) => Math.floor(t / 3600) + 'h' + String(Math.floor((t % 3600) / 60)).padStart(2, '0') + ' de jogo';
  janela('A aventura continuou ' + la, [
    texto('Você seguiu com ' + s.hero.name + ' ' + la + ' enquanto o jogo estava aberto aqui. De onde quer continuar?'),
    cartao(la[0].toUpperCase() + la.slice(1), meta, 'salvo ' + quando(o.d.at) + ' · ' + h(meta.time || 0), true), cartao('Nesta tela', aqui, h(s.time)),
    texto('O outro caminho não se perde: fica nos Guardados, no fim da lista de Continuar.', C.ink2),
    botoes({ n: 'Continuar de lá', ic: 'up', forte: true, fn: () => { saindo = true; G.Render.startTrans('fade', 0.6, () => { if (L.vai()) { G.scene.replace(G.SC.explore); return; } saindo = false; G.notify('Não consegui abrir. Tente de novo.', C.bad); }); } },
      { n: 'Ficar nesta tela', fn: () => { if (L.fica()) { G.scene.pop(); G.notify('O outro caminho ficou nos Guardados.', '#5fd3c7', 'save'); } else G.notify('Este navegador está sem espaço para guardar os dois. Apague um guardado antigo.', C.bad); } }),
  ], { semFechar: true });
};
} // fim do escopo

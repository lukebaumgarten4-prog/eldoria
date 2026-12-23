// =====================================================================
//  ELDORIA · celular — reconhece o aparelho e troca o teclado e o mouse
//  pelo dedo: direcional, botões de ação, tocar no chão para andar,
//  arrastar para rolar, segurar para ler, barra de digitar, vibração,
//  tela cheia e tela sempre acesa.
//  No computador nada daqui entra em ação.
//  Todas as medidas de posição estão em pontos da interface (UI).
// =====================================================================
const Cel = (() => {
  const doc = document, nav = navigator, ms = () => performance.now();
  const mq = (q) => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const cfg = () => G.settings || {};
  // celular ou tablet: o dedo é o jeito principal de apontar. Num computador com tela de toque o mouse manda, até a pessoa usar o dedo
  const aparelho = () => (nav.maxTouchPoints > 0 || 'ontouchstart' in window) && (mq('(pointer: coarse)') || /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent || ''));
  const C = {
    on: false,       // controles e telas de celular em uso
    botoes: [],      // botões da exploração desenhados no último quadro: { k, x, y, w, h, tecla | fn, solta }
    zona: null,      // onde o direcional pode nascer: { x, y, w, h, cx, cy, r }
    diretos: [],     // o que só funciona dentro do próprio toque (abrir o teclado, tela cheia): { x, y, w, h, fn }
    quer: null,      // pedido de um botão da exploração, atendido quando o herói terminar o passo
    segura: false,   // o dedo está parado há um tempo: mostra a explicação do que estiver embaixo dele
    dica: false,     // apareceu uma explicação durante este toque
    dt: 0.016,
    get joy() { return joy; },          // o dedo que está no direcional
    get dedo() { return !!ui; },        // há um dedo na tela, fora do direcional e dos botões
    get arrasta() { return !!rolo; },   // ele está arrastando
  };
  let janela = '', usouDedo = false, semTeclado = false, teclou = -1e9, pBotoes = [], pZona = null, pDiretos = [];
  const dedos = new Map(); // cada dedo na tela: 'ui' | 'joy' | o botão que ele aperta | null (ignorado)
  let ui = null, joy = null, pisca = -1, rolo = null, inercia = null;

  // ------------------------------------------------------------ que controles usar
  function decide(escolheu) {
    const m = cfg().controle; if (m !== 'teclas' || escolheu) semTeclado = false;
    const v = m === 'toque' || (m === 'teclas' ? semTeclado : aparelho() || usouDedo);
    if (v === C.on) return false;
    G.TextField.larga(); C.on = v; larga(); G.Input.larga();
    doc.body.classList.toggle('toque', v);
    if (G.Render.cv) { G.applyMouse && G.applyMouse(); G.Render.resize(); }
    G.emit('toque', v);
    return true;
  }
  // computador com tela de toque: mexeu no teclado ou no mouse, volta a versão de computador
  function volta() {
    if (C.on && semTeclado) { semTeclado = false; return decide(); } // o teclado do celular apareceu
    if (!C.on || !usouDedo || cfg().controle === 'toque' || aparelho()) return false; usouDedo = false; return decide();
  }
  // escolheu "Teclado" num celular sem teclado nem mouse em uso: as letras ficam minúsculas, então o primeiro toque traz o toque de volta
  function socorro() { if (!aparelho() || ms() - teclou < 60000) return false; semTeclado = true; decide(); G.notify('Nenhum teclado em uso: os controles de toque voltaram.', '#fee761'); return true; }

  // ------------------------------------------------------------ escala
  // W e H em pixels de verdade. Devolve quantos deles tem um ponto da interface (K), um do mundo (S)
  // e o divisor comum (m): a tela é desenhada m vezes menor e o navegador amplia sem borrar, o que poupa muito o aparelho
  const mdc = (a, b) => (b ? mdc(b, a % b) : a);
  let medida = null;
  function escala(W, H, dpr) {
    medida = [W, H, dpr];
    const menor = Math.min(W, H), css = menor / dpr, piso = W > H ? 198 : 210;
    let K = Math.max(1, Math.round(clamp(css / 250, 1.25, 2.1) * dpr) + (cfg().tam | 0));
    while (K > 1 && menor / K < piso) K--;
    const ideal = menor / 200; let S = 1, nota = 1e9; // perto de 12 casas no lado menor
    for (let s = Math.max(1, Math.floor(ideal * 0.8)); s <= Math.ceil(ideal * 1.2); s++) { const n = Math.abs(s - ideal) / ideal + (mdc(K, s) > 1 || K === 1 ? 0 : 0.25); if (n < nota) { nota = n; S = s; } }
    return { K, S, m: mdc(K, S) };
  }
  // tamanhos que fazem diferença neste aparelho: [ajuste, pontos por ponto da interface]
  function tamanhos() {
    const S = cfg(), era = S.tam, l = []; if (!medida) return l;
    for (const v of [0, -1, 1]) { S.tam = v; const k = escala(...medida).K; if (!l.some((q) => q[1] === k)) l.push([v, k]); }
    S.tam = era; return l.sort((a, b) => a[1] - b[1]);
  }
  // em pé, a parte de baixo da tela é um painel só para os controles, como num videogame portátil
  const painel = () => { const u = G.UI; return C.on && u.H > u.W ? clamp(Math.round(u.H * 0.34), 132, 178) : 0; };

  // ------------------------------------------------------------ dedos
  const dentro = (q, x, y, f) => x >= q.x - f && y >= q.y - f && x < q.x + q.w + f && y < q.y + q.h + f;
  function acha(l, x, y, f) { // com folga em volta; entre dois vizinhos ganha o de centro mais próximo
    let b = null, bd = 1e9;
    for (const q of l) if (dentro(q, x, y, f)) { const d = Math.hypot(x - q.x - q.w / 2, y - q.y - q.h / 2); if (d < bd) { bd = d; b = q; } }
    return b;
  }
  const poe = (x, y) => { const k = G.UI.k; G.Input.mx = x * k; G.Input.my = y * k; };
  const tira = () => { G.Input.mx = G.Input.my = -1e6; };
  function desce(id, x, y, cx, cy) {
    G.A && G.A.unlock(); acende(); inercia = null;
    if (G.TextField.id) { dedos.set(id, null); G.TextField.larga(); return; } // tocar fora da barra de digitar termina a digitação
    const b = acha(C.botoes, x, y, 4);
    if (b) { // botões da exploração valem na hora em que o dedo encosta
      dedos.set(id, b); vibra(8);
      if (b.tecla) G.Input.down[b.tecla] = true; else if (!b.solta) b.fn();
      return;
    }
    const z = C.zona;
    if (z && !joy && dentro(z, x, y, 0)) {
      const perto = Math.hypot(x - z.cx, y - z.cy) <= z.r * 1.35;
      joy = { id, r: z.r, cx: perto ? z.cx : x, cy: perto ? z.cy : y, x, y, x0: x, y0: y, dir: -1, t: ms(), z, perto, mexeu: false };
      dedos.set(id, 'joy'); puxa(); return;
    }
    if (ui) { dedos.set(id, null); return; }
    ui = { id, x0: x, y0: y, x, y, cx, cy, yq: y, t: ms(), andou: false, longo: false };
    dedos.set(id, 'ui'); C.dica = false; poe(x, y); G.Input.mdown = true;
  }
  function vai(id, x, y, cx, cy) {
    const q = dedos.get(id);
    if (q === 'joy') { joy.x = x; joy.y = y; puxa(); return; }
    if (q !== 'ui') return;
    ui.x = x; ui.y = y;
    if (ui.longo) { poe(x, y); return; }
    if (!ui.andou && Math.hypot(cx - ui.cx, cy - ui.cy) > 9) { ui.andou = true; rolo = { dono: null, x: ui.x0, y: ui.y0, dy: 0, v: 0 }; G.Input.mdown = false; tira(); }
    if (ui.andou) { rolo.dy += y - ui.yq; ui.yq = y; }
  }
  function sobe(id, cancelado) {
    const q = dedos.get(id); dedos.delete(id);
    G.A && G.A.unlock();
    if (q === 'joy') {
      const j = joy; joy = null; if (cancelado) return;
      if (j.dir >= 0 && ms() - j.t < 130) pisca = j.dir;
      else if (!j.perto && !j.mexeu && ms() - j.t < 300) toca(j.x0, j.y0); // toque rápido longe do direcional: vale como toque no chão
      return;
    }
    if (q === 'ui') {
      const u = ui; ui = null; G.Input.mdown = false; C.segura = false;
      if (u.andou) { if (rolo && rolo.dono != null && Math.abs(rolo.v) > 50) inercia = { dono: rolo.dono, v: rolo.v }; rolo = null; }
      if (cancelado || u.andou || (u.longo && C.dica)) { tira(); return; }
      toca(u.x0, u.y0); return;
    }
    if (q && q.solta && !cancelado) q.fn();
  }
  // um toque na interface: vira um clique no quadro seguinte
  function toca(x, y) {
    const I = G.Input, d = I.direto && dentro(I.direto, x, y, 0) ? I.direto : C.diretos.slice().reverse().find((q) => dentro(q, x, y, 0));
    if (d) { tira(); vibra(8); d.fn(); return; }
    const k = G.UI.k;
    if (I.mpress) I.pq.push({ x: x * k, y: y * k }); else { poe(x, y); I.mpress = true; }
  }
  function larga() { dedos.clear(); ui = joy = rolo = inercia = null; pisca = -1; C.segura = false; C.quer = null; C.botoes = []; C.zona = null; C.diretos = []; }

  // ------------------------------------------------------------ direcional
  // quatro direções. Perto da diagonal a direção atual tem preferência, para o herói não ficar tremendo entre duas
  function puxa() {
    const j = joy; let dx = j.x - j.cx, dy = j.y - j.cy; const m = Math.hypot(dx, dy);
    if (m > j.r * 1.15) { // a base acompanha o dedo que passou da borda
      const f = 1 - (j.r * 1.15) / m, z = j.z;
      j.cx = clamp(j.cx + dx * f, z.x + 8, z.x + z.w - 8); j.cy = clamp(j.cy + dy * f, z.y + 8, z.y + z.h - 8); dx = j.x - j.cx; dy = j.y - j.cy;
    }
    if (m < 6) { j.dir = -1; return; }
    j.mexeu = true;
    const hz = j.dir === 1 || j.dir === 2, vt = j.dir === 0 || j.dir === 3, a = Math.abs(dx), b = Math.abs(dy);
    const d = a > b * (hz ? 0.75 : vt ? 1.33 : 1) ? (dx > 0 ? 2 : 1) : (dy > 0 ? 0 : 3);
    if (d !== j.dir) { if (j.dir >= 0) vibra(5); j.dir = d; }
  }
  const direcao = () => (joy && joy.dir >= 0 ? joy.dir : pisca);

  // ------------------------------------------------------------ rolagem com o dedo
  // quanto a área (id) andou neste quadro; depois de soltar, ela desliza até parar
  function rola(id, x, y, w, h) {
    if (rolo) {
      if (rolo.dono == null && dentro({ x, y, w, h }, rolo.x, rolo.y, 0)) rolo.dono = id;
      if (rolo.dono !== id) return 0;
      const d = rolo.dy; rolo.dy = 0; rolo.v = rolo.v * 0.6 + (d / Math.max(0.008, C.dt)) * 0.4; return d;
    }
    if (!inercia || inercia.dono !== id) return 0;
    inercia.v *= Math.exp(-C.dt * 4.2); const d = inercia.v * C.dt;
    if (Math.abs(inercia.v) < 9) inercia = null;
    return d;
  }

  // ------------------------------------------------------------ a cada quadro
  function quadro(dt) {
    C.dt = dt;
    if (!C.on) return;
    if (ui && !ui.andou && !ui.longo && ms() - ui.t > 380) ui.longo = true;
    C.segura = !!(ui && ui.longo);
    pBotoes = []; pZona = null; pDiretos = [];
    const j = innerWidth + 'x' + innerHeight + '@' + (window.devicePixelRatio || 1);
    if (j !== janela && !G.TextField.id && ms() - tDigitou > 500) { janela = j; G.Render.resize(); } // com o teclado aberto o tamanho da janela não vale
    if (trava && trava.release && ms() - mexeu > 240000) trava.release().catch(() => {}); // ninguém tocou na tela por 4 minutos
  }
  // o que foi desenhado agora vale para os próximos toques
  function fimQuadro() {
    nq++; if (fila.length) montaTextos();
    if (!C.on) return;
    C.botoes = pBotoes; C.zona = pZona; C.diretos = pDiretos; pisca = -1;
    if (!ui && !G.Input.mpress) tira();
    if (joy && !pZona) { dedos.set(joy.id, null); joy = null; } // abriu uma conversa, um menu ou uma luta com o dedo no direcional
  }

  // ------------------------------------------------------------ vibração, tela acesa e tela cheia
  function vibra(n) { if (C.on && cfg().vibra !== false && nav.vibrate) try { nav.vibrate(n); } catch (e) {} }
  let trava = null, mexeu = 0, semTrava = false, tDigitou = -1e9;
  function acende() { // enquanto a pessoa joga, a tela não apaga sozinha
    mexeu = ms();
    if (!C.on || trava || semTrava || !nav.wakeLock || doc.hidden) return;
    trava = 1;
    nav.wakeLock.request('screen').then((k) => { trava = k; k.addEventListener('release', () => { trava = null; }); }).catch(() => { trava = null; semTrava = true; });
  }
  const cheia = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  const podeCheia = () => !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);
  const instalado = () => !!nav.standalone || mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)');
  function telaCheia() {
    try {
      const e = doc.documentElement;
      if (cheia()) { (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); return; }
      const p = (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' });
      if (p && p.catch) p.catch(() => G.notify('O navegador não deixou usar a tela cheia aqui.', '#c9b896'));
    } catch (e) { G.notify('O navegador não deixou usar a tela cheia aqui.', '#c9b896'); }
  }

  // ------------------------------------------------------------ barra de digitar
  // o teclado do celular cobre a metade de baixo da tela: o campo aparece no alto, com letras grandes e um botão para confirmar
  let barra = null;
  function campo(TF) {
    if (!barra) {
      barra = doc.createElement('form'); barra.id = 'digita'; barra.noValidate = true;
      const el = doc.createElement('input'), ok = doc.createElement('button'), no = doc.createElement('button');
      el.type = 'text'; el.autocomplete = 'off'; no.type = 'button'; ok.type = 'submit'; no.textContent = '✕'; no.className = 'nao'; no.setAttribute('aria-label', 'Cancelar');
      barra.append(el, ok, no); doc.body.appendChild(barra);
      TF.liga(el);
      barra.addEventListener('submit', (e) => { e.preventDefault(); TF.fim(true); });
      // o toque no botão não pode tirar o foco do campo antes da hora
      for (const [b, sim] of [[ok, true], [no, false]]) { b.addEventListener('mousedown', (e) => e.preventDefault()); b.addEventListener('touchend', (e) => { e.preventDefault(); TF.fim(sim); }); if (!sim) b.addEventListener('click', () => TF.fim(false)); }
      barra.el = el; barra.ok = ok;
    }
    const o = TF.o, frase = !!o.frase;
    barra.ok.textContent = o.ok || 'OK'; barra.el.placeholder = o.label || '';
    barra.el.setAttribute('enterkeyhint', frase ? 'send' : 'done'); barra.el.setAttribute('autocapitalize', frase ? 'sentences' : o.maiusc ? 'characters' : 'words'); barra.el.setAttribute('autocorrect', frase ? 'on' : 'off'); barra.el.spellcheck = frase;
    barra.style.display = 'flex';
    return barra.el;
  }
  function semCampo() { if (barra) { barra.style.display = 'none'; tDigitou = ms(); } }

  // ------------------------------------------------------------ textos prontos
  // desenhar letra por letra pesa: num celular fraco, e na placa de vídeo de qualquer um (o inventário tem 1.500 letras). O texto que se repete por alguns quadros é montado uma vez só, já com a
  // sombra, numa folha à parte, e daí em diante é copiado inteiro. O que muda toda hora continua letra por letra
  const AF = 13, prontos = new Map(), vistos = new Map(); let LF = 512, folhaT = null, lx = 0, ly = 0, nq = 0, fila = [];
  function limpaTextos() { prontos.clear(); vistos.clear(); fila = []; lx = ly = 0; if (folhaT) folhaT.x.clearRect(0, 0, LF, LF); }
  function texto(ctx, s, X, Y, col, sombra, k, align) {
    const F = G.Font, chave = col + sombra + s, p = prontos.get(chave);
    if (p) {
      if (align === 'center') X -= Math.round((p.w * k) / 2); else if (align === 'right') X -= p.w * k;
      ctx.drawImage(folhaT.c, p.x, p.y, p.w + 1, AF - 1, X, Y, (p.w + 1) * k, (AF - 1) * k); return (p.w + 1) * k;
    }
    const v = vistos.get(chave);
    if (!v || nq - v.q > 2) { if (vistos.size > 900) vistos.clear(); vistos.set(chave, { q: nq, n: 0 }); } else if (v.q !== nq) { v.q = nq; if (++v.n === 3) fila.push([chave, s, col, sombra]); }
    F.draw(ctx, s, X + k, Y + k, sombra, k, align); return F.draw(ctx, s, X, Y, col, k, align);
  }
  // a folha só muda no fim do quadro, de uma vez
  function montaTextos() {
    const F = G.Font; if (!folhaT) { LF = C.on ? 512 : 1024; folhaT = G.R.mkCanvas(LF, LF); } // no computador cabem mais textos na tela
    for (const [chave, s, col, sombra] of fila) {
      const w = F.width(s); if (!w || w + 1 > LF) continue;
      if (lx + w + 1 > LF) { lx = 0; ly += AF; }
      if (ly + AF > LF) { limpaTextos(); return; } // cheia: começa de novo com o que ainda estiver na tela
      F.draw(folhaT.x, s, lx + 1, ly + 1, sombra, 1); F.draw(folhaT.x, s, lx, ly, col, 1);
      prontos.set(chave, { x: lx, y: ly, w }); lx += w + 2;
    }
    fila = [];
  }
  G.R.aoPerder && G.R.aoPerder(() => { folhaT = null; limpaTextos(); });

  // ------------------------------------------------------------ ligação com a página
  function liga() {
    const cv = doc.getElementById('game');
    const p = (t) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width / G.UI.k; return [(t.clientX - r.left) * k, (t.clientY - r.top) * k, t.clientX, t.clientY]; };
    const op = { passive: false };
    cv.addEventListener('touchstart', (e) => {
      if (!C.on) { if (cfg().controle === 'teclas') { if (socorro()) e.preventDefault(); return; } usouDedo = true; decide(); }
      e.preventDefault();
      for (const t of e.changedTouches) desce(t.identifier, ...p(t));
    }, op);
    cv.addEventListener('touchmove', (e) => { if (!C.on) return; e.preventDefault(); for (const t of e.changedTouches) vai(t.identifier, ...p(t)); }, op);
    cv.addEventListener('touchend', (e) => { if (!C.on) return; e.preventDefault(); for (const t of e.changedTouches) sobe(t.identifier, false); }, op);
    cv.addEventListener('touchcancel', (e) => { if (!C.on) return; for (const t of e.changedTouches) sobe(t.identifier, true); }, op);
    // a versão de celular aberta no computador (pelas configurações) aceita o mouse como se fosse um dedo
    C.mouse = (tipo, e) => { if (tipo === 'desce') desce('m', ...p(e)); else if (tipo === 'vai') { if (dedos.has('m')) vai('m', ...p(e)); } else if (dedos.has('m')) sobe('m', false); };
    // sem lupa, zoom nem menu de seleção por cima do jogo
    for (const n of ['gesturestart', 'gesturechange', 'dblclick']) doc.addEventListener(n, (e) => { if (C.on) e.preventDefault(); }, op);
    addEventListener('blur', () => { if (C.on) larga(); });
    addEventListener('keydown', (e) => { if (e.code && !G.TextField.id) teclou = ms(); }, true);
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') teclou = ms(); }, { passive: true });
    try { const m = matchMedia('(pointer: coarse)'); m.addEventListener && m.addEventListener('change', () => decide()); } catch (e) {}
    decide();
  }

  return Object.assign(C, {
    aparelho, decide, volta, escala, tamanhos, painel, comToque: () => nav.maxTouchPoints > 0, liga, larga, quadro, fimQuadro, rola, direcao, vibra, acende, cheia, podeCheia, instalado, telaCheia, campo, semCampo, texto,
    preso: (k) => { for (const q of dedos.values()) if (q && q.k === k) return true; return false; },
    poeBotao: (b) => { if (!G.UI.atras) pBotoes.push(b); }, poeZona: (z) => { if (!G.UI.atras) pZona = z; }, poeDireto: (d) => { if (!G.UI.atras) pDiretos.push(d); },
  });
})();
G.Cel = Cel;

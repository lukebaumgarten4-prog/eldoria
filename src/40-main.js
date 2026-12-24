// =====================================================================
//  ELDORIA · inicialização, laço principal, pilha de cenas, avisos
// =====================================================================
(() => {
  // ---------- configurações ----------
  const SKEY = 'eldoria.settings';
  G.settings = { music: 0.55, sfx: 0.7, lockMouse: true, autoComp: true, textSpeed: 1, battleSpeed: 1, controle: 'auto', tam: 0, vibra: true, eco: false };
  try { const s = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (s) Object.assign(G.settings, s); } catch (e) {}
  G.saveSettings = () => { try { localStorage.setItem(SKEY, JSON.stringify(G.settings)); } catch (e) {} G.A && G.A.applyVol(); };

  // ---------- pilha de cenas ----------
  const stack = [];
  G.scene = {
    get top() { return stack[stack.length - 1]; },
    get stack() { return stack; },
    push(sc, arg) {
      const prev = stack[stack.length - 1]; if (prev && prev.pause) prev.pause();
      stack.push(sc); tDesenho = -1e9;
      try { sc.enter && sc.enter(arg); } catch (e) { showErr(e); const i = stack.lastIndexOf(sc); if (i > 0) { fecha(sc); stack.length = i; } } // uma tela que não abre sai da frente
      G.Input.flush(); applyMouse();
    },
    pop(val) {
      if (stack.length < 2) return null; // fechar a última tela deixaria tudo preto e sem resposta
      const sc = stack.pop(); tDesenho = -1e9; fecha(sc); const top = stack[stack.length - 1]; if (top.resume) top.resume(val); G.Input.flush(); applyMouse(); return sc;
    },
    replace(sc, arg) {
      while (stack.length) fecha(stack.pop());
      G.Kit.fecha(); tDesenho = -1e9;
      stack.push(sc);
      try { sc.enter && sc.enter(arg); } catch (e) {
        showErr(e); stack.length = 0; stack.push(G.SC.title);
        if (sc !== G.SC.title) { etapa(() => G.SC.title.enter && G.SC.title.enter()); G.notify('Essa parte do jogo não abriu. Escolha Continuar para voltar à sua aventura.', '#fee761'); }
      }
      G.Input.flush(); applyMouse();
    },
    has(sc) { return stack.includes(sc); },
  };
  const fecha = (sc) => { try { sc.exit && sc.exit(); } catch (e) { showErr(e); } };
  function applyMouse() { const t = stack[stack.length - 1]; G.Input.setMode(t && t.mouse === 'locked' ? 'locked' : 'free'); }
  G.applyMouse = applyMouse;

  // ---------- avisos (toasts) ----------
  const toasts = [];
  G.notify = (txt, col, icon) => { toasts.push({ txt, col: col || '#f4ecd8', icon, t: 0, life: 3.2 + Math.min(2.5, txt.length / 40), tela: G.scene.stack.some((s) => s.janela) }); if (toasts.length > 7) toasts.shift(); };
  let saveIconT = 0;
  G.showSaveIcon = () => { saveIconT = 1.6; };
  // celular: no alto da tela, longe dos controles; nos menus, um por vez, por cima do título e só os que nasceram ali (os da
  // aventura esperam o menu fechar). Textos longos quebram em linhas; o que não couber espera a vez
  function avisosCel(dt) {
    const U = G.UI, jogo = G.scene.has(G.SC.explore) && !G.scene.stack.some((s) => s.janela), deitado = jogo && U.W > U.H, canto = deitado && G.scene.has(G.SC.battle), chao = deitado && G.scene.top === G.SC.explore, larg = Math.min(U.W - (chao ? 240 : jogo ? 16 : 84), 300), teto = !jogo ? 1 : G.scene.has(G.SC.battle) ? 36 : chao ? 62 : 96, espera = !jogo && G.scene.has(G.SC.explore), l = [];
    let alt = 0;
    for (const t of toasts) { if (espera && !t.tela) continue; if (t.larg !== larg) { t.larg = larg; t.q = G.Font.wrap(t.txt, larg - (t.icon ? 26 : 12)); } const q = t.q, h = q.length * 11 + 7; if (l.length && alt + h > teto) break; l.push({ t, q }); alt += h; }
    // com o celular deitado o alto está ocupado: na luta os avisos vão para o canto livre; andando, para baixo, entre o direcional e os botões
    let y = canto ? 4 : chao ? U.H - 4 - alt : jogo ? (G.scene.has(G.SC.battle) ? 44 : 48) : 4;
    for (const { t, q } of l) {
      t.t += dt;
      const a = t.t < 0.2 ? t.t / 0.2 : t.t > t.life - 0.4 ? Math.max(0, (t.life - t.t) / 0.4) : 1, w = Math.max(...q.map((s) => U.tw(s))) + (t.icon ? 26 : 12), h = q.length * 11 + 5, x = canto ? U.W - w - 4 - (G.st && G.st.online ? 44 : 0) : Math.round((U.W - w) / 2) - (chao ? 8 : 0);
      U.alpha(a * 0.93, () => { U.rect(x, y, w, h, '#120d1a'); U.rect(x, y + h - 1, w, 1, t.col); });
      U.alpha(a, () => { if (t.icon && G.Icons.has(t.icon)) G.Icons.draw(t.icon, x + 5, y + Math.floor((h - 12) / 2)); q.forEach((s, i) => U.text(s, x + (t.icon ? 21 : 6), y + 3 + i * 11, t.col)); });
      y += h + 2;
    }
    for (let i = toasts.length - 1; i >= 0; i--) if (toasts[i].t > toasts[i].life) toasts.splice(i, 1);
    if (saveIconT > 0) { saveIconT -= dt; if (G.scene.top === G.SC.explore) { const yy = G.SC.explore.fundoCel - 17; U.alpha(clamp(saveIconT * 2, 0, 1) * 0.8, () => U.rect(U.W - 48, yy, 44, 14, '#120d1a')); U.alpha(clamp(saveIconT * 2, 0, 1), () => { G.Icons.draw('save', U.W - 18, yy + 1); U.text('Salvo', U.W - 21, yy + 3, '#c9b896', { align: 'right' }); }); } }
  }
  function drawToasts(dt) {
    const U = G.UI;
    if (U.toque) { avisosCel(dt); return; }
    // na exploração os avisos sobem a partir de baixo (acima da caixa de diálogo, se aberta)
    const top = stack[stack.length - 1], exploring = top === G.SC.explore || (top === G.SC.dialog && G.scene.has(G.SC.explore));
    const inBattle = G.scene.has(G.SC.battle);
    // no máximo 4 avisos ao mesmo tempo; os outros esperam a vez
    const vis = toasts.slice(0, 4);
    const bottom = exploring ? (top === G.SC.dialog ? top.topo() - 19 : U.H - 36) : U.H - 46;
    const lado = top === G.SC.explore ? G.On.larguraConversa() : 0;
    let y = inBattle && !exploring ? 46 : bottom - (vis.length - 1) * 18;
    for (const t of vis) {
      t.t += dt;
      const a = t.t < 0.25 ? t.t / 0.25 : t.t > t.life - 0.4 ? Math.max(0, (t.life - t.t) / 0.4) : 1;
      const w = Math.min(U.W - 20, U.tw(t.txt) + (t.icon ? 24 : 12));
      const x = Math.min(Math.max(Math.round(U.W / 2 - w / 2), lado), Math.max(4, U.W - w - 4));
      U.alpha(a * 0.92, () => { U.rect(x, y, w, 15, '#120d1a'); U.rect(x, y + 14, w, 1, t.col); });
      U.alpha(a, () => { if (t.icon && G.Icons.has(t.icon)) G.Icons.draw(t.icon, x + 4, y + 1); U.text(t.txt, x + (t.icon ? 19 : 6), y + 3, t.col); });
      y += 18;
    }
    for (let i = toasts.length - 1; i >= 0; i--) if (toasts[i].t > toasts[i].life) toasts.splice(i, 1);
    if (saveIconT > 0 && !exploring) saveIconT = Math.min(saveIconT, 0.01);
    if (saveIconT > 0) { saveIconT -= dt; U.alpha(Math.min(1, saveIconT * 2), () => { G.Icons.draw('save', U.W - 18, U.H - 32); U.text('Salvo', U.W - 22, U.H - 29, '#c9b896', { align: 'right' }); }); }
  }

  // ---------- erros ----------
  // Um defeito isolado vai para o diário, neste navegador, e o jogo segue. Se ele se repete quadro após quadro, quem resolve é o
  // vigia, mais abaixo. 'leve': só um desenho falhou, dá para continuar jogando.
  const DIARIO = 'eldoria.diario';
  let grave = false, leve = false, noQuadro = false, ultimo = '', diario = [];
  try { diario = JSON.parse(localStorage.getItem(DIARIO) || '[]'); } catch (e) {}
  if (!Array.isArray(diario)) diario = [];
  function showErr(e, soDesenho) {
    if (noQuadro) { if (soDesenho) leve = true; else grave = true; }
    const m = String(e), p = String((e && e.stack) || ''), t = (p.includes(m) ? p : m + '\n' + p).split('\n').slice(0, 4).join('\n').trim();
    if (t === ultimo) return; // o mesmo defeito de novo: um registro basta
    ultimo = t; console.error(e);
    diario = diario.concat({ em: new Date().toISOString(), v: String(G.BUILD || '').slice(0, 8), tela: stack.map((c) => Object.keys(G.SC).find((k) => G.SC[k] === c)).join(' > '), mapa: G.st && G.st.world ? G.st.world.map : '', cel: !!(G.Cel && G.Cel.on), t }).slice(-6);
    try { localStorage.setItem(DIARIO, JSON.stringify(diario)); } catch (x) {}
    const b = document.getElementById('err'); if (b) { b.textContent = (b.textContent + t + '\n').slice(-3000); if (!G.pronto) b.style.display = 'block'; }
  }
  G.showErr = showErr;
  const etapa = (f) => { try { f(); } catch (e) { showErr(e); } };

  // ---------- laço ----------
  // cada etapa é protegida sozinha: um erro no jogo não impede a tela de ser desenhada, nem um erro no desenho segura a transição
  let last = performance.now(), tDesenho = -1e9, semDesenho = 0; // semDesenho: o tempo de jogo que passou desde o último desenho
  G.time = 0;
  // computador, num menu, com o mouse e o teclado parados: nada muda na tela. Dez desenhos por segundo bastam, em vez de sessenta, e a placa
  // de vídeo descansa. No online o mundo atrás do menu continua vivo e pede vinte
  function sossego(a) {
    const t = stack[stack.length - 1], I = G.Input;
    if (G.Cel.on || !t || !t.quieta || a - tDesenho > (G.st && G.st.online ? 45 : 95) || a - tEntrada < 300 || toasts.length || G.Render.trans || G.TextField.id) return false;
    if (I.mdown || I.mpress || I.rpress || I.wheel || I.pq.length) return false;
    for (const k in I.down) if (I.down[k]) return false;
    return true;
  }
  function frame(now) {
    requestAnimationFrame(frame); tQuadro = performance.now(); if (parou) acordou();
    if (now < last) last = now; // o relógio do aparelho pode voltar um pouco ao acordar
    if (G.Cel.on && now - last < (G.settings.eco ? 30 : 10)) return; // celular: telas de 120 Hz desenham 60 quadros por segundo; poupando bateria, 30
    const vao = now - last, dt = Math.min(0.05, vao / 1000);
    last = now;
    if (Soc.aberto) { G.Input.flush(); if (Soc.motivo === 'video' && insiste(3000) && !semImagem()) Soc.fecha(); return; } // a imagem voltou: o painel sai da frente sozinho
    G.time += dt; G.quadro = performance.now();
    noQuadro = true; grave = leve = false;
    etapa(() => confereDesenhos(vao));
    etapa(() => joga(dt));
    etapa(() => G.Render.updTrans(dt));
    const calmo = sossego(G.quadro), d = (semDesenho += dt);
    if (!calmo) { semDesenho = 0; tDesenho = G.quadro; etapa(() => desenha(d)); }
    noQuadro = false;
    G.Input.flush(); if (!calmo) etapa(G.Cel.fimQuadro);
    vigia(vao);
  }
  function joga(dt) {
    const top = stack[stack.length - 1];
    if (top && top.mouse === 'locked' && G.Input.mode !== 'locked') applyMouse();
    etapa(() => G.Cel.quadro(dt));
    G.UI.begin();
    if (top && top.update) top.update(dt);
    // a mesma aventura seguiu em outro aparelho: pergunta assim que der para parar
    if (G.S.Conta.outro && !G.Render.trans && !G.Kit.aberta() && !G.TextField.id && (top === G.SC.menu || (top === G.SC.explore && top.livre())) && G.scene.top === top) { guarda(); if (G.S.Conta.outro) G.scene.push(G.SC.outro); }
    if (G.st && G.scene.top !== G.SC.title) G.st.time += dt;
    if (G.time - tGuarda > 60 || G.time < tGuarda) { if (top === G.SC.explore || top === G.SC.menu) guarda(); else if (G.time < tGuarda) tGuarda = G.time; }
  }
  function desenha(dt) {
    // da última cena opaca até o topo
    let i = stack.length - 1;
    while (i > 0 && stack[i].overlay && !(G.Cel.on && stack[i].cobre)) i--; // no celular os menus tomam a tela toda: não precisa desenhar o que está atrás
    G.Render.ctx.fillStyle = '#0f0b14'; G.Render.ctx.fillRect(0, 0, G.Render.W, G.Render.H);
    const topo = stack[stack.length - 1], T = !G.Cel.on && topo && topo.tampa ? topo.tampa().map((v) => v * G.UI.k) : null; G.Render.tampa = T;
    const folha = G.Kit.aberta();
    for (let j = Math.max(0, i); j < stack.length; j++) { const c = stack[j]; G.UI.fundo(j < stack.length - 1 || !!folha); G.cena = c; if (c.draw) etapa(() => c.draw(dt, j === stack.length - 1)); }
    G.UI.fundo(false);
    if (folha) etapa(G.Kit.desenhaFolha);
    etapa(() => drawToasts(dt));
    G.Render.drawTrans();
    G.UI.end();
  }

  // ---------- desenhos apagados pelo aparelho ----------
  // Ler um desenho de volta faz a placa de vídeo parar tudo por um instante. Por isso as conferências esperam uma hora em que ninguém
  // repara: a pessoa parada há um tempo, ou a página que acabou de voltar a aparecer
  let tEntrada = 0;
  for (const ev of ['keydown', 'keyup', 'mousemove', 'mousedown', 'wheel', 'touchstart', 'touchmove', 'touchend', 'resize']) addEventListener(ev, () => { tEntrada = performance.now(); }, { capture: true, passive: true });
  const calma = (ms) => { const t = stack[stack.length - 1], S = G.SC; return performance.now() - tEntrada > ms && !(t === S.explore && t.andando()) && !(t === S.battle && !t.parada()); };
  // os navegadores que avisam já marcaram a perda (01-gfx), e ler um desenho enquanto a placa reinicia deixaria a página parada.
  // Nos outros as provas são conferidas de tempos em tempos, quando a página volta a aparecer e depois de um tempo parada
  const avisa = 'oncontextlost' in document.createElement('canvas');
  let tProva = 0, tRefeito = 0, voltou = false, semSorte = 0; // semSorte: quantas vezes seguidas refazer não adiantou
  function confereDesenhos(vao) {
    const P = G.R.perda, a = performance.now(), passou = a - tProva;
    if (!avisa && !P.houve && (voltou || vao > 1500 || passou > 7000 || (passou > 2500 && calma(700)))) { tProva = a; if (G.R.sumiu()) P.avisa(); }
    if (voltou) tBrilho = -1e9;
    voltou = false;
    if (G.R.refazDesenhos()) { tRefeito = a; tDesenho = -1e9; G.Render.resize(true); semSorte = !avisa && G.R.sumiu() ? semSorte + 1 : 0; }
  }
  // Depois de uma queda, o navegador tenta devolver as telas por uns segundos e desiste. Só então o jogo as refaz, até dar certo
  const semImagem = () => semSorte > 1 || [G.Render.ctx, G.Render.wx, G.Render.lx, G.Font.atlas.getContext('2d')].some(G.R.perdeu);
  let tInsiste = 0;
  function insiste(ms) { const a = performance.now(); if (a - tInsiste < ms) return false; tInsiste = a; G.R.perda.avisa(); etapa(() => confereDesenhos(0)); return true; }
  addEventListener('pageshow', () => { voltou = true; });
  // O sintoma, venha de onde vier: que parte da tela, e do mundo em volta do herói, não está escura (de 0 a 1), e se uma das provas
  // sumiu (os bonecos podem continuar visíveis sobre um chão apagado). Quem olha é uma cópia minúscula, nova a cada vez: ler sempre a
  // mesma faria o navegador deixar de usar a placa de vídeo
  function brilho() {
    const R = G.Render, c = document.createElement('canvas'), x = c.getContext('2d', G.R.MODO), h = R.mostrou === G.time && G.SC.explore.centro(), mundo = h && h[0] > 8 && h[1] > 8 && h[0] < R.vw - 8 && h[1] < R.vh - 8;
    if (!x) return null;
    const provas = G.R.perda.provas.map((f) => f()).filter(Boolean), L = 32 + 8 * Math.max(2, provas.length);
    c.width = L; c.height = 24; x.drawImage(R.cv, 0, 0, 32, 24); if (mundo) x.drawImage(R.wc, h[0] - 24, h[1] - 24, 48, 48, 32, 0, 16, 16);
    provas.forEach((q, i) => x.drawImage(...q, 32 + i * 8, 16, 8, 8));
    const d = x.getImageData(0, 0, L, 24).data, conta = (x0, y0, w, alt, vale) => { let n = 0; for (let j = y0; j < y0 + alt; j++) for (let i = x0; i < x0 + w; i++) if (vale((j * L + i) * 4)) n++; return n / (w * alt); }, claro = (k) => d[k] + d[k + 1] + d[k + 2] > 60;
    return [conta(0, 0, 32, 24, claro), mundo ? conta(32, 0, 16, 16, claro) : 1, provas.some((q, i) => !conta(32 + i * 8, 16, 8, 8, (k) => d[k + 3]))];
  }

  // ---------- vigia ----------
  // ninguém pode ficar preso numa tela preta: conta há quantos segundos algo está errado e age
  let ruim = 0, estranho = 0, vazio = 0, perdido = 0, preso = 0, escuro = 0, tRefez = -1e9, vezesRefez = 0, tOlha = 0, tBrilho = -1, semTela = false, avisosEscuro = 0;
  const zera = () => { ruim = estranho = vazio = perdido = preso = escuro = 0; };
  function vigia(vao) {
    const s = Math.min(vao, 1000) / 1000, t = stack[stack.length - 1], a = performance.now(), parada = !G.Render.trans;
    if (a - tOlha > 400) { tOlha = a; semTela = semImagem(); if (semTela) tRefeito = a; }
    ruim = grave ? ruim + s : Math.max(0, ruim - s * 2);
    estranho = grave || leve ? estranho + s : Math.max(0, estranho - s * 2);
    vazio = !t || (parada && t.vazio && t.vazio()) ? vazio + s : 0;
    perdido = semTela ? perdido + s : 0;
    preso = t && parada && t.presa && t.presa() ? preso + s : 0;
    if (parada && !document.hidden && !G.R.perda.cega && a - tRefeito > 4000 && (escuro ? a - tBrilho > 1000 : a - tBrilho > 45000 || (tBrilho < tEntrada && calma(3000)))) {
      tBrilho = a; let b = null; try { b = brilho(); } catch (e) {}
      escuro = b && (b[0] < 0.004 || b[1] < 0.03 || b[2]) ? escuro + 1 : 0;
      if (escuro === 2 || (escuro && b[2])) { showErr(new Error(b[2] ? 'desenhos apagados sem aviso' : 'tela escura: ' + b[0].toFixed(3) + ' e ' + b[1].toFixed(3))); G.R.perda.avisa(); } // escuro pode ser só um instante do jogo; uma prova apagada, não
    }
    if (estranho > 0.7 && a - tRefez > 20000 * 2 ** vezesRefez) { tRefez = a; vezesRefez++; G.R.perda.avisa(); } // primeiro, refazer todos os desenhos
    if (perdido > 3) insiste(2500);
    if (preso > 2.5) { preso = 0; etapa(t.solta); }
    if (ruim > 3) socorro('erro'); else if (vazio > 3) socorro('vazio'); else if (perdido > 8) socorro('video'); else if (escuro > 2 && avisosEscuro < 3) { avisosEscuro++; socorro('escuro'); }
  }

  // ---------- socorro ----------
  // Para quando nem refazer tudo resolve. É um painel da página, e não do canvas: aparece mesmo que o jogo não consiga desenhar nada
  const Soc = { aberto: false, motivo: '', vezes: 0, em: -1e9 }, el = (id) => document.getElementById(id);
  Soc.fecha = () => { Soc.aberto = G.parado = false; Soc.em = last = performance.now(); el('socorro').style.display = 'none'; zera(); semTela = false; applyMouse(); G.Render.cv.focus(); };
  const quando = (at) => { const d = new Date(at), n = (v) => String(v).padStart(2, '0'), h = n(d.getHours()) + ':' + n(d.getMinutes()); return d.toDateString() === new Date().toDateString() ? 'hoje às ' + h : 'em ' + n(d.getDate()) + '/' + n(d.getMonth() + 1) + ' às ' + h; };
  function socorro(motivo) {
    if (Soc.aberto) return;
    if (motivo !== 'erro') { showErr(new Error('socorro: ' + motivo)); if (motivo !== 'vazio') guarda(); }
    const a = performance.now(), S = G.S.Save, st = G.st, linha = !!(st && st.online), vaga = linha ? G.S.Online.slot : null, ult = linha ? null : S.latest(), d = linha ? vaga && G.S.Online.read(vaga) : ult && ult.data, l = [];
    Soc.vezes = a - Soc.em < 90000 ? Soc.vezes + 1 : 1; Soc.em = a; Soc.motivo = motivo; Soc.aberto = G.parado = true;
    G.Input.larga(); G.Cel.larga(); G.Input.setMode('free');
    const mundo = (o) => () => { G.On.sai(true); G.scene.replace(G.SC.online, Object.assign({ play: vaga }, o)); }, reserva = !linha && Soc.vezes > 1 && S.antes(), abre = (cidade, velho) => () => { if (!S.load(velho ? 'auto' : ult.slot, velho)) throw new Error('o salvamento não abriu'); if (cidade) Object.assign(G.st.world, G.SC.explore.refugio()); G.scene.replace(G.SC.explore); };
    if (motivo !== 'vazio') l.push(['Continuar daqui', () => {}]);
    if (linha && d) l.push(['Entrar de novo no mundo online', mundo()], [st.on && st.on.ab ? 'Acordar em ' + G.S.Online.casa().n : 'Acordar no Bastião da Fenda', mundo({ bastiao: 1 })]);
    if (!linha && d) l.push(['Voltar ao último salvamento', abre()], ['Acordar na última cidade', abre(true)]);
    if (reserva && d && reserva.at < d.at) l.push(['Abrir a cópia de ' + quando(reserva.at).replace(/^em /, ''), abre(false, true)]); // da segunda vez em diante: o salvamento pode ser o problema
    l.push(['Menu principal', () => { if (linha) { G.On.sai(true); G.On.fechaSaguao(); } G.scene.replace(G.SC.title); }]);
    el('soT').textContent = motivo === 'video' || motivo === 'escuro' ? 'A imagem do jogo sumiu' : 'O jogo travou aqui';
    el('soD').textContent = d ? 'Seu progresso está guardado. Último salvamento: ' + (d.meta.place || 'em viagem') + ', nível ' + d.meta.lvl + ', ' + quando(d.at) + '.' : st ? 'Esta aventura ainda não tinha sido salva.' : 'Escolha como seguir.';
    el('soP').textContent = solta ? '' : 'Se nada disso funcionar, feche o jogo e abra de novo. O que foi salvo não se perde.';
    const caixa = el('soB'); caixa.textContent = '';
    const botao = (n, forte, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; if (forte) b.className = 'forte'; b.addEventListener('click', () => { if (performance.now() - a > 400) fn(b); }); caixa.appendChild(b); return b; }; // um toque que já vinha não escolhe sem querer
    const destaque = Math.min(Soc.vezes - 1, l.length - 1);
    const bs = l.map(([n, fn], i) => botao(n, i === destaque, (b) => {
      try { G.Render.trans = null; G.inBattle = false; G.TextField.close(); G.Kit.fecha(); G.R.perda.avisa(); fn(); } catch (e) { showErr(e); b.disabled = true; el('soD').textContent = 'Esse caminho não abriu. Tente outro.'; return; }
      Soc.fecha();
    }));
    if (solta) botao('Recarregar a página', false, () => location.reload());
    botao('Copiar os detalhes do erro', false, (b) => {
      const txt = 'Eldoria ' + (G.BUILD || '') + ' · ' + motivo + '\n' + navigator.userAgent + '\n' + innerWidth + ' × ' + innerHeight + '\n' + diario.map((q) => [q.em, q.tela, q.mapa].join(' · ') + '\n' + q.t).join('\n\n'), mostra = () => { el('soP').textContent = txt; };
      try { navigator.clipboard.writeText(txt).then(() => { b.textContent = 'Copiado'; }, mostra); } catch (e) { mostra(); }
    });
    el('socorro').style.display = 'flex'; bs[destaque].focus();
  }

  // ---------- gravação silenciosa ----------
  // o navegador pode fechar uma aba escondida sem avisar, e um travamento não pode custar a aventura: o progresso da história é
  // gravado na saída e a cada minuto de exploração
  let tGuarda = 0;
  const daHistoria = () => G.st && !G.st.online && !G.inBattle && G.scene.has(G.SC.explore) && (G.SC.explore.livre() || G.scene.has(G.SC.menu));
  function guarda() { try { if (!Soc.aberto && ruim < 0.2 && daHistoria() && !G.D.MAPS[G.st.world.map].noSave) { G.S.Save.quieto(); tGuarda = G.time; } } catch (e) { console.warn('salvar', e); } }
  G.guarda = (s) => { if (G.time - tGuarda > s) guarda(); }; // ao fechar o menu: itens trocados e pontos gastos não esperam o próximo minuto
  // ao sair, o que ainda não foi para a conta vai na hora. O personagem online também é gravado: o celular pode fechar a página escondida sem avisar
  function despede() { guarda(); etapa(() => { if (G.st && G.st.online && !G.inBattle) G.S.Online.write(); G.S.Conta.envia(); }); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) despede(); else voltou = true; if (G.Cel.on) G.A.pausa(document.hidden); });
  addEventListener('pagehide', despede);

  // ---------- o navegador parou de pedir quadros ----------
  // Quando a placa de vídeo reinicia, o Firefox apaga a janela inteira e pode não pedir mais nenhum quadro: tudo fica escuro e parado até
  // alguma coisa mudar na moldura dele. Um relógio comum, que continua andando, percebe, grava o progresso e provoca essa mudança: troca o
  // título da aba e, para quando o jogo está dentro de outra página, faz um endereço aparecer por um instante no rodapé da janela
  const titulo = document.title;
  let tQuadro = 0, parou = 0, nElo = 0, jogando = false; // jogando: havia alguém com o jogo em uso quando tudo parou
  function acorda() {
    if (parou === 2) { if (document.hasFocus()) showErr(new Error('o navegador parou de pedir quadros')); guarda(); } // janela ao fundo: é só o navegador poupando energia
    document.title = document.title === titulo ? titulo + ' · voltando' : titulo;
    const antes = document.activeElement, preso = !!document.pointerLockElement; if (!document.hasFocus() || (G.TextField.id && parou < 8)) return; // quem está digitando só perde o campo se o título não bastar
    jogando = true;
    if (preso) { G.Input.setMode('free'); setTimeout(() => endereco(antes), 60); } else endereco(antes); // com o mouse preso, o Firefox não mostra o endereço (o laço prende de novo ao voltar)
  }
  function endereco(antes) {
    const a = document.createElement('a'); a.href = '#' + ++nElo; a.tabIndex = -1; a.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
    document.body.appendChild(a); a.focus({ preventScroll: true });
    setTimeout(() => { if (document.activeElement === a && antes && antes.focus) antes.focus({ preventScroll: true }); a.remove(); }, 300);
  }
  // o que foi apertado às cegas não vale: ninguém quer beber uma poção sem ver
  function acordou() { if (parou > 1) { document.title = titulo; G.Input.larga(); G.Input.flush(); if (jogando && !Soc.aberto) G.notify('A imagem tinha parado, mas o jogo já voltou.', '#fee761'); jogando = false; } parou = 0; }
  setInterval(() => {
    if (!G.pronto || G.Cel.on || document.hidden || performance.now() - tQuadro < 900) return;
    if (++parou % 4 === 2 && (parou < 40 || document.hasFocus())) acorda();
  }, 350);

  // ---------- celular: botão Voltar do aparelho ----------
  // depois de cada toque há uma entrada a mais no histórico: Voltar fecha o que está aberto, e só duas vezes seguidas sai do jogo
  const solta = (() => { try { return window.top === window; } catch (e) { return false; } })(); // dentro de outra página, o histórico é dela
  let extra = false;
  function voltar() {
    const t = stack[stack.length - 1], S = G.SC;
    if (G.TextField.id) { G.TextField.fim(false); return true; }
    if (G.Kit.aberta()) { G.Kit.fecha(); G.A.sfx('cancel'); return true; }
    if (t === S.title && t.inicio()) return false;
    if ([S.title, S.menu, S.shop, S.inn, S.guild, S.trainer, S.saveui, S.skin, S.create, S.online, S.largar, S.conta].includes(t) || (t === S.explore && t.livre()) || (t === S.battle && t.escolhendo())) G.Input.down.Escape = true;
    else G.notify('Aperte Voltar de novo para sair do jogo.', '#c9b896', 'exit');
    return true;
  }
  if (solta) {
    document.addEventListener('touchend', () => { if (extra || !G.Cel.on) return; try { history.pushState({ eldoria: 1 }, ''); extra = true; } catch (e) {} }, { passive: true });
    addEventListener('popstate', () => { if (!extra) return; extra = false; if (!voltar()) history.back(); });
  }

  // ---------- celular: ícone e nome para quem adiciona o jogo à tela de início ----------
  function icone(n) { // o herói da tela de título, de frente, sobre a noite de Eldoria
    const c = document.createElement('canvas'), x = c.getContext('2d'), u = n / 32; c.width = c.height = n; x.imageSmoothingEnabled = false;
    x.fillStyle = '#211a2c'; x.fillRect(0, 0, n, n); x.fillStyle = '#3b2454'; x.fillRect(0, n * 0.62, n, n * 0.38); x.fillStyle = '#f4ecd8'; for (const [a, b] of [[5, 5], [26, 4], [28, 13], [3, 15], [8, 10]]) x.fillRect(a * u, b * u, u, u);
    x.fillStyle = '#feae34'; x.beginPath(); x.arc(n / 2, n * 0.47, n * 0.33, 0, 7); x.fill();
    x.drawImage(G.R.Chars.sheet(G.LOOKS.guerreiro), 0, 0, 16, 24, 8 * u, 5 * u, 16 * u, 24 * u); return c.toDataURL('image/png');
  }
  function paraInicio() {
    if (!solta || !G.Cel.on || !/^https?:$/.test(location.protocol) || document.querySelector('link[rel=manifest]')) return;
    try {
      const poe = (rel, href, o) => { const l = document.createElement('link'); Object.assign(l, o || {}); l.rel = rel; l.href = href; document.head.appendChild(l); }, a = location.href.split(/[?#]/)[0], i5 = icone(512);
      poe('apple-touch-icon', icone(192)); poe('icon', icone(64), { type: 'image/png' });
      poe('manifest', 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify({ name: 'Eldoria — Os Selos do Vazio', short_name: 'Eldoria', lang: 'pt-BR', start_url: a, scope: a.replace(/[^/]*$/, ''), display: 'fullscreen', orientation: 'any', background_color: '#0f0b14', theme_color: '#0f0b14', icons: [{ src: icone(192), sizes: '192x192', type: 'image/png' }, { src: i5, sizes: '512x512', type: 'image/png' }, { src: i5, sizes: '512x512', type: 'image/png', purpose: 'maskable' }] })));
    } catch (e) { console.warn('ícone', e); }
  }
  G.on('toque', (v) => { if (v) setTimeout(paraInicio, 1500); });

  // perdeu a trava do mouse com Esc durante a exploração → pausa (abre o menu)
  G.on('lockLost', () => { const t = stack[stack.length - 1]; if (t === G.SC.explore && t.onLockLost) t.onLockLost(); });

  // ---------- versão nova no link publicado ----------
  // O Claude recarrega a página de quem está jogando quando sai uma versão nova. O jogo guarda onde a pessoa
  // estava e volta para lá; numa batalha, vale o último salvamento automático.
  let tFoto = -1e9;
  function retrato() {
    try {
      const s = G.st; if (!s) return {};
      const a = performance.now(), grava = a - tFoto > 1500, d = { v: 1, cls: s.hero.cls, nome: s.hero.name };
      if (grava) tFoto = a;
      if (s.online) { if (grava) G.S.Online.write(); return Object.assign(d, { on: G.S.Online.slot, aba: G.On.aba }); }
      if (!G.scene.has(G.SC.explore)) return {};
      if (grava && !G.inBattle && (G.SC.explore.livre() || G.scene.top === G.SC.menu)) G.S.Save.write('auto');
      return Object.assign(d, { hist: 1 });
    } catch (e) { return {}; }
  }
  function retoma(d) {
    if (!d || d.v !== 1 || G.scene.top !== G.SC.title) return;
    if (d.on) { G.On.herda(d.aba); G.scene.replace(G.SC.online, { play: String(d.on) }); G.notify('O jogo foi atualizado e você voltou para o mundo.', '#5fd3c7', 'save'); return; }
    const s = d.hist && G.S.Save.read('auto'), h = s && s.st && s.st.hero;
    if (h && h.cls === d.cls && h.name === d.nome && G.S.Save.load('auto')) { G.scene.replace(G.SC.explore); G.notify('O jogo foi atualizado e você continua de onde estava.', '#5fd3c7', 'save'); }
  }

  // ---------- boot ----------
  function boot() {
    G.Font.build(); G.R.perda.cega = G.R.sumiu(); // letras recém-desenhadas que não aparecem na leitura: este navegador não deixa conferir
    G.Render.init();
    G.Input.init(G.Render.cv);
    G.UI.resize();
    G.Cel.liga();
    G.A.applyVol && G.A.applyVol();
    const b = document.getElementById('boot'); if (b) b.remove();
    G.Render.cv.focus();
    etapa(() => { G.S.Save.adota(); G.S.Conta.liga(); });
    G.scene.replace(G.SC.title);
    G.pronto = true;
    requestAnimationFrame(frame);
    G.On.procuraPartilha();
    const quente = window.claude && window.claude.hot;
    if (quente) { try { quente.snapshot && quente.snapshot(retrato); if (quente.ready) quente.ready(retoma); else retoma(quente.data); } catch (e) { console.warn('retomar', e); } }
    // depuração pelo console
    G.debug = {
      give: (id, n) => G.S.Inv.giveNotify(id, n || 1),
      xp: (n) => G.S.Party.giveXP(n || 500, true),
      gold: (n) => G.S.Inv.gold(n || 1000, true),
      warp: (map, x, y) => G.SC.explore.warpTo(map, x, y, 0),
      flag: (f) => { G.st.flags[f] = 1; },
      heal: () => G.S.Party.restAll(),
      recruit: (id) => G.S.Party.recruit(id),
      fight: (grp) => G.SC.explore.startBattle({ group: grp }),
      diario: () => diario,
      socorro, brilho,
    };
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => { try { boot(); } catch (e) { showErr(e); } });
  else { try { boot(); } catch (e) { showErr(e); } }
})();

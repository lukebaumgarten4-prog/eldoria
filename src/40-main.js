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
    push(sc, arg) { const prev = stack[stack.length - 1]; if (prev && prev.pause) prev.pause(); stack.push(sc); sc.enter && sc.enter(arg); G.Input.flush(); applyMouse(); },
    pop(val) { const sc = stack.pop(); sc && sc.exit && sc.exit(); const top = stack[stack.length - 1]; if (top && top.resume) top.resume(val); G.Input.flush(); applyMouse(); return sc; },
    replace(sc, arg) { while (stack.length) { const s = stack.pop(); s.exit && s.exit(); } stack.push(sc); sc.enter && sc.enter(arg); G.Input.flush(); applyMouse(); },
    has(sc) { return stack.includes(sc); },
  };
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

  // ---------- erros visíveis ----------
  function showErr(e) { const b = document.getElementById('err'); if (b) { b.style.display = 'block'; b.textContent += (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n') : e) + '\n'; } console.error(e); }
  G.showErr = showErr;

  // ---------- laço ----------
  let last = performance.now(), acc = 0;
  G.time = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (G.Cel.on && now - last < (G.settings.eco ? 30 : 10)) return; // celular: telas de 120 Hz desenham 60 quadros por segundo; poupando bateria, 30
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    G.time += dt; G.quadro = performance.now();
    try {
      if (G.R.refazDesenhos()) G.Render.resize();
      const top = stack[stack.length - 1];
      if (top && top.mouse === 'locked' && G.Input.mode !== 'locked') applyMouse();
      G.Cel.quadro(dt);
      G.UI.begin();
      if (top && top.update) top.update(dt);
      if (G.st && G.scene.top !== G.SC.title) G.st.time += dt;
      if (G.Cel.on && (G.time - tGuarda > 60 || G.time < tGuarda)) { if (top === G.SC.explore) guardaCel(); else if (G.time < tGuarda) tGuarda = G.time; }
      G.Render.updTrans(dt);
      // desenha da última cena opaca até o topo
      let i = stack.length - 1;
      while (i > 0 && stack[i].overlay && !(G.Cel.on && stack[i].cobre)) i--; // no celular os menus tomam a tela toda: não precisa desenhar o que está atrás
      G.Render.ctx.fillStyle = '#0f0b14'; G.Render.ctx.fillRect(0, 0, G.Render.W, G.Render.H);
      const folha = G.Kit.aberta();
      for (let j = i; j < stack.length; j++) { G.UI.fundo(j < stack.length - 1 || !!folha); G.cena = stack[j]; stack[j].draw && stack[j].draw(dt, j === stack.length - 1); }
      G.UI.fundo(false);
      if (folha) G.Kit.desenhaFolha();
      drawToasts(dt);
      G.Render.drawTrans();
      G.UI.end();
    } catch (e) { showErr(e); }
    G.Input.flush(); G.Cel.fimQuadro();
  }
  // ---------- celular: trocar de aplicativo ----------
  // o navegador pode fechar uma aba escondida sem avisar: o progresso é gravado na saída e, por garantia, a cada minuto de exploração
  let tGuarda = 0;
  const daHistoria = () => G.Cel.on && G.st && !G.st.online && !G.inBattle && G.scene.has(G.SC.explore) && (G.SC.explore.livre() || G.scene.has(G.SC.menu));
  function guardaCel() { try { if (daHistoria() && !G.D.MAPS[G.st.world.map].noSave) { G.S.Save.write('auto'); tGuarda = G.time; } } catch (e) { console.warn('salvar', e); } }
  document.addEventListener('visibilitychange', () => { if (!G.Cel.on) return; if (document.hidden) guardaCel(); G.A.pausa(document.hidden); });
  addEventListener('pagehide', () => { if (G.Cel.on) guardaCel(); });

  // ---------- celular: botão Voltar do aparelho ----------
  // depois de cada toque há uma entrada a mais no histórico: Voltar fecha o que está aberto, e só duas vezes seguidas sai do jogo
  const solta = (() => { try { return window.top === window; } catch (e) { return false; } })(); // dentro de outra página, o histórico é dela
  let extra = false;
  function voltar() {
    const t = stack[stack.length - 1], S = G.SC;
    if (G.TextField.id) { G.TextField.fim(false); return true; }
    if (G.Kit.aberta()) { G.Kit.fecha(); G.A.sfx('cancel'); return true; }
    if (t === S.title && t.inicio()) return false;
    if ([S.title, S.menu, S.shop, S.inn, S.guild, S.trainer, S.saveui, S.skin, S.create, S.online].includes(t) || (t === S.explore && t.livre()) || (t === S.battle && t.escolhendo())) G.Input.down.Escape = true;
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
    G.Font.build();
    G.Render.init();
    G.Input.init(G.Render.cv);
    G.UI.resize();
    G.Cel.liga();
    G.A.applyVol && G.A.applyVol();
    const b = document.getElementById('boot'); if (b) b.remove();
    G.Render.cv.focus();
    G.scene.replace(G.SC.title);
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
    };
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => { try { boot(); } catch (e) { showErr(e); } });
  else { try { boot(); } catch (e) { showErr(e); } }
})();

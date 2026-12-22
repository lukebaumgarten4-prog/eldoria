// =====================================================================
//  ELDORIA · inicialização, laço principal, pilha de cenas, avisos
// =====================================================================
(() => {
  // ---------- configurações ----------
  const SKEY = 'eldoria.settings';
  G.settings = { music: 0.55, sfx: 0.7, lockMouse: true, autoComp: true, textSpeed: 1, battleSpeed: 1 };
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
  G.notify = (txt, col, icon) => { toasts.push({ txt, col: col || '#f4ecd8', icon, t: 0, life: 3.2 + Math.min(2.5, txt.length / 40) }); if (toasts.length > 7) toasts.shift(); };
  let saveIconT = 0;
  G.showSaveIcon = () => { saveIconT = 1.6; };
  function drawToasts(dt) {
    const U = G.UI;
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
    let dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    G.time += dt; G.quadro = performance.now();
    try {
      if (G.R.refazDesenhos()) G.Render.resize();
      const top = stack[stack.length - 1];
      if (top && top.mouse === 'locked' && G.Input.mode !== 'locked') applyMouse();
      G.UI.begin();
      if (top && top.update) top.update(dt);
      if (G.st && G.scene.top !== G.SC.title) G.st.time += dt;
      G.Render.updTrans(dt);
      // desenha da última cena opaca até o topo
      let i = stack.length - 1;
      while (i > 0 && stack[i].overlay) i--;
      G.Render.ctx.fillStyle = '#0f0b14'; G.Render.ctx.fillRect(0, 0, G.Render.W, G.Render.H);
      for (let j = i; j < stack.length; j++) stack[j].draw && stack[j].draw(dt, j === stack.length - 1);
      drawToasts(dt);
      G.Render.drawTrans();
      G.UI.end();
    } catch (e) { showErr(e); }
    G.Input.flush();
  }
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

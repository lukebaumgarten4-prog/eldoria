// =====================================================================
//  ELDORIA · renderização — escala inteira, câmera, camadas do mapa,
//  iluminação, partículas de ambiente e transições
// =====================================================================
const Render = (() => {
  const { mkCanvas } = G.R;
  const R = {
    cv: null, ctx: null, W: 0, H: 0, S: 3, K: 2, vw: 0, vh: 0, wc: null, wx: null, lc: null, lx: null,
    parts: [], amb: [], trans: null, shake: 0,
  };
  R.init = function () {
    R.cv = document.getElementById('game');
    R.ctx = R.cv.getContext('2d', G.R.MODO); R.cv.addEventListener('contextrestored', G.R.perda.avisa);
    R.resize();
    addEventListener('resize', () => R.resize());
  };
  // novo: joga fora as telas de apoio (os desenhos foram apagados); numa mudança de tamanho elas só mudam de medida
  R.resize = function (novo) {
    let W, H; const cel = G.Cel.on, est = R.cv.style;
    if (cel) { // celular: desenhado várias vezes menor e ampliado sem borrar pelo navegador
      if (G.TextField.id && !novo) return;
      const dpr = window.devicePixelRatio || 1, lw = Math.max(200, innerWidth) * dpr, lh = Math.max(200, innerHeight) * dpr, e = G.Cel.escala(lw, lh, dpr);
      W = Math.ceil(lw / e.m); H = Math.ceil(lh / e.m); R.K = e.K / e.m; R.S = e.S / e.m;
      est.width = (W * e.m) / dpr + 'px'; est.height = (H * e.m) / dpr + 'px';
    } else {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      W = Math.max(320, Math.floor(innerWidth * dpr)); H = Math.max(240, Math.floor(innerHeight * dpr));
      R.S = Math.max(1, Math.round(H / 272));
      let K = Math.max(1, Math.floor(H / 300));
      while (K > 1 && W / K < 400) K--;
      R.K = K; est.width = est.height = '';
    }
    R.cv.width = W; R.cv.height = H; R.W = W; R.H = H;
    R.vw = Math.ceil(W / R.S) + 1; R.vh = Math.ceil(H / R.S) + 1;
    for (const [c, x] of [['wc', 'wx'], ['lc', 'lx']]) {
      if (R[c] && !novo) { R[c].width = R.vw; R[c].height = R.vh; R[x].imageSmoothingEnabled = false; continue; }
      if (R[c] && !G.R.perdeu(R[x])) R[c].width = R[c].height = 1;
      const n = mkCanvas(R.vw, R.vh); R[c] = n.c; R[x] = n.x;
    }
    R.ctx.imageSmoothingEnabled = false;
    if (G.UI && G.UI.resize) G.UI.resize();
    R.vis = cel && G.Cel.painel() ? Math.ceil((H - G.Cel.painel() * R.K) / R.S) + 1 : 0; // linhas do mundo que ficam acima do painel de controles
  };
  // ---------- camadas estáticas do mapa ----------
  const GD = () => G.D.GROUND, OD = () => G.D.OBJ;
  const liquid = (k) => { const d = G.D.GROUND[k]; return !!(d && (d.water || d.liquid)) || k === 'bridge'; };
  function shoreMask(m, x, y) {
    const k = m.gAt(x, y);
    const same = (a, b) => { if (!m.inside(a, b)) return true; const n = m.gAt(a, b); return liquid(n) || n === k; };
    return (same(x, y - 1) ? 0 : 1) | (same(x + 1, y) ? 0 : 2) | (same(x, y + 1) ? 0 : 4) | (same(x - 1, y) ? 0 : 8);
  }
  function drawGroundTile(m, ctx, x, y) {
    const T = G.R.TArt, X = x * 16, Y = y * 16, gk = m.gAt(x, y);
    (T.ground[gk] || T.ground.void)(ctx, X, Y, x, y, m);
    if (!liquid(gk) && !T.FRINGE[gk]) {
      const nb = [[x, y - 1, 0], [x + 1, y, 1], [x, y + 1, 2], [x - 1, y, 3]];
      for (const [a, b, side] of nb) { if (!m.inside(a, b)) continue; const nk = m.gAt(a, b); if (T.FRINGE[nk]) T.fringe(ctx, X, Y, x, y, nk, side); }
    }
  }
  function drawObjTile(m, L1, L2, x, y, anims, lights) {
    const T = G.R.TArt, X = x * 16, Y = y * 16;
    const b = m.bAt(x, y);
    if (b) {
      const st = G.S.World.BSTYLES[m.bs[y * m.w + x]];
      if (b === 1) T.roofTile(L1, X, Y, x, y, m, st); else T.wallBTile(L1, X, Y, x, y, m, st, b === 3);
      return;
    }
    const ok = m.objAt(x, y);
    if (!ok) return;
    if (ok === 'wall') T.wallTile(L1, X, Y, x, y, m, m.wall);
    else if (ok === 'cliff') T.wallTile(L1, X, Y, x, y, m, m.spec.cliff || 'rockwall');
    else (T.obj[ok] || (() => {}))(L1, L2, X, Y, x, y, m);
    const d = OD()[ok];
    if (anims && d.anim) anims.push({ x, y, k: ok, o: 1 });
    if (lights && d.glow) lights.push({ x: X + 8, y: ok === 'torch' ? Y - 6 : Y + 8, r: ok === 'torch' || ok === 'brazier' || ok === 'campfire' ? 46 : ok === 'lamp' ? 40 : 30, c: d.glow });
  }
  const montados = []; // os mapas desenhados por último; os mais antigos devolvem a memória
  const devolve = (m) => { const L = m._layers; m._layers = null; if (L) for (const x of [L.x0, L.x1, L.x2]) if (!G.R.perdeu(x)) x.canvas.width = x.canvas.height = 1; };
  G.R.aoPerder(() => { montados.forEach(devolve); montados.length = 0; });
  G.R.perda.provas.push(() => { const m = montados[montados.length - 1], c = m && m._layers && m._layers.L0; return c ? [c, c.width >> 1, c.height >> 1, 4, 4] : null; }); // o chão cobre o mapa inteiro
  R.layers = function (m) {
    if (m._layers) return m._layers;
    montados.push(m);
    while (montados.length > (G.Cel.on ? 3 : 6)) devolve(montados.shift());
    const W = m.w * 16, H = m.h * 16;
    const L0 = mkCanvas(W, H), L1 = mkCanvas(W, H), L2 = mkCanvas(W, H);
    const anims = [], lights = [];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      drawGroundTile(m, L0.x, x, y);
      const gk = m.gAt(x, y);
      if (GD()[gk].anim) anims.push({ x, y, k: gk, g: 1, mask: shoreMask(m, x, y) });
      if (gk === 'lava') lights.push({ x: x * 16 + 8, y: y * 16 + 8, r: 26, c: '#f77622', weak: 1 });
      if (gk === 'voidpool') lights.push({ x: x * 16 + 8, y: y * 16 + 8, r: 22, c: '#8a4bd1', weak: 1 });
    }
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) drawObjTile(m, L1.x, L2.x, x, y, anims, lights);
    m._layers = { L0: L0.c, L1: L1.c, L2: L2.c, x0: L0.x, x1: L1.x, x2: L2.x, anims, lights };
    return m._layers;
  };
  // redesenha uma região (ex.: água baixou, ponte apareceu)
  R.redrawRegion = function (m, x0, y0, x1, y1) {
    const Ls = m._layers; if (!Ls) return;
    const clip = (ctx, fn) => { ctx.save(); ctx.beginPath(); ctx.rect(x0 * 16, (y0 - 1) * 16, (x1 - x0 + 1) * 16, (y1 - y0 + 2) * 16); ctx.clip(); ctx.clearRect(x0 * 16, (y0 - 1) * 16, (x1 - x0 + 1) * 16, (y1 - y0 + 2) * 16); fn(); ctx.restore(); };
    clip(Ls.x0, () => { for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (m.inside(x, y)) drawGroundTile(m, Ls.x0, x, y); });
    clip(Ls.x1, () => clip(Ls.x2, () => { for (let y = y0 - 1; y <= y1 + 2; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (m.inside(x, y)) drawObjTile(m, Ls.x1, Ls.x2, x, y, null, null); }));
    Ls.anims = Ls.anims.filter((a) => !(a.g && a.x >= x0 && a.x <= x1 && a.y >= y0 && a.y <= y1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const gk = m.gAt(x, y); if (GD()[gk].anim) Ls.anims.push({ x, y, k: gk, g: 1, mask: shoreMask(m, x, y) }); }
    for (const a of Ls.anims) if (a.g) a.mask = shoreMask(m, a.x, a.y);
  };
  // ---------- câmera ----------
  R.camFor = function (m, fx, fy) {
    const vw = R.vw - 1, vh = (R.vis || R.vh) - 1, W = m.w * 16, H = m.h * 16;
    let cx = Math.round(fx - vw / 2), cy = Math.round(fy - vh / 2);
    cx = W <= vw ? Math.round((W - vw) / 2) : clamp(cx, 0, W - vw);
    cy = H <= vh ? Math.round((H - vh) / 2) : clamp(cy, 0, H - vh);
    if (R.shake > 0) { cx += Math.round((Math.random() - 0.5) * R.shake * 2); cy += Math.round((Math.random() - 0.5) * R.shake * 2); }
    return { x: cx, y: cy };
  };
  // desenha o mapa no canvas de mundo; drawEnts(ctx, cam) desenha as entidades entre as camadas
  R.drawMap = function (m, cam, t, drawEnts) {
    const L = R.layers(m), x = R.wx, vw = R.vw, vh = R.vh;
    x.fillStyle = '#0a0710'; x.fillRect(0, 0, vw, vh);
    x.drawImage(L.L0, cam.x, cam.y, vw, vh, 0, 0, vw, vh);
    const T = G.R.TArt;
    const tx0 = Math.floor(cam.x / 16) - 1, ty0 = Math.floor(cam.y / 16) - 1, tx1 = tx0 + Math.ceil(vw / 16) + 2, ty1 = ty0 + Math.ceil(vh / 16) + 3;
    for (const a of L.anims) if (a.g && a.x >= tx0 && a.x <= tx1 && a.y >= ty0 && a.y <= ty1) T.animGround(x, a.k, a.x * 16 - cam.x, a.y * 16 - cam.y, a.x, a.y, t, a.mask);
    x.drawImage(L.L1, cam.x, cam.y, vw, vh, 0, 0, vw, vh);
    if (drawEnts) drawEnts(x, cam);
    x.drawImage(L.L2, cam.x, cam.y, vw, vh, 0, 0, vw, vh);
    for (const a of L.anims) if (a.o && a.x >= tx0 && a.x <= tx1 && a.y >= ty0 && a.y <= ty1) T.animObj(x, a.k, a.x * 16 - cam.x, a.y * 16 - cam.y, a.x, a.y, t);
  };
  // ---------- iluminação ----------
  R.lighting = function (dark, cam, lights, tint) {
    if (typeof tint === 'function') tint = tint(); // mapas que mudam de cor com a história
    if (dark <= 0 && !tint) return;
    const x = R.wx, l = R.lx, vw = R.vw, vh = R.vh;
    if (dark > 0) {
      l.globalCompositeOperation = 'source-over';
      l.clearRect(0, 0, vw, vh);
      l.fillStyle = `rgba(8,5,16,${dark})`; l.fillRect(0, 0, vw, vh);
      l.globalCompositeOperation = 'destination-out';
      for (const L of lights) {
        const X = L.x - cam.x, Y = L.y - cam.y, r = L.r * (L.flick ? 0.95 + Math.random() * 0.08 : 1);
        if (X < -r || Y < -r || X > vw + r || Y > vh + r) continue;
        const g = l.createRadialGradient(X, Y, 0, X, Y, r);
        g.addColorStop(0, `rgba(0,0,0,${L.weak ? 0.55 : 1})`); g.addColorStop(0.55, `rgba(0,0,0,${L.weak ? 0.3 : 0.7})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        l.fillStyle = g; l.fillRect(X - r, Y - r, r * 2, r * 2);
      }
      x.drawImage(R.lc, 0, 0);
      x.globalCompositeOperation = 'lighter';
      for (const L of lights) {
        if (!L.c) continue;
        const X = L.x - cam.x, Y = L.y - cam.y, r = L.r * 0.6;
        if (X < -r || Y < -r || X > vw + r || Y > vh + r) continue;
        const [cr, cg, cb] = G.R.hexRgb(L.c);
        const g = x.createRadialGradient(X, Y, 0, X, Y, r);
        g.addColorStop(0, `rgba(${cr},${cg},${cb},0.22)`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2);
      }
      x.globalCompositeOperation = 'source-over';
    }
    if (tint) { x.fillStyle = tint; x.fillRect(0, 0, vw, vh); }
  };
  // ---------- partículas ----------
  R.spawn = function (p) { R.parts.push(Object.assign({ t: 0, life: 1, vx: 0, vy: 0, g: 0, s: 1, c: '#fff' }, p)); };
  R.updParts = function (dt) {
    for (const p of R.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.fr) { p.vx *= 1 - p.fr * dt; p.vy *= 1 - p.fr * dt; } }
    R.parts = R.parts.filter((p) => p.t < p.life);
  };
  R.drawParts = function (x, cam, list) {
    for (const p of list || R.parts) {
      const a = p.fade === false ? 1 : 1 - p.t / p.life;
      x.globalAlpha = clamp(a, 0, 1);
      x.fillStyle = p.c;
      const s = p.grow ? Math.max(1, Math.round(p.s * (1 + p.t * p.grow))) : p.s;
      x.fillRect(Math.round(p.x - cam.x - s / 2), Math.round(p.y - cam.y - s / 2), s, s);
    }
    x.globalAlpha = 1;
  };
  // ambiente por bioma (vaga-lumes, neve, cinzas, poeira)
  R.ambient = function (biome, cam, dt, t) {
    const vw = R.vw, vh = R.vh;
    const cfg = {
      forest: { n: 26, c: ['#c7f6ff', '#a8e05f'], kind: 'fly' }, ruins: { n: 16, c: ['#5fd3c7'], kind: 'fly' },
      mountain: { n: 60, c: ['#ffffff', '#e3eaf4'], kind: 'snow' }, corrupt: { n: 36, c: ['#b55088', '#8a4bd1', '#d68ee8'], kind: 'rise' },
      void: { n: 40, c: ['#8a4bd1', '#d68ee8'], kind: 'rise' }, crypt: { n: 14, c: ['#8b9bb4'], kind: 'dust' }, mine: { n: 16, c: ['#e4a672'], kind: 'dust' },
      cave: { n: 18, c: ['#c7f6ff', '#a8e05f'], kind: 'fly' }, field: { n: 8, c: ['#fee761', '#ffffff'], kind: 'pollen' }, village: { n: 6, c: ['#ffffff'], kind: 'pollen' },
      volcano: { n: 40, c: ['#f77622', '#fee761', '#e43b44'], kind: 'rise' }, ice: { n: 22, c: ['#ffffff', '#c7f6ff'], kind: 'fly' }, sewer: { n: 10, c: ['#8aa86a'], kind: 'dust' }, castle: { n: 6, c: ['#fee761'], kind: 'dust' },
    }[biome];
    if (!cfg) { R.amb.length = 0; return; }
    if (G.Cel.on) cfg.n = Math.ceil(cfg.n * Math.min(1, (vw * vh) / 130000)); // a mesma quantidade por área da tela
    while (R.amb.length < cfg.n) R.amb.push({ x: cam.x + Math.random() * vw, y: cam.y + Math.random() * vh, ph: Math.random() * 6, c: cfg.c[Math.floor(Math.random() * cfg.c.length)], v: 0.5 + Math.random() });
    if (R.amb.length > cfg.n) R.amb.length = cfg.n;
    const x = R.wx;
    for (const p of R.amb) {
      if (cfg.kind === 'snow') { p.y += 14 * p.v * dt; p.x += Math.sin(t + p.ph) * 6 * dt; }
      else if (cfg.kind === 'rise') { p.y -= 9 * p.v * dt; p.x += Math.sin(t * 0.8 + p.ph) * 5 * dt; }
      else if (cfg.kind === 'fly') { p.x += Math.sin(t * 0.7 + p.ph) * 8 * dt; p.y += Math.cos(t * 0.9 + p.ph * 2) * 6 * dt; }
      else { p.x += Math.sin(t * 0.3 + p.ph) * 3 * dt; p.y += Math.cos(t * 0.4 + p.ph) * 2 * dt; }
      let X = p.x - cam.x, Y = p.y - cam.y;
      if (X < -4) p.x += vw + 8; if (X > vw + 4) p.x -= vw + 8; if (Y < -4) p.y += vh + 8; if (Y > vh + 4) p.y -= vh + 8;
      X = Math.round(p.x - cam.x); Y = Math.round(p.y - cam.y);
      const blink = cfg.kind === 'fly' ? (Math.sin(t * 3 + p.ph * 5) + 1) / 2 : 1;
      x.globalAlpha = (cfg.kind === 'dust' || cfg.kind === 'pollen' ? 0.45 : 0.85) * blink;
      x.fillStyle = p.c; x.fillRect(X, Y, 1, 1);
      if (cfg.kind === 'fly' && blink > 0.7) { x.globalAlpha = 0.25 * blink; x.fillRect(X - 1, Y, 3, 1); x.fillRect(X, Y - 1, 1, 3); }
    }
    x.globalAlpha = 1;
  };
  // copia o mundo para a tela na escala inteira
  R.present = function () {
    const c = R.ctx; R.mostrou = G.time; // o quadro em que o mundo apareceu na tela
    c.imageSmoothingEnabled = false;
    const T = R.tampa, S = R.S, parte = (x, y, w, h) => { if (w > 0 && h > 0) c.drawImage(R.wc, x, y, w, h, x * S, y * S, w * S, h * S); };
    if (!T) { parte(0, 0, R.vw, R.vh); return; }
    // um menu cobre quase tudo: do mundo só aparecem as beiradas
    const a = Math.ceil(T[0] / S), b = Math.ceil(T[1] / S), p = Math.floor((T[0] + T[2]) / S), q = Math.floor((T[1] + T[3]) / S);
    parte(0, 0, R.vw, b); parte(0, q, R.vw, R.vh - q); parte(0, b, a, q - b); parte(p, b, R.vw - p, q - b);
  };
  // ---------- transições ----------
  R.startTrans = function (kind, dur, mid, end) { R.trans = { kind, t: 0, dur, mid, end, midDone: false }; };
  R.updTrans = function (dt) {
    const T = R.trans; if (!T) return;
    T.t += dt;
    if (!T.midDone && T.t >= T.dur / 2) { T.midDone = true; T.mid && T.mid(); }
    if (T.t >= T.dur) { R.trans = null; T.end && T.end(); }
  };
  R.drawTrans = function () {
    const T = R.trans; if (!T) return;
    const c = R.ctx, p = T.t / T.dur, a = p < 0.5 ? p * 2 : (1 - p) * 2;
    if (T.kind === 'fade') { c.fillStyle = `rgba(10,7,16,${clamp(a * 1.1, 0, 1)})`; c.fillRect(0, 0, R.W, R.H); }
    else if (T.kind === 'battle') {
      const n = 12, bh = Math.ceil(R.H / n);
      c.fillStyle = '#0a0710';
      for (let i = 0; i < n; i++) { const w = R.W * clamp(a * 1.25 - (i % 2) * 0.12, 0, 1); if (i % 2) c.fillRect(R.W - w, i * bh, w, bh); else c.fillRect(0, i * bh, w, bh); }
      if (p < 0.2) { c.fillStyle = `rgba(255,255,255,${0.6 * (1 - p / 0.2)})`; c.fillRect(0, 0, R.W, R.H); }
    }
  };
  return R;
})();
G.Render = Render;

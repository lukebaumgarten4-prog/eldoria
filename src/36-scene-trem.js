// =====================================================================
//  ELDORIA · mundo aberto: desenho do trem e dos marcos, e a cena da viagem
//  A viagem é vista de lado: a paisagem muda aos poucos da cidade de onde saí
//  para a de chegada, passando pelas estações do caminho.
// =====================================================================
G.R.Trem = (() => {
  const ret = (x, a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  const roda = (x, X, Y, r, g) => { ret(x, X - r + 1, Y - r, r * 2 - 2, r * 2, '#1a1423'); ret(x, X - r, Y - r + 1, r * 2, r * 2 - 2, '#1a1423'); ret(x, X - r + 2, Y - r + 2, r * 2 - 4, r * 2 - 4, '#5a6988'); const a = Math.cos(g) * (r - 2), b = Math.sin(g) * (r - 2); ret(x, Math.round(X + a) - 1, Math.round(Y + b) - 1, 2, 2, '#c0cbdc'); ret(x, X - 1, Y - 1, 2, 2, '#1a1423'); return [Math.round(X + a * 0.7), Math.round(Y + b * 0.7)]; };
  // vagão de 66 × 40. gente: até três folhas de personagem, uma por janela
  function vagao(x, X, Y, g, cor, gente, t, noite) {
    const [c, e, l] = cor, y = Y - 42;
    ret(x, X + 2, y + 2, 62, 3, '#3a4466'); ret(x, X + 1, y + 4, 64, 3, '#262b44'); ret(x, X + 4, y + 1, 58, 1, '#5a6988');
    ret(x, X + 2, y + 7, 62, 26, c); ret(x, X + 2, y + 7, 62, 1, l); ret(x, X + 2, y + 27, 62, 2, '#feae34'); ret(x, X + 2, y + 31, 62, 2, e); ret(x, X + 2, y + 7, 1, 26, l); ret(x, X + 63, y + 7, 1, 26, e);
    for (let i = 0; i < 3; i++) { const a = X + 6 + i * 19; ret(x, a - 1, y + 9, 18, 17, e); ret(x, a, y + 10, 16, 15, noite ? '#ffd98a' : '#a8d8ea'); ret(x, a, y + 10, 16, 2, noite ? '#fff0c0' : '#d8f2fa'); const s = gente && gente[i]; if (s) x.drawImage(s, 0, 0, 16, 13, a, y + 12 + (Math.sin(t * 9 + i * 2) > 0.8 ? 1 : 0), 16, 13); }
    ret(x, X, y + 33, 66, 3, '#1a1423'); ret(x, X - 2, y + 31, 4, 3, '#3a4466');
    for (const a of [11, 21, 45, 55]) roda(x, X + a, Y - 4, 4, g + a);
  }
  function loco(x, X, Y, g, t) { // 52 de largo, virada para a direita
    const y = Y - 42; ret(x, X, y + 2, 20, 3, '#3a4466'); ret(x, X + 1, y + 5, 18, 28, '#7a1f2a'); ret(x, X + 1, y + 5, 1, 28, '#c0392f'); ret(x, X + 5, y + 9, 10, 9, '#feae34'); ret(x, X + 5, y + 9, 10, 2, '#fff0c0'); ret(x, X + 4, y + 23, 12, 1, '#feae34');
    ret(x, X + 19, y + 15, 28, 17, '#2b2f45'); ret(x, X + 19, y + 14, 27, 1, '#5a6988'); ret(x, X + 19, y + 17, 28, 2, '#4a5270'); for (const a of [26, 36]) ret(x, X + a, y + 14, 2, 18, '#feae34');
    ret(x, X + 46, y + 16, 3, 15, '#1a1423'); ret(x, X + 38, y + 4, 6, 10, '#1a1423'); ret(x, X + 36, y + 2, 10, 3, '#3a4466'); ret(x, X + 25, y + 10, 6, 5, '#c9862e'); ret(x, X + 26, y + 9, 4, 1, '#fee761'); ret(x, X + 48, y + 18, 3, 5, '#fee761');
    ret(x, X, y + 32, 50, 3, '#1a1423'); x.fillStyle = '#c0392f'; for (let i = 0; i < 6; i++) x.fillRect(X + 46 + i, y + 33 + i, 2, 7 - i > 1 ? 7 - i : 1);
    const a = roda(x, X + 9, Y - 6, 6, g * 0.7), b = roda(x, X + 24, Y - 6, 6, g * 0.7); roda(x, X + 39, Y - 4, 4, g); ret(x, Math.min(a[0], b[0]), a[1], Math.abs(b[0] - a[0]) + 1, 2, '#c0cbdc');
  }
  const CORES = [['#3b6ea5', '#254a78', '#6f9fce'], ['#3e8948', '#265c42', '#6cc070'], ['#8f3b5e', '#5e2540', '#c0668a']];
  // o trem inteiro tem 256 pixels: três vagões e a locomotiva na frente
  function trem(x, X, Y, o) { const g = o.g || 0, t = o.t || 0; for (let i = 0; i < 3; i++) vagao(x, X + i * 68, Y, g, CORES[i], o.gente ? o.gente.slice(i * 3, i * 3 + 3) : null, o.anda ? t : 0, o.noite); loco(x, X + 204, Y, g, t); }
  function fumaca(x, X, Y, t, v) { for (let i = 0; i < 7; i++) { const f = (t * 0.7 + i / 7) % 1, r = 2 + Math.round(f * 7); x.globalAlpha = (1 - f) * 0.65; ret(x, Math.round(X - f * v + Math.sin(i * 3 + t) * 2) - r, Math.round(Y - f * 26) - r, r * 2, r * 2, f < 0.3 ? '#c0cbdc' : '#e8eef7'); } x.globalAlpha = 1; }
  const mapa = {
    trem(x, X, Y, t) { ret(x, X, Y + 13, 256, 4, 'rgba(10,7,16,0.35)'); trem(x, X, Y + 15, { t }); fumaca(x, X + 245, Y - 28, t * 0.6, 8); },
    sino(x, X, Y, t) {
      ret(x, X, Y + 12, 16, 4, 'rgba(10,7,16,0.35)'); ret(x, X + 1, Y - 12, 2, 27, '#5e3a28'); ret(x, X + 13, Y - 12, 2, 27, '#5e3a28'); ret(x, X + 1, Y - 12, 1, 27, '#8f563b'); ret(x, X - 1, Y - 15, 18, 3, '#733e2a'); ret(x, X + 1, Y - 17, 14, 2, '#b86f50');
      const b = Math.round(Math.sin(t * 1.5) * 0.7); ret(x, X + 6 + b, Y - 11, 4, 2, '#c9862e'); ret(x, X + 5 + b, Y - 9, 6, 5, '#feae34'); ret(x, X + 4 + b, Y - 5, 8, 2, '#c9862e'); ret(x, X + 6 + b, Y - 8, 1, 3, '#fff0c0'); ret(x, X + 7 - b, Y - 3, 2, 2, '#5e3a28');
    },
    arvorona(x, X, Y, t) {
      const T = X + 16; ret(x, X - 10, Y + 26, 52, 6, 'rgba(10,7,16,0.35)'); ret(x, T - 9, Y - 16, 18, 47, '#5e3a28'); ret(x, T - 9, Y - 16, 5, 47, '#7a4f2a'); ret(x, T + 5, Y - 16, 4, 47, '#3e2731'); ret(x, T - 14, Y + 24, 8, 7, '#5e3a28'); ret(x, T + 7, Y + 25, 8, 6, '#3e2731'); ret(x, T - 3, Y + 6, 7, 10, '#2a1a1c'); ret(x, T - 2, Y + 8, 5, 8, '#feae34');
      for (const [a, b, r, c] of [[-24, -26, 17, '#1f5a33'], [24, -26, 17, '#1f5a33'], [0, -44, 22, '#265c42'], [-14, -38, 17, '#2f7a45'], [15, -36, 16, '#2f7a45'], [0, -26, 17, '#3e8948'], [-8, -50, 11, '#4fa04f'], [8, -30, 9, '#63b45a']]) for (let i = -r; i <= r; i += 2) { const w = Math.round(Math.sqrt(r * r - i * i)); ret(x, T + a - w, Y + b + i, w * 2, 2, c); }
      for (let i = 0; i < 9; i++) if (Math.sin(t * 1.7 + i * 2.1) > -0.2) ret(x, T - 30 + ((i * 23) % 60), Y - 58 + ((i * 17) % 44), 2, 2, '#fee761');
    },
    farol(x, X, Y, t) {
      const T = X + 16; ret(x, X - 4, Y + 27, 40, 5, 'rgba(10,7,16,0.4)'); for (let i = 0; i < 74; i++) { const w = 9 + Math.round(i * 0.07); ret(x, T - w, Y - 44 + i, w * 2, 1, (i / 12 | 0) % 2 ? '#c0392f' : '#e8eef7'); ret(x, T + w - 5, Y - 44 + i, 5, 1, 'rgba(10,7,16,0.25)'); }
      ret(x, T - 4, Y + 19, 8, 11, '#3e2731'); ret(x, T - 13, Y - 47, 26, 4, '#3a4466'); ret(x, T - 7, Y - 58, 14, 11, '#fff0c0'); ret(x, T - 9, Y - 62, 18, 4, '#7a1f2a'); ret(x, T - 4, Y - 65, 8, 3, '#7a1f2a');
      const a = Math.cos(t * 0.9), L = Math.round(90 * a); x.globalAlpha = 0.16; for (let i = 0; i < Math.abs(L); i += 4) { const h = 4 + i * 0.22; ret(x, a > 0 ? T + 7 + i : T - 11 - i, Math.round(Y - 53 - h / 2), 4, Math.round(h), '#fee761'); } x.globalAlpha = 0.25 + Math.abs(a) * 0.2; ret(x, T - 11, Y - 60, 22, 15, '#fee761'); x.globalAlpha = 1;
    },
  };
  return { mapa, trem, fumaca, ret };
})();
G.SC.trem = (() => {
  const C = { mouse: 'locked' }, Ab = () => G.S.Aberto, H = (a, b) => { let h = (Math.imul(a | 0, 374761393) ^ Math.imul((b | 0) + 17, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // por região: céu em cima e embaixo, serra longe, serra perto, chão, chão escuro
  const COR = [['#4a9de0', '#c4ecff', '#7fb0c4', '#5a8f5a', '#63b44a', '#4f9a3c'], ['#2f6a72', '#a9d8b0', '#3f7a68', '#2a5a40', '#3e6b3a', '#2f5a32'], ['#e8924a', '#fbe3a8', '#d9a066', '#b87a42', '#e8c98a', '#d4b06e'], ['#6a88b0', '#e4eef8', '#a4b6d0', '#8a9ab4', '#e3eaf4', '#c0cbdc'], ['#2a0c14', '#b8401c', '#5a1a18', '#3a1210', '#4a3238', '#33222a'], ['#120a22', '#6b2a6a', '#3a1a4a', '#241032', '#4a3a4e', '#35283c']].map((l) => l.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))));
  let o, v, t, DUR, TOTAL, S, sai, bateu, apito2, npc, tocou;
  const VMAX = 250, ACEL = 1.8, FREIO = 2.4;
  C.enter = (arg) => {
    o = arg; v = Ab().viagem(o.a, o.b); t = 0; sai = false; bateu = 0; apito2 = false; tocou = false; S = 0;
    DUR = 7.4 + (v.paradas.length - 2) * 1.5; TOTAL = VMAX * (DUR - (ACEL + FREIO) / 2);
    const k = Object.keys(G.LOOKS); npc = [...Array(9)].map((_, i) => (H(i + o.a * 9 + (G.st.on.viagens | 0) * 7, o.b) < 0.62 ? G.LOOKS[k[Math.floor(H(i, (G.st.on.viagens | 0) + 3) * k.length)]] : null)); // passageiros de todo dia
    const M = G.S.Mundo; if (M.jogando) { M.mapa({ id: Ab().canalTrem(o.a, o.b), ents: [] }); M.posicao(0, 0, 0); }
    G.inBattle = false; G.A.music('trem');
  };
  // quanto do caminho já foi, em pixels, no instante q
  const onde = (q) => { q = Math.min(q, DUR); const f = DUR - FREIO; if (q < ACEL) return (VMAX * q * q) / (2 * ACEL); if (q < f) return VMAX * (q - ACEL / 2); const r = q - f; return VMAX * (f - ACEL / 2) + VMAX * r - (VMAX * r * r) / (2 * FREIO); };
  function chega() {
    if (sai) return; sai = true; G.A.sfx('apito');
    G.Render.startTrans('fade', 0.9, () => { const c = Ab().desembarca() || Ab().casa(); G.SC.explore.desce(c); G.scene.pop(); G.S.Save.auto(true); });
  }
  C.update = (dt) => {
    if (G.Render.trans && sai) { S = onde(t += dt); return; }
    t += dt; S = onde(t); const k = Math.floor(S / 62); if (k !== bateu) { bateu = k; G.A.sfx('trilho'); }
    if (!apito2 && t > DUR - FREIO - 0.2) { apito2 = true; G.A.sfx('apito'); }
    const I = G.Input; if (t > 1.6 && (I.p('KeyE') || I.p('Enter') || I.p('Space') || I.p('Escape') || tocou)) chega();
    if (t > DUR + 0.5) chega(); tocou = false;
  };
  // que região está no ponto u (0 a 1) do caminho: [de, para, quanto]
  function faixa(u) { const n = v.paradas.length - 1, q = Math.max(0, Math.min(n - 0.0001, u * n)), i = Math.floor(q), f = Math.max(0, Math.min(1, (q - i - 0.3) / 0.4)); return [Ab().CID[v.paradas[i]].reg, Ab().CID[v.paradas[i + 1]].reg, f * f * (3 - 2 * f)]; }
  const cor = (f, i) => 'rgb(' + COR[f[0]][i].map((c, k) => Math.round(c + (COR[f[1]][i][k] - c) * f[2])) + ')';
  const reg = (f, h) => (h < f[2] ? f[1] : f[0]);
  C.draw = () => {
    const R = G.Render, x = R.wx, T = G.R.Trem, ret = T.ret, vw = R.vw, vh = R.vh, L = G.R.TArt.obj, U = G.UI, CID = Ab().CID, u0 = S / TOTAL, F = faixa(u0);
    const hz = Math.round(vh * 0.5), chao = Math.round(vh * 0.6), via = Math.round(vh * 0.72), TX = Math.round(vw / 2 - (vw < 270 ? 118 : 128)); // onde o trem aparece
    const lv = v.sentido < 0;
    x.save(); if (lv) { x.translate(vw, 0); x.scale(-1, 1); } // no outro sentido do anel, tudo corre para o outro lado
    // céu
    const c1 = COR[F[0]][0].map((c, k) => c + (COR[F[1]][0][k] - c) * F[2]), c2 = COR[F[0]][1].map((c, k) => c + (COR[F[1]][1][k] - c) * F[2]), N = 12, hh = Math.ceil(chao / N);
    for (let i = 0; i < N; i++) ret(x, 0, i * hh, vw, hh, 'rgb(' + c1.map((c, k) => Math.round(c + (c2[k] - c) * (i / (N - 1)))) + ')');
    const veu = (F[0] === 5 ? 1 - F[2] : 0) + (F[1] === 5 ? F[2] : 0), br = (F[0] === 3 ? 1 - F[2] : 0) + (F[1] === 3 ? F[2] : 0), fogo = (F[0] === 4 ? 1 - F[2] : 0) + (F[1] === 4 ? F[2] : 0);
    if (veu > 0.05) { x.globalAlpha = veu; for (let i = 0; i < 50; i++) if (Math.sin(t * 2 + i) > -0.6) ret(x, Math.floor(H(i, 5) * vw), Math.floor(H(i, 6) * hz), 1, 1, '#ffffff'); x.globalAlpha = 1; }
    x.globalAlpha = 0.5 * (1 - veu) * (1 - fogo); for (let i = 0; i < 6; i++) { const a = Math.floor((((H(i, 1) * (vw + 160) - S * (0.03 + i * 0.006)) % (vw + 160)) + vw + 160) % (vw + 160)) - 80, b = 12 + Math.floor(H(i, 2) * hz * 0.55); ret(x, a, b, 44, 6, '#ffffff'); ret(x, a + 8, b - 5, 24, 5, '#ffffff'); ret(x, a + 14, b + 6, 34, 3, '#ffffff'); } x.globalAlpha = 1;
    // duas serras, em velocidades diferentes
    for (const [vel, base, alt, i] of [[0.1, hz + 8, 46, 2], [0.24, chao, 34, 3]]) { x.fillStyle = cor(F, i); for (let a = 0; a < vw; a += 2) { const q = (a + Math.floor((S * vel) / 2) * 2) * 0.021 * (i === 2 ? 1 : 1.7) + i * 40, h = Math.round(alt * (0.45 + 0.3 * Math.sin(q) + 0.18 * Math.sin(q * 2.3 + 1) + 0.1 * Math.sin(q * 5.1))); x.fillRect(a, base - h, 2, vh - base + h); } }
    ret(x, 0, chao, vw, vh - chao, cor(F, 4)); ret(x, 0, chao, vw, 2, cor(F, 5));
    // manchas do chão
    for (const [y0, y1, vel, k] of [[chao + 4, via - 6, 0.75, 1], [via + 14, vh, 1.25, 2]]) { const e = Math.floor(S * vel), i0 = Math.floor(e / 14) - 1; for (let i = i0; i < i0 + vw / 14 + 3; i++) ret(x, i * 14 - e + Math.floor(H(i, k) * 10), y0 + Math.floor(H(i, k + 4) * Math.max(1, y1 - y0)), 4 + Math.floor(H(i, 9) * 7), 1, cor(F, 5)); }
    const fila = (y, vel, passo, sal, falta) => { const e = S * vel, i0 = Math.floor((e - 32) / passo); for (let i = i0; i * passo - e < vw + 16; i++) { if (H(i, sal) < falta) continue; const X = Math.round(i * passo - e + H(i, sal + 1) * passo * 0.6), f = faixa((((X - TX) / vel + S) / TOTAL)), l = Ab().REG[reg(f, H(i, sal + 2))].arv, k = l[Math.floor(H(i, sal + 3) * l.length)], q = estacoes().some(([s]) => Math.abs((s - S) * vel + TX + 128 - X) < 120 * vel + 20); if (!q && L[k]) L[k](x, x, X, y + Math.floor(H(i, sal + 4) * 7), i & 255, sal, null); } };
    fila(chao - 10, 0.55, 26, 20, 0.25);
    estacoes().forEach(([s, id]) => estacao(x, Math.round((s - S) + TX + 128), via, CID[id], lv));
    fila(chao + 6, 0.8, 38, 30, 0.45);
    // trilhos
    ret(x, 0, via - 3, vw, 12, '#6b5a4a'); { const e = Math.floor(S) % 10; for (let a = -e; a < vw; a += 10) ret(x, a, via - 1, 5, 9, '#4a3428'); } ret(x, 0, via, vw, 2, '#c0cbdc'); ret(x, 0, via + 2, vw, 1, '#5a6988');
    // o trem, com quem está nele
    const M = G.S.Mundo, gente = [], ja = [4]; gente[4] = G.R.Chars.sheet(G.st.hero.look); let n = 0;
    for (const pid of M.outros.keys()) { const g = M.gente.get(pid); if (!g || !g.look) continue; const l = [3, 5, 1, 7, 0, 2, 6, 8][n++]; if (l == null) break; gente[l] = G.R.Chars.sheet(g.look); ja.push(l); }
    for (let i = 0; i < 9; i++) if (!gente[i] && npc[i]) gente[i] = G.R.Chars.sheet(npc[i]);
    const vel = (onde(t + 0.05) - onde(t)) * 20, by = via + 1 + (vel > 60 && Math.floor(S / 31) % 2 ? -1 : 0);
    ret(x, TX, via + 1, 256, 3, 'rgba(10,7,16,0.4)'); T.trem(x, TX, by, { t, g: S / 5, anda: vel > 20, gente, noite: veu > 0.5 || fogo > 0.5 }); T.fumaca(x, TX + 245, by - 42, t, 14 + vel * 0.3);
    fila(vh - Math.round(vh * 0.13), 1.7, 120, 50, 0.4);
    if (br > 0.05) { x.globalAlpha = br; for (let i = 0; i < 60; i++) ret(x, Math.floor((((H(i, 1) * vw - t * (60 + H(i, 3) * 60) - S * 0.6) % vw) + vw) % vw), Math.floor((H(i, 2) * vh + t * (24 + H(i, 4) * 20)) % vh), 1 + (i % 2), 1 + (i % 2), '#ffffff'); x.globalAlpha = 1; }
    if (fogo > 0.05) { x.globalAlpha = fogo; for (let i = 0; i < 34; i++) ret(x, Math.floor((((H(i, 1) * vw - S * 0.7) % vw) + vw) % vw), vh - Math.floor((H(i, 2) * vh + t * (20 + H(i, 4) * 24)) % vh), 1, 1, i % 3 ? '#f77622' : '#fee761'); x.globalAlpha = 1; }
    x.restore(); R.present(); painel(U, CID, u0, F, lv);
  };
  const estacoes = () => { const n = v.paradas.length - 1; return v.paradas.map((c, i) => [(i / n) * TOTAL, c]); };
  // casas da cidade, plataforma e placa com o nome. cx: o meio da estação
  function estacao(x, cx, via, c, lv) {
    if (cx < -220 || cx > G.Render.vw + 220) return; const ret = G.R.Trem.ret, y = via - 5, tel = { red: '#c0392f', blue: '#3b6ea5', green: '#3e8948', tree: '#2f7a45' };
    const tc = [tel[c.casa] || '#8f563b', tel[c.casa2] || '#5a6988'], par = [['#f0dcb8', '#d6bd92'], ['#a9743f', '#7a4f2a'], ['#f3dfae', '#d9b978'], ['#7a5a52', '#5a3f3a'], ['#6b5f7a', '#4a4058'], ['#dfe9f5', '#b4c4da']][c.i];
    for (let i = 0; i < 7; i++) { const w = 34 + Math.floor(H(i, c.i + 60) * 14), h = 26 + Math.floor(H(i, c.i + 70) * 26), X = cx - 190 + i * 54, Y = y - 16; ret(x, X, Y - h, w, h, par[0]); ret(x, X + w - 6, Y - h, 6, h, par[1]); for (let k = 0; k < 12; k++) ret(x, X - 4 + k, Y - h - k, w + 8 - k * 2, 1, k === 0 ? '#1a1423' : tc[i % 2]); for (let a = X + 5; a < X + w - 9; a += 12) for (let b = Y - h + 6; b < Y - 14; b += 13) { ret(x, a, b, 6, 7, '#3e2731'); ret(x, a + 1, b + 1, 4, 5, H(a - X, i) > 0.4 ? '#fee761' : '#8bb8d8'); } ret(x, X + 6, Y - 11, 8, 11, '#5e3a28'); }
    ret(x, cx - 200, y - 16, 400, 14, '#8b8398'); ret(x, cx - 200, y - 16, 400, 2, '#c0b8cc'); ret(x, cx - 200, y - 4, 400, 6, '#4d4560');
    for (const a of [-150, -50, 50, 150]) { ret(x, cx + a, y - 46, 3, 31, '#3e2731'); ret(x, cx + a - 5, y - 50, 13, 5, '#fee761'); ret(x, cx + a - 6, y - 52, 15, 2, '#3e2731'); }
    const w = G.Font.width(c.n) + 14, X = cx - (w >> 1); ret(x, X - 1, y - 73, w + 2, 17, '#1a1423'); ret(x, X, y - 72, w, 15, '#254a78'); ret(x, X, y - 72, w, 1, '#6f9fce'); ret(x, X + 6, y - 57, 2, 42, '#3a4466'); ret(x, X + w - 8, y - 57, 2, 42, '#3a4466');
    x.save(); if (lv) { x.translate(cx * 2 + 0, 0); x.scale(-1, 1); } G.Font.draw(x, c.n, X + 7, y - 69, '#ffffff'); x.restore();
  }
  function painel(U, CID, u0, F, lv) {
    const cel = U.toque, a = CID[o.a], b = CID[o.b], r = Ab().REG[F[2] < 0.5 ? F[0] : F[1]], tit = a.n + ' > ' + b.n, w = Math.min(U.W - 12, Math.max(U.tw(tit), U.tw(r.n)) + 28), x = Math.round((U.W - w) / 2), y = cel ? 40 : 14;
    U.alpha(0.82, () => U.rect(x, y, w, 30, '#120d1a')); U.rect(x + 8, y, w - 16, 1, U.C.gold); U.text(U.fit(tit, w - 8), U.W / 2, y + 5, U.C.gold2, { align: 'center' }); U.text(r.n, U.W / 2, y + 17, U.C.ink2, { align: 'center' });
    // a linha, com as paradas
    const n = v.paradas.length - 1, lw = Math.min(U.W - 70, 90 + n * 90), lx = Math.round((U.W - lw) / 2), pe = cel && U.H > U.W, ly = U.H - (pe ? 62 : cel ? 40 : 44), X = (u) => Math.round(lx + (lv ? 1 - u : u) * lw);
    U.alpha(0.82, () => U.rect(lx - 34, ly - 14, lw + 68, 36, '#120d1a')); U.rect(lx, ly, lw, 2, '#5a6988'); const p = X(Math.min(1, u0)); U.rect(Math.min(X(0), p), ly, Math.abs(p - X(0)), 2, U.C.gold);
    v.paradas.forEach((c, i) => { const q = X(i / n), foi = u0 >= i / n - 0.001; U.rect(q - 3, ly - 3, 7, 8, '#0f0b14'); U.rect(q - 2, ly - 2, 5, 6, foi ? U.C.gold : '#8b9bb4'); U.text(U.fit(CID[c].n.split(' ').pop(), lw / n - 2), q, ly + 9, i === n ? U.C.gold2 : foi ? U.C.ink : U.C.mute, { align: 'center' }); });
    U.rect(p - 5, ly - 9, 11, 6, '#c0392f'); U.rect(p + (lv ? -7 : 5), ly - 7, 3, 4, '#fee761'); U.rect(p + (lv ? -3 : 1), ly - 12, 3, 3, '#1a1423');
    const s = cel ? 'Toque para chegar logo' : 'E chegar logo'; if (t > 1.6 && !sai) U.alpha(0.7, () => U.text(s, U.W / 2, U.H - (pe ? 32 : 14), U.C.ink2, { align: 'center' }));
    if (U.mpress && !U.consumed && !G.Render.trans) { U.consumed = true; tocou = true; }
  }
  C.estado = () => ({ t, DUR, S, TOTAL, v });
  return C;
})();

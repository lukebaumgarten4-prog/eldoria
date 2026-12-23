// =====================================================================
//  ELDORIA · tela de título (Novo jogo, Continuar, Jogar online, Configurações)
// =====================================================================
{
const TI = { mouse: 'free' };
G.SC.title = TI;
let t = 0, bg = null, bgKey = '', tS = 3, tw = 320, th = 180, hx = 198, view = 'main', stars = [], flies = [];
G.R.aoPerder(() => { bgKey = ''; });
function buildBg() {
  const R = G.Render, U = G.UI, un = (v) => v * U.k / tS;   // un: da medida da interface para a medida do cenário
  const cel = U.toque, pe = cel && U.H > U.W;
  tS = pe ? Math.max(1, Math.round(R.W / 125)) : cel ? Math.max(1, Math.round(R.H / 130)) : Math.max(2, Math.round(R.H / 180)); tw = Math.ceil(R.W / tS); th = Math.ceil(R.H / tS);
  const key = tw + 'x' + th + 'x' + U.W + 'x' + U.H; if (bgKey === key) return; bgKey = key;
  hx = cel ? Math.round(tw * (pe ? 0.5 : 0.36)) : Math.max(Math.round(tw * 0.62), Math.ceil(un(U.W / 2 + 80)) + 14);   // o herói fica sempre ao lado dos botões, nunca atrás
  const { c, x } = G.R.mkCanvas(tw, th);
  const g = x.createLinearGradient(0, 0, 0, th); g.addColorStop(0, '#0b0716'); g.addColorStop(0.45, '#2b1636'); g.addColorStop(0.7, '#5a2a4a'); g.addColorStop(1, '#1a1423');
  x.fillStyle = g; x.fillRect(0, 0, tw, th);
  // lua
  const mx = Math.round(tw * 0.85), my = Math.round(th * 0.13);
  x.fillStyle = 'rgba(254,231,97,0.12)'; x.beginPath(); x.arc(mx, my, 22, 0, 7); x.fill();
  x.fillStyle = '#f4ecd8'; x.beginPath(); x.arc(mx, my, 11, 0, 7); x.fill();
  x.fillStyle = '#c9b896'; x.fillRect(mx - 4, my - 3, 3, 2); x.fillRect(mx + 3, my + 2, 2, 2);
  // montanhas
  const ridge = (base, amp, f, col, seed) => { x.fillStyle = col; for (let X = 0; X < tw; X++) { const h = amp * (0.5 + 0.5 * Math.sin(X * f + seed)) + amp * 0.4 * Math.sin(X * f * 2.7 + seed * 2); x.fillRect(X, Math.round(base - h), 1, th); } };
  ridge(th * 0.62, th * 0.16, 0.021, '#3a1f4a', 1); ridge(th * 0.7, th * 0.12, 0.034, '#2b1636', 4);
  // castelo de Valdoria ao longe
  const cx = Math.round(tw * 0.3), cy = Math.round(th * 0.6);
  x.fillStyle = '#1f1028';
  x.fillRect(cx - 16, cy - 18, 32, 18); x.fillRect(cx - 22, cy - 26, 8, 26); x.fillRect(cx + 14, cy - 26, 8, 26); x.fillRect(cx - 5, cy - 36, 10, 36);
  for (let i = -22; i < 22; i += 4) x.fillRect(cx + i, cy - 21, 2, 3);
  x.fillStyle = '#feae34'; x.fillRect(cx - 1, cy - 30, 2, 2); x.fillRect(cx - 19, cy - 20, 2, 2); x.fillRect(cx + 17, cy - 21, 2, 2); x.fillRect(cx + 4, cy - 10, 2, 2);
  // floresta
  x.fillStyle = '#140c1c';
  for (let X = 0; X < tw; X += 5) { const h = 10 + ((X * 37) % 11); x.fillRect(X, th * 0.78 - h, 3, h + 2); x.fillRect(X - 1, th * 0.78 - h + 3, 5, h); }
  x.fillRect(0, Math.round(th * 0.78), tw, th);
  // colina do herói
  x.fillStyle = '#0d0812'; x.beginPath(); x.ellipse(hx, th * 1.02, tw * 0.3, th * 0.17, 0, 0, 7); x.fill();
  bg = c;
  // nenhuma estrela atrás do título: um pontinho em cima de uma letra parece acento
  const mt = un(cel && !pe ? U.W * 0.29 : U.W / 2), tit = [mt - un(108), un(U.H * (cel ? 0.1 : 0.14) - 6), mt + un(108), un(U.H * 0.14 + 76)];
  stars = []; while (stars.length < 90) { const s = { x: Math.random() * tw, y: Math.random() * th * 0.55, p: Math.random() * 6, b: Math.random() < 0.15 }; if (s.x < tit[0] || s.x > tit[2] || s.y < tit[1] || s.y > tit[3]) stars.push(s); }
  flies = []; for (let i = 0; i < 18; i++) flies.push({ x: Math.random() * tw, y: th * (0.7 + Math.random() * 0.25), p: Math.random() * 6 });
}
// celular: em pé, um botão embaixo do outro; deitado, o título de um lado e os botões do outro
let cfgAba = 'cfg', temSalvo = false, tSalvo = -9;
function haSalvo() { if (G.time - tSalvo > 2 || G.time < tSalvo) { tSalvo = G.time; temSalvo = G.S.Save.any(); } return temSalvo; } // ler os salvamentos a cada quadro pesaria à toa
function tituloCel() {
  const U = G.UI, K = G.Kit, C = U.C, pe = U.H > U.W, mv = G.On.movimento(), has = haSalvo();
  if (view !== 'main') {
    const q = K.janela('Configurações'); if (q.fecha) { view = 'main'; return; }
    const r = K.faixas(q.x, q.y, q.w, 24, [['cfg', 'Ajustes'], ['como', 'Como jogar']], cfgAba); if (r) cfgAba = r;
    U.panel(q.x, q.y + 27, q.w, q.h - 27, 'inset');
    (cfgAba === 'cfg' ? G.ajustesCel : G.comoJogar)('tit' + cfgAba, q.x + 3, q.y + 29, q.w - 6, q.h - 31, true);
    return;
  }
  const cx = pe ? U.W / 2 : Math.round(U.W * 0.29), s = Math.min(5, Math.floor((pe ? U.W - 10 : U.W * 0.54) / U.tw('ELDORIA'))), ty = Math.round(U.H * (pe ? 0.1 : 0.14));
  U.text('ELDORIA', cx, ty, '#feae34', { s, align: 'center', shc: '#3e2731' });
  U.text('Os Selos do Vazio', cx, ty + s * 10 + 3, '#f4ecd8', { s: U.W * (pe ? 1 : 0.54) >= U.tw('Os Selos do Vazio') * 2 + 8 ? 2 : 1, align: 'center' });
  const bw = pe ? Math.min(U.W - 36, 210) : Math.min(210, Math.floor(U.W * 0.38)), bx = pe ? Math.round((U.W - bw) / 2) : Math.round(U.W * 0.78 - bw / 2), convite = G.On.temPartilha(), n = convite ? 6 : 5, extra = mv ? 11 : 0;
  const bh = pe ? clamp(Math.floor((U.H * (U.H < 370 ? 0.44 : 0.48)) / n) - 4, 24, 31) : clamp(Math.floor((U.H - 10 - extra) / n) - 4, 20, 31), alto = n * (bh + 4) + extra; let y = pe ? Math.round(U.H * 0.34) : Math.round((U.H - alto) / 2);
  if (U.btn(bx, y, bw, bh, 'Novo jogo', { icon: 'star', sel: !has })) { G.A.unlock(); G.A.music('title'); G.Render.startTrans('fade', 0.6, () => G.scene.replace(G.SC.create)); }
  y += bh + 4;
  if (U.btn(bx, y, bw, bh, 'Continuar', { icon: 'save', dis: !has, sel: has })) { G.A.unlock(); G.scene.push(G.SC.saveui, { mode: 'load', title: 'Continuar' }); }
  y += bh + 4;
  if (U.btn(bx, y, bw, bh, 'Jogar online', { icon: 'party' })) { G.A.unlock(); G.scene.replace(G.SC.online); }
  y += bh + 4;
  if (mv) { const w = U.tw(mv.t) + 9, x = Math.round(bx + (bw - w) / 2); U.rect(x, y + 2, 5, 5, mv.c); U.text(mv.t, x + 9, y, C.ink2); y += extra; }
  if (U.btn(bx, y, bw, bh, 'Conta', { icon: 'key' })) G.Conta.abre();
  G.Conta.ponto(bx, y, bw, bh);
  y += bh + 4;
  if (U.btn(bx, y, bw, bh, 'Configurações', { icon: 'gear' })) { G.A.unlock(); view = 'cfg'; }
  y += bh + 4;
  if (convite) G.On.botaoPartilha(bx, y, bw, bh);
  if (pe) U.text('Um RPG original com regras inspiradas em D&D', U.W / 2, U.H - 24, C.ink2, { align: 'center' });
  U.text('versão ' + String(G.BUILD || 'dev').slice(0, 6), pe ? U.W / 2 : 6, U.H - 13, C.mute, { align: pe ? 'center' : 'left' });
}
TI.inicio = () => view === 'main';
TI.enter = function () { view = 'main'; tSalvo = -9; G.A.music('title'); G.inBattle = false; t = 0; G.On.vigia(); G.S.Conta.envia(); };
G.on('conta', () => { tSalvo = -9; });
TI.update = function (dt) { t += dt; if (G.Input.p('Escape') && view !== 'main') view = 'main'; };
TI.draw = function () {
  buildBg();
  const R = G.Render, x = R.wx;
  // usa o canvas de mundo como área de rascunho
  x.drawImage(bg, 0, 0);
  for (const s of stars) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * (s.b ? 2.5 : 1) + s.p)); x.globalAlpha = a; x.fillStyle = s.b ? '#fee761' : '#f4ecd8'; x.fillRect(Math.round(s.x), Math.round(s.y), 1, 1); }
  x.globalAlpha = 1;
  // fenda do Vazio no céu
  const rx = Math.round(tw * 0.18), ry = Math.round(th * 0.12), pul = 0.5 + 0.5 * Math.sin(t * 1.4);
  x.fillStyle = 'rgba(138,75,209,' + (0.18 + pul * 0.12) + ')'; x.fillRect(rx - 14, ry - 2, 28, 5); x.fillRect(rx - 8, ry - 5, 16, 11);
  x.fillStyle = '#d68ee8'; x.fillRect(rx - 10, ry, 20, 1); x.fillStyle = '#1a0f24'; x.fillRect(rx - 6, ry, 12, 1);
  // herói na colina (classe aleatória que muda devagar)
  const cls = G.D.CLASS_ORDER[Math.floor(t / 4) % 12];
  const sh = G.R.Chars.sheet(G.LOOKS[cls]);
  x.drawImage(sh, 0, 72, 16, 24, hx - 8, Math.round(th * 0.86) - 22, 16, 24);
  for (const f of flies) { f.x += Math.sin(t * 0.7 + f.p) * 0.2; f.y += Math.cos(t * 0.9 + f.p) * 0.15; const a = (Math.sin(t * 3 + f.p * 4) + 1) / 2; x.globalAlpha = a; x.fillStyle = '#a8e05f'; x.fillRect(Math.round(f.x), Math.round(f.y), 1, 1); }
  x.globalAlpha = 1;
  R.ctx.imageSmoothingEnabled = false;
  R.ctx.drawImage(R.wc, 0, 0, tw, th, 0, 0, tw * tS, th * tS);
  const U = G.UI;
  if (U.toque) { tituloCel(); return; }
  const ty = Math.round(U.H * 0.14);
  U.text('ELDORIA', U.W / 2, ty, '#feae34', { s: 5, align: 'center', shc: '#3e2731' });
  U.text('Os Selos do Vazio', U.W / 2, ty + 52, '#f4ecd8', { s: 2, align: 'center' });
  const bx = Math.round(U.W / 2 - 80);
  let y = Math.round(U.H * 0.5), livre = true;
  if (view === 'main') {
    const has = haSalvo();
    if (U.btn(bx, y, 160, 22, 'Novo jogo', { icon: 'star' })) { G.A.unlock(); G.A.music('title'); G.Render.startTrans('fade', 0.6, () => G.scene.replace(G.SC.create)); }
    y += 28;
    if (U.btn(bx, y, 160, 22, 'Continuar', { icon: 'save', dis: !has, tip: has ? 'Carregar um jogo salvo' : 'Nenhum jogo salvo ainda' })) { G.A.unlock(); G.scene.push(G.SC.saveui, { mode: 'load', title: 'Continuar' }); }
    y += 28;
    if (U.btn(bx, y, 160, 22, 'Jogar online', { icon: 'party', tip: 'Um mundo de exploração e masmorras com outras pessoas, com um personagem separado da história' })) { G.A.unlock(); G.scene.replace(G.SC.online); }
    const mv = G.On.movimento(); if (mv) { U.rect(bx + 167, y + 9, 4, 4, mv.c); U.text(U.fit(mv.t, U.W - bx - 178), bx + 175, y + 7, U.C.ink2); }
    y += 28;
    if (U.btn(bx, y, 160, 22, 'Configurações', { icon: 'gear' })) { G.A.unlock(); view = 'cfg'; }
  } else {
    const w = Math.min(U.W - 20, 330), px = Math.round(U.W / 2 - w / 2), h = 28 + G.linhasAjustes() * 20;
    y = Math.min(y, U.H - 10 - h); livre = y + h < U.H - 24;
    U.panel(px, y - 8, w, h);
    U.text('Configurações', U.W / 2, y - 2, U.C.gold, { align: 'center' });
    G.drawSettings(px + 12, y + 14, w - 24);
    if (U.btn(px + w - 60, y - 5, 54, 15, 'Voltar')) view = 'main';
  }
  if (view === 'main') { G.On.botaoPartilha(U.W - 122, 6, 116, 17); G.Conta.botao(6, 6); }
  if (livre) U.text('Exploração: W A S D · E interagir · F lutar · Esc menu     Batalha: mouse', U.W / 2, U.H - 26, U.C.ink2, { align: 'center' });
  U.text('Um RPG original em pixel art com regras inspiradas em D&D', U.W / 2, U.H - 14, U.C.mute, { align: 'center' });
  if (U.W > 480) U.text('versão ' + String(G.BUILD || 'dev').slice(0, 6), 6, U.H - 14, U.C.mute); // para comparar com quem vai jogar junto
};
} // fim do escopo

// abre todas as telas de menu com um save de fim de jogo, aperta botões ao acaso e anota textos que passam da borda
// node tests/robo/macaco.js <largura> <altura> <porta> <segundos> [save feito pelo historia.js]
const { launch, sleep, SAIDA, PAGINA } = require('./cdp.js'), fs = require('fs'), path = require('path'); const [W, H, PORTA, SEG, SAVE] = [+process.argv[2] || 1280, +process.argv[3] || 720, +process.argv[4] || 9660, +process.argv[5] || 20, path.resolve(SAIDA, process.argv[6] || 'cap_5_guerreiro.json')];
const PAG = () => {
  const U = G.UI, b0 = U.btn, t0 = U.text, c0 = U.clip, k0 = U.click, r0 = U.rect; const M = (window.MAC = { over: {}, sai: {}, erros: [], engole: {}, cliques: 0, telas: {}, dep: 0 });
  let lista = [], ant = [], alvo = null, area = []; const rq = window.requestAnimationFrame.bind(window), zera = () => { area = []; rq(zera); }; rq(zera); const topo = () => Object.keys(G.SC).find((k) => G.SC[k] === G.scene.top) || '?';
  U.btn = function (x, y, w, h, label, o) {
    o = o || {}; const tw = label ? U.tw(label) : 0; let ini = x + w / 2 - tw / 2, fim = x + w / 2 + tw / 2;
    if (o.icon) { if (o.left) { ini = x + 18; fim = ini + tw; } else { ini += 7; fim += 7; if (label && ini - 14 < x + 1) M.over[topo() + ' · ' + label + ' (ícone, falta ' + Math.ceil(x + 1 - ini + 14) + ')'] = 1; } } else if (o.left) { ini = x + 5; fim = ini + tw; }
    if (label && (fim > x + w - 1 || ini < x + 1)) M.over[topo() + ' · ' + label + ' (passa ' + Math.ceil(Math.max(fim - x - w + 1, x + 1 - ini)) + ')'] = (M.over[topo() + ' · ' + label] || 0) + 1;
    if (label && o.sub && fim > x + w - 4 - U.tw(o.sub) - 2) M.over[topo() + ' · ' + label + ' × ' + o.sub] = 1;
    if (y + h > U.H + 1 || x + w > U.W + 1 || x < -1 || y < -1) if (!M.dep) M.sai[topo() + ' · botão ' + label] = 1;
    const r = b0.call(U, x, y, w, h, label, o); if (!o.dis) { for (const q of area) if (x >= q[0] && y >= q[1] && x + w <= q[0] + q[2] && y + h <= q[1] + q[3] && q[4] === topo() && !M.dep0) M.engole[topo() + ' · "' + label + '" dentro de "' + q[5] + '"'] = 1; if (!o.fundo) area.push([x, y, w, h, topo(), label]); lista.push([x, y, label]); if (alvo && alvo[0] === x && alvo[1] === y && alvo[2] === label) { alvo = null; M.cliques++; return true; } } return r; };
  U.click = function (x, y, w, h) { const r = k0.call(U, x, y, w, h); area.push([x, y, w, h, topo(), 'c']); lista.push([x, y, 'c' + w]); if (alvo && alvo[0] === x && alvo[1] === y && alvo[2] === 'c' + w) { alvo = null; M.cliques++; return true; } return r; };
  U.clip = function (x, y, w, h, fn) { M.dep++; try { c0.call(U, x, y, w, h, fn); } finally { M.dep--; } };
  U.text = function (s, x, y, col, o) { o = o || {}; if (!M.dep && s && !/explore|title/.test(topo())) { const w = U.tw(s, o.s), a = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x; if (a < -1 || a + w > U.W + 1 || y + 7 > U.H || y < -2) M.sai[topo() + ' · ' + String(s).slice(0, 50)] = 1; if (/undefined|NaN|\[object|[{}]/.test(s)) M.erros.push(topo() + ' texto: ' + s); } return t0.call(U, s, x, y, col, o); };
  const TELAS = [() => abre('char'), () => abre('tree'), () => abre('party'), () => abre('inv'), () => abre('map'), () => abre('diary'), () => abre('sys'), () => G.scene.push(G.SC.shop, 'ub_loja'), () => G.scene.push(G.SC.shop, 'ub_forja'), () => G.scene.push(G.SC.shop, 'vd_mercado'), () => G.scene.push(G.SC.inn, 45), () => G.scene.push(G.SC.guild, { town: 'valdoria' }), () => G.scene.push(G.SC.guild, { town: 'ultimo_bastiao' }), () => G.scene.push(G.SC.trainer), () => G.scene.push(G.SC.saveui, { mode: 'save' })];
  const abre = (t) => { G.scene.push(G.SC.menu, { tab: t }); }; let nt = -1, desde = 0; window.addEventListener('error', (e) => M.erros.push(String(e.message)));
  const seed = { s: 5 }; const ri = (n) => { seed.s = (seed.s * 1103515245 + 12345) & 0x7fffffff; return Math.floor(seed.s / 0x7fffffff * n); };
  const PROIB = /Voltar ao título|Sair do jogo|^Sair$|Carregar|Apagar|^✕|Tela cheia|Baixar|Copiar|Importar/i;
  M.passo = () => { try { // chamado de poucos em poucos quadros
    ant = lista; lista = []; const top = topo(); M.telas[top] = (M.telas[top] || 0) + 1;
    if (top === 'title' || top === 'gameover' || top === 'online' || top === 'battle') { G.S.Save.load('auto'); G.scene.replace(G.SC.explore); return; }
    if (top === 'explore' || performance.now() - desde > M.tempo) { let g = 0; while (G.scene.top !== G.SC.explore && g++ < 8) G.scene.pop(); if (G.scene.top === G.SC.explore && !G.Render.trans) { nt = (nt + 1) % TELAS.length; desde = performance.now(); TELAS[nt](); } return; }
    U.mx = ri(U.W); U.my = ri(U.H); G.Input.mx = U.mx * U.k; G.Input.my = U.my * U.k; const L = ant.filter((b) => !PROIB.test(String(b[2]))); if (L.length) alvo = L[ri(L.length)]; } catch (e) { M.erros.push(e.message + ' ' + String(e.stack).split('\n')[1]); } };
};
(async () => { const b = await launch({ port: PORTA }); const p = await b.page(PAGINA, { w: W, h: H, incognito: true });
  try { await p.waitFor('window.G&&G.scene&&G.scene.top===G.SC.title', 20000); const S = JSON.parse(fs.readFileSync(SAVE, 'utf8'));
    await p.eval(`G.settings.music=0;G.settings.sfx=0;G.settings.lockMouse=false;localStorage.setItem(${JSON.stringify(S.k)},${JSON.stringify(S.v)});G.S.Save.load('auto');G.scene.replace(G.SC.explore);1`); await sleep(1200);
    await p.eval('(' + PAG.toString() + `)();MAC.tempo=${Math.round(SEG * 1000 / 15)};window.__m=setInterval(MAC.passo,45);1`); await sleep(SEG * 1000 + 400);
    const r = await p.eval('clearInterval(window.__m);JSON.stringify({over:Object.keys(MAC.over),sai:Object.keys(MAC.sai),engole:Object.keys(MAC.engole),erros:[...new Set(MAC.erros)].slice(0,12),cliques:MAC.cliques,telas:MAC.telas,ui:[G.UI.W,G.UI.H,G.UI.k]})').then(JSON.parse);
    console.log(W + 'x' + H, 'ui', r.ui.join('/'), 'cliques', r.cliques, JSON.stringify(r.telas)); console.log(' apertados:', r.over.length); r.over.slice(0, 40).forEach((x) => console.log('   ', x)); console.log(' fora da tela:', r.sai.length); r.sai.slice(0, 25).forEach((x) => console.log('   ', x)); console.log(' engolidos:', r.engole.length); r.engole.slice(0, 30).forEach((x) => console.log('   ', x)); console.log(' erros:', r.erros.length, r.erros.join(' | ').slice(0, 900), p.errs.length, p.errs.slice(0, 3).join(' | ').slice(0, 500));
    await p.shot(path.join(SAIDA, 'mac_' + W + '.png')); } catch (e) { console.log('PAROU', e.message); } await p.fecha ? 0 : 0; try { await b.close(); } catch (e) { } process.exit(0); })();

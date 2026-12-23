// joga um capítulo inteiro da história no navegador, andando, conversando e lutando de verdade
// node jogar.js <capítulo> [classe] [porta] [lado=0|1]      CELULAR=galaxy joga pelo toque (nomes em cdp.js)
const { launch, sleep, SAIDA, PAGINA } = require('./cdp.js'), fs = require('fs'), path = require('path');
const CAP = process.argv[2], CLS = process.argv[3] || 'guerreiro', PORTA = +process.argv[4] || 9600, LADO = process.argv[5] === '1', CELULAR = process.env.CELULAR || '', NOME = (process.env.NOME || '') + (CELULAR ? '_' + CELULAR : '');
const passos = require('./passos.js')(LADO);
(async () => {
  const b = await launch({ port: PORTA }); const T0 = Date.now();
  const p = await b.page(PAGINA, { w: 1000, h: 640, celular: CELULAR, incognito: true, before: "window.__raf=[];window.requestAnimationFrame=(f)=>{window.__raf.push(f);return 1};setInterval(()=>{if(!window.__motor){const l=window.__raf.splice(0);for(const f of l)f(performance.now())}},16);" });
  try {
    await p.waitFor('window.G&&G.scene&&G.scene.top===G.SC.title', 20000);
    await p.eval(fs.readFileSync(path.join(__dirname, 'robo_pagina.js'), 'utf8') + ';1');
    await p.eval('G.settings.music=0;G.settings.sfx=0;G.settings.lockMouse=false;ROBO.liga();1');
    if (CELULAR && !(await p.eval('G.Cel.on'))) throw new Error('o jogo não reconheceu o celular');
    const ant = path.join(SAIDA, 'cap_' + (+CAP - 1) + '_' + CLS + (LADO ? '_l' : '') + NOME + '.json');
    if (CAP === '1') await p.eval(`G.S.Game.newGame('${CLS}',null,{name:'Robo',g:'f'});G.scene.replace(G.SC.explore,{newGame:true});1`);
    else await p.eval(`localStorage.setItem(${JSON.stringify(JSON.parse(fs.readFileSync(ant, 'utf8')).k)},${JSON.stringify(JSON.parse(fs.readFileSync(ant, 'utf8')).v)});G.S.Save.load('auto');G.scene.replace(G.SC.explore);1`);
    const L = passos[CAP]; if (!L) throw new Error('capítulo ' + CAP + ' não existe');
    await p.eval(`(()=>{const L=${JSON.stringify(L)};ROBO.S.fila=L;ROBO.S.i=0;ROBO.S.pronto=false;ROBO.S.cacar=${+process.env.CACAR || 0};return 1})()`);
    let vistos = 0; const lim = (+process.env.LIM || 85) * 1000;
    for (;;) {
      await sleep(400); const s = await p.eval(`(()=>{const S=ROBO.S;return {log:S.log.slice(${vistos}),pronto:S.pronto,erro:S.erro,i:S.i,passo:S.passo&&S.passo.nome,mapa:G.SC.explore.mapId(),xy:G.SC.explore.player()&&[G.SC.explore.player().x,G.SC.explore.player().y],top:Object.keys(G.SC).find(k=>G.SC[k]===G.scene.top)}})()`);
      for (const l of s.log) console.log(l); vistos += s.log.length;
      if (s.pronto) break;
      if (Date.now() - T0 > lim) { console.log('TEMPO ESGOTADO em', s.passo, s.mapa, s.xy, s.top, await p.eval('JSON.stringify([ROBO.S.atual,ROBO.S.quadros,ROBO.S.ultima&&ROBO.S.ultima.slice(0,80)])')); await p.shot(path.join(SAIDA, 'robo_erro_' + CAP + '.png')); break; }
    }
    const r = await p.eval(`(()=>{const S=ROBO.S;G.SC.explore.syncWorld&&G.SC.explore.syncWorld();G.S.Save.write('auto');const k=Object.keys(localStorage).find(k=>/auto/.test(k));const L=S.hpFim;return {k,v:localStorage.getItem(k),erro:S.erro,barrou:S.barrou,derrotas:S.derrotas,lutas:S.lutas,pocoes:S.pocoes,est:S.est,falas:S.falas,Tm:{robo:Math.round(S.Tm.robo),jogo:Math.round(S.Tm.jogo)},quadros:S.quadros,fim:S.viuFim,times:S.times||{},hp:L,grupo:G.S.Party.members().map(c=>c.name+' '+c.lvl),ouro:G.st.gold,min:Math.round(G.st.time/60),q:Object.fromEntries(Object.entries(G.st.quests).map(([a,b])=>[a,b.done?'fim':b.stage]))}})()`);
    fs.writeFileSync(path.join(SAIDA, 'cap_' + CAP + '_' + CLS + (LADO ? '_l' : '') + NOME + '.json'), JSON.stringify({ k: r.k, v: r.v }));
    fs.writeFileSync(path.join(SAIDA, 'time_' + CAP + '_' + CLS + (LADO ? '_l' : '') + NOME + '.json'), JSON.stringify(r.times));
    const med = r.hp.length ? Math.round(r.hp.reduce((a, x) => a + x[1], 0) / r.hp.length) : 0;
    console.log('— cap', CAP, CLS, '| erro:', r.erro || 'nenhum', '| barrou:', r.barrou.join(' ') || 'nada', '| derrotas:', JSON.stringify(r.derrotas), '\n  lutas', r.lutas, 'vida média depois da luta', med + '%', 'poções', r.pocoes, JSON.stringify(r.est), 'ouro', r.ouro, 'minutos de jogo', r.min, 'falas', r.falas, 'quadros', r.quadros, JSON.stringify(r.Tm), 'em', Math.round((Date.now() - T0) / 1000) + 's', '\n  grupo', r.grupo.join(', '), '\n  missões', JSON.stringify(r.q));
    const cur = (n) => n.replace(/ da Mão Cinzenta| de Astraleth| Corrompid[oa]| do Vazio| Fraturada/g, ''); console.log('  chefes:', r.hp.filter((x) => x[7]).map((x) => cur(x[0]) + ' ' + x[1] + '% (pior ' + x[8] + '%, quedas ' + x[9] + ') nv' + x[2] + ' r' + x[4] + (x[6] !== 'victory' ? ' ' + x[6] : '')).join(' ; ')); const N = r.hp.filter((x) => !x[7]); console.log('  comuns:', N.length, 'média', N.length ? Math.round(N.reduce((a, x) => a + x[1], 0) / N.length) + '%' : '-', 'rodadas', N.length ? (N.reduce((a, x) => a + x[4], 0) / N.length).toFixed(1) : '-', 'quedas', N.reduce((a, x) => a + x[9], 0), '| piores momentos:', N.slice().sort((a, b) => a[8] - b[8]).slice(0, 4).map((x) => cur(x[0]) + ' ' + x[8] + '% nv' + x[2]).join(' ; '));
  } catch (e) { console.log('FALHOU', e.message); await p.shot(path.join(SAIDA, 'robo_erro_' + CAP + '.png')).catch(() => {}); }
  if (p.errs.length) console.log('ERROS DA PÁGINA', p.errs.slice(0, 4)); const c = p.logs.filter((l) => /^(error|warning)/.test(l)); if (c.length) console.log('CONSOLE', c.slice(0, 6));
  await b.close();
})();

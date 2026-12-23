// =====================================================================
//  Eldoria · testes da conta (node tests/conta.js [parte] [de-ate])
//  Aparelhos, internet, relógio e servidores são simulados: ver
//  tests/aparelhos.js. A regra que não pode quebrar em caso nenhum:
//  o que foi salvo em um aparelho nunca some.
// =====================================================================
const nc = require('crypto'), load = require('./load.js'), { Mundo, sorte } = require('./aparelhos.js');
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; if (fails < 40) console.log('  FALHA: ' + m); } return !!c; };
const section = (n) => console.log('· ' + n);
const chaves = new Map(); // as contas já feitas, para não repetir as 120 mil voltas

// ------------------------------------------------------------ a cifra, conferida com a do Node e com os vetores oficiais
function testeCifra() {
  section('cifra da conta');
  const { G } = load({ quiet: true, conta: true }), C = G.S.Cifra, H = (b) => Buffer.from(b).toString('hex'), rb = (n) => new Uint8Array(nc.randomBytes(n));
  for (let i = 0; i < 300; i++) { const b = rb(i < 200 ? i : i * 13); ok(H(C.sha256(b)) === nc.createHash('sha256').update(b).digest('hex'), 'sha256 de ' + b.length); }
  for (let i = 0; i < 60; i++) { const k = rb(1 + i * 3), b = rb(i * 5); ok(H(C.hmac(k, b)) === nc.createHmac('sha256', k).update(b).digest('hex'), 'hmac ' + i); }
  for (const v of [1, 2, 1000]) ok(H(C.pbkdf2(C.deTexto('K7MR4XTD9HWACP3E'), C.deTexto('eldoria/conta/1'), v)) === nc.pbkdf2Sync('K7MR4XTD9HWACP3E', 'eldoria/conta/1', v, 32, 'sha256').toString('hex'), 'pbkdf2 ' + v);
  for (let i = 0; i < 80; i++) { const k = rb(32), iv = rb(12), d = rb(i * 7), c = nc.createCipheriv('chacha20', k, Buffer.concat([Buffer.alloc(4), iv])); ok(H(C.chacha(k, iv, d)) === H(Buffer.concat([c.update(d), c.final()])), 'chacha20 de ' + d.length); }
  // vetores oficiais da assinatura (BIP 340): chave, pública, sorteio, recado, assinatura
  const Z = '0'.repeat(64), F = 'F'.repeat(64);
  for (const [sk, pk, aux, msg, sig] of [
    ['3'.padStart(64, '0'), 'F9308A019258C31049344F85F89D5229B531C845836F99B08601F113BCE036F9', Z, Z, 'E907831F80848D1069A5371B402410364BDF1C5F8307B0084C55F1CE2DCA821525F66A4A85EA8B71E482A74F382D2CE5EBEEE8FDB2172F477DF4900D310536C0'],
    ['B7E151628AED2A6ABF7158809CF4F3C762E7160F38B4DA56A784D9045190CFEF', 'DFF1D77F2A671C5F36183726DB2341BE58FEAE1DA2DECED843240F7B502BA659', '1'.padStart(64, '0'), '243F6A8885A308D313198A2E03707344A4093822299F31D0082EFA98EC4E6C89', '6896BD60EEAE296DB48A229FF71DFE071BDE413E6D43F917DC8DCF8C78DE33418906D11AC976ABCCB20B091292BFF4EA897EFCB639EA871CFA95F6DE339E4B0A'],
    ['C90FDAA22168C234C4C6628B80DC1CD129024E088A67CC74020BBEA63B14E5C9', 'DD308AFEC5777E13121FA72B9CC1B7CC0139715309B086C960E18FD969774EB8', 'C87AA53824B4D7AE2EB035A2B5BBBCCC080E76CDC6D1692C4B0B62D798E6D906', '7E2D58D8B3BCDF1ABADEC7829054F90DDA9805AAB56C77333024B9D0A508B75C', '5831AAEED7B44BB74E5EAB94BA9D4294C49BCF2A60728D8B4C200F50DD313C1BAB745879A5AD954A72C45A91C3A51D3C7ADEA98D82F8481E0E1E03674A6F3FB7'],
    ['0B432B2677937381AEF05BB02A66ECD012773062CF3FA2549E44F58ED2401710', '25D1DFF95105F5253C4022F628A996AD3A0D95FBF21D468A1B33F8C160D8F517', F, F, '7EB0509757E246F19449885651611CB965ECC1A187DD51B64FDA1EDC9637D5EC97582B9CB13DB3933705B32BA982AF5AF25FD78881EBB32771FC5922EFC66EA3'],
  ]) { ok(H(C.publica(C.deHex(sk.toLowerCase()))).toUpperCase() === pk, 'chave pública'); ok(H(C.assina(C.deHex(msg.toLowerCase()), C.deHex(sk.toLowerCase()), C.deHex(aux.toLowerCase()))).toUpperCase() === sig, 'assinatura'); }
  for (let i = 0; i < 160; i++) { const n = Math.floor(Math.random() * (i < 40 ? 14 : 4000)), d = new Uint8Array(n); for (let j = 0; j < n; j++) d[j] = i % 3 ? 97 + Math.floor(Math.random() * (i % 3 === 1 ? 3 : 20)) : Math.random() * 256; ok(H(C.expande(C.compacta(d), 1e5)) === H(d), 'compactar ' + n); ok(H(C.deB64(C.paraB64(d))) === H(d), 'base64 ' + n); }
  const k = C.sorteio(32), l = C.lacra(k, C.deTexto('uma aventura'), 'auto'); ok(C.paraTexto(C.abre(k, l, 'auto')) === 'uma aventura', 'abre o próprio lacre');
  ok(C.abre(k, l, '1') === null && C.abre(C.sorteio(32), l, 'auto') === null, 'outro espaço ou outra chave não abrem');
  for (let i = 0; i < l.length; i++) { const x = l.slice(); x[i] ^= 1 << (i % 8); ok(C.abre(k, x, 'auto') === null, 'adulterado no byte ' + i); }
  let lixo = 0; for (let i = 0; i < 400; i++) try { C.expande(rb(1 + (i % 90)), 5000); lixo++; } catch (e) { lixo++; } ok(lixo === 400, 'lixo não trava');
  let rec = false; try { C.expande(C.compacta(new Uint8Array(90000)), 5000); } catch (e) { rec = true; } ok(rec, 'há um limite para o que se expande');
}

// ------------------------------------------------------------ o código
function testeCodigo() {
  section('código da conta');
  const { G } = load({ quiet: true, conta: true }), C = G.S.Conta, vistos = new Set(), L = '3479ACDEFHJKMNPQRTWXY'; let troca = 0, erra = 0;
  for (let i = 0; i < 400; i++) {
    const c = C.novoCodigo(); vistos.add(c); ok(/^[3479ACDEFHJKMNPQRTWXY]{16}$/.test(c) && C.certo(c), 'forma do código ' + c); ok(/^(.{4}-){3}.{4}$/.test(C.mostra(c)), 'em grupos de quatro');
    ok(C.limpa(C.mostra(c)) === c && C.limpa(c.toLowerCase()) === c && C.limpa('  ' + C.mostra(c).replace(/-/g, ' ') + '\n') === c, 'com traços, sem traços, em minúsculas');
    ok(C.limpa('Meu código é ' + C.mostra(c).toLowerCase() + ', não perde!') === c, 'no meio de uma mensagem');
    const p = i % 16, x = L[(L.indexOf(c[p]) + 1 + (i % 20)) % 21]; if (x !== c[p]) { troca++; if (!C.certo(c.slice(0, p) + x + c.slice(p + 1))) erra++; }
  }
  ok(vistos.size === 400, 'nenhum repetido'); ok(erra === troca, 'uma letra trocada é sempre percebida: ' + erra + ' de ' + troca);
}

// ------------------------------------------------------------ uma gravação automática por aventura, sem conta nenhuma
function testeGuardados() {
  section('guardados, sem conta');
  const { G } = load({ quiet: true }), S = G.S.Save, K = S.KEY, gs = () => S.guardados().map((g) => g.data.st.hero.name + ':' + g.data.st.stats.steps).sort().join(' ');
  const nova = (cls, nome, passos, tempo) => { G.S.Game.newGame(cls, null, { name: nome }); G.st.time = tempo || 500; G.st.stats.steps = passos || 800; G.st.gold += 5; return G.st.av; };
  const joga = (n, slot) => { G.st.stats.steps = n; G.st.gold += 7; S.write(slot || 'auto'); };
  const a = nova('mago', 'Aldo'); S.write('auto'); ok(S.abre(K + 'auto').st.av === a && !gs(), 'a primeira aventura não gera cópia');
  const b = nova('bardo', 'Bia'); S.write('auto'); ok(gs() === 'Aldo:800', 'começar outra guarda a anterior: ' + gs()); joga(900); ok(gs() === 'Aldo:800', 'seguir jogando não mexe nos guardados');
  ok(S.any() && S.latest().data.st.hero.name === 'Bia', 'continuar abre a última');
  ok(S.load('g' + a) && G.st.hero.name === 'Aldo' && S.abre(K + 'auto').st.av === a, 'um guardado volta a ser o automático'); ok(gs() === 'Bia:900', 'e o que estava lá vira guardado: ' + gs());
  joga(1000); S.write('1'); nova('ladino', 'Caio', 40, 60); S.write('auto'); ok(gs() === 'Bia:900', 'o que já está num espaço manual não ganha cópia: ' + gs());
  nova('monge', 'Duda'); S.write('auto'); ok(gs() === 'Bia:900', 'aventura de um minuto não vira guardado: ' + gs());
  S.load('1'); S.write('auto'); ok(gs() === 'Bia:900 Duda:800', 'abrir um espaço manual guarda a outra: ' + gs());
  joga(1500); S.load('1'); joga(1010); ok(gs() === 'Bia:900 Duda:800', 'voltar atrás na mesma aventura não cria cópia: ' + gs());
  const d = JSON.parse(S.lsGet(K + 'auto')); d.st.stats.steps = 1300; d.st.li.outro = 3; const sr = S.separa(d); ok(/^g\w+r\w+$/.test(sr), 'cópia de outro caminho'); joga(2000); ok(gs() === 'Aldo:1300 Bia:900 Duda:800', 'não some quando o automático avança: ' + gs());
  S.load(sr); ok(G.st.stats.steps === 1300 && gs() === 'Aldo:2000 Bia:900 Duda:800' && !S.lsGet(K + sr), 'trocar de caminho guarda o outro: ' + gs());
  S.apaga('g' + b); ok(gs() === 'Aldo:2000 Duda:800', 'apagar um guardado'); S.apaga('1'); ok(S.lsGet(K + '1'), 'os espaços manuais não se apagam por aí');
  // duas abas no mesmo navegador
  const antes = S.lsGet(K + 'auto'), o = JSON.parse(antes); o.st.li.aba = 1; o.st.gold = 7777; S.lsSet(K + 'auto', JSON.stringify(o)); G.st.gold += 3; ok(S.quieto() === false && S.abre(K + 'auto').st.gold === 7777, 'a gravação silenciosa não passa por cima da outra aba');
  ok(S.guardados().some((g) => g.data.st.gold === G.st.gold), 'e o que havia nesta fica à parte');
  // salvamentos de antes de haver número de aventura e linhagem
  for (const k of S.chaves('eldoria.').concat(K + 'auto.antes')) S.lsDel(k);
  nova('mago', 'Velho'); S.write('1'); joga(1200); nova('mago', 'Outro'); S.write('2'); G.S.Online.create('1', 'mago', null, { name: 'Vivo' }); const KS = [K + 'auto', K + '1', K + '2', 'eldoria.online.1'];
  for (const k of KS) { const q = JSON.parse(S.lsGet(k)); delete q.st.av; delete q.st.li; S.lsSet(k, JSON.stringify(q)); }
  S.adota(); const q = KS.map((k) => S.abre(k).st); ok(q[0].av && q[0].av === q[1].av && q[2].av && q[2].av !== q[1].av && q[3].av && q[3].av !== q[2].av, 'os antigos ganham número: a mesma aventura, o mesmo'); ok(q.every((s) => Object.keys(s.li).length === 1), 'e linhagem');
  const era = KS.map((k) => S.lsGet(k)).join(); S.adota(); ok(KS.map((k) => S.lsGet(k)).join() === era, 'só uma vez');
  ok(S.load('auto') && G.st.hero.name === 'Velho' && G.st.stats.steps === 1200, 'e abrem como sempre');
}

// ------------------------------------------------------------ casos dirigidos entre aparelhos
const nomes = (a) => { const e = a.espacos(), o = {}; for (const k in e) o[k] = e[k].st.hero.name; return o; };
const lista = (a) => Object.values(nomes(a)).sort().join(' ');
const iguais = (a, b) => JSON.stringify(a.sigs()) === JSON.stringify(b.sigs());
const tudo = (a) => { const e = a.C.estado(); return !!(e && e.ok); };
async function par(m, o) { // computador e celular já na mesma conta
  const pc = m.aparelho('pc', o && o.pc).abre(), cel = m.aparelho('cel', Object.assign({ tipo: 'celular' }, o && o.cel)).abre();
  if (o && o.antes) o.antes(pc, cel);
  const c = await m.espera(pc.C.cria()); await m.anda(4000); const e = await m.espera(cel.C.entra(pc.C.codigo)); await m.anda(6000);
  ok(c.ok && e.ok, 'criar e entrar: ' + (c.why || '') + (e.why || '')); return [pc, cel, c, e];
}
const novo = (o) => new Mundo(Object.assign({ chaves }, o));
const CASOS = {
  async 'o que já estava em cada aparelho continua'() {
    const m = novo(), [pc, cel, c, e] = await par(m, { antes(p, q) { p.nova('mago', 'Aldo'); p.joga(5); p.salva('1'); p.joga(3); p.titulo(); q.nova('bardo', 'Bia'); q.joga(2); q.salva('1'); q.joga(1); q.salva('2'); q.nova('monge', 'Caio'); q.joga(4); q.titulo(); q.G.S.Online.create('1', 'ladino', null, { name: 'Duda' }); q.G.S.Online.write(); q.titulo(); } });
    ok(c.res.foram.length === 2, 'o computador levou os dois: ' + c.res.foram); ok(['Aldo', 'Bia', 'Caio', 'Duda'].every((n) => lista(cel).includes(n)), 'no celular há os de lá e os daqui: ' + cel.resumo());
    ok(iguais(pc, cel), 'os dois ficam iguais: ' + pc.resumo() + ' || ' + cel.resumo()); ok([...m.gravadas].every((x) => pc.marcas().has(x) && cel.marcas().has(x)), 'nada do que se jogou some'); ok(tudo(pc) && tudo(cel), 'e tudo guardado na conta');
    ok(nomes(cel).auto === undefined && nomes(cel)['save.1'] === 'Aldo' && nomes(cel)['save.2'] === 'Bia', 'quem tinha ido mais longe fica no espaço, o outro vira guardado: ' + JSON.stringify(nomes(cel))); ok(e.res.copias.length >= 1, 'e a pessoa é avisada das cópias');
    ok(JSON.stringify(cel.C.resumo()) === JSON.stringify(pc.C.resumo()) && pc.C.resumo()[1] === 1, 'o resumo conta aventuras e personagens');
  },
  async 'continuar no celular e depois no computador'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); p.titulo(); } });
    for (let i = 0; i < 3; i++) { cel.carrega('auto'); cel.joga(3); cel.titulo(); cel.fecha(); await m.anda(3000); pc.fecha(); pc.abre(); await m.anda(5000); ok(iguais(pc, cel) && pc.marcas().size === m.gravadas.size, 'volta ' + i + ', no computador: ' + pc.resumo()); pc.carrega('auto'); pc.joga(2); pc.fecha(); await m.anda(3000); cel.abre(); await m.anda(5000); ok(iguais(pc, cel) && cel.marcas().size === m.gravadas.size, 'volta ' + i + ', no celular: ' + cel.resumo()); }
    ok(Object.keys(nomes(pc)).join() === 'save.auto', 'sem cópias à toa: ' + pc.resumo());
  },
  async 'o computador ficou aberto em casa'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); } });
    cel.carrega('auto'); cel.joga(6); for (let i = 0; i < 40; i++) { await m.anda(60000); pc.G.st.time += 60; pc.G.guarda(0); cel.G.st.time += 60; cel.G.guarda(0); } // o jogo aberto grava de minuto em minuto, com ou sem gente
    cel.titulo(); await m.anda(5000); ok(pc.C.outro && pc.C.outro.ap.n === 'celular', 'o computador percebe que a aventura seguiu no celular'); const n = cel.marcas().size;
    ok(pc.C.vai() && pc.marcas().size === n && pc.G.st.flags['m' + m.marca], 'continuar de lá traz tudo'); pc.joga(1); pc.titulo(); await m.anda(5000); ok(iguais(pc, cel) && !Object.keys(nomes(cel)).some((k) => k.startsWith('save.g')), 'sem deixar cópia: ' + cel.resumo());
  },
  async 'jogou nos dois sem escolher: ficar neste aparelho'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); } });
    cel.carrega('auto'); cel.joga(6); cel.titulo(); await m.anda(4000); ok(!!pc.C.outro, 'percebe'); pc.joga(2); await m.anda(60000); pc.joga(2); ok(pc.C.fica(), 'ficar'); await m.anda(60000); pc.titulo(); await m.anda(4000);
    ok(iguais(pc, cel) && pc.marcas().size === m.gravadas.size, 'os dois caminhos ficam: ' + pc.resumo()); ok(pc.S.abre(pc.S.KEY + 'auto').st.flags['m' + m.marca], 'e o escolhido é o automático'); ok(Object.keys(nomes(pc)).length === 2, 'um guardado, e só um: ' + pc.resumo());
  },
  async 'os dois sem internet, na mesma aventura'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); p.salva('2'); p.titulo(); } });
    pc.rede(false); cel.rede(false); pc.carrega('auto'); pc.joga(4); pc.salva('2'); pc.titulo(); cel.carrega('auto'); cel.joga(7); cel.salva('2'); cel.titulo(); await m.anda(3600e3); ok(!tudo(pc) && /Sem ligação/.test(pc.C.estado().t), 'sem internet: ' + pc.C.estado().t);
    pc.rede(true); await m.anda(20000); cel.rede(true); await m.anda(60000); ok(iguais(pc, cel) && pc.marcas().size === m.gravadas.size, 'nada some: ' + pc.resumo() + ' || ' + cel.resumo()); ok(tudo(pc) && tudo(cel), 'e tudo guardado');
    ok(pc.avisos.concat(cel.avisos).some((t) => /duas versões/.test(t)), 'com aviso');
  },
  async 'apagar vale para todos, mas nunca o que foi jogado depois'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(3); p.nova('bardo', 'Bia'); p.joga(3); p.titulo(); } }), g = pc.S.guardados()[0].slot;
    ok(cel.S.guardados().length === 1, 'o guardado foi para o celular'); cel.S.apaga(g); await m.anda(5000); ok(!pc.S.guardados().length && !cel.S.guardados().length, 'apagado no celular, some no computador');
    cel.G.S.Online.create('2', 'mago', null, { name: 'Vivo' }); cel.jogo = true; cel.joga(2, false); cel.G.S.Online.write(); cel.titulo(); await m.anda(5000); ok(nomes(pc)['online.2'] === 'Vivo', 'o personagem online também anda'); pc.rede(false); pc.G.S.Online.erase('2'); cel.G.S.Online.enter('2'); cel.jogo = true; cel.joga(2, false); cel.G.S.Online.write(); cel.titulo(); await m.anda(60000); pc.rede(true); await m.anda(20000);
    ok(nomes(pc)['online.2'] === 'Vivo' && nomes(cel)['online.2'] === 'Vivo', 'jogado depois de apagado noutro lugar: volta'); cel.G.S.Online.erase('2'); await m.anda(5000); ok(!nomes(pc)['online.2'], 'apagado de verdade, some');
  },
  async 'o mesmo personagem online em dois aparelhos'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.G.S.Online.create('1', 'mago', null, { name: 'Vivo' }); p.jogo = true; p.joga(3, false); p.G.S.Online.write(); } });
    cel.G.S.Online.enter('1'); cel.jogo = true; cel.joga(5, false); cel.G.S.Online.write(); cel.C.envia(); await m.anda(4000); ok(/celular/.test(pc.tirado) && !pc.jogo, 'o computador sai do mundo e diz por quê: ' + pc.tirado); cel.titulo(); await m.anda(4000); ok(iguais(pc, cel) && tudo(pc), 'iguais: ' + pc.resumo());
    pc.rede(false); cel.rede(false); for (const a of [pc, cel]) { a.G.S.Online.enter('1'); a.jogo = true; a.joga(2, false); a.G.S.Online.write(); a.titulo(); } pc.rede(true); await m.anda(20000); cel.rede(true); await m.anda(60000);
    ok(iguais(pc, cel) && Object.keys(nomes(pc)).length === 2, 'dois caminhos: os dois personagens ficam, em espaços diferentes: ' + pc.resumo()); ok(pc.marcas().size === m.marca, 'com tudo o que cada um fez');
  },
  async 'aparelho sem espaço'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p, q) { q.nova('bardo', 'Bia'); q.joga(3); q.salva('3'); q.titulo(); q.cota = 9000; for (const [k, v] of q.disco) q.cota += k.length + v.length; for (let i = 1; i < 9; i++) { p.nova('mago', 'Aldo' + i); p.joga(4); } p.titulo(); } });
    const da = nomes(cel); ok(Object.values(da).includes('Bia'), 'o que havia no celular fica: ' + cel.resumo()); ok(cel.C.estado().t === 'Falta espaço', 'e ele avisa: ' + cel.C.estado().t); ok(tudo(pc) && lista(pc).includes('Bia'), 'o computador tem tudo: ' + pc.resumo());
    cel.cota = Infinity; for (const g of cel.S.guardados().slice(0, 1)) cel.S.apaga(g.slot); await m.anda(20000); ok(iguais(pc, cel) && tudo(cel), 'abriu lugar: o resto vem: ' + pc.resumo() + ' || ' + cel.resumo());
  },
  async 'duas abas no mesmo navegador'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); p.titulo(); } }), aba = m.aparelho('aba', { disco: pc.disco }).abre(); await m.anda(4000); ok(aba.C.tem, 'a outra aba já abre na conta');
    pc.carrega('auto'); aba.carrega('auto'); pc.joga(3); aba.joga(2); pc.joga(1); await m.anda(200000); pc.titulo(); aba.titulo(); await m.anda(10000); ok(iguais(pc, cel) && pc.marcas().size === m.gravadas.size, 'o que se fez em cada aba fica: ' + pc.resumo() + ' || ' + cel.resumo());
  },
  async 'sair da conta e voltar'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); p.salva('1'); p.titulo(); } }), cod = pc.C.codigo, antes = JSON.stringify(cel.sigs()); cel.C.sai(); ok(!cel.C.tem && JSON.stringify(cel.sigs()) === antes, 'sair não tira nada do aparelho');
    cel.carrega('1'); cel.joga(2); cel.titulo(); pc.carrega('auto'); pc.joga(1); pc.titulo(); await m.anda(9000); ok(!iguais(pc, cel), 'fora da conta, cada um na sua'); const e = await m.espera(cel.C.entra(cod)); await m.anda(9000); ok(e.ok && iguais(pc, cel) && pc.marcas().size === m.gravadas.size, 'de volta, os dois caminhos ficam: ' + pc.resumo()); ok(Object.keys(nomes(pc)).length === 3, 'sem cópias a mais: ' + pc.resumo());
    cel.C.sai(); await m.anda(3000); const f = await m.espera(cel.C.entra(cod)); ok(f.ok && !f.res.copias.length && iguais(pc, cel), 'sair e entrar sem jogar não cria nada'); cel.fecha(); cel.abre(); ok(cel.C.tem && cel.C.codigo === cod, 'e a conta fica depois de fechar o jogo');
  },
  async 'fora da conta, gravou outra coisa no mesmo lugar'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); p.salva('1'); p.titulo(); p.G.S.Online.create('1', 'ladino', null, { name: 'Vivo' }); p.G.st.flags.m9001 = 1; p.G.S.Online.write(); p.titulo(); } }), cod = pc.C.codigo;
    cel.C.sai(); await m.anda(3000); cel.nova('bardo', 'Bia'); cel.joga(9); cel.salva('1'); cel.titulo(); cel.G.S.Online.erase('1'); cel.G.S.Online.create('1', 'monge', null, { name: 'Duda' }); cel.G.S.Online.write(); cel.titulo(); await m.anda(3000); ok(lista(pc) === 'Aldo Aldo Vivo', 'o que se faz fora da conta não mexe nela: ' + lista(pc));
    const f = await m.espera(cel.C.entra(cod)); await m.anda(6000); ok(f.ok && iguais(pc, cel) && ['Aldo', 'Bia', 'Duda', 'Vivo'].every((n) => lista(pc).includes(n)), 'ao entrar de novo, os dois lados ficam: ' + pc.resumo() + ' || ' + cel.resumo()); ok(pc.marcas().size === m.gravadas.size && tudo(pc) && tudo(cel), 'sem perder nada');
    cel.C.sai(); cel.carrega('1'); cel.joga(3); cel.salva('1'); cel.titulo(); const n = Object.keys(cel.espacos()).length, g = await m.espera(cel.C.entra(cod)); await m.anda(6000); ok(g.ok && !g.res.copias.length && iguais(pc, cel) && Object.keys(pc.espacos()).length === n && pc.marcas().size === m.gravadas.size, 'e quem só seguiu em frente não ganha cópia: ' + pc.resumo());
  },
  async 'relógios errados'() {
    for (const [a, b] of [[10 * 864e5, 0], [0, 10 * 864e5], [-400 * 864e5, 0], [0, -400 * 864e5], [3600e3, -3600e3]]) {
      const m = novo(), [pc, cel] = await par(m, { pc: { adianta: a }, cel: { adianta: b }, antes(p, q) { p.nova('mago', 'Aldo'); p.joga(5); p.titulo(); q.nova('bardo', 'Bia'); q.joga(2); q.titulo(); } }); await m.anda(60000);
      for (let i = 0; i < 2; i++) { cel.carrega('auto'); cel.joga(2); cel.titulo(); await m.anda(30000); pc.carrega('auto'); pc.joga(2); pc.titulo(); await m.anda(30000); } ok(iguais(pc, cel) && tudo(pc) && tudo(cel) && pc.marcas().size === m.gravadas.size && Object.keys(nomes(pc)).length === 2, 'relógios ' + [a, b].map((x) => x / 864e5 + 'd').join(' e ') + ': ' + pc.resumo() + ' || ' + cel.resumo());
    }
  },
  async 'salvamentos de antes da conta'() {
    const m = novo(), pc = m.aparelho('pc').abre(); pc.nova('mago', 'Aldo'); pc.joga(5); pc.salva('1'); pc.joga(2); pc.fecha(); for (const [k, v] of pc.disco) if (/save/.test(k)) { const d = JSON.parse(v); delete d.st.av; delete d.st.li; pc.disco.set(k, JSON.stringify(d)); }
    const cel = m.aparelho('cel', { tipo: 'celular', disco: new Map(pc.disco) }).abre(); pc.abre(); const c = await m.espera(pc.C.cria()); await m.anda(4000); await m.espera(cel.C.entra(pc.C.codigo)); await m.anda(8000); ok(c.ok && iguais(pc, cel) && tudo(cel) && pc.marcas().size === 7, 'entram na conta: ' + pc.resumo());
    cel.carrega('auto'); cel.joga(2); cel.titulo(); await m.anda(5000); ok(iguais(pc, cel) && pc.marcas().size === 9, 'e seguem andando juntos: ' + pc.resumo());
  },
  async 'fechar de repente'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); p.titulo(); } }); cel.carrega('auto'); cel.joga(3); cel.fecha(true); await m.anda(3600e3); ok(cel.marcas().size === 8 && pc.marcas().size === 5, 'não deu tempo de ir para a conta, mas está no celular');
    pc.fecha(true); pc.abre(); await m.anda(5000); cel.abre(); await m.anda(8000); ok(iguais(pc, cel) && pc.marcas().size === 8, 'ao abrir de novo, vai: ' + pc.resumo());
  },
  async 'servidores que caem, recusam e esquecem'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(5); p.salva('1'); p.titulo(); } }), S = [...m.servidores.values()];
    for (const s of S.slice(0, 6)) { s.fora = true; s.derruba(); } pc.carrega('auto'); pc.joga(2); pc.titulo(); await m.anda(30000); cel.C.atualiza(true); await m.anda(30000); ok(iguais(pc, cel), 'com um só de pé, ainda anda'); for (const s of S) s.fora = false;
    for (const s of S.slice(0, 5)) s.ev.clear(); pc.fecha(); cel.fecha(); pc.abre(); await m.anda(30000); ok(S.every((s) => s.ev.size === 3), 'o que esqueceram é reposto: ' + S.map((s) => s.ev.size)); cel.abre(); await m.anda(9000); ok(iguais(pc, cel), 'e nada muda nos aparelhos');
    for (const s of S.slice(0, 5)) s.nega = 'blocked: not on white list'; pc.carrega('auto'); pc.joga(2); pc.titulo(); await m.anda(900e3); ok(tudo(pc) && iguais(pc, cel), 'dois que aceitam bastam para seguir: ' + pc.C.estado().t + ' || ' + pc.resumo() + ' || ' + cel.resumo());
    for (const s of S) s.nega = 'blocked: not on white list'; pc.carrega('auto'); pc.joga(2); pc.titulo(); await m.anda(30000); ok(!tudo(pc) && pc.C.N.falta === 1, 'todos recusam: não diz que guardou'); for (const s of S) s.nega = ''; await m.anda(1300e3); ok(tudo(pc) && iguais(pc, cel), 'e tenta de novo sozinho');
    for (const s of S) s.mudo = true; pc.carrega('auto'); pc.joga(1); pc.titulo(); await m.anda(90000); ok(!tudo(pc), 'servidores mudos: não diz que guardou'); for (const s of S) s.mudo = false; await m.anda(200000); ok(tudo(pc) && iguais(pc, cel), 'voltaram a falar: ' + pc.C.estado().t);
  },
  async 'o que se diz a quem erra o código'() {
    const m = novo(), pc = m.aparelho('pc').abre(), cel = m.aparelho('cel', { tipo: 'celular' }).abre(), diz = async (t) => (await m.espera(cel.C.entra(t))).why; pc.nova('mago', 'Aldo'); pc.joga(2); cel.nova('bardo', 'Bia'); cel.joga(2); const era = cel.resumo();
    ok(/Digite o código/.test(await diz('')), 'vazio'); ok(/Faltam 12/.test(await diz('K7MR')), 'curto'); const falso = cel.C.novoCodigo(); ok(/não confere/.test(await diz(falso.slice(0, 15) + (falso[15] === 'A' ? 'C' : 'A'))), 'letra trocada'); ok(/Não achei uma conta/.test(await diz(falso)), 'conta que não existe');
    cel.rede(false); ok(/Sem ligação/.test(await diz(falso)), 'sem internet'); cel.rede(true); ok(!cel.C.tem && cel.resumo() === era && !cel.disco.has('eldoria.conta'), 'e nada muda no aparelho');
    await m.espera(pc.C.cria()); await m.anda(4000); const p = cel.C.entra(pc.C.codigo); cel.C.desiste(); const q = await m.espera(p); ok(!q.ok && !q.why && !cel.C.tem, 'desistir no meio'); ok((await m.espera(cel.C.entra(pc.C.codigo))).ok, 'e depois entrar');
  },
  async 'conta vazia'() { const m = novo(), [pc, cel] = await par(m); ok(tudo(pc) && tudo(cel), 'dá para criar sem jogo nenhum e entrar nela'); cel.nova('mago', 'Aldo'); cel.joga(3); cel.titulo(); await m.anda(5000); ok(iguais(pc, cel) && lista(pc) === 'Aldo', 'e o primeiro jogo aparece no outro'); },
  async 'jogo de uma versão mais nova'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(3); p.titulo(); } }), Co = pc.G.S.Cofre, r = pc.C.N, reg = { v: 2, k: '3', vv: { futuro00: 9 }, at: 1, ap: { id: 'futuro00', n: 'celular' }, d: 'formato que ninguém conhece ainda' }; r.cofre.poe(reg); await m.anda(4000);
    ok(cel.C.estado().t === 'Jogo desatualizado', 'avisa para recarregar: ' + cel.C.estado().t); cel.carrega('auto'); cel.joga(1); cel.salva('3'); await m.anda(9000); const tem = [...m.servidores.values()][0].ev.size; ok(tem === 3, 'e não apaga o que não entende: ' + tem); ok(Co.compara({ a: 1 }, { a: 1, b: 1 }) === -1, 'versões');
  },
  async 'recados de quem não é da conta'() {
    const m = novo(), [pc, cel] = await par(m, { antes(p) { p.nova('mago', 'Aldo'); p.joga(3); p.titulo(); } }), S = [...m.servidores.values()], um = [...S[0].ev.values()][0], era = JSON.stringify(cel.sigs());
    for (const s of S) { let i = 0; for (const x of [{ content: 'AAAA' }, { content: um.content.slice(0, -8) + 'AAAAAAA=' }, { tags: [] }, { tags: null }, { content: 7 }, { created_at: 'x' }, { tags: [['d', 'zz']] }]) s.ev.set('mau' + ++i, Object.assign({}, um, { id: 'mau' + i }, x)); }
    cel.fecha(); cel.abre(); await m.anda(9000); ok(JSON.stringify(cel.sigs()) === era && tudo(cel), 'lixo no servidor não muda nada');
  },
};
async function testeAparelhos(filtro) {
  section('aparelhos');
  for (const n in CASOS) { if (filtro && !n.includes(filtro)) continue; const f = fails; try { await CASOS[n](); } catch (e) { ok(false, n + ': ' + (e && e.stack)); } if (fails > f) console.log('  ^ ' + n); }
}

// ------------------------------------------------------------ a conta do Claude, no link publicado
class Nuvem { // a área particular de uma pessoa na página
  constructor(m, o) { this.m = m; this.d = new Map(); this.ouve = new Set(); Object.assign(this, { nega: '', lat: 60, demora: 300, id: 'u_teste', gravou: 0, cheia: 1e9 }, o); }
  claude(ap) {
    const N = this, rel = this.m.rel, foto = (k, v) => ({ id: k, exists: true, data: () => v, metadata: { fromCache: false, hasPendingWrites: false } });
    const avisa = (o, l) => rel.em(N.lat, () => { if (N.ouve.has(o) && ap.internet !== false) o.f({ docs: [...N.d].map(([k, v]) => foto(k, v)), docChanges: () => l, metadata: { fromCache: false, hasPendingWrites: false } }); });
    N.avisa = N.avisa || []; N.avisa.push((k, v) => { for (const o of N.ouve) if (o.ap === ap) avisa(o, [{ type: 'modified', doc: foto(k, v) }]); });
    const col = (c) => {
      if (c !== 'data/users/' + N.id) throw new TypeError('caminho');
      return {
        doc: (k) => ({ set: (v) => new Promise((sim, nao) => { v = JSON.parse(JSON.stringify(v)); rel.em(N.lat, () => { if (ap.internet === false) return nao({ code: 'unavailable' }); if (N.nega) return nao({ code: N.nega }); if (JSON.stringify(v).length > 256 * 1024) return nao({ code: 'invalid_argument' }); if (N.d.size >= N.cheia && !N.d.has(k)) return nao({ code: 'quota_exceeded' }); N.d.set(k, v); N.gravou++; for (const f of N.avisa) f(k, v); sim(); }); }) }),
        onSnapshot: (f) => { const o = { f, ap }; N.ouve.add(o); avisa(o, [...N.d].map(([k, v]) => ({ type: 'added', doc: foto(k, v) }))); return () => N.ouve.delete(o); },
      };
    };
    return { use: (n) => new Promise((f) => rel.em(N.demora, () => f(n === 'user' ? { id: () => Promise.resolve(N.id) } : n === 'db' && !N.sem ? { collection: col } : null))) };
  }
}
async function testeClaude() {
  section('conta do Claude');
  { const m = novo({ servidores: 0 }), N = new Nuvem(m), pc = m.aparelho('pc'), cel = m.aparelho('cel', { tipo: 'celular' }); pc.claude = N.claude(pc); cel.claude = N.claude(cel); pc.abre(); pc.nova('mago', 'Aldo'); pc.joga(4); pc.titulo(); await m.anda(3000); ok(pc.C.tem && pc.C.tipo === 'claude' && pc.C.codigo === '' && tudo(pc), 'entra sozinho e guarda: ' + JSON.stringify(pc.C.estado()));
    cel.abre(); cel.nova('bardo', 'Bia'); cel.joga(2); cel.titulo(); await m.anda(3000); ok(iguais(pc, cel) && lista(cel) === 'Aldo Bia' && tudo(cel), 'o celular ganha o do computador sem perder o seu: ' + cel.resumo()); for (let i = 0; i < 3; i++) { cel.carrega('auto'); cel.joga(2); cel.titulo(); await m.anda(2000); pc.carrega('auto'); pc.joga(2); pc.titulo(); await m.anda(2000); } ok(iguais(pc, cel) && pc.marcas().size === m.gravadas.size, 'vai e volta: ' + pc.resumo());
    const n = N.gravou; await m.anda(600e3); ok(N.gravou === n, 'parado, não grava nada'); const fora = pc.S.guardados()[0], tirou = Object.keys(fora.data.st.flags).filter((f) => /^m\d/.test(f)).length; pc.S.apaga(fora.slot); await m.anda(3000); ok(iguais(pc, cel) && !cel.S.guardados().length, 'apagar também vale'); ok(m.contas === 0 && [...N.d.keys()].every((k) => /^s-/.test(k)), 'só na área da pessoa');
    pc.internet = cel.internet = false; pc.carrega('auto'); pc.joga(3); pc.titulo(); cel.carrega('auto'); cel.joga(5); cel.titulo(); await m.anda(30000); ok(!tudo(pc), 'sem internet não diz que guardou'); pc.internet = cel.internet = true; await m.anda(60000); ok(iguais(pc, cel) && pc.marcas().size === m.gravadas.size - tirou, 'os dois caminhos ficam: ' + pc.resumo() + ' || ' + cel.resumo()); }
  { const m = novo({ servidores: 0 }), N = new Nuvem(m, { demora: 50000 }), pc = m.aparelho('pc'), cel = m.aparelho('cel'); cel.claude = new Proxy(N.claude(cel), {}); pc.claude = N.claude(pc); cel.abre(); cel.nova('bardo', 'Bia'); cel.joga(5); cel.titulo(); await m.anda(60000); pc.abre(); ok(pc.C.espera() && pc.C.estado().t === 'Procurando a sua conta…', 'espera um instante'); await m.anda(8000); ok(!pc.C.espera(), 'mas não para sempre'); pc.nova('mago', 'Aldo'); pc.joga(3); await m.anda(60000); ok(pc.C.tem && pc.G.st.hero.name === 'Aldo' && !pc.C.outro, 'a conta chega com o jogo aberto e não troca o que está na tela'); pc.joga(1); pc.titulo(); await m.anda(3000); ok(iguais(pc, cel) && lista(pc) === 'Aldo Bia', 'e os dois ficam: ' + pc.resumo()); }
  { const m = novo({ servidores: 0 }), N = new Nuvem(m, { nega: 'invalid_argument' }), pc = m.aparelho('pc'); pc.claude = N.claude(pc); pc.abre(); pc.nova('mago', 'Aldo'); pc.joga(3); pc.titulo(); await m.anda(9000); ok(!pc.C.tem && pc.C.estado().t === 'Salvo só neste aparelho' && lista(pc) === 'Aldo', 'quem só pode olhar a página joga e salva no aparelho'); }
  { const m = novo({ servidores: 0 }), N = new Nuvem(m, { sem: true }), pc = m.aparelho('pc'); pc.claude = N.claude(pc); pc.abre(); await m.anda(9000); ok(!pc.C.tem && pc.C.estado().t === 'Salvo só neste aparelho' && !pc.C.espera(), 'sem a área particular, idem'); }
  { const m = novo({ servidores: 0 }), N = new Nuvem(m, { cheia: 2 }), pc = m.aparelho('pc'); pc.claude = N.claude(pc); pc.abre(); for (let i = 0; i < 4; i++) { pc.nova('mago', 'Aldo' + i); pc.joga(3); } pc.titulo(); await m.anda(9000); ok(pc.C.estado().t === 'Falta espaço', 'conta cheia: ' + pc.C.estado().t); ok(lista(pc).split(' ').length === 4, 'e nada some do aparelho'); }
}

// ------------------------------------------------------------ aparelhos fazendo coisas ao acaso
// No fim, com tudo ligado de novo: todos iguais, tudo guardado, e nenhuma marca que chegou ao disco pode ter sumido
async function sessao(sem) {
  const r = sorte(sem * 7919), int = (n) => Math.floor(r() * n), um = (l) => l[int(l.length)], CL = ['mago', 'bardo', 'monge', 'ladino'];
  const m = novo({ semente: sem, semAssinar: true, servidores: um([3, 5, 7]) }), S = [...m.servidores.values()];
  const L = Array.from({ length: 2 + int(3) }, (_, i) => m.aparelho('P' + (i + 1), { tipo: um(['computador', 'celular', 'tablet']), adianta: um([0, 0, 0, 90e3, -120e3, 3 * 3600e3, -864e5, 10 * 864e5]) }).abre()); let cod = '', n = 0;
  const solta = r() < 0.5; // nestas, há quem saia da conta, grave outra coisa por cima e entre de novo (e os servidores não esquecem nem recusam nada)
  const cru = (a, k) => k + '=' + a.S.lsGet(k), deixou = (a, k) => !a.C.tem && a.deixou && a.S.lsGet(k) && a.deixou.has(cru(a, k)); // o que estava ali já foi para a conta antes de sair
  const contem = (a, s) => { const v = a.S.abre(a.S.KEY + s); return !v || a.S.tem({ st: a.G.st }, v); }; // salvar por cima só do que já está contido: o resto seria jogar fora de propósito
  const acao = async (a) => {
    const x = r(), G = a.G, on = () => (G.st.online ? G.S.Online.write() : a.S.write('auto'));
    if (!a.aberto) { if (x < 0.5) a.abre(); return; }
    if (a.jogo && a.C.outro && r() < 0.6) { a.mexe(); if (r() < 0.5) a.C.vai(); else a.C.fica(); return; }
    if (!cod && x < 0.08) { if ((await m.espera(a.C.cria())).ok) cod = a.C.codigo; return; }
    if (solta && a.C.tem && a.C.fase === 'viva' && r() < 0.05) { a.deixou = new Set(a.C.N.falta ? [] : a.S.chaves('eldoria.').map((k) => cru(a, k))); a.C.sai(); m.sairam = (m.sairam | 0) + 1; return; }
    if (cod && !a.C.tem && x < (a.deixou ? 0.07 : 0.25)) { await m.espera(a.C.entra(cod)); return; }
    if (x < 0.30) { const s = um(['1', '2', '3']); if (a.jogo && !G.st.online && (contem(a, s) || deixou(a, a.S.KEY + s))) a.salva(s); return; }
    if (x < 0.36) { a.rede(!a.internet); return; }
    if (x < 0.42) { a.fecha(r() < 0.3); return; }
    if (x < 0.46) { const q = um(S); q.fora = !q.fora; if (q.fora) q.derruba(); return; }
    if (x < 0.48) { const q = um(S); if (!solta && S.filter((z) => z.ev.size).length > 1) q.ev.clear(); return; }
    if (x < 0.50) { const q = um(S); if (solta) return; q.nega = q.nega ? '' : um(['blocked: not allowed', 'rate-limited: slow down', 'invalid: no']); if (q.nega) q.negou = true; return; }
    if (a.jogo) { if (x < 0.56) a.titulo(); else if (x < 0.62) { a.anda(1 + int(9)); if (r() < 0.6) on(); } else { a.joga(1 + int(4), false); if (r() < 0.85) on(); } return; }
    if (x < 0.62) { a.nova(um(CL), a.nome + (++n)); a.joga(3); return; }
    const ls = G.S.Online.list(); if (x < 0.70) { const v = ls.find((q) => q.data && deixou(a, 'eldoria.online.' + q.slot)); if (v && r() < 0.6) G.S.Online.erase(v.slot); const l = v || ls.find((q) => !q.data); if (l && !G.S.Online.read(l.slot)) { a.mexe(); G.S.Online.create(l.slot, um(CL), null, { name: a.nome + 'on' + (++n) }); a.jogo = true; a.joga(2, false); on(); } return; }
    if (x < 0.78) { const l = ls.filter((q) => q.data); if (l.length) { a.mexe(); G.S.Online.enter(um(l).slot); a.jogo = true; } return; }
    const l = a.S.list().concat(a.S.guardados()).filter((q) => q.data), au = a.S.abre(a.S.KEY + 'auto'), q = l.length && um(l);
    if (q && !(au && q.slot !== 'auto' && q.data.st.av === au.st.av && q.slot[0] !== 'g' && !a.S.tem(q.data, au))) a.carrega(q.slot);
  };
  for (let i = 30 + int(50); i; i--) { await acao(um(L)); await m.anda(um([50, 400, 3000, 20000, 90000, 400000])); }
  for (const s of S) { s.fora = false; s.nega = ''; }
  for (const a of L) { a.internet = true; if (!a.aberto) a.abre(); if (a.jogo) { a.G.guarda(0); a.titulo(); } a.C.atualiza(true); }
  if (!cod) { await m.espera(L[0].C.cria()); cod = L[0].C.codigo; } await m.anda(20000);
  for (const a of L) if (!a.C.tem) { const q = await m.espera(a.C.entra(cod)); if (!q.ok) return a.nome + ' não entrou: ' + q.why; }
  await m.anda(15 * 60e3);
  for (const a of L) if (a.C.N.falta) return a.nome + ' ficou com ' + a.C.N.falta + ' por mandar';
  const ref = L[0].sigs(), mm = L[0].marcas();
  for (const a of L.slice(1)) { const y = a.sigs(), l = [...new Set([...Object.keys(ref), ...Object.keys(y)])].filter((k) => ref[k] !== y[k]); if (l.length) return a.nome + ' diferente de ' + L[0].nome + ' em ' + l; }
  const falta = [...m.gravadas].filter((x) => !mm.has(x)); if (falta.length) return 'sumiram ' + falta.length + ' marcas: ' + falta.slice(0, 8);
  return S.some((s) => !s.negou && s.ev.size < Object.keys(L[0].espacos()).length) ? 'servidor incompleto' : '';
}
async function testeSorte() {
  const [de, ate] = (process.argv.slice(2).find((a) => /^\d+-\d+$/.test(a)) || '1-40').split('-').map(Number); section('sessões ao acaso, de ' + de + ' a ' + ate);
  for (let s = de; s <= ate; s++) { let e; try { e = await sessao(s); } catch (x) { e = x.stack; } ok(!e, 'semente ' + s + ': ' + e); }
}

const PARTES = { cifra: testeCifra, codigo: testeCodigo, guardados: testeGuardados, aparelhos: () => testeAparelhos((process.argv.slice(2).find((a) => a.startsWith('caso=')) || '').slice(5)), claude: testeClaude, sorte: testeSorte };
const quais = process.argv.slice(2).filter((p) => PARTES[p]);
(async () => {
  for (const p of quais.length ? quais : Object.keys(PARTES)) await PARTES[p]();
  console.log(`\n${checks - fails}/${checks} verificações da conta ok` + (fails ? ` — ${fails} FALHA(S)` : ''));
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

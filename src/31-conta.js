// =====================================================================
//  ELDORIA · conta — os mesmos jogos em todos os aparelhos
//  Cada espaço de salvamento (automático, 1 a 3, guardados e personagens
//  online) tem uma cópia no cofre (31-conta-cofre.js). Regras:
//   · o jogo continua salvando neste aparelho primeiro, com ou sem
//     internet; a conta leva a cópia quando dá;
//   · nada some: se dois aparelhos mudaram o mesmo espaço, o que foi mais
//     longe fica nele e o outro vai para os Guardados (ou, no online, para
//     outro espaço de personagem). Vale também para entrar numa conta num
//     aparelho que já tinha jogos;
//   · um computador esquecido ligado não atrapalha: gravação em que só o
//     relógio andou, ou que ninguém provocou, não conta como mudança.
//  Não toca no DOM além de ouvir se há alguém mexendo.
// =====================================================================
const Conta = (() => {
  const Cf = G.S.Cifra, Sv = G.S.Save, Co = G.S.Cofre;
  const LOGIN = 'eldoria.conta', compara = Co.compara;
  const cfg = { gente: null, tipo: null };
  // fase: 'fora' (sem conta) · 'procurando' (esperando o Claude responder) · 'lendo' (primeira leitura do cofre) · 'viva'
  const N = { conta: null, cofre: null, g: null, fase: 'fora', sem: '', lote: null, desde: 0, falta: 0, presas: 0, outro: null, visto: {}, quando: {}, posto: {}, tPoe: {}, disse: {}, fechados: new Set(), sumiram: new Set(), velho: false, mexendo: false, tGente: 0, vez: 0, cheio: false, relogio: null, res: null, quieta: false };
  const agora = () => Co.cfg.agora(), rnd = (n) => { const b = Cf.sorteio(n); let s = ''; for (const v of b) s += 'abcdefghijkmnpqrstuvwxyz23456789'[v & 31]; return s; };

  // ------------------------------------------------------------ código
  // sem letras e números que se confundem (O e 0, I e 1, B e 8...). O último sinal confere os outros: uma letra trocada é percebida na hora
  const ALFA = '3479ACDEFHJKMNPQRTWXY', PESO = [1, 2, 4, 5, 10, 11, 13, 17, 19, 20, 16, 8, 10, 11, 13], TAM = 16;
  const digito = (s) => { let n = 0; for (let i = 0; i < TAM - 1; i++) n += ALFA.indexOf(s[i]) * PESO[i]; return ALFA[n % 21]; };
  function novoCodigo() { let s = ''; while (s.length < TAM - 1) for (const v of Cf.sorteio(32)) if (v < 252 && s.length < TAM - 1) s += ALFA[v % 21]; return s + digito(s); }
  const mostra = (c) => (c || '').replace(/(.{4})(?=.)/g, '$1-');
  // aceita com ou sem traços, em minúsculas, ou no meio de uma mensagem colada
  function limpa(t) {
    t = String(t || '').toUpperCase(); const L = '[' + ALFA + ']{4}', m = new RegExp('(?:^|[^A-Z0-9])((?:' + L + '[^A-Z0-9]{0,3}){3}' + L + ')(?![A-Z0-9])').exec(t);
    return (m ? m[1] : t).replace(new RegExp('[^' + ALFA + ']', 'g'), '').slice(0, TAM);
  }
  const certo = (c) => c.length === TAM && digito(c) === c[TAM - 1];

  // ------------------------------------------------------------ aparelhos
  function meuTipo() {
    if (cfg.tipo) return cfg.tipo; const n = typeof navigator === 'undefined' ? {} : navigator, u = n.userAgent || '';
    if (/iPhone|iPod/.test(u)) return 'iPhone'; if (/iPad/.test(u) || (/Macintosh/.test(u) && n.maxTouchPoints > 1)) return 'iPad';
    return /Android/.test(u) && !/Mobile/.test(u) ? 'tablet' : /Android|Mobile/.test(u) ? 'celular' : 'computador';
  }
  // o aparelho visto daqui: "do celular", "em outro computador"
  function onde(ap, com) { const outro = !ap || !ap.n || ap.n === meuTipo() || ap.n === 'outro aparelho', n = outro ? 'outro ' + ((ap && ap.n) || 'aparelho').replace(/^outro /, '') : ap.n; return com === 'de' ? (outro ? 'de ' : 'do ') + n : com === 'em' ? (outro ? 'em ' : 'no ') + n : n; }

  // ------------------------------------------------------------ espaços deste aparelho
  const chaveDe = (k) => (k.startsWith('on') ? 'eldoria.online.' + k.slice(2) : Sv.KEY + k);
  const daChave = (c) => { const m = /^eldoria\.(save|online)\.(.+)$/.exec(c); return m ? (m[1] === 'online' ? 'on' : '') + m[2] : ''; };
  const locais = () => Sv.chaves('eldoria.').map(daChave).filter((k) => Co.ESPACO.test(k));
  const vivo = (k) => k === 'auto' || k.startsWith('on'); // muda o tempo todo enquanto se joga
  const doTexto = (k, t) => { const d = Sv.deTexto(t); return d && !!d.st.online === k.startsWith('on') ? d : null; };
  const le = (k) => { const t = Sv.lsGet(chaveDe(k)); return t ? doTexto(k, t) : null; };
  // marca do conteúdo, sem o relógio e sem a linhagem
  const curta = (s) => Cf.hex(Cf.sha256(Cf.deTexto(s))).slice(0, 16);
  const marca = (st) => curta(JSON.stringify(Object.assign({}, st, { time: 0, li: 0 }))), linha = (st) => curta(st.av + JSON.stringify(st.li));

  // ------------------------------------------------------------ o que se sabe de cada espaço
  // m.s[espaço] = { vv: versão, sig: marca do conteúdo (null: apagado), lin: marca da linhagem, org e on: aparelho que gravou, at, em: quando mudou aqui,
  // env: 1 se já está no cofre }. É relido a cada uso: outra aba pode ter mexido
  function leM() { let m = null; try { m = JSON.parse(Sv.lsGet(LOGIN + '.' + N.conta.id)); } catch (e) {} return m && m.v === 1 && /^[a-z0-9]{8}$/.test(m.eu) && m.s ? m : { v: 1, eu: rnd(8), s: {}, em: 0 }; }
  function gravaM(m) { conta(m); Sv.lsSet(LOGIN + '.' + N.conta.id, JSON.stringify(m)); }
  const conta = (m) => { N.falta = N.presas = 0; for (const k in m.s) if (!m.s[k].env && !N.fechados.has(k)) { N.falta++; if (N.cofre && N.cofre.recusado(k)) N.presas++; } };
  const junta = (a, b) => { const o = Object.assign({}, a); for (const k in b) o[k] = Math.max(o[k] | 0, b[k]); return o; };
  const sobe = (vv, eu) => Object.assign({}, vv, { [eu]: ((vv || {})[eu] | 0) + 1 });
  const gente = (desde) => (cfg.gente ? cfg.gente(desde) : N.tGente >= desde), houveGente = (r) => gente(r.em || 0);
  Sv.gente = gente;
  // O conteúdo daqui mudou desde a última vez? Então é uma versão nova, a não ser que o jogo tenha andado sozinho: mesma linhagem e ninguém
  // mexendo. sempre: não pergunta se havia alguém mexendo
  function confere(k, m, sempre, ap) {
    const d = le(k), r = m.s[k]; if (!d) return null;
    const sig = marca(d.st), lin = linha(d.st); if (r && r.sig === sig) return r;
    if (r && r.sig && r.lin === lin && !sempre && !houveGente(r)) { r.sig = sig; return r; }
    return (m.s[k] = { vv: sobe(r && r.vv, m.eu), sig, lin, org: m.eu, on: (ap && ap.n) || meuTipo(), at: d.at, em: agora(), env: 0 });
  }
  function registro(k, m) {
    const r = m.s[k], ap = { id: r.org, n: r.on };
    if (k === 'perfil') return { v: 1, k, vv: r.vv, at: r.at, ap, d: '{}' };
    const d = r.sig === null ? null : Sv.lsGet(chaveDe(k)); return r.sig !== null && !d ? null : { v: 1, k, vv: r.vv, at: r.at, ap, d };
  }

  // ------------------------------------------------------------ juntar o que veio com o que há aqui
  const mexe = (f) => { const a = N.mexendo; N.mexendo = true; try { return f(); } finally { N.mexendo = a; } };
  // o registro toma o espaço dele neste aparelho. vv: a versão que passa a valer, se não for a do próprio registro. salvo: o que estava aqui já tem cópia
  function aplica(R, d, m, vv, salvo) {
    const k = R.k, c = chaveDe(k), base = { vv: vv || R.vv, org: R.ap.id, on: R.ap.n, at: R.at, em: agora(), env: vv ? 0 : 1 };
    if (!d) { mexe(() => { Sv.lsDel(c); if (vivo(k)) Sv.lsDel(c + Sv.ANTES); }); m.s[k] = Object.assign(base, { sig: null }); return true; }
    // o que só existe aqui não é trocado sem cópia: outra aventura vai para os Guardados, como sempre, e outro caminho da mesma também
    const a = k === 'auto' && !salvo && le(k), de = { n: (m.s.auto || {}).on };
    const copia = !a || Sv.tem(d, a) ? 'ja' : mexe(() => (a.st.av !== d.st.av ? Sv.guardaAuto(d) : Sv.contido(a, c) ? 'ja' : Sv.separa(a)));
    if (!copia || !mexe(() => (vivo(k) ? Sv.grava(c, d, true) : Sv.guardou(c, R.d, true)))) { N.cheio = true; N.fechados.add(k); return false; }
    if (copia !== 'ja') confere(copia, m, true, de);
    m.s[k] = Object.assign(base, { sig: marca(d.st), lin: linha(d.st) }); N.fechados.delete(k); return true;
  }
  // Um lugar para quem perdeu o seu (d, para v). Devolve o espaço da cópia, 'ja' se outro espaço já contém tudo o que há em d, ou '' se não coube
  function outroLugar(k, d, v, m, ap) {
    if (locais().some((q) => { const o = q !== k && q.startsWith('on') === k.startsWith('on') && le(q); return o && Sv.tem(o, d); })) return 'ja';
    let s;
    if (k.startsWith('on')) s = ['on1', 'on2', 'on3', 'on4', 'on5', 'on6', 'on7', 'on8', 'on9'].find((q) => !Sv.lsGet(chaveDe(q)) && !(m.s[q] && m.s[q].sig));
    else { const g = 'g' + d.st.av, x = le(g); s = k === 'auto' && v.st.av !== d.st.av && (!x || Sv.tem(d, x)) ? g : Sv.nomeCopia(d); }
    if (!s || !mexe(() => Sv.guardou(chaveDe(s), JSON.stringify(d), true))) return '';
    confere(s, m, true, ap); N.quando[s] = 0; return s;
  }
  // os dois lados mudaram sem saber um do outro
  function resolve(R, dR, m, res) {
    const k = R.k, L = m.s[k], vv = junta(L.vv, R.vv), dL = L.sig ? le(k) : null; N.quando[k] = 0; // o resultado vai para a conta sem esperar a vez
    const fica = () => { L.vv = vv; L.env = 0; };
    if (!dR) return fica();                                 // apagado lá e mexido aqui: fica
    if (!dL) { aplica(R, dR, m, vv); return; }              // apagado aqui e mexido lá: volta
    const sL = marca(dL.st), sR = marca(dR.st); if (sL === sR) return fica(); // é a mesma coisa
    // Uma é continuação da outra? Então vale a que veio depois. Senão, vale a que foi mais longe, e a outra ganha uma cópia. A conta tem de
    // dar o mesmo resultado nos dois aparelhos, que podem estar fazendo isto ao mesmo tempo
    const la = Sv.tem(dR, dL), aqui = Sv.tem(dL, dR), a = Sv.esforco(dL.st), b = Sv.esforco(dR.st), meu = la !== aqui ? aqui : a === b ? sL > sR : a > b;
    if (!la && !aqui) {
      const s = outroLugar(k, meu ? dR : dL, meu ? dL : dR, m, meu ? R.ap : { n: L.on });
      if (!s) { N.cheio = true; N.fechados.add(k); return; } // sem lugar para a cópia: não mexe em nada, e a conta guarda a outra versão
      if (s !== 'ja') res.copias.push(s);
    }
    if (meu) fica(); else if (aplica(R, dR, m, vv, !la)) res.vieram.push(k);
  }
  function recebe(R, m, res, solto) {
    const k = R.k, L = m.s[k];
    if (R.v !== 1) { N.fechados.add(k); N.velho = true; return; } // gravado por uma versão mais nova do jogo: aqui não se mexe
    if (k === 'perfil') { if (!L) m.s[k] = { vv: R.vv, sig: 'perfil', org: R.ap.id, on: R.ap.n, at: R.at, em: 0, env: 1 }; else if (compara(L.vv, R.vv) === -1) { L.vv = R.vv; L.env = 1; } else if (compara(L.vv, R.vv) === 2) { L.vv = junta(L.vv, R.vv); L.env = 0; } return; }
    const d = R.d === null ? null : doTexto(k, R.d); if (R.d !== null && !d) { N.fechados.add(k); N.velho = true; return; }
    const c = L ? compara(L.vv, R.vv) : -1, era = L && L.sig;
    if (c === 2 || (c === 1 && solto)) resolve(R, d, m, res); else if (c === -1) { if (aplica(R, d, m) && d && m.s[k].sig !== era) res.vieram.push(k); }
  }
  // de várias versões do mesmo espaço, só as que nenhuma outra supera
  const maiores = (l) => l.filter((r, i) => !l.some((q, j) => { const c = compara(q.vv, r.vv); return c === 1 || (c === 0 && j < i); }));
  const nada = () => ({ vieram: [], foram: [], copias: [] });
  // fim da primeira leitura: agora dá para comparar tudo
  function une() {
    memoria('auto'); if (G.st && G.st.online) memoria('on' + G.S.Online.slot);
    const m = leM(), res = nada(), dificeis = [], la = new Set(N.lote.keys()); N.fechados.clear();
    for (const k in m.s) if (m.s[k].sig && k !== 'perfil' && !le(k)) { if (N.sumiram.has(k)) apagou(k, m); else delete m.s[k]; } // sumiu daqui sem ninguém apagar: a conta devolve
    N.sumiram.clear();
    const solto = new Set(); // espaços regravados enquanto este aparelho estava fora da conta: o que há aqui não toma o lugar do que há lá
    for (const k of locais()) { const r = m.s[k]; confere(k, m, true); if (r && m.s[k] !== r && /^(\d|on)/.test(k)) solto.add(k); if (m.s[k] && !la.has(k)) res.foram.push(k); }
    vendo(m); // o que está na tela, se há jogo aberto, continua a partir do que está neste aparelho
    for (const l of N.lote.values()) for (const R of maiores(l)) { const L = m.s[R.k], c = L ? compara(L.vv, R.vv) : -1; if (c === 2 || (c === 1 && solto.has(R.k))) dificeis.push(R); else recebe(R, m, res); }
    for (const R of dificeis) recebe(R, m, res, solto.has(R.k)); // por último: as cópias precisam saber que espaços sobraram
    if (!m.s.perfil) m.s.perfil = { vv: { [m.eu]: 1 }, sig: 'perfil', org: m.eu, on: meuTipo(), at: agora(), em: 0, env: 0 };
    N.lote = null; N.fase = 'viva'; N.posto = {}; N.quando = {}; gravaM(m); manda(m, true); usa(m); N.res = res;
    if (!N.quieta && res.vieram.length && !jogando()) aviso('Sua conta trouxe o que mudou em outro aparelho.');
    if (!N.quieta && res.copias.length) aviso(AVISO_COPIA);
    G.emit('conta'); return res;
  }
  // uma novidade chegou com o jogo aberto
  function chegou(R) {
    if (N.lote) { const l = N.lote.get(R.k); if (l) l.push(R); else N.lote.set(R.k, [R]); return; }
    if (N.fase !== 'viva') return;
    const c = (m) => { const L = m.s[R.k]; return L ? compara(L.vv, R.vv) : -1; };
    let m = leM(); if (c(m) === 0 || c(m) === 1) return;
    memoria(R.k); m = leM(); confere(R.k, m); const res = nada(), emJogo = jogando(); recebe(R, m, res); gravaM(m); usa(m); manda(m);
    if (N.outro) {} else if (res.copias.length) aviso(AVISO_COPIA); else if (res.vieram.length && !emJogo && !(agora() - N.disse[R.k] < 600e3)) { N.disse[R.k] = agora(); aviso('Chegou da conta: ' + titulo(R.k) + ', ' + onde(R.ap, 'de') + '.'); } // o outro aparelho jogando manda novidade a cada minuto: um aviso basta
    G.emit('conta');
  }
  const AVISO_COPIA = 'Dois aparelhos mudaram o mesmo jogo. As duas versões ficaram salvas.';
  const aviso = (t) => G.notify && G.notify(t, '#5fd3c7', 'save');
  function titulo(k) { const d = le(k); return d ? d.st.hero.name + ', nível ' + d.st.hero.lvl : 'um jogo'; }

  // ------------------------------------------------------------ mandar para o cofre
  function manda(m, ja) {
    if (!N.cofre || N.fase !== 'viva') return;
    const a = agora(); let mudou = false;
    for (const k in m.s) {
      const r = m.s[k], v = Co.chaveV(r.vv); if (N.fechados.has(k)) continue;
      if (!r.env && N.cofre.tem(k, v)) { r.env = 1; mudou = true; }
      if (N.posto[k] === v || (!r.env && !ja && (N.quando[k] || 0) > a)) continue;
      const reg = registro(k, m); if (reg) { N.posto[k] = v; N.tPoe[k] = a; N.cofre.poe(reg); }
    }
    if (mudou) { if (!Object.values(m.s).some((r) => !r.env)) m.em = a; gravaM(m); } else conta(m);
  }
  // o jogo gravou ou apagou alguma coisa neste aparelho
  const apagou = (k, m) => { const r = m.s[k]; if (r && r.sig) m.s[k] = Object.assign({}, r, { vv: sobe(r.vv, m.eu), sig: null, org: m.eu, on: meuTipo(), at: agora(), em: agora(), env: 0 }); };
  Sv.aoGravar = (c) => {
    const k = daChave(c), foi = Sv.lsGet(c) == null; if (N.mexendo || !Co.ESPACO.test(k)) return;
    if (!N.conta) { if (N.fase === 'procurando') N.sumiram[foi ? 'add' : 'delete'](k); return; } // a conta ainda não respondeu: anota o que foi apagado enquanto isso
    const m = leM(); if (foi) apagou(k, m); else confere(k, m, !vivo(k));
    if (m.s[k]) { N.visto[k] = Co.chaveV(m.s[k].vv); N.fechados.delete(k); }
    if (foi && N.cheio && N.cofre) { N.cheio = false; N.fechados.clear(); gravaM(m); N.cofre.denovo(); } // abriu lugar: o que não tinha cabido pode vir
    N.quando[k] = vivo(k) && !foi ? Math.max(agora() + 1500, (N.tPoe[k] || 0) + ritmo()) : 0;
    gravaM(m); manda(m);
  };
  // de quanto em quanto tempo, no máximo, o salvamento automático vai para a conta. No celular, mais espaçado: poupa internet e bateria
  const ritmo = () => (N.conta.tipo === 'claude' || meuTipo() === 'computador' ? 45000 : 120000);
  // agora, sem esperar a vez: a pessoa está saindo do jogo
  function envia() { if (N.conta && N.fase === 'viva') { N.quando = {}; manda(leM(), true); } }

  // ------------------------------------------------------------ o jogo aberto nesta página
  const jogando = () => !!(G.st && G.scene && (G.st.online ? G.S.Online.slot : G.scene.has(G.SC.explore)));
  // o que está na tela vai para o disco antes de comparar
  function memoria(k) { if (!jogando()) return; if (G.st.online) { if (k === 'on' + G.S.Online.slot) G.S.Online.write(); } else if (k === 'auto' && G.guarda) G.guarda(0); }
  // que versão esta página está continuando
  function vendo(m) { N.visto = {}; if (G.st) for (const k of G.st.online ? ['on' + G.S.Online.slot] : ['auto', 'g' + G.st.av]) if (m.s[k]) N.visto[k] = Co.chaveV(m.s[k].vv); }
  Sv.aoAbrir = () => { N.outro = null; if (N.conta) vendo(leM()); };
  // alguém continuou este mesmo jogo em outro aparelho?
  function usa(m) {
    if (!N.conta || !jogando()) { N.outro = null; return; }
    const st = G.st, passou = (k) => { const r = m.s[k]; return r && r.org !== m.eu && Co.chaveV(r.vv) !== N.visto[k] ? r : null; };
    if (st.online) { const k = 'on' + G.S.Online.slot, r = passou(k); if (r) { N.visto[k] = Co.chaveV(r.vv); G.On.outroAparelho(onde({ n: r.on }, 'em'), !r.sig); } return; }
    if (N.outro) { const d = le(N.outro.k); if (d && d.st.av === st.av && !Sv.tem({ st }, d)) { N.outro.d = d; return; } N.outro = null; } // enquanto espera a escolha, o outro aparelho pode ter seguido em frente
    for (const k of ['auto', 'g' + st.av]) {
      const r = passou(k), d = r && r.sig && le(k); if (!d || d.st.av !== st.av) continue;
      if (Sv.tem({ st }, d)) { N.visto[k] = Co.chaveV(r.vv); continue; } // o que está na tela já é continuação daquilo
      N.outro = { k, av: st.av, ap: { n: r.on }, d }; return;
    }
  }
  // enquanto a pessoa não escolhe, o que ela faz aqui fica à parte (Save.aparte), e não por cima do que veio do outro aparelho
  Sv.desvia = (d) => {
    if (!N.conta || N.mexendo) return false;
    usa(leM()); return !!N.outro && N.outro.av === d.st.av;
  };
  // continuar de lá: abre o que veio. O que se fez aqui depois disso, se houve algo, já está nos Guardados
  function vai() { memoria('auto'); const o = N.outro; N.outro = null; return !!o && Sv.load(o.k); }
  // ficar aqui: o que veio vai para os Guardados, e o jogo desta tela volta a ser o automático
  function fica() {
    const o = N.outro; if (!o) return false;
    const d = le(o.k); if (d && !Sv.contido(d, chaveDe(o.k)) && !Sv.separa(d)) return false;
    N.outro = null; if (o.k !== 'auto') Sv.lsDel(chaveDe(o.k));
    const r = leM().s.auto; if (r) N.visto.auto = Co.chaveV(r.vv);
    Sv.write('auto'); envia(); return true;
  }

  // ------------------------------------------------------------ entrar, criar e sair
  const ganchos = () => { const g = { f: null, chegou: (r) => g.f && g.f.chegou(r), mudou: () => g.f && g.f.mudou() }; return g; };
  function mudou() {
    if (N.cofre && N.cofre.erro === 'leitura') { desliga(); N.sem = 'leitura'; return; } // quem só pode olhar a página não tem onde guardar
    if (N.fase === 'lendo') { if (N.cofre && N.cofre.pronto()) une(); } else if (N.fase === 'viva') manda(leM());
  }
  function abreConta(c, cofre, g, lote) {
    N.conta = c; N.cofre = cofre; N.g = g; g.f = { chegou, mudou }; N.lote = lote || new Map(); N.fase = 'lendo'; N.desde = agora(); N.cheio = N.velho = false; N.sem = ''; N.posto = {}; N.quando = {}; N.tPoe = {}; N.visto = {}; N.outro = null;
    gravaM(leM()); if (!N.relogio) N.relogio = setInterval(passo, 3000);
  }
  let tPasso = 0;
  function passo() {
    if (!N.cofre) return; const a = agora(), esc = typeof document !== 'undefined' && document.hidden, dormiu = a - tPasso > 40000 && tPasso; tPasso = a;
    if (dormiu && !esc) N.cofre.atualiza(true); else N.cofre.passo(esc); // o aparelho acordou: as ligações de antes já não valem
    mudou(); if (N.fase === 'viva') usa(leM());
  }
  function desliga() { if (N.cofre) N.cofre.fecha(); if (N.g) N.g.f = null; clearInterval(N.relogio); tPasso = 0; Object.assign(N, { conta: null, cofre: null, g: null, fase: 'fora', lote: null, relogio: null, outro: null, falta: 0, res: null }); N.fechados.clear(); }
  const guardaLogin = (cod, m) => Sv.lsSet(LOGIN, JSON.stringify({ v: 1, cod, m }));
  const idDe = (ch) => ch.publica.slice(0, 12);
  // conta nova: tudo o que já está neste aparelho vai para ela
  async function cria() {
    if (N.conta) return { ok: false, why: 'Este aparelho já está numa conta.' };
    if (!Cf.tem()) return { ok: false, why: VELHO };
    const vez = ++N.vez, cod = novoCodigo(), ch = await Co.doCodigo(cod); if (vez !== N.vez || N.conta) return { ok: false, why: '' };
    const g = ganchos(); guardaLogin(cod, ch.mestra); abreConta({ tipo: 'codigo', cod, id: idDe(ch) }, Co.rede(ch, g), g); N.quieta = true; const res = une(); N.quieta = false;
    return { ok: true, res };
  }
  const VELHO = 'Este navegador é antigo demais para usar a conta. Atualize o navegador e tente de novo.';
  async function entra(txt) {
    if (N.conta) return { ok: false, why: 'Este aparelho já está numa conta.' };
    const cod = limpa(txt);
    if (cod.length < TAM) return { ok: false, why: cod.length ? 'O código tem ' + TAM + ' letras e números. ' + (TAM - cod.length > 1 ? 'Faltam ' + (TAM - cod.length) : 'Falta 1') + '.' : 'Digite o código da conta.' };
    if (!certo(cod)) return { ok: false, why: 'Este código não confere. Veja se alguma letra ficou trocada.' };
    if (!Cf.tem()) return { ok: false, why: VELHO };
    const vez = ++N.vez, ch = await Co.doCodigo(cod); if (vez !== N.vez) return { ok: false, why: '' };
    const g = ganchos(), lote = new Map(); g.f = { mudou() {}, chegou(r) { const l = lote.get(r.k); if (l) l.push(r); else lote.set(r.k, [r]); } };
    const c = Co.rede(ch, g), t0 = agora();
    const achou = await new Promise((fim) => { const olha = setInterval(() => { // só responde com certeza: vários servidores precisam ter falado
      const s = c.situacao(), t = agora() - t0, r = vez !== N.vez ? 'desistiu' : lote.size && c.pronto() ? 'sim' : !lote.size && (s.lidos >= 4 || s.lidos === s.total || (s.lidos && t > 10000)) ? 'nao' : t > 16000 ? (lote.size ? 'sim' : 'rede') : '';
      if (r) { clearInterval(olha); fim(r); }
    }, 120); });
    if (achou !== 'sim') { g.f = null; c.fecha(); return { ok: false, why: achou === 'nao' ? 'Não achei uma conta com este código. Confira letra por letra. Se ela é nova, abra o jogo no outro aparelho e espere aparecer "Tudo guardado na conta".' : achou === 'rede' ? 'Sem ligação com a conta. Veja se o aparelho está com internet e tente de novo.' : '' }; }
    guardaLogin(cod, ch.mestra); abreConta({ tipo: 'codigo', cod, id: idDe(ch) }, c, g, lote); N.quieta = true; const res = une(); N.quieta = false;
    return { ok: true, res };
  }
  const desiste = () => { N.vez++; };
  // os jogos continuam neste aparelho e na conta; só param de andar juntos
  function sai() { if (!N.conta || N.conta.tipo !== 'codigo') return; envia(); const c = N.cofre; N.cofre = null; desliga(); Sv.lsDel(LOGIN); setTimeout(() => c.fecha(), 2500); }

  // ao abrir o jogo
  function liga() {
    if (N.conta || !Cf.tem()) return;
    const w = typeof window === 'undefined' ? null : window;
    if (w && w.claude && typeof w.claude.use === 'function') { doClaude(w.claude); return; }
    let l = null; try { l = JSON.parse(Sv.lsGet(LOGIN)); } catch (e) {}
    if (!l || l.v !== 1 || !/^[0-9a-f]{64}$/.test(l.m) || !certo(String(l.cod))) return;
    const ch = Co.daMestra(Cf.deHex(l.m)), g = ganchos(), lote = new Map(); g.f = { chegou: (r) => { const x = lote.get(r.k); if (x) x.push(r); else lote.set(r.k, [r]); }, mudou() {} };
    abreConta({ tipo: 'codigo', cod: l.cod, id: idDe(ch) }, Co.rede(ch, g), g, lote);
  }
  // no link publicado, a conta é a da própria pessoa no Claude: não há código, e vale em todo aparelho em que ela abrir o link
  async function doClaude(c) {
    N.fase = 'procurando'; N.desde = agora();
    let db = null, id = null; try { const [u, d] = await Promise.all([c.use('user'), c.use('db')]); db = d; id = u && (await u.id()); } catch (e) {}
    if (N.fase !== 'procurando') return;
    if (!db || !id) { N.fase = 'fora'; N.sem = 'claude'; return; }
    const g = ganchos(), lote = new Map(); g.f = { chegou: (r) => { const x = lote.get(r.k); if (x) x.push(r); else lote.set(r.k, [r]); }, mudou() {} };
    abreConta({ tipo: 'claude', cod: '', id: 'c' + curta(String(id)).slice(0, 11) }, Co.claude(db, id, g), g, lote); mudou();
  }

  // ------------------------------------------------------------ para as telas
  const VERDE = '#63c74d', OURO = '#feae34', CINZA = '#8b8398';
  // vale a pena esperar um instante antes de mostrar os salvamentos?
  const espera = () => (N.fase === 'lendo' && agora() - N.desde < 9000 && (N.cofre.situacao().ligados > 0 || N.cofre.situacao().tenta)) || (N.fase === 'procurando' && agora() - N.desde < 7000);
  function estado() {
    if (N.fase === 'procurando') return { c: OURO, t: 'Procurando a sua conta…', d: '' };
    if (!N.conta) return N.sem ? { c: CINZA, t: 'Salvo só neste aparelho', d: N.sem === 'leitura' ? 'Quem criou este link deixou você jogar, mas não guardar nada na página. Seus jogos ficam salvos neste aparelho.' : 'Não consegui chegar à sua conta do Claude. Se você ainda não entrou nela, entre e abra o link de novo. Até lá, seus jogos ficam salvos neste aparelho.' } : null;
    const s = N.cofre.situacao(), n = N.falta, e = N.cofre.erro;
    if (e === 'cheio' || N.cheio) return { c: '#e43b44', t: 'Falta espaço', d: e === 'cheio' ? 'A conta está cheia. Apague guardados que você não usa mais.' : 'Este navegador está sem espaço, e parte da conta não coube aqui. Nada foi apagado: ela continua na conta.' };
    if (N.velho) return { c: OURO, t: 'Jogo desatualizado', d: 'Outro aparelho já usa uma versão mais nova do jogo. Recarregue esta página para continuar guardando na conta.' };
    if (N.fase === 'lendo') return s.ligados || agora() - N.desde < 9000 ? { c: OURO, t: 'Conferindo a conta…', d: 'Vendo se há novidades de outro aparelho.' } : { c: CINZA, t: 'Sem ligação com a conta', d: 'O jogo continua salvando neste aparelho e vai para a conta quando a internet voltar.' };
    if (n && s.ligados && N.presas) return { c: OURO, t: 'Esperando a conta', d: 'Os servidores da conta estão ocupados. O jogo tenta de novo sozinho, e tudo já está salvo neste aparelho.' };
    if (n) return s.ligados ? { c: OURO, t: 'Guardando na conta…', d: n > 1 ? 'Faltam ' + n + ' gravações.' : 'Falta uma gravação.' } : { c: CINZA, t: 'Sem ligação com a conta', d: (n > 1 ? n + ' gravações esperam' : 'Uma gravação espera') + ' a internet voltar. Até lá, estão salvas neste aparelho.' };
    return s.ligados ? { ok: true, c: VERDE, t: 'Tudo guardado na conta', d: '' } : { c: CINZA, t: 'Sem ligação com a conta', d: 'O que você jogou até agora já está guardado nela.' };
  }
  // o que há na conta: [aventuras, personagens online]
  function resumo() { if (!N.conta) return [0, 0]; const m = leM(); let a = 0, o = 0; for (const k in m.s) if (m.s[k].sig && k !== 'perfil') { if (k.startsWith('on')) o++; else a++; } return [a, o]; }
  // de que aparelho veio um espaço, se não foi deste: "do celular"
  function origem(k) { if (!N.conta) return ''; const m = leM(), r = m.s[k]; return r && (r.org !== m.eu || r.on !== meuTipo()) ? onde({ n: r.on }, 'de') : ''; }

  if (typeof addEventListener === 'function' && typeof document !== 'undefined') {
    for (const ev of ['keydown', 'keyup', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'wheel']) addEventListener(ev, () => { N.tGente = agora(); }, { capture: true, passive: true });
    let sumiu = 0;
    document.addEventListener('visibilitychange', () => { if (document.hidden) sumiu = agora(); else if (N.cofre) N.cofre.atualiza(agora() - sumiu > 45000); });
    addEventListener('online', () => { if (N.cofre) N.cofre.atualiza(); });
    addEventListener('storage', (e) => { if (e.key !== LOGIN) return; if (!e.newValue && N.conta && N.conta.tipo === 'codigo') desliga(); else if (e.newValue && !N.conta) liga(); }); // outra aba entrou ou saiu da conta
  }
  return { cfg, N, liga, cria, entra, desiste, sai, envia, vai, fica, espera, estado, resumo, origem, onde, meuTipo, limpa, mostra, certo, novoCodigo, compara, passo, atualiza: (f) => N.cofre && N.cofre.atualiza(f), get tem() { return !!N.conta; }, get codigo() { return N.conta ? mostra(N.conta.cod) : ''; }, get tipo() { return N.conta ? N.conta.tipo : ''; }, get outro() { return N.outro; }, get fase() { return N.fase; }, get sem() { return N.sem; } };
})();
G.S.Conta = Conta;

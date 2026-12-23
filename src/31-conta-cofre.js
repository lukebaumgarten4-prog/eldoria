// =====================================================================
//  ELDORIA · conta — onde as cópias ficam guardadas
//  Dois cofres, com o mesmo jeito de usar:
//   · rede: servidores públicos da rede Nostr, que guardam dados de
//     aplicativos sem cadastro e sem custo. Cada gravação vai lacrada
//     (31-conta-cifra.js) para todos eles. Se alguns falharem ou
//     esquecerem, os outros têm, e o jogo repõe o que faltar.
//   · claude: no link publicado no Claude, a área particular que cada
//     pessoa tem dentro da própria página.
//  Um registro é { v: 1, k: espaço, vv: versão, at: quando, ap: { id, n }
//  (o aparelho que gravou), d: o salvamento em texto, ou null se foi
//  apagado }. A versão conta quantas vezes cada aparelho mexeu: assim se
//  sabe se uma cópia veio depois da outra ou se as duas mudaram ao mesmo
//  tempo, sem depender do relógio de ninguém.
//  O cofre avisa por: chegou(registro) e mudou(). Não toca no DOM.
// =====================================================================
const Cofre = (() => {
  const Cf = G.S.Cifra;
  const PUBLICOS = Object.freeze(['wss://relay.damus.io', 'wss://nos.lol', 'wss://relay.primal.net', 'wss://offchain.pub', 'wss://relay.nostr.net', 'wss://purplerelay.com', 'wss://relay.ditto.pub']);
  const VOLTAS = 120000, TIPO = 30078, DIA = 86400, MAX = 400000, VIVOS = 2, PISO = 1798000000; // PISO: dezembro de 2026, para relógios parados no passado
  const cfg = { agora: () => Date.now(), ws: null, reles: G.RELES || null, ronda: 150000 };
  const chaveV = (vv) => Object.keys(vv).sort().map((a) => a + vv[a]).join('-');
  // 0: iguais · 1: a é mais nova · -1: b é mais nova · 2: cada uma seguiu o seu caminho
  function compara(a, b) { let ma = false, mb = false; for (const k in Object.assign({}, a, b)) { const x = a[k] | 0, y = b[k] | 0; if (x > y) ma = true; if (y > x) mb = true; } return ma && mb ? 2 : ma ? 1 : mb ? -1 : 0; }
  const ESPACO = /^(auto|[1-3]|on[1-9]|g[0-9a-z]{4,60}|perfil)$/;
  // o que chega só vale se tiver a forma certa
  function confere(r) {
    if (!r || typeof r !== 'object' || !Number.isInteger(r.v) || typeof r.k !== 'string' || !ESPACO.test(r.k) || !r.vv || typeof r.vv !== 'object') return null;
    const vv = {}, l = Object.keys(r.vv); if (!l.length || l.length > 200) return null;
    for (const a of l) { if (!/^[a-z0-9]{8}$/.test(a) || !Number.isInteger(r.vv[a]) || r.vv[a] < 1) return null; vv[a] = r.vv[a]; }
    if (r.d !== null && typeof r.d !== 'string') return null;
    const ap = r.ap || {}; return { v: r.v, k: r.k, vv, at: Number.isFinite(r.at) ? r.at : 0, ap: { id: String(ap.id || '').slice(0, 8), n: String(ap.n || 'outro aparelho').slice(0, 40) }, d: r.d };
  }

  // ------------------------------------------------------------ chaves da conta
  // tudo sai do código: quem o tem refaz as mesmas chaves em qualquer aparelho
  function daMestra(m) {
    const f = (n) => Cf.hmac(m, Cf.deTexto(n)), assina = f('assinatura');
    return { mestra: Cf.hex(m), cifra: f('cifra'), nomes: f('nomes'), assina, publica: Cf.hex(Cf.publica(assina)) };
  }
  async function doCodigo(cod) {
    const s = Cf.deTexto(cod), sal = Cf.deTexto('eldoria/conta/1'); let m = null;
    try { const c = crypto.subtle, k = await c.importKey('raw', s, 'PBKDF2', false, ['deriveBits']); m = new Uint8Array(await c.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: VOLTAS }, k, 256)); } catch (e) {} // fora de https o navegador não oferece a conta pronta
    return daMestra(m || Cf.pbkdf2(s, sal, VOLTAS));
  }

  // ------------------------------------------------------------ rede
  function rede(ch, g) {
    const atual = new Map();  // espaço → { vk, reg, ev }: a versão que todos os servidores deveriam ter
    const brutos = new Map(); // espaço → { vk, ev }: o último recado visto, para repassar sem refazer
    const vistos = new Map(), nomes = new Map();
    let fechado = false, atraso = 0, nSub = 0, primeiro = 0, tRonda = 0;
    const t = () => cfg.agora(), seg = () => Math.floor(t() / 1000);
    const nomeDe = (k) => { let n = nomes.get(k); if (!n) nomes.set(k, (n = Cf.hex(Cf.hmac(ch.nomes, Cf.deTexto(k))).slice(0, 32))); return n; }; // o servidor vê só um número sem sentido

    // depois: o recado tem de ser mais novo que o que o servidor já tem deste espaço, senão ele não troca
    function monta(k, a, depois) {
      const n = nomeDe(k), ev = { pubkey: ch.publica, created_at: Math.max(PISO, seg() - atraso, depois + 1), kind: TIPO, tags: [['d', n]], content: Cf.paraB64(Cf.lacra(ch.cifra, Cf.compacta(Cf.deTexto(JSON.stringify(a.reg))), n)) };
      const id = Cf.sha256(Cf.deTexto(JSON.stringify([0, ev.pubkey, ev.created_at, ev.kind, ev.tags, ev.content])));
      ev.id = Cf.hex(id); ev.sig = Cf.hex(Cf.assina(id, ch.assina)); vistos.set(ev.id, { k, vk: a.vk, vv: a.reg.vv }); a.ev = ev;
      return ev;
    }
    function abre(ev) {
      if (!ev || ev.pubkey !== ch.publica || ev.kind !== TIPO || typeof ev.id !== 'string' || typeof ev.content !== 'string' || ev.content.length > MAX || !Number.isInteger(ev.created_at) || !Array.isArray(ev.tags)) return null;
      if (vistos.has(ev.id)) return vistos.get(ev.id);
      let q = null;
      try {
        const n = (ev.tags.find((x) => x[0] === 'd') || [])[1], b = Cf.abre(ch.cifra, Cf.deB64(ev.content), n), reg = b && confere(JSON.parse(Cf.paraTexto(Cf.expande(b, 4e6))));
        if (reg && nomeDe(reg.k) === n) { q = { k: reg.k, vk: chaveV(reg.vv), vv: reg.vv, reg }; const v = brutos.get(q.k); if (!v || v.ev.created_at < ev.created_at) brutos.set(q.k, { vk: q.vk, ev }); }
      } catch (e) {}
      if (vistos.size > 3000) vistos.clear();
      vistos.set(ev.id, q); return q;
    }

    function rele(url) {
      const r = { url, ws: null, ligado: false, lido: false, lendo: 0, quer: false, calou: 0, fora: 0, tem: new Map(), c: new Map(), espera: new Map(), negou: new Map(), falhas: 0, maior: 0, teima: 0, tOuviu: 0, ping: 0, tLeu: 0 };
      let sub = '', tVolta = 0, tMudo = 0;
      r.manda = (m) => { if (!r.ws || r.ws.readyState !== 1) return false; try { r.ws.send(JSON.stringify(m)); return true; } catch (e) { return false; } };
      r.abre = () => {
        if (fechado || r.ws) return; clearTimeout(tVolta);
        let w; try { w = cfg.ws ? cfg.ws(url) : new WebSocket(url); } catch (e) { r.cai(); return; }
        r.ws = w; tMudo = setTimeout(() => { if (r.ws === w && !r.ligado) r.cai(); }, 12000);
        w.onopen = () => { if (r.ws !== w) return; clearTimeout(tMudo); r.ligado = true; r.le(); g.mudou(); };
        w.onmessage = (e) => { if (r.ws === w && typeof e.data === 'string') { r.tOuviu = t(); r.ping = 0; trata(e.data); } };
        w.onclose = () => { if (r.ws === w) r.cai(); };
        w.onerror = () => {};
      };
      r.cai = (ja) => {
        const w = r.ws; r.ws = null; r.ligado = r.quer = false; r.lendo = r.ping = 0; r.espera.clear(); clearTimeout(tMudo); clearTimeout(tVolta);
        if (w) { w.onopen = w.onmessage = w.onclose = null; try { w.close(); } catch (e) {} }
        if (fechado) return;
        if (ja) { r.falhas = 0; r.abre(); } else { r.falhas++; tVolta = setTimeout(r.abre, Math.max(r.lido ? 0 : r.fora - t(), Math.min(60000, 1500 * 2 ** Math.min(r.falhas - 1, 6)) * (0.75 + Math.random() * 0.5))); }
        vigia(); g.mudou();
      };
      // Pede o que há desta conta. Dois servidores são lidos por inteiro e depois avisam das novidades (ouvir todos gastaria internet à toa).
      // Aos outros, da segunda vez na mesma visita, basta perguntar o que é recente
      r.le = () => {
        if (!r.ligado) return;
        if (!r.quer && !r.calou && vagas()) r.quer = true;
        const f = { authors: [ch.publica], kinds: [TIPO] }; if (!r.lido || r.quer || atraso) r.tem.clear(); else f.since = Math.min(r.maior || seg(), seg()) - 2 * DIA;
        if (sub) r.manda(['CLOSE', sub]);
        sub = 'e' + ++nSub; r.lendo = t(); r.manda(['REQ', sub, f]);
        clearTimeout(tMudo); tMudo = setTimeout(() => { if (r.lendo) r.cai(); }, 15000);
      };
      function trata(txt) {
        let m; try { m = JSON.parse(txt); } catch (e) { return; } if (!Array.isArray(m)) return;
        if (m[0] === 'EVENT') {
          const ev = m[2], q = abre(ev); if (!q) return;
          if (ev.created_at >= (r.c.get(q.k) || 0)) { r.c.set(q.k, ev.created_at); r.tem.set(q.k, q); r.maior = Math.max(r.maior, ev.created_at); }
          if (q.reg) { const reg = q.reg; q.reg = null; g.chegou(reg); }
          if (!r.lendo) g.mudou();
        } else if (m[0] === 'EOSE' && m[1] === 'p') r.manda(['CLOSE', 'p']);
        else if (m[0] === 'EOSE' && m[1] === sub) {
          clearTimeout(tMudo); r.lido = true; r.tLeu = t(); r.lendo = 0; r.falhas = 0; if (!primeiro) primeiro = t();
          if (!r.quer) { r.manda(['CLOSE', sub]); sub = ''; vigia(); }
          g.mudou(); espalha();
        } else if (m[0] === 'OK') {
          const e = r.espera.get(m[1]), msg = String(m[3] || ''), sim = m[2] === true || /^duplicate/.test(msg); if (!e) return; r.espera.delete(m[1]);
          if (sim) { r.negou.delete(e.k); if (e.c >= (r.c.get(e.k) || 0)) { r.c.set(e.k, e.c); r.tem.set(e.k, e); r.maior = Math.max(r.maior, e.c); } g.mudou(); }
          else if (/newer|replaced/i.test(msg)) { if (++r.teima > 4) { r.teima = 0; r.fora = t() + 600000; } r.lido = false; r.le(); } // o servidor tem algo que ainda não vi
          else if (/future|created_at|timestamp|too far/i.test(msg) && (e.a !== atraso || atraso < 6e7)) { if (e.a === atraso) atraso = atraso ? atraso * 2 : 900; const a = atual.get(e.k); if (a) a.ev = null; } // relógio deste aparelho adiantado: procura um tanto que baste
          else if (/rate|slow|too many|busy/i.test(msg)) r.fora = t() + 30000;
          else { const n = (r.negou.get(e.k) || { n: 0 }).n + 1; r.negou.set(e.k, { n, ate: t() + 300000 * 2 ** Math.min(n, 6) }); g.mudou(); } // não quis: tenta de novo daqui a 10 minutos, depois 20...
          espalha();
        } else if (m[0] === 'CLOSED' && m[1] === sub) { sub = ''; if (r.lendo) { r.fora = t() + 300000; r.falhas += 3; r.cai(); } else { r.quer = false; r.calou = t(); vigia(); } }
      }
      r.fim = () => { clearTimeout(tVolta); clearTimeout(tMudo); const w = r.ws; r.ws = null; r.ligado = false; if (w) { w.onopen = w.onmessage = w.onclose = null; try { w.close(); } catch (e) {} } };
      return r;
    }
    const vagas = () => R.filter((q) => q.quer).length < VIVOS;
    function vigia() { if (fechado || !vagas()) return; const o = R.find((q) => q.ligado && q.lido && !q.lendo && !q.quer && !q.calou && q.fora < t()); if (o) o.le(); }
    const nega = (r, k) => { const q = r.negou.get(k); return !!q && q.ate > t(); };
    // manda a versão certa a cada servidor que não a tem. Só escreve depois de ler: assim nunca passa por cima de algo que não viu
    function espalha() {
      const a0 = t(); if (fechado) return;
      // algum servidor mostrou deste espaço algo mais novo, ou de outro caminho? Então espera: primeiro a conta junta os dois
      const solto = new Set(); for (const [k, a] of atual) if (!R.some((q) => { const x = q.tem.get(k), c = x ? compara(a.reg.vv, x.vv) : 0; return c === -1 || c === 2; })) solto.add(k);
      for (const r of R) {
        if (!r.ligado || !r.lido || r.lendo || r.fora > a0) continue;
        // o que foi apagado vai por último: o que havia ali costuma ter mudado de espaço, e o novo lugar tem de chegar antes
        const l = [...atual], cheios = l.filter(([, a]) => a.reg.d !== null), falta = cheios.some(([k, a]) => (r.tem.get(k) || {}).vk !== a.vk && !nega(r, k));
        for (const [k, a] of falta ? cheios : l) {
          if (r.espera.size >= 4) break;
          const la = r.tem.get(k); if (!solto.has(k) || (la && la.vk === a.vk) || nega(r, k) || [...r.espera.values()].some((e) => e.k === k && e.vk === a.vk)) continue;
          const c = r.c.get(k) || 0, ev = a.ev && a.ev.created_at > c ? a.ev : monta(k, a, c);
          if (!r.manda(['EVENT', ev])) { r.cai(); break; }
          r.espera.set(ev.id, { k, vk: a.vk, vv: a.reg.vv, t: a0, a: atraso, c: ev.created_at });
        }
      }
    }
    const R = (cfg.reles || PUBLICOS).map(rele); R.forEach((r) => r.abre());
    return {
      tipo: 'rede', servidores: R, espalha,
      poe(reg) { const vk = chaveV(reg.vv), a = atual.get(reg.k); if (a && a.vk === vk) { espalha(); return; } const b = brutos.get(reg.k); atual.set(reg.k, { vk, reg, ev: b && b.vk === vk ? b.ev : null }); espalha(); },
      // está guardado quando três servidores têm a cópia (ou todos os que responderam, se forem menos)
      tem(k, vk) { let n = 0, on = 0; for (const r of R) { const q = r.tem.get(k); if (q && q.vk === vk) n++; if (r.ligado && r.lido && !nega(r, k)) on++; } return n > 0 && n >= Math.min(3, on); },
      recusado: (k) => R.some((r) => r.ligado && nega(r, k)) && !R.some((r) => r.ligado && r.lido && !nega(r, k)),
      situacao: () => ({ total: R.length, ligados: R.filter((r) => r.ligado).length, lidos: R.filter((r) => r.lido).length, tenta: R.some((r) => !!r.ws || !r.falhas), primeiro }),
      // três servidores já bastam para comparar, mas quem está no meio da resposta ganha mais um instante: pode ser o que tem a novidade
      pronto() { const n = R.filter((r) => r.lido).length, d = t() - primeiro; return n > 0 && (n === R.length || (n >= 3 && (d > 1500 || !R.some((r) => r.lendo && !r.lido))) || d > 4000); },
      // a página voltou a aparecer, ou a internet voltou
      atualiza(forte) { for (const r of R) if (!r.ws || forte) r.cai(true); else if (r.ligado && !r.lendo) r.le(); },
      // o disco daqui estava cheio e abriu lugar: tudo o que veio precisa ser visto de novo
      denovo() { vistos.clear(); for (const r of R) { r.lido = false; r.cai(true); } },
      // sem resposta: a ligação morreu calada. Quem só ouve pergunta qualquer coisa de vez em quando, para saber se ainda há alguém do outro lado
      passo(escondido) {
        const a = t();
        for (const r of R) {
          if ([...r.espera.values()].some((e) => a - e.t > 15000) || (r.ping && a - r.ping > 15000 && !escondido)) { r.cai(); continue; }
          if (!escondido && r.quer && r.ligado && !r.lendo && !r.ping && a - r.tOuviu > 60000) { r.ping = a; r.manda(['REQ', 'p', { ids: ['0'.repeat(64)], limit: 1 }]); }
        }
        // Os dois que ele escuta podem ter parado de aceitar o que os outros aparelhos mandam. Por isso, de tempos em tempos, pergunta a mais um
        if (!escondido && a - tRonda > cfg.ronda) { tRonda = a; const o = R.filter((r) => r.ligado && r.lido && !r.lendo && !r.quer && r.fora < a).sort((x, y) => x.tLeu - y.tLeu)[0]; if (o && a - o.tLeu > cfg.ronda) o.le(); }
        espalha();
      },
      fecha() { fechado = true; R.forEach((r) => r.fim()); },
    };
  }

  // ------------------------------------------------------------ claude
  function claude(db, uid, g) {
    const atual = new Map(), tem = new Map(), indo = new Set(), pausa = new Map(), col = db.collection('data/users/' + uid);
    let lido = false, erro = '', vivo = true, escreveu = false, solta = null;
    const le = (x) => { try { return x && x.v === 1 ? confere({ v: 1, k: x.k, vv: x.vv, at: x.at, ap: x.ap, d: x.z == null ? null : Cf.paraTexto(Cf.expande(Cf.deB64(x.z), 4e6)) }) : null; } catch (e) { return null; } };
    const ouve = () => { solta = col.onSnapshot((s) => {
      if (!vivo) return;
      for (const m of s.docChanges()) {
        const r = le(m.doc.data()); if (!r || m.doc.id !== 's-' + r.k) continue;
        if (m.type === 'removed') { tem.delete(r.k); continue; }
        if (!(m.doc.metadata && m.doc.metadata.hasPendingWrites)) tem.set(r.k, { vk: chaveV(r.vv), vv: r.vv });
        g.chegou(r);
      }
      if (!s.metadata.fromCache) lido = true;
      g.mudou(); espalha();
    }, (e) => { erro = (e && e.code) || 'unavailable'; g.mudou(); if (erro === 'unavailable') setTimeout(() => { if (vivo) { erro = ''; ouve(); } }, 20000); }); };
    function espalha() {
      if (!lido || erro || !vivo) return;
      for (const [k, a] of atual) {
        if (indo.size >= 3) break;
        const la = tem.get(k); if ((la && compara(a.reg.vv, la.vv) !== 1) || indo.has(k) || (pausa.get(k) || 0) > cfg.agora()) continue;
        indo.add(k); const q = a.reg;
        let p; try { p = col.doc('s-' + k).set({ v: 1, k, vv: q.vv, at: q.at, ap: q.ap, z: q.d === null ? null : Cf.paraB64(Cf.compacta(Cf.deTexto(q.d))) }); } catch (e) { p = Promise.reject(e); }
        p.then(() => { indo.delete(k); escreveu = true; tem.set(k, { vk: a.vk, vv: q.vv }); g.mudou(); espalha(); }, (e) => {
          const c = (e && e.code) || 'unavailable'; indo.delete(k);
          if (c === 'invalid_argument') { if (escreveu) atual.delete(k); else erro = 'leitura'; } // quem só pode olhar esta página não grava nada nela
          else if (c === 'quota_exceeded') erro = 'cheio'; else if (c === 'unavailable' || c === 'resource_exhausted') pausa.set(k, cfg.agora() + 4000 + Math.random() * 6000); else erro = c;
          g.mudou();
        });
      }
    }
    ouve();
    return {
      tipo: 'claude', espalha, get erro() { return erro; },
      poe(reg) { const vk = chaveV(reg.vv), a = atual.get(reg.k); if (!a || a.vk !== vk) atual.set(reg.k, { vk, reg }); espalha(); },
      tem: (k, vk) => { const q = tem.get(k); return !!q && q.vk === vk; },
      recusado: () => false,
      situacao: () => ({ total: 1, ligados: erro ? 0 : lido ? 1 : 0, lidos: lido ? 1 : 0, tenta: !erro, primeiro: 0 }),
      pronto: () => lido, atualiza() {}, passo: () => espalha(), denovo() { solta && solta(); ouve(); },
      fecha() { vivo = false; try { solta && solta(); } catch (e) {} },
    };
  }
  return { cfg, PUBLICOS, ESPACO, chaveV, compara, confere, daMestra, doCodigo, rede, claude };
})();
G.S.Cofre = Cofre;

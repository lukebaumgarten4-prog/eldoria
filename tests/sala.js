// =====================================================================
//  Imitação da sala ao vivo do Claude, para testar o modo online sem
//  publicar. Segue o contrato de verdade: estado de cada pessoa congelado
//  e com no máximo 4 KB, mudanças entregues uma vez por quadro, salas com
//  nome, entrada demorada, conexão que começa desligada.
//  T: { manda(recado), depois(fn, ms), agora() } — quem usa decide como os
//  recados viajam (fila simulada nos testes, BroadcastChannel no navegador).
//  Devolve { api, recebe(recado), fecha() }; api é o que claude.use('room') daria.
// =====================================================================
function criaSala(T, eu) {
  const LIMITE = 4096, NOME = /^[a-z0-9][a-z0-9_.-]{0,47}$/, MAX = 16;
  const conta = { maior: 0, recusas: 0, envios: 0 };
  const gela = (o) => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(gela); } return o; };
  const erro = (code, m) => { conta.recusas++; return Object.assign(new Error(m || code), { code }); };
  const bytes = (o) => new TextEncoder().encode(JSON.stringify(o)).length;
  const salas = new Map(); let ligada = false, morta = false;
  const par = (id, presence) => gela({ peer: id, by: null, isMe: id === eu, sameTab: id === eu, kind: 'viewer', guest: false, presence: JSON.parse(JSON.stringify(presence)), updatedAt: T.agora() });
  function nova(nome) {
    const s = { nome, meu: {}, pares: new Map([[eu, par(eu, {})]]), foto: null, ouve: new Set(), marcado: false, enviando: false, viva: true };
    const foto = () => s.foto || (s.foto = Object.freeze([...s.pares.values()]));
    const muda = () => { s.foto = null; if (!s.marcado) { s.marcado = true; T.depois(() => { s.marcado = false; if (s.viva && !morta) for (const o of [...s.ouve]) entrega(o); }, 16); } };
    function entrega(o) {
      const agora = foto(), j = [], u = [], l = [], ids = new Set();
      for (const p of agora) { ids.add(p.peer); const a = o.ult.get(p.peer); if (!a) j.push(p); else if (a !== p) u.push(p); }
      for (const [id, p] of o.ult) if (!ids.has(id)) l.push(p);
      if (o.ja && !j.length && !u.length && !l.length) return;
      o.ja = 1; o.ult = new Map(agora.map((p) => [p.peer, p]));
      o.fn(Object.freeze({ peers: agora, joined: Object.freeze(j), left: Object.freeze(l), updated: Object.freeze(u) }));
    }
    s.envia = () => { if (s.enviando || !s.viva) return; s.enviando = true; T.depois(() => { s.enviando = false; if (s.viva && !morta) { conta.envios++; T.manda({ s: nome, de: eu, t: 'estado', p: s.meu }); } }, 33); };
    s.recebe = (m) => {
      if (m.t === 'tchau') { if (s.pares.delete(m.de)) muda(); return; }
      if (m.t === 'oi') { s.envia(); if (!s.pares.has(m.de)) { s.pares.set(m.de, par(m.de, {})); muda(); } return; }
      s.pares.set(m.de, par(m.de, m.p)); muda();
    };
    s.api = Object.freeze({
      name: nome,
      emit: async () => { throw erro('not_permitted', 'o jogo não usa recados avulsos'); },
      on: () => () => {},
      async presence(patch) {
        if (!s.viva || morta) throw erro('invalid_argument', 'sala fechada');
        if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw erro('invalid_argument', 'patch');
        const nv = Object.assign({}, s.meu);
        for (const k of Object.keys(patch)) {
          if (!/^[A-Za-z_][A-Za-z0-9_-]{0,63}$/.test(k) || k in Object.prototype) throw erro('invalid_argument', 'chave ' + k);
          if (patch[k] === undefined || JSON.stringify(JSON.parse(JSON.stringify(patch[k]))) !== JSON.stringify(patch[k]) || (typeof patch[k] === 'number' && !Number.isFinite(patch[k]))) throw erro('invalid_argument', 'valor de ' + k);
          if (patch[k] === null) delete nv[k]; else nv[k] = JSON.parse(JSON.stringify(patch[k]));
        }
        const n = bytes(nv); if (n > LIMITE) throw erro('invalid_argument', 'estado com ' + n + ' bytes'); conta.maior = Math.max(conta.maior, n);
        s.meu = nv; s.pares.set(eu, par(eu, nv)); muda(); s.envia();
      },
      peers: () => foto(),
      onPeers(fn, aoErro) { const o = { fn, aoErro, ult: new Map(), ja: 0 }; s.ouve.add(o); muda(); return () => s.ouve.delete(o); },
      connected: () => ligada,
      onConnection(fn) { T.depois(() => fn(ligada), 1); return () => {}; },
      leave: async () => { if (!s.viva) return; s.viva = false; salas.delete(nome); s.ouve.clear(); T.manda({ s: nome, de: eu, t: 'tchau' }); },
    });
    T.manda({ s: nome, de: eu, t: 'oi' }); s.envia();
    return s;
  }
  const hall = nova('');
  const entrando = new Map();
  const api = Object.freeze(Object.assign({}, hall.api, {
    join(nome) {
      if (typeof nome !== 'string' || !NOME.test(nome)) return Promise.reject(erro('invalid_argument', 'nome de sala ' + nome));
      if (salas.has(nome)) return Promise.resolve(salas.get(nome).api);
      if (entrando.has(nome)) return entrando.get(nome);
      if (salas.size + entrando.size >= MAX) return Promise.reject(erro('limit_reached', 'salas demais'));
      const p = new Promise((r) => T.depois(() => { entrando.delete(nome); const s = nova(nome); salas.set(nome, s); r(s.api); }, 120));
      entrando.set(nome, p); return p;
    },
  }));
  T.depois(() => { ligada = true; }, 300);
  return {
    api, conta, salas,
    recebe(m) { if (morta || !m || m.de === eu) return; const s = m.s === '' ? hall : salas.get(m.s); if (s && s.viva) s.recebe(m); },
    rede(v) { ligada = v; },
    fecha() { morta = true; for (const s of [hall, ...salas.values()]) T.manda({ s: s.nome, de: eu, t: 'tchau' }); },
  };
}
if (typeof module !== 'undefined') module.exports = criaSala;

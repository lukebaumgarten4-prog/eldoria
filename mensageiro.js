/* Servidor de mensagens do modo online (MQTT 3.1.1 por WebSocket, só QoS 0).
   Ele não conhece o jogo: recebe recados e repassa a quem assinou o assunto.
   O serve.js usa este arquivo para a página e o mundo online saírem do mesmo
   endereço; os testes usam para ligar vários jogadores de verdade.
   Sem dependências: só o Node.js. */
'use strict';
const crypto = require('crypto');

const MAX_CLIENTES = 200, MAX_BUFFER = 256 * 1024, MAX_ASSUNTOS = 24, CALADO = 90000;

/* ---------- MQTT ---------- */
function tamanho(n) { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return Buffer.from(o); }
const pacote = (primeiro, corpo) => Buffer.concat([Buffer.from([primeiro]), tamanho(corpo.length), corpo]);
function lerPacotes(buf) {
  const lista = []; let i = 0;
  for (;;) {
    if (i + 2 > buf.length) break;
    let n = 0, m = 1, j = i + 1, fim = false;
    while (j < buf.length && j - i <= 4) { const b = buf[j++]; n += (b & 127) * m; m *= 128; if (!(b & 128)) { fim = true; break; } }
    if (!fim) { if (j - i > 4) throw new Error('tamanho inválido'); break; }
    if (n > MAX_BUFFER) throw new Error('grande demais');
    if (j + n > buf.length) break;
    lista.push({ tipo: buf[i] >> 4, flags: buf[i] & 15, corpo: buf.subarray(j, j + n) });
    i = j + n;
  }
  return { lista, resto: buf.subarray(i) };
}
function lerTexto(b, i) { if (i + 2 > b.length) throw new Error('curto'); const n = b.readUInt16BE(i); if (i + 2 + n > b.length) throw new Error('curto'); return { s: b.toString('utf8', i + 2, i + 2 + n), i: i + 2 + n }; }
/* ---------- WebSocket: quadros binários, ping e fechar ---------- */
function quadro(op, d) {
  const n = d.length; let c;
  if (n < 126) c = Buffer.from([0x80 | op, n]);
  else if (n < 65536) c = Buffer.from([0x80 | op, 126, n >> 8, n & 255]);
  else { c = Buffer.alloc(10); c[0] = 0x80 | op; c[1] = 127; c.writeBigUInt64BE(BigInt(n), 2); }
  return Buffer.concat([c, d]);
}

/* Pendura o servidor de mensagens num servidor http que já existe.
   o: { caminho: '/mqtt', perda: 0 a 1, atraso: ms } (perda e atraso só servem para testes) */
function pendurar(servidor, o) {
  o = Object.assign({ caminho: '/mqtt', perda: 0, atraso: 0 }, o || {});
  const clientes = new Set(), soquetes = new Set(), conta = { recados: 0, perdidos: 0, conexoes: 0 };
  function publicar(assunto, dados) {
    const t = Buffer.from(assunto), pkt = quadro(2, pacote(0x30, Buffer.concat([Buffer.from([t.length >> 8, t.length & 255]), t, dados])));
    for (const c of clientes) {
      if (!c.assuntos.has(assunto)) continue;
      conta.recados++;
      if (o.perda && Math.random() < o.perda) { conta.perdidos++; continue; }
      if (o.atraso) setTimeout(() => c.cru(pkt), Math.random() * o.atraso); else c.cru(pkt);
    }
  }
  function tratar(c, p) {
    if (p.tipo === 1) { c.entrou = true; c.enviar(Buffer.from([0x20, 2, 0, 0])); return; }
    if (!c.entrou) { c.fechar(); return; }
    if (p.tipo === 3) { const t = lerTexto(p.corpo, 0); publicar(t.s, Buffer.from(p.corpo.subarray(t.i + ((p.flags >> 1) & 3 ? 2 : 0)))); }
    else if (p.tipo === 8) {
      const id = [p.corpo[0], p.corpo[1]], qs = []; let i = 2;
      while (i < p.corpo.length) { const t = lerTexto(p.corpo, i); i = t.i + 1; const cabe = c.assuntos.size < MAX_ASSUNTOS && !/[#+]/.test(t.s); if (cabe) c.assuntos.add(t.s); qs.push(cabe ? 0 : 0x80); }
      c.enviar(pacote(0x90, Buffer.from(id.concat(qs))));
    } else if (p.tipo === 10) { let i = 2; while (i < p.corpo.length) { const t = lerTexto(p.corpo, i); c.assuntos.delete(t.s); i = t.i; } c.enviar(Buffer.from([0xb0, 2, p.corpo[0], p.corpo[1]])); }
    else if (p.tipo === 12) c.enviar(Buffer.from([0xd0, 0]));
    else if (p.tipo === 14) c.fechar();
  }
  servidor.on('upgrade', (req, sock) => {
    const chave = req.headers['sec-websocket-key'], rota = String(req.url).split('?')[0];
    if (rota !== o.caminho || !chave || String(req.headers.upgrade).toLowerCase() !== 'websocket' || clientes.size >= MAX_CLIENTES) { sock.destroy(); return; }
    const aceite = crypto.createHash('sha1').update(chave + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    const pedidos = String(req.headers['sec-websocket-protocol'] || '').split(',').map((s) => s.trim());
    sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + aceite + '\r\n' + (pedidos.includes('mqtt') ? 'Sec-WebSocket-Protocol: mqtt\r\n' : '') + '\r\n');
    sock.setNoDelay(true); sock.setTimeout(CALADO, () => sock.destroy());
    soquetes.add(sock); conta.conexoes++;
    const c = {
      assuntos: new Set(), aberto: true, entrou: false,
      cru(b) { if (!c.aberto) return; if (sock.writableLength > MAX_BUFFER * 4) { sock.destroy(); return; } try { sock.write(b); } catch (e) { c.fechar(); } },
      enviar(d) { c.cru(quadro(2, d)); },
      fechar() { if (!c.aberto) return; c.aberto = false; clientes.delete(c); try { sock.end(quadro(8, Buffer.alloc(0))); } catch (e) { /* já fechou */ } },
    };
    clientes.add(c);
    let bruto = Buffer.alloc(0), mqtt = Buffer.alloc(0), partes = [];
    sock.on('data', (d) => {
      bruto = Buffer.concat([bruto, d]);
      try {
        while (c.aberto && bruto.length >= 2) {
          const fin = bruto[0] & 0x80, op = bruto[0] & 15; let n = bruto[1] & 127, i = 2;
          if (n === 126) { if (bruto.length < 4) return; n = bruto.readUInt16BE(2); i = 4; }
          else if (n === 127) { if (bruto.length < 10) return; n = Number(bruto.readBigUInt64BE(2)); i = 10; }
          if (!(bruto[1] & 0x80) || n > MAX_BUFFER) { c.fechar(); return; } // o navegador sempre mascara
          if (bruto.length < i + 4 + n) return;
          const m = bruto.subarray(i, i + 4), dados = Buffer.from(bruto.subarray(i + 4, i + 4 + n));
          for (let k = 0; k < dados.length; k++) dados[k] ^= m[k % 4];
          bruto = bruto.subarray(i + 4 + n);
          if (op === 8) { c.fechar(); return; }
          if (op === 9) { sock.write(quadro(10, dados)); continue; }
          if (op === 10) continue;
          partes.push(dados); if (!fin) continue;
          mqtt = Buffer.concat([mqtt, ...partes]); partes = [];
          const r = lerPacotes(mqtt); mqtt = Buffer.from(r.resto);
          if (mqtt.length > MAX_BUFFER) { c.fechar(); return; }
          for (const p of r.lista) tratar(c, p);
        }
      } catch (e) { c.fechar(); }
    });
    const fim = () => { c.aberto = false; clientes.delete(c); soquetes.delete(sock); };
    sock.on('close', fim); sock.on('error', fim);
  });
  return {
    estado: () => Object.assign({ clientes: clientes.size }, conta),
    mudar(n) { Object.assign(o, n); },
    derrubar() { soquetes.forEach((s) => s.destroy()); }, // testa a religação
  };
}
module.exports = { pendurar };

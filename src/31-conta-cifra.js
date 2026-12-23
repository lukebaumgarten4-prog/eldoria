// =====================================================================
//  ELDORIA · conta — compactar, cifrar e assinar os salvamentos
//  O que sai deste aparelho vai lacrado: só quem tem o código da conta
//  abre. Tudo aqui é síncrono de propósito: ao fechar a página não sobra
//  tempo para esperar o navegador, e o último salvamento precisa sair.
//  Nada foi inventado: SHA-256, HMAC, PBKDF2, HKDF, ChaCha20, DEFLATE e a
//  assinatura Schnorr da curva secp256k1 (BIP-340), conferidos em
//  tests/conta.js contra os vetores oficiais e contra o Node.
//  Não toca no DOM.
// =====================================================================
const Cifra = (() => {
  // ------------------------------------------------------------ bytes e textos
  const deTexto = (s) => new TextEncoder().encode(s), paraTexto = (b) => new TextDecoder('utf-8', { fatal: true }).decode(b);
  function junta(...l) { let n = 0; for (const p of l) n += p.length; const o = new Uint8Array(n); n = 0; for (const p of l) { o.set(p, n); n += p.length; } return o; }
  const hex = (b) => { let s = ''; for (const v of b) s += (v < 16 ? '0' : '') + v.toString(16); return s; };
  const deHex = (s) => { const o = new Uint8Array(s.length >> 1); for (let i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16); return o; };
  const paraB64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode.apply(null, b.subarray(i, i + 4096)); return btoa(s); };
  const deB64 = (t) => { const s = atob(t), o = new Uint8Array(s.length); for (let i = 0; i < o.length; i++) o[i] = s.charCodeAt(i); return o; };
  const sorteio = (n) => crypto.getRandomValues(new Uint8Array(n));

  // ------------------------------------------------------------ SHA-256, HMAC e PBKDF2
  const H0 = new Uint32Array(8), K = new Uint32Array(64);
  for (let p = 2, n = 0; n < 64; p++) { // as constantes são as casas decimais das raízes dos primeiros primos
    let primo = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { primo = false; break; }
    if (!primo) continue;
    const casas = (v) => (v - Math.floor(v)) * 4294967296;
    if (n < 8) H0[n] = casas(Math.sqrt(p)); K[n++] = casas(Math.cbrt(p));
  }
  const W = new Uint32Array(64);
  function mistura(h) { // as 16 primeiras palavras de W já estão no lugar
    for (let i = 16; i < 64; i++) { const x = W[i - 15], y = W[i - 2]; W[i] = W[i - 16] + W[i - 7] + (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10)); }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], q = h[7];
    for (let i = 0; i < 64; i++) {
      const t = (q + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
      const u = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      q = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += q;
  }
  const poe = (b, o) => { for (let i = 0; i < 16; i++, o += 4) W[i] = (b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]; };
  const palavras = (h) => { const o = new Uint8Array(32); for (let i = 0; i < 8; i++) { o[i * 4] = h[i] >>> 24; o[i * 4 + 1] = h[i] >>> 16; o[i * 4 + 2] = h[i] >>> 8; o[i * 4 + 3] = h[i]; } return o; };
  // h: estado de partida; antes: quantos bytes ele já engoliu
  function termina(h, b, antes) {
    let i = 0; for (; i + 64 <= b.length; i += 64) { poe(b, i); mistura(h); }
    const r = b.length - i, fim = new Uint8Array(r < 56 ? 64 : 128), bits = (b.length + antes) * 8;
    fim.set(b.subarray(i)); fim[r] = 128;
    const n = fim.length; for (let j = 0; j < 4; j++) { fim[n - 1 - j] = (bits >>> (j * 8)) & 255; fim[n - 5 - j] = (Math.floor(bits / 4294967296) >>> (j * 8)) & 255; }
    for (let j = 0; j < n; j += 64) { poe(fim, j); mistura(h); }
    return palavras(h);
  }
  const sha256 = (b) => termina(H0.slice(), b, 0);
  function chaveHmac(k) { // os dois estados que dependem só da chave
    if (k.length > 64) k = sha256(k);
    const faz = (x) => { const b = new Uint8Array(64).fill(x); for (let i = 0; i < k.length; i++) b[i] ^= k[i]; const h = H0.slice(); poe(b, 0); mistura(h); return h; };
    return [faz(0x36), faz(0x5c)];
  }
  const hmacCom = (q, b) => termina(q[1].slice(), termina(q[0].slice(), b, 64), 64);
  const hmac = (k, b) => hmacCom(chaveHmac(k), b);
  // 32 bytes a partir de uma senha. Demora de propósito: quem tentar adivinhar códigos paga esse preço a cada tentativa
  function pbkdf2(senha, sal, voltas) {
    const q = chaveHmac(senha), u = hmacCom(q, junta(sal, [0, 0, 0, 1])), h = new Uint32Array(8), t = new Uint32Array(8), v = new Uint32Array(8);
    for (let i = 0; i < 8; i++) v[i] = t[i] = (u[i * 4] << 24) | (u[i * 4 + 1] << 16) | (u[i * 4 + 2] << 8) | u[i * 4 + 3];
    const bloco = (de) => { for (let i = 0; i < 8; i++) W[i] = v[i]; W[8] = 0x80000000; for (let i = 9; i < 15; i++) W[i] = 0; W[15] = 768; h.set(de); mistura(h); v.set(h); };
    for (let n = 1; n < voltas; n++) { bloco(q[0]); bloco(q[1]); for (let i = 0; i < 8; i++) t[i] ^= v[i]; }
    return palavras(t);
  }

  // ------------------------------------------------------------ ChaCha20
  function chacha(chave, nonce, dados) {
    const le = (b, i) => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24), s = new Int32Array(16), x = new Int32Array(16), o = new Uint8Array(dados.length);
    s[0] = 0x61707865; s[1] = 0x3320646e; s[2] = 0x79622d32; s[3] = 0x6b206574;
    for (let i = 0; i < 8; i++) s[4 + i] = le(chave, i * 4); for (let i = 0; i < 3; i++) s[13 + i] = le(nonce, i * 4);
    const q = (a, b, c, d) => {
      let v = x[d] ^ (x[a] = x[a] + x[b]); x[d] = (v << 16) | (v >>> 16); v = x[b] ^ (x[c] = x[c] + x[d]); x[b] = (v << 12) | (v >>> 20);
      v = x[d] ^ (x[a] = x[a] + x[b]); x[d] = (v << 8) | (v >>> 24); v = x[b] ^ (x[c] = x[c] + x[d]); x[b] = (v << 7) | (v >>> 25);
    };
    for (let p = 0; p < dados.length; p += 64) {
      x.set(s);
      for (let i = 0; i < 10; i++) { q(0, 4, 8, 12); q(1, 5, 9, 13); q(2, 6, 10, 14); q(3, 7, 11, 15); q(0, 5, 10, 15); q(1, 6, 11, 12); q(2, 7, 8, 13); q(3, 4, 9, 14); }
      for (let i = 0; i < 16; i++) x[i] += s[i];
      for (let i = 0, n = Math.min(64, dados.length - p); i < n; i++) o[p + i] = dados[p + i] ^ (x[i >> 2] >>> ((i & 3) * 8));
      s[12]++;
    }
    return o;
  }
  // lacre: [1][24 bytes sorteados][texto cifrado][16 bytes que provam que ninguém mexeu]. Cada lacre usa chaves próprias
  const chavesDe = (k, n) => { const m = chaveHmac(hmac(k, n)), f = (i) => hmacCom(m, Uint8Array.of(i)); return [f(1), f(2).subarray(0, 12), f(3)]; };
  function lacra(chave, dados, selo) {
    const n = sorteio(24), [k, i, a] = chavesDe(chave, n), c = chacha(k, i, dados);
    return junta([1], n, c, hmac(a, junta([1], n, c, deTexto(selo || ''))).subarray(0, 16));
  }
  function abre(chave, b, selo) { // null: não foi esta conta que lacrou, ou chegou estragado
    if (!b || b.length < 41 || b[0] !== 1) return null;
    const n = b.subarray(1, 25), c = b.subarray(25, b.length - 16), m = b.subarray(b.length - 16), [k, i, a] = chavesDe(chave, n), t = hmac(a, junta([1], n, c, deTexto(selo || '')));
    let d = 0; for (let j = 0; j < 16; j++) d |= t[j] ^ m[j];
    return d ? null : chacha(k, i, c);
  }

  // ------------------------------------------------------------ DEFLATE (tabela fixa): o salvamento é um texto cheio de repetições
  const BASE_T = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], EXTRA_T = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const BASE_D = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], EXTRA_D = BASE_D.map((_, i) => (i < 4 ? 0 : (i >> 1) - 1));
  const vira = (v, n) => { let r = 0; for (let i = 0; i < n; i++) { r = (r << 1) | (v & 1); v >>= 1; } return r; };
  function compacta(b) {
    const o = []; let ac = 0, nb = 0;
    const bits = (v, n) => { ac |= v << nb; nb += n; while (nb >= 8) { o.push(ac & 255); ac >>>= 8; nb -= 8; } };
    const letra = (v) => { if (v < 144) bits(vira(48 + v, 8), 8); else if (v < 256) bits(vira(400 + v - 144, 9), 9); else if (v < 280) bits(vira(v - 256, 7), 7); else bits(vira(192 + v - 280, 8), 8); };
    const ult = new Int32Array(32768).fill(-1), ant = new Int32Array(b.length), id = (i) => ((b[i] << 10) ^ (b[i + 1] << 5) ^ b[i + 2]) & 32767, N = b.length;
    const guarda = (i) => { if (i + 2 < N) { const h = id(i); ant[i] = ult[h]; ult[h] = i; } };
    const melhor = (i) => { // o maior pedaço que já passou e se repete a partir daqui
      let t = 2, d = 0; if (i + 2 >= N) return [0, 0];
      const max = Math.min(258, N - i);
      for (let j = ult[id(i)], v = 0; j >= 0 && i - j <= 32768 && v < 96; j = ant[j], v++) { if (b[j + t] !== b[i + t]) continue; let k = 0; while (k < max && b[j + k] === b[i + k]) k++; if (k > t) { t = k; d = i - j; if (k === max) break; } }
      return d ? [t, d] : [0, 0];
    };
    bits(1, 1); bits(1, 2);
    for (let i = 0; i < N;) {
      let [t, d] = melhor(i); guarda(i);
      if (t && t < 32) { const p = melhor(i + 1); if (p[0] > t) t = 0; } // vale mais a pena começar uma letra depois
      if (!t) { letra(b[i++]); continue; }
      let a = 28; while (BASE_T[a] > t) a--; letra(257 + a); bits(t - BASE_T[a], EXTRA_T[a]);
      let c = 29; while (BASE_D[c] > d) c--; bits(vira(c, 5), 5); bits(d - BASE_D[c], EXTRA_D[c]);
      for (let k = 1; k < t; k++) guarda(i + k); i += t;
    }
    letra(256); if (nb) o.push(ac & 255);
    return Uint8Array.from(o);
  }
  function expande(b, max) { // só o que compacta() produz; qualquer outra coisa é recusada
    let o = new Uint8Array(Math.max(1024, b.length * 4)), n = 0, i = 0, ac = 0, nb = 0;
    const bits = (q) => { while (nb < q) { if (i >= b.length) throw new Error('fim antes da hora'); ac |= b[i++] << nb; nb += 8; } const v = ac & ((1 << q) - 1); ac >>>= q; nb -= q; return v; };
    const cabe = (q) => { if (n + q > max) throw new Error('grande demais'); if (n + q > o.length) { const p = new Uint8Array(Math.min(max, Math.max(o.length * 2, n + q))); p.set(o.subarray(0, n)); o = p; } };
    if (bits(1) !== 1 || bits(2) !== 1) throw new Error('formato desconhecido');
    for (;;) {
      let v = 0; for (let k = 0; k < 7; k++) v = (v << 1) | bits(1);
      let s; if (v < 24) s = 256 + v; else { v = (v << 1) | bits(1); if (v < 192) s = v - 48; else if (v < 200) s = 280 + v - 192; else s = 144 + ((v << 1) | bits(1)) - 400; }
      if (s < 256) { cabe(1); o[n++] = s; continue; }
      if (s === 256) return o.slice(0, n);
      if (s > 285) throw new Error('repetição inválida');
      const t = BASE_T[s - 257] + bits(EXTRA_T[s - 257]); let c = 0; for (let k = 0; k < 5; k++) c = (c << 1) | bits(1);
      if (c > 29) throw new Error('distância inválida');
      const d = BASE_D[c] + bits(EXTRA_D[c]); if (d > n) throw new Error('distância inválida');
      cabe(t); for (let k = 0; k < t; k++, n++) o[n] = o[n - d];
    }
  }

  // ------------------------------------------------------------ assinatura Schnorr (secp256k1, BIP-340)
  // Os servidores só aceitam trocar um salvamento por outro se quem pede provar que é a mesma conta
  let E = null; // montado na primeira vez: BigInt não existe em navegador muito antigo
  function curva() {
    if (E) return E;
    const B = BigInt, u = B(1), z = B(0), d2 = B(2), d3 = B(3), d8 = B(8), P = (u << B(256)) - (u << B(32)) - B(977), N = B('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141');
    const G0 = [B('0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798'), B('0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8')];
    const m = (a, q) => { const r = a % (q || P); return r < z ? r + (q || P) : r; };
    const inv = (a, q) => { let x = m(a, q), y = q, r = u, s = z; while (x > u) { const k = y / x; [x, y] = [y - k * x, x]; [r, s] = [s - k * r, r]; } return m(r, q); };
    // pontos em coordenadas de Jacobi: [X, Y, Z], e null é o infinito
    const dobra = (p) => { if (!p) return null; const [X, Y, Z] = p, a = m(X * X), b = m(Y * Y), c = m(b * b), d = m(d2 * ((X + b) * (X + b) - a - c)), e = d3 * a, x = m(e * e - d2 * d); return [x, m(e * (d - x) - d8 * c), m(d2 * Y * Z)]; };
    const soma = (p, q) => { // q em coordenadas comuns
      if (!p) return [q[0], q[1], u];
      const [X, Y, Z] = p, zz = m(Z * Z), a = m(q[0] * zz - X), r = m(q[1] * zz * Z - Y);
      if (a === z) return r === z ? dobra(p) : null;
      const h = m(a * a), i = m(a * h), v = m(X * h), x = m(r * r - i - d2 * v); return [x, m(r * (v - x) - Y * i), m(Z * a)];
    };
    const vezes = (k) => { let p = null; for (let i = 255; i >= 0; i--) { p = dobra(p); if ((k >> B(i)) & u) p = soma(p, G0); } const zi = inv(p[2], P), z2 = m(zi * zi); return [m(p[0] * z2), m(p[1] * z2 * zi)]; };
    return (E = { N, z, u, vezes, m, num: (b) => B('0x' + hex(b)), bytes: (v) => deHex(v.toString(16).padStart(64, '0')) });
  }
  const etiqueta = (nome, ...l) => { const t = sha256(deTexto(nome)); return sha256(junta(t, t, ...l)); };
  function publica(sk) { const e = curva(), d = e.num(sk); if (d === e.z || d >= e.N) throw new Error('chave inválida'); return e.bytes(e.vezes(d)[0]); }
  function assina(msg, sk, aux) {
    const e = curva(); let d = e.num(sk); const p = e.vezes(d); if (p[1] & e.u) d = e.N - d;
    const px = e.bytes(p[0]), db = e.bytes(d), a = etiqueta('BIP0340/aux', aux || sorteio(32)), t = db.map((v, i) => v ^ a[i]);
    let k = e.m(e.num(etiqueta('BIP0340/nonce', t, px, msg)), e.N); if (k === e.z) throw new Error('tente de novo');
    const r = e.vezes(k); if (r[1] & e.u) k = e.N - k;
    const rx = e.bytes(r[0]), c = e.m(e.num(etiqueta('BIP0340/challenge', rx, px, msg)), e.N);
    return junta(rx, e.bytes(e.m(k + c * d, e.N)));
  }

  return { deTexto, paraTexto, junta, hex, deHex, paraB64, deB64, sorteio, sha256, hmac, pbkdf2, chacha, lacra, abre, compacta, expande, publica, assina, tem: () => typeof BigInt === 'function' && typeof crypto !== 'undefined' && !!crypto.getRandomValues };
})();
G.S.Cifra = Cifra;

// =====================================================================
//  ELDORIA · núcleo — namespace, aleatoriedade, dados (d20), eventos, utilidades
//  Este arquivo não toca no DOM: é carregado também pelos testes em Node.
// =====================================================================
const G = (globalThis.G = globalThis.G || {});
G.VERSION = '1.0.0';
G.D = G.D || {};   // dados (classes, habilidades, itens, inimigos, mapas, diálogos)
G.S = G.S || {};   // sistemas (personagem, árvore, inventário, party, missões, combate, mundo, salvamento)
G.R = G.R || {};   // arte e renderização
G.SC = G.SC || {}; // cenas
const TILE = 16;

// ---------- aleatoriedade (semeável para testes) ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const RNG = {
  _f: mulberry32((Date.now() ^ 0x5eed1) >>> 0),
  seed(n) { this._f = mulberry32(n >>> 0); },
  f() { return this._f(); },
  int(a, b) { return a + Math.floor(this._f() * (b - a + 1)); },
  pick(a) { return a[Math.floor(this._f() * a.length)]; },
  chance(p) { return this._f() < p; },
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this._f() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; },
  weighted(list, wf) {
    let tot = 0; for (const x of list) tot += Math.max(0, wf(x));
    if (tot <= 0) return list[0];
    let r = this._f() * tot;
    for (const x of list) { r -= Math.max(0, wf(x)); if (r < 0) return x; }
    return list[list.length - 1];
  },
};
G.RNG = RNG;
// ruído determinístico por coordenada (decoração de mapas)
function hash2(i, j, s = 0) {
  let h = (i * 374761393 + j * 668265263 + s * 982451653) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}
function vnoise(x, y, s = 0) { // value noise suave
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s = 0) { return vnoise(x, y, s) * 0.6 + vnoise(x * 2.1, y * 2.1, s + 7) * 0.3 + vnoise(x * 4.3, y * 4.3, s + 13) * 0.1; }

// ---------- dados ----------
const DICE_RE = /^\s*(\d*)d(\d+)\s*([+-]\s*\d+)?\s*$/i;
function parseDice(s) {
  if (s == null) return { n: 0, d: 0, k: 0 };
  if (typeof s === 'number') return { n: 0, d: 0, k: s };
  if (typeof s === 'object') return s;
  const m = DICE_RE.exec(s);
  if (!m) { const k = parseInt(s, 10); return { n: 0, d: 0, k: isNaN(k) ? 0 : k }; }
  return { n: m[1] === '' ? 1 : +m[1], d: +m[2], k: m[3] ? parseInt(m[3].replace(/\s/g, ''), 10) : 0 };
}
function rollDice(s, opt) {
  const p = parseDice(s); opt = opt || {};
  const n = p.n * (opt.crit ? 2 : 1);
  let t = 0;
  for (let i = 0; i < n; i++) t += opt.max ? p.d : RNG.int(1, p.d);
  return t + p.k;
}
function avgDice(s) { const p = parseDice(s); return p.n * (p.d + 1) / 2 + p.k; }
function diceStr(p) {
  p = parseDice(p);
  let s = p.n ? p.n + 'd' + p.d : '';
  if (p.k) s += (s ? (p.k > 0 ? '+' : '') : '') + p.k;
  return s || '0';
}
function scaleDice(s, mult) { const p = parseDice(s); return { n: Math.max(0, Math.round(p.n * mult)), d: p.d, k: Math.round(p.k * mult) }; }
function addFlat(s, k) { const p = parseDice(s); return { n: p.n, d: p.d, k: p.k + k }; }
function d20(adv) { // adv: 1 vantagem, -1 desvantagem, 0 normal
  const a = RNG.int(1, 20);
  if (!adv) return { r: a, rolls: [a] };
  const b = RNG.int(1, 20);
  return { r: adv > 0 ? Math.max(a, b) : Math.min(a, b), rolls: [a, b] };
}

// ---------- regras base (D&D simplificado) ----------
const mod = (score) => Math.floor((score - 10) / 2);
const profOf = (lvl) => 2 + Math.floor((lvl - 1) / 4);
const signed = (n) => (n >= 0 ? '+' : '') + n;

// ---------- eventos ----------
const Bus = {
  h: Object.create(null),
  on(e, f) { (this.h[e] || (this.h[e] = [])).push(f); return f; },
  off(e, f) { const l = this.h[e]; if (l) { const i = l.indexOf(f); if (i >= 0) l.splice(i, 1); } },
  emit(e, d) { const l = this.h[e]; if (l) for (const f of l.slice()) f(d); },
};
G.on = (e, f) => Bus.on(e, f);
G.emit = (e, d) => Bus.emit(e, d);

// ---------- utilidades ----------
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const approach = (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));
const sum = (arr, f) => { let s = 0; for (const x of arr) s += f ? f(x) : x; return s; };
const clone = (o) => JSON.parse(JSON.stringify(o));
let _uid = 1;
const uid = (p) => (p || 'u') + (_uid++).toString(36) + Math.floor(RNG.f() * 1e6).toString(36);
const rv = (v, rank) => (Array.isArray(v) ? v[clamp((rank || 1) - 1, 0, v.length - 1)] : v); // valor por rank
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const pct = (x) => Math.round(x * 100) + '%';
function fmtGold(n) { return Math.floor(n).toLocaleString('pt-BR'); }
function keyBy(arr, k = 'id') { const o = {}; for (const x of arr) o[x[k]] = x; return o; }
// substitui {heroi} e afins pelo contexto do jogo. {t:no celular~no computador} muda conforme os controles em uso
function fmtText(s, ctx) {
  if (!s || s.indexOf('{') < 0) return s;
  const fem = !!(G.st && G.st.hero && G.st.hero.g === 'f'); // {o|a}: forma conforme o tratamento escolhido
  s = s.replace(/\{t:([^{}~]*)~([^{}~]*)\}/g, (m, a, b) => (G.Cel && G.Cel.on ? a : b));
  s = s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (fem ? b : a));
  return s.replace(/\{(\w+)\}/g, (m, k) => {
    if (ctx && ctx[k] != null) return ctx[k];
    if (G.textVars && G.textVars[k] != null) return typeof G.textVars[k] === 'function' ? G.textVars[k]() : G.textVars[k];
    return m;
  });
}
G.textVars = {
  heroi: () => G.st.hero.name,
  // com artigo quando a pessoa não escolheu apelido: "o Guerreiro", mas só "Lia"
  oheroi: () => (G.S.Char.semApelido(G.st.hero) ? (G.st.hero.g === 'f' ? 'a ' : 'o ') : '') + G.st.hero.name,
  doheroi: () => (G.S.Char.semApelido(G.st.hero) ? (G.st.hero.g === 'f' ? 'da ' : 'do ') : 'de ') + G.st.hero.name,
  classe: () => G.S.Char.className(G.st.hero),
};
Object.assign(G, { mulberry32, hash2, vnoise, fbm, parseDice, rollDice, avgDice, diceStr, scaleDice, addFlat, d20, mod, profOf, signed, clamp, lerp, approach, sum, clone, uid, rv, cap, pct, fmtGold, keyBy, fmtText });

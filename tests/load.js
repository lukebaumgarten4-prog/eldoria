// carrega os módulos de lógica (sem DOM) num contexto isolado do Node
// opts.conta: também os da conta (31-conta*.js) · opts.amb: o que trocar no ambiente (relógio, localStorage, WebSocket...)
const fs = require('fs'), vm = require('vm'), path = require('path');
const prontos = new Map(); // o texto só é compilado uma vez, por mais aparelhos que um teste abra
function roteiro(files) {
  const k = files.join(); if (!prontos.has(k)) prontos.set(k, new vm.Script('"use strict";\n' + files.map((f) => `// ==== ${f} ====\n` + fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8')).join('\n'), { filename: 'eldoria-logic.js' }));
  return prontos.get(k);
}
module.exports = function load(opts) {
  opts = opts || {};
  const SRC = path.join(__dirname, '..', 'src');
  const skip = /^(0[1-7]|3\d|4\d)-/; // arte, fonte, áudio, entrada, render, UI e cenas
  const files = fs.readdirSync(SRC).filter((f) => /^\d\d-.*\.js$/.test(f) && (!skip.test(f) || (opts.conta && /^31-conta/.test(f)))).sort();
  const ctx = { console: opts.quiet ? { log() {}, warn() {}, error: console.error } : console, Math, JSON, Date, performance: { now: () => Date.now() }, setTimeout, clearTimeout, setInterval, clearInterval, TextEncoder, TextDecoder, WebSocket: globalThis.WebSocket };
  if (opts.conta) Object.assign(ctx, { btoa, atob, crypto: require('crypto').webcrypto });
  Object.assign(ctx, opts.amb || {});
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  roteiro(files).runInContext(ctx);
  const G = ctx.G;
  G.settings = { music: 0.5, sfx: 0.5, lockMouse: true, autoComp: true };
  G.notify = () => {};
  return { G, ctx, files };
};

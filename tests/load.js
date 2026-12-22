// carrega os módulos de lógica (sem DOM) num contexto isolado do Node
const fs = require('fs'), vm = require('vm'), path = require('path');
module.exports = function load(opts) {
  opts = opts || {};
  const SRC = path.join(__dirname, '..', 'src');
  const skip = /^(0[1-7]|3\d|4\d)-/; // arte, fonte, áudio, entrada, render, UI e cenas
  const files = fs.readdirSync(SRC).filter((f) => /^\d\d-.*\.js$/.test(f) && !skip.test(f)).sort();
  const ctx = { console: opts.quiet ? { log() {}, warn() {}, error: console.error } : console, Math, JSON, Date, performance: { now: () => Date.now() }, setTimeout, clearTimeout, setInterval, clearInterval, TextEncoder, TextDecoder, WebSocket: globalThis.WebSocket };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  const code = files.map((f) => `// ==== ${f} ====\n` + fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
  vm.runInContext('"use strict";\n' + code, ctx, { filename: 'eldoria-logic.js' });
  const G = ctx.G;
  G.settings = { music: 0.5, sfx: 0.5, lockMouse: true, autoComp: true };
  G.notify = () => {};
  return { G, ctx, files };
};

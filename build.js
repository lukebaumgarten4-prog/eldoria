/* Monta o jogo a partir de src/:
   - index.html   documento completo (abre com dois cliques, pelo serve.js, e é o que vai para o Artifact)
   Uso: node build.js */
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const SRC = path.join(DIR, "src");
const tpl = fs.readFileSync(path.join(SRC, "template.html"), "utf8");
const files = fs.readdirSync(SRC).filter((f) => /^\d\d-.*\.js$/.test(f)).sort();
const code = files
  .map((f) => `// ==== ${f} ====\n` + fs.readFileSync(path.join(SRC, f), "utf8"))
  .join("\n")
  .replace(/<\/script/gi, "<\\/script");
// marca da versão: só as regras contam (dados e sistemas). Quem está em versões diferentes não divide a mesma batalha no online
const regras = files.filter((f) => /^(00|1\d|2\d)-/.test(f)).map((f) => fs.readFileSync(path.join(SRC, f), "utf8").replace(/\r\n/g, "\n")).join("\n");
const marca = require("crypto").createHash("sha1").update(regras).digest("hex").slice(0, 8);
// confere cada módulo antes de gravar: um erro de escrita não pode ir para o jogo pronto
for (const f of files) new (require("vm").Script)(fs.readFileSync(path.join(SRC, f), "utf8"), { filename: f });
const html = tpl.replace("<!--SCRIPT-->", () => `<script>\n"use strict";\n${code.replace("G.VERSION = '1.0.0';", () => `G.VERSION = '1.0.0'; G.BUILD = '${marca}';`)}\n</script>`);
if (!html.includes("G.BUILD = '" + marca)) throw new Error("não achei onde pôr a marca da versão");
fs.writeFileSync(path.join(DIR, "index.html"), html);
console.log(`ok: ${files.length} módulos, ${(html.length / 1024).toFixed(0)} KB, versão ${marca}`);

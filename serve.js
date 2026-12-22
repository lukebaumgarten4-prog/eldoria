/* Servidor de casa de Eldoria: entrega o jogo e liga os jogadores do modo online.
   Uso: node serve.js [porta]   (padrão 8290)
   Quem estiver na mesma rede abre http://ENDEREÇO-DESTE-COMPUTADOR:8290 e cai no mesmo mundo. */
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pendurar } = require("./mensageiro.js");

const PORT = Number(process.argv[2]) || 8290;
const ROOT = __dirname;
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png" };
// a página servida daqui sabe que este endereço também é um servidor do mundo online
const MARCA = '<meta name="eldoria-servidor" content="/mqtt">';

const servidor = http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split("?")[0]); } catch (e) { res.writeHead(400); res.end("endereço inválido"); return; }
  const file = path.join(ROOT, url === "/" ? "/index.html" : url);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end("nope"); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end("não encontrado"); return; }
    if (path.basename(file) === "index.html") data = Buffer.from(data.toString("utf8").replace("<head>", "<head>\n" + MARCA));
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
});
pendurar(servidor, { caminho: "/mqtt" });
servidor.listen(PORT, () => {
  console.log("Eldoria em http://localhost:" + PORT);
  for (const l of Object.values(os.networkInterfaces())) for (const a of l || []) if (a.family === "IPv4" && !a.internal) console.log("Na mesma rede: http://" + a.address + ":" + PORT);
});

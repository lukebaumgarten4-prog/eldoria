// =====================================================================
//  Eldoria · o robô joga a história inteira num navegador invisível:
//  anda, conversa, abre baús, resolve enigmas e luta, do começo ao fim.
//    node tests/robo/historia.js guerreiro,mago,ladino [capítulos=1-5] [lado=0|1] [celular]
//  Com o nome de um aparelho no fim (galaxy, iphoneDeitado...) ele joga pelo
//  toque: direcional, botões de ação e respostas com o dedo.
//  Até três classes ao mesmo tempo. Com lado=1 faz também as missões
//  secundárias e recruta companheiros. Precisa do Chrome instalado
//  (ou da variável CHROME) e do index.html já construído.
// =====================================================================
const { spawn } = require('child_process'), path = require('path');
const [classes = 'guerreiro', caps = '1-5', lado = '0', celular = ''] = process.argv.slice(2), [de, ate] = caps.split('-').map(Number);
if (!/^[1-5](-[1-5])?$/.test(caps) || ate < de) { console.log('Capítulos: um número de 1 a 5 ou uma faixa, como 2-4.'); process.exit(1); }
const joga = (cap, cls, porta) => new Promise((ok) => { let s = ''; const f = spawn(process.execPath, [path.join(__dirname, 'jogar.js'), String(cap), cls, String(porta), lado], { env: Object.assign({ CACAR: '7', LIM: '110' }, process.env, celular ? { CELULAR: celular } : {}) }); f.stdout.on('data', (d) => (s += d)); f.stderr.on('data', (d) => (s += d)); f.on('close', () => ok(s)); });
let ruim = 0;
async function corre(cls, porta) {
  for (let cap = de; cap <= (ate || de); cap++) {
    const s = await joga(cap, cls, porta), L = s.split('\n'), travou = /TEMPO ESGOTADO|FALHOU|ERROS DA PÁGINA|^ {2}lutas 0 /m.test(s) || !/— cap/.test(s); // todo capítulo tem lutas
    console.log(['== ' + cls + (celular ? ' (' + celular + ')' : '') + ' · capítulo ' + cap + (travou ? ' · TRAVOU' : ' · ok')].concat(L.filter((l) => /☠|ESGOTADO|FALHOU|ERROS|CONSOLE|^ {2}(lutas|grupo|chefes)/.test(l)).map((l) => l.slice(0, 420)), travou && !/— cap/.test(s) ? L.slice(-6) : []).join('\n'));
    if (travou) { ruim++; return; }
  }
}
(async () => { const fila = classes.split(','); await Promise.all([0, 1, 2].map(async (k) => { while (fila.length) await corre(fila.shift(), (+process.env.PORTA || 9610) + k * 10); })); console.log(ruim ? ruim + ' classe(s) não terminaram' : 'todas as classes chegaram ao fim'); process.exit(ruim ? 1 : 0); })();

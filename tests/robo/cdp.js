// navegador de teste (Chrome sem janela) dirigido pelo protocolo de depuração
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http');
const SAIDA = process.env.SAIDA || path.join(require('os').tmpdir(), 'eldoria-robo'); fs.mkdirSync(SAIDA, { recursive: true }); // saves, fotos e perfis do navegador ficam fora do projeto
const PAGINA = require('url').pathToFileURL(process.env.JOGO || path.join(__dirname, '../../index.html')).href; // JOGO=caminho testa outra cópia
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((f) => fs.existsSync(f));
// telas de celular: largura, altura (já sem as barras do navegador) e densidade
const APARELHOS = { iphone: [390, 664, 3], iphoneDeitado: [844, 340, 3], galaxy: [360, 640, 3], galaxyDeitado: [740, 304, 3], barato: [360, 566, 2], baratoDeitado: [640, 304, 2], pequeno: [320, 504, 2], pequenoDeitado: [568, 260, 2], tablet: [768, 954, 2], tabletDeitado: [1024, 698, 2] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const getJson = (url, method) => new Promise((ok, no) => { const q = http.request(url, { method: method || 'GET' }, (r) => { let s = ''; r.on('data', (d) => (s += d)); r.on('end', () => { try { ok(JSON.parse(s)); } catch (e) { no(e); } }); }); q.on('error', no); q.end(); });
class Page {
  constructor(ws, id, port) { this.ws = ws; this.id = id; this.port = port; this.n = 0; this.w = new Map(); this.logs = []; this.errs = [];
    ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && this.w.has(m.id)) { const [ok, no] = this.w.get(m.id); this.w.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); return; }
      if (m.method === 'Runtime.consoleAPICalled') this.logs.push(m.params.type + ': ' + m.params.args.map((a) => a.value !== undefined ? a.value : a.description).join(' '));
      if (m.method === 'Runtime.exceptionThrown') this.errs.push(m.params.exceptionDetails.exception ? m.params.exceptionDetails.exception.description : m.params.exceptionDetails.text); }; }
  send(method, params) { const id = ++this.n; return new Promise((ok, no) => { this.w.set(id, [ok, no]); this.ws.send(JSON.stringify({ id, method, params: params || {} })); }); }
  async eval(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception ? r.exceptionDetails.exception.description : r.exceptionDetails.text); return r.result.value; }
  async shot(file, clip) { const o = { format: 'png' }; if (clip) o.clip = Object.assign({ scale: 1 }, clip); const r = await this.send('Page.captureScreenshot', o); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); return file; }
  async click(x, y) { const b = { x, y, button: 'left', clickCount: 1 }; await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await sleep(40); await this.send('Input.dispatchMouseEvent', Object.assign({ type: 'mousePressed' }, b)); await sleep(50); await this.send('Input.dispatchMouseEvent', Object.assign({ type: 'mouseReleased' }, b)); await sleep(60); }
  async move(x, y) { await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await sleep(50); }
  async wheel(x, y, dy) { await this.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: dy }); await sleep(60); }
  async key(code, ms, key) { const K = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyE: 'e', KeyF: 'f', KeyI: 'i', KeyG: 'g', Enter: 'Enter', Escape: 'Escape', Tab: 'Tab', Space: ' ' }; const vk = { Enter: 13, Escape: 27, Tab: 9, Space: 32 }[code] || (code.startsWith('Key') ? code.charCodeAt(3) : 0); const o = { code, key: key || K[code] || code, windowsVirtualKeyCode: vk }; await this.send('Input.dispatchKeyEvent', Object.assign({ type: code === 'Enter' ? 'keyDown' : 'rawKeyDown' }, o)); await sleep(ms || 60); await this.send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, o)); await sleep(40); }
  async type(s) { await this.send('Input.insertText', { text: s }); await sleep(60); }
  async waitFor(expr, ms) { const t = Date.now(); for (;;) { if (await this.eval(expr)) return true; if (Date.now() - t > (ms || 10000)) throw new Error('esperei demais por: ' + expr); await sleep(80); } }
  // clica num ponto em coordenadas da interface do jogo
  async ui(x, y) { const k = await this.eval('G.UI.k/Math.min(devicePixelRatio||1,3)'); await this.click(x * k, y * k); }
  // clica no botão que tem este texto (o jogo registra os botões desenhados quando window.__btns existe)
  async btn(label, nth) {
    await this.eval(`(()=>{if(!window.__hook){window.__hook=1;const o=G.UI.btn;window.__b=[];G.UI.btn=function(x,y,w,h,l,op){window.__b.push([String(l),x,y,w,h,!!(op&&op.dis)]);return o.apply(this,arguments)};const bg=G.UI.begin;G.UI.begin=function(){window.__bl=window.__b;window.__b=[];return bg.apply(this,arguments)}}})()`);
    await sleep(120);
    const l = await this.eval('window.__bl.filter(b=>b[0].includes(' + JSON.stringify(label) + '))');
    const b = l[nth || 0]; if (!b) throw new Error('botão não encontrado: ' + label + ' — há: ' + (await this.eval('window.__bl.map(b=>b[0]).join(" | ")')));
    if (b[5]) throw new Error('botão desligado: ' + label);
    await this.ui(b[1] + b[3] / 2, b[2] + b[4] / 2); await sleep(80);
  }
  async close() { try { await getJson('http://127.0.0.1:' + this.port + '/json/close/' + this.id); } catch (e) {} try { this.ws.close(); } catch (e) {} }
}
async function launch(o) {
  o = Object.assign({ port: 9333, w: 1280, h: 800, dir: null }, o);
  const dir = o.dir || path.join(SAIDA, 'chrome-' + o.port); fs.mkdirSync(dir, { recursive: true });
  const p = spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + o.port, '--user-data-dir=' + dir, '--window-size=' + o.w + ',' + o.h, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 80; i++) { try { await getJson('http://127.0.0.1:' + o.port + '/json/version'); break; } catch (e) { await sleep(150); } }
  return {
    proc: p,
    // incognito: contexto separado (localStorage próprio), como outra pessoa
    async page(url, opt) {
      opt = opt || {};
      const v = await getJson('http://127.0.0.1:' + o.port + '/json/version');
      const bws = new WebSocket(v.webSocketDebuggerUrl); await new Promise((r) => (bws.onopen = r));
      const B = new Page(bws, 'browser', o.port);
      let ctx; if (opt.incognito) ctx = (await B.send('Target.createBrowserContext', {})).browserContextId;
      let tid; for (let i = 0; !tid; i++) { try { tid = (await B.send('Target.createTarget', { url: 'about:blank', browserContextId: ctx, newWindow: !!opt.janela || i > 0 })).targetId; } catch (e) { if (i > 12) throw e; await sleep(300); } }
      bws.close();
      const ws = new WebSocket('ws://127.0.0.1:' + o.port + '/devtools/page/' + tid); await new Promise((r) => (ws.onopen = r));
      const pg = new Page(ws, tid, o.port);
      await pg.send('Page.enable'); await pg.send('Runtime.enable');
      const cel = APARELHOS[opt.celular];
      if (opt.celular && !cel) throw new Error('aparelho desconhecido: ' + opt.celular + ' (há: ' + Object.keys(APARELHOS).join(', ') + ')');
      await pg.send('Emulation.setDeviceMetricsOverride', cel ? { width: cel[0], height: cel[1], deviceScaleFactor: cel[2], mobile: true, screenOrientation: { type: cel[0] > cel[1] ? 'landscapePrimary' : 'portraitPrimary', angle: cel[0] > cel[1] ? 90 : 0 } } : { width: opt.w || o.w, height: opt.h || o.h, deviceScaleFactor: 1, mobile: false });
      if (cel) { await pg.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await pg.send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36', platform: 'Linux armv81' }); }
      if (opt.before) await pg.send('Page.addScriptToEvaluateOnNewDocument', { source: opt.before });
      if (url) { await pg.send('Page.navigate', { url }); await sleep(500); }
      return pg;
    },
    async close() { try { p.kill(); } catch (e) {} await sleep(300); },
  };
}
module.exports = { launch, sleep, getJson, SAIDA, PAGINA, APARELHOS };

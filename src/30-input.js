// =====================================================================
//  ELDORIA · entrada — teclado (WASD, E, F, Esc) e mouse
//  Exploração: mouse travado/ignorado. Batalha e menus: mouse livre.
// =====================================================================
const Input = {
  keys: Object.create(null), down: Object.create(null), up: Object.create(null), order: [],
  mx: -1, my: -1, mdown: false, mpress: false, mrel: false, rpress: false, wheel: 0, moved: false, pq: [],
  locked: false, mode: 'free', canvas: null, direto: null, lostLockAt: 0, lastKeyAt: 0,
  init(canvas) {
    this.canvas = canvas;
    const block = new Set(['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Backspace']);
    addEventListener('keydown', (e) => {
      if (TextField.id || G.parado) return; // digitando, ou com o painel de socorro aberto: as teclas são da página
      if (G.Cel.on) G.Cel.volta();
      if (block.has(e.code)) e.preventDefault();
      if (!this.keys[e.code]) {
        this.down[e.code] = true;
        if (/^Key[WASD]$/.test(e.code)) { this.order = this.order.filter((k) => k !== e.code); this.order.push(e.code); }
      }
      this.keys[e.code] = true;
      this.lastKeyAt = performance.now();
      G.A && G.A.unlock();
    });
    addEventListener('keyup', (e) => { this.keys[e.code] = false; this.up[e.code] = true; this.order = this.order.filter((k) => k !== e.code); });
    addEventListener('blur', () => { this.keys = Object.create(null); this.order = []; this.mdown = false; });
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      this.mx = (e.clientX - r.left) * (canvas.width / r.width);
      this.my = (e.clientY - r.top) * (canvas.height / r.height);
    };
    canvas.addEventListener('mousedown', (e) => {
      G.A && G.A.unlock();
      if (G.Cel.on && !G.Cel.volta()) { if (e.button === 0) G.Cel.mouse('desce', e); return; } // telas de celular abertas no computador: o mouse faz o papel do dedo
      if (this.mode === 'locked') { this.tryLock(); return; }
      // cliques muito rápidos (vários no mesmo quadro) entram numa fila: um por quadro
      if (e.button === 0 && this.mpress) { const r = canvas.getBoundingClientRect(); this.pq.push({ x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) }); this.mdown = true; return; }
      pos(e);
      if (e.button === 0) { this.mdown = true; this.mpress = true; }
      if (e.button === 2) this.rpress = true;
    });
    // alguns pedidos ao navegador só valem dentro do próprio clique, e não no quadro seguinte: a tela deixa aqui o lugar e o que fazer
    canvas.addEventListener('click', (e) => { const d = this.direto; if (!d || this.mode === 'locked' || G.Cel.on) return; pos(e); const x = this.mx / G.UI.k, y = this.my / G.UI.k; if (x >= d.x && y >= d.y && x < d.x + d.w && y < d.y + d.h) d.fn(); });
    addEventListener('mouseup', (e) => { if (G.Cel.on) { G.Cel.mouse('sobe', e); return; } if (this.mode === 'locked') return; if (e.button === 0) { if (this.mdown) this.mrel = true; this.mdown = false; } });
    addEventListener('mousemove', (e) => { if (G.Cel.on && !((e.movementX || e.movementY) && G.Cel.volta())) { G.Cel.mouse('vai', e); return; } if (this.mode === 'locked' || this.locked) return; pos(e); this.moved = true; });
    canvas.addEventListener('wheel', (e) => { if (this.mode !== 'locked') { pos(e); this.wheel += Math.sign(e.deltaY); } e.preventDefault(); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => {
      const was = this.locked;
      this.locked = document.pointerLockElement === canvas;
      if (was && !this.locked && this.mode === 'locked' && !this._selfUnlock) { this.lostLockAt = performance.now(); G.emit('lockLost'); }
      this._selfUnlock = false;
    });
    document.addEventListener('pointerlockerror', () => { this.lockFailed = true; });
  },
  // exploração: esconde e trava o cursor; batalha/menus: cursor livre
  setMode(mode) {
    if (G.Cel.on) mode = 'free'; // com o dedo não há cursor para travar
    if (this.mode === mode) return;
    this.mode = mode;
    document.body.classList.toggle('nocursor', mode === 'locked');
    if (mode === 'free') { this.mdown = false; this.mpress = false; this.pq = []; if (this.locked) { this._selfUnlock = true; try { document.exitPointerLock(); } catch (e) {} } }
    else if (mode === 'locked') { this.mx = this.my = -1; this.tryLock(); }
  },
  tryLock() {
    if (this.mode !== 'locked' || this.locked) return;
    if (G.settings && !G.settings.lockMouse) return;
    if (performance.now() - this.lostLockAt < 1300) return; // o navegador recusa logo após sair com Esc
    try {
      const p = this.canvas.requestPointerLock();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  },
  flush() {
    this.down = Object.create(null); this.up = Object.create(null);
    this.mpress = false; this.mrel = false; this.rpress = false; this.wheel = 0; this.moved = false;
    if (this.pq.length && this.mode !== 'locked') { const p = this.pq.shift(); this.mx = p.x; this.my = p.y; this.mpress = true; }
  },
  larga() { this.keys = Object.create(null); this.order = []; this.mdown = this.mpress = false; this.pq = []; this.mx = this.my = -1; },
  k(c) { return !!this.keys[c]; },
  p(c) { return !!this.down[c]; },
  // direção mantida (a última tecla WASD pressionada vence)
  dir() {
    if (G.Cel.on) { const d = G.Cel.direcao(); if (d >= 0) return d; }
    const D = { KeyS: 0, KeyA: 1, KeyD: 2, KeyW: 3 };
    for (let i = this.order.length - 1; i >= 0; i--) { const c = this.order[i]; if (this.keys[c]) return D[c]; }
    for (const c in D) if (this.down[c]) return D[c]; // toque tão rápido que já soltou dentro do mesmo quadro
    return -1;
  },
};
G.Input = Input;

// ---------------- campo de texto (apelido, conversa do online) ----------------
// Um <input> invisível recebe a digitação (acentos, colar, teclado do celular);
// o jogo desenha o texto com a própria fonte. Enquanto ele está aberto, as
// teclas não mexem no herói.
const TextField = {
  el: null, id: null, o: null, pc: null,
  open(id, value, o) {
    if (G.Cel.on) this.larga(); // tocou em outro campo: o anterior termina
    this.o = o || {};
    if (!this.pc && !G.Cel.on) {
      const el = (this.pc = document.createElement('input'));
      el.type = 'text'; el.autocomplete = 'off'; el.spellcheck = false;
      el.setAttribute('autocapitalize', 'off'); el.setAttribute('autocorrect', 'off');
      el.style.cssText = 'position:fixed;left:0;top:0;width:10px;height:20px;opacity:0;border:0;padding:0;font-size:16px;pointer-events:none;z-index:5';
      document.body.appendChild(el);
      this.liga(el);
    }
    this.el = G.Cel.on ? G.Cel.campo(this) : this.pc;
    this.id = id;
    this.el.maxLength = this.o.max || 60;
    this.el.setAttribute('aria-label', this.o.label || 'Texto');
    this.el.value = value || '';
    Input.keys = Object.create(null); Input.order = [];
    this.el.focus({ preventScroll: true });
    try { this.el.setSelectionRange(this.el.value.length, this.el.value.length); } catch (e) {}
    if (G.UI) G.UI.fieldAt = G.time;
  },
  liga(el) {
    el.addEventListener('input', (e) => { if (!e.isComposing) this.filter(); });
    el.addEventListener('compositionend', () => this.filter());
    el.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.isComposing) return;
      if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); if (e.repeat) return; /* tecla que ficou presa ao abrir o campo */ this.fim(e.key === 'Enter'); }
    });
    el.addEventListener('blur', () => this.larga());
  },
  // Enter confirma, Esc desiste; sair do campo de outro jeito guarda o que foi escrito
  fim(ok) { if (!this.id) return; const o2 = this.o, v = this.value; this.close(); if (ok) o2.enter && o2.enter(v); else o2.esc && o2.esc(v); },
  larga() { if (!this.id) return; const o2 = this.o, v = this.value; this.close(); o2.blur && o2.blur(v); },
  filter() {
    if (!this.o || !this.o.filter) return;
    const v = this.el.value, f = this.o.filter(v);
    if (f === v) return;
    const p = Math.max(0, (this.el.selectionStart || 0) - (v.length - f.length));
    this.el.value = f; try { this.el.setSelectionRange(p, p); } catch (e) {}
  },
  close() {
    if (!this.id) return;
    this.id = null; Input.keys = Object.create(null); Input.order = [];
    try { this.el.blur(); if (Input.canvas) Input.canvas.focus({ preventScroll: true }); } catch (e) {}
    G.Cel.semCampo();
  },
  get value() { return this.el ? this.el.value : ''; },
  get caret() { return this.el && this.el.selectionStart != null ? this.el.selectionStart : this.value.length; },
  place(x, y, w, h) { if (this.el && this.el === this.pc) { const s = this.el.style; s.left = x + 'px'; s.top = y + 'px'; s.width = w + 'px'; s.height = h + 'px'; } },
};
G.TextField = TextField;

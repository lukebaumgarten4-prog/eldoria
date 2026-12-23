// roda dentro da página: um jogador automático que usa as mesmas teclas (ou, no celular, os mesmos toques) de quem joga
window.ROBO = (() => {
  const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]], KEY = ['KeyS', 'KeyA', 'KeyD', 'KeyW'];
  const EX = () => G.SC.explore, W = () => G.st.world, cond = (c) => Array.isArray(c) ? c.every(cond) : typeof c === 'string' && c.startsWith('js:') ? !!eval(c.slice(3)) : G.S.Script.cond(c);
  const S = { log: [], fila: [], i: 0, passo: null, erro: null, pronto: false, briga: 1, evita: {}, t: 0, lutas: 0, derrotas: {}, forca: 0, pocoes: 0, hpFim: [], tPasso: 0, barrou: [], vistas: {}, falas: 0, est: {} };
  const L = (...a) => S.log.push(a.join(' '));
  let soltar = [];
  const kd = (c) => dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, cancelable: true })), ku = (c) => dispatchEvent(new KeyboardEvent('keyup', { code: c }));
  // ---------- com o dedo: eventos de toque de verdade, nos lugares em que os botões foram desenhados ----------
  const CEL = () => G.Cel.on;
  function dedo(tipo, id, ux, uy) { // ux, uy em pontos da interface
    const cv = G.Render.cv, r = cv.getBoundingClientRect(), k = (G.UI.k * r.width) / cv.width, t = new Touch({ identifier: id, target: cv, clientX: r.left + ux * k, clientY: r.top + uy * k }), l = /end|cancel/.test(tipo) ? [] : [t];
    cv.dispatchEvent(new TouchEvent(tipo, { bubbles: true, cancelable: true, changedTouches: [t], touches: l, targetTouches: l }));
  }
  const dedada = (x, y) => { dedo('touchstart', 1, x, y); dedo('touchend', 1, x, y); }, noMeio = (b) => dedada(b[1] + b[3] / 2, b[2] + b[4] / 2);
  let rumo = -1, preso = false;
  function empurra(d) { const z = G.Cel.zona; if (!z) return false; if (!G.Cel.joy) { dedo('touchstart', 7, z.cx, z.cy); rumo = -1; } if (rumo !== d) { dedo('touchmove', 7, z.cx + DIRS[d][0] * z.r * 0.8, z.cy + DIRS[d][1] * z.r * 0.8); rumo = d; } return true; }
  function tocaCel(c) {
    soltar.push('dedo'); const t = G.scene.top, u = G.UI;
    if (t === EX()) { const b = G.Cel.botoes.find((q) => q.tecla === c); if (b) dedada(b.x + b.w / 2, b.y + b.h / 2); return; }
    if (t === G.SC.dialog) { if (!/^Digit/.test(c)) dedada(u.W / 2, u.H - 20); else { const b = btnsA.filter((q) => q[0] === '')[c[5] - 1]; if (b) noMeio(b); } return; }
    if (t === G.SC.ending) { if (!preso) { preso = true; dedo('touchstart', 3, u.W / 2, u.H / 3); } return; }
    if (c === 'Escape') { const b = btnsA.find((q) => q[0] === '' && q[4] === 23 && (q[3] === 32 || q[1] === 1)); if (b) noMeio(b); } // o × das janelas ou a seta de voltar
  }
  const toca = (c) => { if (CEL()) { tocaCel(c); return; } kd(c); soltar.push(c); };
  const solta = () => { if (CEL()) { if (G.Cel.joy) dedo('touchcancel', 7, 0, 0); rumo = -1; return; } for (const k of KEY) if (G.Input.keys[k]) ku(k); };
  const segura = (d) => { if (CEL()) { empurra(d); return; } KEY.forEach((k, i) => { if (i !== d && G.Input.keys[k]) ku(k); }); if (!G.Input.keys[KEY[d]]) kd(KEY[d]); };
  // ---------- mapas ----------
  const SOLART = ['boulder', 'book', 'seal', 'cracked', 'thorns', 'rubble', 'crystal', 'portal', 'base', 'jaula', 'nevoa', 'gelo', 'ouro', 'coroa', 'trono'];
  function entes(id) {
    if (EX().mapaId && EX().mapId() === id || EX().mapId() === id) return EX().ents().map((e) => ({ id: e.id, t: e.t, s: e.s, x: e.x, y: e.y, w: e.w, h: e.h, vis: e.vis, open: e.open, vivo: e }));
    const M = G.S.World.build(G.D.MAPS[id]), r = [];
    for (const s of G.D.MAPS[id].ents || []) {
      const p = G.S.World.entPos(M, s); if (!p) continue;
      const st = s.id ? W().ents[id + ':' + s.id] : null, e = { id: s.id, t: s.t, s, x: p[0], y: p[1], w: s.w || 1, h: s.h || 1, open: st === 'open' };
      if (s.t === 'enemy' && (((s.once || s.boss) && W().killed[s.id]) || (s.flag && G.st.flags[s.flag]))) continue;
      if (s.t === 'item' && st === 'taken') continue;
      if (st && st.x != null) { e.x = st.x; e.y = st.y; } if (st && st.mx != null) { e.x = st.mx; e.y = st.my; }
      if (s.t === 'gate' && (s.flagAll ? s.flagAll.every((f) => G.st.flags[f]) : s.flag && G.st.flags[s.flag])) e.open = true;
      e.vis = (!s.cond || cond(s.cond) || (s.t === 'warp' && !!s.lockMsg)) && st !== 'hidden'; if (st === 'shown' || (st && st.on)) e.vis = true;
      r.push(e);
    }
    return r;
  }
  function solido(e) {
    if (!e.vis) return false;
    if (['npc', 'enemy', 'chest', 'sign', 'board', 'lever', 'block', 'mirror', 'beam', 'receptor', 'save'].includes(e.t)) return true;
    if (e.t === 'gate') return !e.open;
    if (e.t === 'obj') return !!e.s.solid || SOLART.includes(e.s.art);
    if (e.t === 'warp') return !!(e.s.cond && !cond(e.s.cond));
    return false;
  }
  function modelo(id) {
    const vivo = EX().mapId() === id, M = vivo ? EX().mapa() : G.S.World.build(G.D.MAPS[id]), n = M.w * M.h;
    const m = { id, M, w: M.w, h: M.h, sol: new Uint8Array(n), ini: new Uint8Array(n), wp: new Int16Array(n).fill(-1), W: [], E: entes(id), ant: new Int32Array(n).fill(-2), esc: !!G.D.MAPS[id].escorrega };
    for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.tileSolid(x, y) && M.bAt(x, y) !== 3) m.sol[y * M.w + x] = 1;
    for (const e of m.E) {
      if (!e.vis) continue;
      const cel = []; for (let b = 0; b < e.h; b++) for (let a = 0; a < e.w; a++) if (e.x + a >= 0 && e.y + b >= 0 && e.x + a < M.w && e.y + b < M.h) cel.push((e.y + b) * M.w + e.x + a);
      if (e.t === 'warp') { if (solido(e)) { if (!e.s.door) for (const c of cel) m.sol[c] = 1; else for (const c of cel) m.sol[c] = 1; } else { m.W.push(e); for (const c of cel) { m.wp[c] = m.W.length - 1; m.sol[c] = 0; } } continue; }
      if (e.t === 'enemy') { for (const c of cel) m.ini[c] = 1; continue; }
      if (solido(e)) for (const c of cel) m.sol[c] = 1;
    }
    return m;
  }
  // caminho mais curto até um lugar do mundo. alvo(m,x,y) → true/obj quando chegou
  function rota(alvo, comIni) {
    const P = EX().player(), ini = EX().mapId(), Ms = {}, ids = []; const get = (id) => { if (!Ms[id]) { Ms[id] = modelo(id); Ms[id].k = ids.length; ids.push(id); } return Ms[id]; };
    const cod = (m, t) => m.k * 10000 + t, fila = [], m0 = get(ini), t0 = P.y * m0.w + P.x; m0.ant[t0] = -1; fila.push(cod(m0, t0));
    for (let q = 0; q < fila.length; q++) {
      const c = fila[q], m = Ms[ids[Math.floor(c / 10000)]], t = c % 10000, x = t % m.w, y = (t - x) / m.w, r = alvo(m, x, y);
      if (r) {
        const cam = []; let a = c; while (a >= 0) { const mm = Ms[ids[Math.floor(a / 10000)]], tt = a % 10000; cam.push({ map: mm.id, x: tt % mm.w, y: Math.floor(tt / mm.w), d: mm.dirs ? mm.dirs[tt] : -1 }); a = mm.ant[tt]; }
        return { cam: cam.reverse(), fim: r };
      }
      for (let d = 0; d < 4; d++) {
        let nx = x + DIRS[d][0], ny = y + DIRS[d][1]; const livre = (a, b) => a >= 0 && b >= 0 && a < m.w && b < m.h && !m.sol[b * m.w + a] && (comIni || !m.ini[b * m.w + a]);
        if (!livre(nx, ny)) continue;
        if (m.esc) while (m.M.gAt(nx, ny) === 'ice' && m.wp[ny * m.w + nx] < 0 && livre(nx + DIRS[d][0], ny + DIRS[d][1])) { nx += DIRS[d][0]; ny += DIRS[d][1]; }
        const nt = ny * m.w + nx, w = m.wp[nt];
        if (w >= 0) {
          const e = m.W[w], s = e.s; if (!G.D.MAPS[s.to]) continue; const mm = get(s.to); let tx = s.tx, ty = s.ty; if ((s.w || 1) > 1) tx += Math.max(0, Math.min(s.w - 1, nx - e.x)); if ((s.h || 1) > 1) ty += Math.max(0, Math.min(s.h - 1, ny - e.y));
          const tt = ty * mm.w + tx; if (mm.ant[tt] !== -2) continue; mm.dirs = mm.dirs || new Int8Array(mm.w * mm.h); mm.ant[tt] = c; mm.dirs[tt] = d + 10; fila.push(cod(mm, tt)); continue;
        }
        if (m.ant[nt] !== -2) continue; m.dirs = m.dirs || new Int8Array(m.w * m.h); m.ant[nt] = c; m.dirs[nt] = d; fila.push(cod(m, nt));
      }
    }
    return null;
  }
  // de onde dá para mexer nesta entidade (encostado, ou por cima do balcão)
  const BALC = ['counter', 'table', 'stall', 'altar'];
  function encosta(idMapa, e) {
    const m = { }; const o = new Map(); const M = EX().mapId() === idMapa ? EX().mapa() : G.S.World.build(G.D.MAPS[idMapa]);
    for (let b = 0; b < e.h; b++) for (let a = 0; a < e.w; a++) for (let d = 0; d < 4; d++) {
      const x = e.x + a - DIRS[d][0], y = e.y + b - DIRS[d][1]; o.set(x + ',' + y, d);
      if (e.t === 'npc' && BALC.includes(M.objAt(x, y))) o.set((x - DIRS[d][0]) + ',' + (y - DIRS[d][1]), d);
    }
    return o;
  }
  function acha(id) { for (const mid in G.D.MAPS) { if (!(G.D.MAPS[mid].ents || []).some((e) => e.id === id)) continue; const e = entes(mid).find((q) => q.id === id); return { map: mid, e }; } return null; }
  // ---------- cuidados: vida, pontos, equipamento ----------
  const ativos = () => G.S.Party.members(), fr = (c) => c.hp / G.S.Char.stats(c).maxHp;
  function valor(c) { const s = G.S.Char.stats(c), w = s.w || {}; const [n, d] = String(w.dice || '1d4').split('d').map(Number); const fis = (w.atk || 0) * 1.2 + n * (d + 1) / 2 + (w.dmg || 0), mag = (s.spellAtk || 0) * 1.5 + (s.dc || 0) * 1.2; const cast = !!s.cast; return s.maxHp * 0.25 + s.ca * 2.2 + (cast ? mag * 2.2 + fis * 0.4 : fis * 2) + (s.maxRes || 0) * 0.15 + s.vel * 0.2 + Object.values(s.saves || {}).reduce((a, b) => a + b, 0) * 0.15; }
  function equipa() {
    let mudou = 0;
    for (const it of G.st.inv.slice()) {
      const b = G.S.Items.base(it); if (b.stack || !['arma', 'escudo', 'armadura', 'capacete', 'botas', 'acess'].includes(b.slot)) continue;
      let melhor = null;
      for (const c of ativos()) {
        if (G.S.Char.canEquip(c, it)) continue;
        for (const sl of b.slot === 'acess' ? ['acess1', 'acess2'] : [b.slot]) {
          const antes = valor(c), eq = Object.assign({}, c.eq), hp = c.hp, fora = G.S.Char.equip(c, it, sl), g = valor(c) - antes; c.eq = eq; c.hp = hp;
          if (g > 1 && (!melhor || g > melhor.g)) melhor = { c, sl, g, fora };
        }
      }
      if (melhor) { G.S.Inv.removeItem(it); for (const o of G.S.Char.equip(melhor.c, it, melhor.sl)) G.S.Inv.addItem(o, false); mudou++; }
    }
    return mudou;
  }
  function pontos() { for (const c of G.S.Party.all()) if (c.apts > 0 || c.spts > 0) G.S.Party.autoBuild(c); }
  function cuida() {
    pontos(); equipa(); let g = 0;
    while (g++ < 12 && Math.min(...ativos().map(fr)) < 0.6 && ativos().reduce((a, c) => a + fr(c), 0) / ativos().length < 0.8 && G.S.Inv.count('racao') > 0) { G.S.Inv.useField('racao', ativos()[0]); S.est.racoes = (S.est.racoes || 0) + 1; }
    for (const c of ativos()) for (const p of ['pocao', 'pocao_maior', 'pocao_superior', 'pocao_suprema']) while (fr(c) < 0.5 && G.S.Inv.count(p) > 2) { G.S.Inv.useField(p, c); S.pocoes++; }
  }
  // compra como quem passa na loja: { racao: 5, pocao: 6 } (quantos quer ter)
  function compra(q) { let d = 0; for (const c of ativos()) { const s = G.S.Char.stats(c); d = Math.max(d, (s.M.discount || 0) + Math.max(0, s.md.car) * 0.02); } d = Math.min(0.4, d); for (const id in q) { const p = Math.max(1, Math.round(G.D.ITEMS[id].price * (1 - d))); while (G.S.Inv.count(id) < q[id] && G.st.gold >= p + 20) { G.S.Inv.gold(-p); G.S.Inv.add(id, 1); } } }
  function vende() { for (const it of G.st.inv.slice()) { const b = G.S.Items.base(it); if (b.stack || b.slot === 'quest' || b.slot === 'tool' || it.rar === 'lendario') continue; const p = G.S.Items.sellPrice(it); G.S.Inv.removeItem(it); G.S.Inv.gold(p); } }
  // ---------- batalha: cada herói joga sozinho (golpes escolhidos pela mesma lógica do automático) e usa poções ----------
  function ligaBatalha() {
    const C = G.S.Combat, o = C.next; if (C.__robo) return; C.__robo = 1;
    G.S.Combat = Object.assign(Object.create(Object.getPrototypeOf(C)), {}); G.S.Combat = new Proxy(C, { get(a, k) { if (k !== 'next') return a[k]; return () => {
      const r = o(); if (r !== 'input') return r; const u = C.B.cur;
      if (u.hp < u.maxHp * 0.38) for (const p of ['pocao_suprema', 'pocao_superior', 'pocao_maior', 'pocao']) if (G.S.Inv.count(p) > 0) { const q = C.act({ kind: 'item', id: p, target: u }); if (q && q.ok) { S.pocoes++; if (C.B.cur === u) C.autoTurn(); return 'anim'; } }
      const caido = C.B.units.find((x) => x.side === 'P' && x.kind === 'hero' && x.hp <= 0 && !x.gone); if (caido && G.S.Inv.count('pena_fenix') > 0) { const q = C.act({ kind: 'item', id: 'pena_fenix', target: caido }); if (q && q.ok) { if (C.B.cur === u) C.autoTurn(); return 'anim'; } }
      C.autoTurn(); return 'anim';
    }; } });
  }
  let btns = [], btnsA = [];
  function ligaBotoes() { const o = G.UI.btn, b0 = G.UI.begin; G.UI.btn = function (x, y, w, h, l, op) { if (!G.UI.atras) btns.push([String(l), x, y, w, h, !!(op && op.dis)]); return o.apply(this, arguments); }; G.UI.begin = function () { if (btns.length) btnsA = btns; btns = []; return b0.apply(this, arguments); }; }
  function clica(rot) { const b = btnsA.find((q) => q[0].includes(rot) && !q[5]); if (!b) return false; S.dz = 4; if (CEL()) { if (preso) { preso = false; dedo('touchcancel', 3, 0, 0); } noMeio(b); return true; } const cv = G.Render.cv, r = cv.getBoundingClientRect(), k = G.UI.k, X = r.left + (b[1] + b[3] / 2) * k * r.width / cv.width, Y = r.top + (b[2] + b[4] / 2) * k * r.height / cv.height; const o = { clientX: X, clientY: Y, button: 0, bubbles: true }; dispatchEvent(new MouseEvent('mousemove', o)); cv.dispatchEvent(new MouseEvent('mousedown', o)); cv.dispatchEvent(new MouseEvent('mouseup', o)); return true; }
  // ---------- conversa ----------
  function dialogo() {
    const c = G.SC.dialog.atual && G.SC.dialog.atual(); if (!c) return;
    if (CEL() && c.t === 'choice') { if (S.dlg !== c) { S.dlg = c; S.dlgT = G.time; } if (G.time - S.dlgT < 0.5) return; } // as respostas demoram um instante para aceitar o toque
    if (c.t === 'choice') {
      const ops = c.opts.map((o, i) => [o.label, i, o.dis]).filter((o) => !o[2]); let k = -1; const esc = (S.passo && S.passo.esc) || [];
      if (typeof esc[0] === 'number') { const n = esc.shift(); if (c.opts[n] && !c.opts[n].dis) k = n; else L('   (opção ' + n + ' indisponível: ' + ops.map((o) => o[0].slice(0, 30)).join(' | ') + ')'); }
      else for (let j = 0; j < esc.length; j++) { const o = ops.find((q) => q[0].includes(esc[j])); if (o) { k = o[1]; esc.splice(j, 1); break; } }
      if (k < 0) { const novas = ops.filter((o) => !S.vistas[o[0]]); k = (novas.length ? novas : ops)[(novas.length ? novas : ops).length - 1][1]; } S.vistas[c.opts[k].label] = 1;
      if (S.eco) L('   ? ' + ops.map((o) => o[0].slice(0, 40)).join(' | ') + ' → ' + c.opts[k].label.slice(0, 40)); toca('Digit' + (k + 1)); return;
    }
    if (c.t === 'say') { if (!c.__v) { c.__v = 1; S.falas++; S.ultima = c.text; if (S.eco > 1) L('   ' + (c.sp ? c.sp.name : '') + ': ' + c.text.slice(0, 90)); G.SC.dialog.pula(); } toca('KeyE'); return; }
    if (c.t === 'check') { toca('KeyE'); return; }
  }
  // ---------- andar ----------
  let cam = null, parado = 0, ult = '', replan = 0;
  const larga = () => { cam = null; solta(); };
  function anda(alvo, chave) {
    const P = EX().player(), mid = EX().mapId();
    if (!cam || cam.chave !== chave) { const r = rota(alvo, 0) || rota(alvo, 1); if (!r) return 'sem caminho'; cam = r; cam.chave = chave; parado = 0; }
    const px = P.moving ? P.tx : P.x, py = P.moving ? P.ty : P.y; let i = -1; for (let j = cam.cam.length - 1; j >= 0; j--) { const c = cam.cam[j]; if (c.map === mid && c.x === px && c.y === py) { i = j; break; } }
    const pos = mid + px + ',' + py + P.moving; if (pos === ult) parado++; else { parado = 0; ult = pos; }
    if (i < 0) { if (P.moving) { solta(); return; } cam = null; if (++replan > 400) return 'perdido'; return; }
    if (i === cam.cam.length - 1) { solta(); return P.moving ? undefined : 'chegou'; }
    const n = cam.cam[i + 1], d = n.d % 10;
    if (parado > 45) { cam = null; parado = 0; solta(); if (++replan > 400) return 'preso em ' + pos; return; }
    if (!P.moving) { const e = EX().ents().find((q) => q.vis && q.t === 'enemy' && q.x === px + DIRS[d][0] && q.y === py + DIRS[d][1]); if (e) { solta(); toca('KeyF'); return; } }
    segura(d);
  }
  function vira(d) { const P = EX().player(); if (P.dir === d) return true; if (CEL()) { if (!P.moving && !G.Cel.joy && empurra(d)) { dedo('touchend', 7, 0, 0); rumo = -1; soltar.push('dedo'); } return false; } if (!P.moving && !G.Input.keys[KEY[d]]) { kd(KEY[d]); soltar.push(KEY[d]); } return false; }
  const perto = () => { let b = null, bd = 99; const P = EX().player(); for (const e of EX().ents()) if (e.vis && e.t === 'enemy' && !S.evita[e.id]) { const d = Math.max(Math.abs(e.x - P.x), Math.abs(e.y - P.y)); if (d <= 1 + (e.s.escala || 1) && d < bd) { bd = d; b = e; } } return b; };
  const nivelInimigo = (e) => Math.max(...e.s.group.map((g) => g[1]));
  // ---------- passos ----------
  function proximo(m) { if (S.passo) L((m ? '✗ ' + m + ' ' : '✓ ') + S.passo.nome + '  [nv ' + G.st.hero.lvl + ', ' + G.st.gold + ' ouro, ' + Math.round(G.st.time / 60) + ' min, lutas ' + S.lutas + ']'); if (m) S.erro = (S.erro ? S.erro + ' · ' : '') + m + ' em ' + S.passo.nome; larga(); replan = 0; S.passo = null; S.i++; }
  function executa() {
    if (!S.passo) { const p = S.fila[S.i]; if (!p) { S.pronto = true; solta(); return; } S.passo = Object.assign({ n: 0, tq: 0 }, p, { esc: (p.esc || []).slice() }); S.passo.nome = p.nome || p.t + ' ' + (p.id || p.map || p.q || ''); S.tPasso = S.t; if (p.se && !cond(p.se)) { S.passo = null; S.i++; return; } if (p.briga != null) S.briga = p.briga; }
    const p = S.passo; p.tq++;
    if (p.tq > 30000) return proximo('demorou demais');
    if (p.ate && cond(p.ate)) return proximo();
    const P = EX().player();
    if (S.briga && !P.moving) { const e = perto(); if (e && e.id !== p.id && (S.briga > 1 || !(e.s.boss)) ) { solta(); toca('KeyF'); return; } }
    if (S.cacar && !P.moving && p.t !== 'xy' && S.t % 3 === 0 && !p.semCaca) {
      const viv = ativos(), v = viv.reduce((a, c) => a + fr(c), 0) / viv.length;
      if (v > 0.55 && !S.alvo) { const E = EX().ents().filter((e) => e.vis && e.t === 'enemy' && !e.s.boss && e.id !== p.id && !(S.naoVai && S.naoVai[e.id]) && nivelInimigo(e) <= G.st.hero.lvl + 3 && Math.abs(e.x - P.x) + Math.abs(e.y - P.y) <= S.cacar); if (E.length) { E.sort((a, b) => Math.abs(a.x - P.x) + Math.abs(a.y - P.y) - Math.abs(b.x - P.x) - Math.abs(b.y - P.y)); const e = E[0], mid = EX().mapId(), r = rota((m, x, y) => m.id === mid && Math.max(Math.abs(e.x - x), Math.abs(e.y - y)) <= 2, 0); S.naoVai = S.naoVai || {}; if (r && r.cam.length <= S.cacar + 4 && r.cam.every((c) => c.map === mid)) { S.alvo = e.id; S.alvoT = S.t; } else S.naoVai[e.id] = 1; } }
      if (S.alvo) { const e = EX().ents().find((q) => q.id === S.alvo && q.vis); if (!e || S.t - S.alvoT > 700) { if (e) { S.naoVai = S.naoVai || {}; S.naoVai[S.alvo] = 1; } S.alvo = null; cam = null; } }
    }
    if (S.alvo) { const e = EX().ents().find((q) => q.id === S.alvo && q.vis); if (e) { const mid = EX().mapId(), r = anda((m, x, y) => m.id === mid && Math.max(Math.abs(e.x - x), Math.abs(e.y - y)) <= 2, 'caça' + e.x + ',' + e.y); if (r === 'chegou') { toca('KeyF'); cam = null; } else if (r) { S.naoVai = S.naoVai || {}; S.naoVai[S.alvo] = 1; S.alvo = null; } return; } S.alvo = null; cam = null; }
    switch (p.t) {
      case 'js': eval(p.cod); return proximo();
      case 'luz': { // descobre a posição dos espelhos (e do bloco) que acende um receptor, e monta os passos
        if (EX().mapId() !== p.map) { const r = anda((m) => m.id === p.map, 'luz' + p.map); if (r && r !== 'chegou') return proximo(r); return; }
        const M = EX().mapa(), E = EX().ents().filter((e) => e.vis), esp = E.filter((e) => e.t === 'mirror'), giram = esp.filter((e) => !e.s.fixed), feixes = E.filter((e) => e.t === 'beam').map((e) => ({ x: e.x, y: e.y, dir: e.s.dir })), blocos = E.filter((e) => e.t === 'block');
        const cobre = (e, x, y) => x >= e.x && y >= e.y && x < e.x + e.w && y < e.y + e.h, alvo = E.find((e) => e.id === p.id);
        const testa = (rots, bl) => { const C = E.map((e) => { const i = giram.indexOf(e); if (i >= 0) return Object.assign({}, e, { rot: rots[i], o: e }); if (bl && e === bl.e) return Object.assign({}, e, { x: bl.x, y: bl.y, o: e }); return Object.assign({}, e, { o: e }); }); const r = G.S.World.luz(M, feixes, (x, y) => C.find((e) => cobre(e, x, y) && ['mirror', 'receptor', 'beam', 'block', 'gate', 'npc', 'chest', 'obj', 'lever'].includes(e.t) && (e.t !== 'gate' || !e.open) && (e.t !== 'obj' || solido({ vis: 1, t: 'obj', s: e.s })))); return [...r.acesos].some((e) => e.o === alvo); };
        const cb = []; for (let i = 0; i < 1 << giram.length; i++) { const r = giram.map((e, j) => (i >> j) & 1); cb.push([r, r.reduce((a, v, j) => a + (v !== (giram[j].rot ? 1 : 0) ? 1 : 0), 0)]); } cb.sort((a, b) => a[1] - b[1]);
        const lug = [null]; for (const b of blocos) for (let rr = 1; rr <= 3; rr++) for (const [dx, dy] of DIRS) lug.push({ e: b, x: b.x + dx * rr, y: b.y + dy * rr });
        for (const bl of lug) { if (bl && (M.tileSolid(bl.x, bl.y) || E.some((e) => cobre(e, bl.x, bl.y)))) continue; const c = cb.find((q) => testa(q[0], bl)); if (!c) continue;
          const novos = []; if (bl) novos.push({ t: 'bloco', id: bl.e.id, x: bl.x, y: bl.y }); giram.forEach((e, j) => { if ((e.rot ? 1 : 0) !== c[0][j]) novos.push({ t: 'gira', id: e.id, rot: c[0][j] }); }); novos.push({ t: 'ver', ate: 'flag:' + alvo.s.flag, nome: 'luz em ' + p.id }); S.fila.splice(S.i + 1, 0, ...novos); return proximo(); }
        return proximo('sem solução de luz');
      }
      case 'sai': { if (EX().mapId() !== p.map && !P.moving) return proximo(); const r = anda((m) => m.id !== p.map, 'sai' + p.map); if (r && r !== 'chegou') return proximo(r); return; }
      case 'ver': return proximo('condição falsa');
      case 'grupo': { for (const id of G.st.party.slice()) if (id !== 'hero') G.S.Party.setActive(id, false); for (const id of p.ids) { if (!G.st.comps[id]) L('   (sem ' + id + ' no grupo)'); else G.S.Party.setActive(id, true); } for (const id of Object.keys(G.st.comps)) if (G.st.party.length < 4) G.S.Party.setActive(id, true); equipa(); return proximo(); }
      case 'itens': { const quer = (e) => e.vis && e.t === 'item' && e.s.item === p.item; const r = anda((m, x, y) => p.maps.includes(m.id) && m.E.some((e) => quer(e) && Math.abs(e.x - x) + Math.abs(e.y - y) <= 1), 'it' + p.item + G.S.Inv.count(p.item)); if (r === 'chegou') { const e = EX().ents().find((q) => quer(q) && Math.abs(q.x - P.x) + Math.abs(q.y - P.y) <= 1); if (!e) { cam = null; return; } const d = DIRS.findIndex(([a, b]) => P.x + a === e.x && P.y + b === e.y); if (d < 0) { toca('KeyE'); return; } if (vira(d)) toca('KeyE'); return; } if (r) return proximo(r); return; }
      case 'compra': vende(); compra(p.q); return proximo();
      case 'xy': { const r = anda((m, x, y) => m.id === p.map && x === p.x && y === p.y, 'xy' + p.x + ',' + p.y + p.map); if (r === 'chegou') return proximo(); if (r) return proximo(r); return; }
      case 'mapa': { if (EX().mapId() === p.map && !P.moving) return proximo(); const r = anda((m) => m.id === p.map, 'mapa' + p.map); if (r && r !== 'chegou') return proximo(r); return; }
      case 'descansa': { const r = anda((m, x, y) => m.E.some((e) => e.vis && e.t === 'save' && Math.abs(e.x - x) + Math.abs(e.y - y) === 1), 'descansa'); if (r === 'chegou') { const e = EX().ents().find((q) => q.t === 'save' && Math.abs(q.x - P.x) + Math.abs(q.y - P.y) === 1); const d = DIRS.findIndex(([a, b]) => P.x + a === e.x && P.y + b === e.y); if (vira(d)) { toca('KeyE'); p.n++; if (p.n > 1 || S.salvou) { S.salvou = 0; return proximo(); } } return; } if (r) return proximo(r); return; }
      case 'fala': case 'usa': {
        const a = acha(p.id); if (!a || !a.e || !a.e.vis) { if (p.n > 0 && !p.ate) return proximo(); return proximo('não está lá'); }
        if (p.n > 0 && !p.ate && !p.vezes) return proximo(); if (p.vezes && p.n >= p.vezes) return proximo(); if (p.n > (p.tent || 4)) return proximo('falou e não mudou');
        const o = encosta(a.map, a.e), k = 'e' + p.id + a.e.x + ',' + a.e.y, r = anda((m, x, y) => m.id === a.map && o.has(x + ',' + y) , k);
        if (r === 'chegou') { if (vira(o.get(P.x + ',' + P.y))) { p.n++; S.eco = p.eco || 0; toca('KeyE'); p.pausa = 3; } return; } if (r) return proximo(r); return;
      }
      case 'luta': {
        const a = acha(p.id); if (!a || !a.e || !a.e.vis) { if (p.n > 0 || p.talvez) return proximo(); return proximo('não está lá'); } if (p.n > 6) return proximo('não venceu');
        const al = 1 + (a.e.s.escala || 1), e = a.e, r = anda((m, x, y) => m.id === a.map && Math.max(Math.abs(e.x - x), Math.abs(e.y - y)) <= al, 'f' + p.id + e.x + ',' + e.y);
        if (r === 'chegou') { p.n++; toca('KeyF'); cam = null; return; } if (r) return proximo(r); return;
      }
      case 'caca': { // procura o inimigo mais próximo deste mapa que tenha um dos bichos
        const quer = (e) => e.vis && e.t === 'enemy' && !e.s.boss && (!p.bichos || e.s.group.some((g) => p.bichos.includes(g[0]))) && (!p.max || Math.max(...e.s.group.map((g) => g[1])) <= p.max);
        const r = anda((m, x, y) => m.id === p.map && m.E.some((e) => quer(e) && Math.max(Math.abs(e.x - x), Math.abs(e.y - y)) <= 2), 'caca' + S.lutas);
        if (r === 'chegou') { toca('KeyF'); cam = null; return; } if (r) { if (p.tudo) return proximo(); p.saiu = (p.saiu || 0) + 1; if (p.saiu > 8) return proximo(r); S.fila.splice(S.i, 0, Object.assign({}, S.fila[S.i - 0], { t: 'sai', map: p.map, nome: 'sair e voltar de ' + p.map, ate: null })); S.passo = null; larga(); } return;
      }
      case 'bloco': { // empurra um bloco até um lugar
        const a = acha(p.id), m = modelo(EX().mapId()); if (EX().mapId() !== a.map) { const r = anda((q) => q.id === a.map, 'bmapa' + a.map); if (r && r !== 'chegou') return proximo(r); return; }
        const b = a.e; if (!P.moving && b.x === p.x && b.y === p.y) return proximo();
        if (!p.plano) { if (P.moving) { solta(); return; } // busca em (bloco, jogador)
          const w = m.w, sol = (x, y) => x < 0 || y < 0 || x >= w || y >= m.h || m.sol[y * w + x] && !(x === b.x && y === b.y) || m.ini[y * w + x], ch = (bx, by, x, y) => ((by * w + bx) * 10000) + y * w + x, vis = new Map(), fila = [[b.x, b.y, P.x, P.y]]; vis.set(ch(b.x, b.y, P.x, P.y), null); let fim = null;
          for (let q = 0; q < fila.length && q < 400000; q++) { const [bx, by, x, y] = fila[q], c0 = ch(bx, by, x, y); if (bx === p.x && by === p.y) { fim = c0; break; } for (let d = 0; d < 4; d++) { const nx = x + DIRS[d][0], ny = y + DIRS[d][1]; let ax = bx, ay = by; if (nx === bx && ny === by) { ax = bx + DIRS[d][0]; ay = by + DIRS[d][1]; if (sol(ax, ay) || m.wp[ay * w + ax] >= 0 || m.E.some((e) => e.vis && e.t === 'item' && e.x === ax && e.y === ay)) continue; } else if (sol(nx, ny) || m.wp[ny * w + nx] >= 0) continue; const c = ch(ax, ay, nx, ny); if (vis.has(c)) continue; vis.set(c, [c0, d]); fila.push([ax, ay, nx, ny]); } }
          if (fim == null) return proximo('bloco sem solução'); const ds = []; let c = fim; while (vis.get(c)) { ds.push(vis.get(c)[1]); c = vis.get(c)[0]; } p.plano = ds.reverse(); p.pi = 0; p.par = 0; let tx = P.x, ty = P.y; p.traj = p.plano.map((d) => { tx += DIRS[d][0]; ty += DIRS[d][1]; return [tx, ty]; });
        }
        const cx = P.moving ? P.tx : P.x, cy = P.moving ? P.ty : P.y; if (p.pi < p.plano.length && cx === p.traj[p.pi][0] && cy === p.traj[p.pi][1]) { p.pi++; p.par = 0; }
        p.par = (p.par || 0) + 1; p.tot = (p.tot || 0) + 1; if (p.tot > 6000) return proximo('empurrão demorou'); if (p.par > 90) { p.plano = null; solta(); return; }
        if (p.pi >= p.plano.length) { solta(); return; } segura(p.plano[p.pi]); return;
      }
      case 'gira': { const a = acha(p.id); const rot = a.e.vivo ? a.e.vivo.rot || 0 : (W().ents[a.map + ':' + p.id] || { rot: a.e.s.rot || 0 }).rot; if (rot === p.rot) return proximo(); const o = encosta(a.map, a.e), r = anda((m, x, y) => m.id === a.map && o.has(x + ',' + y), 'g' + p.id); if (r === 'chegou') { if (vira(o.get(P.x + ',' + P.y))) toca('KeyE'); return; } if (r) return proximo(r); return; }
    }
    return proximo('passo desconhecido');
  }
  // ---------- a cada quadro ----------
  let naLuta = false, morto = 0, idle = 0, cair = 0;
  function tique() {
    S.t++; for (const c of soltar) ku(c); const tinha = soltar.length; soltar = [];
    if (tinha || G.Render.trans || S.pronto) return;
    const t = G.scene.top;
    if (t === G.SC.battle) {
      if (!naLuta) { naLuta = true; S.anotou = 0; S.lutas++; S.tl = S.t; const B = G.S.Combat.B; S.atual = B && B.units.filter((u) => u.side === 'E').map((u) => u.name + u.lvl).join('+'); { const ch = B && B.units.find((u) => u.boss); if (ch) (S.times = S.times || {})[Object.keys(G.D.MON).find((k) => G.D.MON[k] === ch.def) || ch.name] = { party: G.st.party.slice(), hero: JSON.parse(JSON.stringify(G.st.hero)), comps: JSON.parse(JSON.stringify(G.st.comps)) }; } solta(); }
      { const B = G.S.Combat.B; if (B && !B.over) { const H = B.units.filter((u) => u.side === 'P' && u.kind === 'hero'), v = Math.round(100 * H.reduce((a, u) => a + Math.max(0, u.hp) / u.maxHp, 0) / H.length); S.piorV = Math.min(S.piorV == null ? 100 : S.piorV, v); const c = H.filter((u) => u.hp <= 0).length; if (c > (S.caidosAgora | 0)) S.quedas = (S.quedas | 0) + c - (S.caidosAgora | 0); S.caidosAgora = c; } if (B && B.over && !S.anotou) { S.anotou = 1; const H = B.units.filter((u) => u.side === 'P' && u.kind === 'hero'); S.hpFim.push([S.atual, Math.round(100 * H.reduce((a, u) => a + Math.max(0, u.hp) / u.maxHp, 0) / H.length), G.st.hero.lvl, H.length, B.round, H.filter((u) => u.hp <= 0).length, B.over, B.units.some((u) => u.boss) ? 'C' : '', S.piorV == null ? 100 : S.piorV, S.quedas | 0]); S.piorV = null; S.quedas = 0; S.caidosAgora = 0; } }
      if (S.t % 5 === 0) { const B = G.S.Combat.B; if (B && B.over && btnsA.some((b) => b[0] === 'Continuar')) clica('Continuar'); }
      if (S.t - S.tl > 60000) { S.erro = 'luta sem fim: ' + S.atual; S.pronto = true; }
      return;
    }
    if (naLuta) naLuta = false;
    if (t === G.SC.gameover) { const k = (S.passo && S.passo.nome) || '?'; S.derrotas[S.atual] = (S.derrotas[S.atual] || 0) + 1; L('☠ derrota em ' + k + ' para ' + S.atual + ' (nv ' + G.st.hero.lvl + ')'); G.S.Save.load('auto'); G.scene.replace(G.SC.explore); larga(); G.S.Party.restAll(); if (S.derrotas[S.atual] >= 3) { S.barrou.push(S.atual); S.forca = 1; } return; }
    if (t === G.SC.dialog) { solta(); if (S.t % 2 === 0) dialogo(); return; }
    if (t === G.SC.ending) { S.fim = 1; solta(); toca('Space'); if (S.t % 7 === 0) { const b = btnsA.some((q) => q[0].startsWith('Continuar')); if (b) { S.viuFim = 1; clica('Continuar'); } } return; }
    if (t !== EX()) { solta(); if (t === G.SC.saveui) S.salvou = 1; if (S.t % 6 === 0) toca('Escape'); return; }
    if (!EX().livre()) { solta(); return; } S.vistas = {};
    if (S.passo && S.passo.pausa > 0) { S.passo.pausa--; return; }
    if (S.t % 10 === 0) cuida();
    executa();
  }
  // ---------- relógio acelerado ----------
  const DT = 40; let vt = 0;
  const Tm = (S.Tm = { robo: 0, jogo: 0 }); function roda(ms) { const fim = Date.now() + ms; let n = 0; while (Date.now() < fim && !S.pronto) { const a = performance.now(); tique(); const b = performance.now(); vt += DT; const l = window.__raf.splice(0); for (const f of l) f(vt); Tm.robo += b - a; Tm.jogo += performance.now() - b; n++; S.quadros = (S.quadros || 0) + 1; } return n; }
  function liga() {
    vt = performance.now() + 1000; ligaBatalha(); ligaBotoes();
    // só desenha a exploração de vez em quando (o resto do quadro roda igual)
    for (const sc of [G.SC.explore, G.SC.dialog]) { const o = sc.draw; let k = 0; sc.draw = function (dt, top) { if (k++ % 50 === 0 || S.foto || (CEL() && sc !== G.SC.explore)) return o.apply(this, arguments); if (CEL()) EX().controles(top); }; } // no celular os botões têm de estar na tela para serem tocados
    const bd = G.SC.battle.draw; let kb = 0; G.SC.battle.draw = function () { if (kb++ % 5 === 0 || S.dz > 0) { S.dz = Math.max(0, (S.dz || 0) - 1); return bd.apply(this, arguments); } };
    window.__motor = 1;
    const laco = () => { if (window.__motor) roda(45); setTimeout(laco, 0); }; laco();
  }
  return { S, liga, roda, rota, modelo, acha, cuida, compra, equipa, valor, L };
})();

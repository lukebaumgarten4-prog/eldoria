// =====================================================================
//  ELDORIA · interpretador de roteiros (diálogos, eventos, missões)
//  Um roteiro é uma lista de comandos: ['say', quem, texto], ['choice', [...]],
//  ['if', cond, sim, não], ['flag', x], ['give', item], ['quest','start',id] ...
//  A cena de diálogo mostra 'say'/'choice'; o resto roda aqui.
// =====================================================================
const Script = (() => {
  // condições: string ('flag:x', '!flag:x', 'q:id>=2', 'qdone:id', 'item:id', 'gold>=n', 'class:x', 'party:x', 'comp:x', 'lvl>=n', 'aff:x>=n', 'rep:x>=n') ou função
  function cond(c, ctx) {
    if (c == null) return true;
    if (typeof c === 'function') return !!c(ctx);
    if (Array.isArray(c)) return c.every((x) => cond(x, ctx));
    let neg = false;
    if (c[0] === '!') { neg = true; c = c.slice(1); }
    const st = G.st, r = (() => {
      const m = /^(\w+):([\w.]+)(?:(>=|<=|==|>|<)(-?\d+))?$/.exec(c);
      if (!m) { const m2 = /^(gold|lvl)(>=|<=|>|<|==)(\d+)$/.exec(c); if (!m2) return false; const v = m2[1] === 'gold' ? st.gold : st.hero.lvl; return cmp(v, m2[2], +m2[3]); }
      const [, k, id, op, n] = m;
      switch (k) {
        case 'flag': return op ? cmp(st.flags[id] | 0, op, +n) : !!st.flags[id];
        case 'q': { const q = st.quests[id]; const v = q ? (q.done ? 999 : q.stage) : -1; return op ? cmp(v, op, +n) : !!q; }
        case 'qdone': return !!(st.quests[id] && st.quests[id].done);
        case 'qactive': return !!(st.quests[id] && !st.quests[id].done);
        case 'item': return G.S.Inv.count(id) >= (op ? +n : 1);
        case 'class': return st.hero.cls === id;
        case 'party': return st.party.includes(id);
        case 'comp': return !!st.comps[id];
        case 'aff': return cmp((st.comps[id] && st.comps[id].aff) | 0, op || '>=', n == null ? 1 : +n);
        case 'rep': return cmp(st.rep[id] | 0, op || '>=', n == null ? 1 : +n);
        case 'killed': return !!st.world.killed[id];
        case 'chest': return !!st.world.chests[id];
        case 'visited': return !!st.world.visited[id];
      }
      return false;
    })();
    return neg ? !r : r;
  }
  function cmp(a, op, b) { return op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : op === '<' ? a < b : a === b; }
  // roda até um comando que precisa esperar o jogador
  function run(cmds, ctx, onEnd) {
    const R = { stack: [{ cmds: expand(cmds), pc: 0 }], ctx: ctx || {}, wait: null, done: false, onEnd };
    step(R);
    return R;
  }
  function expand(cmds) { return typeof cmds === 'string' ? (G.D.DLG[cmds] || [['say', '', '(roteiro ausente: ' + cmds + ')']]) : cmds; }
  function findLabel(R, name) {
    for (let d = R.stack.length - 1; d >= 0; d--) { const f = R.stack[d]; const i = f.cmds.findIndex((c) => c[0] === 'label' && c[1] === name); if (i >= 0) { R.stack.length = d + 1; f.pc = i + 1; return true; } }
    return false;
  }
  function jump(R, target) {
    if (target == null) return;
    if (typeof target === 'string') { if (!findLabel(R, target)) R.stack.push({ cmds: expand(target), pc: 0 }); }
    else R.stack.push({ cmds: target, pc: 0 });
  }
  function step(R) {
    let guard = 0;
    while (!R.done && !R.wait && guard++ < 2000) {
      const f = R.stack[R.stack.length - 1];
      if (!f) { finish(R); break; }
      if (f.pc >= f.cmds.length) { R.stack.pop(); continue; }
      const c = f.cmds[f.pc++];
      exec(R, c);
    }
  }
  function finish(R) { if (R.done) return; R.done = true; R.onEnd && R.onEnd(R); }
  const H = {}; // comandos
  function exec(R, c) {
    const h = H[c[0]];
    if (!h) { console.warn('comando desconhecido', c[0]); return; }
    h(R, ...c.slice(1));
  }
  // --- comandos que esperam ---
  H.say = (R, who, text, o) => { R.wait = { t: 'say', who, text: fmtText(text, R.ctx), o: o || {} }; };
  H.choice = (R, opts, o) => {
    const list = opts.filter((op) => cond(op[2], R.ctx)).map((op) => ({ label: fmtText(op[0], R.ctx), go: op[1], dis: op[3] && !cond(op[3], R.ctx) }));
    R.wait = { t: 'choice', opts: list, o: o || {} };
  };
  H.battle = (R, enc, o) => { R.wait = { t: 'battle', enc, o: o || {} }; };
  H.ui = (R, kind, arg) => { R.wait = { t: 'ui', kind, arg }; }; // loja, estalagem, ferreiro, guilda, mestre
  H.wait = (R, sec) => { R.wait = { t: 'wait', sec }; };
  H.check = (R, attr, dc, ok, fail, o) => {
    const res = G.S.Char.check(G.st.hero, attr, dc, o);
    R.lastCheck = res;
    R.wait = { t: 'check', res, ok, fail };
  };
  // --- comandos imediatos ---
  H.label = () => {};
  H.goto = (R, l) => jump(R, l);
  H.call = (R, id) => R.stack.push({ cmds: expand(id), pc: 0 });
  H.end = (R) => { R.stack.length = 0; finish(R); };
  H.if = (R, c, a, b) => { if (cond(c, R.ctx)) jump(R, a); else jump(R, b); };
  H.flag = (R, k, v) => { G.st.flags[k] = v === undefined ? 1 : v; G.emit('flag', k); };
  H.unflag = (R, k) => { delete G.st.flags[k]; };
  H.inc = (R, k, n) => { G.st.flags[k] = (G.st.flags[k] | 0) + (n || 1); G.emit('flag', k); };
  H.give = (R, id, n) => { G.S.Inv.giveNotify(id, n || 1); };
  H.giveItem = (R, item) => { G.S.Inv.addItem(typeof item === 'function' ? item() : item, true); };
  H.loot = (R, lvl, rar) => { G.S.Inv.addItem(G.S.Items.gen(lvl || G.st.hero.lvl, { rarity: rar }), true); };
  H.take = (R, id, n) => { G.S.Inv.remove(id, n || 1); };
  H.gold = (R, n) => { G.S.Inv.gold(n, true); };
  H.xp = (R, n) => { G.S.Party.giveXP(n, true); };
  H.quest = (R, op, id, stage) => { const Q = G.S.Quest; if (op === 'start') Q.start(id); else if (op === 'adv') Q.advance(id, stage); else if (op === 'done') Q.complete(id); else if (op === 'fail') Q.fail(id); };
  H.rep = (R, f, n) => { G.st.rep[f] = (G.st.rep[f] | 0) + n; G.notify && G.notify((n >= 0 ? 'Reputação +' : 'Reputação ') + n + ': ' + (G.D.FACTIONS[f] ? G.D.FACTIONS[f].n : f), n >= 0 ? '#63c74d' : '#e43b44'); };
  H.aff = (R, id, n) => { const c = G.st.comps[id]; if (c) { c.aff = (c.aff | 0) + n; G.notify && G.notify(c.name + (n >= 0 ? ' aprovou.' : ' desaprovou.'), n >= 0 ? '#63c74d' : '#e43b44'); } };
  H.recruit = (R, id) => { G.S.Party.recruit(id); };
  H.lore = (R, id) => { G.S.Quest.addLore(id); };
  H.heal = (R) => { G.S.Party.restAll(); };
  H.warp = (R, map, x, y, dir) => { R.ctx.warp = { map, x, y, dir }; G.emit('scriptWarp', { map, x, y, dir }); };
  H.sfx = (R, n) => G.A.sfx(n);
  H.music = (R, n) => G.A.music(n);
  H.shake = (R, n) => { G.Render.shake = n || 4; };
  H.ent = (R, id, op, a, b) => { G.emit('entOp', { id, op, a, b }); };
  H.autosave = () => G.S.Save && G.S.Save.auto();
  H.notify = (R, t, col) => G.notify && G.notify(fmtText(t, R.ctx), col);
  H.fn = (R, f) => { const r = f(R); if (r && r.wait) R.wait = r.wait; };
  H.set = (R, k, v) => { R.ctx[k] = v; };
  H.contract = () => {};
  // retoma depois de esperar (valor = escolha, resultado da batalha, etc.)
  function resume(R, val) {
    const w = R.wait; R.wait = null;
    if (w) {
      if (w.t === 'choice') { const op = w.opts[val]; if (op) jump(R, op.go); }
      else if (w.t === 'battle') { R.lastBattle = val; if (val === 'lose' && w.o.lose) jump(R, w.o.lose); else if (val === 'win' && w.o.win) jump(R, w.o.win); else if (val === 'fled' && w.o.fled) jump(R, w.o.fled); }
      else if (w.t === 'check') jump(R, w.res.ok ? w.ok : w.fail);
    }
    step(R);
  }
  return { run, resume, cond, H };
})();
G.S.Script = Script;
G.D.DLG = G.D.DLG || {};

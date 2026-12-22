// =====================================================================
//  ELDORIA · cena de diálogo (roda roteiros do 28-sys-script)
//  E / Espaço avança · W/S escolhe · E confirma. Mouse segue travado.
// =====================================================================
{
const DL = { mouse: 'locked', overlay: true };
G.SC.dialog = DL;
// quem fala: devolve { name, look } (e mon, quando é uma criatura)
function speaker(who, ctx) { const r = quem(who, ctx), P = who && G.D.PEOPLE[who]; if (P && P.mon) r.mon = P.mon; return r; }
function quem(who, ctx) {
  if (!who) return { name: '', look: null };
  if (who === 'npc' && ctx) return { name: ctx.name || '', look: ctx.look || null };
  if (who === 'hero') return { name: G.st.hero.name, look: G.st.hero.look };
  if (G.st && G.st.comps[who]) return { name: G.st.comps[who].name, look: G.st.comps[who].look };
  const P = G.D.PEOPLE[who];
  if (P) return { name: P.n, look: P.look || (G.D.COMPS[who] ? G.D.COMPS[who].look : null) };
  if (G.D.COMPS && G.D.COMPS[who]) return { name: G.D.COMPS[who].n, look: G.D.COMPS[who].look };
  if (ctx && who === ctx.who) return { name: ctx.name || who, look: ctx.look || null };
  return { name: who, look: null };
}
G.speaker = speaker;
let R = null, shown = 0, sel = 0, waitT = 0, ended = false, cur = null, child = false, checkTxt = null, blink = 0, lastSay = null;
DL.enter = function (arg) {
  ended = false; child = false; shown = 0; sel = 0; checkTxt = null; lastSay = null;
  R = G.S.Script.run(arg.cmds, arg.ctx || {}, () => { ended = true; });
  setup();
};
function setup() {
  cur = R.wait; shown = 0; sel = 0; checkTxt = null;
  if (!cur || ended) return;
  if (cur.t === 'say') { const sp = speaker(cur.who, R.ctx); cur.sp = sp; lastSay = cur; G.A.sfx('blip'); }
  if (cur.t === 'choice') { sel = 0; while (cur.opts[sel] && cur.opts[sel].dis) sel++; }
  if (cur.t === 'wait') waitT = cur.sec || 0.5;
  if (cur.t === 'check') { const r = cur.res; checkTxt = 'Teste de ' + r.label + (r.who && G.S.Party.members().length > 1 ? ' (' + r.who.name + ')' : '') + ': ' + r.roll + (r.bonus >= 0 ? ' + ' : ' − ') + Math.abs(r.bonus) + ' = ' + r.total + ' contra CD ' + r.dc + ' — ' + (r.ok ? 'Sucesso!' : 'Falha.'); G.A.sfx(r.ok ? 'confirm' : 'error'); }
  if (cur.t === 'battle') {
    child = true;
    const enc = typeof cur.enc === 'string' ? { group: G.D.ENC[cur.enc] } : cur.enc;
    G.Render.startTrans('battle', 0.9, () => G.scene.push(G.SC.battle, Object.assign({ biome: G.D.MAPS[G.st.world.map].bbiome || G.D.MAPS[G.st.world.map].biome, canLose: !!cur.o.lose, noFlee: !cur.o.fled, boss: !!cur.o.boss, music: cur.o.boss ? 'chefe' : 'batalha' }, enc)));
  }
  if (cur.t === 'ui') { child = true; const sc = G.SC[cur.kind]; if (!sc) { console.warn('interface', cur.kind); child = false; G.S.Script.resume(R); setup(); return; } G.scene.push(sc, cur.arg); }
}
DL.resume = function (val) {
  if (!child) return;
  child = false;
  if (cur && cur.t === 'battle') {
    const res = val === 'win' ? 'win' : val === 'lose' ? 'lose' : val === 'fled' ? 'fled' : 'win';
    G.S.Script.resume(R, res);
  } else G.S.Script.resume(R, val);
  setup();
};
function advance(val) { G.S.Script.resume(R, val); setup(); }
DL.update = function (dt) {
  blink += dt;
  if (ended) { close(); return; }
  if (!cur) { if (R.wait) setup(); else { ended = true; close(); } return; }
  if (child) return;
  const I = G.Input, ok = I.p('KeyE') || I.p('Space') || I.p('Enter');
  switch (cur.t) {
    case 'say': {
      const len = cur.text.length;
      if (shown < len) { shown = Math.min(len, shown + dt * 70 * (G.settings.textSpeed || 1)); if (ok) shown = len; }
      else if (ok) { G.A.sfx('click'); advance(); }
      break;
    }
    case 'choice': {
      const n = cur.opts.length;
      if (I.p('KeyW') || I.p('ArrowUp')) { let k = sel; do { k = (k - 1 + n) % n; } while (cur.opts[k].dis && k !== sel); sel = k; G.A.sfx('move'); }
      if (I.p('KeyS') || I.p('ArrowDown')) { let k = sel; do { k = (k + 1) % n; } while (cur.opts[k].dis && k !== sel); sel = k; G.A.sfx('move'); }
      for (let i = 0; i < Math.min(n, 9); i++) if (I.p('Digit' + (i + 1)) && !cur.opts[i].dis) { sel = i; G.A.sfx('confirm'); advance(i); return; }
      if (ok && cur.opts[sel] && !cur.opts[sel].dis) { G.A.sfx('confirm'); advance(sel); }
      break;
    }
    case 'wait': waitT -= dt; if (waitT <= 0) advance(); break;
    case 'check': if (ok) advance(); break;
  }
};
function close() {
  if (G.scene.top !== DL) return;
  const r = R;
  G.scene.pop(r);
}
// altura onde começa a conversa (com as opções): os avisos ficam acima disso
DL.atual = () => (ended || child ? null : cur);
DL.pula = () => { if (cur && cur.t === 'say') shown = cur.text.length; };
DL.topo = () => G.UI.H - 78 - (cur && !child && cur.t === 'choice' ? cur.opts.length * 14 + 14 : cur && !child && cur.sp && cur.sp.name ? 8 : 0);
DL.draw = function () {
  if (!cur || child) return;
  const U = G.UI;
  const w = Math.min(U.W - 16, 460), h = 70, x = Math.round(U.W / 2 - w / 2), y = U.H - h - 8;
  if (cur.t === 'say' || cur.t === 'check' || cur.t === 'choice') {
    const sayW = cur.t === 'say' ? cur : cur.t === 'choice' ? lastSay : null, prevSay = !!sayW;
    U.panel(x, y, w, h);
    let tx = x + 10, tw = w - 20;
    const sp = prevSay ? sayW.sp : null;
    if (sp && (sp.look || sp.mon)) { if (sp.mon) U.retratoMon(sp.mon, x + 9, y + 9, 1.5); else U.portrait(sp.look, x + 9, y + 9, 1.5); tx = x + 66; tw = w - 76; }
    if (sp && sp.name) { const nw = U.tw(sp.name) + 12; U.rect(tx - 2, y - 7, nw, 13, '#0f0b14'); U.rect(tx - 1, y - 6, nw - 2, 11, '#5c4326'); U.text(sp.name, tx + 4, y - 5, U.C.gold2); }
    if (prevSay) {
      const txt = sayW === cur ? cur.text.slice(0, Math.floor(shown)) : sayW.text;
      U.wrap(txt, tx, y + 10, tw, sp && sp.name ? U.C.ink : '#d8cfe6', { maxLines: 5 });
      if (sayW === cur && shown >= cur.text.length && Math.floor(blink * 3) % 2 === 0) { U.rect(x + w - 16, y + h - 13, 7, 2, U.C.gold); U.rect(x + w - 15, y + h - 11, 5, 2, U.C.gold); U.rect(x + w - 14, y + h - 9, 3, 2, U.C.gold); }
    }
    if (cur.t === 'check') { U.wrap(checkTxt, tx, y + 14, tw, cur.res.ok ? U.C.good : U.C.bad); U.text('E para continuar', x + w - 10, y + h - 15, U.C.mute, { align: 'right' }); }
    if (cur.t === 'choice') {
      const opts = cur.opts;
      const ch = opts.length * 14 + 10, cw = Math.min(U.W - 20, Math.max(180, ...opts.map((o) => U.tw(o.label) + 40)));
      const cx = Math.round(U.W / 2 - cw / 2), cy = y - ch - 4;
      U.panel(cx, cy, cw, ch);
      opts.forEach((o, i) => {
        const oy = cy + 6 + i * 14;
        if (i === sel) { U.rect(cx + 5, oy - 1, cw - 10, 13, '#3a2f48'); U.text('▶', cx + 9, oy + 1, U.C.gold); }
        U.text((i + 1) + '. ' + o.label, cx + 20, oy + 1, o.dis ? U.C.mute : i === sel ? U.C.gold2 : U.C.ink);
      });
      U.text('W/S escolher · E confirmar', x + w - 10, y + h - 12, U.C.mute, { align: 'right' });
    }
  }
};
} // fim do escopo

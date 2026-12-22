// =====================================================================
//  ELDORIA · combate por turnos (lógica pura, sem desenho)
//  REGRA FUNDAMENTAL: na 1ª rodada o herói (protagonista) sempre age
//  primeiro; depois a ordem segue a Velocidade (empate: party primeiro).
//  A lógica resolve tudo na hora e gera uma lista de eventos (B.ev) que a
//  cena de batalha anima em sequência.
// =====================================================================
const Combat = (() => {
  const PHYS = { cortante: 1, perfurante: 1, contundente: 1 };
  const ELEM = ['fogo', 'frio', 'raio', 'trovao', 'acido'];
  const ALLT = ['fogo', 'frio', 'raio', 'trovao', 'acido', 'veneno', 'necrotico', 'radiante', 'psiquico', 'forca'];
  const SK = () => G.D.SK, STD = () => G.D.ST;
  let B = null;

  // ------------------------------------------------------------------ unidades
  function baseUnit(o) {
    const u = Object.assign({ st: [], cds: {}, once: {}, side: 'P', hp: 1, maxHp: 1, res: 0, maxRes: 0, tags: [], resist: [], vuln: [], immune: [], immuneSt: [], M: {}, passives: [], skills: [], phasesDone: {}, dhp: 0, dres: 0, dbar: 0, dko: false, extra: 0, bonusUsed: false, slot: 0, hitBy: {} }, o);
    u.has = (id) => u.st.some((s) => s.id === id && s.dur > 0);
    u.getSt = (id, kind) => u.st.find((s) => s.id === id && s.dur > 0 && (kind == null || s.kind === kind));
    u.rank = (id) => (u.c ? u.c.tree[id] | 0 : 0);
    u.knows = (id) => (u.c ? G.S.Char.knows(u.c, id) : false);
    u.mod = (a) => (u.md ? u.md[a] || 0 : 0);
    u.alive = () => !u.ko && u.hp > 0;
    return u;
  }
  function heroUnit(c) {
    const s = G.S.Char.stats(c), R = G.D.RES[s.resId];
    const M = s.M;
    const dmgImm = [], stImm = [];
    for (const k of M.immune || []) (G.D.DMG[k] ? dmgImm : stImm).push(k);
    let res;
    if (s.resKind === 'mana') res = clamp(c.mp, 0, s.maxRes);
    else res = Math.min(s.maxRes, (R.start === 'max' ? s.maxRes : R.start(c)) + (M.resStart || 0));
    const u = baseUnit({
      id: c.id, kind: 'hero', side: 'P', c, name: c.name, cls: c.cls, lvl: c.lvl, look: c.look, isHero: !!c.isHero,
      hp: c.ko ? 0 : clamp(c.hp, 1, s.maxHp), ko: !!c.ko || c.hp <= 0, maxHp: s.maxHp, s, M, ca0: s.ca, vel0: s.vel, w: s.w,
      spellAtk: s.spellAtk, dc: s.dc, castAttr: s.cast || 'sab', md: s.md, saves: s.saves, prof: s.prof,
      resId: s.resId, resKind: s.resKind, maxRes: s.maxRes, res, resist: (M.resist || []).slice(), immune: dmgImm, immuneSt: stImm,
      deathWard: M.deathWard || 0, deathWardRage: M.deathWardRage || 0,
    });
    u.passives = G.S.Char.passives(c).filter((p) => SK()[p.id] && SK()[p.id].hooks);
    return u;
  }
  function monUnit(def, lvl, side, owner) {
    lvl = lvl || def.lvl;
    const d = lvl - def.lvl;
    let hp = Math.max(1, Math.round(def.hp * (1 + 0.15 * d)));
    let dmgP = parseDice(def.dmg);
    dmgP = { n: dmgP.n, d: dmgP.d, k: dmgP.k + d };
    let atk = def.atk + Math.floor(d / 2);
    const ca = def.ca + Math.floor(d / 3);
    if (owner && owner.M) { // feras do patrulheiro etc.
      const pp = owner.M.petPct || 0;
      hp = Math.round(hp * (1 + pp)); dmgP = { n: dmgP.n, d: dmgP.d, k: Math.round(dmgP.k * (1 + pp)) + Math.floor(pp * 10) };
    }
    const md = {}, saves = {};
    for (const a of G.D.ATTRS) { md[a] = Math.floor(lvl / 4); saves[a] = Math.floor(lvl / 3) + ((def.saves || []).includes(a) ? 3 + Math.floor(lvl / 5) : 0) - ((def.tags || []).includes('fera') && (a === 'int' || a === 'car') ? 2 : 0); }
    const u = baseUnit({
      id: uid('m'), kind: def.pet ? 'pet' : 'mon', pet: !!def.pet, owner: owner || null, side, def, name: def.n, lvl, hp, maxHp: hp, ca0: ca, vel0: def.vel,
      atk, dmgDice: dmgP, dtype: def.dtype || 'cortante', spellAtk: atk, dc: 10 + Math.floor(lvl / 2) + (def.dcB || 0), md, saves, prof: 2 + Math.floor(lvl / 4),
      tags: (def.tags || []).slice(), resist: (def.resist || []).slice(), vuln: (def.vuln || []).slice(), immune: (def.immune || []).slice(), immuneSt: (def.immuneSt || []).slice(),
      M: { dodge: def.dodge || 0 }, boss: !!def.boss, lr: def.lr || 0, skills: (def.skills || []).slice(), deathWard: def.deathWard || 0, castAttr: 'sab',
      xp: Math.round((def.xp || 0) * (1 + 0.2 * d)), resKind: 'none',
    });
    return u;
  }
  // ------------------------------------------------------------------ eventos e utilidades
  const ev = (e) => { B.ev.push(e); return e; };
  const msg = (txt, c) => ev({ k: 'msg', txt, c });
  const AGITA = 25, FECHA = 50; // online: depois da rodada 25 os monstros batem 20% mais forte a cada rodada, e na 50 a luta se desfaz (nenhuma dura para sempre)
  const living = (side) => B.units.filter((u) => u.side === side && u.alive());
  const enemiesOf = (u) => living(u.side === 'P' ? 'E' : 'P');
  const alliesOf = (u) => living(u.side);
  const downed = (x) => x.ko && !x.pet && !x.gone; // caído que ainda está na luta
  const stName = (id) => (STD()[id] ? STD()[id].n : id);
  function rnd() { return RNG.f(); }
  function pickRand(list) { return list.length ? list[Math.floor(rnd() * list.length)] : null; }
  function healPctFor(u) { return u.M.healPct || 0; }
  function auraFrom(u, key) { // maior bônus de aura vindo de aliados vivos (inclui o próprio)
    let best = 0;
    for (const a of alliesOf(u)) if (a.M && a.M[key]) best = Math.max(best, typeof a.M[key] === 'number' ? a.M[key] : 1);
    return best;
  }
  function caOf(u) {
    let ca = u.ca0;
    for (const s of u.st) {
      if (s.dur <= 0) continue;
      if (s.id === 'protegido') ca += s.val || 2;
      else if (s.id === 'exposto') ca -= s.val || 2;
      else if (s.id === 'postura') ca += s.val || 2;
      else if (s.id === 'acelerado') ca += 2;
      else if (s.id === 'forma' && s.kind === 'urso') ca += 2;
      else if (s.id === 'aura' && s.kind === 'dragao') ca += 3;
      else if (s.id === 'inspirado' && (s.val || 0) >= 3) ca += 1;
      const D = STD()[s.id]; if (D && D.ca && s.id !== 'exposto' && s.id !== 'acelerado') ca += D.ca;
    }
    if (u.M.caRage && u.has('furia')) ca += u.M.caRage;
    if (u.M.caHigh && u.hp > u.maxHp / 2) ca += u.M.caHigh;
    if (u.side === 'P') ca += auraFrom(u, 'auraCa');
    return ca;
  }
  function velOf(u) {
    let v = u.vel0;
    for (const s of u.st) { if (s.dur <= 0) continue; const D = STD()[s.id]; if (D && D.vel) v += D.vel; if (s.id === 'acelerado') v += 6; if (s.id === 'aura' && s.kind === 'anjo') v += 4; }
    return v;
  }
  // perfil de ataque com arma (heróis) ou natural (monstros)
  function weaponOf(u) {
    if (u.kind !== 'hero') return { n: u.def.atkName || 'Ataque', dice: u.dmgDice, type: u.dtype, ranged: !!u.def.ranged, atk: u.atk, dmg: 0, crit: 20 };
    const f = u.getSt('forma');
    if (f) {
      const big = f.kind === 'elemental', n = 2 + Math.floor(u.lvl / 5);
      return { n: big ? 'Punho de Pedra' : f.kind === 'urso' ? 'Garras de Urso' : 'Mordida de Lobo', dice: n + 'd6', type: big ? 'contundente' : 'perfurante', ranged: false, atk: u.prof + u.mod('sab') + (u.M.atk || 0), dmg: u.mod('sab') + (u.M.dmg || 0), crit: 20 - (u.M.critR || 0), form: f.kind };
    }
    return u.w;
  }
  function martialDie(u) { return '1d' + (u.lvl >= 17 ? 12 : u.lvl >= 11 ? 10 : u.lvl >= 5 ? 8 : 6); }
  function dcOf(u, e) {
    let dc = u.dc;
    if (e && e.dcAttr && u.kind === 'hero') dc = 8 + u.prof + u.mod(e.dcAttr) + (u.M.dc || 0);
    if (e && e.dcB) dc += e.dcB;
    const m = u.getSt('meta', 'int'); if (m && e && e._spell) dc += m.val || 0;
    return dc;
  }
  // ------------------------------------------------------------------ condições
  function stKey(id, kind) { return id + '|' + (kind || ''); }
  function putStatus(src, t, o) {
    if (!t || !t.alive()) return null;
    const id = o.id;
    if (!STD()[id]) { console.warn('condição desconhecida', id); return null; }
    let dur = o.dur == null ? 2 : o.dur;
    const ex = t.st.find((s) => stKey(s.id, s.kind) === stKey(id, o.kind) && s.dur > 0);
    const fresh = dur === 1 && (B.cur === t || B.phase === 'start');
    if (ex) {
      ex.dur = Math.max(ex.dur, dur); if (o.val != null) ex.val = Math.max(ex.val || 0, o.val); if (o.pow) ex.pow = o.pow; ex.src = src; ex.fresh = ex.fresh || fresh;
      if (o.type) ex.type = o.type; if (o.guard) ex.guard = 1; return ex;
    }
    const s = { id, dur, val: o.val, pow: o.pow, kind: o.kind, src, type: o.type, guard: o.guard, onlyAtk: o.onlyAtk, src1: o.src1, advVs: o.advVs, fresh, label: o.label };
    t.st.push(s);
    if (id === 'furia' && t.M && t.M.hpRage) addBarrier(t, t.M.hpRage, true);
    ev({ k: 'status', t, st: id, on: true, kind: o.kind });
    return s;
  }
  function removeStatus(t, id, quiet) {
    const had = t.st.some((s) => s.id === id && s.dur > 0);
    t.st = t.st.filter((s) => s.id !== id);
    if (had && !quiet) ev({ k: 'status', t, st: id, on: false });
  }
  function immuneTo(t, id) {
    if (t.immuneSt.includes(id)) return true;
    if (t.side === 'P') { for (const a of alliesOf(t)) if (a.M && a.M.auraImmune && a.M.auraImmune.includes(id)) return true; }
    if (id === 'amedrontado' && t.has('heroismo')) return true;
    if (id === 'envenenado' && t.getSt('forma', 'elemental')) return true;
    return false;
  }
  // teste de resistência
  function saveRoll(t, attr, dc, o) {
    o = o || {};
    let adv = o.dis ? -1 : 0;
    if (o.magic && t.M && t.M.saveMagic) adv = adv; // bônus fixo abaixo
    const r = d20(adv);
    let bonus = (t.saves && t.saves[attr]) || 0;
    const ab = t.getSt('abencoado'); if (ab) bonus += rollDice(ab.pow || '1d4');
    const ins = t.getSt('inspirado'); if (ins) bonus += rollDice(ins.pow || '1d6');
    if (t.has('amaldicoado')) bonus -= 1;
    if (o.magic && t.M) bonus += t.M.saveMagic || 0;
    if (t.side === 'P') { let best = 0; for (const a of alliesOf(t)) if (a.M && a.M.auraSave) best = Math.max(best, Math.max(1, a.mod('car'))); bonus += best; }
    let ok = r.r !== 1 && (r.r === 20 || r.r + bonus >= dc);
    if (!ok && t.boss && t.lr > 0 && !o.noLR) { t.lr--; ok = true; msg(t.name + ' usa Resistência Lendária! (' + t.lr + ' restantes)', '#feae34'); }
    return { ok, roll: r.r, total: r.r + bonus, dc };
  }
  // aplica uma condição negativa (efeito 'status')
  function applyStatus(src, t, e, ctx) {
    if (!t || !t.alive()) return false;
    let id = e.st;
    if (id === 'rnd_mind') id = rnd() < 0.5 ? 'encantado' : 'amedrontado';
    if (e.onlyTag && !e.onlyTag.some((g) => t.tags.includes(g))) return false;
    if (e.noBoss && t.boss) { msg(t.name + ' é imune a isso.', '#8b8398'); return false; }
    if (e.chance && rnd() >= e.chance) return false;
    if (immuneTo(t, id)) { ev({ k: 'miss', t, txt: 'Imune' }); return false; }
    if (e.save && !e.noSave && !(e.autoNonBoss && !t.boss)) {
      const meta = src.getSt && src.getSt('meta', 'int');
      const dc = dcOf(src, Object.assign({ _spell: ctx && ctx.spell }, e));
      const sv = saveRoll(t, e.save, dc, { dis: e.saveDis || (meta && ctx && ctx.spell), magic: ctx && ctx.spell });
      if (sv.ok) { ev({ k: 'miss', t, txt: 'Resistiu' }); return false; }
    }
    let dur = e.dur == null ? 2 : e.dur;
    if (t.boss && STD()[id] && STD()[id].cc) dur = Math.max(1, Math.floor(dur / 2));
    const s = putStatus(src, t, { id, dur, val: e.val, pow: e.pow, kind: e.kind, type: e.type, src1: e.src1, advVs: e.advVs, label: e.label });
    if (s && e.also) for (const a of [].concat(e.also)) applyStatus(src, t, Object.assign({ noSave: 1 }, a), ctx);
    return !!s;
  }
  function addBarrier(u, amt, silent) {
    amt = Math.max(0, Math.round(amt));
    if (!amt || !u.alive()) return;
    const ex = u.st.find((s) => s.id === 'barreira' && s.dur > 0);
    if (ex) { ex.val = Math.min(u.maxHp, Math.max(ex.val, amt)); ex.dur = 99; }
    else u.st.push({ id: 'barreira', dur: 99, val: Math.min(u.maxHp, amt) });
    ev({ k: 'barrier', t: u, amt, val: barrierOf(u), silent });
  }
  const barrierOf = (u) => { const b = u.st.find((s) => s.id === 'barreira' && s.dur > 0); return b ? b.val : 0; };
  function gainRes(u, n) {
    if (u.kind !== 'hero' || !n) return;
    const before = u.res;
    u.res = clamp(u.res + n, 0, u.maxRes);
    if (u.res !== before) ev({ k: 'res', t: u, amt: u.res - before, res: u.res });
  }
  // ------------------------------------------------------------------ cura
  function healUnit(src, t, amt, label) {
    if (!t || !t.alive()) return 0;
    if (t.has('semcura')) { ev({ k: 'miss', t, txt: 'Sem cura' }); return 0; }
    amt = Math.max(0, Math.round(amt));
    const real = Math.min(amt, t.maxHp - t.hp);
    t.hp += real;
    ev({ k: 'heal', t, amt: real, hp: t.hp, label });
    if (src && src !== t && src.M && src.M.selfHealPct && real > 0 && src.alive()) { const s2 = Math.min(Math.round(real * src.M.selfHealPct), src.maxHp - src.hp); if (s2 > 0) { src.hp += s2; ev({ k: 'heal', t: src, amt: s2, hp: src.hp }); } }
    return real;
  }
  function healAmount(src, t, e) {
    const mx = src.M && src.M.healMax;
    let amt = e.amt ? rollDice(e.amt, { max: mx }) : 0;
    if (e.mod) amt += src.kind === 'hero' ? Math.max(0, src.mod(src.castAttr)) : Math.floor(src.lvl / 3);
    if (e.pctMax) amt += Math.round(t.maxHp * e.pctMax);
    if (src.M && src.M.healDice && (e.amt || e.pctMax)) amt += rollDice(src.M.healDice, { max: mx });
    if (src.M) amt += src.M.healFlat || 0;
    return Math.round(amt * (1 + healPctFor(src)));
  }
  // ------------------------------------------------------------------ dano
  function partMult(src, type, spell) {
    let m = 1;
    if (src.M) {
      if (src.M.typePct && src.M.typePct[type]) m += src.M.typePct[type];
      if (src.M.elemPct && ELEM.includes(type)) m += src.M.elemPct;
      if (type === 'radiante' && src.M.pierceType && src.M.pierceType.includes('radiante') && src.knows && src.knows('c_coroa_luz')) m += 0.3;
    }
    return m;
  }
  function resistMult(src, t, type) {
    if (t.has('imune')) return 0;
    if (t.immune.includes(type)) return 0;
    if (type === 'fogo' && t.getSt('aura', 'dragao')) return 0;
    if ((type === 'raio' || type === 'trovao') && t.getSt('aura', 'tempestade')) return 0;
    let res = t.resist.includes(type);
    const rage = t.has('furia');
    if (PHYS[type] && (rage || t.has('resistente') || t.has('avatar'))) res = true;
    if (rage && t.M.resistAllRage && type !== 'psiquico') res = true;
    if (t.has('resistente') && t.getSt('resistente').val === 2) res = true;
    if (ELEM.includes(type) && type !== 'acido' && t.getSt('aura', 'elementos')) res = true;
    if (PHYS[type] && t.getSt('forma') && t.M.formDR >= 0.5) res = true;
    if (res && src && src.M && src.M.pierceType && src.M.pierceType.includes(type)) res = false;
    let m = res ? 0.5 : 1;
    if (t.vuln.includes(type)) m *= 2;
    return m;
  }
  // parts: [{amt, type}]  o: {melee, ranged, crit, spell, label, noRedirect, aoe}
  function dealDamage(src, t, parts, o) {
    o = o || {};
    if (!t || !t.alive()) return 0;
    let total = 0, types = [];
    for (const p of parts) {
      if (!p || !p.amt) continue;
      const m = resistMult(src, t, p.type);
      total += Math.max(0, Math.round(p.amt * m));
      types.push(p.type);
      if (t.def && t.def.regenStop && t.def.regenStop.includes(p.type)) t.noRegen = 1;
    }
    if (total > 0) {
      if (B.opts.online && B.round > AGITA && src && src.side === 'E' && t.side === 'P') total = Math.round(total * 1.2 ** (B.round - AGITA));
      if (t.has('defendendo')) total = Math.round(total * 0.7);
      const po = t.getSt('postura'); if (po) total = Math.round(total * 0.8);
      if (t.getSt('forma') && t.M.formDR && t.M.formDR < 0.5 && types.some((k) => PHYS[k])) total = Math.round(total * (1 - t.M.formDR));
      if (t.side === 'P') { const dr = auraFrom(t, 'auraDR'); if (dr) total = Math.round(total * (1 - dr)); }
      if ((o.melee || o.ranged) && t.M.uncanny && !t.uncannyUsed) { t.uncannyUsed = true; total = Math.ceil(total / 2); }
      if (o.ranged && t.M.deflect) total = Math.max(0, total - (rollDice('1d10') + t.mod('des') + t.lvl));
    }
    // guarda: parte do dano vai para o protetor
    const g = !o.noRedirect && t.st.find((s) => s.id === 'protegendo' && s.dur > 0 && s.src && s.src !== t && s.src.alive());
    if (g && total > 0) {
      const share = Math.round(total * (g.val || 0.5));
      total -= share;
      msg(g.src.name + ' protege ' + t.name + '!', '#5fb4e8');
      dealDamage(src, g.src, [{ amt: share, type: 'forca' }], { noRedirect: 1, raw: 1 });
    }
    if (t.has('imune')) total = 0;
    let absorbed = 0;
    const bar = t.st.find((s) => s.id === 'barreira' && s.dur > 0);
    if (bar && total > 0) { absorbed = Math.min(bar.val, total); bar.val -= absorbed; total -= absorbed; if (bar.val <= 0) bar.dur = 0; }
    t.hp -= total;
    ev({ k: 'dmg', t, src, amt: total, absorbed, crit: !!o.crit, type: types[0] || 'forca', hp: Math.max(0, t.hp), bar: barrierOf(t), label: o.label });
    const dealt = total + absorbed;
    if (dealt > 0) {
      for (const w of ['adormecido', 'ovelha']) if (t.has(w)) removeStatus(t, w);
      if (t.resId === 'furia' && G.D.RES.furia.onHurt) gainRes(t, 1);
      if (t.alive() || t.hp > 0) {
        hook(t, 'onHurt', (r) => [src, r]);
        if (o.melee) { hook(t, 'onHurtMelee', (r) => [src, r]); const th = t.getSt('espinhos'); if (th && src && src.alive() && B.depth < 2) { B.depth++; dealDamage(t, src, [{ amt: rollDice(th.pow || '1d6'), type: 'perfurante' }], { label: 'Espinhos' }); B.depth--; } }
      }
      for (const a of alliesOf(t)) if (a !== t) hook(a, 'allyHurt', (r) => [t, src, r]);
    }
    if (t.hp <= 0) {
      if (t.has('furia') && t.deathWardRage > 0) { t.deathWardRage--; t.hp = 1; msg(t.name + ' se recusa a cair!', '#e43b44'); ev({ k: 'heal', t, amt: 0, hp: 1 }); }
      else if (t.deathWard > 0) { t.deathWard--; t.hp = 1; msg(t.name + ' resiste com 1 de vida!', '#feae34'); ev({ k: 'heal', t, amt: 0, hp: 1 }); if (t.M.caHigh) putStatus(t, t, { id: 'imune', dur: 1 }); }
      else kill(t, src, o);
    } else if (t.boss) checkPhases(t);
    if (t.alive() && t.def && t.def.phases) checkEndAt(t);
    return dealt;
  }
  function kill(t, src, o) {
    t.hp = 0; t.ko = true;
    t.st = [];
    ev({ k: 'death', t });
    if (t.side === 'E' && !t.pet) B.kills.push(t);
    if (src && src.alive && src !== t) hook(src, 'onKill', (r) => [r, { t, spell: o && o.spell }]);
  }
  function checkPhases(u) {
    const ph = u.def && u.def.phases; if (!ph) return;
    ph.forEach((p, i) => {
      if (u.phasesDone[i] || u.hp / u.maxHp > p.at) return;
      u.phasesDone[i] = 1;
      ev({ k: 'phase', u, txt: p.msg });
      if (p.skills) u.skills = u.skills.concat(p.skills);
      if (p.fx) applyFx(u, [u], p.fx, { quiet: 1, label: '' });
      enfurece(u, i);
    });
  }
  // história: quando um chefe forte muda de fase e um grupo à altura dele ainda está firme, ele passa a agir mais uma vez
  // por rodada (quem está abaixo do nível, ou já vem sofrendo, não é castigado)
  function enfurece(u, fase) {
    if (B.opts.online || u.furioso || !u.boss || u.side !== 'E' || u.lvl < 10 || !u.alive() || u.def.furia === 0 || fase < (u.def.furiaFase || 0)) return;
    const H = B.units.filter((x) => x.side === 'P' && x.kind === 'hero');
    if (H.length < 3 || H.reduce((a, x) => a + Math.max(0, x.hp) / x.maxHp, 0) / H.length < (u.def.furia || 0.8) || H.reduce((a, x) => a + x.lvl, 0) / H.length < u.lvl - 2) return;
    u.furioso = 1; msg(u.name + ' se enfurece ao ver o grupo de pé: age mais uma vez por rodada!', '#e43b44');
  }
  function checkEndAt(u) {
    for (const p of u.def.phases) if (p.endAt && u.hp / u.maxHp <= p.endAt && !B.over) { B.over = 'victory'; B.scripted = 'endAt'; msg(u.name + ' recua e foge!', '#feae34'); }
  }
  // ------------------------------------------------------------------ gatilhos de passivas
  function hook(u, name, args) {
    if (!u || !u.passives || !u.passives.length) return;
    for (const p of u.passives) {
      const f = SK()[p.id].hooks[name];
      if (!f) continue;
      if (B.depth > 2) return;
      B.depth++;
      try { f(B.api, u, ...args(p.r)); } catch (err) { console.error('gatilho', p.id, err); }
      B.depth--;
    }
  }
  // ------------------------------------------------------------------ ataques com arma
  function advantageOn(src, t, ranged, e) {
    let up = 0, dn = 0;
    if (e && e.adv) up++;
    if (src.has('vantagem')) up++;
    if (src.has('oculto')) up++;
    if (B.round === 1 && src.M.assassinate) up++;
    const vo = t.getSt('voto'); if (vo && vo.src === src) up++;
    for (const s of t.st) {
      if (s.dur <= 0) continue;
      const D = STD()[s.id];
      if (s.id === 'caido') { if (ranged) dn++; else up++; continue; }
      if (s.id === 'iluminado' && s.src1 && s.src !== src) continue;
      if ((D && D.advVs) || s.advVs) up++;
    }
    for (const s of src.st) { if (s.dur <= 0) continue; const D = STD()[s.id]; if (D && D.disAtk) dn++; }
    if (t.has('esquiva')) dn++;
    if (t.has('defendendo')) dn++;
    if (t.has('oculto')) dn++;
    const pr = src.getSt('provocado'); if (pr && pr.src && pr.src !== t && pr.src.alive()) dn++;
    return up > 0 && dn === 0 ? 1 : dn > 0 && up === 0 ? -1 : 0;
  }
  function consumeOnce(src, t) {
    const z = src.st.find((s) => s.id === 'zombado' && s.dur > 0); if (z) z.dur = 0;
    const il = t.st.find((s) => s.id === 'iluminado' && s.dur > 0 && (!s.src1 || s.src === src)); if (il) il.dur = 0;
    const oc = src.st.find((s) => s.id === 'oculto' && s.dur > 0); if (oc) oc.dur = 0;
  }
  // um ataque de arma (com todos os bônus); devolve {hit, crit, dmg, killed}
  function weaponAttack(src, t, e, opt) {
    e = e || {}; opt = opt || {};
    if (!t || !t.alive()) return { hit: false };
    const w = opt.w || weaponOf(src);
    const ranged = !!w.ranged;
    // imagens ilusórias e esquiva total
    const im = t.st.find((s) => s.id === 'imagens' && s.dur > 0 && (s.val || 0) > 0);
    if (im && !e.auto) { im.val--; if (im.val <= 0) im.dur = 0; ev({ k: 'miss', t, src, txt: 'Imagem!' }); hook(t, 'onMissed', (r) => [src, r]); return { hit: false }; }
    if (!e.auto && t.M && t.M.dodge && rnd() < t.M.dodge) { ev({ k: 'miss', t, src, txt: 'Esquivou!' }); hook(t, 'onMissed', (r) => [src, r]); return { hit: false }; }
    const adv = advantageOn(src, t, ranged, e);
    const roll = d20(adv);
    let bonus = w.atk + (e.atkB || 0);
    for (const s of src.st) { if (s.dur <= 0) continue; if (s.id === 'fortalecido') bonus += s.val || 0; }
    const ab = src.getSt('abencoado'); if (ab) bonus += rollDice(ab.pow || '1d4');
    const ins = src.getSt('inspirado'); if (ins) bonus += rollDice(ins.pow || '1d6');
    const nat = roll.r, ca = caOf(t);
    let crit = !e.auto && nat >= (w.crit || 20) - (e.critR || 0) - critBonus(src, t, ranged);
    let hit = e.auto || nat === 20 || (nat !== 1 && nat + bonus >= ca) || crit;
    if (nat === 1 && !e.auto) { hit = false; crit = false; }
    if (hit && t.has('paralisado')) crit = true;
    if (hit && B.round === 1 && src.M.assassinate >= 3 && !t.boss) crit = true;
    consumeOnce(src, t);
    t.hitBy[src.id] = B.round;
    if (!hit) { ev({ k: 'miss', t, src, txt: 'Errou' }); hook(t, 'onMissed', (r) => [src, r]); hook(src, 'afterAtk', (r) => [t, r, false]); return { hit: false }; }
    // execução
    if (e.execute && !t.boss && t.hp / t.maxHp < e.execute) { msg('Execução!', '#e43b44'); dealDamage(src, t, [{ amt: t.hp + barrierOf(t) + 999, type: w.type }], { melee: !ranged, ranged, crit: true }); return { hit: true, crit: true, killed: !t.alive() }; }
    // dano
    const parts = [];
    const main = e.dmgOverride || w.dice;
    let mainAmt = rollDice(main, { crit });
    if (crit && src.M.critMult) mainAmt += rollDice(main) * (src.M.critMult - 2 > 0 ? src.M.critMult - 2 : 1);
    if (crit && src.M.critDice) for (let i = 0; i < src.M.critDice; i++) mainAmt += rollDice(main);
    let flat = (e.dmgOverride ? (src.kind === 'hero' ? src.mod('for') : 0) : w.dmg || 0) + (e.dmgB || 0);
    const fu = src.getSt('furia'); if (fu && !ranged) flat += fu.val || 2;
    for (const s of src.st) { if (s.dur <= 0) continue; if (s.id === 'fortalecido' && !s.onlyAtk) flat += s.kind === 'sagrada' ? 0 : s.val || 0; if (s.id === 'inspirado') flat += s.val || 0; }
    const type = e.type || w.type;
    parts.push({ amt: Math.max(1, mainAmt + flat), type });
    const extra = (dice, ty) => { if (dice) parts.push({ amt: rollDice(dice, { crit }), type: ty || type }); };
    if (w.form && src.M.formDice) extra(src.M.formDice, type);
    if (w.form === 'elemental') extra('3d8', 'contundente');
    extra(e.plus, e.plusType);
    if (src.M.onHitDice && !w.unarmed) extra(src.M.onHitDice.dice, src.M.onHitDice.type);
    if (e.vsTag && e.vsTag.tags.some((g) => t.tags.includes(g))) extra(e.vsTag.dice, e.plusType || type);
    if (src.M.vsBlind && t.has('cego')) extra(src.M.vsBlind, type);
    if (w.unarmed && src.knows('m_serpente')) extra('1d' + [4, 6, 8][src.rank('m_serpente') - 1], 'fogo');
    for (const s of t.st) {
      if (s.dur <= 0 || s.src !== src) continue;
      if (s.id === 'voto') extra(s.pow, type);
      if (s.id === 'marcado' && s.pow) extra(s.pow, s.type || type);
      if (s.id === 'amaldicoado') extra(s.pow || '1d6', 'necrotico');
      if (s.id === 'iluminado' && s.pow) extra(s.pow, type);
    }
    if (src.pet && src.owner && src.owner.knows && src.owner.knows('r_alfa')) { const mk = t.getSt('marcado'); if (mk && mk.src === src.owner && mk.pow) extra(mk.pow, mk.type || type); }
    const ocp = src.st.find((s) => s.id === 'oculto' && s.pow); if (ocp) extra(ocp.pow, type);
    const sag = src.getSt('fortalecido', 'sagrada'); if (sag && sag.pow) extra(sag.pow, 'radiante');
    if (src.getSt('aura', 'elementos')) extra('2d6', pickRand(['fogo', 'frio', 'raio', 'trovao']));
    if (src.getSt('aura', 'anjo')) extra('2d8', 'radiante');
    const av = src.getSt('avatar'); if (av && (av.val || 1) >= 2) extra('1d8', 'radiante');
    // ataque furtivo (1x por turno)
    if (src.M.sneak && !src.sneakUsed) {
      const mk = t.getSt('marcado', 'morte');
      const allyHit = Object.keys(t.hitBy).some((k) => k !== src.id && t.hitBy[k] === B.round);
      if (adv > 0 || t.st.some((s) => s.dur > 0 && STD()[s.id] && STD()[s.id].neg) || allyHit || (mk && mk.src === src)) {
        src.sneakUsed = true;
        let n = Math.ceil(src.lvl / 2) + (src.M.sneakB || 0) + (B.round === 1 && src.M.assassinate >= 2 ? 2 : 0);
        parts.push({ amt: rollDice(n + 'd' + (src.M.sneakDie || 6), { crit }), type, sneak: 1 });
        msg('Ataque Furtivo!', '#fee761');
      }
    }
    if (src.M.colossus && !src.colUsed && t.hp < t.maxHp) { src.colUsed = true; extra(src.M.colossus, type); }
    // multiplicadores
    let mult = (e.mult || 1);
    const fr = src.getSt('enfraquecido'); if (fr) mult *= 1 - (fr.val || 0.25);
    if (e.backstab && (t.has('caido') || t.has('cego') || t.has('contido') || !t.actedRound || t.actedRound < B.round)) mult *= 2;
    if (src.pet && src.owner) mult *= 1 + (src.owner.M.petPct || 0) * 0.5;
    for (const p of parts) p.amt = Math.round(p.amt * mult * partMult(src, p.type));
    if (crit) ev({ k: 'crit', t });
    const hpBefore = t.hp;
    const dealt = dealDamage(src, t, parts, { melee: !ranged, ranged, crit });
    // roubo de vida
    let ls = e.lifesteal || 0;
    if (src.M.lifesteal) ls += src.M.lifesteal;
    if (fu && src.M.lifestealRage && !ranged) ls += src.M.lifestealRage;
    if (ls && dealt > 0) healUnit(src, src, Math.max(1, Math.round(dealt * ls)), 'Roubo de vida');
    if (dealt > 0 && src.resId === 'furia') gainRes(src, 1);
    if (crit && src.kind === 'hero') { if (src.resId === 'energia') gainRes(src, 1); if (src.M.resOnCrit) gainRes(src, src.M.resOnCrit); if (src.M.critBleed && t.alive()) putStatus(src, t, { id: 'sangrando', dur: 2, pow: src.M.critBleed }); if (src.knows('l_duelista') && !src.critExtraUsed) { src.critExtraUsed = true; src.extra++; msg('Turno extra!', '#fee761'); } }
    // feras do patrulheiro (Fúria da Matilha)
    if (src.pet && src.owner && src.owner.M.petRank && t.alive()) { const pr = src.owner.M.petRank; putStatus(src, t, { id: 'sangrando', dur: 2, pow: '1d6' }); if (pr >= 2 && rnd() < 0.3) applyStatus(src, t, { st: 'caido', dur: 1, save: 'for' }); }
    // roubo (Mãos Mágicas)
    if (src.M.stealChance && t.side === 'E' && rnd() < src.M.stealChance) doSteal(src, t);
    if (e.onHit && t.alive()) applyFx(src, [t], e.onHit, { quiet: 1, inner: 1 });
    if (e.onKill && !t.alive() && hpBefore > 0) applyFx(src, [src], e.onKill, { quiet: 1, inner: 1 });
    hook(src, 'afterAtk', (r) => [t, r, true]);
    // aura da tempestade: cada ataque lança um raio em outro inimigo
    if (src.getSt('aura', 'tempestade')) { const o2 = enemiesOf(src).filter((x) => x !== t); const tt = pickRand(o2.length ? o2 : enemiesOf(src)); if (tt) dealDamage(src, tt, [{ amt: rollDice('2d8'), type: 'raio' }], { label: 'Tempestade' }); }
    return { hit: true, crit, dmg: dealt, killed: !t.alive() };
  }
  function critBonus(src, t, ranged) {
    let b = 0;
    const mk = t.getSt('marcado', 'morte'); if (mk && mk.src === src) b += mk.val || 1;
    if (src.has('oculto') && src.M.critHidden) b += src.M.critHidden;
    if (ranged && src.M.critRanged) b += 0; // já incluso no perfil da arma
    if (src.M.spellCrit && false) b += 0;
    return b;
  }
  // ação Atacar: número de golpes, golpe desarmado do monge, ataque dividido
  function basicAttack(src, t, o) {
    o = o || {};
    let n = 1 + (src.M.extraAtk || 0) + (src.has('avatar') ? 1 : 0) + (src.has('acelerado') ? 1 : 0) + (src.def && src.def.multiAtk ? src.def.multiAtk : 0);
    if (src.pet && src.owner && src.owner.M.petRank >= 3) n++;
    const w = weaponOf(src);
    ev({ k: 'act', u: src, name: o.label || w.n, ic: w.ranged ? 'bow' : w.unarmed ? 'fist' : 'sword', anim: w.ranged ? 'arrow' : w.magic ? 'magic' : 'slash', basic: 1, t });
    const split = src.M.basicSplit ? Math.min(src.M.basicSplit, enemiesOf(src).length) : 0;
    if (split > n) n = split;
    const used = new Set();
    let tgt = t;
    for (let i = 0; i < n; i++) {
      if (!tgt || !tgt.alive() || (split && i > 0)) {
        const pool = enemiesOf(src).filter((x) => !split || !used.has(x));
        tgt = provokedTarget(src) || (split ? pickRand(pool.length ? pool : enemiesOf(src)) : pickRand(enemiesOf(src)));
      }
      if (!tgt) break;
      used.add(tgt);
      ev({ k: 'anim', u: src, t: [tgt], anim: w.ranged ? 'arrow' : w.magic ? 'magic' : src.kind === 'hero' ? 'slash' : 'claw', sfx: w.ranged ? 'slash' : 'hit' });
      weaponAttack(src, tgt, { plus: o.plus });
      if (B.over) return;
    }
    // golpe desarmado bônus do monge
    if (src.kind === 'hero' && G.D.CLASSES[src.cls].martial && (w.unarmed || (w.item && !w.twoH && !w.ranged))) {
      if (!tgt || !tgt.alive()) tgt = pickRand(enemiesOf(src));
      if (tgt) { ev({ k: 'anim', u: src, t: [tgt], anim: 'punch', sfx: 'hit' }); weaponAttack(src, tgt, {}, { w: { n: 'Artes Marciais', dice: martialDie(src), type: 'contundente', atk: src.prof + Math.max(src.mod('des'), src.mod('for')) + (src.M.atk || 0), dmg: Math.max(src.mod('des'), src.mod('for')), crit: 20 - (src.M.critR || 0), unarmed: 1 } }); }
    }
  }
  function provokedTarget(u) { const p = u.getSt('provocado'); return p && p.src && p.src.alive() ? p.src : null; }
  // ------------------------------------------------------------------ magias (dano com teste ou ataque mágico)
  function spellHit(src, t, e, ctx) {
    if (!t || !t.alive()) return;
    const hits = e.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (!t.alive()) break;
      let type = e.type || 'forca';
      if (type === 'caos') type = pickRand(['fogo', 'frio', 'raio', 'trovao', 'acido', 'veneno', 'necrotico', 'psiquico']);
      let crit = false, half = false, fail = true;
      if (e.save) {
        const evade = src.side !== t.side && e.save === 'des' && t.M && t.M.evasion && e.half;
        const meta = src.getSt && src.getSt('meta', 'int');
        const sv = saveRoll(t, e.save, dcOf(src, Object.assign({ _spell: 1 }, e)), { dis: meta, magic: 1 });
        fail = !sv.ok;
        if (sv.ok) { if (!e.half || evade) { ev({ k: 'miss', t, txt: evade ? 'Evasão!' : 'Resistiu' }); continue; } half = true; }
        else if (evade) half = true;
      } else if (!e.auto) {
        const im = t.st.find((s) => s.id === 'imagens' && s.dur > 0 && (s.val || 0) > 0);
        if (im) { im.val--; if (im.val <= 0) im.dur = 0; ev({ k: 'miss', t, src, txt: 'Imagem!' }); continue; }
        let up = 0, dn = 0;
        if (src.has('vantagem')) up++;
        for (const s of t.st) { if (s.dur > 0 && STD()[s.id] && STD()[s.id].advVs && s.id !== 'caido') up++; }
        for (const s of src.st) if (s.dur > 0 && STD()[s.id] && STD()[s.id].disAtk) dn++;
        if (t.has('esquiva') || t.has('defendendo') || t.has('oculto')) dn++;
        const r = d20(up && !dn ? 1 : dn && !up ? -1 : 0);
        const sab = src.getSt('abencoado'); let bonus = src.spellAtk + (sab ? rollDice(sab.pow || '1d4') : 0);
        for (const s of src.st) if (s.dur > 0 && s.id === 'fortalecido') bonus += s.val || 0;
        crit = r.r >= 20 - (src.M.spellCrit || 0);
        const ok = r.r !== 1 && (r.r === 20 || crit || r.r + bonus >= caOf(t));
        consumeOnce(src, t);
        if (!ok) { ev({ k: 'miss', t, src, txt: 'Errou' }); hook(t, 'onMissed', (r2) => [src, r2]); continue; }
        if (t.has('paralisado')) crit = true;
      }
      let amt = rollDice(e.dmg, { crit }) + (e.plus ? 0 : 0);
      const parts = [{ amt, type }];
      if (e.plus) parts.push({ amt: rollDice(e.plus, { crit }), type: e.plusType || type });
      if (e.pct) parts[0].amt += Math.round(t.maxHp * e.pct); // parte do dano acompanha a vida do alvo: aperta igual quem usa armadura pesada
      if (type === 'fogo' && src.M && src.M.fireMod && src.kind === 'hero') parts[0].amt += Math.max(0, src.mod('car'));
      let mult = (e.mult || 1) * (1 + ((src.M && src.M.spellPct) || 0));
      const pot = src.getSt && src.getSt('meta', 'pot'); if (pot) mult *= 1 + (pot.val || 0.25);
      if (src.getSt && src.getSt('aura', 'dragao')) mult *= 1.5;
      const fr = src.getSt && src.getSt('enfraquecido'); if (fr) mult *= 1 - (fr.val || 0.25);
      if (half) mult *= 0.5;
      for (const p of parts) p.amt = Math.round(p.amt * mult * partMult(src, p.type, true));
      if (crit) ev({ k: 'crit', t });
      const hpB = t.hp;
      const dealt = dealDamage(src, t, parts, { crit, spell: true });
      if (e.lifesteal && dealt > 0) healUnit(src, src, Math.max(1, Math.round(dealt * (e.lifesteal === 1 ? 0.5 : e.lifesteal))), 'Dreno');
      if (type === 'fogo' && src.getSt && src.getSt('aura', 'dragao') && t.alive()) putStatus(src, t, { id: 'queimando', dur: 2, pow: '2d6' });
      if (fail && e.onFail && t.alive()) applyFx(src, [t], e.onFail, Object.assign({}, ctx, { quiet: 1, inner: 1 }));
      if (e.onHit && t.alive() && !e.save) applyFx(src, [t], e.onHit, Object.assign({}, ctx, { quiet: 1, inner: 1 }));
      if (e.onKill && !t.alive() && hpB > 0) applyFx(src, [src], e.onKill, Object.assign({}, ctx, { quiet: 1, inner: 1 }));
      if (e.chaos && t.alive() === false && false) break;
    }
    if (e.chaos && rnd() < 0.35) { const o2 = enemiesOf(src).filter((x) => x !== t); const nt = pickRand(o2); if (nt) { msg('O raio salta!', '#d68ee8'); ev({ k: 'anim', u: src, t: [nt], anim: 'chaos', sfx: 'magic' }); spellHit(src, nt, Object.assign({}, e, { chaos: 0 }), ctx); } }
  }
  // ------------------------------------------------------------------ interpretador de efeitos
  function applyFx(src, targets, fxList, o) {
    o = o || {};
    if (!fxList) return;
    for (const e of fxList) {
      if (!e || B.over === 'defeat') continue;
      const T = targets.filter((t) => t && (t.alive() || e.t === 'revive'));
      switch (e.t) {
        case 'atk': for (const t of T) { if (!t.alive()) continue; const n = e.hits || 1; for (let i = 0; i < n; i++) { if (!t.alive()) break; if (i > 0) ev({ k: 'anim', u: src, t: [t], anim: o.anim || 'slash', sfx: 'hit' }); weaponAttack(src, t, e); } } break;
        case 'spell': for (const t of T) spellHit(src, t, e, o); break;
        case 'dmg': for (const t of T) {
          let amt = rollDice(e.amt);
          if (e.spell && src.M) { amt = Math.round(amt * (1 + (src.M.spellPct || 0)) * (src.getSt('meta', 'pot') ? 1 + src.getSt('meta', 'pot').val : 1) * (src.getSt('aura', 'dragao') ? 1.5 : 1)); }
          amt = Math.round(amt * partMult(src, e.type || 'forca'));
          const hpB = t.hp;
          dealDamage(src, t, [{ amt, type: e.type || 'forca' }], { spell: !!e.spell, label: o.label });
          if (e.onKill && !t.alive() && hpB > 0) applyFx(src, [src], e.onKill, { quiet: 1, inner: 1 });
        } break;
        case 'heal': for (const t of T) healUnit(src, t, healAmount(src, t, e), o.label); if (src.M && src.M.healRegen && e.amt) for (const t of T) putStatus(src, t, { id: 'regenerando', dur: 1, pow: '1d4' }); break;
        case 'status': for (const t of T) applyStatus(src, t, e, o); break;
        case 'buff': for (const t of T) putStatus(src, t, { id: e.st, dur: e.dur, val: e.val, pow: e.pow, kind: e.kind, guard: e.guard, onlyAtk: e.onlyAtk, src1: e.src1 }); break;
        case 'self': applyFx(src, [src], e.fx, Object.assign({}, o, { inner: 1 })); break;
        case 'aoe': { const all = enemiesOf(src); if (all.length) ev({ k: 'anim', u: src, t: all, anim: 'fireball', sfx: 'fire' }); applyFx(src, all, e.fx, Object.assign({}, o, { inner: 1 })); } break;
        case 'random': {
          const prim = targets[0];
          for (let i = 0; i < (e.n || 1); i++) {
            let pool = enemiesOf(src); if (e.other && pool.length > 1) pool = pool.filter((x) => x !== prim);
            const t = pickRand(pool); if (!t) break;
            ev({ k: 'anim', u: src, t: [t], anim: o.anim || 'slash', sfx: 'hit' });
            applyFx(src, [t], e.fx, Object.assign({}, o, { inner: 1 }));
            if (B.over) break;
          }
        } break;
        case 'res': for (const t of T) gainRes(t, e.amt == null ? 1 : e.amt); break;
        case 'cleanse': for (const t of T) { let n = e.n || 1; for (const s of t.st.slice()) { if (n <= 0) break; if (s.dur > 0 && STD()[s.id] && STD()[s.id].neg) { removeStatus(t, s.id); n--; } } } break;
        case 'barrier': for (const t of T) { let amt = rollDice(e.amt || '0'); if (e.mod) amt += Math.max(0, src.mod(src.castAttr)); if (e.pctMax) amt += Math.round(t.maxHp * e.pctMax); addBarrier(t, amt, e.silent); } break;
        case 'revive': for (const t of targets) { if (!t || !downed(t)) continue; t.ko = false; t.hp = Math.max(1, Math.round(t.maxHp * (e.pct || 0.25))); t.st = []; ev({ k: 'revive', t, hp: t.hp }); if (!B.order.includes(t)) B.order.push(t); } break;
        case 'extra': src.extra++; msg(src.name + ' ganha uma ação extra!', '#fee761'); break;
        case 'taunt': for (const t of T) applyStatus(src, t, { st: 'provocado', dur: e.dur || 2, save: e.save, saveDis: e.saveDis, noSave: !e.save }, o); break;
        case 'dispel': for (const t of T) { const pos = t.st.filter((s) => s.dur > 0 && STD()[s.id] && STD()[s.id].pos); if (!pos.length) continue; t.st = t.st.filter((s) => !pos.includes(s)); for (const s of pos) ev({ k: 'status', t, st: s.id, on: false }); if (e.steal) for (const s of pos) putStatus(src, src, { id: s.id, dur: s.dur, val: s.val, pow: s.pow, kind: s.kind }); msg('Efeitos de ' + t.name + ' dissipados!', '#5fb4e8'); } break;
        case 'steal': for (const t of T) doSteal(src, t); break;
        case 'summon': doSummon(src, e.id); break;
        case 'allyAtk': for (const t of T) { const foes = enemiesOf(t); if (!foes.length || t.kind !== 'hero') continue; const weak = foes.slice().sort((a, b) => a.hp - b.hp)[0]; msg(t.name + ' ataca sob comando!', '#feae34'); ev({ k: 'anim', u: t, t: [weak], anim: 'slash', sfx: 'hit' }); weaponAttack(t, weak, { plus: e.plus }); } break;
        case 'petAtk': { const tgt = targets[0] && targets[0].alive() ? targets[0] : pickRand(enemiesOf(src)); for (const p of B.units.filter((x) => x.pet && x.owner === src && x.alive())) { if (!tgt || !tgt.alive()) break; ev({ k: 'anim', u: p, t: [tgt], anim: 'claw', sfx: 'hit' }); weaponAttack(p, tgt, { plus: e.plus }); } } break;
        case 'fn': for (const t of T) { try { e.f(B.api, src, t); } catch (err) { console.error('efeito fn', err); } } break;
        default: console.warn('efeito desconhecido', e.t);
      }
      if (B.over) return;
    }
  }
  function doSteal(src, t) {
    if (t.side !== 'E' || t.stolen) { msg('Nada para roubar.', '#8b8398'); return; }
    t.stolen = true;
    if (rnd() < 0.5) { const g = Math.max(1, Math.round(rnd() * t.lvl * 6 + t.lvl * 2)); if (B.opts.online) B.loot.items.push({ id: 'gold', n: g, by: src.id }); else B.loot.gold += g; msg('Roubou ' + g + ' de ouro!', '#feae34'); return; }
    const drops = (t.def.drops || []).filter((d) => d[0] !== 'gold' && G.D.ITEMS[d[0]] && G.D.ITEMS[d[0]].slot !== 'quest');
    const it = drops.length ? pickRand(drops)[0] : rnd() < 0.5 ? 'pocao' : 'eter';
    B.loot.items.push({ id: it, n: 1, by: src.id }); msg('Roubou: ' + G.D.ITEMS[it].n + '!', '#feae34');
  }
  function doSummon(src, id) {
    const def = G.D.MON[id]; if (!def) return;
    const side = src.side;
    const cnt = B.units.filter((u) => u.side === side && u.alive()).length;
    if (cnt >= (side === 'E' ? 6 : 8)) { msg('Não há espaço para mais aliados.', '#8b8398'); return; }
    const lvl = def.pet ? src.lvl : Math.max(def.lvl, src.lvl - 2);
    const u = monUnit(def, lvl, side, def.pet ? src : null);
    if (def.pet && src.M && src.M.petPct) { /* já aplicado */ }
    u.summoned = true;
    u.slot = nextSlot(side);
    u.dhp = u.hp;
    B.units.push(u);
    B.order.push(u);
    ev({ k: 'summon', u, src });
  }
  function nextSlot(side) { const used = new Set(B.units.filter((u) => u.side === side && (u.alive() || !u.pet)).map((u) => u.slot)); let i = 0; while (used.has(i)) i++; return i; }
  // ------------------------------------------------------------------ habilidades
  function skillCost(u, sk) {
    let c = sk.costFn ? sk.costFn(u) : sk.cost || 0;
    if (sk.meta && u.M.freeMeta && !u.metaFreeUsed) c = 0;
    return c;
  }
  function isBonus(u, sk) { return !!sk.bonus || (sk.bonusAt && u.rank(sk.id) >= sk.bonusAt); }
  // motivo de bloqueio (null = pode usar)
  function whyNot(u, sk) {
    if (!sk || sk.passive) return 'Passiva';
    const c = skillCost(u, sk);
    if (u.res < c) return 'Sem ' + (G.D.RES[u.resId] ? G.D.RES[u.resId].n : 'recurso');
    if (u.cds[sk.id] > 0) return 'Recarga: ' + u.cds[sk.id];
    if (sk.once && u.once[sk.id]) return 'Já usada nesta batalha';
    if (sk.reqSt && !u.has(sk.reqSt)) return 'Requer ' + stName(sk.reqSt);
    if (isBonus(u, sk) && u.bonusUsed) return 'Ação bônus já usada';
    if (!isBonus(u, sk) && u.actionUsed && u.extra <= 0) return 'Ação já usada';
    if (sk.cat === 'mag') {
      if (u.has('furia')) return 'Em Fúria não usa magias';
      if (u.has('silenciado')) return 'Silenciado';
      if (u.has('forma') && !u.M.castInForm && sk.reqSt !== 'forma') return 'Em forma de fera';
    }
    if (sk.tgt === 'ko' && !B.units.some((x) => x.side === u.side && downed(x))) return 'Ninguém caído';
    if (sk.tgt === 'ally' && sk.notSelf && alliesOf(u).filter((x) => x !== u).length === 0) return 'Sem aliados';
    return null;
  }
  // alvos que a habilidade aceita (para a interface): 'enemy' | 'ally' | 'ko' | null (automático)
  function pickKind(sk) { return sk.tgt === 'enemy' ? 'enemy' : sk.tgt === 'ally' ? 'ally' : sk.tgt === 'ko' ? 'ko' : sk.tgt === 'enemies' && sk.maxT ? 'enemy' : null; }
  function resolveTargets(u, sk, chosen) {
    switch (sk.tgt) {
      case 'enemy': { const p = provokedTarget(u); let t = chosen && chosen.alive() && chosen.side !== u.side ? chosen : p || pickRand(enemiesOf(u)); if (p && !chosen) t = p; return t ? [t] : []; }
      case 'enemies': { let l = enemiesOf(u); if (sk.maxT && l.length > sk.maxT) { const first = chosen && l.includes(chosen) ? [chosen] : []; const rest = RNG.shuffle(l.filter((x) => !first.includes(x))); l = first.concat(rest).slice(0, sk.maxT); } return l; }
      case 'ally': { const t = chosen && chosen.side === u.side && (chosen.alive() || sk.incKO) ? chosen : alliesOf(u).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; return t ? [t] : []; }
      case 'allies': return B.units.filter((x) => x.side === u.side && (x.alive() || (sk.incKO && !x.pet && !x.gone)));
      case 'ko': { const t = chosen && downed(chosen) ? chosen : B.units.find((x) => x.side === u.side && downed(x)); return t ? [t] : []; }
      default: return [u];
    }
  }
  function useSkill(u, id, chosen, o) {
    o = o || {};
    const sk = SK()[id];
    const why = o.free ? null : whyNot(u, sk);
    if (why) return { ok: false, why };
    const rank = Math.max(1, u.rank(id));
    const bonus = isBonus(u, sk);
    if (!o.free) {
      let c = skillCost(u, sk);
      if (sk.costAll) { u._spent = Math.max(c, u.res); c = u._spent; }
      if (sk.meta && u.M.freeMeta && !u.metaFreeUsed && c === 0) u.metaFreeUsed = true;
      if (c) { u.res -= c; ev({ k: 'res', t: u, amt: -c, res: u.res }); }
      if (sk.cdT) u.cds[id] = sk.cdT + 1;
      if (sk.once) u.once[id] = 1;
    }
    let T = resolveTargets(u, sk, chosen);
    // metamagia gêmea
    const gem = sk.cat === 'mag' && !sk.meta && (sk.tgt === 'enemy' || sk.tgt === 'ally') && u.getSt('meta', 'gemea');
    if (gem) { const pool = (sk.tgt === 'enemy' ? enemiesOf(u) : alliesOf(u)).filter((x) => !T.includes(x)); for (let i = 1; i < (gem.val || 2) && pool.length; i++) T.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); }
    ev({ k: 'act', u, name: o.label || sk.n, ic: sk.ic, anim: sk.anim, t: T[0], skill: id });
    ev({ k: 'anim', u, t: T.slice(), anim: sk.anim || (sk.cat === 'mag' ? 'magic' : 'slash'), sfx: sk.sfx || (sk.cat === 'mag' ? 'magic' : 'hit'), self: sk.tgt === 'self' || sk.tgt === 'allies' || sk.tgt === 'ally' });
    const fx = sk.fx(u, rank);
    applyFx(u, T, fx, { label: sk.n, anim: sk.anim, spell: sk.cat === 'mag', skill: id });
    // consome metamagia depois de uma magia "de verdade"
    if (sk.cat === 'mag' && !sk.meta) {
      for (const k of ['pot', 'gemea', 'int']) { const m = u.getSt('meta', k); if (m) { m.dur = 0; } }
      if (u.M.surge && !o.free && rnd() < u.M.surge) wildSurge(u);
      if (u.M.doubleCast && !o.free && rnd() < u.M.doubleCast && !B.over && (sk.tgt === 'enemy' || sk.tgt === 'enemies')) { msg('Bombardeio Feérico: a magia se repete!', '#d68ee8'); const T2 = resolveTargets(u, sk, T[0] && T[0].alive() ? T[0] : null); ev({ k: 'anim', u, t: T2, anim: sk.anim, sfx: sk.sfx }); applyFx(u, T2, sk.fx(u, rank), { label: sk.n, spell: true }); }
    }
    if (!o.free) { if (bonus) u.bonusUsed = true; else markAction(u); }
    return { ok: true, bonus };
  }
  function wildSurge(u) {
    const good = u.M.surgeGood >= 2 || rnd() < 0.7 || (u.M.surgeGood === 1 && rnd() < 0.5);
    msg('Surto de Magia Selvagem!', '#d68ee8');
    if (good) {
      const r = Math.floor(rnd() * 4);
      if (r === 0) healUnit(u, u, rollDice('2d8') + u.lvl, 'Surto');
      else if (r === 1) gainRes(u, 3);
      else if (r === 2) addBarrier(u, 5 + u.lvl * 2);
      else { const t = pickRand(enemiesOf(u)); if (t) { ev({ k: 'anim', u, t: [t], anim: 'chaos', sfx: 'magic' }); dealDamage(u, t, [{ amt: rollDice('4d6'), type: pickRand(['fogo', 'frio', 'raio', 'forca']) }], { spell: true, label: 'Surto' }); } }
    } else {
      const r = Math.floor(rnd() * 2);
      if (r === 0) dealDamage(u, u, [{ amt: rollDice('2d6'), type: 'fogo' }], { label: 'Surto' });
      else { gainRes(u, -2); msg('A magia escapa ao controle!', '#e43b44'); }
    }
  }
  // ------------------------------------------------------------------ itens, defender e fugir
  function useItem(u, id, chosen) {
    const it = G.D.ITEMS[id], us = it && it.use;
    if (!us || (!B.opts.online && G.S.Inv.count(id) <= 0)) return { ok: false, why: 'Sem item' };
    if (!B.opts.online) G.S.Inv.remove(id, 1);
    let T;
    if (us.dmgAll) T = enemiesOf(u);
    else if (us.dmg) T = [chosen && chosen.side !== u.side && chosen.alive() ? chosen : pickRand(enemiesOf(u))];
    else if (us.revive) T = [chosen && downed(chosen) ? chosen : B.units.find((x) => x.side === u.side && downed(x))];
    else T = [chosen && chosen.side === u.side && chosen.alive() ? chosen : u];
    T = T.filter(Boolean);
    ev({ k: 'act', u, name: it.n, ic: it.ic, anim: us.dmg || us.dmgAll ? 'fire' : 'heal', item: 1, t: T[0] });
    ev({ k: 'anim', u, t: T, anim: us.dmgAll ? 'fireball' : us.dmg ? 'radiant' : us.revive ? 'holy' : 'heal', sfx: us.dmg || us.dmgAll ? 'fire' : 'heal', self: !(us.dmg || us.dmgAll) });
    for (const t of T) {
      if (us.revive) applyFx(u, [t], [{ t: 'revive', pct: us.revive }]);
      if (us.heal) healUnit(u, t, rollDice(us.heal), it.n);
      if (us.healPct) healUnit(u, t, Math.round(t.maxHp * us.healPct), it.n);
      if (us.res) { if (t.resKind === 'mana') gainRes(t, us.res); else gainRes(t, Math.max(1, Math.round(us.res / 6))); }
      if (us.resPct) gainRes(t, Math.round(t.maxRes * us.resPct));
      if (us.cleanse) applyFx(u, [t], [{ t: 'cleanse', n: 9 }]);
      if (us.buff) putStatus(u, t, { id: us.buff, dur: us.dur || 3, val: us.val });
      if (us.dmg || us.dmgAll) dealDamage(u, t, [{ amt: rollDice(us.dmg || us.dmgAll), type: us.type || 'fogo' }], { label: it.n });
    }
    if (us.flee) {
      if (B.opts.boss || B.opts.noFlee) msg('Não dá para fugir desta luta!', '#e43b44');
      else getAway(u);
    }
    markAction(u);
    return { ok: true };
  }
  // escapou: na história a party toda sai; no online só sai quem fugiu
  function getAway(u) {
    if (!B.opts.online) { ev({ k: 'flee', ok: true }); B.over = 'fled'; return; }
    leave(u);
  }
  // um herói sai da luta (fuga ou conexão perdida); as feras dele vão junto
  function leave(u) {
    if (!u || u.gone) return;
    u.gone = true; u.ko = true; u.st = [];
    ev({ k: 'flee', ok: true, u });
    for (const p of B.units) if (p.pet && p.owner === u && !p.ko) { p.ko = true; p.gone = true; p.st = []; ev({ k: 'flee', ok: true, u: p }); }
    if (B.cur === u) endTurn(u);
    checkEnd();
  }
  // a ação dá para fazer agora? (mesmas regras de act, sem executar)
  function can(a) {
    const u = B.cur;
    if (!u || B.over || !a) return false;
    const acted = u.actionUsed && u.extra <= 0;
    if (a.kind === 'skill') { const sk = SK()[a.id]; return !!sk && G.S.Char.knows(u.c, a.id) && !whyNot(u, sk); }
    if (a.kind === 'item') { const it = G.D.ITEMS[a.id]; return !acted && !!(it && it.use); }
    if (a.kind === 'end') return true;
    return !acted && (a.kind === 'attack' || a.kind === 'defend' || a.kind === 'flee');
  }
  function defend(u) {
    ev({ k: 'act', u, name: 'Defender', ic: 'defend', anim: 'buff' });
    putStatus(u, u, { id: 'defendendo', dur: 1 });
    if (u.resKind === 'mana') gainRes(u, Math.max(1, Math.round(u.maxRes * 0.05))); else gainRes(u, 1);
    markAction(u);
    return { ok: true };
  }
  function flee(u) {
    ev({ k: 'act', u, name: 'Fugir', ic: 'exit', anim: 'buff' });
    if (B.opts.boss || B.opts.noFlee) { msg('Não dá para fugir desta luta!', '#e43b44'); markAction(u); return { ok: false }; }
    const best = Math.max(...alliesOf(u).filter((x) => x.kind === 'hero').map((x) => x.mod('des')));
    const foes = living('E'); const lv = foes.reduce((a, f) => a + f.lvl, 0) / Math.max(1, foes.length);
    const r = d20(0).r + best + (B.round - 1) * 2 + (B.fleeTries || 0) * 2;
    B.fleeTries = (B.fleeTries || 0) + 1;
    if (r >= 10 + Math.floor(lv / 2)) getAway(u);
    else { ev({ k: 'flee', ok: false }); msg('Não conseguiu fugir!', '#e43b44'); }
    markAction(u);
    return { ok: true };
  }
  function markAction(u) { if (u.actionUsed) { if (u.extra > 0) u.extra--; } else u.actionUsed = true; }
  // ------------------------------------------------------------------ fluxo de turnos
  function start(enc, opts) {
    opts = opts || {};
    B = { units: [], round: 0, order: [], oi: -1, cur: null, ev: [], over: null, opts, kills: [], loot: { gold: 0, items: [] }, depth: 0, phase: 'start', log: [] };
    B.api = makeApi();
    G.inBattle = true;
    // party
    const mem = opts.members || G.S.Party.members();
    mem.forEach((c, i) => { const u = heroUnit(c); u.slot = i; u.dhp = u.hp; u.dres = u.res; u.dko = u.ko; B.units.push(u); });
    B.enc = enc;
    // inimigos
    (enc.group || []).forEach(([id, lvl], i) => { const def = G.D.MON[id]; if (!def) { console.warn('monstro desconhecido', id); return; } const u = monUnit(def, lvl, 'E'); u.slot = i; if (!i && enc.fraco) u.hp = Math.max(1, Math.round(u.maxHp * enc.fraco)); u.dhp = u.hp; B.units.push(u); });
    B.hero = B.units.find((u) => u.isHero && u.alive()) || living('P')[0];
    if (opts.online) for (let i = 1; i < mem.length; i++) reinforce(true);
    // gatilhos de início
    for (const u of living('P')) { luzDaFenda(u); hook(u, 'battleStart', (r) => [r]); }
    B.phase = 'run';
    return B;
  }
  // chega mais um jogador: a luta cresce junto (chefe ganha vida; grupo comum ganha reforço)
  // online: até o nível 3 a luz da Fenda protege quem ainda está aprendendo (e quase sempre luta só)
  function luzDaFenda(u) { if (B.opts.online && u.kind === 'hero' && u.lvl <= 3) B.api.addBarrier(u, 9); }
  function reinforce(quiet) {
    const boss = B.units.find((u) => u.side === 'E' && u.boss && !u.summoned);
    if (boss) {
      if (!boss.alive()) return;
      if (!boss.hp0) boss.hp0 = boss.maxHp;
      const add = Math.round(boss.hp0 * 0.9);
      boss.maxHp += add; boss.hp += add; boss.xp = Math.round(boss.xp * 1.15);
      ev({ k: 'heal', t: boss, amt: add, hp: boss.hp, label: 'Reforço' });
      return;
    }
    const g = (B.enc && B.enc.group) || [], n = B.reinf = (B.reinf | 0) + 1;
    if (g.length && living('E').length < 6) {
      const [id, lvl] = g[(n - 1) % g.length], def = G.D.MON[id];
      if (!def) return;
      const u = monUnit(def, lvl, 'E'); u.slot = nextSlot('E'); u.dhp = u.hp; u.reinf = 1;
      B.units.push(u);
      if (B.round > 0) { B.order.push(u); ev({ k: 'summon', u, src: null }); }
      else if (!quiet) ev({ k: 'summon', u, src: null });
      return;
    }
    for (const u of living('E')) { const add = Math.round(u.maxHp * 0.3); u.maxHp += add; u.hp += add; ev({ k: 'heal', t: u, amt: add, hp: u.hp }); }
  }
  // online: mais um herói entra no meio da luta e age logo depois da vez atual
  function join(c) {
    const u = heroUnit(c);
    u.slot = nextSlot('P'); u.dhp = u.hp; u.dres = u.res; u.dko = u.ko; u.late = 1;
    B.units.push(u);
    if (u.alive()) B.order.splice(Math.max(0, B.oi + 1), 0, u);
    ev({ k: 'join', u });
    luzDaFenda(u);
    hook(u, 'battleStart', (r) => [r]);
    reinforce();
    return u;
  }
  // online: a vez de quem não respondeu é jogada pela IA
  function autoTurn() {
    const u = B.cur;
    if (!u || B.over) return { ok: false, why: 'Fora de turno' };
    G.S.AI.act(B.api, u);
    endTurn(u); checkEnd();
    return { ok: true, cont: false };
  }
  function roundOrder() {
    const L = B.units.filter((u) => u.alive());
    const sp = (u) => velOf(u) + (u.side === 'P' ? 0.5 : 0) + (u.kind === 'hero' ? 0.25 : 0);
    L.sort((a, b) => sp(b) - sp(a));
    if (B.round === 1 && B.opts.online) { // todos os jogadores antes dos monstros, começando por quem iniciou
      const H = B.units.filter((u) => u.kind === 'hero' && u.alive());
      return chefeExtra(H.concat(L.filter((u) => !H.includes(u))));
    }
    if (B.round === 1 && B.hero) { const i = L.indexOf(B.hero); if (i > 0) { L.splice(i, 1); L.unshift(B.hero); } } // na história o herói sempre começa
    return chefeExtra(L);
  }
  // contra vários heróis o chefe age mais vezes por rodada, espalhadas entre os turnos deles: até 4 no online; na história, conforme o chefe (def.acoes)
  function chefeExtra(L) {
    const boss = L.find((u) => u.boss && u.side === 'E' && !u.summoned); if (!boss) return L;
    const n = L.filter((u) => u.kind === 'hero').length, m = L.length, b = L.indexOf(boss);
    const lim = B.opts.online ? 3 : ((boss.def && boss.def.acoes) || 0) + (boss.furioso ? 1 : 0), ex = Math.min(B.round === 1 ? Math.min(1, lim) : lim, n - 1); if (ex <= 0) return L;
    const K = L.map((u, i) => [i, u]);
    for (let i = 1; i <= ex; i++) K.push([B.round === 1 ? m : ((b + (i * m) / (ex + 1)) % m) + 0.5, boss]);
    return K.sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  }
  // história: aliados de fora que aparecem no meio da luta, conforme as escolhas (def.ajudas do chefe)
  function ajudas() {
    if (B.opts.online) return;
    for (const u of living('E')) {
      const L = (u.def && u.def.ajudas) || []; if (!L.length) continue;
      u.ajudou = u.ajudou || {};
      for (let i = 0; i < L.length; i++) {
        const a = L[i];
        if (u.ajudou[i] || !(a.rd ? B.round >= a.rd : u.hp / u.maxHp <= a.at) || !G.S.Script.cond(a.se)) continue;
        u.ajudou[i] = 1;
        ev({ k: 'ajuda', txt: a.msg, nome: a.nome });
        const H = living('P'), src = H[0];
        if (a.fx === 'dano') { ev({ k: 'anim', u: src, t: [u], anim: a.anim || 'holy', sfx: a.sfx || 'holy' }); dealDamage(null, u, [{ amt: rollDice(a.v), type: a.tipo }], { label: a.nome }); }
        else if (a.fx === 'cura') { ev({ k: 'anim', u: src, t: H, anim: 'heal', sfx: 'heal' }); for (const t of H) healUnit(t, t, Math.round(t.maxHp * a.v), a.nome); }
        else if (a.fx === 'barreira') { ev({ k: 'anim', u: src, t: H, anim: 'holy', sfx: 'buff' }); for (const t of H) addBarrier(t, Math.round(t.maxHp * a.v)); }
        else if (a.fx === 'prende') { for (const id of ['atordoado', 'exposto']) u.st.push({ id, dur: id === 'exposto' ? 3 : 1, val: 4 }); ev({ k: 'status', t: u, st: 'atordoado', on: true }); }
        else if (a.fx === 'exposto') { u.st.push({ id: 'exposto', dur: 3, val: 3 }); ev({ k: 'status', t: u, st: 'exposto', on: true }); }
        checkEnd();
        return;
      }
    }
  }
  // avança até a próxima unidade que precisa agir. Devolve 'input' (jogador escolhe) ou 'anim'
  function next() {
    for (let guard = 0; guard < 80; guard++) {
      if (B.over) return 'over';
      B.oi++;
      if (B.oi >= B.order.length) {
        B.round++;
        if (B.opts.online && B.round > FECHA) { msg('A Fenda se fecha e separa todos!', '#d68ee8'); B.over = 'fled'; return 'over'; }
        B.order = roundOrder();
        B.oi = 0;
        for (const u of B.units) { u.uncannyUsed = false; u.critExtraUsed = false; }
        ev({ k: 'round', n: B.round });
        if (B.opts.online && B.round === AGITA + 1) msg('A Fenda se agita: a cada rodada os monstros batem mais forte!', '#d68ee8');
        ajudas(); if (B.over) return 'over';
      }
      const u = B.order[B.oi];
      if (!u || !u.alive()) continue;
      if (u.boss && u.actedRound === B.round) { // ação extra: não conta para durações nem recargas
        if (u.st.some((s) => s.dur > 0 && STD()[s.id] && STD()[s.id].skip)) continue;
        B.cur = u; ev({ k: 'turn', u, extra: 1 });
        G.S.AI.act(B.api, u);
        B.cur = null;
        checkEnd();
        return B.over ? 'over' : 'anim';
      }
      const st = turnStart(u);
      if (B.over) return 'over';
      if (st === 'skip' || !u.alive()) { endTurn(u); if (checkEnd()) return 'over'; return 'anim'; }
      const charmed = u.has('encantado');
      if (u.kind === 'hero' && !charmed && !B.opts.auto) { B.cur = u; return 'input'; }
      G.S.AI.act(B.api, u);
      endTurn(u);
      checkEnd();
      return B.over ? 'over' : 'anim';
    }
    return 'anim';
  }
  function turnStart(u) {
    B.cur = u;
    u.bonusUsed = false; u.actionUsed = false; u.extra = 0; u.sneakUsed = false; u.colUsed = false; u.metaFreeUsed = false;
    u.actedRound = B.round;
    ev({ k: 'turn', u });
    // recurso
    if (u.kind === 'hero') { const R = G.D.RES[u.resId]; let g = (R && R.kind === 'battle' ? R.regen || 0 : 0) + (u.M.manaRegen || 0); if (g) gainRes(u, g); }
    // efeitos contínuos
    for (const s of u.st.slice()) {
      if (s.dur <= 0 || !u.alive()) continue;
      const D = STD()[s.id];
      if (D && D.dot && s.id !== 'contido') { const pow = s.pow || (s.id === 'queimando' ? '1d6' : s.id === 'enxame' ? '1d6' : '1d4'); dealDamage(s.src || u, u, [{ amt: rollDice(pow), type: s.type || D.dot }], { label: D.n, dot: 1 }); }
      if (s.id === 'contido' && s.pow) dealDamage(s.src || u, u, [{ amt: rollDice(s.pow), type: 'contundente' }], { label: 'Raízes' });
      if (s.id === 'regenerando') healUnit(s.src || u, u, rollDice(s.pow || '1d6') + (s.val || 0), 'Regeneração');
      if (s.id === 'aura') aura(u, s);
    }
    if (!u.alive()) return 'skip';
    // regeneração de monstros
    if (u.def && u.def.regen && u.alive()) { if (u.noRegen) msg(u.name + ' não consegue regenerar!', '#f77622'); else healUnit(u, u, u.def.regen, 'Regeneração'); u.noRegen = 0; }
    if (u.M.regen && u.kind === 'hero') healUnit(u, u, u.M.regen, 'Regeneração');
    // aura da morte (mago necromante) atinge inimigos no início do turno deles
    for (const h of enemiesOf(u)) if (h.M && h.M.deathAura && u.alive()) dealDamage(h, u, [{ amt: rollDice(h.M.deathAura), type: 'necrotico' }], { label: 'Aura da Morte' });
    if (!u.alive()) return 'skip';
    // gatilhos
    hook(u, 'turnStart', (r) => [r]);
    for (const a of alliesOf(u)) if (a !== u) hook(a, 'allyTurnStart', (r) => [u, r]);
    if (!u.alive()) return 'skip';
    // perde o turno?
    const sk = u.st.find((s) => s.dur > 0 && STD()[s.id] && STD()[s.id].skip);
    if (sk) { msg(u.name + ' perde o turno (' + stName(sk.id).toLowerCase() + ').', '#8b8398'); return 'skip'; }
    return 'ok';
  }
  function aura(u, s) {
    const foes = enemiesOf(u), friends = alliesOf(u);
    switch (s.kind) {
      case 'arma_espiritual': { const t = provokedTarget(u) || pickRand(foes); if (t) { ev({ k: 'anim', u, t: [t], anim: 'holy', sfx: 'magic' }); spellHit(u, t, { dmg: addFlat(s.pow || '1d8', s.val || 0), type: 'forca' }, { spell: true }); } break; }
      case 'espiritos': if (foes.length) { ev({ k: 'anim', u, t: foes, anim: 'radiant', sfx: 'holy' }); for (const t of foes) spellHit(u, t, { dmg: s.pow || '2d6', type: 'radiante', save: 'sab', half: 1 }, { spell: true }); } break;
      case 'nimbo': if (foes.length) { ev({ k: 'anim', u, t: foes, anim: 'radiant', sfx: 'holy' }); for (const t of foes) dealDamage(u, t, [{ amt: rollDice(s.pow || '3d6'), type: 'radiante' }], { label: 'Nimbo' }); } for (const a of friends) healUnit(u, a, rollDice('1d6'), 'Nimbo'); break;
      case 'vitalidade': { const t = friends.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0]; if (t && t.hp < t.maxHp) healUnit(u, t, rollDice(s.pow || '2d6'), 'Aura de Vitalidade'); break; }
      case 'morte': if (foes.length) { ev({ k: 'anim', u, t: foes, anim: 'dark', sfx: 'dark' }); for (const t of foes) dealDamage(u, t, [{ amt: rollDice(s.pow || '2d6'), type: 'necrotico' }], { label: 'Aura' }); } break;
    }
  }
  function endTurn(u) {
    // durações caem ao fim do turno da própria unidade
    for (const s of u.st) {
      if (s.id === 'barreira') continue;
      if (s.fresh) { s.fresh = false; continue; }
      if (s.dur > 0 && s.dur < 90) {
        s.dur--;
        if (s.dur <= 0) {
          if (s.id === 'palma' && u.alive()) { const src = s.src || u; const sv = saveRoll(u, 'con', dcOf(src, {}), {}); msg('A Palma Vibrante explode!', '#d68ee8'); dealDamage(src, u, [{ amt: Math.round(rollDice(s.pow || '10d10') * (sv.ok ? 0.5 : 1)), type: 'necrotico' }], { label: 'Palma Vibrante' }); }
          else if (u.alive()) ev({ k: 'status', t: u, st: s.id, on: false, kind: s.kind });
        }
      }
    }
    u.st = u.st.filter((s) => s.dur > 0 || (s.id === 'barreira' && s.val > 0));
    for (const k in u.cds) if (u.cds[k] > 0) u.cds[k]--;
    B.cur = null;
  }
  function checkEnd() {
    if (B.over) return true;
    if (living('E').length === 0) { B.over = 'victory'; return true; }
    const H = B.units.filter((u) => u.side === 'P' && u.kind === 'hero');
    if (!H.some((u) => u.alive())) { B.over = H.length && H.every((u) => u.gone) ? 'fled' : 'defeat'; return true; }
    return false;
  }
  // ação do jogador. a = {kind, id, target}; devolve {ok, why, cont} — cont: o mesmo herói ainda pode agir
  function act(a) {
    const u = B.cur;
    if (!u || B.over) return { ok: false, why: 'Fora de turno' };
    let r;
    if (a.kind === 'attack') { if (u.actionUsed && u.extra <= 0) return { ok: false, why: 'Ação já usada' }; basicAttack(u, a.target); markAction(u); r = { ok: true }; }
    else if (a.kind === 'skill') r = useSkill(u, a.id, a.target);
    else if (a.kind === 'item') { if (u.actionUsed && u.extra <= 0) return { ok: false, why: 'Ação já usada' }; r = useItem(u, a.id, a.target); }
    else if (a.kind === 'defend') { if (u.actionUsed && u.extra <= 0) return { ok: false, why: 'Ação já usada' }; r = defend(u); }
    else if (a.kind === 'flee') { if (u.actionUsed && u.extra <= 0) return { ok: false, why: 'Ação já usada' }; r = flee(u); }
    else if (a.kind === 'end') { r = { ok: true }; u.actionUsed = true; u.bonusUsed = true; u.extra = 0; } // abre mão também da ação bônus
    if (!r.ok) return r;
    checkEnd();
    const cont = !B.over && u.alive() && !u.has('encantado') && (!u.actionUsed || u.extra > 0 || hasBonusLeft(u));
    if (!cont) { endTurn(u); checkEnd(); }
    return { ok: true, cont };
  }
  // pode o herói atual ainda fazer algo útil só com ação bônus?
  function hasBonusLeft(u) {
    if (u.bonusUsed) return false;
    return G.S.Char.actives(u.c).some((p) => { const sk = SK()[p.id]; return isBonus(u, sk) && !whyNot(u, sk); });
  }
  // ------------------------------------------------------------------ fim da batalha
  function rewards(who) {
    let xp = 0, gold = B.loot.gold;
    const items = [];
    for (const it of B.loot.items) { if (who && it.by && it.by !== who) continue; if (it.id === 'gold') gold += it.n; else items.push({ id: it.id, n: it.n }); }
    for (const k of B.kills) {
      xp += k.xp || 0;
      const g = k.def.gold || [0, 0]; gold += RNG.int(g[0], g[1]);
      for (const [id, ch, n] of k.def.drops || []) {
        if (id === 'gold') { if (rnd() < ch) gold += RNG.int(k.lvl * 2, k.lvl * 6); continue; }
        if (ch >= 1) items.push({ id, n: Math.round(ch) || 1 }); else if (rnd() < ch) items.push({ id, n: n || 1 });
      }
      const lootCh = k.boss ? 1 : 0.07 + (k.lvl >= 10 ? 0.02 : 0);
      if (rnd() < lootCh) items.push({ gen: true, lvl: k.lvl, boost: k.boss ? 3 : 0, rarity: k.boss && k.lvl >= 10 ? (rnd() < 0.35 ? 'epico' : 'raro') : k.boss ? 'raro' : null });
    }
    return { xp, gold, items };
  }
  // grava vida/recurso de volta nos personagens
  function writeBack() {
    for (const u of B.units) {
      if (u.kind !== 'hero') continue;
      u.c.hp = Math.max(0, Math.min(u.hp, u.maxHp)); u.c.ko = !u.alive();
      if (u.resKind === 'mana') u.c.mp = u.res;
    }
    G.inBattle = false;
  }
  // API exposta às habilidades (hooks e fn)
  function makeApi() {
    return {
      get round() { return B.round; }, get units() { return B.units; }, get over() { return B.over; },
      rng: rnd,
      extraAtk(u, t, label) { if (B.depth > 2 || !t || !t.alive() || !u.alive()) return; msg(label || 'Ataque extra!', '#fee761'); ev({ k: 'anim', u, t: [t], anim: 'slash', sfx: 'hit' }); weaponAttack(u, t, {}); },
      healUnit: (s, t, a, l) => healUnit(s, t, a, l),
      randFoe: (u) => pickRand(enemiesOf(u)),
      applyFx: (u, T, fx, o) => applyFx(u, T, fx, o),
      allies: (u) => alliesOf(u),
      enemies: (u) => enemiesOf(u),
      addStatus: (s, t, o) => putStatus(s, t, o),
      addBarrier: (u, a, s) => addBarrier(u, a, s),
      gainRes: (u, n) => gainRes(u, n),
      useSkillFree(u, id, t, label) { if (B.depth > 2 || !t || !t.alive()) return; msg(label || SK()[id].n, '#d68ee8'); ev({ k: 'anim', u, t: [t], anim: SK()[id].anim || 'magic', sfx: 'magic' }); applyFx(u, [t], SK()[id].fx(u, Math.max(1, u.rank(id))), { label, spell: SK()[id].cat === 'mag' }); },
      basicAttack: (u, t) => basicAttack(u, t),
      useSkill: (u, id, t, o) => useSkill(u, id, t, o),
      whyNot: (u, sk) => whyNot(u, sk), weaponOf, caOf, velOf, provokedTarget, msg, ev, markAction,
      get B() { return B; },
    };
  }
  return { start, next, act, can, join, leave, autoTurn, reinforce, whyNot, pickKind, resolveTargets, skillCost, isBonus, hasBonusLeft, rewards, writeBack, caOf, velOf, weaponOf, living: (s) => living(s), enemiesOf: (u) => enemiesOf(u), alliesOf: (u) => alliesOf(u), get B() { return B; }, heroUnit, monUnit, barrierOf };
})();
G.S.Combat = Combat;

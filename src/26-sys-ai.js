// =====================================================================
//  ELDORIA · inteligência artificial de combate
//  Monstros: escolhem habilidades por peso, respeitam recarga e condição,
//  preferem alvos feridos e obedecem a Provocação. Feras invocadas seguem
//  a marca do dono. Modo automático para heróis (testes / encantados).
// =====================================================================
const AI = (() => {
  function weightedPick(api, list, wf) {
    let tot = 0; for (const x of list) tot += Math.max(0, wf(x));
    if (tot <= 0) return list[0];
    let r = api.rng() * tot;
    for (const x of list) { r -= Math.max(0, wf(x)); if (r < 0) return x; }
    return list[list.length - 1];
  }
  function pickTarget(api, u, foes) {
    const forced = api.provokedTarget(u);
    if (forced) return forced;
    if (u.pet && u.owner) { const mk = foes.find((f) => f.st.some((s) => s.id === 'marcado' && s.src === u.owner && s.dur > 0)); if (mk) return mk; }
    return weightedPick(api, foes, (t) => {
      let w = 1 + (1 - t.hp / t.maxHp) * 1.6;
      if (t.pet) w *= 0.6;
      if (t.has('oculto')) w *= 0.3;
      if (t.has('defendendo')) w *= 0.6;
      if (t.has('imagens')) w *= 0.7;
      if (t.ko) w = 0;
      return w;
    });
  }
  function isSpell(fx) { return (fx || []).some((e) => e.t === 'spell' || (e.t === 'status' && e.save)); }
  function act(api, u) {
    // encantado: luta contra os próprios aliados
    if (u.has('encantado')) {
      const own = api.allies(u).filter((x) => x !== u);
      const t = own.length ? own[Math.floor(api.rng() * own.length)] : null;
      if (t) { api.msg(u.name + ', sob encanto, ataca um aliado!', '#d68ee8'); api.basicAttack(u, t); }
      else api.msg(u.name + ' hesita, sob encanto.', '#d68ee8');
      return;
    }
    if (u.kind === 'hero') return heroAuto(api, u);
    const foes = api.enemies(u);
    if (!foes.length) return;
    const forced = api.provokedTarget(u);
    const opts = (u.skills || []).filter((sk) => !(u.cds[sk.n] > 0) && (!sk.cond || safeCond(sk, api, u)) && !(forced && sk.tgt === 'ally'));
    let basicW = 1.1;
    if (u.def && u.def.multiAtk) basicW += 0.4;
    const choice = weightedPick(api, opts.concat(['basic']), (x) => (x === 'basic' ? basicW : x.w == null ? 1 : x.w));
    if (choice === 'basic' || !choice) { api.basicAttack(u, pickTarget(api, u, foes)); return; }
    const sk = choice;
    u.cds[sk.n] = (sk.cd || 0) + 1;
    let T;
    switch (sk.tgt) {
      case 'enemies': T = foes; break;
      case 'self': T = [u]; break;
      case 'ally': { const al = api.allies(u).slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp); T = al.length ? [al[0]] : [u]; break; }
      case 'allies': T = api.allies(u); break;
      default: T = [pickTarget(api, u, foes)];
    }
    api.ev({ k: 'act', u, name: sk.n, ic: 'skull', anim: sk.anim, t: T[0] });
    api.ev({ k: 'anim', u, t: T.slice(), anim: sk.anim || 'claw', sfx: sk.sfx || 'hit', self: sk.tgt === 'self' || sk.tgt === 'ally' || sk.tgt === 'allies' });
    api.applyFx(u, T, sk.fx, { label: sk.n, anim: sk.anim, spell: isSpell(sk.fx) });
  }
  function safeCond(sk, api, u) { try { return !!sk.cond(api, u); } catch (e) { return false; } }
  // herói no automático (testes, ou encantado sem alvo)
  function heroAuto(api, u) {
    const foes = api.enemies(u); if (!foes.length) return;
    const acts = G.S.Char.actives(u.c).map((p) => G.D.SK[p.id]).filter((sk) => sk && !api.whyNot(u, sk));
    // cura só quando alguém precisa
    const ferido = api.allies(u).concat(u).some((a) => a.hp < a.maxHp * 0.65);
    const util = (sk) => ferido || !(sk.ic === 'heal' || sk.ic === 'heart');
    // primeiro uma ação bônus (às vezes), depois a ação
    const bon = acts.filter((sk) => G.S.Combat.isBonus(u, sk) && util(sk));
    if (bon.length && api.rng() < 0.6) { const sk = bon[Math.floor(api.rng() * bon.length)]; api.useSkill(u, sk.id, targetFor(api, u, sk)); }
    if (api.B.over) return;
    const main = G.S.Char.actives(u.c).map((p) => G.D.SK[p.id]).filter((sk) => sk && !G.S.Combat.isBonus(u, sk) && !api.whyNot(u, sk) && util(sk));
    if (main.length && api.rng() < 0.55) { const sk = main[Math.floor(api.rng() * main.length)]; const r = api.useSkill(u, sk.id, targetFor(api, u, sk)); if (r && r.ok) return; }
    if (!u.actionUsed || u.extra > 0) { api.basicAttack(u, pickTarget(api, u, api.enemies(u))); api.markAction(u); }
  }
  function targetFor(api, u, sk) {
    const k = G.S.Combat.pickKind(sk);
    if (k === 'enemy') return pickTarget(api, u, api.enemies(u));
    if (k === 'ally') return api.allies(u).slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (k === 'ko') return api.units.find((x) => x.side === u.side && x.ko && !x.pet);
    return null;
  }
  return { act, pickTarget, heroAuto };
})();
G.S.AI = AI;

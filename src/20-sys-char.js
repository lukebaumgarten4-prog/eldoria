// =====================================================================
//  ELDORIA · personagens — criação, atributos, estatísticas derivadas,
//  níveis/XP, proficiências, testes de perícia
// =====================================================================
const Char = (() => {
  const CL = () => G.D.CLASSES, A = () => G.D.ATTRS;
  // cria um personagem de classe (herói ou companheiro)
  function create(cls, o) {
    o = o || {};
    const C = CL()[cls];
    if (!C) throw new Error('classe desconhecida ' + cls);
    const c = {
      id: o.id || 'hero', cls, g: o.g === 'f' ? 'f' : 'm', name: o.name || (o.g === 'f' && FEM[cls]) || C.n, isHero: !!o.isHero, comp: o.comp || null,
      lvl: 1, xp: 0, attrs: Object.assign({}, C.base), apts: 0, spts: G.D.skillPtsAt(1), tree: {},
      eq: { arma: null, escudo: null, armadura: null, capacete: null, botas: null, acess1: null, acess2: null },
      hp: 1, mp: 0, ko: false, look: o.look || G.LOOKS[cls], extra: o.extra || [], build: o.build || null,
    };
    if (o.attrs) for (const k in o.attrs) c.attrs[k] = o.attrs[k];
    // equipamento inicial
    const st = C.start || {};
    const give = (slot, id) => { if (id && G.D.ITEMS[id]) c.eq[slot] = G.S.Items.make(id, { lvl: 1, rar: 'comum' }); };
    give('arma', st.arma); give('armadura', st.armadura); give('escudo', st.escudo); give('acess1', st.foco);
    if (o.lvl && o.lvl > 1) for (let l = 2; l <= o.lvl; l++) levelUp(c, true);
    full(c);
    return c;
  }
  // nome da classe conforme o tratamento (g: 'm' ou 'f')
  const FEM = { barbaro: 'Bárbara', bardo: 'Barda', clerigo: 'Clériga', druida: 'Druida', guerreiro: 'Guerreira', monge: 'Monja', paladino: 'Paladina', patrulheiro: 'Patrulheira', ladino: 'Ladina', feiticeiro: 'Feiticeira', bruxo: 'Bruxa', mago: 'Maga' };
  const nameOf = (cls, g) => (g === 'f' && FEM[cls]) || (CL()[cls] ? CL()[cls].n : cls);
  const className = (c) => nameOf(c.cls, c.comp && G.D.COMPS[c.comp] ? G.D.COMPS[c.comp].g : c.g);
  // quem não escolhe apelido é chamado pelo nome da classe
  const semApelido = (c) => c.name === CL()[c.cls].n || c.name === FEM[c.cls];
  const modOf = (v) => Math.floor((v - 10) / 2);
  // soma bônus de equipamento e passivas
  function gather(c) {
    const M = { resist: [], immune: [], vuln: [], profArmor: [], typePct: {}, pierceType: [], auraImmune: [] };
    const add = (o) => {
      if (!o) return;
      for (const k in o) {
        const v = o[k];
        if (v == null || v === false) continue;
        if (Array.isArray(v)) { M[k] = (M[k] || []).concat(v); }
        else if (k === 'typePct') { for (const t in v) M.typePct[t] = (M.typePct[t] || 0) + v[t]; }
        else if (typeof v === 'object') { M[k] = v; } // onHitDice etc.
        else if (typeof v === 'number') M[k] = (M[k] || 0) + v;
        else M[k] = v;
      }
    };
    for (const s of G.D.SLOTS) { const it = c.eq[s]; if (it) add(G.S.Items.mods(it)); }
    for (const p of passives(c)) { const sk = G.D.SK[p.id]; if (sk && sk.mods) add(sk.mods(fakeU(c), p.r)); }
    return M;
  }
  // objeto mínimo usado pelas funções mods/fx fora de combate
  function fakeU(c) { return { lvl: c.lvl, c, rank: (id) => rank(c, id), knows: (id) => knows(c, id), mod: (a) => modOf(c.attrs[a]), has: () => false, castAttr: CL()[c.cls].cast, M: {} }; }
  function rank(c, id) { return c.tree[id] | 0; }
  // habilidades de classe conhecidas pelo nível
  function baseSkills(c) {
    const L = CL()[c.cls].learn, out = [];
    for (const k in L) if (c.lvl >= +k) for (const id of L[k]) out.push(id);
    for (const id of c.extra || []) out.push(id);
    return out;
  }
  function knows(c, id) { return rank(c, id) > 0 || baseSkills(c).includes(id); }
  function passives(c) {
    const out = [];
    for (const id of baseSkills(c)) { const sk = G.D.SK[id]; if (sk && sk.passive) out.push({ id, r: 1 }); }
    for (const id in c.tree) { const sk = G.D.SK[id]; if (c.tree[id] > 0 && sk && sk.passive) out.push({ id, r: c.tree[id] }); }
    return out;
  }
  function actives(c) {
    const out = [];
    for (const id of baseSkills(c)) { const sk = G.D.SK[id]; if (sk && !sk.passive) out.push({ id, r: 1 }); }
    for (const id in c.tree) { const sk = G.D.SK[id]; if (c.tree[id] > 0 && sk && !sk.passive) out.push({ id, r: c.tree[id] }); }
    return out;
  }
  // ---------- estatísticas derivadas ----------
  function stats(c) {
    const C = CL()[c.cls], M = gather(c), at = {};
    for (const a of A()) at[a] = Math.min(G.D.ATTR_CAP + 4, c.attrs[a] + (M[a] || 0));
    const md = {}; for (const a of A()) md[a] = modOf(at[a]);
    const prof = profOf(c.lvl);
    // vida
    const hd = C.hd;
    let hp = Math.round((hd + 4 + md.con + (c.lvl - 1) * (hd / 2 + 1 + md.con)) * 1.25) + (M.hp || 0) + (M.hpLvl || 0) * c.lvl;
    hp = Math.max(1, Math.round(hp * (1 + (M.hpPct || 0))));
    // armadura
    const arm = c.eq.armadura, sh = c.eq.escudo, ab = arm ? G.S.Items.base(arm) : null;
    let ca, desMax = 99;
    if (!ab || ab.armor === 'roupa') {
      ca = 10 + md.des;
      if (C.unarmored === 'con') ca += Math.max(0, md.con);
      if (C.unarmored === 'sab' && !sh) ca += Math.max(0, md.sab);
    } else {
      desMax = ab.armor === 'leve' ? 99 : ab.armor === 'media' ? ab.maxDes : 0;
      ca = 10 + G.S.Items.armorCA(arm) + Math.min(md.des, desMax);
    }
    if (arm && ab.armor === 'roupa') ca += G.S.Items.armorCA(arm);
    if (sh) ca += G.S.Items.armorCA(sh) + (M.caShield || 0);
    for (const s of ['capacete', 'botas']) if (c.eq[s]) ca += G.S.Items.armorCA(c.eq[s]);
    ca += M.ca || 0;
    let vel = 10 + md.des + (M.vel || 0);
    if (ab && ab.strReq && at.for < ab.strReq) vel -= 3;
    // arma
    const w = weapon(c, md, M, prof);
    // magia
    const cast = C.cast, cm = cast ? md[cast] : 0, focus = c.eq.arma && G.S.Items.base(c.eq.arma).focus ? G.S.Items.plusOf(c.eq.arma) : 0;
    const spellAtk = prof + cm + (M.spellAtk || 0) + Math.floor(focus / 2);
    const dc = 8 + prof + cm + (M.dc || 0) + Math.floor(focus / 2);
    // recurso
    const R = G.D.RES[C.res];
    const maxRes = Math.max(1, Math.round(R.max(c, md) + (R.kind === 'mana' ? M.res || 0 : 0)));
    // testes de resistência
    const saves = {};
    for (const a of A()) saves[a] = md[a] + (C.saves.includes(a) || M.allSaves ? prof : 0) + (M.saveB || 0);
    return { at, md, prof, maxHp: hp, ca, vel, w, spellAtk, dc, cast, maxRes, resId: C.res, resKind: R.kind, saves, M, desMax };
  }
  function weapon(c, md, M, prof) {
    const C = CL()[c.cls], it = c.eq.arma;
    let w;
    if (!it) {
      if (C.martial) { const die = c.lvl >= 17 ? 12 : c.lvl >= 11 ? 10 : c.lvl >= 5 ? 8 : 6; w = { n: 'Artes Marciais', dice: '1d' + die, type: 'contundente', attr: md.des >= md.for ? 'des' : 'for', unarmed: 1 }; }
      else w = { n: 'Desarmado', dice: '1d2', type: 'contundente', attr: 'for', unarmed: 1 };
    } else {
      const b = G.S.Items.base(it);
      const attr = b.magic ? C.cast || 'int' : b.ranged ? 'des' : b.fina ? (md.des >= md.for ? 'des' : 'for') : 'for';
      w = { n: G.S.Items.name(it), dice: b.dice, type: b.type, attr, ranged: !!b.ranged, magic: !!b.magic, twoH: !!b.twoH, item: it };
      // monge com arma simples usa o dado de artes marciais se for maior
      if (C.martial && (b.cat === 'simples' || b.kind === 'espada_curta') && !b.twoH && !b.ranged) { const die = c.lvl >= 17 ? 12 : c.lvl >= 11 ? 10 : c.lvl >= 5 ? 8 : 6; if (avgDice('1d' + die) > avgDice(b.dice)) w.dice = '1d' + die; w.attr = md.des >= md.for ? 'des' : 'for'; }
    }
    const plus = it ? G.S.Items.plusOf(it) : 0, tier = it ? G.S.Items.tierAtk(it) : 0;
    w.atk = prof + md[w.attr] + (M.atk || 0) + tier + Math.ceil(plus / 2) + (w.ranged ? M.atkRanged || 0 : 0);
    w.dmg = md[w.attr] + (M.dmg || 0) + tier + plus;
    w.crit = 20 - (M.critR || 0) - (w.ranged ? M.critRanged || 0 : 0);
    return w;
  }
  // ---------- recurso/vida ----------
  function full(c) { const s = stats(c); c.hp = s.maxHp; c.mp = s.maxRes; c.ko = false; }
  function clampHp(c) { const s = stats(c); c.hp = Math.min(c.hp, s.maxHp); if (s.resKind === 'mana') c.mp = Math.min(c.mp, s.maxRes); }
  // ---------- XP e níveis ----------
  function xpNext(c) { return c.lvl >= G.D.MAX_LVL ? Infinity : G.D.xpNext(c.lvl); }
  function gainXP(c, n) {
    const ups = [];
    if (c.lvl >= G.D.MAX_LVL) return ups;
    c.xp += Math.max(0, Math.round(n));
    while (c.lvl < G.D.MAX_LVL && c.xp >= G.D.xpNext(c.lvl)) { c.xp -= G.D.xpNext(c.lvl); ups.push(levelUp(c)); }
    if (c.lvl >= G.D.MAX_LVL) c.xp = 0;
    return ups;
  }
  function levelUp(c, silent) {
    const before = stats(c);
    const oldBase = baseSkills(c);
    c.lvl++;
    c.apts += G.D.ATTR_PER_LVL;
    c.spts += G.D.skillPtsAt(c.lvl);
    const after = stats(c);
    if (!c.ko) c.hp = Math.min(after.maxHp, c.hp + (after.maxHp - before.maxHp));
    if (after.resKind === 'mana') c.mp = Math.min(after.maxRes, c.mp + Math.max(0, after.maxRes - before.maxRes));
    const learned = baseSkills(c).filter((id) => !oldBase.includes(id));
    return { lvl: c.lvl, hp: after.maxHp - before.maxHp, learned, apts: G.D.ATTR_PER_LVL, spts: G.D.skillPtsAt(c.lvl) };
  }
  // ---------- atributos ----------
  function canRaise(c, a) { const v = c.attrs[a]; return v < G.D.ATTR_CAP && c.apts >= G.D.attrCost(v); }
  function raise(c, a) {
    if (!canRaise(c, a)) return false;
    const before = stats(c);
    c.apts -= G.D.attrCost(c.attrs[a]); c.attrs[a]++;
    const after = stats(c);
    if (after.maxHp > before.maxHp && !c.ko) c.hp += after.maxHp - before.maxHp;
    if (after.resKind === 'mana' && after.maxRes > before.maxRes) c.mp += after.maxRes - before.maxRes;
    clampHp(c);
    return true;
  }
  // ---------- proficiências / equipamento ----------
  function canEquip(c, it, slot) {
    const b = G.S.Items.base(it), C = CL()[c.cls];
    if (!b) return 'Item desconhecido';
    if (b.onlyCls && !b.onlyCls.includes(c.cls)) return 'Somente ' + b.onlyCls.map((k) => CL()[k].n).join(', ');
    const lvlReq = G.S.Items.lvlReq(it);
    if (c.lvl < lvlReq) return 'Requer nível ' + lvlReq;
    const M = gather(c);
    const armors = C.armor.concat(M.profArmor || []);
    if (b.slot === 'arma') {
      if (!(C.weapons.includes(b.cat) || C.weapons.includes(b.kind) || C.weapons.includes(b.id))) return 'Classe sem treino com esta arma';
      if (b.twoH && c.eq.escudo && slot !== 'swap') return null; // o escudo sai ao equipar
    }
    if (b.slot === 'armadura' && b.armor !== 'roupa' && !armors.includes(b.armor)) return 'Classe sem treino com armadura ' + ({ leve: 'leve', media: 'média', pesada: 'pesada' }[b.armor]);
    if (b.slot === 'escudo' && !armors.includes('escudo')) return 'Classe sem treino com escudos';
    if (b.needArmor && !armors.includes(b.needArmor) && !armors.includes('pesada')) return 'Requer treino com armadura ' + (b.needArmor === 'media' ? 'média' : b.needArmor);
    return null;
  }
  function slotFor(it, c) {
    const b = G.S.Items.base(it);
    if (b.slot === 'acess') return !c.eq.acess1 ? 'acess1' : !c.eq.acess2 ? 'acess2' : 'acess1';
    return b.slot;
  }
  // equipa; devolve os itens removidos (vão para o inventário)
  function equip(c, it, slot) {
    slot = slot || slotFor(it, c);
    const out = [];
    const b = G.S.Items.base(it);
    if (c.eq[slot]) out.push(c.eq[slot]);
    c.eq[slot] = it;
    if (b.slot === 'arma' && b.twoH && c.eq.escudo) { out.push(c.eq.escudo); c.eq.escudo = null; }
    if (b.slot === 'escudo' && c.eq.arma && G.S.Items.base(c.eq.arma).twoH) { out.push(c.eq.arma); c.eq.arma = null; }
    clampHp(c);
    return out;
  }
  function unequip(c, slot) { const it = c.eq[slot]; c.eq[slot] = null; clampHp(c); return it; }
  // ---------- testes de perícia fora de combate ----------
  function checkBonus(c, attrOrSkill) {
    const sk = G.D.SKILLS_CHECK[attrOrSkill];
    const attr = sk ? sk[0] : attrOrSkill;
    const s = stats(c);
    const prof = sk && CL()[c.cls].checks.includes(attrOrSkill) ? s.prof : 0;
    return s.md[attr] + prof + (s.M.checkB || 0) + (attrOrSkill === 'prestidigitacao' ? s.M.lockB || 0 : 0);
  }
  function check(c, attrOrSkill, dc, o) {
    o = o || {};
    let who = c;
    if (o.best && G.st) { let bb = -99; for (const m of G.S.Party.members()) { const b = checkBonus(m, attrOrSkill); if (b > bb) { bb = b; who = m; } } }
    const bonus = checkBonus(who, attrOrSkill);
    const r = d20(o.adv || 0);
    const total = r.r + bonus;
    const sk = G.D.SKILLS_CHECK[attrOrSkill];
    return { who, roll: r.r, bonus, total, dc, ok: r.r === 20 || (r.r !== 1 && total >= dc), nat: r.r, label: sk ? sk[1] : G.D.ATTR[attrOrSkill].n };
  }
  function passivePerception(c) { return 10 + checkBonus(c, 'percepcao'); }
  return { create, stats, gather, rank, knows, baseSkills, passives, actives, full, clampHp, xpNext, gainXP, levelUp, canRaise, raise, canEquip, equip, unequip, slotFor, check, checkBonus, passivePerception, modOf, fakeU, className, nameOf, semApelido };
})();
G.S.Char = Char;

// ---------------- árvore de habilidades ----------------
const Tree = (() => {
  function nodes(cls) { const T = G.D.TREES[cls]; const out = []; if (!T) return out; T.forEach((p, pi) => p.nodes.forEach((n) => out.push(Object.assign({ path: pi }, n)))); return out; }
  function node(cls, id) { return nodes(cls).find((n) => n.id === id); }
  function pathPoints(c, pi) { const T = G.D.TREES[c.cls]; return T[pi].nodes.reduce((a, n) => a + (c.tree[n.id] | 0), 0); }
  // motivo do bloqueio (null = pode aprender)
  function why(c, id) {
    const n = node(c.cls, id);
    if (!n) return 'Nó inexistente';
    const r = c.tree[id] | 0;
    if (r >= n.max) return 'Rank máximo';
    if (c.lvl < G.D.TIER_LVL[n.tier]) return 'Requer nível ' + G.D.TIER_LVL[n.tier];
    const pp = pathPoints(c, n.path) - r; // pontos nos outros nós do caminho
    const need = G.D.TIER_PTS[n.tier];
    if (r === 0 && pathPoints(c, n.path) < need) return 'Requer ' + need + ' pontos neste caminho';
    if (n.req) { const reqs = Array.isArray(n.req) ? n.req : [n.req]; if (!reqs.some((q) => (c.tree[q] | 0) > 0)) return 'Requer ' + reqs.map((q) => G.D.SK[q].n).join(' ou '); }
    if (c.spts < 1) return 'Sem pontos de habilidade';
    void pp;
    return null;
  }
  function learn(c, id) { if (why(c, id)) return false; c.tree[id] = (c.tree[id] | 0) + 1; c.spts--; G.S.Char.clampHp(c); return true; }
  function spent(c) { let s = 0; for (const k in c.tree) s += c.tree[k]; return s; }
  function reset(c) { c.spts += spent(c); c.tree = {}; G.S.Char.clampHp(c); }
  // distribuição automática (companheiros): segue a lista de preferência
  function autoSpend(c, prefs) {
    let guard = 0;
    while (c.spts > 0 && guard++ < 200) {
      let done = false;
      for (const id of prefs || []) { if (!why(c, id)) { learn(c, id); done = true; break; } }
      if (!done) { const any = nodes(c.cls).find((n) => !why(c, n.id)); if (!any) break; learn(c, any.id); }
    }
  }
  function autoAttrs(c, prefs) {
    let guard = 0;
    while (c.apts > 0 && guard++ < 100) {
      let done = false;
      for (const a of prefs || []) if (G.S.Char.canRaise(c, a)) { G.S.Char.raise(c, a); done = true; break; }
      if (!done) break;
    }
  }
  return { nodes, node, pathPoints, why, learn, spent, reset, autoSpend, autoAttrs };
})();
G.S.Tree = Tree;

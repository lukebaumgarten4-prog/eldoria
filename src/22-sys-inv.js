// =====================================================================
//  ELDORIA · itens (instâncias, afixos, raridade, preço, forja) e inventário
// =====================================================================
const Items = (() => {
  const IT = () => G.D.ITEMS;
  const RMULT = { comum: 1, incomum: 2.5, raro: 6, epico: 15, lendario: 40 };
  // afixos: slots permitidos, valor pelo nível, sufixo do nome
  const AFF = {
    for: { s: 'do Urso', slots: '*', v: (l) => 1 + Math.floor(l / 8), t: (v) => '+' + v + ' FOR' },
    des: { s: 'da Raposa', slots: '*', v: (l) => 1 + Math.floor(l / 8), t: (v) => '+' + v + ' DES' },
    con: { s: 'do Touro', slots: '*', v: (l) => 1 + Math.floor(l / 8), t: (v) => '+' + v + ' CON' },
    int: { s: 'da Coruja', slots: '*', v: (l) => 1 + Math.floor(l / 8), t: (v) => '+' + v + ' INT' },
    sab: { s: 'do Ermitão', slots: '*', v: (l) => 1 + Math.floor(l / 8), t: (v) => '+' + v + ' SAB' },
    car: { s: 'da Sereia', slots: '*', v: (l) => 1 + Math.floor(l / 8), t: (v) => '+' + v + ' CAR' },
    ca: { s: 'da Proteção', slots: ['armadura', 'escudo', 'capacete', 'botas', 'acess'], v: (l) => 1 + (l >= 12 ? 1 : 0), t: (v) => '+' + v + ' CA' },
    hp: { s: 'da Vitalidade', slots: '*', v: (l, r) => 4 + Math.round(l * (1.5 + r())), t: (v) => '+' + v + ' vida' },
    res: { s: 'do Arcano', slots: ['acess', 'capacete', 'armadura', 'arma'], v: (l, r) => 3 + Math.round(l * (0.6 + r() * 0.5)), t: (v) => '+' + v + ' mana/recurso' },
    atk: { s: 'da Precisão', slots: ['arma'], v: (l) => 1 + (l >= 10 ? 1 : 0), t: (v) => '+' + v + ' acerto' },
    dmg: { s: 'da Ruína', slots: ['arma'], v: (l) => 1 + Math.floor(l / 6), t: (v) => '+' + v + ' dano' },
    critR: { s: 'do Carrasco', slots: ['arma'], v: () => 1, min: 2, t: () => 'Crítico +1' },
    vel: { s: 'do Vento', slots: ['botas', 'acess'], v: (l) => 1 + Math.floor(l / 8), t: (v) => '+' + v + ' Velocidade' },
    spellPct: { s: 'do Feiticeiro', slots: ['arma', 'acess', 'capacete'], v: (l) => Math.round((0.05 + l * 0.006) * 100) / 100, t: (v) => '+' + Math.round(v * 100) + '% dano mágico' },
    healPct: { s: 'da Misericórdia', slots: ['acess', 'arma', 'escudo'], v: (l) => Math.round((0.06 + l * 0.005) * 100) / 100, t: (v) => '+' + Math.round(v * 100) + '% cura' },
    saveB: { s: 'da Vontade', slots: ['acess', 'capacete', 'escudo'], v: (l) => 1 + (l >= 12 ? 1 : 0), t: (v) => '+' + v + ' resistências' },
    dc: { s: 'do Sábio', slots: ['acess', 'capacete'], v: () => 1, min: 2, t: () => '+1 CD de magia' },
    regen: { s: 'do Fluxo', slots: ['acess'], v: () => 1, min: 3, t: () => '+1 recurso por turno' },
    lifesteal: { s: 'Vampírico', slots: ['arma'], v: (l) => 0.03 + (l >= 10 ? 0.02 : 0), min: 2, t: (v) => 'Rouba ' + Math.round(v * 100) + '% do dano' },
    res_fogo: { s: 'da Brasa', slots: ['armadura', 'escudo', 'acess'], resist: 'fogo', t: () => 'Resiste a fogo' },
    res_frio: { s: 'do Inverno', slots: ['armadura', 'escudo', 'acess'], resist: 'frio', t: () => 'Resiste a frio' },
    res_raio: { s: 'do Para-raios', slots: ['armadura', 'escudo', 'acess'], resist: 'raio', t: () => 'Resiste a elétrico' },
    res_necro: { s: 'da Vigília', slots: ['armadura', 'escudo', 'acess'], resist: 'necrotico', t: () => 'Resiste a necrótico' },
    hit_fogo: { s: 'do Fogo', slots: ['arma'], onHit: 'fogo', t: (v) => '+' + v + ' fogo' },
    hit_frio: { s: 'do Gelo', slots: ['arma'], onHit: 'frio', t: (v) => '+' + v + ' frio' },
    hit_raio: { s: 'do Trovão', slots: ['arma'], onHit: 'raio', t: (v) => '+' + v + ' elétrico' },
    hit_radiante: { s: 'da Luz', slots: ['arma'], onHit: 'radiante', min: 1, t: (v) => '+' + v + ' radiante' },
    hit_necro: { s: 'das Sombras', slots: ['arma'], onHit: 'necrotico', min: 1, t: (v) => '+' + v + ' necrótico' },
  };
  // um afixo que chegou de outro computador: existe no jogo e tem um valor possível?
  function valeAfixo(k, v) {
    const A = typeof k === 'string' && Object.prototype.hasOwnProperty.call(AFF, k) ? AFF[k] : null; if (!A) return false;
    if (A.onHit) return typeof v === 'string' && /^1d[468]$/.test(v);
    return typeof v === 'number' && v > 0 && v <= (A.v ? A.v(20, () => 1) + 0.001 : 1);
  }
  const RIX = (r) => G.D.RARITY[r].ix;
  function base(it) { return typeof it === 'string' ? IT()[it] : IT()[it.id]; }
  function tierFor(lvl) { let t = 0; G.D.TIERS.forEach((T, i) => { if (lvl >= T.lvl) t = i; }); return t; }
  // cria uma instância de equipamento
  function make(id, o) {
    o = o || {};
    const b = IT()[id];
    if (!b) throw new Error('item desconhecido ' + id);
    if (b.stack) return { id, n: o.n || 1 };
    const lvl = b.lvlFix || o.lvl || 1;
    const it = { uid: uid('i'), id, rar: b.rar || o.rar || 'comum', lvl, plus: o.plus || 0, aff: o.aff || [], tier: b.tiered ? (o.tier != null ? o.tier : tierFor(lvl)) : 0 };
    return it;
  }
  function slotKind(b) { return b.slot; }
  function rollAffixes(it, n, rnd) {
    const b = base(it), sk = slotKind(b);
    const pool = Object.keys(AFF).filter((k) => { const A = AFF[k]; if (A.min && RIX(it.rar) < A.min) return false; return A.slots === '*' || A.slots.includes(sk); });
    const used = new Set();
    for (let i = 0; i < n && pool.length; i++) {
      let k, guard = 0;
      do { k = pool[Math.floor(rnd() * pool.length)]; } while ((used.has(k) || (k.startsWith('hit_') && [...used].some((u) => u.startsWith('hit_'))) || (k.startsWith('res_') && [...used].some((u) => u.startsWith('res_')))) && guard++ < 30);
      if (used.has(k)) continue;
      used.add(k);
      const A = AFF[k];
      let v = A.v ? A.v(it.lvl, rnd) : 1;
      if (A.onHit) v = '1d' + (it.lvl >= 15 ? 8 : it.lvl >= 9 ? 6 : 4);
      it.aff.push([k, v]);
    }
  }
  // gera um item aleatório (saque, baús, recompensas)
  function gen(lvl, o) {
    o = o || {};
    const rnd = () => G.RNG.f();
    lvl = clamp(Math.round(lvl), 1, 20);
    // base
    let cands = Object.values(IT()).filter((b) => ['arma', 'escudo', 'armadura', 'capacete', 'botas', 'acess'].includes(b.slot) && !b.uniq && !b.id.endsWith('_aprendiz') && b.id !== 'tomo_sombrio');
    if (o.slot) cands = cands.filter((b) => b.slot === o.slot);
    if (o.cls) { const c = G.D.CLASSES[o.cls]; cands = cands.filter((b) => b.slot === 'arma' ? c.weapons.includes(b.cat) || c.weapons.includes(b.kind) : b.slot === 'armadura' ? b.armor === 'roupa' || c.armor.includes(b.armor) : b.slot === 'escudo' ? c.armor.includes('escudo') : true); }
    if (!cands.length) cands = Object.values(IT()).filter((b) => b.slot === 'acess' && !b.uniq);
    const b = cands[Math.floor(rnd() * cands.length)];
    // raridade
    let rar = o.rarity;
    if (!rar) {
      const boost = o.boost || 0; // 0 normal, 1 baú bom, 2 chefe
      const W = { comum: Math.max(5, 60 - boost * 25), incomum: 28 + boost * 6, raro: 10 + boost * 10, epico: 2.4 + boost * 4 + lvl * 0.15 };
      rar = G.RNG.weighted(Object.keys(W), (k) => W[k]);
    }
    const it = make(b.id, { lvl, rar });
    it.rar = rar;
    rollAffixes(it, G.D.RARITY[rar].aff, rnd);
    return it;
  }
  function mods(it) {
    const b = base(it), M = {};
    const add = (k, v) => { if (Array.isArray(v)) M[k] = (M[k] || []).concat(v); else if (typeof v === 'object') M[k] = v; else M[k] = (M[k] || 0) + v; };
    if (b.mods) for (const k in b.mods) add(k, b.mods[k]);
    for (const [k, v] of it.aff || []) {
      const A = AFF[k]; if (!A) continue;
      if (A.resist) add('resist', [A.resist]);
      else if (A.onHit) M.onHitDice = { dice: v, type: A.onHit };
      else add(k, v);
    }
    // aprimoramento em armaduras: +3 de vida por nível de forja
    if (it.plus && b.slot !== 'arma') add('hp', 3 * it.plus);
    return M;
  }
  function armorCA(it) {
    const b = base(it); if (!b) return 0;
    const T = G.D.TIERS[it.tier || 0];
    let ca = b.ca || 0;
    if (b.tiered && (b.slot === 'armadura' || b.slot === 'escudo')) ca += b.slot === 'escudo' ? Math.floor(T.ca / 2) : T.ca;
    if (b.slot !== 'arma') ca += Math.floor((it.plus || 0) / 2);
    return ca;
  }
  const plusOf = (it) => (it ? it.plus || 0 : 0);
  const tierAtk = (it) => (it && base(it).tiered ? G.D.TIERS[it.tier || 0].atk : 0);
  function name(it) {
    const b = base(it);
    if (b.stack) return b.n;
    let n = b.n;
    if (b.tiered && it.tier) n += ' ' + G.D.TIERS[it.tier].n;
    if (!b.uniq && it.aff && it.aff.length) {
      const hit = it.aff.find(([k]) => k.startsWith('hit_'));
      const k = hit ? hit[0] : it.aff[0][0];
      n += ' ' + AFF[k].s;
    }
    if (it.plus) n += ' +' + it.plus;
    return n;
  }
  function color(it) { return G.D.RARITY[it.rar || 'comum'].c; }
  function lvlReq(it) { const b = base(it); if (b.stack) return 1; return Math.max(1, (b.lvlFix || it.lvl || 1) - 1); }
  function price(it) {
    const b = base(it);
    if (b.stack) return b.price;
    const T = G.D.TIERS[it.tier || 0];
    const p = (b.price || 5) * (b.tiered ? T.price : 1 + it.lvl * 0.15) * RMULT[it.rar || 'comum'] * (1 + 0.25 * (it.plus || 0)) + (it.aff ? it.aff.length * it.lvl * 3 : 0);
    return Math.round(p > 500 ? 500 * Math.pow(p / 500, 0.55) : p); // peça cara cresce devagar: uma armadura épica não paga o reino inteiro
  }
  const sellPrice = (it) => Math.max(1, Math.floor(price(it) * 0.4));
  // linhas para a dica (tooltip)
  function tipLines(it, c) {
    const b = base(it), L = [], chave = b.slot === 'tool' ? 'Ferramenta da jornada' : b.slot === 'quest' ? 'Item de missão' : null; // da história: não se equipa nem se vende
    L.push({ t: name(it), c: chave ? '#feae34' : b.stack ? '#f4ecd8' : color(it) });
    if (chave) L.push({ t: chave, c: '#8b8398' });
    else if (!b.stack) {
      L.push({ t: G.D.RARITY[it.rar].n + ' · ' + (b.slot === 'arma' ? ({ simples: 'Arma simples', marcial: 'Arma marcial', orbe: 'Foco arcano', tomo: 'Foco de pacto' }[b.cat] || 'Arma') : b.slot === 'armadura' ? ({ roupa: 'Roupa', leve: 'Armadura leve', media: 'Armadura média', pesada: 'Armadura pesada' }[b.armor]) : G.D.SLOT_N[b.slot === 'acess' ? 'acess1' : b.slot]) + ' · Nv ' + lvlReq(it), c: '#8b8398' });
      if (b.slot === 'arma') {
        const T = tierAtk(it), p = plusOf(it);
        L.push({ t: 'Dano: ' + b.dice + ' ' + G.D.DMG[b.type].n + (T + p ? ' (+' + (T + p) + ')' : '') + (b.twoH ? ' · duas mãos' : '') + (b.ranged ? ' · distância' : '') + (b.fina ? ' · fina' : '') + (b.magic ? ' · usa atributo de magia' : ''), c: '#f4ecd8' });
        if (T + Math.ceil(p / 2)) L.push({ t: '+' + (T + Math.ceil(p / 2)) + ' no acerto', c: '#f4ecd8' });
        if (b.focus) L.push({ t: 'Foco de magia', c: '#c9b896' });
      } else if (b.slot !== 'cons' && b.slot !== 'mat' && b.slot !== 'quest' && b.slot !== 'tool') {
        const ca = armorCA(it);
        if (b.slot === 'armadura') L.push({ t: b.armor === 'roupa' ? 'CA: 10 + DES' : 'CA: ' + (10 + ca) + (b.armor === 'leve' ? ' + DES' : b.armor === 'media' ? ' + DES (máx. 2)' : ''), c: '#f4ecd8' });
        else if (ca) L.push({ t: '+' + ca + ' CA', c: '#f4ecd8' });
        if (b.strReq) L.push({ t: 'Requer FOR ' + b.strReq + ' (senão −3 Velocidade)', c: '#c9b896' });
      }
      const M = mods(it);
      const shown = [];
      for (const k in M) {
        const v = M[k];
        if (k === 'resist') shown.push('Resiste a ' + v.map((t) => G.D.DMG[t].n).join(', '));
        else if (k === 'onHitDice') shown.push('+' + v.dice + ' de ' + G.D.DMG[v.type].n + ' por acerto');
        else if (k === 'typePct') for (const t in v) shown.push('+' + Math.round(v[t] * 100) + '% dano ' + G.D.DMG[t].n);
        else if (AFF[k] && AFF[k].t) shown.push(AFF[k].t(v));
        else if (k === 'spellAtk') shown.push('+' + v + ' acerto mágico');
        else if (k === 'dodge') shown.push(Math.round(v * 100) + '% de esquiva');
        else if (k === 'checkB') shown.push('+' + v + ' em testes');
        else if (k === 'sneakB') shown.push('Ataque Furtivo +' + v);
        else if (G.D.ATTR[k]) shown.push('+' + v + ' ' + G.D.ATTR[k].s);
      }
      for (const s of shown) L.push({ t: s, c: '#63c74d' });
      if (c) { const why = G.S.Char.canEquip(c, it); if (why) L.push({ t: why, c: '#e43b44' }); }
    }
    if (b.d) L.push({ t: b.d, c: '#c9b896' });
    if (!chave) L.push({ t: 'Valor: ' + fmtGold(sellPrice(it)) + ' ouro', c: '#feae34' });
    return L;
  }
  // ---------- forja ----------
  function upgradeCost(it) {
    const p = it.plus || 0;
    const gold = Math.round(((it.lvl || 1) * 10 + 30) * (p + 1) * (1 + RIX(it.rar) * 0.3));
    const mats = p === 0 ? [['minerio_ferro', 2]] : p === 1 ? [['minerio_ferro', 4]] : p === 2 ? [['mithril', 1], ['minerio_ferro', 2]] : p === 3 ? [['mithril', 2], ['fragmento_arcano', 1]] : [['escama_dragao', 1], ['fragmento_arcano', 2]];
    return { gold, mats, max: G.D.RARITY[it.rar].upg };
  }
  function canUpgrade(it) {
    const c = upgradeCost(it);
    if ((it.plus || 0) >= c.max) return 'Já está no limite (+' + c.max + ') para a raridade ' + G.D.RARITY[it.rar].n;
    if (G.st.gold < c.gold) return 'Ouro insuficiente';
    for (const [id, n] of c.mats) {
      if (id === 'escama_dragao' && Inv.count(id) < n && Inv.count('cristal_vazio') >= n) continue;
      if (Inv.count(id) < n) return 'Falta ' + IT()[id].n;
    }
    return null;
  }
  function upgrade(it) {
    if (canUpgrade(it)) return false;
    const c = upgradeCost(it);
    G.st.gold -= c.gold;
    for (const [id, n] of c.mats) Inv.remove(id === 'escama_dragao' && Inv.count(id) < n ? 'cristal_vazio' : id, n);
    it.plus = (it.plus || 0) + 1;
    return true;
  }
  return { AFF, valeAfixo, base, make, gen, mods, armorCA, plusOf, tierAtk, name, color, lvlReq, price, sellPrice, tipLines, upgradeCost, canUpgrade, upgrade, tierFor, rollAffixes };
})();
G.S.Items = Items;

// ---------------- inventário da party ----------------
const Inv = (() => {
  const st = () => G.st;
  function count(id) { let n = 0; for (const e of st().inv) if (e.id === id) n += e.n || 1; return n; }
  function add(id, n) {
    const b = G.D.ITEMS[id];
    if (!b) return;
    if (b.stack) { const e = st().inv.find((x) => x.id === id && x.n != null); if (e) e.n += n; else st().inv.push({ id, n }); }
    else for (let i = 0; i < n; i++) st().inv.push(Items.make(id, { lvl: G.st.hero.lvl }));
  }
  function addItem(it, notify) {
    const b = Items.base(it);
    if (b.stack) add(it.id, it.n || 1); else st().inv.push(it);
    if (notify) G.notify && G.notify('Recebeu: ' + Items.name(it) + (b.stack && it.n > 1 ? ' ×' + it.n : ''), b.stack ? '#f4ecd8' : Items.color(it), b.ic);
  }
  function giveNotify(id, n) {
    add(id, n);
    const b = G.D.ITEMS[id];
    G.notify && G.notify('Recebeu: ' + b.n + (n > 1 ? ' ×' + n : ''), b.slot === 'quest' || b.slot === 'tool' ? '#feae34' : '#f4ecd8', b.ic);
    if (b.slot === 'quest' || b.slot === 'tool') G.A.sfx('item');
    G.emit('item', id);
  }
  function remove(id, n) {
    n = n || 1;
    for (let i = st().inv.length - 1; i >= 0 && n > 0; i--) {
      const e = st().inv[i];
      if (e.id !== id) continue;
      if (e.n != null) { const k = Math.min(e.n, n); e.n -= k; n -= k; if (e.n <= 0) st().inv.splice(i, 1); }
      else { st().inv.splice(i, 1); n--; }
    }
  }
  function removeItem(it) { const i = st().inv.indexOf(it); if (i >= 0) st().inv.splice(i, 1); }
  function gold(n, notify) { st().gold = Math.max(0, st().gold + n); if (notify && n) { G.notify && G.notify((n > 0 ? '+' : '') + fmtGold(n) + ' ouro', '#feae34', 'coin'); if (n > 0) G.A.sfx('coin'); } }
  function list(filter) { return st().inv.filter((e) => !filter || filter(Items.base(e), e)); }
  // usa um consumível em um personagem (fora de combate). Devolve mensagem ou null se não serve.
  function useField(id, c) {
    const b = G.D.ITEMS[id], u = b.use;
    if (!u || b.battleOnly) return null;
    const S = G.S.Char.stats(c);
    if (u.recall) { const t = G.st.world.lastTown; if (!t) return null; remove(id, 1); G.emit('recall', t); return 'Você é envolvido por uma luz e volta para ' + (t.n || G.D.MAPS[t.map].name) + '.'; }
    if (u.healPctOut) { remove(id, 1); for (const m of G.S.Party.members()) if (!m.ko) { const s = G.S.Char.stats(m); m.hp = Math.min(s.maxHp, m.hp + Math.ceil(s.maxHp * u.healPctOut)); } return 'A party descansa e come.'; }
    if (u.revive) { if (!c.ko) return null; remove(id, 1); c.ko = false; c.hp = Math.max(1, Math.ceil(S.maxHp * u.revive)); return c.name + ' voltou a lutar!'; }
    if (c.ko) return null;
    let msg = null;
    if (u.heal || u.healPct) { if (c.hp >= S.maxHp && !u.resPct) return null; const h = u.heal ? rollDice(u.heal) : Math.ceil(S.maxHp * u.healPct); c.hp = Math.min(S.maxHp, c.hp + h); msg = c.name + ' recuperou ' + h + ' de vida.'; }
    if (u.res || u.resPct) { if (S.resKind !== 'mana') { if (!msg) return null; } else { const r = u.res || Math.ceil(S.maxRes * u.resPct); c.mp = Math.min(S.maxRes, c.mp + r); msg = (msg ? msg + ' ' : c.name + ' recuperou ') + r + ' de ' + G.D.RES[S.resId].n + '.'; } }
    if (u.cleanse) msg = msg || c.name + ' se sente melhor.';
    if (!msg) return null;
    remove(id, 1);
    return msg;
  }
  return { count, add, addItem, giveNotify, remove, removeItem, gold, list, useField };
})();
G.S.Inv = Inv;

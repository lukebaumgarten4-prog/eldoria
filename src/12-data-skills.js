// =====================================================================
//  ELDORIA · habilidades e árvores de habilidades das 12 classes
//  Cada habilidade: n (nome), ic (ícone), cat ('hab' técnica | 'mag' magia),
//  cost, tgt ('enemy','enemies','ally','allies','self','ko'), bonus (ação bônus),
//  cd (recarga em turnos), once (1x por batalha), d (descrição com [r1|r2|r3]),
//  fx(u, r) -> lista de efeitos interpretada pelo combate (25-sys-combat.js).
//  Passivas: passive:true, mods(u, r) -> bônus de atributos; hooks: gatilhos.
//  Árvore: 3 caminhos × 6 nós: [id, camada(1-5), rank máximo, pré-requisito]
// =====================================================================
{ // escopo próprio (os módulos são concatenados num só script)
G.D.SK = {};
G.D.TREES = {};
const K = (id, o) => { o.id = id; G.D.SK[id] = o; return o; };
// dados de truque (cantrip) que crescem nos níveis 5, 11 e 17
const cd = (u, die) => (1 + (u.lvl >= 5) + (u.lvl >= 11) + (u.lvl >= 17)) + 'd' + die;
// dados que crescem com o nível: base + 1 a cada 'every' níveis
const lv = (u, base, die, every) => (base + Math.floor(u.lvl / (every || 4))) + 'd' + die;
const TREE = (cls, paths) => { G.D.TREES[cls] = paths.map(([n, c, ic, nodes]) => ({ n, c, ic, nodes: nodes.map(([id, tier, max, req]) => ({ id, tier, max, req })) })); };

// ---------------- comuns ----------------
K('ataque_extra', { n: 'Ataque Extra', ic: 'swords', passive: true, d: 'Seu ataque básico golpeia duas vezes.', mods: () => ({ extraAtk: 1 }) });
K('ataque_extra2', { n: 'Ataque Extra Aprimorado', ic: 'swords', passive: true, d: 'Seu ataque básico golpeia três vezes.', mods: () => ({ extraAtk: 1 }) });

// =================== BÁRBARO ===================
K('b_furia', { n: 'Fúria', ic: 'rage', cat: 'hab', cost: 2, tgt: 'self', bonus: true, anim: 'rage', sfx: 'buff',
  d: 'Ação bônus. Entra em Fúria por 3 turnos: metade do dano físico recebido, +2 de dano corpo a corpo (+1 a cada 4 níveis). Não pode usar magias.',
  fx: (u) => [{ t: 'buff', st: 'furia', dur: 3 + (u.M.furiaDur || 0), val: 2 + Math.floor(u.lvl / 4) }] });
K('b_imprudente', { n: 'Ataque Imprudente', ic: 'axe', cat: 'hab', cost: 0, tgt: 'enemy', anim: 'heavy',
  d: 'Ataca com vantagem e +2 de dano, mas inimigos atacam você com vantagem até seu próximo turno.',
  fx: () => [{ t: 'atk', adv: 1, dmgB: 2 }, { t: 'self', fx: [{ t: 'status', st: 'exposto', dur: 1, val: 0, noSave: 1, advVs: 1 }] }] });
K('b_grito', { n: 'Grito de Guerra', ic: 'rage', cat: 'hab', cost: 2, tgt: 'enemies', anim: 'shout', sfx: 'debuff',
  d: 'Todos os inimigos fazem teste de SAB ou ficam Amedrontados por 2 turnos.',
  fx: () => [{ t: 'status', st: 'amedrontado', dur: 2, save: 'sab' }] });
K('b_critico_brutal', { n: 'Crítico Brutal', ic: 'skull', passive: true, d: 'Acertos críticos rolam 1 dado de arma extra (2 no nível 13, 3 no 17).', mods: (u) => ({ critDice: 1 + (u.lvl >= 13) + (u.lvl >= 17) }) });
// Caminho da Fúria
K('b_golpe_selvagem', { n: 'Golpe Selvagem', ic: 'axe', cat: 'hab', cost: 1, tgt: 'enemy', anim: 'heavy',
  d: 'Ataque corpo a corpo com [+1d6|+2d6|+3d6] de dano. Em Fúria, gera +1 de Fúria.',
  fx: (u, r) => [{ t: 'atk', plus: r + 'd6' }, { t: 'self', fx: [{ t: 'res', amt: u.has('furia') ? 1 : 0 }] }] });
K('b_frenesi', { n: 'Frenesi', ic: 'rage', passive: true, d: 'Em Fúria, [20%|35%|50%] de chance de atacar de novo após um ataque.',
  hooks: { afterAtk: (B, u, t, r) => { if (u.has('furia') && B.rng() < [0.2, 0.35, 0.5][r - 1] && t.hp > 0) B.extraAtk(u, t, 'Frenesi!'); } } });
K('b_sede', { n: 'Sede de Sangue', ic: 'blood', passive: true, d: 'Em Fúria, recupera [6%|12%] do dano corpo a corpo causado.', mods: (u, r) => ({ lifestealRage: [0.06, 0.12][r - 1] }) });
K('b_investida', { n: 'Investida Brutal', ic: 'haste', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'charge',
  d: 'Avança com +2 no acerto e [+1d8|+2d8|+3d8] de dano. O alvo testa FOR ou fica Caído.',
  fx: (u, r) => [{ t: 'atk', atkB: 2, plus: r + 'd8', onHit: [{ t: 'status', st: 'caido', dur: 1, save: 'for' }] }] });
K('b_incansavel', { n: 'Fúria Incansável', ic: 'heart', passive: true, d: 'A Fúria dura [+1|+2] turno(s). Em Fúria, ao cair a 0 de vida, fica com 1 ([1|2]x por batalha).',
  mods: (u, r) => ({ furiaDur: r, deathWardRage: r }) });
K('b_massacre', { n: 'Massacre', ic: 'sweep', cat: 'hab', cost: 3, tgt: 'enemies', anim: 'sweep', costAll: true,
  d: 'Golpeia TODOS os inimigos com dano de arma +2d6. Gasta toda a Fúria (mínimo 3); cada ponto acima de 3 soma +1d6.',
  fx: (u) => [{ t: 'atk', plus: (2 + Math.max(0, (u._spent || 3) - 3)) + 'd6' }] });
// Espírito Totêmico
K('b_urso', { n: 'Espírito do Urso', ic: 'bear', passive: true, d: 'Em Fúria: [+1 CA e +6 de vida|+1 CA e +12 de vida|+2 CA, +12 de vida e resistência a todo dano exceto psíquico].',
  mods: (u, r) => ({ hpRage: [6, 12, 12][r - 1], caRage: r === 3 ? 2 : 1, resistAllRage: r === 3 }) });
K('b_lobo', { n: 'Espírito do Lobo', ic: 'wolf', cat: 'hab', cost: 1, tgt: 'enemy', bonus: true, anim: 'shout', sfx: 'debuff',
  d: 'Ação bônus. Uiva para a presa: o alvo fica Exposto ([−2|−3|−4] CA) por 2 turnos.',
  fx: (u, r) => [{ t: 'status', st: 'exposto', dur: 2, val: r + 1, noSave: 1 }] });
K('b_aguia', { n: 'Espírito da Águia', ic: 'feather', passive: true, d: '[+2|+4] de Velocidade e começa as batalhas com +1 de Fúria.', mods: (u, r) => ({ vel: 2 * r, resStart: 1 }) });
K('b_vinculo', { n: 'Vínculo Ancestral', ic: 'aura', cat: 'hab', cost: 3, tgt: 'allies', anim: 'holy', sfx: 'heal',
  d: 'Os espíritos protegem a party: cura [1d8|2d8|3d8] e dá [+1|+2|+3] de CA por 3 turnos a todos os aliados.',
  fx: (u, r) => [{ t: 'heal', amt: r + 'd8' }, { t: 'buff', st: 'protegido', dur: 3, val: r }] });
K('b_guardioes', { n: 'Guardiões Espirituais', ic: 'fear', cat: 'hab', cost: 2, tgt: 'enemies', anim: 'dark', sfx: 'debuff',
  d: 'Espíritos ancestrais cercam os inimigos: teste de SAB ou ficam Enfraquecidos ([−25%|−40%] de dano) por 2 turnos.',
  fx: (u, r) => [{ t: 'status', st: 'enfraquecido', dur: 2, save: 'sab', val: [0.25, 0.4][r - 1] }] });
K('b_avatar', { n: 'Avatar Totêmico', ic: 'tree', passive: true, d: 'Em Fúria você regenera 5% da vida por turno e todos os aliados recuperam 1d6 de vida no início dos turnos deles.',
  hooks: { turnStart: (B, u) => { if (u.has('furia')) B.healUnit(u, u, Math.ceil(u.maxHp * 0.05), 'Avatar'); }, allyTurnStart: (B, u, a) => { if (u.has('furia') && a !== u) B.healUnit(u, a, rollDice('1d6'), 'Avatar'); } } });
// Arauto da Tempestade
K('b_aura_tempestade', { n: 'Aura da Tempestade', ic: 'bolt', passive: true, d: 'Em Fúria, no início do seu turno um raio atinge um inimigo aleatório: [1d6|2d6|3d6] elétrico.',
  hooks: { turnStart: (B, u, r) => { if (u.has('furia')) { const t = B.randFoe(u); if (t) B.applyFx(u, [t], [{ t: 'dmg', amt: r + 'd6', type: 'raio', auto: 1 }], { label: 'Aura da Tempestade', anim: 'bolt' }); } } } });
K('b_trovejante', { n: 'Golpe Trovejante', ic: 'thunder', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'thunder',
  d: 'Ataque com [+1d8|+2d8|+3d8] de trovão. [—|—|O alvo testa CON ou fica Atordoado.]',
  fx: (u, r) => [{ t: 'atk', plus: r + 'd8', plusType: 'trovao', onHit: r === 3 ? [{ t: 'status', st: 'atordoado', dur: 1, save: 'con' }] : [] }] });
K('b_pele_tempestade', { n: 'Pele de Tempestade', ic: 'shieldb', passive: true, d: 'Resistência a elétrico e trovão. Quem acerta você corpo a corpo sofre [1d6|2d6] elétrico.',
  mods: () => ({ resist: ['raio', 'trovao'] }), hooks: { onHurtMelee: (B, u, src, r) => { if (src && src.hp > 0) B.applyFx(u, [src], [{ t: 'dmg', amt: r + 'd6', type: 'raio', auto: 1 }], { label: 'Pele de Tempestade', anim: 'bolt', quiet: 1 }); } } });
K('b_furia_relampago', { n: 'Fúria do Relâmpago', ic: 'bolt', cat: 'hab', cost: 3, tgt: 'enemies', anim: 'bolt', sfx: 'bolt',
  d: 'Relâmpagos atingem todos os inimigos: [2d8|3d8|4d8] elétrico (DES reduz à metade). CD usa sua Constituição.',
  fx: (u, r) => [{ t: 'spell', dmg: (r + 1) + 'd8', type: 'raio', save: 'des', half: 1, dcAttr: 'con' }] });
K('b_olho_furacao', { n: 'Olho do Furacão', ic: 'thunder', passive: true, d: '[+10%|+20%] de dano elemental. Críticos geram +1 de Fúria.', mods: (u, r) => ({ elemPct: 0.1 * r, resOnCrit: 1 }) });
K('b_tempestade', { n: 'Tempestade Encarnada', ic: 'bolt', cat: 'hab', cost: 4, tgt: 'self', anim: 'bolt', sfx: 'bolt', bonus: true,
  d: 'Ação bônus. Por 3 turnos você é a tempestade: imune a elétrico e trovão, e cada ataque seu lança 2d8 elétrico em outro inimigo.',
  fx: () => [{ t: 'buff', st: 'aura', dur: 3, kind: 'tempestade' }] });
TREE('barbaro', [
  ['Caminho da Fúria', '#e43b44', 'rage', [['b_golpe_selvagem', 1, 3], ['b_frenesi', 2, 3, 'b_golpe_selvagem'], ['b_sede', 2, 2, 'b_golpe_selvagem'], ['b_investida', 3, 3, ['b_frenesi', 'b_sede']], ['b_incansavel', 4, 2, 'b_investida'], ['b_massacre', 5, 1, 'b_incansavel']]],
  ['Espírito Totêmico', '#63c74d', 'bear', [['b_urso', 1, 3], ['b_lobo', 2, 3, 'b_urso'], ['b_aguia', 2, 2, 'b_urso'], ['b_vinculo', 3, 3, ['b_lobo', 'b_aguia']], ['b_guardioes', 4, 2, 'b_vinculo'], ['b_avatar', 5, 1, 'b_guardioes']]],
  ['Arauto da Tempestade', '#5fb4e8', 'bolt', [['b_aura_tempestade', 1, 3], ['b_trovejante', 2, 3, 'b_aura_tempestade'], ['b_pele_tempestade', 2, 2, 'b_aura_tempestade'], ['b_furia_relampago', 3, 3, ['b_trovejante', 'b_pele_tempestade']], ['b_olho_furacao', 4, 2, 'b_furia_relampago'], ['b_tempestade', 5, 1, 'b_olho_furacao']]],
]);

// =================== BARDO ===================
K('bd_zombaria', { n: 'Zombaria Viciosa', ic: 'psychic', cat: 'mag', cost: 0, tgt: 'enemy', anim: 'psychic', sfx: 'magic',
  d: 'Truque. Insulto mágico: o alvo testa SAB ou sofre dano psíquico (cresce com o nível) e fica Zombado (desvantagem no próximo ataque).',
  fx: (u) => [{ t: 'spell', dmg: cd(u, 4), plus: u.rank('bd_palavras') ? u.rank('bd_palavras') + 'd4' : null, type: 'psiquico', save: 'sab', onFail: [{ t: 'status', st: 'zombado', dur: 1, noSave: 1 }].concat(u.rank('bd_palavras') >= 3 ? [{ t: 'status', st: 'exposto', dur: 2, val: 1, noSave: 1 }] : []) }] });
K('bd_inspiracao', { n: 'Inspiração de Bardo', ic: 'note', cat: 'mag', cost: 2, tgt: 'ally', bonus: true, anim: 'note', sfx: 'buff',
  d: 'Ação bônus. Um aliado fica Inspirado por 3 turnos: soma um dado (d6, d8 no nível 5, d10 no 10, d12 no 15) aos ataques e testes.',
  fx: (u) => [{ t: 'buff', st: 'inspirado', dur: 3, pow: '1d' + (u.lvl >= 15 ? 12 : u.lvl >= 10 ? 10 : u.lvl >= 5 ? 8 : 6), val: u.rank('bd_inspiracao_combate') || 0 }] });
K('bd_cura', { n: 'Palavra Curativa', ic: 'heal', cat: 'mag', cost: 3, tgt: 'ally', bonus: true, anim: 'heal', sfx: 'heal',
  d: 'Ação bônus. Cura um aliado em 1d8 + Carisma (+1d8 a cada 4 níveis).', fx: (u) => [{ t: 'heal', amt: lv(u, 1, 8), mod: 1 }] });
K('bd_sono', { n: 'Sono', ic: 'sleep', cat: 'mag', cost: 4, tgt: 'enemies', anim: 'sleep', sfx: 'magic',
  d: 'Todos os inimigos testam SAB ou ficam Adormecidos por 2 turnos (acordam ao sofrer dano).', fx: () => [{ t: 'status', st: 'adormecido', dur: 2, save: 'sab' }] });
K('bd_cancao_descanso', { n: 'Canção do Descanso', ic: 'note', cat: 'mag', cost: 5, tgt: 'allies', anim: 'heal', sfx: 'heal',
  d: 'Cura todos os aliados em 2d6 + Carisma (+1d6 a cada 4 níveis).', fx: (u) => [{ t: 'heal', amt: lv(u, 2, 6), mod: 1 }] });
K('bd_contramagia', { n: 'Sussurros Dissonantes', ic: 'psychic', cat: 'mag', cost: 4, tgt: 'enemy', anim: 'psychic', sfx: 'dark',
  d: 'O alvo testa SAB: falha sofre 3d6 psíquico (+1d6 a cada 4 níveis) e fica Amedrontado por 2 turnos; sucesso sofre metade.',
  fx: (u) => [{ t: 'spell', dmg: lv(u, 3, 6), type: 'psiquico', save: 'sab', half: 1, onFail: [{ t: 'status', st: 'amedrontado', dur: 2, noSave: 1 }] }] });
// Conhecimento
K('bd_palavras', { n: 'Palavras Cortantes', ic: 'psychic', passive: true, d: 'Zombaria Viciosa causa [+1d4|+2d4|+3d4] de dano. [—|—|Também deixa o alvo Exposto (−1 CA).]' });
K('bd_segredos', { n: 'Segredos Mágicos: Onda Trovejante', ic: 'thunder', cat: 'mag', cost: 4, tgt: 'enemies', anim: 'thunder', sfx: 'bolt',
  d: 'Todos os inimigos testam CON: [2d8|3d8|4d8] de trovão (metade no sucesso).', fx: (u, r) => [{ t: 'spell', dmg: (r + 1) + 'd8', type: 'trovao', save: 'con', half: 1 }] });
K('bd_pericia', { n: 'Perícia', ic: 'book', passive: true, d: '[+2|+4] em todos os testes fora de combate e [5%|10%] de desconto nas lojas.', mods: (u, r) => ({ checkB: 2 * r, discount: 0.05 * r }) });
K('bd_mente', { n: 'Mente Afiada', ic: 'psychic', passive: true, d: '[+1|+1|+2] na CD das magias e [+10%|+15%|+20%] de dano mágico.', mods: (u, r) => ({ dc: r === 3 ? 2 : 1, spellPct: [0.1, 0.15, 0.2][r - 1] }) });
K('bd_contramagica', { n: 'Contramágica Superior', ic: 'silence', cat: 'mag', cost: 3, tgt: 'enemy', anim: 'magic', sfx: 'debuff',
  d: 'Remove todos os efeitos positivos do alvo, que testa SAB ou fica Silenciado por [1|2] turno(s).', fx: (u, r) => [{ t: 'dispel' }, { t: 'status', st: 'silenciado', dur: r, save: 'sab' }] });
K('bd_atordoar', { n: 'Palavra de Poder: Atordoar', ic: 'stun', cat: 'mag', cost: 6, tgt: 'enemy', anim: 'psychic', sfx: 'dark', cdT: 3,
  d: 'O alvo testa CON ou fica Atordoado por 2 turnos. Recarga de 3 turnos.', fx: () => [{ t: 'status', st: 'atordoado', dur: 2, save: 'con' }] });
// Bravura
K('bd_inspiracao_combate', { n: 'Inspiração de Combate', ic: 'note', passive: true, d: 'Sua Inspiração também dá [+1|+2|+3] de dano[—|—| e +1 de CA].' });
K('bd_golpe_musical', { n: 'Golpe Musical', ic: 'sword', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'slash',
  d: 'Ataque com arma + [1d8|2d8|3d8] de trovão.', fx: (u, r) => [{ t: 'atk', plus: r + 'd8', plusType: 'trovao' }] });
K('bd_treino', { n: 'Treino Marcial', ic: 'shield', passive: true, d: '[+1|+2] de CA e uso de armaduras médias[| e escudos].', mods: (u, r) => ({ ca: r, profArmor: r >= 2 ? ['media', 'escudo'] : ['media'] }) });
K('bd_ataque_extra', { n: 'Ataque Extra Bárdico', ic: 'swords', passive: true, d: 'Ataque básico golpeia duas vezes. [—|+2 de dano.|+2 de dano e crítico em 19-20.]', mods: (u, r) => ({ extraAtk: 1, dmg: r >= 2 ? 2 : 0, critR: r >= 3 ? 1 : 0 }) });
K('bd_grito_batalha', { n: 'Grito de Batalha', ic: 'flag', cat: 'mag', cost: 4, tgt: 'allies', anim: 'note', sfx: 'buff',
  d: 'Todos os aliados ficam Fortalecidos ([+2|+3] no acerto e no dano) por 3 turnos.', fx: (u, r) => [{ t: 'buff', st: 'fortalecido', dur: 3, val: r + 1 }] });
K('bd_lenda', { n: 'Lenda Viva', ic: 'star', passive: true, d: 'Toda batalha começa com a party Inspirada (d6) por 2 turnos. Seus dados de Inspiração dobram.',
  mods: () => ({ inspDouble: 1 }), hooks: { battleStart: (B, u) => { for (const a of B.allies(u)) B.addStatus(u, a, { id: 'inspirado', dur: 2, pow: '1d6' }); } } });
// Harmonia
K('bd_melodia', { n: 'Melodia Restauradora', ic: 'heal', passive: true, d: 'Suas curas ficam [15%|30%|45%] mais fortes.', mods: (u, r) => ({ healPct: 0.15 * r }) });
K('bd_encantar', { n: 'Encantar', ic: 'charm', cat: 'mag', cost: 5, tgt: 'enemy', anim: 'charm', sfx: 'magic',
  d: 'O alvo testa SAB ou fica Encantado por [1|2|2] turno(s), lutando ao seu lado. [—|—|CD +2.] Não afeta chefes.',
  fx: (u, r) => [{ t: 'status', st: 'encantado', dur: r >= 2 ? 2 : 1, save: 'sab', dcB: r >= 3 ? 2 : 0, noBoss: 1 }] });
K('bd_refrao', { n: 'Refrão Protetor', ic: 'shieldb', cat: 'mag', cost: 4, tgt: 'allies', anim: 'holy', sfx: 'buff',
  d: 'Todos os aliados ganham uma Barreira de [1d8|2d8] + Carisma.', fx: (u, r) => [{ t: 'barrier', amt: r + 'd8', mod: 1 }] });
K('bd_renovacao', { n: 'Canção da Renovação', ic: 'regen', cat: 'mag', cost: 5, tgt: 'allies', anim: 'heal', sfx: 'heal',
  d: 'Todos os aliados ficam Regenerando ([1d6|1d8|1d10] + Carisma por turno) por 3 turnos.', fx: (u, r) => [{ t: 'buff', st: 'regenerando', dur: 3, pow: '1d' + [6, 8, 10][r - 1], val: u.mod(u.castAttr) }] });
K('bd_balada', { n: 'Balada da Ressurreição', ic: 'heart', cat: 'mag', cost: 6, tgt: 'ko', anim: 'holy', sfx: 'holy',
  d: 'Revive um aliado caído com [30%|60%] da vida.', fx: (u, r) => [{ t: 'revive', pct: 0.3 * r }] });
K('bd_sinfonia', { n: 'Sinfonia Celestial', ic: 'star', cat: 'mag', cost: 8, tgt: 'allies', anim: 'holy', sfx: 'holy', once: true,
  d: '1x por batalha. Cura todos os aliados em 4d8 + Carisma, remove todos os efeitos negativos e os Abençoa por 3 turnos.',
  fx: () => [{ t: 'heal', amt: '4d8', mod: 1 }, { t: 'cleanse', n: 99 }, { t: 'buff', st: 'abencoado', dur: 3, pow: '1d4' }] });
TREE('bardo', [
  ['Colégio do Conhecimento', '#5fb4e8', 'book', [['bd_palavras', 1, 3], ['bd_segredos', 2, 3, 'bd_palavras'], ['bd_pericia', 2, 2, 'bd_palavras'], ['bd_mente', 3, 3, ['bd_segredos', 'bd_pericia']], ['bd_contramagica', 4, 2, 'bd_mente'], ['bd_atordoar', 5, 1, 'bd_contramagica']]],
  ['Colégio da Bravura', '#e43b44', 'sword', [['bd_inspiracao_combate', 1, 3], ['bd_golpe_musical', 2, 3, 'bd_inspiracao_combate'], ['bd_treino', 2, 2, 'bd_inspiracao_combate'], ['bd_ataque_extra', 3, 3, ['bd_golpe_musical', 'bd_treino']], ['bd_grito_batalha', 4, 2, 'bd_ataque_extra'], ['bd_lenda', 5, 1, 'bd_grito_batalha']]],
  ['Colégio da Harmonia', '#63c74d', 'heal', [['bd_melodia', 1, 3], ['bd_encantar', 2, 3, 'bd_melodia'], ['bd_refrao', 2, 2, 'bd_melodia'], ['bd_renovacao', 3, 3, ['bd_encantar', 'bd_refrao']], ['bd_balada', 4, 2, 'bd_renovacao'], ['bd_sinfonia', 5, 1, 'bd_balada']]],
]);

// =================== CLÉRIGO ===================
K('c_chama', { n: 'Chama Sagrada', ic: 'radiant', cat: 'mag', cost: 0, tgt: 'enemy', anim: 'radiant', sfx: 'holy',
  d: 'Truque. O alvo testa DES ou sofre dano radiante (cresce com o nível). Mortos-vivos sofrem o dobro.',
  fx: (u) => { const r = u.rank('c_labareda'); return [{ t: 'spell', dmg: cd(u, 8), plus: r ? '1d' + [4, 6, 8][r - 1] : null, type: 'radiante', save: 'des', onFail: r >= 3 ? [{ t: 'status', st: 'cego', dur: 1, noSave: 1, chance: 0.5 }] : [] }]; } });
K('c_curar', { n: 'Curar Ferimentos', ic: 'heal', cat: 'mag', cost: 3, tgt: 'ally', anim: 'heal', sfx: 'heal',
  d: 'Cura um aliado em 1d8 + Sabedoria (+1d8 a cada 4 níveis).', fx: (u) => [{ t: 'heal', amt: lv(u, 1, 8), mod: 1 }] });
K('c_bencao', { n: 'Bênção', ic: 'bless', cat: 'mag', cost: 3, tgt: 'allies', anim: 'holy', sfx: 'buff',
  d: 'Todos os aliados ficam Abençoados por 3 turnos: +1d4 nos ataques e testes de resistência.', fx: () => [{ t: 'buff', st: 'abencoado', dur: 3, pow: '1d4' }] });
K('c_arma_espiritual', { n: 'Arma Espiritual', ic: 'mace', cat: 'mag', cost: 4, tgt: 'self', bonus: true, anim: 'holy', sfx: 'magic',
  d: 'Ação bônus. Uma maça espectral ataca um inimigo no início de cada turno seu por 3 turnos: 1d8 + Sabedoria de força (+1d8 a cada 4 níveis).',
  fx: (u) => [{ t: 'buff', st: 'aura', dur: 3, kind: 'arma_espiritual', pow: lv(u, 1, 8), val: u.mod('sab') }] });
K('c_canalizar', { n: 'Canalizar Divindade', ic: 'radiant', cat: 'mag', cost: 4, tgt: 'enemies', anim: 'radiant', sfx: 'holy',
  d: 'Luz sagrada atinge todos os inimigos: 2d8 radiante (+1d8 a cada 4 níveis), SAB reduz à metade. Mortos-vivos e corrompidos que falham ficam Amedrontados.',
  fx: (u) => [{ t: 'spell', dmg: lv(u, 2, 8), type: 'radiante', save: 'sab', half: 1, onFail: [{ t: 'status', st: 'amedrontado', dur: 2, noSave: 1, onlyTag: ['morto', 'corrompido'] }] }] });
K('c_reviver', { n: 'Reviver', ic: 'heart', cat: 'mag', cost: 8, tgt: 'ko', anim: 'holy', sfx: 'holy', d: 'Revive um aliado caído com 50% da vida.', fx: () => [{ t: 'revive', pct: 0.5 }] });
// Vida
K('c_discipulo', { n: 'Discípulo da Vida', ic: 'heal', passive: true, d: 'Suas curas recuperam [+3|+6|+9] de vida a mais.', mods: (u, r) => ({ healFlat: 3 * r }) });
K('c_cura_massa', { n: 'Cura em Massa', ic: 'heal', cat: 'mag', cost: 6, tgt: 'allies', anim: 'heal', sfx: 'heal',
  d: 'Cura todos os aliados em [1d8|2d8|3d8] + Sabedoria.', fx: (u, r) => [{ t: 'heal', amt: r + 'd8', mod: 1 }] });
K('c_bencao_curandeiro', { n: 'Bênção do Curandeiro', ic: 'heart', passive: true, d: 'Ao curar outro aliado, você recupera [25%|50%] da cura.', mods: (u, r) => ({ selfHealPct: 0.25 * r }) });
K('c_restauracao', { n: 'Restauração', ic: 'regen', cat: 'mag', cost: 3, tgt: 'ally', anim: 'holy', sfx: 'heal',
  d: 'Remove [1|2|todos os] efeito(s) negativo(s) e cura 2d8. [—|—|Vira ação bônus.]', bonusAt: 3,
  fx: (u, r) => [{ t: 'cleanse', n: r >= 3 ? 99 : r }, { t: 'heal', amt: '2d8' }] });
K('c_preservar', { n: 'Preservar a Vida', ic: 'heart', cat: 'mag', cost: 6, tgt: 'allies', anim: 'holy', sfx: 'holy', once: true,
  d: '1x por batalha. Aliados abaixo da metade da vida voltam à metade. [—|Todos ainda curam 2d8.]',
  fx: (u, r) => [{ t: 'fn', f: (B, src, t) => { if (t.hp < t.maxHp / 2) B.healUnit(src, t, Math.ceil(t.maxHp / 2 - t.hp), 'Preservar'); } }].concat(r >= 2 ? [{ t: 'heal', amt: '2d8' }] : []) });
K('c_cura_suprema', { n: 'Cura Suprema', ic: 'star', passive: true, d: 'Todos os dados das suas curas rolam o valor máximo.', mods: () => ({ healMax: 1 }) });
// Guerra
K('c_sacerdote', { n: 'Sacerdote da Guerra', ic: 'mace', cat: 'hab', cost: 1, tgt: 'enemy', anim: 'radiant',
  d: 'Ataque com arma + [1d8|2d8|3d8] radiante.', fx: (u, r) => [{ t: 'atk', plus: r + 'd8', plusType: 'radiante' }] });
K('c_golpe_guiado', { n: 'Golpe Guiado', ic: 'target', passive: true, d: '[+1|+2|+3] no acerto com armas e magias.', mods: (u, r) => ({ atk: r, spellAtk: r }) });
K('c_protecao_fe', { n: 'Proteção da Fé', ic: 'shield', passive: true, d: '[+1|+2] de CA e [+5|+10] de vida.', mods: (u, r) => ({ ca: r, hp: 5 * r }) });
K('c_furia_divina', { n: 'Fúria Divina', ic: 'radiant', passive: true, d: 'Seus acertos com armas causam [+1d4|+1d6|+1d8] radiante.', mods: (u, r) => ({ onHitDice: { dice: '1d' + [4, 6, 8][r - 1], type: 'radiante' } }) });
K('c_avatar_batalha', { n: 'Avatar da Batalha', ic: 'radiant', cat: 'mag', cost: 5, tgt: 'self', bonus: true, anim: 'holy', sfx: 'holy',
  d: 'Ação bônus. Por 3 turnos: resistência a dano físico e um ataque extra[| que também causa 1d8 radiante].', fx: (u, r) => [{ t: 'buff', st: 'avatar', dur: 3, val: r }] });
K('c_golpe_deuses', { n: 'Golpe dos Deuses', ic: 'mace', cat: 'hab', cost: 6, tgt: 'enemy', anim: 'radiant', sfx: 'holy',
  d: 'Dois ataques com arma, cada um com +3d8 radiante e crítico em 18-20.', fx: () => [{ t: 'atk', plus: '3d8', plusType: 'radiante', critR: 2, hits: 2 }] });
// Luz
K('c_labareda', { n: 'Labareda Radiante', ic: 'radiant', passive: true, d: 'Chama Sagrada causa [+1d4|+1d6|+1d8]. [—|—|50% de chance de Cegar o alvo.]' });
K('c_raio_guia', { n: 'Raio Guia', ic: 'radiant', cat: 'mag', cost: 3, tgt: 'enemy', anim: 'radiant', sfx: 'holy',
  d: 'Ataque mágico: [4d6|5d6|6d6] radiante. O próximo ataque contra o alvo tem vantagem.', fx: (u, r) => [{ t: 'spell', dmg: (r + 3) + 'd6', type: 'radiante', onHit: [{ t: 'status', st: 'iluminado', dur: 2, noSave: 1 }] }] });
K('c_clarao', { n: 'Clarão Protetor', ic: 'blind', cat: 'mag', cost: 4, tgt: 'enemies', anim: 'radiant', sfx: 'holy',
  d: 'Todos os inimigos testam CON ou ficam Cegos por [1|2] turno(s).', fx: (u, r) => [{ t: 'status', st: 'cego', dur: r, save: 'con' }] });
K('c_espiritos', { n: 'Espíritos Guardiões', ic: 'aura', cat: 'mag', cost: 5, tgt: 'self', anim: 'holy', sfx: 'holy',
  d: 'Por 3 turnos, no início do seu turno todos os inimigos sofrem [2d6|3d6|3d8] radiante (SAB reduz à metade).',
  fx: (u, r) => [{ t: 'buff', st: 'aura', dur: 3, kind: 'espiritos', pow: ['2d6', '3d6', '3d8'][r - 1] }] });
K('c_coluna', { n: 'Coluna de Chamas', ic: 'fire', cat: 'mag', cost: 6, tgt: 'enemy', anim: 'fire', sfx: 'fire',
  d: 'Coluna de fogo sagrado: o alvo testa DES contra [4d6|5d6] fogo + [4d6|5d6] radiante (metade no sucesso).',
  fx: (u, r) => [{ t: 'spell', dmg: (r + 3) + 'd6', type: 'fogo', save: 'des', half: 1, plus: (r + 3) + 'd6', plusType: 'radiante' }] });
K('c_coroa_luz', { n: 'Coroa de Luz', ic: 'radiant', passive: true, d: 'Seu dano radiante ignora resistências e fica 30% mais forte.', mods: () => ({ typePct: { radiante: 0.3 }, pierceType: ['radiante'] }) });
TREE('clerigo', [
  ['Domínio da Vida', '#63c74d', 'heal', [['c_discipulo', 1, 3], ['c_cura_massa', 2, 3, 'c_discipulo'], ['c_bencao_curandeiro', 2, 2, 'c_discipulo'], ['c_restauracao', 3, 3, ['c_cura_massa', 'c_bencao_curandeiro']], ['c_preservar', 4, 2, 'c_restauracao'], ['c_cura_suprema', 5, 1, 'c_preservar']]],
  ['Domínio da Guerra', '#e43b44', 'mace', [['c_sacerdote', 1, 3], ['c_golpe_guiado', 2, 3, 'c_sacerdote'], ['c_protecao_fe', 2, 2, 'c_sacerdote'], ['c_furia_divina', 3, 3, ['c_golpe_guiado', 'c_protecao_fe']], ['c_avatar_batalha', 4, 2, 'c_furia_divina'], ['c_golpe_deuses', 5, 1, 'c_avatar_batalha']]],
  ['Domínio da Luz', '#fee761', 'radiant', [['c_labareda', 1, 3], ['c_raio_guia', 2, 3, 'c_labareda'], ['c_clarao', 2, 2, 'c_labareda'], ['c_espiritos', 3, 3, ['c_raio_guia', 'c_clarao']], ['c_coluna', 4, 2, 'c_espiritos'], ['c_coroa_luz', 5, 1, 'c_coluna']]],
]);

// =================== DRUIDA ===================
K('d_chicote', { n: 'Chicote de Espinhos', ic: 'thorns', cat: 'mag', cost: 0, tgt: 'enemy', anim: 'thorns', sfx: 'slash',
  d: 'Truque. Ataque mágico com espinhos: dano perfurante + Sabedoria (cresce com o nível).', fx: (u) => [{ t: 'spell', dmg: cd(u, 6) + '+' + Math.max(0, u.mod('sab')), type: 'perfurante' }] });
K('d_constricao', { n: 'Constrição', ic: 'root', cat: 'mag', cost: 3, tgt: 'enemies', anim: 'root', sfx: 'magic',
  d: 'Raízes prendem os inimigos: teste de FOR ou ficam Contidos por 2 turnos.',
  fx: (u) => { const r = u.rank('d_raizes'); return [{ t: 'status', st: 'contido', dur: 2, save: 'for', dcB: r, pow: r ? r + 'd6' : null }]; } });
K('d_curar', { n: 'Curar Ferimentos', ic: 'heal', cat: 'mag', cost: 3, tgt: 'ally', anim: 'heal', sfx: 'heal',
  d: 'Cura um aliado em 1d8 + Sabedoria (+1d8 a cada 4 níveis).', fx: (u) => [{ t: 'heal', amt: lv(u, 1, 8), mod: 1 }] });
K('d_forma', { n: 'Forma Selvagem', ic: 'paw', cat: 'hab', cost: 3, tgt: 'self', bonus: true, anim: 'transform', sfx: 'buff',
  d: 'Ação bônus. Vira uma fera por 4 turnos: ganha Barreira (8 + 3×nível) e seu ataque vira Mordida (2d6 + SAB, +1d6 a cada 5 níveis). Sem magias (exceto Círculo da Lua).',
  costFn: (u) => (u.rank('d_forma_combate') ? 2 : 3),
  fx: (u) => { const r = u.rank('d_forma_combate'); const big = u.rank('d_forma_elemental'); const amt = Math.round((8 + 3 * u.lvl) * (1 + 0.2 * r) * (big ? 2 : 1)); return [{ t: 'buff', st: 'forma', dur: 4, val: amt, kind: big ? 'elemental' : u.rank('d_garras') ? 'urso' : 'lobo' }, { t: 'barrier', amt: '' + amt, silent: 1 }]; } });
K('d_relampago', { n: 'Convocar Relâmpago', ic: 'bolt', cat: 'mag', cost: 5, tgt: 'enemy', anim: 'bolt', sfx: 'bolt',
  d: 'Um raio cai do céu: o alvo testa DES contra 3d10 elétrico (metade no sucesso). Com Tempestade de Raios atinge mais alvos.',
  fx: (u) => { const r = u.rank('d_tempestade_raios'); return [{ t: 'spell', dmg: '3d10', type: 'raio', save: 'des', half: 1 }].concat(r ? [{ t: 'random', n: r, other: 1, fx: [{ t: 'spell', dmg: '3d10', type: 'raio', save: 'des', half: 1 }] }] : []); } });
K('d_muralha', { n: 'Muralha de Espinhos', ic: 'thorns', cat: 'mag', cost: 7, tgt: 'enemies', anim: 'thorns', sfx: 'slash',
  d: 'Todos os inimigos testam DES contra 5d8 perfurante (metade no sucesso); quem falha fica Contido.', fx: () => [{ t: 'spell', dmg: '5d8', type: 'perfurante', save: 'des', half: 1, onFail: [{ t: 'status', st: 'contido', dur: 1, noSave: 1 }] }] });
// Lua
K('d_forma_combate', { n: 'Forma de Combate', ic: 'paw', passive: true, d: 'Forma Selvagem custa 1 a menos e dá [+20%|+40%|+60%] de Barreira. Você pode conjurar magias em forma de fera.', mods: () => ({ castInForm: 1 }) });
K('d_garras', { n: 'Garras Primais', ic: 'claw', passive: true, d: 'Em forma de fera seus ataques causam [+1d6|+2d6|+3d6] e você vira um Urso (+2 CA).', mods: (u, r) => ({ formDice: r + 'd6' }) });
K('d_casca', { n: 'Pele de Casca', ic: 'stoneskin', passive: true, d: 'Em forma de fera, [−15%|resistência a todo] dano físico.', mods: (u, r) => ({ formDR: r === 1 ? 0.15 : 0.5 }) });
K('d_investida', { n: 'Investida Feral', ic: 'claw', cat: 'hab', cost: 2, tgt: 'enemies', anim: 'claw', reqSt: 'forma',
  d: 'Só em forma de fera. Ataca todos os inimigos com [80%|100%|120%] do dano da Mordida.', fx: (u, r) => [{ t: 'atk', mult: [0.8, 1, 1.2][r - 1] }] });
K('d_cura_lunar', { n: 'Cura Lunar', ic: 'moon', cat: 'mag', cost: 2, tgt: 'self', bonus: true, anim: 'heal', sfx: 'heal', reqSt: 'forma',
  d: 'Ação bônus, só em forma de fera. Cura [3d8|5d8] e restaura a Barreira da forma.', fx: (u, r) => [{ t: 'heal', amt: (r === 1 ? 3 : 5) + 'd8' }, { t: 'fn', f: (B, s) => { const f = s.getSt('forma'); if (f) B.addBarrier(s, f.val, true); } }] });
K('d_forma_elemental', { n: 'Forma Elemental', ic: 'stoneskin', passive: true, d: 'Forma Selvagem vira um Elemental da Terra: Barreira dobrada, +3d8 contundente nos ataques e imunidade a veneno.', mods: () => ({}) });
// Terra
K('d_raizes', { n: 'Raízes Profundas', ic: 'root', passive: true, d: 'Constrição tem CD [+1|+2|+3] e causa [1d6|2d6|3d6] por turno a quem estiver Contido.' });
K('d_granizo', { n: 'Granizo Cortante', ic: 'ice', cat: 'mag', cost: 4, tgt: 'enemies', anim: 'ice', sfx: 'ice',
  d: 'Todos os inimigos testam DES contra [2d8|3d8|4d8] frio (metade no sucesso).', fx: (u, r) => [{ t: 'spell', dmg: (r + 1) + 'd8', type: 'frio', save: 'des', half: 1 }] });
K('d_pele_pedra', { n: 'Pele de Pedra', ic: 'stoneskin', cat: 'mag', cost: 4, tgt: 'ally', anim: 'buff', sfx: 'buff',
  d: 'Um aliado fica com Pele de Pedra (resistência a dano físico) por [2|3] turnos.', fx: (u, r) => [{ t: 'buff', st: 'resistente', dur: r + 1 }] });
K('d_terremoto', { n: 'Terremoto', ic: 'blunt', cat: 'mag', cost: 6, tgt: 'enemies', anim: 'quake', sfx: 'push',
  d: 'Todos os inimigos testam DES contra [3d8|4d8|5d8] contundente; quem falha fica Caído.', fx: (u, r) => [{ t: 'spell', dmg: (r + 2) + 'd8', type: 'contundente', save: 'des', half: 1, onFail: [{ t: 'status', st: 'caido', dur: 1, noSave: 1 }] }] });
K('d_tempestade_raios', { n: 'Tempestade de Raios', ic: 'bolt', passive: true, d: 'Convocar Relâmpago atinge [+1|+2] inimigo(s) extra.' });
K('d_ira', { n: 'Ira da Natureza', ic: 'tree', cat: 'mag', cost: 10, tgt: 'enemies', anim: 'thorns', sfx: 'bolt',
  d: 'A floresta inteira ataca: todos os inimigos testam DES contra 8d8 (metade no sucesso); quem falha fica Contido por 2 turnos.',
  fx: () => [{ t: 'spell', dmg: '4d8', plus: '4d8', plusType: 'raio', type: 'perfurante', save: 'des', half: 1, onFail: [{ t: 'status', st: 'contido', dur: 2, noSave: 1 }] }] });
// Primavera
K('d_seiva', { n: 'Bênção da Seiva', ic: 'leaf', passive: true, d: 'Suas curas recuperam [+1d4|+1d6|+1d8] e deixam o alvo Regenerando por 1 turno.', mods: (u, r) => ({ healDice: '1d' + [4, 6, 8][r - 1], healRegen: 1 }) });
K('d_bom_fruto', { n: 'Bom-Fruto', ic: 'herb', cat: 'mag', cost: 4, tgt: 'allies', anim: 'heal', sfx: 'heal',
  d: 'Frutos mágicos curam todos os aliados em [1d6|2d6|3d6] + Sabedoria.', fx: (u, r) => [{ t: 'heal', amt: r + 'd6', mod: 1 }] });
K('d_casca_arvore', { n: 'Casca de Árvore', ic: 'tree', cat: 'mag', cost: 2, tgt: 'ally', bonus: true, anim: 'buff', sfx: 'buff',
  d: 'Ação bônus. Um aliado fica Protegido ([+3|+4] de CA) por 3 turnos.', fx: (u, r) => [{ t: 'buff', st: 'protegido', dur: 3, val: r + 2 }] });
K('d_crescimento', { n: 'Crescimento Regenerativo', ic: 'regen', cat: 'mag', cost: 3, tgt: 'ally', anim: 'heal', sfx: 'heal',
  d: 'Um aliado fica Regenerando ([2d6|3d6|4d6] por turno) por 3 turnos.', fx: (u, r) => [{ t: 'buff', st: 'regenerando', dur: 3, pow: (r + 1) + 'd6' }] });
K('d_despertar', { n: 'Despertar da Floresta', ic: 'leaf', cat: 'mag', cost: 6, tgt: 'allies', anim: 'heal', sfx: 'heal',
  d: 'Remove todos os efeitos negativos da party e cura [2d8|3d8].', fx: (u, r) => [{ t: 'cleanse', n: 99 }, { t: 'heal', amt: (r + 1) + 'd8' }] });
K('d_arvore_vida', { n: 'Árvore da Vida', ic: 'tree', cat: 'mag', cost: 10, tgt: 'allies', anim: 'holy', sfx: 'holy', once: true, incKO: true,
  d: '1x por batalha. Revive TODOS os aliados caídos com 40% da vida e cura os demais em 4d8.', fx: () => [{ t: 'revive', pct: 0.4 }, { t: 'heal', amt: '4d8' }] });
TREE('druida', [
  ['Círculo da Lua', '#c7f6ff', 'moon', [['d_forma_combate', 1, 3], ['d_garras', 2, 3, 'd_forma_combate'], ['d_casca', 2, 2, 'd_forma_combate'], ['d_investida', 3, 3, ['d_garras', 'd_casca']], ['d_cura_lunar', 4, 2, 'd_investida'], ['d_forma_elemental', 5, 1, 'd_cura_lunar']]],
  ['Círculo da Terra', '#e4a672', 'stoneskin', [['d_raizes', 1, 3], ['d_granizo', 2, 3, 'd_raizes'], ['d_pele_pedra', 2, 2, 'd_raizes'], ['d_terremoto', 3, 3, ['d_granizo', 'd_pele_pedra']], ['d_tempestade_raios', 4, 2, 'd_terremoto'], ['d_ira', 5, 1, 'd_tempestade_raios']]],
  ['Círculo da Primavera', '#63c74d', 'leaf', [['d_seiva', 1, 3], ['d_bom_fruto', 2, 3, 'd_seiva'], ['d_casca_arvore', 2, 2, 'd_seiva'], ['d_crescimento', 3, 3, ['d_bom_fruto', 'd_casca_arvore']], ['d_despertar', 4, 2, 'd_crescimento'], ['d_arvore_vida', 5, 1, 'd_despertar']]],
]);

// =================== GUERREIRO ===================
K('g_folego', { n: 'Retomar o Fôlego', ic: 'heart', cat: 'hab', cost: 2, tgt: 'self', bonus: true, anim: 'heal', sfx: 'heal', cdT: 3,
  d: 'Ação bônus. Recupera 1d10 + nível de vida. Recarga de 3 turnos.', fx: (u) => [{ t: 'heal', amt: '1d10+' + u.lvl }] });
K('g_golpe_escudo', { n: 'Golpe de Escudo', ic: 'shield', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'blunt', cdT: 2,
  d: 'Pancada com o escudo (ou o pomo da arma): 1d6 + FOR contundente e o alvo testa CON ou fica Atordoado. Recarga de 2 turnos.',
  fx: () => [{ t: 'atk', dmgOverride: '1d6', type: 'contundente', onHit: [{ t: 'status', st: 'atordoado', dur: 1, save: 'con' }] }] });
K('g_surto', { n: 'Surto de Ação', ic: 'haste', cat: 'hab', cost: 0, tgt: 'self', bonus: true, once: true, anim: 'buff', sfx: 'buff',
  d: '1x por batalha. Ganha uma ação extra neste turno.', fx: (u) => [{ t: 'extra' }].concat(u.rank('g_surto_supremo') ? [{ t: 'res', amt: 99 }, { t: 'fn', f: (B, s) => { for (const a of B.allies(s)) B.addStatus(s, a, { id: 'fortalecido', dur: 2, val: 2 }); } }] : []) });
// Ofensivo
K('g_ataque_pesado', { n: 'Ataque Pesado', ic: 'hammer', cat: 'hab', cost: 1, tgt: 'enemy', anim: 'heavy',
  d: 'Golpe lento e brutal: −2 no acerto, mas [+1d8|+2d8|+3d8] de dano.', fx: (u, r) => [{ t: 'atk', atkB: -2, plus: r + 'd8' }] });
K('g_especializacao', { n: 'Especialização em Armas', ic: 'sword', passive: true, d: '[+1|+2|+3] de dano com armas[|| e +1 no acerto].', mods: (u, r) => ({ dmg: r, atk: r >= 3 ? 1 : 0 }) });
K('g_sequencia', { n: 'Ataque em Sequência', ic: 'swords', passive: true, d: '[15%|30%] de chance de golpear de novo após acertar um ataque.',
  hooks: { afterAtk: (B, u, t, r, hit) => { if (hit && t.hp > 0 && B.rng() < 0.15 * r) B.extraAtk(u, t, 'Em sequência!'); } } });
K('g_devastador', { n: 'Golpe Devastador', ic: 'greatsword', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'heavy',
  d: 'Dano de arma ×[1,8|2,1|2,4] e crítico em 19-20. Se matar, devolve o Vigor gasto.', costFn: (u) => (u.rank('g_mestre_armas') ? 1 : 2),
  fx: (u, r) => [{ t: 'atk', mult: [1.8, 2.1, 2.4][r - 1], critR: 1, onKill: [{ t: 'self', fx: [{ t: 'res', amt: 2 }] }] }] });
K('g_redemoinho', { n: 'Redemoinho de Aço', ic: 'sweep', cat: 'hab', cost: 3, tgt: 'enemies', anim: 'sweep',
  d: 'Gira a arma e atinge todos os inimigos com [70%|90%] do dano.', fx: (u, r) => [{ t: 'atk', mult: [0.7, 0.9][r - 1] }] });
K('g_mestre_armas', { n: 'Mestre de Armas', ic: 'star', passive: true, d: 'Críticos rolam o triplo dos dados, crítico em 1 número a mais e Golpe Devastador custa 1 a menos.', mods: () => ({ critMult: 3, critR: 1 }) });
// Defensivo
K('g_postura', { n: 'Postura Defensiva', ic: 'defend', cat: 'hab', cost: 1, tgt: 'self', bonus: true, anim: 'buff', sfx: 'buff',
  d: 'Ação bônus. Por 2 turnos: [+2|+3|+4] de CA e −20% de dano recebido.', fx: (u, r) => [{ t: 'buff', st: 'postura', dur: 2, val: r + 1 }] });
K('g_resistencia', { n: 'Resistência Aumentada', ic: 'heart', passive: true, d: '[+6|+12|+18] de vida máxima e [+1|+1|+2] nos testes de resistência.', mods: (u, r) => ({ hp: 6 * r, saveB: r >= 3 ? 2 : 1 }) });
K('g_contra', { n: 'Contra-ataque', ic: 'swords', passive: true, d: 'Quando um inimigo erra um ataque em você, [35%|60%] de chance de contra-atacar.',
  hooks: { onMissed: (B, u, src, r) => { if (src && src.hp > 0 && B.rng() < [0.35, 0.6][r - 1]) B.extraAtk(u, src, 'Contra-ataque!'); } } });
K('g_protecao', { n: 'Proteção de Aliados', ic: 'shield', cat: 'hab', cost: 1, tgt: 'ally', bonus: true, anim: 'buff', sfx: 'buff', notSelf: true,
  d: 'Ação bônus. Guarda um aliado por 2 turnos: [50%|65%|80%] do dano que ele sofreria vai para você, e você ganha +1 de CA.',
  fx: (u, r) => [{ t: 'buff', st: 'protegendo', dur: 2, val: [0.5, 0.65, 0.8][r - 1], guard: 1 }, { t: 'self', fx: [{ t: 'buff', st: 'protegido', dur: 2, val: 1 }] }] });
K('g_desafio', { n: 'Grito de Desafio', ic: 'taunt', cat: 'hab', cost: 2, tgt: 'enemies', anim: 'shout', sfx: 'debuff',
  d: 'Provoca todos os inimigos (teste de SAB) por 2 turnos e ganha Barreira de [10|20] + nível.', fx: (u, r) => [{ t: 'taunt', dur: 2, save: 'sab' }, { t: 'self', fx: [{ t: 'barrier', amt: '' + (10 * r + u.lvl) }] }] });
K('g_baluarte', { n: 'Baluarte Inabalável', ic: 'shield', passive: true, d: '1x por batalha, ao cair a 0 de vida, fica com 1 e Intocável por 1 turno. +2 de CA acima de metade da vida.', mods: () => ({ deathWard: 1, caHigh: 2 }) });
// Tático
K('g_preciso', { n: 'Ataque Preciso', ic: 'target', cat: 'hab', cost: 1, tgt: 'enemy', anim: 'pierce',
  d: 'Ataque com vantagem e [+2|+3|+4] no acerto.', fx: (u, r) => [{ t: 'atk', adv: 1, atkB: r + 1 }] });
K('g_preparacao', { n: 'Preparação de Combate', ic: 'clock', passive: true, d: 'Começa as batalhas com [+1|+2|+3] de Vigor e [+2|+3|+4] de Velocidade.', mods: (u, r) => ({ resStart: r, vel: r + 1 }) });
K('g_controle', { n: 'Controle de Inimigos', ic: 'down', cat: 'hab', cost: 1, tgt: 'enemy', anim: 'blunt',
  d: 'Rasteira: ataque que derruba (FOR) o alvo. [—|Também deixa Lento por 2 turnos.]', fx: (u, r) => [{ t: 'atk', mult: 0.8, onHit: [{ t: 'status', st: 'caido', dur: 1, save: 'for' }].concat(r >= 2 ? [{ t: 'status', st: 'lento', dur: 2, noSave: 1 }] : []) }] });
K('g_estrategia', { n: 'Habilidades de Estratégia', ic: 'flag', cat: 'hab', cost: 2, tgt: 'ally', notSelf: true, anim: 'buff', sfx: 'confirm',
  d: 'Comando tático: o aliado escolhido ataca imediatamente o inimigo mais fraco com [+1d6|+2d6|+3d6] de dano.', fx: (u, r) => [{ t: 'allyAtk', plus: r + 'd6' }] });
K('g_analise', { n: 'Análise de Fraquezas', ic: 'eye', cat: 'hab', cost: 1, tgt: 'enemy', bonus: true, anim: 'debuff', sfx: 'debuff',
  d: 'Ação bônus. O alvo fica Exposto ([−2|−4] de CA) por 3 turnos.', fx: (u, r) => [{ t: 'status', st: 'exposto', dur: 3, val: 2 * r, noSave: 1 }] });
K('g_surto_supremo', { n: 'Surto de Ação Supremo', ic: 'star', passive: true, d: 'Surto de Ação também enche seu Vigor e deixa toda a party Fortalecida (+2) por 2 turnos.' });
TREE('guerreiro', [
  ['Ofensivo', '#e43b44', 'greatsword', [['g_ataque_pesado', 1, 3], ['g_especializacao', 2, 3, 'g_ataque_pesado'], ['g_sequencia', 2, 2, 'g_ataque_pesado'], ['g_devastador', 3, 3, ['g_especializacao', 'g_sequencia']], ['g_redemoinho', 4, 2, 'g_devastador'], ['g_mestre_armas', 5, 1, 'g_redemoinho']]],
  ['Defensivo', '#5fb4e8', 'shield', [['g_postura', 1, 3], ['g_resistencia', 2, 3, 'g_postura'], ['g_contra', 2, 2, 'g_postura'], ['g_protecao', 3, 3, ['g_resistencia', 'g_contra']], ['g_desafio', 4, 2, 'g_protecao'], ['g_baluarte', 5, 1, 'g_desafio']]],
  ['Tático', '#fee761', 'flag', [['g_preciso', 1, 3], ['g_preparacao', 2, 3, 'g_preciso'], ['g_controle', 2, 2, 'g_preciso'], ['g_estrategia', 3, 3, ['g_preparacao', 'g_controle']], ['g_analise', 4, 2, 'g_estrategia'], ['g_surto_supremo', 5, 1, 'g_analise']]],
]);

// =================== MONGE ===================
K('m_rajada', { n: 'Rajada de Golpes', ic: 'fist', cat: 'hab', cost: 1, tgt: 'enemy', bonus: true, anim: 'punch',
  d: 'Ação bônus. Dois golpes desarmados rápidos. (Mais golpes com Golpes Rápidos.)', fx: (u) => { const r = u.rank('m_palma_aberta'), q = u.rank('m_golpes_rapidos'); return [{ t: 'atk', hits: 2 + (q ? 1 : 0), plus: q >= 2 ? '1d4' : null, onHit: r ? [{ t: 'status', st: 'caido', dur: 1, save: 'for', chance: 0.5 }].concat(r >= 3 ? [{ t: 'status', st: 'lento', dur: 1, noSave: 1 }] : []) : [], dmgB: r >= 2 ? 2 : 0 }]; } });
K('m_paciencia', { n: 'Defesa Paciente', ic: 'defend', cat: 'hab', cost: 1, tgt: 'self', bonus: true, anim: 'buff', sfx: 'buff',
  d: 'Ação bônus. Até seu próximo turno, ataques contra você têm desvantagem.', fx: () => [{ t: 'buff', st: 'esquiva', dur: 1 }] });
K('m_defletir', { n: 'Defletir Projéteis', ic: 'hide', passive: true, d: 'Reduz dano à distância em 1d10 + DES + nível.', mods: () => ({ deflect: 1 }) });
K('m_atordoar', { n: 'Golpe Atordoante', ic: 'stun', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'punch',
  d: 'Golpe desarmado: o alvo testa CON ou fica Atordoado por 1 turno.', fx: () => [{ t: 'atk', onHit: [{ t: 'status', st: 'atordoado', dur: 1, save: 'con' }] }] });
K('m_corpo_diamante', { n: 'Alma de Diamante', ic: 'gem', passive: true, d: 'Proficiência em todos os testes de resistência e imunidade a Amedrontado.', mods: () => ({ allSaves: 1, immune: ['amedrontado'] }) });
// Mão Aberta
K('m_palma_aberta', { n: 'Técnica da Mão Aberta', ic: 'palm', passive: true, d: 'Rajada de Golpes pode derrubar (50%, FOR). [—|+2 de dano por golpe.|+2 de dano e deixa Lento.]' });
K('m_integridade', { n: 'Integridade Corporal', ic: 'heart', cat: 'hab', cost: 2, tgt: 'self', bonus: true, anim: 'heal', sfx: 'heal',
  d: 'Ação bônus. Cura [2d8|3d8|4d8] + Sabedoria.', fx: (u, r) => [{ t: 'heal', amt: (r + 1) + 'd8+' + Math.max(0, u.mod('sab')) }] });
K('m_golpes_rapidos', { n: 'Golpes Rápidos', ic: 'haste', passive: true, d: 'Rajada de Golpes ganha +1 golpe[| e cada golpe causa +1d4].' });
K('m_tranquilidade', { n: 'Tranquilidade', ic: 'shieldb', passive: true, d: 'Começa as batalhas com Barreira de [5|10|15] + nível.', hooks: { battleStart: (B, u, r) => B.addBarrier(u, 5 * r + u.lvl, true) } });
K('m_cem_punhos', { n: 'Cem Punhos', ic: 'fist', cat: 'hab', cost: 4, tgt: 'enemies', anim: 'punch', single: true,
  d: '[5|7] golpes desarmados em inimigos aleatórios.', fx: (u, r) => [{ t: 'random', n: r === 1 ? 5 : 7, fx: [{ t: 'atk' }] }] });
K('m_palma_vibrante', { n: 'Palma Vibrante', ic: 'palm', cat: 'hab', cost: 5, tgt: 'enemy', anim: 'punch', sfx: 'dark',
  d: 'Golpe que planta vibrações mortais: em 2 turnos o alvo sofre 10d10 necrótico (CON reduz à metade).', fx: () => [{ t: 'atk', onHit: [{ t: 'status', st: 'palma', dur: 2, noSave: 1, pow: '10d10' }] }] });
// Sombra
K('m_artes_sombrias', { n: 'Artes Sombrias', ic: 'hide', cat: 'hab', cost: 1, tgt: 'self', bonus: true, anim: 'dark', sfx: 'dark',
  d: 'Ação bônus. Fica Oculto: o próximo ataque tem vantagem e causa [+1d6|+2d6|+3d6].', fx: (u, r) => [{ t: 'buff', st: 'oculto', dur: 2, pow: r + 'd6' }] });
K('m_passo_sombra', { n: 'Passo das Sombras', ic: 'hide', passive: true, d: 'Oculto, seus golpes têm crítico em [19-20|19-20|18-20]. [+2|+3|+4] de Velocidade.', mods: (u, r) => ({ critHidden: r >= 3 ? 2 : 1, vel: r + 1 }) });
K('m_escuridao', { n: 'Escuridão', ic: 'blind', cat: 'hab', cost: 3, tgt: 'enemies', anim: 'dark', sfx: 'dark',
  d: 'Todos os inimigos testam SAB ou ficam Cegos por [1|2] turno(s).', fx: (u, r) => [{ t: 'status', st: 'cego', dur: r, save: 'sab' }] });
K('m_lua_negra', { n: 'Golpe da Lua Negra', ic: 'necro', cat: 'hab', cost: 3, tgt: 'enemy', anim: 'dark',
  d: 'Golpe com [3d8|4d8|5d8] necrótico extra; recupera 30% do dano causado.', fx: (u, r) => [{ t: 'atk', plus: (r + 2) + 'd8', plusType: 'necrotico', lifesteal: 0.3 }] });
K('m_manto', { n: 'Manto de Sombras', ic: 'hide', passive: true, d: '[20%|35%] de chance de evitar completamente um ataque.', mods: (u, r) => ({ dodge: [0.2, 0.35][r - 1] }) });
K('m_assassino', { n: 'Assassino Silencioso', ic: 'skull', passive: true, d: 'Ao derrotar um inimigo, fica Oculto e recupera 2 de Ki. +3d6 de dano contra alvos Cegos.',
  mods: () => ({ vsBlind: '3d6' }), hooks: { onKill: (B, u) => { B.addStatus(u, u, { id: 'oculto', dur: 2 }); B.gainRes(u, 2); } } });
// Quatro Elementos
K('m_trovoes', { n: 'Punho dos Quatro Trovões', ic: 'thunder', cat: 'hab', cost: 2, tgt: 'enemies', anim: 'thunder', sfx: 'bolt',
  d: 'Onda de choque: todos os inimigos testam CON contra [2d8|3d8|4d8] trovão (metade no sucesso).', fx: (u, r) => [{ t: 'spell', dmg: (r + 1) + 'd8', type: 'trovao', save: 'con', half: 1, dcAttr: 'sab' }] });
K('m_serpente', { n: 'Presas da Serpente de Fogo', ic: 'fire', passive: true, d: 'Golpes desarmados causam [+1d4|+1d6|+1d8] de fogo.', mods: (u, r) => ({ onHitDice: { dice: '1d' + [4, 6, 8][r - 1], type: 'fogo' } }) });
K('m_montanha', { n: 'Postura da Montanha', ic: 'stoneskin', cat: 'hab', cost: 2, tgt: 'self', bonus: true, anim: 'buff', sfx: 'buff',
  d: 'Ação bônus. Por 2 turnos: resistência a dano físico e [+2|+3] de CA.', fx: (u, r) => [{ t: 'buff', st: 'resistente', dur: 2 }, { t: 'buff', st: 'protegido', dur: 2, val: r + 1 }] });
K('m_mar_gelado', { n: 'Onda do Mar Gelado', ic: 'ice', cat: 'hab', cost: 3, tgt: 'enemy', anim: 'ice', sfx: 'ice',
  d: 'O alvo testa CON contra [4d8|5d8|6d8] frio (metade no sucesso) e fica Lento se falhar.', fx: (u, r) => [{ t: 'spell', dmg: (r + 3) + 'd8', type: 'frio', save: 'con', half: 1, dcAttr: 'sab', onFail: [{ t: 'status', st: 'lento', dur: 2, noSave: 1 }] }] });
K('m_rio_chamas', { n: 'Rio de Chamas Famintas', ic: 'fire', cat: 'hab', cost: 4, tgt: 'enemies', anim: 'fire', sfx: 'fire',
  d: 'Todos os inimigos testam DES contra [4d6|5d6] fogo; quem falha fica Queimando.', fx: (u, r) => [{ t: 'spell', dmg: (r + 3) + 'd6', type: 'fogo', save: 'des', half: 1, dcAttr: 'sab', onFail: [{ t: 'status', st: 'queimando', dur: 2, noSave: 1, pow: '1d6' }] }] });
K('m_avatar_elementos', { n: 'Avatar dos Elementos', ic: 'star', cat: 'hab', cost: 5, tgt: 'self', bonus: true, anim: 'transform', sfx: 'magic',
  d: 'Ação bônus. Por 3 turnos: golpes causam +2d6 de um elemento aleatório e você resiste a fogo, frio, elétrico e trovão.', fx: () => [{ t: 'buff', st: 'aura', dur: 3, kind: 'elementos' }] });
TREE('monge', [
  ['Mão Aberta', '#f77622', 'palm', [['m_palma_aberta', 1, 3], ['m_integridade', 2, 3, 'm_palma_aberta'], ['m_golpes_rapidos', 2, 2, 'm_palma_aberta'], ['m_tranquilidade', 3, 3, ['m_integridade', 'm_golpes_rapidos']], ['m_cem_punhos', 4, 2, 'm_tranquilidade'], ['m_palma_vibrante', 5, 1, 'm_cem_punhos']]],
  ['Caminho da Sombra', '#8a4bd1', 'hide', [['m_artes_sombrias', 1, 3], ['m_passo_sombra', 2, 3, 'm_artes_sombrias'], ['m_escuridao', 2, 2, 'm_artes_sombrias'], ['m_lua_negra', 3, 3, ['m_passo_sombra', 'm_escuridao']], ['m_manto', 4, 2, 'm_lua_negra'], ['m_assassino', 5, 1, 'm_manto']]],
  ['Quatro Elementos', '#5fd3c7', 'thunder', [['m_trovoes', 1, 3], ['m_serpente', 2, 3, 'm_trovoes'], ['m_montanha', 2, 2, 'm_trovoes'], ['m_mar_gelado', 3, 3, ['m_serpente', 'm_montanha']], ['m_rio_chamas', 4, 2, 'm_mar_gelado'], ['m_avatar_elementos', 5, 1, 'm_rio_chamas']]],
]);

// =================== PALADINO ===================
K('p_golpe_divino', { n: 'Golpe Divino', ic: 'radiant', cat: 'hab', cost: 3, tgt: 'enemy', anim: 'smite', sfx: 'holy',
  d: 'Ataque com arma + 2d8 radiante (+1d8 a cada 4 níveis, máx. 5d8). +1d8 contra mortos-vivos e corrompidos.',
  fx: (u) => { const r = u.rank('p_consagrado'); return [{ t: 'atk', plus: Math.min(5, 2 + Math.floor(u.lvl / 4)) + r + 'd8', plusType: 'radiante', critR: r >= 2 ? 1 : 0, lifesteal: r >= 3 ? 0.25 : 0, vsTag: { tags: ['morto', 'corrompido'], dice: '1d8' } }]; } });
K('p_maos', { n: 'Cura pelas Mãos', ic: 'heal', cat: 'mag', cost: 3, tgt: 'ally', anim: 'heal', sfx: 'heal',
  d: 'Cura um aliado em 2d8 + Carisma + nível.', fx: (u) => [{ t: 'heal', amt: '2d8+' + u.lvl, mod: 1 }] });
K('p_bencao', { n: 'Escudo da Fé', ic: 'shield', cat: 'mag', cost: 2, tgt: 'ally', bonus: true, anim: 'holy', sfx: 'buff',
  d: 'Ação bônus. Um aliado fica Protegido (+2 de CA) por 3 turnos.', fx: () => [{ t: 'buff', st: 'protegido', dur: 3, val: 2 }] });
K('p_aura_protecao', { n: 'Aura de Proteção', ic: 'aura', passive: true, d: 'Todos os aliados somam seu Carisma (mín. +1) aos testes de resistência.', mods: () => ({ auraSave: 1 }) });
// Devoção
K('p_arma_sagrada', { n: 'Arma Sagrada', ic: 'sword', cat: 'mag', cost: 2, tgt: 'self', bonus: true, anim: 'holy', sfx: 'holy',
  d: 'Ação bônus. Por 3 turnos: [+1|+2|+3] no acerto e [+1d4|+1d6|+1d8] radiante nos ataques.', fx: (u, r) => [{ t: 'buff', st: 'fortalecido', dur: 3, val: r, kind: 'sagrada', pow: '1d' + [4, 6, 8][r - 1] }] });
K('p_pureza', { n: 'Pureza de Espírito', ic: 'radiant', passive: true, d: '[Resistência a necrótico.|Também imune a Amedrontado.|Também +2 nos testes de resistência.]', mods: (u, r) => ({ resist: ['necrotico'], immune: r >= 2 ? ['amedrontado'] : [], saveB: r >= 3 ? 2 : 0 }) });
K('p_expulsar', { n: 'Expulsar o Profano', ic: 'radiant', cat: 'mag', cost: 3, tgt: 'enemies', anim: 'radiant', sfx: 'holy',
  d: 'Todos os inimigos testam SAB contra [3d8|4d8] radiante (metade no sucesso). Mortos-vivos e corrompidos que falham ficam Amedrontados.',
  fx: (u, r) => [{ t: 'spell', dmg: (r + 2) + 'd8', type: 'radiante', save: 'sab', half: 1, onFail: [{ t: 'status', st: 'amedrontado', dur: 2, noSave: 1, onlyTag: ['morto', 'corrompido'] }] }] });
K('p_consagrado', { n: 'Golpe Consagrado', ic: 'radiant', passive: true, d: 'Golpe Divino causa +1d8[|, crítico em 19-20|, crítico em 19-20 e cura 25% do dano].' });
K('p_aura_devocao', { n: 'Aura de Devoção', ic: 'aura', passive: true, d: 'A party fica imune a Encantado e ganha [+1|+2] de CA.', mods: (u, r) => ({ auraCa: r, auraImmune: ['encantado'] }) });
K('p_nimbo', { n: 'Nimbo Sagrado', ic: 'sun', cat: 'mag', cost: 6, tgt: 'self', anim: 'holy', sfx: 'holy',
  d: 'Por 3 turnos você brilha: inimigos sofrem 3d6 radiante no início do seu turno e aliados recuperam 1d6.', fx: () => [{ t: 'buff', st: 'aura', dur: 3, kind: 'nimbo', pow: '3d6' }] });
// Vingança
K('p_voto', { n: 'Voto de Inimizade', ic: 'target', cat: 'mag', cost: 1, tgt: 'enemy', bonus: true, anim: 'debuff', sfx: 'debuff',
  d: 'Ação bônus. Por 3 turnos você ataca o alvo com vantagem e [+1d4|+1d6|+1d8] de dano.', fx: (u, r) => [{ t: 'status', st: 'voto', dur: 3, noSave: 1, pow: '1d' + [4, 6, 8][r - 1] }] });
K('p_cacador', { n: 'Caçador Implacável', ic: 'haste', passive: true, d: '[+1|+2|+3] de dano e de Velocidade.', mods: (u, r) => ({ dmg: r, vel: r }) });
K('p_abjurar', { n: 'Abjurar Inimigo', ic: 'fear', cat: 'mag', cost: 3, tgt: 'enemy', anim: 'radiant', sfx: 'debuff',
  d: 'O alvo testa SAB ou fica Amedrontado e Lento por [2|3] turnos.', fx: (u, r) => [{ t: 'status', st: 'amedrontado', dur: r + 1, save: 'sab', also: [{ t: 'status', st: 'lento', dur: r + 1, noSave: 1 }] }] });
K('p_retribuicao', { n: 'Golpe da Retribuição', ic: 'sword', cat: 'hab', cost: 3, tgt: 'enemy', anim: 'smite',
  d: 'Dano ×[1,2|1,3|1,4]; abaixo de metade da vida, ×[1,5|1,75|2].', fx: (u, r) => [{ t: 'atk', mult: u.hp < u.maxHp / 2 ? [1.5, 1.75, 2][r - 1] : [1.2, 1.3, 1.4][r - 1] }] });
K('p_alma_vinganca', { n: 'Alma da Vingança', ic: 'swords', passive: true, d: 'Quando um inimigo acerta um aliado, [30%|50%] de chance de você contra-atacar.',
  hooks: { allyHurt: (B, u, a, src, r) => { if (src && src.hp > 0 && u.hp > 0 && a !== u && B.rng() < [0.3, 0.5][r - 1]) B.extraAtk(u, src, 'Vingança!'); } } });
K('p_anjo', { n: 'Anjo Vingador', ic: 'feather', cat: 'mag', cost: 6, tgt: 'self', anim: 'holy', sfx: 'holy',
  d: 'Asas de luz por 3 turnos: +4 de Velocidade, ataques com +2d8 radiante, e inimigos testam SAB ou ficam Amedrontados.', fx: () => [{ t: 'buff', st: 'aura', dur: 3, kind: 'anjo' }, { t: 'aoe', fx: [{ t: 'status', st: 'amedrontado', dur: 2, save: 'sab' }] }] });
// Proteção
K('p_proteger', { n: 'Proteger', ic: 'shield', cat: 'hab', cost: 1, tgt: 'ally', bonus: true, notSelf: true, anim: 'buff', sfx: 'buff',
  d: 'Ação bônus. Guarda um aliado por 2 turnos: [40%|60%|80%] do dano dele vai para você.', fx: (u, r) => [{ t: 'buff', st: 'protegendo', dur: 2, val: [0.4, 0.6, 0.8][r - 1], guard: 1 }] });
K('p_muralha', { n: 'Muralha de Fé', ic: 'shield', passive: true, d: 'Com escudo: [+1|+2|+3] de CA. [+5|+10|+15] de vida.', mods: (u, r) => ({ caShield: r, hp: 5 * r }) });
K('p_provocacao', { n: 'Provocação Divina', ic: 'taunt', cat: 'hab', cost: 2, tgt: 'enemies', anim: 'shout', sfx: 'debuff',
  d: 'Provoca todos os inimigos por 2 turnos (SAB[| com desvantagem]).', fx: (u, r) => [{ t: 'taunt', dur: 2, save: 'sab', saveDis: r >= 2 }] });
K('p_aura_vitalidade', { n: 'Aura de Vitalidade', ic: 'regen', cat: 'mag', cost: 4, tgt: 'self', anim: 'heal', sfx: 'heal',
  d: 'Por 3 turnos, no início do seu turno o aliado mais ferido recupera [2d6|3d6|4d6].', fx: (u, r) => [{ t: 'buff', st: 'aura', dur: 3, kind: 'vitalidade', pow: (r + 1) + 'd6' }] });
K('p_escudo_antigos', { n: 'Escudo dos Antigos', ic: 'aura', passive: true, d: 'Aliados sofrem [−10%|−20%] de dano.', mods: (u, r) => ({ auraDR: 0.1 * r }) });
K('p_inquebravel', { n: 'Juramento Inquebrável', ic: 'shieldb', cat: 'mag', cost: 6, tgt: 'allies', anim: 'holy', sfx: 'holy', once: true,
  d: '1x por batalha. Toda a party fica Intocável (imune a dano) por 1 turno e recupera 20% da vida.', fx: () => [{ t: 'buff', st: 'imune', dur: 1 }, { t: 'heal', pctMax: 0.2 }] });
TREE('paladino', [
  ['Juramento de Devoção', '#fee761', 'radiant', [['p_arma_sagrada', 1, 3], ['p_pureza', 2, 3, 'p_arma_sagrada'], ['p_expulsar', 2, 2, 'p_arma_sagrada'], ['p_consagrado', 3, 3, ['p_pureza', 'p_expulsar']], ['p_aura_devocao', 4, 2, 'p_consagrado'], ['p_nimbo', 5, 1, 'p_aura_devocao']]],
  ['Juramento de Vingança', '#e43b44', 'target', [['p_voto', 1, 3], ['p_cacador', 2, 3, 'p_voto'], ['p_abjurar', 2, 2, 'p_voto'], ['p_retribuicao', 3, 3, ['p_cacador', 'p_abjurar']], ['p_alma_vinganca', 4, 2, 'p_retribuicao'], ['p_anjo', 5, 1, 'p_alma_vinganca']]],
  ['Juramento de Proteção', '#5fb4e8', 'shield', [['p_proteger', 1, 3], ['p_muralha', 2, 3, 'p_proteger'], ['p_provocacao', 2, 2, 'p_proteger'], ['p_aura_vitalidade', 3, 3, ['p_muralha', 'p_provocacao']], ['p_escudo_antigos', 4, 2, 'p_aura_vitalidade'], ['p_inquebravel', 5, 1, 'p_escudo_antigos']]],
]);

// =================== PATRULHEIRO ===================
K('r_marca', { n: 'Marca do Caçador', ic: 'mark', cat: 'mag', cost: 1, tgt: 'enemy', bonus: true, anim: 'debuff', sfx: 'debuff',
  d: 'Ação bônus. Marca a presa por 5 turnos: seus ataques causam +1d6 a ela (+1d6 no nível 9).', fx: (u) => { const r = u.rank('r_planar'); return [{ t: 'status', st: 'marcado', dur: 5, noSave: 1, pow: (1 + (u.lvl >= 9)) + 'd6' + (r ? '+' + [2, 3, 4][r - 1] : ''), type: r ? 'forca' : null }]; } });
K('r_tiro_duplo', { n: 'Tiro Duplo', ic: 'bow', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'arrow',
  d: 'Dois ataques no mesmo alvo com −2 no acerto cada.', fx: () => [{ t: 'atk', hits: 2, atkB: -2 }] });
K('r_armadilha', { n: 'Armadilha de Espinhos', ic: 'root', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'root', sfx: 'slash',
  d: 'O alvo testa DES: falha sofre 2d6 perfurante e fica Contido por 2 turnos.', fx: () => [{ t: 'spell', dmg: '2d6', type: 'perfurante', save: 'des', dcAttr: 'des', onFail: [{ t: 'status', st: 'contido', dur: 2, noSave: 1 }] }] });
K('r_chuva_flechas', { n: 'Chuva de Flechas', ic: 'bow', cat: 'hab', cost: 3, tgt: 'enemies', anim: 'arrows', d: 'Ataca todos os inimigos com o dano da arma.', fx: () => [{ t: 'atk' }] });
// Caçador
K('r_colosso', { n: 'Matador de Colossos', ic: 'target', passive: true, d: '1x por turno, [+1d6|+1d8|+1d10] contra alvos que já estão feridos.', mods: (u, r) => ({ colossus: '1d' + [6, 8, 10][r - 1] }) });
K('r_tiro_certeiro', { n: 'Tiro Certeiro', ic: 'target', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'arrow',
  d: 'Ataque com vantagem, [+1d10|+2d10|+3d10] e crítico em [19-20|18-20|18-20].', fx: (u, r) => [{ t: 'atk', adv: 1, plus: r + 'd10', critR: r >= 2 ? 2 : 1 }] });
K('r_defesa_cacador', { n: 'Defesa do Caçador', ic: 'shield', passive: true, d: '[+1|+2] de CA e Esquiva no primeiro turno.', mods: (u, r) => ({ ca: r }), hooks: { battleStart: (B, u) => B.addStatus(u, u, { id: 'esquiva', dur: 1 }) } });
K('r_saraivada', { n: 'Saraivada', ic: 'bow', cat: 'hab', cost: 3, tgt: 'enemies', anim: 'arrows', d: 'Ataca todos os inimigos com [80%|100%|120%] do dano.', fx: (u, r) => [{ t: 'atk', mult: [0.8, 1, 1.2][r - 1] }] });
K('r_olho_aguia', { n: 'Olho de Águia', ic: 'eye', passive: true, d: 'Com armas à distância: crítico em [+1|+2] número(s) e +1 no acerto.', mods: (u, r) => ({ critRanged: r, atkRanged: 1 }) });
K('r_disparo_mortal', { n: 'Disparo Mortal', ic: 'bow', cat: 'hab', cost: 5, tgt: 'enemy', anim: 'arrow', sfx: 'crit',
  d: 'Um disparo perfeito: nunca erra, dano ×3 e ignora resistências.', fx: () => [{ t: 'atk', auto: 1, mult: 3, pierce: 1 }] });
// Senhor das Feras
K('r_companheiro', { n: 'Companheiro Animal', ic: 'wolf', cat: 'hab', cost: 2, tgt: 'self', anim: 'summon', sfx: 'confirm', once: true,
  d: '1x por batalha. Chama seu lobo, que luta até o fim da batalha. [Lobo|Lobo Atroz|Lobo Alfa].', fx: (u, r) => [{ t: 'summon', id: ['pet_lobo', 'pet_lobo_atroz', 'pet_lobo_alfa'][r - 1] }].concat(u.rank('r_alfa') ? [{ t: 'summon', id: 'pet_urso' }] : []) });
K('r_coordenado', { n: 'Ataque Coordenado', ic: 'paw', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'arrow',
  d: 'Você e suas feras atacam o mesmo alvo com [+1d6|+2d6|+3d6].', fx: (u, r) => [{ t: 'atk', plus: r + 'd6' }, { t: 'petAtk', plus: r + 'd6' }] });
K('r_vinculo', { n: 'Vínculo Feral', ic: 'heart', passive: true, d: 'Suas feras têm [+20%|+40%] de vida e dano.', mods: (u, r) => ({ petPct: 0.2 * r }) });
K('r_matilha', { n: 'Fúria da Matilha', ic: 'claw', passive: true, d: 'Ataques das feras causam Sangramento[|, podem derrubar| e elas atacam 2 vezes].', mods: (u, r) => ({ petRank: r }) });
K('r_curar_fera', { n: 'Curar a Fera', ic: 'heal', cat: 'mag', cost: 2, tgt: 'ally', bonus: true, anim: 'heal', sfx: 'heal',
  d: 'Ação bônus. Cura um aliado ou fera em [3d8|5d8].', fx: (u, r) => [{ t: 'heal', amt: (r === 1 ? 3 : 5) + 'd8' }] });
K('r_alfa', { n: 'Alfa da Matilha', ic: 'wolf', passive: true, d: 'Companheiro Animal também chama um urso. Suas feras ganham o bônus da sua Marca do Caçador.' });
// Andarilho
K('r_planar', { n: 'Golpe Planar', ic: 'force', passive: true, d: 'A Marca do Caçador causa dano de força e [+2|+3|+4] a mais.' });
K('r_passo_nebuloso', { n: 'Passo Nebuloso', ic: 'haste', cat: 'mag', cost: 1, tgt: 'self', bonus: true, anim: 'buff', sfx: 'magic',
  d: 'Ação bônus. Esquiva por 1 turno e o próximo ataque ganha [+2|+3|+4] no acerto.', fx: (u, r) => [{ t: 'buff', st: 'esquiva', dur: 1 }, { t: 'buff', st: 'fortalecido', dur: 1, val: r + 1, onlyAtk: 1 }] });
K('r_flecha_explosiva', { n: 'Flecha Explosiva', ic: 'fire', cat: 'hab', cost: 3, tgt: 'enemy', anim: 'arrow', sfx: 'fire',
  d: 'Ataque que explode: todos os inimigos testam DES contra [2d6|3d6] fogo.', fx: (u, r) => [{ t: 'atk' }, { t: 'aoe', fx: [{ t: 'spell', dmg: (r + 1) + 'd6', type: 'fogo', save: 'des', half: 1, dcAttr: 'des' }] }] });
K('r_disparo_distorcido', { n: 'Disparo Distorcido', ic: 'force', cat: 'hab', cost: 3, tgt: 'enemy', anim: 'arrow',
  d: 'Dois disparos que atravessam o espaço, cada um com [+1d8|+2d8|+3d8] de força.', fx: (u, r) => [{ t: 'atk', hits: 2, plus: r + 'd8', plusType: 'forca' }] });
K('r_mente_horizonte', { n: 'Mente do Horizonte', ic: 'eye', passive: true, d: '[+2|+4] de Velocidade[| e +1 de Foco por turno].', mods: (u, r) => ({ vel: 2 * r, regen: r >= 2 ? 1 : 0 }) });
K('r_golpe_distante', { n: 'Golpe Distante', ic: 'bow', passive: true, d: 'Seu ataque básico atinge até 3 inimigos diferentes.', mods: () => ({ basicSplit: 3 }) });
TREE('patrulheiro', [
  ['Caçador', '#a8e05f', 'target', [['r_colosso', 1, 3], ['r_tiro_certeiro', 2, 3, 'r_colosso'], ['r_defesa_cacador', 2, 2, 'r_colosso'], ['r_saraivada', 3, 3, ['r_tiro_certeiro', 'r_defesa_cacador']], ['r_olho_aguia', 4, 2, 'r_saraivada'], ['r_disparo_mortal', 5, 1, 'r_olho_aguia']]],
  ['Senhor das Feras', '#8f563b', 'wolf', [['r_companheiro', 1, 3], ['r_coordenado', 2, 3, 'r_companheiro'], ['r_vinculo', 2, 2, 'r_companheiro'], ['r_matilha', 3, 3, ['r_coordenado', 'r_vinculo']], ['r_curar_fera', 4, 2, 'r_matilha'], ['r_alfa', 5, 1, 'r_curar_fera']]],
  ['Andarilho do Horizonte', '#c7f6ff', 'force', [['r_planar', 1, 3], ['r_passo_nebuloso', 2, 3, 'r_planar'], ['r_flecha_explosiva', 2, 2, 'r_planar'], ['r_disparo_distorcido', 3, 3, ['r_passo_nebuloso', 'r_flecha_explosiva']], ['r_mente_horizonte', 4, 2, 'r_disparo_distorcido'], ['r_golpe_distante', 5, 1, 'r_mente_horizonte']]],
]);

// =================== LADINO ===================
K('l_furtivo', { n: 'Ataque Furtivo', ic: 'dagger', passive: true, d: '1x por turno, +1d6 (+1d6 a cada 2 níveis) de dano quando você tem vantagem, o alvo sofre um efeito negativo ou um aliado já o atacou nesta rodada.', mods: () => ({ sneak: 1 }) });
K('l_esconder', { n: 'Esconder-se', ic: 'hide', cat: 'hab', cost: 1, tgt: 'self', bonus: true, anim: 'dark', sfx: 'dark',
  d: 'Ação bônus. Fica Oculto: o próximo ataque tem vantagem e inimigos têm desvantagem contra você.', fx: (u) => [{ t: 'buff', st: 'oculto', dur: 2, pow: u.rank('l_emboscada') ? '1d6' : null }] });
K('l_veneno', { n: 'Lâmina Envenenada', ic: 'poison', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'slash',
  d: 'Ataque que envenena (CON) por 3 turnos: 1d6 por turno (+1d6 a cada 5 níveis) e desvantagem nos ataques.',
  fx: (u) => { const r = u.rank('l_venenos'); return [{ t: 'atk', onHit: [{ t: 'status', st: 'envenenado', dur: 3, save: 'con', dcB: r ? 2 : 0, pow: (1 + Math.floor(u.lvl / 5) + r) + 'd6' }] }]; } });
K('l_esquiva_sobrenatural', { n: 'Esquiva Sobrenatural', ic: 'haste', passive: true, d: 'O primeiro acerto que você sofre a cada rodada causa metade do dano.', mods: () => ({ uncanny: 1 }) });
K('l_evasao', { n: 'Evasão', ic: 'haste', passive: true, d: 'Testes de DES contra área: sucesso não sofre dano; falha sofre metade.', mods: () => ({ evasion: 1 }) });
// Assassino
K('l_assassinar', { n: 'Assassinar', ic: 'skull', passive: true, d: 'Na 1ª rodada: [vantagem nos ataques|vantagem e +2d6 de Ataque Furtivo|vantagem, +2d6 e acertos são críticos (não em chefes)].', mods: (u, r) => ({ assassinate: r }) });
K('l_costas', { n: 'Golpe nas Costas', ic: 'dagger', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'slash',
  d: 'Contra alvo Caído, Cego, Contido ou que ainda não agiu na rodada: dano ×2. Senão: [+1d6|+2d6|+3d6].', fx: (u, r) => [{ t: 'atk', backstab: 1, plus: r + 'd6' }] });
K('l_venenos', { n: 'Venenos Letais', ic: 'poison', passive: true, d: 'Seus venenos causam [+1d6|+2d6] e têm CD +2.' });
K('l_marca_morte', { n: 'Marca da Morte', ic: 'mark', cat: 'hab', cost: 2, tgt: 'enemy', bonus: true, anim: 'debuff', sfx: 'debuff',
  d: 'Ação bônus. Marca o alvo por 3 turnos: seu Ataque Furtivo sempre se aplica a ele e seus críticos contra ele ocorrem em [19-20|18-20|17-20].', fx: (u, r) => [{ t: 'status', st: 'marcado', dur: 3, noSave: 1, kind: 'morte', val: r }] });
K('l_execucao', { n: 'Execução', ic: 'skull', cat: 'hab', cost: 3, tgt: 'enemy', anim: 'heavy', sfx: 'crit',
  d: 'Se o alvo estiver abaixo de [25%|35%] da vida, morre na hora (não em chefes). Senão, dano ×1,5.', fx: (u, r) => [{ t: 'atk', execute: [0.25, 0.35][r - 1], mult: 1.5 }] });
K('l_golpe_mortal', { n: 'Golpe Mortal', ic: 'blood', passive: true, d: 'Os dados do Ataque Furtivo viram d8 e críticos deixam o alvo Sangrando (3d6).', mods: () => ({ sneakDie: 8, critBleed: '3d6' }) });
// Trapaceiro Arcano
K('l_maos_magicas', { n: 'Mãos Mágicas', ic: 'bag', passive: true, d: 'Ataques básicos têm [10%|20%|30%] de chance de roubar algo. [+2|+4|+6] para abrir fechaduras.', mods: (u, r) => ({ stealChance: 0.1 * r, lockB: 2 * r }) });
K('l_ilusao', { n: 'Truque Arcano: Ilusão', ic: 'images', cat: 'mag', cost: 2, tgt: 'enemy', anim: 'magic', sfx: 'magic',
  d: 'O alvo testa INT ou fica Cego por [1|2|2] turno(s). [—|—|CD +2.]', fx: (u, r) => [{ t: 'status', st: 'cego', dur: r >= 2 ? 2 : 1, save: 'int', dcAttr: 'int', dcB: r >= 3 ? 2 : 0 }] });
K('l_roubo', { n: 'Roubo', ic: 'bag', cat: 'hab', cost: 1, tgt: 'enemy', anim: 'slash', sfx: 'coin',
  d: 'Rouba um item ou ouro do inimigo.[| Também ataca.]', fx: (u, r) => [{ t: 'steal' }].concat(r >= 2 ? [{ t: 'atk' }] : []) });
K('l_emboscada', { n: 'Emboscada Mágica', ic: 'hide', passive: true, d: 'CD dos seus truques [+1|+2|+3]. Ficar Oculto também dá +1d6 ao próximo golpe.', mods: (u, r) => ({ dc: r }) });
K('l_imagens', { n: 'Imagens Espelhadas', ic: 'images', cat: 'mag', cost: 2, tgt: 'self', bonus: true, anim: 'magic', sfx: 'magic',
  d: 'Ação bônus. Cria [2|3] imagens ilusórias; cada uma faz um ataque contra você errar.', fx: (u, r) => [{ t: 'buff', st: 'imagens', dur: 9, val: r + 1 }] });
K('l_ladrao_magias', { n: 'Ladrão de Magias', ic: 'silence', cat: 'mag', cost: 3, tgt: 'enemy', anim: 'magic', sfx: 'magic',
  d: 'Rouba todos os efeitos positivos do alvo para você e o Silencia por 2 turnos.', fx: () => [{ t: 'dispel', steal: 1 }, { t: 'status', st: 'silenciado', dur: 2, noSave: 1 }] });
// Espadachim
K('l_floreio', { n: 'Floreio', ic: 'sword', cat: 'hab', cost: 1, tgt: 'enemy', anim: 'slash',
  d: 'Ataque elegante com [+1d4|+1d6|+1d8] que deixa você em Esquiva por 1 turno.', fx: (u, r) => [{ t: 'atk', plus: '1d' + [4, 6, 8][r - 1] }, { t: 'self', fx: [{ t: 'buff', st: 'esquiva', dur: 1 }] }] });
K('l_bravata', { n: 'Bravata', ic: 'star', passive: true, d: '[+1|+2|+3] de CA e de Velocidade.', mods: (u, r) => ({ ca: r, vel: r }) });
K('l_finta', { n: 'Finta', ic: 'hide', cat: 'hab', cost: 1, tgt: 'enemy', bonus: true, anim: 'debuff', sfx: 'debuff',
  d: 'Ação bônus. Seu próximo ataque contra o alvo tem vantagem e [+1d6|+2d6] de dano.', fx: (u, r) => [{ t: 'status', st: 'iluminado', dur: 2, noSave: 1, pow: r + 'd6', src1: 1 }] });
K('l_danca', { n: 'Dança das Lâminas', ic: 'swords', cat: 'hab', cost: 3, tgt: 'enemies', anim: 'sweep', single: true,
  d: '[3|4|5] golpes em inimigos aleatórios, cada um com 60% do dano (Ataque Furtivo pode se aplicar).', fx: (u, r) => [{ t: 'random', n: r + 2, fx: [{ t: 'atk', mult: 0.6 }] }] });
K('l_riposte', { n: 'Riposte', ic: 'swords', passive: true, d: 'Quando um inimigo erra você, [40%|70%] de chance de contra-atacar.',
  hooks: { onMissed: (B, u, src, r) => { if (src && src.hp > 0 && B.rng() < [0.4, 0.7][r - 1]) B.extraAtk(u, src, 'Riposte!'); } } });
K('l_duelista', { n: 'Mestre Duelista', ic: 'star', passive: true, d: 'Crítico em +2 números. 1x por rodada, um crítico lhe dá um turno extra.', mods: () => ({ critR: 2, critExtra: 1 }) });
TREE('ladino', [
  ['Assassino', '#e43b44', 'skull', [['l_assassinar', 1, 3], ['l_costas', 2, 3, 'l_assassinar'], ['l_venenos', 2, 2, 'l_assassinar'], ['l_marca_morte', 3, 3, ['l_costas', 'l_venenos']], ['l_execucao', 4, 2, 'l_marca_morte'], ['l_golpe_mortal', 5, 1, 'l_execucao']]],
  ['Trapaceiro Arcano', '#b55088', 'images', [['l_maos_magicas', 1, 3], ['l_ilusao', 2, 3, 'l_maos_magicas'], ['l_roubo', 2, 2, 'l_maos_magicas'], ['l_emboscada', 3, 3, ['l_ilusao', 'l_roubo']], ['l_imagens', 4, 2, 'l_emboscada'], ['l_ladrao_magias', 5, 1, 'l_imagens']]],
  ['Espadachim', '#feae34', 'sword', [['l_floreio', 1, 3], ['l_bravata', 2, 3, 'l_floreio'], ['l_finta', 2, 2, 'l_floreio'], ['l_danca', 3, 3, ['l_bravata', 'l_finta']], ['l_riposte', 4, 2, 'l_danca'], ['l_duelista', 5, 1, 'l_riposte']]],
]);

// =================== FEITICEIRO ===================
K('f_rajada', { n: 'Raio de Fogo', ic: 'fire', cat: 'mag', cost: 0, tgt: 'enemy', anim: 'firebolt', sfx: 'fire', d: 'Truque. Ataque mágico de fogo (dano cresce com o nível).', fx: (u) => [{ t: 'spell', dmg: cd(u, 10), type: 'fogo' }] });
K('f_misseis', { n: 'Mísseis Mágicos', ic: 'force', cat: 'mag', cost: 2, tgt: 'enemy', anim: 'missiles', sfx: 'magic', d: 'Três dardos que nunca erram: 3d4+3 de força (+1 dardo a cada 4 níveis).',
  fx: (u) => { const n = 3 + Math.floor(u.lvl / 4); return [{ t: 'dmg', amt: n + 'd4+' + n, type: 'forca', auto: 1, spell: 1 }]; } });
K('f_mao_ardente', { n: 'Mãos Flamejantes', ic: 'fire', cat: 'mag', cost: 3, tgt: 'enemies', anim: 'fire', sfx: 'fire', d: 'Leque de chamas: todos os inimigos testam DES contra 3d6 fogo (+1d6 a cada 4 níveis).', fx: (u) => [{ t: 'spell', dmg: lv(u, 3, 6), type: 'fogo', save: 'des', half: 1 }] });
K('f_escudo', { n: 'Escudo Arcano', ic: 'shieldb', cat: 'mag', cost: 2, tgt: 'self', bonus: true, anim: 'buff', sfx: 'magic', d: 'Ação bônus. +5 de CA até seu próximo turno.', fx: () => [{ t: 'buff', st: 'protegido', dur: 1, val: 5 }] });
K('f_bola_fogo', { n: 'Bola de Fogo', ic: 'fire', cat: 'mag', cost: 7, tgt: 'enemies', anim: 'fireball', sfx: 'fire', d: 'Explosão: todos os inimigos testam DES contra 8d6 fogo (+1d6 a cada 3 níveis acima do 5).', fx: (u) => [{ t: 'spell', dmg: (8 + Math.floor(Math.max(0, u.lvl - 5) / 3)) + 'd6', type: 'fogo', save: 'des', half: 1 }] });
K('f_relampago_cadeia', { n: 'Relâmpago em Cadeia', ic: 'bolt', cat: 'mag', cost: 9, tgt: 'enemies', anim: 'bolt', sfx: 'bolt', maxT: 4, d: 'Até 4 inimigos testam DES contra 6d8 elétrico (metade no sucesso).', fx: () => [{ t: 'spell', dmg: '6d8', type: 'raio', save: 'des', half: 1 }] });
// Dracônica
K('f_resiliencia', { n: 'Resiliência Dracônica', ic: 'scale', passive: true, d: 'Escamas: [+3 CA e +1 vida/nível|+4 CA e +1 vida/nível|+4 CA e +2 vida/nível].', mods: (u, r) => ({ ca: r >= 2 ? 4 : 3, hpLvl: r >= 3 ? 2 : 1 }) });
K('f_afinidade', { n: 'Afinidade Elemental', ic: 'fire', passive: true, d: 'Magias de fogo somam seu Carisma ao dano[| e +10%| e +10%, e você resiste a fogo].', mods: (u, r) => ({ fireMod: 1, typePct: { fogo: r >= 2 ? 0.1 : 0 }, resist: r >= 3 ? ['fogo'] : [] }) });
K('f_asas', { n: 'Asas de Dragão', ic: 'feather', cat: 'mag', cost: 2, tgt: 'self', bonus: true, anim: 'buff', sfx: 'buff', d: 'Ação bônus. +4 de Velocidade e Esquiva por [2|3] turnos.', fx: (u, r) => [{ t: 'buff', st: 'esquiva', dur: r + 1 }, { t: 'buff', st: 'acelerado', dur: r + 1, val: 4 }] });
K('f_sopro', { n: 'Sopro do Dragão', ic: 'fire', cat: 'mag', cost: 5, tgt: 'enemies', anim: 'breath', sfx: 'fire', d: 'Todos os inimigos testam DES contra [4d8|5d8|6d8] fogo e quem falha fica Queimando.', fx: (u, r) => [{ t: 'spell', dmg: (r + 3) + 'd8', type: 'fogo', save: 'des', half: 1, onFail: [{ t: 'status', st: 'queimando', dur: 2, noSave: 1, pow: '1d6' }] }] });
K('f_presenca', { n: 'Presença Dracônica', ic: 'fear', cat: 'mag', cost: 4, tgt: 'enemies', anim: 'dark', sfx: 'debuff', d: 'Todos os inimigos testam SAB ou ficam Amedrontados por [2|3] turnos.', fx: (u, r) => [{ t: 'status', st: 'amedrontado', dur: r + 1, save: 'sab' }] });
K('f_forma_dragao', { n: 'Forma de Dragão', ic: 'scale', cat: 'mag', cost: 8, tgt: 'self', bonus: true, anim: 'transform', sfx: 'fire', d: 'Ação bônus. Por 3 turnos: +3 de CA, imune a fogo, magias +50% de dano e fogo sempre deixa Queimando.', fx: () => [{ t: 'buff', st: 'aura', dur: 3, kind: 'dragao' }] });
// Magia Selvagem
K('f_surto', { n: 'Surto de Magia Selvagem', ic: 'star', passive: true, d: '[15%|25%|35%] de chance, após uma magia, de um efeito caótico aleatório (geralmente bom).', mods: (u, r) => ({ surge: [0.15, 0.25, 0.35][r - 1] }) });
K('f_mares', { n: 'Marés do Caos', ic: 'star', cat: 'mag', cost: 1, tgt: 'self', bonus: true, anim: 'buff', sfx: 'magic', d: 'Ação bônus. Vantagem em ataques e magias por [1|2|2] turno(s).[|| A próxima magia sempre gera um surto.]', fx: (u, r) => [{ t: 'buff', st: 'vantagem', dur: r >= 2 ? 2 : 1, val: r >= 3 ? 1 : 0 }] });
K('f_sorte', { n: 'Sorte Dobrada', ic: 'coin', passive: true, d: 'Suas magias causam crítico em [19-20|18-20].', mods: (u, r) => ({ spellCrit: r }) });
K('f_raio_caos', { n: 'Raio do Caos', ic: 'psychic', cat: 'mag', cost: 3, tgt: 'enemy', anim: 'chaos', sfx: 'magic', d: 'Ataque mágico de 2d8 + 1d6 de um tipo aleatório, ×[1|1,25|1,5]. Pode saltar para outro alvo.', fx: (u, r) => [{ t: 'spell', dmg: '2d8+1d6', mult: [1, 1.25, 1.5][r - 1], type: 'caos', chaos: 1 }] });
K('f_surto_controlado', { n: 'Surto Controlado', ic: 'gear', passive: true, d: '[Surtos ruins têm 50% de chance de virar bons.|Surtos são sempre bons.]', mods: (u, r) => ({ surgeGood: r }) });
K('f_bombardeio', { n: 'Bombardeio Feérico', ic: 'star', passive: true, d: '25% de chance de cada magia ser lançada duas vezes.', mods: () => ({ doubleCast: 0.25 }) });
// Metamagia
K('f_potencializada', { n: 'Magia Potencializada', ic: 'up', cat: 'mag', cost: 1, tgt: 'self', bonus: true, anim: 'buff', sfx: 'buff', meta: true, d: 'Ação bônus. Sua próxima magia causa [+25%|+40%|+55%] de dano.', fx: (u, r) => [{ t: 'buff', st: 'meta', dur: 3, kind: 'pot', val: [0.25, 0.4, 0.55][r - 1] }] });
K('f_gemea', { n: 'Magia Gêmea', ic: 'images', cat: 'mag', cost: 2, tgt: 'self', bonus: true, anim: 'buff', sfx: 'buff', meta: true, d: 'Ação bônus. Sua próxima magia de alvo único atinge [2|2|3] alvos.', fx: (u, r) => [{ t: 'buff', st: 'meta', dur: 3, kind: 'gemea', val: r >= 3 ? 3 : 2 }] });
K('f_acelerada', { n: 'Magia Acelerada', ic: 'haste', cat: 'mag', cost: 3, tgt: 'self', bonus: true, anim: 'buff', sfx: 'buff', meta: true, costFn: (u) => (u.rank('f_acelerada') >= 2 ? 2 : 3), d: 'Ação bônus. Ganha uma ação extra neste turno[| (custa 1 a menos)].', fx: () => [{ t: 'extra' }] });
K('f_intensificada', { n: 'Magia Intensificada', ic: 'target', cat: 'mag', cost: 2, tgt: 'self', bonus: true, anim: 'buff', sfx: 'buff', meta: true, d: 'Ação bônus. Na sua próxima magia, alvos testam com desvantagem[| e CD +2| e CD +4].', fx: (u, r) => [{ t: 'buff', st: 'meta', dur: 3, kind: 'int', val: [0, 2, 4][r - 1] }] });
K('f_fonte', { n: 'Fonte de Magia', ic: 'mpotion', passive: true, d: 'Recupera [+15%|+30%] de Feitiçaria após batalhas e [+1|+2] por turno em combate.', mods: (u, r) => ({ afterRes: 0.15 * r, manaRegen: r }) });
K('f_arquimago', { n: 'Arquimago do Sangue', ic: 'star', passive: true, d: 'Uma metamagia por turno custa 0.', mods: () => ({ freeMeta: 1 }) });
TREE('feiticeiro', [
  ['Linhagem Dracônica', '#f77622', 'scale', [['f_resiliencia', 1, 3], ['f_afinidade', 2, 3, 'f_resiliencia'], ['f_asas', 2, 2, 'f_resiliencia'], ['f_sopro', 3, 3, ['f_afinidade', 'f_asas']], ['f_presenca', 4, 2, 'f_sopro'], ['f_forma_dragao', 5, 1, 'f_presenca']]],
  ['Magia Selvagem', '#d68ee8', 'star', [['f_surto', 1, 3], ['f_mares', 2, 3, 'f_surto'], ['f_sorte', 2, 2, 'f_surto'], ['f_raio_caos', 3, 3, ['f_mares', 'f_sorte']], ['f_surto_controlado', 4, 2, 'f_raio_caos'], ['f_bombardeio', 5, 1, 'f_surto_controlado']]],
  ['Metamagia', '#4aa3e8', 'gear', [['f_potencializada', 1, 3], ['f_gemea', 2, 3, 'f_potencializada'], ['f_acelerada', 2, 2, 'f_potencializada'], ['f_intensificada', 3, 3, ['f_gemea', 'f_acelerada']], ['f_fonte', 4, 2, 'f_intensificada'], ['f_arquimago', 5, 1, 'f_fonte']]],
]);

// =================== BRUXO ===================
const slotLvl = (u) => Math.min(5, Math.ceil(u.lvl / 2)); // nível de magia do pacto
K('w_rajada', { n: 'Rajada Mística', ic: 'force', cat: 'mag', cost: 0, tgt: 'enemy', anim: 'eldritch', sfx: 'magic',
  d: 'Truque. Raios de força: 1d10 cada (2 raios no nível 5, 3 no 11, 4 no 17). Com Rajada Agonizante, +Carisma por raio.',
  fx: (u) => { const n = 1 + (u.lvl >= 5) + (u.lvl >= 11) + (u.lvl >= 17), ag = u.knows('w_rajada2') ? Math.max(0, u.mod('car')) : 0, md = u.rank('w_mente'); return [{ t: 'spell', dmg: '1d10' + (ag ? '+' + ag : ''), type: 'forca', hits: n, plus: md ? '1d' + [4, 6, 8][md - 1] : null, plusType: 'psiquico' }]; } });
K('w_maldicao', { n: 'Maldição', ic: 'curse', cat: 'mag', cost: 1, tgt: 'enemy', bonus: true, anim: 'curse', sfx: 'dark',
  d: 'Ação bônus. Amaldiçoa o alvo por 5 turnos: seus acertos causam +1d6 necrótico a ele e ele tem −1 nos testes.', fx: () => [{ t: 'status', st: 'amaldicoado', dur: 5, noSave: 1, pow: '1d6' }] });
K('w_tentaculos', { n: 'Braços de Hadar', ic: 'necro', cat: 'mag', cost: 1, tgt: 'enemies', anim: 'dark', sfx: 'dark',
  d: 'Tentáculos sombrios: todos os inimigos testam FOR contra 2d6 necrótico por nível do pacto (metade no sucesso).', fx: (u) => [{ t: 'spell', dmg: (1 + slotLvl(u)) + 'd6', type: 'necrotico', save: 'for', half: 1 }] });
K('w_rajada2', { n: 'Rajada Agonizante', ic: 'force', passive: true, d: 'Cada raio da Rajada Mística soma seu Carisma ao dano.' });
K('w_drenar', { n: 'Drenar Vida', ic: 'blood', cat: 'mag', cost: 1, tgt: 'enemy', anim: 'drain', sfx: 'dark', d: 'Ataque mágico: 5d8 necrótico; você recupera metade do dano causado.', fx: () => [{ t: 'spell', dmg: '5d8', type: 'necrotico', lifesteal: 0.5 }] });
// Abissal
K('w_bencao_obscuro', { n: 'Bênção do Obscuro', ic: 'fire', passive: true, d: 'Ao derrotar um inimigo, ganha Barreira de (Carisma + nível) ×[1|1,5|2].', hooks: { onKill: (B, u, r) => B.addBarrier(u, Math.round((u.mod('car') + u.lvl) * [1, 1.5, 2][r - 1])) } });
K('w_raio_infernal', { n: 'Raio Infernal', ic: 'fire', cat: 'mag', cost: 1, tgt: 'enemy', anim: 'fire', sfx: 'fire', d: 'O alvo testa DES contra [3d10|4d10|5d10] fogo (metade no sucesso).', fx: (u, r) => [{ t: 'spell', dmg: (r + 2) + 'd10', type: 'fogo', save: 'des', half: 1 }] });
K('w_sorte_obscuro', { n: 'Sorte do Obscuro', ic: 'coin', passive: true, d: '[+1|+2] em todos os testes de resistência[| e +1 de CA].', mods: (u, r) => ({ saveB: r, ca: r >= 2 ? 1 : 0 }) });
K('w_resistencia', { n: 'Resistência Abissal', ic: 'shieldb', passive: true, d: '[Resiste a fogo.|Resiste a fogo e necrótico.|Resiste a fogo e necrótico; +10% de vida.]', mods: (u, r) => ({ resist: r >= 2 ? ['fogo', 'necrotico'] : ['fogo'], hpPct: r >= 3 ? 0.1 : 0 }) });
K('w_chama_infernal', { n: 'Chama Infernal', ic: 'fire', cat: 'mag', cost: 1, tgt: 'enemies', anim: 'fireball', sfx: 'fire', d: 'Todos os inimigos testam DES contra [6d6|8d6] fogo (metade no sucesso).', fx: (u, r) => [{ t: 'spell', dmg: (r === 1 ? 6 : 8) + 'd6', type: 'fogo', save: 'des', half: 1 }] });
K('w_inferno', { n: 'Arremessar pelo Inferno', ic: 'skull', cat: 'mag', cost: 1, tgt: 'enemy', anim: 'dark', sfx: 'dark', once: true, d: '1x por batalha. O alvo é lançado ao inferno: 10d10 psíquico sem teste; se não for chefe, fica Atordoado por 1 turno.', fx: () => [{ t: 'dmg', amt: '10d10', type: 'psiquico', auto: 1, spell: 1 }, { t: 'status', st: 'atordoado', dur: 1, noSave: 1, noBoss: 1 }] });
// Arquifeérico
K('w_presenca', { n: 'Presença Feérica', ic: 'charm', cat: 'mag', cost: 0, tgt: 'enemies', anim: 'charm', sfx: 'magic', cdT: 3, d: 'Todos os inimigos testam SAB ou ficam Amedrontados por [1|1|2] turno(s). Recarga de 3 turnos.', fx: (u, r) => [{ t: 'status', st: 'amedrontado', dur: r >= 3 ? 2 : 1, save: 'sab' }] });
K('w_fuga', { n: 'Fuga Nebulosa', ic: 'hide', passive: true, d: 'Ao sofrer dano, [20%|30%|40%] de chance de ficar Oculto.', hooks: { onHurt: (B, u, src, r) => { if (u.hp > 0 && B.rng() < [0.2, 0.3, 0.4][r - 1]) B.addStatus(u, u, { id: 'oculto', dur: 2 }); } } });
K('w_sono', { n: 'Sono Feérico', ic: 'sleep', cat: 'mag', cost: 1, tgt: 'enemies', anim: 'sleep', sfx: 'magic', d: 'Todos os inimigos testam SAB ou ficam Adormecidos por [2|3] turnos.', fx: (u, r) => [{ t: 'status', st: 'adormecido', dur: r + 1, save: 'sab' }] });
K('w_encanto', { n: 'Encantamento', ic: 'charm', cat: 'mag', cost: 1, tgt: 'enemy', anim: 'charm', sfx: 'magic', d: 'O alvo testa SAB ou fica Encantado por [2|2|3] turnos, lutando por você. Não afeta chefes.', fx: (u, r) => [{ t: 'status', st: 'encantado', dur: r >= 3 ? 3 : 2, save: 'sab', noBoss: 1 }] });
K('w_imagens', { n: 'Imagens Ilusórias', ic: 'images', cat: 'mag', cost: 0, tgt: 'self', bonus: true, anim: 'magic', sfx: 'magic', cdT: 4, d: 'Ação bônus. Cria [3|4] imagens que fazem ataques errarem. Recarga de 4 turnos.', fx: (u, r) => [{ t: 'buff', st: 'imagens', dur: 9, val: r + 2 }] });
K('w_delirio', { n: 'Delírio Sombrio', ic: 'psychic', cat: 'mag', cost: 1, tgt: 'enemies', anim: 'psychic', sfx: 'dark', d: 'Todos os inimigos sofrem 4d10 psíquico e testam SAB: quem falha fica Encantado ou Amedrontado por 2 turnos.', fx: () => [{ t: 'dmg', amt: '4d10', type: 'psiquico', auto: 1, spell: 1 }, { t: 'status', st: 'rnd_mind', dur: 2, save: 'sab' }] });
// Grande Antigo
K('w_mente', { n: 'Mente Desperta', ic: 'psychic', passive: true, d: 'Cada raio da Rajada Mística causa [+1d4|+1d6|+1d8] psíquico[|| e sua CD aumenta em 1].', mods: (u, r) => ({ dc: r >= 3 ? 1 : 0 }) });
K('w_loucura', { n: 'Toque da Loucura', ic: 'psychic', cat: 'mag', cost: 1, tgt: 'enemy', anim: 'psychic', sfx: 'dark', d: 'O alvo testa SAB contra [3d6|4d6|5d6] psíquico; se falhar, ataca os próprios aliados por 1 turno.', fx: (u, r) => [{ t: 'spell', dmg: (r + 2) + 'd6', type: 'psiquico', save: 'sab', half: 1, onFail: [{ t: 'status', st: 'encantado', dur: 1, noSave: 1, noBoss: 1 }] }] });
K('w_escudo_entropico', { n: 'Escudo Entrópico', ic: 'shieldb', passive: true, d: 'Na 1ª rodada inimigos atacam você com desvantagem. Ao ser errado, [25%|50%] de chance de revidar com a Rajada.',
  hooks: { battleStart: (B, u) => B.addStatus(u, u, { id: 'esquiva', dur: 1 }), onMissed: (B, u, src, r) => { if (src && src.hp > 0 && B.rng() < 0.25 * r) B.useSkillFree(u, 'w_rajada', src, 'Escudo Entrópico!'); } } });
K('w_tentaculos_negros', { n: 'Tentáculos Negros', ic: 'root', cat: 'mag', cost: 1, tgt: 'enemies', anim: 'dark', sfx: 'dark', d: 'Todos os inimigos testam FOR contra [3d6|4d6|5d6] contundente e ficam Contidos se falharem.', fx: (u, r) => [{ t: 'spell', dmg: (r + 2) + 'd6', type: 'contundente', save: 'for', half: 1, onFail: [{ t: 'status', st: 'contido', dur: 2, noSave: 1 }] }] });
K('w_fome', { n: 'Fome de Hadar', ic: 'necro', cat: 'mag', cost: 1, tgt: 'enemies', anim: 'dark', sfx: 'dark', d: 'Escuridão faminta: todos os inimigos ficam Cegos e sofrem [2d6|3d6] frio por turno durante 2 turnos.', fx: (u, r) => [{ t: 'status', st: 'cego', dur: 2, noSave: 1 }, { t: 'status', st: 'queimando', dur: 2, noSave: 1, pow: (r + 1) + 'd6', type: 'frio', label: 'Fome de Hadar' }] });
K('w_servo', { n: 'Criar Servo', ic: 'eye', cat: 'mag', cost: 1, tgt: 'self', anim: 'summon', sfx: 'dark', once: true, d: '1x por batalha. Invoca um Servo do Abismo que luta por você até o fim da batalha.', fx: () => [{ t: 'summon', id: 'pet_servo' }] });
TREE('bruxo', [
  ['Patrono Abissal', '#e43b44', 'fire', [['w_bencao_obscuro', 1, 3], ['w_raio_infernal', 2, 3, 'w_bencao_obscuro'], ['w_sorte_obscuro', 2, 2, 'w_bencao_obscuro'], ['w_resistencia', 3, 3, ['w_raio_infernal', 'w_sorte_obscuro']], ['w_chama_infernal', 4, 2, 'w_resistencia'], ['w_inferno', 5, 1, 'w_chama_infernal']]],
  ['Patrono Arquifeérico', '#d68ee8', 'charm', [['w_presenca', 1, 3], ['w_fuga', 2, 3, 'w_presenca'], ['w_sono', 2, 2, 'w_presenca'], ['w_encanto', 3, 3, ['w_fuga', 'w_sono']], ['w_imagens', 4, 2, 'w_encanto'], ['w_delirio', 5, 1, 'w_imagens']]],
  ['O Grande Antigo', '#5fd3c7', 'eye', [['w_mente', 1, 3], ['w_loucura', 2, 3, 'w_mente'], ['w_escudo_entropico', 2, 2, 'w_mente'], ['w_tentaculos_negros', 3, 3, ['w_loucura', 'w_escudo_entropico']], ['w_fome', 4, 2, 'w_tentaculos_negros'], ['w_servo', 5, 1, 'w_fome']]],
]);

// =================== MAGO ===================
K('mg_raio_gelo', { n: 'Raio de Gelo', ic: 'ice', cat: 'mag', cost: 0, tgt: 'enemy', anim: 'icebolt', sfx: 'ice', d: 'Truque. Ataque mágico de frio (cresce com o nível) que deixa o alvo Lento por 1 turno.',
  fx: (u) => { const r = u.rank('mg_evocacao_potente'); return [{ t: 'spell', dmg: cd(u, 8) + (r ? '+' + Math.max(0, u.mod('int')) : ''), type: 'frio', onHit: [{ t: 'status', st: 'lento', dur: 1, noSave: 1 }] }]; } });
K('mg_misseis', { n: 'Mísseis Mágicos', ic: 'force', cat: 'mag', cost: 2, tgt: 'enemy', anim: 'missiles', sfx: 'magic', d: 'Dardos que nunca erram: 3d4+3 de força (+1 dardo a cada 4 níveis; +2/+4 com Mísseis Supremos).',
  costFn: (u) => (u.rank('mg_misseis_supremos') ? 1 : 2), fx: (u) => { const n = 3 + Math.floor(u.lvl / 4) + 2 * u.rank('mg_misseis_supremos'); return [{ t: 'dmg', amt: n + 'd4+' + n, type: 'forca', auto: 1, spell: 1 }]; } });
K('mg_armadura', { n: 'Armadura Arcana', ic: 'shieldb', cat: 'mag', cost: 2, tgt: 'ally', bonus: true, anim: 'buff', sfx: 'magic', d: 'Ação bônus. Um aliado fica Protegido (+3 de CA) por 5 turnos.', fx: () => [{ t: 'buff', st: 'protegido', dur: 5, val: 3 }] });
K('mg_teia', { n: 'Teia', ic: 'root', cat: 'mag', cost: 3, tgt: 'enemies', anim: 'web', sfx: 'magic', d: 'Teias grudentas: todos os inimigos testam DES ou ficam Contidos por 2 turnos.', fx: () => [{ t: 'status', st: 'contido', dur: 2, save: 'des' }] });
K('mg_bola_fogo', { n: 'Bola de Fogo', ic: 'fire', cat: 'mag', cost: 7, tgt: 'enemies', anim: 'fireball', sfx: 'fire', d: 'Explosão: todos os inimigos testam DES contra 8d6 fogo (+1d6 a cada 3 níveis acima do 5).', fx: (u) => [{ t: 'spell', dmg: (8 + Math.floor(Math.max(0, u.lvl - 5) / 3) + u.rank('mg_esculpir')) + 'd6', type: 'fogo', save: 'des', half: 1 }] });
K('mg_polimorfia', { n: 'Polimorfia', ic: 'sheep', cat: 'mag', cost: 7, tgt: 'enemy', anim: 'magic', sfx: 'magic', d: 'O alvo testa SAB ou vira uma ovelha inofensiva por 3 turnos (desfaz ao sofrer dano). Não afeta chefes.', fx: () => [{ t: 'status', st: 'ovelha', dur: 3, save: 'sab', noBoss: 1 }] });
// Evocação
K('mg_evocacao_potente', { n: 'Evocação Potente', ic: 'force', passive: true, d: 'Truques somam Inteligência ao dano[| e magias +10%| e magias +20%].', mods: (u, r) => ({ spellPct: [0, 0.1, 0.2][r - 1] }) });
K('mg_esfera', { n: 'Esfera Congelante', ic: 'ice', cat: 'mag', cost: 5, tgt: 'enemies', anim: 'ice', sfx: 'ice', d: 'Todos os inimigos testam CON contra [4d6|5d6|6d6] frio (metade no sucesso) e ficam Lentos se falharem.', fx: (u, r) => [{ t: 'spell', dmg: (r + 3 + u.rank('mg_esculpir')) + 'd6', type: 'frio', save: 'con', half: 1, onFail: [{ t: 'status', st: 'lento', dur: 1, noSave: 1 }] }] });
K('mg_esculpir', { n: 'Esculpir Magias', ic: 'gear', passive: true, d: 'Suas magias de área causam [+1|+2] dado(s) de dano.' });
K('mg_relampago', { n: 'Relâmpago', ic: 'bolt', cat: 'mag', cost: 7, tgt: 'enemies', anim: 'bolt', sfx: 'bolt', d: 'Uma linha de raios: todos os inimigos testam DES contra [8d6|9d6|10d6] elétrico.', fx: (u, r) => [{ t: 'spell', dmg: (r + 7 + u.rank('mg_esculpir')) + 'd6', type: 'raio', save: 'des', half: 1 }] });
K('mg_misseis_supremos', { n: 'Mísseis Supremos', ic: 'force', passive: true, d: 'Mísseis Mágicos dispara [+2|+4] dardos e custa 1 a menos.' });
K('mg_meteoros', { n: 'Chuva de Meteoros', ic: 'fire', cat: 'mag', cost: 14, tgt: 'enemies', anim: 'meteor', sfx: 'fire', d: 'Meteoros caem do céu: todos os inimigos testam DES contra 10d6 fogo + 10d6 contundente.', fx: () => [{ t: 'spell', dmg: '10d6', type: 'fogo', plus: '10d6', plusType: 'contundente', save: 'des', half: 1 }] });
// Abjuração
K('mg_protecao_arcana', { n: 'Proteção Arcana', ic: 'shieldb', passive: true, d: 'Começa as batalhas com Barreira de (2×nível + INT) ×[1|1,5|2].', hooks: { battleStart: (B, u, r) => B.addBarrier(u, Math.round((2 * u.lvl + Math.max(0, u.mod('int'))) * [1, 1.5, 2][r - 1]), true) } });
K('mg_contramagica', { n: 'Contramágica', ic: 'silence', cat: 'mag', cost: 3, tgt: 'enemy', anim: 'magic', sfx: 'debuff', d: 'Remove os efeitos positivos do alvo, que testa INT ou fica Silenciado por [1|2|2] turno(s).[|| Sem teste, exceto chefes.]', fx: (u, r) => [{ t: 'dispel' }, { t: 'status', st: 'silenciado', dur: r >= 2 ? 2 : 1, save: 'int', autoNonBoss: r >= 3 }] });
K('mg_escudo', { n: 'Escudo', ic: 'shield', cat: 'mag', cost: 2, tgt: 'ally', bonus: true, anim: 'buff', sfx: 'magic', d: 'Ação bônus. Um aliado ganha +5 de CA por [1|2] turno(s).', fx: (u, r) => [{ t: 'buff', st: 'protegido', dur: r, val: 5 }] });
K('mg_globo', { n: 'Globo de Invulnerabilidade', ic: 'shieldb', cat: 'mag', cost: 6, tgt: 'allies', anim: 'holy', sfx: 'magic', d: 'Todos os aliados ganham Barreira de [2d10|3d10|4d10] + Inteligência.', fx: (u, r) => [{ t: 'barrier', amt: (r + 1) + 'd10', mod: 1 }] });
K('mg_abjuracao', { n: 'Abjuração Aprimorada', ic: 'shield', passive: true, d: '[+2|+4] nos testes contra magia[| e resistência a psíquico].', mods: (u, r) => ({ saveMagic: 2 * r, resist: r >= 2 ? ['psiquico'] : [] }) });
K('mg_santuario', { n: 'Santuário Arcano', ic: 'shieldb', cat: 'mag', cost: 10, tgt: 'allies', anim: 'holy', sfx: 'holy', once: true, d: '1x por batalha. Remove efeitos negativos da party, deixa todos Intocáveis por 1 turno e dá Barreira de 50% da vida máxima.', fx: () => [{ t: 'cleanse', n: 99 }, { t: 'buff', st: 'imune', dur: 1 }, { t: 'barrier', pctMax: 0.5 }] });
// Necromancia
K('mg_colheita', { n: 'Colheita Sinistra', ic: 'skull', passive: true, d: 'Ao derrotar um inimigo com magia, recupera (nível/2 + INT) ×[1|2|3] de vida.', hooks: { onKill: (B, u, r, info) => { if (info && info.spell) B.healUnit(u, u, Math.round((u.lvl / 2 + Math.max(0, u.mod('int'))) * r), 'Colheita'); } } });
K('mg_toque', { n: 'Toque Necrótico', ic: 'necro', cat: 'mag', cost: 3, tgt: 'enemy', anim: 'drain', sfx: 'dark', d: 'Ataque mágico: [3d8|4d8|5d8] necrótico e o alvo não pode ser curado por 2 turnos.', fx: (u, r) => [{ t: 'spell', dmg: (r + 2) + 'd8', type: 'necrotico', onHit: [{ t: 'status', st: 'semcura', dur: 2, noSave: 1 }] }] });
K('mg_animar', { n: 'Animar Mortos', ic: 'bone', cat: 'mag', cost: 5, tgt: 'self', anim: 'summon', sfx: 'dark', once: true, d: '1x por batalha. Ergue [1|2] esqueleto(s) que lutam por você.', fx: (u, r) => [{ t: 'summon', id: 'pet_esqueleto' }].concat(r >= 2 ? [{ t: 'summon', id: 'pet_esqueleto' }] : []) });
K('mg_debilitante', { n: 'Raio Debilitante', ic: 'weak', cat: 'mag', cost: 3, tgt: 'enemy', anim: 'drain', sfx: 'dark', d: 'Ataque mágico: 2d8 necrótico e o alvo fica Enfraquecido (−35% de dano) por [2|3|3] turnos.[|| Também Exposto.]', fx: (u, r) => [{ t: 'spell', dmg: '2d8', type: 'necrotico', onHit: [{ t: 'status', st: 'enfraquecido', dur: r >= 2 ? 3 : 2, noSave: 1, val: 0.35 }].concat(r >= 3 ? [{ t: 'status', st: 'exposto', dur: 3, val: 2, noSave: 1 }] : []) }] });
K('mg_aura_morte', { n: 'Aura da Morte', ic: 'necro', passive: true, d: 'Inimigos sofrem [1d6|2d6] necrótico no início dos turnos deles.', mods: (u, r) => ({ deathAura: r + 'd6' }) });
K('mg_dedo', { n: 'Dedo da Morte', ic: 'skull', cat: 'mag', cost: 12, tgt: 'enemy', anim: 'drain', sfx: 'dark', d: 'O alvo testa CON contra 7d8+30 necrótico (metade no sucesso). Se morrer, ergue-se como zumbi aliado.', fx: () => [{ t: 'spell', dmg: '7d8+30', type: 'necrotico', save: 'con', half: 1, onKill: [{ t: 'summon', id: 'pet_zumbi' }] }] });
TREE('mago', [
  ['Escola de Evocação', '#f77622', 'fire', [['mg_evocacao_potente', 1, 3], ['mg_esfera', 2, 3, 'mg_evocacao_potente'], ['mg_esculpir', 2, 2, 'mg_evocacao_potente'], ['mg_relampago', 3, 3, ['mg_esfera', 'mg_esculpir']], ['mg_misseis_supremos', 4, 2, 'mg_relampago'], ['mg_meteoros', 5, 1, 'mg_misseis_supremos']]],
  ['Escola de Abjuração', '#4aa3e8', 'shieldb', [['mg_protecao_arcana', 1, 3], ['mg_contramagica', 2, 3, 'mg_protecao_arcana'], ['mg_escudo', 2, 2, 'mg_protecao_arcana'], ['mg_globo', 3, 3, ['mg_contramagica', 'mg_escudo']], ['mg_abjuracao', 4, 2, 'mg_globo'], ['mg_santuario', 5, 1, 'mg_abjuracao']]],
  ['Escola de Necromancia', '#b55088', 'skull', [['mg_colheita', 1, 3], ['mg_toque', 2, 3, 'mg_colheita'], ['mg_animar', 2, 2, 'mg_colheita'], ['mg_debilitante', 3, 3, ['mg_toque', 'mg_animar']], ['mg_aura_morte', 4, 2, 'mg_debilitante'], ['mg_dedo', 5, 1, 'mg_aura_morte']]],
]);

// descrição com o rank atual: "[a|b|c]" vira o valor do rank (ou "a/b/c" quando r = 0)
G.D.skDesc = function (sk, r, showAll) {
  return (sk.d || '').replace(/\[([^\]]*)\]/g, (m, inner) => {
    const parts = inner.split('|');
    if (showAll || !r) return parts.filter((p) => p && p !== '—').join(' / ');
    const v = parts[Math.min(r, parts.length) - 1];
    return v === '—' ? '' : v;
  }).replace(/\s+\./g, '.').replace(/\s{2,}/g, ' ').trim();
};

}
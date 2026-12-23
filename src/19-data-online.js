// =====================================================================
//  ELDORIA · modo online — o mundo da Fenda (dados)
//  Bastião (cidade), quatro regiões selvagens, quatro masmorras que mudam
//  todo dia, a Fenda Infinita, chefes, lojas, contratos, missões e falas.
//  A história explica a regra: quem cruza a Fenda vira um "eco", igual ao
//  herói de lá, mas com caminho próprio.
// =====================================================================
{ // escopo próprio
const V = G.D.NPCLOOK, P = G.D.PEOPLE, W = () => G.S.World;
const { say, N, ch, IF, END } = G.D.dlgKit;
const person = (id, n, look) => (P[id] = { n, look });

// ============================ CHEFES ============================
const atkS = (n, fx, o) => Object.assign({ n, w: 1, tgt: 'enemy', fx }, o || {});
const st = (s, dur, save, o) => Object.assign({ t: 'status', st: s, dur, save }, o || {});
const buff = (s, dur, val) => ({ t: 'buff', st: s, dur, val });
const BOSS = (id, o) => (G.D.MON[id] = Object.assign({ id, lvl: 1, hp: 10, ca: 10, atk: 3, dmg: '1d6', dtype: 'cortante', vel: 8, xp: 10, gold: [1, 4], tags: [], saves: [], skills: [], drops: [], atkName: 'Ataque', boss: 1, online: 1 }, o));
BOSS('matriarca', { n: 'Matriarca Presa-Velha', art: 'boar', pal: { a: '#4a3226', b: '#2e1f18', c: '#9a7a4a', d: '#c98a7a', e: '#fee761' }, s: 1.9, lvl: 5, hp: 82, ca: 12, atk: 5, dmg: '1d10+3', dtype: 'perfurante', vel: 8, xp: 420, gold: [70, 100], tags: ['fera'], lr: 1, atkName: 'Presas',
  skills: [atkS('Investida', [{ t: 'atk', plus: '1d8', onHit: [st('caido', 1, 'for')] }], { w: 1, cd: 3, anim: 'charge' }),
    atkS('Berro da Toca', [st('amedrontado', 1, 'sab')], { w: 0.6, cd: 4, tgt: 'enemies', anim: 'shout', sfx: 'debuff' }),
    atkS('Couro Grosso', [buff('protegido', 2, 2)], { w: 0.4, cd: 4, tgt: 'self', anim: 'shout', sfx: 'buff' })],
  phases: [{ at: 0.45, msg: 'A Matriarca bate as patas no chão e a toca inteira treme!', fx: [buff('fortalecido', 99, 2)] }], drops: [['presa', 2], ['pele_lobo', 1]] });
BOSS('aracna', { n: 'Aracna, a Tecelã', art: 'spider', pal: { a: '#3b1f52', c: '#8a4bd1', d: '#d68ee8', e: '#63c74d' }, s: 2.1, lvl: 10, hp: 190, ca: 15, atk: 8, dmg: '2d6+4', dtype: 'perfurante', vel: 13, xp: 1500, gold: [180, 260], tags: ['fera', 'corrompido'], lr: 2, saves: ['des'], atkName: 'Quelíceras',
  skills: [atkS('Veneno da Tecelã', [{ t: 'atk', onHit: [st('envenenado', 2, 'con', { pow: '1d8' })] }], { w: 1, cd: 2, anim: 'claw' }),
    atkS('Mar de Teias', [st('contido', 1, 'des')], { w: 0.8, cd: 4, tgt: 'enemies', anim: 'web', sfx: 'debuff' }),
    atkS('Casulo de Seda', [{ t: 'heal', pctMax: 0.08 }, buff('protegido', 2, 2)], { w: 0.7, cd: 5, tgt: 'self', anim: 'heal', sfx: 'heal', cond: (B, u) => u.hp < u.maxHp * 0.6 })],
  phases: [{ at: 0.5, msg: 'Aracna sobe pela própria teia e volta com as presas brilhando!', fx: [buff('acelerado', 4), { t: 'barrier', amt: '20' }] }], drops: [['seda_aranha', 3], ['fragmento_arcano', 1]] });
BOSS('hrimgar', { n: 'Hrimgar, Asa de Geada', art: 'dragon', pal: { a: '#5fb4e8', c: '#c7f6ff', b: '#2a6fb0', d: '#2a4f9a', e: '#ffffff' }, lvl: 15, hp: 330, ca: 17, atk: 10, dmg: '2d10+5', vel: 13, xp: 4200, gold: [420, 560], tags: ['dragao'], lr: 2, immune: ['frio'], vuln: ['fogo'], saves: ['con', 'sab'], atkName: 'Garras de Gelo',
  skills: [atkS('Sopro de Geada', [{ t: 'spell', dmg: '6d6', type: 'frio', save: 'con', half: 1, onFail: [st('lento', 2, null, { noSave: 1 })] }], { w: 1.1, cd: 3, tgt: 'enemies', anim: 'ice', sfx: 'ice' }),
    atkS('Bater de Asas', [{ t: 'atk', mult: 0.7, onHit: [st('caido', 1, 'for')] }], { w: 0.8, cd: 3, tgt: 'enemies', anim: 'sweep' }),
    atkS('Rugido do Inverno', [st('amedrontado', 2, 'sab')], { w: 0.5, cd: 5, tgt: 'enemies', anim: 'shout', sfx: 'debuff' })],
  phases: [{ at: 0.5, msg: 'Hrimgar cobre as próprias feridas com gelo azul!', fx: [{ t: 'barrier', amt: '45' }, buff('fortalecido', 99, 2)] }], drops: [['mithril', 2], ['gema', 1]] });
BOSS('devorador_estrelas', { n: 'O Devorador de Estrelas', art: 'eye', pal: { a: '#1c1428', c: '#5e3a80', b: '#120c1a', d: '#2ce8f5' }, s: 2.1, lvl: 20, hp: 560, ca: 19, atk: 12, dmg: '3d10+6', dtype: 'psiquico', vel: 14, xp: 9000, gold: [900, 1200], tags: ['vazio'], lr: 3, saves: ['des', 'con', 'int', 'sab', 'car'], resist: ['psiquico', 'necrotico'], immuneSt: ['caido', 'contido', 'adormecido', 'ovelha'], ranged: 1, atkName: 'Olhar Faminto',
  skills: [atkS('Chuva de Estrelas Mortas', [{ t: 'spell', dmg: '7d8', type: 'forca', save: 'des', half: 1 }], { w: 1, cd: 3, tgt: 'enemies', anim: 'magic', sfx: 'magic' }),
    atkS('Engolir a Luz', [{ t: 'spell', dmg: '5d8', type: 'necrotico', lifesteal: 1 }], { w: 0.9, cd: 2, anim: 'drain', sfx: 'dark' }),
    atkS('Silêncio do Céu', [st('silenciado', 1, 'int')], { w: 0.5, cd: 4, tgt: 'enemies', anim: 'psychic', sfx: 'debuff' }),
    atkS('Peso do Nada', [st('exposto', 2, 'con', { val: 3 })], { w: 0.5, cd: 4, anim: 'dark', sfx: 'debuff' })],
  phases: [{ at: 0.66, msg: 'O Devorador abre uma segunda pálpebra. As estrelas dentro dele se apagam uma a uma.', fx: [{ t: 'barrier', amt: '70' }] }, { at: 0.33, msg: 'O céu se dobra na direção do Devorador!', fx: [buff('fortalecido', 99, 3), buff('acelerado', 3)] }], drops: [['cristal_vazio', 2], ['gema', 2]] });
// guardiões da Fenda Infinita, um a cada cinco andares (depois recomeçam, mais fortes)
G.D.FENDA_CHEFES = ['rei_ratos', 'matriarca', 'aracna', 'hrimgar', 'devorador_estrelas', 'guardiao_ossos'];

// ============================ MASMORRAS ============================
// porta: casa em frente à entrada. As letras são da legenda dos mapas (27-sys-world.js).
G.D.MASMORRAS = {
  m1: { n: 'Toca da Matriarca', andares: 3, lvl: [2, 3, 4], chefe: 'matriarca', nvChefe: 5, porta: ['on_campos', 11, 41],
    mons: ['rato_gigante', 'morcego', 'aranha', 'fungo', 'slime', 'goblin'], cova: 1, biome: 'cave', bbiome: 'cave', nat: 'cave', wall: 'cave', dark: 0.5, luz: 't', chao2: '{', solidos: ['G', 'O', 'r', 'x'], soltos: ['o', ';', '`', "'"], poca: '~' },
  m2: { n: 'Ninho da Tecelã', andares: 3, lvl: [6, 7, 9], chefe: 'aracna', nvChefe: 10, porta: ['on_bosque', 59, 45],
    mons: ['aranha', 'gosma_acida', 'fada_corrompida', 'lobo_sombrio', 'aranha_fase', 'ente', 'fungo', 'xama_goblin'], cova: 1, biome: 'ruins', bbiome: 'ruins', nat: 'moss', wall: 'ruins', dark: 0.52, tint: 'rgba(60,120,60,0.10)', luz: 'E', chao2: '+', solidos: ['O', 'I', 'M', 'G'], soltos: ['>', '`', ';', '/'], poca: '~' },
  m3: { n: 'Cripta de Geada', andares: 3, lvl: [11, 12, 14], chefe: 'hrimgar', nvChefe: 15, porta: ['on_serra', 11, 13],
    mons: ['kobold', 'lobo_inverno', 'golem_cristal', 'espectro', 'sentinela', 'yeti', 'elemental_terra'], biome: 'crypt', bbiome: 'mountain', nat: 'ice', wall: 'ice', dark: 0.42, tint: 'rgba(80,150,220,0.12)', luz: 't', chao2: '*', solidos: ['J', 'I', '§', 'p'], soltos: [';', "'", 'o'], legend: { '§': [null, 'ice_rock'] }, poca: '~' },
  m4: { n: 'Cidadela Estilhaçada', andares: 3, lvl: [16, 17, 19], chefe: 'devorador_estrelas', nvChefe: 20, porta: ['on_vazio', 36, 8],
    mons: ['cao_vazio', 'sombra_faminta', 'cavaleiro_corrompido', 'inquisidor', 'olho_abissal', 'golem_ferro', 'abominacao'], biome: 'void', bbiome: 'void', nat: 'obsidian', wall: 'void', dark: 0.5, tint: 'rgba(120,60,180,0.12)', luz: 't', chao2: '%', solidos: ['C', 'I', 'S', '§'], soltos: ["'", ';', '¤'], legend: { '§': [null, 'pillar_b'], '¤': [null, 'voidcrack'], '≈': ['voidpool', null] }, poca: '≈' },
  fx: { n: 'Fenda Infinita', andares: 250, porta: ['on_bastiao', 27, 13], fenda: 1 },
};

// ============================ LOJAS ============================
Object.assign(G.D.SHOPS, {
  on_loja: { n: 'Botica da Filó', lvl: 1, cons: ['pocao', 'pocao_maior', 'pocao_superior', 'eter', 'eter_maior', 'antidoto', 'fenix', 'racao', 'tonico', 'elixir', 'fogo_alquimico', 'agua_benta', 'bomba_fumaca', 'pedra_afiar', 'pergaminho_retorno'], eq: ['roupa', 'manto', 'capuz', 'chapeu_mago', 'diadema', 'sandalias', 'botas_couro', 'anel', 'amuleto', 'simbolo', 'alaude', 'orbe', 'tomo', 'cajado'], buy: 1 },
  on_forja: { n: 'Forja da Brunna', lvl: 1, eq: ['adaga', 'clava', 'maca', 'lanca', 'espada_curta', 'espada_longa', 'espada_grande', 'machado', 'machado_grande', 'martelo_guerra', 'rapieira', 'cimitarra', 'alabarda', 'arco_curto', 'arco_longo', 'besta_leve', 'faixas', 'couro', 'couro_batido', 'gibao_peles', 'camisao_malha', 'cota_malha', 'cota_escamas', 'meia_armadura', 'placas', 'escudo', 'broquel', 'elmo', 'grevas'], smith: 1 },
});

// ============================ GENTE ============================
person('on_nara', 'Capitã Nara', V('#2a4f9a', '#1a1423', 'braids', { skin: '#8a5a3c', pads: '#c0cbdc', belt: '#feae34', cape: '#a22633', weapon: 'spear' }));
person('on_filo', 'Filó, a Boticária', V('#3e8948', '#a8452a', 'bun', { skin: '#f6cfa8', robe: true, robeColor: '#2e6b3a', belt: '#feae34', blush: 1 }));
person('on_brunna', 'Brunna, a Ferreira', V('#5e3a28', '#c9862e', 'ponytail', { skin: '#e8a77e', sleeves: 'skin', wide: 1, belt: '#3e2731', weapon: 'hammer' }));
person('on_iuna', 'Mestra Iúna', V('#6b2d7a', '#e6e0d4', 'long', { skin: '#c0805a', robe: true, robeColor: '#4a1f5a', trim: '#d68ee8', weapon: 'staff', orb: '#d68ee8' }));
person('on_caco', 'Caco, Vigia da Fenda', V('#3a4466', '#3e2731', 'wild', { skin: '#e8a77e', cape: '#5e3a80', hat: { t: 'hood', c: '#5e3a80' }, weapon: 'spear' }));
person('on_penha', 'Penha, a Arquivista', V('#8f6c3a', '#c0cbdc', 'bun', { skin: '#e8b48a', robe: true, robeColor: '#6b4527', belt: '#f4ecd8' }));

// ============================ BASTIÃO DA FENDA ============================
const npc = (id, x, y, o) => Object.assign({ id, t: 'npc', x, y, dir: 0, dlg: id, who: id, name: P[id].n, look: P[id].look }, o || {});
const fechada = (x, y, text) => ({ t: 'obj', x, y, art: 'none', solid: 1, keepObj: 1, text });
G.D.MAPS.on_bastiao = {
  id: 'on_bastiao', name: 'Bastião da Fenda', region: 'Mundo online', biome: 'village', nat: 'grass', music: 'cidade', town: true, safe: true, online: 1, wall: 'castle', floor: 'cobble', bdef: 'stone',
  start: [27, 23, 0], travel: [27, 23, 0],
  ascii: () => {
    const p = W().Painter(54, 42, '.');
    p.border('T', 3, [[26, 37, 3, 5]]);
    // muralha com o portão ao sul
    p.rect(5, 4, 44, 2, '#'); p.rect(5, 35, 44, 2, '#'); p.rect(5, 4, 1, 33, '#'); p.rect(48, 4, 1, 33, '#');
    p.rect(26, 35, 3, 2, '=');
    // plataforma da Fenda
    p.rect(20, 7, 15, 8, '+'); p.rect(22, 8, 11, 6, '-');
    for (const [x, y] of [[21, 8], [33, 8], [21, 13], [33, 13]]) p.set(x, y, 'I');
    for (const [x, y] of [[23, 9], [31, 9]]) p.set(x, y, 'E');
    p.set(20, 6, 'N').set(34, 6, 'N').set(24, 6, 'N').set(30, 6, 'N');
    // praça
    p.rect(18, 17, 19, 12, '='); p.rect(26, 14, 3, 4, '='); p.rect(26, 28, 3, 14, '=');
    p.set(27, 26, 'F');
    for (const [x, y] of [[18, 17], [36, 17], [18, 28], [36, 28], [25, 33], [29, 33]]) p.set(x, y, 'L');
    p.set(20, 27, 'e').set(21, 27, 'e').set(33, 27, 'e').set(34, 27, 'e');
    // casas
    const d1 = p.house('loja', 8, 9, 8, 3, 4, 'green', 2), d2 = p.house('forja', 38, 9, 8, 3, 3, 'stone', 2), d3 = p.house('casa', 8, 24, 9, 3, 4, 'red', 2), d4 = p.house('quartel', 38, 24, 9, 3, 4, 'blue', 2);
    p.rect(9, 14, 6, 2, '='); p.line(14, 15, 18, 19, '=', 2);
    p.rect(38, 14, 8, 2, '='); p.line(37, 15, 36, 19, '=', 2);
    p.rect(9, 29, 9, 1, '='); p.rect(17, 27, 1, 3, '=');
    p.rect(37, 29, 9, 1, '='); p.rect(37, 27, 1, 3, '=');
    p.set(10, 14, 'm').set(13, 14, 'm').set(8, 14, 'r').set(8, 15, 'x');
    p.set(45, 14, 'k').set(44, 15, 'A').set(46, 15, 'r').set(38, 15, '<');
    // campo de treino
    p.frame(37, 30, 10, 5, 'f'); p.rect(38, 31, 8, 3, ':'); p.set(41, 30, ':').set(42, 30, ':');
    p.set(39, 32, 'K').set(44, 32, 'K');
    // horta
    p.frame(7, 30, 10, 5, 'f'); p.rect(8, 31, 8, 3, 'X'); p.set(12, 30, ':'); p.set(11, 32, 'K');
    p.set(22, 31, 'h').set(23, 31, 'h').set(31, 31, 'x').set(32, 31, 'r').set(32, 32, 'x');
    p.scatter(6, 6, 42, 29, 'T', 0.045, 31); p.scatter(6, 6, 42, 29, ',', 0.07, 32); p.scatter(6, 6, 42, 29, 'B', 0.03, 33); p.scatter(6, 6, 42, 29, '"', 0.05, 34);
    p.rect(26, 37, 3, 5, ':');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 26, y: 41, w: 3, to: 'on_campos', tx: 34, ty: 2, dir: 0 },
    { id: 'fenda', t: 'obj', x: 27, y: 10, art: 'portal', solid: 1, script: 'on_fenda' },
    { id: 'viagem', t: 'obj', x: 21, y: 20, art: 'crystal', color: '#5fd3c7', solid: 1, script: 'on_viagem' },
    { id: 'estatua', t: 'save', x: 33, y: 20, art: 'statue' },
    { id: 'quadro', t: 'board', x: 24, y: 18, town: 'on_bastiao' },
    { t: 'sign', x: 29, y: 18, text: 'Bastião da Fenda. Norte: a Fenda Infinita. Sul: Campos Partidos e a Toca da Matriarca. As masmorras mudam todos os dias às 6 h.' },
    { t: 'sign', x: 25, y: 31, text: 'Contratos no quadro da praça. Aceite, cumpra e volte aqui para receber.' },
    npc('on_nara', 27, 19), npc('on_caco', 25, 12, { dir: 2 }), npc('on_filo', 12, 15), npc('on_brunna', 42, 15), npc('on_iuna', 41, 32), npc('on_penha', 30, 23, { dir: 1 }),
    fechada(12, 13, 'A botica atende aqui fora. Fale com a Filó.'), fechada(41, 13, 'Um calor de fornalha sai pela porta. A Brunna atende aqui fora.'),
    fechada(12, 28, 'Uma placa diz: "Alojamento. Botas do lado de fora, por favor."'), fechada(42, 28, 'O quartel da guarda do Bastião. Ouve-se alguém roncar.'),
  ],
};

// ============================ REGIÕES SELVAGENS ============================
const boca = (tema, x, y) => ({ id: 'porta_' + tema, t: 'warp', x, y, dir: 0, door: 1, art: 'boca', get to() { return G.S.Dungeon.id(tema, 1, G.S.Online.dia()); }, get tx() { return G.S.Dungeon.garante(this.to).start[0]; }, get ty() { return G.S.Dungeon.garante(this.to).start[1]; } });
const mon = (id, x, y, group, wander) => ({ id, t: 'enemy', x, y, mon: group[0][0], group, wander: wander == null ? 3 : wander, volta: 150 });
const bau = (id, x, y, loot, lock) => ({ id, t: 'chest', x, y, loot, lock });
const erva = (id, x, y, item) => ({ id, t: 'item', x, y, item: item || 'erva_lunar', n: 1 });
const GRUTA = ['^^^^^^^', '^^^^^^^', '^^...^^', '??...??'];

G.D.MAPS.on_campos = {
  id: 'on_campos', name: 'Campos Partidos', region: 'Nível 1 a 4', biome: 'field', nat: 'grass', music: 'campo', discXP: 30, lvl: [1, 4], online: 1,
  gen: {
    w: 72, h: 54, seed: 4177, trees: ['tree', 'tree', 'bush', 'pine'], density: 0.27, scale: 0.12,
    ponds: [[54, 20, 5, 3], [30, 44, 4, 3]], shore: 'sand', rivers: [{ pts: [[0, 24], [12, 23], [22, 30], [36, 32], [50, 33], [60, 42], [71, 44]], w: 2 }],
    patches: [{ g: 'grass2', scale: 0.08, th: 0.64, seed: 5 }],
    paths: [[[35, 0], [35, 10], [33, 20], [35, 30], [48, 27], [60, 28], [71, 28]], [[34, 18], [22, 20], [15, 30], [18, 38], [16, 43], [11, 43]], [[35, 30], [38, 40], [46, 47]]],
    pathW: 2, path: 'dirt', clear: [[34, 20, 3], [11, 43, 2], [47, 47, 3], [60, 28, 2], [35, 2, 2], [69, 28, 2]],
    stamps: [{ x: 8, y: 38, rows: GRUTA }, { x: 44, y: 44, rows: ['o.;.o', '.....', "'.o.;", '.....'] }, { x: 60, y: 5, rows: ['ffffff', 'fXXXXf', 'fXXKXf', 'fXXXXf', 'ff..ff'] }],
    deco: { flower: 0.05, tallgrass: 0.09, rock: 0.015, voidcrack: 0.004 },
  },
  ents: [
    { t: 'warp', x: 34, y: 0, w: 3, to: 'on_bastiao', tx: 26, ty: 40, dir: 3 },
    { t: 'warp', x: 71, y: 27, h: 3, to: 'on_bosque', tx: 2, ty: 27, dir: 2 },
    boca('m1', 11, 40),
    { id: 'luz1', t: 'save', x: 14, y: 43, art: 'statue' },
    { t: 'sign', x: 37, y: 8, text: 'Norte: Bastião. Sudoeste: Toca da Matriarca (nível 2 a 5). Leste: Bosque Sussurrante, para quem já passou do nível 5.' },
    { t: 'sign', x: 13, y: 42, text: 'Toca da Matriarca. Três andares, uma chefe. Vá com amigos, ou vá com poções.' },
    mon('e1', 27, 9, [['slime', 1]]), mon('e2', 45, 8, [['rato_gigante', 1]]), mon('e3', 21, 14, [['lobo', 1]]), mon('e4', 48, 14, [['slime', 1], ['slime', 1]]), mon('e5', 39, 19, [['morcego', 1]]),
    mon('e6', 61, 13, [['javali', 2]]), mon('e7', 11, 12, [['fungo', 2]]), mon('e8', 27, 25, [['aranha', 2]]), mon('e9', 46, 23, [['lobo', 2], ['lobo', 1]]), mon('e10', 61, 23, [['goblin', 3]]),
    mon('e11', 10, 29, [['javali', 2], ['slime', 2]]), mon('e12', 24, 37, [['esqueleto', 3]]), mon('e13', 41, 38, [['goblin', 3], ['goblin', 3]]), mon('e14', 55, 36, [['aranha', 3], ['aranha', 3]]),
    mon('e15', 20, 47, [['lobo', 3], ['lobo', 3]]), mon('e16', 62, 48, [['bandido', 4]]), mon('e17', 47, 50, [['esqueleto', 3], ['esqueleto_arqueiro', 3]], 2), mon('e18', 65, 35, [['fogo_fatuo', 3]]),
    bau('onc_b1', 62, 8, [['gen', 2, null], ['gold', 25]]), bau('onc_b2', 5, 6, [['pocao', 2], ['gold', 20]]), bau('onc_b3', 45, 47, [['gen', 4, 'incomum'], ['gold', 45]]), bau('onc_b4', 66, 50, [['gen', 4, null], ['eter', 1]], 12),
    erva('i1', 18, 8), erva('i2', 51, 26), erva('i3', 33, 49), erva('i4', 6, 35), erva('i5', 56, 45, 'minerio_ferro'),
  ],
};
G.D.MAPS.on_bosque = {
  id: 'on_bosque', name: 'Bosque Sussurrante', region: 'Nível 5 a 9', biome: 'forest', nat: 'grass2', music: 'floresta', discXP: 180, lvl: [5, 9], online: 1, tint: 'rgba(30,60,80,0.16)',
  gen: {
    w: 72, h: 56, seed: 9123, trees: ['ltree', 'tree', 'tree', 'mushtree'], density: 0.36, scale: 0.13,
    ponds: [[20, 14, 6, 3], [44, 40, 5, 4], [12, 44, 3, 3]], rivers: [{ pts: [[20, 0], [22, 14], [30, 26], [42, 38], [44, 55]], w: 2 }],
    patches: [{ g: 'grass', scale: 0.1, th: 0.62, seed: 8 }],
    paths: [[[0, 28], [14, 28], [28, 24], [40, 20], [52, 12], [60, 0]], [[40, 20], [50, 30], [53, 38], [53, 47], [59, 47]], [[28, 24], [24, 38], [16, 48]]],
    pathW: 2, path: 'dirt', clear: [[40, 20, 3], [59, 47, 2], [16, 48, 3], [28, 24, 2], [2, 28, 2], [60, 2, 2]],
    stamps: [{ x: 56, y: 42, rows: GRUTA }, { x: 13, y: 46, rows: ['I+++I', '+?a?+', '+???+', 'I+?+I'] }],
    deco: { flower: 0.03, tallgrass: 0.08, mushroom: 0.04, rock: 0.01, roots: 0.01 },
  },
  ents: [
    { t: 'warp', x: 0, y: 27, h: 3, to: 'on_campos', tx: 69, ty: 27, dir: 1 },
    { t: 'warp', x: 59, y: 0, w: 3, to: 'on_serra', tx: 34, ty: 53, dir: 3 },
    boca('m2', 59, 44),
    { id: 'luz1', t: 'save', x: 62, y: 47, art: 'statue' }, { id: 'luz2', t: 'save', x: 4, y: 25, art: 'statue' },
    { t: 'sign', x: 5, y: 30, text: 'Bosque Sussurrante. As árvores repetem o que ouvem. Sudeste: Ninho da Tecelã (nível 6 a 10). Nordeste: Serra Gélida.' },
    { t: 'sign', x: 57, y: 47, text: 'Ninho da Tecelã. Se a teia tremer, já é tarde.' },
    mon('e1', 9, 22, [['lobo_atroz', 5]]), mon('e2', 11, 35, [['goblin', 5], ['xama_goblin', 5]]), mon('e3', 22, 30, [['bandido', 5], ['arqueiro', 5]]), mon('e4', 28, 18, [['gosma_acida', 6]]), mon('e5', 35, 28, [['lobo_atroz', 5], ['lobo_atroz', 6]]),
    mon('e6', 36, 10, [['fogo_fatuo', 6], ['fogo_fatuo', 6]]), mon('e7', 46, 16, [['lobo_sombrio', 7]]), mon('e8', 48, 25, [['fada_corrompida', 7]]), mon('e9', 60, 8, [['harpia', 8]]), mon('e10', 54, 33, [['aranha_fase', 8]]),
    mon('e11', 64, 28, [['urso_coruja', 9]]), mon('e12', 30, 40, [['cultista', 6], ['acolito', 6]]), mon('e13', 20, 43, [['lobo_sombrio', 8], ['lobo_sombrio', 7]]), mon('e14', 36, 48, [['ente', 9]]), mon('e15', 50, 49, [['fada_corrompida', 8], ['fada_corrompida', 8]]),
    mon('e16', 66, 16, [['harpia', 8], ['harpia', 8]]), mon('e17', 8, 50, [['urso_coruja', 9]]), mon('e18', 9, 8, [['bandido', 6], ['bandido', 6]]),
    bau('onb_b1', 6, 5, [['gen', 6, null], ['gold', 60]]), bau('onb_b2', 15, 48, [['gen', 8, 'incomum'], ['pocao_maior', 1], ['gold', 70]]), bau('onb_b3', 67, 40, [['gen', 8, null], ['gold', 90]], 13), bau('onb_b4', 34, 5, [['pocao_maior', 1], ['eter', 2]]), bau('onb_b5', 38, 52, [['gen', 9, 'raro'], ['gold', 60]], 15),
    erva('i1', 13, 19), erva('i2', 33, 34), erva('i3', 52, 6), erva('i4', 26, 50), erva('i5', 62, 34, 'minerio_ferro'), erva('i6', 45, 32),
  ],
};
G.D.MAPS.on_serra = {
  id: 'on_serra', name: 'Serra Gélida', region: 'Nível 10 a 14', biome: 'mountain', nat: 'snow', music: 'montanha', discXP: 700, lvl: [10, 14], online: 1,
  gen: {
    w: 72, h: 56, seed: 6051, trees: ['spine', 'spine', 'ice_rock', 'boulder'], density: 0.31, scale: 0.13, borderObj: ['spine', 'boulder'],
    ponds: [[52, 24, 6, 4], [18, 34, 4, 3]], rivers: [{ pts: [[71, 14], [58, 20], [52, 24], [40, 32], [26, 36], [18, 34], [0, 40]], w: 2 }],
    patches: [{ g: 'rock', scale: 0.09, th: 0.64, seed: 4 }, { g: 'ice', scale: 0.12, th: 0.7, seed: 11 }],
    paths: [[[35, 55], [35, 44], [30, 34], [34, 24], [36, 12], [36, 0]], [[34, 24], [22, 20], [12, 14]], [[30, 34], [46, 42], [60, 44]]],
    pathW: 2, path: 'dirt', clear: [[34, 24, 3], [11, 15, 2], [60, 44, 3], [35, 53, 2], [36, 2, 2]],
    stamps: [{ x: 8, y: 10, rows: GRUTA }, { x: 58, y: 42, rows: ['H.Z.H', '.....', 'x.r.l'] }],
    deco: { rock: 0.03, bones: 0.008 },
  },
  ents: [
    { t: 'warp', x: 34, y: 55, w: 3, to: 'on_bosque', tx: 59, ty: 2, dir: 0 },
    { t: 'warp', x: 35, y: 0, w: 3, to: 'on_vazio', tx: 35, ty: 53, dir: 3 },
    boca('m3', 11, 12),
    { id: 'luz1', t: 'save', x: 14, y: 15, art: 'statue' }, { id: 'luz2', t: 'save', x: 38, y: 51, art: 'statue' },
    { t: 'sign', x: 32, y: 51, text: 'Serra Gélida. Noroeste: Cripta de Geada (nível 11 a 15). Norte: Terra do Vazio. Agasalhe-se.' },
    { t: 'sign', x: 9, y: 14, text: 'Cripta de Geada. Aqui dorme Hrimgar. Dormia.' },
    mon('e1', 27, 48, [['harpia', 10]]), mon('e2', 45, 50, [['lobo_inverno', 11]]), mon('e3', 22, 42, [['kobold', 11], ['kobold', 11]]), mon('e4', 40, 38, [['golem_cristal', 10]]), mon('e5', 52, 36, [['lobo_inverno', 12]]),
    mon('e6', 60, 48, [['kobold', 12], ['kobold', 12]]), mon('e7', 24, 28, [['urso_coruja', 11]]), mon('e8', 42, 20, [['yeti', 13]]), mon('e9', 10, 24, [['grifo', 13]]), mon('e10', 20, 12, [['espectro', 12]]),
    mon('e11', 46, 10, [['troll', 13]]), mon('e12', 62, 10, [['grifo', 13]]), mon('e13', 64, 30, [['yeti', 13]]), mon('e14', 8, 46, [['lobo_inverno', 12], ['lobo_inverno', 12]]), mon('e15', 28, 8, [['elemental_terra', 14]]), mon('e16', 54, 6, [['troll', 14]]), mon('e17', 12, 34, [['golem_cristal', 12]]),
    bau('ons_b1', 66, 4, [['gen', 12, null], ['gold', 160]]), bau('ons_b2', 61, 43, [['gen', 13, 'raro'], ['pocao_superior', 1]]), bau('ons_b3', 5, 51, [['gen', 13, null], ['gold', 200]], 15), bau('ons_b4', 67, 38, [['mithril', 1], ['gold', 120]]), bau('ons_b5', 5, 5, [['gen', 14, 'raro'], ['gold', 150]], 17),
    erva('i1', 30, 16, 'mithril'), erva('i2', 48, 46, 'minerio_ferro'), erva('i3', 66, 24, 'mithril'), erva('i4', 16, 50, 'minerio_ferro'), erva('i5', 50, 14, 'minerio_ferro'),
  ],
};
G.D.MAPS.on_vazio = {
  id: 'on_vazio', name: 'Terra do Vazio', region: 'Nível 15 a 19', biome: 'corrupt', nat: 'ash', music: 'corrompido', discXP: 1800, lvl: [15, 19], online: 1, tint: 'rgba(90,40,120,0.18)',
  gen: {
    w: 72, h: 56, seed: 3308, trees: ['deadtree', 'deadtree', 'crystal', 'boulder'], density: 0.3, scale: 0.13, borderObj: ['deadtree', 'boulder'], water: 'voidpool',
    ponds: [[18, 20, 5, 4], [54, 30, 6, 4], [28, 44, 4, 3], [58, 10, 4, 3]],
    patches: [{ g: 'obsidian', scale: 0.09, th: 0.63, seed: 6 }],
    paths: [[[36, 55], [36, 44], [40, 32], [36, 20], [36, 9]], [[40, 32], [22, 30], [10, 38]], [[36, 20], [50, 18], [64, 20]]],
    pathW: 2, path: 'cobble', clear: [[40, 32, 3], [36, 10, 3], [10, 38, 3], [64, 20, 2], [36, 53, 2]],
    stamps: [{ x: 33, y: 5, rows: GRUTA }, { x: 8, y: 36, rows: ["'.a.'", '.....', 'I...I'] }],
    deco: { rock: 0.02, bones: 0.015, skull: 0.008, voidcrack: 0.02 },
  },
  ents: [
    { t: 'warp', x: 35, y: 55, w: 3, to: 'on_serra', tx: 35, ty: 2, dir: 0 },
    boca('m4', 36, 7),
    { id: 'luz1', t: 'save', x: 39, y: 10, art: 'statue' }, { id: 'luz2', t: 'save', x: 39, y: 51, art: 'statue' },
    { t: 'sign', x: 33, y: 51, text: 'Terra do Vazio. Norte: Cidadela Estilhaçada (nível 16 a 20). Não há mais nada depois dela.' },
    { t: 'sign', x: 33, y: 10, text: 'Riscado na pedra: "Ele come estrelas. Não olhe para cima."' },
    mon('e1', 28, 50, [['golem_ferro', 15]]), mon('e2', 46, 49, [['cao_vazio', 15]]), mon('e3', 48, 40, [['sombra_faminta', 16]]), mon('e4', 30, 36, [['cao_vazio', 16]]), mon('e5', 58, 42, [['inquisidor', 16]]),
    mon('e6', 20, 36, [['cavaleiro_corrompido', 17]]), mon('e7', 28, 24, [['sombra_faminta', 16]]), mon('e8', 46, 24, [['olho_abissal', 17]]), mon('e9', 10, 28, [['abominacao', 17]]), mon('e10', 62, 24, [['cavaleiro_corrompido', 17]]),
    mon('e11', 10, 46, [['inquisidor', 17]]), mon('e12', 26, 10, [['cao_vazio', 17], ['cao_vazio', 16]]), mon('e13', 48, 9, [['olho_abissal', 18]]), mon('e14', 66, 14, [['devorador', 18]]), mon('e15', 10, 10, [['devorador', 18]]), mon('e16', 64, 50, [['abominacao', 18]]),
    bau('onv_b1', 5, 5, [['gen', 17, null], ['gold', 320]]), bau('onv_b2', 10, 37, [['gen', 18, 'raro'], ['pocao_suprema', 1]]), bau('onv_b3', 66, 4, [['gen', 18, 'epico'], ['gold', 200]], 18), bau('onv_b4', 67, 45, [['gold', 420], ['elixir', 1]]), bau('onv_b5', 5, 51, [['gen', 19, 'raro'], ['gold', 260]], 17),
    erva('i1', 20, 48, 'essencia_sombria'), erva('i2', 56, 20, 'fragmento_arcano'), erva('i3', 42, 14, 'essencia_sombria'), erva('i4', 16, 30, 'mithril'),
  ],
};

// ============================ MISSÕES ============================
const Q = G.D.QUESTS;
const DOS_CAMPOS = ['slime', 'rato_gigante', 'lobo', 'morcego', 'javali', 'fungo', 'aranha', 'goblin', 'esqueleto', 'esqueleto_arqueiro', 'bandido', 'fogo_fatuo'];
Q.eco1 = { n: 'O Eco que Chegou', type: 'main', lvl: 1, d: 'Você cruzou a Fenda e virou um eco: igual a quem ficou do outro lado, mas dono do próprio caminho. A Capitã Nara quer ver do que você é capaz.',
  stages: [{ t: 'Saia pelo portão sul e vença 4 criaturas nos Campos Partidos.', kill: DOS_CAMPOS, n: 4 }, 'Volte à Capitã Nara, no Bastião.', { t: 'Desça os três andares da Toca da Matriarca, no sudoeste dos Campos, e derrote a chefe.', kill: 'matriarca', n: 1 }, 'Conte à Capitã Nara que a Matriarca caiu.'],
  rew: { gold: 200, xp: 420, items: [['pocao_maior', 2]], loot: [6, 'raro'] } };
Q.eco2 = { n: 'A Teia no Bosque', type: 'main', lvl: 6, d: 'O Bosque Sussurrante, a leste dos Campos, está coberto de seda. Alguma coisa grande tece lá no fundo.',
  stages: [{ t: 'Vença 6 criaturas no Bosque Sussurrante ou no Ninho da Tecelã.', kill: ['lobo_atroz', 'goblin', 'xama_goblin', 'bandido', 'arqueiro', 'gosma_acida', 'fogo_fatuo', 'lobo_sombrio', 'fada_corrompida', 'harpia', 'aranha_fase', 'urso_coruja', 'cultista', 'acolito', 'ente', 'aranha'], n: 6 }, { t: 'Derrote Aracna, a Tecelã, no fundo do Ninho (sudeste do Bosque).', kill: 'aracna', n: 1 }, 'Leve a notícia à Capitã Nara.'],
  rew: { gold: 700, xp: 2200, items: [['pocao_superior', 2]], loot: [11, 'raro'] } };
Q.eco3 = { n: 'Asas sobre a Serra', type: 'main', lvl: 11, d: 'A neve da Serra Gélida está descendo para o Bosque. Os vigias viram um dragão de gelo acordar na Cripta de Geada.',
  stages: [{ t: 'Vença 6 criaturas na Serra Gélida ou na Cripta de Geada.', kill: ['harpia', 'lobo_inverno', 'kobold', 'golem_cristal', 'urso_coruja', 'yeti', 'grifo', 'espectro', 'troll', 'elemental_terra', 'sentinela'], n: 6 }, { t: 'Derrote Hrimgar, Asa de Geada, no fundo da Cripta (noroeste da Serra).', kill: 'hrimgar', n: 1 }, 'Leve a notícia à Capitã Nara.'],
  rew: { gold: 1800, xp: 6000, items: [['pocao_suprema', 1]], loot: [16, 'epico'] } };
Q.eco4 = { n: 'O Céu sem Estrelas', type: 'main', lvl: 16, d: 'Acima da Terra do Vazio o céu perdeu as estrelas. O que as comeu mora na Cidadela Estilhaçada.',
  stages: [{ t: 'Vença 6 criaturas na Terra do Vazio ou na Cidadela.', kill: ['golem_ferro', 'cao_vazio', 'sombra_faminta', 'inquisidor', 'cavaleiro_corrompido', 'olho_abissal', 'abominacao', 'devorador'], n: 6 }, { t: 'Derrote o Devorador de Estrelas, no fundo da Cidadela (norte da Terra do Vazio).', kill: 'devorador_estrelas', n: 1 }, 'Leve a notícia à Capitã Nara.'],
  rew: { gold: 4000, xp: 12000, items: [['elixir', 2]], loot: [20, 'lendario'] } };
Q.eco5 = { n: 'Até Onde Vai a Fenda?', type: 'side', lvl: 4, d: 'O vigia Caco jura que a Fenda não tem fundo. Ele paga a quem provar o contrário, ou pelo menos a quem voltar com boas histórias.',
  stages: ['Vença o guardião do andar 5 da Fenda Infinita (portal ao norte do Bastião).', 'Conte ao Caco como foi.'],
  rew: { gold: 350, xp: 700, items: [['eter_maior', 1]], loot: [7, 'raro'] } };

// ============================ CONTRATOS ============================
const ct = (id, min, max, t, d, mon, n, lvl, gold, xp, obj, pts) => ({ id, town: 'on_bastiao', min, max, t, d, kind: 'kill', mon, n, lvl, pts: pts || 1, gold, xp, obj });
const ci = (id, min, max, t, d, item, n, lvl, gold, xp, obj, pts) => ({ id, town: 'on_bastiao', min, max, t, d, kind: 'item', item, n, lvl, pts: pts || 1, gold, xp, obj });
G.D.CONTRACTS.push(
  ct('on_c1', 1, 4, 'Gosma no poço', 'Gosmas entupiram o poço do Bastião. Acabe com {n} nos Campos.', 'slime', [2, 3], 1, 16, 24, 'Derrote {n} gosmas'),
  ct('on_c2', 1, 5, 'Uivos no portão', 'Ninguém dorme com esses lobos. Abata {n}.', 'lobo', [2, 3], 2, 20, 30, 'Derrote {n} lobos'),
  ct('on_c3', 2, 6, 'Oito patas', 'A guarda tem pavor de aranha. Derrote {n} por ela.', 'aranha', [2, 3], 3, 24, 38, 'Derrote {n} aranhas'),
  ct('on_c4', 2, 6, 'Ossos inquietos', 'Esqueletos andam pelos Campos à noite. Quebre {n}.', 'esqueleto', [2, 3], 3, 26, 40, 'Derrote {n} esqueletos'),
  ct('on_c5', 3, 7, 'Mãos leves', 'Goblins levaram o jantar do quartel. Dê uma lição em {n}.', 'goblin', [2, 4], 4, 26, 44, 'Derrote {n} goblins'),
  ci('on_c6', 1, 9, 'Ervas para a Filó', 'A botica precisa de {n} Ervas-lunares. Elas brotam nos Campos e no Bosque.', 'erva_lunar', [2, 4], 2, 18, 26, 'Entregue {n} Ervas-lunares'),
  ct('on_c7', 5, 9, 'Matilha atroz', 'Lobos atrozes cercaram uma caravana. Abata {n}.', 'lobo_atroz', [2, 3], 6, 46, 90, 'Derrote {n} lobos atrozes'),
  ct('on_c8', 6, 10, 'Asas de fada', 'As fadas do Bosque enlouqueceram. Derrote {n}.', 'fada_corrompida', [2, 3], 8, 60, 130, 'Derrote {n} fadas corrompidas'),
  ct('on_c9', 7, 11, 'Sombras com dentes', 'Lobos sombrios seguem quem carrega lanterna. Abata {n}.', 'lobo_sombrio', [2, 4], 8, 60, 130, 'Derrote {n} lobos sombrios'),
  ct('on_c10', 8, 12, 'Penas e garras', 'Harpias roubam capacetes. Derrote {n} e, se der, traga os capacetes.', 'harpia', [2, 3], 9, 70, 150, 'Derrote {n} harpias', 2),
  ci('on_c11', 5, 14, 'Ferro para a forja', 'A Brunna paga por {n} Minérios de Ferro.', 'minerio_ferro', [2, 3], 7, 50, 90, 'Entregue {n} Minérios de Ferro'),
  ct('on_c12', 10, 14, 'Lobos de gelo', 'Lobos do inverno desceram a Serra. Abata {n}.', 'lobo_inverno', [2, 3], 12, 110, 300, 'Derrote {n} lobos do inverno'),
  ct('on_c13', 11, 15, 'Pegadas enormes', 'Yetis atacaram o posto avançado. Derrote {n}.', 'yeti', [1, 2], 13, 160, 460, 'Derrote {n} yetis', 2),
  ct('on_c14', 10, 15, 'Picaretas roubadas', 'Kobolds cavam por baixo do acampamento. Derrote {n}.', 'kobold', [3, 4], 12, 80, 210, 'Derrote {n} kobolds'),
  ci('on_c15', 10, 20, 'Metal da montanha', 'Mithril é difícil de achar e fácil de vender. Traga {n}.', 'mithril', [1, 2], 13, 180, 340, 'Entregue {n} Mithril', 2),
  ct('on_c16', 14, 20, 'Cães do Vazio', 'Eles farejam a Fenda. Abata {n} antes que cheguem aqui.', 'cao_vazio', [2, 3], 16, 220, 700, 'Derrote {n} cães do Vazio', 2),
  ct('on_c17', 15, 20, 'Olhos no céu', 'Olhos abissais vigiam as muralhas. Cegue {n}.', 'olho_abissal', [1, 2], 17, 280, 900, 'Derrote {n} olhos abissais', 2),
  ct('on_c18', 15, 20, 'Armaduras vazias', 'Cavaleiros corrompidos ainda obedecem a alguém. Derrote {n}.', 'cavaleiro_corrompido', [1, 2], 17, 280, 950, 'Derrote {n} cavaleiros corrompidos', 2),
  ct('on_c19', 4, 20, 'Cabeça da Matriarca', 'Todo dia ela volta. Todo dia alguém precisa descer lá.', 'matriarca', [1, 1], 5, 90, 200, 'Derrote a Matriarca Presa-Velha', 2),
  ct('on_c20', 9, 20, 'A seda da Tecelã', 'Corte o fio pela raiz: derrote Aracna.', 'aracna', [1, 1], 10, 240, 800, 'Derrote Aracna, a Tecelã', 3),
  ct('on_c21', 14, 20, 'Caça ao dragão', 'Hrimgar foi visto de novo. Derrube-o.', 'hrimgar', [1, 1], 15, 600, 2200, 'Derrote Hrimgar, Asa de Geada', 4),
);

// ============================ FALAS ============================
const D = G.D.DLG;
D.on_chegada = [
  N('A Fenda se abre, e por um instante você vê muitas Eldorias ao mesmo tempo, cada uma com o seu herói.'),
  N('Então a luz se fecha atrás de você.'),
  say('on_nara', 'Mais um eco! Bem-vind{o|a} ao Bastião da Fenda, {heroi}. Eu sou a Capitã Nara.'),
  say('on_nara', 'Quem atravessa vira um eco: igual a quem ficou do outro lado, mas dono do próprio caminho. O que você ganhar aqui fica aqui, e o que ficou lá continua lá.'),
  say('on_nara', 'As pessoas que você encontrar andando por aí vieram de outras Eldorias. Lutem juntas: um monstro que já está em batalha aceita mais gente, basta chegar perto e apertar F.'),
  ['call', 'on_nara_inicio'],
];
D.on_nara_inicio = [
  say('on_nara', 'Primeiro, quero ver você em ação. Saia pelo portão sul e vença quatro criaturas nos Campos Partidos.'),
  ['quest', 'start', 'eco1'],
];
const nara = (id, fala) => [say('on_nara', fala), ['quest', 'done', id]];
D.on_nara = [
  IF('!q:eco1', [['call', 'on_nara_inicio'], END]),
  IF('q:eco1==1', [
    say('on_nara', 'Nada mal! Você luta como quem já fez isso em outra vida. Bem, fez mesmo.'),
    say('on_nara', 'Agora o serviço de verdade: a Toca da Matriarca, no sudoeste dos Campos. São três andares, e a cada dia eles mudam de lugar.'),
    say('on_nara', 'Na entrada de cada andar há uma estátua que cura. Tome estas poções e não desça com pressa.'),
    ['give', 'pocao', 2], ['quest', 'adv', 'eco1', 2], END]),
  IF('q:eco1==3', nara('eco1', 'A Matriarca caiu? Ha! O Bastião inteiro ouviu o tombo. Isto é seu, e já é hora de olhar para o leste.').concat([['goto', 'prox']])),
  IF('q:eco2==2', nara('eco2', 'Aracna! E você voltou sem uma teia no cabelo... quase. Fique com isto, você mereceu.').concat([['goto', 'prox']])),
  IF('q:eco3==2', nara('eco3', 'Um dragão. Você derrubou um dragão. Vou precisar de uma parede maior para os quadros.').concat([['goto', 'prox']])),
  IF('q:eco4==2', [say('on_nara', 'Olhe para cima. Está vendo? As estrelas estão voltando, uma por uma.'), ['quest', 'done', 'eco4'], say('on_nara', 'O Devorador vai acordar de novo, porque a Fenda nunca se cansa. Mas agora todos sabem que ele pode cair.'), END]),
  ['label', 'prox'],
  IF(['qdone:eco1', '!q:eco2', 'lvl>=5'], [say('on_nara', 'O Bosque Sussurrante, a leste dos Campos, está coberto de seda. Vença o que encontrar por lá e procure a origem disso: o Ninho da Tecelã, no sudeste.'), ['quest', 'start', 'eco2'], END]),
  IF(['qdone:eco2', '!q:eco3', 'lvl>=10'], [say('on_nara', 'A neve da Serra está descendo para o Bosque. Um dragão de gelo acordou na Cripta de Geada, a noroeste da Serra. Leve gente com você.'), ['quest', 'start', 'eco3'], END]),
  IF(['qdone:eco3', '!q:eco4', 'lvl>=15'], [say('on_nara', 'Notou como as noites estão escuras? Alguma coisa está comendo as estrelas. Ela mora na Cidadela Estilhaçada, ao norte da Terra do Vazio.'), ['quest', 'start', 'eco4'], END]),
  IF('qactive:eco1', say('on_nara', 'Os Campos ficam depois do portão sul. A Toca é a boca de pedra no sudoeste. Se apertar, chame alguém: no menu, a aba Online mostra quem está por aqui.')),
  IF('qactive:eco2', say('on_nara', 'O Bosque começa no fim da estrada leste dos Campos. O Ninho fica no sudeste dele.')),
  IF('qactive:eco3', say('on_nara', 'Suba pelo nordeste do Bosque até a Serra. A Cripta fica no noroeste. Fogo machuca dragões de gelo.')),
  IF('qactive:eco4', say('on_nara', 'Atravesse a Serra para o norte. A Cidadela é a última coisa de pé na Terra do Vazio.')),
  IF(['!qactive:eco1', '!qactive:eco2', '!qactive:eco3', '!qactive:eco4'], [
    IF('qdone:eco4', say('on_nara', 'Você já venceu tudo o que eu sabia pedir, {heroi}. Agora é a Fenda Infinita, e a sua própria marca para bater.')),
    IF('!qdone:eco4', say('on_nara', 'Você ainda precisa de estrada antes do próximo serviço. Pegue contratos no quadro, desça a masmorra do dia, e volte com mais alguns níveis.')),
  ]),
];
D.on_filo = [
  say('on_filo', 'Poção vermelha para o corpo, éter azul para a cabeça. Não troque as duas. Um rapaz trocou, coitado.'),
  ch(['Ver a botica.', [['ui', 'shop', 'on_loja']]], ['Alguma dica?', [say('on_filo', 'Leve pergaminhos de retorno para a masmorra. Um puxão, e você está de volta na praça.'), say('on_filo', 'E ervas-lunares: eu pago por elas no quadro de contratos.')]], ['Até logo.', [END]]),
];
D.on_brunna = [
  say('on_brunna', 'Aço bom, preço justo. Traga minério e eu deixo sua lâmina com vontade de brigar.'),
  ch(['Ver armas e armaduras.', [['ui', 'shop', 'on_forja']]], ['Aprimorar equipamento.', [['ui', 'shop', { id: 'on_forja', tab: 'up' }]]], ['Até logo.', [END]]),
];
D.on_iuna = [
  say('on_iuna', 'Um eco pode seguir outro caminho. É essa a graça de ser um eco.'),
  ch(['Quero redistribuir pontos.', [['ui', 'trainer']]], ['Como eu fico mais forte?', [say('on_iuna', 'Cada nível dá pontos de atributo e de habilidade. Gaste os dois no menu{t:~, com Esc}.'), say('on_iuna', 'Na masmorra, use primeiro o que atordoa ou prende. Monstro parado não morde.')]], ['Até logo.', [END]]),
];
D.on_penha = [
  say('on_penha', 'Anoto quem chega e quem desce. A Fenda gosta de apagar nomes, e eu gosto de escrevê-los.'),
  ch(
    ['Como luto junto com alguém?', [say('on_penha', 'Chegue perto de um monstro que já está em batalha e {t:toque em Ajudar~aperte F}: você entra na mesma luta. Até quatro heróis cabem nela.'), say('on_penha', 'Quem está no mesmo grupo e por perto entra sozinho. Para convidar, {t:toque na pessoa~olhe para a pessoa e aperte E}.')]],
    ['Como converso?', [say('on_penha', '{t:Toque em Chat, escreva e envie. Quem está no mundo aparece no menu, na aba Online.~Aperte Enter, escreva e aperte Enter de novo. Tab mostra quem está no mundo.}')]],
    ['O que muda a cada dia?', [say('on_penha', 'Às seis da manhã, horário de Brasília, as masmorras se refazem, os baús enchem e os prêmios dos chefes voltam.'), say('on_penha', 'Os andares de um dia são iguais para todos. Quem descer primeiro pode avisar os outros.')]],
    ['E se eu cair em batalha?', [say('on_penha', 'Você acorda aqui, com a vida cheia e um pouco menos de ouro. Um décimo, no máximo.')]],
    ['Até logo.', [END]]),
];
D.on_caco = [
  IF('q:eco5==1', [say('on_caco', 'Você venceu o guardião do quinto andar? E tem mais embaixo? Eu sabia! Toma, trato é trato.'), ['quest', 'done', 'eco5'], END]),
  say('on_caco', 'Este buraco aí é a Fenda Infinita. A cada cinco andares tem um guardião, e quem o vence pode voltar direto dali.'),
  IF('!q:eco5', [say('on_caco', 'Dizem que não tem fundo. Desça até o quinto andar, volte e me conte. Eu pago pela história.'), ['quest', 'start', 'eco5'], END]),
  IF('qactive:eco5', say('on_caco', 'Quinto andar, lembra? Eu espero. Não tenho nada melhor para fazer.')),
  IF('qdone:eco5', say('on_caco', 'E aí, até onde você já foi? O seu recorde aparece para todo mundo, viu?')),
];
D.on_fenda = [N('A Fenda respira devagar, como um bicho dormindo. Do outro lado, degraus descem sem fim.'), ['fn', () => G.S.Online.escolheFenda()]];
D.on_viagem = [
  N('A Pedra de Viagem guarda o caminho dos lugares por onde você já passou.'),
  ch(['Campos Partidos (nível 1 a 4)', [['warp', 'on_campos', 35, 3, 0]], 'visited:on_campos'], ['Bosque Sussurrante (nível 5 a 9)', [['warp', 'on_bosque', 3, 28, 2]], 'visited:on_bosque'],
    ['Serra Gélida (nível 10 a 14)', [['warp', 'on_serra', 35, 52, 3]], 'visited:on_serra'], ['Terra do Vazio (nível 15 a 19)', [['warp', 'on_vazio', 36, 52, 3]], 'visited:on_vazio'], ['Ficar aqui.', [END]]),
];
} // fim do escopo

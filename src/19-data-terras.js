// =====================================================================
//  ELDORIA · mundo aberto (dados)
//  Um mapa só, contínuo, com seis regiões, seis cidades, doze masmorras na
//  beira das estradas e a Linha da Aurora, a ferrovia em anel que liga as
//  estações. O terreno é montado em 28-sys-aberto.js; aqui ficam regiões,
//  bichos, chefes, masmorras, lojas, gente, missões, contratos e falas.
// =====================================================================
{ // escopo próprio
const V = G.D.NPCLOOK, P = G.D.PEOPLE, MON = G.D.MON, Q = G.D.QUESTS, D = G.D.DLG;
const { say, N, ch, IF, END } = G.D.dlgKit;
const A = G.D.ABERTO = { ID: 'on_aberto', W: 352, H: 256 };

// ============================ REGIÕES ============================
// lvl: faixa de nível · nat: chão · alt: manchas · arv: árvores · mata: quanto é fechado
A.REG = [
  { k: 'campos', n: 'Campos de Alvorada', lvl: [1, 4], biome: 'field', music: 'campo', nat: 'grass', alt: 'grass2', arv: ['tree', 'tree', 'bush', 'pine'], mata: 0.27, serro: 'rockwall', agua: 'water', rua: 'dirt', deco: { flower: 0.05, tallgrass: 0.09, rock: 0.012 }, erva: 'erva_lunar' },
  { k: 'mata', n: 'Mata Velha', lvl: [4, 8], biome: 'forest', music: 'floresta', nat: 'grass2', alt: 'grass', arv: ['ltree', 'tree', 'tree', 'mushtree'], mata: 0.36, serro: 'ruins', agua: 'water', rua: 'dirt', tint: 'rgba(30,60,80,0.14)', deco: { flower: 0.03, tallgrass: 0.08, mushroom: 0.04, roots: 0.01 }, erva: 'erva_lunar' },
  { k: 'ambar', n: 'Deserto de Âmbar', lvl: [8, 11], biome: 'desert', music: 'montanha', nat: 'sand', alt: 'rock', arv: ['cacto', 'cacto', 'boulder', 'deadtree'], mata: 0.17, serro: 'arenito', agua: 'water', rua: 'plank', tint: 'rgba(240,160,60,0.08)', deco: { rock: 0.02, bones: 0.01, skull: 0.003 }, erva: 'minerio_ferro' },
  { k: 'branca', n: 'Serra Branca', lvl: [11, 14], biome: 'mountain', music: 'montanha', nat: 'snow', alt: 'ice', arv: ['spine', 'spine', 'ice_rock', 'boulder'], mata: 0.29, serro: 'ice', agua: 'water', rua: 'dirt', tint: 'rgba(80,140,220,0.06)', deco: { rock: 0.025, bones: 0.006 }, erva: 'mithril' },
  { k: 'brasa', n: 'Terras de Brasa', lvl: [14, 17], biome: 'volcano', music: 'corrompido', nat: 'rock', alt: 'ash', arv: ['deadtree', 'boulder', 'boulder', 'stalag'], mata: 0.27, serro: 'cave', agua: 'lava', rua: 'cobble', tint: 'rgba(220,70,20,0.13)', deco: { rock: 0.03, bones: 0.012 }, erva: 'minerio_ferro' },
  { k: 'veu', n: 'Beira do Véu', lvl: [17, 20], biome: 'corrupt', music: 'final', nat: 'cgrass', alt: 'obsidian', arv: ['ctree', 'deadtree', 'crystal', 'ctree'], mata: 0.29, serro: 'void', agua: 'voidpool', rua: 'cobble', tint: 'rgba(90,40,130,0.18)', deco: { rock: 0.015, voidcrack: 0.02, skull: 0.006 }, erva: 'essencia_sombria' },
];
// de quem é cada pedaço do mapa: manda a semente mais próxima, com a divisa bem torta
A.SEM = [[0, 52, 200], [0, 60, 236], [0, 92, 176], [0, 34, 150], [1, 154, 206], [1, 112, 150], [1, 150, 160], [1, 196, 240], [2, 280, 204], [2, 236, 214], [2, 226, 160], [2, 322, 170], [3, 80, 60], [3, 122, 92], [3, 40, 104], [3, 130, 24], [4, 292, 92], [4, 262, 132], [4, 336, 60], [4, 250, 96], [5, 188, 48], [5, 244, 34], [5, 302, 26], [5, 196, 90]];

// ============================ CIDADES ============================
// x, y: canto do quadro de 44 × 34 da cidade · a ordem é a do anel do trem
A.CID = [
  { id: 'ab_alvorada', n: 'Porto Alvorada', reg: 0, lvl: 1, x: 30, y: 178, casa: 'red', casa2: 'blue', cerca: 'f', music: 'vila', d: 'Porto de pesca no começo da linha.' },
  { id: 'ab_ramagem', n: 'Vila Ramagem', reg: 1, lvl: 5, x: 132, y: 186, casa: 'tree', casa2: 'green', cerca: 'Y', music: 'vila', d: 'Casas de tronco à sombra da Mãe-Árvore.' },
  { id: 'ab_miragem', n: 'Miragem', reg: 2, lvl: 8, x: 258, y: 182, casa: 'tent', casa2: 'temple', cerca: '#', music: 'cidade', d: 'Mercado em volta do único lago do deserto.' },
  { id: 'ab_caldeira', n: 'Forte Caldeira', reg: 4, lvl: 14, x: 270, y: 74, casa: 'dark', casa2: 'stone', cerca: '#', music: 'cidade', d: 'Fundição cercada de muralhas e de lava.' },
  { id: 'ab_ultimaluz', n: 'Última Luz', reg: 5, lvl: 17, x: 166, y: 30, casa: 'purple', casa2: 'dark', cerca: '#', music: 'cidade', d: 'O farol que mantém o Véu do lado de fora.' },
  { id: 'ab_nevalia', n: 'Nevália', reg: 3, lvl: 11, x: 58, y: 42, casa: 'stone', casa2: 'blue', cerca: 'P', music: 'vila', d: 'Vila de lenha empilhada e sopa quente.' },
];
G.D.CIDADES = {}; A.CID.forEach((c, i) => { c.i = i; G.D.CIDADES[c.id] = c; });
// trilhos entre uma estação e a próxima do anel (cantos em ângulo reto)
A.TRILHOS = [
  [[74, 185], [104, 185], [104, 193], [131, 193]], [[176, 193], [216, 193], [216, 189], [257, 189]], [[302, 189], [326, 189], [326, 81], [314, 81]],
  [[269, 81], [240, 81], [240, 37], [210, 37]], [[165, 37], [134, 37], [134, 49], [102, 49]], [[57, 49], [26, 49], [26, 185], [29, 185]],
];
A.ESTRADAS = [
  [[74, 198], [86, 200], [100, 204], [118, 205], [131, 206]], [[176, 206], [196, 209], [215, 211], [238, 205], [257, 202]],
  [[118, 205], [114, 180], [108, 160], [112, 140], [122, 120], [112, 104], [96, 92], [79, 77]], [[302, 202], [312, 198], [313, 170], [312, 150], [304, 130], [291, 109]],
  [[269, 94], [254, 90], [240, 78], [226, 70], [204, 72], [187, 65]], [[102, 62], [118, 66], [134, 66], [150, 58], [165, 50]], [[210, 50], [230, 44], [250, 40], [276, 38], [302, 32]],
  [[51, 212], [55, 222], [58, 229]], [[29, 198], [22, 199]], [[215, 211], [208, 190], [204, 168], [200, 135], [208, 110], [226, 70]],
  [[122, 120], [142, 128], [168, 134], [200, 135], [228, 134], [252, 130], [280, 124], [291, 109]], [[279, 216], [288, 223], [304, 226], [322, 223]],
  [[153, 220], [150, 228], [150, 237]], [[86, 200], [92, 186], [90, 171]], [[108, 160], [98, 152], [92, 151]], [[215, 211], [226, 222], [236, 229]], [[122, 120], [132, 106], [130, 93]],
  [[96, 92], [74, 98], [56, 102], [44, 109]], [[252, 130], [258, 138], [262, 147]], [[314, 94], [333, 90], [334, 62], [330, 51]], [[250, 40], [248, 32], [240, 24]],
  [[58, 229], [84, 230], [112, 226], [150, 228]], [[314, 94], [318, 94]], [[44, 109], [40, 130], [46, 156], [52, 168], [90, 171]],
];

// ============================ BICHOS ============================
// aparentados dos que já existem: mesma luta de base, outra cara e outro nível
const clona = (id, de, o) => { const b = MON[de], n = Object.assign({}, b, { id, ab: 1 }, o); if (o.look && b.art) delete n.art; if (o.art) delete n.look; return (MON[id] = n); };
const LK = (o) => Object.assign({ skin: '#e8a77e', hair: '#3e2731', hairStyle: 'short', top: '#5e3a28', bottom: '#3e2731', boots: '#2a1a10' }, o);
clona('caranguejo', 'aranha', { n: 'Caranguejo de Maré', pal: { a: '#c2512e', c: '#f0935a', d: '#1a1423', e: '#fee761' }, ca: 14, hp: 17, atkName: 'Pinça', drops: [['presa', 0.2], ['gema', 0.02]] });
clona('gaivota', 'morcego', { n: 'Gaivota Ladra', pal: { a: '#e3eaf4', b: '#8b9bb4', e: '#feae34' }, lvl: 2, hp: 12, xp: 20, gold: [2, 8], atkName: 'Bicada' });
clona('lobo_musgo', 'lobo_atroz', { n: 'Lobo de Musgo', pal: { a: '#3e6b48', c: '#8ac07a', e: '#fee761' }, resist: ['veneno'], vuln: ['fogo'] });
clona('vespa', 'morcego', { n: 'Vespa-Rainha', pal: { a: '#feae34', b: '#3e2731', e: '#e43b44' }, lvl: 6, hp: 34, ca: 15, atk: 7, dmg: '1d8+4', xp: 72, gold: [0, 6], atkName: 'Ferrão' });
clona('chacal', 'lobo_sombrio', { n: 'Chacal das Dunas', pal: { a: '#b8864a', c: '#e8d5a9', e: '#e43b44' } });
clona('escorpiao', 'aranha_fase', { n: 'Escorpião de Âmbar', pal: { a: '#c9862e', c: '#feae34', d: '#5e3a24', e: '#1a1423' }, atkName: 'Ferrão' });
clona('abutre', 'harpia', { n: 'Abutre-Harpia', pal: Object.assign({}, MON.harpia.pal, { a: '#8f563b', b: '#5e3a28' }) });
clona('golem_vidro', 'golem_cristal', { n: 'Golem de Vidro', pal: Object.assign({}, MON.golem_cristal.pal, { a: '#e8c98a', c: '#fff3c9' }) });
clona('salteador', 'bandido', { n: 'Salteador das Dunas', look: LK({ skin: '#b8764a', top: '#c9a86a', top2: '#8f6c3a', bottom: '#5e3a24', hat: { t: 'hood', c: '#a22633' }, weapon: 'sword' }), lvl: 9, hp: 66, ca: 15, atk: 8, dmg: '2d6+4', xp: 155, gold: [16, 40] });
clona('mumia', 'zumbi', { n: 'Múmia Inquieta', look: LK({ skin: '#d4c49a', hair: '#d4c49a', hairStyle: 'bald', glowEyes: '#fee761', top: '#c9b896', top2: '#a89a78', sleeves: 'skin', bottom: '#c9b896', boots: '#a89a78' }), lvl: 10, hp: 96, ca: 13, atk: 8, dmg: '2d8+4', xp: 195, gold: [10, 34] });
clona('cao_brasa', 'cao_vazio', { n: 'Cão de Brasa', pal: { a: '#5a2018', b: '#2a1010', c: '#f77622', e: '#fee761' }, lvl: 15, hp: 130, xp: 500, dtype: 'fogo', tags: ['fera'], immune: ['fogo'], resist: [], vuln: ['frio'], drops: [['presa', 0.4]] });
clona('morcego_brasa', 'harpia', { n: 'Morcego de Fuligem', art: 'bat', pal: { a: '#3a2320', b: '#1a1010', e: '#f77622' }, s: 1.5, lvl: 14, hp: 100, ca: 16, atk: 10, dmg: '2d8+5', xp: 380, tags: ['fera'], immune: ['fogo'], atkName: 'Mordida em Brasa' });
clona('elemental_fogo', 'elemental_terra', { n: 'Elemental de Fogo', pal: Object.assign({}, MON.elemental_terra.pal, { a: '#c43c22', b: '#7a1f1a', c: '#feae34' }), dtype: 'fogo', immune: ['fogo', 'veneno'], resist: [], vuln: ['frio'] });
clona('fundidor', 'cavaleiro_corrompido', { n: 'Fundidor Amaldiçoado', look: LK({ skin: '#8a4a3a', hair: '#1a1423', hairStyle: 'bald', glowEyes: '#feae34', top: '#3e2731', top2: '#1a1423', bottom: '#2a1a10', belt: '#f77622', pads: '#6a7184', weapon: 'hammer', wide: 1 }), lvl: 16, hp: 195, xp: 650, immune: ['fogo'] });
clona('passageiro', 'espectro', { n: 'Passageiro Perdido', lvl: 17, hp: 165, ca: 17, atk: 11, dmg: '3d8+5', xp: 690, gold: [20, 60] });
clona('fio_veu', 'fogo_fatuo', { n: 'Fio do Véu', pal: { a: '#d68ee8', b: '#5e3a80', c: '#ffffff' }, lvl: 18, hp: 150, ca: 19, atk: 12, dmg: '4d6+6', dtype: 'forca', xp: 760, gold: [30, 70], drops: [['essencia_sombria', 0.3], ['cristal_vazio', 0.1]] });
clona('sentinela_veu', 'golem_ferro', { n: 'Sentinela do Véu', pal: Object.assign({}, MON.golem_ferro.pal, { a: '#3b2f58', c: '#d68ee8' }), lvl: 18, hp: 270, xp: 860 });
A.BICHOS = [
  ['slime', 'rato_gigante', 'lobo', 'javali', 'caranguejo', 'gaivota', 'aranha', 'esqueleto', 'goblin', 'fogo_fatuo', 'bandido'],
  ['lobo_musgo', 'goblin', 'xama_goblin', 'gosma_acida', 'fogo_fatuo', 'vespa', 'bandido', 'arqueiro', 'fada_corrompida', 'lobo_sombrio', 'ente', 'urso_coruja'],
  ['chacal', 'escorpiao', 'abutre', 'salteador', 'mumia', 'golem_vidro'],
  ['lobo_inverno', 'kobold', 'yeti', 'grifo', 'troll', 'espectro', 'golem_cristal', 'elemental_terra'],
  ['cao_brasa', 'morcego_brasa', 'elemental_fogo', 'salamandra', 'golem_ferro', 'fundidor', 'verme'],
  ['cao_vazio', 'sombra_faminta', 'olho_abissal', 'abominacao', 'passageiro', 'fio_veu', 'cavaleiro_corrompido', 'sentinela_veu', 'devorador'],
];
A.BICHOS_BEIRA = 'caranguejo'; // na areia da costa

// ============================ CHEFES ============================
const atkS = (n, fx, o) => Object.assign({ n, w: 1, tgt: 'enemy', fx }, o || {});
const st = (s, dur, save, o) => Object.assign({ t: 'status', st: s, dur, save }, o || {});
const buff = (s, dur, val) => ({ t: 'buff', st: s, dur, val });
const vai = (T, L) => { for (let i = 1; i < T.length; i++) if (L <= T[i][0]) { const [a, p] = T[i - 1], [b, q] = T[i]; return p + ((q - p) * (L - a)) / (b - a); } return T[T.length - 1][1]; };
const dado = (L) => (L < 7 ? '1d10+3' : L < 10 ? '2d6+4' : L < 13 ? '2d8+4' : L < 17 ? '2d10+5' : L < 19 ? '2d10+7' : '3d10+6');
const area = (n, tipo, save, L, o) => atkS(n, [{ t: 'spell', dmg: Math.max(2, Math.round(L * (L < 10 ? 0.36 : 0.31))) + 'd6', type: tipo, save, half: 1, onFail: o && o.st ? [o.st] : undefined }], { w: 1, cd: 3, tgt: 'enemies', anim: (o && o.anim) || 'magic', sfx: (o && o.sfx) || 'magic' });
const forte = (n, L, o) => atkS(n, [{ t: 'atk', plus: Math.max(1, Math.round(L / 6)) + 'd8', onHit: o && o.st ? [o.st] : undefined }], { w: 1, cd: 2, anim: (o && o.anim) || 'heavy' });
const grito = (n, s, save) => atkS(n, [st(s, 1, save)], { w: 0.5, cd: 5, tgt: 'enemies', anim: 'shout', sfx: 'debuff' });
const casca = (n) => atkS(n, [buff('protegido', 2, 2)], { w: 0.4, cd: 4, tgt: 'self', anim: 'shout', sfx: 'buff' });
const chama = (n, id, max) => atkS(n, [{ t: 'summon', id }], { w: 0.6, cd: 7, tgt: 'self', anim: 'summon', sfx: 'dark', cond: (B, u) => B.allies(u).length < (max || 1) });
function chefe(id, n, L, o) {
  MON[id] = Object.assign({ id, n, lvl: L, hp: Math.round(vai([[4, 78], [6, 110], [9, 175], [12, 235], [15, 300], [18, 370], [21, 470]], L)), ca: Math.round(11.6 + L * 0.37), atk: Math.round(3 + L * 0.45), dmg: dado(L), dtype: 'contundente', vel: 9 + Math.floor(L / 4),
    xp: Math.round(vai([[4, 330], [6, 560], [9, 1200], [12, 2100], [15, 3800], [18, 6400], [21, 9500]], L)), gold: [14 * L, 20 * L], tags: [], saves: L > 11 ? ['con', 'sab'] : [], skills: [], drops: [], atkName: 'Ataque', boss: 1, online: 1, ab: 1, lr: L < 9 ? 1 : L < 17 ? 2 : 3,
    phases: [{ at: 0.45, msg: o.furia, fx: [buff('fortalecido', 99, L < 10 ? 1 : 2), { t: 'barrier', amt: String(8 + L * 2) }] }] }, o);
}
chefe('ab_lodo', 'Rei Lodo', 4, { art: 'slime', pal: { a: '#4a7a8a', b: '#24485a', c: '#9ad0d8' }, s: 2, v: { core: 1, crown: 1 }, vel: 6, dtype: 'acido', tags: ['gosma'], resist: ['acido'], vuln: ['fogo'], atkName: 'Onda de Lodo', furia: 'Rei Lodo engole os trilhos em volta e dobra de tamanho!', drops: [['pocao_maior', 1]], skills: [forte('Engolir', 5, { st: st('lento', 1, null, { noSave: 1 }) }), area('Jorro Ácido', 'acido', 'des', 5), chama('Dividir-se', 'slime')] });
chefe('ab_mare', 'Capitã Maré-Baixa', 6, { look: LK({ skin: '#c0805a', hair: '#a22633', hairStyle: 'long', top: '#1a2a4a', top2: '#0e1a30', pads: '#c9a86a', belt: '#c9a86a', cape: '#5a1f2a', hat: { t: 'bandana', c: '#1a1423' }, weapon: 'sword' }), scale: 1.6, dtype: 'cortante', tags: ['humano'], atkName: 'Sabre', furia: '"Ninguém revista o meu porão!" A Capitã saca um segundo sabre.', drops: [['bomba_fumaca', 1]], skills: [forte('Corte do Convés', 6, { anim: 'slash' }), atkS('Pólvora Molhada', [{ t: 'spell', dmg: '3d6', type: 'fogo', save: 'des', half: 1 }], { w: 0.9, cd: 3, tgt: 'enemies', anim: 'fireball', sfx: 'fire' }), chama('Homem ao Bordo', 'bandido')] });
chefe('ab_carvalho', 'Velho Carvalho Podre', 8, { art: 'treant', pal: Object.assign({}, MON.ente.pal, { a: '#4a3a2e', c: '#7a8a3a' }), s: 1.7, vel: 6, tags: ['planta'], vuln: ['fogo'], resist: ['contundente'], atkName: 'Galho', furia: 'O tronco racha, e uma luz doente escorre de dentro dele!', drops: [['erva_lunar', 3]], skills: [atkS('Raízes Famintas', [st('contido', 1, 'des')], { w: 0.7, cd: 4, tgt: 'enemies', anim: 'web', sfx: 'debuff' }), forte('Tombo', 8, { st: st('caido', 1, 'for') }), atkS('Beber da Terra', [{ t: 'heal', pctMax: 0.08 }], { w: 0.6, cd: 5, tgt: 'self', anim: 'heal', sfx: 'heal', cond: (B, u) => u.hp < u.maxHp * 0.6 })] });
chefe('ab_bocarra', 'Bocarra, o Guardião do Brejo', 9, { art: 'crocodile', pal: Object.assign({}, MON.crocodilo.pal, { a: '#3a6b5a', c: '#9ac08a' }), s: 1.8, dtype: 'perfurante', tags: ['fera'], atkName: 'Mordida', furia: 'Bocarra bate a cauda, e a água do templo sobe até os joelhos!', drops: [['gema', 1]], skills: [forte('Giro da Morte', 9, { st: st('sangrando', 2, 'con', { pow: '1d8' }) }), atkS('Rabanada', [{ t: 'atk', mult: 0.75 }], { w: 0.9, cd: 2, tgt: 'enemies', anim: 'sweep' }), casca('Couro Antigo')] });
chefe('ab_verme', 'Mãe das Areias', 11, { art: 'worm', pal: Object.assign({}, MON.verme.pal, { a: '#c9a05a', c: '#f0d59a' }), s: 1.8, dtype: 'perfurante', tags: ['fera'], atkName: 'Bocada', furia: 'A Mãe das Areias mergulha e volta debaixo dos seus pés!', drops: [['gema', 1]], skills: [area('Tempestade de Areia', 'cortante', 'con', 11, { st: st('cego', 1, null, { noSave: 1 }) }), forte('Engolir Inteiro', 11), chama('Ninhada', 'escorpiao')] });
chefe('ab_vidraria', 'O Vidraceiro', 12, { art: 'golem', pal: Object.assign({}, MON.golem_cristal.pal, { a: '#f0c97a', c: '#ffffff' }), s: 1.7, tags: ['constructo'], immune: ['veneno'], vuln: ['contundente'], atkName: 'Punho de Vidro', furia: 'O Vidraceiro se parte em mil reflexos, e todos atacam!', drops: [['nucleo_golem', 1]], skills: [area('Chuva de Cacos', 'cortante', 'des', 12, { st: st('sangrando', 2, 'con', { pow: '1d8' }) }), atkS('Clarão', [st('cego', 1, 'con')], { w: 0.6, cd: 4, tgt: 'enemies', anim: 'holy', sfx: 'debuff' }), casca('Têmpera')] });
chefe('ab_nevasca', 'Vovó Nevasca', 14, { art: 'yeti', pal: Object.assign({}, MON.yeti.pal, { a: '#e8f4ff', c: '#8ac0e8' }), s: 1.8, tags: ['fera'], immune: ['frio'], vuln: ['fogo'], atkName: 'Abraço Gelado', furia: 'Vovó Nevasca canta uma cantiga, e a galeria inteira congela!', drops: [['mithril', 1]], skills: [area('Cantiga de Inverno', 'frio', 'con', 14, { anim: 'ice', sfx: 'ice', st: st('lento', 2, null, { noSave: 1 }) }), forte('Colo de Gelo', 14, { st: st('contido', 1, 'for') }), chama('Netinhos', 'lobo_inverno')] });
chefe('ab_penas', 'Rei das Penas', 15, { art: 'griffin', pal: Object.assign({}, MON.grifo.pal, { a: '#2a4f9a', c: '#fee761' }), s: 1.7, vel: 16, dtype: 'cortante', tags: ['fera'], atkName: 'Garras', furia: 'O Rei das Penas sobe até sumir e cai como um raio!', drops: [['pena_harpia', 3]], skills: [forte('Mergulho', 15, { anim: 'charge', st: st('caido', 1, 'for') }), area('Vendaval', 'raio', 'des', 15, { sfx: 'bolt' }), grito('Grito Real', 'amedrontado', 'sab')] });
chefe('ab_brasamae', 'Brasa-Mãe', 17, { art: 'salamander', pal: Object.assign({}, MON.salamandra.pal, { a: '#e43b44', c: '#fee761' }), s: 1.8, dtype: 'fogo', tags: ['fera'], immune: ['fogo'], vuln: ['frio'], atkName: 'Cauda em Chamas', furia: 'A fornalha ruge, e Brasa-Mãe bebe o fogo dela!', drops: [['escama_dragao', 1]], skills: [area('Maré de Lava', 'fogo', 'des', 17, { anim: 'fireball', sfx: 'fire', st: st('queimando', 2, 'des', { pow: '2d6' }) }), forte('Bote Ardente', 17), chama('Fagulhas', 'elemental_fogo')] });
chefe('ab_fuligem', 'General Fuligem', 18, { look: LK({ skin: '#3a2a2a', hair: '#1a1423', hairStyle: 'bald', glowEyes: '#f77622', top: '#4a1f1a', top2: '#2a1010', pads: '#8a92a8', belt: '#f77622', cape: '#1a1423', hat: { t: 'horned', c: '#2a2a35', c2: '#5a6988', horn: '#f77622' }, weapon: 'greataxe', wide: 1 }), scale: 2, dtype: 'cortante', tags: ['humano'], resist: ['fogo'], atkName: 'Machado Derretido', furia: '"O forte cai, mas o fogo fica." A armadura do General volta a derreter.', drops: [['mithril', 2]], skills: [forte('Golpe de Bigorna', 18, { st: st('exposto', 2, 'con', { val: 3 }) }), atkS('Varredura em Brasa', [{ t: 'atk', mult: 0.8, plus: '2d6', plusType: 'fogo' }], { w: 1, cd: 3, tgt: 'enemies', anim: 'sweep' }), chama('Formar Fileira', 'fundidor')] });
chefe('ab_maquinista', 'O Maquinista', 20, { art: 'ghost', pal: Object.assign({}, MON.espectro.pal, { a: '#3a4466', c: '#fee761' }), s: 2, dtype: 'necrotico', tags: ['morto', 'espirito'], resist: ['necrotico', 'frio'], vuln: ['radiante'], immuneSt: ['envenenado', 'caido', 'contido'], atkName: 'Pá de Carvão', furia: 'O apito toca sozinho. "PRÓXIMA PARADA: NENHUMA."', drops: [['essencia_sombria', 3]], skills: [area('Vapor Gelado', 'necrotico', 'con', 20, { anim: 'dark', sfx: 'dark' }), forte('A Todo Vapor', 20, { anim: 'charge', st: st('caido', 1, 'for') }), grito('Apito Final', 'amedrontado', 'sab'), chama('Todos a Bordo', 'passageiro')] });
chefe('ab_esquecimento', 'A Sétima Estação', 21, { art: 'voidking', pal: Object.assign({}, MON.rei_vazio.pal), s: 1.5, hp: 520, dtype: 'psiquico', tags: ['vazio'], saves: ['des', 'con', 'int', 'sab'], resist: ['psiquico', 'necrotico'], immuneSt: ['caido', 'contido', 'adormecido', 'ovelha'], ranged: 1, atkName: 'Nome Apagado', drops: [['cristal_vazio', 3], ['gema', 2]], furia: '',
  skills: [area('Horário Suspenso', 'forca', 'des', 21), atkS('Esquecer um Nome', [{ t: 'spell', dmg: '5d8', type: 'necrotico', lifesteal: 1 }], { w: 0.9, cd: 2, anim: 'drain', sfx: 'dark' }), grito('Silêncio na Plataforma', 'silenciado', 'int'), chama('Passageiros em Espera', 'passageiro')],
  phases: [{ at: 0.66, msg: 'Placas de estação surgem no ar, todas em branco. A Sétima Estação quer o seu nome.', fx: [{ t: 'barrier', amt: '70' }] }, { at: 0.33, msg: 'Seis sinos tocam ao longe, um depois do outro. A Sétima Estação treme!', fx: [buff('fortalecido', 99, 3), buff('acelerado', 2)] }] });
// caçadas: feras com nome que rondam longe das estradas. mapa: onde vivem
const fera = (id, n, L, o) => { chefe(id, n, L, o); MON[id].hp = Math.round(MON[id].hp * 0.86); };
fera('ab_javarei', 'Javarrei', 5, { art: 'boar', pal: Object.assign({}, MON.javali.pal, { a: '#8a3a2e', c: '#c9862e' }), s: 1.8, dtype: 'perfurante', tags: ['fera'], atkName: 'Presas', furia: 'Javarrei raspa o chão e abaixa a cabeça!', drops: [['presa', 3]], skills: [forte('Atropelar', 5, { anim: 'charge', st: st('caido', 1, 'for') }), casca('Couro Grosso')] });
fera('ab_tecela', 'Mil-Olhos', 8, { art: 'spider', pal: { a: '#2b1636', c: '#8a4bd1', d: '#d68ee8', e: '#a8e05f' }, s: 1.8, dtype: 'perfurante', tags: ['fera'], atkName: 'Picada', furia: 'Todos os olhos de Mil-Olhos piscam ao mesmo tempo!', drops: [['seda_aranha', 4]], skills: [forte('Veneno Antigo', 8, { st: st('envenenado', 3, 'con', { pow: '2d6' }) }), atkS('Rede', [st('contido', 1, 'des')], { w: 0.8, cd: 4, tgt: 'enemies', anim: 'web', sfx: 'debuff' })] });
fera('ab_ferrao', 'Ferrão do Meio-Dia', 11, { art: 'spider', pal: { a: '#c43c22', c: '#feae34', d: '#1a1423', e: '#fee761' }, s: 2, dtype: 'perfurante', tags: ['fera'], atkName: 'Ferrão', furia: 'A carapaça do Ferrão brilha como metal quente!', drops: [['gema', 1]], skills: [forte('Meio-Dia', 11, { st: st('queimando', 2, 'des', { pow: '1d10' }) }), casca('Carapaça')] });
fera('ab_alva', 'Alva, a Loba da Lua', 14, { art: 'wolf', pal: { a: '#c7d8f0', c: '#ffffff', d: '#8b9bb4', e: '#2ce8f5' }, s: 1.9, v: { mane: 1 }, vel: 17, dtype: 'perfurante', tags: ['fera'], immune: ['frio'], atkName: 'Mordida', furia: 'Alva uiva, e a neve inteira responde!', drops: [['pele_lobo', 4]], skills: [forte('Bote de Prata', 14, { anim: 'claw', st: st('sangrando', 2, 'con', { pow: '2d6' }) }), chama('Alcateia', 'lobo_inverno'), grito('Uivo da Lua', 'amedrontado', 'sab')] });
fera('ab_rochedo', 'Rochedo Andante', 17, { art: 'elemental', pal: Object.assign({}, MON.elemental_terra.pal, { a: '#3a2a2a', c: '#f77622' }), s: 1.9, vel: 7, tags: ['elemental'], immune: ['fogo', 'veneno'], vuln: ['frio'], atkName: 'Punho de Magma', furia: 'O Rochedo se abre em rachaduras vermelhas!', drops: [['minerio_ferro', 4]], skills: [area('Terremoto', 'contundente', 'des', 17, { anim: 'sweep', st: st('caido', 1, 'for') }), casca('Crosta')] });
fera('ab_sorriso', 'O Sorriso', 20, { art: 'abomination', pal: Object.assign({}, MON.abominacao.pal, { a: '#2b1636', c: '#fee761' }), s: 1.8, dtype: 'psiquico', tags: ['vazio'], atkName: 'Abraço', furia: 'O Sorriso fica maior. Não devia caber mais sorriso ali.', drops: [['cristal_vazio', 2]], skills: [forte('Mordida do Avesso', 20), grito('Riso', 'amedrontado', 'sab'), area('Olhar Demorado', 'psiquico', 'sab', 20, { anim: 'psychic' })] });
A.FERAS = [['ab_javarei', 5, 78, 214], ['ab_tecela', 8, 176, 168], ['ab_ferrao', 11, 262, 172], ['ab_alva', 14, 54, 84], ['ab_rochedo', 17, 274, 112], ['ab_sorriso', 20, 268, 54]];

// ============================ MASMORRAS ============================
const T = G.D.MASMORRAS, porta = (x, y) => [A.ID, x, y];
const tema = (id, n, reg, lvl, ch, nvC, x, y, mons, o) => (T[id] = Object.assign({ n, reg, andares: lvl.length, lvl, chefe: ch, nvChefe: nvC, porta: porta(x, y), mons, ab: 1 }, o));
const COVA = { cova: 1, biome: 'cave', bbiome: 'cave', nat: 'cave', wall: 'cave', dark: 0.5, luz: 't', chao2: '{', solidos: ['G', 'O', 'r', 'x'], soltos: ['o', ';', '`', "'"], poca: '~' };
const RUINA = { biome: 'ruins', bbiome: 'ruins', nat: 'moss', wall: 'ruins', dark: 0.5, tint: 'rgba(60,120,60,0.10)', luz: 't', chao2: '+', solidos: ['O', 'I', 'M', 'p'], soltos: ['`', ';', '/', '>'], poca: '~' };
const GELO = { biome: 'crypt', bbiome: 'mountain', nat: 'ice', wall: 'ice', dark: 0.42, tint: 'rgba(80,150,220,0.12)', luz: 't', chao2: '*', solidos: ['J', 'I', '§', 'p'], soltos: [';', "'", 'o'], legend: { '§': [null, 'ice_rock'] }, poca: '~' };
const TUMBA = { biome: 'crypt', bbiome: 'crypt', nat: 'sand', wall: 'arenito', dark: 0.48, tint: 'rgba(230,160,60,0.10)', luz: 't', chao2: '+', solidos: ['J', 'I', 'S', 'p'], soltos: [';', "'", 'o'], poca: null };
const FOGO = { biome: 'volcano', bbiome: 'volcano', nat: 'rock', wall: 'mine', dark: 0.42, tint: 'rgba(230,80,20,0.14)', luz: 't', chao2: '%', solidos: ['O', 'r', 'G', 'k'], soltos: ['o', ';'], legend: { '≈': ['lava', null] }, poca: '≈' };
const VEU = { biome: 'void', bbiome: 'void', nat: 'obsidian', wall: 'void', dark: 0.5, tint: 'rgba(120,60,180,0.12)', luz: 't', chao2: '%', solidos: ['C', 'I', 'S', '§'], soltos: ["'", ';', '¤'], legend: { '§': [null, 'pillar_b'], '¤': [null, 'voidcrack'], '≈': ['voidpool', null] }, poca: '≈' };
tema('a1', 'Túnel Alagado', 0, [1, 2], 'ab_lodo', 4, 58, 228, ['rato_gigante', 'morcego', 'slime', 'caranguejo', 'aranha', 'esqueleto'], COVA);
tema('a2', 'Porão dos Contrabandistas', 0, [3, 4, 5], 'ab_mare', 6, 90, 170, ['bandido', 'arqueiro', 'rato_esgoto', 'goblin', 'caranguejo', 'esqueleto'], Object.assign({}, COVA, { cova: 0, wall: 'mine', nat: 'plank', chao2: ':', solidos: ['x', 'r', 'x', 'h'], soltos: ['o', ';'] }));
tema('a3', 'Raiz Oca', 1, [5, 6, 7], 'ab_carvalho', 8, 150, 236, ['lobo_musgo', 'gosma_acida', 'fogo_fatuo', 'vespa', 'fada_corrompida', 'xama_goblin', 'fungo'], Object.assign({}, RUINA, { cova: 1, nat: 'dirt', luz: 'E' }));
tema('a4', 'Templo Afundado', 1, [6, 7, 8], 'ab_bocarra', 9, 92, 150, ['crocodilo', 'gosma_acida', 'cultista', 'lobo_sombrio', 'fada_corrompida', 'ente'], RUINA);
tema('a5', 'Tumba do Sol', 2, [8, 9, 10], 'ab_verme', 11, 236, 228, ['mumia', 'escorpiao', 'salteador', 'golem_vidro', 'chacal'], TUMBA);
tema('a6', 'Palácio de Vidro', 2, [9, 10, 11], 'ab_vidraria', 12, 322, 222, ['golem_vidro', 'mumia', 'espectro', 'sentinela', 'escorpiao'], Object.assign({}, TUMBA, { nat: 'marble', wall: 'castle', dark: 0.3, chao2: 's', luz: 'E' }));
tema('a7', 'Galerias de Gelo', 3, [11, 12, 13], 'ab_nevasca', 14, 130, 92, ['kobold', 'lobo_inverno', 'golem_cristal', 'espectro', 'yeti', 'elemental_terra'], GELO);
tema('a8', 'Ninho dos Ventos', 3, [12, 13, 14], 'ab_penas', 15, 44, 108, ['grifo', 'troll', 'kobold', 'yeti', 'elemental_terra', 'lobo_inverno'], Object.assign({}, COVA, { bbiome: 'mountain', nat: 'snow', wall: 'rockwall', dark: 0.3, chao2: null, solidos: ['O', 'G', 'l'], tint: 'rgba(80,140,220,0.08)' }));
tema('a9', 'Fornalha Viva', 4, [13, 14, 15], 'ab_brasamae', 17, 262, 146, ['cao_brasa', 'morcego_brasa', 'elemental_fogo', 'salamandra', 'fundidor', 'golem_ferro'], FOGO);
tema('a10', 'Forte Derretido', 4, [14, 15, 16], 'ab_fuligem', 18, 330, 50, ['fundidor', 'golem_ferro', 'cao_brasa', 'elemental_fogo', 'inquisidor'], Object.assign({}, FOGO, { wall: 'castle', nat: 'stone', chao2: '%' }));
tema('a11', 'Estação Fantasma', 5, [16, 17, 18], 'ab_maquinista', 20, 240, 23, ['passageiro', 'sombra_faminta', 'cavaleiro_corrompido', 'fio_veu', 'olho_abissal'], Object.assign({}, VEU, { nat: 'plank', wall: 'sewer', chao2: ':', solidos: ['x', 'I', 'e', 'r'], soltos: ["'", ';', '¤', '‡'], legend: Object.assign({}, VEU.legend, { '‡': [null, 'rail'] }) }));
tema('a12', 'A Sétima Estação', 5, [17, 18, 18, 19], 'ab_esquecimento', 21, 302, 31, ['passageiro', 'fio_veu', 'sentinela_veu', 'abominacao', 'devorador', 'sombra_faminta'], VEU);
A.TEMAS = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9', 'a10', 'a11', 'a12'];

// ============================ LOJAS ============================
const EQ1 = ['roupa', 'manto', 'capuz', 'chapeu_mago', 'sandalias', 'botas_couro', 'anel', 'amuleto', 'simbolo', 'alaude', 'orbe', 'tomo', 'cajado', 'diadema'];
const EQ2 = ['adaga', 'clava', 'maca', 'lanca', 'espada_curta', 'espada_longa', 'espada_grande', 'machado', 'machado_grande', 'martelo_guerra', 'rapieira', 'cimitarra', 'alabarda', 'arco_curto', 'arco_longo', 'besta_leve', 'faixas', 'couro', 'couro_batido', 'gibao_peles', 'camisao_malha', 'cota_malha', 'cota_escamas', 'meia_armadura', 'placas', 'escudo', 'broquel', 'elmo', 'grevas'];
const CONS = [['pocao', 'eter', 'antidoto', 'racao'], ['pocao', 'pocao_maior', 'eter', 'antidoto', 'racao', 'fenix', 'fogo_alquimico'], ['pocao_maior', 'eter', 'eter_maior', 'antidoto', 'fenix', 'agua_benta', 'tonico'], ['pocao_superior', 'pocao_suprema', 'eter_maior', 'fenix', 'elixir', 'tonico', 'agua_benta'], ['pocao_suprema', 'eter_maior', 'fenix', 'elixir', 'tonico', 'agua_benta'], ['pocao_maior', 'pocao_superior', 'eter_maior', 'fenix', 'tonico', 'fogo_alquimico']];
const LOJA = ['Armazém do Cais', 'Ervas da Ramagem', 'Bazar das Sete Sombras', 'Provisões do Forte', 'A Lanterna', 'Despensa de Nevália'], FORJA = ['Âncora & Aço', 'Oficina do Tronco', 'Tenda dos Cobres', 'Fundição Caldeira', 'Forja do Farol', 'Bigorna Fria'];
A.CID.forEach((c, i) => {
  G.D.SHOPS[c.id + '_loja'] = { n: LOJA[i], lvl: c.lvl, cons: CONS[i].concat(['bomba_fumaca', 'pedra_afiar', 'pergaminho_retorno']), eq: EQ1, buy: 1 };
  G.D.SHOPS[c.id + '_forja'] = { n: FORJA[i], lvl: c.lvl, eq: EQ2, smith: 1 };
});

// ============================ GENTE ============================
const person = (id, n, look) => (P[id] = { n, look });
const PELE = ['#f6cfa8', '#e8a77e', '#c0805a', '#8a5a3c', '#e8b48a', '#b8764a'];
// quem trabalha em cada cidade: [chefe da estação, bilheteria, loja, forja, estalagem, mestre]
const TIME = [
  ['Zulmira, Chefe da Linha', 'Tito do Guichê', 'Dona Marola', 'Ancoreiro Juca', 'Estalajadeira Rute', 'Mestre Olegário'],
  ['Teodoro, Guarda-Linha', 'Bia do Guichê', 'Erveira Jandira', 'Lenhadora Tica', 'Estalajadeiro Quincas', 'Mestra Iara'],
  ['Samira das Sete Sombras', 'Rafi do Guichê', 'Mercador Zaid', 'Leila dos Cobres', 'Estalajadeira Noor', 'Mestre Hakim'],
  ['Ignes, Capataz da Fundição', 'Gil do Guichê', 'Quitandeira Pilar', 'Mestre-Ferreiro Dagoberto', 'Estalajadeiro Tácio', 'Mestra Rosaura'],
  ['Vesta, Faroleira', 'Lino do Guichê', 'Lamparineira Noêmia', 'Ferreiro Breno', 'Estalajadeira Celeste', 'Mestre Horácio'],
  ['Olavo Barba-Branca', 'Inga do Guichê', 'Despenseira Hilda', 'Ferreira Astrid', 'Estalajadeiro Nils', 'Mestra Sunna'],
];
const PAPEL = ['chefe', 'guiche', 'loja', 'forja', 'pouso', 'mestre'], ROUPA = [['#2a4f9a', '#c9a86a'], ['#2e6b3a', '#c9a86a'], ['#a8662e', '#fee761'], ['#7a1f2a', '#8a92a8'], ['#4a2f6b', '#fee761'], ['#4a6b8a', '#e3eaf4']], CABELO = ['#3e2731', '#a8452a', '#1a1423', '#c0cbdc', '#e6e0d4', '#c9862e'], CORTE = ['short', 'bun', 'long', 'braids', 'ponytail', 'wild'];
TIME.forEach((l, i) => l.forEach((n, j) => {
  const [c1, c2] = ROUPA[i], o = { skin: PELE[(i * 2 + j) % 6], belt: c2 };
  if (j === 0) Object.assign(o, { cape: c1, pads: c2 }); if (j === 1) Object.assign(o, { hat: { t: 'cap', c: c1 }, trim: c2 }); if (j === 3) Object.assign(o, { sleeves: 'skin', wide: 1, weapon: 'hammer' }); if (j === 5) Object.assign(o, { robe: true, robeColor: c1, trim: c2, weapon: 'staff', orb: c2 });
  person(A.CID[i].id + '_' + PAPEL[j], n, V(j === 3 ? '#5e3a28' : c1, CABELO[(i + j * 2) % 6], CORTE[(i + j) % 6], o));
}));
// moradores e gente da estrada
const morador = (id, n, i, k) => person(id, n, V(['#8f6c3a', '#5a6988', '#a22633', '#3e8948', '#68386c', '#b86f50'][k % 6], CABELO[(k + 2) % 6], CORTE[(k * 2 + 1) % 6], { skin: PELE[k % 6], belt: '#3e2731' }));
[['ab_nilo', 'Nilo Pescador', 0], ['ab_lia', 'Lia', 0], ['ab_bento', 'Bento', 1], ['ab_dora', 'Dora', 1], ['ab_kalil', 'Kalil Aguadeiro', 2], ['ab_nadir', 'Nadir', 2], ['ab_bruno', 'Bruno Caldeireiro', 3], ['ab_irene', 'Irene Relojoeira', 3], ['ab_ciro', 'Ciro', 4], ['ab_alma', 'Dona Alma', 4], ['ab_frida', 'Frida', 5], ['ab_tomas', 'Tomás Guia', 5],
  ['ab_pipo', 'Pipo', 1], ['ab_eremita', 'Eremita do Poço', 2], ['ab_escalador', 'Ivo, Escalador', 5], ['ab_estalo', 'Estalo, Vigia da Encruzilhada', 1]].forEach(([id, n, i], k) => morador(id, n, i, k));
const npc = (id, x, y, o) => Object.assign({ id, t: 'npc', x, y, dir: 0, dlg: id, who: id, name: P[id].n, look: P[id].look }, o || {});
// quem fica na praça de cada cidade (posição dentro do quadro) e quem está perdido por aí (posição no mapa)
A.PRACA = [['ab_nilo', 'ab_lia'], ['ab_bento', 'ab_dora'], ['ab_kalil', 'ab_nadir'], ['ab_bruno', 'ab_irene'], ['ab_ciro', 'ab_alma'], ['ab_frida', 'ab_tomas']];
A.PERDIDOS = [['ab_pipo', 178, 232], ['ab_eremita', 240, 180], ['ab_escalador', 104, 34]];
A.npc = npc;

// ============================ MISSÕES ============================
const xp = (L, f) => Math.round((90 * Math.pow(L, 1.62) * f) / 5) * 5;
// história: uma por masmorra. da/ja/fim: falas ao entregar, no meio e ao concluir
const LINHA = [
  { id: 'ab1', c: 0, tema: 'a1', lvl: 1, n: 'O Primeiro Sino', mata: 5, onde: 'nos Campos de Alvorada', d: 'Os sinos das seis estações pararam de tocar na mesma noite. Zulmira acha que alguma coisa os está calando, um por um, e a primeira pista fica num túnel alagado.',
    da: ['Você viu? Seis sinos, seis estações, e todos mudos desde a mesma noite. Trem sem sino anda, mas anda torto.', 'O badalo do nosso apareceu no Túnel Alagado, ao sul daqui. Antes, mostre que sabe se cuidar: vença cinco criaturas nos Campos.'], ja: 'Saia pelo portão sul e siga a estrada até o Túnel Alagado.', fim: ['O badalo! Está cheio de lodo, mas é ele. Escute... uma nota só, e já dá vontade de viajar.'] },
  { id: 'ab2', c: 0, tema: 'a2', lvl: 3, n: 'Carga Sem Nota', mata: 7, onde: 'nos Campos de Alvorada', d: 'A corda do sino foi cortada com faca. Os contrabandistas do norte andam vendendo peças da ferrovia.',
    da: ['A corda do sino foi cortada, e corte de faca não é coisa de bicho. Os contrabandistas ao norte da estrada vendem peça de trem.', 'Limpe o caminho e desça no Porão deles. A Capitã Maré-Baixa sabe quem encomendou.'], ja: 'O Porão fica ao norte da estrada que vai para Vila Ramagem.', fim: ['"Um homem sem rosto, que pagou com bilhetes em branco"? Isso não me cheira bem.', 'Leve essa história para Teodoro, em Vila Ramagem. A pé é estrada reta para o leste. De trem é mais rápido, mas o Tito cobra.'] },
  { id: 'ab3', c: 1, tema: 'a3', lvl: 5, n: 'Madeira que Canta', mata: 7, onde: 'na Mata Velha', d: 'Os dormentes da linha estão apodrecendo de baixo para cima. A doença vem da Raiz Oca, ao sul da vila.',
    da: ['Bilhetes em branco... Então chegou aqui também. Os dormentes da linha apodrecem por baixo, e as árvores cochicham nomes que ninguém conhece.', 'A doença vem da Raiz Oca, ao sul. Abra caminho na Mata e corte o mal de onde ele nasce.'], ja: 'A Raiz Oca fica no fim da estrada sul de Vila Ramagem.', fim: ['O Velho Carvalho descansou. Dentro do tronco havia isto: uma placa de estação, lisa, sem nome nenhum.'] },
  { id: 'ab4', c: 1, tema: 'a4', lvl: 7, n: 'O Templo Embaixo d\'Água', mata: 8, onde: 'na Mata Velha', d: 'O sino de Vila Ramagem foi fundido com bronze de um templo antigo. O templo afundou, e o sino emudeceu junto.',
    da: ['O nosso sino é de bronze de templo. O templo afundou no brejo na mesma noite em que ele calou.', 'Siga a estrada do norte e desça no Templo Afundado. Cuidado com o guardião: ele não distingue ladrão de visita.'], ja: 'O Templo Afundado fica a oeste da estrada do norte.', fim: ['Ouviu? O sino da vila respondeu sozinho! Dois já falam.', 'O próximo é o de Miragem, no Deserto de Âmbar, a leste. Procure Samira. Ela vai cobrar pela conversa.'] },
  { id: 'ab5', c: 2, tema: 'a5', lvl: 9, n: 'Bilhete para o Sol', mata: 8, onde: 'no Deserto de Âmbar', d: 'Samira tem um mapa da ferrovia mais velho que a ferrovia. Ele mostra sete estações, e a sétima foi raspada.',
    da: ['Zulmira, Teodoro e agora você. Sente. Quanto vale um mapa da Linha da Aurora com sete estações?', 'Sete, sim. A última foi raspada com unha. Quem enterrou o cartógrafo levou a legenda para a Tumba do Sol, a sudoeste. Traga e o mapa é seu.'], ja: 'A Tumba do Sol fica a sudoeste de Miragem, perto da divisa com a Mata.', fim: ['"Onde o trem para e ninguém lembra de ter descido." Bonito. Horrível, mas bonito.'] },
  { id: 'ab6', c: 2, tema: 'a6', lvl: 11, n: 'O Reflexo do Homem sem Rosto', mata: 8, onde: 'no Deserto de Âmbar', d: 'Dizem que o Palácio de Vidro mostra a cara verdadeira de quem passa. O homem dos bilhetes em branco passou por lá.',
    da: ['O homem dos bilhetes em branco dormiu no Palácio de Vidro, a sudeste. Vidro guarda reflexo, sabia?', 'O Vidraceiro não gosta de clientes. Quebre o que for preciso e veja quem estava lá.'], ja: 'O Palácio de Vidro fica a sudeste, no fim da estrada que sai pelo portão sul.', fim: ['Uma farda de maquinista e, no lugar do rosto, uma placa em branco... O sino de Miragem tocou quando você contou isso. Três.', 'Nevália é ao norte da Mata, no alto da serra. Diga ao velho Olavo que ele ainda me deve um camelo.'] },
  { id: 'ab7', c: 5, tema: 'a7', lvl: 12, n: 'Neve nos Trilhos', mata: 9, onde: 'na Serra Branca', d: 'As Galerias de Gelo cresceram por baixo da linha. Alguém canta lá dentro, e quem escuta esquece o caminho de casa.',
    da: ['Camelo? Que camelo? Sente perto do fogo. O gelo cresceu por baixo da linha, e uma cantiga sobe das Galerias, a leste.', 'Quem ouve esquece o caminho de casa. Tape os ouvidos, limpe a serra e faça a Vovó Nevasca parar de cantar.'], ja: 'As Galerias de Gelo ficam a sudeste daqui, perto da estrada que vem da Mata.', fim: ['Silêncio, enfim. Minha avó cantava essa mesma música. Ela contava de uma estação que o Véu engoliu inteira, com gente dentro.'] },
  { id: 'ab8', c: 5, tema: 'a8', lvl: 14, n: 'O Sino nas Alturas', mata: 9, onde: 'na Serra Branca', d: 'O sino de Nevália não foi calado: foi levado. O Rei das Penas gosta de coisas que brilham.',
    da: ['O nosso sino não calou: voou. O Rei das Penas junta tudo o que brilha no Ninho dos Ventos, a oeste.', 'Suba lá e traga de volta. E não olhe para baixo.'], ja: 'O Ninho dos Ventos fica a sudoeste de Nevália, depois da curva da estrada.', fim: ['Pendurado de novo! Quatro sinos, {heroi}. Faltam dois.', 'Forte Caldeira é do outro lado do mundo, a leste. Vá de trem, criatura. As suas botas agradecem.'] },
  { id: 'ab9', c: 3, tema: 'a9', lvl: 15, n: 'Caldeira Cheia', mata: 10, onde: 'nas Terras de Brasa', d: 'Um trem fora do horário abastece todas as noites no Forte Caldeira. O carvão que ele leva sai da Fornalha Viva.',
    da: ['Um trem que não está na tabela para aqui toda madrugada. Sem luz, sem ninguém. Leva carvão e deixa um bilhete em branco.', 'O carvão sai da Fornalha Viva, ao sul. Apague aquilo, e quero ver ele andar.'], ja: 'A Fornalha Viva fica a sudoeste do Forte, perto da estrada da Encruzilhada.', fim: ['Fornalha fria. Esta noite o trem passou devagar, e eu li o letreiro: "Sétima Estação". Me arrepiei toda.'] },
  { id: 'ab10', c: 3, tema: 'a10', lvl: 16, n: 'O Forte que Derreteu', mata: 10, onde: 'nas Terras de Brasa', d: 'O General Fuligem jurou proteger a linha. O fogo levou o corpo, mas não a ordem que ele deu: não deixar trem nenhum passar.',
    da: ['O sino do Forte está com o General Fuligem, no Forte Derretido, a nordeste. Ele morreu dando a ordem de fechar a linha, e ainda obedece.', 'Dispense o homem do serviço. Com respeito, mas dispense.'], ja: 'O Forte Derretido fica a nordeste. Saia pelo portão leste e suba.', fim: ['Ele fechou a linha para a Sétima Estação não chegar aqui... Ah, General. Cinco sinos.', 'O último é o de Última Luz. É lá que o mundo acaba. Vesta espera por você no farol.'] },
  { id: 'ab11', c: 4, tema: 'a11', lvl: 18, n: 'O Trem das Três e Nada', mata: 11, onde: 'na Beira do Véu', d: 'O Maquinista sem rosto recolhe quem se perde e leva para uma estação que ninguém lembra. O trem dele dorme na Estação Fantasma.',
    da: ['Do farol eu vejo o trem dele todas as noites. O Maquinista recolhe quem se perde e leva para uma estação que ninguém lembra.', 'Ele dorme na Estação Fantasma, a nordeste. Pegue o apito dele, e o trem para.'], ja: 'A Estação Fantasma fica a nordeste de Última Luz, ao norte da estrada.', fim: ['O apito... ele foi gente, sabia? Maquinista da linha, no dia em que o Véu desceu. Só queria levar todo mundo para casa.', 'Seis sinos podem falar agora. Se tocarem juntos, o Véu abre, e a Sétima Estação vai ter de aparecer.'] },
];
for (const m of LINHA) {
  Q[m.id] = { n: m.n, type: 'main', lvl: m.lvl, d: m.d, stages: [{ t: 'Vença ' + m.mata + ' criaturas ' + m.onde + '.', kill: A.BICHOS[A.CID[m.c].reg], n: m.mata }, { t: T[m.tema].n + ': derrote ' + MON[T[m.tema].chefe].n + ' no último andar.', kill: T[m.tema].chefe, n: 1 }, 'Volte a ' + TIME[m.c][0] + ', em ' + A.CID[m.c].n + '.'],
    rew: { gold: Math.round((60 + m.lvl * m.lvl * 5.5) / 10) * 10, xp: xp(m.lvl, 0.42), items: [[['pocao', 'pocao_maior', 'pocao_maior', 'pocao_superior', 'pocao_suprema'][Math.min(4, Math.floor(m.lvl / 4))], 2]], loot: [m.lvl + 1, m.lvl < 9 ? 'raro' : 'epico'] } };
}
A.LINHA = LINHA;
const faltam = () => A.CID.filter((c) => !(G.st && G.st.flags['ab_sino' + c.i])).map((c) => c.n);
Q.ab12 = { n: 'Seis Sinos, Um Trem', type: 'main', lvl: 19, d: 'Se os seis sinos tocarem, o Véu abre caminho até a Sétima Estação. O que a engoliu ainda está lá, comendo nomes.',
  stages: [{ get t() { const f = faltam(); return 'Toque os sinos das seis estações' + (f.length && f.length < 6 ? '. Falta' + (f.length > 1 ? 'm: ' : ': ') + f.join(', ') : '') + '.'; } }, { t: 'A Sétima Estação: desça até o último andar, no fim da estrada leste da Beira do Véu, e devolva os nomes.', kill: 'ab_esquecimento', n: 1 }, 'Volte a Vesta, em Última Luz.'],
  rew: { gold: 5000, xp: xp(19, 0.9), items: [['elixir', 3]], loot: [20, 'lendario'] } };
// à parte: pedidos de moradores
const lado = (id, n, lvl, d, stages, rew) => (Q[id] = { n, type: 'side', lvl, d, stages, rew: Object.assign({ xp: xp(lvl, 0.3), gold: Math.round((40 + lvl * lvl * 3) / 10) * 10 }, rew) });
lado('ab_s1', 'Rede Rasgada', 2, 'Nilo precisa de seda de aranha para remendar a rede. As aranhas não vão gostar da ideia.', [{ t: 'Junte 3 Sedas de Aranha para Nilo, em Porto Alvorada.', item: 'seda_aranha', n: 3 }], { items: [['pocao', 3]] });
lado('ab_s2', 'Carta para Bento', 3, 'Lia não vê o irmão desde que ele foi trabalhar na Mata. A carta é curta. A estrada, nem tanto.', ['Leve a carta de Lia para Bento, em Vila Ramagem.', 'Conte a Lia, em Porto Alvorada, que o Bento recebeu a carta.'], { loot: [5, 'raro'] });
lado('ab_s3', 'Musgo com Dentes', 5, 'Os lobos de musgo cercaram o corte de lenha de Bento.', [{ t: 'Derrote 5 Lobos de Musgo na Mata Velha.', kill: 'lobo_musgo', n: 5 }, 'Volte a Bento, em Vila Ramagem.'], { items: [['pocao_maior', 2]] });
lado('ab_s4', 'Pipo Sumiu', 6, 'Pipo, filho de Dora, foi catar cogumelos no sudeste da Mata e não voltou.', ['Procure Pipo no sudeste da Mata Velha.', 'Conte a Dora, em Vila Ramagem, que Pipo está bem.'], { loot: [7, 'raro'] });
lado('ab_s5', 'Água para o Poço Seco', 8, 'Um eremita mora no meio do deserto, ao lado de um poço seco. Kalil manda água, mas alguém precisa levar.', ['Leve o odre de Kalil ao eremita, no norte do Deserto de Âmbar.', 'Volte a Kalil, em Miragem.'], { items: [['tonico', 2]] });
lado('ab_s6', 'Ferrões no Bazar', 9, 'Nadir vende antídoto, mas prefere vender tapetes. Os escorpiões precisam diminuir.', [{ t: 'Derrote 5 Escorpiões de Âmbar.', kill: 'escorpiao', n: 5 }, 'Volte a Nadir, em Miragem.'], { loot: [11, 'raro'] });
lado('ab_s7', 'Panela de Mithril', 12, 'Frida jura que sopa feita em panela de mithril nunca esfria.', [{ t: 'Leve 3 Mithril para Frida, em Nevália.', item: 'mithril', n: 3 }], { items: [['pocao_suprema', 1]] });
lado('ab_s8', 'Corda Solta', 13, 'Ivo subiu a serra, ao norte de Nevália, para ver o Véu de cima. A corda dele voltou sozinha.', ['Procure Ivo na Serra Branca, a nordeste de Nevália.', 'Conte a Tomás, em Nevália, o que aconteceu.'], { loot: [14, 'epico'] });
lado('ab_s9', 'Matilha em Chamas', 15, 'Os cães de brasa derretem as rodas dos vagões de Bruno.', [{ t: 'Derrote 6 Cães de Brasa.', kill: 'cao_brasa', n: 6 }, 'Volte a Bruno, em Forte Caldeira.'], { items: [['elixir', 1]] });
lado('ab_s10', 'Relógio Atrasado', 15, 'Irene consertou o relógio de Nadir. Falta alguém levar até Miragem.', ['Leve o relógio de Irene para Nadir, em Miragem.', 'Volte a Irene, em Forte Caldeira.'], { loot: [16, 'epico'] });
lado('ab_s11', 'Quem Ficou no Trem', 18, 'Ciro perdeu a irmã no trem do Maquinista. Ele quer que os passageiros descansem.', [{ t: 'Liberte 6 Passageiros Perdidos na Beira do Véu.', kill: 'passageiro', n: 6 }, 'Volte a Ciro, em Última Luz.'], { loot: [19, 'epico'] });
lado('ab_s12', 'O Mar, Mais Uma Vez', 17, 'Dona Alma nasceu em Porto Alvorada e já não aguenta a viagem. Ela só quer uma concha.', ['Peça uma concha a Nilo, em Porto Alvorada.', 'Leve a concha a Dona Alma, em Última Luz.'], { items: [['elixir', 2]] });
const semSelo = () => A.CID.filter((c) => !(G.st && G.st.flags['ab_selo' + c.i])).map((c) => c.n);
Q.ab_selos = { n: 'Caderno de Carimbos', type: 'side', lvl: 4, d: 'Quem carimba o caderno nos seis guichês da Linha da Aurora ganha um presente da companhia. Vale ir a pé, mas aí ninguém acredita.', stages: [{ get t() { const f = semSelo(); return 'Carimbe o caderno nos seis guichês' + (f.length && f.length < 6 ? '. Falta' + (f.length > 1 ? 'm: ' : ': ') + f.join(', ') : '') + '.'; } }], rew: { gold: 1200, xp: xp(12, 0.5), loot: [15, 'epico'] } };
const FERAN = A.FERAS.map((f) => f[0]);
Q.ab_cacada = { n: 'As Seis Feras', type: 'side', lvl: 6, d: 'Estalo coleciona histórias das feras que têm nome. São seis, uma por região, sempre longe da estrada.', stages: FERAN.map((id, i) => ({ t: 'Derrote ' + MON[id].n + ' (nível ' + MON[id].lvl + '), longe das estradas: ' + A.REG[i].n + '.', kill: id, n: 1 })).concat(['Volte a Estalo, na Encruzilhada, no centro do mapa.']), rew: { gold: 3000, xp: xp(18, 0.7), loot: [20, 'lendario'] } };

// para onde a seta da missão aponta: [x, y], 'cidade' ou 'tema' por etapa; função quando muda no meio
A.ALVO = {
  ab12: [() => { const c = A.CID.filter((q) => !G.st.flags['ab_sino' + q.i]); return c.length ? c.sort((a, b) => G.S.Aberto.dist(a.id) - G.S.Aberto.dist(b.id))[0].id + '/sino' : null; }, 'a12', 'ab_ultimaluz_chefe'],
  ab_selos: [() => { const c = A.CID.filter((q) => !G.st.flags['ab_selo' + q.i]); return c.length ? c.sort((a, b) => G.S.Aberto.dist(a.id) - G.S.Aberto.dist(b.id))[0].id + '_guiche' : null; }],
  ab_s1: ['ab_nilo'], ab_s2: ['ab_bento', 'ab_lia'], ab_s3: [null, 'ab_bento'], ab_s4: ['ab_pipo', 'ab_dora'], ab_s5: ['ab_eremita', 'ab_kalil'], ab_s6: [null, 'ab_nadir'], ab_s7: ['ab_frida'], ab_s8: ['ab_escalador', 'ab_tomas'], ab_s9: [null, 'ab_bruno'], ab_s10: ['ab_nadir', 'ab_irene'], ab_s11: [null, 'ab_ciro'], ab_s12: ['ab_nilo', 'ab_alma'],
  ab_cacada: FERAN.concat(['ab_estalo']),
};
for (const m of LINHA) A.ALVO[m.id] = [null, m.tema, A.CID[m.c].id + '_chefe'];

// ============================ CONTRATOS ============================
const ct = (c, mon, n, lvl, t, d, o) => { const M = MON[mon], b = M.boss; G.D.CONTRACTS.push(Object.assign({ id: 'abc_' + c + '_' + mon, town: A.CID[c].id, t, d, kind: 'kill', mon, n, lvl, pts: b ? 3 : lvl > 10 ? 2 : 1, gold: Math.round((b ? 40 : 8) + lvl * (b ? 14 : 4) + lvl * lvl * (b ? 1 : 0.35)), xp: Math.round(M.xp * (b ? 0.4 : 0.55)), obj: b ? 'Derrote ' + M.n : 'Derrote {n}: ' + M.n }, o)); };
const ci = (c, item, n, lvl, t, d) => G.D.CONTRACTS.push({ id: 'abi_' + c + '_' + item, town: A.CID[c].id, t, d, kind: 'item', item, n, lvl, pts: 1, gold: Math.round(10 + lvl * 7), xp: xp(lvl, 0.03), obj: 'Entregue {n}: ' + G.D.ITEMS[item].n });
ct(0, 'slime', [2, 3], 1, 'Gosma no cais', 'Escorregaram três estivadores. Acabe com {n} gosmas.'); ct(0, 'caranguejo', [2, 4], 2, 'Pinças na areia', 'Derrote {n} caranguejos na praia.'); ct(0, 'gaivota', [2, 3], 2, 'Ladras de peixe', 'Elas levaram o almoço do porto. Derrote {n}.'); ct(0, 'lobo', [2, 3], 2, 'Uivos no pasto', 'Abata {n} lobos nos Campos.'); ci(0, 'erva_lunar', [2, 4], 2, 'Chá de estivador', 'O armazém compra {n} ervas-lunares.'); ct(0, 'ab_javarei', [1, 1], 5, 'O dono do pasto', 'Javarrei derrubou outra cerca. E a casa atrás dela.', { min: 4 }); ct(0, 'ab_lodo', [1, 1], 5, 'Túnel limpo', 'O Rei Lodo volta com a maré. Derrote-o de novo.', { min: 4 });
ct(1, 'lobo_musgo', [2, 4], 5, 'Trilha segura', 'Abata {n} lobos de musgo.'); ct(1, 'vespa', [2, 3], 6, 'Zumbido', 'Ninguém colhe mel com {n} vespas-rainhas soltas.'); ct(1, 'fada_corrompida', [2, 3], 8, 'Luzes erradas', 'Derrote {n} fadas corrompidas.'); ct(1, 'goblin', [3, 4], 5, 'Pedágio de goblin', 'Cobram para atravessar a ponte. Derrote {n}.'); ci(1, 'seda_aranha', [2, 4], 5, 'Cordas novas', 'A vila precisa de {n} sedas de aranha.'); ct(1, 'ab_tecela', [1, 1], 8, 'Olhos demais', 'Mil-Olhos voltou a fazer teia entre as árvores.', { min: 6 }); ct(1, 'ab_carvalho', [1, 1], 8, 'Poda', 'O Velho Carvalho brotou podre outra vez.', { min: 6 });
ct(2, 'chacal', [2, 4], 8, 'Risadas à noite', 'Abata {n} chacais das dunas.'); ct(2, 'salteador', [2, 3], 9, 'Caravana roubada', 'Derrote {n} salteadores.'); ct(2, 'mumia', [2, 3], 10, 'Fora da cama', 'Ponha {n} múmias para dormir.'); ct(2, 'golem_vidro', [1, 2], 10, 'Cacos', 'Quebre {n} golens de vidro.'); ci(2, 'minerio_ferro', [2, 4], 8, 'Cobre e ferro', 'Leila compra {n} minérios de ferro.'); ct(2, 'ab_ferrao', [1, 1], 11, 'Meio-dia em ponto', 'O Ferrão do Meio-Dia está na rota das caravanas.', { min: 9 }); ct(2, 'ab_verme', [1, 1], 11, 'A areia se mexe', 'A Mãe das Areias acordou de novo.', { min: 9 });
ct(5, 'lobo_inverno', [2, 4], 12, 'Pegadas no quintal', 'Abata {n} lobos do inverno.'); ct(5, 'kobold', [3, 4], 12, 'Buracos na linha', 'Derrote {n} kobolds.'); ct(5, 'yeti', [1, 2], 13, 'Vizinhos grandes', 'Derrote {n} yetis.'); ct(5, 'troll', [1, 2], 13, 'Ponte ocupada', 'Derrote {n} trolls.'); ci(5, 'mithril', [1, 2], 12, 'Prego que não enferruja', 'Astrid compra {n} mithril.'); ct(5, 'ab_alva', [1, 1], 14, 'Lua cheia', 'Alva, a Loba da Lua, foi vista perto da vila.', { min: 12 }); ct(5, 'ab_nevasca', [1, 1], 14, 'Cantiga de novo', 'A Vovó Nevasca voltou a cantar.', { min: 12 });
ct(3, 'cao_brasa', [2, 4], 15, 'Rodas derretidas', 'Abata {n} cães de brasa.'); ct(3, 'elemental_fogo', [2, 3], 15, 'Fogo solto', 'Apague {n} elementais.'); ct(3, 'golem_ferro', [1, 2], 15, 'Sucata que anda', 'Desmonte {n} golens de ferro.'); ct(3, 'salamandra', [2, 3], 15, 'Banho de lava', 'Derrote {n} salamandras.'); ct(3, 'fundidor', [2, 3], 16, 'Turno da noite', 'Dispense {n} fundidores amaldiçoados.'); ct(3, 'ab_rochedo', [1, 1], 17, 'A montanha mudou de lugar', 'O Rochedo Andante está perto demais do Forte.', { min: 15 }); ct(3, 'ab_brasamae', [1, 1], 17, 'Fornalha acesa', 'Brasa-Mãe acendeu a fornalha outra vez.', { min: 15 });
ct(4, 'cao_vazio', [2, 4], 17, 'Latidos do avesso', 'Abata {n} cães do Vazio.'); ct(4, 'passageiro', [2, 3], 17, 'Fim da linha', 'Liberte {n} passageiros perdidos.'); ct(4, 'fio_veu', [2, 3], 18, 'Costura', 'Corte {n} fios do Véu.'); ct(4, 'olho_abissal', [1, 2], 17, 'Quem vigia o farol', 'Cegue {n} olhos abissais.'); ct(4, 'devorador', [1, 2], 18, 'Fome', 'Derrote {n} devoradores.'); ct(4, 'ab_sorriso', [1, 1], 20, 'Não sorria de volta', 'O Sorriso foi visto da janela do farol.', { min: 18 }); ct(4, 'ab_maquinista', [1, 1], 20, 'Atraso', 'O Maquinista voltou ao posto.', { min: 18 });

// ============================ FALAS ============================
const falas = (w, l) => l.map((s) => say(w, s));
D.ab_chegada = [
  N('Um apito comprido, uma nuvem de vapor, cheiro de sal. O trem vai embora e você fica na plataforma.'),
  say('ab_alvorada_chefe', 'Bem-vind{o|a} a Porto Alvorada, {heroi}! Eu sou a Zulmira, cuido desta ponta da Linha da Aurora.'),
  say('ab_alvorada_chefe', 'São seis cidades, uma estrada comprida entre elas e bicho por todo lado. Dá para ir a pé. Dá para ir de trem, se você tiver ouro. Atalho mágico não existe por aqui.'),
  say('ab_alvorada_chefe', 'As pessoas que você cruzar pelo caminho vieram de outras Eldorias. Se quiser companhia, combinem um lugar e vão até lá: o mapa mostra onde cada um está.'),
  ['call', 'ab_dar_ab1'],
];
for (let c = 0; c < 6; c++) { // chefes das estações
  const w = A.CID[c].id + '_chefe', L = LINHA.filter((m) => m.c === c), S = [];
  for (const m of L) {
    const ant = LINHA[LINHA.indexOf(m) - 1];
    D['ab_dar_' + m.id] = falas(w, m.da).concat([['quest', 'start', m.id]]);
    S.push(IF('q:' + m.id + '==2', falas(w, m.fim).concat([['quest', 'done', m.id], ['flag', 'ab_fez_' + m.id], END])));
    S.push(IF('qactive:' + m.id, [say(w, m.ja), END]));
    S.push(IF(['!q:' + m.id].concat(ant ? ['qdone:' + ant.id] : [], ['lvl>=' + Math.max(1, m.lvl - 1)]), [['call', 'ab_dar_' + m.id], END]));
    S.push(IF(['!q:' + m.id].concat(ant ? ['qdone:' + ant.id] : []), [say(w, 'Tenho serviço para você, mas o caminho é feio. Volte quando estiver no nível ' + Math.max(1, m.lvl - 1) + '. Os contratos do quadro ajudam.'), END]));
  }
  if (c === 4) S.push(
    IF('q:ab12==2', [say(w, 'Olhe para o Véu. Uma luz de estação, acesa. E gente descendo na plataforma, olhando em volta, dizendo o próprio nome em voz alta.'), ['quest', 'done', 'ab12'], say(w, 'Sete estações outra vez. A Linha da Aurora está inteira, {heroi}, e foi você quem fechou o anel.'), END]),
    IF('q:ab12==0', [say(w, 'Toque o sino de cada estação. Seis cidades, seis sinos. Se tem um dia para gastar com bilhete de trem, é hoje.'), END]),
    IF('q:ab12==1', [say(w, 'O Véu abriu no fim da estrada leste. Lá dentro, repita o seu nome. É disso que ela tem fome.'), END]),
    IF(['qdone:ab11', '!q:ab12'], [say(w, 'Os seis sinos têm voz de novo, mas precisam ser chamados. Dê a volta no anel e toque um por um, com a sua mão.'), say(w, 'Quando o sexto tocar, a Sétima Estação aparece. E aí, {heroi}, você entra.'), ['quest', 'start', 'ab12'], END]),
    IF('qdone:ab12', [say(w, 'O farol agora só serve para ver navio e trem. Que trabalho bom.'), END]));
  const cedo = ['Os sinos calaram, e cada cidade guarda um pedaço da história. Ela começa em Porto Alvorada, com a Zulmira.', 'Ouvi o seu nome no apito do trem. Continue de estação em estação.'];
  S.push(IF('!qdone:' + (L.length ? LINHA[Math.max(0, LINHA.indexOf(L[0]) - 1)].id : 'ab1'), say(w, cedo[0])), IF('qdone:' + L[L.length - 1].id, say(w, c === 4 ? 'O farol fica aceso enquanto houver quem volte.' : 'O sino daqui toca firme. ' + cedo[1])));
  D[w] = S;
}
// guichê: vende bilhete e carimba o caderno
const OI = ['Próximo! Bilhete para onde?', 'Cuidado com o vão entre a árvore e a plataforma. Vai viajar?', 'Sombra, água e trem no horário. O senhor trem, digo. Quer embarcar?', 'Fale alto, a caldeira faz barulho! Bilhete?', 'Daqui o trem só volta. Mas volta bem iluminado.', 'Entre logo que está ventando! Vai de trem?'];
A.CID.forEach((c, i) => {
  const w = c.id + '_guiche';
  D[w] = [
    IF(['!q:ab_selos', 'lvl>=3'], [say(w, 'Ainda não tem o caderno de carimbos da companhia? Seis cidades, seis carimbos, e um presente para quem completar. Tome um!'), ['quest', 'start', 'ab_selos']]),
    IF(['qactive:ab_selos', '!flag:ab_selo' + i], [say(w, 'Caderno de carimbos? Que capricho! Pronto, este é o de ' + c.n + '.'), ['fn', () => { G.S.Aberto.carimba(i); }]]),
    say(w, OI[i]),
    ['fn', () => G.S.Aberto.guiche(i)],
  ];
  D[c.id + '_loja'] = [say(c.id + '_loja', ['Tudo fresco, menos o preço do frete.', 'Colhi hoje cedo. Só a raiz mordeu um pouco.', 'Para você, preço de amigo. Amigo rico, mas amigo.', 'Poção forte para lugar forte. Aqui não vendo xarope.', 'Leve luz e leve cura. O Véu gosta de quem viaja leve.', 'Limpe a neve das botas e olhe à vontade.'][i]), ch(['Ver o que tem.', [['ui', 'shop', c.id + '_loja']]], ['Até logo.', [END]])];
  D[c.id + '_forja'] = [say(c.id + '_forja', ['Aço que aguenta maresia aguenta qualquer coisa.', 'Cabo de madeira boa, lâmina melhor ainda.', 'Cobre canta, ferro resmunga. Eu trabalho com os dois.', 'Aqui a fornalha nunca apaga. Nem eu.', 'Ferro temperado à luz do farol. Corta até sombra.', 'Bigorna fria, martelo quente. É assim que se faz.'][i]), ch(['Ver armas e armaduras.', [['ui', 'shop', c.id + '_forja']]], ['Aprimorar equipamento.', [['ui', 'shop', { id: c.id + '_forja', tab: 'up' }]]], ['Até logo.', [END]])];
  D[c.id + '_pouso'] = [say(c.id + '_pouso', ['Cama com vista para o mar. O barulho é de graça.', 'As camas ficam nos galhos. Não role muito.', 'Tapete macio, chá de hortelã e nenhum escorpião. Prometo.', 'O chão é quente, então ninguém passa frio.', 'Deixo a lamparina acesa a noite toda. É regra da casa.', 'Tem sopa. Sempre tem sopa.'][i]), ch(['Quero descansar.', [['ui', 'inn', 8 + c.lvl * 4]]], ['Até logo.', [END]])];
  D[c.id + '_mestre'] = [say(c.id + '_mestre', 'Quem viaja muda. Se quiser repensar o que aprendeu, eu ajudo.'), ch(['Quero redistribuir pontos.', [['ui', 'trainer']]], ['Alguma dica?', [say(c.id + '_mestre', ['A cor do nome do monstro diz o perigo: verde é tranquilo, vermelho é encrenca.', 'As masmorras mudam todos os dias às seis da manhã. A luz da entrada cura.', 'Ao cair em batalha, você acorda na última cidade em que esteve, com um pouco menos de ouro.', 'Fogo não machuca quem nasceu na lava. Leve gelo.', 'Na Beira do Véu, vá em grupo. Combinem uma estação e se encontrem lá.', 'Feras com nome ficam longe da estrada. Pagam bem no quadro de contratos.'][i])]], ['Até logo.', [END]])];
});
// pedidos: dar, conferir e agradecer
const pede = (w, id, da, ja, fim, extra) => [
  ...(extra || []),
  ...(fim ? [IF('q:' + id + '==' + (Q[id].stages.length - 1), falas(w, fim).concat([['quest', 'done', id], END]))] : []),
  IF('qactive:' + id, [say(w, ja), END]),
];
const novo = (w, id, da, nv) => IF(['!q:' + id].concat(nv ? ['lvl>=' + nv] : []), falas(w, da).concat([ch(['Pode deixar.', [['quest', 'start', id], END]], ['Agora não.', [END]])]));
const junta = (w, id, item, n, fim, ja) => [IF(['qactive:' + id, 'item:' + item + '>=' + n], falas(w, fim).concat([['take', item, n], ['quest', 'done', id], END])), IF('qactive:' + id, [say(w, ja), END])];
D.ab_nilo = [
  IF('q:ab_s12==0', [say('ab_nilo', 'Dona Alma? Ela me ensinou a dar nó! Leve esta concha, a mais bonita da praia. Diga que o mar continua no lugar.'), ['quest', 'adv', 'ab_s12'], END]),
  ...junta('ab_nilo', 'ab_s1', 'seda_aranha', 3, ['Seda de primeira! Agora nem tubarão escapa.'], 'Três sedas de aranha. As aranhas ficam nas moitas, longe da estrada.'),
  novo('ab_nilo', 'ab_s1', ['A rede rasgou de fora a fora. Com seda de aranha eu remendo, mas aranha e eu não nos damos.', 'Traz três para mim?']), say('ab_nilo', 'Hoje o peixe está mordendo. O caranguejo também.')];
D.ab_lia = [...pede('ab_lia', 'ab_s2', null, 'Vila Ramagem fica a leste. O Bento usa camisa vermelha e chapéu nenhum.', ['Ele está comendo direito? Vai voltar no verão? Ah, que alívio! Fique com isto.']), novo('ab_lia', 'ab_s2', ['Meu irmão foi cortar lenha em Vila Ramagem e esqueceu que papel existe.', 'Leva esta carta para ele?']), say('ab_lia', 'Quando o trem apita, eu sempre olho. Vai que é o Bento.')];
D.ab_bento = [
  IF('q:ab_s2==0', [say('ab_bento', 'Letra da Lia! "Você está vivo?", ela pergunta. Diga que sim, e que volto no verão.'), ['quest', 'adv', 'ab_s2'], END]),
  ...pede('ab_bento', 'ab_s3', null, 'Cinco lobos de musgo. Eles parecem moita até abrirem a boca.', ['Já dá para ouvir passarinho de novo. Obrigado!']), novo('ab_bento', 'ab_s3', ['Não dá para cortar lenha com lobo de musgo em volta. Você senta na moita, e a moita rosna.', 'Derruba uns cinco?'], 4), say('ab_bento', 'Machado afiado, lanche no bolso. Dia bom.')];
D.ab_dora = [...pede('ab_dora', 'ab_s4', null, 'Ele gosta do lugar onde nascem os cogumelos azuis, no sudeste. Por favor, vá depressa.', ['Meu menino! De castigo até o fim do outono, e o abraço vem antes. Obrigada, {heroi}.']), novo('ab_dora', 'ab_s4', ['Você viu um menino deste tamanho? O Pipo foi catar cogumelos no sudeste da Mata e não voltou.', 'Eu iria, mas alguém precisa estar em casa se ele aparecer.'], 5), say('ab_dora', 'Pipo anda na linha agora. Na linha do trem não, na outra.')];
D.ab_pipo = [IF('q:ab_s4==0', [say('ab_pipo', 'Eu não estou perdido! Só não sei onde a vila foi parar.'), say('ab_pipo', 'Ela fica para o noroeste? Eu sigo a fumaça do trem, então. Diga à mamãe que levo cogumelos!'), ['quest', 'adv', 'ab_s4'], END]), say('ab_pipo', 'Cogumelo azul não se come. Descobri do jeito difícil.')];
D.ab_kalil = [...pede('ab_kalil', 'ab_s5', null, 'O poço seco fica ao norte de Miragem, no meio do nada. Não beba a água do velho.', ['Ele resmungou? Então está ótimo. Aqui, pelo suor.']), novo('ab_kalil', 'ab_s5', ['Tem um eremita ao lado de um poço seco, no norte do deserto. Teimoso feito camelo.', 'Leva este odre para ele?'], 7), say('ab_kalil', 'Água fresca! Do lago para a sua boca, com lucro no meio.')];
D.ab_eremita = [IF('q:ab_s5==0', [say('ab_eremita', 'Água do Kalil? Hum. Morna. Diga que está morna.'), say('ab_eremita', 'O poço não está seco, está quieto. Escuto um trem lá no fundo. Vazio, e cheio de gente.'), ['quest', 'adv', 'ab_s5'], END]), say('ab_eremita', 'Psiu. Ele está passando agora.')];
D.ab_nadir = [
  IF('q:ab_s10==0', [say('ab_nadir', 'O relógio! E está andando! Irene é um gênio. Atrasado três minutos, mas um gênio.'), ['quest', 'adv', 'ab_s10'], END]),
  ...pede('ab_nadir', 'ab_s6', null, 'Cinco escorpiões de âmbar. Olhe dentro da bota antes de calçar.', ['Nenhum ferrão no bazar hoje! Escolha um tapete. Esse não. Esse também não.']), novo('ab_nadir', 'ab_s6', ['Um tapete, um escorpião. Dois tapetes, dois escorpiões. Assim não dá para vender!', 'Acaba com uns cinco para mim?'], 8), say('ab_nadir', 'Tapete voador não tenho. Tapete que escorrega, tenho três.')];
D.ab_frida = [...junta('ab_frida', 'ab_s7', 'mithril', 3, ['Isso! Agora a sopa vai ficar quente até o verão. Se houver verão.'], 'Três pedaços de mithril. Os veios aparecem na neve, brilhando.'), novo('ab_frida', 'ab_s7', ['Panela de ferro esfria em um minuto aqui. De mithril, nunca mais.', 'Consegue três pedaços para mim?'], 11), say('ab_frida', 'Quer sopa? Todo mundo quer sopa.')];
D.ab_tomas = [...pede('ab_tomas', 'ab_s8', null, 'O Ivo foi para o nordeste, beirando a montanha. Leve um casaco a mais.', ['Vivo e escrevendo poesia. Pior do que eu pensava. Obrigado, de verdade.']), novo('ab_tomas', 'ab_s8', ['A corda do Ivo voltou sozinha da montanha. O Ivo, não.', 'Ele queria ver o Véu lá do alto, a nordeste. Pode procurar?'], 12), say('ab_tomas', 'Na serra, quem anda devagar chega. Quem corre escorrega.')];
D.ab_escalador = [IF('q:ab_s8==0', [say('ab_escalador', 'Resgate? Que resgate? Soltei a corda para subir mais leve. Olha essa vista!'), say('ab_escalador', 'Dá para ver uma estação dentro do Véu. Com luz acesa. Diga ao Tomás que desço quando acabar a tinta.'), ['quest', 'adv', 'ab_s8'], END]), say('ab_escalador', '"Ó neve branca..." Não, está ruim. "Ó branca neve"?')];
D.ab_bruno = [...pede('ab_bruno', 'ab_s9', null, 'Seis cães de brasa. Não faça carinho.', ['Rodas redondas de novo! Você não imagina como é difícil andar com roda quadrada.']), novo('ab_bruno', 'ab_s9', ['Cão de brasa dorme em cima da roda do vagão. De manhã a roda virou poça.', 'Espanta uns seis?'], 14), say('ab_bruno', 'Se está pingando, é vapor. Se está brilhando, corra.')];
D.ab_irene = [...pede('ab_irene', 'ab_s10', null, 'Nadir vende tapetes na praça de Miragem. Não balance o relógio!', ['Três minutos atrasado? Impossível. O sol é que está adiantado. Obrigada!']), novo('ab_irene', 'ab_s10', ['Terminei o relógio de Nadir, de Miragem, mas não posso largar a oficina.', 'Você vai para o sul? Leva para mim?'], 14), say('ab_irene', 'Um relógio parado acerta duas vezes por dia. O trem do Tito, nem isso.')];
D.ab_ciro = [...pede('ab_ciro', 'ab_s11', null, 'Seis passageiros. Se um deles perguntar que horas são, responda.', ['Um deles sorriu, você disse? Ela sorria assim. Obrigado.']), novo('ab_ciro', 'ab_s11', ['Minha irmã pegou o trem errado. Ela anda na Beira do Véu, com os outros, e não me reconhece.', 'Liberte quantos puder. Uns seis, pelo menos. Por favor.'], 17), say('ab_ciro', 'Eu guardo o lugar dela no banco da estação.')];
D.ab_alma = [...pede('ab_alma', 'ab_s12', null, 'Porto Alvorada fica do outro lado do anel. Fale com o Nilo, ele me conhece.', ['Encoste no ouvido. Está ouvindo? Setenta anos, e o mar ainda sabe o meu nome.']), novo('ab_alma', 'ab_s12', ['Nasci em Porto Alvorada, sabia? Faz tanto tempo que esqueci o barulho do mar.', 'Se um dia passar por lá, me traz uma concha?'], 16), say('ab_alma', 'Sente um pouco. Quem corre no fim do mundo só chega antes no fim.')];
D.ab_estalo = [
  IF('q:ab_cacada==6', [say('ab_estalo', 'As seis? As SEIS? Senta, conta devagar, começa pelo Javarrei. Não, espera, vou buscar papel.'), ['quest', 'done', 'ab_cacada'], END]),
  IF('qactive:ab_cacada', [say('ab_estalo', 'Seis feras, seis regiões. Elas ficam longe da estrada, e a seta do seu mapa aponta para a próxima.'), END]),
  IF('!q:ab_cacada', [say('ab_estalo', 'Encruzilhada! Oeste é Mata, sul é deserto, leste é fogo, norte é... não vá para o norte.'), say('ab_estalo', 'Eu coleciono histórias das feras que têm nome. São seis. Se derrubar todas, quero ouvir cada detalhe, e pago bem.'), ch(['Eu trago as histórias.', [['quest', 'start', 'ab_cacada'], END]], ['Outro dia.', [END]])]),
  say('ab_estalo', 'Já sei todas de cor. Conta a do Sorriso de novo? De dia, por favor.')];
D.ab_sino = [['fn', (R) => G.S.Aberto.sino(R.ctx.ent)]];
D.ab_trem = [N('O trem espera, soltando vapor. Para embarcar é preciso comprar o bilhete no guichê, na plataforma.')];
D.ab_linha = [N('Trilhos descem para dentro da terra. O vento que sobe tem cheiro de carvão, e nenhum mapa mostra o fim.'), ['fn', () => G.S.Online.escolheFenda('lx')]];
} // fim do escopo

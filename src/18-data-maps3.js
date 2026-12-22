// =====================================================================
//  ELDORIA · mapas — Região 3: Lunaris
//  Floresta de Lunaris (selvagem), Aldeia da Lua (cidade dos druidas),
//  Ruínas de Astraleth e o Observatório (espelhos de luz), a Toca das
//  Aranhas e o Bosque do Selo Lunar.
// =====================================================================
{ // escopo próprio
const V = G.D.NPCLOOK, P = G.D.PEOPLE, interior = G.D.interior;
const W = () => G.S.World;
const person = (id, n, look, mon) => (P[id] = { n, look, mon });
const npc = (id, x, y, o) => Object.assign({ id, t: 'npc', x, y, dir: 0, dlg: id, who: o && o.who ? o.who : id }, o || {});
const foe = (id, x, y, group, o) => Object.assign({ id, t: 'enemy', x, y, mon: group[0][0], group, wander: 2, respawn: 1 }, o || {});
// espinheiro que some quando a condição (flag) é cumprida
const espinho = (id, x, y, flag) => ({ id, t: 'obj', x, y, art: 'thorns', solid: 1, cond: '!flag:' + flag, script: 'espinho_' + flag });
const R3 = 'Lunaris';
const ELFO = { ears: 'pointy' };

// ---------- gente de Lunaris ----------
person('sylvara', 'Arquidruida Sylvara', V('#245b49', '#e6e0d4', 'long', { skin: '#d8c4a0', ears: 'pointy', robe: true, robeColor: '#1d4a3c', trim: '#a8e05f', hat: { t: 'antlers', c: '#c9a86a' }, weapon: 'wstaff', orb: '#c7f6ff', cape: '#2f6a3a' }));
person('faelan', 'Mestre Faelan', V('#2a4f9a', '#c0cbdc', 'topknot', { skin: '#8a5a3c', ears: 'pointy', belt: '#c0cbdc', weapon: 'scythe', cape: '#163a6a' }));
person('linn', 'Linn, batedora da Guilda', V('#124e89', '#c9862e', 'braids', { skin: '#f6cfa8', ears: 'pointy', belt: '#feae34', hat: { t: 'bandana', c: '#feae34' }, weapon: 'bow' }));
person('iuna', 'Iuna, guardiã das trocas', V('#b55088', '#1a1423', 'bun', { skin: '#8a5a3c', ears: 'pointy', robe: true, robeColor: '#68386c', trim: '#feae34', blush: 1 }));
person('oren', 'Oren Casca-Grossa', V('#5e3a28', '#6b4527', 'wild', { skin: '#c0805a', ears: 'pointy', beard: '#6b4527', sleeves: 'skin', belt: '#3e2731', wide: 1, weapon: 'hammer' }));
person('musgo', 'Vovó Musgo', V('#3e8948', '#e6e0d4', 'bun', { skin: '#d8c4a0', ears: 'pointy', robe: true, robeColor: '#2f6a3a', trim: '#f4ecd8', small: 1, weapon: 'wstaff', blush: 1 }));
person('tamsin', 'Tamsin', V('#c9862e', '#a8452a', 'ponytail', { skin: '#f6cfa8', ears: 'pointy', belt: '#5e3a28', blush: 1 }));
person('druida', 'Druida do Círculo', V('#2f6a3a', '#5e3a28', 'long', { skin: '#d8c4a0', ears: 'pointy', robe: true, robeColor: '#265c42', hat: { t: 'hood', c: '#265c42' }, weapon: 'wstaff' }));
person('druida_f', 'Druida Ferida', V('#2f6a3a', '#c9862e', 'braids', { skin: '#f6cfa8', ears: 'pointy', robe: true, robeColor: '#265c42' }));
person('elfinho', 'Fio', V('#63c74d', '#a8452a', 'spiky', { skin: '#f6cfa8', ears: 'pointy', small: 1, blush: 1 }));
person('elfinha', 'Gota', V('#5fb4e8', '#e6e0d4', 'braids', { skin: '#c0805a', ears: 'pointy', small: 1, blush: 1 }));
person('ancia_lu', 'Velha Nébula', V('#5a6988', '#c0cbdc', 'long', { skin: '#8a5a3c', ears: 'pointy', robe: true, robeColor: '#3a4466', weapon: 'staff', orb: '#c7f6ff' }));
person('cacador', 'Caçador Aldo', V('#5e3a28', '#3e2731', 'short', { skin: '#e8a77e', beard: '#3e2731', cape: '#3e2731', hat: { t: 'feather', c: '#4a5a3a' }, weapon: 'bow' }));
person('kael_npc', 'Kael, o Arauto', G.D.MON.kael1.look);
['thalia', 'kestrel'].forEach((id) => (P[id] = { n: G.D.COMPS[id].n, look: null }));
person('raizmestre', 'Raizmestre', null, { id: 'raizmestre', n: 'Raizmestre', art: 'treant', pal: { a: '#7a5a3a', b: '#4a3422', d: '#6cc35a', e: '#a8e05f' } });
person('cinza', 'Cinza', null, { id: 'cinza', n: 'Cinza', art: 'wolf', pal: { a: '#8b9bb4', c: '#e6ecf5', e: '#feae34', d: '#5a6988' }, v: { mane: 1 } });
person('fada', 'Fada do Orvalho', null, { id: 'fada', n: 'Fada do Orvalho', art: 'fairy', pal: { a: '#f6cfa8', c: '#5fd3c7', d: '#c7f6ff', e: '#2a4f9a' } });

G.D.SHOPS.lu_forja = { n: 'Casca & Bronze', lvl: 9, eq: ['cajado', 'foice', 'cimitarra', 'lanca', 'adaga', 'rapieira', 'arco_longo', 'couro_batido', 'gibao_peles', 'cota_escamas', 'escudo', 'broquel', 'botas_couro', 'elmo'], smith: 1 };

// =================== FLORESTA DE LUNARIS ===================
G.D.MAPS.floresta_lunaris = {
  id: 'floresta_lunaris', name: 'Floresta de Lunaris', region: R3, biome: 'forest', nat: 'grass2', music: 'floresta', discXP: 160, lvl: [8, 10], tint: 'rgba(30,60,120,0.12)',
  gen: {
    w: 72, h: 56, seed: 311, trees: ['ltree', 'ltree', 'tree', 'ltree', 'bush', 'mushtree'], density: 0.4, scale: 0.12,
    ponds: [[24, 13, 6, 4], [62, 46, 4, 3], [9, 19, 3, 2]], shore: 'mud',
    rivers: [{ w: 2, pts: [[52, 3], [50, 10], [54, 20], [51, 32], [46, 40], [50, 48], [47, 55]] }],
    patches: [{ g: 'grass', scale: 0.1, th: 0.6, seed: 7 }, { g: 'moss', scale: 0.16, th: 0.74, seed: 12 }],
    paths: [[[71, 30], [60, 30], [48, 27], [36, 28], [22, 26], [0, 27]], [[36, 28], [37, 18], [33, 9], [34, 0]], [[48, 27], [44, 36], [38, 43]], [[22, 26], [17, 36], [11, 44]], [[60, 30], [62, 20], [60, 11]], [[33, 9], [20, 7]]],
    pathW: 2, path: 'dirt',
    clear: [[38, 45, 5], [10, 45, 4], [60, 10, 4], [36, 26, 3], [63, 30, 3], [66, 31, 2], [2, 27, 2], [18, 6, 3], [56, 6, 2], [65, 9, 2], [22, 49, 2]],
    stamps: [
      { x: 47, y: 0, rows: ['^^^^^^^^^^^^', '^^^^^^^^^^^^', '^^^^^^^^^^^^', '????~~??????', '????~~??????'] },
      { x: 56, y: 8, rows: ['??.....??', '?.H...x.?', '..l.Z.l..', '?...l...?', '??.....??'] },
      { x: 33, y: 41, rows: ['??o.....o??', '?.`/...`.o?', '.../......`', './....../..', '........`..', 'o`./...../.', '?...`....o?', '??o..../o??'] },
      { x: 6, y: 42, rows: ['??`.`.`??', '?`.....`?', '`...,...`', '`..,.,..`', '`...,...`', '?`.....`?', '??`.`.`??'] },
      { x: 15, y: 4, rows: ['?I...I?', '.......', 'I.....I', '.......', '?I...I?'] },
      { x: 27, y: 2, rows: ['YYYYYY....YYYYYY', 'YYYYYY....YYYYYY', 'YYYYYY....YYYYYY'] },
      { x: 63, y: 4, rows: ['YYYYY', 'Y...Y', 'Y...Y', 'YY.YY'] },
      { x: 20, y: 44, rows: ['YYYYY', 'Y...Y', 'Y...Y', 'YY.YY'] },
    ],
    deco: { flower: 0.07, tallgrass: 0.1, mushroom: 0.02, rock: 0.01 },
  },
  ents: [
    { t: 'warp', x: 71, y: 29, h: 3, to: 'valdoria', tx: 1, ty: 29, dir: 2 },
    { t: 'warp', x: 0, y: 26, h: 3, to: 'aldeia_lunaris', tx: 49, ty: 22, dir: 1 },
    { t: 'warp', x: 33, y: 0, w: 4, to: 'ruinas_astraleth', tx: 29, ty: 47, dir: 3 },
    { t: 'sign', x: 66, y: 28, text: 'Floresta de Lunaris. Abaixo, alguém entalhou às pressas: "FECHADA por ordem do Círculo. Não siga as risadas."' },
    { t: 'sign', x: 39, y: 25, text: 'Oeste: Aldeia da Lua. Norte: Ruínas de Astraleth. Sul: o Coração da Floresta. Leste: Valdoria.' },
    { t: 'sign', x: 8, y: 25, text: 'Aldeia da Lua. "Entre em silêncio. As árvores estão ouvindo."' },
    { t: 'save', x: 36, y: 25, art: 'statue' },
    { id: 'fl_chegada', t: 'trigger', x: 62, y: 28, h: 6, cond: '!flag:lu_chegada', script: 'lu_chegada' },
    npc('kestrel_estrada', 59, 28, { who: 'kestrel', lookFrom: 'kestrel', dlg: 'kestrel', cond: '!flag:lu_chegada', dir: 2 }),
    // espinheiros do Vazio: o do norte só cede à Foice Rúnica
    espinho('fl_esp1', 33, 4, 'esp_norte'), espinho('fl_esp2', 34, 4, 'esp_norte'), espinho('fl_esp3', 35, 4, 'esp_norte'), espinho('fl_esp4', 36, 4, 'esp_norte'),
    espinho('fl_esp5', 65, 7, 'esp_leste'), espinho('fl_esp6', 22, 47, 'esp_sul'),
    npc('raizmestre', 38, 43, { dir: 0 }),
    npc('fada', 10, 45, { cond: '!flag:fada_fim', dir: 0 }),
    npc('cacador', 58, 11, { dir: 2 }),
    { id: 'fl_estrofe', t: 'obj', x: 18, y: 6, art: 'seal', color: '#c0cbdc', solid: 1, script: 'estrofe3' },
    { id: 'fl_queda', t: 'obj', x: 51, y: 3, w: 2, alt: 3, art: 'cachoeira', script: [['say', '', 'A cachoeira despenca da rocha e some em névoa. Atrás da água, só pedra.']] },
    { id: 'fl_xis', t: 'obj', x: 56, y: 5, art: 'xis', cond: ['item:mapa_tesouro', '!flag:tesouro_garra'], script: 'tesouro_garra' },
    foe('fl_e1', 56, 31, [['lobo_sombrio', 8], ['lobo_sombrio', 8]], { wander: 3 }),
    foe('fl_e2', 44, 21, [['fada_corrompida', 8], ['fada_corrompida', 8], ['fada_corrompida', 9]], { wander: 3 }),
    foe('fl_e3', 30, 33, [['urso_coruja', 9]], { wander: 2 }),
    foe('fl_e4', 16, 29, [['lobo_sombrio', 9], ['lobo_sombrio', 8], ['lobo_sombrio', 8]], { wander: 3 }),
    foe('fl_e5', 40, 13, [['harpia', 8], ['harpia', 9]], { wander: 2 }),
    foe('fl_e6', 27, 21, [['fada_corrompida', 9], ['fada_corrompida', 9], ['fungo', 8]], { wander: 3 }),
    foe('fl_e7', 15, 40, [['ente', 9], ['fada_corrompida', 9]], { wander: 1 }),
    foe('fl_e8', 57, 40, [['urso_coruja', 9], ['lobo_sombrio', 9]], { wander: 2 }),
    foe('fl_e9', 64, 17, [['harpia', 9], ['harpia', 9], ['harpia', 8]], { wander: 2 }),
    foe('fl_e10', 28, 48, [['ente', 9], ['ente', 10]], { wander: 1 }),
    foe('fl_e11', 6, 12, [['lobo_sombrio', 10], ['lobo_sombrio', 9], ['urso_coruja', 9]], { wander: 1 }),
    foe('fl_e12', 45, 47, [['fada_corrompida', 9], ['urso_coruja', 10]], { wander: 2 }),
    { id: 'fl_bau1', t: 'chest', x: 65, y: 5, loot: [['gen', 9, 'raro'], ['pocao_maior', 2]] },
    { id: 'fl_bau2', t: 'chest', x: 4, y: 9, loot: [['gen', 9, 'raro'], ['fragmento_arcano', 2], ['gold', 150]] },
    { id: 'fl_bau3', t: 'chest', x: 22, y: 45, loot: [['gen', 9, 'epico'], ['eter_maior', 1]] },
    { id: 'fl_bau4', t: 'chest', x: 66, y: 50, loot: [['gen', 9], ['gema', 2], ['gold', 90]], lock: 14 },
    { id: 'fl_bau5', t: 'chest', x: 42, y: 6, loot: [['eter_maior', 2], ['tonico', 2]] },
    { id: 'fl_erva1', t: 'item', x: 20, y: 18, item: 'erva_lunar', n: 2 }, { id: 'fl_erva2', t: 'item', x: 52, y: 14, item: 'erva_lunar', n: 2 }, { id: 'fl_erva3', t: 'item', x: 60, y: 48, item: 'erva_lunar', n: 2 }, { id: 'fl_frag', t: 'item', x: 32, y: 52, item: 'fragmento_arcano', n: 1 },
  ],
};

// =================== ALDEIA DA LUA ===================
G.D.MAPS.aldeia_lunaris = {
  id: 'aldeia_lunaris', name: 'Aldeia da Lua', region: R3, biome: 'forest', nat: 'grass2', music: 'floresta', town: true, safe: true, bdef: 'tree', bbiome: 'forest', discXP: 160, tint: 'rgba(30,60,120,0.10)',
  start: [47, 23, 1], travel: [30, 26, 0],
  legend: { 'Ω': ['moss', 'fountain'], 'π': ['moss', 'pillar'], 'λ': ['moss', 'lcrystal'] },
  ascii: () => {
    const p = W().Painter(52, 46, '.');
    p.border('Y', 2, [[50, 21, 2, 4], [0, 20, 2, 3]]);
    // riacho com vitórias-régias
    p.rect(13, 2, 2, 14, '~').rect(12, 15, 2, 10, '~').rect(13, 24, 2, 9, '~').rect(14, 32, 2, 12, '~');
    p.scatter(12, 2, 5, 42, 'y', 0.2, 31, '~');
    // caminhos
    p.rect(0, 20, 20, 3, ':'); p.rect(34, 21, 18, 4, ':'); p.rect(12, 20, 3, 3, 'b');
    p.rect(26, 11, 3, 6, ':'); p.rect(7, 11, 2, 9, ':'); p.rect(41, 10, 2, 12, ':'); p.rect(42, 25, 2, 9, ':');
    p.rect(7, 23, 2, 11, ':'); p.rect(26, 29, 3, 12, ':'); p.rect(21, 38, 12, 2, ':'); p.rect(9, 33, 12, 2, ':'); p.rect(13, 33, 3, 2, 'b'); p.rect(20, 33, 6, 2, ':');
    // clareira do Poço da Lua
    for (let y = 14; y <= 31; y++) for (let x = 17; x <= 37; x++) { const d = ((x - 27) / 10) ** 2 + ((y - 22.5) / 8) ** 2; if (d <= 1) p.set(x, y, '{'); if (d <= 0.32 && d > 0.17) p.set(x, y, ':'); }
    p.set(27, 22, 'Ω'); for (const [x, y] of [[23, 19], [31, 19], [23, 25], [31, 25]]) p.set(x, y, 'π'); for (const [x, y] of [[19, 22], [35, 19], [27, 29]]) p.set(x, y, 'λ');
    // casas nas raízes
    p.house('salao', 20, 2, 15, 7, 7, 'tree', 2);
    p.house('trocas', 4, 6, 8, 4, 3, 'tree', 1);
    p.house('forja', 38, 5, 8, 4, 3, 'tree', 1); p.set(46, 9, 'A').set(47, 9, 'k').set(46, 10, 'r').set(37, 9, 'x');
    p.house('estalagem', 38, 28, 10, 4, 4, 'tree', 1);
    p.house('cura', 4, 28, 7, 4, 3, 'tree', 1);
    p.house('casa1', 18, 34, 6, 3, 2, 'tree', 1);
    p.house('casa2', 30, 34, 7, 3, 3, 'tree', 1);
    p.rect(41, 33, 3, 2, ':'); p.rect(20, 38, 1, 1, ':'); p.set(33, 38, ':').set(7, 33, ':').set(8, 33, ':');
    // campo de treino e horta
    p.rect(43, 13, 6, 5, ':'); p.frame(43, 13, 6, 5, ':'); p.set(44, 13, 'K').set(47, 13, 'K').set(48, 17, 'l');
    p.rect(3, 37, 8, 5, 'X'); p.frame(2, 36, 10, 7, 'f'); p.set(11, 39, '.').set(6, 36, '.');
    p.set(38, 38, 'Z').set(37, 39, 'l').set(39, 39, 'l').set(38, 40, 'l');
    // mata, luzes e flores
    p.scatter(2, 2, 48, 42, 'Y', 0.07, 21); p.scatter(2, 2, 48, 42, 'M', 0.025, 22); p.scatter(2, 2, 48, 42, 'E', 0.012, 23); p.scatter(2, 2, 48, 42, ',', 0.12, 24); p.scatter(2, 2, 48, 42, '`', 0.03, 25); p.scatter(17, 14, 22, 18, ',', 0.06, 26, '{');
    // arredores das portas e das saídas sempre livres
    for (const [x, y, w, h] of [[24, 11, 7, 3], [5, 11, 6, 2], [39, 10, 6, 2], [40, 33, 6, 2], [5, 33, 6, 2], [18, 38, 6, 2], [30, 38, 7, 2], [2, 19, 4, 1], [2, 23, 4, 1], [46, 20, 4, 1], [46, 25, 4, 1]]) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ('YMEB'.includes(p.get(i, j))) p.set(i, j, '.');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 51, y: 21, h: 4, to: 'floresta_lunaris', tx: 2, ty: 26, dir: 2 },
    { t: 'warp', x: 0, y: 20, h: 3, to: 'bosque_selo', tx: 36, ty: 16, dir: 1, cond: 'q:mq3>=3', lockMsg: 'Dois cajados se cruzam na sua frente: "O Bosque do Selo está fechado, {forasteiro|forasteira}. Só com a palavra da Arquidruida."' },
    { t: 'warp', x: 27, y: 10, to: 'lu_salao', tx: 9, ty: 13, dir: 3, door: 1 },
    { t: 'warp', x: 7, y: 10, to: 'lu_trocas', tx: 5, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 41, y: 9, to: 'lu_oficina', tx: 5, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 42, y: 32, to: 'lu_estalagem', tx: 7, ty: 9, dir: 3, door: 1 },
    { t: 'warp', x: 7, y: 32, to: 'lu_cura', tx: 5, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 20, y: 37, to: 'lu_casa1', tx: 4, ty: 5, dir: 3, door: 1 },
    { t: 'warp', x: 33, y: 37, to: 'lu_casa2', tx: 4, ty: 5, dir: 3, door: 1 },
    { t: 'save', x: 27, y: 22, art: 'none', keepObj: 1 },
    { t: 'board', x: 32, y: 21, town: 'aldeia_lunaris' },
    { t: 'sign', x: 45, y: 20, text: 'Aldeia da Lua. Carvalho-Mãe ao norte, hospedaria a sudeste, trocas a noroeste. O Bosque do Selo, a oeste, é sagrado.' },
    { t: 'sign', x: 4, y: 19, text: 'Bosque do Selo Lunar. "O que dorme aqui sonha com você."' },
    npc('thalia', 24, 13, { lookFrom: 'thalia', cond: ['!comp:thalia', '!flag:terras_abertas'], dir: 2 }),
    npc('kestrel', 35, 23, { lookFrom: 'kestrel', cond: ['flag:lu_chegada', '!comp:kestrel'], dir: 1 }),
    npc('faelan', 45, 15, { dir: 0 }), npc('linn', 33, 22, { dir: 1 }),
    npc('guarda_lu1', 3, 19, { who: 'druida', dlg: 'druida_guarda', dir: 2, cond: '!q:mq3==3' }), npc('guarda_lu2', 3, 23, { who: 'druida', dlg: 'druida_guarda', dir: 2, cond: '!q:mq3==3' }),
    npc('druida_ferida', 4, 21, { who: 'druida_f', dlg: 'druida_ferida', dir: 2, cond: 'q:mq3==3' }),
    npc('elfinho', 22, 27, { wander: 4 }), npc('elfinha', 30, 28, { wander: 4 }), npc('ancia_lu', 21, 20, { dir: 2 }),
    { id: 'lu_erva1', t: 'item', x: 4, y: 38, item: 'erva_lunar', n: 1 }, { id: 'lu_erva2', t: 'item', x: 8, y: 40, item: 'erva_lunar', n: 1 }, { id: 'lu_erva3', t: 'item', x: 6, y: 41, item: 'erva_lunar', n: 1 },
    { id: 'lu_bau1', t: 'chest', x: 47, y: 40, loot: [['gen', 9], ['eter', 2], ['gold', 60]] },
  ],
};
interior({ id: 'lu_salao', name: 'Carvalho-Mãe', region: R3, w: 19, h: 15, ex: 9, to: ['aldeia_lunaris', 27, 11], wall: 'wood', floorG: 'moss', fl: '{', music: 'floresta', bbiome: 'forest', biome: 'house', tint: 'rgba(40,90,110,0.12)',
  legend: { 'π': ['wood', null], 'λ': ['moss', 'lcrystal'], 'σ': ['moss', 'plant'] },
  paint: (p) => {
    p.rect(8, 3, 3, 11, 'π'); p.rect(5, 6, 9, 5, 'π'); p.rect(7, 8, 5, 1, ')');
    for (const [x, y] of [[2, 3], [16, 3], [2, 11], [16, 11]]) p.set(x, y, 'λ');
    for (const [x, y] of [[4, 2], [14, 2], [1, 7], [17, 7]]) p.set(x, y, 'σ');
    for (const [x, y] of [[3, 5], [6, 3], [12, 3], [15, 6], [2, 9], [16, 9], [5, 12], [13, 12], [7, 2], [11, 2]]) p.set(x, y, '/');
    p.set(6, 2, '!').set(12, 2, '!').set(1, 4, 'i').set(17, 4, '$').set(17, 5, '$').set(1, 5, 'c');
  },
  ents: [npc('sylvara', 9, 4, { cond: ['!q:mq3==3', '!q:mq3==4'], dir: 0 }), npc('druida_salao', 5, 9, { who: 'druida', dlg: 'druida_salao', dir: 2 }),
    { id: 'lu_raiz', t: 'obj', x: 9, y: 2, art: 'glow', color: '#c7f6ff', script: [['say', '', 'As raízes do Carvalho-Mãe descem pela terra até o Bosque do Selo. Elas pulsam devagar, como um coração cansado.']] }] });
interior({ id: 'lu_trocas', name: 'Trocas do Círculo', region: R3, w: 11, h: 9, ex: 5, to: ['aldeia_lunaris', 7, 11], music: 'floresta',
  paint: (p) => { p.rect(2, 4, 7, 1, 'n'); p.set(1, 2, 'i').set(2, 2, 'i').set(8, 2, 'i').set(9, 2, 'p').set(4, 2, '<').set(9, 6, 'r').set(1, 6, 'x').set(1, 7, 'x'); p.set(6, 2, '!'); },
  ents: [npc('iuna', 5, 3, { dir: 0 })] });
interior({ id: 'lu_oficina', name: 'Casca & Bronze', region: R3, w: 11, h: 9, ex: 5, to: ['aldeia_lunaris', 41, 10], wall: 'stonehouse', floorG: 'stone', fl: '+', music: 'floresta',
  paint: (p) => { p.set(2, 2, 'k').set(3, 3, 'A').set(8, 2, '<').set(9, 2, '<').set(1, 6, 'l').set(9, 6, 'x').set(5, 2, 't'); p.rect(4, 4, 4, 1, 'n'); },
  ents: [npc('oren', 5, 3, { dir: 0 })] });
interior({ id: 'lu_estalagem', name: 'Estalagem da Raiz Torta', region: R3, w: 15, h: 11, ex: 7, to: ['aldeia_lunaris', 42, 33], music: 'floresta',
  paint: (p) => { p.rect(2, 4, 5, 1, 'n'); p.set(1, 2, 'r').set(2, 2, 'i').set(3, 2, 'i').set(6, 2, 'c'); p.rect(10, 2, 1, 5, '#'); p.set(10, 4, '_'); p.set(11, 2, 'U').set(13, 2, 'U').set(11, 6, 'U').set(13, 6, 'p'); for (const [x, y] of [[4, 7], [8, 8]]) p.set(x, y, 'z').set(x - 1, y, '(').set(x + 1, y, '('); p.set(13, 9, 'h'); },
  ents: [npc('tamsin', 4, 3, { dir: 0 }), npc('hospede_lu', 9, 7, { who: 'hospede_lu', name: 'Mercador de Valdoria', look: V('#8f6c3a', '#5e3a28', 'short', { skin: '#e8a77e', beard: '#5e3a28', hat: { t: 'cap', c: '#a22633' }, cape: '#5e3a28' }), dlg: 'hospede_lu', dir: 1 })] });
interior({ id: 'lu_cura', name: 'Cabana da Vovó Musgo', region: R3, w: 11, h: 9, ex: 5, to: ['aldeia_lunaris', 7, 33], music: 'floresta',
  paint: (p) => { p.set(1, 2, 'i').set(2, 2, 'i').set(9, 2, 'U').set(9, 4, 'U').set(3, 3, 'c').set(7, 2, '!').set(1, 5, 'p').set(1, 7, 'p').set(9, 7, 'p').set(6, 5, ')').set(5, 5, ')'); },
  ents: [npc('musgo', 5, 3, { dir: 0 }), { id: 'lu_doente', t: 'npc', x: 8, y: 4, who: 'druida', name: 'Druida doente', dlg: 'druida_doente', dir: 2, cond: '!qdone:mq3' }] });
interior({ id: 'lu_casa1', name: 'Casa dos Tecelões', region: R3, w: 9, h: 7, ex: 4, to: ['aldeia_lunaris', 20, 38], music: 'floresta',
  paint: (p) => { p.set(1, 2, 'U').set(2, 2, 'U').set(7, 2, 'i').set(5, 3, 'z').set(6, 3, '(').set(7, 5, 'h'); },
  ents: [npc('tecela', 4, 3, { who: 'tecela', name: 'Tecelã Aruê', look: V('#d68ee8', '#3e2731', 'braids', { skin: '#8a5a3c', ears: 'pointy', robe: true, robeColor: '#68386c' }), dlg: 'tecela', dir: 0 })] });
interior({ id: 'lu_casa2', name: 'Casa do Astrônomo', region: R3, w: 9, h: 7, ex: 4, to: ['aldeia_lunaris', 33, 38], music: 'floresta',
  paint: (p) => { p.set(1, 2, '$').set(2, 2, '$').set(7, 2, 'U').set(6, 4, 'z').set(5, 4, '(').set(1, 5, 'p').set(4, 2, '!'); },
  ents: [npc('astronomo', 3, 3, { who: 'astronomo', name: 'Astrônomo Lior', look: V('#29366f', '#c0cbdc', 'wild', { skin: '#f6cfa8', ears: 'pointy', beard: '#c0cbdc', robe: true, robeColor: '#163a6a', trim: '#feae34' }), dlg: 'astronomo', dir: 0 }),
    { id: 'lu_livro', t: 'obj', x: 1, y: 2, art: 'none', keepObj: 1, script: [['say', '', 'Um tratado sobre espelhos: "Um espelho em / manda a luz da esquerda para cima. Um em \\ manda para baixo. Quem erra o ângulo ilumina a própria ignorância."'], ['lore', 'astraleth']] }] });

// =================== BOSQUE DO SELO LUNAR ===================
G.D.MAPS.bosque_selo = {
  id: 'bosque_selo', name: 'Bosque do Selo Lunar', region: R3, biome: 'forest', nat: 'moss', music: 'floresta', bbiome: 'forest', discXP: 180, lvl: [10, 12], tint: 'rgba(60,40,130,0.14)',
  legend: { 'π': ['rune', 'pillar'], 'λ': ['moss', 'lcrystal'], 'μ': ['marble', 'pillar'], 'ρ': ['marble', 'ruin'] },
  ascii: () => {
    const p = W().Painter(40, 36, '.');
    p.border('Y', 3, [[37, 16, 3, 3], [18, 0, 4, 3]]);
    p.rect(27, 16, 13, 3, ':'); p.rect(18, 0, 4, 9, ':');
    // lago em meia-lua
    for (let y = 6; y <= 28; y++) for (let x = 5; x <= 34; x++) { const a = Math.hypot((x - 19.5) / 1.15, y - 17), b = Math.hypot((x - 23) / 1.1, y - 17); if (a < 10.4 && b > 10) p.set(x, y, '~'); if (a < 7.2) p.set(x, y, ']'); if (a < 3.4) p.set(x, y, '-'); }
    p.scatter(5, 5, 14, 24, 'y', 0.14, 9, '~');
    p.rect(26, 16, 3, 3, ']'); p.rect(18, 9, 4, 3, ']');
    for (let y = 5; y < 9; y++) for (let x = 18; x < 22; x++) p.set(x, y, '~y'.includes(p.get(x, y)) ? 'b' : ':');
    for (const [x, y] of [[14, 13], [25, 13], [14, 21], [25, 21], [19, 24], [20, 24], [12, 17]]) p.set(x, y, 'μ');
    p.set(17, 23, 'ρ').set(23, 11, 'ρ');
    for (const [x, y] of [[16, 10], [23, 23], [28, 14], [28, 20], [31, 27], [31, 8]]) p.set(x, y, 'λ');
    p.scatter(3, 3, 34, 30, 'Y', 0.13, 61); p.scatter(3, 3, 34, 30, ',', 0.12, 62); p.scatter(3, 3, 34, 30, 'M', 0.03, 63); p.scatter(3, 3, 34, 30, '`', 0.04, 64);
    for (let y = 14; y <= 20; y++) for (let x = 29; x < 37; x++) if ('YM'.includes(p.get(x, y)) && (y === 15 || y === 19)) p.set(x, y, '.');
    return p.rows();
  },
  start: [35, 17, 1],
  ents: [
    { t: 'warp', x: 39, y: 16, h: 3, to: 'aldeia_lunaris', tx: 2, ty: 20, dir: 2 },
    { t: 'warp', x: 18, y: 0, w: 4, to: 'terras_corrompidas', tx: 38, ty: 55, dir: 3, cond: ['flag:terras_abertas', 'item:amuleto_aurora'], lockMsg: 'Ao norte, a trilha some numa névoa roxa. Quando você estende a mão, a pele arde e os dedos ficam dormentes. Ninguém atravessa isso sem proteção.' },
    { id: 'bs_kael', t: 'enemy', x: 19, y: 18, mon: 'kael1', group: [['kael1', 12]], boss: 1, once: 1, flag: 'kael_lua_ok', cond: 'q:mq3==3', script: 'kael_lua_antes', after: 'kael_lua_depois', wander: 0 },
    { id: 'bs_selo', t: 'obj', x: 19, y: 16, art: 'seal', color: '#c7f6ff', solid: 1, script: 'selo_lua' },
    { id: 'bs_f1', t: 'obj', x: 18, y: 15, art: 'fenda', cond: 'q:mq3>=4' }, { id: 'bs_f2', t: 'obj', x: 21, y: 16, art: 'fenda', cond: 'q:mq3>=4' }, { id: 'bs_f3', t: 'obj', x: 19, y: 14, art: 'fenda', cond: 'q:mq3>=4' }, { id: 'bs_f4', t: 'obj', x: 17, y: 18, art: 'fenda', cond: 'q:mq3>=4' },
    npc('bs_sylvara', 23, 17, { who: 'sylvara', dlg: 'sylvara_bosque', cond: ['q:mq3>=3', '!qdone:mq3'], dir: 1 }),
    { id: 'bs_c1', t: 'obj', x: 25, y: 18, art: 'corpo', look: P.druida.look, solid: 1, cond: ['q:mq3>=3', '!qdone:mq3'], script: [['say', '', 'Um druida do Círculo, desacordado. Respira.']] },
    { id: 'bs_c2', t: 'obj', x: 16, y: 20, art: 'corpo', look: P.druida_f.look, solid: 1, cond: ['q:mq3>=3', '!qdone:mq3'], script: [['say', '', 'A druida abre um olho: "Ele... pediu desculpas antes de bater. Quem faz isso?"']] },
    npc('bs_thalia', 22, 5, { who: 'thalia', lookFrom: 'thalia', dlg: 'thalia', cond: ['flag:terras_abertas', '!comp:thalia'], dir: 1 }),
    npc('bs_guardia', 22, 5, { who: 'druida', dlg: 'guardia_norte', cond: ['flag:terras_abertas', 'comp:thalia'], dir: 1 }),
    { t: 'save', x: 31, y: 15, art: 'statue' },
    { id: 'bs_bau', t: 'chest', x: 31, y: 30, loot: [['gen', 11, 'raro'], ['elixir', 1], ['gold', 180]] },
  ],
};

// =================== RUÍNAS DE ASTRALETH ===================
G.D.MAPS.ruinas_astraleth = {
  id: 'ruinas_astraleth', name: 'Ruínas de Astraleth', region: R3, biome: 'ruins', nat: 'grass2', wall: 'ruins', floor: 'marble', music: 'floresta', discXP: 200, lvl: [9, 11], tint: 'rgba(40,60,130,0.14)',
  legend: { 'π': ['marble', 'pillar'], 'ρ': ['marble', 'ruin'], 'μ': ['marble', 'pillar_b'], 'λ': ['marble', 'lcrystal'], 'Φ': ['marble', 'fountain'], 'τ': ['marble', 'torch'] },
  ascii: () => {
    const p = W().Painter(62, 50, '.');
    p.border('Y', 2, [[29, 48, 4, 2]]);
    // penhasco do norte, com a fachada do observatório
    p.rect(0, 0, 62, 8, '^'); p.rect(20, 3, 22, 7, '#'); p.rect(29, 8, 4, 3, ']');
    // avenida das colunas
    p.rect(29, 11, 4, 39, ']'); p.rect(24, 12, 14, 7, ']');
    for (let y = 21; y <= 45; y += 4) { p.set(27, y, y % 8 === 5 ? 'μ' : 'π').set(34, y, y % 8 === 5 ? 'π' : 'μ'); }
    p.set(24, 12, 'λ').set(37, 12, 'λ').set(24, 18, 'π').set(37, 18, 'π');
    // praça da fonte seca
    p.rect(22, 30, 18, 8, ']'); p.set(26, 33, 'Φ').set(35, 34, 'ρ').set(23, 36, 'ρ').set(38, 31, 'μ');
    // jardim dos espelhos (leste)
    p.rect(41, 18, 18, 16, '#'); p.rect(42, 20, 16, 13, ']'); p.rect(38, 24, 5, 3, ']');
    p.set(57, 20, 'λ').set(42, 32, 'λ'); p.set(46, 25, 'ρ').set(55, 26, 'π').set(49, 27, 'π').set(47, 23, 'B').set(54, 30, 'B').set(43, 28, ',').set(56, 23, ',').set(50, 24, ',');
    // biblioteca desabada (oeste)
    p.rect(6, 26, 17, 13, '#'); p.rect(7, 28, 14, 10, ']'); p.rect(20, 32, 3, 3, ']');
    for (const [x, y] of [[8, 28], [9, 28], [10, 28], [13, 28], [14, 28], [8, 31], [9, 31], [12, 31], [13, 31], [8, 34], [9, 34], [12, 34]]) p.set(x, y, '$');
    p.set(17, 29, 'ρ').set(18, 36, 'ρ').set(11, 36, 'z').set(10, 36, '(').set(16, 33, '`').set(15, 37, '`');
    // encosta das aranhas (noroeste)
    p.rect(3, 8, 12, 5, '^'); p.rect(4, 13, 11, 6, '.'); p.set(5, 14, '>').set(12, 13, '>').set(9, 17, '>').set(13, 16, ';').set(4, 16, "'");
    p.line(10, 18, 22, 22, ':', 2); p.line(22, 22, 28, 22, ':', 2);
    // vegetação tomando conta
    p.scatter(2, 8, 58, 40, 'Y', 0.11, 71); p.scatter(2, 8, 58, 40, 'M', 0.03, 72); p.scatter(2, 8, 58, 40, ',', 0.08, 73); p.scatter(2, 8, 58, 40, '"', 0.1, 74); p.scatter(22, 11, 18, 38, '{', 0.16, 75, ']'); p.scatter(7, 28, 14, 10, '{', 0.2, 76, ']');
    p.rect(4, 13, 10, 2, '.'); p.rect(39, 24, 3, 3, ']');
    return p.rows();
  },
  start: [30, 46, 3],
  ents: [
    { t: 'warp', x: 29, y: 49, w: 4, to: 'floresta_lunaris', tx: 33, ty: 2, dir: 0 },
    { t: 'warp', x: 29, y: 8, w: 4, to: 'astraleth_obs', tx: 23, ty: 43, dir: 3, door: 1, art: 'arco' },
    { t: 'warp', x: 9, y: 13, to: 'toca_aranhas', tx: 17, ty: 24, dir: 3, door: 1, art: 'boca' },
    { t: 'save', x: 34, y: 42, art: 'statue' },
    { t: 'sign', x: 28, y: 46, text: 'Letras élficas, quase apagadas: "ASTRALETH. Aqui o céu era lido em voz alta."' },
    { t: 'sign', x: 40, y: 27, text: 'Jardim dos Espelhos. "A luz só sabe andar reto. Ensine-lhe as curvas."' },
    { t: 'sign', x: 28, y: 13, text: 'Porta do Observatório. Um sulco de cristal liga a grade ao jardim, a leste. Ele está escuro.' },
    { id: 'ra_porta', t: 'gate', x: 29, y: 9, w: 4, flag: 'as_luz1', hint: 'Uma grade de prata sem fechadura. Um fio de cristal apagado sai dela e segue para o leste, até o jardim.' },
    // enigma 1: um cristal, dois espelhos e um bloco no caminho
    { id: 'ra_feixe', t: 'beam', x: 43, y: 31, dir: 2 },
    { id: 'ra_esp1', t: 'mirror', x: 52, y: 31, rot: 1 }, { id: 'ra_esp2', t: 'mirror', x: 52, y: 21, rot: 0 },
    { id: 'ra_bloco', t: 'block', x: 48, y: 21 },
    { id: 'ra_rec', t: 'receptor', x: 44, y: 21, flag: 'as_luz1', msg: 'O fio de cristal se acende. Ao longe, uma grade range.' },
    { id: 'ra_runa', t: 'obj', x: 56, y: 31, art: 'runa', glifo: 3, script: [['say', '', 'Você pisa na runa e o jardim volta a ser como era.'], ['ent', 'ra_bloco', 'move', 48, 21], ['sfx', 'push']] },
    foe('ra_e1', 31, 39, [['sentinela', 10]], { wander: 1, once: 1 }),
    foe('ra_e2', 30, 24, [['sentinela', 10], ['sentinela', 10]], { wander: 1, once: 1 }),
    foe('ra_e3', 45, 28, [['golem_cristal', 10]], { wander: 1, once: 1 }),
    foe('ra_e4', 15, 32, [['espectro', 10], ['espectro', 10]], { wander: 2, once: 1 }),
    foe('ra_e5', 22, 43, [['fada_corrompida', 9], ['fada_corrompida', 10], ['fada_corrompida', 9]], { wander: 3 }),
    foe('ra_e6', 48, 41, [['urso_coruja', 10], ['urso_coruja', 9]], { wander: 3 }),
    foe('ra_e7', 9, 16, [['aranha_fase', 9]], { wander: 1, once: 1 }),
    { id: 'ra_livro', t: 'obj', x: 12, y: 36, art: 'book', script: 'livro_astraleth' },
    { id: 'ra_bau1', t: 'chest', x: 8, y: 37, loot: [['gen', 10, 'raro'], ['eter_maior', 1]] },
    { id: 'ra_bau2', t: 'chest', x: 57, y: 24, loot: [['gen', 10, 'raro'], ['fragmento_arcano', 2]] },
    { id: 'ra_bau3', t: 'chest', x: 52, y: 45, loot: [['gen', 10], ['gema', 2], ['gold', 140]], lock: 15 },
    { id: 'ra_bau4', t: 'chest', x: 5, y: 45, loot: [['pocao_maior', 3], ['antidoto', 2], ['gold', 80]] },
    { id: 'ra_trap1', t: 'spikes', x: 31, y: 28, dc: 14, dmg: '3d8' }, { id: 'ra_trap2', t: 'spikes', x: 21, y: 33, dc: 14, dmg: '3d8' },
  ],
};

// =================== OBSERVATÓRIO DE ASTRALETH ===================
G.D.MAPS.astraleth_obs = {
  id: 'astraleth_obs', name: 'Observatório de Astraleth', region: R3, biome: 'ruins', nat: 'marble', wall: 'ruins', floor: 'marble', dark: 0.5, music: 'masmorra', discXP: 220, lvl: [10, 11], bbiome: 'ruins',
  legend: { 'π': ['marble', 'pillar'], 'ρ': ['marble', 'ruin'], 'λ': ['marble', 'lcrystal'], 'τ': ['marble', 'torch'] },
  ascii: () => {
    const p = W().Painter(50, 46, '#');
    p.rect(18, 35, 14, 9, ']'); p.rect(24, 44, 2, 1, ']');       // entrada
    p.rect(23, 28, 4, 7, ']');                                    // corredor
    p.rect(16, 17, 18, 11, ']'); p.rect(20, 19, 10, 7, '-');     // rotunda do mapa estelar
    p.rect(2, 14, 13, 16, ']'); p.rect(15, 21, 1, 3, ']');       // ala oeste
    p.rect(35, 14, 13, 16, ']'); p.rect(34, 21, 1, 3, ']');      // ala leste
    p.rect(15, 3, 20, 11, ']'); p.rect(24, 14, 2, 3, ']');       // cúpula
    p.rect(3, 34, 12, 9, ']'); p.rect(15, 38, 3, 2, ']');        // arquivo
    p.rect(37, 34, 11, 9, ']'); p.rect(41, 30, 2, 4, ']');       // cofre do arquimago
    // decoração
    for (const [x, y] of [[18, 35], [31, 35], [18, 43], [31, 43], [16, 17], [33, 17], [16, 27], [33, 27]]) p.set(x, y, 'π');
    for (const [x, y] of [[20, 35], [29, 35], [23, 30], [26, 30], [16, 20], [33, 20], [16, 25], [33, 25], [15, 4], [34, 4], [15, 12], [34, 12], [3, 14], [14, 14], [35, 14], [47, 29], [3, 34], [14, 34], [37, 34], [47, 34]]) p.set(x, y, 'τ');
    for (const [x, y] of [[4, 35], [5, 35], [6, 35], [9, 35], [10, 35], [11, 35], [4, 38], [5, 38], [6, 38], [9, 38], [10, 38], [4, 41], [5, 41]]) p.set(x, y, '$');
    p.set(11, 41, 'z').set(10, 41, '(').set(18, 5, 'λ').set(31, 5, 'λ').set(18, 11, 'λ').set(31, 11, 'λ');
    for (const [x, y] of [[20, 39], [29, 41], [5, 23], [6, 16], [12, 21], [45, 21], [38, 28], [7, 37], [13, 42]]) p.set(x, y, '{');
    p.set(6, 21, 'ρ').set(11, 19, 'ρ').set(44, 24, 'ρ').set(37, 23, 'ρ').set(21, 41, 'ρ').set(28, 37, 'ρ');
    p.set(38, 36, 'I').set(46, 36, 'I').set(38, 41, 'I').set(46, 41, 'I');
    // cúpula: anel de runas, estátuas e colunas
    for (let y = 3; y < 14; y++) for (let x = 15; x < 35; x++) { const d = ((x - 24.5) / 7.5) ** 2 + ((y - 8) / 4.2) ** 2; if (d < 1 && (d > 0.62 || d < 0.12)) p.set(x, y, '-'); }
    p.set(16, 8, 'S').set(33, 8, 'S').set(20, 3, 'π').set(29, 3, 'π').set(20, 13, 'π').set(29, 13, 'π').set(22, 3, '!').set(27, 3, '!');
    p.set(18, 39, 'S').set(31, 39, 'S').set(22, 43, 'e').set(27, 43, 'e');
    // alas: cartas celestes, livros e cristais fora do caminho da luz
    p.set(6, 14, '$').set(7, 14, '$').set(11, 14, '$').set(2, 20, 'λ').set(14, 24, 'S').set(6, 24, 'z').set(5, 24, '(').set(11, 24, 'ρ').set(2, 25, 'p');
    p.set(38, 14, '$').set(39, 14, '$').set(43, 14, '$').set(47, 20, 'λ').set(36, 26, 'ρ').set(43, 20, 'z').set(42, 20, '(').set(37, 29, 'p').set(35, 18, 'p');
    return p.rows();
  },
  start: [24, 42, 3],
  ents: [
    { t: 'warp', x: 24, y: 44, w: 2, to: 'ruinas_astraleth', tx: 30, ty: 11, dir: 0, door: 1 },
    { t: 'save', x: 28, y: 39, art: 'statue' },
    { t: 'sign', x: 22, y: 34, text: 'Duas alas, uma cúpula. "Quando o Oeste e o Leste virem a mesma luz, o Norte se abrirá."' },
    { id: 'ao_porta', t: 'gate', x: 24, y: 16, w: 2, flagAll: ['as_luz2', 'as_luz3'], hint: 'A grade da cúpula. Dois fios de cristal saem dela: um para a ala oeste, outro para a ala leste.' },
    { id: 'ao_cofre', t: 'gate', x: 41, y: 31, w: 2, flag: 'as_luz4', hint: 'Uma grade com o selo pessoal do arquimago. O fio de cristal some dentro da parede da ala leste.' },
    // enigma 2 (ala oeste): quatro espelhos e um bloco
    { id: 'ao_f1', t: 'beam', x: 3, y: 28, dir: 3 },
    { id: 'ao_m1', t: 'mirror', x: 3, y: 17, rot: 1 }, { id: 'ao_m2', t: 'mirror', x: 9, y: 17, rot: 0 }, { id: 'ao_m3', t: 'mirror', x: 9, y: 27, rot: 0 }, { id: 'ao_m4', t: 'mirror', x: 13, y: 27, rot: 1 },
    { id: 'ao_b1', t: 'block', x: 9, y: 23 },
    { id: 'ao_r1', t: 'receptor', x: 13, y: 16, flag: 'as_luz2', msg: 'O fio de cristal da ala oeste se acende.' },
    { id: 'ao_runa1', t: 'obj', x: 5, y: 29, art: 'runa', glifo: 3, script: [['say', '', 'A runa brilha e o bloco desliza de volta ao lugar.'], ['ent', 'ao_b1', 'move', 9, 23], ['sfx', 'push']] },
    // enigma 3 (ala leste): falta uma lente; e há um segundo receptor
    { id: 'ao_f2', t: 'beam', x: 46, y: 15, dir: 0 },
    { id: 'ao_m5', t: 'mirror', x: 46, y: 27, rot: 1 }, { id: 'ao_m6', t: 'mirror', x: 40, y: 27, rot: 0 }, { id: 'ao_m7', t: 'mirror', x: 40, y: 18, rot: 1, cond: 'flag:as_lente' },
    { id: 'ao_base', t: 'obj', x: 40, y: 18, art: 'base', solid: 1, cond: '!flag:as_lente', script: 'lente_lunar' },
    { id: 'ao_b2', t: 'block', x: 43, y: 27 },
    { id: 'ao_r2', t: 'receptor', x: 36, y: 18, flag: 'as_luz3', msg: 'O fio de cristal da ala leste se acende.' },
    { id: 'ao_r3', t: 'receptor', x: 45, y: 18, flag: 'as_luz4', msg: 'Um receptor escondido! Uma grade range ao sul da ala leste.', hint: 'Um receptor menor, com o selo pessoal do arquimago. Por que haveria dois?' },
    { id: 'ao_runa2', t: 'obj', x: 46, y: 29, art: 'runa', glifo: 3, script: [['say', '', 'A runa brilha e o bloco desliza de volta ao lugar.'], ['ent', 'ao_b2', 'move', 43, 27], ['sfx', 'push']] },
    foe('ao_e1', 24, 32, [['sentinela', 10], ['sentinela', 10]], { wander: 0, once: 1 }),
    foe('ao_e2', 7, 25, [['golem_cristal', 10], ['sentinela', 10]], { wander: 1, once: 1 }),
    foe('ao_e3', 42, 23, [['espectro', 10], ['espectro', 11], ['espectro', 10]], { wander: 1, once: 1 }),
    foe('ao_e4', 8, 40, [['espectro', 11], ['espectro', 10]], { wander: 1, once: 1 }),
    foe('ao_e5', 25, 22, [['golem_cristal', 11], ['golem_cristal', 10]], { wander: 2, once: 1 }),
    foe('ao_e6', 42, 37, [['sentinela', 11], ['golem_cristal', 11]], { wander: 0, once: 1 }),
    { id: 'ao_boss', t: 'enemy', x: 24, y: 7, mon: 'guardiao_astraleth', group: [['guardiao_astraleth', 11], ['sentinela', 10]], boss: 1, once: 1, flag: 'astra_guardiao', script: 'guardiao_antes', after: 'guardiao_depois', wander: 0 },
    { id: 'ao_pedestal', t: 'obj', x: 24, y: 4, art: 'crystal', color: '#c7f6ff', solid: 1, script: 'pedestal_lua' },
    { id: 'ao_portal', t: 'obj', x: 28, y: 5, art: 'portal', luar: 1, solid: 1, cond: 'q:mq3>=3', script: 'espelho_bosque' },
    { id: 'ao_bau_lente', t: 'chest', x: 13, y: 41, loot: [['espelho_lunar', 1], ['eter', 2]] },
    { id: 'ao_bau1', t: 'chest', x: 33, y: 26, loot: [['gen', 10, 'raro'], ['pocao_maior', 2]] },
    { id: 'ao_bau2', t: 'chest', x: 42, y: 41, loot: [['cajado_astraleth', 1], ['fragmento_arcano', 3], ['gold', 300]] },
    { id: 'ao_bau3', t: 'chest', x: 30, y: 42, loot: [['gen', 10], ['elixir', 1]], lock: 15 },
    { id: 'ao_diario', t: 'obj', x: 11, y: 40, art: 'book', script: 'diario_astraleth' },
    { id: 'ao_trap1', t: 'spikes', x: 25, y: 34, dc: 14, dmg: '3d8' }, { id: 'ao_trap2', t: 'spikes', x: 35, y: 22, dc: 14, dmg: '3d8' }, { id: 'ao_trap3', t: 'spikes', x: 16, y: 38, dc: 14, dmg: '3d8' },
  ],
};

// =================== TOCA DAS ARANHAS ===================
G.D.MAPS.toca_aranhas = {
  id: 'toca_aranhas', name: 'Toca das Aranhas de Fase', region: R3, biome: 'cave', nat: 'cave', wall: 'cave', floor: 'cave', dark: 0.78, music: 'masmorra', discXP: 120, lvl: [9, 10],
  ascii: () => {
    const p = W().Painter(36, 28, '#');
    const sala = (x, y, w, h) => p.rect(x, y, w, h, '}');
    sala(13, 19, 9, 7); sala(16, 14, 3, 5); sala(5, 11, 14, 4); sala(3, 4, 9, 8); sala(18, 10, 10, 5); sala(25, 5, 8, 9); sala(27, 14, 3, 6); sala(22, 18, 11, 7); sala(12, 4, 6, 3); sala(17, 2, 6, 6);
    p.scatter(2, 2, 32, 24, '>', 0.13, 5, '}'); p.scatter(2, 2, 32, 24, ';', 0.03, 6, '}');
    for (const [x, y] of [[14, 20], [20, 24], [4, 5], [10, 9], [26, 6], [31, 12], [23, 23], [31, 19]]) p.set(x, y, 'G');
    for (const [x, y] of [[21, 20], [11, 5], [32, 8], [18, 3]]) p.set(x, y, 'E');
    p.rect(16, 24, 3, 2, '}'); p.set(17, 22, '}');
    return p.rows();
  },
  start: [17, 23, 3],
  ents: [
    { t: 'warp', x: 17, y: 25, to: 'ruinas_astraleth', tx: 9, ty: 14, dir: 0, door: 1 },
    foe('ta_e1', 17, 16, [['aranha_fase', 9], ['aranha_fase', 9]], { wander: 1, once: 1 }),
    foe('ta_e2', 7, 8, [['aranha_fase', 9], ['aranha_fase', 10], ['aranha', 8]], { wander: 2, once: 1 }),
    foe('ta_e3', 28, 9, [['aranha_fase', 10], ['aranha_fase', 10]], { wander: 2, once: 1 }),
    foe('ta_e4', 28, 21, [['aranha_fase', 10], ['aranha_fase', 9], ['aranha_fase', 9]], { wander: 1, once: 1 }),
    npc('cinza', 20, 4, { cond: '!flag:cinza_livre', dlg: 'cinza_presa', dir: 1 }),
    { id: 'ta_bau1', t: 'chest', x: 4, y: 10, loot: [['gen', 9, 'raro'], ['seda_aranha', 3], ['antidoto', 2]] },
    { id: 'ta_bau2', t: 'chest', x: 32, y: 24, loot: [['manto_sombras', 1], ['gold', 160]], lock: 15 },
    { id: 'ta_bau3', t: 'chest', x: 32, y: 6, loot: [['eter_maior', 1], ['pocao_maior', 2]] },
    { id: 'ta_corpo', t: 'obj', x: 30, y: 22, art: 'corpo', look: V('#5e3a28', '#c9862e', 'short', { skin: '#c0cbdc' }), solid: 1, script: [['say', '', 'Um explorador enrolado em seda, morto há meses. Na bolsa dele, um bilhete: "A capa que vesti ontem não faz sombra. Tranquei-a no baú. Ela me assusta mais que as aranhas."']] },
    { id: 'ta_trap1', t: 'spikes', x: 14, y: 12, dc: 14, dmg: '3d6' }, { id: 'ta_trap2', t: 'spikes', x: 28, y: 16, dc: 14, dmg: '3d6' },
  ],
};
} // fim do escopo

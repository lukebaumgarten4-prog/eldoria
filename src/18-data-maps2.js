// =====================================================================
//  ELDORIA · mapas — Região 2: Reino de Valdoria
//  Estrada Real (selvagem), a capital Valdoria (castelo, jardins,
//  guilda, taverna, academia, catedral, quartel, forja, mercado) e os
//  Esgotos (masmorra da Mão Cinzenta).
// =====================================================================
{ // escopo próprio
const V = G.D.NPCLOOK, P = G.D.PEOPLE, interior = G.D.interior;
const W = () => G.S.World;
const person = (id, n, look) => (P[id] = { n, look });
const npc = (id, x, y, o) => Object.assign({ id, t: 'npc', x, y, dir: 0, dlg: id, who: o && o.who ? o.who : id }, o || {});
const R2 = 'Valdoria';

// ---------- gente de Valdoria ----------
person('brann', 'Sargento Brann', V('#3a4466', '#5e3a28', 'short', { skin: '#c0805a', beard: '#5e3a28', pads: '#8a93a8', hat: { t: 'helm', c: '#8a93a8' }, weapon: 'spear', cape: '#a22633' }));
person('guarda_vd', 'Guarda Real', V('#3a4466', '#3e2731', 'short', { skin: '#e8a77e', pads: '#c0cbdc', hat: { t: 'fullhelm', c: '#c0cbdc' }, weapon: 'spear', cape: '#a22633' }));
person('rei', 'Rei Aldren', V('#a22633', '#e6e0d4', 'short', { skin: '#e8b48a', beard: '#e6e0d4', robe: true, robeColor: '#7a1f2a', trim: '#feae34', hat: { t: 'crown', c: '#feae34' }, cape: '#5e1a2a', belt: '#feae34' }));
person('morvain_npc', 'Chanceler Morvain', V('#5e1a2a', '#c0cbdc', 'short', { skin: '#e8c4a8', beard: '#c0cbdc', robe: true, robeColor: '#5e1a2a', trim: '#feae34', emblem: '#feae34', hat: { t: 'circlet', c: '#feae34' } }));
person('lyra', 'Princesa Lyra', V('#2a6fb0', '#feae34', 'long', { skin: '#f6cfa8', robe: true, robeColor: '#124e89', trim: '#feae34', hat: { t: 'tiara', c: '#feae34' }, blush: 1 }));
person('hilda', 'Hilda, mestra da Guilda', V('#124e89', '#e6e0d4', 'braids', { skin: '#e8a77e', pads: '#feae34', belt: '#feae34', cape: '#0e3a6a', weapon: 'axe' }));
person('vantis', 'Mestre Armeiro Vantis', V('#5e3a28', '#c0cbdc', 'short', { skin: '#e8a77e', beard: '#c0cbdc', sleeves: 'skin', belt: '#3e2731', wide: 1, weapon: 'hammer' }));
person('zuleica', 'Zuleica, a mercadora', V('#b55088', '#1a1423', 'bun', { skin: '#c0805a', robe: true, robeColor: '#733e39', belt: '#feae34', blush: 1 }));
person('bartolomeu', 'Bartolomeu', V('#f4ecd8', '#5e3a28', 'bald', { skin: '#e8a77e', beard: '#5e3a28', belt: '#8f563b', wide: 1 }));
person('corvina', 'Mestra Corvina', V('#3b1f52', '#1a1423', 'bun', { skin: '#f6cfa8', robe: true, robeColor: '#2b1636', trim: '#c0cbdc', hat: { t: 'pointy', c: '#2b1636' }, weapon: 'staff', orb: '#5fd3c7' }));
person('caio', 'Irmão Caio', V('#f4ecd8', '#5e3a28', 'short', { skin: '#c0805a', robe: true, robeColor: '#e6dcc4', trim: '#feae34', weapon: 'symbol' }));
person('odete', 'Velha Odete', V('#68386c', '#e6e0d4', 'bun', { skin: '#e8b48a', robe: true, robeColor: '#3b1f52' }));
person('pregoeiro', 'Pregoeiro', V('#a22633', '#c9862e', 'short', { skin: '#f6cfa8', hat: { t: 'feather', c: '#a22633' }, belt: '#feae34' }));
person('nobre', 'Lorde Fennick', V('#2a8f8a', '#c9862e', 'ponytail', { skin: '#f6cfa8', cape: '#1d6b6e', trim: '#feae34', belt: '#feae34' }));
person('mendigo', 'Mendigo Tuco', V('#5e3a28', '#8b8398', 'wild', { skin: '#c0805a', beard: '#8b8398', bottom: '#3e2731' }));
person('estudante', 'Estudante da Academia', V('#3b5dc9', '#c9862e', 'short', { skin: '#f6cfa8', robe: true, robeColor: '#29366f', weapon: 'tome' }));
person('soldado', 'Soldado', V('#3a4466', '#5e3a28', 'short', { skin: '#c0805a', pads: '#8a93a8', hat: { t: 'helm', c: '#8a93a8' }, weapon: 'sword' }));
person('aventureiro', 'Aventureiro Rurik', V('#733e39', '#a8452a', 'wild', { skin: '#e8a77e', beard: '#a8452a', pads: '#5e3a28', weapon: 'axe' }));
person('aventureira', 'Aventureira Sel', V('#1d6b6e', '#1a1423', 'ponytail', { skin: '#c0805a', cape: '#124e89', weapon: 'bow' }));
person('otto', 'Otto, o caravaneiro', V('#8f6c3a', '#c9862e', 'short', { skin: '#e8a77e', beard: '#c9862e', hat: { t: 'straw', c: '#c9a86a' }, belt: '#5e3a24', wide: 1 }));
person('peregrina', 'Peregrina', V('#c9a86a', '#8f563b', 'long', { skin: '#f6cfa8', robe: true, robeColor: '#8f6c3a', hat: { t: 'hood', c: '#8f6c3a' }, weapon: 'staff' }));
person('mensageiro', 'Mensageiro Real', V('#a22633', '#5e3a28', 'short', { skin: '#e8a77e', hat: { t: 'cap', c: '#a22633' }, belt: '#feae34' }));
person('vesper_npc', 'Irmã Vesper', G.D.MON.vesper.look);
['pip', 'isolde', 'rowan', 'lirio'].forEach((id) => { if (!P[id]) P[id] = { n: G.D.COMPS[id].n, look: null }; });

// =================== ESTRADA REAL ===================
G.D.MAPS.estrada = {
  id: 'estrada', name: 'Estrada Real', region: R2, biome: 'field', nat: 'grass', music: 'campo', discXP: 90, lvl: [4, 7],
  gen: {
    w: 72, h: 44, seed: 133, trees: ['tree', 'tree', 'bush', 'pine', 'tree'], density: 0.32, scale: 0.12,
    ponds: [[14, 9, 4, 3], [55, 36, 5, 3], [30, 38, 3, 2]], shore: 'sand',
    patches: [{ g: 'grass2', scale: 0.09, th: 0.64, seed: 5 }],
    paths: [[[0, 22], [20, 22], [36, 20], [52, 23], [71, 21]], [[52, 23], [58, 15], [62, 11]], [[20, 22], [16, 30], [11, 36]], [[28, 21], [24, 12], [22, 7]], [[44, 21], [46, 30], [50, 33]]],
    pathW: 2, path: 'dirt',
    clear: [[62, 8, 5], [10, 36, 4], [22, 6, 3], [36, 20, 3], [50, 33, 3], [46, 19, 2]],
    stamps: [
      { x: 56, y: 3, rows: ['??fffffffff??', '?f.........f?', 'f..H...H....f', 'f.....Z.....f', 'f..x.....H..f', 'f.r.......r.f', '?f..l...l..f?', '??fff...fff??'] },
      { x: 6, y: 33, rows: ['?.....?', '.H.;.H.', '...Z...', ".'...;.", '?.....?'] },
      { x: 20, y: 4, rows: ['?o.o?', 'o...o', '.....', 'o...o'] },
    ],
    deco: { flower: 0.05, tallgrass: 0.09, rock: 0.015 },
  },
  ents: [
    { t: 'warp', x: 0, y: 21, h: 3, to: 'campos', tx: 33, ty: 48, dir: 3 },
    { t: 'warp', x: 71, y: 20, h: 4, to: 'valdoria', tx: 31, ty: 50, dir: 3 },
    { t: 'sign', x: 6, y: 20, text: 'Estrada Real. Oeste: Pedra Clara. Leste: Valdoria, a capital. Cuidado com bandidos.' },
    { t: 'sign', x: 53, y: 20, text: 'Aviso da Guarda Real: o bando do chefe Garra foi visto a nordeste. Recompensa com o Sargento Brann, no portão sul de Valdoria.' },
    { t: 'sign', x: 18, y: 25, text: 'Bosque dos Goblins — "NÃO ENTRE". Alguém riscou o NÃO.' },
    { t: 'save', x: 46, y: 18, art: 'statue' },
    { id: 'es_emb', t: 'trigger', x: 34, y: 18, h: 6, cond: ['!flag:emboscada_ok', 'flag:estrada_liberada'], script: 'emboscada' },
    npc('otto', 38, 18, { cond: 'flag:emboscada_ok', dir: 0 }),
    npc('peregrina', 12, 20, { wander: 2 }),
    { id: 'es_pedra', t: 'obj', x: 22, y: 5, art: 'seal', color: '#c0cbdc', solid: 1, script: 'estrofe1' },
    { id: 'es_e1', t: 'enemy', x: 28, y: 26, mon: 'bandido', group: [['bandido', 4], ['bandido', 5]], wander: 3, respawn: 1 },
    { id: 'es_e2', t: 'enemy', x: 44, y: 14, mon: 'arqueiro', group: [['bandido', 5], ['arqueiro', 5]], wander: 3, respawn: 1 },
    { id: 'es_e3', t: 'enemy', x: 56, y: 28, mon: 'lobo_atroz', group: [['lobo_atroz', 5], ['lobo', 4]], wander: 3, respawn: 1 },
    { id: 'es_e4', t: 'enemy', x: 14, y: 31, mon: 'goblin', group: [['goblin', 4], ['goblin', 4], ['goblin', 5]], wander: 2, respawn: 1 },
    { id: 'es_e5', t: 'enemy', x: 6, y: 38, mon: 'xama_goblin', group: [['xama_goblin', 5], ['goblin', 5], ['goblin', 4]], wander: 2, respawn: 1 },
    { id: 'es_e6', t: 'enemy', x: 60, y: 9, mon: 'bandido', group: [['bandido', 5], ['arqueiro', 5], ['bandido', 5]], wander: 1, respawn: 1 },
    { id: 'es_e7', t: 'enemy', x: 36, y: 32, mon: 'javali', group: [['javali', 4], ['javali', 4], ['lobo_atroz', 5]], wander: 3, respawn: 1 },
    { id: 'es_e8', t: 'enemy', x: 64, y: 34, mon: 'lobo_atroz', group: [['lobo_atroz', 6], ['lobo_atroz', 6]], wander: 2, respawn: 1 },
    { id: 'es_boss', t: 'enemy', x: 62, y: 6, mon: 'chefe_bandido', group: [['chefe_bandido', 6], ['bandido', 5], ['arqueiro', 5]], boss: 1, once: 1, flag: 'garra_morto', script: 'garra_antes', wander: 0 },
    { id: 'es_bau1', t: 'chest', x: 66, y: 5, loot: [['gen', 6, 'raro'], ['gold', 120]] },
    { id: 'es_bau2', t: 'chest', x: 8, y: 34, loot: [['gen', 5, 'incomum'], ['minerio_ferro', 2], ['gold', 40]] },
    { id: 'es_bau3', t: 'chest', x: 12, y: 6, loot: [['pocao_maior', 2], ['eter', 2]] },
    { id: 'es_bau4', t: 'chest', x: 52, y: 34, loot: [['gen', 6, 'raro'], ['pedra_afiar', 2]], lock: 13 },
    { id: 'es_erva1', t: 'item', x: 26, y: 15, item: 'erva_lunar', n: 1 }, { id: 'es_erva2', t: 'item', x: 60, y: 39, item: 'erva_lunar', n: 1 },
    { id: 'es_min', t: 'item', x: 40, y: 40, item: 'minerio_ferro', n: 1 }, { id: 'es_min2', t: 'item', x: 26, y: 2, item: 'minerio_ferro', n: 1 }, { id: 'es_min3', t: 'item', x: 69, y: 12, item: 'minerio_ferro', n: 1 },
  ],
};

// =================== VALDORIA, A CAPITAL ===================
G.D.MAPS.valdoria = {
  id: 'valdoria', name: 'Reino de Valdoria', region: R2, biome: 'village', nat: 'grass', music: 'cidade', town: true, safe: true, bdef: 'red', wall: 'castle', bbiome: 'castle',
  start: [31, 50, 3], travel: [31, 50, 3],
  ascii: () => {
    const p = W().Painter(64, 56, '.');
    p.border('#', 2, [[30, 54, 4, 2], [0, 29, 2, 3], [62, 29, 2, 3]]);
    // ruas
    p.rect(30, 10, 4, 46, '=');          // avenida do portão sul ao castelo
    p.rect(0, 29, 64, 3, '=');           // rua leste-oeste (portões)
    p.rect(22, 22, 20, 16, '=');         // praça central
    p.rect(2, 10, 42, 2, '=');           // rua do castelo
    p.rect(20, 10, 24, 2, '=');
    p.rect(2, 21, 20, 2, '=');           // rua oeste (guilda e taverna)
    p.rect(42, 21, 20, 2, '=');          // rua leste (quartel)
    p.rect(2, 40, 28, 2, '=');           // rua sudoeste
    p.rect(2, 47, 28, 2, '=');
    p.rect(34, 40, 8, 2, '=');           // mercado
    // castelo
    p.house('castelo', 22, 2, 20, 5, 10, 'castle', 3);
    p.set(24, 10, 'N').set(39, 10, 'N');
    // jardins reais (nordeste)
    p.frame(45, 2, 17, 13, 'f'); p.rect(52, 14, 3, 1, '=');
    p.rect(52, 8, 3, 6, '=').rect(47, 7, 13, 1, '=');
    p.set(53, 5, 'F');
    for (const x of [47, 49, 57, 59]) { p.set(x, 4, 'B').set(x, 10, 'B'); }
    p.scatter(46, 3, 15, 11, ',', 0.35, 41);
    p.set(46, 3, 'T').set(60, 3, 'T').set(46, 12, 'T').set(60, 12, 'T');
    p.set(50, 9, 'e').set(56, 9, 'e');
    // academia e catedral (noroeste)
    p.house('academia', 3, 2, 11, 4, 5, 'purple', 2);
    p.house('catedral', 15, 2, 6, 4, 3, 'temple', 2);
    p.rect(8, 8, 1, 2, '=').rect(18, 8, 1, 2, '=');
    // guilda e taverna (oeste)
    p.house('guilda', 3, 15, 10, 3, 5, 'blue', 2);
    p.house('taverna', 14, 15, 8, 3, 4, 'red', 2);
    p.set(8, 20, '=').set(18, 20, '=');
    p.set(13, 19, 'r').set(13, 18, 'x');
    // quartel e casa (leste)
    p.house('quartel', 44, 15, 9, 3, 4, 'stone', 2);
    p.house('casa_vd1', 55, 16, 6, 2, 3, 'green', 1);
    p.set(58, 19, '=').set(48, 20, '=');
    p.rect(53, 15, 2, 6, '=');           // passagem para os jardins
    p.set(43, 18, 'K');
    // sudoeste: forja e casas
    p.house('forja', 4, 34, 8, 3, 3, 'stone', 1);
    p.house('casa_vd2', 16, 34, 6, 2, 2, 'thatch', 1);
    p.house('casa_vd3', 4, 43, 6, 2, 3, 'red', 1);
    p.house('casa_vd4', 14, 43, 7, 2, 3, 'blue', 1);
    p.rect(7, 38, 1, 2, '=').rect(18, 37, 1, 3, '=').set(7, 46, '=').set(17, 46, '=');
    p.set(13, 37, 'A').set(14, 37, 'k').set(13, 38, 'r');
    // mercado (sudeste)
    p.rect(42, 36, 16, 12, '=');
    for (const [x, y] of [[44, 38], [47, 38], [50, 38], [53, 38], [44, 43], [53, 43]]) p.set(x, y, 'm');
    p.set(56, 37, 'x').set(56, 38, 'r').set(43, 46, 'x').set(57, 46, 'r').set(49, 46, 'h');
    p.rect(58, 43, 3, 4, '=').set(59, 44, 'v');
    p.house('casa_vd5', 46, 50, 6, 2, 3, 'thatch', 1); p.set(49, 53, '=');
    p.rect(34, 48, 15, 2, '=');
    // praça: fonte, estátua do rei Aurelion (save), bancos e postes
    p.set(31, 27, 'F').set(37, 26, 'S');
    p.set(25, 24, 'e').set(25, 34, 'e').set(38, 34, 'e');
    for (const [x, y] of [[22, 22], [41, 22], [22, 37], [41, 37], [29, 12], [34, 12], [29, 52], [34, 52], [10, 30], [53, 30]]) p.set(x, y, 'L');
    // árvores e flores
    p.scatter(2, 12, 60, 42, 'T', 0.035, 17);
    p.scatter(2, 12, 60, 42, ',', 0.05, 18);
    p.scatter(2, 12, 60, 42, 'B', 0.02, 19);
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 30, y: 55, w: 4, to: 'estrada', tx: 66, ty: 21, dir: 1 },
    { t: 'warp', x: 0, y: 29, h: 3, to: 'floresta_lunaris', tx: 66, ty: 30, dir: 1, cond: 'flag:portao_oeste', lockMsg: 'Um guarda bloqueia o Portão Oeste: "Ordens do Chanceler. Ninguém sai para a Floresta de Lunaris até segunda ordem."' },
    { t: 'warp', x: 63, y: 29, h: 3, to: 'passo_drakmor', tx: 2, ty: 40, dir: 2, cond: 'flag:portao_leste', lockMsg: 'O Portão Leste está fechado: "A trilha para Drakmor está interditada pela Coroa. Avalanches e yetis", diz o guarda.' },
    { t: 'warp', x: 32, y: 9, to: 'vd_castelo', tx: 10, ty: 14, dir: 3, door: 1 },
    { t: 'warp', x: 8, y: 7, to: 'vd_academia', tx: 8, ty: 10, dir: 3, door: 1 },
    { t: 'warp', x: 18, y: 7, to: 'vd_catedral', tx: 7, ty: 12, dir: 3, door: 1 },
    { t: 'warp', x: 8, y: 19, to: 'vd_guilda', tx: 7, ty: 8, dir: 3, door: 1 },
    { t: 'warp', x: 18, y: 19, to: 'vd_taverna', tx: 8, ty: 10, dir: 3, door: 1 },
    { t: 'warp', x: 48, y: 19, to: 'vd_quartel', tx: 7, ty: 8, dir: 3, door: 1 },
    { t: 'warp', x: 58, y: 18, to: 'vd_casa1', tx: 4, ty: 5, dir: 3, door: 1 },
    { t: 'warp', x: 7, y: 37, to: 'vd_forja', tx: 6, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 18, y: 36, to: 'vd_casa2', tx: 4, ty: 5, dir: 3, door: 1 },
    { t: 'warp', x: 7, y: 45, to: 'valdoria', tx: 7, ty: 46, door: 1, cond: 'flag:__trancada', lockMsg: 'Trancada. De dentro, alguém grita: "Não compramos nada!"' },
    { t: 'warp', x: 17, y: 45, to: 'valdoria', tx: 17, ty: 46, door: 1, cond: 'flag:__trancada', lockMsg: 'A porta está trancada. Há um bilhete: "Fui para Drakmor. Volto rico. — Jorin"' },
    { t: 'warp', x: 49, y: 52, to: 'valdoria', tx: 49, ty: 53, door: 1, cond: 'flag:__trancada', lockMsg: 'Trancada. Você ouve um bebê chorando e decide não insistir.' },
    { t: 'warp', x: 59, y: 44, to: 'vd_esgotos', tx: 4, ty: 25, dir: 0, door: 1, cond: 'item:chave_esgoto>=1', lockMsg: 'Uma grade de ferro tranca a descida para os esgotos. A guarda real guarda a chave da comporta.' },
    { t: 'save', x: 37, y: 26, art: 'none', keepObj: 1 },
    { t: 'board', x: 27, y: 23, town: 'valdoria' },
    { t: 'sign', x: 33, y: 52, text: 'Boas-vindas a Valdoria, coração do reino! Castelo ao norte, mercado a sudeste, Guilda dos Aventureiros a oeste da praça.' },
    { t: 'sign', x: 40, y: 39, text: 'Mercado Real — o melhor preço de Eldoria (segundo os próprios mercadores).' },
    { t: 'sign', x: 3, y: 28, text: 'Portão Oeste: Floresta de Lunaris.' }, { t: 'sign', x: 60, y: 28, text: 'Portão Leste: trilha das Montanhas de Drakmor.' },
    { t: 'sign', x: 37, y: 28, text: '"Aurelion, o Primeiro Cavaleiro." A placa da estátua está tão gasta que mal se lê o nome.' },
    npc('brann', 29, 50, { dir: 2 }),
    npc('guarda_sul', 34, 51, { who: 'guarda_vd', dlg: 'guarda_vd', dir: 1 }),
    npc('guarda_oeste', 3, 30, { who: 'guarda_vd', dlg: 'guarda_oeste', dir: 1 }),
    npc('guarda_leste', 60, 30, { who: 'guarda_vd', dlg: 'guarda_leste', dir: 2 }),
    npc('guarda_cast1', 29, 10, { who: 'guarda_vd', dlg: 'guarda_castelo', dir: 0 }),
    npc('guarda_cast2', 34, 10, { who: 'guarda_vd', dlg: 'guarda_castelo', dir: 0 }),
    npc('lyra_jardim', 53, 9, { who: 'lyra', dlg: 'lyra', cond: ['q:mq2>=2', '!qdone:mq2'], dir: 0 }),
    npc('zuleica', 47, 37, { dir: 0 }),
    npc('feirante', 50, 37, { who: 'feirante', name: 'Feirante', look: V('#63c74d', '#8f563b', 'short', { skin: '#e8a77e', hat: { t: 'straw', c: '#c9a86a' } }), dlg: 'feirante', dir: 0 }),
    npc('pip_mercado', 55, 41, { who: 'pip', lookFrom: 'pip', dlg: 'pip', cond: '!comp:pip', wander: 2 }),
    npc('pregoeiro', 31, 33, { dir: 0 }),
    npc('nobre', 46, 25, { wander: 3 }),
    npc('mendigo', 59, 47, { dir: 1 }),
    npc('odete_praca', 24, 30, { who: 'odete', dlg: 'odete', wander: 2 }),
    npc('crianca_vd', 35, 24, { who: 'crianca_vd', name: 'Menino', look: V('#3b5dc9', '#c9862e', 'spiky', { skin: '#e8a77e', small: 1, blush: 1 }), dlg: 'crianca_vd', wander: 4 }),
    // ataque ao castelo (Missão 4)
    { id: 'vd_ataque', t: 'enemy', x: 32, y: 13, mon: 'cultista', group: [['cultista', 9], ['cultista', 9], ['acolito', 8], ['inquisidor', 12]], boss: 1, once: 1, flag: 'castelo_retomado', cond: 'q:mq4==4', script: 'castelo_ataque', after: 'castelo_depois', wander: 0 },
    npc('mensageiro_vd', 32, 48, { who: 'mensageiro', dlg: 'mensageiro_vd', cond: 'q:mq4==4', dir: 0 }),
  ],
};
// ---------- interiores ----------
interior({ id: 'vd_castelo', name: 'Castelo de Valdoria — Sala do Trono', region: R2, w: 21, h: 16, ex: 10, to: ['valdoria', 32, 10], wall: 'castle', floorG: 'marble', fl: ']', music: 'cidade', bbiome: 'castle', biome: 'castle',
  paint: (p) => { p.rect(9, 3, 3, 12, '['); p.set(10, 2, 'V'); for (const x of [3, 6, 14, 17]) p.set(x, 2, 'N'); for (const y of [5, 8, 11]) { p.set(5, y, 'I').set(15, y, 'I'); } p.set(1, 2, 't').set(19, 2, 't').set(1, 13, 'p').set(19, 13, 'p'); p.set(8, 2, '!').set(12, 2, '!'); },
  ents: [npc('rei', 10, 2, { keepObj: 1, cond: '!q:mq4>=4', dir: 0 }), npc('rei_volta', 10, 2, { who: 'rei', dlg: 'rei_volta', keepObj: 1, cond: 'qdone:mq5', dir: 0 }), npc('morvain_trono', 12, 3, { who: 'morvain_npc', dlg: 'morvain', cond: '!q:mq4>=4', dir: 1 }),
    npc('guarda_tr1', 8, 13, { who: 'guarda_vd', dlg: 'guarda_castelo', dir: 2 }), npc('guarda_tr2', 12, 13, { who: 'guarda_vd', dlg: 'guarda_castelo', dir: 1 }),
    npc('lyra_trono', 8, 3, { who: 'lyra', dlg: 'lyra', cond: ['q:mq4>=6'], dir: 2 }),
    { id: 'vd_trono_vazio', t: 'obj', x: 10, y: 4, art: 'none', cond: ['q:mq4>=4', '!qdone:mq5'], script: [['say', '', 'O trono está vazio. Há uma mancha escura no tapete, e o cheiro doce de veneno ainda paira no ar.']] }] });
interior({ id: 'vd_academia', name: 'Academia Real de Magia', region: R2, w: 17, h: 12, ex: 8, to: ['valdoria', 8, 8], wall: 'stonehouse', floorG: 'carpet', fl: '[',
  paint: (p) => { for (const x of [1, 2, 3, 13, 14, 15]) p.set(x, 2, '$'); p.set(6, 2, 'i').set(10, 2, 'i'); p.rect(5, 5, 2, 1, 'z').rect(10, 5, 2, 1, 'z'); p.set(4, 5, '(').set(12, 5, '('); p.set(1, 8, 'p').set(15, 8, 'p').set(8, 2, 'C'); p.set(5, 8, '$').set(11, 8, '$'); },
  ents: [npc('isolde', 12, 4, { who: 'isolde', lookFrom: 'isolde', cond: '!comp:isolde', dir: 1 }), npc('corvina', 4, 3, { dir: 0 }), npc('estudante', 7, 7, { wander: 2 }),
    { t: 'obj', x: 8, y: 2, art: 'none', keepObj: 1, script: [['say', '', 'Um cristal flutua sobre um pedestal. Uma plaquinha diz: "Não tocar. Sério. Lembrem-se do Estudante Bertoldo."']] }] });
interior({ id: 'vd_catedral', name: 'Catedral da Aurora', region: R2, w: 15, h: 14, ex: 7, to: ['valdoria', 18, 8], wall: 'castle', floorG: 'marble', fl: ']',
  paint: (p) => { p.set(7, 2, 'a').set(5, 2, '!').set(9, 2, '!').set(2, 2, 'N').set(12, 2, 'N'); for (const y of [6, 8, 10]) { p.set(3, y, 'e').set(4, y, 'e').set(5, y, 'e').set(9, y, 'e').set(10, y, 'e').set(11, y, 'e'); } p.line(7, 3, 7, 12, '['); p.set(1, 4, 't').set(13, 4, 't').set(1, 11, 'p').set(13, 11, 'p'); },
  ents: [npc('caio', 7, 3, { dir: 0 }), npc('fiel', 10, 8, { who: 'fiel', name: 'Fiel', look: V('#8f6c3a', '#3e2731', 'bun', { skin: '#c0805a', robe: true, robeColor: '#5e3a28' }), dlg: 'fiel', dir: 3 })] });
interior({ id: 'vd_guilda', name: 'Guilda dos Aventureiros', region: R2, w: 15, h: 10, ex: 7, to: ['valdoria', 8, 20],
  paint: (p) => { p.rect(4, 4, 7, 1, 'n'); p.set(1, 2, 'i').set(2, 2, '<').set(12, 2, '<').set(13, 2, 'i'); p.set(2, 6, 'z').set(12, 6, 'z').set(1, 6, '(').set(13, 6, '('); p.set(3, 2, 'N').set(11, 2, 'N'); p.set(1, 8, 'x').set(13, 8, 'r'); },
  ents: [npc('hilda', 7, 3, { dir: 0 }), { t: 'board', x: 9, y: 2, town: 'valdoria' }, npc('aventureiro', 3, 7, { dir: 2 }), npc('aventureira', 11, 7, { dir: 1 })] });
interior({ id: 'vd_taverna', name: 'Taverna do Grifo', region: R2, w: 17, h: 12, ex: 8, to: ['valdoria', 18, 20],
  paint: (p) => { p.rect(2, 4, 6, 1, 'n'); p.set(1, 2, 'r').set(2, 2, 'r').set(3, 2, 'i').set(4, 2, 'i').set(6, 2, 'r'); p.rect(12, 2, 4, 3, ')'); for (const [x, y] of [[4, 7], [10, 7], [13, 8]]) { p.set(x, y, 'z').set(x - 1, y, '(').set(x + 1, y, '('); } p.set(15, 6, 'p').set(1, 9, 'x').set(15, 10, 'r'); },
  ents: [npc('bartolomeu', 4, 3, { dir: 0 }), npc('lirio', 13, 3, { who: 'lirio', lookFrom: 'lirio', cond: '!comp:lirio', dir: 0 }),
    npc('bebado_vd', 9, 7, { who: 'bebado_vd', name: 'Freguês', look: V('#5a6988', '#3e2731', 'wild', { skin: '#e8a77e', beard: '#3e2731', blush: 1 }), dlg: 'bebado_vd', dir: 2 }),
    npc('lyra_taverna', 2, 9, { who: 'lyra', dlg: 'lyra', cond: 'q:mq4==5', look: V('#5e3a28', '#feae34', 'long', { skin: '#f6cfa8', robe: true, robeColor: '#3e2731', hat: { t: 'hood', c: '#3e2731' } }), dir: 2 })] });
interior({ id: 'vd_quartel', name: 'Quartel da Guarda Real', region: R2, w: 15, h: 10, ex: 7, to: ['valdoria', 48, 20], wall: 'stonehouse', floorG: 'stone', fl: '+',
  paint: (p) => { p.set(1, 2, '<').set(2, 2, '<').set(12, 2, '<').set(13, 2, '<'); p.set(3, 5, 'K').set(11, 5, 'K'); p.set(5, 2, 'N').set(9, 2, 'N'); p.set(1, 7, 'U').set(13, 7, 'U').set(1, 5, 'x').set(13, 5, 'r'); },
  ents: [npc('rowan', 7, 3, { who: 'rowan', lookFrom: 'rowan', cond: '!comp:rowan', dir: 0 }), npc('soldado', 10, 6, { dir: 1 })] });
interior({ id: 'vd_forja', name: 'Armas & Armaduras Vantis', region: R2, w: 13, h: 9, ex: 6, to: ['valdoria', 7, 38], wall: 'stonehouse', floorG: 'stone', fl: '+',
  paint: (p) => { p.set(2, 2, 'k').set(3, 3, 'A').set(9, 2, '<').set(10, 2, '<').set(11, 2, '<').set(1, 5, 'r').set(11, 5, 'x').set(5, 2, 't').set(7, 2, 't'); p.rect(4, 4, 5, 1, 'n'); },
  ents: [npc('vantis', 6, 3, { dir: 0 })] });
interior({ id: 'vd_casa1', name: 'Casa de Odete', region: R2, w: 9, h: 7, ex: 4, to: ['valdoria', 58, 19],
  paint: (p) => { p.set(1, 2, 'U').set(7, 2, 'i').set(4, 3, 'z').set(3, 3, '(').set(7, 4, 'p'); },
  ents: [{ t: 'obj', x: 7, y: 2, art: 'none', keepObj: 1, script: [['say', '', 'Potes de geleia, cartas antigas e um retrato de um soldado jovem. Atrás está escrito: "Para Odete, até o fim da guerra."']] }] });
interior({ id: 'vd_casa2', name: 'Casa dos Moleiros', region: R2, w: 9, h: 7, ex: 4, to: ['valdoria', 18, 37],
  paint: (p) => { p.set(1, 2, 'U').set(2, 2, 'U').set(7, 2, 'i').set(4, 3, 'z').set(5, 3, '(').set(1, 4, 'h').set(7, 4, 'x'); },
  ents: [npc('moleira', 5, 4, { who: 'moleira', name: 'Moleira Ines', look: V('#c9a86a', '#e6e0d4', 'bun', { skin: '#e8a77e', robe: true, robeColor: '#8f6c3a' }), dlg: 'moleira', dir: 0 })] });

// =================== ESGOTOS DE VALDORIA ===================
G.D.MAPS.vd_esgotos = {
  id: 'vd_esgotos', name: 'Esgotos de Valdoria', region: R2, biome: 'sewer', nat: 'sewer', wall: 'sewer', floor: 'sewer', dark: 0.62, music: 'masmorra', discXP: 120, lvl: [6, 8],
  legend: { '·': ['sewer', null], '≈': ['sewwater', null] },
  ascii: () => {
    const p = W().Painter(48, 36, '#');
    const F = '·', Wt = '≈';
    p.rect(2, 24, 10, 10, F); p.set(4, 24, 'u');          // entrada
    p.rect(6, 19, 2, 5, F);
    p.rect(2, 15, 44, 2, F); p.rect(2, 17, 44, 2, Wt); p.rect(2, 19, 44, 2, F); // galeria com canal
    p.rect(12, 17, 2, 2, 'b'); p.rect(36, 17, 2, 2, 'b');   // pontes
    p.rect(2, 3, 11, 9, F); p.rect(6, 12, 2, 3, F);           // ninho dos ratos (oeste)
    p.rect(16, 3, 10, 8, F); p.rect(20, 11, 2, 4, F);         // depósito
    p.rect(30, 2, 16, 11, F); p.rect(37, 13, 2, 2, F);        // esconderijo da Mão Cinzenta
    p.rect(26, 23, 20, 11, F); p.rect(29, 25, 13, 6, Wt); p.rect(29, 27, 13, 2, 'b'); p.rect(40, 21, 2, 2, F); // cisterna
    p.rect(15, 23, 9, 9, F); p.rect(18, 21, 2, 2, F);         // sala das válvulas
    // detalhes
    for (const [x, y] of [[3, 4], [11, 10], [8, 6], [2, 10]]) p.set(x, y, ';');
    for (const [x, y] of [[10, 4], [4, 8], [12, 6]]) p.set(x, y, "'");
    for (const [x, y] of [[17, 4], [18, 4], [24, 9], [25, 9], [16, 9]]) p.set(x, y, 'x');
    for (const [x, y] of [[19, 4], [25, 4], [23, 9]]) p.set(x, y, 'r');
    for (const [x, y] of [[31, 3], [44, 3], [31, 11], [44, 11], [27, 24], [44, 24], [16, 24], [22, 24], [3, 25], [10, 25]]) p.set(x, y, 't');
    p.set(33, 3, '$').set(34, 3, '$').set(42, 3, 'N').set(32, 3, 'N').set(38, 3, 'a');
    p.set(36, 8, 'z').set(35, 8, '(').set(31, 6, 'U').set(31, 7, 'U');
    p.set(21, 26, '\\').set(16, 30, '\\').set(23, 30, '\\').set(45, 29, '\\').set(26, 32, '\\');
    p.set(9, 29, '>').set(2, 33, '>').set(45, 33, '>');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 4, y: 24, to: 'valdoria', tx: 59, ty: 45, dir: 0, door: 1 },
    { t: 'save', x: 9, y: 27, art: 'statue' },
    { t: 'sign', x: 8, y: 25, text: 'Rabiscado na parede: "A comporta grande só abre com as duas válvulas: uma no ninho dos ratos, outra do outro lado da cisterna."' },
    { id: 'esg_lev1', t: 'lever', x: 3, y: 3, flag: 'esg_valv1' },
    { id: 'esg_lev2', t: 'lever', x: 44, y: 32, flag: 'esg_valv2' },
    { id: 'esg_lev3', t: 'lever', x: 23, y: 23, flag: 'esg_valv3' },
    { id: 'esg_comporta', t: 'gate', x: 37, y: 13, w: 2, flagAll: ['esg_valv1', 'esg_valv2'], hint: 'Uma comporta de ferro maciço. Duas rodas de válvula estão ligadas a ela por canos: uma vai para o oeste, outra para a cisterna.' },
    { id: 'esg_grade', t: 'gate', x: 40, y: 21, w: 2, flag: 'esg_valv3', hint: 'Grades enferrujadas bloqueiam a descida para a cisterna. Um cano leva até uma alavanca na sala das válvulas, ao sul.' },
    { id: 'esg_e1', t: 'enemy', x: 7, y: 7, mon: 'rato_esgoto', group: [['rato_esgoto', 5], ['rato_esgoto', 5], ['rato_esgoto', 6]], wander: 2, once: 1 },
    { id: 'esg_e2', t: 'enemy', x: 22, y: 6, mon: 'gosma_acida', group: [['gosma_acida', 6], ['gosma_acida', 6]], wander: 2, once: 1 },
    { id: 'esg_e3', t: 'enemy', x: 26, y: 15, mon: 'rato_esgoto', group: [['rato_esgoto', 6], ['gosma_acida', 6], ['rato_esgoto', 6]], wander: 3, once: 1 },
    { id: 'esg_e4', t: 'enemy', x: 19, y: 28, mon: 'cultista', group: [['cultista', 6], ['acolito', 5]], wander: 2, once: 1 },
    { id: 'esg_e5', t: 'enemy', x: 34, y: 27, mon: 'crocodilo', group: [['crocodilo', 6], ['crocodilo', 7]], wander: 2, once: 1 },
    { id: 'esg_e6', t: 'enemy', x: 43, y: 26, mon: 'gosma_acida', group: [['gosma_acida', 7], ['crocodilo', 6], ['gosma_acida', 6]], wander: 1, once: 1 },
    { id: 'esg_e7', t: 'enemy', x: 36, y: 10, mon: 'cultista', group: [['cultista', 7], ['cultista', 7], ['acolito', 6]], wander: 1, once: 1 },
    // depois que a Mão Cinzenta sai dos esgotos, os ratos voltam
    { id: 'esg_r1', t: 'enemy', x: 8, y: 31, mon: 'rato_esgoto', group: [['rato_esgoto', 6], ['rato_esgoto', 6]], wander: 2, cond: 'flag:vesper_morta' },
    { id: 'esg_r2', t: 'enemy', x: 16, y: 20, mon: 'rato_esgoto', group: [['rato_esgoto', 6], ['rato_esgoto', 7]], wander: 2, cond: 'flag:vesper_morta' },
    { id: 'esg_r3', t: 'enemy', x: 9, y: 6, mon: 'rato_esgoto', group: [['rato_esgoto', 7], ['rato_esgoto', 6], ['gosma_acida', 6]], wander: 2, cond: 'flag:vesper_morta' },
    { id: 'esg_boss', t: 'enemy', x: 38, y: 5, mon: 'vesper', group: [['vesper', 8], ['cultista', 7], ['cultista', 7]], boss: 1, once: 1, flag: 'vesper_morta', script: 'vesper_antes', after: 'vesper_depois', wander: 0 },
    { id: 'esg_bau1', t: 'chest', x: 12, y: 3, loot: [['gen', 6, 'incomum'], ['gold', 60]] },
    { id: 'esg_bau2', t: 'chest', x: 44, y: 33, loot: [['grimorio_vantis', 1], ['eter_maior', 1], ['gold', 80]] },
    { id: 'esg_bau3', t: 'chest', x: 44, y: 9, loot: [['gen', 8, 'raro'], ['pocao_maior', 2]] },
    { id: 'esg_bau4', t: 'chest', x: 16, y: 31, loot: [['adaga_sussurro', 1], ['gold', 90]], lock: 14 },
    { id: 'esg_estrofe', t: 'obj', x: 25, y: 3, art: 'seal', color: '#c0cbdc', solid: 1, script: 'estrofe2' },
    { id: 'esg_trap1', t: 'spikes', x: 21, y: 13, dc: 13, dmg: '2d8' }, { id: 'esg_trap2', t: 'spikes', x: 41, y: 22, dc: 13, dmg: '2d8' }, { id: 'esg_trap3', t: 'spikes', x: 6, y: 13, dc: 13, dmg: '2d8' },
    { id: 'esg_diario', t: 'obj', x: 36, y: 8, art: 'book', script: [['say', '', 'Uma escrivaninha com ordens cifradas. Uma frase escapou da cifra: "A Mão agradece o ouro da Companhia. Drakmor será o próximo."']] },
  ],
};
} // fim do escopo

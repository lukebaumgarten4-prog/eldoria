// =====================================================================
//  ELDORIA · mapas — Região 5: Terras Corrompidas e a Cidadela do Vazio
//  O Último Bastião, o Santuário Afundado (lembranças de Aurelion),
//  a galeria dos cento e doze elmos, os salões de Morvain e o trono.
// =====================================================================
{ // escopo próprio
const V = G.D.NPCLOOK, P = G.D.PEOPLE, interior = G.D.interior;
const W = () => G.S.World;
const person = (id, n, look, mon) => (P[id] = { n, look, mon });
const npc = (id, x, y, o) => Object.assign({ id, t: 'npc', x, y, dir: 0, dlg: id, who: o && o.who ? o.who : id }, o || {});
const foe = (id, x, y, group, o) => Object.assign({ id, t: 'enemy', x, y, mon: group[0][0], group, wander: 2, respawn: 1 }, o || {});
// lembranças: só aparecem durante a cena que as mostra
const memoria = (id, x, y, who, dir) => ({ id, t: 'npc', x, y, dir: dir || 0, who, fantasma: 1, dlg: 'fantasma_mudo', cond: 'flag:__lembranca' });
const R5 = 'Terras Corrompidas';
const DOURADA = { skin: '#f0d2ac', pads: '#feae34', trim: '#fee761', belt: '#c9862e' };

// ---------- gente do Bastião ----------
person('guarda_ub', 'Sentinela do Bastião', V('#3a4466', '#c0cbdc', 'short', { skin: '#e8a77e', beard: '#c0cbdc', pads: '#c9b896', hat: { t: 'helm', c: '#c9b896' }, weapon: 'spear' }));
person('ysolde', 'Comandante Ysolde', V('#e6ecf5', '#e6e0d4', 'short', { skin: '#e8b48a', pads: '#feae34', trim: '#feae34', belt: '#feae34', cape: '#2a4f9a', bottom: '#3a4466', weapon: 'sword' }));
person('odelia', 'Irmã Odelia', V('#f4ecd8', '#c0cbdc', 'bun', { skin: '#c0805a', robe: true, robeColor: '#e6ecf5', trim: '#feae34', hat: { t: 'hood', c: '#e6ecf5' }, weapon: 'mace' }));
person('bento', 'Cozinheiro Bento', V('#f4ecd8', '#8b8398', 'bald', { skin: '#e8a77e', beard: '#c0cbdc', wide: 1, belt: '#a22633', blush: 1 }));
person('gaspar', 'Intendente Gaspar', V('#124e89', '#c0cbdc', 'short', { skin: '#e8b48a', beard: '#c0cbdc', belt: '#feae34', hat: { t: 'cap', c: '#124e89' }, weapon: 'tome' }));
person('tereza', 'Mestra-ferreira Tereza', V('#733e39', '#8b8398', 'ponytail', { skin: '#8a5638', sleeves: 'skin', belt: '#f77622', pads: '#5a6988', weapon: 'hammer' }));
person('iris', 'Dona Íris, da Guilda', V('#68386c', '#e6e0d4', 'long', { skin: '#f6cfa8', trim: '#feae34', hat: { t: 'feather', c: '#68386c' } }));
person('caim', 'Mestre Caim', V('#a22633', '#8b8398', 'topknot', { skin: '#c0805a', beard: '#8b8398', pads: '#8b9bb4', belt: '#feae34', weapon: 'greatsword' }));
person('tome', 'Cabo Tomé', V('#3a4466', '#e6e0d4', 'bald', { skin: '#e8a77e', beard: '#e6e0d4', pads: '#c9b896' }));
person('leoncio', 'Cabo Leôncio', V('#3a4466', '#c0cbdc', 'short', { skin: '#8a5638', pads: '#c9b896' }));
person('davi', 'Recruta Davi', V('#3a4466', '#6b4527', 'spiky', { skin: '#f6cfa8', pads: '#c9b896', hat: { t: 'helm', c: '#c9b896' }, weapon: 'spear', blush: 1 }));
person('zita', 'Zita, Médica de Campo', V('#f4ecd8', '#5e3a28', 'braids', { skin: '#8a5638', trim: '#feae34', belt: '#e43b44', weapon: 'staff' }));
person('mercador', 'Mercador Ambulante', V('#8f563b', '#5e3a28', 'short', { beard: '#5e3a28', hat: { t: 'straw', c: '#2a6fb0' }, cape: '#2a4f9a' }));
person('rei_npc', 'O Rei do Vazio', null, G.D.MON.rei_vazio);
person('aurelion', 'Aurelion', V('#e8d5a9', '#c9a86a', 'long', Object.assign({}, DOURADA, { beard: '#c9a86a', cape: '#f4ecd8', emblem: '#fee761' })));
person('aurelion_j', 'Jovem Aurelion', V('#e8d5a9', '#c9a86a', 'short', Object.assign({}, DOURADA, { weapon: 'sword' })));
person('shen_j', 'O mestre', V('#e8d5a9', '#8b8398', 'topknot', { skin: '#e8b48a', robe: true, robeColor: '#c9862e' }));
person('cavaleira_a', 'Cavaleira da Aurora', V('#e8d5a9', '#a8452a', 'braids', Object.assign({}, DOURADA, { cape: '#2a4f9a' })));
person('cavaleiro_a', 'Cavaleiro da Aurora', V('#e8d5a9', '#3a2a22', 'short', Object.assign({}, DOURADA, { beard: '#3a2a22', hat: { t: 'helm', c: '#feae34' } })));
person('eco', 'Eco de Aurelion', G.D.MON.eco_aurelion.look);
['nyx', 'ezren'].forEach((id) => (P[id] = { n: G.D.COMPS[id].n, look: null }));

// =================== TERRAS CORROMPIDAS ===================
G.D.MAPS.terras_corrompidas = {
  id: 'terras_corrompidas', name: 'Terras Corrompidas', region: R5, biome: 'corrupt', nat: 'cgrass', wall: 'castle', cliff: 'void', floor: 'cobble', music: 'corrompido', discXP: 420, lvl: [16, 18], bdef: 'castle',
  tint: () => (G.st && G.st.flags.jogo_zerado ? 'rgba(255,214,140,0.07)' : 'rgba(80,20,110,0.13)'),
  legend: { 'Ω': ['ash', 'ruin'], 'β': ['cobble', 'brazier'], 'χ': ['ash', 'crystal'], 'ε': ['ash', 'elmo'], 'η': ['cobble', 'banner'], 'π': ['stone', 'pillar'], 'ϖ': ['stone', 'pillar_b'], 'ν': ['ash', 'voidcrack'], 'α': ['ash', null], 'ς': ['cobble', 'statue'], 'δ': ['ash', 'deadtree'] },
  gen: {
    seed: 61, w: 80, h: 60, trees: ['ctree', 'ctree', 'deadtree', 'crystal', 'ctree', 'boulder'], density: 0.33, scale: 0.13, water: 'voidpool',
    ponds: [[14, 13, 5, 3], [66, 14, 5, 3], [63, 50, 6, 3], [24, 37, 3, 2]],
    rivers: [{ w: 3, pts: [[0, 45], [16, 47], [30, 46], [52, 45], [66, 41], [79, 43]] }],
    patches: [{ g: 'ash', scale: 0.1, th: 0.58, seed: 7 }],
    border: 3, borderObj: ['cliff'],
    stamps: [
      // o Bastião visto de fora: muralha, telhados e o portão
      { x: 28, y: 18, rows: ['########################', '########################', '##RRRRRR........RRRRRR##', '##RRRRRR...==...RRRRRR##', '##WWWWWW...==...WWWWWW##', '##.........==.........##', '##########====##########', '##########====##########', '?βη?######====######?ηβ?', '????????β.====.β????????'] },
      // a Cidadela
      { x: 24, y: 0, rows: ['^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^====^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^====^^^^^^^^^^^^^^', '??χ??ς===β========β===ς??χ??????', '?????===================????????', '?????????==========?????????????'] },
      // entrada do Santuário
      { x: 65, y: 23, rows: ['??^^^^^^^^??', '??^^^^^^^^??', '??^^^^^^^^??', '??^^^++^^^??', '?π+++++++π+?', '?+++++++++++', '?ϖ+++++++π+?', '????++++????'] },
      // acampamento da seita
      { x: 6, y: 25, rows: ['?H...H???', '.........', '..Z......', '.........', '?x..r..??'] },
      // trincheira velha
      { x: 12, y: 51, rows: ['f.f.fff.f.', '..........', '.g.g.H.x..', '..........'] },
      // a árvore dos elmos
      { x: 55, y: 31, rows: ['αααεα', 'εαδαα', 'αααεα', 'ααααα'] },
    ],
    paths: [
      [[39, 59], [39, 50], [37, 44], [39, 36], [39, 28]],
      [[39, 31], [26, 31], [23, 22], [30, 13], [39, 9]], [[39, 31], [54, 30], [66, 29], [70, 28]], [[54, 30], [57, 19], [48, 12], [40, 9]],
      [[25, 29], [14, 28]], [[38, 48], [26, 52], [21, 53]],
    ],
    pathW: 2, path: 'cobble',
    clear: [[39, 56, 4], [39, 30, 3], [6, 8, 2], [73, 7, 2], [57, 54, 2], [5, 38, 2], [70, 36, 2], [68, 10, 2], [48, 38, 2]],
    deco: { rock: 0.02, bones: 0.012, skull: 0.004, voidcrack: 0.008, tallgrass: 0.05, flower: 0.01 },
  },
  ents: [
    { t: 'warp', x: 38, y: 59, w: 4, to: 'bosque_selo', tx: 18, ty: 1, dir: 0 },
    { t: 'warp', x: 38, y: 26, w: 4, to: 'ultimo_bastiao', tx: 26, ty: 42, dir: 3, door: 1, art: 'arco', cor: '#c9b896' },
    { t: 'warp', x: 38, y: 4, w: 4, to: 'cidadela1', tx: 26, ty: 47, dir: 3, door: 1, art: 'arco', cor: '#5e3a80' },
    { t: 'warp', x: 70, y: 26, w: 2, to: 'santuario', tx: 27, ty: 49, dir: 3, door: 1, art: 'arco', cor: '#c9b896' },
    { id: 'tc_nevoa', t: 'obj', x: 38, y: 5, w: 4, art: 'nevoa', cond: '!flag:nevoa_aberta', script: 'nevoa_cidadela' },
    { t: 'save', x: 43, y: 30, art: 'statue' }, { t: 'save', x: 46, y: 8, art: 'statue' },
    { id: 'tc_chegada1', t: 'trigger', x: 38, y: 54, w: 4, cond: '!flag:tc_chegada', script: 'tc_chegada' },
    { t: 'sign', x: 42, y: 52, text: 'Marco da Ordem da Aurora: "ÚLTIMO BASTIÃO, uma légua ao norte." E, embaixo, com outra letra: "Se você está lendo isto, corra até lá."' },
    { t: 'sign', x: 42, y: 34, text: 'Marco da Ordem da Aurora. Norte: Bastião. Leste: Santuário Afundado. Atrás do Bastião: a Cidadela. (alguém desenhou uma carinha triste)' },
    { t: 'sign', x: 57, y: 35, text: '"Um elmo para cada patrulha que não voltou. Não leve nenhum. Eles ainda estão de serviço."' },
    npc('tc_mercador', 46, 33, { who: 'mercador', dlg: 'mercador_norte', dir: 1 }),
    npc('ezren_preso', 9, 26, { who: 'ezren', lookFrom: 'ezren', dlg: 'ezren_preso', cond: '!flag:ezren_livre', dir: 0 }),
    { id: 'tc_jaula', t: 'obj', x: 9, y: 26, art: 'jaula', cond: '!flag:ezren_livre', script: 'ezren_preso' },
    { id: 'tc_camp', t: 'enemy', x: 11, y: 28, mon: 'inquisidor', group: [['inquisidor', 16], ['cultista', 15], ['cultista', 15]], once: 1, flag: 'camp_vencido', script: 'ezren_antes', after: 'ezren_depois', wander: 0 },
    { id: 'tc_corpo', t: 'obj', x: 18, y: 54, art: 'corpo', look: V('#3a4466', '#8b8398', 'short', { skin: '#c0cbdc', beard: '#8b8398', pads: '#c9b896' }), solid: 1, script: 'carta_trincheira' },
    foe('tc_e1', 34, 49, [['cao_vazio', 16], ['cao_vazio', 16]], { wander: 3 }),
    foe('tc_e2', 20, 42, [['cao_vazio', 16], ['cao_vazio', 16], ['cao_vazio', 15]], { wander: 3 }),
    foe('tc_e3', 49, 49, [['sombra_faminta', 16], ['sombra_faminta', 16], ['espectro', 15]], { wander: 3 }),
    foe('tc_e4', 15, 53, [['espectro', 15], ['espectro', 15], ['espectro', 15]], { wander: 1 }),
    foe('tc_e5', 60, 39, [['abominacao', 16]], { wander: 2 }),
    foe('tc_e6', 60, 25, [['olho_abissal', 16], ['olho_abissal', 16]], { wander: 3 }),
    foe('tc_e7', 26, 15, [['cavaleiro_corrompido', 16], ['cavaleiro_corrompido', 16]], { wander: 2 }),
    foe('tc_e8', 20, 24, [['sombra_faminta', 16], ['sombra_faminta', 16], ['sombra_faminta', 16]], { wander: 3 }),
    foe('tc_e9', 52, 14, [['cao_vazio', 17], ['cao_vazio', 17], ['cavaleiro_corrompido', 16]], { wander: 3 }),
    foe('tc_e10', 10, 19, [['olho_abissal', 17], ['inquisidor', 16]], { wander: 2 }),
    { id: 'tc_devorador', t: 'enemy', x: 69, y: 9, mon: 'devorador', group: [['devorador', 17]], once: 1, flag: 'devorador_morto', script: 'devorador_antes', after: 'devorador_depois', wander: 1 },
    { id: 'tc_bau1', t: 'chest', x: 6, y: 7, loot: [['gen', 16, 'raro'], ['pocao_superior', 2]] },
    { id: 'tc_bau2', t: 'chest', x: 73, y: 6, loot: [['gen', 17, 'epico'], ['gema', 3]], lock: 17 },
    { id: 'tc_bau3', t: 'chest', x: 57, y: 55, loot: [['gen', 16, 'raro'], ['eter_maior', 2], ['gold', 320]] },
    { id: 'tc_bau4', t: 'chest', x: 13, y: 26, loot: [['pocao_suprema', 1], ['gold', 260]] },
    { id: 'tc_bau5', t: 'chest', x: 5, y: 38, loot: [['gen', 16, 'raro'], ['fenix', 1]] },
    { id: 'tc_bau6', t: 'chest', x: 48, y: 37, loot: [['elixir', 1], ['mithril', 2]] },
  ],
};

// =================== O ÚLTIMO BASTIÃO ===================
G.D.MAPS.ultimo_bastiao = {
  id: 'ultimo_bastiao', name: 'O Último Bastião', region: R5, biome: 'village', bbiome: 'corrupt', nat: 'dirt', wall: 'castle', floor: 'cobble', music: 'montanha', town: true, safe: true, herda: 1, discXP: 220, bdef: 'stone',
  tint: () => (G.st && G.st.flags.jogo_zerado ? 'rgba(255,214,140,0.06)' : 'rgba(60,30,90,0.10)'),
  legend: { 'β': [null, 'brazier'], 'η': [null, 'banner'], 'Σ': [null, 'statue'], 'γ': ['grass', null], 'φ': ['grass', 'flower'], 'τ': ['grass', 'tree'], 'κ': [null, 'cart'], 'ο': ['cobble', 'chair'], 'α': ['ash', null], 'σ': ['ash', 'tallgrass'] },
  start: [27, 41, 3], travel: [27, 34, 0],
  ascii: () => {
    const p = W().Painter(56, 46, '#');
    p.rect(4, 5, 48, 37, ':'); p.rect(26, 42, 4, 4, '=');
    p.rect(4, 5, 3, 2, '#').rect(49, 5, 3, 2, '#').rect(4, 39, 2, 3, '#').rect(50, 39, 2, 3, '#');
    p.rect(26, 11, 4, 32, '='); p.rect(18, 19, 20, 10, '=');                      // avenida e praça do sino
    p.house('qg', 20, 3, 16, 5, 7, 'castle', 2); p.house('capela', 7, 7, 10, 4, 4, 'temple', 1); p.house('cantina', 39, 7, 11, 4, 5, 'red', 1);
    p.house('torre', 7, 16, 6, 5, 2, 'dark', 1); p.house('forja', 41, 16, 9, 3, 4, 'stone', 1); p.house('intend', 41, 24, 9, 3, 4, 'blue', 1); p.house('dormit', 6, 26, 12, 4, 6, 'stone', 1);
    p.line(11, 12, 11, 14, '=').line(11, 14, 26, 14, '=', 2).line(44, 12, 44, 14, '=').line(30, 14, 44, 14, '=', 2);
    p.line(9, 22, 9, 24, '=').line(9, 24, 18, 24, '=').line(45, 20, 45, 22, '=').line(38, 22, 45, 22, '=').line(45, 28, 45, 30, '=').line(30, 30, 45, 30, '=', 2).line(12, 31, 12, 33, '=').line(12, 33, 26, 33, '=', 2);
    p.scatter(4, 5, 48, 37, 'D', 0.012, 67, ':').scatter(4, 5, 48, 37, 'o', 0.05, 41, ':');
    for (let y = 5; y < 42; y++) for (let x = 4; x < 52; x++) if (p.get(x, y) === ':' && fbm(x * 0.17, y * 0.17, 91) > 0.55) p.set(x, y, hash2(x, y, 31) < 0.16 ? 'σ' : 'α');
    // memorial no centro da praça
    p.set(27, 23, 'Σ').set(28, 23, 'Σ').set(24, 21, 'β').set(31, 21, 'β').set(24, 26, 'β').set(31, 26, 'β');
    // horta: a única coisa verde
    p.rect(7, 35, 12, 5, 'γ').rect(8, 36, 10, 3, 'X').set(8, 36, 'φ').set(17, 38, 'φ').set(11, 37, 'φ').set(14, 36, 'φ').set(7, 35, 'τ').set(18, 39, 'τ').set(13, 38, 'φ'); p.set(6, 35, 'w');
    // campo de treino
    p.set(35, 34, 'K').set(38, 34, 'K').set(41, 34, 'K').set(33, 33, '<').set(44, 33, '<'); p.frame(32, 33, 14, 7, 'f'); p.set(32, 35, ':').set(32, 36, ':').set(33, 34, '<').set(44, 34, '<');
    // estandartes, lampiões, bancos, caixotes
    for (const [x, y] of [[21, 11], [34, 11], [25, 40], [30, 40]]) p.set(x, y, 'η');
    for (const [x, y] of [[19, 19], [36, 19], [19, 28], [36, 28], [25, 16], [30, 16], [25, 36], [30, 36]]) p.set(x, y, 'L');
    for (const [x, y] of [[22, 20], [33, 20], [22, 28], [33, 28]]) p.set(x, y, 'e');
    p.set(21, 25, 'z').set(20, 25, 'ο').set(22, 25, 'ο');
    for (const [x, y] of [[50, 13], [50, 14], [49, 13], [40, 20], [40, 27], [50, 31], [20, 31], [19, 31]]) p.set(x, y, 'x'); for (const [x, y] of [[38, 12], [5, 14], [5, 25], [51, 27], [51, 20]]) p.set(x, y, 'r'); p.set(48, 32, 'κ').set(5, 13, 'h').set(51, 36, 'O').set(47, 38, 'O');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 26, y: 45, w: 4, to: 'terras_corrompidas', tx: 38, ty: 28, dir: 0 },
    { t: 'warp', x: 27, y: 9, to: 'ub_quartel', tx: 8, ty: 11, dir: 3, door: 1 },
    { t: 'warp', x: 11, y: 11, to: 'ub_capela', tx: 6, ty: 9, dir: 3, door: 1 },
    { t: 'warp', x: 44, y: 11, to: 'ub_cantina', tx: 7, ty: 9, dir: 3, door: 1 },
    { t: 'warp', x: 9, y: 21, to: 'ub_torre', tx: 4, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 45, y: 19, to: 'ub_forja_i', tx: 6, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 45, y: 27, to: 'ub_intend', tx: 6, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 12, y: 30, to: 'ub_dormitorio', tx: 7, ty: 8, dir: 3, door: 1 },
    { t: 'board', x: 35, y: 24, town: 'ultimo_bastiao' },
    { t: 'sign', x: 30, y: 38, text: 'O ÚLTIMO BASTIÃO, fundado há quinhentos anos. Visitas: aos domingos. (o "aos domingos" foi riscado e trocado por "por favor")' },
    { id: 'ub_muro', t: 'obj', x: 27, y: 24, art: 'none', script: 'muro_nomes', solid: 1 }, { id: 'ub_muro2', t: 'obj', x: 28, y: 24, art: 'none', script: 'muro_nomes', solid: 1 },
    { id: 'ub_chegada1', t: 'trigger', x: 26, y: 40, w: 4, cond: '!flag:ub_chegada', script: 'ub_chegada' },
    npc('guarda_ub2', 24, 41, { who: 'guarda_ub', dlg: 'guarda_ub', dir: 2 }), npc('guarda_ub3', 31, 41, { who: 'guarda_ub', dlg: 'guarda_ub', dir: 1 }),
    npc('davi', 23, 36, { wander: 1 }), npc('tome', 20, 24, { dir: 0, cond: ['!flag:bastiao_marcha', '!qdone:mq5'] }), npc('leoncio', 22, 24, { dir: 0, cond: '!flag:bastiao_marcha' }),
    npc('tome_fim', 20, 24, { who: 'tome', dlg: 'tome', dir: 0, cond: ['qdone:mq5', '!flag:tome_sabe'] }),
    npc('iris', 34, 23, { dir: 0 }), npc('caim', 38, 36, { dir: 0 }),
    npc('ub_kael', 29, 25, { who: 'kael_npc', dlg: 'kael_livre', cond: ['qdone:mq5', 'flag:kael_redimido', '!flag:final_kael'], dir: 3 }),
    { id: 'ub_horta', t: 'obj', x: 12, y: 37, art: 'none', script: [['say', '', 'Nabos, camomila e uma fileira de flores do campo. A plaquinha diz: "Regar todo dia. Lembrar que ainda existe verde."']] },
    { id: 'ub_bau1', t: 'chest', x: 50, y: 34, loot: [['agua_benta', 3], ['pocao_superior', 2]] },
  ],
};
const DENTRO = { region: R5, music: 'montanha', wall: 'castle', floorG: 'stone', fl: '+' };
interior(Object.assign({}, DENTRO, { id: 'ub_quartel', name: 'Quartel do Bastião', w: 17, h: 13, ex: 8, to: ['ultimo_bastiao', 27, 10], legend: { 'μ': ['carpet', null], 'β': ['stone', 'brazier'] },
  paint: (p) => { p.rect(7, 4, 3, 8, 'μ').set(5, 2, 'N').set(11, 2, 'N').rect(6, 4, 5, 1, 'z').set(1, 2, 'i').set(2, 2, 'i').set(14, 2, '<').set(15, 2, '<').set(3, 3, 'β').set(13, 3, 'β').set(1, 7, 'S').set(15, 7, 'S').set(1, 11, 'I').set(15, 11, 'I').set(4, 8, 'e').set(12, 8, 'e'); },
  ents: [npc('ysolde', 8, 3, { dir: 0, cond: '!flag:bastiao_marcha' }), npc('ysolde_volta', 8, 3, { who: 'ysolde', dlg: 'ysolde', dir: 0, cond: ['flag:bastiao_marcha', 'qdone:mq5'] }), { id: 'qg_mapa', t: 'obj', x: 7, y: 4, art: 'none', keepObj: 1, solid: 1, script: [['say', '', 'Um mapa das Terras Corrompidas com cento e doze alfinetes dourados fincados num ponto só: a Cidadela.']] },
    { id: 'qg_livro', t: 'obj', x: 13, y: 10, art: 'book', script: 'livro_ordem' }] }));
interior(Object.assign({}, DENTRO, { id: 'ub_capela', name: 'Capela do Último Voto', w: 13, h: 11, ex: 6, to: ['ultimo_bastiao', 11, 12], music: 'vila', floorG: 'marble', fl: ']', legend: { 'μ': ['carpet', null] },
  paint: (p) => { p.rect(5, 3, 3, 7, 'μ').set(6, 2, 'a').set(4, 2, '!').set(8, 2, '!').set(1, 2, 'I').set(11, 2, 'I'); for (const y of [5, 7]) p.rect(2, y, 2, 1, 'e').rect(9, y, 2, 1, 'e'); p.set(11, 9, 'U').set(1, 9, 'p'); },
  ents: [npc('odelia', 8, 3, { dir: 0 }), npc('ub_zita', 3, 9, { who: 'zita', dlg: 'medica_ub', dir: 2, cond: ['!flag:bastiao_marcha'] }), npc('ub_zita2', 3, 9, { who: 'zita', dlg: 'medica_ub', dir: 2, cond: ['flag:bastiao_marcha', 'qdone:mq5'] })] }));
interior(Object.assign({}, DENTRO, { id: 'ub_cantina', name: 'Cantina do Nabo Fiel', w: 15, h: 11, ex: 7, to: ['ultimo_bastiao', 44, 12], music: 'vila', wall: 'wood', floorG: 'wood', fl: '_', legend: { 'β': ['wood', 'brazier'] },
  paint: (p) => { p.rect(2, 3, 5, 1, 'n').set(1, 2, 'c').set(2, 2, 'c').set(6, 2, 'r').set(7, 2, 'r').rect(9, 5, 3, 1, 'z').rect(9, 8, 3, 1, 'z').set(3, 7, 'z').set(2, 7, '(').set(4, 7, '(').set(9, 4, '(').set(11, 4, '(').set(9, 9, '(').set(13, 2, 'U').set(13, 4, 'U').set(1, 9, 'β').set(13, 9, 'r'); },
  ents: [npc('bento', 4, 2, { dir: 0 }), npc('ub_ezren', 10, 4, { who: 'ezren', lookFrom: 'ezren', dlg: 'ezren', cond: ['flag:ezren_livre', '!comp:ezren'], dir: 0 }), npc('veterana_ub', 10, 9, { who: 'guarda_ub', name: 'Sargento Alba', dlg: 'veterana_ub', dir: 3, look: V('#3a4466', '#e6e0d4', 'braids', { skin: '#f6cfa8', pads: '#c9b896' }) })] }));
interior(Object.assign({}, DENTRO, { id: 'ub_torre', name: 'Torre da Prisioneira', w: 9, h: 9, ex: 4, to: ['ultimo_bastiao', 9, 22], tint: 'rgba(110,50,160,0.12)',
  paint: (p) => { p.set(1, 2, 'U').set(7, 2, '$').set(6, 2, '$').set(2, 2, '!').set(7, 5, 'z').set(1, 7, 'x'); },
  ents: [npc('nyx', 4, 3, { lookFrom: 'nyx', cond: '!comp:nyx', dir: 0 })] }));
interior(Object.assign({}, DENTRO, { id: 'ub_forja_i', name: 'Forja do Bastião', w: 13, h: 9, ex: 6, to: ['ultimo_bastiao', 45, 20], tint: 'rgba(220,90,20,0.10)',
  paint: (p) => { p.set(1, 2, 'k').set(2, 2, 'k').set(4, 3, 'A').set(9, 2, '<').set(10, 2, '<').set(11, 2, '<').rect(4, 4, 5, 1, 'n').set(11, 7, 'x').set(11, 6, 'x').set(1, 7, 'r'); },
  ents: [npc('tereza', 6, 3, { dir: 0 })] }));
interior(Object.assign({}, DENTRO, { id: 'ub_intend', name: 'Intendência', w: 13, h: 9, ex: 6, to: ['ultimo_bastiao', 45, 28],
  paint: (p) => { p.set(1, 2, 'i').set(2, 2, 'i').set(3, 2, 'i').set(9, 2, 'i').set(10, 2, 'i').set(11, 2, 'i').rect(4, 4, 5, 1, 'n').set(1, 5, 'x').set(1, 6, 'x').set(1, 7, 'x').set(11, 6, 'r').set(11, 7, 'r'); },
  ents: [npc('gaspar', 6, 3, { dir: 0 })] }));
interior(Object.assign({}, DENTRO, { id: 'ub_dormitorio', name: 'Dormitório', w: 15, h: 10, ex: 7, to: ['ultimo_bastiao', 12, 31],
  paint: (p) => { for (const x of [1, 3, 5, 9, 11, 13]) p.set(x, 2, 'U'); for (const x of [1, 3, 11, 13]) p.set(x, 5, 'U'); p.set(7, 2, 't').rect(6, 4, 3, 4, ')').set(13, 8, 'p').set(1, 8, 'x'); },
  ents: [{ id: 'ud_kael', t: 'obj', x: 13, y: 2, art: 'none', keepObj: 1, solid: 1, script: 'cama_kael' }, { id: 'ud_bau', t: 'chest', x: 2, y: 8, loot: [['tonico', 2], ['racao', 5], ['gold', 40]] }] }));

// =================== SANTUÁRIO AFUNDADO ===================
G.D.MAPS.santuario = {
  id: 'santuario', name: 'Santuário Afundado', region: R5, biome: 'ruins', bbiome: 'void', nat: 'stone', wall: 'ruins', floor: 'stone', herda: 1, dark: 0.5, music: 'masmorra', discXP: 420, lvl: [16, 17], tint: 'rgba(40,70,150,0.12)',
  legend: { 'π': [null, 'pillar'], 'ϖ': [null, 'pillar_b'], 'β': [null, 'brazier'], 'Ω': [null, 'ruin'], 'ν': [null, 'voidcrack'], 'λ': [null, 'lcrystal'], 'μ': ['marble', null], 'ς': [null, 'statue'], 'ω': ['voidpool', null], 'ρ': ['rune', null], 'θ': [null, 'table'] },
  ascii: () => {
    const p = W().Painter(56, 53, '#'); const sala = (x, y, w, h, c) => p.rect(x, y, w, h, c || '+');
    sala(21, 40, 14, 9); sala(27, 49, 2, 3); sala(26, 36, 4, 4);                      // vestíbulo e corredor
    sala(16, 24, 24, 12); sala(12, 28, 4, 4); sala(3, 23, 9, 13); sala(40, 28, 4, 4); sala(44, 23, 9, 13); // nave e as duas alas
    sala(26, 21, 4, 3); sala(14, 12, 28, 9, 'μ');                                     // passagem e salão das runas
    sala(10, 15, 4, 3); sala(3, 11, 7, 10); sala(42, 15, 4, 3); sala(46, 11, 7, 10);  // terceira lembrança e a cripta lateral
    sala(26, 10, 4, 2); sala(19, 3, 18, 7, 'μ');                                      // câmara do Eco
    // água da memória
    p.rect(18, 30, 4, 4, '~').rect(34, 30, 4, 4, '~').rect(18, 26, 2, 2, '~').rect(36, 26, 2, 2, '~').rect(22, 42, 2, 5, '~').rect(32, 42, 2, 5, '~').rect(4, 33, 3, 2, '~').rect(49, 33, 3, 2, '~').rect(20, 16, 3, 3, '~').rect(33, 16, 3, 3, '~');
    p.rect(47, 13, 2, 2, 'ω').rect(50, 18, 2, 2, 'ω').set(8, 24, 'ω').set(47, 24, 'ω');
    for (const [x, y] of [[17, 24], [38, 24], [17, 35], [38, 35], [23, 28], [32, 28], [23, 33], [32, 33], [21, 40], [34, 40], [21, 48], [34, 48], [14, 12], [41, 12], [14, 20], [41, 20]]) p.set(x, y, 'π');
    for (const [x, y] of [[25, 38], [30, 38], [24, 24], [31, 24], [25, 13], [30, 13], [22, 4], [33, 4]]) p.set(x, y, 'β');
    for (const [x, y] of [[3, 23], [11, 35], [44, 35], [52, 23], [3, 11], [9, 20], [46, 20], [52, 11]]) p.set(x, y, 'λ');
    for (const [x, y] of [[20, 5], [35, 5], [20, 8], [35, 8]]) p.set(x, y, 'ς'); for (const [x, y] of [[29, 45], [10, 33], [45, 26], [24, 30], [48, 17]]) p.set(x, y, 'ν'); for (const [x, y] of [[5, 26], [31, 47], [50, 27], [16, 29], [40, 13], [6, 19]]) p.set(x, y, 'Ω');
    p.rect(24, 5, 8, 4, 'ρ'); p.rect(25, 6, 6, 2, 'μ');
    p.rect(47, 28, 3, 2, 'θ');                                                        // a mesa redonda
    p.set(6, 30, 'e').set(4, 15, 'J').set(5, 15, 'J');
    return p.rows();
  },
  start: [27, 49, 3],
  ents: [
    { t: 'warp', x: 27, y: 51, w: 2, to: 'terras_corrompidas', tx: 70, ty: 28, dir: 0, door: 1 },
    { t: 'save', x: 25, y: 46, art: 'statue' },
    { id: 'sa_chegada1', t: 'trigger', x: 26, y: 43, w: 4, cond: '!flag:sa_chegada', script: 'sa_chegada' },
    { t: 'sign', x: 30, y: 41, text: '"Aqui a Ordem guardou o que não podia esquecer." E, riscado embaixo: "E depois esqueceu onde guardou."' },
    // três lembranças
    { id: 'sa_l1', t: 'obj', x: 7, y: 27, art: 'glow', color: '#fee761', solid: 1, script: 'lembranca1' }, memoria('sa_m1a', 5, 29, 'shen_j', 2), memoria('sa_m1b', 8, 29, 'aurelion_j', 1),
    { id: 'sa_l2', t: 'obj', x: 48, y: 26, art: 'glow', color: '#fee761', solid: 1, script: 'lembranca2' }, memoria('sa_m2a', 46, 28, 'cavaleira_a', 2), memoria('sa_m2b', 50, 29, 'cavaleiro_a', 1), memoria('sa_m2c', 48, 30, 'aurelion_j', 3),
    { id: 'sa_l3', t: 'obj', x: 7, y: 14, art: 'glow', color: '#fee761', solid: 1, script: 'lembranca3' }, memoria('sa_m3a', 6, 15, 'cavaleira_a', 1), memoria('sa_m3b', 5, 14, 'aurelion_j', 0),
    { id: 'sa_porta1', t: 'gate', x: 26, y: 22, w: 4, flagAll: ['sa_m1', 'sa_m2'], hint: 'Uma porta de luz endurecida. Gravado no arco: "Só passa quem lembra." Dos dois lados da nave vem um brilho dourado.' },
    // runas: na ordem em que ele largou as coisas
    { id: 'sa_r_espada', t: 'obj', x: 17, y: 14, art: 'runa', glifo: 0, color: '#fee761', acende: 'sa_rt_espada', solid: 1, script: 'runa_espada' },
    { id: 'sa_r_lua', t: 'obj', x: 38, y: 14, art: 'runa', glifo: 3, color: '#fee761', acende: 'sa_rt_lua', solid: 1, script: 'runa_lua' },
    { id: 'sa_r_nome', t: 'obj', x: 18, y: 19, art: 'runa', glifo: 6, color: '#fee761', acende: 'sa_rt_nome', solid: 1, script: 'runa_nome' },
    { id: 'sa_r_coroa', t: 'obj', x: 37, y: 19, art: 'runa', glifo: 7, color: '#fee761', acende: 'sa_rt_coroa', solid: 1, script: 'runa_coroa' },
    { id: 'sa_porta2', t: 'gate', x: 26, y: 11, w: 4, flag: 'sa_porta', hint: 'Uma porta sem fechadura. Quatro runas esperam no salão, e uma frase no batente: "Deixe as coisas na ordem em que ele as deixou."' },
    { id: 'sa_eco', t: 'enemy', x: 27, y: 6, mon: 'eco_aurelion', group: [['eco_aurelion', 17]], boss: 1, once: 1, flag: 'eco_morto', cond: '!flag:eco_ok', script: 'eco_antes', after: 'eco_depois', wander: 0, fantasma: 1 },
    foe('sa_e1', 27, 32, [['espectro', 15], ['espectro', 15], ['sombra_faminta', 16]], { wander: 2, once: 1 }),
    foe('sa_e2', 9, 31, [['sombra_faminta', 16], ['sombra_faminta', 16]], { wander: 1, once: 1 }),
    foe('sa_e3', 46, 32, [['cavaleiro_corrompido', 16], ['espectro', 15]], { wander: 1, once: 1 }),
    foe('sa_e4', 28, 17, [['olho_abissal', 16], ['sombra_faminta', 16]], { wander: 2, once: 1 }),
    foe('sa_e5', 49, 16, [['cavaleiro_corrompido', 17], ['cavaleiro_corrompido', 16]], { wander: 1, once: 1 }),
    { id: 'sa_bau1', t: 'chest', x: 51, y: 13, loot: [['gen', 17, 'epico'], ['pocao_suprema', 1]] },
    { id: 'sa_bau2', t: 'chest', x: 4, y: 31, loot: [['gen', 16, 'raro'], ['eter_maior', 2]] },
    { id: 'sa_bau3', t: 'chest', x: 51, y: 31, loot: [['gen', 16, 'raro'], ['gold', 380]] },
    { id: 'sa_bau4', t: 'chest', x: 28, y: 4, loot: [['placas_guardiao', 1], ['gold', 500]], cond: 'flag:eco_ok' },
    { id: 'sa_trap1', t: 'spikes', x: 28, y: 37, dc: 16, dmg: '5d8' }, { id: 'sa_trap2', t: 'spikes', x: 13, y: 29, dc: 16, dmg: '5d8' }, { id: 'sa_trap3', t: 'spikes', x: 43, y: 16, dc: 16, dmg: '5d8' },
  ],
};

// =================== CIDADELA · A GALERIA DOS CENTO E DOZE ===================
G.D.MAPS.cidadela1 = {
  id: 'cidadela1', name: 'Cidadela do Vazio', region: R5, biome: 'void', bbiome: 'void', nat: 'obsidian', wall: 'void', floor: 'obsidian', herda: 1, dark: 0.5, music: 'corrompido', discXP: 450, lvl: [17, 18],
  legend: { 'μ': ['carpet', null], 'β': [null, 'brazier'], 'ε': [null, 'elmo'], 'χ': [null, 'crystal'], 'π': [null, 'pillar_b'], 'ς': [null, 'statue'], 'ν': [null, 'voidcrack'], 'ω': ['voidpool', null], 'η': [null, 'banner'], 'θ': ['obsidian', null], 'ρ': ['rune', null] },
  ascii: () => {
    const p = W().Painter(56, 52, '#'); const sala = (x, y, w, h, c) => p.rect(x, y, w, h, c || 'θ');
    sala(19, 42, 18, 7); sala(26, 49, 4, 2);                 // vestíbulo
    sala(22, 24, 12, 18);                                    // galeria
    sala(5, 15, 46, 7); sala(26, 22, 4, 2);                  // transepto
    sala(9, 22, 3, 3); sala(4, 25, 14, 15);                  // ala oeste
    sala(44, 22, 3, 3); sala(38, 25, 14, 15);                // ala leste
    sala(26, 13, 4, 2); sala(17, 3, 22, 10);                 // salão de Kael
    p.rugas('θ', 71, 0.22, [[28, 13, 3], [28, 23, 3], [28, 50, 3], [10, 23, 3], [45, 23, 3], [27, 2, 5]]);
    // cento e doze elmos: quatro colunas de cada lado, catorze fileiras
    for (let y = 26; y < 40; y++) for (const x of [22, 23, 24, 25, 30, 31, 32, 33]) p.set(x, y, 'ε');
    p.rect(27, 4, 2, 45, 'μ'); p.rect(27, 13, 2, 2, 'μ');
    for (const [x, y] of [[20, 43], [35, 43], [20, 47], [35, 47], [6, 16], [49, 16], [6, 20], [49, 20], [18, 16], [37, 16], [18, 20], [37, 20], [18, 4], [37, 4], [18, 11], [37, 11]]) p.set(x, y, 'π');
    for (const [x, y] of [[25, 24], [30, 24], [25, 41], [30, 41], [24, 5], [31, 5], [12, 17], [43, 17]]) p.set(x, y, 'β');
    for (const [x, y] of [[5, 26], [16, 38], [5, 38], [39, 26], [50, 38], [50, 26], [21, 11], [34, 11]]) p.set(x, y, 'χ');
    for (const [x, y] of [[9, 31], [14, 28], [24, 18], [33, 17], [44, 33], [22, 46], [33, 45]]) p.set(x, y, 'ν');
    p.rect(8, 34, 4, 3, 'ω'); p.set(21, 3, 'η').set(34, 3, 'η').set(24, 42, 'η').set(31, 42, 'η');
    return p.rows();
  },
  start: [27, 47, 3],
  ents: [
    { t: 'warp', x: 26, y: 50, w: 4, to: 'terras_corrompidas', tx: 38, ty: 6, dir: 0, door: 1 },
    { t: 'warp', x: 27, y: 3, w: 2, to: 'cidadela2', tx: 29, ty: 45, dir: 3, door: 1, art: 'arco', cor: '#5e3a80', cond: 'q:mq5>=5', lockMsg: 'Kael está diante da escada. Ninguém passa por ele sem falar com ele.' },
    { t: 'save', x: 23, y: 44, art: 'statue' },
    { id: 'ci_chegada1', t: 'trigger', x: 26, y: 46, w: 4, cond: '!flag:ci_chegada', script: 'ci_chegada' },
    { id: 'ci_galeria1', t: 'trigger', x: 26, y: 37, w: 4, cond: '!flag:ci_galeria', script: 'ci_galeria' },
    npc('ci_ysolde', 31, 44, { who: 'ysolde', dlg: 'ysolde_cidadela', cond: ['flag:bastiao_marcha', '!qdone:mq5'], dir: 1 }),
    npc('ci_tome', 21, 45, { who: 'tome', dlg: 'tome_cidadela', cond: ['flag:bastiao_marcha', '!qdone:mq5'], dir: 2 }), npc('ci_leoncio', 34, 45, { who: 'leoncio', dlg: 'leoncio_cidadela', cond: ['flag:bastiao_marcha', '!qdone:mq5'], dir: 1 }),
    npc('ci_medica', 32, 47, { who: 'zita', dlg: 'medica_ub', cond: ['flag:bastiao_marcha', '!qdone:mq5'], dir: 1 }),
    { id: 'ci_porta', t: 'gate', x: 26, y: 14, w: 4, flagAll: ['ci_al1', 'ci_al2'], hint: 'Um portão negro com a mão aberta em relevo. Duas correntes somem nas paredes: uma para a ala oeste, outra para a ala leste.' },
    { id: 'ci_alav1', t: 'lever', x: 10, y: 39, flag: 'ci_al1' }, { id: 'ci_alav2', t: 'lever', x: 45, y: 27, flag: 'ci_al2' },
    // ala leste: placas e blocos abrem a jaula da alavanca
    { id: 'ci_grade', t: 'gate', x: 44, y: 28, w: 3, flagAll: ['ci_p1', 'ci_p2'], hint: 'Uma grade baixa protege a alavanca. Ela está presa a duas placas de peso no fundo do salão.' },
    { id: 'ci_g1', t: 'gate', x: 43, y: 27, w: 1, flagAll: ['ci_p1', 'ci_p2'], hint: 'A grade continua por aqui.' }, { id: 'ci_g2', t: 'gate', x: 47, y: 27, w: 1, flagAll: ['ci_p1', 'ci_p2'], hint: 'A grade continua por aqui.' },
    { id: 'ci_g3', t: 'gate', x: 43, y: 26, w: 5, flagAll: ['ci_p1', 'ci_p2'], hint: 'A grade continua por aqui.' },
    { id: 'ci_placa1', t: 'plate', x: 40, y: 37, flag: 'ci_p1' }, { id: 'ci_placa2', t: 'plate', x: 49, y: 37, flag: 'ci_p2' },
    { id: 'ci_b1', t: 'block', x: 42, y: 31 }, { id: 'ci_b2', t: 'block', x: 47, y: 31 },
    { id: 'ci_runa', t: 'obj', x: 45, y: 38, art: 'runa', glifo: 3, color: '#d68ee8', script: [['say', '', 'O chão respira, e os blocos deslizam de volta para o lugar.'], ['ent', 'ci_b1', 'move', 42, 31], ['ent', 'ci_b2', 'move', 47, 31], ['sfx', 'push']] },
    foe('ci_e1', 14, 18, [['cavaleiro_corrompido', 17], ['cavaleiro_corrompido', 17]], { wander: 2, once: 1, cond: '!flag:bastiao_marcha' }),
    foe('ci_e2', 41, 18, [['inquisidor', 17], ['cultista', 16], ['cultista', 16]], { wander: 2, once: 1, cond: '!flag:bastiao_marcha' }),
    foe('ci_e3', 10, 29, [['abominacao', 17], ['cao_vazio', 17]], { wander: 2, once: 1 }),
    foe('ci_e4', 13, 37, [['cavaleiro_corrompido', 17], ['inquisidor', 17]], { wander: 1, once: 1 }),
    foe('ci_e5', 45, 34, [['olho_abissal', 17], ['olho_abissal', 17]], { wander: 2, once: 1 }),
    { id: 'ci_kael', t: 'enemy', x: 27, y: 6, mon: 'kael2', group: [['kael2', 18]], boss: 1, once: 1, flag: 'kael2_vencido', cond: '!q:mq5>=5', script: 'kael_fim_antes', after: 'kael_fim_depois', wander: 0, musica: 'final' },
    npc('ci_kael_npc', 24, 7, { who: 'kael_npc', dlg: 'kael_escada', cond: ['flag:kael_redimido', '!flag:morvain_morto'], dir: 0 }),
    { id: 'ci_bau1', t: 'chest', x: 16, y: 26, loot: [['gen', 17, 'epico'], ['pocao_suprema', 2]] },
    { id: 'ci_bau2', t: 'chest', x: 50, y: 29, loot: [['gen', 17, 'raro'], ['elixir', 1], ['gold', 450]] },
    { id: 'ci_trap1', t: 'spikes', x: 10, y: 24, dc: 17, dmg: '6d8' }, { id: 'ci_trap2', t: 'spikes', x: 45, y: 24, dc: 17, dmg: '6d8' },
  ],
};

// =================== CIDADELA · OS SALÕES DE MORVAIN ===================
// ilhas de pedra no Vazio, ligadas por portais: siga sempre o do lado do crânio
const portal = (x, y, tx, ty, dir) => ({ t: 'warp', x, y, to: 'cidadela2', tx, ty, dir: dir == null ? 3 : dir, door: 1, art: 'portal' });
G.D.MAPS.cidadela2 = {
  id: 'cidadela2', name: 'Salões de Morvain', region: R5, biome: 'void', bbiome: 'void', nat: 'obsidian', wall: 'void', floor: 'obsidian', herda: 1, dark: 0.42, music: 'corrompido', discXP: 450, lvl: [17, 19],
  legend: { 'μ': ['carpet', null], 'β': [null, 'brazier'], 'χ': [null, 'crystal'], 'π': [null, 'pillar_b'], 'ν': [null, 'voidcrack'], 'ω': ['voidpool', null], 'η': [null, 'banner'], 'θ': ['obsidian', null], 'ϙ': [null, 'skull'], 'ϲ': [null, 'candles'], 'Τ': ['carpet', 'throne'], 'ϖ': [null, 'pillar'], 'ϟ': [null, 'shelf'], 'ϡ': [null, 'table'] },
  ascii: () => {
    const p = W().Painter(60, 50, '#'); p.rect(2, 2, 56, 46, 'ω');
    const ilha = (x, y, w, h) => { p.rect(x, y, w, h, 'θ'); for (const [a, b] of [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]]) p.set(a, b, 'ω'); };
    ilha(23, 38, 14, 9); p.rect(29, 46, 2, 2, 'θ');       // A: chegada
    ilha(4, 28, 13, 10);                                  // B: biblioteca
    ilha(43, 28, 13, 10);                                 // C: sala dos mapas
    ilha(3, 6, 11, 9);                                    // D: engano 1
    ilha(46, 6, 11, 9);                                   // E: engano 2
    p.rect(18, 3, 24, 21, 'θ'); p.rect(28, 24, 4, 5, 'θ'); // T: salão do trono
    p.rect(28, 5, 4, 24, 'μ'); p.rect(26, 4, 8, 4, 'μ'); p.set(27, 4, 'Τ').set(32, 4, 'Τ');
    // portais e as marcas ao lado deles
    const marca = (x, y, c) => p.set(x - 1, y, c).set(x + 1, y, c);
    marca(25, 39, 'ϲ'); marca(30, 39, 'ϙ'); marca(34, 39, 'ϲ');       // A: o do meio
    marca(6, 29, 'ϙ'); marca(10, 29, 'ϲ'); marca(14, 29, 'ϲ');         // B: o da esquerda
    marca(45, 29, 'ϲ'); marca(49, 29, 'ϲ'); marca(53, 29, 'ϙ');       // C: o da direita
    for (const [x, y] of [[24, 45], [35, 45], [5, 36], [15, 36], [44, 36], [54, 36], [4, 13], [12, 13], [47, 13], [55, 13]]) p.set(x, y, 'χ');
    for (const [x, y] of [[20, 6], [39, 6], [20, 12], [39, 12], [20, 18], [39, 18]]) p.set(x, y, 'ϖ'); for (const [x, y] of [[24, 9], [35, 9], [24, 15], [35, 15], [24, 21], [35, 21], [26, 26], [33, 26]]) if (p.get(x, y) !== 'ω') p.set(x, y, 'β');
    for (const [x, y] of [[22, 4], [25, 3], [34, 3], [37, 4]]) p.set(x, y, 'η'); for (const [x, y] of [[23, 13], [37, 20], [12, 33], [50, 34], [32, 43], [8, 10], [51, 9]]) p.set(x, y, 'ν');
    p.set(8, 34, 'ϟ').set(9, 34, 'ϟ').set(11, 35, 'ϟ').set(12, 35, 'ϟ').set(48, 33, 'ϡ').set(49, 33, 'ϡ').set(48, 34, 'ϡ').set(49, 34, 'ϡ');
    return p.rows();
  },
  start: [29, 45, 3],
  ents: [
    { t: 'warp', x: 29, y: 47, w: 2, to: 'cidadela1', tx: 27, ty: 5, dir: 0, door: 1 },
    { t: 'save', x: 27, y: 42, art: 'statue' }, { t: 'save', x: 26, y: 22, art: 'statue' },
    portal(25, 39, 8, 10), portal(30, 39, 10, 36), portal(34, 39, 51, 10),
    portal(6, 29, 49, 36), portal(10, 29, 32, 45), portal(14, 29, 8, 10),
    portal(45, 29, 32, 45), portal(49, 29, 51, 10), portal(53, 29, 29, 28),
    portal(8, 7, 32, 45, 0), portal(51, 7, 32, 45, 0),
    // do salão do trono dá para voltar: quem salvou aqui precisa poder ir às compras
    portal(20, 21, 32, 45, 0),
    { t: 'sign', x: 22, y: 21, text: 'Riscado no chão, com giz: "Este volta para a entrada. De verdade. Testei três vezes."' },
    { t: 'sign', x: 33, y: 42, text: 'Uma página de diário pregada na pedra: "Me perdi de novo. O Chanceler riu: \'Quem serve o Vazio segue a morte e desconfia da luz.\' Muito engraçado. Estou aqui há dois dias."' },
    { id: 'cd_diario', t: 'obj', x: 48, y: 33, art: 'none', keepObj: 1, solid: 1, script: 'diario_morvain' },
    foe('cd_e1', 11, 32, [['inquisidor', 17], ['cavaleiro_corrompido', 17]], { wander: 1, once: 1 }),
    foe('cd_e2', 51, 32, [['cavaleiro_corrompido', 17], ['cavaleiro_corrompido', 17], ['inquisidor', 17]], { wander: 1, once: 1 }),
    foe('cd_e3', 6, 10, [['abominacao', 17], ['olho_abissal', 17]], { wander: 1, once: 1 }),
    foe('cd_e4', 53, 10, [['devorador', 17]], { wander: 1, once: 1 }),
    { id: 'cd_bau1', t: 'chest', x: 10, y: 8, loot: [['gen', 18, 'epico'], ['gold', 500]] },
    { id: 'cd_bau2', t: 'chest', x: 49, y: 8, loot: [['gen', 18, 'epico'], ['pocao_suprema', 2], ['fenix', 1]] },
    { id: 'cd_bau3', t: 'chest', x: 37, y: 22, loot: [['pocao_suprema', 2], ['eter_maior', 3], ['elixir', 1]] },
    { id: 'cd_coroa', t: 'obj', x: 29, y: 5, art: 'coroa', cond: '!flag:morvain_morto', script: [['say', '', 'A Coroa-Chave. De perto, ela é feia mesmo. E está quente, como uma coisa que acabou de acordar.']] },
    { id: 'cd_bau4', t: 'chest', x: 34, y: 5, loot: [['grimorio_proibido', 1], ['gold', 900]], cond: 'flag:morvain_morto' },
    { id: 'cd_morvain', t: 'enemy', x: 29, y: 7, mon: 'morvain', group: [['morvain', 19], ['inquisidor', 17], ['inquisidor', 17]], boss: 1, once: 1, flag: 'morvain_morto', script: 'morvain_antes', after: 'morvain_depois', wander: 0 },
    { t: 'warp', x: 29, y: 3, w: 2, to: 'cidadela3', tx: 17, ty: 36, dir: 3, door: 1, art: 'arco', cor: '#d68ee8', cond: 'flag:morvain_morto' },
  ],
};

// =================== CIDADELA · O TRONO ACIMA DO CÉU ===================
G.D.MAPS.cidadela3 = {
  id: 'cidadela3', name: 'O Trono Acima do Céu', region: R5, biome: 'void', bbiome: 'void', nat: 'obsidian', wall: 'void', floor: 'obsidian', herda: 1, dark: 0.32, music: 'corrompido', discXP: 500, lvl: [20, 20],
  tint: () => (G.st && G.st.flags.jogo_zerado ? 'rgba(255,214,140,0.10)' : 'rgba(110,30,160,0.12)'),
  legend: { 'μ': ['carpet', null], 'β': [null, 'brazier'], 'ω': ['voidpool', null], 'θ': ['obsidian', null], 'ς': [null, 'statue'], 'ν': [null, 'voidcrack'], 'Τ': [null, 'throne'], 'ρ': ['rune', null], 'χ': [null, 'crystal'] },
  ascii: () => {
    const p = W().Painter(36, 40, 'ω');
    const roda = (cx, cy, rx, ry, c) => { for (let y = 0; y < 40; y++) for (let x = 0; x < 36; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (hash2(x, y, 5) - 0.5) * 0.12 < 1) p.set(x, y, c); };
    roda(17.5, 35, 5, 3.4, 'θ'); p.rect(16, 18, 4, 16, 'θ'); roda(17.5, 26, 4.5, 2.4, 'θ'); roda(17.5, 11, 12, 8.5, 'θ');
    for (let y = 3; y < 20; y++) for (let x = 5; x < 31; x++) { const d = ((x - 17.5) / 8) ** 2 + ((y - 11) / 5.4) ** 2; if (d < 1 && d > 0.74) p.set(x, y, 'ρ'); }
    p.rect(17, 20, 2, 15, 'μ');
    for (const [x, y] of [[9, 8], [26, 8], [8, 12], [27, 12], [11, 15], [24, 15]]) p.set(x, y, 'ς'); for (const [x, y] of [[15, 24], [20, 24], [15, 28], [20, 28], [14, 6], [21, 6]]) p.set(x, y, 'β');
    for (const [x, y] of [[12, 11], [23, 12], [19, 16], [15, 33]]) p.set(x, y, 'ν');
    return p.rows();
  },
  start: [17, 35, 3],
  ents: [
    { t: 'warp', x: 17, y: 37, w: 2, to: 'cidadela2', tx: 29, ty: 9, dir: 0, door: 1 },
    { t: 'save', x: 14, y: 35, art: 'statue' },
    { id: 'ct_chegada1', t: 'trigger', x: 16, y: 26, w: 4, cond: '!flag:ct_chegada', script: 'ct_chegada' },
    { id: 'ct_rei', t: 'enemy', x: 17, y: 9, mon: 'rei_vazio', group: [['rei_vazio', 20]], boss: 1, once: 1, flag: 'rei_morto', script: 'rei_antes', after: 'rei_depois', wander: 0, escala: 2, musica: 'final' },
    { id: 'ct_bau', t: 'chest', x: 20, y: 7, loot: [['anel_vazio', 1], ['gold', 2000]], cond: 'flag:rei_morto' },
    { t: 'warp', x: 15, y: 8, to: 'ultimo_bastiao', tx: 27, ty: 34, dir: 0, door: 1, art: 'portal', luar: 1, cond: 'qdone:mq5' },
    npc('ct_kael', 19, 8, { who: 'kael_npc', dlg: 'kael_guardiao', cond: ['qdone:mq5', 'flag:final_kael'], dir: 0 }),
    { id: 'ct_trono', t: 'obj', x: 17, y: 5, w: 2, art: 'trono', script: 'trono_vazio' },
    // aparecem e somem pela cena final
    npc('ct_aurelion', 17, 9, { who: 'aurelion', dlg: 'trono_vazio', dir: 0, cond: 'flag:__cena' }), npc('ct_f_kael', 15, 10, { who: 'kael_npc', dlg: 'trono_vazio', dir: 2, cond: 'flag:__cena' }),
    npc('ct_f_ysolde', 20, 12, { who: 'ysolde', dlg: 'trono_vazio', dir: 1, cond: 'flag:__cena' }), npc('ct_f_tome', 21, 12, { who: 'tome', dlg: 'trono_vazio', dir: 1, cond: 'flag:__cena' }), npc('ct_f_zita', 22, 12, { who: 'zita', dlg: 'trono_vazio', dir: 1, cond: 'flag:__cena' }), npc('ct_f_bento', 23, 12, { who: 'bento', dlg: 'trono_vazio', dir: 1, cond: 'flag:__cena' }),
  ],
};
} // fim do escopo

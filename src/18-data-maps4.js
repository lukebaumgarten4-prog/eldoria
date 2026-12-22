// =====================================================================
//  ELDORIA · mapas — Região 4: Montanhas de Drakmor
//  Passo nevado, Gruta do Gelo Eterno (chão que escorrega), Pico do
//  Eremita, a cidade anã escavada na rocha, as Minas (dois níveis) e o
//  Ninho de Ignaroth.
// =====================================================================
{ // escopo próprio
const V = G.D.NPCLOOK, P = G.D.PEOPLE, interior = G.D.interior;
const W = () => G.S.World;
const person = (id, n, look, mon) => (P[id] = { n, look, mon });
const npc = (id, x, y, o) => Object.assign({ id, t: 'npc', x, y, dir: 0, dlg: id, who: o && o.who ? o.who : id }, o || {});
const foe = (id, x, y, group, o) => Object.assign({ id, t: 'enemy', x, y, mon: group[0][0], group, wander: 2, respawn: 1 }, o || {});
// rocha rachada: só as Manoplas de Pedra quebram
const racha = (id, x, y, flag) => ({ id, t: 'obj', x, y, art: 'cracked', solid: 1, cond: '!flag:' + flag, script: 'racha_' + flag });
const veio = (id, x, y) => ({ id, t: 'obj', x, y, art: 'crystal', color: '#c7f6ff', solid: 1, cond: '!flag:' + id, script: 'veio_' + id });
const R4 = 'Drakmor';
const AN = (o) => Object.assign({ small: 1, wide: 1 }, o || {});

// ---------- gente de Drakmor ----------
person('hald', 'Sentinela Hald', V('#3a4466', '#a8452a', 'short', AN({ skin: '#e8a77e', beard: '#a8452a', pads: '#8a93a8', hat: { t: 'horned', c: '#8a93a8' }, weapon: 'spear' })));
person('guarda_dk', 'Guarda do Clã', V('#3a4466', '#5e3a28', 'short', AN({ skin: '#e8a77e', beard: '#5e3a28', pads: '#8a93a8', hat: { t: 'helm', c: '#8a93a8' }, weapon: 'axe' })));
person('brunna', 'Matriarca Brunna', V('#5d2a2a', '#e6e0d4', 'braids', AN({ skin: '#e8b48a', pads: '#feae34', trim: '#feae34', belt: '#feae34', cape: '#a22633', hat: { t: 'circlet', c: '#feae34' }, weapon: 'hammer' })));
person('durgan', 'Mestre-forjador Durgan', V('#5e3a28', '#3a2a22', 'bald', AN({ skin: '#c0805a', beard: '#3a2a22', sleeves: 'skin', belt: '#f77622', weapon: 'hammer' })));
person('gilda', 'Gilda das Provisões', V('#b55088', '#feae34', 'bun', AN({ skin: '#f6cfa8', belt: '#feae34', blush: 1 })));
person('sigrun', 'Mestra Sigrun', V('#733e39', '#c9862e', 'braids', AN({ skin: '#f6cfa8', pads: '#8a93a8', belt: '#feae34', weapon: 'greataxe' })));
person('tund', 'Vovô Tund', V('#2a8f8a', '#e6e0d4', 'bald', AN({ skin: '#e8b48a', beard: '#e6e0d4', robe: true, robeColor: '#1d6b6e', trim: '#c7f6ff', blush: 1 })));
person('helga', 'Helga Caneca-Funda', V('#a22633', '#a8452a', 'braids', AN({ skin: '#f6cfa8', belt: '#f4ecd8', blush: 1 })));
person('torvald', 'Torvald, da Guilda', V('#124e89', '#6b4527', 'short', AN({ skin: '#e8a77e', beard: '#6b4527', belt: '#feae34', hat: { t: 'cap', c: '#feae34' } })));
person('tova', 'Dona Tova', V('#5a6988', '#c0cbdc', 'bun', AN({ skin: '#e8b48a', robe: true, robeColor: '#4a5a78', belt: '#f4ecd8' })));
person('gorm_npc', 'Capataz Gorm', G.D.MON.gorm.look);
person('capanga', 'Capanga do Veio Dourado', V('#8f6c3a', '#3e2731', 'short', { skin: '#e8a77e', pads: '#feae34', belt: '#feae34', hat: { t: 'cap', c: '#feae34' }, weapon: 'mace' }));
person('pell', 'Escrivão Pell', V('#2e3240', '#5e3a28', 'short', { skin: '#f6cfa8', trim: '#feae34', hat: { t: 'feather', c: '#2e3240' }, weapon: 'tome' }));
person('mineiro_dk', 'Mineira Ragna', V('#6b4527', '#1a1423', 'braids', AN({ skin: '#c0805a', hat: { t: 'cap', c: '#feae34' }, weapon: 'pick' })));
person('mineiro2_dk', 'Mineiro Odd', V('#6b4527', '#c9862e', 'short', AN({ skin: '#e8a77e', beard: '#c9862e', hat: { t: 'cap', c: '#feae34' }, weapon: 'pick' })));
person('preso1', 'Mineira Ulla', V('#6b4527', '#a8452a', 'wild', AN({ skin: '#e8b48a' })));
person('preso2', 'Mineiro Kettil', V('#6b4527', '#8b8398', 'wild', AN({ skin: '#c0805a', beard: '#8b8398' })));
person('preso3', 'Mineiro Sten', V('#6b4527', '#3e2731', 'wild', AN({ skin: '#e8a77e', beard: '#3e2731' })));
person('nim', 'Nim', V('#feae34', '#a8452a', 'spiky', { skin: '#f6cfa8', small: 1, blush: 1 }));
person('bolota', 'Bolota', V('#63c74d', '#6b4527', 'braids', { skin: '#e8a77e', small: 1, blush: 1 }));
person('egil', 'Skald Egil', V('#68386c', '#c9862e', 'long', AN({ skin: '#e8b48a', beard: '#c9862e', trim: '#feae34', weapon: 'lute' })));
person('inga', 'Pastora Inga', V('#c9a86a', '#6b4527', 'braids', { skin: '#e8a77e', cape: '#e6e0d4', hat: { t: 'hood', c: '#8f6c3a' }, weapon: 'staff', blush: 1 }));
person('peregrino', 'Peregrino Dario', V('#8f563b', '#3e2731', 'short', { skin: '#c0805a', beard: '#3e2731', robe: true, robeColor: '#733e2a', hat: { t: 'hood', c: '#8f563b' }, weapon: 'staff' }));
person('mensageiro_dk', 'Mensageira da Coroa', V('#2a4f9a', '#c9862e', 'ponytail', { skin: '#f6cfa8', cape: '#a22633', belt: '#feae34', hat: { t: 'cap', c: '#a22633' } }));
person('troll_p', 'Troll da Ponte', null, G.D.MON.troll);
person('ignaroth', 'Ignaroth', null, G.D.MON.ignaroth);
person('ignaroth_p', 'Ignaroth', null, Object.assign({}, G.D.MON.ignaroth, { id: 'ignaroth_p', pal: { a: '#c9452e', c: '#fee7a0', b: '#8a2a20', d: '#a8452a', e: '#ffffff' } }));
['borin', 'shen'].forEach((id) => (P[id] = { n: G.D.COMPS[id].n, look: null }));

// =================== PASSO DE DRAKMOR ===================
G.D.MAPS.passo_drakmor = {
  id: 'passo_drakmor', name: 'Passo de Drakmor', region: R4, biome: 'mountain', nat: 'snow', wall: 'rockwall', floor: 'cobble', music: 'montanha', discXP: 260, lvl: [12, 13], bdef: 'thatch',
  legend: { 'γ': ['ice', null], 'ψ': ['ice', 'ice_rock'], 'σ': ['snow', 'spine'], 'β': ['cobble', 'brazier'], 'ν': ['snow', 'snowman'], 'κ': ['snow', 'cart'], 'η': ['cobble', 'banner'], 'Σ': ['cobble', 'statue'], 'χ': ['snow', 'crystal'] },
  gen: {
    seed: 47, w: 74, h: 60, trees: ['spine', 'spine', 'pine', 'spine', 'boulder'], density: 0.34, scale: 0.13,
    rivers: [{ w: 4, pts: [[29, 0], [27, 12], [30, 24], [27, 31], [27, 46], [30, 52], [28, 59]] }],
    patches: [{ g: 'rock', scale: 0.11, th: 0.66, seed: 5 }],
    border: 3, borderObj: ['cliff'],
    stamps: [
      // fachada do Forte, cavada no paredão
      { x: 50, y: 0, rows: ['^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^', '^^########====########^^', '^^########====########^^', '?ηβ===Σ===========Σ===βη?', '?=======================?', '?=======================?', '???===================???'] },
      // paredão da Gruta do Gelo
      { x: 32, y: 0, rows: ['^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^', '?????...??????', '????χ...χ?????', '?????...??????'] },
      // cabana da pastora
      { x: 8, y: 22, rows: ['?RRRRRRR??', '?RRRRRRR??', '?WWWdWWW??', '..........', 'ffff..ffff', 'f........f', 'f..h.....f', 'ffffffffff'] },
      // lago congelado
      { x: 47, y: 39, rows: ['????γγγγγγγ?????', '??γγγγγγγγγγγ???', '?γγγψγγγγγγγγγ??', 'γγγγγγγγγγψγγγγ?', 'γγγγγγγγγγγγγγγγ', '?γγγγγψγγγγγγγγγ', '?γγγγγγγγγγψγγγ?', '???γγγγγγγγγγγ??', '?????γγγγγγ?????'] },
      // memorial dos mineiros e o boneco de neve
      { x: 47, y: 17, rows: ['.....', '.g.g.', '.....', '.g.g.', '.....'] },
      { x: 19, y: 26, rows: ['...', '.ν.', '...'] },
      { x: 38, y: 27, rows: ['....', '.κ..', '....'] },
    ],
    paths: [
      [[0, 41], [10, 41], [18, 38], [36, 38], [42, 32], [46, 25], [55, 20], [61, 12], [61, 9]],
      [[12, 41], [13, 33], [12, 26]], [[46, 25], [41, 15], [38, 7]], [[40, 35], [45, 41]], [[64, 44], [66, 50]],
    ],
    pathW: 2, path: 'dirt',
    clear: [[2, 41, 3], [61, 14, 2], [38, 8, 2], [23, 54, 2], [68, 54, 2], [5, 12, 2], [36, 14, 2], [66, 30, 2]],
    deco: { rock: 0.035, ice_rock: 0.006, stump: 0.004 },
  },
  ents: [
    { t: 'warp', x: 0, y: 40, h: 3, to: 'valdoria', tx: 61, ty: 29, dir: 1 },
    { t: 'warp', x: 60, y: 4, w: 4, to: 'forte_drakmor', tx: 27, ty: 44, dir: 3, door: 1, art: 'arco', cor: '#8b9bb4' },
    { t: 'warp', x: 38, y: 5, to: 'gruta_gelo', tx: 6, ty: 46, dir: 3, door: 1, art: 'boca' },
    { t: 'warp', x: 12, y: 24, to: 'dk_cabana', tx: 5, ty: 6, dir: 3, door: 1 },
    { t: 'save', x: 44, y: 30, art: 'statue' },
    { t: 'sign', x: 7, y: 39, text: 'PASSO DE DRAKMOR. Forte: nordeste, depois da ponte. Gruta do Gelo: norte. Avalanches: por toda parte.' },
    { t: 'sign', x: 48, y: 24, text: 'Leste: Forte de Drakmor. Noroeste: Gruta do Gelo Eterno e Pico do Eremita. (alguém riscou "não vá") ' },
    { t: 'sign', x: 49, y: 19, text: 'MEMORIAL DO PRIMEIRO TÚNEL. "Eram trinta. A montanha ficou com trinta. O clã ficou com os nomes."' },
    npc('inga', 14, 27, { dir: 1 }),
    npc('peregrino', 42, 18, { dir: 0 }),
    npc('hald', 59, 9, { dir: 2 }),
    npc('guarda_pd', 64, 9, { who: 'guarda_dk', dlg: 'guarda_dk', dir: 1 }),
    // o troll e a cancela de ossos fecham a única ponte
    foe('pd_troll', 28, 38, [['troll', 13]], { wander: 0, respawn: 0, once: 1, flag: 'troll_morto', cond: '!flag:troll_pago', script: 'troll_ponte', after: 'troll_ponte_fim' }),
    { id: 'pd_cancela', t: 'obj', x: 28, y: 39, art: 'rubble', solid: 1, cond: ['!flag:troll_morto', '!flag:troll_pago'], text: 'Uma cancela feita de costelas de cabra amarradas com tripa. Uma placa torta diz: "PEDAJIO".' },
    npc('pd_troll_pago', 31, 36, { who: 'troll_p', dlg: 'troll_pago', cond: ['flag:troll_pago', '!flag:troll_morto'], dir: 0 }),
    { id: 'pd_carroca', t: 'obj', x: 39, y: 28, art: 'none', keepObj: 1, solid: 1, script: 'carroca_veio' },
    foe('pd_e1', 16, 50, [['lobo_inverno', 12], ['lobo_inverno', 11]], { wander: 3 }),
    foe('pd_e2', 8, 16, [['grifo', 12]], { wander: 3 }),
    foe('pd_e3', 21, 20, [['lobo_inverno', 12], ['lobo_inverno', 12]], { wander: 3 }),
    foe('pd_e4', 37, 46, [['yeti', 12], ['lobo_inverno', 12]], { wander: 3 }),
    foe('pd_e5', 54, 28, [['yeti', 13], ['yeti', 12]], { wander: 3 }),
    foe('pd_e6', 66, 24, [['grifo', 13], ['grifo', 12]], { wander: 3 }),
    foe('pd_e7', 44, 52, [['lobo_inverno', 12], ['lobo_inverno', 12], ['lobo_inverno', 13]], { wander: 3 }),
    foe('pd_e8', 64, 40, [['yeti', 13], ['yeti', 13]], { wander: 3 }),
    foe('pd_e9', 36, 22, [['kobold', 12], ['kobold', 12], ['kobold', 12]], { wander: 2 }),
    { id: 'pd_bau1', t: 'chest', x: 5, y: 11, loot: [['gen', 12], ['pocao_maior', 2]] },
    { id: 'pd_bau2', t: 'chest', x: 23, y: 54, loot: [['gen', 12, 'raro'], ['gold', 180]], lock: 15 },
    { id: 'pd_bau3', t: 'chest', x: 55, y: 43, loot: [['eter_maior', 2], ['gema', 2], ['gold', 200]] },
    { id: 'pd_bau4', t: 'chest', x: 69, y: 54, loot: [['gen', 13, 'raro'], ['mithril', 1]] },
    { id: 'pd_bau5', t: 'chest', x: 36, y: 14, loot: [['pocao_superior', 2], ['tonico', 1]] },
  ],
};
interior({ id: 'dk_cabana', name: 'Cabana da Inga', region: R4, w: 11, h: 8, ex: 5, to: ['passo_drakmor', 12, 25], music: 'montanha', wall: 'wood',
  paint: (p) => { p.set(1, 2, 'U').set(3, 2, 'c').set(8, 2, 'i').set(9, 2, 'i').set(9, 5, 'h').set(8, 5, 'h').set(9, 4, 'h').set(1, 5, 'z').set(2, 5, '(').rect(4, 4, 3, 2, ')'); },
  ents: [{ id: 'ci_diario', t: 'obj', x: 1, y: 5, art: 'none', keepObj: 1, solid: 1, script: [['say', '', 'Um caderno de contas: "Pipoca, Nevasca, Teimosa, Teimosa Segunda..." São nomes de cabras. Sete estão riscados, com a data ao lado. Todos deste mês.']] },
    { id: 'ci_bau', t: 'chest', x: 8, y: 4, loot: [['racao', 6], ['gold', 60]] }] });

// =================== GRUTA DO GELO ETERNO ===================
// salas geradas por busca: sempre têm solução e nenhuma parada deixa preso
G.D.MAPS.gruta_gelo = {
  id: 'gruta_gelo', name: 'Gruta do Gelo Eterno', region: R4, biome: 'ice', bbiome: 'ice', nat: 'snow', wall: 'ice', floor: 'snow', dark: 0.34, music: 'masmorra', discXP: 200, lvl: [12, 13], escorrega: 1, tint: 'rgba(60,120,190,0.10)',
  legend: { 'γ': ['ice', null], 'ψ': ['ice', 'ice_rock'], 'χ': ['snow', 'mcrystal'], 'σ': ['snow', 'ice_rock'], 'λ': ['snow', 'lcrystal'] },
  ascii: () => {
    const p = W().Painter(23, 50, '#');
    // sala 3 (norte)
    p.stamp(4, 5, ['γγψγγγγγγγψγγγγ', 'γγγγγγγγγγψγγγγ', 'γγγγγγγγγγγγψγγ', 'γγψγγγγγγγγγγγγ', 'γγγγγψγγγγγγγγγ', 'γγγγγγγγγγγψγψγ', 'γγγγγγγγγγγψγγγ', 'γγγγγγγγγγγγψγγ', 'ψγγγγγγψγγγγγγγ', 'γγγγγγγγγγγγγγγ', 'ψγγψγγγγγγγγψγγ', 'γγγγγγγγγψγγγψγ']);
    p.rect(7, 1, 4, 3, '.').set(8, 4, '.').set(7, 1, 'λ').set(10, 1, 'λ');
    // antecâmara e sala 2
    p.set(15, 17, '.').rect(12, 18, 7, 2, '.').set(12, 18, 'χ').set(18, 18, 'χ').set(15, 20, '.');
    p.stamp(5, 21, ['γγγγγγψγγγγγγ', 'γγγγγγγγγγγγγ', 'γγγγγγγγγψγγγ', 'γγγγγγγγγγγγγ', 'γγγγγγγγγγγγψ', 'γγγγγγγγψγγγγ', 'γγψγγγγγγγγγγ', 'γγγγγγγγγγγγγ', 'γγγγψγγγγψγγγ']);
    // antecâmara e sala 1
    p.set(8, 30, '.').rect(5, 31, 7, 3, '.').set(5, 31, 'χ').set(11, 31, 'σ').set(8, 34, '.');
    p.stamp(2, 35, ['γγγγγγγγγ', 'γγγγγγγγγ', 'γγγγγγγγγ', 'γγγγγγγγγ', 'γγγγγγγγγ', 'γγγγγγγγγ', 'γγγγγψγγγ']);
    p.set(6, 42, '.').rect(3, 43, 7, 5, '.').set(3, 43, 'χ').set(9, 43, 'λ').set(9, 47, 'σ');
    return p.rows();
  },
  start: [6, 46, 3],
  ents: [
    { t: 'warp', x: 6, y: 47, to: 'passo_drakmor', tx: 38, ty: 6, dir: 0, door: 1 },
    { t: 'warp', x: 8, y: 1, to: 'pico_eremita', tx: 13, ty: 18, dir: 3, door: 1, art: 'arco', w: 2, cor: '#9fd8f5' },
    { t: 'save', x: 4, y: 45, art: 'statue' },
    { t: 'sign', x: 8, y: 45, text: 'Entalhado no gelo: "Aqui a pressa escolhe o caminho por você." E embaixo, outra letra: "Quem escorrega só para quando bate. Pense antes do passo."' },
    foe('gg_e1', 9, 32, [['yeti', 12], ['lobo_inverno', 12]], { wander: 0, once: 1 }),
    foe('gg_e2', 15, 18, [['lobo_inverno', 13], ['lobo_inverno', 12], ['lobo_inverno', 12]], { wander: 0, once: 1 }),
    foe('gg_e3', 8, 3, [['yeti', 13], ['yeti', 13]], { wander: 0, once: 1 }),
    { id: 'gg_bau1', t: 'chest', x: 12, y: 23, loot: [['gen', 12, 'raro'], ['eter_maior', 1]] },
    { id: 'gg_bau2', t: 'chest', x: 10, y: 6, loot: [['gen', 13, 'epico'], ['gold', 260]] },
  ],
};

// =================== PICO DO EREMITA ===================
G.D.MAPS.pico_eremita = {
  id: 'pico_eremita', name: 'Pico do Eremita', region: R4, biome: 'mountain', nat: 'snow', wall: 'rockwall', floor: 'stone', music: 'floresta', discXP: 160, safe: true, tint: 'rgba(255,190,130,0.08)',
  legend: { 'σ': ['snow', 'spine'], 'β': ['stone', 'brazier'], 'π': ['stone', 'pillar'], 'ϙ': ['snow', 'cerejeira'], 'θ': ['stone', 'table'], 'ω': ['stone', 'bench'] },
  ascii: () => {
    const p = W().Painter(28, 22, '.');
    p.border('^', 2); p.rect(2, 2, 24, 2, '^'); p.scatter(2, 4, 24, 16, 'σ', 0.13, 5); p.scatter(2, 4, 24, 16, 'o', 0.06, 6);
    p.rect(12, 16, 4, 4, '.'); p.line(13, 18, 13, 9, '+', 2);
    // terraço do mosteiro
    p.rect(8, 5, 12, 6, '+'); p.set(8, 5, 'π').set(19, 5, 'π').set(8, 10, 'π').set(19, 10, 'π').set(10, 5, 'β').set(17, 5, 'β');
    p.set(13, 6, 'θ').set(16, 5, 'S').set(11, 5, 'S');
    // cerejeira única do pico
    p.rect(21, 7, 3, 4, '.').set(22, 8, 'ϙ'); p.rect(4, 12, 4, 3, '.'); p.rect(20, 13, 4, 3, '.');
    p.rect(13, 20, 2, 2, '.');
    return p.rows();
  },
  start: [13, 18, 3],
  ents: [
    { t: 'warp', x: 13, y: 20, w: 2, to: 'gruta_gelo', tx: 8, ty: 2, dir: 0, door: 1 },
    { t: 'save', x: 10, y: 9, art: 'statue' },
    npc('shen', 13, 7, { lookFrom: 'shen', cond: '!comp:shen', dir: 0 }),
    { t: 'sign', x: 22, y: 9, text: 'Uma plaquinha pendurada na única cerejeira do pico: "Não regue. Ela gosta de drama."' },
    { id: 'pe_lapide', t: 'obj', x: 5, y: 13, art: 'none', script: 'tumulo_vazio', keepObj: 1, solid: 1 },
    { id: 'pe_vista', t: 'obj', x: 21, y: 14, art: 'none', script: [['say', '', 'Daqui se vê Eldoria inteira: a mancha azul de Lunaris, os telhados de Valdoria e, muito longe, a fumaça das chaminés de Pedra Clara.'], ['say', '', 'Ao norte, uma nuvem roxa não se mexe, por mais que vente.']] },
  ],
};

// =================== FORTE DE DRAKMOR (cidade na rocha) ===================
G.D.MAPS.forte_drakmor = {
  id: 'forte_drakmor', name: 'Forte de Drakmor', region: R4, biome: 'mine', bbiome: 'mine', nat: 'stone', wall: 'rockwall', floor: 'stone', music: 'montanha', town: true, safe: true, dark: 0.3, herda: 1, bdef: 'stone', tint: 'rgba(120,50,20,0.07)', discXP: 150,
  legend: { 'λ': ['lava', null], 'β': ['cobble', 'brazier'], 'κ': ['stone', 'cart'], 'ρ': ['stone', 'rail'], 'Σ': ['cobble', 'statue'], 'η': ['cobble', 'banner'], 'ζ': ['stone', 'banner'], 'φ': ['stone', 'forge'], 'α': ['stone', 'anvil'] },
  start: [28, 43, 3], travel: [28, 40, 0],
  ascii: () => {
    const p = W().Painter(58, 48, '#');
    p.rect(4, 9, 50, 36, '+'); // a grande caverna
    for (const [x, y, w, h] of [[4, 9, 3, 2], [4, 11, 2, 1], [51, 9, 3, 2], [52, 11, 2, 1], [4, 43, 3, 2], [4, 42, 1, 1], [51, 43, 3, 2], [53, 42, 1, 1]]) p.rect(x, y, w, h, '#');
    p.rugas('+', 11, 0.42, [[10, 8, 2], [46, 8, 2], [29, 8, 9], [29, 45, 3]]);
    p.rect(27, 45, 4, 3, '='); p.rect(27, 10, 4, 36, '=');
    // praça do primeiro rei
    for (let y = 13; y < 27; y++) for (let x = 17; x < 41; x++) if (((x - 28.5) / 10) ** 2 + ((y - 19.5) / 5.6) ** 2 < 1) p.set(x, y, '=');
    p.set(28, 19, 'Σ').set(29, 19, 'Σ').set(25, 17, 'β').set(32, 17, 'β').set(25, 22, 'β').set(32, 22, 'β');
    // rio de lava com três pontes
    p.rect(4, 28, 50, 2, 'λ'); p.rect(4, 26, 3, 2, 'λ'); p.rect(51, 26, 3, 2, 'λ'); p.rect(4, 30, 2, 2, 'λ'); p.rect(52, 30, 2, 2, 'λ');
    p.rect(27, 28, 4, 2, 'b'); p.rect(13, 28, 2, 2, 'b'); p.rect(43, 28, 2, 2, 'b');
    // prédios
    p.house('cla', 22, 2, 14, 6, 7, 'castle', 2);
    p.house('forja', 7, 14, 10, 3, 5, 'stone', 1); p.house('loja', 41, 14, 10, 3, 4, 'stone', 1);
    p.house('companhia', 36, 32, 14, 4, 6, 'purple', 2); p.house('taverna', 8, 32, 13, 4, 6, 'red', 1);
    p.house('banhos', 6, 40, 9, 2, 4, 'blue', 1); p.house('casa1', 17, 40, 8, 2, 3, 'stone', 1); p.house('casa2', 42, 41, 8, 2, 3, 'stone', 1);
    // ruas
    p.line(12, 18, 12, 20, '=').line(12, 20, 18, 20, '=', 2).line(45, 18, 45, 20, '=').line(39, 20, 45, 20, '=', 2);
    p.line(13, 24, 27, 24, '=', 2).line(13, 24, 13, 30, '=', 2).line(30, 24, 43, 24, '=', 2).line(43, 24, 43, 30, '=', 2);
    p.rect(27, 28, 4, 2, 'b'); p.rect(13, 28, 2, 2, 'b'); p.rect(43, 28, 2, 2, 'b');
    p.line(14, 38, 27, 38, '=', 2).line(30, 39, 42, 39, '=', 2).line(10, 43, 27, 43, '=').line(30, 44, 45, 44, '=').line(20, 43, 20, 44, '=');
    p.line(31, 12, 46, 12, '=').line(46, 9, 46, 12, '=', 2).line(10, 10, 10, 12, '=', 2).line(11, 12, 27, 12, '=');
    // ferraria a céu aberto, campo de treino, trilhos da mina
    p.set(17, 15, 'φ').set(18, 15, 'α').set(18, 17, '<').set(6, 15, 'x').set(6, 16, 'x');
    p.frame(38, 22, 0, 0, 'f'); p.set(50, 21, 'K').set(50, 23, 'K').set(48, 21, '<');
    for (let x = 47; x < 52; x++) p.set(x, 11, 'ρ'); p.set(51, 12, 'κ').set(49, 10, 'x').set(50, 10, 'x').set(45, 10, 'r');
    // estandartes, lampiões e bancos
    for (const [x, y] of [[21, 10], [36, 10], [26, 31], [31, 31]]) p.set(x, y, 'ζ');
    for (const [x, y] of [[26, 13], [31, 13], [26, 35], [31, 35], [26, 41], [31, 41], [16, 22], [41, 22], [8, 21], [49, 25], [22, 37], [35, 37], [5, 37], [52, 37], [7, 25]]) p.set(x, y, 'L');
    for (const [x, y] of [[23, 16], [34, 16], [22, 24], [35, 23], [33, 44], [24, 37]]) p.set(x, y, 'e');
    for (const [x, y] of [[37, 38], [50, 38], [21, 33], [51, 32], [7, 38], [21, 36]]) p.set(x, y, 'r');
    for (const [x, y] of [[8, 11], [14, 10], [18, 10], [39, 10], [6, 19], [52, 15], [53, 22], [5, 23], [52, 41], [40, 44]]) p.set(x, y, 'O');
    p.set(6, 38, '~').set(5, 39, '~').set(5, 40, '~').set(4, 40, '~').set(5, 41, '~');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 27, y: 47, w: 4, to: 'passo_drakmor', tx: 60, ty: 6, dir: 0 },
    { t: 'warp', x: 29, y: 9, to: 'dk_cla', tx: 8, ty: 11, dir: 3, door: 1 },
    { t: 'warp', x: 12, y: 17, to: 'dk_forja_i', tx: 6, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 45, y: 17, to: 'dk_loja_i', tx: 6, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 42, y: 37, to: 'dk_companhia', tx: 8, ty: 10, dir: 3, door: 1 },
    { t: 'warp', x: 14, y: 36, to: 'dk_taverna', tx: 8, ty: 10, dir: 3, door: 1 },
    { t: 'warp', x: 10, y: 42, to: 'dk_banhos', tx: 6, ty: 8, dir: 3, door: 1 },
    { t: 'warp', x: 20, y: 42, to: 'dk_casa1', tx: 5, ty: 6, dir: 3, door: 1 },
    { t: 'warp', x: 45, y: 43, to: 'dk_casa2', tx: 5, ty: 6, dir: 3, door: 1 },
    { t: 'warp', x: 46, y: 9, to: 'minas_drakmor', tx: 29, ty: 45, dir: 3, door: 1, art: 'boca', cond: 'flag:minas_abertas', lockMsg: 'Dois capangas de quepe dourado cruzam as maças: "Propriedade da Companhia Veio Dourado. Só com autorização do Capataz."' },
    { t: 'warp', x: 10, y: 9, to: 'ninho_ignaroth', tx: 24, ty: 4, dir: 0, door: 1, art: 'boca', cond: 'flag:ignaroth_fim', lockMsg: 'Uma fenda na rocha sopra ar quente, como uma respiração. Está bloqueada por dentro.' },
    { t: 'board', x: 24, y: 15, town: 'forte_drakmor' },
    { t: 'sign', x: 31, y: 46, text: 'FORTE DE DRAKMOR. Bem-vindo seja quem limpa as botas. Norte: Salão do Clã. Nordeste: Minas. Sudoeste: Taverna e Banhos.' },
    { t: 'sign', x: 47, y: 13, text: 'MINAS DE DRAKMOR, sob gestão da Companhia Veio Dourado. (embaixo, entalhado à unha:) "Gestão é a mãe."' },
    { t: 'sign', x: 27, y: 20, text: 'HRUNGAR, PRIMEIRO REI. "Ofereceu ao dragão metade da montanha e ganhou a montanha inteira."' },
    { id: 'dk_chegada1', t: 'trigger', x: 27, y: 43, w: 4, cond: '!flag:dk_chegada', script: 'dk_chegada' },
    { id: 'dk_msg1', t: 'trigger', x: 45, y: 11, w: 4, h: 2, cond: ['flag:ignaroth_fim', 'q:mq4==3'], script: 'mensageiro_dk' },
    { id: 'dk_msg2', t: 'trigger', x: 9, y: 11, w: 4, h: 2, cond: ['flag:ignaroth_fim', 'q:mq4==3'], script: 'mensageiro_dk' },
    { id: 'dk_msg3', t: 'trigger', x: 27, y: 38, w: 4, cond: ['flag:ignaroth_fim', 'q:mq4==3'], script: 'mensageiro_dk' },
    { id: 'dk_msg4', t: 'trigger', x: 27, y: 42, w: 4, cond: ['flag:ignaroth_fim', 'q:mq4==3'], script: 'mensageiro_dk' },
    npc('guarda_dk1', 25, 43, { who: 'guarda_dk', dlg: 'guarda_dk', dir: 2 }), npc('guarda_dk2', 25, 11, { who: 'guarda_dk', dlg: 'guarda_dk', dir: 0 }),
    npc('capanga1', 44, 10, { who: 'capanga', dlg: 'capanga', dir: 0, cond: '!flag:gorm_morto' }), npc('capanga2', 48, 9, { who: 'capanga', dlg: 'capanga', dir: 1, cond: '!flag:gorm_morto' }),
    npc('torvald', 23, 18, { dir: 0 }), npc('sigrun', 48, 23, { dir: 1 }), npc('egil', 34, 19, { dir: 1 }),
    npc('ragna', 40, 26, { who: 'mineiro_dk', dir: 0 }), npc('odd', 18, 26, { who: 'mineiro2_dk', dir: 0, wander: 1 }),
    npc('nim', 34, 35, { wander: 2 }), npc('bolota', 33, 33, { wander: 2 }),
    { id: 'dk_bau1', t: 'chest', x: 52, y: 13, loot: [['pocao_superior', 1], ['gold', 90]] },
  ],
};
// ---------- interiores do forte ----------
interior({ id: 'dk_cla', name: 'Salão do Clã', region: R4, w: 17, h: 13, ex: 8, to: ['forte_drakmor', 29, 10], music: 'montanha', wall: 'stonehouse', floorG: 'stone', fl: '+', legend: { 'β': ['stone', 'brazier'], 'μ': ['carpet', null] },
  paint: (p) => { p.rect(7, 4, 3, 8, 'μ'); p.rect(4, 2, 9, 2, '+'); p.set(8, 2, 'V').set(5, 2, 'N').set(11, 2, 'N').set(3, 3, 'β').set(13, 3, 'β').set(2, 2, '<').set(14, 2, '<'); p.rect(2, 6, 3, 4, 'z').rect(12, 6, 3, 4, 'z'); for (const y of [6, 7, 8, 9]) p.set(1, y, '(').set(15, y, '(').set(5, y, '(').set(11, y, '('); p.set(1, 11, 'I').set(15, 11, 'I').set(4, 11, 'I').set(12, 11, 'I'); },
  ents: [npc('brunna', 8, 3, { dir: 0 }), npc('conselheiro_dk', 5, 7, { who: 'guarda_dk', name: 'Conselheiro Ove', dlg: 'conselheiro_dk', dir: 2, look: V('#5a6988', '#e6e0d4', 'bald', AN({ skin: '#e8b48a', beard: '#e6e0d4', robe: true, robeColor: '#3a4466' })) }),
    { id: 'cl_mapa', t: 'obj', x: 12, y: 6, art: 'none', keepObj: 1, solid: 1, script: 'mapa_minas' },
    { id: 'cl_livro', t: 'obj', x: 3, y: 11, art: 'book', script: 'livro_drakmor' }] });
interior({ id: 'dk_companhia', name: 'Companhia Veio Dourado', region: R4, w: 17, h: 12, ex: 8, to: ['forte_drakmor', 42, 38], music: 'cidade', wall: 'castle', floorG: 'marble', fl: ']', legend: { 'μ': ['carpet', null], 'ϖ': ['marble', 'plant'] },
  paint: (p) => { p.rect(6, 3, 5, 8, 'μ'); p.rect(6, 4, 5, 1, 'n'); p.set(5, 2, 'N').set(11, 2, 'N').set(1, 2, 'i').set(2, 2, 'i').set(3, 2, 'i').set(13, 2, 'i').set(14, 2, 'i').set(15, 2, '$'); p.set(1, 10, 'ϖ').set(15, 10, 'ϖ').set(1, 6, 'x').set(1, 7, 'x').set(2, 7, 'x').set(13, 7, 'z').set(14, 7, 'z').set(14, 8, '('); },
  ents: [npc('gorm_npc', 8, 3, { cond: 'q:mq4==1', dir: 0 }),
    npc('pell', 13, 6, { dir: 1, cond: '!flag:gorm_morto' }), npc('ragna_companhia', 8, 3, { who: 'mineiro_dk', dlg: 'ragna', cond: 'flag:gorm_morto', dir: 0 }),
    npc('capanga3', 5, 7, { who: 'capanga', dlg: 'capanga', dir: 2, cond: '!flag:gorm_morto' }),
    { id: 'co_mesa', t: 'obj', x: 14, y: 7, art: 'none', keepObj: 1, solid: 1, script: 'mesa_pell' },
    { id: 'co_caixas', t: 'obj', x: 1, y: 7, art: 'none', keepObj: 1, solid: 1, script: 'caixas_veio' }] });
interior({ id: 'dk_forja_i', name: 'Forja de Drakmor', region: R4, w: 13, h: 9, ex: 6, to: ['forte_drakmor', 12, 18], music: 'montanha', wall: 'stonehouse', floorG: 'stone', fl: '+', tint: 'rgba(220,90,20,0.12)',
  paint: (p) => { p.set(1, 2, 'k').set(2, 2, 'k').set(4, 3, 'A').set(9, 2, '<').set(10, 2, '<').set(11, 2, '<').rect(4, 4, 5, 1, 'n').set(1, 6, 'x').set(1, 7, 'x').set(11, 7, 'r').set(11, 6, 'r').set(6, 2, 't'); },
  ents: [npc('durgan', 6, 3, { dir: 0 })] });
interior({ id: 'dk_loja_i', name: 'Provisões do Clã', region: R4, w: 13, h: 9, ex: 6, to: ['forte_drakmor', 45, 18], music: 'montanha', wall: 'stonehouse', floorG: 'stone', fl: '+',
  paint: (p) => { p.set(1, 2, 'i').set(2, 2, 'i').set(3, 2, 'i').set(9, 2, 'i').set(10, 2, 'i').set(11, 2, 'i').rect(4, 4, 5, 1, 'n').set(1, 5, 'r').set(1, 6, 'r').set(1, 7, 'r').set(11, 6, 'x').set(11, 7, 'x').set(6, 2, 't'); },
  ents: [npc('gilda', 6, 3, { dir: 0 })] });
interior({ id: 'dk_taverna', name: 'Taverna Caneca Funda', region: R4, w: 17, h: 12, ex: 8, to: ['forte_drakmor', 14, 37], music: 'vila', wall: 'wood', legend: { 'β': ['wood', 'brazier'] },
  paint: (p) => { p.rect(2, 3, 6, 1, 'n').set(1, 2, 'r').set(2, 2, 'r').set(3, 2, 'r').set(6, 2, 'r').set(7, 2, 'r'); p.set(11, 5, 'z').set(10, 5, '(').set(12, 5, '(').set(3, 7, 'z').set(2, 7, '(').set(4, 7, '(').set(12, 8, 'z').set(11, 8, '(').set(13, 8, '(').set(5, 9, 'z').set(4, 9, '('); p.rect(13, 2, 1, 3, 'i').set(15, 2, 'U').set(15, 4, 'U').set(1, 10, 'r').set(15, 10, 'β').set(1, 5, 'β'); },
  ents: [npc('helga', 5, 2, { dir: 0 }), npc('borin', 11, 6, { lookFrom: 'borin', cond: '!comp:borin', dir: 3 }), npc('odd_tav', 12, 9, { who: 'mineiro2_dk', dlg: 'bebado_dk', dir: 3 }),
    npc('livres_tav', 3, 8, { who: 'preso1', dlg: 'livres_tav', cond: 'flag:mineiros_livres', dir: 3 }), npc('livres_tav2', 2, 6, { who: 'preso2', dlg: 'livres_tav', cond: 'flag:mineiros_livres', dir: 0 })] });
interior({ id: 'dk_banhos', name: 'Banhos Quentes de Tund', region: R4, w: 13, h: 10, ex: 6, to: ['forte_drakmor', 10, 43], music: 'vila', wall: 'stonehouse', floorG: 'stone', fl: '+', tint: 'rgba(90,200,210,0.10)',
  paint: (p) => { p.rect(2, 3, 4, 3, '~').rect(8, 3, 3, 3, '~').set(1, 2, 't').set(11, 2, 't').set(1, 7, 'i').set(2, 7, 'i').set(11, 7, 'p').set(11, 8, 'p').set(6, 2, 'p'); },
  ents: [npc('tund', 7, 6, { dir: 0 })] });
interior({ id: 'dk_casa1', name: 'Casa dos Pedrafunda', region: R4, w: 11, h: 8, ex: 5, to: ['forte_drakmor', 20, 43], music: 'vila', wall: 'stonehouse', floorG: 'stone', fl: '+',
  paint: (p) => { p.set(1, 2, 'U').set(2, 2, 'U').set(8, 2, 'i').set(9, 2, 'c').set(5, 4, 'z').set(4, 4, '(').set(6, 4, '(').set(5, 3, '(').set(1, 6, 'r').set(9, 6, 'p').set(4, 2, 't').rect(4, 5, 3, 1, ')'); },
  ents: [npc('tova', 7, 4, { dir: 1 }), { id: 'ct_mesa', t: 'obj', x: 5, y: 4, art: 'none', keepObj: 1, solid: 1, script: 'mesa_tova' }] });
interior({ id: 'dk_casa2', name: 'Casa de Pedra', region: R4, w: 11, h: 8, ex: 5, to: ['forte_drakmor', 45, 44], music: 'vila', wall: 'stonehouse', floorG: 'stone', fl: '+',
  paint: (p) => { p.set(1, 2, 'U').set(3, 2, 'i').set(4, 2, '$').set(9, 2, 'c').set(7, 4, 'z').set(6, 4, '(').set(1, 6, 'x').set(9, 6, '<').set(6, 2, 't').rect(3, 5, 3, 1, ')'); },
  ents: [npc('velha_dk', 8, 4, { who: 'tova', name: 'Tia Ingrid', dlg: 'velha_dk', dir: 1, look: V('#8f563b', '#8b8398', 'braids', AN({ skin: '#c0805a', robe: true, robeColor: '#6b4527' })) }),
    { id: 'c2_bau', t: 'chest', x: 9, y: 4, loot: [['elixir', 1], ['racao', 4]], lock: 14 }] });

// =================== MINAS DE DRAKMOR (nível 1) ===================
G.D.MAPS.minas_drakmor = {
  id: 'minas_drakmor', name: 'Minas de Drakmor', region: R4, biome: 'mine', nat: 'cave', wall: 'mine', floor: 'dirt', herda: 1, dark: 0.6, music: 'masmorra', discXP: 260, lvl: [12, 14],
  legend: { 'ρ': [null, 'rail'], 'κ': [null, 'cart'], 'χ': [null, 'crystal'], 'τ': [null, 'torch'], 'δ': ['dirt', null], 'ω': [null, 'barrel'], 'ξ': [null, 'crate'] },
  ascii: () => {
    const p = W().Painter(60, 48, '#'); const sala = (x, y, w, h, c) => p.rect(x, y, w, h, c || '}');
    sala(22, 37, 16, 8, 'δ'); sala(29, 45, 2, 2, 'δ'); sala(27, 14, 6, 24, 'δ'); sala(20, 22, 20, 9, 'δ'); // entrada, galeria, cruzamento
    sala(4, 22, 13, 10); sala(16, 25, 5, 3, 'δ'); sala(8, 15, 3, 8); sala(4, 4, 13, 11, 'δ'); // toca dos kobolds, subida, refeitório
    sala(39, 25, 6, 3, 'δ'); sala(43, 20, 13, 13, 'δ'); sala(49, 14, 2, 7, 'δ'); sala(42, 4, 14, 11, 'δ'); // oficina e depósito
    sala(19, 14, 7, 6, 'δ'); sala(26, 17, 1, 1, 'δ');                                  // escritório do capataz (rocha rachada)
    sala(28, 6, 4, 8, 'δ');                                                           // túnel lacrado
    sala(38, 40, 4, 3); sala(41, 35, 15, 10); sala(18, 40, 5, 3); sala(4, 35, 15, 10);  // poço dos vermes e galeria alagada
    p.rugas('}δ', 23, 0.4, [[29, 13, 4], [50, 19, 3], [26, 17, 2], [29, 46, 2], [29, 5, 3]]);
    p.rect(6, 37, 6, 5, '~').rect(5, 38, 1, 3, '~').rect(12, 38, 1, 3, '~').set(8, 36, '~').rect(8, 39, 2, 1, 'b').rect(8, 38, 1, 1, 'b').set(8, 37, 'b').set(8, 36, '}');
    // trilhos
    for (let y = 15; y < 45; y++) if (y !== 26) p.set(30, y, 'ρ'); for (let x = 17; x < 44; x++) p.set(x, 26, 'ρ');
    p.set(30, 15, 'κ').set(24, 27, 'κ').set(46, 21, 'κ').set(44, 5, 'κ').set(23, 38, 'κ');
    // escoras, caixotes, cristais
    for (const [x, y] of [[22, 37], [37, 37], [27, 32], [32, 32], [27, 20], [32, 20], [20, 22], [39, 22], [20, 30], [39, 30], [4, 4], [16, 4], [4, 14], [42, 4], [55, 4], [43, 20], [55, 20], [43, 32], [19, 14], [25, 14], [28, 6], [31, 6]]) p.set(x, y, 'τ');
    for (const [x, y] of [[36, 43], [37, 43], [37, 42], [23, 43], [22, 22], [38, 29], [55, 12], [55, 13], [54, 13], [43, 13], [15, 13]]) p.set(x, y, 'ξ');
    for (const [x, y] of [[36, 38], [24, 43], [21, 29], [42, 12], [5, 13], [6, 13]]) p.set(x, y, 'ω');
    for (const [x, y] of [[8, 7], [9, 7], [10, 7], [8, 10], [9, 10], [10, 10]]) p.set(x, y, 'z'); for (const [x, y] of [[8, 6], [10, 6], [8, 11], [10, 11], [9, 8]]) p.set(x, y, '(');
    for (const [x, y] of [[5, 23], [15, 30], [4, 30], [42, 44], [54, 36], [48, 43], [17, 36], [4, 44], [16, 43]]) p.set(x, y, 'G');
    for (const [x, y] of [[55, 43], [43, 36], [18, 37], [4, 36], [16, 22]]) p.set(x, y, 'χ');
    for (const [x, y] of [[7, 24], [12, 29], [6, 29], [13, 24]]) p.set(x, y, 'Z'); p.set(9, 26, ';').set(11, 23, "'").set(50, 39, ';').set(46, 42, ';').set(52, 41, "'");
    p.set(21, 15, 'z').set(22, 15, 'z').set(21, 16, '(').set(24, 14, 'i').set(23, 14, 'i').set(19, 19, 'x');
    p.set(52, 6, 'A').set(53, 6, 'k').set(47, 5, 'x').set(48, 5, 'x').set(47, 10, 'r').set(48, 10, 'r').set(47, 9, 'x');
    return p.rows();
  },
  start: [29, 44, 3],
  ents: [
    { t: 'warp', x: 29, y: 46, w: 2, to: 'forte_drakmor', tx: 46, ty: 10, dir: 0, door: 1 },
    { t: 'warp', x: 29, y: 6, w: 2, to: 'minas_profundas', tx: 28, ty: 42, dir: 3, door: 1, art: 'arco', cor: '#5e3a28' },
    { t: 'save', x: 26, y: 40, art: 'statue' },
    { t: 'sign', x: 28, y: 35, text: 'Oeste: refeitório velho. Leste: oficina e depósito. Norte: TÚNEL PROFUNDO, LACRADO POR ORDEM DA COMPANHIA. Motivo: "gases".' },
    { id: 'md_porta', t: 'gate', x: 28, y: 13, w: 4, key: 'runa_mina', hint: 'Um portão anão, fechado por fora com três voltas de corrente. No centro há um encaixe para uma runa. Do outro lado vem um som, bem baixo: toc, toc, toc.' },
    { id: 'md_capacete', t: 'obj', x: 32, y: 15, art: 'capacete', solid: 1, script: 'capacete_dorrik' },
    // refeitório: as Manoplas
    foe('md_e1', 9, 26, [['kobold', 12], ['kobold', 12], ['kobold', 12]], { wander: 2 }),
    foe('md_e2', 12, 29, [['kobold', 12], ['kobold', 13]], { wander: 1 }),
    foe('md_e3', 11, 12, [['kobold', 13], ['kobold', 12], ['kobold', 12], ['kobold', 12]], { wander: 1, once: 1 }),
    { id: 'md_bau1', t: 'chest', x: 9, y: 5, loot: [['manoplas', 1], ['pocao_superior', 1]] },
    { id: 'md_min1', t: 'item', x: 17, y: 8, item: 'minerio_ferro', n: 1 }, { id: 'md_min2', t: 'item', x: 33, y: 18, item: 'minerio_ferro', n: 1 }, { id: 'md_min3', t: 'item', x: 15, y: 22, item: 'minerio_ferro', n: 1 },
    { id: 'md_bau2', t: 'chest', x: 15, y: 5, loot: [['gen', 12], ['minerio_ferro', 3], ['gold', 120]] },
    // oficina: duas placas e duas vagonetas
    { id: 'md_grade', t: 'gate', x: 49, y: 19, w: 2, flagAll: ['md_p1', 'md_p2'], hint: 'Uma grade ligada por cabos a duas placas de peso, uma em cada canto da oficina. As vagonetas cheias de minério devem servir.' },
    { id: 'md_placa1', t: 'plate', x: 45, y: 22, flag: 'md_p1' }, { id: 'md_placa2', t: 'plate', x: 54, y: 31, flag: 'md_p2' },
    { id: 'md_b1', t: 'block', x: 48, y: 24 }, { id: 'md_b2', t: 'block', x: 51, y: 28 },
    { id: 'md_runa', t: 'obj', x: 44, y: 31, art: 'runa', glifo: 3, color: '#feae34', script: [['say', '', 'Um guincho puxa as vagonetas de volta para o lugar, rangendo.'], ['ent', 'md_b1', 'move', 48, 24], ['ent', 'md_b2', 'move', 51, 28], ['sfx', 'push']] },
    foe('md_e4', 46, 28, [['golem_ferro', 13]], { wander: 1, once: 1 }),
    foe('md_e5', 49, 9, [['golem_ferro', 13], ['kobold', 13], ['kobold', 13]], { wander: 1, once: 1 }),
    { id: 'md_bau3', t: 'chest', x: 53, y: 9, loot: [['gen', 13, 'raro'], ['mithril', 1], ['gold', 200]] },
    { id: 'md_caixotes', t: 'obj', x: 45, y: 8, art: 'none', solid: 1, script: 'caixotes_negros' },
    // escritório do capataz
    racha('md_racha', 26, 17, 'md_racha'),
    { id: 'md_carta', t: 'obj', x: 22, y: 15, art: 'none', keepObj: 1, solid: 1, script: 'carta_gorm' },
    { id: 'md_bau4', t: 'chest', x: 20, y: 18, loot: [['runa_mina', 1], ['gold', 250], ['gema', 1]] },
    foe('md_e6', 30, 24, [['kobold', 13], ['kobold', 13], ['kobold', 12]], { wander: 3 }),
    foe('md_e7', 30, 17, [['elemental_terra', 13]], { wander: 1, once: 1 }),
    // poço dos vermes e galeria alagada
    foe('md_e8', 49, 40, [['verme', 13], ['verme', 13]], { wander: 2, once: 1 }),
    foe('md_e9', 14, 40, [['elemental_terra', 13], ['kobold', 13]], { wander: 1, once: 1 }),
    { id: 'md_bau5', t: 'chest', x: 54, y: 43, loot: [['gen', 13, 'raro'], ['pocao_superior', 2]] },
    { id: 'md_bau6', t: 'chest', x: 5, y: 43, loot: [['eter_maior', 2], ['gema', 2]] },
    { id: 'md_corpo', t: 'obj', x: 53, y: 37, art: 'corpo', look: V('#6b4527', '#3e2731', 'short', AN({ skin: '#c0cbdc', beard: '#3e2731' })), solid: 1, script: [['say', '', 'Um mineiro. No bolso, o contracheque da Companhia: "Descontos: picareta, vela, água, ar." O saldo é negativo.']] },
    veio('md_veio1', 6, 36), veio('md_veio2', 46, 36), veio('md_veio3', 10, 31),
    { id: 'md_trap1', t: 'spikes', x: 31, y: 21, dc: 15, dmg: '4d8' }, { id: 'md_trap2', t: 'spikes', x: 9, y: 18, dc: 15, dmg: '4d8' }, { id: 'md_trap3', t: 'spikes', x: 50, y: 16, dc: 15, dmg: '4d8' },
  ],
};

// =================== O TÚNEL PROFUNDO (nível 2) ===================
G.D.MAPS.minas_profundas = {
  id: 'minas_profundas', name: 'O Túnel Lacrado', region: R4, biome: 'mine', bbiome: 'mine', nat: 'cave', wall: 'cave', floor: 'dirt', herda: 1, dark: 0.72, music: 'masmorra', discXP: 300, lvl: [13, 15], tint: 'rgba(90,30,130,0.12)',
  legend: { 'ρ': [null, 'rail'], 'κ': [null, 'cart'], 'χ': [null, 'crystal'], 'τ': [null, 'torch'], 'δ': ['dirt', null], 'ν': [null, 'voidcrack'], 'λ': ['lava', null], 'ξ': [null, 'crate'], 'Θ': ['stone', null], 'π': ['stone', 'pillar'], 'β': ['stone', 'brazier'], 'ς': ['stone', 'statue'], 'ϲ': [null, 'cauldron'] },
  ascii: () => {
    const p = W().Painter(56, 46, '#'); const sala = (x, y, w, h, c) => p.rect(x, y, w, h, c || '}');
    sala(23, 37, 12, 7, 'δ'); sala(27, 30, 4, 8, 'δ'); sala(20, 22, 18, 9);            // chegada, galeria, cruzamento
    sala(9, 20, 8, 13, 'δ'); sala(16, 25, 5, 3, 'δ');                                 // corpo da guarda
    sala(4, 20, 4, 3); sala(4, 25, 4, 3); sala(4, 30, 4, 3); p.set(8, 21, '}').set(8, 26, '}').set(8, 31, '}'); // celas
    sala(41, 20, 12, 12, 'δ'); sala(37, 25, 5, 3, 'δ');                               // oficina do pó
    sala(5, 5, 11, 9); sala(10, 13, 1, 8, '}');                                       // viga de Dorrik (só uma passagem estreita)
    sala(19, 9, 20, 11, 'Θ'); sala(27, 19, 4, 4, 'Θ'); sala(28, 5, 3, 5, 'Θ');           // salão do portão do dragão
    sala(42, 6, 11, 10); sala(46, 15, 3, 6);                                          // ninho dos vermes
    p.rugas('}δ', 31, 0.4, [[8, 21, 2], [8, 26, 2], [8, 31, 2], [10, 17, 3], [29, 8, 3], [28, 44, 2]]);
    for (let y = 24; y < 43; y++) p.set(29, y, 'ρ'); for (let x = 17; x < 42; x++) p.set(x, 26, 'ρ');
    p.set(33, 41, 'κ').set(24, 23, 'κ').set(50, 30, 'κ');
    for (const [x, y] of [[23, 37], [34, 37], [27, 32], [30, 34], [9, 20], [16, 32], [41, 20], [52, 20], [20, 22]]) p.set(x, y, 'τ');
    for (const [x, y] of [[19, 9], [38, 9], [19, 19], [38, 19], [24, 12], [33, 12], [24, 16], [33, 16]]) p.set(x, y, 'π');
    for (const [x, y] of [[26, 10], [32, 10], [21, 14], [36, 14]]) p.set(x, y, 'β'); p.set(27, 10, 'ς').set(31, 10, 'ς');
    for (const [x, y] of [[21, 28], [36, 23], [34, 29], [24, 30], [43, 7], [51, 13], [6, 12], [14, 6], [50, 21], [25, 42]]) p.set(x, y, 'χ');
    for (const [x, y] of [[33, 24], [23, 25], [32, 28], [47, 10], [44, 14], [45, 23]]) p.set(x, y, 'ν');
    for (const [x, y] of [[43, 22], [43, 24], [47, 22]]) p.set(x, y, 'ϲ'); p.set(49, 24, 'z').set(50, 24, 'z').set(49, 25, '(').set(52, 26, 'ξ').set(52, 27, 'ξ').set(51, 31, 'ξ').set(52, 31, 'ξ').set(41, 31, 'r').set(42, 31, 'r');
    p.rect(44, 29, 4, 2, 'λ');
    for (const [x, y] of [[5, 5], [15, 13], [52, 6], [42, 15], [37, 30]]) p.set(x, y, 'G');
    for (const [x, y] of [[7, 8], [12, 11], [48, 8], [45, 12], [10, 30], [5, 31], [26, 24]]) p.set(x, y, ';');
    p.set(15, 21, '<').set(15, 22, '<').set(13, 31, 'z').set(12, 31, '(');
    return p.rows();
  },
  start: [28, 41, 3],
  ents: [
    { t: 'warp', x: 28, y: 43, w: 2, to: 'minas_drakmor', tx: 29, ty: 7, dir: 0, door: 1 },
    { t: 'warp', x: 28, y: 5, w: 3, to: 'ninho_ignaroth', tx: 23, ty: 38, dir: 3, door: 1, art: 'arco', cor: '#c9862e' },
    { t: 'save', x: 25, y: 39, art: 'statue' },
    { id: 'mp_voz', t: 'trigger', x: 27, y: 36, w: 4, cond: '!flag:mp_voz', script: 'tunel_vozes' },
    { id: 'mp_portao', t: 'gate', x: 28, y: 8, w: 3, key: 'chave_mina', hint: 'Um portão de bronze com um dragão adormecido em relevo. O metal está quente. A fechadura é nova: alguém trocou, faz pouco tempo.' },
    // celas
    { id: 'mp_cela1', t: 'gate', x: 8, y: 21, w: 1, flag: 'celas_abertas', hint: 'Uma grade trancada. A alavanca deve ficar com os guardas.' },
    { id: 'mp_cela2', t: 'gate', x: 8, y: 26, w: 1, flag: 'celas_abertas', hint: 'Uma grade trancada. A alavanca deve ficar com os guardas.' },
    { id: 'mp_cela3', t: 'gate', x: 8, y: 31, w: 1, flag: 'celas_abertas', hint: 'Uma grade trancada. A alavanca deve ficar com os guardas.' },
    { id: 'mp_alavanca', t: 'lever', x: 15, y: 30, flag: 'celas_abertas' },
    npc('preso1', 5, 21, { cond: '!flag:mineiros_livres', dlg: 'presos_dk', dir: 2 }), npc('preso2', 5, 26, { cond: '!flag:mineiros_livres', dlg: 'presos_dk', dir: 2 }), npc('preso3', 5, 31, { cond: '!flag:mineiros_livres', dlg: 'presos_dk', dir: 2 }),
    foe('mp_e1', 13, 25, [['golem_ferro', 14], ['kobold', 13], ['kobold', 13]], { wander: 1, once: 1 }),
    foe('mp_e2', 29, 26, [['elemental_terra', 14], ['elemental_terra', 13]], { wander: 1, once: 1 }),
    // o que restou da viga
    racha('mp_racha', 10, 17, 'mp_racha'),
    { id: 'mp_dorrik', t: 'obj', x: 10, y: 8, art: 'corpo', look: V('#6b4527', '#a8452a', 'wild', AN({ skin: '#c0cbdc', beard: '#a8452a', hat: { t: 'helm', c: '#8a93a8' } })), solid: 1, script: 'dorrik' },
    { id: 'mp_viga1', t: 'obj', x: 9, y: 7, art: 'rubble', solid: 1, text: 'A viga mestra, partida ao meio. Há marcas de mãos na madeira, fundas, como se alguém a tivesse segurado por muito tempo.' },
    { id: 'mp_viga2', t: 'obj', x: 11, y: 7, art: 'rubble', solid: 1, text: 'Pedra e madeira. O desabamento parou exatamente aqui.' },
    { id: 'mp_bau1', t: 'chest', x: 14, y: 10, loot: [['gen', 14, 'raro'], ['mithril', 2]] },
    // oficina do pó negro
    foe('mp_e3', 46, 26, [['cultista', 13], ['cultista', 13], ['inquisidor', 14]], { wander: 1, once: 1 }),
    { id: 'mp_diario', t: 'obj', x: 50, y: 24, art: 'none', keepObj: 1, solid: 1, script: 'diario_po' },
    { id: 'mp_calha', t: 'obj', x: 45, y: 28, art: 'none', solid: 1, script: 'calha_lava' },
    { id: 'mp_bau2', t: 'chest', x: 51, y: 28, loot: [['gen', 14, 'raro'], ['pocao_superior', 2], ['gold', 300]] },
    foe('mp_e4', 47, 11, [['verme', 14], ['verme', 14], ['verme', 13]], { wander: 2, once: 1 }),
    { id: 'mp_bau3', t: 'chest', x: 51, y: 8, loot: [['gen', 14, 'epico'], ['gema', 3]] },
    // Gorm
    { id: 'mp_gorm', t: 'enemy', x: 29, y: 13, mon: 'gorm', group: [['gorm', 14], ['golem_ferro', 13]], boss: 1, once: 1, flag: 'gorm_morto', script: 'gorm_antes', after: 'gorm_depois', wander: 0 },
    { id: 'mp_trap1', t: 'spikes', x: 28, y: 33, dc: 15, dmg: '4d8' }, { id: 'mp_trap2', t: 'spikes', x: 39, y: 27, dc: 15, dmg: '4d8' }, { id: 'mp_trap3', t: 'spikes', x: 29, y: 20, dc: 15, dmg: '4d8' },
  ],
};

// =================== NINHO DE IGNAROTH ===================
G.D.MAPS.ninho_ignaroth = {
  id: 'ninho_ignaroth', name: 'Ninho de Ignaroth', region: R4, biome: 'volcano', bbiome: 'volcano', nat: 'obsidian', wall: 'cave', floor: 'obsidian', dark: 0.42, music: 'masmorra', discXP: 350, lvl: [14, 16], tint: 'rgba(160,40,10,0.10)',
  legend: { 'λ': ['lava', null], 'θ': ['obsidian', null], 'ω': ['obsidian', 'boulder'], 'σ': ['obsidian', 'skull'], 'β': ['obsidian', 'brazier'], 'π': ['obsidian', 'pillar_b'], 'ℵ': ['rune', null], 'ο': ['obsidian', 'bones'], 'μ': ['bridge', null] },
  ascii: () => {
    const p = W().Painter(48, 44, '#');
    p.rect(3, 3, 42, 38, 'λ');
    const ilha = (cx, cy, rx, ry, c) => { for (let y = 0; y < 44; y++) for (let x = 0; x < 48; x++) if (p.get(x, y) === 'λ' && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (hash2(x, y, 9) - 0.5) * 0.22 < 1) p.set(x, y, c || 'θ'); };
    ilha(23.5, 38, 8, 4); p.rect(20, 36, 8, 5, 'θ');                   // chegada
    p.rect(23, 30, 2, 7, 'θ'); ilha(23.5, 28, 11, 3.6);                // ilha do meio
    ilha(9, 23, 6, 5); p.rect(12, 25, 4, 2, 'θ');                       // braço oeste
    ilha(38, 23, 6, 5); p.rect(32, 25, 4, 2, 'θ');                      // braço leste
    p.rect(23, 19, 2, 7, 'μ');                                         // ponte anã
    ilha(23.5, 11, 15, 7.6);                                           // ninho
    for (let y = 6; y < 17; y++) for (let x = 14; x < 34; x++) { const d = ((x - 23.5) / 6) ** 2 + ((y - 11) / 3.6) ** 2; if (d < 1 && d > 0.6) p.set(x, y, 'ℵ'); }
    p.rect(23, 3, 2, 3, 'θ');
    for (const [x, y] of [[21, 37], [26, 37], [20, 19 + 7], [27, 26]]) p.set(x, y, 'β');
    for (const [x, y] of [[13, 9], [34, 9], [14, 14], [33, 14]]) p.set(x, y, 'π');
    for (const [x, y] of [[7, 21], [40, 26], [16, 28], [31, 28]]) p.set(x, y, 'ω');
    for (const [x, y] of [[17, 15], [30, 15], [19, 29], [8, 26], [38, 20]]) p.set(x, y, 'ο'); p.set(29, 27, 'σ').set(16, 12, 'σ').set(36, 25, 'σ');
    p.rect(23, 41, 2, 1, 'θ');
    return p.rows();
  },
  start: [23, 38, 3],
  ents: [
    { t: 'warp', x: 23, y: 41, w: 2, to: 'minas_profundas', tx: 28, ty: 6, dir: 0, door: 1 },
    { t: 'warp', x: 23, y: 3, to: 'forte_drakmor', tx: 10, ty: 10, dir: 0, door: 1, art: 'boca', cond: 'flag:ignaroth_fim', lockMsg: 'Uma passagem estreita, por onde entra ar frio. O dragão não vai deixar vocês chegarem até ela.' },
    { t: 'save', x: 21, y: 39, art: 'statue' },
    { t: 'sign', x: 26, y: 35, text: 'Placa anã, meio derretida: "Daqui em diante, ele é o dono da casa. Bata palmas. Não leve nada."' },
    { id: 'ni_ponte', t: 'gate', x: 23, y: 22, w: 2, flagAll: ['ni_al1', 'ni_al2'], hint: 'Uma grade anã fecha a ponte. Duas correntes grossas saem dela sobre a lava: uma para o oeste, outra para o leste.' },
    { id: 'ni_alav1', t: 'lever', x: 8, y: 22, flag: 'ni_al1' }, { id: 'ni_alav2', t: 'lever', x: 39, y: 22, flag: 'ni_al2' },
    foe('ni_e1', 20, 28, [['salamandra', 14], ['salamandra', 13]], { wander: 1, once: 1 }),
    foe('ni_e2', 10, 24, [['salamandra', 14], ['salamandra', 14], ['salamandra', 13]], { wander: 1, once: 1 }),
    foe('ni_e3', 37, 24, [['elemental_terra', 14], ['salamandra', 14]], { wander: 1, once: 1 }),
    { id: 'ni_bau1', t: 'chest', x: 6, y: 24, loot: [['gen', 14, 'raro'], ['pocao_superior', 2]] },
    { id: 'ni_bau2', t: 'chest', x: 41, y: 22, loot: [['gen', 14, 'raro'], ['elixir', 1], ['fenix', 1]] },
    { id: 'ni_dragao', t: 'enemy', x: 23, y: 11, mon: 'ignaroth', group: [['ignaroth', 16]], escala: 2, boss: 1, once: 1, flag: 'ignaroth_morto', cond: '!flag:ignaroth_purificado', script: 'ignaroth_antes', after: 'ignaroth_depois', wander: 0 },
    npc('ignaroth_npc', 23, 11, { escala: 2, who: 'ignaroth_p', dlg: 'ignaroth_salvo', cond: 'flag:ignaroth_purificado', dir: 0 }),
    { id: 'ni_selo', t: 'obj', x: 23, y: 8, art: 'seal', script: 'selo_dragao' },
    { id: 'ni_ouro1', t: 'obj', x: 18, y: 7, art: 'ouro', text: 'Moedas de reinos que já não existem. Algumas estão mornas, como se alguém dormisse em cima delas. Alguém dorme.' },
    { id: 'ni_ouro2', t: 'obj', x: 29, y: 7, art: 'ouro', text: 'Uma montanha de moedas, taças e um penico de prata.' }, { id: 'ni_ouro3', t: 'obj', x: 19, y: 6, art: 'ouro' }, { id: 'ni_ouro4', t: 'obj', x: 28, y: 6, art: 'ouro' }, { id: 'ni_ouro5', t: 'obj', x: 30, y: 8, art: 'ouro' }, { id: 'ni_ouro6', t: 'obj', x: 17, y: 8, art: 'ouro' },
    { id: 'ni_bau3', t: 'chest', x: 27, y: 6, loot: [['orbe_ezren', 1], ['gold', 600]], cond: 'flag:ignaroth_fim' },
    { id: 'ni_bau4', t: 'chest', x: 20, y: 6, loot: [['gen', 15, 'epico'], ['gema', 4], ['gold', 400]], cond: 'flag:ignaroth_fim' },
    { id: 'ni_trap1', t: 'spikes', x: 24, y: 33, dc: 15, dmg: '4d8' }, { id: 'ni_trap2', t: 'spikes', x: 13, y: 26, dc: 15, dmg: '4d8' }, { id: 'ni_trap3', t: 'spikes', x: 33, y: 26, dc: 15, dmg: '4d8' },
  ],
};
} // fim do escopo

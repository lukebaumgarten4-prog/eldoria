// =====================================================================
//  ELDORIA · mapas — utilitários + Região 1: Vila de Pedra Clara
//  Mapas são montados pelo "pintor" (coordenadas) ou pelo gerador de
//  regiões selvagens. Entidades: npc, sign, board, warp, chest, save,
//  enemy, item, trigger, obj, lever, gate, plate, block, cracked, thorns,
//  spikes, mirror, beam, seal...
// =====================================================================
G.D.MAPS = {};
G.D.PEOPLE = {};
{ // escopo próprio
// ---------- aparência de NPCs ----------
const V = (top, hair, hs, o) => Object.assign({ top, hair, hairStyle: hs || 'short', bottom: '#5e3a28', boots: '#3e2731' }, o || {});
const P = G.D.PEOPLE;
const person = (id, n, look) => (P[id] = { n, look });
person('bram', 'Ancião Bram', V('#6b4527', '#e6e0d4', 'bald', { beard: '#e6e0d4', robe: true, robeColor: '#5e3a24', skin: '#e8b48a', weapon: 'staff', orb: '#feae34', belt: '#feae34' }));
person('marta', 'Marta', V('#a22633', '#8f563b', 'bun', { skin: '#f6cfa8', robe: true, robeColor: '#7a3b2a', belt: '#f4ecd8', blush: 1 }));
person('tobias', 'Tobias', V('#2a8f8a', '#3e2731', 'short', { skin: '#e8a77e', beard: '#3e2731', belt: '#feae34', hat: { t: 'cap', c: '#1d6b6e' } }));
person('hugo', 'Ferreiro Hugo', V('#5e3a28', '#1a1423', 'bald', { skin: '#c0805a', beard: '#1a1423', sleeves: 'skin', belt: '#3e2731', wide: 1, weapon: 'hammer' }));
person('maren', 'Irmã Maren', V('#f4ecd8', '#c0cbdc', 'none', { skin: '#f6cfa8', robe: true, robeColor: '#e6dcc4', trim: '#feae34', hat: { t: 'hood', c: '#c9bba3' } }));
person('aldric', 'Mestre Aldric', V('#3a4466', '#c0cbdc', 'short', { skin: '#e8a77e', beard: '#c0cbdc', pads: '#8a93a8', belt: '#5e3a24', weapon: 'sword', cape: '#5d2a2a' }));
person('sila', 'Sila, agente da Guilda', V('#124e89', '#a8452a', 'ponytail', { skin: '#f6cfa8', belt: '#feae34', cape: '#0e3a6a', hat: { t: 'cap', c: '#feae34' } }));
person('lucia', 'Lúcia', V('#c9a86a', '#6b4527', 'long', { skin: '#f6cfa8', robe: true, robeColor: '#8f6c3a' }));
person('teo', 'Téo', V('#e43b44', '#c9862e', 'short', { skin: '#f6cfa8', small: 1, blush: 1 }));
person('joran', 'Velho Joran', V('#5a6988', '#e6e0d4', 'bald', { skin: '#e8b48a', beard: '#e6e0d4', weapon: 'staff', orb: '#8f563b' }));
person('fazendeiro', 'Fazendeiro Ivo', V('#8f6c3a', '#5e3a28', 'short', { skin: '#e8a77e', hat: { t: 'straw', c: '#a22633' } }));
person('guarda', 'Guarda Bento', V('#3a4466', '#3e2731', 'short', { skin: '#e8a77e', pads: '#8a93a8', hat: { t: 'helm', c: '#8a93a8' }, weapon: 'spear' }));
person('rosa', 'Dona Rosa', V('#c9a86a', '#8f563b', 'bun', { skin: '#e8a77e', robe: true, robeColor: '#8f6c3a', belt: '#a22633', blush: 1 }));
person('crianca', 'Nina', V('#d68ee8', '#1a1423', 'braids', { skin: '#c0805a', small: 1, blush: 1 }));
person('bebado', 'Gaspar', V('#733e39', '#5e3a28', 'wild', { skin: '#e8a77e', blush: 1, beard: '#5e3a28' }));
person('acolito', 'Acólito da Mão Cinzenta', V('#2b1636', '#1a1423', 'short', { robe: true, robeColor: '#1f1028', trim: '#feae34', hat: { t: 'hood', c: '#2b1636' }, emblem: '#feae34', weapon: 'dagger' }));
person('elina', 'Elina', null); person('dagna', 'Dagna', null); // definidas em 15-data-companions
G.D.NPCLOOK = V;

// ---------- ajudantes ----------
const W = () => G.S.World;
// interior: parede de 2 linhas no topo, saída no meio da parede de baixo
function interior(o) {
  const w = o.w, h = o.h, ex = o.ex != null ? o.ex : Math.floor(w / 2);
  G.D.MAPS[o.id] = Object.assign({
    region: o.region || 'Pedra Clara', biome: 'house', wall: o.wall || 'wood', floor: o.floorG || 'wood', nat: o.floorG || 'wood', inside: true, safe: true, music: o.music,
    ascii: () => {
      const Pn = W().Painter(w, h, o.fl || '_');
      Pn.rect(0, 0, w, 2, '#'); Pn.rect(0, 0, 1, h, '#'); Pn.rect(w - 1, 0, 1, h, '#'); Pn.rect(0, h - 1, w, 1, '#');
      Pn.set(ex, h - 1, o.fl || '_');
      if (o.paint) o.paint(Pn);
      return Pn.rows();
    },
    exit: [ex, h - 1],
  }, o, { ents: [{ t: 'warp', x: ex, y: h - 1, to: o.to[0], tx: o.to[1], ty: o.to[2], dir: 0, door: 1 }].concat(o.ents || []) });
}
G.D.interior = interior;
const npc = (id, x, y, o) => Object.assign({ id, t: 'npc', x, y, dir: 0, dlg: id, who: o && o.who ? o.who : id }, o || {});

// =================== VILA DE PEDRA CLARA ===================
G.D.MAPS.pedra_clara = {
  id: 'pedra_clara', name: 'Vila de Pedra Clara', region: 'Pedra Clara', biome: 'village', nat: 'grass', music: 'vila', town: true, safe: true, bdef: 'thatch',
  start: [28, 22, 3],
  ascii: () => {
    const p = W().Painter(56, 42, '.');
    p.border('T', 2, [[27, 39, 2, 3]]);
    // lago a oeste
    p.rect(3, 3, 5, 6, '~').rect(4, 2, 3, 1, '~').rect(2, 5, 1, 3, '~').rect(8, 5, 1, 2, '~');
    p.set(4, 4, 'y').set(6, 7, 'y').set(3, 8, 'q').set(7, 3, 'q').set(8, 4, 'q').set(2, 4, 'q');
    // praça
    p.rect(19, 16, 19, 9, '=');
    p.line(27, 8, 27, 16, '=', 2);
    p.line(27, 24, 27, 41, ':', 2);
    // casas
    p.house('bram', 24, 3, 8, 3, 4, 'red', 2);
    p.house('inn', 7, 11, 11, 3, 6, 'thatch', 2);
    p.house('loja', 38, 11, 7, 3, 3, 'green', 1);
    p.house('ferreiro', 38, 26, 7, 2, 2, 'stone', 1);
    p.house('capela', 7, 25, 9, 3, 4, 'temple', 2);
    p.house('casa1', 19, 28, 6, 2, 3, 'thatch', 1);
    p.house('casa2', 31, 28, 6, 2, 2, 'red', 1);
    // caminhos até as portas
    p.line(13, 16, 13, 18, '=').line(13, 18, 19, 18, '=');
    p.line(41, 15, 41, 17, '=').line(37, 17, 41, 17, '=');
    p.line(11, 30, 11, 31, ':').line(11, 31, 40, 31, ':');
    p.line(40, 29, 40, 31, ':');
    // forja ao ar livre
    p.set(45, 27, 'k').set(45, 28, 'A').set(37, 28, 'r').set(37, 27, 'x');
    // cemitério e cripta
    p.frame(41, 2, 13, 10, 'f'); p.rect(46, 11, 2, 1, ':');
    p.house('cripta', 45, 3, 5, 1, 2, 'stone', 1);
    for (const [gx, gy] of [[43, 6], [45, 7], [50, 6], [52, 7], [43, 9], [46, 9], [49, 9], [51, 9], [44, 4], [52, 4]]) p.set(gx, gy, 'g');
    p.set(47, 8, ':').set(47, 7, ':').set(47, 6, ':').set(47, 5, ':').set(46, 10, ':').set(47, 10, ':').set(47, 9, ':');
    p.line(46, 12, 46, 15, ':').line(37, 15, 46, 15, ':');
    // campo de treino
    p.frame(46, 17, 8, 7, 'f'); p.rect(47, 18, 6, 5, ':'); p.set(46, 20, ':');
    p.set(48, 19, 'K').set(51, 19, 'K').set(48, 22, 'K').set(52, 21, '<');
    p.line(38, 20, 46, 20, ':');
    // fazenda
    p.frame(3, 33, 14, 7, 'f'); p.rect(4, 34, 12, 5, 'X'); p.set(16, 36, ':'); p.set(9, 36, 'K'); p.line(17, 36, 26, 36, ':');
    p.set(18, 34, 'h').set(19, 34, 'h').set(18, 38, 'h');
    // enfeites da praça
    p.set(31, 19, 'S'); p.set(24, 21, 'w');
    for (const [lx, ly] of [[19, 16], [37, 16], [19, 24], [37, 24], [26, 9], [29, 9]]) p.set(lx, ly, 'L');
    p.set(34, 18, 'm').set(34, 22, 'm').set(22, 18, 'e').set(22, 22, 'e');
    p.set(17, 19, 'x').set(17, 20, 'r');
    // árvores e flores espalhadas
    p.scatter(2, 2, 52, 38, 'T', 0.05, 11);
    p.scatter(2, 2, 52, 38, ',', 0.06, 12);
    p.scatter(2, 2, 52, 38, 'B', 0.025, 13);
    p.scatter(2, 2, 52, 38, '"', 0.04, 14);
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 27, y: 41, w: 2, to: 'campos', tx: 30, ty: 2, dir: 0 },
    { t: 'warp', x: 28, y: 7, to: 'pc_bram', tx: 6, ty: 7, dir: 3, door: 1 },
    { t: 'warp', x: 13, y: 15, to: 'pc_estalagem', tx: 8, ty: 9, dir: 3, door: 1 },
    { t: 'warp', x: 41, y: 14, to: 'pc_loja', tx: 5, ty: 6, dir: 3, door: 1 },
    { t: 'warp', x: 40, y: 28, to: 'pc_ferreiro', tx: 5, ty: 6, dir: 3, door: 1 },
    { t: 'warp', x: 11, y: 29, to: 'pc_capela', tx: 6, ty: 10, dir: 3, door: 1 },
    { t: 'warp', x: 22, y: 30, to: 'pc_casa1', tx: 4, ty: 5, dir: 3, door: 1 },
    { t: 'warp', x: 33, y: 30, to: 'pc_casa2', tx: 4, ty: 5, dir: 3, door: 1 },
    { t: 'warp', x: 47, y: 4, to: 'cripta1', tx: 15, ty: 21, dir: 3, door: 1, cond: 'flag:cripta_aberta', lockMsg: 'O portão da cripta está trancado com correntes. O Ancião Bram guarda a chave.' },
    { t: 'save', x: 31, y: 19, art: 'none', keepObj: 1 },
    { t: 'board', x: 21, y: 17, town: 'pedra_clara' },
    { t: 'sign', x: 26, y: 25, text: 'Vila de Pedra Clara. Ao sul: Campos e a Estrada Real para Valdoria. A nordeste: o cemitério.' },
    { t: 'sign', x: 16, y: 17, text: 'Estalagem do Javali Dourado — camas quentes e ensopado. Fale com Marta.' },
    { t: 'sign', x: 45, y: 21, text: 'Campo de treino. Quer entender sua classe e sua árvore de habilidades? Fale com o Mestre Aldric.' },
    npc('bram_praca', 29, 21, { who: 'bram', look: P.bram.look, name: P.bram.n, dlg: 'bram_intro', cond: '!flag:intro_ok', dir: 1 }),
    npc('aldric', 49, 20, { who: 'aldric', look: P.aldric.look, name: P.aldric.n, dir: 0 }),
    npc('sila', 20, 17, { who: 'sila', look: P.sila.look, name: P.sila.n, dir: 0 }),
    npc('guarda', 29, 26, { who: 'guarda', look: P.guarda.look, name: P.guarda.n, dir: 0 }),
    npc('rosa', 13, 36, { who: 'rosa', look: P.rosa.look, name: P.rosa.n, wander: 2 }),
    npc('crianca', 25, 19, { who: 'crianca', look: P.crianca.look, name: P.crianca.n, wander: 3 }),
    npc('teo', 24, 23, { who: 'teo', look: P.teo.look, name: P.teo.n, wander: 2, cond: 'qdone:menino_perdido' }),
    npc('elina_capela', 13, 31, { who: 'elina', name: 'Elina', look: null, lookFrom: 'elina', dlg: 'elina_fora', cond: ['flag:intro_ok', '!comp:elina'], dir: 3 }),
  ],
};
// interiores
interior({ id: 'pc_estalagem', name: 'Estalagem do Javali Dourado', w: 17, h: 11, ex: 8, to: ['pedra_clara', 13, 16], music: 'vila',
  paint: (p) => { p.rect(1, 2, 15, 8, '_'); p.rect(2, 3, 5, 1, 'n'); p.set(1, 2, 'i').set(2, 2, 'i').set(6, 2, 'r').set(7, 2, 'r'); p.set(10, 4, 'z').set(10, 7, 'z').set(13, 4, 'z').set(13, 7, 'z'); p.set(9, 4, '(').set(11, 4, '(').set(12, 7, '(').set(14, 4, '('); p.set(15, 2, 'U').set(15, 4, 'U').set(15, 6, 'U'); p.set(1, 8, 'v'); p.set(3, 2, 't').set(11, 2, 't'); p.set(7, 6, ')'); p.set(1, 9, 'x'); },
  ents: [npc('marta', 4, 2, { who: 'marta', look: P.marta.look, name: P.marta.n, dir: 0 }), npc('bebado', 11, 7, { who: 'bebado', look: P.bebado.look, name: P.bebado.n, dir: 1 }),
    npc('dagna_inn', 14, 5, { who: 'dagna', name: 'Dagna', lookFrom: 'dagna', dlg: 'dagna', cond: '!comp:dagna', dir: 1 }),
    { t: 'warp', x: 1, y: 8, to: 'porao', tx: 2, ty: 3, dir: 0, cond: 'flag:porao_aberto', lockMsg: 'A porta do porão está trancada. Marta comentou algo sobre ratos lá embaixo...' }] });
interior({ id: 'pc_loja', name: 'Armazém do Tobias', w: 11, h: 8, ex: 5, to: ['pedra_clara', 41, 15],
  paint: (p) => { p.rect(2, 3, 7, 1, 'n'); p.set(1, 2, 'i').set(2, 2, 'i').set(3, 2, 'i').set(7, 2, 'i').set(8, 2, 'i').set(9, 2, 'i'); p.set(1, 5, 'x').set(1, 6, 'r').set(9, 5, 'p').set(9, 6, 'x'); },
  ents: [npc('tobias', 5, 2, { who: 'tobias', look: P.tobias.look, name: P.tobias.n, dir: 0 })] });
interior({ id: 'pc_ferreiro', name: 'Forja do Hugo', w: 11, h: 8, ex: 5, to: ['pedra_clara', 40, 29], wall: 'stonehouse', floorG: 'stone', fl: '+',
  paint: (p) => { p.set(2, 2, 'k').set(3, 3, 'A').set(8, 2, '<').set(9, 2, '<').set(1, 5, 'r').set(9, 5, 'x').set(4, 2, 't'); },
  ents: [npc('hugo', 5, 3, { who: 'hugo', look: P.hugo.look, name: P.hugo.n, dir: 0 })] });
interior({ id: 'pc_capela', name: 'Capela da Aurora', w: 13, h: 12, ex: 6, to: ['pedra_clara', 11, 30], wall: 'stonehouse', floorG: 'marble', fl: ']',
  paint: (p) => { p.set(6, 2, 'a').set(4, 2, '!').set(8, 2, '!').set(2, 2, 'N').set(10, 2, 'N'); for (const y of [5, 7, 9]) { p.set(3, y, 'e').set(4, y, 'e').set(8, y, 'e').set(9, y, 'e'); } p.set(1, 3, 'p').set(11, 3, 'p').set(3, 2, 't').set(9, 2, 't'); p.line(6, 3, 6, 10, '['); },
  ents: [npc('maren', 6, 3, { who: 'maren', look: P.maren.look, name: P.maren.n, dir: 0 }), npc('elina_cap', 9, 4, { who: 'elina', name: 'Elina', lookFrom: 'elina', dlg: 'elina_capela', cond: ['!comp:elina', '!flag:intro_ok'], dir: 1 })] });
interior({ id: 'pc_bram', name: 'Casa do Ancião', w: 13, h: 9, ex: 6, to: ['pedra_clara', 28, 8],
  paint: (p) => { p.set(1, 2, '$').set(2, 2, 'i').set(3, 2, 'i').set(10, 2, 'U').set(11, 2, 'i'); p.set(5, 4, 'z').set(6, 4, 'z').set(5, 3, '(').set(7, 4, '('); p.set(1, 6, 'x').set(11, 6, 'p').set(4, 2, 't').set(8, 2, 't'); p.rect(4, 6, 5, 1, ')'); },
  ents: [npc('bram', 6, 3, { who: 'bram', look: P.bram.look, name: P.bram.n, dir: 0, cond: 'flag:intro_ok' }), { t: 'obj', x: 1, y: 2, art: 'none', keepObj: 1, script: [['say', '', 'Livros sobre a história da vila. Um deles fala da "Pedra Clara": o grande monólito branco da praça teria sido erguido por cavaleiros de armadura dourada há quinhentos anos.'], ['lore', 'pedra_clara']] }] });
interior({ id: 'pc_casa1', name: 'Casa de Lúcia', w: 9, h: 7, ex: 4, to: ['pedra_clara', 22, 31],
  paint: (p) => { p.set(1, 2, 'U').set(7, 2, 'i').set(4, 3, 'z').set(3, 3, '(').set(1, 4, 'p').set(7, 4, 'x'); },
  ents: [npc('lucia', 5, 3, { who: 'lucia', look: P.lucia.look, name: P.lucia.n, dir: 0 }), npc('tome_casa', 3, 3, { who: 'tome', dir: 0, keepObj: 1, cond: ['qdone:mq5', 'flag:tome_sabe'] })] });
interior({ id: 'pc_casa2', name: 'Casa de Joran', w: 9, h: 7, ex: 4, to: ['pedra_clara', 33, 31],
  paint: (p) => { p.set(7, 2, 'U').set(1, 2, '$').set(2, 2, 'i').set(4, 3, 'z').set(5, 3, '(').set(1, 4, 'r'); },
  ents: [npc('joran', 3, 3, { who: 'joran', look: P.joran.look, name: P.joran.n, dir: 0 })] });

// =================== PORÃO DA ESTALAGEM (masmorra pequena) ===================
G.D.MAPS.porao = {
  id: 'porao', name: 'Porão do Javali Dourado', region: 'Pedra Clara', biome: 'crypt', nat: 'stone', wall: 'sewer', floor: 'stone', dark: 0.55, music: 'masmorra', lvl: [1, 2],
  ascii: () => {
    const p = W().Painter(22, 14, '#');
    p.rect(1, 2, 6, 4, '+').rect(6, 3, 6, 2, '+').rect(11, 2, 9, 10, '+').rect(3, 6, 2, 6, '+').rect(3, 10, 9, 2, '+');
    p.set(2, 2, 'u'); p.set(12, 3, 'r').set(13, 3, 'r').set(18, 3, 'x').set(18, 10, 'x').set(12, 10, 'r'); p.set(4, 7, 'x');
    p.set(15, 6, ';').set(17, 8, "'"); p.set(1, 3, 't').set(19, 2, 't');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 2, y: 2, to: 'pc_estalagem', tx: 2, ty: 8, dir: 0, door: 1 },
    { id: 'por_r1', t: 'enemy', x: 8, y: 4, mon: 'rato_gigante', group: [['rato_gigante', 1], ['rato_gigante', 1]], wander: 1 },
    { id: 'por_r2', t: 'enemy', x: 4, y: 9, mon: 'rato_gigante', group: [['rato_gigante', 1], ['rato_gigante', 2]], wander: 1 },
    { id: 'por_boss', t: 'enemy', x: 16, y: 6, mon: 'rei_ratos', group: [['rei_ratos', 3], ['rato_gigante', 1], ['rato_gigante', 1]], boss: 1, once: 1, flag: 'rei_ratos_morto' },
    { id: 'por_bau', t: 'chest', x: 18, y: 9, loot: [['pocao', 2], ['gold', 40], ['anel_noivado', 1]] },
  ],
};

// =================== CAMPOS DE PEDRA CLARA (região selvagem) ===================
G.D.MAPS.campos = {
  id: 'campos', name: 'Campos de Pedra Clara', region: 'Pedra Clara', biome: 'field', nat: 'grass', music: 'campo', discXP: 40, lvl: [1, 4],
  gen: {
    w: 64, h: 52, seed: 77, trees: ['tree', 'tree', 'bush', 'pine'], density: 0.3, scale: 0.12,
    ponds: [[48, 14, 5, 3], [14, 40, 4, 3]], shore: 'sand', rivers: [{ pts: [[63, 30], [52, 28], [40, 31], [30, 30], [20, 33], [0, 32]], w: 2 }],
    patches: [{ g: 'grass2', scale: 0.08, th: 0.66, seed: 3 }],
    paths: [[[30, 0], [30, 10], [33, 20], [31, 30], [32, 40], [33, 51]], [[31, 22], [20, 20], [8, 18], [6, 16]], [[32, 12], [44, 10], [52, 8]]],
    pathW: 2, path: 'dirt',
    clear: [[33, 20, 3], [9, 19, 2], [52, 9, 2], [12, 44, 3]],
    stamps: [
      { x: 3, y: 13, rows: ['^^^^^^^', '^^^^^^^', '^^...^^', '??...??'] },
      { x: 49, y: 4, rows: ['ffffff', 'fXXXXf', 'fXXXXf', 'f.KX.f', 'ff..ff'] },
      { x: 10, y: 42, rows: ['o.;.o', '.....', "'.o.;"] },
    ],
    deco: { flower: 0.05, tallgrass: 0.09, rock: 0.015 },
  },
  ents: [
    { t: 'warp', x: 30, y: 0, w: 2, to: 'pedra_clara', tx: 27, ty: 40, dir: 3 },
    { t: 'warp', x: 32, y: 51, w: 3, to: 'estrada', tx: 4, ty: 22, dir: 2, cond: 'flag:estrada_liberada', lockMsg: 'Uma árvore caída e destroços bloqueiam a estrada. O guarda da vila disse que o caminho só será liberado depois que o Ancião Bram der permissão.' },
    { t: 'warp', x: 6, y: 15, to: 'caverna', tx: 5, ty: 22, dir: 3, door: 1, art: 'boca' },
    { t: 'sign', x: 34, y: 9, text: 'Norte: Pedra Clara. Sul: Estrada Real (Valdoria). Oeste: Caverna dos Vagalumes. Leste: sítio do Ivo.' },
    { t: 'sign', x: 9, y: 19, text: 'Caverna dos Vagalumes. Cuidado: morcegos e gosmas.' },
    { id: 'cp_e1', t: 'enemy', x: 24, y: 8, mon: 'slime', group: [['slime', 1], ['slime', 1]], wander: 3, respawn: 1 },
    { id: 'cp_e2', t: 'enemy', x: 40, y: 18, mon: 'slime', group: [['slime', 1], ['slime', 2], ['slime', 1]], wander: 3, respawn: 1 },
    { id: 'cp_e3', t: 'enemy', x: 20, y: 24, mon: 'lobo', group: [['lobo', 2]], wander: 3, respawn: 1 },
    { id: 'cp_e4', t: 'enemy', x: 44, y: 38, mon: 'lobo', group: [['lobo', 2], ['lobo', 2]], wander: 3, respawn: 1 },
    { id: 'cp_e5', t: 'enemy', x: 22, y: 41, mon: 'javali', group: [['javali', 2]], wander: 3, respawn: 1 },
    { id: 'cp_e6', t: 'enemy', x: 54, y: 24, mon: 'javali', group: [['javali', 3], ['lobo', 2]], wander: 2, respawn: 1 },
    { id: 'cp_e7', t: 'enemy', x: 14, y: 30, mon: 'aranha', group: [['aranha', 3]], wander: 2, respawn: 1 },
    { id: 'cp_e8', t: 'enemy', x: 38, y: 46, mon: 'lobo', group: [['lobo', 3], ['lobo', 2], ['javali', 2]], wander: 3, respawn: 1 },
    { id: 'cp_boss', t: 'enemy', x: 56, y: 44, mon: 'presa_cinzenta', group: [['presa_cinzenta', 4], ['lobo', 3], ['lobo', 3]], boss: 1, once: 1, flag: 'presa_morta', cond: 'qactive:lobo_colina', wander: 1 },
    { id: 'cp_bau1', t: 'chest', x: 12, y: 43, loot: [['gen', 2, 'incomum'], ['gold', 35]] },
    { id: 'cp_bau2', t: 'chest', x: 60, y: 47, loot: [['pocao', 2], ['eter', 1], ['gold', 50]] },
    { id: 'cp_bau3', t: 'chest', x: 51, y: 5, loot: [['gen', 3], ['racao', 2]], lock: 12 },
    { id: 'cp_erva1', t: 'item', x: 18, y: 12, item: 'erva_lunar', n: 1 }, { id: 'cp_erva2', t: 'item', x: 45, y: 28, item: 'erva_lunar', n: 1 },
    { id: 'cp_erva3', t: 'item', x: 26, y: 46, item: 'erva_lunar', n: 1 }, { id: 'cp_erva4', t: 'item', x: 58, y: 16, item: 'erva_lunar', n: 1 },
    { id: 'cp_ivo', t: 'npc', x: 52, y: 11, who: 'fazendeiro', name: 'Fazendeiro Ivo', look: P.fazendeiro.look, dlg: 'ivo_campo', dir: 0 },
    { id: 'cp_mercador', t: 'npc', x: 33, y: 22, who: 'mercador', name: 'Mercador Ambulante', look: V('#8f563b', '#5e3a28', 'short', { beard: '#5e3a28', hat: { t: 'straw', c: '#2a6fb0' }, cape: '#2a4f9a' }), dlg: 'mercador', dir: 0 },
  ],
};
// =================== CAVERNA DOS VAGALUMES ===================
G.D.MAPS.caverna = {
  id: 'caverna', name: 'Caverna dos Vagalumes', region: 'Pedra Clara', biome: 'cave', nat: 'cave', wall: 'cave', floor: 'cave', dark: 0.72, music: 'masmorra', discXP: 60, lvl: [2, 4],
  ascii: () => {
    const p = W().Painter(40, 26, '#');
    const room = (x, y, w, h) => p.rect(x, y, w, h, '}');
    room(2, 18, 6, 6); room(7, 20, 8, 2); room(13, 14, 8, 10); room(14, 8, 3, 6); room(9, 3, 12, 6); room(20, 17, 10, 2); room(28, 12, 9, 11); room(30, 4, 6, 8); room(21, 5, 4, 1);
    p.rect(2, 19, 2, 2, '~'); p.set(16, 18, '~').set(17, 18, '~').set(16, 19, '~');
    for (const [x, y] of [[14, 15], [19, 15], [10, 4], [19, 7], [29, 13], [35, 21], [31, 5], [34, 10], [3, 19], [20, 22]]) p.set(x, y, '`');
    for (const [x, y] of [[15, 22], [18, 16], [12, 6], [33, 15], [29, 20]]) p.set(x, y, 'G');
    p.set(11, 4, 'E').set(35, 5, 'E').set(28, 22, 'E').set(5, 19, 'E');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 4, y: 23, to: 'campos', tx: 6, ty: 16, dir: 0, door: 1 },
    { id: 'cv_e1', t: 'enemy', x: 10, y: 21, mon: 'morcego', group: [['morcego', 2], ['morcego', 2]], wander: 2, respawn: 1 },
    { id: 'cv_e2', t: 'enemy', x: 17, y: 20, mon: 'fungo', group: [['fungo', 2], ['fungo', 2], ['slime', 2]], wander: 1, respawn: 1 },
    { id: 'cv_e3', t: 'enemy', x: 15, y: 6, mon: 'fogo_fatuo', group: [['fogo_fatuo', 3], ['morcego', 2]], wander: 2, respawn: 1 },
    { id: 'cv_e4', t: 'enemy', x: 32, y: 17, mon: 'aranha', group: [['aranha', 3], ['aranha', 3]], wander: 2, respawn: 1 },
    { id: 'cv_e5', t: 'enemy', x: 33, y: 8, mon: 'fogo_fatuo', group: [['fogo_fatuo', 4], ['fungo', 3], ['fogo_fatuo', 3]], wander: 1, respawn: 1 },
    { id: 'cv_bau1', t: 'chest', x: 2, y: 18, loot: [['gen', 3, 'incomum'], ['gold', 30]] },
    { id: 'cv_bau2', t: 'chest', x: 36, y: 22, loot: [['lanterna', 1], ['eter', 2]], },
    { id: 'cv_bau3', t: 'chest', x: 31, y: 4, loot: [['gen', 4, 'raro'], ['gold', 80]], lock: 14 },
    { id: 'cv_cog1', t: 'item', x: 9, y: 7, item: 'cogumelo_azul', n: 1 }, { id: 'cv_cog2', t: 'item', x: 36, y: 13, item: 'cogumelo_azul', n: 1 }, { id: 'cv_cog3', t: 'item', x: 13, y: 23, item: 'cogumelo_azul', n: 1 },
    { id: 'cv_erva', t: 'item', x: 20, y: 4, item: 'erva_lunar', n: 2 }, { id: 'cv_min1', t: 'item', x: 35, y: 4, item: 'minerio_ferro', n: 1 }, { id: 'cv_min2', t: 'item', x: 28, y: 20, item: 'minerio_ferro', n: 1 },
    { id: 'cv_flauta', t: 'item', x: 13, y: 20, item: 'flauta_pip', n: 1, cond: ['qactive:menino_perdido', '!flag:teo_salvo'] },
    { id: 'cv_pedra', t: 'obj', x: 21, y: 5, art: 'boulder', solid: 1, cond: '!flag:pedra_movida', script: 'pedra_teo' },
    { id: 'cv_teo', t: 'npc', x: 23, y: 5, who: 'teo', name: 'Téo', look: P.teo.look, dlg: 'teo_caverna', cond: ['qactive:menino_perdido', '!flag:teo_salvo'], dir: 2 },
  ],
};

// =================== CRIPTA DE PEDRA CLARA ===================
G.D.MAPS.cripta1 = {
  id: 'cripta1', name: 'Cripta de Pedra Clara', region: 'Pedra Clara', biome: 'crypt', nat: 'stone', wall: 'crypt', floor: 'stone', dark: 0.7, music: 'masmorra', discXP: 80, lvl: [3, 5],
  ascii: () => {
    const p = W().Painter(32, 24, '#');
    p.rect(12, 16, 8, 6, '+'); p.rect(15, 22, 2, 1, '+'); // entrada
    p.rect(14, 10, 4, 6, '+'); p.rect(4, 8, 24, 3, '+'); // corredor
    p.rect(2, 2, 9, 5, '+'); p.rect(21, 2, 9, 5, '+'); // salas oeste e leste (gradeadas)
    p.set(6, 7, '+').set(25, 7, '+'); // passagens das salas para o corredor
    p.rect(13, 3, 6, 4, '+'); p.rect(15, 7, 2, 1, '+'); // antecâmara (portão)
    p.rect(4, 11, 3, 8, '+'); p.rect(2, 17, 7, 4, '+'); // sala sudoeste
    p.rect(26, 11, 3, 8, '+'); p.rect(23, 17, 7, 4, '+'); // sala sudeste
    for (const [x, y] of [[3, 3], [9, 3], [3, 5], [9, 5], [22, 3], [28, 3], [22, 5], [28, 5]]) p.set(x, y, 'J');
    for (const [x, y] of [[13, 16], [18, 16], [13, 21], [18, 21]]) p.set(x, y, 'I');
    p.set(15, 3, 'v'); p.set(3, 17, ';').set(7, 20, "'").set(24, 20, ';').set(27, 17, "'").set(7, 9, ';').set(24, 10, "'");
    for (const [x, y] of [[12, 17], [19, 17], [2, 6], [29, 6], [13, 8], [18, 8], [2, 18], [29, 18]]) p.set(x, y, 't');
    p.set(10, 2, '>').set(21, 6, '>');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 15, y: 22, w: 2, to: 'pedra_clara', tx: 47, ty: 5, dir: 0, door: 1 },
    { t: 'warp', x: 15, y: 3, to: 'cripta2', tx: 13, ty: 19, dir: 3, door: 1 },
    { id: 'cr1_gate', t: 'gate', x: 15, y: 7, w: 2, flag: 'cr1_portao', key: 'chave_cripta' },
    { id: 'cr1_lev1', t: 'lever', x: 3, y: 19, flag: 'cr1_alavanca_o' },
    { id: 'cr1_lev2', t: 'lever', x: 28, y: 19, flag: 'cr1_alavanca_l' },
    { id: 'cr1_gate_o', t: 'gate', x: 6, y: 7, w: 1, flag: 'cr1_alavanca_o', hint: 'Uma grade enferrujada. Deve haver uma alavanca na ala sudoeste.' },
    { id: 'cr1_gate_l', t: 'gate', x: 25, y: 7, w: 1, flag: 'cr1_alavanca_l', hint: 'Uma grade enferrujada. Deve haver uma alavanca na ala sudeste.' },
    { id: 'cr1_e1', t: 'enemy', x: 15, y: 12, mon: 'esqueleto', group: [['esqueleto', 3], ['esqueleto', 3]], wander: 1, once: 1 },
    { id: 'cr1_e2', t: 'enemy', x: 6, y: 4, mon: 'zumbi', group: [['zumbi', 3], ['esqueleto', 3]], wander: 1, once: 1 },
    { id: 'cr1_e3', t: 'enemy', x: 25, y: 4, mon: 'esqueleto', group: [['esqueleto', 4], ['zumbi', 3], ['esqueleto', 3]], wander: 1, once: 1 },
    { id: 'cr1_e4', t: 'enemy', x: 5, y: 18, mon: 'zumbi', group: [['zumbi', 4], ['zumbi', 3]], wander: 1, once: 1 },
    { id: 'cr1_e5', t: 'enemy', x: 26, y: 18, mon: 'acolito', group: [['acolito', 4], ['esqueleto', 3], ['esqueleto', 3]], wander: 1, once: 1 },
    { id: 'cr1_chave', t: 'chest', x: 22, y: 2, loot: [['chave_cripta', 1], ['gold', 30]] },
    { id: 'cr1_bau1', t: 'chest', x: 5, y: 2, loot: [['gen', 4, 'incomum'], ['pocao', 2]] },
    { id: 'cr1_bau2', t: 'chest', x: 29, y: 20, loot: [['agua_benta', 3], ['gold', 60]] },
    { id: 'cr1_trap1', t: 'spikes', x: 9, y: 9, dc: 12, dmg: '2d6' }, { id: 'cr1_trap2', t: 'spikes', x: 22, y: 9, dc: 12, dmg: '2d6' },
    { id: 'cr1_livro', t: 'obj', x: 2, y: 5, art: 'book', script: [['say', '', 'Um diário de pedreiro, quase desfeito: "Os cavaleiros dourados mandaram cavar fundo. Disseram que a pedra lá embaixo prende algo que nunca deve acordar. Pagaram em ouro e em silêncio."'], ['lore', 'selos']] },
    { t: 'save', x: 16, y: 18, art: 'statue' },
  ],
};
G.D.MAPS.cripta2 = {
  id: 'cripta2', name: 'Cripta — Câmara do Selo', region: 'Pedra Clara', biome: 'crypt', nat: 'stone', wall: 'crypt', floor: 'stone', dark: 0.75, music: 'masmorra', lvl: [4, 5],
  ascii: () => {
    const p = W().Painter(28, 22, '#');
    p.rect(10, 16, 7, 4, '+'); p.rect(12, 20, 3, 1, '+');
    p.rect(12, 11, 3, 5, '+');
    p.rect(3, 9, 21, 3, '+');
    p.rect(3, 3, 5, 6, '+'); p.rect(19, 3, 5, 6, '+');
    p.rect(9, 2, 9, 6, '+'); p.rect(12, 8, 3, 1, '+');
    p.rect(11, 3, 5, 3, '-');
    p.set(13, 4, 'S'); // o Selo de Pedra
    for (const [x, y] of [[9, 2], [17, 2], [9, 7], [17, 7]]) p.set(x, y, 'I');
    for (const [x, y] of [[10, 16], [16, 16], [3, 3], [23, 3], [10, 3], [16, 3]]) p.set(x, y, 't');
    p.set(13, 20, 'u'); p.set(4, 7, ';').set(22, 7, "'").set(5, 10, ';').set(21, 10, ';');
    return p.rows();
  },
  ents: [
    { t: 'warp', x: 13, y: 20, to: 'cripta1', tx: 15, ty: 4, dir: 0, door: 1 },
    { id: 'cr2_plate1', t: 'plate', x: 5, y: 5, flag: 'cr2_p1' }, { id: 'cr2_plate2', t: 'plate', x: 21, y: 5, flag: 'cr2_p2' },
    { id: 'cr2_bloco1', t: 'block', x: 5, y: 7 }, { id: 'cr2_bloco2', t: 'block', x: 21, y: 7 },
    { id: 'cr2_gate', t: 'gate', x: 12, y: 8, w: 3, flagAll: ['cr2_p1', 'cr2_p2'], hint: 'Grades pesadas. Talvez as placas no chão das salas laterais as abram.' },
    { id: 'cr2_e1', t: 'enemy', x: 6, y: 10, mon: 'esqueleto', group: [['esqueleto', 4], ['esqueleto_arqueiro', 4]], wander: 1, once: 1 },
    { id: 'cr2_e2', t: 'enemy', x: 20, y: 10, mon: 'zumbi', group: [['zumbi', 4], ['esqueleto_arqueiro', 4]], wander: 1, once: 1 },
    { id: 'cr2_boss', t: 'enemy', x: 13, y: 5, mon: 'guardiao_ossos', group: [['guardiao_ossos', 5], ['acolito', 4]], boss: 1, once: 1, flag: 'guardiao_morto', script: 'cripta_boss_antes', after: 'cripta_boss_depois', wander: 0 },
    { id: 'cr2_selo', t: 'obj', x: 13, y: 4, art: 'none', keepObj: 1, solid: 1, cond: 'flag:guardiao_morto', script: 'selo_pedra' },
    { id: 'cr2_bau', t: 'chest', x: 22, y: 3, loot: [['gen', 5, 'raro'], ['gold', 100]], },
    { t: 'save', x: 13, y: 17, art: 'statue' },
  ],
};
} // fim do escopo

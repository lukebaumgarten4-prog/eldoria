// =====================================================================
//  ELDORIA · companheiros recrutáveis (um de cada classe)
//  Cada um tem classe, árvore própria (preferências de build),
//  atributos, habilidade exclusiva, personalidade e história.
// =====================================================================
{ // escopo próprio
const SK = G.D.SK;
const U = (id, o) => { o.id = id; o.unique = 1; SK[id] = o; return o; };
const lv = (u, base, die, every) => (base + Math.floor(u.lvl / (every || 4))) + 'd' + die;
// ---------- habilidades exclusivas ----------
U('u_elina', { n: 'Prece da Aurora', ic: 'heal', cat: 'mag', cost: 5, tgt: 'allies', anim: 'heal', sfx: 'holy',
  d: 'Exclusiva de Elina. Cura todo o grupo em 2d8 + SAB (+1d8 a cada 5 níveis) e remove uma condição negativa de cada aliado.',
  fx: (u) => [{ t: 'heal', amt: (2 + Math.floor(u.lvl / 5)) + 'd8', mod: 1 }, { t: 'cleanse', n: 1 }] });
U('u_dagna', { n: 'Muralha de Escudos', ic: 'shieldb', cat: 'hab', cost: 2, tgt: 'allies', cdT: 3, anim: 'shout', sfx: 'buff',
  d: 'Exclusiva de Dagna. Todo o grupo recebe +2 de CA por 2 turnos e os inimigos são provocados a atacá-la (teste de SAB).',
  fx: () => [{ t: 'buff', st: 'protegido', dur: 2, val: 2 }, { t: 'self', fx: [{ t: 'aoe', fx: [{ t: 'taunt', dur: 2, save: 'sab' }] }] }] });
U('u_pip', { n: 'Bolso Leve', ic: 'coin', cat: 'hab', cost: 2, tgt: 'enemy', anim: 'pierce', sfx: 'slash',
  d: 'Exclusiva de Pip. Ataca com vantagem e furta ouro ou um item do alvo.',
  fx: () => [{ t: 'atk', adv: 1 }, { t: 'steal' }] });
U('u_isolde', { n: 'Lança de Gelo Vantis', ic: 'ice', cat: 'mag', cost: 6, tgt: 'enemy', anim: 'icebolt', sfx: 'ice',
  d: 'Exclusiva de Isolde. Causa 3d10 de frio (+1d10 a cada 4 níveis); se o alvo falhar no teste de CON, fica Lento por 2 turnos. Metade se passar.',
  fx: (u) => [{ t: 'spell', dmg: lv(u, 3, 10, 4), type: 'frio', save: 'con', half: 1, onFail: [{ t: 'status', st: 'lento', dur: 2, noSave: 1 }] }] });
U('u_rowan', { n: 'Juramento do Bastião', ic: 'shield', cat: 'mag', cost: 4, tgt: 'self', cdT: 3, anim: 'holy', sfx: 'holy',
  d: 'Exclusiva de Rowan. Ganha uma barreira de 3d8 + CAR (+1d8 a cada 4 níveis) e provoca todos os inimigos por 2 turnos.',
  fx: (u) => [{ t: 'barrier', amt: lv(u, 3, 8, 4), mod: 1 }, { t: 'aoe', fx: [{ t: 'taunt', dur: 2 }] }] });
U('u_lirio', { n: 'Balada dos Heróis', ic: 'note', cat: 'mag', cost: 5, tgt: 'allies', anim: 'note', sfx: 'buff',
  d: 'Exclusiva de Lírio. Todo o grupo fica Inspirado por 3 turnos: +1d8 em ataques e testes e +2 de dano.',
  fx: () => [{ t: 'buff', st: 'inspirado', dur: 3, pow: '1d8', val: 2 }] });
U('u_thalia', { n: 'Chuva de Pétalas', ic: 'leaf', cat: 'mag', cost: 5, tgt: 'allies', anim: 'heal', sfx: 'heal',
  d: 'Exclusiva de Thalia. Cura o grupo em 2d6 + SAB e concede Regeneração (1d6 + SAB por turno) por 2 turnos.',
  fx: (u) => [{ t: 'heal', amt: (2 + Math.floor(u.lvl / 6)) + 'd6', mod: 1 }, { t: 'buff', st: 'regenerando', dur: 2, pow: '1d6', val: Math.max(0, u.mod('sab')) }] });
U('u_kestrel', { n: 'Chuva de Penas', ic: 'bow', cat: 'hab', cost: 2, tgt: 'enemies', anim: 'arrows', sfx: 'slash',
  d: 'Exclusiva de Kestrel. Dispara três flechas em inimigos aleatórios, cada uma com +1d8 de dano.',
  fx: () => [{ t: 'random', n: 3, fx: [{ t: 'atk', plus: '1d8' }] }] });
U('u_borin', { n: 'Grito da Montanha', ic: 'rage', cat: 'hab', cost: 2, tgt: 'enemies', anim: 'shout', sfx: 'debuff',
  d: 'Exclusiva de Borin. Todos os inimigos fazem teste de SAB ou ficam Amedrontados por 2 turnos; Borin ganha 1 de Fúria.',
  fx: () => [{ t: 'status', st: 'amedrontado', dur: 2, save: 'sab' }, { t: 'self', fx: [{ t: 'res', amt: 1 }] }] });
U('u_shen', { n: 'Cem Palmas', ic: 'fist', cat: 'hab', cost: 3, tgt: 'enemy', anim: 'punch', sfx: 'hit',
  d: 'Exclusiva do Mestre Shen. Desfere 4 golpes desarmados rápidos (dado de artes marciais) no mesmo alvo.',
  fx: (u) => [{ t: 'atk', hits: 4, dmgOverride: '1d' + (u.lvl >= 17 ? 12 : u.lvl >= 11 ? 10 : u.lvl >= 5 ? 8 : 6), type: 'contundente' }] });
U('u_nyx', { n: 'Pacto de Sangue', ic: 'curse', cat: 'mag', cost: 1, tgt: 'enemy', anim: 'drain', sfx: 'dark',
  d: 'Exclusiva de Nyx. Ataque mágico de 3d10 necrótico (+1d10 a cada 4 níveis) que cura Nyx em metade do dano e amaldiçoa o alvo.',
  fx: (u) => [{ t: 'spell', dmg: lv(u, 3, 10, 4), type: 'necrotico', lifesteal: 0.5, onHit: [{ t: 'status', st: 'amaldicoado', dur: 3, pow: '1d6', noSave: 1 }] }] });
U('u_ezren', { n: 'Chama Ancestral', ic: 'fire', cat: 'mag', cost: 6, tgt: 'enemies', anim: 'fireball', sfx: 'fire',
  d: 'Exclusiva de Ezren. Todos os inimigos sofrem 4d6 de fogo (+1d6 a cada 3 níveis), teste de DES para metade; quem falhar fica Queimando.',
  fx: (u) => [{ t: 'spell', dmg: lv(u, 4, 6, 3), type: 'fogo', save: 'des', half: 1, onFail: [{ t: 'status', st: 'queimando', dur: 2, pow: '1d6', noSave: 1 }] }] });

// ---------- os companheiros ----------
G.D.COMPS = {
  elina: { n: 'Elina', g: 'f', cls: 'clerigo', lvl: 1, region: 'Pedra Clara', title: 'Acólita da Aurora', unique: 'u_elina',
    look: { skin: '#f6cfa8', hair: '#feae34', hairStyle: 'braids', top: '#f4ecd8', top2: '#c9bba3', robe: true, robeColor: '#e6dcc4', trim: '#5fb4e8', belt: '#5fb4e8', boots: '#8f6c3a', emblem: '#feae34', weapon: 'mace', shield: '#c9a86a', shieldMark: '#fff6c2', blush: 1 },
    attrs: { for: 12, des: 10, con: 13, int: 11, sab: 16, car: 13 },
    build: { attrs: ['sab', 'con', 'car'], tree: ['c_discipulo', 'c_cura_massa', 'c_bencao_curandeiro', 'c_restauracao', 'c_preservar', 'c_cura_suprema', 'c_labareda', 'c_raio_guia'] },
    bio: 'Órfã criada pela Irmã Maren na Capela da Aurora. Sonha com uma luz dourada que chama seu nome desde que os tremores começaram.',
    pers: 'Gentil e teimosa; reza antes de cada batalha e se recusa a deixar alguém para trás.' },
  dagna: { n: 'Dagna', g: 'f', cls: 'guerreiro', lvl: 1, region: 'Pedra Clara', title: 'Mercenária do Escudo Quebrado', unique: 'u_dagna',
    look: { skin: '#c0805a', hair: '#a8452a', hairStyle: 'braids', top: '#5a6988', top2: '#3a4466', sleeves: '#8a93a8', pads: '#b4bccc', belt: '#5e3a24', bottom: '#4b5162', boots: '#3e2731', weapon: 'axe', shield: '#5e3a28', shieldMark: '#e43b44', wide: 1 },
    attrs: { for: 16, des: 12, con: 15, int: 9, sab: 11, car: 10 },
    build: { attrs: ['for', 'con', 'des'], tree: ['g_postura', 'g_resistencia', 'g_contra', 'g_protecao', 'g_desafio', 'g_baluarte', 'g_ataque_pesado'] },
    bio: 'Ex-soldada da Companhia Veio Dourado. Largou o contrato quando viu os patrões abandonarem mineiros soterrados em Drakmor.',
    pers: 'Direta, ranzinza e leal até o osso. Odeia nobres, adora ensopado.' },
  pip: { n: 'Pip', cls: 'ladino', lvl: 4, region: 'Valdoria', title: 'Ladrãozinho dos Telhados', unique: 'u_pip',
    look: { skin: '#e8b48a', hair: '#c9862e', hairStyle: 'wild', top: '#6b4527', top2: '#4a2e1a', belt: '#3e2731', bottom: '#4a5a3a', boots: '#3e2731', small: 1, weapon: 'dagger', hat: { t: 'cap', c: '#2f5a32' }, blush: 1 },
    attrs: { for: 9, des: 17, con: 12, int: 13, sab: 11, car: 14 },
    build: { attrs: ['des', 'con', 'car'], tree: ['l_maos_magicas', 'l_roubo', 'l_ilusao', 'l_emboscada', 'l_imagens', 'l_ladrao_magias', 'l_floreio'] },
    bio: 'Halfling que cresceu nos esgotos de Valdoria. Conhece cada passagem secreta da cidade — e algumas que nem os guardas sabem que existem.',
    pers: 'Tagarela, otimista e incapaz de resistir a um bolso destrancado.' },
  isolde: { n: 'Isolde Vantis', g: 'f', cls: 'mago', lvl: 5, region: 'Valdoria', title: 'Herdeira da Casa Vantis', unique: 'u_isolde',
    look: { skin: '#f6cfa8', hair: '#1a1423', hairStyle: 'long', top: '#124e89', top2: '#0e3a6a', trim: '#c0cbdc', robe: true, robeColor: '#163a6a', belt: '#c0cbdc', boots: '#1a1423', weapon: 'staff', orb: '#c7f6ff', hat: { t: 'circlet', c: '#c0cbdc' } },
    attrs: { for: 8, des: 14, con: 13, int: 17, sab: 12, car: 11 },
    build: { attrs: ['int', 'con', 'des'], tree: ['mg_protecao_arcana', 'mg_evocacao_potente', 'mg_esfera', 'mg_contramagica', 'mg_escudo', 'mg_esculpir', 'mg_relampago', 'mg_globo'] },
    bio: 'Filha do mestre armeiro da Casa Vantis, formada na Academia Real. Investiga por conta própria o sumiço de grimórios da biblioteca do castelo.',
    pers: 'Brilhante, impaciente e orgulhosa demais para admitir que tem medo.' },
  rowan: { n: 'Capitã Rowan', g: 'f', cls: 'paladino', lvl: 6, region: 'Valdoria', title: 'Capitã da Guarda Real', unique: 'u_rowan',
    look: { skin: '#8a5a3c', hair: '#1a1423', hairStyle: 'short', top: '#dfe6ef', top2: '#a3abbd', trim: '#feae34', pads: '#feae34', sleeves: '#c0cbdc', belt: '#feae34', bottom: '#a3abbd', boots: '#8a93a8', cape: '#a22633', weapon: 'sword', shield: '#a22633', shieldMark: '#feae34' },
    attrs: { for: 16, des: 10, con: 14, int: 10, sab: 12, car: 15 },
    build: { attrs: ['for', 'car', 'con'], tree: ['p_proteger', 'p_muralha', 'p_provocacao', 'p_aura_vitalidade', 'p_escudo_antigos', 'p_inquebravel', 'p_arma_sagrada'] },
    bio: 'Jurou proteger a coroa de Valdoria aos dezesseis anos. Desconfia que alguém dentro do castelo esteja traindo o rei.',
    pers: 'Séria, justa e protetora; ri pouco, mas quando ri é contagiante.' },
  lirio: { n: 'Lírio', cls: 'bardo', lvl: 5, region: 'Valdoria', title: 'Menestrel da Taverna do Grifo', unique: 'u_lirio',
    look: { skin: '#f6cfa8', hair: '#d68ee8', hairStyle: 'ponytail', top: '#a22633', top2: '#7a1f2a', trim: '#feae34', bottom: '#3e2731', boots: '#5e3a28', hat: { t: 'feather', c: '#2a4f9a', c2: '#fee761' }, weapon: 'lute', cape: '#2a4f9a' },
    attrs: { for: 9, des: 14, con: 12, int: 12, sab: 10, car: 17 },
    build: { attrs: ['car', 'des', 'con'], tree: ['bd_melodia', 'bd_encantar', 'bd_refrao', 'bd_renovacao', 'bd_balada', 'bd_sinfonia', 'bd_palavras'] },
    bio: 'Bardo errante que coleciona lendas antigas. Ouviu numa taverna uma canção proibida sobre "o rei que virou noite" e quer saber o final.',
    pers: 'Charmoso, dramático e muito mais corajoso do que aparenta.' },
  thalia: { n: 'Thalia', g: 'f', cls: 'druida', lvl: 9, region: 'Lunaris', title: 'Guardiã do Bosque Lunar', unique: 'u_thalia',
    look: { skin: '#d8c4a0', hair: '#63c74d', hairStyle: 'long', top: '#3e8948', top2: '#265c42', robe: true, robeColor: '#2f6a3a', belt: '#8f563b', boots: '#5e3a28', ears: 'pointy', weapon: 'wstaff', hat: { t: 'circlet', c: '#a8e05f' } },
    attrs: { for: 10, des: 13, con: 14, int: 12, sab: 17, car: 11 },
    build: { attrs: ['sab', 'con', 'des'], tree: ['d_seiva', 'd_bom_fruto', 'd_casca_arvore', 'd_crescimento', 'd_despertar', 'd_arvore_vida', 'd_raizes'] },
    bio: 'Elfa aprendiz da Arquidruida Sylvara. Sente a dor da floresta como se fosse a própria — e Lunaris está gritando.',
    pers: 'Calma, misteriosa e implacável com quem fere a natureza.' },
  kestrel: { n: 'Kestrel', cls: 'patrulheiro', lvl: 9, region: 'Lunaris', title: 'Batedor das Fronteiras', unique: 'u_kestrel',
    look: { skin: '#e8a77e', hair: '#e6e0d4', hairStyle: 'short', top: '#4a5a3a', top2: '#3a4a2e', belt: '#3e2731', bottom: '#5e3a28', boots: '#3e2731', cape: '#5e3a28', hat: { t: 'hood', c: '#4a5a3a', point: true }, weapon: 'bow' },
    attrs: { for: 12, des: 17, con: 13, int: 10, sab: 14, car: 9 },
    build: { attrs: ['des', 'sab', 'con'], tree: ['r_companheiro', 'r_coordenado', 'r_vinculo', 'r_matilha', 'r_curar_fera', 'r_alfa', 'r_colosso'] },
    bio: 'Caçador solitário que patrulha a fronteira entre Lunaris e as Terras Corrompidas ao lado da loba Cinza. Perdeu a vila natal para os corrompidos.',
    pers: 'Quieto, sarcástico e de pontaria impossível.' },
  borin: { n: 'Borin Pedrafunda', cls: 'barbaro', lvl: 12, region: 'Drakmor', title: 'Mineiro Berserker', unique: 'u_borin',
    look: { skin: '#e8a77e', hair: '#a8452a', hairStyle: 'wild', beard: '#a8452a', top: '#e8a77e', top2: '#c0805a', sleeves: 'skin', belt: '#5e3a24', bottom: '#5e3a28', boots: '#3e2731', pads: '#8a93a8', wide: 1, small: 1, weapon: 'greataxe', hat: { t: 'helm', c: '#8a93a8' } },
    attrs: { for: 17, des: 12, con: 16, int: 8, sab: 11, car: 10 },
    build: { attrs: ['for', 'con', 'des'], tree: ['b_golpe_selvagem', 'b_frenesi', 'b_sede', 'b_investida', 'b_incansavel', 'b_massacre', 'b_urso'] },
    bio: 'Anão das Minas de Drakmor. A Companhia Veio Dourado lacrou o túnel onde o irmão dele trabalhava — e agora algo rosna lá dentro.',
    pers: 'Barulhento, generoso e capaz de beber um barril inteiro.' },
  shen: { n: 'Mestre Shen', cls: 'monge', lvl: 12, region: 'Drakmor', title: 'Eremita do Pico Nevado', unique: 'u_shen',
    look: { skin: '#e8b48a', hair: '#e6e0d4', hairStyle: 'bald', beard: '#e6e0d4', top: '#5fb4e8', top2: '#3a7ab0', belt: '#feae34', bottom: '#5fb4e8', boots: '#c0805a', sleeves: 'skin', hands: '#f4ecd8', weapon: null },
    attrs: { for: 12, des: 17, con: 13, int: 11, sab: 16, car: 10 },
    build: { attrs: ['des', 'sab', 'con'], tree: ['m_palma_aberta', 'm_integridade', 'm_golpes_rapidos', 'm_tranquilidade', 'm_cem_punhos', 'm_palma_vibrante', 'm_trovoes'] },
    bio: 'Monge centenário que medita no topo de Drakmor. Treinou o último Guardião dos Selos — e carrega a culpa de não tê-lo salvado.',
    pers: 'Sereno, enigmático e surpreendentemente brincalhão.' },
  nyx: { n: 'Nyx', g: 'f', cls: 'bruxo', lvl: 15, region: 'Terras Corrompidas', title: 'Bruxa do Pacto Partido', unique: 'u_nyx',
    look: { skin: '#c9b8d8', hair: '#e6e0d4', hairStyle: 'long', top: '#1a1423', top2: '#0f0b14', trim: '#d68ee8', robe: true, robeColor: '#1f1028', belt: '#d68ee8', boots: '#1a1423', glowEyes: '#d68ee8', weapon: 'tome', orb: '#8a4bd1', hat: { t: 'hood', c: '#1f1028' } },
    attrs: { for: 9, des: 14, con: 14, int: 12, sab: 11, car: 17 },
    build: { attrs: ['car', 'con', 'des'], tree: ['w_mente', 'w_loucura', 'w_escudo_entropico', 'w_tentaculos_negros', 'w_fome', 'w_servo', 'w_bencao_obscuro'] },
    bio: 'Ex-cultista da Mão Cinzenta. Fez um pacto com uma entidade do Vazio e depois o rompeu — a entidade ainda cobra a dívida.',
    pers: 'Mordaz, desconfiada e profundamente arrependida.' },
  ezren: { n: 'Ezren', cls: 'feiticeiro', lvl: 15, region: 'Terras Corrompidas', title: 'Sangue de Dragão', unique: 'u_ezren',
    look: { skin: '#f6cfa8', hair: '#e43b44', hairStyle: 'spiky', top: '#feae34', top2: '#c98a20', trim: '#a22633', robe: true, robeColor: '#b8701e', belt: '#a22633', boots: '#5e3a28', hands: '#e43b44', glowEyes: '#feae34', weapon: 'orb', orb: '#e43b44' },
    attrs: { for: 9, des: 13, con: 15, int: 11, sab: 10, car: 17 },
    build: { attrs: ['car', 'con', 'des'], tree: ['f_resiliencia', 'f_afinidade', 'f_asas', 'f_sopro', 'f_presenca', 'f_forma_dragao', 'f_potencializada'] },
    bio: 'Descendente distante de Ignaroth. Foi capturado pela Mão Cinzenta, que queria usar seu sangue para controlar o dragão.',
    pers: 'Impulsivo, caloroso e fácil de irritar — literalmente esquenta quando bravo.' },
};
} // fim do escopo

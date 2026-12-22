// =====================================================================
//  ELDORIA · itens — bases de equipamento, consumíveis, materiais,
//  itens de missão, ferramentas e lendários. O gerador fica em 22-sys-inv.js
// =====================================================================
{ // escopo próprio (os módulos são concatenados num só script)
G.D.SLOTS = ['arma', 'escudo', 'armadura', 'capacete', 'botas', 'acess1', 'acess2'];
G.D.SLOT_N = { arma: 'Arma', escudo: 'Escudo / mão secundária', armadura: 'Armadura', capacete: 'Capacete', botas: 'Botas', acess1: 'Acessório', acess2: 'Acessório' };
// materiais por faixa de nível (bônus da forja original)
G.D.TIERS = [
  { n: '', lvl: 1, atk: 0, ca: 0, price: 1 },
  { n: 'de Aço', lvl: 6, atk: 1, ca: 1, price: 3 },
  { n: 'de Mithril', lvl: 11, atk: 2, ca: 1, price: 8 },
  { n: 'de Adamante', lvl: 16, atk: 3, ca: 2, price: 18 },
];
const IT = (G.D.ITEMS = {});
const I = (id, o) => { o.id = id; IT[id] = o; return o; };
// ---------- armas ----------
// cat: simples/marcial · kind: tipo específico · fina: usa FOR ou DES · ranged · twoH · magic: usa o atributo de magia
[
  ['adaga', 'Adaga', 'simples', '1d4', 'perfurante', { fina: 1, ic: 'dagger', price: 4 }],
  ['clava', 'Clava', 'simples', '1d4', 'contundente', { ic: 'mace', price: 2 }],
  ['maca', 'Maça', 'simples', '1d6', 'contundente', { ic: 'mace', price: 8 }],
  ['cajado', 'Cajado', 'simples', '1d6', 'contundente', { ic: 'staff', price: 6, focus: 1, kind: 'cajado' }],
  ['lanca', 'Lança', 'simples', '1d6', 'perfurante', { ic: 'spear', price: 6 }],
  ['foice', 'Foice Curta', 'simples', '1d4', 'cortante', { ic: 'scythe', price: 5, fina: 1 }],
  ['funda', 'Funda', 'simples', '1d4', 'contundente', { ic: 'blunt', price: 2, ranged: 1 }],
  ['arco_curto', 'Arco Curto', 'simples', '1d6', 'perfurante', { ic: 'bow', price: 20, ranged: 1, twoH: 1 }],
  ['besta_leve', 'Besta Leve', 'simples', '1d8', 'perfurante', { ic: 'crossbow', price: 24, ranged: 1, twoH: 1, kind: 'besta' }],
  ['espada_curta', 'Espada Curta', 'marcial', '1d6', 'perfurante', { fina: 1, ic: 'sword', price: 12 }],
  ['cimitarra', 'Cimitarra', 'marcial', '1d6', 'cortante', { fina: 1, ic: 'sword', price: 16 }],
  ['rapieira', 'Rapieira', 'marcial', '1d8', 'perfurante', { fina: 1, ic: 'sword', price: 25 }],
  ['espada_longa', 'Espada Longa', 'marcial', '1d8', 'cortante', { ic: 'sword', price: 18 }],
  ['machado', 'Machado de Batalha', 'marcial', '1d8', 'cortante', { ic: 'axe', price: 14 }],
  ['martelo_guerra', 'Martelo de Guerra', 'marcial', '1d8', 'contundente', { ic: 'hammer', price: 16 }],
  ['mangual', 'Mangual', 'marcial', '1d8', 'contundente', { ic: 'mace', price: 14 }],
  ['espada_grande', 'Espada Grande', 'marcial', '2d6', 'cortante', { ic: 'greatsword', price: 40, twoH: 1 }],
  ['machado_grande', 'Machado Grande', 'marcial', '1d12', 'cortante', { ic: 'axe', price: 32, twoH: 1 }],
  ['alabarda', 'Alabarda', 'marcial', '1d10', 'cortante', { ic: 'spear', price: 26, twoH: 1 }],
  ['malho', 'Malho', 'marcial', '2d6', 'contundente', { ic: 'hammer', price: 30, twoH: 1 }],
  ['arco_longo', 'Arco Longo', 'marcial', '1d8', 'perfurante', { ic: 'bow', price: 40, ranged: 1, twoH: 1 }],
  ['besta_pesada', 'Besta Pesada', 'marcial', '1d10', 'perfurante', { ic: 'crossbow', price: 50, ranged: 1, twoH: 1, kind: 'besta' }],
  ['orbe', 'Orbe Arcano', 'orbe', '1d6', 'forca', { ic: 'orb', price: 20, magic: 1, ranged: 1, focus: 1, kind: 'orbe' }],
  ['tomo', 'Tomo de Pacto', 'tomo', '1d6', 'necrotico', { ic: 'tome', price: 20, magic: 1, ranged: 1, focus: 1, kind: 'tomo' }],
].forEach(([id, n, cat, dice, type, o]) => I(id, Object.assign({ n, slot: 'arma', cat, kind: o.kind || id, dice, type, tiered: 1 }, o)));
// variantes iniciais (sem material)
I('orbe_aprendiz', { n: 'Orbe de Aprendiz', slot: 'arma', cat: 'orbe', kind: 'orbe', dice: '1d6', type: 'forca', magic: 1, ranged: 1, focus: 1, ic: 'orb', price: 10 });
I('cajado_aprendiz', { n: 'Cajado de Aprendiz', slot: 'arma', cat: 'simples', kind: 'cajado', dice: '1d6', type: 'contundente', focus: 1, ic: 'staff', price: 5 });
I('tomo_sombrio', { n: 'Tomo Sombrio', slot: 'arma', cat: 'tomo', kind: 'tomo', dice: '1d6', type: 'necrotico', magic: 1, ranged: 1, focus: 1, ic: 'tome', price: 10 });
// ---------- armaduras ----------
[
  ['roupa', 'Roupas de Viajante', 'roupa', 0, 9, 2], ['manto', 'Manto de Estudioso', 'roupa', 0, 9, 8, { mods: { res: 4 } }],
  ['acolchoada', 'Armadura Acolchoada', 'leve', 1, 9, 5], ['couro', 'Armadura de Couro', 'leve', 1, 9, 10], ['couro_batido', 'Couro Batido', 'leve', 2, 9, 45],
  ['gibao_peles', 'Gibão de Peles', 'media', 2, 2, 10], ['camisao_malha', 'Camisão de Malha', 'media', 3, 2, 50], ['cota_escamas', 'Cota de Escamas', 'media', 4, 2, 50], ['meia_armadura', 'Meia-Armadura', 'media', 5, 2, 120],
  ['cota_malha', 'Cota de Malha', 'pesada', 6, 0, 75, { strReq: 13 }], ['talas', 'Armadura de Talas', 'pesada', 7, 0, 160, { strReq: 15 }], ['placas', 'Armadura de Placas', 'pesada', 8, 0, 300, { strReq: 15 }],
].forEach(([id, n, armor, ca, maxDes, price, o]) => I(id, Object.assign({ n, slot: 'armadura', armor, ca, maxDes, price, tiered: armor !== 'roupa', ic: armor === 'roupa' ? 'robe' : armor === 'leve' ? 'leather' : 'armor' }, o || {})));
I('escudo', { n: 'Escudo', slot: 'escudo', armor: 'escudo', ca: 2, price: 10, ic: 'shield', tiered: 1 });
I('broquel', { n: 'Broquel', slot: 'escudo', armor: 'escudo', ca: 1, price: 6, ic: 'shield', mods: { vel: 1 }, tiered: 1 });
// ---------- capacetes, botas, acessórios ----------
I('capuz', { n: 'Capuz de Couro', slot: 'capacete', ca: 0, price: 6, ic: 'hood', mods: { checkB: 1 } });
I('chapeu_mago', { n: 'Chapéu Pontudo', slot: 'capacete', ca: 0, price: 18, ic: 'hat', mods: { res: 4 } });
I('elmo', { n: 'Elmo', slot: 'capacete', ca: 1, price: 20, ic: 'helmet', needArmor: 'media', tiered: 1 });
I('diadema', { n: 'Diadema', slot: 'capacete', ca: 0, price: 40, ic: 'amulet', mods: { dc: 1 } });
I('botas_couro', { n: 'Botas de Couro', slot: 'botas', ca: 0, price: 6, ic: 'boots', mods: { vel: 1 } });
I('grevas', { n: 'Grevas', slot: 'botas', ca: 1, price: 24, ic: 'boots', needArmor: 'media', tiered: 1 });
I('sandalias', { n: 'Sandálias de Corda', slot: 'botas', ca: 0, price: 5, ic: 'boots', mods: { vel: 2 } });
I('anel', { n: 'Anel', slot: 'acess', price: 30, ic: 'ring' });
I('amuleto', { n: 'Amuleto', slot: 'acess', price: 30, ic: 'amulet' });
I('alaude', { n: 'Alaúde', slot: 'acess', price: 30, ic: 'lute', mods: { dc: 1 }, d: 'Instrumento. Foco para magias de bardo.' });
I('simbolo', { n: 'Símbolo Sagrado', slot: 'acess', price: 25, ic: 'radiant', mods: { healPct: 0.05 } });
I('faixas', { n: 'Faixas de Treino', slot: 'acess', price: 15, ic: 'fist', mods: { dmg: 1 }, onlyCls: ['monge'] });
// ---------- lendários (únicos) ----------
const LEG = (id, base, n, o) => I(id, Object.assign({}, IT[base], { n, base, rar: 'lendario', lvlFix: o.lvl, uniq: 1, tiered: 0, price: o.price || 2500, ic: o.ic || IT[base].ic }, o));
LEG('lamina_aurora', 'espada_longa', 'Lâmina da Aurora', { lvl: 16, mods: { atk: 3, dmg: 3, onHitDice: { dice: '2d6', type: 'radiante' }, lifesteal: 0.05 }, d: 'Forjada pela Ordem da Aurora para selar o Vazio. Brilha perto de corrupção.' });
LEG('furia_ignaroth', 'machado_grande', 'Fúria de Ignaroth', { lvl: 14, mods: { atk: 2, dmg: 4, critR: 1, onHitDice: { dice: '2d6', type: 'fogo' }, resist: ['fogo'] }, d: 'Feito de um dente do dragão de Drakmor. Ainda está quente.' });
LEG('arco_lunaris', 'arco_longo', 'Arco de Lunaris', { lvl: 11, mods: { atk: 2, dmg: 2, critR: 2, onHitDice: { dice: '1d8', type: 'frio' } }, d: 'Esculpido na árvore-mãe da floresta. As flechas brilham como luar.' });
LEG('cajado_astraleth', 'cajado', 'Cajado de Astraleth', { lvl: 11, mods: { spellAtk: 3, dc: 2, spellPct: 0.2, res: 15 }, d: 'O cajado do último arquimago de Astraleth. Cristais orbitam a ponta.' });
LEG('adaga_sussurro', 'adaga', 'Sussurro', { lvl: 9, mods: { atk: 2, dmg: 3, critR: 1, sneakB: '2d6' }, d: 'Uma adaga que ninguém ouve chegar. Pertenceu à fundadora da Mão Cinzenta.' });
LEG('martelo_forja', 'martelo_guerra', 'Martelo da Forja Eterna', { lvl: 12, mods: { atk: 2, dmg: 3, onHitDice: { dice: '1d10', type: 'trovao' }, con: 2 }, d: 'O martelo-chave dos anões de Drakmor. Cada golpe ecoa como trovão.' });
LEG('egide_valdoria', 'escudo', 'Égide de Valdoria', { lvl: 8, ca: 4, mods: { saveB: 2, resist: ['necrotico'] }, d: 'O escudo dos reis de Valdoria. Nunca caiu em batalha.' });
LEG('placas_guardiao', 'placas', 'Placas do Guardião', { lvl: 15, ca: 10, mods: { hp: 25, saveB: 1 }, d: 'Armadura de um Guardião da Aurora. Leve como seda para quem é digno.' });
LEG('manto_sombras', 'couro_batido', 'Manto das Sombras', { lvl: 10, ca: 4, mods: { des: 2, dodge: 0.12 }, d: 'Tecido com fios de sombra viva da Floresta de Lunaris.' });
LEG('coracao_drakmor', 'amuleto', 'Coração de Drakmor', { lvl: 13, mods: { hp: 30, con: 2, resist: ['fogo'] }, d: 'Uma pedra que pulsa como um coração. Bate no ritmo da montanha.' });
LEG('grimorio_proibido', 'tomo', 'Grimório Proibido', { lvl: 14, mods: { spellAtk: 2, dc: 3, typePct: { necrotico: 0.25, psiquico: 0.25 }, res: 10 }, d: 'Escrito pelo próprio Morvain. As páginas sussurram nomes.' });
LEG('alaude_ecos', 'alaude', 'Alaúde dos Mil Ecos', { lvl: 10, mods: { car: 3, healPct: 0.2, dc: 2 }, d: 'Cada nota toca mil vezes no coração de quem ouve.' });
LEG('faixas_dragao', 'faixas', 'Faixas do Dragão Celeste', { lvl: 12, mods: { des: 2, sab: 2, dmg: 2, onHitDice: { dice: '1d6', type: 'fogo' } }, onlyCls: null, d: 'Usadas pelo fundador do mosteiro de Drakmor.' });
LEG('botas_andarilho', 'botas_couro', 'Botas do Andarilho', { lvl: 7, ca: 1, mods: { vel: 4, des: 1 }, d: 'Dizem que quem as calça nunca se perde.' });
LEG('anel_vazio', 'anel', 'Anel do Vazio Domado', { lvl: 18, mods: { spellPct: 0.2, res: 12, dc: 1 }, d: 'Um fragmento do Vazio preso em prata da Aurora.' });
LEG('coroa_esquecido', 'diadema', 'Coroa do Rei Esquecido', { lvl: 20, mods: { for: 2, des: 2, con: 2, int: 2, sab: 2, car: 2 }, d: 'A coroa de Aurelion, o primeiro Guardião, antes de se tornar o Rei do Vazio.' });
LEG('folha_primavera', 'amuleto', 'Folha da Primeira Primavera', { lvl: 11, mods: { hp: 20, sab: 1, con: 1, resist: ['necrotico'], healPct: 0.1 }, d: 'A primeira folha do Carvalho-Mãe de Lunaris. Nunca secou.' });
LEG('orbe_ezren', 'orbe', 'Orbe do Sangue Dracônico', { lvl: 12, mods: { spellAtk: 2, spellPct: 0.15, typePct: { fogo: 0.15 }, res: 10 }, d: 'Pertenceu à mãe de Ezren. O fogo dentro dele nunca se apaga.' });
// ---------- consumíveis ----------
const C = (id, n, ic, price, use, d, o) => I(id, Object.assign({ n, slot: 'cons', ic, price, use, d, stack: 1 }, o || {}));
C('pocao', 'Poção de Cura', 'potion', 25, { heal: '2d4+4' }, 'Cura 2d4+4 de vida.');
C('pocao_maior', 'Poção de Cura Maior', 'potion', 70, { heal: '4d4+12' }, 'Cura 4d4+12 de vida.');
C('pocao_superior', 'Poção de Cura Superior', 'gpotion', 180, { heal: '8d4+24' }, 'Cura 8d4+24 de vida.');
C('pocao_suprema', 'Poção de Cura Suprema', 'gpotion', 450, { heal: '10d4+60' }, 'Cura 10d4+60 de vida.');
C('eter', 'Éter', 'mpotion', 40, { res: 12 }, 'Recupera 12 de Mana/Fé/Natureza/etc. Também +2 de Fúria, Vigor, Ki, Energia, Foco ou Pacto.');
C('eter_maior', 'Éter Maior', 'mpotion', 120, { res: 30 }, 'Recupera 30 de recurso mágico (ou +4 de recurso de combate).');
C('elixir', 'Elixir', 'elixir', 300, { healPct: 0.5, resPct: 0.5 }, 'Recupera metade da vida e do recurso.');
C('antidoto', 'Antídoto', 'antidote', 15, { cleanse: ['envenenado', 'sangrando', 'queimando'] }, 'Remove Envenenado, Sangrando e Queimando.');
C('fenix', 'Pena de Fênix', 'feather', 200, { revive: 0.25 }, 'Revive um aliado caído com 25% da vida.', { ko: 1 });
C('fogo_alquimico', 'Fogo Alquímico', 'fire', 35, { dmgAll: '2d6', type: 'fogo' }, 'Arremessa chamas: 2d6 de fogo em todos os inimigos.', { battleOnly: 1, tgt: 'enemies' });
C('agua_benta', 'Água Benta', 'mpotion', 30, { dmg: '2d8', type: 'radiante' }, '2d8 radiante em um inimigo (o dobro em mortos-vivos).', { battleOnly: 1, tgt: 'enemy' });
C('bomba_fumaca', 'Bomba de Fumaça', 'stun', 40, { flee: 1 }, 'Garante a fuga de uma batalha comum.', { battleOnly: 1, tgt: 'self' });
C('tonico', 'Tônico do Gigante', 'up', 60, { buff: 'fortalecido', val: 2, dur: 3 }, '+2 no acerto e no dano por 3 turnos.');
C('racao', 'Ração de Viagem', 'meat', 8, { healPctOut: 0.25 }, 'Fora de combate: a party inteira recupera 25% da vida.', { fieldOnly: 1, tgt: 'allies' });
C('pergaminho_retorno', 'Pergaminho de Retorno', 'scroll', 80, { recall: 1 }, 'Fora de combate: teleporta a party para a última cidade visitada.', { fieldOnly: 1, tgt: 'self' });
C('pedra_afiar', 'Pedra de Afiar', 'ore', 30, { buff: 'fortalecido', val: 1, dur: 5 }, '+1 no acerto e no dano por 5 turnos.');
// ---------- materiais ----------
const M = (id, n, ic, price, d) => I(id, { n, slot: 'mat', ic, price, d, stack: 1 });
M('minerio_ferro', 'Minério de Ferro', 'ore', 6, 'Usado pelo ferreiro para aprimorar equipamentos (+1 e +2).');
M('mithril', 'Lingote de Mithril', 'mithril', 60, 'Metal raro de Drakmor. Necessário para aprimoramentos +3 e +4.');
M('fragmento_arcano', 'Fragmento Arcano', 'crystal', 40, 'Cristal carregado de magia. Necessário para aprimorar raros e épicos.');
M('escama_dragao', 'Escama de Dragão', 'scale', 300, 'Necessária para o aprimoramento +5.');
M('pele_lobo', 'Pele de Lobo', 'wolf', 8, 'Pele grossa. Comerciantes compram bem.');
M('presa', 'Presa Afiada', 'bone', 6, 'Troféu de caça.');
M('erva_lunar', 'Erva-lunar', 'herb', 10, 'Planta medicinal que brilha à noite.');
M('seda_aranha', 'Seda de Aranha', 'scroll', 14, 'Fios resistentes como aço.');
M('osso_antigo', 'Osso Antigo', 'bone', 12, 'Restos de mortos-vivos.');
M('essencia_sombria', 'Essência Sombria', 'necro', 30, 'Resíduo de corrupção do Vazio.');
M('cristal_vazio', 'Cristal do Vazio', 'crystal', 120, 'Fragmento roxo e frio. Necessário para o aprimoramento +5.');
M('gema', 'Gema Bruta', 'gem', 50, 'Vale bom dinheiro com qualquer comerciante.');
M('pena_harpia', 'Pena de Harpia', 'feather', 18, 'Pena iridescente.');
M('nucleo_golem', 'Núcleo de Golem', 'gear', 70, 'Coração de pedra rúnica.');
// ---------- itens de missão e ferramentas ----------
const Q = (id, n, ic, d) => I(id, { n, slot: 'quest', ic, d, price: 0, stack: 1 });
Q('carta_bram', 'Carta do Ancião Bram', 'letter', 'Uma carta lacrada para o Rei Aldren de Valdoria.');
Q('fragmento_selo', 'Fragmento do Selo de Pedra', 'obelisk', 'Um pedaço do selo rachado sob a cripta. Pulsa com uma luz fraca.');
Q('chave_cripta', 'Chave de Ferro Velha', 'key', 'Abre o portão interno da cripta.');
Q('medalhao_culto', 'Medalhão do Eclipse', 'amulet', 'Um sol negro gravado em prata. Símbolo do Culto do Eclipse.');
Q('livro_contas', 'Livro de Contas Cifrado', 'book', 'Registros de pagamentos secretos. A letra parece de alguém do castelo.');
Q('chave_esgoto', 'Chave da Comporta', 'key', 'Abre as comportas dos esgotos de Valdoria.');
Q('lagrima_lua', 'Lágrima da Lua', 'mooncrystal', 'Um cristal de luar puro. Dizem que cura até a corrupção.');
Q('espelho_lunar', 'Lente Lunar', 'mooncrystal', 'Uma lente das Ruínas de Astraleth.');
Q('runa_mina', 'Runa da Montanha', 'obelisk', 'Uma runa anã que abre os portões das minas profundas.');
Q('chave_mina', 'Chave do Capataz', 'key', 'Chave da sala do capataz Gorm.');
Q('memoria_aurora', 'Memória da Aurora', 'star', 'Um cristal que guarda lembranças da Ordem da Aurora.');
Q('chave_cidadela', 'Chave da Cidadela', 'key', 'Forjada com os quatro fragmentos dos selos.');
Q('carta_lyra', 'Carta da Princesa Lyra', 'letter', 'Instruções secretas da princesa.');
Q('cogumelo_azul', 'Cogumelo Luminoso', 'herb', 'Um cogumelo que brilha azul. Ingrediente raro.');
Q('flauta_pip', 'Flauta do Garoto', 'note', 'Uma flautinha de madeira entalhada com o nome "Téo".');
Q('cristal_estrela', 'Cristal Estelar', 'mooncrystal', 'Coração do observatório de Astraleth.');
Q('anel_noivado', 'Anel de Noivado', 'ring', 'Um anel simples com o nome "Marta & Joran".');
Q('mapa_tesouro', 'Mapa Rasgado', 'map', 'Mostra um X perto de uma cachoeira.');
const TL = (id, n, ic, d) => I(id, { n, slot: 'tool', ic, d, price: 0 });
TL('foice_runica', 'Foice Rúnica', 'scythe', 'Ferramenta druídica: corta espinheiros e trepadeiras mágicas (interaja com E).');
TL('manoplas', 'Manoplas de Pedra', 'fist', 'Manoplas anãs: quebram rochas rachadas e empurram pedras pesadas (interaja com E).');
TL('amuleto_aurora', 'Amuleto da Aurora', 'sun', 'Protege contra a névoa do Vazio. Sem ele, as Terras Corrompidas drenam a vida.');
TL('lanterna', 'Lanterna de Vagalumes', 'radiant', 'Ilumina lugares escuros ao seu redor.');
// lojas por cidade (ids de base; armas/armaduras recebem material pelo nível da loja)
G.D.SHOPS = {
  pc_loja: { n: 'Armazém do Tobias', lvl: 1, cons: ['pocao', 'eter', 'antidoto', 'racao', 'fogo_alquimico', 'bomba_fumaca'], eq: ['roupa', 'manto', 'capuz', 'botas_couro', 'sandalias', 'simbolo', 'alaude'], buy: 1 },
  pc_ferreiro: { n: 'Forja do Hugo', lvl: 1, eq: ['adaga', 'clava', 'maca', 'lanca', 'espada_curta', 'espada_longa', 'machado', 'machado_grande', 'arco_curto', 'couro', 'gibao_peles', 'camisao_malha', 'cota_malha', 'escudo', 'elmo', 'grevas'], smith: 1 },
  vd_mercado: { n: 'Mercado Real', lvl: 4, cons: ['pocao', 'pocao_maior', 'eter', 'eter_maior', 'antidoto', 'fenix', 'racao', 'fogo_alquimico', 'agua_benta', 'bomba_fumaca', 'tonico', 'pergaminho_retorno', 'pedra_afiar'], eq: ['manto', 'chapeu_mago', 'diadema', 'botas_couro', 'anel', 'amuleto', 'alaude', 'simbolo', 'faixas'], buy: 1 },
  vd_armas: { n: 'Armas & Armaduras Vantis', lvl: 6, eq: ['rapieira', 'cimitarra', 'espada_longa', 'espada_grande', 'martelo_guerra', 'mangual', 'alabarda', 'malho', 'arco_longo', 'besta_leve', 'besta_pesada', 'couro_batido', 'cota_escamas', 'meia_armadura', 'talas', 'escudo', 'broquel', 'elmo', 'grevas', 'orbe', 'tomo', 'cajado'], smith: 1 },
  lu_loja: { n: 'Trocas do Círculo', lvl: 9, cons: ['pocao_maior', 'eter', 'eter_maior', 'antidoto', 'fenix', 'elixir', 'racao', 'tonico'], eq: ['cajado', 'foice', 'cimitarra', 'arco_longo', 'arco_curto', 'couro_batido', 'gibao_peles', 'manto', 'capuz', 'amuleto', 'anel', 'sandalias'], buy: 1 },
  dk_forja: { n: 'Forja de Drakmor', lvl: 12, eq: ['espada_longa', 'espada_grande', 'machado', 'machado_grande', 'martelo_guerra', 'malho', 'alabarda', 'besta_pesada', 'meia_armadura', 'talas', 'placas', 'escudo', 'elmo', 'grevas', 'adaga', 'rapieira'], smith: 1 },
  dk_loja: { n: 'Provisões do Clã', lvl: 12, cons: ['pocao_maior', 'pocao_superior', 'eter_maior', 'elixir', 'fenix', 'antidoto', 'tonico', 'pergaminho_retorno', 'fogo_alquimico'], eq: ['anel', 'amuleto', 'diadema', 'botas_couro'], buy: 1 },
  ub_loja: { n: 'Intendência do Bastião', lvl: 16, cons: ['pocao_superior', 'pocao_suprema', 'eter_maior', 'elixir', 'fenix', 'antidoto', 'agua_benta', 'tonico', 'pergaminho_retorno'], eq: ['espada_longa', 'espada_grande', 'machado_grande', 'arco_longo', 'orbe', 'tomo', 'cajado', 'rapieira', 'placas', 'meia_armadura', 'couro_batido', 'manto', 'escudo', 'elmo', 'anel', 'amuleto'], buy: 1, smith: 1 },
};

}
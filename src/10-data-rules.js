// =====================================================================
//  ELDORIA · regras: atributos, tipos de dano, condições, raridades, XP
// =====================================================================
G.D.ATTRS = ['for', 'des', 'con', 'int', 'sab', 'car'];
G.D.ATTR = {
  for: { n: 'Força', s: 'FOR', d: 'Ataques corpo a corpo com armas pesadas, dano físico, carregar armaduras pesadas e testes de Atletismo.' },
  des: { n: 'Destreza', s: 'DES', d: 'Precisão com armas leves e à distância, Classe de Armadura (CA) com armaduras leves, iniciativa/velocidade e esquiva.' },
  con: { n: 'Constituição', s: 'CON', d: 'Pontos de vida ganhos por nível e resistência a venenos, doenças e efeitos físicos.' },
  int: { n: 'Inteligência', s: 'INT', d: 'Magias do Mago, conhecimentos (Arcanismo, História) e algumas técnicas de Ladino.' },
  sab: { n: 'Sabedoria', s: 'SAB', d: 'Magias de Clérigo, Druida e Patrulheiro, Percepção (achar segredos e armadilhas) e resistência mental.' },
  car: { n: 'Carisma', s: 'CAR', d: 'Magias de Bardo, Paladino, Feiticeiro e Bruxo, persuasão nas conversas e descontos nas lojas.' },
};
G.D.MAX_LVL = 20;
G.D.ATTR_CAP = 30;
// custo para subir um atributo a partir do valor atual (fica mais caro acima de 20 e 25)
G.D.attrCost = (v) => (v < 20 ? 1 : v < 25 ? 2 : 3);
G.D.xpNext = (lvl) => Math.round(90 * Math.pow(lvl, 1.62)); // XP para ir de lvl a lvl+1
G.D.TIER_LVL = [0, 1, 3, 6, 9, 13];   // nível mínimo por camada da árvore
G.D.TIER_PTS = [0, 0, 1, 3, 6, 9];    // pontos já gastos no caminho
G.D.ATTR_PER_LVL = 2;
G.D.skillPtsAt = (lvl) => (lvl === 1 ? 1 : 1 + ([6, 11, 16].includes(lvl) ? 1 : 0));
// perícias (testes fora de combate)
G.D.SKILLS_CHECK = {
  atletismo: ['for', 'Atletismo'], acrobacia: ['des', 'Acrobacia'], furtividade: ['des', 'Furtividade'], prestidigitacao: ['des', 'Prestidigitação'],
  arcanismo: ['int', 'Arcanismo'], historia: ['int', 'História'], investigacao: ['int', 'Investigação'], natureza: ['int', 'Natureza'], religiao: ['int', 'Religião'],
  intuicao: ['sab', 'Intuição'], medicina: ['sab', 'Medicina'], percepcao: ['sab', 'Percepção'], sobrevivencia: ['sab', 'Sobrevivência'], adestrar: ['sab', 'Lidar com Animais'],
  persuasao: ['car', 'Persuasão'], enganacao: ['car', 'Enganação'], intimidacao: ['car', 'Intimidação'], atuacao: ['car', 'Atuação'],
};
// tipos de dano
G.D.DMG = {
  cortante: { n: 'cortante', c: '#dfe6ef', phys: 1, ic: 'slash', fx: 'slash' },
  perfurante: { n: 'perfurante', c: '#dfe6ef', phys: 1, ic: 'pierce', fx: 'pierce' },
  contundente: { n: 'contundente', c: '#e4a672', phys: 1, ic: 'blunt', fx: 'blunt' },
  fogo: { n: 'fogo', c: '#f77622', ic: 'fire', fx: 'fire' },
  frio: { n: 'frio', c: '#2ce8f5', ic: 'ice', fx: 'ice' },
  raio: { n: 'elétrico', c: '#fee761', ic: 'bolt', fx: 'bolt' },
  trovao: { n: 'trovão', c: '#5fb4e8', ic: 'thunder', fx: 'thunder' },
  acido: { n: 'ácido', c: '#a8e05f', ic: 'acid', fx: 'acid' },
  veneno: { n: 'veneno', c: '#63c74d', ic: 'poison', fx: 'poison' },
  necrotico: { n: 'necrótico', c: '#b55088', ic: 'necro', fx: 'necro' },
  radiante: { n: 'radiante', c: '#fee761', ic: 'radiant', fx: 'radiant' },
  psiquico: { n: 'psíquico', c: '#d68ee8', ic: 'psychic', fx: 'psychic' },
  forca: { n: 'força', c: '#c7f6ff', ic: 'force', fx: 'force' },
};
// condições (negativas e positivas). Campos interpretados pelo combate.
G.D.ST = {
  queimando: { n: 'Queimando', neg: 1, ic: 'fire', dot: 'fogo', d: 'Sofre dano de fogo no início do turno.' },
  envenenado: { n: 'Envenenado', neg: 1, ic: 'poison', dot: 'veneno', disAtk: 1, d: 'Sofre dano de veneno e tem desvantagem nos ataques.' },
  sangrando: { n: 'Sangrando', neg: 1, ic: 'blood', dot: 'cortante', d: 'Perde vida no início do turno.' },
  enxame: { n: 'Enxame', neg: 1, ic: 'claw', dot: 'perfurante', d: 'Insetos causam dano a cada turno.' },
  atordoado: { n: 'Atordoado', neg: 1, ic: 'stun', skip: 1, advVs: 1, cc: 1, d: 'Perde o turno. Ataques contra ele têm vantagem.' },
  paralisado: { n: 'Paralisado', neg: 1, ic: 'stun', skip: 1, advVs: 1, critVs: 1, cc: 1, d: 'Perde o turno. Acertos contra ele são críticos.' },
  adormecido: { n: 'Adormecido', neg: 1, ic: 'sleep', skip: 1, advVs: 1, wake: 1, cc: 1, d: 'Perde o turno até sofrer dano.' },
  ovelha: { n: 'Transformado', neg: 1, ic: 'sheep', skip: 1, wake: 1, cc: 1, d: 'Virou uma ovelha inofensiva até sofrer dano.' },
  contido: { n: 'Contido', neg: 1, ic: 'root', disAtk: 1, advVs: 1, vel: -4, d: 'Preso: desvantagem nos ataques; ataques contra ele têm vantagem.' },
  caido: { n: 'Caído', neg: 1, ic: 'down', disAtk: 1, advVs: 1, d: 'No chão: desvantagem nos ataques; ataques contra ele têm vantagem.' },
  lento: { n: 'Lento', neg: 1, ic: 'slow', ca: -2, vel: -6, d: '−2 de CA e age depois.' },
  amedrontado: { n: 'Amedrontado', neg: 1, ic: 'fear', disAtk: 1, d: 'Desvantagem nos ataques.' },
  zombado: { n: 'Zombado', neg: 1, ic: 'fear', disAtk: 1, once: 1, d: 'Desvantagem no próximo ataque.' },
  cego: { n: 'Cego', neg: 1, ic: 'blind', disAtk: 1, advVs: 1, d: 'Desvantagem nos ataques; ataques contra ele têm vantagem.' },
  enfraquecido: { n: 'Enfraquecido', neg: 1, ic: 'weak', d: 'Causa menos dano.' },
  exposto: { n: 'Exposto', neg: 1, ic: 'break', d: 'Classe de Armadura reduzida.' },
  marcado: { n: 'Marcado', neg: 1, ic: 'mark', d: 'Quem marcou causa dano extra.' },
  amaldicoado: { n: 'Amaldiçoado', neg: 1, ic: 'curse', d: 'Sofre dano necrótico extra de quem amaldiçoou e −1 nos testes.' },
  voto: { n: 'Voto de Inimizade', neg: 1, ic: 'target', d: 'Quem fez o voto ataca com vantagem.' },
  iluminado: { n: 'Iluminado', neg: 1, ic: 'radiant', advVs: 1, onceVs: 1, d: 'O próximo ataque contra ele tem vantagem.' },
  provocado: { n: 'Provocado', neg: 1, ic: 'taunt', d: 'Só consegue atacar quem o provocou.' },
  encantado: { n: 'Encantado', neg: 1, ic: 'charm', cc: 1, d: 'Luta ao lado de quem o encantou.' },
  silenciado: { n: 'Silenciado', neg: 1, ic: 'silence', d: 'Não consegue usar magias.' },
  palma: { n: 'Palma Vibrante', neg: 1, ic: 'palm', d: 'Vai explodir em energia necrótica.' },
  semcura: { n: 'Sem cura', neg: 1, ic: 'necro', d: 'Não pode ser curado.' },
  // positivas
  abencoado: { n: 'Abençoado', pos: 1, ic: 'bless', d: '+1d4 nas jogadas de ataque e testes de resistência.' },
  inspirado: { n: 'Inspirado', pos: 1, ic: 'note', d: 'Bônus de dado nos ataques e testes.' },
  furia: { n: 'Fúria', pos: 1, ic: 'rage', d: 'Resiste a dano físico e causa dano extra corpo a corpo. Não usa magias.' },
  defendendo: { n: 'Defendendo', pos: 1, ic: 'defend', d: 'Ataques contra ele têm desvantagem e o dano recebido cai 30%.' },
  oculto: { n: 'Oculto', pos: 1, ic: 'hide', d: 'Próximo ataque com vantagem; inimigos têm desvantagem contra ele.' },
  barreira: { n: 'Barreira', pos: 1, ic: 'shieldb', d: 'Absorve dano.' },
  regenerando: { n: 'Regenerando', pos: 1, ic: 'regen', d: 'Recupera vida no início do turno.' },
  acelerado: { n: 'Acelerado', pos: 1, ic: 'haste', d: '+2 CA, age antes e ataca uma vez a mais.' },
  protegido: { n: 'Protegido', pos: 1, ic: 'shield', d: 'Classe de Armadura aumentada.' },
  postura: { n: 'Postura Defensiva', pos: 1, ic: 'defend', d: 'CA aumentada e dano recebido reduzido.' },
  resistente: { n: 'Pele de Pedra', pos: 1, ic: 'stoneskin', d: 'Resistência a todo tipo de dano.' },
  heroismo: { n: 'Heroísmo', pos: 1, ic: 'star', d: 'Imune a medo.' },
  imagens: { n: 'Imagens Espelhadas', pos: 1, ic: 'images', d: 'Cada imagem faz um ataque errar.' },
  forma: { n: 'Forma Selvagem', pos: 1, ic: 'paw', d: 'Transformado em fera.' },
  aura: { n: 'Aura', pos: 1, ic: 'aura', d: 'Efeito contínuo a cada turno.' },
  meta: { n: 'Metamagia', pos: 1, ic: 'star', d: 'A próxima magia é modificada.' },
  protegendo: { n: 'Sob Guarda', pos: 1, ic: 'shield', d: 'Um aliado recebe parte do dano em seu lugar.' },
  espinhos: { n: 'Espinhos', pos: 1, ic: 'thorns', d: 'Quem o ataca sofre dano.' },
  fortalecido: { n: 'Fortalecido', pos: 1, ic: 'up', d: 'Bônus de acerto e dano.' },
  avatar: { n: 'Avatar', pos: 1, ic: 'radiant', d: 'Poder sagrado ampliado.' },
  vantagem: { n: 'Maré do Caos', pos: 1, ic: 'star', d: 'Vantagem em ataques.' },
  imune: { n: 'Intocável', pos: 1, ic: 'shieldb', d: 'Imune a dano.' },
  esquiva: { n: 'Esquiva', pos: 1, ic: 'haste', d: 'Ataques contra ele têm desvantagem.' },
};
G.D.RARITY = {
  comum: { n: 'Comum', c: '#e6e0d4', aff: 0, mult: 1, w: 60, upg: 2, ix: 0 },
  incomum: { n: 'Incomum', c: '#63c74d', aff: 1, mult: 1.1, w: 28, upg: 3, ix: 1 },
  raro: { n: 'Raro', c: '#4aa3e8', aff: 2, mult: 1.2, w: 10, upg: 4, ix: 2 },
  epico: { n: 'Épico', c: '#b45ce8', aff: 3, mult: 1.3, w: 2.4, upg: 5, ix: 3 },
  lendario: { n: 'Lendário', c: '#ff9a2a', aff: 4, mult: 1.4, w: 0, upg: 5, ix: 4 },
};
G.D.RAR_ORDER = ['comum', 'incomum', 'raro', 'epico', 'lendario'];
G.D.FACTIONS = {
  pedra: { n: 'Vila de Pedra Clara' }, coroa: { n: 'Coroa de Valdoria' }, guilda: { n: 'Guilda dos Aventureiros' },
  circulo: { n: 'Círculo de Lunaris' }, mineiros: { n: 'Mineiros de Drakmor' }, companhia: { n: 'Companhia Veio Dourado' },
  aurora: { n: 'Ordem da Aurora' }, mao: { n: 'Mão Cinzenta' },
};

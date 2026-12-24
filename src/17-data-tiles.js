// =====================================================================
//  ELDORIA · definição dos tiles (lógica: colisão, camadas, brilho)
//  A arte de cada um fica em 03-art-tiles.js (mesmas chaves).
// =====================================================================
G.D.GROUND = {
  void: { solid: 1 }, grass: {}, grass2: {}, cgrass: {}, dirt: { path: 1 }, cobble: { path: 1 }, sand: { path: 1 },
  water: { solid: 1, water: 1, anim: 1 }, deep: { solid: 1, water: 1, anim: 1 }, wood: {}, stone: {}, carpet: {},
  snow: {}, rock: {}, ash: {}, voidpool: { solid: 1, anim: 1, liquid: 1 }, lava: { solid: 1, anim: 1, liquid: 1 },
  cave: {}, moss: {}, farm: {}, bridge: {}, ice: {}, marble: {}, mud: {}, sewer: {}, sewwater: { solid: 1, water: 1, anim: 1 },
  rune: {}, obsidian: {}, hole: { solid: 1 }, plank: {},
};
G.D.OBJ = {
  tree: { solid: 1, over: 1 }, ltree: { solid: 1, over: 1 }, pine: { solid: 1, over: 1 }, spine: { solid: 1, over: 1 },
  deadtree: { solid: 1, over: 1 }, ctree: { solid: 1, over: 1 }, mushtree: { solid: 1, over: 1 },
  bush: { solid: 1 }, rock: {}, flower: {}, tallgrass: {}, mushroom: {}, reeds: {}, lily: {}, boulder: { solid: 1 },
  crystal: { solid: 1, glow: '#b55088' }, lcrystal: { solid: 1, glow: '#2ce8f5' }, fence: { solid: 1 },
  wall: { solid: 1, wall: 1 }, cliff: { solid: 1, wall: 1 }, well: { solid: 1, over: 1 }, fountain: { solid: 1, anim: 1 },
  lamp: { solid: 1, over: 1, glow: '#feae34' }, crate: { solid: 1 }, barrel: { solid: 1 }, table: { solid: 1 }, chair: {},
  bed: { solid: 1 }, shelf: { solid: 1, over: 1 }, statue: { solid: 1, over: 1 }, grave: { solid: 1 }, anvil: { solid: 1 },
  forge: { solid: 1, anim: 1, glow: '#f77622' }, stall: { solid: 1, over: 1 }, counter: { solid: 1 }, altar: { solid: 1 },
  stdown: {}, stup: {}, torch: { anim: 1, glow: '#feae34' }, pillar: { solid: 1, over: 1 }, hay: { solid: 1 },
  cart: { solid: 1 }, rail: {}, banner: { solid: 1, over: 1 }, throne: { solid: 1, over: 1 }, pot: { solid: 1 },
  campfire: { solid: 1, anim: 1, glow: '#f77622' }, tent: { solid: 1, over: 1 }, log: { solid: 1 }, stump: { solid: 1 },
  skull: {}, bones: {}, web: {}, stalag: { solid: 1 }, tomb: { solid: 1 }, bench: { solid: 1 }, rack: { solid: 1 },
  candles: { glow: '#fee761' }, bookstack: { solid: 1 }, pipe: { solid: 1 }, grate: {}, cauldron: { solid: 1 },
  scarecrow: { solid: 1, over: 1 }, brazier: { solid: 1, anim: 1, glow: '#f77622' }, rug: {}, plant: { solid: 1 },
  mcrystal: { solid: 1, glow: '#c7f6ff' }, ice_rock: { solid: 1 }, snowman: { solid: 1 }, ruin: { solid: 1 },
  pillar_b: { solid: 1 }, voidcrack: { anim: 1, glow: '#8a4bd1' }, roots: {},
  cerejeira: { solid: 1, over: 1 }, elmo: { solid: 1 },
  cacto: { solid: 1, over: 1 }, palmeira: { solid: 1, over: 1 },
};
// índices numéricos (mapas guardam Uint8Array)
G.D.G_IDS = Object.keys(G.D.GROUND);
G.D.O_IDS = [''].concat(Object.keys(G.D.OBJ));
G.D.G_IX = {}; G.D.G_IDS.forEach((k, i) => (G.D.G_IX[k] = i));
G.D.O_IX = {}; G.D.O_IDS.forEach((k, i) => (G.D.O_IX[k] = i));

// =====================================================================
//  ELDORIA · aparência e apelido — opções do editor de skin, modelos
//  prontos, sorteio e limpeza. A mesma limpeza valida o que chega dos
//  outros jogadores no modo online (nada recebido é usado sem passar aqui).
// =====================================================================
const Look = (() => {
  const HEX = /^#[0-9a-f]{6}$/i;
  // paletas do editor
  const PALS = {
    skin: ['#fbe3cb', '#f6cfa8', '#e8b48a', '#e8a77e', '#c0805a', '#a5683f', '#8a5638', '#5e3a28', '#d8c4e0', '#8fb37a', '#7fa8c9', '#b85a5a', '#e8e0c8', '#8b8398'],
    hair: ['#1a1423', '#3e2731', '#5e3a28', '#6b4527', '#8f563b', '#a8452a', '#c9862e', '#feae34', '#f4e3a1', '#ffffff', '#c0cbdc', '#e43b44', '#b55088', '#8a4bd1', '#2a8f8a', '#5fb4e8'],
    eyes: ['#1a1423', '#3a4466', '#2a6fb0', '#2a8f8a', '#265c42', '#6b4527', '#8a4bd1', '#a22633'],
    glow: ['#fee761', '#feae34', '#e43b44', '#d68ee8', '#2ce8f5', '#63c74d', '#ffffff'],
    pano: ['#f4ecd8', '#c0cbdc', '#8a93a8', '#3a4466', '#1a1423', '#a22633', '#f77622', '#feae34', '#3e8948', '#265c42', '#2a8f8a', '#2a4f9a', '#5fb4e8', '#68386c', '#b55088', '#6b4527'],
    couro: ['#3e2731', '#5e3a28', '#6b4527', '#8f563b', '#c9a86a', '#1a1423', '#3a4466', '#8a93a8', '#f4ecd8', '#a22633', '#265c42', '#2a4f9a', '#68386c', '#feae34'],
  };
  const HAIR = { short: 'Curto', long: 'Longo', ponytail: 'Rabo de cavalo', braids: 'Tranças', bun: 'Coque', spiky: 'Espetado', wild: 'Selvagem', topknot: 'Samurai', bald: 'Careca' };
  const HATS = {
    none: 'Nenhum', cap: 'Boina', bandana: 'Bandana', straw: 'Palha', feather: 'De pluma', pointy: 'De mago', hood: 'Capuz', hoodmask: 'Capuz e máscara', cowl: 'Capuz sombrio',
    helm: 'Elmo', horned: 'Elmo de chifres', fullhelm: 'Elmo fechado', circlet: 'Diadema', tiara: 'Tiara', crown: 'Coroa', mitre: 'Mitra', antlers: 'Galhada',
  };
  const WEAP = {
    none: 'Nenhuma', sword: 'Espada', greatsword: 'Espadão', dagger: 'Adaga', daggers: 'Duas adagas', axe: 'Machado', greataxe: 'Machadão', mace: 'Maça', hammer: 'Martelo', spear: 'Lança', scythe: 'Foice',
    bow: 'Arco', staff: 'Cajado', wstaff: 'Cajado de galho', orb: 'Orbe', tome: 'Tomo', symbol: 'Símbolo sagrado', lute: 'Alaúde', pick: 'Picareta',
  };
  // campos do editor, por aba. k: campo; tipo: 'cor' (com none: pode ficar sem), 'opc' ou 'liga'
  const TABS = [
    { id: 'corpo', n: 'Corpo', f: [
      { k: 'skin', n: 'Pele', t: 'cor', pal: 'skin' },
      { k: 'porte', n: 'Porte', t: 'opc', o: { normal: 'Normal', wide: 'Forte', small: 'Baixinho' } },
      { k: 'ears', n: 'Orelhas', t: 'opc', o: { none: 'Comuns', pointy: 'Pontudas' } },
      { k: 'eyes', n: 'Olhos', t: 'cor', pal: 'eyes' },
      { k: 'glowEyes', n: 'Olhar brilhante', t: 'cor', pal: 'glow', none: 1 },
      { k: 'blush', n: 'Bochechas', t: 'liga' },
    ] },
    { id: 'cabelo', n: 'Cabelo', f: [
      { k: 'hairStyle', n: 'Penteado', t: 'opc', o: HAIR },
      { k: 'hair', n: 'Cor do cabelo', t: 'cor', pal: 'hair' },
      { k: 'beard', n: 'Barba', t: 'cor', pal: 'hair', none: 1 },
    ] },
    { id: 'cabeca', n: 'Cabeça', f: [
      { k: 'hat.t', n: 'Chapéu', t: 'opc', o: HATS },
      { k: 'hat.c', n: 'Cor', t: 'cor', pal: 'pano', hat: 1 },
      { k: 'hat.c2', n: 'Detalhe', t: 'cor', pal: 'pano', hat: 1, none: 1 },
      { k: 'hat.plume', n: 'Penacho', t: 'cor', pal: 'pano', only: ['fullhelm'], none: 1 },
      { k: 'hat.horn', n: 'Chifres', t: 'cor', pal: 'couro', only: ['horned'], none: 1 },
      { k: 'mask', n: 'Lenço no rosto', t: 'cor', pal: 'pano', none: 1 },
    ] },
    { id: 'roupa', n: 'Roupa', f: [
      { k: 'robe', n: 'Corte', t: 'opc', o: { none: 'Túnica curta', robe: 'Manto longo' } },
      { k: 'top', n: 'Tronco', t: 'cor', pal: 'pano' },
      { k: 'robeColor', n: 'Saia do manto', t: 'cor', pal: 'pano', none: 1, robe: 1 },
      { k: 'sleeves', n: 'Mangas', t: 'cor', pal: 'pano', none: 1, pele: 1 },
      { k: 'bottom', n: 'Calça', t: 'cor', pal: 'couro' },
      { k: 'boots', n: 'Botas', t: 'cor', pal: 'couro' },
      { k: 'belt', n: 'Cinto', t: 'cor', pal: 'couro' },
      { k: 'trim', n: 'Faixa', t: 'cor', pal: 'pano', none: 1 },
      { k: 'emblem', n: 'Emblema', t: 'cor', pal: 'pano', none: 1 },
    ] },
    { id: 'extras', n: 'Extras', f: [
      { k: 'cape', n: 'Capa', t: 'cor', pal: 'pano', none: 1 },
      { k: 'pads', n: 'Ombreiras', t: 'cor', pal: 'pano', none: 1 },
      { k: 'hands', n: 'Luvas', t: 'cor', pal: 'couro', none: 1 },
      { k: 'weapon', n: 'Arma à mostra', t: 'opc', o: WEAP },
      { k: 'orb', n: 'Brilho da arma', t: 'cor', pal: 'glow', none: 1 },
      { k: 'shield', n: 'Escudo', t: 'cor', pal: 'pano', none: 1 },
      { k: 'shieldMark', n: 'Brasão', t: 'cor', pal: 'pano', none: 1, shield: 1 },
    ] },
  ];
  // lê e muda um campo do editor (campos compostos: hat.*, porte, robe, ears)
  function get(L, k) {
    if (k === 'porte') return L.small ? 'small' : L.wide ? 'wide' : 'normal';
    if (k === 'robe') return L.robe ? 'robe' : 'none';
    if (k === 'hat.t') return L.hat ? L.hat.t : 'none';
    if (k.startsWith('hat.')) return (L.hat && L.hat[k.slice(4)]) || null;
    if (k === 'ears') return L.ears || 'none';
    if (k === 'weapon') return L.weapon || 'none';
    if (k === 'hairStyle') return HAIR[L.hairStyle] ? L.hairStyle : 'bald';
    return L[k] == null ? null : L[k];
  }
  function set(L0, k, v) {
    const L = clone(L0);
    const put = (o, a, b) => { if (b == null || b === false) delete o[a]; else o[a] = b; };
    if (k === 'porte') { delete L.small; delete L.wide; if (v !== 'normal') L[v] = 1; }
    else if (k === 'robe') { if (v === 'robe') L.robe = true; else { delete L.robe; delete L.robeColor; } }
    else if (k === 'hat.t') { if (v === 'none') delete L.hat; else L.hat = Object.assign({ c: '#8a93a8' }, L.hat, { t: v }); }
    else if (k.startsWith('hat.')) { if (L.hat) put(L.hat, k.slice(4), v); }
    else if (k === 'ears' || k === 'weapon') put(L, k, v === 'none' ? null : v);
    else put(L, k, v);
    if (k === 'top') { delete L.top2; if (L.robe && L0.robeColor && L0.robeColor === L0.top) L.robeColor = v; }
    return clean(L);
  }
  // só deixa passar campos conhecidos com valores válidos
  const CORES = ['skin', 'hair', 'eyes', 'top', 'top2', 'bottom', 'boots', 'belt', 'beard', 'robeColor', 'trim', 'cape', 'pads', 'emblem', 'glowEyes', 'orb', 'mask', 'shield', 'shieldMark', 'hands'];
  function clean(L, cls) {
    const out = {};
    if (!L || typeof L !== 'object' || Array.isArray(L)) L = (cls && G.LOOKS[cls]) || G.LOOKS.guerreiro;
    for (const k of CORES) if (typeof L[k] === 'string' && HEX.test(L[k])) out[k] = L[k].toLowerCase();
    if (L.sleeves === 'skin' || (typeof L.sleeves === 'string' && HEX.test(L.sleeves))) out.sleeves = L.sleeves.toLowerCase();
    out.hairStyle = Object.prototype.hasOwnProperty.call(HAIR, L.hairStyle) ? L.hairStyle : 'short';
    for (const k of ['robe', 'wide', 'small', 'blush']) if (L[k]) out[k] = k === 'robe' ? true : 1;
    if (L.ears === 'pointy') out.ears = 'pointy';
    if (typeof L.weapon === 'string' && L.weapon !== 'none' && Object.prototype.hasOwnProperty.call(WEAP, L.weapon)) out.weapon = L.weapon;
    const H = L.hat;
    if (H && typeof H === 'object' && typeof H.t === 'string' && H.t !== 'none' && Object.prototype.hasOwnProperty.call(HATS, H.t)) {
      out.hat = { t: H.t, c: typeof H.c === 'string' && HEX.test(H.c) ? H.c.toLowerCase() : '#8a93a8' };
      for (const k of ['c2', 'horn', 'plume', 'mask']) if (typeof H[k] === 'string' && HEX.test(H[k])) out.hat[k] = H[k].toLowerCase();
      if (H.point) out.hat.point = true;
    }
    if (!out.skin) out.skin = '#f6cfa8';
    if (!out.top) out.top = '#3a4466';
    return out;
  }
  const same = (a, b) => JSON.stringify(clean(a)) === JSON.stringify(clean(b));
  // ---------- apelido ----------
  const NICK_MAX = 14;
  const NICK_BAD = /[^A-Za-z0-9áàâãäéèêëíìîïóòôõöúùûüñçÁÀÂÃÉÊÍÓÔÕÚÜÇ _.'\-]/g;
  // durante a digitação: só tira o que a fonte não sabe desenhar
  const typing = (s) => String(s == null ? '' : s).normalize('NFC').replace(NICK_BAD, '').replace(/^ +/, '').replace(/ {2,}/g, ' ').slice(0, NICK_MAX);
  const nick = (s) => typing(s).trim();
  // ---------- sorteio ----------
  function random(cls) {
    const pk = (a) => a[Math.floor(G.RNG.f() * a.length)], ch = (p) => G.RNG.f() < p;
    const base = clean(G.LOOKS[cls] || G.LOOKS.guerreiro);
    const P = PALS, c1 = pk(P.pano), c2 = pk(P.pano.filter((c) => c !== c1)), hair = pk(P.hair);
    const L = { skin: ch(0.8) ? pk(P.skin.slice(0, 8)) : pk(P.skin), hair, hairStyle: pk(Object.keys(HAIR)), top: c1, belt: pk(P.couro), bottom: pk(P.couro), boots: pk(P.couro.slice(0, 7)), eyes: pk(P.eyes) };
    if (ch(0.3)) { L.robe = true; if (ch(0.5)) L.robeColor = c2; }
    if (ch(0.25)) L.beard = hair;
    if (ch(0.55)) { const t = pk(Object.keys(HATS).filter((k) => k !== 'none')); L.hat = { t, c: ch(0.5) ? c2 : c1, c2: pk(P.pano) }; if (t === 'fullhelm' && ch(0.6)) L.hat.plume = c2; if (t === 'hood' && ch(0.4)) L.hat.point = true; }
    if (ch(0.35)) L.cape = c2;
    if (ch(0.3)) L.pads = pk(P.pano.slice(0, 8));
    if (ch(0.35)) L.trim = c2;
    if (ch(0.25)) L.emblem = c2;
    if (ch(0.2)) L.ears = 'pointy';
    if (ch(0.12)) L.glowEyes = pk(P.glow);
    if (ch(0.15)) L.blush = 1;
    if (ch(0.18)) L[ch(0.5) ? 'wide' : 'small'] = 1;
    if (ch(0.2)) L.sleeves = 'skin';
    // a arma e o escudo da classe continuam (só mudam as cores)
    if (base.weapon) L.weapon = base.weapon;
    if (base.orb) L.orb = pk(P.glow);
    if (base.shield) { L.shield = c2; L.shieldMark = c1; }
    return clean(L);
  }
  // ---------- modelos prontos (além das 12 classes) ----------
  const MODELOS = [
    ['Cavaleiro sombrio', { skin: '#d8c4e0', hair: '#1a1423', hairStyle: 'long', top: '#1a1423', sleeves: '#3a4466', pads: '#3a4466', belt: '#a22633', bottom: '#1a1423', boots: '#3a4466', cape: '#a22633', hat: { t: 'fullhelm', c: '#3a4466', plume: '#a22633' }, glowEyes: '#e43b44', weapon: 'greatsword' }],
    ['Pirata', { skin: '#e8a77e', hair: '#3e2731', hairStyle: 'ponytail', beard: '#3e2731', top: '#f4ecd8', trim: '#a22633', belt: '#feae34', bottom: '#3a4466', boots: '#3e2731', hat: { t: 'bandana', c: '#a22633' }, weapon: 'sword' }],
    ['Andarilha da lua', { skin: '#fbe3cb', hair: '#c0cbdc', hairStyle: 'long', top: '#3a4466', robe: true, robeColor: '#2a4f9a', trim: '#c0cbdc', belt: '#c0cbdc', boots: '#1a1423', hat: { t: 'tiara', c: '#c0cbdc', c2: '#5fb4e8' }, ears: 'pointy', eyes: '#2a6fb0', weapon: 'staff', orb: '#ffffff' }],
    ['Caçadora do norte', { skin: '#f6cfa8', hair: '#c9862e', hairStyle: 'braids', top: '#6b4527', sleeves: '#f4ecd8', pads: '#f4ecd8', belt: '#3e2731', bottom: '#5e3a28', boots: '#c9a86a', cape: '#8a93a8', weapon: 'bow' }],
    ['Ronin', { skin: '#e8b48a', hair: '#1a1423', hairStyle: 'topknot', top: '#68386c', sleeves: '#68386c', robe: true, robeColor: '#3a4466', belt: '#feae34', boots: '#c9a86a', hat: { t: 'straw', c: '#68386c' }, weapon: 'greatsword' }],
    ['Alquimista', { skin: '#a5683f', hair: '#5e3a28', hairStyle: 'bun', top: '#2a8f8a', robe: true, robeColor: '#c9a86a', belt: '#5e3a28', boots: '#5e3a28', trim: '#f77622', hands: '#8f563b', hat: { t: 'circlet', c: '#8f563b', c2: '#5fb4e8' }, weapon: 'orb', orb: '#63c74d' }],
    ['Nobre', { skin: '#fbe3cb', hair: '#feae34', hairStyle: 'short', top: '#2a4f9a', trim: '#feae34', sleeves: '#f4ecd8', belt: '#feae34', bottom: '#f4ecd8', boots: '#1a1423', cape: '#a22633', hat: { t: 'crown', c: '#feae34' }, weapon: 'sword' }],
    ['Sacerdotisa rubra', { skin: '#8a5638', hair: '#1a1423', hairStyle: 'long', top: '#a22633', robe: true, robeColor: '#a22633', trim: '#f4ecd8', emblem: '#feae34', belt: '#feae34', boots: '#3e2731', hat: { t: 'mitre', c: '#a22633' }, weapon: 'symbol' }],
    ['Assassino do deserto', { skin: '#c0805a', hair: '#1a1423', hairStyle: 'short', top: '#c9a86a', sleeves: 'skin', belt: '#a22633', bottom: '#f4ecd8', boots: '#8f563b', mask: '#f4ecd8', cape: '#f4ecd8', hat: { t: 'bandana', c: '#f4ecd8' }, weapon: 'daggers' }],
    ['Goblin honrado', { skin: '#8fb37a', hair: '#1a1423', hairStyle: 'topknot', ears: 'pointy', small: 1, top: '#6b4527', sleeves: 'skin', belt: '#a22633', bottom: '#5e3a28', boots: '#5e3a28', eyes: '#a22633', weapon: 'dagger', shield: '#6b4527', shieldMark: '#feae34' }],
    ['Osso andante', { skin: '#e8e0c8', hair: '#e8e0c8', hairStyle: 'bald', glowEyes: '#2ce8f5', top: '#68386c', sleeves: 'skin', belt: '#3e2731', bottom: '#3a4466', boots: '#e8e0c8', cape: '#68386c', hat: { t: 'hood', c: '#68386c' }, weapon: 'scythe' }],
    ['Filho da brasa', { skin: '#b85a5a', hair: '#1a1423', hairStyle: 'spiky', glowEyes: '#feae34', ears: 'pointy', wide: 1, top: '#3e2731', sleeves: 'skin', pads: '#f77622', belt: '#f77622', bottom: '#1a1423', boots: '#3e2731', hat: { t: 'horned', c: '#3e2731', horn: '#f4ecd8' }, weapon: 'greataxe' }],
  ].map(([n, L]) => ({ n, L: clean(L) }));
  return { PALS, HAIR, HATS, WEAP, TABS, MODELOS, NICK_MAX, get, set, clean, same, typing, nick, random };
})();
G.S.Look = Look;

// =====================================================================
//  ELDORIA · gerador de personagens humanoides (classes, NPCs, alguns monstros)
//  Folha 48x96: colunas = quadros (parado, passo A, passo B), linhas = baixo, esquerda, direita, cima.
//  Também gera retratos 32x32 para diálogos e menus.
// =====================================================================
const Chars = (() => {
  const { mkCanvas, rect, px, hline, vline, outlineCanvas, flipH, shade, disc, ellipse, line } = G.R;
  const OUT = '#1a1423';
  let cache = {}, pcache = {}, nCache = 0, nPort = 0; // limitados: o editor e o online geram muitas aparências
  function defaults(L) {
    return Object.assign({ skin: '#f6cfa8', hair: '#5e3a28', hairStyle: 'short', eyes: '#1a1423', top: '#3a4466', top2: null, sleeves: null, bottom: '#5e3a28', boots: '#3e2731', belt: '#5e3a24' }, L);
  }
  // ---------- de frente ----------
  function front(x, L, f) {
    const sm = L.small ? 3 : 0, ht = 4 + sm, bt = 14 + sm, bb = Math.min(18 + sm, 20);
    const t2 = L.top2 || shade(L.top, -0.25), sl = L.sleeves === 'skin' ? L.skin : L.sleeves || L.top;
    const wide = L.wide ? 1 : 0;
    // capa (atrás)
    if (L.cape) { vline(x, 3 - wide, bt, 21, L.cape); vline(x, 12 + wide, bt, 21, L.cape); }
    // pernas / túnica longa
    if (L.robe) {
      const rc = L.robeColor || L.top;
      for (let r = bb + 1; r <= 22; r++) hline(x, r === bb + 1 ? 5 - wide : 4 - wide, r === bb + 1 ? 10 + wide : 11 + wide, r, r === 22 ? shade(rc, -0.3) : rc);
      vline(x, 10 + wide, bb + 1, 22, shade(rc, -0.2));
      if (f !== 2) rect(x, 5, 23, 2, 1, L.boots);
      if (f !== 1) rect(x, 9, 23, 2, 1, L.boots);
    } else {
      const legL = f === 2 ? 1 : 0, legR = f === 1 ? 1 : 0;
      if (bb < 21) { rect(x, 5, bb + 1, 2, 21 - bb - legL, L.bottom); rect(x, 9, bb + 1, 2, 21 - bb - legR, L.bottom); }
      rect(x, 5, 22 - legL, 2, 2, L.boots); rect(x, 9, 22 - legR, 2, 2, L.boots);
      px(x, 6, 22 - legL, shade(L.boots, 0.25)); px(x, 10, 22 - legR, shade(L.boots, 0.25));
    }
    // tronco
    rect(x, 5 - wide, bt, 6 + wide * 2, bb - bt + 1, L.top);
    vline(x, 10 + wide, bt, bb, t2);
    hline(x, 6, 9, bt, shade(L.top, 0.18));
    if (L.trim) { vline(x, 7, bt + 1, bb, L.trim); vline(x, 8, bt + 1, bb, L.trim); }
    if (L.emblem) { rect(x, 7, bt + 1, 2, 2, L.emblem); }
    if (L.belt && !L.robe) hline(x, 5 - wide, 10 + wide, bb, L.belt);
    if (L.belt && L.robe) hline(x, 5 - wide, 10 + wide, bb, L.belt);
    if (L.pads) { rect(x, 4 - wide, bt, 2, 2, L.pads); rect(x, 10 + wide, bt, 2, 2, L.pads); }
    // braços
    const hl = f === 1 ? 0 : f === 2 ? -1 : 0, hr = f === 2 ? 0 : f === 1 ? -1 : 0;
    vline(x, 4 - wide, bt, bb - 1 + hl, sl); px(x, 4 - wide, bb + hl, L.hands || L.skin);
    vline(x, 11 + wide, bt, bb - 1 + hr, sl); px(x, 11 + wide, bb + hr, L.hands || L.skin);
    // escudo
    if (L.shield) { rect(x, 1, bt, 4, 5, L.shield); rect(x, 2, bt + 5, 2, 1, L.shield); vline(x, 1, bt, bt + 4, shade(L.shield, 0.3)); if (L.shieldMark) rect(x, 2, bt + 2, 2, 2, L.shieldMark); }
    // cabeça
    head(x, L, ht, 'front');
    weapon(x, L, 'front', bt, bb);
  }
  function head(x, L, ht, dir) {
    const sk = L.skin, sk2 = shade(L.skin, -0.18), hc = L.hair, hh = shade(L.hair, 0.25);
    const hs = L.hat ? L.hat.t : null;
    // forma
    hline(x, 4, 11, ht, sk); rect(x, 3, ht + 1, 10, 8, sk); hline(x, 4, 11, ht + 9, sk);
    if (dir === 'front') vline(x, 12, ht + 4, ht + 8, sk2);
    if (dir === 'side') { vline(x, 11, ht + 4, ht + 8, sk2); px(x, 2, ht + 6, sk); }
    if (L.ears === 'pointy') {
      if (dir === 'front') { px(x, 2, ht + 5, sk); px(x, 1, ht + 4, sk); px(x, 13, ht + 5, sk); px(x, 14, ht + 4, sk); }
      else if (dir === 'side') { px(x, 9, ht + 5, sk2); px(x, 10, ht + 4, sk2); }
    }
    const hoodish = hs === 'hood' || hs === 'hoodmask' || hs === 'fullhelm' || hs === 'cowl';
    // cabelo
    if (L.hairStyle !== 'none' && L.hairStyle !== 'bald' && L.hairStyle !== 'topknot' && !hoodish) {
      if (dir === 'back') {
        const long = L.hairStyle === 'long' || L.hairStyle === 'wild' || L.hairStyle === 'braids';
        hline(x, 4, 11, ht, hc); rect(x, 3, ht + 1, 10, long ? 11 : 7, hc); if (!long) hline(x, 4, 11, ht + 8, hc);
        px(x, 6, ht + 1, hh); px(x, 7, ht + 1, hh); px(x, 5, ht + 2, hh);
        if (L.hairStyle === 'ponytail') { rect(x, 7, ht + 8, 2, 5, hc); }
        if (L.hairStyle === 'bun') disc(x, 7.5, ht - 1, 2, hc);
      } else {
        hline(x, 4, 11, ht, hc); rect(x, 3, ht + 1, 10, 2, hc);
        if (dir === 'front') {
          const bang = L.hairStyle === 'spiky' ? [3, 4, 6, 7, 9, 11, 12] : [3, 4, 5, 7, 8, 10, 11, 12];
          for (const b of bang) px(x, b, ht + 3, hc);
          vline(x, 3, ht + 4, ht + 6, hc); vline(x, 12, ht + 4, ht + 6, hc);
        } else { // side (olhando para a esquerda)
          rect(x, 7, ht + 3, 6, 5, hc); px(x, 3, ht + 3, hc); px(x, 4, ht + 3, hc); px(x, 8, ht + 5, sk2);
          if (L.hairStyle === 'ponytail') { rect(x, 12, ht + 5, 2, 5, hc); }
        }
        px(x, 5, ht + 1, hh); px(x, 6, ht + 1, hh);
        if (L.hairStyle === 'long' || L.hairStyle === 'wild' || L.hairStyle === 'braids') {
          if (dir === 'front') { rect(x, 2, ht + 4, 2, 8, hc); rect(x, 12, ht + 4, 2, 8, hc); if (L.hairStyle === 'braids') { px(x, 2, ht + 8, hh); px(x, 13, ht + 8, hh); } }
          else rect(x, 9, ht + 3, 5, 9, hc);
        }
        if (L.hairStyle === 'wild' || L.hairStyle === 'spiky') { px(x, 4, ht - 1, hc); px(x, 7, ht - 1, hc); px(x, 10, ht - 1, hc); if (L.hairStyle === 'wild') { px(x, 2, ht + 1, hc); px(x, 13, ht + 1, hc); } }
        if (L.hairStyle === 'bun') disc(x, 7.5, ht - 1, 2, hc);
      }
    }
    if (L.hairStyle === 'bald' || L.hairStyle === 'topknot') {
      px(x, 6, ht + 1, shade(sk, 0.3)); px(x, 7, ht + 1, shade(sk, 0.3));
      if (L.hairStyle === 'topknot') { rect(x, 7, ht - 2, 2, 2, hc); px(x, 7, ht - 3, hc); }
      if (dir === 'back') vline(x, 7, ht + 2, ht + 8, sk2);
    }
    // rosto
    if (dir === 'front') {
      px(x, 5, ht + 5, L.eyes); px(x, 5, ht + 6, L.eyes); px(x, 10, ht + 5, L.eyes); px(x, 10, ht + 6, L.eyes);
      if (L.blush) { px(x, 4, ht + 7, '#e88a8a'); px(x, 11, ht + 7, '#e88a8a'); }
      if (L.beard) { rect(x, 4, ht + 7, 8, 3, L.beard); px(x, 7, ht + 7, sk2); px(x, 8, ht + 7, sk2); rect(x, 5, ht + 10, 6, 2, L.beard); }
      if (L.mask) { rect(x, 4, ht + 7, 8, 2, L.mask); }
    } else if (dir === 'side') {
      px(x, 4, ht + 5, L.eyes); px(x, 4, ht + 6, L.eyes);
      if (L.beard) { rect(x, 2, ht + 7, 6, 3, L.beard); rect(x, 3, ht + 10, 4, 2, L.beard); }
      if (L.mask) { rect(x, 2, ht + 7, 6, 2, L.mask); }
    }
    if (L.glowEyes && dir !== 'back') { const e = L.glowEyes; if (dir === 'front') { px(x, 5, ht + 5, e); px(x, 10, ht + 5, e); } else px(x, 4, ht + 5, e); }
    if (hs) hat(x, L.hat, ht, dir, L);
  }
  function hat(x, H, ht, dir, L) {
    const c = H.c, c2 = H.c2 || shade(c, 0.3), cd = shade(c, -0.3);
    const fr = dir === 'front', bk = dir === 'back', sd = dir === 'side';
    switch (H.t) {
      case 'helm': case 'horned':
        hline(x, 5, 10, ht - 1, c); rect(x, 3, ht, 10, 3, c); hline(x, 3, 12, ht + 3, c2); px(x, 5, ht, shade(c, 0.4));
        if (fr) { vline(x, 3, ht + 4, ht + 7, c); vline(x, 12, ht + 4, ht + 7, c); vline(x, 7, ht + 4, ht + 5, c2); vline(x, 8, ht + 4, ht + 5, c2); }
        if (sd) { rect(x, 10, ht + 4, 3, 4, c); }
        if (bk) rect(x, 3, ht + 4, 10, 4, c);
        if (H.t === 'horned') {
          const hc = H.horn || '#e8e0c8';
          if (!sd) { for (const [a, b] of [[2, 1], [1, 0], [1, -1], [0, -2], [0, -3]]) { px(x, a, ht + b, hc); px(x, 15 - a, ht + b, hc); } }
          else for (const [a, b] of [[6, -1], [5, -2], [5, -3], [4, -4]]) px(x, a, ht + b, hc);
        }
        break;
      case 'fullhelm':
        hline(x, 4, 11, ht - 1, c); rect(x, 3, ht, 10, 10, c); vline(x, 4, ht + 1, ht + 7, c2);
        if (fr) { hline(x, 4, 11, ht + 5, OUT); vline(x, 7, ht + 5, ht + 8, OUT); vline(x, 8, ht + 5, ht + 8, OUT); }
        if (sd) { hline(x, 2, 7, ht + 5, OUT); px(x, 2, ht + 6, c); }
        if (H.plume) { const pc = H.plume; if (sd) { rect(x, 8, ht - 3, 4, 2, pc); px(x, 12, ht - 2, pc); } else { rect(x, 7, ht - 4, 2, 3, pc); px(x, 9, ht - 4, pc); } }
        break;
      case 'pointy': {
        const tipx = bk ? 6 : sd ? 10 : 9;
        hline(x, 1, 14, ht + 3, c); hline(x, 2, 13, ht + 2, c); hline(x, 2, 13, ht + 2, cd);
        hline(x, 4, 11, ht + 1, c); hline(x, 5, 10, ht, c); hline(x, 5, 9, ht - 1, c); hline(x, 6, 9, ht - 2, c); hline(x, 7, 9, ht - 3, c); px(x, tipx, ht - 4, c); px(x, tipx + (tipx > 8 ? 1 : -1), ht - 4, c);
        if (H.c2) { px(x, 7, ht - 1, H.c2); px(x, 6, ht, H.c2); hline(x, 4, 11, ht + 1, shade(H.c2, -0.2)); }
        if (fr && L.hairStyle !== 'none' && L.hairStyle !== 'bald') { vline(x, 3, ht + 4, ht + 6, L.hair); vline(x, 12, ht + 4, ht + 6, L.hair); }
        break;
      }
      case 'hood': case 'hoodmask': case 'cowl':
        if (bk) { hline(x, 4, 11, ht - 1, c); rect(x, 3, ht, 10, 10, c); vline(x, 7, ht, ht + 8, cd); if (H.t === 'hood' && H.point) px(x, 8, ht - 2, c); }
        else if (fr) {
          hline(x, 4, 11, ht - 1, c); rect(x, 3, ht, 10, 4, c); vline(x, 3, ht + 4, ht + 9, c); vline(x, 4, ht + 4, ht + 9, c); vline(x, 11, ht + 4, ht + 9, c); vline(x, 12, ht + 4, ht + 9, c);
          hline(x, 5, 10, ht + 4, shade(L.skin, -0.45)); if (H.point) px(x, 8, ht - 2, c);
          if (H.t === 'hoodmask') rect(x, 5, ht + 7, 6, 2, H.mask || cd);
          px(x, 5, ht + 5, L.glowEyes || L.eyes); px(x, 10, ht + 5, L.glowEyes || L.eyes);
        } else {
          hline(x, 4, 11, ht - 1, c); rect(x, 3, ht, 10, 4, c); rect(x, 7, ht + 4, 6, 6, c); vline(x, 6, ht + 4, ht + 9, cd);
          hline(x, 3, 6, ht + 4, shade(L.skin, -0.45)); if (H.point) px(x, 12, ht - 2, c);
          if (H.t === 'hoodmask') rect(x, 2, ht + 7, 5, 2, H.mask || cd);
          px(x, 4, ht + 5, L.glowEyes || L.eyes);
        }
        break;
      case 'feather':
        rect(x, 4, ht - 2, 8, 3, c); hline(x, 1, 14, ht + 1, c); hline(x, 2, 13, ht + 2, cd); hline(x, 4, 11, ht, shade(c, -0.15));
        { const fc = H.c2 || '#ffffff'; const pts = sd ? [[11, -3], [12, -4], [13, -5], [12, -3]] : [[11, -3], [12, -4], [13, -5], [12, -2], [13, -4]]; for (const [a, b] of pts) px(x, a, ht + b, fc); }
        break;
      case 'crown':
        rect(x, 4, ht - 1, 8, 2, '#feae34'); px(x, 4, ht - 2, '#feae34'); px(x, 7, ht - 2, '#feae34'); px(x, 8, ht - 2, '#feae34'); px(x, 11, ht - 2, '#feae34'); px(x, 7, ht - 1, '#e43b44');
        break;
      case 'tiara':
        hline(x, 4, 11, ht + 1, c || '#c0cbdc'); px(x, 7, ht, c2 || '#2ce8f5'); px(x, 8, ht, c2 || '#2ce8f5');
        break;
      case 'cap':
        hline(x, 4, 11, ht - 1, c); rect(x, 3, ht, 10, 2, c); hline(x, 3, 12, ht + 2, cd); if (fr) hline(x, 4, 11, ht + 3, cd);
        break;
      case 'antlers': {
        const a = H.c || '#8f563b';
        hline(x, 3, 12, ht + 1, H.c2 || '#3e8948'); px(x, 5, ht + 1, '#63c74d'); px(x, 10, ht + 1, '#63c74d');
        if (!sd) { for (const [p, q] of [[4, 0], [4, -1], [3, -2], [4, -3], [5, -2]]) { px(x, p, ht + q, a); px(x, 15 - p, ht + q, a); } }
        else for (const [p, q] of [[8, 0], [8, -1], [7, -2], [8, -3], [9, -2]]) px(x, p, ht + q, a);
        break;
      }
      case 'bandana':
        rect(x, 3, ht + 1, 10, 2, c); if (!fr) { rect(x, sd ? 12 : 7, ht + 3, 2, 3, c); }
        else { px(x, 13, ht + 2, c); px(x, 13, ht + 3, c); }
        break;
      case 'straw':
        rect(x, 4, ht - 2, 8, 3, '#e4c060'); hline(x, 0, 15, ht + 1, '#e4c060'); hline(x, 1, 14, ht + 2, '#c09a40'); hline(x, 4, 11, ht, c || '#a22633');
        break;
      case 'mitre':
        rect(x, 5, ht - 4, 6, 6, c || '#f4ecd8'); vline(x, 7, ht - 4, ht + 1, '#feae34'); vline(x, 8, ht - 4, ht + 1, '#feae34'); hline(x, 5, 10, ht + 1, '#feae34'); px(x, 5, ht - 4, OUT); px(x, 10, ht - 4, OUT);
        break;
      case 'circlet':
        hline(x, 3, 12, ht + 2, c); px(x, 7, ht + 2, c2); px(x, 8, ht + 2, c2);
        break;
    }
  }
  function weapon(x, L, dir, bt, bb) {
    const w = L.weapon; if (!w) return;
    const metal = '#dfe6ef', wood = '#8f563b', gold = '#feae34';
    let X = 13;
    if (dir === 'side') X = 5;
    if (dir === 'back') {
      if (w === 'sword' || w === 'greatsword' || w === 'axe' || w === 'greataxe' || w === 'spear') { line(x, 11, bt - 3, 4, bt + 5, w === 'axe' || w === 'greataxe' ? wood : metal); if (w === 'greataxe' || w === 'axe') rect(x, 10, bt - 4, 3, 3, '#8a93a8'); else px(x, 11, bt - 4, gold); return; }
      if (w === 'bow') { line(x, 11, bt - 3, 5, bt + 6, wood); rect(x, 9, bt, 2, 5, '#6b4527'); px(x, 9, bt - 1, metal); px(x, 10, bt - 1, metal); return; }
      if (w === 'lute') { ellipse(x, 7, bt + 3, 2, 2, '#b86f50'); line(x, 8, bt + 1, 11, bt - 3, '#6b4527'); return; }
      if (w === 'daggers' || w === 'dagger') { line(x, 5, bt + 3, 8, bt + 6, metal); return; }
    }
    switch (w) {
      case 'sword': vline(x, X, bt - 4, bt + 3, metal); hline(x, X - 1, X + 1, bb, gold); px(x, X, bb + 1, '#5e3a24'); break;
      case 'greatsword': vline(x, X, bt - 7, bt + 3, metal); vline(x, X + (dir === 'side' ? -1 : 1), bt - 6, bt + 2, '#b4bccc'); hline(x, X - 1, X + 1, bb, gold); px(x, X, bb + 1, '#5e3a24'); break;
      case 'axe': vline(x, X, bt - 5, bb + 3, wood); rect(x, X + (dir === 'side' ? -2 : 1), bt - 5, 2, 4, '#8a93a8'); break;
      case 'greataxe': vline(x, X, bt - 7, bb + 4, wood); rect(x, X + 1, bt - 7, 2, 5, '#8a93a8'); rect(x, X - 2, bt - 6, 2, 3, '#8a93a8'); break;
      case 'staff': vline(x, X, bt - 11, 22, wood); { const oc = L.orb || '#2ce8f5'; rect(x, X - 1, bt - 13, 3, 3, oc); px(x, X - 1, bt - 13, '#ffffff'); } break;
      case 'wstaff': vline(x, X, bt - 11, 22, '#6b4527'); px(x, X - 1, bt - 12, '#3e8948'); px(x, X + 1, bt - 12, '#63c74d'); px(x, X, bt - 13, '#63c74d'); px(x, X + 1, bt - 10, '#3e8948'); break;
      case 'bow': for (let i = 0; i <= 10; i++) { const k = i === 0 || i === 10 ? 1 : i === 1 || i === 9 ? 0 : -1; px(x, X + (dir === 'side' ? -k : k), bt - 4 + i, wood); } vline(x, X + (dir === 'side' ? 1 : -1), bt - 4, bt + 6, '#c0cbdc'); break;
      case 'mace': vline(x, X, bt + 1, bb + 3, wood); rect(x, X - 1, bt - 2, 3, 3, '#8a93a8'); px(x, X, bt - 3, '#8a93a8'); break;
      case 'hammer': vline(x, X, bt, bb + 3, wood); rect(x, X - 2, bt - 2, 5, 3, '#8a93a8'); break;
      case 'dagger': vline(x, X, bt + 1, bt + 3, metal); hline(x, X - 1, X + 1, bt + 4, gold); break;
      case 'daggers': vline(x, X, bt + 1, bt + 3, metal); hline(x, X - 1, X + 1, bt + 4, gold); if (dir === 'front') { vline(x, 2, bt + 1, bt + 3, metal); hline(x, 1, 3, bt + 4, gold); } break;
      case 'spear': vline(x, X, bt - 12, 22, wood); vline(x, X, bt - 14, bt - 12, metal); break;
      case 'lute': ellipse(x, X, bb, 2, 2, '#b86f50'); px(x, X, bb, '#3e2731'); vline(x, X, bt - 2, bb - 3, '#6b4527'); break;
      case 'tome': rect(x, X - 1, bb - 2, 3, 3, L.orb || '#68386c'); px(x, X, bb - 1, '#feae34'); break;
      case 'orb': rect(x, X - 1, bb - 2, 3, 3, L.orb || '#8a4bd1'); px(x, X - 1, bb - 2, '#ffffff'); break;
      case 'symbol': rect(x, X - 1, bb - 2, 3, 3, gold); px(x, X, bb - 1, '#fff6c2'); break;
      case 'pick': vline(x, X, bt - 3, bb + 3, wood); hline(x, X - 2, X + 2, bt - 3, '#8a93a8'); px(x, X - 2, bt - 2, '#8a93a8'); px(x, X + 2, bt - 2, '#8a93a8'); break;
      case 'scythe': vline(x, X, bt - 8, 22, wood); hline(x, X - 4, X, bt - 8, metal); px(x, X - 4, bt - 7, metal); break;
    }
  }
  // ---------- de costas ----------
  function back(x, L, f) {
    const sm = L.small ? 3 : 0, ht = 4 + sm, bt = 14 + sm, bb = Math.min(18 + sm, 20), wide = L.wide ? 1 : 0;
    const sl = L.sleeves === 'skin' ? L.skin : L.sleeves || L.top;
    if (L.robe) {
      const rc = L.robeColor || L.top;
      for (let r = bb + 1; r <= 22; r++) hline(x, r === bb + 1 ? 5 - wide : 4 - wide, r === bb + 1 ? 10 + wide : 11 + wide, r, r === 22 ? shade(rc, -0.3) : rc);
      if (f !== 2) rect(x, 5, 23, 2, 1, L.boots); if (f !== 1) rect(x, 9, 23, 2, 1, L.boots);
    } else {
      const legL = f === 2 ? 1 : 0, legR = f === 1 ? 1 : 0;
      if (bb < 21) { rect(x, 5, bb + 1, 2, 21 - bb - legL, L.bottom); rect(x, 9, bb + 1, 2, 21 - bb - legR, L.bottom); }
      rect(x, 5, 22 - legL, 2, 2, L.boots); rect(x, 9, 22 - legR, 2, 2, L.boots);
    }
    rect(x, 5 - wide, bt, 6 + wide * 2, bb - bt + 1, shade(L.top, -0.08));
    if (L.belt) hline(x, 5 - wide, 10 + wide, bb, L.belt);
    vline(x, 4 - wide, bt, bb - 1, sl); px(x, 4 - wide, bb, L.hands || L.skin); vline(x, 11 + wide, bt, bb - 1, sl); px(x, 11 + wide, bb, L.hands || L.skin);
    if (L.pads) { rect(x, 4 - wide, bt, 2, 2, L.pads); rect(x, 10 + wide, bt, 2, 2, L.pads); }
    if (L.shield && !L.cape) { rect(x, 5, bt, 6, 5, L.shield); rect(x, 6, bt + 5, 4, 1, L.shield); if (L.shieldMark) rect(x, 7, bt + 2, 2, 2, L.shieldMark); }
    weapon(x, L, 'back', bt, bb);
    if (L.cape) { rect(x, 4 - wide, bt, 8 + wide * 2, 22 - bt, L.cape); vline(x, 7, bt + 1, 21, shade(L.cape, -0.2)); hline(x, 4 - wide, 11 + wide, 21, shade(L.cape, -0.3)); }
    head(x, L, ht, 'back');
  }
  // ---------- de lado (esquerda) ----------
  function side(x, L, f) {
    const sm = L.small ? 3 : 0, ht = 4 + sm, bt = 14 + sm, bb = Math.min(18 + sm, 20), wide = L.wide ? 1 : 0;
    const sl = L.sleeves === 'skin' ? L.skin : L.sleeves || L.top;
    if (L.cape) { rect(x, 10 + wide, bt, 2, 22 - bt, L.cape); px(x, 12 + wide, 20 - (f === 1 ? 1 : 0), L.cape); px(x, 12 + wide, 21, L.cape); }
    if (L.robe) {
      const rc = L.robeColor || L.top;
      for (let r = bb + 1; r <= 22; r++) hline(x, 5 - wide - (r > 20 ? 1 : 0), 10 + wide, r, r === 22 ? shade(rc, -0.3) : rc);
      if (f === 1) rect(x, 3, 23, 3, 1, L.boots); else if (f === 2) rect(x, 8, 23, 3, 1, L.boots); else rect(x, 5, 23, 4, 1, L.boots);
    } else if (f === 0) {
      if (bb < 21) rect(x, 6, bb + 1, 4, 21 - bb, L.bottom);
      rect(x, 6, 22, 4, 1, L.boots); rect(x, 5, 23, 5, 1, L.boots);
    } else {
      const a = f === 1 ? -1 : 1;
      if (bb < 21) { rect(x, 6 + (a < 0 ? -1 : 2), bb + 1, 2, 21 - bb, L.bottom); rect(x, 6 + (a < 0 ? 2 : -1), bb + 1, 2, 20 - bb, shade(L.bottom, -0.2)); }
      rect(x, a < 0 ? 4 : 7, 22, 3, 2, L.boots); rect(x, a < 0 ? 8 : 4, 21, 3, 2, shade(L.boots, -0.15));
    }
    rect(x, 6 - wide, bt, 5 + wide * 2, bb - bt + 1, L.top); vline(x, 10 + wide, bt, bb, shade(L.top, -0.25));
    if (L.belt) hline(x, 6 - wide, 10 + wide, bb, L.belt);
    if (L.emblem) px(x, 7, bt + 1, L.emblem);
    if (L.shield) { rect(x, 6, bt, 4, 5, L.shield); vline(x, 6, bt, bt + 4, shade(L.shield, 0.3)); if (L.shieldMark) px(x, 8, bt + 2, L.shieldMark); }
    const sw = f === 1 ? -1 : f === 2 ? 1 : 0;
    vline(x, 8 + sw, bt, bb - 1, sl); px(x, 8 + sw, bb, L.hands || L.skin);
    if (L.pads) rect(x, 7, bt, 3, 2, L.pads);
    head(x, L, ht, 'side');
    weapon(x, L, 'side', bt, bb);
  }
  // só o quadro de frente parado (16x24): escolhas do editor de aparência
  let ocache = {}, nOne = 0;
  G.R.aoPerder(() => { cache = {}; pcache = {}; ocache = {}; nCache = nPort = nOne = 0; });
  function one(Lraw) {
    const key = JSON.stringify(Lraw);
    if (ocache[key]) return ocache[key];
    const a = mkCanvas(16, 24, 1); front(a.x, defaults(Lraw), 0);
    if (++nOne > 900) { ocache = {}; nOne = 1; }
    return (ocache[key] = outlineCanvas(a.c, OUT));
  }
  const rapido = new WeakMap(); // celular: a mesma aparência é conferida quatro vezes por segundo, não a cada quadro
  function sheet(Lraw) {
    const cel = G.Cel && G.Cel.on, r = cel && Lraw && rapido.get(Lraw); if (r && r.cache === cache && G.time - r.t < 0.25 && G.time >= r.t) return r.c;
    const key = JSON.stringify(Lraw);
    if (cache[key]) { if (cel && Lraw) rapido.set(Lraw, { c: cache[key], cache, t: G.time }); return cache[key]; }
    const L = defaults(Lraw);
    const { c, x } = mkCanvas(48, 96);
    for (let f = 0; f < 3; f++) {
      const a = mkCanvas(16, 24, 1); front(a.x, L, f); x.drawImage(outlineCanvas(a.c, OUT), f * 16, 0);
      const b = mkCanvas(16, 24, 1); side(b.x, L, f); const sb = outlineCanvas(b.c, OUT); x.drawImage(sb, f * 16, 24); x.drawImage(flipH(sb), f * 16, 48);
      const d = mkCanvas(16, 24, 1); back(d.x, L, f); x.drawImage(outlineCanvas(d.c, OUT), f * 16, 72);
    }
    if (++nCache > 500) { cache = {}; nCache = 1; }
    cache[key] = c;
    return c;
  }
  // ---------- retrato 32x32 ----------
  function portrait(Lraw) {
    const key = JSON.stringify(Lraw);
    if (pcache[key]) return pcache[key];
    const L = defaults(Lraw);
    const { c, x } = mkCanvas(32, 32, 1);
    const sk = L.skin, sk2 = shade(sk, -0.18), sk3 = shade(sk, -0.32), hc = L.hair, hh = shade(hc, 0.25), hd = shade(hc, -0.25);
    const hs = L.hat ? L.hat.t : null, hood = hs === 'hood' || hs === 'hoodmask' || hs === 'cowl';
    // ombros / roupa
    const top = L.top, t2 = L.top2 || shade(top, -0.25);
    rect(x, 3, 26, 26, 6, top); rect(x, 6, 24, 20, 2, top); hline(x, 6, 25, 24, shade(top, 0.15));
    if (L.cape) { rect(x, 2, 26, 4, 6, L.cape); rect(x, 26, 26, 4, 6, L.cape); }
    if (L.pads) { rect(x, 3, 25, 6, 3, L.pads); rect(x, 23, 25, 6, 3, L.pads); }
    if (L.trim) { vline(x, 15, 26, 31, L.trim); vline(x, 16, 26, 31, L.trim); }
    if (L.emblem) rect(x, 14, 27, 4, 3, L.emblem);
    vline(x, 26, 26, 31, t2);
    if (hood) { const hcol = L.hat.c; rect(x, 4, 22, 24, 10, hcol); }
    // pescoço e cabeça
    rect(x, 13, 21, 6, 4, sk2);
    ellipse(x, 16, 13, 9, 10, sk);
    vline(x, 24, 9, 18, sk2); vline(x, 25, 11, 16, sk2); hline(x, 12, 20, 23, sk2);
    // orelhas
    if (L.ears === 'pointy') { line(x, 6, 13, 3, 9, sk); line(x, 6, 14, 4, 10, sk2); line(x, 25, 13, 28, 9, sk); line(x, 25, 14, 27, 10, sk2); }
    else { rect(x, 6, 12, 2, 4, sk2); rect(x, 24, 12, 2, 4, sk2); }
    // olhos
    const ey = 13;
    for (const ex of [11, 19]) { rect(x, ex, ey, 3, 3, '#ffffff'); rect(x, ex + 1, ey, 2, 3, L.glowEyes || L.eyes); px(x, ex + 1, ey, '#ffffff'); hline(x, ex - 1, ex + 3, ey - 2, hd); }
    if (L.glowEyes) { px(x, 12, 14, L.glowEyes); px(x, 20, 14, L.glowEyes); }
    px(x, 16, 17, sk3); px(x, 16, 16, sk2); hline(x, 14, 18, 20, shade(sk, -0.4)); px(x, 13, 19, sk2);
    if (L.blush) { rect(x, 9, 17, 2, 1, '#e88a8a'); rect(x, 21, 17, 2, 1, '#e88a8a'); }
    if (L.beard) { const b = L.beard; rect(x, 8, 18, 16, 4, b); rect(x, 10, 22, 12, 3, b); rect(x, 12, 25, 8, 2, b); hline(x, 14, 18, 20, shade(b, -0.35)); hline(x, 9, 23, 17, b); }
    if (L.mask) rect(x, 8, 17, 16, 6, L.mask);
    // cabelo
    if (!hood && hs !== 'fullhelm' && L.hairStyle !== 'none' && L.hairStyle !== 'bald' && L.hairStyle !== 'topknot') {
      ellipse(x, 16, 7, 10, 5, hc); rect(x, 6, 6, 3, 9, hc); rect(x, 23, 6, 3, 9, hc);
      for (let i = 0; i < 6; i++) { const bx2 = 8 + i * 3; rect(x, bx2, 9, 2, 1 + (i % 2) * 2, hc); }
      hline(x, 11, 16, 3, hh); hline(x, 9, 12, 4, hh);
      if (L.hairStyle === 'long' || L.hairStyle === 'wild' || L.hairStyle === 'braids') { rect(x, 4, 10, 4, 15, hc); rect(x, 24, 10, 4, 15, hc); vline(x, 5, 12, 23, hh); }
      if (L.hairStyle === 'spiky' || L.hairStyle === 'wild') { for (const a of [8, 12, 16, 20, 24]) { px(x, a, 1, hc); px(x, a, 2, hc); } }
      if (L.hairStyle === 'bun') disc(x, 16, 2, 3, hc);
      if (L.hairStyle === 'ponytail') rect(x, 25, 9, 3, 10, hc);
    } else if (L.hairStyle === 'bald' || L.hairStyle === 'topknot') {
      px(x, 13, 5, shade(sk, 0.3)); px(x, 14, 5, shade(sk, 0.3)); px(x, 12, 6, shade(sk, 0.3));
      if (L.hairStyle === 'topknot') { rect(x, 14, 0, 4, 4, hc); }
    }
    // chapéus
    if (hs) {
      const H = L.hat, hcl = H.c, c2 = H.c2 || shade(hcl || '#888888', 0.3), cd = shade(hcl || '#888888', -0.3);
      switch (hs) {
        case 'helm': case 'horned':
          ellipse(x, 16, 7, 10, 5, hcl); rect(x, 6, 7, 20, 4, hcl); hline(x, 6, 25, 10, c2); rect(x, 15, 10, 2, 6, c2); rect(x, 6, 10, 3, 8, hcl); rect(x, 23, 10, 3, 8, hcl);
          if (hs === 'horned') { const hc2 = H.horn || '#e8e0c8'; for (let i = 0; i < 6; i++) { rect(x, 4 - Math.floor(i / 2), 8 - i, 3, 1, hc2); rect(x, 25 + Math.floor(i / 2), 8 - i, 3, 1, hc2); } }
          break;
        case 'fullhelm':
          ellipse(x, 16, 13, 10, 11, hcl); vline(x, 9, 6, 20, c2); hline(x, 9, 23, 13, OUT); hline(x, 9, 23, 14, OUT); rect(x, 15, 13, 2, 8, OUT);
          if (H.plume) { rect(x, 14, 0, 4, 4, H.plume); rect(x, 18, 1, 3, 2, H.plume); }
          break;
        case 'pointy':
          rect(x, 2, 9, 28, 2, hcl); hline(x, 3, 28, 11, cd); for (let i = 0; i < 9; i++) hline(x, 9 + i, 22 - Math.floor(i * 0.9), 8 - i, hcl); rect(x, 20, 0, 4, 2, hcl);
          if (H.c2) { rect(x, 13, 4, 2, 2, H.c2); px(x, 12, 5, H.c2); px(x, 15, 5, H.c2); hline(x, 7, 24, 8, shade(H.c2, -0.2)); }
          break;
        case 'hood': case 'hoodmask': case 'cowl':
          ellipse(x, 16, 10, 12, 10, hcl); rect(x, 4, 10, 4, 14, hcl); rect(x, 24, 10, 4, 14, hcl);
          ellipse(x, 16, 15, 7, 8, sk); hline(x, 10, 22, 8, cd); hline(x, 9, 23, 9, shade(sk, -0.45));
          for (const ex of [12, 19]) { rect(x, ex, 13, 2, 3, L.glowEyes || L.eyes); }
          if (hs === 'hoodmask') rect(x, 9, 17, 14, 6, H.mask || cd);
          if (H.point) rect(x, 15, 0, 3, 2, hcl);
          break;
        case 'feather':
          rect(x, 8, 2, 16, 6, hcl); rect(x, 2, 7, 28, 2, hcl); hline(x, 3, 28, 9, cd); hline(x, 8, 23, 6, shade(hcl, -0.15));
          for (let i = 0; i < 6; i++) { rect(x, 22 + i, 5 - i, 2, 1, c2); }
          break;
        case 'crown': rect(x, 8, 3, 16, 4, '#feae34'); for (const a of [8, 13, 18, 23]) rect(x, a, 0, 2, 3, '#feae34'); rect(x, 15, 4, 2, 2, '#e43b44'); break;
        case 'tiara': hline(x, 8, 23, 6, hcl || '#c0cbdc'); rect(x, 15, 4, 2, 2, c2 || '#2ce8f5'); break;
        case 'cap': ellipse(x, 16, 6, 10, 4, hcl); hline(x, 6, 26, 9, cd); break;
        case 'antlers': hline(x, 6, 25, 6, H.c2 || '#3e8948'); for (const [a, b] of [[9, 4], [8, 2], [9, 0], [7, 1], [10, 2]]) { px(x, a, b, H.c || '#8f563b'); px(x, 31 - a, b, H.c || '#8f563b'); } rect(x, 9, 3, 2, 3, H.c || '#8f563b'); rect(x, 21, 3, 2, 3, H.c || '#8f563b'); break;
        case 'bandana': rect(x, 6, 6, 20, 4, hcl); rect(x, 25, 9, 3, 5, hcl); break;
        case 'straw': rect(x, 8, 1, 16, 6, '#e4c060'); rect(x, 0, 6, 32, 2, '#e4c060'); hline(x, 1, 30, 8, '#c09a40'); hline(x, 8, 23, 5, hcl || '#a22633'); break;
        case 'mitre': rect(x, 10, 0, 12, 7, hcl || '#f4ecd8'); rect(x, 15, 0, 2, 7, '#feae34'); hline(x, 10, 21, 6, '#feae34'); break;
        case 'circlet': hline(x, 7, 24, 7, hcl); rect(x, 15, 6, 2, 2, c2); break;
      }
    }
    const out = outlineCanvas(c, OUT);
    if (++nPort > 300) { pcache = {}; nPort = 1; }
    pcache[key] = out;
    return out;
  }
  return { sheet, portrait, one };
})();
G.R.Chars = Chars;

// G.LOOKS (aparência inicial de cada classe) fica em 11-data-classes.js; as opções do editor, em 21-sys-look.js


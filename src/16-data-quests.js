// =====================================================================
//  ELDORIA · missões (principais e secundárias), contratos da guilda,
//  informações do diário (lore) e encontros nomeados
//  Etapa: texto | { t, kill, n, next } | { t, item, n, auto } | { t, map, cond }
//  se: [condição, outro texto] troca o que o diário mostra
// =====================================================================
{ // escopo próprio
const Q = (G.D.QUESTS = {});
// ===================== HISTÓRIA PRINCIPAL =====================
Q.mq1 = { n: 'O Selo de Pedra Clara', type: 'main', lvl: 1,
  d: 'Tremores sacodem Pedra Clara e homens de capuz cinzento rondam o cemitério. O Ancião Bram teme pelo que dorme sob a velha cripta.',
  stages: [
    { t: 'Prove seu valor ao Ancião Bram: derrote 3 lobos ou javalis nos Campos (ao sul da vila).', kill: ['lobo', 'javali'], n: 3 },
    'Volte ao Ancião Bram, na casa ao norte da praça.',
    'Investigue a Cripta de Pedra Clara, no cemitério a nordeste. Leve aliados!',
    'Examine o Selo de Pedra na câmara mais funda da cripta.',
    'Conte ao Ancião Bram o que você viu na cripta.',
  ],
  rew: { xp: 350, gold: 120, items: [['pocao', 3], ['eter', 2]], rep: { pedra: 10 } } };
Q.mq2 = { n: 'Cartas para o Rei', type: 'main', lvl: 5,
  d: 'O Selo de Pedra resistiu, mas está rachado. O Ancião Bram pediu que você leve sua carta ao Rei Aldren de Valdoria e conte o que viu.',
  stages: [
    { t: 'Siga pela Estrada Real (sul dos Campos) até o Reino de Valdoria.', map: 'valdoria' },
    'Entregue a carta do Ancião Bram ao Rei Aldren, na sala do trono do castelo (norte da cidade).',
    'Encontre a Princesa Lyra nos jardins do castelo.',
    'Investigue os Esgotos de Valdoria (entrada ao lado do mercado, no sudeste).',
    'Leve o Livro de Contas da Mão Cinzenta à Princesa Lyra — ou ao Rei, diante de toda a corte.',
  ],
  rew: { xp: 900, gold: 300, items: [['pocao_maior', 3], ['eter_maior', 1]], rep: { coroa: 15 } } };
Q.mq3 = { n: 'A Lua Partida', type: 'main', lvl: 9,
  d: 'O Livro de Contas fala do "Arauto", que segue para a Floresta de Lunaris para romper o Selo da Lua. Os druidas do Círculo precisam ser avisados.',
  stages: [
    { t: 'Viaje para oeste até a Floresta de Lunaris e procure a Arquidruida Sylvara na Aldeia da Lua.', map: 'aldeia_lunaris' },
    'Fale com a Arquidruida Sylvara.',
    'Recupere a Lágrima da Lua nas Ruínas de Astraleth (norte da floresta).',
    'Volte depressa ao Bosque do Selo Lunar, ao lado da aldeia!',
    'Fale com Sylvara sobre o que aconteceu.',
  ],
  rew: { xp: 1800, gold: 500, items: [['elixir', 2], ['fenix', 2]], rep: { circulo: 20 } } };
Q.mq4 = { n: 'O Coração da Montanha', type: 'main', lvl: 12,
  d: 'Restam dois selos. Um deles pulsa sob as Montanhas de Drakmor, guardado pelo dragão Ignaroth — e a Companhia Veio Dourado cava cada vez mais fundo.',
  stages: [
    { t: 'Suba às Montanhas de Drakmor pela trilha a leste de Valdoria e chegue ao Forte de Drakmor.', map: 'forte_drakmor' },
    'Fale com o Capataz Gorm, no salão da Companhia Veio Dourado.',
    'Desça às Minas de Drakmor e descubra por que o túnel profundo foi lacrado.',
    { t: 'Encontre o Ninho de Ignaroth, no coração da montanha.', se: ['flag:ignaroth_fim', 'Volte ao Forte de Drakmor.'], map: 'valdoria', cond: 'flag:ignaroth_fim' },
    'Volte a Valdoria: um mensageiro trouxe notícias terríveis do castelo.',
    'Encontre a Princesa Lyra, escondida na Taverna do Grifo.',
  ],
  rew: { xp: 3200, gold: 900, items: [['pocao_superior', 3], ['elixir', 2]], rep: { mineiros: 20, coroa: 10 } } };
Q.mq5 = { n: 'O Rei do Vazio', type: 'main', lvl: 16,
  d: 'O Chanceler Morvain, líder da Mão Cinzenta, fugiu para as Terras Corrompidas levando a Coroa-Chave. Só o último selo separa Eldoria do Vazio.',
  stages: [
    { t: 'Atravesse as Terras Corrompidas (norte de Lunaris) até o Último Bastião.', map: 'ultimo_bastiao' },
    'Fale com a Comandante Ysolde, no Último Bastião.',
    'Recupere a Memória da Aurora no Santuário Afundado, a leste do Bastião.',
    'Conte à Comandante Ysolde a verdade sobre o Rei do Vazio.',
    'Invada a Cidadela do Vazio, ao norte. Encontre Kael.',
    'Detenha o Chanceler Morvain no salão do trono da Cidadela.',
    'Enfrente o Rei do Vazio no topo da Cidadela.',
  ],
  rew: { xp: 6000, gold: 2000 } };
// ===================== PEDRA CLARA · secundárias =====================
Q.sq_ervas = { n: 'Ervas para a Capela', type: 'side', lvl: 1, d: 'A Irmã Maren precisa de Erva-lunar para preparar remédios contra a febre que se espalha pela vila.',
  stages: [{ t: 'Colete 5 Ervas-lunares (Campos e Caverna).', item: 'erva_lunar', n: 5, auto: 1 }, 'Leve as ervas à Irmã Maren, na capela.'], rew: { xp: 120, gold: 40, items: [['pocao', 3], ['antidoto', 2]], rep: { pedra: 5 } } };
Q.sq_ratos = { n: 'Ratos no Porão', type: 'side', lvl: 2, d: 'Marta, da estalagem, ouve guinchos enormes vindos do porão. Algo grande se instalou lá embaixo.',
  stages: [{ t: 'Desça ao porão da estalagem (porta nos fundos) e derrote o Rei dos Ratos.', kill: ['rei_ratos'], n: 1 }, 'Conte a Marta que o porão está limpo.'], rew: { xp: 180, gold: 60, items: [['racao', 3], ['pocao', 2]], rep: { pedra: 5 } } };
Q.sq_anel = { n: 'O Anel de Lúcia', type: 'side', lvl: 2, d: 'Lúcia perdeu o anel de noivado de sua falecida mãe. Ela jura que os ratos da estalagem levaram para algum ninho.',
  stages: [{ t: 'Encontre o Anel de Noivado (talvez no ninho dos ratos, no porão da estalagem).', item: 'anel_noivado', n: 1, auto: 1 }, 'Devolva o anel a Lúcia.'], rew: { xp: 100, gold: 30, loot: [2, 'incomum'] } };
Q.menino_perdido = { n: 'O Menino Perdido', type: 'side', lvl: 2, d: 'Téo, filho de Lúcia, entrou na Caverna dos Vagalumes atrás de cogumelos brilhantes e não voltou.',
  stages: ['Encontre Téo na Caverna dos Vagalumes (oeste dos Campos).', 'Leve Téo de volta para casa, em Pedra Clara.'], rew: { xp: 220, gold: 50, items: [['pocao', 2]], rep: { pedra: 8 } } };
Q.lobo_colina = { n: 'A Fera da Colina', type: 'side', lvl: 4, d: 'Um lobo gigante de pelo cinzento, a Presa-Cinzenta, está atacando o rebanho do Fazendeiro Ivo. Dizem que seus olhos brilham em roxo.',
  stages: [{ t: 'Cace a Presa-Cinzenta no sudeste dos Campos.', kill: ['presa_cinzenta'], n: 1 }, 'Conte ao Fazendeiro Ivo, no sítio a leste dos Campos, que a fera está morta.'], rew: { xp: 320, gold: 90, loot: [4, 'raro'], rep: { pedra: 5 } } };
Q.sq_cogumelos = { n: 'Cogumelos que Brilham', type: 'side', lvl: 2, d: 'O Velho Joran quer Cogumelos Luminosos da caverna para um tônico "que faz os ossos pararem de ranger".',
  stages: [{ t: 'Colete 3 Cogumelos Luminosos na Caverna dos Vagalumes.', item: 'cogumelo_azul', n: 3, auto: 1 }, 'Leve os cogumelos ao Velho Joran.'], rew: { xp: 110, gold: 25, items: [['tonico', 2], ['elixir', 1]] } };
// ===================== VALDORIA · secundárias =====================
Q.sq_garra = { n: 'A Garra da Estrada', type: 'side', lvl: 6, d: 'O bando do chefe Garra embosca caravanas na Estrada Real. A guarda oferece recompensa pela cabeça dele.',
  stages: [{ t: 'Derrote o chefe bandido Garra no acampamento a leste da Estrada Real.', kill: ['chefe_bandido'], n: 1 }, 'Receba a recompensa com o Sargento Brann, no portão sul de Valdoria.'], rew: { xp: 600, gold: 250, loot: [7, 'raro'], rep: { coroa: 8 } } };
Q.sq_goblins = { n: 'Toca dos Goblins', type: 'side', lvl: 5, d: 'Goblins roubaram ferramentas da forja dos Vantis. Estão escondidos no bosque a oeste da Estrada Real.',
  stages: [{ t: 'Derrote 6 goblins na Estrada Real.', kill: ['goblin', 'xama_goblin'], n: 6 }, 'Volte ao Mestre Armeiro Vantis, em Valdoria.'], rew: { xp: 420, gold: 140, items: [['minerio_ferro', 4]], loot: [6, 'incomum'] } };
Q.sq_grimorio = { n: 'O Grimório Roubado', type: 'side', lvl: 7, d: 'Isolde Vantis descobriu que grimórios da Academia foram levados para os esgotos. Um deles é o tratado de seu avô.',
  stages: [{ t: 'Recupere o Grimório Vantis nos Esgotos de Valdoria.', item: 'grimorio_vantis', n: 1, auto: 1 }, 'Devolva o grimório a Isolde.'], rew: { xp: 500, gold: 120, loot: [8, 'raro'] } };
Q.sq_cancao = { n: 'A Canção Proibida', type: 'side', lvl: 8, d: 'Lírio ouviu fragmentos de uma canção sobre "o rei que virou noite". As estrofes estariam gravadas em pedras antigas pelo reino.',
  stages: [{ t: 'Encontre as 3 Estrofes Antigas (Estrada Real, Esgotos e Floresta de Lunaris).', item: 'estrofe', n: 3, auto: 1 }, 'Leve as estrofes a Lírio.'], rew: { xp: 900, gold: 200, loot: [10, 'raro'] } };
// ===================== LUNARIS · secundárias =====================
Q.sq_ente = { n: 'O Ente Enfermo', type: 'side', lvl: 10, d: 'O ancião-árvore Raizmestre está apodrecendo por dentro. Thalia acha que esporos corrompidos tomaram suas raízes.',
  stages: [{ t: 'Destrua 5 criaturas corrompidas (fadas, lobos sombrios ou ursos-coruja) na floresta.', kill: ['fada_corrompida', 'lobo_sombrio', 'urso_coruja'], n: 5 }, 'Volte ao Raizmestre, no coração da floresta.'], rew: { xp: 1100, gold: 260, items: [['elixir', 2]], rep: { circulo: 10 } } };
Q.sq_cinza = { n: 'Onde Está Cinza?', type: 'side', lvl: 11, d: 'A loba companheira de Kestrel sumiu perto das Ruínas de Astraleth. Rastros de aranhas de fase cercam o local.',
  stages: [{ t: 'Derrote 4 aranhas de fase perto das ruínas.', kill: ['aranha_fase'], n: 4 }, 'Conte a Kestrel o que encontrou.'], rew: { xp: 1200, gold: 220, loot: [11, 'raro'] } };
// ===================== DRAKMOR · secundárias =====================
Q.sq_troll = { n: 'O Troll da Ponte', type: 'side', lvl: 13, d: 'Um troll se instalou na ponte do Passo de Drakmor e cobra "pedágio" em carne de cabra — e de viajantes.',
  stages: [{ t: 'Derrote o troll do Passo de Drakmor.', kill: ['troll'], n: 1 }, 'Avise o Sentinela Hald, no portão do forte.'], rew: { xp: 1500, gold: 400, loot: [13, 'raro'], rep: { mineiros: 8 } } };
Q.sq_irmao = { n: 'O Irmão de Borin', type: 'side', lvl: 14, d: 'Borin quer descobrir o que aconteceu com o irmão, Dorrik, soterrado no túnel lacrado pela Companhia.',
  stages: ['Procure sinais de Dorrik nas Minas de Drakmor.', 'Conte a Borin o que descobriu.'], rew: { xp: 1600, gold: 300, items: [['mithril', 2]] } };
// ===================== TERRAS CORROMPIDAS · secundárias =====================
Q.sq_almas = { n: 'Almas Presas', type: 'side', lvl: 17, d: 'Espectros de antigos soldados do Bastião vagam pelas Terras Corrompidas, presos ao Vazio.',
  stages: [{ t: 'Liberte 6 espectros ou sombras famintas.', kill: ['espectro', 'sombra_faminta'], n: 6 }, 'Volte à Irmã Odelia, no Último Bastião.'], rew: { xp: 2500, gold: 600, items: [['agua_benta', 4]], rep: { aurora: 15 } } };
Q.sq_divida = { n: 'A Dívida de Nyx', type: 'side', lvl: 18, d: 'A entidade com quem Nyx rompeu o pacto mandou um Devorador para cobrar. Nyx quer encerrar isso de vez.',
  stages: [{ t: 'Derrote o Devorador nas Terras Corrompidas.', kill: ['devorador'], n: 1 }, 'Fale com Nyx.'], rew: { xp: 2800, gold: 500, loot: [18, 'epico'] } };

// avança etapas do tipo "chegue a tal mapa"
G.on('enterMap', (id) => {
  if (!G.st) return;
  for (const qid of G.S.Quest.active()) {
    const q = G.st.quests[qid], d = G.D.QUESTS[qid], s = d.stages[q.stage];
    if (s && typeof s === 'object' && s.map === id && (!s.cond || G.S.Script.cond(s.cond))) G.S.Quest.advance(qid);
  }
});

// ===================== CONTRATOS DA GUILDA =====================
G.D.CONTRACTS = [
  { id: 'pc_gosmas', town: 'pedra_clara', t: 'Gosmas na plantação', d: 'Gosmas estão comendo o milho dos Campos. Elimine {n}.', kind: 'kill', mon: 'slime', n: [3, 5], lvl: 1, pts: 1, gold: 8, xp: 14, obj: 'Derrote {n} gosmas nos Campos' },
  { id: 'pc_lobos', town: 'pedra_clara', t: 'Lobos famintos', d: 'Lobos rondam a estrada. Abata {n} deles.', kind: 'kill', mon: 'lobo', n: [3, 4], lvl: 2, pts: 1, gold: 12, xp: 20, obj: 'Derrote {n} lobos' },
  { id: 'pc_aranhas', town: 'pedra_clara', t: 'Teias no caminho', d: 'Aranhas gigantes tecem teias perto da caverna. Acabe com {n}.', kind: 'kill', mon: 'aranha', n: [2, 4], lvl: 3, pts: 1, gold: 16, xp: 26, obj: 'Derrote {n} aranhas' },
  { id: 'pc_ervas', town: 'pedra_clara', t: 'Coleta de erva-lunar', d: 'O boticário quer {n} Ervas-lunares frescas.', kind: 'item', item: 'erva_lunar', n: [2, 3], lvl: 1, pts: 1, gold: 12, xp: 15, obj: 'Entregue {n} Ervas-lunares' },
  { id: 'pc_morcegos', town: 'pedra_clara', rank: 1, t: 'Revoada na caverna', d: 'Morcegos da caverna estão atacando o gado à noite. Derrote {n}.', kind: 'kill', mon: 'morcego', n: [4, 6], lvl: 3, pts: 2, gold: 14, xp: 24, obj: 'Derrote {n} morcegos' },
  { id: 'pc_javalis', town: 'pedra_clara', t: 'Javalis no pomar', d: 'Javalis derrubaram a cerca do pomar pela terceira vez. Espante {n}.', kind: 'kill', mon: 'javali', n: [2, 3], lvl: 2, pts: 1, gold: 12, xp: 20, obj: 'Derrote {n} javalis' },
  { id: 'vd_bandidos', town: 'valdoria', t: 'Limpeza da Estrada Real', d: 'Bandidos atacam caravanas. Derrote {n}.', kind: 'kill', mon: 'bandido', n: [3, 5], lvl: 5, pts: 1, gold: 22, xp: 45, obj: 'Derrote {n} bandidos' },
  { id: 'vd_goblins', town: 'valdoria', t: 'Ninho de goblins', d: 'Goblins roubam galinhas nos arredores. Derrote {n}.', kind: 'kill', mon: 'goblin', n: [4, 6], lvl: 5, pts: 1, gold: 18, xp: 40, obj: 'Derrote {n} goblins' },
  { id: 'vd_ratos', town: 'valdoria', t: 'Pragas do esgoto', d: 'Os ratos do esgoto não desistem dos celeiros da cidade. Elimine {n}.', kind: 'kill', mon: 'rato_esgoto', n: [4, 6], lvl: 6, pts: 1, gold: 20, xp: 44, obj: 'Derrote {n} ratos do esgoto' },
  { id: 'vd_lobos', town: 'valdoria', rank: 1, t: 'Matilha atroz', d: 'Lobos atrozes foram vistos ao sul. Abata {n}.', kind: 'kill', mon: 'lobo_atroz', n: [2, 4], lvl: 7, pts: 2, gold: 34, xp: 70, obj: 'Derrote {n} lobos atrozes' },
  { id: 'vd_minerio', town: 'valdoria', t: 'Encomenda da forja', d: 'A forja Vantis precisa de {n} Minérios de Ferro.', kind: 'item', item: 'minerio_ferro', n: [2, 3], lvl: 5, pts: 1, gold: 26, xp: 40, obj: 'Entregue {n} Minérios de Ferro' },
  { id: 'lu_fadas', town: 'aldeia_lunaris', t: 'Fadas enlouquecidas', d: 'Fadas corrompidas atacam os coletores. Derrote {n}.', kind: 'kill', mon: 'fada_corrompida', n: [3, 5], lvl: 9, pts: 1, gold: 30, xp: 80, obj: 'Derrote {n} fadas corrompidas' },
  { id: 'lu_sombrios', town: 'aldeia_lunaris', t: 'Uivos na escuridão', d: 'Lobos sombrios cercam a aldeia. Abata {n}.', kind: 'kill', mon: 'lobo_sombrio', n: [3, 5], lvl: 10, pts: 1, gold: 34, xp: 90, obj: 'Derrote {n} lobos sombrios' },
  { id: 'lu_harpias', town: 'aldeia_lunaris', rank: 2, t: 'Harpias nos penhascos', d: 'Harpias roubam ovos dos grifos sagrados. Derrote {n}.', kind: 'kill', mon: 'harpia', n: [2, 4], lvl: 11, pts: 2, gold: 50, xp: 130, obj: 'Derrote {n} harpias' },
  { id: 'lu_ursos', town: 'aldeia_lunaris', t: 'Penas e patas', d: 'Ursos-coruja descem até as hortas da aldeia. Derrote {n}.', kind: 'kill', mon: 'urso_coruja', n: [2, 3], lvl: 10, pts: 1, gold: 45, xp: 115, obj: 'Derrote {n} ursos-coruja' },
  { id: 'lu_ervas', town: 'aldeia_lunaris', t: 'Remédio do Círculo', d: 'As curandeiras do Círculo pedem {n} Ervas-lunares. Elas voltam a brotar com o tempo.', kind: 'item', item: 'erva_lunar', n: [3, 4], lvl: 8, pts: 1, gold: 22, xp: 55, obj: 'Entregue {n} Ervas-lunares' },
  { id: 'lu_penas', town: 'aldeia_lunaris', rank: 1, t: 'Penas para as flechas', d: 'As arqueiras da aldeia precisam de {n} penas de harpia.', kind: 'item', item: 'pena_harpia', n: [2, 3], lvl: 10, pts: 2, gold: 48, xp: 110, obj: 'Entregue {n} Penas de Harpia' },
  { id: 'dk_lobos', town: 'forte_drakmor', t: 'Uivos no passo', d: 'Lobos do inverno seguem as caravanas pela neve. Abata {n}.', kind: 'kill', mon: 'lobo_inverno', n: [3, 5], lvl: 12, pts: 1, gold: 44, xp: 125, obj: 'Derrote {n} lobos do inverno' },
  { id: 'dk_minerio', town: 'forte_drakmor', t: 'Ferro de verdade', d: 'O mestre-forjador Durgan quer {n} Minérios de Ferro sem chumbo no meio.', kind: 'item', item: 'minerio_ferro', n: [3, 5], lvl: 12, pts: 1, gold: 34, xp: 80, obj: 'Entregue {n} Minérios de Ferro' },
  { id: 'dk_grifos', town: 'forte_drakmor', rank: 1, t: 'Asas sobre o passo', d: 'Grifos selvagens atacam quem sobe a trilha. Derrote {n}.', kind: 'kill', mon: 'grifo', n: [2, 3], lvl: 13, pts: 2, gold: 72, xp: 190, obj: 'Derrote {n} grifos' },
  { id: 'dk_yetis', town: 'forte_drakmor', t: 'Yetis na trilha', d: 'Yetis bloqueiam a trilha de suprimentos. Derrote {n}.', kind: 'kill', mon: 'yeti', n: [2, 3], lvl: 12, pts: 2, gold: 60, xp: 160, obj: 'Derrote {n} yetis' },
  { id: 'dk_kobolds', town: 'forte_drakmor', t: 'Kobolds nas minas', d: 'Kobolds sabotam os trilhos. Derrote {n}.', kind: 'kill', mon: 'kobold', n: [4, 6], lvl: 12, pts: 1, gold: 40, xp: 120, obj: 'Derrote {n} kobolds' },
  { id: 'dk_mithril', town: 'forte_drakmor', rank: 2, t: 'Veio de mithril', d: 'O clã paga bem por {n} Mithril.', kind: 'item', item: 'mithril', n: [1, 2], lvl: 13, pts: 2, gold: 90, xp: 150, obj: 'Entregue {n} Mithril' },
  { id: 'ub_caes', town: 'ultimo_bastiao', t: 'Cães do Vazio', d: 'Matilhas de cães do Vazio rondam as muralhas. Derrote {n}.', kind: 'kill', mon: 'cao_vazio', n: [3, 5], lvl: 16, pts: 2, gold: 80, xp: 260, obj: 'Derrote {n} cães do Vazio' },
  { id: 'ub_sombras', town: 'ultimo_bastiao', t: 'Fome sem corpo', d: 'Sombras famintas apagam as lanternas da patrulha. Derrote {n}.', kind: 'kill', mon: 'sombra_faminta', n: [3, 4], lvl: 16, pts: 2, gold: 85, xp: 270, obj: 'Derrote {n} sombras famintas' },
  { id: 'ub_espectros', town: 'ultimo_bastiao', t: 'Descanso aos soldados', d: 'Espectros da Aurora repetem na névoa a última ordem que ouviram. Liberte {n}.', kind: 'kill', mon: 'espectro', n: [2, 4], lvl: 15, pts: 2, gold: 78, xp: 250, obj: 'Liberte {n} Espectros da Aurora' },
  { id: 'ub_cristais', town: 'ultimo_bastiao', rank: 1, t: 'Vidro que sussurra', d: 'A forja do Bastião estuda os cristais do Vazio. Traga {n}, bem embrulhados.', kind: 'item', item: 'cristal_vazio', n: [1, 2], lvl: 16, pts: 3, gold: 170, xp: 430, obj: 'Entregue {n} Cristais do Vazio' },
  { id: 'ub_cavaleiros', town: 'ultimo_bastiao', rank: 2, t: 'Armaduras vazias', d: 'Cavaleiros corrompidos marcham em círculos ao redor da muralha. Derrote {n}.', kind: 'kill', mon: 'cavaleiro_corrompido', n: [2, 3], lvl: 17, pts: 3, gold: 125, xp: 350, obj: 'Derrote {n} cavaleiros corrompidos' },
  { id: 'ub_olhos', town: 'ultimo_bastiao', rank: 3, t: 'Olhos no céu', d: 'Olhos abissais espionam o Bastião. Derrote {n}.', kind: 'kill', mon: 'olho_abissal', n: [2, 4], lvl: 17, pts: 3, gold: 120, xp: 340, obj: 'Derrote {n} olhos abissais' },
];
// ===================== DIÁRIO (informações) =====================
G.D.LORE = {
  pedra_clara: { n: 'A Pedra Clara', t: 'O monólito branco da praça foi erguido há quinhentos anos por cavaleiros de armadura dourada — a Ordem da Aurora. A vila cresceu ao redor dele sem saber que a pedra marca o topo de um selo.' },
  selos: { n: 'Os Sete Selos', t: 'Diários antigos falam de sete selos espalhados por Eldoria, criados pela Ordem da Aurora para aprisionar algo que "nunca deve acordar". Quatro já se apagaram com o tempo. Restam o de Pedra Clara, o da Lua em Lunaris, o do Dragão em Drakmor e o da Cidadela.' },
  mao_cinzenta: { n: 'A Mão Cinzenta', t: 'Seita que acredita que o Vazio é a "paz final". Seus membros usam capuzes cinzentos e um anel com uma mão aberta. Recebem ordens de alguém chamado apenas de "a Mão" e de um profeta, "o Arauto".' },
  arauto: { n: 'O Arauto', t: 'Kael, ex-paladino da Aurora. Ouve a voz do Rei do Vazio em sonhos e acredita que libertá-lo salvará um herói aprisionado há séculos.' },
  aurora: { n: 'A Ordem da Aurora', t: 'Cavaleiros que forjaram os selos e juraram vigiá-los. A Ordem caiu em esquecimento; hoje resta só uma capela em cada vila e o Último Bastião, ao norte.' },
  lunaris: { n: 'O Selo da Lua', t: 'O Círculo de Lunaris guarda o Selo da Lua há gerações. Ele bebe a luz do luar e fica mais fraco nas luas novas. A Lágrima da Lua, guardada em Astraleth, pode restaurá-lo — ou purificar o que foi corrompido.' },
  astraleth: { n: 'Astraleth', t: 'Cidade élfica que estudava as estrelas. Foi abandonada quando o Vazio tocou o mundo pela primeira vez. Seus espelhos lunares ainda funcionam.' },
  ignaroth: { n: 'Ignaroth, o Dragão Rubro', t: 'Dragão ancestral que aceitou guardar o Selo do Dragão em troca de um ninho eterno sob Drakmor. Os anões o chamam de "o Coração da Montanha".' },
  veio_dourado: { n: 'Companhia Veio Dourado', t: 'Empresa mineradora que comprou os direitos das minas de Drakmor. Paga bem — e faz perguntas de menos. Seu capataz, Gorm, responde diretamente a alguém em Valdoria.' },
  morvain: { n: 'O Chanceler Morvain', t: 'Conselheiro do Rei Aldren por vinte anos. Por trás da voz mansa estava "a Mão", líder da Mão Cinzenta, que planejou cada selo rompido.' },
  aurelion: { n: 'Aurelion, o Primeiro Guardião', t: 'A verdade enterrada pela Ordem: o Rei do Vazio já foi Aurelion, o maior dos cavaleiros da Aurora. Para salvar o mundo, ele aprisionou o Vazio dentro de si mesmo e pediu para ser selado. Quinhentos anos de escuridão o transformaram no que ele mais temia.' },
  rei_vazio: { n: 'O Rei do Vazio', t: 'Uma coroa de sombras sobre uma armadura dourada enegrecida. Se todos os selos caírem, o Vazio que ele carrega engolirá Eldoria. Se ele for derrotado com os selos ainda de pé, Aurelion poderá enfim descansar.' },
  drakmor: { n: 'O Clã de Drakmor', t: 'Anões que vivem nas montanhas desde antes dos reinos humanos. Trocaram o ouro das minas por paz com Ignaroth há séculos — paz que a Companhia ameaça romper.' },
  bastiao: { n: 'O Último Bastião', t: 'A última fortaleza da Ordem da Aurora, à beira das Terras Corrompidas. Seus soldados envelhecem vigiando uma cidadela que ninguém mais lembra por que existe.' },
};
// ===================== ITENS DE MISSÃO EXTRAS =====================
const QI = (id, n, ic, d) => { G.D.ITEMS[id] = { id, n, slot: 'quest', ic, d, price: 0, stack: 1 }; };
QI('grimorio_vantis', 'Grimório Vantis', 'tome', 'O tratado de magia do avô de Isolde, roubado da Academia Real.');
QI('estrofe', 'Estrofe Antiga', 'scroll', 'Versos de uma canção esquecida, copiados de uma pedra antiga.');
G.D.ITEMS.anel_noivado.d = 'Um anel simples gravado "Ana & Tomé". Pertencia à mãe de Lúcia.';
G.D.ITEMS.medalhao_culto.n = 'Medalhão da Mão Cinzenta'; G.D.ITEMS.medalhao_culto.d = 'Uma mão aberta gravada em prata. Símbolo da seita da Mão Cinzenta.';
G.D.ITEMS.cogumelo_azul.n = 'Cogumelo Luminoso';
// ===================== LOJAS EXTRAS e ENCONTROS =====================
G.D.SHOPS.mercador = { n: 'Mercador Ambulante', lvl: 2, cons: ['pocao', 'eter', 'antidoto', 'racao', 'tonico', 'bomba_fumaca'], eq: ['funda', 'arco_curto', 'adaga', 'gibao_peles', 'capuz', 'anel'], buy: 1 };
G.D.ENC = {
  emboscada_estrada: [['bandido', 5], ['bandido', 5], ['arqueiro', 5]],
  cultistas_castelo: [['cultista', 8], ['cultista', 8], ['acolito', 7]],
  kael_lua: [['kael1', 12]],
  ignaroth: [['ignaroth', 16]],
  kael_final: [['kael2', 18]],
  morvain: [['morvain', 19], ['inquisidor', 17], ['inquisidor', 17]],
  rei_vazio: [['rei_vazio', 20]],
};
} // fim do escopo

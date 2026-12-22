// =====================================================================
//  ELDORIA · diálogos — Região 4: Drakmor
//  Missão 4 · O Coração da Montanha. A Companhia Veio Dourado cava para
//  envenenar o dragão que guarda o selo. Curar ou matar Ignaroth muda o
//  final; soltar os mineiros e devolver as minas muda a cidade.
// =====================================================================
{ // escopo próprio
const D = G.D.DLG;
const { say, N, ch, IF, END } = G.D.dlgKit;
const fere = (d) => ['fn', () => { for (const c of G.S.Party.members()) if (!c.ko) c.hp = Math.max(1, c.hp - rollDice(d)); G.Render.shake = 4; G.A.sfx('hit'); }];

// rochas rachadas (precisam das Manoplas de Pedra)
for (const f of ['md_racha', 'mp_racha']) D['racha_' + f] = [
  IF('item:manoplas', [['sfx', 'hit'], ['shake', 5], N('Você fecha as Manoplas de Pedra e acerta o meio da rachadura. A parede pensa por um segundo e desaba.'), ['flag', f], IF('comp:borin', say('borin', 'HAHA! Isso! Pelo lado que ela já quer cair!')), END]),
  N('Uma rocha rachada de cima a baixo. Do outro lado há espaço: dá para sentir o ar passando.'),
  N('Punhos comuns não resolvem. Os anões usam Manoplas de Pedra para isso.'),
];
// veios de mithril
for (const f of ['md_veio1', 'md_veio2', 'md_veio3']) D['veio_' + f] = [
  N('Um fio prateado corre pela rocha. Mithril, e do bom.'),
  ch(['Quebrar com as Manoplas de Pedra.', [['sfx', 'hit'], ['give', 'mithril', 1], ['flag', f], END], 'item:manoplas'],
     ['Arrancar com ferramentas. (Atletismo)', [['check', 'atletismo', 16, [['sfx', 'hit'], ['give', 'mithril', 1], ['flag', f], END], [N('A rocha não cede, e as suas mãos reclamam. Talvez com o equipamento certo.'), END], { best: true }]]],
     ['Deixar aí.', [END]]),
];

// ============================ PASSO DE DRAKMOR ============================
D.inga = [
  IF('qdone:sq_troll', [say('inga', 'Duas cabras voltaram sozinhas ontem. A Teimosa e a Teimosa Segunda. Claro que foram elas.'), END]),
  IF('flag:troll_morto', [say('inga', 'Eu ouvi o estrondo daqui! O Hald, no portão do forte, guarda a recompensa do clã. Diga que a Inga mandou pagar tudo.'), IF('!q:sq_troll>=0', [['quest', 'start', 'sq_troll'], ['quest', 'adv', 'sq_troll', 1]]), END]),
  IF('qactive:sq_troll', [say('inga', 'Cuidado com o troll: corte nele fecha sozinho. Meu avô dizia que fogo e ácido não deixam fechar.'), END]),
  say('inga', 'Se vieram pelas cabras, chegaram tarde. Se vieram pela ponte, chegaram cedo demais: ele ainda está acordado.'),
  say('inga', 'Um troll. Senta no meio da ponte e cobra pedágio. Sete cabras em um mês! E ele não dá recibo.'),
  ch(['"Nós cuidamos do troll."', [['quest', 'start', 'sq_troll'], say('inga', 'Bom. Fogo e ácido não deixam a carne dele fechar. O resto só o deixa irritado.'), END]],
     ['"Dá para passar sem lutar?"', [say('inga', 'Dá. Ele aceita comida, ouro ou perna. Eu recomendo comida.'), END]],
     ['"Boa sorte com as cabras."', [END]]),
];
D.troll_ponte = [
  N('Um troll do tamanho de uma carroça está sentado no meio da ponte, palitando os dentes com uma costela de cabra.'),
  say('troll_p', 'PARADO. PONTE MINHA. PEDÁJIO.'),
  ch(['"Quanto custa?"', 'preco'],
     ['"A ponte é do clã. Saia dela." (Intimidação)', [['check', 'intimidacao', 16, [say('troll_p', 'CLÃ PEQUENO. MAS OLHO DE VOCÊ... GRANDE.'), N('Ele se levanta devagar, sem muita vontade. Um golpe no joelho dele, agora, pegaria bem.'), ['set', 'fraco', 0.75]], [say('troll_p', 'HA. HA. GENTE ENGRAÇADA. GENTE ENGRAÇADA TEM GOSTO BOM.')], { best: true }]]],
     ['Atacar.', []]),
  END,
  ['label', 'preco'],
  say('troll_p', 'TRÊS COMIDA. OU CEM MOEDA. OU UMA PERNA. PERNA SUA.'),
  ch(['Dar 3 Rações de Viagem.', [['take', 'racao', 3], ['goto', 'passa']], null, 'item:racao>=3'],
     ['Dar 100 de ouro.', [['gold', -100], ['goto', 'passa']], null, 'gold>=100'],
     ['"Hoje é feriado de pedágio." (Enganação)', [['check', 'enganacao', 15, [say('troll_p', '...FERIADO? NINGUÉM AVISA TROLL. NINGUÉM NUNCA AVISA TROLL.'), ['xp', 150], ['goto', 'passa']], [say('troll_p', 'TROLL CONTA DIAS. TROLL SABE FERIADO. VOCÊ MENTE.')], { best: true }]]],
     ['"Nem perna, nem moeda."', []]),
  END,
  ['label', 'passa'],
  N('O troll se arrasta para o lado, levando a cancela de ossos debaixo do braço.'),
  say('troll_p', 'PASSA. RÁPIDO. ANTES TROLL MUDA IDEIA.'),
  ['flag', 'troll_pago'], ['set', 'noBattle', 1],
];
D.troll_ponte_fim = [
  N('O troll cai de costas no rio gelado e desce a correnteza, ainda abraçado à clava. A cancela de ossos vai atrás, boiando.'),
  IF('!q:sq_troll>=0', N('Alguém no forte vai gostar de saber que a ponte está livre.')), ['autosave'],
];
D.troll_pago = [
  say('troll_p', 'VOCÊ JÁ PAGOU. TROLL HONESTO. PASSA.'),
  ch(['"Obrigad{o|a}. Bom trabalho."', [N('Ninguém nunca disse isso a ele. Ele não sabe onde pôr as mãos.'), END]],
     ['"Na verdade, viemos acabar com o seu pedágio."', [say('troll_p', '...TROLL GOSTAVA DE VOCÊ.'), ['battle', { group: [['troll', 13]] }, { win: [['flag', 'troll_morto'], ['call', 'troll_ponte_fim'], END] }]]]),
];
D.carroca_veio = [
  IF('flag:prova_carroca', [N('A carroça quebrada da Companhia. A neve já começou a cobrir os caixotes.'), END]),
  N('Uma carroça da Companhia Veio Dourado, com o eixo partido, largada às pressas. As etiquetas dos caixotes dizem "SAL".'),
  ch(['Abrir um caixote.', [N('Não é sal. É pó de cristal, negro como fundo de poço. Ele escorre para longe da sua mão, morro acima.'), IF('comp:isolde', say('isolde', 'Não toque! Isso é Vazio cristalizado. Uma pitada azeda um poço inteiro. Aqui há... centenas de quilos.')), IF('comp:ezren', say('ezren', 'Eu conheço esse cheiro. Eles queimavam isso perto da minha cela.')),
       N('O recibo diz: "Destino: túnel profundo. Descer cheio, subir vazio."'), ['flag', 'prova_carroca'], ['xp', 200], END]],
     ['Deixar quieto.', [END]]),
];
D.peregrino = [
  IF('comp:shen', [say('peregrino', 'Ele desceu? Andando? Com vocês? Eu estou aqui há TRÊS SEMANAS!'), END]),
  say('peregrino', 'Vim aprender a paz interior com o Eremita do Pico. Mas primeiro é preciso atravessar a Gruta do Gelo. Escorreguei onze vezes. Na décima segunda, xinguei.'),
  ch(['"Algum conselho para a gruta?"', [say('peregrino', 'No gelo você só para quando bate em alguma coisa. Olhe a pedra onde quer parar e pense de trás para a frente. É o que diz a teoria. Na prática, eu tenho um galo na testa.'), END]],
     ['"Como é esse eremita?"', [say('peregrino', 'Dizem que tem mais de quinhentos anos e que só aceita alunos que saibam não fazer nada. Eu sou ótimo nisso! Só preciso chegar lá.'), END]],
     ['"Boa sorte."', [END]]),
];
D.hald = [
  IF(['flag:troll_morto', '!qdone:sq_troll'], [say('hald', 'A ponte está livre?! Rapaz, eu devia três cabras à Inga por causa daquele bicho!'), IF('!q:sq_troll>=0', ['quest', 'start', 'sq_troll']), ['quest', 'done', 'sq_troll'], say('hald', 'Tome. O clã juntou isto para quem resolvesse. Eu ia resolver, claro. Estava só esperando a perna melhorar.'), ['autosave'], END]),
  IF('qdone:mq5', [say('hald', 'Hoje abri o portão e ninguém gritou nada lá fora. Fiquei preocupado. Depois lembrei que isso é bom.'), END]),
  IF('q:mq4>=4', [say('hald', 'Notícia ruim desce a montanha mais depressa que avalanche. Vá com cuidado até Valdoria. E volte: aqui a sua caneca tem nome.'), END]),
  IF('qdone:sq_troll', [say('hald', 'Sentinela Hald, a seu dispor! O portão está aberto. Limpe as botas, que a Matriarca repara.'), END]),
  say('hald', 'Alto lá. Cidadão, comerciante ou herói? Herói paga mais imposto. Brincadeira. Não paga. Ninguém nunca volta para pagar.'),
  IF('flag:troll_pago', [say('hald', 'Passou pela ponte com as duas pernas? Então pagou o troll. Se um dia quiser o dinheiro de volta, o clã dá uma recompensa por aquela cabeça feia.'), IF('!q:sq_troll>=0', ['quest', 'start', 'sq_troll'])]),
  say('hald', 'Sentinela Hald. O forte fica aí dentro, na rocha. Se quiser falar da mina, o dono agora é o tal do Gorm. Dono. Pff.'),
];
D.guarda_dk = [
  IF('qdone:mq5', [say('guarda_dk', 'Sentiu? A montanha parou de tremer. Meu capacete não cai mais da prateleira.'), END]),
  IF('flag:ignaroth_purificado', [say('guarda_dk', 'O Coração da Montanha voltou a bater direito. Dá para sentir no chão, tire a bota e veja. ...Melhor não tirar a bota.'), END]),
  IF('flag:ignaroth_morto', [say('guarda_dk', 'O dragão está morto, e o chão está frio. Nunca vi este chão frio.'), END]),
  IF('flag:gorm_morto', [say('guarda_dk', 'Os capangas do Veio Dourado sumiram assim que souberam do Gorm. Esqueceram até os quepes. Meu filho está usando um.'), END]),
  say('guarda_dk', 'A Companhia manda nas minas, o clã manda no resto. Por enquanto. Eles estão de olho até nas canecas.'),
];

// ============================ PICO DO EREMITA ============================
D.tumulo_vazio = [
  N('Uma lápide sem nome. A terra nunca foi mexida: não há ninguém aqui. Na pedra, uma palavra só: "Volte."'),
  N('Aos pés dela, uma xícara de chá, ainda quente.'),
];
D.shen = [
  IF('flag:shen_ok', 'convite'),
  N('Um velho de barba branca está sentado diante de uma mesa de pedra, com três xícaras servidas. A neve cai em toda parte, menos nele.'),
  say('shen', 'Sentem. O chá esfria, a montanha espera. As duas coisas são mentira, mas sentem.'),
  say('shen', 'Vieram buscar força, segredo ou companhia? Não respondam. A resposta certa se dá em silêncio.'),
  ['label', 'teste'],
  say('shen', 'Uma prova simples: durante três respirações, não façam nada. Nada mesmo.'),
  ch(['"Já começou?"', 'falhou'], ['Fechar os olhos com força, para mostrar esforço.', 'falhou'], ['Não fazer nada.', []]),
  N('O vento uiva. Atrás de vocês, alguma coisa grande cai na neve com um baque.'),
  ch(['Olhar para trás.', 'falhou'], ['Levar a mão à arma.', 'falhou'], ['Não fazer nada.', []]),
  N('Mestre Shen se levanta, veste a capa, diz "bom, até logo" e vai embora. A porta de uma casa que não existe bate com força.'),
  ch(['Ir atrás dele.', 'falhou'], ['"Mestre?"', 'falhou'], ['Não fazer nada.', []]),
  N('Silêncio. Um floco de neve pousa na sua mão e não derrete. Quando você olha de novo, Shen está sentado no mesmo lugar, enchendo a sua xícara.'),
  say('shen', 'Excelente. A maioria luta contra o próprio silêncio e perde. Vocês empataram. É muito bom.'),
  ['flag', 'shen_ok'], ['xp', 600], ['give', 'faixas_dragao'],
  say('shen', 'Estas faixas foram do fundador deste mosteiro. Ele também tinha pressa. Por isso virou fundador, e não aluno.'),
  ['goto', 'convite'],
  ['label', 'falhou'],
  say('shen', 'Hmm. Isso foi alguma coisa. Eu pedi nada.'),
  ch(['"De novo."', 'teste'], ['"Outro dia, mestre."', [say('shen', 'Outro dia também serve. Ele já está a caminho.'), END]]),
  ['label', 'convite'],
  say('shen', 'Há muito tempo, um aluno meu desceu esta montanha para carregar um peso que não era só dele. Eu disse "volte". Devia ter dito "eu vou junto".'),
  ch(['"Então venha junto agora."', [say('shen', 'Ha! Quinhentos anos de meditação, e a resposta cabia em quatro palavras. Deixe-me só apagar o fogo do chá.'), ['recruit', 'shen'], ['ent', 'shen', 'hide'], ['autosave'], END]],
     ['"Quem era esse aluno?"', [say('shen', 'O melhor que tive. Era gentil. O peso não escolhe os maus, sabe? Escolhe os que nunca dizem não.'), ['goto', 'convite2']]],
     ['"Até a próxima, mestre."', [say('shen', 'A montanha não sai daqui. Eu também não, a menos que alguém peça.'), END]]),
  ['label', 'convite2'],
  ch(['"Venha conosco, mestre."', [say('shen', 'Eu estava esperando alguém pedir. Quinhentos anos é um bom tempo para aprender a esperar. E para se cansar disso.'), ['recruit', 'shen'], ['ent', 'shen', 'hide'], ['autosave'], END]],
     ['"Preciso pensar."', [say('shen', 'Pensar é ótimo. Só não demore quinhentos anos.'), END]]),
];

// ============================ FORTE DE DRAKMOR ============================
D.dk_chegada = [
  N('O túnel se abre, e o mundo fica maior do que a montanha. Uma cidade inteira, esculpida na rocha, iluminada por um rio de lava que corre pelo meio da rua.'),
  N('Martelos batem num ritmo só, como um coração. Ao fundo, sob a rocha, outro som responde. Mais lento. Mais fraco.'),
  IF('comp:dagna', say('dagna', 'Casa. Argh. Tem o mesmo cheiro: carvão, cerveja e decisão ruim. O Gorm fica naquele prédio roxo. Não me deixe entrar primeiro. Ou deixe.')),
  IF('comp:thalia', say('thalia', 'A pedra aqui está doente. Eu não sabia que pedra podia ficar doente.')),
  ['flag', 'dk_chegada'], ['lore', 'drakmor'], ['autosave'],
];
D.brunna = [
  IF('qdone:mq5', [say('brunna', 'Quando o céu do norte clareou, acendemos a Forja Eterna e tocamos o sino. Ele não tocava desde Hrungar. Venha, sente à minha mesa.'), END]),
  IF(['flag:gorm_morto', '!flag:minas_decididas'], 'minas'),
  IF('flag:ignaroth_purificado', [say('brunna', 'Você entrou no ninho com uma arma na mão e saiu com um amigo. Hrungar fez o mesmo, e nós lhe demos uma estátua. Escolha a pose.'), END]),
  IF('flag:ignaroth_morto', [say('brunna', 'Ele sofria. Eu sei. Um anão não chora por dragão. Aqui em cima é que está úmido.'), END]),
  IF('flag:gorm_morto', [say('brunna', 'O portão do dragão fica no fundo do túnel. Se Ignaroth ainda souber o próprio nome, diga que Drakmor não esqueceu o trato.'), END]),
  IF('q:mq4>=2', [say('brunna', 'O Capataz desceu com seis homens e um golem. Ele nunca desce. Não gosto disso. Traga-me uma prova, uma só, e eu rasgo aquele contrato com os dentes.'), IF('flag:prova_carta', 'prova'), END]),
  N('Uma anã de tranças prateadas examina um mapa de túneis. O martelo encostado no trono é maior do que ela.'),
  say('brunna', '{Um herói|Uma heroína}. Que bom. Tenho oito. Sou Brunna, matriarca do que sobrou do clã.'),
  ['label', 'm'],
  ch(['"O que sobrou?"', [say('brunna', 'Devíamos à Coroa. A Companhia Veio Dourado comprou a dívida e nos ofereceu um contrato: eles cavam, nós respiramos. Eu assinei. Era inverno, e havia crianças.'), say('brunna', 'Sabe quem redigiu? Um conselheiro muito educado, de Valdoria. Morvain. Trouxe até a pena.'), ['lore', 'veio_dourado'], ['goto', 'm']]],
     ['"E o dragão?"', [say('brunna', 'Ignaroth não é nosso inimigo; é nosso vizinho. Metade da montanha para ele, metade para nós, e ninguém reclama do barulho. Faz três meses que ele tosse.'), say('brunna', 'Dragão não tosse, {heroi}.'), ['lore', 'ignaroth'], ['goto', 'm']]],
     ['"Por que lacraram o túnel profundo?"', [say('brunna', 'Gases, diz o Gorm. Havia nove dos nossos lá dentro no dia. Ele me mandou uma coroa de flores com o logotipo da Companhia.'), ['flag', 'brunna_tunel'], ['goto', 'm']]],
     ['"Vamos descobrir a verdade."', [say('brunna', 'Então fale com o Gorm. É ele quem abre a mina. Sorria: ele gosta de achar que manda.'), END]]),
  ['label', 'prova'],
  IF('flag:brunna_prova', [END]),
  N('Você entrega a carta com o desenho da mão aberta. Brunna lê uma vez. Depois lê de novo, em voz alta, para o salão inteiro.'),
  say('brunna', '"Que a fera adoeça antes do inverno." Sentei com esse homem. Servi cerveja a esse homem.'),
  say('brunna', 'O contrato acabou. Tome: era para o meu campeão, mas o meu campeão está com dor nas costas.'),
  ['flag', 'brunna_prova'], ['loot', 14, 'epico'], ['rep', 'mineiros', 10], ['autosave'], END,
  ['label', 'minas'],
  say('brunna', 'Então o Gorm está morto. E as minas estão sem dono. Foi você quem desceu lá, então vou perguntar a você.'),
  say('brunna', 'Posso devolvê-las ao tesouro do clã e pagar o que devemos. Ou entregar aos mineiros, que cavaram cada palmo daquilo. O que você faria?'),
  ch(['"Entregue aos mineiros."', [['flag', 'minas_decididas'], ['flag', 'minas_povo'], say('brunna', 'Ha! Hrungar diria a mesma coisa. Ele era um péssimo contador. Que seja: a mina é de quem cava.'), say('brunna', 'A Ragna vai organizar tudo no prédio daquele porco. Passe lá. Eles vão querer agradecer do jeito deles.'), ['rep', 'mineiros', 15], ['autosave'], END]],
     ['"Fortaleça o clã."', [['flag', 'minas_decididas'], ['flag', 'minas_cla'], say('brunna', 'Sensato. Seco, mas sensato. A dívida se paga em dois invernos, e o clã volta a andar de cabeça erguida.'), say('brunna', 'Isto é a parte de quem ajudou. Não discuta com uma matriarca.'), ['gold', 800], ['rep', 'coroa', 5], ['autosave'], END]]),
];
D.conselheiro_dk = [
  IF('flag:gorm_morto', [say('Conselheiro Ove', 'Eu sempre desconfiei do Gorm. Está na ata. Escrevi hoje de manhã, mas está na ata.'), END]),
  say('Conselheiro Ove', 'Sou o Conselheiro Ove. Aconselho. Ninguém ouve. Aconselhei a não assinar o contrato, a não comer aquele cogumelo e a não me chamarem de Ovo.'),
];
D.mapa_minas = [
  N('Um mapa das minas, com anotações da Matriarca. O refeitório velho (oeste) está circulado: "Manoplas de Pedra do turno da noite: ainda lá?"'),
  N('No escritório do capataz, ao lado da galeria principal, ela escreveu: "Trancou a runa e derrubou a entrada. Quem derruba a própria porta?"'),
  N('E, sobre o túnel profundo, nove nomes. O último é Dorrik Pedrafunda.'),
];
D.livro_drakmor = [
  N('"O Trato de Hrungar". Uma folha só, com duas assinaturas: um nome em runas e a marca de uma garra, queimada no couro.'),
  N('"A montanha tem um coração, e ele cospe fogo. Enquanto bater, nenhum anão tocará no que ele guarda. Se um dia parar, corram."'),
  ['lore', 'ignaroth'], IF('!flag:livro_trato', [['flag', 'livro_trato'], ['xp', 180]]),
];
D.gorm_npc = [
  N('Um homem enorme conta moedas atrás de um balcão de mármore. Tudo aqui brilha, menos os olhos dele.'),
  IF('comp:dagna', say('dagna', 'Oi, Gorm. Esse nariz sarou torto.'), N('Ele nem levanta a cabeça.')),
  IF('comp:dagna', say('gorm_npc', 'Dagna. Ainda vivendo de bico? Eu ofereceria um emprego, mas lembro como você bate o ponto.')),
  say('gorm_npc', 'Companhia Veio Dourado. Se é investidor, sente. Se é cobrador, saia. Se é herói, espere: heróis eu alugo.'),
  ['label', 'm'],
  ch(['"O que há no túnel profundo?"', [say('gorm_npc', 'Gases. Tragédia. Nove bons homens. Mandei flores. Mais alguma coisa?'), ['goto', 'm']]],
     ['Reparar nele com atenção. (Intuição)', [['flag', 'gorm_olhado'], ['check', 'intuicao', 15, [N('Quando ele diz "gases", a mão vai sozinha até a gola. Ali embaixo há uma veia roxa, que pulsa fora do ritmo dele.'), ['flag', 'gorm_veia'], ['xp', 200]], [N('Ele sorri com todos os dentes. Metade é de ouro.')], { best: true }], ['goto', 'm']], '!flag:gorm_olhado'],
     ['"Este selo do tesouro real nos seus recibos é curioso."', [N('A pilha de moedas para no meio.'), say('gorm_npc', 'Temos amigos na corte. É assim que se faz negócio, {rapaz|moça}. Amigos que não gostam de perguntas.'), ['flag', 'gorm_selo'], ['goto', 'm']], '!flag:gorm_selo'],
     ['"Queremos descer às minas."', 'desce']),
  ['label', 'desce'],
  say('gorm_npc', 'Que coincidência! Tenho kobolds comendo o meu lucro no primeiro nível. Limpem aquilo. Pago por cabeça, na Guilda.'),
  say('gorm_npc', 'O túnel profundo está fora do acordo. Está lacrado. Se chegarem perto, a Companhia não se responsabiliza pelo que cair em cima de vocês.'),
  IF('comp:borin', say('borin', 'MEU IRMÃO ESTÁ LÁ EMBAIXO, SEU BALDE DE BANHA!')),
  IF('comp:borin', say('gorm_npc', 'Estava. Verbo no passado, anão. Economize o fôlego: a gente cobra pelo ar.')),
  N('Ele carimba um papel e o empurra pelo balcão. A mão dele treme. Só um pouco.'),
  ['flag', 'minas_abertas'], ['quest', 'adv', 'mq4', 2], ['lore', 'veio_dourado'], ['autosave'],
];
D.pell = [
  IF('flag:pell_fala', [say('pell', 'Eu não disse nada. Vocês não ouviram nada. Estamos todos muito bem.'), END]),
  IF('q:mq4>=2', [say('pell', 'O Capataz desceu. Ele nunca desce. Levou a chave do portão velho e me disse para queimar os livros. Eu gosto dos livros.'), ['goto', 'pede']]),
  say('pell', 'E-escrivão Pell. Registro entradas, saídas e... mais entradas do que saídas, ultimamente.'),
  ['label', 'pede'],
  ch(['"Você parece com medo." (Persuasão)', [['check', 'persuasao', 14, [say('pell', 'As carroças que descem não levam comida. Levam um pó preto. Sobem vazias. E os recibos... os recibos vão para alguém que assina com uma mão. Desenhada.'), say('pell', 'As Manoplas de Pedra ficaram no refeitório velho, a oeste. Sem elas ninguém entra no escritório do Gorm. Foi por isso que ele derrubou a entrada.'), ['flag', 'pell_fala'], ['xp', 250], END], [say('pell', 'Medo? Eu? Rá. Rá. Com licença, preciso respirar dentro deste saco.'), END], { best: true }]]],
     ['"Continue assim."', [END]]),
];
D.mesa_pell = [
  IF('flag:prova_pell', [N('Os livros da Companhia. Você já viu o que precisava.'), END]),
  IF('!flag:gorm_morto', [say('pell', 'P-por favor, não mexa aí. Se ele souber, desconta do meu salário. Ele desconta até suspiro.')]),
  ch(['Folhear o livro-caixa. (Investigação)', [['check', 'investigacao', 14, [N('Ouro extraído neste ano: nenhum. Zero. A Companhia não vende nada: só recebe. Todo mês, a mesma quantia, com o selo do tesouro real.'), N('Ninguém paga uma mina para não achar ouro. A não ser que ela esteja cavando outra coisa.'), ['flag', 'prova_pell'], ['xp', 250], IF('comp:rowan', say('rowan', 'O selo do tesouro. Isso é traição, com número de página.')), END], [N('Colunas e mais colunas. Os números foram escritos para dar sono, e funcionam.'), END], { best: true }]]],
     ['Deixar como está.', [END]]),
];
D.caixas_veio = [N('Caixotes com o carimbo "SAL". O sal de verdade não sussurra.'), IF('comp:nyx', say('nyx', 'Pó de Vazio. Tenha a bondade de não espirrar.'))];
D.capanga = [
  IF('q:mq4>=2', [say('capanga', 'O chefe mandou deixar passar. Mas estou de olho. Neste. O outro é de vidro.'), END]),
  say('capanga', 'Propriedade da Companhia. O chão, a parede e essa sombra aí. Circulando.'),
];
D.torvald = [
  say('torvald', 'Torvald, da Guilda! Aqui os contratos vêm com frio incluído, sem custo adicional.'),
  ['label', 'm'],
  ch(['Ver o quadro de contratos.', [['ui', 'guild', { town: 'forte_drakmor' }], ['goto', 'm']]],
     ['"Que perigos há por aqui?"', [say('torvald', 'Yeti odeia fogo e bate como uma porta. Kobold sozinho é piada; quatro juntos são um enterro. Golem de ferro só respeita raio. E trolls param de se curar com fogo ou ácido.'), ['goto', 'm']]],
     ['"Até mais."', [END]]),
];
D.sigrun = [
  say('sigrun', 'Sigrun. Quarenta anos de machado. Se vai me dizer que a técnica importa mais que a força, me diga daí, que daqui eu bato.'),
  ['label', 'm'],
  ch(['"Quero redistribuir pontos."', [['ui', 'trainer'], ['goto', 'm']]],
     ['"Alguma dica de combate?"', [say('sigrun', 'Chefe grande tem fase: quando a vida cai, ele muda. Guarde o melhor golpe para a hora em que ele se enfurecer, e não para antes.'), say('sigrun', 'E defender não é covardia. Quem defende na rodada do sopro do dragão está vivo na rodada seguinte.'), ['goto', 'm']]],
     ['"Até logo, mestra."', [END]]),
];
D.egil = [
  IF('qdone:mq5', [say('egil', 'Estou compondo a sua saga! Tem oitenta estrofes e ainda estamos na parte do porão com ratos.'), END]),
  say('egil', 'Skald Egil! Canto por comida, por cerveja e, em último caso, por dinheiro.'),
  ch(['"Cante sobre o dragão."', [N('Egil fecha os olhos. A voz dele é grave e cheia de eco.'), say('egil', '"Veio um cavaleiro de ouro e pranto / pedir à fera um favor pequeno: / guarda esta pedra, guarda enquanto / houver no mundo um céu sereno."'), say('egil', '"E a fera disse: por que eu, guerreiro? / Porque, disse ele, tu sabes ficar. / Quem tem asas e fica primeiro / ensina os outros a não voar."'), IF('!flag:egil_canta', [['flag', 'egil_canta'], ['xp', 150]]), END]],
     ['"Cante sobre Hrungar."', [say('egil', 'Hrungar, o Primeiro! Lutou com o dragão por cem anos e, no centésimo primeiro, teve a ideia mais corajosa da história dos anões: pediu desculpas.'), END]],
     ['"Outra hora."', [END]]),
];
D.ragna = [
  IF('flag:minas_povo', 'povo'),
  IF('flag:minas_cla', [say('mineiro_dk', 'O clã ficou com a mina. É melhor que o Gorm. Quase tudo é melhor que o Gorm. Agora temos almoço e uma lista de reclamações.'), END]),
  IF('flag:gorm_morto', [say('mineiro_dk', 'Tirei os quadros dele da parede. Eram onze, todos dele. A Matriarca está decidindo o que fazer com a mina. Ela quer falar com você.'), END]),
  IF('flag:mineiros_livres', [say('mineiro_dk', 'A Ulla está viva! O Kettil, o Sten! Eu já tinha pintado os nomes deles no memorial. Vou ter que raspar. Nunca raspei nada tão feliz.'), END]),
  say('mineiro_dk', 'Ragna, turno da noite. Eu devia estar no túnel aquele dia. Troquei de turno por causa de um dente. Um dente.'),
  say('mineiro_dk', 'Às vezes, de madrugada, encosto o ouvido na rocha. Toc, toc, toc. Os outros dizem que é a montanha. A montanha não sabe código de mineiro.'),
  END,
  ['label', 'povo'],
  IF('flag:ragna_premio', [say('mineiro_dk', 'Primeira decisão da assembleia: almoço de verdade. Segunda: ninguém mais desce sem corda. A terceira ainda estamos discutindo há dois dias. É lindo.'), END]),
  say('mineiro_dk', 'A mina é NOSSA. Fale de novo, só para eu ouvir. Não, deixe que eu falo: a mina é nossa!'),
  say('mineiro_dk', 'Votamos ontem, foi unânime: a melhor peça do cofre daquele porco é sua. E mithril, enquanto houver.'),
  ['flag', 'ragna_premio'], ['loot', 14, 'epico'], ['give', 'mithril', 3], ['autosave'],
];
D.odd = [
  IF('flag:gorm_morto', [say('mineiro2_dk', 'Sem o Gorm, ninguém mais desconta o ar do salário. Eu respirei fundo três vezes hoje, só porque é de graça.'), END]),
  say('mineiro2_dk', 'Odd. É o meu nome, não é uma opinião. A Companhia cobra pela vela, pela água e pelo ar. Estou devendo quatro meses de suspiros.'),
];
D.nim = [say('nim', 'Eu sou o dragão! ROAR! A Bolota é o rei e ela tem que pedir desculpa! Ela nunca pede!')];
D.bolota = [IF('flag:ignaroth_purificado', say('bolota', 'A Matriarca disse que o dragão sarou! Será que ele aceita cartinha?'), say('bolota', 'O Nim quer ser sempre o dragão. Mas dragão de verdade nem sai de casa. Está doente, coitado. Eu fiz uma sopa. De pedra.'))];
D.durgan = [
  IF('item:martelo_forja', say('durgan', 'Esse martelo... Fique com ele. Dorrik escolheu para que usar, e eu não discuto com aprendiz meu que virou mestre.'), say('durgan', 'Durgan. Se amassou, eu desamasso. Se quebrou, eu derreto. Se perdeu, eu rio.')),
  ['label', 'm'],
  ch(['Ver armas e armaduras.', [['ui', 'shop', 'dk_forja'], ['goto', 'm']]],
     ['Aprimorar equipamento.', [['ui', 'shop', { id: 'dk_forja', tab: 'up' }], ['goto', 'm']]],
     ['"O que falta nesse suporte vazio?"', [say('durgan', 'O Martelo da Forja Eterna. É a chave do clã: sem ele, a forja grande não acende. Meu aprendiz levou para escorar o túnel no dia do desabamento.'), say('durgan', 'O nome dele era Dorrik. Eu disse "leve o martelo bom". Fui eu que disse.'), ['goto', 'm']], '!item:martelo_forja'],
     ['"Até logo, mestre."', [END]]),
];
D.gilda = [
  say('gilda', 'Provisões do Clã! Temos poção, corda, vela, vela de cera boa e vela que a Companhia não sabe que existe.'),
  ['label', 'm'],
  ch(['Ver provisões.', [['ui', 'shop', 'dk_loja'], ['goto', 'm']]],
     ['"Vela que a Companhia não sabe que existe?"', [say('gilda', 'Eles cobram dos mineiros por vela acesa. As minhas são "enfeites". Enfeites que pegam fogo. A lei é a lei.'), ['goto', 'm']]],
     ['"Até logo."', [END]]),
];
D.helga = [
  say('helga', 'Caneca Funda! Cama dura, cerveja escura e conversa mole. Quarenta e cinco moedas pela cama; a conversa é cortesia.'),
  ['label', 'm'],
  ch(['Descansar ou salvar (45 de ouro).', [['ui', 'inn', 45], ['goto', 'm']]],
     ['"Algum boato?"', 'boato'], ['"Até logo."', [END]]),
  ['label', 'boato'],
  IF('!flag:gorm_morto', say('helga', 'O ruivo ali na mesa é o Borin. Bebe em duas canecas: uma para ele, outra para o irmão. Se vão descer à mina, falem com ele. É melhor ter um Pedrafunda na frente do que uma pedra em cima.')),
  IF(['flag:gorm_morto', '!qdone:mq4'], say('helga', 'Ontem servi cerveja de graça. Uma vez na vida. Anote a data, porque não vai se repetir.')),
  IF(['qdone:mq4', '!qdone:mq5'], say('helga', 'Um corvo passou aqui sem uma asa e mesmo assim voou para o sul. Do norte não vem coisa boa. Vocês vão para o norte, não vão? Heróis.')),
  IF('qdone:mq5', say('helga', 'Batizei uma cerveja com o seu nome. É escura, forte e um pouco teimosa. Vende bem.')),
  IF('!comp:shen', say('helga', 'E dizem que o velho do pico desce uma vez por década para comprar chá. Já faz onze anos. Deve estar economizando.')),
  ['goto', 'm'],
];
D.bebado_dk = [IF('flag:mineiros_livres', say('mineiro2_dk', 'Um brinde aos que voltaram! E outro ao que ficou, para que os outros voltassem.'), say('mineiro2_dk', 'Nove canecas penduradas ali na parede. A Helga não deixa ninguém tirar. Diz que são de quem ainda não pagou a conta.'))];
D.livres_tav = [
  IF('flag:livres_premio', [say('preso1', 'Terceira tigela de sopa! Lá embaixo eu sonhava com esta sopa. Aqui eu sonho com janela.'), END]),
  say('preso1', 'É {ele|ela}! Foi {ele|ela} que abriu a grade! Helga, desce a caneca boa!'),
  say('preso2', 'Juntamos o que cada um escondeu na bota. Mineiro sempre esconde alguma coisa na bota.'),
  ['flag', 'livres_premio'], ['loot', 13, 'raro'], ['give', 'gema', 3], ['autosave'],
];
D.tund = [
  say('tund', 'Bem-vindos aos Banhos de Tund! A água vem direto do Coração da Montanha: quentinha, com um leve cheiro de dragão.'),
  ['label', 'm'],
  ch(['Tomar um banho e curar o grupo.', [['heal'], ['sfx', 'heal'], N('Água quente, vapor, silêncio. Até as cicatrizes relaxam.'), IF('flag:ignaroth_morto', say('tund', 'Está esfriando, não está? Pois é. Aproveitem enquanto dura.')), ['goto', 'm']]],
     ['"A água anda diferente?"', [IF('flag:ignaroth_purificado', say('tund', 'Voltou a ficar azul! Fazia três meses que saía cinza. Tomei cinco banhos hoje. Estou enrugado, mas feliz.'), say('tund', 'Reparou, é? Faz três meses que sai cinza, com gosto de moeda. Os velhos passam mal. Alguma coisa está pingando no rio de fogo, lá no fundo.')), ['goto', 'm']]],
     ['"Obrigad{o|a}, Vovô Tund."', [END]]),
];
D.tova = [
  IF('qdone:sq_irmao', [say('tova', 'O Borin me contou. Sentou aí e contou tudo, sem gritar. Eu nunca tinha ouvido a voz dele sem gritar.'), say('tova', 'Meu Dorrik segurou a montanha. Uma montanha inteira. E eu brigava com ele porque não segurava um prato.'), END]),
  say('tova', 'Entrem, entrem. Já comeram? Comam. Tem para todos, eu sempre faço para três.'),
  say('tova', 'O Borin diz que o irmão vai voltar. Eu ponho o prato. Não custa nada pôr o prato.'),
];
D.mesa_tova = [IF('qdone:sq_irmao', N('Dois pratos. O terceiro está na parede agora, com uma vela embaixo.'), N('Três pratos. Um deles está virado para baixo, para não juntar pó.'))];
D.velha_dk = [
  say('Tia Ingrid', 'Quando eu era menina, o dragão acordou por causa de um terremoto. Pôs a cabeça para fora, olhou para nós, pediu desculpas pelo barulho e voltou a dormir.'),
  say('Tia Ingrid', 'Pediu desculpas! E querem que eu acredite que ele é um monstro? Monstro é quem cobra pelo ar.'),
];

// ============================ BORIN ============================
D.borin = [
  IF('q:sq_irmao==1', 'conta'),
  IF('qdone:sq_irmao', 'junta'),
  IF('qactive:sq_irmao', 'junta'),
  N('Um anão ruivo e enorme, na medida em que um anão pode ser enorme, tem duas canecas à frente. Bebe de uma e brinda com a outra.'),
  say('borin', 'HAHA! Clientes novos! Sentem! Esta cadeira não, esta é do meu irmão. Ele está atrasado.'),
  say('borin', 'Três meses atrasado. O Dorrik estava no túnel quando "desabou". O Gorm lacrou a passagem no mesmo dia. NO MESMO DIA! Quem lacra um túnel com gente batendo do outro lado?!'),
  say('borin', 'Tentei entrar. Quebrei quatro picaretas, dois capangas e a minha mão. Preciso de gente. Gente que não tenha medo do que rosna lá embaixo.'),
  ['quest', 'start', 'sq_irmao'],
  ['label', 'junta'],
  ch(['"Venha conosco, Borin."', [say('borin', 'HAHA! Helga! Guarda a minha caneca! As duas!'), ['recruit', 'borin'], ['ent', 'borin', 'hide'], ['autosave'], END]],
     ['"Vamos procurar o Dorrik."', [IF('!qdone:sq_irmao', say('borin', 'Ele usa um elmo de ferro com um "D" torto. Fui eu que gravei. Eu tinha seis anos.')), END]]),
  ['label', 'conta'], ['call', 'dorrik_contar'], ['goto', 'junta'],
];
// a mesma cena serve na taverna, no acampamento (menu do grupo) e diante da viga
D.dorrik_contar = [
  IF('qdone:sq_irmao', [END]),
  N('Você conta: a viga partida, as marcas de mãos na madeira, os oito que conseguiram correr.'),
  N('Borin não grita. É a primeira vez que você o vê não gritar.'),
  say('borin', 'Ele segurou. Claro que segurou. Quando a gente era pequeno, ele segurava a porta para eu fugir da bronca.'),
  IF('flag:mineiros_livres', say('borin', 'E tem gente que voltou para casa por causa dele. Então ele ganhou. Ouviu, Gorm? O MEU IRMÃO GANHOU!'), say('borin', 'Se sobrou alguém lá embaixo, a gente traz. Foi por eles que ele ficou.')),
  say('borin', 'Tome o martelo. O velho Durgan vai dizer que é relíquia do clã. Que seja. O Dorrik ia querer que ele batesse em quem merece.'),
  ['give', 'martelo_forja'], ['quest', 'done', 'sq_irmao'], IF('comp:borin', ['aff', 'borin', 3]), ['autosave'],
];
D.capacete_dorrik = [
  IF('flag:viu_capacete', [N('O elmo amassado com o "D" torto. Ele parece estar esperando.'), END]),
  N('Um elmo de anão, amassado, entre o cascalho. Na aba, um "D" torto, gravado por mão de criança.'),
  N('Está deste lado do portão. Alguém o tirou para poder passar por um buraco apertado... e voltou para dentro.'),
  ['flag', 'viu_capacete'], ['xp', 120], IF('comp:borin', say('borin', 'É dele. É DELE! Ele saiu e VOLTOU?! Idiota! Meu irmão é um idiota enorme e maravilhoso!')),
];

// ============================ MINAS ============================
D.caixotes_negros = [
  IF('flag:prova_caixotes', [N('Caixotes e mais caixotes de pó negro.'), END]),
  N('O depósito está cheio de caixotes com o mesmo pó negro. Uma tabela na parede: "Dose diária na calha: 3 baldes. Aumentar para 5 se a fera ainda rugir."'),
  ['flag', 'prova_caixotes'], ['xp', 200], IF('comp:thalia', say('thalia', 'Estão envenenando alguém. Devagar. Com paciência. Isso é pior do que ódio.')),
];
D.carta_gorm = [
  IF('flag:prova_carta', [N('A escrivaninha do capataz. Você já levou o que importava.'), END]),
  N('Cartas amarradas com fita de ouro. A letra é elegante, sem nome. No lugar da assinatura, o desenho de uma mão aberta.'),
  N('"Que a fera adoeça antes do inverno. O selo está ligado ao sangue dela: quando ela enlouquecer, ela mesma o partirá, e ninguém procurará culpados."'),
  N('"Quanto aos nove que viram a calha, o senhor sabe o que fazer. Gases são uma tragédia tão comum."'),
  ['flag', 'prova_carta'], ['xp', 300],
  IF('comp:rowan', say('rowan', 'Eu conheço essa letra. Ela assina as minhas escalas de guarda há dez anos.')),
  IF('comp:isolde', say('isolde', 'A pena é de cisne negro. Só há um homem na corte pretensioso o bastante para isso.')),
  N('Esta carta interessaria muito à Matriarca Brunna.'),
];
D.tunel_vozes = [
  N('Toc. Toc. Toc.'),
  N('Você bate de volta na parede. Três vezes. Um silêncio enorme. E então, abafada pela rocha, uma voz rouca:'),
  say('Voz na rocha', 'Eles nunca batem antes de entrar. Quem está aí? QUEM ESTÁ AÍ?'),
  IF('comp:borin', say('borin', 'DORRIK?!')), IF('comp:borin', say('Voz na rocha', '...Borin? É o Kettil. As celas ficam a oeste. Tragam a alavanca. Ou o anão. Qualquer coisa que derrube porta!'), say('Voz na rocha', 'As celas ficam a oeste! A alavanca está com os guardas! Por favor, não vão embora!')),
  ['flag', 'mp_voz'], ['xp', 100],
];
D.presos_dk = [
  IF('!flag:celas_abertas', [say('npc', 'A alavanca! Está na sala dos guardas, do lado de fora! Depressa, antes que o golem dê a volta!'), END]),
  say('npc', 'Luz. Luz de verdade. Vocês são de verdade?'),
  say('preso2', 'Éramos nove. A viga ia cair, e o Dorrik... o Dorrik pôs as costas nela e disse: "corram, que está leve". Não estava leve.'),
  say('preso3', 'Quem correu foi pego pelo Gorm do outro lado. Ele nos trancou aqui e nos fez cavar até o portão do dragão. Cinco já tinham sido levados para a oficina. Não voltaram.'),
  say('preso1', 'A leste há uma calha. Eles jogam o pó no rio de lava, e o rio vai até o ninho. Quebrem aquela coisa. Por favor.'),
  ['flag', 'mineiros_livres'], ['xp', 500], ['rep', 'mineiros', 10],
  N('Os três seguem os trilhos para fora, um apoiado no outro. Batem na parede enquanto andam. Toc, toc, toc. Código de mineiro: "estamos voltando".'),
  ['autosave'],
];
D.dorrik = [
  IF('flag:achou_dorrik', [N('Dorrik Pedrafunda. Alguém deveria contar ao irmão dele. Ou já contou.'), END]),
  N('Um anão ruivo está sentado contra a parede, com as mãos abertas. Parece alguém que terminou um trabalho pesado e parou para descansar.'),
  N('A viga mestra está partida sobre ele. As palmas dele têm a forma da madeira. Ao lado, um martelo grande demais para ser só uma ferramenta.'),
  N('Na parede, riscado com a ponta de um prego: "ULLA KETTIL STEN PASSARAM. BORIN, A CADEIRA É SUA."'),
  ['flag', 'achou_dorrik'], ['xp', 300],
  IF('!q:sq_irmao>=0', ['quest', 'start', 'sq_irmao']),
  IF('party:borin', [['call', 'dorrik_contar'], END]),
  ['quest', 'adv', 'sq_irmao', 1],
  N('Você leva o martelo. Ele é de alguém que ainda precisa saber.'),
];
D.diario_po = [
  IF('flag:prova_po', [N('O diário do alquimista. As últimas páginas estão em branco.'), END]),
  N('Um diário de laboratório: "Dia 40. A fera parou de comer. Dia 61. A fera falou com a parede. Dia 74. A fera pediu desculpas a alguém que não estava lá."'),
  N('"Dia 88. O Mestre está satisfeito. Pergunta sempre a mesma coisa: ela já se esqueceu do próprio nome? Quando esquecer, o selo cai."'),
  ['flag', 'prova_po'], ['xp', 250], IF('comp:nyx', say('nyx', 'Reconheço a caligrafia. Irmão Vael. Ele me ensinou a fazer chá. Que desperdício de pessoa.')),
];
D.calha_lava = [
  IF('flag:calha_quebrada', [N('A calha está em pedaços. A lava embaixo dela já corre mais clara.'), END]),
  N('Uma calha de ferro despeja um fio constante de pó negro no rio de lava. A lava chia, escurece e segue para o fundo da montanha.'),
  ch(['Arrebentar a calha com as Manoplas.', 'quebra', 'item:manoplas'],
     ['Entortar a calha no braço. (Atletismo)', [['check', 'atletismo', 15, 'quebra', [N('O ferro está em brasa. Você larga antes de entortar.'), fere('2d8'), END], { best: true }]]],
     ['Deixar para depois.', [END]]),
  ['label', 'quebra'],
  ['sfx', 'hit'], ['shake', 6], ['flag', 'calha_quebrada'], ['xp', 400],
  N('A calha cede com um gemido e despenca. O pó se espalha pelo chão e se apaga, como fogo sem ar.'),
  N('Lá no fundo, muito longe, alguma coisa enorme respira fundo pela primeira vez em meses.'),
];
D.gorm_antes = [
  N('Diante de um portão de bronze, o Capataz Gorm mastiga alguma coisa que estala como vidro. As veias do pescoço dele brilham em roxo.'),
  say('gorm_npc', 'Eu disse que estava LACRADO. Ninguém mais lê placa?'),
  IF('party:dagna', say('dagna', 'Gorm. Sete dos meus morreram na sua "economia de escoras". Eu decorei os nomes. Você vai ouvir todos.')),
  IF('party:borin', say('borin', 'O MEU IRMÃO MANDOU LEMBRANÇA!')),
  ch(['"Acabou, Gorm. Os mineiros estão livres."', [say('gorm_npc', 'Livres? E quem é que segura o golem? ...Quem é que segura O GOLEM?!'), N('No túnel, atrás dele, alguém bate na pedra. Toc, toc, toc. Uma rocha do tamanho de um barril rola do alto e o acerta em cheio no ombro.'), ['set', 'fraco', 0.82]], 'flag:mineiros_livres'],
     ['"Quem paga você?"', [say('gorm_npc', 'Um homem que nunca levanta a voz. Sabe o que ele me disse? "Todo mundo tem um preço, Gorm. O seu é barato, e por isso confio em você."'), say('gorm_npc', 'Fiquei até emocionado.')]],
     ['"Você está envenenando um dragão. Pense nisso por um segundo." (Persuasão)', [['check', 'persuasao', 18, [N('Por um segundo, ele pensa. Dá para ver o pânico passar pelos olhos dele, como um rato atravessando a sala.'), say('gorm_npc', '...É tarde. É tarde demais para eu parar.'), ['set', 'fraco', 0.88]], [say('gorm_npc', 'Pensei. Deu lucro.')], { best: true }]]]),
  say('gorm_npc', 'Chega de conversa. Vou descontar vocês do inventário.'),
];
D.gorm_depois = [
  N('Gorm cai de joelhos. As moedas do cinto se espalham, e nenhuma delas é de ouro: são de chumbo, pintadas.'),
  say('gorm_npc', 'Ele me pagava... com chumbo? Vinte anos... de chumbo?'),
  say('gorm_npc', 'A chave... Levem. O bicho está louco. E, quando ele partir o selo... não vai sobrar mina. Nem dívida. Nem... nada.'),
  IF('party:dagna', say('dagna', 'Halla. Torben. Pequeno Finn. Marit. Os gêmeos. E o velho Jorun, que me ensinou a contar piada. ...Pronto. Podem descansar.')),
  IF('party:dagna', ['aff', 'dagna', 3]),
  IF('!item:chave_mina', ['give', 'chave_mina']),
  ['quest', 'adv', 'mq4', 3], ['rep', 'mineiros', 5], ['autosave'],
];

// ============================ NINHO DE IGNAROTH ============================
D.selo_dragao = [
  IF('flag:ignaroth_purificado', [N('O Selo do Dragão está inteiro. Ele pulsa devagar, no mesmo ritmo da respiração de Ignaroth.'), END]),
  IF('flag:ignaroth_morto', [N('O Selo do Dragão se partiu no instante em que o coração dele parou. O calor vai saindo da pedra, aos poucos.'), END]),
  N('Um selo de obsidiana e ouro, coberto de rachaduras finas. Elas crescem um pouco a cada rugido.'),
];
D.ignaroth_antes = [
  ['music', 'final'],
  N('O ouro se move. O que parecia uma colina de moedas abre um olho, depois o outro. Entre as escamas vermelhas, cristais negros crescem como espinhos.'),
  say('ignaroth', 'MAIS... LADRÕES. SINTO O CHEIRO DO PÓ EM VOCÊS. EM MIM. EM TUDO.'),
  IF('comp:ezren', say('ezren', 'Ele está com tanta dor. Eu sinto nos dentes. Por favor, {heroi}... tente falar com ele.')),
  ['label', 'm'],
  ch(['Oferecer a Lágrima da Lua.', 'lagrima', 'item:lagrima_lua'],
     ['"Ignaroth! O trato de Hrungar ainda vale!" (Persuasão)', [['flag', 'ig_falou'], ['check', 'persuasao', 17, 'lembra', [say('ignaroth', 'HRUNGAR... MORREU. TODOS MORREM. SÓ EU FICO. SÓ EU...'), N('O rugido faz chover pedra. Ele não está ouvindo.'), ['goto', 'luta']], { best: true }]], ['!flag:ig_falou', '!flag:calha_quebrada']],
     ['"Quebramos a calha. A lava está limpa. Lembre-se do trato!" (Persuasão)', [['flag', 'ig_falou'], ['check', 'persuasao', 12, 'lembra', [N('Ele balança a cabeça como quem tenta acordar. Quase consegue.'), ['set', 'fraco', 0.9], ['goto', 'luta']], { best: true }]], ['!flag:ig_falou', 'flag:calha_quebrada']],
     ['Erguer as armas.', 'luta']),
  ['label', 'lembra'],
  N('O nome atravessa a dor. Por um instante, os olhos dele ficam dourados e muito, muito velhos.'),
  say('ignaroth', 'Hrungar... Ele roncava. Ninguém escreveu isso nos livros. Ele roncava, e eu fingia que era um terremoto, para ele não ter vergonha.'),
  say('ignaroth', 'Escute depressa, pequen{o|a}. Quem me pediu para guardar esta pedra chorava. Ele disse: "não me deixem sair". Era isso que o selo prendia. Ele mesmo.'),
  say('ignaroth', 'O pó está voltando. Eu não consigo segurar. Se tiver algo que lave o Vazio, use agora. Se não tiver... mire no peito. Eu deixo o peito aberto.'),
  ['set', 'fraco', 0.72], ['xp', 400], ['flag', 'ig_lembrou'],
  ch(['Usar a Lágrima da Lua.', 'lagrima', 'item:lagrima_lua'], ['"Perdão, velho guardião."', 'luta']),
  ['label', 'luta'],
  say('ignaroth', 'QUEIMEM!'), END,
  ['label', 'lagrima'],
  N('Você ergue a gota de luar. O dragão recua, depois avança, depois para. O focinho dele, do tamanho de uma porta, encosta na sua mão com um cuidado absurdo.'),
  ['take', 'lagrima_lua'], ['sfx', 'holy'], ['shake', 6],
  N('A Lágrima se desfaz. A luz corre pelas escamas, e os cristais negros estouram um por um, como gelo num copo quente. O rio de lava inteiro fica dourado.'),
  say('ignaroth_p', '...Ah.'),
  say('ignaroth_p', 'Fazia tanto tempo que eu não ouvia o meu próprio silêncio.'),
  ['flag', 'ignaroth_purificado'], ['set', 'noBattle', 1], ['xp', 6000], ['lore', 'ignaroth'],
  say('ignaroth_p', 'O selo está inteiro, e enquanto eu respirar ele continuará assim. Diga à neta de Hrungar que o trato vale. E que ela também ronca.'),
  say('ignaroth_p', 'Quem me pediu este favor tinha uma armadura dourada e olhos de quem não dorme. Ele não queria prender um monstro. Ele queria ser preso.'),
  say('ignaroth_p', 'Quando estiver diante dele, não grite "rei". Diga o nome. As feras se lembram quando alguém diz o nome delas. Eu me lembrei.'),
  ['give', 'coracao_drakmor'],
  N('Ele arranca uma escama solta e uma pedra vermelha que pulsa, e empurra as duas na sua direção com a ponta da garra.'), ['give', 'escama_dragao', 3],
  say('ignaroth_p', 'Há também um orbe no meu tesouro que tem o cheiro do meu sangue. Pertenceu a uma neta de uma neta. Se encontrarem quem o perdeu, devolvam.'),
  ['rep', 'mineiros', 15], IF('comp:thalia', ['aff', 'thalia', 2]), IF('comp:elina', ['aff', 'elina', 2]), IF('comp:borin', ['aff', 'borin', 1]),
  ['music', 'masmorra'], ['call', 'ignaroth_fim'],
];
D.ignaroth_depois = [
  N('Ignaroth desaba sobre o próprio tesouro. Os cristais negros se apagam. Por baixo deles, os olhos são dourados, e estão calmos.'),
  say('ignaroth_p', 'Obrigado. Eu não... conseguia... parar.'),
  say('ignaroth_p', 'O selo era o meu coração, pequen{o|a}. Não se culpe. Ele já estava partido. Um dente meu... leve um dente. Que ele morda quem fez isto.'),
  ['give', 'furia_ignaroth'],
  ['sfx', 'dark'], ['shake', 9],
  N('A pedra do selo estala de ponta a ponta. O rio de lava perde a cor, como uma brasa esquecida.'),
  IF('comp:ezren', say('ezren', 'Ele se foi. Eu senti ir. Como quando apagam a luz da casa ao lado.')),
  IF('comp:thalia', say('thalia', 'Ele agradeceu. Vocês ouviram? Ele agradeceu.')),
  ['rep', 'mineiros', 5], ['music', 'masmorra'], ['call', 'ignaroth_fim'],
];
D.ignaroth_fim = [
  ['flag', 'ignaroth_fim'],
  N('Ao norte do ninho, uma passagem estreita sopra ar frio. Ela sobe direto para o forte.'),
  ['autosave'],
];
D.ignaroth_salvo = [
  IF('qdone:mq5', [say('ignaroth_p', 'Senti quando ele largou o peso. A montanha inteira ficou mais leve. Agora vou dormir uns cem anos. Se for importante, bata palmas.'), END]),
  say('ignaroth_p', 'Voltou, pequen{o|a}. Sente-se. Só não em cima das taças, elas são sensíveis.'),
  ch(['"Conte sobre o cavaleiro dourado."', [say('ignaroth_p', 'Ele visitou sete guardiões e pediu a cada um a mesma coisa. Os outros viram um herói se despedindo. Eu vi alguém com medo do que levava dentro do peito.'), IF('!flag:ig_cavaleiro', [['flag', 'ig_cavaleiro'], ['xp', 200]]), END]],
     ['"Descanse, Ignaroth."', [say('ignaroth_p', 'Hmm. Essa é a parte que eu faço melhor.'), END]]),
];
D.mensageiro_dk = [
  N('Uma mulher de capa vermelha desce correndo a rampa da cidade, com o rosto coberto de fuligem e neve.'),
  say('mensageiro_dk', '{heroi}! Pela Coroa, finalmente! Matei dois cavalos para chegar aqui... quer dizer, eles estão descansando. Eu é que quase morri.'),
  say('mensageiro_dk', 'O castelo caiu! A Mão Cinzenta entrou à noite. Alguém abriu os portões por dentro. O rei não acorda, e a princesa sumiu!'),
  IF('comp:rowan', say('rowan', 'Por dentro. Alguém com as chaves. Alguém com as MINHAS escalas de guarda... Precisamos ir. Agora.')),
  IF('flag:prova_carta', N('A letra elegante. O desenho da mão. O selo do tesouro. De repente, tudo tem um rosto.')),
  ['quest', 'adv', 'mq4', 4], ['autosave'],
  say('mensageiro_dk', 'O clã emprestou dois grifos selados. Não são confortáveis, mas não param para dormir. Querem ir comigo?'),
  ch(['"Agora mesmo."', [N('O chão some. O vento apaga todo o resto. Horas depois, a fumaça de Valdoria aparece no horizonte.'), ['warp', 'valdoria', 31, 50, 3], END]],
     ['"Precisamos nos preparar antes."', [say('mensageiro_dk', 'Sejam rápidos. Pela estrada, é o Passo e depois o Portão Leste. Eu vou na frente avisar quem ainda estiver de pé.'), END]]),
];
} // fim do escopo

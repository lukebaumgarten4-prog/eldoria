// =====================================================================
//  ELDORIA · diálogos — Região 3: Lunaris
//  Floresta, Aldeia da Lua, Ruínas de Astraleth e o Bosque do Selo
//  (Missão 3 · A Lua Partida). A Lágrima da Lua só serve uma vez: usá-la
//  aqui, no dragão, em Kael ou no último selo muda o fim da história.
// =====================================================================
{ // escopo próprio
const D = G.D.DLG;
const { say, N, ch, IF, END } = G.D.dlgKit;
const fere = (d) => ['fn', () => { for (const c of G.S.Party.members()) if (!c.ko) c.hp = Math.max(1, c.hp - rollDice(d)); G.Render.shake = 3; G.A.sfx('hit'); }];

// ============================ ESPINHEIROS ============================
D.espinho_esp_norte = [
  IF('item:foice_runica', [['sfx', 'magic'], N('A Foice Rúnica canta baixinho. Os espinhos se encolhem, viram pó prateado e somem no vento. A trilha do norte está aberta.'), ['flag', 'esp_norte'], END]),
  N('Um espinheiro roxo, com ramos da grossura de um braço, fecha a trilha do norte. Quando você corta um, dois nascem no lugar.'),
  N('Isto não vai ceder a aço nem a fogo comum. Talvez os druidas da aldeia, a oeste, tenham algo melhor.'),
];
for (const [flag, cd] of [['esp_leste', 14], ['esp_sul', 15]]) D['espinho_' + flag] = [
  IF('item:foice_runica', [['sfx', 'magic'], N('Um só golpe da Foice Rúnica, e o espinheiro vira pó prateado.'), ['flag', flag], END]),
  N('Espinhos roxos fecham a passagem. Eles se mexem quando acham que ninguém está olhando.'),
  ch(['Arrancar pela raiz. (Atletismo)', [['check', 'atletismo', cd, [N('Com as mãos ardendo, vocês arrancam o espinheiro inteiro. Ele guincha. Plantas não deviam guinchar.'), ['flag', flag], ['xp', 80], END], [N('Os ramos apertam de volta e arranham todo mundo.'), fere('2d6'), END], { best: true }]]],
     ['Queimar com Fogo Alquímico.', [['take', 'fogo_alquimico'], ['sfx', 'fire'], N('As chamas lambem os ramos, e o espinheiro se desfaz em fumaça doce.'), ['flag', flag], END], 'item:fogo_alquimico'],
     ['Pedir licença à planta. (Druida)', [['sfx', 'heal'], N('Você sussurra na língua das raízes. Por um instante o roxo some, e o espinheiro abre caminho, envergonhado.'), ['flag', flag], ['xp', 120], END], 'class:druida'],
     ['Deixar para lá.', [END]]),
];

// ============================ FLORESTA ============================
D.lu_chegada = [
  N('A luz muda. As copas de folhas azuladas filtram o sol até ele parecer luar. Nenhum pássaro canta.'),
  ['sfx', 'hit'],
  N('Uma flecha se crava na terra, a um palmo do seu pé. Depois vem a voz, calma como quem comenta o tempo:'),
  say('kestrel', 'Mais um passo e a próxima acerta o joelho. A floresta está fechada. Ordem do Círculo.'),
  ch(['"Viemos em nome da Princesa Lyra."', [say('kestrel', 'Uma princesa. Que luxo. O último que passou por aqui também parecia importante. Três druidas ainda não acordaram.')]],
     ['"Um homem chamado Kael vai romper o Selo da Lua."', [say('kestrel', 'Kael. Então ele tem nome. Passou por mim há quatro noites: armadura dourada, olhos roxos. Atirei cinco flechas e errei as cinco. Eu não erro.'), ['flag', 'kestrel_kael']]],
     ['Observar quem fala. (Percepção)', [['check', 'percepcao', 14, [N('Atrás do tom calmo há cansaço. As mãos tremem no arco. E há pelos cinzentos de lobo na capa, mas nenhum lobo por perto.'), say('kestrel', '...Você olha demais. Isso é bom. Aqui, quem não olha não volta.'), ['flag', 'kestrel_loba'], ['xp', 60]], [N('Só um vulto encapuzado entre as folhas. E um arco muito firme.')], { best: true }]]]),
  say('kestrel', 'Hm. Vocês não têm cheiro de mentira. Sigam a trilha para o oeste até a aldeia e procurem a Arquidruida Sylvara.'),
  say('kestrel', 'E se ouvirem risadas no mato, não respondam. São as fadas. Até a semana passada elas eram gentis.'),
  N('Quando você pisca, já não há ninguém ali.'),
  ['flag', 'lu_chegada'], ['xp', 120], ['autosave'],
];
D.raizmestre = [
  IF('q:sq_ente==1', 'cura'),
  IF('qdone:sq_ente', 'bem'),
  IF('qactive:sq_ente', [say('raizmestre', 'Ainda... coça. As coisas roxas... continuam... andando.'), END]),
  N('O que parecia um carvalho velho abre os olhos. Leva um bom tempo fazendo isso.'),
  say('raizmestre', 'Hmmm... Pés pequenos. Passos apressados. Devem ser... pessoas.'),
  say('raizmestre', 'Perdoem... a grosseria. Não me levanto há... duzentos anos. E agora tenho esporos... na raiz. Roxos. Queimam.'),
  say('raizmestre', 'Vêm das criaturas doentes. Fadas. Lobos. Corujas... que são ursos. A cada passo delas... nasce mais um.'),
  ch(['"Vamos dar um jeito nelas."', [['quest', 'start', 'sq_ente'], say('raizmestre', 'Ah. Obrigado. Eu espero aqui. É... a minha especialidade.'), END]],
     ['"Agora não podemos."', [say('raizmestre', 'Sem pressa. Para mim... "depois"... é só mais uma primavera.'), END]]),
  ['label', 'cura'],
  say('raizmestre', 'Parou... de arder. Ahhh. Isso é... muito bom.'),
  N('Uma folha nova se abre no galho mais alto. Depois outra. Depois, todas de uma vez.'),
  say('raizmestre', 'Um presente. Este galho já foi arco... nas mãos da primeira caçadora. Ela devolveu. Vocês também podem... quando terminarem.'),
  ['give', 'arco_lunaris'], ['quest', 'done', 'sq_ente'], IF('comp:thalia', ['aff', 'thalia', 2]), ['autosave'], END,
  ['label', 'bem'],
  IF('flag:sylvara_curada', say('raizmestre', 'Senti a Lágrima correr... pelas raízes. A floresta inteira... bebeu. Vocês gastaram a lua... com uma velha amiga. Bem gasto.'), say('raizmestre', 'Um esquilo se mudou para a minha orelha esquerda. Falamos... de nozes. A vida... é boa.')),
];
D.fada = [
  N('No meio do círculo de cogumelos, uma fada minúscula está sentada numa gota de orvalho, de braços cruzados. Os olhos dela não são roxos.'),
  say('fada', 'Psiu! Fale baixo. Minhas irmãs ficaram más, e eu estou me escondendo. E estou com MUITO tédio.'),
  say('fada', 'Vamos jogar? Três charadas. Acertou, ganha presente. Errou, eu fico com umas moedas. Só umas. Prometo.'),
  ch(['"Vamos jogar."', [['set', 'p', 0]]], ['"Outra hora."', [END]]),
  say('fada', 'Primeira! Quanto mais se tira de mim, maior eu fico. O que eu sou?'),
  ch(['Um segredo.', 'e1'], ['Um buraco.', 'c1'], ['Uma dívida.', 'e1']),
  ['label', 'c1'], ['fn', (R) => { R.ctx.p++; }], ['sfx', 'item'], say('fada', 'Ah! Alguém já cavou na vida.'), ['goto', 'j2'],
  ['label', 'e1'], ['sfx', 'error'], ['gold', -15], say('fada', 'Errou! Era um buraco. Estas moedas são lindas, sabia?'),
  ['label', 'j2'],
  say('fada', 'Segunda! Tenho rios sem água, florestas sem árvores e cidades sem ninguém. O que eu sou?'),
  ch(['Um sonho.', 'e2'], ['Uma ruína.', 'e2'], ['Um mapa.', 'c2']),
  ['label', 'c2'], ['fn', (R) => { R.ctx.p++; }], ['sfx', 'item'], say('fada', 'Isso! Eu vi um, uma vez. Achei que era um lenço.'), ['goto', 'j3'],
  ['label', 'e2'], ['sfx', 'error'], ['gold', -15], say('fada', 'Não, não! Um mapa! Tilim, tilim, para o meu cofrinho.'),
  ['label', 'j3'],
  say('fada', 'Última. De noite eu moro no céu e no fundo do poço ao mesmo tempo. Quando chego perto, o poço está vazio. O que eu sou?'),
  ch(['A lua.', 'c3'], ['Um eco.', 'e3'], ['O sono.', 'e3']),
  ['label', 'c3'], ['fn', (R) => { R.ctx.p++; }], ['sfx', 'item'], say('fada', 'A lua... Ela anda tão pálida. Vocês vão ajudar, não vão?'), ['goto', 'fim'],
  ['label', 'e3'], ['sfx', 'error'], ['gold', -15], say('fada', 'Era a lua, bobos. A lua! Ela até chorou uma vez, sabiam?'),
  ['label', 'fim'],
  ['flag', 'fada_fim'],
  IF((c) => c.p >= 3, [say('fada', 'Três de três! Ninguém NUNCA acertou três! Tomem, tomem, é do tesouro de verdade!'), ['loot', 10, 'epico'], ['xp', 400]]),
  IF((c) => c.p === 2, [say('fada', 'Duas de três. Nada mal para gente grande. Isto aqui brilha; vocês gostam de coisas que brilham.'), ['loot', 9, 'raro'], ['xp', 250]]),
  IF((c) => c.p < 2, [say('fada', 'Vocês são péssimos! Foi a melhor tarde do mês. Levem um éter, para pensarem melhor.'), ['give', 'eter', 2], ['xp', 100]]),
  N('A gota de orvalho estoura, e a fada some com ela.'),
];
D.cacador = [
  IF('flag:tesouro_garra', [say('cacador', 'Um cofre enterrado a vinte passos do meu acampamento?! Eu durmo aqui há três meses! TRÊS MESES!'), END]),
  say('cacador', 'Caçador Aldo. Vim atrás de javali e achei urso com cara de coruja. Agora só saio deste círculo de fogueira se pegar fogo na fogueira.'),
  ['label', 'm'],
  ch(['"Tem algo para vender?"', [['ui', 'shop', 'mercador'], ['goto', 'm']]],
     ['"Alguma dica?"', [say('cacador', 'Urso-coruja: não corra e não suba em árvore, porque ele também sobe. Bata primeiro. E as fadas esquivam de tudo que é flecha; magia de área resolve.'), IF('item:mapa_tesouro', say('cacador', 'E esse papel rasgado aí? Cachoeira... Só conheço uma, logo ao norte daqui.')), ['goto', 'm']]],
     ['"Boa sorte, Aldo."', [END]]),
];
D.estrofe3 = [
  IF('flag:estrofe3', [N('A pedra está muda. Você já copiou os versos dela.'), END]),
  N('Um círculo de pilares gastos, e no centro uma pedra coberta de musgo. Alguém deixou flores frescas aqui. Druidas, talvez.'),
  N('Os versos dizem: "Não o acordem com espadas / nem o chorem com sinos. / Digam o nome dele, e ele se lembra."'),
  ['give', 'estrofe', 1], ['flag', 'estrofe3'], ['xp', 120],
  IF('comp:lirio', say('lirio', '"Digam o nome dele." Que nome? Ah, esse poeta sabia terminar uma estrofe no pior lugar possível.')),
];
D.tesouro_garra = [
  N('O mapa rasgado do Garra bate com o lugar: a cachoeira, as três pedras, o X.'),
  ch(['Cavar.', [['sfx', 'push'], N('Meio metro abaixo, algo faz "clonc". É um cofre de viagem, com o brasão de uma caravana raspado à faca.'), ['take', 'mapa_tesouro'], ['flag', 'tesouro_garra'], ['sfx', 'chest'], ['gold', 450], ['loot', 10, 'epico'], ['give', 'gema', 3], ['xp', 250], END]],
     ['Deixar enterrado.', [END]]),
];

// ============================ ALDEIA DA LUA ============================
D.druida_guarda = [
  IF('qdone:mq3', [IF('flag:sylvara_curada', say('druida', 'As raízes voltaram a cantar. O selo caiu, mas o bosque está vivo. Passe, {amigo|amiga} de Lunaris.'), say('druida', 'O bosque está aberto. Não há mais o que guardar nele, só o que lembrar.')), END]),
  IF('q:mq3>=2', [say('druida', 'A trilha para Astraleth começa ao norte, no meio da floresta. O selo aguenta até você voltar. Precisa aguentar.'), END]),
  say('druida', 'O Bosque do Selo está fechado. A Arquidruida segura o selo daqui de cima, do Carvalho-Mãe. Fale com ela.'),
];
D.druida_ferida = [
  say('druida_f', 'Ele passou por nós como vento. Não matou ninguém. Isso é o que mais me assusta.'),
  say('druida_f', 'A Arquidruida foi atrás dele sozinha! O bosque é logo ali, a oeste. Corra!'),
];
D.sylvara = [
  IF('qdone:mq5', 'fim'),
  IF('qdone:mq4', 'norte'),
  IF('qdone:mq3', 'depois'),
  IF('q:mq3==2', [say('sylvara', 'Astraleth fica ao norte da floresta. Os espinheiros cedem à Foice, e os espelhos cedem à paciência. Depressa, mas com cuidado.'), END]),
  N('Uma elfa muito velha está sentada entre as raízes. Olhando melhor, as raízes é que estão sentadas nela: sobem pelos braços e pulsam com uma luz fraca.'),
  say('sylvara', 'Não se assuste. Elas não me prendem; elas me seguram de pé. Sou Sylvara. E você tem cheiro de pedra partida.'),
  say('sylvara', 'O selo da sua vila, não foi? Senti quando ele rachou. Como um dente.'),
  N('Você conta sobre o Livro de Contas, a Mão Cinzenta e o Arauto que vem romper a Lua.'),
  say('sylvara', 'Kael. Esse nome eu conheço. Há dez anos ele tomava chá nesta sala, de armadura dourada e riso fácil. Era a pessoa mais gentil que já entrou aqui.'),
  ['label', 'm'],
  ch(['"O que aconteceu com ele?"', [say('sylvara', 'Ele começou a sonhar. Todos sonham perto dos selos. A diferença é que Kael respondeu.'), ['lore', 'arauto'], ['goto', 'm']]],
     ['"O que é o Selo da Lua?"', [say('sylvara', 'Uma pedra que bebe luar. Fica gorda na lua cheia e com sede na lua nova. Hoje é a terceira noite sem lua. Eu lhe dou de beber o que me resta.'), ['lore', 'lunaris'], ['goto', 'm']]],
     ['"Como podemos ajudar?"', 'ajuda']),
  ['label', 'ajuda'],
  say('sylvara', 'Existe uma coisa capaz de encher o selo de novo: a Lágrima da Lua. O último arquimago de Astraleth a trancou no observatório, ao norte.'),
  say('sylvara', 'Se eu sair daqui, o selo cai. E os espelhos de Astraleth nunca gostaram de druidas. Já de gente teimosa, dizem que eles gostam.'),
  say('sylvara', 'Leve a Foice Rúnica. Ela corta o que o Vazio plantou. Os espinheiros da trilha do norte vão se lembrar dela.'),
  ['give', 'foice_runica'], ['quest', 'adv', 'mq3', 2],
  IF('!comp:thalia', say('sylvara', 'E fale com a minha aprendiz, Thalia, lá fora. Ela conhece cada folha daqui. E precisa brigar com alguém que mereça.')),
  ['autosave'], END,
  ['label', 'depois'],
  IF('flag:sylvara_curada', [say('sylvara', 'Dormi a noite inteira. Sabe há quantos anos eu não dormia? Vá, criança. O dragão de Drakmor não vai esperar a sua boa vontade.'), END]),
  say('sylvara', 'Hoje esqueci o nome da minha própria bengala. Eu tinha dado um nome a ela? ...Vá, {heroi}. O Portão Leste está aberto. E guarde bem essa Lágrima.'), END,
  ['label', 'norte'],
  IF(['!item:amuleto_aurora', 'flag:terras_abertas'], [say('sylvara', 'As Terras Corrompidas começam depois do Bosque do Selo. Fale com quem vigia a trilha do norte: deixei algo lá para você.'), END]),
  say('sylvara', 'No norte não há árvores que eu conheça. Se ficar com medo, encoste a mão na terra e conte até dez. Eu vou contar junto.'), END,
  ['label', 'fim'],
  say('sylvara', 'Senti quando ele descansou. A floresta inteira soltou o ar de uma vez. Quinhentos anos prendendo a respiração... Obrigada, criança.'),
];
D.druida_salao = [
  IF('qdone:mq3', [say('druida', 'Ela pediu chá e uma cadeira de verdade. É um bom sinal. Acho.'), END]),
  say('druida', 'Ela não come há dois dias. Diz que "a árvore come por ela". Por favor, seja breve.'),
];
D.thalia = [
  IF(['flag:terras_abertas', '!item:amuleto_aurora'], 'amuleto'),
  IF('q:mq3<=1', [say('thalia', 'A Arquidruida está no Carvalho-Mãe, essa porta aí. Suba sem medo. Ele gosta de visitas; ela, mais ou menos.'), END]),
  say('thalia', 'Thalia, aprendiz de Sylvara. O vento disse que vocês viriam. O vento também disse que vocês fariam barulho. Acertou as duas.'),
  ['label', 'm'],
  ch(['"Venha conosco."', [say('thalia', 'A floresta grita, e eu estou aqui varrendo folhas. Sim. Vou buscar meu cajado.'), ['recruit', 'thalia'], ['ent', 'thalia', 'hide'], END]],
     ['"O que há de errado com a floresta?"', [say('thalia', 'Ela está com febre. O mais doente é o Raizmestre, no coração da mata, ao sul da encruzilhada. Ele é velho e educado demais para reclamar. Passem por lá.'), IF('!q:sq_ente>=0', ['quest', 'start', 'sq_ente']), ['goto', 'm']], '!qdone:sq_ente'],
     ['"Até logo."', [END]]),
  ['label', 'amuleto'],
  ['call', 'amuleto_norte'],
  say('thalia', 'Eu ia pedir para ir junto, mas não gosto de pedir. Então estou avisando.'),
  ch(['"Então venha."', [['recruit', 'thalia'], ['ent', 'bs_thalia', 'hide'], END]],
     ['"Fique. O bosque precisa de você."', [say('thalia', 'Está bem. Eu cuido da porta. Batam quando voltarem.'), END]]),
];
D.amuleto_norte = [
  N('A névoa roxa lambe o fim da trilha. A grama perto dela já virou cinza.'),
  say('sylvara', '(uma voz sobe das raízes) ...Quando a Ordem ainda tinha ourives, fizeram três destes. Guardei um para o dia em que alguém precisasse ir... e voltar.'),
  ['give', 'amuleto_aurora'], ['flag', 'amuleto_dado'],
  N('O Amuleto da Aurora aquece na sua mão. A névoa recua um passo, contrariada.'),
];
D.guardia_norte = [
  IF('!item:amuleto_aurora', [['call', 'amuleto_norte'], say('druida', 'Com isso no pescoço, a névoa não entra em vocês. Não o tirem nem para dormir.'), END]),
  say('druida', 'Ao norte não há trilha, só cinza. Sigam as estacas com fitas douradas: são do Último Bastião.'),
];
D.kestrel = [
  IF('qdone:sq_cinza', 'junta'),
  IF('flag:cinza_livre', 'voltou'),
  IF('qactive:sq_cinza', [say('kestrel', 'A oeste das ruínas há um buraco na encosta. As teias somem quando você olha direto para elas. Olhe de lado.'), END]),
  say('kestrel', 'Você chegou à aldeia. Poucos chegam. Kestrel. Eu vigio a fronteira.'),
  IF('flag:kestrel_loba', say('kestrel', 'E você viu os pelos na minha capa. São da Cinza. Minha loba.'), say('kestrel', 'Normalmente eu vigio com ajuda. A Cinza. Minha loba.')),
  say('kestrel', 'Ela sumiu há três noites, perto de Astraleth. Achei rastros de aranha de fase. Dessas que somem e aparecem atrás de você.'),
  say('kestrel', 'Entrei lá sozinho. Saí sozinho. Não consegui passar da segunda câmara.'),
  ch(['"Nós vamos encontrá-la."', [['quest', 'start', 'sq_cinza'], say('kestrel', 'Não prometa. Só vá.'), IF('q:mq3<2', say('kestrel', 'Primeiro fale com Sylvara: os espinheiros fecharam a trilha do norte, e só ela tem como abrir.')), END]],
     ['"Sinto muito. Agora não posso."', [say('kestrel', 'Ninguém pode. Tudo bem.'), END]]),
  ['label', 'voltou'],
  N('Uma forma cinzenta passa por você como um raio, mancando, e derruba Kestrel no chão.'),
  say('kestrel', '...Oi. Oi, garota. Sim. Também senti. Pare. Não na frente dos outros.'),
  say('kestrel', 'Não sei dizer obrigado direito. Sei atirar. Serve?'),
  ['quest', 'start', 'sq_cinza'], ['quest', 'done', 'sq_cinza'], ['autosave'],
  ['label', 'junta'],
  ch(['"Serve. Venha conosco."', [say('kestrel', 'Eu na frente, a Cinza do lado. Vocês, atrás e em silêncio. Ou só atrás.'), ['recruit', 'kestrel'], ['ent', 'kestrel', 'hide'], END]],
     ['"Fique com ela mais um pouco."', [say('kestrel', 'É. Mais um pouco.'), END]]),
];
D.cinza_presa = [
  N('Uma loba cinzenta está presa numa teia que pisca, ora aqui, ora em outro lugar. Ela rosna para você. Depois fareja, e para de rosnar.'),
  ch(['Cortar a teia com cuidado.', [N('Você corta fio por fio. Alguns somem e voltam; você corta de novo. A loba espera, imóvel, como se entendesse.')]],
     ['Acalmar a loba primeiro. (Lidar com animais)', [['check', 'intuicao', 12, [N('Você se senta, sem olhar nos olhos dela, e espera. Um focinho gelado encosta na sua mão.'), ['xp', 100]], [N('Ela arreganha os dentes, mas deixa você trabalhar. Por enquanto.')], { best: true }]]]),
  ['sfx', 'item'],
  N('Livre, a Cinza sacode a teia do pelo, dá uma lambida rápida no seu rosto e dispara para a saída, mancando. Ela sabe o caminho de casa.'),
  ['flag', 'cinza_livre'], ['xp', 200], ['autosave'],
  IF('comp:kestrel', ['aff', 'kestrel', 2]),
];
D.linn = [
  say('linn', 'Linn, batedora da Guilda. A Hilda me mandou "para o mato, contar bicho". Já contei. São bichos demais.'),
  ['label', 'm'],
  ch(['Ver o quadro de contratos.', [['ui', 'guild', { town: 'aldeia_lunaris' }], ['goto', 'm']]],
     ['"Algum conselho?"', [say('linn', 'Fadas odeiam magia de área. Lobos sombrios odeiam luz. E harpias odeiam todo mundo, mas ficam ao norte e a nordeste, perto da água.'), ['goto', 'm']]],
     ['"Até mais."', [END]]),
];
D.faelan = [
  say('faelan', 'Faelan. Ensino a lutar como a floresta: devagar, devagar, devagar... e de repente.'),
  ['label', 'm'],
  ch(['"Quero redistribuir pontos."', [['ui', 'trainer'], ['goto', 'm']]],
     ['"Alguma dica de combate?"', [say('faelan', 'Criaturas de pedra riem de espadas. Use força contundente, trovão ou magia. Espíritos riem de tudo, menos da luz.'), say('faelan', 'E quem luta em grupo deve lutar como um corpo só: um segura, um cura, dois machucam. Quatro machucando viram quatro caídos.'), ['goto', 'm']]],
     ['"Até logo, mestre."', [END]]),
];
D.iuna = [
  say('iuna', 'Aqui não vendemos, trocamos. Você me dá ouro, eu lhe dou coisas. Viu? Uma troca.'),
  ['label', 'm'],
  ch(['Ver as trocas.', [['ui', 'shop', 'lu_loja'], ['goto', 'm']]],
     ['"Por que uma loja no meio da floresta?"', [say('iuna', 'O Círculo diz que ouro é "metal com ansiedade". Mas o Círculo também gosta de sal, agulhas e panelas. Eu sou a parte do Círculo que admite isso.'), ['goto', 'm']]],
     ['"Até logo."', [END]]),
];
D.oren = [
  say('oren', 'Oren. Bronze lunar, madeira-ferro, couro que não range. Se quer aço de matar dragão, isso é com os anões de Drakmor.'),
  ['label', 'm'],
  ch(['Ver armas e armaduras.', [['ui', 'shop', 'lu_forja'], ['goto', 'm']]],
     ['Aprimorar equipamento.', [['ui', 'shop', { id: 'lu_forja', tab: 'up' }], ['goto', 'm']]],
     ['"Druidas usam forja?"', [say('oren', 'Pedimos licença ao fogo. Ele quase sempre diz que sim. Está vendo esta sobrancelha? Foi um "não".'), ['goto', 'm']]],
     ['"Até mais."', [END]]),
];
D.tamsin = [
  say('tamsin', 'Raiz Torta, a única hospedaria de Eldoria onde a cama cresce! Devagarzinho. Você nem percebe. Trinta moedas de ouro.'),
  ['label', 'm'],
  ch(['Descansar ou salvar (30 de ouro).', [['ui', 'inn', 30], ['goto', 'm']]],
     ['"Algum boato?"', 'boato'],
     ['"Até logo."', [END]]),
  ['label', 'boato'],
  IF('!qdone:mq3', say('tamsin', 'O Kestrel anda atrás da loba dele e não dorme. O Mestre Lior perdeu uma estrela. E a Arquidruida não desce mais do Carvalho-Mãe. Ninguém fala nisso, mas todo mundo deixa sopa na porta.')),
  IF(['qdone:mq3', '!qdone:mq4'], say('tamsin', 'Um corvo voltou de Valdoria com fuligem nas penas. Corvo não mexe com fogo. Alguém lá está queimando coisas.')),
  IF(['qdone:mq4', '!qdone:mq5'], say('tamsin', 'Passam soldados velhos indo para o norte, sozinhos ou de dois em dois. Dizem que é "a última guarda". Eu não cobro a cama deles.')),
  IF('qdone:mq5', say('tamsin', 'Hoje choveu e a chuva tinha gosto de chuva. Você não sabe como isso é bom.')),
  ['goto', 'm'],
];
D.hospede_lu = [
  IF('qdone:mq3', [say('Mercador de Valdoria', 'Agora que abriram as trilhas, posso ir embora! ...Amanhã. A cama cresceu para um lado ótimo.'), END]),
  say('Mercador de Valdoria', 'Vim vender panelas e fecharam a floresta comigo dentro. Já vendi todas as panelas. Já comprei algumas de volta, por tédio.'),
];
D.musgo = [
  say('musgo', 'Entre, entre! Está magr{o|a}. Todo mundo chega aqui magro. Deixe a Vovó Musgo ver essas feridas.'),
  ['label', 'm'],
  ch(['Pedir cura para o grupo.', [['heal'], ['sfx', 'heal'], say('musgo', 'Pronto! Novinh{o|a} em folha. Folha de verdade, veja, tem uma atrás da sua orelha.'), ['goto', 'm']]],
     ['Trocar 5 Ervas-lunares por uma Poção Maior.', [['take', 'erva_lunar', 5], ['give', 'pocao_maior', 1], say('musgo', 'Duas para a panela, três para a panela, nenhuma para mim. Pronto, quentinha.'), ['goto', 'm']], null, 'item:erva_lunar>=5'],
     ['"O que a senhora sabe da febre da floresta?"', [say('musgo', 'Não é febre, é tristeza. O que vem de baixo dos selos é triste, sabia? Não é mau. É triste há tanto tempo que apodreceu.'), ['goto', 'm']]],
     ['"Obrigad{o|a}, Vovó."', [END]]),
];
D.druida_doente = [
  say('Druida doente', 'Eu vi os olhos dele. Do homem dourado. Ele chorava enquanto me batia. Por que alguém choraria?'),
];
D.tecela = [
  IF('flag:tecela_ok', [say('Tecelã Aruê', 'Essa seda some da minha mão quando pisco. Vou fazer meias que ninguém nunca vai achar. Ideia genial!'), END]),
  say('Tecelã Aruê', 'Teço de tudo: linho, luar, fofoca. Mas o meu sonho é trabalhar com seda de aranha de verdade. Três novelos bastam.'),
  ch(['Dar 3 Sedas de Aranha.', [['take', 'seda_aranha', 3], ['flag', 'tecela_ok'], say('Tecelã Aruê', 'LINDAS! Tome, isto estava encalhado desde o inverno. É bom, eu é que enjoei da cor.'), ['loot', 10, 'raro'], ['xp', 150], END], null, 'item:seda_aranha>=3'],
     ['"Vou ficar de olho."', [END]]),
];
D.astronomo = [
  IF('item:espelho_lunar', [say('Astrônomo Lior', 'Uma Lente Lunar! Uma de verdade! Posso só segurar? ...Não? Compreendo. Eu também não me deixaria.'), END]),
  IF('qdone:mq3', [say('Astrônomo Lior', 'Ontem o observatório acendeu. Quinhentos anos no escuro, e eu estava dormindo. DORMINDO!'), END]),
  say('Astrônomo Lior', 'Sou astrônomo numa floresta tão fechada que não se vê o céu. Eu sei. Por favor, não comente.'),
  ch(['"O que sabe sobre Astraleth?"', [say('Astrônomo Lior', 'Tudo que se lê em livros! Os espelhos giram, a luz obedece. Um espelho em "/" manda para cima a luz que vem da esquerda. Um em "\\", para baixo.'), say('Astrônomo Lior', 'E no meio do caminho sempre há um bloco esquecido. Arquitetos! Empurre. Se empurrar errado, pise na runa do jardim, e tudo volta ao lugar.'), ['lore', 'astraleth'], END]],
     ['"Boa sorte com o céu."', [END]]),
];
D.elfinho = [
  IF('qdone:mq5', [say('elfinho', 'Você é {o|a} {heroi}? D{o|a} DE VERDADE? Assina o meu graveto?'), END]),
  say('elfinho', 'Eu sou o Fio! A Gota disse que eu não consigo ficar um dia inteiro sem falar e eu disse que consigo mas aí tive que dizer que consigo e perdi.'),
];
D.elfinha = [
  IF('flag:cinza_livre', [say('elfinha', 'A Cinza voltou! O Kestrel sorriu. Eu vi. Ele disse que não, mas eu vi.'), END]),
  say('elfinha', 'Se você ficar bem quietinho perto do Poço da Lua, dá para ver a lua mesmo de dia. Hoje não dá. Faz três dias que não dá.'),
];
D.ancia_lu = [
  say('ancia_lu', 'Velha Nébula, contadora. De histórias, não de moedas. Uma por visita: escolha.'),
  ch(['"A dos sete cavaleiros."', [say('ancia_lu', 'Eram sete, e cada um ergueu uma pedra. Quem conta com calma percebe: eram sete pedras e OITO cavaleiros. O oitavo não ergueu nada. O oitavo deitou.'), IF('!flag:nebula_7', [['flag', 'nebula_7'], ['xp', 120]])]],
     ['"A da lua que chorou."', [say('ancia_lu', 'A lua amava um cavaleiro. Quando ele entrou na escuridão, ela chorou uma vez só. Lua não tem prática. A gota ficou em Astraleth, à espera de alguém para quem valesse a pena.')]],
     ['"A do dragão que virou vizinho."', [say('ancia_lu', 'Os anões queriam a montanha; o dragão também. Lutaram cem anos, até alguém perguntar: "e se você ficar com a parte quente?" Paz desde então. A maioria das guerras é falta de pergunta.')]]),
];

// ============================ RUÍNAS DE ASTRALETH ============================
D.livro_astraleth = [
  N('Um livro de registros, preservado sob uma redoma: "Ano 3 do Vazio. Saem hoje os últimos carros. O arquimago Astraleth fica. Diz que alguém precisa apagar as luzes."'),
  N('Na última página, outra letra: "Se vier buscar a Lágrima, traga um motivo. O Guardião pergunta o nome, mas é o motivo que ele escuta."'),
  ['lore', 'astraleth'], IF('!flag:livro_astra', [['flag', 'livro_astra'], ['xp', 120]]),
];
D.diario_astraleth = [
  IF('flag:diario_astra', [N('O diário do arquimago. A última frase ainda incomoda: "Que os deuses me perdoem, porque ele já me perdoou."'), END]),
  N('O diário do arquimago. "Um cavaleiro veio à minha porta e perguntou se um coração pode ser uma prisão. Respondi com matemática. Ele agradeceu com um sorriso."'),
  N('"Só entendi a pergunta quando vi a cela pronta. Sete selos, para segurar uma porta. A porta era ele."'),
  N('"Que os deuses me perdoem, porque ele já me perdoou."'),
  ['flag', 'diario_astra'], ['xp', 250],
  IF('comp:isolde', say('isolde', '"Selos de alma." Meu avô estava certo. Eu preferia que ele estivesse errado.')),
  IF('comp:elina', say('elina', 'Prenderam uma pessoa. Fizeram uma prisão com uma pessoa dentro e deram a ela o nome de monstro.')),
];
D.lente_lunar = [
  IF('item:espelho_lunar', [['sfx', 'item'], N('A Lente Lunar se encaixa na moldura vazia com um clique satisfeito. Pronto: mais um espelho.'), ['take', 'espelho_lunar'], ['flag', 'as_lente'], END]),
  N('Uma moldura de espelho vazia, sobre um pino giratório. Falta a lente. Uma etiqueta: "Em conserto. Ver arquivo, a sudoeste."'),
];
D.guardiao_antes = [
  N('Uma estátua do tamanho de uma casa abre os olhos de cristal. Cinco séculos de poeira escorrem dos ombros dela.'),
  say('Guardião de Astraleth', 'VISITANTES. HORÁRIO DE OBSERVAÇÃO: ENCERRADO HÁ CENTO E OITENTA E DOIS MIL DIAS.'),
  say('Guardião de Astraleth', 'A LÁGRIMA É RESERVADA A QUEM LÊ O CÉU. INFORME O NOME E O MOTIVO, OU SEJA ARQUIVADO.'),
  ch(['"Porque alguém ainda precisa dela."', [say('Guardião de Astraleth', 'MOTIVO... ANOTADO. PROCEDIMENTO: TESTAR A FORÇA DO MOTIVO.')]],
     ['Citar as normas do observatório. (História)', [['check', 'historia', 14, [say('Guardião de Astraleth', 'CREDENCIAL PARCIALMENTE ACEITA. ESCUDO EXTERNO: DESLIGADO POR CORTESIA.'), N('Metade dos cristais do corpo dele se apaga.'), ['set', 'fraco', 0.8]], [say('Guardião de Astraleth', 'ESSA NORMA FOI REVOGADA. ARQUIVANDO VISITANTES.')], { best: true }]]],
     ['"Então arquive isto."', [say('Guardião de Astraleth', 'ISTO NÃO É UM DOCUMENTO.')]]),
];
D.guardiao_depois = [
  N('O Guardião se ajoelha. A luz dos olhos diminui até virar duas brasas azuis.'),
  say('Guardião de Astraleth', 'OBSERVAÇÃO FINAL: O CÉU... CONTINUA... BONITO.'),
  N('Ele se desfaz em blocos de mármore. No lugar do coração, um Cristal Estelar ainda gira. No fundo da cúpula, um pedestal tem um encaixe do mesmo formato.'),
  IF('!item:cristal_estrela', ['give', 'cristal_estrela']),
  ['autosave'],
];
D.pedestal_lua = [
  IF('flag:lagrima_pega', [N('O pedestal está vazio. Um círculo de luar continua aceso no mármore.'), END]),
  IF('!flag:astra_guardiao', [N('Um pedestal de cristal, com um encaixe em forma de estrela. Um vento frio empurra a sua mão. Atrás de você, algo muito grande vira a cabeça.'), END]),
  N('Um pedestal de cristal, com um encaixe em forma de estrela.'),
  ch(['Encaixar o Cristal Estelar.', 'luz'], ['Esperar um pouco.', [END]]),
  ['label', 'luz'],
  ['take', 'cristal_estrela'], ['sfx', 'magic'], ['shake', 5],
  N('A cúpula range e se abre como uma flor de pedra. Quinhentos anos de luar guardado descem de uma vez só.'),
  N('A luz escorre pelo cristal, engrossa, pinga. A gota não chega ao chão: fica suspensa na palma da sua mão, fria e viva.'),
  ['give', 'lagrima_lua'], ['flag', 'lagrima_pega'], ['xp', 300],
  ['sfx', 'dark'],
  N('No reflexo da gota você vê o Bosque do Selo. Um homem de armadura dourada caminha entre druidas caídos, com a espada na mão.'),
  say('sylvara', '...{heroi}... ele chegou... depressa...'),
  N('Ao lado do pedestal, um espelho alto estremece. O que aparece nele não é o seu reflexo: é o bosque.'),
  ['quest', 'adv', 'mq3', 3], ['autosave'],
];
D.espelho_bosque = [
  N('O espelho mostra o Bosque do Selo. Folhas de verdade atravessam o vidro e caem nos seus pés.'),
  ch(['Atravessar o espelho.', [['sfx', 'magic'], ['warp', 'bosque_selo', 34, 17, 1], END]],
     ['Ainda não.', [END]]),
];

// ============================ BOSQUE DO SELO ============================
D.selo_lua = [
  IF('q:mq3>=4', [IF('flag:sylvara_curada', N('As duas metades do selo estão cobertas de brotos. Ele não prende mais nada, mas alguma coisa resolveu crescer ali.'), N('Duas metades de pedra branca, frias como um prato vazio. Entre elas, uma fresta por onde não passa luz nenhuma.')), END]),
  N('O Selo da Lua. Uma espada de lâmina escura está cravada na pedra até a metade.'),
];
D.kael_lua_antes = [
  ['music', 'final'],
  N('O bosque está em silêncio. Druidas caídos cercam o Selo da Lua. Um homem de armadura dourada está de costas para você, apoiado numa espada cravada na pedra.'),
  say('kael_npc', 'Estão vivos. Todos. Tomo cuidado com quem não tem culpa.'),
  say('kael_npc', 'Já estive aí, sabia? Do lado de quem chega correndo para salvar o mundo. É um bom lado. Dorme-se bem nele.'),
  say('kael_npc', 'Só que eu ouvi o que há embaixo dos selos. Não é um monstro. É um homem. E há nove anos ele me pede a mesma coisa, todas as noites: "deixe-me morrer".'),
  IF('comp:elina', say('elina', 'A luz dourada... Eu também sonho com ela. Não está pedindo para morrer. Está pedindo ajuda!')),
  IF('comp:rowan', say('rowan', 'Kael, do Último Bastião. Havia um retrato seu no quartel. Um dia mandaram tirar, e ninguém disse por quê.')),
  ch(['"Largue a espada, Kael."', [say('kael_npc', 'Se eu largar agora, terei feito tudo isto por nada.')]],
     ['"Quem é esse homem?" (Intuição)', [['check', 'intuicao', 14, [N('Por um segundo a voz dele falha, e as mãos tremem na empunhadura.'), say('kael_npc', 'Ele não me diz o nome. Só diz que era um de nós. E que o selo não o faz dormir. O selo o mantém acordado.'), say('kael_npc', '...Ninguém nunca tinha perguntado.'), ['flag', 'kael_duvida'], ['set', 'fraco', 0.85], ['xp', 150]], [say('kael_npc', 'Não me olhe assim. Pena é pior do que lâmina.')], { best: true }]]],
     ['"Você traiu todos que juraram ao seu lado."', [say('kael_npc', 'Sei o nome de cada um. Quer ouvir? São cento e doze.')]]),
  say('kael_npc', 'Erga sua arma, {heroi}. Se você for melhor do que eu, talvez ainda haja esperança. Se não for... pelo menos acaba.'),
];
D.kael_lua_depois = [
  N('Kael cai sobre um joelho. Na beira do ferimento, algo roxo costura a pele de volta, ponto por ponto. Ele olha aquilo com nojo.'),
  say('kael_npc', 'Boa luta. De verdade. Mas olhe para o selo, {herói|heroína}.'),
  ['shake', 7], ['sfx', 'dark'],
  N('A espada continua cravada na pedra, e a rachadura já deu a volta inteira. Estava feito antes de vocês chegarem. Ele só ficou para ver quem viria.'),
  N('O Selo da Lua se parte com um som de gelo fino. A luz do bosque pisca uma vez e some.'),
  say('kael_npc', 'Sinto muito. Eu disse a mesma coisa para os outros.'),
  N('Uma porta de sombra se abre às costas dele. Antes de entrar, Kael olha para a Lágrima na sua mão. Por um instante, parece um homem com sede.'),
  ['music', 'floresta'], ['quest', 'adv', 'mq3', 4], ['lore', 'arauto'], ['autosave'],
];
D.sylvara_bosque = [
  IF('q:mq3==3', [say('sylvara', 'Ele está ali... Não consegui segurá-lo. Vá, {heroi}. Eu ainda respiro.'), END]),
  N('Sylvara está encostada num pilar, com a mão sobre o flanco. Entre os dedos dela escorre algo roxo que não é sangue.'),
  say('sylvara', 'Não faça essa cara, criança. Você não chegou tarde. Ele é que partiu cedo demais, há muitos anos.'),
  say('sylvara', 'E trouxe a Lágrima... Um selo partido ela não cola mais. Mas ainda lava o que o Vazio sujou: uma ferida, uma fera, um coração. Uma vez só.'),
  IF('comp:thalia', say('thalia', 'Mestra, a sua ferida... {heroi}, use a Lágrima nela. Por favor.')),
  ['label', 'm'],
  ch(['Usar a Lágrima da Lua para curar Sylvara.', 'cura'],
     ['Guardar a Lágrima da Lua.', 'guarda'],
     ['"O que acontece com a senhora se eu guardar?"', [say('sylvara', 'Viro raiz mais cedo do que planejava. Vou andar de bengala e esquecer nomes. Já vivi trezentos anos; não é tragédia, é outono.'), say('sylvara', 'E há dores maiores lá fora: um dragão doente em Drakmor. E aquele menino de armadura dourada, que já tomou chá comigo.'), ['goto', 'm']]]),
  ['label', 'cura'],
  ['take', 'lagrima_lua'], ['flag', 'sylvara_curada'], ['sfx', 'holy'], ['shake', 3],
  N('Você encosta a gota fria na ferida. O roxo recua como maré. E não para ali: a luz corre pelas raízes, pelos troncos, por cada folha da floresta.'),
  N('Em algum lugar, pela primeira vez em semanas, um pássaro canta.'),
  say('sylvara', 'Criança teimosa... Gastou a lua com uma velha.'),
  say('sylvara', 'Então aceite isto. É a primeira folha do Carvalho-Mãe. Ela nunca secou.'),
  ['give', 'folha_primavera'], ['rep', 'circulo', 15], IF('comp:thalia', ['aff', 'thalia', 3]), IF('comp:elina', ['aff', 'elina', 1]),
  ['goto', 'fim'],
  ['label', 'guarda'],
  ['flag', 'lagrima_guardada'],
  say('sylvara', 'Isso. Guarde-a para quem ainda puder ser salvo. E, quando chegar a hora, não pergunte se a pessoa merece. Pergunte se ainda há alguém lá dentro.'),
  IF('comp:thalia', ['aff', 'thalia', -1]),
  ['label', 'fim'],
  say('sylvara', 'A Pedra da sua vila está por um fio. De pé mesmo, restam dois selos: o do Dragão, sob Drakmor, e o da Cidadela, no norte.'),
  say('sylvara', 'Ignaroth guarda o dele há séculos. Se o dragão adoeceu, alguém o adoeceu. Procure o capataz das minas: é quem mais cava e quem menos fala.'),
  say('sylvara', 'Meu corvo já voou até a princesa. Quando você chegar a Valdoria, o Portão Leste estará aberto.'),
  ['flag', 'portao_leste'], ['quest', 'done', 'mq3'], ['quest', 'start', 'mq4'], ['autosave'],
];
} // fim do escopo

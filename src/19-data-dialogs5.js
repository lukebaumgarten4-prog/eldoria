// =====================================================================
//  ELDORIA · diálogos — Região 5: Terras Corrompidas e o final
//  Missão 5 · O Rei do Vazio. O Bastião de velhos soldados, as três
//  lembranças de Aurelion, Kael e os cento e doze, Morvain e o trono.
//  Quem foi ajudado pelo caminho volta na última luta (MON.rei_vazio.ajudas).
// =====================================================================
{ // escopo próprio
const D = G.D.DLG;
const { say, N, ch, IF, END } = G.D.dlgKit;
const fere = (d) => ['fn', () => { for (const c of G.S.Party.members()) if (!c.ko) c.hp = Math.max(1, c.hp - rollDice(d)); G.Render.shake = 4; G.A.sfx('hit'); }];
const mostra = (...ids) => ids.map((id) => ['ent', id, 'show']);
const some = (...ids) => ids.map((id) => ['ent', id, 'hide']);
// uma fala de cada companheiro que estiver no grupo agora
const grupo = (falas) => Object.keys(falas).map((id) => IF('party:' + id, say(id, falas[id])));
G.D.SHOPS.ub_forja = { n: 'Forja do Bastião', lvl: 17, eq: ['espada_longa', 'espada_grande', 'machado_grande', 'martelo_guerra', 'malho', 'alabarda', 'arco_longo', 'besta_pesada', 'adaga', 'rapieira', 'placas', 'meia_armadura', 'couro_batido', 'escudo', 'elmo', 'grevas'], smith: 1 };

// ---------- os cento e doze: um nome para cada elmo da galeria ----------
const NOMES = ['Berenice', 'Anselmo', 'Jandira', 'Otávio', 'Celeste', 'Baltasar', 'Ivone', 'Rufino', 'Matilde', 'Teodoro', 'Quitéria', 'Firmino', 'Aurora', 'Simão', 'Zulmira', 'Elias', 'Constança', 'Nicolau', 'Filomena', 'Abel', 'Leocádia', 'Ramiro', 'Dalva', 'Gaspar', 'Esmeralda', 'Tobias', 'Úrsula', 'Vicente'];
const CASAS = ['Vau', 'Pedreira', 'Sorvedouro', 'Alameda', 'Campos', 'do Moinho', 'Ferro', 'Salgueiro', 'Tavares', 'da Ponte', 'Rocha', 'Brandão', 'Colmeia', 'Serra', 'Lamparina', 'do Poço'];
const LEMBRA = ['Cantava mal e sempre.', 'Assobiava com dois dedos.', 'Devia dinheiro a todo mundo.', 'Tinha medo de cavalos.', 'Escrevia para casa toda semana.', 'Nunca perdeu no dominó.', 'Ia se casar na primavera.', 'Roncava como um urso.', 'Fazia o melhor pão do Bastião.', 'Guardava pedrinhas bonitas no bolso.', 'Contava sempre a mesma piada. Era boa.', 'Falava com as plantas da horta.', 'Dormia de meias.', 'Era sempre a primeira pessoa a rir.', 'Não gostava de nabo. Comia assim mesmo.', 'Desenhava no canto dos relatórios.', 'Trocava o turno com quem estivesse triste.', 'Sabia o nome de todas as estrelas.', 'Perdia as luvas. Todas. Sempre.', 'Prometeu voltar antes do jantar.', 'Tinha um gato chamado Capitão.', 'Chorava em casamentos.', 'Corria mais do que todo mundo e não contava vantagem.', 'Chamava a comandante de "chefinha".', 'Consertava as botas dos outros.', 'Queria ver o mar.', 'Ria do próprio nome.'];
G.D.nomeDoElmo = (map, x, y) => {
  if (map !== 'cidadela1') return ['Um elmo da Aurora, amassado. Por dentro, alguém escreveu: "Volto já."', 'Um elmo com uma flor seca dentro.', 'Um elmo pequeno demais para um adulto. Você prefere não pensar nisso.', 'Um elmo virado para o norte. Ainda está de vigia.'][Math.floor(hash2(x, y, 9) * 4)];
  const i = (y - 26) * 8 + (x < 28 ? x - 22 : x - 26);
  return 'Debaixo do elmo, um nome escrito com letra paciente: ' + NOMES[i % 28] + ' ' + CASAS[(i * 5 + Math.floor(i / 28)) % 16] + '. ' + LEMBRA[(i * 7) % 27];
};

// ============================ TERRAS CORROMPIDAS ============================
D.tc_chegada = [
  N('A névoa se abre e se fecha às suas costas, como uma porta educada. O Amuleto da Aurora esquenta no seu peito.'),
  N('A grama é roxa. O céu é roxo. As árvores crescem para baixo, como se tivessem esquecido para que lado fica o sol.'),
  IF('party:thalia', say('thalia', 'Isto era um campo de girassóis. As raízes ainda se viram para o leste, de manhã. Elas ainda tentam.')),
  IF('party:nyx', say('nyx', 'Lar, amargo lar.')),
  IF('party:pip', say('pip', 'Eu quero deixar registrado que votei contra. Ninguém me perguntou, mas eu votei.')),
  IF('party:kestrel', say('kestrel', 'Estacas com fita dourada. Alguém ainda cuida delas.')),
  N('Uma fila de estacas com fitas douradas segue para o norte.'),
  ['flag', 'tc_chegada'], ['autosave'],
];
D.mercador_norte = [
  IF('qdone:mq5', [say('npc', 'O céu abriu e a clientela sumiu! Os monstros eram ótimos clientes. Não compravam nada, mas davam assunto.'), ['goto', 'm']]),
  IF('!flag:merc_norte', [say('npc', 'Virei à esquerda onde devia ter virado à direita. Já faz quatro meses. Mas o ponto é bom: não tem concorrência!'), ['flag', 'merc_norte']], say('npc', 'Vivos! Sempre bom ver um freguês que volta. Aqui é raro.')),
  ['label', 'm'],
  ch(['Ver mercadorias.', [['ui', 'shop', 'ub_loja'], ['goto', 'm']]],
     ['"Como você sobrevive aqui?"', [say('npc', 'Os bichos do Vazio farejam tristeza. Eu vendo panelas, amig{o|a}. Quem vende panelas não tem tempo de ficar triste.'), ['goto', 'm']]],
     ['"Até a próxima."', [END]]),
];
D.ezren_antes = [
  N('Três capuzes cinzentos cercam uma fogueira. Atrás deles, um rapaz de cabelo vermelho bufa dentro de uma jaula. Sai fumaça do nariz dele.'),
  say('Inquisidor', 'Nem mais um passo. O sangue desse rapaz abriu a cabeça de um dragão. Vale mais do que toda a sua vila.'),
  say('ezren', 'Eu já disse que NÃO vou dormir perto do pó de novo! E a comida de vocês é PÉSSIMA!'),
];
D.ezren_depois = [
  N('O inquisidor cai em cima da própria fogueira, que tem a decência de apagar. No cinto dele há uma chave preta.'),
  ['call', 'ezren_preso'],
];
D.ezren_preso = [
  IF('!flag:camp_vencido', [say('ezren', 'Psiu! Os de capuz estão com a chave. Eu resolveria sozinho, mas esta jaula não queima. Eu tentei. Olhem as minhas sobrancelhas.'), END]),
  ['sfx', 'lever'],
  N('A chave gira. O rapaz sai, se espreguiça e chuta a jaula com toda a força.'),
  say('ezren', 'AI. ...Valeu a pena. Ezren. Prazer. Desculpem o calor, eu fico assim quando estou bravo. Ou com fome. Ou acordado.'),
  say('ezren', 'Eles queimavam um pó preto perto da minha cela, e eu ouvia um dragão gritar dentro da minha cabeça. Usavam o meu sangue para puxar a coleira dele. O senhor Ignaroth. Meu tatara-tatara-alguma-coisa.'),
  IF('flag:ignaroth_purificado', say('ezren', 'Faz um tempo que ele parou de gritar. Agora ele... cantarola? Foi você? Não sei o que dizer. Eu sempre sei o que dizer!')),
  IF('flag:ignaroth_morto', [say('ezren', 'E então, um dia, ficou quieto. Não um quieto bom.'), N('Ele olha para as suas mãos. Você não precisa explicar.'), say('ezren', 'Ele estava sofrendo. Eu sei, eu estava lá dentro. ...Obrigado por não ter deixado durar.')]),
  ['flag', 'ezren_livre'], ['ent', 'ezren_preso', 'hide'], ['ent', 'tc_jaula', 'hide'], ['xp', 800], ['rep', 'aurora', 5],
  ['call', 'ezren_orbe'],
  ch(['"Venha conosco."', [say('ezren', 'Achar os donos desses capuzes e tacar fogo? É o melhor convite que já recebi. É o único, mas é o melhor.'), ['recruit', 'ezren'], ['autosave'], END]],
     ['"Descanse no Bastião. Fica ao norte."', [say('ezren', 'Comida que não foi feita por fanáticos? Estou indo. Se mudar de ideia, me procure na cantina.'), ['autosave'], END]]),
];
D.ezren_orbe = [
  IF(['item:orbe_ezren', '!flag:orbe_visto'], [
    N('O Orbe do Sangue Dracônico esquenta dentro da sua mochila. Ezren para no meio da frase.'),
    say('ezren', 'Esse orbe... Era da minha mãe. Ela dizia que o fogo ali dentro era teimosia pura. Levaram dela na mesma noite em que me levaram.'),
    say('ezren', 'Um dragão guardou isso para mim? Tá. Tá bom. Tem fumaça no meu olho. É da jaula.'),
    say('ezren', 'Fique com ele até eu parar de tremer. Depois me devolva, e eu faço uma coisa muito impressionante.'),
    ['flag', 'orbe_visto'], ['xp', 400]]),
];
D.carta_trincheira = [
  IF('flag:carta_alba', [N('O velho soldado continua de vigia. Alguém devia vir buscá-lo. Talvez, quando isto acabar.'), END]),
  N('Um soldado muito velho, encostado na trincheira como quem cochila. O frio roxo o guardou inteiro. Ele tem um sorriso no canto da boca.'),
  N('Na mão, uma carta dobrada em quatro: "Para a Alba. Se der."'),
  ch(['Levar a carta ao Bastião.', [N('Você tira o papel com cuidado. A mão dele não faz força para segurar.'), ['flag', 'carta_alba'], ['sfx', 'item'], END]],
     ['Deixá-lo descansar.', [END]]),
];
D.devorador_antes = [
  ['sfx', 'dark'], ['shake', 5],
  N('O que parecia uma colina se levanta. Tem bocas demais e nenhuma pressa.'),
  IF('party:nyx', [say('Devorador', 'NYX. SEIS ANOS EMPRESTADOS. VIM BUSCAR. COM JUROS.'), say('nyx', 'Eu devolvi o poder. Todo ele. Você é que não aceita devolução.'), say('Devorador', 'O CONTRATO DIZ: TUDO.'), say('nyx', 'Então leia as letras pequenas. Elas dizem: "venha buscar".')],
    [say('Devorador', 'NÃO É ELA. MAS TEM O CHEIRO DE QUEM CONHECE. ONDE ESTÁ A BRUXA?'), IF('!flag:nyx_fala', N('Você não faz ideia de quem ele está falando. Ele não parece disposto a explicar.'))]),
];
D.devorador_depois = [
  N('O Devorador se dobra sobre si mesmo até caber num ponto e some com um estalo, como um olho que se fecha.'),
  N('Fica no chão um pergaminho negro, com uma assinatura em letra elegante: "Nyx". Ele se rasga ao meio, sozinho.'),
  IF('!q:sq_divida>=0', [['quest', 'start', 'sq_divida'], ['quest', 'adv', 'sq_divida', 1]]),
  IF('party:nyx', say('nyx', 'Então é assim que soa o silêncio. ...Me dê um minuto. E não olhe.')),
  ['autosave'],
];
D.nevoa_cidadela = [
  N('Uma muralha de névoa roxa fecha a boca da Cidadela. Ela sussurra. São os seus pensamentos, um segundo antes de você pensar.'),
  IF('!item:memoria_aurora', [IF('q:mq5>=2', N('Ysolde avisou: os corpos voltam, as pessoas não. Só a luz da Memória da Aurora abre isto.'), N('Você recua. Por um instante esqueceu o próprio nome, e isso basta para entender: assim, não.')), END]),
  IF('q:mq5<=3', [N('A Memória da Aurora esquenta na sua mão, e a névoa recua um passo. Ela vai abrir. Mas Ysolde esperou nove anos por uma resposta. É melhor contar a ela antes.'), END]),
  N('Você ergue a Memória da Aurora. Um rapaz de armadura nova sorri de dentro do cristal, e a névoa, que não esquece ninguém porque nunca conheceu ninguém, não sabe o que fazer com isso.'),
  ['sfx', 'holy'], ['shake', 4], ['flag', 'nevoa_aberta'],
  N('O caminho se abre em silêncio. Do outro lado, uma porta espera, entreaberta.'),
  ['autosave'],
];

// ============================ O ÚLTIMO BASTIÃO ============================
D.ub_chegada = [
  N('O portão range, e vinte e três pessoas param o que estão fazendo. Quase todas têm cabelo branco. Todas têm a mão na arma.'),
  say('guarda_ub', 'Alto! Quem... Esperem. São pessoas? Pessoas DE VERDADE?'),
  say('davi', 'COMANDANTE! VEIO GENTE!'),
  N('Alguém começa a bater palmas, percebe que está sozinho e para. Outro continua de onde ele parou.'),
  IF('party:rowan', say('rowan', 'Cresci ouvindo histórias deste lugar. Nas histórias, ele era maior.')),
  IF('party:dagna', say('dagna', 'Muro bem remendado. Quem fez isso sabia o que fazia e não tinha com o que fazer.')),
  IF('party:pip', say('pip', 'Contei as pessoas e contei os buracos no muro. Os buracos estão ganhando.')),
  ['flag', 'ub_chegada'], ['lore', 'bastiao'], ['autosave'],
];
D.ysolde = [
  IF('qdone:mq5', 'fim'),
  IF('q:mq5>=4', 'pronta'),
  IF(['q:mq5==3', 'item:memoria_aurora'], 'verdade'),
  IF('q:mq5==2', [say('ysolde', 'O Santuário Afundado fica a leste do Bastião: siga a estrada de pedra até o arco. A Ordem o construiu para guardar uma lembrança, e depois mandou todo mundo esquecer.'), END]),
  // primeira conversa
  N('Uma mulher de cabelo branco está debruçada sobre um mapa. A armadura dela já foi dourada; hoje é mais remendo do que ouro.'),
  say('ysolde', 'Vinte e três.'),
  N('Ela não ergue os olhos.'),
  say('ysolde', 'Somos vinte e três. O mais novo tem dezessete anos. O segundo mais novo tem cinquenta e oito. Se vocês são o reforço, são a melhor notícia em nove anos.'),
  IF('item:carta_lyra', [N('Você entrega a carta da princesa. Ela lê uma vez, depressa, e outra vez, devagar.'), ['take', 'carta_lyra'], say('ysolde', '"Mandei a pessoa em quem mais confio, porque exército eu não tenho." Hm. Escreve igual ao avô. Ele também só mandava notícia quando já era tarde.')]),
  IF('party:rowan', [say('rowan', 'Comandante. Capitã Rowan, da Guarda Real. Peço desculpas em nome da Coroa. Os seus corvos chegaram. Alguém os escondia.'), say('ysolde', 'Vinte anos de corvos. Eu achava que voavam mal.')]),
  IF('party:isolde', say('isolde', 'Ysolde e Isolde. Isso vai dar problema.')),
  say('ysolde', 'Morvain passou por aqui há três noites, com a Coroa-Chave debaixo do braço e a calma de quem vai à padaria. Kael abriu a névoa para ele.'),
  ['label', 'm'],
  ch(['"Quem é Kael, de verdade?"', [
       say('ysolde', 'O melhor de nós. Há nove anos, uma voz começou a pedir socorro dentro da Cidadela. Ele levou cento e doze para ajudar. Voltou um.'),
       say('ysolde', 'Voltou dizendo que a voz era de um homem, não de um monstro. Que precisávamos soltá-lo. Nós o chamamos de louco e tiramos o retrato dele da parede.'),
       say('ysolde', 'A cama dele continua arrumada. Não me pergunte por quê.'), ['goto', 'm']]],
     ['"O que é o Rei do Vazio?"', [
       say('ysolde', 'Um monstro com uma coroa. O juramento diz: "Vigie a porta. Não pergunte quem está atrás dela." Jurei com dezesseis anos. Achei que fosse poesia.'), ['goto', 'm']]],
     ['"Como entramos na Cidadela?"', []]),
  say('ysolde', 'Não entram. A névoa apaga quem a atravessa. Os corpos voltam. As pessoas, não.'),
  say('ysolde', 'Só uma coisa a abre: a Memória da Aurora. A Ordem a trancou no Santuário Afundado, a leste daqui, com um aviso na porta: "Ninguém deve lembrar."'),
  say('ysolde', 'Eu nunca desobedeci a uma ordem na vida. Estou com setenta e um anos. Parece uma boa idade para começar. Tragam a Memória.'),
  ['quest', 'adv', 'mq5', 2], ['autosave'], END,

  ['label', 'verdade'],
  N('Você põe a Memória da Aurora sobre o mapa. A luz sobe pelas paredes, e a sala inteira vê: um rapaz de armadura nova entrega a espada, a coroa e o próprio nome. Depois, deita.'),
  N('Ninguém diz nada por muito tempo. Um dos velhos tira o elmo.'),
  say('ysolde', 'Quinhentos anos vigiando a porta. E ninguém nos contou que havia alguém batendo do lado de dentro.'),
  say('ysolde', 'Kael ouviu. Nós dissemos que ele estava louco. Fui eu que assinei o papel.'),
  ch(['"Vocês não sabiam."', [say('ysolde', 'Não. Mas estava escrito "não pergunte", e nós achamos bonito. Devíamos ter achado estranho.')]],
     ['"Deviam ter escutado o Kael."', [say('ysolde', 'Sim.'), N('Ela não se defende. É pior do que se tivesse se defendido.'), ['rep', 'aurora', -3]]],
     ['"Ainda dá tempo."', [say('ysolde', 'Com quinhentos anos de atraso. Bom. Já esperamos tanto que chegar atrasado virou tradição.'), ['rep', 'aurora', 3]]]),
  say('ysolde', 'Então é isto: Morvain quer abrir a porta. Kael quer que o prisioneiro morra. E você quer tirá-lo de lá. Dos três, só você perguntou o que ELE quer.'),
  IF('party:elina', say('elina', 'Ele quer que alguém responda. Eu sonho com isso desde pequena. Achei que era a Aurora. Era ele.')),
  say('ysolde', 'Tenho vinte e três soldados. Os joelhos não prestam, mas os braços ainda sabem o caminho. Diga: marchamos com você ou seguramos o muro?'),
  ch(['"Marchem conosco."', 'marcha'],
     ['"Fiquem. Se falharmos, alguém precisa segurar o muro."', 'fica'],
     ['"O que muda?"', [say('ysolde', 'Se formos, abrimos o caminho até a galeria, e vocês chegam inteiros a Kael. Nem todos nós vamos voltar, e todos aqui sabem disso.'), say('ysolde', 'Se ficarmos, vocês entram sozinhos, com tudo o que temos no armário. E, se der errado, ainda haverá um muro entre o Vazio e o resto do mundo.'),
       ch(['"Marchem conosco."', 'marcha'], ['"Fiquem."', 'fica'])]]),
  ['label', 'marcha'],
  N('Silêncio. Depois, vinte e três cadeiras arrastam ao mesmo tempo.'),
  say('tome', 'Até que enfim! Eu tinha ensaiado um discurso para o caso de ninguém nunca pedir.'),
  say('ysolde', 'Davi fica. É uma ordem, e ele vai odiar. Nós vamos na frente e seguramos a entrada da Cidadela. Dali para dentro, é com vocês.'),
  ['flag', 'bastiao_marcha'], ['rep', 'aurora', 10], ['goto', 'parte'],
  ['label', 'fica'],
  say('ysolde', 'É a ordem certa. Eu odeio ordens certas.'),
  say('ysolde', 'Então levem o que temos. Estávamos guardando para o fim do mundo. Parece que é quinta-feira que vem.'),
  ['give', 'pocao_suprema', 4], ['give', 'eter_maior', 3], ['give', 'fenix', 2], ['give', 'elixir', 2], ['loot', 17, 'epico'],
  ['flag', 'bastiao_fica'], ['rep', 'aurora', 5],
  ['label', 'parte'],
  say('ysolde', 'A Cidadela fica atrás de nós, ao norte. Contornem a muralha e levem a Memória até a névoa. E, se encontrarem Kael...'),
  N('Ela procura a frase por um tempo, não acha e volta a olhar para o mapa.'),
  ['quest', 'adv', 'mq5', 4], ['autosave'], END,

  ['label', 'pronta'],
  IF('flag:kael_redimido', [say('ysolde', 'Ele está vivo? E... inteiro? Diga a ele que a cama continua arrumada. Não. Não diga. Eu mesma digo.'), END]),
  IF('flag:kael_morto', [say('ysolde', 'Então ele descansou. Vou pôr o retrato de volta na parede. Ninguém vai mandar tirar de novo.'), END]),
  say('ysolde', 'Contornem a muralha e sigam para o norte. A Memória abre a névoa. Nós seguramos o muro. É a única coisa que sabemos fazer, e fazemos muito bem.'), END,

  ['label', 'fim'],
  IF('!flag:ysolde_fim', [
    ['flag', 'ysolde_fim'],
    N('A comandante está na janela, com uma caneca esquecida na mão. Do lado de fora, o céu é azul. Um azul meio sem prática.'),
    IF('flag:bastiao_marcha', say('ysolde', 'Vinte e dois foram. Vinte e um voltaram. O Cabo Leôncio segurou a escada até o fim. Disse que não podia sair no meio de uma partida.'),
      IF('flag:velhos_subiram', say('ysolde', 'Você mandou ficar no muro. Nós ficamos, até o céu rachar. Aí o Bento largou a colher e saiu andando para o norte. Ninguém quis ficar para trás de um cozinheiro.'), say('ysolde', 'Ficamos no muro a noite inteira, olhando para o norte. Quando o céu clareou, ninguém gritou. Só nos sentamos no chão, todos juntos. Os joelhos agradeceram.'))),
    IF('flag:kael_redimido', say('ysolde', 'Kael dormiu catorze horas. Na cama dele. Depois acordou, pediu desculpas ao cozinheiro por ter perdido nove anos de jantares, e o cozinheiro chorou na sopa.')),
    IF('flag:kael_morto', say('ysolde', 'O retrato de Kael voltou para a parede. Embaixo, escrevi: "Ele ouviu primeiro."')),
    say('ysolde', 'Mudei o juramento da Ordem. Era: "Não pergunte quem está atrás da porta." Agora é só: "Pergunte."'),
    ['rep', 'aurora', 15], ['loot', 18, 'epico'], ['autosave'], END]),
  say('ysolde', 'Vou ficar por aqui. Alguém precisa ensinar o Davi a não fazer nada. Depois de cinquenta e cinco anos, descobri que sou muito boa nisso.'), END,
];
D.livro_ordem = [
  N('O Livro da Ordem da Aurora. Capítulo um, linha um: "Vigie a porta." Linha dois: "Não pergunte quem está atrás dela."'),
  N('Na margem, uma letra muito antiga e apressada: "Perdoe-nos, A." Alguém tentou apagar. Alguém mais, depois, reforçou com tinta nova.'),
  IF('!flag:leu_livro', [['flag', 'leu_livro'], ['xp', 200], ['lore', 'aurora']]),
];
D.cama_kael = [
  N('Dez camas vazias, cobertas de pó. Uma, não: o lençol está esticado, o travesseiro está fofo e há um par de meias dobradas em cima.'),
  N('Gravado na cabeceira: "K. — não mexer."'),
  IF('!flag:viu_cama', [['flag', 'viu_cama'], ['xp', 150]]),
];
D.muro_nomes = [
  N('Duas estátuas de cavaleiros seguram uma laje. Nela, cento e doze nomes, escritos à mão. A tinta foi retocada muitas vezes.'),
  IF('flag:kael_morto', N('Embaixo do último, com tinta fresca, há um centésimo décimo terceiro: "Kael. Ele ouviu primeiro."')),
  IF(['qdone:mq5', 'flag:bastiao_marcha'], N('E, no fim de tudo: "Leôncio. A partida continua."')),
  IF('qdone:mq5', N('No alto, onde antes só se lia "A Ordem da Aurora", alguém gravou um nome bem grande: AURELION.')),
];
D.guarda_ub = [
  IF('qdone:mq5', [say('npc', 'Fiz o turno da noite ontem. Vi estrelas. Eu tinha esquecido quantas eram. São muitas! Alguém devia ter avisado.'), END]),
  IF('flag:bastiao_marcha', [say('npc', 'Fiquei com o muro. Alguém tinha de ficar. Tragam todo mundo de volta, ouviram? Todo mundo.'), END]),
  IF('flag:nevoa_aberta', [say('npc', 'A névoa do norte se abriu. Eu vi. Trinta anos olhando para ela, e hoje, quando pisquei, ela piscou antes.'), END]),
  say('npc', 'Quando a muralha range, é o vento. Quando ela NÃO range, aí sim é problema.'),
];
D.davi = [
  IF('qdone:mq5', [say('davi', 'A comandante disse que eu posso ir para casa. Aí percebi que não quero. Vou plantar uma árvore aqui. Uma que cresça para cima!'), END]),
  IF('flag:bastiao_marcha', [say('davi', 'Todo mundo foi, e eu fiquei. "Alguém tem de regar a horta, Davi." Eu reguei a horta. Reguei sete vezes. Os nabos estão nadando.'), END]),
  say('davi', 'Sou o Davi! Sou o reforço! Cheguei na primavera. Me deram um elmo, uma lança e o quarto de trinta pessoas.'),
  ch(['"Por que veio para cá?"', [say('davi', 'Minha avó serviu aqui. Ela contava que no Bastião a gente via o fim do mundo todo dia e tomava sopa assim mesmo. Achei a coisa mais corajosa que já ouvi.'), END]],
     ['"Está com medo?"', [say('davi', 'Muito. Mas o Cabo Tomé diz que medo é bom: é o corpo avisando que tem planos para amanhã.'), END]],
     ['"Bom trabalho, reforço."', [say('davi', 'OBRIGAD... quer dizer. Obrigado. Tranquilo. Normal.'), END]]),
];
D.tome = [
  IF('qdone:mq5', [IF('flag:bastiao_marcha', [N('O velho cabo está sentado diante de um tabuleiro de dominó. A cadeira da frente está vazia, e a caneca em cima dela está cheia.'), say('tome', 'É a vez do Leôncio. Ele está pensando. Não tenho pressa.')], say('tome', 'Perdi! Doze anos de partida, e eu PERDI! Foi a melhor derrota da minha vida. Já pedi revanche.')), END]),
  IF('flag:tome_sabe', [say('tome', 'Já escrevi três cartas para a Lúcia. A primeira tinha seis páginas. A última diz só: "Posso ir aí?" Acho que é a melhor.'), END]),
  N('Dois velhos soldados jogam dominó. A partida está coberta por uma fina camada de poeira.'),
  say('tome', 'Cabo Tomé. Aquele ali é o Leôncio. É a vez dele. Ele está pensando desde terça.'),
  ch(['"Há quanto tempo o senhor está aqui?"', [
       say('tome', 'Vim por um inverno. Isso foi há vinte e sete invernos. Deixei mulher e uma menina em Pedra Clara. No começo eu escrevia. Depois os corvos pararam de voltar, e eu fui perdendo o jeito.'),
       ch(['"O nome da sua mulher era Ana?"', 'ana', 'qdone:sq_anel'],
          ['"Pedra Clara? Eu venho de lá."', [say('tome', 'É mesmo? Então conhece a... Não. Não me conte. Se eu souber, vou querer ir. E se eu for, o muro fica com vinte e dois.'), END], '!qdone:sq_anel'],
          ['"Ainda dá tempo de escrever."', [say('tome', 'Talvez. Depois desta partida.'), END]])]],
     ['"Não vou atrapalhar o jogo."', [say('tome', 'Obrigado. O momento é tenso.'), END]]),
  ['label', 'ana'],
  N('A pedra de dominó escapa da mão dele e cai em pé. Ninguém na mesa comenta.'),
  say('tome', 'Quem... Quem contou esse nome para você?'),
  N('Você conta tudo: a casa perto da capela, a filha chamada Lúcia, o neto que some atrás de cogumelos brilhantes. E o inverno passado. E o anel, com os dois nomes gravados.'),
  say('tome', 'Ela guardou o anel.'),
  N('Ele fica olhando para as peças por muito tempo. Leôncio, sem dizer nada, passa a vez pela primeira vez em doze anos.'),
  say('tome', 'Vinte e sete anos achando que eu já não existia lá. ...Será que é tarde para aparecer?'),
  ch(['"O Téo ia adorar ter um avô."', [say('tome', 'Um neto. Téo. É um nome bom. Dá para gritar da janela.')]], ['"Só há um jeito de saber."', [say('tome', 'Hm. Isso é o que o Leôncio diz antes de fazer uma jogada péssima. Mas ele tem razão uma vez a cada dez.')]]),
  ['flag', 'tome_sabe'], ['xp', 600], ['rep', 'pedra', 5], ['autosave'],
];
D.leoncio = [
  IF('qdone:mq5', [say('leoncio', 'Ganhei. Doze anos, trezentas e nove rodadas, e eu ganhei. O segredo? A peça certa estava na minha bota desde o começo.'), END]),
  say('leoncio', 'Não me apressem. Dominó é um jogo de paciência. A próxima peça é decisiva. Todas são.'),
];
D.iris = [
  IF('qdone:mq5', say('iris', 'O último livro de contratos do Bastião vai acabar com uma frase bonita: "Serviço concluído." Esperei quarenta anos para escrever isso.'), say('iris', 'Guilda dos Aventureiros, filial do fim do mundo. Aqui o contrato vem com cláusula de adeus. Brincadeira. Quase.')),
  ['label', 'm'],
  ch(['Ver o quadro de contratos.', [['ui', 'guild', { town: 'ultimo_bastiao' }], ['goto', 'm']]],
     ['"Ainda chegam aventureiros até aqui?"', [say('iris', 'Vocês são os primeiros em sete anos. O anterior olhou para o céu, disse "não" e voltou. Até hoje acho que foi o mais sensato.'), ['goto', 'm']]],
     ['"Até logo."', [END]]),
];
D.caim = [
  say('caim', 'Caim, mestre de armas. Já treinei quatrocentos. Se você errar o pé, eu ouço daqui.'),
  ['label', 'm'],
  ch(['"Quero redistribuir pontos."', [['ui', 'trainer'], ['goto', 'm']]],
     ['"Alguma dica contra os bichos do Vazio?"', [say('caim', 'Luz. Eles odeiam luz. Fogo também serve. E batam nos olhos que voam antes que eles batam em vocês: olho não defende.'), ['goto', 'm']]],
     ['"E contra o Rei?"', [say('caim', 'Ele suga vida e apaga feitiços. Não gastem as melhores proteções cedo. E tragam alguém que cure. Já enterrei muita gente que achava que não precisava.'), say('caim', 'E olhem a fila de turnos, no alto da tela da batalha. Os maiorais daqui aparecem nela duas vezes. Quem vê o segundo golpe chegando se defende a tempo.'), ['goto', 'm']]],
     ['"Obrigad{o|a}, mestre."', [say('caim', 'Endireite as costas.'), END]]),
];
D.odelia = [
  IF('q:sq_almas==1', [
    N('Irmã Odelia está de olhos fechados. Ela sorri antes de você falar.'),
    say('odelia', 'Eu ouvi. Seis vozes a menos lá fora. Uma delas agradeceu cantando, e desafinou. Aposto que era a Berenice.'),
    say('odelia', 'Enterrei todos eles sem ter o que pôr no caixão. Hoje, finalmente, posso acender as velas certas.'),
    ['quest', 'done', 'sq_almas'], ['autosave'], END]),
  IF('qdone:mq5', say('odelia', 'Hoje rezei ao ar livre. Choveu em cima de mim. Fiquei encharcada e muito, muito feliz.'), say('odelia', 'Entrem, entrem. Deixem as armas onde quiserem. Deus sabe que eu deixo a minha ao lado do altar.')),
  ['label', 'm'],
  ch(['Pedir cura para o grupo.', [['heal'], ['sfx', 'heal'], say('odelia', 'Pronto. Pele nova. Tentem ficar com esta.'), ['goto', 'm']]],
     ['"A senhora parece cansada."', 'almas', ['!q:sq_almas>=0']],
     ['"E as almas lá fora?"', [say('odelia', 'Continuam presas. Espectros, sombras famintas: por baixo da fome, são soldados. Batam com carinho.'), ['goto', 'm']], 'q:sq_almas==0'],
     ['"O que a senhora acha do Rei do Vazio?"', [IF('q:mq5>=4', say('odelia', 'Acho que passei a vida rezando CONTRA alguém por quem eu devia ter rezado. Estou tentando pôr as orações em dia.'), say('odelia', 'Acho que ninguém nasce rei de nada. Alguém pôs a coroa nele.')), ['goto', 'm']]],
     ['"Até logo, irmã."', [END]]),
  ['label', 'almas'],
  say('odelia', 'Durmo mal. Eles chamam à noite, do lado de fora do muro. Os nossos. Os que morreram aqui e não conseguiram ir embora.'),
  say('odelia', 'O Vazio não deixa ninguém terminar. Vira tudo espectro, sombra, fome. Se vocês os derrubarem, eles soltam. Seis já me deixariam dormir.'),
  ch(['"Vamos soltá-los."', [['quest', 'start', 'sq_almas'], say('odelia', 'Obrigada. E, se algum deles cantar, deixem terminar o verso.'), END]],
     ['"Agora não posso."', [say('odelia', 'Eu entendo. Eles têm tempo. É justamente esse o problema.'), END]]),
];
D.medica_ub = [
  IF('flag:bastiao_marcha', IF('!qdone:mq5', [say('npc', 'Zita, médica de campo. Sente aí. Não, não discuta, SENTE.'), ['heal'], ['sfx', 'heal'], N('Em um minuto você tem três ataduras, uma bronca e uma bala de mel.'), say('npc', 'Pode ir. Volte se sangrar. Não volte se for só susto.'), END])),
  IF('qdone:mq5', [say('npc', 'Ninguém se feriu hoje. Nem ontem. Estou tão sem serviço que enfaixei uma cadeira.'), END]),
  say('npc', 'Zita, médica de campo. Costuro gente e meia. Digo: gente e meias. Enfim, costuro.'),
];
D.bento = [
  IF('qdone:mq5', say('bento', 'Chegou uma carroça do sul! Com CENOURAS! Eu tinha esquecido que comida podia ser laranja!'), say('bento', 'Cantina do Nabo Fiel! Hoje tem sopa de nabo. Ontem foi nabo assado. Amanhã é surpresa. A surpresa é nabo.')),
  ['label', 'm'],
  ch(['Descansar ou salvar (60 de ouro).', [['ui', 'inn', 60], ['goto', 'm']]],
     ['"Só nasce nabo aqui?"', [say('bento', 'O Vazio tentou acabar com a horta nove vezes. O nabo voltou nas nove. Respeite o nabo.'), ['goto', 'm']]],
     ['"Algum boato?"', [
       IF(['!comp:ezren', '!flag:ezren_livre'], say('bento', 'Os vigias viram fumaça a oeste, num acampamento dos encapuzados. E ouviram alguém reclamando da comida. Aos berros. Simpatizei.')),
       IF('!comp:nyx', say('bento', 'Na torre mora uma moça que já foi da Mão Cinzenta. Ela se entregou sozinha, e ninguém teve coragem de trancar a porta. Levo sopa todo dia. Ela lava a tigela.')),
       IF('!flag:devorador_morto', say('bento', 'Tem uma colina a nordeste que não estava lá no mês passado. Não subam nela.')),
       IF('!flag:tome_sabe', say('bento', 'O Tomé e o Leôncio jogam a mesma partida de dominó há doze anos. Apostaram um queijo. O queijo já criou outro queijo.')),
       ['goto', 'm']]],
     ['"Bom apetite."', [END]]),
];
D.veterana_ub = [
  IF(['flag:carta_alba', '!flag:carta_entregue'], [
    N('Você põe a carta em cima da mesa. A sargento não pergunta de quem é. Ela conhece a dobra.'),
    N('"Alba: você tinha razão sobre o atalho. Você sempre tem razão, é insuportável. Guarde um lugar na mesa. Nuno."'),
    say('npc', 'Nove anos eu ponho um prato a mais. O Bento acha que eu não sei contar.'),
    N('Ela dobra o papel do mesmo jeito, pelas mesmas marcas, e guarda dentro do elmo.'),
    say('npc', 'Ele estava sorrindo? ...Claro que estava. Idiota. Tome, isto era dele. Combina com quem volta.'),
    ['flag', 'carta_entregue'], ['xp', 900], ['loot', 17, 'raro'], ['rep', 'aurora', 5], ['autosave'], END]),
  IF('flag:carta_entregue', [say('npc', 'Hoje pus o prato e contei uma piada para ele. Ele não riu. Também não ria quando estava vivo. Está tudo certo.'), END]),
  IF('qdone:mq5', [say('npc', 'Dizem que o caminho do norte está limpo. Acho que vou andar até a trincheira velha. Sozinha, mas com sanduíche para dois.'), END]),
  say('npc', 'Sargento Alba. Esse prato aí tem dono, não encoste. O meu Nuno saiu em patrulha e está atrasado.'),
  ch(['"Atrasado quanto?"', [say('npc', 'Nove anos. Ele nunca foi pontual.'), N('Ela diz isso com a voz de quem já decidiu não chorar, muitas vezes seguidas.'), END]], ['"Bom jantar, sargento."', [END]]),
];
D.gaspar = [
  IF('qdone:mq5', say('gaspar', 'Pela primeira vez em trinta anos, tenho mais prateleiras do que inventário de emergência. Estou pensando em vender... flores? É assim que se faz?'), say('gaspar', 'Intendência do Bastião. Tudo contado, tudo anotado. Temos catorze velas, seis cobertores e zero motivos para otimismo. E poções, isso temos.')),
  ['label', 'm'],
  ch(['Ver mercadorias.', [['ui', 'shop', 'ub_loja'], ['goto', 'm']]],
     ['"De onde vêm as mercadorias?"', [say('gaspar', 'De quem passa. Quem passa costuma deixar coisas. Às vezes de propósito.'), ['goto', 'm']]],
     ['"Até logo."', [say('gaspar', 'Anotado.'), END]]),
];
D.tereza = [
  IF('item:minerio_ferro>=3', say('tereza', 'Esse barulho na sua mochila é minério? Faz um ano que eu derreto panela para fazer espada. O Bento anda desconfiado.'), say('tereza', 'Tereza. Ferreira. Metade deste muro fui eu que fiz, e a outra metade fui eu que remendei.')),
  ['label', 'm'],
  ch(['Ver armas e armaduras.', [['ui', 'shop', 'ub_forja'], ['goto', 'm']]],
     ['Aprimorar equipamento.', [['ui', 'shop', { id: 'ub_forja', tab: 'up' }], ['goto', 'm']]],
     ['"Você fez a armadura da comandante?"', [say('tereza', 'Remendei setenta e quatro vezes. Do ouro original só sobrou o cotovelo esquerdo. Ela diz que é o que mantém o resto unido.'), ['goto', 'm']]],
     ['"Até logo."', [END]]),
];
D.nyx = [
  IF('flag:nyx_fala', 'volta'),
  N('A porta da torre está aberta. Não há tranca do lado de fora. Do lado de dentro há um bilhete: "Presa por vontade própria. Bata antes."'),
  say('nyx', 'Você não bateu.'),
  say('nyx', 'Nyx. Servi a Mão Cinzenta por seis anos. A comandante não confia em mim, e tem toda a razão. Os velhos me trazem sopa mesmo assim. É humilhante. A sopa é horrível. Eu tomo tudo.'),
  ['flag', 'nyx_fala'],
  ['label', 'volta'],
  IF('q:sq_divida==1', ['call', 'nyx_paga']),
  IF('qdone:mq5', say('nyx', 'O céu está azul, e ninguém me mandou embora. Continuo esperando a pegadinha.')),
  ['label', 'm'],
  ch(['"Por que saiu da Mão Cinzenta?"', [
       say('nyx', 'Prometeram paz. Eu queria tanto um pouco de silêncio que não perguntei de que tipo. Um dia me mandaram buscar um rapaz de cabelo vermelho para pôr numa jaula. Fui, e voltei sem ele. E sem o capuz.'),
       IF('flag:ezren_livre', say('nyx', 'Soube que o pegaram depois. E que você o soltou. ...Obrigada. Não conte a ele que fui eu. Ainda não.')), ['goto', 'm']]],
     ['"Que dívida é essa de que falam?"', [
       say('nyx', 'Fiz um pacto com uma coisa do Vazio. Depois desfiz. Ela não aceita devoluções, então mandou um Devorador. Está lá fora, a nordeste, fingindo que é uma colina.'),
       IF('!q:sq_divida>=0', [['quest', 'start', 'sq_divida'], say('nyx', 'Não estou pedindo ajuda. Estou... mencionando.')]), ['goto', 'm']], '!q:sq_divida>=0'],
     ['"Venha conosco."', 'convite', '!comp:nyx'],
     ['"Até logo."', [say('nyx', 'Da próxima vez, bata.'), END]]),
  ['label', 'convite'],
  say('nyx', 'Você entendeu a parte dos seis anos? Do capuz? Das coisas que eu fiz?'),
  ch(['"Entendi. Venha mesmo assim."', [
       N('Ela abre a boca para dar uma resposta afiada e não encontra nenhuma. Olha para o bilhete na porta, arranca-o e o guarda no bolso.'),
       say('nyx', 'Se eu começar a ouvir vozes, me bata. Se eu começar a ser gentil, bata mais forte.'), ['recruit', 'nyx'], ['ent', 'nyx', 'hide'], IF('party:elina', ['aff', 'elina', 1]), ['autosave'], END]],
     ['"Pensando bem..."', [say('nyx', 'Sábi{o|a}. A sopa e eu continuamos aqui.'), END]]),
];
D.nyx_paga = [
  N('Você entrega a ela as duas metades do pergaminho negro. Nyx as segura como quem segura um passarinho morto, sem saber o que fazer com as mãos.'),
  say('nyx', 'Acabou? Assim? Passei anos treinando para morrer disso.'),
  say('nyx', 'Agora vou ter de aprender a fazer outra coisa. Conversar, talvez. Um horror.'),
  ['quest', 'done', 'sq_divida'], IF('comp:nyx', ['aff', 'nyx', 3]), ['autosave'],
];
D.ezren = [
  IF('qdone:mq5', say('ezren', 'O mundo não acabou! E o nabo também não! Quarta tigela!'), say('ezren', 'Três tigelas de sopa! Eu não sabia que nabo podia ser bom. Passei muito tempo comendo o que fanático cozinha.')),
  ['call', 'ezren_orbe'],
  ch(['"Venha conosco."', [say('ezren', 'Já estava na hora! Eu estou quente desde ontem. A cozinha está usando a minha cadeira como fogão.'), ['recruit', 'ezren'], ['ent', 'ub_ezren', 'hide'], ['autosave'], END]],
     ['"Termine a sopa."', [say('ezren', 'Com prazer. Me chame se for para queimar alguma coisa.'), END]]),
];
D.kael_livre = [
  N('Kael está de joelhos diante da laje, com um pincel fino e um pote de tinta dourada.'),
  say('kael_npc', 'A tinta antiga foi feita às pressas. Estou escrevendo os nomes de novo. Um por dia. Com calma. Vou terminar no verão.'),
  ch(['"Você dorme agora?"', [say('kael_npc', 'Durmo. Mal, mas durmo. O silêncio é barulhento no começo. A Ysolde disse que passa. Ela mente muito mal.'), END]],
     ['"E depois do último nome?"', [say('kael_npc', 'Depois eu vou a cada casa. Cento e doze portas. Vou bater, e vou contar uma coisa boa de cada um. É pouco. Mas é o que eu tenho.'), END]],
     ['"Bom trabalho, Kael."', [say('kael_npc', 'Obrigado, {heroi}. Por ter perguntado.'), END]]),
];
D.kael_guardiao = [
  say('kael_npc', 'Já é domingo? Ótimo! Puxe uma pedra e sente. Não é confortável, mas a vista é a melhor do mundo. Ela fica fora dele.'),
  ch(['"Como está o peso?"', [say('kael_npc', 'Cabe. É frio, e à noite ele sussurra. Mas agora eu respondo. Contei a ele a história da Berenice. Acho que ele gostou.'), END]],
     ['"Sente falta de alguma coisa?"', [say('kael_npc', 'De pão quente. A Ysolde trouxe no domingo passado. Chegou frio. Eu disse que estava perfeito.'), END]],
     ['"Até domingo que vem."', [say('kael_npc', 'Vou estar aqui. Desta vez, porque eu quis.'), END]]),
];

// ============================ SANTUÁRIO AFUNDADO ============================
D.sa_chegada = [
  N('A água parou no meio da sala há quinhentos anos e nunca mais se mexeu. Não há ondas. Não há eco.'),
  N('No alto do arco, letras douradas: "Aqui guardamos o que não suportamos lembrar."'),
  IF('party:shen', say('shen', 'Eu conheço o dono destes passos.')),
  IF('party:elina', say('elina', 'É aqui. É a mesma luz dos meus sonhos. Está triste, mas... está contente porque alguém veio.')),
  IF('party:isolde', say('isolde', 'Lembranças em suspensão luminosa! Cristalografia da memória! Eu li sobre isso! ...Desculpem. Silêncio respeitoso. Entendi.')),
  ['flag', 'sa_chegada'], ['autosave'],
];
D.fantasma_mudo = [N('A lembrança não vê você.')];
D.lembranca1 = [
  IF('flag:sa_m1', [N('A lembrança ainda brilha, fraca. Um mestre, um aluno e uma palavra que faltou.'), END]),
  N('Você toca a luz. O mofo some das paredes, e a sala cheira a chá.'),
  ['sfx', 'holy'], ...mostra('sa_m1a', 'sa_m1b'), ['music', 'title'],
  say('shen_j', 'Você não me disse o que vai fazer.'),
  say('aurelion_j', 'Disse que ia descer a montanha.'),
  say('shen_j', 'Isso é o que os seus pés vão fazer.'),
  N('O rapaz desafivela a espada e a põe no chão, com cuidado, entre os dois.'),
  say('aurelion_j', 'Guarde para mim, mestre. O que está lá embaixo não se corta.'),
  say('shen_j', 'Volte.'),
  say('aurelion_j', '...O senhor nunca mentiu para mim. Então não vou responder.'),
  N('O velho abre a boca. A frase certa está ali, na ponta da língua. Ele não a diz.'),
  ...some('sa_m1a', 'sa_m1b'), ['music', 'masmorra'],
  IF('party:shen', [N('Mestre Shen está imóvel. A neve que nunca caía sobre ele, agora, cai.'), say('shen', '"Eu vou junto." Quatro palavras... não, três. Quinhentos anos, e eu ainda conto errado.'), ['aff', 'shen', 2]]),
  N('A primeira coisa que ele deixou para trás: a espada.'),
  ['flag', 'sa_m1'], ['xp', 700], ['autosave'],
];
D.lembranca2 = [
  IF('flag:sa_m2', [N('A mesa redonda está vazia. Oito cadeiras. Uma delas nunca mais foi usada.'), END]),
  N('Você toca a luz. Velas se acendem sozinhas em volta de uma mesa redonda, com sete canecas e uma coroa.'),
  ['sfx', 'holy'], ...mostra('sa_m2a', 'sa_m2b', 'sa_m2c'), ['music', 'title'],
  say('cavaleiro_a', 'Sete pedras, sete guardiões. Está decidido. Só falta quem fique do lado de dentro.'),
  say('cavaleira_a', 'Vamos sortear. É o justo.'),
  say('aurelion_j', 'Não precisa.'),
  say('cavaleira_a', 'Aurelion...'),
  say('aurelion_j', 'O povo mandou fazer uma coroa para mim. Olhem que coisa feia! Façam dela a chave da porta. Ninguém desconfia de um enfeite.'),
  say('cavaleiro_a', 'E se um dia você quiser sair?'),
  say('aurelion_j', 'Então não deixem.'),
  N('Ninguém responde. Um deles começa a chorar e finge que é tosse. Ele ri, para ajudar.'),
  ...some('sa_m2a', 'sa_m2b', 'sa_m2c'), ['music', 'masmorra'],
  IF('party:rowan', say('rowan', 'A Coroa-Chave. Ficou quinhentos anos no cofre do rei com uma etiqueta: "enfeite, sem valor".')),
  N('A segunda coisa que ele deixou para trás: a coroa.'),
  ['flag', 'sa_m2'], ['xp', 700], ['autosave'],
];
D.lembranca3 = [
  IF('flag:sa_m3', [N('Uma laje vazia, do tamanho de uma pessoa. A luz da lua ainda sabe onde bater.'), END]),
  N('Você toca a luz. O teto fica transparente, e uma lua enorme aparece por uma fresta.'),
  ['sfx', 'holy'], ...mostra('sa_m3a', 'sa_m3b'), ['music', 'title'],
  say('aurelion_j', 'Dá para ver a lua daqui. Vou olhar para ela até o fim. É a última coisa que eu quero largar... quer dizer, quase a última.'),
  say('cavaleira_a', 'O que eu digo a quem perguntar por você?'),
  say('aurelion_j', 'Que não tem ninguém aqui. Risquem o meu nome da porta. De todos os lugares.'),
  say('cavaleira_a', 'Por quê?'),
  say('aurelion_j', 'Porque, se alguém me chamar, eu vou querer responder.'),
  say('cavaleira_a', 'Está com medo?'),
  say('aurelion_j', 'Muito. Não conte aos outros.'),
  N('A fresta se fecha devagar, e a lua vai embora do rosto dele. Só então ela escreve o nome dele num papel, dobra e guarda. Nunca mostrou a ninguém.'),
  ...some('sa_m3a', 'sa_m3b'), ['music', 'masmorra'],
  IF('party:elina', say('elina', 'Ele não pediu para morrer. Ele pediu para não ser chamado, porque... porque ele ainda quer voltar.')),
  N('Primeiro, a lua. E, por último de tudo, o nome.'),
  ['flag', 'sa_m3'], ['xp', 900], ['autosave'],
];
// as quatro runas, na ordem em que ele largou as coisas: espada, coroa, lua, nome
{
  const ORDEM = ['espada', 'coroa', 'lua', 'nome'];
  const DIZ = { espada: 'Uma runa em forma de espada.', coroa: 'Uma runa com três pontas, como uma coroa.', lua: 'Uma runa redonda, com um ponto de luz no meio.', nome: 'Uma runa que parece uma assinatura.' };
  ORDEM.forEach((k, i) => {
    D['runa_' + k] = [
      IF('flag:sa_porta', [N('A runa está acesa. Não precisa de mais nada.'), END]),
      IF('flag:sa_rt_' + k, [N('A runa já está acesa e quente ao toque.'), END]),
      N(DIZ[k]),
      ch(['Tocar a runa.', [
        IF(ORDEM.slice(0, i).map((q) => 'flag:sa_rt_' + q), [
          ['flag', 'sa_rt_' + k], ['sfx', 'holy'],
          i < 3 ? N(['A runa se acende. Em algum lugar, uma espada é posta no chão.', 'A runa se acende. Em algum lugar, alguém ri de uma coroa feia.', 'A runa se acende. Por um instante, há luar no teto.'][i])
            : ['call', 'runas_abrem'],
        ], [
          ...ORDEM.map((q) => ['unflag', 'sa_rt_' + q]), ['sfx', 'dark'], fere('3d8'),
          N('As runas se apagam de uma vez. Um frio atravessa o salão inteiro e passa por dentro de vocês.'),
          IF(['flag:sa_m1', 'flag:sa_m2', 'flag:sa_m3'], N('"Deixe as coisas na ordem em que ele as deixou." O que ele largou primeiro? E depois?'), N('"Deixe as coisas na ordem em que ele as deixou." Falta uma lembrança. Há uma luz a oeste deste salão.')),
        ]), END]],
        ['Deixar como está.', [END]]),
    ];
  });
  D.runas_abrem = [['flag', 'sa_porta'], ['shake', 5], N('A última runa se acende. As quatro cantam juntas, e a porta ao norte se abre como quem finalmente solta o ar.'), ['xp', 600], ['autosave']];
}
D.eco_antes = [
  ['music', 'title'],
  N('No centro da câmara, um cavaleiro feito de luz monta guarda diante de um cristal. Ele não tem rosto: tem a lembrança de um.'),
  say('eco', 'Alto. Eu sou o que ele deixou do lado de fora. O resto entrou.'),
  say('eco', 'Muitos vieram aqui buscar uma arma. E você? O que veio buscar?'),
  ch(['"O nome dele: Aurelion."', [N('A luz do cavaleiro treme inteira, como uma vela quando alguém abre a porta.'), say('eco', 'Faz... tanto tempo. Quem ensinou você a perguntar pelo nome?'), ['set', 'fraco', 0.8]]],
     ['"A verdade sobre o Rei do Vazio."', [say('eco', 'A verdade é pesada. Ele a carregou sozinho, e veja o que aconteceu.'), ['set', 'fraco', 0.92]]],
     ['"Uma arma contra ele."', [say('eco', 'Então você é como os outros. Tomara que eu esteja errado.')]]),
  IF('party:shen', [say('shen', 'A sua guarda continua aberta à esquerda, menino.'), say('eco', '...Mestre? Então ande, venha ver se eu aprendi.')]),
  say('eco', 'Não posso entregar esta lembrança a quem não aguenta o peso dela. Erga a arma. Não tenha pena: eu sou só luz.'),
];
D.eco_depois = [
  N('O cavaleiro abaixa a espada. Pela primeira vez, a lembrança de um rosto sorri.'),
  say('eco', 'Basta. Você luta como quem tem para quem voltar. É assim que se deve lutar. Ele lutava como quem se despede.'),
  say('eco', 'Escute. Para salvar o mundo, ele abriu o peito e prendeu o Vazio dentro. Pediu aos amigos que o fechassem e que nunca contassem a ninguém. Eles obedeceram. Foi esse o crime.'),
  say('eco', 'Quinhentos anos no escuro. Ele esqueceu o rosto da mãe, depois a cor do céu, depois o próprio nome. Quem está naquele trono é o que sobra de alguém quando todo mundo obedece.'),
  ['lore', 'aurelion'],
  say('eco', 'Leve a Memória. Quando chegar diante dele, ele não vai se lembrar de si. Esta pedra lembra.'),
  ['give', 'memoria_aurora'], ['flag', 'eco_ok'], ['quest', 'adv', 'mq5', 3], ['sfx', 'holy'],
  say('eco', 'E a armadura no baú... Diga que ele mandou lembranças. Ele ia rir disso.'),
  N('O Eco se desfaz em fagulhas mornas. A água do Santuário, parada há quinhentos anos, faz uma pequena onda.'),
  IF('party:isolde', say('isolde', '"Selos de alma." Todos os livros da Academia chamam aquilo de triunfo da engenharia. Eram oito pessoas fechando uma porta em cima de um amigo.')),
  IF('party:nyx', say('nyx', 'Seis anos rezando para um prisioneiro. Eu achava que ele era o carcereiro.')),
  ['music', 'masmorra'], ['autosave'],
];

// ============================ CIDADELA ============================
D.ci_chegada = [
  N('Lá dentro, a noite tem paredes. O chão é um espelho negro, e o reflexo de vocês demora um segundo a mais para se mexer.'),
  IF('flag:bastiao_marcha', [N('O salão de entrada está cheio de vozes roucas. Vinte e dois velhos empilham escudos diante da porta, reclamando dos joelhos.'), say('ysolde', 'Limpamos o corredor. Daqui para dentro é com vocês. Nós ficamos segurando a porta, e a porta, para variar, é a certa.')]),
  IF('party:nyx', say('nyx', 'Durante seis anos eu entrei por aqui de cabeça baixa. Hoje, não.')),
  IF('party:pip', say('pip', 'Regra número um de invasão: se a porta está aberta, é armadilha. Regra número dois: se a gente já entrou, finja que foi de propósito.')),
  ['flag', 'ci_chegada'], ['autosave'],
];
D.tome_cidadela = [
  say('tome', 'Vá, vá! Estamos ótimos. É só uma multidão de pesadelos tentando entrar. Já fiz plantão de inverno pior.'),
  IF('flag:tome_sabe', N('Do bolso dele sai a ponta de uma carta, endereçada a Pedra Clara.')),
];
D.leoncio_cidadela = [
  say('leoncio', 'Trouxe o tabuleiro. Ninguém mexe nas peças! Decidi a minha jogada. É genial. Conto quando isto acabar.'),
];
D.ysolde_cidadela = [
  IF('flag:kael_redimido', [say('ysolde', 'Ele está vivo. ELE ESTÁ VIVO, e a primeira coisa que eu disse foi que o jantar esfriou. Cinquenta e cinco anos de carreira militar, e foi isso que me saiu.'), END]),
  IF('flag:kael_morto', [say('ysolde', 'Eu vi o elmo a mais na galeria. ...Depois eu choro. Tem gente para trazer de volta primeiro. Vá.'), END]),
  say('ysolde', 'A entrada é nossa. Não perguntem por quanto tempo. Se precisarem respirar, a Zita tem ataduras, e eu tenho broncas.'),
];
D.ci_galeria = [
  N('Elmos. Fileiras e fileiras de elmos dourados, cada um sobre um pedaço de pano vermelho.'),
  N('Você conta sem querer. Cento e doze. Nenhum deles tem poeira.'),
  IF('flag:bastiao_marcha', [N('Atrás de vocês, um dos velhos reconhece um nome e tira o próprio elmo. Depois outro. Depois todos.')]),
  IF('party:dagna', say('dagna', 'Alguém limpa isto aqui. Toda semana. Eu sei, porque eu faria igual.')),
  IF('party:elina', say('elina', 'Um nome embaixo de cada um. Ele não quer esquecer ninguém. Ele não quer se perdoar.')),
  ['flag', 'ci_galeria'], ['autosave'],
];
D.kael_fim_antes = [
  ['music', 'title'],
  N('Kael está sentado no chão, de costas para a escada, polindo um elmo com a ponta da capa.'),
  say('kael_npc', 'Este é da Berenice Vau. Cantava mal e sempre. Na véspera, ela me ensinou uma música. Eu lembro de tudo, menos do refrão.'),
  IF('flag:kael_duvida', [say('kael_npc', 'Você me perguntou quem ele era. Passei estes dias tentando lembrar se alguma vez eu mesmo tinha perguntado. Nunca.')], say('kael_npc', 'Eu esperava que você viesse. E torcia para que não.')),
  IF('party:thalia', [say('thalia', 'A xícara em que o senhor bebia continua na prateleira da Sylvara. Ela não deixa ninguém usar.'), N('A mão de Kael para no meio do movimento.')]),
  IF('party:rowan', say('rowan', 'Comandante Kael. O seu retrato era o que eu olhava antes de cada prova. Levante-se. Por favor.')),
  ['label', 'm'],
  ch(['Mostrar a Memória da Aurora.', 'memoria', ['item:memoria_aurora', '!flag:kael_viu']],
     ['Usar a Lágrima da Lua nele.', 'lagrima', 'item:lagrima_lua'],
     ['"A sua cama no Bastião continua arrumada."', [N('Ele demora a responder. Quando responde, a voz sai menor.'), say('kael_npc', 'Com as meias em cima? ...Ela sempre punha as meias em cima.'), ['flag', 'kael_cama'], ['goto', 'm']], ['flag:viu_cama', '!flag:kael_cama']],
     ['"Morvain está usando você."', [say('kael_npc', 'Eu sei. Ele quer o fim de tudo. Eu só quero o fim de uma dor. Vamos pela mesma estrada e descemos em pontos diferentes.'), ['flag', 'kael_usado'], ['goto', 'm']], '!flag:kael_usado'],
     ['Erguer a arma.', 'luta']),
  ['label', 'memoria'],
  ['sfx', 'holy'],
  N('A luz dourada enche a escadaria. Um rapaz entrega a espada ao mestre, a coroa aos amigos e o nome à lua. Kael não pisca nenhuma vez.'),
  say('kael_npc', 'Aurelion...'),
  N('Ele repete o nome baixinho, como quem encosta a mão num fogão para saber se está quente.'),
  say('kael_npc', '"Se alguém me chamar, eu vou querer responder." Durante nove anos ele me pediu para morrer. E eu nunca perguntei se ele queria viver.'),
  ['flag', 'kael_viu'], ['xp', 600],
  IF(['flag:kael_duvida', 'flag:kael_cama'], 'ouviu'),
  IF((c) => G.st.flags.kael_duvida || G.st.flags.kael_cama, ['check', 'persuasao', 13, [['goto', 'ouviu']], [['goto', 'surdo']], { best: true }], ['check', 'persuasao', 17, [['goto', 'ouviu']], [['goto', 'surdo']], { best: true }]),
  ['label', 'surdo'],
  say('kael_npc', 'Não. Se ele podia ser salvo, então o que foi que eu fiz com os outros selos? O que foi que eu fiz com eles? Com os cento e doze?'),
  say('kael_npc', 'Não me deixe pensar nisso. Erga a arma, {heroi}. Por favor.'),
  ['set', 'fraco', 0.88], END,
  ['label', 'ouviu'],
  say('kael_npc', 'Eu acredito em você.'),
  N('Ele tenta largar a espada. A mão não abre. Dos remendos roxos da pele saem fios de sombra, que fecham os dedos dele de volta, um por um.'),
  say('kael_npc', 'Ah. É claro. O Vazio costurou as minhas feridas durante nove anos. Agora quer a linha de volta.'),
  say('kael_npc', '{heroi}... não pare até ele me soltar. Eu vou tentar errar os golpes. Vou tentar MUITO.'),
  ['flag', 'kael_ouviu'], ['set', 'fraco', 0.68], END,
  ['label', 'lagrima'],
  N('Você estende a gota de luar. Ele olha para ela como olhou no bosque: um homem com sede diante de um copo d’água.'),
  say('kael_npc', 'Não. Guarde isso para alguém que mereça.'),
  N('Você lembra do que Sylvara disse. Não pergunte se merece. Pergunte se ainda há alguém lá dentro. E há.'),
  ['take', 'lagrima_lua'], ['sfx', 'holy'], ['shake', 5],
  N('A luz entra pelos remendos. O roxo sai da pele dele aos fiapos, gritando baixinho, e se desfaz no ar. Embaixo só há cicatrizes. Cicatrizes comuns, de gente.'),
  say('kael_npc', '...Está quieto.'),
  say('kael_npc', 'Fazia nove anos que eu não escutava o meu próprio pensamento. Tinha esquecido que ele gagueja.'),
  ['set', 'noBattle', 1], ['flag', 'kael_lagrima'], ['flag', 'kael2_vencido'], ['xp', 5000], ['ent', 'ci_kael', 'hide'],
  ['call', 'kael_vivo'], END,
  ['label', 'luta'],
  say('kael_npc', 'Obrigado. É mais fácil assim.'),
];
D.kael_fim_depois = [
  ['music', 'title'],
  IF('flag:kael_ouviu', [
    N('A espada cai. Os fios de sombra puxam, puxam e arrebentam, um por um, como cordas velhas de violão.'),
    say('kael_npc', 'Doeu. Doeu DE VERDADE! ...Que coisa boa. Fazia nove anos que doer não doía.'),
    ['call', 'kael_vivo'], END]),
  N('Kael cai de joelhos entre os elmos. Os fios roxos procuram a ferida para costurá-la de novo. Desta vez, ele põe a mão em cima e não deixa.'),
  say('kael_npc', 'Chega de remendo.'),
  say('kael_npc', 'Cento e doze... Será que eles me deixam ficar no fim da fila?'),
  ch(['Estancar a ferida. (Medicina)', [['check', 'medicina', 14, [N('Você aperta o pano contra o corte e não discute com ele. Os fios roxos recuam, sem ter onde entrar. O sangue que sai é vermelho.'), say('kael_npc', '...Você é muito teimos{o|a}.'), ['call', 'kael_vivo'], END], [N('Você faz tudo certo. Às vezes não basta.'), ['goto', 'morre']], { best: true }]]],
     ['"Eles não querem você na fila. Querem que alguém conte a história deles." (Persuasão)', [
       IF((c) => G.st.flags.kael_duvida || G.st.flags.kael_cama || G.st.flags.kael_viu, ['check', 'persuasao', 13, [['goto', 'conta']], [['goto', 'morre']], { best: true }], ['check', 'persuasao', 17, [['goto', 'conta']], [['goto', 'morre']], { best: true }])]],
     ['Segurar a mão dele.', 'morre'],
     ['Subir a escada sem olhar para trás.', [N('Você passa por ele. Atrás de você, uma voz começa a recitar nomes, em ordem. No nome cento e doze, ela para.'), ['flag', 'kael_morto'], ['flag', 'kael_sozinho'], ['goto', 'espada']]]),
  ['label', 'conta'],
  N('Ele olha para as fileiras de elmos. Fica olhando.'),
  say('kael_npc', 'A Berenice... ia odiar que o refrão se perdesse.'),
  N('E, com a sua ajuda, ele mesmo aperta o curativo.'),
  ['call', 'kael_vivo'], END,
  ['label', 'morre'],
  N('Você segura a mão dele. Ela é leve, para quem carregou tanto.'),
  say('kael_npc', 'Diga à Ysolde que... Não. Nada bonito. Diga só que eu limpei os elmos.'),
  N('O último fio roxo se desfaz. No rosto dele não há mais nada para esconder.'),
  ['flag', 'kael_morto'],
  ['label', 'espada'],
  IF('flag:bastiao_marcha', N('Sem ninguém mandar, um velho soldado sobe da entrada, tira o próprio elmo e o põe ao lado dos outros. Cento e treze.')),
  N('A Lâmina da Aurora ficou no degrau. Ela brilha fraquinho, como uma pergunta.'),
  ['give', 'lamina_aurora'], ['quest', 'adv', 'mq5', 5], ['music', 'corrompido'], ['autosave'],
];
D.kael_vivo = [
  ['flag', 'kael_redimido'],
  IF('party:rowan', ['aff', 'rowan', 2]), IF('party:elina', ['aff', 'elina', 2]),
  say('kael_npc', 'Tome. É a Lâmina da Aurora. Eu a usei para quebrar tudo o que ela foi feita para proteger. Nas suas mãos, talvez ela me perdoe.'),
  ['give', 'lamina_aurora'],
  say('kael_npc', 'Morvain está lá em cima. Os salões dele não têm corredores, só portais. Quem o serve decora assim: "siga a morte e desconfie da luz".'),
  say('kael_npc', 'Preciso de um tempo até as pernas voltarem. E depois acho que devo desculpas a muita gente. Vou precisar de uma lista.'),
  IF('flag:bastiao_marcha', [N('Alguém pigarreia. Ysolde está ao pé da escada, com a armadura remendada e os olhos vermelhos.'), say('ysolde', 'Você está atrasado para o jantar.'), say('kael_npc', '...Nove anos.'), say('ysolde', 'Esfriou.')]),
  ['quest', 'adv', 'mq5', 5], ['music', 'corrompido'], ['autosave'],
];
D.kael_escada = [
  say('kael_npc', 'Ainda lembro como se faz isto. Fique parad{o|a}.'),
  ['heal'], ['sfx', 'heal'], N('A luz da mão dele é fraca e treme um pouco. Mas é dourada.'),
  IF('!flag:kael_pocoes', [['flag', 'kael_pocoes'], say('kael_npc', 'E leve isto. Eu guardava para um fim que não veio.'), ['give', 'pocao_suprema', 2]]),
  ch(['"O que vamos encontrar lá em cima?"', [say('kael_npc', 'Portais. Siga o que tem o crânio ao lado, sempre. E um homem que nunca levanta a voz. Se conseguir fazê-lo gritar, já ganhou metade da luta.'), END]],
     ['"Vai ficar bem?"', [say('kael_npc', 'Não sei. Mas é a primeira vez em muito tempo que eu não sei. Antes, eu tinha certeza.'), END]],
     ['"Até já."', [END]]),
];
D.diario_morvain = [
  N('Uma mesa arrumada demais. Um tinteiro, uma vela e uma caixa com dois soldadinhos de madeira. E um diário de capa cinza.'),
  N('"Tobias, dezenove anos. Martim, dezessete. A Coroa chamou de escaramuça. Fui eu que redigi o comunicado, porque tenho boa letra."'),
  N('"Ninguém mais vai receber uma carta como aquela. Não porque as guerras vão acabar. Porque não haverá quem escreva, nem quem leia. Isso é misericórdia. Preciso que seja."'),
  IF('!flag:diario_lido', [['flag', 'diario_lido'], ['xp', 500], ['lore', 'morvain'],
    IF('party:dagna', say('dagna', 'Eu perdi sete e quis quebrar a cara de um homem. Ele perdeu dois e quis quebrar o mundo. ...É só uma questão de tamanho. Isso me assusta.')),
    IF('party:rowan', say('rowan', 'Todo ano, no mesmo dia, ele pedia folga. Dizia que era alergia. Eu nunca perguntei.')),
    IF('party:nyx', say('nyx', 'Ele nunca nos contou. Se tivesse contado, metade de nós teria ficado para ajudar. E a outra metade teria ido embora a tempo.'))]),
];
D.morvain_antes = [
  ['music', 'title'],
  N('O salão do trono não tem teto. No lugar dele há um rasgo roxo. Morvain está de costas, ajeitando a Coroa-Chave num pedestal com o cuidado de quem põe a mesa.'),
  say('morvain_npc', 'Pontual. Eu sempre disse ao Aldren que você era pontual.'),
  IF('party:rowan', [say('rowan', 'Vinte anos! Eu abria a porta para o senhor TODAS as manhãs!'), say('morvain_npc', 'E eu sempre agradeci, capitã.')]),
  IF('party:nyx', [say('morvain_npc', 'Nyx. Guardei a sua xícara.'), say('nyx', 'Quebre.')]),
  ['label', 'm'],
  ch(['"Por que envenenou o rei?"', [say('morvain_npc', 'Porque ele ia sofrer com o que vem. Dormindo, nem percebe. Eu gosto do Aldren. Por que acha que ele continua vivo?'), ['flag', 'mv_rei'], ['goto', 'm']], '!flag:mv_rei'],
     ['"O Rei do Vazio não quer o fim. Ele quer descansar."', [say('morvain_npc', 'É a mesma coisa, criança. Você só não está cansad{o|a} o bastante.'), ['flag', 'mv_paz'], ['goto', 'm']], ['item:memoria_aurora', '!flag:mv_paz']],
     ['"Tobias. E Martim."', 'nomes', 'flag:diario_lido'],
     ['"Acabou, Morvain."', [say('morvain_npc', 'Quase. Faltam alguns minutos. Estou tentando não estragar tudo com a pressa.')]]),
  say('morvain_npc', 'Vinte anos sem levantar a voz. Não vou começar agora. Inquisidores, por gentileza.'), END,
  ['label', 'nomes'],
  N('A mão dele para no ar. Durante muito tempo, só se ouve o rasgo respirando.'),
  say('morvain_npc', 'Você não tem o direito.'),
  ch(['"Eles iam querer isto?"', [say('morvain_npc', 'ELES NÃO QUEREM NADA! ELES ESTÃO MORTOS!')]], ['"Sinto muito pelos seus filhos."', [N('É a pior coisa que você podia ter dito. Dá para ver no rosto dele.'), say('morvain_npc', 'NÃO SINTA! NINGUÉM SENTIU! ESCREVERAM "ESCARAMUÇA"!')]]),
  N('O grito ecoa pelo salão. É a primeira vez que alguém o ouve levantar a voz, e ele é o que mais se assusta. O cetro treme.'),
  ['set', 'fraco', 0.8],
];
D.morvain_depois = [
  ['music', 'title'],
  N('Morvain cai sentado no degrau do trono e ajeita a manga, por hábito.'),
  say('morvain_npc', 'Eu só queria silêncio. ...Está muito barulhento aqui dentro.'),
  IF('flag:diario_lido', [N('Do bolso dele cai um soldadinho de madeira. Você o põe na mão dele. Ele fecha os dedos.'), say('morvain_npc', '...Obrigado. Você é muito educad{o|a}.')]),
  N('A Coroa-Chave gira sozinha no pedestal. O último selo não precisava de uma mão: precisava de um lugar, e ele já a tinha posto ali.'),
  ['sfx', 'dark'], ['shake', 10],
  say('morvain_npc', 'Pronto. A porta está aberta. Agora... ninguém mais escreve cartas.'),
  N('O Selo da Cidadela estala. Atrás do trono, uma escada sobe para dentro do rasgo.'),
  IF('flag:ignaroth_purificado', N('Mas o chão não cede. Longe daqui, dois selos ainda aguentam: a Pedra Clara e o coração de um dragão que resolveu ser teimoso.'), N('O chão se inclina, e quase cede. Longe daqui, uma última pedra branca aguenta sozinha o peso do mundo: a da sua vila.')),
  IF('flag:kael_redimido', say('kael_npc', 'Vá. Eu subo assim que puder ficar de pé. Ninguém mais vai enfrentar aquilo sozinho. Não de novo.')),
  ['lore', 'morvain'], ['quest', 'adv', 'mq5', 6], ['music', 'corrompido'], ['autosave'],
];
D.ct_chegada = [
  N('Não há mais castelo. Há um chão de pedra negra, boiando num céu que não existe. No fim da ponte, alguém está sentado.'),
  ...grupo({
    elina: 'Se eu tremer, é de frio. ...Não é de frio. Mas eu vou.',
    dagna: 'Escudo erguido, cabeça baixa. Última vez. Depois disso, férias.',
    pip: 'É a primeira vez que entro num lugar e não tenho vontade de roubar nada.',
    isolde: 'Tecnicamente, este chão não existe. Por favor, ninguém diga isso em voz alta para o chão.',
    rowan: 'Foi uma honra, {heroi}. E amanhã vai ser uma honra de novo. Isto é uma ordem.',
    lirio: 'Eu precisava de uma rima para "fim". Agora acho que não preciso mais.',
    thalia: 'Não há vento. Eu nunca estive num lugar sem vento.',
    kestrel: 'Um alvo só. Grande. Bom.',
    borin: 'O Dorrik ia odiar isto aqui. Ia odiar e ia na frente.',
    shen: 'Lá está ele. Sentado torto. Eu ensinei melhor do que isso.',
    nyx: 'A voz que eu ouvia vinha daqui. Vou devolver uma palavrinha.',
    ezren: 'Que gelo. Ótimo. Alguém precisa esquentar isto aqui.',
  }),
  ['flag', 'ct_chegada'], ['autosave'],
];
D.rei_antes = [
  ['music', 'final'],
  N('Uma coroa de sombras flutua sobre uma armadura dourada enegrecida. Lá dentro, alguma coisa respira, lenta e imensa. É a visão da cripta. Só que, agora, ela também vê você.'),
  say('rei_npc', 'Pequena chama. Você veio. Eles sempre vêm.'),
  say('rei_npc', 'Estou tão cansado. Falta uma porta. Quando ela cair, tudo vai dormir. Você também está cansad{o|a}. Eu escuto.'),
  ch(['"Rei do Vazio! Isto termina aqui!"', [say('rei_npc', 'Sim. Termina.'), END]],
     ['"Aurelion."', []],
     ['Erguer a arma em silêncio.', [say('rei_npc', 'Silêncio. Sim. Você entende.'), END]]),
  N('O nome cai no silêncio como uma pedra num poço. Muito tempo depois, chega ao fundo.'),
  say('rei_npc', '...Quem disse isso?'),
  ['flag', 'disse_nome'], ['set', 'fraco', 0.9],
  IF('party:shen', [say('shen', 'Fui eu quem lhe ensinou a sentar direito, menino. Levante-se. Desta vez eu vim junto.'), N('A mão da armadura negra sobe devagar até o peito, como se procurasse alguma coisa ali.'), ['set', 'fraco', 0.85]]),
  ['label', 'm'],
  ch(['Erguer a Memória da Aurora.', [
       ['sfx', 'holy'], N('O cristal se abre. Cheiro de chá. Uma coroa feia. Uma lua enorme numa fresta. A sombra na armadura se contorce, como quem puxa um cobertor.'),
       say('rei_npc', 'Isso é... meu. Isso era meu.'), say('O Vazio', 'NÃO. NADA É SEU. VOCÊ DEU TUDO.'),
       ['flag', 'rei_memoria'], ['fn', (R) => { R.ctx.fraco = Math.max(0.55, (R.ctx.fraco || 1) - 0.08); }], ['goto', 'm']], ['item:memoria_aurora', '!flag:rei_memoria']],
     ['Usar a Lágrima da Lua.', [
       ['take', 'lagrima_lua'], ['sfx', 'holy'], ['shake', 8],
       N('Você deixa a gota de luar cair sobre a coroa. Uma rachadura de luz desce por ela, pelo elmo, pelo peito. E, pela rachadura, um olho. Um olho castanho, muito cansado, de gente.'),
       say('aurelion', 'A lua... Ela veio me ver?'),
       say('aurelion', 'Depressa. Eu consigo segurar os braços dele. Não olhe para mim. Bata. BATA!'),
       ['flag', 'aurelion_desperto'], ['fn', (R) => { R.ctx.fraco = Math.max(0.55, (R.ctx.fraco || 1) - 0.2); }], ['goto', 'fim']], 'item:lagrima_lua'],
     ['"Vamos tirar você daí."', 'fim']),
  ['label', 'fim'],
  say('O Vazio', 'ELE É MINHA CASA. NINGUÉM TIRA A MINHA CASA.'),
];
D.trono_vazio = [
  IF('qdone:mq5', [N('O trono está vazio. É só um trono. Alguém deixou uma flor do campo no assento.'), END]),
  N('Um trono de pedra negra. Os braços têm marcas de dedos, fundas, de alguém que se segurou ali por muito, muito tempo.'),
];
// anda alguns passos na cena (um quadradinho por vez)
const anda = (id, dir, passos) => [['ent', id, 'face', dir]].concat(passos.flatMap(([x, y]) => [['ent', id, 'move', x, y], ['wait', 0.2]]));
const VELHOS = ['ct_f_ysolde', 'ct_f_tome', 'ct_f_zita', 'ct_f_bento'];
D.rei_depois = [
  ['music', 'title'], ...mostra('ct_aurelion'),
  N('A coroa de sombras racha ao meio. A armadura negra solta a cor, como casca queimada. Embaixo há ouro. E, embaixo do ouro, há um homem.'),
  say('aurelion', '...Que silêncio.'),
  say('aurelion', 'Quinhentos anos. No começo eu contava os segundos. Depois, os nomes dos meus amigos. No fim, só sobrou a conta.'),
  IF('flag:disse_nome', say('aurelion', 'Alguém me chamou. Foi você? Eu queria tanto responder. Pronto. Estou respondendo.'), say('aurelion', 'Vocês não sabem o meu nome, sabem? Tudo bem. Fui eu que pedi. É Aurelion. Faz tempo que não digo isso.')),
  IF('party:shen', [say('shen', 'Aurelion.'), say('aurelion', 'Mestre! O senhor está... igualzinho.'), say('shen', 'E você está atrasado. O chá esfriou quinhentas vezes.'), N('O velho põe a mão no ombro dele. É o que devia ter feito, há muito tempo, num portão.'), ['aff', 'shen', 3]]),
  IF('flag:kael_redimido', [...mostra('ct_f_kael'), ['ent', 'ct_aurelion', 'face', 1], say('kael_npc', 'Senhor. Eu ouvi a sua voz durante nove anos. Eu entendi tudo errado.'), say('aurelion', 'Você ouviu. Em quinhentos anos, foi o único. Não chame isso de errado.')]),
  IF('flag:ignaroth_purificado', say('aurelion', 'E o Ignaroth? Ainda finge que o ronco dos outros é terremoto? ...Que bom. Que bom.')),
  ['ent', 'ct_aurelion', 'face', 3], ['shake', 6], ['sfx', 'dark'],
  N('Atrás dele, a fenda continua aberta. O Vazio não morreu. Não se mata o frio. Ele tateia o ar, cego, à procura de onde morar.'),
  say('aurelion', 'Ele precisa de uma casa. Sempre precisou. Eu achei que bastava uma pessoa forte. Foi esse o meu erro. Não existe pessoa desse tamanho.'),
  ch(['"Então a gente divide. Um pouco para cada um."', 'dividir'],
     ['"Eu fico no seu lugar."', 'sozinho'],
     ['Olhar para Kael.', 'kael', 'flag:kael_redimido']),
  ['label', 'sozinho'],
  say('aurelion', 'Não.'),
  N('É a primeira vez em quinhentos anos que ele ergue a voz.'),
  say('aurelion', 'Eu disse essa mesma frase. Com essa mesma cara. Olhe para mim e veja o que ela faz com uma pessoa.'),
  IF((c) => G.st.party.length > 1, [N('Alguém segura o seu braço. Depois outra mão. E mais outra. Ninguém pergunta se você deixa.')], IF('flag:kael_redimido', say('kael_npc', 'Sozinh{o|a}, não. Nunca mais ninguém sozinho.'), [N('E então, atrás de você, passos. Ysolde e os velhos do Bastião atravessaram a Cidadela inteira atrás de você. Reclamando dos joelhos. Todos.'), ['flag', 'velhos_subiram'], ...mostra(...VELHOS)])),
  ['flag', 'final_sozinho'], ['goto', 'dividir2'],
  ['label', 'kael'],
  say('kael_npc', 'Deixem comigo. Devo cento e doze noites em claro. E já estou acostumado com a voz.'),
  say('aurelion', 'Ninguém fica sozinho com ele.'),
  say('kael_npc', 'Sozinho, não. Vou escrever cartas. E quero visita aos domingos.'),
  N('Os dois se olham. Aurelion tira devagar a mão da fenda, e Kael põe a dele. Você põe a sua junto, só um instante, para ensinar o caminho aos outros.'),
  ['flag', 'final_kael'], ['goto', 'despede'],
  ['label', 'dividir'],
  say('aurelion', 'Dividir...?'),
  N('Ele repete a palavra como se fosse de outra língua.'),
  say('aurelion', 'Sete pedras e oito cavaleiros. Os mais sábios do mundo em volta de uma mesa. E nenhum de nós pensou nisso. Nenhum!'),
  ['flag', 'final_dividido'],
  ['label', 'dividir2'],
  N('Você estende a mão para a fenda. O frio entra pelos dedos. É imenso, é triste, e cabe. Um pouco cabe.'),
  ...grupo({
    elina: 'Eu também! As minhas mãos são pequenas, mas são duas.',
    dagna: 'Carrego sete nomes há anos. Sei como se faz: um passo, depois outro.',
    pip: 'Sempre quis levar uma coisa impossível para casa. Um pedacinho, faz favor.',
    isolde: 'Dividir por muitos. É conta de criança! Quinhentos anos de arquimagos, e ninguém fez a conta!',
    rowan: 'Jurei proteger a Coroa. Hoje, pela primeira vez, o juramento pesa do jeito certo.',
    lirio: 'Uma canção que todo mundo canta junto. É claro. Era isso que faltava no refrão.',
    thalia: 'A floresta sempre soube disto. Nenhuma árvore segura o vento sozinha.',
    kestrel: '...Passa.',
    borin: 'HAHA! É GELADO! Passa mais!',
    shen: 'Quinhentos anos atrasado. Mas eu vim junto.',
    nyx: 'Já tive um pacto com você. Desta vez, as condições são minhas.',
    ezren: 'Eu sou quente. Deixem o pedaço maior comigo.',
  }),
  IF('flag:bastiao_marcha', [...mostra(...VELHOS), N('Os velhos do Bastião subiram atrás de vocês. Tiram as luvas e fazem fila, como na hora da sopa.')]),
  IF('flag:kael_redimido', N('Kael é o último da fila. Depois pensa melhor e volta para o começo.')),
  N('O frio escorre para o sul, fino como garoa. Em Pedra Clara, Bram põe mais um cobertor e pensa num amigo antigo. Em Drakmor, uma caneca é erguida a ninguém. Em Lunaris, uma árvore perde uma folha.'),
  N('Um pouco de tristeza para cada um. Ninguém sabe de onde veio. Todos aguentam.'),
  ['label', 'despede'],
  N('A fenda se fecha, sem barulho. Aurelion olha para as próprias mãos vazias. Depois olha para a coroa, caída no chão.'),
  say('aurelion', 'Quinhentos anos, e ela continua feia. Leve. Diga que é uma antiguidade.'),
  ['give', 'coroa_esquecido'],
  say('aurelion', 'Agora, se vocês não se importam... eu queria ver a lua.'),
  ...anda('ct_aurelion', 2, [[18, 9], [19, 9], [20, 9], [21, 9], [22, 9], [23, 9], [24, 9]]),
  N('Vocês o ajudam a ir até a beira. O céu está abrindo. Ela está lá, quase cheia, exatamente onde ele a deixou.'),
  N('Ele se senta, encosta a cabeça e olha para ela até fechar os olhos. Quando o sol nasce, a armadura está vazia e morna, como uma cama de onde alguém acabou de se levantar.'),
  ...some('ct_aurelion', 'ct_f_kael', ...VELHOS),
  ['lore', 'rei_vazio'], ['quest', 'done', 'mq5'], ['heal'], ['ui', 'ending'],
];
} // fim do escopo

// =====================================================================
//  ELDORIA · diálogos e roteiros — Região 1 (Pedra Clara) e conversas
//  com os companheiros. Comandos: ver 28-sys-script.js
// =====================================================================
G.D.DLG = G.D.DLG || {};
{ // escopo próprio
const D = G.D.DLG;
const say = (who, t) => ['say', who, t];
const N = (t) => ['say', '', t];
// um comando solto vira lista de comandos; rótulos (texto) ficam como estão
const Wr = (x) => (Array.isArray(x) && typeof x[0] === 'string' ? [x] : x);
const ch = (...opts) => ['choice', opts.map((o) => [o[0], Wr(o[1]), o[2], o[3]])];
const IF = (c, a, b) => ['if', c, Wr(a), Wr(b)];
const END = ['end'];
G.D.dlgKit = { say, N, ch, IF, END, Wr };

// ============================ ABERTURA ============================
D.intro = [
  ['music', 'title'],
  N('Eldoria. Há quinhentos anos, cavaleiros de armadura dourada ergueram selos de pedra e luz para aprisionar algo que nunca deveria acordar.'),
  N('Os cavaleiros viraram lenda. As lendas viraram cantigas de ninar. E as cantigas foram esquecidas.'),
  N('Agora a terra treme. Criaturas surgem com olhos roxos. E em Pedra Clara, uma vila pequena à beira dos Campos, os selos começam a rachar.'),
  ['shake', 6], ['sfx', 'push'],
  N('Você é {oheroi}. Chegou ontem com uma caravana de mercadores e acordou com o chão tremendo sob a estalagem.'),
  ['music', 'vila'],
  ['call', 'bram_intro'],
];
D.bram_intro = [
  say('bram', 'Ah, finalmente acordou! {heroi}, da caravana, não é? Sou Bram, o ancião de Pedra Clara.'),
  say('bram', 'Sentiu o tremor? É o terceiro esta semana. E não é só isso: homens de capuz cinzento foram vistos no cemitério, rondando a velha cripta.'),
  say('bram', 'Pedra Clara não tem soldados — só fazendeiros, uma capela e um ferreiro. Eu preciso de alguém que saiba lutar.'),
  ['label', 'menu'],
  ch(['"Como posso ajudar?"', 'ajuda'],
     ['"Antes, me explique como as coisas funcionam por aqui."', 'tuto'],
     ['"Quem pode me ajudar na vila?"', 'gente']),
  ['label', 'tuto'],
  say('bram', 'Pois bem. {t:Arraste o direcional para andar, ou toque no chão para ir até lá. Para falar com alguém, abrir portas, baús ou examinar algo, toque direto na coisa ou use o botão grande.~Ande com W, A, S e D. Para falar com alguém, abrir portas, baús ou examinar algo, fique de frente e aperte E.}'),
  say('bram', 'Se um monstro chegar perto, {t:toque em Lutar~aperte F} para atacá-lo. Quem toma a iniciativa sempre age primeiro: na batalha, o seu turno vem antes de qualquer inimigo.'),
  say('bram', 'Durante a luta você escolhe tudo com {t:o dedo~o mouse}: atacar, habilidades, magias, itens, defender... e em quem mirar.'),
  say('bram', '{t:O botão Menu~A tecla Esc} abre o seu menu: atributos, árvore de habilidades, grupo, inventário, mapa e o diário de missões. É lá também que você salva o jogo.'),
  say('bram', 'E a estátua da Aurora aqui na praça restaura o grupo e guarda o seu progresso. Use-a sempre que puder.'),
  ['goto', 'menu'],
  ['label', 'gente'],
  say('bram', 'O Mestre Aldric, no campo de treino a leste, entende de lutas como ninguém. Ele explica atributos e árvores de habilidades — e ajuda a refazer escolhas, por um preço.'),
  say('bram', 'Sila cuida do quadro da Guilda dos Aventureiros, aqui na praça. Contratos pagam bem.'),
  say('bram', 'O Tobias vende suprimentos no armazém. O Hugo forja armas e aprimora equipamentos. A Marta, da estalagem, oferece cama e comida. E a Irmã Maren, na capela, cura de graça.'),
  say('bram', 'Se quiser companhia: a jovem Elina, da capela, não para de pedir para ajudar. E tem uma mercenária na estalagem, a Dagna. Mal-humorada, mas boa de briga.'),
  ['goto', 'menu'],
  ['label', 'ajuda'],
  say('bram', 'Antes de lhe contar o que dorme sob aquela cripta, preciso saber se você aguenta uma luta de verdade.'),
  say('bram', 'Lobos e javalis estão atacando viajantes nos Campos, ao sul da vila. Derrote três deles e depois me procure em casa — a casa vermelha ao norte da praça.'),
  ['flag', 'intro_ok'], ['quest', 'start', 'mq1'],
  say('bram', 'Que a luz da Aurora guarde você, {heroi}.'),
  N('O Ancião se afasta pela praça, apoiado no cajado, de volta para casa.'),
  ['autosave'],
];
D.bram = [
  IF('qdone:mq1', 'pos'),
  IF('q:mq1==0', [say('bram', 'Os Campos ficam ao sul da vila. Três lobos ou javalis — e volte {inteiro|inteira}, por favor.'), END]),
  IF('q:mq1==1', 'revela'),
  IF('q:mq1==2', [say('bram', 'A cripta fica no cemitério, a nordeste da praça. Destranquei o portão. Leve aliados e poções.'), END]),
  IF('q:mq1==3', [say('bram', 'Você voltou... mas o selo! Precisa ver o selo com seus próprios olhos antes de qualquer coisa.'), END]),
  IF('q:mq1==4', 'relato'),
  say('bram', 'Fique à vontade, {heroi}.'), END,
  ['label', 'revela'],
  say('bram', 'Então é verdade: você luta bem. Sente-se. O que vou contar poucos sabem.'),
  say('bram', 'A Pedra Clara da praça não é só um monumento. Os cavaleiros dourados — a Ordem da Aurora — a ergueram em cima de um selo, lá no fundo da cripta.'),
  say('bram', 'Meu avô dizia que o selo prende "o rei que virou noite". Eu achava que era história para assustar criança. Até os tremores começarem.'),
  say('bram', 'E agora esses capuzes cinzentos... Tome. Esta é a chave das correntes da cripta. Descubra o que eles querem lá embaixo.'),
  ['flag', 'cripta_aberta'], ['quest', 'adv', 'mq1', 2], ['lore', 'pedra_clara'],
  say('bram', 'A cripta é um labirinto de alas e grades. Dizem que os pedreiros deixaram alavancas para abrir as passagens. Cuidado com armadilhas!'),
  ['autosave'], END,
  ['label', 'relato'],
  say('bram', 'Pela Aurora... você está {vivo|viva}! Conte tudo.'),
  N('Você conta sobre o Guardião de Ossos, sobre o acólito da Mão Cinzenta e sobre a visão: uma coroa de sombras sobre uma armadura dourada enegrecida.'),
  IF('flag:acolito_poupado', [say('bram', 'E você poupou o rapaz. Misericórdia é rara nestes tempos. Mandarei a Irmã Maren cuidar dele, se ele aparecer por aqui.')], [say('bram', 'O acólito está morto, então. Que os deuses julguem a alma dele. A Mão Cinzenta não terá piedade de nós.')]),
  say('bram', 'O selo rachado... e um "Arauto" querendo quebrá-lo. Isso é maior do que Pedra Clara. É maior do que qualquer vila.'),
  say('bram', 'Escrevi uma carta ao Rei Aldren de Valdoria. Leve-a pessoalmente e conte o que viu. O rei precisa saber.'),
  ['give', 'carta_bram'], ['quest', 'done', 'mq1'], ['quest', 'start', 'mq2'], ['flag', 'estrada_liberada'],
  say('bram', 'Mandei o Bento e os rapazes tirarem a árvore caída da Estrada Real. O caminho para Valdoria está livre, ao sul dos Campos.'),
  say('bram', 'E, {heroi}... obrigado. Pedra Clara não vai esquecer.'),
  ['autosave'], END,
  ['label', 'pos'],
  IF('qactive:mq2', [say('bram', 'A Estrada Real começa no extremo sul dos Campos. Valdoria fica no fim dela. Entregue a carta ao Rei Aldren.'), END]),
  say('bram', 'As notícias de suas façanhas chegam até aqui, {heroi}. Pedra Clara reza por você.'),
];

// ============================ VILA ============================
D.aldric = [
  say('aldric', 'Mestre Aldric, às ordens. Trinta anos de exército e um joelho que avisa quando vai chover. Ensino qualquer um a entender o próprio corpo e o próprio dom.'),
  ['label', 'm'],
  ch(['"Como funcionam os atributos?"', 'attr'],
     ['"E a árvore de habilidades?"', 'arv'],
     ['"Quero redistribuir pontos."', [['ui', 'trainer'], ['goto', 'm']]],
     ['"Alguma dica de combate?"', 'dica'],
     ['"Até mais."', [END]]),
  ['label', 'attr'],
  say('aldric', 'São seis. Força pesa nos ataques e no dano de armas pesadas. Destreza, nas armas finas e à distância, na esquiva com armadura leve e na velocidade.'),
  say('aldric', 'Constituição dá vida. Inteligência alimenta a magia dos magos. Sabedoria, a de clérigos, druidas e patrulheiros — e a percepção. Carisma, a de bardos, paladinos, feiticeiros e bruxos — e a lábia com comerciantes.'),
  say('aldric', 'A cada nível você ganha dois pontos de atributo para pôr onde quiser. Não existe build errada: um mago forte ou um bárbaro esperto também vencem — só lutam diferente.'),
  ['goto', 'm'],
  ['label', 'arv'],
  say('aldric', 'Cada classe tem três caminhos, e cada caminho tem seis talentos em camadas. Para abrir uma camada você precisa de nível e de pontos já investidos naquele caminho.'),
  say('aldric', 'Muitos talentos têm vários ranks, e cada rank fica mais forte. Você ganha pontos de habilidade ao subir de nível — mas nunca o bastante para tudo. Escolha bem, ou misture caminhos.'),
  say('aldric', '{t:Abra o menu e vá em "Árvore" para ver a sua. Toque num talento para ver o que ele faz.~Abra o menu com Esc e vá em "Habilidades" para ver a sua árvore. Passe o mouse sobre um talento para ver o que ele faz.}'),
  ['goto', 'm'],
  ['label', 'dica'],
  say('aldric', 'Defender reduz o dano e recupera um pouco de recurso. Habilidades marcadas como "bônus" não gastam a sua ação principal — use as duas no mesmo turno!'),
  say('aldric', 'Condições como Atordoado, Envenenado ou Amedrontado mudam uma luta. E lembre: a velocidade decide a ordem dos turnos — mas o primeiro turno é sempre seu.'),
  ['goto', 'm'],
];
D.sila = [
  say('sila', 'Sila, agente da Guilda dos Aventureiros em Pedra Clara. O quadro aqui do lado tem contratos: caçar, coletar, explorar.'),
  ['label', 'm'],
  ch(['"Mostre os contratos."', [['ui', 'guild', { town: 'pedra_clara' }], ['goto', 'm']]],
     ['"Como funciona a guilda?"', 'como'],
     ['"Até logo."', [END]]),
  ['label', 'como'],
  say('sila', 'Aceite um contrato no quadro, cumpra o objetivo e volte ao quadro para receber ouro, experiência e pontos de guilda.'),
  say('sila', 'Com pontos, você sobe de patente: Bronze, Prata, Ouro, Platina e Adamantina. Patentes altas liberam contratos melhores e prêmios especiais. Toda cidade grande tem um quadro.'),
  ['goto', 'm'],
];
D.guarda = [
  IF('flag:estrada_liberada', [say('guarda', 'O caminho para Valdoria está livre! Siga sempre para o sul pelos Campos. Boa viagem!'), END]),
  say('guarda', 'Alto lá! Brincadeira... Sou o Bento. Se vai para os Campos, cuidado: os lobos andam famintos. Chegue perto de um e {t:toque em Lutar~aperte F} para atacar primeiro.'),
  say('guarda', 'A Estrada Real para Valdoria está bloqueada por uma árvore caída desde o último tremor. Só libero com ordem do Ancião Bram.'),
];
D.rosa = [
  IF('qdone:lobo_colina', [say('rosa', 'O Ivo voltou a dormir à noite, graças a você! Leve umas maçãs. Não? Então leve minha gratidão.'), END]),
  say('rosa', 'Bom dia! Sou a Rosa. Meu marido, o Ivo, está no sítio a leste dos Campos. Anda tão preocupado... uma fera está matando o rebanho.'),
];
D.crianca = [
  IF('qdone:menino_perdido', [say('crianca', 'O Téo voltou! Ele disse que vocês empurraram uma pedra ENORME! Um dia eu vou ser aventureira também!'), END]),
  say('crianca', 'Você viu o Téo? Ele foi atrás dos cogumelos que brilham, na caverna a oeste dos Campos! A mãe dele está desesperada.'),
];
D.tome_casa = [
  IF('!flag:tome_casa', [
    ['flag', 'tome_casa'],
    N('Um velho soldado está sentado à mesa, com o elmo no colo, tomando sopa bem devagar, como quem tem medo de acordar.'),
    say('tome', 'Cheguei anteontem. Fiquei uma hora parado na frente da porta. Quem abriu foi o Téo. Ele me olhou e gritou: "MÃE! TEM UM VOVÔ AQUI FORA!"'),
    say('lucia', 'Eu ia ficar brava. Tinha vinte e sete anos de bronca guardada. Aí vi que ele ainda usava a aliança.'),
    say('tome', 'Ela ficou brava depois. Levou a tarde inteira. Foi a melhor bronca da minha vida.'),
    IF('flag:bastiao_marcha', [N('Ao lado do prato há um tabuleiro de dominó. Do outro lado da mesa, uma caneca cheia em que ninguém toca.'), say('tome', 'É a vez do Leôncio. Trouxe a partida comigo. Ele não ia gostar de deixar pela metade.')], say('tome', 'O Leôncio chega no verão. Diz que me deve uma revanche. Foi ele que ganhou! Acho que só quer provar a sopa.')),
    ['xp', 1200], ['rep', 'pedra', 10], ['loot', 17, 'epico'], ['autosave'], END]),
  IF('flag:bastiao_marcha', say('tome', 'O Téo aprendeu a jogar. De vez em quando ele faz a jogada do Leôncio. Joga muito mal. O Leôncio ia ficar orgulhoso.'), say('tome', 'O Téo está me ensinando a achar cogumelo brilhante. Eu finjo que não enxergo, para ele achar primeiro.')),
];
D.teo = [IF(['qdone:mq5', 'flag:tome_sabe'], [say('teo', 'Você sabia que eu tenho um avô? Ele tem um ELMO! E ronca igual a um urso!'), END]), say('teo', 'Obrigado por me salvar! Nunca mais entro numa caverna sozinho... Só se for com você!')];
D.elina_capela = [
  say('elina', 'Ah! Olá. Sou Elina. A Irmã Maren diz que eu rezo alto demais...'),
  say('elina', 'Você sentiu o tremor? Eu sonhei com ele. Uma luz dourada me chamando pelo nome, e embaixo dela... escuridão. Muita escuridão.'),
  say('elina', 'O Ancião Bram está procurando você, eu acho. Ele estava na praça agora há pouco.'),
];
D.elina_fora = [
  say('elina', '{heroi}! O Ancião contou que você vai investigar os capuzes cinzentos. Por favor, me leve junto!'),
  say('elina', 'Eu sei curar feridas, afastar mortos-vivos e — a Irmã Maren não precisa saber — bato muito bem com esta maça.'),
  ch(['"Será uma honra. Bem-vinda ao grupo."', [['recruit', 'elina'], ['ent', 'elina_capela', 'hide'], say('elina', 'Obrigada! Prometo não rezar alto demais. Bom... vou tentar.'), N('Dica: {t:no menu, na aba Grupo~no menu (Esc), na aba Party}, você organiza o grupo e conversa com os companheiros.'), END]],
     ['"Ainda não. Fique em segurança."', [say('elina', 'Tudo bem... Estarei aqui perto da capela, se mudar de ideia.'), END]]),
];
D.dagna = [
  IF('flag:dagna_conversou', 'menu'),
  ['flag', 'dagna_conversou'],
  say('dagna', 'Hm? Se veio pedir autógrafo, a fila é ali na porta. Se veio me contratar, são 50 de ouro. Adiantado.'),
  ['label', 'menu'],
  ch(['Pagar 50 de ouro.', 'paga', null, 'gold>=50'],
     ['"Queda de braço: se eu ganhar, você vem de graça." (Atletismo)', 'braco', '!flag:dagna_braco'],
     ['"Tem capuzes cinzentos rondando a vila. Isso é maior que dinheiro." (Persuasão)', 'pers', '!flag:dagna_pers'],
     ['"Você vem comigo, e ponto." (Intimidação)', 'intim', '!flag:dagna_intim'],
     ['"Por que largou o último trabalho?"', 'hist'],
     ['"Até mais."', [END]]),
  ['label', 'paga'], ['gold', -50],
  say('dagna', 'Ouro na mão, machado na sua mão... digo, a meu serviço. Vamos.'), ['goto', 'entra'],
  ['label', 'braco'], ['flag', 'dagna_braco'],
  N('Dagna apoia o cotovelo na mesa e sorri torto. Os bêbados da estalagem fazem roda.'),
  ['check', 'atletismo', 13, 'braco_ok', 'braco_no'],
  ['label', 'braco_ok'], say('dagna', 'Ugh! Ninguém me vence desde o Veio Dourado. Tá bom, tá bom — eu vou. De graça. Desta vez.'), ['goto', 'entra'],
  ['label', 'braco_no'], say('dagna', 'Ha! Volte quando tiver músculo. Ou ouro.'), ['goto', 'menu'],
  ['label', 'pers'], ['flag', 'dagna_pers'],
  ['check', 'persuasao', 13, 'pers_ok', 'pers_no'],
  ['label', 'pers_ok'], say('dagna', '...Capuzes cinzentos. Vi gente assim em Drakmor, pagando os capatazes por baixo da mesa. Se é a mesma laia, eu vou. Por conta da casa.'), ['goto', 'entra'],
  ['label', 'pers_no'], say('dagna', 'Discurso bonito. Ainda são 50 de ouro.'), ['goto', 'menu'],
  ['label', 'intim'], ['flag', 'dagna_intim'],
  ['check', 'intimidacao', 15, 'intim_ok', 'intim_no'],
  ['label', 'intim_ok'], say('dagna', 'Hah! Gostei de você. Ninguém fala assim comigo e continua com todos os dentes. Vou junto só para ver no que dá.'), ['goto', 'entra'],
  ['label', 'intim_no'], say('dagna', 'Fofo. Agora sai da minha frente antes que eu fique com raiva.'), ['goto', 'menu'],
  ['label', 'hist'],
  say('dagna', 'Fui escudo de aluguel da Companhia Veio Dourado, nas minas de Drakmor. Um túnel desabou com doze mineiros dentro. Os patrões lacraram a entrada e mandaram seguir cavando em outro lugar.'),
  say('dagna', 'Eu quebrei o nariz do capataz e fui embora. Desde então, não aceito ordem de quem trata gente como ferramenta.'),
  ['goto', 'menu'],
  ['label', 'entra'], ['recruit', 'dagna'], ['ent', 'dagna_inn', 'hide'], END,
];
D.marta = [
  say('marta', 'Boas-vindas ao Javali Dourado! Cama quente por 10 de ouro, ensopado incluso.'),
  ['label', 'm'],
  ch(['Descansar ou salvar (10 de ouro).', [['ui', 'inn', 10], ['goto', 'm']]],
     ['"Algum problema por aqui?"', 'ratos', '!qactive:sq_ratos'],
     ['"O porão está limpo."', 'ratos_ok', 'q:sq_ratos==1'],
     ['"Alguma notícia?"', 'news'],
     ['"Até logo."', [END]]),
  ['label', 'ratos'],
  IF('qdone:sq_ratos', [say('marta', 'Problema nenhum desde que você limpou o porão. Os barris de vinho agradecem!'), ['goto', 'm']]),
  say('marta', 'Ai, nem me fale. Uns guinchos horríveis vêm do porão. Vi um rato do tamanho de um cachorro! E um ainda maior, com uma coroa de palha na cabeça, juro!'),
  say('marta', 'A porta do porão fica nos fundos, à esquerda. Destranquei para você. Se resolver, a casa paga em comida — e em ouro.'),
  ['quest', 'start', 'sq_ratos'], ['flag', 'porao_aberto'], ['goto', 'm'],
  ['label', 'ratos_ok'],
  say('marta', 'Mesmo? O tal Rei dos Ratos? Você é {um herói|uma heroína} de verdade! Tome, é o mínimo.'),
  ['quest', 'done', 'sq_ratos'], ['goto', 'm'],
  ['label', 'news'],
  IF('!qdone:mq1', [say('marta', 'O Gaspar jura que viu capuzes cinzentos no cemitério à meia-noite. Ele também jura que viu um porco voando, então...')], [say('marta', 'Dizem que Valdoria anda agitada: o rei doente, o chanceler mandando em tudo. Política. Prefiro ensopado.')]),
  ['goto', 'm'],
];
D.bebado = [
  say('bebado', 'Hic! Sabe o que eu vi? Capuzes... cinzentos... no cemitério! À meia-noite! Ninguém acredita no Gaspar.'),
  ch(['Pagar uma bebida (5 de ouro).', 'beb', '!flag:gaspar_bebida', 'gold>=5'],
     ['"Eu acredito em você."', [say('bebado', 'Você é a primeira pessoa... hic... que diz isso em anos. Gaspar gosta de você.'), END]],
     ['Deixá-lo em paz.', [END]]),
  ['label', 'beb'], ['gold', -5], ['flag', 'gaspar_bebida'],
  say('bebado', 'Ah, generosidade! Escuta: eles falavam de um tal "Arauto"... e de "rachar a pedra". E um deles tinha um anel com uma mão aberta. Hic.'),
  say('bebado', 'Ah, e tem uma porta escondida no porão daqui... não, espera, essa é a do meu sonho. Esquece.'),
  ['xp', 20],
];
D.tobias = [
  say('tobias', 'Armazém do Tobias! Poções, rações, éter, e equipamento de viagem. Tudo com garantia de... bom, de que eu vendi.'),
  ch(['Comprar e vender.', [['ui', 'shop', 'pc_loja'], END]],
     ['"Alguma novidade?"', [say('tobias', 'O mercador ambulante está acampado nos Campos. Ele tem umas armas à distância que eu não tenho. Concorrência desleal, eu digo!'), END]],
     ['"Até mais."', [END]]),
];
D.hugo = [
  say('hugo', 'Forja do Hugo. Armas, armaduras, escudos. E se trouxer minério, eu aprimoro o que você já tem.'),
  ['label', 'm'],
  ch(['Comprar e vender.', [['ui', 'shop', 'pc_ferreiro'], ['goto', 'm']]],
     ['Aprimorar equipamento.', [['ui', 'shop', { id: 'pc_ferreiro', tab: 'up' }], ['goto', 'm']]],
     ['"Como funciona o aprimoramento?"', [
       say('hugo', 'Cada peça pode ganhar níveis de aprimoramento: +1, +2... Cada nível melhora o ataque das armas ou a proteção das armaduras.'),
       say('hugo', 'O limite depende da raridade: Comum vai até +2, Incomum até +3, Raro até +4, Épico até +5 e Lendário até +6. Os níveis altos pedem Mithril, Fragmentos Arcanos e até Escamas de Dragão.'),
       ['goto', 'm']]],
     ['"Até mais."', [END]]),
];
D.maren = [
  say('maren', 'Que a luz da Aurora ilumine o seu caminho, criança.'),
  ['label', 'm'],
  ch(['Pedir uma bênção (curar o grupo).', [['heal'], ['sfx', 'heal'], say('maren', 'Pronto. Suas feridas se fecham. A Aurora cuida de quem cuida dos outros.'), ['goto', 'm']]],
     ['"Precisa de ajuda?"', 'ervas', '!qactive:sq_ervas'],
     ['Entregar 5 Ervas-lunares.', 'ervas_ok', 'qactive:sq_ervas', 'item:erva_lunar>=5'],
     ['"Fale sobre a Ordem da Aurora."', [say('maren', 'Eram cavaleiros que juraram vigiar a escuridão. Ergueram capelas como esta em cada vila. A Ordem quase sumiu... mas a fé não.'), ['lore', 'aurora'], ['goto', 'm']]],
     ['"Até logo."', [END]]),
  ['label', 'ervas'],
  IF('qdone:sq_ervas', [say('maren', 'Graças às suas ervas, a febre está passando. Obrigada.'), ['goto', 'm']]),
  say('maren', 'Uma febre estranha está se espalhando pela vila. Preciso de Erva-lunar para os remédios — cresce nos Campos e na caverna. Cinco ramos bastam.'),
  ['quest', 'start', 'sq_ervas'], ['goto', 'm'],
  ['label', 'ervas_ok'],
  ['take', 'erva_lunar', 5],
  say('maren', 'Perfeitas! Com isto salvo muitas crianças da febre. A Aurora há de {recompensá-lo|recompensá-la} — e eu também.'),
  ['quest', 'done', 'sq_ervas'], ['goto', 'm'],
];
D.lucia = [
  IF(['!qactive:menino_perdido', '!qdone:menino_perdido'], 'perdido'),
  IF('q:menino_perdido==1', 'volta'),
  IF('qactive:menino_perdido', [say('lucia', 'Por favor, encontre meu Téo! A Caverna dos Vagalumes fica a oeste dos Campos.'), END]),
  ['label', 'anel'],
  IF('item:anel_noivado', 'anel_ok'),
  IF('qactive:sq_anel', [say('lucia', 'Se encontrar o anel da minha mãe... Os ratos da estalagem vivem roubando coisas brilhantes.'), END]),
  IF('!qdone:sq_anel', [
    say('lucia', 'Sabe... eu também perdi o anel de noivado da minha mãe. Ela morreu no inverno passado. Era a única coisa que me restava dela.'),
    say('lucia', 'Os ratos da estalagem vivem roubando coisas brilhantes. Se você o encontrar...'),
    ['quest', 'start', 'sq_anel'], END]),
  IF(['qdone:mq5', 'flag:tome_sabe'], [say('lucia', 'Pus mais um prato na mesa. Um só. Você não imagina o barulho bom que isso faz.'), END]),
  say('lucia', 'Téo não para de falar de você. Obrigada por tudo.'), END,
  ['label', 'anel_ok'],
  IF('!qactive:sq_anel', ['quest', 'start', 'sq_anel']),
  ['take', 'anel_noivado'],
  say('lucia', 'O anel da mamãe! "Ana & Tomé"... Eu achei que nunca mais o veria. Obrigada, obrigada!'),
  ['quest', 'done', 'sq_anel'], END,
  ['label', 'perdido'],
  say('lucia', 'Por favor, me ajude! Meu filho Téo foi atrás de cogumelos brilhantes na Caverna dos Vagalumes ontem e não voltou!'),
  say('lucia', 'A caverna fica a oeste dos Campos. Ela é escura, cheia de morcegos... Por favor!'),
  ['quest', 'start', 'menino_perdido'], END,
  ['label', 'volta'],
  say('teo', 'Mamãe! Eu voltei!'),
  say('lucia', 'Téo! Meu menino! Nunca mais faça isso! ... {heroi}, eu não tenho como pagar o que você fez. Aceite o pouco que tenho.'),
  ['quest', 'done', 'menino_perdido'], ['goto', 'anel'],
];
D.joran = [
  say('joran', 'Hein? Ah, visita! Na minha época, os cavaleiros dourados vinham rezar na Pedra Clara todo ano. Depois pararam de vir, e ninguém mais lembrou por quê.'),
  ['label', 'm'],
  ch(['"Fale mais sobre os cavaleiros."', [say('joran', 'Armaduras que brilhavam como o sol! Diziam que guardavam uma porta que não deve ser aberta. Bobagem de velho, dizem. Hmpf.'), ['lore', 'pedra_clara'], ['goto', 'm']]],
     ['"Precisa de alguma coisa?"', 'cog', '!qactive:sq_cogumelos'],
     ['Entregar 3 Cogumelos Luminosos.', 'cog_ok', 'qactive:sq_cogumelos', 'item:cogumelo_azul>=3'],
     ['"Até mais."', [END]]),
  ['label', 'cog'],
  IF('qdone:sq_cogumelos', [say('joran', 'Meus ossos não rangem mais! Bom, rangem menos.'), ['goto', 'm']]),
  say('joran', 'Preciso de três Cogumelos Luminosos, aqueles azuis da caverna. Faço um tônico que deixa os ossos quietinhos. Você ganha um pouco também!'),
  ['quest', 'start', 'sq_cogumelos'], ['goto', 'm'],
  ['label', 'cog_ok'], ['take', 'cogumelo_azul', 3],
  say('joran', 'Esses mesmos! Tome, alguns frascos do tônico e uma relíquia dos meus tempos de aventura.'),
  ['quest', 'done', 'sq_cogumelos'], ['goto', 'm'],
];
// ============================ CAMPOS E CAVERNA ============================
D.ivo_campo = [
  IF('qdone:lobo_colina', [say('fazendeiro', 'As ovelhas estão em paz! Volte quando quiser, a Rosa faz uma torta de maçã que é uma bênção.'), END]),
  IF('q:lobo_colina==1', [say('fazendeiro', 'Você matou a Presa-Cinzenta?! Aquela fera de olhos roxos? Tome, isto era do meu avô. E todo o meu respeito.'), ['quest', 'done', 'lobo_colina'], END]),
  IF('qactive:lobo_colina', [say('fazendeiro', 'A fera fica no sudeste dos Campos, perto das pedras grandes. Cuidado: ela anda com a matilha.'), END]),
  say('fazendeiro', 'Ei, aventureir{o|a}! Uma fera está matando minhas ovelhas: um lobo enorme, de pelo cinzento e olhos que brilham roxo. Os outros lobos seguem ela.'),
  say('fazendeiro', 'Ela se esconde no sudeste dos Campos. Se der um fim nela, pago bem!'),
  ['quest', 'start', 'lobo_colina'],
];
D.mercador = [
  say('mercador', 'Mercadorias de toda Eldoria! Fundas, arcos, poções e bugigangas. Pechincho com quem tem lábia — o Carisma do seu grupo conta, sabia?'),
  ch(['Ver mercadorias.', [['ui', 'shop', 'mercador'], END]], ['"Até a próxima."', [END]]),
];
D.pedra_teo = [
  IF('qactive:menino_perdido', [N('Atrás da pedra, uma vozinha: "Socorro! Tem alguém aí? A pedra rolou e eu não consigo sair!"')], [N('Uma pedra enorme bloqueia uma passagem estreita.')]),
  ch(['Empurrar a pedra (Atletismo, melhor do grupo).', [['check', 'atletismo', 12, 'ok', 'no', { best: true }]]],
     ['Deixar para depois.', [END]]),
  END,
  ['label', 'ok'], ['sfx', 'push'], ['shake', 3], ['flag', 'pedra_movida'], ['ent', 'cv_pedra', 'hide'],
  N('Com um rangido, a pedra rola para o lado e abre a passagem!'), END,
  ['label', 'no'], N('A pedra mal se mexe. Talvez numa nova tentativa...'),
];
D.teo_caverna = [
  say('teo', 'Você veio me buscar?! Eu achei os cogumelos que brilham, mas aí a pedra rolou e... e eu fiquei com muito medo.'),
  IF('item:flauta_pip', [
    say('teo', 'A minha flauta! Eu deixei cair quando ouvi a pedra. Achei que nunca mais ia ver!'), ['take', 'flauta_pip', 1],
    N('Ele toca três notas. Duas estão certas. A caverna repete todas com carinho.'),
    say('teo', 'Toma, esse é o cogumelo mais brilhante de todos. Eu ia dar pra mamãe, mas ela vai gostar mais de mim.'), ['give', 'cogumelo_azul'], ['xp', 25],
  ]),
  say('teo', 'Vou correr direto pra casa! Prometo! Fala pra mamãe que eu tô bem!'),
  ['flag', 'teo_salvo'], ['quest', 'adv', 'menino_perdido', 1], ['ent', 'cv_teo', 'hide'],
];
// ============================ CRIPTA ============================
D.cripta_boss_antes = [
  N('Diante do selo, um acólito de capuz cinzento entoa uma prece ao contrário. Ossos se juntam ao redor dele, formando um gigante.'),
  say('acolito', 'Tarde demais, intruso! O Arauto prometeu: quando o selo rachar, a Mão Cinzenta verá a paz do Vazio!'),
  say('acolito', 'Guardião, desperte! Proteja o caminho do nosso rei!'),
];
D.cripta_boss_depois = [
  N('O Guardião de Ossos desmorona em uma chuva de pó. O acólito, ferido, rasteja até a parede.'),
  say('acolito', 'Espere! Piedade! Eu... eu só queria que os sonhos parassem. Ele fala comigo todas as noites...'),
  ['label', 'm'],
  ch(['"Fale o que sabe e vá embora."', 'poupa'],
     ['"Fale tudo, ou não sai daqui." (Intimidação)', 'intim', '!flag:acolito_intim'],
     ['Acabar com ele.', 'mata']),
  ['label', 'intim'], ['flag', 'acolito_intim'],
  ['check', 'intimidacao', 12, 'intim_ok', 'intim_no'],
  ['label', 'intim_ok'],
  say('acolito', 'Tá bom! Tá bom! O Arauto se chama Kael. Era um paladino da Aurora! Ele ouve a voz do Rei nos sonhos, como eu... mas ele obedece.'),
  ['lore', 'arauto'], ['goto', 'm'],
  ['label', 'intim_no'], say('acolito', '(Ele treme e se cala, olhando para o selo.)'), ['goto', 'm'],
  ['label', 'poupa'], ['flag', 'acolito_poupado'],
  say('acolito', 'Nós nos chamamos Mão Cinzenta. Recebemos ordens da "Mão" — alguém importante em Valdoria, ninguém sabe quem. E do Arauto, que foi para o oeste, para a floresta.'),
  say('acolito', 'Tome... o medalhão. Não quero mais isso. Nunca mais.'),
  IF('comp:elina', ['aff', 'elina', 2]), IF('comp:dagna', ['aff', 'dagna', -1]),
  ['goto', 'fim'],
  ['label', 'mata'], ['flag', 'acolito_morto'],
  N('O acólito cai em silêncio. Do pescoço dele pende um medalhão de prata com uma mão aberta gravada.'),
  IF('comp:elina', ['aff', 'elina', -2]), IF('comp:dagna', ['aff', 'dagna', 1]),
  ['label', 'fim'],
  ['give', 'medalhao_culto'], ['lore', 'mao_cinzenta'], ['quest', 'adv', 'mq1', 3], ['autosave'],
];
D.selo_pedra = [
  IF('q:mq1>=4', [N('O Selo de Pedra pulsa fracamente. A rachadura não aumentou... por enquanto.'), END]),
  N('O Selo de Pedra é um disco de rocha branca coberto de runas douradas. Uma rachadura escura o atravessa de ponta a ponta.'),
  N('Quando você toca a pedra, o mundo some.'),
  ['sfx', 'dark'], ['shake', 5], ['music', 'final'],
  N('Escuridão. Uma coroa de sombras flutua sobre uma armadura dourada enegrecida. Algo ali dentro respira — lento, imenso.'),
  say('Voz antiga', 'Quinhentos anos... Quinhentos anos de silêncio. Você sente, pequena chama? O frio da paz verdadeira.'),
  say('Voz antiga', 'Os selos caem, um a um. E quando o último cair, eu também vou descansar. Todos vamos.'),
  N('A visão se desfaz. Você está de joelhos diante do selo, com a mão ardendo. Um fragmento de pedra luminosa se soltou da rachadura.'),
  ['music', 'masmorra'],
  ['give', 'fragmento_selo'], ['lore', 'selos'], ['quest', 'adv', 'mq1', 4],
  N('O selo resiste — mas não por muito tempo. É melhor contar tudo ao Ancião Bram.'),
  ['autosave'],
];

// ============================ CONVERSAS COM OS COMPANHEIROS ============================
D.talk_elina = [
  IF('qdone:mq5', [say('elina', 'Conseguimos. A luz dourada dos meus sonhos... acho que era o Aurelion, pedindo ajuda. Ele pode descansar agora.'), END]),
  IF('qactive:mq5', [say('elina', 'O Rei do Vazio foi um cavaleiro da Aurora. Um de nós. Se eu fosse ele... será que eu também teria me perdido?'), END]),
  IF('qdone:mq3', [say('elina', 'Cada selo que cai, eu sinto. Como uma vela se apagando dentro do peito. Vamos impedir os próximos — juntos.'), END]),
  IF('qdone:mq1', [say('elina', 'Valdoria é tão grande! A Irmã Maren dizia que a capela de lá tem vitrais da altura de dez homens. Podemos visitar?'), END]),
  say('elina', 'Estou com medo, {heroi}. Mas a Irmã Maren diz que coragem é ter medo e ir mesmo assim. Então eu vou.'),
  IF('aff:elina>=2', say('elina', 'E... obrigada por ter poupado aquele acólito. Você tem bom coração.')),
];
D.talk_dagna = [
  IF('qdone:mq5', [say('dagna', 'Salvamos o mundo. E agora? Ninguém me ensinou essa parte. ...Vou visitar umas famílias em Drakmor. Sete. Estava devendo.'), END]),
  IF('qdone:mq4', [say('dagna', 'A Companhia Veio Dourado acabou. Os mineiros soterrados podem descansar. Eu... te devo uma, {heroi}. Não espalha que eu disse isso.'), END]),
  IF('qactive:mq4', [say('dagna', 'Drakmor. Faz anos que não piso aqui. Se eu encontrar o Gorm, ele vai precisar de um nariz novo. De novo.'), END]),
  IF('qdone:mq1', [say('dagna', 'Nobres, castelos, tapetes... Valdoria me dá alergia. Fica de olho na bolsa.'), END]),
  say('dagna', 'Escudo erguido, cabeça baixa, e deixa os monstros baterem em mim primeiro. É assim que eu trabalho.'),
];
D.talk_pip = [
  IF('qdone:mq5', [say('pip', 'Carreguei um pedacinho do Vazio no bolso, e ele não fugiu! Foi a coisa mais honesta que eu já levei para casa. Estou até pensando em devolver umas coisas. ALGUMAS.'), END]),
  IF('qdone:mq2', [say('pip', 'Viu a cara do chanceler quando apareceu o livro de contas? Melhor que qualquer moeda que eu já furtei! Bom... quase.'), END]),
  say('pip', 'Sabia que dá para atravessar Valdoria inteira pelos telhados sem tocar o chão? Eu sei. Já fiz. Duas vezes. Fugindo.'),
];
D.talk_isolde = [
  IF('q:sq_grimorio==1', [
    say('isolde', 'Esse é o grimório do meu avô! E está inteiro... quase. Alguém desenhou bigodes no retrato dele. Imperdoável.'),
    ['take', 'grimorio_vantis'], ['flag', 'grimorio_devolvido'], ['quest', 'done', 'sq_grimorio'], ['aff', 'isolde', 2],
    say('isolde', 'Escute isto: "Os selos da Aurora não prendem pedra. Prendem uma alma." Vou precisar ler de novo. Sentada.'), END]),
  IF('qdone:mq5', [say('isolde', 'Já escrevi trinta páginas sobre o que fizemos. Falta explicar como. E por quê. E o que era aquilo. O começo está ótimo.'), END]),
  IF('flag:grimorio_devolvido', [say('isolde', 'O tratado do meu avô fala de "selos de alma". Os cavaleiros não prenderam o Vazio em pedra... prenderam em alguém. Isso me tira o sono.'), END]),
  say('isolde', 'A Academia acha que magia é teoria. Eu acho que é prática. Muita prática. De preferência explodindo coisas que merecem.'),
];
D.talk_rowan = [
  IF('qdone:mq5', [say('rowan', 'Durante anos abri a porta errada todas as manhãs. Agora quero um castelo com menos portas. Vou levar a proposta à princesa.'), END]),
  IF('qdone:mq4', [say('rowan', 'Morvain esteve vinte anos ao lado do rei, e eu nunca vi. Uma capitã que não enxerga a traição na própria sala do trono... Não vou falhar de novo.'), END]),
  say('rowan', 'Juramentos não são palavras, {heroi}. São escolhas que você refaz todo dia. Hoje, escolho proteger você.'),
];
D.talk_lirio = [
  IF('q:sq_cancao==1', [['call', 'cancao_inteira'], END]),
  IF('qdone:mq5', [say('lirio', 'Achei a rima que faltava. Não era "fim". Era "enfim". Uma sílaba a mais, e muda tudo!'), END]),
  IF('qdone:sq_cancao', [say('lirio', '"O rei que virou noite / ergueu a lança contra o frio / e o frio fez morada nele." A canção é sobre o Aurelion. Sempre foi.'), END]),
  say('lirio', 'Toda grande jornada precisa de um bardo. Senão, quem vai exagerar as suas façanhas na taverna?'),
];
D.talk_thalia = [
  IF('qdone:mq5', [say('thalia', 'Ouça. ...Não, não há nada de errado. É só o vento. Faz muito tempo que ele não era só o vento.'), END]),
  IF('qdone:mq3', [say('thalia', 'A floresta chora pelo Selo da Lua. Mas as árvores lembram por mil anos — e lembram de quem lutou por elas.'), END]),
  say('thalia', 'Ouça: o vento está nervoso. Os pássaros pararam de cantar ao norte. O Vazio está perto.'),
];
D.talk_kestrel = [
  IF('qdone:mq5', [say('kestrel', 'Acabou, então. Bom. ...Obrigado. Não me faça dizer de novo.'), END]),
  IF('qdone:sq_cinza', [say('kestrel', 'Cinza está bem. Mancando, mas bem. Ela gosta de você — e ela não gosta de ninguém.'), END]),
  say('kestrel', 'Fala menos, mira mais. É a única regra que eu sigo.'),
];
D.talk_borin = [
  IF('q:sq_irmao==1', [['call', 'dorrik_contar'], END]),
  IF('qdone:mq5', [say('borin', 'HAHA! Engoli um pedaço do Vazio! Desceu gelado e amargo, igual à cerveja da Companhia! Vou abrir uma taverna só para nunca mais beber aquilo!'), END]),
  IF('qdone:sq_irmao', [say('borin', 'Dorrik morreu segurando a viga para os outros fugirem. Teimoso como todo Pedrafunda. Vou beber em honra dele — o barril todo.'), END]),
  say('borin', 'HAHA! Se tem coisa que um Pedrafunda sabe fazer é cavar, beber e quebrar crânios. Nessa ordem. Ou não.'),
];
D.talk_shen = [
  IF('qdone:mq5', [say('shen', 'Aurelion foi meu aluno. O melhor. Hoje, pela primeira vez em quinhentos anos, eu medito em paz.'), END]),
  IF('qactive:mq5', [say('shen', 'Eu treinei o primeiro Guardião, sabia? Ele era gentil. O Vazio não escolhe os maus — escolhe os que carregam demais.'), END]),
  say('shen', 'O punho é como a água: sem forma, sem pressa. Mas a água também derruba montanhas. Quer chá?'),
];
D.talk_nyx = [
  IF('q:sq_divida==1', [['call', 'nyx_paga'], END]),
  IF('qdone:mq5', [say('nyx', 'Eu ainda acordo esperando a voz. Aí não vem nada, e eu fico deitada ouvindo o nada. Recomendo.'), END]),
  IF('!q:sq_divida>=0', [say('nyx', 'Já que vamos andar juntos, é justo avisar: uma coisa do Vazio quer me cobrar um pacto. Mandou um Devorador. Ele está a nordeste do Bastião, fingindo que é uma colina.'), ['quest', 'start', 'sq_divida'], say('nyx', 'Não estou pedindo ajuda. Estou... mencionando.'), END]),
  IF('qdone:sq_divida', [say('nyx', 'Dívida paga. Pela primeira vez em anos, a voz na minha cabeça está quieta. É estranho. É... bom.'), END]),
  say('nyx', 'Não confie em mim. Eu servi a Mão Cinzenta por seis anos. Mas pode confiar no meu ódio por eles.'),
];
D.talk_ezren = [
  IF('qdone:mq5', [say('ezren', 'Agora que o mundo não acabou, preciso de um plano. Pensei em abrir uma padaria. O forno sou eu.'), END]),
  IF('flag:ignaroth_morto', [say('ezren', 'Às vezes ainda procuro a voz dele, lá no fundo. Só acho o eco. Mas é um eco calmo. Obrigado por isso.'), END]),
  IF('flag:ignaroth_purificado', [say('ezren', 'Você poupou Ignaroth. Meu sangue... sinto ele mais calmo. Como se o dragão agradecesse.'), END]),
  say('ezren', 'Quando fico bravo, minhas mãos esquentam. Quando fico MUITO bravo, as coisas pegam fogo. Considere isso um aviso amigável.'),
];
} // fim do escopo

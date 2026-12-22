// =====================================================================
//  ELDORIA · diálogos — depois do fim (missão mq5 concluída)
//  O mundo percebe que a história acabou: cada morador ganha uma fala.
//    troca: muda só a saudação (lojas, serviços e missões continuam)
//    antes: é dito uma vez, e depois vem a conversa de sempre
//    so:    é a conversa inteira (só para quem não tem missão nem loja)
// =====================================================================
{ // escopo próprio
const D = G.D.DLG;
const { say, N, IF, END } = G.D.dlgKit;
function depois(id, modo, quem, primeira, sempre) {
  const d = D[id]; if (!d) throw new Error('depois do fim: não existe o diálogo ' + id);
  const fala = (t) => (typeof t === 'string' ? [say(quem, t)] : t), f = 'fim_' + id;
  const uma = [['flag', f]].concat(fala(primeira));
  if (modo === 'antes') { d.unshift(IF(['qdone:mq5', '!flag:' + f], uma)); return; }
  if (modo === 'so') { d.unshift(IF('qdone:mq5', [IF('!flag:' + f, uma.concat([END]))].concat(fala(sempre || primeira), [END]))); return; }
  const i = d.findIndex((c) => c[0] === 'say' && c[1] === quem); // troca
  if (i < 0) throw new Error('depois do fim: sem saudação em ' + id);
  d[i] = IF('qdone:mq5', [IF('!flag:' + f, uma, sempre ? fala(sempre) : [d[i]])], [d[i]]);
}

// ============================ PEDRA CLARA E ARREDORES ============================
depois('bram', 'so', 'bram', 'Eu ia fazer um discurso. Escrevi três páginas. Aí você entrou pela porta, {inteiro|inteira}, e agora só consigo dizer: que bom que voltou.', 'O chão não treme há dias. Eu acordo de madrugada só para ouvir o silêncio. Vá descansar, {heroi}. É ordem de ancião.');
depois('aldric', 'troca', 'aldric', 'Olhe só essa postura! No primeiro dia você segurava a arma como quem segura um peixe. E o meu joelho parou de avisar chuva. Estou até com saudade dele.', 'Mestre Aldric, às ordens. Agora conto para todo mundo que fui eu que ensinei você. O que vai ser hoje?');
depois('sila', 'troca', 'sila', 'Sabe em que pasta a Guilda arquiva "salvou o mundo"? Eu também não sabia. Abri uma nova. Só tem você lá dentro.', 'Sila, da Guilda. O mundo foi salvo, mas os lobos não leram a notícia. Quer ver os contratos?');
depois('guarda', 'so', 'guarda', 'Alto lá! ...Brincadeira. Eu conto na estalagem que fui eu que mandei você apertar F. Ninguém entende, mas todo mundo bate palma.', 'A Estrada Real está cheia de gente indo e voltando. Nenhum capuz cinzento. Contei duas vezes.');
depois('rosa', 'so', 'rosa', 'O Ivo agora dorme tanto que ronca. Nunca pensei que fosse sentir falta do barulho dos tremores!');
depois('crianca', 'so', 'crianca', 'Eu e o Téo brincamos de vocês! Ele é o Rei do Vazio e eu sou {o herói|a heroína}. Eu digo o nome dele, ele chora de mentirinha, e aí a gente se abraça. O vovô disse que foi assim.');
depois('marta', 'troca', 'marta', 'Hoje o ensopado vem em dobro! A cama continua dez de ouro. Salvar o mundo é lindo, mas eu tenho um telhado para pagar.', 'Boas-vindas ao Javali Dourado! Pus uma placa na sua cama: "Aqui dormiu quem acordou um rei". Dobrou o movimento.');
depois('bebado', 'so', 'bebado', 'Hic. Capuzes no cemitério, eu disse! Agora todo mundo me paga bebida para eu contar a história. É horrível. Tenho que me lembrar dela.', 'O porco voando também era verdade. Hic. Mas essa fica para outro dia.');
depois('tobias', 'troca', 'tobias', 'Armazém do Tobias, fornecedor oficial do fim do fim do mundo! As poções que você usou lá em cima eram minhas, não eram? Diga que eram. Já pintei o cartaz.', 'Armazém do Tobias! Quem salvou o mundo compra aqui. Está no cartaz.');
depois('hugo', 'troca', 'hugo', 'Deixe ver esse fio. ...Hm. Isto aqui bateu em coisa que não existe. Vou ter que inventar um jeito de afiar.', 'Forja do Hugo. Agora só me pedem enxada, dobradiça e ferradura. É um bom sinal. Mas ainda sei fazer espada.');
depois('maren', 'troca', 'maren', [
  say('maren', 'Que a luz da Aurora... não. Hoje é ao contrário. Obrigada por iluminar o caminho dela, criança.'),
  IF('flag:final_dividido', say('maren', 'Às vezes me vem uma tristeza que não é minha. Faço um chá, e ela passa. Acho que é a minha parte. Gosto de poder carregar.')),
], 'Que a luz da Aurora ilumine o seu caminho, criança. E que ele seja bem tedioso por um tempo.');
depois('joran', 'antes', 'joran', 'Hein? Venceu o Rei do Vazio? Na minha época a gente vencia dois antes do almoço. ...Mentira. Parabéns, {filho|filha}.');
depois('ivo_campo', 'antes', 'fazendeiro', 'Nasceram três ovelhas esta semana. Dei o seu nome para uma. Não se ofenda: é a mais teimosa.');
depois('mercador', 'troca', 'mercador', 'Mercadorias de toda Eldoria! Toda mesmo: semana que vem eu subo até o Último Bastião. Nunca pensei que fosse dizer isso sem chorar.', 'Mercadorias de toda Eldoria! Pechincho com quem tem lábia. E com quem salvou os meus fregueses.');
depois('otto', 'troca', 'otto', '{Meu herói|Minha heroína}! A estrada está tão segura que ontem só fui assaltado pelo preço do queijo. Uma maravilha!', '{Meu herói|Minha heroína}! Carroça inteira, cavalos gordos, nenhum bandido a semana toda. Estou até desconfiado.');
depois('peregrina', 'so', 'peregrina', 'Eu caminhava para rezar por um homem que ninguém sabia se tinha morrido. Agora sei o nome e o fim da história. Vou caminhar mesmo assim. Só que mais devagar, para ver a paisagem.');

// ============================ VALDORIA ============================
depois('brann', 'antes', 'brann', 'A guarda inteira quer apertar a sua mão. Organizei uma fila. Quando ela deu a volta no castelo, mandei todo mundo trabalhar.');
depois('guarda_vd', 'so', 'guarda_vd', 'Dizem que quem derrubou o Rei do Vazio é alto como uma torre. ...É você? Ah. Então a torre é modo de dizer.', 'Circulando, {cidadão|cidadã}. ...Desculpe. Força do hábito. Pode ficar parad{o|a} onde quiser.');
depois('guarda_oeste', 'so', 'guarda_vd', 'O portão agora fica aberto dia e noite. Ontem entrou um cervo, deu uma volta no mercado e foi embora. Ninguém teve coragem de revistar.');
depois('guarda_leste', 'so', 'guarda_vd', 'A trilha de Drakmor está livre, e todo dia desce um anão vendendo caneca. Já comprei quatro. Eu nem bebo.');
depois('guarda_castelo', 'so', 'guarda_vd', 'O rei acordou! Passou por aqui descalço, enrolado num cobertor, e perguntou onde ficava a cozinha. Foi o turno mais bonito da minha vida.', 'Pode entrar. O rei está no trono, e hoje ele está mesmo no trono.');
depois('zuleica', 'troca', 'zuleica', 'Querid{o|a}! Pensei em dar desconto para quem salvou o mundo. Aí lembrei que o mundo inteiro é freguês. Vai um abraço, então.', 'Boas-vindas ao Mercado Real, querid{o|a}! Você eu deixo até provar as uvas.');
depois('feirante', 'so', 'Feirante', 'Maçãs de Pedra Clara! Repolhos de Lunaris! E batatas das Terras Corrompidas! Nasceram as primeiras. São meio roxas, mas são honestas!');
depois('pip', 'antes', 'pip', 'Eu disse para todo mundo que quase fui com você. Quase conta, não conta?');
depois('nobre', 'so', 'nobre', 'Morvain? Nunca ouvi falar. Sempre fui contra. Está tudo na minha memória, que anda péssima.', 'Lorde Fennick, da Casa Fennick. Agora nós mesmos pagamos as nossas dívidas. É um horror. Passar bem.');
depois('mendigo', 'so', 'mendigo', [say('mendigo', 'Tuco viu o céu abrir! Tuco contou: quarenta e sete estrelas que não estavam lá! Hoje Tuco não pede moedinha. Hoje Tuco dá.'), N('Ele põe uma moeda na sua mão e fecha os seus dedos em volta dela.'), ['gold', 1]], 'Tuco está economizando. Tuco vai comprar uma luneta.');
depois('odete', 'so', 'odete', '"Foi dormir para que a gente pudesse acordar." Minha avó tinha razão, viu? Devia ter prestado mais atenção nela. Sente-se. Hoje quem conta a história é você.', 'Conte de novo a parte da coroa feia. Eu gosto da parte da coroa feia.');
depois('isolde', 'antes', 'isolde', 'Nenhum livro diz o que fazer depois que um selo deixa de ser necessário. Vou ter que escrever. Posso citar você? Já citei. Dezessete vezes.');
depois('corvina', 'troca', 'corvina', 'A Academia abriu uma cadeira nova: "O Vazio, e Como Conversar com Ele". Falta quem ensine. Pense com carinho. O salário é ruim.', 'Mestra Corvina, da Academia Real. Para você, a minha porta está sempre aberta. A dos outros range.');
depois('estudante', 'so', 'estudante', 'Passei na prova! Perguntaram do que é feito um selo da Aurora. Respondi: "de alguém". A Mestra Corvina ficou um tempão olhando pela janela e me deu nota máxima.');
depois('caio', 'troca', 'caio', 'A catedral lotou. Tive que pedir bancos emprestados à taverna. É a primeira vez em cem anos que faltam velas!', 'Que a Aurora ilumine seu caminho. E obrigado por devolver um nome a ele.');
depois('fiel', 'so', 'Fiel', [IF('flag:mineiros_livres', say('Fiel', 'Ele voltou! Magro, barbudo e falando de dragão, mas voltou! Agora venho rezar só para agradecer. É muito mais rápido.'), say('Fiel', 'Chegou uma carta! Três linhas e um borrão de graxa. É a letra dele! Hoje vim só agradecer.'))]);
depois('hilda', 'troca', 'hilda', 'Fui procurar a patente que você merece. O regulamento acaba uma página antes. Parabéns.', 'Hilda, mestra da Guilda. Os contratos continuam aí. Quem descansa demais enferruja.');
depois('aventureiro', 'so', 'aventureiro', 'Rurik, machado de aluguel. Conselho grátis: se você salvar o mundo, não conte na taverna. Eu só disse que conhecia você, e paguei bebida a noite toda.');
depois('aventureira', 'so', 'aventureira', 'Sel, arqueira. Conselho grátis: os espinheiros de Lunaris estão dando flor. Não corte. Cheire.');
depois('bartolomeu', 'troca', 'bartolomeu', 'Boas-vindas ao Grifo! A placa nova ficou pronta: "Aqui {o herói|a heroína} de Eldoria pediu a conta. E pagou." Raro, viu?', 'Boas-vindas ao Grifo! Cerveja gelada, conversa quente e a mesma canção pela décima vez.');
depois('lirio', 'antes', 'lirio', 'Estou compondo o final. Preciso de uma rima para "vazio". "Frio" já usaram. "Assobio"? ...Alguém assobiou lá em cima? Agora assobiou.');
depois('bebado_vd', 'so', 'Freguês', 'Eu dishe que era o chanshler! Ninguém me ouviu! Agora shou testemunha real. Ganhei uma medalha. Troquei por sherveja. *hic*');
depois('rowan', 'antes', 'rowan', 'Escudo não foi feito para ficar na parede. Da próxima vez que o mundo acabar, me chame.');
depois('soldado', 'so', 'soldado', 'A capitã deu um dia de folga para todo mundo. Um dia inteiro! Ninguém soube o que fazer. Voltamos para o treino depois do almoço.');
depois('vantis', 'antes', 'vantis', 'Você lutou no topo do céu com aço, não foi? Que liga? Não, não me diga, eu descubro sozinho. ...Só me diga se começa com "mi".');
depois('moleira', 'so', 'Moleira Ines', 'Meu marido foi mesmo para Drakmor! Voltou em dois dias, sem ouro e com uma caneca. Diz que lá embaixo faz calor. Eu disse que aqui em cima tem louça.');
D.rei_volta = [
  IF('!flag:rei_volta', [
    ['flag', 'rei_volta'],
    N('O rei está no trono, com um cobertor nos ombros e uma tigela de sopa no colo. Parece mais magro. Parece mais leve.'),
    say('rei', '{heroi}. A minha filha me contou tudo. Duas vezes. Na segunda ela fez as vozes.'),
    say('rei', 'Eu dormi durante a pior parte, e isso ainda me envergonha.'),
    IF('flag:diario_lido', [
      say('rei', 'Ela também me leu o diário de Morvain. Tobias, dezenove anos. Martim, dezessete. Ele serviu à minha mesa por vinte anos, e eu nunca perguntei se tinha filhos.'),
      N('Ele mexe a sopa por um tempo, sem comer.'),
      say('rei', 'Nunca mais vou assinar a palavra "escaramuça".'),
    ], [say('rei', 'Vinte anos com Morvain ao meu lado, e eu nunca perguntei o que ele carregava. Um rei devia perguntar.')]),
    say('rei', 'A Coroa lhe deve mais do que cabe num cofre. Mas o cofre é um começo.'),
    ['gold', 2000], ['rep', 'coroa', 15], ['xp', 800], ['autosave'], END,
  ]),
  say('rei', 'A Lyra continua cuidando de tudo. Eu assino e tomo sopa. Eldoria nunca foi tão bem governada.'),
];

// ============================ LUNARIS ============================
depois('kestrel', 'antes', 'kestrel', 'A floresta voltou a fazer barulho. Barulho bom. Levei três noites para reconhecer.');
depois('raizmestre', 'antes', 'raizmestre', 'Senti... quando o céu abriu. As raízes mais fundas... pararam de ter medo. Demorou... quinhentos anos. Foi... rápido.');
depois('cacador', 'antes', 'cacador', 'Os bichos pararam de fugir para o sul. Agora só fogem de mim, como deve ser. Quer dizer, nem todos. Um texugo levou o meu chapéu.');
depois('faelan', 'troca', 'faelan', 'Vi o céu do norte abrir, daquele galho ali. Deixei cair o arco. Não conte a ninguém. O que quer aprender hoje?');
depois('linn', 'troca', 'linn', 'Contei os bichos de novo. Deu o número certo! Agora a Hilda quer que eu conte as árvores. Alguém me salve.');
depois('druida_guarda', 'so', 'druida', 'Nasceram flores na trilha do norte. Eu não plantei nenhuma. Ninguém plantou.');
depois('elfinha', 'so', 'elfinha', 'Dá para ver a lua no Poço até de dia! Eu dei tchau, e ela tremeu. Disseram que foi o vento. Não foi.');
depois('ancia_lu', 'antes', 'ancia_lu', 'A lua esperou por ele quinhentos anos e nem reclamou do atraso. Agora vou ter que contar tudo de novo, com finais melhores. Que trabalho bom.');
depois('druida_salao', 'so', 'druida', 'A Arquidruida dormiu a noite inteira. A árvore também. Faz dois dias que andamos na ponta dos pés, por hábito.');
depois('iuna', 'troca', 'iuna', 'Aqui não vendemos, trocamos. Você me deu um céu, e eu lhe dou um obrigada. ...Pronto, acabou a promoção. O resto é ouro.');
depois('oren', 'troca', 'oren', 'Hoje pedi licença ao fogo, e ele disse que sim antes de eu terminar a frase. A madeira também está de bom humor. Aproveite.');
depois('hospede_lu', 'so', 'Mercador de Valdoria', 'Vou embora amanhã. ...Sim, eu disse isso antes do fim do mundo também. Mas agora a vista melhorou!');
depois('musgo', 'troca', 'musgo', 'Entre, entre! Salvou o mundo de barriga vazia, aposto. Sente. A sopa sabia que você vinha.');
depois('tecela', 'antes', 'Tecelã Aruê', 'Estou tecendo o céu do norte do jeito que ficou naquela manhã. Já desmanchei quatro vezes. Ainda não existe linha daquela cor.');
depois('astronomo', 'antes', 'Astrônomo Lior', 'Quarenta e sete estrelas que ninguém via há séculos! Estou batizando todas. Uma é sua. Pisca fora do ritmo, mas é simpática.');

// ============================ DRAKMOR ============================
depois('inga', 'antes', 'inga', 'O passo está calmo até para as cabras. Elas não agradecem. Eu agradeço por elas.');
depois('peregrino', 'antes', 'peregrino', 'Ouvi dizer que o mundo quase acabou! Perdi tudo. Eu estava treinando não fazer nada. Acho que finalmente consegui!');
depois('shen', 'antes', 'shen', 'Ele viu a lua? ...Bom. Então eu já posso parar de olhar para ela por ele.');
depois('torvald', 'troca', 'torvald', 'Fui carimbar o seu último contrato, e o carimbo rachou. De emoção. Ou de frio. Aqui nunca se sabe.');
depois('sigrun', 'troca', 'sigrun', 'Quarenta e um anos de machado. Passei o aniversário olhando o céu abrir. Melhor do que bolo. Veio treinar?');
depois('ragna', 'antes', 'mineiro_dk', 'Dá para ver o sol da boca da mina. O sol! A gente parou o turno inteiro só para olhar. Ninguém descontou.');
depois('odd', 'so', 'mineiro2_dk', 'Odd. Continua sendo o meu nome. Ontem suspirei o dia inteiro, de propósito. Ninguém cobrou.');
depois('nim', 'so', 'nim', 'Agora eu sou {o herói|a heroína}! A Bolota é o Rei do Vazio, e eu tenho que dizer o nome dela com carinho! Ela fica rindo e estraga tudo!');
depois('bolota', 'so', 'bolota', 'Eu mandei uma cartinha para o céu. Pedi desculpas pelo barulho, igual ao dragão.');
depois('conselheiro_dk', 'so', 'Conselheiro Ove', 'Eu aconselhei a salvar o mundo. Está na ata. Pela primeira vez na história do clã, alguém ouviu!');
depois('durgan', 'antes', 'durgan', 'A forja não apaga há dias. Hoje olhei pela chaminé e vi um pedaço de azul. Tinha esquecido que a montanha tem lado de fora.');
depois('gilda', 'troca', 'gilda', 'Vela em promoção! Ninguém mais tem medo do escuro. É péssimo para os negócios. Estou muito feliz.');
depois('borin', 'antes', 'borin', 'HAHA! Caiu do céu e nem amassou! Helga! Três canecas! Duas são minhas, e a outra é de quem salvou o mundo!');
depois('bebado_dk', 'so', 'mineiro2_dk', 'Um brinde! A quem voltou, a quem ficou e a quem ainda vai nascer sem saber do que a gente escapou.');
depois('tund', 'troca', 'tund', 'Bem-vindos aos Banhos de Tund! Desde que o céu abriu, a água sai com bolhas. Ninguém sabe por quê. Ninguém quer consertar.');
depois('tova', 'antes', 'tova', 'Agora ponho um prato a mais, para visita. Sente. A visita é você.');
depois('velha_dk', 'so', 'Tia Ingrid', [IF('flag:ignaroth_purificado', say('Tia Ingrid', 'Esta noite o dragão pôs a cabeça para fora e ficou olhando o céu aberto. Desta vez não pediu desculpas. Eu fiquei olhando também.'), say('Tia Ingrid', 'Quando eu era menina, o dragão pediu desculpas pelo barulho. Hoje fui eu que subi até o ninho vazio para pedir. Alguém tinha que pedir.'))]);

// ============================ ÚLTIMO BASTIÃO ============================
depois('caim', 'troca', 'caim', 'Você errou o pé no terceiro degrau do trono. Eu ouvi daqui. Fora isso... foi bonito.', 'Caim, mestre de armas. O mundo acabou de não acabar. Endireite as costas mesmo assim.');
depois('tereza', 'antes', 'tereza', 'Estou derretendo as trancas do portão. Muro sem tranca vira banco de praça. Só falta decidir onde fica a praça.');
}

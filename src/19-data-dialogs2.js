// =====================================================================
//  ELDORIA · diálogos — Região 2: Reino de Valdoria
//  Estrada Real, a capital, o castelo e os Esgotos (Missão 2), mais o
//  retorno a Valdoria na Missão 4.
// =====================================================================
{ // escopo próprio
const D = G.D.DLG;
const { say, N, ch, IF, END } = G.D.dlgKit;

// ============================ ESTRADA REAL ============================
D.emboscada = [
  N('Gritos à frente! Uma carroça tombada bloqueia a estrada. Atrás dela, um homem gorducho se encolhe enquanto bandidos cercam a carga.'),
  say('otto', 'Socorro! Pelos deuses, alguém me ajude! Levaram meus cavalos e agora querem a carga!'),
  say('Bandido', 'Ora, ora. Mais gente para pagar o pedágio do Garra. Larga a bolsa e ninguém se machuca... muito.'),
  ch(['"Saiam da estrada. Agora."', [['battle', 'emboscada_estrada', {}]]],
     ['"O Garra vai receber um recado: a estrada tem dono." (Intimidação)', [['check', 'intimidacao', 14, [N('Dois bandidos trocam olhares e fogem para o mato. Só os mais teimosos ficam.'), ['battle', { group: [['bandido', 5], ['arqueiro', 4]] }, {}]], [say('Bandido', 'Hahaha! Pega eles!'), ['battle', 'emboscada_estrada', {}]]]]]),
  N('O último bandido foge mancando para o mato. O homem gorducho sai de trás da carroça, ainda tremendo.'),
  say('otto', 'Vocês... vocês salvaram a minha vida! E a minha carga! Otto, caravaneiro, ao seu dispor. Tome, é o mínimo.'),
  ['gold', 60], ['give', 'pocao_maior', 2], ['xp', 150], ['rep', 'coroa', 3], ['flag', 'emboscada_ok'],
  say('otto', 'Esse bando é do Garra. Ele acampa a nordeste daqui, numa clareira cercada de estacas. O Sargento Brann, em Valdoria, paga bem pela cabeça dele.'),
  ['autosave'],
];
D.otto = [
  say('otto', '{Meu herói|Minha heroína}! Enquanto arrumo a carroça, quer dar uma olhada no que sobrou? Preço de amigo.'),
  ['label', 'm'],
  ch(['Ver mercadorias.', [['ui', 'shop', 'mercador'], ['goto', 'm']]],
     ['"Que notícias traz de Valdoria?"', 'news'],
     ['"Boa viagem, Otto."', [END]]),
  ['label', 'news'],
  say('otto', 'O Rei Aldren anda doente. Quem manda de verdade é o Chanceler Morvain — homem educado, mas com olhos de quem conta moedas.'),
  say('otto', 'E a princesa, a Lyra, vive metida em lugares onde princesa nenhuma deveria estar. Dizem que até nos esgotos!'),
  ['goto', 'm'],
];
D.peregrina = [
  say('peregrina', 'Paz para você, viajante. Caminho até a Catedral da Aurora, em Valdoria, para acender uma vela pelo Primeiro Cavaleiro.'),
  ch(['"Primeiro Cavaleiro?"', [say('peregrina', 'Aurelion. Dizem que ele fundou a Ordem da Aurora e salvou o mundo há quinhentos anos. Ninguém sabe como ele morreu. Ninguém sabe nem se morreu.'), ['lore', 'aurora']]],
     ['"Algo estranho na estrada?"', [say('peregrina', 'Ao norte da estrada há uma pedra antiga que canta quando o vento passa. Os velhos dizem que ela guarda versos de uma canção esquecida.')]],
     ['"Boa caminhada."', [END]]),
];
D.estrofe1 = [
  IF('flag:estrofe1', [N('A Pedra Cantante assobia baixinho com o vento. Você já copiou os versos dela.'), END]),
  N('Uma pedra alta, crivada de furos. Quando o vento passa, ela canta uma nota longa e triste.'),
  N('Na base, versos gastos: "O rei que virou noite / ergueu a lança contra o frio / e o frio fez morada nele."'),
  ['give', 'estrofe', 1], ['flag', 'estrofe1'], ['xp', 60],
  IF('!qactive:sq_cancao', N('Você copia os versos. Talvez algum bardo saiba o que significam.')),
];
D.garra_antes = [
  N('Um homenzarrão com um machado de lenhador se levanta da fogueira. Correntes de prata, tiradas de caravanas, tilintam no seu peito.'),
  say('Garra', 'Mais heróis querendo a recompensa do Brann? A cabeça do Garra vale caro, sabia? E a de vocês, vale o quê?'),
  ch(['"Vale o suficiente para acabar com você."', [END]],
     ['"Devolva o que roubou e vá embora." (Persuasão)', [['check', 'persuasao', 17, [say('Garra', '...Hah. Quase me convenceu. Quase.'), END], [say('Garra', 'Devolver? Eu? HAHAHA!'), END]]]]),
];

// ============================ VALDORIA · PORTÕES E RUAS ============================
D.brann = [
  IF('qdone:sq_garra', 'pos'),
  IF('q:sq_garra==1', 'recompensa'),
  IF(['qactive:sq_garra', '!flag:garra_morto'], [say('brann', 'O acampamento do Garra fica a nordeste da Estrada Real, numa clareira cercada de estacas. Volte com a cabeça dele. Figurativamente. Ou não.'), END]),
  say('brann', 'Alto! Sargento Brann, Guarda Real. Boas-vindas a Valdoria, coração do reino.'),
  IF('qactive:mq2', say('brann', 'Uma carta para o rei? O castelo fica no fim da avenida, ao norte. Os guardas da porta vão deixar você passar.')),
  IF('flag:garra_morto', 'ja_morto'),
  say('brann', 'Se procura trabalho honesto: há uma recompensa pelo chefe bandido Garra. O bando dele ataca caravanas na Estrada Real.'),
  ch(['"Eu cuido do Garra."', [['quest', 'start', 'sq_garra'], say('brann', 'Ótimo. Ele acampa a nordeste da estrada. Leve gente boa.'), END]],
     ['"Agora não."', [END]]),
  ['label', 'ja_morto'],
  say('brann', 'Espera... um garoto veio correndo dizer que o acampamento do Garra virou cinzas. Foi você? Pela Coroa! Isso merece recompensa, mesmo sem contrato.'),
  ['quest', 'start', 'sq_garra'], ['quest', 'done', 'sq_garra'], END,
  ['label', 'recompensa'],
  say('brann', 'O Garra, derrotado! A estrada vai ficar segura pela primeira vez em meses. Aqui está a recompensa — e a gratidão da Guarda.'),
  ['quest', 'done', 'sq_garra'], END,
  ['label', 'pos'],
  IF('q:mq4==4', [say('brann', 'Cultistas no castelo! Eles vieram pelos esgotos e pelo portão norte ao mesmo tempo. Vá, eu seguro a rua!'), END]),
  say('brann', 'A estrada está tranquila graças a você. Os mercadores até voltaram a cantar. Mal, mas cantam.'),
];
D.guarda_vd = [
  IF('q:mq4==4', [say('guarda_vd', 'O castelo! A Mão Cinzenta tomou o castelo! Precisamos de toda espada que houver!'), END]),
  IF('qdone:mq4', [say('guarda_vd', 'Depois da traição do chanceler, a princesa dobrou a guarda. Ninguém entra sem ser revistado. Nem os gatos.'), END]),
  say('guarda_vd', 'Circulando, cidadão. Valdoria dorme em paz graças à Guarda Real.'),
];
D.guarda_oeste = [
  IF('flag:portao_oeste', [say('guarda_vd', 'O portão está aberto por ordem da princesa. Mas cuidado: a Floresta de Lunaris anda cheia de criaturas corrompidas. Eu não iria antes do nível 9.'), END]),
  say('guarda_vd', 'Ordens do Chanceler Morvain: ninguém sai para a Floresta de Lunaris. Criaturas corrompidas por toda parte. Volte com uma ordem real.'),
];
D.guarda_leste = [
  IF('flag:portao_leste', [say('guarda_vd', 'A trilha para Drakmor sobe pelas montanhas. Neve, yetis e um troll que cobra pedágio na ponte. Eu esperaria o nível 12, no mínimo.'), END]),
  say('guarda_vd', 'Trilha de Drakmor interditada pela Coroa. Avalanches, yetis... e a Companhia Veio Dourado não gosta de curiosos.'),
];
D.guarda_castelo = [
  IF('q:mq2==1', [say('guarda_vd', 'Uma carta do Ancião de Pedra Clara? Pode entrar. Sua Majestade recebe peticionários na sala do trono — se o chanceler deixar.'), END]),
  IF('q:mq2==2', [say('guarda_vd', 'A princesa? Ela passa as tardes nos jardins reais, a leste do castelo. Entrada pela cerca do sul.'), END]),
  IF('q:mq4>=4', [say('guarda_vd', 'O rei dorme um sono do qual nenhum curandeiro consegue acordá-lo. Veneno de alquimista. Covardia.'), END]),
  say('guarda_vd', 'O castelo de Valdoria. Quinhentos anos sem cair. E não vai ser hoje.'),
];
D.zuleica = [
  say('zuleica', 'Boas-vindas ao Mercado Real, querid{o|a}! Poções, éteres, mantos, anéis... e o melhor preço de Eldoria, segundo eu mesma.'),
  ['label', 'm'],
  ch(['Ver mercadorias.', [['ui', 'shop', 'vd_mercado'], ['goto', 'm']]],
     ['"Alguma fofoca boa?"', 'fofoca'],
     ['"Até mais."', [END]]),
  ['label', 'fofoca'],
  IF('!qdone:mq2', say('zuleica', 'Uns sujeitos de capuz cinzento compram óleo de lamparina aos montes e somem na descida dos esgotos, ali do lado. Ninguém faz isso para passear.'), say('zuleica', 'Com a seita fora dos esgotos, os ratos voltaram a ser só ratos. Graças a você, querido.')),
  ['goto', 'm'],
];
D.feirante = [
  say('Feirante', 'Maçãs de Pedra Clara! Repolhos de Lunaris! Batatas... de algum lugar! Armas? Não, não, armas é com o Vantis, no sudoeste.'),
];
D.pip = [
  IF('flag:pip_conversou', 'm'),
  ['flag', 'pip_conversou'],
  N('Um garoto magrelo esbarra em você e pede desculpas com um sorriso largo demais.'),
  say('pip', 'Opa, foi mal! Ei, você é nov{o|a} na cidade, né? Pip, ao seu dispor. Conheço cada beco, telhado e bueiro de Valdoria.'),
  ['label', 'm'],
  ch(['"Acho que sua mão está no meu bolso." (Percepção)', 'pega', '!flag:pip_teste'],
     ['"Um guia que conhece os esgotos? Venha comigo."', 'chama'],
     ['"Quem é você, afinal?"', 'quem'],
     ['"Até mais, Pip."', [END]]),
  ['label', 'pega'], ['flag', 'pip_teste'],
  ['check', 'percepcao', 13, 'pega_ok', 'pega_no'],
  ['label', 'pega_ok'],
  say('pip', '...Tá, tá! Ninguém nunca me pegou assim. Toma de volta. E olha, quem tem olho bom desse jeito merece um ladrão honesto do lado.'),
  ['xp', 40], ['goto', 'chama'],
  ['label', 'pega_no'],
  IF('gold>=15', [['gold', -15], N('Só mais tarde você percebe a bolsa mais leve. 15 moedas a menos.')]),
  say('pip', 'Bolso? Que bolso? Bom, se precisar de um guia, é só chamar!'), ['goto', 'm'],
  ['label', 'quem'],
  say('pip', 'Cresci nos telhados. Pai? Nunca vi. Mãe? Vendia flores até a febre levar. Desde então eu... redistribuo riqueza.'),
  say('pip', 'Mas uma coisa eu não faço: ficar quieto quando gente de capuz cinzento sequestra criança de rua para os esgotos. Eu vi. Ninguém acredita em mim.'),
  ['goto', 'm'],
  ['label', 'chama'],
  say('pip', 'Sério? Uma aventura de verdade? Com heróis e tudo? Pode contar comigo! Eu cuido das fechaduras, você cuida dos monstros.'),
  ['recruit', 'pip'], ['ent', 'pip_mercado', 'hide'], END,
];
D.pregoeiro = [
  IF('qdone:mq5', [say('pregoeiro', 'Ouçam, ouçam! Os céus do norte clarearam! O Rei do Vazio caiu, e Eldoria canta o nome {doheroi}!'), END]),
  IF('qdone:mq4', [say('pregoeiro', 'Ouçam! O Chanceler Morvain é declarado traidor da Coroa! A Princesa Lyra governa como regente enquanto o rei dorme!'), END]),
  IF('qdone:mq3', [say('pregoeiro', 'Ouçam! O Selo da Lua foi destruído em Lunaris! A Coroa reabre a trilha de Drakmor para os heróis do reino!'), END]),
  IF('qdone:mq2', [say('pregoeiro', 'Ouçam! A Guarda Real descobre uma seita nos esgotos! Cidadãos, denunciem capuzes cinzentos!'), END]),
  say('pregoeiro', 'Ouçam, ouçam! Sua Majestade, o Rei Aldren, segue em repouso. O Chanceler Morvain governa em seu nome. Impostos sobem dez por cento!'),
];
D.nobre = [
  say('nobre', 'Lorde Fennick, da Casa Fennick. Sim, *aquela* Casa Fennick. Não? Hm. Provincianos.'),
  ch(['"Ouvi dizer que o chanceler é muito generoso com seus amigos." (Intuição)', [['flag', 'fennick_ok'], ['check', 'intuicao', 14, [say('nobre', '...Generoso? Morvain paga as dívidas de metade do conselho. Ninguém pergunta de onde vem o ouro. Eu certamente não pergunto. Passar bem!'), ['xp', 50]], [say('nobre', 'Generoso é pouco! Um homem admirável. Passar bem.')]]], '!flag:fennick_ok'],
     ['"Passar bem, milorde."', [END]]),
];
D.mendigo = [
  say('mendigo', 'Uma moedinha pro Tuco? Tuco vê coisas. Tuco sabe coisas.'),
  ch(['Dar 5 de ouro.', [['gold', -5], ['flag', 'tuco_ajudado'], IF('comp:elina', ['aff', 'elina', 1]), say('mendigo', 'Deuses te abençoem! Escuta: lá embaixo, nos esgotos, tem uma comporta que só abre com duas válvulas. Uma no ninho dos ratos, outra do outro lado da cisterna. Tuco já dormiu lá. Tuco sabe.'), ['xp', 30]], 'gold>=5', '!flag:tuco_ajudado'],
     ['"Hoje não, Tuco."', [END]]),
];
D.odete = [
  say('odete', 'Ah, um rosto novo! Sente-se, sente-se. Velha Odete conhece Valdoria desde que o rei usava fraldas.'),
  ch(['"O que acha do Chanceler Morvain?"', [say('odete', 'Hm. Chegou na corte há vinte anos, vindo de lugar nenhum. E sabe o que é estranho? Não envelheceu um dia. Eu envelheci por nós dois.'), IF('!flag:odete_lore', [['flag', 'odete_lore'], ['xp', 40]])]],
     ['"E a estátua da praça?"', [say('odete', 'Aurelion, o Primeiro Cavaleiro. Minha avó dizia que ele não morreu: que "foi dormir para que a gente pudesse acordar". Bonito, né? Não faço ideia do que significa.')]],
     ['"Tenho que ir, dona Odete."', [END]]),
];
D.crianca_vd = [
  IF('qdone:mq5', [say('Menino', 'Quando eu crescer vou ser igual a você! Já tenho até uma espada de pau!'), END]),
  say('Menino', 'Quando eu crescer vou ser cavaleiro da Aurora! A minha avó diz que eles não existem mais. Mas a minha avó também diz que cenoura faz enxergar no escuro.'),
];

// ============================ CASTELO ============================
D.rei = [
  IF('q:mq2==1', 'carta'),
  IF('q:mq2==4', 'provas'),
  IF('qdone:mq2', 'pos'),
  N('O Rei Aldren tosse sem parar. O chanceler ao lado dele ergue a mão antes que você fale.'),
  say('morvain_npc', 'Sua Majestade não recebe ninguém sem audiência marcada. Volte outro dia.'), END,
  ['label', 'carta'],
  N('O Rei Aldren está pálido, com olheiras fundas. Ao lado do trono, um homem de vestes rubras e cabelos prateados observa você com um sorriso educado.'),
  say('morvain_npc', 'Chanceler Morvain. Sua Majestade está cansado, então sejamos breves. O que traz?'),
  N('Você entrega a carta do Ancião Bram e conta sobre os tremores, o Guardião de Ossos e o Selo de Pedra rachado.'),
  ['take', 'carta_bram'],
  say('rei', '...Bram. Lembro dele, das caçadas com meu pai. Um homem sério. Se ele diz que viu um selo rachado, eu acredito.'),
  say('morvain_npc', 'Majestade, com todo o respeito: selos, reis de sombra... são histórias de aldeia. Pedra Clara treme porque fica sobre cavernas. Nada mais.'),
  IF('item:medalhao_culto', [
    ch(['Mostrar o Medalhão da Mão Cinzenta.', [['flag', 'medalhao_mostrado'], N('Você ergue o medalhão de prata. Por um instante, o sorriso do chanceler congela. Só por um instante.'), say('morvain_npc', 'Uma bijuteria de seita barata. Há dezenas dessas no mercado.'), say('rei', 'Dezenas? Então o problema é maior do que pensei, Morvain.'), ['rep', 'coroa', 3]]],
       ['Guardar o medalhão.', [N('Você decide não mostrar o medalhão. Ainda.')]]),
  ]),
  say('rei', 'Minha filha anda dizendo coisas parecidas. Capuzes cinzentos, ouro sumindo do tesouro... Lyra está nos jardins, a leste do castelo. Fale com ela, {heroi}. Diga que fui eu que mandei.'),
  say('morvain_npc', 'Majestade, a princesa precisa de descanso, não de aventureiros...'),
  say('rei', 'Basta, Morvain. Está decidido.'),
  ['quest', 'adv', 'mq2', 2], ['autosave'], END,
  ['label', 'provas'],
  N('A corte inteira está reunida: nobres, guardas, o chanceler ao lado do trono.'),
  ch(['Apresentar o Livro de Contas diante de toda a corte.', 'publico'],
     ['"Preciso falar com a princesa antes."', [say('rei', 'Como quiser. Ela está nos jardins.'), END]]),
  ['label', 'publico'],
  N('Você ergue o livro cifrado e conta tudo: os esgotos, a Irmã Vesper, os pagamentos secretos com o selo do tesouro real.'),
  N('Murmúrios correm pela sala. Um nobre derruba a taça. O chanceler fica muito, muito quieto.'),
  say('rei', 'Ouro do MEU tesouro pagando uma seita? Debaixo do MEU castelo?'),
  say('morvain_npc', 'Uma vergonha, Majestade! Permita que eu mesmo conduza a investigação. Não descansarei até que cada traidor seja encontrado. Cada um.'),
  say('rei', 'Que assim seja. E você, {heroi}: o reino lhe deve. Aceite este escudo, que pertenceu à minha família. E vá aonde o livro aponta.'),
  ['give', 'egide_valdoria'], ['flag', 'provas_entregues'], ['rep', 'coroa', 10],
  ['call', 'fim_mq2'], END,
  ['label', 'pos'],
  IF('qactive:mq3', [say('rei', 'Lunaris... os druidas sempre foram estranhos, mas leais. Ajude-os, {heroi}. O Portão Oeste está aberto por minha ordem.'), END]),
  IF('qactive:mq4', [say('rei', 'Drakmor. A Companhia Veio Dourado paga impostos altos... talvez altos demais para uma mina honesta. Cuidado lá em cima.'), END]),
  say('rei', 'Valdoria tem uma dívida com você, {heroi}. Não esquecerei.'),
];
D.morvain = [
  IF('q:mq2<=3', [say('morvain_npc', 'Pedra Clara, selos, profecias... Eldoria sobreviveu quinhentos anos sem precisar de lendas. Volte para a sua vila, {herói|heroína}. Lá você é útil.'), END]),
  IF('flag:provas_entregues', [say('morvain_npc', 'Uma seita nos esgotos, pagos com ouro do tesouro... Terrível. Pode ter certeza de que pessoalmente cuidarei para que paguem. Todos eles.'), END]),
  IF('qdone:mq2', [say('morvain_npc', 'A princesa anda cheia de ideias estranhas ultimamente. Cuidado com as companhias dela, {herói|heroína}. Algumas ideias são... contagiosas.'), END]),
  say('morvain_npc', 'Sim?'),
];
D.lyra = [
  IF('q:mq2==2', 'conhece'),
  IF('q:mq2==3', [say('lyra', 'A descida dos esgotos fica ao lado do mercado, a sudeste. Volte {inteiro|inteira} — eu ainda não terminei de desconfiar de todo mundo.'), END]),
  IF('q:mq2==4', 'livro'),
  IF('q:mq4==5', 'taverna'),
  IF('qdone:mq4', 'regente'),
  IF('qactive:mq3', [say('lyra', 'Os druidas de Lunaris não confiam em ninguém de Valdoria. Diga que vai em meu nome — e que a Coroa está do lado deles, desta vez.'), END]),
  IF('qactive:mq4', [say('lyra', 'A Companhia Veio Dourado... os pagamentos do livro passam pelas contas dela. Descubra o que eles estão cavando, {heroi}.'), END]),
  say('lyra', 'Sim?'), END,
  ['label', 'conhece'],
  N('Uma jovem de cabelos dourados poda uma roseira com uma adaga — não com uma tesoura.'),
  say('lyra', 'Meu pai mandou você? Então finalmente alguém de fora acredita em mim. Princesa Lyra. Pode esquecer as reverências.'),
  IF('flag:medalhao_mostrado', say('lyra', 'Soube do medalhão. Você viu a cara do chanceler? Eu vi. Eu sempre vejo.')),
  say('lyra', 'Há meses, ouro some do tesouro real em pequenas quantias. Ninguém liga para pequenas quantias. Eu ligo.'),
  say('lyra', 'Segui o rastro até homens de capuz cinzento. Eles entram nos esgotos pela descida ao lado do mercado. Tem algo lá embaixo — e tem alguém aqui em cima pagando por isso.'),
  say('lyra', 'Tome a chave da comporta. A Capitã Rowan me emprestou... mais ou menos. Encontre provas. Livros, cartas, qualquer coisa com nomes.'),
  ['give', 'chave_esgoto'], ['quest', 'adv', 'mq2', 3], ['autosave'], END,
  ['label', 'livro'],
  say('lyra', 'Você voltou! E esse livro... deixe-me ver.'),
  ch(['Entregar o livro à princesa, em segredo.', 'segredo'],
     ['"Prefiro mostrar ao rei, diante de toda a corte."', [say('lyra', 'Diante da corte? Se o traidor estiver na sala... ele vai saber que sabemos. Mas também não vai poder fingir que nada aconteceu. A escolha é sua.'), END]]),
  ['label', 'segredo'],
  N('Lyra folheia o livro devagar. Ela conhece a cifra — foi ela que a ensinou aos escribas do tesouro, anos atrás.'),
  say('lyra', 'Pagamentos com o selo do tesouro real. Só três pessoas têm a chave do cofre: meu pai, eu... e o chanceler.'),
  say('lyra', 'Ainda não é prova suficiente para derrubar Morvain. Ele tem metade do conselho no bolso. Vou guardar isto e continuar cavando, em silêncio.'),
  say('lyra', 'Obrigada, {heroi}. Tome: eram as botas da minha mãe. Ela dizia que quem as calça nunca se perde no caminho de casa.'),
  ['give', 'botas_andarilho'], ['flag', 'livro_com_lyra'], ['rep', 'coroa', 5],
  ['call', 'fim_mq2'], END,
  ['label', 'taverna'],
  N('No canto mais escuro da taverna, uma figura encapuzada ergue o rosto. É Lyra, com fuligem no rosto e uma adaga no colo.'),
  say('lyra', 'Você voltou. Graças à Aurora.'),
  say('lyra', 'Foi Morvain. Ele envenenou meu pai — não para matar: um sono alquímico do qual ninguém o acorda. Depois abriu os portões do castelo para a seita.'),
  say('lyra', 'Ele roubou a Coroa-Chave do cofre. Pensei que fosse só uma joia antiga... mas os registros da Ordem dizem que ela abre o último selo, na Cidadela do Vazio.'),
  IF('flag:provas_entregues', say('lyra', 'Você mostrou o livro à corte, e ele ficou encurralado. Não se culpe: um rato encurralado morde, mas pelo menos agora todos sabem quem ele é.'), say('lyra', 'Eu guardei o livro em segredo, esperando a prova perfeita. Esperei demais. Se eu tivesse mostrado ao meu pai...')),
  say('lyra', 'Ele fugiu para o norte, para as Terras Corrompidas. O único caminho é pela floresta de Lunaris, depois do Bosque do Selo. A Comandante Ysolde, do Último Bastião, mandou corvos pedindo ajuda.'),
  say('lyra', 'Leve esta carta para Ysolde. E, {heroi}... traga a Coroa-Chave de volta. Ou destrua. Só não deixe ele usar.'),
  ['give', 'carta_lyra'], ['flag', 'terras_abertas'],
  ['quest', 'done', 'mq4'], ['quest', 'start', 'mq5'], ['autosave'], END,
  ['label', 'regente'],
  IF('qdone:mq5', [say('lyra', 'Meu pai acordou ontem. A primeira coisa que perguntou foi por você. A segunda foi por sopa. Prioridades de rei.'), END]),
  say('lyra', 'Governar é pior do que lutar. Pelo menos numa luta dá para ver de onde vem a facada. Vá, {heroi}. O norte precisa mais de você do que este trono.'),
];
D.fim_mq2 = [
  N('Entre as páginas cifradas, um nome se repete: "o Arauto", que segue para a Floresta de Lunaris para "romper a Lua" — o Selo da Lua, guardado pelos druidas do Círculo.'),
  IF('flag:provas_entregues',
    say('rei', 'Abram o Portão Oeste! {heroi}, avise a Arquidruida Sylvara, na Aldeia da Lua. E leve a Capitã Rowan, se ela quiser ir: é a melhor espada da minha Guarda.'),
    say('lyra', 'Abri o Portão Oeste em nome do meu pai. Avise a Arquidruida Sylvara, na Aldeia da Lua. E leve a Capitã Rowan, se ela quiser ir: é a melhor espada da Guarda.')),
  ['flag', 'portao_oeste'], ['quest', 'done', 'mq2'], ['quest', 'start', 'mq3'], ['autosave'],
];
D.castelo_ataque = [
  N('Fumaça sobe do castelo. Corpos de guardas cobrem a escadaria, e homens de capuz cinzento guardam as portas.'),
  say('Inquisidor', 'Ora, {o herói|a heroína} de Pedra Clara. O Chanceler mandou lembranças. E disse para não deixarmos sobrar nada de você.'),
];
D.castelo_depois = [
  N('O último cultista cai. Da porta do castelo, um guarda ferido se arrasta até vocês.'),
  say('guarda_vd', 'O rei... envenenado! Não acorda! E o chanceler... foi ele, foi tudo ele! Fugiu pelo portão norte com a seita!'),
  say('guarda_vd', 'A princesa escapou. Alguém a viu correndo para a Taverna do Grifo, disfarçada.'),
  ['quest', 'adv', 'mq4', 5], ['autosave'],
];
D.mensageiro_vd = [
  say('mensageiro', '{Herói|Heroína}! Graças aos deuses! O castelo foi tomado pela Mão Cinzenta! Dizem que o chanceler... que o próprio chanceler abriu as portas!'),
  say('mensageiro', 'Corra para o castelo, no fim da avenida! A guarda não vai aguentar muito tempo!'),
];

// ============================ ACADEMIA, CATEDRAL, GUILDA ============================
D.isolde = [
  IF('q:sq_grimorio==1', 'entrega'),
  IF('qdone:sq_grimorio', 'junta'),
  IF('qactive:sq_grimorio', [say('isolde', 'O grimório do meu avô tem capa de couro azul e um fecho de prata. Está em algum lugar dos esgotos. Por favor.'), END]),
  say('isolde', 'Hm? Ah. Desculpe, eu estava calculando a trajetória de uma bola de fogo. Isolde Vantis. Sim, filha do armeiro. Não, eu não faço espadas.'),
  say('isolde', 'Grimórios estão sumindo da biblioteca da Academia. Os mestres fingem que não. Eu segui as pegadas de lama: elas vão até a descida dos esgotos.'),
  say('isolde', 'Um deles é o tratado do meu avô sobre selos arcanos. Se cair nas mãos erradas... Pode procurar por mim?'),
  ch(['"Vou encontrar o grimório."', [['quest', 'start', 'sq_grimorio'], say('isolde', 'Obrigada! Capa azul, fecho de prata. E cuidado: quem rouba livros de magia geralmente sabe usá-los.'), END]],
     ['"Por que não vem comigo procurar?" (Arcanismo)', [['flag', 'isolde_teste'], ['check', 'arcanismo', 14, [say('isolde', 'Você entende de magia de verdade! Então sabe que dois conjuradores valem por cinco. Tudo bem, eu vou — e procuramos juntos.'), ['quest', 'start', 'sq_grimorio'], ['recruit', 'isolde'], ['ent', 'isolde', 'hide']], [say('isolde', 'Hm. Talvez depois. Primeiro preciso ver se você sabe a diferença entre um feitiço e um truque de taverna.')]]], '!flag:isolde_teste'],
     ['"Agora não."', [END]]),
  ['label', 'entrega'],
  say('isolde', 'O grimório! Você achou! E está inteiro... quase. Alguém desenhou bigodes no retrato do meu avô. Imperdoável.'),
  ['take', 'grimorio_vantis'], ['flag', 'grimorio_devolvido'], ['quest', 'done', 'sq_grimorio'],
  ['label', 'junta'],
  say('isolde', 'Li o tratado de novo. Meu avô escreveu que os selos da Aurora não prendem só pedra... prendem uma alma. Preciso ver isso de perto.'),
  ch(['"Então venha comigo."', [say('isolde', 'Achei que nunca ia pedir. Deixe-me pegar meus livros. Todos eles. Não, não dá para levar menos.'), ['recruit', 'isolde'], ['ent', 'isolde', 'hide'], END]],
     ['"Outro dia."', [END]]),
];
D.corvina = [
  say('corvina', 'Mestra Corvina, da Academia Real. Ensino jovens magos a não explodirem a si mesmos. Com sucesso razoável.'),
  ['label', 'm'],
  ch(['"Quero redistribuir pontos."', [['ui', 'trainer'], ['goto', 'm']]],
     ['"Alguma dica sobre magia?"', [say('corvina', 'Magias de área são ótimas contra grupos, mas custam caro. Contra um chefe sozinho, gaste em dano concentrado e em efeitos que tiram turnos: atordoar, amedrontar, paralisar.'), say('corvina', 'E lembre-se: o atributo de conjuração define acerto e a CD das suas magias. Inteligência para magos, Sabedoria para clérigos e druidas, Carisma para bardos, feiticeiros, bruxos e paladinos.'), ['goto', 'm']]],
     ['"Até logo, mestra."', [END]]),
];
D.estudante = [
  say('estudante', 'Shh! Estou estudando para a prova de Abjuração. Se eu reprovar de novo, vou ter que limpar os caldeirões. De novo.'),
];
D.caio = [
  say('caio', 'Que a Aurora ilumine seu caminho. Sou o Irmão Caio. Se estão feridos, a catedral cuida de todos, sem cobrar nada.'),
  ['label', 'm'],
  ch(['Pedir cura para o grupo.', [['heal'], ['sfx', 'heal'], say('caio', 'Pronto. Corpo inteiro, alma descansada.'), ['goto', 'm']]],
     ['"O que era a Ordem da Aurora?"', [say('caio', 'Cavaleiros que juraram vigiar os selos. A Ordem se desfez com os séculos. Restou o Último Bastião, ao norte, e esta catedral, que ninguém mais visita.'), ['lore', 'aurora'], ['goto', 'm']]],
     ['"Obrigad{o|a}, irmão."', [END]]),
];
D.fiel = [
  say('Fiel', 'Venho rezar todo dia pelo meu filho. Ele foi trabalhar nas minas de Drakmor e parou de escrever. A Companhia diz que está tudo bem. A Companhia sempre diz isso.'),
];
D.hilda = [
  say('hilda', 'Hilda, mestra da Guilda dos Aventureiros de Valdoria. Se quer ouro, glória ou cicatrizes interessantes, veio ao lugar certo.'),
  ['label', 'm'],
  ch(['Ver o quadro de contratos.', [['ui', 'guild', { town: 'valdoria' }], ['goto', 'm']]],
     ['"Como funcionam as patentes?"', [say('hilda', 'Cada contrato entregue rende pontos. Bronze, Prata, Ouro, Platina, Adamante. Patente alta abre contratos melhores — e faz os taverneiros te servirem primeiro.'), ['goto', 'm']]],
     ['"Algum conselho?"', [say('hilda', 'Contratos de caça contam inimigos de qualquer lugar, desde que o contrato esteja ativo. Pegue antes de sair, não depois. E não aceite trabalho da Companhia Veio Dourado sem ler as letras miúdas.'), ['goto', 'm']]],
     ['"Até mais."', [END]]),
];
D.aventureiro = [
  say('aventureiro', 'Rurik, machado de aluguel. Conselho grátis: nas Montanhas de Drakmor, leve roupa quente e um curandeiro. Os yetis batem com força e o frio bate mais.'),
];
D.aventureira = [
  say('aventureira', 'Sel, arqueira. Conselho grátis: na floresta de Lunaris há espinheiros corrompidos bloqueando trilhas. Fogo resolve. Força bruta às vezes também. E druidas conversam com eles, acredita?'),
];

// ============================ TAVERNA, QUARTEL, FORJA ============================
D.bartolomeu = [
  say('bartolomeu', 'Boas-vindas ao Grifo! Cerveja gelada, cama macia e nenhuma pergunta. Quarto por 20 de ouro.'),
  ['label', 'm'],
  ch(['Descansar ou salvar (20 de ouro).', [['ui', 'inn', 20], ['goto', 'm']]],
     ['"Algum boato?"', 'boato'],
     ['"Até mais."', [END]]),
  ['label', 'boato'],
  IF('!qdone:mq2', say('bartolomeu', 'Boato? A princesa anda fazendo perguntas sobre o tesouro real. E o chanceler anda fazendo perguntas sobre a princesa. Eu sirvo cerveja e fico quieto.')),
  IF(['qdone:mq2', '!qdone:mq3'], say('bartolomeu', 'Dizem que os druidas de Lunaris fecharam a floresta. Ninguém entra, ninguém sai. Só lobos com olhos roxos.')),
  IF(['qdone:mq3', '!qdone:mq4'], say('bartolomeu', 'Mineiros de Drakmor que passam por aqui não gostam de falar do "túnel lacrado". Pagam a conta e vão embora. Pagam bem, pelo menos.')),
  IF('qdone:mq4', say('bartolomeu', 'A princesa se escondeu aqui, naquele canto. Vou mandar fazer uma placa: "Aqui a Regente bebeu água". Ela não bebeu cerveja, uma pena.')),
  ['goto', 'm'],
];
D.cancao_inteira = [
  N('Você entrega as três estrofes. Lírio as lê em silêncio. É a primeira vez que você o vê fazer qualquer coisa em silêncio.'),
  say('lirio', '"O rei que virou noite / ergueu a lança contra o frio / e o frio fez morada nele."'),
  say('lirio', '"Sete pedras, sete portas / sete juras de cavaleiro / guardam o sono do primeiro."'),
  say('lirio', '"Não o acordem com espadas / nem o chorem com sinos. / Digam o nome dele, e ele se lembra."'),
  N('Ele toca a canção inteira, devagar. No fim, a última corda continua vibrando sozinha, como se alguém, muito longe, respondesse.'),
  IF('qdone:mq5', say('lirio', 'E você disse o nome. Quinhentos anos de canção, e a última estrofe era só um pedido.'), say('lirio', 'Não é uma lenda. É um pedido. Alguém escreveu isto para que um dia dissessem o nome dele. ...Guarde isso com você. Acho que vai ser importante.')),
  say('lirio', 'Ganhei este alaúde de um mestre que me disse: "Só passe adiante quando ouvir a canção inteira." Achei que ele estava bêbado. Tome.'),
  ['take', 'estrofe', 3], ['give', 'alaude_ecos'], ['quest', 'done', 'sq_cancao'], IF('comp:lirio', ['aff', 'lirio', 3]), ['autosave'],
];
D.lirio = [
  IF('q:sq_cancao==1', [['call', 'cancao_inteira'], ['goto', 'convite']]),
  IF('qactive:sq_cancao', [say('lirio', 'As estrofes! Uma na Estrada Real, outra nos esgotos, a terceira em Lunaris. Vamos?'), ['goto', 'convite']]),
  say('lirio', 'Ah, um público! Lírio, bardo, poeta, sedutor de plateias e eventualmente de taverneiros. Quer ouvir uma canção?'),
  ch(['"Toque algo."', [N('Lírio dedilha o alaúde. A melodia é bonita e estranhamente triste, como se faltassem pedaços.'), say('lirio', 'Faltam pedaços, sim! É uma canção antiga sobre "o rei que virou noite". Só sei a melodia. As palavras estão gravadas em pedras pelo reino.'), ['goto', 'pede']]],
     ['"Agora não."', [END]]),
  ['label', 'pede'],
  say('lirio', 'Dizem que há três estrofes: uma numa pedra que canta na Estrada Real, outra nos esgotos daqui, e a última na Floresta de Lunaris. Me ajuda a encontrá-las?'),
  ch(['"Vamos atrás dessa canção."', [['quest', 'start', 'sq_cancao'], ['goto', 'convite']]],
     ['"Talvez depois."', [END]]),
  ['label', 'convite'],
  ch(['"Por que não vem comigo?"', [say('lirio', 'Achei que nunca ia convidar! Um bardo precisa estar onde as histórias acontecem. E você, {meu amigo|minha amiga}, é uma história ambulante.'), ['recruit', 'lirio'], ['ent', 'lirio', 'hide'], END]],
     ['"Fique aqui por enquanto."', [END]]),
];
D.bebado_vd = [
  say('Freguês', 'Shabe o que eu vi? Um homem de capa vermelha... entrando nos eshgotos... de madrugada. Parecia o chanshler. Mas o chanshler não ia nos eshgotos, né? Né? *hic*'),
];
D.rowan = [
  IF('qdone:mq2', 'junta'),
  say('rowan', 'Capitã Rowan, da Guarda Real. Se veio reclamar de impostos, o balcão é no castelo. Se veio reclamar da Guarda... o balcão também é no castelo.'),
  say('rowan', 'Sem ordens diretas da Coroa, não posso deixar a cidade. Mas fico de olho em você, forasteir{o|a}. No bom sentido. Por enquanto.'), END,
  ['label', 'junta'],
  say('rowan', 'A princesa me contou tudo. Uma seita debaixo do nosso castelo, e eu juramentada para protegê-lo... Isso não vai ficar assim.'),
  ch(['"Venha comigo, capitã."', [say('rowan', 'Juro proteger você como protejo a Coroa. Com escudo, lâmina e teimosia.'), ['recruit', 'rowan'], ['ent', 'rowan', 'hide'], END]],
     ['"Valdoria precisa de você aqui."', [say('rowan', 'Se mudar de ideia, estarei no quartel.'), END]]),
];
D.soldado = [
  say('soldado', 'A capitã treina a gente desde o nascer do sol. Ontem ela derrubou três de nós com um escudo. Só com o escudo.'),
];
D.vantis = [
  IF('q:sq_goblins==1', 'goblins_ok'),
  say('vantis', 'Vantis, mestre armeiro. Aço de Drakmor, couro de Lunaris, preço de Valdoria. E aprimoro qualquer peça — se você trouxer minério.'),
  ['label', 'm'],
  ch(['Ver armas e armaduras.', [['ui', 'shop', 'vd_armas'], ['goto', 'm']]],
     ['Aprimorar equipamento.', [['ui', 'shop', { id: 'vd_armas', tab: 'up' }], ['goto', 'm']]],
     ['"Precisa de ajuda com algo?"', 'goblins', '!qactive:sq_goblins'],
     ['"Até mais."', [END]]),
  ['label', 'goblins'],
  IF('qdone:sq_goblins', [say('vantis', 'As ferramentas voltaram, os goblins não. Negócio perfeito.'), ['goto', 'm']]),
  say('vantis', 'Goblins! Roubaram martelos, tenazes e até a minha bigorna pequena, a de estimação. Estão escondidos no bosque a oeste da Estrada Real.'),
  say('vantis', 'Acabe com seis deles e eu pago em ouro e minério. Minério que você vai trazer de volta para eu aprimorar suas coisas. Ciclo perfeito.'),
  ['quest', 'start', 'sq_goblins'], ['goto', 'm'],
  ['label', 'goblins_ok'],
  say('vantis', 'Seis goblins a menos! E a minha bigorna de estimação? ...Não? Bem. O ouro é seu mesmo assim.'),
  ['quest', 'done', 'sq_goblins'], ['goto', 'm'],
];
D.moleira = [
  say('Moleira Ines', 'Meu marido vive dizendo que vai pra Drakmor ficar rico. Eu digo que se ficar rico lá embaixo, que mande o ouro e fique por lá mesmo.'),
];

// ============================ ESGOTOS ============================
D.estrofe2 = [
  IF('flag:estrofe2', [N('A placa de pedra está muda. Você já copiou os versos dela.'), END]),
  N('Entre caixotes podres, uma placa de pedra muito mais antiga que os esgotos. Alguém a trouxe para cá — ou a cidade cresceu por cima dela.'),
  N('Os versos dizem: "Sete pedras, sete portas / sete juras de cavaleiro / guardam o sono do primeiro."'),
  ['give', 'estrofe', 1], ['flag', 'estrofe2'], ['xp', 80],
];
D.vesper_antes = [
  N('Uma mulher de cabelos prateados reza diante de um altar improvisado. Velas roxas iluminam um mapa de Eldoria marcado com sete círculos.'),
  say('vesper_npc', 'A Mão disse que você viria. {O herói|A heroína} de Pedra Clara, que poupa e mata conforme o vento.'),
  IF('flag:acolito_poupado', say('vesper_npc', 'O menino que você deixou viver na cripta... ele voltou para nós chorando. Fraco. A misericórdia é a doença do seu mundo.'), say('vesper_npc', 'O menino da cripta tinha dezesseis anos, sabia? Ele só queria que os sonhos parassem. Você os fez parar.')),
  say('vesper_npc', 'O Vazio não é morte, {herói|heroína}. É paz. Sem fome, sem guerra, sem reis. Deixe-me mostrar.'),
];
D.vesper_depois = [
  N('Irmã Vesper cai de joelhos. As velas roxas se apagam uma a uma.'),
  say('vesper_npc', 'Não importa... A Mão está mais perto do trono do que vocês imaginam... e o Arauto já partiu para a Lua...'),
  N('Na escrivaninha de Vesper, entre cartas queimadas, você encontra um livro de contas cifrado. Algumas páginas trazem o selo do tesouro real.'),
  ['give', 'livro_contas'], ['quest', 'adv', 'mq2', 4], ['lore', 'mao_cinzenta'],
  IF('comp:pip', say('pip', 'Ei, aquela cela ali... crianças de rua! Eu disse que eles levavam gente para cá! Abre, abre! ...Tudo bem, pessoal, acabou. Vamos para casa.')),
  ['autosave'],
];
} // fim do escopo

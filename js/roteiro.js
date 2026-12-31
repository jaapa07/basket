// The script of the second half of the story. The format is explained at the top of saga.js.
const Roteiro = String.raw`
== partida | Parte 2: A camisa 17

@fala lurdes | Fale com a Vó Lurdes
lurdes: Senta aqui. Quer dizer, fica em pé mesmo, que eu não trouxe cadeira.
lurdes: Lembra do nome escrito na bola? A tinta apagou quase toda, mas ainda dá para ler o número.
*: Você vira a bola contra a luz das cinco da tarde. Dezessete.
? lurdes: Camisa 17 dos Ponteiros. A melhor que já pisou nesta praça. / Quem era? > Era e é. Chama Céu. E liga para mim toda manhã. / Vó... é a minha mãe? > Ah, você já sabia! Eu ensaiei um suspense tão bom.
lurdes: A sua mãe, sim. Ela saiu da vila naquela noite, com o ônibus do Juca, de cidade em cidade.
lurdes: Em cada uma ela deixou um cartão-postal. "Para quem chegar com a bola."
? lurdes: Ninguém chegou. Até hoje ninguém tinha a bola. / Por que ela não me contou? > Eu perguntei. Ela disse que ia contar "já já". Isso faz uns oito anos. / Onde ela trabalha, afinal? > Com atendimento telefônico, ela diz. De um lugar alto. Com pouca gravidade. Eu achei que fosse modo de dizer.
lurdes: O primeiro cartão ficou aqui na vila. O problema é que eu guardei muito bem guardado.

@ronda lurdes | Pergunte pela vila sobre o cartão
lurdes: Guardei tão bem que não faço ideia de onde está. Emprestei para alguém. Ou alguém emprestou para mim.
lurdes: Pergunta para o Coco, para o Seu Zé e para a Dona Marta. Um deles sabe. Os outros dois vão falar assim mesmo.
> coco: Cartão? Eu usei um cartão para calçar a mesa quatro! // Não, esse era o cardápio. Mas a sua mãe... ela pedia misto-quente sem queijo e sem presunto. // Era pão. Eu cobrava como pão. Boa cliente.
> ze: Eu coleciono figurinha, não cartão. É outra categoria. Tem gente que mistura. Eu não falo com essa gente. // Mas lembro da Céu. Ela trocou uma figurinha rara por um chiclete. O chiclete era para o seu Vito.
> marta: O cartão da Lurdes? Ela me deu para marcar a página de uma receita. Aí eu emprestei a receita para o Seu Tomé. // Ele não cozinha. Ele queria saber como se pronuncia "ensopado".
--
lurdes: O Tomé! Claro! Ele usou de isca.

@fala tome | Procure o Seu Tomé no porto
tome: Usei de isca, não. Usei de companhia.
tome: O cartão ficou dez anos aqui no balde, do lado do peixe que eu não pesquei.
? tome: A sua mãe sentava aqui e perguntava se o peixe ia demorar. / E demorava? > Eu dizia: "já já". Ela ria. Depois aprendeu a dizer igual. Culpa minha. / O senhor jogou com ela? > Eu passava e fechava os olhos. Quando abria, já era cesta.
tome: Toma. Está meio úmido. Está com cheiro de paciência.
carta: Vila Aro, 17 e pouco :: "Oi, você que está com a bola! Fui ali rapidinho. Prometi dar um pulo em cada cidade da Liga e volto já já. Se demorar, me procura. Começa pelo lugar onde ninguém levantou da cama. Céu, 17."
tome: "Rapidinho." Dez anos. Tem peixe mais rápido.

@time teo | Vença os Sub-10 da Praça e entre de vez na Liga | time=sub10
teo: Vocês vão viajar? Para jogar na LIGA?
pepe: A gente também é da Liga! A gente é o décimo nono! Ou o vigésimo! Depende do dia!
lis: Para viajar, tem que passar pela gente. É regra. Eu escrevi agora.
--
teo: Podem ir. Tragam lembrancinha.
lis: E tragam a mãe.

@fala juca | Fale com o Juca do Ônibus
juca: A Céu? A Céu sentou no banco 17! Pagou com um passe sem olhar. Acertou a minha testa.
juca: Ela desceu em todas as paradas. Em todas falou a mesma coisa: "me esperem, volto já já".
? juca: E sabe o que as cidades fizeram? / Esperaram? > ESPERARAM! O Vale parou de acordar. O Arraial parou de almoçar. Ninguém quis começar a próxima hora sem ela. / Pararam o relógio? > Pararam TUDO! Povo educado demais. Dá nisso.
juca: Não foi feitiço, não. Foi gente dizendo "só mais um pouquinho" durante dez anos.
depois: Com licença. Ouvi a palavra "esperar"? Que palavra LINDA.
depois: Dr. Depois. Aluguel de cadeiras de espera. Já tem senha?
senha: Senha noventa e nove mil, quatrocentos e doze. Aguarde ser chamado.
fila: Eu sou o Fila. Pode ficar atrás de mim. Todo mundo fica.
? depois: Vocês não estão pensando em fazer os relógios ANDAREM, estão? Seria péssimo para os negócios. / Estamos, sim. > Que afobação. Fique com o meu cartão. Ele está em branco. Eu preencho depois. / Que cadeira feia. > É reclinável até certo ponto. O ponto é nenhum.
juca: Esse homem aluga cadeira em cinco cidades. Se o tempo anda, ninguém mais precisa sentar.
juca: Sobe! Próxima parada: Vale do Bocejo. Lá são sete da manhã desde sempre.

== vale | Parte 2: Vale do Bocejo | vale

@fala filo | Fale com a Dona Filó
filo: Bom dia. Ainda é bom dia. É sempre bom dia. Eu não aguento mais bom dia.
? filo: Vocês vieram dormir ou acordar? / Acordar todo mundo. > Que ambição linda. Vou até abrir o segundo olho. / Conhece a Céu, camisa 17? > A moça que ia dar um pulo? O pulo dela foi alto. Ainda não desceu.
filo: Ela passou aqui às sete em ponto e disse: "Não levanta ainda não, que eu volto já já para o café".
filo: Aí a gente ficou deitado. Por educação.
filo: O cartão dela está guardado no galo. Não DENTRO do galo. O galo toma conta. E o galo só abre o bico quando o sol sobe.
filo: E o sol só sobe se o Vale acordar. Está vendo o tamanho do problema?

@acha filo | Ache as folhas de hortelã | item=i_leaf; n=7; nome=Hortelã
filo: Para acordar gente, precisa de chá forte. Para chá forte, precisa de hortelã.
filo: Nasce por aí, onde ninguém pisa. Ninguém pisa em lugar nenhum, então nasce em todo lugar.
filo: O cachorro ajuda. Ele tem cara de quem fareja hortelã.
--
filo: Sete folhas! Que cheiro! Meu nariz acordou primeiro que eu.
filo: Agora só preciso de alguém que faça o chá sem dormir em cima do bule. Já aconteceu. Foi quente.

@ronda filo | Entregue o chá para quem está cochilando
filo: O bule está pronto. Leva uma xícara para o Nico, uma para a Dita e uma para o Vini.
filo: Se eles perguntarem que horas são, muda de assunto.
> nico: Humm... mais cinco minutinhos... // Isso é hortelã? HORTELÃ? // Eu lembrei do meu nome inteiro! É Nicodemo! Preferia ter continuado dormindo.
> dita: Eu não estava dormindo. Eu estava descansando a parte da frente dos olhos. // UAU. Que chá é esse? Eu estou enxergando AS CORES.
> vini: Eu sonhei que alguém me trazia chá. Aí alguém me trouxe chá. // Então agora eu não sei se acordei. Me belisca. AI. Acordei.
--
filo: Três acordados! No último século a média era meio.

@time gal | Vença o Café com Leite | time=cafe
gal: Eu senti o cheiro da hortelã daqui. É concorrência. Mas é uma concorrência gostosa.
gal: Quer acordar o Vale? Começa acordando o meu time. Na quadra a gente só bebe suor.
--
gal: Agora sim: olho aberto, coração batendo, café esfriando. Sinal de que o tempo está pensando em andar.

@corre pingo | Corrida do pão quentinho com o Pingo | n=9
pingo: Eu entrego pão! Saio às seis e cinquenta e nove e nunca chego, porque nunca dá sete e um!
pingo: O pão está quente há dez anos. É o pão mais quente do mundo. Me ajuda a entregar?
pingo: Passa em todas as marcas antes que ele esfrie. Agora que o Vale está acordando, ele PODE esfriar!
--
pingo: ENTREGUE! Você ouviu? O moço disse "obrigado"! Eu esperei dez anos por esse obrigado!
pingo: Estava meio duro. Ele roeu. Mas agradeceu.

@fala zeca | Ouça o galo com o Zeca
zeca: O galo... cof... o galo está com a voz por um fio. Ele canta a mesma nota desde aquele dia.
tiao: Ele não pode parar. Se ele parar, a manhã acaba sem ter começado.
? zeca: A gente se reveza para ele descansar. Eu faço o "cocori". O Tião faz o "có". / E a Dita? > A Dita faz o drama. / Isso é um time! > É um coral. O time é à tarde. Nunca é à tarde.
depois: Que cena comovente. Já pensaram em gravar esse galo? Eu alugo gravações.
depois: Vocês descansam, o galo repete, a manhã não acaba. E as cadeiras continuam ocupadas.
zeca: Sai daqui, homem do paletó!
senha: Senha errada.
? depois: Façamos assim. Ganhem do meu time e eu devolvo o apito do galo. Perdão, eu disse "devolvo"? / Você ROUBOU o apito! > Peguei emprestado. Devolvo depois. É o meu nome. / Fechado. > Ótimo. Vamos marcar para outro dia. Não? Hoje? Que falta de costume.

@jogo depois | Jogue contra a Sala de Espera | ids=depois,senha,fila; n=Sala de Espera; v=4.6; sk=.26; c1=#8a8a72; c2=#ffe23a; speed=.86; extra=stl:4; regra=Jogo devagar: ninguém corre muito. Extra: roube 4 bolas.
depois: A quadra está nas minhas condições. Tudo um pouco mais devagar. Sem pressa. Sem pressa nenhuma.
--
depois: Isso foi... pontual. Que sensação horrível.
fila: Doutor, a gente perde quando chega a nossa vez?
depois: A nossa vez não chega NUNCA, Fila. É o modelo de negócio.
zeca: O APITO! Vem cá, galo! Mostra para eles!

@time zeca | Vença o Galo Rouco | time=galo
zeca: Com o apito, o galo consegue afinar. Mas ele só confia em quem joga com vontade.
zeca: Mostra a sua, que a gente mostra a nossa. Bem alto. Cof.
--
zeca: Ele afinou! Ouviu? Ele fez "cocoriCÓ"! Dez anos sem o "có" no lugar certo!

@treino tiao | Acorde as redes com o Tião | de=mista; faz=5; em=8; nome=Bom dia, rede
tiao: Rede também dorme. Quer ver? Faz tempo que essa aí não faz "chuá".
tiao: Uma cesta de cada lugar. Quando ela acordar, você vai ouvir.
--
tiao: CHUÁ! Bom dia, rede! Ela bocejou. Rede boceja, sabia? É aquela balançadinha.

@esconde filo | Ache quem voltou para a cama
filo: Tenho uma notícia boa e uma ruim. A boa: o Vale acordou.
filo: A ruim: três voltaram para a cama. E mudaram a cama de lugar.
filo: O Dodô, o Vini e o Nico estão deitados por aí, no mato. Acha eles antes que peguem no sono de verdade.
> dodo: Como você me achou? Eu estava disfarçado de pedra. // Eu ronco? Pedra não ronca. Anotado.
> vini: Eu só vim conferir se a grama estava confortável. Está. Recomendo. // Tá bom, tá bom, já levantei. Olha. Um joelho. Dois joelhos.
> nico: Nicodemo não está. Deixe recado após o bocejo. // Aaaaaah... Tá. Você venceu.
--
filo: Todo mundo em pé ao mesmo tempo! Eu devia tirar uma foto. Se eu tivesse acordado cedo para comprar uma câmera.

@duelo vini | Mostre ao Vini que acordar vale a pena | ids=vini; v=4.9; sk=.35; ate=7; quadra=vale; grav=.6; reach=.6; regra=Um contra um nas nuvens: o ar está mais leve do que nunca.
vini: Eu levanto se você me responder uma coisa. O que tem acordado que é melhor do que voar no sonho?
? vini: No sonho eu enterro de olho fechado. / Aqui dá para enterrar também. > Acordado? Duvido. Me mostra. / No sonho não tem torcida. > ...É. No sonho é bem quietinho. Me mostra essa torcida.
--
vini: Eu enterrei. Eu caí. DOEU. É muito melhor que sonho!
vini: No sonho nada dói e ninguém ri junto.

@fala luma | Fale com a Luma sobre o sonho da Céu
luma: Eu sonho com ela, sabia? Com a sua mãe. O mesmo sonho, faz dez anos.
luma: Ela está num lugar muito alto, sozinha, falando. E ninguém responde.
? luma: No sonho ela diz as horas. Sempre as mesmas. / Que horas ela diz? > "Dezesseis horas e cinquenta e nove minutos". Com uma voz triste e muito educada. / Ela parece bem? > Parece com alguém que está esperando a ligação de alguém. Que também está esperando.
luma: Eu nunca quis acordar porque queria descobrir o fim do sonho.
luma: Mas acho que o fim não está no sonho. Está com você.

@time luma | Vença Os Cochilos | time=cochilo
luma: Última partida antes do dia nascer. Se vocês ganharem, eu acordo. Prometo. De verdade. Os dois olhos.
--
luma: Abri. Olha. Um... e dois.
luma: O mundo é TÃO nítido. Vocês sempre foram assim, cheios de borda?

@enterra filo | Puxe o sol para cima com enterradas | nota=62
filo: O sol está ali, ó. Na beiradinha. Falta um empurrão.
filo: Diz a lenda que, quando alguém enterra bem forte, a terra treme e o sol sobe um dedo. A lenda sou eu. Inventei no café.
filo: Três enterradas bonitas. Vale tudo: mola, giro, moinho.
--
filo: SUBIU! Um dedo! Dois! Ou eu que encolhi!

@jogo filo | Vença o Despertador, o time da cidade toda | ids=nico,dita,dodo; n=Despertador; v=5.6; sk=.42; c1=#ffb52e; c2=#7a2a14; ate=15; seg=150; extra=dnk:4; regra=O último jogo da manhã. Extra: enterre 4 vezes com o time.
filo: Falta o último aperto. O Vale inteiro quer jogar. Juntou um de cada time.
nico: A gente fez um uniforme! Cor de gema!
dita: Se a gente jogar acordado, os três ao mesmo tempo, o sol não vai ter coragem de ficar deitado.
--
dita: Olha para trás. OLHA PARA TRÁS!
filo: O galo abriu o bico. O cartão!
carta: Vale do Bocejo, 7h00 :: "Oi, você da bola! Que lugar gostoso para dormir. Quase fiquei. Prometi à Dona Filó que voltava para o café, então diz a ela para esquentar o leite. Agora estou indo para um lugar onde o almoço não acaba. Aprendi um drible novo no ônibus. Já já te mostro. Céu, 17."
filo: Ela não voltou para o café. Mas mandou você. Vou contar como metade.

== arraial | Parte 3: Arraial do Meio-Dia | arraial

@fala quinca | Fale com o Seu Quinca
quinca: Opa! Chegaram bem na hora do almoço! Aqui todo mundo chega bem na hora do almoço!
? quinca: Tem arroz, feijão, farofa. Faz dez anos que tem arroz, feijão, farofa. / Obrigado, estou sem fome. > Que frase bonita. Eu não falo essa frase desde 2016. / Aceito! > É o primeiro prato alegre que eu sirvo em muito tempo. Os outros eu sirvo suspirando.
quinca: A Céu almoçou naquela mesa. Raspou o prato e disse: "Não tira a mesa não, Seu Quinca, que eu volto já já para a sobremesa".
quinca: Então eu não tirei a mesa. E ninguém pôde sair do almoço. E o sol ficou ali, parado, esperando o pudim.
quinca: O cartão dela está embaixo da fogueira da festa. E a festa só começa à noite. Aqui não tem noite.
? quinca: Está vendo? / Precisamos de uma hora depois do meio-dia. > UMA hora! Só uma! Eu nem sou exigente! / Precisamos de sombra. > Sombra! Palavra tão bonita que dá sede.

@acha rita | Ache os isotônicos que a Rita escondeu do sol | item=i_bottleB; n=8; nome=Isotônico
rita: Eu enterrei garrafinhas por aí para ficarem frescas. Aí eu esqueci onde. Aí eu desenhei um mapa. Aí o sol apagou o mapa.
rita: Se achar, traz? O time inteiro está jogando à base de caldo de feijão.
--
rita: Está morno. Está PERFEITO. Você não sabe o que é caldo de feijão no segundo tempo.

@time xande | Vença o Pé de Moleque | time=moleque
xande: Bebi água. Estou me sentindo injusto. Quer jogar contra mim assim mesmo?
tonico: O doce está na mesa. Quem ganhar quebra. Com o dente ou com a mão, a gente não julga.
--
tonico: Ganharam o doce! Boa sorte com o doce. Sério. Boa sorte.
xande: Eu mastigo o mesmo pedaço desde terça. Era terça quando parou.

@corre tonho | Convide o Arraial para a festa com o Tonho | n=10
tonho: A festa está marcada para "hoje à noite". Os convites estão prontos. Ninguém entregou, porque a noite não vem mesmo.
tonho: Mas e se vier? Já pensou, vir a noite e não ter ninguém de chapéu?
tonho: Corre em todas as barracas! No sol! Eu ia junto, mas alguém tem que ficar na sombra. Que não existe. Eu fico em espírito.
--
tonho: Todo mundo convidado! O Seu Quinca perguntou o traje. Eu disse "roupa". Ele achou ousado.

@fala zefa | Veja o que a Zefa achou na barraca
zefa: Olha o que apareceu na minha barraca de milho. Uma cadeira.
zefa: Bege. Reclinável até nenhum ponto. E um papel: "Sente-se. A tarde já vem."
? zefa: Tem uma em cada barraca. Metade do Arraial já sentou! / É o Dr. Depois. > O homem do paletó? Ele cobra por HORA! E aqui a hora não acaba nunca! / Que golpe. > É. Meu tio está devendo quatro milhões de moedas. Ele só queria descansar o joelho.
fila: Moça, a fila do milho é aqui?
zefa: Não tem fila.
fila: Agora tem.
*: Quarenta pessoas se formam atrás dele em sete segundos.

@esconde zefa | Tire a turma das cadeiras de espera
zefa: Três jogadores sentaram e sumiram. Quem senta naquilo perde a vontade de levantar. É a almofada. Ela concorda com você.
zefa: Acha o Tonico, a Nara e o Caju. Puxa pela mão se precisar.
> tonico: Só mais um minutinho... a cadeira disse que eu mereço. // Espera. Cadeira não fala. // Vou pensar nisso em pé.
> nara: Me deixa. Eu achei uma cadeira virada para onde VAI ter sombra. // Tá, eu ouvi o que eu disse. Levanta, Nara. Levantei.
> caju: Senha quarenta. Estão chamando a trinta e nove. Desde ontem. Não tem ontem. // ESPERA. Não tem ontem! Eu fui ENROLADO!
--
zefa: Todo mundo em pé! E o meu tio devolveu a cadeira. Devolveu rápido: arremessou.

@jogo senha | Jogue contra a Sala de Espera no pior sol do mundo | ids=senha,depois,fila; n=Sala de Espera; v=6; sk=.42; c1=#8a8a72; c2=#ffe23a; drain=2.1; extra=ast:5; regra=Sol de rachar: correr custa o dobro. Passe a bola! Extra: 5 assistências.
senha: O senhor Doutor está muito chateado. Ele fez cara de chateado. Eu carimbei.
depois: Trinta e duas cadeiras devolvidas! Eu tive que carregar! EU! Fazer uma coisa NA HORA!
? depois: Vocês não entendem. Se todo mundo levantar, eu fico sozinho sentado. / E isso é ruim? > É... administrativamente inconveniente. / Então levanta também. > ...Vamos ao jogo. Antes que eu pense nisso.
--
depois: Que calor. Fila, a minha sombra. Onde está a minha sombra?
fila: Não tem, doutor. O senhor cobrou por ela.

@treino zefa | Dança das cestas com a Zefa | de=tres; faz=4; em=7; nome=No compasso
zefa: A quadrilha está desfalcada. A Chica só dança com quem acerta o passo.
zefa: E passo, aqui, é de três. Um, dois, três. Da linha de três.
--
zefa: Tem ritmo! Tem quadril também, mas isso a gente trabalha depois.

@time chica | Vença a Quadrilha | time=quadrilha
chica: Zefa disse que você tem compasso. Vamos ver se o compasso aguenta a gente marcando.
chica: Olha o passe! É mentira! Olha o passe! É verdade! Você nunca vai saber. Nem a gente sabe.
--
chica: Anavantu! Anarriê! Vocês entraram na roda. Agora não sai mais.

@fala chica | Pergunte à Chica sobre o drible da Céu
chica: Esse seu jeito de sair para o lado... eu conheço esse passo.
chica: Tinha uma moça que dançou aqui. Uma dança só. Trocava o pé no último segundo e a bola aparecia do outro lado.
? chica: Ela disse que o nome do passo era "saudade". / Por que saudade? > Porque você finge que vai e fica. Aí finge que fica e vai. / É a minha mãe. > Então está explicado o quadril.
chica: Ela prometeu voltar para dançar a segunda. Guardei a vaga. Meu par imaginário reclama até hoje.

@duelo tonho | Ganhe do Tonho na dança do um contra um | ids=tonho; v=6.2; sk=.48; ate=9; seg=130; grip=1.25; speed=1.08; regra=Um contra um dançado: o chão agarra e o drible corta mais. Use o drible!
tonho: Para dançar com a Chica tem que passar pelo irmão. O irmão sou eu. Não é nada pessoal. É tradição.
tonho: Dribla olhando para o quadril. Eu uso cinto novo só para distrair.
--
tonho: Aprovado. Quando eu caí, caí no compasso. Isso é talento seu.

@acha quinca | Junte lenha para a fogueira | item=i_chest; n=7; nome=Lenha
quinca: A fogueira! Para ter festa precisa de fogueira. Para fogueira, lenha.
quinca: Mandei buscar há dez anos. O rapaz largou as caixas pelo caminho e foi almoçar.
quinca: O rapaz ainda está almoçando. É aquele ali. Oi, Tião. Não é o Tião do Vale. É outro. Somos muitos.
--
quinca: Bonita pilha. Está tão quente que ela quase acende só de olhar.

@time iago | Vença o Sol a Pino | time=sol
iago: Vocês querem apagar o meu sol?
? iago: Eu entendo. Mas eu e o sol... a gente se acostumou. / Ele também precisa descansar. > ...Ninguém nunca pensou nele. Dez anos em pé, coitado. / Amanhã ele volta. > Volta? Toda manhã? Isso acontece mesmo? Eu tinha esquecido.
iago: Um jogo de despedida, então. Com luz total. Sem piscar.
--
iago: Pode descer, amigão. Você jogou muito.

@jogo quinca | A partida da sobremesa | ids=rita,zefa,caju; n=Mesa Posta; v=6.8; sk=.52; c1=#e2478a; c2=#ffe23a; ate=15; seg=150; deve=4; drain=1.7; extra=m3:3; regra=Eles começam com 4 pontos: foi o couvert. Extra: 3 bolas de três com o time.
quinca: Agora a sobremesa. O pudim está pronto. Quem perder lava a louça de dez anos.
rita: São onze mil pratos. A gente contou. Por isso a gente vai jogar SÉRIO.
caju: E a gente começa com quatro pontos. É o couvert. Está no cardápio.
--
rita: A louça... é nossa. Tudo bem. À noite a água é mais fresca. À NOITE! Olha o céu!
quinca: Está escurecendo de um lado! A fogueira! O cartão!
carta: Arraial, 12h00 :: "Você da bola! Comi tanto que rolei até o ônibus. Prometi voltar para a sobremesa e para uma dança. Estou devendo muita coisa, né? É que toda vez que penso em voltar para casa, acho que já ficou tarde. Aí deixo para depois. Vou andar de roda-gigante para pensar. Céu, 17."
quinca: "Já ficou tarde"... Moça, aqui ficou CEDO por dez anos. Tarde não é problema.

== parque | Parte 4: Parque Girândola | parque

@fala pipoca | Fale com o Pipoca
pipoca: Respeitável público! O MAIOR espetáculo do mundo começa em UM MINUTO!
pipoca: ...Eu falo isso há dez anos. A voz é a mesma. O brilho no olho eu renovo com colírio.
? pipoca: O parque abre às dezoito e um. A Céu comprou o primeiro bilhete. / E não entrou? > Entrou na fila! Aí disse "segura meu lugar, volto já já". Eu segurei. Estou segurando. Meu braço dormiu em 2019. / Posso usar o bilhete dela? > É pessoal e intransferível. E lindo. Tem glitter.
pipoca: A roda-gigante tem um motor de três peças. Cada equipe do parque tomou conta de uma. Para ninguém ligar antes da hora.
pipoca: Agora elas brigaram. Uma diz que é hora. Outra diz que não é. A terceira gosta de brigar.

@ronda pipoca | Ouça as três equipes do parque
pipoca: Vai lá ouvir cada uma. Leva paciência. E algodão-doce, se tiver.
> enzo: A gente quer abrir! O carrossel está pronto! Eu dei corda nele com a mão! Estou com UM braço forte! // Mas a gente tem medo de abrir e ninguém vir. Aí a gente gira sozinho, que é garantido.
> lila: Abrir? Com LUZ? As pessoas vão ver a gente. // Eu sou ótima no escuro. No claro eu sou só uma menina de lençol.
> brunao: Se o parque abrir, um dia ele fecha. // SNIF. Eu não estou chorando. É o açúcar. Entrou açúcar no meu coração.
--
pipoca: Medo de ninguém vir, medo de ser visto, medo de acabar. Eu achava que era briga. É tudo o mesmo medo com roupas diferentes.
pipoca: Isso eu conheço. Medo se resolve com espetáculo.

@aros pipoca | Acenda as luzes do parque com cestas nas ruas | n=12
pipoca: Primeiro ato: LUZES! Cada aro do parque está ligado a uma fileira de lâmpadas. Quem fez a instalação foi meu primo. Ele é mágico. Não é eletricista.
pipoca: Acerta doze cestas pelos aros da rua e as luzes acendem!
--
pipoca: LUZ! Uma queimou. Uma caiu. DEZ ACENDERAM! É o melhor trabalho da carreira do meu primo!

@time malu | Vença o Carrossel | time=carrossel
malu: Eu vi as luzes! Parei de girar para olhar. Quase caí. Foi incrível.
malu: Quer a primeira peça? Joga com a gente. Se tiver plateia, eu juro que não fico com medo.
--
malu: Tinha gente olhando! De verdade! E eu não girei nenhuma vez à toa. Só três.
*: Você recebeu a peça do Carrossel: um eixo cor-de-rosa que ainda gira sozinho.

@esconde boris | Brinque de esconde-esconde com o Trem Fantasma
boris: A segunda peça é nossa. Mas fantasma não entrega nada. Fantasma ESCONDE.
boris: A Lila, o Osso e a Pipa vão se esconder pelo parque. A Pipa não é fantasma. Ela só queria brincar.
boris: Se achar os três, eu admito que ser visto não dói.
> lila: Você me viu. Assim, no claro. // E não gritou. // Que estranho. Que... legal.
> ossa: Eu me escondi tão bem que me perdi. Obrigado por me achar. Eu estava começando a ficar com medo de mim.
> pipa: EU FIQUEI PARADA! Um tempão! Uns quarenta segundos! É o meu recorde de vida!
--
boris: Três de três. Tá. Ser achado é até quentinho.

@duelo ossa | Vença o Osso no escuro | ids=ossa; v=7; sk=.55; ate=7; grav=.85; quadra=parque; molas=1; regra=Um contra um assombrado: molas ligadas e o Osso aparece do nada.
ossa: Você me achou, mas ainda não me VIU. Ninguém vê o Osso na defesa. Só sente um ventinho.
--
ossa: Me viu, me driblou e ainda me cumprimentou. Minha avó sempre disse: quem te cumprimenta não tem medo de você. Ela era um fantasma muito sábio.

@time boris | Vença o Trem Fantasma | time=fantasma
boris: Agora com luz acesa. Todo mundo vendo. Se a gente perder, todo mundo viu. Se a gente ganhar, TODO MUNDO VIU.
--
boris: Aplaudiram a gente. A gente PERDEU e aplaudiram. O que é isso? É assim lá fora?
*: Você recebeu a peça do Trem Fantasma: um parafuso que faz "buuu" quando gira.

@fala nuvem | Fale com a Nuvem sobre a terceira peça
nuvem: A terceira peça não está com a gente. Estava. O Brunão emprestou.
brunao: Ele pediu com educação! E tinha uma cadeira! E a cadeira tinha uma almofada em forma de coração!
depois: Boa tarde. Quer dizer: seis em ponto. Nem tarde nem noite. A minha hora preferida.
? depois: Um parque que vai abrir "já já". É a minha obra-prima. Sabe quantas cadeiras tem uma fila de roda-gigante? / As pessoas querem se divertir. > Elas estão se divertindo COM A EXPECTATIVA. É mais barato e não dá enjoo. / Por que você faz isso? > ...
depois: Quando eu era criança, peguei uma senha. Número dezessete. Disseram: "aguarde, já chamamos".
depois: Eu aguardei. Fiquei bom nisso. Fiquei TÃO bom que abri uma empresa.
senha: Doutor, isso é informação confidencial.
fila: Eu chorei na primeira vez que ouvi. E eu estava atrás de uma porta.

@jogo depois | Recupere a peça na quadra das molas | ids=depois,fila,senha; n=Sala de Espera; v=7.2; sk=.56; c1=#8a8a72; c2=#ffe23a; molas=1; grav=.8; rest=.95; extra=blk:3; regra=Tudo quica: molas ligadas, bola viva, ar leve. Extra: 3 tocos com o time.
depois: Chega de história triste. As molas estão ligadas. Eu nunca pulei em nada. Dizem que não é urgente.
--
depois: Eu pulei. Fila, você viu? Eu pulei e gostei. Apague isso da ata.
senha: Já carimbei, doutor.
*: Você recebeu a terceira peça. Está embrulhada num formulário.

@treino fifi | Ganhe a torcida da Fifi com bolas de três | de=tres; faz=4; em=6; nome=Chuva de açúcar
fifi: Você recuperou a peça! Eu te AMO! Mas o nosso time ainda não jogou com você e eu estou com CIÚME!
fifi: Primeiro me mostra um arremesso bem doce. De longe. Quatro. Com carinho.
--
fifi: Que DOCE! Que LINDO! Agora eu vou te destruir! Beijo!

@time fifi | Vença o Algodão-Doce | time=algodao
fifi: Brunão, lenço. Nuvem, música. Eu, maravilhosa. PRONTO!
brunao: Se a gente perder, posso chorar?
fifi: Se a gente GANHAR você também vai chorar, Brunão.
--
brunao: BUÁÁÁ! Vai abrir! O parque vai abrir! E um dia vai fechar! E no outro dia vai ABRIR DE NOVO! Por que ninguém me contou essa parte?

@corre enzo | Leve as peças correndo até o motor | n=11
enzo: As três peças juntas! Só que o motor fica espalhado. Meu tio montou. Ele é acrobata, não é engenheiro.
enzo: Tem que encaixar tudo na ordem, correndo, antes que a mola solte. Eu ia, mas só tenho um braço forte.
--
enzo: ENCAIXOU! Está fazendo barulho! É barulho bom ou ruim? É ALTO! Vou considerar bom!

@enterra pipoca | O número principal: enterradas para o público | nota=68
pipoca: Segundo ato! O público chegou! Tem gente do Vale! Tem gente do Arraial, de palito no dente!
pipoca: Três voos! Três jurados! Um artista! Você! Eu apresento!
--
pipoca: O público ficou de PÉ! Ninguém sentou! O homem das cadeiras foi embora chorando! Eu acho que de alegria!

@jogo pipoca | A Grande Partida das 18h01 | ids=enzo,lila,brunao; n=Trupe Girândola; v=8; sk=.62; c1=#7a4ad0; c2=#ffe23a; ate=17; seg=160; molas=1; extra=dnk:5; regra=O jogo da inauguração, até 17. Extra: 5 enterradas com o time.
pipoca: E agora... o último número antes de abrir! Uma equipe com um de cada brigão! Eles fizeram as pazes há onze minutos!
lila: Sem lençol. Olha. É o meu rosto.
enzo: É um rosto ótimo!
brunao: Eu vou chorar durante o jogo inteiro. Não é tática. Mas funciona.
--
pipoca: Senhoras e senhores... são dezoito horas e...
*: Clac.
pipoca: ...UM.
carta: Parque Girândola, 18h00 :: "Você da bola! Do alto da fila dá para ver a torre da vila. O relógio parou. Será que me esperaram? Fiquei com tanta vergonha que não subi na roda. Todo mundo parado por minha causa, e eu aqui, de pipoca na mão. Vou para uma cidade que não dorme. Lá ninguém repara em quem está atrasado. Céu, 17."
pipoca: Ela viu. Lá de cima ela viu tudo parado. E achou que a culpa era dela.
pipoca: Ninguém ficou bravo, menina. A gente só guardou o seu lugar.

== golpe | Parte 5: O grande adiamento

@fala vito | Volte e fale com o Seu Vito na Vila Aro
vito: Graças a Deus vocês chegaram. Eu não tive culpa. Dessa vez eu NÃO tive culpa.
vito: Hoje de manhã eu subi na torre para dar corda. O ponteiro estava... sentado.
? vito: Tem uma cadeira bege lá em cima. Do tamanho de um ponteiro. / O relógio parou de novo? > Dezesseis e cinquenta e nove. Eu olhei e quase desmaiei. Desmaiei. Mas só um pouco. / O Dr. Depois! > Ele deixou um recibo.
depois: Ah, voltaram. Que pontualidade desagradável.
depois: Três cidades andando! TRÊS! Eu perdi onze mil cadeiras! Então voltei à origem. A primeira hora parada. A mais bonita. A mais RENTÁVEL.
iara: Atenção, vila! São dezesseis e... ah, não. Ah, NÃO. De novo não!

@ronda vito | Não deixe a vila sentar
vito: O perigo não é o relógio. É o costume. Se o povo sentar de novo, acabou.
vito: Fala com o Coco, a Iara, a Dona Marta, o Teo e o Guarda. Levanta esse pessoal!
> coco: Eu ia fechar o café. Por um minutinho. // ...Eu disse "minutinho", não disse? Eu OUVI. Socorro. Vou servir em PÉ!
> iara: Eu estava com a mão no botão de "voltamos já". // Dez anos eu toquei a mesma vinheta. NUNCA MAIS! Vou narrar até a grama crescendo!
> marta: Eu nem sentei! Quer dizer, sentei, mas para tricotar. // Vou tricotar andando. Já fiz isso. Foi assim que surgiu aquele cachecol de quatro metros.
> teo: Eu sentei na cadeira e ela me deu SONO! // Eu tenho DEZ ANOS agora! Eu não quero ter nove de novo! // LEVANTA, PESSOAL!
> guarda: Regra número um: a Arena abre às cinco. Regra número dois... // Quer saber? A Arena está ABERTA. Eu perdi a chave de propósito.
--
vito: Todo mundo em pé e o relógio parado. É a primeira vez na história. Ele não contava com isso.

@acha ze | Junte as senhas espalhadas pela vila | item=t_quest; n=9; nome=Senha de papel
ze: O homem do paletó espalhou papelzinho de senha pela vila toda. Quem pega um fica esperando o número. É mais forte que a gente.
ze: Eu peguei três. São as mais raras da minha coleção. Estou MUITO confuso.
ze: Cata tudo antes que a criançada ache.
--
ze: Nove. Olha só: em todas está escrito dezessete. Ele fez mil senhas com o mesmo número.
ze: Quem faz isso não quer vender cadeira. Quer que alguém chame.

@fala lia | Conte para a Lia
lia: Ele parou às dezesseis e cinquenta e nove. O meu minuto. O pior minuto do mundo.
lia: E sabe o que eu fiz? Olhei para o relógio. Aí olhei para a quadra. Aí peguei a bola.
? lia: Eu não esperei nem um pouquinho. / Estou com orgulho de você. > Eu também estou. Nem me despedi do banco. / Vamos tirar aquela cadeira. > Vamos. Mas antes... o Otávio teve uma ideia. Uma ideia dele. É dramática.
otavio: Eu treinei oito anos para vencer quem espera.
otavio: Monto a defesa. Você monta o ataque. A Bruma conta a quantidade de gente. Vai precisar de papel.

@jogo gael | Vença a revanche contra o Pé de Brasa | ids=gael,pipo,duda; n=Pé de Brasa; v=7.5; sk=.58; c1=#b5303a; c2=#ffd23f; quadra=bosque; ate=15; seg=140; extra=reb:6; regra=Revanche para reacender o fogo. Extra: 6 rebotes com o time.
gael: O fogo da churrasqueira parou no meio! A linguiça está meio crua há três horas! ISSO É PESSOAL!
gael: Aquece a gente! Joga com força, que a brasa volta!
--
gael: Acendeu! A linguiça agradece. Leva uma. Leva quatro. Eu nunca acerto a quantidade.

@treino monge | Medite com o Mestre Monge | de=mista; faz=6; em=9; nome=Respire e solte; quadra=dojo
monge: Quando o relógio para, o que continua?
? monge: Responda sem pensar. / O coração. > Bom. É um tambor. Arremesse no tempo dele. / A bola. > Bom. Ela sobe e desce. Não pergunta as horas. / O almoço? > ...Você esteve no Arraial. Dá para notar.
monge: Seis cestas. O seu tempo é seu. Ninguém o aluga.
--
monge: Eu medito há quarenta anos para sentir isso. Você sentiu em nove arremessos. Vou meditar sobre a inveja.

@jogo fila | Vença os três no 16h59 | ids=fila,senha,depois; n=Sala de Espera; v=6.8; sk=.46; c1=#8a8a72; c2=#ffe23a; ate=16; seg=59; deve=2; extra=pts:12; regra=O jogo de um minuto: 59 segundos no relógio, eles começam com 2 pontos. Corra! Extra: 12 pontos.
fila: O doutor mandou eu guardar a escada da torre. Eu sou uma fila de uma pessoa só. Mas ninguém passa na minha frente.
depois: Cinquenta e nove segundos. É tudo que existe no meu relógio. Vocês têm menos de um minuto para me convencer.
senha: Eu cronometro. Com carimbo.
--
fila: Doutor... eles passaram na frente. E eu achei... bom. A fila ANDOU.
depois: A fila... andou.

@fala depois | Suba na torre com o Dr. Depois
depois: Eu coloquei a cadeira no ponteiro porque aqui foi onde eu peguei a senha.
depois: Nesta praça. Eu era criança. Queria jogar com os grandes. Uma moça de camisa 17 me deu um papelzinho.
? depois: "Você é o próximo. Já já eu te chamo." / Era a minha mãe. > ...A bola. Claro. Você tem a bola. / E ela esqueceu? > Começou a chover. Todo mundo correu para casa. Eu fiquei com o papel na mão.
depois: Guardei o papel tão bem que nunca joguei. Eu nem sei se eu sou bom.
fila: O senhor é médio, doutor.
depois: Obrigado, Fila.
vito: Rapaz. Eu também parei esse relógio uma vez. Por medo de despedida. Tira a cadeira. Eu seguro a escada.
*: Clac. O ponteiro se levanta, estica as costas e anda.
depois: Não é uma mudança de lado. É só um... intervalo. Eu continuo contra. Mas depois eu penso nisso.
iara: DEZESSETE HORAS! De novo! E eu chorei DE NOVO! Vai virar tradição!
juca: Próxima parada: Cidade Meia-Noite. Não esqueçam o casaco. Nem o café.

== neon | Parte 6: Cidade Meia-Noite | neon

@fala breu | Fale com o Guarda Breu
breu: Meia-noite. Zero hora. Nenhum crime. Ninguém dorme, então ninguém sonha em fazer nada errado.
? breu: Procuram quem? / A Céu, camisa 17. > Dezessete... Tenho um registro. "Moça correndo atrás do metrô. Metrô parado. Moça ganhou." / O último metrô. > Todo mundo procura. Ele sai à meia-noite e um. Aqui é meia-noite. Faz as contas.
breu: Ela pediu para o maquinista: "segura a porta um pouquinho, que eu volto já já". Ele segurou.
breu: Aí ninguém embarcou, ninguém foi para casa e ninguém dormiu. A cidade ficou acordada, segurando a porta.
breu: Tenho uns doze milhões de carneirinhos registrados. Não estão roubando nada. Só pulam.

@acha chip | Ache os fusíveis da cidade | item=i_gem; n=8; nome=Fusível
chip: O metrô está sem energia! Letreiro demais! Dez anos de letreiro! A conta de luz tem VOLUMES!
chip: Os fusíveis de reserva pularam. Literalmente. Aqui tudo anda acelerado, até o que não tem perna.
chip: Procura uns brilhinhos pela cidade. Se der choque, achou.
--
chip: Oito! Zzzt! Ai! Zzzt! Ai! É assim que a gente conta!

@time volt | Vença o Curto-Circuito | time=curto
volt: Quer ligar os fusíveis? Tem que aguentar a voltagem. A voltagem sou eu. Prazer. Não aperta a mão.
--
volt: LIGOU! O metrô acendeu o farol! Ele piscou para você! Metrô não pisca para qualquer um!

@corre rush | Aposte corrida com o Rush pelos telhados do trânsito | n=12
rush: Você correu do ônibus até aqui em quanto tempo? Muito. Eu contei. Muito.
rush: O maquinista só acredita em quem é rápido. Passa em todas as marcas antes de mim. Eu dou vantagem: vou amarrar o tênis. Uma vez. Tá, duas.
--
rush: Ganhou. Eu tropecei no cadarço. Amarrei os dois juntos. A pressa é inimiga do nó.

@ronda dante | Convença os passageiros a voltarem para casa
dante: A plataforma está cheia. Todo mundo quer ir para casa. Ninguém quer ser a primeira pessoa a entrar.
dante: Se três entrarem, o resto entra. É ciência. Ciência de metrô.
dante: Fala com a Íris, o Caco e o Vigia.
> iris: Casa? A minha casa tem uma cama? // Eu lembro! É quadrada e macia! Eu pensava que era uma mesa carinhosa!
> caco: Eu quebro a cara toda noite tentando dormir. Por isso Caco. // Tá. Se a Luna tentar, eu tento. Mas ela conta alto.
> vigia: Eu vigio. Se eu for embora, quem vigia? // ...Se todo mundo dormir, não precisa vigiar. // Isso é a coisa mais inteligente que alguém disse às zero horas.
--
dante: Fecharam o casaco! Estão se despedindo! Aqui ninguém se despedia de ninguém desde sempre! Que bonito. Que triste. Que PRÁTICO.

@time zoe | Vença o Último Metrô | time=metro
zoe: Atenção, passageiros. Antes do embarque, um jogo até quinze. Mantenham os pés dentro da linha amarela.
zoe: Eu dirijo desde os dezesseis. Nunca saí do lugar. Se vocês ganharem, eu giro a chave.
--
zoe: Girei a chave. Fez "vrum". Eu gritei. Ninguém viu, né? Todo mundo viu.

@fala caco | Ligue para o número que o Caco achou
caco: Achei isto na cabine da estação. Um cartão telefônico. Dezessete unidades. Está escrito: "Hora Certa".
? caco: É aquele serviço. Você liga e uma voz diz que horas são. / Vamos ligar. > Põe no viva-voz. Aqui ninguém está dormindo mesmo. / Alguém usa isso? > Eu ligava toda noite. A voz me fazia companhia. Não conta para ninguém.
*: Tuuu. Tuuu. Clic.
*: "Ao terceiro sinal, serão... dezesseis horas... e cinquenta e nove minutos."
*: "Obrigada por esperar."
? caco: Que foi? Você ficou com uma cara. / Essa voz. É ela. > A Hora Certa é a SUA MÃE? Eu dei boa-noite para a sua mãe por dez anos! / Minha mãe disse que trabalhava com atendimento. > Tecnicamente ela atende TODO MUNDO. Ao mesmo tempo.
caco: Tem um endereço no cartão. "Estação Lua. Antena principal. Tocar a campainha, se houver ar."

@duelo iris | Vença a Íris no modo acelerado | ids=iris; v=8.2; sk=.68; ate=9; speed=1.25; grip=1.3; drain=.7; regra=Um contra um em alta velocidade: tudo 25% mais rápido e o fôlego dura mais.
iris: Para chegar na Lua precisa de foguete. O foguete está no parque. A chave está comigo. Ganhei numa aposta com um acrobata.
iris: Eu só entrego a chave para quem me vence sem piscar. Eu pisco em neon. Você vai notar.
--
iris: Pisquei. Em verde. Verde é "pode ir". Toma a chave. Ela brilha no escuro. Tudo aqui brilha no escuro.

@jogo senha | Jogue contra a Sala de Espera sem saber o que virá | ids=senha,fila,depois; n=Sala de Espera; v=8.4; sk=.68; c1=#8a8a72; c2=#ffe23a; grip=.35; speed=1.12; ate=15; seg=140; extra=stl:6; regra=Asfalto molhado: rápido e escorregadio. Freie antes! Extra: 6 roubos com o time.
senha: O doutor não veio dar problema. Ele veio... passear. Eu carimbei o passeio.
depois: Eu fechei onze filiais. Está um silêncio em casa.
? depois: Será que... vocês jogariam comigo? Sem apostar nada. Só jogar. / Claro! > Assim? Na hora? Sem marcar? Que vertigem. / Agora? São meia-noite. > É a melhor hora. É a ÚNICA hora.
--
depois: Eu suei. Isto é suor. Fila, guarda este paletó. Para sempre. Não. Até amanhã.
fila: Existe amanhã, doutor!

@treino vigia | Conte carneirinhos de três com o Vigia | de=tres; faz=5; em=8; nome=Carneirinhos
vigia: A Luna não dorme porque perdeu a conta. Estava em doze milhões e quatro. Se alguém contar os últimos cinco com ela, ela fecha.
vigia: Cada bola de três é um carneiro que pula a cerca. Cinco. Baixinho.
--
vigia: ...quatro, cinco. Ela bocejou. EU bocejei. Quem está vigiando? Ninguém. Que delícia.

@time luna | Vença a Insônia | time=insonia
luna: Meu último jogo de madrugada. Se eu perder, eu durmo. Se eu ganhar, eu durmo também, mas metida.
--
luna: Boa noite. Ouviu? Eu disse boa noite e era DESPEDIDA. Não era cumprimento. Zzz...

@esconde breu | Ache os passageiros perdidos antes do metrô sair
breu: O metrô está ligado, de porta aberta, lotado. Faltam três. Sempre faltam três.
breu: O Rush, o Chip e a Íris ficaram por aí, se despedindo dos letreiros. Traz eles. A porta não pode esperar mais. NUNCA mais.
> rush: Eu? Atrasado? EU? // Eu estava dando a última volta. Quarenta voltas atrás eu também estava.
> chip: Eu estava desligando os letreiros, um por um. Este aqui eu gosto. Ele diz "ABERTO". Vou deixar.
> iris: Fui me despedir do meu reflexo na poça. Ele vai comigo. Descobri agora.
--
breu: Todos a bordo. Eu também vou. Alguém tem que prender o sono, se ele aparecer.

@jogo breu | A Partida da Meia-Noite e Um | ids=dante,iris,vigia; n=Expresso 00:01; v=9; sk=.76; c1=#c8343c; c2=#3ae8ff; ate=17; seg=150; speed=1.12; deve=3; extra=ast:7; regra=Último jogo da noite. O Expresso sai na frente: 3 pontos. Extra: 7 assistências.
dante: O metrô só anda se a cidade soltar a porta. E a cidade só solta depois de um jogo de verdade.
vigia: Eu saí do posto para isto. É grave. É ótimo.
--
dante: Portas fechando. PORTAS FECHANDO! Elas estão... FECHANDO!
*: O último metrô apita uma vez e vai embora. Na plataforma vazia fica um cartão-postal.
carta: Cidade Meia-Noite, 00h00 :: "Você da bola. Aqui não tem ninguém dormindo e ninguém pergunta por mim. Achei um emprego. Vou dizer as horas para o mundo inteiro. Quem diz a hora certa não chega atrasada nunca, né? É longe. É alto. Se um dia você vier, traz a bola. Eu queria muito ver como ficou o seu arremesso. Céu, 17."
breu: Meia-noite e um. Eu vou dormir. O senhor está preso, sono. ...Zzz.

== lua | Parte 7: A hora certa | lua

@fala astro | Fale com o Astro
astro: Visita! VISITA! Espera, vou pôr o capacete. Não precisa? Então vou tirar o capacete. Eu gosto do gesto.
? astro: Vocês são a segunda visita da história da Lua! / Quem foi a primeira? > Uma moça de camisa vermelha. Veio instalar uma antena e ficou. / Estamos procurando a Céu. > A voz! Ela mora atrás da antena. Não recebe ninguém. Diz que está em horário de atendimento. Há dez anos.
astro: Ela é gentil. Me deseja bom dia às dezesseis e cinquenta e nove. Todos os dias. Que são o mesmo dia.
astro: A porta dela só abre com sinal verde. E o sinal só fica verde quando Os Segundos saem do primeiro lugar.
? astro: Eles tomam conta da porta. / Por quê? > Porque ela pediu: "não deixa ninguém entrar, que eu já já saio". E eles são MUITO obedientes. / Então vamos vencer Os Segundos. > Vão com calma. Aqui, com calma ou sem calma, você cai devagar do mesmo jeito.

@acha astro | Junte as peças da antena | item=i_gem; n=8; nome=Cristal da antena
astro: A antena trincou. Por isso a gravação repete sempre a mesma hora. Os cristais voaram. Aqui, quando uma coisa cai, ela pensa bem antes.
astro: Junta os cristais. Quem sabe a gente consegue FALAR com ela, em vez de só ouvir.
--
astro: A antena está inteira! Ela chiou! É o chiado mais lindo desde o meu último pastel!

@corre tac | Vença a gravidade com o Tac | n=9
tac: Tac. Desculpa. É o meu nome e o meu barulho.
tac: Antes de enfrentar a gente, precisa aprender a andar aqui. É igual correr num sonho, mas com poeira.
--
tac: Você corre como alguém que tem para onde ir. A gente não corre. A gente PASSA.

@treino cuco | Acerte o alvo do Cuco | de=mista; faz=6; em=8; nome=Hora em hora
cuco: Cuco! Eu apareço de hora em hora. Como não tem hora, eu fiquei dez anos dentro de casa.
cuco: Vocês me tiraram de lá. Agora faz seis cestas para eu cantar seis vezes. CUCO! Essa não valeu.
--
cuco: Cuco, cuco, cuco, cuco, cuco, cuco! Seis horas! Não são seis horas! Mas que ALÍVIO!

@fala astro | Fale com a Céu pelo rádio
astro: Consertei o microfone. Está ligado. Fala alguma coisa! Fala! Eu fico aqui fingindo que não escuto.
*: "Ao terceiro sinal, serão dezesseis horas e cinquenta e nove min..."
? eu: ... / Mãe? > Mãe, sou eu. / Aqui é da Vila Aro. São cinco e meia. > Aqui é da Vila Aro. O relógio andou. São cinco e meia.
*: O sinal toca. Uma vez. Duas vezes. A terceira não vem.
ceu: ...Você está comendo direito?
? ceu: Desculpa. Foi a primeira coisa que eu pensei. / Você está na LUA. > Eu disse que era longe. / Por que você não voltou? > ...
ceu: Eu perdi o último jogo. Prometi voltar para o café, para a sobremesa, para a dança, para a roda-gigante. Fui deixando para já já.
ceu: Aí olhei daqui de cima. As luzes todas paradas. Por minha causa. Como é que eu ia voltar?
? ceu: Cada dia ficava mais tarde para pedir desculpa. / Todo mundo guardou o seu lugar. > ...Guardou? / O Vale acordou. O parque abriu. > Eu vi! Eu vi as luzes acendendo, uma por uma! Eu não sabia que era VOCÊ!
ceu: A porta está travada por dentro e por fora. Por fora são Os Segundos. Por dentro sou eu. Cuida deles. Eu cuido de mim.

@duelo cuco | Vença o Cuco, o primeiro guardião | ids=cuco; v=8.8; sk=.74; ate=9; grav=.36; reach=1.6; regra=Um contra um lunar: quase sem gravidade. Enterre do meio da quadra!
cuco: Primeiro guardião! Sou eu! CUCO! Eu devia ter dito isso com mais mistério.
--
cuco: Porta um: aberta. Vou ali fora ver as horas. CUCO!

@duelo tac | Vença o Tac, o segundo guardião | ids=tac; v=9.1; sk=.78; ate=9; grav=.5; speed=1.1; regra=Um contra um lunar rápido: menos gravidade e mais velocidade.
tac: Segundo guardião. Eu venho sempre depois do Tic. Nunca antes. Um dia eu queria vir antes.
--
tac: Tac. ...Tic? Eu falei primeiro! ELE NEM ESTAVA AQUI! Que dia maravilhoso!

@jogo astro | O último treino: jogue contra os turistas | ids=astro,depois,fila; n=Turistas da Lua; v=9; sk=.72; c1=#3a6ad0; c2=#ffffff; ate=15; seg=140; extra=ast:5; regra=Amistoso na baixa gravidade. Extra: 5 assistências.
depois: Peguei carona no bagageiro. Não aguentei esperar notícias. EU não aguentei ESPERAR. Fila, anota.
fila: Já anotei, doutor. Emoldurei.
astro: Eu nunca joguei com gente! Eu jogava com pedra! Pedra marca muito bem! Mas não comemora!
--
depois: Vocês estão prontos. Digo isso como alguém que nunca achou ninguém pronto para nada.

@time tic | Vença Os Segundos e chegue ao topo da Liga | time=segundos
tic: A gente prometeu guardar a porta. Promessa é promessa.
tic: Mas ninguém disse que a gente não podia PERDER.
--
tic: A porta está aberta. Podem ir. A gente vai junto, se couber. A gente é fininho.

@fala ceu | Encontre a Céu
ceu: Oi.
ceu: Ensaiei uma coisa para dizer. Eram quatro páginas. Voaram. Aqui tudo voa.
? ceu: Você cresceu um palmo. Dois. Quem deixou? / Você podia ter visto. > ...Podia. Eu vou carregar isso. Mas posso carregar perto de você? / A vó me deu a sua bola. > A minha bola! Ela ainda está murcha! A sua avó NUNCA encheu essa bola!
ceu: Eu passei dez anos dizendo a hora certa. E nunca cheguei em nenhuma.
? ceu: Será que ainda dá tempo? / São cinco e meia. O jogo é às cinco, todo dia. > Todo dia? TODO DIA? Então amanhã... amanhã eu chego NA HORA. / Vamos para casa, mãe. > Vamos. Agora. Não é "já já". É AGORA. Nossa. Que palavra boa.
carta: Estação Lua, 17h31 :: "Fechado. A pessoa que dizia as horas foi viver algumas. Para saber que horas são, olhe para o seu relógio. Ele está andando. Céu."
juca: Todo mundo a bordo do foguete! Banco 17 reservado! Faz dez anos!

== volta | Parte 8: O jogo das cinco

@fala lurdes | Leve a Céu até a Vó Lurdes
ceu: A praça ficou menor. Ou eu fiquei mais longe. A torre está torta?
lurdes: Sempre foi. Limpa o pé.
ceu: Mãe...
lurdes: Limpa o pé, menina. Dez anos de poeira da Lua, no meu tapete não.
*: As duas ficam quietas um tempo. Depois a Vó Lurdes abre os braços, meio brava. Meio nada brava.
? lurdes: Você trouxe ela no horário. / Ela veio porque quis. > É assim que se chega. / Tem bolo? > Tem bolo há DEZ ANOS. Eu troco todo dia. Todo dia. Vai que.
lurdes: Agora falta o jogo. O jogo de VERDADE. Os Ponteiros completos. E um festival, já que veio todo mundo.
iara: Eu ouvi FESTIVAL? A Rádio Aro transmite! De todas as cidades! Tragam as cadeiras! NÃO! Não tragam as cadeiras!

@ronda iara | Convide a vila para o Festival das Cinco
iara: Um festival precisa de comida, regras, luz e um juiz. Fala com o Coco, a Dona Rosa, o Guarda, a Bel e o Seu Vito!
> coco: Misto-quente para seis cidades? Sai em UM MINUTO. // E sai mesmo! Eu cronometrei! Eu ADORO dizer isso!
> rosa: Eu levo água gelada, água fresca e água. São três preços. É a mesma água.
> guarda: Regra única do festival: pode. // Eu treinei muito para conseguir dizer isso.
> bel: Eu levo a máquina de arremesso. Quem ganhar de mim leva o urso. O urso é meu. Ninguém vai ganhar de mim.
> vito: Eu dou corda na torre às quatro e cinquenta. Às quatro e cinquenta e um. Às quatro e cinquenta e dois. Só para garantir.
--
iara: É OFICIAL! Alô, Vale! Alô, Arraial! Alô, Parque! Alô, Cidade Meia-Noite, desculpa acordar! Alô, LUA!

@acha marta | Colha flores para enfeitar a praça | item=flowers; n=10; nome=Buquê
marta: Festa sem flor é reunião. Junta uns buquês pela vila?
marta: Sua mãe roubava flor do meu jardim para dar para a sua avó. Eu via tudo. Eu plantava mais do lado da cerca, para ficar fácil.
--
marta: Que lindeza. Pega este aqui e dá para a sua mãe. Diz que é do MEU jardim. Ela vai entender.

@maquina bel | Desafie a máquina da Bel | pontos=24
bel: O urso está em jogo. Vinte e quatro pontos em quarenta e cinco segundos. Impossível para quem tem polegar normal.
--
bel: O MEU URSO! ...Tá. Cuida bem dele. O nome dele é Quarenta. É o meu recorde. Ele gosta de TV.

@jogo filo | Festival, jogo 1: o Vale acordado | ids=gal,luma,dita; n=Seleção do Vale; v=8.2; sk=.68; c1=#ffb52e; c2=#7a4a2a; quadra=cinco; grav=.74; reach=.35; ate=15; seg=140; extra=blk:3; regra=Primeira fase do Festival. Eles trouxeram o ar leve na mala. Extra: 3 tocos.
filo: Boa TARDE! Eu esperei dez anos para dizer boa tarde a alguém!
filo: Trouxemos café, bolo e o nosso ar. O ar veio num pote. Abri. Espalhou.
ceu: Dona Filó... eu vim para o café.
filo: Está na mesa, menina. Está quente. Senta. Quer dizer: fica em pé e joga!
--
filo: Perdemos e já vai escurecer. Hoje eu vou dormir CANSADA. Que luxo.

@jogo quinca | Festival, jogo 2: o Arraial depois do almoço | ids=chica,xande,iago; n=Seleção do Arraial; v=8.6; sk=.72; c1=#e2478a; c2=#ffe23a; quadra=cinco; drain=1.5; ate=15; seg=140; extra=ast:6; regra=Quartas do Festival. O calor veio junto. Extra: 6 assistências.
quinca: Trouxe pudim! Um só! De doze metros!
chica: E eu vim cobrar uma dança.
ceu: A segunda. Eu lembro. Depois do jogo?
chica: DEPOIS? Você disse "depois"?
ceu: AGORA! Agora! Segura a minha mão!
*: Elas dançam ali mesmo, sem música. O Seu Quinca bate na panela. Fica bem bonito.
--
xande: Alguém quer doce? É do mole. Eu fiz do mole. Não riam.

@jogo pipoca | Festival, semifinal: o Parque inteiro | ids=malu,boris,fifi; n=Seleção do Parque; v=8.9; sk=.76; c1=#7a4ad0; c2=#ffb0d8; quadra=cinco; molas=1; rest=.8; ate=17; seg=150; extra=dnk:5; regra=Semifinal do Festival, com molas. Extra: 5 enterradas.
pipoca: Respeitável vila! Diretamente de um parque ABERTO! Com HORÁRIO DE FUNCIONAMENTO!
pipoca: Dona Céu. O seu bilhete. Meu braço agradece.
ceu: Você segurou... esse tempo todo?
pipoca: O espetáculo não começa sem a primeira da fila.
--
boris: Bu. Digo: parabéns.
fifi: BRUNÃO, O LENÇO! NÃO É PARA VOCÊ! É PARA MIM!

@jogo breu | Festival, final das cidades: Meia-Noite | ids=volt,zoe,luna; n=Seleção da Meia-Noite; v=9.3; sk=.8; c1=#1c1f5a; c2=#3ae8ff; quadra=cinco; speed=1.12; grip=1.15; ate=17; seg=150; extra=stl:6; regra=Final das cidades, em alta velocidade. Extra: 6 roubos.
breu: Dormi nove horas. Prendi o sono e o soltei por bom comportamento.
luna: Eu sonhei com este jogo. No sonho a gente ganhava. Mas sonho não conta. Descobri isso ontem, ao ACORDAR.
zoe: A linha Meia-Noite até Vila Aro abriu hoje. Vinte minutos. Sai na hora. SAI NA HORA!
--
volt: Aperta a minha mão. Sem choque. ...Zzzt! Mentira! Só um pouquinho!

@fala depois | Resolva um último assunto na praça
depois: Eu fiquei lá atrás. Não quis atrapalhar. Trouxe uma cadeira. Uma só. Para mim.
ceu: Com licença. Você está com um papelzinho na mão?
depois: É... é só uma senha velha.
ceu: Que número?
depois: ...Dezessete.
*: A Céu sobe no banco da praça, põe as mãos em volta da boca e grita para a vila inteira.
ceu: SENHA DEZESSETE! É A SUA VEZ!
*: O Dr. Depois não se mexe. O Fila empurra de leve. A Senha carimba o ar.
? depois: É... é a minha vez? / É a sua vez. > É a minha vez. É a MINHA VEZ! Segura a cadeira! Não! QUEBRA a cadeira! / Vem jogar! > Eu não aqueci! Eu não marquei! Eu não... EU VOU!
ceu: Desculpa a demora. Você ainda quer jogar com os grandes?
depois: Eu sou um dos grandes. Eu cresci esperando.

@jogo depois | A vez do Dr. Depois | ids=depois,otavio,bruma; n=Senha 17; v=9; sk=.76; c1=#ff8a3c; c2=#ffffff; quadra=cinco; ate=15; seg=140; extra=pts:15; regra=O jogo que ele esperou a vida toda. Jogue para valer: ele merece.
otavio: Ele pediu para jogar no meu time. Eu também já quis derrubar um relógio. A gente se entendeu.
bruma: Eu conto os pontos. Trouxe papel.
--
depois: Perdi. PERDI! NA HORA! Eu estava LÁ quando aconteceu!
senha: Doutor, como eu registro isso?
depois: Registra "agora". E me chama de Dirceu. O meu nome é Dirceu. Ninguém nunca perguntou. Todo mundo dizia que perguntava depois.

@fala vito | Dê corda no relógio com o Seu Vito
vito: Quatro e cinquenta e nove. Olha só quem está aí. O minuto.
? vito: Eu tinha tanto medo desse minuto. Sabe o que ele é? / Só um minuto. > Só um minuto! Sessenta segundinhos! Um atrás do outro, coitados, fazendo o trabalho deles! / O minuto antes do jogo. > É o melhor minuto do dia. Todo mundo amarrando o tênis.
vito: Está vendo aqueles quatro ali? A Lurdes, o Tomé, o Monge e a sua mãe. Eu fui técnico deles. Nunca vi o último jogo.
vito: Dá você a corda. A última volta. Isso. Devagar. PRONTO.
*: Dong. Dong. Dong. Dong. Dong.

@jogo lurdes | O jogo das cinco: Os Ponteiros completos | ids=lurdes,ceu,tome; n=Os Ponteiros; v=9.8; sk=.86; c1=#ffffff; c2=#d8302f; quadra=cinco; ate=21; seg=200; extra=ast:8; regra=O jogo adiado por dez anos. Até 21. Vó, mãe e o Seu Tomé do outro lado. Extra: 8 assistências.
lurdes: Agora sou eu, a sua mãe e o Tomé. O Monge ficou de reserva. Está em paz com isso. Está quase em paz com isso.
ceu: Eu vou jogar com tudo. Não é por mal. É que eu quero ver você jogar com tudo também.
tome: O peixe veio assistir. Pesquei hoje. Soltei. Ele está ali na beirada.
? ceu: Última chance de pedir ponto de vantagem. / Nem pensar. > É minha cria MESMO. / Cuidado com o joelho, mãe. > MEU JOELHO ESTAVA EM GRAVIDADE BAIXA! ESTÁ NOVO!
--
ceu: ...Que arremesso. Que ARREMESSO. Quem te ensinou a soltar no alto?
lurdes: Fui eu.
lia: Fui eu também.
otavio: Eu contribuí. Emocionalmente.
ceu: Eu perdi dez anos disso. Eu não vou perder nem mais um minuto.

@fala ceu | Fale com a sua mãe
ceu: O Juca perguntou se eu vou embora amanhã. O motor dele estava ligado.
? ceu: Sabe o que eu respondi? / Que vai já já? > Quase! Escapou um "já"! Mas eu segurei o outro! / Que vai ficar? > Que amanhã eu tenho jogo às cinco.
ceu: Escreve o seu nome na bola. Do lado do meu. A tinta apaga mesmo. A gente escreve de novo.
*: Você escreve. A tinta brilha um pouco na luz do fim da tarde. Dezessete, e agora o seu número também.
lurdes: E enche essa bola, pelo amor de Deus.
tela: Basket Time :: Ninguém mais disse "já já" naquela tarde. Disseram "passa a bola".
ceu: Amanhã às cinco?
? eu: ... / Amanhã às cinco. > Amanhã às cinco. / Agora mesmo! > Agora mesmo! Quem chegar por último busca a bola!
`;

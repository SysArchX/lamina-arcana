/* LÂMINA ARCANA — O LIVRO DO SELO (texto e capítulos) */
(function () {
  'use strict';
  var G = window.G;

/* ---------------- O LIVRO DO SELO (tela inicial) ---------------- */
  /* Cada capítulo é uma dobra dupla: página esquerda e página direita.
     `art` escolhe a iluminura desenhada na página direita (js/ui.js). */
  G.BOOK = {
    title: 'O LIVRO DO SELO',
    subtitle: 'Crônicas de Vharen, escritas por quem ficou',
    chapters: [
      {
        part: 'PRÓLOGO', title: 'O REINO QUE ENTERROU O ABISMO', art: 'seal',
        left: [
          'Vharen nunca foi um reino rico. Era um reino teimoso. Quando o Abismo se abriu sob suas cidades, os reis não enviaram exércitos: enviaram pedreiros. Durante quarenta anos eles levantaram cinco fechaduras — um cemitério, uma catedral de gelo, uma floresta, catacumbas de osso e uma fortaleza sem portas.',
          'Nenhuma delas era uma parede. Eram dívidas. Cada fechadura precisava de uma vida do lado de dentro, e vida não se compra com ouro. Compra-se com juramento.'
        ],
        right: [
          'Cinco pessoas aceitaram ficar. Os cinco nomes foram apagados dos livros no mesmo dia, para que o Abismo não aprendesse a chamá-las de volta.',
          'Sobrou o juramento gravado na pedra da primeira capela: "Enquanto houver uma lâmina acesa, o Abismo dorme."',
          'Por mil anos, houve uma lâmina acesa.'
        ]
      },
      {
        part: 'CAPÍTULO I', title: 'O JURAMENTO DOS CINCO', art: 'oath',
        left: [
          'O primeiro foi Gorgar, o coveiro do cemitério velho. Conhecia cada nome enterrado ali e recusava-se a deixar um só sem lápide. Jurou para que ninguém fosse esquecido.',
          'A segunda foi a tecelã dos Salões de Gelo. Ela bordou o véu que mantinha o frio dentro da catedral e jurou para que o inverno não escapasse.',
          'O terceiro foi Malakar, que ouvia os mortos da floresta para que não ficassem sozinhos. Jurou para que a mata continuasse calada.'
        ],
        right: [
          'O quarto foi o carcereiro das catacumbas. Não tinha família, nem rosto que alguém lembrasse. Jurou porque era o único trabalho que sabia fazer: ficar.',
          'O quinto escreveu o juramento. Era escriba e tinha o hábito de não assinar nada. Deixou o próprio nome em branco na última linha, como quem deixa uma porta entreaberta.',
          'Os quatro primeiros assinaram. O quinto só desenhou um traço. Ninguém achou estranho. Foi o primeiro erro de Vharen.'
        ]
      },
      {
        part: 'CAPÍTULO II', title: 'A NOITE DO ECLIPSE', art: 'eclipse',
        left: [
          'O selo funcionava como todo acordo antigo: exigia que alguém se lembrasse dele. A cada geração, um novo portador acendia a lâmina na capela e repetia o juramento em voz alta. O Abismo ouvia e voltava a dormir.',
          'Mas o ritual tinha uma cláusula cruel. Quem segurava o selo não podia ser lembrado. Sem nome, não se tem herdeiro. Sem herdeiro, não se tem quem repita o juramento.'
        ],
        right: [
          'Na noite do eclipse, a última chama morreu de velhice na capela, sem ninguém para recebê-la.',
          'As cinco fechaduras se abriram de dentro para fora. Gorgar acordou cavando. A tecelã acordou com fome. Malakar acordou com uma plateia de mortos. O carcereiro acordou sem lembrar de quem estava preso.',
          'E o quinto guardião — o do nome em branco — começou a subir.'
        ]
      },
      {
        part: 'CAPÍTULO III', title: 'O ÚLTIMO PORTADOR', art: 'blade',
        left: [
          'A Lâmina Arcana não escolhe o mais forte. Escolhe quem não tem mais nada a perder — porque essa pessoa não vai hesitar em ficar do lado de dentro.',
          'Ela estava escondida sob o altar da capela, ainda quente. Quando você a tocou, falou uma única vez, com a sua própria voz, e fez uma pergunta: "Por que você ainda está de pé?"'
        ],
        right: [
          'Existem três respostas honestas, e cada uma vira uma cicatriz diferente na lâmina.',
          '"Porque alguém precisa ficar." — o aço responde, e nasce o Guerreiro.',
          '"Porque quero ver o que há do outro lado." — a runa responde, e nasce o Mago.',
          '"Porque ninguém mais vai, então eu vou." — a sombra responde, e nasce o Ladino.',
          'A lâmina guarda a sua resposta. Ela vai cobrar isso no fim.'
        ]
      },
      {
        part: 'CAPÍTULO IV', title: 'KALDRIN, O GUERREIRO', art: 'guerreiro',
        left: [
          'Kaldrin Vell era guarda da ponte de Frial, um posto sem importância que ninguém quis defender quando os desertores vieram. Ele ficou. Três dias, sozinho, com uma espada enferrujada e a teimosia de quem não sabe recuar.',
          'Quando o Abismo subiu, Kaldrin já não tinha ponte, guarnição nem nome nos registros. Tinha o hábito de continuar de pé.'
        ],
        right: [
          'A lâmina respondeu ao seu "alguém precisa ficar" com o peso de uma bigorna. Ele a chama de "a teimosa".',
          'Seu talento, o Impacto Sísmico, nasceu de um erro: Kaldrin bateu o punho no chão para não cair e o selo respondeu com um trovão. Desde então ele aprendeu a bater de propósito.',
          'Seu defeito é simples e perigoso: acha que todo problema é uma porta e que toda porta se arromba.'
        ]
      },
      {
        part: 'CAPÍTULO V', title: 'SERAPHINE, A MAGA', art: 'mago',
        left: [
          'Seraphine Aldra copiava livros proibidos na torre de Vharen por tédio. Foi ela quem descobriu, num índice rasgado, que os cinco guardiões tinham nomes — e que alguém os havia riscado com tinta fresca.',
          'Quando os inquisidores vieram buscá-la, ela fez a única coisa que sabia: riscou o próprio nome do registro da torre e saiu pela porta da frente, como se fosse outra pessoa.'
        ],
        right: [
          'A lâmina gostou disso. Ao "quero ver o que há do outro lado", respondeu com uma linguagem, não com um fio.',
          'O Orbe Ígneo é uma palavra roubada da gramática do selo. Seraphine a pronuncia errado de propósito: fogo não deveria ter opinião.',
          'Ela sabe que a curiosidade vai matá-la. Só não sabe ainda que vai valer a pena.'
        ]
      },
      {
        part: 'CAPÍTULO VI', title: 'VESPER, O LADINO', art: 'ladino',
        left: [
          'Vesper foi contratado, aos doze anos, para roubar a quinta chave das catacumbas. Falhou. O carcereiro o viu, mas não o denunciou: apenas disse "leva, e nunca mais volta".',
          'A chave não abria nada. Ele a carregou por vinte anos, de cidade em cidade, sempre com a impressão de que algo o seguia no escuro.'
        ],
        right: [
          'Quando a Lâmina perguntou por que ele ainda estava de pé, Vesper mentiu. Disse "porque ninguém mais vai". A lâmina aceitou a mentira e cobrou o preço: partiu-se em duas.',
          'A Chuva de Facas é isso — uma lâmina que se recusa a ser uma só. Vesper luta rápido porque nunca aprendeu a ficar.',
          'Ele conhece as catacumbas melhor que qualquer vivo. Só não contou a ninguém o que viu lá dentro.'
        ]
      },
      {
        part: 'CAPÍTULO VII', title: 'GORGAR, O COVEIRO', art: 'gorgar',
        left: [
          'Gorgar nunca quis ser guardião. Queria apenas que ninguém fosse enterrado sem nome. Passou a vida cavando covas fundas o bastante para que a terra não devolvesse ninguém.',
          'O selo lhe deu o cemitério inteiro. O Abismo lhe deu fome. A diferença entre as duas coisas levou mil anos para desaparecer.'
        ],
        right: [
          'Hoje ele cava sem parar. Cada cova que abre está vazia, e isso o enfurece. Ele não sabe mais se está procurando um corpo ou enterrando a lembrança de que já teve um nome.',
          'Ainda usa o machado de carniceiro com que abria sepulturas. Ainda pede desculpas antes de golpear. É a única parte do juramento que restou.'
        ]
      },
      {
        part: 'CAPÍTULO VIII', title: 'A VIÚVA, RAINHA DAS TEIAS', art: 'viuva',
        left: [
          'Ela teceu o véu dos Salões de Gelo: fios tão finos que o inverno não conseguia atravessá-los. Dizem que cada fio era a memória de alguém que morreu de frio na catedral, e que ela conhecia todas pelo nome.',
          'Quando o selo quebrou, as memórias começaram a puxar de volta. A tecelã virou a coisa que espera no meio da teia.'
        ],
        right: [
          'Ela não mata depressa. Enrola. Quem entra nos salões dela sai mais leve, e não é uma bênção: é porque deixou pedaços de si presos nos fios.',
          'O veneno da Viúva não é veneno. É saudade. Ela mostra a você a pessoa que você mais queria ver e pergunta, com muita educação, se você não preferia ficar.'
        ]
      },
      {
        part: 'CAPÍTULO IX', title: 'MALAKAR, O NECROMANTE', art: 'malakar',
        left: [
          'Malakar era o único na floresta que conversava com os mortos. Não para servi-los: para que não ficassem sozinhos. Passava noites inteiras contando notícias a covas rasas, e os mortos, em troca, ficavam quietos.',
          'O Abismo ouviu essa conversa e ofereceu a Malakar uma plateia que nunca vai embora.'
        ],
        right: [
          'Ele não mata ninguém: ele recruta. Cada inimigo que cai na Floresta Corrompida se levanta de novo, com o mesmo rosto e nenhuma pergunta.',
          'Malakar ainda acredita que está sendo gentil. É isso que torna seus ossos tão difíceis de encarar: ele não está furioso. Está fazendo companhia.'
        ]
      },
      {
        part: 'CAPÍTULO X', title: 'O CAVALEIRO VAZIO', art: 'abismo',
        left: [
          'O quarto guardião não tinha nome que valesse a pena apagar. Era carcereiro: ficava, trancava, contava os dias. Recebeu as catacumbas e a ordem de não sair até que o selo fosse seguro.',
          'O selo nunca ficou seguro. Ele nunca saiu.'
        ],
        right: [
          'Quando a quarta fechadura abriu, não havia mais nada para guardar. Ele continuou guardando mesmo assim, porque era a única coisa que sabia fazer. A armadura está vazia há séculos; algo lá dentro ainda não percebeu.',
          'Ele luta como um dever que sobreviveu ao motivo. Se você ouvir com atenção durante o combate, ele conta os dias em voz baixa. Nunca chega ao fim.'
        ]
      },
      {
        part: 'CAPÍTULO XI', title: 'O DEVORADOR', art: 'devorador',
        left: [
          'O quinto guardião deixou o nome em branco. O branco precisava ser preenchido por alguma coisa, e o Abismo foi rápido: entrou pela linha vazia como água por uma rachadura.',
          'Ele segurou o selo por dentro durante mil anos, sem nome, sem rosto, sem ninguém para lembrar dele. Ninguém segura o Abismo por tanto tempo sem aprender a comê-lo.'
        ],
        right: [
          'O Devorador não é um deus. É o que restou do último de nós: um escriba que ficou tempo demais do lado de dentro.',
          'Ele sobe porque o selo está dentro dele agora, e o selo tem fome. Não há discurso que o convença, nem ouro que o compre. Só existe uma maneira de fazê-lo parar: alguém precisa ocupar de novo a linha em branco.'
        ]
      },
      {
        part: 'EPÍLOGO', title: 'DEPOIS DO SELO', art: 'chain',
        left: [
          'O selo se fecha por dentro. Sempre foi assim. Não há fechadura do lado de fora, e é por isso que os reis enviaram pedreiros e depois escribas, e depois ninguém.',
          'A lâmina volta para o altar, ainda quente, e o livro acrescenta uma página: a sua.'
        ],
        right: [
          'Os nomes dos cinco voltam às pedras. As cidades reabrem as portas. Alguém, em algum lugar, encontra um índice rasgado e começa a copiar o que não devia.',
          'Porque todo juramento antigo exige que alguém se lembre dele. E toda linha em branco espera ser preenchida.',
          'Enquanto houver uma lâmina acesa, o Abismo dorme. A pergunta é só quanto tempo uma lâmina consegue ficar acesa.'
        ]
      }
    ]
  };
})();

/* LÂMINA ARCANA — dados: classes, armas, inimigos, chefes, fases */
(function () {
  'use strict';
  var G = window.G;

  /* ---------------- classes ---------------- */
  G.CLASSES = {
    guerreiro: {
      id: 'guerreiro',       name: 'GUERREIRO', tag: 'Kaldrin Vell · aço e fúria',
      hp: 150, mp: 45, str: 13, dex: 6, int: 3, speed: 218,
      weapon: 'espada_ferro', skill: 'slam', skillName: 'Impacto Sísmico', skillCost: 12,
      desc: 'Resistente, golpes amplos. Ideal para quem quer atravessar a horda.',
      palette: { skin: '#d8a674', cloth: '#8c2f39', cloth2: '#5c1c24', armor: '#9aa3b2', armor2: '#5d6675', hair: '#3a2a20', glow: '#ffb347' }
    },
    mago: {
      id: 'mago',       name: 'MAGO', tag: 'Seraphine Aldra · arcana proibida',
      hp: 95, mp: 110, str: 4, dex: 5, int: 15, speed: 196,
      weapon: 'cajado_carvalho', skill: 'fireball', skillName: 'Orbe Ígneo', skillCost: 14,
      desc: 'Frágil, mas destrói à distância. Cada magia consome mana.',
      palette: { skin: '#e0b48c', cloth: '#3a2f7a', cloth2: '#241d52', armor: '#7f6bd8', armor2: '#4a3d9e', hair: '#cfd6e8', glow: '#8f7bff' }
    },
    ladino: {
      id: 'ladino',       name: 'LADINO', tag: 'Vesper · sombra e lâmina',
      hp: 115, mp: 60, str: 8, dex: 13, int: 5, speed: 262,
      weapon: 'adaga_sombria', skill: 'knives', skillName: 'Chuva de Facas', skillCost: 10,
      desc: 'Rápido e letal. Esquiva veloz e golpes em sequência.',
      palette: { skin: '#c99770', cloth: '#20402f', cloth2: '#122a1e', armor: '#3f6b52', armor2: '#24402f', hair: '#191410', glow: '#6ef2b0' }
    }
  };

  /* ---------------- armas ---------------- */
  var W = G.WEAPONS = {
    espada_ferro: { name: 'Espada Enferrujada', type: 'sword', dmg: 11, cd: 0.42, reach: 58, rarity: 'comum', price: 0, color: '#b9b2a2' },
    espada_aco: { name: 'Lâmina de Aço', type: 'sword', dmg: 17, cd: 0.40, reach: 62, rarity: 'comum', price: 90, color: '#d7dde8' },
    gladius: { name: 'Gladius da Guarda', type: 'sword', dmg: 24, cd: 0.36, reach: 66, rarity: 'raro', price: 210, color: '#cfa964' },
    espada_crepusculo: { name: 'Espada do Crepúsculo', type: 'sword', dmg: 33, cd: 0.34, reach: 72, rarity: 'epico', price: 520, color: '#a98bff', element: 'shadow' },

    machado_guerra: { name: 'Machado de Guerra', type: 'axe', dmg: 26, cd: 0.62, reach: 70, rarity: 'comum', price: 160, color: '#9aa3b2' },
    machado_carniceiro: { name: 'Machado do Carniceiro', type: 'axe', dmg: 40, cd: 0.66, reach: 78, rarity: 'epico', price: 610, color: '#d05a4a', element: 'fire' },

    adaga_sombria: { name: 'Adaga Sombria', type: 'dagger', dmg: 8, cd: 0.24, reach: 44, rarity: 'comum', price: 0, color: '#8e9bb0' },
    adaga_venenosa: { name: 'Estilete Peçonhento', type: 'dagger', dmg: 15, cd: 0.22, reach: 46, rarity: 'raro', price: 240, color: '#7fd86a', element: 'poison' },
    lame_gemea: { name: 'Lâmina Gêmea', type: 'dagger', dmg: 22, cd: 0.19, reach: 50, rarity: 'epico', price: 580, color: '#6ef2b0', element: 'poison' },

    cajado_carvalho: { name: 'Cajado de Carvalho', type: 'staff', dmg: 13, cd: 0.55, reach: 300, rarity: 'comum', price: 0, color: '#8b6a45', proj: 'orb' },
    cetro_gelido: { name: 'Cetro Gélido', type: 'staff', dmg: 22, cd: 0.5, reach: 320, rarity: 'raro', price: 280, color: '#7fd0ff', element: 'ice', proj: 'ice' },
    cajado_abismo: { name: 'Cajado do Abismo', type: 'staff', dmg: 34, cd: 0.48, reach: 340, rarity: 'lendario', price: 900, color: '#c06bff', element: 'shadow', proj: 'shadow' },

    arco_curto: { name: 'Arco Curto', type: 'bow', dmg: 14, cd: 0.46, reach: 340, rarity: 'comum', price: 130, color: '#b08a5a', proj: 'arrow' },
    arco_ossada: { name: 'Arco de Ossada', type: 'bow', dmg: 27, cd: 0.42, reach: 360, rarity: 'epico', price: 640, color: '#e6e0cc', proj: 'arrow', element: 'shadow' }
  };

  G.RARITY = {
    comum: { label: 'Comum', color: '#b9b2a2', mul: 0 },
    raro: { label: 'Raro', color: '#5fa8ff', mul: 1 },
    epico: { label: 'Épico', color: '#b47bff', mul: 2 },
    lendario: { label: 'Lendário', color: '#ffb347', mul: 3 }
  };

  /* ---------------- inimigos ---------------- */
  G.ENEMIES = {
    goblin: { name: 'Goblin', art: 'goblin', hp: 58, dmg: 9, speed: 118, w: 34, h: 48, xp: 11, gold: 4, ai: 'melee', reach: 48, atkCd: 1.05, windup: 0.32, mass: 1 },
    bat: { name: 'Morcego', art: 'bat', hp: 34, dmg: 7, speed: 158, w: 38, h: 28, xp: 9, gold: 3, ai: 'flyer', reach: 40, atkCd: 0.9, windup: 0.22, mass: 0.6 },
    skeleton: { name: 'Esqueleto', art: 'skeleton', hp: 78, dmg: 12, speed: 108, w: 34, h: 58, xp: 15, gold: 5, ai: 'melee', reach: 54, atkCd: 1.2, windup: 0.38, mass: 1 },
    slime: { name: 'Gosma', art: 'slime', hp: 66, dmg: 10, speed: 74, w: 44, h: 36, xp: 11, gold: 4, ai: 'hopper', reach: 42, atkCd: 1.3, windup: 0.3, mass: 0.9 },
    zombie: { name: 'Carniçal', art: 'zombie', hp: 118, dmg: 15, speed: 66, w: 38, h: 60, xp: 19, gold: 6, ai: 'melee', reach: 50, atkCd: 1.4, windup: 0.46, mass: 1.3 },
    imp: { name: 'Diabrete', art: 'imp', hp: 58, dmg: 11, speed: 132, w: 32, h: 36, xp: 17, gold: 7, ai: 'ranged', reach: 300, atkCd: 1.6, windup: 0.42, mass: 0.7, proj: 'fire' },
    armored: { name: 'Guarda Negro', art: 'armored', hp: 195, dmg: 20, speed: 86, w: 44, h: 64, xp: 32, gold: 14, ai: 'melee', reach: 62, atkCd: 1.5, windup: 0.5, mass: 2.2 },
    wraith: { name: 'Espectro', art: 'wraith', hp: 96, dmg: 14, speed: 118, w: 40, h: 58, xp: 24, gold: 9, ai: 'ranged', reach: 280, atkCd: 1.7, windup: 0.5, mass: 0.5, proj: 'shadow', fly: true },
    spider: { name: 'Aranha', art: 'spider', hp: 48, dmg: 9, speed: 178, w: 40, h: 28, xp: 11, gold: 4, ai: 'melee', reach: 44, atkCd: 0.8, windup: 0.2, mass: 0.7 }
  };

  /* ---------------- chefes ---------------- */
  G.BOSSES = {
    gorgar: {
      id: 'gorgar', name: 'GORGAR, O COVEIRO', art: 'gorgar', hp: 780, w: 88, h: 118,
      speed: 84, dmg: 18, xp: 260, gold: 140, music: 'boss',
      title: 'Ele cava covas. E não gosta de esperar.',
      palette: { skin: '#7f9a6a', cloth: '#4a3b52', cloth2: '#302539', armor: '#8a7a5c', armor2: '#5c5039', glow: '#ff8a3d' }
    },
    viuva: {
      id: 'viuva', name: 'VIÚVA, RAINHA DAS TEIAS', art: 'viuva', hp: 900, w: 104, h: 84,
      speed: 110, dmg: 17, xp: 330, gold: 180, music: 'boss',
      title: 'Cada fio é um aviso que ninguém escutou.',
      palette: { skin: '#2a2233', cloth: '#191322', cloth2: '#0e0a16', armor: '#b8486b', armor2: '#7a2a45', glow: '#ff5f9e' }
    },
    malakar: {
      id: 'malakar', name: 'MALAKAR, O NECROMANTE', art: 'malakar', hp: 1060, w: 74, h: 106,
      speed: 96, dmg: 21, xp: 420, gold: 230, music: 'boss',
      title: 'A morte é só o começo do contrato.',
      palette: { skin: '#cbbdae', cloth: '#2b2440', cloth2: '#171227', armor: '#7f6bd8', armor2: '#453a7a', glow: '#8f7bff' }
    },
    abismo: {
      id: 'abismo', name: 'CAVALEIRO DO ABISMO', art: 'abismo', hp: 1260, w: 82, h: 116,
      speed: 126, dmg: 25, xp: 520, gold: 300, music: 'boss',
      title: 'Sua armadura é feita de promessas quebradas.',
      palette: { skin: '#5a5568', cloth: '#241f2e', cloth2: '#141019', armor: '#6f6a80', armor2: '#3a3546', glow: '#ff4a4a' }
    },
    devorador: {
      id: 'devorador', name: 'O DEVORADOR', art: 'devorador', hp: 1750, w: 122, h: 148,
      speed: 74, dmg: 30, xp: 900, gold: 600, music: 'boss',
      title: 'Não é um deus. É o que sobrou do último.',
      palette: { skin: '#4a2f52', cloth: '#22122b', cloth2: '#12080f', armor: '#8c3b52', armor2: '#4d1d2c', glow: '#ff3d6e' }
    }
  };

  /* ---------------- fases ---------------- */
  /* cada fase: 3 salas de horda + arena do chefe */
  G.STAGES = [
    {
      id: 1, name: 'CEMITÉRIO ESQUECIDO', music: 'crypt', width: 3300, boss: 'gorgar',
      palette: { sky1: '#1a1b2e', sky2: '#0b0b16', fog: '#5a4a7a', ground: '#2a2530', ground2: '#1a1720', glow: '#8f7bff', accent: '#6f6378' },
      props: 'tombstone',
      platforms: [{ x: 520, y: 372, w: 190 }, { x: 900, y: 316, w: 160 }, { x: 1380, y: 360, w: 210 }, { x: 1900, y: 330, w: 170 }, { x: 2380, y: 372, w: 200 }],
      waves: [
        ['goblin', 'goblin', 'bat'],
        ['skeleton', 'skeleton', 'goblin', 'bat'],
        ['slime', 'slime', 'bonecaller', 'skeleton']
      ]
    },
    {
      id: 2, name: 'SALÕES DE GELO', music: 'crypt', width: 3400, boss: 'viuva',
      palette: { sky1: '#12222e', sky2: '#070f16', fog: '#4a7a9a', ground: '#1e2a33', ground2: '#121b22', glow: '#7fd0ff', accent: '#4f6b7c' },
      props: 'pillar',
      platforms: [{ x: 460, y: 356, w: 170 }, { x: 860, y: 300, w: 150 }, { x: 1250, y: 356, w: 190 }, { x: 1700, y: 300, w: 150 }, { x: 2050, y: 356, w: 200 }, { x: 2500, y: 330, w: 170 }],
      waves: [
        ['skeleton', 'bat', 'bat', 'skeleton'],
        ['spider', 'spider', 'spider', 'imp'],
        ['armored', 'skeleton', 'skeleton']
      ]
    },
    {
      id: 3, name: 'FLORESTA CORROMPIDA', music: 'forest', width: 3600, boss: 'malakar',
      palette: { sky1: '#14251c', sky2: '#070d0a', fog: '#4a8a5a', ground: '#202c22', ground2: '#131c15', glow: '#6ef2b0', accent: '#3d5c42' },
      props: 'tree',
      platforms: [{ x: 400, y: 340, w: 180 }, { x: 820, y: 286, w: 150 }, { x: 1200, y: 352, w: 200 }, { x: 1650, y: 300, w: 160 }, { x: 2100, y: 350, w: 190 }, { x: 2600, y: 290, w: 150 }, { x: 3000, y: 350, w: 180 }],
      waves: [
        ['wraith', 'goblin', 'goblin', 'bat'],
        ['zombie', 'zombie', 'imp', 'bat'],
        ['wraith', 'wraith', 'armored', 'slime']
      ]
    },
    {
      id: 4, name: 'CATACUMBAS DE OSSO', music: 'crypt', width: 3700, boss: 'abismo',
      palette: { sky1: '#221a20', sky2: '#0b0709', fog: '#8a6a5a', ground: '#2a2024', ground2: '#1a1216', glow: '#ff8a5a', accent: '#6a4a4a' },
      props: 'skull',
      platforms: [{ x: 380, y: 348, w: 160 }, { x: 780, y: 292, w: 140 }, { x: 1150, y: 348, w: 180 }, { x: 1600, y: 292, w: 160 }, { x: 2000, y: 348, w: 190 }, { x: 2450, y: 300, w: 150 }, { x: 2900, y: 348, w: 170 }],
      waves: [
        ['skeleton', 'skeleton', 'skeleton', 'bat'],
        ['armored', 'armored', 'imp'],
        ['zombie', 'zombie', 'wraith', 'spider', 'spider'],
        ['bonecaller', 'bonecaller', 'armored']
      ]
    },
    {
      id: 5, name: 'FORTALEZA DO ABISMO', music: 'abyss', width: 3800, boss: 'devorador',
      palette: { sky1: '#2a1020', sky2: '#0d0509', fog: '#a03a5a', ground: '#2c1a24', ground2: '#1a0e15', glow: '#ff3d6e', accent: '#7a3048' },
      props: 'banner',
      platforms: [{ x: 420, y: 340, w: 170 }, { x: 860, y: 284, w: 150 }, { x: 1280, y: 340, w: 190 }, { x: 1740, y: 284, w: 160 }, { x: 2180, y: 340, w: 200 }, { x: 2650, y: 292, w: 150 }, { x: 3100, y: 340, w: 180 }],
      waves: [
        ['armored', 'skeleton', 'imp', 'imp'],
        ['wraith', 'wraith', 'zombie', 'zombie'],
        ['armored', 'armored', 'bonecaller', 'bat', 'bat'],
        ['abyssguard', 'abyssguard', 'imp', 'wraith']
      ]
    }
  ];

  /* piso padrão de todas as fases: a tela-título desenha o cenário antes de
     qualquer partida existir, então groundY não pode depender de loadStage() */
  for (var _si = 0; _si < G.STAGES.length; _si++) {
    if (!isFinite(G.STAGES[_si].groundY)) G.STAGES[_si].groundY = 468;
  }

  /* inimigos especiais de horda */
  G.ENEMIES.bonecaller = { name: 'Conjurador', art: 'bonecaller', hp: 92, dmg: 12, speed: 92, w: 38, h: 60, xp: 26, gold: 10, ai: 'ranged', reach: 320, atkCd: 2.1, windup: 0.6, mass: 1, proj: 'skull' };
  G.ENEMIES.abyssguard = { name: 'Guarda do Abismo', art: 'abyssguard', hp: 240, dmg: 24, speed: 104, w: 46, h: 66, xp: 44, gold: 18, ai: 'melee', reach: 66, atkCd: 1.3, windup: 0.42, mass: 2.4 };

  /* ---------------- loja ---------------- */
  G.SHOP = [
    { id: 'potion', name: 'Poção de Vida', desc: 'Cura 60 de vida na hora.', price: 45, icon: 'potion' },
    { id: 'mana', name: 'Poção de Mana', desc: 'Restaura 50 de mana.', price: 35, icon: 'mana' },
    { id: 'vitality', name: 'Coração de Pedra', desc: '+18 vida máxima (permanente).', price: 120, icon: 'heart' },
    { id: 'might', name: 'Brasa de Força', desc: '+2 de força (permanente).', price: 140, icon: 'fist' },
    { id: 'swift', name: 'Pena do Vento', desc: '+8% velocidade (permanente).', price: 130, icon: 'wind' }
  ];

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

  G.XP_TABLE = function (level) { return Math.floor(60 * Math.pow(1.42, level - 1)); };
  G.PLAYER_WEAPON_DROP = ['espada_aco', 'machado_guerra', 'adaga_venenosa', 'cetro_gelido', 'arco_curto', 'gladius', 'arco_ossada', 'lame_gemea'];
})();

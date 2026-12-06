/* LÂMINA ARCANA — dados: classes, armas, inimigos, chefes, fases */
(function () {
  'use strict';
  var G = window.G;

  /* ---------------- classes ---------------- */
  G.CLASSES = {
    guerreiro: {
      id: 'guerreiro', name: 'GUERREIRO', tag: 'Aço e fúria',
      hp: 150, mp: 45, str: 13, dex: 6, int: 3, speed: 218,
      weapon: 'espada_ferro', skill: 'slam', skillName: 'Impacto Sísmico', skillCost: 12,
      desc: 'Resistente, golpes amplos. Ideal para quem quer atravessar a horda.',
      palette: { skin: '#d8a674', cloth: '#8c2f39', cloth2: '#5c1c24', armor: '#9aa3b2', armor2: '#5d6675', hair: '#3a2a20', glow: '#ffb347' }
    },
    mago: {
      id: 'mago', name: 'MAGO', tag: 'Arcana proibida',
      hp: 95, mp: 110, str: 4, dex: 5, int: 15, speed: 196,
      weapon: 'cajado_carvalho', skill: 'fireball', skillName: 'Orbe Ígneo', skillCost: 14,
      desc: 'Frágil, mas destrói à distância. Cada magia consome mana.',
      palette: { skin: '#e0b48c', cloth: '#3a2f7a', cloth2: '#241d52', armor: '#7f6bd8', armor2: '#4a3d9e', hair: '#cfd6e8', glow: '#8f7bff' }
    },
    ladino: {
      id: 'ladino', name: 'LADINO', tag: 'Sombra e lâmina',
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

  /* ---------------- história (tela inicial) ---------------- */
  G.STORY = [
    {
      title: 'CAPÍTULO I — O SELO',
      lines: [
        'Há mil anos, o reino de Vharen enterrou o Abismo sob cinco fechaduras:',
        'um cemitério, uma catedral de gelo, uma floresta, catacumbas de osso e',
        'uma fortaleza sem portas.',
        '',
        'O selo nunca foi uma parede. Era uma dívida: alguém precisava ficar do',
        'lado de dentro para segurá-la. Cinco guardiões juraram — e os cinco',
        'nomes foram apagados dos livros.',
        '',
        'Sobrou apenas o juramento, gravado na pedra da primeira capela:',
        '"Enquanto houver uma lâmina acesa, o Abismo dorme."',
        '',
        'Por mil anos, houve uma lâmina acesa.'
      ]
    },
    {
      title: 'CAPÍTULO II — A QUEDA',
      lines: [
        'Na noite do eclipse, a chama se apagou.',
        '',
        'Gorgar, o Coveiro, acordou cavando. A Viúva lançou teias sobre os salões',
        'gelados. Malakar ergueu os mortos da floresta corrompida. O Cavaleiro do',
        'Abismo tomou as catacumbas para si.',
        '',
        'E o Devorador — o que restou do último guardião — começou a subir.',
        '',
        'Não houve exército. Não houve rei. As cidades fecharam as portas e',
        'rezaram para que o Abismo não soubesse o caminho.',
        '',
        'Você é o último portador da Lâmina Arcana. A lâmina escolheu você',
        'justamente porque você não tem mais nada a perder.'
      ]
    },
    {
      title: 'CAPÍTULO III — A JORNADA',
      lines: [
        'Cinco domínios separam você do selo. Em cada um, uma horda guarda a',
        'chave e um guardião caído guarda a saída.',
        '',
        'Escolha sua classe: o Guerreiro (aço e fúria), o Mago (arcana proibida)',
        'ou o Ladino (sombra e lâmina). Cada um carrega uma habilidade que',
        'nenhum outro possui — e um jeito próprio de morrer.',
        '',
        'Reúna ouro, forje armas, alinhe o elemento da armadura, da arma e do',
        'anel. A sinergia elemental é a única coisa que o Abismo nunca aprendeu',
        'a quebrar.',
        '',
        'Segredos existem atrás das paredes. Baús esperam quem procura.',
        'A nota de cada fase é dada pelos mortos, pelos segredos e pela pele intacta.'
      ]
    },
    {
      title: 'OS CINCO GUARDIÕES',
      lines: [
        'GORGAR, O COVEIRO — Cemitério Esquecido',
        'Ele cava covas. E não gosta de esperar.',
        '',
        'VIÚVA, RAINHA DAS TEIAS — Salões de Gelo',
        'Onde ela pisa, o chão aprende a prender.',
        '',
        'MALAKAR, O NECROMANTE — Floresta Corrompida',
        'Ele não mata: ele recruta.',
        '',
        'CAVALEIRO DO ABISMO — Catacumbas de Osso',
        'A armadura está vazia há séculos. Algo lá dentro não percebeu.',
        '',
        'O DEVORADOR — Fortaleza do Abismo',
        'Não é um deus. É o que sobrou do último de nós.'
      ]
    }
  ];

  G.XP_TABLE = function (level) { return Math.floor(60 * Math.pow(1.42, level - 1)); };
  G.PLAYER_WEAPON_DROP = ['espada_aco', 'machado_guerra', 'adaga_venenosa', 'cetro_gelido', 'arco_curto', 'gladius', 'arco_ossada', 'lame_gemea'];
})();

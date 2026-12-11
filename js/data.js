/* LÂMINA ARCANA — dados: classes, elementos, equipamentos, inimigos, chefes, fases */
(function () {
  'use strict';
  var G = window.G;

  /* ---------------- elementos ---------------- */
  /* Cada peça de equipamento tem um elemento. Três peças iguais = sinergia. */
  G.ELEMENTS = {
    neutro: { label: 'Neutro', color: '#cfc7b2', trap: null },
    fogo: { label: 'Fogo', color: '#ff7a3d', trap: 'lava' },
    gelo: { label: 'Gelo', color: '#7fd0ff', trap: 'frost' },
    agua: { label: 'Água', color: '#4aa8ff', trap: 'poison' },
    terra: { label: 'Terra', color: '#9acb62', trap: 'spikes' },
    luz: { label: 'Luz', color: '#ffe9a8', trap: 'light' },
    trevas: { label: 'Trevas', color: '#c06bff', trap: 'dark' }
  };
  G.elementColor = function (el) { return (G.ELEMENTS[el] || G.ELEMENTS.neutro).color; };
  G.elementLabel = function (el) { return (G.ELEMENTS[el] || G.ELEMENTS.neutro).label; };

  /* ---------------- classes ---------------- */
  G.CLASSES = {
    guerreiro: {
      id: 'guerreiro', name: 'GUERREIRO', tag: 'Kaldrin Vell · aço e fúria',
      hp: 150, mp: 45, str: 13, dex: 6, int: 3, speed: 218,
      weapon: 'espada_ferro', armor: 'armadura_aprendiz', ring: null,
      skill: 'slam', skillName: 'Impacto Sísmico', skillCost: 12, skillCd: 3.2,
      desc: 'Encorpado e teimoso. +20% de dano com espadas e machados.',
      bonus: { sword: 0.2, axe: 0.2 },
      palette: { skin: '#d8a674', cloth: '#8c2f39', cloth2: '#5c1c24', armor: '#9aa3b2', armor2: '#5d6675', hair: '#3a2a20', glow: '#ffb347' }
    },
    mago: {
      id: 'mago', name: 'MAGA', tag: 'Seraphine Aldra · arcana proibida',
      hp: 95, mp: 120, str: 4, dex: 5, int: 16, speed: 196,
      weapon: 'cajado_carvalho', armor: 'manto_fogo', ring: null,
      skill: 'fireball', skillName: 'Orbe Ígneo', skillCost: 14, skillCd: 2.6,
      desc: 'Frágil, mas destrói à distância. +30% de dano com cajados.',
      bonus: { staff: 0.3 },
      palette: { skin: '#e0b48c', cloth: '#3a2f7a', cloth2: '#241d52', armor: '#7f6bd8', armor2: '#4a3d9e', hair: '#cfd6e8', glow: '#8f7bff' }
    },
    ladino: {
      id: 'ladino', name: 'LADINO', tag: 'Vesper · sombra e lâmina',
      hp: 115, mp: 60, str: 8, dex: 14, int: 5, speed: 262,
      weapon: 'adaga_sombria', armor: 'manto_bruma', ring: null,
      skill: 'knives', skillName: 'Chuva de Facas', skillCost: 10, skillCd: 2.2,
      desc: 'Rápido e letal. +30% de dano com adagas e +12% de esquiva.',
      bonus: { dagger: 0.3 },
      palette: { skin: '#c99770', cloth: '#20402f', cloth2: '#122a1e', armor: '#3f6b52', armor2: '#24402f', hair: '#191410', glow: '#6ef2b0' }
    }
  };

  /* ---------------- raridade ---------------- */
  G.RARITY = {
    comum: { label: 'Comum', color: '#b9b2a2', mul: 0 },
    raro: { label: 'Raro', color: '#5fa8ff', mul: 1 },
    epico: { label: 'Épico', color: '#b47bff', mul: 2 },
    lendario: { label: 'Lendário', color: '#ffb347', mul: 3 }
  };

  /* ---------------- armas (todas arremessadas) ----------------
     style: straight (giram em linha reta) | arc (gravidade, quebram reforçados)
            orb (esfera mágica que explode em área)
     heavy: quebra caixas reforçadas e paredes rachadas. */
  var W = G.WEAPONS = {
    adaga_sombria:     { name: 'Adaga Sombria', type: 'dagger', style: 'straight', dmg: 9,  cd: 0.30, element: 'trevas', rarity: 'comum', price: 0,   size: 0.9, color: '#9aa7c0' },
    adaga_venenosa:    { name: 'Estilete Peçonhento', type: 'dagger', style: 'straight', dmg: 16, cd: 0.27, element: 'agua', rarity: 'raro', price: 240, size: 1, color: '#7fd86a' },
    lame_gemea:        { name: 'Lâmina Gêmea', type: 'dagger', style: 'straight', dmg: 24, cd: 0.23, element: 'trevas', rarity: 'epico', price: 580, size: 1, color: '#6ef2b0' },

    espada_ferro:      { name: 'Espada Enferrujada', type: 'sword', style: 'straight', dmg: 12, cd: 0.44, element: 'neutro', rarity: 'comum', price: 0, size: 1, color: '#b9b2a2' },
    espada_aco:        { name: 'Lâmina de Aço', type: 'sword', style: 'straight', dmg: 19, cd: 0.42, element: 'terra', rarity: 'comum', price: 90, size: 1, color: '#d7dde8' },
    gladius:           { name: 'Gladius da Guarda', type: 'sword', style: 'straight', dmg: 26, cd: 0.38, element: 'luz', rarity: 'raro', price: 210, size: 1, color: '#cfa964' },
    espada_crepusculo: { name: 'Espada do Crepúsculo', type: 'sword', style: 'straight', dmg: 35, cd: 0.36, element: 'trevas', rarity: 'epico', price: 520, size: 1.1, color: '#a98bff' },
    lamina_fogo:       { name: 'Lâmina Incandescente', type: 'sword', style: 'straight', dmg: 31, cd: 0.37, element: 'fogo', rarity: 'epico', price: 500, size: 1, color: '#ff9a5a' },

    machado_guerra:    { name: 'Machado de Guerra', type: 'axe', style: 'arc', dmg: 29, cd: 0.66, element: 'terra', rarity: 'comum', price: 160, size: 1, heavy: true, color: '#9aa3b2' },
    machado_carniceiro:{ name: 'Machado do Carniceiro', type: 'axe', style: 'arc', dmg: 44, cd: 0.70, element: 'fogo', rarity: 'epico', price: 610, size: 1.1, heavy: true, color: '#d05a4a' },

    martelo_pedra:     { name: 'Martelo de Pedra', type: 'hammer', style: 'arc', dmg: 37, cd: 0.82, element: 'terra', rarity: 'raro', price: 320, size: 1, heavy: true, color: '#a29a86' },
    martelo_trovao:    { name: 'Martelo do Trovão', type: 'hammer', style: 'arc', dmg: 54, cd: 0.86, element: 'luz', rarity: 'epico', price: 700, size: 1.1, heavy: true, color: '#ffe9a8' },
    martelo_tita:      { name: 'Martelo do Titã', type: 'hammer', style: 'arc', dmg: 66, cd: 0.94, element: 'terra', rarity: 'lendario', price: 1100, size: 1.2, heavy: true, color: '#d8b06a' },

    cajado_carvalho:   { name: 'Cajado de Carvalho', type: 'staff', style: 'orb', dmg: 14, cd: 0.58, element: 'neutro', rarity: 'comum', price: 0, size: 1, color: '#8b6a45' },
    cetro_gelido:      { name: 'Cetro Gélido', type: 'staff', style: 'orb', dmg: 24, cd: 0.54, element: 'gelo', rarity: 'raro', price: 280, size: 1, color: '#7fd0ff' },
    cajado_agua:       { name: 'Cajado das Marés', type: 'staff', style: 'orb', dmg: 27, cd: 0.53, element: 'agua', rarity: 'raro', price: 300, size: 1, color: '#4aa8ff' },
    cajado_abismo:     { name: 'Cajado do Abismo', type: 'staff', style: 'orb', dmg: 37, cd: 0.52, element: 'trevas', rarity: 'lendario', price: 900, size: 1, color: '#c06bff' },

    lanca_guarda:      { name: 'Lança da Guarda', type: 'spear', style: 'straight', dmg: 21, cd: 0.48, element: 'neutro', rarity: 'raro', price: 190, size: 1.15, color: '#cfc7b2' },
    lanca_raios:       { name: 'Lança de Raios', type: 'spear', style: 'straight', dmg: 33, cd: 0.46, element: 'luz', rarity: 'epico', price: 540, size: 1.2, color: '#ffe9a8' }
  };

  /* ---------------- armaduras e capas (slot 1) ----------------
     Alteram defesa, velocidade, altura do pulo, dano por tipo de arma e visual. */
  G.ARMORS = {
    armadura_aprendiz: {
      name: 'Armadura do Aprendiz', def: 5, element: 'neutro', rarity: 'comum', price: 0,
      desc: 'Couro batido e placas soltas.',
      colors: { cloth: '#6b5a4a', cloth2: '#3e332a', armor: '#9a8f7c', armor2: '#5d5548', cape: '#5c1c24' }
    },
    capa_cacador: {
      name: 'Capa do Caçador', def: 3, speedMul: 1.20, jumpMul: 1.04, element: 'terra',
      bonus: { dagger: 0.35 }, rarity: 'raro', price: 260,
      desc: '+20% velocidade · +35% dano de adagas.',
      colors: { cloth: '#2f4a33', cloth2: '#1b2e20', armor: '#7a5f3a', armor2: '#4a3a24', cape: '#3d6b45' }
    },
    manto_fogo: {
      name: 'Manto do Inquisidor', def: 6, element: 'fogo', bonus: { staff: 0.15 },
      rarity: 'raro', price: 240,
      desc: 'Imunidade a lava com build de Fogo.',
      colors: { cloth: '#5a1f28', cloth2: '#33101a', armor: '#c05a3a', armor2: '#7a2f20', cape: '#b8323c' }
    },
    manto_gelo: {
      name: 'Manto de Geada', def: 8, element: 'gelo', bonus: { staff: 0.25 },
      rarity: 'raro', price: 300,
      desc: 'Imunidade a geada com build de Gelo.',
      colors: { cloth: '#24455a', cloth2: '#122838', armor: '#7fd0ff', armor2: '#3d7a9e', cape: '#4a88b0' }
    },
    manto_bruma: {
      name: 'Manto de Bruma', def: 6, speedMul: 1.10, element: 'agua', bonus: { dagger: 0.25 },
      rarity: 'raro', price: 280,
      desc: '+10% velocidade · +25% dano de adagas.',
      colors: { cloth: '#1f3a4a', cloth2: '#122530', armor: '#4aa8ff', armor2: '#265f8f', cape: '#2a5f7a' }
    },
    couraca_luz: {
      name: 'Couraça da Aurora', def: 13, element: 'luz', bonus: { sword: 0.25 },
      rarity: 'epico', price: 480,
      desc: 'Placas douradas · +25% dano de espadas.',
      colors: { cloth: '#5a4a22', cloth2: '#332a12', armor: '#ffe9a8', armor2: '#b08a3a', cape: '#e8c46a' }
    },
    armadura_abismo: {
      name: 'Armadura do Abismo', def: 15, element: 'trevas', bonus: { axe: 0.30 },
      rarity: 'epico', price: 560,
      desc: 'Escamas negras · +30% dano de machados.',
      colors: { cloth: '#2a1220', cloth2: '#160810', armor: '#7a2a3a', armor2: '#3d1220', cape: '#8c1f2c' }
    },
    armadura_tita: {
      name: 'Armadura do Titã', def: 20, speedMul: 0.92, jumpMul: 0.96, element: 'terra',
      bonus: { hammer: 0.40 }, rarity: 'epico', price: 620,
      desc: 'Alta defesa, -8% velocidade · +40% dano de martelos.',
      colors: { cloth: '#4a4436', cloth2: '#2b271f', armor: '#b0a88f', armor2: '#6b6450', cape: '#7a3a2a' }
    },
    bruma_estelar: {
      name: 'Bruma Estelar', def: 17, jumpMul: 1.08, element: 'luz', bonus: { spear: 0.25, dagger: 0.15 },
      rarity: 'lendario', price: 980,
      desc: 'Achado em sala secreta. +8% pulo e dano com lanças.',
      colors: { cloth: '#3a3560', cloth2: '#221e3d', armor: '#d8d0ff', armor2: '#7f6bd8', cape: '#6b5ac0' }
    }
  };

  /* ---------------- anéis / acessórios (slot 3) ---------------- */
  G.RINGS = {
    anel_ferro:     { name: 'Anel de Ferro', def: 4, element: 'neutro', rarity: 'comum', price: 90, desc: '+4 defesa.' },
    anel_velocidade:{ name: 'Anel do Vento', speedMul: 1.10, element: 'terra', rarity: 'raro', price: 140, desc: '+10% velocidade.' },
    anel_pulo:      { name: 'Anel Saltador', doubleJump: true, jumpMul: 1.05, element: 'luz', rarity: 'raro', price: 180, desc: 'Pulo duplo.' },
    anel_critico:   { name: 'Anel do Carrasco', crit: 0.14, dmgMul: 1.08, element: 'trevas', rarity: 'epico', price: 340, desc: '+14% crítico · +8% dano.' },
    anel_chamas:    { name: 'Anel das Chamas', element: 'fogo', dmgMul: 1.10, regenMp: 1.2, rarity: 'raro', price: 260, desc: '+10% dano · mana regenera.' },
    anel_gelo:      { name: 'Anel de Cristal', element: 'gelo', def: 6, dmgMul: 1.08, rarity: 'raro', price: 260, desc: '+6 defesa · +8% dano.' },
    anel_regen:     { name: 'Anel da Vida', regenHp: 1.6, element: 'agua', rarity: 'epico', price: 380, desc: 'Regenera 1,6 de vida/s.' },
    anel_abismo:    {
      name: 'Anel do Abismo', doubleJump: true, dmgMul: 1.35, element: 'trevas', rarity: 'lendario',
      price: 0, secret: true, desc: 'SECRETO · pulo duplo e +35% de dano. Escondido atrás de uma parede falsa.',
      colors: { gem: '#c06bff' }
    }
  };

  /* ---------------- consumíveis ---------------- */
  G.CONSUMABLES = {
    potion: { name: 'Poção de Vida', price: 45, heals: 'hp', amount: 0.45, color: '#ff4a6a' },
    mana:   { name: 'Poção de Mana', price: 35, heals: 'mp', amount: 0.5, color: '#5fa8ff' }
  };

  /* ---------------- inimigos ---------------- */
  G.ENEMIES = {
    goblin:     { name: 'Goblin',        art: 'goblin', hp: 58,  dmg: 9,  speed: 118, w: 36, h: 50, xp: 11, gold: 4, ai: 'melee', reach: 48, atkCd: 1.05, windup: 0.32, mass: 1 },
    bat:        { name: 'Morcego',       art: 'bat', hp: 34,  dmg: 7,  speed: 158, w: 38, h: 28, xp: 9,  gold: 3, ai: 'flyer', reach: 40, atkCd: 0.9,  windup: 0.22, mass: 0.6 },
    skeleton:   { name: 'Esqueleto',     art: 'skeleton', hp: 82, dmg: 12, speed: 108, w: 36, h: 58, xp: 15, gold: 5, ai: 'melee', reach: 54, atkCd: 1.2, windup: 0.38, mass: 1 },
    slime:      { name: 'Gosma',         art: 'slime', hp: 70,  dmg: 10, speed: 74,  w: 46, h: 38, xp: 11, gold: 4, ai: 'hopper', reach: 44, atkCd: 1.3, windup: 0.3, mass: 0.9 },
    zombie:     { name: 'Carniçal',      art: 'zombie', hp: 128, dmg: 15, speed: 66,  w: 40, h: 60, xp: 19, gold: 6, ai: 'melee', reach: 50, atkCd: 1.4, windup: 0.46, mass: 1.3 },
    imp:        { name: 'Diabrete',      art: 'imp', hp: 58,  dmg: 11, speed: 132, w: 34, h: 38, xp: 17, gold: 7, ai: 'ranged', reach: 300, atkCd: 1.6, windup: 0.42, mass: 0.7, proj: 'fire' },
    armored:    { name: 'Guarda Negro',  art: 'armored', hp: 205, dmg: 20, speed: 86, w: 46, h: 64, xp: 32, gold: 14, ai: 'melee', reach: 62, atkCd: 1.5, windup: 0.5, mass: 2.2 },
    wraith:     { name: 'Espectro',      art: 'wraith', hp: 100, dmg: 14, speed: 118, w: 42, h: 58, xp: 24, gold: 9, ai: 'ranged', reach: 280, atkCd: 1.7, windup: 0.5, mass: 0.5, proj: 'shadow', fly: true },
    spider:     { name: 'Aranha',        art: 'spider', hp: 50,  dmg: 9,  speed: 178, w: 42, h: 30, xp: 11, gold: 4, ai: 'melee', reach: 44, atkCd: 0.8, windup: 0.2, mass: 0.7 },
    bonecaller: { name: 'Conjurador',    art: 'bonecaller', hp: 96, dmg: 12, speed: 92, w: 38, h: 60, xp: 26, gold: 10, ai: 'ranged', reach: 320, atkCd: 2.1, windup: 0.6, mass: 1, proj: 'skull' },
    abyssguard: { name: 'Guarda do Abismo', art: 'abyssguard', hp: 250, dmg: 24, speed: 104, w: 48, h: 68, xp: 44, gold: 18, ai: 'melee', reach: 66, atkCd: 1.3, windup: 0.42, mass: 2.4 }
  };

  /* ---------------- chefes (somente fases de chefe) ---------------- */
  G.BOSSES = {
    gorgar: {
      id: 'gorgar', name: 'GORGAR, O COVEIRO', art: 'gorgar', hp: 1200, w: 92, h: 118,
      speed: 88, dmg: 18, xp: 420, gold: 260, title: 'Ele cava covas. E não gosta de esperar.',
      palette: { skin: '#7f9a6a', cloth: '#4a3b52', cloth2: '#302539', armor: '#8a7a5c', armor2: '#5c5039', glow: '#ff8a3d' }
    },
    abismo: {
      id: 'abismo', name: 'CAVALEIRO DO ABISMO', art: 'abismo', hp: 1600, w: 84, h: 118,
      speed: 128, dmg: 25, xp: 520, gold: 320, title: 'Sua armadura é feita de promessas quebradas.',
      palette: { skin: '#5a5568', cloth: '#241f2e', cloth2: '#141019', armor: '#6f6a80', armor2: '#3a3546', glow: '#ff4a4a' }
    },
    viuva: {
      id: 'viuva', name: 'VIÚVA, RAINHA DAS TEIAS', art: 'viuva', hp: 1000, w: 106, h: 86,
      speed: 110, dmg: 17, xp: 380, gold: 220, title: 'Cada fio é um aviso que ninguém escutou.',
      palette: { skin: '#2a2233', cloth: '#191322', cloth2: '#0e0a16', armor: '#b8486b', armor2: '#7a2a45', glow: '#ff5f9e' }
    },
    malakar: {
      id: 'malakar', name: 'MALAKAR, O NECROMANTE', art: 'malakar', hp: 1350, w: 76, h: 108,
      speed: 96, dmg: 21, xp: 460, gold: 260, title: 'A morte é só o começo do contrato.',
      palette: { skin: '#cbbdae', cloth: '#2b2440', cloth2: '#171227', armor: '#7f6bd8', armor2: '#453a7a', glow: '#8f7bff' }
    },
    devorador: {
      id: 'devorador', name: 'O DEVORADOR', art: 'devorador', hp: 2400, w: 126, h: 150,
      speed: 78, dmg: 30, xp: 1200, gold: 800, title: 'Não é um deus. É o que sobrou do último.',
      palette: { skin: '#4a2f52', cloth: '#22122b', cloth2: '#12080f', armor: '#8c3b52', armor2: '#4d1d2c', glow: '#ff3d6e' }
    }
  };

  /* ---------------- arquitetura de fases ----------------
     Constrói sólidos, fossos, escadas, plataformas e conteúdo a partir de
     uma especificação compacta. O chão é quebrado em segmentos pelos fossos —
     nenhum tile some e toda a colisão é AABB real. */
  var GROUND = 468;
  var FLOOR_H = 190; /* espessura visual do chão */

  function plat(x, y, w, oneWay) {
    return { x: x, y: y, w: w, h: 18, oneWay: oneWay !== false, tag: 'ledge' };
  }

  function stage(o) {
    var s = {
      id: o.id, name: o.name, music: o.music || 'crypt', palette: o.palette,
      props: o.props || 'tombstone', width: o.width, groundY: GROUND,
      boss: o.boss || null, isBoss: !!o.boss,
      solids: [], pits: [], ladders: [], platforms: [],
      spawns: o.spawns || [], crates: o.crates || [], barrels: o.barrels || [],
      chests: o.chests || [], keys: o.keys || [], doors: o.doors || [],
      secrets: o.secrets || [], torches: [], stars: o.stars || null
    };

    /* chão em segmentos: cada fosso abre um vão de verdade */
    var pits = (o.pits || []).slice().sort(function (a, b) { return a.x - b.x; });
    var cur = 0;
    for (var i = 0; i < pits.length; i++) {
      var pit = pits[i];
      if (pit.x > cur) {
        s.solids.push({ x: cur, y: GROUND, w: pit.x - cur, h: FLOOR_H, tag: 'ground' });
      }
      s.pits.push({ x: pit.x, y: GROUND - 8, w: pit.w, h: 96, type: pit.type || 'spikes' });
      cur = pit.x + pit.w;
    }
    if (cur < s.width) s.solids.push({ x: cur, y: GROUND, w: s.width - cur, h: FLOOR_H, tag: 'ground' });

    /* andares superiores e plataformas */
    var ledges = o.ledges || [];
    for (var L = 0; L < ledges.length; L++) {
      var l = ledges[L];
      var pf = plat(l[0], l[1], l[2], l[3]);
      s.platforms.push(pf);
      s.solids.push(pf);
    }

    /* escadas: ligam o chão ao andar */
    var ladders = o.ladders || [];
    for (var K = 0; K < ladders.length; K++) {
      var lad = ladders[K];
      s.ladders.push({ x: lad[0], y: lad[1], w: 30, h: lad[2] - lad[1] });
    }

    /* tochas a cada 300 px */
    for (var tx = 180; tx < s.width - 120; tx += 300) s.torches.push({ x: tx, seed: tx });

    /* normaliza conteúdo */
    s.crates = s.crates.map(function (c) { return { x: c[0], y: GROUND - 36, w: 42, h: 36, type: c[1] || 'crate', hp: (c[1] === 'reinforced' ? 4 : 2), broken: false }; });
    s.barrels = s.barrels.map(function (c) { return { x: c[0], y: GROUND - 42, w: 34, h: 42, type: 'barrel', hp: 2, broken: false }; });
    s.chests = s.chests.map(function (c) { return { x: c[0], y: GROUND - 38, w: 54, h: 38, reward: c[1] || 'gold', opened: false }; });
    s.keys = s.keys.map(function (k) { return { x: k[0], y: GROUND - 54, w: 24, h: 24, keyId: k[1] || 'chave', taken: false }; });
    s.doors = s.doors.map(function (d) { return { x: d[0], y: GROUND - 122, w: 28, h: 122, keyId: d[1] || 'chave', open: false }; });
    s.secrets = s.secrets.map(function (w) {
      return { x: w[0], y: GROUND - 128, w: 26, h: 128, hp: 4, broken: false, opened: false, reward: w[1] || 'ring' };
    });
    return s;
  }

  var PAL = {
    crypt:   { key: 'crypt', sky1: '#1a1b2e', sky2: '#0b0b16', fog: '#5a4a7a', ground: '#2a2530', ground2: '#1a1720', glow: '#8f7bff', accent: '#6f6378', block: '#332c3e', block2: '#211b29' },
    ice:     { key: 'ice', sky1: '#12222e', sky2: '#070f16', fog: '#4a7a9a', ground: '#1e2a33', ground2: '#121b22', glow: '#7fd0ff', accent: '#4f6b7c', block: '#284251', block2: '#182a34' },
    forest:  { key: 'forest', sky1: '#14251c', sky2: '#070d0a', fog: '#4a8a5a', ground: '#202c22', ground2: '#131c15', glow: '#6ef2b0', accent: '#3d5c42', block: '#2a3f2d', block2: '#19261b' },
    bone:    { key: 'bone', sky1: '#221a20', sky2: '#0b0709', fog: '#8a6a5a', ground: '#2a2024', ground2: '#1a1216', glow: '#ff8a5a', accent: '#6a4a4a', block: '#3a2b2f', block2: '#241a1d' },
    abyss:   { key: 'abyss', sky1: '#2a1020', sky2: '#0d0509', fog: '#a03a5a', ground: '#2c1a24', ground2: '#1a0e15', glow: '#ff3d6e', accent: '#7a3048', block: '#40202e', block2: '#28131c' }
  };

  /* ---------------- história ---------------- */
  G.STORIES = {
    1: {
      title: 'O SELO RACHADO',
      pt: ['Há três noites o Selo do Abismo rachou sob o cemitério de Vael. Os mortos que dormiam sob as lápides ergueram-se, e a névoa passou a sussurrar um nome proibido.',
           'Você é o último portador da Lâmina Arcana. Atravesse o cemitério esquecido, recupere a primeira chave e chegue à cripta antes que o rasgo se alargue.'],
      en: ['Three nights ago the Abyss Seal cracked beneath the graveyard of Vael. The dead rose from their slabs, and the mist began whispering a forbidden name.',
           'You are the last bearer of the Arcane Blade. Cross the forgotten cemetery, recover the first key and reach the crypt before the rift widens.']
    },
    2: {
      title: 'O JURAMENTO DE GELO',
      pt: ['Os salões de gelo guardam o juramento dos antigos guardiões: nenhum vivo atravessa o portal. O frio não é natural — é a vontade de alguém que ainda respira no fundo do salão.',
           'Cada pilar congelado é um guardião petrificado. Liberte a passagem sem quebrar o juramento que mantém o Abismo preso.'],
      en: ['The ice halls keep the oath of the old wardens: no living soul crosses the gate. The cold is not natural — it is the will of someone still breathing deep within the hall.',
           'Every frozen pillar is a petrified warden. Open the way without breaking the oath that keeps the Abyss bound.']
    },
    3: {
      title: 'A FLORESTA QUE GRITA',
      pt: ['A Floresta Corrompida não morreu: ela foi tomada. Raízes crescem onde havia estradas e cada árvore carrega rostos de viajantes que tentaram chegar ao santuário.',
           'No coração da mata, um santuário ainda pulsa. Ele guarda a segunda chave — e a primeira prova de que o Abismo já esteve aqui antes.'],
      en: ['The Corrupted Forest did not die: it was taken. Roots grow where roads once lay, and every tree bears the faces of travelers who tried to reach the shrine.',
           'At the heart of the woods a shrine still pulses. It holds the second key — and the first proof that the Abyss has been here before.']
    },
    4: {
      title: 'OS OSSOS LEMBRAM',
      pt: ['As Catacumbas de Osso são um arquivo. Cada crânio empilhado pertence a alguém que tentou selar o Abismo e falhou. A poeira aqui tem memória.',
           'O caminho até a cripta do Coveiro passa por baixo dos mortos. Não acorde a legião que dorme nas paredes.'],
      en: ['The Catacombs of Bone are an archive. Every stacked skull belonged to someone who tried to seal the Abyss and failed. The dust here has memory.',
           'The road to the Gravedigger\u2019s crypt runs beneath the dead. Do not wake the legion sleeping in the walls.']
    },
    5: {
      title: 'O COVEIRO',
      pt: ['Gorgar, o Coveiro, foi o primeiro a tocar o Selo. Ele não o protege: ele o alimenta. A cripta é o ventre onde o Abismo aprendeu a ter fome.',
           'Derrube o Coveiro e tome dele a marca que abre as pontes de osso.'],
      en: ['Gorgar the Gravedigger was the first to touch the Seal. He does not protect it: he feeds it. The crypt is the womb where the Abyss learned hunger.',
           'Bring down the Gravedigger and take from him the mark that opens the bridges of bone.']
    },
    6: {
      title: 'PONTES SOBRE O VAZIO',
      pt: ['Sem o Coveiro, as pontes de osso se abrem — mas não para você. Cada passo ecoa em um abismo que responde com a sua própria voz.',
           'A travessia leva ao jardim submerso. Não olhe para baixo: lá embaixo, algo está aprendendo a imitar seus passos.'],
      en: ['With the Gravedigger gone, the bone bridges open — but not for you. Each step echoes into an abyss that answers with your own voice.',
           'The crossing leads to the sunken garden. Do not look down: something below is learning to imitate your steps.']
    },
    7: {
      title: 'JARDINS SUBMERSOS',
      pt: ['Os Jardins Submersos foram a última obra dos reis de Vael. Sob a água negra, estátuas de reis afogados apontam para uma armadura esquecida.',
           'A armadura é a chave. Vista-a e o Abismo passará a vê-lo como um dos seus.'],
      en: ['The Sunken Gardens were the last work of the kings of Vael. Beneath the black water, statues of drowned kings point toward a forgotten armor.',
           'The armor is the key. Wear it and the Abyss will see you as one of its own.']
    },
    8: {
      title: 'ESPELHOS DA ALMA',
      pt: ['A Sala dos Espelhos não reflete o corpo, mas a culpa. Em cada espelho você vê uma versão sua que desistiu no caminho.',
           'Quebre o espelho central e a passagem para o corredor das almas se abrirá. Mas o que sai dele usa o seu rosto.'],
      en: ['The Hall of Mirrors reflects not the body, but guilt. In every mirror you see a version of yourself who gave up along the way.',
           'Break the central mirror and the way to the corridor of souls will open. But what steps out wears your face.']
    },
    9: {
      title: 'O CORREDOR DAS ALMAS',
      pt: ['O Corredor das Almas é feito das vozes de todos os portadores da Lâmina. Eles gritam para que você volte. Um deles, porém, sussurra o caminho certo.',
           'No fim do corredor, o Trono do Abismo espera. O Selo não pode ser fechado de fora: ele precisa ser selado por dentro.'],
      en: ['The Corridor of Souls is made of the voices of every Blade bearer. They scream for you to turn back. One of them, however, whispers the right way.',
           'At the end of the corridor, the Throne of the Abyss waits. The Seal cannot be closed from outside: it must be sealed from within.']
    },
    10: {
      title: 'O DEVORADOR',
      pt: ['O Devorador nasceu da primeira rachadura. Ele comeu os reis, os guardiões e os nomes deles. Agora quer comer o seu.',
           'Não há portal de volta. A Lâmina Arcana só tem um último arremesso — e você é a única coisa entre o Abismo e o mundo.'],
      en: ['The Devourer was born from the first crack. It ate the kings, the wardens and their names. Now it wants yours.',
           'There is no portal back. The Arcane Blade has only one last throw — and you are the only thing between the Abyss and the world.']
    }
  };

  /* 10 fases. Fases 5 e 10 têm chefe; as outras terminam em portal com estrelas.
     Cada fase tem pelo menos um fosso, andares altos e um caminho alternativo. */
  G.STAGES = [
    stage({
      id: 1, name: 'CEMITÉRIO ESQUECIDO', music: 'crypt', props: 'tombstone', palette: PAL.crypt, width: 3300,
      pits: [{ x: 760, w: 86, type: 'spikes' }, { x: 1780, w: 96, type: 'spikes' }, { x: 2760, w: 84, type: 'spikes' }],
      ledges: [[420, 336, 190], [1180, 300, 210], [1560, 360, 150], [2140, 320, 200], [2460, 380, 150]],
      ladders: [[600, 336, 468], [1320, 300, 468], [2230, 320, 468]],
      spawns: [['goblin', 560], ['goblin', 900], ['bat', 1120], ['skeleton', 1380], ['slime', 1620], ['goblin', 1960], ['skeleton', 2320], ['bat', 2520], ['goblin', 2880]],
      crates: [[340, 'crate'], [1010, 'crate'], [1250, 'reinforced'], [1960, 'crate'], [2600, 'crate']],
      barrels: [[700, 'barrel'], [2400, 'barrel']],
      chests: [[1500, 'potion'], [2300, 'gold']],
      keys: [[3000, 'chave_1']],
      doors: [[3100, 'chave_1']]
    }),
    stage({
      id: 2, name: 'SALÕES DE GELO', music: 'crypt', props: 'pillar', palette: PAL.ice, width: 3400,
      pits: [{ x: 900, w: 92, type: 'frost' }, { x: 1880, w: 110, type: 'frost' }],
      ledges: [[380, 344, 200], [900, 290, 160], [1420, 330, 210], [1900, 270, 150], [2350, 340, 200]],
      ladders: [[500, 344, 468], [1500, 330, 468], [2440, 340, 468]],
      spawns: [['skeleton', 620], ['bat', 820], ['spider', 1180], ['imp', 1360], ['skeleton', 1700], ['armored', 2100], ['spider', 2500], ['wraith', 2700], ['skeleton', 2920]],
      crates: [[290, 'crate'], [1150, 'crate'], [1700, 'reinforced'], [2600, 'crate']],
      barrels: [[1300, 'barrel'], [2240, 'barrel']],
      chests: [[1580, 'mana'], [2660, 'gold']],
      secrets: [[3060, 'ring']],
      keys: [[2860, 'chave_2']],
      doors: [[2980, 'chave_2']]
    }),
    stage({
      id: 3, name: 'FLORESTA CORROMPIDA', music: 'forest', props: 'tree', palette: PAL.forest, width: 3600,
      pits: [{ x: 620, w: 88, type: 'poison' }, { x: 1560, w: 120, type: 'poison' }, { x: 2500, w: 100, type: 'spikes' }],
      ledges: [[440, 330, 180], [980, 280, 190], [1380, 360, 160], [2060, 300, 200], [2700, 340, 190], [3050, 280, 160]],
      ladders: [[540, 330, 468], [1060, 280, 468], [2150, 300, 468], [3080, 280, 468]],
      spawns: [['goblin', 520], ['wraith', 760], ['zombie', 1000], ['bat', 1250], ['imp', 1420], ['zombie', 1800], ['goblin', 2020], ['wraith', 2300], ['spider', 2680], ['zombie', 3000], ['bat', 3180]],
      crates: [[360, 'crate'], [1100, 'reinforced'], [1900, 'crate'], [2840, 'crate'], [3200, 'crate']],
      barrels: [[820, 'barrel'], [2220, 'barrel']],
      chests: [[1440, 'potion'], [2860, 'gold']],
      keys: [[3360, 'chave_3']],
      doors: [[3440, 'chave_3']]
    }),
    stage({
      id: 4, name: 'CATACUMBAS DE OSSO', music: 'crypt', props: 'skull', palette: PAL.bone, width: 3700,
      pits: [{ x: 720, w: 100, type: 'spikes' }, { x: 1740, w: 118, type: 'lava' }, { x: 2700, w: 96, type: 'spikes' }],
      ledges: [[400, 340, 170], [960, 286, 160], [1420, 340, 190], [2080, 296, 170], [2560, 350, 180], [3060, 300, 170]],
      ladders: [[520, 340, 468], [1000, 286, 468], [1480, 340, 468], [2140, 296, 468], [3110, 300, 468]],
      spawns: [['skeleton', 540], ['skeleton', 880], ['bat', 1120], ['armored', 1340], ['imp', 1620], ['zombie', 2020], ['bonecaller', 2260], ['skeleton', 2520], ['spider', 2880], ['armored', 3160], ['wraith', 3380]],
      crates: [[300, 'crate'], [1180, 'reinforced'], [2080, 'crate'], [2960, 'reinforced']],
      barrels: [[980, 'barrel'], [2640, 'barrel']],
      chests: [[1540, 'potion'], [2600, 'gold'], [3200, 'mana']],
      keys: [[3380, 'chave_4']],
      doors: [[3470, 'chave_4']]
    }),
    stage({
      id: 5, name: 'CRIPTA DO COVEIRO', music: 'abyss', props: 'tombstone', palette: PAL.bone, width: 3000, boss: 'gorgar',
      pits: [{ x: 640, w: 90, type: 'spikes' }, { x: 1500, w: 100, type: 'lava' }],
      ledges: [[380, 340, 180], [1060, 300, 200], [1360, 380, 140], [1960, 320, 180]],
      ladders: [[470, 340, 468], [1130, 300, 468], [2010, 320, 468]],
      spawns: [['skeleton', 520], ['armored', 860], ['bat', 1120], ['zombie', 1260], ['abyssguard', 1750], ['wraith', 1920]],
      crates: [[320, 'reinforced'], [1200, 'crate'], [1860, 'crate']],
      barrels: [[900, 'barrel']],
      chests: [[1420, 'potion'], [1900, 'gold']],
      keys: [[2000, 'chave_5']],
      doors: [[2100, 'chave_5']],
      stars: null
    }),
    stage({
      id: 6, name: 'PONTES DE OSSO', music: 'crypt', props: 'skull', palette: PAL.bone, width: 3500,
      pits: [{ x: 560, w: 120, type: 'spikes' }, { x: 1460, w: 150, type: 'lava' }, { x: 2480, w: 140, type: 'spikes' }],
      ledges: [[500, 320, 190], [1180, 280, 160], [1700, 340, 210], [2240, 300, 180], [2860, 340, 200]],
      ladders: [[590, 320, 468], [1240, 280, 468], [1800, 340, 468], [2900, 340, 468]],
      spawns: [['skeleton', 420], ['imp', 780], ['armored', 1040], ['bat', 1320], ['zombie', 1640], ['bonecaller', 1940], ['skeleton', 2200], ['spider', 2380], ['armored', 2700], ['wraith', 3020]],
      crates: [[300, 'crate'], [1300, 'reinforced'], [2060, 'crate'], [3000, 'reinforced']],
      barrels: [[880, 'barrel'], [2600, 'barrel']],
      chests: [[1560, 'mana'], [2740, 'gold']],
      keys: [[3260, 'chave_6']],
      doors: [[3360, 'chave_6']]
    }),
    stage({
      id: 7, name: 'JARDINS SUBMERSOS', music: 'forest', props: 'tree', palette: PAL.forest, width: 3600,
      pits: [{ x: 680, w: 130, type: 'poison' }, { x: 1640, w: 140, type: 'poison' }, { x: 2660, w: 130, type: 'lava' }],
      ledges: [[420, 330, 180], [1120, 280, 190], [1520, 360, 150], [2180, 296, 190], [2900, 330, 200]],
      ladders: [[520, 330, 468], [1180, 280, 468], [2250, 296, 468], [2960, 330, 468]],
      spawns: [['goblin', 480], ['spider', 840], ['zombie', 1100], ['wraith', 1380], ['imp', 1560], ['spider', 1900], ['armored', 2120], ['zombie', 2440], ['bat', 2620], ['wraith', 2880], ['abyssguard', 3160]],
      crates: [[320, 'crate'], [1240, 'reinforced'], [2000, 'crate'], [3080, 'reinforced']],
      barrels: [[900, 'barrel'], [2350, 'barrel']],
      chests: [[1500, 'potion'], [2800, 'gold']],
      secrets: [[3300, 'armor']],
      keys: [[3380, 'chave_7']],
      doors: [[3450, 'chave_7']]
    }),
    stage({
      id: 8, name: 'SALA DOS ESPELHOS', music: 'crypt', props: 'pillar', palette: PAL.ice, width: 3700,
      pits: [{ x: 820, w: 110, type: 'frost' }, { x: 1780, w: 120, type: 'frost' }, { x: 2760, w: 110, type: 'spikes' }],
      ledges: [[400, 340, 190], [1000, 286, 170], [1480, 340, 200], [2160, 290, 180], [2640, 350, 170], [3160, 300, 180]],
      ladders: [[520, 340, 468], [1060, 286, 468], [1540, 340, 468], [2220, 290, 468], [2700, 350, 468], [3220, 300, 468]],
      spawns: [['skeleton', 500], ['imp', 760], ['wraith', 980], ['armored', 1260], ['bat', 1440], ['spider', 1700], ['bonecaller', 1980], ['abyssguard', 2280], ['wraith', 2560], ['armored', 2900], ['imp', 3200], ['skeleton', 3420]],
      crates: [[300, 'crate'], [1140, 'reinforced'], [2100, 'crate'], [3000, 'reinforced']],
      barrels: [[900, 'barrel'], [2500, 'barrel']],
      chests: [[1600, 'mana'], [2840, 'gold'], [3300, 'potion']],
      keys: [[3380, 'chave_8']],
      doors: [[3470, 'chave_8']]
    }),
    stage({
      id: 9, name: 'CORREDOR DAS ALMAS', music: 'abyss', props: 'banner', palette: PAL.abyss, width: 3800,
      pits: [{ x: 740, w: 120, type: 'lava' }, { x: 1700, w: 130, type: 'dark' }, { x: 2700, w: 120, type: 'lava' }],
      ledges: [[420, 330, 190], [1080, 280, 180], [1520, 360, 150], [2120, 300, 190], [2560, 350, 170], [3160, 296, 190]],
      ladders: [[530, 330, 468], [1150, 280, 468], [2180, 300, 468], [3210, 296, 468]],
      spawns: [['abyssguard', 520], ['wraith', 860], ['imp', 1080], ['zombie', 1320], ['armored', 1560], ['skeleton', 1880], ['abyssguard', 2200], ['bat', 2420], ['wraith', 2660], ['armored', 2900], ['bonecaller', 3120], ['abyssguard', 3420]],
      crates: [[320, 'crate'], [1240, 'reinforced'], [2080, 'crate'], [3060, 'reinforced']],
      barrels: [[940, 'barrel'], [2600, 'barrel']],
      chests: [[1620, 'potion'], [2540, 'gold'], [3340, 'mana']],
      keys: [[3540, 'chave_9']],
      doors: [[3640, 'chave_9']]
    }),
    stage({
      id: 10, name: 'TRONO DO ABISMO', music: 'abyss', props: 'banner', palette: PAL.abyss, width: 3200, boss: 'devorador',
      pits: [{ x: 700, w: 110, type: 'lava' }, { x: 1560, w: 120, type: 'dark' }],
      ledges: [[400, 336, 180], [1100, 290, 190], [1420, 380, 140], [2040, 320, 190]],
      ladders: [[490, 336, 468], [1170, 290, 468], [2090, 320, 468]],
      spawns: [['abyssguard', 560], ['wraith', 900], ['armored', 1120], ['imp', 1340], ['abyssguard', 1760], ['bonecaller', 1980], ['wraith', 2180]],
      crates: [[320, 'reinforced'], [1260, 'crate'], [1960, 'crate']],
      barrels: [[860, 'barrel']],
      chests: [[1480, 'potion'], [2060, 'gold']],
      keys: [[2180, 'chave_10']],
      doors: [[2280, 'chave_10']]
    })
  ];

  /* fases de chefe ganham arena e portão; as demais, portal de saída */
  for (var si = 0; si < G.STAGES.length; si++) {
    var st = G.STAGES[si];
    if (st.isBoss) {
      st.bossArenaX = st.width - 780;
      st.bossX = st.width - 420;
      st.exitX = null;
    } else {
      st.exitX = st.width - 120;
    }
    st.solidMap = null;
  }

  /* ---------------- loja ---------------- */
  /* sortimento por fase (os itens secretos nunca aparecem aqui) */
  G.SHOP = [
    { kind: 'consumable', id: 'potion', price: 45 },
    { kind: 'consumable', id: 'mana', price: 35 },
    { kind: 'weapon', id: 'espada_aco', price: 90 },
    { kind: 'weapon', id: 'adaga_venenosa', price: 240 },
    { kind: 'weapon', id: 'cetro_gelido', price: 280 },
    { kind: 'weapon', id: 'machado_guerra', price: 160 },
    { kind: 'weapon', id: 'martelo_pedra', price: 320 },
    { kind: 'weapon', id: 'lanca_guarda', price: 190 },
    { kind: 'armor', id: 'capa_cacador', price: 260 },
    { kind: 'armor', id: 'manto_gelo', price: 300 },
    { kind: 'armor', id: 'couraca_luz', price: 480 },
    { kind: 'ring', id: 'anel_ferro', price: 90 },
    { kind: 'ring', id: 'anel_velocidade', price: 140 },
    { kind: 'ring', id: 'anel_pulo', price: 180 }
  ];

  /* ---------------- progressão ---------------- */
  G.XP_TABLE = function (level) { return Math.floor(60 * Math.pow(1.42, level - 1)); };
  G.STAR_REWARD = [0, 60, 120, 220];

  /* helper de sortimento rotativo (as fases liberam mais itens) */
  G.shopForStage = function (stageIndex) {
    var extra = [];
    if (stageIndex >= 2) extra.push({ kind: 'weapon', id: 'espada_crepusculo', price: 520 });
    if (stageIndex >= 3) extra.push({ kind: 'armor', id: 'armadura_tita', price: 620 });
    if (stageIndex >= 4) extra.push({ kind: 'ring', id: 'anel_critico', price: 340 });
    if (stageIndex >= 5) extra.push({ kind: 'weapon', id: 'martelo_trovao', price: 700 });
    if (stageIndex >= 6) extra.push({ kind: 'armor', id: 'armadura_abismo', price: 560 });
    if (stageIndex >= 7) extra.push({ kind: 'ring', id: 'anel_regen', price: 380 });
    if (stageIndex >= 8) extra.push({ kind: 'weapon', id: 'cajado_abismo', price: 900 });
    if (stageIndex >= 8) extra.push({ kind: 'armor', id: 'bruma_estelar', price: 980 });
    if (stageIndex >= 9) extra.push({ kind: 'weapon', id: 'martelo_tita', price: 1100 });
    return G.SHOP.concat(extra);
  };
})();

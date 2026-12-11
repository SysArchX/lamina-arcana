/* LÂMINA ARCANA — i18n (PT-BR / EN) */
(function () {
  'use strict';
  var G = window.G;
  var I = G.i18n = { lang: 'pt' };

  var STR = {
    pt: {
      title_sub: 'O SELO DO ABISMO',
      new_game: 'INICIAR', new_game_sub: 'nova jornada',
      continue: 'CONTINUAR', no_save: 'nenhum save encontrado',
      inventory_build: 'INVENTÁRIO E BUILD', inventory_build_sub: 'armas, armaduras, anéis e sinergia',
      book: 'O LIVRO DO SELO', book_sub: '13 capítulos de páginas viráveis',
      stage_map: 'MAPA DAS FASES', stage_map_sub: 'volte para fases já desbloqueadas',
      settings: 'CONFIGURAÇÕES', how_to_play: 'COMO JOGAR', credits: 'CRÉDITOS',
      title_hint: 'WASD / setas · ESPAÇO pula · J arremessa · K habilidade · I inventário',
      choose_hero: 'ESCOLHA SEU HERÓI',
      choose_hero_sub: 'cada um tem uma habilidade única (K)',
      choose_mode: 'ESCOLHA O MODO',
      choose_stage: 'ESCOLHA A FASE',
      chapter: 'CAPÍTULO',
      skip: 'PULAR',
      change_hero: 'TROCAR HERÓI',
      campanha: 'CAMPANHA',
      coop_online: 'CO-OP ONLINE',
      start_hint: 'clique em um herói para começar',
      back: 'VOLTAR',
      page: 'FOLHA', of: 'DE', pages: 'PÁGINAS',
      book_hint: '← → viram a página · ESC fecha o livro',
      book_quote: '"Crônicas de Vharen, escritas por quem ficou"',
      settings_saved: 'preferências salvas neste aparelho',
      music: 'MÚSICA', sfx: 'EFEITOS', screen_shake: 'TREMOR DE TELA',
      screen_shake_sub: 'balanço da câmera nos impactos',
      vibration: 'VIBRAÇÃO', vibration_sub: 'resposta tátil nos golpes e eventos',
      progress: 'PROGRESSO', has_save: 'há um save neste aparelho', no_save_device: 'nenhum save neste aparelho',
      erase_save: 'APAGAR SAVE', confirm_erase: 'CONFIRMAR?',
      erase_warn: 'apaga o progresso deste aparelho (não afeta outros jogadores)',
      settings_back_hint: 'ESC volta ao menu',
      multiplayer: 'MULTIPLAYER (BETA)', multiplayer_sub: 'co-op online por código',
      mp_desc: 'dois jogadores, mesma partida, pela internet',
      mp_class: 'CLASSE',
      mp_host: 'CRIAR SALA', mp_host_sub: 'você hospeda a partida',
      mp_join: 'LISTAR SALAS', mp_join_sub: 'veja os anfitriões online',
      mp_your_code: 'CÓDIGO DA SALA', mp_share_code: 'compartilhe com o amigo',
      mp_start: 'INICIAR PARTIDA',
      mp_code: 'CÓDIGO', mp_paste_code: 'COLAR CÓDIGO', mp_connect: 'CONECTAR',
      mp_wait_host: 'aguardando o host iniciar...',
      mp_list: 'SALAS ONLINE', mp_none: 'Nenhum anfitrião online agora',
      mp_note: 'requer internet. WebRTC/P2P direto entre os jogadores.',
      mp_enter_code: 'digite o código da sala',
      mp_enter_code_prompt: 'Código da sala:',
      mp_connecting: 'conectando...',
      on: 'LIGADA', off: 'MUDO', on_m: 'LIGADOS', off_m: 'MUDOS',
      on_g: 'LIGADO', off_g: 'DESLIGADO',
      help_move: 'Mover', help_jump: 'Pular / pulo duplo', help_throw: 'Arremessar (segure = carregado)', help_skill: 'Habilidade da classe',
      help_potion: 'Poção de vida', help_inv: 'Inventário / mochila', help_pause: 'Pausa',
      help_l1: 'Explore andares, escadas e salas secretas atrás de paredes falsas.',
      help_l2: 'Chaves abrem portas. Martelos e machados quebram caixas reforçadas.',
      help_l3: 'Chefes só nas fases 5 e 10. Ao fim, as estrelas medem abates, segredos e dano.',
      cred_1: 'RPG de ação com arte 100% procedural',
      cred_2: 'sprites pré-renderizados, cenários e áudio dinâmico procedural',
      cred_3: 'trilha em camadas que muda de exploração para combate e chefe',
      cred_4: 'inspirado nos clássicos beat\'em up de fantasia',
      cred_5: 'feito com HTML5 Canvas + WebAudio',
      level: 'NÍVEL', gold: 'OURO', kills: 'ABATES', secrets: 'SEGREDOS', keys: 'CHAVES', stars: 'ESTRELAS',
      damage: 'DANO', def: 'DEF', speed: 'VEL',
      charged: 'CARREGADO', boss: 'CHEFE',
      synergy: 'SINERGIA', synergy_full: 'SINERGIA COMPLETA',
      synergy_hint: 'Armadura + arma + anel do mesmo elemento.',
      synergy_bonus: '+75% de dano e defesa + imunidade à armadilha do elemento',
      no_synergy: 'sem sinergia',
      inventory: 'INVENTÁRIO', inventory_hint: 'tudo que você acha vai para a mochila. Equipe clicando nos itens.',
      equipped: 'EQUIPADO', empty: '— VAZIO —',
      weapon: 'ARMA', armor: 'ARMADURA', ring: 'ANEL',
      style: 'estilo', breaks: 'quebra reforçados', no_breaks: 'não quebra reforçados',
      skill: 'HABILIDADE', mana: 'MANA', hp: 'VIDA',
      nothing_here: 'nada aqui ainda — explore baús e salas secretas',
      shop: 'LOJA DO ACAMPAMENTO', shop_hint: 'comprar equipamento já equipa na hora',
      buy: 'COMPRAR', bought: 'COMPRADO', no_gold: 'OURO INSUFICIENTE',
      you_have: 'tem',
      consumables: 'CONSUMÍVEIS', weapons: 'ARMAS', armors: 'ARMADURAS', rings: 'ANÉIS',
      continue_next: 'CONTINUAR', retry: 'TENTAR DE NOVO', to_menu: 'MENU',
      result_reward: 'RECOMPENSA', result_gold: 'OURO',
      result_kills: 'Abates', result_secrets: 'Segredos', result_damage: 'Dano sofrido',
      no_damage: 'SEM DANO!', damage_taken: 'de dano',
      hero: 'Herói', stage_clear: 'FASE CONCLUÍDA', victory: 'VITÓRIA!', game_over: 'VOCÊ CAIU',
      paused: 'PAUSA', resume: 'CONTINUAR', restart: 'REINICIAR FASE',
      pause_map: 'MAPA / VIAJAR', pause_settings: 'CONFIGURAÇÕES',
      map_title: 'MAPA DAS FASES', map_hint: 'viaje para fases já desbloqueadas. Seu progresso e inventário são mantidos.',
      locked: 'BLOQUEADA', current: 'ATUAL', travel: 'VIAJAR',
      msg_key: 'CHAVE', msg_door_locked: 'PORTA TRANCADA — precisa de chave', msg_door_open: 'PORTA ABERTA',
      msg_need_heavy: 'PRECISA DE MACHADO/MARTELO', msg_no_potion: 'SEM POÇÃO', msg_no_mana_pot: 'SEM POÇÃO',
      msg_no_mana: 'SEM MANA', msg_cd: 'RECARGA...', msg_potion: '+VIDA', msg_mana: '+MANA',
      msg_chest: 'BAÚ!', msg_secret: 'SEGREDO!', msg_empty: 'VAZIO',
      msg_trap: 'ARMADILHA!', msg_fall: 'CAIU!', msg_blocked: 'BLOQUEADO',
      msg_checkpoint: 'CHECKPOINT', msg_map: 'VÁ ATÉ O PORTAL →',
      in_backpack: 'NA MOCHILA', equip_in_inv: '— equipe em I',
      language: 'IDIOMA', lang_name: 'Português',
      hp_label: 'VIDA', mana_label: 'MANA',
      stage_word: 'FASE',
      level_up: 'NÍVEL', hp_full: 'VIDA CHEIA', trap_spikes: 'ESPINHOS',
      wall_hollow: 'PAREDE OCA...', potions_2: '+2 POÇÕES', need_hammer: 'PRECISA DE MARTELO',
      potion_1: '+1 POÇÃO', final_campaign: 'FINALIZAR CAMPANHA', next_stage: 'PRÓXIMA FASE',
      play_again: 'JOGAR DE NOVO', hp_float: 'VIDA',
    },
    en: {
      title_sub: 'THE SEAL OF THE ABYSS',
      new_game: 'START', new_game_sub: 'new journey',
      continue: 'CONTINUE', no_save: 'no save found',
      inventory_build: 'INVENTORY & BUILD', inventory_build_sub: 'weapons, armor, rings and synergy',
      book: 'THE BOOK OF THE SEAL', book_sub: '13 turnable-page chapters',
      stage_map: 'STAGE MAP', stage_map_sub: 'travel to unlocked stages',
      settings: 'SETTINGS', how_to_play: 'HOW TO PLAY', credits: 'CREDITS',
      title_hint: 'WASD / arrows · SPACE jump · J throw · K skill · I inventory',
      choose_hero: 'CHOOSE YOUR HERO',
      choose_hero_sub: 'each has a unique skill (K)',
      choose_mode: 'CHOOSE THE MODE',
      choose_stage: 'CHOOSE THE STAGE',
      chapter: 'CHAPTER',
      skip: 'SKIP',
      change_hero: 'CHANGE HERO',
      campanha: 'CAMPAIGN',
      coop_online: 'ONLINE CO-OP',
      start_hint: 'click a hero to begin',
      back: 'BACK',
      page: 'LEAF', of: 'OF', pages: 'PAGES',
      book_hint: '← → turn pages · ESC close book',
      book_quote: '"Chronicles of Vharen, written by those who remained"',
      settings_saved: 'preferences saved on this device',
      music: 'MUSIC', sfx: 'SFX', screen_shake: 'SCREEN SHAKE',
      screen_shake_sub: 'camera shake on impacts',
      vibration: 'VIBRATION', vibration_sub: 'haptic feedback on hits and events',
      progress: 'PROGRESS', has_save: 'there is a save on this device', no_save_device: 'no save on this device',
      erase_save: 'DELETE SAVE', confirm_erase: 'CONFIRM?',
      erase_warn: 'erases progress on this device (does not affect other players)',
      settings_back_hint: 'ESC back to menu',
      multiplayer: 'MULTIPLAYER (BETA)', multiplayer_sub: 'online co-op via code',
      mp_desc: 'two players, same run, over the internet',
      mp_class: 'CLASS',
      mp_host: 'CREATE ROOM', mp_host_sub: 'you host the run',
      mp_join: 'LIST ROOMS', mp_join_sub: 'see online hosts',
      mp_your_code: 'ROOM CODE', mp_share_code: 'share with your friend',
      mp_start: 'START RUN',
      mp_code: 'CODE', mp_paste_code: 'PASTE CODE', mp_connect: 'CONNECT',
      mp_wait_host: 'waiting for host to start...',
      mp_list: 'ROOMS ONLINE', mp_none: 'No host online right now',
      mp_note: 'requires internet. Direct WebRTC/P2P between players.',
      mp_enter_code: 'enter the room code',
      mp_enter_code_prompt: 'Room code:',
      mp_connecting: 'connecting...',
      on: 'ON', off: 'MUTE', on_m: 'ON', off_m: 'MUTE',
      on_g: 'ON', off_g: 'OFF',
      help_move: 'Move', help_jump: 'Jump / double jump', help_throw: 'Throw (hold = charged)', help_skill: 'Class skill',
      help_potion: 'Health potion', help_inv: 'Inventory / backpack', help_pause: 'Pause',
      help_l1: 'Explore floors, ladders and secret rooms behind false walls.',
      help_l2: 'Keys open doors. Hammers and axes break reinforced crates.',
      help_l3: 'Bosses only on stages 5 and 10. Stars measure kills, secrets and damage.',
      cred_1: 'Action RPG with 100% procedural art',
      cred_2: 'pre-rendered sprites, environments and procedural dynamic audio',
      cred_3: 'layered soundtrack that shifts from exploration to combat and boss',
      cred_4: 'inspired by classic fantasy beat \'em ups',
      cred_5: 'built with HTML5 Canvas + WebAudio',
      level: 'LEVEL', gold: 'GOLD', kills: 'KILLS', secrets: 'SECRETS', keys: 'KEYS', stars: 'STARS',
      damage: 'DMG', def: 'DEF', speed: 'SPD',
      charged: 'CHARGED', boss: 'BOSS',
      synergy: 'SYNERGY', synergy_full: 'FULL SYNERGY',
      synergy_hint: 'Armor + weapon + ring of the same element.',
      synergy_bonus: '+75% damage and defense + immunity to that element\'s trap',
      no_synergy: 'no synergy',
      inventory: 'INVENTORY', inventory_hint: 'everything you find goes to your backpack. Equip by clicking items.',
      equipped: 'EQUIPPED', empty: '— EMPTY —',
      weapon: 'WEAPON', armor: 'ARMOR', ring: 'RING',
      style: 'style', breaks: 'breaks reinforced', no_breaks: 'does not break reinforced',
      skill: 'SKILL', mana: 'MANA', hp: 'HP',
      nothing_here: 'nothing here yet — explore chests and secret rooms',
      shop: 'CAMP SHOP', shop_hint: 'buying equipment equips it immediately',
      buy: 'BUY', bought: 'BOUGHT', no_gold: 'NOT ENOUGH GOLD',
      you_have: 'you have',
      consumables: 'CONSUMABLES', weapons: 'WEAPONS', armors: 'ARMORS', rings: 'RINGS',
      continue_next: 'CONTINUE', retry: 'TRY AGAIN', to_menu: 'MENU',
      result_reward: 'REWARD', result_gold: 'GOLD',
      result_kills: 'Kills', result_secrets: 'Secrets', result_damage: 'Damage taken',
      no_damage: 'NO DAMAGE!', damage_taken: 'damage',
      hero: 'Hero', stage_clear: 'STAGE CLEAR', victory: 'VICTORY!', game_over: 'YOU FELL',
      paused: 'PAUSED', resume: 'RESUME', restart: 'RESTART STAGE',
      pause_map: 'MAP / TRAVEL', pause_settings: 'SETTINGS',
      map_title: 'STAGE MAP', map_hint: 'travel to unlocked stages. Your progress and inventory are kept.',
      locked: 'LOCKED', current: 'CURRENT', travel: 'TRAVEL',
      msg_key: 'KEY', msg_door_locked: 'LOCKED DOOR — key required', msg_door_open: 'DOOR OPENED',
      msg_need_heavy: 'NEEDS AXE/HAMMER', msg_no_potion: 'NO POTION', msg_no_mana_pot: 'NO POTION',
      msg_no_mana: 'NO MANA', msg_cd: 'COOLDOWN...', msg_potion: '+HP', msg_mana: '+MANA',
      msg_chest: 'CHEST!', msg_secret: 'SECRET!', msg_empty: 'EMPTY',
      msg_trap: 'TRAP!', msg_fall: 'FELL!', msg_blocked: 'BLOCKED',
      msg_checkpoint: 'CHECKPOINT', msg_map: 'GO TO THE PORTAL →',
      in_backpack: 'IN BACKPACK', equip_in_inv: '— equip with I',
      language: 'LANGUAGE', lang_name: 'English',
      hp_label: 'HP', mana_label: 'MANA',
      stage_word: 'STAGE',
      level_up: 'LEVEL', hp_full: 'HP FULL', trap_spikes: 'SPIKES',
      wall_hollow: 'HOLLOW WALL...', potions_2: '+2 POTIONS', need_hammer: 'NEEDS HAMMER',
      potion_1: '+1 POTION', final_campaign: 'FINISH CAMPAIGN', next_stage: 'NEXT STAGE',
      play_again: 'PLAY AGAIN', hp_float: 'HP',
    }
  };

  I.t = function (key) {
    var d = STR[I.lang] || STR.pt;
    return d[key] != null ? d[key] : (STR.pt[key] != null ? STR.pt[key] : key);
  };

  /* ---- entity name maps (by id) ---- */
  var EN = {
    cls: { guerreiro: { name: 'WARRIOR', tag: 'Kaldrin Vell · steel and fury', desc: 'Stocky and stubborn. +20% damage with swords and axes.', skillName: 'Seismic Slam' },
           mago:      { name: 'MAGE', tag: 'Seraphine Aldra · forbidden arcana', desc: 'Fragile, but devastating at range. +30% damage with staves.', skillName: 'Fire Orb' },
           ladino:    { name: 'ROGUE', tag: 'Vesper · shadow and blade', desc: 'Fast and lethal. +30% dagger damage and +12% dodge.', skillName: 'Knife Rain' } },
    el: { neutro: 'Neutral', fogo: 'Fire', gelo: 'Ice', agua: 'Water', terra: 'Earth', luz: 'Light', trevas: 'Dark' },
    rarity: { comum: 'Common', raro: 'Rare', epico: 'Epic', lendario: 'Legendary' },
    weapon: {
      adaga_sombria:'Shadow Dagger', adaga_venenosa:'Venom Stiletto', lame_gemea:'Twin Blade',
      espada_ferro:'Rusty Sword', espada_aco:'Steel Blade', gladius:'Guard Gladius', espada_crepusculo:'Twilight Sword', lamina_fogo:'Incandescent Blade',
      machado_guerra:'War Axe', machado_carniceiro:"Butcher's Axe",
      martelo_pedra:'Stone Hammer', martelo_trovao:'Thunder Hammer', martelo_tita:"Titan's Hammer",
      cajado_carvalho:'Oak Staff', cetro_gelido:'Frost Scepter', cajado_agua:'Tide Staff', cajado_abismo:'Abyss Staff',
      lanca_guarda:'Guard Spear', lanca_raios:'Lightning Spear'
    },
    armor: {
      armadura_aprendiz:{name:"Apprentice's Armor",desc:'Beaten leather and loose plates.'},
      capa_cacador:{name:"Hunter's Cloak",desc:'+20% speed · +35% dagger damage.'},
      manto_fogo:{name:"Inquisitor's Mantle",desc:'Lava immunity with a Fire build.'},
      manto_gelo:{name:'Frost Mantle',desc:'Frost immunity with an Ice build.'},
      manto_bruma:{name:'Mist Cloak',desc:'+10% speed · +25% dagger damage.'},
      couraca_luz:{name:'Dawn Cuirass',desc:'Golden plates · +25% sword damage.'},
      armadura_abismo:{name:'Abyss Armor',desc:'Black scales · +30% axe damage.'},
      armadura_tita:{name:"Titan's Armor",desc:'High defense, -8% speed · +40% hammer damage.'},
      bruma_estelar:{name:'Starlight Mist',desc:'Found in a secret room. +8% jump and spear damage.'}
    },
    ring: {
      anel_ferro:{name:'Iron Ring',desc:'+4 defense.'},
      anel_velocidade:{name:'Wind Ring',desc:'+10% speed.'},
      anel_pulo:{name:'Leaping Ring',desc:'Double jump.'},
      anel_critico:{name:"Executioner's Ring",desc:'+14% crit · +8% damage.'},
      anel_chamas:{name:'Flame Ring',desc:'+10% damage · mana regen.'},
      anel_gelo:{name:'Crystal Ring',desc:'+6 defense · +8% damage.'},
      anel_regen:{name:'Ring of Life',desc:'Regenerates 1.6 HP/s.'},
      anel_abismo:{name:'Abyss Ring',desc:'SECRET · double jump and +35% damage. Hidden behind a false wall.'}
    },
    consumable: { potion:'Health Potion', mana:'Mana Potion' },
    enemy: { goblin:'Goblin', bat:'Bat', skeleton:'Skeleton', slime:'Slime', zombie:'Ghoul', imp:'Imp', armored:'Dark Guard', wraith:'Wraith', spider:'Spider', bonecaller:'Bonecaller', abyssguard:'Abyss Guard' },
    boss: {
      gorgar:{name:'GORGAR, THE GRAVEDIGGER',title:"He digs graves. And he doesn't like to wait."},
      abismo:{name:'ABYSS KNIGHT',title:'His armor is made of broken promises.'},
      viuva:{name:'WIDOW, QUEEN OF WEBS',title:'Every thread is a warning no one heard.'},
      malakar:{name:'MALAKAR, THE NECROMANCER',title:'Death is only the start of the contract.'},
      devorador:{name:'THE DEVOURER',title:"Not a god. What's left of the last one."}
    },
    stage: {
      1:'FORGOTTEN GRAVEYARD',2:'ICE HALLS',3:'CORRUPTED FOREST',4:'BONE CATACOMBS',5:"GRAVEDIGGER'S CRYPT",
      6:'BONE BRIDGES',7:'SUNKEN GARDENS',8:'HALL OF MIRRORS',9:'CORRIDOR OF SOULS',10:'THRONE OF THE ABYSS'
    }
  };

  I.clsName = function (id) { var c = G.CLASSES[id]; return (I.lang === 'en' && EN.cls[id]) ? EN.cls[id].name : (c ? c.name : id); };
  I.clsTag = function (id) { var c = G.CLASSES[id]; return (I.lang === 'en' && EN.cls[id]) ? EN.cls[id].tag : (c ? c.tag : ''); };
  I.clsDesc = function (id) { var c = G.CLASSES[id]; return (I.lang === 'en' && EN.cls[id]) ? EN.cls[id].desc : (c ? c.desc : ''); };
  I.clsSkill = function (id) { var c = G.CLASSES[id]; return (I.lang === 'en' && EN.cls[id]) ? EN.cls[id].skillName : (c ? c.skillName : ''); };
  I.el = function (id) { return (I.lang === 'en' && EN.el[id]) ? EN.el[id] : G.elementLabel(id); };
  I.rarity = function (id) { return (I.lang === 'en' && EN.rarity[id]) ? EN.rarity[id] : ((G.RARITY[id]||{}).label || id); };
  I.weaponName = function (id) { var w = G.WEAPONS[id]; return (I.lang === 'en' && EN.weapon[id]) ? EN.weapon[id] : (w ? w.name : id); };
  I.armorName = function (id) { var a = G.ARMORS[id]; return (I.lang === 'en' && EN.armor[id]) ? EN.armor[id].name : (a ? a.name : id); };
  I.armorDesc = function (id) { var a = G.ARMORS[id]; return (I.lang === 'en' && EN.armor[id]) ? EN.armor[id].desc : (a ? a.desc : ''); };
  I.ringName = function (id) { var r = G.RINGS[id]; return (I.lang === 'en' && EN.ring[id]) ? EN.ring[id].name : (r ? r.name : id); };
  I.ringDesc = function (id) { var r = G.RINGS[id]; return (I.lang === 'en' && EN.ring[id]) ? EN.ring[id].desc : (r ? r.desc : ''); };
  I.consumableName = function (id) { var c = G.CONSUMABLES[id]; return (I.lang === 'en' && EN.consumable[id]) ? EN.consumable[id] : (c ? c.name : id); };
  I.enemyName = function (id) { var e = G.ENEMIES[id]; return (I.lang === 'en' && EN.enemy[id]) ? EN.enemy[id] : (e ? e.name : id); };
  I.bossName = function (id) { var b = G.BOSSES[id]; return (I.lang === 'en' && EN.boss[id]) ? EN.boss[id].name : (b ? b.name : id); };
  I.bossTitle = function (id) { var b = G.BOSSES[id]; return (I.lang === 'en' && EN.boss[id]) ? EN.boss[id].title : (b ? b.title : ''); };
  I.stageName = function (id) { return (I.lang === 'en' && EN.stage[id]) ? EN.stage[id] : ((G.STAGES[id-1]||{}).name || ''); };
  I.itemName = function (def, kind) {
    if (!def) return '';
    if (kind === 'weapon' || G.WEAPONS[def.id || def]) return I.weaponName(def.id || def);
    if (kind === 'armor' || G.ARMORS[def.id || def]) return I.armorName(def.id || def);
    if (kind === 'ring' || G.RINGS[def.id || def]) return I.ringName(def.id || def);
    if (kind === 'consumable' || G.CONSUMABLES[def.id || def]) return I.consumableName(def.id || def);
    return def.name || def.id || '';
  };

  I.setLang = function (lang) {
    if (lang !== 'pt' && lang !== 'en') return;
    I.lang = lang;
    if (G.settings && G.settings.set) G.settings.set('lang', lang);
    else { try { localStorage.setItem('la_lang', lang); } catch (e) {} }
  };
  I.langName = function () { return I.lang === 'en' ? 'English' : 'Português'; };

})();

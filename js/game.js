/* LÂMINA ARCANA — motor do jogo */
(function () {
  'use strict';
  var G = window.G, A = G.art;
  var GAME = G.game = {};
  var W = 960, H = 540, GROUND = 468;

  GAME.run = null;
  GAME.paused = false;

  /* ---------------- criação de partida ---------------- */
  GAME.newRun = function (clsId, saved) {
    var cls = G.CLASSES[clsId] || G.CLASSES.guerreiro;
    var p = {
      kind: 'player', cls: clsId, x: 120, y: GROUND - 62, w: 30, h: 62,
      vx: 0, vy: 0, facing: 1, onGround: false, seed: 1,
      level: 1, xp: 0, xpNext: G.XP_TABLE(1),
      maxHp: cls.hp, hp: cls.hp, maxMp: cls.mp, mp: cls.mp,
      str: cls.str, dex: cls.dex, int: cls.int, speed: cls.speed,
      gold: 0, weaponId: cls.weapon, weapon: G.WEAPONS[cls.weapon],
      bag: [cls.weapon],
      potions: 2, manaPotions: 1, deadT: 0, skillT: 0, jumpHeld: false,
      anim: 'idle', animT: 0, state: 'idle', atkCd: 0, atkDur: 0.4,
      combo: 0, comboT: 0, iframe: 0, invuln: 0, hitFlash: 0,
      dashCd: 0, dashT: 0, skillCd: 0, dead: false, knock: 0
    };
    if (saved && saved.player) {
      for (var k in saved.player) {
        if (saved.player[k] !== undefined) p[k] = saved.player[k];
      }
      p.weapon = G.WEAPONS[p.weaponId] || G.WEAPONS[cls.weapon];
      p.weaponId = p.weapon === G.WEAPONS[p.weaponId] ? p.weaponId : cls.weapon;
      p.bag = saved.player.bag && saved.player.bag.length ? saved.player.bag : [p.weaponId];
      p.dead = false; p.deadT = 0; p.state = 'idle'; p.anim = 'idle'; p.animT = 0;
      p.hp = p.maxHp; p.mp = p.maxMp;
    }

    var run = {
      player: p,
      stageIndex: saved && saved.stageIndex !== undefined ? saved.stageIndex : 0,
      stage: null, camX: 0, camY: 0, shake: 0, time: 0,
      enemies: [], projectiles: [], pickups: [], slashes: [], particles: [],
      floaters: [], chests: [], gates: [], portals: [], props: [],
      rooms: [], boss: null, bossSpawned: false, bossBar: 0,
      toast: null, toastT: 0, kills: 0, goldRun: 0, over: false, won: false,
      transT: 0, transDir: 0, stageCleared: false
    };
    GAME.run = run;
    GAME.loadStage(run.stageIndex, true);
    return run;
  };

  GAME.loadStage = function (index, keepPlayer) {
    var run = GAME.run;
    var stage = G.STAGES[index];
    if (!stage) { run.won = true; return; }
    run.stageIndex = index;
    run.stage = stage;
    stage.groundY = GROUND;
    for (var pi = 0; pi < stage.platforms.length; pi++) {
      if (stage.platforms[pi].oneWay === undefined) stage.platforms[pi].oneWay = true;
    }
    run.enemies.length = 0; run.projectiles.length = 0; run.pickups.length = 0;
    run.slashes.length = 0; run.particles.length = 0; run.floaters.length = 0;
    run.chests.length = 0; run.gates.length = 0; run.portals.length = 0;
    run.props.length = 0; run.rooms.length = 0;
    run.boss = null; run.bossSpawned = false; run.bossBar = 0;
    run.over = false; run.stageCleared = false;

    var p = run.player;
    p.x = 90; p.y = GROUND - p.h; p.vx = 0; p.vy = 0; p.facing = 1;
    p.dead = false; p.state = 'idle'; p.anim = 'idle'; p.animT = 0;
    p.iframe = 1.2; p.invuln = 1.2;

    run.camX = 0;

    /* salas de horda */
    var n = stage.waves.length;
    var firstX = 620;
    var lastX = Math.max(firstX + 200, stage.width - 1500);
    for (var i = 0; i < n; i++) {
      var rx = firstX + (lastX - firstX) * (n === 1 ? 0.5 : i / (n - 1));
      run.rooms.push({
        index: i, x: rx, waves: stage.waves[i], waveIndex: 0, list: [],
        started: false, cleared: false, spawnT: 0, gateT: 0
      });
      run.gates.push({ x: rx - 400, w: 24, h: 540, y: -20, active: false, side: 'L', room: i });
      run.gates.push({ x: rx + 400, w: 24, h: 540, y: -20, active: false, side: 'R', room: i });
    }

    /* arena do chefe */
    var bossX = stage.width - 560;
    run.bossArenaX = bossX;
    run.gates.push({ x: bossX - 470, w: 24, h: 540, y: -20, active: false, side: 'L', boss: true });
    run.gates.push({ x: bossX + 470, w: 24, h: 540, y: -20, active: false, side: 'R', boss: true });

    /* baús */
    run.chests.push({ x: 380, y: GROUND - 34, w: 54, h: 34, opened: false, reward: 'potion' });
    run.chests.push({ x: stage.width * 0.55, y: GROUND - 34, w: 54, h: 34, opened: false, reward: 'gold' });
    run.chests.push({ x: bossX + 300, y: GROUND - 34, w: 54, h: 34, opened: false, reward: 'mana' });

    /* cenário */
    for (var x = 200; x < stage.width - 200; x += 260 + (A.hash(x) * 90)) {
      run.props.push({ x: x, type: stage.props, seed: x });
    }
    for (var c = 0; c < stage.width; c += 520) {
      run.props.push({ x: c + 130, type: 'torch', seed: c });
    }

    G.audio.music(stage.music);
    GAME.toast(stage.id + ' — ' + stage.name, 2.6);
  };

  /* ---------------- helpers de efeito ---------------- */
  GAME.toast = function (text, dur) {
    var run = GAME.run;
    if (!run) return;
    run.toast = text;
    run.toastT = dur || 2.2;
  };

  GAME.float = function (x, y, text, color, size) {
    var run = GAME.run;
    run.floaters.push({ x: x, y: y, text: text, color: color || '#fff', life: 0.9, maxLife: 0.9, size: size || 16, vy: -46 });
  };

  GAME.burst = function (x, y, n, color, opt) {
    var run = GAME.run;
    opt = opt || {};
    for (var i = 0; i < n; i++) {
      var a = opt.dir !== undefined ? opt.dir + G.rnd(-0.9, 0.9) : G.rnd(0, Math.PI * 2);
      var sp = G.rnd(opt.min || 40, opt.max || 220);
      run.particles.push({
        x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opt.up || 0),
        life: G.rnd(0.25, opt.life || 0.7), maxLife: 0.7,
        color: color, size: G.rnd(opt.size || 2, (opt.size || 2) + 3),
        grav: opt.grav === undefined ? 900 : opt.grav,
        glow: !!opt.glow
      });
    }
  };

  GAME.ring = function (x, y, color, r) {
    GAME.run.particles.push({
      x: x, y: y, vx: 0, vy: 0, life: 0.35, maxLife: 0.35,
      color: color, size: r || 40, grav: 0, glow: true, ring: true
    });
  };

  /* ---------------- física ---------------- */
  function solidsFor(run) {
    return run.stage;
  }

  GAME.moveEntity = function (e, dt, run) {
    var stage = run.stage;
    var gy = stage.groundY;

    /* horizontal */
    e.x += e.vx * dt;
    for (var i = 0; i < stage.platforms.length; i++) {
      var pl = stage.platforms[i];
      if (pl.oneWay) continue;
    }
    /* paredes dos portões */
    for (var g = 0; g < run.gates.length; g++) {
      var gate = run.gates[g];
      if (!gate.active) continue;
      var gr = { x: gate.x, y: gate.y, w: gate.w, h: gate.h };
      if (G.aabb(e, gr)) {
        if (e.vx > 0) e.x = gr.x - e.w;
        else if (e.vx < 0) e.x = gr.x + gr.w;
        e.vx = 0;
      }
    }
    /* limites do cenário */
    if (e.x < 0) { e.x = 0; e.vx = 0; }
    if (e.x + e.w > stage.width) { e.x = stage.width - e.w; e.vx = 0; }

    /* vertical */
    var prevBottom = e.y + e.h;
    e.vy += G.cfg.GRAV * dt * (e.gravityMul || 1);
    if (e.vy > 1800) e.vy = 1800;
    e.y += e.vy * dt;
    e.onGround = false;

    /* chão */
    if (e.y + e.h >= gy && prevBottom <= gy + 24) {
      e.y = gy - e.h;
      e.vy = 0;
      e.onGround = true;
    } else if (e.y + e.h > gy) {
      e.y = gy - e.h;
      if (e.vy > 0) e.vy = 0;
      e.onGround = true;
    }

    /* plataformas atravessáveis */
    for (var k = 0; k < stage.platforms.length; k++) {
      var pf = stage.platforms[k];
      if (!pf.oneWay) continue;
      var top = pf.y;
      if (e.vy >= 0 &&
        e.x + e.w > pf.x && e.x < pf.x + pf.w &&
        prevBottom <= top + 6 && e.y + e.h >= top) {
        e.y = top - e.h;
        e.vy = 0;
        e.onGround = true;
      }
    }

    if (e.y > H + 200) { e.y = 0; e.vy = 0; }
  };

  /* ---------------- dano ---------------- */
  GAME.hitEnemy = function (en, dmg, opt) {
    var run = GAME.run;
    opt = opt || {};
    if (en.dead) return;
    var crit = opt.crit || false;
    en.hp -= dmg;
    en.hitFlash = 0.12;
    run.shake = Math.max(run.shake, crit ? 7 : 4);

    GAME.float(G.cx(en), en.y - 8, (crit ? '✷' : '') + Math.round(dmg), crit ? '#ffd75e' : '#ffffff', crit ? 22 : 16);
    GAME.burst(G.cx(en), G.cy(en), crit ? 12 : 7, opt.color || '#ffd75e', { min: 60, max: 260, up: 40, grav: 620 });
    G.audio.sfx(crit ? 'crit' : 'hit');

    if (opt.element === 'ice') { en.slow = Math.max(en.slow || 0, 1.4); G.audio.sfx('ice'); }
    if (opt.element === 'fire') { GAME.burst(G.cx(en), G.cy(en), 6, '#ff7a3d', { up: 60 }); }
    if (opt.element === 'poison') { en.poison = { t: 3, dps: Math.max(2, dmg * 0.12) }; }

    if (opt.knock) {
      en.knockX = opt.knock * (opt.dir || Math.sign(G.cx(en) - G.cx(run.player)) || 1);
      en.vy = Math.min(en.vy, -140);
    }
    if (en.hp <= 0) GAME.killEnemy(en);
    else if (en.kind === 'enemy' && en.ai !== 'melee') en.state = en.state === 'windup' ? 'attack' : en.state;
  };

  GAME.hitPlayer = function (dmg, fromX) {
    var run = GAME.run, p = run.player;
    if (p.iframe > 0 || p.dead) return;
    var def = Math.max(1, p.dex * 0.35);
    dmg = Math.max(1, dmg - def);
    p.hp -= dmg;
    p.iframe = 0.85;
    p.hitFlash = 0.2;
    p.state = 'hurt'; p.anim = 'hurt'; p.animT = 0;
    p.vx = (G.cx(p) < fromX ? -1 : 1) * 260;
    p.vy = -260;
    run.shake = 9;
    GAME.float(G.cx(p), p.y - 6, '-' + Math.round(dmg), '#ff6a6a', 20);
    GAME.burst(G.cx(p), G.cy(p), 10, '#b8323c', { up: 30 });
    G.audio.sfx('hurt');
    if (p.hp <= 0) {
      p.hp = 0; p.dead = true;
      p.state = 'dead'; p.anim = 'dead'; p.animT = 0; p.deadT = 0;
      G.audio.sfx('death');
      G.audio.stopMusic();
    }
  };

  GAME.killEnemy = function (en) {
    var run = GAME.run;
    if (en.dead) return;
    en.dead = true;
    en.deadT = 0;
    run.kills++;
    run.player.kills = (run.player.kills || 0) + 1;
    GAME.burst(G.cx(en), G.cy(en), en.kind === 'boss' ? 40 : 16, '#ffd75e', { min: 60, max: 320, up: 40 });
    GAME.burst(G.cx(en), G.cy(en), 10, '#b8323c', { min: 40, max: 200 });
    G.audio.sfx(en.kind === 'boss' ? 'explode' : 'hit');

    var gold = en.gold || 5;
    GAME.dropCoins(G.cx(en), G.cy(en), gold);

    var p = run.player;
    GAME.gainXp(en.xp || 5);

    if (en.kind === 'boss') {
      run.boss = null;
      run.bossBar = 0;
      run.stageCleared = true;
      for (var gi = 0; gi < run.gates.length; gi++) if (run.gates[gi].boss) run.gates[gi].active = false;
      GAME.saveProgressAt(run.stageIndex + 1);
      run.shake = 16;
      GAME.burst(G.cx(en), G.cy(en), 60, '#ffd75e', { min: 80, max: 460, up: 80, life: 1.4 });
      GAME.toast('CHEFE DERROTADO!', 2.4);
      G.audio.music(run.stage.music);
      run.portals.push({ x: G.cx(en) - 40, y: GROUND - 110, w: 80, h: 110, color: '#8f7bff', active: true });
      GAME.dropWeapon(G.cx(en), GROUND - 40);
      setTimeout(function () {
        if (GAME.run === run) run.shake = 0;
      }, 400);
      return;
    }
    if (G.chance(0.1)) GAME.dropPickup(G.cx(en), G.cy(en), G.chance(0.5) ? 'hp' : 'mp');
    else if (G.chance(0.045)) GAME.dropWeapon(G.cx(en), G.cy(en));
  };

  GAME.dropCoins = function (x, y, total) {
    var run = GAME.run;
    var n = Math.min(6, 1 + Math.floor(total / 8));
    var each = Math.max(1, Math.round(total / n));
    for (var i = 0; i < n; i++) {
      run.pickups.push({
        kind: 'coin', x: x + G.rnd(-10, 10), y: y + G.rnd(-10, 6), w: 16, h: 16,
        vx: G.rnd(-120, 120), vy: G.rnd(-260, -120), value: each, life: 26, onGround: false
      });
    }
  };

  GAME.dropPickup = function (x, y, kind) {
    var run = GAME.run;
    run.pickups.push({
      kind: kind, x: x, y: y, w: 22, h: 22,
      vx: G.rnd(-60, 60), vy: -180, value: kind === 'hp' ? 45 : 35, life: 22, onGround: false
    });
  };

  GAME.dropWeapon = function (x, y) {
    var run = GAME.run;
    var pool = G.PLAYER_WEAPON_DROP;
    var best = null;
    for (var i = 0; i < 3; i++) {
      var id = G.choice(pool);
      var w = G.WEAPONS[id];
      if (!best || w.dmg > best.dmg) best = { id: id, dmg: w.dmg };
    }
    var def = G.WEAPONS[best.id];
    run.pickups.push({
      kind: 'weapon', x: x - 12, y: y - 20, w: 26, h: 26,
      vx: 0, vy: -140, weaponId: best.id, weapon: def,
      color: (G.RARITY[def.rarity] || {}).color || '#ffd75e', life: 30, onGround: false
    });
  };

  GAME.gainXp = function (amount) {
    var p = GAME.run.player;
    p.xp += amount;
    while (p.xp >= p.xpNext) {
      p.xp -= p.xpNext;
      p.level++;
      p.xpNext = G.XP_TABLE(p.level);
      p.maxHp += 14;
      p.maxMp += 7;
      p.str += 2; p.dex += 1; p.int += 2;
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      G.audio.sfx('levelup');
      GAME.float(G.cx(p), p.y - 20, 'NÍVEL ' + p.level, '#ffd75e', 24);
      GAME.burst(G.cx(p), G.cy(p), 26, '#ffd75e', { up: 60, life: 1 });
      GAME.ring(G.cx(p), G.cy(p), '#ffd75e', 70);
    }
  };

  GAME.saveProgress = function () {
    var run = GAME.run;
    if (!run) return;
    var p = run.player;
    G.store.write({
      v: 1,
      stageIndex: Math.min(run.stageIndex, G.STAGES.length - 1),
      player: {
        cls: p.cls, level: p.level, xp: p.xp, xpNext: p.xpNext,
        maxHp: p.maxHp, maxMp: p.maxMp, str: p.str, dex: p.dex, int: p.int,
        speed: p.speed, gold: p.gold, weaponId: p.weaponId,
        potions: p.potions, manaPotions: p.manaPotions, kills: p.kills || 0,
        bag: p.bag || [p.weaponId]
      }
    });
  };

  /* ============================================================
     ENTIDADES
  ============================================================ */
  GAME.makeEnemy = function (type, x) {
    var def = G.ENEMIES[type];
    var fly = def.ai === 'flyer' || !!def.fly || def.art === 'imp';
    return {
      kind: 'enemy', type: type, art: def.art || type, name: def.name,
      x: x, y: fly ? GROUND - def.h - 80 : GROUND - def.h,
      w: def.w, h: def.h, vx: 0, vy: 0, facing: -1, onGround: false,
      hp: def.hp, maxHp: def.hp, dmg: def.dmg, speed: def.speed,
      xp: def.xp, gold: def.gold, ai: def.ai, reach: def.reach,
      atkCd: def.atkCd, windup: def.windup, mass: def.mass || 1,
      proj: def.proj, fly: fly,
      state: 'idle', stateT: 0, atkTimer: G.rnd(0.4, 1.3),
      anim: 'idle', animT: G.rnd(0, 2), seed: G.rnd(0, 10),
      hitFlash: 0, dead: false, deadT: 0, slow: 0, knockX: 0,
      poison: null, hopT: G.rnd(0.5, 1.4)
    };
  };

  GAME.spawnWave = function (room) {
    var run = GAME.run;
    room.list = []; room.spawnT = 0;
    var types = room.waves[room.waveIndex] || [];
    for (var i = 0; i < types.length; i++) {
      if (!G.ENEMIES[types[i]]) continue;
      var side = (i % 2 === 0) ? -1 : 1;
      var x = room.x + side * (130 + ((i * 53) % 120));
      x = G.clamp(x, 50, run.stage.width - 110);
      var en = GAME.makeEnemy(types[i], x);
      room.list.push(en);
      run.enemies.push(en);
      GAME.burst(G.cx(en), G.cy(en), 10, '#8f7bff', { up: 20 });
    }
    GAME.setRoomGates(room, true);
  };

  GAME.setRoomGates = function (room, active) {
    var run = GAME.run;
    for (var i = 0; i < run.gates.length; i++) {
      if (run.gates[i].room === room.index) run.gates[i].active = active;
    }
  };

  /* limites da arena atual (entre os portões ativos) */
  GAME.arenaBounds = function () {
    var run = GAME.run, l = 0, r = run.stage.width;
    for (var i = 0; i < run.gates.length; i++) {
      var g = run.gates[i];
      if (!g.active) continue;
      if (g.side === 'L') l = Math.max(l, g.x + g.w);
      else r = Math.min(r, g.x);
    }
    return { l: l, r: r };
  };

  GAME.spawnBoss = function () {
    var run = GAME.run, stage = run.stage, def = G.BOSSES[stage.boss];
    if (!def) return;
    run.boss = {
      kind: 'boss', type: def.id, art: def.art, name: def.name, title: def.title,
      x: stage.width - 720, y: GROUND - def.h, w: def.w, h: def.h,
      vx: 0, vy: 0, facing: -1, onGround: false,
      hp: def.hp, maxHp: def.hp, dmg: def.dmg, speed: def.speed,
      xp: def.xp, gold: def.gold, pal: def.palette,
      state: 'chase', stateT: 0, atkTimer: 1.1, specialCd: 2.6, special: false,
      windup: 0.5, atkDur: 0.5, anim: 'idle', animT: 0, seed: 2,
      hitFlash: 0, dead: false, deadT: 0, dashT: 0, dashDur: 0.4
    };
    run.bossSpawned = true; run.bossBar = 1;
    for (var i = 0; i < run.gates.length; i++) if (run.gates[i].boss) run.gates[i].active = true;
    run.shake = 9;
    GAME.toast(def.name, 3);
    run.toast2 = def.title;
    G.audio.music('boss');
    G.audio.sfx('boss');
  };

  /* ============================================================
     JOGADOR
  ============================================================ */
  GAME.playerDamage = function () {
    var p = GAME.run.player, w = p.weapon, base = w.dmg;
    if (w.type === 'dagger') base += p.dex * 0.75;
    else if (w.type === 'staff' || w.type === 'bow') base += p.int * 0.55;
    else base += p.str * 0.7;
    return base;
  };

  GAME.playerAttack = function () {
    var run = GAME.run, p = run.player, w = p.weapon;
    p.state = 'attack'; p.anim = 'attack'; p.animT = 0;
    p.atkDur = Math.min(0.46, w.cd + 0.1);
    p.atkCd = w.cd;
    p.atkHit = !!w.proj;
    if (w.proj) {
      GAME.playerShoot();
    } else {
      run.slashes.push({
        x: G.cx(p) - w.reach * 0.8, y: p.y + p.h * 0.1,
        w: w.reach * 1.6, h: p.h * 0.9, facing: p.facing,
        life: 0.19, maxLife: 0.19,
        color: w.rarity === 'lendario' ? w.color : '#e8e2d0'
      });
      G.audio.sfx('swing');
    }
  };

  GAME.playerShoot = function () {
    var p = GAME.run.player, w = p.weapon;
    var spd = w.type === 'bow' ? 760 : 600;
    var kind = w.proj || 'orb';
    GAME.shoot({
      x: G.cx(p) + p.facing * 22 - 9, y: p.y + p.h * 0.4,
      w: 18, h: 18, vx: p.facing * spd, vy: 0,
      kind: kind, color: w.color || '#8f7bff',
      dmg: GAME.playerDamage(), friendly: true, element: w.element,
      life: w.reach / spd + 0.4
    });
    G.audio.sfx(kind === 'ice' ? 'ice' : 'magic');
  };

  GAME.meleeHit = function (p, w) {
    var run = GAME.run;
    var reach = w.reach;
    var box = {
      x: p.facing > 0 ? p.x + p.w * 0.5 : p.x + p.w * 0.5 - reach,
      y: p.y + 2, w: reach, h: p.h - 6
    };
    var crit = G.chance(0.07 + p.dex * 0.012);
    var dmg = Math.round(GAME.playerDamage() * (crit ? 1.9 : 1));
    var targets = run.enemies.slice();
    if (run.boss) targets.push(run.boss);
    var any = false;
    for (var i = 0; i < targets.length; i++) {
      var en = targets[i];
      if (en.dead || !G.aabb(box, en)) continue;
      any = true;
      GAME.hitEnemy(en, dmg, {
        crit: crit, element: w.element, color: w.color || '#ffd75e',
        knock: (w.type === 'axe' ? 190 : 80)
      });
    }
    return any;
  };

  GAME.aoe = function (x, y, r, dmg, opt) {
    var run = GAME.run;
    opt = opt || {};
    var list = run.enemies.slice();
    if (run.boss) list.push(run.boss);
    for (var i = 0; i < list.length; i++) {
      var en = list[i];
      if (en.dead) continue;
      var dx = G.cx(en) - x, dy = G.cy(en) - y;
      if (dx * dx + dy * dy <= r * r) {
        GAME.hitEnemy(en, dmg, {
          crit: false, element: opt.element, color: opt.color || '#ffd75e',
          knock: opt.knock || 0, dir: G.sign(dx || 1)
        });
      }
    }
    var p = run.player;
    if (opt.hurtPlayer && !p.dead) {
      var px = G.cx(p) - x, py = G.cy(p) - y;
      if (px * px + py * py <= r * r) GAME.hitPlayer(dmg, x);
    }
  };

  GAME.explode = function (x, y, r, dmg, opt) {
    opt = opt || {};
    GAME.ring(x, y, opt.color || '#ffd75e', r * 0.9);
    GAME.burst(x, y, 18, opt.color || '#ffd75e', { min: 60, max: Math.max(120, r * 2), life: 0.65 });
    GAME.run.shake = Math.max(GAME.run.shake, 8);
    G.audio.sfx('explode');
    GAME.aoe(x, y, r, dmg, {
      color: opt.color, element: opt.element,
      knock: 140, hurtPlayer: opt.friendly === false
    });
  };

  GAME.useSkill = function () {
    var run = GAME.run, p = run.player;
    var cls = G.CLASSES[p.cls] || G.CLASSES.guerreiro;
    if (p.skillCd > 0 || p.dead) return;
    if (p.mp < cls.skillCost) {
      GAME.float(G.cx(p), p.y - 8, 'SEM MANA', '#5fa8ff', 14);
      G.audio.sfx('click');
      return;
    }
    p.mp -= cls.skillCost; p.skillCd = 1.15;
    p.state = 'skill'; p.anim = 'cast'; p.animT = 0;
    GAME.burst(G.cx(p), G.cy(p), 16, cls.palette.glow, { up: 30, life: 0.6 });
    G.audio.sfx('magic');

    if (cls.skill === 'slam') {
      G.audio.sfx('explode');
      run.shake = 13;
      GAME.ring(G.cx(p), G.cy(p), '#ffb347', 150);
      GAME.aoe(G.cx(p), G.cy(p), 175, Math.round(p.str * 2.4 + 18), { color: '#ffb347', knock: 260 });
    } else if (cls.skill === 'fireball') {
      GAME.shoot({
        x: G.cx(p) + p.facing * 20, y: p.y + p.h * 0.35,
        w: 34, h: 34, vx: p.facing * 470, vy: 0,
        kind: 'fire', color: '#ff7a3d', dmg: Math.round(p.int * 2.3 + 16),
        friendly: true, element: 'fire', life: 1.3, aoe: 115
      });
      G.audio.sfx('fire');
    } else {
      for (var i = -2; i <= 2; i++) {
        GAME.shoot({
          x: G.cx(p), y: p.y + p.h * 0.42,
          w: 14, h: 14, vx: p.facing * 640, vy: i * 70,
          kind: 'knife', color: '#6ef2b0', dmg: Math.round(p.dex * 1.7 + 8),
          friendly: true, element: 'poison', life: 1.1
        });
      }
      G.audio.sfx('swing');
    }
  };

  GAME.usePotion = function (kind) {
    var p = GAME.run.player;
    if (p.dead) return;
    if (kind === 'hp') {
      if (p.potions <= 0) { GAME.float(G.cx(p), p.y - 8, 'SEM POÇÃO', '#ff6a8a', 14); G.audio.sfx('click'); return; }
      if (p.hp >= p.maxHp) { GAME.float(G.cx(p), p.y - 8, 'VIDA CHEIA', '#ff6a8a', 14); return; }
      p.potions--;
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.45));
      GAME.float(G.cx(p), p.y - 10, '+' + Math.round(p.maxHp * 0.45), '#7fe08a', 18);
      G.audio.sfx('heal');
      GAME.burst(G.cx(p), G.cy(p), 12, '#7fe08a', { up: 40 });
    } else {
      if (p.manaPotions <= 0) { GAME.float(G.cx(p), p.y - 8, 'SEM POÇÃO', '#5fa8ff', 14); G.audio.sfx('click'); return; }
      if (p.mp >= p.maxMp) return;
      p.manaPotions--;
      p.mp = Math.min(p.maxMp, p.mp + Math.round(p.maxMp * 0.5));
      GAME.float(G.cx(p), p.y - 10, 'MANA', '#5fa8ff', 18);
      G.audio.sfx('heal');
    }
  };

  GAME.equipWeapon = function (id) {
    var run = GAME.run, p = run.player, w = G.WEAPONS[id];
    if (!w) return;
    if (p.bag.indexOf(id) < 0) p.bag.push(id);
    p.weaponId = id; p.weapon = w;
    p.atkCd = Math.min(p.atkCd, 0.2);
    GAME.float(G.cx(p), p.y - 16, w.name, (G.RARITY[w.rarity] || {}).color || '#fff', 16);
    G.audio.sfx('chest');
    GAME.saveProgress();
  };

  GAME.updatePlayer = function (dt) {
    var run = GAME.run, p = run.player, IN = G.input;
    p.animT += dt;
    if (p.iframe > 0) p.iframe -= dt;
    if (p.invuln > 0) p.invuln -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;
    if (p.atkCd > 0) p.atkCd -= dt;
    if (p.dashCd > 0) p.dashCd -= dt;
    if (p.skillCd > 0) p.skillCd -= dt;
    if (p.comboT > 0) p.comboT -= dt;
    if (p.dead) { p.deadT += dt; return; }

    var ax = IN.axisX();
    if (ax) p.facing = ax;

    var jump = IN.isDown('jump');
    if (jump && !p.jumpHeld && p.onGround) {
      p.vy = -G.cfg.JUMP; p.onGround = false;
      p.state = 'jump'; G.audio.sfx('jump');
      GAME.burst(G.cx(p), p.y + p.h, 6, '#cfd6e8', { up: 20, life: 0.35 });
    }
    if (!jump && p.vy < -190 && p.state === 'jump') p.vy *= 0.88;
    p.jumpHeld = jump;

    if (IN.justDown.dash && p.dashCd <= 0 && p.state !== 'hurt') {
      p.dashT = 0.17; p.dashCd = 0.85;
      p.dashDir = ax || p.facing;
      p.iframe = Math.max(p.iframe, 0.22);
      GAME.burst(G.cx(p), G.cy(p), 8, '#cfd6e8', { min: 30, max: 140, life: 0.35 });
      G.audio.sfx('dash');
    }

    if (p.dashT > 0) {
      p.dashT -= dt;
      p.vx = p.dashDir * 560;
    } else if (p.state === 'hurt' && p.animT < 0.26) {
      p.vx = G.approach(p.vx, 0, 1400 * dt);
    } else {
      var target = ax * p.speed;
      p.vx = G.approach(p.vx, target, (p.onGround ? 2800 : 1700) * dt);
    }

    if (IN.isDown('attack') && p.atkCd <= 0 && p.state !== 'hurt' && p.dashT <= 0) {
      GAME.playerAttack();
    }
    if (p.state === 'attack' && !p.atkHit && p.animT >= p.atkDur * 0.34) {
      p.atkHit = true;
      if (p.weapon.proj) p.atkHit = true; else GAME.meleeHit(p, p.weapon);
    }
    if (p.state === 'attack' && p.animT >= p.atkDur) p.state = 'idle';
    if (p.state === 'skill' && p.animT >= 0.46) p.state = 'idle';
    if (p.state === 'hurt' && p.animT >= 0.28) p.state = 'idle';
    if (IN.justDown.skill) GAME.useSkill();
    if (IN.justDown.item1) GAME.usePotion('hp');
    if (IN.justDown.item2) GAME.usePotion('mp');

    if (p.dashT > 0) p.anim = 'dash';
    else if (p.state === 'attack') p.anim = 'attack';
    else if (p.state === 'skill') p.anim = 'cast';
    else if (p.state === 'hurt') p.anim = 'hurt';
    else if (!p.onGround) p.anim = p.vy < 0 ? 'jump' : 'fall';
    else if (Math.abs(p.vx) > 24) p.anim = 'run';
    else p.anim = 'idle';

    GAME.moveEntity(p, dt, run);
    GAME.touchChests();
    GAME.touchPortal(dt);
  };

  /* ============================================================
     IA DE INIMIGOS
  ============================================================ */
  GAME.updateEnemy = function (en, dt) {
    var run = GAME.run, p = run.player;
    en.animT += dt;
    if (en.hitFlash > 0) en.hitFlash -= dt;
    if (en.dead) { en.deadT += dt; return; }
    if (en.slow > 0) en.slow -= dt;
    if (en.poison) {
      en.poison.t -= dt;
      en.poison.acc = (en.poison.acc || 0) + dt;
      if (en.poison.acc > 0.55) {
        en.poison.acc = 0;
        GAME.hitEnemy(en, en.poison.dps * 0.55, { color: '#7fd86a' });
        if (en.dead) return;
      }
      if (en.poison.t <= 0) en.poison = null;
    }

    var slowMul = en.slow > 0 ? 0.55 : 1;
    var dx = G.cx(p) - G.cx(en), dy = G.cy(p) - G.cy(en);
    var adx = Math.abs(dx);
    if (Math.abs(dx) > 6) en.facing = dx < 0 ? -1 : 1;
    if (en.knockX) {
      en.x += en.knockX * dt;
      en.knockX *= Math.pow(0.02, dt);
      if (Math.abs(en.knockX) < 8) en.knockX = 0;
      var bd = GAME.arenaBounds();
      en.x = G.clamp(en.x, bd.l + 2, bd.r - en.w - 2);
    }

    if (en.state === 'windup') {
      en.stateT += dt;
      if (en.stateT >= en.windup) {
        en.stateT = 0; en.state = 'recover';
        GAME.enemyStrike(en);
      }
      return;
    }
    if (en.state === 'recover') {
      en.stateT += dt;
      if (en.stateT > 0.32) en.state = 'idle';
      return;
    }

    en.atkTimer -= dt;

    if (en.fly) {
      var ty = p.y + Math.sin(run.time * 1.8 + en.seed) * 26 - 6;
      ty = G.clamp(ty, 40, run.stage.groundY - en.h - 8);
      en.vy = G.approach(en.vy, (ty - en.y) * 2.2, 620 * dt);
      en.vx = G.approach(en.vx, G.sign(dx) * en.speed * slowMul, 700 * dt);
      en.x += en.vx * dt; en.y += en.vy * dt;
      en.x = G.clamp(en.x, 10, run.stage.width - en.w - 10);
      en.anim = 'fly';
      if (en.atkTimer <= 0 && !p.dead && G.dist(en, p) < en.reach + 80) {
        en.state = 'windup'; en.stateT = 0; en.windup = 0.3; en.anim = 'attack';
      }
      return;
    }

    if (en.ai === 'hopper') {
      if (en.onGround) {
        en.hopT -= dt;
        en.vx = G.approach(en.vx, 0, 900 * dt);
        if (en.hopT <= 0) {
          en.hopT = G.rnd(0.85, 1.4);
          en.vy = -540;
          en.vx = G.sign(dx) * en.speed * 1.5 * slowMul;
        }
      }
    } else if (en.ai === 'ranged') {
      var ideal = 230;
      if (adx < ideal - 60) en.vx = G.approach(en.vx, -G.sign(dx) * en.speed * slowMul, 800 * dt);
      else if (adx > ideal + 80) en.vx = G.approach(en.vx, G.sign(dx) * en.speed * slowMul, 800 * dt);
      else en.vx = G.approach(en.vx, 0, 900 * dt);
    } else {
      var stop = Math.max(18, en.reach * 0.72);
      if (adx > stop) en.vx = G.approach(en.vx, G.sign(dx) * en.speed * slowMul, 900 * dt);
      else en.vx = G.approach(en.vx, 0, 1200 * dt);
    }

    if (en.ai !== 'hopper' || en.onGround) {
      en.anim = Math.abs(en.vx) > 20 ? 'run' : (en.onGround ? 'idle' : 'jump');
    }
    GAME.moveEntity(en, dt, run);

    if (en.atkTimer <= 0 && !p.dead) {
      var inRange;
      if (en.ai === 'ranged') inRange = adx < en.reach && Math.abs(dy) < 120;
      else inRange = G.dist(en, p) < en.reach + 16 && Math.abs(dy) < 74;
      if (inRange) {
        en.state = 'windup'; en.stateT = 0; en.anim = 'attack';
      } else if (en.ai === 'ranged') {
        en.atkTimer = 0.35;
      }
    }
  };

  GAME.enemyStrike = function (en) {
    var run = GAME.run, p = run.player;
    en.atkTimer = en.atkCd;
    if (p.dead || G.dist(en, p) > en.reach + 30) return;
    if (en.ai === 'ranged') {
      var spd = en.proj === 'skull' ? 270 : (en.proj === 'shadow' ? 300 : 330);
      var dx = G.cx(p) - G.cx(en), dy = G.cy(p) - G.cy(en);
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      GAME.shoot({
        x: G.cx(en) - 8, y: G.cy(en) - 8, w: 16, h: 16,
        vx: dx / len * spd, vy: dy / len * spd,
        kind: en.proj || 'fire', color: en.proj === 'shadow' ? '#8f7bff' : (en.proj === 'skull' ? '#cfd6e8' : '#ff7a3d'),
        dmg: en.dmg, friendly: false, life: 2.4
      });
      GAME.burst(G.cx(en), G.cy(en), 6, '#ffd75e', { min: 20, max: 90, life: 0.3 });
    } else {
      GAME.hitPlayer(en.dmg, G.cx(en));
      GAME.burst(G.cx(p), G.cy(p), 5, '#ff5a5a', { up: 20 });
    }
    G.audio.sfx('swing');
  };

  /* ============================================================
     CHEFES
  ============================================================ */
  GAME.updateBoss = function (dt) {
    var run = GAME.run, b = run.boss;
    if (!b) return;
    var p = run.player;
    b.animT += dt; b.stateT += dt;
    if (b.hitFlash > 0) b.hitFlash -= dt;
    run.bossBar = G.clamp(b.hp / b.maxHp, 0, 1);
    if (b.dead) { b.deadT += dt; return; }

    var dx = G.cx(p) - G.cx(b);
    if (Math.abs(dx) > 8) b.facing = dx < 0 ? -1 : 1;

    if (b.state === 'windup') {
      if (b.stateT >= b.windup) {
        b.state = 'recover'; b.stateT = 0;
        GAME.bossStrike(b);
      }
      return;
    }
    if (b.state === 'recover') {
      b.vx = G.approach(b.vx, 0, 1600 * dt);
      GAME.moveEntity(b, dt, run);
      if (b.stateT > 0.45) { b.state = 'chase'; b.stateT = 0; b.atkTimer = G.rnd(0.6, 1.3); }
      return;
    }
    if (b.state === 'dash') {
      b.vx = b.facing * 720;
      GAME.moveEntity(b, dt, run);
      b.vx = 0;
      GAME.burst(G.cx(b), G.cy(b), 2, '#ff4a4a', { min: 20, max: 90, life: 0.3 });
      if (!p.dead && G.aabb(b, p)) GAME.hitPlayer(b.dmg * 1.1, G.cx(b));
      if (b.stateT > b.dashDur) { b.state = 'recover'; b.stateT = 0; }
      return;
    }

    var phase = b.hp / b.maxHp < 0.45 ? 1.25 : 1;
    b.atkTimer -= dt; b.specialCd -= dt;
    var want = Math.max(40, b.w * 0.5);
    if (Math.abs(dx) > want) b.vx = G.sign(dx) * b.speed * phase;
    else b.vx = 0;
    b.anim = Math.abs(b.vx) > 18 ? 'run' : 'idle';
    GAME.moveEntity(b, dt, run);
    b.x = G.clamp(b.x, run.bossArenaX - 430, run.stage.width - b.w - 30);

    if (b.atkTimer <= 0 && !p.dead) {
      b.state = 'windup'; b.stateT = 0;
      b.special = b.specialCd <= 0;
      b.windup = b.special ? 0.62 : 0.42;
      b.anim = 'attack';
      if (b.special) b.specialCd = G.rnd(5.5, 7.5);
    }
  };

  GAME.bossStrike = function (b) {
    var run = GAME.run, p = run.player;
    if (b.special) {
      b.special = false;
      GAME.bossSpecial(b);
      b.atkTimer = 1.1;
      return;
    }
    if (!p.dead && G.dist(b, p) < b.w * 1.15 && Math.abs(G.cy(p) - G.cy(b)) < b.h * 0.6) {
      GAME.hitPlayer(b.dmg, G.cx(b));
      GAME.burst(G.cx(p), G.cy(p), 10, '#ff5a5a', { up: 40 });
    }
    GAME.burst(G.cx(b) + b.facing * b.w * 0.4, G.cy(b), 8, '#ffd75e', { dir: b.facing > 0 ? 0 : Math.PI, min: 40, max: 180 });
    G.audio.sfx('swing');
    b.atkTimer = G.rnd(0.9, 1.5);
  };

  GAME.bossSpecial = function (b) {
    var run = GAME.run, p = run.player;
    var cx = G.cx(b), cy = G.cy(b);
    function shot(ang, spd, kind, color, dmg, w, h) {
      GAME.shoot({
        x: cx - w / 2, y: cy - h / 2, w: w, h: h,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        kind: kind, color: color, dmg: dmg, friendly: false, life: 2.8
      });
    }
    var i, a;
    switch (b.type) {
      case 'gorgar':
        G.audio.sfx('explode'); run.shake = 14;
        GAME.ring(cx, run.stage.groundY - 20, '#ff8a3d', 190);
        GAME.burst(cx, run.stage.groundY - 10, 26, '#ff8a3d', { up: 90, min: 80, max: 300 });
        GAME.shoot({ x: cx - 30, y: run.stage.groundY - 38, w: 70, h: 38, vx: -430, vy: 0, kind: 'shockwave', color: '#ff8a3d', dmg: b.dmg * 0.85, friendly: false, life: 1.7, ground: true });
        GAME.shoot({ x: cx - 30, y: run.stage.groundY - 38, w: 70, h: 38, vx: 430, vy: 0, kind: 'shockwave', color: '#ff8a3d', dmg: b.dmg * 0.85, friendly: false, life: 1.7, ground: true });
        GAME.bossSummon('goblin', 2);
        break;
      case 'viuva':
        for (i = -2; i <= 2; i++) {
          a = Math.atan2(G.cy(p) - cy, G.cx(p) - cx) + i * 0.18;
          shot(a, 310, 'web', '#d8d2e8', b.dmg * 0.7, 18, 18);
        }
        G.audio.sfx('swing');
        GAME.bossSummon('spider', 2);
        break;
      case 'malakar':
        for (i = 0; i < 6; i++) {
          a = Math.atan2(G.cy(p) - cy, G.cx(p) - cx) + (i - 2.5) * 0.22;
          shot(a, 330, 'skull', '#8f7bff', b.dmg * 0.75, 18, 18);
        }
        G.audio.sfx('magic');
        break;
      case 'abismo':
        b.state = 'dash'; b.stateT = 0; b.dashDur = 0.42;
        G.audio.sfx('dash'); run.shake = 10;
        break;
      case 'devorador':
        G.audio.sfx('fire'); run.shake = 12;
        for (i = 0; i < 10; i++) shot(i / 10 * Math.PI * 2, 255, 'fire', '#ff3d6e', b.dmg * 0.6, 20, 20);
        GAME.bossSummon('bat', 2);
        break;
    }
  };

  GAME.bossSummon = function (type, n) {
    var run = GAME.run;
    for (var i = 0; i < n; i++) {
      if (run.enemies.length > 14) break;
      var x = run.player.x + (i % 2 ? 260 : -260);
      x = G.clamp(x, run.bossArenaX - 400, run.stage.width - 90);
      var en = GAME.makeEnemy(type, x);
      run.enemies.push(en);
      GAME.burst(G.cx(en), G.cy(en), 12, '#8f7bff', { up: 20 });
    }
  };

  /* ============================================================
     PROJÉTEIS / ITENS / MUNDO
  ============================================================ */
  GAME.shoot = function (o) {
    o.w = o.w || 18; o.h = o.h || 18;
    o.life = o.life || 1.6; o.maxLife = o.life;
    o.vx = o.vx || 0; o.vy = o.vy || 0;
    GAME.run.projectiles.push(o);
    return o;
  };

  GAME.updateProjectiles = function (dt) {
    var run = GAME.run, p = run.player;
    for (var i = run.projectiles.length - 1; i >= 0; i--) {
      var pr = run.projectiles[i];
      pr.life -= dt;
      if (pr.ground) {
        pr.y = run.stage.groundY - pr.h + 2;
      } else if (pr.gravity) {
        pr.vy += pr.gravity * dt;
      }
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      var gone = pr.life <= 0 || pr.x < -100 || pr.x > run.stage.width + 100 || pr.y > H + 140 || pr.y < -240;

      if (!gone && pr.friendly) {
        var targets = run.enemies.slice();
        if (run.boss) targets.push(run.boss);
        for (var k = 0; k < targets.length; k++) {
          var t = targets[k];
          if (t.dead || !G.aabb(pr, t)) continue;
          if (pr.aoe) GAME.explode(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.aoe, pr.dmg, { color: pr.color, element: pr.element, friendly: true });
          else GAME.hitEnemy(t, pr.dmg, { element: pr.element, color: pr.color, knock: 60 });
          gone = true;
          break;
        }
      } else if (!gone && !p.dead && G.aabb(pr, p)) {
        GAME.hitPlayer(pr.dmg, pr.x);
        if (pr.aoe) GAME.explode(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.aoe, pr.dmg, { color: pr.color, element: pr.element, friendly: false });
        gone = true;
      }

      if (gone) {
        if (pr.aoe && pr.life <= 0 && pr.friendly) {
          GAME.explode(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.aoe, pr.dmg, { color: pr.color, element: pr.element, friendly: true });
        }
        run.projectiles.splice(i, 1);
      }
    }
  };

  GAME.updatePickups = function (dt) {
    var run = GAME.run, p = run.player;
    for (var i = run.pickups.length - 1; i >= 0; i--) {
      var it = run.pickups[i];
      it.life -= dt;
      if (it.life <= 0) { run.pickups.splice(i, 1); continue; }

      var d = Math.hypot(G.cx(it) - G.cx(p), G.cy(it) - G.cy(p));
      if (d < 100 && !p.dead) {
        it.magnet = true;
        it.x = G.approach(it.x, G.cx(p) - it.w / 2, 460 * dt);
        it.y = G.approach(it.y, G.cy(p) - it.h / 2, 460 * dt);
      }

      if (!it.magnet) {
        it.vy += 1500 * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        var gy = run.stage.groundY;
        if (it.y + it.h > gy) {
          it.y = gy - it.h;
          it.vy *= -0.3;
          if (Math.abs(it.vy) < 70) it.vy = 0;
        }
        it.vx *= Math.pow(0.12, dt);
      }

      if (!p.dead && G.aabb(p, it)) {
        GAME.collect(it);
        run.pickups.splice(i, 1);
      }
    }
  };

  GAME.collect = function (it) {
    var run = GAME.run, p = run.player;
    if (it.kind === 'coin') {
      p.gold += it.value; run.goldRun += it.value;
      GAME.float(G.cx(p), p.y - 4, '+' + it.value, '#ffd75e', 14);
      G.audio.sfx('coin');
    } else if (it.kind === 'hp') {
      p.hp = Math.min(p.maxHp, p.hp + 45);
      GAME.float(G.cx(p), p.y - 4, '+45', '#7fe08a', 15);
      G.audio.sfx('heal');
    } else if (it.kind === 'mp') {
      p.mp = Math.min(p.maxMp, p.mp + 40);
      GAME.float(G.cx(p), p.y - 4, '+40 MANA', '#5fa8ff', 15);
      G.audio.sfx('heal');
    } else if (it.kind === 'weapon') {
      var w = it.weapon;
      if (p.bag.indexOf(it.weaponId) < 0) p.bag.push(it.weaponId);
      var better = !p.weapon || w.dmg >= p.weapon.dmg;
      if (better) { p.weaponId = it.weaponId; p.weapon = w; }
      GAME.float(G.cx(p), p.y - 18, w.name, (G.RARITY[w.rarity] || {}).color || '#fff', 16);
      if (better) GAME.toast('EQUIPADO: ' + w.name, 2);
      else GAME.toast('MOCHILA: ' + w.name, 2);
      G.audio.sfx('chest');
      GAME.saveProgress();
    }
  };

  GAME.updateRooms = function (dt) {
    var run = GAME.run;
    for (var i = 0; i < run.rooms.length; i++) {
      var room = run.rooms[i], alive = 0;
      for (var k = 0; k < room.list.length; k++) if (!room.list[k].dead) alive++;

      if (!room.started && run.player.x > room.x - 330) {
        room.started = true;
        GAME.spawnWave(room);
        G.audio.sfx('gate');
        GAME.toast('EMBOSCADA!', 1.4);
      }

      if (room.started && !room.cleared && alive === 0) {
        if (room.waveIndex + 1 < room.waves.length) {
          room.spawnT += dt;
          if (room.spawnT >= 0.9) {
            room.waveIndex++;
            GAME.spawnWave(room);
            G.audio.sfx('gate');
          }
        } else {
          room.cleared = true;
          GAME.setRoomGates(room, false);
          GAME.burst(room.x, run.stage.groundY - 60, 20, '#ffd75e', { up: 60 });
          GAME.toast('CAMINHO LIVRE', 1.6);
          G.audio.sfx('chest');
        }
      }
    }

    if (!run.bossSpawned && !run.boss && run.player.x > run.bossArenaX - 430) {
      GAME.spawnBoss();
    }
  };

  GAME.touchChests = function () {
    var run = GAME.run, p = run.player;
    for (var i = 0; i < run.chests.length; i++) {
      var c = run.chests[i];
      if (c.opened || !G.aabb(p, c)) continue;
      c.opened = true;
      if (c.reward === 'potion') {
        p.potions += 2;
        GAME.float(G.cx(c), c.y - 12, '+2 POÇÕES', '#ff6a8a', 16);
      } else if (c.reward === 'mana') {
        p.manaPotions += 2;
        GAME.float(G.cx(c), c.y - 12, '+2 MANA', '#5fa8ff', 16);
      } else {
        var g = G.rndInt(30, 55);
        p.gold += g; run.goldRun += g;
        GAME.float(G.cx(c), c.y - 12, '+' + g + ' OURO', '#ffd75e', 16);
      }
      GAME.burst(G.cx(c), c.y, 18, '#ffd75e', { up: 60, life: 0.8 });
      GAME.ring(G.cx(c), c.y, '#ffd75e', 46);
      G.audio.sfx('chest');
    }
  };

  GAME.touchPortal = function (dt) {
    var run = GAME.run, p = run.player;
    for (var i = 0; i < run.portals.length; i++) {
      var po = run.portals[i];
      if (!G.aabb(p, po)) { po.t = 0; continue; }
      po.t = (po.t || 0) + dt;
      if (po.t > 1.1) { GAME.nextStage(); return; }
    }
  };

  GAME.nextStage = function () {
    var run = GAME.run;
    var next = run.stageIndex + 1;
    GAME.saveProgressAt(next);
    if (next >= G.STAGES.length) {
      run.won = true;
      run.portals.length = 0;
      G.audio.stopMusic();
      G.audio.sfx('levelup');
      return;
    }
    var p = run.player;
    p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.5));
    p.mp = p.maxMp;
    GAME.loadStage(next, true);
    run.shopOpen = true;
  };

  GAME.interact = function () {
    var run = GAME.run, p = run.player;
    if (!run) return false;
    for (var i = 0; i < run.portals.length; i++) {
      if (G.aabb(p, run.portals[i])) { GAME.nextStage(); return true; }
    }
    return false;
  };

  GAME.saveProgressAt = function (index) {
    var run = GAME.run;
    if (!run) return;
    var p = run.player;
    G.store.write({
      v: 2,
      stageIndex: G.clamp(index, 0, G.STAGES.length - 1),
      player: {
        cls: p.cls, level: p.level, xp: p.xp, xpNext: p.xpNext,
        maxHp: p.maxHp, maxMp: p.maxMp, str: p.str, dex: p.dex, int: p.int,
        speed: p.speed, gold: p.gold, weaponId: p.weaponId,
        potions: p.potions, manaPotions: p.manaPotions, kills: p.kills || 0,
        bag: p.bag || [p.weaponId]
      }
    });
  };

  GAME.updateEffects = function (dt) {
    var run = GAME.run;
    for (var i = run.particles.length - 1; i >= 0; i--) {
      var pt = run.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) { run.particles.splice(i, 1); continue; }
      if (!pt.ring) {
        pt.vy += pt.grav * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }
    }
    for (var f = run.floaters.length - 1; f >= 0; f--) {
      var fl = run.floaters[f];
      fl.life -= dt;
      fl.y += fl.vy * dt;
      fl.vy *= Math.pow(0.2, dt);
      if (fl.life <= 0) run.floaters.splice(f, 1);
    }
    for (var s = run.slashes.length - 1; s >= 0; s--) {
      run.slashes[s].life -= dt;
      if (run.slashes[s].life <= 0) run.slashes.splice(s, 1);
    }
  };

  /* zoom do mundo: heróis maiores na tela, leitura melhor de combate */
  var ZOOM = 1.35, VW = W / ZOOM;

  GAME.updateCamera = function (dt) {
    var run = GAME.run, p = run.player;
    var target = G.clamp(G.cx(p) - VW * 0.46 + p.facing * 50, 0, Math.max(0, run.stage.width - VW));
    run.camX = G.lerp(run.camX, target, Math.min(1, dt * 6));
    run.shake = Math.max(0, run.shake - 55 * dt);
  };

  GAME.update = function (dt) {
    var run = GAME.run;
    if (!run || !run.stage) return;
    run.time += dt;
    G.time = run.time;
    if (run.toastT > 0) {
      run.toastT -= dt;
      if (run.toastT <= 0) run.toast2 = null;
    }

    GAME.updatePlayer(dt);
    GAME.updateRooms(dt);

    for (var i = 0; i < run.enemies.length; i++) GAME.updateEnemy(run.enemies[i], dt);
    for (var e = run.enemies.length - 1; e >= 0; e--) {
      if (run.enemies[e].dead && run.enemies[e].deadT > 0.55) run.enemies.splice(e, 1);
    }

    GAME.updateBoss(dt);
    GAME.updateProjectiles(dt);
    GAME.updatePickups(dt);
    GAME.updateEffects(dt);
    GAME.updateCamera(dt);

    if (run.player.dead && run.player.deadT > 1.6) run.over = true;
  };

  /* ============================================================
     DESENHO
  ============================================================ */
  GAME.drawGate = function (ctx, g, t) {
    if (!g.active) return;
    var gy = GAME.run.stage.groundY;
    var x = g.x;
    ctx.save();
    var grd = ctx.createLinearGradient(x - 10, 0, x + g.w + 10, 0);
    grd.addColorStop(0, A.rgba('#8f7bff', 0));
    grd.addColorStop(0.5, A.rgba('#8f7bff', 0.55 + Math.sin(t * 8) * 0.1));
    grd.addColorStop(1, A.rgba('#8f7bff', 0));
    ctx.fillStyle = grd;
    ctx.fillRect(x - 12, 0, g.w + 24, gy + 6);
    ctx.strokeStyle = A.rgba('#e8e2d0', 0.5);
    ctx.lineWidth = 2;
    for (var i = 0; i < 4; i++) {
      var oy = ((t * 90 + i * 110) % (gy + 40));
      ctx.beginPath();
      ctx.moveTo(x + 2, gy - oy);
      ctx.lineTo(x + g.w - 2, gy - oy - 16);
      ctx.stroke();
    }
    ctx.restore();
  };

  GAME.drawTorch = function (ctx, x, gy, seed, t) {
    var y = gy - 148;
    var flick = 1 + Math.sin(t * 9 + seed) * 0.18;
    A.glow(ctx, x, y, 44 * flick, '#ffb347', 0.34);
    ctx.strokeStyle = '#3a2a1c';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, gy - 96); ctx.lineTo(x, y + 10); ctx.stroke();
    ctx.fillStyle = '#ff8a3d';
    ctx.strokeStyle = A.OUT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 20 * flick);
    ctx.quadraticCurveTo(x + 10 * flick, y, x, y + 10);
    ctx.quadraticCurveTo(x - 10 * flick, y, x, y - 20 * flick);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.ellipse(x, y + 2, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill();
  };

  GAME.drawEnemy = function (ctx, en, t) {
    var alpha = 1;
    if (en.dead) {
      alpha = 1 - en.deadT / 0.55;
      if (alpha <= 0) return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    if (en.state === 'windup') {
      A.glow(ctx, G.cx(en), G.cy(en), Math.max(en.w, en.h) * 0.95, '#ff5a4a', 0.4);
    }
    A.entity(ctx, en);
    ctx.restore();

    if (!en.dead && en.hp < en.maxHp) {
      var bw = Math.min(56, en.w + 8), bh = 4;
      var bx = G.cx(en) - bw / 2, by = en.y - 12;
      ctx.fillStyle = 'rgba(8,6,15,.8)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = '#b8323c';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#7fe08a';
      ctx.fillRect(bx, by, bw * G.clamp(en.hp / en.maxHp, 0, 1), bh);
    }
  };

  GAME.drawBoss = function (ctx, b, t) {
    ctx.save();
    if (b.state === 'windup') A.glow(ctx, G.cx(b), G.cy(b), b.w * 1.2, '#ff4a4a', 0.4);
    A.entity(ctx, b);
    ctx.restore();
  };

  GAME.drawParticles = function (ctx, run) {
    for (var i = 0; i < run.particles.length; i++) {
      var pt = run.particles[i];
      var a = G.clamp(pt.life / pt.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = pt.color;
      if (pt.ring) {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3 * a + 1;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (1 - a) + 8, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      }
    }
    ctx.globalAlpha = 1;
  };

  GAME.drawFloaters = function (ctx, run) {
    ctx.textAlign = 'center';
    for (var i = 0; i < run.floaters.length; i++) {
      var f = run.floaters[i];
      var a = G.clamp(f.life / f.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.font = '700 ' + f.size + 'px "Trebuchet MS", system-ui, sans-serif';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(8,6,15,.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  };

  GAME.draw = function (ctx) {
    var run = GAME.run;
    if (!run || !run.stage) return;
    G.time = run.time;
    var stage = run.stage, t = run.time;
    ctx.save();
    var sh = (G.settings.data.shake === false) ? 0 : (run.shake || 0);
    if (sh > 0.3) ctx.translate(G.rnd(-sh, sh) * 0.45, G.rnd(-sh, sh) * 0.45);
    A.background(ctx, stage, run.camX);
    ctx.save();
    ctx.scale(ZOOM, ZOOM);
    var camY = stage.groundY - (H - 78) / ZOOM;
    ctx.translate(-Math.round(run.camX), -Math.round(camY));
    A.ground(ctx, stage, run.camX);

    var i;
    for (i = 0; i < run.props.length; i++) {
      var pr = run.props[i];
      if (pr.type === 'torch') GAME.drawTorch(ctx, pr.x, stage.groundY, pr.seed, t);
      else A.prop(ctx, pr.x, stage.groundY, pr.type, pr.seed);
    }
    for (i = 0; i < run.gates.length; i++) GAME.drawGate(ctx, run.gates[i], t);
    for (i = 0; i < run.chests.length; i++) A.chest(ctx, run.chests[i], t);
    for (i = 0; i < run.portals.length; i++) A.portal(ctx, run.portals[i], t);
    for (i = 0; i < run.pickups.length; i++) A.pickup(ctx, run.pickups[i], t);
    for (i = 0; i < run.enemies.length; i++) GAME.drawEnemy(ctx, run.enemies[i], t);
    if (run.boss) GAME.drawBoss(ctx, run.boss, t);
    A.entity(ctx, run.player);
    for (i = 0; i < run.slashes.length; i++) A.slash(ctx, run.slashes[i]);
    for (i = 0; i < run.projectiles.length; i++) A.proj(ctx, run.projectiles[i], t);
    GAME.drawParticles(ctx, run);
    GAME.drawFloaters(ctx, run);

    ctx.restore();
    ctx.restore();
  };
})();

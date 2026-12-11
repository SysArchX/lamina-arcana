/* LÂMINA ARCANA — motor: plataformas, exploração, builds e combate de arremesso */
(function () {
  'use strict';
  var G = window.G, A = G.art, S = G.sprites;
  var GAME = G.game = {};
  var W = 960, H = 540, GROUND = 468, ZOOM = 1.35, VW = W / ZOOM;
  var PICK_VIEW = { x: 0, y: 0, w: 0, h: 0, kind: 'coin', value: 0 };
  var TAU = Math.PI * 2;

  GAME.run = null;
  GAME.paused = false;

  function makeRemoteInputMP() {
    var o = {
      down: {}, justDown: {}, virtual: {},
      isDown: function (a) { return !!(this.down[a] || this.virtual[a]); },
      pressed: function (a) { return !!this.justDown[a]; },
      released: function () { return false; },
      axisX: function () { return (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0); }
    };
    return o;
  }

  /* ---------------- pools (nada de objetos novos por frame) ---------------- */
  function fill(n, mk) { var a = []; for (var i = 0; i < n; i++) a.push(mk()); return a; }
  var PARTS = fill(420, function () { return { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, color: '#fff', size: 2, grav: 0, ring: false }; });
  var PROJS = fill(160, function () { return { active: false }; });
  var FLOATS = fill(48, function () { return { active: false, x: 0, y: 0, vy: 0, text: '', color: '#fff', size: 16, life: 0, maxLife: 1 }; });
  var PICKS = fill(90, function () { return { active: false }; });
  var sp = { i: 0 }, sq = { i: 0 }, sf = { i: 0 }, sk = { i: 0 };

  function takeFrom(arr, state) {
    for (var n = 0; n < arr.length; n++) {
      var i = (state.i + n) % arr.length;
      if (!arr[i].active) { state.i = (i + 1) % arr.length; return arr[i]; }
    }
    return null;
  }

  function resetPools() {
    for (var i = 0; i < PARTS.length; i++) PARTS[i].active = false;
    for (var j = 0; j < PROJS.length; j++) PROJS[j].active = false;
    for (var k = 0; k < FLOATS.length; k++) FLOATS[k].active = false;
    for (var l = 0; l < PICKS.length; l++) PICKS[l].active = false;
  }

  GAME.particle = function (x, y, vx, vy, life, color, size, grav, ring) {
    var p = takeFrom(PARTS, sp);
    if (!p) return;
    p.active = true; p.x = x; p.y = y; p.vx = vx; p.vy = vy;
    p.life = life; p.maxLife = life; p.color = color || '#fff';
    p.size = size || 2; p.grav = grav === undefined ? 900 : grav; p.ring = !!ring;
  };

  GAME.burst = function (x, y, n, color, opt) {
    opt = opt || {};
    for (var i = 0; i < n; i++) {
      var a = opt.dir !== undefined ? opt.dir + G.rnd(-0.9, 0.9) : G.rnd(0, TAU);
      var spd = G.rnd(opt.min || 40, opt.max || 220);
      GAME.particle(x, y, Math.cos(a) * spd, Math.sin(a) * spd - (opt.up || 0),
        G.rnd(0.25, opt.life || 0.7), color, G.rnd(opt.size || 2, (opt.size || 2) + 3),
        opt.grav === undefined ? 900 : opt.grav, false);
    }
  };

  GAME.ring = function (x, y, color, r) {
    GAME.particle(x, y, 0, 0, 0.35, color, r || 40, 0, true);
  };

  GAME.float = function (x, y, text, color, size) {
    var f = takeFrom(FLOATS, sf);
    if (!f) return;
    f.active = true; f.x = x; f.y = y; f.text = text; f.color = color || '#fff';
    f.size = size || 16; f.life = 0.9; f.maxLife = 0.9; f.vy = -46;
  };

  /* ---------------- criação de partida ---------------- */
  GAME.newRun = function (clsId, saved, opts) {
    opts = opts || {};
    var cls = G.CLASSES[clsId] || G.CLASSES.guerreiro;
    var p = {
      kind: 'player', cls: clsId, x: 80, y: GROUND - 62, w: 34, h: 62,
      vx: 0, vy: 0, facing: 1, onGround: false, seed: 1,
      level: 1, xp: 0, xpNext: G.XP_TABLE(1),
      maxHp: cls.hp, hp: cls.hp, maxMp: cls.mp, mp: cls.mp,
      str: cls.str, dex: cls.dex, int: cls.int,
      gold: 0, weaponId: cls.weapon, armorId: cls.armor, ringId: null,
      bagWeapons: [cls.weapon], bagArmors: [cls.armor], bagRings: [],
      potions: 2, manaPotions: 1, kills: 0,
      dead: false, deadT: 0, state: 'idle', anim: 'idle', animT: 0,
      atkCd: 0, atkHeld: false, charge: 0, atkDur: 0.3,
      skillCd: 0, dashCd: 0, dashT: 0, dashDir: 1,
      iframe: 1.2, invuln: 1.2, hitFlash: 0,
      climbing: false, noGravity: false, airJumps: 0, jumpHeld: false,
      keysHeld: {}, regenAcc: 0, lastSafe: { x: 80, y: GROUND - 62 }
    };
    p.weapon = G.WEAPONS[cls.weapon];
    var starsMap = {};
    var secretsMap = {};
    var unlocked = 1;

    if (saved) {
      if (saved.stars) starsMap = saved.stars;
      if (saved.secrets) secretsMap = saved.secrets;
      if (saved.unlocked) unlocked = G.clamp(saved.unlocked, 1, G.STAGES.length);
      else if (saved.stageIndex !== undefined) unlocked = G.clamp(saved.stageIndex + 1, 1, G.STAGES.length);
    }

    if (saved && saved.player) {
      var sv = saved.player;
      for (var k in sv) if (sv[k] !== undefined) p[k] = sv[k];
      if (!G.WEAPONS[p.weaponId]) p.weaponId = cls.weapon;
      if (!G.ARMORS[p.armorId]) p.armorId = cls.armor;
      if (p.ringId && !G.RINGS[p.ringId]) p.ringId = null;
      p.weapon = G.WEAPONS[p.weaponId];
      p.bagWeapons = (sv.bagWeapons && sv.bagWeapons.length) ? sv.bagWeapons.slice() : [p.weaponId];
      p.bagArmors = (sv.bagArmors && sv.bagArmors.length) ? sv.bagArmors.slice() : [p.armorId];
      p.bagRings = (sv.bagRings || []).slice();
      p.dead = false; p.deadT = 0; p.state = 'idle'; p.anim = 'idle'; p.animT = 0;
      p.hp = p.maxHp; p.mp = p.maxMp; p.iframe = 0.8;
      p.atkHeld = false; p.charge = 0; p.climbing = false; p.noGravity = false;
      p.keysHeld = {};
    }

    var startStage = unlocked - 1;
    if (opts.stageIndex !== undefined) startStage = G.clamp(opts.stageIndex | 0, 0, G.STAGES.length - 1);
    var run = {
      player: p,
      stageIndex: startStage,
      unlocked: Math.max(unlocked, startStage + 1),
      stage: null, camX: 0, shake: 0, time: 0,
      enemies: [], breakables: [], chests: [], keys: [], doors: [], secrets: [],
      solids: [], pits: [], ladders: [], portals: [], blockers: [], torches: [], props: [],
      boss: null, bossSpawned: false, bossGate: null, bossBar: 0,
      goldRun: 0, kills: 0, totalKills: 0, secretsFound: 0, totalSecrets: 0,
      noDamage: true, results: null, over: false, won: false,
      starsMap: starsMap, secretsMap: secretsMap, toast: null, toastT: 0, toast2: null,
      shopOpen: false, keysHeldLocal: {},
      mp: !!opts.mp, mpRole: opts.role || (opts.mp ? 'host' : 'none'),
      remoteCls: opts.remoteCls || null, remoteInput: null,
      player2: null, remotePlayer: null,
      snapshotPending: null, _snapT: 0
    };
    GAME.run = run;
    GAME.computeStats(p);
    GAME.loadStage(run.stageIndex, true);
    if (run.mp && run.mpRole === 'host') {
      var rcls = G.CLASSES[run.remoteCls || 'guerreiro'] ? (run.remoteCls || 'guerreiro') : 'guerreiro';
      var cls2 = G.CLASSES[rcls] || G.CLASSES.guerreiro;
      var p2 = {
        kind: 'player', cls: rcls, x: 120, y: GROUND - 62, w: 34, h: 62,
        vx: 0, vy: 0, facing: 1, onGround: false, seed: 2,
        level: 1, xp: 0, xpNext: G.XP_TABLE(1),
        maxHp: cls2.hp, hp: cls2.hp, maxMp: cls2.mp, mp: cls2.mp,
        str: cls2.str, dex: cls2.dex, int: cls2.int,
        gold: 0, weaponId: cls2.weapon, armorId: cls2.armor, ringId: null,
        bagWeapons: [cls2.weapon], bagArmors: [cls2.armor], bagRings: [],
        potions: 2, manaPotions: 1, kills: 0,
        dead: false, deadT: 0, state: 'idle', anim: 'idle', animT: 0,
        atkCd: 0, atkHeld: false, charge: 0, atkDur: 0.3,
        skillCd: 0, dashCd: 0, dashT: 0, dashDir: 1,
        iframe: 1.2, invuln: 1.2, hitFlash: 0,
        climbing: false, noGravity: false, airJumps: 0, jumpHeld: false,
        keysHeld: {}, regenAcc: 0, lastSafe: { x: 120, y: GROUND - 62 }
      };
      p2.weapon = G.WEAPONS[p2.weaponId];
      run.player2 = p2;
      GAME.computeStats(p2);
      if (G.sprites) G.sprites.playerSheet(p2);
      run.remoteInput = makeRemoteInputMP();
    }
    if (run.mp && run.mpRole === 'guest') {
      run.remotePlayer = { x: 80, y: GROUND - 62, w: 34, h: 62, facing: 1, anim: 'idle', animT: 0, hp: 1, maxHp: 1, level: 1, gold: 0, kills: 0, stats: { synergy: false }, charge: 0, weapon: { color: '#ffe9a8' }, dead: false, cls: run.remoteCls || 'guerreiro' };
    }
    return run;
  };

  /* ---------------- atributos e sinergia ---------------- */
  GAME.computeStats = function (p) {
    var cls = G.CLASSES[p.cls] || G.CLASSES.guerreiro;
    var w = G.WEAPONS[p.weaponId] || G.WEAPONS[cls.weapon];
    var ar = G.ARMORS[p.armorId] || G.ARMORS[cls.armor];
    var ring = p.ringId ? G.RINGS[p.ringId] : null;
    var dmgMul = 1 + ((cls.bonus && cls.bonus[w.type]) || 0) +
      ((ar && ar.bonus && ar.bonus[w.type]) || 0) +
      (ring && ring.dmgMul ? ring.dmgMul - 1 : 0);
    var elems = [];
    if (ar && ar.element) elems.push(ar.element);
    if (w && w.element) elems.push(w.element);
    if (ring && ring.element) elems.push(ring.element);
    var same = ring && elems.length === 3 && elems[0] === elems[1] && elems[1] === elems[2] && elems[0] !== 'neutro';
    var distinct = {};
    for (var i = 0; i < elems.length; i++) distinct[elems[i]] = 1;
    var mixed = Object.keys(distinct).length > 1;
    if (mixed) dmgMul *= 0.94;
    var def = ((ar && ar.def) || 0) + ((ring && ring.def) || 0) + p.dex * 0.3;
    if (same) def *= 1.5;
    var st = {
      def: def,
      speed: cls.speed * ((ar && ar.speedMul) || 1) * ((ring && ring.speedMul) || 1),
      jump: G.cfg.JUMP * ((ar && ar.jumpMul) || 1) * ((ring && ring.jumpMul) || 1),
      dmgMul: dmgMul,
      crit: 0.05 + p.dex * 0.01 + ((ring && ring.crit) || 0),
      doubleJump: !!(ring && ring.doubleJump),
      regenHp: (ring && ring.regenHp) || 0,
      regenMp: (ring && ring.regenMp) || 0,
      synergy: !!same,
      synergyEl: same ? elems[0] : null,
      immune: same ? (G.ELEMENTS[elems[0]] || {}).trap : null,
      mixed: mixed,
      elements: elems
    };
    p.weapon = w;
    p.stats = st;
    return st;
  };

  GAME.playerDamage = function () {
    var run = GAME.run;
    if (!run) return 10;
    var p = run.player, w = p.weapon, st = p.stats;
    var base = w.dmg;
    if (w.type === 'dagger') base += p.dex * 0.7;
    else if (w.type === 'staff') base += p.int * 0.8;
    else if (w.type === 'spear') base += p.dex * 0.35 + p.str * 0.45;
    else base += p.str * 0.65;
    return Math.round(base * st.dmgMul * (st.synergy ? 1.75 : 1));
  };

  GAME.rollDamage = function (charge) {
    var p = GAME.run.player;
    var crit = Math.random() < p.stats.crit;
    var dmg = GAME.playerDamage() * (1 + (charge || 0) * 0.9) * (crit ? 1.9 : 1);
    return { dmg: Math.round(dmg), crit: crit };
  };

  /* ---------------- equipamento ---------------- */
  function equipSlot(p, slot, id) {
    if (slot === 'weapon') {
      if (!G.WEAPONS[id]) return false;
      if (p.bagWeapons.indexOf(id) < 0) p.bagWeapons.push(id);
      p.weaponId = id;
    } else if (slot === 'armor') {
      if (!G.ARMORS[id]) return false;
      if (p.bagArmors.indexOf(id) < 0) p.bagArmors.push(id);
      p.armorId = id;
    } else if (slot === 'ring') {
      if (id && !G.RINGS[id]) return false;
      if (id && p.bagRings.indexOf(id) < 0) p.bagRings.push(id);
      p.ringId = id || null;
    }
    GAME.computeStats(p);
    /* recomputa o sprite fora do loop de render */
    if (G.sprites) G.sprites.playerSheet(p);
    if (GAME.run) GAME.saveProgress();
    return true;
  }
  GAME.equipWeapon = function (id) { return equipSlot(GAME.run.player, 'weapon', id); };
  GAME.equipArmor = function (id) { return equipSlot(GAME.run.player, 'armor', id); };
  GAME.equipRing = function (id) { return equipSlot(GAME.run.player, 'ring', id); };

  /* ---------------- helpers de mundo ---------------- */
  function floorAt(stage, x) {
    for (var i = 0; i < stage.solids.length; i++) {
      var s = stage.solids[i];
      if (s.tag === 'ground' && x >= s.x && x <= s.x + s.w) return s.y;
    }
    return null;
  }

  function safeSpawnX(stage, x) {
    var xx = G.clamp(x, 60, stage.width - 80);
    if (floorAt(stage, xx) !== null) return { x: xx, y: null };
    for (var d = 20; d < 400; d += 20) {
      if (floorAt(stage, xx + d) !== null) return { x: xx + d, y: null };
      if (floorAt(stage, xx - d) !== null) return { x: xx - d, y: null };
    }
    return { x: 80, y: null };
  }

  /* ---------------- carregar fase ---------------- */
  GAME.loadStage = function (index, keepPlayer) {
    var run = GAME.run;
    var stage = G.STAGES[index];
    if (!stage) { run.won = true; return; }
    run.stageIndex = G.clamp(index, 0, G.STAGES.length - 1);
    run.stage = stage;

    run.solids = stage.solids.slice();
    run.pits = stage.pits;
    run.ladders = stage.ladders;
    run.torches = stage.torches;
    run.enemies = [];
    run.portals = [];
    run.breakables = stage.crates.map(function (c) { return { x: c.x, y: c.y, w: c.w, h: c.h, type: c.type, hp: c.hp, broken: false }; })
      .concat(stage.barrels.map(function (c) { return { x: c.x, y: c.y, w: c.w, h: c.h, type: 'barrel', hp: c.hp, broken: false }; }));
    run.chests = stage.chests.map(function (c) { return { x: c.x, y: c.y, w: c.w, h: c.h, reward: c.reward, opened: false }; });
    run.keys = stage.keys.map(function (c) { return { x: c.x, y: c.y, w: c.w, h: c.h, keyId: c.keyId, taken: false }; });
    run.doors = stage.doors.map(function (c) { return { x: c.x, y: c.y, w: c.w, h: c.h, keyId: c.keyId, open: false, door: true, hintT: 0 }; });
    run.secrets = stage.secrets.map(function (c, idx) {
      var key = stage.id + ':' + idx;
      var looted = !!run.secretsMap[key];
      return { x: c.x, y: c.y, w: c.w, h: c.h, hp: c.hp, broken: looted, secret: true, reward: c.reward, hintT: 0, key: key };
    });
    run.boss = null; run.bossSpawned = false; run.bossBar = 0;
    run.bossGate = stage.isBoss ? { x: stage.bossArenaX, y: GROUND - 300, w: 26, h: 300, active: false, gate: true } : null;
    run.kills = 0;
    run.totalKills = stage.spawns.length + (stage.isBoss ? 1 : 0);
    run.totalSecrets = stage.secrets.length;
    run.secretsFound = 0;
    for (var ss = 0; ss < run.secrets.length; ss++) if (run.secrets[ss].broken) run.secretsFound++;
    run.unlocked = G.clamp(run.unlocked || 1, 1, G.STAGES.length);
    run.noDamage = true;
    run.results = null;
    run.over = false;
    run.shopOpen = false;
    run.shake = 0;
    run.camX = 0;
    run.keysHeldLocal = {};

    run.blockers = run.solids.slice();
    for (var d = 0; d < run.doors.length; d++) run.blockers.push(run.doors[d]);
    for (var s = 0; s < run.secrets.length; s++) run.blockers.push(run.secrets[s]);
    if (run.bossGate) { run.blockers.push(run.bossGate); run.bossGate.active = false; }

    var p = run.player;
    p.x = 80; p.y = GROUND - p.h; p.vx = 0; p.vy = 0; p.facing = 1;
    p.dead = false; p.state = 'idle'; p.anim = 'idle'; p.animT = 0;
    p.iframe = 1.0; p.invuln = 1.0; p.climbing = false; p.noGravity = false;
    p.atkHeld = false; p.charge = 0; p.atkCd = 0; p.skillCd = 0; p.dashT = 0;
    p.airJumps = 0; p.keysHeld = {};
    p.lastSafe = { x: 80, y: p.y };

    for (var i = 0; i < stage.spawns.length; i++) {
      var spn = stage.spawns[i];
      GAME.addEnemy(spn[0], spn[1]);
    }

    var props = [];
    for (var x = 220; x < stage.width - 180; x += 300) {
      props.push({ x: x + A.hash(x) * 120, type: stage.props, seed: x });
    }
    run.props = props;
    resetPools();

    if (stage.exitX) {
      run.portals.push({ x: stage.exitX, y: GROUND - 122, w: 82, h: 122, color: '#8f7bff', t: 0, active: true });
    }

    G.audio.music(stage.isBoss ? 'explore' : 'explore');
    G.audio.combat(false);
    GAME.toast(stage.id + ' — ' + stage.name, 2.8);
    /* aquece os canvases offscreen de tudo que esta fase usa */
    S.background(stage);
    S.tiles(stage);
    S.playerSheet(p);
    for (var w = 0; w < stage.spawns.length; w++) S.enemySheet(stage.spawns[w][0]);
    if (stage.isBoss && G.BOSSES[stage.boss]) S.bossSheet(stage.boss);

    if (keepPlayer) GAME.saveProgress();
  };

  GAME.addEnemy = function (type, x) {
    var run = GAME.run, def = G.ENEMIES[type];
    if (!def) return null;
    var pos = safeSpawnX(run.stage, x);
    var fly = def.ai === 'flyer' || def.fly || def.art === 'imp';
    var e = {
      kind: 'enemy', type: type, art: def.art || type, name: def.name,
      x: pos.x - def.w / 2, y: fly ? GROUND - def.h - 90 : GROUND - def.h,
      w: def.w, h: def.h, vx: 0, vy: 0, facing: -1, onGround: false,
      hp: def.hp, maxHp: def.hp, dmg: def.dmg, speed: def.speed,
      xp: def.xp, gold: def.gold, ai: def.ai, reach: def.reach,
      atkCd: def.atkCd, windup: def.windup, mass: def.mass || 1,
      proj: def.proj, fly: fly,
      state: 'idle', stateT: 0, atkTimer: G.rnd(0.4, 1.3),
      anim: 'idle', animT: G.rnd(0, 2), seed: G.rnd(0, 10),
      hitFlash: 0, dead: false, deadT: 0, slow: 0, burn: 0, poison: null,
      hopT: G.rnd(0.5, 1.4), active: false, trailT: 0
    };
    run.enemies.push(e);
    return e;
  };

  GAME.toast = function (text, dur) {
    var run = GAME.run;
    if (!run) return;
    run.toast = text;
    run.toastT = dur || 2.2;
    run.toast2 = null;
  };

  /* ---------------- física AABB ---------------- */
  function blocked(b) {
    if (b.door && b.open) return true;
    if (b.secret && b.broken) return true;
    if (b.gate && !b.active) return true;
    return false;
  }

  GAME.moveEntity = function (e, dt, run) {
    var stage = run.stage;
    var i, b;

    /* horizontal */
    e.x += e.vx * dt;
    for (i = 0; i < run.blockers.length; i++) {
      b = run.blockers[i];
      if (blocked(b) || b.oneWay) continue;
      if (!G.aabb(e, b)) continue;
      if (e.vx > 0) e.x = b.x - e.w;
      else if (e.vx < 0) e.x = b.x + b.w;
      e.vx = 0;
    }
    if (e.x < 0) { e.x = 0; e.vx = 0; }
    if (e.x + e.w > stage.width) { e.x = stage.width - e.w; e.vx = 0; }

    /* vertical */
    var prevBottom = e.y + e.h;
    var prevTop = e.y;
    if (!e.noGravity) {
      e.vy += G.cfg.GRAV * dt * (e.gravityMul || 1);
      if (e.vy > 1900) e.vy = 1900;
    }
    e.y += e.vy * dt;
    e.onGround = false;

    for (i = 0; i < run.blockers.length; i++) {
      b = run.blockers[i];
      if (blocked(b)) continue;
      var hor = e.x + e.w > b.x && e.x < b.x + b.w;
      if (b.oneWay) {
        if (e.vy >= 0 && hor && prevBottom <= b.y + 9 && e.y + e.h >= b.y) {
          e.y = b.y - e.h; e.vy = 0; e.onGround = true;
        }
        continue;
      }
      if (!G.aabb(e, b)) continue;
      if (e.vy >= 0 && prevBottom <= b.y + 14) {
        e.y = b.y - e.h; e.vy = 0; e.onGround = true;
      } else if (e.vy < 0 && prevTop >= b.y + b.h - 14) {
        e.y = b.y + b.h; e.vy = 0;
      } else if (e.vy > 0) {
        e.y = b.y - e.h; e.vy = 0; e.onGround = true;
      }
    }
  };

  function insidePit(e, pit, run) {
    return e.x + e.w > pit.x + 8 && e.x < pit.x + pit.w - 8 && e.y + e.h >= pit.y + 10;
  }

  /* ---------------- dano / morte ---------------- */
  GAME.hitEnemy = function (en, dmg, opt) {
    var run = GAME.run;
    if (!en || en.dead) return;
    opt = opt || {};
    en.hp -= dmg;
    en.hitFlash = 0.12;
    run.shake = Math.max(run.shake, opt.crit ? 7 : 4);
    GAME.float(G.cx(en), en.y - 6, (opt.crit ? '✷' : '') + Math.round(dmg), opt.crit ? '#ffd75e' : '#ffffff', opt.crit ? 22 : 16);
    GAME.burst(G.cx(en), G.cy(en), opt.crit ? 12 : 7, opt.color || '#ffd75e', { min: 60, max: 260, up: 40, grav: 620 });
    G.audio.sfx(opt.crit ? 'crit' : 'hit');

    if (opt.element === 'gelo') { en.slow = Math.max(en.slow || 0, 1.4); }
    else if (opt.element === 'fogo') { en.burn = Math.max(en.burn || 0, 2.4); GAME.burst(G.cx(en), G.cy(en), 6, '#ff7a3d', { up: 60 }); }
    else if (opt.element === 'agua') { en.poison = { t: 3, dps: Math.max(2, dmg * 0.12), acc: 0 }; }
    else if (opt.element === 'trevas') { GAME.burst(G.cx(en), G.cy(en), 5, '#c06bff', { up: 30 }); }

    if (opt.knock) {
      en.vx = opt.knock * (opt.dir || G.sign(G.cx(en) - G.cx(run.player)) || 1);
      en.vy = Math.min(en.vy, -130);
    }
    if (en.hp <= 0) {
      if (en.kind === 'boss') { en.dead = true; en.deadT = 0; }
      else GAME.killEnemy(en);
    }
  };

  GAME.hitPlayer = function (dmg, fromX, player) {
    var run = GAME.run, p = player || run.player;
    if (!p || p.iframe > 0 || p.dead) return;
    var def = p.stats ? p.stats.def : 0;
    dmg = Math.max(1, Math.round(dmg - def * 0.55));
    p.hp -= dmg;
    p.iframe = 0.85;
    p.hitFlash = 0.2;
    p.state = 'hurt'; p.anim = 'hurt'; p.animT = 0;
    p.vx = (G.cx(p) < fromX ? -1 : 1) * 260;
    p.vy = -250;
    run.shake = 9;
    run.noDamage = false;
    GAME.float(G.cx(p), p.y - 6, '-' + dmg, '#ff6a6a', 20);
    GAME.burst(G.cx(p), G.cy(p), 10, '#b8323c', { up: 30 });
    G.audio.sfx('hurt');
    if (p.hp <= 0) {
      p.hp = 0; p.dead = true;
      p.state = 'dead'; p.anim = 'dead'; p.animT = 0; p.deadT = 0;
      G.audio.sfx('death');
      G.audio.stopMusic();
    }
  };

  GAME.killEnemy = function (en, silent) {
    var run = GAME.run;
    if (!en || en.dead) return;
    en.dead = true;
    en.deadT = 0;
    run.kills++;
    run.player.kills = (run.player.kills || 0) + 1;
    if (!silent) {
      GAME.burst(G.cx(en), G.cy(en), 16, '#ffd75e', { min: 60, max: 320, up: 40 });
      GAME.burst(G.cx(en), G.cy(en), 8, '#b8323c', { min: 40, max: 200 });
      G.audio.sfx('hit');
      GAME.dropCoins(G.cx(en), G.cy(en), en.gold || 4);
      GAME.gainXp(en.xp || 5);
      if (G.chance(0.14)) GAME.dropPickup(G.cx(en), G.cy(en), G.chance(0.5) ? 'potion' : 'mana');
      else if (G.chance(0.05)) GAME.dropEquipment(G.cx(en), G.cy(en), 'weapon', G.choice(Object.keys(G.WEAPONS)));
    }
  };

  GAME.dropCoins = function (x, y, total) {
    var n = Math.min(6, 1 + Math.floor(total / 8));
    var each = Math.max(1, Math.round(total / n));
    for (var i = 0; i < n; i++) {
      var it = takeFrom(PICKS, sk);
      if (!it) return;
      it.active = true; it.kind = 'coin';
      it.x = x + G.rnd(-10, 10); it.y = y + G.rnd(-10, 6);
      it.w = 16; it.h = 16; it.vx = G.rnd(-120, 120); it.vy = G.rnd(-260, -120);
      it.value = each; it.life = 26; it.magnet = false;
    }
  };

  GAME.dropPickup = function (x, y, kind) {
    var it = takeFrom(PICKS, sk);
    if (!it) return;
    it.active = true; it.kind = kind;
    it.x = x; it.y = y; it.w = 22; it.h = 22;
    it.vx = G.rnd(-60, 60); it.vy = -180;
    it.life = 24; it.magnet = false; it.value = kind === 'potion' ? 1 : 1;
  };

  GAME.dropEquipment = function (x, y, kind, id) {
    if (!id) {
      var pool = kind === 'weapon' ? Object.keys(G.WEAPONS) : (kind === 'armor' ? Object.keys(G.ARMORS) : Object.keys(G.RINGS));
      id = G.choice(pool);
    }
    var it = takeFrom(PICKS, sk);
    if (!it) return;
    it.active = true; it.kind = kind; it.equipId = id;
    it.x = x; it.y = y; it.w = 28; it.h = 28;
    it.vx = 0; it.vy = -150; it.life = 40; it.magnet = false; it.value = 1;
  };

  GAME.dropWeapon = function (x, y) {
    GAME.dropEquipment(x, y, 'weapon');
  };

  GAME.gainXp = function (amount) {
    var p = GAME.run.player;
    p.xp += amount;
    while (p.xp >= p.xpNext) {
      p.xp -= p.xpNext;
      p.level++;
      p.xpNext = G.XP_TABLE(p.level);
      p.maxHp += 14; p.maxMp += 7;
      p.str += 2; p.dex += 1; p.int += 2;
      p.hp = p.maxHp; p.mp = p.maxMp;
      GAME.computeStats(p);
      G.audio.sfx('levelup');
      GAME.float(G.cx(p), p.y - 20, G.i18n.t('level') + ' ' + p.level, '#ffd75e', 24);
      GAME.burst(G.cx(p), G.cy(p), 26, '#ffd75e', { up: 60, life: 1 });
      GAME.ring(G.cx(p), G.cy(p), '#ffd75e', 70);
    }
  };

  /* ---------------- save ---------------- */
  GAME.saveProgress = function () {
    if (!GAME.run) return;
    GAME.saveProgressAt(GAME.run.stageIndex);
  };

  GAME.saveProgressAt = function (index, stars) {
    var run = GAME.run;
    if (!run) return;
    var p = run.player;
    if (stars && run.starsMap) run.starsMap[run.stage.id] = Math.max(run.starsMap[run.stage.id] || 0, stars);
    if (index !== undefined && index > (run.unlocked - 1)) {
      run.unlocked = G.clamp(index + 1, 1, G.STAGES.length);
    }
    G.store.write({
      v: 3,
      stageIndex: G.clamp(run.unlocked - 1, 0, G.STAGES.length - 1),
      unlocked: run.unlocked,
      secrets: run.secretsMap || {},
      stars: run.starsMap || {},
      player: {
        cls: p.cls, level: p.level, xp: p.xp, xpNext: p.xpNext,
        maxHp: p.maxHp, maxMp: p.maxMp, str: p.str, dex: p.dex, int: p.int,
        gold: p.gold, weaponId: p.weaponId, armorId: p.armorId, ringId: p.ringId,
        potions: p.potions, manaPotions: p.manaPotions, kills: p.kills || 0,
        bagWeapons: p.bagWeapons, bagArmors: p.bagArmors, bagRings: p.bagRings
      }
    });
  };

  /* ---------------- combate: arremesso ---------------- */
  GAME.throwWeapon = function (charged) {
    var run = GAME.run, p = run.player, w = p.weapon;
    if (!w) return;
    var dmgInfo = GAME.rollDamage(charged ? 1 : 0);
    var dir = p.facing;
    var style = w.style || 'straight';
    var spd = style === 'orb' ? 460 : (style === 'arc' ? 560 : 760 + (w.type === 'spear' ? 100 : 0));
    var pr = takeFrom(PROJS, sq);
    if (!pr) return;
    pr.active = true;
    pr.x = G.cx(p) + dir * 16 - 12;
    pr.y = p.y + p.h * 0.4 - 12;
    pr.w = style === 'arc' ? 32 : 24; pr.h = style === 'arc' ? 32 : 24;
    pr.vx = dir * spd * (charged ? 1.15 : 1);
    pr.vy = style === 'arc' ? -330 : 0;
    pr.gravity = style === 'arc' ? 1500 : 0;
    pr.life = style === 'arc' ? 1.6 : 1.15;
    pr.maxLife = pr.life;
    pr.dmg = dmgInfo.dmg; pr.crit = dmgInfo.crit;
    pr.friendly = true;
    pr.style = style;
    pr.kind = style === 'orb' ? 'orb' : (w.type === 'axe' ? 'axe' : (w.type === 'hammer' ? 'hammer' : 'blade'));
    pr.element = w.element;
    pr.color = w.color || '#ffe9a8';
    pr.aoe = style === 'orb' ? 84 : 0;
    pr.heavy = !!w.heavy;
    pr.rot = Math.random() * TAU;
    pr.rotSpeed = style === 'arc' ? 13 : 24;
    pr.weaponId = p.weaponId;
    pr.scale = (w.size || 1) * (charged ? 1.35 : 1);
    pr.trailT = 0;
    pr.charged = !!charged;

    p.atkCd = w.cd * (charged ? 1.5 : 1);
    p.state = 'attack'; p.anim = 'throw'; p.animT = 0; p.atkDur = 0.3;
    G.audio.sfx(w.heavy ? 'throw_heavy' : 'throw');
    GAME.burst(G.cx(p) + dir * 20, p.y + p.h * 0.4, 4, pr.color, { dir: dir > 0 ? 0 : Math.PI, min: 20, max: 90, life: 0.3, grav: 0 });
  };

  GAME.shoot = function (o) {
    var pr = takeFrom(PROJS, sq);
    if (!pr) return null;
    pr.active = true;
    pr.x = o.x; pr.y = o.y; pr.w = o.w || 18; pr.h = o.h || 18;
    pr.vx = o.vx || 0; pr.vy = o.vy || 0; pr.gravity = o.gravity || 0;
    pr.life = o.life || 1.6; pr.maxLife = pr.life;
    pr.dmg = o.dmg || 5; pr.crit = false; pr.friendly = !!o.friendly;
    pr.style = o.style || 'orb'; pr.kind = o.kind || 'orb';
    pr.element = o.element; pr.color = o.color || '#ffe9a8';
    pr.aoe = o.aoe || 0; pr.heavy = !!o.heavy; pr.rot = 0;
    pr.rotSpeed = 0; pr.weaponId = o.weaponId || null; pr.scale = o.scale || 1;
    pr.trailT = 0; pr.charged = false;
    return pr;
  };

  GAME.explode = function (x, y, r, dmg, opt) {
    opt = opt || {};
    GAME.ring(x, y, opt.color || '#ffd75e', r * 0.9);
    GAME.burst(x, y, 18, opt.color || '#ffd75e', { min: 60, max: Math.max(120, r * 2), life: 0.65 });
    GAME.run.shake = Math.max(GAME.run.shake, 8);
    G.audio.sfx('explode');
    var list = GAME.run.enemies.slice();
    if (GAME.run.boss) list.push(GAME.run.boss);
    for (var i = 0; i < list.length; i++) {
      var en = list[i];
      if (en.dead) continue;
      var dx = G.cx(en) - x, dy = G.cy(en) - y;
      if (dx * dx + dy * dy <= r * r) {
        GAME.hitEnemy(en, dmg, { element: opt.element, color: opt.color, knock: 140, dir: G.sign(dx || 1) });
      }
    }
    if (opt.hurtPlayer) {
      var p = GAME.run.player;
      if (!p.dead && Math.abs(G.cx(p) - x) < r && Math.abs(G.cy(p) - y) < r) GAME.hitPlayer(dmg, x);
    }
  };

  /* ---------------- habilidades de classe ---------------- */
  GAME.useSkill = function () {
    var run = GAME.run, p = run.player;
    var cls = G.CLASSES[p.cls];
    if (p.skillCd > 0 || p.dead) return;
    if (p.mp < cls.skillCost) {
      GAME.float(G.cx(p), p.y - 8, G.i18n.t('msg_no_mana'), '#5fa8ff', 14);
      G.audio.sfx('click');
      return;
    }
    p.mp -= cls.skillCost;
    p.skillCd = cls.skillCd;
    p.state = 'skill'; p.anim = 'throw'; p.animT = 0;
    GAME.burst(G.cx(p), G.cy(p), 16, cls.palette.glow, { up: 30, life: 0.6 });
    G.audio.sfx('magic');

    if (cls.skill === 'slam') {
      G.audio.sfx('explode');
      run.shake = 13;
      GAME.ring(G.cx(p), G.cy(p), '#ffb347', 150);
      var dmg = Math.round(p.str * 2.4 + 18);
      var list = run.enemies.slice();
      if (run.boss) list.push(run.boss);
      for (var i = 0; i < list.length; i++) {
        var en = list[i];
        if (!en.dead && Math.abs(G.cx(en) - G.cx(p)) < 190 && Math.abs(G.cy(en) - G.cy(p)) < 120) {
          GAME.hitEnemy(en, dmg, { color: '#ffb347', knock: 260 });
        }
      }
    } else if (cls.skill === 'fireball') {
      GAME.shoot({
        x: G.cx(p) + p.facing * 20, y: p.y + p.h * 0.35,
        w: 34, h: 34, vx: p.facing * 470, vy: 0,
        kind: 'fire', color: '#ff7a3d', dmg: Math.round(p.int * 2.3 + 16),
        friendly: true, element: 'fogo', life: 1.3, aoe: 110
      });
      G.audio.sfx('fire');
    } else {
      for (var k = -2; k <= 2; k++) {
        GAME.shoot({
          x: G.cx(p), y: p.y + p.h * 0.42,
          w: 16, h: 16, vx: p.facing * 680, vy: k * 80,
          kind: 'blade', color: '#6ef2b0', dmg: Math.round(p.dex * 1.7 + 10),
          friendly: true, element: 'trevas', life: 1.1, style: 'straight',
          weaponId: 'adaga_sombria'
        });
      }
      G.audio.sfx('throw');
    }
  };

  GAME.usePotion = function (kind) {
    var p = GAME.run.player;
    if (p.dead) return;
    if (kind === 'hp') {
      if (p.potions <= 0) { GAME.float(G.cx(p), p.y - 8, G.i18n.t('msg_no_mana_pot'), '#ff6a8a', 14); G.audio.sfx('click'); return; }
      if (p.hp >= p.maxHp) { GAME.float(G.cx(p), p.y - 8, G.i18n.t('hp_full'), '#ff6a8a', 14); return; }
      p.potions--;
      var heal = Math.round(p.maxHp * 0.45);
      p.hp = Math.min(p.maxHp, p.hp + heal);
      GAME.float(G.cx(p), p.y - 10, '+' + heal, '#7fe08a', 18);
      GAME.burst(G.cx(p), G.cy(p), 12, '#7fe08a', { up: 40 });
      G.audio.sfx('potion');
    } else {
      if (p.manaPotions <= 0) { GAME.float(G.cx(p), p.y - 8, G.i18n.t('msg_no_mana_pot'), '#5fa8ff', 14); G.audio.sfx('click'); return; }
      if (p.mp >= p.maxMp) return;
      p.manaPotions--;
      p.mp = Math.min(p.maxMp, p.mp + Math.round(p.maxMp * 0.5));
      GAME.float(G.cx(p), p.y - 10, G.i18n.t('mana_label'), '#5fa8ff', 18);
      G.audio.sfx('potion');
    }
  };

  /* ---------------- jogador ---------------- */
  GAME.updatePlayer = function (dt, player, inputSrc) {
    var run = GAME.run;
    var p = player || run.player;
    var IN = inputSrc || G.input;
    var st = p.stats || {};
    p.animT += dt;
    if (p.iframe > 0) p.iframe -= dt;
    if (p.invuln > 0) p.invuln -= dt;
    if (p.hitFlash > 0) p.hitFlash -= dt;
    if (p.atkCd > 0) p.atkCd -= dt;
    if (p.dashCd > 0) p.dashCd -= dt;
    if (p.skillCd > 0) p.skillCd -= dt;

    if (p.dead) { p.deadT += dt; return; }

    /* regeneração */
    p.regenAcc += dt;
    if (p.regenAcc >= 0.5) {
      p.regenAcc = 0;
      if (st.regenHp && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + st.regenHp * 0.5);
      if (st.regenMp && p.mp < p.maxMp) p.mp = Math.min(p.maxMp, p.mp + st.regenMp * 0.5);
      if (p.mp < p.maxMp) p.mp = Math.min(p.maxMp, p.mp + 0.4);
    }

    if (p.state === 'hurt' && p.animT >= 0.28) p.state = 'idle';

    var axis = IN.axisX();
    if (axis) p.facing = axis;
    var up = IN.isDown('up'), down = IN.isDown('down');

    /* escadas */
    var ladder = null;
    for (var i = 0; i < run.ladders.length; i++) {
      var la = run.ladders[i];
      if (G.cx(p) > la.x - 12 && G.cx(p) < la.x + la.w + 12 && p.y + p.h > la.y - 6 && p.y < la.y + la.h + 20) {
        ladder = la; break;
      }
    }
    if (ladder) {
      if (up || down) { p.climbing = true; }
    } else p.climbing = false;

    if (p.climbing && ladder) {
      p.noGravity = true;
      p.vx = 0;
      p.vy = ((down ? 1 : 0) - (up ? 1 : 0)) * 150;
      p.x = G.approach(p.x, ladder.x + ladder.w / 2 - p.w / 2, 700 * dt);
      p.y += p.vy * dt;
      if (p.y + p.h >= GROUND) { p.y = GROUND - p.h; p.climbing = false; p.noGravity = false; p.onGround = true; }
      if (up && p.y + p.h <= ladder.y + 8) {
        p.y = ladder.y - p.h;
        p.climbing = false; p.noGravity = false; p.onGround = true; p.vy = 0;
      }
      if (p.y < ladder.y - 12) p.y = ladder.y - 12;
      p.anim = 'climb';
      if (IN.pressed('jump')) {
        p.climbing = false; p.noGravity = false;
        p.vy = -G.cfg.JUMP * 0.85;
        G.audio.sfx('jump');
      }
    }

    if (!p.climbing) {
      p.noGravity = false;

      if (IN.pressed('jump')) {
        if (p.onGround) {
          p.vy = -st.jump; p.onGround = false;
          p.airJumps = st.doubleJump ? 1 : 0;
          G.audio.sfx('jump');
          GAME.burst(G.cx(p), p.y + p.h, 6, '#cfd6e8', { up: 20, life: 0.35 });
        } else if (st.doubleJump && p.airJumps > 0) {
          p.airJumps--;
          p.vy = -st.jump * 0.92;
          G.audio.sfx('jump');
          GAME.ring(G.cx(p), G.cy(p), '#d8d0ff', 30);
        }
      }
      if (!IN.isDown('jump') && p.vy < -170) p.vy += 1200 * dt;

      if (IN.pressed('dash') && p.dashCd <= 0 && p.state !== 'hurt') {
        p.dashT = 0.17; p.dashCd = 0.95;
        p.dashDir = axis || p.facing;
        p.iframe = Math.max(p.iframe, 0.22);
        GAME.burst(G.cx(p), G.cy(p), 8, '#cfd6e8', { min: 30, max: 140, life: 0.35 });
        G.audio.sfx('throw');
      }

      if (p.dashT > 0) {
        p.dashT -= dt;
        p.vx = p.dashDir * 560;
      } else if (p.state === 'hurt' && p.animT < 0.26) {
        p.vx = G.approach(p.vx, 0, 1400 * dt);
      } else {
        p.vx = G.approach(p.vx, axis * st.speed, (p.onGround ? 2800 : 1700) * dt);
      }
    }

    /* ataque: arremesso contínuo + carga ao segurar */
    var atk = IN.isDown('attack');
    if (atk && !p.atkHeld) { p.atkHeld = true; p.charge = 0; }
    if (atk) p.charge = Math.min(1.25, p.charge + dt);
    if (atk && p.atkCd <= 0 && p.state !== 'hurt' && p.dashT <= 0) GAME.throwWeapon(false);
    if (!atk && p.atkHeld) {
      p.atkHeld = false;
      if (p.charge >= 0.55) { p.atkCd = 0; GAME.throwWeapon(true); }
      p.charge = 0;
    }

    if (IN.pressed('skill')) GAME.useSkill();
    if (IN.pressed('item1')) GAME.usePotion('hp');
    if (IN.pressed('item2')) GAME.usePotion('mp');

    /* animação */
    if (p.state === 'attack' && p.animT >= p.atkDur) p.state = 'idle';
    if (p.state === 'skill' && p.animT >= 0.45) p.state = 'idle';
    if (p.climbing) p.anim = 'climb';
    else if (p.dashT > 0) p.anim = 'run';
    else if (p.state === 'attack' || p.state === 'skill') p.anim = 'throw';
    else if (p.state === 'hurt') p.anim = 'hurt';
    else if (!p.onGround) p.anim = p.vy < 0 ? 'jump' : 'fall';
    else if (Math.abs(p.vx) > 24) p.anim = 'run';
    else p.anim = 'idle';

    if (!p.climbing) GAME.moveEntity(p, dt, run);

    if (p.onGround && !p.climbing) {
      var overPit = false;
      for (var q = 0; q < run.pits.length; q++) {
        if (insidePit(p, run.pits[q], run)) overPit = true;
      }
      if (!overPit) { p.lastSafe.x = p.x; p.lastSafe.y = p.y; }
    }

    /* armadilhas dos fossos */
    for (var h = 0; h < run.pits.length; h++) {
      var pit = run.pits[h];
      if (!insidePit(p, pit, run)) continue;
      if (p.stats.immune === pit.type) {
        /* build do elemento: anda sobre a armadilha sem tomar dano */
        if (p.y + p.h > pit.y) {
          p.y = pit.y - p.h;
          if (p.vy > 0) p.vy = 0;
          p.onGround = true;
        }
        continue;
      }
      if (p.iframe > 0) continue;
      var trapDmg = Math.round(p.maxHp * 0.12) + 8;
      GAME.hitPlayer(trapDmg, pit.x + pit.w / 2);
      p.x = p.lastSafe.x; p.y = p.lastSafe.y; p.vx = 0; p.vy = 0;
      p.iframe = Math.max(p.iframe, 1.1);
      GAME.toast(G.i18n.t('msg_trap') + ' — ' + (pit.type === 'lava' ? 'LAVA' : G.i18n.t('trap_spikes')), 1.4);
      GAME.burst(G.cx(p), p.y + p.h, 12, pit.type === 'lava' ? '#ff7a3d' : '#cfd6e8', { up: 80 });
      break;
    }

    /* rede de segurança: caiu fora do mundo (iframe, empurrão) */
    if (p.y > H + 160) {
      p.x = p.lastSafe.x; p.y = p.lastSafe.y;
      p.vx = 0; p.vy = 0; p.iframe = Math.max(p.iframe, 0.8);
    }

    if (p === run.player) GAME.touchWorld(dt);
  };

  /* ---------------- mundo: baús, chaves, portas, segredos ---------------- */
  GAME.touchWorld = function (dt) {
    var run = GAME.run, p = run.player;
    var i;
    for (i = 0; i < run.chests.length; i++) {
      var c = run.chests[i];
      if (c.opened) continue;
      if (!(p.x - 8 < c.x + c.w && p.x + p.w + 8 > c.x && p.y < c.y + c.h && p.y + p.h > c.y)) continue;
      c.opened = true;
      GAME.openChest(c);
    }
    for (i = 0; i < run.keys.length; i++) {
      var k = run.keys[i];
      if (k.taken) continue;
      if (!G.aabb(p, k)) continue;
      k.taken = true;
      p.keysHeld[k.keyId] = (p.keysHeld[k.keyId] || 0) + 1;
      GAME.float(G.cx(k), k.y - 8, 'CHAVE!', '#ffd75e', 18);
      GAME.ring(G.cx(k), k.y + 10, '#ffd75e', 32);
      G.audio.sfx('chest');
    }
    for (i = 0; i < run.doors.length; i++) {
      var d = run.doors[i];
      if (d.open) continue;
      var near = p.x + p.w > d.x - 26 && p.x < d.x + d.w + 26;
      if (!near) continue;
      if (p.keysHeld[d.keyId]) {
        p.keysHeld[d.keyId]--;
        d.open = true;
        GAME.toast(G.i18n.t('msg_door_open'), 1.6);
        G.audio.sfx('door');
        GAME.burst(d.x + d.w / 2, d.y + d.h / 2, 20, '#ffd75e', { up: 40 });
      } else {
        if ((d.hintT || 0) <= 0) {
          d.hintT = 2.5;
          GAME.toast(G.i18n.t('msg_door_locked'), 1.6);
          G.audio.sfx('click');
        }
      }
    }
    for (i = 0; i < run.doors.length; i++) if (run.doors[i].hintT > 0) run.doors[i].hintT -= dt;
    for (i = 0; i < run.secrets.length; i++) {
      var s = run.secrets[i];
      if (s.broken) continue;
      if (s.hintT > 0) s.hintT -= dt;
      if (Math.abs(G.cx(p) - (s.x + s.w / 2)) < 60 && Math.abs(G.cy(p) - (s.y + s.h / 2)) < 110 && s.hintT <= 0) {
        s.hintT = 4;
        GAME.float(s.x + s.w / 2, s.y + 20, G.i18n.t('wall_hollow'), '#d8d0ff', 13);
      }
    }
    GAME.touchPortal(dt);
  };

  GAME.openChest = function (c) {
    var run = GAME.run, p = run.player;
    if (c.reward === 'potion') {
      p.potions += 2;
      GAME.float(G.cx(c), c.y - 12, G.i18n.t('potions_2'), '#ff6a8a', 16);
    } else if (c.reward === 'mana') {
      p.manaPotions += 2;
      GAME.float(G.cx(c), c.y - 12, '+2 MANA', '#5fa8ff', 16);
    } else if (c.reward === 'weapon') {
      GAME.dropEquipment(G.cx(c), c.y - 10, 'weapon');
    } else if (c.reward === 'armor') {
      GAME.dropEquipment(G.cx(c), c.y - 10, 'armor');
    } else if (c.reward === 'ring') {
      GAME.dropEquipment(G.cx(c), c.y - 10, 'ring');
    } else if (c.reward === 'key') {
      p.keysHeld.chave = 1;
      GAME.float(G.cx(c), c.y - 12, G.i18n.t('msg_key'), '#ffd75e', 16);
    } else {
      var g = G.rndInt(35, 70);
      p.gold += g; run.goldRun += g;
      GAME.float(G.cx(c), c.y - 12, '+' + g + ' OURO', '#ffd75e', 16);
    }
    GAME.burst(G.cx(c), c.y, 18, '#ffd75e', { up: 60, life: 0.8 });
    GAME.ring(G.cx(c), c.y, '#ffd75e', 46);
    G.audio.sfx('chest');
  };

  GAME.damageBreakable = function (b, dmg, opt) {
    var run = GAME.run;
    opt = opt || {};
    if (b.type === 'reinforced' && !opt.heavy) {
      GAME.float(G.cx(b), b.y - 6, G.i18n.t('need_hammer'), '#ffb347', 12);
      G.audio.sfx('hit');
      return false;
    }
    b.hp -= 1;
    GAME.burst(G.cx(b), b.y + b.h / 2, 6, b.type === 'barrel' ? '#a06a3a' : '#8a6438', { up: 40 });
    G.audio.sfx('hit');
    if (b.hp <= 0) {
      b.broken = true;
      GAME.burst(G.cx(b), b.y + b.h / 2, 18, '#8a6438', { up: 60, life: 0.7 });
      G.audio.sfx('crate');
      run.shake = Math.max(run.shake, 3);
      var roll = Math.random();
      if (roll < 0.45) GAME.dropCoins(G.cx(b), b.y, G.rndInt(6, 16));
      else if (roll < 0.65) GAME.dropPickup(G.cx(b), b.y, G.chance(0.5) ? 'potion' : 'mana');
      else if (roll < 0.72) GAME.dropEquipment(G.cx(b), b.y, 'weapon');
      else if (roll < 0.76) GAME.dropEquipment(G.cx(b), b.y, 'ring');
      return true;
    }
    return false;
  };

  GAME.damageSecret = function (s, dmg) {
    if (s.broken) return;
    s.hp -= 1;
    s.hintT = 0;
    run_dust(s);
    G.audio.sfx('hit');
    if (s.hp > 0) return;
    s.broken = true;
    if (s.key) GAME.run.secretsMap[s.key] = true;
    GAME.run.secretsFound++;
    GAME.run.shake = Math.max(GAME.run.shake, 8);
    GAME.burst(s.x + s.w / 2, s.y + s.h / 2, 40, '#cfc7b2', { up: 60, life: 1 });
    GAME.ring(s.x + s.w / 2, s.y + s.h / 2, '#ffd75e', 90);
    G.audio.sfx('secret');
    GAME.toast('PASSAGEM SECRETA!', 2.4);
    G.audio.sfx('chest');
    var reward = s.reward === 'armor' ? 'bruma_estelar' : 'anel_abismo';
    GAME.dropEquipment(s.x + s.w + 30, s.y + s.h - 40, s.reward === 'armor' ? 'armor' : 'ring', reward);
    if (s.reward === 'armor') {
      GAME.dropCoins(s.x + s.w + 20, s.y + s.h - 60, 40);
    }
    GAME.saveProgress();
  };
  function run_dust(s) {
    GAME.burst(s.x + s.w / 2, s.y + s.h / 2, 8, '#9a8f7c', { up: 20, life: 0.5 });
  }

  /* ---------------- IA de inimigos ---------------- */
  GAME.updateEnemy = function (en, dt) {
    var run = GAME.run;
    var p = run.player;
    if (run.player2 && !run.player2.dead && (!p || p.dead || G.dist(en, run.player2) < G.dist(en, p))) p = run.player2;
    if (!p) p = run.player;
    if (en.dead) { en.deadT += dt; return; }
    if (!en.active) {
      if (Math.abs(G.cx(en) - G.cx(p)) < 1100) en.active = true;
      else return;
    }
    en.animT += dt;
    if (en.hitFlash > 0) en.hitFlash -= dt;
    if (en.slow > 0) en.slow -= dt;
    if (en.burn > 0) {
      en.burn -= dt;
      en.burnAcc = (en.burnAcc || 0) + dt;
      if (en.burnAcc > 0.5) { en.burnAcc = 0; GAME.hitEnemy(en, 3, { color: '#ff7a3d' }); if (en.dead) return; }
    }
    if (en.poison) {
      en.poison.t -= dt;
      en.poison.acc += dt;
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
    if (adx > 6) en.facing = dx < 0 ? -1 : 1;

    if (en.state === 'windup') {
      en.stateT += dt;
      if (en.stateT >= en.windup) { en.stateT = 0; en.state = 'recover'; GAME.enemyStrike(en); }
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
      ty = G.clamp(ty, 60, GROUND - en.h - 20);
      en.vy = G.approach(en.vy, (ty - en.y) * 2.2, 620 * dt);
      en.vx = G.approach(en.vx, G.sign(dx) * en.speed * slowMul, 700 * dt);
      en.x += en.vx * dt; en.y += en.vy * dt;
      en.x = G.clamp(en.x, 10, run.stage.width - en.w - 10);
      en.anim = 'move';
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

    en.anim = Math.abs(en.vx) > 20 ? 'move' : 'idle';
    GAME.moveEntity(en, dt, run);

    /* caiu no fosso */
    for (var i = 0; i < run.pits.length; i++) {
      if (insidePit(en, run.pits[i], run)) { GAME.killEnemy(en, true); return; }
    }

    if (en.atkTimer <= 0 && !p.dead) {
      var inRange = en.ai === 'ranged'
        ? (adx < en.reach && Math.abs(dy) < 120)
        : (G.dist(en, p) < en.reach + 16 && Math.abs(dy) < 74);
      if (inRange) { en.state = 'windup'; en.stateT = 0; en.anim = 'attack'; }
      else if (en.ai === 'ranged') en.atkTimer = 0.35;
    }
  };

  GAME.enemyStrike = function (en) {
    var run = GAME.run, p = run.player;
    if (run.player2 && !run.player2.dead && (!p || p.dead || G.dist(en, run.player2) < G.dist(en, p))) p = run.player2;
    if (!p) p = run.player;
    en.atkTimer = en.atkCd;
    if (p.dead || G.dist(en, p) > en.reach + 40) return;
    if (en.ai === 'ranged') {
      var spd = en.proj === 'skull' ? 280 : (en.proj === 'shadow' ? 300 : 340);
      var dx = G.cx(p) - G.cx(en), dy = G.cy(p) - G.cy(en);
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var elem = en.proj === 'shadow' ? 'trevas' : (en.proj === 'skull' ? 'neutro' : 'fogo');
      GAME.shoot({
        x: G.cx(en) - 8, y: G.cy(en) - 8, w: 18, h: 18,
        vx: dx / len * spd, vy: dy / len * spd,
        kind: en.proj || 'fire', color: elem === 'trevas' ? '#c06bff' : (elem === 'fogo' ? '#ff7a3d' : '#cfd6e8'),
        dmg: en.dmg, friendly: false, life: 2.6, element: elem
      });
      G.audio.sfx(elem === 'trevas' ? 'dark' : (elem === 'fogo' ? 'fire' : 'magic'));
    } else {
      GAME.hitPlayer(en.dmg, G.cx(en), p);
      GAME.burst(G.cx(p), G.cy(p), 5, '#ff5a5a', { up: 20 });
    }
  };

  /* ---------------- chefes ---------------- */
  GAME.spawnBoss = function () {
    var run = GAME.run, stage = run.stage;
    if (!stage.isBoss || run.bossSpawned) return;
    var def = G.BOSSES[stage.boss];
    if (!def) return;
    run.boss = {
      kind: 'boss', type: def.id, art: def.art, name: def.name, title: def.title,
      x: stage.bossX, y: GROUND - def.h, w: def.w, h: def.h,
      vx: 0, vy: 0, facing: -1, onGround: false,
      hp: def.hp, maxHp: def.hp, dmg: def.dmg, speed: def.speed,
      xp: def.xp, gold: def.gold, pal: def.palette,
      state: 'chase', stateT: 0, atkTimer: 1.1, specialCd: 2.6, special: false,
      windup: 0.5, atkDur: 0.5, anim: 'idle', animT: 0,
      hitFlash: 0, dead: false, deadT: 0, dashT: 0, dashDur: 0.4
    };
    run.bossSpawned = true;
    run.bossBar = 1;
    if (run.bossGate) run.bossGate.active = true;
    run.shake = 9;
    GAME.toast(def.name, 3);
    run.toast2 = def.title;
    G.audio.music('boss');
    G.audio.combat(true);
    G.audio.sfx('boss');
  };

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
      b.vx = b.facing * 760;
      GAME.moveEntity(b, dt, run);
      b.vx = 0;
      GAME.burst(G.cx(b), G.cy(b), 2, '#ff4a4a', { min: 20, max: 90, life: 0.3 });
      if (!p.dead && G.aabb(b, p)) GAME.hitPlayer(b.dmg * 1.1, G.cx(b), p);
      if (run.player2 && !run.player2.dead && G.aabb(b, run.player2)) GAME.hitPlayer(b.dmg * 1.1, G.cx(b), run.player2);
      if (b.stateT > b.dashDur) { b.state = 'recover'; b.stateT = 0; }
      return;
    }

    var phase = b.hp / b.maxHp < 0.45 ? 1.25 : 1;
    b.atkTimer -= dt; b.specialCd -= dt;
    var want = Math.max(40, b.w * 0.5);
    if (Math.abs(dx) > want) b.vx = G.sign(dx) * b.speed * phase;
    else b.vx = 0;
    b.anim = Math.abs(b.vx) > 18 ? 'move' : 'idle';
    GAME.moveEntity(b, dt, run);

    if (b.atkTimer <= 0 && !p.dead) {
      b.state = 'windup'; b.stateT = 0;
      b.special = b.specialCd <= 0;
      b.windup = b.special ? 0.62 : 0.42;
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
    G.audio.sfx('throw_heavy');
    b.atkTimer = G.rnd(0.9, 1.5);
  };

  GAME.bossSpecial = function (b) {
    var run = GAME.run, p = run.player;
    var cx = G.cx(b), cy = G.cy(b);
    function shot(ang, spd, kind, color, dmg, w, h, elem) {
      GAME.shoot({
        x: cx - w / 2, y: cy - h / 2, w: w, h: h,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        kind: kind, color: color, dmg: dmg, friendly: false, life: 2.8, element: elem
      });
    }
    var i, a;
    switch (b.type) {
      case 'gorgar':
        G.audio.sfx('explode'); run.shake = 14;
        GAME.ring(cx, GROUND - 20, '#ff8a3d', 190);
        GAME.burst(cx, GROUND - 10, 26, '#ff8a3d', { up: 90, min: 80, max: 300 });
        G.frameShock = 1;
        GAME.shoot({ x: cx - 35, y: GROUND - 40, w: 70, h: 40, vx: -430, vy: 0, kind: 'shockwave', color: '#ff8a3d', dmg: b.dmg * 0.85, friendly: false, life: 1.7, element: 'fogo' });
        GAME.shoot({ x: cx - 35, y: GROUND - 40, w: 70, h: 40, vx: 430, vy: 0, kind: 'shockwave', color: '#ff8a3d', dmg: b.dmg * 0.85, friendly: false, life: 1.7, element: 'fogo' });
        GAME.bossSummon('goblin', 2);
        break;
      case 'viuva':
        for (i = -2; i <= 2; i++) {
          a = Math.atan2(G.cy(p) - cy, G.cx(p) - cx) + i * 0.18;
          shot(a, 310, 'web', '#d8d2e8', b.dmg * 0.7, 18, 18, 'agua');
        }
        GAME.bossSummon('spider', 2);
        break;
      case 'malakar':
        for (i = 0; i < 6; i++) {
          a = Math.atan2(G.cy(p) - cy, G.cx(p) - cx) + (i - 2.5) * 0.22;
          shot(a, 330, 'skull', '#8f7bff', b.dmg * 0.75, 18, 18, 'trevas');
        }
        break;
      case 'abismo':
        b.state = 'dash'; b.stateT = 0; b.dashDur = 0.42;
        G.audio.sfx('throw_heavy'); run.shake = 10;
        break;
      case 'devorador':
        G.audio.sfx('fire'); run.shake = 12;
        for (i = 0; i < 10; i++) shot(i / 10 * TAU, 255, 'fire', '#ff3d6e', b.dmg * 0.6, 20, 20, 'fogo');
        GAME.bossSummon('bat', 2);
        break;
      default:
        GAME.bossSummon('bat', 2);
    }
  };

  GAME.bossSummon = function (type, n) {
    var run = GAME.run;
    for (var i = 0; i < n; i++) {
      if (run.enemies.length > 16) break;
      var x = run.player.x + (i % 2 ? 260 : -260);
      var en = GAME.addEnemy(type, G.clamp(x, 60, run.stage.width - 100));
      if (en) {
        en.active = true;
        GAME.burst(G.cx(en), G.cy(en), 12, '#8f7bff', { up: 20 });
      }
      run.totalKills++;
    }
  };

  /* ---------------- projéteis ---------------- */
  GAME.updateProjectiles = function (dt) {
    var run = GAME.run, p = run.player;
    for (var i = 0; i < PROJS.length; i++) {
      var pr = PROJS[i];
      if (!pr.active) continue;
      pr.life -= dt;
      if (pr.gravity) pr.vy += pr.gravity * dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.rot += pr.rotSpeed * dt;

      if (pr.friendly && pr.trailT !== undefined) {
        pr.trailT -= dt;
        if (pr.trailT <= 0) {
          pr.trailT = 0.035;
          GAME.particle(pr.x + pr.w / 2, pr.y + pr.h / 2, G.rnd(-20, 20), G.rnd(-20, 20), 0.24, pr.color, 2.5, 0, false);
        }
      }

      var gone = pr.life <= 0 || pr.x < -120 || pr.x > run.stage.width + 120 || pr.y > H + 160 || pr.y < -260;
      var hitWorld = false;
      if (!gone) {
        for (var b = 0; b < run.blockers.length; b++) {
          var bl = run.blockers[b];
          if (blocked(bl)) continue;
          if (!G.aabb(pr, bl)) continue;
          hitWorld = true;
          break;
        }
      }

      /* destruíveis e segredos antes dos inimigos */
      if (!gone && !hitWorld) {
        for (var k = 0; k < run.breakables.length; k++) {
          var br = run.breakables[k];
          if (br.broken || !G.aabb(pr, br)) continue;
          GAME.damageBreakable(br, pr.dmg, { heavy: pr.heavy });
          hitWorld = true;
          break;
        }
        for (var s = 0; s < run.secrets.length; s++) {
          var sc = run.secrets[s];
          if (sc.broken || !G.aabb(pr, sc)) continue;
          GAME.damageSecret(sc, pr.dmg);
          hitWorld = true;
          break;
        }
      }

      if (!gone && !hitWorld) {
        if (pr.friendly) {
          var list = run.enemies;
          for (var e = 0; e < list.length; e++) {
            var en = list[e];
            if (en.dead || !G.aabb(pr, en)) continue;
            if (pr.aoe) GAME.explode(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.aoe, pr.dmg, { color: pr.color, element: pr.element, friendly: true });
            else GAME.hitEnemy(en, pr.dmg, { crit: pr.crit, element: pr.element, color: pr.color, knock: pr.heavy ? 220 : 90 });
            gone = true;
            break;
          }
          if (!gone && run.boss && !run.boss.dead && G.aabb(pr, run.boss)) {
            if (pr.aoe) GAME.explode(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.aoe, pr.dmg, { color: pr.color, element: pr.element, friendly: true });
            else GAME.hitEnemy(run.boss, pr.dmg, { crit: pr.crit, element: pr.element, color: pr.color, knock: pr.heavy ? 120 : 40 });
            gone = true;
          }
        } else if (!p.dead && G.aabb(pr, p)) {
          GAME.hitPlayer(pr.dmg, pr.x, p);
          gone = true;
        } else if (run.player2 && !run.player2.dead && G.aabb(pr, run.player2)) {
          GAME.hitPlayer(pr.dmg, pr.x, run.player2);
          gone = true;
        }
      }

      if (hitWorld) {
        if (pr.aoe) GAME.explode(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.aoe, pr.dmg, { color: pr.color, element: pr.element, friendly: pr.friendly });
        else {
          GAME.burst(pr.x + pr.w / 2, pr.y + pr.h / 2, 5, pr.color, { min: 30, max: 120, life: 0.3 });
          if (pr.heavy) {
            G.audio.sfx('hit');
            for (var q = 0; q < run.breakables.length; q++) {
              var bb = run.breakables[q];
              if (!bb.broken && Math.abs(G.cx(bb) - pr.x) < 60) GAME.damageBreakable(bb, pr.dmg, { heavy: true });
            }
          } else G.audio.sfx('hit');
        }
        gone = true;
      }

      if (gone) {
        if (pr.aoe && pr.friendly && pr.life > 0 && !hitWorld) {
          GAME.explode(pr.x + pr.w / 2, pr.y + pr.h / 2, pr.aoe, pr.dmg, { color: pr.color, element: pr.element, friendly: true });
        }
        pr.active = false;
      }
    }
  };

  /* ---------------- itens no chão ---------------- */
  GAME.updatePickups = function (dt) {
    var run = GAME.run, p = run.player;
    for (var i = 0; i < PICKS.length; i++) {
      var it = PICKS[i];
      if (!it.active) continue;
      it.life -= dt;

      if (it.kind !== 'weapon' && it.kind !== 'armor' && it.kind !== 'ring') {
        var d = Math.hypot(G.cx(it) - G.cx(p), G.cy(it) - G.cy(p));
        if (d < 100 && !p.dead) {
          it.magnet = true;
          it.x = G.approach(it.x, G.cx(p) - it.w / 2, 480 * dt);
          it.y = G.approach(it.y, G.cy(p) - it.h / 2, 480 * dt);
        }
      }

      if (!it.magnet) {
        it.vy += 1500 * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        var floor = floorAt(run.stage, G.cx(it));
        var gy = floor === null ? GROUND : floor;
        if (it.y + it.h > gy) {
          it.y = gy - it.h;
          it.vy *= -0.3;
          if (Math.abs(it.vy) < 70) it.vy = 0;
        }
        it.vx *= Math.pow(0.12, dt);
      }

      for (var q = 0; q < run.pits.length; q++) {
        if (insidePit(it, run.pits[q], run)) it.life = Math.min(it.life, 0.1);
      }

      if (it.life <= 0) { it.active = false; continue; }
      if (!p.dead && G.aabb(p, it)) {
        GAME.collect(it);
        it.active = false;
      }
    }
  };

  GAME.collect = function (it) {
    var run = GAME.run, p = run.player;
    if (it.kind === 'coin') {
      p.gold += it.value; run.goldRun += it.value;
      GAME.float(G.cx(p), p.y - 4, '+' + it.value, '#ffd75e', 14);
      G.audio.sfx('coin');
    } else if (it.kind === 'potion') {
      p.potions++;
      GAME.float(G.cx(p), p.y - 4, G.i18n.t('potion_1'), '#ff6a8a', 15);
      G.audio.sfx('coin');
    } else if (it.kind === 'mana') {
      p.manaPotions++;
      GAME.float(G.cx(p), p.y - 4, '+1 MANA', '#5fa8ff', 15);
      G.audio.sfx('coin');
    } else if (it.kind === 'weapon') {
      var w = G.WEAPONS[it.equipId];
      if (!w) return;
      if (p.bagWeapons.indexOf(it.equipId) < 0) p.bagWeapons.push(it.equipId);
      GAME.float(G.cx(p), p.y - 18, w.name, (G.RARITY[w.rarity] || {}).color || '#fff', 16);
      GAME.toast('NA MOCHILA: ' + w.name + ' — equipe em I', 2.4);
      G.audio.sfx('chest');
      GAME.saveProgress();
    } else if (it.kind === 'armor') {
      var ar = G.ARMORS[it.equipId];
      if (!ar) return;
      if (p.bagArmors.indexOf(it.equipId) < 0) p.bagArmors.push(it.equipId);
      GAME.float(G.cx(p), p.y - 18, ar.name, (G.RARITY[ar.rarity] || {}).color || '#fff', 16);
      GAME.toast('NA MOCHILA: ' + ar.name + ' — equipe em I', 2.4);
      G.audio.sfx('chest');
      GAME.saveProgress();
    } else if (it.kind === 'ring') {
      var rg = G.RINGS[it.equipId];
      if (!rg) return;
      if (p.bagRings.indexOf(it.equipId) < 0) p.bagRings.push(it.equipId);
      GAME.float(G.cx(p), p.y - 18, rg.name, (G.RARITY[rg.rarity] || {}).color || '#fff', 16);
      GAME.toast('NA MOCHILA: ' + rg.name + ' — equipe em I', 2.4);
      G.audio.sfx('chest');
      GAME.saveProgress();
    }
  };

  /* ---------------- portal / estrelas ---------------- */
  GAME.touchPortal = function (dt) {
    var run = GAME.run, p = run.player;
    for (var i = 0; i < run.portals.length; i++) {
      var po = run.portals[i];
      if (!po.active || !G.aabb(p, po)) { po.t = 0; continue; }
      po.t = (po.t || 0) + dt;
      if (po.t > 1.0 && !run.results) GAME.finishStage();
    }
  };

  GAME.starRating = function (run) {
    var killRatio = run.totalKills ? run.kills / run.totalKills : 1;
    var crit = [
      killRatio >= 0.8,
      run.totalSecrets === 0 ? true : run.secretsFound >= run.totalSecrets,
      run.noDamage
    ];
    var n = crit.filter(Boolean).length;
    var stars = n >= 3 ? 3 : (n >= 2 ? 2 : 1);
    return {
      stars: stars, kills: run.kills, totalKills: run.totalKills,
      secrets: run.secretsFound, totalSecrets: run.totalSecrets,
      noDamage: run.noDamage, stageId: run.stage.id, stageName: run.stage.name
    };
  };

  GAME.finishStage = function () {
    var run = GAME.run;
    if (run.results) return;
    var res = GAME.starRating(run);
    res.reward = G.STAR_REWARD[res.stars] || 60;
    run.player.gold += res.reward;
    run.results = res;
    run.starsMap[run.stage.id] = Math.max(run.starsMap[run.stage.id] || 0, res.stars);
    run.unlocked = G.clamp(Math.max(run.unlocked, run.stage.id + 1), 1, G.STAGES.length);
    GAME.saveProgressAt(run.stageIndex + 1, res.stars);
    G.audio.sfx(res.stars === 3 ? 'levelup' : 'chest');
  };

  GAME.travel = function (index) {
    var run = GAME.run;
    if (!run) return false;
    if (index < 0 || index >= G.STAGES.length) return false;
    if (index > run.unlocked - 1) return false;
    var p = run.player;
    p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.3));
    GAME.loadStage(index, true);
    GAME.saveProgress();
    return true;
  };

  GAME.nextStage = function () {
    var run = GAME.run;
    var next = run.stageIndex + 1;
    if (next >= G.STAGES.length) {
      run.won = true;
      run.results = null;
      G.audio.stopMusic();
      G.audio.sfx('levelup');
      return;
    }
    var p = run.player;
    p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.5));
    p.mp = p.maxMp;
    GAME.loadStage(next, true);
    GAME.saveProgressAt(next);
    run.shopOpen = true;
  };

  GAME.killBoss = function () {
    var run = GAME.run, b = run.boss;
    if (!b) return;
    b.dead = true;
    run.boss = null;
    run.bossBar = 0;
    run.kills++;
    run.unlocked = G.clamp(Math.max(run.unlocked, run.stage.id + 1), 1, G.STAGES.length);
    if (run.bossGate) run.bossGate.active = false;
    GAME.burst(b.x + b.w / 2, b.y + b.h / 2, 60, '#ffd75e', { min: 80, max: 460, up: 80, life: 1.4 });
    run.shake = 16;
    GAME.toast('CHEFE DERROTADO!', 2.4);
    GAME.dropWeapon(b.x + b.w / 2, GROUND - 40);
    GAME.dropCoins(b.x + b.w / 2, GROUND - 40, 60);
    run.portals.push({ x: run.stage.width - 160, y: GROUND - 122, w: 82, h: 122, color: '#8f7bff', t: 0, active: true });
    GAME.gainXp(b.xp || 400);
    G.audio.music('explore');
    GAME.saveProgressAt(run.stageIndex + 1, 3);
  };

  GAME.interact = function () {
    var run = GAME.run, p = run.player;
    if (!run) return false;
    for (var i = 0; i < run.portals.length; i++) {
      if (run.portals[i].active && G.aabb(p, run.portals[i])) {
        if (!run.results) GAME.finishStage();
        return true;
      }
    }
    return false;
  };

  /* ---------------- portão do chefe ---------------- */
  GAME.updateBossGate = function () {
    var run = GAME.run;
    if (!run.stage.isBoss || run.bossSpawned) return;
    var p = run.player;
    if ((p && p.x + p.w > run.stage.bossArenaX + 10) || (run.player2 && run.player2.x + run.player2.w > run.stage.bossArenaX + 10)) GAME.spawnBoss();
  };

  /* ---------------- câmera / loop ---------------- */
  GAME.updateCamera = function (dt) {
    var run = GAME.run, p = run.player;
    var p2 = run.player2 || run.remotePlayer;
    var focusX = p ? G.cx(p) : 0;
    var solo = !p2 || p2.dead || (p && p.dead);
    if (!solo) {
      // co-op: a câmera fica no ponto médio, então os dois aparecem sempre.
      focusX = (G.cx(p) + G.cx(p2)) * 0.5;
    } else if (p && p.dead && p2) {
      focusX = G.cx(p2);
    }
    var lead = solo && p ? p.facing * 50 : 0;
    var target = G.clamp(focusX - VW * 0.5 + lead, 0, Math.max(0, run.stage.width - VW));
    run.camX = G.lerp(run.camX, target, Math.min(1, dt * 6));
    run.shake = Math.max(0, run.shake - 55 * dt);
  };

  /* mantém os dois jogadores no mesmo trecho: quem fica para trás é puxado
     suavemente pelo companheiro (evita um sair da tela e "sumir"). */
  GAME.tetherPlayers = function (dt) {
    var run = GAME.run, a = run.player, b = run.player2;
    if (!a || !b || a.dead || b.dead) return;
    var limit = VW * 0.74;
    var dx = G.cx(b) - G.cx(a);
    if (Math.abs(dx) <= limit) return;
    var pull = Math.min(Math.abs(dx) - limit, 170 * dt) * G.sign(dx);
    var trailing = dx > 0 ? a : b;
    trailing.x += pull;
    if (trailing.vx !== undefined && trailing.vx * G.sign(dx) < 0) trailing.vx = 0;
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

    /* sincroniza input remoto (host) */
    if (run.mp && run.mpRole === 'host') {
      if (!run.remoteInput) run.remoteInput = (G.net.remoteInput || makeRemoteInputMP());
      if (G.net.remoteInput) {
        run.remoteInput.down = G.net.remoteInput.down || {};
        run.remoteInput.justDown = G.net.remoteInput.justDown || {};
        run.remoteInput.virtual = G.net.remoteInput.virtual || {};
      }
    }

    /* ---- modo guest: aplica snapshot do host, envia input ---- */
    if (run.mp && run.mpRole === 'guest') {
      // envia input
      var inp = { left: G.input.isDown('left'), right: G.input.isDown('right'), up: G.input.isDown('up'), down: G.input.isDown('down'),
        jump: G.input.isDown('jump'), attack: G.input.isDown('attack'), skill: G.input.isDown('skill'), dash: G.input.isDown('dash'),
        item1: G.input.isDown('item1'), item2: G.input.isDown('item2') };
      var jd = {};
      // justDown tracking via a simple diff is hard; send pressed flags separately by checking G.input.justDown
      for (var a in G.input.justDown) jd[a] = true;
      G.net.send({ type: 'input', down: inp, justDown: jd, virtual: {} });
      // aplica snapshot pendente
      if (run.snapshotPending) {
        GAME.applySnapshot(run.snapshotPending);
        run.snapshotPending = null;
      }
      GAME.updateEffects(dt);
      return;
    }

    GAME.updateCombo(dt);
    GAME.updatePlayer(dt, run.player, G.input);
    if (run.player2) {
      // aplica input remoto
      if (!run.remoteInput) run.remoteInput = makeRemoteInputMP();
      // updatePlayer consome justDown; limpar depois
      GAME.updatePlayer(dt, run.player2, run.remoteInput);
      run.remoteInput.justDown = {};
      GAME.tetherPlayers(dt);
    }
    GAME.updateBossGate();

    for (var i = 0; i < run.enemies.length; i++) GAME.updateEnemy(run.enemies[i], dt);
    for (var e = run.enemies.length - 1; e >= 0; e--) {
      if (run.enemies[e].dead && run.enemies[e].deadT > 0.55) run.enemies.splice(e, 1);
    }

    var b = run.boss;
    if (b) {
      if (b.dead && b.deadT > 0.9) GAME.killBoss();
      else GAME.updateBoss(dt);
    }

    GAME.updateProjectiles(dt);
    GAME.updatePickups(dt);
    GAME.updateEffects(dt);
    GAME.updateCamera(dt);

    /* clima musical: combate quando há inimigos perto */
    var engaged = false;
    for (var k = 0; k < run.enemies.length; k++) {
      var en = run.enemies[k];
      if (!en.dead && en.active && Math.abs(G.cx(en) - G.cx(run.player)) < 620) { engaged = true; break; }
    }
    G.audio.combat(engaged);

    if (run.player.dead && run.player.deadT > 1.6) run.over = true;

    /* snapshot para guest */
    if (run.mp && run.mpRole === 'host') {
      run._snapT -= dt;
      if (run._snapT <= 0) {
        run._snapT = 1 / 15;
        G.net.send({ type: 'snap', snap: GAME.buildSnapshot() });
      }
    }
  };

  /* segredo: ← ← → → ativa a habilidade da classe (como no original) */
  GAME.updateCombo = function (dt) {
    var run = GAME.run, p = run && run.player;
    if (!p || p.dead) return;
    if (!run._combo) run._combo = [];
    run._comboT = (run._comboT || 0) - dt;
    if (run._comboT <= 0) run._combo.length = 0;
    var add = null;
    if (G.input.pressed('left')) add = 'L';
    else if (G.input.pressed('right')) add = 'R';
    else if (G.input.pressed('up')) add = 'U';
    else if (G.input.pressed('down')) add = 'D';
    if (add) {
      run._combo.push(add);
      if (run._combo.length > 4) run._combo.shift();
      run._comboT = 1.6;
    }
    if (run._combo.join('') === 'LLRR') {
      run._combo.length = 0;
      run._comboT = 0;
      G.input.justDown.skill = true;
      GAME.toast('COMBO ARCANO!', 0.9);
    }
  };

  GAME.updateEffects = function (dt) {
    var i;
    for (i = 0; i < PARTS.length; i++) {
      var p = PARTS[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      if (!p.ring) { p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    }
    for (i = 0; i < FLOATS.length; i++) {
      var f = FLOATS[i];
      if (!f.active) continue;
      f.life -= dt;
      f.y += f.vy * dt;
      f.vy *= Math.pow(0.2, dt);
      if (f.life <= 0) f.active = false;
    }
  };

  /* ---------------- snapshot multiplayer ---------------- */
  GAME.buildSnapshot = function () {
    var run = GAME.run;
    function pp(p) {
      if (!p) return null;
      return {
        x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing,
        anim: p.anim, animT: p.animT, hp: p.hp, maxHp: p.maxHp, mp: p.mp, maxMp: p.maxMp,
        level: p.level, gold: p.gold, kills: p.kills, charge: p.charge, dead: p.dead, deadT: p.deadT,
        cls: p.cls, iframe: p.iframe
      };
    }
    var en = [];
    for (var i = 0; i < run.enemies.length; i++) {
      var e = run.enemies[i];
      en.push({ type: e.type, x: e.x, y: e.y, hp: e.hp, maxHp: e.maxHp, anim: e.anim, animT: e.animT, facing: e.facing, dead: e.dead, deadT: e.deadT, hitFlash: e.hitFlash });
    }
    var pr = [];
    for (var j = 0; j < PROJS.length; j++) {
      var p = PROJS[j];
      if (!p.active) continue;
      pr.push({ x: p.x, y: p.y, vx: p.vx, vy: p.vy, w: p.w, h: p.h, rot: p.rot, color: p.color, kind: p.kind, style: p.style, scale: p.scale, friendly: p.friendly, life: p.life });
    }
    return {
      stageIndex: run.stageIndex, camX: run.camX, shake: run.shake, time: run.time,
      p1: pp(run.player), p2: pp(run.player2),
      enemies: en, projs: pr,
      boss: run.boss ? { x: run.boss.x, y: run.boss.y, hp: run.boss.hp, maxHp: run.boss.maxHp, animT: run.boss.animT, facing: run.boss.facing, dead: run.boss.dead, deadT: run.boss.deadT } : null,
      toast: run.toast, toastT: run.toastT,
      over: run.over, won: run.won, results: run.results
    };
  };

  GAME.applySnapshot = function (snap) {
    var run = GAME.run;
    if (!snap) return;
    if (snap.stageIndex !== run.stageIndex) {
      // carrega fase sem resetar o player local (guest) de forma destrutiva
      GAME.loadStage(snap.stageIndex, true);
    }
    run.camX = snap.camX; run.shake = snap.shake; run.time = snap.time;
    run.toast = snap.toast; run.toastT = snap.toastT;
    if (snap.over) run.over = true;
    if (snap.won) run.won = true;
    if (snap.results) run.results = snap.results;
    // p2 (guest's own player) comes from snap.p2
    if (snap.p2 && run.player) {
      var p = run.player;
      p.x = snap.p2.x; p.y = snap.p2.y; p.vx = snap.p2.vx; p.vy = snap.p2.vy;
      p.facing = snap.p2.facing; p.anim = snap.p2.anim; p.animT = snap.p2.animT;
      p.hp = snap.p2.hp; p.maxHp = snap.p2.maxHp; p.mp = snap.p2.mp; p.maxMp = snap.p2.maxMp;
      p.level = snap.p2.level; p.gold = snap.p2.gold; p.kills = snap.p2.kills;
      p.charge = snap.p2.charge; p.dead = snap.p2.dead; p.deadT = snap.p2.deadT;
    }
    // remotePlayer (host) from snap.p1
    if (!run.remotePlayer) run.remotePlayer = { kind: 'player', x: 0, y: 0, w: 34, h: 62, facing: 1, anim: 'idle', animT: 0, charge: 0, weapon: { color: '#ffe9a8' }, stats: { synergy: false }, dead: false, cls: 'guerreiro', weaponId: 'espada_ferro', armorId: 'armadura_aprendiz', ringId: null };
    var rp = run.remotePlayer;
    if (snap.p1) {
      rp.x = snap.p1.x; rp.y = snap.p1.y; rp.vx = snap.p1.vx; rp.vy = snap.p1.vy;
      rp.facing = snap.p1.facing; rp.anim = snap.p1.anim; rp.animT = snap.p1.animT;
      rp.hp = snap.p1.hp; rp.maxHp = snap.p1.maxHp; rp.mp = snap.p1.mp; rp.maxMp = snap.p1.maxMp;
      rp.level = snap.p1.level; rp.charge = snap.p1.charge; rp.dead = snap.p1.dead;
      if (snap.p1.cls) { rp.cls = snap.p1.cls; var c = G.CLASSES[rp.cls] || G.CLASSES.guerreiro; rp.weaponId = c.weapon; rp.armorId = c.armor; rp.weapon = G.WEAPONS[rp.weaponId]; }
      if (!rp.weapon) rp.weapon = { color: '#ffe9a8' };
      if (!rp.stats) rp.stats = { synergy: false };
      if (rp.stats.synergy === undefined) rp.stats.synergy = false;
    }
    // boss
    if (snap.boss) {
      if (!run.boss) run.boss = { kind: 'boss', type: (run.stage.boss || 'gorgar'), art: (run.stage.boss || 'gorgar'), name: '', x: snap.boss.x, y: snap.boss.y, w: 60, h: 90, facing: snap.boss.facing, hp: snap.boss.hp, maxHp: snap.boss.maxHp, anim: 'idle', animT: snap.boss.animT, dead: snap.boss.dead, deadT: snap.boss.deadT, hitFlash: 0 };
      else { run.boss.x = snap.boss.x; run.boss.y = snap.boss.y; run.boss.hp = snap.boss.hp; run.boss.maxHp = snap.boss.maxHp; run.boss.animT = snap.boss.animT; run.boss.facing = snap.boss.facing; run.boss.dead = snap.boss.dead; run.boss.deadT = snap.boss.deadT; }
      run.bossBar = (run.boss.maxHp > 0) ? (run.boss.hp / run.boss.maxHp) : 0;
    } else if (run.boss && run.boss.dead) {
      // keep
    }
    // enemies
    run.enemies = run.enemies || [];
    // rebuild enemies array to match snapshot count
    // simple: update existing by index, append if needed
    for (var i = 0; i < snap.enemies.length; i++) {
      var se = snap.enemies[i];
      var en = run.enemies[i];
      if (!en) {
        en = { kind: 'enemy', type: se.type, art: se.type, name: se.type, x: se.x, y: se.y, w: 32, h: 32, facing: se.facing, anim: se.anim, animT: se.animT, hp: se.hp, maxHp: se.maxHp, dead: se.dead, deadT: se.deadT, hitFlash: se.hitFlash, active: true };
        run.enemies.push(en);
      } else {
        en.type = se.type; en.x = se.x; en.y = se.y; en.hp = se.hp; en.maxHp = se.maxHp;
        en.anim = se.anim; en.animT = se.animT; en.facing = se.facing;
        en.dead = se.dead; en.deadT = se.deadT; en.hitFlash = se.hitFlash;
      }
    }
    while (run.enemies.length > snap.enemies.length) run.enemies.pop();
    // projectiles: reset pool and recreate active
    for (var k = 0; k < PROJS.length; k++) PROJS[k].active = false;
    for (var q = 0; q < snap.projs.length; q++) {
      var sp = snap.projs[q];
      var pr = takeFrom(PROJS, sq);
      if (!pr) break;
      pr.active = true; pr.x = sp.x; pr.y = sp.y; pr.vx = sp.vx; pr.vy = sp.vy;
      pr.w = sp.w; pr.h = sp.h; pr.rot = sp.rot; pr.color = sp.color;
      pr.kind = sp.kind; pr.style = sp.style; pr.scale = sp.scale;
      pr.friendly = sp.friendly; pr.life = sp.life; pr.maxLife = sp.life;
    }
  };

  /* ============================================================
     DESENHO
  ============================================================ */
  function drawTorch(ctx, x, gy, seed, t) {
    var y = gy - 150;
    var flick = 1 + Math.sin(t * 9 + seed) * 0.18;
    A.glow(ctx, x, y, 48 * flick, '#ffb347', 0.32);
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, gy - 96); ctx.lineTo(x, y + 10); ctx.stroke();
    ctx.fillStyle = '#ff8a3d'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 22 * flick);
    ctx.quadraticCurveTo(x + 11 * flick, y, x, y + 10);
    ctx.quadraticCurveTo(x - 11 * flick, y, x, y - 22 * flick);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.ellipse(x, y + 2, 3.5, 6.5, 0, 0, TAU); ctx.fill();
  }

  function drawLadder(ctx, l) {
    ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(l.x + 3, l.y); ctx.lineTo(l.x + 3, l.y + l.h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(l.x + l.w - 3, l.y); ctx.lineTo(l.x + l.w - 3, l.y + l.h); ctx.stroke();
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 3;
    for (var y = l.y + 12; y < l.y + l.h; y += 24) {
      ctx.beginPath(); ctx.moveTo(l.x + 2, y); ctx.lineTo(l.x + l.w - 2, y); ctx.stroke();
    }
  }

  function drawPit(ctx, pit, t) {
    ctx.fillStyle = '#05040a';
    ctx.fillRect(pit.x, pit.y, pit.w, H - pit.y + 120);
    var c = pit.type === 'lava' ? '#ff7a3d' : (pit.type === 'frost' ? '#7fd0ff' : (pit.type === 'poison' ? '#7fd86a' : (pit.type === 'dark' ? '#c06bff' : '#cfd6e8')));
    if (pit.type === 'spikes') {
      ctx.fillStyle = '#9a96a8'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.5;
      for (var x = pit.x + 4; x < pit.x + pit.w - 4; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, pit.y + 18); ctx.lineTo(x + 8, pit.y); ctx.lineTo(x + 16, pit.y + 18);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    } else {
      var pulse = 0.5 + Math.sin(t * 3 + pit.x) * 0.2;
      A.glow(ctx, pit.x + pit.w / 2, pit.y + 6, pit.w * 0.9, c, 0.35);
      ctx.fillStyle = c;
      ctx.globalAlpha = 0.55 + pulse * 0.25;
      ctx.beginPath();
      ctx.moveTo(pit.x, pit.y + 10);
      for (var xx = pit.x; xx <= pit.x + pit.w; xx += 14) {
        ctx.lineTo(xx, pit.y + 6 + Math.sin(t * 4 + xx * 0.1) * 5);
      }
      ctx.lineTo(pit.x + pit.w, pit.y + 26);
      ctx.lineTo(pit.x, pit.y + 26);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawDoor(ctx, d, t) {
    if (d.open) {
      ctx.strokeStyle = A.rgba('#e8c46a', 0.5); ctx.lineWidth = 4;
      ctx.strokeRect(d.x, d.y, d.w, d.h);
      A.glow(ctx, d.x + d.w / 2, d.y + d.h / 2, 70, '#ffd75e', 0.18);
      return;
    }
    ctx.fillStyle = '#4a3324'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
    ctx.fillRect(d.x, d.y, d.w, d.h); ctx.strokeRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = '#5f4030';
    for (var y = d.y + 14; y < d.y + d.h; y += 26) ctx.fillRect(d.x + 4, y, d.w - 8, 3);
    ctx.fillStyle = '#e8c46a';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + d.h * 0.55, 4.5, 0, TAU); ctx.fill();
    ctx.fillRect(d.x + d.w / 2 - 1.5, d.y + d.h * 0.55, 3, 10);
  }

  function drawSecret(ctx, s) {
    if (s.broken) return;
    ctx.fillStyle = '#39323f'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
    ctx.fillRect(s.x, s.y, s.w, s.h); ctx.strokeRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1.5;
    for (var y = s.y + 20; y < s.y + s.h; y += 30) {
      ctx.beginPath(); ctx.moveTo(s.x, y); ctx.lineTo(s.x + s.w, y + 6); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(216,208,255,.18)';
    ctx.fillRect(s.x + 10, s.y + s.h * 0.42, s.w - 20, 2);
  }

  function drawBreakable(ctx, b) {
    if (b.broken) return;
    if (b.type === 'barrel') {
      ctx.fillStyle = '#6b4a30'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
      A.rr(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(b.x + 2, b.y + 12); ctx.lineTo(b.x + b.w - 2, b.y + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x + 2, b.y + b.h - 12); ctx.lineTo(b.x + b.w - 2, b.y + b.h - 12); ctx.stroke();
      return;
    }
    var strong = b.type === 'reinforced';
    ctx.fillStyle = strong ? '#5a5245' : '#8a6438';
    ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
    ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = strong ? '#9a8f7c' : '#5a4030'; ctx.lineWidth = strong ? 4 : 3;
    ctx.strokeRect(b.x + 5, b.y + 5, b.w - 10, b.h - 10);
    ctx.beginPath(); ctx.moveTo(b.x + 6, b.y + b.h - 6); ctx.lineTo(b.x + b.w - 6, b.y + 6); ctx.stroke();
    if (strong) {
      ctx.fillStyle = '#cfc7b2';
      ctx.fillRect(b.x + 4, b.y + 4, 4, b.h - 8);
      ctx.fillRect(b.x + b.w - 8, b.y + 4, 4, b.h - 8);
    }
  }

  function drawKeyItem(ctx, k, t) {
    if (k.taken) return;
    var bob = Math.sin(t * 3 + k.x) * 3;
    A.glow(ctx, k.x + 12, k.y + 12 + bob, 30, '#ffd75e', 0.5);
    ctx.save();
    ctx.translate(k.x + 12, k.y + 12 + bob);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#ffd75e'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -6, 6, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillRect(-2, -2, 4, 18);
    ctx.fillRect(-2, 10, 8, 3);
    ctx.fillRect(-2, 15, 6, 3);
    ctx.restore();
  }

  function drawGate(ctx, g, t) {
    if (!g || !g.active) return;
    var pulse = 0.32 + Math.sin(t * 8) * 0.08;
    for (var i = 0; i < 3; i++) {
      ctx.fillStyle = A.rgba('#8f7bff', pulse * (1 - i * 0.22));
      ctx.fillRect(g.x + i * 7, g.y, g.w - i * 14, g.h);
    }
    ctx.strokeStyle = A.rgba('#e8e2d0', 0.5); ctx.lineWidth = 2;
    for (var k = 0; k < 4; k++) {
      var oy = (t * 90 + k * 80) % g.h;
      ctx.beginPath();
      ctx.moveTo(g.x + 2, g.y + oy);
      ctx.lineTo(g.x + g.w - 2, g.y + oy - 14);
      ctx.stroke();
    }
  }

  function drawPickup(ctx, it, t) {
    if (it.kind === 'weapon' || it.kind === 'armor' || it.kind === 'ring') {
      var col = '#ffd75e';
      var def;
      if (it.kind === 'weapon') def = G.WEAPONS[it.equipId];
      else if (it.kind === 'armor') def = G.ARMORS[it.equipId];
      else def = G.RINGS[it.equipId];
      if (!def) return;
      col = (G.RARITY[def.rarity] || {}).color || col;
      var bob = Math.sin(t * 3 + it.x * 0.02) * 3;
      A.glow(ctx, it.x + it.w / 2, it.y + it.h / 2 + bob, 34, col, 0.55);
      ctx.save();
      ctx.translate(it.x + it.w / 2, it.y + it.h / 2 + bob);
      if (it.kind === 'weapon') {
        var ws = S.weaponSprite(it.equipId);
        if (ws) ctx.drawImage(ws.img, -ws.cw / 2, -ws.ch * 0.6, ws.cw, ws.ch);
      } else if (it.kind === 'armor') {
        ctx.fillStyle = col; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -14); ctx.lineTo(12, -8); ctx.lineTo(12, 4);
        ctx.quadraticCurveTo(12, 14, 0, 18);
        ctx.quadraticCurveTo(-12, 14, -12, 4);
        ctx.lineTo(-12, -8);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.fillRect(-2, -8, 4, 20);
      } else {
        ctx.strokeStyle = col; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 2, 9, 0, TAU); ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(0, -10, 4, 0, TAU); ctx.fill();
      }
      ctx.restore();
      return;
    }
    PICK_VIEW.x = it.x; PICK_VIEW.y = it.y; PICK_VIEW.w = it.w; PICK_VIEW.h = it.h;
    PICK_VIEW.kind = it.kind === 'coin' ? 'coin' : (it.kind === 'potion' ? 'hp' : 'mp');
    PICK_VIEW.value = it.value;
    A.pickup(ctx, PICK_VIEW, t);
  }

  GAME.drawParticles = function (ctx) {
    var i;
    for (i = 0; i < PARTS.length; i++) {
      var p = PARTS[i];
      if (!p.active) continue;
      var a = G.clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = a;
      if (p.ring) {
        ctx.strokeStyle = p.color; ctx.lineWidth = 3 * a + 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - a) + 8, 0, TAU); ctx.stroke();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  };

  GAME.drawFloaters = function (ctx) {
    ctx.textAlign = 'center';
    for (var i = 0; i < FLOATS.length; i++) {
      var f = FLOATS[i];
      if (!f.active) continue;
      var a = G.clamp(f.life / f.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.font = '700 ' + f.size + 'px "Trebuchet MS", system-ui, sans-serif';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,6,15,.85)';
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
    var stage = run.stage, t = run.time;
    G.time = t;
    var sh = (G.settings.data.shake === false) ? 0 : (run.shake || 0);

    ctx.save();
    if (sh > 0.3) ctx.translate(G.rnd(-sh, sh) * 0.45, G.rnd(-sh, sh) * 0.45);

    var bg = S.background(stage);
    ctx.drawImage(bg.sky, 0, 0);
    var off = -((run.camX * 0.14) % 1800);
    var hy = Math.round(H * 0.42);
    ctx.drawImage(bg.horizon, off, hy);
    ctx.drawImage(bg.horizon, off + 1800, hy);

    ctx.save();
    ctx.scale(ZOOM, ZOOM);
    var camY = stage.groundY - (H - 78) / ZOOM;
    ctx.translate(-Math.round(run.camX), -Math.round(camY));

    var tiles = S.tiles(stage);
    var i, s;

    /* chão e plataformas */
    for (i = 0; i < run.solids.length; i++) {
      s = run.solids[i];
      if (s.tag !== 'ground') continue;
      ctx.save();
      ctx.beginPath(); ctx.rect(s.x, s.y, s.w, s.h); ctx.clip();
      for (var gx = s.x; gx < s.x + s.w; gx += tiles.groundW) {
        ctx.drawImage(tiles.ground, gx, s.y);
      }
      ctx.restore();
    }
    for (i = 0; i < run.solids.length; i++) {
      s = run.solids[i];
      if (!s.oneWay) continue;
      for (var lx = s.x; lx < s.x + s.w; lx += tiles.ledgeW) {
        ctx.drawImage(tiles.ledge, lx, s.y);
      }
    }

    for (i = 0; i < run.pits.length; i++) drawPit(ctx, run.pits[i], t);
    for (i = 0; i < run.ladders.length; i++) drawLadder(ctx, run.ladders[i]);

    for (i = 0; i < run.props.length; i++) {
      A.prop(ctx, run.props[i].x, stage.groundY, run.props[i].type, run.props[i].seed);
    }
    for (i = 0; i < run.torches.length; i++) drawTorch(ctx, run.torches[i].x, stage.groundY, run.torches[i].seed, t);

    for (i = 0; i < run.doors.length; i++) drawDoor(ctx, run.doors[i], t);
    for (i = 0; i < run.secrets.length; i++) drawSecret(ctx, run.secrets[i]);
    for (i = 0; i < run.breakables.length; i++) drawBreakable(ctx, run.breakables[i]);
    for (i = 0; i < run.chests.length; i++) A.chest(ctx, run.chests[i], t);
    for (i = 0; i < run.keys.length; i++) drawKeyItem(ctx, run.keys[i], t);
    if (run.bossGate) drawGate(ctx, run.bossGate, t);
    for (i = 0; i < run.portals.length; i++) if (run.portals[i].active) A.portal(ctx, run.portals[i], t);

    for (i = 0; i < PICKS.length; i++) if (PICKS[i].active) drawPickup(ctx, PICKS[i], t);

    /* inimigos */
    for (i = 0; i < run.enemies.length; i++) {
      var en = run.enemies[i];
      var alpha = 1;
      if (en.dead) alpha = Math.max(0, 1 - en.deadT / 0.55);
      if (alpha <= 0) continue;
      ctx.globalAlpha = alpha;
      var sheet = S.enemySheet(en.type);
      S.draw(ctx, sheet, en.anim === 'attack' ? 'attack' : (en.anim === 'move' ? 'move' : 'idle'),
        en.animT, en.x, en.y, en.w, en.h, en.facing, en.hitFlash > 0);
      ctx.globalAlpha = 1;
      if (!en.dead && en.hp < en.maxHp) {
        var bw = Math.min(60, en.w + 10);
        var bx = G.cx(en) - bw / 2, by = en.y - 12;
        ctx.fillStyle = 'rgba(8,6,15,.8)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
        ctx.fillStyle = '#b8323c'; ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = '#7fe08a'; ctx.fillRect(bx, by, bw * G.clamp(en.hp / en.maxHp, 0, 1), 4);
      }
    }

    if (run.boss) {
      var b = run.boss;
      if (!b.dead || b.deadT < 0.9) {
        S.draw(ctx, S.bossSheet(b.type), 'idle', b.animT, b.x, b.y, b.w, b.h, b.facing, b.hitFlash > 0);
      }
    }

    /* jogador */
    var p = run.player;
    if (p.stats && p.stats.synergy && !p.dead) {
      A.glow(ctx, G.cx(p), G.cy(p), 58, G.elementColor(p.stats.synergyEl), 0.35);
    }
    if (p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0) ctx.globalAlpha = 0.6;
    var psheet = S.playerSheet(p);
    S.draw(ctx, psheet, p.anim, p.animT, p.x, p.y, p.w, p.h, p.facing, p.hitFlash > 0);
    ctx.globalAlpha = 1;

    if (p.charge > 0.55 && !p.dead) {
      A.glow(ctx, G.cx(p) + p.facing * 20, p.y + p.h * 0.42, 26, p.weapon.color, 0.55);
    }

    /* segundo jogador (co-op) */
    var p2 = run.player2 || run.remotePlayer;
    if (p2 && !p2.dead) {
      if (p2.stats && p2.stats.synergy) A.glow(ctx, G.cx(p2), G.cy(p2), 58, G.elementColor(p2.stats.synergyEl || 'neutro'), 0.25);
      // sprite simples: usa sheet do p2 se disponível, senão desenha retângulo
      var sheet2 = null;
      try { sheet2 = S.playerSheet(p2); } catch (e) { sheet2 = null; }
      if (sheet2) S.draw(ctx, sheet2, p2.anim || 'idle', p2.animT || 0, p2.x, p2.y, p2.w || 34, p2.h || 62, p2.facing || 1, false);
      else { ctx.fillStyle = '#6ef2b0'; ctx.fillRect(p2.x, p2.y, p2.w || 34, p2.h || 62); }
      // barra de vida
      var bw2 = Math.min(60, (p2.w || 34) + 10);
      var bx2 = G.cx(p2) - bw2 / 2, by2 = p2.y - 12;
      ctx.fillStyle = 'rgba(8,6,15,.8)'; ctx.fillRect(bx2 - 1, by2 - 1, bw2 + 2, 6);
      ctx.fillStyle = '#b8323c'; ctx.fillRect(bx2, by2, bw2, 4);
      ctx.fillStyle = '#7fe08a'; ctx.fillRect(bx2, by2, bw2 * G.clamp((p2.hp || 1) / (p2.maxHp || 1), 0, 1), 4);
    }

    /* projéteis */
    for (i = 0; i < PROJS.length; i++) {
      var pr = PROJS[i];
      if (!pr.active) continue;
      if (pr.kind === 'orb' || pr.kind === 'fire' || pr.kind === 'skull' || pr.kind === 'web' || pr.kind === 'shockwave' || pr.kind === 'ice' || pr.kind === 'shadow') {
        A.proj(ctx, pr, t);
      } else {
        var ws = pr.weaponId ? S.weaponSprite(pr.weaponId) : null;
        ctx.save();
        ctx.translate(pr.x + pr.w / 2, pr.y + pr.h / 2);
        ctx.rotate(pr.rot);
        if (ws) {
          ctx.scale(pr.scale || 1, pr.scale || 1);
          ctx.drawImage(ws.img, -ws.cw / 2, -ws.oy + ws.ch * 0.4);
        } else {
          A.proj(ctx, pr, t);
        }
        ctx.restore();
      }
    }

    GAME.drawParticles(ctx);
    GAME.drawFloaters(ctx);

    ctx.restore();
    ctx.restore();

    /* acabamento cinematográfico (não afeta o HUD) */
    A.vignette(ctx);
  };
})();

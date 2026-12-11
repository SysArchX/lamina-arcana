/* LÂMINA ARCANA — sprites pré-renderizados em canvases offscreen.
   Tudo é desenhado UMA vez no carregamento (ou ao trocar equipamento) e depois
   apenas copiado com drawImage. Nada de gradiente, sombra ou canvas novo por frame. */
(function () {
  'use strict';
  var G = window.G, A = G.art;
  var S = G.sprites = {};
  var TAU = Math.PI * 2;

  function canvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  /* Imagens de personagem (pixel art) embutidas em G.SPRITE_IMGS */
  var IMG_CACHE = {};
  function loadImg(key) {
    if (!G.SPRITE_IMGS || !G.SPRITE_IMGS[key]) return null;
    if (!IMG_CACHE[key]) {
      if (typeof Image === 'undefined') return null;
      var img = new Image();
      img.src = G.SPRITE_IMGS[key];
      IMG_CACHE[key] = img;
    }
    return IMG_CACHE[key];
  }
  function imgReady(key) {
    var img = loadImg(key);
    return !!(img && img.complete && img.naturalWidth > 0);
  }
  function drawImgFit(ctx, img, W, H) {
    var w = img.naturalWidth || img.width || 256;
    var h = img.naturalHeight || img.height || 256;
    var s = Math.min(W / w, H / h);
    if (!(s > 0)) return;
    ctx.drawImage(img, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s);
  }
  // pré-carrega todas as imagens embutidas assim que disponíveis
  if (G.SPRITE_IMGS) {
    for (var _k in G.SPRITE_IMGS) { loadImg(_k); }
  }

  /* ---------------- jogador ---------------- */
  var PLAYER_CW = 190, PLAYER_CH = 180;
  var PLAYER_ANIMS = {
    idle: { fps: 4, times: [0, 0.4, 0.8, 1.2], anim: 'idle' },
    run: { fps: 12, times: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35], anim: 'run' },
    jump: { fps: 1, times: [0], anim: 'jump' },
    fall: { fps: 1, times: [0], anim: 'fall' },
    throw: { fps: 12, times: [0, 0.07, 0.14, 0.21], anim: 'attack', atkDur: 0.3 },
    hurt: { fps: 1, times: [0], anim: 'hurt' },
    dead: { fps: 1, times: [0], anim: 'dead' },
    climb: { fps: 8, times: [0, 0.12, 0.24, 0.36], anim: 'climb' }
  };

  S._playerCache = {};
  S._playerKeys = [];

  S.playerSheet = function (p) {
    var armor = p.armorId || p.armor || 'armadura_aprendiz';
    var wid = p.weaponId || (p.weapon && p.weapon.id) || 'espada_ferro';
    var key = p.cls + '|' + armor + '|' + wid;
    var hit = S._playerCache[key];
    if (hit) return hit;

    var pal = A.playerPalette(p.cls, armor);
    var weapon = G.WEAPONS[wid] || p.weapon || G.WEAPONS.espada_ferro;
    var head = p.cls === 'guerreiro' ? 'helmet' : (p.cls === 'mago' ? 'wizard' : 'hood');
    var sheet = { cw: PLAYER_CW, ch: PLAYER_CH, frames: {}, fps: {} };

    for (var name in PLAYER_ANIMS) {
      var def = PLAYER_ANIMS[name];
      var arr = [];
      for (var i = 0; i < def.times.length; i++) {
        var c = canvas(PLAYER_CW, PLAYER_CH);
        if (imgReady(p.cls)) {
          var gi = c.getContext('2d');
          drawImgFit(gi, loadImg(p.cls), PLAYER_CW, PLAYER_CH);
          arr.push(c);
          continue;
        }
        var g = c.getContext('2d');
        g.save();
        g.translate(PLAYER_CW / 2, PLAYER_CH - 6);
        var fake = {
          kind: 'player', cls: p.cls, cls_pal: pal, pal: pal,
          x: -20, y: -66, w: 40, h: 66, facing: 1, seed: 1,
          anim: def.anim, animT: def.times[i], state: def.anim,
          atkDur: def.atkDur || 0.3, invuln: 0, weapon: weapon,
          headKind: head, armorId: armor
        };
        A.player(g, fake);
        g.restore();
        arr.push(c);
      }
      sheet.frames[name] = arr;
      sheet.fps[name] = def.fps;
    }

    S._playerCache[key] = sheet;
    S._playerKeys.push(key);
    if (S._playerKeys.length > 6) {
      var old = S._playerKeys.shift();
      delete S._playerCache[old];
    }
    return sheet;
  };

  /* ---------------- inimigos ---------------- */
  var ENEMY_CW = 230, ENEMY_CH = 220;
  S._enemyCache = {};

  S.enemySheet = function (type) {
    var cached = S._enemyCache[type];
    if (cached) return cached;
    var def = G.ENEMIES[type] || G.ENEMIES.goblin;
    var sheet = { cw: ENEMY_CW, ch: ENEMY_CH, frames: {}, fps: { idle: 3, move: 10, attack: 8 } };
    var poses = {
      idle: [{ anim: 'idle', t: 0 }, { anim: 'idle', t: 0.7 }],
      move: [{ anim: 'run', t: 0 }, { anim: 'run', t: 0.09 }, { anim: 'run', t: 0.18 }, { anim: 'run', t: 0.27 }],
      attack: [{ anim: 'attack', t: 0.04 }, { anim: 'attack', t: 0.16 }]
    };
    for (var name in poses) {
      var arr = [];
      for (var i = 0; i < poses[name].length; i++) {
        var c = canvas(ENEMY_CW, ENEMY_CH);
        if (imgReady(def.art || type)) {
          var gi = c.getContext('2d');
          drawImgFit(gi, loadImg(def.art || type), ENEMY_CW, ENEMY_CH);
          arr.push(c);
          continue;
        }
        var g = c.getContext('2d');
        g.save();
        g.translate(ENEMY_CW / 2, ENEMY_CH - 6);
        var fake = {
          kind: 'enemy', type: type, art: def.art || type,
          x: -def.w / 2, y: -def.h, w: def.w, h: def.h, facing: 1,
          anim: poses[name][i].anim, animT: poses[name][i].t, state: 'idle',
          atkDur: 0.32, seed: 1.7, hitFlash: 0, slow: 0, pal: null
        };
        A.enemy(g, fake);
        g.restore();
        arr.push(c);
      }
      sheet.frames[name] = arr;
    }
    S._enemyCache[type] = sheet;
    return sheet;
  };

  /* ---------------- chefes ---------------- */
  var BOSS_CW = 500, BOSS_CH = 360;
  S._bossCache = {};

  S.bossSheet = function (id) {
    var cached = S._bossCache[id];
    if (cached) return cached;
    var def = G.BOSSES[id] || G.BOSSES.gorgar;
    var sheet = { cw: BOSS_CW, ch: BOSS_CH, frames: { idle: [] }, fps: { idle: 8 } };
    var oldTime = G.time;
    for (var i = 0; i < 8; i++) {
      var t = i * 0.14;
      G.time = t;
      var c = canvas(BOSS_CW, BOSS_CH);
      if (imgReady(def.art || id)) {
        var gi = c.getContext('2d');
        drawImgFit(gi, loadImg(def.art || id), BOSS_CW, BOSS_CH);
        sheet.frames.idle.push(c);
        continue;
      }
      var g = c.getContext('2d');
      g.save();
      g.translate(BOSS_CW / 2, BOSS_CH - 10);
      var fake = {
        kind: 'boss', type: def.id, art: def.art, name: def.name,
        x: -def.w / 2, y: -def.h, w: def.w, h: def.h, facing: 1,
        anim: 'idle', animT: t, state: 'chase', atkDur: 0.4,
        seed: 2, hitFlash: 0, pal: def.palette, dead: false
      };
      A.boss(g, fake);
      g.restore();
      sheet.frames.idle.push(c);
    }
    G.time = oldTime;
    S._bossCache[id] = sheet;
    return sheet;
  };

  /* ---------------- desenho ---------------- */
  S.frame = function (sheet, anim, t) {
    var arr = sheet.frames[anim] || sheet.frames.idle || sheet.frames.move;
    if (!arr || !arr.length) return null;
    var fps = sheet.fps[anim] || 8;
    var i = Math.floor((t || 0) * fps) % arr.length;
    if (i < 0) i += arr.length;
    return arr[i];
  };

  /* desenha ancorado no centro-base da entidade */
  S.draw = function (ctx, sheet, anim, animT, x, y, w, h, facing, flash) {
    var img = S.frame(sheet, anim, animT);
    if (!img) return;
    var cx = x + w / 2, bottom = y + h;
    var dx = cx - sheet.cw / 2, dy = bottom - sheet.ch;
    ctx.save();
    if (facing < 0) {
      ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0);
    }
    if (flash) ctx.filter = 'brightness(2.4) saturate(0.6)';
    ctx.drawImage(img, dx, dy);
    ctx.filter = 'none';
    ctx.restore();
  };

  /* desenha um frame em um retângulo (retrato do HUD, loja) */
  S.drawPortrait = function (ctx, sheet, x, y, w, h, anim, t) {
    var img = S.frame(sheet, anim || 'idle', t || 0);
    if (!img) return;
    var scale = Math.min(w / sheet.cw, h / sheet.ch);
    var dw = sheet.cw * scale, dh = sheet.ch * scale;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh), dw, dh);
  };

  /* ---------------- armas arremessadas ---------------- */
  S._weaponCache = {};
  S.weaponSprite = function (id) {
    if (S._weaponCache[id]) return S._weaponCache[id];
    var w = G.WEAPONS[id];
    if (!w) return null;
    var cw = 120, ch = 120;
    var c = canvas(cw, ch);
    var g = c.getContext('2d');
    g.save();
    g.translate(cw / 2, ch * 0.76);
    A.weapon(g, w, 0, 0, 0, (w.size || 1) * 1.25);
    g.restore();
    S._weaponCache[id] = { img: c, cw: cw, ch: ch, ox: cw / 2, oy: ch * 0.76 };
    return S._weaponCache[id];
  };

  /* ---------------- cenário ---------------- */
  S._bgCache = {};

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  S.background = function (stage) {
    var key = 'bg' + stage.id;
    var painted = A.bgImage(stage);
    var hit = S._bgCache[key];
    if (hit && (hit.painted || !painted)) return hit;

    var W = G.cfg.W, H = G.cfg.H, pal = stage.palette;
    var sky = canvas(W, H);
    var g = sky.getContext('2d');

    if (painted) {
      /* cenário pintado: cobre a tela */
      var dw = W + 40, dh = dw * painted.height / painted.width;
      if (dh < H) { dh = H; dw = dh * painted.width / painted.height; }
      g.drawImage(painted, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
      /* escurece a base para o chão do jogo se destacar */
      var dk = g.createLinearGradient(0, H * 0.52, 0, H);
      dk.addColorStop(0, 'rgba(4,3,8,0)');
      dk.addColorStop(1, 'rgba(4,3,8,.72)');
      g.fillStyle = dk; g.fillRect(0, H * 0.52, W, H * 0.48);
      var empty = canvas(2, 2);
      var out0 = { sky: sky, horizon: empty, painted: true };
      S._bgCache[key] = out0;
      return out0;
    }

    var grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, pal.sky1);
    grd.addColorStop(0.62, pal.sky2);
    grd.addColorStop(1, pal.sky2);
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    /* estrelas */
    for (var i = 0; i < 70; i++) {
      var sx = hash(i * 3.1) * W, sy = hash(i * 7.7) * H * 0.55;
      g.globalAlpha = 0.25 + hash(i * 11.3) * 0.5;
      g.fillStyle = '#e8e2d0';
      g.fillRect(sx, sy, 1.6, 1.6);
    }
    g.globalAlpha = 1;
    /* lua crescente */
    var mx = W * 0.74, my = H * 0.2;
    A.glow(g, mx, my, 190, pal.glow, 0.22);
    g.fillStyle = 'rgba(232,226,208,.92)';
    g.beginPath(); g.arc(mx, my, 52, 0, TAU); g.fill();
    g.fillStyle = pal.sky1;
    g.beginPath(); g.arc(mx - 16, my - 12, 50, 0, TAU); g.fill();
    /* névoa parada */
    for (var k = 0; k < 3; k++) {
      g.fillStyle = A.rgba(pal.fog, 0.07 + k * 0.02);
      g.beginPath();
      g.ellipse(260 + k * 180, 320 + k * 58, 320, 26, 0, 0, TAU);
      g.ellipse(760 - k * 90, 330 + k * 58, 260, 20, 0, 0, TAU);
      g.fill();
    }

    /* faixa de horizonte para parallax */
    var hz = canvas(1800, 240);
    var h = hz.getContext('2d');
    A.skyline(h, 0, pal.sky2, stage.props, 230, 0.12, 0.55);
    A.skyline(h, 0, '#000000', stage.props, 240, 0.26, 0.35);

    var out = { sky: sky, horizon: hz, painted: false };
    S._bgCache[key] = out;
    return out;
  };

  S._tileCache = {};

  S.tiles = function (stage) {
    var key = 't' + stage.id;
    if (S._tileCache[key]) return S._tileCache[key];
    var pal = stage.palette;
    var TW = 96, TH = 190;
    var gr = canvas(TW, TH);
    var g = gr.getContext('2d');
    g.fillStyle = pal.ground; g.fillRect(0, 0, TW, TH);
    g.fillStyle = pal.ground2; g.fillRect(0, TH * 0.34, TW, TH * 0.66);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2;
    for (var x = 0; x <= TW; x += 48) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 18, TH); g.stroke();
    }
    for (var y = 40; y < TH; y += 40) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(TW, y); g.stroke();
    }
    g.strokeStyle = A.rgba(pal.accent, 0.6); g.lineWidth = 2;
    for (var i = 0; i < 4; i++) {
      var px = hash(i + stage.id) * TW, py = 46 + hash(i * 3 + stage.id) * 110;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + 14, py + 7); g.lineTo(px + 26, py + 2); g.stroke();
    }
    g.fillStyle = A.rgba(pal.glow, 0.45); g.fillRect(0, 0, TW, 4);
    g.fillStyle = A.rgba('#ffffff', 0.06); g.fillRect(0, 4, TW, 2);

    var LW = 48, LH = 18;
    var lg = canvas(LW, LH);
    var l = lg.getContext('2d');
    l.fillStyle = pal.block; l.fillRect(0, 0, LW, LH);
    l.fillStyle = pal.block2; l.fillRect(0, LH * 0.55, LW, LH * 0.45);
    l.fillStyle = A.rgba(pal.glow, 0.4); l.fillRect(0, 0, LW, 3);
    l.strokeStyle = 'rgba(0,0,0,.45)'; l.lineWidth = 1.5;
    l.strokeRect(1, 1, LW - 2, LH - 2);

    var out = { ground: gr, groundW: TW, groundH: TH, ledge: lg, ledgeW: LW, ledgeH: LH };
    S._tileCache[key] = out;
    return out;
  };
})();

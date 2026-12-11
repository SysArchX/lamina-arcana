/* LÂMINA ARCANA — interface (menus, HUD, loja) */
(function () {
  'use strict';
  var G = window.G, A = G.art, S = G.sprites;
  var W = 960, H = 540;
  var UI = G.ui = {};
  var TAU = Math.PI * 2;

  UI.screen = 'title';
  UI.sel = 0;
  UI.message = null;
  UI.messageT = 0;

  var GOLD = '#e8c46a';
  var INK = '#e8e2d0';
  var RED = '#b8323c';
  var ARC = '#8f7bff';

  /* ---------------- helpers ---------------- */
  function font(size, weight, serif) {
    return (weight || 700) + ' ' + size + 'px ' +
      (serif ? '"Cinzel","Georgia","Times New Roman",serif' : '"Trebuchet MS","Segoe UI",system-ui,sans-serif');
  }

  function txt(ctx, s, x, y, size, color, align, serif, weight) {
    ctx.font = font(size, weight, serif);
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color || INK;
    ctx.fillText(s, x, y);
  }

  function txtGlow(ctx, s, x, y, size, color, glow, align) {
    /* sem shadowBlur: o brilho é um sprite cacheado */
    A.glow(ctx, x, y - size * 0.32, size * 1.5, glow || color, 0.22);
    txt(ctx, s, x, y, size, color, align, true, 700);
  }

  function panel(ctx, x, y, w, h, opt) {
    opt = opt || {};
    ctx.save();
    ctx.fillStyle = opt.fill || 'rgba(10,8,18,.82)';
    ctx.strokeStyle = opt.stroke || 'rgba(232,196,106,.35)';
    ctx.lineWidth = opt.lw || 2;
    A.rr(ctx, x, y, w, h, opt.r === undefined ? 10 : opt.r);
    ctx.fill(); ctx.stroke();
    if (opt.inner !== false) {
      ctx.strokeStyle = 'rgba(232,196,106,.14)';
      ctx.lineWidth = 1;
      A.rr(ctx, x + 5, y + 5, w - 10, h - 10, 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  function over(rect) {
    var p = G.input.pointer;
    return p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;
  }

  function clicked(rect) {
    var cl = G.input.clicks;
    for (var i = 0; i < cl.length; i++) {
      var c = cl[i];
      if (c.x >= rect.x && c.x <= rect.x + rect.w && c.y >= rect.y && c.y <= rect.y + rect.h) {
        cl.splice(i, 1);
        G.audio.sfx('click');
        return true;
      }
    }
    return false;
  }

  var _btnRect = { x: 0, y: 0, w: 0, h: 0 };
  UI.button = function (ctx, o) {
    _btnRect.x = o.x; _btnRect.y = o.y; _btnRect.w = o.w; _btnRect.h = o.h;
    var hot = over(_btnRect) && !o.disabled;
    ctx.save();
    ctx.globalAlpha = o.disabled ? 0.4 : 1;
    ctx.fillStyle = hot ? 'rgba(232,196,106,.22)' : 'rgba(20,16,32,.92)';
    ctx.strokeStyle = hot ? 'rgba(232,196,106,.95)' : 'rgba(232,196,106,.4)';
    ctx.lineWidth = hot ? 2.4 : 1.6;
    A.rr(ctx, o.x, o.y, o.w, o.h, 8);
    ctx.fill(); ctx.stroke();

    txt(ctx, o.label, o.x + o.w / 2, o.y + (o.sub ? o.h * 0.46 : o.h * 0.63), o.size || 19,
      hot ? '#fff4d0' : INK, 'center', true, 700);
    if (o.sub) txt(ctx, o.sub, o.x + o.w / 2, o.y + o.h * 0.76, 11, 'rgba(232,226,208,.55)', 'center', false, 400);
    ctx.restore();

    if (hot && clicked(_btnRect) && !o.disabled) { if (o.onClick) o.onClick(); return true; }
    return false;
  };

  function closeScreen(ctx) {
    /* vinheta */
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(0, 0, W, H);
  }

  /* ---------------- tela-título ---------------- */
  UI.chosenCls = 'guerreiro';
  UI.pendingStage = 0;
  UI.mpMode = 'menu';

  UI.startStage = function (index, cls) {
    index = G.clamp(index | 0, 0, G.STAGES.length - 1);
    UI.chosenCls = cls || UI.chosenCls;
    G.game.newRun(UI.chosenCls, null, { stageIndex: index });
    UI.screen = 'play';
    G.game.paused = false;
    G.audio.music(G.STAGES[index].music || 'menu');
  };

  function drawTitle(ctx, t) {
    var st = G.STAGES[0];
    A.background(ctx, st, t * 16);
    ctx.fillStyle = 'rgba(5,4,10,.42)';
    ctx.fillRect(0, 0, W, H);
    A.glow(ctx, W / 2, 190, 280, '#8f7bff', 0.16);

    var titleY = 150 + Math.sin(t * 1.3) * 3;
    txt(ctx, 'LÂMINA', W / 2, titleY, 82, GOLD, 'center', true, 800);
    txt(ctx, 'ARCANA', W / 2, titleY + 68, 64, '#e6dcc4', 'center', true, 800);
    txt(ctx, 'O SELO DO ABISMO', W / 2, titleY + 100, 15, 'rgba(232,226,208,.62)', 'center', true, 600);

    UI.button(ctx, {
      x: W / 2 - 170, y: 330, w: 340, h: 66, label: G.i18n.t('new_game'), size: 25,
      sub: G.i18n.t('new_game_sub'),
      onClick: function () { G.audio.resume(); UI.screen = 'modes'; }
    });

    txt(ctx, 'v1.0.6', W - 22, H - 12, 8, 'rgba(232,226,208,.32)', 'right');
  }

  /* ---------------- modo de jogo ---------------- */
  function drawModes(ctx, t) {
    A.background(ctx, G.STAGES[0], t * 10);
    ctx.fillStyle = 'rgba(5,4,10,.8)'; ctx.fillRect(0, 0, W, H);
    txtGlow(ctx, G.i18n.t('choose_mode'), W / 2, 108, 34, GOLD, 'rgba(143,123,255,.6)', 'center');
    txt(ctx, 'A jornada muda de acordo com o seu companheiro.', W / 2, 134, 12, 'rgba(232,226,208,.55)', 'center');

    var cw = 340, ch = 230, y = 188;
    function card(x, title, sub, accent, cb) {
      var r = { x: x, y: y, w: cw, h: ch };
      var hot = over(r);
      ctx.fillStyle = hot ? 'rgba(38,30,58,.98)' : 'rgba(14,11,24,.95)';
      ctx.strokeStyle = hot ? accent : 'rgba(232,196,106,.3)';
      ctx.lineWidth = hot ? 2.6 : 1.6;
      A.rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill(); ctx.stroke();
      A.glow(ctx, x + cw / 2, y + 78, 90, accent, 0.16);
      txt(ctx, title, x + cw / 2, y + 68, 24, hot ? '#fff4d0' : INK, 'center', true, 700);
      txt(ctx, sub, x + cw / 2, y + 96, 11, 'rgba(232,226,208,.55)', 'center', false, 400);
      if (hot && clicked(r)) { G.audio.sfx('click'); cb(); }
    }
    card(W / 2 - cw - 16, G.i18n.t('campanha'), '10 fases · história completa · chefes', '#e8c46a', function () { UI.screen = 'select'; });
    card(W / 2 + 16, G.i18n.t('coop_online'), 'dois jogadores · salas na rede', '#7fd0ff', function () { UI.screen = 'multiplayer'; });

    UI.button(ctx, { x: W / 2 - 100, y: H - 70, w: 200, h: 40, label: G.i18n.t('back'), size: 13, onClick: function () { UI.screen = 'title'; } });
  }

  /* ---------------- escolha da fase ---------------- */
  function drawLevels(ctx, t) {
    A.background(ctx, G.STAGES[UI.pendingStage] || G.STAGES[0], t * 8);
    ctx.fillStyle = 'rgba(5,4,10,.82)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 40, 30, W - 80, H - 60);
    txtGlow(ctx, G.i18n.t('choose_stage'), 64, 78, 28, GOLD, 'rgba(232,196,106,.45)', 'left');
    txt(ctx, 'Todas as fases estão liberadas · ' + G.i18n.clsName(UI.chosenCls), 64, 98, 11, 'rgba(232,226,208,.55)');

    var cols = 5, cellW = 168, cellH = 128, gapX = 12, gapY = 14;
    var gridW = cols * cellW + (cols - 1) * gapX;
    var sx = (W - gridW) / 2, sy = 120;
    var save = G.store.read();
    var starsMap = (save && save.stars) || {};

    for (var i = 0; i < G.STAGES.length; i++) {
      var st = G.STAGES[i];
      var col = i % cols, row = Math.floor(i / cols);
      var x = sx + col * (cellW + gapX), y = sy + row * (cellH + gapY);
      var r = { x: x, y: y, w: cellW, h: cellH };
      var hot = over(r);
      ctx.fillStyle = hot ? 'rgba(46,36,68,.98)' : 'rgba(18,14,30,.92)';
      ctx.strokeStyle = hot ? GOLD : 'rgba(232,196,106,.28)';
      ctx.lineWidth = hot ? 2.4 : 1.3;
      A.rr(ctx, x, y, cellW, cellH, 10); ctx.fill(); ctx.stroke();
      txt(ctx, 'FASE ' + st.id, x + 12, y + 24, 11, GOLD, 'left', true, 700);
      txt(ctx, st.name, x + 12, y + 46, 10, INK, 'left', false, 700);
      txt(ctx, st.isBoss ? 'CHEFE' : 'EXPLORAÇÃO', x + 12, y + 64, 8, st.isBoss ? '#ff8a8a' : 'rgba(232,226,208,.45)', 'left', false, 700);
      var got = starsMap[st.id] || 0;
      for (var s = 0; s < 3; s++) starShape(ctx, x + 22 + s * 22, y + 92, 8, s < got ? GOLD : 'rgba(255,255,255,.09)', 'rgba(232,196,106,.3)');
      txt(ctx, (G.STORIES[st.id] ? G.STORIES[st.id].title : ''), x + cellW - 10, y + 114, 6.5, 'rgba(232,226,208,.42)', 'right');
      if (hot && clicked(r)) {
        UI.pendingStage = i;
        UI.screen = 'story';
      }
    }

    UI.button(ctx, { x: 64, y: H - 74, w: 160, h: 38, label: G.i18n.t('change_hero'), size: 10, onClick: function () { UI.screen = 'select'; } });
    UI.button(ctx, { x: W - 224, y: H - 74, w: 160, h: 38, label: G.i18n.t('back'), size: 12, onClick: function () { UI.screen = 'modes'; } });
  }

  /* ---------------- história antes da fase ---------------- */
  function drawStory(ctx, t) {
    var st = G.STAGES[UI.pendingStage] || G.STAGES[0];
    var story = G.STORIES[st.id];
    A.background(ctx, st, t * 6);
    ctx.fillStyle = 'rgba(4,3,8,.8)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 150, 56, W - 300, H - 112);
    txt(ctx, G.i18n.t('chapter') + ' ' + st.id, W / 2, 96, 10, 'rgba(232,196,106,.7)', 'center', false, 700);
    txtGlow(ctx, story ? story.title : st.name, W / 2, 132, 28, GOLD, 'rgba(143,123,255,.5)', 'center');
    txt(ctx, st.name, W / 2, 156, 11, 'rgba(232,226,208,.55)', 'center');

    var lang = (G.i18n && G.i18n.lang === 'en') ? 'en' : 'pt';
    var paras = story ? (story[lang] || story.pt) : [st.name];
    var y = 200;
    for (var p = 0; p < paras.length; p++) {
      var lines = wrapLines(ctx, paras[p], W - 380);
      for (var i = 0; i < lines.length; i++) {
        txt(ctx, lines[i], W / 2, y, 13, 'rgba(232,226,208,.82)', 'center', true, 400);
        y += 22;
      }
      y += 12;
    }

    UI.button(ctx, {
      x: W / 2 - 140, y: H - 116, w: 280, h: 50, label: G.i18n.t('continue'), size: 17,
      onClick: function () { UI.startStage(UI.pendingStage, UI.chosenCls); }
    });
    UI.button(ctx, { x: W / 2 - 60, y: H - 58, w: 120, h: 28, label: G.i18n.t('skip'), size: 9, onClick: function () { UI.startStage(UI.pendingStage, UI.chosenCls); } });
  }

  /* ---------------- seleção de classe ---------------- */
  function previewUnit(ctx, clsId, x, y, t) {
    var cls = G.CLASSES[clsId];
    var fake = {
      x: x - 24, y: y - 92, w: 48, h: 92, facing: 1, seed: 1,
      anim: 'idle', animT: t, atkDur: 0.4, state: 'idle',
      cls: clsId, weapon: G.WEAPONS[cls.weapon], invuln: 0
    };
    A.glow(ctx, x, y - 44, 60, cls.palette.glow, 0.18);
    var pal = A.playerPalette(clsId, cls.armor);
    A.humanoid(ctx, fake, {
      h: 96, pal: pal,
      weapon: G.WEAPONS[cls.weapon],
      head: clsId === 'guerreiro' ? 'helmet' : (clsId === 'mago' ? 'wizard' : 'hood'),
      cape: true, capeColor: pal.cape, bulky: clsId === 'guerreiro'
    });
  }

  function drawSelect(ctx, t) {
    A.background(ctx, G.STAGES[2], t * 10);
    ctx.fillStyle = 'rgba(6,5,12,.72)';
    ctx.fillRect(0, 0, W, H);

    txtGlow(ctx, G.i18n.t('choose_hero'), W / 2, 78, 34, GOLD, 'rgba(143,123,255,.7)', 'center');
    txt(ctx, G.i18n.t('choose_hero_sub'), W / 2, 102, 12, 'rgba(232,226,208,.55)', 'center');

    var ids = ['guerreiro', 'mago', 'ladino'];
    for (var i = 0; i < ids.length; i++) {
      var cls = G.CLASSES[ids[i]];
      var cw = 268, ch = 348, cx = 60 + i * 292, cy = 128;
      var r = { x: cx, y: cy, w: cw, h: ch };
      var hot = over(r);

      ctx.save();
      ctx.fillStyle = hot ? 'rgba(36,29,56,.96)' : 'rgba(14,11,24,.94)';
      ctx.strokeStyle = hot ? cls.palette.glow : 'rgba(232,196,106,.28)';
      ctx.lineWidth = hot ? 2.6 : 1.5;
      A.rr(ctx, cx, cy, cw, ch, 14);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      txt(ctx, cls.name, cx + cw / 2, cy + 36, 23, hot ? '#fff4d0' : INK, 'center', true);
      txt(ctx, cls.tag, cx + cw / 2, cy + 55, 11, 'rgba(232,226,208,.5)', 'center', false, 400);

      previewUnit(ctx, ids[i], cx + cw / 2, cy + 196, t);

      var stats = [[G.i18n.t('hp_label'), cls.hp, 160], [G.i18n.t('mana_label'), cls.mp, 120], [G.i18n.t('str'), cls.str, 16], [G.i18n.t('dex'), cls.dex, 16], [G.i18n.t('arc'), cls.int, 16]];
      for (var s = 0; s < stats.length; s++) {
        var sy = cy + 218 + s * 18;
        txt(ctx, stats[s][0], cx + 24, sy + 4, 10, 'rgba(232,226,208,.6)');
        var bw = cw - 118;
        ctx.fillStyle = 'rgba(255,255,255,.09)';
        A.rr(ctx, cx + 96, sy - 6, bw, 7, 3); ctx.fill();
        ctx.fillStyle = cls.palette.glow;
        A.rr(ctx, cx + 96, sy - 6, bw * G.clamp(stats[s][1] / stats[s][2], 0, 1), 7, 3); ctx.fill();
      }

      txt(ctx, 'K: ' + cls.skillName, cx + cw / 2, cy + ch - 14, 11, cls.palette.glow, 'center', false, 400);

      if (hot && clicked(r)) {
        UI.chosenCls = ids[i];
        UI.screen = 'levels';
      }
    }

    if (UI.button(ctx, { x: 20, y: H - 54, w: 120, h: 36, label: G.i18n.t('back'), size: 13, onClick: function () { UI.screen = 'modes'; } })) return;
    txt(ctx, G.i18n.t('start_hint'), W / 2, H - 26, 12, 'rgba(232,226,208,.4)', 'center', false, 400);
  }

  /* ---------------- O LIVRO DO SELO ---------------- */
  UI.bookPage = 0;
  UI.bookIndex = false;
  UI.bookFlip = 0;
  UI.bookDir = 1;

  function bodyFont(size) {
    return '400 ' + size + 'px "Georgia","Times New Roman",serif';
  }

  function wrapLines(ctx, text, maxW) {
    var words = String(text || '').split(/\s+/);
    var lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (line && ctx.measureText(test).width > maxW) {
        lines.push(line);
        line = words[i];
      } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function flowHeight(ctx, paras, w, size, lh) {
    ctx.font = bodyFont(size);
    var h = 0;
    for (var p = 0; p < paras.length; p++) {
      h += wrapLines(ctx, paras[p], w).length * lh + lh * 0.5;
    }
    return h;
  }

  function flow(ctx, paras, x, y, w, size, lh, color, maxY) {
    ctx.font = bodyFont(size);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = color;
    var cy = y + size * 0.86;
    for (var p = 0; p < paras.length; p++) {
      var lines = wrapLines(ctx, paras[p], w);
      for (var i = 0; i < lines.length; i++) {
        if (cy > maxY) return cy;
        ctx.fillText(lines[i], x, cy);
        cy += lh;
      }
      cy += lh * 0.5;
    }
    return cy;
  }

  /* texto que se encolhe até caber na página */
  function fitFlow(ctx, paras, x, y, w, h, color) {
    var size = 15.2, lh = 20.4;
    while (size > 11.2 && flowHeight(ctx, paras, w, size, lh) > h) {
      size -= 0.4;
      lh = size * 1.36;
    }
    flow(ctx, paras, x, y, w, size, lh, color, y + h);
  }

  /* ---- iluminuras (desenhadas em código) ---- */
  function medalRing(ctx, cx, cy, r) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r + 5, 0, TAU);
    ctx.fillStyle = 'rgba(92,64,30,.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,84,38,.55)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r + 1.5, 0, TAU);
    ctx.strokeStyle = 'rgba(160,118,56,.85)'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
  }

  function drawBookArt(ctx, key, cx, cy, r, t) {
    var i, a;
    if (key === 'seal') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.beginPath();
      var rr = r * 0.66;
      for (i = 0; i <= 40; i++) {
        a = i / 40 * TAU;
        var rad = rr * (0.9 + 0.08 * Math.cos(a * 7));
        ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = '#6d1f28'; ctx.fill();
      ctx.strokeStyle = '#2b0a0e'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, TAU);
      ctx.strokeStyle = 'rgba(232,196,106,.7)'; ctx.lineWidth = 1.4; ctx.stroke();
      /* lâmina gravada no selo */
      ctx.strokeStyle = '#f0dcb0'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -r * 0.34); ctx.lineTo(0, r * 0.24); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.16, -r * 0.12); ctx.lineTo(r * 0.16, -r * 0.12); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, r * 0.31, 4, 0, TAU); ctx.fillStyle = '#f0dcb0'; ctx.fill();
      ctx.restore();
    } else if (key === 'oath') {
      for (i = 0; i < 5; i++) {
        a = -Math.PI / 2 + i * TAU / 5;
        var fx = cx + Math.cos(a) * r * 0.62;
        var fy = cy + Math.sin(a) * r * 0.62;
        ctx.save();
        ctx.fillStyle = '#e8e2d0'; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(fx, fy + 5, 4.5, 10, 0, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffb347';
        ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.ellipse(fx, fy - 11, 4, 7, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(232,196,106,.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.36, 0, TAU); ctx.stroke();
      txt(ctx, 'V', cx, cy + r * 0.12, r * 0.5, 'rgba(232,196,106,.8)', 'center', true, 700);
    } else if (key === 'eclipse') {
      ctx.save();
      ctx.translate(cx, cy);
      var g = ctx.createRadialGradient(-r * 0.22, -r * 0.22, 4, 0, 0, r * 0.72);
      g.addColorStop(0, '#ffd98a'); g.addColorStop(1, '#8a4a14');
      ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.22, r * 0.46, 0, TAU);
      ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.3, r * 0.26, r * 0.5, 0, TAU);
      ctx.fillStyle = '#120c18'; ctx.fill();
      ctx.strokeStyle = 'rgba(232,196,106,.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(r * 0.3, r * 0.26, r * 0.5, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(232,226,208,.7)';
      for (i = 0; i < 7; i++) {
        a = i * 1.9;
        ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, 1.3, 0, TAU); ctx.fill();
      }
      ctx.restore();
    } else if (key === 'blade' || key === 'chain') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(key === 'blade' ? -0.18 : 0.5);
      if (key === 'blade') {
        ctx.fillStyle = '#f2ead6'; ctx.strokeStyle = '#2a2030'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-5, -r * 0.6); ctx.lineTo(0, -r * 0.72); ctx.lineTo(5, -r * 0.6);
        ctx.lineTo(4, r * 0.16); ctx.lineTo(0, r * 0.28); ctx.lineTo(-4, r * 0.16);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c9a15c'; ctx.fillRect(-r * 0.2, r * 0.18, r * 0.4, 8);
        ctx.strokeStyle = '#2a2030'; ctx.strokeRect(-r * 0.2, r * 0.18, r * 0.4, 8);
        ctx.fillStyle = '#6d4a2a'; ctx.fillRect(-4, r * 0.28, 8, r * 0.3);
        ctx.beginPath(); ctx.arc(0, r * 0.6, 5, 0, TAU);
        ctx.fillStyle = '#c9a15c'; ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(143,123,255,.7)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-2, -r * 0.4); ctx.lineTo(-1, r * 0.1); ctx.stroke();
      } else {
        ctx.strokeStyle = '#b3a894'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        for (i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.ellipse(0, (i - 1) * r * 0.34, r * 0.13, r * 0.2, 0, 0, TAU);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(109,31,40,.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.05); ctx.lineTo(r * 0.5, r * 0.05); ctx.stroke();
      }
      ctx.restore();
    } else if (key === 'guerreiro' || key === 'mago' || key === 'ladino') {
      var cls = G.CLASSES[key];
      var hh = r * 1.9;
      var fake = {
        x: cx - 26, y: cy + r * 0.78 - hh, w: 52, h: hh, facing: 1, seed: 1,
        anim: 'idle', animT: t, atkDur: 0.4, state: 'idle', cls: key,
        weapon: G.WEAPONS[cls.weapon], invuln: 0
      };
      A.glow(ctx, cx, cy - r * 0.1, r * 0.9, cls.palette.glow, 0.18);
      A.humanoid(ctx, fake, {
        h: hh, pal: cls.palette, weapon: G.WEAPONS[cls.weapon],
        head: key === 'guerreiro' ? 'helmet' : (key === 'mago' ? 'wizard' : 'hood'),
        cape: key !== 'guerreiro', capeColor: cls.palette.cloth2, shadow: false
      });
    } else if (G.BOSSES[key]) {
      /* busto do guardião: cabeça no centro do medalhão, sem arma gigante */
      var def = G.BOSSES[key];
      var bh = r * 1.95;
      var bust = {
        x: cx - 30, y: cy + r * 1.62 - bh, w: 60, h: bh,
        facing: 1, seed: 1, anim: 'idle', animT: t, atkDur: 0.4,
        state: 'idle', invuln: 0, cls: 'guerreiro', weapon: null
      };
      var headKind = key === 'viuva' ? 'crown' : (key === 'malakar' ? 'skull' : (key === 'gorgar' ? null : 'horned'));
      A.glow(ctx, cx, cy - r * 0.25, r * 0.85, def.palette.glow || '#8f7bff', 0.18);
      A.humanoid(ctx, bust, {
        h: bh, pal: def.palette, head: headKind, weapon: null, shadow: false,
        bulky: key !== 'viuva',
        cape: key === 'viuva' || key === 'abismo' || key === 'devorador',
        capeColor: def.palette.cloth2
      });
    }
  }

  function medallion(ctx, key, cx, cy, r, t) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
    var g = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.16, cx, cy, r);
    g.addColorStop(0, '#2b2238'); g.addColorStop(1, '#0b0812');
    ctx.fillStyle = g; ctx.fill();
    ctx.clip();
    ctx.globalAlpha = 0.94;
    drawBookArt(ctx, key, cx, cy, r, t);
    ctx.globalAlpha = 1;
    var v = ctx.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = v; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    medalRing(ctx, cx, cy, r);
  }

  function bookNav(ctx, i, total) {
    var navY = 480;
    if (i > 0) {
      UI.button(ctx, {
        x: 26, y: navY, w: 42, h: 32, label: '◀', size: 14,
        onClick: function () { UI.bookGo(-1); }
      });
    }
    if (i < total - 1) {
      UI.button(ctx, {
        x: W - 68, y: navY, w: 42, h: 32, label: '▶', size: 14,
        onClick: function () { UI.bookGo(1); }
      });
    }
    UI.button(ctx, {
      x: 78, y: navY, w: 112, h: 32, label: G.i18n.t('summary'), size: 10,
      onClick: function () { UI.bookIndex = true; }
    });
    UI.button(ctx, {
      x: W - 190, y: navY, w: 112, h: 32, label: 'FECHAR', size: 10,
      onClick: function () { UI.bookIndex = false; UI.screen = 'title'; }
    });
    txt(ctx, 'FOLHA ' + (i + 1) + ' DE ' + total + '  ·  PÁGINAS ' + (i * 2 + 1) + '–' + (i * 2 + 2), W / 2, navY + 20, 11,
      'rgba(232,226,208,.62)', 'center', true, 400);
    txt(ctx, G.i18n.t('book_hint'), W / 2, 529, 10,
      'rgba(232,226,208,.3)', 'center', false, 400);
  }

  function drawBookIndex(ctx, chapters, t) {
    ctx.fillStyle = 'rgba(4,3,8,.72)';
    ctx.fillRect(0, 0, W, H);
    panel(ctx, 96, 34, W - 192, H - 96, { fill: 'rgba(18,13,10,.96)', stroke: 'rgba(232,196,106,.5)' });
    txtGlow(ctx, G.i18n.t('summary'), W / 2, 72, 24, GOLD, 'rgba(232,196,106,.4)', 'center');
    txt(ctx, G.i18n.t('book_quote'), W / 2, 92, 10, 'rgba(232,226,208,.5)', 'center', true, 400);

    var cols = 2, cw = 340, startX = 132;
    for (var i = 0; i < chapters.length; i++) {
      var col = i < 7 ? 0 : 1;
      var row = i < 7 ? i : i - 7;
      var rx = startX + col * (cw + 70);
      var ry = 110 + row * 46;
      var r = { x: rx, y: ry, w: cw, h: 36 };
      var hot = over(r);
      ctx.fillStyle = hot ? 'rgba(232,196,106,.14)' : 'rgba(255,255,255,.02)';
      A.rr(ctx, rx, ry, cw, 36, 6); ctx.fill();
      txt(ctx, (i + 1) + '.', rx + 8, ry + 23, 12, 'rgba(232,196,106,.7)', 'left', true, 700);
      txt(ctx, chapters[i].title, rx + (i < 9 ? 30 : 38), ry + 23, 11, hot ? '#fff4d0' : 'rgba(232,226,208,.82)', 'left', true, 400);
      if (hot && clicked(r)) {
        UI.bookPage = i;
        UI.bookIndex = false;
        UI.bookFlip = 1;
      }
    }

    if (UI.button(ctx, { x: W / 2 - 70, y: H - 54, w: 140, h: 32, label: G.i18n.t('back'), size: 11, onClick: function () { UI.bookIndex = false; } })) return;
  }

  function drawBook(ctx, t) {
    var chapters = (G.BOOK && G.BOOK.chapters) || [];
    if (!chapters.length) { UI.bookIndex = false; UI.screen = 'title'; return; }
    var i = Math.max(0, Math.min(chapters.length - 1, UI.bookPage));
    var ch = chapters[i];

    A.background(ctx, G.STAGES[4], t * 4);
    ctx.fillStyle = 'rgba(3,2,6,.9)'; ctx.fillRect(0, 0, W, H);

    /* mesa + livro */
    var BX = 26, BY = 16, BW = W - 52, BH = 448;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.beginPath(); ctx.ellipse(W / 2, BY + BH + 24, BW * 0.44, 20, 0, 0, TAU); ctx.fill();
    ctx.restore();

    ctx.save();
    var cover = ctx.createLinearGradient(BX, BY, BX + BW, BY + BH);
    cover.addColorStop(0, '#4a1b22'); cover.addColorStop(0.5, '#2e1016'); cover.addColorStop(1, '#3c161c');
    ctx.fillStyle = cover;
    ctx.strokeStyle = '#7a5426'; ctx.lineWidth = 3;
    A.rr(ctx, BX, BY, BW, BH, 12);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(232,196,106,.35)'; ctx.lineWidth = 1;
    A.rr(ctx, BX + 6, BY + 6, BW - 12, BH - 12, 8); ctx.stroke();
    /* cantos dourados */
    var corners = [[BX + 8, BY + 8, 1, 1], [BX + BW - 8, BY + 8, -1, 1], [BX + 8, BY + BH - 8, 1, -1], [BX + BW - 8, BY + BH - 8, -1, -1]];
    ctx.strokeStyle = 'rgba(232,196,106,.6)'; ctx.lineWidth = 1.6;
    for (var c = 0; c < corners.length; c++) {
      var q = corners[c];
      ctx.beginPath();
      ctx.moveTo(q[0], q[1] + q[3] * 26);
      ctx.lineTo(q[0], q[1]);
      ctx.lineTo(q[0] + q[2] * 26, q[1]);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(q[0] + q[2] * 10, q[1] + q[3] * 10, 2.2, 0, TAU);
      ctx.fillStyle = 'rgba(232,196,106,.7)'; ctx.fill();
    }
    ctx.restore();

    /* páginas */
    var pad = 22, gap = 18;
    var pw = (BW - pad * 2 - gap) / 2;
    var px1 = BX + pad, py = BY + pad;
    var px2 = px1 + pw + gap;
    var ph = BH - pad * 2;
    var pageX = [px1, px2];
    var folio = [i * 2 + 1, i * 2 + 2];

    var flip = UI.bookFlip || 0;
    var off = (UI.bookDir < 0 ? -1 : 1) * 26 * flip;

    for (var side = 0; side < 2; side++) {
      var x = pageX[side];
      ctx.save();
      ctx.globalAlpha = 1 - flip * 0.5;
      ctx.translate(off * (side ? 1 : 0.4), 0);
      var pg = ctx.createLinearGradient(x, py, x, py + ph);
      pg.addColorStop(0, side ? '#eaddbe' : '#efe3c6');
      pg.addColorStop(0.5, '#e6d6b2');
      pg.addColorStop(1, '#d8c49c');
      ctx.fillStyle = pg;
      A.rr(ctx, x, py, pw, ph, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(120,88,44,.35)'; ctx.lineWidth = 1;
      A.rr(ctx, x, py, pw, ph, 4); ctx.stroke();

      /* sombra interna junto à lombada */
      var sx = side ? x : x + pw;
      var sg = ctx.createLinearGradient(sx, 0, sx + (side ? 1 : -1) * 34, 0);
      sg.addColorStop(0, 'rgba(58,38,16,.3)'); sg.addColorStop(1, 'rgba(58,38,16,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(side ? x : x + pw - 34, py, 34, ph);

      /* folhas empilhadas na borda externa */
      var ex = side ? x + pw : x;
      ctx.strokeStyle = 'rgba(120,88,44,.18)'; ctx.lineWidth = 1;
      for (var k = 1; k <= 3; k++) {
        ctx.beginPath();
        ctx.moveTo(ex + (side ? -k : k), py + 8 + k * 3);
        ctx.lineTo(ex + (side ? -k : k), py + ph - 8 - k * 3);
        ctx.stroke();
      }
      ctx.restore();
    }

    /* lombada */
    ctx.save();
    var spine = ctx.createLinearGradient(px1 + pw, 0, px2, 0);
    spine.addColorStop(0, 'rgba(80,52,22,.35)');
    spine.addColorStop(0.5, 'rgba(40,24,10,.6)');
    spine.addColorStop(1, 'rgba(80,52,22,.35)');
    ctx.fillStyle = spine;
    ctx.fillRect(px1 + pw - 2, py + 4, gap + 4, ph - 8);
    ctx.strokeStyle = 'rgba(232,196,106,.35)';
    ctx.beginPath(); ctx.moveTo(px1 + pw + gap / 2, py + 14); ctx.lineTo(px1 + pw + gap / 2, py + ph - 14); ctx.stroke();
    ctx.restore();

    /* ---- página esquerda: capítulo e crônica ---- */
    var inX = px1 + 22, inW = pw - 44;
    ctx.save();
    ctx.globalAlpha = 1 - flip * 0.5;
    ctx.translate(off * 0.4, 0);
    txt(ctx, ch.part || '', inX, py + 30, 9, '#8b3a2a', 'left', false, 700);
    var titleSize = 20;
    ctx.font = font(titleSize, 700, true);
    while (ctx.measureText(ch.title).width > inW && titleSize > 13) {
      titleSize -= 0.6;
      ctx.font = font(titleSize, 700, true);
    }
    txt(ctx, ch.title, inX, py + 56, titleSize, '#5a1e18', 'left', true, 700);
    ctx.fillStyle = 'rgba(120,84,38,.5)';
    ctx.fillRect(inX, py + 66, inW, 1);
    ctx.beginPath(); ctx.arc(inX + inW / 2, py + 66, 2.4, 0, TAU);
    ctx.fillStyle = '#8b3a2a'; ctx.fill();
    fitFlow(ctx, ch.left, inX, py + 82, inW, ph - 132, '#3b2b22');
    txt(ctx, '— ' + folio[0] + ' —', px1 + pw / 2, py + ph - 18, 10, 'rgba(90,60,40,.55)', 'center', true, 400);
    ctx.restore();

    /* ---- página direita: iluminura + resto ---- */
    ctx.save();
    ctx.globalAlpha = 1 - flip * 0.5;
    ctx.translate(off, 0);
    var artR = 46;
    medallion(ctx, ch.art, px2 + pw / 2, py + 66, artR, t);
    fitFlow(ctx, ch.right, px2 + 22, py + 126, pw - 44, ph - 176, '#3b2b22');
    txt(ctx, '— ' + folio[1] + ' —', px2 + pw / 2, py + ph - 18, 10, 'rgba(90,60,40,.55)', 'center', true, 400);
    ctx.restore();

    /* clicar nas páginas vira a folha */
    if (!UI.bookIndex && G.input.pointer.y < BY + BH) {
      if (i > 0 && clicked({ x: px1, y: py, w: pw, h: ph })) UI.bookGo(-1);
      else if (i < chapters.length - 1 && clicked({ x: px2, y: py, w: pw, h: ph })) UI.bookGo(1);
    }

    bookNav(ctx, i, chapters.length);

    if (UI.bookIndex) drawBookIndex(ctx, chapters, t);
  }

  UI.bookGo = function (dir) {
    var chapters = (G.BOOK && G.BOOK.chapters) || [];
    if (!chapters.length) return;
    var next = Math.max(0, Math.min(chapters.length - 1, UI.bookPage + dir));
    if (next === UI.bookPage) return;
    UI.bookDir = dir;
    UI.bookFlip = 1;
    UI.bookPage = next;
    G.audio.sfx('click');
  };

  /* ---------------- configurações ---------------- */
  UI.confirmClear = false;
  UI.settingsMsg = '';
  UI.settingsMsgT = 0;

  function volumeBar(ctx, x, y, w, v, enabled, onChange) {
    var r = { x: x - 6, y: y - 10, w: w + 12, h: 22 };
    var hot = over(r) && enabled;
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    A.rr(ctx, x, y, w, 8, 4); ctx.fill();
    ctx.fillStyle = enabled ? (hot ? '#e8c46a' : 'rgba(232,196,106,.7)') : 'rgba(150,150,150,.35)';
    A.rr(ctx, x, y, Math.max(3, w * v), 8, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(232,196,106,.35)'; ctx.lineWidth = 1;
    A.rr(ctx, x, y, w, 8, 4); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w * v, y + 4, hot ? 5.5 : 4.5, 0, TAU);
    ctx.fillStyle = enabled ? '#f2dca0' : '#8a8a8a'; ctx.fill();
    if (enabled && hot && clicked(r)) {
      var p = G.input.pointer;
      onChange(G.clamp((p.x - x) / w, 0, 1));
    }
  }

  function drawSettings(ctx, t) {
    A.background(ctx, G.STAGES[1], t * 5);
    ctx.fillStyle = 'rgba(4,3,9,.87)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 176, 30, 608, 474);
    txtGlow(ctx, G.i18n.t('pause_settings'), W / 2, 78, 26, GOLD, 'rgba(232,196,106,.45)', 'center');
    txt(ctx, G.i18n.t('settings_saved'), W / 2, 98, 10, 'rgba(232,226,208,.45)', 'center', false, 400);

    var lx = 212, tx = 452, tw = 176;

    /* música */
    txt(ctx, G.i18n.t('music'), lx, 138, 13, INK, 'left', true);
    volumeBar(ctx, tx, 130, tw, G.audio.musicVol, G.audio.musicOn, function (v) { G.audio.setMusicVol(v); });
    txt(ctx, Math.round(G.audio.musicVol * 100) + '%', tx + tw + 16, 138, 11, 'rgba(232,226,208,.55)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 120, w: 88, h: 30, label: G.audio.musicOn ? G.i18n.t('on') : G.i18n.t('off'), size: 10,
      onClick: function () { G.audio.setMusic(!G.audio.musicOn); G.audio.sfx('click'); }
    });

    /* efeitos */
    txt(ctx, G.i18n.t('sfx'), lx, 190, 13, INK, 'left', true);
    volumeBar(ctx, tx, 182, tw, G.audio.sfxVol, G.audio.sfxOn, function (v) { G.audio.setSfxVol(v); G.audio.sfx('coin'); });
    txt(ctx, Math.round(G.audio.sfxVol * 100) + '%', tx + tw + 16, 190, 11, 'rgba(232,226,208,.55)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 172, w: 88, h: 30, label: G.audio.sfxOn ? G.i18n.t('on_m') : G.i18n.t('off_m'), size: 10,
      onClick: function () { G.audio.setSfx(!G.audio.sfxOn); G.audio.sfx('click'); }
    });

    /* tremor */
    txt(ctx, G.i18n.t('screen_shake'), lx, 242, 13, INK, 'left', true);
    txt(ctx, G.i18n.t('screen_shake_sub'), lx, 258, 10, 'rgba(232,226,208,.4)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 224, w: 88, h: 30, label: G.settings.data.shake === false ? G.i18n.t('off_g') : G.i18n.t('on_g'), size: 9,
      onClick: function () {
        G.settings.set('shake', G.settings.data.shake === false);
        G.audio.sfx('click');
      }
    });

    /* vibração */
    var vibOk = G.haptics.supported;
    txt(ctx, G.i18n.t('vibration'), lx, 294, 13, INK, 'left', true);
    txt(ctx, vibOk ? (G.i18n.lang==='en'?'haptic feedback on hits and damage':'pulsa o aparelho em golpes e dano') : G.i18n.t('no_vib'), lx, 310, 10, 'rgba(232,226,208,.4)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 276, w: 88, h: 30, label: G.haptics.on ? G.i18n.t('on') : 'DESLIGADA', size: 9, disabled: !vibOk,
      onClick: function () {
        G.haptics.on = !G.haptics.on;
        G.settings.set('vibrate', G.haptics.on);
        G.haptics.pulse(30);
        G.audio.sfx('click');
      }
    });

    /* idioma */
    txt(ctx, G.i18n.t('language'), lx, 342, 13, INK, 'left', true);
    txt(ctx, G.i18n.lang === 'en' ? 'English' : G.i18n.t('lang_name'), lx, 358, 10, 'rgba(232,226,208,.4)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 328, w: 88, h: 30, label: G.i18n.lang === 'en' ? 'EN' : 'PT', size: 10,
      onClick: function () { G.i18n.setLang(G.i18n.lang === 'en' ? 'pt' : 'en'); G.audio.sfx('click'); }
    });

    /* apagar progresso */
    txt(ctx, G.i18n.t('progress'), lx, 388, 13, INK, 'left', true);
    txt(ctx, G.store.read() ? G.i18n.t('has_save') : G.i18n.t('no_save_device'), lx, 404, 10, 'rgba(232,226,208,.4)', 'left', false, 400);
    UI.button(ctx, {
      x: 640, y: 370, w: 116, h: 30, size: 9,
      label: UI.confirmClear ? G.i18n.t('confirm_erase') : 'APAGAR',
      onClick: function () {
        if (!G.store.read()) { UI.settingsMsg = G.i18n.t('nothing_erase'); UI.settingsMsgT = 2; return; }
        if (!UI.confirmClear) { UI.confirmClear = true; return; }
        G.store.clear();
        UI.confirmClear = false;
        UI.settingsMsg = 'progresso apagado';
        UI.settingsMsgT = 2;
        G.audio.sfx('death');
      }
    });
    if (UI.settingsMsgT > 0) {
      txt(ctx, UI.settingsMsg, W / 2, 404, 11, '#e8c46a', 'center', false, 700);
    }

    UI.button(ctx, {
      x: W / 2 - 90, y: 440, w: 180, h: 36, label: G.i18n.t('back'), size: 13,
      onClick: function () { UI.confirmClear = false; UI.screen = 'title'; }
    });
    txt(ctx, G.i18n.t('settings_back_hint'), W / 2, 496, 10, 'rgba(232,226,208,.3)', 'center', false, 400);
  }

  /* ---------------- multiplayer (co-op por código) ---------------- */
  UI.mpMode = 'menu';
  UI.mpCode = '';
  UI.mpStatus = '';
  UI.mpClass = 'guerreiro';

  function drawMultiplayer(ctx, t) {
    A.background(ctx, G.STAGES[2], t * 8);
    ctx.fillStyle = 'rgba(6,5,12,.84)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 140, 60, W - 280, H - 120);
    txtGlow(ctx, G.i18n.t('multiplayer'), W / 2, 112, 30, GOLD, 'rgba(143,123,255,.6)', 'center');
    txt(ctx, G.i18n.t('mp_desc'), W / 2, 138, 12, 'rgba(232,226,208,.65)', 'center', false, 400);

    // classe
    txt(ctx, G.i18n.t('mp_class') + ': ' + G.i18n.clsName(UI.mpClass), W / 2, 170, 13, INK, 'center', true);
    UI.button(ctx, { x: W / 2 - 160, y: 182, w: 100, h: 30, label: G.i18n.clsName('guerreiro'), size: 10, onClick: function () { UI.mpClass = 'guerreiro'; } });
    UI.button(ctx, { x: W / 2 - 50, y: 182, w: 100, h: 30, label: G.i18n.clsName('mago'), size: 10, onClick: function () { UI.mpClass = 'mago'; } });
    UI.button(ctx, { x: W / 2 + 60, y: 182, w: 100, h: 30, label: G.i18n.clsName('ladino'), size: 10, onClick: function () { UI.mpClass = 'ladino'; } });

    if (UI.mpMode === 'menu') {
      UI.button(ctx, {
        x: W / 2 - 150, y: 240, w: 300, h: 46, label: G.i18n.t('mp_host'), size: 14, sub: G.i18n.t('mp_host_sub'),
        onClick: function () {
          UI.mpMode = 'host';
          UI.mpStatus = G.i18n.t('mp_connecting');
          G.net.onStatus = function (s) { UI.mpStatus = s; };
          if (G.net.available()) G.net.host(UI.mpClass);
          G.net.startLobbyHost(UI.mpClass);
        }
      });
      UI.button(ctx, {
        x: W / 2 - 150, y: 296, w: 300, h: 46, label: G.i18n.t('mp_join'), size: 14, sub: G.i18n.t('mp_join_sub'),
        onClick: function () {
          UI.mpMode = 'join';
          UI.mpStatus = G.i18n.t('mp_connecting');
          G.net.onStatus = function (s) { UI.mpStatus = s; };
          G.net.startLobbyJoin();
        }
      });
    } else if (UI.mpMode === 'host') {
      txt(ctx, G.i18n.t('mp_your_code'), W / 2, 250, 12, 'rgba(232,226,208,.6)', 'center');
      txt(ctx, G.net.code || '...', W / 2, 282, 20, GOLD, 'center', true);
      txt(ctx, G.i18n.t('mp_share_code'), W / 2, 304, 11, 'rgba(232,226,208,.5)', 'center');
      txt(ctx, UI.mpStatus || G.net.status || '', W / 2, 340, 12, '#d8d0ff', 'center');
      var canStart = !!(G.net.conn && G.net.conn.open);
      UI.button(ctx, {
        x: W / 2 - 120, y: 360, w: 240, h: 44, label: G.i18n.t('mp_start'), size: 14,
        disabled: !canStart,
        onClick: function () {
          var remoteCls = G.net.remoteCls || 'guerreiro';
          G.net.send({ type: 'start', stageIndex: 0, hostCls: UI.mpClass, guestCls: remoteCls });
          G.net.ready = true;
          G.game.newRun(UI.mpClass, null, { mp: true, role: 'host', remoteCls: remoteCls });
          if (G.game.run) G.game.run.remoteInput = G.net.remoteInput || G.game.run.remoteInput;
          UI.screen = 'play';
          G.game.paused = false;
        }
      });
    } else if (UI.mpMode === 'join') {
      txt(ctx, G.i18n.t('mp_list'), W / 2, 250, 14, GOLD, 'center', true);
      txt(ctx, UI.mpStatus || '', W / 2, 272, 12, '#d8d0ff', 'center');
      var hosts = G.net.hosts || [];
      for (var hi = 0; hi < hosts.length; hi++) {
        var h = hosts[hi];
        UI.button(ctx, {
          x: W / 2 - 160, y: 292 + hi * 36, w: 320, h: 26,
          label: (h.code || '?') + '  ·  ' + G.i18n.clsName(h.cls || 'guerreiro'),
          size: 11,
          onClick: function () { UI.mpCode = h.code; G.audio.sfx('click'); }
        });
      }
      if (!hosts.length) txt(ctx, G.i18n.t('mp_none'), W / 2, 310, 12, 'rgba(232,226,208,.5)', 'center');
      UI.button(ctx, {
        x: W / 2 + 5, y: 320, w: 145, h: 40, label: G.i18n.t('mp_connect'), size: 11,
        disabled: !UI.mpCode,
        onClick: function () {
          UI.mpStatus = G.i18n.t('mp_connecting');
          G.net.onStatus = function (s) { UI.mpStatus = s; };
          G.net.onData = function (data) {
            if (data && data.type === 'snap' && G.game.run) G.game.run.snapshotPending = data.snap;
          };
          G.net.onStart = function (data) {
            var guestCls = data.guestCls || UI.mpClass;
            G.game.newRun(guestCls, null, { mp: true, role: 'guest', remoteCls: data.hostCls || 'guerreiro' });
            // load stage from host
            G.game.loadStage(data.stageIndex || 0, true);
            UI.screen = 'play';
            G.game.paused = false;
          };
          G.net.join(UI.mpCode, UI.mpClass);
        }
      });
      txt(ctx, G.i18n.t('mp_wait_host'), W / 2, 390, 11, 'rgba(232,226,208,.45)', 'center');
    }

    txt(ctx, G.i18n.t('mp_note'), W / 2, 430, 10, 'rgba(232,226,208,.4)', 'center');
    UI.button(ctx, { x: W / 2 - 90, y: H - 74, w: 180, h: 38, label: G.i18n.t('back'), size: 13, onClick: function () { G.net.disconnect(); UI.screen = 'title'; } });
  }

  /* ---------------- como jogar / créditos ---------------- */
  function drawHelp(ctx, t) {
    A.background(ctx, G.STAGES[3], t * 8);
    ctx.fillStyle = 'rgba(6,5,12,.82)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 110, 66, W - 220, H - 150);
    txtGlow(ctx, G.i18n.t('how_to_play'), W / 2, 118, 30, GOLD, 'rgba(232,196,106,.6)', 'center');

    var lines = [
      [G.i18n.t('help_move'), G.i18n.t('move_help')],
      [G.i18n.t('help_jump'), G.i18n.t('jump_help')],
      ['ARREMESSAR', 'J ou X   (segure para carregar o arremesso)'],
      [G.i18n.t('skill'), 'K ou C   (custa mana)'],
      ['ESQUIVA', 'L ou SHIFT'],
      [G.i18n.t('consumables'), G.i18n.t('msg_potion')+' / '+G.i18n.t('msg_mana')+'  (1 / 2)'],
      [G.i18n.t('inventory'), 'I ou TAB'],
      [G.i18n.t('paused'), 'ESC ou P']
    ];
    for (var i = 0; i < lines.length; i++) {
      var y = 168 + i * 34;
      txt(ctx, lines[i][0], 190, y, 14, GOLD, 'left', false, 700);
      txt(ctx, lines[i][1], 330, y, 14, 'rgba(232,226,208,.78)', 'left', false, 400);
    }

    txt(ctx, G.i18n.t('help_l1'), W / 2, 440, 12, 'rgba(232,226,208,.6)', 'center', false, 400);
    txt(ctx, G.i18n.t('help_l2'), W / 2, 460, 12, 'rgba(232,226,208,.6)', 'center', false, 400);
    txt(ctx, G.i18n.t('help_l3'), W / 2, 480, 12, 'rgba(232,226,208,.6)', 'center', false, 400);

    UI.button(ctx, { x: W / 2 - 90, y: H - 74, w: 180, h: 40, label: G.i18n.t('back'), size: 14, onClick: function () { UI.screen = 'title'; } });
  }

  function drawCredits(ctx, t) {
    A.background(ctx, G.STAGES[4], t * 8);
    ctx.fillStyle = 'rgba(6,5,12,.85)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 180, 90, W - 360, H - 200);
    txtGlow(ctx, G.i18n.t('credits'), W / 2, 148, 32, GOLD, 'rgba(232,196,106,.6)', 'center');
    txt(ctx, 'LÂMINA ARCANA', W / 2, 208, 20, INK, 'center', true);
    txt(ctx, G.i18n.t('cred_1'), W / 2, 234, 13, 'rgba(232,226,208,.6)', 'center', false, 400);
    txt(ctx, G.i18n.t('cred_2'), W / 2, 256, 13, 'rgba(232,226,208,.6)', 'center', false, 400);
    txt(ctx, G.i18n.t('cred_3'), W / 2, 278, 11, 'rgba(232,226,208,.45)', 'center', false, 400);
    txt(ctx, G.i18n.t('cred_4'), W / 2, 300, 12, 'rgba(232,226,208,.42)', 'center', false, 400);
    txt(ctx, G.i18n.t('cred_5'), W / 2, 322, 12, 'rgba(232,226,208,.42)', 'center', false, 400);
    UI.button(ctx, { x: W / 2 - 90, y: H - 92, w: 180, h: 40, label: G.i18n.t('back'), size: 14, onClick: function () { UI.screen = 'title'; } });
  }

  /* ---------------- HUD ---------------- */
  /* ---------------- HUD ---------------- */
  UI.bagTab = 'weapon';
  UI.bagPage = 0;
  UI.shopPage = 0;
  UI.invFrom = 'play';
  UI.msg = '';
  UI.msgT = 0;

  function bar(ctx, x, y, w, h, v, max, c1, c2, back) {
    ctx.fillStyle = back || 'rgba(0,0,0,.58)';
    A.rr(ctx, x, y, w, h, 3); ctx.fill();
    var pct = G.clamp(v / Math.max(1, max), 0, 1);
    if (pct > 0) {
      ctx.fillStyle = c1;
      A.rr(ctx, x + 1, y + 1, Math.max(0, (w - 2) * pct), h - 2, 2); ctx.fill();
      if (c2) {
        ctx.fillStyle = A.rgba(c2, 0.55);
        A.rr(ctx, x + 1, y + 1, Math.max(0, (w - 2) * pct), Math.max(1, (h - 2) * 0.42), 2); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(232,196,106,.26)'; ctx.lineWidth = 1;
    A.rr(ctx, x, y, w, h, 3); ctx.stroke();
  }

  function starShape(ctx, cx, cy, r, fill, stroke) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var rr = i % 2 === 0 ? r : r * 0.45;
      var px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); }
  }

  function elChip(ctx, x, y, el) {
    var c = G.elementColor(el);
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x + 4, y, 4, 0, TAU); ctx.fill();
    txt(ctx, G.elementLabel(el).toUpperCase(), x + 12, y + 4, 9, c, 'left', false, 700);
  }

  function heart(ctx, x, y, s, frac) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 16, s / 16);
    function path() {
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(-2, -2, -9, -1, -9, 4);
      ctx.bezierCurveTo(-9, 9, -3, 12, 0, 15);
      ctx.bezierCurveTo(3, 12, 9, 9, 9, 4);
      ctx.bezierCurveTo(9, -1, 2, -2, 0, 4);
    }
    path();
    ctx.fillStyle = 'rgba(28,12,20,.92)';
    ctx.fill();
    if (frac > 0) {
      ctx.save();
      path(); ctx.clip();
      var h = 18 * G.clamp(frac, 0, 1);
      ctx.fillStyle = frac >= 0.34 ? '#c9303f' : '#8c1f2c';
      ctx.fillRect(-10, 16 - h, 20, h);
      ctx.fillStyle = 'rgba(255,140,150,.35)';
      ctx.fillRect(-7, 16 - h, 4, h);
      ctx.restore();
    }
    path();
    ctx.strokeStyle = 'rgba(232,196,106,.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  function drawHUD(ctx, run) {
    var p = run.player;
    var st = p.stats || G.GAME_stats(p);
    var t = G.time || 0;
    var cls = G.CLASSES[p.cls];

    /* vida em corações + mana + arma (lado esquerdo, abaixo do botão da mochila) */
    panel(ctx, 66, 10, 376, 70, { r: 12, fill: 'rgba(8,6,14,.62)', inner: false });
    var hearts = 10, per = p.maxHp / hearts;
    for (var hI = 0; hI < hearts; hI++) {
      heart(ctx, 88 + hI * 25, 22, 18, G.clamp((p.hp - hI * per) / per, 0, 1));
    }
    txt(ctx, Math.ceil(Math.max(0, p.hp)) + ' / ' + p.maxHp, 426, 36, 10, '#ffb3bd', 'right', false, 700);
    bar(ctx, 86, 48, 340, 5, p.mp, p.maxMp, '#3a5fd8', '#5fa8ff');
    txt(ctx, p.weapon.name, 86, 68, 10, (G.RARITY[p.weapon.rarity] || {}).color || INK, 'left', false, 700);
    txt(ctx, '❤ ' + p.potions + '  ◆ ' + p.manaPotions, 426, 68, 10, '#ff8a9a', 'right', false, 700);
    if (st.synergy) txt(ctx, 'SINERGIA ' + G.elementLabel(st.synergyEl).toUpperCase(), 86, 44, 8, G.elementColor(st.synergyEl), 'left', false, 700);

    /* ouro / fase / estrelas */
    panel(ctx, W - 226, 10, 216, 70, { r: 12, fill: 'rgba(8,6,14,.62)', inner: false });
    txt(ctx, G.i18n.t('result_gold'), W - 212, 30, 8, 'rgba(232,226,208,.5)');
    txt(ctx, '' + p.gold, W - 212, 50, 18, GOLD, 'left', true);
    txt(ctx, run.stage.id + '. ' + run.stage.name, W - 24, 30, 8, 'rgba(232,226,208,.7)', 'right', false, 700);
    txt(ctx, 'ABATES ' + run.kills, W - 24, 46, 8, 'rgba(232,226,208,.5)', 'right');
    var got = (run.starsMap && run.starsMap[run.stage.id]) || 0;
    for (var s = 0; s < 3; s++) {
      starShape(ctx, W - 190 + s * 20, 61, 8, s < got ? GOLD : 'rgba(255,255,255,.10)', 'rgba(232,196,106,.35)');
    }
    txt(ctx, 'CHAVES ' + (function () { var kk = 0; for (var k in p.keysHeld) kk += p.keysHeld[k]; return kk; })(), W - 24, 74, 7, 'rgba(232,226,208,.4)', 'right');

    /* carga do arremesso */
    if (p.charge > 0.15 && !p.dead) {
      var cw = 300, cx = W / 2 - cw / 2, cy = H - 16;
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      A.rr(ctx, cx, cy, cw, 7, 3); ctx.fill();
      ctx.fillStyle = p.charge >= 0.55 ? '#ffd75e' : '#8f7bff';
      A.rr(ctx, cx, cy, cw * G.clamp(p.charge / 1.25, 0, 1), 7, 3); ctx.fill();
    }

    /* chefe */
    if (run.boss && !run.boss.dead) {
      var b = run.boss, bw = 560, bxx = W / 2 - bw / 2, byy = 132;
      txt(ctx, b.name, W / 2, byy - 6, 12, '#ff8a8a', 'center', true, 700);
      bar(ctx, bxx, byy, bw, 14, b.hp, b.maxHp, '#8c1f2c', '#ff4a4a');
    }

    /* avisos */
    if (run.toastT > 0 && run.toast) {
      var a = G.clamp(run.toastT, 0, 1);
      ctx.globalAlpha = a;
      txtGlow(ctx, run.toast, W / 2, H * 0.30, 26, GOLD, 'rgba(143,123,255,.6)', 'center');
      if (run.toast2) txt(ctx, run.toast2, W / 2, H * 0.30 + 24, 12, 'rgba(232,226,208,.72)', 'center');
      ctx.globalAlpha = 1;
    }
  }

  /* fallback caso a UI seja desenhada antes do motor calcular */
  G.GAME_stats = function (p) { return p.stats || { def: 0, speed: p.speed || 200, jump: 700, crit: 0.05 }; };

  /* ---------------- pausa ---------------- */
  function drawPause(ctx, run) {
    ctx.fillStyle = 'rgba(4,3,8,.66)';
    ctx.fillRect(0, 0, W, H);
    panel(ctx, W / 2 - 190, H / 2 - 190, 380, 370);
    txtGlow(ctx, 'PAUSADO', W / 2, H / 2 - 140, 34, GOLD, 'rgba(232,196,106,.5)', 'center');
    UI.button(ctx, {
      x: W / 2 - 120, y: H / 2 - 100, w: 240, h: 44, label: G.i18n.t('resume'), size: 16,
      onClick: function () { G.game.paused = false; }
    });
    UI.button(ctx, {
      x: W / 2 - 120, y: H / 2 - 48, w: 240, h: 44, label: G.i18n.t('inventory_build'), size: 13,
      onClick: function () { UI.invFrom = 'play'; UI.bagTab = 'weapon'; UI.bagPage = 0; UI.screen = 'inventory'; G.game.paused = false; }
    });
    UI.button(ctx, {
      x: W / 2 - 120, y: H / 2 + 4, w: 240, h: 44, label: G.i18n.t('map_title'), size: 13,
      onClick: function () { UI._mapFrom = 'pause'; G.game.paused = false; UI.screen = 'map'; }
    });
    UI.button(ctx, {
      x: W / 2 - 120, y: H / 2 + 56, w: 240, h: 44, label: G.audio.musicOn ? G.i18n.t('music_on') : G.i18n.t('music_off'), size: 13,
      onClick: function () { G.audio.setMusic(!G.audio.musicOn); }
    });
    UI.button(ctx, {
      x: W / 2 - 120, y: H / 2 + 108, w: 240, h: 44, label: 'SALVAR E SAIR', size: 13,
      onClick: function () { G.game.saveProgress(); G.game.paused = false; UI.screen = 'title'; G.audio.music('menu'); }
    });
  }

  /* ---------------- inventário / build ---------------- */
  function itemDef(kind, id) {
    if (kind === 'weapon') return G.WEAPONS[id];
    if (kind === 'armor') return G.ARMORS[id];
    return G.RINGS[id];
  }
  function itemRarity(def) { return (G.RARITY[def.rarity] || {}).color || INK; }

  function slotCard(ctx, x, y, w, h, label, def, kind) {
    ctx.fillStyle = def ? 'rgba(32,26,48,.92)' : 'rgba(16,13,26,.8)';
    ctx.strokeStyle = def ? itemRarity(def) : 'rgba(232,196,106,.22)';
    ctx.lineWidth = def ? 1.8 : 1.2;
    A.rr(ctx, x, y, w, h, 8); ctx.fill(); ctx.stroke();
    txt(ctx, label, x + 12, y + 18, 9, 'rgba(232,226,208,.45)', 'left', false, 400);
    if (!def) {
      txt(ctx, G.i18n.t('empty'), x + 12, y + 42, 13, 'rgba(232,226,208,.3)', 'left', false, 700);
      return;
    }
    txt(ctx, def.name, x + 12, y + 38, 12, itemRarity(def), 'left', false, 700);
    var sub = '';
    if (kind === 'weapon') sub = 'DANO ' + def.dmg + ' · ' + def.cd.toFixed(2) + 's · ' + (def.heavy ? 'PESADA' : def.style.toUpperCase());
    else if (kind === 'armor') sub = 'DEF ' + (def.def || 0) + (def.speedMul ? ' · VEL ' + Math.round((def.speedMul - 1) * 100) + '%' : '');
    else sub = def.desc || '';
    txt(ctx, sub, x + 12, y + 55, 9, 'rgba(232,226,208,.55)');
    if (def.element) elChip(ctx, x + w - 78, y + 16, def.element);
  }

  function statLine(ctx, x, y, label, value, col) {
    txt(ctx, label, x, y, 9, 'rgba(232,226,208,.5)');
    txt(ctx, value, x + 160, y, 11, col || INK, 'right', false, 700);
  }

  function drawInventory(ctx, run) {
    var p = run.player, st = p.stats;
    ctx.fillStyle = 'rgba(4,3,8,.82)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 28, 22, W - 56, H - 44);
    txtGlow(ctx, G.i18n.t('inventory_build'), W / 2, 58, 26, GOLD, 'rgba(232,196,106,.5)', 'center');
    txt(ctx, G.i18n.t('inventory_hint'), W / 2, 78, 11, 'rgba(232,226,208,.55)', 'center');
    txt(ctx, 'OURO ' + p.gold, W - 52, 58, 13, GOLD, 'right', false, 700);

    /* retrato e atributos */
    var lx = 48, ly = 98, lw = 268;
    ctx.fillStyle = 'rgba(10,8,18,.6)';
    A.rr(ctx, lx, ly, lw, 196, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(232,196,106,.2)'; ctx.lineWidth = 1; A.rr(ctx, lx, ly, lw, 196, 10); ctx.stroke();
    S.drawPortrait(ctx, S.playerSheet(p), lx + 18, ly + 8, 96, 180, 'idle', G.time || 0);
    txt(ctx, G.CLASSES[p.cls].name, lx + 124, ly + 30, 14, GOLD, 'left', true);
    txt(ctx, G.i18n.t('level') + ' ' + p.level, lx + 124, ly + 48, 10, 'rgba(232,226,208,.6)');
    txt(ctx, 'XP ' + p.xp + '/' + p.xpNext, lx + 124, ly + 62, 9, 'rgba(232,226,208,.45)');
    txt(ctx, G.i18n.t('hp_label') + ' ' + Math.ceil(p.hp) + '/' + p.maxHp, lx + 124, ly + 84, 10, '#ff8a9a');
    txt(ctx, 'MANA ' + Math.ceil(p.mp) + '/' + p.maxMp, lx + 124, ly + 100, 10, '#7fb8ff');
    txt(ctx, G.i18n.t('skill'), lx + 124, ly + 126, 9, 'rgba(232,226,208,.45)');
    txt(ctx, G.CLASSES[p.cls].skillName, lx + 124, ly + 142, 11, G.CLASSES[p.cls].palette.glow, 'left', false, 700);

    var sy = ly + 216;
    statLine(ctx, lx, sy, 'DANO TOTAL', '' + G.game.playerDamage(), '#ffd75e');
    statLine(ctx, lx, sy + 18, 'DEFESA', '' + Math.round(st.def), '#7fd0ff');
    statLine(ctx, lx, sy + 36, 'VELOCIDADE', '' + Math.round(st.speed), '#9acb62');
    statLine(ctx, lx, sy + 54, 'PULO', '' + Math.round(st.jump / 7), '#d8d0ff');
    statLine(ctx, lx, sy + 72, G.i18n.t('crit'), Math.round(st.crit * 100) + '%', '#ff9a5a');
    statLine(ctx, lx, sy + 90, 'PULO DUPLO', st.doubleJump ? 'SIM' : '—', st.doubleJump ? '#7fe08a' : 'rgba(232,226,208,.35)');
    if (st.regenHp) statLine(ctx, lx, sy + 108, 'REGEN. VIDA', '+' + st.regenHp + '/s', '#7fe08a');

    /* sinergia */
    var sgx = lx, sgy = sy + 128, sgw = lw, sgh = 82;
    var sc = st.synergy ? G.elementColor(st.synergyEl) : 'rgba(232,196,106,.22)';
    ctx.fillStyle = st.synergy ? A.rgba(st.synergyEl === 'neutro' ? '#cfc7b2' : G.elementColor(st.synergyEl), 0.14) : 'rgba(12,10,22,.7)';
    ctx.strokeStyle = sc; ctx.lineWidth = st.synergy ? 2 : 1;
    A.rr(ctx, sgx, sgy, sgw, sgh, 8); ctx.fill(); ctx.stroke();
    if (st.synergy) {
      txt(ctx, G.i18n.t('synergy_full'), sgx + 12, sgy + 22, 12, G.elementColor(st.synergyEl), 'left', false, 700);
      txt(ctx, G.elementLabel(st.synergyEl).toUpperCase() + ' · +75% DANO E DEFESA', sgx + 12, sgy + 40, 9, INK);
      txt(ctx, st.immune ? 'IMUNE A ' + st.immune.toUpperCase() : 'AURA ELEMENTAL ATIVA', sgx + 12, sgy + 56, 9, 'rgba(232,226,208,.6)');
      txt(ctx, G.i18n.t('synergy_hint'), sgx + 12, sgy + 72, 8, 'rgba(232,226,208,.45)');
    } else {
      txt(ctx, st.mixed ? 'ELEMENTOS MISTURADOS' : 'MONTE UMA SINERGIA', sgx + 12, sgy + 22, 12, st.mixed ? '#ff9a5a' : GOLD, 'left', false, 700);
      txt(ctx, st.mixed ? G.i18n.t('mixed_penalty') : G.i18n.t('synergy_use'), sgx + 12, sgy + 40, 9, 'rgba(232,226,208,.55)');
      txt(ctx, G.i18n.t('synergy_bonus'), sgx + 12, sgy + 58, 8, 'rgba(232,226,208,.4)');
    }

    /* slots equipados */
    var sx = 336, sw = 274;
    txt(ctx, G.i18n.t('equipped'), sx, 96, 10, 'rgba(232,226,208,.5)');
    slotCard(ctx, sx, 104, sw, 74, 'ARMADURA / CAPA', G.ARMORS[p.armorId], 'armor');
    slotCard(ctx, sx, 186, sw, 74, G.i18n.t('weapon_slot'), G.WEAPONS[p.weaponId], 'weapon');
    slotCard(ctx, sx, 268, sw, 74, G.i18n.t('ring_slot'), p.ringId ? G.RINGS[p.ringId] : null, 'ring');
    if (p.ringId && UI.button(ctx, { x: sx, y: 348, w: sw, h: 28, label: 'REMOVER ANEL', size: 9, onClick: function () { G.game.equipRing(null); } })) { }

    txt(ctx, 'ARMA: ' + G.WEAPONS[p.weaponId].name, sx, 396, 9, 'rgba(232,226,208,.5)');
    txt(ctx, 'estilo ' + G.WEAPONS[p.weaponId].style + ' · ' + (G.WEAPONS[p.weaponId].heavy ? G.i18n.t('breaks') : G.i18n.t('no_breaks')), sx, 412, 9, 'rgba(232,226,208,.38)');
    elChip(ctx, sx, 430, G.WEAPONS[p.weaponId].element);

    /* mochila */
    var rx = 632, rw = 276;
    var tabs = [['weapon', G.i18n.t('weapons')], ['armor', G.i18n.t('armors')], ['ring', G.i18n.t('rings')]];
    for (var i = 0; i < tabs.length; i++) {
      var tr = { x: rx + i * 92, y: 92, w: 88, h: 26 };
      var on = UI.bagTab === tabs[i][0];
      ctx.fillStyle = on ? 'rgba(232,196,106,.22)' : 'rgba(16,13,26,.9)';
      ctx.strokeStyle = on ? GOLD : 'rgba(232,196,106,.25)';
      ctx.lineWidth = on ? 2 : 1;
      A.rr(ctx, tr.x, tr.y, tr.w, tr.h, 6); ctx.fill(); ctx.stroke();
      txt(ctx, tabs[i][1], tr.x + tr.w / 2, tr.y + 17, 9, on ? '#fff4d0' : 'rgba(232,226,208,.6)', 'center', false, 700);
      if (over(tr) && clicked(tr)) { UI.bagTab = tabs[i][0]; UI.bagPage = 0; }
    }

    var bag = UI.bagTab === 'weapon' ? p.bagWeapons : (UI.bagTab === 'armor' ? p.bagArmors : p.bagRings);
    var perPage = 8, pages = Math.max(1, Math.ceil(bag.length / perPage));
    UI.bagPage = G.clamp(UI.bagPage, 0, pages - 1);
    var start = UI.bagPage * perPage;
    for (var k = 0; k < perPage; k++) {
      var idx = start + k;
      if (idx >= bag.length) break;
      if (UI.bagTab === 'ring' && bag.length === 0) break;
      var id = bag[idx];
      var def = itemDef(UI.bagTab, id);
      if (!def) continue;
      var col = k % 2, row = Math.floor(k / 2);
      var card = { x: rx + col * 140, y: 128 + row * 62, w: 132, h: 54 };
      var eq = (UI.bagTab === 'weapon' && p.weaponId === id) || (UI.bagTab === 'armor' && p.armorId === id) || (UI.bagTab === 'ring' && p.ringId === id);
      var hot = over(card);
      ctx.fillStyle = eq ? A.rgba(itemRarity(def), 0.16) : (hot ? 'rgba(52,42,74,.95)' : 'rgba(18,14,30,.9)');
      ctx.strokeStyle = eq ? itemRarity(def) : (hot ? '#fff' : 'rgba(232,196,106,.2)');
      ctx.lineWidth = eq ? 2 : 1;
      A.rr(ctx, card.x, card.y, card.w, card.h, 7); ctx.fill(); ctx.stroke();
      txt(ctx, def.name, card.x + 8, card.y + 18, 9, itemRarity(def), 'left', false, 700);
      var sub2 = UI.bagTab === 'weapon' ? 'DANO ' + def.dmg : (UI.bagTab === 'armor' ? 'DEF ' + (def.def || 0) : (def.desc || ''));
      txt(ctx, sub2, card.x + 8, card.y + 32, 8, 'rgba(232,226,208,.5)');
      txt(ctx, eq ? G.i18n.t('equipped') : (def.element ? G.elementLabel(def.element).toUpperCase() : ''), card.x + 8, card.y + 46, 8, eq ? GOLD : G.elementColor(def.element || 'neutro'));
      if (hot && clicked(card)) {
        if (UI.bagTab === 'weapon') G.game.equipWeapon(id);
        else if (UI.bagTab === 'armor') G.game.equipArmor(id);
        else G.game.equipRing(id);
      }
    }
    if (!bag.length) txt(ctx, G.i18n.t('nothing_here'), rx + rw / 2, 200, 10, 'rgba(232,226,208,.4)', 'center');

    if (pages > 1) {
      if (UI.button(ctx, { x: rx, y: 386, w: 60, h: 24, label: '◀', size: 11, onClick: function () { UI.bagPage = Math.max(0, UI.bagPage - 1); } })) { }
      txt(ctx, (UI.bagPage + 1) + ' / ' + pages, rx + rw / 2, 403, 9, 'rgba(232,226,208,.5)', 'center');
      if (UI.button(ctx, { x: rx + rw - 60, y: 386, w: 60, h: 24, label: '▶', size: 11, onClick: function () { UI.bagPage = Math.min(pages - 1, UI.bagPage + 1); } })) { }
    }

    UI.button(ctx, {
      x: W / 2 - 100, y: H - 62, w: 200, h: 38, label: G.i18n.t('back'), size: 13,
      onClick: function () {
        G.game.saveProgress();
        if (UI.invFrom === 'title') { UI.screen = 'title'; G.game.paused = false; G.audio.music('menu'); }
        else { UI.screen = 'play'; G.game.paused = false; }
      }
    });
  }

  /* ---------------- loja ---------------- */
  function drawShop(ctx, run) {
    var p = run.player;
    ctx.fillStyle = 'rgba(4,3,8,.8)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 40, 28, W - 80, H - 56);
    txtGlow(ctx, 'MERCADOR SOMBRIO', W / 2, 72, 28, GOLD, 'rgba(232,196,106,.5)', 'center');
    txt(ctx, 'OURO: ' + p.gold, W / 2, 96, 13, GOLD, 'center', false, 700);
    txt(ctx, G.i18n.t('shop_hint'), W / 2, 112, 9, 'rgba(232,226,208,.45)', 'center');

    var items = G.shopForStage(run.stageIndex);
    var perPage = 8, pages = Math.max(1, Math.ceil(items.length / perPage));
    UI.shopPage = G.clamp(UI.shopPage, 0, pages - 1);
    var start = UI.shopPage * perPage;
    for (var i = 0; i < perPage; i++) {
      var idx = start + i;
      if (idx >= items.length) break;
      var it = items[idx];
      var def = it.kind === 'consumable' ? G.CONSUMABLES[it.id] : itemDef(it.kind, it.id);
      if (!def) continue;
      var col = i % 4, row = Math.floor(i / 4);
      var card = { x: 66 + col * 212, y: 132 + row * 108, w: 196, h: 96 };
      var can = p.gold >= it.price;
      var hot = over(card);
      var colr = it.kind === 'consumable' ? (it.id === 'potion' ? '#ff6a8a' : '#5fa8ff') : itemRarity(def);
      ctx.fillStyle = hot ? (can ? 'rgba(48,38,66,.96)' : 'rgba(40,20,24,.96)') : 'rgba(18,14,28,.92)';
      ctx.strokeStyle = hot ? (can ? GOLD : '#ff7777') : A.rgba(colr, 0.4);
      ctx.lineWidth = hot ? 2 : 1.2;
      A.rr(ctx, card.x, card.y, card.w, card.h, 8); ctx.fill(); ctx.stroke();
      txt(ctx, def.name, card.x + 10, card.y + 22, 11, colr, 'left', false, 700);
      var desc = it.kind === 'consumable' ? (it.id === 'potion' ? G.i18n.t('heal_desc') : G.i18n.t('mana_desc'))
        : (it.kind === 'weapon' ? 'DANO ' + def.dmg + ' · ' + def.type : (it.kind === 'armor' ? 'DEF ' + (def.def || 0) : (def.desc || '')));
      txt(ctx, desc, card.x + 10, card.y + 40, 8, 'rgba(232,226,208,.5)');
      if (it.kind !== 'consumable') elChip(ctx, card.x + 10, card.y + 54, def.element);
      txt(ctx, it.price + ' OURO', card.x + 10, card.y + 80, 11, can ? GOLD : '#ff7777', 'left', false, 700);
      if (it.kind === 'consumable') {
        txt(ctx, 'tem ' + (it.id === 'potion' ? p.potions : p.manaPotions), card.x + card.w - 10, card.y + 80, 9, 'rgba(232,226,208,.5)', 'right');
      }
      if (hot && clicked(card)) {
        if (!can) { UI.msg = G.i18n.t('no_gold'); UI.msgT = 1.8; G.audio.sfx('click'); }
        else {
          p.gold -= it.price;
          if (it.kind === 'consumable') {
            if (it.id === 'potion') p.potions++; else p.manaPotions++;
          } else if (it.kind === 'weapon') {
            if (p.bagWeapons.indexOf(it.id) < 0) p.bagWeapons.push(it.id);
            G.game.equipWeapon(it.id);
          } else if (it.kind === 'armor') {
            if (p.bagArmors.indexOf(it.id) < 0) p.bagArmors.push(it.id);
            G.game.equipArmor(it.id);
          } else {
            if (p.bagRings.indexOf(it.id) < 0) p.bagRings.push(it.id);
            G.game.equipRing(it.id);
          }
          UI.msg = 'COMPRADO: ' + def.name; UI.msgT = 2;
          G.audio.sfx('chest');
          G.game.saveProgress();
        }
      }
    }

    if (pages > 1) {
      if (UI.button(ctx, { x: 60, y: H - 96, w: 56, h: 26, label: '◀', size: 11, onClick: function () { UI.shopPage = Math.max(0, UI.shopPage - 1); } })) { }
      txt(ctx, (UI.shopPage + 1) + ' / ' + pages, 90, H - 78, 9, 'rgba(232,226,208,.5)', 'center');
      if (UI.button(ctx, { x: 120, y: H - 96, w: 56, h: 26, label: '▶', size: 11, onClick: function () { UI.shopPage = Math.min(pages - 1, UI.shopPage + 1); } })) { }
    }

    if (UI.msgT > 0) txt(ctx, UI.msg, W / 2, H - 104, 12, GOLD, 'center', false, 700);

    UI.button(ctx, {
      x: W / 2 - 120, y: H - 74, w: 240, h: 40, label: 'CONTINUAR JORNADA', size: 13,
      onClick: function () { UI.msg = ''; UI.msgT = 0; UI.screen = 'play'; G.game.paused = false; }
    });
  }

  /* ---------------- resultado da fase ---------------- */
  function drawResults(ctx, run) {
    var res = run.results;
    if (!res) return;
    ctx.fillStyle = 'rgba(4,3,8,.78)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, W / 2 - 280, 66, 560, 408);
    txtGlow(ctx, G.i18n.t('stage_clear'), W / 2, 116, 30, GOLD, 'rgba(232,196,106,.6)', 'center');
    txt(ctx, res.stageId + '. ' + res.stageName, W / 2, 138, 11, 'rgba(232,226,208,.6)', 'center');

    for (var i = 0; i < 3; i++) {
      starShape(ctx, W / 2 - 74 + i * 74, 196, 28, i < res.stars ? GOLD : 'rgba(255,255,255,.08)', 'rgba(232,196,106,.5)');
    }

    var checks = [
      ['INIMIGOS', res.kills + ' / ' + res.totalKills, res.kills >= res.totalKills * 0.8],
      [G.i18n.t('secrets'), res.secrets + ' / ' + res.totalSecrets, res.totalSecrets === 0 || res.secrets >= res.totalSecrets],
      [G.i18n.t('no_damage'), res.noDamage ? (G.i18n.lang==='en'?'YES':'SIM') : G.i18n.t('no_word'), res.noDamage]
    ];
    for (var k = 0; k < checks.length; k++) {
      var y = 252 + k * 26;
      txt(ctx, checks[k][0], W / 2 - 190, y, 11, 'rgba(232,226,208,.6)');
      txt(ctx, checks[k][1], W / 2 + 24, y, 11, checks[k][2] ? '#7fe08a' : 'rgba(232,226,208,.5)', 'right', false, 700);
      txt(ctx, checks[k][2] ? '✔' : '·', W / 2 + 54, y, 12, checks[k][2] ? '#7fe08a' : 'rgba(232,226,208,.3)');
    }

    txt(ctx, 'RECOMPENSA  +' + (res.reward || 0) + ' OURO', W / 2, 342, 13, GOLD, 'center', true);
    var total = 0;
    for (var s in run.starsMap) total += run.starsMap[s];
    txt(ctx, 'Estrelas na campanha: ' + total, W / 2, 364, 10, 'rgba(232,226,208,.5)', 'center');

    var last = run.stageIndex >= G.STAGES.length - 1;
    UI.button(ctx, {
      x: W / 2 - 140, y: 390, w: 280, h: 44, label: last ? G.i18n.t('final_campaign') : G.i18n.t('next_stage'), size: 15,
      onClick: function () {
        var st = run.stageIndex;
        G.game.nextStage();
        if (run.won) { UI.screen = 'win'; return; }
        if (run.stageIndex !== st) {
          UI.screen = 'play';
          G.game.paused = false;
          if (run.shopOpen) { run.shopOpen = false; UI.shopPage = 0; UI.screen = 'shop'; }
        }
      }
    });
    UI.button(ctx, {
      x: W / 2 - 100, y: 440, w: 200, h: 26, label: 'MENU PRINCIPAL', size: 9,
      onClick: function () { G.game.saveProgress(); G.game.run = null; UI.screen = 'title'; G.audio.music('menu'); }
    });
  }

  /* ---------------- fim / vitória ---------------- */
  function drawGameOver(ctx, run) {
    ctx.fillStyle = 'rgba(20,4,6,.76)'; ctx.fillRect(0, 0, W, H);
    txtGlow(ctx, G.i18n.t('game_over'), W / 2, 190, 56, '#ff6a6a', 'rgba(184,50,60,.7)', 'center');
    txt(ctx, 'O abismo reivindica mais uma alma...', W / 2, 226, 14, 'rgba(232,226,208,.6)', 'center');
    txt(ctx, G.i18n.t('level') + ' ' + run.player.level + '   ' + G.i18n.t('gold') + ' ' + run.player.gold + '   ' + G.i18n.t('kills') + ' ' + (run.player.kills || 0), W / 2, 270, 13, INK, 'center');
    UI.button(ctx, {
      x: W / 2 - 120, y: 320, w: 240, h: 48, label: G.i18n.t('retry'),
      onClick: function () { G.game.newRun(run.player.cls, G.store.read()); UI.screen = 'play'; G.game.paused = false; }
    });
    UI.button(ctx, {
      x: W / 2 - 120, y: 380, w: 240, h: 44, label: G.i18n.t('to_menu'), size: 15,
      onClick: function () { UI.screen = 'title'; G.audio.music('menu'); }
    });
  }

  function drawWin(ctx, run) {
    ctx.fillStyle = 'rgba(8,6,20,.78)'; ctx.fillRect(0, 0, W, H);
    txtGlow(ctx, G.i18n.t('victory'), W / 2, 160, 64, GOLD, 'rgba(232,196,106,.8)', 'center');
    txt(ctx, 'O Devorador foi selado. Lâmina Arcana silencia... por enquanto.', W / 2, 204, 14, 'rgba(232,226,208,.72)', 'center');
    txt(ctx, G.i18n.t('hero') + ': ' + G.i18n.clsName(run.player.cls) + '   ' + G.i18n.t('level') + ' ' + run.player.level, W / 2, 244, 14, INK, 'center');
    txt(ctx, 'Ouro ' + run.player.gold + '   Abates ' + (run.player.kills || 0), W / 2, 268, 13, GOLD, 'center');
    var total = 0;
    for (var s in run.starsMap) total += run.starsMap[s];
    for (var i = 0; i < 10; i++) {
      starShape(ctx, W / 2 - 220 + i * 48, 312, 14, i < total ? GOLD : 'rgba(255,255,255,.08)', 'rgba(232,196,106,.4)');
    }
    txt(ctx, 'ESTRELAS ' + total + ' / 30', W / 2, 344, 12, INK, 'center', false, 700);
    UI.button(ctx, {
      x: W / 2 - 120, y: 380, w: 240, h: 48, label: G.i18n.t('play_again'),
      onClick: function () { G.store.clear(); G.game.newRun(run.player.cls, null); UI.screen = 'play'; G.game.paused = false; }
    });
    UI.button(ctx, {
      x: W / 2 - 120, y: 436, w: 240, h: 38, label: G.i18n.t('to_menu'), size: 13,
      onClick: function () { UI.screen = 'title'; G.audio.music('menu'); }
    });
  }

  /* ---------------- mapa / viagem ---------------- */
  function drawMap(ctx, run) {
    ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 60, 44, W - 120, H - 88);
    txtGlow(ctx, G.i18n.t('map_title'), W / 2, 92, 30, GOLD, 'rgba(232,196,106,.45)', 'center');
    txt(ctx, G.i18n.t('map_hint2'), W / 2, 118, 12, 'rgba(232,226,208,.62)', 'center');

    var unlocked = (run && run.unlocked) || 1;
    var starsMap = (run && run.starsMap) || {};
    var cols = 5, cellW = 150, cellH = 118, gapX = 16, gapY = 18;
    var gridW = cols * cellW + (cols - 1) * gapX;
    var startX = (W - gridW) / 2;
    var startY = 150;

    for (var i = 0; i < G.STAGES.length; i++) {
      var st = G.STAGES[i];
      var col = i % cols;
      var row = Math.floor(i / cols);
      var x = startX + col * (cellW + gapX);
      var y = startY + row * (cellH + gapY);
      var open = i < unlocked;
      var current = run && run.stageIndex === i;
      var stars = starsMap[st.id] || 0;
      var hot = false;
      if (open) {
        var p = G.input.pointer;
        hot = p.x >= x && p.x <= x + cellW && p.y >= y && p.y <= y + cellH;
      }

      ctx.save();
      ctx.fillStyle = !open ? 'rgba(20,16,26,.72)' : (hot ? 'rgba(232,196,106,.16)' : (current ? 'rgba(143,123,255,.18)' : 'rgba(20,16,32,.88)'));
      ctx.strokeStyle = !open ? 'rgba(120,110,120,.35)' : (current ? 'rgba(232,196,106,.95)' : (hot ? 'rgba(232,196,106,.8)' : 'rgba(232,196,106,.35)'));
      ctx.lineWidth = current ? 2.4 : 1.6;
      A.rr(ctx, x, y, cellW, cellH, 10); ctx.fill(); ctx.stroke();
      ctx.restore();

      txt(ctx, 'FASE ' + st.id, x + cellW / 2, y + 24, 11, open ? GOLD : '#8a8490', 'center', true, 700);
      txt(ctx, st.name, x + cellW / 2, y + 46, 9, open ? INK : '#8a8490', 'center', false, 700);

      if (st.isBoss) txt(ctx, G.i18n.t('boss'), x + cellW / 2, y + 64, 9, open ? '#ff8a8a' : '#7a6a70', 'center', false, 700);
      else txt(ctx, open ? G.i18n.t('exploration') : G.i18n.t('locked'), x + cellW / 2, y + 64, 9, open ? 'rgba(232,226,208,.55)' : '#7a6a70', 'center');

      /* estrelas */
      var sx = x + cellW / 2 - 24;
      for (var k = 0; k < 3; k++) {
        ctx.fillStyle = k < stars ? '#ffd75e' : 'rgba(120,110,120,.45)';
        ctx.beginPath();
        var cx = sx + k * 24, cy = y + 88, r1 = 8, r2 = 3.5;
        for (var a = 0; a < 10; a++) {
          var ang = -Math.PI / 2 + a * Math.PI / 5;
          var rr = (a % 2 === 0) ? r1 : r2;
          ctx.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr);
        }
        ctx.closePath(); ctx.fill();
      }

      if (current) txt(ctx, G.i18n.t('current'), x + cellW / 2, y + 108, 8, '#cdb8ff', 'center', false, 700);

      if (open) {
        _btnRect.x = x; _btnRect.y = y; _btnRect.w = cellW; _btnRect.h = cellH;
        if (clicked(_btnRect)) {
          G.game.travel(i);
          UI.screen = 'play';
          G.game.paused = false;
          G.audio.sfx('click');
          return;
        }
      }
    }

    UI.button(ctx, {
      x: W / 2 - 110, y: H - 78, w: 220, h: 40, label: G.i18n.t('back'), size: 14,
      onClick: function () {
        /* se veio da pausa, volta ao jogo pausado; se veio do título, volta ao título */
        if (G.game.run && UI._mapFrom === 'pause') { UI.screen = 'play'; G.game.paused = true; }
        else { UI.screen = 'title'; G.game.paused = false; G.audio.music('menu'); }
      }
    });
  }

  /* ---------------- dispatcher ---------------- */
  UI.openShop = function () { UI.screen = 'shop'; };

  UI.update = function (dt) {
    var IN = G.input, run = G.game.run;
    if (UI.msgT > 0) UI.msgT = Math.max(0, UI.msgT - dt);

    if (UI.screen === 'play') {
      if (!run) return;
      if (run.results) { UI.screen = 'results'; return; }
      if (run.over) { UI.screen = 'gameover'; return; }
      if (run.won) { UI.screen = 'win'; return; }
      if (IN.justDown.pause) { G.game.paused = !G.game.paused; G.audio.sfx('click'); }
      if (IN.justDown.inventory && !G.game.paused) {
        UI.invFrom = 'play'; UI.bagTab = 'weapon'; UI.bagPage = 0;
        UI.screen = 'inventory'; G.audio.sfx('click'); return;
      }
      if (!G.game.paused) {
        if (IN.justDown.interact) G.game.interact();
        G.game.update(dt);
        if (run.results) { UI.screen = 'results'; return; }
      }
      if (run.shopOpen) { run.shopOpen = false; UI.shopPage = 0; UI.screen = 'shop'; }
      var p = run.player, cls = G.CLASSES[p.cls];
      if (IN.setSkillState) IN.setSkillState(1 - p.skillCd / cls.skillCd, p.skillCd <= 0 && p.mp >= cls.skillCost);
    } else if (UI.screen === 'shop') {
      if (IN.justDown.pause || IN.justDown.interact) { UI.msg = ''; UI.screen = 'play'; }
    } else if (UI.screen === 'inventory') {
      if (IN.justDown.pause || IN.justDown.inventory) {
        G.game.saveProgress();
        if (UI.invFrom === 'title') { UI.screen = 'title'; G.game.paused = false; G.audio.music('menu'); }
        else { UI.screen = 'play'; G.game.paused = false; }
      }
    } else if (UI.screen === 'map') {
      if (IN.justDown.pause) {
        if (UI._mapFrom === 'pause') { UI.screen = 'play'; G.game.paused = true; }
        else { UI.screen = 'title'; G.game.paused = false; G.audio.music('menu'); }
      }
    } else if (UI.screen === 'book') {
      if (UI.bookIndex) {
        if (IN.justDown.pause || IN.justDown.interact) UI.bookIndex = false;
      } else if (IN.justDown.left) UI.bookGo(-1);
      else if (IN.justDown.right) UI.bookGo(1);
      else if (IN.justDown.pause) UI.screen = 'title';
      if (UI.bookFlip > 0) UI.bookFlip = Math.max(0, UI.bookFlip - dt * 4);
    } else if (UI.screen === 'settings') {
      if (IN.justDown.pause) { UI.confirmClear = false; UI.screen = 'title'; }
      if (UI.settingsMsgT > 0) UI.settingsMsgT = Math.max(0, UI.settingsMsgT - dt);
    } else if (UI.screen === 'results') {
      if (IN.justDown.pause) UI.screen = 'title';
    }
  };

  UI.draw = function (ctx, t) {
    var run = G.game.run;
    if (UI._seenScreen !== UI.screen) {
      if (UI.screen === 'title') UI._save = G.store.read();
      UI._seenScreen = UI.screen;
    }
    switch (UI.screen) {
      case 'title': drawTitle(ctx, t); break;
      case 'modes': drawModes(ctx, t); break;
      case 'select': drawSelect(ctx, t); break;
      case 'levels': drawLevels(ctx, t); break;
      case 'story': drawStory(ctx, t); break;
      case 'help': drawHelp(ctx, t); break;
      case 'book': drawBook(ctx, t); break;
      case 'settings': drawSettings(ctx, t); break;
      case 'credits': drawCredits(ctx, t); break;
      case 'multiplayer': drawMultiplayer(ctx, t); break;
      case 'play':
        if (run) {
          G.game.draw(ctx);
          drawHUD(ctx, run);
          if (G.game.paused) drawPause(ctx, run);
        }
        break;
      case 'inventory':
      case 'bag':
        if (run) { G.game.draw(ctx); drawHUD(ctx, run); drawInventory(ctx, run); }
        break;
      case 'shop':
        if (run) { G.game.draw(ctx); drawHUD(ctx, run); drawShop(ctx, run); }
        break;
      case 'results':
        if (run) { G.game.draw(ctx); drawHUD(ctx, run); drawResults(ctx, run); }
        break;
      case 'gameover': if (run) { G.game.draw(ctx); drawGameOver(ctx, run); } break;
      case 'win': if (run) { G.game.draw(ctx); drawWin(ctx, run); } break;
      case 'map': if (run) { G.game.draw(ctx); drawHUD(ctx, run); drawMap(ctx, run); } break;
      default: drawTitle(ctx, t);
    }

    /* controles de toque só no gameplay — escondidos em menu, seleção,
       inventário, loja e pausa. */
    var touchOn = UI.screen === 'play' && !G.game.paused;
    if (UI._touchOn !== touchOn) {
      UI._touchOn = touchOn;
      if (touchOn) document.body.classList.add('in-game');
      else document.body.classList.remove('in-game');
    }
  };
})();

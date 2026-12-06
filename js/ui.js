/* LÂMINA ARCANA — interface (menus, HUD, loja) */
(function () {
  'use strict';
  var G = window.G, A = G.art;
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
    ctx.save();
    ctx.shadowColor = glow || color;
    ctx.shadowBlur = 18;
    txt(ctx, s, x, y, size, color, align, true, 700);
    ctx.restore();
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

  UI.button = function (ctx, o) {
    var r = { x: o.x, y: o.y, w: o.w, h: o.h };
    var hot = over(r) && !o.disabled;
    ctx.save();
    ctx.globalAlpha = o.disabled ? 0.4 : 1;
    var g = ctx.createLinearGradient(o.x, o.y, o.x, o.y + o.h);
    if (hot) { g.addColorStop(0, 'rgba(232,196,106,.30)'); g.addColorStop(1, 'rgba(232,196,106,.10)'); }
    else { g.addColorStop(0, 'rgba(28,22,42,.92)'); g.addColorStop(1, 'rgba(14,10,24,.92)'); }
    ctx.fillStyle = g;
    ctx.strokeStyle = hot ? 'rgba(232,196,106,.95)' : 'rgba(232,196,106,.4)';
    ctx.lineWidth = hot ? 2.4 : 1.6;
    A.rr(ctx, o.x, o.y, o.w, o.h, 8);
    ctx.fill(); ctx.stroke();

    txt(ctx, o.label, o.x + o.w / 2, o.y + (o.sub ? o.h * 0.46 : o.h * 0.63), o.size || 19,
      hot ? '#fff4d0' : INK, 'center', true, 700);
    if (o.sub) txt(ctx, o.sub, o.x + o.w / 2, o.y + o.h * 0.76, 11, 'rgba(232,226,208,.55)', 'center', false, 400);
    ctx.restore();

    if (hot && clicked(r) && !o.disabled) { if (o.onClick) o.onClick(); return true; }
    return false;
  };

  function closeScreen(ctx) {
    /* vinheta */
    var v = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.85);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,.75)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  /* ---------------- tela-título ---------------- */
  function drawTitle(ctx, t) {
    var st = G.STAGES[0];
    A.background(ctx, st, t * 16);
    A.ground(ctx, st, t * 16);
    for (var x = 0; x < W + 200; x += 210) {
      A.prop(ctx, x + 60 - ((t * 16) % 210), st.groundY, 'tombstone', x);
    }
    var v = ctx.createLinearGradient(0, 0, 0, H);
    v.addColorStop(0, 'rgba(6,5,12,.72)');
    v.addColorStop(0.5, 'rgba(6,5,12,.34)');
    v.addColorStop(1, 'rgba(6,5,12,.9)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);

    var titleY = 112 + Math.sin(t * 1.4) * 3;
    ctx.save();
    ctx.shadowColor = 'rgba(143,123,255,.85)';
    ctx.shadowBlur = 40;
    txt(ctx, 'LÂMINA', W / 2, titleY, 74, GOLD, 'center', true, 700);
    ctx.restore();
    ctx.save();
    ctx.shadowColor = 'rgba(184,50,60,.8)';
    ctx.shadowBlur = 30;
    txt(ctx, 'ARCANA', W / 2, titleY + 60, 58, '#d8cbb0', 'center', true, 700);
    ctx.restore();
    txt(ctx, 'O SELO DO ABISMO', W / 2, titleY + 88, 12, 'rgba(232,226,208,.6)', 'center', true, 400);

    var save = G.store.read();
    var hasSave = !!(save && save.player);
    var saveLabel = 'nenhum save encontrado';
    if (hasSave) {
      var cls = G.CLASSES[save.player.cls] || G.CLASSES.guerreiro;
      saveLabel = cls.name + ' · nível ' + (save.player.level || 1);
    }

    var bw = 300, bx = W / 2 - bw / 2, by = 226;

    UI.button(ctx, {
      x: bx, y: by, w: bw, h: 56, label: 'INICIAR', size: 21, sub: 'nova jornada',
      onClick: function () { UI.screen = 'select'; G.audio.resume(); }
    });
    UI.button(ctx, {
      x: bx, y: by + 64, w: bw, h: 48, label: 'CONTINUAR', size: 16, disabled: !hasSave, sub: saveLabel,
      onClick: function () {
        var s = G.store.read();
        if (!s || !s.player) return;
        G.game.newRun(s.player.cls || 'guerreiro', s);
        UI.screen = 'play';
      }
    });
    UI.button(ctx, {
      x: bx, y: by + 120, w: bw, h: 50, label: 'O LIVRO DO SELO', size: 15,
      sub: 'a história completa · 13 capítulos de páginas viráveis',
      onClick: function () { UI.bookPage = 0; UI.bookIndex = false; UI.bookFlip = 0; UI.screen = 'book'; }
    });
    UI.button(ctx, {
      x: bx, y: by + 180, w: 145, h: 38, label: 'CONFIGURAÇÕES', size: 10,
      onClick: function () { UI.confirmClear = false; UI.settingsMsgT = 0; UI.screen = 'settings'; }
    });
    UI.button(ctx, {
      x: bx + 155, y: by + 180, w: 145, h: 38, label: 'COMO JOGAR', size: 11,
      onClick: function () { UI.screen = 'help'; }
    });
    UI.button(ctx, {
      x: 20, y: H - 46, w: 116, h: 30, label: 'CRÉDITOS', size: 10,
      onClick: function () { UI.screen = 'credits'; }
    });

    txt(ctx, 'WASD / setas · ESPAÇO pula · J golpe · K magia · L esquiva', W / 2, H - 20, 11,
      'rgba(232,226,208,.4)', 'center', false, 400);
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
    A.humanoid(ctx, fake, {
      h: 96, pal: cls.palette,
      weapon: G.WEAPONS[cls.weapon],
      head: clsId === 'guerreiro' ? 'helmet' : (clsId === 'mago' ? 'wizard' : 'hood'),
      cape: clsId !== 'guerreiro', capeColor: cls.palette.cloth2
    });
  }

  function drawSelect(ctx, t) {
    A.background(ctx, G.STAGES[2], t * 10);
    ctx.fillStyle = 'rgba(6,5,12,.72)';
    ctx.fillRect(0, 0, W, H);

    txtGlow(ctx, 'ESCOLHA SEU HERÓI', W / 2, 78, 34, GOLD, 'rgba(143,123,255,.7)', 'center');
    txt(ctx, 'cada um tem uma habilidade única (K)', W / 2, 102, 12, 'rgba(232,226,208,.55)', 'center');

    var ids = ['guerreiro', 'mago', 'ladino'];
    for (var i = 0; i < ids.length; i++) {
      var cls = G.CLASSES[ids[i]];
      var cw = 268, ch = 348, cx = 60 + i * 292, cy = 128;
      var r = { x: cx, y: cy, w: cw, h: ch };
      var hot = over(r);

      ctx.save();
      var g = ctx.createLinearGradient(cx, cy, cx, cy + ch);
      g.addColorStop(0, hot ? 'rgba(40,32,62,.96)' : 'rgba(16,12,26,.92)');
      g.addColorStop(1, 'rgba(8,6,14,.96)');
      ctx.fillStyle = g;
      ctx.strokeStyle = hot ? cls.palette.glow : 'rgba(232,196,106,.28)';
      ctx.lineWidth = hot ? 2.6 : 1.5;
      A.rr(ctx, cx, cy, cw, ch, 14);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      txt(ctx, cls.name, cx + cw / 2, cy + 36, 23, hot ? '#fff4d0' : INK, 'center', true);
      txt(ctx, cls.tag, cx + cw / 2, cy + 55, 11, 'rgba(232,226,208,.5)', 'center', false, 400);

      previewUnit(ctx, ids[i], cx + cw / 2, cy + 196, t);

      var stats = [['VIDA', cls.hp, 160], ['MANA', cls.mp, 120], ['FORÇA', cls.str, 16], ['DESTREZA', cls.dex, 16], ['ARCANA', cls.int, 16]];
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
        G.audio.resume();
        G.game.newRun(ids[i], null);
        UI.screen = 'play';
      }
    }

    if (UI.button(ctx, { x: 20, y: H - 54, w: 120, h: 36, label: 'VOLTAR', size: 13, onClick: function () { UI.screen = 'title'; } })) return;
    txt(ctx, 'clique em um herói para começar', W / 2, H - 26, 12, 'rgba(232,226,208,.4)', 'center', false, 400);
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
      x: 78, y: navY, w: 112, h: 32, label: 'SUMÁRIO', size: 10,
      onClick: function () { UI.bookIndex = true; }
    });
    UI.button(ctx, {
      x: W - 190, y: navY, w: 112, h: 32, label: 'FECHAR', size: 10,
      onClick: function () { UI.bookIndex = false; UI.screen = 'title'; }
    });
    txt(ctx, 'FOLHA ' + (i + 1) + ' DE ' + total + '  ·  PÁGINAS ' + (i * 2 + 1) + '–' + (i * 2 + 2), W / 2, navY + 20, 11,
      'rgba(232,226,208,.62)', 'center', true, 400);
    txt(ctx, '← → viram a página · ESC fecha o livro', W / 2, 529, 10,
      'rgba(232,226,208,.3)', 'center', false, 400);
  }

  function drawBookIndex(ctx, chapters, t) {
    ctx.fillStyle = 'rgba(4,3,8,.72)';
    ctx.fillRect(0, 0, W, H);
    panel(ctx, 96, 34, W - 192, H - 96, { fill: 'rgba(18,13,10,.96)', stroke: 'rgba(232,196,106,.5)' });
    txtGlow(ctx, 'SUMÁRIO', W / 2, 72, 24, GOLD, 'rgba(232,196,106,.4)', 'center');
    txt(ctx, '"Crônicas de Vharen, escritas por quem ficou"', W / 2, 92, 10, 'rgba(232,226,208,.5)', 'center', true, 400);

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

    if (UI.button(ctx, { x: W / 2 - 70, y: H - 54, w: 140, h: 32, label: 'VOLTAR', size: 11, onClick: function () { UI.bookIndex = false; } })) return;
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
    txtGlow(ctx, 'CONFIGURAÇÕES', W / 2, 78, 26, GOLD, 'rgba(232,196,106,.45)', 'center');
    txt(ctx, 'preferências salvas neste aparelho', W / 2, 98, 10, 'rgba(232,226,208,.45)', 'center', false, 400);

    var lx = 212, tx = 452, tw = 176;

    /* música */
    txt(ctx, 'MÚSICA', lx, 138, 13, INK, 'left', true);
    volumeBar(ctx, tx, 130, tw, G.audio.musicVol, G.audio.musicOn, function (v) { G.audio.setMusicVol(v); });
    txt(ctx, Math.round(G.audio.musicVol * 100) + '%', tx + tw + 16, 138, 11, 'rgba(232,226,208,.55)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 120, w: 88, h: 30, label: G.audio.musicOn ? 'LIGADA' : 'MUDO', size: 10,
      onClick: function () { G.audio.setMusic(!G.audio.musicOn); G.audio.sfx('click'); }
    });

    /* efeitos */
    txt(ctx, 'EFEITOS', lx, 190, 13, INK, 'left', true);
    volumeBar(ctx, tx, 182, tw, G.audio.sfxVol, G.audio.sfxOn, function (v) { G.audio.setSfxVol(v); G.audio.sfx('coin'); });
    txt(ctx, Math.round(G.audio.sfxVol * 100) + '%', tx + tw + 16, 190, 11, 'rgba(232,226,208,.55)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 172, w: 88, h: 30, label: G.audio.sfxOn ? 'LIGADOS' : 'MUDOS', size: 10,
      onClick: function () { G.audio.setSfx(!G.audio.sfxOn); G.audio.sfx('click'); }
    });

    /* tremor */
    txt(ctx, 'TREMOR DE TELA', lx, 242, 13, INK, 'left', true);
    txt(ctx, 'balanço da câmera nos impactos', lx, 258, 10, 'rgba(232,226,208,.4)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 224, w: 88, h: 30, label: G.settings.data.shake === false ? 'DESLIGADO' : 'LIGADO', size: 9,
      onClick: function () {
        G.settings.set('shake', G.settings.data.shake === false);
        G.audio.sfx('click');
      }
    });

    /* vibração */
    var vibOk = G.haptics.supported;
    txt(ctx, 'VIBRAÇÃO', lx, 294, 13, INK, 'left', true);
    txt(ctx, vibOk ? 'pulsa o aparelho em golpes e dano' : 'este aparelho não expõe vibração ao jogo', lx, 310, 10, 'rgba(232,226,208,.4)', 'left', false, 400);
    UI.button(ctx, {
      x: 668, y: 276, w: 88, h: 30, label: G.haptics.on ? 'LIGADA' : 'DESLIGADA', size: 9, disabled: !vibOk,
      onClick: function () {
        G.haptics.on = !G.haptics.on;
        G.settings.set('vibrate', G.haptics.on);
        G.haptics.pulse(30);
        G.audio.sfx('click');
      }
    });

    /* apagar progresso */
    txt(ctx, 'PROGRESSO', lx, 356, 13, INK, 'left', true);
    txt(ctx, G.store.read() ? 'há um save neste aparelho' : 'nenhum save neste aparelho', lx, 372, 10, 'rgba(232,226,208,.4)', 'left', false, 400);
    UI.button(ctx, {
      x: 640, y: 338, w: 116, h: 30, size: 9,
      label: UI.confirmClear ? 'CONFIRMAR?' : 'APAGAR',
      onClick: function () {
        if (!G.store.read()) { UI.settingsMsg = 'nada para apagar'; UI.settingsMsgT = 2; return; }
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
      x: W / 2 - 90, y: 440, w: 180, h: 36, label: 'VOLTAR', size: 13,
      onClick: function () { UI.confirmClear = false; UI.screen = 'title'; }
    });
    txt(ctx, 'ESC volta ao menu', W / 2, 496, 10, 'rgba(232,226,208,.3)', 'center', false, 400);
  }

  /* ---------------- como jogar / créditos ---------------- */
  function drawHelp(ctx, t) {
    A.background(ctx, G.STAGES[3], t * 8);
    ctx.fillStyle = 'rgba(6,5,12,.82)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 110, 66, W - 220, H - 150);
    txtGlow(ctx, 'COMO JOGAR', W / 2, 118, 30, GOLD, 'rgba(232,196,106,.6)', 'center');

    var lines = [
      ['MOVER', 'A / D  ou  ← →'],
      ['PULAR', 'ESPAÇO, W ou Z   (o Ladino pula 2x)'],
      ['GOLPE', 'J ou X   (segure para combos de 3)'],
      ['MAGIA', 'K ou C   (custa mana)'],
      ['ESQUIVA', 'L ou SHIFT   (invencível por instantes)'],
      ['POÇÕES', '1 = vida      2 = mana'],
      ['MOCHILA', 'I ou TAB'],
      ['PAUSA', 'ESC ou P']
    ];
    for (var i = 0; i < lines.length; i++) {
      var y = 168 + i * 34;
      txt(ctx, lines[i][0], 190, y, 14, GOLD, 'left', false, 700);
      txt(ctx, lines[i][1], 330, y, 14, 'rgba(232,226,208,.78)', 'left', false, 400);
    }

    txt(ctx, 'Saque moedas, abra baús e derrote hordas para subir de nível.', W / 2, 452, 13, 'rgba(232,226,208,.6)', 'center', false, 400);
    txt(ctx, 'Ao fim de cada fase, um chefe guarda o portal.', W / 2, 474, 13, 'rgba(232,226,208,.6)', 'center', false, 400);

    UI.button(ctx, { x: W / 2 - 90, y: H - 74, w: 180, h: 40, label: 'VOLTAR', size: 14, onClick: function () { UI.screen = 'title'; } });
  }

  function drawCredits(ctx, t) {
    A.background(ctx, G.STAGES[4], t * 8);
    ctx.fillStyle = 'rgba(6,5,12,.85)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 180, 90, W - 360, H - 200);
    txtGlow(ctx, 'CRÉDITOS', W / 2, 148, 32, GOLD, 'rgba(232,196,106,.6)', 'center');
    txt(ctx, 'LÂMINA ARCANA', W / 2, 208, 20, INK, 'center', true);
    txt(ctx, 'RPG de ação com arte 100% procedural', W / 2, 234, 13, 'rgba(232,226,208,.6)', 'center', false, 400);
    txt(ctx, 'sprites, animações, cenários, áudio e efeitos gerados em tempo real', W / 2, 256, 13, 'rgba(232,226,208,.6)', 'center', false, 400);
    txt(ctx, 'inspirado nos clássicos beat\'em up de fantasia', W / 2, 300, 12, 'rgba(232,226,208,.42)', 'center', false, 400);
    txt(ctx, 'feito com HTML5 Canvas + WebAudio', W / 2, 322, 12, 'rgba(232,226,208,.42)', 'center', false, 400);
    UI.button(ctx, { x: W / 2 - 90, y: H - 92, w: 180, h: 40, label: 'VOLTAR', size: 14, onClick: function () { UI.screen = 'title'; } });
  }

  /* ---------------- HUD ---------------- */
  function drawBar(ctx, x, y, w, h, val, max, c1, c2, back) {
    ctx.fillStyle = back || 'rgba(0,0,0,.55)';
    A.rr(ctx, x, y, w, h, 4); ctx.fill();
    var pct = G.clamp(val / Math.max(1, max), 0, 1);
    if (pct > 0) {
      var g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, c1); g.addColorStop(1, c2 || c1);
      ctx.fillStyle = g;
      A.rr(ctx, x + 1, y + 1, (w - 2) * pct, h - 2, 3); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(232,196,106,.28)';
    ctx.lineWidth = 1;
    A.rr(ctx, x, y, w, h, 4); ctx.stroke();
  }

  function drawHUD(ctx, run) {
    var p = run.player;
    panel(ctx, 12, 12, 360, 104, { r: 8 });

    /* retrato */
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    A.rr(ctx, 20, 20, 60, 60, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(232,196,106,.35)'; ctx.lineWidth = 1.5;
    A.rr(ctx, 20, 20, 60, 60, 8); ctx.stroke();
    ctx.beginPath(); ctx.rect(20, 20, 60, 60); ctx.clip();
    var fake = { x: 26, y: 18, w: 48, h: 92, facing: 1, seed: 1, anim: 'idle', animT: G.time || 0, atkDur: 0.4, state: 'idle', cls: p.cls, weapon: p.weapon, invuln: 0 };
    A.humanoid(ctx, fake, {
      h: 90, pal: G.CLASSES[p.cls].palette, weapon: p.weapon,
      head: p.cls === 'guerreiro' ? 'helmet' : (p.cls === 'mago' ? 'wizard' : 'hood'),
      cape: p.cls !== 'guerreiro', capeColor: G.CLASSES[p.cls].palette.cloth2, shadow: false
    });
    ctx.restore();

    txt(ctx, G.CLASSES[p.cls].name + '  Nv.' + p.level, 90, 34, 13, GOLD, 'left', false, 700);
    drawBar(ctx, 90, 42, 252, 14, p.hp, p.maxHp, '#b8323c', '#ff5a5a');
    txt(ctx, Math.ceil(p.hp) + '/' + p.maxHp, 216, 53, 10, '#fff', 'center', false, 700);
    drawBar(ctx, 90, 62, 252, 12, p.mp, p.maxMp, '#3a5fd8', '#5fa8ff');
    txt(ctx, Math.ceil(p.mp) + '/' + p.maxMp, 216, 72, 9, '#fff', 'center', false, 700);
    drawBar(ctx, 90, 80, 252, 8, p.xp, p.xpNext, '#a88422', '#ffd75e');
    txt(ctx, 'XP ' + p.xp + '/' + p.xpNext, 216, 87, 8, 'rgba(232,226,208,.7)', 'center', false, 400);

    txt(ctx, '♥ ' + p.potions, 26, 106, 12, '#ff6a8a', 'left', false, 700);
    txt(ctx, '◆ ' + p.manaPotions, 74, 106, 12, '#5fa8ff', 'left', false, 700);
    txt(ctx, '◈ ' + p.gold, 122, 106, 12, GOLD, 'left', false, 700);

    /* arma equipada */
    var wx = W - 260, wy = 12;
    panel(ctx, wx, wy, 248, 52, { r: 8 });
    txt(ctx, p.weapon.name, wx + 12, wy + 22, 12, (G.RARITY[p.weapon.rarity] || {}).color || INK, 'left', false, 700);
    txt(ctx, 'DANO ' + Math.round(G.game.playerDamage()) + '  ·  ' + (G.RARITY[p.weapon.rarity] || {}).label, wx + 12, wy + 40, 10, 'rgba(232,226,208,.55)', 'left', false, 400);

    /* fase */
    txt(ctx, run.stage.id + ' · ' + run.stage.name, W / 2, 28, 12, 'rgba(232,226,208,.7)', 'center', false, 700);

    /* boss bar */
    if (run.boss && !run.boss.dead) {
      var b = run.boss;
      var bw = 420, bx = W / 2 - bw / 2, by = 44;
      txt(ctx, b.name, W / 2, by - 4, 11, '#ff8a8a', 'center', false, 700);
      drawBar(ctx, bx, by, bw, 12, b.hp, b.maxHp, '#5a1020', '#ff4a4a');
    }

    /* toast */
    if (run.toastT > 0) {
      var ta = G.clamp(run.toastT / 0.35, 0, 1);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ta);
      txtGlow(ctx, run.toast, W / 2, 150, 30, GOLD, 'rgba(232,196,106,.6)', 'center');
      if (run.toast2) txt(ctx, run.toast2, W / 2, 176, 13, 'rgba(232,226,208,.7)', 'center', false, 400);
      ctx.restore();
    }

    /* dica de interação */
    var nearChest = false;
    for (var i = 0; i < run.chests.length; i++) {
      var c = run.chests[i];
      if (!c.opened && G.aabb(p, c)) { nearChest = true; break; }
    }
    var nearPortal = false;
    for (var j = 0; j < run.portals.length; j++) {
      if (G.aabb(p, run.portals[j])) { nearPortal = true; break; }
    }
    if (nearChest) txt(ctx, 'E para abrir baú', W / 2, H - 86, 13, 'rgba(232,226,208,.8)', 'center', false, 400);
    if (nearPortal) txt(ctx, 'Entre no portal para avançar', W / 2, H - 86, 13, 'rgba(232,226,208,.85)', 'center', false, 700);
  }

  /* ---------------- pausa ---------------- */
  function drawPause(ctx, run) {
    ctx.fillStyle = 'rgba(6,5,12,.62)';
    ctx.fillRect(0, 0, W, H);
    panel(ctx, W / 2 - 180, H / 2 - 170, 360, 340);
    txtGlow(ctx, 'PAUSADO', W / 2, H / 2 - 118, 32, GOLD, 'rgba(232,196,106,.5)', 'center');
    var bx = W / 2 - 120, by = H / 2 - 72;
    UI.button(ctx, { x: bx, y: by, w: 240, h: 44, label: 'CONTINUAR', onClick: function () { G.game.paused = false; } });
    UI.button(ctx, { x: bx, y: by + 54, w: 240, h: 44, label: 'MOCHILA', onClick: function () { UI.screen = 'inventory'; G.game.paused = false; } });
    UI.button(ctx, { x: bx, y: by + 108, w: 240, h: 44, label: G.audio.musicOn ? 'MÚSICA: ON' : 'MÚSICA: OFF', size: 14, onClick: function () { G.audio.setMusic(!G.audio.musicOn); } });
    UI.button(ctx, { x: bx, y: by + 162, w: 240, h: 44, label: G.audio.sfxOn ? 'SFX: ON' : 'SFX: OFF', size: 14, onClick: function () { G.audio.setSfx(!G.audio.sfxOn); } });
    UI.button(ctx, { x: bx, y: by + 216, w: 240, h: 44, label: 'MENU PRINCIPAL', size: 14, onClick: function () { G.game.run = null; G.game.paused = false; UI.screen = 'title'; G.audio.music('menu'); } });
  }

  /* ---------------- HUD ---------------- */
  function bar(ctx, x, y, w, h, v, max, col, bg) {
    v = G.clamp(v, 0, max);
    ctx.fillStyle = bg || 'rgba(0,0,0,.55)';
    A.rr(ctx, x, y, w, h, 4); ctx.fill();
    if (max > 0) {
      ctx.fillStyle = col;
      A.rr(ctx, x, y, w * (v / max), h, 4); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(232,226,208,.2)';
    ctx.lineWidth = 1;
    A.rr(ctx, x, y, w, h, 4); ctx.stroke();
  }

  function drawHUD(ctx, run) {
    var p = run.player, stage = run.stage;
    panel(ctx, 14, 12, 330, 96, { r: 10, fill: 'rgba(8,6,14,.62)' });

    /* retrato */
    ctx.save();
    ctx.beginPath(); ctx.arc(52, 54, 28, 0, TAU); ctx.clip();
    ctx.fillStyle = 'rgba(30,24,44,.9)'; ctx.fillRect(24, 26, 56, 56);
    var face = { x: 28, y: 20, w: 48, h: 70, facing: 1, seed: 1, anim: 'idle', animT: G.time || 0, atkDur: 0.4, cls: p.cls, weapon: p.weapon, invuln: 0 };
    A.humanoid(ctx, face, {
      h: 70, pal: G.CLASSES[p.cls].palette, weapon: null,
      head: p.cls === 'guerreiro' ? 'helmet' : (p.cls === 'mago' ? 'wizard' : 'hood'),
      cape: false
    });
    ctx.restore();
    ctx.strokeStyle = 'rgba(232,196,106,.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(52, 54, 28, 0, TAU); ctx.stroke();

    txt(ctx, G.CLASSES[p.cls].name, 90, 34, 13, GOLD, 'left', true);
    txt(ctx, 'NV ' + p.level, 90, 50, 11, 'rgba(232,226,208,.7)');

    bar(ctx, 90, 56, 236, 12, p.hp, p.maxHp, '#b8323c');
    txt(ctx, Math.ceil(p.hp) + '/' + p.maxHp, 208, 66, 10, '#fff', 'center', false, 700);

    bar(ctx, 90, 72, 236, 10, p.mp, p.maxMp, '#4a7fd8');
    txt(ctx, Math.ceil(p.mp) + '/' + p.maxMp, 208, 81, 9, '#fff', 'center', false, 700);

    bar(ctx, 90, 86, 236, 7, p.xp, p.xpNext, '#8f7bff');
    txt(ctx, 'XP ' + p.xp + '/' + p.xpNext, 208, 93, 8, '#d8d0ff', 'center', false, 400);

    /* ouro / fase */
    panel(ctx, W - 214, 12, 200, 60, { r: 10, fill: 'rgba(8,6,14,.62)' });
    txt(ctx, 'OURO', W - 196, 34, 10, 'rgba(232,226,208,.55)');
    txt(ctx, '' + p.gold, W - 196, 54, 20, GOLD, 'left', true);
    txt(ctx, stage.id + '. ' + stage.name, W - 30, 34, 10, 'rgba(232,226,208,.55)', 'right');
    txt(ctx, 'Kills ' + (p.kills || 0), W - 30, 54, 12, 'rgba(232,226,208,.7)', 'right');

    /* arma + poções */
    panel(ctx, 14, H - 74, 300, 60, { r: 10, fill: 'rgba(8,6,14,.58)' });
    var w = p.weapon;
    txt(ctx, w.name, 26, H - 50, 12, (G.RARITY[w.rarity] || {}).color || INK, 'left', false, 700);
    txt(ctx, 'DMG ' + w.dmg + '  SPD ' + w.cd.toFixed(2) + 's', 26, H - 34, 10, 'rgba(232,226,208,.55)');
    txt(ctx, '1:Vida ' + p.potions + '  2:Mana ' + p.manaPotions, 26, H - 20, 10, 'rgba(232,226,208,.6)');

    /* habilidade */
    var cls = G.CLASSES[p.cls];
    var cd = p.skillCd;
    panel(ctx, W - 136, H - 76, 122, 62, { r: 10, fill: 'rgba(8,6,14,.58)' });
    txt(ctx, cls.skillName, W - 75, H - 54, 10, ARC, 'center', false, 700);
    if (cd > 0) {
      txt(ctx, cd.toFixed(1) + 's', W - 75, H - 34, 16, '#ff8888', 'center', true);
    } else if (p.mp < cls.skillCost) {
      txt(ctx, 'SEM MANA', W - 75, H - 36, 11, '#5fa8ff', 'center', false, 700);
    } else {
      txt(ctx, 'K PRONTO', W - 75, H - 36, 12, '#7fe08a', 'center', false, 700);
    }

    /* boss bar */
    if (run.boss && !run.boss.dead) {
      var b = run.boss;
      var bw2 = 520, bx2 = (W - bw2) / 2, by2 = 18;
      txt(ctx, b.name, W / 2, by2 - 2, 13, '#ff7a7a', 'center', true, 700);
      bar(ctx, bx2, by2 + 4, bw2, 14, b.hp, b.maxHp, '#8c1f2c', 'rgba(0,0,0,.65)');
      txt(ctx, Math.ceil(b.hp) + ' / ' + b.maxHp, W / 2, by2 + 15, 10, '#fff', 'center', false, 700);
    }

    /* toast */
    if (run.toastT > 0 && run.toast) {
      var ta = G.clamp(run.toastT, 0, 1);
      ctx.globalAlpha = ta;
      txtGlow(ctx, run.toast, W / 2, H * 0.32, 30, GOLD, 'rgba(143,123,255,.6)', 'center');
      if (run.toast2) txt(ctx, run.toast2, W / 2, H * 0.32 + 28, 14, 'rgba(232,226,208,.72)', 'center');
      ctx.globalAlpha = 1;
    }
  }

  /* ---------------- pause / bag ---------------- */
  function drawPause(ctx, run) {
    ctx.fillStyle = 'rgba(4,3,8,.62)';
    ctx.fillRect(0, 0, W, H);
    panel(ctx, W / 2 - 170, H / 2 - 160, 340, 320);
    txtGlow(ctx, 'PAUSADO', W / 2, H / 2 - 108, 34, GOLD, 'rgba(232,196,106,.5)', 'center');

    UI.button(ctx, { x: W / 2 - 110, y: H / 2 - 72, w: 220, h: 44, label: 'CONTINUAR', size: 16, onClick: function () { G.game.paused = false; } });
    UI.button(ctx, { x: W / 2 - 110, y: H / 2 - 18, w: 220, h: 44, label: 'MOCHILA', size: 16, onClick: function () { UI.screen = 'bag'; G.game.paused = false; } });
    UI.button(ctx, {
      x: W / 2 - 110, y: H / 2 + 36, w: 220, h: 44, label: G.audio.musicOn ? 'MÚSICA: ON' : 'MÚSICA: OFF', size: 14,
      onClick: function () { G.audio.setMusic(!G.audio.musicOn); }
    });
    UI.button(ctx, {
      x: W / 2 - 110, y: H / 2 + 90, w: 220, h: 44, label: 'SALVAR E SAIR', size: 14,
      onClick: function () { G.game.saveProgress(); G.game.paused = false; UI.screen = 'title'; G.audio.music('menu'); }
    });
  }

  function drawBag(ctx, run) {
    ctx.fillStyle = 'rgba(4,3,8,.72)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 70, 46, W - 140, H - 92);
    txtGlow(ctx, 'MOCHILA', W / 2, 92, 30, GOLD, 'rgba(232,196,106,.5)', 'center');

    var p = run.player;
    txt(ctx, 'Ouro: ' + p.gold + '   Poções: ' + p.potions + ' vida / ' + p.manaPotions + ' mana', W / 2, 120, 13, 'rgba(232,226,208,.65)', 'center');

    var bag = p.bag || [p.weaponId];
    var cols = 4, bw = 170, bh = 74, gap = 18;
    var startX = (W - (cols * bw + (cols - 1) * gap)) / 2;
    for (var i = 0; i < bag.length; i++) {
      var id = bag[i];
      var def = G.WEAPONS[id];
      if (!def) continue;
      var col = i % cols, row = Math.floor(i / cols);
      var bx = startX + col * (bw + gap);
      var by = 150 + row * (bh + gap);
      var eq = p.weaponId === id;
      var r = { x: bx, y: by, w: bw, h: bh };
      var hot = over(r);
      ctx.fillStyle = eq ? 'rgba(232,196,106,.16)' : (hot ? 'rgba(60,48,90,.9)' : 'rgba(20,16,32,.9)');
      ctx.strokeStyle = eq ? GOLD : (hot ? '#fff' : 'rgba(232,196,106,.25)');
      ctx.lineWidth = eq ? 2.2 : 1.4;
      A.rr(ctx, bx, by, bw, bh, 8); ctx.fill(); ctx.stroke();
      txt(ctx, def.name, bx + 10, by + 24, 12, (G.RARITY[def.rarity] || {}).color || INK);
      txt(ctx, 'DMG ' + def.dmg + '  ' + def.type, bx + 10, by + 42, 10, 'rgba(232,226,208,.55)');
      if (eq) txt(ctx, 'EQUIPADA', bx + 10, by + 60, 10, GOLD, 'left', false, 700);
      if (hot && clicked(r)) G.game.equipWeapon(id);
    }

    UI.button(ctx, { x: W / 2 - 90, y: H - 90, w: 180, h: 40, label: 'FECHAR', size: 14, onClick: function () { UI.screen = 'play'; } });
  }

  /* ---------------- loja ---------------- */
  function drawShop(ctx, run) {
    ctx.fillStyle = 'rgba(4,3,8,.78)'; ctx.fillRect(0, 0, W, H);
    panel(ctx, 60, 40, W - 120, H - 80);
    txtGlow(ctx, 'MERCADOR SOMBRIO', W / 2, 86, 30, GOLD, 'rgba(232,196,106,.5)', 'center');
    txt(ctx, 'Ouro: ' + run.player.gold, W / 2, 112, 14, GOLD, 'center');

    var items = G.SHOP;
    var cols = 3, bw = 240, bh = 96, gap = 22;
    var sx = (W - (cols * bw + (cols - 1) * gap)) / 2;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var col = i % cols, row = Math.floor(i / cols);
      var x = sx + col * (bw + gap);
      var y = 140 + row * (bh + gap);
      var r = { x: x, y: y, w: bw, h: bh };
      var hot = over(r);
      var can = run.player.gold >= it.price;

      ctx.fillStyle = hot && can ? 'rgba(50,40,72,.95)' : 'rgba(18,14,28,.92)';
      ctx.strokeStyle = hot ? (can ? GOLD : '#ff8888') : 'rgba(232,196,106,.22)';
      ctx.lineWidth = hot ? 2 : 1.3;
      A.rr(ctx, x, y, bw, bh, 10); ctx.fill(); ctx.stroke();

      A.icon(ctx, it.icon, x + 34, y + 48, 34);
      txt(ctx, it.name, x + 66, y + 32, 14, INK, 'left', false, 700);
      txt(ctx, it.desc, x + 66, y + 52, 11, 'rgba(232,226,208,.55)');
      txt(ctx, it.price + ' ouro', x + 66, y + 74, 12, can ? GOLD : '#ff7777', 'left', false, 700);

      if (hot && clicked(r) && can) {
        run.player.gold -= it.price;
        if (it.id === 'potion') run.player.potions++;
        else if (it.id === 'mana') run.player.manaPotions++;
        else if (it.id === 'vitality') { run.player.maxHp += 18; run.player.hp += 18; }
        else if (it.id === 'might') { run.player.str += 2; }
        else if (it.id === 'swift') { run.player.speed = Math.round(run.player.speed * 1.08); }
        G.audio.sfx('coin');
        G.game.saveProgress();
      }
    }

    txt(ctx, 'Dica: equipe armas melhores na Mochila (I).', W / 2, H - 104, 12, 'rgba(232,226,208,.45)', 'center');
    UI.button(ctx, { x: W / 2 - 110, y: H - 86, w: 220, h: 42, label: 'CONTINUAR JORNADA', size: 14, onClick: function () { UI.screen = 'play'; } });
  }

  /* ---------------- fim / vitória ---------------- */
  function drawGameOver(ctx, run) {
    ctx.fillStyle = 'rgba(20,4,6,.72)'; ctx.fillRect(0, 0, W, H);
    txtGlow(ctx, 'VOCÊ CAIU', W / 2, 190, 56, '#ff6a6a', 'rgba(184,50,60,.7)', 'center');
    txt(ctx, 'O abismo reivindica mais uma alma...', W / 2, 226, 14, 'rgba(232,226,208,.6)', 'center');
    txt(ctx, 'Nível ' + run.player.level + '   Ouro ' + run.player.gold + '   Kills ' + (run.player.kills || 0), W / 2, 270, 14, INK, 'center');
    UI.button(ctx, { x: W / 2 - 120, y: 320, w: 240, h: 48, label: 'TENTAR DE NOVO', onClick: function () { G.game.newRun(run.player.cls, G.store.read()); UI.screen = 'play'; } });
    UI.button(ctx, { x: W / 2 - 120, y: 380, w: 240, h: 44, label: 'MENU', size: 15, onClick: function () { UI.screen = 'title'; G.audio.music('menu'); } });
  }

  function drawWin(ctx, run) {
    ctx.fillStyle = 'rgba(8,6,20,.72)'; ctx.fillRect(0, 0, W, H);
    txtGlow(ctx, 'VITÓRIA', W / 2, 170, 64, GOLD, 'rgba(232,196,106,.8)', 'center');
    txt(ctx, 'O Devorador foi selado. Lâmina Arcana silencia... por enquanto.', W / 2, 210, 14, 'rgba(232,226,208,.72)', 'center');
    txt(ctx, 'Herói: ' + G.CLASSES[run.player.cls].name + '   Nível ' + run.player.level, W / 2, 256, 15, INK, 'center');
    txt(ctx, 'Ouro ' + run.player.gold + '   Kills ' + (run.player.kills || 0), W / 2, 282, 14, GOLD, 'center');
    UI.button(ctx, { x: W / 2 - 120, y: 330, w: 240, h: 48, label: 'JOGAR DE NOVO', onClick: function () { G.store.clear(); G.game.newRun(run.player.cls, null); UI.screen = 'play'; } });
    UI.button(ctx, { x: W / 2 - 120, y: 390, w: 240, h: 44, label: 'MENU', size: 15, onClick: function () { UI.screen = 'title'; G.audio.music('menu'); } });
  }

  /* ---------------- dispatcher ---------------- */
  UI.openShop = function () { UI.screen = 'shop'; };

  UI.update = function (dt) {
    var IN = G.input;
    if (UI.screen === 'play') {
      var run = G.game.run;
      if (!run) return;
      if (run.won) { UI.screen = 'win'; return; }
      if (run.over) { UI.screen = 'gameover'; return; }

      if (IN.justDown.pause) { G.game.paused = !G.game.paused; G.audio.sfx('click'); }
      if (IN.justDown.inventory && !G.game.paused) { UI.screen = 'bag'; G.audio.sfx('click'); return; }
      if (!G.game.paused) {
        if (IN.justDown.interact) G.game.interact();
        G.game.update(dt);
        if (run.shopOpen) { run.shopOpen = false; UI.screen = 'shop'; }
      }
    } else if (UI.screen === 'shop') {
      if (G.input.justDown.pause || G.input.justDown.interact) { UI.screen = 'play'; }
    } else if (UI.screen === 'bag') {
      if (G.input.justDown.pause || G.input.justDown.inventory) { UI.screen = 'play'; }
    } else if (UI.screen === 'book') {
      if (UI.bookIndex) {
        if (IN.justDown.pause || IN.justDown.interact) UI.bookIndex = false;
      } else if (IN.justDown.left) {
        UI.bookGo(-1);
      } else if (IN.justDown.right) {
        UI.bookGo(1);
      } else if (IN.justDown.pause) {
        UI.screen = 'title';
      }
      if (UI.bookFlip > 0) UI.bookFlip = Math.max(0, UI.bookFlip - dt * 4);
    } else if (UI.screen === 'settings') {
      if (IN.justDown.pause) { UI.confirmClear = false; UI.screen = 'title'; }
      if (UI.settingsMsgT > 0) UI.settingsMsgT = Math.max(0, UI.settingsMsgT - dt);
    }
  };

  UI.draw = function (ctx, t) {
    var run = G.game.run;
    switch (UI.screen) {
      case 'title': drawTitle(ctx, t); break;
      case 'select': drawSelect(ctx, t); break;
      case 'help': drawHelp(ctx, t); break;
      case 'book': drawBook(ctx, t); break;
      case 'settings': drawSettings(ctx, t); break;
      case 'credits': drawCredits(ctx, t); break;
      case 'play':
        if (run) {
          G.game.draw(ctx);
          drawHUD(ctx, run);
          if (G.game.paused) drawPause(ctx, run);
        }
        break;
      case 'bag': if (run) { G.game.draw(ctx); drawHUD(ctx, run); drawBag(ctx, run); } break;
      case 'shop': if (run) { G.game.draw(ctx); drawHUD(ctx, run); drawShop(ctx, run); } break;
      case 'gameover': if (run) { G.game.draw(ctx); drawGameOver(ctx, run); } break;
      case 'win': if (run) { G.game.draw(ctx); drawWin(ctx, run); } break;
      default: drawTitle(ctx, t);
    }
  };
})();

/* LÂMINA ARCANA — arte procedural (sprites vetoriais animados) */
(function () {
  'use strict';
  var G = window.G;
  var A = G.art = {};
  A.OUT = '#08060f';
  var TAU = Math.PI * 2;

  A.rgba = function (hex, a) {
    if (!hex || hex.charAt(0) !== '#') return hex;
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  };

  A.rr = function (ctx, x, y, w, h, r) { G.roundRect(ctx, x, y, w, h, r === undefined ? 4 : r); };

  /* Brilho em sprite cacheado: um gradiente radial por cor, nunca por frame. */
  A._glows = {};
  A._glowSprite = function (col) {
    var c = A._glows[col];
    if (c) return c;
    c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    var g = c.getContext('2d');
    var rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, A.rgba(col, 1));
    rg.addColorStop(0.55, A.rgba(col, 0.35));
    rg.addColorStop(1, A.rgba(col, 0));
    g.fillStyle = rg;
    g.fillRect(0, 0, 128, 128);
    A._glows[col] = c;
    return c;
  };
  A.glow = function (ctx, x, y, r, col, a) {
    if (a === undefined) a = 0.55;
    if (!isFinite(x) || !isFinite(y) || !isFinite(r) || r <= 0) return;
    var s = A._glowSprite(col || '#ffffff');
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.drawImage(s, x - r, y - r, r * 2, r * 2);
    ctx.restore();
  };

  A.shadow = function (ctx, x, y, w, a) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,' + (a === undefined ? 0.42 : a) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, Math.max(2, w * 0.12), 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  };

  A.limb = function (ctx, x1, y1, x2, y2, w, col) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = A.OUT; ctx.lineWidth = w + 3;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };

  A.leg = function (ctx, hipY, ang, thigh, shin, w, col, bootCol) {
    var kx = Math.sin(ang) * thigh, ky = Math.cos(ang) * thigh;
    var fx = kx + Math.sin(ang * 1.7) * shin, fy = ky + Math.cos(ang * 1.7) * shin;
    A.limb(ctx, 0, hipY, kx, hipY + ky, w, col);
    A.limb(ctx, kx, hipY + ky, fx, hipY + fy, w * 0.92, col);
    ctx.fillStyle = bootCol || col;
    ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
    A.rr(ctx, fx - w * 0.8, hipY + fy - w * 0.3, w * 1.7, w * 0.8, 3);
    ctx.fill(); ctx.stroke();
    return [fx, hipY + fy];
  };

  A.arm = function (ctx, shY, ang, len, w, col) {
    var ex = Math.sin(ang) * len * 0.55, ey = Math.cos(ang) * len * 0.55;
    var hx = ex + Math.sin(ang * 1.35) * len * 0.45;
    var hy = ey + Math.cos(ang * 1.35) * len * 0.45;
    A.limb(ctx, 0, shY, ex, shY + ey, w, col);
    A.limb(ctx, ex, shY + ey, hx, shY + hy, w * 0.88, col);
    return [hx, shY + hy];
  };

  /* pose por estado de animação */
  A.pose = function (e) {
    var t = e.animT || 0;
    var p = { legA: 0.12, legB: -0.12, armA: 0.3, armB: -0.15, lean: 0.02, bob: 0, wpn: 0.55 };
    var st = e.anim || 'idle';

    if (st === 'climb') {
      var c = Math.sin(t * 9);
      p.legA = c * 0.45 - 0.15; p.legB = -c * 0.45 - 0.15;
      p.armA = -1.9 + c * 0.35; p.armB = -1.9 - c * 0.35;
      p.lean = 0.12; p.wpn = -0.1; p.bob = 0;
    } else if (st === 'run') {
      var s = Math.sin(t * 14);
      p.legA = s * 0.85; p.legB = -s * 0.85;
      p.armA = -s * 0.55 + 0.1; p.armB = s * 0.55 - 0.1;
      p.bob = Math.abs(s) * 2.2; p.lean = 0.12; p.wpn = 0.6 + s * 0.15;
    } else if (st === 'jump') {
      p.legA = -0.55; p.legB = 0.45; p.armA = -0.95; p.armB = 0.65; p.wpn = 0.15; p.lean = 0.08;
    } else if (st === 'fall') {
      p.legA = 0.4; p.legB = -0.3; p.armA = -1.25; p.armB = 0.9; p.wpn = 0.05; p.lean = -0.05;
    } else if (st === 'attack' || st === 'attack2' || st === 'attack3' || st === 'windup') {
      var d = e.atkDur || 0.4;
      var pr = G.clamp(t / d, 0, 1);
      if (pr < 0.3) {
        var k = pr / 0.3;
        p.armA = G.lerp(0.25, -1.55, k);
        p.lean = -0.14 * k;
        p.wpn = G.lerp(0.55, -1.15, k);
      } else {
        var k2 = (pr - 0.3) / 0.7;
        var eo = 1 - Math.pow(1 - k2, 3);
        p.armA = G.lerp(-1.55, 1.55, eo);
        p.lean = G.lerp(-0.14, 0.24, eo);
        p.wpn = G.lerp(-1.15, 1.75, eo);
      }
      p.legA = 0.34; p.legB = -0.26;
    } else if (st === 'cast') {
      p.armA = -1.5; p.armB = -0.7; p.wpn = -0.2; p.lean = -0.06;
      p.bob = Math.sin(t * 18) * 0.8;
    } else if (st === 'hurt') {
      p.lean = -0.34; p.armA = -0.7; p.armB = -1.0;
      p.legA = -0.25; p.legB = 0.25; p.wpn = 0.9;
    } else if (st === 'dead') {
      p.lean = 0.1; p.armA = -1.4; p.armB = 1.2; p.legA = 0.3; p.legB = -0.3;
    } else if (st === 'dash') {
      p.lean = 0.4; p.legA = 0.9; p.legB = -0.7; p.armA = -0.5; p.armB = 0.8; p.wpn = 1.1;
    } else {
      p.bob = Math.sin(t * 2.6) * 1.4;
      p.armA = 0.3 + Math.sin(t * 2.6) * 0.07;
      p.armB = -0.15;
    }
    return p;
  };

  /* cabeças / capacetes */
  A.head = function (ctx, cy, r, pal, kind, t) {
    var skin = pal.skin || '#d8a674';
    var i;

    function circ(x, y, rr, col) {
      ctx.fillStyle = col; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill(); ctx.stroke();
    }

    if (kind === 'skull') {
      circ(0, cy, r, '#e8e2d0');
      ctx.fillStyle = '#14121c';
      ctx.beginPath(); ctx.arc(-r * 0.36, cy - r * 0.1, r * 0.24, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.36, cy - r * 0.1, r * 0.24, 0, TAU); ctx.fill();
      ctx.fillStyle = pal.glow || '#7f6bd8';
      ctx.beginPath(); ctx.arc(-r * 0.36, cy - r * 0.1, r * 0.11, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.36, cy - r * 0.1, r * 0.11, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#14121c'; ctx.lineWidth = 1.6;
      for (i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(i * r * 0.3, cy + r * 0.55); ctx.lineTo(i * r * 0.3, cy + r * 0.85); ctx.stroke();
      }
      return;
    }

    circ(0, cy, r, skin);

    /* olhos */
    var eyeCol = pal.glow || '#ffe9a8';
    ctx.fillStyle = '#0d0a14';
    ctx.beginPath(); ctx.arc(-r * 0.34, cy - r * 0.06, r * 0.21, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.34, cy - r * 0.06, r * 0.21, 0, TAU); ctx.fill();
    ctx.fillStyle = eyeCol;
    ctx.beginPath(); ctx.arc(-r * 0.34 + r * 0.06, cy - r * 0.08, r * 0.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.34 + r * 0.06, cy - r * 0.08, r * 0.1, 0, TAU); ctx.fill();

    if (kind === 'helmet') {
      ctx.fillStyle = pal.armor || '#9aa3b2';
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-r * 1.08, cy + r * 0.08);
      ctx.quadraticCurveTo(-r * 1.05, cy - r * 1.35, 0, cy - r * 1.25);
      ctx.quadraticCurveTo(r * 1.05, cy - r * 1.35, r * 1.08, cy + r * 0.08);
      ctx.lineTo(r * 0.72, cy + r * 0.08);
      ctx.quadraticCurveTo(r * 0.7, cy - r * 0.55, 0, cy - r * 0.55);
      ctx.quadraticCurveTo(-r * 0.7, cy - r * 0.55, -r * 0.72, cy + r * 0.08);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pal.armor2 || '#5d6675';
      ctx.fillRect(-r * 0.12, cy - r * 0.5, r * 0.24, r * 0.85);
      /* pluma */
      ctx.fillStyle = pal.cloth || '#8c2f39';
      ctx.beginPath();
      ctx.moveTo(-r * 0.1, cy - r * 1.15);
      ctx.quadraticCurveTo(-r * 0.1, cy - r * 2.1, r * 0.8, cy - r * 1.9);
      ctx.quadraticCurveTo(r * 0.2, cy - r * 1.35, r * 0.1, cy - r * 1.05);
      ctx.fill();
    } else if (kind === 'hood') {
      ctx.fillStyle = pal.cloth2 || '#122a1e';
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-r * 1.12, cy + r * 0.5);
      ctx.quadraticCurveTo(-r * 1.25, cy - r * 1.5, 0, cy - r * 1.35);
      ctx.quadraticCurveTo(r * 1.2, cy - r * 1.5, r * 1.05, cy + r * 0.5);
      ctx.lineTo(r * 0.62, cy + r * 0.2);
      ctx.quadraticCurveTo(r * 0.62, cy - r * 0.75, 0, cy - r * 0.75);
      ctx.quadraticCurveTo(-r * 0.62, cy - r * 0.75, -r * 0.62, cy + r * 0.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 'wizard') {
      ctx.fillStyle = pal.cloth || '#3a2f7a';
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-r * 1.5, cy - r * 0.55);
      ctx.lineTo(-r * 0.2, cy - r * 3.2);
      ctx.lineTo(r * 0.3, cy - r * 0.55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, cy - r * 0.5, r * 1.65, r * 0.32, 0, 0, TAU);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = pal.armor || '#7f6bd8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.9, cy - r * 0.62); ctx.lineTo(r * 1.1, cy - r * 0.62); ctx.stroke();
    } else if (kind === 'crown') {
      ctx.fillStyle = '#e8c46a';
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.95, cy - r * 0.6);
      ctx.lineTo(-r * 0.95, cy - r * 1.5);
      ctx.lineTo(-r * 0.45, cy - r * 0.95);
      ctx.lineTo(0, cy - r * 1.7);
      ctx.lineTo(r * 0.45, cy - r * 0.95);
      ctx.lineTo(r * 0.95, cy - r * 1.5);
      ctx.lineTo(r * 0.95, cy - r * 0.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 'horned') {
      ctx.strokeStyle = '#e3d8c4'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, cy - r * 0.75);
      ctx.quadraticCurveTo(-r * 1.7, cy - r * 1.5, -r * 1.1, cy - r * 1.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.85, cy - r * 0.75);
      ctx.quadraticCurveTo(r * 1.7, cy - r * 1.5, r * 1.1, cy - r * 1.95);
      ctx.stroke();
    } else if (kind === 'ears') {
      ctx.fillStyle = skin;
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, cy - r * 0.1);
      ctx.lineTo(-r * 1.9, cy - r * 0.85);
      ctx.lineTo(-r * 0.95, cy + r * 0.35);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.85, cy - r * 0.1);
      ctx.lineTo(r * 1.9, cy - r * 0.85);
      ctx.lineTo(r * 0.95, cy + r * 0.35);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  };

  /* armas */
  A.weapon = function (ctx, w, hx, hy, ang, s) {
    if (!w) return;
    var col = w.color || '#cfd6e8';
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.scale(s, s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';


    if (w.type === 'staff') {
      ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, -36); ctx.stroke();
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(0, -36); ctx.stroke();
      A.glow(ctx, 0, -42, 14, col, 0.8);
      ctx.fillStyle = col; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -42, 7, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.arc(-2.2, -44, 2.3, 0, TAU); ctx.fill();
    } else if (w.type === 'bow') {
      ctx.strokeStyle = '#8a6438'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-6, 0, 28, -1.15, 1.15); ctx.stroke();
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(-6, 0, 28, -1.15, 1.15); ctx.stroke();
      ctx.strokeStyle = 'rgba(235,235,240,.8)'; ctx.lineWidth = 1.2;
      var a1 = -1.15, a2 = 1.15;
      ctx.beginPath();
      ctx.moveTo(-6 + 28 * Math.cos(a1), 28 * Math.sin(a1));
      ctx.lineTo(-6 + 28 * Math.cos(a2), 28 * Math.sin(a2));
      ctx.stroke();
      if (w.rarity !== 'comum') {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(-6, 0, 3.2, 0, TAU); ctx.fill();
      }
    } else if (w.type === 'axe') {
      ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -46); ctx.stroke();
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -46); ctx.stroke();
      ctx.fillStyle = col; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.quadraticCurveTo(26, -46, 30, -26);
      ctx.quadraticCurveTo(14, -32, 0, -30);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.quadraticCurveTo(-26, -46, -30, -26);
      ctx.quadraticCurveTo(-14, -32, 0, -30);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (w.type === 'dagger') {
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = '#c9a15c';
      ctx.fillRect(-7, -3, 14, 4);
      ctx.fillStyle = col; ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-4.5, -2); ctx.lineTo(0, -32); ctx.lineTo(4.5, -2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-1.2, -5); ctx.lineTo(0.4, -28); ctx.stroke();
    } else if (w.type === 'hammer') {
      /* martelo de verdade: cabo longo, cabeça maciça e faixas metálicas */
      ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -34); ctx.stroke();
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(0, -34); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-1.6, 16); ctx.lineTo(-1.6, -32); ctx.stroke();

      /* cabeça */
      ctx.fillStyle = col; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.4;
      A.rr(ctx, -22, -54, 44, 24, 5); ctx.fill(); ctx.stroke();
      /* bisel superior */
      ctx.fillStyle = 'rgba(255,255,255,.34)';
      A.rr(ctx, -19, -51, 38, 6, 3); ctx.fill();
      /* sombra inferior */
      ctx.fillStyle = 'rgba(0,0,0,.32)';
      A.rr(ctx, -19, -36, 38, 5, 2); ctx.fill();
      /* faixas */
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(-16, -54, 4, 24);
      ctx.fillRect(12, -54, 4, 24);
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillRect(-16, -54, 1.6, 24);
      ctx.fillRect(12, -54, 1.6, 24);
      /* núcleo elemental */
      if (w.rarity !== 'comum') {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(0, -42, 3.4, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.beginPath(); ctx.arc(-1, -43, 1.4, 0, TAU); ctx.fill();
      }
    } else {
      /* espada */
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, 0); ctx.stroke();
      ctx.fillStyle = '#c9a15c'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.5;
      A.rr(ctx, -10, -2, 20, 5, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-5, -2); ctx.lineTo(-4, -46); ctx.lineTo(0, -56); ctx.lineTo(4, -46); ctx.lineTo(5, -2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      /* fio da lâmina e brilho metálico */
      ctx.strokeStyle = 'rgba(255,255,255,.62)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-2.4, -8); ctx.lineTo(-2, -44); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(1.6, -10); ctx.lineTo(1.4, -40); ctx.stroke();
      ctx.fillStyle = '#e8c46a';
      ctx.beginPath(); ctx.arc(0, 15, 3.6, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  };

  /* corpo humanoide genérico (jogador e maioria dos inimigos) — encorpado,
     com ombreiras, cinto, tabardo e capa que balança. Nada de palito. */
  A.humanoid = function (ctx, e, o) {
    var h = o.h || 58;
    var pal = o.pal || {};
    var p = o.pose || A.pose(e);
    var hipY = -h * 0.42, shY = -h * 0.755;
    var legLen = h * 0.42;
    var wBone = h * 0.125 * (o.bulky ? 1.12 : 1);
    var t = G.time || 0;

    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    if (o.shadow !== false) A.shadow(ctx, 0, 0, h * 0.68, 0.42);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    ctx.translate(0, -(p.bob || 0) * (h / 58));

    /* capa comprida, atrás de tudo */
    if (o.cape) {
      var wave = Math.sin(t * 3.5 + (e.seed || 0)) * h * 0.09;
      ctx.fillStyle = o.capeColor || pal.cloth2 || '#1a1526';
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-h * 0.16, shY - h * 0.02);
      ctx.quadraticCurveTo(-h * 0.42 - wave, hipY + h * 0.18, -h * 0.3 - wave * 1.4, hipY + h * 0.42);
      ctx.quadraticCurveTo(-h * 0.02, hipY + h * 0.34, h * 0.2, hipY + h * 0.44);
      ctx.quadraticCurveTo(h * 0.16, hipY + h * 0.1, h * 0.02, shY + h * 0.02);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = A.rgba('#000000', 0.18);
      ctx.beginPath();
      ctx.moveTo(-h * 0.05, shY + h * 0.08);
      ctx.quadraticCurveTo(-h * 0.2 - wave, hipY + h * 0.24, -h * 0.16 - wave, hipY + h * 0.36);
      ctx.lineTo(-h * 0.02, hipY + h * 0.34);
      ctx.closePath(); ctx.fill();
    }

    A.leg(ctx, hipY, p.legB, legLen * 0.5, legLen * 0.5, wBone * 0.92, pal.cloth2 || '#2a2233', pal.armor2);
    A.leg(ctx, hipY, p.legA, legLen * 0.5, legLen * 0.5, wBone, pal.cloth || '#444', pal.armor2);
    /* joelheiras */
    ctx.fillStyle = pal.armor2 || '#3a3546';
    ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(Math.sin(p.legA) * legLen * 0.5, hipY + Math.cos(p.legA) * legLen * 0.5, wBone * 0.42, 0, TAU); ctx.fill();

    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(p.lean);
    ctx.translate(0, -hipY);

    A.arm(ctx, shY, p.armB, h * 0.31, wBone * 0.85, pal.cloth2 || '#2a2233');

    /* tronco largo */
    var tw = h * 0.185 * (o.bulky ? 1.3 : 1);
    ctx.fillStyle = pal.cloth || '#444';
    ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-tw, shY + h * 0.03);
    ctx.quadraticCurveTo(-tw * 1.06, shY - h * 0.04, -tw * 0.55, shY - h * 0.07);
    ctx.quadraticCurveTo(0, shY - h * 0.1, tw * 0.55, shY - h * 0.07);
    ctx.quadraticCurveTo(tw * 1.06, shY - h * 0.04, tw, shY + h * 0.03);
    ctx.lineTo(tw * 0.82, hipY - h * 0.01);
    ctx.lineTo(-tw * 0.82, hipY - h * 0.01);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    /* peitoral */
    if (pal.armor) {
      ctx.fillStyle = pal.armor;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.86, shY + h * 0.05);
      ctx.quadraticCurveTo(0, shY + h * 0.005, tw * 0.86, shY + h * 0.05);
      ctx.lineTo(tw * 0.6, hipY - h * 0.04);
      ctx.lineTo(-tw * 0.6, hipY - h * 0.04);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      /* sulcos do peitoral */
      ctx.strokeStyle = A.rgba(pal.armor2 || '#333', 0.95); ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.5, shY + h * 0.09);
      ctx.quadraticCurveTo(0, shY + h * 0.14, tw * 0.5, shY + h * 0.09);
      ctx.moveTo(-tw * 0.42, shY + h * 0.2);
      ctx.quadraticCurveTo(0, shY + h * 0.24, tw * 0.42, shY + h * 0.2);
      ctx.stroke();
    }

    /* ombreiras */
    if (pal.armor) {
      ctx.fillStyle = pal.armor2 || pal.armor;
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-tw * 0.98, shY + h * 0.035, wBone * 0.95, wBone * 0.72, -0.25, 0, TAU);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(tw * 0.98, shY + h * 0.035, wBone * 0.95, wBone * 0.72, 0.25, 0, TAU);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = A.rgba(pal.armor, 0.75);
      ctx.beginPath();
      ctx.ellipse(-tw * 0.98, shY + h * 0.02, wBone * 0.5, wBone * 0.32, -0.25, 0, TAU); ctx.fill();
      ctx.beginPath();
      ctx.ellipse(tw * 0.98, shY + h * 0.02, wBone * 0.5, wBone * 0.32, 0.25, 0, TAU); ctx.fill();
    }

    /* cinto e fivela */
    ctx.fillStyle = pal.cloth2 || '#222';
    ctx.fillRect(-tw * 0.84, hipY - h * 0.075, tw * 1.68, h * 0.075);
    ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.4;
    ctx.strokeRect(-tw * 0.84, hipY - h * 0.075, tw * 1.68, h * 0.075);
    ctx.fillStyle = '#e8c46a';
    ctx.fillRect(-h * 0.035, hipY - h * 0.07, h * 0.07, h * 0.065);

    /* tabardo até o joelho */
    if (pal.cloth2) {
      ctx.fillStyle = pal.cloth2;
      ctx.beginPath();
      ctx.moveTo(-tw * 0.6, hipY - h * 0.03);
      ctx.lineTo(tw * 0.6, hipY - h * 0.03);
      ctx.lineTo(tw * 0.46, hipY + h * 0.18);
      ctx.lineTo(0, hipY + h * 0.13);
      ctx.lineTo(-tw * 0.46, hipY + h * 0.18);
      ctx.closePath(); ctx.fill();
    }

    A.head(ctx, shY - h * 0.125, h * 0.16, pal, o.head, t);

    var hand = A.arm(ctx, shY, p.armA, h * 0.31, wBone, pal.cloth || '#444');
    /* manopla */
    ctx.fillStyle = pal.armor2 || pal.armor || pal.cloth2 || '#333';
    ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(hand[0], hand[1], wBone * 0.42, 0, TAU); ctx.fill(); ctx.stroke();
    if (o.weapon) A.weapon(ctx, o.weapon, hand[0], hand[1], p.wpn, (h / 58) * (o.weaponScale || 0.95));

    ctx.restore();
    ctx.restore();
  };

  /* ---------------- jogador ---------------- */
  /* paleta visual montada a partir da armadura/capa equipada */
  A.playerPalette = function (clsId, armorId) {
    var cls = G.CLASSES[clsId] || G.CLASSES.guerreiro;
    var ar = G.ARMORS[armorId] || null;
    var base = cls.palette;
    var c = (ar && ar.colors) || {};
    return {
      skin: base.skin,
      hair: base.hair,
      glow: base.glow,
      cloth: c.cloth || base.cloth,
      cloth2: c.cloth2 || base.cloth2,
      armor: c.armor || base.armor,
      armor2: c.armor2 || base.armor2,
      cape: c.cape || base.cloth2
    };
  };

  A.player = function (ctx, e) {
    var cls = G.CLASSES[e.cls] || G.CLASSES.guerreiro;
    var pal = e.pal || A.playerPalette(e.cls, e.armorId);
    var head = e.headKind || (e.cls === 'guerreiro' ? 'helmet' : (e.cls === 'mago' ? 'wizard' : 'hood'));

    if (e.invuln > 0 && Math.floor(e.invuln * 20) % 2 === 0) ctx.globalAlpha = 0.55;
    if (e.state === 'skill') A.glow(ctx, G.cx(e), G.cy(e), 52, pal.glow, 0.35);

    A.humanoid(ctx, e, {
      h: 66,
      pal: pal,
      weapon: e.weapon,
      head: head,
      cape: true,
      capeColor: pal.cape,
      bulky: e.cls === 'guerreiro'
    });

    if (e.weapon && e.weapon.style === 'orb') {
      A.glow(ctx, G.cx(e), G.cy(e) - 36, 24, e.weapon.color || '#8f7bff', 0.3);
    }
    ctx.globalAlpha = 1;
  };

  /* ---------------- paletas de inimigos ---------------- */
  A.PAL = {
    goblin: { skin: '#6f9a52', cloth: '#4a3a2a', cloth2: '#33261a', armor2: '#2a1f14', glow: '#ffe066' },
    skeleton: { skin: '#e0dac4', cloth: '#3a3448', cloth2: '#241f30', armor: '#8d8676', armor2: '#5a5446', glow: '#7fd0ff' },
    zombie: { skin: '#7f8a5a', cloth: '#3c3a2a', cloth2: '#26251a', armor: null, armor2: '#1e1d14', glow: '#c8ff6a' },
    armored: { skin: '#c9b59a', cloth: '#2a2630', cloth2: '#171420', armor: '#5f6472', armor2: '#343844', glow: '#ff6a4a' },
    abyssguard: { skin: '#7a6a7a', cloth: '#2a1220', cloth2: '#160810', armor: '#7a2a3a', armor2: '#3d1220', glow: '#ff3d6e' },
    bonecaller: { skin: '#b9ad9a', cloth: '#3b3452', cloth2: '#221d33', armor: '#7f6bd8', armor2: '#453a7a', glow: '#8f7bff' },
    imp: { body: '#8a2f2f', wing: '#3d1220', skin: '#a83a3a', glow: '#ffb347' },
    bat: { body: '#4a3352', wing: '#2c1e34', glow: '#ff6a8a' },
    slime: { body: '#5aa86a', body2: '#3d7a4a', glow: '#c8ff9a' },
    spider: { body: '#2f2438', leg: '#1c1622', glow: '#ff3d6e' },
    wraith: { body: '#2a2440', body2: '#171226', glow: '#7fd0ff' }
  };

  A.bat = function (ctx, e) {
    var t = G.time || 0;
    var flap = Math.sin(t * 16 + (e.seed || 0));
    var P = A.PAL.bat;
    ctx.save();
    ctx.translate(G.cx(e), G.cy(e));
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    ctx.fillStyle = P.wing; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(-26, -16 * flap - 8, -42, 3 * flap);
    ctx.quadraticCurveTo(-24, 2, -6, 7);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, -2);
    ctx.quadraticCurveTo(26, -16 * flap - 8, 42, 3 * flap);
    ctx.quadraticCurveTo(24, 2, 6, 7);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.body;
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7, -9); ctx.lineTo(-10, -20); ctx.lineTo(-2, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(7, -9); ctx.lineTo(10, -20); ctx.lineTo(2, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.glow;
    ctx.beginPath(); ctx.arc(-4, -2, 2.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -2, 2.4, 0, TAU); ctx.fill();
    ctx.restore();
  };

  A.slime = function (ctx, e) {
    var t = G.time || 0;
    var P = A.PAL.slime;
    var air = e.anim === 'jump' || e.anim === 'fall';
    var sq = air ? 1.14 : 1 + Math.sin(t * 5 + (e.seed || 0)) * 0.06;
    var r = e.w * 0.5;
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    A.shadow(ctx, 0, 0, r * 1.7, 0.3);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    var rx = r * (2 - sq) * 0.92, ry = r * sq * 1.05;
    ctx.fillStyle = P.body; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.quadraticCurveTo(-rx * 1.1, -ry * 1.7, 0, -ry * 1.75);
    ctx.quadraticCurveTo(rx * 1.1, -ry * 1.7, rx, 0);
    ctx.quadraticCurveTo(0, ry * 0.22, -rx, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = A.rgba('#ffffff', 0.28);
    ctx.beginPath(); ctx.ellipse(-rx * 0.35, -ry * 1.2, rx * 0.28, ry * 0.35, -0.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0d0a14';
    ctx.beginPath(); ctx.arc(rx * 0.18, -ry * 0.85, 3.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(rx * 0.6, -ry * 0.8, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = P.glow;
    ctx.beginPath(); ctx.arc(rx * 0.2, -ry * 0.88, 1.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(rx * 0.62, -ry * 0.83, 1.3, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#0d0a14'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(rx * 0.4, -ry * 0.5, 5, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
  };

  A.spider = function (ctx, e) {
    var t = G.time || 0;
    var P = A.PAL.spider;
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    A.shadow(ctx, 0, 0, e.w * 0.95, 0.35);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    var i, a, kx, ky;
    ctx.strokeStyle = A.OUT; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (i = 0; i < 4; i++) {
      a = -0.55 + i * 0.42;
      kx = Math.sin(a) * 26; ky = -Math.cos(a) * 16;
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.quadraticCurveTo(kx * 0.6 - 8, -26 + Math.sin(t * 9 + i) * 2, kx - 4, -2);
      ctx.stroke();
    }
    ctx.strokeStyle = P.leg; ctx.lineWidth = 3;
    for (i = 0; i < 4; i++) {
      a = -0.55 + i * 0.42;
      kx = Math.sin(a) * 26; ky = -Math.cos(a) * 16;
      ctx.beginPath();
      ctx.moveTo(-6, -12);
      ctx.quadraticCurveTo(kx * 0.6 - 8, -26 + Math.sin(t * 9 + i) * 2, kx - 4, -2);
      ctx.stroke();
    }
    ctx.fillStyle = P.body; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(-6, -14, 17, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(10, -12, 10, 9, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.glow;
    ctx.beginPath(); ctx.arc(9, -15, 2.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -14, 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -19, 1.6, 0, TAU); ctx.fill();
    ctx.restore();
  };

  A.wraith = function (ctx, e) {
    var t = G.time || 0;
    var P = A.PAL.wraith;
    var bob = Math.sin(t * 2.4 + (e.seed || 0)) * 4;
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    A.glow(ctx, 0, -e.h * 0.6, e.h * 0.7, P.glow, 0.14);
    ctx.translate(0, bob);
    var w = e.w * 0.55, hh = e.h * 0.92;
    ctx.fillStyle = P.body; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-w * 0.9, -hh * 0.15);
    ctx.quadraticCurveTo(-w * 1.05, -hh * 0.95, 0, -hh);
    ctx.quadraticCurveTo(w * 1.05, -hh * 0.95, w * 0.9, -hh * 0.15);
    ctx.lineTo(w * 0.7, -hh * 0.05);
    ctx.lineTo(w * 0.8, -hh * 0.3);
    ctx.lineTo(w * 0.2, 0);
    ctx.lineTo(w * 0.1, -hh * 0.22);
    ctx.lineTo(-w * 0.4, -hh * 0.02);
    ctx.lineTo(-w * 0.5, -hh * 0.28);
    ctx.lineTo(-w * 0.85, -hh * 0.08);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(4,2,10,.85)';
    ctx.beginPath(); ctx.ellipse(0, -hh * 0.72, w * 0.6, hh * 0.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = P.glow;
    ctx.beginPath(); ctx.arc(-w * 0.24, -hh * 0.72, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.24, -hh * 0.72, 3, 0, TAU); ctx.fill();
    /* mãos */
    ctx.strokeStyle = '#cfd6e8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w * 0.6, -hh * 0.45); ctx.lineTo(w * 1.25, -hh * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-w * 0.6, -hh * 0.42); ctx.lineTo(-w * 1.2, -hh * 0.52); ctx.stroke();
    ctx.restore();
  };

  A.imp = function (ctx, e) {
    var t = G.time || 0;
    var P = A.PAL.imp;
    var flap = Math.sin(t * 18 + (e.seed || 0));
    var bob = Math.sin(t * 3 + (e.seed || 0)) * 3;
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    ctx.translate(0, bob);
    ctx.fillStyle = P.wing; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -22);
    ctx.quadraticCurveTo(-28, -44 * flap - 10, -34, -14);
    ctx.quadraticCurveTo(-20, -18, -8, -12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -22);
    ctx.quadraticCurveTo(28, -44 * flap - 10, 34, -14);
    ctx.quadraticCurveTo(20, -18, 8, -12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.body; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, -18, 11, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(2, -32, 10, 9.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e3d8c4'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-5, -38); ctx.lineTo(-9, -49); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(7, -38); ctx.lineTo(11, -49); ctx.stroke();
    ctx.fillStyle = P.glow;
    ctx.beginPath(); ctx.arc(-2, -33, 2.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(6, -33, 2.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = P.skin; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-14, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(14, 0); ctx.stroke();
    ctx.restore();
  };

  /* dispatcher de inimigos */
  A.enemy = function (ctx, e) {
    var art = e.art || 'goblin';
    ctx.save();
    if (e.hitFlash > 0) ctx.filter = 'brightness(2.6) saturate(0.4)';
    var W = G.WEAPONS;
    switch (art) {
      case 'goblin':
        A.humanoid(ctx, e, { h: e.h * 1.06, pal: A.PAL.goblin, head: 'ears', weapon: W.adaga_sombria, weaponScale: 0.8 });
        break;
      case 'skeleton':
        A.humanoid(ctx, e, { h: e.h * 1.04, pal: A.PAL.skeleton, head: 'skull', weapon: W.espada_ferro });
        break;
      case 'zombie':
        A.humanoid(ctx, e, { h: e.h * 1.02, pal: A.PAL.zombie, head: null });
        break;
      case 'armored':
        A.humanoid(ctx, e, { h: e.h * 1.02, pal: A.PAL.armored, head: 'helmet', weapon: W.machado_guerra, bulky: true });
        break;
      case 'abyssguard':
        A.humanoid(ctx, e, { h: e.h * 1.04, pal: A.PAL.abyssguard, head: 'horned', weapon: W.machado_carniceiro, bulky: true, cape: true, capeColor: '#2a0a14' });
        break;
      case 'bonecaller':
        A.humanoid(ctx, e, { h: e.h, pal: A.PAL.bonecaller, head: 'hood', weapon: W.cajado_carvalho, cape: true, capeColor: '#221d33' });
        break;
      case 'bat': A.bat(ctx, e); break;
      case 'slime': A.slime(ctx, e); break;
      case 'spider': A.spider(ctx, e); break;
      case 'wraith': A.wraith(ctx, e); break;
      case 'imp': A.imp(ctx, e); break;
      default: A.humanoid(ctx, e, { h: e.h, pal: A.PAL.goblin, head: 'ears', weapon: W.adaga_sombria });
    }
    ctx.filter = 'none';
    ctx.restore();
  };

  /* ---------------- chefes ---------------- */
  A.gorgar = function (ctx, e) {
    var t = G.time || 0;
    ctx.save();
    ctx.translate(G.cx(e), G.cy(e));
    A.glow(ctx, 0, 0, e.w * 1.1, '#ff8a3d', 0.13 + Math.sin(t * 2) * 0.03);
    ctx.restore();
    A.humanoid(ctx, e, { h: e.h, pal: e.pal, head: null, weapon: G.WEAPONS.machado_carniceiro, weaponScale: 2.0, bulky: true });
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    ctx.fillStyle = 'rgba(255,138,61,.75)';
    ctx.beginPath(); ctx.arc(-e.w * 0.14, -e.h * 0.88, 3.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(e.w * 0.14, -e.h * 0.88, 3.2, 0, TAU); ctx.fill();
    ctx.restore();
  };

  A.viuva = function (ctx, e) {
    var t = G.time || 0;
    var i, ang, len = e.w * 5.2;
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    A.shadow(ctx, 0, 0, e.w * 1.6, 0.45);
    ctx.lineCap = 'round';
    for (i = 0; i < 4; i++) {
      ang = -0.75 + i * 0.5;
      var step = Math.sin(t * 6 + i * 1.4) * 3;
      ctx.strokeStyle = A.OUT; ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(0, -e.h * 0.3);
      ctx.quadraticCurveTo(Math.sin(ang) * len * 0.5, -e.h * 0.75 - 14, Math.sin(ang) * len * 0.55 - 10, 0 + step);
      ctx.stroke();
      ctx.strokeStyle = '#4a2036'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -e.h * 0.3);
      ctx.quadraticCurveTo(Math.sin(ang) * len * 0.5, -e.h * 0.75 - 14, Math.sin(ang) * len * 0.55 - 10, 0 + step);
      ctx.stroke();
    }
    ctx.fillStyle = '#1b1424'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-e.w * 0.42, -e.h * 0.24, e.w * 0.62, e.h * 0.3, 0, 0, TAU);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b8486b';
    ctx.beginPath(); ctx.ellipse(-e.w * 0.42, -e.h * 0.24, e.w * 0.3, e.h * 0.14, 0, 0, TAU); ctx.fill();
    ctx.restore();

    var proxy = {
      x: e.x, y: e.y, w: e.w, h: e.h * 0.68, facing: e.facing,
      anim: e.anim, animT: e.animT, atkDur: e.atkDur, seed: e.seed, hitFlash: 0
    };
    A.humanoid(ctx, proxy, { h: e.h * 0.68, pal: e.pal, head: 'crown', weapon: null, shadow: false });
  };

  A.malakar = function (ctx, e) {
    var t = G.time || 0;
    var bob = Math.sin(t * 2.2) * 5;
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    ctx.translate(0, bob);
    A.glow(ctx, 0, -e.h * 0.62, e.h * 0.95, '#8f7bff', 0.2);
    var w = e.w * 0.6, hh = e.h * 0.95;
    ctx.fillStyle = e.pal.cloth; ctx.strokeStyle = A.OUT; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-w * 0.55, -hh * 0.72);
    ctx.quadraticCurveTo(-w * 0.9, -hh * 0.95, 0, -hh * 0.98);
    ctx.quadraticCurveTo(w * 0.9, -hh * 0.95, w * 0.55, -hh * 0.72);
    ctx.quadraticCurveTo(w * 1.35, -hh * 0.2, w * 1.1, -hh * 0.04);
    ctx.lineTo(w * 0.5, -hh * 0.14);
    ctx.lineTo(w * 0.1, 0);
    ctx.lineTo(-w * 0.4, -hh * 0.12);
    ctx.lineTo(-w * 1.05, -hh * 0.02);
    ctx.quadraticCurveTo(-w * 1.25, -hh * 0.25, -w * 0.55, -hh * 0.72);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#08060f';
    ctx.beginPath(); ctx.ellipse(-w * 0.06, -hh * 0.78, w * 0.36, hh * 0.13, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = e.pal.glow;
    ctx.beginPath(); ctx.arc(-w * 0.2, -hh * 0.79, 3, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.12, -hh * 0.79, 3, 0, TAU); ctx.fill();
    A.weapon(ctx, G.WEAPONS.cajado_abismo, w * 0.9, -hh * 0.5, -0.25, 1.5);
    for (var i = 0; i < 3; i++) {
      var a = t * 1.1 + i * 2.1;
      var sx = Math.cos(a) * w * 1.5, sy = -hh * 0.72 + Math.sin(a * 1.3) * 16;
      ctx.fillStyle = '#e0dac4'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#08060f';
      ctx.beginPath(); ctx.arc(sx - 2, sy - 1, 1.6, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(sx + 2, sy - 1, 1.6, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  A.abismo = function (ctx, e) {
    var t = G.time || 0;
    ctx.save();
    ctx.translate(G.cx(e), G.cy(e));
    A.glow(ctx, 0, 0, e.w * 1.2, '#ff4a4a', 0.12 + Math.sin(t * 4) * 0.03);
    ctx.restore();
    A.humanoid(ctx, e, { h: e.h, pal: e.pal, head: 'horned', weapon: G.WEAPONS.espada_crepusculo, weaponScale: 1.9, bulky: true, cape: true, capeColor: '#1a0d14' });
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    ctx.fillStyle = '#ff4a4a';
    ctx.fillRect(-e.w * 0.18, -e.h * 0.79, e.w * 0.36, 3);
    ctx.restore();
  };

  A.devorador = function (ctx, e) {
    var t = G.time || 0;
    var flap = Math.sin(t * 3);
    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h * 0.62);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    ctx.fillStyle = '#2a0f1c'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-e.w * 0.2, -e.h * 0.2);
    ctx.quadraticCurveTo(-e.w * 1.9, -e.h * 0.95 - flap * 14, -e.w * 2.1, e.h * 0.35);
    ctx.quadraticCurveTo(-e.w * 1.2, e.h * 0.05, -e.w * 0.3, e.h * 0.22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.w * 0.2, -e.h * 0.2);
    ctx.quadraticCurveTo(e.w * 1.9, -e.h * 0.95 - flap * 14, e.w * 2.1, e.h * 0.35);
    ctx.quadraticCurveTo(e.w * 1.2, e.h * 0.05, e.w * 0.3, e.h * 0.22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    A.humanoid(ctx, e, { h: e.h, pal: e.pal, head: 'horned', weapon: null, bulky: true, weaponScale: 2.2 });

    ctx.save();
    ctx.translate(G.cx(e), e.y + e.h);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    A.glow(ctx, 0, -e.h * 0.56, e.w * 0.45, '#ff3d6e', 0.35 + Math.sin(t * 5) * 0.08);
    ctx.fillStyle = '#ffe9a8';
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * e.w * 0.09 - 4, -e.h * 0.36);
      ctx.lineTo(i * e.w * 0.09, -e.h * 0.29);
      ctx.lineTo(i * e.w * 0.09 + 4, -e.h * 0.36);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ff3d6e';
    ctx.beginPath(); ctx.arc(-e.w * 0.16, -e.h * 0.86, 4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(e.w * 0.16, -e.h * 0.86, 4, 0, TAU); ctx.fill();
    ctx.restore();
  };

  A.boss = function (ctx, e) {
    ctx.save();
    if (e.hitFlash > 0) ctx.filter = 'brightness(2.2) saturate(0.5)';
    switch (e.art) {
      case 'gorgar': A.gorgar(ctx, e); break;
      case 'viuva': A.viuva(ctx, e); break;
      case 'malakar': A.malakar(ctx, e); break;
      case 'abismo': A.abismo(ctx, e); break;
      case 'devorador': A.devorador(ctx, e); break;
      default: A.humanoid(ctx, e, { h: e.h, pal: e.pal || A.PAL.armored, head: 'horned', weapon: null, bulky: true });
    }
    ctx.filter = 'none';
    ctx.restore();
  };

  A.entity = function (ctx, e) {
    if (e.kind === 'player') A.player(ctx, e);
    else if (e.kind === 'boss') A.boss(ctx, e);
    else A.enemy(ctx, e);
  };

  /* ---------------- projéteis ---------------- */
  A.proj = function (ctx, p, t) {
    var c = p.color || '#ffe9a8';
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
    var ang = Math.atan2(p.vy || 0, p.vx || 0);

    if (p.kind === 'arrow' || p.kind === 'knife' || p.kind === 'swordbeam') {
      ctx.rotate(ang);
      if (p.kind === 'arrow') {
        ctx.strokeStyle = '#c9a15c'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(8, 0); ctx.stroke();
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(4, -5); ctx.lineTo(4, 5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = c; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-24, -5); ctx.moveTo(-18, 0); ctx.lineTo(-24, 5); ctx.stroke();
      } else if (p.kind === 'knife') {
        ctx.rotate(t * 12);
        ctx.fillStyle = c; ctx.strokeStyle = A.OUT; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(4, 2); ctx.lineTo(0, 10); ctx.lineTo(-4, 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(34, 0); ctx.quadraticCurveTo(0, -16, -26, 0);
        ctx.quadraticCurveTo(0, 16, 34, 0);
        ctx.closePath(); ctx.fill();
          }
    } else if (p.kind === 'skull') {
      ctx.fillStyle = '#e0dac4'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#08060f';
      ctx.beginPath(); ctx.arc(-3, -1, 2.2, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(3, -1, 2.2, 0, TAU); ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(-3, -1, 1, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(3, -1, 1, 0, TAU); ctx.fill();
      ctx.strokeStyle = A.rgba(c, 0.35); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 14 + Math.sin(t * 8) * 3, 0, TAU); ctx.stroke();
    } else if (p.kind === 'web') {
      ctx.strokeStyle = '#d8d2e8'; ctx.lineWidth = 1.6;
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * TAU + t;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 6 + (i % 3) * 3, a, a + 1.1); ctx.stroke();
      }
    } else if (p.kind === 'shockwave') {
      var pr = 1 - p.life / (p.maxLife || 1);
      ctx.strokeStyle = A.rgba(c, 1 - pr);
      ctx.lineWidth = 7 * (1 - pr) + 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w * 0.5, p.h * 0.5 * (0.4 + pr), 0, Math.PI, TAU);
      ctx.stroke();
    } else {
      /* orbes e magias */
      A.glow(ctx, 0, 0, (p.w > p.h ? p.w : p.h) * 0.85, c, 0.75);
      ctx.fillStyle = c;
      ctx.beginPath();
      var r = Math.min(p.w, p.h) * 0.42;
      ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, TAU); ctx.fill();
      if (p.kind === 'fire') {
        ctx.fillStyle = 'rgba(255,120,40,.55)';
        for (var k = 0; k < 4; k++) {
          var fa = t * 9 + k * 1.6;
          ctx.beginPath();
          ctx.arc(Math.cos(fa) * 7, Math.sin(fa) * 7 - 2, 4 + (k % 2), 0, TAU);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  };

  /* ---------------- rastros de golpe ---------------- */
  A.slash = function (ctx, s) {
    var pr = G.clamp(1 - s.life / s.maxLife, 0, 1);
    var a = 0.85 * (1 - pr);
    ctx.save();
    ctx.translate(s.x + s.w / 2, s.y + s.h / 2);
    ctx.scale(s.facing < 0 ? -1 : 1, 1);
    ctx.rotate(-0.5 + pr * 1.1);
    var R = s.w * 0.62;
    ctx.strokeStyle = s.color || 'rgba(255,255,255,' + a + ')';
    ctx.lineCap = 'round';
    ctx.lineWidth = 9 * (1 - pr) + 2;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(0, 0, R, -1.15, 0.75);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (a * 0.75) + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, R + 5, -0.9, 0.55);
    ctx.stroke();
    ctx.restore();
  };

  /* ---------------- cenários ---------------- */
  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  A.hash = hash;

  A.skyline = function (ctx, camX, pal, type, baseY, scale, alpha) {
    var W = G.cfg.W;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pal;
    for (var i = -1; i < 12; i++) {
      var seed = i + 3;
      var x = i * 150 - (camX * scale) % 150;
      var hgt = 70 + hash(seed) * 130;
      if (type === 'tree') {
        ctx.beginPath();
        ctx.moveTo(x + 20, baseY);
        ctx.lineTo(x + 8, baseY - hgt * 0.55);
        ctx.lineTo(x + 26, baseY - hgt * 0.62);
        ctx.lineTo(x + 4, baseY - hgt);
        ctx.lineTo(x - 18, baseY - hgt * 0.6);
        ctx.lineTo(x - 2, baseY - hgt * 0.52);
        ctx.lineTo(x - 16, baseY);
        ctx.closePath(); ctx.fill();
      } else if (type === 'pillar') {
        ctx.fillRect(x, baseY - hgt, 34, hgt);
        ctx.fillRect(x - 8, baseY - hgt - 16, 50, 18);
        ctx.fillRect(x - 6, baseY - 12, 46, 12);
      } else if (type === 'banner') {
        ctx.fillRect(x + 10, baseY - hgt, 26, hgt);
        ctx.beginPath();
        ctx.moveTo(x - 22, baseY - hgt + 10);
        ctx.lineTo(x + 58, baseY - hgt + 10);
        ctx.lineTo(x + 58, baseY - hgt + hgt * 0.5);
        ctx.lineTo(x + 18, baseY - hgt + hgt * 0.38);
        ctx.lineTo(x - 22, baseY - hgt + hgt * 0.55);
        ctx.closePath(); ctx.fill();
      } else if (type === 'skull') {
        ctx.beginPath(); ctx.arc(x + 25, baseY - hgt * 0.7, 26, 0, TAU); ctx.fill();
        ctx.fillRect(x + 6, baseY - hgt * 0.62, 38, hgt * 0.62);
      } else {
        ctx.fillRect(x, baseY - hgt, 44, hgt);
        ctx.beginPath();
        ctx.arc(x + 22, baseY - hgt, 22, Math.PI, TAU);
        ctx.fill();
        ctx.fillRect(x + 14, baseY - hgt - 46, 16, 28);
        ctx.fillRect(x - 2, baseY - hgt - 30, 48, 10);
      }
    }
    ctx.restore();
  };

  A._grads = {};

  /* cenário pintado carregado (se disponível) */
  A.bgImage = function (stage) {
    var key = stage && stage.palette && stage.palette.key;
    if (!key || !G.BG_IMG) return null;
    var im = G.BG_IMG[key];
    return (im && G.BG_READY && G.BG_READY[key]) ? im : null;
  };

  A.background = function (ctx, stage, camX) {
    var W = G.cfg.W, H = G.cfg.H, pal = stage.palette;
    var t = G.time || 0;
    var img = A.bgImage(stage);

    if (img) {
      /* pinta cobrindo a tela, com parallax bem sutil */
      var dw = W + 64, dh = dw * img.height / img.width;
      if (dh < H) { dh = H; dw = dh * img.width / img.height; }
      var px = -32 - ((camX * 0.02) % 32);
      ctx.drawImage(img, px, (H - dh) * 0.5, dw, dh);

      /* correção de cor para casar com o elemento da fase */
      ctx.fillStyle = A.rgba(pal.glow, 0.045);
      ctx.fillRect(0, 0, W, H);

      /* escurece a base para o chão do jogo se destacar */
      var dk = A._grads['dk' + stage.id];
      if (!dk) {
        dk = ctx.createLinearGradient(0, H * 0.52, 0, H);
        dk.addColorStop(0, 'rgba(4,3,8,0)');
        dk.addColorStop(1, 'rgba(4,3,8,.72)');
        A._grads['dk' + stage.id] = dk;
      }
      ctx.fillStyle = dk;
      ctx.fillRect(0, H * 0.52, W, H * 0.48);
    } else {
      var key = 'bg' + stage.id;
      var g = A._grads[key];
      if (!g) {
        g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, pal.sky1);
        g.addColorStop(0.62, pal.sky2);
        g.addColorStop(1, pal.sky2);
        A._grads[key] = g;
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      /* lua / sol */
      var mx = W * 0.74 - camX * 0.02;
      var my = H * 0.2;
      A.glow(ctx, mx, my, 190, pal.glow, 0.22);
      ctx.fillStyle = A.rgba('#e8e2d0', 0.92);
      ctx.beginPath(); ctx.arc(mx, my, 52, 0, TAU); ctx.fill();
      ctx.fillStyle = A.rgba(pal.sky1, 0.9);
      ctx.beginPath(); ctx.arc(mx - 16, my - 12, 50, 0, TAU); ctx.fill();

      A.skyline(ctx, camX, pal.sky2, stage.props, 430, 0.12, 0.55);
      A.skyline(ctx, camX + 60, A.rgba('#000000', 0.5), stage.props, 470, 0.26, 0.35);
    }

    /* névoa em camadas */
    for (var i = 0; i < 3; i++) {
      var y = 300 + i * 58 + Math.sin(t * 0.6 + i) * 6;
      var off = (camX * (0.2 + i * 0.08) + t * (8 + i * 4)) % (W + 300);
      ctx.fillStyle = A.rgba(pal.fog, 0.07 + i * 0.02);
      ctx.beginPath();
      ctx.ellipse(300 - off, y, 320, 26, 0, 0, TAU);
      ctx.ellipse(820 - off, y + 10, 260, 20, 0, 0, TAU);
      ctx.fill();
    }

    /* poeira/partículas suspensas dão vida ao cenário */
    for (var m = 0; m < 18; m++) {
      var mx2 = (hash(m * 5.3) * (W + 80) + t * (5 + (m % 4) * 3) - camX * 0.04) % (W + 80);
      if (mx2 < 0) mx2 += W + 80;
      var my2 = hash(m * 9.1) * H * 0.72 + Math.sin(t * 0.5 + m) * 9;
      ctx.globalAlpha = 0.12 + hash(m * 3.7) * 0.22;
      ctx.fillStyle = (m % 5 === 0) ? pal.glow : '#e8e2d0';
      ctx.fillRect(mx2, my2, 1.6, 1.6);
    }
    ctx.globalAlpha = 1;
  };

  /* vinheta cinematográfica (em espaço de tela) */
  A._vig = null;
  A.vignette = function (ctx) {
    var W = G.cfg.W, H = G.cfg.H;
    if (!A._vig) {
      var g = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.32, W / 2, H * 0.48, H * 0.92);
      g.addColorStop(0, 'rgba(4,3,8,0)');
      g.addColorStop(0.72, 'rgba(4,3,8,.14)');
      g.addColorStop(1, 'rgba(4,3,8,.58)');
      A._vig = g;
    }
    ctx.fillStyle = A._vig;
    ctx.fillRect(0, 0, W, H);
  };

  A.ground = function (ctx, stage, camX) {
    var W = G.cfg.W, H = G.cfg.H, pal = stage.palette;
    var gy = A.groundY(stage);
    var key = 'gd' + stage.id;
    var g = A._grads[key];
    if (!g) {
      g = ctx.createLinearGradient(0, gy, 0, H);
      g.addColorStop(0, pal.ground);
      g.addColorStop(1, pal.ground2);
      A._grads[key] = g;
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = A.rgba(pal.glow, 0.35);
    ctx.fillRect(0, gy, W, 3);

    /* ladrilhos */
    ctx.strokeStyle = A.rgba('#000000', 0.35);
    ctx.lineWidth = 2;
    var off = camX % 96;
    for (var x = -off; x < W + 96; x += 96) {
      ctx.beginPath(); ctx.moveTo(x, gy + 4); ctx.lineTo(x - 26, H); ctx.stroke();
    }
    for (var y = gy + 34; y < H; y += 34) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    /* rachaduras */
    ctx.strokeStyle = A.rgba(pal.accent, 0.5);
    ctx.lineWidth = 2;
    for (var i = 0; i < 9; i++) {
      var px = (i * 317 - camX * 0.9) % (W + 200);
      var py = gy + 30 + hash(i) * 60;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 18, py + 8);
      ctx.lineTo(px + 30, py + 2);
      ctx.stroke();
    }
  };

  A.groundY = function (stage) {
    var gy = stage && stage.groundY;
    if (typeof gy !== 'number' || !isFinite(gy)) gy = G.cfg.H - 72;
    return gy;
  };

  A.prop = function (ctx, x, gy, type, seed) {
    var s = 0.85 + hash(seed) * 0.4;
    if (typeof gy !== 'number' || !isFinite(gy)) gy = G.cfg.H - 72;
    if (typeof x !== 'number' || !isFinite(x)) return;
    ctx.save();
    ctx.translate(x, gy);
    ctx.scale(s, s);
    ctx.globalAlpha = 0.9;
    if (type === 'tombstone') {
      ctx.fillStyle = '#3b3542'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-22, 0); ctx.lineTo(-22, -52);
      ctx.quadraticCurveTo(-22, -78, 0, -78);
      ctx.quadraticCurveTo(22, -78, 22, -52);
      ctx.lineTo(22, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -64); ctx.lineTo(8, -64); ctx.moveTo(0, -72); ctx.lineTo(0, -52); ctx.stroke();
    } else if (type === 'pillar') {
      ctx.fillStyle = '#2e3a44'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
      ctx.fillRect(-16, -120, 32, 120); ctx.strokeRect(-16, -120, 32, 120);
      ctx.fillRect(-24, -134, 48, 16); ctx.strokeRect(-24, -134, 48, 16);
      ctx.fillStyle = 'rgba(127,208,255,.15)';
      ctx.fillRect(-12, -110, 8, 100);
    } else if (type === 'tree') {
      ctx.fillStyle = '#251f1a'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(-6, -70, -26, -120);
      ctx.quadraticCurveTo(-4, -96, 4, -58);
      ctx.quadraticCurveTo(10, -110, 30, -132);
      ctx.quadraticCurveTo(20, -80, 12, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (type === 'skull') {
      ctx.fillStyle = '#cfc7b2'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, -22, 20, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillRect(-10, -10, 20, 12);
      ctx.fillStyle = '#14121c';
      ctx.beginPath(); ctx.arc(-7, -26, 5, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(7, -26, 5, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = '#3a1a24'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-18, -150); ctx.lineTo(18, -150);
      ctx.lineTo(18, -30); ctx.lineTo(0, -46); ctx.lineTo(-18, -30);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8c3b52';
      ctx.beginPath(); ctx.arc(0, -100, 9, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  /* ---------------- itens ---------------- */
  A.coin = function (ctx, x, y, t, v) {
    var w = Math.abs(Math.cos(t * 4 + x * 0.01)) * 7 + 3;
    ctx.save();
    ctx.translate(x, y);
    A.glow(ctx, 0, 0, 18, '#ffd75e', 0.35);
    ctx.fillStyle = '#ffd75e'; ctx.strokeStyle = '#8a6410'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, w, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  };

  A.pickup = function (ctx, p, t) {
    var bob = Math.sin(t * 3 + p.x * 0.02) * 3;
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2 + bob);
    if (p.kind === 'coin') {
      A.coin(ctx, 0, 0, t, p.value);
    } else if (p.kind === 'hp') {
      A.glow(ctx, 0, 0, 22, '#ff4a6a', 0.5);
      ctx.fillStyle = '#ff4a6a'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.bezierCurveTo(-14, -2, -8, -13, 0, -5);
      ctx.bezierCurveTo(8, -13, 14, -2, 0, 9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (p.kind === 'mp') {
      A.glow(ctx, 0, 0, 22, '#5fa8ff', 0.5);
      ctx.fillStyle = '#5fa8ff'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -11); ctx.lineTo(7, 2); ctx.lineTo(0, 11); ctx.lineTo(-7, 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (p.kind === 'weapon') {
      A.glow(ctx, 0, 0, 26, p.color || '#ffd75e', 0.55);
      if (p.weapon) A.weapon(ctx, p.weapon, 0, 8, 2.4, 0.9);
    }
    ctx.restore();
  };

  A.chest = function (ctx, c, t) {
    var bob = Math.sin(t * 2 + c.x) * 1.2;
    ctx.save();
    ctx.translate(c.x + c.w / 2, c.y + c.h);
    if (!c.opened) A.glow(ctx, 0, -20, 40, '#ffd75e', 0.16 + Math.sin(t * 3) * 0.06);
    ctx.translate(0, bob);
    ctx.fillStyle = '#4a3324'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2.5;
    A.rr(ctx, -26, -30, 52, 30, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6b4a30';
    A.rr(ctx, -26, -30, 52, 12, 4); ctx.fill();
    ctx.fillStyle = '#e8c46a';
    ctx.fillRect(-4, -30, 8, 30);
    if (c.opened) {
      ctx.fillStyle = '#6b4a30';
      ctx.save(); ctx.translate(0, -30); ctx.rotate(-0.8);
      A.rr(ctx, -26, -14, 52, 14, 4); ctx.fill(); ctx.stroke();
      ctx.restore();
      A.glow(ctx, 0, -34, 26, '#ffd75e', 0.3);
    } else {
      ctx.fillStyle = '#e8c46a';
      ctx.beginPath(); ctx.arc(0, -18, 4, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  A.portal = function (ctx, p, t) {
    ctx.save();
    ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
    var pulse = 1 + Math.sin(t * 3) * 0.06;
    A.glow(ctx, 0, 0, p.w * 1.1, p.color || '#8f7bff', 0.4);
    ctx.scale(pulse, 1);
    for (var i = 0; i < 4; i++) {
      ctx.strokeStyle = A.rgba(p.color || '#8f7bff', 0.85 - i * 0.18);
      ctx.lineWidth = 3 - i * 0.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.w * 0.5 - i * 7, p.h * 0.5 - i * 6, 0, t * (1 + i * 0.4), t * (1 + i * 0.4) + 4.2);
      ctx.stroke();
    }
    ctx.fillStyle = A.rgba('#000000', 0.55);
    ctx.beginPath(); ctx.ellipse(0, 0, p.w * 0.32, p.h * 0.42, 0, 0, TAU); ctx.fill();
    ctx.restore();
  };

  A.icon = function (ctx, kind, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 20, s / 20);
    if (kind === 'potion') {
      ctx.fillStyle = '#b8323c'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 4, 11, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillRect(-4, -18, 8, 8); ctx.strokeRect(-4, -18, 8, 8);
      ctx.fillStyle = '#e8c46a'; ctx.fillRect(-6, -21, 12, 4);
    } else if (kind === 'mana') {
      ctx.fillStyle = '#5fa8ff'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(10, 6); ctx.lineTo(0, 16); ctx.lineTo(-10, 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 'heart') {
      ctx.fillStyle = '#ff4a6a'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 14); ctx.bezierCurveTo(-20, -2, -11, -18, 0, -7);
      ctx.bezierCurveTo(11, -18, 20, -2, 0, 14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (kind === 'fist') {
      ctx.fillStyle = '#e8a05a'; ctx.strokeStyle = A.OUT; ctx.lineWidth = 2;
      A.rr(ctx, -12, -10, 24, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9803f';
      for (var i = 0; i < 3; i++) ctx.fillRect(-9 + i * 7, -13, 5, 6);
    } else if (kind === 'wind') {
      ctx.strokeStyle = '#8fe6c8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (var k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(0, -8 + k * 8, 12, 0.4, 2.6);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#e8c46a';
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill();
    }
    ctx.restore();
  };

  /* Pré-aquece TODOS os brilhos usados em jogo no carregamento, para que
     nenhum canvas/gradiente seja criado durante o requestAnimationFrame. */
  A.warmGlows = function () {
    var cols = ['#ffffff', '#e8e2d0', '#e8c46a', '#ffd75e', '#ffb347', '#ff8a3d',
      '#ff4a4a', '#ff4a6a', '#ff6a6a', '#ff5a5a', '#7fe08a', '#6ef2b0', '#7fd0ff', '#5fa8ff',
      '#4aa8ff', '#8f7bff', '#c06bff', '#9acb62', '#d8d0ff', '#cfc7b2', '#b9b2a2',
      '#ff7a3d', '#cfd6e8', '#ff3d6e', '#ff5f9e', '#b8323c',
      'rgba(143,123,255,.6)', 'rgba(232,196,106,.5)', 'rgba(232,196,106,.6)',
      'rgba(232,196,106,.8)', 'rgba(184,50,60,.7)'];
    var i, k;
    for (k in G.ELEMENTS) if (G.ELEMENTS[k] && G.ELEMENTS[k].color) cols.push(G.ELEMENTS[k].color);
    for (k in G.WEAPONS) if (G.WEAPONS[k].color) cols.push(G.WEAPONS[k].color);
    for (k in G.RARITY) if (G.RARITY[k].color) cols.push(G.RARITY[k].color);
    for (k in G.BOSSES) if (G.BOSSES[k].palette && G.BOSSES[k].palette.glow) cols.push(G.BOSSES[k].palette.glow);
    for (k in A.PAL) if (A.PAL[k].glow) cols.push(A.PAL[k].glow);
    for (i = 0; i < cols.length; i++) A._glowSprite(cols[i]);
  };
  A.warmGlows();
})();

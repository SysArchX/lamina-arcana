/* LÂMINA ARCANA — bootstrap e loop principal */
(function () {
  'use strict';
  var G = window.G;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d', { alpha: false });
  var STEP = 1 / 60;
  var last = 0, acc = 0, started = false;

  G.canvas = canvas;
  G.ctx = ctx;
  G.time = 0;

  /* preferências salvas */
  var st = G.settings.load();
  G.audio.musicOn = st.music !== false;
  G.audio.sfxOn = st.sfx !== false;
  G.audio.musicVol = st.musicVol === undefined ? 0.8 : G.clamp(st.musicVol, 0, 1);
  G.audio.sfxVol = st.sfxVol === undefined ? 0.85 : G.clamp(st.sfxVol, 0, 1);
  G.haptics.on = st.vibrate !== false;
  if (G.i18n) G.i18n.setLang(st.lang || 'pt');

  G.input.init(canvas);

  function applyDPR() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.round(G.cfg.W * dpr);
    var h = Math.round(G.cfg.H * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
  }
  applyDPR();

  window.addEventListener('resize', applyDPR);
  window.addEventListener('orientationchange', function () { setTimeout(applyDPR, 120); });

  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* primeiro gesto: libera áudio e inicia trilha do menu */
  function firstGesture() {
    G.audio.resume();
    if (!G.game.run) G.audio.music('menu');
    /* trava em paisagem quando o navegador/capacitor permitir */
    try {
      if (window.screen && screen.orientation && screen.orientation.lock) {
        var lock = screen.orientation.lock('landscape');
        if (lock && lock.catch) lock.catch(function () {});
      }
    } catch (e) {}
    window.removeEventListener('pointerdown', firstGesture);
    window.removeEventListener('keydown', firstGesture);
  }
  window.addEventListener('pointerdown', firstGesture);
  window.addEventListener('keydown', firstGesture);

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && G.ui.screen === 'play') G.game.paused = true;
  });

  /* aviso visível de erro (ajuda a diagnosticar sem console) */
  var erroMostrado = false;
  function mostrarErro(msg) {
    if (erroMostrado) return;
    erroMostrado = true;
    var d = document.createElement('div');
    d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99;' +
      'background:rgba(60,8,14,.95);color:#ffd0d0;border:1px solid #b8323c;' +
      'border-radius:8px;padding:10px 14px;font:12px/1.5 monospace;white-space:pre-wrap';
    d.textContent = 'Erro: ' + msg + '\n(tire um print e reporte)';
    document.body.appendChild(d);
  }
  window.addEventListener('error', function (e) {
    mostrarErro((e.message || 'desconhecido') + '\n' + (e.filename || '') + ':' + (e.lineno || 0));
  });

  function loop(ts) {
    if (!last) last = ts;
    var dt = (ts - last) / 1000;
    last = ts;
    if (dt > 0.25) dt = 0.25;

    acc += dt;
    var guard = 0;
    while (acc >= STEP && guard < 4) {
      G.time += STEP;
      G.ui.update(STEP);
      G.input.justDown = {};
      acc -= STEP;
      guard++;
    }
    if (guard === 4) acc = 0;

    ctx.save();
    ctx.fillStyle = '#05050a';
    ctx.fillRect(0, 0, G.cfg.W, G.cfg.H);
    G.ui.draw(ctx, G.time);
    ctx.restore();

    G.input.endFrame();

    if (!started) {
      started = true;
      var boot = document.getElementById('boot');
      if (boot) {
        boot.classList.add('hide');
        setTimeout(function () { if (boot.parentNode) boot.parentNode.removeChild(boot); }, 600);
      }
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();

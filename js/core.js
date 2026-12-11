/* LÂMINA ARCANA — núcleo: utilidades, entrada (teclado + toque), áudio, save */
(function () {
  'use strict';
  var G = window.G = window.G || {};

  G.cfg = { W: 960, H: 540, GRAV: 2150, JUMP: 700, MAXDT: 1 / 30 };

  /* ---------------- utilidades ---------------- */
  G.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  G.lerp = function (a, b, t) { return a + (b - a) * t; };
  G.approach = function (a, b, s) { return a < b ? Math.min(a + s, b) : Math.max(a - s, b); };
  G.rnd = function (a, b) { if (a === undefined) { a = 0; b = 1; } if (b === undefined) { b = a; a = 0; } return a + Math.random() * (b - a); };
  G.rndInt = function (a, b) { return Math.floor(a + Math.random() * (b - a + 1)); };
  G.chance = function (p) { return Math.random() < p; };
  G.choice = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  G.sign = function (v) { return v < 0 ? -1 : 1; };
  G.aabb = function (a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  };
  G.cx = function (e) { return e.x + e.w / 2; };
  G.cy = function (e) { return e.y + e.h / 2; };
  G.dist = function (a, b) { var dx = G.cx(a) - G.cx(b), dy = G.cy(a) - G.cy(b); return Math.sqrt(dx * dx + dy * dy); };
  G.midi = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  G.roundRect = function (ctx, x, y, w, h, r) {
    if (r === undefined) r = 6;
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  /* ---------------- entrada ---------------- */
  var MAP = {
    left: ['arrowleft', 'a'],
    right: ['arrowright', 'd'],
    up: ['arrowup', 'w'],
    down: ['arrowdown', 's'],
    jump: [' ', 'space', 'z'],
    attack: ['j', 'x'],
    skill: ['k', 'c'],
    dash: ['l', 'shift'],
    pause: ['escape', 'p'],
    interact: ['e', 'enter'],
    item1: ['1', 'q'],
    item2: ['2', 'r'],
    inventory: ['i', 'tab']
  };

  var IN = G.input = {
    down: {}, justDown: {}, justUp: {}, virtual: {}, virtualJustUp: {},
    pointer: { x: 0, y: 0, inside: false },
    clicks: [], canvas: null, box: { ox: 0, oy: 0, scale: 1 },
    _padPointer: null, _pad: null, _skillEl: null,

    init: function (canvas) {
      var self = this;
      this.canvas = canvas;

      function actionFor(e) {
        var k = (e.key || '').toLowerCase();
        for (var a in MAP) if (MAP[a].indexOf(k) >= 0) return a;
        return null;
      }

      window.addEventListener('keydown', function (e) {
        var a = actionFor(e);
        if (a) {
          e.preventDefault();
          if (!self.down[a]) self.justDown[a] = true;
          self.down[a] = true;
          G.audio.resume();
        }
      }, { passive: false });

      window.addEventListener('keyup', function (e) {
        var a = actionFor(e);
        if (a) {
          e.preventDefault();
          if (self.down[a]) self.justUp[a] = true;
          self.down[a] = false;
        }
      }, { passive: false });

      window.addEventListener('blur', function () {
        for (var a in self.down) self.down[a] = false;
        for (var b in self.virtual) self.virtual[b] = false;
      });

      function toCanvas(clientX, clientY) {
        var r = canvas.getBoundingClientRect();
        var scale = Math.min(r.width / G.cfg.W, r.height / G.cfg.H);
        var dw = G.cfg.W * scale, dh = G.cfg.H * scale;
        var ox = r.left + (r.width - dw) / 2, oy = r.top + (r.height - dh) / 2;
        self.box = { ox: ox, oy: oy, scale: scale };
        return { x: (clientX - ox) / scale, y: (clientY - oy) / scale };
      }
      this.toCanvas = toCanvas;

      window.addEventListener('pointermove', function (e) {
        var p = toCanvas(e.clientX, e.clientY);
        self.pointer.x = p.x; self.pointer.y = p.y;
        self.pointer.inside = p.x >= 0 && p.x <= G.cfg.W && p.y >= 0 && p.y <= G.cfg.H;
      });

      canvas.addEventListener('pointerdown', function (e) {
        G.audio.resume();
        var p = toCanvas(e.clientX, e.clientY);
        self.pointer.x = p.x; self.pointer.y = p.y;
        self.clicks.push({ x: p.x, y: p.y });
      });

      /* ---------- movimento por deslizamento contínuo ----------
         Um único dedo na área esquerda: a direção é a metade em que o dedo
         está. Se ele deslizar de um botão para o outro, inverte na hora,
         sem soltar a tela. */
      this._pad = document.getElementById('move');
      var pad = this._pad;
      if (pad) {
        function padUpdate(ev) {
          var r = pad.getBoundingClientRect();
          var lx = ev.clientX - r.left;
          var dead = r.width * 0.06;
          var mid = r.width / 2;
          var left = lx < mid - dead;
          var right = lx > mid + dead;
          if (left !== self.virtual.left) { if (left) self.justDown.left = true; else self.justUp.left = true; }
          if (right !== self.virtual.right) { if (right) self.justDown.right = true; else self.justUp.right = true; }
          self.virtual.left = left;
          self.virtual.right = right;
          var bL = pad.querySelector ? pad.querySelector('[data-key="left"]') : null;
          var bR = pad.querySelector ? pad.querySelector('[data-key="right"]') : null;
          if (bL) bL.classList.toggle('on', left);
          if (bR) bR.classList.toggle('on', right);
        }
        pad.addEventListener('pointerdown', function (ev) {
          ev.preventDefault();
          G.audio.resume();
          self._padPointer = ev.pointerId;
          try { pad.setPointerCapture(ev.pointerId); } catch (e) {}
          padUpdate(ev);
        });
        pad.addEventListener('pointermove', function (ev) {
          if (self._padPointer !== ev.pointerId) return;
          ev.preventDefault();
          padUpdate(ev);
        });
        function padEnd(ev) {
          if (self._padPointer !== ev.pointerId) return;
          self._padPointer = null;
          if (self.virtual.left) self.justUp.left = true;
          if (self.virtual.right) self.justUp.right = true;
          self.virtual.left = self.virtual.right = false;
          var bL = pad.querySelector ? pad.querySelector('[data-key="left"]') : null;
          var bR = pad.querySelector ? pad.querySelector('[data-key="right"]') : null;
          if (bL) bL.classList.remove('on');
          if (bR) bR.classList.remove('on');
        }
        pad.addEventListener('pointerup', padEnd);
        pad.addEventListener('pointercancel', padEnd);
      }

      /* ---------- botões de ação ---------- */
      var btns = document.querySelectorAll('#actions .tb, #touch .hud');
      for (var i = 0; i < btns.length; i++) {
        (function (btn) {
          var key = btn.getAttribute('data-key');
          if (key === 'skill') self._skillEl = btn;
          function on(ev) {
            ev.preventDefault();
            ev.stopPropagation();
            G.audio.resume();
            if (!self.virtual[key]) self.justDown[key] = true;
            self.virtual[key] = true;
            btn.classList.add('on');
          }
          function off(ev) {
            ev.preventDefault();
            ev.stopPropagation();
            if (self.virtual[key]) self.virtualJustUp[key] = true;
            self.virtual[key] = false;
            btn.classList.remove('on');
          }
          btn.addEventListener('pointerdown', on);
          btn.addEventListener('pointerup', off);
          btn.addEventListener('pointercancel', off);
          btn.addEventListener('pointerleave', function (ev) { if (self.virtual[key]) off(ev); });
          btn.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
        })(btns[i]);
      }

      if ('ontouchstart' in window || (navigator && navigator.maxTouchPoints > 0)) {
        document.body.classList.add('touch');
      }
      document.addEventListener('contextmenu', function (e) {
        if (e.target && e.target.closest && e.target.closest('#touch')) e.preventDefault();
      });
    },

    isDown: function (a) { return !!(this.down[a] || this.virtual[a]); },
    pressed: function (a) { return !!(this.justDown[a]); },
    released: function (a) { return !!(this.justUp[a] || this.virtualJustUp[a]); },
    axisX: function () { return (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0); },
    click: function () { return this.clicks.length ? this.clicks[this.clicks.length - 1] : null; },
    takeClick: function () { return this.clicks.length ? this.clicks.shift() : null; },
    setSkillState: function (frac, ready) {
      var el = this._skillEl;
      if (!el) return;
      var pct = Math.round(G.clamp(frac, 0, 1) * 20) * 5;
      if (el._pct !== pct) {
        el._pct = pct;
        if (el.style && el.style.setProperty) el.style.setProperty('--cd', pct + '%');
      }
      if (el._ready !== ready) {
        el._ready = ready;
        el.classList.toggle('ready', !!ready);
      }
    },
    endFrame: function () {
      this.justDown = {};
      this.justUp = {};
      this.virtualJustUp = {};
      this.clicks.length = 0;
    }
  };

  /* ---------------- áudio (WebAudio sintetizado) ----------------
     Música procedural em camadas: pads (sine/triangle + lowpass e delay),
     baixo, arpejos e percussão. O clima muda com o jogo:
     menu → exploração → combate → chefe. Nenhum sample externo. */
  var AU = G.audio = {
    ctx: null, master: null, sfxBus: null, musBus: null, delay: null, ready: false,
    musicOn: true, sfxOn: true, musicVol: 0.8, sfxVol: 0.85,
    sceneName: null, _step: 0, _next: 0, _timer: null, _noise: null, _combat: false,
    _samples: {}, _samplesLoading: false,
    _music: {}, _musicLoading: false, _musicSrc: null,

    init: function () {
      if (this.ctx) return;
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      try { this.ctx = new C(); } catch (e) { return; }
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.6;
      this.master.connect(this.ctx.destination);

      this.sfxBus = this.ctx.createGain(); this.sfxBus.connect(this.master);
      this.musBus = this.ctx.createGain(); this.musBus.connect(this.master);

      /* eco suave para a música (não para os efeitos) */
      if (this.ctx.createDelay) {
        this.delay = this.ctx.createDelay(1.0);
        this.delay.delayTime.value = 0.34;
        var fb = this.ctx.createGain(); fb.gain.value = 0.26;
        var wet = this.ctx.createGain(); wet.gain.value = 0.22;
        this.delay.connect(fb); fb.connect(this.delay);
        this.delay.connect(wet); wet.connect(this.musBus);
      }

      this.applyVolumes();
      this.ready = true;

      var len = Math.floor(this.ctx.sampleRate * 1.0);
      var buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._noise = buf;
      this._loadSamples();
      this._loadMusic();
    },

    /* decodifica dados (SFX ou música) embutidos (data URLs) */
    _decodeData: function (data, store) {
      var self = this;
      Object.keys(data).forEach(function (key) {
        try {
          var b64 = String(data[key]).split(',')[1] || '';
          if (!b64) return;
          var bin = atob(b64);
          var arr = new Uint8Array(bin.length);
          for (var i = 0; i < arr.length; i++) arr[i] = bin.charCodeAt(i);
          var done = function (buf) { if (buf) store[key] = buf; };
          var p = self.ctx.decodeAudioData(arr.buffer, done, function () {});
          if (p && p.then) p.then(done).catch(function () {});
        } catch (e) {}
      });
    },

    /* decodifica os efeitos CC0 embutidos (data URLs) uma única vez */
    _loadSamples: function () {
      if (this._samplesLoading || !this.ctx || !this.ctx.decodeAudioData) return;
      var data = G.SFX_DATA;
      if (!data) return;
      this._samplesLoading = true;
      this._decodeData(data, this._samples);
    },

    /* decodifica as músicas reais embutidas (data URLs) uma única vez */
    _loadMusic: function () {
      if (this._musicLoading || !this.ctx || !this.ctx.decodeAudioData) return;
      var data = G.MUSIC_DATA;
      if (!data) return;
      this._musicLoading = true;
      this._decodeData(data, this._music);
    },
    playSample: function (name, rate, vol) {
      var buf = this._samples[name];
      if (!buf || !this.ctx) return false;
      var src = this.ctx.createBufferSource();
      src.buffer = buf;
      if (rate && src.playbackRate) src.playbackRate.value = rate;
      var g = this.ctx.createGain();
      g.gain.value = vol === undefined ? 0.9 : vol;
      src.connect(g); g.connect(this.sfxBus);
      try { src.start(0); } catch (e) { return false; }
      return true;
    },

    resume: function () {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },

    tone: function (o) {
      if (!this.ready || !this.sfxOn) return;
      var c = this.ctx, t0 = c.currentTime + (o.delay || 0);
      var osc = c.createOscillator();
      var g = c.createGain();
      var f = null;
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(Math.max(20, o.f), t0);
      if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + (o.dur || 0.2));
      if (o.lowpass) {
        f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lowpass;
      }
      var v = o.vol === undefined ? 0.18 : o.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + Math.min(0.025, (o.dur || 0.2) * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur || 0.2));
      osc.connect(g);
      if (f) { g.connect(f); f.connect(o.music ? this.musBus : this.sfxBus); }
      else g.connect(o.music ? this.musBus : this.sfxBus);
      osc.start(t0);
      osc.stop(t0 + (o.dur || 0.2) + 0.02);
    },

    noise: function (o) {
      if (!this.ready || !this.sfxOn) return;
      var c = this.ctx, t0 = c.currentTime + (o.delay || 0);
      var src = c.createBufferSource();
      src.buffer = this._noise;
      src.playbackRate.value = o.rate || 1;
      var f = c.createBiquadFilter();
      f.type = o.filter || 'lowpass';
      f.frequency.setValueAtTime(o.f || 1200, t0);
      if (o.f2 !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(60, o.f2), t0 + (o.dur || 0.3));
      f.Q.value = o.q || 1;
      var g = c.createGain();
      var v = o.vol === undefined ? 0.2 : o.vol;
      g.gain.setValueAtTime(v, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur || 0.3));
      src.connect(f); f.connect(g); g.connect(o.music ? this.musBus : this.sfxBus);
      src.start(t0); src.stop(t0 + (o.dur || 0.3) + 0.02);
    },

    HAPTIC: { hit: 12, crit: 18, hurt: 30, explode: 40, boss: 55, death: 70, levelup: [12, 40, 12], crate: 16, coin: 6 },

    applyVolumes: function () {
      if (this.musBus) this.musBus.gain.value = this.musicOn ? 0.34 * this.musicVol : 0;
      if (this.sfxBus) this.sfxBus.gain.value = this.sfxOn ? 0.9 * this.sfxVol : 0;
    },

    setMusicVol: function (v) {
      this.musicVol = G.clamp(v, 0, 1);
      this.applyVolumes();
      G.settings.set('musicVol', this.musicVol);
    },

    setSfxVol: function (v) {
      this.sfxVol = G.clamp(v, 0, 1);
      this.applyVolumes();
      G.settings.set('sfxVol', this.sfxVol);
    },

    /* ---------------- efeitos ---------------- */
    sfx: function (name) {
      if (G.haptics) { var hap = this.HAPTIC[name]; if (hap) G.haptics.pulse(hap); }
      if (!this.ready || !this.sfxOn) return;

      /* amostras reais quando disponíveis (variação leve para não repetir) */
      var key = name;
      if (name === 'hit' && Math.random() < 0.45) key = 'enemy_hit';
      var rate = 1;
      if (name === 'hit' || name === 'crit' || name === 'coin' || name === 'click' || name === 'crate') {
        rate = 0.94 + Math.random() * 0.12;
      }
      var vol = name === 'click' ? 0.5 : (name === 'throw' ? 0.65 : 0.9);
      if (this.playSample(key, rate, vol)) return;

      switch (name) {
        case 'throw': /* lâmina cortando o vento */
          this.noise({ f: 520, f2: 3200, dur: 0.16, vol: 0.12, filter: 'bandpass', q: 1.6 });
          this.tone({ f: 180, f2: 90, dur: 0.1, type: 'sine', vol: 0.05 });
          break;
        case 'throw_heavy':
          this.noise({ f: 300, f2: 1400, dur: 0.22, vol: 0.16, filter: 'bandpass', q: 1.2 });
          this.tone({ f: 110, f2: 50, dur: 0.18, type: 'sine', vol: 0.1 });
          break;
        case 'hit': /* impacto físico: sub-grave + estalo */
          this.tone({ f: 140, f2: 42, dur: 0.16, type: 'sine', vol: 0.26 });
          this.noise({ f: 2200, f2: 700, dur: 0.06, vol: 0.16, filter: 'bandpass', q: 0.9 });
          break;
        case 'crit':
          this.tone({ f: 150, f2: 40, dur: 0.2, type: 'sine', vol: 0.3 });
          this.noise({ f: 3400, f2: 1200, dur: 0.09, vol: 0.2, filter: 'bandpass', q: 1.1 });
          this.tone({ f: 900, f2: 420, dur: 0.14, type: 'triangle', vol: 0.08 });
          break;
        case 'hurt':
          this.tone({ f: 260, f2: 90, dur: 0.26, type: 'triangle', vol: 0.18, lowpass: 900 });
          this.noise({ f: 900, f2: 200, dur: 0.14, vol: 0.1 });
          break;
        case 'jump':
          this.tone({ f: 240, f2: 420, dur: 0.13, type: 'sine', vol: 0.08 });
          break;
        case 'land':
          this.noise({ f: 420, dur: 0.08, vol: 0.1 });
          break;
        case 'coin': /* acorde cristalino: terça + quinta */
          this.tone({ f: 1046, dur: 0.1, type: 'sine', vol: 0.1 });
          this.tone({ f: 1318, dur: 0.12, type: 'sine', vol: 0.08, delay: 0.05 });
          this.tone({ f: 1568, dur: 0.16, type: 'sine', vol: 0.06, delay: 0.1 });
          break;
        case 'potion': /* líquido borbulhando */
          this.tone({ f: 300, f2: 620, dur: 0.2, type: 'sine', vol: 0.09 });
          this.noise({ f: 800, f2: 1600, dur: 0.18, vol: 0.06, filter: 'bandpass', q: 3 });
          this.tone({ f: 520, f2: 760, dur: 0.14, type: 'triangle', vol: 0.06, delay: 0.12 });
          break;
        case 'chest':
          this.tone({ f: 523, dur: 0.1, type: 'triangle', vol: 0.1 });
          this.tone({ f: 659, dur: 0.1, type: 'triangle', vol: 0.1, delay: 0.09 });
          this.tone({ f: 784, dur: 0.18, type: 'triangle', vol: 0.1, delay: 0.18 });
          break;
        case 'levelup':
          [523, 659, 784, 1046].forEach(function (f, i) {
            G.audio.tone({ f: f, dur: 0.24, type: 'triangle', vol: 0.12, delay: i * 0.09 });
          });
          break;
        case 'magic':
          this.tone({ f: 180, f2: 900, dur: 0.34, type: 'sine', vol: 0.1 });
          this.tone({ f: 270, f2: 1350, dur: 0.3, type: 'triangle', vol: 0.05, delay: 0.03 });
          break;
        case 'fire':
          this.noise({ f: 1300, f2: 260, dur: 0.42, vol: 0.17, filter: 'lowpass', q: 0.8 });
          this.tone({ f: 90, f2: 60, dur: 0.3, type: 'sine', vol: 0.07 });
          break;
        case 'ice':
          this.tone({ f: 1900, f2: 2600, dur: 0.16, type: 'sine', vol: 0.09 });
          this.tone({ f: 2600, f2: 1800, dur: 0.22, type: 'triangle', vol: 0.05, delay: 0.04 });
          break;
        case 'dark':
          this.tone({ f: 120, f2: 55, dur: 0.5, type: 'sine', vol: 0.15, lowpass: 300 });
          this.noise({ f: 400, f2: 90, dur: 0.4, vol: 0.08 });
          break;
        case 'explode':
          this.noise({ f: 900, f2: 60, dur: 0.6, vol: 0.32, filter: 'lowpass', q: 0.7 });
          this.tone({ f: 90, f2: 30, dur: 0.55, type: 'sine', vol: 0.16 });
          break;
        case 'crate':
          this.noise({ f: 1800, f2: 220, dur: 0.24, vol: 0.2, filter: 'lowpass', q: 0.8 });
          this.tone({ f: 120, f2: 60, dur: 0.12, type: 'triangle', vol: 0.08 });
          break;
        case 'boss':
          this.tone({ f: 62, f2: 38, dur: 1.3, type: 'sine', vol: 0.2 });
          this.noise({ f: 300, f2: 70, dur: 1.1, vol: 0.1 });
          break;
        case 'click':
          this.tone({ f: 640, dur: 0.04, type: 'sine', vol: 0.05 });
          break;
        case 'death':
          this.tone({ f: 320, f2: 50, dur: 0.9, type: 'triangle', vol: 0.18, lowpass: 700 });
          this.noise({ f: 900, f2: 90, dur: 0.8, vol: 0.12 });
          break;
        case 'gate':
          this.noise({ f: 340, dur: 0.45, vol: 0.18, filter: 'lowpass' });
          this.tone({ f: 100, f2: 55, dur: 0.4, type: 'sine', vol: 0.1 });
          break;
        case 'secret':
          this.tone({ f: 180, f2: 900, dur: 0.5, type: 'sine', vol: 0.1 });
          this.noise({ f: 600, f2: 2400, dur: 0.5, vol: 0.08, filter: 'bandpass', q: 2 });
          break;
        case 'door':
          this.noise({ f: 260, dur: 0.6, vol: 0.16, filter: 'lowpass' });
          this.tone({ f: 150, f2: 70, dur: 0.5, type: 'triangle', vol: 0.1 });
          break;
      }
    },

    /* ---------------- música ---------------- */
    SCENES: {
      menu:    { bpm: 72,  root: 45, scale: [0, 2, 3, 5, 7, 8, 10], pad: 1, bass: 1, arp: 0.6, drums: 0,    swing: 0 },
      explore: { bpm: 84,  root: 41, scale: [0, 2, 3, 5, 7, 8, 10], pad: 1, bass: 1, arp: 0.7, drums: 0.35, swing: 0.05 },
      combat:  { bpm: 112, root: 41, scale: [0, 2, 3, 5, 7, 8, 10], pad: 0.8, bass: 1, arp: 1,   drums: 1,    swing: 0 },
      boss:    { bpm: 138, root: 36, scale: [0, 1, 3, 5, 7, 8, 11], pad: 0.9, bass: 1, arp: 1.15, drums: 1.25, swing: 0 }
    },

    playMusicSample: function (name) {
      if (!this.ctx || !this._music || !this._music[name]) return false;
      if (this._musicSrc) { try { this._musicSrc.stop(); } catch (e) {} this._musicSrc = null; }
      var src = this.ctx.createBufferSource();
      src.buffer = this._music[name];
      src.loop = true;
      var g = this.ctx.createGain();
      g.gain.value = this.musicOn ? (this.musicVol === undefined ? 0.8 : this.musicVol) : 0;
      src.connect(g); g.connect(this.musBus);
      src.start(0);
      this._musicSrc = src;
      return true;
    },

    stopMusicSample: function () {
      if (this._musicSrc) { try { this._musicSrc.stop(); } catch (e) {} this._musicSrc = null; }
    },

    music: function (name) {
      this.init();
      if (!this.ready) return;
      if (this._music && this._music[name]) {
        this.stopMusicSample();
        if (this._timer) { clearInterval(this._timer); this._timer = null; }
        this.sceneName = null;
        this._combat = false;
        if (this.playMusicSample(name)) return;
      }
      var scene = name === 'boss' ? 'boss' : (name === 'menu' ? 'menu' : 'explore');
      this.scene(scene);
    },

    scene: function (name) {
      this.init();
      if (!this.ready) return;
      if (this.sceneName === name) return;
      this.sceneName = name;
      this._step = 0;
      this._next = this.ctx.currentTime + 0.12;
      if (!this._timer) {
        var self = this;
        this._timer = setInterval(function () { self._pump(); }, 60);
      }
      this._pump();
    },

    combat: function (on) {
      if (on === this._combat) return;
      this._combat = on;
      if (this.sceneName !== 'boss' && this.sceneName !== 'menu') {
        this.scene(on ? 'combat' : 'explore');
      }
    },

    stopMusic: function () {
      this.sceneName = null;
      this._combat = false;
      this.stopMusicSample();
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
    },

    _pump: function () {
      if (!this.ready || !this.ctx) return;
      if (!this.sceneName || !this.musicOn) { this._next = this.ctx.currentTime + 0.1; return; }
      var def = this.SCENES[this.sceneName] || this.SCENES.explore;
      var stepDur = 60 / def.bpm / 2;
      var c = this.ctx;
      while (this._next < c.currentTime + 0.28) {
        this._voice(def, this._step, this._next, stepDur);
        this._step++;
        this._next += stepDur;
      }
    },

    _voice: function (def, step, time, dur) {
      var c = this.ctx, s = step % 16, bar = Math.floor(step / 16);
      var bus = this.musBus;
      var scale = def.scale, root = def.root;

      function freq(deg) {
        var oct = Math.floor(deg / 7);
        return G.midi(root + 12 + scale[((deg % 7) + 7) % 7] + oct * 12);
      }
      function voice(f, d, type, vol, cutoff, detune) {
        var o = c.createOscillator(), g = c.createGain(), f2 = c.createBiquadFilter();
        o.type = type;
        o.frequency.value = f;
        if (detune && o.detune) o.detune.value = detune;
        f2.type = 'lowpass'; f2.frequency.value = cutoff || 1500;
        g.gain.setValueAtTime(0.0001, time);
        g.gain.exponentialRampToValueAtTime(vol, time + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, time + d);
        o.connect(f2); f2.connect(g); g.connect(bus);
        if (G.audio.delay) g.connect(G.audio.delay);
        o.start(time); o.stop(time + d + 0.03);
      }

      /* pads graves a cada compasso, acorde menor sustentado */
      if (def.pad && s === 0) {
        var chord = [0, 2, 4];
        if (bar % 4 === 2) chord = [0, 3, 5];
        for (var k = 0; k < chord.length; k++) {
          voice(freq(chord[k]) / 2, dur * 8.4, 'sine', 0.09 * def.pad, 700 + k * 120, -4 + k * 3);
          voice(freq(chord[k]) / 2 + 0.6, dur * 7.2, 'triangle', 0.03 * def.pad, 900);
        }
      }

      /* baixo pulsante */
      if (def.bass && s % 4 === 0) {
        var bdeg = (bar % 4 === 2) ? 3 : 0;
        voice(freq(bdeg - 7), dur * 3.1, 'triangle', 0.16 * def.bass, 420);
      }

      /* arpejo em colcheias */
      if (def.arp && (s % 2 === 0 || (s % 3 === 0 && def.drums > 0.5))) {
        var pat = [0, 2, 4, 6, 4, 2, 5, 3];
        var deg = pat[(step >> 1) % pat.length] + (bar % 2 ? 0 : 0);
        voice(freq(deg + 7), dur * 1.6, 'triangle', 0.035 * def.arp, 2200);
      }

      /* tambor profundo */
      if (def.drums && (s === 0 || s === 6 || s === 10)) {
        var o2 = c.createOscillator(), g2 = c.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(112, time);
        o2.frequency.exponentialRampToValueAtTime(44, time + 0.16);
        g2.gain.setValueAtTime(0.42 * Math.min(1.4, def.drums), time);
        g2.gain.exponentialRampToValueAtTime(0.0001, time + 0.2);
        o2.connect(g2); g2.connect(bus);
        o2.start(time); o2.stop(time + 0.22);
      }
      /* tambor de guerra (combate/chefe) */
      if (def.drums > 0.8 && (s === 3 || s === 7 || s === 12 || s === 14)) {
        var n = c.createBufferSource(); n.buffer = this._noise;
        var nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 1800; nf.Q.value = 0.8;
        var ng = c.createGain();
        ng.gain.setValueAtTime(0.13 * def.drums, time);
        ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
        n.connect(nf); nf.connect(ng); ng.connect(bus);
        n.start(time); n.stop(time + 0.1);
      }
    },

    setMusic: function (on) {
      this.musicOn = !!on;
      this.applyVolumes();
      G.settings.set('music', !!on);
    },
    setSfx: function (on) {
      this.sfxOn = !!on;
      this.applyVolumes();
      G.settings.set('sfx', !!on);
    }
  };

  /* ---------------- vibração ---------------- */
  G.haptics = {
    on: true,
    supported: !!(typeof navigator !== 'undefined' && navigator.vibrate),
    pulse: function (pattern) {
      if (!this.on || !this.supported) return;
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  };

  /* ---------------- preferências ---------------- */
  G.settings = {
    KEY: 'lamina-arcana-settings-v2',
    data: { music: true, sfx: true, musicVol: 0.8, sfxVol: 0.85, shake: true, vibrate: true, lang: 'pt' },
    load: function () {
      try {
        var raw = localStorage.getItem(this.KEY);
        if (raw) {
          var o = JSON.parse(raw);
          for (var k in this.data) if (o[k] !== undefined) this.data[k] = o[k];
        }
      } catch (e) {}
      return this.data;
    },
    set: function (k, v) { this.data[k] = v; this.flush(); },
    flush: function () {
      try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) {}
    }
  };

  /* ---------------- save de progresso ---------------- */
  G.store = {
    KEY: 'lamina-arcana-save-v3',
    read: function () {
      try {
        var raw = localStorage.getItem(this.KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    },
    write: function (data) {
      try { localStorage.setItem(this.KEY, JSON.stringify(data)); return true; }
      catch (e) { return false; }
    },
    clear: function () {
      try { localStorage.removeItem(this.KEY); localStorage.removeItem('lamina-arcana-save-v1'); } catch (e) {}
    }
  };
})();

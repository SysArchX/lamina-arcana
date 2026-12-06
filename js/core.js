/* LÂMINA ARCANA — núcleo: utilidades, entrada, áudio, save */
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
    inventory: ['i', 'tab'],
    item1: ['1', 'q'],
    item2: ['2']
  };

  var IN = G.input = {
    down: {}, justDown: {}, virtual: {}, pointer: { x: 0, y: 0, inside: false },
    clicks: [], canvas: null, box: { ox: 0, oy: 0, scale: 1 },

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
        if (a) { e.preventDefault(); self.down[a] = false; }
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

      /* botões de toque */
      var btns = document.querySelectorAll('#touch .tb');
      for (var i = 0; i < btns.length; i++) {
        (function (btn) {
          var key = btn.getAttribute('data-key');
          function on(ev) {
            ev.preventDefault();
            G.audio.resume();
            if (!self.virtual[key]) self.justDown[key] = true;
            self.virtual[key] = true;
            btn.classList.add('on');
          }
          function off(ev) {
            ev.preventDefault();
            self.virtual[key] = false;
            btn.classList.remove('on');
          }
          btn.addEventListener('pointerdown', on);
          btn.addEventListener('pointerup', off);
          btn.addEventListener('pointercancel', off);
          btn.addEventListener('pointerleave', function (ev) { if (self.virtual[key]) off(ev); });
        })(btns[i]);
      }

      if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
        document.body.classList.add('touch');
      }
    },

    isDown: function (a) { return !!(this.down[a] || this.virtual[a]); },
    pressed: function (a) { return !!(this.justDown[a] || this.virtual[a] && this.justDown[a]); },
    axisX: function () { return (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0); },
    click: function () { return this.clicks.length ? this.clicks[this.clicks.length - 1] : null; },
    takeClick: function () { return this.clicks.length ? this.clicks.shift() : null; },
    endFrame: function () {
      this.justDown = {};
      this.clicks.length = 0;
    }
  };

  /* ---------------- áudio (WebAudio sintetizado) ---------------- */
  var AU = G.audio = {
    ctx: null, master: null, sfxBus: null, musBus: null, ready: false,
    musicOn: true, sfxOn: true, musicVol: 0.8, sfxVol: 0.85,
    theme: null, _step: 0, _next: 0, _timer: null, _noise: null,

    init: function () {
      if (this.ctx) return;
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      try { this.ctx = new C(); } catch (e) { return; }
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);

      this.sfxBus = this.ctx.createGain(); this.sfxBus.connect(this.master);
      this.musBus = this.ctx.createGain(); this.musBus.connect(this.master);
      this.applyVolumes();
      this.ready = true;

      var len = this.ctx.sampleRate * 1.0;
      var buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._noise = buf;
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
      osc.type = o.type || 'square';
      osc.frequency.setValueAtTime(Math.max(20, o.f), t0);
      if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + (o.dur || 0.2));
      var v = o.vol === undefined ? 0.18 : o.vol;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + Math.min(0.02, (o.dur || 0.2) * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur || 0.2));
      osc.connect(g);
      var bus = o.music ? this.musBus : this.sfxBus;
      g.connect(bus);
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

    /* vibração (Android/WebView; iOS não expõe navigator.vibrate) */
    HAPTIC: { hit: 12, crit: 18, hurt: 30, explode: 40, boss: 55, death: 70, levelup: [12, 40, 12] },

    applyVolumes: function () {
      if (this.musBus) this.musBus.gain.value = this.musicOn ? 0.32 * this.musicVol : 0;
      if (this.sfxBus) this.sfxBus.gain.value = this.sfxOn ? 0.85 * this.sfxVol : 0;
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

    sfx: function (name) {
      if (G.haptics) { var hap = this.HAPTIC[name]; if (hap) G.haptics.pulse(hap); }
      if (!this.ready || !this.sfxOn) return;
      switch (name) {
        case 'swing':
          this.noise({ f: 2600, f2: 700, dur: 0.13, vol: 0.13, filter: 'bandpass', q: 1.2 });
          this.tone({ f: 260, f2: 120, dur: 0.09, type: 'sawtooth', vol: 0.05 });
          break;
        case 'hit':
          this.noise({ f: 1400, dur: 0.09, vol: 0.22 });
          this.tone({ f: 150, f2: 60, dur: 0.1, type: 'square', vol: 0.1 });
          break;
        case 'crit':
          this.noise({ f: 2200, dur: 0.14, vol: 0.25 });
          this.tone({ f: 900, f2: 300, dur: 0.16, type: 'triangle', vol: 0.12 });
          break;
        case 'hurt':
          this.tone({ f: 320, f2: 110, dur: 0.22, type: 'sawtooth', vol: 0.14 });
          break;
        case 'jump':
          this.tone({ f: 300, f2: 640, dur: 0.14, type: 'sine', vol: 0.1 });
          break;
        case 'land':
          this.noise({ f: 500, dur: 0.08, vol: 0.1 });
          break;
        case 'coin':
          this.tone({ f: 980, dur: 0.07, type: 'triangle', vol: 0.12 });
          this.tone({ f: 1460, dur: 0.1, type: 'triangle', vol: 0.1, delay: 0.06 });
          break;
        case 'chest':
          this.tone({ f: 523, dur: 0.1, type: 'triangle', vol: 0.12 });
          this.tone({ f: 659, dur: 0.1, type: 'triangle', vol: 0.12, delay: 0.09 });
          this.tone({ f: 784, dur: 0.16, type: 'triangle', vol: 0.12, delay: 0.18 });
          break;
        case 'levelup':
          [523, 659, 784, 1046].forEach(function (f, i) {
            G.audio.tone({ f: f, dur: 0.22, type: 'triangle', vol: 0.14, delay: i * 0.09 });
          });
          break;
        case 'magic':
          this.tone({ f: 200, f2: 1200, dur: 0.38, type: 'sine', vol: 0.12 });
          this.tone({ f: 300, f2: 1600, dur: 0.34, type: 'triangle', vol: 0.06, delay: 0.03 });
          break;
        case 'fire':
          this.noise({ f: 900, f2: 200, dur: 0.4, vol: 0.18 });
          break;
        case 'ice':
          this.tone({ f: 1600, f2: 700, dur: 0.3, type: 'sine', vol: 0.1 });
          break;
        case 'explode':
          this.noise({ f: 700, f2: 60, dur: 0.55, vol: 0.35 });
          this.tone({ f: 90, f2: 30, dur: 0.5, type: 'sawtooth', vol: 0.12 });
          break;
        case 'boss':
          this.tone({ f: 70, f2: 45, dur: 1.1, type: 'sawtooth', vol: 0.16 });
          this.tone({ f: 104, f2: 68, dur: 1.0, type: 'square', vol: 0.05 });
          break;
        case 'click':
          this.tone({ f: 700, dur: 0.04, type: 'square', vol: 0.07 });
          break;
        case 'death':
          this.tone({ f: 400, f2: 55, dur: 0.8, type: 'sawtooth', vol: 0.16 });
          this.noise({ f: 800, f2: 100, dur: 0.7, vol: 0.14 });
          break;
        case 'gate':
          this.noise({ f: 400, dur: 0.4, vol: 0.2, filter: 'lowpass' });
          this.tone({ f: 120, f2: 60, dur: 0.35, type: 'square', vol: 0.09 });
          break;
        case 'heal':
          this.tone({ f: 660, f2: 990, dur: 0.28, type: 'sine', vol: 0.12 });
          break;
        case 'dash':
          this.noise({ f: 1800, f2: 400, dur: 0.16, vol: 0.1, filter: 'bandpass' });
          break;
      }
    },

    /* -------- trilha procedural -------- */
    MUSIC: {
      menu:   { bpm: 78,  bass: [33, 33, 36, 36, 31, 31, 28, 28], arp: [57, 60, 64, 67, 64, 60, 57, 55], drum: 0 },
      crypt:  { bpm: 92,  bass: [33, 33, 35, 33, 31, 31, 28, 28], arp: [57, 60, 63, 67, 63, 60, 55, 52], drum: 1 },
      forest: { bpm: 100, bass: [36, 36, 39, 39, 34, 34, 36, 36], arp: [60, 64, 67, 71, 67, 64, 62, 60], drum: 1 },
      abyss:  { bpm: 108, bass: [28, 28, 31, 31, 26, 26, 29, 29], arp: [52, 55, 59, 62, 59, 55, 58, 52], drum: 1 },
      boss:   { bpm: 132, bass: [28, 28, 28, 31, 26, 26, 29, 29], arp: [52, 55, 58, 61, 58, 55, 52, 49], drum: 1 }
    },

    music: function (name) {
      this.init();
      if (!this.ready) return;
      if (this.theme === name) return;
      this.theme = name;
      this._step = 0;
      var self = this;
      if (!this._timer) {
        this._next = this.ctx.currentTime + 0.15;
        this._timer = setInterval(function () { self._pump(); }, 60);
      }
      this._pump();
    },

    stopMusic: function () {
      this.theme = null;
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
    },

    _pump: function () {
      if (!this.ready || !this.ctx) return;
      if (!this.theme || !this.musicOn) { this._next = this.ctx.currentTime + 0.1; return; }
      var def = this.MUSIC[this.theme] || this.MUSIC.crypt;
      var stepDur = 60 / def.bpm / 2;
      var c = this.ctx;
      while (this._next < c.currentTime + 0.25) {
        this._voice(def, this._step, this._next, stepDur);
        this._step++;
        this._next += stepDur;
      }
    },

    _voice: function (def, step, time, dur) {
      var c = this.ctx, s = step % 16;
      var bus = this.musBus;

      function note(midi, d, type, vol) {
        var o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
        o.type = type;
        o.frequency.value = G.midi(midi);
        f.type = 'lowpass'; f.frequency.value = 1800;
        g.gain.setValueAtTime(0.0001, time);
        g.gain.exponentialRampToValueAtTime(vol, time + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, time + d);
        o.connect(f); f.connect(g); g.connect(bus);
        o.start(time); o.stop(time + d + 0.02);
      }

      if (s % 4 === 0) {
        var bi = Math.floor(s / 2) % def.bass.length;
        note(def.bass[bi], dur * 3.6, 'triangle', 0.5);
        note(def.bass[bi] + 12, dur * 1.6, 'sine', 0.14);
      }
      var lead = def.arp[s % def.arp.length];
      if (s % 2 === 0 || (s % 3 === 0 && step % 4 !== 0)) {
        note(lead + (step % 64 > 32 ? 12 : 0), dur * 1.7, 'square', 0.075);
      }
      if (def.drum && s % 8 === 4) { /* caixa */ }
      if (def.drum && (s === 0 || s === 6 || s === 10)) {
        var o2 = c.createOscillator(), g2 = c.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(120, time);
        o2.frequency.exponentialRampToValueAtTime(45, time + 0.14);
        g2.gain.setValueAtTime(0.5, time);
        g2.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);
        o2.connect(g2); g2.connect(bus);
        o2.start(time); o2.stop(time + 0.18);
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
    KEY: 'lamina-arcana-settings-v1',
    data: { music: true, sfx: true, musicVol: 0.8, sfxVol: 0.85, shake: true, vibrate: true },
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
    KEY: 'lamina-arcana-save-v1',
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
      try { localStorage.removeItem(this.KEY); } catch (e) {}
    }
  };
})();

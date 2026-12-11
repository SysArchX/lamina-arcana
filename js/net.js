/* LÂMINA ARCANA — rede (cooperativo online via WebRTC/PeerJS)
   Código de sala curto: 5 caracteres (ex. K7M2P). O prefixo longo do PeerJS
   fica escondido do jogador. */
(function () {
  'use strict';
  var G = window.G = window.G || {};

  var PREFIX = 'lamina-arcana-';
  var ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sem 0/O/1/I
  var CODE_LEN = 5;

  function makeCode() {
    var s = '';
    for (var i = 0; i < CODE_LEN; i++) s += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
    return s;
  }

  function normalizeCode(raw) {
    var c = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length === CODE_LEN) return c;
    // aceita códigos antigos (UUID do PeerJS) sem quebrar
    var old = String(raw || '').trim();
    return old || c;
  }

  function peerIdFor(code) {
    return code.indexOf('-') >= 0 ? code : PREFIX + code;
  }

  function makeRemoteInput() {
    return {
      down: {}, justDown: {}, virtual: {},
      isDown: function (a) { return !!(this.down[a] || this.virtual[a]); },
      pressed: function (a) { return !!this.justDown[a]; },
      released: function () { return false; },
      axisX: function () { return (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0); }
    };
  }

  var NET = G.net = {
    peer: null, conn: null, role: 'none', // 'host' | 'guest' | 'none'
    code: '', status: '', unavailable: false,
    localCls: 'guerreiro', remoteCls: null,
    ready: false, remoteInput: makeRemoteInput(),
    onStatus: null, onStart: null, onData: null,
    _sendTimer: 0, _tries: 0
  };

  function setStatus(s) { NET.status = s; if (NET.onStatus) NET.onStatus(s); }

  NET.available = function () { return typeof Peer !== 'undefined'; };

  NET.init = function () {
    if (!NET.available()) { NET.unavailable = true; setStatus('WebRTC indisponível neste ambiente.'); return; }
  };

  NET.host = function (cls) {
    if (!NET.available()) { NET.unavailable = true; setStatus('WebRTC indisponível.'); return; }
    NET.disconnect();
    NET.role = 'host';
    NET.localCls = cls || 'guerreiro';
    NET.ready = false;
    NET.remoteCls = null;
    NET._tries = 0;
    setStatus('Criando sala...');

    function open() {
      var code = NET.code || makeCode();
      setStatus('Criando sala...');
      try {
        NET.peer = new Peer(peerIdFor(code));
      } catch (e) { setStatus('Falha ao criar sala.'); return; }

      NET.peer.on('open', function () {
        NET.code = code;
        setStatus('Sala criada. Código: ' + code);
      });

      NET.peer.on('connection', function (conn) {
        NET.conn = conn;
        conn.on('open', function () {
          setStatus('Conectado! Aguardando o convidado...');
          conn.send({ type: 'hello_ack' });
        });
        conn.on('data', function (data) {
          if (!data) return;
          if (data.type === 'hello') {
            NET.remoteCls = data.cls || 'guerreiro';
            setStatus('Convidado conectado: ' + NET.remoteCls);
            if (NET.onData) NET.onData(data);
          } else if (data.type === 'input') {
            NET.remoteInput.down = data.down || {};
            NET.remoteInput.justDown = data.justDown || {};
            NET.remoteInput.virtual = data.virtual || {};
          } else if (NET.onData) {
            NET.onData(data);
          }
        });
        conn.on('close', function () { NET.ready = false; setStatus('Conexão encerrada.'); });
        conn.on('error', function (e) { setStatus('Erro: ' + (e && e.message ? e.message : e)); });
      });

      NET.peer.on('error', function (e) {
        var type = e && e.type;
        // código já em uso: tenta outro
        if (type === 'unavailable-id' && NET._tries < 5) {
          NET._tries++;
          try { NET.peer.destroy(); } catch (err) {}
          open();
          return;
        }
        if (type === 'peer-unavailable') setStatus('Sala não encontrada. Confira o código.');
        else if (type === 'network' || type === 'server-error') setStatus('Falha de rede. Tente novamente.');
        else setStatus('Erro de conexão: ' + (type || (e && e.message) || 'desconhecido'));
      });
    }

    open();
  };

  NET.join = function (rawCode, cls) {
    if (!NET.available()) { NET.unavailable = true; setStatus('WebRTC indisponível.'); return; }
    var code = normalizeCode(rawCode);
    if (!code) { setStatus('Digite um código de sala.'); return; }
    NET.disconnect();
    NET.role = 'guest';
    NET.localCls = cls || 'guerreiro';
    NET.ready = false;
    var short = code.length === CODE_LEN ? code : '';
    NET.code = short || code;
    setStatus('Conectando...');
    try {
      NET.peer = new Peer();
    } catch (e) { setStatus('Falha ao conectar.'); return; }

    var settled = false;

    NET.peer.on('open', function () {
      var target = peerIdFor(code);
      try { NET.conn = NET.peer.connect(target, { reliable: true }); }
      catch (e) { setStatus('Código inválido.'); return; }

      NET.conn.on('open', function () {
        settled = true;
        NET.conn.send({ type: 'hello', cls: NET.localCls });
        setStatus('Conectado! Aguardando o anfitrião iniciar...');
      });
      NET.conn.on('data', function (data) {
        if (!data) return;
        if (data.type === 'start') {
          NET.ready = true;
          if (NET.onStart) NET.onStart(data);
        } else if (NET.onData) {
          NET.onData(data);
        }
      });
      NET.conn.on('close', function () { NET.ready = false; setStatus('Conexão encerrada.'); });
      NET.conn.on('error', function (e) { setStatus('Erro: ' + (e && e.message ? e.message : e)); });
    });

    NET.peer.on('error', function (e) {
      var type = e && e.type;
      if (type === 'peer-unavailable') setStatus('Sala não encontrada. Confira o código.');
      else if (!settled) setStatus('Não foi possível conectar. Tente de novo.');
    });

    // tempo limite amigável (PeerJS às vezes demora)
    setTimeout(function () {
      if (!settled && NET.role === 'guest' && !NET.ready) {
        setStatus('Sem resposta. Confira o código e a internet.');
      }
    }, 15000);
  };

  NET.send = function (data) {
    if (NET.conn && NET.conn.open) {
      try { NET.conn.send(data); } catch (e) {}
    }
  };

  NET.disconnect = function () {
    try { if (NET.conn) NET.conn.close(); } catch (e) {}
    try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
    if (NET._hostIv) { try { clearInterval(NET._hostIv); } catch (e) {} NET._hostIv = null; }
    try { if (NET._joinSub && NET._mqtt) NET._mqtt.unsubscribe(LOBBY_SUB); } catch (e) {}
    if (NET._mqtt) { try { NET._mqtt.end(true); } catch (e) {} NET._mqtt = null; }
    NET.peer = null; NET.conn = null; NET.role = 'none';
    NET.ready = false; NET.code = ''; NET.remoteCls = null;
    NET.remoteInput = makeRemoteInput();
    setStatus('');
  };

  /* ---------------- lista de salas (MQTT, broker público) ----------------
     O anfitrião publica sua sala; quem entra assina o tópico e lista. */
  var MQTT_URL = 'wss://broker.emqx.io:8084/mqtt';
  var LOBBY_TOPIC = 'laminaarcana/lobby/v1';
  var LOBBY_SUB = LOBBY_TOPIC + '/#';
  var MQTT_SRC = 'https://cdn.jsdelivr.net/npm/mqtt@5/dist/mqtt.min.js';
  NET.hosts = [];

  function ensureMqttLib(cb) {
    if (typeof mqtt !== 'undefined') { cb(); return; }
    var s = document.createElement('script');
    s.src = MQTT_SRC;
    function done() { if (typeof mqtt !== 'undefined') cb(); }
    if (s.addEventListener) s.addEventListener('load', done);
    else { s.onload = done; }
    document.head.appendChild(s);
  }

  function mqttConnect(cb) {
    ensureMqttLib(function () {
      var m = (typeof mqtt !== 'undefined') ? mqtt : null;
      if (!m || !m.connect) { setStatus('mqtt.js indisponível.'); return; }
      var c = m.connect(MQTT_URL, { clientId: 'lamina-arcana-' + Math.random().toString(36).slice(2, 10) });
      NET._mqtt = c;
      cb(c);
    });
  }

  function pruneHosts() {
    var now = Date.now();
    NET.hosts = NET.hosts.filter(function (h) { return (h && h.ts || 0) > now - 60000; });
  }

  NET.startLobbyJoin = function () {
    mqttConnect(function (c) {
      if (NET._joinSub || !c) return;
      NET._joinSub = true;
      if (c.connected) {
        try { c.subscribe(LOBBY_SUB); } catch (e) {}
        setStatus('Buscando salas...');
      }
      c.on('connect', function () {
        try { c.subscribe(LOBBY_SUB); } catch (e) {}
        setStatus('Buscando salas...');
      });
      c.on('message', function (topic, payload) {
        var msg;
        try { msg = JSON.parse(String(payload)); } catch (e) { return; }
        if (!msg || msg.type !== 'host') return;
        if (!NET.hosts) NET.hosts = [];
        for (var i = 0; i < NET.hosts.length; i++) if (NET.hosts[i].code === msg.code) return;
        NET.hosts.push({ code: msg.code, cls: msg.cls || 'guerreiro', ts: msg.ts || Date.now() });
        pruneHosts();
      });
    });
  };

  NET.startLobbyHost = function (cls) {
    if (!NET.code) NET.code = makeCode();
    if (cls) NET.localCls = cls;
    mqttConnect(function (c) {
      if (!c) return;
      function pub() {
        try { c.publish(LOBBY_TOPIC + '/host', JSON.stringify({ type: 'host', code: NET.code, cls: NET.localCls, ts: Date.now() })); } catch (e) {}
      }
      function pubNow() {
        pub();
        if (!NET._hostIv) {
          NET._hostIv = setInterval(function () {
            try { c.publish(LOBBY_TOPIC + '/host', JSON.stringify({ type: 'host', code: NET.code, cls: NET.localCls, ts: Date.now() })); } catch (e) {}
          }, 5000);
        }
        setStatus('Sala publicada: ' + NET.code);
      }
      if (c.connected) pubNow();
      c.on('connect', pubNow);
    });
  };
})();

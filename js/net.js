/* LÂMINA ARCANA — rede (multiplayer cooperativo via WebRTC/PeerJS) */
(function () {
  'use strict';
  var G = window.G = window.G || {};
  var NET = G.net = {
    peer: null, conn: null, role: 'none', // 'host' | 'guest' | 'none'
    code: '', status: '', unavailable: false,
    localCls: 'guerreiro', remoteCls: null,
    ready: false,
    remoteInput: null,
    onStatus: null, onStart: null, onData: null,
    _sendTimer: 0
  };

  function setStatus(s) { NET.status = s; if (NET.onStatus) NET.onStatus(s); }

  function makeRemoteInput() {
    var o = {
      down: {}, justDown: {}, virtual: {},
      isDown: function (a) { return !!(this.down[a] || this.virtual[a]); },
      pressed: function (a) { return !!this.justDown[a]; },
      released: function () { return false; },
      axisX: function () { return (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0); }
    };
    return o;
  }

  function makeRemoteInput() {
    var o = {
      down: {}, justDown: {}, virtual: {},
      isDown: function (a) { return !!(this.down[a] || this.virtual[a]); },
      pressed: function (a) { return !!this.justDown[a]; },
      released: function () { return false; },
      axisX: function () { return (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0); }
    };
    return o;
  }

  NET.available = function () { return typeof Peer !== 'undefined'; };

  NET.init = function () {
    if (!NET.available()) { NET.unavailable = true; setStatus('WebRTC indisponível neste ambiente.'); return; }
  };

  NET.host = function (cls) {
    if (!NET.available()) { NET.unavailable = true; setStatus('WebRTC indisponível.'); return; }
    NET.role = 'host';
    NET.localCls = cls || 'guerreiro';
    NET.ready = false;
    NET.remoteCls = null;
    setStatus('Criando sala...');
    try {
      NET.peer = new Peer();
    } catch (e) { setStatus('Falha ao criar peer.'); return; }
    NET.peer.on('open', function (id) {
      NET.code = id;
      setStatus('Sala criada. Código: ' + id);
    });
    NET.peer.on('connection', function (conn) {
      NET.conn = conn;
      conn.on('open', function () {
        setStatus('Conectado! Aguardando classe do convidado...');
        conn.send({ type: 'hello_ack' });
      });
      conn.on('data', function (data) {
        if (!data) return;
        if (data.type === 'hello') {
          NET.remoteCls = data.cls || 'guerreiro';
          setStatus('Convidado conectado: ' + NET.remoteCls);
          if (NET.onData) NET.onData(data);
        } else if (data.type === 'input') {
          if (!NET.remoteInput) NET.remoteInput = makeRemoteInput();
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
    NET.peer.on('error', function (e) { setStatus('Erro peer: ' + (e && e.message ? e.message : e)); });
  };

  NET.join = function (code, cls) {
    if (!NET.available()) { NET.unavailable = true; setStatus('WebRTC indisponível.'); return; }
    NET.role = 'guest';
    NET.localCls = cls || 'guerreiro';
    NET.ready = false;
    setStatus('Conectando...');
    try {
      NET.peer = new Peer();
    } catch (e) { setStatus('Falha ao criar peer.'); return; }
    NET.peer.on('open', function () {
      try { NET.conn = NET.peer.connect(code, { reliable: true }); }
      catch (e) { setStatus('Código inválido.'); return; }
      NET.conn.on('open', function () {
        NET.conn.send({ type: 'hello', cls: NET.localCls });
        setStatus('Conectado! Aguardando início...');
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
    NET.peer.on('error', function (e) { setStatus('Erro peer: ' + (e && e.message ? e.message : e)); });
  };

  NET.send = function (data) {
    if (NET.conn && NET.conn.open) {
      try { NET.conn.send(data); } catch (e) {}
    }
  };

  NET.disconnect = function () {
    try { if (NET.conn) NET.conn.close(); } catch (e) {}
    try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
    NET.peer = null; NET.conn = null; NET.role = 'none';
    NET.ready = false; NET.code = ''; NET.remoteInput = null;
    setStatus('');
  };

  if (!NET.remoteInput) NET.remoteInput = makeRemoteInput();
})();

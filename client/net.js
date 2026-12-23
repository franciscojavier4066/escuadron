// Conexión en línea de Escuadrón 5 fuera de Claude.
// Ofrece la misma forma que usa el juego (presence, peers, onPeers, onConnection, connected).
//
// Dos modos:
// - "servidor": habla por WebSocket con server/server.js (AWS, tu computadora, etc.).
// - "p2p": sin servidor propio, los jugadores se conectan entre sí con WebRTC (PeerJS).
//   Es el modo de GitHub Pages. Quien crea la sala reparte la información a los demás.
//
// Se elige solo: en *.github.io se usa p2p. También se puede forzar en el <head>:
//   <meta name="e5-server" content="wss://servidor/ws">   -> modo servidor con esa dirección
//   <meta name="e5-mode" content="p2p">                    -> modo p2p
//   <meta name="e5-peer" content="host:puerto">            -> servidor PeerJS propio (opcional)
(() => {
  const meta = (n) => { const m = document.querySelector(`meta[name="${n}"]`); return m ? m.content.trim() : ''; };
  const MODE = meta('e5-mode') || (meta('e5-server') ? 'server' : /\.github\.io$/i.test(location.hostname) ? 'p2p' : 'server');

  const peerFns = [], connFns = [];
  let myId = 'local', conn = false, pres = {}, snap = [], raf = 0;
  const others = new Map();

  const build = () => {
    snap = Object.freeze([
      Object.freeze({ peer: myId, sameTab: true, isMe: true, kind: 'viewer', guest: false, presence: pres }),
      ...[...others].map(([id, p]) => Object.freeze({ peer: id, sameTab: false, isMe: false, kind: 'viewer', guest: false, presence: p })),
    ]);
  };
  const notify = () => {
    build();
    const ch = { peers: snap, joined: [], left: [], updated: [] };
    for (const f of peerFns) { try { f(ch); } catch (e) { console.error(e); } }
  };
  const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; notify(); }); };
  const setConn = (v) => { if (conn === v) return; conn = v; for (const f of connFns) { try { f(v); } catch (e) { console.error(e); } } };
  const safeP = (p) => Object.freeze(p && typeof p === 'object' && !Array.isArray(p) ? p : {});
  const handle = (m) => {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'u') { others.set(String(m.id), safeP(m.p)); soon(); }
    else if (m.t === 'l') { others.delete(String(m.id)); soon(); }
    else if (m.t === 'reset') { others.clear(); soon(); }
  };

  // Envío de la presencia propia, como máximo unas 30 veces por segundo.
  let dirty = false, timer = 0, lastSend = 0, sendNow = () => {};
  const queue = () => {
    dirty = true;
    if (performance.now() - lastSend >= 33) { dirty = false; lastSend = performance.now(); sendNow(); }
    else if (!timer) timer = setTimeout(() => { timer = 0; if (dirty) { dirty = false; lastSend = performance.now(); sendNow(); } }, 33);
  };

  // ---------- Modo servidor (WebSocket) ----------
  function startServer() {
    let ws = null, retry = 1000;
    sendNow = () => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'p', p: pres })); };
    const connect = () => {
      const url = meta('e5-server') || (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
      try { ws = new WebSocket(url); } catch (e) { setTimeout(connect, retry); return; }
      ws.onopen = () => { retry = 1000; sendNow(); };
      ws.onmessage = (e) => {
        let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.t === 'hi') { myId = String(m.id); setConn(true); soon(); } else handle(m);
      };
      ws.onclose = () => { setConn(false); others.clear(); soon(); setTimeout(connect, retry); retry = Math.min(retry * 2, 15000); };
    };
    connect();
    return () => {};
  }

  // ---------- Modo p2p (WebRTC con PeerJS) ----------
  function startP2P() {
    const PREFIX = 'escuadron5-v1-';
    let lib = null, peer = null, hub = false, hubConn = null, code = '', gen = 0;
    const clients = new Map(); // solo el anfitrión de la sala: id -> { c, p }

    const peerOpts = () => {
      const o = { debug: 0 };
      const h = meta('e5-peer');
      if (h) { const [host, port] = h.split(':'); Object.assign(o, { host, port: Number(port) || 443, path: '/', secure: location.protocol === 'https:' && port !== '9000' }); }
      return o;
    };
    const loadLib = () => lib || (lib = new Promise((ok, bad) => {
      if (window.Peer) return ok(window.Peer);
      const s = document.createElement('script');
      s.src = meta('e5-peerjs') || 'https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js';
      s.onload = () => ok(window.Peer); s.onerror = () => { lib = null; bad(new Error('peerjs')); };
      document.head.appendChild(s);
    }));
    const sendTo = (c, m) => { try { if (c && c.open) c.send(m); } catch (e) {} };
    const hubBroadcast = (m, except) => { for (const [id, x] of clients) if (id !== except) sendTo(x.c, m); };

    sendNow = () => {
      if (hub) hubBroadcast({ t: 'u', id: myId, p: pres });
      else if (hubConn) sendTo(hubConn, { t: 'p', p: pres });
    };

    const teardown = () => {
      gen++; hub = false; hubConn = null; clients.clear(); others.clear();
      if (peer) { try { peer.destroy(); } catch (e) {} peer = null; }
      myId = 'local'; soon();
    };

    const asHub = (Peer, my) => {
      const p = new Peer(PREFIX + code.toLowerCase(), peerOpts());
      peer = p;
      p.on('open', (id) => { if (my !== gen) return; hub = true; myId = id; setConn(true); soon(); });
      p.on('connection', (c) => {
        c.on('open', () => {
          if (my !== gen) return;
          if (clients.size >= 4) { sendTo(c, { t: 'full' }); setTimeout(() => c.close(), 300); return; }
          clients.set(c.peer, { c, p: {} });
          sendTo(c, { t: 'u', id: myId, p: pres });
          for (const [id, x] of clients) if (id !== c.peer) sendTo(c, { t: 'u', id, p: x.p });
        });
        c.on('data', (m) => {
          if (my !== gen || !m || m.t !== 'p') return;
          const x = clients.get(c.peer); if (!x) return;
          x.p = safeP(m.p); others.set(c.peer, x.p); soon();
          hubBroadcast({ t: 'u', id: c.peer, p: x.p }, c.peer);
        });
        const gone = () => { if (my !== gen || !clients.has(c.peer)) return; clients.delete(c.peer); others.delete(c.peer); soon(); hubBroadcast({ t: 'l', id: c.peer }); };
        c.on('close', gone); c.on('error', gone);
      });
      p.on('error', (e) => {
        if (my !== gen) return;
        if (e && e.type === 'unavailable-id') { try { p.destroy(); } catch (_) {} asGuest(Peer, my); }
        else if (e && (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error')) { setConn(false); setTimeout(() => { if (my === gen) restart(); }, 3000); }
      });
      p.on('disconnected', () => { if (my === gen && hub) { try { p.reconnect(); } catch (_) {} } });
    };

    const asGuest = (Peer, my) => {
      const p = new Peer(peerOpts());
      peer = p;
      p.on('open', (id) => {
        if (my !== gen) return;
        myId = id; soon();
        const c = p.connect(PREFIX + code.toLowerCase(), { serialization: 'json' });
        c.on('open', () => { if (my !== gen) return; hubConn = c; setConn(true); sendTo(c, { t: 'p', p: pres }); });
        c.on('data', (m) => { if (my !== gen) return; if (m && m.t === 'full') { console.warn('Sala llena'); return; } handle(m); });
        const lost = () => { if (my !== gen) return; hubConn = null; others.clear(); soon(); setTimeout(() => { if (my === gen) restart(); }, 1500); };
        c.on('close', lost); c.on('error', lost);
      });
      p.on('error', (e) => {
        if (my !== gen) return;
        if (e && e.type === 'peer-unavailable') { try { p.destroy(); } catch (_) {} setTimeout(() => { if (my === gen) restart(); }, 800); }
        else if (e && (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error')) { setConn(false); setTimeout(() => { if (my === gen) restart(); }, 3000); }
      });
    };

    // Entra a la sala del código actual: si nadie la tiene, la crea; si ya existe, se une.
    const restart = () => {
      teardown();
      if (!code) { setConn(true); return; }
      const my = gen;
      setConn(false);
      loadLib().then((Peer) => { if (my === gen) asHub(Peer, my); }).catch(() => { setConn(false); });
    };

    let lastRc = null;
    const watch = () => {
      const rc = String(pres.rc || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      if (rc === lastRc) return;
      lastRc = rc; code = rc; restart();
    };
    setConn(true); // sin código: juegas solo hasta crear o unirte a una sala
    return watch;
  }

  const afterPresence = MODE === 'p2p' ? startP2P() : startServer();

  const room = {
    presence(patch) {
      const next = { ...pres };
      for (const k in patch) { if (patch[k] === null) delete next[k]; else next[k] = patch[k]; }
      pres = next;
      afterPresence();
      queue();
      return Promise.resolve();
    },
    peers() { return snap; },
    onPeers(f) {
      peerFns.push(f);
      setTimeout(() => { build(); try { f({ peers: snap, joined: snap, left: [], updated: [] }); } catch (e) { console.error(e); } }, 0);
      return () => { const i = peerFns.indexOf(f); if (i >= 0) peerFns.splice(i, 1); };
    },
    onConnection(f) {
      connFns.push(f);
      setTimeout(() => f(conn), 0);
      return () => { const i = connFns.indexOf(f); if (i >= 0) connFns.splice(i, 1); };
    },
    connected() { return conn; },
    emit() { return Promise.resolve(); },
    on() { return () => {}; },
  };

  build();
  window.E5_NET_MODE = MODE;
  // El juego pide window.claude.use('room'); fuera de Claude no hay base de datos ni usuario:
  // el perfil se guarda en el navegador de cada jugador.
  window.claude = { use: async (name) => (name === 'room' ? room : null) };
})();

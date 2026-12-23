// Conexión en línea de Escuadrón 5 fuera de Claude.
// Ofrece la misma forma que usa el juego (presence, peers, onPeers, onConnection, connected)
// pero hablando por WebSocket con server/server.js.
(() => {
  const peerFns = [], connFns = [];
  let ws = null, myId = null, conn = false, pres = {}, snap = [], raf = 0, timer = 0, lastSend = 0, dirty = false, retry = 1000;
  const others = new Map();

  const build = () => {
    snap = Object.freeze([
      Object.freeze({ peer: myId || 'local', sameTab: true, isMe: true, kind: 'viewer', guest: false, presence: pres }),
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
  const flush = () => {
    if (!dirty || !ws || ws.readyState !== 1) return;
    dirty = false; lastSend = performance.now();
    ws.send(JSON.stringify({ t: 'p', p: pres }));
  };

  function connect() {
    // Si el juego se sirve desde otra página (por ejemplo un sitio estático), la dirección del servidor
    // se pone en <meta name="e5-server" content="wss://servidor/ws">. Si no, se usa el mismo sitio.
    const meta = document.querySelector('meta[name="e5-server"]');
    const url = (meta && meta.content) || (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
    try { ws = new WebSocket(url); } catch (e) { setTimeout(connect, retry); return; }
    ws.onopen = () => { retry = 1000; dirty = true; flush(); };
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'hi') { myId = String(m.id); setConn(true); soon(); }
      else if (m.t === 'u') { others.set(String(m.id), Object.freeze(m.p && typeof m.p === 'object' ? m.p : {})); soon(); }
      else if (m.t === 'l') { others.delete(String(m.id)); soon(); }
      else if (m.t === 'reset') { others.clear(); soon(); }
    };
    ws.onclose = () => { setConn(false); others.clear(); soon(); setTimeout(connect, retry); retry = Math.min(retry * 2, 15000); };
  }

  const room = {
    presence(patch) {
      const next = { ...pres };
      for (const k in patch) { if (patch[k] === null) delete next[k]; else next[k] = patch[k]; }
      pres = next; dirty = true;
      if (performance.now() - lastSend >= 33) flush();
      else if (!timer) timer = setTimeout(() => { timer = 0; flush(); }, 33);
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
  connect();
  // El juego pide window.claude.use('room'); fuera de Claude no hay base de datos ni usuario:
  // el perfil se guarda en el navegador de cada jugador.
  window.claude = { use: async (name) => (name === 'room' ? room : null) };
})();

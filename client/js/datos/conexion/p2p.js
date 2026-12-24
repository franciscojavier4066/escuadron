import { meta } from './configuracion.js';
import { presenciaSegura } from './sala-web.js';

// Transporte sin servidor propio: los jugadores se conectan entre sí con WebRTC (PeerJS).
// Es el modo de GitHub Pages. Quien crea la sala reparte la información a los demás.
export function iniciarP2P(red) {
  const PREFIX = 'escuadron5-v1-';
  let lib = null,
    peer = null,
    hub = false,
    hubConn = null,
    code = '',
    gen = 0;
  const clients = new Map(); // solo el anfitrión de la sala: id -> { c, p }

  const peerOpts = () => {
    const o = { debug: 0 };
    const h = meta('e5-peer');
    if (h) {
      const [host, port] = h.split(':');
      Object.assign(o, { host, port: Number(port) || 443, path: '/', secure: location.protocol === 'https:' && port !== '9000' });
    }
    return o;
  };
  const loadLib = () =>
    lib ||
    (lib = new Promise((ok, bad) => {
      if (window.Peer) return ok(window.Peer);
      const s = document.createElement('script');
      s.src = meta('e5-peerjs') || 'https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js';
      s.onload = () => ok(window.Peer);
      s.onerror = () => {
        lib = null;
        bad(new Error('peerjs'));
      };
      document.head.appendChild(s);
    }));
  const sendTo = (c, m) => {
    try {
      if (c && c.open) c.send(m);
    } catch (e) {}
  };
  const hubBroadcast = (m, except) => {
    for (const [id, x] of clients) if (id !== except) sendTo(x.c, m);
  };

  red.enviar = () => {
    if (hub) hubBroadcast({ t: 'u', id: red.miId, p: red.presencia });
    else if (hubConn) sendTo(hubConn, { t: 'p', p: red.presencia });
  };

  const teardown = () => {
    gen++;
    hub = false;
    hubConn = null;
    clients.clear();
    red.otros.clear();
    if (peer) {
      try {
        peer.destroy();
      } catch (e) {}
      peer = null;
    }
    red.miId = 'local';
    red.refrescar();
  };

  const asHub = (Peer, my) => {
    const p = new Peer(PREFIX + code.toLowerCase(), peerOpts());
    peer = p;
    p.on('open', (id) => {
      if (my !== gen) return;
      hub = true;
      red.miId = id;
      red.conectado(true);
      red.refrescar();
    });
    p.on('connection', (c) => {
      c.on('open', () => {
        if (my !== gen) return;
        if (clients.size >= 4) {
          sendTo(c, { t: 'full' });
          setTimeout(() => c.close(), 300);
          return;
        }
        clients.set(c.peer, { c, p: {} });
        sendTo(c, { t: 'u', id: red.miId, p: red.presencia });
        for (const [id, x] of clients) if (id !== c.peer) sendTo(c, { t: 'u', id, p: x.p });
      });
      c.on('data', (m) => {
        if (my !== gen || !m || m.t !== 'p') return;
        const x = clients.get(c.peer);
        if (!x) return;
        x.p = presenciaSegura(m.p);
        red.otros.set(c.peer, x.p);
        red.refrescar();
        hubBroadcast({ t: 'u', id: c.peer, p: x.p }, c.peer);
      });
      const gone = () => {
        if (my !== gen || !clients.has(c.peer)) return;
        clients.delete(c.peer);
        red.otros.delete(c.peer);
        red.refrescar();
        hubBroadcast({ t: 'l', id: c.peer });
      };
      c.on('close', gone);
      c.on('error', gone);
    });
    p.on('error', (e) => {
      if (my !== gen) return;
      if (e && e.type === 'unavailable-id') {
        try {
          p.destroy();
        } catch (_) {}
        asGuest(Peer, my);
      } else if (e && (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error')) {
        red.conectado(false);
        setTimeout(() => {
          if (my === gen) restart();
        }, 3000);
      }
    });
    p.on('disconnected', () => {
      if (my === gen && hub) {
        try {
          p.reconnect();
        } catch (_) {}
      }
    });
  };

  const asGuest = (Peer, my) => {
    const p = new Peer(peerOpts());
    peer = p;
    p.on('open', (id) => {
      if (my !== gen) return;
      red.miId = id;
      red.refrescar();
      const c = p.connect(PREFIX + code.toLowerCase(), { serialization: 'json' });
      c.on('open', () => {
        if (my !== gen) return;
        hubConn = c;
        red.conectado(true);
        sendTo(c, { t: 'p', p: red.presencia });
      });
      c.on('data', (m) => {
        if (my !== gen) return;
        if (m && m.t === 'full') {
          console.warn('Sala llena');
          return;
        }
        red.recibir(m);
      });
      const lost = () => {
        if (my !== gen) return;
        hubConn = null;
        red.otros.clear();
        red.refrescar();
        setTimeout(() => {
          if (my === gen) restart();
        }, 1500);
      };
      c.on('close', lost);
      c.on('error', lost);
    });
    p.on('error', (e) => {
      if (my !== gen) return;
      if (e && e.type === 'peer-unavailable') {
        try {
          p.destroy();
        } catch (_) {}
        setTimeout(() => {
          if (my === gen) restart();
        }, 800);
      } else if (e && (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error')) {
        red.conectado(false);
        setTimeout(() => {
          if (my === gen) restart();
        }, 3000);
      }
    });
  };

  // Entra a la sala del código actual: si nadie la tiene, la crea; si ya existe, se une.
  const restart = () => {
    teardown();
    if (!code) {
      red.conectado(true);
      return;
    }
    const my = gen;
    red.conectado(false);
    loadLib()
      .then((Peer) => {
        if (my === gen) asHub(Peer, my);
      })
      .catch(() => {
        red.conectado(false);
      });
  };

  let lastRc = null;
  const watch = () => {
    const rc = String(red.presencia.rc || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8);
    if (rc === lastRc) return;
    lastRc = rc;
    code = rc;
    restart();
  };
  red.conectado(true); // sin código: juegas solo hasta crear o unirte a una sala
  return watch;
}

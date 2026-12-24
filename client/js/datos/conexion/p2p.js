import { cargarPeer, opcionesPeer } from './peerjs.js';
import { presenciaSegura } from './sala-web.js';

const PREFIX = 'escuadron5-v1-';
const MAX_INVITADOS = 4;
const ESPERA_ENLACE = 12000; // lo que se espera a que dos casas logren conectarse
const INTENTOS_BUSCAR = 2; // veces que se busca una sala antes de decir que no existe

// Transporte sin servidor propio: los jugadores se conectan entre sí con WebRTC (PeerJS).
// Es el modo de GitHub Pages. Quien crea la sala reparte la información a los demás.
export function iniciarP2P(red) {
  let peer = null,
    hub = false,
    hubConn = null,
    code = '',
    gen = 0,
    unida = false, // ya estuvo dentro de la sala actual: si el anfitrión se va, puede tomar su lugar
    busquedas = 0,
    espera = 0;
  const creadas = new Set(); // códigos que creó este jugador
  const clients = new Map(); // solo el anfitrión de la sala: id -> { c, p }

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
    clearTimeout(espera);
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
  const reintentar = (my, ms) =>
    setTimeout(() => {
      if (my === gen) restart();
    }, ms);
  const sinSenal = (my) => {
    red.conectado(false);
    red.problema('sin-senal');
    reintentar(my, 3000);
  };

  const asHub = (Peer, opciones, my) => {
    const p = new Peer(PREFIX + code.toLowerCase(), opciones);
    peer = p;
    p.on('open', (id) => {
      if (my !== gen) return;
      hub = true;
      unida = true;
      red.miId = id;
      red.problema(null);
      red.conectado(true);
      red.refrescar();
    });
    p.on('connection', (c) => {
      c.on('open', () => {
        if (my !== gen) return;
        if (clients.size >= MAX_INVITADOS) {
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
      // Con la sala ya abierta, perder PeerJS no corta la partida: 'disconnected' vuelve a registrarla.
      if (my !== gen || hub) return;
      if (e && e.type === 'unavailable-id') {
        try {
          p.destroy();
        } catch (_) {}
        asGuest(Peer, opciones, my);
      } else sinSenal(my);
    });
    p.on('disconnected', () => {
      setTimeout(() => {
        if (my !== gen || !hub || p.destroyed || !p.disconnected) return;
        try {
          p.reconnect();
        } catch (_) {}
      }, 2000);
    });
  };

  const asGuest = (Peer, opciones, my) => {
    const p = new Peer(opciones);
    peer = p;
    let cerrado = false;
    // Se perdió el enlace, o nunca se logró: se avisa y se vuelve a intentar.
    const lost = () => {
      if (my !== gen || cerrado) return;
      cerrado = true;
      clearTimeout(espera);
      if (!hubConn) red.problema('sin-ruta');
      hubConn = null;
      red.conectado(false);
      red.otros.clear();
      red.refrescar();
      reintentar(my, 1500);
    };
    p.on('open', (id) => {
      if (my !== gen || hubConn) return;
      red.miId = id;
      red.refrescar();
      const c = p.connect(PREFIX + code.toLowerCase(), { serialization: 'json' });
      espera = setTimeout(lost, ESPERA_ENLACE);
      c.on('open', () => {
        if (my !== gen) return;
        clearTimeout(espera);
        hubConn = c;
        busquedas = 0;
        unida = true;
        red.problema(null);
        red.conectado(true);
        sendTo(c, { t: 'p', p: red.presencia });
      });
      c.on('data', (m) => {
        if (my !== gen) return;
        if (m && m.t === 'full') {
          teardown();
          red.problema('llena');
          return;
        }
        red.recibir(m);
      });
      c.on('close', lost);
      c.on('error', lost);
    });
    p.on('error', (e) => {
      if (my !== gen || hubConn || cerrado) return;
      if (e && e.type === 'peer-unavailable') {
        cerrado = true;
        clearTimeout(espera);
        if (!unida && ++busquedas >= INTENTOS_BUSCAR) {
          teardown();
          red.problema('sin-sala');
        } else reintentar(my, 1200);
      } else sinSenal(my);
    });
  };

  // Quien crea la sala toma el código; quien se une busca al anfitrión.
  // Si ya estaba dentro y el anfitrión se fue, el primero que llegue toma su lugar.
  const restart = () => {
    teardown();
    if (!code) {
      red.problema(null);
      red.conectado(true);
      return;
    }
    const my = gen;
    red.conectado(false);
    cargarPeer()
      .then((Peer) => {
        if (my !== gen) return;
        (unida || creadas.has(code) ? asHub : asGuest)(Peer, opcionesPeer(), my);
      })
      .catch(() => {
        if (my === gen) sinSenal(my);
      });
  };

  const limpio = (rc) =>
    String(rc || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8);
  red.abrirSala = (rc) => creadas.add(limpio(rc));

  let lastRc = null;
  const watch = () => {
    const rc = limpio(red.presencia.rc);
    if (rc === lastRc) return;
    lastRc = rc;
    code = rc;
    unida = false;
    busquedas = 0;
    restart();
  };
  red.conectado(true); // sin código: juegas solo hasta crear o unirte a una sala
  return watch;
}

// Conexiones WebSocket: acepta o rechaza a cada jugador y pasa sus mensajes a las salas.
// Nada de lo que mande un jugador debe tumbar el proceso: lo que no se entiende se ignora.
const { WebSocketServer } = require('ws');
const { LIMITES, crearPortero, crearRitmo, ipDe } = require('./limites');
const { crearSalas } = require('./salas');

const esPresencia = (m) => !!m && m.t === 'p' && !!m.p && typeof m.p === 'object' && !Array.isArray(m.p);

function crearConexiones(server) {
  const salas = crearSalas(),
    portero = crearPortero(LIMITES),
    jugadores = new Set();
  let seq = 0;

  const wss = new WebSocketServer({
    server,
    path: '/ws',
    maxPayload: LIMITES.bytesPorMensaje,
    verifyClient({ req }, responder) {
      if (jugadores.size >= LIMITES.jugadores) return responder(false, 503);
      const ip = ipDe(req);
      if (!portero.entra(ip)) return responder(false, 429);
      req.socket.once('close', () => portero.sale(ip));
      responder(true);
    },
  });

  wss.on('connection', (ws) => {
    const c = {
      id: (++seq).toString(36) + Math.random().toString(36).slice(2, 8),
      ws,
      p: {},
      sala: null,
      codigo: null,
      faltan: new Set(),
      ultimo: 0,
      vivo: true,
    };
    const ritmo = crearRitmo(LIMITES);
    jugadores.add(c);
    ws.send(JSON.stringify({ t: 'hi', id: c.id }));

    ws.on('error', () => ws.terminate()); // mensaje demasiado grande o mal formado
    ws.on('pong', () => {
      c.vivo = true;
    });
    ws.on('message', (datos) => {
      const paso = ritmo();
      if (paso === 'cierra') return ws.close(1008, 'demasiados mensajes');
      if (paso === 'sobra') return;
      try {
        const m = JSON.parse(datos);
        if (esPresencia(m)) salas.recibir(c, m.p);
      } catch {
        // no es un mensaje del juego
      }
    });
    ws.on('close', () => {
      jugadores.delete(c);
      salas.salir(c);
    });
  });

  setInterval(() => {
    for (const c of jugadores) salas.alDia(c);
  }, 250);
  setInterval(() => {
    for (const c of jugadores) {
      if (!c.vivo) {
        c.ws.terminate();
        continue;
      }
      c.vivo = false;
      c.ws.ping();
    }
  }, 30000);
  setInterval(() => portero.nuevoMinuto(), 60000);

  return { jugando: salas.jugando };
}

module.exports = { crearConexiones };

// Servidor de Escuadrón 5: sirve el juego (carpeta client) y las salas en línea por WebSocket.
// Cada jugador manda su "presencia" (héroe, posición, y el anfitrión el estado de la partida);
// el servidor la reenvía solo a quienes están en la misma sala (campo rc = código de sala).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = Number(process.env.PORT) || 8080;
// Carpeta que se sirve: client (código por módulos) o dist/web (ya empaquetado, ver CLIENTE en Dockerfile).
const ROOT = path.resolve(process.env.CLIENTE || path.join(__dirname, '..', 'client'));
const MAX_PEERS = Number(process.env.MAX_PEERS) || 300;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ok');
  }
  // Jugadores dentro de una sala privada: server/aws/actualizar.sh espera a que no haya nadie.
  if (url === '/jugando') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
    return res.end(String([...peers.values()].filter((c) => roomOf(c) !== '').length));
  }
  const file = path.normalize(path.join(ROOT, url === '/' ? 'index.html' : url));
  if (!file.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('No encontrado');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 64 * 1024 });
const peers = new Map();
let seq = 0;

const roomOf = (c) => String((c.p && c.p.rc) || '').slice(0, 8);
const send = (c, msg) => {
  if (c.ws.readyState === 1) c.ws.send(msg);
};
const toRoom = (room, msg, except) => {
  for (const o of peers.values()) if (o !== except && roomOf(o) === room) send(o, msg);
};

wss.on('connection', (ws) => {
  if (peers.size >= MAX_PEERS) {
    ws.close(1013, 'lleno');
    return;
  }
  const c = { id: (++seq).toString(36) + Math.random().toString(36).slice(2, 8), ws, p: {}, alive: true };
  peers.set(c.id, c);
  send(c, JSON.stringify({ t: 'hi', id: c.id }));
  for (const o of peers.values()) if (o !== c && roomOf(o) === '') send(c, JSON.stringify({ t: 'u', id: o.id, p: o.p }));

  ws.on('pong', () => {
    c.alive = true;
  });
  ws.on('message', (buf) => {
    let m;
    try {
      m = JSON.parse(buf);
    } catch {
      return;
    }
    if (!m || m.t !== 'p' || typeof m.p !== 'object' || m.p === null || Array.isArray(m.p)) return;
    const before = roomOf(c);
    c.p = m.p;
    const now = roomOf(c);
    if (before !== now) {
      toRoom(before, JSON.stringify({ t: 'l', id: c.id }), c);
      send(c, JSON.stringify({ t: 'reset' }));
      for (const o of peers.values()) if (o !== c && roomOf(o) === now) send(c, JSON.stringify({ t: 'u', id: o.id, p: o.p }));
    }
    toRoom(now, JSON.stringify({ t: 'u', id: c.id, p: c.p }), c);
  });
  ws.on('close', () => {
    peers.delete(c.id);
    toRoom(roomOf(c), JSON.stringify({ t: 'l', id: c.id }));
  });
});

setInterval(() => {
  for (const c of peers.values()) {
    if (!c.alive) {
      c.ws.terminate();
      continue;
    }
    c.alive = false;
    c.ws.ping();
  }
}, 30000);

server.listen(PORT, process.env.HOST, () => console.log(`Escuadrón 5 listo en http://localhost:${PORT}`));

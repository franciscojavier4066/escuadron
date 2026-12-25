// Servidor de Escuadrón 5: sirve el juego y reparte la información de cada sala por WebSocket.
//   pagina.js      archivos del juego     conexiones.js  quién entra y sus mensajes
//   salas.js       reenvío por sala       limites.js     topes por persona y por sala
const http = require('http');
const path = require('path');
const { crearConexiones } = require('./conexiones');
const { crearPagina } = require('./pagina');

const PORT = Number(process.env.PORT) || 8080;
// Carpeta que se sirve: client (código por módulos) o dist/web (ya empaquetado, ver CLIENTE en Dockerfile).
const raiz = path.resolve(process.env.CLIENTE || path.join(__dirname, '..', 'client'));

const server = http.createServer({ requestTimeout: 15000, headersTimeout: 10000 });
const { jugando } = crearConexiones(server);
server.on('request', crearPagina({ raiz, jugando }));

server.listen(PORT, process.env.HOST, () => console.log(`Escuadrón 5 listo en http://localhost:${PORT}`));

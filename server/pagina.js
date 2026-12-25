// Sirve los archivos del juego y las dos direcciones de control (/health y /jugando).
const fs = require('fs');
const path = require('path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};
const TEXTO = 'text/plain; charset=utf-8';

// Ruta del archivo pedido, o null si la dirección está mal escrita o sale de la carpeta.
function rutaDe(raiz, url) {
  let ruta;
  try {
    ruta = decodeURIComponent((url || '/').split('?')[0]);
  } catch {
    return null;
  }
  if (ruta.includes('\0')) return null;
  const archivo = path.normalize(path.join(raiz, ruta === '/' ? 'index.html' : ruta));
  return archivo.startsWith(raiz + path.sep) ? archivo : null;
}

function crearPagina({ raiz, jugando }) {
  return (req, res) => {
    const responder = (codigo, datos, tipo = TEXTO) => {
      res.writeHead(codigo, { 'Content-Type': tipo, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : datos);
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') return responder(405, 'No permitido');
    if (req.url === '/health') return responder(200, 'ok');
    // Solo para server/aws/actualizar.sh, que pregunta desde la misma máquina sin pasar por Caddy.
    if (req.url === '/jugando' && !req.headers['x-forwarded-for']) return responder(200, String(jugando()));
    const archivo = rutaDe(raiz, req.url);
    if (!archivo) return responder(400, 'Dirección no válida');
    fs.readFile(archivo, (err, datos) => {
      if (err) responder(404, 'No encontrado');
      else responder(200, datos, MIME[path.extname(archivo)] || 'application/octet-stream');
    });
  };
}

module.exports = { crearPagina, rutaDe };

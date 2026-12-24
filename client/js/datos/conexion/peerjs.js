import { meta } from './configuracion.js';

// STUN: le dice a cada navegador su dirección pública. Los repetidores que PeerJS trae por defecto
// (turn.peerjs.com) ya no existen, por eso se da la lista completa. Las redes que no permiten conexión
// directa necesitan el servidor del juego (e5-server).
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];

const COPIAS = [
  'https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js',
  'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',
];

const cargar = (src) =>
  new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => (window.Peer ? ok(window.Peer) : mal(new Error('peerjs')));
    s.onerror = () => mal(new Error('peerjs'));
    document.head.appendChild(s);
  });

// Carga PeerJS una sola vez; si una copia no responde, prueba la siguiente.
export async function cargarPeer() {
  if (window.Peer) return window.Peer;
  const propia = meta('e5-peerjs');
  for (const src of propia ? [propia] : COPIAS) {
    try {
      return await cargar(src);
    } catch (e) {}
  }
  throw new Error('peerjs');
}

export function opcionesPeer() {
  const o = { debug: 0, config: { iceServers: ICE } };
  const h = meta('e5-peer');
  if (h) {
    const [host, port] = h.split(':');
    Object.assign(o, { host, port: Number(port) || 443, path: '/', secure: location.protocol === 'https:' && port !== '9000' });
  }
  return o;
}

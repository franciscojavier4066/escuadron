import { me, myPeer, presOf } from '../../datos/sala.js';
import { leerMascota } from '../../dominio/partida/mascotas/traer.js';
import { CURM } from '../../dominio/mundos/mapa.js';
import { G } from './estado.js';

// Dónde se ve la mascota de cada jugador. Cada pantalla la mueve por su cuenta detrás de su héroe: su lugar no viaja.
const DETRAS = 46,
  CERCA = 6, // de aquí para abajo ya no camina
  LEJOS = 500, // si el héroe salta más que esto, aparece a su lado
  SALTO = 0.35, // segundos que dura su ataque
  ALCANZA = 170; // lo más que se aleja al atacar
const vistas = new Map(); // peer -> { x, y, lado, camina, golpe }

// Sale de lo que cada jugador ya envía en la sala.
export function mascotaJugador(i) {
  if (CURM.pvp) return null;
  const peer = G.ps[i];
  return leerMascota((peer === myPeer ? me : presOf(peer))?.msc);
}
// Un paso detrás del héroe `p`. Devuelve dónde dibujarla.
export function seguir(i, p, dt) {
  const peer = G.ps[i],
    haciaX = Math.cos(p.a || 0) < 0 ? 1 : -1,
    v = vistas.get(peer) || { x: p.x + haciaX * DETRAS, y: p.y + 14, lado: -haciaX, golpe: null };
  vistas.set(peer, v);
  // Se queda del lado en que ya está, para no cruzarse cada vez que el héroe voltea.
  const lado = v.x < p.x ? -1 : 1,
    dx = p.x + lado * DETRAS - v.x,
    dy = p.y + 14 - v.y,
    d = Math.hypot(dx, dy);
  if (d > LEJOS) Object.assign(v, { x: p.x + lado * DETRAS, y: p.y + 14 });
  else if (d > CERCA) {
    const f = 1 - Math.exp(-dt * 6);
    v.x += dx * f;
    v.y += dy * f;
    if (Math.abs(dx) > CERCA) v.lado = Math.sign(dx);
  }
  v.camina = d > CERCA * 2;
  if (!v.golpe) return { ...v, salto: 0 };
  v.golpe.t -= dt;
  const avance = Math.sin(Math.PI * Math.max(0, v.golpe.t / SALTO)),
    { x, y } = v.golpe;
  if (v.golpe.t <= 0) v.golpe = null;
  const lejania = Math.hypot(x - v.x, y - v.y) || 1,
    parte = avance * Math.min(1, ALCANZA / lejania);
  return { ...v, x: v.x + (x - v.x) * parte, y: v.y + (y - v.y) * parte, lado: Math.sign(x - v.x) || v.lado, salto: avance };
}
export function saltarSobre(i, x, y) {
  const v = vistas.get(G.ps[i]);
  if (v) v.golpe = { x, y, t: SALTO };
}
export const olvidarMascotas = () => vistas.clear();

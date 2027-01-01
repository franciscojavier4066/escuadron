import { me, myPeer, presOf } from '../../datos/sala.js';
import { DIF } from '../../dominio/mundos/dificultad.js';
import { SIN_EQUIPO, aspectoEquipo } from '../../dominio/objetos/aspecto.js';
import { SIN_RAYOS, rayosEquipo } from '../../dominio/objetos/rayos.js';
import { G } from './estado.js';

const NADA = { aspecto: SIN_EQUIPO, rayos: SIN_RAYOS };
const vistos = new Map(); // peer -> { lo, lq, lg, espacios, aspecto, rayos }

// Lo que lleva puesto el jugador `i`. Sale del equipo que cada uno ya envía en la sala: no viaja nada más.
// Si se corta su conexión, se queda con lo último que se le vio.
function verJugador(i) {
  const peer = G.ps[i],
    s = peer === myPeer ? me : presOf(peer),
    espacios = DIF[G.df | 0]?.sl,
    antes = vistos.get(peer);
  if (!s) return antes ?? NADA;
  if (antes && antes.lo === s.lo && antes.lq === s.lq && antes.lg === s.lg && antes.espacios === espacios) return antes;
  const visto = {
    lo: s.lo,
    lq: s.lq,
    lg: s.lg,
    espacios,
    aspecto: aspectoEquipo(s.lo, s.lq, espacios),
    rayos: rayosEquipo(s.lo, s.lq, s.lg, espacios),
  };
  vistos.set(peer, visto);
  return visto;
}
export const aspectoJugador = (i) => verJugador(i).aspecto;
export const rayosJugador = (i) => verJugador(i).rayos; // los de sus piezas y piedras desde +7
export const olvidarAspectos = () => vistos.clear();

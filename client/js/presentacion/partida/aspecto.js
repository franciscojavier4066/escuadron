import { me, myPeer, presOf } from '../../datos/sala.js';
import { DIF } from '../../dominio/mundos/dificultad.js';
import { SIN_EQUIPO, aspectoEquipo } from '../../dominio/objetos/aspecto.js';
import { G } from './estado.js';

const vistos = new Map(); // peer -> { lo, lq, espacios, aspecto }

// Lo que lleva puesto el jugador `i`. Sale del equipo que cada uno ya envía en la sala: no viaja nada más.
// Si se corta su conexión, se queda con lo último que se le vio.
export function aspectoJugador(i) {
  const peer = G.ps[i],
    s = peer === myPeer ? me : presOf(peer),
    espacios = DIF[G.df | 0]?.sl,
    antes = vistos.get(peer);
  if (!s) return antes?.aspecto ?? SIN_EQUIPO;
  if (antes && antes.lo === s.lo && antes.lq === s.lq && antes.espacios === espacios) return antes.aspecto;
  const aspecto = aspectoEquipo(s.lo, s.lq, espacios);
  vistos.set(peer, { lo: s.lo, lq: s.lq, espacios, aspecto });
  return aspecto;
}
export const olvidarAspectos = () => vistos.clear();

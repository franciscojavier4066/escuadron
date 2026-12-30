import { clamp } from '../comun/util.js';
import { SVP } from './pasivas-catalogo.js';
import { svPick } from './pasivas.js';
import { puertos } from './puertos.js';

// Elegir 1 de 3 pasivas del «?». Jugando solo, la partida se pausa sin límite de tiempo. Con amigos sigue corriendo:
// quien elige no recibe daño y, si se le acaban los segundos, se queda con la primera que no sea de riesgo.
export const SEGUNDOS_ELECCION = 10;
const INMUNE = 0.3; // se renueva en cada paso mientras elige

const juegaSolo = (h) => h.pl.filter((P) => !P.left).length === 1;

// Aplica una elección una sola vez, llegue en pausa o después.
export function elegir(P, seq, k) {
  if (!(seq > (P.vseq || 0))) return;
  P.vseq = seq;
  svPick(P, clamp(+k[1] | 0, 0, 2));
}
const esEleccion = (a) => Array.isArray(a) && typeof a[1] === 'string' && a[1][0] === 'v' && a[1].length === 2;

// ¿La partida está detenida esperando a que el único jugador elija?
export const enPausa = (h) => h.st === 'play' && juegaSolo(h) && h.pl.some((P) => !P.left && P.so);

// En pausa solo se atiende la elección; las demás acciones esperan a que la partida siga. Dice si sigue detenida.
export function pasoPausa(h) {
  if (!enPausa(h)) return false;
  const P = h.pl.find((Q) => !Q.left),
    s = puertos.leerJugador(P.peer);
  if (s && s.mid === h.mid && Array.isArray(s.act)) for (const a of s.act) if (P.so && esEleccion(a)) elegir(P, +a[0], a[1]);
  return enPausa(h);
}
// Nadie firma un pacto por no contestar, salvo que sea lo único que hay.
export const primeraSinRiesgo = (oferta) =>
  Math.max(
    0,
    oferta.findIndex((i) => !SVP[i]?.riesgo),
  );
// Con amigos: un paso de quien está eligiendo.
export function pasoEleccion(P, dt) {
  if (!P.so) return;
  P.bf.inv = Math.max(P.bf.inv || 0, INMUNE);
  P.sot -= dt;
  if (P.sot <= 0) svPick(P, primeraSinRiesgo(P.so));
}
// Segundos que le quedan para elegir; 0 es sin límite.
export const tiempoEleccion = (h, P) => (P.so && !juegaSolo(h) ? Math.max(0.1, +P.sot.toFixed(1)) : 0);

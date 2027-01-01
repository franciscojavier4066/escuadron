import { cambiarSeguido, estaCaido, masCercanoEnPie, seguibles } from '../../dominio/partida/seguir.js';
import { posOf } from './actualizar.js';
import { G, L, idx, ojo } from './estado.js';

// La cámara sigue a tu héroe; si caes, a un compañero, hasta que te revivan.
const ESPERA = 1.5, // segundos viendo dónde caíste antes de pasar a un compañero
  RAPIDEZ = 6, // qué tan rápido llega la cámara al cambiar de piloto
  CORTE = 1600; // más lejos que esto no viaja: cambia de golpe

let sigue = -1, // a quién mira la cámara
  elegido = false, // lo eligió el jugador: no se le cambia mientras siga en pie
  caido = 0, // segundos que lleva en el suelo
  falta = { x: 0, y: 0 }; // lo que le falta a la cámara para llegar

const lugar = (i) => (i === idx ? L : posOf(i));
const estoyCaido = () => !!G && !!L && idx >= 0 && estaCaido(G.pl[idx]);

export const siguiendo = () => sigue;
// ¿Caíste y queda alguien a quien ver?
export const esEspectador = () => estoyCaido() && seguibles(G.pl, idx).length > 0;

function mirarA(i) {
  if (i === sigue) return;
  const p = lugar(i),
    dx = ojo.x - p.x,
    dy = ojo.y - p.y;
  falta = Math.hypot(dx, dy) < CORTE ? { x: dx, y: dy } : { x: 0, y: 0 };
  sigue = i;
}
export function seguirA(i) {
  if (!esEspectador() || (i !== idx && !seguibles(G.pl, idx).includes(i))) return;
  elegido = true;
  mirarA(i);
}
export const seguirOtro = (paso) => esEspectador() && seguirA(cambiarSeguido(G.pl, idx, sigue, paso));

export function olvidarSeguido() {
  sigue = idx;
  elegido = false;
  caido = 0;
  falta = { x: 0, y: 0 };
  Object.assign(ojo, { x: L.x, y: L.y });
}
// Mueve `ojo`, el punto del mapa que queda al centro de la pantalla.
export function pasoCamara(dt) {
  if (!L) return;
  if (!esEspectador()) {
    caido = 0;
    elegido = false;
    mirarA(idx);
  } else {
    caido += dt;
    const sePerdio = sigue !== idx && !seguibles(G.pl, idx).includes(sigue);
    if (sePerdio) elegido = false;
    if (!elegido && (sePerdio || (sigue === idx && caido > ESPERA)))
      mirarA(masCercanoEnPie(G.pl, idx, (i) => Math.hypot(posOf(i).x - L.x, posOf(i).y - L.y)));
  }
  const p = lugar(sigue),
    queda = Math.exp(-dt * RAPIDEZ);
  falta.x = Math.abs(falta.x) < 1 ? 0 : falta.x * queda;
  falta.y = Math.abs(falta.y) < 1 ? 0 : falta.y * queda;
  ojo.x = p.x + falta.x;
  ojo.y = p.y + falta.y;
}

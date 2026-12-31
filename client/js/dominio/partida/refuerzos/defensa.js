import { danar } from '../efectos-objetos.js';
import { H } from '../estado.js';
import { svEvt } from '../pasivas.js';
import { REFUERZO, nivelDe, valorDe, valorEnNivel } from './catalogo.js';

// Piel de Espinas, Sello Aislante, Coraza de Reserva, Paso Firme y Brisa de Destello.

export const frenoDePiel = (P) => valorDe(P, 'piel', 'freno');
// Devuelve cuánto daño le hizo al atacante.
export function reflejarConPiel(P, m, recibio, S) {
  if (!nivelDe(P, 'piel') || !(recibio > 0)) return 0;
  const antes = m.hp;
  danar(P, S, [m], recibio * valorDe(P, 'piel', 'refleja'));
  return Math.max(0, antes - m.hp);
}

// Sello Aislante: qué parte queda del daño que dejan veneno, fuego, hielo y suelos, y de la energía que quita la tormenta.
export const parteResidual = (P) => 1 - valorDe(P, 'aislante', 'dano');
export const parteAislada = (P) => 1 - valorDe(P, 'aislante', 'descarga');

// Coraza de Reserva: después de cada daño recibido.
export function corazaDeReserva(P, S) {
  const { vida, dura, cada } = REFUERZO.reserva;
  if (!nivelDe(P, 'reserva') || P.hp <= 0 || P.hp >= S.maxhp * vida || P.resT > H.t) return;
  P.resT = H.t + cada;
  P.tsh = (P.tsh || 0) + Math.round(S.maxhp * valorDe(P, 'reserva', 'escudo'));
  P.bf.tsh = Math.max(P.bf.tsh || 0, dura);
  svEvt('sl', P.x, P.y, H.pl.indexOf(P));
}

// Paso Firme. Al viento lo resiste la pantalla de cada jugador, que solo conoce el nivel.
export const tenacidadFirme = (P) => valorDe(P, 'firme', 'tenacidad');
export const parteDeEmpuje = (nivel) => 1 - valorEnNivel('firme', 'empuje', nivel);

// Brisa de Destello
export const recargaDeBrisa = (P) => valorDe(P, 'brisa', 'destello');
export const pasoDeBrisa = (P) => (P.bf.brisa > 0 ? valorDe(P, 'brisa', 'velocidad') : 0);
export function alUsarDestello(P) {
  if (nivelDe(P, 'brisa')) P.bf.brisa = REFUERZO.brisa.dura;
}

import { CURM } from '../mapa.js';

// Anillos de proyectiles que se cierran desde la orilla de una arena. Cuándo sale cada uno depende del reloj de la partida.
export const ANILLOS = {
  cada: 9,
  aviso: 1.6, // segundos que brilla la orilla antes de salir
  balas: 16,
  hueco: 3, // cuántas seguidas faltan: por ahí se pasa
  rapidez: 165,
  dano: 0.09, // parte de la vida máxima; es daño verdadero
};
export function anilloEn(t) {
  if (!CURM.anillos) return null;
  const n = Math.floor(t / CURM.anillos.cada),
    falta = (n + 1) * CURM.anillos.cada - t;
  return { n, falta, carga: Math.max(0, 1 - falta / CURM.anillos.aviso) };
}

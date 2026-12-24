import { CURM } from '../mapa.js';
import { tocaRoca } from '../obstaculos.js';

// Descargas de rayos (mapas con `rayos`). Cuándo hay una depende solo del reloj de la partida.
export const RAYOS = {
  cada: 18,
  dura: 6,
  ritmo: 1, // segundos entre un rayo y otro
  radio: 85,
  dano: 0.11, // parte de la vida máxima
  centro: 0, // cuántos caen cerca del centro de una arena; 0: uno sobre cada héroe
};
const CUBRE = 60; // a esta distancia de una roca el rayo le cae a ella

export function descargaEn(t) {
  if (!CURM.rayos) return null;
  const n = Math.floor(t / CURM.rayos.cada),
    s = t - n * CURM.rayos.cada;
  return { n, activa: n > 0 && s < CURM.rayos.dura, falta: CURM.rayos.cada - s };
}
export const aCubierto = (mid, x, y) => tocaRoca(x, y, CUBRE, mid);

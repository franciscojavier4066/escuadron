import { CURM } from '../mapa.js';
import { repartirCharcos } from './charcos.js';

// Pozas del Foso de Azufre: unas de azufre y otras de sangre, alternadas. Salen de la semilla de la misión: no viajan por la red.
export const POZAS = { porZona: 8 };
let guardadas = { mid: null, lista: [] };

export function pozas(mid) {
  if (!CURM.pozas) return [];
  if (guardadas.mid !== mid)
    guardadas = {
      mid,
      lista: repartirCharcos(mid, 'pozas', CURM.pozas.porZona).map((c, i) => ({ ...c, sangre: i % 2 === 1 })),
    };
  return guardadas.lista;
}
export const pozaEn = (mid, x, y) => pozas(mid).find((c) => Math.hypot(c.x - x, c.y - y) < c.r) || null;

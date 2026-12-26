import { CURM, ZN } from '../../mundos/mapa.js';
import { repartirFijos } from '../terreno/estructuras.js';

// Altares de sangre: se ponen al llegar a cada zona. Lo que hacen a los enemigos cercanos está en robo.js.
const SEPARADOS = 620;

export function pasoAltares(h) {
  if (!CURM.altares) return;
  const z = Math.min(h.gz || 0, ZN - 1);
  h.altares = h.altares || [];
  h.altares[z] = h.altares[z] || repartirFijos(h, 'Xt', z, CURM.altares, SEPARADOS);
}

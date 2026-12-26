import { CURM, ZN } from '../../mundos/mapa.js';
import { FISURA, tironEn } from '../../mundos/terreno/fisuras.js';
import { empujar } from '../terreno/empujar.js';
import { repartirFijos } from '../terreno/estructuras.js';

// Las fisuras de cada zona. Salen al llegar a ella, y el subjefe aparece cuando ya no queda ninguna.
const SEPARADAS = 640,
  CENTRO = 45; // tan cerca del centro ya no jala

export const fisurasRotas = (h, z) => {
  const F = h.fisuras?.[z];
  return [F ? F.filter((m) => m.hp <= 0).length : 0, F ? F.length : CURM.fisuras];
};
export function pasoFisuras(h, live) {
  if (!CURM.fisuras) return;
  h.fisuras = h.fisuras || [];
  const z = Math.min(h.gz || 0, ZN - 1);
  if (!h.fisuras[z]) h.fisuras[z] = repartirFijos(h, 'Vg', z, CURM.fisuras, SEPARADAS);
  const { n } = tironEn(h.t);
  if (h.tiron === n) return;
  h.tiron = n;
  for (const P of live) {
    // Solo jala la más cercana, para que dos fisuras no se sumen.
    let cerca = null,
      d = FISURA.radio;
    for (const m of h.fisuras[z]) {
      const dm = Math.hypot(m.x - P.x, m.y - P.y);
      if (m.hp > 0 && dm < d) [cerca, d] = [m, dm];
    }
    if (cerca && d > CENTRO) empujar(h, P, cerca.x, cerca.y, -Math.min(FISURA.fuerza, d - CENTRO / 2));
  }
}

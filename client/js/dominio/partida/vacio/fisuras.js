import { WW } from '../../comun/constantes.js';
import { rnd } from '../../comun/util.js';
import { CURM, WH, ZH, ZN } from '../../mundos/mapa.js';
import { FISURA, tironEn } from '../../mundos/terreno/fisuras.js';
import { empujar } from '../terreno/empujar.js';
import { ponerFijo } from '../terreno/estructuras.js';

// Las fisuras de cada zona. Salen al llegar a ella, y el subjefe aparece cuando ya no queda ninguna.
const SEPARADAS = 640,
  CENTRO = 45; // tan cerca del centro ya no jala

function abrir(h, z) {
  const puestas = [];
  for (let k = 0; k < 200 && puestas.length < CURM.fisuras; k++) {
    const x = rnd(280, WW - 280),
      y = rnd(WH - (z + 1) * ZH + 300, WH - z * ZH - (z ? 240 : 560));
    // Con pocos intentos por delante se aceptan más juntas: nunca debe faltar una.
    if (puestas.some((p) => Math.hypot(p.x - x, p.y - y) < SEPARADAS * (1 - k / 200))) continue;
    const m = ponerFijo(h, 'Vg', x, y);
    if (m) puestas.push(m);
  }
  // Van al inicio de la lista: la red solo manda los primeros monstruos y estas siempre deben verse.
  h.mons = [...puestas, ...h.mons.filter((m) => !puestas.includes(m))];
  return puestas;
}
export const fisurasRotas = (h, z) => {
  const F = h.fisuras?.[z];
  return [F ? F.filter((m) => m.hp <= 0).length : 0, F ? F.length : CURM.fisuras];
};
export function pasoFisuras(h, live) {
  if (!CURM.fisuras) return;
  h.fisuras = h.fisuras || [];
  const z = Math.min(h.gz || 0, ZN - 1);
  if (!h.fisuras[z]) h.fisuras[z] = abrir(h, z);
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

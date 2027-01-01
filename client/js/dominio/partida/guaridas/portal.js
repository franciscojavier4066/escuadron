import { WW } from '../../comun/constantes.js';
import { clamp } from '../../comun/util.js';
import { DESDE, guaridaTras } from '../../mundos/guaridas.js';
import { CURM, WH, mapOf } from '../../mundos/mapa.js';
import { enGrieta } from '../../mundos/terreno/grietas.js';
import { ht } from '../estado.js';
import { enCharco } from '../peste/charcos.js';
import { enAgua } from '../terreno/agua.js';

export const PORTAL = { radio: 110 }; // a esta distancia del centro ya estás dentro
const LEJOS_DE_LA_NAVE = 300;

// Esperar ahí no debe quitar vida: se revisa el centro y la orilla del portal.
function seguro(h, x, y) {
  if (mapOf(h.mid).some((o) => Math.hypot(o.x - x, o.y - y) < o.r + 60)) return false;
  for (const r of [0, 30, 60, 90])
    for (let a = 0; a < 6.28; a += 0.39) {
      const px = x + Math.cos(a) * r,
        py = y + Math.sin(a) * r;
      if (enAgua(h, px, py) || enCharco(h, px, py) || enGrieta(h.mid, px, py)) return false;
    }
  return true;
}
// A la derecha de la nave, un poco abajo; si ahí hay una roca o un peligro, el lugar libre más cercano a ese.
function lugarDelPortal(h, nave) {
  const ideal = { x: clamp(WW / 2 + 460, 200, WW - 200), y: nave.y + 160 };
  for (let r = 0; r <= 640; r += 40)
    for (let k = 0; k < (r ? 16 : 1); k++) {
      const a = (k / 16) * 6.283,
        x = ideal.x + Math.cos(a) * r,
        y = ideal.y + Math.sin(a) * r;
      if (x < 200 || x > WW - 200 || y < 200 || y > WH - 200) continue;
      if (Math.hypot(x - nave.x, y - nave.y) >= LEJOS_DE_LA_NAVE && seguro(h, x, y)) return { x, y };
    }
  return ideal;
}
// Al vencer al jefe final con la nave ya en camino.
export function abrirPortal(h) {
  if (CURM.guarida || (h.df | 0) < DESDE || !guaridaTras(CURM.w, CURM.m)) return;
  h.pt = lugarDelPortal(h, h.ex);
  h.ex.pt = 1;
  ht(h.pt.x, h.pt.y - 90, CURM.w, 28);
}

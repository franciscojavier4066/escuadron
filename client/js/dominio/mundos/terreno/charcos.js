import { WW } from '../../comun/constantes.js';
import { srng } from '../../comun/util.js';
import { CURM, WH, ZH, ZN, mapOf } from '../mapa.js';

// Charcos tóxicos fijos del mapa. Salen de la semilla de la misión, como las rocas: no viajan por la red.
export const CHARCOS = { porZona: 9 }; // lo que cada mapa puede cambiar en mundos.js
const SEPARADOS = 90;
let guardados = { mid: null, lista: [] };

// Reparte círculos por el mapa sin tocar rocas ni la salida. `clave` separa un tipo de charco de otro.
export function repartirCharcos(mid, clave, porZona) {
  const R = srng(mid + clave),
    r = (a, b) => a + R() * (b - a),
    lista = [],
    rocas = mapOf(mid);
  for (let z = 0; z < ZN; z++) {
    let puestos = 0;
    for (let k = 0; k < 300 && puestos < porZona; k++) {
      const c = { x: r(180, WW - 180), y: r(WH - (z + 1) * ZH + 180, WH - z * ZH - 180), r: Math.round(r(65, 120)) };
      if (Math.hypot(c.x - WW / 2, c.y - (WH - 260)) < c.r + 320) continue; // la salida queda limpia
      if (rocas.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < o.r + c.r * 0.8)) continue;
      if (lista.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < o.r + c.r + SEPARADOS)) continue;
      lista.push(c);
      puestos++;
    }
  }
  return lista;
}
export function charcosFijos(mid) {
  if (!CURM.charcos) return [];
  if (guardados.mid !== mid) guardados = { mid, lista: repartirCharcos(mid, 'charcos', CURM.charcos.porZona) };
  return guardados.lista;
}

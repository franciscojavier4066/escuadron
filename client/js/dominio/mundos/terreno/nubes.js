import { WW } from '../../comun/constantes.js';
import { srng } from '../../comun/util.js';
import { CURM, WH, ZH, ZN } from '../mapa.js';

// Nubes de esporas que recorren el mapa. Su lugar depende solo de la semilla y del reloj de la partida,
// así que cada pantalla las calcula igual sin mandarlas por la red.
export const NUBE_RADIO = 190,
  NUBES = { porZona: 4, quita: 0.012 }; // `quita`: parte de la vida máxima por segundo
let guardadas = { mid: null, lista: [] };

function crear(mid) {
  const R = srng(mid + 'nubes'),
    r = (a, b) => a + R() * (b - a),
    lista = [];
  for (let z = 0; z < ZN; z++)
    for (let k = 0; k < CURM.nubes.porZona; k++)
      lista.push({
        x: (WW * (k + 0.5)) / CURM.nubes.porZona,
        y: WH - (z + 0.5) * ZH,
        ax: r(180, 420),
        ay: r(260, 440),
        vx: r(0.1, 0.18),
        vy: r(0.08, 0.15),
        fx: r(0, 6.28),
        fy: r(0, 6.28),
      });
  return lista;
}
// Dónde está cada nube en el segundo `t`. La entrada del mapa siempre queda despejada.
export function nubesEn(mid, t) {
  if (!CURM.nubes) return [];
  if (guardadas.mid !== mid) guardadas = { mid, lista: crear(mid) };
  return guardadas.lista
    .map((n) => ({
      x: Math.max(100, Math.min(WW - 100, n.x + n.ax * Math.sin(n.vx * t + n.fx))),
      y: n.y + n.ay * Math.sin(n.vy * t + n.fy),
    }))
    .filter((n) => Math.hypot(n.x - WW / 2, n.y - (WH - 260)) > NUBE_RADIO + 220);
}

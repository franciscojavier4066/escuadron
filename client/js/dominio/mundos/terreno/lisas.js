import { WW } from '../../comun/constantes.js';
import { srng } from '../../comun/util.js';
import { CURM, WH, ZH, ZN } from '../mapa.js';

// Hielo liso del Sendero de Cristal. Sale de la semilla de la partida: todos ven las mismas zonas.
const POR_ZONA = 5;
export const FRICCION = 10, // qué tan rápido se detiene un héroe en suelo normal, si resbalara
  AGARRE = { normal: 1, liso: 0.35, charco: 0.12 };

let LISAS = { k: '', a: [] };
export function zonasLisas(mid) {
  if (!CURM.liso) return [];
  const k = mid + '|' + CURM.m;
  if (LISAS.k === k) return LISAS.a;
  const R = srng(mid + 'liso'),
    a = [];
  for (let z = 0; z < ZN; z++)
    for (let i = 0, t = 0; i < POR_ZONA && t < 60; t++) {
      const rx = 190 + R() * 130,
        ry = rx * 0.62,
        x = rx + 40 + R() * (WW - 2 * rx - 80),
        y = WH - (z + 1) * ZH + ry + 40 + R() * (ZH - 2 * ry - 80);
      if (Math.hypot(x - WW / 2, y - (WH - 260)) < rx + 160) continue;
      if (a.some((q) => Math.hypot(q.x - x, q.y - y) < q.rx + rx - 40)) continue;
      a.push({ x, y, rx, ry });
      i++;
    }
  LISAS = { k, a };
  return a;
}
export const enLiso = (mid, x, y) => zonasLisas(mid).some((z) => ((x - z.x) / z.rx) ** 2 + ((y - z.y) / z.ry) ** 2 < 1);

// Velocidad después de `dt` de quien quiere ir a `deseada`: con poco agarre tarda en arrancar y en detenerse.
export const resbalar = (v, deseada, agarre, dt) => v + (deseada - v) * (1 - Math.exp(-FRICCION * agarre * dt));

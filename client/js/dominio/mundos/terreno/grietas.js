import { WW } from '../../comun/constantes.js';
import { srng } from '../../comun/util.js';
import { CURM, WH, ZH, ZN, mapOf } from '../mapa.js';
import { INTENTOS_TOTAL, separacion } from './separacion.js';

// Grietas fijas del Vacío: líneas quebradas que rompen el escudo de quien las cruza.
// Salen de la semilla de la misión, como las rocas: no viajan por la red.
export const GRIETAS = {
  porZona: 5,
  dano: 0.05, // parte de la vida máxima al cruzarla
};
export const GRUESO = 20; // a esta distancia de la línea ya la estás pisando
const TRAMOS = 5,
  LARGO = 95,
  SEPARADAS = 170,
  JUNTAS = 110; // lo mínimo: todavía se pasa caminando entre dos
let guardadas = { mid: null, lista: [] };

const libre = (p, rocas, lista, lejos) =>
  p.x > 90 &&
  p.x < WW - 90 &&
  Math.hypot(p.x - WW / 2, p.y - (WH - 260)) > 380 &&
  !rocas.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < o.r + 45) &&
  !lista.some((g) => g.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < lejos));

function crear(mid) {
  const R = srng(mid + 'grietas'),
    r = (a, b) => a + R() * (b - a),
    rocas = mapOf(mid),
    lista = [];
  for (let z = 0; z < ZN; z++) {
    let puestas = 0;
    for (let k = 0; k < INTENTOS_TOTAL && puestas < CURM.grietas.porZona; k++) {
      const y0 = WH - (z + 1) * ZH + 170,
        y1 = WH - z * ZH - 170,
        lejos = separacion(k, SEPARADAS, JUNTAS),
        rumbo = r(0, 6.283),
        g = [{ x: r(200, WW - 200), y: r(y0, y1) }];
      while (g.length <= TRAMOS) {
        const a = rumbo + r(-0.7, 0.7),
          u = g[g.length - 1];
        g.push({ x: u.x + Math.cos(a) * LARGO, y: u.y + Math.sin(a) * LARGO });
      }
      if (!g.every((p) => p.y > y0 && p.y < y1 && libre(p, rocas, lista, lejos))) continue;
      lista.push(g);
      puestas++;
    }
  }
  return lista;
}
export function grietas(mid) {
  if (!CURM.grietas) return [];
  if (guardadas.mid !== mid) guardadas = { mid, lista: crear(mid) };
  return guardadas.lista;
}
function alTramo(x, y, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a.x - dx * u, y - a.y - dy * u);
}
export const enGrieta = (mid, x, y) => grietas(mid).some((g) => g.some((p, i) => i && alTramo(x, y, g[i - 1], p) < GRUESO));

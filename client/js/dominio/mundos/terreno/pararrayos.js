import { WW } from '../../comun/constantes.js';
import { srng } from '../../comun/util.js';
import { CURM, WH, ZH, ZN, mapOf } from '../mapa.js';
import { INTENTOS_TOTAL, separacion } from './separacion.js';

// Torres pararrayos: cada una suelta un pulso a su propio ritmo. Lugar y momento salen de la semilla y del
// reloj de la partida, así que cada pantalla los calcula igual sin mandarlos por la red.
export const PARARRAYOS = {
  porZona: 3,
  cada: 6, // segundos entre un pulso y otro
  aviso: 1.5, // segundos que tarda en llenarse el círculo
  radio: 230,
  dano: 0.09, // parte de la vida máxima
  descarga: 0.35, // parte de la energía máxima
};
const SEPARADAS = 620,
  JUNTAS = 480; // lo mínimo: los círculos de dos torres no se tocan
let guardados = { mid: null, lista: [] };

function crear(mid) {
  const R = srng(mid + 'pararrayos'),
    r = (a, b) => a + R() * (b - a),
    rocas = mapOf(mid),
    lista = [];
  for (let z = 0; z < ZN; z++) {
    let puestos = 0;
    for (let k = 0; k < INTENTOS_TOTAL && puestos < CURM.pararrayos.porZona; k++) {
      const p = { x: r(260, WW - 260), y: r(WH - (z + 1) * ZH + 260, WH - z * ZH - 260), fase: r(0, CURM.pararrayos.cada) };
      if (Math.hypot(p.x - WW / 2, p.y - (WH - 260)) < CURM.pararrayos.radio + 200) continue; // la salida queda libre
      if (rocas.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < o.r + 60)) continue;
      if (lista.some((o) => Math.hypot(o.x - p.x, o.y - p.y) < separacion(k, SEPARADAS, JUNTAS))) continue;
      lista.push(p);
      puestos++;
    }
  }
  return lista;
}
export function pararrayos(mid) {
  if (!CURM.pararrayos) return [];
  if (guardados.mid !== mid) guardados = { mid, lista: crear(mid) };
  return guardados.lista;
}
// Cuántos pulsos lleva una torre en el segundo `t`, cuánto le falta para el siguiente y qué tan lleno va el aviso (0 a 1).
export function pulsoEn(torre, t) {
  const { cada, aviso } = CURM.pararrayos,
    s = t + torre.fase,
    n = Math.floor(s / cada),
    falta = cada - (s - n * cada);
  return { n, falta, carga: Math.max(0, 1 - falta / aviso) };
}

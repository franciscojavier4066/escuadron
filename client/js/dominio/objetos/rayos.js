import { clamp } from '../comun/util.js';
import { piezasQueCuentan } from './aspecto.js';
import { piedra } from './piedras.js';

// Desde +7 las piezas sueltan rayos: pocos en +7, más en +8 y muchos en +9 (pedido de Francisco).
export const RAYOS_DESDE = 7,
  FUERZA_MAXIMA = 3;
export const SIN_RAYOS = Object.freeze([]);

// 0 sin rayos; 1, 2 y 3 para +7, +8 y +9.
export const fuerzaDeRayos = (nivel) => clamp((nivel | 0) - RAYOS_DESDE + 1, 0, FUERZA_MAXIMA);
// La de una pieza: cuenta lo más alto entre su mejora y la de la piedra que lleva.
export const fuerzaDePieza = (mejora, codigo) => fuerzaDeRayos(Math.max(mejora | 0, piedra(codigo)?.nivel ?? 0));

// [{ tipo, fuerza }] de lo que suelta rayos. Sale de lo que ya viaja por la sala: piezas (`lo`), su mejora (`lq`) y sus piedras (`lg`).
export function rayosEquipo(lo, lq, lg, espacios) {
  const mejoras = Array.isArray(lq) ? lq : [],
    piedras = Array.isArray(lg) ? lg : [],
    rayos = piezasQueCuentan(lo, espacios)
      .map(({ tipo, k }) => ({ tipo, fuerza: fuerzaDePieza((mejoras[k] || [])[2], piedras[k]) }))
      .filter((r) => r.fuerza);
  return rayos.length ? rayos : SIN_RAYOS;
}
// La fuerza con la que se ve el héroe: la de su pieza más alta.
export const fuerzaDelHeroe = (rayos) => rayos.reduce((a, r) => Math.max(a, r.fuerza), 0);

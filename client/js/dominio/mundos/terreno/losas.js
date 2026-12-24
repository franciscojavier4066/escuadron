import { WW } from '../../comun/constantes.js';
import { srng } from '../../comun/util.js';
import { CURM, WH, ZH, ZN } from '../mapa.js';

// Pasos de losas agrietadas (mapas con `losas`): dos franjas por zona que cruzan todo el mapa.
// Una losa se nombra por su número; con él todos saben dónde está y si es frágil.
export const LOSA = { lado: 120, filas: 2 },
  // Lo que cada mapa puede cambiar en mundos.js.
  LOSAS = {
    aguanta: 2, // segundos desde que se pisa hasta que se rompe
    abierta: 8, // segundos que queda el hueco
    fragiles: 0.72, // parte de las losas que se rompe
    hueco: 'agua', // con qué dibujo se ve
    dano: 0.02, // parte de la vida máxima cada medio segundo
    frena: 0.4,
    sierpe: 0, // probabilidad de que asome una Sierpe
  };
const FRANJAS = [0.3, 0.62],
  COLUMNAS = WW / LOSA.lado;

// Arriba de cada franja, en píxeles.
export const franjas = () =>
  CURM.losas ? Array.from({ length: ZN * FRANJAS.length }, (_, i) => WH - Math.floor(i / 2) * ZH - ZH * FRANJAS[i % 2]) : [];
export const cercaDeFranja = (y, m) => franjas().some((f) => y > f - m && y < f + LOSA.lado * LOSA.filas + m);

let FRAGIL = { k: '', a: [] };
export function esFragil(mid, i) {
  if (FRAGIL.k !== mid) {
    const R = srng(mid + 'losa');
    FRAGIL = {
      k: mid,
      a: Array.from({ length: ZN * FRANJAS.length * LOSA.filas * COLUMNAS }, () => R() < CURM.losas.fragiles),
    };
  }
  return !!FRAGIL.a[i];
}
// Centro de una losa.
export function lugarLosa(i) {
  const franja = Math.floor(i / (COLUMNAS * LOSA.filas)),
    resto = i % (COLUMNAS * LOSA.filas);
  return {
    x: ((resto % COLUMNAS) + 0.5) * LOSA.lado,
    y: franjas()[franja] + (Math.floor(resto / COLUMNAS) + 0.5) * LOSA.lado,
  };
}
// Número de la losa en ese punto, o -1.
export function losaEn(x, y) {
  const f = franjas().findIndex((a) => y >= a && y < a + LOSA.lado * LOSA.filas);
  if (f < 0 || x < 0 || x >= WW) return -1;
  return (f * LOSA.filas + Math.floor((y - franjas()[f]) / LOSA.lado)) * COLUMNAS + Math.floor(x / LOSA.lado);
}
// En qué fila de su franja está: 0 la de arriba.
export const filaLosa = (i) => Math.floor(i / COLUMNAS) % LOSA.filas;

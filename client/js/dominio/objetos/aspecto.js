import { clamp } from '../comun/util.js';
import { ITEM } from './catalogo.js';
import { KIND } from './equipo.js';

// Lo que se ve puesto en el héroe. Los anillos y amuletos son muy pequeños para dibujarse.
export const TIPOS_VISIBLES = ['capa', 'botas', 'armadura', 'cinturon', 'guantes', 'casco', 'arma', 'mano'];
export const SIN_EQUIPO = Object.freeze({});

// [{ id, tipo, k }]: las piezas que cuentan, una por tipo, con su lugar `k` en `lo`.
// `espacios`: cuántas caben en esa misión. Lo que llega de otro jugador puede venir mal, así que se revisa.
export function piezasQueCuentan(lo, espacios = 10) {
  const tipos = new Set(),
    piezas = [];
  (Array.isArray(lo) ? lo : []).forEach((id, k) => {
    const tipo = typeof id === 'string' && Object.hasOwn(ITEM, id) ? KIND[id] : null;
    if (!tipo || tipos.has(tipo) || piezas.length >= espacios) return;
    tipos.add(tipo);
    piezas.push({ id, tipo, k });
  });
  return piezas;
}
// { tipo: { id, q } } a partir del equipo puesto (`lo`) y su calidad (`lq`), que son los que ya viajan por la sala.
export function aspectoEquipo(lo, lq, espacios) {
  const puestos = {},
    calidades = Array.isArray(lq) ? lq : [];
  for (const { id, tipo, k } of piezasQueCuentan(lo, espacios))
    puestos[tipo] = { id, q: clamp((calidades[k] || [])[0] | 0, 0, 3) };
  return Object.fromEntries(TIPOS_VISIBLES.filter((t) => puestos[t]).map((t) => [t, puestos[t]]));
}
// Dos equipos con la misma clave se ven igual.
export const claveAspecto = (aspecto) => TIPOS_VISIBLES.map((t) => (aspecto[t] ? aspecto[t].id + aspecto[t].q : '')).join('|');

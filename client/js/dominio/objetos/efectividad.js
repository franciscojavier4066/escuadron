import { clamp } from '../comun/util.js';

// Efectividad de un objeto, de 100 (como nuevo) a 0 (no da nada, pero no se rompe). Pedido de Francisco.
export const EFECTIVIDAD_MAX = 100;
export const EFECTIVIDAD_BAJA = 25; // por debajo se avisa

export const limitarEfectividad = (e) => {
  const n = e == null ? EFECTIVIDAD_MAX : Number(e);
  return Number.isFinite(n) ? clamp(Math.floor(n), 0, EFECTIVIDAD_MAX) : EFECTIVIDAD_MAX;
};
// Parte de sus estadísticas que da el objeto: 1 a 100 %, 0 a 0 %.
export const multiplicador = (e) => limitarEfectividad(e) / EFECTIVIDAD_MAX;
export const conEfectividad = (s, e) => {
  const m = multiplicador(e);
  return m === 1 ? s : Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v * m]));
};
// 'bien', 'baja' (avisa) o 'nula' (el objeto dejó de funcionar).
export const estadoDe = (e) => (e <= 0 ? 'nula' : e < EFECTIVIDAD_BAJA ? 'baja' : 'bien');

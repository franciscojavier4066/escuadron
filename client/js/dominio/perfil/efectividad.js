import { ITEM } from '../objetos/catalogo.js';
import { EFECTIVIDAD_MAX, estadoDe, limitarEfectividad } from '../objetos/efectividad.js';

// Efectividad de los objetos del perfil. `p.dur` solo guarda los gastados: { id: 0 a 99 }; los demás están al 100 %.
// `perdido` son los puntos que cada objeto lleva perdidos en la misión actual ({} fuera de ella).
const PARTE_DEL_PRECIO = 0.2; // reparar de 0 a 100 % cuesta el 20 % de lo que vale el objeto

export const normDur = (dur, items) =>
  Object.fromEntries(
    Object.entries(dur && typeof dur === 'object' ? dur : {})
      .filter(([id]) => ITEM[id] && items[id])
      .map(([id, e]) => [id, limitarEfectividad(e)])
      .filter(([, e]) => e < EFECTIVIDAD_MAX),
  );
// Lo guardado, sin descontar la misión actual. Es lo que se le manda al anfitrión, que descuenta el resto.
export const efectividadGuardada = (p, id) => p.dur?.[id] ?? EFECTIVIDAD_MAX;
export const efectividadDe = (p, id, perdido = {}) => limitarEfectividad(efectividadGuardada(p, id) - (perdido[id] | 0));

export const costoReparar = (p, id, perdido) =>
  Math.ceil((ITEM[id].p * PARTE_DEL_PRECIO * (EFECTIVIDAD_MAX - efectividadDe(p, id, perdido))) / EFECTIVIDAD_MAX);

export function reparar(p, id, perdido = {}) {
  if (!p.items[id]) return { ok: false, costo: 0, falta: 0 };
  const costo = costoReparar(p, id, perdido),
    falta = Math.max(0, costo - p.gold);
  if (!costo || falta) return { ok: false, costo, falta };
  p.gold -= costo;
  p.dur = { ...p.dur };
  // En plena misión lo perdido se sigue restando hasta el final, así que se guarda de más para quedar en 100 %.
  if (perdido[id] > 0) p.dur[id] = EFECTIVIDAD_MAX + (perdido[id] | 0);
  else delete p.dur[id];
  return { ok: true, costo, falta: 0 };
}
// Las piezas puestas que se pueden reparar, de la más gastada a la menos.
export const porReparar = (p, perdido) =>
  p.lo
    .map((id) => ({ id, efectividad: efectividadDe(p, id, perdido), costo: costoReparar(p, id, perdido) }))
    .filter((x) => x.costo)
    .sort((a, b) => a.efectividad - b.efectividad);
// Repara lo puesto hasta donde alcance el oro. `falta` es el oro que costaría lo que quedó sin reparar, menos lo que tienes.
export function repararPuesto(p, perdido) {
  const reparadas = porReparar(p, perdido).filter(({ id }) => reparar(p, id, perdido).ok).length,
    quedan = porReparar(p, perdido);
  return {
    reparadas,
    quedan: quedan.length,
    falta: Math.max(0, quedan.reduce((a, x) => a + x.costo, 0) - p.gold),
  };
}
// Al terminar la misión, pasa al perfil lo que se gastó.
export function cobrarDesgaste(p, perdido) {
  const dur = { ...p.dur };
  for (const id of new Set([...Object.keys(dur), ...Object.keys(perdido)])) dur[id] = efectividadDe(p, id, perdido);
  p.dur = normDur(dur, p.items);
}
// Las piezas puestas que ya avisan (menos de 25 %), de la más gastada a la menos.
export const gastadasPuestas = (p, perdido) => porReparar(p, perdido).filter((x) => estadoDe(x.efectividad) !== 'bien');

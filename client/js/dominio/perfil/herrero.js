import { calidadDe, rollAff } from '../objetos/calidad.js';
import { ITEM, ITEMS } from '../objetos/catalogo.js';
import { smCost, upS } from '../objetos/mejora.js';
import { segunCalidad } from '../objetos/segun-calidad.js';
import { costoReparar, reparar } from './efectividad.js';

const TIPOS = [0, 1, 2, 3];
const nivelDe = (p, id) => (p.up || {})[id] | 0;
// Lo gastado en esta misión: `ru` de lo conseguido en la torre, `bu` de la mochila y `oro` del que se ganó en la misión.
export const sinGastar = (mid = '') => ({ mid, ru: [0, 0, 0, 0], bu: [0, 0, 0, 0], oro: 0 });
// Lo ganado en la misión y que aún no pasa al perfil. Fuera de ella no hay nada.
export const SIN_MISION = { oro: 0, materiales: [0, 0, 0, 0] };
const quedaDeLaMision = (gasto, conseguido, i) => Math.max(0, (conseguido.materiales[i] | 0) - gasto.ru[i]);
export const quedaOroDeLaMision = (gasto, conseguido) => Math.max(0, (conseguido.oro | 0) - gasto.oro);

const enLaMochila = (p, gasto, i) => Math.max(0, Math.min(p.mat[i], (p.bag[i] || 0) - gasto.bu[i]));

// Lo que el herrero puede usar: todo el oro (el guardado y el de la misión) y los materiales de la mochila y de la torre.
export const disponibles = (p, gasto, conseguido) => ({
  oro: p.gold + quedaOroDeLaMision(gasto, conseguido),
  materiales: TIPOS.map((i) => enLaMochila(p, gasto, i) + quedaDeLaMision(gasto, conseguido, i)),
});
// Los que el jugador tiene en su perfil pero no llevó: el herrero no los puede usar.
export const fueraDeLaMochila = (p, gasto) => TIPOS.map((i) => p.mat[i] - enLaMochila(p, gasto, i));

// Cuánto oro y cuánto de cada material falta para pagar (0 si alcanza).
export const faltaParaMejorar = (costo, hay) => ({
  oro: Math.max(0, costo.g - hay.oro),
  materiales: costo.m.map(([i, n]) => [i, Math.max(0, n - hay.materiales[i])]),
});
export function alcanza(costo, hay) {
  const falta = faltaParaMejorar(costo, hay);
  return !falta.oro && falta.materiales.every(([, n]) => !n);
}
// El material que le falta a una mochila `bag` con la que no se podría mejorar ningún objeto; null si sirve para alguno.
// No cuenta el oro ni los fragmentos del abismo: ambos se ganan dentro de la torre.
export function materialQueFalta(p, bag) {
  const pedidos = Object.keys(p.items)
    .map((id) => smCost(nivelDe(p, id) + 1))
    .filter(Boolean)
    .sort((a, b) => a.g - b.g)
    .map((costo) => costo.m[0]);
  if (!pedidos.length || pedidos.some(([i, n]) => bag[i] >= n)) return null;
  return pedidos[0][0];
}

// Lo que da el objeto, al 100 % de efectividad, con dos niveles de mejora: [[estadística, con `de`, con `a`], …].
// Los extras de la calidad se suman igual en los dos: el herrero no los mejora.
export function compararNiveles(p, id, de, a) {
  const it = ITEM[id],
    { q, sd } = calidadDe(p, id),
    base = segunCalidad(it, q).s,
    [antes, despues] = [upS(base, de), upS(base, a)],
    extras = Object.fromEntries(rollAff(ITEMS.indexOf(it), q, sd).x);
  return Object.keys({ ...base, ...extras }).map((k) => {
    const extra = extras[k] || 0;
    return [k, (antes[k] || 0) + extra, (despues[k] || 0) + extra];
  });
}

// Pasa al perfil el oro de la misión que hace falta para pagar `costo` y lo anota, para no entregarlo otra vez al terminar.
// Se usa primero el de la misión: es el que se pierde en parte si no ganan.
function adelantarOro(p, gasto, conseguido, costo) {
  const n = Math.min(costo, quedaOroDeLaMision(gasto, conseguido));
  gasto.oro += n;
  p.gold += n;
}
// Repara con todo el oro disponible. `perdido` es el desgaste de la misión actual. Devuelve lo mismo que `reparar`.
export function repararConHerrero(p, id, perdido, gasto, conseguido) {
  const costo = p.items[id] ? costoReparar(p, id, perdido) : 0,
    falta = Math.max(0, costo - disponibles(p, gasto, conseguido).oro);
  if (!costo || falta) return { ok: false, costo, falta };
  adelantarOro(p, gasto, conseguido, costo);
  return reparar(p, id, perdido);
}

// Cobra y prueba suerte. Si falla, el objeto baja un nivel. Devuelve null si no se puede mejorar.
export function mejorar(p, id, gasto, conseguido, azar = Math.random) {
  const nivel = nivelDe(p, id),
    costo = smCost(nivel + 1);
  if (!costo || !p.items[id] || !alcanza(costo, disponibles(p, gasto, conseguido))) return null;
  adelantarOro(p, gasto, conseguido, costo.g);
  p.gold -= costo.g;
  for (const [i, n] of costo.m) {
    const deLaMision = Math.min(n, quedaDeLaMision(gasto, conseguido, i)),
      deLaMochila = n - deLaMision;
    gasto.ru[i] += deLaMision;
    gasto.bu[i] += deLaMochila;
    p.mat[i] -= deLaMochila;
  }
  const exito = azar() < costo.p,
    nuevo = exito ? nivel + 1 : Math.max(0, nivel - 1);
  p.up = p.up || {};
  if (nuevo) p.up[id] = nuevo;
  else delete p.up[id];
  return { exito, nivel: nuevo };
}

import { calidadDe, rollAff } from '../objetos/calidad.js';
import { ITEM, ITEMS } from '../objetos/catalogo.js';
import { smCost, upS } from '../objetos/mejora.js';
import { segunCalidad } from '../objetos/segun-calidad.js';

const TIPOS = [0, 1, 2, 3];
const nivelDe = (p, id) => (p.up || {})[id] | 0;
// Lo gastado en esta misión: `ru` de lo conseguido en la torre y `bu` de la mochila.
export const sinGastar = (mid = '') => ({ mid, ru: [0, 0, 0, 0], bu: [0, 0, 0, 0] });
const quedaDeLaMision = (gasto, conseguido, i) => Math.max(0, (conseguido[i] | 0) - gasto.ru[i]);

const enLaMochila = (p, gasto, i) => Math.max(0, Math.min(p.mat[i], (p.bag[i] || 0) - gasto.bu[i]));

// Materiales que el herrero puede usar: los de la mochila más los conseguidos en la torre.
export const disponibles = (p, gasto, conseguido) =>
  TIPOS.map((i) => enLaMochila(p, gasto, i) + quedaDeLaMision(gasto, conseguido, i));
// Los que el jugador tiene en su perfil pero no llevó: el herrero no los puede usar.
export const fueraDeLaMochila = (p, gasto) => TIPOS.map((i) => p.mat[i] - enLaMochila(p, gasto, i));

// Cuánto oro y cuánto de cada material falta para pagar (0 si alcanza).
export const faltaParaMejorar = (p, costo, hay) => ({
  oro: Math.max(0, costo.g - p.gold),
  materiales: costo.m.map(([i, n]) => [i, Math.max(0, n - hay[i])]),
});
export function alcanza(p, costo, hay) {
  const falta = faltaParaMejorar(p, costo, hay);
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

// Cobra y prueba suerte. Si falla, el objeto baja un nivel. Devuelve null si no se puede mejorar.
export function mejorar(p, id, gasto, conseguido, azar = Math.random) {
  const nivel = nivelDe(p, id),
    costo = smCost(nivel + 1);
  if (!costo || !p.items[id] || !alcanza(p, costo, disponibles(p, gasto, conseguido))) return null;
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

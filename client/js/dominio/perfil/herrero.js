import { smCost } from '../objetos/mejora.js';

const TIPOS = [0, 1, 2, 3];
// Lo gastado en esta misión: `ru` de lo conseguido en la torre y `bu` de la mochila.
export const sinGastar = (mid = '') => ({ mid, ru: [0, 0, 0, 0], bu: [0, 0, 0, 0] });
const quedaDeLaMision = (gasto, conseguido, i) => Math.max(0, (conseguido[i] | 0) - gasto.ru[i]);

// Materiales que el herrero puede usar: los de la mochila más los conseguidos en la torre.
export const disponibles = (p, gasto, conseguido) =>
  TIPOS.map((i) => Math.max(0, Math.min(p.mat[i], (p.bag[i] || 0) - gasto.bu[i])) + quedaDeLaMision(gasto, conseguido, i));
export const alcanza = (p, costo, hay) => p.gold >= costo.g && costo.m.every(([i, n]) => hay[i] >= n);

// Cobra y prueba suerte. Si falla, el objeto baja un nivel. Devuelve null si no se puede mejorar.
export function mejorar(p, id, gasto, conseguido, azar = Math.random) {
  const nivel = (p.up || {})[id] | 0,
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

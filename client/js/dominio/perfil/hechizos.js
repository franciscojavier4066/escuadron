import { HECHIZO, HECHIZOS, LUGARES, lugarDeHechizo } from '../hechizos/catalogo.js';

// Los dos espacios de hechizos. En el perfil, `hech` = { d, f: hechizo de cada tecla ('' si no hay), abiertos: teclas compradas }.
// D trae Destello gratis y al comprarlo se puede cambiar; F empieza cerrado. El primero que se compra, sea cual sea,
// cuesta COSTO_ESPACIO y el otro, el doble. Los hechizos no se compran.
export const COSTO_ESPACIO = 1500;
const GRATIS = 'destello';

const primeroLibre = (otro) => HECHIZOS.find((h) => h.id !== otro && h.id !== GRATIS).id;

export function normHechizos(v) {
  const g = v && typeof v === 'object' ? v : {},
    abiertos = LUGARES.filter((k) => Array.isArray(g.abiertos) && g.abiertos.includes(k)),
    elegido = (k) => (abiertos.includes(k) && Object.hasOwn(HECHIZO, g[k]) ? g[k] : ''),
    d = elegido('d') || GRATIS;
  let f = elegido('f');
  if (abiertos.includes('f') && (!f || f === d)) f = primeroLibre(d);
  return { d, f, abiertos };
}
// Oro del siguiente espacio; null si ya compró los dos.
export const costoEspacioHechizo = (p) =>
  p.hech.abiertos.length < LUGARES.length ? COSTO_ESPACIO * 2 ** p.hech.abiertos.length : null;

export function abrirEspacioHechizo(p, k) {
  const costo = costoEspacioHechizo(p);
  if (costo == null || !LUGARES.includes(k) || p.hech.abiertos.includes(k) || p.gold < costo) return false;
  p.gold -= costo;
  p.hech = normHechizos({ ...p.hech, abiertos: [...p.hech.abiertos, k] });
  return true;
}
// Pone el hechizo en esa tecla. Si ya iba en la otra, los cambia de lugar; con la otra cerrada no se puede.
export function ponerHechizo(p, k, id) {
  const h = p.hech,
    otra = LUGARES.find((x) => x !== k);
  if (!Object.hasOwn(HECHIZO, id) || !h.abiertos.includes(k) || h[k] === id) return false;
  if (h[otra] === id) {
    if (!h.abiertos.includes(otra)) return false;
    h[otra] = h[k];
  }
  h[k] = id;
  return true;
}
// Lo que viaja al anfitrión: el lugar en HECHIZOS del de D y del de F (-1 si no lleva).
export const hechizosDeMision = (p) => LUGARES.map((k) => lugarDeHechizo(p.hech[k]));

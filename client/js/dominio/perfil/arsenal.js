import { ITEM } from '../objetos/catalogo.js';
import { SLOTMAX, equipLo, slotPrice } from '../objetos/equipo.js';
import { BAGMAX, BAGST } from '../objetos/mejora.js';
import { SOCK } from '../objetos/piedras.js';
import { SETS } from '../objetos/sets.js';

// Lo que el jugador puede hacer con sus objetos. Cada función cambia el perfil `p` solo si se puede
// y devuelve qué pasó, para que la pantalla decida qué decir.
export const COSTO_FORJA = 10;

export function comprarEspacio(p) {
  const precio = slotPrice(p.slots + 1),
    ok = p.slots < SLOTMAX && p.gold >= precio;
  if (ok) {
    p.gold -= precio;
    p.slots++;
  }
  return { ok, precio };
}
export function quitarPieza(p, id) {
  p.lo = p.lo.filter((x) => x !== id);
}
// Pone la pieza o la quita si ya la llevaba. Si había otra del mismo tipo, la cambia (`cambio` es la anterior).
export function alternarPieza(p, id, espacios = p.slots) {
  if (p.lo.includes(id)) {
    quitarPieza(p, id);
    return { ok: true, cambio: null };
  }
  const q = equipLo(p.lo, id);
  if (!q.old && p.lo.length >= espacios) return { ok: false, cambio: null };
  p.lo = q.lo;
  return { ok: true, cambio: q.old || null };
}
export function comprarObjeto(p, id) {
  const it = ITEM[id];
  if (p.items[id]) return { ok: false, yaLoTiene: true };
  if (p.gold < it.p) return { ok: false, yaLoTiene: false };
  p.gold -= it.p;
  p.items[id] = 1;
  return { ok: true, yaLoTiene: false };
}
export function forjarPieza(p, id) {
  const it = ITEM[id];
  if (!it || !it.set || p.items[id]) return { ok: false, faltan: null };
  const { mat, matn } = SETS[it.set];
  if ((p[mat] || 0) < COSTO_FORJA) return { ok: false, faltan: matn };
  p[mat] -= COSTO_FORJA;
  p.items[id] = 1;
  return { ok: true, faltan: null };
}
export function colocarPiedra(p, id, piedra) {
  if (p.sk[id] || !(p.gm[piedra] > 0) || !SOCK[id]) return false;
  p.gm[piedra]--;
  p.sk[id] = piedra;
  return true;
}
export function sacarPiedra(p, id) {
  const k = p.sk[id];
  if (!k) return false;
  p.gm[k] = (p.gm[k] || 0) + 1;
  delete p.sk[id];
  return true;
}
export const espaciosMochila = (bag) => bag.reduce((a, n) => a + Math.ceil(n / BAGST), 0);
export function cargarMochila(p, material, cuanto) {
  const bag = p.bag.slice();
  bag[material] = Math.max(0, Math.min(p.mat[material], bag[material] + cuanto));
  if (espaciosMochila(bag) > BAGMAX) return false;
  p.bag = bag;
  return true;
}

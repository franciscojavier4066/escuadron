import { MATERIALES } from '../mundos/materiales.js';
import { ITEM } from '../objetos/catalogo.js';
import { SLOTMAX, equipLo, slotPrice } from '../objetos/equipo.js';
import { BAGMAX, BAGST } from '../objetos/mejora.js';
import { SOCK } from '../objetos/piedras.js';
import { SETS } from '../objetos/sets.js';

// Lo que el jugador puede hacer con sus objetos. Cada función cambia el perfil `p` solo si se puede
// y devuelve qué pasó, para que la pantalla decida qué decir.
// En la Forja, cada pieza que forjas de un set hace más cara la siguiente de ese mismo set.
export const COSTO_FORJA = { material: 10, oro: 1500, sube: 0.3 };
export const normForjadas = (fj) =>
  Object.fromEntries(Object.keys(SETS).map((set) => [set, Math.max(0, Math.round(+(fj || {})[set] || 0))]));
export const oroForja = (p, set) => Math.round(COSTO_FORJA.oro * (1 + COSTO_FORJA.sube) ** p.fj[set]);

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
// Cuánto material y oro le falta al jugador para forjar una pieza del set (0 y 0 si le alcanza).
export const faltaParaForjar = (p, set) => ({
  material: Math.max(0, COSTO_FORJA.material - (p[SETS[set].mat] || 0)),
  oro: Math.max(0, oroForja(p, set) - p.gold),
});
export function forjarPieza(p, id) {
  const it = ITEM[id];
  if (!it || !it.set || p.items[id]) return { ok: false, falta: null };
  const falta = faltaParaForjar(p, it.set);
  if (falta.material || falta.oro) return { ok: false, falta };
  p[SETS[it.set].mat] -= COSTO_FORJA.material;
  p.gold -= oroForja(p, it.set);
  p.fj[it.set]++;
  p.items[id] = 1;
  return { ok: true, falta: null };
}
// Convierte materiales de Glaciar Eco en 1 piel de hielo. Devuelve si alcanzó.
export function fundirEnPiel(p, i) {
  const M = MATERIALES[i];
  if (!M || !(p[M.clave] >= M.cuesta)) return false;
  p[M.clave] -= M.cuesta;
  p.pie = (p.pie || 0) + 1;
  return true;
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
// Reparte los espacios por turnos, para que ningún material se quede fuera si hay muchos de otro.
export function llenarMochila(p) {
  const bag = p.mat.map(() => 0);
  for (let espacio = 0, i = 0, sinCambio = 0; espacio < BAGMAX && sinCambio < bag.length; i = (i + 1) % bag.length) {
    const cabe = Math.min(BAGST, p.mat[i] - bag[i]);
    if (cabe > 0) {
      bag[i] += cabe;
      espacio++;
      sinCambio = 0;
    } else sinCambio++;
  }
  p.bag = bag;
}

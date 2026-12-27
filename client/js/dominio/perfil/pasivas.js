import { LLEVAR_GRATIS, LLEVAR_MAXIMO, NIVEL_MAXIMO, SVP } from '../partida/pasivas-catalogo.js';

// Pasivas compradas con oro: `pas` guarda el nivel de cada una, `pasl` las que se llevan
// a la misión y `pase` cuántas se pueden llevar.
// Cada función cambia el perfil `p` solo si se puede y devuelve qué pasó.
export const COSTO_PASIVA = [600, 1000, 1600, 2500, 4000]; // oro para llegar a cada nivel, de I a V
const COSTO_ESPACIO = 1500; // el primero que se compra; cada uno siguiente cuesta el doble

const existe = (id) => SVP.some((s) => s.id === id);

export const normPas = (v) =>
  Object.fromEntries(
    SVP.map(({ id }) => [id, Math.min(NIVEL_MAXIMO, Math.floor(+(v && typeof v === 'object' ? v[id] : 0) || 0))]).filter(
      ([, nivel]) => nivel > 0,
    ),
  );
export const normPase = (v) => Math.max(LLEVAR_GRATIS, Math.min(LLEVAR_MAXIMO, Math.floor(+v) || 0));
export const normPasl = (v, pas, espacios) =>
  (Array.isArray(v) ? [...new Set(v)] : []).filter((id) => pas[id]).slice(0, espacios);

// Oro para comprarla o subirla un nivel; null si ya está al máximo.
export const costoPasiva = (p, id) => COSTO_PASIVA[p.pas[id] || 0] ?? null;

// Compra la pasiva o la sube un nivel. La primera vez se lleva sola si queda espacio.
export function mejorarPasiva(p, id) {
  const costo = existe(id) ? costoPasiva(p, id) : null;
  if (costo == null || p.gold < costo) return { ok: false };
  p.gold -= costo;
  p.pas[id] = (p.pas[id] || 0) + 1;
  const seLleva = p.pas[id] === 1 && p.pasl.length < p.pase;
  if (seLleva) p.pasl = [...p.pasl, id];
  return { ok: true, nivel: p.pas[id], seLleva };
}
// Oro del siguiente espacio para llevar pasivas; null si ya los tiene todos.
export const costoEspacioPasiva = (p) => (p.pase < LLEVAR_MAXIMO ? COSTO_ESPACIO * 2 ** (p.pase - LLEVAR_GRATIS) : null);
export function comprarEspacioPasiva(p) {
  const costo = costoEspacioPasiva(p);
  if (costo == null || p.gold < costo) return false;
  p.gold -= costo;
  p.pase++;
  return true;
}
export function alternarPasiva(p, id) {
  if (p.pasl.includes(id)) p.pasl = p.pasl.filter((x) => x !== id);
  else if (!p.pas[id] || p.pasl.length >= p.pase) return false;
  else p.pasl = [...p.pasl, id];
  return true;
}
// Lo que viaja al anfitrión: [[pasiva, nivel]…]
export const pasivasDeMision = (p) => p.pasl.map((id) => [SVP.findIndex((s) => s.id === id), p.pas[id]]);

import { NIVEL_MAXIMO, PASIVAS_LLEVAR, SVP } from '../partida/pasivas-catalogo.js';

// Pasivas compradas con oro: `pas` guarda el nivel de cada una y `pasl` las que se llevan a la misión.
// Cada función cambia el perfil `p` solo si se puede y devuelve qué pasó.
export const COSTO_PASIVA = [600, 1000, 1600, 2500, 4000]; // oro para llegar a cada nivel, de I a V

const existe = (id) => SVP.some((s) => s.id === id);

export const normPas = (v) =>
  Object.fromEntries(
    SVP.map(({ id }) => [id, Math.min(NIVEL_MAXIMO, Math.floor(+(v && typeof v === 'object' ? v[id] : 0) || 0))]).filter(
      ([, nivel]) => nivel > 0,
    ),
  );
export const normPasl = (v, pas) => (Array.isArray(v) ? [...new Set(v)] : []).filter((id) => pas[id]).slice(0, PASIVAS_LLEVAR);

// Oro para comprarla o subirla un nivel; null si ya está al máximo.
export const costoPasiva = (p, id) => COSTO_PASIVA[p.pas[id] || 0] ?? null;

// Compra la pasiva o la sube un nivel. La primera vez se lleva sola si queda espacio.
export function mejorarPasiva(p, id) {
  const costo = existe(id) ? costoPasiva(p, id) : null;
  if (costo == null || p.gold < costo) return { ok: false };
  p.gold -= costo;
  p.pas[id] = (p.pas[id] || 0) + 1;
  const seLleva = p.pas[id] === 1 && p.pasl.length < PASIVAS_LLEVAR;
  if (seLleva) p.pasl = [...p.pasl, id];
  return { ok: true, nivel: p.pas[id], seLleva };
}
export function alternarPasiva(p, id) {
  if (p.pasl.includes(id)) p.pasl = p.pasl.filter((x) => x !== id);
  else if (!p.pas[id] || p.pasl.length >= PASIVAS_LLEVAR) return false;
  else p.pasl = [...p.pasl, id];
  return true;
}
// Lo que viaja al anfitrión: [[pasiva, nivel]…]
export const pasivasDeMision = (p) => p.pasl.map((id) => [SVP.findIndex((s) => s.id === id), p.pas[id]]);

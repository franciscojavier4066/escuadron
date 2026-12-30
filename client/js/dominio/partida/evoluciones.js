import { EVOLUCIONES, OFERTA_EVOLUCION, RECETAS } from './evoluciones-catalogo.js';
import { FUERZA } from './pasivas-catalogo.js';

// Reglas para evolucionar. `P.su` son las recetas que el jugador ya usó (índices de RECETAS).
const usadas = (P) => (P.su || []).map((r) => RECETAS[r]);

export const yaEvoluciono = (P, i) => usadas(P).some((R) => R.a === i || R.b === i);
const nivelDe = (P, R) => FUERZA[P.sv[R.a]] + FUERZA[P.sv[R.b]];
// Fuerza de esa evolución según el nivel de sus dos pasivas; 0 si no la tiene.
export function fuerzaEvolucion(P, id) {
  const R = usadas(P).find((r) => EVOLUCIONES[r.u].id === id);
  return R ? nivelDe(P, R) / 2 : 0;
}
// Recetas que puede usar, una por evolución: la de sus dos pasivas de más nivel. `suelta(i)` dice si la pasiva i no está unida.
// Quien llama revisa antes que todas las pasivas estén al máximo.
export function recetasPosibles(P, suelta) {
  const mejores = new Map(),
    tiene = new Set(usadas(P).map((R) => R.u));
  RECETAS.forEach((R, r) => {
    if (tiene.has(R.u) || !P.sv[R.a] || !P.sv[R.b]) return;
    if (R.e >= 0 ? !P.se.includes(R.e) : !suelta(R.a) || !suelta(R.b)) return;
    const mejor = mejores.get(R.u);
    if (mejor == null || nivelDe(P, R) > nivelDe(P, RECETAS[mejor])) mejores.set(R.u, r);
  });
  return [...mejores.values()].map((r) => r + OFERTA_EVOLUCION);
}
// Junta las dos pasivas. Si ya formaban una combinación, la evolución toma su lugar.
export function evolucionar(P, r) {
  P.su = [...(P.su || []), r];
  P.se = P.se.filter((e) => e !== RECETAS[r].e);
}

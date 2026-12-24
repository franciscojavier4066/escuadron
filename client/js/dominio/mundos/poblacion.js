import { MON } from './monstruos.js';

// Los `n` monstruos de un grupo. `tabla`: qué sale en cada zona o, en una arena, en cada oleada (`mon` del mapa).
// `tope` en MON limita cuántos de ese tipo van juntos.
export function grupoDe(tabla, zona, n) {
  const tipos = tabla[Math.min(tabla.length - 1, zona)],
    van = {};
  return Array.from({ length: n }, () => {
    const caben = tipos.filter((t) => !MON[t].tope || (van[t] || 0) < MON[t].tope),
      t = caben[Math.floor(Math.random() * caben.length)];
    van[t] = (van[t] || 0) + 1;
    return t;
  });
}
// Subjefe de una zona: el mapa tiene uno (`sub`) o una lista, uno por zona.
export const subjefeDe = ({ sub }, zona) => (Array.isArray(sub) ? sub[Math.min(sub.length - 1, zona)] : sub) || 'S';

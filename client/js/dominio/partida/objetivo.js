import { CLS } from '../heroes/heroes.js';
import { MON } from '../mundos/monstruos.js';

// A quién ataca un monstruo. Casi todos van por el héroe más cercano, que suele ser el tanque.
// Uno de cada `CADA` enemigos comunes es cazador: rodea al tanque y va por otro héroe que tenga cerca.
// Provocar manda sobre todo, y los jefes siguen yendo por el más cercano.
export const CAZADORES = { CADA: 3, alcance: 800 };

export const esCazador = (m) => m.id % CAZADORES.CADA === 0 && !MON[m.t].boss && !MON[m.t].guardian;

function masCercano(m, heroes, alcance = Infinity) {
  let T = null,
    cerca = alcance;
  for (const P of heroes) {
    const d = Math.hypot(P.x - m.x, P.y - m.y);
    if (d < cerca) [T, cerca] = [P, d];
  }
  return T;
}
export function objetivoDe(m, live) {
  if (m.taunt > 0 && m.tp && !m.tp.dead && !m.tp.left && !m.tp.bd) return m.tp;
  const visibles = live.filter((P) => !P.bd);
  const presa =
    visibles.length > 1 && esCazador(m)
      ? masCercano(
          m,
          visibles.filter((P) => CLS(P.rl) !== 'tanque'),
          CAZADORES.alcance,
        )
      : null;
  return presa || masCercano(m, visibles);
}

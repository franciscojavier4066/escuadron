import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';

// Daño verdadero a cada héroe dentro del círculo de `m`: `parte` de su vida máxima.
export function herirCerca(m, live, radio, parte) {
  for (const P of live)
    if (Math.hypot(P.x - m.x, P.y - m.y) < radio) dmgPlayer(P, pstats(P).maxhp * parte, 't', 0, 0, 0, { por: m });
}

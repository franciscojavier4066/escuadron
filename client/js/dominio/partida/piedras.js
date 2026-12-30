import { GK, JEFES_CON_PIEDRA, PROB_PIEDRA } from '../objetos/piedras.js';
import { ht } from './estado.js';

// Al caer un jefe con piedras, cada jugador prueba suerte por su cuenta y recibe una al azar.
export function darPiedras(h, m) {
  if (!JEFES_CON_PIEDRA.includes(m.t)) return;
  for (const Q of h.pl) {
    if (Q.left || Math.random() >= PROB_PIEDRA[h.df | 0]) continue;
    const i = Math.floor(Math.random() * GK.length);
    Q.gem = Q.gem || GK.map(() => 0);
    Q.gem[i]++;
    ht(Q.x, Q.y - 84, i, 33);
  }
}

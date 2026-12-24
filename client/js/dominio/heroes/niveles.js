import { MAXLV } from '../comun/constantes.js';
import { maxEn } from './energia.js';
import { pstats } from '../partida/estadisticas.js';
import { ht } from '../partida/estado.js';

export const xpNeed = (l) => 60 + 40 * l + 4 * l * l;
export function giveXp(Q, x) {
  if (Q.lvl >= MAXLV) return;
  Q.xp += x * (Q.rs?.has('sabio') ? 1.12 : 1);
  while (Q.lvl < MAXLV && Q.xp >= xpNeed(Q.lvl)) {
    Q.xp -= xpNeed(Q.lvl);
    const b = pstats(Q).maxhp,
      be = maxEn(Q.rl, Q.lvl);
    Q.lvl++;
    Q.en = (Q.en || 0) + maxEn(Q.rl, Q.lvl) - be;
    if (!Q.dead) Q.hp += pstats(Q).maxhp - b;
    ht(Q.x, Q.y - 40, Q.lvl, 3);
  }
  if (Q.lvl >= MAXLV) Q.xp = 0;
}

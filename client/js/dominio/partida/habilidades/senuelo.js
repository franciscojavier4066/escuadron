import { MON } from '../../mundos/monstruos.js';
import { H } from '../estado.js';
import { ponerZona } from './zonas.js';

// Un doble que atrae a los enemigos comunes. Para ellos es un héroe más, pero nada le hace daño ni efecto:
// invulnerable (inv), inmune al hielo (hset) y con veneno y fuego «ya puestos» para que no salgan avisos.
const doble = (P) => ({
  senuelo: 1,
  rl: P.rl,
  lvl: P.lvl,
  x: P.x,
  y: P.y,
  dead: 0,
  bf: { inv: 99 },
  hset: 10,
  psn: 99,
  ft: 99,
  lo: [],
});
const cae = (m) => {
  const D = MON[m.t];
  return m.hp > 0 && !m.pv && !D.boss && !D.franco && !D.stat && !(m.gd > 0);
};
export function ponerSenuelo(P, k, { dura, radio }, fin) {
  const S = doble(P);
  ponerZona({
    P,
    k,
    x: S.x,
    y: S.y,
    t: dura,
    cada: 0.5,
    tic({ t }) {
      for (const m of H.mons)
        if (cae(m) && Math.hypot(m.x - S.x, m.y - S.y) < radio && !(m.taunt > 0 && m.tp !== S)) {
          m.taunt = Math.min(0.7, t);
          m.tp = S;
        }
    },
    fin(z) {
      S.dead = 1;
      fin?.(z);
    },
  });
}

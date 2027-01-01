import { DIF } from '../mundos/dificultad.js';
import { MATERIALES } from '../mundos/materiales.js';
import { CURM } from '../mundos/mapa.js';
import { WORLDS } from '../mundos/mundos.js';
import { ht } from './estado.js';
import { botinDeMascotas } from './mascotas/botin.js';
import { cofreFinal } from './terreno/arena.js';

const DIFICIL = 1,
  DIABOLICO = 3;
const entre = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));

// Recompensa por vencer al jefe final de un mapa que la define en mundos.js: oro para cada quien y, desde Difícil, su material.
// En Diabólico siempre toca la cantidad más alta de material.
export function botinMapa(h) {
  const M = WORLDS[CURM.w].maps[CURM.m],
    df = h.df | 0;
  botinDeMascotas(h);
  if (!M.oro || CURM.guarida) return;
  for (const P of h.pl) {
    if (P.left) continue;
    const oro = Math.round(entre(M.oro) * DIF[df].gold);
    P.gold += oro;
    ht(P.x, P.y - 40, oro, 5);
    if (!M.mat || df < DIFICIL) continue;
    const [cual, min, max] = M.mat,
      n = df >= DIABOLICO ? max : entre([min, max]);
    P.mtr = P.mtr || MATERIALES.map(() => 0);
    P.mtr[cual] += n;
    ht(P.x, P.y - 80, cual * 100 + n, 51);
  }
  cofreFinal(h);
}

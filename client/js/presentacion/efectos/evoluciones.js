import { EVOLUCIONES, RECETAS } from '../../dominio/partida/evoluciones-catalogo.js';
import { toast } from '../comun/toast.js';
import { FX, idx, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { bolt, pxb } from './crear.js';
import { PAL } from './paletas.js';

const METEOROS = [
  ['#ff7a1a', PAL.fire],
  ['#7dd3fc', PAL.ice],
  ['#fde047', PAL.gold],
];
const onda = (x, y, r, pal, t = 0.5) => FX.push({ k: 'wave', x, y, r, t, m: t, pal });

// Los golpes de las evoluciones. Llegan a todos los jugadores como eventos del anfitrión.
export const GOLPES = {
  sc(x, y, radio) {
    onda(x, y, radio, PAL.ice, 0.7);
    FX.push({ k: 'ring', x, y, r: radio, c: '#a5f3fc', fill: 1, t: 0.5, m: 0.5, pal: PAL.ice });
    pxb(x, y, PAL.ice, 40, radio * 1.8, 0.7, { dr: 3 });
  },
  sn(x, y, radio) {
    onda(x, y, radio, PAL.fire);
    onda(x, y, radio * 0.6, PAL.gold, 0.35);
    pxb(x, y, PAL.fire, 40, radio * 2, 0.6, { dr: 3 });
  },
  sx(x, y, radio, cual) {
    const [c, pal] = METEOROS[cual] || METEOROS[0];
    bolt(x + 180, y - 340, x, y, c, 0.35);
    FX.push({ k: 'ring', x, y, r: radio, c, fill: 1, t: 0.45, m: 0.45, pal });
    pxb(x, y, pal, 28, 300, 0.6, { dr: 2 });
  },
  sh(x, y, radio) {
    onda(x, y, radio, PAL.steel, 0.45);
    pxb(x, y, PAL.steel, 24, radio * 2, 0.45, { dr: 3 });
  },
  sf(x, y, radio) {
    onda(x, y, radio, PAL.gold, 0.45);
    pxb(x, y, PAL.fire, 14, radio * 1.4, 0.5, { dr: 3, up: 30 });
  },
};
// Un jugador acaba de evolucionar dos pasivas.
export function celebrarEvolucion(x, y, quien, receta) {
  const E = EVOLUCIONES[RECETAS[receta]?.u];
  if (!E) return;
  if (quien === idx) {
    toast(`★★ ¡Evolución! ${E.n}`, 3);
    sfx('lvl');
    FX.push({ k: 'flash', c: E.c, t: 0.4, m: 0.4 });
  }
  for (const [r, t] of [
    [150, 0.5],
    [300, 0.8],
    [440, 1.1],
  ])
    FX.push({ k: 'wave', x, y, r, t, m: t, pi: quien, pal: PAL.gold });
  FX.push({ k: 'aura', x, y, r: 50, t: 2, m: 2, pi: quien, pal: PAL.gold });
  setShake(0.35);
}

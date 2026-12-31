import { FX } from '../partida/estado.js';
import { bolt, pxb } from './crear.js';
import { GOLPES } from './evoluciones.js';
import { PAL } from './paletas.js';

// Lo que se ve de las pasivas de área y de supervivencia. Todos los jugadores reciben los mismos eventos del anfitrión.
export function eventoPasiva(k, x, y, a, b) {
  if (GOLPES[k]) GOLPES[k](x, y, a, b);
  else if (k === 'so') {
    FX.push({ k: 'wave', x, y, r: a, t: 0.45, m: 0.45, pal: PAL.arcane });
    pxb(x, y, PAL.arcane, 18, a * 2, 0.4, { dr: 3 });
  } else if (k === 'se') {
    bolt(x + 150, y - 300, x, y, '#fde68a', 0.3);
    FX.push({ k: 'ring', x, y, r: a, c: '#fde68a', fill: 1, t: 0.4, m: 0.4, pal: PAL.gold });
    pxb(x, y, PAL.gold, 24, 260, 0.6, { dr: 2 });
  } else if (k === 'sd') {
    bolt(x, y, a, b - 10, '#ef4444', 0.3);
    pxb(a, b, PAL.blood, 5, 60, 0.5, { dr: 2, up: 30 });
  } else if (k === 'si') {
    FX.push({ k: 'ring', x, y, r: a, c: '#fb7185', fill: 1, t: 0.3, m: 0.3, pal: PAL.blood });
    pxb(x, y, PAL.blood, 10, a * 2, 0.35, { dr: 3 });
  } else if (k === 'sr') bolt(x, y - 8, a, b - 8, '#a78bfa', 0.2);
  else if (k === 'sl') FX.push({ k: 'bubble', x, y, r: 36, t: 0.9, m: 0.9, pi: a, pal: PAL.ice });
}

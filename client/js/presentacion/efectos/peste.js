import { toast } from '../comun/toast.js';
import { FX, L } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

// Lo que avisa el anfitrión en la Cuenca de Peste: 'qb' un brote curó, 'qs' floreció una semilla.
export function eventoPeste(k, x, y) {
  if (L && Math.hypot(L.x - x, L.y - y) > 1400) return;
  if (k === 'qb') FX.push({ k: 'wave', x, y, r: 120, t: 0.45, m: 0.45, pal: PAL.blood });
  else if (k === 'qs') {
    pxb(x, y, PAL.nature, 40, 260, 0.9, { s: 6 });
    FX.push({ k: 'wave', x, y, r: 260, t: 0.8, m: 0.8, pal: PAL.nature });
    toast('La semilla floreció: sale el guardián de la zona', 2.4);
    sfx('lvl');
  }
}

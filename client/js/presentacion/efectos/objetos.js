import { EFECTO } from '../../dominio/objetos/mundos-objetos.js';
import { FX, L, TXT, idx } from '../partida/estado.js';
import { recargarDestello } from '../partida/acciones.js';
import { sfx } from '../sonido/efectos.js';
import { bolt, pxb } from './crear.js';
import { PAL } from './paletas.js';

const letrero = (x, y, s, c) => TXT.push({ x, y, s, c, z: 16, t: 1, m: 1 });

// Lo que se ve de los objetos con efecto propio. Todos los jugadores reciben los mismos eventos del anfitrión.
export function eventoObjeto(k, x, y, a, b) {
  if (k === 'oa') bolt(x, y - 10, a, b, '#fde047', 0.28);
  else if (k === 'op') {
    FX.push({ k: 'ring', x, y, r: a, c: '#c084fc', fill: 1, t: 0.45, m: 0.45, pal: PAL.arcane });
    pxb(x, y, PAL.arcane, 26, a * 2, 0.5, { dr: 3 });
  } else if (k === 'oe') {
    FX.push({ k: 'ring', x, y, r: a, c: '#84cc16', fill: 1, t: 0.7, m: 0.7, pal: PAL.nature });
    pxb(x, y, PAL.nature, 40, a * 1.4, 0.9, { dr: 2, up: 30 });
  } else if (k === 'oy') {
    FX.push({ k: 'bubble', x, y, r: 36, t: EFECTO.yelmot.dura / 2, m: EFECTO.yelmot.dura / 2, pi: a, pal: PAL.gold });
    letrero(x, y - 44, 'Yelmo de Tormenta', '#facc15');
  } else if (k === 'os') pxb(x, y, PAL.arcane, 18, 40, 0.45, { r: a, dr: 1 });
  else if (k === 'oj') {
    FX.push({ k: 'wave', x, y, r: 70, t: 0.35, m: 0.35, pi: a, pal: PAL.arcane });
    if (a === idx && L?.hech.includes('destello')) {
      recargarDestello(EFECTO.mantoe.destello);
      letrero(x, y - 44, 'Destello −' + Math.round(EFECTO.mantoe.destello * 100) + ' %', '#d8b4fe');
      sfx('pick');
    }
  }
}

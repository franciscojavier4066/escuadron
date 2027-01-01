import { BOMBAS, GUSANOS } from '../../dominio/mundos/sorpresas.js';
import { FX, setShake, lejosDelOjo } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

const SE_OYE = 900;
// ns: salen bombas alrededor de un héroe · nb: una explota · ng: brota un gusano.
export function eventoSorpresa(k, x, y) {
  const d = lejosDelOjo(x, y);
  if (d > 1300) return;
  if (k === 'ns') {
    if (d < SE_OYE) sfx('mira');
  } else if (k === 'nb') {
    FX.push({ k: 'wave', x, y, r: BOMBAS.radio, t: 0.3, m: 0.3, pal: PAL.fire });
    pxb(x, y, PAL.fire, 16, 320, 0.45, { s: 8 });
    if (d < SE_OYE) sfx('boom');
    if (d < BOMBAS.radio * 1.5) setShake(0.3);
  } else if (k === 'ng') {
    FX.push({ k: 'wave', x, y, r: GUSANOS.radio, t: 0.25, m: 0.25, pal: PAL.stone });
    pxb(x, y + 14, PAL.stone, 16, 200, 0.55, { s: 8, up: 130, g: 420 });
    if (d < SE_OYE) sfx('gusano');
    if (d < GUSANOS.radio) setShake(0.3);
  }
}

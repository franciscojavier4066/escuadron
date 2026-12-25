import { CURM } from '../../dominio/mundos/mapa.js';
import { toast } from '../comun/toast.js';
import { rnd } from '../../dominio/comun/util.js';
import { L } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { bolt, pxb } from './crear.js';
import { PAL } from './paletas.js';

// Lo que avisa el anfitrión en la Cumbre de Tormenta: 'td' empieza una descarga, 'tc' la roca se llevó (o dio) el rayo.
export function eventoTormenta(k, x, y) {
  if (k === 'td') {
    toast(CURM.rayos.centro ? '⚡ ¡Rayos en el centro! Ve a la orilla' : '⚡ ¡Descarga! Pégate a una roca para cubrirte', 2.4);
    sfx('caida');
  } else if (k === 'tc') {
    if (L && Math.hypot(L.x - x, L.y - y) > 1200) return;
    bolt(x + rnd(-20, 20), y - 240, x, y - 20, '#7dd3fc', 0.25);
    pxb(x, y, PAL.gold, 8, 150, 0.4, { s: 4 });
  }
}

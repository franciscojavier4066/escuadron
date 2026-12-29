import { PLANTA_ENERGIA } from '../../dominio/mundos/plantas-energia.js';
import { leerJugador } from '../../dominio/partida/leer-resumen.js';
import { toast } from '../comun/toast.js';
import { FX, G, TXT, idx } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';
import { pxb } from './crear.js';
import { PAL } from './paletas.js';

const porciento = (v) => Math.round(v * 100) + ' %';
// Alguien tomó una planta de energía. Cada quien ve lo que recibió. `quien`: su lugar en la partida.
export function eventoPlantaEnergia(x, y, quien) {
  FX.push({ k: 'wave', x, y, r: 200, t: 0.6, m: 0.6, pal: PAL.ice });
  pxb(x, y, PAL.ice, 28, 220, 0.8, { dr: 2, up: 40 });
  TXT.push({ x, y: y - 50, s: '⚡ Energía', c: PLANTA_ENERGIA.col, z: 20, t: 1.4, m: 1.4 });
  const yo = G.pl[idx] && leerJugador(G.pl[idx]);
  if (!yo || yo.caido || (G.pvt && quien !== idx)) return;
  sfx('pick');
  toast(
    yo.energiaMax > 0 ? `⚡ +${porciento(PLANTA_ENERGIA.energia)} de energía` : `⚡ +${porciento(PLANTA_ENERGIA.vida)} de vida`,
    1.8,
  );
}

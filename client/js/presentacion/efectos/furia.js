import { toast } from '../comun/toast.js';
import { FURIA, TIEMPO_AGOTANDOSE } from '../hud/registro/textos.js';
import { anotar } from '../hud/registro/vista.js';
import { FX, setShake } from '../partida/estado.js';
import { sfx } from '../sonido/efectos.js';

// Avisos del reloj de la misión: queda poco, empieza la furia final y llegan más subjefes.
export function eventoFuria(k, a) {
  if (k === 'fa') {
    toast('⏱ ¡Queda 1 minuto! Vence al jefe antes de la furia final', 3.5);
    sfx('no');
    anotar(TIEMPO_AGOTANDOSE);
  } else if (k === 'ff') {
    toast('⏱ ¡Se acabó el tiempo! Empieza la furia final', 3);
    sfx('caida');
    setShake(0.8);
    FX.push({ k: 'flash', c: '#ff1f3d', t: 0.8, m: 0.8 });
    anotar(FURIA);
  } else if (k === 'fs') {
    toast(a > 1 ? `¡Llegan ${a} subjefes más!` : '¡Llega otro subjefe!', 1.6);
    sfx('hit');
    setShake(0.3);
  }
}

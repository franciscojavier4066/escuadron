import { alternarAtaques } from './ataques.js';
import { llamarAyudantes } from './jefes.js';
import { MON } from '../mundos/monstruos.js';
import { ht } from './estado.js';
import { PESTE } from './peste/jefes.js';
import { TORMENTA } from './tormenta/jefes.js';
import { VACIO } from './vacio/jefes.js';
import { CARMESI } from './carmesi/jefes.js';
import { MAYORES } from './guaridas/jefes.js';

// Subjefes y jefes finales de los mundos nuevos y jefes mayores de las guaridas, por su clave en MON.
const JEFES = { ...PESTE, ...TORMENTA, ...VACIO, ...CARMESI, ...MAYORES };
export const esJefeDeMundo = (m) => !!JEFES[m.t];

export function ataquesJefe(h, m, T, live, dt) {
  const J = JEFES[m.t],
    antes = m.ph2;
  J.siempre?.(h, m, live, dt);
  alternarAtaques(h, m, T, live, dt, J);
  if (MON[m.t].llama) llamarAyudantes(h, m, dt);
  if (!antes && m.ph2) {
    m.sp *= 1.15;
    ht(m.x, m.y - m.r - 60, 0, 25);
  }
}
export const alMorirJefe = (h, m) => JEFES[m.t]?.alMorir?.(h, m);

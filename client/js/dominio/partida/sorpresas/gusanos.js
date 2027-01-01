import { rnd } from '../../comun/util.js';
import { GUSANOS } from '../../mundos/sorpresas.js';
import { ponerCerca } from '../enjambre.js';
import { svEvt } from '../pasivas.js';
import { herirCerca } from './herir.js';

// Bajo tierra no existe como monstruo: por eso nadie lo ve venir. Al salir golpea a quien esté encima.
function brota(h, P, distancia, live) {
  ponerCerca(h, GUSANOS.t, P, rnd(0, 6.283), distancia);
  const m = h.mons[h.mons.length - 1];
  Object.assign(m, { px: m.x, py: m.y, fijo: 1, arriba: GUSANOS.dura, muerde: GUSANOS.muerde });
  svEvt('ng', m.x, m.y);
  herirCerca(m, live, GUSANOS.radio, GUSANOS.golpe[h.df | 0]);
}
// Uno justo debajo del héroe y otros a su lado, hasta `caben`.
export function brotanGusanos(h, P, n, caben, live) {
  for (let i = 0; i < Math.min(n, caben); i++) brota(h, P, i ? rnd(...GUSANOS.lejos) : 0, live);
}
// Afuera no camina: muerde a quien se quede en su círculo y, al rato, se vuelve a hundir. Aturdido no muerde.
export function turnoGusano(h, m, live, dt) {
  m.arriba -= dt;
  if (m.arriba <= 0) {
    m.hp = 0;
    return;
  }
  if (m.stun > 0) return;
  m.muerde -= dt;
  if (m.muerde > 0) return;
  m.muerde += GUSANOS.muerde;
  herirCerca(m, live, GUSANOS.radio, GUSANOS.mordida[h.df | 0]);
}

import { CURM } from '../../mundos/mapa.js';
import { inRiver, safeY } from '../../mundos/rios.js';
import { LOSA, filaLosa, losaEn, lugarLosa } from '../../mundos/terreno/losas.js';
import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { frenar } from '../estados-alterados.js';

// Agua helada: los ríos del Santuario y el hueco de una losa rota funcionan igual.
const RIO = { dano: 0.02, frena: 0.4 }, // parte de la vida máxima cada medio segundo
  CADA = 0.5;
const losaRota = (h, x, y) => h.ls?.get(losaEn(x, y))?.rota;
export const enAgua = (h, x, y) => inRiver(x, y) || !!losaRota(h, x, y);

export function pasoAgua(h, P, dt) {
  // El set de Hielo protege del agua, no del vacío.
  const inmune = P.hset >= 10 && CURM.losas?.hueco !== 'vacio',
    mojado = !P.dead && !P.left && !P.bd && !P.j && !inmune && enAgua(h, P.x, P.y);
  if (!mojado) {
    P.rvt = 0;
    return;
  }
  const { dano, frena } = losaRota(h, P.x, P.y) ? CURM.losas : RIO;
  frenar(P, frena);
  P.rvt = (P.rvt || 0) - dt;
  if (P.rvt <= 0) {
    P.rvt = CADA;
    dmgPlayer(P, pstats(P).maxhp * dano, 't', 0);
  }
}
// El círculo para revivir nunca queda dentro del agua.
export function orilla(h, x, y) {
  if (inRiver(x, y)) return safeY(x, y);
  if (!losaRota(h, x, y)) return y;
  const c = lugarLosa(losaEn(x, y)),
    fila = filaLosa(losaEn(x, y));
  return c.y + (fila ? 1 : -1) * (LOSA.lado / 2 + 24);
}

import { CURM } from '../../mundos/mapa.js';
import { pararrayos, pulsoEn } from '../../mundos/terreno/pararrayos.js';
import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { descargar } from '../estados-alterados.js';

// Cada torre hiere y quita energía a quien esté en su círculo cuando suelta el pulso.
export function pasoPararrayos(h, live, dt) {
  if (!CURM.pararrayos) return;
  const { radio, dano, descarga } = CURM.pararrayos;
  for (const torre of pararrayos(h.mid)) {
    if (pulsoEn(torre, h.t).n === pulsoEn(torre, h.t - dt).n) continue;
    for (const P of live) {
      if (P.dead || P.j || P.bd || P.bf.inv > 0 || Math.hypot(P.x - torre.x, P.y - torre.y) > radio) continue;
      dmgPlayer(P, pstats(P).maxhp * dano, 't', 0);
      descargar(P, descarga);
    }
  }
}

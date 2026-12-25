import { CURM } from '../../mundos/mapa.js';
import { tocaRoca } from '../../mundos/obstaculos.js';
import { vientoEn } from '../../mundos/terreno/viento.js';
import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { descargar } from '../estados-alterados.js';
import { svEvt } from '../pasivas.js';

// Viento eléctrico: mientras sopla, las rocas están cargadas y dan una descarga a quien las toca.
const TOCA = 26,
  ENTRE_DESCARGAS = 0.9,
  DANO = 0.05,
  ENERGIA = 0.12;

export function pasoCanon(h, live, dt) {
  if (!CURM.viento?.electrico || h.ex) return;
  const activa = vientoEn(h.mid, h.t).activa;
  for (const P of live) {
    P.chispa = (P.chispa || 0) - dt;
    if (!activa || P.chispa > 0 || P.dead || P.j || P.bd || P.bf.inv > 0 || !tocaRoca(P.x, P.y, TOCA, h.mid)) continue;
    P.chispa = ENTRE_DESCARGAS;
    dmgPlayer(P, pstats(P).maxhp * DANO, 't', 0);
    descargar(P, ENERGIA);
    svEvt('tc', P.x, P.y, 0, 0);
  }
}

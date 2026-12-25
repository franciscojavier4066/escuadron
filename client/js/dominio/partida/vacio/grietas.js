import { CURM } from '../../mundos/mapa.js';
import { enGrieta } from '../../mundos/terreno/grietas.js';
import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { romperEscudos } from '../estados-alterados.js';
import { svEvt } from '../pasivas.js';

const ENTRE_CORTES = 1.2;

// Pisar una grieta deja sin escudo y hiere. Saltando con el destello no pasa nada.
export function pasoGrietas(h, live, dt) {
  if (!CURM.grietas) return;
  for (const P of live) {
    P.corte = (P.corte || 0) - dt;
    if (P.corte > 0 || P.dead || P.j || P.bd || P.bf.inv > 0 || !enGrieta(h.mid, P.x, P.y)) continue;
    P.corte = ENTRE_CORTES;
    romperEscudos(P);
    dmgPlayer(P, pstats(P).maxhp * CURM.grietas.dano, 't', 0);
    svEvt('vg', P.x, P.y, h.pl.indexOf(P), 0);
  }
}

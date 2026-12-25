import { WW } from '../../comun/constantes.js';
import { clamp, rnd } from '../../comun/util.js';
import { CURM, WH } from '../../mundos/mapa.js';
import { centroArena } from '../../mundos/terreno/arena.js';
import { aCubierto, descargaEn } from '../../mundos/terreno/rayos.js';
import { svEvt } from '../pasivas.js';

const AVISO = 1.15,
  LEJOS_DEL_CENTRO = 330;

// Un rayo avisado en el suelo: hiere y quita algo de energía.
export function rayo(h, x, y) {
  const { radio, dano } = CURM.rayos;
  h.aw.push({ x, y, r: radio, t: AVISO, m: AVISO, pct: dano, desc: 0.1, rayo: 1 });
}
function alCentro(h, n) {
  const c = centroArena();
  for (let k = 0; k < n; k++) {
    const a = rnd(0, 6.283),
      d = Math.sqrt(Math.random()) * LEJOS_DEL_CENTRO;
    rayo(h, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d);
  }
}
function sobreHeroes(h, live) {
  for (const P of live) {
    if (P.dead || P.bd) continue;
    if (aCubierto(h.mid, P.x, P.y)) svEvt('tc', P.x, P.y, 0, 0);
    else rayo(h, clamp(P.x + rnd(-35, 35), 30, WW - 30), clamp(P.y + rnd(-35, 35), 30, WH - 30));
  }
}
export function pasoRayos(h, live, dt) {
  const D = descargaEn(h.t);
  if (!D?.activa || h.ex || h.cam?.fase === 'descansa') return;
  if (h.ryn !== D.n) {
    h.ryn = D.n;
    h.ryt = CURM.rayos.centro ? 0.3 : 1.2;
    svEvt('td', 0, 0, 0, 0);
  }
  h.ryt -= dt;
  if (h.ryt > 0) return;
  h.ryt = CURM.rayos.ritmo;
  if (CURM.rayos.centro) alCentro(h, CURM.rayos.centro);
  else sobreHeroes(h, live);
}

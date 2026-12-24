import { CURM } from '../../mundos/mapa.js';
import { NUBE_RADIO, nubesEn } from '../../mundos/terreno/nubes.js';
import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { setDOTF } from '../estado.js';
import { frenar } from '../estados-alterados.js';

// Nubes de esporas: dentro se ve menos, se camina lento y se pierde vida poco a poco.
export function pasoNubes(h, live, dt) {
  if (!CURM.nubes) return;
  h.nbt = (h.nbt || 0) - dt;
  if (h.nbt > 0) return;
  h.nbt = 0.5;
  const nubes = nubesEn(h.mid, h.t);
  setDOTF(1);
  try {
    for (const P of live) {
      if (P.dead || P.j || P.bd || !nubes.some((n) => Math.hypot(n.x - P.x, n.y - P.y) < NUBE_RADIO)) continue;
      frenar(P, 0.7);
      dmgPlayer(P, pstats(P).maxhp * CURM.nubes.quita * 0.5, 't', 0, 19);
    }
  } finally {
    setDOTF(0);
  }
}

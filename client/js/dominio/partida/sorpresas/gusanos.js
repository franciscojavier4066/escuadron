import { rnd } from '../../comun/util.js';
import { GUSANOS } from '../../mundos/sorpresas.js';
import { ponerCerca } from '../enjambre.js';
import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { setDOTF } from '../estado.js';
import { frenar } from '../estados-alterados.js';
import { danoConPacto } from '../pacto.js';
import { svEvt } from '../pasivas.js';
import { herirCerca } from './herir.js';

// Bajo tierra no existe como monstruo: por eso nadie lo ve venir. Al salir golpea a quien esté encima.
function brota(h, P, distancia, live) {
  ponerCerca(h, GUSANOS.t, P, rnd(0, 6.283), distancia);
  const m = h.mons[h.mons.length - 1];
  Object.assign(m, { px: m.x, py: m.y, fijo: 1, arriba: GUSANOS.dura });
  svEvt('ng', m.x, m.y);
  herirCerca(m, live, GUSANOS.radio, GUSANOS.golpe[h.df | 0]);
}
// Uno justo debajo del héroe y otros a su lado, hasta `caben`.
export function brotanGusanos(h, P, n, caben, live) {
  for (let i = 0; i < Math.min(n, caben); i++) brota(h, P, i ? rnd(...GUSANOS.lejos) : 0, live);
}
// Frena y quita vida sin parar a quien está en su círculo. Es daño continuo, como el de las zonas de vacío, pero cuenta el
// Pacto. El turno es de cada héroe (`gus`): entrar duele en el acto y dos gusanos encimados no cobran doble.
function morder(h, m, live) {
  for (const P of live) {
    if (P.dead || P.j || P.bd || P.gus > h.t || Math.hypot(P.x - m.x, P.y - m.y) >= GUSANOS.radio) continue;
    P.gus = h.t + GUSANOS.muerde - 0.001;
    frenar(P, GUSANOS.frena);
    setDOTF(1);
    try {
      dmgPlayer(P, pstats(P).maxhp * GUSANOS.porSegundo[h.df | 0] * GUSANOS.muerde * danoConPacto(h), 't', 0);
    } finally {
      setDOTF(0);
    }
  }
}
// Afuera no camina y, al rato, se vuelve a hundir. Aturdido no muerde ni frena.
export function turnoGusano(h, m, live, dt) {
  m.arriba -= dt;
  if (m.arriba <= 0) m.hp = 0;
  else if (!(m.stun > 0)) morder(h, m, live);
}

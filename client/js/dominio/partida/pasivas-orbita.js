import { dmgMon } from './dano.js';
import { burnM } from './estados-alterados.js';

// Lo que gira alrededor del héroe (cuchillas y llamas) y golpea a cada enemigo como mucho cada medio segundo.
export function orbitar(P, { h, S, cercanos }, { cuantas, radio, giro, dano, quema = 0 }) {
  P.oh = P.oh || {};
  for (let k = 0; k < cuantas; k++) {
    const a = h.t * giro + (k * 6.283) / cuantas,
      x = P.x + Math.cos(a) * radio,
      y = P.y + Math.sin(a) * radio;
    for (const m of cercanos) {
      if (Math.hypot(m.x - x, m.y - y) > 22 + m.r || h.t - (P.oh[m.id] ?? -9) < 0.5) continue;
      P.oh[m.id] = h.t;
      if (quema) burnM(m, P, quema);
      dmgMon(m, dano, P, S);
    }
  }
}

import { G } from './estado.js';

// El reloj de la partida llega del anfitrión a saltos (`G.ht2`). Aquí corre parejo y solo se corrige si se separa.
let reloj = { mid: null, t: 0, visto: 0 };
export function horaPareja(t) {
  if (reloj.mid !== G.mid || Math.abs(reloj.t + (t - reloj.visto) - G.ht2) > 0.5) reloj = { mid: G.mid, t: G.ht2, visto: t };
  return reloj.t + (t - reloj.visto);
}

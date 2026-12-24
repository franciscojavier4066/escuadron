import { endHost, enterCata } from './crear.js';
import { ht } from './estado.js';

// Nave de extracción (y portal a la Catacumba) tras vencer al jefe final. Devuelve true si la misión cambió o terminó.
export function pasoNave(h, dt) {
  if (h.ex) {
    const e = h.ex;
    e.t += dt;
    if (e.t > 2 && !e.go) {
      for (const P of h.pl)
        if (!P.dead && !P.left && !P.bd && Math.hypot(P.x - e.x, P.y - (e.y + 130)) < 120) {
          P.bd = 1;
          ht(P.x, P.y - 30, 0, 26);
        }
      const al = h.pl.filter((P) => !P.dead && !P.left);
      if (h.pt && !e.go) {
        const pin = al.filter((P) => !P.bd && Math.hypot(P.x - h.pt.x, P.y - h.pt.y) < 110);
        if (al.length && pin.length === al.length) {
          enterCata(h);
          return true;
        }
      }
      if (al.every((P) => P.bd) || e.t > (h.pt ? 34 : h.sm ? 180 : 24)) e.go = e.t;
    }
    if (e.go && e.t - e.go > 1.8) {
      endHost(1);
      return true;
    }
    for (const P of h.pl)
      if (P.bd) {
        P.x = e.x;
        P.y = e.y;
      }
  }
  return false;
}

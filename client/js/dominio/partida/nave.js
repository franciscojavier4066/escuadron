import { ATERRIZA, abordar, limiteDeNave } from './abordar.js';
import { endHost, enterCata } from './crear.js';

// Nave de extracción (y portal a la Catacumba) tras vencer al jefe final. Devuelve true si la misión cambió o terminó.
export function pasoNave(h, dt) {
  if (h.ex) {
    const e = h.ex;
    e.t += dt;
    if (e.t > ATERRIZA && !e.go) {
      if (!h.sm) for (const P of h.pl) abordar(h, P); // con herrero, cada quien lo confirma (acciones.js)
      const al = h.pl.filter((P) => !P.dead && !P.left);
      if (h.pt && !e.go) {
        const pin = al.filter((P) => !P.bd && Math.hypot(P.x - h.pt.x, P.y - h.pt.y) < 110);
        if (al.length && pin.length === al.length) {
          enterCata(h);
          return true;
        }
      }
      const limite = limiteDeNave({ herrero: h.sm, portal: h.pt, jugadores: h.pl.filter((P) => !P.left).length });
      if (al.every((P) => P.bd) || e.t > limite) e.go = e.t;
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

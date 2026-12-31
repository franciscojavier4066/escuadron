import { MEJORA, UPK } from '../objetos/cofres.js';
import { bagGive } from './botin.js';
import { ht } from './estado.js';
import { oroConPacto } from './pacto.js';
import { IMAN_ORO } from './pasivas-catalogo.js';
import { svI, svOffer, svR } from './pasivas.js';

// Recoger lo que hay en el suelo: oro, mejoras, objetos con dueño y pasivas del ?.
export function pasoBotin(h, live, dt) {
  for (const d of h.dr) {
    d.life -= dt;
    if (d.t === 'i' && d.life <= 0) bagGive(h, d);
    if (d.t === '?' && d.life <= 0) {
      const Q = h.pl[d.o];
      if (Q) Q.svd = Math.max(0, (Q.svd | 0) - 1);
    }
    for (const P of live) {
      if (d.life > 0 && Math.hypot(P.x - d.x, P.y - d.y) < svR(P)) {
        const ow = d.t === 'i' || d.t === '?' ? h.pl[d.o] : null;
        if (ow && ow !== P && !ow.left) continue;
        d.life = 0;
        if (d.t === 'i') {
          d.o = h.pl.indexOf(P);
          bagGive(h, d);
          continue;
        }
        if (d.t === '?') {
          svI(P);
          if (ow === P) P.svd = Math.max(0, (P.svd | 0) - 1);
          if (P.so) P.sq++;
          else svOffer(P);
          continue;
        }
        if (d.t === 'g') {
          const g = Math.round(d.v * (P.rs?.has('oro') ? 1.15 : 1) * (1 + IMAN_ORO * ((P.sv || {})[6] | 0)) * oroConPacto(h));
          P.gold += g;
          ht(P.x, P.y - 30, g, 5);
        } else {
          P.up[d.t]++;
          if (d.t === 'h') P.hp += MEJORA.h;
          if (d.t === 's') P.sh += MEJORA.s;
          ht(P.x, P.y - 30, UPK.indexOf(d.t), 6);
        }
      }
    }
  }
  h.dr = h.dr.filter((d) => d.life > 0);
}

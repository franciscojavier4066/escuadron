import { CURM } from '../../mundos/mapa.js';
import { esFragil, losaEn, lugarLosa } from '../../mundos/terreno/losas.js';
import { svEvt } from '../pasivas.js';
import { ponerSierpe } from '../glaciar/sierpes.js';

// Losas pisadas: primero crujen, luego quedan abiertas y al final se vuelven a cerrar.
export function pasoLosas(h, live, dt) {
  if (!CURM.losas) return;
  h.ls = h.ls || new Map();
  for (const P of live) {
    if (P.j || P.bd) continue;
    const i = losaEn(P.x, P.y);
    if (i >= 0 && !h.ls.has(i) && esFragil(h.mid, i)) h.ls.set(i, { rota: 0, t: CURM.losas.aguanta });
  }
  for (const [i, l] of h.ls) {
    l.t -= dt;
    if (l.t > 0) continue;
    if (l.rota) {
      h.ls.delete(i);
      continue;
    }
    l.rota = 1;
    l.t = CURM.losas.abierta;
    const { x, y } = lugarLosa(i);
    svEvt('xl', x, y, 0, 0);
    if (Math.random() < CURM.losas.sierpe) ponerSierpe(h, x, y, CURM.losas.abierta - 0.5);
  }
}
// Lo que ve la pantalla: [número, 1 si está rota, décimas que le quedan]
export const infoLosas = (h) => [...(h.ls || [])].slice(-40).map(([i, l]) => [i, l.rota, Math.round(l.t * 10)]);

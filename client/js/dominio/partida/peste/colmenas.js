import { CURM } from '../../mundos/mapa.js';
import { centroArena } from '../../mundos/terreno/arena.js';
import { llamarEn, ponerFijo } from '../terreno/estructuras.js';

// Colmenas de una arena: salen con cada oleada y sueltan zumbadores hasta que las rompen.
// Cuentan como parte de la oleada: no termina mientras quede una en pie.
export const COLMENA = { cada: 6, salen: 2, tope: 14, radio: 430 };

function ponerColmenas(h, n) {
  const c = centroArena();
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.283 + h.cam.ola,
      m = ponerFijo(h, 'Pc', c.x + Math.cos(a) * COLMENA.radio, c.y + Math.sin(a) * COLMENA.radio);
    if (m) Object.assign(m, { suelta: 2 + k, ola: 1 });
  }
}
export function pasoColmenas(h, live, dt) {
  if (!CURM.colmenas || !h.cam) return;
  if (h.cam.fase === 'pelea' && h.colmenaOla !== h.cam.ola) {
    h.colmenaOla = h.cam.ola;
    ponerColmenas(h, CURM.colmenas[h.cam.ola - 1]);
  }
  for (const c of h.mons.filter((m) => m.t === 'Pc' && m.hp > 0)) {
    c.suelta -= dt;
    if (c.suelta > 0) continue;
    c.suelta = COLMENA.cada;
    if (h.mons.filter((m) => m.t === 'z' && m.hp > 0).length < COLMENA.tope) llamarEn(h, 'z', COLMENA.salen, c.x, c.y, 60);
  }
}

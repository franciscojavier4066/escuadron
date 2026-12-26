import { WW } from '../comun/constantes.js';
import { clamp } from '../comun/util.js';
import { WH, gateY, pushOut } from '../mundos/mapa.js';
import { ENJAMBRE, MON } from '../mundos/monstruos.js';
import { spawnMon } from './grupos.js';
import { vuela } from './saltos.js';

// Lo que comparten los monstruos que salen sin parar: el asedio de la Torre (asedio.js) y las hordas (hordas.js).
export const esEnjambre = (m) => !!MON[m.t].enjambre;
// Los monstruos sin contar el enjambre: así no le quita lugar a los retos del mapa ni a los jefes.
export const sinEnjambre = (h) => h.mons.filter((m) => !esEnjambre(m));
export const cuantosEnjambre = (h) => h.mons.length - sinEnjambre(h).length;

// Lo deja a `d` de ese punto, dentro del mapa, de este lado del paso y fuera de las rocas.
export function ubicar(h, m, x, y, a, d) {
  m.x = clamp(x + Math.cos(a) * d, 40, WW - 40);
  m.y = clamp(y + Math.sin(a) * d, Math.max(40, gateY(h.gz) + 40), WH - 40);
  if (!vuela(m)) pushOut(m, m.r, h.mid);
}
export function ponerCerca(h, t, P, a, d) {
  spawnMon(t);
  ubicar(h, h.mons[h.mons.length - 1], P.x, P.y, a, d);
}

// Viajan aparte y apretados, cuatro números por monstruo (id, x, y, estado), para que quepan todos en cada mensaje.
// En el estado van juntos la vida (0-100), si está aturdido (128), si va lento (256) y su tipo (de 512 en 512).
// Van del más cercano a los héroes al más lejano: si no caben todos, se recortan los de atrás.
const lejania = (h, m) => Math.min(...h.pl.filter((P) => !P.left).map((P) => Math.hypot(P.x - m.x, P.y - m.y)));
export const infoEnjambre = (h) =>
  h.mons
    .filter(esEnjambre)
    .map((m) => [lejania(h, m), m])
    .sort((a, b) => a[0] - b[0])
    .map(([, m]) => m)
    .flatMap((m) => [
      m.id,
      Math.round(m.x),
      Math.round(m.y),
      Math.max(1, Math.ceil((m.hp / m.mh) * 100)) + (m.stun > 0 ? 128 : 0) + (m.slow > 0 ? 256 : 0) + 512 * ENJAMBRE.indexOf(m.t),
    ]);

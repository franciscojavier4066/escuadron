import { WW } from '../../comun/constantes.js';
import { clamp } from '../../comun/util.js';
import { WH } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';
import { alcanzable, tocaRoca } from '../../mundos/obstaculos.js';
import { sinEnjambre } from '../enjambre.js';
import { dejarFijo, spawnMon } from '../grupos.js';

const TOPE = 40; // con tantos monstruos en pie ya no se llama a más

// Pone algo que no se mueve (brote, colmena) en el lugar libre más cercano a (x, y).
export function ponerFijo(h, t, x, y) {
  const r = MON[t].r;
  let lugar = null;
  for (let d = 0; d <= 320 && !lugar; d += 40)
    for (let k = 0; k < (d ? 12 : 1) && !lugar; k++) {
      const a = clamp(x + Math.cos((k / 12) * 6.283) * d, 60, WW - 60),
        b = clamp(y + Math.sin((k / 12) * 6.283) * d, 60, WH - 60);
      if (!tocaRoca(a, b, r + 10, h.mid) && alcanzable(a, b, h.mid)) lugar = { x: a, y: b };
    }
  return lugar && dejarFijo(h, t, lugar.x, lugar.y);
}
// Llama a `n` monstruos alrededor de un punto.
export function llamarEn(h, t, n, x, y, radio) {
  for (let k = 0; k < n && sinEnjambre(h).length < TOPE; k++) {
    spawnMon(t);
    const m = h.mons[h.mons.length - 1],
      a = (k / n) * 6.283 + h.t;
    m.x = clamp(x + Math.cos(a) * radio, 40, WW - 40);
    m.y = clamp(y + Math.sin(a) * radio, 40, WH - 40);
  }
}

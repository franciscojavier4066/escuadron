import { WW } from '../../comun/constantes.js';
import { clamp, rnd } from '../../comun/util.js';
import { WH, ZH } from '../../mundos/mapa.js';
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
// Reparte `n` cosas fijas por la zona `z`, separadas entre sí. Van al inicio de la lista: la red solo manda los primeros
// monstruos y estas siempre deben verse.
export function repartirFijos(h, t, z, n, separadas) {
  const puestas = [];
  for (let k = 0; k < 200 && puestas.length < n; k++) {
    const x = rnd(280, WW - 280),
      y = rnd(WH - (z + 1) * ZH + 300, WH - z * ZH - (z ? 240 : 560));
    // Con pocos intentos por delante se aceptan más juntas: nunca debe faltar una.
    if (puestas.some((p) => Math.hypot(p.x - x, p.y - y) < separadas * (1 - k / 200))) continue;
    const m = ponerFijo(h, t, x, y);
    if (m) puestas.push(m);
  }
  h.mons = [...puestas, ...h.mons.filter((m) => !puestas.includes(m))];
  return puestas;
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

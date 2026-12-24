import { WW } from '../../comun/constantes.js';
import { rnd } from '../../comun/util.js';
import { rivY, rivers } from '../../mundos/rios.js';
import { dejarFijo } from '../grupos.js';

// Dónde viven las Sierpes: una en cada río del Santuario y, a veces, en el hueco de una losa rota.
const DESPIERTA = 520,
  A_LA_VEZ = 3;
const vivas = (h) => h.mons.filter((m) => m.t === 'Si' && m.hp > 0).length;

// `hueco`: segundos que tiene antes de que se cierre la losa; sin él, se queda en su río.
export function ponerSierpe(h, x, y, hueco) {
  if (vivas(h) >= A_LA_VEZ) return;
  const m = dejarFijo(h, 'Si', x, y);
  m.sub = hueco ? 1 : 1.6;
  if (hueco) m.hueco = hueco;
}
export function pasoSierpes(h, live) {
  h.nidos = h.nidos || rivers().map((rv) => ({ x: rnd(260, WW - 260), rv }));
  for (const n of h.nidos) {
    const y = rivY(n.rv, n.x);
    if (vivas(h) >= A_LA_VEZ || !live.some((P) => Math.hypot(P.x - n.x, P.y - y) < DESPIERTA)) continue;
    ponerSierpe(h, n.x, y);
    h.nidos = h.nidos.filter((q) => q !== n);
  }
}

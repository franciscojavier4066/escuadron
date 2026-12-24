import { charcosFijos } from '../../mundos/terreno/charcos.js';
import { addPoison, frenar } from '../estados-alterados.js';

// Charcos tóxicos: los fijos del mapa y los que dejan los jefes un rato (`h.charcos`).
const DURA = 7,
  TOPE = 14,
  ENTRE_CARGAS = 1.4; // segundos dentro para sumar otra carga de veneno

export function dejarToxico(h, x, y, r) {
  h.charcos = [...(h.charcos || []), { x, y, r, t: DURA }].slice(-TOPE);
}
// ¿Hay un charco en ese punto?
export const enCharco = (h, x, y) =>
  [...charcosFijos(h.mid), ...(h.charcos || [])].some((c) => Math.hypot(c.x - x, c.y - y) < c.r);

export function pasoToxicos(h, live, dt) {
  if (h.charcos) {
    for (const c of h.charcos) c.t -= dt;
    h.charcos = h.charcos.filter((c) => c.t > 0);
  }
  for (const P of live) {
    P.chq = (P.chq || 0) - dt;
    if (P.dead || P.j || P.bd || P.bf.inv > 0 || !enCharco(h, P.x, P.y)) continue;
    frenar(P, 0.3, 'charco');
    if (P.chq > 0) continue;
    P.chq = ENTRE_CARGAS;
    addPoison(P);
  }
}
// Lo que ve la pantalla de los charcos temporales: [x, y, radio, décimas que le quedan].
export const infoToxicos = (h) => (h.charcos || []).map((c) => [Math.round(c.x), Math.round(c.y), c.r, Math.round(c.t * 10)]);

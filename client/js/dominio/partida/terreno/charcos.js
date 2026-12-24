import { frenar } from '../estados-alterados.js';

// Charcos congelados que dejan los carámbanos: frenan mientras sigas dentro y se resbala mucho más.
export const CHARCO = { radio: 66, dura: 4 };
const MAXIMO = 14;

export function dejarCharco(h, x, y) {
  h.hz = [...(h.hz || []), { x, y, r: CHARCO.radio, t: CHARCO.dura }].slice(-MAXIMO);
}
export function pasoCharcos(h, live, dt) {
  if (!h.hz?.length) return;
  for (const c of h.hz) {
    c.t -= dt;
    for (const P of live) if (!P.j && !P.bd && Math.hypot(P.x - c.x, P.y - c.y) < c.r) frenar(P, 0.35, 'charco');
  }
  h.hz = h.hz.filter((c) => c.t > 0);
}
// Lo que ve la pantalla: [x, y, radio, décimas que le quedan]
export const infoCharcos = (h) => (h.hz || []).map((c) => [Math.round(c.x), Math.round(c.y), c.r, Math.round(c.t * 10)]);

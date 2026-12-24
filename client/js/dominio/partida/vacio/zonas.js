import { dmgPlayer } from '../dano.js';
import { pstats } from '../estadisticas.js';
import { setDOTF } from '../estado.js';
import { frenar } from '../estados-alterados.js';

// Zonas de vacío que dejan los jefes (`h.vacios`): duran unos segundos, frenan y quitan vida con daño verdadero.
const DURA = 7,
  TOPE = 10,
  CADA = 0.5,
  DANO = 0.025; // parte de la vida máxima en cada toque

export function dejarVacio(h, x, y, r) {
  h.vacios = [...(h.vacios || []), { x, y, r, t: DURA }].slice(-TOPE);
}
export function pasoVacios(h, live, dt) {
  if (!h.vacios?.length) return;
  for (const v of h.vacios) v.t -= dt;
  h.vacios = h.vacios.filter((v) => v.t > 0);
  h.vact = (h.vact || 0) - dt;
  if (h.vact > 0) return;
  h.vact = CADA;
  setDOTF(1);
  try {
    for (const P of live) {
      if (P.dead || P.j || P.bd || !h.vacios.some((v) => Math.hypot(v.x - P.x, v.y - P.y) < v.r)) continue;
      frenar(P, 0.6);
      dmgPlayer(P, pstats(P).maxhp * DANO, 't', 0, 19);
    }
  } finally {
    setDOTF(0);
  }
}
// Lo que ve la pantalla: [x, y, radio, décimas que le quedan].
export const infoVacios = (h) => (h.vacios || []).map((v) => [Math.round(v.x), Math.round(v.y), v.r, Math.round(v.t * 10)]);

import { CURM } from '../mundos/mapa.js';
import { buscarEscondite } from '../mundos/escondites.js';
import { RELIQUIA, reliquiaDe } from '../mundos/reliquias.js';
import { svEvt } from './pasivas.js';

// La reliquia de la misión. Corre en la PC del anfitrión: `h.reliquia` = { x, y, de }, con `de` = quién la recogió (-1: nadie).
export function ponerReliquia(h) {
  h.reliquia = null;
  if (!reliquiaDe(CURM.w)) return;
  const lugar = buscarEscondite(h.mid, [...h.ch, ...(h.semillas || [])]);
  if (lugar) h.reliquia = { ...lugar, de: -1 };
}
// El bono es para todos los que siguen en la misión, también para quien está caído.
function darBono(h, bono) {
  for (const P of h.pl) {
    if (P.left) continue;
    P.bonoReliquia = bono;
    if (!P.dead) P.hp += bono.hp || 0;
  }
}
export function pasoReliquia(h, live) {
  const R = h.reliquia;
  if (!R || R.de >= 0) return;
  const P = live.find((Q) => !Q.dead && !Q.bd && Math.hypot(Q.x - R.x, Q.y - R.y) < RELIQUIA.recoger);
  if (!P) return;
  R.de = h.pl.indexOf(P);
  darBono(h, reliquiaDe(CURM.w).bono);
  svEvt('lr', R.x, R.y, R.de);
}

// Lo que viaja a los demás: [x, y] mientras sigue escondida y, después, solo el lugar en el equipo de quien la recogió.
// Cuál es la dice el mundo que se juega (`wd`), que ya viaja.
export const infoReliquia = (h) => (!h.reliquia ? null : h.reliquia.de >= 0 ? h.reliquia.de : [h.reliquia.x, h.reliquia.y]);
export const reliquiaEscondida = (g) => (Array.isArray(g?.rq) ? { x: g.rq[0], y: g.rq[1] } : null);
export const reliquiaRecogida = (g) => (Number.isInteger(g?.rq) ? reliquiaDe(g.wd) : null);
// ¿El héroe está lo bastante cerca para que la pantalla le dé una pista?
export const cercaDeReliquia = (lugar, P) => Math.hypot(lugar.x - P.x, lugar.y - P.y) < RELIQUIA.pista;

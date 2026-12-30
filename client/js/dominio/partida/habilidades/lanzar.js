import { destinoDeSalto, puntoAlcanzable, segundosDeVuelo } from '../../heroes/desplazamiento.js';
import { KITS } from '../../heroes/kits/index.js';
import { atraer } from '../efectos-objetos.js';
import { avisarLance } from './avisar.js';
import brannor from './heroes/brannor.js';
import egida from './heroes/egida.js';
import gorrak from './heroes/gorrak.js';
import kael from './heroes/kael.js';
import lumen from './heroes/lumen.js';
import pira from './heroes/pira.js';
import rhea from './heroes/rhea.js';
import sable from './heroes/sable.js';
import tempo from './heroes/tempo.js';
import voltra from './heroes/voltra.js';
import { crearLance } from './lance.js';

export const EFECTOS = {
  luchador: brannor,
  kael,
  tanque: egida,
  gorrak,
  soporte: lumen,
  tempo,
  tirador: rhea,
  sable,
  mago: pira,
  voltra,
};

// La habilidad empieza ahora (se avisa a todas las pantallas) y hace efecto al terminar su anticipación.
export function preparar(P, k, tx, ty) {
  const kit = KITS[P.rl][k],
    { x, y } = puntoAlcanzable(kit, P, tx, ty),
    a = Math.atan2(ty - P.y, tx - P.x),
    desde = { x: P.x, y: P.y },
    destino = kit.salto && destinoDeSalto(kit.salto, desde, { x: tx, y: ty }),
    vuelo = segundosDeVuelo(kit, desde, destino);
  (P.lances ||= []).push({ P, k, a, x, y, x0: P.x, y0: P.y, destino, t: kit.prep + vuelo });
  avisarLance(P, k, tx, ty);
}
function efecto(l) {
  const { P, k } = l,
    c = Object.assign(crearLance(l), { x0: l.x0, y0: l.y0, destino: l.destino });
  EFECTOS[P.rl][k](c);
  if (c.kit.redonda && c.zona) atraer(P, c.zona.x, c.zona.y, c.zona.r);
  if (P.rs?.has('eco')) ecoRunico(c);
}
// Runa Eco: un golpe suave alrededor con cada habilidad.
const ECO = { radio: 140, dano: 0.4 };
function ecoRunico(c) {
  const { P, S } = c,
    cerca = c.enemigos().filter((m) => Math.hypot(m.x - P.x, m.y - P.y) < ECO.radio + m.r);
  c.danarCon(cerca, (S.atk + S.ap) * ECO.dano);
}
export function pasoLances(P, dt) {
  if (!P.lances?.length) return;
  if (P.dead || P.left || P.bd) {
    P.lances = [];
    return;
  }
  for (const l of P.lances) if ((l.t -= dt) <= 1e-6) efecto(l);
  P.lances = P.lances.filter((l) => l.t > 1e-6);
}

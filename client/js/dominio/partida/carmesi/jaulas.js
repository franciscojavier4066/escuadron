import { CURM } from '../../mundos/mapa.js';
import { MON } from '../../mundos/monstruos.js';
import { JAULAS } from '../../mundos/terreno/jaulas.js';
import { dmgPlayer } from '../dano.js';
import { sinEnjambre } from '../enjambre.js';
import { pstats } from '../estadisticas.js';
import { svEvt } from '../pasivas.js';

// Jaulas de cadenas: una a la vez. Avisa, se cierra y al final golpea a quien no salió. Que nadie cruce su borde caminando
// lo cuida la pantalla de cada jugador (`encerrar`), porque cada quien lleva su propia posición.
const PRIMERA = 12,
  PELEA = 650;

// `de`: el monstruo que la lanza, si fue uno. Devuelve false si ya hay otra.
export function lanzarJaula(h, P, de) {
  if (h.jaula) return false;
  const J = { ...JAULAS, ...CURM.jaulas };
  h.jaula = { x: P.x, y: P.y, r: J.radio, dano: J.dano, cierra: J.cierra, fase: 0, t: J.aviso, m: J.aviso, de };
  svEvt('ca', P.x, P.y, J.radio);
  return true;
}
function avanzarJaula(h, live, dt) {
  const J = h.jaula;
  J.t -= dt;
  if (J.t > 0) return;
  if (!J.fase) {
    Object.assign(J, { fase: 1, t: J.cierra, m: J.cierra });
    svEvt('cj', J.x, J.y, J.r);
    return;
  }
  h.jaula = null;
  svEvt('ck', J.x, J.y, J.r);
  for (const P of live)
    if (Math.hypot(P.x - J.x, P.y - J.y) < J.r) dmgPlayer(P, pstats(P).maxhp * J.dano, 't', 0, 0, 0, J.de && { de: J.de });
}
export function pasoJaulas(h, live, dt) {
  if (h.jaula) avanzarJaula(h, live, dt);
  if (!CURM.jaulas || h.ex) return;
  h.jprox = (h.jprox ?? PRIMERA) - dt;
  if (h.jprox > 0 || h.jaula) return;
  // Solo caen durante una pelea.
  const enPelea = live.filter((P) =>
    sinEnjambre(h).some((m) => m.hp > 0 && !m.plant && !MON[m.t].stat && Math.hypot(m.x - P.x, m.y - P.y) < PELEA),
  );
  if (!enPelea.length) return;
  lanzarJaula(h, enPelea[Math.floor(Math.random() * enPelea.length)]);
  h.jprox = CURM.jaulas.cada;
}
// Lo que ve la pantalla: [x, y, radio, 0 avisa · 1 cerrada, avance 0-100].
export const infoJaula = ({ jaula: J }) =>
  J ? [Math.round(J.x), Math.round(J.y), J.r, J.fase, Math.round((1 - J.t / J.m) * 100)] : null;

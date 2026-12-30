import brannor from './brannor.js';
import egida from './egida.js';
import gorrak from './gorrak.js';
import kael from './kael.js';
import lumen from './lumen.js';
import pira from './pira.js';
import rhea from './rhea.js';
import sable from './sable.js';
import tempo from './tempo.js';
import voltra from './voltra.js';

// Catálogo de las 40 habilidades: lo usan la partida, la barra, el selector de héroe, la Enciclopedia y los efectos.
//   n, d       nombre y qué hace          cd       recarga en segundos
//   en, vida   costo: energía y parte de la vida máxima
//   prep       segundos de anticipación entre pulsarla y su efecto (0.15 a 0.35)
//   dmg        [parte del ataque, fijo, por nivel, golpes]
//   redonda    área redonda: el Orbe de Singularidad la agranda
//   salto      mueve al héroe (ver desplazamiento.js)
//   apunta     'aliado': sin cursor va hacia el piloto más herido, no hacia un enemigo
// Las demás medidas (radio, largo, dura…) son de cada una; los efectos se dibujan con esas mismas.
export const TECLAS = ['q', 'w', 'e', 'r'];
const POR_HEROE = {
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
const completar = (rl, k, a) => ({
  ...a,
  id: rl + k,
  k,
  vida: a.vida || 0,
  d: typeof a.d === 'function' ? a.d(a) : a.d,
});
export const KITS = Object.fromEntries(
  Object.entries(POR_HEROE).map(([rl, kit]) => [rl, Object.fromEntries(TECLAS.map((k) => [k, completar(rl, k, kit[k])]))]),
);
export const HABILIDADES = Object.values(KITS).flatMap((kit) => Object.values(kit));

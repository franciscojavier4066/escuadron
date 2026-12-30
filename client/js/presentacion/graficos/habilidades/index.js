import { HABILIDADES, KITS } from '../../../dominio/heroes/kits/index.js';
import brannor from './brannor.js';
import egida from './egida.js';
import gorrak from './gorrak.js';
import kael from './kael.js';
import lumen from './lumen.js';
import pira from './pira.js';
import rhea from './rhea.js';
import sable from './sable.js';
import tempo from './tempo.js';
import { aSvg } from './trazos.js';
import voltra from './voltra.js';

// El icono de cada habilidad: el mismo en la barra, el selector de héroe y la Enciclopedia.
const DIBUJOS = {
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
const hechos = {};
export const iconoHabilidad = (heroe, k) => (hechos[KITS[heroe][k].id] ||= aSvg(DIBUJOS[heroe][k]()));
export const ICONOS_HABILIDAD = () =>
  Object.fromEntries(
    HABILIDADES.map((h) => {
      const heroe = h.id.slice(0, -1);
      return [h.id, iconoHabilidad(heroe, h.k)];
    }),
  );

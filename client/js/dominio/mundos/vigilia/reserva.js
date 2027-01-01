import { mezclar } from '../../comun/util.js';
import { METEORITOS } from '../meteoritos.js';
import { ENJAMBRE, MON } from '../monstruos.js';

// La reserva del Bastión de la Vigilia: de aquí salen los subjefes, jefes y meteoritos de cada oleada.
// Se arma con lo que ya existe en MON y METEORITOS: un jefe o un meteorito nuevo entra solo, sin tocar las oleadas.
// Los jefes mayores (`mayor`) se quedan en su guarida.
const FINALES_SIN_LOGRO = ['J', 'D', 'Y', 'A']; // los primeros cuatro mundos cuentan sus jefes con su propia clave
const esFinal = (t) => FINALES_SIN_LOGRO.includes(t) || !!MON[t].logro;
const jefes = Object.keys(MON).filter((t) => MON[t].boss && !MON[t].guardian && !MON[t].mayor);

export const JEFES = jefes.filter(esFinal);
export const SUBJEFES = jefes.filter((t) => !esFinal(t));
// Las bombas y los gusanos no van en la bolsa: salen por su cuenta (partida/sorpresas/).
export const HORDA = ENJAMBRE.filter((t) => !MON[t].sorpresa);
export const TIRADORES = Object.keys(MON).filter((t) => MON[t].franco);
// Construcciones enemigas que sirven en cualquier mapa: raíz que cura, colmena, altar de sangre y ataúd.
export const APOYOS = ['Po', 'Pc', 'Xt', 'Xc'];
export const TIPOS_METEORITO = METEORITOS.map((_, i) => i);

const mundoDe = (t) => MON[t]?.mundo || t;
// Uno de cada mundo por turno, así los primeros que salen nunca son todos del mismo.
export function mezclarPorMundo(lista) {
  const grupos = new Map();
  for (const t of mezclar(lista)) grupos.set(mundoDe(t), [...(grupos.get(mundoDe(t)) || []), t]);
  const filas = mezclar([...grupos.values()]),
    salida = [];
  for (let k = 0; salida.length < lista.length; k++) for (const f of filas) if (f[k] != null) salida.push(f[k]);
  return salida;
}
// Saca sin repetir hasta que la lista se acaba y entonces la vuelve a llenar: así ninguno se queda sin salir.
export function crearBolsa(lista) {
  let quedan = [];
  return () => {
    if (!quedan.length) quedan = mezclarPorMundo(lista);
    return quedan.shift();
  };
}

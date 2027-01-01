import { leerJugador } from './leer-resumen.js';

// A quién mira un piloto caído mientras espera que lo revivan. `pl` son los jugadores como viajan por la red
// y `yo` su lugar en la lista: mirarse a sí mismo es ver su propio círculo.
const enPie = (st) => {
  const { caido, salio } = leerJugador(st);
  return !caido && !salio;
};
export const estaCaido = (st) => {
  const { caido, salio } = leerJugador(st);
  return caido && !salio;
};
// Los compañeros que siguen en la pelea.
export const seguibles = (pl, yo) => pl.map((_, i) => i).filter((i) => i !== yo && enPie(pl[i]));

// El compañero en pie más cercano a donde cayó; él mismo si no queda nadie. `lejos(i)`: a qué distancia está.
export const masCercanoEnPie = (pl, yo, lejos) =>
  seguibles(pl, yo).reduce((a, i) => (a === yo || lejos(i) < lejos(a) ? i : a), yo);

// El siguiente (paso 1) o el anterior (paso -1). Da la vuelta pasando por su propio círculo.
export function cambiarSeguido(pl, yo, actual, paso) {
  const lista = [...seguibles(pl, yo), yo].sort((a, b) => a - b),
    k = Math.max(0, lista.indexOf(actual));
  return lista[(k + paso + lista.length) % lista.length];
}

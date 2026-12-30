import { EVOLUCIONES, RECETAS } from '../../../dominio/partida/evoluciones-catalogo.js';
import { SVE, SVP } from '../../../dominio/partida/pasivas-catalogo.js';
import { evolucionesPorDescubrir, porDescubrir } from '../../../dominio/perfil/combinaciones.js';

// Prepara el estado del diccionario. No conoce el DOM: recibe cómo leer y guardar lo descubierto.
export function crearCombinacionesVM({ leer, guardar }) {
  let abierto = false;
  // Una combinación sin descubrir sale sin ningún dato, para que la vista no pueda revelarla.
  const fila = (E, e) =>
    leer().includes(E.id)
      ? { descubierta: true, a: E.a, b: E.b, e, na: SVP[E.a].n, nb: SVP[E.b].n, n: E.n, d: E.d, c: E.c }
      : { descubierta: false };
  // Con qué se hace: su combinación, o cualquiera de las pasivas de su familia.
  const evolucion = (E, u) => {
    if (!leer().includes(E.id)) return { descubierta: false };
    const recetas = RECETAS.filter((R) => R.u === u),
      de = [...new Set(recetas.flatMap((R) => [R.a, R.b]))].map((i) => ({ i, n: SVP[i].n }));
    return { descubierta: true, u, de, familia: recetas.length > 1, n: E.n, d: E.d, c: E.c };
  };
  // Anota lo nuevo y devuelve sus nombres.
  const anotar = (nuevas, catalogo) => {
    if (nuevas.length) guardar([...leer(), ...nuevas]);
    return catalogo.filter((E) => nuevas.includes(E.id)).map((E) => E.n);
  };
  const resumen = (filas) => ({ filas, total: filas.length, descubiertas: filas.filter((f) => f.descubierta).length });
  return {
    estado: () => {
      return { abierto, ...resumen(SVE.map(fila)), evoluciones: resumen(EVOLUCIONES.map(evolucion)) };
    },
    alternar: () => (abierto = !abierto),
    cerrar: () => (abierto = false),
    // Anota las combinaciones que el jugador consiguió y devuelve los nombres de las nuevas.
    observar: (evos) => anotar(porDescubrir(leer(), evos), SVE),
    observarEvoluciones: (recetas) => anotar(evolucionesPorDescubrir(leer(), recetas), EVOLUCIONES),
  };
}

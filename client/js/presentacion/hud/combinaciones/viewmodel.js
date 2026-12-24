import { SVE, SVP } from '../../../dominio/partida/pasivas-catalogo.js';
import { porDescubrir } from '../../../dominio/perfil/combinaciones.js';

// Prepara el estado del diccionario. No conoce el DOM: recibe cómo leer y guardar lo descubierto.
export function crearCombinacionesVM({ leer, guardar }) {
  let abierto = false;
  // Una combinación sin descubrir sale sin ningún dato, para que la vista no pueda revelarla.
  const fila = (E, e) =>
    leer().includes(E.id)
      ? { descubierta: true, a: E.a, b: E.b, e, na: SVP[E.a].n, nb: SVP[E.b].n, n: E.n, d: E.d, c: E.c }
      : { descubierta: false };
  return {
    estado: () => {
      const filas = SVE.map(fila);
      return { abierto, filas, total: filas.length, descubiertas: filas.filter((f) => f.descubierta).length };
    },
    alternar: () => (abierto = !abierto),
    cerrar: () => (abierto = false),
    // Anota las combinaciones que el jugador consiguió y devuelve los nombres de las nuevas.
    observar: (evos) => {
      const nuevas = porDescubrir(leer(), evos);
      if (nuevas.length) guardar([...leer(), ...nuevas]);
      return SVE.filter((E) => nuevas.includes(E.id)).map((E) => E.n);
    },
  };
}

import { WORLDS } from '../../../dominio/mundos/mundos.js';
import { BAGMAX, MATS } from '../../../dominio/objetos/mejora.js';
import { cargarMochila, espaciosMochila } from '../../../dominio/perfil/arsenal.js';
import { eleccion } from '../escuadron/eleccion.js';

// Materiales que se llevan a la Torre del Abismo. Solo se muestra con ese mundo elegido.
export function crearMochilaVM({ leer, guardar, leerSala }) {
  return {
    estado() {
      const p = leer();
      return {
        visible: WORLDS[eleccion(leerSala()).mundo].id === 'abismo',
        usados: espaciosMochila(p.bag),
        espacios: BAGMAX,
        materiales: MATS.map((m, i) => ({ n: m.n, tengo: p.mat[i], llevo: Math.min(p.bag[i], p.mat[i]) })),
      };
    },
    cargar(material, cuanto) {
      if (cargarMochila(leer(), material, cuanto)) guardar();
    },
  };
}

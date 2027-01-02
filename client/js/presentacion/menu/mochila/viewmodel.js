import { WORLDS } from '../../../dominio/mundos/mundos.js';
import { BAGMAX, MATS } from '../../../dominio/objetos/mejora.js';
import { cargarMochila, espaciosMochila, llenarMochila } from '../../../dominio/perfil/arsenal.js';
import { materialQueFalta } from '../../../dominio/perfil/herrero.js';
import { eleccion } from '../escuadron/eleccion.js';

// Avisa si con lo que lleva el herrero no podría mejorar nada sin comprarle los materiales, que salen caros. `sePuedeLlenar`: lo que falta está guardado en el perfil.
function aviso(p, llevo) {
  const falta = materialQueFalta(p, llevo);
  if (falta === null) return null;
  const vacia = llevo.every((n) => !n);
  if (materialQueFalta(p, p.mat) === null)
    return {
      texto: `${vacia ? 'Tu mochila va vacía' : 'Con esta mochila no podrás mejorar nada sin comprarle al herrero'} y tienes materiales guardados.`,
      corto: vacia ? 'Tu mochila va vacía.' : 'Tu mochila no alcanza para el herrero.',
      sePuedeLlenar: true,
    };
  return {
    texto: `Te falta ${MATS[falta].n} para mejorar con el herrero. Él te lo vende, pero caro y con menos éxito. Lo suelta: ${MATS[falta].w}.`,
    corto: `Te falta ${MATS[falta].n} para el herrero.`,
    sePuedeLlenar: false,
  };
}

// Materiales que se llevan a la Torre del Abismo. Solo se muestra con ese mundo elegido.
export function crearMochilaVM({ leer, guardar, leerSala }) {
  return {
    estado() {
      const p = leer(),
        visible = WORLDS[eleccion(leerSala()).mundo].id === 'abismo',
        llevo = p.mat.map((n, i) => Math.min(p.bag[i], n));
      return {
        visible,
        aviso: visible ? aviso(p, llevo) : null,
        usados: espaciosMochila(p.bag),
        espacios: BAGMAX,
        materiales: MATS.map((m, i) => ({ n: m.n, tengo: p.mat[i], llevo: llevo[i] })),
      };
    },
    cargar(material, cuanto) {
      if (cargarMochila(leer(), material, cuanto)) guardar();
    },
    llenar() {
      llenarMochila(leer());
      guardar();
    },
  };
}

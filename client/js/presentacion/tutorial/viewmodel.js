import { PASOS } from '../../dominio/entrenamiento/pasos.js';
import { RKI, rkCap, rkPts } from '../../dominio/heroes/habilidades.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { TEXTOS } from './textos.js';
import { TEXTOS_TACTIL } from './textos-tactil.js';

// Prepara lo que se muestra. No toca la pantalla: recibe datos y devuelve datos.
const TECLAS = Object.keys(RKI);

// Se ofrece una vez a todos, también a quien jugó antes de que existiera.
export const faltaTutorial = (perfil) => !perfil.tut;

export function mejorables(nivel, rangos) {
  return rkPts(nivel, rangos) > 0 ? TECLAS.filter((k) => rangos[RKI[k]] < rkCap(nivel, k)) : [];
}
export const listaTeclas = (ks) => ks.map((k) => `[${k.toUpperCase()}]`).join(' ');

// tu: [paso, avance, meta, x, y, cumplido] de la partida de práctica
export function vistaTutorial({ tu, teclado, tactil = false, auto, autoh, heroe, nivel, rangos, pociones, tiendaAbierta }) {
  const [i, avance, meta, , , cumplido] = tu,
    { id } = PASOS[i],
    habilidades = ROLES[heroe].ab,
    k = TECLAS.find((t) => rangos[RKI[t]] > 0) || 'q',
    {
      titulo,
      texto,
      lista = [],
    } = (tactil ? TEXTOS_TACTIL : TEXTOS)[id]({
      teclado,
      auto,
      autoh,
      aprendida: { tecla: k.toUpperCase(), nombre: habilidades[k][0] },
      mejorables: listaTeclas(mejorables(nivel, rangos)),
      definitiva: habilidades.r[0],
      pociones,
      tiendaAbierta,
    }),
    fin = id === 'fin';
  return {
    foco: cumplido ? '' : id,
    etiqueta: fin ? 'Tutorial completado' : `Tutorial · paso ${i + 1} de ${PASOS.length - 1}`,
    titulo: cumplido ? '¡Bien hecho!' : titulo,
    texto: cumplido ? '' : texto,
    lista,
    progreso: (i + (cumplido ? 1 : 0)) / (PASOS.length - 1),
    contador: meta > 1 && !cumplido ? `${avance} / ${meta}` : '',
    cumplido: !!cumplido,
    fin,
    acciones: fin
      ? [
          { id: 'terminar', texto: 'Ir a la base', principal: true },
          { id: 'barra', texto: '¿Qué es cada cosa?' },
          { id: 'repetir', texto: 'Repetir' },
        ]
      : [{ id: 'omitir', texto: 'Salir del tutorial' }],
  };
}

import { PASOS } from '../../dominio/entrenamiento/pasos.js';
import { RKI, rkCap, rkPts } from '../../dominio/heroes/habilidades.js';
import { ROLES } from '../../dominio/heroes/heroes.js';
import { TEXTOS } from './textos.js';

// Prepara lo que se muestra. No toca la pantalla: recibe datos y devuelve datos.
const TECLAS = Object.keys(RKI);
const SIN_APRENDER = 4; // segundos de misión: justo al terminar la entrada en nave, antes de los primeros monstruos
const MUCHOS_PUNTOS = 3;

export const esNuevo = (perfil) => !perfil.tut && !perfil.tot.m;

export function mejorables(nivel, rangos) {
  return rkPts(nivel, rangos) > 0 ? TECLAS.filter((k) => rangos[RKI[k]] < rkCap(nivel, k)) : [];
}
const listaTeclas = (ks) => ks.map((k) => `[${k.toUpperCase()}]`).join(' ');

// tu: [paso, avance, meta, x, y, cumplido] de la partida de práctica
export function vistaTutorial({ tu, teclado, heroe, nivel, rangos, pociones, tiendaAbierta }) {
  const [i, avance, meta, , , cumplido] = tu,
    { id } = PASOS[i],
    habilidades = ROLES[heroe].ab,
    k = TECLAS.find((t) => rangos[RKI[t]] > 0) || 'q',
    {
      titulo,
      texto,
      lista = [],
    } = TEXTOS[id]({
      teclado,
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
          { id: 'repetir', texto: 'Repetir' },
        ]
      : [{ id: 'omitir', texto: 'Salir del tutorial' }],
  };
}
// En una misión normal: recuerda los puntos sin usar a quien no ha aprendido nada o ya juntó varios.
export function vistaPuntos({ nivel, rangos, segundos }) {
  const ks = mejorables(nivel, rangos),
    puntos = rkPts(nivel, rangos),
    sinNada = rangos.every((r) => !r);
  if (!ks.length || !(sinNada ? segundos > SIN_APRENDER : puntos >= MUCHOS_PUNTOS)) return null;
  return {
    foco: 'mejorar',
    etiqueta: 'Consejo',
    titulo: puntos === 1 ? 'Tienes 1 punto de habilidad' : `Tienes ${puntos} puntos de habilidad`,
    texto: `${puntos === 1 ? 'Úsalo' : 'Úsalos'} con [Mayús] + ${listaTeclas(ks)}, o con el botón [+] sobre cada habilidad.`,
    lista: [],
    progreso: null,
    contador: '',
    cumplido: false,
    fin: false,
    acciones: [],
  };
}

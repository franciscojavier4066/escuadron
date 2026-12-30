import { coleccionReliquias } from '../../../dominio/perfil/reliquias.js';

const PESTANAS = [
  ['jug', 'Cómo se juega'],
  ['obj', 'Objetos'],
  ['mej', 'Cómo evolucionan'],
  ['drag', 'Set de Dragón'],
  ['hie', 'Set de Hielo'],
  ['pie', 'Piedras'],
  ['her', 'Herrero y materiales'],
  ['mon', 'Monstruos'],
  ['map', 'Mapas'],
  ['rel', 'Reliquias'],
  ['masc', 'Mascotas'],
  ['otr', 'Pociones, cofres y runas'],
  ['sv', 'Pasivas ?'],
];

// Qué pestaña está abierta y lo que el jugador ya tiene; los textos fijos están en cada sección.
export function crearEnciclopediaVM({ leer, leerCombinaciones, leerEvoluciones = () => [] }) {
  let abierta = PESTANAS[0][0];
  return {
    abrir: (id) => (abierta = id || abierta),
    estado() {
      const p = leer();
      return {
        abierta,
        pestanas: PESTANAS.map(([id, n]) => ({ id, n, abierta: id === abierta })),
        tiene: (id) => !!p.items[id],
        materiales: p.mat,
        piedras: p.gm,
        escamas: p.esc || 0,
        pieles: p.pie || 0,
        combinaciones: leerCombinaciones(),
        evoluciones: leerEvoluciones(),
        reliquias: coleccionReliquias(p),
        mascotas: p.masc,
      };
    },
  };
}

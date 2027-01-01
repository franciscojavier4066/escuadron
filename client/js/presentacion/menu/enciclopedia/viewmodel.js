import { GK } from '../../../dominio/objetos/piedras.js';
import { ROLES, ROLE_IDS } from '../../../dominio/heroes/heroes.js';
import { guardadas } from '../../../dominio/perfil/piedras.js';
import { coleccionReliquias } from '../../../dominio/perfil/reliquias.js';
import { fichasDeHabilidades } from '../heroe/viewmodel.js';
import { buscar } from './buscador/buscar.js';

const PESTANAS = [
  ['jug', 'Cómo se juega'],
  ['hero', 'Héroes'],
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

// Los 10 héroes con su pasiva y sus habilidades.
const heroes = () => ROLE_IDS.map((id) => ({ id, n: ROLES[id].hn, pasiva: ROLES[id].pas, habilidades: fichasDeHabilidades(id) }));

// Qué pestaña está abierta y lo que el jugador ya tiene; los textos fijos están en cada sección.
export function crearEnciclopediaVM({ leer, leerCombinaciones, leerEvoluciones = () => [] }) {
  let abierta = PESTANAS[0][0];
  const secciones = PESTANAS.map(([id, n]) => ({ id, n }));
  return {
    abrir: (id) => (abierta = id || abierta),
    // null si todavía no hay suficientes letras: se sigue viendo la pestaña abierta.
    buscar: (fichas, consulta) => buscar(fichas, secciones, consulta),
    estado() {
      const p = leer();
      return {
        abierta,
        pestanas: PESTANAS.map(([id, n]) => ({ id, n, abierta: id === abierta })),
        tiene: (id) => !!p.items[id],
        materiales: p.mat,
        piedras: Object.fromEntries(GK.map((k) => [k, guardadas(p).reduce((a, g) => a + (g.k === k ? g.tengo : 0), 0)])),
        escamas: p.esc || 0,
        pieles: p.pie || 0,
        combinaciones: leerCombinaciones(),
        evoluciones: leerEvoluciones(),
        reliquias: coleccionReliquias(p),
        mascotas: p.masc,
        heroes: heroes(),
      };
    },
  };
}

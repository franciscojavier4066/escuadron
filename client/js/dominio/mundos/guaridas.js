import { WORLDS } from './mundos.js';

// Guaridas: el mapa secreto de cada mundo. Desde Difícil, al vencer al jefe del último mapa se abre un portal que lleva a
// la suya, donde espera su jefe mayor (`bt`). La Torre del Abismo, Enfrentamiento y el Bastión de la Vigilia no tienen.
//   la: su nombre dentro de una frase · jefe: cómo se le dice al jefe en el objetivo
//   tesoro: lo que gana cada jugador (partida/guaridas/botin.js) · lo demás son datos de mapa: ver Glaciar Eco en mundos.js
// La vida y el daño (`fza`) son los del mapa de donde se viene.
export const DESDE = 1; // dificultad mínima: Difícil
export const GUARIDAS = {
  ceniza: {
    n: 'Catacumba del Dragón',
    la: 'la Catacumba del Dragón',
    jefe: 'el Dragón',
    col: '#f97316',
    z: 2,
    lay: 'catacumba',
    bt: 'D',
    drag: 1, // todo el fuego del mapa quema
    mon: [['w', 'b', 'h', 'w', 'e']],
    horda: ['w', 'b', 'h', 'w', 'e'],
    llama: ['w', 'b', 'h'],
  },
  peste: {
    n: 'Ciénaga Madre',
    la: 'la Ciénaga Madre',
    jefe: 'la Hidra',
    col: '#84cc16',
    z: 2,
    lay: 'cienaga',
    bt: 'PH',
    mon: [
      ['r', 'e', 'b', 'z'],
      ['b', 'h', 'e', 'z', 'b'],
    ],
    horda: ['r', 'e', 'b', 'r'],
    llama: ['r', 'e'],
    sub: 'Pn',
    charcos: { porZona: 5 },
    tesoro: { objeto: 1 },
    d: 'Charcos tóxicos por todo el camino',
  },
  glaciar: {
    n: 'Fosa del Leviatán',
    la: 'la Fosa del Leviatán',
    jefe: 'el Leviatán',
    col: '#38bdf8',
    z: 2,
    lay: 'fosa',
    bt: 'GL',
    mon: [
      ['i', 'f', 'Cr', 'Go'],
      ['i', 'f', 'Go', 'Te', 'Lc'],
    ],
    horda: ['f', 'r', 'i', 'f'],
    llama: ['i', 'f'],
    ice: 1,
    rio: 1,
    destello: 8,
    tesoro: { pieles: [1, 2, 3, 4], hielo: 0.2 },
    d: 'Ríos helados que frenan y hieren. El destello se recarga en 8 s',
  },
  tormenta: {
    n: 'Nido del Trueno',
    la: 'el Nido del Trueno',
    jefe: 'el Ave del Trueno',
    col: '#eab308',
    z: 2,
    lay: 'nidotrueno',
    bt: 'TA',
    mon: [
      ['r', 'e', 'z', 'b'],
      ['b', 'h', 'e', 'z'],
    ],
    horda: ['r', 'e', 'b', 'r'],
    llama: ['z', 'e'],
    sub: 'Ta',
    rayos: { cada: 20, dura: 5 },
    tesoro: { objeto: 1 },
    d: 'Cada 20 s caen rayos por 5 s: pégate a una roca para cubrirte',
  },
  vacio: {
    n: 'Corazón de la Nada',
    la: 'el Corazón de la Nada',
    jefe: 'el Ojo de la Nada',
    col: '#a855f7',
    z: 2,
    lay: 'nada',
    bt: 'VO',
    mon: [
      ['r', 'e', 'm', 'b'],
      ['b', 'h', 'e', 'k', 'm'],
    ],
    horda: ['r', 'e', 'b', 'm'],
    llama: ['m', 'e'],
    sub: 'Ve',
    grietas: { porZona: 3 },
    tesoro: { objeto: 1 },
    d: 'Grietas que rompen tu escudo al cruzarlas',
  },
  carmesi: {
    n: 'Mausoleo del Primer Vampiro',
    la: 'el Mausoleo del Primer Vampiro',
    jefe: 'el Primer Vampiro',
    col: '#f43f5e',
    z: 2,
    lay: 'mausoleo',
    bt: 'XP',
    mon: [
      ['Xa', 'Xv', 'Xd'],
      ['Xv', 'Xn', 'Xg', 'Xa'],
    ],
    horda: ['Xa', 'Xv', 'Xd', 'm'],
    llama: ['Xa', 'm'],
    sub: 'Xh',
    pozas: { porZona: 4 },
    tesoro: { objeto: 1 },
    d: 'Pozas de azufre y de sangre',
  },
};
export const guaridaDe = (w) => GUARIDAS[WORLDS[w | 0]?.id] || null;
// La guarida a la que lleva el portal de un mapa (`m` de WORLDS), si la tiene: solo el último de su mundo.
export const guaridaTras = (w, m) => (m === WORLDS[w | 0]?.maps?.length - 1 ? guaridaDe(w) : null);

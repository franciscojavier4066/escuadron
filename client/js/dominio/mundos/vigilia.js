import { ESQUIRLA, FRAGMENTO } from './materiales.js';

// Bastión de la Vigilia: defender un campamento y sus torres por oleadas. Abierto para todos desde el inicio (`free`).
// Los valores que no están aquí, como la reserva de jefes y meteoritos, salen de mundos/vigilia/defensa.js.
//   mon: enemigos comunes de cada oleada
//   oleadas: [segundos, nivel, flancos por los que atacan, subjefes, jefes, meteoritos]
const oleada = ([dura, nivel, lados, subjefes, jefes, meteoritos]) => ({ dura, nivel, lados, subjefes, jefes, meteoritos });

export const VIGILIA = {
  id: 'vigilia',
  n: 'Bastión de la Vigilia',
  col: '#fbbf24',
  free: 1,
  d: 'Defiende el campamento y sus torres por oleadas. Los meteoritos que caen aquí llaman enemigos sin parar hasta que los rompes, y en el último mapa llegan los jefes de todos los mundos.',
  maps: [
    {
      n: 'Perímetro del Campamento',
      z: 3,
      lay: 'perimetro',
      mon: [
        ['r', 'r', 'z'],
        ['r', 'e', 'Cr'],
        ['r', 'e', 'Xa', 'f'],
        ['b', 'r', 'm', 'e'],
        ['b', 'h', 'Xv', 'f', 'm'],
      ],
      llama: ['r', 'm'],
      vigilia: {
        torres: [
          ['Torre noroeste', -560, -430],
          ['Torre noreste', 560, -430],
          ['Torre suroeste', -560, 430],
          ['Torre sureste', 560, 430],
        ],
        oleadas: [
          [40, 1, 1, 0, 0, 0],
          [45, 3, 2, 0, 0, 1],
          [50, 5, 2, 1, 0, 1],
          [50, 7, 3, 0, 0, 1],
          [60, 9, 4, 1, 0, 1],
        ].map(oleada),
      },
      fza: [0.85, 0.85],
      oro: [260, 350],
      mat: [FRAGMENTO, 1, 2],
      d: 'Si cae el campamento, pierden. Quédate junto a una torre dañada para repararla. Los meteoritos caen de uno en uno',
    },
    {
      n: 'Muralla del Cruce',
      z: 4,
      lay: 'muralla',
      mon: [
        ['r', 'e', 'Cr'],
        ['f', 'i', 'r'],
        ['b', 'e', 'z', 'Xa'],
        ['Cr', 'Lc', 'Xv', 'm'],
        ['b', 'Xd', 'h', 'f'],
        ['Xv', 'Go', 'm', 'e'],
        ['k', 'Xn', 'h', 'Xd', 'Cr'],
      ],
      llama: ['Xv', 'm'],
      vigilia: {
        campamento: { hp: 7400, r: 92 },
        flancos: ['norte', 'este', 'oeste'],
        torres: [
          ['Torre norte', 0, -620],
          ['Torre noreste', 600, -400],
          ['Torre noroeste', -600, -400],
          ['Torre este', 720, 120],
          ['Torre oeste', -720, 120],
        ],
        meteoritosJuntos: 3,
        grandesJuntos: 4,
        oleadas: [
          [45, 2, 1, 0, 0, 1],
          [45, 4, 2, 1, 0, 1],
          [50, 5, 2, 1, 0, 1],
          [50, 7, 3, 2, 0, 1],
          [55, 8, 3, 2, 0, 2],
          [60, 9, 3, 2, 1, 2],
          [70, 11, 3, 3, 1, 3],
        ].map(oleada),
      },
      fza: [0.85, 0.82],
      oro: [420, 560],
      mat: [ESQUIRLA, 2, 4],
      tiros: 2,
      d: 'Atacan por tres flancos, con subjefes de todos los mundos. En las últimas caen varios meteoritos a la vez',
    },
    {
      n: 'Bastión del Cataclismo',
      z: 5,
      lay: 'cataclismo',
      mon: [
        ['r', 'e', 'f', 'Xa'],
        ['Cr', 'z', 'Xv', 'e'],
        ['b', 'i', 'm', 'Xd'],
        ['Lc', 'Go', 'Xv', 'h'],
        ['k', 'w', 'm', 'Xa'],
        ['Xn', 'h', 'Xd', 'f'],
        ['k', 'So', 'Te', 'Xv', 'b'],
        ['k', 'Xn', 'Xg', 'w', 'Xd', 'm'],
      ],
      llama: ['Xv', 'm'],
      vigilia: {
        campamento: { hp: 9200, r: 92 },
        torres: [
          ['Torre norte', 0, -640],
          ['Torre noreste', 640, -330],
          ['Torre sureste', 640, 330],
          ['Torre sur', 0, 640],
          ['Torre suroeste', -640, 330],
          ['Torre noroeste', -640, -330],
        ],
        // Entre todas las oleadas suman al menos un turno para cada subjefe, cada jefe y cada tipo de meteorito.
        meteoritosJuntos: 6,
        grandesJuntos: 7,
        descanso: 12,
        vida: { subjefe: 0.4, jefe: 0.3 },
        oleadas: [
          [45, 3, 2, 1, 0, 1],
          [50, 5, 2, 1, 0, 1],
          [55, 7, 3, 2, 0, 1],
          [55, 9, 3, 2, 1, 1],
          [60, 10, 4, 3, 1, 1],
          [65, 11, 4, 3, 1, 2],
          [70, 12, 4, 3, 2, 2],
          [90, 13, 4, 3, 3, 3],
        ].map(oleada),
      },
      fza: [0.9, 0.86],
      oro: [700, 950],
      mat: [ESQUIRLA, 4, 6],
      tiros: 3,
      d: 'Atacan por los cuatro flancos. Llegan todos los subjefes, todos los jefes y los 6 tipos de meteorito, y al final varios al mismo tiempo',
    },
  ],
};

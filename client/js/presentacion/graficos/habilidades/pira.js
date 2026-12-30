import { linea, pD, pR } from '../pixel.js';
import { aro, brillo, icono, poli, puntos } from './trazos.js';

const F = ['#2b0a05', '#4d1508', '#77240c'],
  [C, O, A, S] = ['#fff3b0', '#ffd166', '#ff7a1a', '#c2410c'],
  CENIZA = '#6b5b57';
const llama = (g, x, y, e = 1) => {
  const p = (l) => l.map(([a, b]) => [x + a * e, y + b * e]);
  poli(
    g,
    p([
      [0, -7],
      [3, -2],
      [4, 2],
      [2, 5],
      [-2, 5],
      [-4, 2],
      [-2, -1],
    ]),
    A,
  );
  poli(
    g,
    p([
      [0, -3],
      [2, 1],
      [1, 5],
      [-1, 5],
      [-2, 2],
    ]),
    O,
  );
};
export default {
  // Cometa en diagonal con su cola.
  q: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [22, 0],
            [17, 13],
            [8, 20],
            [4, 15],
            [10, 6],
          ],
          S,
        );
        poli(
          g,
          [
            [20, 2],
            [14, 14],
            [8, 18],
            [6, 14],
            [12, 8],
          ],
          A,
        );
        pD(g, 8, 15, 5, O);
        pD(g, 7, 16, 3, C);
      },
      (g) => {
        puntos(
          g,
          [
            [2, 21],
            [5, 22],
            [14, 21],
            [18, 19],
            [1, 17],
          ],
          O,
        );
        linea(
          g,
          [
            [16, 3],
            [12, 8],
          ],
          O,
        );
      },
    ),
  // Muro de ceniza con brasas abajo.
  w: () =>
    icono(
      F,
      (g) => {
        for (const [x, y] of [
          [1, 9],
          [6, 5],
          [11, 8],
          [16, 4],
          [19, 9],
        ]) {
          pR(g, x, y, x + 4, 19, CENIZA);
          pR(g, x, y, x + 1, 17, '#93817b');
        }
        pR(g, 1, 18, 22, 21, S);
        for (const x of [2, 7, 12, 17, 21])
          poli(
            g,
            [
              [x, 13],
              [x + 2, 18],
              [x - 2, 18],
            ],
            A,
          );
      },
      (g) => {
        for (const x of [2, 7, 12, 17, 21])
          linea(
            g,
            [
              [x, 16],
              [x, 19],
            ],
            O,
          );
        puntos(
          g,
          [
            [4, 3],
            [10, 2],
            [14, 5],
            [21, 2],
          ],
          '#93817b',
        );
      },
    ),
  // Silueta que avanza y deja el camino en llamas.
  e: () =>
    icono(F, (g) => {
      llama(g, 4, 15, 0.7);
      llama(g, 9, 14, 0.9);
      poli(
        g,
        [
          [11, 4],
          [23, 11],
          [11, 19],
          [14, 11],
        ],
        O,
      );
      poli(
        g,
        [
          [14, 8],
          [20, 11],
          [14, 15],
          [16, 11],
        ],
        C,
      );
      pR(g, 1, 20, 17, 21, A);
    }),
  // Tres meteoros sobre anillos.
  r: () =>
    icono(
      F,
      (g) => {
        for (const [x, y, r] of [
          [5, 7, 2],
          [18, 6, 2],
          [12, 11, 3],
        ]) {
          linea(
            g,
            [
              [x + 4, y - 6],
              [x, y],
            ],
            A,
          );
          linea(
            g,
            [
              [x + 5, y - 6],
              [x + 1, y],
            ],
            S,
          );
          pD(g, x, y, r, A);
          pD(g, x, y, r - 1, O);
        }
      },
      (g) => {
        for (const [r, c] of [
          [11, S],
          [7, A],
          [3, O],
        ])
          for (let k = 0; k < 60; k++) {
            const a = (k / 60) * Math.PI * 2;
            puntos(g, [[11.5 + Math.cos(a) * r, 19 + Math.sin(a) * r * 0.35]], c);
          }
        brillo(g, 12, 11, 1, C);
      },
    ),
};

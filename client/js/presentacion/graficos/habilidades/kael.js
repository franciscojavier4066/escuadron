import { linea, pD, pP, pR } from '../pixel.js';
import { arco, icono, poli, puntos } from './trazos.js';

const F = ['#1c0610', '#3d0a1c', '#5e1128'],
  [C, R, S, O] = ['#ffe4e6', '#ff3b5c', '#9f1239', '#ffd166'],
  ACERO = '#e2e8f0';
const gota = (g, x, y, c = R) => {
  poli(
    g,
    [
      [x, y - 5],
      [x + 3, y + 1],
      [x + 3, y + 3],
      [x + 1, y + 5],
      [x - 1, y + 5],
      [x - 3, y + 3],
      [x - 3, y + 1],
    ],
    c,
  );
  pP(g, x - 1, y + 2, C);
};
export default {
  // Tajo en media luna que gotea.
  q: () =>
    icono(F, (g) => {
      poli(
        g,
        [
          [3, 2],
          [12, 3],
          [19, 9],
          [21, 17],
          [17, 21],
          [17, 14],
          [12, 8],
        ],
        R,
      );
      linea(
        g,
        [
          [4, 2],
          [12, 4],
          [18, 10],
          [20, 17],
        ],
        C,
      );
      linea(
        g,
        [
          [7, 5],
          [12, 8],
          [16, 14],
        ],
        S,
      );
      gota(g, 7, 15);
    }),
  // Velo que cubre un escudo.
  w: () =>
    icono(F, (g) => {
      poli(
        g,
        [
          [12, 2],
          [21, 5],
          [20, 13],
          [16, 19],
          [12, 22],
          [7, 19],
          [3, 13],
          [2, 5],
        ],
        S,
      );
      poli(
        g,
        [
          [12, 4],
          [19, 6],
          [18, 13],
          [12, 20],
        ],
        R,
      );
      linea(
        g,
        [
          [4, 6],
          [6, 10],
          [5, 14],
          [8, 18],
        ],
        R,
      );
      linea(
        g,
        [
          [8, 5],
          [9, 10],
          [8, 14],
          [11, 19],
        ],
        C,
      );
      linea(
        g,
        [
          [15, 7],
          [14, 11],
          [16, 14],
        ],
        C,
      );
    }),
  // Daga que baja por la espalda, con estela.
  e: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [4, 20],
            [6, 14],
            [16, 4],
            [19, 7],
            [9, 17],
          ],
          ACERO,
        );
        linea(
          g,
          [
            [5, 18],
            [16, 6],
          ],
          '#ffffff',
        );
        linea(
          g,
          [
            [14, 3],
            [20, 9],
          ],
          O,
        );
        linea(
          g,
          [
            [13, 3],
            [20, 10],
          ],
          O,
        );
        linea(
          g,
          [
            [18, 5],
            [21, 2],
          ],
          S,
        );
        linea(
          g,
          [
            [19, 6],
            [22, 3],
          ],
          S,
        );
      },
      (g) => {
        arco(g, 11, 12, 10, 0.5, 0.68, R, 2);
        arco(g, 11, 12, 10, 0.02, 0.2, R, 2);
        puntos(
          g,
          [
            [3, 22],
            [6, 21],
            [2, 19],
          ],
          R,
        );
      },
    ),
  // Corazón que estalla.
  r: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [12, 8],
            [15, 5],
            [19, 6],
            [20, 10],
            [12, 20],
            [3, 10],
            [4, 6],
            [8, 5],
          ],
          R,
        );
        pR(g, 6, 7, 7, 9, C);
        linea(
          g,
          [
            [12, 8],
            [10, 11],
            [13, 14],
            [11, 19],
          ],
          S,
        );
      },
      (g) => {
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2,
            [c, s] = [Math.cos(a), Math.sin(a)];
          linea(
            g,
            [
              [11.5 + c * 10, 11.5 + s * 10],
              [11.5 + c * 12, 11.5 + s * 12],
            ],
            k % 2 ? O : R,
          );
        }
        pD(g, 1, 1, 0, O);
      },
    ),
};

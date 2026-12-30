import { linea, pD, pR } from '../pixel.js';
import { arco, brillo, icono, poli, puntos } from './trazos.js';

const F = ['#06231a', '#0b3b2a', '#135a3e'],
  [B, O, L, V, S] = ['#ffffff', '#ffd166', '#fef3c7', '#4ade80', '#15803d'];
const cruz = (g, x, y, c = V) => {
  pR(g, x - 1, y - 3, x + 1, y + 3, c);
  pR(g, x - 3, y - 1, x + 3, y + 1, c);
};
export default {
  // Lanza de luz que sale de un sol.
  q: () =>
    icono(
      F,
      (g) => {
        pD(g, 5, 18, 4, O);
        pD(g, 5, 18, 2, L);
        linea(
          g,
          [
            [8, 15],
            [18, 5],
          ],
          L,
        );
        linea(
          g,
          [
            [8, 14],
            [17, 5],
          ],
          O,
        );
        linea(
          g,
          [
            [9, 15],
            [18, 6],
          ],
          O,
        );
        poli(
          g,
          [
            [22, 1],
            [22, 8],
            [15, 1],
          ],
          O,
        );
        poli(
          g,
          [
            [22, 1],
            [21, 5],
            [18, 2],
          ],
          B,
        );
      },
      (g) => {
        puntos(
          g,
          [
            [5, 11],
            [12, 18],
            [1, 13],
            [10, 22],
            [5, 12],
            [11, 18],
          ],
          O,
        );
        brillo(g, 17, 14, 2, V, L);
        brillo(g, 9, 6, 2, V, L);
      },
    ),
  // Dos corazones unidos.
  w: () =>
    icono(
      F,
      (g) => {
        const corazon = (x, y, c, l) => {
          poli(
            g,
            [
              [x, y - 2],
              [x + 2, y - 4],
              [x + 5, y - 3],
              [x + 5, y],
              [x, y + 6],
              [x - 5, y],
              [x - 5, y - 3],
              [x - 2, y - 4],
            ],
            c,
          );
          pR(g, x - 3, y - 2, x - 2, y - 1, l);
        };
        corazon(6, 7, V, L);
        corazon(17, 16, O, B);
      },
      (g) => {
        arco(g, 11.5, 11.5, 9, 0.8, 0.97, L, 2);
        arco(g, 11.5, 11.5, 9, 0.3, 0.47, L, 2);
      },
    ),
  // Gota que limpia, con hojas.
  e: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [12, 1],
            [17, 9],
            [18, 14],
            [15, 18],
            [9, 18],
            [6, 14],
            [7, 9],
          ],
          '#38bdf8',
        );
        poli(
          g,
          [
            [12, 3],
            [12, 16],
            [8, 14],
            [8, 10],
          ],
          '#bae6fd',
        );
        poli(
          g,
          [
            [2, 17],
            [8, 18],
            [11, 22],
            [5, 22],
          ],
          V,
        );
        poli(
          g,
          [
            [21, 17],
            [16, 18],
            [12, 22],
            [18, 22],
          ],
          S,
        );
      },
      (g) => {
        cruz(g, 12, 12, B);
        brillo(g, 3, 6, 2, O);
        brillo(g, 20, 5, 2, O);
      },
    ),
  // Estrella con alas que se levanta.
  r: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [8, 12],
            [1, 5],
            [1, 11],
            [3, 15],
            [8, 17],
          ],
          L,
        );
        poli(
          g,
          [
            [15, 12],
            [22, 5],
            [22, 11],
            [20, 15],
            [15, 17],
          ],
          L,
        );
        linea(
          g,
          [
            [2, 8],
            [7, 14],
          ],
          S,
        );
        linea(
          g,
          [
            [21, 8],
            [16, 14],
          ],
          S,
        );
        poli(
          g,
          [
            [12, 2],
            [14, 9],
            [19, 11],
            [14, 14],
            [12, 21],
            [9, 14],
            [5, 11],
            [9, 9],
          ],
          O,
        );
        pD(g, 12, 11, 2, B);
      },
      (g) => {
        for (const [x, y] of [
          [4, 20],
          [19, 20],
          [12, 23],
        ])
          puntos(
            g,
            [
              [x, y],
              [x, y - 1],
            ],
            V,
          );
        puntos(
          g,
          [
            [5, 2],
            [18, 2],
          ],
          O,
        );
      },
    ),
};

import { linea, pD, pR } from '../pixel.js';
import { arco, brillo, icono, poli } from './trazos.js';

const F = ['#1c130b', '#38260f', '#533a1a'],
  [C, M, T, S] = ['#fdf4e3', '#e7cfa3', '#c08a4a', '#6b4423'],
  [O, A, HOJA] = ['#ffd166', '#ff7a1a', '#4ade80'];
const roca = (g, x, y, r) => {
  poli(
    g,
    [
      [x - r, y + 1],
      [x - r / 2, y - r],
      [x + r / 2, y - r],
      [x + r + 1, y],
      [x + r / 2, y + r + 1],
      [x - r / 2, y + r + 1],
    ],
    T,
  );
  poli(
    g,
    [
      [x - r + 1, y],
      [x - r / 2, y - r],
      [x + r / 2, y - r],
      [x, y],
    ],
    M,
  );
};
export default {
  // Puño de piedra y grieta recta.
  q: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [5, 2],
            [15, 2],
            [17, 5],
            [17, 11],
            [14, 14],
            [6, 14],
            [4, 11],
            [4, 5],
          ],
          T,
        );
        for (const x of [5, 8, 11, 14]) pR(g, x, 8, x + 1, 12, M);
        pR(g, 5, 3, 14, 5, M);
        linea(
          g,
          [
            [5, 7],
            [16, 7],
          ],
          S,
        );
      },
      (g) => {
        linea(
          g,
          [
            [1, 18],
            [6, 17],
            [9, 20],
            [13, 17],
            [17, 20],
            [22, 18],
          ],
          A,
        );
        linea(
          g,
          [
            [1, 19],
            [6, 18],
            [9, 21],
            [13, 18],
            [17, 21],
            [22, 19],
          ],
          O,
        );
      },
    ),
  // Piedra con brotes que gira en su órbita.
  w: () =>
    icono(
      F,
      (g) => {
        roca(g, 11, 12, 5);
        poli(
          g,
          [
            [12, 6],
            [17, 2],
            [17, 6],
          ],
          HOJA,
        );
        poli(
          g,
          [
            [11, 6],
            [6, 3],
            [7, 7],
          ],
          HOJA,
        );
        roca(g, 19, 17, 2);
      },
      (g) => {
        arco(g, 11.5, 12, 10, 0.2, 0.95, M);
        arco(g, 11.5, 12, 10, 0.35, 0.8, C);
      },
    ),
  // Anillos que se hunden hacia el centro.
  e: () =>
    icono(
      F,
      (g) => {
        arco(g, 11.5, 12, 10, 0, 1, T, 2);
        arco(g, 11.5, 12, 6, 0, 1, S, 2);
        pD(g, 11.5, 12, 2, A);
      },
      (g) => {
        for (const [x, y, dx, dy] of [
          [12, 1, 0, 1],
          [12, 23, 0, -1],
          [0, 12, 1, 0],
          [23, 12, -1, 0],
        ]) {
          linea(
            g,
            [
              [x, y],
              [x + dx * 6, y + dy * 6],
            ],
            O,
          );
          linea(
            g,
            [
              [x + dx * 6, y + dy * 6],
              [x + dx * 4 + dy * 2, y + dy * 4 + dx * 2],
            ],
            O,
          );
          linea(
            g,
            [
              [x + dx * 6, y + dy * 6],
              [x + dx * 4 - dy * 2, y + dy * 4 - dx * 2],
            ],
            O,
          );
        }
      },
    ),
  // Tres rocas cada vez más grandes.
  r: () =>
    icono(
      F,
      (g) => {
        roca(g, 4, 5, 2);
        roca(g, 9, 10, 3);
        roca(g, 16, 16, 5);
      },
      (g) => {
        linea(
          g,
          [
            [7, 1],
            [10, 4],
          ],
          O,
        );
        linea(
          g,
          [
            [12, 4],
            [16, 8],
          ],
          O,
        );
        linea(
          g,
          [
            [1, 10],
            [3, 13],
          ],
          O,
        );
        linea(
          g,
          [
            [4, 15],
            [8, 19],
          ],
          O,
        );
        brillo(g, 20, 6, 2, A, O);
        linea(
          g,
          [
            [9, 22],
            [22, 22],
          ],
          A,
        );
      },
    ),
};

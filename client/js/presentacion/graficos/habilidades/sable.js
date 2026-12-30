import { linea, pD, pR } from '../pixel.js';
import { arco, aro, brillo, icono, poli, puntos } from './trazos.js';

const F = ['#0d1220', '#1b2438', '#2c3a56'],
  [B, ACERO, GRIS, S] = ['#ffffff', '#e2e8f0', '#94a3b8', '#475569'],
  [O, A, R] = ['#ffd166', '#ff7a1a', '#ff3b5c'];
const bala = (g, x, y, dx, dy) => {
  linea(
    g,
    [
      [x, y],
      [x + dx * 4, y + dy * 4],
    ],
    O,
  );
  linea(
    g,
    [
      [x, y + 1],
      [x + dx * 4, y + dy * 4 + 1],
    ],
    A,
  );
  pD(g, x + dx * 5, y + dy * 5, 1, ACERO);
};
export default {
  // Tres balas en abanico.
  q: () =>
    icono(
      F,
      (g) => {
        bala(g, 11, 6, 1.7, -0.7);
        bala(g, 12, 11, 1.8, 0);
        bala(g, 11, 16, 1.7, 0.7);
        pR(g, 1, 9, 6, 14, S);
        pR(g, 1, 10, 7, 11, GRIS);
      },
      (g) => {
        linea(
          g,
          [
            [8, 9],
            [10, 7],
          ],
          B,
        );
        linea(
          g,
          [
            [8, 12],
            [10, 12],
          ],
          B,
        );
        linea(
          g,
          [
            [8, 14],
            [10, 16],
          ],
          B,
        );
      },
    ),
  // Nube de humo con la mina abajo.
  w: () =>
    icono(
      F,
      (g) => {
        pD(g, 7, 10, 4, S);
        pD(g, 16, 10, 4, S);
        pD(g, 12, 6, 4, GRIS);
        pD(g, 11, 11, 4, GRIS);
        pD(g, 11, 5, 2, ACERO);
        pR(g, 7, 18, 16, 20, S);
        pR(g, 9, 16, 14, 17, GRIS);
        pR(g, 11, 17, 12, 18, R);
      },
      (g) => {
        arco(g, 7, 10, 3, 0.4, 0.7, ACERO);
        arco(g, 16, 10, 3, 0.6, 0.9, ACERO);
        linea(
          g,
          [
            [6, 13],
            [9, 10],
          ],
          R,
        );
        linea(
          g,
          [
            [6, 10],
            [9, 13],
          ],
          R,
        );
        linea(
          g,
          [
            [14, 13],
            [17, 10],
          ],
          R,
        );
        linea(
          g,
          [
            [14, 10],
            [17, 13],
          ],
          R,
        );
      },
    ),
  // Gancho con su cable.
  e: () =>
    icono(
      F,
      (g) => {
        linea(
          g,
          [
            [22, 22],
            [14, 14],
          ],
          PALO,
        );
        linea(
          g,
          [
            [21, 22],
            [13, 14],
          ],
          O,
        );
        arco(g, 9, 9, 6, 0.2, 0.78, ACERO, 2);
        poli(
          g,
          [
            [7, 1],
            [13, 2],
            [10, 6],
          ],
          ACERO,
        );
        linea(
          g,
          [
            [9, 9],
            [13, 13],
          ],
          GRIS,
        );
        linea(
          g,
          [
            [10, 9],
            [14, 13],
          ],
          ACERO,
        );
        aro(g, 14, 14, 2, O);
      },
      (g) => {
        linea(
          g,
          [
            [15, 6],
            [20, 6],
          ],
          GRIS,
        );
        linea(
          g,
          [
            [17, 9],
            [21, 9],
          ],
          GRIS,
        );
        puntos(
          g,
          [
            [4, 18],
            [6, 20],
            [3, 21],
          ],
          A,
        );
      },
    ),
  // Mira sobre una calavera.
  r: () =>
    icono(
      F,
      (g) => {
        pD(g, 11.5, 10, 5, ACERO);
        pR(g, 9, 14, 14, 17, ACERO);
        pR(g, 8, 9, 10, 11, '#1a1020');
        pR(g, 13, 9, 15, 11, '#1a1020');
        pR(g, 11, 13, 12, 13, S);
        for (const x of [10, 12, 14]) pR(g, x, 16, x, 17, S);
      },
      (g) => {
        aro(g, 11.5, 11.5, 10, R);
        for (const [a, b] of [
          [
            [11, 0],
            [11, 4],
          ],
          [
            [11, 19],
            [11, 23],
          ],
          [
            [0, 11],
            [4, 11],
          ],
          [
            [19, 11],
            [23, 11],
          ],
        ])
          linea(g, [a, b], O);
        puntos(
          g,
          [
            [9, 10],
            [14, 10],
          ],
          R,
        );
      },
    ),
};
const PALO = '#8b5a2b';

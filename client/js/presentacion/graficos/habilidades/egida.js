import { linea, pR } from '../pixel.js';
import { arco, brillo, icono, poli } from './trazos.js';

const F = ['#071a33', '#0c2d57', '#134a80'],
  [B, C, A, S] = ['#f0f9ff', '#7dd3fc', '#38bdf8', '#1d4ed8'],
  [O, ACERO, GRIS] = ['#ffd166', '#e2e8f0', '#94a3b8'];
const escudo = (g, x, y, e = 1) => {
  const p = (l) => l.map(([a, b]) => [x + a * e, y + b * e]);
  poli(
    g,
    p([
      [0, -8],
      [6, -6],
      [6, 1],
      [3, 6],
      [0, 9],
      [-3, 6],
      [-6, 1],
      [-6, -6],
    ]),
    ACERO,
  );
  poli(
    g,
    p([
      [0, -6],
      [4, -4],
      [4, 1],
      [0, 7],
    ]),
    A,
  );
  poli(
    g,
    p([
      [0, -6],
      [0, 7],
      [-4, 1],
      [-4, -4],
    ]),
    C,
  );
};
export default {
  // Escudo que golpea hacia adelante.
  q: () =>
    icono(
      F,
      (g) => {
        escudo(g, 9, 12);
        for (const y of [5, 12, 19])
          poli(
            g,
            [
              [17, y - 3],
              [22, y],
              [17, y + 3],
              [18, y],
            ],
            O,
          );
      },
      (g) => {
        for (const y of [8, 12, 16])
          linea(
            g,
            [
              [0, y],
              [2, y],
            ],
            B,
          );
      },
    ),
  // Proyectil que rebota en el escudo.
  w: () =>
    icono(
      F,
      (g) => {
        arco(g, 3, 12, 12, -0.17, 0.17, ACERO, 3);
        arco(g, 3, 12, 12, -0.17, 0.17, C);
        linea(
          g,
          [
            [22, 3],
            [16, 9],
          ],
          '#ff7a1a',
        );
        linea(
          g,
          [
            [22, 4],
            [17, 9],
          ],
          '#ff7a1a',
        );
        linea(
          g,
          [
            [17, 14],
            [22, 20],
          ],
          O,
        );
        poli(
          g,
          [
            [23, 16],
            [23, 22],
            [17, 22],
          ],
          O,
        );
      },
      (g) => {
        brillo(g, 15, 12, 3, B);
        arco(g, 3, 12, 8, -0.12, 0.12, A);
        arco(g, 3, 12, 5, -0.1, 0.1, S);
      },
    ),
  // Bota de hierro en marcha.
  e: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [7, 2],
            [15, 2],
            [15, 12],
            [21, 15],
            [22, 19],
            [7, 19],
          ],
          GRIS,
        );
        poli(
          g,
          [
            [7, 2],
            [12, 2],
            [12, 13],
            [17, 16],
            [7, 17],
          ],
          ACERO,
        );
        pR(g, 7, 6, 14, 7, O);
        pR(g, 7, 18, 22, 19, O);
        pR(g, 7, 20, 21, 20, '#475569');
      },
      (g) => {
        for (const y of [5, 10, 15])
          linea(
            g,
            [
              [1, y],
              [5, y],
            ],
            C,
          );
        linea(
          g,
          [
            [2, 21],
            [5, 21],
          ],
          B,
        );
      },
    ),
  // Domo sobre una torre.
  r: () =>
    icono(
      F,
      (g) => {
        pR(g, 8, 11, 15, 20, GRIS);
        pR(g, 8, 11, 10, 20, ACERO);
        for (const x of [8, 11, 14]) pR(g, x, 9, x + 1, 11, ACERO);
        poli(
          g,
          [
            [11, 16],
            [13, 16],
            [13, 21],
            [11, 21],
          ],
          S,
        );
        pR(g, 1, 20, 22, 21, O);
      },
      (g) => {
        arco(g, 11.5, 19, 11, 0.5, 1, C, 2);
        arco(g, 11.5, 19, 11, 0.5, 1, B);
        arco(g, 11.5, 19, 8, 0.55, 0.7, A);
        brillo(g, 12, 4, 2, O);
      },
    ),
};

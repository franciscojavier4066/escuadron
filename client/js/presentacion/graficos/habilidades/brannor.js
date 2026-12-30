import { linea, pD, pR } from '../pixel.js';
import { arco, brillo, icono, poli } from './trazos.js';

const F = ['#2a0f0a', '#4a1a0c', '#6e2a10'],
  [C, O, A, ACERO, GRIS] = ['#fff3b0', '#ffd166', '#ff7a1a', '#e2e8f0', '#94a3b8'],
  PALO = '#8b5a2b';
const hacha = (g, x, y) => {
  linea(
    g,
    [
      [x - 6, y + 7],
      [x + 3, y - 2],
    ],
    PALO,
  );
  linea(
    g,
    [
      [x - 5, y + 7],
      [x + 4, y - 2],
    ],
    PALO,
  );
  poli(
    g,
    [
      [x - 1, y - 6],
      [x + 5, y - 7],
      [x + 8, y - 1],
      [x + 7, y + 5],
      [x + 3, y + 1],
    ],
    ACERO,
  );
  linea(
    g,
    [
      [x + 5, y - 6],
      [x + 8, y - 1],
      [x + 7, y + 4],
    ],
    '#ffffff',
  );
  linea(
    g,
    [
      [x, y - 5],
      [x + 3, y],
    ],
    GRIS,
  );
};
export default {
  // Hacha dentro de un giro completo de fuego.
  q: () =>
    icono(F, (g) => {
      arco(g, 11.5, 11.5, 10, 0.05, 0.42, A, 3);
      arco(g, 11.5, 11.5, 10, 0.55, 0.92, A, 3);
      arco(g, 11.5, 11.5, 10, 0.1, 0.42, O);
      arco(g, 11.5, 11.5, 10, 0.6, 0.92, O);
      hacha(g, 11, 11);
    }),
  // Estandarte clavado, con una llama en la tela.
  w: () =>
    icono(F, (g) => {
      pR(g, 6, 2, 7, 21, PALO);
      pR(g, 5, 1, 8, 2, O);
      poli(
        g,
        [
          [8, 3],
          [20, 3],
          [17, 9],
          [20, 15],
          [8, 15],
        ],
        '#c2410c',
      );
      pR(g, 8, 3, 18, 4, A);
      poli(
        g,
        [
          [13, 5],
          [16, 9],
          [15, 13],
          [10, 13],
          [9, 10],
          [11, 9],
        ],
        O,
      );
      poli(
        g,
        [
          [13, 8],
          [14, 11],
          [13, 13],
          [11, 13],
          [11, 11],
        ],
        C,
      );
      pR(g, 3, 20, 11, 21, GRIS);
    }),
  // Yunque que cae sobre el suelo roto.
  e: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [2, 8],
            [7, 6],
            [20, 6],
            [20, 10],
            [15, 11],
            [14, 14],
            [17, 17],
            [5, 17],
            [8, 14],
            [7, 11],
          ],
          GRIS,
        );
        pR(g, 7, 6, 19, 7, ACERO);
        pR(g, 6, 16, 16, 17, '#64748b');
        linea(
          g,
          [
            [1, 21],
            [5, 19],
            [8, 21],
            [12, 19],
            [15, 21],
            [19, 19],
            [22, 21],
          ],
          A,
        );
      },
      (g) => {
        for (const x of [5, 11, 17])
          linea(
            g,
            [
              [x, 0],
              [x, 3],
            ],
            O,
          );
      },
    ),
  // Puño de titán contra el suelo: cuatro ondas en cruz.
  r: () =>
    icono(
      F,
      (g) => {
        for (const p of [
          [
            [9, 9],
            [14, 9],
            [12, 1],
          ],
          [
            [9, 14],
            [14, 14],
            [12, 23],
          ],
          [
            [9, 9],
            [9, 14],
            [0, 12],
          ],
          [
            [14, 9],
            [14, 14],
            [23, 12],
          ],
        ])
          poli(g, p, A);
        pD(g, 12, 12, 5, O);
        pD(g, 12, 12, 3, C);
      },
      (g) => {
        linea(
          g,
          [
            [12, 3],
            [12, 8],
          ],
          C,
        );
        linea(
          g,
          [
            [12, 16],
            [12, 21],
          ],
          C,
        );
        linea(
          g,
          [
            [2, 12],
            [8, 12],
          ],
          C,
        );
        linea(
          g,
          [
            [16, 12],
            [21, 12],
          ],
          C,
        );
        for (const [x, y] of [
          [4, 4],
          [19, 4],
          [4, 19],
          [19, 19],
        ])
          brillo(g, x, y, 1, A, O);
      },
    ),
};

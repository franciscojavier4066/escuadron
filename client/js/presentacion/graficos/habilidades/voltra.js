import { linea, pD, pR } from '../pixel.js';
import { arco, aro, brillo, icono, poli, puntos } from './trazos.js';

const F = ['#0a1030', '#15205a', '#223488'],
  [B, L, C, M] = ['#ffffff', '#e0f2fe', '#7dd3fc', '#6366f1'],
  [O, A] = ['#ffd166', '#ff7a1a'];
const rayo = (g, puntosRayo, c = C) => {
  linea(g, puntosRayo, c);
  linea(
    g,
    puntosRayo.map(([x, y]) => [x + 1, y]),
    B,
  );
};
export default {
  // Arco que salta entre tres puntos.
  q: () =>
    icono(
      F,
      (g) => {
        rayo(g, [
          [4, 18],
          [6, 13],
          [9, 14],
          [11, 7],
        ]);
        rayo(g, [
          [12, 7],
          [14, 12],
          [16, 10],
          [19, 17],
        ]);
        pD(g, 4, 19, 2, M);
        pD(g, 12, 5, 3, O);
        pD(g, 19, 18, 2, M);
      },
      (g) => {
        for (const [x, y] of [
          [4, 19],
          [12, 5],
          [19, 18],
        ])
          brillo(g, x, y, 1, L);
        puntos(
          g,
          [
            [2, 9],
            [21, 9],
            [11, 20],
          ],
          C,
        );
      },
    ),
  // Jaula redonda con barrotes de rayo.
  w: () =>
    icono(
      F,
      (g) => {
        aro(g, 11.5, 11.5, 10, C, 2);
        for (const x of [7, 12, 17])
          rayo(
            g,
            [
              [x, 3],
              [x - 2, 8],
              [x + 1, 12],
              [x - 1, 20],
            ],
            M,
          );
      },
      (g) => {
        for (const [x, y] of [
          [12, 1],
          [22, 12],
          [12, 22],
          [1, 12],
        ])
          brillo(g, x, y, 2, O);
      },
    ),
  // Chispa que salta y su doble punteado.
  e: () =>
    icono(
      F,
      (g) => {
        const forma = [
          [17, 1],
          [11, 11],
          [15, 11],
          [12, 22],
          [22, 8],
          [17, 8],
          [21, 1],
        ];
        poli(g, forma, O);
        linea(
          g,
          [
            [18, 2],
            [13, 10],
          ],
          B,
        );
      },
      (g) => {
        const doble = [
          [7, 3],
          [2, 12],
          [5, 12],
          [3, 20],
          [10, 10],
          [7, 10],
          [10, 3],
          [7, 3],
        ];
        for (let i = 1; i < doble.length; i++) {
          const [x0, y0] = doble[i - 1],
            [x1, y1] = doble[i],
            n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
          for (let k = 0; k <= n; k += 2) puntos(g, [[x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n]], C);
        }
      },
    ),
  // Nube de tormenta con cadena hacia una corona.
  r: () =>
    icono(
      F,
      (g) => {
        pD(g, 7, 6, 4, M);
        pD(g, 15, 6, 4, M);
        pD(g, 11, 4, 4, C);
        pR(g, 4, 7, 18, 9, M);
        rayo(g, [
          [6, 10],
          [4, 14],
          [8, 14],
          [5, 19],
        ]);
        rayo(g, [
          [17, 10],
          [19, 13],
          [15, 14],
          [18, 17],
        ]);
        poli(
          g,
          [
            [7, 22],
            [7, 15],
            [10, 18],
            [12, 14],
            [14, 18],
            [17, 15],
            [17, 22],
          ],
          O,
        );
        pR(g, 8, 21, 16, 21, A);
      },
      (g) => {
        arco(g, 11, 4, 3, 0.5, 0.75, B);
        puntos(
          g,
          [
            [2, 21],
            [21, 20],
            [22, 12],
            [1, 13],
          ],
          C,
        );
      },
    ),
};

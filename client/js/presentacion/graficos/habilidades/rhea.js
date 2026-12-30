import { linea, pD, pR } from '../pixel.js';
import { arco, aro, brillo, icono, poli, puntos } from './trazos.js';

const F = ['#1f1a05', '#3b3209', '#574a10'],
  [C, O, D, V] = ['#fffbeb', '#ffd166', '#b45309', '#84cc16'],
  [ACERO, PALO, A] = ['#e2e8f0', '#8b5a2b', '#ff7a1a'];
export default {
  // Flecha que atraviesa tres aros, cada uno más grande: crece con cada blanco.
  q: () =>
    icono(
      F,
      (g) => {
        pR(g, 1, 11, 18, 12, PALO);
        poli(
          g,
          [
            [23, 12],
            [16, 16],
            [17, 12],
            [16, 8],
          ],
          ACERO,
        );
        poli(
          g,
          [
            [0, 8],
            [4, 8],
            [6, 11],
            [6, 13],
            [4, 16],
            [0, 16],
            [2, 12],
          ],
          V,
        );
      },
      (g) => {
        for (const [x, alto, c] of [
          [7, 4, D],
          [11, 7, A],
          [15, 10, O],
        ])
          for (let k = -40; k <= 40; k++) {
            const a = (k / 40) * Math.PI;
            // La mitad de atrás la tapa la flecha.
            if (Math.cos(a) > -0.2 || Math.abs(Math.sin(a)) * alto > 1.5)
              puntos(g, [[x + Math.cos(a) * 2, 11.5 + Math.sin(a) * alto]], c);
          }
        linea(
          g,
          [
            [18, 11],
            [22, 12],
          ],
          C,
        );
      },
    ),
  // Red con pesas.
  w: () =>
    icono(F, (g) => {
      const n = [
        [12, 1],
        [21, 6],
        [21, 17],
        [12, 22],
        [2, 17],
        [2, 6],
      ];
      for (let k = 0; k < 6; k++) {
        linea(g, [n[k], n[(k + 1) % 6]], O);
        linea(g, [n[k], [12, 12]], C);
        const a = n[k],
          b = n[(k + 1) % 6];
        linea(
          g,
          [
            [(a[0] + 12) / 2, (a[1] + 12) / 2],
            [(b[0] + 12) / 2, (b[1] + 12) / 2],
          ],
          O,
        );
        pD(g, a[0], a[1], 1, ACERO);
      }
      pD(g, 12, 12, 2, A);
    }),
  // Huellas de un paso de lado y la flecha lista.
  e: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [1, 9],
            [8, 3],
            [8, 7],
            [17, 7],
            [17, 11],
            [8, 11],
            [8, 15],
          ],
          V,
        );
        pR(g, 8, 8, 16, 8, C);
        linea(
          g,
          [
            [8, 19],
            [20, 19],
          ],
          PALO,
        );
        poli(
          g,
          [
            [18, 15],
            [23, 19],
            [18, 23],
          ],
          O,
        );
        linea(
          g,
          [
            [6, 17],
            [8, 19],
            [6, 21],
          ],
          A,
        );
      },
      (g) => {
        linea(
          g,
          [
            [19, 7],
            [22, 7],
          ],
          V,
        );
        linea(
          g,
          [
            [19, 10],
            [21, 10],
          ],
          V,
        );
      },
    ),
  // Mira en el suelo y tres haces del cielo.
  r: () =>
    icono(
      F,
      (g) => {
        for (const [x, y, w] of [
          [5, 15, 1],
          [18, 15, 1],
          [11, 18, 2],
        ]) {
          pR(g, x - w, 0, x + w, y, A);
          pR(g, x - w + 1, 0, x + w - 1, y, O);
          pR(g, x, 0, x, y, C);
        }
      },
      (g) => {
        arco(g, 11.5, 18, 10, 0, 0.5, O);
        for (const [x, y] of [
          [5, 16],
          [18, 16],
          [11, 19],
        ])
          brillo(g, x, y, 3, O, '#ffffff');
      },
    ),
};

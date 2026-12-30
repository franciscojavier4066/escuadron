import { linea, pD, pR } from '../pixel.js';
import { arco, aro, brillo, icono, poli, puntos } from './trazos.js';

const F = ['#150a2e', '#2a1454', '#41207c'],
  [B, L, M, S, O] = ['#faf5ff', '#d8b4fe', '#a78bfa', '#6d28d9', '#ffd166'];
const horas = (g, r, c) => {
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    puntos(g, [[11.5 + Math.cos(a) * r, 11.5 + Math.sin(a) * r]], c);
  }
};
export default {
  // Aguja clavada en un blanco, con su eco.
  q: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [21, 1],
            [22, 4],
            [9, 16],
            [6, 18],
            [8, 14],
          ],
          O,
        );
        linea(
          g,
          [
            [8, 15],
            [20, 3],
          ],
          B,
        );
        aro(g, 19, 4, 3, O);
      },
      (g) => {
        arco(g, 7, 17, 4, 0.1, 0.9, M);
        arco(g, 7, 17, 6, 0.15, 0.85, S);
        puntos(g, [[6, 18]], '#ff7a1a');
      },
    ),
  // Burbuja con una bala detenida adentro.
  w: () =>
    icono(
      F,
      (g) => {
        aro(g, 11.5, 11.5, 10, L, 2);
        poli(
          g,
          [
            [7, 9],
            [13, 9],
            [17, 12],
            [13, 15],
            [7, 15],
          ],
          '#ff7a1a',
        );
        pR(g, 7, 10, 12, 11, O);
      },
      (g) => {
        arco(g, 11.5, 11.5, 7, 0.55, 0.7, B, 2);
        puntos(
          g,
          [
            [4, 12],
            [5, 12],
            [18, 17],
            [17, 18],
          ],
          M,
        );
        linea(
          g,
          [
            [9, 18],
            [14, 18],
          ],
          M,
        );
      },
    ),
  // Reloj con flechas hacia adelante.
  e: () =>
    icono(
      F,
      (g) => {
        pD(g, 7, 12, 5, S);
        aro(g, 7, 12, 7, O, 2);
        linea(
          g,
          [
            [7, 8],
            [7, 12],
            [10, 13],
          ],
          B,
        );
        poli(
          g,
          [
            [14, 5],
            [19, 12],
            [14, 19],
            [15, 12],
          ],
          '#ff7a1a',
        );
        poli(
          g,
          [
            [18, 5],
            [23, 12],
            [18, 19],
            [20, 12],
          ],
          O,
        );
      },
      (g) => {
        for (const [x, y] of [
          [4, 2],
          [2, 21],
        ])
          linea(
            g,
            [
              [x, y],
              [x + 8, y],
            ],
            L,
          );
      },
    ),
  // Reloj de arena detenido dentro de la esfera.
  r: () =>
    icono(
      F,
      (g) => {
        poli(
          g,
          [
            [6, 4],
            [18, 4],
            [17, 8],
            [13, 12],
            [17, 16],
            [18, 20],
            [6, 20],
            [7, 16],
            [11, 12],
            [7, 8],
          ],
          L,
        );
        poli(
          g,
          [
            [8, 7],
            [16, 7],
            [12, 11],
          ],
          O,
        );
        poli(
          g,
          [
            [12, 15],
            [16, 19],
            [8, 19],
          ],
          O,
        );
        pR(g, 5, 2, 18, 4, O);
        pR(g, 5, 19, 18, 21, O);
      },
      (g) => {
        horas(g, 11, B);
        for (const [x, y] of [
          [2, 6],
          [21, 17],
        ])
          brillo(g, x, y, 1, M);
      },
    ),
};

import { linea, pD, pP, pR } from './pixel.js';
import { arco, aSvg, brillo, espejo, icono, poli, puntos } from './habilidades/trazos.js';

// Los iconos de los hechizos de D y F, en la misma cuadrícula que los de las habilidades.
const FONDOS = {
  oro: ['#1c1405', '#3f2d08', '#6b4a0c'],
  brasa: ['#240c05', '#4a1a08', '#7a2e0e'],
  verde: ['#04180d', '#0a3a20', '#0f5c33'],
  morado: ['#150a24', '#2e1450', '#4a2280'],
  azul: ['#061426', '#0b2c4f', '#12497d'],
  menta: ['#04191a', '#083a3a', '#0f5a56'],
};
const DIBUJOS = {
  // Rayo que cruza de lado a lado, con su estela.
  destello: () =>
    icono(
      FONDOS.oro,
      (g) => {
        const rayo = [
          [14, 2],
          [5, 13],
          [11, 13],
          [8, 22],
          [19, 9],
          [13, 9],
          [17, 2],
        ];
        poli(g, rayo, '#ffd166');
        linea(
          g,
          [
            [14, 3],
            [7, 12],
            [12, 12],
          ],
          '#fff3b0',
        );
      },
      (g) => {
        pR(g, 1, 7, 4, 7, '#facc15');
        pR(g, 2, 17, 5, 17, '#facc15');
        brillo(g, 20, 4, 2, '#fff3b0');
      },
    ),
  // Puño que rompe el suelo.
  aplastar: () =>
    icono(
      FONDOS.brasa,
      (g) => {
        pR(g, 9, 1, 14, 6, '#c2410c');
        pR(g, 9, 5, 14, 6, '#ffd166');
        pR(g, 6, 7, 17, 15, '#fb923c');
        pR(g, 6, 7, 17, 8, '#fdba74');
        for (const x of [9, 12, 15]) pR(g, x, 11, x, 15, '#9a3412');
        pR(g, 4, 9, 5, 13, '#fb923c');
      },
      (g) => {
        linea(
          g,
          [
            [1, 20],
            [5, 18],
            [9, 20],
            [12, 18],
            [15, 20],
            [19, 18],
            [22, 20],
          ],
          '#fff3b0',
        );
        linea(
          g,
          [
            [3, 16],
            [1, 13],
          ],
          '#ffd166',
        );
        linea(
          g,
          [
            [20, 16],
            [22, 13],
          ],
          '#ffd166',
        );
        linea(
          g,
          [
            [12, 20],
            [11, 22],
          ],
          '#ff7a1a',
        );
      },
    ),
  // Corazón con una cruz.
  curacion: () =>
    icono(
      FONDOS.verde,
      (g) => {
        pD(g, 7.5, 8.5, 4.6, '#22c55e');
        pD(g, 15.5, 8.5, 4.6, '#22c55e');
        poli(
          g,
          [
            [3, 10],
            [20, 10],
            [11.5, 21],
          ],
          '#22c55e',
        );
        pR(g, 5, 6, 6, 8, '#bbf7d0');
        pR(g, 10, 7, 13, 16, '#f0fdf4');
        pR(g, 7, 10, 16, 13, '#f0fdf4');
      },
      (g) => {
        brillo(g, 20, 3, 2, '#86efac');
        brillo(g, 3, 19, 1, '#86efac');
      },
    ),
  // Espada partida que cae.
  extenuacion: () =>
    icono(
      FONDOS.morado,
      (g) => {
        poli(
          g,
          [
            [10, 1],
            [14, 1],
            [14, 8],
            [12, 10],
            [10, 8],
          ],
          '#94a3b8',
        );
        pR(g, 11, 1, 11, 7, '#e2e8f0');
        poli(
          g,
          [
            [9, 12],
            [12, 14],
            [14, 12],
            [14, 17],
            [9, 17],
          ],
          '#94a3b8',
        );
        pR(g, 7, 17, 16, 18, '#c084fc');
        pR(g, 11, 19, 12, 22, '#7c3aed');
      },
      (g) => {
        for (const p of [
          [
            [2, 9],
            [4, 12],
            [6, 9],
          ],
          [
            [2, 13],
            [4, 16],
            [6, 13],
          ],
        ]) {
          linea(g, p, '#d8b4fe');
          linea(g, espejo(p), '#d8b4fe');
        }
      },
    ),
  // Escudo de luz.
  barrera: () =>
    icono(
      FONDOS.oro,
      (g) => {
        poli(
          g,
          [
            [4, 4],
            [12, 1.5],
            [20, 4],
            [20, 12],
            [12, 22],
            [4, 12],
          ],
          '#facc15',
        );
        poli(
          g,
          [
            [6, 6],
            [12, 4],
            [18, 6],
            [18, 12],
            [12, 19],
            [6, 12],
          ],
          '#fef3c7',
        );
        poli(
          g,
          [
            [12, 4],
            [18, 6],
            [18, 12],
            [12, 19],
          ],
          '#fde68a',
        );
        pR(g, 11, 7, 12, 14, '#b45309');
        pR(g, 9, 9, 14, 10, '#b45309');
      },
      (g) => brillo(g, 6, 5, 1, '#ffffff'),
    ),
  // Fantasma que corre.
  fantasmal: () =>
    icono(
      FONDOS.azul,
      (g) => {
        pD(g, 13, 9, 6.6, '#e0f2fe');
        poli(
          g,
          [
            [6.5, 9],
            [19.5, 9],
            [19.5, 20],
            [16, 17],
            [13, 21],
            [10, 17],
            [5, 21],
          ],
          '#e0f2fe',
        );
        pR(g, 17, 8, 19, 16, '#7dd3fc');
        pR(g, 11, 7, 12, 10, '#0b2c4f');
        pR(g, 15, 7, 16, 10, '#0b2c4f');
        pR(g, 13, 13, 14, 14, '#0b2c4f');
      },
      (g) => {
        pR(g, 1, 7, 4, 7, '#7dd3fc');
        pR(g, 0, 11, 4, 11, '#bae6fd');
        pR(g, 1, 15, 3, 15, '#7dd3fc');
      },
    ),
  // Gota limpia que rompe el anillo que la encerraba.
  purificacion: () =>
    icono(
      FONDOS.menta,
      (g) => {
        arco(g, 11.5, 12, 10, 0.05, 0.2, '#64748b', 2);
        arco(g, 11.5, 12, 10, 0.3, 0.45, '#64748b', 2);
        arco(g, 11.5, 12, 10, 0.55, 0.7, '#64748b', 2);
        arco(g, 11.5, 12, 10, 0.8, 0.95, '#64748b', 2);
        pD(g, 11.5, 14, 4.8, '#5eead4');
        poli(
          g,
          [
            [11.5, 3],
            [16, 13],
            [7, 13],
          ],
          '#5eead4',
        );
        pR(g, 9, 13, 9, 16, '#f0fdfa');
        pP(g, 10, 17, '#f0fdfa');
      },
      (g) => {
        puntos(
          g,
          [
            [11, 0],
            [12, 0],
            [23, 11],
            [23, 12],
            [0, 11],
            [0, 12],
          ],
          '#a7f3d0',
        );
        brillo(g, 19, 5, 2, '#ccfbf1');
      },
    ),
};
const hechos = {};
export const iconoHechizo = (id) => (hechos[id] ||= aSvg(DIBUJOS[id]()));

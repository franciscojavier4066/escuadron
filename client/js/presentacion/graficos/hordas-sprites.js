import { MSPR } from './monstruos-sprites.js';
import { PMET, PMETS, PWOOD, PWOODS, PXK, linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Los enemigos de las hordas en pixel art de 24 px, dos cuadros cada uno.
const HUESO = ['#f5f3e7', '#d6d1b8', '#9c957a'],
  HIELO = ['#f0f9ff', '#a5e3fb', '#3b9cc9'];

// Cráneo, costillas, brazos y piernas que caminan. `ojo`: color de la mirada.
function esqueleto(g, f, [luz, medio, sombra], ojo) {
  pR(g, 8, 2, 15, 8, luz);
  pR(g, 14, 3, 15, 8, medio);
  pR(g, 9, 1, 14, 1, luz);
  pR(g, 9, 9, 14, 10, medio);
  pR(g, 9, 5, 10, 6, PXK);
  pR(g, 13, 5, 14, 6, PXK);
  pP(g, 10, 6, ojo);
  pP(g, 13, 6, ojo);
  pP(g, 11, 8, sombra);
  for (const x of [10, 12, 14]) pP(g, x, 10, PXK);
  pR(g, 11, 11, 12, 18, medio);
  for (const y of [12, 14, 16]) {
    pR(g, 8, y, 15, y, luz);
    pP(g, 15, y, sombra);
  }
  pR(g, 9, 18, 14, 18, medio);
  const s = f ? 1 : 0;
  linea(
    g,
    [
      [9, 19],
      [8 - s, 22],
    ],
    luz,
  );
  linea(
    g,
    [
      [14, 19],
      [14 + s, 22],
    ],
    medio,
  );
  pP(g, 7 - s, 22, luz);
  pP(g, 15 + s, 22, medio);
}
const brazo = (g, puntos, [, medio]) => linea(g, puntos, medio);

const FIGURA = {
  // Esqueleto con los brazos estirados hacia ti.
  Eq(g, f) {
    esqueleto(g, f, HUESO, '#ef4444');
    const y = f ? 13 : 15;
    brazo(
      g,
      [
        [7, 12],
        [4, 14],
        [3, y],
      ],
      HUESO,
    );
    brazo(
      g,
      [
        [16, 12],
        [19, 14],
        [20, 28 - y],
      ],
      HUESO,
    );
  },
  // Esqueleto con capucha y arco tensado.
  Ea(g, f) {
    esqueleto(g, f, HUESO, '#facc15');
    pR(g, 7, 0, 16, 2, '#4d5d2f');
    pR(g, 7, 2, 7, 8, '#4d5d2f');
    pR(g, 16, 2, 16, 8, '#384422');
    brazo(
      g,
      [
        [16, 12],
        [19, 13],
      ],
      HUESO,
    );
    linea(
      g,
      [
        [18, 6],
        [21, 9],
        [21, 17],
        [18, 20],
      ],
      PWOOD,
    );
    const x = f ? 14 : 17;
    linea(
      g,
      [
        [18, 6],
        [x, 13],
        [18, 20],
      ],
      '#e7e5d8',
    );
    pR(g, x, 13, 22, 13, PWOODS);
    pP(g, 23, 13, PMET);
  },
  // Esqueleto con casco, escudo redondo y espada.
  Eg(g, f) {
    esqueleto(g, f, HUESO, '#38bdf8');
    pR(g, 7, 0, 16, 3, PMETS);
    pR(g, 7, 0, 14, 1, PMET);
    pR(g, 11, 0, 12, 6, PMETS);
    pR(g, 8, 12, 15, 15, PMETS);
    pR(g, 8, 12, 13, 12, PMET);
    pD(g, 5, 15, 4, '#7f1d1d', '#5b1212');
    pD(g, 5, 15, 1, '#ffd166');
    const s = f ? 2 : 0;
    pR(g, 19, 3 + s, 20, 13 + s, PMET);
    pR(g, 20, 3 + s, 20, 13 + s, PMETS);
    pR(g, 17, 14 + s, 22, 14 + s, '#ffd166');
    pR(g, 19, 15 + s, 20, 16 + s, PWOODS);
  },
  // Esqueleto de hielo con carámbanos en la espalda.
  Eh(g, f) {
    for (const [x, y] of [
      [5, 7],
      [18, 7],
      [4, 11],
      [19, 11],
    ])
      linea(
        g,
        [
          [12, 13],
          [x, y],
        ],
        '#e0f2fe',
      );
    esqueleto(g, f, HIELO, '#1d4ed8');
    for (const x of [8, 11, 14]) pP(g, x, 0, '#ffffff');
    const y = f ? 14 : 17;
    brazo(
      g,
      [
        [7, 13],
        [4, y],
      ],
      HIELO,
    );
    brazo(
      g,
      [
        [16, 13],
        [19, 31 - y],
      ],
      HIELO,
    );
    pP(g, 4, y + 1, '#ffffff');
    pP(g, 19, 32 - y, '#ffffff');
  },
  // Murciélago morado con las alas abiertas o cerradas.
  Mu(g, f) {
    for (const s of [-1, 1])
      for (let k = 0; k < 8; k++) {
        const x = (s < 0 ? 11 : 12) + s * (3 + k),
          y = f ? 7 + Math.round(k * 0.9) : 10 - Math.round(k * 0.7);
        pR(g, x, y, x, y + 6 - Math.floor(k / 2) + (k % 3 === 0 ? 1 : 0), k % 3 === 0 ? '#4c1d95' : '#7c3aed');
      }
    pD(g, 11, 12, 4, '#6d28d9', '#4c1d95');
    pR(g, 12, 9, 15, 14, '#6d28d9');
    pR(g, 8, 5, 9, 8, '#7c3aed');
    pR(g, 14, 5, 15, 8, '#7c3aed');
    pP(g, 9, 7, '#f9a8d4');
    pP(g, 14, 7, '#f9a8d4');
    pR(g, 9, 11, 10, 12, '#fde047');
    pR(g, 13, 11, 14, 12, '#fde047');
    pP(g, 10, 15, '#ffffff');
    pP(g, 13, 15, '#ffffff');
  },
  // Araña de ocho patas con una marca rosa.
  Ar(g, f) {
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const x0 = s < 0 ? 9 : 14,
          m = (k + f) % 2 ? 1 : 0;
        linea(
          g,
          [
            [x0, 10 + k * 2],
            [x0 + s * 5, 5 + k * 4 - m],
            [x0 + s * (7 + m), 9 + k * 4 - m],
          ],
          k % 2 ? '#5b2348' : '#7a2e5f',
        );
      }
    pD(g, 11, 8, 5, '#3b1430', '#240b1d');
    pR(g, 12, 4, 14, 11, '#3b1430');
    pD(g, 11, 15, 3, '#5b2348', '#3b1430');
    pR(g, 12, 13, 14, 17, '#5b2348');
    pR(g, 11, 5, 12, 6, '#f472b6');
    pR(g, 10, 7, 13, 7, '#f472b6');
    pR(g, 11, 8, 12, 9, '#f472b6');
    for (const x of [9, 11, 12, 14]) pP(g, x, 15, '#fef08a');
    pP(g, 10, 19, '#ffffff');
    pP(g, 13, 19, '#ffffff');
  },
  // Escarabajo con caparazón verde y cuerno.
  Es(g, f) {
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const x0 = s < 0 ? 6 : 17,
          m = (k + f) % 2;
        linea(
          g,
          [
            [x0, 10 + k * 3],
            [x0 + s * 3, 9 + k * 4 + m],
            [x0 + s * 4, 12 + k * 4 + m],
          ],
          '#1f2937',
        );
      }
    pD(g, 11, 13, 7, '#059669', '#065f46');
    pD(g, 12, 13, 7, '#059669', '#065f46');
    pR(g, 7, 9, 9, 12, '#6ee7b7');
    pR(g, 11, 7, 12, 20, '#064e3b');
    pR(g, 6, 7, 17, 7, '#064e3b');
    pD(g, 11, 4, 2, '#1f2937');
    pR(g, 12, 2, 14, 6, '#1f2937');
    linea(
      g,
      [
        [11, 2],
        [11, 0],
        [13, 0],
      ],
      '#d1d5db',
    );
    pP(g, 9, 4, '#fbbf24');
    pP(g, 14, 4, '#fbbf24');
  },
  // Demonio rojo con cuernos, cola y tridente.
  Dc(g, f) {
    const s = f ? 1 : 0;
    linea(
      g,
      [
        [8, 17],
        [4, 19],
        [3, 15 + s],
      ],
      '#b91c1c',
    );
    pP(g, 2, 14 + s, '#fca5a5');
    pP(g, 4, 14 + s, '#fca5a5');
    pR(g, 8, 18, 10, 21 - s, '#991b1b');
    pR(g, 13, 18, 15, 20 + s, '#7f1d1d');
    pR(g, 7, 22 - s, 10, 22 - s, '#1f1013');
    pR(g, 13, 21 + s, 16, 21 + s, '#1f1013');
    pR(g, 7, 10, 16, 17, '#dc2626');
    pR(g, 14, 10, 16, 17, '#991b1b');
    pR(g, 7, 16, 16, 18, '#3f1d1d');
    pR(g, 10, 12, 13, 14, '#f87171');
    pD(g, 11, 6, 4, '#ef4444', '#b91c1c');
    pR(g, 12, 3, 15, 9, '#ef4444');
    for (const [x, d] of [
      [8, -1],
      [15, 1],
    ])
      linea(
        g,
        [
          [x, 3],
          [x + d * 2, 2],
          [x + d * 2, 0],
        ],
        '#fde68a',
      );
    pR(g, 9, 6, 10, 6, '#fef08a');
    pR(g, 13, 6, 14, 6, '#fef08a');
    pR(g, 9, 9, 14, 9, PXK);
    pP(g, 10, 9, '#ffffff');
    pP(g, 13, 9, '#ffffff');
    pR(g, 17, 11, 19, 12, '#dc2626');
    pR(g, 20, 5 - s, 20, 21 - s, PWOOD);
    pR(g, 18, 5 - s, 22, 5 - s, PMET);
    for (const x of [18, 20, 22]) pR(g, x, 2 - s, x, 4 - s, PMET);
  },
  // Ánima: velo pálido con ojos huecos y cola de humo.
  An(g, f) {
    pD(g, 11, 8, 6, '#ddd6fe', '#a78bfa');
    pR(g, 12, 3, 16, 13, '#ddd6fe');
    pR(g, 6, 8, 17, 16, '#c4b5fd');
    pR(g, 16, 8, 17, 16, '#8b5cf6');
    for (let x = 6; x <= 17; x++) pR(g, x, 17, x, 18 + (((x + (f ? 2 : 0)) >> 1) % 3), x > 14 ? '#7c3aed' : '#a78bfa');
    pR(g, 8, 7, 9, 10, '#2e1065');
    pR(g, 13, 7, 14, 10, '#2e1065');
    pP(g, 9, 8, '#f0abfc');
    pP(g, 14, 8, '#f0abfc');
    pR(g, 10, 13, 13, f ? 15 : 14, '#2e1065');
    const y = f ? 11 : 13;
    pR(g, 3, y, 5, y + 1, '#ddd6fe');
    pR(g, 18, y, 20, y + 1, '#a78bfa');
  },
};
export function buildHordaSprites() {
  for (const [t, dibujar] of Object.entries(FIGURA))
    MSPR[t] = [0, 1].map((f) => {
      const g = pxGrid(24);
      dibujar(g, f);
      return pCanvas(pOut(g));
    });
}

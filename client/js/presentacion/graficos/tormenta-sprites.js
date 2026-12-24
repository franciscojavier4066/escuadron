import { MSPR } from './monstruos-sprites.js';
import { PXK, linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Figuras de la Cumbre de Tormenta: tres subjefes, la Centella Mayor y el Heraldo del trueno como jefe.
const A0 = '#1e293b',
  A1 = '#334155',
  A2 = '#64748b',
  A3 = '#cbd5e1',
  CO0 = '#7c2d12',
  CO1 = '#c2612c',
  CO2 = '#fdba74',
  Y0 = '#a16207',
  Y1 = '#facc15',
  Y2 = '#fef9c3',
  B0 = '#1e3a8a',
  B1 = '#3b82f6',
  B2 = '#bae6fd',
  M0 = '#3b1f73',
  M1 = '#6d3fd0',
  M2 = '#c4b5fd';

const FIGURAS = {
  // Pilón Cargado: columna de metal con aros de cobre, una esfera que chispea y patas de araña.
  Tp(f) {
    const g = pxGrid(36);
    for (const [x, d] of [
      [12, -7],
      [15, -3],
      [20, 3],
      [23, 7],
    ])
      linea(
        g,
        [
          [x, 27],
          [x + d, 29 - (f ? 1 : 0)],
          [x + d * 1.3, 34],
        ],
        A2,
      );
    pR(g, 11, 13, 24, 28, A1);
    pR(g, 11, 13, 13, 28, A2);
    pR(g, 22, 13, 24, 28, A0);
    for (const y of [14, 18, 25]) {
      pR(g, 9, y, 26, y + 1, CO1);
      pR(g, 9, y, 14, y, CO2);
      pR(g, 23, y + 1, 26, y + 1, CO0);
    }
    pR(g, 14, 21, 16, 22, Y1);
    pR(g, 19, 21, 21, 22, Y1);
    pP(g, 15, 22, PXK);
    pP(g, 20, 22, PXK);
    pR(g, 16, 10, 19, 13, A3);
    pD(g, 17, 6, 4, Y1, Y0);
    pD(g, 16, 5, 1, Y2);
    const chispas = f
      ? [
          [
            [13, 6],
            [9, 4],
            [8, 8],
            [4, 7],
          ],
          [
            [22, 5],
            [26, 8],
            [28, 5],
            [31, 9],
          ],
        ]
      : [
          [
            [13, 5],
            [10, 8],
            [7, 5],
            [5, 9],
          ],
          [
            [22, 7],
            [25, 3],
            [28, 7],
            [31, 4],
          ],
        ];
    for (const c of chispas) linea(g, c, Y2);
    return g;
  },
  // Segador Voltaico: capucha azul sin piernas y una guadaña hecha de rayo.
  Ts(f) {
    const g = pxGrid(36),
      s = f ? 1 : 0;
    for (let y = 12; y <= 32; y++) {
      const w = 5 + Math.floor((y - 12) / 4);
      if (y > 28 && (y + s) % 2) continue;
      pR(g, 15 - w, y, 15 + w, y, B0);
      pR(g, 15 - w, y, 15 - w + 1, y, B1);
      pR(g, 15 + w - 1, y, 15 + w, y, '#172554');
    }
    for (let k = 0; k < 4; k++) pD(g, 9 + k * 4, 32 + ((k + f) % 2), 1, '#172554');
    for (let y = 3; y <= 13; y++) {
      const w = Math.min(7, 2 + (y - 3));
      pR(g, 15 - w, y, 15 + w, y, B0);
      pP(g, 15 - w, y, B1);
      pP(g, 15 - w + 1, y, B1);
    }
    pR(g, 11, 7, 19, 12, '#050a1c');
    pR(g, 12, 9, 13, 10, Y1);
    pR(g, 17, 9, 18, 10, Y1);
    pP(g, 12, 9, Y2);
    pP(g, 17, 9, Y2);
    linea(
      g,
      [
        [15, 15],
        [13, 20],
        [16, 21],
        [14, 27],
      ],
      Y1,
    );
    linea(
      g,
      [
        [27, 6 + s],
        [25, 33],
      ],
      A2,
    );
    linea(
      g,
      [
        [28, 6 + s],
        [26, 33],
      ],
      A3,
    );
    pR(g, 20, 18, 26, 20, B1);
    pD(g, 26, 19, 1, A3);
    for (const [k, c] of [
      [0, Y0],
      [1, Y1],
      [2, Y2],
    ])
      linea(
        g,
        [
          [29, 4 + k + s],
          [24, 1 + k + s],
          [18, 1 + k + s],
          [11, 4 + s],
        ],
        c,
      );
    return g;
  },
  // Supresor de Arco: gólem ancho con dos bobinas en los hombros y un arco morado entre ellas.
  Ta(f) {
    const g = pxGrid(36),
      s = f ? 1 : 0;
    for (const x of [10, 21]) {
      pR(g, x, 27, x + 5, 33, A1);
      pR(g, x, 27, x + 1, 33, A2);
      pR(g, x - 1, 33, x + 6, 34, A0);
    }
    pR(g, 8, 14, 28, 27, A1);
    pR(g, 8, 14, 28, 15, A3);
    pR(g, 26, 16, 28, 27, A0);
    pD(g, 18, 21, 4, M0);
    pD(g, 18, 21, 3, M1);
    pD(g, 18 - s, 20, 1, M2);
    for (const x of [2, 29]) {
      pR(g, x, 17 + s, x + 5, 26 + s, A1);
      pR(g, x, 17 + s, x + 1, 26 + s, A2);
      pR(g, x - 1, 26 + s, x + 6, 30 + s, A2);
      pR(g, x - 1, 30 + s, x + 6, 31 + s, A0);
    }
    for (const x of [5, 27]) {
      for (let k = 0; k < 4; k++) {
        pR(g, x, 6 + k * 2, x + 5, 6 + k * 2, CO1);
        pP(g, x, 6 + k * 2, CO2);
        pR(g, x + 1, 7 + k * 2, x + 4, 7 + k * 2, CO0);
      }
      pD(g, x + 2, 4, 2, M2, M1);
    }
    linea(
      g,
      f
        ? [
            [10, 4],
            [13, 1],
            [16, 5],
            [20, 1],
            [23, 5],
            [27, 4],
          ]
        : [
            [10, 4],
            [13, 6],
            [17, 2],
            [20, 6],
            [24, 2],
            [27, 4],
          ],
      M2,
    );
    pR(g, 13, 8, 23, 14, A2);
    pR(g, 13, 8, 23, 8, A3);
    pR(g, 14, 10, 22, 11, '#0b1020');
    pR(g, 15 + s, 10, 17 + s, 11, M2);
    pR(g, 20, 10, 21, 11, M2);
    return g;
  },
  // Centella Mayor: bola de luz con cara furiosa y rayos que cambian de lugar.
  To(f) {
    const g = pxGrid(36);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.283 + (f ? 0.39 : 0),
        punto = (d, q) => [18 + Math.cos(a + q) * d, 18 + Math.sin(a + q) * d];
      linea(g, [punto(9, 0), punto(12, 0.22), punto(13, -0.1), punto(17, 0.05)], k % 2 ? Y1 : B2);
    }
    pD(g, 18, 18, 10, Y0);
    pD(g, 18, 18, 9, Y1);
    pD(g, 17, 17, 6, '#fde68a');
    pD(g, 16, 15, 3, Y2);
    linea(
      g,
      [
        [11, 13],
        [15, 16],
      ],
      PXK,
    );
    linea(
      g,
      [
        [25, 13],
        [21, 16],
      ],
      PXK,
    );
    pR(g, 12, 16, 14, 18, PXK);
    pR(g, 22, 16, 24, 18, PXK);
    pP(g, 13, 16, B2);
    pP(g, 23, 16, B2);
    pR(g, 13, 22, 23, 24, PXK);
    for (const x of [14, 17, 20]) pR(g, x, 22, x + 1, 22 + (f ? 1 : 0), Y2);
    return g;
  },
  // Heraldo del trueno (jefe): ave de tormenta con corona, alas abiertas y un tambor de trueno en el pecho.
  TH(f) {
    const g = pxGrid(48),
      s = f ? 1 : 0,
      ala = f ? 4 : 0;
    for (const l of [-1, 1]) {
      const X = (d) => 24 + l * d;
      for (let k = 0; k < 6; k++) {
        const x0 = 7 + k * 3,
          alto = 13 - k * 2 + ala * (k > 2 ? 1 : 0.5);
        for (let y = 0; y < 17 - k * 1.5; y++) {
          const c = y < 2 ? Y1 : y < 6 ? B1 : k % 2 ? B0 : '#26479c';
          pR(g, Math.min(X(x0), X(x0 + 2)), Math.round(alto + y), Math.max(X(x0), X(x0 + 2)), Math.round(alto + y), c);
        }
        pP(g, X(x0 + 1), Math.round(alto + 17 - k * 1.5), Y2);
      }
      linea(
        g,
        [
          [X(8), 40],
          [X(9), 44],
        ],
        Y0,
      );
      for (const d of [6, 9, 12])
        linea(
          g,
          [
            [X(9), 43],
            [X(d), 46],
          ],
          Y1,
        );
    }
    for (let y = 15; y <= 41; y++) {
      const w = y < 20 ? 6 + (y - 15) * 0.6 : y < 32 ? 9 : 9 - (y - 31) * 0.6;
      pR(g, Math.round(24 - w), y, Math.round(24 + w), y, '#26479c');
      pR(g, Math.round(24 - w), y, Math.round(24 - w) + 1, y, B1);
      pR(g, Math.round(24 + w) - 1, y, Math.round(24 + w), y, B0);
    }
    pD(g, 24, 28, 7, Y0);
    pD(g, 24, 28, 6, '#f8fafc', A3);
    linea(
      g,
      [
        [26, 23],
        [22, 28],
        [26, 28],
        [22, 33],
      ],
      Y1,
    );
    linea(
      g,
      [
        [27, 23],
        [23, 28],
        [27, 28],
        [23, 33],
      ],
      Y0,
    );
    pD(g, 24, 11 + s, 6, '#26479c', B0);
    pD(g, 22, 9 + s, 2, B1);
    for (const [x, y] of [
      [18, 1],
      [24, -1],
      [30, 1],
    ])
      linea(
        g,
        [
          [x < 24 ? 20 : x > 24 ? 28 : 24, 6 + s],
          [x, y + 2 + s],
        ],
        Y1,
      );
    pR(g, 19, 6 + s, 29, 6 + s, Y1);
    pR(g, 19, 10 + s, 21, 11 + s, Y2);
    pR(g, 27, 10 + s, 29, 11 + s, Y2);
    pP(g, 21, 11 + s, PXK);
    pP(g, 27, 11 + s, PXK);
    pR(g, 22, 12 + s, 26, 13 + s, Y1);
    pR(g, 23, 14 + s, 25, 15 + s, Y0);
    pP(g, 24, 16 + s, Y0);
    return g;
  },
};

export function buildTormentaSprites() {
  for (const [t, dibujar] of Object.entries(FIGURAS)) MSPR[t] = [0, 1].map((f) => pCanvas(pOut(dibujar(f))));
}

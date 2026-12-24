import { MSPR } from './monstruos-sprites.js';
import { PXK, linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Figuras de la Cuenca de Peste: subjefes, brote, colmena y la Larva madre como jefa.
const K = '#22301a',
  M = '#3a4f27',
  L = '#5b7438',
  LL = '#86a04e',
  V0 = '#4d7c0f',
  V1 = '#a3e635',
  V2 = '#ecfccb',
  MAD0 = '#3b2417',
  MAD1 = '#5f3b22',
  MAD2 = '#8a5a34',
  SAV = '#f59e0b',
  AM0 = '#92400e',
  AM1 = '#d97706',
  AM2 = '#fbbf24',
  AM3 = '#fef3c7';

const FIGURAS = {
  // Bomba de Bilis: panza hinchada y transparente con bilis que burbujea, patas cortas y boca cosida.
  Pb(f) {
    const g = pxGrid(36),
      s = f ? 1 : 0;
    for (const x of [9, 24]) {
      pR(g, x, 30, x + 3, 33, M);
      pR(g, x - 1, 33, x + 4, 34, K);
    }
    pD(g, 18, 20, 12 + s, L, M);
    pD(g, 18, 21, 9, V0);
    pR(g, 10, 20 - s, 26, 22, V1);
    pD(g, 18, 23, 7, V1, V0);
    for (const [x, y, r] of [
      [14, 22 - s, 1],
      [21, 25 + s, 1],
      [18, 19 - s, 2],
      [24, 21, 1],
    ])
      pD(g, x, y, r, V2);
    for (const x of [11, 15, 20, 24]) pP(g, x, 13, LL);
    linea(
      g,
      [
        [8, 16],
        [6, 21],
        [8, 26],
      ],
      LL,
    );
    pR(g, 13, 4 - s, 23, 11 - s, L);
    pR(g, 13, 4 - s, 23, 5 - s, LL);
    pR(g, 21, 6 - s, 23, 11 - s, M);
    pR(g, 14, 6 - s, 16, 7 - s, '#fef08a');
    pR(g, 20, 6 - s, 22, 7 - s, '#fef08a');
    pP(g, 15, 7 - s, PXK);
    pP(g, 21, 7 - s, PXK);
    pR(g, 14, 10 - s, 22, 10 - s, '#1a0512');
    for (const x of [15, 18, 21]) pR(g, x, 9 - s, x, 11 - s, '#c4b59a');
    for (const [x, y] of [
      [4, 15],
      [31, 18],
    ]) {
      pD(g, x, y + s, 2, L, M);
      pP(g, x, y + 3 + s, V1);
    }
    return g;
  },
  // Verdugo de Savia: tronco encapuchado con un hacha de corteza que gotea savia.
  Pv(f) {
    const g = pxGrid(36),
      s = f ? 1 : 0;
    for (const [x, d] of [
      [11, -3],
      [16, -1],
      [20, 1],
      [24, 3],
    ])
      linea(
        g,
        [
          [x, 27],
          [x + d, 34],
        ],
        MAD1,
      );
    for (let y = 13; y <= 29; y++) {
      const w = y < 18 ? 8 : 7 - Math.floor((y - 18) / 5);
      pR(g, 17 - w, y, 17 + w, y, MAD1);
      pR(g, 17 + w - 2, y, 17 + w, y, MAD0);
      pP(g, 17 - w, y, MAD2);
    }
    for (const x of [13, 17, 20])
      linea(
        g,
        [
          [x, 15],
          [x + 1, 20],
          [x, 26],
        ],
        MAD0,
      );
    pR(g, 15, 20, 18, 24, SAV);
    pR(g, 16, 25, 16, 27 + s, SAV);
    pP(g, 15, 20, AM3);
    for (let y = 3; y <= 13; y++) {
      const w = Math.min(7, 2 + Math.floor((y - 3) * 0.7));
      pR(g, 17 - w, y, 17 + w, y, M);
      pR(g, 17 + w - 2, y, 17 + w, y, K);
      pP(g, 17 - w, y, LL);
    }
    pR(g, 13, 8, 21, 12, '#120b07');
    pR(g, 14, 9, 15, 10, SAV);
    pR(g, 19, 9, 20, 10, SAV);
    pP(g, 14, 9, AM3);
    pP(g, 19, 9, AM3);
    linea(
      g,
      [
        [14, 4],
        [11, 1],
      ],
      MAD2,
    );
    linea(
      g,
      [
        [20, 4],
        [24, 1],
      ],
      MAD2,
    );
    pP(g, 25, 1, V1);
    pP(g, 10, 1, V1);
    pR(g, 6, 15, 9, 22, MAD1);
    pR(g, 25, 14 - s, 28, 19 - s, MAD1);
    pR(g, 29, 5 - s, 30, 31 - s, MAD2);
    for (let k = 0; k < 9; k++) {
      const w = 4 - Math.abs(k - 4) * 0.5;
      pR(g, 31, 5 + k - s, Math.round(31 + w), 5 + k - s, k < 4 ? '#c4b59a' : '#8f8068');
      pR(g, Math.round(28 - w), 5 + k - s, 28, 5 + k - s, k < 4 ? '#c4b59a' : '#8f8068');
    }
    pP(g, 34, 10 - s, SAV);
    pR(g, 33, 13 - s, 33, 15, SAV);
    return g;
  },
  // Nube Ambulante: masa de esporas con una calavera de hongo dentro.
  Pn(f) {
    const g = pxGrid(36),
      s = f ? 1 : 0;
    for (const [x, y, r] of [
      [8, 20 - s, 5],
      [28, 19 + s, 6],
      [12, 11 + s, 6],
      [24, 10 - s, 6],
      [18, 18, 11],
      [12, 26, 5],
      [24, 27 - s, 5],
    ])
      pD(g, x, y, r, L, M);
    for (const [x, y, r] of [
      [11, 9 + s, 2],
      [23, 8 - s, 2],
      [7, 18 - s, 1],
      [28, 16 + s, 2],
      [17, 9, 2],
    ])
      pD(g, x, y, r, LL);
    pD(g, 18, 17, 6, '#e8dcc0', '#b9a981');
    pR(g, 14, 21, 22, 25, '#d3c49c');
    for (const x of [15, 17, 19, 21]) pR(g, x, 23, x, 25, '#3b3222');
    pD(g, 15, 17, 2, '#17220f');
    pD(g, 21, 17, 2, '#17220f');
    pP(g, 15, 17 - s, V1);
    pP(g, 21, 17 - s, V1);
    pR(g, 18, 20, 18, 21, '#3b3222');
    for (let x = 11; x <= 25; x++) pR(g, x, 11 - Math.round(3 * Math.sqrt(1 - ((x - 18) / 8) ** 2)), x, 12, '#7f1d5a');
    for (const [x, y] of [
      [13, 10],
      [18, 9],
      [22, 11],
    ])
      pR(g, x, y, x + 1, y, '#fbcfe8');
    for (const [x, y] of [
      [4, 10],
      [32, 8],
      [3, 28],
      [32, 29],
      [17, 33],
      [9, 3],
      [27, 2],
    ])
      pP(g, x, y + (f ? -1 : 0), V1);
    return g;
  },
  // Reina Zángano: avispa coronada con abdomen de panal.
  Pr(f) {
    const g = pxGrid(36),
      s = f ? 1 : 0,
      ala = f ? 4 : 0;
    for (const l of [-1, 1])
      for (let k = 0; k < 11; k++) {
        const x = 18 + l * (5 + k),
          y0 = 6 + ala + Math.round(Math.abs(k - 6) * 0.5);
        pR(g, x, y0, x, y0 + 7 - Math.floor(k / 3), k % 3 ? '#cfe8c8' : '#93b98a');
      }
    for (let y = 17; y <= 32; y++) {
      const w = Math.round(6 * Math.sin(((y - 15) / 18) * Math.PI));
      pR(g, 18 - w, y, 18 + w, y, Math.floor(y / 3) % 2 ? AM2 : '#2a1a0a');
      if (Math.floor(y / 3) % 2) pR(g, 18 + Math.max(0, w - 1), y, 18 + w, y, AM1);
    }
    pR(g, 18, 32, 18, 34 + s, '#1f2937');
    pP(g, 18, 35, V1);
    for (const l of [-1, 1])
      for (const y of [16, 19, 22])
        linea(
          g,
          [
            [18 + l * 4, y],
            [18 + l * 8, y + 2],
            [18 + l * 9, y + 5 + s],
          ],
          '#2a1a0a',
        );
    pD(g, 18, 14, 4, AM1, AM0);
    pD(g, 18, 8, 4, AM2, AM1);
    pD(g, 15, 8, 1, '#7f1d1d');
    pD(g, 21, 8, 1, '#7f1d1d');
    pP(g, 15, 7, '#fecaca');
    pP(g, 21, 7, '#fecaca');
    pR(g, 17, 11, 17, 12, '#2a1a0a');
    pR(g, 19, 11, 19, 12, '#2a1a0a');
    pR(g, 14, 3, 22, 4, '#fde047');
    for (const x of [14, 18, 22]) pR(g, x, 1, x, 3, '#fde047');
    pP(g, 18, 3, '#ef4444');
    return g;
  },
  // Larva madre: enorme, coronada de quistes, con huevos que laten bajo la piel.
  PL(f) {
    const g = pxGrid(48),
      s = f ? 1 : 0;
    for (const [x, y, r] of [
      [40, 38 - s, 6],
      [35, 33, 9],
      [28, 28 + s, 12],
      [20, 24, 13],
    ]) {
      pD(g, x, y, r, L, M);
      for (let k = -r + 2; k <= r - 2; k++) pP(g, x + r - 2 - Math.round((k * k) / (r * 2)), y + k, K);
      for (let k = -4; k <= 2; k++) pP(g, x + k, y - r + 2, LL);
    }
    for (const [x, y] of [
      [31, 32],
      [36, 36],
      [27, 36],
      [40, 40],
    ]) {
      pD(g, x, y, 2, V1, V0);
      pP(g, x + (f ? 1 : 0), y, '#3f1d2e');
      pP(g, x - 1, y - 1, V2);
    }
    for (let x = 10; x <= 40; x += 5) {
      const y = x < 26 ? 38 : 42;
      pR(g, x, y - 2, x + 1, y + 2 + ((x + s) % 2), K);
      pP(g, x, y + 3, V0);
    }
    for (const [x, y, r] of [
      [38, 27 - s, 2],
      [31, 18, 3],
      [24, 12 - s, 4],
      [16, 10, 3],
    ]) {
      pD(g, x, y, r, V1, V0);
      pP(g, x - 1, y - 1, V2);
    }
    pD(g, 14, 27, 9, L, M);
    pD(g, 13, 30, 6, '#5b1638');
    pD(g, 13, 30, 4, '#1a0512');
    pD(g, 13, 31, 1 + s, V1);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 6.283;
      pP(g, 13 + Math.cos(a) * 6, 30 + Math.sin(a) * 6, '#fef9c3');
      if (k % 2) pP(g, 13 + Math.cos(a) * 5, 30 + Math.sin(a) * 5, '#fef9c3');
    }
    for (const [x, y] of [
      [7, 21],
      [11, 19],
      [16, 19],
      [20, 22],
    ]) {
      pD(g, x, y, 1, '#fde047');
      pP(g, x, y, '#7f1d1d');
    }
    for (const [x, h] of [
      [8, 8],
      [13, 11],
      [19, 9],
    ])
      linea(
        g,
        [
          [x, 18],
          [x - 1 + s, 18 - Math.floor(h / 2)],
          [x + 1, 18 - h],
        ],
        K,
      );
    for (const [x, y] of [
      [9, 10],
      [14, 7],
      [20, 9],
    ])
      pD(g, x, y, 1, '#facc15');
    pR(g, 11, 36, 11, 40 + s, V1);
    pR(g, 15, 36, 15, 38 + s * 2, V1);
    return g;
  },
  // Brote de raíz: bulbo que late y reparte savia.
  Po(f) {
    const g = pxGrid(32),
      s = f ? 1 : 0;
    for (const [x0, x1, y1] of [
      [14, 5, 29],
      [15, 11, 31],
      [17, 21, 31],
      [18, 27, 29],
    ])
      linea(
        g,
        [
          [x0, 22],
          [(x0 + x1) / 2, 27],
          [x1, y1],
        ],
        MAD1,
      );
    pR(g, 14, 14, 18, 24, MAD1);
    pR(g, 17, 14, 18, 24, MAD0);
    pD(g, 16, 12, 7 + s, '#7f1d3a', '#4c0f24');
    pD(g, 16, 12, 4 + s, '#fb7185');
    pD(g, 16, 12, 2, '#ffe4e6');
    for (const l of [-1, 1]) {
      linea(
        g,
        [
          [16 + l * 3, 20],
          [16 + l * 9, 16 - s],
        ],
        L,
      );
      pD(g, 16 + l * 10, 15 - s, 2, LL, L);
    }
    return g;
  },
  // Colmena: panal con la entrada encendida.
  Pc(f) {
    const g = pxGrid(32),
      s = f ? 1 : 0;
    for (let y = 4; y <= 28; y++) {
      const w = Math.round(11 * Math.sin(((y - 1) / 30) * Math.PI));
      pR(g, 16 - w, y, 16 + w, y, y % 5 ? AM1 : AM0);
      pR(g, 16 + Math.max(0, w - 3), y, 16 + w, y, AM0);
      if (y % 5 === 1) pR(g, 16 - w, y, 16, y, AM2);
    }
    pD(g, 16, 18, 4, '#1c0f05');
    pD(g, 16, 18, 1 + s, AM2);
    for (const [x, y] of [
      [9, 12],
      [21, 11],
      [23, 21],
      [9, 23],
    ]) {
      pR(g, x, y, x + 1, y + 1, '#2a1a0a');
      pP(g, x, y, AM3);
    }
    pR(g, 11, 29, 21, 30, MAD0);
    for (const [x, y] of f
      ? [
          [3, 9],
          [28, 14],
        ]
      : [
          [4, 14],
          [27, 8],
        ]) {
      pR(g, x, y, x + 1, y, '#2a1a0a');
      pP(g, x, y - 1, '#e2e8f0');
    }
    return g;
  },
};

export function buildPesteSprites() {
  for (const [t, dibujar] of Object.entries(FIGURAS)) MSPR[t] = [0, 1].map((f) => pCanvas(pOut(dibujar(f))));
}

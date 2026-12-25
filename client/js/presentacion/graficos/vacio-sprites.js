import { MSPR } from './monstruos-sprites.js';
import { PXK, linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Figuras de la Grieta del Vacío: tres subjefes, la Singularidad Menor, la fisura y el Devorador del vacío como jefe.
const N0 = '#0b0618',
  N1 = '#33206b',
  M0 = '#5634a6',
  M1 = '#8257e6',
  M2 = '#a78bfa',
  M3 = '#ede9fe',
  F1 = '#e879f9',
  F2 = '#fae8ff',
  H0 = '#312e5c',
  H1 = '#5b5894',
  H2 = '#9b98d0',
  C1 = '#22d3ee',
  C2 = '#cffafe';

const FIGURAS = {
  // Espectro de Falla: cuerpo partido en dos por una grieta de luz, garras largas.
  Vf(f) {
    const g = pxGrid(36),
      s = f ? 1 : 0;
    for (let y = 4; y <= 32; y++) {
      const w = y < 12 ? 4 + Math.floor((y - 4) / 2) : y < 24 ? 8 : 8 - Math.floor((y - 23) / 2),
        corte = 17 + [0, 1, 2, 1, 0, -1, -2, -1][y % 8];
      if (y > 27 && (y + f) % 2) continue;
      pR(g, 17 - w - 1, y, corte - 2, y, M0);
      pR(g, corte + 2, y + s, 18 + w + 1, y + s, N1);
      pP(g, 17 - w - 1, y, M2);
      pP(g, corte - 2, y, M1);
      pP(g, corte + 2, y + s, M1);
      pP(g, corte, y, y % 3 ? F1 : F2);
    }
    pR(g, 11, 10, 13, 12, M3);
    pR(g, 22, 10 + s, 24, 12 + s, M3);
    pP(g, 12, 11, PXK);
    pP(g, 23, 11 + s, PXK);
    for (const l of [-1, 1]) {
      const X = (d) => 17.5 + l * d;
      linea(
        g,
        [
          [X(8), 16],
          [X(13), 20 - s],
          [X(14), 25 - s],
        ],
        M1,
      );
      for (const d of [11, 14, 17])
        linea(
          g,
          [
            [X(14), 25 - s],
            [X(d), 30 - s],
          ],
          M3,
        );
    }
    return g;
  },
  // Ancla Nula: ancla de hierro con un ojo en el aro y cadenas rotas que flotan.
  Va(f) {
    const g = pxGrid(36),
      s = f ? 1 : 0;
    pD(g, 18, 7, 6, H1, H0);
    pD(g, 18, 7, 4, N0);
    pD(g, 18, 7, 3, M1);
    pD(g, 18 - s, 7, 1, F2);
    pR(g, 15, 13, 21, 29, H1);
    pR(g, 15, 13, 16, 29, H2);
    pR(g, 20, 13, 21, 29, H0);
    pR(g, 8, 15, 28, 18, H1);
    pR(g, 8, 15, 28, 15, H2);
    pR(g, 8, 18, 28, 18, H0);
    for (let k = -13; k <= 13; k++) {
      const y = 31 - Math.round((k * k) / 18);
      pR(g, 18 + k, y - 2, 18 + k, y + 1, k < 0 ? H2 : H1);
      pP(g, 18 + k, y + 2, H0);
    }
    for (const l of [-1, 1]) {
      pR(g, 18 + l * 14 - 2, 17, 18 + l * 14 + 2, 19, H2);
      pR(g, 18 + l * 14 - 1, 15, 18 + l * 14 + 1, 16, H2);
      for (let k = 0; k < 3; k++) pD(g, 18 + l * (12 + k * 2), 13 - k * 4 + (k % 2 ? s : -s), 1, k % 2 ? M2 : H2);
    }
    for (const y of [21, 25]) pR(g, 17, y, 19, y + 1, F1);
    return g;
  },
  // Eco Devorador: una boca enorme dentro de ondas de sonido.
  Ve(f) {
    const g = pxGrid(36);
    for (const [r, c] of f
      ? [
          [16, M0],
          [13, M1],
        ]
      : [
          [15, M1],
          [12, M0],
        ])
      for (let k = 0; k < 70; k++) {
        const a = (k / 70) * 6.283;
        if (Math.floor(k / 7) % 2) pP(g, 18 + Math.cos(a) * r, 18 + Math.sin(a) * r, c);
      }
    pD(g, 18, 18, 11, N1);
    pD(g, 17, 17, 10, M0);
    pD(g, 18, 20, 7, N0);
    pR(g, 11, 13, 25, 15, M0);
    for (const x of [12, 15, 18, 21, 24]) {
      pR(g, x - 1, 16, x, 18, M3);
      pP(g, x, 19, M3);
      pR(g, x - 1, 25 + (f ? 0 : 1), x, 26 + (f ? 0 : 1), M3);
    }
    pD(g, 18, 22, 2, F1, M1);
    for (const [x, y] of [
      [11, 9],
      [18, 7],
      [25, 9],
    ]) {
      pD(g, x, y + 2, 2, F2);
      pP(g, x + (f ? 1 : 0), y + 2, PXK);
    }
    return g;
  },
  // Singularidad Menor: agujero negro con disco de luz que gira.
  Vs(f) {
    const g = pxGrid(36);
    const disco = (frente) => {
      for (let k = 0; k < 160; k++) {
        const a = (k / 160) * 6.283,
          y = Math.sin(a);
        if (y > 0 !== frente) continue;
        for (const [r, c] of [
          [17, M1],
          [15.5, F1],
          [14, F2],
          [12.5, C1],
        ])
          if ((k + (f ? 4 : 0)) % 8 < 6) pP(g, 18 + Math.cos(a) * r, 18 + y * r * 0.36 + Math.cos(a) * 3, c);
      }
    };
    disco(false);
    pD(g, 18, 18, 10, M2, M1);
    pD(g, 18, 18, 9, N0);
    pD(g, 15, 15, 1, M0);
    disco(true);
    for (const x of [14, 21]) {
      pR(g, x, 13, x + 1, 15, C2);
      pP(g, x + (f ? 1 : 0), 14, C1);
    }
    return g;
  },
  // Fisura: rasgadura vertical con luz adentro y pedazos de suelo alrededor.
  Vg(f) {
    const g = pxGrid(30);
    for (let y = 2; y <= 27; y++) {
      const w = Math.max(0, Math.round(6 * Math.sin(((y - 2) / 25) * 3.14) + (y % 3 === f ? 1 : 0))),
        c = 15 + [0, 1, 1, 0, -1, -1][y % 6];
      pR(g, c - w - 1, y, c + w + 1, y, M1);
      pR(g, c - w, y, c + w, y, N0);
      if (w > 2) pR(g, c - 1, y, c, y, (y + f) % 4 ? F1 : F2);
    }
    for (const [x, y, r] of [
      [4, 10, 1],
      [26, 7, 1],
      [5, 21, 2],
      [25, 19, 2],
    ])
      pD(g, x, y + (f ? 1 : 0), r, H1, H0);
    return g;
  },
  // Devorador del vacío (jefe): gusano con coraza, corona de cuernos, tres pares de ojos y una boca circular.
  VD(f) {
    const g = pxGrid(48),
      s = f ? 1 : 0;
    for (let k = 5; k >= 0; k--) {
      const x = 24 + Math.sin(k * 1.1 + (f ? 0.35 : 0)) * 8,
        y = 26 + k * 3.4,
        r = 10 - k;
      pD(g, Math.round(x), Math.round(y), r, k % 2 ? M0 : N1, N0);
      pR(g, Math.round(x) - r + 2, Math.round(y) - r + 1, Math.round(x) + r - 3, Math.round(y) - r + 2, M1);
    }
    for (const l of [-1, 1]) {
      const X = (d) => 24 + l * d;
      for (const [d0, d1, y0, y1] of [
        [8, 16, 10, 1],
        [11, 21, 15, 8],
        [12, 22, 20, 17],
      ])
        for (let q = 0; q < 3; q++)
          linea(
            g,
            [
              [X(d0), y0 + q],
              [X((d0 + d1) / 2 + 2), (y0 + y1) / 2 + q + 1],
              [X(d1), y1],
            ],
            q ? H1 : M3,
          );
      linea(
        g,
        [
          [X(11), 25],
          [X(19), 28 + s],
          [X(20), 35 + s],
          [X(16), 38 + s],
        ],
        M1,
      );
      linea(
        g,
        [
          [X(11), 26],
          [X(18), 29 + s],
          [X(19), 35 + s],
        ],
        M2,
      );
    }
    pD(g, 24, 17, 13, N1);
    pD(g, 23, 16, 12, M0);
    pR(g, 17, 5, 29, 6, M1);
    pR(g, 22, 4, 26, 12, M1);
    pR(g, 23, 4, 24, 12, M2);
    for (const l of [-1, 1])
      for (const [d, y] of [
        [5, 9],
        [8, 13],
        [9, 18],
      ]) {
        pR(g, 24 + l * d - 1, y, 24 + l * d + 1, y + 1, F1);
        pP(g, 24 + l * d + (f ? 0 : l), y, F2);
      }
    pD(g, 24, 20, 6, M2, M1);
    pD(g, 24, 20, 5, N0);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.283 + (f ? 0.3 : 0);
      linea(
        g,
        [
          [24 + Math.cos(a) * 5, 20 + Math.sin(a) * 5],
          [24 + Math.cos(a) * 3, 20 + Math.sin(a) * 3],
        ],
        M3,
      );
    }
    pD(g, 24, 20, 1, C1);
    return g;
  },
};

export function buildVacioSprites() {
  for (const [t, dibujar] of Object.entries(FIGURAS)) MSPR[t] = [0, 1].map((f) => pCanvas(pOut(dibujar(f))));
}

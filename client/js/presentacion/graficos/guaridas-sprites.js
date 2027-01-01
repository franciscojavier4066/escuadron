import { MSPR } from './monstruos-sprites.js';
import { PXK, linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Figuras de los jefes mayores de las guaridas.
// Curva gruesa: discos a lo largo de varios puntos, del grueso `r0` al `r1`.
function tubo(g, puntos, r0, r1, c, sombra) {
  const pasos = 14;
  for (let i = 1; i < puntos.length; i++)
    for (let k = 0; k <= pasos; k++) {
      const u = (i - 1 + k / pasos) / (puntos.length - 1),
        [x0, y0] = puntos[i - 1],
        [x1, y1] = puntos[i];
      pD(g, x0 + ((x1 - x0) * k) / pasos, y0 + ((y1 - y0) * k) / pasos, Math.round(r0 + (r1 - r0) * u), c, sombra);
    }
}
const espejo = (fn) => [-1, 1].forEach(fn);

const FIGURAS = {
  // Hidra: cuerpo de pantano con tres cuellos; la cabeza del centro, más grande.
  PH(f) {
    const g = pxGrid(56),
      s = f ? 1 : 0,
      V = '#4d7c0f',
      VD = '#2f4d0c',
      VL = '#84cc16',
      PAN = '#d9e8a0',
      cabeza = (x, y, r, l) => {
        pD(g, x, y, r, V, VD);
        pR(g, x - r + 1, y - r + 1, x + r - 2, y - r + 1, VL);
        pR(g, x - 2 + l * 2, y + r - 2, x + 2 + l * 2, y + r + 2, V);
        pR(g, x - 1 + l * 2, y + r + 1, x + 1 + l * 2, y + r + 1, '#3f0d1f');
        pP(g, x - 2 + l * 2, y + r + 2, '#fff7d6');
        pP(g, x + 2 + l * 2, y + r + 2, '#fff7d6');
        for (const d of [-2, 2]) {
          pR(g, x + d, y - 1, x + d + (d < 0 ? 1 : 0), y, '#fde047');
          pP(g, x + d, y, '#7f1d1d');
        }
        for (const d of [-r + 1, 0, r - 1])
          linea(
            g,
            [
              [x + d, y - r],
              [x + d * 1.5, y - r - 4],
            ],
            '#c2d98a',
          );
      };
    tubo(
      g,
      [
        [40, 44],
        [50, 46],
        [53, 38 + s],
      ],
      4,
      1,
      V,
      VD,
    );
    pD(g, 28, 41, 12, V, VD);
    pD(g, 28, 43, 8, PAN);
    for (let y = 37; y <= 50; y += 3) pR(g, 21, y, 35, y, '#a8bd68');
    espejo((l) => {
      pD(g, 28 + l * 12, 47, 5, V, VD);
      for (const k of [-3, 0, 3]) pP(g, 28 + l * 12 + k, 53, '#fff7d6');
      tubo(
        g,
        [
          [28 + l * 7, 34],
          [28 + l * 17, 28],
          [28 + l * 17, 17 + l * s],
        ],
        4,
        3,
        V,
        VD,
      );
      cabeza(28 + l * 18, 13 + l * s, 5, l);
    });
    tubo(
      g,
      [
        [28, 33],
        [26, 24],
        [28, 15 - s],
      ],
      5,
      4,
      V,
      VD,
    );
    for (let y = 18; y <= 32; y += 3) pR(g, 26, y, 29, y, PAN);
    cabeza(28, 10 - s, 6, 0);
    for (const [x, y] of [
      [18, 40],
      [37, 38],
      [22, 33],
    ])
      pD(g, x, y, 1, '#c4f05a');
    return g;
  },
  // Leviatán: serpiente marina enroscada, con aletas de hielo y las fauces abiertas.
  GL(f) {
    const g = pxGrid(56),
      s = f ? 1 : 0,
      A = '#1d5f93',
      AD = '#123f66',
      AL = '#4fb3e8',
      H = '#e0f2fe',
      HI = '#9bdcfb';
    tubo(
      g,
      [
        [46, 30],
        [52, 22 + s],
        [47, 12 + s],
      ],
      4,
      1,
      A,
      AD,
    );
    for (const [x, y] of [
      [44, 9],
      [47, 7],
      [51, 9],
    ])
      linea(
        g,
        [
          [47, 13 + s],
          [x, y + s],
        ],
        HI,
      );
    for (let a = 0; a < 6.28; a += 0.05) pD(g, 28 + Math.cos(a) * 18, 42 + Math.sin(a) * 7, 5, A, AD);
    for (let a = 0.3; a < 2.9; a += 0.32)
      pR(
        g,
        28 + Math.round(Math.cos(a) * 18) - 1,
        44 + Math.round(Math.sin(a) * 7),
        28 + Math.round(Math.cos(a) * 18) + 1,
        47 + Math.round(Math.sin(a) * 7),
        H,
      );
    for (let k = 0; k < 7; k++)
      linea(
        g,
        [
          [12 + k * 5.3, 36 - (k % 2)],
          [11 + k * 5.3, 30 - (k % 2) * 2],
        ],
        HI,
      );
    tubo(
      g,
      [
        [18, 40],
        [17, 30],
        [25, 22],
        [26, 16 - s],
      ],
      7,
      6,
      A,
      AD,
    );
    for (const [x, y] of [
      [20, 36],
      [20, 32],
      [22, 28],
      [26, 25],
    ])
      pR(g, x, y, x + 5, y + 1, H);
    for (const [x, y, x1, y1] of [
      [11, 34, 5, 31],
      [11, 29, 4, 24],
      [15, 23, 8, 16],
      [19, 17, 13, 9],
    ]) {
      linea(
        g,
        [
          [x, y],
          [x1, y1 + s],
        ],
        HI,
      );
      linea(
        g,
        [
          [x, y + 1],
          [x1 + 2, y1 + 2 + s],
        ],
        AL,
      );
    }
    pD(g, 28, 13 - s, 7, A, AD);
    pR(g, 30, 9 - s, 42, 13 - s, A);
    pR(g, 30, 9 - s, 42, 9 - s, AL);
    pR(g, 41, 10 - s, 43, 13 - s, AD);
    pR(g, 29, 14 - s, 40, 17 + s, '#0b2036');
    pR(g, 28, 18 + s, 39, 20 + s, A);
    pR(g, 28, 20 + s, 38, 20 + s, AD);
    for (const x of [33, 36, 39, 42]) pR(g, x, 14 - s, x, 15 - s, '#ffffff');
    for (const x of [32, 35, 38]) pR(g, x, 16 + s, x, 17 + s, '#ffffff');
    pR(g, 30, 10 - s, 32, 11 - s, '#22d3ee');
    pP(g, 31, 11 - s, PXK);
    for (const [x, y] of [
      [24, 2],
      [28, 0],
      [32, 3],
    ])
      linea(
        g,
        [
          [27, 8 - s],
          [x, y],
        ],
        H,
      );
    return g;
  },
  // Ave del Trueno: alas abiertas con las puntas encendidas y un rayo en el pecho.
  TA(f) {
    const g = pxGrid(56),
      u = f ? 7 : 0,
      B = '#33406b',
      BD = '#212a4a',
      BL = '#5d70ad',
      O = '#facc15',
      OL = '#fef9c3';
    espejo((l) => {
      for (let k = 0; k < 21; k++) {
        const x = 28 + l * (6 + k),
          y0 = 20 - Math.round(Math.sin((k / 20) * 2.2) * 9) + Math.round((u * k) / 20),
          largo = 15 - Math.round(k * 0.35) + (k % 4 === 3 ? 4 : 0);
        for (let y = y0; y <= y0 + largo; y++) pP(g, x, y, y < y0 + 2 ? BL : y > y0 + largo - 3 ? O : y > y0 + 7 ? BD : B);
      }
      linea(
        g,
        [
          [28 + l * 4, 42],
          [28 + l * 5, 48],
          [28 + l * 8, 51],
        ],
        O,
      );
      linea(
        g,
        [
          [28 + l * 5, 48],
          [28 + l * 3, 51],
        ],
        O,
      );
    });
    for (let k = -5; k <= 5; k++) pR(g, 28 + k, 38, 28 + k, 46 + (k % 2 ? 2 : 5) - Math.abs(k), k % 2 ? B : O);
    pD(g, 28, 30, 10, B, BD);
    pD(g, 28, 31, 6, '#dbe4ff');
    linea(
      g,
      [
        [30, 25],
        [26, 31],
        [30, 31],
        [26, 38],
      ],
      O,
    );
    linea(
      g,
      [
        [31, 25],
        [27, 31],
        [31, 31],
        [27, 38],
      ],
      '#ca8a04',
    );
    pD(g, 28, 15, 6, '#eef2ff', '#b9c4ea');
    for (const [x, y] of [
      [22, 4],
      [26, 2],
      [30, 2],
      [34, 4],
    ])
      linea(
        g,
        [
          [28, 10],
          [x, y],
        ],
        O,
      );
    pR(g, 24, 14, 25, 15, '#38bdf8');
    pR(g, 31, 14, 32, 15, '#38bdf8');
    linea(
      g,
      [
        [22, 12],
        [26, 13],
      ],
      BD,
    );
    linea(
      g,
      [
        [34, 12],
        [30, 13],
      ],
      BD,
    );
    pR(g, 26, 17, 30, 19, O);
    pR(g, 27, 20, 29, 21, '#ca8a04');
    pP(g, 28, 22, '#ca8a04');
    for (const [x, y] of f
      ? [
          [6, 8],
          [50, 44],
          [12, 48],
        ]
      : [
          [49, 8],
          [7, 42],
          [44, 50],
        ]) {
      linea(
        g,
        [
          [x, y],
          [x + 2, y + 2],
          [x, y + 3],
          [x + 2, y + 6],
        ],
        OL,
      );
    }
    return g;
  },
  // Ojo de la Nada: un ojo enorme rodeado de piedra rota y tentáculos.
  VO(f) {
    const g = pxGrid(56),
      s = f ? 1 : 0,
      M = '#3b1d66',
      MD = '#22103f',
      ML = '#7c4cc4',
      R = '#e879f9';
    for (let k = 0; k < 8; k++) {
      const a = 0.25 + (k / 7) * 2.65,
        o = ((k + s) % 2 ? 1 : -1) * 3;
      tubo(
        g,
        [
          [28 + Math.cos(a) * 13, 26 + Math.sin(a) * 13],
          [28 + Math.cos(a) * 19 + o, 27 + Math.sin(a) * 19],
          [28 + Math.cos(a) * 24 - o, 28 + Math.sin(a) * 25],
        ],
        3,
        1,
        M,
        MD,
      );
    }
    pD(g, 28, 25, 18, M, MD);
    for (let a = 3.4; a < 6; a += 0.06) pP(g, 28 + Math.cos(a) * 17, 25 + Math.sin(a) * 17, ML);
    for (let y = -10; y <= 10; y++) {
      const w = Math.round(15 * Math.sqrt(1 - (y / 11) ** 2));
      pR(g, 28 - w, 25 + y, 28 + w, 25 + y, y > 5 ? '#d3bfe8' : '#f5ecff');
    }
    for (const p of [
      [
        [14, 25],
        [18, 23],
        [21, 24],
      ],
      [
        [15, 29],
        [19, 28],
      ],
      [
        [42, 24],
        [38, 26],
        [36, 25],
      ],
      [
        [41, 20],
        [37, 21],
      ],
    ])
      linea(g, p, '#f472b6');
    pD(g, 28, 25, 8, '#a21caf', '#6b1180');
    for (let k = 0; k < 12; k++) pP(g, 28 + Math.cos(k * 0.52) * 7, 25 + Math.sin(k * 0.52) * 7, R);
    pR(g, 27 - s, 19, 29 + s, 31, '#0a0314');
    pR(g, 26 - s, 22, 30 + s, 28, '#0a0314');
    pD(g, 24, 21, 1, '#ffffff');
    espejo((l) => {
      for (let k = 0; k < 3; k++)
        linea(
          g,
          [
            [28 + l * (4 + k * 5), 9 + k * 2],
            [28 + l * (6 + k * 7), 2 + k * 3],
          ],
          ML,
        );
    });
    linea(
      g,
      [
        [28, 7],
        [28, 1],
      ],
      ML,
    );
    for (const [x, y, r] of [
      [5, 13 + s, 2],
      [50, 11 - s, 2],
      [4, 36 - s, 1],
      [51, 38 + s, 1],
      [47, 3 + s, 1],
    ]) {
      pD(g, x, y, r, '#5a4a95', '#3a2d6b');
      pP(g, x - 1, y - 1, '#9a8bd0');
    }
    return g;
  },
  // Primer Vampiro: señor pálido de capa alta con alas de murciélago.
  XP(f) {
    const g = pxGrid(56),
      u = f ? 3 : 0,
      N = '#1f1320',
      C = '#9f1239',
      CD = '#6b0c28',
      CL = '#f43f5e',
      P = '#eadfe2',
      PD = '#b9a3ad',
      O = '#fbbf24';
    espejo((l) => {
      for (let k = 0; k < 18; k++) {
        const x = 28 + l * (9 + k),
          y0 = 17 - Math.round(Math.sin(k / 6) * 7) + Math.round((u * k) / 17),
          y1 = 37 - Math.round(k * 0.7) - Math.round(Math.abs(Math.sin((k / 17) * 9.42)) * -4) + Math.round((u * k) / 17);
        pR(g, x, y0, x, y1, '#5b1030');
        pR(g, x, y0, x, y0 + 1, '#3a0a1f');
      }
      for (const k of [6, 12])
        linea(
          g,
          [
            [28 + l * 9, 17],
            [28 + l * (9 + k), 36 - k * 0.6 + u],
          ],
          '#3a0a1f',
        );
      linea(
        g,
        [
          [28 + l * 26, 15 + u],
          [28 + l * 27, 10 + u],
        ],
        PD,
      );
    });
    for (let y = 20; y <= 50; y++) {
      const w = 9 + Math.round((y - 20) * 0.22);
      pR(g, 28 - w, y, 28 + w, y, N);
      pR(g, 28 - w, y, 28 - w + 2, y, C);
      pR(g, 28 + w - 2, y, 28 + w, y, CD);
    }
    for (let x = 13; x <= 43; x += 5) pR(g, x, 51, x + 2, 52 + ((x + f) % 2), CD);
    pR(g, 24, 22, 32, 40, '#3b2a3e');
    pR(g, 26, 22, 30, 28, '#f8f1f3');
    pD(g, 28, 24, 2, CL, C);
    for (const y of [31, 34, 37]) pP(g, 28, y, O);
    pR(g, 22, 41, 34, 42, O);
    espejo((l) => {
      for (let k = 0; k < 6; k++) pR(g, 28 + l * (5 + k), 10 - k, 28 + l * (5 + k), 21, k > 3 ? CD : C);
      pR(g, 28 + l * 12 - 1, 28, 28 + l * 12 + 1, 36, N);
      pD(g, 28 + l * 12, 38, 2, P, PD);
      for (const d of [-2, 0, 2]) pP(g, 28 + l * 12 + d, 41, '#fff7f0');
    });
    pD(g, 28, 13, 6, P, PD);
    for (let k = -6; k <= 6; k++) pR(g, 28 + k, 6, 28 + k, 10 - Math.round(Math.abs(Math.abs(k) - 3) * 0.7), '#2a1a2e');
    pP(g, 28, 11, '#2a1a2e');
    pR(g, 24, 13, 26, 13, CL);
    pR(g, 30, 13, 32, 13, CL);
    pP(g, 25, 13, '#fff1a8');
    pP(g, 31, 13, '#fff1a8');
    pR(g, 25, 17, 31, 17, '#3f0d1f');
    pR(g, 26, 18, 26, 19, '#ffffff');
    pR(g, 30, 18, 30, 19, '#ffffff');
    pR(g, 23, 4, 33, 5, O);
    for (const x of [23, 28, 33]) pR(g, x, 1, x, 4, O);
    pP(g, 28, 4, CL);
    return g;
  },
};

export function buildGuaridaSprites() {
  for (const [t, dibujar] of Object.entries(FIGURAS)) MSPR[t] = [0, 1].map((f) => pCanvas(pOut(dibujar(f))));
}

import { MSPR } from './monstruos-sprites.js';
import { PXK, linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Figuras del Bastión Carmesí: vampiros, demonios, gólem, altar, ataúd, cáliz, subjefes y el Señor de la Sangre.
const R0 = '#4c0519',
  R1 = '#9f1239',
  R2 = '#e11d48',
  R3 = '#fb7185',
  LUZ = '#ffe4e6',
  PIEL = '#e9d8dd',
  PIELS = '#b79aa6',
  N0 = '#150a12',
  N1 = '#2d1524',
  N2 = '#4a2439',
  O1 = '#b45309',
  O2 = '#fbbf24',
  O3 = '#fef3c7',
  G0 = '#334155',
  G1 = '#64748b',
  G2 = '#cbd5e1';

const espejo = (cx) => (l) => (d) => cx + l * d;
// Alas de murciélago: `abre` sube las puntas.
function alas(g, cx, y, largo, alto, abre, c, borde) {
  for (const l of [-1, 1])
    for (let k = 0; k < largo; k++) {
      const x = cx + l * (3 + k),
        sube = Math.round(k * (abre ? 0.75 : 0.25)),
        pico = k % 4 === 3 ? 2 : 0,
        y0 = y - sube;
      pR(g, x, y0, x, y0 + Math.max(2, alto - Math.floor(k * 0.6)) + pico, k % 4 === 3 ? borde : c);
      pP(g, x, y0, borde);
    }
}
function ojos(g, x0, x1, y, c = O2) {
  for (const x of [x0, x1]) {
    pR(g, x, y, x + 1, y, c);
    pP(g, x, y + 1, c);
  }
}
const colmillos = (g, x0, x1, y) => {
  pR(g, x0, y, x0, y + 1, '#ffffff');
  pR(g, x1, y, x1, y + 1, '#ffffff');
};
// Capa que cae desde los hombros y se abre abajo.
function capa(g, cx, y0, y1, w0, w1, c, sombra, borde) {
  for (let y = y0; y <= y1; y++) {
    const w = Math.round(w0 + ((w1 - w0) * (y - y0)) / (y1 - y0));
    if (y === y1) {
      for (let x = cx - w; x <= cx + w; x += 1) if (Math.abs(x - cx) % 4 < 2) pP(g, x, y, sombra);
      continue;
    }
    pR(g, cx - w, y, cx + w, y, c);
    pR(g, cx + w - 1, y, cx + w, y, sombra);
    pP(g, cx - w, y, borde);
  }
}

const FIGURAS = {
  // Acólito: túnica con capucha y un frasco de sangre que brilla.
  Xa: [
    24,
    (g, f) => {
      const s = f ? 1 : 0;
      capa(g, 11, 9, 22, 4, 7, R1, R0, R2);
      pD(g, 11, 7, 5, R1, R0);
      pR(g, 8, 6, 14, 10, N0);
      ojos(g, 9, 12, 7, R3);
      pR(g, 10, 13, 12, 21, R0);
      pR(g, 11, 13, 11, 21, O2);
      pR(g, 15, 12 - s, 18, 13 - s, R2);
      pD(g, 19, 10 - s, 2, R3, R2);
      pP(g, 18, 9 - s, '#ffffff');
      pR(g, 19, 6 - s, 19, 7 - s, O1);
    },
  ],
  // Vampiro: piel pálida, cuello alto y capa abierta al correr.
  Xv: [
    24,
    (g, f) => {
      const s = f ? 2 : 0;
      for (const l of [-1, 1]) {
        const X = espejo(11)(l);
        for (let k = 0; k < 7; k++)
          pR(g, X(3 + k), 9 + (k >> 1) + (f ? 0 : k >> 1), X(3 + k), 18 - (k >> 1) + (k % 3), k % 3 === 2 ? R2 : R0);
      }
      pR(g, 8, 11, 14, 18, N1);
      pR(g, 10, 11, 12, 15, LUZ);
      pP(g, 11, 12, R2);
      pR(g, 8, 19, 9, 22 - s, N2);
      pR(g, 13, 19, 14, 20 + s, N2);
      pR(g, 7, 9, 7, 12, R2);
      pR(g, 15, 9, 15, 12, R2);
      pR(g, 8, 3, 14, 9, PIEL);
      pR(g, 14, 4, 14, 9, PIELS);
      pR(g, 8, 1, 14, 3, N0);
      pP(g, 11, 4, N0);
      ojos(g, 9, 12, 6, R2);
      pR(g, 9, 9, 13, 9, R0);
      colmillos(g, 9, 13, 9);
      pP(g, 6, 4, PIEL);
      pP(g, 16, 4, PIELS);
    },
  ],
  // Diablillo de Pacto: alas cortas y un pergamino firmado con sangre.
  Xd: [
    24,
    (g, f) => {
      alas(g, 11, 11, 7, 6, f, O1, '#7c2d12');
      pD(g, 11, 12, 4, '#f97316', '#c2410c');
      pD(g, 11, 7, 4, '#fb923c', '#ea580c');
      for (const l of [-1, 1]) {
        const X = espejo(11)(l);
        linea(
          g,
          [
            [X(3), 4],
            [X(5), 2],
            [X(4), 0],
          ],
          O3,
        );
        linea(
          g,
          [
            [X(2), 16],
            [X(2), 20 + (f ? 1 : 0)],
          ],
          '#9a3412',
        );
      }
      ojos(g, 9, 12, 6, O3);
      pR(g, 9, 9, 13, 9, PXK);
      colmillos(g, 10, 12, 9);
      const y = f ? 13 : 14;
      pR(g, 8, y, 15, y + 5, O3);
      pR(g, 8, y, 15, y, '#d6b98c');
      pR(g, 9, y + 2, 13, y + 2, '#a8a08a');
      pR(g, 12, y + 4, 14, y + 4, R2);
    },
  ],
  // Demonio de Azufre: mole amarilla con grietas y puños enormes.
  Xn: [
    30,
    (g, f) => {
      const s = f ? 1 : 0;
      for (const x of [9, 17]) {
        pR(g, x, 22, x + 4, 28, '#713f12');
        pR(g, x, 28, x + 5, 28, N0);
      }
      pD(g, 15, 16, 8, '#ca8a04', '#854d0e');
      pR(g, 8, 11, 22, 13, '#eab308');
      for (const p of [
        [
          [11, 14],
          [14, 17],
          [12, 21],
        ],
        [
          [19, 13],
          [17, 17],
          [20, 20],
        ],
      ])
        linea(g, p, O3);
      for (const l of [-1, 1]) {
        const X = espejo(15)(l),
          y = 15 + (l > 0 ? s : -s);
        pD(g, X(10), y, 3, '#eab308', '#a16207');
        pR(g, Math.min(X(9), X(11)), y + 3, Math.max(X(9), X(11)), y + 6, '#a16207');
        pD(g, X(10), y + 8, 3, '#facc15', '#ca8a04');
        for (let q = 0; q < 2; q++)
          linea(
            g,
            [
              [X(4), 5 + q],
              [X(8), 4 + q],
              [X(9), 0],
            ],
            q ? N2 : G2,
          );
      }
      pD(g, 15, 8, 4, '#eab308', '#a16207');
      ojos(g, 12, 17, 7, R2);
      pR(g, 12, 10, 18, 11, N0);
      colmillos(g, 13, 17, 10);
    },
  ],
  // Gólem de Sangre: bloques de obsidiana unidos por venas que laten.
  Xg: [32, (g, f) => golem(g, f, [N0, N1, N2, R1, R2, f ? LUZ : R3], 16)],
  // Altar: piedra con un cuenco de sangre y velas.
  Xt: [
    28,
    (g, f) => {
      pR(g, 4, 22, 23, 25, G0);
      pR(g, 6, 14, 21, 21, G1);
      pR(g, 19, 14, 21, 21, G0);
      pR(g, 4, 11, 23, 13, G2);
      pR(g, 4, 13, 23, 13, G1);
      pR(g, 12, 15, 15, 20, R1);
      pR(g, 13, 16, 14, 19, f ? LUZ : R3);
      pR(g, 8, 8, 19, 10, R1);
      pR(g, 9, 8, 18, 8, R3);
      pR(g, 9 + (f ? 4 : 0), 8, 11 + (f ? 4 : 0), 8, '#ffffff');
      for (const [x, y] of [
        [10, 14],
        [18, 15],
      ])
        pR(g, x, 11, x, y + (f ? 1 : 0), R2);
      for (const x of [5, 22]) {
        pR(g, x - 1, 7, x, 10, O3);
        pP(g, x - (f ? 1 : 0), 5, O2);
        pP(g, x, 6, '#f97316');
      }
    },
  ],
  // Ataúd de pie, con una rendija por donde alguien mira.
  Xc: [
    28,
    (g, f) => {
      for (let y = 2; y <= 26; y++) {
        const w = y < 9 ? 5 + Math.floor((y - 2) * 0.6) : 9 - Math.floor((y - 9) * 0.25);
        pR(g, 14 - w, y, 13 + w, y, '#5c3a1a');
        pR(g, 14 - w, y, 15 - w, y, '#a16207');
        pR(g, 12 + w, y, 13 + w, y, '#3b2411');
      }
      pR(g, 9, 2, 18, 3, '#a16207');
      pR(g, 9, 26, 18, 26, '#3b2411');
      pR(g, 13, 13, 14, 22, O2);
      pR(g, 10, 15, 17, 16, O2);
      pR(g, 9, 7, 18, 10, N0);
      if (f) {
        ojos(g, 10, 16, 8, R2);
        pP(g, 11, 8, LUZ);
      } else pR(g, 10, 8, 17, 8, R0);
    },
  ],
  // Cáliz de oro rebosante.
  Xz: [
    24,
    (g, f) => {
      pR(g, 7, 20, 16, 21, O1);
      pR(g, 8, 19, 15, 19, O2);
      pR(g, 11, 13, 12, 18, O2);
      pD(g, 11, 15, 1, O3, O1);
      for (let y = 5; y <= 12; y++) {
        const w = y < 9 ? 7 : 7 - (y - 8);
        pR(g, 12 - w, y, 11 + w, y, O2);
        pR(g, 9 + w, y, 11 + w, y, O1);
        pP(g, 12 - w, y, O3);
      }
      pD(g, 11, 9, 1, R2);
      pR(g, 5, 3, 18, 4, R2);
      pR(g, 7 + (f ? 3 : 0), 3, 10 + (f ? 3 : 0), 3, LUZ);
      pR(g, 6, 5, 6, f ? 9 : 7, R2);
      pR(g, 16, 5, 16, f ? 7 : 10, R2);
    },
  ],
  // Barón: noble con capa enorme, bastón y corona baja.
  Xb: [
    36,
    (g, f) => {
      const s = f ? 1 : 0;
      capa(g, 18, 12, 33, 8, 14 + s, R1, R0, R3);
      pR(g, 13, 13, 23, 31, N1);
      pR(g, 16, 13, 20, 22, LUZ);
      pR(g, 17, 15, 19, 16, R2);
      for (const y of [24, 27, 30]) pR(g, 18, y, 18, y, O2);
      for (const l of [-1, 1]) {
        const X = espejo(18)(l);
        linea(
          g,
          [
            [X(5), 14],
            [X(8), 8],
          ],
          R3,
        );
        linea(
          g,
          [
            [X(6), 14],
            [X(9), 9],
          ],
          R2,
        );
      }
      pR(g, 14, 4, 22, 12, PIEL);
      pR(g, 21, 5, 22, 12, PIELS);
      pR(g, 14, 3, 22, 4, N0);
      pP(g, 18, 5, N0);
      for (const x of [14, 18, 22]) pR(g, x, 0, x, 2, O2);
      pR(g, 14, 2, 22, 2, O2);
      ojos(g, 15, 20, 7, R2);
      pR(g, 16, 10, 20, 10, R0);
      colmillos(g, 16, 20, 10);
      pR(g, 30, 9 - s, 31, 32 - s, G1);
      pD(g, 30, 7 - s, 3, R2, R1);
      pP(g, 29, 6 - s, '#ffffff');
      pR(g, 27, 17, 31, 18, PIEL);
    },
  ],
  // Matriarca: alas grandes de murciélago, cabello largo y garras.
  Xq: [
    36,
    (g, f) => {
      const s = f ? 1 : 0;
      alas(g, 18, 14, 14, 11, f, '#86198f', '#e879f9');
      capa(g, 18, 17, 33, 4, 8, '#581c87', '#3b0764', '#c026d3');
      pR(g, 14, 13, 22, 20, '#701a75');
      pD(g, 18, 16, 1, R3);
      pR(g, 12, 4, 24, 15, N0);
      pR(g, 14, 5, 22, 12, PIEL);
      pR(g, 21, 6, 22, 12, PIELS);
      pR(g, 14, 4, 22, 5, N0);
      ojos(g, 15, 20, 8, '#f0abfc');
      pR(g, 16, 11, 20, 11, R0);
      colmillos(g, 16, 20, 11);
      for (const [x, y] of [
        [13, 1],
        [18, 0],
        [23, 1],
      ])
        pR(g, x, y, x, 4, '#f5d0fe');
      for (const l of [-1, 1]) {
        const X = espejo(18)(l);
        linea(
          g,
          [
            [X(5), 17],
            [X(9), 22 - s],
          ],
          PIEL,
        );
        for (const d of [8, 10, 12])
          linea(
            g,
            [
              [X(9), 22 - s],
              [X(d), 26 - s],
            ],
            LUZ,
          );
      }
    },
  ],
  // Verdugo: demonio encapuchado con un hacha ardiente.
  Xh: [
    36,
    (g, f) => {
      const s = f ? 2 : 0;
      for (const x of [11, 20]) {
        pR(g, x, 27, x + 5, 33, N2);
        pR(g, x, 33, x + 6, 34, N0);
      }
      pD(g, 18, 20, 9, '#c2410c', '#7c2d12');
      pR(g, 10, 24, 26, 27, N1);
      pR(g, 16, 24, 20, 27, O2);
      linea(
        g,
        [
          [11, 14],
          [25, 26],
        ],
        N0,
      );
      linea(
        g,
        [
          [12, 14],
          [26, 26],
        ],
        N0,
      );
      for (const l of [-1, 1]) {
        const X = espejo(18)(l);
        pD(g, X(10), 16, 4, '#ea580c', '#9a3412');
        for (let q = 0; q < 3; q++)
          linea(
            g,
            [
              [X(5), 6 + q],
              [X(10), 5 + q],
              [X(12), 0],
            ],
            q ? G1 : O3,
          );
      }
      for (let y = 3; y <= 13; y++) {
        const w = Math.min(6, 2 + (y - 3));
        pR(g, 18 - w, y, 18 + w, y, N1);
        pP(g, 18 - w, y, N2);
      }
      ojos(g, 14, 20, 8, O2);
      pR(g, 5, 20, 8, 24, '#ea580c');
      pR(g, 30, 7 + s, 31, 33, '#5c3a1a');
      for (let k = 0; k < 8; k++) pR(g, 32 - k, 5 + s + k, 35, 5 + s + k, k < 2 ? O2 : G2);
      pR(g, 24, 8 + s, 29, 14 + s, G1);
      pR(g, 23, 7 + s, 24, 15 + s, '#f97316');
      pR(g, 28, 18, 32, 22, '#ea580c');
    },
  ],
  // Inquisidor: armadura rosada, yelmo con rendija en cruz y cadenas en las manos.
  Xi: [
    36,
    (g, f) => {
      const s = f ? 1 : 0;
      capa(g, 18, 13, 33, 7, 11, R1, R0, R2);
      pR(g, 12, 13, 24, 27, G1);
      pR(g, 12, 13, 14, 27, G2);
      pR(g, 22, 13, 24, 27, G0);
      pR(g, 17, 14, 19, 26, R2);
      pR(g, 14, 18, 22, 20, R2);
      pR(g, 13, 28, 16, 34, G1);
      pR(g, 20, 28, 23, 34, G0);
      pR(g, 13, 2, 23, 12, G2);
      pR(g, 21, 3, 23, 12, G1);
      pR(g, 14, 6, 22, 7, N0);
      pR(g, 18, 4, 18, 11, N0);
      pR(g, 15, 6, 16, 6, R3);
      pR(g, 20, 6, 21, 6, R3);
      pR(g, 17, 0, 19, 1, R2);
      for (const l of [-1, 1]) {
        const X = espejo(18)(l);
        pD(g, X(9), 15, 3, G2, G1);
        for (let k = 0; k < 5; k++) {
          const x = X(11 + (k % 2)),
            y = 19 + k * 3 + (l > 0 ? s : -s);
          pR(g, x - 1, y, x + 1, y + 2, k % 2 ? O2 : G2);
          pP(g, x, y + 1, null);
        }
        pR(g, X(11) - 2, 33 - s, X(11) + 2, 35 - s, G1);
      }
    },
  ],
  // Señor de la Sangre: alas abiertas, corona de cuernos, armadura con un corazón y capa que gotea.
  XS: [
    48,
    (g, f) => {
      const s = f ? 1 : 0;
      alas(g, 24, 22, 20, 17, f, R0, R2);
      capa(g, 24, 18, 45, 8, 15, R1, R0, R3);
      pR(g, 16, 19, 32, 38, N1);
      pR(g, 16, 19, 18, 38, N2);
      for (const y of [28, 32, 36]) {
        pR(g, 17, y, 31, y, O1);
        pR(g, 18, y, 24, y, O2);
      }
      pD(g, 24, 24, 3 + s, R2, R1);
      pP(g, 23, 23, LUZ);
      pP(g, 22, 24, LUZ);
      pR(g, 18, 39, 22, 45, N2);
      pR(g, 26, 39, 30, 45, N1);
      for (const l of [-1, 1]) {
        const X = espejo(24)(l);
        pD(g, X(11), 21, 4, O2, O1);
        pD(g, X(11), 21, 2, R2);
        linea(
          g,
          [
            [X(12), 25],
            [X(15), 31 - s],
          ],
          N2,
        );
        for (const d of [13, 15, 17])
          linea(
            g,
            [
              [X(15), 32 - s],
              [X(d), 37 - s],
            ],
            LUZ,
          );
        for (let q = 0; q < 3; q++)
          linea(
            g,
            [
              [X(4), 6 + q],
              [X(9), 5 + q],
              [X(12), 0],
            ],
            q ? N2 : O2,
          );
        linea(
          g,
          [
            [X(7), 18],
            [X(10), 11],
          ],
          R2,
        );
      }
      pR(g, 18, 6, 30, 17, PIEL);
      pR(g, 28, 7, 30, 17, PIELS);
      pR(g, 18, 5, 30, 7, N0);
      pR(g, 23, 8, 25, 8, N0);
      for (const x of [20, 24, 28]) {
        pR(g, x, 2, x, 5, O2);
        pP(g, x, 1, R3);
      }
      ojos(g, 20, 27, 10, R2);
      pR(g, 20, 14, 28, 15, R0);
      colmillos(g, 21, 27, 14);
      for (const x of [14, 34]) pR(g, x, 44, x, 45 + s, R2);
    },
  ],
  // Murciélago Sanguinario: rojo, con una gota en el vientre.
  Xm: [
    24,
    (g, f) => {
      alas(g, 11, 11, 8, 6, f, R1, R3);
      pD(g, 11, 12, 4, R0, N0);
      pR(g, 8, 5, 9, 8, R1);
      pR(g, 13, 5, 14, 8, R1);
      ojos(g, 9, 12, 10, O2);
      colmillos(g, 10, 12, 13);
      pD(g, 11, 17 + (f ? 1 : 0), 1, R2);
      pP(g, 10, 17 + (f ? 1 : 0), LUZ);
    },
  ],
};
// Cuerpo de bloques con un núcleo que late. Lo usan el Gólem de Sangre y el enemigo del Meteorito de sangre.
export function golem(g, f, [K, M, L, B0, B1, B2], cx) {
  const s = f ? 1 : 0;
  for (const x of [cx - 8, cx + 3]) {
    pR(g, x, 23, x + 5, 30, M);
    pR(g, x, 30, x + 6, 31, K);
    pR(g, x + 1, 26, x + 4, 26, B0);
  }
  pR(g, cx - 8, 11, cx + 7, 23, M);
  pR(g, cx - 8, 11, cx + 7, 13, L);
  pR(g, cx + 5, 13, cx + 7, 23, K);
  for (const p of [
    [
      [cx - 7, 15],
      [cx - 3, 17],
      [cx - 6, 22],
    ],
    [
      [cx + 6, 14],
      [cx + 3, 18],
      [cx + 6, 22],
    ],
  ])
    linea(g, p, B1);
  pD(g, cx, 18, 3, B0);
  pD(g, cx, 18, 2, B2);
  for (const l of [-1, 1]) {
    const x = cx + l * 11,
      y = 12 + (l > 0 ? s : -s);
    pR(g, x - 3, y, x + 2, y + 5, L);
    pR(g, x - 2, y + 7, x + 2, y + 11, M);
    pR(g, x - 3, y + 13, x + 3, y + 18, L);
    pR(g, x + 2, y + 13, x + 3, y + 18, K);
    pR(g, x - 2, y + 6, x + 1, y + 6, B1);
    pR(g, x - 2, y + 12, x + 1, y + 12, B1);
  }
  pR(g, cx - 5, 3, cx + 4, 10, M);
  pR(g, cx - 5, 3, cx + 4, 4, L);
  pR(g, cx - 4, 6, cx - 2, 7, B2);
  pR(g, cx + 1, 6, cx + 3, 7, B2);
  for (const x of [cx - 6, cx + 4]) pR(g, x, 0, x + 1, 3, B1);
}

export function buildCarmesiSprites() {
  for (const [t, [lado, dibujar]] of Object.entries(FIGURAS))
    MSPR[t] = [0, 1].map((f) => {
      const g = pxGrid(lado);
      dibujar(g, f);
      return pCanvas(pOut(g));
    });
}

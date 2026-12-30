import { mascotaDe } from '../../dominio/mascotas/catalogo.js';
import { linea, pCanvas, pD, pOut, pP, pR, pxGrid, shade } from './pixel.js';

// Las mascotas miran a la derecha y tienen dos cuadros (`f` = 0 o 1): patas o alas en otra posición.
const NEGRO = '#111827',
  BLANCO = '#ffffff',
  ORO = '#ffd166',
  tri = (g, x, y, alto, c) => {
    for (let k = 0; k < alto; k++) pR(g, x - (k >> 1), y + k, x + (k >> 1), y + k, c);
  },
  patas = (g, f, xs, y, c, c2) =>
    xs.forEach((x, k) => {
      const dx = (k + f) % 2 ? 1 : 0;
      pR(g, x + dx, y, x + dx + 1, y + 3, c);
      pR(g, x + dx, y + 3, x + dx + 1, y + 3, c2);
    });

const DIBUJO = {
  // Zorro: orejas puntiagudas, cola enorme con punta de brasa
  ceniza(g, f) {
    const P = '#ea580c',
      S = '#9a3412';
    pD(g, 4, 13 - f, 3, P, S);
    pD(g, 3, 9 - f, 2, '#fde68a', ORO);
    pR(g, 7, 13, 16, 18, P);
    pR(g, 7, 17, 15, 18, S);
    patas(g, f, [7, 10, 13, 15], 18, S, NEGRO);
    tri(g, 14, 4, 4, P);
    tri(g, 19, 4, 4, P);
    pR(g, 13, 7, 20, 12, P);
    pR(g, 17, 11, 22, 13, BLANCO);
    pR(g, 14, 12, 16, 14, BLANCO);
    pP(g, 22, 11, NEGRO);
    pR(g, 18, 9, 18, 10, NEGRO);
    pP(g, 14, 6, '#fde68a');
    pP(g, 19, 6, '#fde68a');
  },
  // Sapo: ancho y bajo, ojos saltones, verrugas
  peste(g, f) {
    const P = '#65a30d',
      S = '#3f6212',
      y = f;
    pD(g, 11, 15 + y, 6, P, S);
    pR(g, 5, 15 + y, 19, 20, P);
    pR(g, 7, 18, 18, 20, '#ecfccb');
    pR(g, 2, 17, 6, 21, S);
    pR(g, 2, 21, 8, 21, P);
    pR(g, 16, 20, 20, 21, S);
    for (const x of [11, 17]) {
      pD(g, x, 9 + y, 2, P);
      pR(g, x, 8 + y, x + 1, 9 + y, '#fef08a');
      pP(g, x + 1, 9 + y, NEGRO);
    }
    pR(g, 12, 15 + y, 20, 15 + y, S);
    for (const [x, q] of [
      [7, 13],
      [9, 16],
      [14, 12],
    ])
      pP(g, x, q + y, '#d9f99d');
  },
  // Pingüino: vientre blanco, pico naranja y bufanda
  glaciar(g, f) {
    const P = '#1e3a5f',
      S = '#0f2440';
    pD(g, 12, 14, 6, P, S);
    pD(g, 12, 8, 4, P, S);
    pD(g, 14, 15, 4, '#f0f9ff');
    pR(g, 13, 7, 16, 9, '#f0f9ff');
    pR(g, 14, 7, 14, 8, NEGRO);
    pR(g, 17, 8, 19, 9, '#fb923c');
    pR(g, 8, 11, 16, 12, '#38bdf8');
    pR(g, 7, 12, 8, 15, '#0ea5e9');
    linea(
      g,
      f
        ? [
            [6, 13],
            [3, 15],
          ]
        : [
            [6, 13],
            [5, 18],
          ],
      P,
    );
    pR(g, 9 + f, 21, 11 + f, 21, '#fb923c');
    pR(g, 14 - f, 21, 16 - f, 21, '#fb923c');
  },
  // Cuervo: negro con ojo rojo y pico largo
  abismo(g, f) {
    const P = '#312e43',
      S = '#1b1929';
    pD(g, 11, 14, 5, P, S);
    pD(g, 16, 8, 3, P);
    pR(g, 19, 8, 21, 8, '#94a3b8');
    pR(g, 19, 9, 22, 9, '#64748b');
    pR(g, 16, 7, 17, 8, '#f43f5e');
    pP(g, 17, 7, '#fecdd3');
    linea(
      g,
      [
        [7, 15],
        [2, 19],
      ],
      S,
    );
    linea(
      g,
      [
        [7, 17],
        [3, 20],
      ],
      P,
    );
    if (f) for (let k = 0; k < 5; k++) pR(g, 5 + k, 5 + k * 2, 11, 6 + k * 2, k % 2 ? P : '#4c4766');
    else for (let k = 0; k < 4; k++) pR(g, 5 + k, 12 + k, 12, 12 + k, k % 2 ? P : '#4c4766');
    pR(g, 10, 19, 10, 21, '#94a3b8');
    pR(g, 13, 19, 13, 21, '#94a3b8');
  },
  // Halcón: alas doradas abiertas y un rayo en el pecho
  tormenta(g, f) {
    const P = '#b45309',
      S = '#78350f';
    pD(g, 12, 13, 4, '#fde68a', '#d97706');
    pD(g, 15, 7, 3, BLANCO, '#e2e8f0');
    pR(g, 18, 7, 20, 8, '#f59e0b');
    pP(g, 19, 9, '#b45309');
    pR(g, 15, 6, 16, 7, NEGRO);
    pR(g, 14, 5, 17, 5, P);
    const sube = f ? -1 : 1;
    for (let k = 0; k < 8; k++) {
      const y = 11 + sube * Math.round(k * 0.7);
      pR(g, 9 - k, y, 10 - k, y + 4 - (k >> 1), k % 3 ? P : '#facc15');
      pP(g, 9 - k, y, S);
      if (k < 5) pR(g, 16 + k, y, 16 + k, y + 3 - (k >> 1), k % 3 ? P : '#facc15');
    }
    linea(
      g,
      [
        [13, 10],
        [11, 13],
        [14, 13],
        [12, 16],
      ],
      '#7dd3fc',
    );
    pR(g, 9, 17, 11, 20, P);
    pR(g, 14, 17, 14, 19, '#f59e0b');
  },
  // Gato: morado oscuro, ojos que brillan y cola alta
  vacio(g, f) {
    const P = '#5b21b6',
      S = '#3b0764';
    linea(
      g,
      f
        ? [
            [6, 14],
            [3, 11],
            [4, 6],
          ]
        : [
            [6, 14],
            [3, 10],
            [2, 6],
          ],
      P,
    );
    linea(
      g,
      [
        [7, 15],
        [4, 12],
      ],
      S,
    );
    pR(g, 6, 13, 16, 18, P);
    pR(g, 6, 17, 16, 18, S);
    patas(g, f, [6, 9, 13, 15], 18, P, '#c084fc');
    tri(g, 14, 4, 4, P);
    tri(g, 20, 4, 4, P);
    pR(g, 13, 7, 21, 13, P);
    pP(g, 14, 6, '#f0abfc');
    pP(g, 20, 6, '#f0abfc');
    for (const x of [15, 19]) {
      pR(g, x, 9, x + 1, 10, '#f0abfc');
      pP(g, x + 1, 10, BLANCO);
    }
    pP(g, 18, 12, '#f9a8d4');
    for (const [x, y] of [
      [8, 14],
      [11, 15],
      [9, 17],
    ])
      pP(g, x, y, '#e9d5ff');
  },
  // Murciélago: cuerpo redondo, colmillos y alas de membrana
  carmesi(g, f) {
    const P = '#9f1239',
      S = '#4c0519';
    for (const lado of [-1, 1])
      for (let k = 0; k < 8; k++) {
        const x = 12 + lado * (4 + k),
          alto = f ? 6 + (k >> 1) : 12 - k,
          baja = f ? 14 + (k % 3) : 17 - (k % 3) - (k >> 1);
        pR(g, x, alto, x, baja, k % 3 === 2 ? S : '#e11d48');
        pP(g, x, alto, S);
      }
    pD(g, 12, 13, 4, P, S);
    tri(g, 9, 5, 5, P);
    tri(g, 15, 5, 5, P);
    pR(g, 10, 11, 10, 12, '#fde047');
    pR(g, 14, 11, 14, 12, '#fde047');
    pR(g, 10, 15, 14, 15, S);
    pP(g, 11, 16, BLANCO);
    pP(g, 13, 16, BLANCO);
  },
  // Mastín: robusto, hocico ancho y collar con placa
  vigilia(g, f) {
    const P = '#c08a4a',
      S = '#7c5424';
    linea(
      g,
      [
        [5, 13],
        [2, 9 + f],
      ],
      S,
    );
    pR(g, 5, 12, 16, 18, P);
    pR(g, 5, 17, 16, 18, S);
    pR(g, 7, 12, 10, 14, S);
    patas(g, f, [5, 8, 12, 15], 18, P, '#fef3c7');
    pR(g, 12, 5, 19, 12, P);
    pR(g, 11, 5, 12, 10, S);
    pR(g, 17, 8, 22, 12, '#fef3c7');
    pR(g, 21, 8, 22, 9, NEGRO);
    pR(g, 18, 12, 21, 12, S);
    pR(g, 17, 7, 17, 8, NEGRO);
    pR(g, 12, 13, 17, 14, '#dc2626');
    pR(g, 15, 14, 16, 16, ORO);
  },
};
function huevo(g, color) {
  const oscuro = shade(color, 0.55);
  for (let y = 0; y < 17; y++) {
    const ancho = Math.round(7 * Math.sin(Math.PI * (0.16 + 0.72 * ((y + 1) / 18))) ** 0.8);
    pR(g, 12 - ancho, 4 + y, 11 + ancho, 4 + y, '#fef3c7');
    pR(g, 12 + (ancho >> 1), 4 + y, 11 + ancho, 4 + y, '#e7cfa3');
  }
  linea(
    g,
    [
      [6, 12],
      [9, 9],
      [12, 12],
      [15, 9],
      [18, 12],
    ],
    color,
  );
  linea(
    g,
    [
      [6, 13],
      [9, 10],
      [12, 13],
      [15, 10],
      [18, 13],
    ],
    oscuro,
  );
  for (const [x, y] of [
    [9, 16],
    [14, 17],
    [12, 7],
  ])
    pD(g, x, y, 1, color);
}
// Un muslo de carne: así se ve el alimento en el mapa y en el menú.
function alimento(g) {
  pD(g, 10, 10, 6, '#b45309', '#7c2d12');
  pD(g, 8, 8, 2, '#f59e0b');
  linea(
    g,
    [
      [14, 14],
      [19, 19],
    ],
    '#fef3c7',
  );
  linea(
    g,
    [
      [15, 14],
      [19, 18],
    ],
    '#e7cfa3',
  );
  pD(g, 20, 18, 1, '#fef3c7');
  pD(g, 18, 20, 1, '#fef3c7');
}
// Gema de astucia: un ojo dentro de una esmeralda.
function gema(g) {
  for (let y = 0; y < 16; y++) {
    const ancho = y < 5 ? 4 + y : Math.max(1, Math.round(8 - (y - 5) * 0.75));
    pR(g, 12 - ancho, 4 + y, 11 + ancho, 4 + y, '#10b981');
    pR(g, 12, 4 + y, 11 + ancho, 4 + y, '#047857');
  }
  pR(g, 8, 4, 12, 5, '#a7f3d0');
  pR(g, 7, 10, 16, 11, '#ecfdf5');
  pR(g, 9, 9, 14, 12, '#ecfdf5');
  pR(g, 11, 9, 12, 12, '#064e3b');
}
const hechos = {};
function hacer(clave, dibujar) {
  if (!hechos[clave]) {
    const g = pxGrid(24);
    dibujar(g);
    hechos[clave] = pCanvas(pOut(g));
  }
  return hechos[clave];
}
export const mascotaImg = (mundo, f = 0) => hacer(mundo + f, (g) => DIBUJO[mundo](g, f));
export const huevoImg = (mundo) => hacer('huevo' + mundo, (g) => huevo(g, mascotaDe(mundo).col));
export const alimentoImg = () => hacer('alimento', alimento);
export const gemaImg = () => hacer('gema', gema);
// Las que vuelan flotan un poco sobre el suelo en vez de caminar.
export const VUELAN = ['tormenta', 'carmesi', 'abismo'];

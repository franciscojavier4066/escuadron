import { MSPR } from './monstruos-sprites.js';
import { PXK, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Los enemigos de Glaciar Eco en pixel art de 24 px (el Guardián del Núcleo, por ser jefe, de 40).
const ojos = (g, x0, x1, y, c) => {
  pP(g, x0, y, c);
  pP(g, x1, y, c);
};
// Triángulo de hielo que apunta hacia arriba (`dir` -1) o hacia abajo (1).
const punta = (g, x, y, alto, dir, c, luz) => {
  for (let k = 0; k < alto; k++) {
    const w = Math.floor((alto - k) / 3);
    pR(g, x - w, y + dir * k, x + w, y + dir * k, c);
    pP(g, x - w, y + dir * k, luz);
  }
};
const FIGURA = {
  // Cristal vivo inclinado hacia adelante, con patas de aguja.
  Cr(g, f) {
    for (const [x, y] of [
      [6, 18],
      [11, 20],
      [16, 18],
    ]) {
      pP(g, x + (f ? 1 : 0), y, '#0e7490');
      pP(g, x + (f ? 2 : -1), y + 1, '#0e7490');
    }
    punta(g, 11, 12, 10, -1, '#22d3ee', '#ecfeff');
    punta(g, 6, 14, 6, -1, '#0891b2', '#a5f3fc');
    punta(g, 17, 14, 7, -1, '#0891b2', '#a5f3fc');
    pD(g, 11, 14, 5, '#22d3ee', '#0e7490');
    pR(g, 8, 11, 10, 12, '#ecfeff');
    pR(g, 7, 14, 15, 15, '#083344');
    ojos(g, 9, 13, 14, '#ff5a3c');
    pP(g, 11, 18, '#a5f3fc');
  },
  // Encapuchado de abrigo azul con un carámbano listo para lanzar.
  Lc(g, f) {
    pR(g, 6, 11, 15, 20, '#1d4ed8');
    pR(g, 13, 11, 15, 20, '#1e3a8a');
    pR(g, 6, 20, 15, 21, '#e0f2fe');
    pR(g, 7, 10, 14, 11, '#e0f2fe');
    pD(g, 10, 6, 4, '#2563eb', '#1e3a8a');
    pR(g, 8, 5, 12, 8, '#0b1530');
    ojos(g, 9, 12, 6, '#7dd3fc');
    pR(g, 7, 22, 9, 22, '#0f2a5c');
    pR(g, 12, 22, 14, 22, '#0f2a5c');
    pR(g, 3, 12, 5, 16, '#2563eb');
    const y = f ? 3 : 5;
    pR(g, 16, y + 7, 18, y + 9, '#2563eb');
    punta(g, 19, y + 8, 9, -1, '#7dd3fc', '#ffffff');
    pP(g, 19, y + 9, '#3b82f6');
    pP(g, 19, y + 10, '#3b82f6');
  },
  // Bloques de hielo apilados y dos puños enormes.
  Go(g, f) {
    const s = f ? 1 : 0;
    pR(g, 7, 18, 10, 22, '#3f6f9c');
    pR(g, 13, 18, 16, 22, '#2c5379');
    pR(g, 5, 8, 18, 18, '#5b93c4');
    pR(g, 14, 8, 18, 18, '#3f6f9c');
    pR(g, 5, 8, 16, 9, '#dbf1ff');
    pR(g, 8, 2, 15, 8, '#7ab2dd');
    pR(g, 13, 2, 15, 8, '#4d84b3');
    pR(g, 8, 2, 14, 2, '#ffffff');
    pR(g, 9, 5, 14, 5, '#0b2340');
    ojos(g, 10, 13, 5, '#ffb020');
    pD(g, 3, 14 + s, 3, '#7ab2dd', '#3f6f9c');
    pD(g, 20, 15 - s, 3, '#7ab2dd', '#3f6f9c');
    pP(g, 2, 12 + s, '#ffffff');
    pP(g, 19, 13 - s, '#ffffff');
    for (const [x, y] of [
      [8, 12],
      [9, 13],
      [9, 14],
      [12, 11],
      [12, 15],
    ])
      pP(g, x, y, '#1e4166');
  },
  // Espectro morado de brazos largos y boca abierta.
  So(g, f) {
    const s = f ? 1 : 0;
    for (let y = 3; y <= 20; y++) {
      const w = y < 8 ? y - 2 : y < 15 ? 5 : Math.max(1, 20 - y);
      pR(g, 11 - w, y, 11 + w, y, y < 9 ? '#6d4bc4' : '#4c3391');
      pP(g, 11 - w, y, '#a78bfa');
    }
    pP(g, 8 - s, 21, '#4c3391');
    pP(g, 12 + s, 22, '#4c3391');
    pP(g, 15 - s, 20, '#4c3391');
    pR(g, 7, 7, 9, 9, '#e9ddff');
    pR(g, 13, 7, 15, 9, '#e9ddff');
    pP(g, 8, 8, PXK);
    pP(g, 14, 8, PXK);
    pR(g, 10, 11, 12, 14 + s, '#150a2e');
    for (const l of [-1, 1]) {
      pR(g, 11 + l * 7, 10 + s, 11 + l * 7, 15 + s, '#8463dd');
      pP(g, 11 + l * 8, 16 + s, '#c4b5fd');
      pP(g, 11 + l * 9, 17 + s, '#c4b5fd');
      pP(g, 11 + l * 7, 17 + s, '#c4b5fd');
    }
  },
  // Araña de hielo que teje un copo entre las patas.
  Te(g, f) {
    for (const l of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const y = 9 + k * 3,
          a = (k + (f ? 1 : 0)) % 2;
        pR(g, Math.min(11 + l * 5, 11 + l * 8), y - a, Math.max(11 + l * 5, 11 + l * 8), y - a, '#0f766e');
        pP(g, 11 + l * 9, y + 1 - a, '#5eead4');
        pP(g, 11 + l * 10, y + 2 - a, '#5eead4');
      }
    pD(g, 11, 15, 5, '#14b8a6', '#0f766e');
    pD(g, 11, 8, 3, '#2dd4bf', '#0f766e');
    for (const [x, y] of [
      [11, 12],
      [11, 13],
      [11, 14],
      [11, 15],
      [11, 16],
      [11, 17],
      [9, 13],
      [13, 13],
      [8, 15],
      [9, 15],
      [10, 15],
      [12, 15],
      [13, 15],
      [14, 15],
      [9, 17],
      [13, 17],
    ])
      pP(g, x, y, f ? '#ffffff' : '#ccfbf1');
    ojos(g, 9, 13, 7, '#fef08a');
    ojos(g, 10, 12, 9, '#fef08a');
  },
  // Cuello y cabeza de serpiente que salen del agua.
  Si(g, f) {
    const s = f ? 1 : 0;
    pR(g, 3, 20, 20, 21, '#7dc4f4');
    pR(g, 5, 22, 18, 22, '#2a64a0');
    for (let y = 9; y <= 20; y++) {
      const x = 10 + Math.round(Math.sin(y * 0.55 + s) * 2);
      pR(g, x - 2, y, x + 2, y, '#0284c7');
      pP(g, x + 2, y, '#075985');
      pR(g, x - 2, y, x - 1, y, y % 2 ? '#bae6fd' : '#7dd3fc');
    }
    pD(g, 11, 6, 4, '#0ea5e9', '#075985');
    pR(g, 5, 6, 10, 8, '#38bdf8');
    pR(g, 4, 8 + s, 10, 9 + s, '#e0f2fe');
    pP(g, 5, 9, '#ffffff');
    pP(g, 8, 9, '#ffffff');
    pR(g, 9, 4, 10, 5, '#fde047');
    pP(g, 9, 5, PXK);
    for (const [x, y] of [
      [13, 1],
      [15, 3],
      [16, 6],
      [14, 9],
    ]) {
      pP(g, x, y + 1, '#e0f2fe');
      pP(g, x + 1, y, '#e0f2fe');
    }
  },
};
// Gigante de hielo con el núcleo a la vista. Bajo media vida (`furia`) el núcleo se enciende en rojo.
function nucleo(f, furia) {
  const g = pxGrid(40),
    s = f ? 1 : 0,
    [N0, N1, N2] = furia ? ['#9f1239', '#ff3b5c', '#ffe4e6'] : ['#1d4ed8', '#38bdf8', '#ffffff'];
  pR(g, 12, 30, 17, 37, '#2c5379');
  pR(g, 22, 30, 27, 37, '#234461');
  pR(g, 11, 36, 17, 38, '#dbf1ff');
  pR(g, 22, 36, 28, 38, '#dbf1ff');
  pR(g, 9, 13, 30, 30, '#4d84b3');
  pR(g, 25, 13, 30, 30, '#2f5d87');
  pR(g, 9, 13, 28, 14, '#dbf1ff');
  for (const [x, alto] of [
    [8, 9],
    [12, 6],
    [28, 6],
    [32, 9],
  ])
    punta(g, x, 14, alto, -1, '#7dd3fc', '#ffffff');
  pD(g, 19, 22, 6, '#0b2340');
  pD(g, 19, 22, 4, N0);
  pD(g, 19, 22, 3 - s, N1);
  pD(g, 19, 22, 1, N2);
  pR(g, 14, 4, 25, 12, '#6ba4d1');
  pR(g, 22, 4, 25, 12, '#3f6f9c');
  pR(g, 15, 8, 24, 9, '#0b2340');
  pR(g, 16, 8, 17, 9, N1);
  pR(g, 22, 8, 23, 9, N1);
  for (const x of [15, 19, 24]) punta(g, x, 4, x === 19 ? 5 : 4, -1, '#a5e3ff', '#ffffff');
  for (const [x, d] of [
    [4, s],
    [35, -s],
  ]) {
    pR(g, x - 2, 16 + d, x + 2, 24 + d, '#5b93c4');
    pD(g, x, 27 + d, 4, '#7ab2dd', '#3f6f9c');
    pR(g, x - 2, 25 + d, x, 25 + d, '#ffffff');
  }
  return pOut(g);
}
export function buildGlaciarSprites() {
  for (const [t, dibujar] of Object.entries(FIGURA))
    MSPR[t] = [0, 1].map((f) => {
      const g = pxGrid(24);
      dibujar(g, f);
      return pCanvas(pOut(g));
    });
  MSPR.Cl = MSPR.So;
  MSPR.Nu = [0, 1].map((f) => pCanvas(nucleo(f, 0)));
  MSPR.Nu2 = [0, 1].map((f) => pCanvas(nucleo(f, 1)));
}

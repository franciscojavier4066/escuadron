import { MSPR } from './monstruos-sprites.js';
import { PXK, linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Los enemigos sorpresa en pixel art de 24 px, dos cuadros cada uno.
const FIGURA = {
  // Bomba con patas, ojos encendidos y la mecha echando chispas.
  Bo(g, f) {
    const s = f ? 2 : 0;
    pR(g, 7, 18, 8, 21 - s, '#9a3412');
    pR(g, 15, 18, 16, 19 + s, '#9a3412');
    pR(g, 5, 21 - s, 8, 22 - s, '#ea580c');
    pR(g, 15, 20 + s, 18, 21 + s, '#ea580c');
    pD(g, 11, 12, 7, '#334155', '#1e293b');
    pD(g, 12, 12, 7, '#334155', '#1e293b');
    pR(g, 7, 7, 9, 8, '#94a3b8');
    pR(g, 6, 9, 7, 10, '#94a3b8');
    pR(g, 10, 3, 13, 5, '#64748b');
    linea(
      g,
      [
        [12, 3],
        [13, 1],
        [16, 1],
      ],
      '#d6b98c',
    );
    pR(g, 17, 0, 18, 2, f ? '#fff3b0' : '#ff7a1a');
    pP(g, 19, f ? 0 : 2, '#ffd166');
    // Ceño, ojos y dientes.
    pR(g, 7, 10, 10, 12, '#ef4444');
    pR(g, 13, 10, 16, 12, '#ef4444');
    pR(g, 7, 10, 8, 10, PXK);
    pR(g, 15, 10, 16, 10, PXK);
    pP(g, 9, 11, '#fef08a');
    pP(g, 14, 11, '#fef08a');
    pR(g, 8, 15, 15, 16, PXK);
    for (const x of [8, 10, 12, 14]) pP(g, x, 15, '#ffffff');
    for (const x of [9, 11, 13, 15]) pP(g, x, 16, '#ffffff');
  },
  // Gusano de anillos que se alza del suelo con la boca redonda llena de dientes.
  Gu(g, f) {
    const d = f ? 1 : 0;
    for (let k = 0; k < 5; k++) {
      const y = 12 + k * 2,
        x = 6 + (k === 0 ? d : 0);
      pR(g, x, y, x + 11, y + 1, '#c2577a');
      pR(g, x, y, x + 2, y + 1, '#e58aa5');
      pR(g, x + 9, y, x + 11, y + 1, '#8a3352');
      pR(g, x + 1, y + 1, x + 10, y + 1, '#8a3352');
    }
    pD(g, 11 + d, 8, 7, '#c2577a', '#8a3352');
    pD(g, 12 + d, 8, 7, '#c2577a', '#8a3352');
    pD(g, 11 + d, 8, 5, '#4c0519');
    pD(g, 12 + d, 8, 5, '#4c0519');
    pD(g, 11 + d, 8, 2, '#1a0208');
    pD(g, 12 + d, 8, 2, '#1a0208');
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.283 + d * 0.3;
      pP(g, 11.5 + d + Math.cos(a) * 5, 8 + Math.sin(a) * 5, '#fff7ed');
      pP(g, 11.5 + d + Math.cos(a) * 4, 8 + Math.sin(a) * 4, '#fed7aa');
    }
    for (const [x, y] of [
      [5, 3],
      [18, 3],
    ])
      pP(g, x + d, y, '#fde047');
    // Tierra que levanta.
    for (const x of [3, 5, 18, 20]) pR(g, x, 20 - ((x + d) % 2), x + 1, 21, '#6b4423');
  },
};
export function buildSorpresaSprites() {
  for (const [t, dibujar] of Object.entries(FIGURA))
    MSPR[t] = [0, 1].map((f) => {
      const g = pxGrid(24);
      dibujar(g, f);
      return pCanvas(pOut(g));
    });
}

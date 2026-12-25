import { MSPR } from './monstruos-sprites.js';
import { PXK, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Demonio menor del asedio de la Torre: cabeza con cuernos, alas de murciélago, cola y garras.
function demonio(f) {
  const g = pxGrid(20),
    R0 = '#7c2d12',
    R1 = '#ea580c',
    R2 = '#fdba74',
    ALA = '#7f1d1d',
    ALA2 = '#b91c1c',
    OJO = '#fef08a',
    y0 = f ? 4 : 8;
  for (const s of [-1, 1])
    for (let k = 0; k < 6; k++) {
      const x = 10 + s * (3 + k);
      pR(g, x, y0 + Math.round((f ? 1 : -0.5) * (k / 3)), x, 11 - (k % 2), k % 2 ? ALA : ALA2);
    }
  pD(g, 10, 13, 3, R1, R0);
  pD(g, 10, 7, 4, R1, R0);
  for (const s of [-1, 1]) {
    pP(g, 10 + s * 3, 3, R2);
    pP(g, 10 + s * 4, 2, R2);
    pP(g, 10 + s * 4, 1, R2);
    pR(g, 10 + s * 2, 6, 10 + s * 2, 7, OJO);
    pP(g, 10 + s * 2, 17 - (f && s > 0 ? 1 : 0), R0);
  }
  pR(g, 8, 9, 12, 9, PXK);
  pP(g, 8, 10, '#fff');
  pP(g, 12, 10, '#fff');
  pP(g, 14, 16, R1);
  pP(g, 15, f ? 15 : 17, R2);
  return pOut(g);
}
export function buildAsedioSprites() {
  MSPR.Di = [pCanvas(demonio(0)), pCanvas(demonio(1))];
}

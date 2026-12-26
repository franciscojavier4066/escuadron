import { pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

function sello(f) {
  const g = pxGrid(32),
    R0 = '#701a75',
    R1 = '#a21caf',
    R2 = f ? '#fdf4ff' : '#f0abfc';
  pD(g, 16, 17, 11, '#2e1065', '#1e0b3a');
  pD(g, 16, 17, 9, R0);
  pD(g, 16, 17, 7, '#3b0764');
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 6.283 + (f ? 0.2 : 0);
    pP(g, 16 + Math.round(Math.cos(a) * 8), 17 + Math.round(Math.sin(a) * 8), R2);
  }
  pR(g, 15, 11, 16, 23, R1);
  pR(g, 10, 16, 21, 17, R1);
  pD(g, 16, 17, 2, R2);
  return pOut(g);
}
// Altar de piedra con tres luces: se encienden conforme llegan los sellos (`puestos`, de 0 a 3).
function altar(puestos) {
  const g = pxGrid(40);
  pR(g, 4, 30, 35, 35, '#1f1029');
  pR(g, 7, 25, 32, 30, '#3b2a4d');
  pR(g, 7, 25, 32, 25, '#6b5a80');
  pR(g, 10, 16, 29, 25, '#2e1f3d');
  pR(g, 10, 16, 29, 16, '#6b5a80');
  for (const x of [5, 32]) {
    pR(g, x, 8, x + 2, 29, '#4c3a60');
    pR(g, x, 8, x, 29, '#6b5a80');
    pR(g, x - 1, 6, x + 3, 7, '#e11d48');
    pP(g, x + 1, 5, '#fda4af');
  }
  for (let k = 0; k < 3; k++) {
    const x = 13 + k * 7;
    pD(g, x, 20, 2, k < puestos ? '#f0abfc' : '#12091a');
    if (k < puestos) pP(g, x, 20, '#ffffff');
  }
  return pOut(g);
}
const hechos = {};
const guardado = (k, hacer) => (hechos[k] ??= pCanvas(hacer()));
export const selloImg = (f) => guardado('s' + f, () => sello(f));
export const altarImg = (n) => guardado('a' + n, () => altar(n));

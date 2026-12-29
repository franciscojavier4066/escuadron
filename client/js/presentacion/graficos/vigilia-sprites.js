import { linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Figuras del Bastión de la Vigilia: el campamento, sus torres y sus ruinas.
const PIEDRA = ['#3b3f4d', '#5b6172', '#838a9c', '#b3b9c7'],
  MADERA = ['#3f2714', '#6b4423', '#8b5a2b', '#b9803f'],
  TELA = ['#7c2d12', '#c2410c', '#f59e0b', '#fde68a'];

function torre(f) {
  const g = pxGrid(40);
  pR(g, 11, 33, 28, 37, PIEDRA[0]);
  pR(g, 13, 14, 26, 34, PIEDRA[1]);
  pR(g, 13, 14, 17, 34, PIEDRA[2]);
  for (let y = 17; y < 34; y += 4) for (let x = 13 + (y % 8 === 1 ? 0 : 3); x < 26; x += 6) pR(g, x, y, x + 3, y, PIEDRA[0]);
  pR(g, 18, 20, 21, 25, '#0b0e1a');
  pR(g, 10, 10, 29, 14, PIEDRA[2]);
  pR(g, 10, 10, 29, 10, PIEDRA[3]);
  for (const x of [10, 16, 22, 27]) pR(g, x, 7, x + 2, 10, PIEDRA[2]);
  // brasero
  pD(g, 20, 5, 2, TELA[1]);
  pR(g, 19, f ? 0 : 1, 21, 5, TELA[2]);
  pP(g, 20, f ? 1 : 0, TELA[3]);
  pP(g, 20, 4, TELA[3]);
  return pOut(g);
}
function ruina() {
  const g = pxGrid(40);
  pR(g, 11, 33, 28, 37, PIEDRA[0]);
  pR(g, 13, 27, 26, 34, PIEDRA[1]);
  pR(g, 13, 24, 17, 34, PIEDRA[2]);
  pR(g, 23, 29, 26, 31, PIEDRA[0]);
  for (const [x, y, r] of [
    [8, 35, 2],
    [31, 34, 3],
    [21, 37, 2],
  ])
    pD(g, x, y, r, PIEDRA[1], PIEDRA[0]);
  linea(
    g,
    [
      [19, 26],
      [24, 19],
    ],
    MADERA[1],
  );
  return pOut(g);
}
function campamento(f) {
  const g = pxGrid(56);
  // empalizada
  for (let x = 2; x < 54; x += 4) {
    pR(g, x, 36 + (x % 8 ? 0 : 1), x + 2, 50, MADERA[2]);
    pR(g, x, 36, x, 50, MADERA[3]);
    pP(g, x + 1, 35, MADERA[3]);
  }
  pR(g, 2, 44, 53, 45, MADERA[0]);
  pR(g, 23, 38, 32, 50, '#0b0e1a');
  // tienda grande
  for (let y = 0; y < 26; y++) {
    const w = Math.round(3 + y * 0.72);
    pR(g, 28 - w, 13 + y, 28 + w, 13 + y, TELA[1]);
    pR(g, 28 - w, 13 + y, 28 - Math.round(w * 0.4), 13 + y, TELA[2]);
    pR(g, 28 + Math.round(w * 0.6), 13 + y, 28 + w, 13 + y, TELA[0]);
  }
  for (let y = 0; y < 14; y++) pR(g, 28 - Math.round(y * 0.4), 25 + y, 28 + Math.round(y * 0.4), 25 + y, '#1c0f08');
  // bandera
  pR(g, 27, 2, 28, 13, MADERA[1]);
  pR(g, 29, 3 + f, 38, 4 + f, '#fbbf24');
  pR(g, 29, 5 + f, 36, 6 + f, '#d97706');
  pR(g, 29, 7, 33 + f, 7, '#fbbf24');
  // fogata
  pR(g, 41, 48, 48, 50, MADERA[1]);
  pD(g, 44, 45, 2, TELA[1]);
  pR(g, 43 + f, 41, 45, 45, TELA[2]);
  pP(g, 44, 40 + f, TELA[3]);
  return pOut(g);
}
const hechos = {};
const guardado = (k, hacer) => (hechos[k] ??= pCanvas(hacer()));
export const torreImg = (f) => guardado('t' + f, () => torre(f));
export const ruinaImg = () => guardado('r', ruina);
export const campamentoImg = (f) => guardado('c' + f, () => campamento(f));

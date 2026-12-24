import { linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Torre pararrayos: `carga` 0 apagada, 1 cargando, 2 a punto de soltar el pulso.
const HECHAS = {};
export function torreImg(carga) {
  if (HECHAS[carga]) return HECHAS[carga];
  const g = pxGrid(32),
    luz = ['#64748b', '#facc15', '#ffffff'][carga];
  pR(g, 9, 28, 22, 30, '#334155');
  pR(g, 9, 28, 22, 28, '#94a3b8');
  for (const [x, d] of [
    [10, 4],
    [21, -4],
  ])
    linea(
      g,
      [
        [x, 27],
        [x + d, 10],
      ],
      '#94a3b8',
    );
  for (const [y, w] of [
    [24, 5],
    [19, 4],
    [14, 2],
  ]) {
    pR(g, 15 - w, y, 16 + w, y, '#c2612c');
    pP(g, 15 - w, y, '#fdba74');
  }
  pR(g, 15, 7, 16, 27, '#475569');
  pD(g, 15, 5, 2, luz, carga ? '#ca8a04' : '#334155');
  if (carga === 2)
    for (const l of [-1, 1])
      linea(
        g,
        [
          [15 + l * 3, 5],
          [15 + l * 6, 3],
          [15 + l * 7, 7],
          [15 + l * 11, 5],
        ],
        '#fde047',
      );
  return (HECHAS[carga] = pCanvas(pOut(g)));
}

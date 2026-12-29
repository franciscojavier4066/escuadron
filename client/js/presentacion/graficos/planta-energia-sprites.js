import { linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// La planta de energía: un bulbo azul con un rayo dentro, entre hojas puntiagudas. La curativa es verde con flor rosa.
const HOJA = '#0e7490',
  HOJA_CLARA = '#22d3ee',
  TIERRA = '#3f2a14';

function hojas(g, largo) {
  for (const lado of [-1, 1])
    for (const [abre, alto] of [
      [1, 0.45],
      [0.75, 0.95],
    ])
      for (let d = 0; d < largo; d++) {
        const x = 12 + lado * Math.round(d * abre + 1),
          y = 20 - Math.round(d * alto);
        pP(g, x, y, d > largo - 3 ? HOJA_CLARA : HOJA);
        pP(g, x, y + 1, HOJA);
      }
  pR(g, 7, 21, 17, 21, TIERRA);
}
const DIBUJO = {
  lista(g) {
    hojas(g, 9);
    pR(g, 11, 14, 13, 20, HOJA);
    pD(g, 12, 9, 6, '#38bdf8', '#0369a1');
    pD(g, 11, 8, 3, '#bae6fd');
    linea(
      g,
      [
        [14, 5],
        [11, 9],
        [14, 9],
        [11, 13],
      ],
      '#fde047',
    );
    pP(g, 8, 6, '#ffffff');
  },
  brote(g) {
    hojas(g, 5);
    pR(g, 12, 17, 12, 20, HOJA);
    pD(g, 12, 16, 1, '#0369a1');
  },
};
const hechos = {};
export function plantaEnergiaImg(estado = 'lista') {
  if (!hechos[estado]) {
    const g = pxGrid(24);
    DIBUJO[estado](g);
    hechos[estado] = pCanvas(pOut(g));
  }
  return hechos[estado];
}

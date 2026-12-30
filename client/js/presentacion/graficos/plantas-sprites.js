import { linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// La planta de energía es un bulbo azul con un rayo dentro, entre hojas puntiagudas. La de vida es verde con flor rosa.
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
function ramas(g, largo) {
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k - 2) * 0.5;
    for (let d = 2; d < largo; d++)
      pP(g, Math.round(12 + Math.cos(a) * d), Math.round(15 + Math.sin(a) * d), d > 5 ? '#22c55e' : '#15803d');
  }
  pR(g, 11, 15, 13, 21, '#166534');
  pR(g, 7, 21, 17, 21, TIERRA);
}
const ENERGIA = {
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
const VIDA = {
  lista(g) {
    ramas(g, 9);
    pD(g, 12, 10, 3, '#f472b6', '#db2777');
    pD(g, 12, 10, 1, '#fde68a');
  },
  brote(g) {
    ramas(g, 5);
    pD(g, 12, 13, 1, '#db2777');
  },
};
const DIBUJO = { energia: ENERGIA, vida: VIDA },
  hechos = {};
export function plantaImg(tipo, estado = 'lista') {
  const cual = tipo + estado;
  if (!hechos[cual]) {
    const g = pxGrid(24);
    DIBUJO[tipo][estado](g);
    hechos[cual] = pCanvas(pOut(g));
  }
  return hechos[cual];
}

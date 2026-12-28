import { linea, pCanvas, pD, pOut, pP, pR, pxGrid } from './pixel.js';

// Las reliquias de exploración, una por mundo. Cada una con su silueta, para reconocerla sin leer su nombre.
const ORO = '#ffd166',
  ORO_OSCURO = '#a8701f',
  BLANCO = '#ffffff';

const DIBUJO = {
  // Corazón de cristal
  glaciar(g) {
    for (let y = 0; y < 14; y++) {
      const ancho = y < 4 ? 7 + (y > 0) : 8 - Math.round((y - 4) * 0.8);
      pR(g, 12 - ancho, 6 + y, 11 + ancho, 6 + y, '#38bdf8');
      pR(g, 12, 6 + y, 11 + ancho, 6 + y, '#0e7fc0');
    }
    pR(g, 11, 6, 12, 7, null);
    linea(
      g,
      [
        [6, 9],
        [11, 13],
        [11, 18],
      ],
      '#bae6fd',
    );
    linea(
      g,
      [
        [17, 9],
        [12, 13],
      ],
      '#7dd3fc',
    );
    pR(g, 6, 8, 8, 9, BLANCO);
  },
  // Frasco con tapón
  peste(g) {
    pR(g, 10, 3, 13, 5, '#8b5a2b');
    pR(g, 10, 6, 13, 9, '#cbd5e1');
    pR(g, 9, 7, 14, 7, ORO);
    pD(g, 12, 15, 6, '#e2e8f0');
    pD(g, 12, 15, 5, '#365314');
    pR(g, 7, 15, 17, 17, '#65a30d');
    pR(g, 8, 18, 16, 19, '#a3e635');
    pP(g, 10, 14, '#d9f99d');
    pP(g, 14, 12, '#d9f99d');
    pR(g, 8, 12, 8, 13, BLANCO);
  },
  // Diapasón con chispas
  tormenta(g) {
    pR(g, 7, 3, 8, 13, '#e2e8f0');
    pR(g, 15, 3, 16, 13, '#94a3b8');
    pR(g, 8, 13, 15, 14, '#cbd5e1');
    pR(g, 11, 15, 12, 20, ORO);
    pR(g, 12, 15, 12, 20, ORO_OSCURO);
    linea(
      g,
      [
        [12, 3],
        [10, 6],
        [13, 7],
        [11, 11],
      ],
      '#facc15',
    );
    linea(
      g,
      [
        [4, 5],
        [3, 7],
        [4, 9],
      ],
      '#fde68a',
    );
    linea(
      g,
      [
        [19, 5],
        [20, 7],
        [19, 9],
      ],
      '#fde68a',
    );
  },
  // Lente con mango y un ojo dentro
  vacio(g) {
    linea(
      g,
      [
        [15, 15],
        [20, 20],
      ],
      ORO_OSCURO,
    );
    linea(
      g,
      [
        [16, 15],
        [20, 19],
      ],
      ORO,
    );
    pD(g, 10, 10, 7, ORO);
    pD(g, 10, 10, 6, '#3b0764', '#1e0436');
    pR(g, 6, 10, 14, 10, '#a855f7');
    pR(g, 7, 9, 13, 11, '#c084fc');
    pD(g, 10, 10, 1, BLANCO);
    pP(g, 10, 10, '#1e0436');
    pP(g, 7, 6, '#e9d5ff');
  },
  // Relicario con una gota
  carmesi(g) {
    linea(
      g,
      [
        [4, 3],
        [8, 7],
        [12, 8],
        [15, 7],
        [19, 3],
      ],
      ORO_OSCURO,
    );
    pD(g, 12, 14, 7, ORO, ORO_OSCURO);
    pD(g, 12, 14, 5, '#2a0509');
    pD(g, 12, 15, 2, '#f43f5e', '#9f1239');
    pR(g, 12, 10, 12, 13, '#f43f5e');
    pP(g, 11, 14, '#fecdd3');
  },
};
const hechos = {};
export function reliquiaImg(mundo) {
  if (!hechos[mundo]) {
    const g = pxGrid(24);
    DIBUJO[mundo](g);
    hechos[mundo] = pCanvas(pOut(g));
  }
  return hechos[mundo];
}

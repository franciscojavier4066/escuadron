import { PMET, PMETS, PSK, PSKS, PWOOD, PWOODS, linea, pCanvas, pOut, pR, pxGrid } from './pixel.js';

// El herrero y su yunque, en el mismo estilo de los héroes. Mira a la derecha, hacia el yunque.
const LADO = 40;
const CUERO = '#7c2d12',
  CUEROS = '#5a1f0c',
  CAMISA = '#4b5563',
  CAMISAS = '#374151',
  GORRO = '#44403c',
  BARBA = '#e7e5e4',
  BARBAS = '#a8a29e',
  BOTA = '#292018';
const brazo = (g, puntos) => {
  linea(g, puntos, PSKS);
  for (const d of [1, 2])
    linea(
      g,
      puntos.map(([x, y]) => [x, y - d]),
      PSK,
    );
};

function cuerpo(g, baja) {
  pR(g, 9, 31, 14, 36, CAMISAS);
  pR(g, 17, 31, 22, 36, CAMISAS);
  pR(g, 8, 35, 14, 38, BOTA);
  pR(g, 17, 35, 24, 38, BOTA);
  pR(g, 7, 17, 23, 31, CAMISA);
  pR(g, 7, 17, 9, 31, CAMISAS);
  pR(g, 11, 20, 23, 34, CUERO);
  pR(g, 11, 20, 12, 34, CUEROS);
  pR(g, 11, 27, 23, 27, '#d4a017'); // cinturón
  pR(g, 16, 26, 18, 28, '#ffe680');
  pR(g, 12, 17, 13, 20, CUEROS);
  pR(g, 21, 17, 22, 20, CUEROS);
  // cabeza
  const y = baja;
  pR(g, 10, 7 + y, 21, 15 + y, PSK);
  pR(g, 10, 7 + y, 11, 15 + y, PSKS);
  pR(g, 9, 4 + y, 21, 7 + y, GORRO);
  pR(g, 11, 2 + y, 19, 4 + y, GORRO);
  pR(g, 9, 7 + y, 22, 7 + y, '#292524');
  pR(g, 16, 10 + y, 16, 11 + y, '#1c1917');
  pR(g, 20, 10 + y, 20, 11 + y, '#1c1917');
  pR(g, 15, 9 + y, 17, 9 + y, BARBAS);
  pR(g, 19, 9 + y, 21, 9 + y, BARBAS);
  pR(g, 21, 11 + y, 23, 13 + y, PSKS); // nariz
  pR(g, 11, 14 + y, 22, 18 + y, BARBA);
  pR(g, 10, 12 + y, 12, 16 + y, BARBA);
  pR(g, 13, 19 + y, 20, 20 + y, BARBA);
  pR(g, 14, 21 + y, 18, 21 + y, BARBAS);
  pR(g, 17, 15 + y, 20, 15 + y, CUEROS);
}
// [codo y mano, mango hasta la cabeza del martillo, esquina de la cabeza y su forma]
const POSES = {
  quieto: {
    brazo: [
      [9, 21],
      [8, 26],
      [12, 29],
    ],
    mango: [
      [12, 29],
      [27, 29],
    ],
    cabeza: [26, 25, 31, 33],
    baja: 0,
  },
  alto: {
    brazo: [
      [9, 20],
      [5, 14],
      [8, 9],
    ],
    mango: [
      [8, 9],
      [4, 3],
    ],
    cabeza: [0, 0, 8, 5],
    baja: 0,
  },
  golpe: {
    brazo: [
      [10, 21],
      [17, 24],
      [24, 22],
    ],
    mango: [
      [23, 21],
      [34, 18],
    ],
    cabeza: [32, 15, 37, 24],
    baja: 1,
  },
  triste: {
    brazo: [
      [9, 21],
      [6, 26],
      [7, 31],
    ],
    mango: [
      [7, 30],
      [7, 35],
    ],
    cabeza: [3, 34, 12, 38],
    baja: 3,
  },
};
function herrero(pose) {
  const P = POSES[pose],
    g = pxGrid(LADO),
    [x0, y0, x1, y1] = P.cabeza;
  cuerpo(g, P.baja);
  linea(g, P.mango, PWOOD);
  linea(
    g,
    P.mango.map(([x, y]) => [x, y + 1]),
    PWOODS,
  );
  pR(g, x0, y0, x1, y1, PMET);
  pR(g, x0, y1 - 1, x1, y1, PMETS);
  brazo(g, P.brazo);
  return pOut(g);
}
function yunque() {
  const g = pxGrid(LADO).slice(0, 20);
  pR(g, 4, 2, 35, 6, '#94a3b8');
  pR(g, 4, 2, 35, 3, '#cbd5e1');
  pR(g, 1, 3, 4, 5, '#94a3b8'); // cuerno
  pR(g, 9, 7, 30, 9, '#64748b');
  pR(g, 14, 10, 25, 13, '#475569');
  pR(g, 9, 14, 30, 18, '#64748b');
  pR(g, 9, 17, 30, 18, '#475569');
  return pOut(g);
}
const listos = {};
const imagen = (clave, dibujar) => (listos[clave] ??= pCanvas(dibujar()).toDataURL());
export const POSES_HERRERO = Object.keys(POSES);
export const herreroUrl = (pose) => imagen(pose, () => herrero(pose));
export const yunqueUrl = () => imagen('yunque', yunque);

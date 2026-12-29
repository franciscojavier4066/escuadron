import { MSPR } from './monstruos-sprites.js';
import { PMET, PMETS, PXK, linea, pCanvas, pOut, pP, pR, pxGrid } from './pixel.js';

// Francotiradores en pixel art de 24 px: capa con capucha, un visor que brilla y su rifle largo.
// Cada mundo cambia los colores: [capa, sombra de la capa, visor, culata del rifle].
const COLORES = {
  Fc: ['#8a5a3c', '#5b3826', '#ffb347', '#6b4423'],
  Fp: ['#4d6b2a', '#30461a', '#d9f99d', '#4a3a1e'],
  Fg: ['#9cc7e6', '#5a8bb3', '#e0faff', '#3b6a8f'],
  Ft: ['#4b5568', '#2f3646', '#fde047', '#3a3f55'],
  Fv: ['#8b6cc9', '#5a3f94', '#f0abfc', '#2a1846'],
  Fs: ['#8f1d2f', '#5a0f1d', '#fecdd3', '#3b0d14'],
  Fa: ['#4a1626', '#2b0b16', '#ff5a5f', '#1f1013'],
  Fd: ['#b4371f', '#74200f', '#fde047', '#3f1d14'],
  Fb: ['#a16207', '#5f3a06', '#fef08a', '#3a2408'],
};
export const RIFLE = {};

// `f`: cuadro del paso · `apunta`: con una rodilla en el suelo y sin el rifle, que se dibuja aparte girando.
function cuerpo([capa, sombra, visor, culata], f, apunta) {
  const g = pxGrid(24),
    y = apunta ? 2 : 0,
    s = f ? 1 : 0;
  pR(g, 8, 2 + y, 15, 9 + y, capa); // capucha
  pR(g, 9, 1 + y, 14, 1 + y, capa);
  pR(g, 14, 3 + y, 15, 9 + y, sombra);
  pR(g, 9, 5 + y, 14, 8 + y, PXK);
  pR(g, 12, 6 + y, 13, 7 + y, visor);
  pP(g, 10, 6 + y, visor);
  pR(g, 7, 10 + y, 16, 17 + y, capa); // cuerpo
  pR(g, 14, 10 + y, 16, 17 + y, sombra);
  linea(
    g,
    [
      [8, 11 + y],
      [15, 16 + y],
    ],
    visor,
  );
  pR(g, 5, 11 + y, 6, 16 + y - s, sombra); // vuelo de la capa
  pR(g, 4, 14 + y, 5, 18 + y - s, sombra);
  if (apunta) {
    pR(g, 7, 20, 11, 21, sombra);
    pR(g, 13, 20, 14, 22, sombra);
    pR(g, 13, 22, 17, 22, PXK);
    return pOut(g);
  }
  pR(g, 8, 18, 10, 21 - s, sombra);
  pR(g, 13, 18, 15, 20 + s, sombra);
  pR(g, 7, 22 - s, 10, 22 - s, PXK);
  pR(g, 13, 21 + s, 16, 21 + s, PXK);
  // El rifle cruzado sobre el pecho al caminar.
  linea(
    g,
    [
      [5, 18],
      [10, 15],
    ],
    culata,
  );
  linea(
    g,
    [
      [5, 19],
      [10, 16],
    ],
    culata,
  );
  linea(
    g,
    [
      [10, 15],
      [22, 8],
    ],
    PMET,
  );
  linea(
    g,
    [
      [10, 16],
      [17, 12],
    ],
    PMETS,
  );
  return pOut(g);
}
// El rifle apuntando a la derecha, con mira telescópica.
function rifle([, , visor, culata]) {
  const g = Array.from({ length: 9 }, () => Array(30).fill(null));
  pR(g, 1, 4, 7, 6, culata);
  pR(g, 1, 6, 3, 7, culata);
  pR(g, 8, 4, 16, 5, PMETS);
  pR(g, 8, 4, 28, 4, PMET);
  pR(g, 10, 6, 11, 7, culata);
  pR(g, 9, 1, 15, 2, PMETS);
  pP(g, 15, 1, visor);
  pP(g, 15, 2, visor);
  pR(g, 11, 3, 12, 3, PMETS);
  pR(g, 26, 3, 28, 5, PMETS);
  return pOut(g);
}
export function buildFrancoSprites() {
  for (const [t, colores] of Object.entries(COLORES)) {
    MSPR[t] = [0, 1].map((f) => pCanvas(cuerpo(colores, f, false)));
    MSPR[t + '2'] = [0, 1].map((f) => pCanvas(cuerpo(colores, f, true)));
    RIFLE[t] = pCanvas(rifle(colores));
  }
}

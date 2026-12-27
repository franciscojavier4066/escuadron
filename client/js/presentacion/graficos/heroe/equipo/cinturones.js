import { dePareja } from '../../parejas/paletas.js';
import { pP, pR } from '../../pixel.js';

// Correa: [principal, sombra, remaches, hebilla].
const correa =
  ([principal, sombra, remache, hebilla]) =>
  (g, { borde }) => {
    pR(g, 9, 15, 17, 15, principal);
    pR(g, 9, 16, 17, 16, sombra);
    for (const x of [10, 16]) pP(g, x, 15, remache);
    pR(g, 12, 15, 14, 16, borde ?? hebilla);
    pP(g, 13, 16, '#1a1020');
  };
export const CINTURONES = {
  cintog: correa(['#a16207', '#5c3a1a', '#fcd34d', '#e2e8f0']),
  cintoa: correa(['#8b5cf6', '#4c1d95', '#ddd6fe', '#f5f3ff']),
  cintot: correa(['#78716c', '#44403c', '#d6d3d1', '#fafaf9']),
  dcinto: correa(['#dc2626', '#7f1d1d', '#fca5a5', '#fbbf24']),
  hcinto: correa(['#3b82c4', '#1e4e79', '#bae6fd', '#f0f9ff']),
  // La larva se abraza a la cintura y mira al frente.
  fajal(g, { borde }) {
    pR(g, 9, 15, 17, 16, '#fde68a');
    pR(g, 9, 16, 10, 16, '#ca8a04');
    pR(g, 16, 16, 17, 16, '#ca8a04');
    pR(g, 11, 14, 15, 17, '#a3e635');
    pR(g, 11, 17, 15, 17, '#65a30d');
    pP(g, 12, 15, '#1a2e05');
    pP(g, 14, 15, '#1a2e05');
    pP(g, 13, 14, borde ?? '#d9f99d');
  },
  ...dePareja('cinturon', ({ luz, principal, sombra, detalle }) => correa([principal, sombra, luz, detalle])),
};

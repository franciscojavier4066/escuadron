import { dePareja } from '../../parejas/paletas.js';
import { PXK, pP, pR } from '../../pixel.js';

// Cascos que hacen pareja con las armas, sobre la cabeza del héroe. `borde`: color de su calidad.
const puntos = (g, lista, c) => lista.forEach(([x, y]) => pP(g, x, y, c));

function cerrado(g, { luz, principal, sombra, detalle }, borde) {
  pR(g, 10, 1, 16, 8, principal);
  pR(g, 15, 1, 16, 8, sombra);
  pR(g, 10, 1, 14, 1, luz);
  pR(g, 10, 4, 16, 4, borde ?? luz);
  pR(g, 11, 5, 15, 6, PXK);
  puntos(g, [[12, 5], [14, 5]], detalle); // prettier-ignore
}
function capucha(g, { luz, principal, sombra }, borde) {
  pR(g, 11, 0, 15, 0, principal);
  pR(g, 9, 1, 17, 2, principal);
  pR(g, 9, 3, 10, 8, principal);
  pR(g, 16, 2, 17, 8, sombra);
  pR(g, 10, 1, 13, 1, luz);
  pR(g, 11, 3, 15, 3, borde ?? luz);
}
const DIBUJOS = {
  plasma(g, c, borde) {
    cerrado(g, c, borde);
    pR(g, 12, 5, 15, 5, c.detalle);
  },
  chispa(g, c, borde) {
    pR(g, 10, 3, 16, 3, borde ?? c.principal);
    pR(g, 12, 2, 14, 2, c.principal);
    puntos(g, [[13, 0], [13, 1], [12, 1], [13, 2]], c.detalle); // prettier-ignore
    puntos(g, [[10, 2], [16, 2]], c.luz); // prettier-ignore
  },
  penumbra: capucha,
  rompecorazas(g, c, borde) {
    cerrado(g, c, borde);
    pR(g, 13, 0, 13, 3, c.detalle);
    pP(g, 12, 0, c.detalle);
    pR(g, 13, 6, 13, 8, c.luz);
  },
  serrada(g, c, borde) {
    cerrado(g, c, borde);
    puntos(g, [[10, 0], [12, 0], [14, 0], [16, 0]], c.luz); // prettier-ignore
  },
  vacio(g, c, borde) {
    pR(g, 11, 3, 15, 8, c.principal);
    pR(g, 15, 3, 15, 8, c.sombra);
    pR(g, 11, 3, 15, 3, borde ?? c.luz);
    puntos(g, [[12, 5], [14, 5]], c.detalle); // prettier-ignore
    pP(g, 13, 7, PXK);
  },
  asedio(g, c, borde) {
    cerrado(g, c, borde);
    pR(g, 13, 5, 13, 8, PXK);
    pR(g, 12, 0, 15, 0, c.detalle);
    pP(g, 16, 1, c.detalle);
  },
  verdugo(g, c, borde) {
    capucha(g, c, borde);
    pR(g, 11, 4, 15, 8, c.principal);
    pR(g, 11, 5, 15, 5, PXK);
    puntos(g, [[12, 5], [14, 5]], c.detalle); // prettier-ignore
  },
};
export const CASCOS_DE_PAREJA = dePareja(
  'casco',
  (paleta, familia) =>
    (g, { borde }) =>
      DIBUJOS[familia](g, paleta, borde),
);

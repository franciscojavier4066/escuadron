import { pP, pR } from '../pixel.js';

// Iconos de los cascos que hacen pareja con las armas (16 × 16, sin contorno). Cada uno tiene su silueta.
const OSCURO = '#120c1e';
const puntos = (g, c, lista) => lista.forEach(([x, y]) => pP(g, x, y, c));

function capucha(g, { luz, principal, sombra }) {
  pR(g, 6, 1, 9, 2, principal);
  pR(g, 4, 3, 11, 5, principal);
  pR(g, 3, 6, 12, 12, principal);
  pR(g, 2, 12, 13, 14, sombra);
  pR(g, 11, 6, 12, 12, sombra);
  pR(g, 5, 6, 10, 12, OSCURO);
  pR(g, 5, 3, 7, 3, luz);
  pR(g, 3, 6, 3, 9, luz);
}
function yelmo(g, { luz, principal, sombra }) {
  pR(g, 5, 2, 10, 3, principal);
  pR(g, 3, 4, 12, 13, principal);
  pR(g, 10, 3, 12, 13, sombra);
  pR(g, 4, 3, 7, 3, luz);
  pR(g, 3, 4, 3, 8, luz);
}
export const ICONOS_CASCO = {
  // Casco redondo con visera encendida.
  plasma(g, c) {
    yelmo(g, c);
    pR(g, 4, 7, 12, 9, OSCURO);
    pR(g, 5, 8, 11, 8, c.detalle);
    pR(g, 7, 11, 8, 13, c.sombra);
  },
  // Diadema con una chispa por gema.
  chispa(g, c) {
    pR(g, 2, 9, 13, 11, c.principal);
    pR(g, 2, 11, 13, 11, c.sombra);
    pR(g, 2, 9, 13, 9, c.luz);
    pR(g, 6, 5, 9, 9, c.principal);
    puntos(g, c.detalle, [[8, 2], [7, 3], [8, 3], [6, 4], [7, 4], [8, 4], [9, 4], [8, 5], [7, 6], [8, 6], [7, 7]]); // prettier-ignore
    puntos(g, c.luz, [[3, 7], [12, 7], [3, 8], [12, 8]]); // prettier-ignore
  },
  penumbra(g, c) {
    capucha(g, c);
    puntos(g, c.detalle, [[6, 8], [9, 8]]); // prettier-ignore
  },
  // Yelmo de bronce con una cuña de hacha arriba.
  rompecorazas(g, c) {
    yelmo(g, c);
    pR(g, 7, 0, 8, 5, c.detalle);
    pR(g, 6, 1, 6, 3, c.detalle);
    pR(g, 4, 8, 11, 8, OSCURO);
    pR(g, 7, 6, 8, 11, c.luz);
    puntos(g, c.detalle, [[5, 11], [10, 11]]); // prettier-ignore
  },
  // Cresta de dientes de sierra.
  serrada(g, c) {
    yelmo(g, c);
    for (let x = 3; x <= 12; x += 3) {
      pR(g, x, 2, x + 1, 2, c.luz);
      pP(g, x, 1, c.luz);
    }
    pR(g, 4, 8, 11, 9, OSCURO);
    puntos(g, c.detalle, [[6, 8], [9, 8]]); // prettier-ignore
    for (let x = 4; x <= 10; x += 2) pP(g, x, 11, OSCURO);
  },
  // Máscara alargada con ojos rasgados.
  vacio(g, c) {
    pR(g, 4, 2, 11, 9, c.principal);
    pR(g, 5, 10, 10, 11, c.principal);
    pR(g, 6, 12, 9, 13, c.sombra);
    pR(g, 10, 2, 11, 9, c.sombra);
    pR(g, 4, 2, 9, 2, c.luz);
    pR(g, 5, 6, 6, 7, OSCURO);
    pR(g, 9, 6, 10, 7, OSCURO);
    puntos(g, c.detalle, [[5, 6], [10, 6], [7, 4], [8, 4], [7, 3], [8, 3], [7, 11], [8, 11]]); // prettier-ignore
    puntos(g, c.luz, [[3, 1], [12, 1], [3, 2], [12, 2]]); // prettier-ignore
  },
  // Yelmo cerrado con almenas y penacho rojo.
  asedio(g, c) {
    yelmo(g, c);
    for (const x of [3, 6, 9, 12]) pP(g, x, 2, c.principal);
    pR(g, 7, 0, 8, 2, c.detalle);
    pR(g, 9, 0, 10, 1, c.detalle);
    pR(g, 4, 7, 11, 7, OSCURO);
    pR(g, 7, 7, 8, 12, OSCURO);
    puntos(g, OSCURO, [[5, 10], [10, 10], [5, 12], [10, 12]]); // prettier-ignore
  },
  // Capucha cerrada: solo se ven los ojos.
  verdugo(g, c) {
    capucha(g, c);
    pR(g, 5, 6, 10, 12, c.principal);
    pR(g, 5, 7, 10, 8, OSCURO);
    puntos(g, c.detalle, [[6, 7], [9, 7]]); // prettier-ignore
    pR(g, 7, 9, 7, 13, c.sombra);
  },
};

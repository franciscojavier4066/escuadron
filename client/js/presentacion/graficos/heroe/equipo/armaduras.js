import { dePareja } from '../../parejas/paletas.js';
import { pP, pR } from '../../pixel.js';

const puntos = (g, lista, c) => lista.forEach(([x, y]) => pP(g, x, y, c));

// El adorno del pecho de las armaduras que hacen pareja con un arma.
const tunica = (g, detalle) => {
  pR(g, 13, 10, 13, 14, detalle);
  puntos(g, [[12, 10], [14, 10]], detalle); // prettier-ignore
};
const PECHO = {
  chispa: tunica,
  archimago: tunica,
  vacio(g, detalle, sombra) {
    tunica(g, sombra);
    pR(g, 12, 12, 14, 13, detalle);
  },
  penumbra: (g, detalle) => puntos(g, [[10, 10], [11, 11], [12, 12], [13, 13], [14, 14]], detalle), // prettier-ignore
  serrada: (g, detalle) => puntos(g, [[10, 12], [11, 11], [12, 12], [13, 11], [14, 12], [15, 11]], detalle), // prettier-ignore
  verdugo: (g, detalle) => puntos(g, [[11, 10], [15, 10], [12, 11], [14, 11], [13, 12], [12, 13], [14, 13]], detalle), // prettier-ignore
  eclipse(g, detalle, sombra) {
    pR(g, 11, 10, 15, 14, detalle);
    pR(g, 12, 11, 14, 13, sombra);
  },
};

// `c`: [luz, principal, sombra]. `detalle` va sobre el pecho y `puas` sobre los hombros.
export const ARMADURAS = {
  coraza: {
    c: ['#dbeafe', '#7ea2f5', '#4f6fc4'],
    detalle: (g) => pR(g, 12, 10, 13, 14, '#c7d8ff'),
  },
  malla: {
    c: ['#ffffff', '#b6c2d1', '#7b8794'],
    detalle(g) {
      for (let y = 10; y <= 14; y++) for (let x = 9 + (y % 2); x <= 15; x += 2) pP(g, x, y, '#e2e8f0');
    },
  },
  muralla: {
    c: ['#f5f5f4', '#c9c2b8', '#7c746a'],
    detalle(g) {
      pR(g, 9, 12, 17, 12, '#7c746a');
      puntos(
        g,
        [
          [12, 10],
          [12, 11],
          [15, 10],
          [15, 11],
          [11, 13],
          [11, 14],
          [14, 13],
          [14, 14],
        ],
        '#7c746a',
      );
    },
    puas: '#e7e5e4',
  },
  darmadura: {
    c: ['#fbbf24', '#dc2626', '#7f1d1d'],
    detalle(g) {
      for (let y = 10; y <= 14; y += 2) for (let x = 10 + ((y / 2) % 2); x <= 15; x += 2) pP(g, x, y, '#f87171');
      pR(g, 12, 12, 13, 13, '#fbbf24');
    },
    puas: '#fde68a',
  },
  harmadura: {
    c: ['#f0f9ff', '#3b82c4', '#1e4e79'],
    detalle(g) {
      for (let y = 10; y <= 14; y += 2) for (let x = 10 + ((y / 2) % 2); x <= 15; x += 2) pP(g, x, y, '#7dd3fc');
      pR(g, 12, 12, 13, 13, '#f0f9ff');
    },
    puas: '#e0f2fe',
  },
  corazav: {
    c: ['#c4b5fd', '#6d28d9', '#3b0f7a'],
    detalle(g) {
      pR(g, 11, 10, 14, 14, '#c4b5fd');
      pR(g, 12, 11, 13, 13, '#12061f');
      pP(g, 12, 12, '#f5f3ff');
    },
  },
  cotaesp: {
    c: ['#fb7185', '#9f1239', '#4c0519'],
    detalle(g) {
      pR(g, 9, 11, 17, 11, '#3b0a14');
      pR(g, 9, 13, 17, 13, '#3b0a14');
      puntos(
        g,
        [
          [10, 11],
          [13, 11],
          [16, 11],
          [10, 13],
          [13, 13],
          [16, 13],
        ],
        '#ffe4e6',
      );
    },
    puas: '#fecdd3',
  },
  ...dePareja('armadura', ({ luz, principal, sombra, detalle }, familia) => ({
    c: [luz, principal, sombra],
    detalle: (g) => PECHO[familia](g, detalle, sombra),
    puas: ['serrada', 'eclipse'].includes(familia) ? detalle : null,
  })),
};
// El pecho y la falda; la cintura queda para el cinturón.
export function dibujarArmadura(g, { c: [luz, principal, sombra], detalle }, calidad) {
  pR(g, 9, 9, 17, 14, principal);
  pR(g, 9, 16, 17, 17, principal);
  for (const x of [11, 14]) pP(g, x, 17, sombra);
  detalle(g);
  pR(g, 17, 9, 17, 14, sombra);
  pR(g, 17, 16, 17, 17, sombra);
  pR(g, 10, 9, 16, 9, calidad ?? luz);
}
// Los hombros, encima de los brazos.
export function dibujarHombreras(g, { c: [luz, principal, sombra], puas }, calidad) {
  pR(g, 7, 9, 8, 11, principal);
  pR(g, 18, 9, 19, 11, sombra);
  pR(g, 7, 9, 8, 9, calidad ?? luz);
  pR(g, 18, 9, 19, 9, calidad ?? luz);
  if (puas) puntos(g, [[7, 8], [19, 8], [6, 7], [20, 7]], puas); // prettier-ignore
}

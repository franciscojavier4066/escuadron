import { PXK, pP, pR } from '../../pixel.js';
import { CASCOS_DE_PAREJA } from './cascos-parejas.js';

const puntos = (g, lista, c) => lista.forEach(([x, y]) => pP(g, x, y, c));
// Yelmo cerrado con visera: [luz, principal, sombra, ojos].
function yelmo(g, [luz, principal, sombra, ojos], borde) {
  pR(g, 10, 1, 16, 8, principal);
  pR(g, 16, 1, 16, 8, sombra);
  pR(g, 10, 1, 15, 1, luz);
  pR(g, 10, 4, 16, 4, borde ?? sombra);
  pR(g, 11, 5, 15, 6, PXK);
  puntos(g, [[12, 6], [14, 6]], ojos); // prettier-ignore
  pR(g, 13, 7, 13, 8, sombra);
}
const CUERNOS = [
  [9, 3],
  [8, 2],
  [8, 1],
  [17, 3],
  [18, 2],
  [18, 1],
];
export const CASCOS = {
  dcasco(g, { borde }) {
    yelmo(g, ['#f87171', '#dc2626', '#7f1d1d', '#fde047'], borde ?? '#fbbf24');
    puntos(g, CUERNOS, '#fde68a');
  },
  hcasco(g, { borde }) {
    yelmo(g, ['#bae6fd', '#3b82c4', '#1e4e79', '#f0f9ff'], borde ?? '#e0f2fe');
    puntos(g, CUERNOS, '#e0f2fe');
    puntos(g, [[11, 0], [13, 0], [15, 0]], '#f0f9ff'); // prettier-ignore
  },
  yelmot(g, { borde }) {
    yelmo(g, ['#93c5fd', '#2563eb', '#1e3a8a', '#fef9c3'], borde ?? '#facc15');
    pR(g, 8, 2, 9, 5, '#fde047');
    pP(g, 8, 1, '#fef9c3');
    pR(g, 17, 2, 18, 5, '#ca8a04');
    pP(g, 18, 1, '#fde047');
    puntos(g, [[14, 1], [13, 2], [14, 3], [13, 0]], '#fde047'); // prettier-ignore
  },
  yelmop(g, { borde }) {
    pR(g, 10, 1, 16, 8, '#9ca3af');
    pR(g, 15, 1, 16, 8, '#4b5563');
    pR(g, 10, 1, 14, 1, '#e5e7eb');
    pR(g, 11, 5, 15, 5, PXK);
    pR(g, 13, 3, 13, 8, PXK);
    puntos(g, [[12, 5], [14, 5]], '#fb7185'); // prettier-ignore
    pR(g, 10, 8, 12, 8, borde ?? '#be123c');
    pR(g, 14, 8, 16, 8, borde ?? '#be123c');
    puntos(g, [[11, 0], [13, 0], [15, 0]], '#fb7185'); // prettier-ignore
  },
  sombrero(g, { borde }) {
    pR(g, 7, 4, 19, 4, '#5b21b6');
    pR(g, 8, 4, 12, 4, '#7c3aed');
    pR(g, 10, 3, 16, 3, borde ?? '#facc15');
    pR(g, 10, 2, 16, 2, '#6d28d9');
    pR(g, 11, 1, 16, 1, '#6d28d9');
    pR(g, 13, 0, 18, 0, '#5b21b6');
    pP(g, 12, 2, '#a78bfa');
    pP(g, 18, 1, '#e879f9');
  },
  corona(g, { borde }) {
    pR(g, 10, 2, 16, 3, '#facc15');
    pR(g, 16, 2, 16, 3, '#ca8a04');
    for (const x of [10, 13, 16]) pR(g, x, 0, x, 1, '#fde047');
    puntos(g, [[11, 3], [15, 3]], '#fb7185'); // prettier-ignore
    pP(g, 13, 3, borde ?? '#4ade80');
  },
  ...CASCOS_DE_PAREJA,
};

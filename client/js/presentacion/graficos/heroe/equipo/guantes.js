import { dePareja } from '../../parejas/paletas.js';
import { pP, pR } from '../../pixel.js';

// Las dos manos: [luz, principal, sombra]. `puntas` son garras o chispas que asoman.
const guante =
  ([luz, principal, sombra], puntas) =>
  (g, { borde }) => {
    for (const [x0, x1, fuera] of [
      [7, 8, 6],
      [18, 19, 20],
    ]) {
      pR(g, x0, 14, x1, 16, principal);
      pR(g, x0, 17, x1, 17, sombra);
      pR(g, x0, 14, x1, 14, borde ?? luz);
      if (puntas) pP(g, fuera, 16, puntas);
    }
  };
export const GUANTES = {
  guantes: guante(['#fde68a', '#f59e0b', '#92400e']),
  punos: guante(['#fef9c3', '#facc15', '#a16207'], '#fef08a'),
  dguantes: guante(['#fbbf24', '#dc2626', '#7f1d1d'], '#fde68a'),
  hguantes: guante(['#f0f9ff', '#3b82c4', '#1e4e79'], '#e0f2fe'),
  guantesv: guante(['#facc15', '#2563eb', '#1e3a8a'], '#fef08a'),
  ...dePareja('guantes', ({ luz, principal, sombra, detalle }, familia) =>
    guante([luz, principal, sombra], ['chispa', 'eclipse'].includes(familia) ? detalle : null),
  ),
};

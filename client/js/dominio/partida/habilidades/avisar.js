import { H } from '../estado.js';
import { svEvt } from '../pasivas.js';

// Lo único que viaja por la red de una habilidad: quién y cuál ('z' + piloto + tecla), desde dónde y hacia dónde.
export const avisarLance = (P, k, x, y) => svEvt('z' + H.pl.indexOf(P) + k, P.x, P.y, x, y);
// Algo que depende del anfitrión: se rompió el domo, un enemigo pisó la trampa, se repitió la aguja…
export const avisarSuceso = (P, k, x, y, a, b) => svEvt('z' + H.pl.indexOf(P) + k + '!', x, y, a, b);
// Los pilotos (un bit cada uno) que recuperan esos segundos de sus habilidades, menos `k`.
export const avisarRecarga = (P, pilotos, segundos) =>
  svEvt(
    'zc',
    P.x,
    P.y,
    pilotos.reduce((a, Q) => a | (1 << H.pl.indexOf(Q)), 0),
    segundos * 10,
  );
export function leerLance(tipo) {
  const [, i, k, suceso] = tipo;
  return { i: +i, k, suceso: suceso === '!' };
}

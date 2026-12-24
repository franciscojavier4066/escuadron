import { dropAt, itemCode, trimDr } from './botin.js';
import { svLibres, svPara } from './pasivas.js';

// El enemigo especial no da oro: deja a cada jugador una pasiva «?» o un objeto, mitad y mitad.
// Quien ya no puede aprender pasivas recibe siempre el objeto (su «?» se volvería oro).
export function botinGuardian(h, m) {
  h.pl.forEach((P, i) => {
    if (P.left) return;
    if (svLibres(P).length && Math.random() < 0.5) svPara(P, m.x, m.y);
    else dropAt(h, 'i', itemCode(true), m.x, m.y, 34, i);
  });
  trimDr();
}

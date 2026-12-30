import { METEORITOS } from '../mundos/meteoritos.js';
import { dropAt, itemCode, trimDr } from './botin.js';
import { svLeSirve, svPara } from './pasivas.js';

// El enemigo especial no da oro: deja a cada jugador una pasiva «?» o un objeto, mitad y mitad.
// Quien ya no puede aprender ni evolucionar pasivas recibe siempre el objeto (su «?» se volvería oro).
// El objeto puede ser de los propios del mundo de su meteorito (peste, tormenta, vacío o Bastión Carmesí).
export function botinGuardian(h, m) {
  const mundo = METEORITOS.find((T) => T.guardian === m.t)?.id;
  h.pl.forEach((P, i) => {
    if (P.left) return;
    if (svLeSirve(P) && Math.random() < 0.5) svPara(P, m.x, m.y);
    else dropAt(h, 'i', itemCode(true, { mundo }), m.x, m.y, 34, i);
  });
  trimDr();
}

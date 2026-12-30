import { CURM } from '../../mundos/mapa.js';
import { H } from '../estado.js';
import { masCercano } from './objetivos.js';

// A quién ayuda una habilidad. En Enfrentamiento cada quien está solo.
export const aliados = (P) => H.pl.filter((Q) => !Q.dead && !Q.left && !Q.bd && (!CURM.pvp || Q === P));
export const aliadosEn = (P, x, y, radio) => aliados(P).filter((Q) => Math.hypot(Q.x - x, Q.y - y) < radio);
// El aliado más cercano al punto; solo, es él mismo.
export const companero = (P, x, y, alcance) =>
  masCercano(
    aliados(P).filter((Q) => Q !== P && Math.hypot(Q.x - P.x, Q.y - P.y) < alcance),
    x,
    y,
  ) || P;
// Quien ayuda a otro corre un poco más, igual que el ayudado (pasiva de Lumen).
export const alAyudar = (P, Q) => {
  if (P.rl === 'soporte') P.bf.lum = Q.bf.lum = 2;
};

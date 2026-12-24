import { ROLES } from './heroes.js';
import { pstats } from '../partida/estadisticas.js';

export const RKMAX = { q: 5, w: 5, e: 5, r: 3 };
export const rkCap = (lvl, k) =>
  k === 'r' ? (lvl >= 16 ? 3 : lvl >= 11 ? 2 : lvl >= 6 ? 1 : 0) : Math.min(5, Math.ceil(lvl / 2));
export const rkPts = (lvl, rk) => lvl - (rk[0] + rk[1] + rk[2] + rk[3]);
export const RKI = { q: 0, w: 1, e: 2, r: 3 };
export function rkArr(P) {
  return P.rk || (P.rk = [0, 0, 0, 0]);
}
export const DMGT = {
  mago: { q: [1.3, 40, 9], w: [1, 30, 7], e: [1.6, 60, 10], r: [2.2, 140, 20, 6] },
  voltra: { q: [1.4, 40, 9], w: [0.8, 30, 7], r: [2, 120, 18, 8] },
  luchador: { q: [1.5, 45, 9], e: [1.1, 30, 6], r: [3, 180, 25] },
  tanque: { q: [1.2, 30, 6], r: [0.35, 10, 3] },
  soporte: { q: [0.6, 30, 8], e: [0.3, 10, 3] },
  tirador: { q: [1.5, 40, 9], e: [1.2, 45, 9], r: [4, 300, 30] },
  kael: { q: [1.3, 35, 8], e: [1.2, 30, 6] },
  gorrak: { q: [1.2, 30, 6], e: [0.6, 20, 4], r: [2.5, 200, 25] },
  tempo: { q: [0.9, 35, 8], r: [0.8, 60, 12] },
  sable: { q: [1.8, 50, 10], e: [1.3, 50, 9], r: [2.2, 120, 18, 3] },
};
export const abDmg = (rl, k, atk, lv, rk) => {
  const d = (DMGT[rl] || {})[k];
  if (!d) return 0;
  const rm = rk > 1 ? (k === 'r' ? 1 + 0.3 * (rk - 1) : 1 + 0.12 * (rk - 1)) : 1;
  return Math.round((atk * d[0] + d[1] + d[2] * lv) * rm);
};
export function cdOf(P, k) {
  const R = ROLES[P.rl];
  if (k === 'b') {
    let m = 1;
    if (P.bf.war > 0) m *= 1.3;
    if (P.bf.rap > 0) m *= 1.6;
    m *= 1 + 0.15 * ((P.pa || [])[1] || 0) + (P.rs?.has('ritmo') ? 0.08 : 0) + 0.04 * ((P.fr || {}).ata || 0);
    if (P.bf.fren > 0) m *= 1.2;
    if (P.bf.pot > 0) m *= 1.2;
    if (P.rl === 'luchador' && P.bf.stk > 0) m *= 1 + 0.03 * (P.stk || 0);
    m *= 1 + pstats(P).as;
    return R.acd / Math.min(1.9, m);
  }
  return (1 - 0.05 * Math.max(0, (rkArr(P)[RKI[k]] || 1) - 1)) * R.ab[k][1] * (1 - pstats(P).cdr);
}

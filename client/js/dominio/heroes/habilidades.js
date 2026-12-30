import { ROLES } from './heroes.js';
import { KITS } from './kits/index.js';
import { pstats } from '../partida/estadisticas.js';

export const RKMAX = { q: 5, w: 5, e: 5, r: 3 };
export const rkCap = (lvl, k) =>
  k === 'r' ? (lvl >= 16 ? 3 : lvl >= 11 ? 2 : lvl >= 6 ? 1 : 0) : Math.min(5, Math.ceil(lvl / 2));
export const rkPts = (lvl, rk) => lvl - (rk[0] + rk[1] + rk[2] + rk[3]);
export const RKI = { q: 0, w: 1, e: 2, r: 3 };
export function rkArr(P) {
  return P.rk || (P.rk = [0, 0, 0, 0]);
}
export const abDmg = (rl, k, atk, lv, rk) => {
  const d = KITS[rl]?.[k].dmg;
  if (!d) return 0;
  const rm = rk > 1 ? (k === 'r' ? 1 + 0.3 * (rk - 1) : 1 + 0.12 * (rk - 1)) : 1;
  return Math.round((atk * d[0] + d[1] + d[2] * lv) * rm);
};
export function cdOf(P, k) {
  const R = ROLES[P.rl];
  if (k === 'b') {
    let m = 1;
    if (P.bf.war > 0) m *= 1.3;
    m *= 1 + 0.15 * ((P.pa || [])[1] || 0) + (P.rs?.has('ritmo') ? 0.08 : 0) + 0.04 * ((P.fr || {}).ata || 0);
    if (P.bf.fren > 0) m *= 1.2;
    if (P.bf.pot > 0) m *= 1.2;
    if (P.rl === 'luchador' && P.bf.stk > 0) m *= 1 + 0.03 * (P.stk || 0);
    m *= 1 + pstats(P).as;
    return R.acd / Math.min(1.9, m);
  }
  return (1 - 0.05 * Math.max(0, (rkArr(P)[RKI[k]] || 1) - 1)) * KITS[P.rl][k].cd * (1 - pstats(P).cdr);
}

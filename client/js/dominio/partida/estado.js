export let PVC = null;
export let H = null,
  DK = 'b',
  FC = 0;
export const bmask = (P) =>
  (P.bf.war > 0 ? 1 : 0) |
  (P.tsh > 0 ? 2 : 0) |
  (P.bf.taunt > 0 ? 4 : 0) |
  (P.bf.reso > 0 ? 8 : 0) |
  (P.bf.cort > 0 ? 16 : 0) |
  (P.bf.inv > 0 ? 32 : 0) |
  (P.bf.fren > 0 ? 64 : 0) |
  (P.bf.lag > 0 ? 256 : 0) |
  (P.bf.lum > 0 ? 512 : 0) |
  (P.bf.velo > 0 ? 1024 : 0) |
  (P.bf.pot > 0 ? 2048 : 0) |
  (P.bd ? 4096 : 0) |
  (P.frz > 0 && !P.dead ? 8192 : 0) |
  (P.swp ? 16384 : 0) |
  (P.bf.golpe > 0 ? 32768 : 0) |
  (P.bf.est > 0 ? 65536 : 0) |
  (P.bf.marcha > 0 ? 131072 : 0) |
  (P.bf.rocio > 0 ? 262144 : 0) |
  (P.bf.vinc > 0 ? 524288 : 0);
export function ht(x, y, v, k) {
  H.ht.push([H.id++, Math.round(x), Math.round(y), Math.round(v), k, 1]);
}
export const pst = (P) => P.st || (P.st = { f: 0, m: 0, t: 0, dt: 0, hl: 0, sh: 0, d: 0 });
export let DOTF = 0;
export function setPVC(v) {
  return (PVC = v);
}
export function setH(v) {
  return (H = v);
}
export function setDK(v) {
  return (DK = v);
}
export function setFC(v) {
  return (FC = v);
}
export function setDOTF(v) {
  return (DOTF = v);
}

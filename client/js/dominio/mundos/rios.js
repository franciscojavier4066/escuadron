import { CURM, WH, ZH, ZN } from './mapa.js';

const RIVC = { k: '', a: [] };
export const RIVH = 72;
export function rivers() {
  if (!CURM.rio) return [];
  const k = WH + '|' + ZN;
  if (RIVC.k === k) return RIVC.a;
  const a = [];
  for (let z = 0; z < ZN; z++) for (const f of [0.36, 0.7]) a.push({ y: WH - z * ZH - ZH * f, ph: z * 1.7 + f * 5 });
  RIVC.k = k;
  RIVC.a = a;
  return a;
}
export const rivY = (rv, x) => rv.y + 38 * Math.sin(x / 240 + rv.ph);
export function inRiver(x, y) {
  for (const rv of rivers()) if (Math.abs(y - rivY(rv, x)) < RIVH) return true;
  return false;
}
export function nearRiver(x, y, m) {
  for (const rv of rivers()) if (Math.abs(y - rv.y) < RIVH + 40 + m) return true;
  return false;
}
export function safeY(x, y) {
  for (let d = 0; d < 500; d += 12) {
    if (!inRiver(x, y + d)) return y + d + 20;
    if (!inRiver(x, y - d)) return y - d - 20;
  }
  return y;
}

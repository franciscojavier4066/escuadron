import { FCELL, FCOLS, FROWS } from '../../dominio/mundos/mapa.js';

export let FOG = new Uint8Array(FCOLS * FROWS);
export function reveal(x, y, r) {
  const c0 = Math.max(0, Math.floor((x - r) / FCELL)),
    c1 = Math.min(FCOLS - 1, Math.floor((x + r) / FCELL)),
    r0 = Math.max(0, Math.floor((y - r) / FCELL)),
    r1 = Math.min(FROWS - 1, Math.floor((y + r) / FCELL));
  for (let j = r0; j <= r1; j++)
    for (let i = c0; i <= c1; i++) {
      const cx2 = (i + 0.5) * FCELL,
        cy2 = (j + 0.5) * FCELL;
      if (Math.hypot(cx2 - x, cy2 - y) < r + FCELL * 0.5) FOG[j * FCOLS + i] = 1;
    }
}
export function setFOG(v) {
  return (FOG = v);
}

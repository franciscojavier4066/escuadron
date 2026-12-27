import { PGOLD, PSK, pP, pR } from '../pixel.js';

// Dónde van las piernas y los pies en cada paso: [x0, y0, x1, y1]. La pierna `leg` va levantada.
export function pasos({ leg }) {
  const sube = (n) => (leg === n ? 1 : 0);
  return {
    piernas: [
      [10, 18 - sube(1), 12, 22 - sube(1)],
      [14, 18 - sube(2), 16, 22 - sube(2)],
    ],
    pies: [
      [10, 23 - sube(1), 12, 23 - sube(1)],
      [14, 23 - sube(2), 16, 23 - sube(2)],
    ],
  };
}
export function dibujarPiernas(g, h, f) {
  const { piernas, pies } = pasos(f);
  if (!h.robe) {
    piernas.forEach((p) => pR(g, ...p, h.pants || '#3b3355'));
    pies.forEach((p) => pR(g, ...p, h.boots || '#2a1d14'));
  } else {
    pR(g, 10, 23, 12, 23, '#2a1d14');
    pR(g, 14, 23, 16, 23, '#2a1d14');
  }
}
export function dibujarTorso(g, h, f) {
  pR(g, 9, 9, 17, 17, h.c);
  pR(g, 17, 9, 17, 17, h.cs);
  if (h.robe) {
    pR(g, 9, 17, 17, 22, h.c);
    pR(g, 17, 17, 17, 22, h.cs);
    pR(g, 13, 10, 13, 22, h.cs);
    if (f.leg === 1) pP(g, 9, 22, null);
    if (f.leg === 2) pP(g, 17, 22, null);
  }
  if (h.armor) {
    pR(g, 9, 9, 17, 10, h.armor);
    pP(g, 9, 11, h.armor);
    pP(g, 17, 11, h.armor);
  }
  pR(g, 9, 15, 17, 15, h.belt || '#5c3a1a');
  pP(g, 13, 15, PGOLD);
}
export function dibujarBrazos(g, h) {
  const ac = h.arm || h.c;
  pR(g, 8, 10, 8, 15, ac);
  pR(g, 18, 10, 18, 15, ac);
  pP(g, 8, 16, PSK);
  pP(g, 18, 16, PSK);
}
export function dibujarCapaPropia(g, h) {
  if (h.cape) {
    for (let y = 9; y < 23; y++) pP(g, 8 - (y > 11 ? 1 : 0), y, h.cape);
    pR(g, 7, 11, 7, 22, h.cape);
  }
}

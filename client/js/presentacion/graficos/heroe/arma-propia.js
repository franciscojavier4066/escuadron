import { PGOLD, PMET, PMETS, PWOOD, PWOODS, pD, pP, pR } from '../pixel.js';

const L = 12; // largo del arma, desde la mano

// El arma con la que nace cada héroe, en la mano (hx, hy). La usa mientras no se equipe otra.
export function dibujarArmaPropia(g, h, f, hx, hy) {
  const w = h.w;
  if (w === 'axe') {
    pR(g, hx + 1, hy - L, hx + 1, hy + 1, PWOOD);
    pR(g, hx + 2, hy - L, hx + 4, hy - L + 3, PMET);
    pR(g, hx + 4, hy - L, hx + 4, hy - L + 3, PMETS);
    pP(g, hx + 2, hy - L + 4, PMETS);
  }
  if (w === 'sword') {
    for (let i = 0; i <= L; i++) pP(g, hx + 1 + (i >> 1), hy - 1 - i, i % 3 ? PMET : PMETS);
    pR(g, hx, hy - 1, hx + 2, hy - 1, PGOLD);
  }
  if (w === 'shield') {
    pR(g, hx, hy - L + 3, hx + 4, hy + 1, h.sh);
    pR(g, hx + 4, hy - L + 3, hx + 4, hy + 1, h.shs);
    pR(g, hx + 1, hy + 2, hx + 3, hy + 2, h.sh);
    pP(g, hx + 2, hy + 3, h.sh);
    pR(g, hx + 2, hy - L + 5, hx + 2, hy, '#38bdf8');
  }
  if (w === 'rock') {
    const r = 4,
      cx2 = hx + r,
      cy2 = hy - 2;
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 1) pP(g, cx2 + x, cy2 + y, (x + y) % 3 ? '#8d8a85' : '#6b6863');
    pP(g, cx2, cy2, '#4ade80');
  }
  if (w === 'staff' || w === 'clock') {
    pR(g, hx + 1, hy - L, hx + 1, hy + 3, PWOOD);
    if (w === 'staff') {
      pR(g, hx, hy - L - 2, hx + 2, hy - L, '#4ade80');
      pP(g, hx + 1, hy - L - 3, '#bbf7d0');
    } else {
      [
        [0, -3],
        [1, -3],
        [2, -3],
        [-1, -2],
        [3, -2],
        [-1, -1],
        [3, -1],
        [0, 0],
        [1, 0],
        [2, 0],
      ].forEach(([x, y]) => pP(g, hx + x, hy - L + y - 1, PGOLD));
      pP(g, hx + 1, hy - L - 3, '#1e1030');
      pP(g, hx + 1, hy - L - 2, '#1e1030');
    }
    if (f.atk) pD(g, hx + 1, hy - L - 2, 2, w === 'staff' ? '#bbf7d0' : '#fde68a');
  }
  if (w === 'fstaff') {
    pR(g, hx + 1, hy - L, hx + 1, hy + 3, PWOODS);
    pR(g, hx, hy - L, hx + 2, hy - L, PGOLD);
    pD(g, hx + 1, hy - L - 2, 1, '#ff7a1a', '#c2410c');
    pP(g, hx + 1, hy - L - 3, '#ffd166');
    pP(g, hx + 1, hy - L - 4, '#fff3b0');
    pP(g, hx, hy - L - 3, '#ef4444');
    pP(g, hx + 2, hy - L - 3, '#ef4444');
    if (f.atk) pD(g, hx + 1, hy - L - 3, 2, '#ffd166', '#ff7a1a');
  }
  if (w === 'bolt') {
    pR(g, hx + 1, hy - L + 2, hx + 1, hy + 3, PMETS);
    pR(g, hx, hy - L + 2, hx + 2, hy - L + 2, PGOLD);
    [
      [1, 1],
      [2, 0],
      [1, -1],
      [0, -2],
      [1, -3],
      [2, -4],
    ].forEach(([x, y]) => pP(g, hx + x, hy - L + y, '#facc15'));
    pP(g, hx + 2, hy - L - 5, '#fff7c2');
    pP(g, hx, hy - L, '#7dd3fc');
    if (f.atk) {
      pD(g, hx + 1, hy - L - 3, 2, '#e0f2fe', '#7dd3fc');
    }
  }
  if (w === 'rifle' || w === 'sniper') {
    const y = hy - 2,
      n = w === 'rifle' ? 11 : 15;
    pR(g, hx - 1, y, hx + n, y, PMET);
    pR(g, hx - 1, y + 1, hx + 2, y + 1, PWOODS);
    pP(g, hx - 2, y + 1, PWOOD);
    pP(g, hx - 2, y, PWOOD);
    if (w === 'sniper') {
      pR(g, hx + 2, y - 1, hx + 5, y - 1, '#111827');
      pP(g, hx + 5, y - 1, '#38bdf8');
    } else pP(g, hx + n, y - 1, PMETS);
    if (f.atk) {
      pP(g, hx + n + 1, y, '#ffd166');
      pP(g, hx + n + 2, y, '#fff7c2');
      pP(g, hx + n + 1, y - 1, '#ff9f43');
      pP(g, hx + n + 1, y + 1, '#ff9f43');
    }
  }
}

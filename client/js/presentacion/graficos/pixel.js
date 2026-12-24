export const PXK = '#1a1020',
  PSK = '#f1c27d',
  PSKS = '#c68e5a',
  PMET = '#d7dee8',
  PMETS = '#7b8794',
  PWOOD = '#8b5a2b',
  PWOODS = '#5c3a1a',
  PGOLD = '#ffd166';
export const pxGrid = (W) => Array.from({ length: W }, () => Array(W).fill(null));
export const pR = (g, x0, y0, x1, y1, c) => {
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c;
};
export const pP = (g, x, y, c) => {
  x = Math.round(x);
  y = Math.round(y);
  if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c;
};
export const pD = (g, cx, cy, r, c, c2) => {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) pP(g, cx + x, cy + y, c2 && x + y > r * 0.6 ? c2 : c);
};
// Línea que pasa por varios puntos [x, y].
export const linea = (g, puntos, c) => {
  for (let i = 1; i < puntos.length; i++) {
    const [x0, y0] = puntos[i - 1],
      [x1, y1] = puntos[i],
      n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let k = 0; k <= n; k++) pP(g, x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c);
  }
};
export function pOut(g) {
  const W = g[0].length,
    Hh = g.length,
    o = g.map((r) => r.slice());
  for (let y = 0; y < Hh; y++)
    for (let x = 0; x < W; x++)
      if (
        !g[y][x] &&
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([a, b]) => g[y + b]?.[x + a])
      )
        o[y][x] = PXK;
  return o;
}
export function pCanvas(g) {
  const c = document.createElement('canvas');
  c.width = g[0].length;
  c.height = g.length;
  const q = c.getContext('2d');
  g.forEach((r, y) =>
    r.forEach((v, x) => {
      if (v) {
        q.fillStyle = v;
        q.fillRect(x, y, 1, 1);
      }
    }),
  );
  return c;
}
export function tintG(g, P) {
  return g.map((r) =>
    r.map((v) => {
      if (!v || v === PXK) return v;
      const n = parseInt(v.slice(1, 7), 16),
        l = (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
      return P[l < 0.18 ? 0 : l < 0.32 ? 1 : l < 0.5 ? 2 : l < 0.72 ? 3 : 4];
    }),
  );
}
export function shade(h, f) {
  if (typeof h !== 'string' || h[0] !== '#' || h.length < 7) return h;
  const n = parseInt(h.slice(1, 7), 16),
    m = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return '#' + [m(n >> 16), m((n >> 8) & 255), m(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

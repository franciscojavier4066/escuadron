import { VUELTA, azar, camino, circulo, en, forma, suave } from './trazos.js';

// Grieta que corre en línea recta y levanta piedras. `len` largo, `w` ancho.
function grieta(q, f, { al, u, P, x, y }) {
  const largo = f.len * suave(u * 3),
    n = Math.max(3, Math.round(f.len / 34)),
    lado = [-Math.sin(f.a), Math.cos(f.a)],
    borde = (s) =>
      Array.from({ length: n + 1 }, (_, k) => {
        const v = k / n,
          o = s * f.w * 0.2 * (0.5 + azar(k + (s > 0 ? 0 : 40))) * (1 - v * 0.6),
          [px, py] = en(x, y, f.a, largo * v);
        return [px + lado[0] * o, py + lado[1] * o];
      });
  q.globalAlpha = Math.min(1, al * 1.6);
  const forma0 = [...borde(1), ...borde(-1).reverse()];
  forma(q, forma0, '#1a1020');
  camino(q, forma0, P[2], 5);
  camino(q, borde(0.01), P[0], 4 * al + 1);
  for (let k = 1; k <= n; k++) {
    const v = k / n;
    if (v * f.len > largo) break;
    const edad = Math.min(1, Math.max(0, u * 2.2 - v * 0.5)),
      [px, py] = en(x, y, f.a, v * f.len),
      o = (k % 2 ? 1 : -1) * f.w * 0.38,
      alto = Math.sin(edad * Math.PI) * 34,
      g = 7 + azar(k) * 7;
    forma(
      q,
      [0, 1, 2, 3, 4].map((j) => en(px + lado[0] * o, py + lado[1] * o - alto, (j / 5) * VUELTA + k, g)),
      P[(k % 2) + 1],
    );
  }
}
// Derrumbe: rocas que caen en el área.
function derrumbe(q, f, { al, u, P, x, y }) {
  const n = Math.round(f.r / 14);
  q.globalAlpha = al * 0.4;
  circulo(q, x, y, f.r * suave(u * 3), P[3]);
  q.globalAlpha = al;
  circulo(q, x, y, f.r * suave(u * 3), P[2], 8 * al + 2);
  q.globalAlpha = Math.min(1, al * 2);
  for (let k = 0; k < n; k++) {
    const [px, py] = en(x, y, k * 2.4, f.r * 0.88 * Math.sqrt((k + 0.5) / n)),
      cae = Math.max(0, 1 - u * 6 - azar(k) * 0.3) * 240,
      g = (13 + azar(k) * 15) * (f.r / 150);
    const roca = (r, d) => [0, 1, 2, 3, 4, 5].map((j) => en(px - d, py - cae - d, (j / 6) * VUELTA + k, r));
    forma(q, roca(g + 3, 0), '#1a1020');
    forma(q, roca(g, 0), P[2]);
    forma(q, roca(g * 0.55, g * 0.25), P[1]);
  }
}
// Anillos que se cierran hacia el centro.
function hundir(q, f, { al, u, P, x, y }) {
  q.globalAlpha = al * 0.35;
  circulo(q, x, y, f.r, P[3]);
  q.globalAlpha = Math.min(1, al * 1.4);
  for (let k = 0; k < 3; k++) circulo(q, x, y, f.r * (1 - ((u * 1.3 + k / 3) % 1)), P[k % 2 ? 1 : 2], 8);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * VUELTA + 0.3,
      r = f.r * (1 - ((u * 1.3 + 0.15) % 1) * 0.7);
    forma(q, [en(x, y, a, r - 26), en(x, y, a + 0.09, r), en(x, y, a - 0.09, r)], P[0]);
  }
}
// Yunque que aplasta donde cae el héroe.
function yunque(q, f, { al, u, P, x, y }) {
  const b = y - 6 - Math.max(0, 1 - u * 6) * 130;
  q.globalAlpha = Math.min(1, al * 2);
  forma(
    q,
    [
      [x - 52, b - 46],
      [x - 28, b - 54],
      [x + 40, b - 54],
      [x + 40, b - 34],
      [x + 18, b - 30],
      [x + 16, b - 14],
      [x + 30, b],
      [x - 30, b],
      [x - 16, b - 14],
      [x - 18, b - 32],
    ],
    '#64748b',
  );
  q.fillStyle = '#e2e8f0';
  q.fillRect(x - 28, b - 54, 68, 7);
  if (u < 0.16) return;
  q.globalAlpha = al;
  circulo(q, x, y, f.r * suave(u * 1.6), P[1], 12 * al);
  circulo(q, x, y, f.r * suave(u * 1.6) - 9, P[2], 4);
}
export const tierra = { grieta, derrumbe, hundir, yunque };

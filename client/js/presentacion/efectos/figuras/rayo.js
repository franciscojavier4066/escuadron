import { VUELTA, azar, camino, circulo, en, forma } from './trazos.js';

// Quebrada de un punto a otro que cambia unas 20 veces por segundo.
function chispa(q, [x0, y0], [x1, y1], P, t, n, ancho = 4) {
  const puntos = [[x0, y0]],
    s = Math.floor(t * 20) + n * 13,
    d = Math.hypot(x1 - x0, y1 - y0) || 1;
  for (let k = 1; k < 5; k++) {
    const v = k / 5,
      o = (azar(s + k) - 0.5) * Math.min(30, d * 0.35);
    puntos.push([x0 + (x1 - x0) * v - ((y1 - y0) / d) * o, y0 + (y1 - y0) * v + ((x1 - x0) / d) * o]);
  }
  puntos.push([x1, y1]);
  camino(q, puntos, P[2], ancho + 4);
  camino(q, puntos, P[0], ancho - 1);
}
// Anillo de postes unidos por chispas.
function jaula(q, f, { u, P, x, y, t }) {
  const fin = Math.min(1, f.t / 0.3) * Math.min(1, u * 14),
    n = 10,
    poste = (k) => en(x, y, (k / n) * VUELTA, f.r);
  q.globalAlpha = 0.12 * fin;
  circulo(q, x, y, f.r, P[3]);
  q.globalAlpha = fin;
  circulo(q, x, y, f.r, P[3], 5);
  for (let k = 0; k < n; k++) {
    const [px, py] = poste(k);
    chispa(q, [px, py - 12], [poste(k + 1)[0], poste(k + 1)[1] - 12], P, t, k, 3);
    q.fillStyle = P[3];
    q.fillRect(px - 4, py - 26, 8, 30);
    q.fillStyle = '#ffd166';
    q.fillRect(px - 5, py - 32, 10, 8);
  }
}
// Rayo que cae del cielo sobre un punto.
function relampago(q, f, { al, P, x, y, t }) {
  q.globalAlpha = al;
  chispa(q, [x + f.lado, y - 380], [x, y], P, t, f.lado, 8);
  chispa(q, [x + f.lado * 0.6, y - 380], [x, y], P, t, f.lado + 3, 4);
  circulo(q, x, y, 40 * al, P[2], 6);
  if (!f.elite) return;
  // Corona sobre élites y jefes: la tormenta vuelve a ellos.
  const c = y - 62;
  forma(
    q,
    [
      [x - 18, c + 10],
      [x - 18, c - 8],
      [x - 8, c],
      [x, c - 12],
      [x + 8, c],
      [x + 18, c - 8],
      [x + 18, c + 10],
    ],
    '#ffd166',
  );
}
// Chispas alrededor de quien está cargado.
function electrico(q, f, { al, P, x, y, t }) {
  q.globalAlpha = Math.min(1, al * 2);
  for (let k = 0; k < 4; k++) {
    const a = azar(Math.floor(t * 14) + k * 7) * VUELTA;
    chispa(q, en(x, y, a, f.r * 0.4), en(x, y, a + 0.7, f.r), P, t, k, 3);
  }
}
export const rayo = { jaula, relampago, electrico };

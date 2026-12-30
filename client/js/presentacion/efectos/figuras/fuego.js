import { VUELTA, azar, camino, circulo, en, forma, suave } from './trazos.js';

const llama = (q, x, y, alto, P, t, n) => {
  const s = Math.sin(t * 11 + n * 2) * 3,
    h = alto * (0.8 + 0.3 * Math.sin(t * 13 + n * 5));
  forma(
    q,
    [
      [x - 8, y],
      [x + s, y - h],
      [x + 8, y],
    ],
    P[2],
  );
  forma(
    q,
    [
      [x - 4, y],
      [x + s * 0.6, y - h * 0.6],
      [x + 4, y],
    ],
    P[1],
  );
};
// Estandarte clavado, con su círculo.
function estandarte(q, f, { u, P, x, y, t }) {
  const cae = Math.max(0, 1 - u * 30) * 120,
    fin = Math.min(1, f.t / 0.4),
    ondea = (k) => Math.sin(t * 6 - k) * 4;
  q.globalAlpha = 0.1 * fin;
  circulo(q, x, y, f.r, P[1]);
  q.globalAlpha = 0.8 * fin;
  q.setLineDash([26, 14]);
  q.lineDashOffset = -t * 30;
  circulo(q, x, y, f.r, P[2], 5);
  q.setLineDash([]);
  q.globalAlpha = fin;
  const b = y - cae;
  q.fillStyle = '#6b4423';
  q.fillRect(x - 3, b - 84, 7, 88);
  q.fillStyle = P[1];
  q.fillRect(x - 6, b - 90, 13, 8);
  forma(
    q,
    [
      [x + 4, b - 80],
      [x + 30, b - 80 + ondea(1)],
      [x + 58, b - 76 + ondea(2)],
      [x + 46, b - 60 + ondea(2)],
      [x + 58, b - 42 + ondea(2)],
      [x + 30, b - 44 + ondea(1)],
      [x + 4, b - 44],
    ],
    '#c2410c',
  );
  forma(
    q,
    [
      [x + 16, b - 50],
      [x + 24, b - 73 + ondea(1)],
      [x + 34, b - 50],
    ],
    P[1],
  );
}
// Brasas en el suelo: un círculo o, con `x1` e `y1`, un camino.
function brasas(q, f, { P, x, y, t, u }) {
  const fin = Math.min(1, f.t / 0.5) * Math.min(1, u * 12),
    n = f.n || 14;
  q.globalAlpha = 0.3 * fin;
  if (f.x1 == null) circulo(q, x, y, f.r, P[3]);
  else {
    q.lineCap = 'round';
    camino(
      q,
      [
        [x, y],
        [f.x1, f.y1],
      ],
      P[3],
      f.w,
    );
    q.lineCap = 'butt';
  }
  q.globalAlpha = 0.9 * fin;
  for (let k = 0; k < n; k++) {
    const v = (k + 0.5) / n,
      [bx, by] =
        f.x1 == null
          ? en(x, y, k * 2.4, f.r * 0.92 * Math.sqrt(v))
          : [x + (f.x1 - x) * v + (azar(k) - 0.5) * f.w * 0.6, y + (f.y1 - y) * v + (azar(k + 9) - 0.5) * f.w * 0.6];
    llama(q, bx, by + 6, 17 + azar(k) * 10, P, t, k);
  }
}
// Algo que baja del cielo en diagonal hasta (x, y).
function caida(q, f, { u, P, x, y }) {
  const falta = 1 - u,
    [cx, cy] = [x + 190 * falta, y - 330 * falta];
  q.globalAlpha = 1;
  q.lineCap = 'round';
  camino(
    q,
    [
      [cx + 60, cy - 104],
      [cx, cy],
    ],
    P[3],
    f.r * 0.9,
  );
  camino(
    q,
    [
      [cx + 38, cy - 66],
      [cx, cy],
    ],
    P[2],
    f.r * 1.1,
  );
  q.lineCap = 'butt';
  circulo(q, cx, cy, f.r, P[2]);
  circulo(q, cx, cy, f.r * 0.7, P[1]);
  circulo(q, cx, cy, f.r * 0.36, P[0]);
  // Su sombra se cierra donde va a caer.
  q.globalAlpha = 0.5;
  circulo(q, x, y, f.r * (1 + falta * 1.6), P[3], 4);
}
// Explosión en forma de anillo, de `r0` a `r`.
function anillo(q, f, { al, u, P, x, y, t }) {
  const medio = (f.r + (f.r0 || 0)) / 2,
    ancho = (f.r - (f.r0 || 0)) * Math.min(1, 0.4 + u * 2);
  q.globalAlpha = al * 0.55;
  circulo(q, x, y, medio, P[2], ancho);
  q.globalAlpha = al;
  circulo(q, x, y, medio, P[1], ancho * 0.3 * al);
  circulo(q, x, y, f.r, P[3], 5);
  const n = Math.round(f.r / 11);
  for (let k = 0; k < n; k++) {
    const [px, py] = en(x, y, (k / n) * VUELTA, medio + (azar(k) - 0.5) * ancho * 0.8);
    llama(q, px, py + 8, 40 * al * (0.6 + azar(k + 3)), P, t, k);
  }
}
// Pared de ceniza de (x, y) a (x1, y1).
function muro(q, f, { u, P, x, y, t }) {
  const sube = suave(u * 9) * Math.min(1, f.t / 0.35),
    n = 9;
  for (let k = 0; k < n; k++) {
    const v = (k + 0.5) / n,
      px = x + (f.x1 - x) * v,
      py = y + (f.y1 - y) * v,
      alto = (62 + azar(k) * 34 + Math.sin(t * 3 + k) * 5) * sube;
    q.globalAlpha = 0.86;
    q.fillStyle = '#4a3f3d';
    q.fillRect(px - 21, py - alto, 42, alto + 14);
    q.fillStyle = '#6b5b57';
    q.fillRect(px - 21, py - alto, 15, alto + 8);
    q.fillStyle = '#93817b';
    q.fillRect(px - 21, py - alto, 42, 6);
    q.globalAlpha = sube;
    llama(q, px - 9, py + 14, 26, P, t, k);
    llama(q, px + 10, py + 14, 20, P, t, k + 20);
  }
}
export const fuego = { estandarte, brasas, caida, anillo, muro };
